import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Image, View, Text, TouchableOpacity } from 'react-native';
import { Asset } from 'expo-asset';
import Ico, { ICONS } from './Ico';
import { ELITES, NORMALS, formatChance, itemText } from '../constants/items';
import { ELITE_EVERY, eliteChance } from '../constants/economy';
import { play } from '../utils/sound';

// Gemi dümeni şeklinde şans çarkı. Oyun yalnızca web'de yayınlandığı için doğrudan SVG kullanır.
const SPIN_MS = 5600;
const SERIES = 5; // peş peşe çevirme sayısı
const SERIES_MS = 2300; // peş peşe çevirirken bir dönüş
const SERIES_GAP = 750; // iki dönüş arasında sonucun göründüğü süre
const R = 138; // dilim yarıçapı
const TICK = 15; // kaç derecede bir tık sesi
const TAP_GAP = 400; // ms; üst üste iki dokunuş istemeden animasyonu atlamasın ya da ikinci kez çevirmesin
const SKIP_KEY = 'shipmerge.carkatla';
// Elle çevirme: dümen parmağı izler, yeterince hızlı bırakılırsa döner. Hız yalnızca görüntüyü etkiler, şansları değil
const FLICK_MIN = 0.38; // derece/ms; daha yavaş bırakılan dümen olduğu yerde kalır, elmas harcamaz
const DRAG_MIN = 35; // derece; bundan kısa dokunuşlar çevirme sayılmaz
const START_PX = 10; // parmak bu kadar kaymadan hareketin yönüne karar verilmez
const HUB = 0.28; // ortaya bu kadar yakınken (yarıçapın payı) parmağın açısı anlamsızca sıçrar, sayılmaz
const QUICK_MS = 1100; // "animasyonu atla" açıkken elle savrulan dümenin kısa dönüşü
const FLICK_MS = 100; // bırakma hızının ölçüldüğü son süre

// Animasyonu atlama tercihi bu cihazda durur, iki çarkta da geçerlidir
export const isSkipOn = () => { try { return window.localStorage.getItem(SKIP_KEY) === '1'; } catch (e) { return false; } };
const saveSkip = (on) => { try { window.localStorage.setItem(SKIP_KEY, on ? '1' : '0'); } catch (e) { /* depolama kapalı */ } };

export const pickWeighted = (rewards, rnd = Math.random()) => {
  const total = rewards.reduce((s, r) => s + r.weight, 0);
  let x = rnd * total;
  for (let i = 0; i < rewards.length; i++) {
    x -= rewards[i].weight;
    if (x < 0) return i;
  }
  return rewards.length - 1;
};

const polar = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const slicePath = (r, a0, a1) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};

const LAYER = { position: 'absolute', left: 0, top: 0, width: '100%', display: 'block', pointerEvents: 'none' };
const CSS = `
@keyframes ck-bulb { 0%,100% { opacity: 1 } 50% { opacity: .25 } }
@keyframes ck-pop { 0% { transform: scale(.6); opacity: 0 } 60% { transform: scale(1.06); opacity: 1 } 100% { transform: scale(1) } }
@keyframes ck-fly { 0% { transform: translate(0,0) rotate(0); opacity: 1 } 100% { transform: translate(var(--x), var(--y)) rotate(540deg); opacity: 0 } }
@keyframes ck-win { 0%,100% { opacity: .15 } 50% { opacity: .6 } }
.ck-bulb { animation: ck-bulb 1.4s step-end infinite }
.ck-hizli .ck-bulb { animation: none }
/* yuvarlak köşe kırpması dönen çarkı her karede maskeletiyordu */
.pn-card:has(.ck-doner) { overflow: visible }
.ck-doner { will-change: transform; transform-origin: 50% 51.244% }
.ck-ibre { position: absolute; left: 44.898%; top: 3.483%; width: 10.204%; overflow: visible; pointer-events: none; will-change: transform; transform-origin: 50% 27.778% }
.ck-tut:active { cursor: grabbing !important }
.ck-win { opacity: .3; animation: ck-win .7s steps(5) 4 }
@keyframes ck-trol { 0%,100% { transform: rotate(0) } 20% { transform: rotate(-3deg) } 45% { transform: rotate(2.4deg) } 70% { transform: rotate(-1.4deg) } }
.ck-trol { animation: ck-trol .5s ease-in-out }
.ck-pop { animation: ck-pop .45s ease-out }
.ck-fly { animation: ck-fly 1.3s cubic-bezier(.15,.7,.4,1) forwards }
.ck-sans { align-self: stretch; margin-top: 10px; padding: 9px 11px 10px; border-radius: 14px; background: rgba(4,14,34,.45); box-shadow: inset 0 0 0 1px rgba(133,190,240,.2); font-size: 12.5px; line-height: 1.25; color: #cfe0f5 }
.ck-sans p { display: flex; align-items: center; margin: 0 } .ck-sans p + p { margin-top: 5px } .ck-sans svg { flex: none; width: 25px; height: 25px; margin-right: 8px } .ck-sans span { flex: 1 } .ck-sans b { font-size: 14px; font-weight: 900; color: #ff9fe2 } .ck-sans .ck-el b { font-size: 17px; color: #ffe36a } .ck-sans .ck-el span { font-weight: 800; color: #fff }
.ck-dolu { height: 7px; margin: 7px 0 5px; border-radius: 5px; overflow: hidden; background: rgba(255,255,255,.14) } .ck-dolu i { display: block; height: 100%; border-radius: 5px; background: linear-gradient(90deg, #ff3b4e, #ffd75e); transition: width .4s }
.ck-sans small { display: block; text-align: center; font-size: 11.5px; color: #a9bddb }
`;

