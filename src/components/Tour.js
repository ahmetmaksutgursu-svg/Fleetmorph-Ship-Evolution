import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Ico from './Ico';

// Birleştirmeyi öğrenen yeni oyuncuya ekranı tek tek tanıtır (Guide.js'nin devamı): ekran kararır, sırası gelen düğme aydınlık kalır, altında ya da üstünde ne işe yaradığı yazar.
// at: düğmenin kimliği (App.js'de id="yer-..."). Eski tarayıcılar için inset ve flex gap kullanılmaz.
const STOPS = [
  { at: 'para', icon: 'altin', title: 'Altın ve elmas', text: 'Altını pistte yüzen gemilerin kazandırır. Elmas daha değerlidir: görevlerden, albümden ve günlük ödülden gelir.' },
  { at: 'gemiler', icon: 'kasa', title: 'Market', text: 'İstediğin seviyeden gemi alırsın. Ulaştığın her yeni seviye burada satışa çıkar.' },
  { at: 'hizli', icon: 'altin', title: 'Hızlı al', text: 'Markete girmeden, birleştirmeye en uygun gemiyi tek dokunuşla alır.' },
  { at: 'altin5', icon: 'kese', title: '5x Altın', text: 'Bir dakika boyunca her tur beş kat altın kazandırır.' },
  { at: 'hiz', icon: 'roket', title: '2x Hız', text: 'Bir dakika boyunca gemilerin iki kat hızlı döner. 5x Altın ile birlikte açarsan kazancın katlanır.' },
  { at: 'simsek', icon: 'simsek', title: 'Güçlendirmeler', text: '2x Hız ile 5x Altın\'ın uzun ve indirimlileri burada. Ayrıca:', list: [['sandik', 'Sandık Yağmuru: sandıklar iki kat sık iner'], ['korsan', 'Korsan Borazanı: korsanları çağırır'], ['barut', 'Çifte Barut: iki kat güçlü vurursun']] },
  { at: 'gorev', icon: 'gorev', title: 'Görevler', text: 'Elmasın ana kaynağı. Görev bitince düğmede ünlem çıkar, girip ödülünü al.' },
  { at: 'gunluk', icon: 'gunluk', title: 'Günlük ödül', text: 'Her gün uğra, ödülünü al. Gün geçtikçe ödül büyür.' },
  { at: 'album', icon: 'album', title: 'Albüm', text: 'Bulduğun bütün gemiler burada. Bir temanın beş gemisini tamamlayınca elmas verir.' },
  { at: 'liman', icon: 'liman', title: 'Limanlar', text: 'Önünde beş liman, 500 gemi var. Her liman kalıcı güç verir.' },
  { at: 'sira', icon: 'madalya', title: 'Sıralama', text: 'Diğer kaptanlarla yarış. Haftalık yarışta ilk üçe elmas verilir.' },
  { at: 'tema', icon: 'tema', title: 'Temalar', text: 'Denizinin görünümünü buradan değiştirirsin.' },
  { at: 'ayar', icon: 'ayar', title: 'Ayarlar', text: 'Ses, müzik, titreşim ve hesabın burada.' },
  { at: 'cark', icon: 'cark', title: 'Kaptanın çarkı', text: 'Altın, elmas, gemi, tema ve kalıcı hazine çıkar. Her günün ilk çevirişi ücretsiz.' },
  { icon: 'kaptan', title: 'Hazırsın kaptan!', text: 'Korsan gelirse gemisine hızlı hızlı dokunup batır, ganimeti senin olsun. Gemilerini birleştirmeye devam et, denizler seni bekliyor.' },
];
export const WHEEL_STOP = STOPS.findIndex((s) => s.at === 'cark');
const LAST = STOPS.length - 1;

