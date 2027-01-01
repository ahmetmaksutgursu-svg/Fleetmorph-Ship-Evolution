import React from 'react';

// İlk giriş rehberi: oyunu durdurmaz, ekranı kapatmaz. Üstte tek cümle yazar, bir el yapılacak hareketi gösterir; adım yapılınca kendiliğinden ilerler.
// Seviye 3 gemiye kadar birleştirmeyi öğretir, sonra Tour.js düğmeleri tek tek tanıtır.
const KEY = 'shipmerge.rehber'; // yalnızca bu tarayıcıda. '1': bitti ya da atlandı, 'b': birleştirme öğretiliyor, 't4': tanıtımın 4. durağı
export const GUIDE_LEVEL = 3;
export const MERGING = 'b';
// Rehberin kaldığı yer: null (rehber yok), MERGING ya da tanıtım durağının sırası. Sayfa yenilenince kaldığı yerden sürer
export const readGuide = (topLevel, merges) => {
  let at = null;
  try { at = window.localStorage.getItem(KEY); } catch (e) { /* depolama kapalı */ }
  if (!at) return topLevel === 1 && !merges ? MERGING : null;
  if (at === '1' || topLevel > 9) return null; // bu tarayıcıda ilerlemiş başka bir hesap açıldıysa da rehber yok
  return at === MERGING ? MERGING : Number(at.slice(1)) || 0;
};
export const saveGuide = (at) => { try { window.localStorage.setItem(KEY, at === null ? '1' : at === MERGING ? at : `t${at}`); } catch (e) { /* depolama kapalı */ } };

const CSS = `
.gd { position: absolute; top: 110px; left: 76px; right: 76px; z-index: 95; display: flex; justify-content: center; pointer-events: none; font: 600 13px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #fff }
.gd-kart { width: 100%; max-width: 330px; box-sizing: border-box; padding: 9px 12px 8px; border-radius: 15px; background: linear-gradient(#1d4f94, #0c2650); box-shadow: 0 0 0 1.5px #ffd75e, 0 8px 22px rgba(0,0,0,.45); text-align: center; animation: gd-gel .3s cubic-bezier(.2,1.3,.5,1) }
@keyframes gd-gel { from { transform: translateY(-12px) scale(.94); opacity: 0 } }
.gd-alt { display: flex; align-items: center; justify-content: space-between; margin-top: 5px } .gd-nokta { display: flex; gap: 5px }
.gd-nokta i { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,.28) } .gd-nokta .ok { background: #ffd75e }
.gd button { pointer-events: auto; font: inherit; border: 0; cursor: pointer; margin: -8px -8px -7px 0; padding: 9px 10px; background: none; color: #c3d8f5; font-size: 12.5px; text-decoration: underline; text-underline-offset: 3px }
.gd-el { position: absolute; z-index: 98; width: 40px; height: 44px; margin: -4px 0 0 -13px; pointer-events: none; filter: drop-shadow(0 3px 4px rgba(0,0,0,.5)) }
.gd-tasi { animation: gd-tasi 2s ease-in-out infinite }
@keyframes gd-tasi { 0% { transform: none; opacity: 0 } 12% { transform: none; opacity: 1 } 24% { transform: scale(.88) } 72% { transform: translate(var(--dx), var(--dy)) scale(.88); opacity: 1 } 88%, 100% { transform: translate(var(--dx), var(--dy)); opacity: 0 } }
.gd-dokun { animation: gd-dokun .9s ease-in-out infinite } @keyframes gd-dokun { 50% { transform: translateY(9px) scale(.9) } }
.gd-ustten { top: -50px; left: 50%; margin: 0 0 0 -20px; animation: gd-ustten .9s ease-in-out infinite } @keyframes gd-ustten { from, to { transform: rotate(180deg) } 50% { transform: translateY(9px) rotate(180deg) } }
.gd-halka { position: absolute; top: -4px; right: -4px; bottom: -4px; left: -4px; z-index: 97; border-radius: 15px; border: 3px solid #ffd75e; pointer-events: none; animation: gd-halka 1s ease-in-out infinite alternate } @keyframes gd-halka { to { opacity: .25; transform: scale(1.05) } }
`;

