// Fiyat ve kazanç hesapları. React'e bağlı değildir; tools/denge.mjs aynı formüllerle dengeyi sınar.
export const NUMBER_UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qd', 'Qt', 'Sd', 'St', 'Od', 'Nd', 'Vg', 'Uv', 'Dv', 'Tv', 'Qv',
  ...Array.from({ length: 36 }, (_, i) => 'abcdefghij'[Math.floor(i / 10)] + 'abcdefghij'[i % 10])]; // 1e78'den sonra aa, ab ... dj
export const MAX_LEVEL = 500;
const FIRST_PORT = 200; // ilk limanın son seviyesi (ports.js). Buraya kadarki fiyat ve hızlar limanlardan önceki gibidir
const PORT_COST = 1.0145; // sonrasında fiyat kazançtan her seviye bu kadar hızlı artar: limanların artan bonusunu dengeler, her liman bir öncekinden biraz zordur
const MID = 50; // ilk filo burada biter; sonrasında fiyat daha yumuşak artar
const LATE_COST = 2.05;
const FAR = 100; // 100'den sonra fiyat kazançla aynı hızda artar: son 100 seviye uzundur ama tıkanmaz
const FAR_COST = 2;
// Her seviye bir öncekinin ~2 katı kazandırır, fiyatı ise 2.2 katıdır (50'den sonra LATE_COST, 100'den sonra FAR_COST): ilerleme yavaşça zorlaşır ama tıkanmaz.
export const coinRate = (l) => (Number(l) >= 1 ? 5 * Math.pow(2, Number(l) - 1) - 2 : 0);
const rateMs = (l) => 4500 - (2500 * (Math.min(MID, Number(l)) - 1)) / (MID - 1); // kazanç hesabının tur süresi. Lv.1: 4.5 sn, Lv.50 ve sonrası: 2 sn
export const coinPerSecond = (l) => coinRate(l) / (rateMs(l) / 1000);
// Pistteki tur süresi. Gemi büyüdükçe kısalır; ayrıca en yüksek geminin her seviye gerisindeki gemi %2,5 daha yavaş yüzer (en çok %36): büyük gemi küçüğü
// göz önünde geçer, fark abartılı olmaz. Hız kazancı değiştirmez: tur başına ödeme, saniyelik kazanç ile tur süresinin çarpımıdır.
export const getLapMs = (l, top) => (rateMs(l) - 600 * (Math.min(FIRST_PORT, Math.max(MID, Number(l))) - MID) / (FIRST_PORT - MID)) * (1 + Math.min(0.36, 0.025 * Math.max(0, top - l)));
export const lapPay = (l, top) => coinPerSecond(l) * getLapMs(l, top) / 1000;
export const getShipCost = (level, pCount) => Math.floor(50 * Math.pow(2.2, Math.min(MID, Number(level)) - 1) * Math.pow(LATE_COST, Math.max(0, Math.min(FAR, Number(level)) - MID)) * Math.pow(FAR_COST, Math.max(0, Number(level) - FAR)) * Math.pow(PORT_COST, Math.max(0, Number(level) - FIRST_PORT)) * Math.pow(1.15, pCount));

// Satılan geminin altını: marketin ilk fiyatının onda biri. Yer açmak içindir, kazanç yolu değildir; sıralama puanına ve görevlere sayılmaz.
// Marketin en ucuz hâlinin bile çok altında kalmalı, yoksa al-sat kâr eder.
export const SELL_RATE = 0.1;
export const sellPrice = (level) => Math.floor(getShipCost(level, 0) * SELL_RATE);

// Filonun güçlendirmesiz saniyelik kazancı. Gemiler pistte olmasa da sayılır ve en iyi gemiye göre bir taban vardır:
// gemileri pistten çekerek elmasın fiyatı düşürülemez.
export const fleetIncome = (levels, topLevel, bonus = 0) => Math.max(
  levels.reduce((s, l) => s + coinPerSecond(l), 0),
  coinPerSecond(topLevel) * 1.5,
) * (1 + bonus / 100);

