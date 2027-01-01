import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Ico from './Ico';
import { LEVEL_BOOST, LEVEL_CAP, levelGems } from '../constants/economy';

// Oyuncu seviyesi atlayınca üstten inen ödül şeridi. Oyunu durdurmaz, dokunmayı engellemez; ödül o sırada hesaba işlenmiştir.
const SHOW_MS = 3600;
const CSS = `
.lu { position: fixed; top: 164px; left: 0; right: 0; z-index: 100000; display: flex; justify-content: center; pointer-events: none; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #fff }
.lu-serit { position: relative; display: flex; align-items: center; gap: 12px; max-width: min(92vw, 380px); box-sizing: border-box; padding: 10px 18px 10px 10px; border-radius: 22px; background: linear-gradient(#6b3fd1, #321a78); box-shadow: 0 0 0 2px #ffd75e, 0 10px 30px rgba(0,0,0,.5); animation: lu-in .5s cubic-bezier(.2,1.5,.4,1) both, lu-out .35s ${SHOW_MS - 350}ms ease-in forwards }
@keyframes lu-in { from { transform: translateY(-40px) scale(.6); opacity: 0 } } @keyframes lu-out { to { transform: translateY(-24px) scale(.9); opacity: 0 } }
.lu-no { flex: none; display: grid; place-items: center; width: 58px; height: 58px; border-radius: 50%; background: radial-gradient(circle at 38% 30%, #fff3bd, #f7b521 55%, #a96f08); box-shadow: 0 0 0 3px rgba(255,255,255,.25); color: #3b2300; font-size: 24px; font-weight: 900; animation: lu-no .7s .15s cubic-bezier(.2,1.6,.4,1) both } @keyframes lu-no { from { transform: scale(0) rotate(-180deg) } }
.lu b { display: block; font-size: 17px; line-height: 1.2; font-weight: 900; color: #ffe08a } .lu-odul { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px } .lu-odul span { display: flex; align-items: center; gap: 4px; padding: 3px 9px 3px 6px; border-radius: 99px; background: rgba(4,14,34,.42); font-size: 13.5px; font-weight: 800 }
.lu-k { position: absolute; left: 38px; top: 50%; width: 8px; height: 8px; margin: -4px; border-radius: 50%; animation: lu-k .9s .2s cubic-bezier(.1,.7,.4,1) both } @keyframes lu-k { 0% { transform: rotate(var(--a)) translateX(20px); opacity: 0 } 12% { opacity: 1 } 100% { transform: rotate(var(--a)) translateX(var(--d)) scale(.2); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .lu-serit, .lu-no { animation-duration: .01s } .lu-serit { animation: none } .lu-k { display: none } }
.lc { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; padding: 10px 14px 10px 10px; border-radius: 16px; background: linear-gradient(180deg, rgba(107,63,209,.42), rgba(50,26,120,.38)); box-shadow: inset 0 0 0 1px rgba(190,160,255,.35) }
.lc .lu-no { width: 46px; height: 46px; font-size: 19px; animation: none } .lc-ic { flex: 1; min-width: 0 } .lc-ust { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; font-weight: 800; color: #fff } .lc-ust span { font-size: 12px; font-weight: 600; color: #c9bdf2; white-space: nowrap }
.lc-cubuk { height: 8px; margin-top: 6px; border-radius: 5px; background: rgba(0,0,0,.42); overflow: hidden } .lc-cubuk i { display: block; height: 100%; border-radius: 5px; background: linear-gradient(90deg, #b48cff, #ffd75e) } .lc p { margin: 6px 0 0; font-size: 12.5px; line-height: 1.35; color: #ddd3fa } .lc p b { color: #ffe08a }
`;
const COLORS = ['#ffd75e', '#8ff0ff', '#ffffff', '#ff9ad5'];

// win: { level, gems, gold, boost: 5x altının süresi (ms) }
export default function LevelUp({ win, format, onDone }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => { const timer = setTimeout(() => done.current(), SHOW_MS); return () => clearTimeout(timer); }, []);
  return createPortal(
    <div className="lu" role="status">
      <style>{CSS}</style>
      <div className="lu-serit">
        {Array.from({ length: 14 }, (_, i) => <i key={i} className="lu-k" style={{ background: COLORS[i % 4], '--a': `${i * 25.7}deg`, '--d': `${70 + (i % 4) * 18}px` }} />)}
        <div className="lu-no">{win.level}</div>
        <div>
          <b>{win.level >= LEVEL_CAP ? 'En yüksek seviye!' : 'Seviye atladın!'}</b>
          <div className="lu-odul">
            <span><Ico n="elmas" s={19} />+{win.gems}</span>
            <span><Ico n="altin" s={19} />+{format(win.gold)}</span>
            {win.boost > 0 && <span><Ico n="kese" s={19} />{win.boost / 60e3} dk 5x altın</span>}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// Görevler penceresinin başı: seviye çubuğu ve sıradaki seviyenin ödülü
export function LevelCard({ level, xp, need, format }) {
  const isTop = level >= LEVEL_CAP, next = level + 1, big = Math.ceil(next / 5) * 5;
  return (
    <div className="lc">
      <style>{CSS}</style>
      <div className="lu-no">{level}</div>
      <div className="lc-ic">
        <div className="lc-ust">Kaptan seviyen <span>{isTop ? `${LEVEL_CAP} / ${LEVEL_CAP}` : `${format(xp)} / ${format(need)} XP`}</span></div>
        <div className="lc-cubuk"><i style={{ width: `${isTop ? 100 : Math.min(100, (xp / need) * 100)}%` }} /></div>
        {isTop ? <p>Ulaşılabilecek en yüksek seviyedesin, efsane kaptan!</p> : <p>{next}. seviye: <b>{levelGems(next)} elmas</b>{next === big ? `, altın ve ${LEVEL_BOOST / 60e3} dk 5x altın` : <> ve altın. Büyük ödül {big}. seviyede: <b>{levelGems(big)} elmas</b></>}{level >= 10 && `. En yüksek seviye ${LEVEL_CAP}.`}</p>}
      </div>
    </div>
  );
}
