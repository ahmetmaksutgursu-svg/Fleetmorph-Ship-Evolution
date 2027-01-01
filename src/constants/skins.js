// Deniz temaları (tema mağazası). Tema yalnızca görünümü, süsleri ve varsa müziği değiştirir. Avantaj temadan değil bulunulan limandan gelir:
// ports.js'teki limanın kendi temasının perks'i, ekranda hangi tema olursa olsun işler.
// Resimleri tools/temalar.py üretir. perks (yalnızca liman temalarında): bonus: altın +%, chest: sandıklar %... sık, loot: korsan altını +%,
// boost: güçlendirme süresi +%, laps: elmas turunun uzunluğu, spin: çarkın elmas fiyatı. star: temanın mağazada ve sandıkta açıldığı yıldız (ports.js starsOf).
// Altın bonusu artarsa sunucudaki puan sınırı (egri.js) da gözden geçirilmeli. Çark 4 elmasın altına inmemeli: çarktan dönen saf elmas (2,38) bunu geçerse sınırsız elmas olur.
export const DEFAULT_SKIN = 'mercan';
export const SKINS = [
  // Liman temaları (ports.js): satılmaz, o limana varınca gelir. Her biri bir öncekinden her bakımdan iyidir ve yeni bir avantaj ekler
  { key: 'mercan', name: 'Mercan Adası', tier: 'liman', port: 1, cost: 0, note: 'Yolculuğun başladığı deniz', perks: { bonus: 5, chest: 5 } },
  { key: 'zumrut', name: 'Zümrüt Lagün', tier: 'liman', port: 2, cost: 0, note: 'Işıldayan ormanın sakladığı su', perks: { bonus: 30, chest: 8, loot: 40 } },
  { key: 'kristal', name: 'Kristal Koy', tier: 'liman', port: 3, cost: 0, note: 'Suyun içinden yükselen dev kristaller', perks: { bonus: 45, chest: 10, loot: 60, boost: 15 } },
  { key: 'gokyuzu', name: 'Gök Limanı', tier: 'liman', port: 4, cost: 0, note: 'Bulutların üstünde yüzen adalar', perks: { bonus: 60, chest: 12, loot: 80, boost: 20, laps: 46 } },
  { key: 'sonsuz', name: 'Sonsuzluk Limanı', tier: 'liman', port: 5, cost: 0, note: 'Yıldızların denize değdiği yer', perks: { bonus: 80, chest: 15, loot: 100, boost: 30, laps: 40, spin: 4 } },
  { key: 'atlantis', name: 'Kayıp Atlantis', tier: 'efsanevi', cost: 100, star: 2, note: 'Berrak suyun altında batık bir şehir', perks: {} },
  { key: 'kutup', name: 'Kutup Işıkları', tier: 'efsanevi', cost: 100, star: 1, note: 'Buzların üstünde dans eden gökyüzü', perks: {} },
  { key: 'galaksi', name: 'Galaksi Okyanusu', tier: 'efsanevi', cost: 100, star: 4, note: 'Halkalı gezegenin altında sessiz bir gece', perks: {} },
  { key: 'volkan', name: 'Volkanın Kalbi', tier: 'efsanevi', cost: 100, star: 3, note: 'Akkor lavın ve bazaltın arasında', perks: {} },
  { key: 'mehtap', name: 'Mehtap', tier: 'destansi', cost: 50, star: 3, note: 'Işıldayan kıyılar, yakamozlu bir gece', perks: {} },
  { key: 'buzul', name: 'Buzul Denizi', tier: 'destansi', cost: 50, star: 4, note: 'Karlı adalar, yüzen buz levhaları', perks: {} },
  { key: 'gunbatimi', name: 'Günbatımı Körfezi', tier: 'destansi', cost: 50, star: 1, note: 'Altın kumsallar, mor bir ufuk', perks: {} },
  { key: 'sakura', name: 'Sakura Körfezi', tier: 'destansi', cost: 50, star: 0, note: 'Suya dökülen kiraz çiçekleri', perks: {} },
  { key: 'hayalet', name: 'Hayalet Koyu', tier: 'destansi', cost: 50, star: 2, note: 'Sisin içinde yeşil fenerler', perks: {} },
  { key: 'sonbahar', name: 'Sonbahar Kıyısı', tier: 'siradan', cost: 10, star: 0, note: 'Kızaran ağaçlar', perks: {} },
  { key: 'lavanta', name: 'Lavanta Koyu', tier: 'siradan', cost: 10, star: 0, note: 'Mor tarlalar', perks: {} },
  { key: 'vaha', name: 'Çöl Vahası', tier: 'siradan', cost: 10, star: 1, note: 'Altın kumullar', perks: {} },
  { key: 'yagmur', name: 'Yağmurlu Liman', tier: 'siradan', cost: 10, star: 2, note: 'Gri ve huzurlu', perks: {} },
  { key: 'seker', name: 'Şeker Adası', tier: 'siradan', cost: 10, star: 3, note: 'Çilekli sütün ortasında', perks: {} },
  { key: 'obsidyan', name: 'Obsidyan Koyu', tier: 'siradan', cost: 10, star: 4, note: 'Siyah kumlar, altın ağaçlar', perks: {} },
];
export const TIER_NAME = { efsanevi: 'Efsanevi', destansi: 'Destansı', siradan: 'Sıradan', liman: 'Liman' };
// Alınmış tema her zaman kullanılır; liman temaları satılmaz, diğerleri yıldızı yetmeyene kapalıdır
export const isLocked = (skin, owned, stars = 0) => !owned.includes(skin.key) && (skin.tier === 'liman' || (skin.star || 0) > stars);
export const hasMusic = (skin) => ['liman', 'efsanevi'].includes(skin.tier); // kendi müziği olanlar (utils/sound.js TRACKS)
export const ownedOnly = (keys) => (Array.isArray(keys) ? keys : []).filter((k) => SKINS.some((s) => s.key === k)); // kaldırılan temalar eski kayıttan düşer
export const skinOf = (key) => SKINS.find((s) => s.key === key) || SKINS[0];

