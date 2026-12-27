import React from 'react';
import Ico from './Ico';

const CSS = `
.wb { width: 100%; text-align: center; font: 14px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #c3d4ec } .wb p { margin: 0 0 14px }
.wb ul { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin: 0 0 18px; padding: 0; list-style: none } .wb li { display: flex; flex-direction: column; align-items: center; gap: 3px; min-width: 0; padding: 12px 6px 10px; border-radius: 15px; background: rgba(255,255,255,.06); box-shadow: inset 0 0 0 1px rgba(133,190,240,.22); font-size: 12.5px }
.wb li b { font-size: 17px; line-height: 1.2; font-weight: 800; color: #ffd75e }
`;
// Üç gün ve daha uzun ayrılıktan dönen kaptanın hediyeleri (economy.js RETURN)
export default function WelcomeBack({ gems, gold, minutes }) {
  return (
    <div className="wb">
      <style>{CSS}</style>
      <p>Mürettebat seni çok özledi. Denize hızlı dönesin diye hediyelerin hazır!</p>
      <ul>
        {[['elmas', `+${gems}`, 'elmas'], ['kese', `+${gold}`, 'altın'], ['altin', '5x altın', `${minutes} dakika`], ['roket', '5x hız', `${minutes} dakika`]].map(([icon, big, small]) => <li key={big}><Ico n={icon} s={42} /><b>{big}</b>{small}</li>)}
      </ul>
    </div>
  );
}
