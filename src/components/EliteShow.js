import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useBack } from '../utils/back';
import Ico from './Ico';
import { ELITES, ITEMS, formatChance, itemText } from '../constants/items';
import { play } from '../utils/sound';

// Ana çarktan elit hazine çarkı ya da onun içinden bir hazine çıkınca bütün ekranı kaplayan patlama. Patlama 0,55. saniyede olur ('elit' sesiyle eşleşir).
const CSS = `
.el { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 100000; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; overflow: hidden; cursor: pointer; user-select: none; text-align: center; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: radial-gradient(circle at 50% 42%, rgba(96,22,92,.94), rgba(14,4,34,.97)); animation: el-ac .2s }
@keyframes el-ac { from { opacity: 0 } }
.el-sahne { position: relative; width: 250px; height: 250px; animation: el-sars .5s .55s linear } @keyframes el-sars { 15% { transform: translate(-9px, 6px) } 35% { transform: translate(8px, -7px) } 55% { transform: translate(-6px, -4px) } 75% { transform: translate(4px, 5px) } }
.el-sahne > * { position: absolute; left: 50%; top: 50% }
.el-isin { width: 170vmax; height: 170vmax; margin: -85vmax 0 0 -85vmax; border-radius: 50%; background: repeating-conic-gradient(rgba(255,205,90,.42) 0 7deg, transparent 7deg 20deg); -webkit-mask: radial-gradient(#000 6%, transparent 52%); mask: radial-gradient(#000 6%, transparent 52%); animation: el-gir .7s .55s ease-out both, el-don 26s .55s linear infinite } @keyframes el-gir { from { opacity: 0 } } @keyframes el-don { to { rotate: 360deg } }
.el-toz { width: 9px; height: 9px; margin: -4px; border-radius: 50%; background: #ffd75e; animation: el-toz .55s ease-in both } @keyframes el-toz { from { opacity: 0; transform: rotate(var(--a)) translateX(var(--d)) scale(.3) } 40% { opacity: 1 } to { opacity: .2; transform: rotate(calc(var(--a) + 60deg)) translateX(0) } }
.el-patla { width: 220px; height: 220px; margin: -110px; border-radius: 50%; background: radial-gradient(#fff, #fff1b0 26%, #ff9a2e 48%, rgba(232,42,120,.7) 62%, transparent 72%); animation: el-patla .75s .55s cubic-bezier(.1,.7,.3,1) both } @keyframes el-patla { 0% { opacity: 0; transform: scale(.1) } 12% { opacity: 1 } 100% { opacity: 0; transform: scale(4.6) } }
.el-halka { width: 150px; height: 150px; margin: -75px; border-radius: 50%; box-sizing: border-box; border: 7px solid #ffd75e; animation: el-halka 1s .55s cubic-bezier(.1,.7,.3,1) both } @keyframes el-halka { 0% { opacity: 0; transform: scale(.2) } 8% { opacity: 1 } 100% { opacity: 0; transform: scale(5) } }
.el-kivil { width: 13px; height: 13px; margin: -6px; border-radius: 3px; animation: el-kivil 1.5s .55s cubic-bezier(.08,.75,.35,1) both } @keyframes el-kivil { 0% { opacity: 0; transform: rotate(var(--a)) translateX(0) } 6% { opacity: 1 } 70% { opacity: 1 } 100% { opacity: 0; transform: rotate(var(--a)) translateX(var(--d)) rotate(500deg) scale(.4) } }
.el-esya { width: 190px; height: 190px; margin: -95px; animation: el-esya .75s .58s cubic-bezier(.2,1.5,.4,1) both } @keyframes el-esya { from { opacity: 0; transform: scale(0) rotate(-200deg) } } .el-esya > div { filter: drop-shadow(0 0 22px rgba(255,214,94,.85)); animation: el-sal 2.2s 1.4s ease-in-out infinite } @keyframes el-sal { 50% { transform: translateY(-9px) rotate(3deg) } }
.el-t { position: relative; animation: el-t .5s 1s cubic-bezier(.2,1.4,.5,1) both } @keyframes el-t { from { opacity: 0; transform: translateY(26px) scale(.7) } }
.el h2 { margin: 6px 0 0; font-size: clamp(25px, 7.6vw, 42px); line-height: 1.1; font-weight: 900; letter-spacing: .5px; background: linear-gradient(#fff6cf 20%, #ffd048 55%, #ff9a1f); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 rgba(70,12,40,.85)) }
.el-ad { margin-top: 8px; font-size: 22px; font-weight: 900 } .el-etki { margin-top: 3px; font-size: 16px; font-weight: 700; color: #ffd6f2 } .el-sans { margin-top: 5px; font-size: 13px; color: #d9b6e6 }
.el-elmas { display: inline-flex; align-items: center; gap: 8px; margin-top: 12px; padding: 7px 18px; border-radius: 99px; background: rgba(125,255,176,.16); box-shadow: inset 0 0 0 1.5px #4be08e; font-size: 20px; font-weight: 900; color: #9dffc6 }
.el button { position: relative; min-width: 190px; min-height: 48px; margin-top: 22px; border: 0; border-radius: 15px; background: linear-gradient(#ffd75e, #f7b521); box-shadow: 0 3px 0 #a96f08; color: #3b2300; font: 800 17px system-ui, sans-serif; cursor: pointer }
@media (max-height: 560px) { .el-sahne { width: 170px; height: 170px } .el-esya { scale: .75 } .el button { margin-top: 10px } }
@media (prefers-reduced-motion: reduce) { .el * { animation-duration: .01s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important } }
`;
const COLORS = ['#ffd75e', '#ff7ac8', '#ffffff', '#8ff0ff', '#ff8a4d'];

