import React, { useEffect, useState } from 'react';
import Ico from './Ico';
import { GoogleButton } from './AuthScreen';
import { toast } from './Toast';
import { TITLE_COLOR, titleBy } from '../constants/titles';
import { STAR_CAP, starInk } from '../constants/rebirth';
import { MAX_LEVEL } from '../constants/economy';
import { REBIRTH_CSS } from './Rebirth';
import StarName from './StarName';
import { FIRST_PRIZE_WEEK, MERGE_POINTS, MIN_POINTS, POINTS, PRIZES } from '../constants/race';
import { shownNow } from '../utils/time';
import { PRIVACY } from '../constants/privacy';
import { heldCredential } from '../utils/api';
import { deleteRanking, fetchLegends, joinRanking } from '../utils/ranking';

const CSS = `${REBIRTH_CSS}
.lb-me { padding: 16px; border-radius: 18px; background: linear-gradient(135deg, #1c5a86, #17396b 60%, #1a2f63); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 0 0 1px rgba(127,227,255,.25); text-align: center }
.lb-me p { margin: 4px 0 0; font-size: 13px; color: #c3d4ec } .lb-me b { color: #fff } .lb-me .pn-gold { margin-top: 12px }
.lb-stat { display: flex; align-items: center; gap: 14px; text-align: left } .lb-rank { flex: none; min-width: 74px; font-size: 38px; line-height: 1; font-weight: 800; color: #ffd75e; text-align: center; letter-spacing: -1px }
.lb-rank small { display: block; margin-bottom: 4px; font-size: 11.5px; font-weight: 600; letter-spacing: 0; color: #c3d4ec }
.lb-stat > div:last-child { flex: 1; min-width: 0; padding-left: 14px; border-left: 1px solid rgba(255,255,255,.16) } .lb-stat strong { display: block; font-size: 15.5px; color: #fff }
.lb-bar { height: 7px; margin-top: 9px; border-radius: 9px; background: rgba(4,14,34,.55); overflow: hidden } .lb-bar i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, #ffb52e, #ffe07a) }
.lb-pod { display: flex; align-items: flex-end; justify-content: center; gap: 8px; margin: 22px 0 16px }
.lb-seat { flex: 1; min-width: 0; max-width: 140px; text-align: center } .lb-seat:nth-child(1) { order: 2 } .lb-seat:nth-child(2) { order: 1 } .lb-seat:nth-child(3) { order: 3 }
.lb-coin { display: grid; place-items: center; width: 48px; height: 48px; margin: 0 auto 7px; border-radius: 50%; border: 3px solid rgba(255,255,255,.45); font-size: 20px; font-weight: 800; color: #3b2300; box-shadow: 0 4px 10px rgba(0,0,0,.35) }
.lb-seat:nth-child(1) .lb-coin { width: 60px; height: 60px; font-size: 26px; background: linear-gradient(#ffe48a, #eda913) } .lb-seat:nth-child(2) .lb-coin { background: linear-gradient(#f2f6fb, #a9b7c9) } .lb-seat:nth-child(3) .lb-coin { background: linear-gradient(#f3b98b, #b86a34) }
.lb-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; font-weight: 700; color: #fff } .lb-score { display: flex; align-items: center; justify-content: center; gap: 4px; font-size: 13.5px; font-weight: 700; color: #ffd75e; font-variant-numeric: tabular-nums }
.lb-step { margin-top: 9px; border-radius: 12px 12px 0 0; background: linear-gradient(#2a5590, rgba(20,48,92,.25)); box-shadow: inset 0 1px 0 rgba(255,255,255,.2) } .lb-seat:nth-child(1) .lb-step { height: 58px } .lb-seat:nth-child(2) .lb-step { height: 38px } .lb-seat:nth-child(3) .lb-step { height: 24px }
.lb-bos .lb-coin { background: none !important; border: 2px dashed rgba(169,189,219,.5); color: #a9bddb; box-shadow: none } .lb-bos .lb-name { font-weight: 500; color: #a9bddb } .lb-ben .lb-name { color: #7fe3ff }
.lb-row { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-radius: 12px } .lb-row:nth-child(odd) { background: rgba(255,255,255,.045) } .lb-row.lb-ben { background: rgba(0,200,240,.16); box-shadow: inset 0 0 0 1px rgba(127,227,255,.5) }
.lb-no { width: 28px; font-weight: 700; color: #a9bddb; font-variant-numeric: tabular-nums } .lb-row .lb-ad { flex: 1 } .lb-ad { min-width: 0 } .lb-unvan { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; line-height: 1.3; font-weight: 700 } .lb-seat .lb-unvan { white-space: normal }
.lb-yildizli { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px } .lb-yildizli .lb-name { display: flex; align-items: center; gap: 4px; max-width: 100%; font-size: 14.5px; font-weight: 800 } .lb-name .sr-ad { min-width: 0; overflow: hidden; text-overflow: ellipsis } .lb-say { flex: none; font-size: 12px; font-weight: 800; color: #ffd75e }
.lb-nisan { max-width: 100%; padding: 2px 8px; border-radius: 7px; background: rgba(255,255,255,.08); box-shadow: inset 0 0 0 1px currentColor; font-size: 11px; line-height: 1.35; font-weight: 800 } .lb-seat .lb-yildizli { justify-content: center } .lb-seat .lb-yildizli .lb-name { flex-wrap: wrap; justify-content: center; row-gap: 1px } .lb-seat .lb-name .sr-ad { flex: 0 0 100% } .lb-seat .lb-nisan { padding: 2px 6px; font-size: 10.5px }
.lb-sek { display: flex; gap: 6px; margin-bottom: 14px; padding: 4px; border-radius: 14px; background: rgba(4,14,34,.5) } .pn .lb-sek button { flex: 1; min-height: 40px; border-radius: 11px; background: none; font-size: 14px; font-weight: 700; color: #a9bddb } .pn .lb-sek button[aria-selected=true] { background: linear-gradient(#2a5590, #1b3f74); color: #fff }
.lb-duvar { padding: 16px 14px; border-radius: 18px; background: linear-gradient(160deg, #3a2c12, #1d1a30 55%, #14234a); box-shadow: inset 0 0 0 1.5px rgba(232,189,92,.7); text-align: center } .lb-duvar > :first-child { margin: 0 auto } .lb-duvar h3 { margin: 4px 0 3px; font-size: 18px; font-weight: 800; color: #ffe7a6 } .lb-duvar > p { margin: 0 auto; max-width: 34ch; font-size: 13px; line-height: 1.45; color: #d8cfc0 }
.lb-duvar ol { margin: 14px 0 0; padding: 0; list-style: none; display: grid; gap: 7px } .lb-duvar li { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: rgba(255,231,166,.09); text-align: left } .lb-duvar li > b { flex: none; width: 24px; font-size: 15px; font-weight: 800; color: #e8bd5c; font-variant-numeric: tabular-nums } .lb-duvar li > div:nth-child(2) { flex: 1; min-width: 0 }
.lb-duvar li small { display: block; margin-top: 1px; font-size: 12px; color: #cbbf9f } .lb-duvar li.ilk { box-shadow: inset 0 0 0 1.5px #e8bd5c } .lb-durum { margin-top: 12px !important; font-weight: 600; color: #ffd98a !important }
.lb-not { display: flex; align-items: center; gap: 11px; margin-top: 10px; padding: 10px 13px 10px 11px; border-radius: 14px; background: rgba(255,215,94,.09); box-shadow: inset 0 0 0 1px rgba(255,215,94,.32) } .lb-not p { margin: 0; font-size: 12.5px; line-height: 1.42; color: #dbe7f8 } .lb-not b { display: block; margin-bottom: 1px; font-size: 13.5px; color: #ffe08a } .lb-score.yeni { font-weight: 600; font-size: 12.5px; color: #c3d4ec }
.lb-foot { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 18px; margin-top: 14px; font-size: 12px; color: #a9bddb } .lb-foot p { width: 100%; margin: 0; text-align: center }
.lb-kalan { margin: 0 0 10px; text-align: center; font-size: 13px; color: #c3d4ec } .lb-kalan b { color: #ffd75e; font-variant-numeric: tabular-nums }
.lb-odul { display: flex; align-items: center; justify-content: center; gap: 4px; height: 100%; font-size: 13px; font-weight: 800; color: #a9ecff } .lb-hafta .lb-seat:nth-child(3) .lb-step { height: 28px } .lb-hafta .lb-score { color: #ffe7a6 }
.lb-oduller { margin: 0 0 12px; padding: 11px 10px 10px; border-radius: 16px; background: linear-gradient(160deg, #3a2c12, #1d1a30 60%, #14234a); box-shadow: inset 0 0 0 1.5px rgba(232,189,92,.6); text-align: center } .lb-oduller > b { font-size: 14px; color: #ffe7a6 } .lb-oduller ul { display: flex; gap: 6px; margin: 8px 0 7px; padding: 0; list-style: none } .lb-oduller li { flex: 1; min-width: 0; padding: 7px 2px 6px; border-radius: 11px; background: rgba(255,231,166,.09); font-size: 12.5px; color: #e9dfc8 }
.lb-oduller li span { display: flex; align-items: center; justify-content: center; gap: 4px; margin-top: 2px; font-size: 18px; font-weight: 800; color: #a9ecff } .lb-oduller p { margin: 0; font-size: 12px; line-height: 1.4; color: #cbbf9f }
.lb-kural { margin: 0 0 12px; padding: 12px 14px; border-radius: 14px; background: rgba(4,14,34,.45) } .lb-kural ul { margin: 0; padding: 0; list-style: none } .lb-kural li { display: flex; justify-content: space-between; gap: 12px; padding: 3px 0; font-size: 13px; color: #dbe7f8 } .lb-kural li b { flex: none; color: #ffd75e; font-variant-numeric: tabular-nums } .lb-kural p { margin: 8px 0 0; font-size: 12.5px; line-height: 1.45; color: #a9bddb }
.lb-gecen { margin-top: 16px; padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,.045); font-size: 13px; color: #c3d4ec } .lb-gecen b { display: block; margin-bottom: 4px; color: #fff } .lb-gecen span { display: flex; justify-content: space-between; gap: 10px; padding: 2px 0 } .lb-gecen span > i { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-style: normal }
.lb-gizli h4 { margin: 0 0 3px; font-size: 14px; color: #ffd75e } .lb-gizli p { margin: 0 0 14px; font-size: 13px; line-height: 1.5; color: #d5e1f2 }
`;
const Name = ({ row }) => {
  const t = titleBy(row.unvan), ink = starInk(row.yildiz), me = row.me ? ' (Sen)' : '';
  if (!ink) return <div className="lb-ad"><div className="lb-name">{row.name}{me}</div>{t && <div className="lb-unvan" style={{ color: TITLE_COLOR[t.tier] }}>{t.name}</div>}</div>;
  // Yeniden doğan kaptan: gökkuşağı isim, yıldız ve yer varsa isminin yanında unvanı
  return (
    <div className="lb-ad lb-yildizli">
      <div className="lb-name"><StarName stars={row.yildiz}>{row.name + me}</StarName><Ico n="yildiz" s={16} /><span className="lb-say" aria-label={`${row.yildiz} yıldız`}>{row.yildiz}</span></div>
      {t && <div className="lb-nisan" style={{ color: t.tier === 'yildiz' ? ink[0] : TITLE_COLOR[t.tier] }}>{t.name}</div>}
    </div>
  );
};
const Score = ({ row, format }) => (row.yildiz && row.score < 1 ? <div className="lb-score yeni">Yeni sefere çıktı</div> : <div className="lb-score"><Ico n="altin" s={16} />{format(row.score)}</div>);