const CSS = `
.tn { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 500; overflow: hidden; font: 600 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #e6eefb; -webkit-tap-highlight-color: transparent }
.tn-karanlik { background: rgba(2,8,22,.78) }
.tn-isik { position: absolute; border-radius: 16px; box-shadow: 0 0 0 3000px rgba(2,8,22,.78) }
.tn-isik i { position: absolute; top: -3px; right: -3px; bottom: -3px; left: -3px; border: 3px solid #ffd75e; border-radius: 18px; animation: tn-halka 1s ease-in-out infinite alternate } @keyframes tn-halka { to { opacity: .35 } }
.tn-kart { position: absolute; left: 50%; width: calc(100% - 28px); max-width: 350px; box-sizing: border-box; padding: 14px 14px 12px; border-radius: 20px; background: linear-gradient(#1d4f94, #0c2650); box-shadow: 0 0 0 1.5px #ffd75e, 0 12px 30px rgba(0,0,0,.5); transform: translateX(-50%) }
.tn-ust { display: flex; align-items: center } .tn-ust > :first-child { flex: none; margin-right: 11px } .tn-ust h3 { flex: 1; margin: 0; font-size: 18px; line-height: 1.2; font-weight: 800; color: #fff } .tn-ust span { flex: none; font-size: 12px; color: #a9c4e8; font-variant-numeric: tabular-nums }
.tn p { margin: 7px 0 0; color: #dbe8fa } .tn p b { color: #ffe36a }
.tn ul { margin: 8px 0 0; padding: 0; list-style: none } .tn li { display: flex; align-items: center; margin-top: 4px; font-size: 13px; color: #fff } .tn li > :first-child { flex: none; margin-right: 8px }
.tn-alt { display: flex; align-items: center; justify-content: space-between; margin-top: 12px }
.tn button { font: inherit; border: 0; cursor: pointer } .tn-gec { margin-left: -6px; padding: 11px 6px; background: none; color: #c3d8f5; font-size: 13px; text-decoration: underline; text-underline-offset: 3px }
.tn .tn-ileri { margin-left: auto; padding: 11px 26px; border-radius: 13px; background: linear-gradient(#ffd75e, #f7b521); box-shadow: 0 3px 0 #a96f08; color: #3b2300; font-size: 15px; font-weight: 800 }
@media (prefers-reduced-motion: reduce) { .tn-isik i { animation: none } }
`;

// no: kaçıncı durak, free: çarkta bekleyen ücretsiz çeviriş, onWheel: çark durağının düğmesi
export default function Tour({ no, free, onNext, onWheel, onEnd }) {
  const stop = STOPS[Math.min(no, LAST)], isLast = no >= LAST, isWheel = no === WHEEL_STOP;
  const [spot, setSpot] = useState(null); // aydınlık düğmenin ekrandaki yeri
  const card = useRef(null);
  const [tall, setTall] = useState(0);
  useLayoutEffect(() => {
    const look = () => {
      const el = stop.at && document.getElementById(`yer-${stop.at}`), b = el && el.getBoundingClientRect();
      setSpot(b && b.width ? { left: b.left - 5, top: b.top - 5, width: b.width + 10, height: b.height + 10 } : null);
      setTall(card.current ? card.current.offsetHeight : 0);
    };
    look();
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  }, [no]);
  useEffect(() => { if (card.current) card.current.focus({ preventScroll: true }); }, [no]);

  const high = window.innerHeight, isBelow = spot && spot.top + spot.height / 2 < high / 2;
  const top = !spot ? (high - tall) / 2 : isBelow ? spot.top + spot.height + 16 : spot.top - tall - 16;
  return (
    <div className={`tn${spot ? '' : ' tn-karanlik'}`} role="dialog" aria-label={stop.title}>
      <style>{CSS}</style>
      {spot && <div className="tn-isik" style={spot} onClick={isWheel ? onWheel : onNext}><i /></div>}
      <div className="tn-kart" ref={card} tabIndex={-1} style={{ top: Math.max(10, Math.min(high - tall - 10, top)), outline: 'none' }}>
        <div className="tn-ust"><Ico n={stop.icon} s={42} /><h3>{stop.title}</h3>{!isLast && <span>{no + 1} / {LAST}</span>}</div>
        <p>{stop.text}</p>
        {stop.list && <ul>{stop.list.map(([icon, text]) => <li key={icon}><Ico n={icon} s={24} /><span>{text}</span></li>)}</ul>}
        {isWheel && free > 1 && <p><b>İlk {free} çevirişin bizden, hemen dene!</b></p>}
        <div className="tn-alt">
          {!isLast && <button type="button" className="tn-gec" onClick={onEnd}>Tanıtımı atla</button>}
          <button type="button" className="tn-ileri" onClick={isLast ? onEnd : isWheel ? onWheel : onNext}>{isLast ? 'Denize açıl' : isWheel ? 'Çarkı aç' : 'Devam'}</button>
        </div>
      </div>
    </div>
  );
}
