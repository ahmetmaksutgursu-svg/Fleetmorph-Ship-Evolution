import React, { memo, useLayoutEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import Ico from './Ico';

// Market listesi. 400-500 satırın hepsi birden çizilince telefonda pencere saniyeler sonra açılıyordu; yalnızca ekranda görünen satırlar çizilir.
// Satırların yeri hesapla bulunduğu için boyları sabittir.
const ROW = 87; // satır ve altındaki boşluk
const EXTRA = 4; // ekranın üstünde ve altında hazır bekleyen satır
const AHEAD = 8; // görünen kilitli gemi sayısı; gerisinin resmi boşuna indirilmez

const CSS = `
.mr { position: relative }
.mr-satir { position: absolute; left: 0; right: 0; height: 78px; display: flex; align-items: center; padding: 0 11px; border-radius: 16px; background: rgba(255,255,255,.05); box-shadow: inset 0 0 0 1px rgba(133,190,240,.16) }
.mr-kutu { flex: none; width: 54px; height: 54px; margin-right: 12px; border-radius: 13px; background: rgba(4,14,34,.5) } .mr-kutu img { display: block; width: 46px; height: 46px; margin: 4px; object-fit: contain }
.mr-bilgi { flex: 1; min-width: 0 } .mr-bilgi b { display: block; font-size: 15px; font-weight: 700; color: #fff } .mr-bilgi span { display: flex; align-items: center; margin-top: 2px; font-size: 12.5px; color: #a9bddb }
.mr-kilit { background: rgba(4,14,34,.4) } .mr-kilit .mr-kutu { opacity: .45 } .mr-kilit img { filter: brightness(0) invert(.33) } .mr-kilit b { color: #a9bddb }
.mr-bilgi span > *, .mr-al span > * { flex: none; margin: 0 4px } .mr-al span { display: flex; align-items: center; justify-content: center } .mr-al span > * { margin-left: 0 }
.pn .mr-al { flex: none; min-width: 92px; margin-left: 10px; padding: 9px 12px; border-radius: 13px; background: #fbc63a; box-shadow: inset 0 -3px 0 #a96f08; color: #3b2300; font-size: 15px; font-weight: 800 }
.pn .mr-al:active { transform: translateY(1px) } .pn .mr-al:disabled { background: rgba(4,14,34,.55); box-shadow: none; color: #ffb4a8; cursor: default }
@media (max-width: 380px) { .mr-satir { padding: 0 8px } .mr-kutu { width: 46px; height: 46px; margin-right: 8px } .mr-kutu img { width: 40px; height: 40px; margin: 3px } .mr-bilgi span { font-size: 11.5px } .mr-bilgi span > * { margin: 0 2px } .pn .mr-al { min-width: 80px; margin-left: 6px; padding: 9px; font-size: 14px } }
.mr-not { padding: 12px 0; text-align: center; font-size: 12.5px; color: #a9bddb }
`;

// Altın her saniye değişir; satır yalnızca fiyatı, parası yetip yetmediği ya da kilidi değişince yeniden çizilir
const Row = memo(({ level, image, isOpen, price, rate, canAfford, onBuy }) => (
  <div className={`mr-satir${isOpen ? '' : ' mr-kilit'}`} style={{ top: (level - 1) * ROW }}>
    <div className="mr-kutu"><img src={Asset.fromModule(image).uri} alt="" decoding="async" draggable={false} /></div>
    <div className="mr-bilgi"><b>Seviye {level}</b><span>{isOpen ? <>Saniyede<Ico n="altin" s={14} />{rate}</> : `Önce Seviye ${level} gemiye ulaş`}</span></div>
    {isOpen && <button type="button" className="mr-al" aria-label={`Seviye ${level} gemi al`} disabled={!canAfford} onClick={() => onBuy(level)}>{price ? <span><Ico n="altin" s={17} />{price}</span> : 'Hediye'}</button>}
  </div>
));

// cap: bulunulan limanın son seviyesi, note: listenin altındaki yazı
export default function Market({ images, maxLevel, cap, coins, costOf, rateOf, format, note, onBuy }) {
  const box = useRef(null), count = Math.min(cap, maxLevel + AHEAD);
  const [view, setView] = useState(() => [maxLevel - 8, maxLevel + AHEAD]);
  const buy = useRef(onBuy);
  buy.current = onBuy;
  const [onRow] = useState(() => (level) => buy.current(level));

  // Açılınca listenin başı değil, oyuncunun en yüksek gemisi görünür
  useLayoutEffect(() => {
    const pane = box.current.closest('.pn-body');
    const look = () => {
      const top = pane.scrollTop - box.current.offsetTop + pane.offsetTop, from = Math.floor(top / ROW) + 1 - EXTRA, to = Math.ceil((top + pane.clientHeight) / ROW) + EXTRA;
      setView((v) => (v[0] === from && v[1] === to ? v : [from, to]));
    };
    pane.scrollTop = (maxLevel - 0.5) * ROW - pane.clientHeight / 2;
    look();
    pane.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => { pane.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, []);

  const rows = [];
  for (let level = Math.max(1, view[0]); level <= Math.min(count, view[1]); level++) {
    const cost = costOf(level), rate = rateOf(level);
    rows.push(<Row key={level} level={level} image={images[level]} isOpen={level <= maxLevel} price={cost ? format(cost) : ''} rate={rate < 100 ? rate.toFixed(1) : format(rate)} canAfford={coins >= cost} onBuy={onRow} />);
  }
  return (
    <>
      <style>{CSS}</style>
      <div ref={box} className="mr" style={{ height: count * ROW }}>{rows}</div>
      <div className="mr-not">{note}</div>
    </>
  );
}
