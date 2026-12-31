import React, { useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import Ico, { ICONS } from './Ico';
import BoostLeft from './BoostLeft';
import { BOMB_FUSE, BOSSES, RAIDERS, canHit, isOver } from '../constants/pirates';

// Korsan gemileri: dokundukça canları azalır. Tek gemilik baskın ızgaranın üstündeki boşluğa girer (altı kısa ekranda alt çubuğun arkasında kalır);
// filo ızgara ile pist arasındaki iki koridora dizilir, bombalar ızgaradaki gemilerin üstüne düşer. Kurallar pirates.js'tedir. Konumlar 340x540'lık oyun alanına göredir.
const CSS = `
.rd { position: absolute; width: 0; height: 0; z-index: 60 }
.rd-gir { position: absolute; animation: rd-gir 1.1s cubic-bezier(.2,.7,.3,1) both }
@keyframes rd-gir { from { transform: translateX(calc(var(--yon) * -260px)); opacity: 0 } }
.rd-salla { position: absolute; left: -38px; top: -40px; width: 76px; height: 76px; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; animation: rd-salla 2.6s ease-in-out infinite alternate }
@keyframes rd-salla { from { transform: translateX(calc(var(--sal) * -1)) rotate(-3deg) } to { transform: translateX(var(--sal)) rotate(3deg) } }
.rd-can { position: absolute; left: 13px; right: 13px; bottom: 0; height: 7px; border-radius: 4px; background: #2a0b0b; box-shadow: 0 0 0 1.5px rgba(255,255,255,.75); overflow: hidden }
.rd-can i { display: block; height: 100%; background: linear-gradient(#ff7a5c, #e0362e); transition: width .12s }
.rd-kay { position: absolute; transition: transform .9s cubic-bezier(.5,0,.3,1) }
.rd-kalkan { position: absolute; left: -7px; top: -9px; width: 90px; height: 90px; border-radius: 50%; pointer-events: none; opacity: 0; transform: scale(.7); transition: opacity .18s, transform .25s; background: radial-gradient(circle, rgba(255,214,90,.10) 45%, rgba(255,196,60,.55) 68%, rgba(255,240,180,.95) 71%, rgba(255,196,60,0) 74%) }
.rd-kalkan.var { opacity: 1; transform: none }
.rd-dev .rd-can { left: 2px; right: 2px; height: 9px } .rd-dev .rd-can.korunur i { background: linear-gradient(#ffe48a, #e2a21c) }
.rd-ad { position: absolute; left: -40px; right: -40px; top: 43px; display: flex; justify-content: center; pointer-events: none } .rd-ad span { display: flex; align-items: center; gap: 6px; padding: 2px 8px; border-radius: 8px; white-space: nowrap; background: rgba(44,6,12,.86); box-shadow: 0 0 0 1px rgba(255,190,90,.65); font: 800 11px/1.45 system-ui, sans-serif; color: #ffe6b8 }
.rd-adi { left: -90px; right: -90px } .rd-zor .rd-can { height: 9px } .rd-zirhli .rd-can i { background: linear-gradient(#c9dcf0, #6f8fb4) } .rd-lider .rd-can i { background: linear-gradient(#ffe48a, #e2a21c) }
.rd-lider .rd-ad span { background: rgba(6,32,40,.88); box-shadow: 0 0 0 1px rgba(63,240,220,.7); color: #d4fff8; font-size: 13px }
.rd-gemi { transition: opacity .3s } .rd-sisli .rd-gemi { opacity: .13 }
.rd-sis { position: absolute; top: -6px; right: -14px; bottom: 4px; left: -14px; pointer-events: none; opacity: .35; transition: opacity .3s } .rd-sisli .rd-sis { opacity: 1 }
.rd-sis i { position: absolute; width: 62px; height: 40px; border-radius: 50%; background: radial-gradient(rgba(226,236,250,.85), rgba(200,214,236,.35) 55%, transparent 72%); animation: rd-sis 2.4s ease-in-out infinite alternate } .rd-sis i:nth-child(1) { left: 0; top: 30px } .rd-sis i:nth-child(2) { right: 0; top: 34px; animation-delay: -1s } .rd-sis i:nth-child(3) { left: 22px; top: 10px; animation-delay: -1.7s }
@keyframes rd-sis { from { transform: translateX(-6px) } to { transform: translateX(8px) scale(1.12) } }
.rd-bomba { position: absolute; width: 64px; height: 64px; margin: -32px 0 0 -32px; z-index: 61; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; transform: scale(var(--boy)); animation: rd-at .5s cubic-bezier(.3,.1,.5,1) both }
@keyframes rd-at { from { transform: translate(var(--gx), var(--gy)) scale(.4) rotate(-260deg) } 55% { transform: translate(calc(var(--gx) * .4), calc(var(--gy) * .4 - 46px)) scale(calc(var(--boy) * 1.15)) rotate(-90deg) } to { transform: scale(var(--boy)) } }
.rd-bomba svg { position: absolute; top: 0; right: 0; bottom: 0; left: 0; transform: rotate(-90deg) } .rd-bomba circle { fill: rgba(28,6,8,.72); stroke: rgba(255,255,255,.22); stroke-width: 6 } .rd-bomba .rd-fitil { fill: none; stroke: #ff6a3d; stroke-linecap: round; stroke-dasharray: 100; animation: rd-fitil linear both }
@keyframes rd-fitil { from { stroke: #ffd75e; stroke-dashoffset: 0 } to { stroke: #ff2e1f; stroke-dashoffset: 100 } }
.rd-dur .rd-fitil { animation-play-state: paused }
.rd-boom, .rd-duman { position: absolute; width: 0; height: 0; z-index: 62; pointer-events: none } .rd-boom i, .rd-duman i { position: absolute; width: 90px; height: 90px; margin: -45px 0 0 -45px; border-radius: 50% }
.rd-boom i { background: radial-gradient(#fff6cc, #ff9a2e 38%, rgba(224,40,20,.75) 58%, transparent 72%); animation: rd-patla .6s ease-out both } .rd-boom i:nth-child(2) { background: none; box-shadow: inset 0 0 0 5px #ffd75e; animation-delay: .06s } .rd-boom i:nth-child(3) { width: 50px; height: 50px; margin: -40px 0 0 -14px; animation-delay: .13s }
.rd-duman i { width: 44px; height: 44px; margin: -22px 0 0 -22px; background: radial-gradient(rgba(235,242,252,.9), transparent 70%); animation: rd-duman .7s ease-out both } .rd-duman i:nth-child(2) { margin-left: -36px } .rd-duman i:nth-child(3) { margin-left: -8px; animation-delay: .08s }
@keyframes rd-duman { to { transform: translateY(-34px) scale(1.5); opacity: 0 } }
.rd-batti { animation: rd-batti .9s ease-in forwards }
@keyframes rd-batti { 25% { transform: rotate(-12deg) } to { transform: translateY(46px) rotate(38deg) scale(.6); opacity: 0 } }
.rd-kacti { animation: rd-kacti 1.1s ease-in forwards }
@keyframes rd-kacti { to { transform: translateX(calc(var(--yon) * -260px)); opacity: 0 } }
.rd-ganimet { position: absolute; left: -90px; top: -34px; width: 180px; display: flex; align-items: center; justify-content: center; gap: 4px; pointer-events: none; font: 800 21px/1 system-ui, sans-serif; color: #ffe08a; text-shadow: 0 2px 4px #04122b, 0 0 2px #04122b; animation: rd-ganimet 1.1s ease-out forwards }
@keyframes rd-ganimet { from { transform: scale(.6) } 20% { transform: none; opacity: 1 } to { transform: translateY(-34px); opacity: 0 } }
.rd-batan { position: absolute; width: 60px; height: 60px; margin: -30px 0 0 -30px; z-index: 59; pointer-events: none } .rd-batan img { width: 100%; height: 100%; object-fit: contain; animation: rd-batti 1.3s ease-in forwards }
.rd-batan::before { content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; border-radius: 50%; background: radial-gradient(#fff3c0, #ff7a2e 45%, transparent 70%); animation: rd-patla .5s ease-out both }
@keyframes rd-patla { from { transform: scale(.3) } to { transform: scale(1.7); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .rd-gir, .rd-salla, .rd-sis i, .rd-bomba { animation: none } }
`;
const SLOTS = [[84, 165], [256, 270], [84, 375], [256, 165], [84, 270], [256, 375]]; // filonun yerleri: sol ve sağ koridor. Kaptanın eskortları 0. ve 3. yerdedir
const SHIFT = [0, -62, 62]; // yer değiştiren gemi bu noktalar arasında kayar
const cellAt = (i) => [135 + (i % 2) * 70, 130 + Math.floor(i / 2) * 70]; // ızgaradaki gözün ortası

// Temanın kendi korsan gemisi yoksa klasik olanı
const art = (name, skin) => (ICONS[`${name}_${skin}`] ? `${name}_${skin}` : name);
// Saldırı gemileri önceden insin: savaş boş kalkanla başlamasın
export const warmRaid = (skin) => ['korsan', 'kaptangemi', 'lidergemi'].map((n) => art(n, skin)).concat('barut', 'kalkan').forEach((n) => { new window.Image().src = Asset.fromModule(ICONS[n]).uri; });
const HUES = [0, 75, 205, 160, 290]; // kaptanların gemisi aynı çizimin başka rengidir
const MARK = { akinci: 'roket', bombaci: 'barut', hayalet: 'fener', zirhli: 'kalkan' }; // korsan türünün işareti
const NAME = { lider: 'Kaptan Diego', zirhli: 'Zırhlı korsan gemisi', eskort: 'Eskort gemisi' };

// boss: BOSSES'teki kaptan ya da null, type: baskındaki korsanın türü (RAIDERS) ya da null
const Ship = ({ ship, place, boss, type, hue, skin, getLeft, onHit }) => {
  const el = useRef(null);
  const isBlocked = !canHit(ship);
  const hit = (e) => {
    if (ship.end || (e.pointerType === 'mouse' && e.button !== 0)) return;
    el.current.animate(isBlocked ? [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }]
      : [{ filter: 'brightness(2.6)', transform: 'scale(.86) rotate(7deg)' }, { filter: 'none', transform: 'none' }], { duration: 170, easing: 'ease-out' });
    onHit();
  };
  const name = boss ? boss.name : type ? type.name : NAME[ship.kind] || 'Korsan gemisi', mark = type ? MARK[type.key] : ship.kind === 'zirhli' ? 'kalkan' : null;
  const cls = boss ? 'rd rd-dev' : ship.kind === 'lider' || ship.kind === 'zirhli' ? `rd rd-zor rd-${ship.kind}` : 'rd';
  return (
    <div className={cls} style={{ left: place.x, top: place.y, transform: `scale(${place.size})`, '--yon': place.dir, '--sal': `${place.sway}px` }}>
      <div className="rd-kay" style={ship.moves.length ? { transform: `translateX(${SHIFT[ship.spot]}px)`, ...(ship.moves.includes('kacis') && { transitionDuration: '.55s' }) } : undefined}>
      <div className="rd-gir" style={{ animationDelay: `${place.delay}ms` }}>
        <div className={ship.end ? `rd-${ship.end}` : ''}>
          <div className={`rd-salla${ship.isHidden && !ship.end ? ' rd-sisli' : ''}`} role="button" aria-label={`${name}, canı ${Math.ceil(ship.hp)}. ${isBlocked && !ship.end ? 'Şu an vurulamaz' : 'Vurmak için dokun'}`} onPointerDown={hit} style={ship.end ? { pointerEvents: 'none' } : undefined}>
            <div ref={el}><div className="rd-gemi" style={hue ? { filter: `hue-rotate(${hue}deg)` } : undefined}><Ico n={art(boss ? 'kaptangemi' : ship.kind === 'lider' ? 'lidergemi' : 'korsan', skin)} s={70} style={{ marginLeft: 3 }} /></div></div>
            {ship.moves.includes('sis') && <div className="rd-sis"><i /><i /><i /></div>}
            {ship.moves.includes('kalkan') && <div className={`rd-kalkan${ship.isGuarded && !ship.end ? ' var' : ''}`} />}
            {mark && !ship.end && <Ico n={mark} s={25} style={{ position: 'absolute', left: -5, bottom: -9, zIndex: 1 }} />}
            {!ship.end && <div className={`rd-can${ship.isGuarded ? ' korunur' : ''}`}><i style={{ width: `${(ship.hp / ship.max) * 100}%` }} /></div>}
          </div>
          {type && type.moves.length > 0 && !ship.end && <div className="rd-ad"><span>{type.name}</span></div>}
        </div>
        {ship.kind === 'lider' && !ship.end && <div className="rd-ad"><span>Kaptan Diego</span></div>}
        {ship.loot && <div className="rd-ganimet">{ship.loot.image ? <img src={Asset.fromModule(ship.loot.image).uri} alt="" width="30" height="30" style={{ objectFit: 'contain' }} /> : <Ico n={ship.loot.icon} s={24} />}{ship.loot.text}</div>}
      </div>
      </div>
      {boss && !ship.end && <div className="rd-ad rd-adi"><span><Ico n={boss.key} s={17} />{boss.name}<BoostLeft get={getLeft} style={{ color: '#ff9f8a', fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] }} /></span></div>}
    </div>
  );
};

