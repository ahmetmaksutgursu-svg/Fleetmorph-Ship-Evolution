import React, { useState } from 'react';
import { Asset } from 'expo-asset';
import Ico from './Ico';
import StarName, { NAME_CSS } from './StarName';
import { Lock, PREVIEW } from './ThemeShop';
import { LAST_PORT, PORTS, PORT_BONUS, PORT_TASK_COUNT, PORT_TASK_EVERY, PORT_TASK_GEMS, portInk, portOf, portRate } from '../constants/ports';
import { hasMusic, perkList, skinOf } from '../constants/skins';

const CSS = `${NAME_CSS}
.il { margin-bottom: 14px; padding: 12px 14px 13px; border-radius: 16px; background: rgba(4,14,34,.45); box-shadow: inset 0 0 0 1px rgba(133,190,240,.2) }
.il-ust { display: flex; align-items: baseline; justify-content: space-between; gap: 10px } .il-ust b { font-size: 14.5px; font-weight: 700; color: #fff } .il-ust strong { font-size: 21px; line-height: 1; font-weight: 800; color: #ffd75e; font-variant-numeric: tabular-nums }
.il-bar { height: 11px; margin-top: 9px; overflow: hidden; border-radius: 8px; background: rgba(0,0,0,.45) } .il-bar i { display: block; height: 100%; border-radius: 8px; background: linear-gradient(90deg, #ffb52e, #ffe07a) }
.il small { display: block; margin-top: 7px; font-size: 12px; color: #a9bddb }
.pn .li-kart { position: relative; display: flex; align-items: center; gap: 11px; width: 100%; min-height: 68px; margin-bottom: 14px; padding: 10px 14px 10px 12px; overflow: hidden; border-radius: 16px; background: #0d1f3f center / cover; box-shadow: inset 0 0 0 1.5px var(--ink); text-align: left }
.pn .li-kart::before { content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: linear-gradient(90deg, rgba(6,14,36,.9) 30%, rgba(6,14,36,.45)) } .li-kart > * { position: relative } .li-kart span { flex: 1; min-width: 0 }
.li-kart b { display: block; font-size: 15.5px; font-weight: 800; color: #fff } .li-kart small { display: block; margin-top: 2px; font-size: 12.5px; line-height: 1.3; color: #dbe7f8 } .li-kart i { flex: none; font-style: normal; font-size: 18px; font-weight: 700; color: #fff }
.li-gorev { margin-bottom: 14px; padding: 13px 13px 11px; border-radius: 18px; background: linear-gradient(150deg, rgba(255,192,46,.2), rgba(120,70,190,.24)); box-shadow: inset 0 0 0 1px rgba(255,215,94,.42) } .li-gorev.hazir { box-shadow: inset 0 0 0 1.5px #ffd75e }
.li-gust { display: flex; align-items: baseline; justify-content: space-between; gap: 10px } .li-gust h3 { margin: 0; font-size: 16px; font-weight: 800; color: #fff } .li-gust span { font-size: 12px; color: #d5cbe9 }
.li-is { display: flex; align-items: center; gap: 11px; margin-top: 9px } .li-yazi { flex: 1; min-width: 0 } .li-is b { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; font-weight: 700; color: #fff } .li-is b span { flex: none; font-size: 12.5px; font-weight: 600; color: #d5cbe9; font-variant-numeric: tabular-nums }
.li-gbar { height: 8px; margin-top: 6px; overflow: hidden; border-radius: 5px; background: rgba(0,0,0,.42) } .li-gbar i { display: block; height: 100%; border-radius: 5px; background: linear-gradient(90deg, #ffb52e, #ffe07a) }
.pn .li-gorev .pn-gold { flex: none; display: flex; align-items: center; gap: 4px; padding: 10px 14px } .li-odul { flex: none; display: flex; align-items: center; gap: 3px; font-size: 15px; font-weight: 800; color: #a9ecff } .li-gorev small { display: block; margin-top: 8px; font-size: 12px; color: #d5cbe9 }
.li-hap { position: absolute; left: 95px; top: 448px; width: 150px; height: 30px; z-index: 6; display: flex; align-items: center; justify-content: center; gap: 5px; padding: 0; border: 0; border-radius: 15px; background: rgba(4,18,43,.66); box-shadow: inset 0 0 0 1px rgba(255,215,94,.55); color: #ffe7a6; font: 800 13px/1 system-ui, sans-serif; cursor: pointer; -webkit-tap-highlight-color: transparent }
.li-hap.hazir { left: 80px; top: 444px; width: 180px; height: 40px; border-radius: 20px; background: linear-gradient(#ffe07a, #f7b521); box-shadow: 0 4px 0 #a96f08, 0 6px 16px rgba(0,0,0,.35); color: #3b2300; font-size: 16px; animation: li-nabiz 1.5s ease-in-out infinite }
.li-hap.hazir::before { content: ''; position: absolute; top: -5px; right: -5px; bottom: -5px; left: -5px; border-radius: 26px; border: 2.5px solid #ffe07a; animation: li-halka 1.5s ease-out infinite } @keyframes li-nabiz { 50% { transform: scale(1.045) } } @keyframes li-halka { from { opacity: .9; transform: scale(.94) } to { opacity: 0; transform: scale(1.14, 1.4) } }
.li-ust { position: relative; height: 150px; overflow: hidden; border-radius: 18px; background: center / cover; box-shadow: inset 0 0 0 2px var(--ink) } .li-ust::after { content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; border-radius: 18px; background: linear-gradient(transparent 28%, rgba(6,14,36,.92)); box-shadow: inset 0 0 0 2px var(--ink) }
.li-ust > div { position: absolute; z-index: 1; left: 14px; right: 14px; bottom: 11px; text-shadow: 0 1px 5px rgba(0,0,0,.8) } .li-ust h3 { margin: 0; font-size: 22px; line-height: 1.15; font-weight: 800; color: #fff } .li-ust p { margin: 3px 0 0; font-size: 13px; line-height: 1.35; color: #e3ecfa }
.pn button.li-ust { display: block; width: 100%; padding: 0; text-align: left; cursor: pointer } .pn button.li-resim { padding: 0; cursor: pointer }
.li-fir { position: absolute; z-index: 1; right: 10px; top: 10px; display: flex; align-items: center; gap: 5px; padding: 6px 11px 6px 8px; border-radius: 99px; background: rgba(6,14,36,.78); box-shadow: inset 0 0 0 1px rgba(255,255,255,.35); font-size: 12.5px; font-weight: 800; color: #fff }
.li-gor { margin-top: 10px; padding: 12px; border-radius: 16px; background: rgba(4,14,34,.5); box-shadow: inset 0 0 0 1px rgba(133,190,240,.22) } .li-gor > p { margin: 0 0 10px; font-size: 12.5px; line-height: 1.45; color: #cfdcf0 } .li-gor > p b { color: #ffe08a }
.li-temalar { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px } .pn .li-temalar button { position: relative; height: 82px; padding: 0; overflow: hidden; border-radius: 12px; background: center / cover; box-shadow: inset 0 0 0 1px rgba(255,255,255,.22) } .li-temalar button span { position: absolute; left: 0; right: 0; bottom: 0; padding: 16px 6px 5px; border-radius: 0 0 12px 12px; background: linear-gradient(transparent, rgba(4,10,28,.92)); font-size: 11.5px; line-height: 1.2; font-weight: 700; color: #fff }
.pn .li-temalar button[aria-pressed=true] { box-shadow: inset 0 0 0 2.5px #7dffb0 } .li-muz { position: absolute; right: 5px; top: 5px; padding: 2px 6px; border-radius: 6px; background: rgba(6,14,36,.8); font-size: 10px; font-style: normal; font-weight: 800; color: #ffe08a } .li-gor .pn-link { display: block; margin: 8px auto 0 }
.li-haber { margin: 0 0 12px; padding: 11px 13px; border-radius: 14px; background: rgba(255,215,94,.12); box-shadow: inset 0 0 0 1px rgba(255,215,94,.4); font-size: 13.5px; line-height: 1.45; color: #ece4cd } .li-haber b { display: block; margin-bottom: 2px; font-size: 15px; color: #ffe08a }
.li-durum { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 14px 2px 0; font-size: 13.5px; font-weight: 700; color: #fff } .li-durum span { color: #ffd75e; font-variant-numeric: tabular-nums }
.li-nokta { display: grid; grid-template-columns: repeat(10, 1fr); gap: 5px; margin-top: 7px } .li-nokta i { height: 9px; border-radius: 5px; background: rgba(0,0,0,.42); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1) } .li-nokta i.var { background: linear-gradient(#ffe07a, #f5b01e); box-shadow: none }
.li-panel > .pn-gold { width: 100%; margin-top: 14px } .pn .li-panel > .pn-gold:disabled { cursor: default; background: #33496d; box-shadow: none; color: #a9bddb; filter: none; transform: none } .li-kalir { margin: 8px 0 0; text-align: center; font-size: 12.5px; color: #a9d8c0 }
.li-panel h4 { margin: 18px 2px 9px; font-size: 15px; font-weight: 800; color: #fff }
.li-panel ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 9px } .li-panel li { display: flex; gap: 11px; padding: 9px; border-radius: 15px; background: rgba(255,255,255,.055); box-shadow: inset 0 0 0 1px rgba(133,190,240,.14) } .li-panel li.simdi { background: rgba(255,255,255,.09); box-shadow: inset 0 0 0 1.5px var(--ink) }
.li-resim { position: relative; flex: none; width: 78px; min-height: 78px; border-radius: 11px; background: 4% 50% / cover } .li-resim em { position: absolute; left: 5px; top: 5px; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--ink); color: #14203a; font: 800 13px/1 system-ui, sans-serif }
.li-bilgi { flex: 1; min-width: 0 } .li-bilgi > b { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 8px; font-size: 14.5px; color: #fff } .li-bilgi > b small { font-size: 12px; font-weight: 600; color: var(--ink) }
.li-bilgi ul { display: flex; flex-wrap: wrap; gap: 2px 10px; margin: 5px 0 0; padding: 0; list-style: none } .li-panel .li-bilgi li { display: flex; align-items: center; gap: 4px; padding: 0; background: none; box-shadow: none; font-size: 12px; line-height: 1.35; color: #cfdcf0 }
.li-panel li.kilitli { align-items: center; background: rgba(4,14,34,.38) } .kilitli .li-resim { display: grid; place-items: center; min-height: 54px; background: repeating-linear-gradient(115deg, #17294d 0 12px, #1b3059 12px 24px); color: #a9bfdf } .kilitli .li-bilgi > b { color: #c6d5ec } .kilitli p { margin: 3px 0 0; font-size: 12px; line-height: 1.35; color: #a9bddb }
@media (prefers-reduced-motion: reduce) { .li-hap.hazir, .li-hap.hazir::before { animation: none } }
`;
const picture = (skin) => ({ backgroundImage: `url(${Asset.fromModule(PREVIEW[skin]).uri})` });
const times = (n) => n.toLocaleString('tr-TR');

