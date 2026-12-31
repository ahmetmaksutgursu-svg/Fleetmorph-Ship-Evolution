import React, { useEffect, useRef, useState } from 'react';
import Ico from './Ico';
import { play } from '../utils/sound';

// Gemi satma: ızgaradan bir gemi tutulunca pistin üstünde, oyun alanının dışında çöp kutusu belirir. Yanlışlıkla satılmasın diye kutu ancak gemi
// üstünde ARM_MS kadar durunca hazır olur; hazır kutuya bırakılan gemi satılır.
// Tutulan gemi doğrudan buraya bildirilir; oyun ekranı her parmak hareketinde yeniden çizilmez.
const listeners = new Set();
let held = null; // { level, gold, canSell }
const ARM_MS = 350;
let isOver = false;
let armed = null; // null: gemi üstünde değil, sayı: bekleme sayacı, true: hazır
let box = null;
const tell = () => listeners.forEach((f) => f(held));
const inside = (x, y) => { const r = box && box.getBoundingClientRect(); return !!r && x > r.left - 6 && x < r.right + 6 && y > r.top - 16 && y < r.bottom; };

const disarm = () => { if (armed !== null && armed !== true) clearTimeout(armed); armed = null; if (box) box.classList.remove('hazir'); };
// ship: { level, gold, canSell }, at: parmağın yeri; at null ise gemi bırakıldı
export const holdShip = (ship, at) => {
  if (!at) { if (held) { disarm(); held = null; isOver = false; tell(); } return; }
  if (!held) { held = ship; tell(); }
  const now = inside(at.x, at.y);
  if (now === isOver) return;
  isOver = now;
  if (box) box.classList.toggle('ustunde', now);
  disarm();
  if (now && held.canSell) armed = setTimeout(() => { armed = true; if (box) box.classList.add('hazir'); play('tick'); }, ARM_MS);
};
// Bırakılan gemi için: 'hazir' satılır, 'erken' kutu daha hazır değildi, 'olmaz' satılamayan gemi, null kutunun dışında
export const trashAt = (x, y) => (!held || !inside(x, y) ? null : !held.canSell ? 'olmaz' : armed === true ? 'hazir' : 'erken');

export const useHeld = () => {
  const [ship, setShip] = useState(held);
  useEffect(() => { listeners.add(setShip); return () => { listeners.delete(setShip); }; }, []);
  return ship;
};

const CSS = `
.cop, .cop-geri { position: absolute; left: 90px; top: -20px; width: 160px; height: 48px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 7px; border-radius: 16px; font: 800 13px/1.15 system-ui, sans-serif; color: #fff }
.cop { z-index: 4; pointer-events: none; background: rgba(74,16,22,.86); box-shadow: inset 0 0 0 1.5px rgba(255,150,136,.75); transition: transform .12s ease-out; animation: cop-gel .16s ease-out .13s both } .cop b { display: flex; align-items: center; gap: 3px; font-size: 14px; color: #ffd75e }
.cop { overflow: hidden } .cop > * { position: relative } .cop::before { content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: #c2362c; transform: scaleX(0); transform-origin: left; transition: transform .12s } .cop.ustunde::before { transform: none; transition: transform .35s linear } .cop.olmaz::before { display: none }
.cop.hazir { box-shadow: inset 0 0 0 2px #ffe0da; transform: scale(1.12) }
.cop.olmaz { visibility: hidden; background: rgba(4,18,43,.8); box-shadow: inset 0 0 0 1px rgba(169,189,219,.5); font-size: 11px; color: #c3d4ec } .cop.olmaz.ustunde { visibility: visible; transform: none }
.cop-geri { z-index: 7; padding: 0 5px 0 11px; justify-content: space-between; background: rgba(4,18,43,.88); box-shadow: inset 0 0 0 1px rgba(133,190,240,.4); font-size: 12px; animation: cop-gel .18s ease-out } .cop-geri b { display: flex; align-items: center; gap: 3px; margin-top: 2px; font-size: 13px; color: #ffd75e }
.cop-geri button { min-width: 62px; height: 36px; padding: 0 8px; border: 0; border-radius: 12px; background: linear-gradient(#2f7fb8, #1b4f86); color: #fff; font: 800 12.5px/1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent }
@keyframes cop-gel { from { opacity: 0 } }
`;

export default function Trash({ format }) {
  const ship = useHeld();
  const el = useRef(null);
  useEffect(() => { box = el.current; return () => { box = null; }; }, [ship]);
  return (
    <>
      <style>{CSS}</style>
      {ship && (
        <div ref={el} className={`cop${ship.canSell ? '' : ' olmaz'}`}>
          {ship.canSell ? <><Ico n="cop" s={34} /><span>Sat<b><Ico n="altin" s={14} />+{format(ship.gold)}</b></span></> : <span>En büyük gemin satılmaz</span>}
        </div>
      )}
    </>
  );
}

// Aynı yerdeki düğme, çöp kutusu görünürken gizlenir
export const HideOnHold = ({ children }) => (useHeld() ? null : children);

// Satıştan sonra birkaç saniye: yanlışlıkla satılan gemi geri alınabilir
const UNDO_MS = 8000;
export function Undo({ sold, format, onUndo, onDone }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => { const t = setTimeout(() => done.current(), UNDO_MS); return () => clearTimeout(t); }, []);
  return (
    <div className="cop-geri" role="status">
      <span>Seviye {sold.ship.level} satıldı<b><Ico n="altin" s={13} />+{format(sold.gold)}</b></span>
      <button onClick={onUndo}>Geri al</button>
    </div>
  );
}
