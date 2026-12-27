import React, { useState } from 'react';
import Ico from './Ico';
import StarName, { NAME_CSS } from './StarName';
import { MAX_LEVEL } from '../constants/economy';
import { STAR_BONUS, STAR_CAP, STAR_TASK_TOTAL, starGems, starInk, starRate } from '../constants/rebirth';
import { titleBy } from '../constants/titles';

const CSS = `
.il { margin-bottom: 14px; padding: 12px 14px 13px; border-radius: 16px; background: rgba(4,14,34,.45); box-shadow: inset 0 0 0 1px rgba(133,190,240,.2) }
.il-ust { display: flex; align-items: baseline; justify-content: space-between; gap: 10px } .il-ust b { font-size: 14.5px; font-weight: 700; color: #fff } .il-ust strong { font-size: 21px; line-height: 1; font-weight: 800; color: #ffd75e; font-variant-numeric: tabular-nums }
.il-bar { height: 11px; margin-top: 9px; overflow: hidden; border-radius: 8px; background: rgba(0,0,0,.45) } .il-bar i { display: block; height: 100%; border-radius: 8px; background: linear-gradient(90deg, #ffb52e, #ffe07a) }
.il small { display: block; margin-top: 7px; font-size: 12px; color: #a9bddb }
.pn .il-final { width: 100%; margin-top: 11px }
.pn .yd-kart { display: flex; align-items: center; gap: 11px; width: 100%; min-height: 60px; margin-bottom: 14px; padding: 9px 14px 9px 10px; border-radius: 16px; background: linear-gradient(135deg, rgba(196,92,52,.42), rgba(110,40,70,.42)); box-shadow: inset 0 0 0 1px rgba(255,190,150,.35); text-align: left }
.pn .yd-kart.hazir { box-shadow: inset 0 0 0 2px #ffd75e } .yd-kart span { flex: 1; min-width: 0 } .yd-kart b { display: block; font-size: 15px; font-weight: 800; color: #fff } .yd-kart small { display: block; margin-top: 1px; font-size: 12px; line-height: 1.3; color: #f0cdbd } .yd-kart i { flex: none; font-style: normal; font-size: 18px; font-weight: 700; color: #ffd9c4 }
.yd { text-align: center } .yd-yildiz { display: flex; justify-content: center; gap: 5px; min-height: 44px; align-items: center } .yd-yildiz .sonuk { opacity: .28; filter: grayscale(1) }
.yd h3 { margin: 10px 0 4px; font-size: 20px; line-height: 1.25; font-weight: 800; color: #fff } .yd > p { margin: 0 auto; max-width: 36ch; font-size: 13.5px; line-height: 1.45; color: #c3d4ec }
.yd ul { margin: 14px 0 0; padding: 12px 14px; list-style: none; border-radius: 14px; background: rgba(255,255,255,.055); text-align: left } .yd li { display: flex; align-items: center; gap: 9px; padding: 4px 0; font-size: 13.5px; line-height: 1.35; color: #e6eefb } .yd li b { color: #ffd75e }
.yd dl { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 10px 0 0; text-align: left } .yd dl > div { padding: 11px 13px; border-radius: 14px; background: rgba(255,255,255,.055) } .yd dt { font-size: 12.5px; font-weight: 800 } .yd dd { margin: 4px 0 0; font-size: 12.5px; line-height: 1.45; color: #c3d4ec }
.yd .pn-gold { width: 100%; margin-top: 16px } .pn .yd .pn-gold:disabled { cursor: default; background: #33496d; box-shadow: none; color: #a9bddb; filter: none; transform: none }
.yd-emin { margin-top: 14px; padding: 13px; border-radius: 14px; background: rgba(214,62,48,.2); box-shadow: inset 0 0 0 1px rgba(255,140,125,.5) } .yd-emin p { margin: 0; font-size: 13.5px; line-height: 1.45; color: #ffe1dc } .yd-emin .pn-gold { margin-top: 11px } .pn .yd-emin .pn-link { margin-top: 6px; font-size: 13px }
.yd-ad { margin-top: 4px; font-size: 24px; font-weight: 800 }
.yd-buyuk { animation: yd-gel .5s cubic-bezier(.2,1.3,.5,1) both } @keyframes yd-gel { from { transform: scale(.3); opacity: 0 } } @media (prefers-reduced-motion: reduce) { .yd-buyuk { animation: none } }
${NAME_CSS}`;
export const REBIRTH_CSS = CSS;

