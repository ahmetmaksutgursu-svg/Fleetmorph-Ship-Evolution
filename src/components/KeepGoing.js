import React from 'react';
import { Image } from 'react-native';
import Ico from './Ico';
import StarName, { NAME_CSS } from './StarName';
import { MAX_LEVEL } from '../constants/economy';
import { STAR_BONUS, STAR_TASK_TOTAL, starGems } from '../constants/rebirth';

const CSS = `${NAME_CSS}
.kg { text-align: center } .kg h3 { margin: 0 0 4px; font-size: 20px; line-height: 1.25; font-weight: 800; color: #fff } .kg > p { margin: 0 auto; max-width: 36ch; font-size: 14px; line-height: 1.45; color: #c3d4ec } .kg > p b { color: #ffd75e }
.kg-filo { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin: 14px 0 6px } .kg-filo span { display: grid; place-items: center; height: 52px; border-radius: 12px; background: rgba(4,14,34,.45); box-shadow: inset 0 0 0 1px rgba(133,190,240,.2) } .kg-filo span:not(.var) > * { opacity: .28; filter: grayscale(1) } .kg-filo .var { box-shadow: inset 0 0 0 2px #ffd75e }
.kg-say { font-size: 13px; font-weight: 700; color: #ffd75e }
.kg ul { margin: 12px 0 0; padding: 12px 14px; list-style: none; border-radius: 14px; background: rgba(255,255,255,.055); text-align: left } .kg li { display: flex; align-items: center; gap: 9px; padding: 4px 0; font-size: 13.5px; line-height: 1.35; color: #e6eefb } .kg li b { color: #ffd75e }
.kg .pn-gold { width: 100%; margin-top: 16px }
`;
// İlk Seviye 200 gemiden sonra bir kez: oyun bitmedi, sıradaki hedef bütün filo. count/total: Seviye 200 gemiler, percent: görev ilerlemesi
export default function KeepGoing({ image, count, total, percent, onClose }) {
  return (
    <div className="kg">
      <style>{CSS}</style>
      <h3>Şimdi sıra bütün filoda</h3>
      <p><b>{total} geminin hepsini Seviye {MAX_LEVEL} yap</b>, yeniden doğ ve yıldızını al.</p>
      <div className="kg-filo" aria-hidden="true">{Array.from({ length: total }, (_, i) => <span key={i} className={i < count ? 'var' : undefined}><Image source={image} resizeMode="contain" style={{ width: 40, height: 44 }} /></span>)}</div>
      <div className="kg-say">{count}/{total} gemi hazır</div>
      <ul>
        <li><Ico n="altin" s={24} /><span>Her yıldızda kalıcı <b>+%{STAR_BONUS} altın</b></span></li>
        <li><Ico n="elmas" s={24} /><span><b>{starGems(1)} elmas</b> ve yeni turda <b>{STAR_TASK_TOTAL.toLocaleString('tr-TR')} elmaslık</b> Yıldız görevleri</span></li>
        <li><Ico n="kupa" s={24} /><span>Sıralamada yıldız ve <StarName stars={1} style={{ fontWeight: 800 }}>gökkuşağı isim</StarName></span></li>
        <li><Ico n="gorev" s={24} /><span>Görevlerin <b>%{percent.toLocaleString('tr-TR')}</b> tamam. Hepsi bitince final ve Zafer Denizi teması seni bekliyor</span></li>
      </ul>
      <button className="pn-gold" onClick={onClose}>Devam et</button>
    </div>
  );
}
