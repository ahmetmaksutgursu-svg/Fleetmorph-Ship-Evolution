// Görüntü temposu. Telefonu ısıtan işlemci değil, ekranın saniyede kaç kez baştan çizildiğidir: 120 Hz ekranda gemiler 120 kare çizdiriyordu.
// Hareketler "steps" ile ortak bir ızgaraya oturtulur; hepsi aynı anda adım atar, aradaki karelerde ekran hiç çizilmez. JavaScript yine her karede çalışmaz.
// Safari adımlı hareketi kendi hızlı yolunda yürütemediği için orada adım kullanılmaz, yalnızca süsler azalır ve durur.
import { useEffect, useState } from 'react';

const GRID = 200 / 3; // ms; 60, 30 ve 15 karelik adımların ortak katı
export const onGrid = (ms) => Math.max(1, Math.round(ms / GRID)) * GRID;
const IDLE_AFTER = 20e3; // bu kadar dokunulmazsa 30 kareye iner, dokununca hemen döner
const KEY = 'shipmerge.goruntu';
const isSafari = typeof CSS !== 'undefined' && !!CSS.supports && CSS.supports('font', '-apple-system-body');

const read = () => { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } };
let choice = ['akici', 'pil'].includes(read()) ? read() : 'oto'; // cihaz tercihi: 'oto' | 'akici' | 'pil'
let isWeak = window.matchMedia('(pointer: coarse)').matches && navigator.deviceMemory > 0 && navigator.deviceMemory <= 3;
let isFastScreen = false, isIdle = false, isCovered = false, lastTouch = Date.now();

const listeners = new Set();
const isLite = () => choice === 'pil' || (choice === 'oto' && isWeak);
const now = () => ({ isLite: isLite(), isCovered, step: isSafari ? 0 : isCovered ? GRID : isLite() || isIdle ? GRID / 2 : isFastScreen ? GRID / 4 : 0 });
let state = now();
const update = () => {
  const next = now();
  if (Object.keys(next).every((k) => next[k] === state[k])) return;
  state = next;
  listeners.forEach((f) => f(state));
};
export const getPace = () => state;
export const onPace = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const getChoice = () => choice;
export const setChoice = (v) => { choice = v; try { window.localStorage.setItem(KEY, v); } catch (e) { /* depolama kapalı */ } update(); };
export const setCovered = (v) => { isCovered = v; update(); }; // açık pencere denizi örtüyor
export const useLite = () => {
  const [v, set] = useState(state.isLite);
  useEffect(() => { set(state.isLite); return onPace((s) => set(s.isLite)); }, []);
  return v;
};

// Çalışan bir hareketi ızgaraya oturtur. rate: oynatma hızı
const snap = (a) => a.ready.then(() => { if (a.playState === 'running' && a.startTime !== null) a.startTime = Math.round(a.startTime / GRID) * GRID; }).catch(() => {});
export const paceAnimation = (a, duration, step, rate = 1) => {
  a.effect.updateTiming({ easing: step ? `steps(${Math.max(1, Math.round(duration / rate / step))})` : 'linear' });
  if (step) snap(a);
};

// Süslerin (CSS animasyonları) temposu: en çok 30 kare, pencere açıkken durur
export const usePaced = (ref, deps) => useEffect(() => {
  if (!ref.current || !ref.current.getAnimations) return undefined;
  const list = ref.current.getAnimations({ subtree: true });
  if (!isSafari) list.forEach((a) => { const t = a.effect.getTiming(), d = onGrid(t.duration); a.effect.updateTiming({ duration: d, delay: Math.round(t.delay / GRID) * GRID }); paceAnimation(a, d, GRID / 2); });
  let wasCovered = false;
  const apply = (s) => {
    if (s.isCovered === wasCovered) return;
    wasCovered = s.isCovered;
    list.forEach((a) => { if (wasCovered) a.pause(); else { a.play(); if (!isSafari) snap(a); } });
  };
  apply(state);
  return onPace(apply);
}, deps);

// Ekranın yenileme hızını ve cihazın yetişip yetişmediğini ölçer: arada 1,5 saniye kare sayar
const CHECKS = [2500, 14e3, 40e3];
const measure = () => new Promise((done) => {
  const gaps = []; let last = 0; const t0 = performance.now();
  const frame = (t) => { if (last) gaps.push(t - last); last = t; if (t - t0 < 1500) requestAnimationFrame(frame); else done(gaps); };
  requestAnimationFrame(frame);
});
let slow = 0, onWeak = null;
const check = async () => {
  if (document.hidden || isCovered) return;
  const gaps = await measure();
  if (document.hidden || gaps.length < 10) return;
  isFastScreen = gaps.slice().sort((a, b) => a - b)[Math.floor(gaps.length / 2)] < 10;
  slow = gaps.reduce((s, g) => s + g, 0) / gaps.length > 23 ? slow + 1 : 0; // saniyede 43 karenin altı
  if (slow >= 2 && !isWeak) { isWeak = true; if (choice === 'oto' && onWeak) onWeak(); }
  update();
};
// onSlow: cihaz yetişemediği için sade görüntüye geçilince bir kez çağrılır
export const startPace = (onSlow) => {
  onWeak = onSlow;
  const timers = CHECKS.map((ms) => setTimeout(check, ms)), often = setInterval(check, 3 * 60e3);
  const idle = setInterval(() => { isIdle = Date.now() - lastTouch > IDLE_AFTER; update(); }, 5e3);
  const touched = () => { lastTouch = Date.now(); if (isIdle) { isIdle = false; update(); } };
  const signs = ['pointerdown', 'keydown', 'wheel'];
  signs.forEach((e) => document.addEventListener(e, touched, { capture: true, passive: true }));
  return () => { timers.forEach(clearTimeout); clearInterval(often); clearInterval(idle); signs.forEach((e) => document.removeEventListener(e, touched, { capture: true })); };
};