const REWARD_ICON = { coin: 'altin', diamond: 'elmas', income: 'kese', speed: 'roket', bos: 'cizme', marti: 'marti' };
const Icon = ({ reward, s }) => {
  return <image href={Asset.fromModule(reward.image || ICONS[REWARD_ICON[reward.type]]).uri} x={-s / 2} y={-s / 2} width={s} height={s} />;
};

const FILL = {
  sik: ['url(#ckA)', 'url(#ckB)'],
  nadir: ['url(#ckN)', 'url(#ckN)'],
  efsane: ['url(#ckE)', 'url(#ckE)'],
  hazine: ['url(#ckH)', 'url(#ckH)'],
  trol: ['url(#ckT)', 'url(#ckT)'],
  tema: ['url(#ckS)', 'url(#ckS)'],
  elit: ['#ff2438', '#ff2438'],
  elitler: ['url(#ckR)', 'url(#ckP)'], // elit çarkın dilimleri
};
const COLOR = { sik: '#7fe3ff', nadir: '#d9a6ff', efsane: '#ffd84d', hazine: '#ff8fe0', trol: '#c9d58a', tema: '#7dffe0', elit: '#ffb13d', elitler: '#ffb3c4' };
const TITLE = { sik: 'KAZANDIN', nadir: 'KAZANDIN', efsane: 'BÜYÜK ÖDÜL', hazine: 'BÜYÜK ŞANS', tema: 'TEMA ZAMANI', elit: 'İNANILMAZ ŞANS' };
// Trol dilimlerin başlıkları; her seferinde biri seçilir
const TROLL = {
  bos: ['OLTAYA TAKILDI', 'DİĞER TEKİ DE BİZDE', '43 NUMARA, GÜLE GÜLE GİY'],
  marti: ['HIRSIZ VAR', 'SİMİT SANDI', 'GAK DEDİ, GİTTİ'],
};
const titleOf = (r) => (r.type === 'marti' && !r.val ? 'BÖ!' : r.rarity === 'trol' ? TROLL[r.type][Math.floor(Math.random() * TROLL[r.type].length)] : TITLE[r.rarity]);
const byChance = (list) => [...list].sort((a, b) => b.chance - a.chance);
const LISTS = [{ title: 'Elit hazineler', from: 'elit hazine çarkındaki', list: byChance(ELITES), isElite: true }, { title: 'Hazineler', from: 'hazine çarkındaki', list: byChance(NORMALS) }];

// Hazine dilimlerinin çemberdeki rozetleri: normal pembe yıldız, elit altın taç. Çarkın altındaki açıklamada da aynısı durur
const Badge = ({ isElite }) => (isElite ? (
  <g>
    <circle r="13" fill="#d0142a" stroke="#ffe36a" strokeWidth="2.6" />
    <path d="M-7.4 5.6 L-8.6 -4.6 L-3.8 -.8 L0 -7.6 L3.8 -.8 L8.6 -4.6 L7.4 5.6 Z" fill="#ffe36a" stroke="#6a1804" strokeWidth=".8" strokeLinejoin="round" />
  </g>
) : (
  <g>
    <circle r="9.5" fill="#e0189f" stroke="#fff" strokeWidth="1.6" />
    <path d="M0 -6 L1.8 -2 L6 -1.6 L2.8 1.3 L3.7 5.6 L0 3.4 L-3.7 5.6 L-2.8 1.3 L-6 -1.6 L-1.8 -2 Z" fill="#fff" />
  </g>
));

// Her dilimin açısı şansıyla birebir orantılıdır
export const slices = (rewards) => {
  const total = rewards.reduce((s, r) => s + r.weight, 0);
  let a = 0;
  return rewards.map((r) => { const from = a; a += (r.weight / total) * 360; return { from, to: a, mid: (from + a) / 2, size: a - from }; });
};

const Grad = ({ id, a, b }) => (
  <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}>
    <stop offset=".15" stopColor={a} /><stop offset="1" stopColor={b} />
  </radialGradient>
);