// Altınla elmas: [elmas, kaç dakikalık kazanç]. Bütün güçlendirmeler en ucuz paketten birlikte açılınca 1 elmas ~48 saniyelik
// kazanç getirir; başlangıç fiyatı bunun altındadır (21-24 sn). Sınırsız altın-elmas-altın döngüsünü artan fiyat önler:
// alınan her elmas fiyatı 1/20 artırır, oynanan her 150 saniye bir elmaslık artışı geri alır. heat: henüz geri alınmamış elmas sayısı
export const GEM_PACKS = [[5, 2, 'Bir Tutam Elmas'], [15, 5.5, 'Elmas Kesesi'], [40, 14, 'Elmas Sandığı']];
export const GEM_COOL_MS = 150 * 1000;
export const gemFactor = (heat) => 1 + heat / 20;
export const goldForGems = (minutes, income, heat = 0) => Math.ceil(income * 60 * minutes * gemFactor(heat));

// --- Elmas turu --- pistteki en yüksek gemi (yalnızca biri) her GEM_LAPS turda elmas getirir (çift olmalı, GemLap.js): Lv.80'den sonra 1, Bereket Boynuzu hazinesi her seviyede 1 ekler
export const GEM_LAPS = 50;
export const GEM_LAP_FROM = 80;
export const lapGems = (maxLevel, extra = 0) => (maxLevel >= GEM_LAP_FROM ? 1 : 0) + extra;
// Bu seviyelere ilk kez ulaşınca bir kez verilen elmas: her 10 seviyede 10'dan 26'ya yavaşça büyür, limanların son gemilerinde daha fazlası
export const MILESTONES = { ...Object.fromEntries(Array.from({ length: MAX_LEVEL / 10 }, (_, i) => [(i + 1) * 10, 10 + Math.floor(i / 3)])), 200: 100, 300: 125, 400: 150, 450: 175, 500: 250 };

// --- Çark --- weight: yüzde şans (toplam 100). treasure: hazine çarkını, elit: elit hazine çarkını, sandik: içinden tema çıkan çark sandığını açar (items.js, skins.js). Altın ödülü filoyla büyür (base: Lv.5'teki miktar).
// Geri gelen elmas ile altın ve güçlendirmenin elmas karşılığı birlikte SPIN_COST'un altında kalmalı, yoksa üst üste çeviren kâr eder; tools/denge.mjs bunu yazar.
// trol: %13 şansla boş ya da martı gelir.
export const SPIN_COST = 5;
export const FREE_TRIAL = 5; // çarkı ilk kez çevirene hediye; SpinWheel.js SERIES kadar
export const spinCoins = (base, maxLevel) => Math.floor(base * Math.max(1 / 3, coinRate(maxLevel) / coinRate(5)));
export const SPIN_PRIZES = [
  { type: 'coin', base: 1500, weight: 22.5, rarity: 'sik' }, // elit dilimi büyüdükçe payı buradan gider: yan yana dururlar, çarkın geri kalanı kıpırdamaz
  { type: 'elit', weight: 0.5, rarity: 'elit' },
  { type: 'diamond', val: 3, weight: 12, rarity: 'sik' },
  { type: 'marti', val: 2, weight: 4, rarity: 'trol' }, // martı elmas kapar
  { type: 'income', val: 45e3, weight: 5.5, rarity: 'nadir' },
  { type: 'coin', base: 3000, weight: 19, rarity: 'sik' },
  { type: 'diamond', val: 50, weight: 1.5, rarity: 'efsane' },
  { type: 'speed', val: 45e3, weight: 9, rarity: 'nadir' },
  { type: 'bos', weight: 9, rarity: 'trol' }, // eski çizme: hiçbir şey vermez
  { type: 'sandik', weight: 4, rarity: 'tema' },
  { type: 'coin', base: 7500, weight: 8, rarity: 'sik' },
  { type: 'ship', below: 2, weight: 3, rarity: 'nadir' }, // üst seviyelerde çarkın en değerli dilimi, artırma; en yüksek geminin 2 seviye altında bir gemi
  { type: 'treasure', weight: 2, rarity: 'hazine' },
];

// Elit hazine çarkı çıkmadan geçen her ELITE_EVERY çevirişte şansı ELITE_STEP puan artar; çıkınca başa döner. dry: son elitten beri çevriliş sayısı
export const ELITE_EVERY = 10;
export const ELITE_STEP = 0.1;
const ELITE_MAX = 10;
export const eliteChance = (dry) => Math.min(ELITE_MAX, Math.round((0.5 + ELITE_STEP * Math.floor((Number(dry) || 0) / ELITE_EVERY)) * 10) / 10);
export const spinPrizes = (dry = 0) => SPIN_PRIZES.map((p, i) => (p.type === 'elit' ? { ...p, weight: eliteChance(dry) } : i === 0 ? { ...p, weight: p.weight + 0.5 - eliteChance(dry) } : p));

