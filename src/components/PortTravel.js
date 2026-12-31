import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBack } from '../utils/back';
import Ico from './Ico';
import StarName, { NAME_CSS } from './StarName';
import { Stars } from './Ports';
import { PORT_TASK_COUNT, PORT_TASK_GEMS, portInk, portRate, PORTS } from '../constants/ports';
import { perkList, skinOf } from '../constants/skins';
import { titleBy } from '../constants/titles';
import { play } from '../utils/sound';

// Yeni limana geçiş: filo eski denizden ufuktaki geçide süzülür, geçit parlar, yeni liman açılır, yıldızlar tek tek yanar, sonra ödül kartı gelir.
// Geçit 3. saniyede açılır ('gecis' sesiyle eşleşir). Hareketler yalnızca transform/opacity; "Geç" her an kartı getirir.
const OPEN_AT = 3000, CARD_AT = 8200;
const CSS = `${NAME_CSS}
.pt { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 100000; overflow: hidden; background: #06122c; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; text-align: center; user-select: none; animation: pt-ac .45s }
@keyframes pt-ac { from { opacity: 0 } }
.pt-deniz { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: center / cover } .pt-eski { animation: pt-eski 3.4s ease-in both } @keyframes pt-eski { to { transform: scale(1.35) } }
.pt-yeni { opacity: 0; animation: pt-yeni 5s ${OPEN_AT}ms cubic-bezier(.12,.7,.2,1) both } @keyframes pt-yeni { 0% { opacity: 0; transform: scale(1.5) } 6% { opacity: 1 } 100% { opacity: 1; transform: none } }
.pt-golge { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: linear-gradient(rgba(5,10,32,.62), rgba(5,10,32,.05) 34%, rgba(5,10,32,.05) 62%, rgba(5,10,32,.6)) }
.pt-gecit { position: absolute; left: 50%; top: 34%; width: 0; height: 0 } .pt-gecit > * { position: absolute; border-radius: 50% }
.pt-isin { width: 170vmax; height: 170vmax; left: -85vmax; top: -85vmax; background: repeating-conic-gradient(var(--acik) 0 5deg, transparent 5deg 15deg); -webkit-mask: radial-gradient(#000, transparent 58%); mask: radial-gradient(#000, transparent 58%); opacity: 0; animation: pt-isin 3.4s .9s ease-in both } @keyframes pt-isin { 0% { opacity: 0; transform: rotate(0) scale(.2) } 60% { opacity: .34 } 92% { opacity: .5 } 100% { opacity: 0; transform: rotate(70deg) scale(1) } }
.pt-halka { width: 210px; height: 210px; left: -105px; top: -105px; background: conic-gradient(var(--acik), var(--koyu), #fff, var(--koyu), var(--acik)); -webkit-mask: radial-gradient(transparent 56%, #000 58%, #000 66%, transparent 70%); mask: radial-gradient(transparent 56%, #000 58%, #000 66%, transparent 70%); animation: pt-halka 2.7s .5s cubic-bezier(.3,0,.8,.5) both } @keyframes pt-halka { 0% { opacity: 0; transform: rotate(0) scale(0) } 26% { opacity: 1; transform: rotate(220deg) scale(1) } 74% { opacity: 1; transform: rotate(640deg) scale(1.12) } 100% { opacity: 0; transform: rotate(900deg) scale(9) } }
.pt-goz { width: 190px; height: 190px; left: -95px; top: -95px; background: radial-gradient(#fff, var(--acik) 34%, var(--koyu) 62%, transparent 71%); animation: pt-goz 2.7s .5s cubic-bezier(.3,0,.8,.5) both } @keyframes pt-goz { 0% { opacity: 0; transform: scale(0) } 26% { opacity: .85; transform: scale(.62) } 50% { opacity: .95; transform: scale(.7) } 74% { opacity: .95; transform: scale(.64) } 94% { opacity: 1; transform: scale(12) } 100% { opacity: 0; transform: scale(16) } }
.pt-isik { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: radial-gradient(circle at 50% 34%, #fff, var(--acik) 70%); opacity: 0; animation: pt-isik 1.7s ${OPEN_AT - 350}ms ease-out both } @keyframes pt-isik { 0% { opacity: 0 } 18%, 24% { opacity: 1 } 100% { opacity: 0 } }
.pt-gemi { position: absolute; left: 50%; top: 34%; width: 118px; height: 118px; margin: -59px 0 0 -59px } .pt-gemi img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 8px 8px rgba(0,10,30,.35)) }
.pt-git { animation: pt-git 2.6s cubic-bezier(.45,0,.75,.6) both } @keyframes pt-git { 0% { opacity: 1; transform: translate(var(--x), var(--y)) scale(1) } 22% { transform: translate(calc(var(--x) * .94), calc(var(--y) * .97 - 6px)) scale(1) } 88% { opacity: 1 } 100% { opacity: 0; transform: translate(0, 0) scale(.08) rotate(var(--don)) } }
.pt-gel { top: auto; bottom: 15%; opacity: 0; animation: pt-gel 1.7s cubic-bezier(.12,.8,.25,1) both } @keyframes pt-gel { 0% { opacity: 0; transform: translate(0, -46vh) scale(.05) } 25% { opacity: 1 } 100% { opacity: 1; transform: translate(var(--x), var(--y)) scale(var(--s)) } }
.pt-gel img { animation: pt-salin 2.4s ease-in-out infinite alternate } @keyframes pt-salin { from { transform: translateY(-3px) rotate(-1.5deg) } to { transform: translateY(4px) rotate(1.5deg) } }
.pt-kivil { position: absolute; left: 50%; top: 34%; width: 9px; height: 9px; border-radius: 50%; background: var(--acik); opacity: 0; animation: pt-kivil 1.7s ${OPEN_AT}ms cubic-bezier(.1,.7,.4,1) both } @keyframes pt-kivil { 0% { opacity: 0; transform: rotate(var(--a)) translateX(0) } 8% { opacity: 1 } 100% { opacity: 0; transform: rotate(var(--a)) translateX(var(--d)) scale(.2) } }
.pt-yazi { position: absolute; left: 16px; right: 16px; text-shadow: 0 3px 14px rgba(4,8,30,.75) } .pt-veda { top: max(9%, 48px); animation: pt-veda 2.5s both } @keyframes pt-veda { 0% { opacity: 0; transform: translateY(14px) } 18%, 78% { opacity: 1; transform: none } 100% { opacity: 0; transform: translateY(-14px) } }
.pt-veda b { display: block; font-size: clamp(22px, 6.6vw, 34px); font-weight: 800 } .pt-veda span { display: block; margin-top: 4px; font-size: 16px; font-weight: 600; color: #e6eefb }
.pt-ad { top: max(13%, 64px) } .pt-ad > * { animation: pt-ad .8s cubic-bezier(.2,1.35,.4,1) both } @keyframes pt-ad { from { opacity: 0; transform: translateY(26px) scale(.7) } }
.pt-no { display: block; font-size: clamp(17px, 5vw, 23px); font-weight: 800; letter-spacing: 3px; color: var(--acik); animation-delay: ${OPEN_AT + 700}ms !important } .pt-ad h2 { margin: 2px 0 0; font-size: clamp(38px, 11.6vw, 66px); line-height: 1.05; font-weight: 900; letter-spacing: -1px; animation-delay: ${OPEN_AT + 850}ms } .pt-ad p { margin: 8px auto 0; max-width: 25em; font-size: 16px; line-height: 1.4; font-weight: 600; color: #f0f5ff; animation-delay: ${OPEN_AT + 1200}ms }
.pt-yildiz { display: flex; justify-content: center; gap: 6px; margin-top: 14px; animation: none !important } .pt-yildiz span { animation: pt-yildiz .6s cubic-bezier(.2,1.6,.4,1) both } @keyframes pt-yildiz { from { opacity: 0; transform: scale(3) rotate(-90deg) } }
.pt-gec { position: absolute; right: 14px; bottom: max(16px, env(safe-area-inset-bottom)); min-height: 44px; padding: 0 20px; border: 0; border-radius: 14px; background: rgba(8,12,38,.62); color: #fff; font: 700 15px system-ui, sans-serif; cursor: pointer }
.pt-perde { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; padding: 16px; overflow-y: auto; background: rgba(6,10,32,.5); animation: pt-ac .5s }
.pt-kart { box-sizing: border-box; width: 100%; max-width: 392px; margin: auto; padding: 20px 16px 16px; border-radius: 24px; background: linear-gradient(#1c3263, #0c1a3a); box-shadow: 0 0 0 2px var(--koyu), 0 24px 60px rgba(0,0,0,.55); animation: pt-kart .5s cubic-bezier(.2,1.3,.5,1) both } @keyframes pt-kart { from { opacity: 0; transform: translateY(40px) scale(.9) } }
.pt-kart .li-yildiz { display: flex; justify-content: center; gap: 4px } .pt-kart .sonuk { opacity: .28; filter: grayscale(1) } .pt-kart h2 { margin: 8px 0 0; font-size: 22px; line-height: 1.2; font-weight: 800 } .pt-isim { font-size: 19px; font-weight: 800 } .pt-kart > p { margin: 3px 0 0; font-size: 14px; font-weight: 700; color: var(--acik) }
.pt-kart h3 { margin: 15px 0 7px; font-size: 13.5px; font-weight: 800; text-align: left; color: var(--acik) } .pt-kart ul { margin: 0; padding: 9px 12px; border-radius: 14px; background: rgba(255,255,255,.06); list-style: none; text-align: left } .pt-kart li { display: flex; align-items: center; gap: 9px; padding: 4px 0; font-size: 14px; line-height: 1.35; color: #e6eefb } .pt-kart li b { color: #ffe08a }
.pt-kart button { width: 100%; min-height: 48px; margin-top: 16px; border: 0; border-radius: 14px; background: linear-gradient(#ffd75e, #f7b521); box-shadow: 0 3px 0 #a96f08; color: #3b2300; font: 800 16px system-ui, sans-serif; cursor: pointer }
.pt button:focus-visible { outline: 2px solid #fff; outline-offset: 2px }
.pt.son .pt-deniz, .pt.son .pt-gel { animation-duration: .01s; animation-delay: 0s !important }
@media (max-height: 560px) { .pt-gel { bottom: 6% } .pt-ad { top: 7% } }
@media (prefers-reduced-motion: reduce) { .pt *, .pt *::before { animation-duration: .01s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important } }
`;
// Filonun dizilişi: V biçiminde, önde lider. [ekran genişliğine göre x, y (px), büyüklük]
const FLEET = [[0, 0], [-1, 1], [1, 1], [-2, 2], [2, 2], [-0.55, 2.2], [0.55, 2.2], [-1.5, 3.3], [1.5, 3.3], [0, 3.6]];

