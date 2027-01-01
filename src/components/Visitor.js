import React, { useState } from 'react';
import Ico from './Ico';
import BoostLeft from './BoostLeft';
import { useHeld } from './Trash';
import { BOSSES, SCOUT_MAX, SCOUT_MIN, scoutOdds } from '../constants/pirates';

// Oyunu durdurmayan ziyaretçi kartı: Keşifçi Pablo, Kaptan Demirkanca ve limanların kaptanları (pirates.js). Üstte, yan düğmelerin arasında durur; cevap verilmezse kendiliğinden gider.
const CSS = `
.vs { position: absolute; top: 110px; left: 72px; right: 72px; z-index: 94; display: flex; justify-content: center; pointer-events: none; font: 600 13px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #fff }
.vs-kart { pointer-events: auto; width: 100%; max-width: 340px; box-sizing: border-box; padding: 9px 10px 11px; border-radius: 16px; background: linear-gradient(#1d4f94, #0c2650); box-shadow: 0 0 0 1.5px #ffd75e, 0 8px 22px rgba(0,0,0,.45); animation: vs-gel .4s cubic-bezier(.2,1.3,.5,1) }
.vs-korsan { background: linear-gradient(#7d2027, #2c0b12); box-shadow: 0 0 0 1.5px #ff8a70, 0 8px 22px rgba(0,0,0,.45) }
@keyframes vs-gel { from { transform: translateY(-16px) scale(.92); opacity: 0 } }
.vs-ust { display: flex; align-items: center; gap: 8px } .vs-ust p { flex: 1; min-width: 0; margin: 0 }
.vs-ust b { display: block; font-size: 14.5px; line-height: 1.2; font-weight: 800; color: #ffd75e }
.vs-alt { display: flex; gap: 8px; margin-top: 9px }
.vs button { flex: 1; min-width: 0; display: flex; align-items: center; justify-content: center; gap: 4px; min-height: 40px; padding: 0 8px; border: 0; border-radius: 12px; font: inherit; font-weight: 800; white-space: nowrap; color: #fff; background: rgba(255,255,255,.16); cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent }
.vs .vs-ver { background: linear-gradient(#ffd75e, #f7b521); color: #3b2300 } .vs .vs-ver:disabled { white-space: normal; line-height: 1.15; background: rgba(4,14,34,.5); color: #ffb4a8; cursor: default }
.vs-pay { margin-top: 8px; padding: 8px 10px 9px; border-radius: 13px; background: rgba(4,14,34,.42) } .vs-pay > p { margin: 7px 0 0; font-size: 11.5px; line-height: 1.3; text-align: center; color: #c3d4ec }
.vs-kac { display: flex; align-items: center; justify-content: center; gap: 5px } .vs-kac b { font-size: 24px; line-height: 1; font-weight: 900; color: #ffd75e; font-variant-numeric: tabular-nums } .vs-kac span { font-size: 13px }
.vs input { -webkit-appearance: none; appearance: none; display: block; width: 100%; height: 34px; margin: 0; background: none; cursor: pointer; touch-action: none }
.vs input::-webkit-slider-runnable-track { height: 10px; border-radius: 6px; background: linear-gradient(90deg, #ffd75e, #f7a521) 0 / var(--dolu) 100% no-repeat, rgba(255,255,255,.18) } .vs input::-moz-range-track { height: 10px; border-radius: 6px; background: linear-gradient(90deg, #ffd75e, #f7a521) 0 / var(--dolu) 100% no-repeat, rgba(255,255,255,.18) }
.vs input::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; margin-top: -8px; border-radius: 50%; border: 3px solid #fff; background: #1fae66; box-shadow: 0 2px 6px rgba(0,0,0,.45) } .vs input::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; border: 3px solid #fff; background: #1fae66 }
.vs-uc { display: flex; justify-content: space-between; margin-top: -5px; font-size: 11px; color: #a9bddb }
.vs-sans { display: flex; gap: 6px; margin-top: 5px } .vs-sans span { flex: 1; padding: 4px 2px; border-radius: 9px; text-align: center; font-size: 11.5px } .vs-sans b { display: block; font-size: 17px; line-height: 1.15; font-weight: 900 } .vs-sans .iyi { background: rgba(31,174,102,.28); color: #a6f7c8 } .vs-sans .kotu { background: rgba(220,66,52,.28); color: #ffc0b6 }
.vs-sure { margin-top: 7px; text-align: center; font-size: 11.5px; line-height: 1; color: #d5e1f2 }
@media (max-width: 359px) { .vs { font-size: 12px } .vs-ust { align-items: flex-start; gap: 5px } .vs-ust > :first-child { width: 40px !important; height: 40px !important } .vs button { padding: 0 4px } }
@media (prefers-reduced-motion: reduce) { .vs-kart { animation: none } }
`;
const NAME = { kaptan: 'Kaptan Demirkanca', tur: 'Elmas turu açıldı!', cark: 'Çark güncellendi!' };
const talk = ({ who, gems, laps, takes, no, stake }) => ({
  kasif: () => 'Korsanlarla savaşa gidiyorum kaptan! Bana elmas verir misin?',
  bol: () => `Korsanları yendim kaptan! Verdiğin ${stake} elmas ${gems} oldu, hepsi senin.`,
  az: () => `Korsanlar yendi beni kaptan. Verdiğin ${stake} elmastan ${gems} tanesini kurtarabildim.`,
  kaptan: () => `${gems} elmas haraç ver, yoksa Kaptan Diego'nun filosunu üstüne salarım!`,
  boss: () => `${BOSSES[no].tip} Yenersen ${gems} elmas senin. Yenilirsen bir gemin ve ${takes} elmasın gider!`,
  cark: () => 'Elit hazine çarkı ve 23 yeni hazine geldi. Çevirdikçe elit şansın artıyor, günün ilk çevirişi de ücretsiz!',
  tur: () => `Pistteki en yüksek gemin artık her ${laps} turda ${gems} elmas kazandırır.`,
}[who]());