// share: questShare sonucu
export function GameProgress({ share }) {
  return (
    <div className="il" role="progressbar" aria-label="Oyun ilerlemesi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={share.percent}>
      <style>{CSS}</style>
      <div className="il-ust"><b>Oyunun tamamı</b><strong>%{times(share.percent)}</strong></div>
      <div className="il-bar"><i style={{ width: `${share.percent}%` }} /></div>
      <small>{share.done === share.total ? 'Bütün görevleri bitirdin. Tebrikler kaptan!' : `${share.total} görev aşamasından ${share.done} tanesini aldın`}</small>
    </div>
  );
}

export const Stars = ({ n, size = 18, of = PORTS.length }) => (
  <div className="li-yildiz" style={{ display: 'flex', gap: size > 14 ? 2 : 0 }} role="img" aria-label={`${n} yıldız`}>
    {Array.from({ length: of }, (_, i) => <span key={i} style={i < n ? { lineHeight: 0 } : { lineHeight: 0, opacity: 0.38, filter: 'grayscale(1)' }}><Ico n="yildiz" s={size} /></span>)}
  </div>
);

// Görevler penceresindeki satır. passed: geçilen liman sayısı, count: limanın son seviyesindeki gemiler
export function PortCard({ passed, ready, count, total, onOpen }) {
  const port = portOf(passed);
  return (
    <button className="li-kart" style={{ ...picture(port.skin), '--ink': portInk(passed)[1] }} onClick={onOpen}>
      <Ico n="yildiz" s={38} />
      <span><b>{port.no}. Liman: {port.name}</b><small>{ready ? `${port.no + 1}. liman seni bekliyor!` : passed < LAST_PORT || count < total ? `Seviye ${port.to} gemilerin: ${count}/${total}` : 'Bütün filon zirvede'}</small></span>
      <i>›</i>
    </button>
  );
}

