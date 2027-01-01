import React from 'react';
import Ico from './Ico';
import { ELITES, NORMALS, formatChance } from '../constants/items';
import { ELITE_EVERY, ELITE_STEP, eliteChance } from '../constants/economy';

// Çarka ilk girişte bir kez açılan tanıtım. Eski tarayıcılar için inset ve flex gap kullanılmaz.
const CSS = `
.ct { padding-bottom: 4px } .ct-bas { text-align: center; margin-bottom: 14px }
.ct-bas h3 { margin: 4px 0 0; font-size: 23px; line-height: 1.15; font-weight: 900; color: #ffd75e }
.ct-isik { display: inline-block; padding: 6px 26px; background: radial-gradient(closest-side, rgba(255,190,80,.5), transparent) } .ct-isik > * { animation: ct-zipla 1.8s ease-in-out infinite } @keyframes ct-zipla { 50% { transform: translateY(-6px) scale(1.04) } }
.ct-satir { display: flex; align-items: center; margin-bottom: 9px; padding: 10px 12px; border-radius: 15px; background: rgba(255,255,255,.06); box-shadow: inset 0 0 0 1px rgba(133,190,240,.2) }
.ct .ct-elit { background: rgba(224,32,46,.2); box-shadow: inset 0 0 0 1.5px rgba(255,207,90,.7) }
.ct-satir > :first-child { flex: none; margin-right: 11px } .ct-satir p { margin: 0; min-width: 0; font-size: 13px; line-height: 1.38; color: #cfe0f5 } .ct-satir b { display: block; margin-bottom: 1px; font-size: 15px; font-weight: 800; color: #fff }
.pn .ct-git { display: block; width: 100%; min-height: 50px; margin-top: 14px; border: 0; border-radius: 15px; background: linear-gradient(#ffd75e, #f7b521); box-shadow: 0 3px 0 #a96f08; color: #3b2300; font: 800 17px system-ui, sans-serif; cursor: pointer }
@media (prefers-reduced-motion: reduce) { .ct-isik > * { animation: none } }
`;

// isFirst: çarkı hiç çevirmemiş oyuncu; "güncellendi" denmez
export default function WheelIntro({ isFirst, onDone }) {
  const free = <div className={`ct-satir${isFirst ? ' ct-elit' : ''}`}><Ico n="gunluk" s={50} /><p><b>{isFirst ? 'İlk 5 çevirişin bizden' : 'Günün ilk çevirişi ücretsiz'}</b>{isFirst ? 'Hiç elmas harcamazsın. Sonra her günün ilk çevirişi de ücretsiz.' : 'Her gün uğra, bir kez elmas harcamadan çevir.'}</p></div>;
  return (
    <div className="ct">
      <style>{CSS}</style>
      <div className="ct-bas"><div className="ct-isik"><Ico n="elithazine" s={96} /></div><h3>{isFirst ? 'Çark nasıl çalışır?' : 'Çark güncellendi!'}</h3></div>
      {isFirst && free}
      <div className={`ct-satir${isFirst ? '' : ' ct-elit'}`}><Ico n="elithazine" s={50} /><p><b>Elit hazine çarkı</b>Çarkta altın taçlı, kızıl rozetle ayrılır. İçindeki {ELITES.length} hazinenin hepsi elit.</p></div>
      <div className="ct-satir"><Ico n="cark" s={50} /><p><b>Çevirdikçe şansın artar</b>Elit şansı {formatChance(eliteChance(0))} ile başlar, her {ELITE_EVERY} çevirişte {formatChance(ELITE_STEP)} artar. 100 çevirişte {formatChance(eliteChance(100))} olur, elit çıkınca başa döner.</p></div>
      <div className="ct-satir"><Ico n="hazine" s={50} /><p><b>Tam {NORMALS.length + ELITES.length} hazine</b>{NORMALS.length} normal, {ELITES.length} elit. Çıkan hazine hep sende kalır, tekrarı elmas verir.</p></div>
      {!isFirst && free}
      <button type="button" className="ct-git" onClick={onDone}>Çarka geç</button>
    </div>
  );
}