const percent = (n) => `%${n.toLocaleString('tr-TR')}`;

// share: questShare sonucu
export function GameProgress({ share, onReplay }) { // onReplay: final görüldüyse yeniden izletir
  return (
    <div className="il" role="progressbar" aria-label="Oyun ilerlemesi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={share.percent}>
      <style>{CSS}</style>
      <div className="il-ust"><b>Oyunun tamamı</b><strong>{percent(share.percent)}</strong></div>
      <div className="il-bar"><i style={{ width: `${share.percent}%` }} /></div>
      <small>{share.done === share.total ? 'Bütün görevleri bitirdin. Tebrikler kaptan!' : `${share.total} görev aşamasından ${share.done} tanesini aldın`}</small>
      {onReplay && <button className="pn-gold il-final" onClick={onReplay}>Finali yeniden izle</button>}
    </div>
  );
}

export function RebirthCard({ stars, ready, count, total, onOpen }) {
  return (
    <button className={`yd-kart${ready ? ' hazir' : ''}`} onClick={onOpen}>
      <Ico n="yildiz" s={36} />
      <span><b>{ready ? 'Yeniden doğuş hazır!' : stars ? `Yeniden doğuş: ${stars} yıldız` : 'Yeniden doğuş'}</b><small>{stars >= STAR_CAP ? 'En yüksek yıldıza ulaştın' : ready ? 'Filonu sıfırla, yıldızını al' : `Seviye ${MAX_LEVEL} gemilerin: ${count}/${total}`}</small></span>
      <i>›</i>
    </button>
  );
}