const pick = (list, rnd) => { let x = rnd * list.reduce((s, p) => s + p.weight, 0); return list.find((p) => (x -= p.weight) < 0) || list[0]; };

// --- Günlük görev sandığı --- her zaman biraz altın ve listeden bir sürpriz. weight: yüzde şans; değerli olanlar bilerek düşük.
// seconds: kaç saniyelik kazanç, below: en yüksek geminin kaç seviye altı
export const BOX_PRIZES = [
  { type: 'coin', seconds: 120 },
  { type: 'speed', val: 120e3, weight: 28 },
  { type: 'income', val: 60e3, weight: 26 },
  { type: 'ship', below: 4, weight: 23 },
  { type: 'diamond', val: 5, weight: 14 },
  { type: 'coin', seconds: 480, weight: 6 },
  { type: 'diamond', val: 20, weight: 2 },
  { type: 'ship', below: 2, weight: 1 },
];
// extra: Dört Yapraklı Yonca hazinesinin eklediği sürpriz sayısı
export const rollBox = (rnd = Math.random(), extra = 0) => {
  const list = BOX_PRIZES.filter((p) => p.weight);
  return [BOX_PRIZES[0], pick(list, rnd), ...Array.from({ length: extra }, () => pick(list, Math.random()))];
};

// --- Sen yokken kazanç --- filonun güçlendirmesiz kazancının küçük bir kısmı, sınırlı süre için. Sıralama puanına ve görevlere sayılmaz.
// Bir gece (10 saat) uzak kalmak 2 saatlik kazanç eder: yaklaşık 1-3 seviye (tools/denge.mjs yazar).
export const START_GEMS = 50; // yeni oyuncunun elması
// Uzun süre girmeyen kaptana dönünce verilen hediye. minutes: kaç dakikalık altın (sıralamaya eklenmez), boost: 5x altın ve 5x hızın süresi.
// offline: ayrı kaldığı sırada internetsiz bundan uzun oynadıysa aslında ayrı kalmamıştır, hediye gelmez
export const RETURN = { after: 3 * 864e5, gems: 25, minutes: 20, boost: 5 * 60e3, offline: 10 * 60e3 };
export const AWAY_RATE = 0.2;
export const AWAY_MAX_MS = 10 * 3600e3;
export const AWAY_MIN_MS = 5 * 60e3; // bundan kısa ayrılık sayılmaz
export const awayGold = (levels, ms, bonus = 0, maxMs = AWAY_MAX_MS) => (ms < AWAY_MIN_MS ? 0 : Math.floor(levels.reduce((s, l) => s + coinPerSecond(l), 0) * (1 + bonus / 100) * AWAY_RATE * Math.min(ms, maxMs) / 1e3));

// --- Güçlendirme menüsü --- [dakika, elmas]. Etiketteki indirim, dakikası base elmas olan ana ekran düğmesine göre hesaplanır: indirimli fiyat etiketsiz kalmaz
export const BOOSTS = {
  speed: { base: 5, packs: [[2, 10], [5, 18], [10, 32]] },
  income: { base: 10, packs: [[2, 20], [5, 45], [10, 80]] },
  // İlerlemeyi en çok sandıklar belirler: hiç kapanmayan 2x sandık 500 seviyeyi ~73 saatten ~45 saate indirir (5x altın ~64'e), fiyatı bu yüzden yüksektir
  sandik: { base: 8, packs: [[2, 16], [5, 36], [10, 64]] },
  korsan: { base: 2, packs: [[5, 9], [10, 16], [20, 28]] },
  barut: { base: 3, packs: [[3, 9], [10, 25], [20, 42]] },
};
export const EXTRAS = { sandik: 2, korsan: 4, barut: 2 }; // sandık kaç kat sık iner, korsan baskını kaç kat sık olur (kaptanlar ve filo değil), top kaç kat güçlü vurur
export const boostSale = (type, minutes, cost) => Math.floor((1 - cost / (minutes * BOOSTS[type].base)) * 100 + 1e-9); // yüzde

