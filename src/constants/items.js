// Hazineler: ana çarkın "Hazine çarkı" ve "Elit hazine çarkı" dilimleri (economy.js) ikinci bir çark açar, hazine oradan çıkar. Kalıcıdır; aynısı yine çıkarsa again kadar elmas verir: nadir olan daha çok.
// chance: kendi çarkındaki yüzde şans (iki çarkta da toplam 100; ne kadar güçlüyse o kadar nadir), bonus: yüzde altın artışı, effect: altın dışındaki etkisi, elit: elit hazine çarkından çıkar.
// Aynı işi yapan iki hazineden güçlü olanın şansı hep daha düşüktür; tools/hazine.mjs bunu ve toplamları sınar.
// Altın bonuslarının toplamı %84 (normal 14, elit 70). Sunucudaki puan sınırı (egri.js) hazine ve tema için birlikte yer ayırır: toplam %88'i geçmemeli.
export const ITEMS = [
  { key: 'kolye', name: 'Mercan Kolye', chance: 9, again: 25, bonus: 2 },
  { key: 'can', name: 'Gemi Çanı', chance: 8, again: 25, effect: 'Sen yokken kazanç %10 fazla' },
  { key: 'pusula', name: 'Gümüş Pusula', chance: 7.5, again: 25, bonus: 3 },
  { key: 'kurek', name: 'Çapraz Kürekler', chance: 7.5, again: 25, effect: 'Sen yokken kazanç 1 saat daha sürer' },
  { key: 'yelken', name: 'Rüzgâr Yelkeni', chance: 6.5, again: 25, effect: 'Güçlendirme %5 uzun' },
  { key: 'gulle', name: 'Demir Gülleler', chance: 6, again: 25, effect: 'Korsana ve kaptanlara vuruşun %20 güçlü' },
  { key: 'sapka', name: 'Tüylü Şapka', chance: 6, again: 25, effect: 'Pablo kazanınca %5 fazla getirir' },
  { key: 'halat', name: 'Gemici Halatı', chance: 6, again: 25, effect: 'Kaçan korsan %25 az altın çalar' },
  { key: 'ag', name: 'Balık Ağı', chance: 5.5, again: 30, effect: 'Sandıklar %4 sık gelir' },
  { key: 'kabuk', name: 'Deniz Kabuğu', chance: 5.5, again: 30, effect: 'Korsan altını %15 fazla' },
  { key: 'denizyildizi', name: 'Deniz Yıldızı', chance: 5, again: 30, bonus: 4 },
  { key: 'terazi', name: 'Tüccar Terazisi', chance: 4.5, again: 30, effect: 'Market %2 ucuz' },
  { key: 'harita', name: 'Define Haritası', chance: 4, again: 35, effect: 'Pablo kazanınca %10 fazla getirir' },
  { key: 'dumen', name: 'Altın Dümen', chance: 4, again: 35, effect: 'Sen yokken kazanç %25 fazla' },
  { key: 'altincapa', name: 'Altın Çapa', chance: 3.5, again: 35, bonus: 5 },
  { key: 'barut', name: 'Barut Fıçısı', chance: 3, again: 40, effect: 'Korsana vuruşun 2 kat, kaptanlara 1,5 kat' },
  { key: 'kalkan', name: 'Kalyon Kalkanı', chance: 2.5, again: 40, effect: 'Korsanlar gemini batıramaz' },
  { key: 'kumsaati', name: 'Tılsımlı Kum Saati', chance: 2.5, again: 45, effect: 'Güçlendirme %15 uzun' },
  { key: 'durbun', name: 'Kaptanın Dürbünü', chance: 2, again: 50, effect: 'Sandıklar %15 sık gelir' },
  { key: 'muhur', name: 'Tüccar Mührü', chance: 1.5, again: 50, effect: 'Market %5 ucuz' },

  { key: 'defter', elit: true, name: 'Seyir Defteri', chance: 10.5, again: 60, effect: '%20 fazla XP kazanırsın' },
  { key: 'kilic', elit: true, name: 'Kaptan Kılıcı', chance: 8, again: 60, effect: 'Korsan altını %50 fazla' },
  { key: 'hayaletbayrak', elit: true, name: 'Hayalet Bayrak', chance: 9, again: 60, effect: 'Kaçan korsan altın çalamaz' },
  { key: 'karatop', elit: true, name: 'Kara Top', chance: 7.5, again: 60, effect: 'Kaptanlara vuruşun %30 güçlü' },
  { key: 'aytasi', elit: true, name: 'Ay Taşı', chance: 7.5, again: 60, bonus: 8 },
  { key: 'anka', elit: true, name: 'Anka Tüyü', chance: 6.5, again: 60, effect: 'Sen yokken kazanç %40 fazla' },
  { key: 'arp', elit: true, name: 'Denizkızı Arpı', chance: 6, again: 75, effect: 'Sen yokken kazanç 4 saat daha sürer' },
  { key: 'inci', elit: true, name: 'Kraken İncisi', chance: 6, again: 75, bonus: 10 },
  { key: 'tac', elit: true, name: 'Okyanus Tacı', chance: 5, again: 85, bonus: 12 },
  { key: 'sise', elit: true, name: 'Fırtına Şişesi', chance: 5, again: 85, effect: 'Güçlendirme %20 uzun' },
  { key: 'kanca', elit: true, name: 'Korsan Kancası', chance: 4.5, again: 85, effect: 'Korsandan gemi ve bonus daha sık çıkar' },
  { key: 'nisan', elit: true, name: 'Amiral Nişanı', chance: 4, again: 90, effect: 'Yendiğin her kaptan +5 elmas verir' },
  { key: 'duduk', elit: true, name: 'Altın Düdük', chance: 4, again: 90, effect: 'Sandıklar %10 sık gelir' },
  { key: 'yonca', elit: true, name: 'Dört Yapraklı Yonca', chance: 3.5, again: 100, effect: 'Günlük sandıkta 1 sürpriz daha' },
  { key: 'ejder', elit: true, name: 'Ejder Yakutu', chance: 3.5, again: 110, bonus: 15 },
  { key: 'yuzuk', elit: true, name: 'Zümrüt Yüzük', chance: 3, again: 110, effect: 'Market %8 ucuz' },
  { key: 'pervane', elit: true, name: 'Altın Pervane', chance: 2.5, again: 125, effect: 'Elmas turu 4 tur kısa' },
  { key: 'disli', elit: true, name: 'Poseidon\'un Mızrağı', chance: 1.5, again: 200, bonus: 25 },
  { key: 'boynuz', elit: true, name: 'Bereket Boynuzu', chance: 1.5, again: 200, effect: 'Elmas turunda +1 elmas' },
  { key: 'fener', elit: true, name: 'Hayalet Fener', chance: 1, again: 250, effect: 'Sandık gemisi +1 seviye' }, // en güçlüsü: benzetimde tek başına oyunu yarıya yakın kısaltır
];
export const NORMALS = ITEMS.filter((it) => !it.elit);
export const ELITES = ITEMS.filter((it) => it.elit);
// Çarktaki sıra: geniş ve ince dilimler dönüşümlü dizilir, inceler yan yana kalıp okunmaz olmasın
export const onWheel = (list) => { const s = [...list].sort((a, b) => b.chance - a.chance), half = Math.ceil(s.length / 2); return s.slice(0, half).flatMap((it, i) => [it, s[half + i]]).filter(Boolean); };
export const isElite = (key) => ELITES.some((it) => it.key === key); // çıkınca bütün ekranda kutlanır (EliteShow.js)
export const itemBonus = (owned) => ITEMS.reduce((s, it) => s + (owned.includes(it.key) ? it.bonus || 0 : 0), 0);
export const itemText = (it) => it.effect || `Altın +%${it.bonus}`;