const day = (at) => new Date(at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
// isLegend: bu kaptan görevlerin tamamını bitirdi, legend: sunucu adını duvara yazdı, joined: sıralamada
function LegendWall({ isLegend, legend, joined, percent }) {
  const [list, setList] = useState(null); // null: yükleniyor, false: ulaşılamadı
  useEffect(() => {
    let isLive = true;
    fetchLegends().then((l) => { if (isLive) setList(l); }).catch(() => { if (isLive) setList(false); });
    return () => { isLive = false; };
  }, [legend]);
  return (
    <div className="lb-duvar">
      <Ico n="kupa" s={52} />
      <h3>Efsaneler Duvarı</h3>
      <p>Görevlerin %100'ünü bitiren kaptanlar, bitirdikleri günle birlikte.</p>
      {list === null && <p className="lb-durum">Yükleniyor…</p>}
      {list === false && <p className="lb-durum">Duvara ulaşılamadı. Biraz sonra tekrar aç.</p>}
      {list && !list.length && <p className="lb-durum">Duvar henüz boş. İlk bitiren kaptanın adı en üste yazılacak.</p>}
      {list && list.length > 0 && (
        <ol>{list.map((r, i) => (
          <li key={r.name} className={i ? undefined : 'ilk'}><b>{i + 1}</b><div><div className="lb-name"><StarName stars={r.yildiz || 0}>{r.name}</StarName></div><small>{i ? '' : 'İlk efsane, '}{day(r.at)}</small></div><Ico n="kupa" s={26} /></li>
        ))}</ol>
      )}
      {!isLegend ? <p className="lb-durum">Sen %{percent.toLocaleString('tr-TR')} bitirdin.</p> : !joined ? <p className="lb-durum">Sen de bitirdin! Sıralamaya katılınca adın buraya yazılır.</p> : !legend && <p className="lb-durum">Bitirdiğin doğrulanıyor. Oynamaya devam et, adın buraya yazılacak.</p>}
    </div>
  );
}

const points = (n) => Math.floor(n).toLocaleString('tr-TR');
const Points = ({ row }) => <div className="lb-score">{points(row.score)} puan</div>;
const Prize = ({ n }) => <div className="lb-odul" aria-label={`${n} elmas ödül`}><Ico n="elmas" s={15} />{n}</div>;
const left = (ms) => { const m = Math.max(1, Math.ceil(ms / 60e3)), h = Math.floor(m / 60), d = Math.floor(h / 24); return d ? `${d} gün ${h % 24} saat` : h ? `${h} saat ${m % 60} dakika` : `${m} dakika`; };
const Podium = ({ list, Value, format, prizes }) => (
  <div className="lb-pod">
    {[0, 1, 2].map((i) => {
      const row = list[i];
      return (
        <div key={i} className={`lb-seat${!row ? ' lb-bos' : row.me ? ' lb-ben' : ''}`}>
          <div className="lb-coin">{i + 1}</div>
          {row ? <><Name row={row} /><Value row={row} format={format} /></> : <div className="lb-name">Boş</div>}
          <div className="lb-step">{prizes && <Prize n={prizes[i]} />}</div>
        </div>
      );
    })}
  </div>
);
const Rows = ({ list, Value, format }) => list.slice(3).map((row, i) => (
  <div key={row.me ? 'ben' : `${i}${row.name}`} className={`lb-row${row.me ? ' lb-ben' : ''}`}>
    <span className="lb-no">{i + 4}</span><Name row={row} /><Value row={row} format={format} />
  </div>
));

// Haftalık yarış (race.js, ranking.week). onJoin: katılma onayının olduğu sekmeye götürür
function WeekRace({ week, joined, status, onJoin }) {
  const [showRules, setShowRules] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 20e3); return () => clearInterval(t); }, []);
  if (!week) return <div className="lb-me"><p>{status === 'loading' ? 'Yarış yükleniyor…' : 'Yarışa ulaşılamıyor. İnternete bağlanınca açılır, topladığın puan kaybolmaz.'}</p></div>;
  const { rank, rival, points: mine, local, lag, list, past, end, no } = week;
  const prizes = no >= FIRST_PRIZE_WEEK ? PRIZES : null;
  return (
    <div className="lb-hafta">
      <p className="lb-kalan">Yarışın bitmesine <b>{left(end - shownNow())}</b> var</p>
      <div className="lb-oduller">
        <b>{prizes ? 'Haftanın ödülleri' : 'Ödüller Pazartesi 00.00\'da başlıyor'}</b>
        <ul>{['Birinciye', 'İkinciye', 'Üçüncüye'].map((t, i) => <li key={t}>{t}<span><Ico n="elmas" s={20} />{PRIZES[i]}</span></li>)}</ul>
        <p>Hafta bitince ilk üçe elmas verilir. En az {MIN_POINTS} puan gerekir.</p>
      </div>
      <div className="lb-me">
        {!joined ? (
          <>
            <b style={{ fontSize: 16 }}>{local ? `Bu hafta ${points(local)} puan topladın` : 'Bu haftanın yarışı sürüyor'}</b>
            <p>Yarışa girmek için sıralamaya katılman yeterli. Şimdiye kadarki puanın da sayılır.</p>
            <button className="pn-gold" onClick={onJoin}>Sıralamaya katıl</button>
          </>
        ) : (
          <div className="lb-stat">
            <div className="lb-rank"><small>Bu hafta</small>{rank ? `#${rank}` : '–'}</div>
            <div>
              <strong>{points(mine)} puan</strong>
              <p>{!mine ? 'Gemi birleştirince yarışa girersin.' : rank === 1 ? 'Yarışın lideri sensin!' : rival ? <>Önünde {rival.name} var. Geçmek için <b>{points(rival.gap)}</b> puan topla.</> : 'İlk 50 için puan topla.'}</p>
              {prizes && mine > 0 && mine < MIN_POINTS && <p>Ödül alabilmek için en az {MIN_POINTS} puan gerekiyor.</p>}
              {lag > 0 && <p style={{ color: '#ffd98a' }}>{points(lag)} puanın doğrulanıyor.</p>}
            </div>
          </div>
        )}
      </div>
      <Podium list={list} Value={Points} prizes={prizes} />
      <Rows list={list} Value={Points} />
      <button className="pn-link" style={{ display: 'block', margin: '10px auto 8px' }} aria-expanded={showRules} onClick={() => setShowRules((v) => !v)}>{showRules ? 'Kuralları gizle' : 'Puan nasıl kazanılır?'}</button>
      {showRules && (
        <div className="lb-kural">
          <ul>
            {[['Gemi birleştir', `1-${MERGE_POINTS[0]}`], ['Hediye sandığı aç', POINTS.chest], ['Korsan gemisi batır', POINTS.raid], ['Korsan Melih Tuğra\'yı yen', POINTS.raid + POINTS.boss], ['Üç günlük görevi bitir', POINTS.tasks], ['Yeniden doğ', POINTS.rebirth]].map(([t, n]) => <li key={t}><span>{t}</span><b>{n}</b></li>)}
          </ul>
          <p>Birleştirdiğin gemi filonun en büyüğüne ne kadar yakınsa o kadar puan verir. Altın sayılmaz, bu yüzden yeni kaptan da eski kaptanla yarışabilir.</p>
          <p>Yarış her Pazartesi 00.00'da yeniden başlar. Ödülün oyunu açınca kendiliğinden gelir.</p>
        </div>
      )}
      {past.length > 0 && <div className="lb-gecen"><b>Geçen haftanın ilk üçü</b>{past.map((r, i) => <span key={r.name}><i>{i + 1}. {r.name}</i>{points(r.score)} puan</span>)}</div>}
    </div>
  );
}

