import React, { useEffect, useState } from 'react';
import { Asset } from 'expo-asset';
import { ICONS } from './Ico';
import { toast } from './Toast';
import { THEMES } from '../constants/ships';

// Paylaşılacak resim oyuncunun kendi cihazında çizilir; hiçbir yere kendiliğinden gönderilmez.
const URL_TEXT = 'ahmetmaksutgursu.online';
const W = 1080, H = 1350;
const CSS = `
.sf { display: flex; flex-direction: column; align-items: center; gap: 14px }
.sf-resim { width: min(100%, calc((100vh - 330px) * .8)); min-width: 170px; aspect-ratio: 4 / 5; border-radius: 16px; background: rgba(4,14,34,.5); box-shadow: 0 0 0 1px rgba(133,190,240,.32), 0 10px 26px rgba(0,0,0,.4); display: grid; place-items: center; overflow: hidden; color: #a9bddb }
.sf-resim img { display: block; width: 100% }
.sf-dugme { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; width: 100% } .pn .sf-dugme button { flex: 1 1 130px }
.pn .sf-ikinci { padding: 11px 16px; border-radius: 13px; background: rgba(255,255,255,.1); color: #fff; font-size: 14.5px; font-weight: 700 }
`;
const load = (mod) => new Promise((ok, no) => { const i = new window.Image(); i.onload = () => ok(i); i.onerror = no; i.src = Asset.fromModule(mod).uri; });
const font = (w, s) => `${w} ${s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

// Boş resim ve çizim yardımcıları; mods: kullanılacak görseller
const canvas = async (mods) => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const pics = await Promise.all(mods.map(load));
  const fit = (im, x, y, w, h) => { const k = Math.min(w / im.naturalWidth, h / im.naturalHeight); g.drawImage(im, x - im.naturalWidth * k / 2, y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); };
  const text = (t, y, w, s, color, max = W - 120) => { g.font = font(w, s); while (g.measureText(t).width > max && s > 20) g.font = font(w, s -= 2); g.fillStyle = color; g.fillText(t, W / 2, y); };
  const box = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  const header = (logo) => {
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = font(900, 58);
    const half = g.measureText('SHIP MERGE').width / 2;
    fit(logo, W / 2 - half - 14, 92, 96, 96);
    g.fillStyle = '#ffffff'; g.fillText('SHIP MERGE', W / 2 + 44, 112);
  };
  const footer = () => { box(W / 2 - 290, 1246, 580, 70, 35); g.fillStyle = '#ffd75e'; g.fill(); text(URL_TEXT, 1294, 800, 38, '#3b2300'); };
  const done = () => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('resim'))), 'image/png'));
  return { g, pics, fit, text, box, header, footer, done };
};

const drawFleet = async ({ name, topLevel, fleet, income, images }) => {
  const { g, pics: [logo, coin, hero, ...ships], fit, text, box, header, footer, done } = await canvas([ICONS.amblem, ICONS.altin, images[topLevel], ...fleet.map((l) => images[l])]);
  const sea = g.createRadialGradient(W / 2, 520, 40, W / 2, 560, 900);
  sea.addColorStop(0, '#2f92c9'); sea.addColorStop(0.45, '#15548f'); sea.addColorStop(1, '#071a38');
  g.fillStyle = sea; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, 520); g.fillStyle = 'rgba(255,224,138,.10)';
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-112, -1180); g.lineTo(112, -1180); g.fill(); }
  g.restore();

  header(logo);
  text(`${name} filosuyla denizde`, 184, 600, 36, '#bfe0fb');

  g.save(); g.shadowColor = 'rgba(0,10,30,.55)'; g.shadowBlur = 44; g.shadowOffsetY = 26; fit(hero, W / 2, 510, 620, 560); g.restore();

  const theme = THEMES.find((t) => topLevel <= t.to);
  text(`${topLevel}. SEVİYE`, 896, 900, 104, '#ffd75e');
  text(theme.ships[topLevel - theme.from], 952, 700, 42, '#ffffff');

  const n = fleet.length;
  if (n) {
    const w = Math.min(96, 940 / n), x0 = W / 2 - (w * n) / 2;
    box(x0 - 26, 992, w * n + 52, 150, 30); g.fillStyle = 'rgba(4,14,34,.5)'; g.fill();
    ships.forEach((im, i) => { const x = x0 + w * (i + 0.5); fit(im, x, 1050, w - 10, 92); g.font = font(800, 24); g.fillStyle = '#ffe08a'; g.fillText(String(fleet[i]), x, 1128); });
  }
  const line = `Saniyede ${income} altın`;
  g.font = font(700, 38);
  const lw = g.measureText(line).width / 2;
  fit(coin, W / 2 - lw - 8, 1198, 46, 46); g.fillStyle = '#ffffff'; g.fillText(line, W / 2 + 26, 1211);
  footer();
  return done();
};

// Final resmindeki gemiler, uzaktan yakına: [ships sırası, x, y, boy]
const FAR_TO_NEAR = [[7, 540, 752, 54], [5, 300, 778, 72], [6, 780, 778, 72], [3, 420, 812, 98], [4, 662, 812, 98], [1, 262, 912, 178], [2, 818, 912, 178], [0, 540, 948, 250]];
const HORIZON = 690;
// ships: 8 gemi görseli, en büyüğü başta; numbers: [[sayı, kısa yazı]]
const DAY = { sky: ['#20123f', '#5a2a66', '#b34a62', '#ef8a4c', '#ffd28a'], sea: ['#e08a5a', '#8a4a78', '#3f3a7a', '#161f4e'], title: '%100', rank: 'Okyanusun Efsanesi' };
const NIGHT = { sky: ['#0b0724', '#251252', '#5a2c86', '#b0649a', '#ffcf8f'], sea: ['#b56a92', '#54307e', '#281b5c', '#0c0a2c'], title: '500', rank: 'Bütün filosu Seviye 500' }; // son limandaki filonun bitişi
const drawFinale = async ({ isFleet, name, at, ships, numbers }) => {
  const look = isFleet ? NIGHT : DAY;
  const { g, pics: [logo, ...pics], fit, text, box, header, footer, done } = await canvas([ICONS.amblem, ...ships]);
  const ramp = (y0, y1, list) => { const r = g.createLinearGradient(0, y0, 0, y1); list.forEach(([k, c]) => r.addColorStop(k, c)); return r; };
  g.fillStyle = ramp(0, HORIZON, [0, 0.34, 0.62, 0.84, 1].map((k, i) => [k, look.sky[i]])); g.fillRect(0, 0, W, HORIZON);
  const glow = g.createRadialGradient(W / 2, HORIZON, 100, W / 2, HORIZON, 420); glow.addColorStop(0, 'rgba(255,196,104,.75)'); glow.addColorStop(1, 'rgba(255,190,96,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, HORIZON);
  const sun = g.createRadialGradient(W / 2, HORIZON, 30, W / 2, HORIZON, 165); sun.addColorStop(0, '#fff6d0'); sun.addColorStop(0.6, '#ffd873'); sun.addColorStop(1, '#ffab52');
  g.fillStyle = sun; g.beginPath(); g.arc(W / 2, HORIZON, 165, Math.PI, 0); g.fill();
  g.fillStyle = ramp(HORIZON, H, [0, 0.16, 0.46, 1].map((k, i) => [k, look.sea[i]])); g.fillRect(0, HORIZON, W, H - HORIZON);
  const fan = (x, y, top, bottom, h, color) => { g.fillStyle = ramp(y, y + h, [[0, color], [1, color.replace(/[\d.]+\)$/, '0)')]]); g.beginPath(); g.moveTo(x - top, y); g.lineTo(x + top, y); g.lineTo(x + bottom, y + h); g.lineTo(x - bottom, y + h); g.fill(); };
  fan(W / 2, HORIZON, 60, 220, 600, 'rgba(255,220,144,.7)');
  for (let i = 0; i < 22; i++) { const k = (i * 0.618) % 1, w = 34 + k * 130; g.fillStyle = `rgba(255,233,184,${0.16 + ((i * 0.37) % 1) * 0.34})`; g.fillRect(W / 2 + (((i * 0.7549) % 1) - 0.5) * (260 + k * 900) - w / 2, HORIZON + 14 + k * 370, w, 3.5); }
  FAR_TO_NEAR.forEach(([i, x, y, s]) => { fan(x, y + s * 0.3, s * 0.12, s * 0.3, s * 0.95, 'rgba(255,240,214,.5)'); fit(pics[i], x, y, s, s); });

  header(logo);
  g.save(); g.shadowColor = 'rgba(40,8,40,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 5;
  text(look.title, 318, 900, 200, '#ffe7a6');
  text(name, 396, 800, 60, '#ffffff');
  text(look.rank, 452, 800, 44, '#ffe7a6');
  text(new Date(at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), 498, 600, 30, '#ffe3cf');
  g.restore();
  box(90, 1092, W - 180, 126, 30); g.fillStyle = 'rgba(10,12,44,.66)'; g.fill();
  numbers.forEach(([value, label], i) => {
    const x = 90 + ((W - 180) * (i + 0.5)) / numbers.length;
    g.font = font(900, 52); g.fillStyle = '#ffe7a6'; g.fillText(value, x, 1152, 270);
    g.font = font(600, 28); g.fillStyle = '#ffffff'; g.fillText(label, x, 1192, 270);
  });
  footer();
  return done();
};

// draw: resmi çizen işlev, file: dosya adı, message: resimle giden yazı
function SharePicture({ draw, file, alt, message }) {
  const [pic, setPic] = useState(null); // { url, file } | 'hata'
  useEffect(() => {
    let url = null, isOpen = true;
    draw().then((blob) => {
      if (!isOpen) return;
      url = URL.createObjectURL(blob);
      setPic({ url, file: new File([blob], file, { type: 'image/png' }) });
    }).catch(() => { if (isOpen) setPic('hata'); });
    return () => { isOpen = false; if (url) URL.revokeObjectURL(url); };
  }, []);
  const isReady = !!pic && pic !== 'hata';
  const canShare = isReady && !!navigator.canShare && navigator.canShare({ files: [pic.file] });
  const share = () => navigator.share({ files: [pic.file], text: message }).catch((e) => { if (e.name !== 'AbortError') toast('Paylaşılamadı. Resmi indirip gönderebilirsin.'); });
  const save = () => { const a = document.createElement('a'); a.href = pic.url; a.download = pic.file.name; a.click(); };
  const copy = () => navigator.clipboard.writeText(message).then(() => toast('Mesaj ve bağlantı kopyalandı.')).catch(() => toast('Kopyalanamadı.'));
  return (
    <div className="sf">
      <style>{CSS}</style>
      <div className="sf-resim">{isReady ? <img src={pic.url} alt={alt} /> : pic === 'hata' ? 'Resim hazırlanamadı.' : 'Hazırlanıyor'}</div>
      {isReady && (
        <div className="sf-dugme">
          {canShare && <button className="pn-gold" onClick={share}>Paylaş</button>}
          <button className={canShare ? 'sf-ikinci' : 'pn-gold'} onClick={save}>Resmi indir</button>
          {!canShare && <button className="sf-ikinci" onClick={copy}>Bağlantıyı kopyala</button>}
        </div>
      )}
    </div>
  );
}

// fleet: gemi seviyeleri, büyükten küçüğe
export default function ShareFleet(props) {
  const { topLevel } = props;
  return <SharePicture draw={() => drawFleet(props)} file={`ship-merge-seviye-${topLevel}.png`} alt={`${topLevel}. seviye filo resmi`} message={`Ship Merge'de ${topLevel}. seviyeye ulaştım. Beni geçebilir misin? https://${URL_TEXT}`} />;
}

export function ShareFinale(props) {
  if (props.isFleet) return <SharePicture draw={() => drawFinale(props)} file="ship-merge-500-filo.png" alt="Bütün filoyu 500. seviye yapma resmi" message={`Ship Merge'de bütün filomu 500. seviye yaptım. Beni geçebilir misin? https://${URL_TEXT}`} />;
  return <SharePicture draw={() => drawFinale(props)} file="ship-merge-yuzde-100.png" alt="Oyunu %100 bitirme resmi" message={`Ship Merge'ün %100'ünü bitirdim ve Okyanusun Efsanesi oldum. Sıra sende! https://${URL_TEXT}`} />;
}