// trip: { from, to (geçilen liman sayısı), gems, title }. seas: [eski, yeni] deniz resmi, ship: filodaki geminin resmi
export default function PortTravel({ trip, seas, ship, name, onClose }) {
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [isCard, setIsCard] = useState(isCalm);
  const shownAt = useRef(0); // "Geç"e çift dokunuş karttaki düğmeye basmasın
  const old = PORTS[trip.from], port = PORTS[trip.to], [light, dark] = portInk(trip.to), title = titleBy(trip.title);
  useEffect(() => { if (!isCalm) play('gecis'); }, []);
  useEffect(() => {
    if (isCard) { shownAt.current = Date.now(); play('win'); return undefined; }
    const timer = setTimeout(() => setIsCard(true), CARD_AT);
    return () => clearTimeout(timer);
  }, [isCard]);
  const close = () => { if (Date.now() - shownAt.current > 600) onClose(); };
  useBack(() => { if (isCard) close(); else setIsCard(true); });
  const step = Math.min(78, window.innerWidth * 0.17), img = <img src={ship} alt="" draggable={false} />;
  return createPortal(
    <div className={`pt${isCard ? ' son' : ''}`} role="dialog" aria-label={`${port.no}. limana geçiş`} style={{ '--acik': light, '--koyu': dark }}>
      <style>{CSS}</style>
      {!isCard && <div className="pt-deniz pt-eski" style={{ backgroundImage: `url(${seas[0]})` }} />}
      <div className="pt-deniz pt-yeni" style={{ backgroundImage: `url(${seas[1]})` }} />
      <div className="pt-golge" />
      {!isCard && (
        <>
          <div className="pt-gecit"><i className="pt-isin" /><i className="pt-goz" /><i className="pt-halka" /></div>
          {FLEET.map(([x, y], i) => <div key={i} className="pt-gemi pt-git" style={{ '--x': `${x * step}px`, '--y': `calc(24vh + ${y * 44}px)`, '--don': `${x * 40}deg`, animationDelay: `${300 + i * 45}ms` }}>{img}</div>)}
          {Array.from({ length: 30 }, (_, i) => <i key={i} className="pt-kivil" style={{ '--a': `${i * 12}deg`, '--d': `${34 + (i % 5) * 9}vmin`, background: i % 3 ? undefined : '#fff' }} />)}
        </>
      )}
      {FLEET.map(([x, y], i) => <div key={i} className="pt-gemi pt-gel" style={{ '--x': `${x * step}px`, '--y': `${-(3.6 - y) * 40}px`, '--s': 0.62 + y * 0.09, zIndex: Math.round(y * 10), animationDelay: `${OPEN_AT + 350 + i * 70}ms` }}>{img}</div>)}
      {!isCard && (
        <>
          <i className="pt-isik" style={{ zIndex: 60 }} />
          <div className="pt-yazi pt-veda"><b>{old.name} tamamlandı</b><span>Filo yeni denizlere açılıyor…</span></div>
          <div className="pt-yazi pt-ad" style={{ zIndex: 70 }} aria-live="polite">
            <span className="pt-no">{port.no}. LİMAN</span>
            <h2>{port.name}</h2>
            <p>{port.note}</p>
            <div className="pt-yildiz">{Array.from({ length: trip.to }, (_, i) => <span key={i} style={{ animationDelay: `${OPEN_AT + 1500 + i * 260}ms` }}><Ico n="yildiz" s={46} /></span>)}</div>
          </div>
          <button className="pt-gec" style={{ zIndex: 80 }} onClick={() => setIsCard(true)}>Geç</button>
        </>
      )}
      {isCard && (
        <div className="pt-perde" style={{ zIndex: 90 }}>
          <div className="pt-kart">
            <Stars n={trip.to} size={34} />
            <h2>{port.no}. Limana hoş geldin</h2>
            <StarName stars={trip.to} className="pt-isim">{name}</StarName>
            {title && <p>{title.name}</p>}
            <h3>{port.name} avantajları</h3>
            <ul>{perkList(skinOf(port.skin)).map(([icon, text]) => <li key={text}><Ico n={icon} s={24} /><span>{text}</span></li>)}</ul>
            <h3>Kalıcı ödüllerin</h3>
            <ul>
              <li><Ico n="altin" s={24} /><span>Bütün altın kazancın <b>{portRate(trip.to).toLocaleString('tr-TR')} katı</b></span></li>
              <li><Ico n="elmas" s={24} /><span><b>{trip.gems} elmas</b> hesabına eklendi</span></li>
              {trip.to === 1 && <li><Ico n="gorev" s={24} /><span>Görevler'de <b>{(PORT_TASK_COUNT * PORT_TASK_GEMS).toLocaleString('tr-TR')} elmaslık</b> liman görevleri açıldı</span></li>}
              <li><Ico n="kupa" s={24} /><span>Yeni hedef: filonun tamamı <b>Seviye {port.to}</b></span></li>
            </ul>
            <button onClick={close}>Limana gir</button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
