import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Asset } from 'expo-asset';
import { isSoundOpen, playIntro } from '../utils/sound';

// Oyunun giriş ekranı: çubuk, oyunun ilk ekranında görünecek resimler indikçe dolar; dolunca oyun kendiliğinden açılır. Bekletmek için değil, resimlerin
// gözün önünde tek tek gelmemesi içindir: en az MIN_MS sürer (müzik ve sahne görünsün), en çok MAX_MS; inmeyen resim oyunu durdurmaz.
// public/index.html'deki #acilis aynı yerleşimdedir ve çubuğu oradan devralınır: arada ekran değişmiş gibi görünmez.
const MIN_MS = 3200;
const MAX_MS = 9000;
const FADE_MS = 650;
const TIPS = [
  'Aynı seviyedeki iki gemiyi üst üste bırak, bir üst gemi çıksın.',
  'Gemilerini piste çıkar: her turda altın kazandırırlar.',
  'Korsan gelince gemisine hızlı hızlı dokun, ganimet senin olsun.',
  'Kalkan kalkıkken vurma, inince yüklen!',
  'Keşifçi Pablo\'ya çok veren çok kazanır ya da çok kaybeder.',
  'On gemin de limanın son seviyesine gelince yeni liman açılır.',
  'Binaları yükselt: etkileri her limanda sürer.',
  'Günlük ödülünü almayı unutma, her gün büyür.',
];
const early = typeof document !== 'undefined' && document.querySelector('#acilis .ac-dolu');
const FROM = early ? Math.min(0.6, Math.max(0, early.getBoundingClientRect().width / (early.parentElement.offsetWidth || 1))) : 0;

const CSS = `
.gr { position: fixed; inset: 0; z-index: 100010; overflow: hidden; background: radial-gradient(120% 90% at 50% 30%, #1766a8, #0b356b 52%, #04122b); color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; text-align: center; user-select: none; -webkit-user-select: none; transition: opacity ${FADE_MS}ms ease-in, transform ${FADE_MS}ms ease-in }
.gr.bitti { opacity: 0; transform: scale(1.08); pointer-events: none }
.gr-deniz { position: absolute; inset: 0; background: center / cover; opacity: 0; transition: opacity .8s } .gr-deniz.var { opacity: .62 }
.gr-golge { position: absolute; inset: 0; background: linear-gradient(rgba(4,18,43,.72), rgba(4,18,43,.08) 38%, rgba(4,18,43,.08) 58%, rgba(4,18,43,.88)) }
.gr-orta { position: absolute; left: 0; right: 0; top: 34%; bottom: 30%; display: flex; align-items: center; justify-content: center }
.gr-isin { position: absolute; width: 460px; height: 460px; border-radius: 50%; background: repeating-conic-gradient(rgba(255,226,140,.24) 0 9deg, transparent 9deg 24deg); -webkit-mask: radial-gradient(#000 12%, transparent 66%); mask: radial-gradient(#000 12%, transparent 66%); animation: gr-don 40s linear infinite } @keyframes gr-don { to { transform: rotate(360deg) } }
.gr-gemi { position: absolute; width: min(44vw, 30vh, 210px); aspect-ratio: 1; object-fit: contain; filter: drop-shadow(0 14px 12px rgba(0,12,34,.45)); animation: gr-gel 1s cubic-bezier(.2,1.2,.4,1) both, gr-sal 2.6s 1s ease-in-out infinite alternate } @keyframes gr-gel { from { opacity: 0; transform: translateY(60px) scale(.5) } } @keyframes gr-sal { from { transform: translateY(5px) rotate(-3deg) } to { transform: translateY(-7px) rotate(3deg) } }
.gr-yan { width: min(23vw, 16vh, 108px); animation-delay: .25s, 1.25s } .gr-yan.sol { left: calc(50% - min(44vw, 230px)); top: 46% } .gr-yan.sag { right: calc(50% - min(44vw, 230px)); top: 46%; animation-delay: .4s, 1.6s }
.ac-dolu.gr-dolu { animation: none; transition: none } .gr-bas { position: absolute; top: -46px; width: 46px; height: 46px; margin-left: -23px; object-fit: contain; animation: gr-sal 1.1s ease-in-out infinite alternate }
.gr-ses { position: absolute; left: 50%; bottom: max(14px, env(safe-area-inset-bottom)); transform: translateX(-50%); padding: 9px 18px; border-radius: 99px; background: linear-gradient(#ffd75e, #f7b521); color: #3b2300; font-size: 14px; font-weight: 800; white-space: nowrap; box-shadow: 0 4px 14px rgba(0,8,26,.45); animation: gr-goz .8s ease-in-out infinite alternate } @keyframes gr-goz { to { transform: translateX(-50%) scale(1.06) } }
@media (max-height: 520px) { .gr-orta { top: 40%; bottom: 36% } .gr-yan { display: none } }
@media (prefers-reduced-motion: reduce) { .gr-isin, .gr-gemi, .gr-bas { animation: none } }
`;

