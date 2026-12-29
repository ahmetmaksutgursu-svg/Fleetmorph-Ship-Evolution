import React, { useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import { createPortal } from 'react-dom';
import { useBack } from '../utils/back';
import Ico from './Ico';
import { PREVIEW } from './ThemeShop';
import { skinOf } from '../constants/skins';
import { ShareFinale } from './ShareFleet';
import { play } from '../utils/sound';

const ZAFER = skinOf('zafer').perks;

// Bütün görevler bitince oynayan final: filo gün batımına yelken açar, gökte kaptanın sayıları geçer, sonunda ödül kartı gelir.
// Bir kez kendiliğinden açılır, "Geç" her an çalışır; sonra Görevler penceresinden yeniden izlenir. Hareketler yalnızca transform/opacity.
const INTRO_MS = 3600, STAT_MS = 2400, OUTRO_MS = 4600;
// Gemiler ufka gerçek perspektifle gider: uzaklık (z) sabit hızla artar, büyüklük ve ufka uzaklık 1/z ile küçülür. --x geminin z=1'deki sırası
const Z0 = 0.95, Z1 = 7;
const SAIL = `@keyframes fn-gemi { ${Array.from({ length: 15 }, (_, i) => {
  const z = Z0 * (Z1 / Z0) ** (i / 14), k = (1 / z).toFixed(4);
  return `${(((z - Z0) / (Z1 - Z0)) * 100).toFixed(2)}% { transform: translate(calc(var(--x) * ${k}), calc(64vh * ${k})) scale(${k}, ${(0.84 / z).toFixed(4)}); opacity: ${i === 14 ? 0 : 1} }`;
}).join(' ')} }`;
const CSS = `
.fn { position: fixed; inset: 0; z-index: 100000; overflow: hidden; background: #1a1033; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; text-align: center; user-select: none; animation: fn-ac .7s }
@keyframes fn-ac { from { opacity: 0 } }
.fn-gok { position: absolute; left: 0; right: 0; top: 0; height: 52%; background: linear-gradient(#20123f, #5a2a66 34%, #b34a62 62%, #ef8a4c 84%, #ffd28a) }
.fn-gunes { position: absolute; left: 50%; bottom: -74px; width: 148px; height: 148px; margin-left: -74px; border-radius: 50%; background: radial-gradient(#fff6d0 30%, #ffd873 62%, #ffab52); box-shadow: 0 0 90px 34px rgba(255,190,96,.45) }
.fn-deniz { position: absolute; left: 0; right: 0; top: 52%; bottom: 0; overflow: hidden; background: linear-gradient(#e08a5a, #8a4a78 16%, #3f3a7a 46%, #161f4e) }
.fn-yol { position: absolute; left: 50%; top: 0; width: 150px; height: 100%; margin-left: -75px; background: linear-gradient(rgba(255,226,150,.75), rgba(255,190,110,0) 88%); clip-path: polygon(36% 0, 64% 0, 100% 100%, 0 100%) }
.fn-parla { position: absolute; height: 2px; border-radius: 2px; background: #ffe9b8; animation: fn-parla 2.6s ease-in-out infinite alternate } @keyframes fn-parla { from { opacity: .08; transform: scaleX(.5) } to { opacity: .6; transform: none } }
.fn-gemi { position: absolute; left: 50%; top: -95px; width: 190px; height: 190px; margin-left: -95px; isolation: isolate; animation: fn-gemi 17s linear both } .fn-gemi img { display: block; width: 100%; height: 100%; object-fit: contain }
.fn-gemi::after { content: ''; position: absolute; z-index: -1; left: 26%; top: 74%; width: 48%; height: 105%; background: linear-gradient(rgba(255,240,214,.6), rgba(255,226,190,0)); clip-path: polygon(30% 0, 70% 0, 100% 100%, 62% 100%, 50% 18%, 38% 100%, 0 100%) }
${SAIL}
.fn-yazi { position: absolute; left: 20px; right: 20px; top: max(11%, 64px); text-shadow: 0 2px 10px rgba(30,8,40,.7) } .fn-yazi > div { animation: fn-yazi var(--sure) both }
@keyframes fn-yazi { 0% { opacity: 0; transform: translateY(16px) } 16%, 84% { opacity: 1; transform: none } 100% { opacity: 0; transform: translateY(-14px) } }
.fn-yazi b { display: block; font-size: clamp(38px, 12vw, 60px); line-height: 1.05; font-weight: 800; letter-spacing: -1px; color: #ffe7a6; font-variant-numeric: tabular-nums } .fn-yazi h2 { margin: 0; font-size: clamp(25px, 7.4vw, 38px); line-height: 1.2; font-weight: 800 } .fn-yazi p { margin: 7px auto 0; max-width: 24em; font-size: 17px; line-height: 1.4; font-weight: 600; color: #ffeede }
.fn-gec { position: absolute; right: 14px; bottom: max(16px, env(safe-area-inset-bottom)); min-height: 44px; padding: 0 20px; border: 0; border-radius: 14px; background: rgba(12,10,40,.6); color: #fff; font: 700 15px system-ui, sans-serif; cursor: pointer }
.fn-perde { position: absolute; inset: 0; display: flex; padding: 16px; overflow-y: auto; background: rgba(12,8,34,.5); animation: fn-ac .6s }
.fn-kart { box-sizing: border-box; width: 100%; max-width: 400px; margin: auto; padding: 20px 16px 16px; border-radius: 24px; background: linear-gradient(#1c3263, #0c1a3a); box-shadow: 0 0 0 1.5px #e8bd5c, 0 24px 60px rgba(0,0,0,.55) }
.fn-kart > :first-child { margin: 0 auto } .fn-kart h2 { margin: 6px 0 2px; font-size: 23px; line-height: 1.2; font-weight: 800; color: #ffe7a6 } .fn-kart > p { margin: 0; font-size: 14px; line-height: 1.45; color: #c9d8f0 }
.fn-tema { position: relative; height: 128px; margin: 14px 0 10px; border-radius: 16px; background-size: cover; background-position: center; box-shadow: inset 0 0 0 1.5px rgba(255,216,110,.8) } .fn-tema span { position: absolute; left: 0; right: 0; bottom: 0; padding: 22px 12px 9px; border-radius: 0 0 16px 16px; background: linear-gradient(transparent, rgba(6,14,38,.9)); font-size: 15.5px; font-weight: 800; text-align: left }
.fn-kart ul { margin: 0 0 14px; padding: 0; list-style: none; text-align: left } .fn-kart li { display: flex; align-items: center; gap: 10px; padding: 6px 4px; font-size: 14px; line-height: 1.35; color: #e6eefb } .fn-kart li b { color: #ffe7a6 }
.fn-kart button { box-sizing: border-box; width: 100%; min-height: 46px; margin-top: 8px; border: 0; border-radius: 14px; background: rgba(255,255,255,.1); color: #fff; font: 800 15px system-ui, sans-serif; cursor: pointer } .fn-kart button.ana { background: linear-gradient(#ffd75e, #f7b521); box-shadow: 0 3px 0 #a96f08; color: #3b2300 } .fn-kart button:disabled { cursor: default; background: rgba(60,220,130,.14); box-shadow: none; color: #8dffb8 }
.fn-kart .fn-iki { display: flex; gap: 8px } .fn-kart .fn-iki button { flex: 1 1 auto; width: auto; padding: 0 12px; white-space: nowrap }
.fn-kart .sf { margin-top: 12px } .fn-kart .sf-resim { width: min(100%, calc((100vh - 260px) * .8)) } .fn-kart .sf-dugme { gap: 0 8px } .fn-kart .sf-dugme button { flex: 1 1 120px; width: auto; margin-top: 0; padding: 0 12px; white-space: nowrap } .fn-kart .pn-gold { background: linear-gradient(#ffd75e, #f7b521); box-shadow: 0 3px 0 #a96f08; color: #3b2300 }
.fn button:focus-visible { outline: 2px solid #7fe3ff; outline-offset: 2px }
@media (max-height: 620px) { .fn-tema { height: 92px } }
`;
// [sıra (ekran genişliğinin yüzdesi), gecikme sn]; önce çıkan gemi uzakta kalır, o yüzden sonrakinin arkasında çizilir
const PLACES = [[0, 0.3], [-52, 2], [52, 2.6], [-14, 5.4], [-88, 7.4], [70, 8.6], [16, 11.6], [-50, 13.6]];

// stats: [[sayı, yazı, paylaşılan resimdeki kısa yazı (varsa)]], at: bitirdiği an, ships: gemi resimleri, onUse: ödül temasını kullan, onWall: Efsaneler Duvarı, canJoin: henüz sıralamada değil
export default function Finale({ name, at, stats, ships, isUsed, canJoin, onUse, onWall, onClose }) {
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [step, setStep] = useState(isCalm ? stats.length + 2 : 0); // 0 giriş, 1..n sayılar, n+1 kapanış, n+2 ödül kartı
  const [isSharing, setIsSharing] = useState(false);
  const last = stats.length + 2, isCard = step >= last;
  const shownAt = useRef(isCalm ? 0 : Infinity); // "Geç"e çift dokunuş karttaki düğmeye basmasın
  useEffect(() => {
    if (isCard) { if (shownAt.current === Infinity) shownAt.current = Date.now(); play('win'); return undefined; }
    if (step === 0) play('final');
    const timer = setTimeout(() => setStep((s) => s + 1), step === 0 ? INTRO_MS : step === last - 1 ? OUTRO_MS : STAT_MS);
    return () => clearTimeout(timer);
  }, [step]);
  const press = (f) => () => { if (Date.now() - shownAt.current > 500) f(); };
  const show = (isOpen) => press(() => { shownAt.current = Date.now(); setIsSharing(isOpen); });
  useBack(() => { if (!isCard) { shownAt.current = Date.now(); setStep(last); } else if (isSharing) show(false)(); else press(onClose)(); });
  const stat = stats[step - 1], time = step === 0 ? INTRO_MS : step === last - 1 ? OUTRO_MS : STAT_MS;
  return createPortal(
    <div className="fn" role="dialog" aria-label="Oyunun finali">
      <style>{CSS}</style>
      <div className="fn-gok"><i className="fn-gunes" /></div>
      <div className="fn-deniz">
        <i className="fn-yol" />
        {Array.from({ length: 16 }, (_, i) => { const y = ((i * 0.618) % 1), w = 16 + y * 60; return <i key={i} className="fn-parla" style={{ top: `${3 + y * 88}%`, left: `calc(${50 + (((i * 0.7549) % 1) - 0.5) * (24 + y * 60)}% - ${w / 2}px)`, width: w, animationDelay: `${-i * 0.7}s` }} />; })}
        {ships.map((image, i) => (
          <div key={i} className="fn-gemi" style={{ '--x': `${PLACES[i][0]}vw`, animationDelay: `${isCalm ? PLACES[i][1] * 0.8 - 10 : PLACES[i][1]}s`, animationPlayState: isCalm ? 'paused' : undefined }}>
            <img src={Asset.fromModule(image).uri} alt="" draggable={false} onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
          </div>
        ))}
      </div>
      {!isCard && (
        <div className="fn-yazi" aria-live="polite">
          <div key={step} style={{ '--sure': `${time}ms` }}>
            {stat ? <><b>{stat[0]}</b><p>{stat[1]}</p></> : step === 0 ? <><h2>Son görev de tamamlandı</h2><p>Bir sandalla çıkmıştın yola…</p></> : <><h2>Okyanus artık senin,<br />{name}</h2><p>İyi ki yelken açtın kaptan.</p></>}
          </div>
        </div>
      )}
      {!isCard && <button className="fn-gec" onClick={() => { shownAt.current = Date.now(); setStep(last); }}>Geç</button>}
      {isCard && isSharing && (
        <div className="fn-perde">
          <div className="fn-kart">
            <h2>Zaferini paylaş</h2>
            <ShareFinale name={name} at={at} ships={ships} numbers={stats.filter((s) => s[2]).map((s) => [s[0], s[2]])} />
            <button onClick={show(false)}>Geri</button>
          </div>
        </div>
      )}
      {isCard && !isSharing && (
        <div className="fn-perde">
          <div className="fn-kart">
            <Ico n="kupa" s={58} />
            <h2>Oyunun %100'ünü bitirdin!</h2>
            <p>Bu ödüller başka hiçbir yoldan alınamaz.</p>
            <div className="fn-tema" style={{ backgroundImage: `url(${Asset.fromModule(PREVIEW.zafer).uri})` }}><span>Zafer Denizi teması</span></div>
            <ul>
              <li><Ico n="altin" s={26} /><span>Temayla <b>+%{ZAFER.bonus} altın</b> ve oyunun en iyi avantajları</span></li>
              <li><Ico n="madalya" s={26} /><span>Yeni unvan: <b>Okyanusun Efsanesi</b></span></li>
              <li><Ico n="amblem" s={26} /><span>{canJoin ? 'Sıralamaya katılırsan adın Efsaneler Duvarı\'na yazılır' : 'Adın Efsaneler Duvarı\'na yazılıyor'}</span></li>
            </ul>
            <button className="ana" disabled={isUsed} onClick={press(onUse)}>{isUsed ? 'Tema kullanımda' : 'Temayı kullan'}</button>
            <div className="fn-iki">
              <button onClick={show(true)}>Paylaş</button>
              <button onClick={press(onWall)}>Efsaneler Duvarı</button>
            </div>
            <button onClick={press(onClose)}>Oyuna dön</button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