const has = (owned, key, n) => (owned.includes(key) ? n : 0);
export const chestSpeed = (owned) => 1 - has(owned, 'durbun', 0.15) - has(owned, 'duduk', 0.1) - has(owned, 'ag', 0.04); // sandık aralığının katı
export const boostLength = (owned) => 1 + has(owned, 'sise', 0.2) + has(owned, 'kumsaati', 0.15) + has(owned, 'yelken', 0.05);
export const marketRate = (owned) => 1 - has(owned, 'yuzuk', 0.08) - has(owned, 'muhur', 0.05) - has(owned, 'terazi', 0.02);
export const chestLevel = (owned) => has(owned, 'fener', 1);
export const hitPower = (owned) => (1 + has(owned, 'barut', 1)) * (1 + has(owned, 'gulle', 0.2));
export const bossPower = (owned) => (1 + has(owned, 'barut', 0.5)) * (1 + has(owned, 'gulle', 0.2)) * (1 + has(owned, 'karatop', 0.3)); // kaptanların zırhı barutun bir kısmını keser
export const bossExtra = (owned) => has(owned, 'nisan', 5); // yenilen kaptanın verdiği ek elmas
export const lootRate = (owned) => 1 + has(owned, 'kilic', 0.5) + has(owned, 'kabuk', 0.15); // korsandan çıkan altının katı
export const stealRate = (owned) => (owned.includes('hayaletbayrak') ? 0 : 1 - has(owned, 'halat', 0.25)); // kaçan korsanın çaldığı altının katı
export const scoutMap = (owned) => (10 * has(owned, 'harita', 1) + 5 * has(owned, 'sapka', 1)) / 100; // Keşifçi Pablo'nun kazancına eklenen pay
export const awayBoost = (owned) => 1 + has(owned, 'anka', 0.4) + has(owned, 'dumen', 0.25) + has(owned, 'can', 0.1);
export const awayHours = (owned) => has(owned, 'arp', 4) + has(owned, 'kurek', 1);
export const extraLapGems = (owned) => has(owned, 'boynuz', 1); // elmas turu (economy.js GEM_LAPS)
export const lapCut = (owned) => has(owned, 'pervane', 4); // elmas turu bu kadar tur kısalır; çift olmalı (GemLap.js)
export const xpRate = (owned) => 1 + has(owned, 'defter', 0.2);
export const boxExtra = (owned) => has(owned, 'yonca', 1);
export const isHooked = (owned) => owned.includes('kanca');
export const isShielded = (owned) => owned.includes('kalkan');
// 0.001 -> "%0,001"
export const formatChance = (x) => `%${x.toLocaleString('tr-TR', { maximumFractionDigits: 3 })}`;
