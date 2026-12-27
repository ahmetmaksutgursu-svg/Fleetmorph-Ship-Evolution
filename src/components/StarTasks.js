import React from 'react';
import Ico from './Ico';
import { STAR_TASK_COUNT, STAR_TASK_GEMS } from '../constants/rebirth';

const CSS = `
.yg { margin-bottom: 14px; padding: 13px 13px 11px; border-radius: 18px; background: linear-gradient(150deg, rgba(255,192,46,.2), rgba(120,70,190,.24)); box-shadow: inset 0 0 0 1px rgba(255,215,94,.42) } .yg.hazir { box-shadow: inset 0 0 0 1.5px #ffd75e }
.yg-ust { display: flex; align-items: baseline; justify-content: space-between; gap: 10px } .yg-ust h3 { margin: 0; font-size: 16px; font-weight: 800; color: #fff } .yg-ust span { font-size: 12px; color: #d5cbe9 }
.yg-is { display: flex; align-items: center; gap: 11px; margin-top: 9px } .yg-yazi { flex: 1; min-width: 0 } .yg-is b { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; font-weight: 700; color: #fff } .yg-is b span { flex: none; font-size: 12.5px; font-weight: 600; color: #d5cbe9; font-variant-numeric: tabular-nums }
.yg-bar { height: 8px; margin-top: 6px; overflow: hidden; border-radius: 5px; background: rgba(0,0,0,.42) } .yg-bar i { display: block; height: 100%; border-radius: 5px; background: linear-gradient(90deg, #ffb52e, #ffe07a) }
.pn .yg .pn-gold { flex: none; display: flex; align-items: center; gap: 4px; padding: 10px 14px } .yg-odul { flex: none; display: flex; align-items: center; gap: 3px; font-size: 15px; font-weight: 800; color: #a9ecff }
.yg small { display: block; margin-top: 8px; font-size: 12px; color: #d5cbe9 }
`;
// Yıldız görevleri (rebirth.js): task, starTask(...) sonucu
export default function StarTasks({ task, onClaim }) {
  const { goal, level, ready, gems, taken } = task, isDone = taken === STAR_TASK_COUNT;
  return (
    <section className={`yg${ready ? ' hazir' : ''}`}>
      <style>{CSS}</style>
      <div className="yg-ust"><h3>Yıldız görevleri</h3><span>{taken}/{STAR_TASK_COUNT}</span></div>
      {!isDone && (
        <div className="yg-is">
          <Ico n="yildiz" s={36} />
          <div className="yg-yazi">
            <b>Seviye {goal} gemiye {ready ? 'ulaştın' : <>ulaş<span>{level}/{goal}</span></>}</b>
            <div className="yg-bar"><i style={{ width: `${Math.min(100, (level / goal) * 100)}%` }} /></div>
          </div>
          {ready ? <button className="pn-gold" onClick={onClaim}>Al {gems}<Ico n="elmas" s={17} /></button> : <span className="yg-odul"><Ico n="elmas" s={18} />{STAR_TASK_GEMS}</span>}
        </div>
      )}
      <small>{isDone ? 'Bu turun elmaslarının hepsini aldın.' : `Bu turda ${((STAR_TASK_COUNT - taken) * STAR_TASK_GEMS).toLocaleString('tr-TR')} elmas daha var. Yeniden doğunca baştan başlar.`}</small>
    </section>
  );
}
