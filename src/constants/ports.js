// Limanlar: filo hiç sıfırlanmaz. Izgaradaki 10 geminin hepsi limanın son seviyesine (to) gelince "geç" düğmesi çıkar, filo olduğu gibi sıradaki limana taşınır.
// Yıldız, TAMAMLANAN liman sayısıdır (0-5): 200, 300, 400, 450 ve 500. seviyede bütün filo. Kayıttaki "yildiz" geçilen liman sayısıdır (0-4); beşincisi son limandaki filo
// Seviye 500 olunca (kayıtta "bitis") gelir. Sunucuya ikisinin toplamı (starsOf) gider. "yildiz" eskiden yeniden doğuş sayısıydı (upgradeSave).
// skin: limanın kendi teması (skins.js); limana varınca bedava gelir. Avantajı o limandayken hangi tema kullanılırsa kullanılsın işler, her limanda daha iyidir. Müziği utils/sound.js TRACKS'te aynı anahtarla durur.
// Her geçiş altın kazancını kalıcı olarak PORT_BONUS yüzde artırır. Limanların süresini "node tools/gorev.mjs 1 limanlar" yazar.
import { MAX_LEVEL, coinPerSecond } from './economy';

export const PORTS = [
  { no: 1, skin: 'mercan', name: 'Mercan Adası', from: 1, to: 200, note: 'Yolculuğun başladığı yer' },
  { no: 2, skin: 'zumrut', name: 'Zümrüt Lagün', from: 200, to: 300, note: 'Işıldayan ormanların arasında gizli bir liman' },
  { no: 3, skin: 'kristal', name: 'Kristal Koy', from: 300, to: 400, note: 'Suyun içinden yükselen dev kristaller' },
  { no: 4, skin: 'gokyuzu', name: 'Gök Limanı', from: 400, to: 450, note: 'Bulutların üstünde yüzen adalar' },
  { no: 5, skin: 'sonsuz', name: 'Sonsuzluk Limanı', from: 450, to: MAX_LEVEL, note: 'Yıldızların denize değdiği son liman' },
];
export const LAST_PORT = PORTS.length - 1; // geçilen liman sayısının üst sınırı
const clamp = (passed) => Math.max(0, Math.min(LAST_PORT, Math.floor(Number(passed)) || 0));
export const portOf = (passed) => PORTS[clamp(passed)];
export const STAR_MAX = PORTS.length;
export const starsOf = (passed, isFleetDone) => clamp(passed) + (isFleetDone && clamp(passed) === LAST_PORT ? 1 : 0); // ekranda görünen yıldız
export const portSkins = (passed) => PORTS.slice(0, clamp(passed) + 1).map((p) => p.skin); // o limana kadar kazanılan temalar

export const PORT_BONUS = 50;
export const portRate = (passed) => 1 + (clamp(passed) * PORT_BONUS) / 100;
export const portGems = (no) => 500 + 200 * (no - 2); // no. limana varınca: 500, 700, 900, 1100
export const topShips = (grid, level) => grid.filter((s) => s && !s.isChest && Number(s.level) >= level).length;
export const isPortFull = (grid, passed) => grid.length > 0 && topShips(grid, portOf(passed).to) === grid.length;

// Liman görevleri: ikinci limandan sonra her PORT_TASK_EVERY seviyede elmas. Oyunun yüzdesine sayılmaz.
export const PORT_TASK_EVERY = 10;
export const PORT_TASK_GEMS = 75;
const TASK_FROM = PORTS[0].to;
export const PORT_TASK_COUNT = (MAX_LEVEL - TASK_FROM) / PORT_TASK_EVERY;
export const PORT_TASK_TOTAL = PORT_TASK_COUNT * PORT_TASK_GEMS;
// taken: alınan ödül sayısı. Biriken ödüller tek seferde alınır
export const portTask = (passed, level, taken) => {
  if (!clamp(passed)) return null;
  const count = Math.max(0, Math.min(PORT_TASK_COUNT, Math.floor((level - TASK_FROM) / PORT_TASK_EVERY))), left = Math.max(0, count - taken);
  const step = left ? count : Math.min(PORT_TASK_COUNT, taken + 1);
  return { taken, level, goal: TASK_FROM + step * PORT_TASK_EVERY, from: TASK_FROM + (step - 1) * PORT_TASK_EVERY, ready: left > 0, count, gems: left * PORT_TASK_GEMS };
};

