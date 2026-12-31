import React, { useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import Ico from './Ico';
import { useBack } from '../utils/back';
import { SKINS, hasMusic, isLocked } from '../constants/skins';
import { PORTS, portInk } from '../constants/ports';

export const Lock = ({ s = 24 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" /><rect x="4.5" y="11" width="15" height="10" rx="2.6" fill="currentColor" stroke="none" /><circle cx="12" cy="15.6" r="1.7" fill="#14264a" stroke="none" /></svg>;

export const PREVIEW = {
  zumrut: require('../../assets/temalar/kucuk/zumrut.webp'),
  kristal: require('../../assets/temalar/kucuk/kristal.webp'),
  gokyuzu: require('../../assets/temalar/kucuk/gokyuzu.webp'),
  sonsuz: require('../../assets/temalar/kucuk/sonsuz.webp'),
  seker: require('../../assets/temalar/kucuk/seker.webp'),
  obsidyan: require('../../assets/temalar/kucuk/obsidyan.webp'),
  atlantis: require('../../assets/temalar/kucuk/atlantis.webp'),
  kutup: require('../../assets/temalar/kucuk/kutup.webp'),
  sakura: require('../../assets/temalar/kucuk/sakura.webp'),
  hayalet: require('../../assets/temalar/kucuk/hayalet.webp'),
  sonbahar: require('../../assets/temalar/kucuk/sonbahar.webp'),
  lavanta: require('../../assets/temalar/kucuk/lavanta.webp'),
  vaha: require('../../assets/temalar/kucuk/vaha.webp'),
  yagmur: require('../../assets/temalar/kucuk/yagmur.webp'),
  mercan: require('../../assets/temalar/kucuk/mercan.webp'),
  gunbatimi: require('../../assets/temalar/kucuk/gunbatimi.webp'),
  mehtap: require('../../assets/temalar/kucuk/mehtap.webp'),
  buzul: require('../../assets/temalar/kucuk/buzul.webp'),
  volkan: require('../../assets/temalar/kucuk/volkan.webp'),
  galaksi: require('../../assets/temalar/kucuk/galaksi.webp'),
};

const CSS = `
.tm { display: grid; gap: 9px }
.tm-l { border-radius: 17px; overflow: hidden; background: #0d1f3f; box-shadow: 0 3px 12px rgba(0,0,0,.28) }
.pn .tm-ust { position: relative; display: flex; align-items: center; gap: 12px; width: 100%; height: 78px; padding: 0 14px 0 16px; border-radius: 17px; overflow: hidden; text-align: left; color: #fff; background: repeating-linear-gradient(115deg, #17294d 0 16px, #1b3059 16px 32px) }
.tm-ust > img { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover }
.tm-ust::before { content: ""; position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 1; background: linear-gradient(90deg, rgba(5,13,34,.88) 8%, rgba(5,13,34,.5) 55%, rgba(5,13,34,.45)) } .tm-ust.gizli::before { display: none }
.tm-ust::after { content: ""; position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 2; border-radius: 17px; pointer-events: none; box-shadow: inset 0 0 0 1.5px var(--liman); opacity: .55 } .tm-ust[aria-expanded="true"]::after { opacity: 1 }
.tm-ust.gizli::after { box-shadow: inset 0 0 0 1px rgba(133,190,240,.3) }
.tm-ust > span, .tm-ust > svg, .tm-ust > em { position: relative; z-index: 2; flex: none } .tm-ust > span { flex: 1; min-width: 0; text-shadow: 0 1px 4px rgba(0,0,0,.7) }
.tm-ust small { display: block; font-size: 12px; line-height: 1.3; font-weight: 700; color: var(--liman) } .tm-ust b { display: block; font-size: 18px; line-height: 1.25; font-weight: 800 }
.tm-ust.gizli { --liman: #b9cdec } .tm-ust.gizli b { color: #d5e2f5; font-size: 16px }
.tm-ust em { padding: 4px 9px; border-radius: 8px; font-style: normal; font-size: 11.5px; font-weight: 800; color: #08311b; background: #7dffb0 }
.tm-ust > svg.ok { transition: transform .2s } .tm-ust[aria-expanded="true"] > svg.ok { transform: rotate(180deg) }
.tm-ic { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; padding: 10px; animation: tm-ac .22s ease-out } @keyframes tm-ac { from { opacity: 0; transform: translateY(-6px) } }
.tm-k { border-radius: 14px; overflow: hidden; background: #16305c } .tm-ic.tek .tm-k:first-child { grid-column: 1 / -1 }
.pn .tm-r { position: relative; display: block; width: 100%; height: 92px; padding: 0; border-radius: 0; overflow: hidden; background: #17294d; color: #b9cdec; text-align: left } .tm-r > img { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover }
.tm-r::before { content: ""; position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 1; background: linear-gradient(180deg, rgba(4,10,28,.05) 35%, rgba(6,14,34,.88)) }
.tm-r h3 { position: absolute; z-index: 2; left: 10px; right: 8px; bottom: 7px; margin: 0; font-size: 14.5px; line-height: 1.2; font-weight: 800; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,.7) }
.tm-r > svg { position: absolute; z-index: 2; left: 50%; top: 20px; margin-left: -13px }
.tm-muz, .tm-goz { position: absolute; z-index: 2; top: 7px; display: flex; align-items: center; gap: 4px; padding: 3px 7px; border-radius: 7px; background: rgba(6,14,36,.8); font-size: 11px; line-height: 1.35; font-weight: 800; color: #ffe08a } .tm-muz { right: 7px } .tm-goz { left: 7px; color: #e3eefc }
.pn .tm-b { width: calc(100% - 16px); margin: 8px 8px 10px; min-height: 42px; padding: 6px; border-radius: 12px; display: flex; align-items: center; justify-content: center; gap: 5px; font-size: 14.5px; line-height: 1.15; font-weight: 800; color: #3b2300; background: linear-gradient(#ffd75e, #f7b521); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 #a96f08 }
.pn .tm-b:hover { filter: brightness(1.06) } .pn .tm-b:active { transform: translateY(2px); box-shadow: 0 1px 0 #a96f08 }
.pn .tm-b.kullan { color: #fff; background: linear-gradient(#3c86d4, #235c9e); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 3px 0 #123560 }
.pn .tm-b.onay { color: #fff; background: linear-gradient(#22c566, #128a42); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 #085226 }
.pn .tm-b:disabled { cursor: default; filter: none; transform: none; color: #a9bddb; background: rgba(255,255,255,.08); box-shadow: none }
.pn .tm-b.acik:disabled { color: #7dffb0; background: rgba(60,220,130,.12); box-shadow: inset 0 0 0 1px rgba(125,255,176,.35) }
@media (max-width: 379px) { .tm-goz { font-size: 0; gap: 0; padding: 4px 7px } }
`;

const Note = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 3.5 21 1v14.5a3.6 3.6 0 1 1-2.4-3.4V6.2L11.4 7.7v10.4A3.6 3.6 0 1 1 9 14.7z" /></svg>;
const Eye = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>;
const image = (key) => <img src={Asset.fromModule(PREVIEW[key]).uri} alt="" draggable={false} />;
// Her limanın altında kendi teması ve o limana varınca (star) açılan mağaza temaları durur, ucuzdan pahalıya
const GROUPS = PORTS.map((p, i) => ({ ...p, themes: [SKINS.find((s) => s.key === p.skin), ...SKINS.filter((s) => s.cost > 0 && s.star === i).sort((a, b) => a.cost - b.cost)] }));
let lastTried = null; // önizlemeden dönünce aynı liman açık gelir

// owned: alınan temalar, active: kullanılan görünüm, stars: kazanılan yıldız (0-5)
export default function ThemeShop({ owned, stars, active, diamonds, onBuy, onUse, onTry }) {
  const [open, setOpen] = useState(lastTried); // açık limanın numarası, aynı anda tek liman
  const [asking, setAsking] = useState(null); // yanlış dokunuş elmas harcamasın: düğme bir kez de onay ister
  const opened = useRef(null);
  useEffect(() => { lastTried = null; }, []);
  useEffect(() => { if (open && opened.current) opened.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [open]);
  useEffect(() => {
    if (!asking) return undefined;
    const timer = setTimeout(() => setAsking(null), 4000);
    return () => clearTimeout(timer);
  }, [asking]);

  const button = (s) => {
    if (isLocked(s, owned, stars)) return <button className="tm-b" disabled>Kilitli</button>;
    if (s.key === active) return <button className="tm-b acik" disabled>Kullanımda</button>;
    if (owned.includes(s.key)) return <button className="tm-b kullan" aria-label={`${s.name} temasını kullan`} onClick={() => onUse(s.key)}>Kullan</button>;
    if (asking === s.key) return <button className="tm-b onay" onClick={() => { setAsking(null); onBuy(s.key); }}>Onayla</button>;
    return <button className="tm-b" disabled={diamonds < s.cost} aria-label={`${s.name} temasını ${s.cost} elmasa al`} onClick={() => setAsking(s.key)}>{s.cost}<Ico n="elmas" s={18} /></button>;
  };
  const tile = (s, no) => {
    if (s.tier === 'liman' && isLocked(s, owned)) return <article key={s.key} className="tm-k" aria-label={`${no}. liman teması, kilitli`}><div className="tm-r"><Lock s={26} /><h3>{no}. Liman teması</h3></div>{button(s)}</article>;
    const inside = <>{image(s.key)}{hasMusic(s) && <span className="tm-muz"><Note />Müzikli</span>}<h3>{s.name}</h3></>;
    return (
      <article key={s.key} className="tm-k" aria-label={s.name}>
        {owned.includes(s.key) ? <div className="tm-r">{inside}</div>
          : <button className="tm-r" aria-label={`${s.name} temasını önizle`} onClick={() => { lastTried = no; onTry(s.key); }}>{inside}<span className="tm-goz"><Eye />Önizle</span></button>}
        {button(s)}
      </article>
    );
  };

  return (
    <div className="tm">
      <style>{CSS}</style>
      {GROUPS.map((p, i) => {
        const isOpen = open === p.no, isSecret = !owned.includes(p.skin); // varılmamış limanın adı ve resmi sürprizdir
        return (
          <section key={p.no} className="tm-l" ref={isOpen ? opened : null} style={{ '--liman': portInk(i)[0] }}>
            <button className={`tm-ust${isSecret ? ' gizli' : ''}`} aria-expanded={isOpen} onClick={() => { setAsking(null); setOpen(isOpen ? null : p.no); }}>
              {isSecret ? <Lock s={26} /> : image(p.skin)}
              <span><small>{isSecret ? `${i} yıldızda açılır` : `${p.no}. Liman`}</small><b>{isSecret ? `${p.no}. Liman` : p.name}</b></span>
              {p.themes.some((s) => s.key === active) && <em>Kullanımda</em>}
              <svg className="ok" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            {isOpen && <div className={`tm-ic${p.themes.length % 2 ? ' tek' : ''}`}>{p.themes.map((s) => tile(s, p.no))}</div>}
          </section>
        );
      })}
    </div>
  );
}

export const TRY_SECONDS = 20;
const TRY_CSS = `
.to { position: absolute; left: 10px; right: 10px; bottom: 122px; z-index: 93; display: flex; justify-content: center; pointer-events: none; font: 700 13.5px/1.25 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #fff }
.to-k { pointer-events: auto; position: relative; overflow: hidden; display: flex; align-items: center; gap: 8px; width: 100%; max-width: 420px; box-sizing: border-box; padding: 9px 9px 12px 13px; border-radius: 16px; background: rgba(9,22,50,.95); box-shadow: 0 0 0 1.5px rgba(255,215,94,.85), 0 8px 22px rgba(0,0,0,.45); animation: to-gel .35s ease-out }
@keyframes to-gel { from { transform: translateY(18px); opacity: 0 } }
.to p { flex: 1; min-width: 0; margin: 0 } .to p span { display: block; font-size: 11.5px; font-weight: 600; color: #a9c3e6 }
.to button { flex: none; display: flex; align-items: center; justify-content: center; gap: 4px; min-height: 40px; padding: 0 13px; border: 0; border-radius: 12px; font: inherit; font-weight: 800; color: #fff; background: rgba(255,255,255,.16); cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent }
.to .to-al { min-width: 74px; color: #3b2300; background: linear-gradient(#ffd75e, #f7b521) } .to .to-al.onay { color: #fff; background: linear-gradient(#22c566, #128a42) } .to .to-al:disabled { color: #ffb4a8; background: rgba(4,14,34,.6); font-size: 12px; cursor: default }
.to-sure { position: absolute; left: 0; bottom: 0; width: 100%; height: 3px; transform-origin: left; background: #ffd75e; animation: to-sure ${TRY_SECONDS}s linear forwards }
@keyframes to-sure { to { transform: scaleX(0) } }
@media (max-width: 359px) { .to { font-size: 12.5px } .to-k { gap: 6px; padding-left: 10px } .to button { padding: 0 10px } }
`;
// Önizleme çubuğu: oyun seçilen görünümle sürer, süre dolunca ya da "Geri" denince mağaza yeniden açılır
export function ThemeTry({ skin, stars, diamonds, onBuy, onBack }) {
  const [isAsking, setIsAsking] = useState(false);
  const back = useRef(onBack);
  back.current = onBack;
  useBack(() => { onBack(); });
  useEffect(() => { const timer = setTimeout(() => back.current(), TRY_SECONDS * 1000); return () => clearTimeout(timer); }, []);
  const missing = skin.cost - diamonds;
  return (
    <div className="to" role="status">
      <style>{TRY_CSS}</style>
      <div className="to-k">
        <p>{skin.name}<span>{isLocked(skin, [], stars) ? `${skin.star} yıldızda açılır` : 'Önizleme'}</span></p>
        <button onClick={onBack}>Geri</button>
        {!isLocked(skin, [], stars) && <button className={`to-al${isAsking ? ' onay' : ''}`} disabled={missing > 0} aria-label={`${skin.name} temasını ${skin.cost} elmasa al`} onClick={() => { if (isAsking) onBuy(); else setIsAsking(true); }}>
          {missing > 0 ? `${missing} elmas eksik` : isAsking ? 'Onayla' : <>{skin.cost}<Ico n="elmas" s={18} /></>}
        </button>}
        <i className="to-sure" />
      </div>
    </div>
  );
}