// Oyun alanında, pistin alt yayı ile ızgara arasında durur. Limanın son gemisi çıkınca belirir, on göz de dolunca "geç" düğmesi olur
export const PortPill = ({ passed, ready, count, total, onOpen, onGo }) => (
  <button className={`li-hap${ready ? ' hazir' : ''}`} onClick={ready ? onGo : onOpen}>
    <style>{CSS}</style>
    <Ico n="yildiz" s={ready ? 22 : 18} />{ready ? `${portOf(passed).no + 1}. Limana geç` : `Seviye ${portOf(passed).to}: ${count}/${total}`}
  </button>
);

// Liman görevleri: task, portTask(...) sonucu
export function PortTasks({ task, onClaim }) {
  const { goal, from, level, ready, gems, taken } = task, isDone = taken === PORT_TASK_COUNT;
  return (
    <section className={`li-gorev${ready ? ' hazir' : ''}`}>
      <style>{CSS}</style>
      <div className="li-gust"><h3>Liman görevleri</h3><span>{taken}/{PORT_TASK_COUNT}</span></div>
      {!isDone && (
        <div className="li-is">
          <Ico n="yildiz" s={36} style={{ flex: 'none' }} />
          <div className="li-yazi">
            <b>Seviye {goal} gemiye {ready ? 'ulaştın' : <>ulaş<span>{level}/{goal}</span></>}</b>
            <div className="li-gbar"><i style={{ width: `${ready ? 100 : Math.max(3, Math.min(100, ((level - from) / (goal - from)) * 100))}%` }} /></div>
          </div>
          {ready ? <button className="pn-gold" onClick={onClaim}>Al {gems}<Ico n="elmas" s={17} /></button> : <span className="li-odul"><Ico n="elmas" s={18} />{PORT_TASK_GEMS}</span>}
        </div>
      )}
      <small>{isDone ? 'Liman görevlerinin hepsini bitirdin.' : `Her ${PORT_TASK_EVERY} seviyede bir ödül. Toplam ${times((PORT_TASK_COUNT - taken) * PORT_TASK_GEMS)} elmas daha var.`}</small>
    </section>
  );
}