// Yıldız renkleri: [açık, koyu]. Limanın rengiyle aynı: mercan, zümrüt, ametist, gök, altın
const INKS = [['#ffd2a0', '#ff8f5e'], ['#baf7cb', '#45d79f'], ['#efcbff', '#c188ff'], ['#c5e8ff', '#74b9ff'], ['#fff3bd', '#ffc02e']];
export const portInk = (passed) => INKS[clamp(passed)];

// Limanlardan önceki kayıt (31 Ara 2026'dan eski). Yeniden doğmuş kaptanın sıfırlanan filosu geri gelir: her eski yıldız bir limanı bitirmiş sayılır,
// filosu vardığı limanın ilk seviyesinden başlar. Hiç doğmamış oyuncunun kaydı olduğu gibi sürer.
// Eski sürümü açık kalmış cihaz yeni kaydı alıp tanımadığı işaretleri (limanlar, kademe) silerek geri yazabiliyordu; kayıt ikinci kez çevriliyor, filo 200'e dönüyor,
// binalar katlanıyordu. Saat nesnesi bütün hâliyle taşındığı için içindeki "extra" (yeni sürüm koyar) kaydın çoktan çevrildiğini gösterir.
export const isStripped = (save) => !!(save.clock && save.clock.extra);
const OLD_TASK = 75; // eski yıldız görevlerinin alınmamış elmasları verilir (her 10 seviyede, en çok 20 kez)
export const upgradeSave = (save) => {
  if (!save || save.limanlar) return save;
  const passed = clamp(save.yildiz);
  if (isStripped(save)) return { ...save, limanlar: 1, yildiz: passed, limanGorev: save.limanGorev || (passed ? Math.max(0, Math.floor(((save.topLevel || 1) - TASK_FROM) / PORT_TASK_EVERY)) : 0) };
  if (!passed) return { ...save, limanlar: 1, yildiz: 0, yildizGorev: undefined };
  const port = PORTS[passed], fleet = Array(10).fill(0).map((_, i) => ({ id: `liman-${passed}-${i}`, level: port.from }));
  const old = save.yildizGorev && save.yildizGorev.yildiz === save.yildiz ? save.yildizGorev.alinan : 0;
  const owed = Math.max(0, Math.min(20, Math.floor((save.topLevel || 1) / 10)) - old) * OLD_TASK;
  const gold = Math.max(save.totalEarnedCoins || 0, PORT_GOLD[passed]);
  return {
    ...save, limanlar: 1, yildiz: passed, grid: fleet, trackShips: [], topLevel: port.from, tema: port.skin,
    coins: Math.floor(coinPerSecond(port.from) * 10 * 60 * 5), purchaseCounts: {}, diamonds: (save.diamonds || 0) + owed,
    stats: { ...save.stats, eskiAlim: ((save.stats || {}).eskiAlim || 0) + Object.keys(save.purchaseCounts || {}).reduce((n, l) => n + (Number(l) >= 50 ? save.purchaseCounts[l] : 0), 0) },
    totalEarnedCoins: gold, tur: { kazanc: gold },
    gunluk: save.gunluk ? { ...save.gunluk, base: { ...save.gunluk.base, earned: gold } } : save.gunluk,
    odul: [...new Set([...(save.odul || []), 50, 100, 150, ...Array.from({ length: 26 }, (_, i) => 200 + i * 10)].filter((l) => l <= port.from || (save.odul || []).includes(l)))], // 200'den sonrası verilmiş sayılır; 10-190 arası yeni ödüller gelir
    limanGorev: (port.from - TASK_FROM) / PORT_TASK_EVERY,
    clock: { ...save.clock, owedShips: [], owedChests: 0, gemHeat: 0, gemLaps: 0 },
    tasindi: passed, // bir kez anlatılır
  };
};
// Limanı bitiren oyuncunun o ana kadar kazandığı en az altın (benzetimin altında, pay bırakılmış). Sunucu da bununla denetler (egri.js)
export const PORT_GOLD = [0, 5e63, 1e94, 3e124, 1e140, 1e155];
