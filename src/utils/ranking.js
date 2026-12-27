import { useEffect, useMemo, useRef, useState } from 'react';
import { RANK_URL } from '../config';
import { call, tokenFor } from './api';

// Küresel sıralama. Oyuncu açıkça katılmadıkça sunucuya hiçbir bilgisi gitmez; katılınca kaptan adı ve puanı gider.
// Tarayıcıda katılan hesap için { t: oturum anahtarı, yeni: henüz ilk puanı gitmedi } durur; t yoksa Google ile yeniden doğrulanmalıdır.
const KEY = 'shipmerge.sira.';
const OPEN_EVERY = 15 * 1000;
const IDLE_EVERY = 60 * 1000;
const GUEST_EVERY = 5 * 60 * 1000; // sıralamada olmayan oyuncu, pencere kapalıyken
const TOP = 50;
const NONE = [];

const readRecord = (id) => { try { return JSON.parse(window.localStorage.getItem(KEY + id)); } catch (e) { return null; } };
const writeRecord = (id, r) => {
  try { if (r) window.localStorage.setItem(KEY + id, JSON.stringify(r)); else window.localStorage.removeItem(KEY + id); } catch (e) { /* depolama kapalı */ }
};
const readToken = (id) => { const r = id && readRecord(id); return r ? r.t : null; };

export const rankToken = readToken;

const listeners = new Set();

// Girişte sunucudan öğrenilir: hesap sıralamadaysa bu cihaz da puan gönderir, değilse göndermez
export const setRankToken = (id, token) => {
  writeRecord(id, token ? { t: token } : null);
  listeners.forEach((f) => f());
};

export const joinRanking = async (id, credential) => {
  if (!RANK_URL) return false;
  try {
    writeRecord(id, { t: await tokenFor(credential), yeni: true });
    listeners.forEach((f) => f());
    return true;
  } catch (e) { return false; }
};
export const leaveRanking = (id) => { if (readRecord(id)) writeRecord(id, { t: null }); }; // çıkış: satır sıralamada kalır

// Hesap silinince sunucudaki satır da silinir. false: silinemedi
export const deleteRanking = async (id) => {
  const r = readRecord(id);
  if (!r) return true;
  if (!r.t) return false;
  writeRecord(id, { t: null }); // silme sürerken yeni puan gönderilmesin
  try {
    await call('DELETE', '/ben', { token: r.t });
    writeRecord(id, null);
    listeners.forEach((f) => f());
    return true;
  } catch (e) {
    if (e.status !== 401) writeRecord(id, r);
    return false;
  }
};

// Efsaneler Duvarı: görevlerin tamamını bitirenler, ilk bitiren başta: [{ name, at, yildiz }]
export const fetchLegends = async () => (await call('GET', '/efsaneler')).list;

