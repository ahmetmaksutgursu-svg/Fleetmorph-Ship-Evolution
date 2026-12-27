// Yeniden doğuş: ızgaradaki 10 geminin hepsi son seviyeye gelince filo sıfırlanır, karşılığında bir yıldız alınır.
// Sıfırlanan: gemiler, altın, market fiyatları, en yüksek seviye, genel sıralamanın altın puanı (sıra önce yıldıza bakar). Kalan: elmas, görevler, hazineler, temalar, liman, unvanlar, albüm, toplam kazanç.
// Her yıldız kazancı kalıcı olarak STAR_BONUS yüzde artırır. En çok STAR_CAP yıldız alınır (sunucuda egri.js STAR_MAX); beşinciden sonra filo sıfırlanmaz, beş yıldızlılar altınla yarışır.
// Turların süresini "node tools/gorev.mjs 1 dogus" yazar: ~23,5 saat, 1 yıldızla ~19,5, 5 yıldızla ~11. STAR_BONUS ya da STAR_CAP artarsa sunucu da (egri.js) bunu okur.
import { MAX_LEVEL } from './economy';

export const STAR_BONUS = 50;
export const STAR_CAP = 5;
export const STAR_GEMS = 300; // her yeniden doğuşta bir kez
export const starRate = (stars) => 1 + (Math.min(STAR_CAP, stars || 0) * STAR_BONUS) / 100;
export const topShips = (grid) => grid.filter((s) => s && !s.isChest && Number(s.level) >= MAX_LEVEL).length;
export const canRebirth = (grid) => grid.length > 0 && topShips(grid) === grid.length;

// Yıldız unvanlarının rengi: [açık, koyu]. 1 kor, 2 zümrüt, 3 safir, 4 ametist, 5 altın
const INKS = [['#ffd2a0', '#ff8f5e'], ['#baf7cb', '#45d79f'], ['#c5e2ff', '#74a9ff'], ['#efcbff', '#c188ff'], ['#fff3bd', '#ffc02e']];
export const starInk = (stars) => (stars > 0 ? INKS[Math.min(INKS.length, stars) - 1] : null);
