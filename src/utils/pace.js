// Görüntü ayarı. Gemiler ve süsler ekranın kendi hızında, tarayıcının hareket motorunda akar; JavaScript her karede çalışmaz.
// Yetişemeyen telefonda önce süslerin yarısı, yetmezse hepsi kapanır; gemilerin akıcılığına dokunulmaz.
// Yalnızca "Pil dostu" seçilince hareket saniyede 30 adıma iner. Bunu kendiliğinden yapma: adımlar ekranın hızına tam bölünmeyince gemiler takılıyor gibi görünüyor.
import { useEffect, useState } from 'react';

const GRID = 100 / 3; // ms; pil dostu adımı
export const onGrid = (ms) => Math.max(1, Math.round(ms / GRID)) * GRID;
const KEY = 'shipmerge.goruntu';
const isSafari = typeof CSS !== 'undefined' && !!CSS.supports && CSS.supports('font', '-apple-system-body'); // Safari adımlı hareketi hızlı yolunda yürütemez

const read = () => { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } };
let choice = ['hizli', 'pil'].includes(read()) ? read() : 'oto'; // cihaz tercihi: 'oto' | 'hizli' | 'pil'
let weak = window.matchMedia('(pointer: coarse)').matches && navigator.deviceMemory > 0 && navigator.deviceMemory <= 3 ? 1 : 0;
let isCovered = false;

const listeners = new Set();
// less: 0 bütün süsler, 1 yarısı, 2 hiçbiri
const now = () => ({ less: choice === 'hizli' ? 2 : choice === 'pil' ? Math.max(1, weak) : weak, isCovered, step: choice === 'pil' && !isSafari ? GRID : 0 });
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
export const useLess = () => {
  const [v, set] = useState(state.less);
  useEffect(() => { set(state.less); return onPace((s) => set(s.less)); }, []);
  return v;
};

export const paceAnimation = (a, duration, step, rate = 1) => {
  const easing = step ? `steps(${Math.max(1, Math.round(duration / rate / step))})` : 'linear';
  if (a.effect.getTiming().easing !== easing) a.effect.updateTiming({ easing });
  // Adımlar aynı ana denk gelsin ki aradaki karelerde ekran hiç çizilmesin
  if (step) a.ready.then(() => { if (a.playState === 'running' && a.startTime !== null) a.startTime = Math.round(a.startTime / GRID) * GRID; }).catch(() => {});
};

// Süslerin (CSS animasyonları) temposu; telefonda pencere açıkken gizlenip dururlar
export const usePaced = (ref, deps) => useEffect(() => {
  if (!ref.current || !ref.current.getAnimations) return undefined;
  const list = ref.current.getAnimations({ subtree: true });
  let old = { isCovered: false, step: 0 };
  const apply = (s) => {
    if (ref.current) ref.current.style.visibility = s.isCovered ? 'hidden' : '';
    if (s.isCovered !== old.isCovered) list.forEach((a) => { if (s.isCovered) a.pause(); else a.play(); });
    if (s.step !== old.step || (s.step && !s.isCovered && old.isCovered)) list.forEach((a) => paceAnimation(a, a.effect.getTiming().duration, s.step));
    old = s;
  };
  apply(state);
  return onPace(apply);
}, deps);

// Cihazın yetişip yetişmediğini ölçer: arada 1,5 saniye kare sayar. Üst üste iki kez yetişemezse süsler bir kademe azalır
const CHECKS = [5e3, 14e3, 26e3, 40e3];
const measure = () => new Promise((done) => {
  const gaps = []; let last = 0; const t0 = performance.now();
  const frame = (t) => { if (last) gaps.push(t - last); last = t; if (t - t0 < 1500) requestAnimationFrame(frame); else done(gaps); };
  requestAnimationFrame(frame);
});
let slow = 0, onWeak = null;
const check = async () => {
  if (document.hidden || isCovered || weak > 1) return;
  const gaps = await measure();
  if (document.hidden || gaps.length < 10) return;
  slow = gaps.reduce((s, g) => s + g, 0) / gaps.length > 21 ? slow + 1 : 0; // saniyede 48 karenin altı
  if (slow < 2) return;
  slow = 0;
  weak += 1;
  if (choice === 'oto' && onWeak) onWeak();
  update();
};
// onSlow: cihaz yetişemediği için süsler azalınca çağrılır
export const startPace = (onSlow) => {
  onWeak = onSlow;
  const timers = CHECKS.map((ms) => setTimeout(check, ms)), often = setInterval(check, 3 * 60e3);
  return () => { timers.forEach(clearTimeout); clearInterval(often); };
};