// account: Google hesabının kayıt anahtarı; misafirde null. score: son doğuştan beri kazanılan altın, tours: önceki turların kazancı. race: oyunun saydığı yarış puanı { hafta, puan }
export function useRanking({ active, account, name, title, stars, isLegend, score, tours, race, open }) {
  const [data, setData] = useState({ status: RANK_URL ? 'loading' : 'off', joined: false, top: [], rank: null, best: 0, stars: 0, legend: 0, lag: 0, message: '', week: null, weekLag: 0 }); // stars: sunucunun kabul ettiği yıldız
  const [joins, setJoins] = useState(0);
  const latest = useRef(null);
  latest.current = { account, name, title, stars, isLegend, score, tours, race };

  useEffect(() => {
    const f = () => setJoins((n) => n + 1);
    listeners.add(f);
    return () => listeners.delete(f);
  }, []);

  useEffect(() => {
    if (!RANK_URL || !active) return;
    let alive = true;
    const sync = async () => {
      if (document.hidden) return;
      const p = latest.current;
      const token = readToken(p.account);
      try {
        const r = token
          ? await call('POST', '/puan', { token, body: { name: p.name, unvan: p.title || null, yildiz: p.stars, tamam: p.isLegend, score: p.score, turlar: p.tours, yaris: p.race, yeni: !!(readRecord(p.account) || {}).yeni } })
          : await call('GET', '/sira');
        if (token && readToken(p.account) === token) writeRecord(p.account, { t: token });
        if (alive) setData({ status: 'ok', joined: !!token, top: r.top, rank: r.rank || null, best: r.best || 0, stars: r.yildiz || 0, legend: r.efsane || 0, lag: token && p.stars <= (r.yildiz || 0) ? Math.max(0, p.score - r.best) : 0, message: '', week: r.hafta || null, weekLag: token && r.hafta && p.race.hafta === r.hafta.no ? Math.max(0, p.race.puan - r.hafta.puan) : 0 });
      } catch (e) {
        if (e.status === 410 && token) { writeRecord(p.account, null); if (alive) sync(); return; } // başka cihazda sıralamadan çıkılmış
        if (e.status === 401 && token) { writeRecord(p.account, { t: null }); if (alive) sync(); return; }
        if (alive) setData((d) => ({ ...d, status: e.status === 409 || e.status === 422 ? 'name' : 'error', message: e.message }));
      }
    };
    sync();
    const timer = setInterval(sync, open ? OPEN_EVERY : readToken(account) ? IDLE_EVERY : GUEST_EVERY);
    return () => { alive = false; clearInterval(timer); };
  }, [active, account, name, title, stars, isLegend, open, joins]);

  // İki yenileme arasında oyuncunun kendi satırı anlık puanıyla yer değiştirir. Sunucu puanın gerisindeyse anlık puan gösterilmez:
  // yoksa satır hızla artıp her yenilemede geri düşer. shown: ekranda görülen puan bir daha azalmaz
  // Yeniden doğuşta puan sıfırdan başlar. Sunucu yıldızı henüz işlemediyse eski turun puanı görünür
  const shown = useRef({ account, stars: 0, score: 0 });
  const week = useMemo(() => {
    const w = data.week;
    if (!w) return null;
    const others = w.top.filter((r) => !r.me);
    const mine = !data.joined ? 0 : data.weekLag > 0 || race.hafta !== w.no ? w.puan : Math.max(w.puan, race.puan);
    const above = others.filter((r) => r.score >= mine).length;
    const isIn = mine > 0 && (w.top.length < TOP || above < others.length);
    return {
      no: w.no, end: w.bitis, past: w.gecen, points: mine, local: race.hafta === w.no ? race.puan : 0, lag: data.weekLag, saved: data.joined ? w.puan : 0,
      list: isIn ? [...others.slice(0, above), { me: true, name, unvan: title, yildiz: data.stars, score: mine }, ...others.slice(above)].slice(0, TOP) : others,
      rank: !mine ? null : isIn ? above + 1 : w.rank,
      rival: isIn && above > 0 ? { name: others[above - 1].name, gap: others[above - 1].score - mine + 1 } : null,
    };
  }, [data, race, name, title]);
  const board = useMemo(() => {
    const others = data.top.filter((r) => !r.me), own = data.joined ? data.stars : stars; // katılmamış oyuncu kendi yıldızıyla karşılaştırılır
    if (shown.current.account !== account || shown.current.stars !== data.stars) shown.current = { account, stars: data.stars, score: 0 };
    const mine = Math.max(data.lag > 0 || stars !== own ? 0 : score, data.best, data.joined ? shown.current.score : 0); // lag: sunucunun henüz doğrulamadığı puan
    if (data.joined) shown.current.score = mine;
    const above = others.filter((r) => (r.yildiz || 0) > own || ((r.yildiz || 0) === own && r.score > mine)).length; // önce yıldız, sonra puan
    const isComplete = data.top.length < TOP;
    const list = data.joined ? [...others.slice(0, above), { me: true, name, unvan: title, yildiz: data.stars, score: mine }, ...others.slice(above)] : others;
    const inList = isComplete || above < others.length;
    return {
      status: data.status,
      joined: data.joined,
      legend: data.legend, // sunucunun Efsaneler Duvarı'na yazdığı an
      message: data.message,
      lag: data.lag,
      isStarLate: data.joined && data.status === 'ok' && stars > data.stars,
      list: inList || !data.joined ? list.slice(0, TOP) : others,
      rank: data.status === 'off' || data.status === 'loading' ? null : inList ? above + 1 : data.rank,
      rival: above > 0 && inList ? { name: others[above - 1].name, gap: others[above - 1].score - mine, stars: (others[above - 1].yildiz || 0) - own } : null,
    };
  }, [data, account, score, name, title, stars]);
  return { ...board, week, prizes: (data.joined && data.week && data.week.odul) || NONE }; // prizes: kazandığı geçmiş haftalar [{ hafta, sira, elmas }]
}