// --- Oyuncu seviyesi --- en çok LEVEL_CAP. Her seviyede elmas ve altın; beşin katlarında ayrıca LEVEL_BOOST kadar 5x altın, onun katlarında bol elmas
export const LEVEL_CAP = 100;
const STEEP = 18; // bu seviyeye kadar her seviye %50, sonra %3 daha fazla XP ister: son gemilere yaklaşan kaptan 100. seviyeye varır (tools/gorev.mjs playerLevel satırı)
export const xpNeed = (level) => Math.floor(200 * Math.pow(1.5, Math.min(STEEP, level) - 1) * Math.pow(1.03, Math.max(0, level - STEEP)));
// Seviye sınırı gelmeden önceki kayıtların XP'si: seviye aynı kalır, çubuğun doluluğu yeni ölçüye çevrilir; yoksa onlarca seviye birden atlanırdı
export const convertXp = (level, xp) => (level <= STEEP ? xp : Math.floor(Math.min(0.99, xp / (200 * Math.pow(1.5, level - 1))) * xpNeed(level)));
export const levelGems = (level) => (level >= LEVEL_CAP ? 250 : level % 10 === 0 ? 20 + level / 2 : level % 5 === 0 ? 10 + level / 5 : 4 + Math.floor(level / 20));
export const LEVEL_BOOST = 60e3;

// --- Denizaltı teklifleri --- normal fiyatın %40-60 altında. Gemi ve sandıklar oyuncunun o anki market fiyatından hesaplanır.
const GEM_SECONDS = 24; // 1 dakikalık 5x altın düğmesinde 1 elmasın getirdiği kazanç (sn)
const DEAL = 0.4;
const MIN_SHIP_DEAL = 3; // değeri bundan az elmas eden gemi (ilk seviyeler) teklif edilmez, pahalıya gelirdi
const MAX_SHIP_DEAL = 10;

// marketRate: Tüccar Mührü indirimi
export const makeOffers = ({ maxLevel, income, purchaseCounts, gemHeat = 0, marketRate = 1 }) => {
  const list = [
    { icon: 'roket', title: 'Rüzgârın Gücü', desc: '3 dakika 2x hız', cost: 5, normal: 15, slots: 0, speed: 180e3 },
    { icon: 'kese', title: 'Korsan Hazinesi', desc: '1 dakika 5x altın', cost: 6, normal: 10, slots: 0, income: 60e3 },
    { icon: 'simsek', title: 'Fırtına Paketi', desc: '1 dakika 5x altın ve 2x hız birlikte', cost: 8, normal: 15, slots: 0, income: 60e3, speed: 60e3 },
    { icon: 'elmas', title: 'Elmas Takası', desc: '5 elmas', gold: goldForGems(GEM_PACKS[0][1] * 0.75, income, gemHeat), normal: goldForGems(GEM_PACKS[0][1], income, gemHeat), slots: 0, gems: 5 },
  ];
  const ships = (count, back, make) => {
    const level = maxLevel - back;
    if (level < 1) return;
    const gold = Math.floor(getShipCost(level, purchaseCounts[level] || 0) * marketRate) * count;
    const cost = Math.round((gold / income / GEM_SECONDS) * DEAL);
    if (cost >= MIN_SHIP_DEAL) list.push({ ...make(level), cost: Math.min(MAX_SHIP_DEAL, cost), market: gold, slots: count });
  };
  ships(2, 2, (level) => ({ ship: level, title: 'Hızlı Filo', desc: `2 adet Seviye ${level} gemi`, cell: { level } }));
  ships(3, 3, (level) => ({ icon: 'sandik', title: 'Gizemli Sandıklar', desc: `3 sandık, her birinde Seviye ${level} gemi`, cell: { isChest: true, level } }));
  return list;
};
export const canTake = (o, { coins, diamonds, freeSlots }) => (o.gold ? coins >= o.gold : diamonds >= o.cost) && freeSlots >= o.slots;
// Oyuncunun o an alabileceği tekliflerden biri; aynısı üst üste gelmez.
// s: { maxLevel, income, purchaseCounts, gemHeat, coins, diamonds, freeSlots }, last: önceki teklifin adı
export const pickOffer = (s, last, rnd = Math.random()) => {
  const all = makeOffers(s);
  const able = all.filter((o) => canTake(o, s));
  const pool = able.length ? able : all;
  const fresh = pool.filter((o) => o.title !== last);
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rnd * from.length)];
};