export const countFeatured = (owned) => SKINS.filter((s) => s.cost > 10 && owned.includes(s.key)).length; // destansı ve efsanevi temaların sayısı

// Çark sandığı (economy.js SPIN_PRIZES 'sandik'): içinden bir tema çıkar. Önce türü seçilir (yüzde), sonra o türün temalarından biri.
// Çıkan tema zaten varsa mağaza fiyatının %30'unu verir (againGems).
export const againGems = (skin) => Math.floor(skin.cost * 0.3);
export const CHEST_ODDS = { siradan: 85, destansi: 12, efsanevi: 3 };
const inChest = (tier, stars) => SKINS.filter((s) => s.tier === tier && s.star <= stars);
// Yıldızı yetmediği için boş kalan türün payı bir alt türe geçer
export const chestOdds = (stars = 0) => (inChest('efsanevi', stars).length ? CHEST_ODDS : { siradan: CHEST_ODDS.siradan, destansi: CHEST_ODDS.destansi + CHEST_ODDS.efsanevi });
export const rollSkin = (stars = 0, a = Math.random(), b = Math.random()) => {
  const odds = chestOdds(stars);
  let x = a * 100;
  const tier = Object.keys(odds).find((t) => (x -= odds[t]) < 0) || 'siradan', list = inChest(tier, stars);
  return list[Math.floor(b * list.length)];
};

const TEXT = {
  bonus: (n) => ['altin', `Altın kazancı +%${n}`],
  laps: (n) => ['elmas', `Elmas turu ${n} turda`],
  spin: (n) => ['cark', `Çark ${n} elmas`],
  boost: (n) => ['simsek', `Güçlendirme %${n} uzun`],
  chest: (n) => ['sandik', `Sandıklar %${n} sık`],
  loot: (n) => ['korsan', `Korsan altını %${n} fazla`],
};
export const perkList = (skin) => Object.entries(skin.perks).map(([k, n]) => TEXT[k](n)); // [simge, yazı]

// Bulunulan limanın etkisi: bonus yüzde olarak, laps ve spin yoksa null, diğerleri kat sayı. key: limanın kendi teması
// port: binaların katkısı (harbor.js harborPerks), aynı adlı avantajlara eklenir
export const perksOf = (key, port = {}) => {
  const { perks } = skinOf(key);
  const sum = (k) => (perks[k] || 0) + (port[k] || 0);
  return { bonus: sum('bonus'), away: 1 + sum('away') / 100, chest: 1 - sum('chest') / 100, loot: 1 + sum('loot') / 100, boost: 1 + sum('boost') / 100, market: 1 - sum('market') / 100, laps: perks.laps || null, spin: perks.spin || null, power: 1 + (port.power || 0) / 100 };
};