// Gemilerin üstüne düşen bomba: halkası biten patlar, dokunulan söner
const Bomb = ({ bomb, size, onTap }) => {
  const [x, y] = cellAt(bomb.cell);
  return (
    <div className="rd-bomba" role="button" aria-label="Bombayı söndür" style={{ left: x, top: y, '--gx': `${170 - x}px`, '--gy': `${64 - y}px`, '--boy': size }} onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) onTap(); }}>
      <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" /><circle className="rd-fitil" cx="32" cy="32" r="27" pathLength="100" style={{ animationDuration: `${BOMB_FUSE}ms` }} /></svg>
      <Ico n="barut" s={34} style={{ position: 'absolute', left: 15, top: 15 }} />
    </div>
  );
};

// raid: pirates.js makeRaid'in ürettiği saldırı. scale: oyun alanının ekrandaki ölçeği; küçük ekranda korsan parmakla vurulabilecek boyda kalır.
// isPaused: oyun saati duruyor, bombaların halkası da durur. onHit(gemi sırası), onBomb(bomba no), onGone: hepsi battı ya da kaçtı
export default function Raid({ raid, skin, scale, isPaused, getLeft, onHit, onBomb, onGone }) {
  const big = Math.min(1.5, Math.max(1, 1 / scale)); // tablette büyüyen alanda korsan da büyür
  const gone = useRef(onGone);
  gone.current = onGone;
  const over = isOver(raid);
  useEffect(() => {
    if (!over) return undefined;
    const timer = setTimeout(() => gone.current(), 1100);
    return () => clearTimeout(timer);
  }, [over]);
  // Listeden çıkan bomba ya söndürülmüştür (duman) ya patlamıştır
  const [puffs, setPuffs] = useState([]);
  const old = useRef([]);
  useEffect(() => {
    const lost = old.current.filter((b) => !raid.bombs.some((x) => x.id === b.id)).map((b) => ({ id: b.id, cell: b.cell, isBoom: !over && raid.t >= b.at + BOMB_FUSE }));
    old.current = raid.bombs;
    if (!lost.length) return;
    setPuffs((list) => [...list, ...lost]);
    setTimeout(() => setPuffs((list) => list.filter((p) => !lost.some((l) => l.id === p.id))), 800);
  }, [raid.bombs]);
  const isBoss = raid.what === 'kaptan', isFleet = raid.what === 'filo', boss = isBoss ? BOSSES[raid.no] : null, type = raid.what === 'baskin' ? RAIDERS[raid.no] : null;
  const placeOf = (ship, i) => {
    if (isFleet || ship.kind === 'eskort') { const [x, y] = SLOTS[isFleet ? i : (i - 1) % 2 ? 3 : 0]; return { x, y, size: Math.min(1.4, big) * (ship.kind === 'lider' ? 0.84 : ship.kind === 'zirhli' ? 0.74 : 0.68), dir: x < 170 ? 1 : -1, sway: 7, delay: isFleet ? i * 180 : 0 }; }
    return { x: 170, y: 104 - 40 * big, size: big * (isBoss ? 1.18 : 1), dir: 1, sway: ship.moves.length ? 9 : 20, delay: 0 };
  };
  return (
    <div className={isPaused ? 'rd-dur' : undefined}>
      <style>{CSS}</style>
      {raid.ships.map((ship, i) => (
        <Ship key={i && isBoss ? `${raid.wave}-${i}` : i} ship={ship} boss={i ? null : boss} type={type} hue={isBoss && !i ? HUES[raid.no] : 0} skin={skin} getLeft={getLeft} onHit={() => onHit(i)} place={placeOf(ship, i)} />
      ))}
      {raid.bombs.map((b) => <Bomb key={b.id} bomb={b} size={Math.min(1.35, big)} onTap={() => onBomb(b.id)} />)}
      {puffs.map((p) => { const [x, y] = cellAt(p.cell); return <div key={p.id} className={p.isBoom ? 'rd-boom' : 'rd-duman'} style={{ left: x, top: y }}><i /><i /><i /></div>; })}
    </div>
  );
}

// Korsanların batırdığı oyuncu gemisi: ızgaradaki yerinde patlar ve suya gömülür
export function Sunk({ index, image, onDone }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => { const timer = setTimeout(() => done.current(), 1300); return () => clearTimeout(timer); }, []);
  return (
    <div className="rd-batan" style={{ left: 135 + (index % 2) * 70, top: 130 + Math.floor(index / 2) * 70 }}>
      <style>{CSS}</style>
      <img src={Asset.fromModule(image).uri} alt="" />
    </div>
  );
}