// Oyun alanında, pistin alt yayı ile ızgara arasında durur. İlk Seviye 200 gemiyle belirir: önce kaç geminin hazır olduğunu, hepsi hazır olunca düğmeyi gösterir
export const RebirthPill = ({ ready, count, total, onOpen }) => (
  <button onClick={onOpen} style={{ position: 'absolute', left: 95, top: 448, width: 150, height: 30, zIndex: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: 0, border: 0, borderRadius: 15, background: ready ? 'linear-gradient(#ffd75e, #f7b521)' : 'rgba(4,18,43,.62)', boxShadow: ready ? '0 3px 0 #a96f08' : 'inset 0 0 0 1px rgba(255,215,94,.55)', color: ready ? '#3b2300' : '#ffe7a6', font: '800 13px/1 system-ui, sans-serif', cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
    <Ico n="yildiz" s={18} />{ready ? 'Yeniden doğ' : `Seviye ${MAX_LEVEL}: ${count}/${total}`}
  </button>
);

const Stars = ({ n }) => (
  <div className="yd-yildiz" aria-label={`${n} yıldız`}>
    {Array.from({ length: STAR_CAP }, (_, i) => <span key={i} className={i < n ? undefined : 'sonuk'}><Ico n="yildiz" s={36} /></span>)}
  </div>
);

// next: bu doğuşla gelen unvanın anahtarı ya da null. onRebirth true dönerse doğuş gerçekleşmiştir.
export default function Rebirth({ name, stars, ready, count, total, next, start = 1, onRebirth, onClose }) { // start: yeni filonun ilk gemisinin seviyesi (Zafer Denizi)
  const [step, setStep] = useState('bilgi'); // bilgi, emin, bitti
  const won = step === 'bitti';
  const [title] = useState(next); // doğuştan sonra değişmesin
  const t = titleBy(title), rate = (n) => starRate(n).toLocaleString('tr-TR');
  if (won) {
    return (
      <div className="yd">
        <style>{CSS}</style>
        <div className="yd-buyuk"><Stars n={stars} /></div>
        <h3>Yeniden doğdun kaptan!</h3>
        <StarName stars={stars} className="yd-ad">{name}</StarName>
        {t && <p style={{ marginTop: 2, fontWeight: 700, color: starInk(stars)[0] }}>{t.name}</p>}
        <ul>
          <li><Ico n="altin" s={24} /><span>Bütün altın kazancın artık <b>{rate(stars)} katı</b></span></li>
          <li><Ico n="elmas" s={24} /><span><b>{starGems(stars)} elmas</b> hesabına eklendi</span></li>
          <li><Ico n="gorev" s={24} /><span>Görevler'de <b>{STAR_TASK_TOTAL.toLocaleString('tr-TR')} elmaslık</b> Yıldız görevleri seni bekliyor</span></li>
          <li><Ico n="kupa" s={24} /><span>Adın artık gökkuşağı renklerinde ve yıldızlı</span></li>
        </ul>
        <button className="pn-gold" onClick={onClose}>Yeni sefere başla</button>
      </div>
    );
  }
  if (stars >= STAR_CAP) {
    return (
      <div className="yd">
        <style>{CSS}</style>
        <Stars n={stars} />
        <h3>Beş yıldızı da topladın</h3>
        <p>Bundan yükseği yok kaptan. Filon ve altının artık sıfırlanmaz; beş yıldızlılar arasında sırayı kazandığın altın belirler.</p>
        <button className="pn-gold" onClick={onClose}>Tamam</button>
      </div>
    );
  }
  return (
    <div className="yd">
      <style>{CSS}</style>
      <Stars n={stars} />
      <h3>{ready ? 'Filon zirvede' : `${total} geminin hepsini Seviye ${MAX_LEVEL} yap`}</h3>
      <p>{ready ? 'Filonu sıfırlayıp bir yıldızla yeniden başlayabilirsin. İstemezsen böyle oynamaya devam et.' : `Şu an ${count} gemin Seviye ${MAX_LEVEL}. Hepsi tamamlanınca filonu sıfırlayıp yıldız alabilirsin.`}</p>
      <ul>
        <li><Ico n="altin" s={24} /><span>Kalıcı <b>+%{STAR_BONUS} altın</b>: kazancın {rate(stars + 1)} katına çıkar</span></li>
        <li><Ico n="elmas" s={24} /><span><b>{starGems(stars + 1)} elmas</b> ve yeni turda <b>{STAR_TASK_TOTAL.toLocaleString('tr-TR')} elmaslık</b> Yıldız görevleri</span></li>
        <li><Ico n="yildiz" s={24} /><span>Sıralamada <StarName stars={stars + 1} style={{ fontWeight: 800 }}>gökkuşağı isim</StarName>, yıldız ve yıldızı az olanların üstünde yer</span></li>
        {t && <li><Ico n="madalya" s={24} /><span>Yeni unvan: <b>{t.name}</b></span></li>}
        {start > 1 && <li><Ico n="dumen" s={24} /><span>Zafer Denizi: ilk gemin <b>Seviye {start}</b></span></li>}
      </ul>
      <dl>
        <div><dt style={{ color: '#ffb3a6' }}>Sıfırlanır</dt><dd>Gemilerin, altının, market fiyatları, sıralamadaki altın puanın</dd></div>
        <div><dt style={{ color: '#8ff0b6' }}>Sende kalır</dt><dd>Elmas, görevler, hazineler, temalar, liman, albüm, toplam kazancın</dd></div>
      </dl>
      {step === 'emin' && ready ? (
        <div className="yd-emin">
          <p>{total} gemin ve bütün altının silinecek, {start > 1 ? `Seviye ${start} bir gemiyle` : 'Seviye 1\'den'} başlayacaksın. Bu geri alınamaz.</p>
          <button className="pn-gold" onClick={() => { if (onRebirth()) setStep('bitti'); }}>Evet, yeniden doğ</button>
          <button className="pn-link" onClick={() => setStep('bilgi')}>Vazgeç</button>
        </div>
      ) : <button className="pn-gold" disabled={!ready} onClick={() => setStep('emin')}>{ready ? 'Yeniden doğ' : `${count}/${total} gemi hazır`}</button>}
    </div>
  );
}