const NEWS = {
  ilk: (port, total) => <><b>İlk Seviye {port.to} gemin hazır!</b>Şimdi sıra bütün filoda: {total} geminin hepsi Seviye {port.to} olunca {port.no + 1}. limanın yolu açılır.</>,
  tasindi: (port) => <><b>Artık sıfırdan başlamak yok</b>Her yıldızın bir limanı bitirmiş sayıldı. Filon Seviye {port.from} gemilerle {port.no}. limanda, yeni hedef Seviye {port.to}.</>,
};
// Limanlar penceresi. news: 'ilk' (limanın ilk son seviye gemisi), 'tasindi' (eski yıldızlı kayıt) ya da null. Varılmamış limanlar kilitlidir, adları ve temaları sürpriz kalır. onReplay: 500'lük filonun bitişi görüldüyse yeniden izletir
// stars: kazanılan yıldız (0-5), looks: oyuncunun temaları, active: kullanılan tema. Limanın resmine dokununca görünümü değişir; avantaj hep limanın kendisinindir
export default function Ports({ passed, stars, ready, count, total, news, onGo, onReplay, looks, active, onLook, onShop }) {
  const [isPicking, setIsPicking] = useState(false);
  const port = portOf(passed), next = passed < LAST_PORT ? PORTS[passed + 1] : null;
  return (
    <div className="li-panel" style={{ '--ink': portInk(passed)[1] }}>
      <style>{CSS}</style>
      {news && NEWS[news] && <p className="li-haber">{NEWS[news](port, total)}</p>}
      <button className="li-ust" style={picture(active)} aria-expanded={isPicking} aria-label={`${port.name}, görünümü değiştir`} onClick={() => setIsPicking((v) => !v)}>
        <span className="li-fir"><Ico n="tema" s={17} />{isPicking ? 'Kapat' : 'Görünümü değiştir'}</span>
        <div><Stars n={stars} /><h3>{port.name}</h3><p>{port.note}</p></div>
      </button>
      {isPicking && (
        <div className="li-gor">
          <p>Limanın hangi temayla görünsün? <b>{port.name} avantajları hepsinde aynen işler.</b></p>
          <div className="li-temalar">
            {looks.map((s) => (
              <button key={s.key} style={picture(s.key)} aria-pressed={s.key === active} aria-label={`${s.name}${hasMusic(s) ? ', müzikli' : ''}`} onClick={() => onLook(s.key)}>{hasMusic(s) && <i className="li-muz">Müzikli</i>}<span>{s.name}</span></button>
            ))}
          </div>
          <button className="pn-link" onClick={onShop}>Yeni tema al</button>
        </div>
      )}
      <div className="li-durum">Seviye {port.to} gemilerin<span>{count}/{total}</span></div>
      <div className="li-nokta" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < count ? 'var' : undefined} />)}</div>
      {next && <button className="pn-gold" disabled={!ready} onClick={onGo}>{ready ? `${next.no}. Limana geç` : `${total - count} gemi daha gerekiyor`}</button>}
      {next && <p className="li-kalir">Geçince {next.no - 1}. yıldızın gelir. Gemilerin, altının ve elmasın seninle kalır, hiçbir şey sıfırlanmaz.</p>}
      {!next && count < total && <p className="li-kalir">Bütün filon Seviye {port.to} olunca 5. yıldızın gelir.</p>}
      {!next && count === total && <p className="li-kalir">Son limanı da doldurdun kaptan. Denizde senden büyüğü yok.</p>}
      {onReplay && <button className="pn-gold" onClick={onReplay}>Bitişi yeniden izle</button>}
      <h4>Beş liman, beş yıldız</h4>
      <ol>
        {PORTS.map((p, i) => {
          if (i > passed) return (
            <li key={p.no} className="kilitli" style={{ '--ink': '#a9bfdf' }}>
              <div className="li-resim"><Lock s={26} /></div>
              <div className="li-bilgi"><b>{p.no}. Liman<small>Kilitli</small></b><p>Seviye {PORTS[i - 1].to} filoyla açılır, {i}. yıldızını getirir</p></div>
            </li>
          );
          return (
            <li key={p.no} className={i === passed ? 'simdi' : undefined} style={{ '--ink': portInk(i)[1] }}>
              <button className="li-resim" style={picture(p.skin)} aria-label={`${p.name} görünümünü kullan`} onClick={() => onLook(p.skin)}><em>{p.no}</em></button>
              <div className="li-bilgi">
                <b>{p.name}<small>{i < passed ? 'Geçtin' : 'Buradasın'}</small></b>
                <ul>
                  {i === 0 && <li>Seviye {p.from}-{p.to}</li>}
                  {i > 0 && <li><Ico n="altin" s={16} />Kalıcı {times(portRate(i))} kat altın</li>}
                  {perkList(skinOf(p.skin)).map(([icon, text]) => <li key={text}><Ico n={icon} s={16} />{text}</li>)}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="li-kalir" style={{ color: '#a9bddb' }}>Her liman +%{PORT_BONUS} kalıcı altın, kendi avantajları, teması ve müziğiyle gelir{stars === 0 && <>; sıralamada <StarName stars={1} style={{ fontWeight: 800 }}>gökkuşağı isim</StarName> kazandırır</>}.</p>
    </div>
  );
}