// isTreasure: hazine çarkı; elmasla değil, kazanılan hakla (spins) çevrilir. isElite: onun elit olanı. dry: son elitten beri çevriliş sayısı.
// pull(count): ana çarkın sonuçlarını çeker; elit şansı beşlinin içinde de çeviriş çeviriş işler. Verilmezse dilimlerin payına göre çekilir. nextText: kazanılan hazine çarkı ya da çark sandığı birazdan kendiliğinden açılır, düğme (onNext) hemen açar
export default function SpinWheel({ rewards: live, diamonds, cost, free = 0, spins, isTreasure, isElite, dry = 0, pull, nextText, onNext, owned, onStart, onFinish, onBack }) {
  const wheelRef = useRef(null);
  const pointerRef = useRef(null);
  const rotRef = useRef(24); // açılışta yıldız ibrenin altında gizlenmesin
  const rafRef = useRef(0);
  const turnRef = useRef(null); // çarkın süren dönüş hareketi
  const busyRef = useRef(false);
  const finishRef = useRef(null); // çark dönerken animasyonu hemen bitiren işlev
  const tapRef = useRef(-TAP_GAP); // son geçerli dokunuşun zamanı
  const [spinning, setSpinning] = useState(false);
  const [win, setWin] = useState(null); // { index, reward, key }
  // Elit şansı artınca ya da başa dönünce dilimler kayar: çark dönerken ve sonuç ekrandayken eski hali durur, ibre başka dilimi göstermesin
  const held = useRef(live);
  if (!busyRef.current && !win) held.current = live;
  const rewards = held.current, parts = slices(rewards);
  const [series, setSeries] = useState(null); // peş peşe çevirirken durulan ödüller
  const waitRef = useRef(0);
  const dragRef = useRef(null); // dümeni tutan parmak
  const calmRef = useRef(0);
  const [showOdds, setShowOdds] = useState(false);
  const [skip, setSkip] = useState(isSkipOn);

  useEffect(() => () => { cancelAnimationFrame(rafRef.current); clearTimeout(waitRef.current); clearTimeout(calmRef.current); }, []);

  const canSpin = !spinning && !nextText && (isTreasure ? spins > 0 : free > 0 || diamonds >= cost);
  const canSeries = canSpin && !isTreasure && (free >= SERIES || diamonds >= cost * SERIES);
  const isTrial = free >= SERIES; // çarkla tanışan oyuncunun hediye beşlisi: elle de düğmeyle de beşi birden döner
  const isNext = !spinning && !!nextText;
  const isDone = isTreasure && !spinning && !spins; // hak bitti, düğme ana çarka döndürür

  const isEarly = () => {
    const now = performance.now();
    if (now - tapRef.current < TAP_GAP) return true;
    tapRef.current = now;
    return false;
  };

  const place = (rot, kick = 0) => {
    rotRef.current = rot;
    if (wheelRef.current) wheelRef.current.style.transform = `rotate(${rot}deg)`;
    push(kick);
  };
  const push = (kick) => { if (pointerRef.current) pointerRef.current.style.transform = kick ? `rotate(${kick}deg)` : ''; };
  useLayoutEffect(() => {
    place(rotRef.current);
    const pane = wheelRef.current.closest('.pn-body');
    if (pane) pane.scrollTop = 0; // tanıtımın altına kadar inen oyuncu çarkın ortasına düşmesin
  }, []);

  // count kez peş peşe çevirir. Ödüller baştan çekilir, her biri çark durunca verilir.
  // speed: elle savrulduysa bırakma hızı (derece/ms), eksi değer ters yöne döndürür
  const spin = (count, speed = 0) => {
    if (!(count > 1 ? canSeries : canSpin) || busyRef.current || (isEarly() && !speed)) return;
    dragRef.current = null;
    clearTimeout(calmRef.current);
    busyRef.current = true; // ekran yenilenmeden gelen ikinci dokunuş sayılmasın
    held.current = live;
    const parts = slices(live);
    const queue = pull ? pull(count) : Array.from({ length: count }, () => pickWeighted(live));
    const list = queue.map((i) => live[i]);
    onStart(list, free >= count);
    setSpinning(true);
    setSeries(count > 1 ? [] : null);

    const stopAt = (k) => -(parts[queue[k]].from + parts[queue[k]].size * (0.1 + Math.random() * 0.8)); // dilimin içinde rastgele bir yerde dur
    // Çark k. ödülün üstünde durur; from: henüz verilmemiş ilk ödül
    const land = (rot, from, k) => {
      place(rot % 360);
      if (turnRef.current) { turnRef.current.cancel(); turnRef.current = null; }
      setWin({ index: queue[k], reward: list[k], title: titleOf(list[k]), key: Date.now() });
      if (count > 1) setSeries(list.slice(0, k + 1));
      if (k === count - 1) { finishRef.current = null; busyRef.current = false; setSpinning(false); }
      onFinish(list.slice(from, k + 1));
    };
    const turn = (k) => {
      const from = rotRef.current, dir = speed < 0 ? -1 : 1, v = Math.abs(speed);
      // Elle savrulunca dönüş parmağın hızıyla başlar: yavaş savrulan dümen az, hızlı savrulan çok tur atar. Dümen kendiliğinden hızlanmaz
      const laps = count > 1 ? 3 : skip ? 1 : v ? Math.max(1, Math.min(8, Math.round(v * 2.9 - 0.5))) : 6;
      const way = 360 * laps + ((((stopAt(k) - from) * dir) % 360) + 360) % 360;
      const to = from + dir * way;
      const ms = count > 1 ? SERIES_MS : skip ? QUICK_MS : v ? Math.max(2600, Math.min(SPIN_MS, (4 * way) / v)) : SPIN_MS;
      const at = (t) => from + (to - from) * (1 - Math.pow(1 - t, 4));
      // Dönüşü tarayıcının hareket motoru yürütür: oyunun geri kalanı meşgulken bile takılmaz. Aşağıdaki sayaç yalnızca tık sesi ve ibre içindir
      const run = wheelRef.current.animate(Array.from({ length: 121 }, (_, i) => ({ transform: `rotate(${at(i / 120)}deg)` })), { duration: ms, fill: 'forwards' });
      if (turnRef.current) turnRef.current.cancel();
      turnRef.current = run;
      let peg = Math.floor(from / TICK);
      let kick = 0;
      setWin(null);
      finishRef.current = () => { cancelAnimationFrame(rafRef.current); land(stopAt(count - 1), k, count - 1); };
      const frame = () => {
        const t = run.playState === 'finished' ? 1 : Math.min(1, (run.currentTime || 0) / ms); // Safari süreyi yuvarlar, yalnızca süreye bakılırsa çark bitmeyebilir
        if (t >= 1) {
          land(to, k, k);
          if (k === count - 1) return;
          finishRef.current = () => { clearTimeout(waitRef.current); land(stopAt(count - 1), k + 1, count - 1); };
          waitRef.current = setTimeout(() => turn(k + 1), SERIES_GAP);
          return;
        }
        const rot = at(t);
        const p = Math.floor(rot / TICK);
        if (p !== peg) { peg = p; kick = -20 * dir; play('tick'); }
        const old = kick;
        kick = Math.abs(kick) < 0.2 ? 0 : kick * 0.86;
        rotRef.current = rot;
        if (kick !== old) push(kick);
        rafRef.current = requestAnimationFrame(frame);
      };
      rafRef.current = requestAnimationFrame(frame);
    };
    if (skip && !(speed && count === 1)) land(stopAt(count - 1), 0, count - 1); else turn(0); // elden çıkan dümen birden başka yere sıçramaz
  };

  // Parmağın dümenin ortasına göre yeri: açı ve uzaklık (1 = kenar)
  const spotOf = (e) => {
    const b = e.currentTarget.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    return { angle: (Math.atan2(y, x) * 180) / Math.PI, far: Math.hypot(x, y) / (b.width / 2) };
  };
  const grab = (e) => {
    if (!canSpin || busyRef.current || dragRef.current || e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: null, rot: rotRef.current, moved: 0, on: false, log: [] };
  };
  const turnByHand = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.on) {
      // Aşağı yukarı kayan parmak pencereyi kaydırıyordur, dümeni tutmaz (fareyle her yöne çevrilebilir)
      const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y);
      if (Math.hypot(dx, dy) < START_PX) return;
      if (e.pointerType !== 'mouse' && dy > dx) { dragRef.current = null; return; }
      d.on = true; // önceki sonuç, dümen gerçekten çevrilince kalkar
      setWin(null);
      setSeries(null);
    }
    const { angle, far } = spotOf(e);
    if (far < HUB) { d.angle = null; return; }
    if (d.angle === null) { d.angle = angle; return; }
    const step = ((angle - d.angle + 540) % 360) - 180; // 180 derece çizgisinden geçerken sıçramasın
    d.angle = angle;
    d.moved += step;
    const rot = d.rot + d.moved, isPeg = Math.floor(rot / TICK) !== Math.floor(rotRef.current / TICK);
    d.log = [...d.log.filter((x) => e.timeStamp - x.t < FLICK_MS), { t: e.timeStamp, moved: d.moved }]; // dokunuşun kendi saati: oyun o an meşgulse hareketler geç ve üst üste işlenir
    place(rot, isPeg ? (step > 0 ? -14 : 14) : 0);
    if (isPeg) { play('tick'); clearTimeout(calmRef.current); calmRef.current = setTimeout(() => push(0), 90); }
  };
  const release = (e, isLost) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    if (!d.on) return;
    clearTimeout(calmRef.current);
    place(rotRef.current % 360);
    const last = d.log.filter((x) => e.timeStamp - x.t < FLICK_MS);
    if (isLost || last.length < 2 || Math.abs(d.moved) < DRAG_MIN) return;
    const speed = (d.moved - last[0].moved) / Math.max(16, e.timeStamp - last[0].t);
    if (Math.abs(speed) >= FLICK_MIN) spin(isTrial ? SERIES : 1, speed);
  };

  const skipNow = () => { if (finishRef.current && !isEarly()) finishRef.current(); };
  const goBack = () => { if (!isEarly()) onBack(); }; // çift dokunuş kazanılan hazineyi görmeden kapatmasın
  const toggleSkip = () => {
    setSkip(!skip);
    saveSkip(!skip);
    if (!skip && finishRef.current) { tapRef.current = performance.now(); finishRef.current(); } // dönerken açılırsa beklemeden biter
  };

  const total = rewards.reduce((s, r) => s + r.weight, 0);
  const oddsOf = (r) => formatChance((r.weight / total) * 100); // kazanılan ödülün çıkma şansı

  return (
    <View style={{ alignItems: 'center' }}>
      <style>{CSS}</style>
      <div style={{ position: 'relative', width: '100%', maxWidth: 350 }}>
      {/* Üç ayrı katman: dönen çark, sabit göbek, ibre. Çark dönerken yeniden boyanmaz, hazır resmi döndürülür */}
      <svg viewBox="-196 -206 392 402" style={LAYER} aria-hidden="true"><ellipse cx="0" cy="12" rx="168" ry="168" fill="#000" opacity=".35" /></svg>
      <div style={{ position: 'relative', overflow: 'hidden' }}>{/* dönen karenin köşeleri pencereyi taşırmasın */}
      <div ref={wheelRef} className={spinning ? 'ck-doner ck-hizli' : 'ck-doner'}>
      <svg viewBox="-196 -206 392 402" style={{ width: '100%', display: 'block', userSelect: 'none', fontFamily: 'system-ui, sans-serif' }}>
        <defs>
          <Grad id="ckA" a="#1d6fb0" b="#0c3a6b" /><Grad id="ckB" a="#17a3b8" b="#08596f" />
          <Grad id="ckN" a="#9a55e8" b="#4a1b8f" /><Grad id="ckE" a="#ffe27a" b="#d98a06" /><Grad id="ckH" a="#ffb3ec" b="#e0189f" /><Grad id="ckT" a="#7f8a4a" b="#3b4320" /><Grad id="ckS" a="#6ff0d8" b="#0a8f8a" /><Grad id="ckR" a="#f0485a" b="#8a0a1e" /><Grad id="ckP" a="#8a3ad0" b="#3c0f70" />
          <linearGradient id="ckRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a7a" /><stop offset=".4" stopColor="#d0142a" /><stop offset=".75" stopColor="#6e0614" /><stop offset="1" stopColor="#ff5a4a" /></linearGradient>
          <linearGradient id="ckGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0b0" /><stop offset=".35" stopColor="#e8b030" /><stop offset=".7" stopColor="#8f5a0a" /><stop offset="1" stopColor="#f2c650" />
          </linearGradient>
          <linearGradient id="ckWood" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5a2f10" /><stop offset=".4" stopColor="#c07a38" /><stop offset="1" stopColor="#4a240a" />
          </linearGradient>
          <radialGradient id="ckHub" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#3f74b8" /><stop offset="1" stopColor="#071a36" /></radialGradient>
          <radialGradient id="ckShade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}><stop offset=".8" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" /></radialGradient>
        </defs>
        <g>
          {/* dümen kolları */}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={`k${i}`} transform={`rotate(${i * 45 + 22.5})`}>
              <path d="M-6 -150 L-5 -166 C-11 -174 -9 -188 0 -192 C9 -188 11 -174 5 -166 L6 -150 Z" fill="url(#ckWood)" stroke="#2b1405" strokeWidth="2" />
              <rect x="-8" y="-165" width="16" height="5" rx="2" fill="url(#ckGold)" stroke="#4a2f0a" strokeWidth="1" />
            </g>
          ))}
          <circle r="157" fill={isElite ? 'url(#ckRim)' : 'url(#ckGold)'} stroke={isElite ? '#ffe36a' : '#4a2f0a'} strokeWidth="2.5" />
          <circle r="142" fill={isElite ? '#ffe36a' : '#2b1405'} />
          {rewards.map((r, i) => {
            const { from, to, mid, size } = parts[i];
            const k = Math.min(1, size / 34); // dar dilimde yazı küçülür, çok darda yalnızca küçük simge kalır
            return (
              <g key={i} opacity={win && win.index !== i ? 0.45 : 1}>
                <path d={slicePath(R, from, to)} fill={FILL[r.rarity][i % 2]} stroke="#e8b84a" strokeWidth={size > 20 ? 1.6 : size > 3 ? 0.8 : 0} />
                {win && win.index === i && <path className="ck-win" d={slicePath(R, from, to)} fill="#fff" />}
                <g transform={`rotate(${mid})`}>
                  {isTreasure ? (
                    <g transform={`translate(0 ${size > 25 ? -106 : size > 10 ? -114 : -125})`}><Icon reward={r} s={size > 45 ? 50 : size > 25 ? 42 : size > 10 ? 28 : 20} /></g>
                  ) : r.short && size > 17 ? (
                    <>
                      <g transform="translate(0 -112)"><Icon reward={r} s={Math.min(38, size * 1.75)} /></g>
                      <text y="-76" textAnchor="middle" fontSize={Math.min(16 * k, (228 * Math.tan((size * Math.PI) / 360)) / r.short[0].length)} fontWeight="900" fill="#fff" stroke="#04122b" strokeWidth="3" paintOrder="stroke">{r.short[0]}</text>
                      <text y="-64" textAnchor="middle" fontSize={9.5 * k} fontWeight="800" fill="#fff" stroke="#04122b" strokeWidth="2.4" paintOrder="stroke">{r.short[1]}</text>
                    </>
                  ) : size > 3 && <g transform="translate(0 -120)"><Icon reward={r} s={Math.max(21, size * 1.9)} /></g>}
                </g>
              </g>
            );
          })}
          <circle r={R} fill="url(#ckShade)" pointerEvents="none" />
          {Array.from({ length: 24 }, (_, i) => {
            const [x, y] = polar(149.5, i * 15 + 7.5);
            return <circle key={`b${i}`} className="ck-bulb" style={{ animationDelay: `${(i % 3) * -0.45}s` }} cx={x} cy={y} r={i % 3 ? 3.2 : 4.4} fill={i % 3 ? '#fff6cf' : '#ff5548'} stroke="#6b430a" strokeWidth="1" />;
          })}
          {/* ince hazine dilimlerinin yeri çemberde rozetle gösterilir; elit dilimi simge sığmayacak kadar ince olduğu için simgesi üstüne konur */}
          {rewards.map((r, i) => (r.type === 'treasure' || r.type === 'elit') && (
            <g key={`h${i}`} transform={`rotate(${parts[i].mid})`} opacity={win && win.index !== i ? 0.6 : 1}>
              {r.type === 'elit' && <g transform="translate(0 -116)"><Icon reward={r} s={34} /></g>}
              <g transform="translate(0 -149.5)"><Badge isElite={r.type === 'elit'} /></g>
            </g>
          ))}
        </g>
      </svg>
      </div>
      </div>

      <svg viewBox="-196 -206 392 402" style={LAYER}>
        {/* sabit göbek */}
        <circle r="37" fill="url(#ckGold)" stroke="#4a2f0a" strokeWidth="2" />
        <circle r="29" fill="url(#ckHub)" stroke="#4a2f0a" strokeWidth="1.5" />
        <g stroke="#ffd84d" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cy="-13" r="4" /><path d="M0 -9 V16 M-7 -3 H7 M-14 5 C-12 13 -6 16 0 16 C6 16 12 13 14 5" />
        </g>
        {win && win.reward.rarity !== 'trol' && (
          <g key={win.key}>
            {Array.from({ length: 28 }, (_, i) => {
              const [x, y] = polar(110 + (i % 4) * 28, i * (360 / 28));
              return <rect key={i} className="ck-fly" x="-3.5" y="-3.5" width="7" height="7" rx={i % 2 ? 3.5 : 1} fill={['#ffd84d', '#5ce1ff', '#ff6b8b', '#7dffb0'][i % 4]} style={{ '--x': `${x}px`, '--y': `${y}px` }} />;
            })}
          </g>
        )}
      </svg>
      <svg ref={pointerRef} viewBox="-20 -20 40 72" className="ck-ibre">
        <path d="M0 48 L-15 6 A16 16 0 1 1 15 6 Z" fill="#e2332d" stroke="#4d0807" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-8 4 A10 10 0 0 1 -2 -10" stroke="#ffb3a8" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle r="6" fill="url(#ckGold)" stroke="#4d0807" strokeWidth="1.4" />
      </svg>
      {/* tutma alanı: dümenin dairesi. Aşağı yukarı kaydırma pencerenindir (pan-y), yana savurma dümeni çevirir */}
      <div className="ck-tut" aria-hidden="true" onPointerDown={grab} onPointerMove={turnByHand} onPointerUp={(e) => release(e)} onPointerCancel={(e) => release(e, true)} onLostPointerCapture={(e) => release(e, true)}
        style={{ position: 'absolute', left: '1%', top: '3.5%', width: '98%', height: 0, paddingBottom: '98%', borderRadius: '50%', touchAction: 'pan-y', cursor: canSpin ? 'grab' : 'default', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }} />
      <div style={{ position: 'absolute', left: '40.5%', top: '42%', width: '19%', height: 0, paddingBottom: '19%', borderRadius: '50%' }} />
      </div>

      <View style={{ height: 62, justifyContent: 'center', alignSelf: 'stretch' }}>
        {series ? (
          <View style={{ gap: 4 }}>
            <Text numberOfLines={1} style={{ color: win ? COLOR[win.reward.rarity] : '#cfe0f5', textAlign: 'center', fontSize: 13, lineHeight: 16, fontWeight: '800' }}>{win ? `${win.reward.label}, şansı ${oddsOf(win.reward)}` : `${series.length + 1}. çeviriş…`}</Text>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              {Array.from({ length: SERIES }, (_, i) => {
                const r = series[i];
                return (
                  <View key={i} style={{ flex: 1, height: 42, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', borderColor: r ? COLOR[r.rarity] : 'rgba(133,190,240,0.22)', backgroundColor: 'rgba(0,0,0,0.4)' }}>
                    {r && <div className={r.rarity === 'trol' ? 'ck-trol' : 'ck-pop'} style={{ textAlign: 'center' }}><Image source={r.image || ICONS[REWARD_ICON[r.type]]} style={{ width: 23, height: 23, alignSelf: 'center' }} resizeMode="contain" /><Text numberOfLines={1} style={{ display: 'block', textAlign: 'center', color: COLOR[r.rarity], fontSize: 10.5, lineHeight: 13, fontWeight: '800' }}>{r.tag}</Text></div>}
                  </View>
                );
              })}
            </View>
          </View>
        ) : win ? (
          <div className={win.reward.rarity === 'trol' ? 'ck-trol' : 'ck-pop'} key={win.key}>
            <View style={{ alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.45)', paddingVertical: 7, borderRadius: 14, borderWidth: 1.5, borderColor: COLOR[win.reward.rarity] }}>
              <Text style={{ color: '#cfe0f5', fontSize: 11, fontWeight: 'bold' }}>{`${isElite ? 'ELİT HAZİNE ÇARKI' : isTreasure ? 'HAZİNE ÇARKI' : win.title}, ŞANSI ${oddsOf(win.reward)}`}</Text>
              <Text style={{ color: COLOR[win.reward.rarity], fontSize: win.reward.label.length > 24 ? 15 : 19, fontWeight: '900', textAlign: 'center' }}>{win.reward.label}</Text>
            </View>
          </div>
        ) : (
          <Text style={{ color: '#cfe0f5', textAlign: 'center', fontSize: 13 }}>{spinning ? 'Dümen dönüyor…' : isTreasure ? `Elinle yana savur ya da düğmeye bas. ${isElite ? 'Elit bir' : 'Bir'} hazine kesin senin, dilimler şansları kadar geniş.` : isTrial ? `İlk ${SERIES} çevirişin bizden, elmas harcamaz. Düğmeye bas ya da dümeni elinle yana savur.` : free ? 'Günün ilk çevirişi bizden. Düğmeye bas ya da dümeni elinle yana savur.' : 'Elinle yana savur ya da düğmeye bas. Dilimler şansları kadar geniş: sandıklı olan tema sandığını açar, yeşiller şaka yapar.'}</Text>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch', marginTop: 8 }}>
      <TouchableOpacity onPress={spinning ? skipNow : isNext ? onNext : isDone ? goBack : () => spin(isTrial ? SERIES : 1)} disabled={!canSpin && !isNext && !isDone && !spinning} style={{ flex: 1, paddingVertical: 13, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: canSpin || isNext ? '#FFC832' : isDone || spinning ? '#1d4f94' : '#3a4a63', borderBottomWidth: 4, borderBottomColor: canSpin || isNext ? '#B9780F' : isDone || spinning ? '#0c2650' : '#263448' }}>
        <Text style={{ color: canSpin || isNext ? '#3b2300' : isDone || spinning ? '#fff' : '#9fb0c8', fontWeight: '800', fontSize: 16 }}>
          {spinning ? 'Atla' : isNext ? nextText : isDone ? 'Kaptanın çarkına dön' : isElite ? 'Elit hazineyi çevir' : isTreasure ? 'Hazineyi çevir' : isTrial ? `Ücretsiz ${SERIES} kez çevir` : free ? 'Ücretsiz çevir' : diamonds < cost ? `${cost} elmas gerekli` : `Çevir: ${cost}`}
        </Text>
        {canSpin && !isTreasure && !free && <Ico n="elmas" s={22} style={{ marginLeft: 6 }} />}
      </TouchableOpacity>

      {!isTreasure && !spinning && !nextText && !isTrial && (
        <TouchableOpacity onPress={() => spin(SERIES)} disabled={!canSeries} style={{ flex: 1, paddingVertical: 13, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: canSeries ? '#2f8fe0' : '#3a4a63', borderBottomWidth: 4, borderBottomColor: canSeries ? '#154f86' : '#263448' }}>
          <Text style={{ color: canSeries ? '#fff' : '#9fb0c8', fontWeight: '800', fontSize: 16 }}>{`${SERIES} kez: ${cost * SERIES}`}</Text>
          <Ico n="elmas" s={22} style={{ marginLeft: 6, opacity: canSeries ? 1 : 0.5 }} />
        </TouchableOpacity>
      )}
      </View>

      {!isTreasure && (
        <div className="ck-sans">
          <p className="ck-el"><svg viewBox="-15 -15 30 30"><Badge isElite /></svg><span>Elit hazine çarkı</span><b>{formatChance(eliteChance(dry))}</b></p>
          <div className="ck-dolu"><i style={{ width: `${((dry % ELITE_EVERY) / ELITE_EVERY) * 100}%` }} /></div>
          <small>{`${ELITE_EVERY - (dry % ELITE_EVERY)} çeviriş sonra şansın ${formatChance(eliteChance(dry + ELITE_EVERY - (dry % ELITE_EVERY)))} olacak`}</small>
          <p><svg viewBox="-15 -15 30 30"><g transform="scale(1.3)"><Badge /></g></svg><span>Hazine çarkı</span><b>{formatChance(live.find((r) => r.type === 'treasure').weight)}</b></p>
        </div>
      )}

      <TouchableOpacity onPress={toggleSkip} role="switch" aria-checked={skip} style={{ flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 44, paddingHorizontal: 10, marginTop: 2 }}>
        <Text style={{ color: '#cfe0f5', fontSize: 13, fontWeight: '600' }}>Animasyonu atla</Text>
        <View style={{ width: 38, height: 22, borderRadius: 11, padding: 2, backgroundColor: skip ? '#2fae6b' : '#3a4a63', alignItems: skip ? 'flex-end' : 'flex-start' }}>
          <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' }} />
        </View>
      </TouchableOpacity>

      <Text style={{ alignSelf: 'stretch', color: '#9fb6d6', fontSize: 12, marginTop: 6 }}>Hazinelerin etkileri kalıcıdır. Sende olan yine çıkarsa yazan kadar elmas verir: nadir olan daha çok.</Text>
      {(isTreasure && !isElite ? [...LISTS].reverse() : LISTS).map((g) => (
      <View key={g.title} style={{ alignSelf: 'stretch', marginTop: 10 }}>
        <Text style={{ color: g.isElite ? '#ffe36a' : '#fff', fontWeight: '800', fontSize: 15 }}>{`${g.title}  ${g.list.filter((it) => owned.includes(it.key)).length}/${g.list.length}`}</Text>
        <Text style={{ color: '#9fb6d6', fontSize: 12, marginTop: 1, marginBottom: 7 }}>{`Yüzdeler ${g.from} şanslarıdır.`}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {g.list.map((it) => {
            const has = owned.includes(it.key), ink = g.isElite ? COLOR.elit : COLOR.hazine;
            return (
              <View key={it.key} style={{ width: 'calc(50% - 3px)', flexDirection: 'row', alignItems: 'center', gap: 7, padding: 7, borderRadius: 12, borderWidth: 1, borderColor: has ? ink : g.isElite ? 'rgba(255,207,90,0.3)' : 'rgba(133,190,240,0.18)', backgroundColor: has ? (g.isElite ? 'rgba(208,20,42,0.28)' : 'rgba(224,24,159,0.18)') : g.isElite ? 'rgba(208,20,42,0.1)' : 'rgba(255,255,255,0.05)' }}>
                <Ico n={it.key} s={34} style={{ opacity: has ? 1 : 0.45 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#fff', fontSize: 11.5, lineHeight: 14, fontWeight: '700' }}>{it.name}</Text>
                  <Text style={{ color: '#FFC832', fontSize: 11, lineHeight: 14, fontWeight: '700', marginTop: 1 }}>{itemText(it)}</Text>
                  <Text style={{ color: has ? ink : '#9fb6d6', fontSize: 11, lineHeight: 14, marginTop: 1 }}>{`Şansı ${formatChance(it.chance)}${has ? ', sende' : ''}`}</Text>
                  <Text style={{ color: '#7dffb0', fontSize: 11, lineHeight: 14, fontWeight: '700' }}>Tekrarı {it.again} <Ico n="elmas" s={12} /></Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
      ))}

      <TouchableOpacity onPress={() => setShowOdds((v) => !v)} style={{ paddingVertical: 9 }}>
        <Text style={{ color: '#7fe3ff', fontSize: 12, fontWeight: 'bold' }}>{showOdds ? 'Ödül şanslarını gizle' : 'Ödül şanslarını göster'}</Text>
      </TouchableOpacity>
      {showOdds && (
        <View style={{ alignSelf: 'stretch', marginBottom: 8 }}>
          {rewards.map((r, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 }}>
              <Text style={{ color: COLOR[r.rarity], fontSize: 12, fontWeight: 'bold' }}>{r.label}</Text>
              <Text style={{ color: '#fff', fontSize: 12 }}>{formatChance((r.weight / total) * 100)}</Text>
            </View>
          ))}
        </View>
      )}

    </View>
  );
}
