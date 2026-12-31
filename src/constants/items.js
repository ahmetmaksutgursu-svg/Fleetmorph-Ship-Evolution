// Hazineler: ana çarkın "Hazine çarkı" dilimi (economy.js) ikinci bir çark açar, hazine oradan çıkar. Kalıcıdır; aynısı yine çıkarsa again kadar elmas verir: nadir olan daha çok.
// chance: hazine çarkındaki yüzde şans (toplam 100; ne kadar güçlüyse o kadar nadir), bonus: yüzde altın artışı, effect: altın dışındaki etkisi.
// Altın bonuslarının toplamı %58. Sunucudaki puan sınırı (egri.js) hazine ve tema için birlikte %113'e yer ayırır, tema en çok %25 ekler: toplam %88'i geçmemeli.
// Sıra çarktaki sıradır: ince dilimler genişlerin arasında durur.
export const ITEMS = [
  { key: 'pusula', name: 'Gümüş Pusula', chance: 17.5, again: 50, bonus: 3 },
  { key: 'inci', name: 'Kraken İncisi', chance: 1.2, again: 250, bonus: 10 },
  { key: 'harita', name: 'Define Haritası', chance: 14, again: 50, effect: 'Pablo kazanınca %10 fazla getirir' },
  { key: 'yonca', name: 'Dört Yapraklı Yonca', chance: 1.5, again: 200, effect: 'Günlük sandıkta 1 sürpriz daha' },
  { key: 'kumsaati', name: 'Tılsımlı Kum Saati', chance: 5, again: 90, effect: 'Güçlendirme %15 uzun' },
  { key: 'ejder', name: 'Ejder Yakutu', chance: 0.7, again: 350, bonus: 15 },
  { key: 'kalkan', name: 'Kalyon Kalkanı', chance: 11, again: 60, effect: 'Korsanlar gemini batıramaz' },
  { key: 'disli', name: 'Poseidon\'un Mızrağı', chance: 0.4, again: 500, bonus: 25 },
  { key: 'barut', name: 'Barut Fıçısı', chance: 13, again: 50, effect: 'Korsana vuruşun 2 kat, kaptanlara 1,5 kat' },
  { key: 'boynuz', name: 'Bereket Boynuzu', chance: 1.1, again: 300, effect: 'Elmas turunda +1 elmas' },
  { key: 'altincapa', name: 'Altın Çapa', chance: 7.5, again: 70, bonus: 5 },
  { key: 'fener', name: 'Hayalet Fener', chance: 1.5, again: 200, effect: 'Sandık gemisi +1 seviye' },
  { key: 'durbun', name: 'Kaptanın Dürbünü', chance: 10.5, again: 60, effect: 'Sandıklar %15 sık gelir' },
  { key: 'kanca', name: 'Korsan Kancası', chance: 1.8, again: 150, effect: 'Korsandan gemi ve bonus daha sık çıkar' },
  { key: 'muhur', name: 'Tüccar Mührü', chance: 3.5, again: 100, effect: 'Market %5 ucuz' },
  { key: 'arp', name: 'Denizkızı Arpı', chance: 1.8, again: 150, effect: 'Sen yokken kazanç 4 saat daha sürer' },
  { key: 'dumen', name: 'Altın Dümen', chance: 8, again: 70, effect: 'Sen yokken kazanç %25 fazla' },
];
// again'in şansla ağırlıklı ortalaması 76 elmastır. 100 iken her şeyi toplamış oyuncu 4 elmaslık çarkta saatlerin üçte birini kârla bitiriyordu
export const ELITE = 2; // şansı bundan az olan hazine çıkınca bütün ekranda kutlanır (EliteShow.js)
export const isElite = (key) => ITEMS.some((it) => it.key === key && it.chance < ELITE);
export const itemBonus = (owned) => ITEMS.reduce((s, it) => s + (owned.includes(it.key) ? it.bonus || 0 : 0), 0);
export const itemText = (it) => it.effect || `Altın +%${it.bonus}`;
export const chestSpeed = (owned) => (owned.includes('durbun') ? 0.85 : 1); // sandık aralığının katı
export const boostLength = (owned) => (owned.includes('kumsaati') ? 1.15 : 1);
export const marketRate = (owned) => (owned.includes('muhur') ? 0.95 : 1);
export const chestLevel = (owned) => (owned.includes('fener') ? 1 : 0);
export const hitPower = (owned) => (owned.includes('barut') ? 2 : 1);
export const bossPower = (owned) => (owned.includes('barut') ? 1.5 : 1); // kaptanların zırhı barutun bir kısmını keser
export const scoutMap = (owned) => (owned.includes('harita') ? 0.1 : 0); // Keşifçi Pablo'nun kazancına eklenen pay
export const awayBoost = (owned) => (owned.includes('dumen') ? 1.25 : 1);
export const extraLapGems = (owned) => (owned.includes('boynuz') ? 1 : 0); // elmas turu (economy.js GEM_LAPS)
export const awayHours = (owned) => (owned.includes('arp') ? 4 : 0);
export const boxExtra = (owned) => (owned.includes('yonca') ? 1 : 0);
export const isHooked = (owned) => owned.includes('kanca');
export const isShielded = (owned) => owned.includes('kalkan');
// 0.001 -> "%0,001"
export const formatChance = (x) => `%${x.toLocaleString('tr-TR', { maximumFractionDigits: 3 })}`;