// Temalar gelmeden önce yüksek seviyeye ulaşmış kaptanlara bir kez verilen elmas: Lv.50'de 20, Lv.80'de 80, Lv.100 ve sonrasında 160
export const veteranGems = (level) => (level < 50 ? 0 : 20 + 2 * Math.min(30, level - 50) + 4 * Math.max(0, Math.min(100, level) - 80));

// Ekran renkleri. path: pist çizgisi, arrow: yön okları, slot: boş ızgara yeri [zemin, kenar, artı], btn: yan düğme geçişi, edge: [kenar, alt kenar],
// top: üst çubuk, bottom: alt çubuk, card: alt çubuktaki karolar, base: resim inene kadarki zemin, line/wave: su çizgileri, fish: balıklar görünsün mü
const SEA = { line: 'rgba(150,230,255,.5)', wave: 'rgba(200,250,255,.45)', fish: true };
export const LOOKS = {
  zumrut: { card: { colors: ['#0F5A44', '#07352C'], edge: '#8DFFC4', back: 'rgba(6,42,34,.92)', line: 'rgba(141,255,196,.38)' }, path: 'rgba(190,255,150,.88)', glow: '#3FE08A', arrow: '#D6FFB0', slot: ['rgba(4,44,36,.22)', 'rgba(190,255,214,.38)', 'rgba(190,255,214,.55)'], btn: ['#1F9A6C', '#0E6248', '#063A2E'], edge: ['#9CF5C0', '#02241C'], top: ['rgba(4,38,30,.95)', 'rgba(8,58,44,.72)'], bottom: ['rgba(3,28,22,0)', 'rgba(3,28,22,.95)', '#021C16'], base: '#0c6a58', line: 'rgba(190,255,220,.55)', wave: 'rgba(200,255,230,.5)', fish: true },
  kristal: { card: { colors: ['#5A2C9A', '#33165E'], edge: '#F0B8FF', back: 'rgba(44,18,84,.92)', line: 'rgba(240,184,255,.4)' }, path: 'rgba(255,214,255,.88)', glow: '#D060FF', arrow: '#FFE0FF', slot: ['rgba(40,14,84,.24)', 'rgba(244,206,255,.4)', 'rgba(244,206,255,.58)'], btn: ['#9A52DC', '#6430A4', '#381868'], edge: ['#F2C2FF', '#1C0A3A'], top: ['rgba(38,14,74,.95)', 'rgba(62,26,112,.72)'], bottom: ['rgba(28,10,58,0)', 'rgba(28,10,58,.95)', '#1C0A3E'], base: '#4a2c9a', line: 'rgba(240,214,255,.55)', wave: 'rgba(240,220,255,.5)', fish: true },
  gokyuzu: { card: { colors: ['#2F78C4', '#18508E'], edge: '#FFE7A6', back: 'rgba(20,70,126,.92)', line: 'rgba(255,231,166,.45)' }, path: 'rgba(255,196,72,.96)', glow: '#1F6DB8', arrow: '#FFD667', slot: ['rgba(18,76,140,.24)', 'rgba(255,255,255,.6)', 'rgba(255,255,255,.78)'], btn: ['#58B0EC', '#2C7CC2', '#17508C'], edge: ['#FFF2C8', '#0B3560'], top: ['rgba(18,66,120,.95)', 'rgba(32,96,160,.74)'], bottom: ['rgba(14,56,106,0)', 'rgba(14,56,106,.94)', '#0D3866'], base: '#5fb0e6', line: null, wave: null, fish: false },
  sonsuz: { card: { colors: ['#3A2A6E', '#1A1240'], edge: '#FFD98A', back: 'rgba(24,16,58,.93)', line: 'rgba(255,217,138,.45)' }, path: 'rgba(255,222,140,.92)', glow: '#FFB43A', arrow: '#FFEDBE', slot: ['rgba(16,10,44,.30)', 'rgba(255,224,160,.4)', 'rgba(255,230,176,.6)'], btn: ['#6A48B8', '#3E2882', '#1E1248'], edge: ['#FFDC94', '#0C0626'], top: ['rgba(14,9,40,.96)', 'rgba(32,20,74,.76)'], bottom: ['rgba(9,5,28,0)', 'rgba(9,5,28,.95)', '#09051C'], base: '#1c1450', line: 'rgba(255,230,180,.45)', wave: 'rgba(214,200,255,.45)', fish: false },
  mercan: { card: { colors: ['#0F2547', '#0A192F'], edge: '#00E5FF', back: 'rgba(10,25,55,.9)', line: 'rgba(0,229,255,.3)' }, path: 'rgba(0,255,200,.7)', glow: '#00FFC8', arrow: '#00E5FF', slot: ['rgba(0,229,255,.05)', 'rgba(0,229,255,.2)', 'rgba(0,229,255,.3)'], btn: ['#2C6CB0', '#143F78', '#0C2650'], edge: ['#6FB4E8', '#071A38'], top: ['rgba(10,25,47,.95)', 'rgba(10,25,47,.7)'], bottom: ['rgba(4,15,35,0)', 'rgba(4,15,35,.95)', '#040F23'], base: '#0b78c4', ...SEA },
  gunbatimi: { card: { colors: ['#5E2458', '#37123C'], edge: '#FFC08A', back: 'rgba(66,22,68,.92)', line: 'rgba(255,192,138,.4)' }, path: 'rgba(255,238,190,.9)', glow: '#FF9A4D', arrow: '#FFF0B8', slot: ['rgba(60,16,66,.20)', 'rgba(255,226,170,.42)', 'rgba(255,236,196,.6)'], btn: ['#C2527A', '#7E2F6B', '#481A4E'], edge: ['#FFC08A', '#2A0C33'], top: ['rgba(58,18,62,.95)', 'rgba(84,28,76,.72)'], bottom: ['rgba(44,12,50,0)', 'rgba(44,12,50,.94)', '#2A0B33'], base: '#a04a80', line: 'rgba(255,236,190,.6)', wave: 'rgba(255,226,180,.55)', fish: true },
  mehtap: { card: { colors: ['#142A66', '#0A1743'], edge: '#8FC4FF', back: 'rgba(12,26,74,.92)', line: 'rgba(143,196,255,.35)' }, path: 'rgba(140,240,255,.75)', glow: '#36D6F0', arrow: '#A8F4FF', slot: ['rgba(120,190,255,.07)', 'rgba(140,210,255,.28)', 'rgba(160,220,255,.4)'], btn: ['#2B4C9C', '#172C6C', '#0A1743'], edge: ['#7FB2FF', '#050C28'], top: ['rgba(7,14,44,.96)', 'rgba(9,20,60,.72)'], bottom: ['rgba(4,9,32,0)', 'rgba(4,9,32,.95)', '#040920'], base: '#0e2a66', line: 'rgba(120,235,255,.55)', wave: 'rgba(150,240,255,.5)', fish: true },
  buzul: { card: { colors: ['#1D6490', '#0E3E60'], edge: '#CFF2FF', back: 'rgba(12,58,92,.92)', line: 'rgba(207,242,255,.4)' }, path: 'rgba(255,176,64,.96)', glow: '#0B4A86', arrow: '#FFC45A', slot: ['rgba(8,56,104,.20)', 'rgba(235,250,255,.5)', 'rgba(240,252,255,.65)'], btn: ['#4FA6CF', '#24719F', '#124466'], edge: ['#D6F4FF', '#08293F'], top: ['rgba(10,48,80,.95)', 'rgba(16,72,112,.72)'], bottom: ['rgba(7,38,66,0)', 'rgba(7,38,66,.94)', '#062540'], base: '#2378b4', line: 'rgba(235,250,255,.6)', wave: 'rgba(240,252,255,.6)', fish: true },
  volkan: { card: { colors: ['#571A12', '#2A0E0B'], edge: '#FF9A4A', back: 'rgba(48,16,13,.93)', line: 'rgba(255,154,74,.4)' }, path: 'rgba(255,214,120,.88)', glow: '#FF7A1A', arrow: '#FFDC7A', slot: ['rgba(10,4,6,.42)', 'rgba(255,170,90,.42)', 'rgba(255,190,120,.6)'], btn: ['#A63A1C', '#661C12', '#32100C'], edge: ['#FF9A4A', '#190605'], top: ['rgba(32,10,10,.96)', 'rgba(52,16,14,.76)'], bottom: ['rgba(20,6,6,0)', 'rgba(20,6,6,.95)', '#140606'], base: '#2a1012', line: null, wave: null, fish: false },
  galaksi: { card: { colors: ['#2C2750', '#17142F'], edge: '#B9B2DC', back: 'rgba(24,21,46,.92)', line: 'rgba(170,162,214,.3)' }, path: 'rgba(196,200,236,.6)', glow: '#6E68A8', arrow: '#CDD0F0', slot: ['rgba(150,146,200,.07)', 'rgba(170,166,214,.26)', 'rgba(190,186,226,.4)'], btn: ['#4A4378', '#302A56', '#1B1735'], edge: ['#8F87BE', '#0D0B1E'], top: ['rgba(14,12,32,.96)', 'rgba(20,17,44,.74)'], bottom: ['rgba(9,8,22,0)', 'rgba(9,8,22,.95)', '#090816'], base: '#17142f', line: null, wave: null, fish: false },
  atlantis: { card: { colors: ['#0F5560', '#08323C'], edge: '#FFD98A', back: 'rgba(6,44,52,.92)', line: 'rgba(255,217,138,.38)' }, path: 'rgba(255,222,150,.85)', glow: '#D9A23A', arrow: '#FFE6A8', slot: ['rgba(4,40,48,.20)', 'rgba(255,232,180,.36)', 'rgba(255,232,180,.52)'], btn: ['#1F8C92', '#0F5C68', '#073A46'], edge: ['#F0C874', '#03242C'], top: ['rgba(5,38,46,.95)', 'rgba(8,56,66,.72)'], bottom: ['rgba(3,28,36,0)', 'rgba(3,28,36,.95)', '#031C24'], base: '#0d5266', line: 'rgba(190,255,240,.55)', wave: 'rgba(200,255,244,.5)', fish: true },
  kutup: { card: { colors: ['#17406A', '#0B2442'], edge: '#7DF0C4', back: 'rgba(9,30,54,.92)', line: 'rgba(125,240,196,.38)' }, path: 'rgba(150,255,214,.85)', glow: '#2FC48A', arrow: '#B4FFE0', slot: ['rgba(6,20,44,.20)', 'rgba(170,240,226,.36)', 'rgba(170,240,226,.52)'], btn: ['#2C6694', '#184468', '#0B2742'], edge: ['#8CE8D0', '#051529'], top: ['rgba(7,22,44,.95)', 'rgba(10,34,62,.72)'], bottom: ['rgba(4,16,34,0)', 'rgba(4,16,34,.95)', '#041022'], base: '#0e2a4e', line: 'rgba(190,240,250,.55)', wave: 'rgba(190,250,236,.5)', fish: true },
  sakura: { card: { colors: ['#8A3F63', '#5A2442'], edge: '#FFD0DE', back: 'rgba(84,34,60,.92)', line: 'rgba(255,208,222,.38)' }, path: 'rgba(255,236,242,.85)', glow: '#E0608C', arrow: '#FFE3EB', slot: ['rgba(90,36,66,.20)', 'rgba(255,240,245,.36)', 'rgba(255,240,245,.52)'], btn: ['#D0719A', '#98466F', '#64284A'], edge: ['#FFD0DE', '#3A1228'], top: ['rgba(78,30,56,.95)', 'rgba(104,44,76,.72)'], bottom: ['rgba(66,24,46,0)', 'rgba(66,24,46,.95)', '#421630'], base: '#4595b2', line: 'rgba(255,250,252,.55)', wave: 'rgba(255,246,250,.5)', fish: true },
  hayalet: { card: { colors: ['#2C4A48', '#16292B'], edge: '#8DFFC0', back: 'rgba(18,34,36,.92)', line: 'rgba(141,255,192,.38)' }, path: 'rgba(164,255,206,.85)', glow: '#2FA870', arrow: '#B6FFD6', slot: ['rgba(8,20,24,.20)', 'rgba(176,236,208,.36)', 'rgba(176,236,208,.52)'], btn: ['#4A716C', '#2C4B4A', '#172C2E'], edge: ['#8FD8B4', '#0A1618'], top: ['rgba(13,26,30,.95)', 'rgba(20,40,44,.72)'], bottom: ['rgba(9,20,24,0)', 'rgba(9,20,24,.95)', '#0A1519'], base: '#1e3a46', line: 'rgba(176,226,204,.55)', wave: 'rgba(176,226,204,.5)', fish: false },
  sonbahar: { card: { colors: ['#7A3A20', '#4A1F10'], edge: '#FFCB80', back: 'rgba(66,28,14,.92)', line: 'rgba(255,203,128,.38)' }, path: 'rgba(255,226,170,.85)', glow: '#C8641E', arrow: '#FFE0A8', slot: ['rgba(54,24,12,.20)', 'rgba(255,232,190,.36)', 'rgba(255,232,190,.52)'], btn: ['#B8622E', '#823C1C', '#4E210F'], edge: ['#FFCB80', '#2C1007'], top: ['rgba(60,25,12,.95)', 'rgba(84,38,20,.72)'], bottom: ['rgba(46,18,8,0)', 'rgba(46,18,8,.95)', '#301207'], base: '#205d78', line: 'rgba(236,248,244,.55)', wave: 'rgba(236,248,244,.5)', fish: true },
  lavanta: { card: { colors: ['#5A4A92', '#362B60'], edge: '#DCCBFF', back: 'rgba(50,40,90,.92)', line: 'rgba(220,203,255,.38)' }, path: 'rgba(246,238,255,.85)', glow: '#7E5CC8', arrow: '#F0E6FF', slot: ['rgba(46,36,92,.20)', 'rgba(240,234,255,.36)', 'rgba(240,234,255,.52)'], btn: ['#8C78C8', '#604E9C', '#3C2F6A'], edge: ['#DCCBFF', '#1F1640'], top: ['rgba(46,36,84,.95)', 'rgba(62,50,108,.72)'], bottom: ['rgba(36,28,70,0)', 'rgba(36,28,70,.95)', '#241B4A'], base: '#5582b8', line: 'rgba(250,250,255,.55)', wave: 'rgba(246,246,255,.5)', fish: true },
  vaha: { card: { colors: ['#8A5A22', '#573510'], edge: '#FFE09A', back: 'rgba(76,46,14,.92)', line: 'rgba(255,224,154,.38)' }, path: 'rgba(255,240,196,.85)', glow: '#C98A22', arrow: '#FFF0C0', slot: ['rgba(14,62,58,.20)', 'rgba(255,244,208,.36)', 'rgba(255,244,208,.52)'], btn: ['#C98F40', '#93601F', '#5C390F'], edge: ['#FFE09A', '#331D05'], top: ['rgba(70,42,12,.95)', 'rgba(96,60,22,.72)'], bottom: ['rgba(54,31,8,0)', 'rgba(54,31,8,.95)', '#372005'], base: '#22878a', line: 'rgba(240,255,240,.55)', wave: 'rgba(240,255,236,.5)', fish: true },
  yagmur: { card: { colors: ['#3C5A6E', '#223644'], edge: '#C4DCE8', back: 'rgba(30,48,62,.92)', line: 'rgba(196,220,232,.38)' }, path: 'rgba(226,240,246,.85)', glow: '#4C7C98', arrow: '#E2F0F6', slot: ['rgba(18,34,46,.20)', 'rgba(216,232,240,.36)', 'rgba(216,232,240,.52)'], btn: ['#5F8298', '#3F5D72', '#263C4C'], edge: ['#C4DCE8', '#101E28'], top: ['rgba(26,42,54,.95)', 'rgba(38,58,72,.72)'], bottom: ['rgba(18,30,40,0)', 'rgba(18,30,40,.95)', '#13202A'], base: '#37586f', line: 'rgba(214,230,238,.55)', wave: 'rgba(214,230,238,.5)', fish: true },
  seker: { card: { colors: ['#A83A72', '#702048'], edge: '#FFF0C8', back: 'rgba(104,30,70,.92)', line: 'rgba(255,240,200,.42)' }, path: 'rgba(255,255,255,.95)', glow: '#C8346E', arrow: '#FFFFFF', slot: ['rgba(140,34,88,.18)', 'rgba(255,250,240,.55)', 'rgba(255,252,246,.72)'], btn: ['#3FB8A4', '#22867A', '#125A54'], edge: ['#D8FFF2', '#0A3A36'], top: ['rgba(98,26,64,.95)', 'rgba(132,42,90,.72)'], bottom: ['rgba(84,20,54,0)', 'rgba(84,20,54,.95)', '#541436'], base: '#ea80ac', line: 'rgba(255,255,255,.6)', wave: 'rgba(255,250,244,.55)', fish: true },
  obsidyan: { card: { colors: ['#2A2A32', '#111218'], edge: '#FFCF5A', back: 'rgba(16,17,23,.94)', line: 'rgba(255,207,90,.42)' }, path: 'rgba(255,212,104,.9)', glow: '#C8861A', arrow: '#FFE39A', slot: ['rgba(4,8,12,.36)', 'rgba(255,214,120,.4)', 'rgba(255,220,140,.58)'], btn: ['#4A4638', '#2A2822', '#121210'], edge: ['#FFCF5A', '#060608'], top: ['rgba(10,11,15,.96)', 'rgba(20,21,27,.76)'], bottom: ['rgba(6,7,10,0)', 'rgba(6,7,10,.95)', '#07080B'], base: '#081d28', line: 'rgba(255,220,140,.5)', wave: 'rgba(255,226,160,.42)', fish: true },
};