// images: önden inecek resimler (require), sea: oyunun açılacağı deniz, ships: [ortadaki gemi, soldaki, sağdaki]. onReady: oyun altta kurulsun, onDone: giriş kalktı
export default function Intro({ images, sea, ships, onReady, onDone }) {
  const [percent, setPercent] = useState(Math.floor(FROM * 100));
  const [isSeaOn, setIsSeaOn] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const [seaUri] = useState(() => Asset.fromModule(sea).uri), [shipUris] = useState(() => ships.map((s) => Asset.fromModule(s).uri));
  const fill = useRef(null), head = useRef(null), end = useRef({});
  end.current = { onReady, onDone };
  useEffect(() => {
    const isQuick = window.matchMedia('(prefers-reduced-motion: reduce)').matches, min = isQuick ? 900 : MIN_MS, start = performance.now();
    const uris = [...new Set([seaUri, ...shipUris, ...images.map((m) => Asset.fromModule(m).uri)])], timers = [];
    let loaded = 0, now = FROM, raf = 0;
    uris.forEach((uri) => { const img = new window.Image(); img.onload = img.onerror = () => { loaded += 1; if (uri === seaUri) setIsSeaOn(true); }; img.src = uri; });
    playIntro();
    timers.push(setTimeout(() => setNeedsTap(!isSoundOpen()), 500));
    const onTap = () => setNeedsTap(false);
    document.addEventListener('pointerdown', onTap);
    const step = () => {
      const t = performance.now() - start, share = t >= MAX_MS ? 1 : Math.min(t / min, loaded / uris.length);
      const goal = FROM + (1 - FROM) * share;
      now = goal >= 1 && goal - now < 0.012 ? 1 : now + Math.max(0, goal - now) * 0.14;
      if (fill.current) { fill.current.style.width = `${now * 100}%`; head.current.style.left = `${now * 100}%`; }
      setPercent(Math.floor(now * 100));
      if (now < 1) { raf = requestAnimationFrame(step); return; }
      // Oyun, giriş kalkmadan altta kurulur: kurulurken takılan kareler görünmez
      timers.push(setTimeout(() => end.current.onReady(), 180), setTimeout(() => setIsLeaving(true), 700), setTimeout(() => end.current.onDone(), 700 + FADE_MS));
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); document.removeEventListener('pointerdown', onTap); };
  }, []);
  return createPortal(
    <div className={`gr${isLeaving ? ' bitti' : ''}`} role="progressbar" aria-label="Oyun yükleniyor" aria-valuenow={percent}>
      <style>{CSS}</style>
      <div className={`gr-deniz${isSeaOn ? ' var' : ''}`} style={{ backgroundImage: `url(${seaUri})` }} />
      <div className="gr-golge" />
      <div className="gr-orta">
        <div className="gr-isin" />
        {shipUris[1] && <img className="gr-gemi gr-yan sol" src={shipUris[1]} alt="" />}
        {shipUris[2] && <img className="gr-gemi gr-yan sag" src={shipUris[2]} alt="" />}
        <img className="gr-gemi" src={shipUris[0]} alt="" />
      </div>
      <div className="ac-ust"><img src="/favicon.png" width="112" height="112" alt="" /><h1>Ship Merge</h1></div>
      <div className="ac-alt">
        <div className="ac-cubuk"><div ref={fill} className="ac-dolu gr-dolu" style={{ width: `${FROM * 100}%` }} /><img ref={head} className="gr-bas" src={shipUris[0]} alt="" style={{ left: `${FROM * 100}%` }} /></div>
        <strong>{percent >= 100 ? 'Yelkenler fora!' : `%${percent}`}</strong>
        <p>{tip}</p>
      </div>
      {needsTap && !isLeaving && <div className="gr-ses">Müzik için ekrana dokun</div>}
    </div>,
    document.body,
  );
}
