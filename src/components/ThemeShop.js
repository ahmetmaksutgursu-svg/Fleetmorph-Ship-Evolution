import React, { useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import Ico from './Ico';
import { useBack } from '../utils/back';
import { SKINS, TIER_NAME, hasMusic, isLocked, perkList } from '../constants/skins';
import { PORTS, portInk } from '../constants/ports';

const portNo = (key) => (PORTS.find((p) => p.skin === key) || {}).no;

export const Lock = ({ s = 24 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" /><rect x="4.5" y="11" width="15" height="10" rx="2.6" fill="currentColor" stroke="none" /><circle cx="12" cy="15.6" r="1.7" fill="#14264a" stroke="none" /></svg>;

export const PREVIEW = {
  zumrut: require('../../assets/temalar/kucuk/zumrut.webp'),
  kristal: require('../../assets/temalar/kucuk/kristal.webp'),
  gokyuzu: require('../../assets/temalar/kucuk/gokyuzu.webp'),
  sonsuz: require('../../assets/temalar/kucuk/sonsuz.webp'),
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
.tm { display: grid; gap: 14px }
.tm-bas { display: flex; align-items: baseline; gap: 8px; margin: 4px 2px -4px; font-size: 15px; line-height: 1.3; font-weight: 800; color: #fff } .tm-bas span { font-size: 12.5px; font-weight: 500; color: #a9bfdd }
.tm-not { display: flex; align-items: center; gap: 9px; margin: 0; padding: 9px 12px; border-radius: 13px; font-size: 13px; line-height: 1.35; color: #d5f5ee; background: rgba(60,210,190,.13) } .tm-not img { flex: none }
.tm-iki { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px }
.tm-iki .tm-r { height: 92px } .tm-iki .tm-ad { left: 10px; right: 8px; bottom: 7px } .tm-iki .tm-ad h3 { font-size: 14.5px } .tm-iki .tm-ad p { font-size: 11.5px }
.tm-iki .tm-alt { display: block; padding: 10px } .pn .tm-iki .tm-b { width: 100% }
.tm-k { position: relative; border-radius: 18px; overflow: hidden; background: #0d1f3f; box-shadow: inset 0 0 0 1px rgba(133,190,240,.22), 0 4px 14px rgba(0,0,0,.28) }
.tm-k::after { content: ""; position: absolute; inset: 0; z-index: 3; border-radius: 18px; pointer-events: none; box-shadow: inset 0 0 0 1.5px rgba(133,190,240,.22) }
.tm-k.destansi::after { box-shadow: inset 0 0 0 1.5px rgba(176,126,255,.75) } .tm-k.efsanevi::after { box-shadow: inset 0 0 0 2px rgba(255,200,70,.9) }
.tm-r { position: relative; height: 138px; overflow: hidden } .tm-r > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }
.tm-r::before { content: ""; position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(4,10,28,.10) 30%, rgba(6,14,34,.88)) }
.tm-rozet { position: absolute; z-index: 2; left: 12px; top: 12px; padding: 4px 10px; border-radius: 8px; font-size: 11.5px; line-height: 1.3; font-weight: 800; color: #fff; background: linear-gradient(#9a5cf0, #6a2fc4); box-shadow: 0 2px 6px rgba(0,0,0,.4) }
.efsanevi .tm-rozet { color: #3b2300; background: linear-gradient(#ffe07a, #f5b01e) }
.tm-muz { position: absolute; z-index: 2; right: 12px; top: 12px; display: flex; align-items: center; gap: 4px; padding: 4px 9px 4px 7px; border-radius: 8px; background: rgba(6,14,36,.82); box-shadow: inset 0 0 0 1px rgba(255,224,138,.6); font-size: 11.5px; line-height: 1.3; font-weight: 800; color: #ffe08a }
.tm-yalin { flex: 1; min-width: 0; margin: 0; font-size: 13px; line-height: 1.4; color: #c9d8f0 } .tm-kapali { display: flex; align-items: center; gap: 5px; font-weight: 700; color: #ffd98a } .tm-kapali svg { flex: none }
.pn .tm-liman { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 12px; border-radius: 14px; text-align: left; background: rgba(255,215,94,.12); box-shadow: inset 0 0 0 1px rgba(255,215,94,.4); font-size: 13px; line-height: 1.4; color: #ece4cd } .tm-liman img { flex: none } .tm-liman span { flex: 1; min-width: 0 } .tm-liman b { display: block; font-size: 14.5px; color: #ffe08a } .tm-liman i { flex: none; font-style: normal; font-size: 18px; font-weight: 700 }
.tm-k.liman::after { box-shadow: inset 0 0 0 2px var(--liman) } .liman .tm-rozet { color: #14203a; background: var(--liman) }
.tm-r.gizli { display: grid; place-items: center; height: 116px; background: repeating-linear-gradient(115deg, #17294d 0 16px, #1b3059 16px 32px); color: #b9cdec } .tm-r.gizli::before { display: none } .tm-r.gizli svg { position: relative; z-index: 2; margin-bottom: 44px }
.tm-k.siradan::after { box-shadow: inset 0 0 0 1.5px rgba(127,227,210,.4) }
.tm-ad { position: absolute; z-index: 2; left: 14px; right: 14px; bottom: 10px; text-shadow: 0 1px 4px rgba(0,0,0,.7) }
.tm-ad h3 { margin: 0; font-size: 19px; line-height: 1.2; font-weight: 800; color: #fff } .tm-ad p { margin: 1px 0 0; font-size: 12.5px; color: #dbe7f8 }
.tm-alt { display: flex; align-items: center; gap: 12px; padding: 12px 12px 13px 14px }
.tm-alt ul { flex: 1; min-width: 0; margin: 0; padding: 0; list-style: none; display: grid; gap: 6px }
.tm-alt li { display: flex; align-items: center; gap: 8px; font-size: 13.5px; line-height: 1.25; font-weight: 600; color: #e6eefb } .tm-alt li img { flex: none }
.pn .tm-b { flex: none; width: 112px; min-height: 44px; padding: 8px 6px; border-radius: 13px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-size: 14.5px; line-height: 1.15; font-weight: 800; color: #3b2300; background: linear-gradient(#ffd75e, #f7b521); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 #a96f08 }
.pn .tm-b:hover { filter: brightness(1.06) } .pn .tm-b:active { transform: translateY(2px); box-shadow: 0 1px 0 #a96f08 }
.pn .tm-b.kullan { color: #fff; background: linear-gradient(#3c86d4, #235c9e); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 3px 0 #123560 }
.pn .tm-b.onay { color: #fff; background: linear-gradient(#22c566, #128a42); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 #085226 }
.pn .tm-b:disabled { cursor: default; filter: none; transform: none; color: #a9bddb; background: rgba(255,255,255,.08); box-shadow: none }
.pn .tm-b.acik:disabled { color: #7dffb0; background: rgba(60,220,130,.12); box-shadow: inset 0 0 0 1px rgba(125,255,176,.35) }
.pn .tm-bak { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; margin-top: 9px; padding: 7px 0; border-radius: 11px; font-size: 13px; font-weight: 700; color: #d5e6fb; background: rgba(255,255,255,.09) } .pn .tm-bak:hover { background: rgba(255,255,255,.17) }
.tm-eksik { margin: 7px 0 0; font-size: 11.5px; text-align: center; color: #ffb9a8 }
@media (max-width: 359px) { .tm-r { height: 112px } .pn .tm-b { width: 96px; font-size: 13.5px } .tm-alt { gap: 8px; padding-left: 11px } .tm-alt li { font-size: 12.5px; gap: 6px } }
`;

const Note = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 3.5 21 1v14.5a3.6 3.6 0 1 1-2.4-3.4V6.2L11.4 7.7v10.4A3.6 3.6 0 1 1 9 14.7z" /></svg>;
// owned: alınan temalar, active: kullanılan görünüm, stars: kazanılan yıldız (0-5), port: bulunulan liman (ports.js), onPort: Limanlar penceresi
export default function ThemeShop({ owned, stars, port, active, diamonds, onBuy, onUse, onTry, onPort }) {
  const [asking, setAsking] = useState(null); // yanlış dokunuş elmas harcamasın: düğme bir kez de onay ister
  useEffect(() => {
    if (!asking) return undefined;
    const timer = setTimeout(() => setAsking(null), 4000);
    return () => clearTimeout(timer);
  }, [asking]);

  const button = (s) => {
    if (isLocked(s, owned, stars)) return <button className="tm-b" disabled>Kilitli</button>;
    if (s.key === active) return <button className="tm-b acik" disabled>Kullanımda</button>;
    if (!s.cost || owned.includes(s.key)) return <button className="tm-b kullan" onClick={() => onUse(s.key)}>Kullan</button>;
    if (diamonds < s.cost) return <div><button className="tm-b" disabled>{s.cost}<Ico n="elmas" s={18} /></button><p className="tm-eksik">{s.cost - diamonds} elmas eksik</p></div>;
    if (asking === s.key) return <button className="tm-b onay" onClick={() => { setAsking(null); onBuy(s.key); }}>Onayla</button>;
    return <button className="tm-b" aria-label={`${s.name} temasını ${s.cost} elmasa al`} onClick={() => setAsking(s.key)}>{s.cost}<Ico n="elmas" s={18} /></button>;
  };

  // Varılmamış limanın teması sürprizdir: resmi, adı ve önizlemesi yok, yalnızca avantajları görünür
  const secret = (s) => (
    <article key={s.key} className="tm-k" aria-label={`${portNo(s.key)}. liman teması, kilitli`}>
      <div className="tm-r gizli"><Lock s={36} /><div className="tm-ad"><h3>{portNo(s.key)}. Liman teması</h3><p>{portNo(s.key)}. limana varınca açılır, limanın avantajları:</p></div></div>
      <div className="tm-alt"><ul>{perkList(s).map(([icon, text]) => <li key={text}><Ico n={icon} s={22} />{text}</li>)}</ul>{button(s)}</div>
    </article>
  );
  // Sıradan temalar iki sütun küçük kart, diğerleri geniş kart. Liman temasında yazan avantaj limanındır, temanın değil
  const card = (s) => {
    if (s.tier === 'liman' && isLocked(s, owned)) return secret(s);
    const perks = perkList(s), isWide = s.tier !== 'siradan', isShut = isLocked(s, owned, stars);
    return (
      <article key={s.key} className={`tm-k ${s.tier || 'sade'}`} aria-label={s.name} style={s.tier === 'liman' ? { '--liman': portInk(portNo(s.key) - 1)[1] } : undefined}>
        <div className="tm-r">
          <img src={Asset.fromModule(PREVIEW[s.key]).uri} alt="" loading="lazy" draggable={false} />
          {isWide && <span className="tm-rozet">{s.tier === 'liman' ? `${portNo(s.key)}. Liman` : TIER_NAME[s.tier]}</span>}
          {hasMusic(s) && <span className="tm-muz"><Note />Müzikli</span>}
          <div className="tm-ad"><h3>{s.name}</h3><p>{s.note}</p></div>
        </div>
        <div className="tm-alt">
          {isShut ? <p className="tm-yalin tm-kapali"><Lock s={18} />{s.star} yıldızda açılır</p>
            : s.tier === 'liman' ? <p className="tm-yalin">{portNo(s.key) === port.no ? 'Bulunduğun liman' : 'Geçtiğin liman'}</p>
              : isWide && <p className="tm-yalin">{hasMusic(s) ? 'Yeni görünüm, efektler ve müzik' : 'Yeni görünüm ve efektler'}</p>}
          <div>
            {button(s)}
            {s.key !== active && !owned.includes(s.key) && s.cost > 0 && <button className="tm-bak" aria-label={`${s.name} temasını önizle`} onClick={() => onTry(s.key)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>Önizle</button>}
          </div>
        </div>
      </article>
    );
  };
  const of = (tier) => SKINS.filter((s) => s.tier === tier).sort((a, b) => (a.star || 0) - (b.star || 0)).map(card); // önce açılan üstte

  return (
    <div className="tm">
      <style>{CSS}</style>
      <p className="tm-not"><Ico n="carksandigi" s={30} />Temalar çarktaki sandıktan da çıkar.</p>
      <button className="tm-liman" onClick={onPort}><Ico n="yildiz" s={30} /><span><b>{port.name} avantajları</b>Limanından gelir, hangi temayı kullanırsan kullan işler.</span><i>›</i></button>
      <h4 className="tm-bas">Liman temaları<span>Limana varınca bedava</span></h4>
      {of('liman')}
      <h4 className="tm-bas">Efsanevi<span>Kendi müziğiyle, 1. yıldızdan sonra</span></h4>
      {of('efsanevi')}
      <h4 className="tm-bas">Destansı<span>Yıldız kazandıkça açılır</span></h4>
      {of('destansi')}
      <h4 className="tm-bas">Sıradan<span>Hepsi baştan açık</span></h4>
      <div className="tm-iki">{of('siradan')}</div>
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