// visitor: { who: 'kasif' | 'bol' | 'az' | 'kaptan' | 'boss' | 'tur' | 'cark' (çark güncellemesi haberi), gems, laps, no: kaptanın sırası, takes, stake: keşifçiye verilen }
// getLeft: cevap için kalan süre. map: Define Haritası'nın keşifçiye katkısı
export default function Visitor({ visitor, canPay, diamonds, map, getLeft, onGive, onRefuse }) {
  const { who, gems, no } = visitor;
  const isAsking = who === 'kasif' || who === 'kaptan', isScout = who === 'kasif', boss = who === 'boss' ? BOSSES[no] : null, isPirate = who === 'kaptan' || !!boss;
  const [stake, setStake] = useState(SCOUT_MIN);
  const most = Math.max(SCOUT_MIN, Math.min(SCOUT_MAX, Math.floor(diamonds / 5) * 5)), give = isScout ? Math.min(stake, most) : gems, [low, high] = scoutOdds(give, map);
  const isHeld = !!useHeld(); // gemi sürüklenirken kart çekilir, satma kutusu altında kalmasın
  return (
    <div className="vs" role="status" style={isHeld ? { visibility: 'hidden' } : undefined}>
      <style>{CSS}</style>
      <div className={`vs-kart${isPirate ? ' vs-korsan' : ''}`} key={who}>
        <div className="vs-ust"><Ico n={who === 'cark' ? 'elithazine' : who === 'tur' ? 'elmas' : boss ? boss.key : isPirate ? who : 'kasif'} s={who === 'tur' ? 48 : 58} /><p><b>{boss ? boss.name : NAME[who] || 'Keşifçi Pablo'}</b>{talk(visitor)}</p></div>
        {isScout && canPay && (
          <div className="vs-pay">
            <div className="vs-kac"><Ico n="elmas" s={22} /><b>{give}</b><span>elmas ver</span></div>
            <input type="range" min={SCOUT_MIN} max={SCOUT_MAX} step={5} value={give} aria-label="Verilecek elmas" style={{ '--dolu': `${((give - SCOUT_MIN) / (SCOUT_MAX - SCOUT_MIN)) * 100}%` }} onChange={(e) => setStake(Math.min(most, Number(e.target.value)))} />
            <div className="vs-uc"><span>{SCOUT_MIN}</span><span>{SCOUT_MAX}</span></div>
            <div className="vs-sans"><span className="iyi">Yenerse<b>~{high}</b></span><span className="kotu">Yenilirse<b>~{low}</b></span></div>
            <p>Şans yarı yarıya, pay verdiğin kadar büyük.</p>
          </div>
        )}
        <div className="vs-alt">
          {isAsking ? (
            <>
              <button className="vs-ver" disabled={!canPay} aria-label={`${give} elmas ver`} onClick={() => onGive(give)}>{canPay ? <>Ver {give}<Ico n="elmas" s={17} /></> : 'Elmasın yetmiyor'}</button>
              <button onClick={onRefuse}>Verme</button>
            </>
          ) : who === 'cark' ? (
            <>
              <button className="vs-ver" onClick={onGive}>Çarka git</button>
              <button onClick={onRefuse}>Sonra</button>
            </>
          ) : <button className="vs-ver" onClick={onRefuse}>{boss ? 'Savaş!' : who === 'tur' ? 'Anladım' : 'Teşekkürler'}</button>}
        </div>
        {getLeft && (isAsking || boss) && <div className="vs-sure">{boss ? 'Saldırmasına' : isScout ? 'Gitmesine' : 'Saldırmasına'} <BoostLeft get={getLeft} style={{ color: '#fff', fontSize: 11.5, fontWeight: '800', fontVariant: ['tabular-nums'] }} /></div>}
      </div>
    </div>
  );
}