// itemKey: çıkan hazine (items.js), isNew: ilk kez mi, gems: tekrarında gelen elmas. itemKey yoksa ana çarktan elit hazine çarkı çıkmıştır, kapanınca o çark açılır
export default function EliteShow({ itemKey, isNew, gems, onDone }) {
  const it = ITEMS.find((x) => x.key === itemKey);
  const openedAt = useRef(Date.now());
  useEffect(() => { play('elit'); }, []);
  const close = () => { if (Date.now() - openedAt.current > 1300) onDone(); }; // çarkı atlayan çift dokunuş kapatmasın
  useBack(close);
  return createPortal(
    <div className="el" onClick={close} role="dialog" aria-label={it ? `Elit item: ${it.name}` : 'Elit hazine çarkı çıktı'}>
      <style>{CSS}</style>
      <div className="el-sahne">
        <div className="el-isin" />
        {Array.from({ length: 18 }, (_, i) => <i key={`t${i}`} className="el-toz" style={{ '--a': `${i * 20}deg`, '--d': `${130 + (i % 3) * 34}px`, animationDelay: `${(i % 6) * 25}ms` }} />)}
        <div className="el-halka" />
        <div className="el-halka" style={{ animationDelay: '.7s', borderColor: '#ff7ac8' }} />
        {Array.from({ length: 40 }, (_, i) => <i key={i} className="el-kivil" style={{ background: COLORS[i % 5], '--a': `${i * 9 + (i % 2) * 4}deg`, '--d': `${170 + ((i * 53) % 170)}px` }} />)}
        <div className="el-esya"><div><Ico n={it ? it.key : 'elithazine'} s={190} /></div></div>
        <div className="el-patla" />
      </div>
      <h2 className="el-t">{it ? 'ELİT İTEM ÇIKARDINIZ!' : 'ELİT HAZİNE ÇARKI ÇIKARDINIZ!'}</h2>
      <div className="el-t" style={{ animationDelay: '1.12s' }}>
        <div className="el-ad">{it ? it.name : 'Elit bir hazine kesin senin'}</div>
        <div className="el-etki">{it ? itemText(it) : `İçindeki ${ELITES.length} hazinenin hepsi elit`}</div>
        {it && <div className="el-sans">Elit çarktaki şansı {formatChance(it.chance)}</div>}
      </div>
      {it && !isNew && <div className="el-t" style={{ animationDelay: '1.3s' }}><span className="el-elmas">Sende vardı: +{gems} <Ico n="elmas" s={26} /></span></div>}
      <div className="el-t" style={{ animationDelay: '1.5s' }}><button type="button">{!it ? 'Elit çarkı aç' : isNew ? 'Hazinelere ekle' : 'Elmasları al'}</button></div>
    </div>,
    document.body,
  );
}