const Hand = ({ className, style }) => (
  <svg className={`gd-el ${className}`} style={style} viewBox="0 0 40 44" aria-hidden="true">
    <path d="M13 3.5c2.3 0 4 1.7 4 4V19l1-.1c.4-1.9 1.8-2.9 3.5-2.9 1.9 0 3.2 1.1 3.6 2.9.6-.6 1.5-.9 2.4-.9 2 0 3.3 1.3 3.6 3.2.5-.3 1.1-.5 1.8-.5 2.1 0 3.6 1.6 3.6 3.8v5.7C36.5 37 32 41.5 25.5 41.5h-2.7c-4.3 0-7.2-1.6-9.6-5L5.400 25.700c-1.300-1.900-1-4.100.6-5.200 1.500-1 3.300-.7 4.600.8L9 19V7.500c0-2.300 1.700-4 4-4z" fill="#fff" stroke="#10233f" strokeWidth="2.4" strokeLinejoin="round" />
  </svg>
);
// from, to: 340x540'lık oyun alanındaki noktalar; to yoksa "dokun" hareketi
export const GuideHand = ({ from, to }) => (to
  ? <Hand key={`${from}-${to}`} className="gd-tasi" style={{ left: from[0], top: from[1], '--dx': `${to[0] - from[0]}px`, '--dy': `${to[1] - from[1]}px` }} />
  : <Hand key={`${from}`} className="gd-dokun" style={{ left: from[0], top: from[1] }} />);
// Düğmenin çevresinde parlayan çerçeve ve düğmeyi yukarıdan gösteren el (fiyatı kapatmasın)
export const GuideMark = () => <><div className="gd-halka" /><Hand className="gd-ustten" /></>;

const cell = (i) => [135 + (i % 2) * 70, 130 + Math.floor(i / 2) * 70]; // ızgara gözünün ortası
const STEPS = 5;
// Oyunun o anki hâline göre adım. button: "Hızlı al" düğmesi gösterilir, isWaiting: yapacak bir şey yok, sandık bekleniyor
export const guideStep = ({ grid, tracked, bought, merges, chests, canAfford }) => {
  const at = (f) => grid.findIndex((s) => s && f(s));
  const chest = at((s) => s.isChest), free = at((s) => !s.isChest && !s.isGhost), ghost = at((s) => s.isGhost);
  const no = merges > 0 ? 5 : 0, goal = `Hedefin Seviye ${GUIDE_LEVEL} gemi.`;
  if (free < 0 && ghost < 0 && !bought && chest < 0) return { no: 1, text: 'Hoş geldin kaptan! İlk gemin hediye, al bakalım.', button: true };
  if (!tracked && free >= 0) return { no: no || 2, text: 'Gemini kesik çizgili piste sürükle. Her turda altın kazandırır.', from: cell(free), to: [40, 215] };
  // Birleşebilecek en yüksek çift; sürüklenecek olan ızgarada durmalı, hedef pistteki geminin gölgesi de olabilir
  let pair = null, ghosts = null;
  grid.forEach((a, i) => grid.forEach((b, k) => {
    if (i === k || !a || !b || a.isChest || b.isChest || Number(a.level) !== Number(b.level)) return;
    if (!a.isGhost) { if (!pair || Number(a.level) > pair.level) pair = { from: i, to: k, level: Number(a.level) }; } else if (b.isGhost && (!ghosts || Number(a.level) > ghosts.level)) ghosts = { from: i, level: Number(a.level) };
  }));
  if (pair) return { no: no || 4, text: !merges ? 'Şimdi bu gemiyi aynı seviyedeki geminin üstüne sürükle, birleşsinler!' : pair.level > 1 ? `İki Seviye ${pair.level} gemin var! Birleştir, Seviye ${pair.level + 1} olsun.` : `Harika! Aynı seviyedekileri birleştirmeye devam et. ${goal}`, from: cell(pair.from), to: cell(pair.to) };
  if (chest >= 0) return { no: no || 3, text: merges ? `Yeni sandık indi, içinde gemi var. Dokun aç. ${goal}` : 'Hediye sandığı indi! Açmak için dokun.', from: cell(chest) };
  if (ghosts) return { no: no || 4, text: 'Aynı seviyedeki iki gemin de pistte. Birini geri çağır: ızgaradaki gölgesine dokun.', from: cell(ghosts.from) };
  if (canAfford) return { no: no || 3, text: merges ? `Altının yetti, bir gemi daha al. ${goal}` : 'Altının yetti. Bir gemi daha al.', button: true };
  return { no: no || 3, isWaiting: true, text: merges ? `Güzel! Gemilerin altın topluyor, birazdan bir sandık inecek. ${goal}` : chests > 0 ? 'Gemilerin tur attıkça altın birikiyor. Yetince bir gemi daha al.' : 'Güzel! Gemin altın topluyor. Birazdan bir hediye sandığı inecek.' };
};

export default function Guide({ step, onEnd }) {
  return (
    <div className="gd" role="status">
      <style>{CSS}</style>
      <div className="gd-kart" key={step.text}>
        {step.text}
        <div className="gd-alt">
          <span className="gd-nokta">{Array.from({ length: STEPS }, (_, i) => <i key={i} className={i < step.no ? 'ok' : ''} />)}</span>
          <button onClick={onEnd}>Tanıtımı atla</button>
        </div>
      </div>
    </div>
  );
}
