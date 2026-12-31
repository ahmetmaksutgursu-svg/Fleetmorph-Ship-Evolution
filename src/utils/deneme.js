// Yalnızca geliştirirken (__DEV__): http://127.0.0.1:8081/?liman=2 adresi, ikinci limanı dolduran hazır bir misafir oyunu açar.
// localhost'taki gerçek kayda dokunmaz: tarayıcı 127.0.0.1 için ayrı depo tutar. Canlı sürüme girmez.
import { PORTS, PORT_GOLD, PORT_TASK_EVERY } from '../constants/ports';
import { coinPerSecond } from '../constants/economy';
import { HARBOR_STEPS } from '../constants/harbor';
import { GUEST_ID, startSession, writeSave } from './save';

export const openTrial = () => {
  const no = Number(new URLSearchParams(window.location.search).get('liman'));
  if (window.location.hostname !== '127.0.0.1' || !PORTS[no - 1]) return;
  const port = PORTS[no - 1];
  window.localStorage.setItem('shipmerge.rehber', '1');
  writeSave(GUEST_ID, {
    name: 'Deneme', limanlar: 1, limanBilgi: true, telafi: true, turBilgi: true, yildiz: no - 1, tema: port.skin, topLevel: port.to,
    grid: Array.from({ length: 10 }, (_, i) => ({ id: `d${i}`, level: port.to })), trackShips: [], coins: Math.floor(coinPerSecond(port.to) * 36000), diamonds: 1000,
    totalEarnedCoins: PORT_GOLD[no] || 5e156, playerLevel: 40, playerXp: 0, shipsBought: 9214, chestsOpened: 2870, stats: { merges: 18460, raids: 412, boss: 37, spins: 655 }, clock: { played: 69.2 * 3600e3 }, kademe: HARBOR_STEPS, odul: Array.from({ length: 50 }, (_, i) => (i + 1) * 10).filter((l) => l <= port.to),
    limanGorev: Math.max(0, (port.to - PORTS[0].to) / PORT_TASK_EVERY), lastClaimTime: Date.now(),
  });
  startSession(GUEST_ID);
  window.history.replaceState(null, '', '/'); // yenileyince kaldığı yerden sürsün
};