// tab: 'sira', 'hafta' ya da 'duvar'
export default function Leaderboard({ ranking, account, format, isLegend, percent, tab, onTab, onLogin, onRename, onTitles }) {
  const { status, joined, list, rank, rival, lag, isStarLate, message } = ranking;
  const [needsGoogle, setNeedsGoogle] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const isLoading = status === 'loading' || (status === 'error' && rank === null);
  const handleJoin = async (id, credential) => {
    if (id !== account) return toast('Bu oyunda açık olan Google hesabını seçmelisin.');
    if (!(await joinRanking(id, credential))) toast('Sıralamaya bağlanılamadı. Biraz sonra tekrar dene.');
  };

  const accept = () => {
    const credential = heldCredential(account);
    if (credential) handleJoin(account, credential); else setNeedsGoogle(true);
  };
  const leave = async () => {
    if (await deleteRanking(account)) toast('Sıralamadan çıktın, sunucudaki bilgilerin silindi.');
    else toast('Silinemedi. Bağlantını kontrol edip tekrar dene.');
    setConfirmLeave(false);
    setNeedsGoogle(false);
  };

  if (showPrivacy) {
    return (
      <div className="lb-gizli">
        <style>{CSS}</style>
        <button className="pn-link" style={{ marginBottom: 10 }} onClick={() => setShowPrivacy(false)}>Sıralamaya dön</button>
        {PRIVACY.map(([h, b]) => <div key={h}><h4>{h}</h4><p>{b}</p></div>)}
      </div>
    );
  }

  const tabs = (
    <div className="lb-sek" role="tablist">
      {[['sira', 'Genel'], ['hafta', 'Haftalık'], ['duvar', 'Efsaneler']].map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => onTab(k)}>{n}</button>)}
    </div>
  );
  if (tab === 'duvar') return <><style>{CSS}</style>{tabs}<LegendWall isLegend={isLegend} legend={ranking.legend} joined={joined} percent={percent} /></>;
  if (tab === 'hafta') return <><style>{CSS}</style>{tabs}<WeekRace week={ranking.week} joined={joined} status={status} onJoin={() => onTab('sira')} /></>;

  const mine = list.find((r) => r.me);
  const hasList = status !== 'off' && !isLoading;
  return (
    <>
      <style>{CSS}</style>
      {tabs}
      <div className="lb-me">
        {status === 'off' ? <p>Sıralama sunucusu henüz bağlanmadı.</p>
          : status === 'name' ? (
            <>
              <p style={{ color: '#ffd98a' }}>{message}</p>
              <button className="pn-gold" onClick={onRename}>Adını değiştir</button>
            </>
          ) : isLoading ? <p>{status === 'error' ? 'Sıralamaya ulaşılamıyor, yeniden denenecek.' : 'Sıralama yükleniyor…'}</p>
            : joined ? (
              <div className="lb-stat">
                <div className="lb-rank"><small>Sıran</small>#{rank}</div>
                <div>
                  <strong>{rank === 1 ? 'Zirvedesin kaptan!' : rival ? `Önünde ${rival.name} var` : 'İlk 50 için kazanmaya devam et'}</strong>
                  {rival && (rival.stars > 0 ? <p>{rival.stars} yıldız önünde. Yıldız, filon tamamen Seviye 200 olup yeniden doğunca gelir.</p> : <p>Geçmek için <b>{format(Math.max(1, rival.gap))}</b> altın daha kazan.</p>)}
                  {rival && !rival.stars && mine && <div className="lb-bar"><i style={{ width: `${Math.max(3, Math.min(100, (mine.score / (mine.score + rival.gap)) * 100))}%` }} /></div>}
                  {rank === 1 && <p>{list.length > 1 && mine && (list[1].yildiz || 0) === (mine.yildiz || 0) && mine.score - list[1].score >= 1 ? `Arkandaki ${list[1].name} ile aranda ${format(mine.score - list[1].score)} altın var.` : 'Kazandıkça puanın artar.'}</p>}
                  {lag > 0 && <p style={{ color: '#ffd98a' }}>{format(lag)} puanın doğrulanıyor. Sen oynadıkça eklenir.</p>}
                  {isStarLate && <p style={{ color: '#ffd98a' }}>Yeni yıldızın doğrulanıyor, birazdan görünür.</p>}
                </div>
              </div>
            ) : (
              <>
                <b style={{ fontSize: 16 }}>{rank ? `Bu puanla sıran #${rank} olurdu` : 'Henüz ilk 50 dışındasın'}</b>
                {account ? (
                  <>
                    <p>Katılırsan kaptan adın, puanın, haftalık yarış puanın, varsa yıldızın, görevlerin tamamını bitirdiğin gün ve seçersen unvanın yurt dışındaki sunucuda saklanır ve herkese görünür. İstediğin an çıkıp silebilirsin.</p>
                    {needsGoogle ? <GoogleButton onSuccess={handleJoin} /> : <button className="pn-gold" onClick={accept}>Kabul et ve katıl</button>}
                  </>
                ) : <><p>Sıralamaya girmek için Google ile giriş yap.</p><button className="pn-gold" onClick={onLogin}>Giriş yap</button></>}
              </>
            )}
      </div>
      {hasList && (
        <div className="lb-not">
          <Ico n="yildiz" s={30} style={{ flex: 'none' }} />
          <p><b>Önce yıldıza, eşitse altına bakılır</b>10 gemisini de Seviye {MAX_LEVEL} yapan kaptan yeniden doğar, 1 yıldız alır ve altını sıfırdan başlar. En çok {STAR_CAP} yıldız alınabilir.</p>
        </div>
      )}
      {hasList && <><Podium list={list} Value={Score} format={format} /><Rows list={list} Value={Score} format={format} /></>}
      <div className="lb-foot">
        {hasList && <p style={status === 'error' ? { color: '#ffb4a8' } : undefined}>{status === 'error' ? 'Bağlantı koptu, eski liste gösteriliyor.' : 'Liste 15 saniyede bir yenilenir.'}</p>}
        {joined && <button className="pn-link" onClick={onTitles}>Unvanını seç</button>}
        <button className="pn-link" onClick={() => setShowPrivacy(true)}>Aydınlatma metni</button>
        {joined && (confirmLeave
          ? <button className="pn-link" style={{ color: '#ff9d8f', fontWeight: 700 }} onClick={leave}>Emin misin? Evet, çık ve sil</button>
          : <button className="pn-link" onClick={() => setConfirmLeave(true)}>Sıralamadan çık</button>)}
      </div>
    </>
  );
}
