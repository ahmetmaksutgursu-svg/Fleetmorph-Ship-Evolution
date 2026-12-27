import { RANK_URL } from '../config';
import { call } from './api';

// Sunucunun saati. "Sen yokken" kazancı, günlük ödül, günlük görevler ve haftalık yarış yalnızca buna bakar:
// telefonun tarihini ileri almak hiçbir şey kazandırmaz. Saat bir kez sorulur, sonrası sayfanın kendi sayacıyla sayılır.
const DRIFT = 5000; // cihazın saati sayaçtan bu kadar ayrılırsa ya saat değiştirilmiştir ya da cihaz uyumuştur: yeniden sorulur
let base = null; // { server, perf, wall }
let busy = false;
let fails = 0;
let timer = null;

const sync = async () => {
  if (busy || base) return;
  busy = true;
  clearTimeout(timer);
  const perf = performance.now(), wall = Date.now();
  try {
    const { saat } = await call('GET', '/saat');
    const end = performance.now(), took = end - perf;
    if (!Number.isFinite(saat) || Math.abs(Date.now() - wall - took) > DRIFT) throw new Error();
    base = { server: saat + took / 2, perf: end, wall: Date.now() };
    fails = 0;
  } catch (e) {
    timer = setTimeout(sync, Math.min(60, 5 * 2 ** fails++) * 1000);
  }
  busy = false;
};

// null: internet yok ya da saat henüz öğrenilmedi
export const trustedNow = () => {
  if (__DEV__ || !RANK_URL) return Date.now();
  if (!base) return null;
  const passed = performance.now() - base.perf;
  if (Math.abs(Date.now() - base.wall - passed) > DRIFT) { base = null; sync(); return null; }
  return Math.round(base.server + passed);
};
// Yalnızca ekranda göstermek için: sunucunun saati yoksa cihazınki
export const shownNow = () => trustedNow() || Date.now();

export const startTime = () => {
  if (__DEV__ || !RANK_URL) return undefined;
  const look = () => { if (!document.hidden) { fails = 0; sync(); } };
  sync();
  window.addEventListener('online', look);
  document.addEventListener('visibilitychange', look);
  return () => { clearTimeout(timer); window.removeEventListener('online', look); document.removeEventListener('visibilitychange', look); };
};
