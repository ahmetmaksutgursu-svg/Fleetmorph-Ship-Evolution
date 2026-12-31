// Korsanlar, kaptanlar ve ziyaretçiler. React'e bağlı değildir; tools/korsan.mjs aynı kurallarla dengeyi sınar.
// tier: geçilen liman sayısı (0-4). Her limanda korsanlar biraz daha sağlam olur ve yeni bir saldırı öğrenir; ganimetleri de büyür.
// Yeni limanda oyuncunun gücü de artmış olur: Top Bataryası (harbor.js) ve Barut Fıçısı (items.js) vuruşu güçlendirir.
const pick = (list, rnd) => { let x = rnd * list.reduce((s, p) => s + p.weight, 0); return list.find((p) => (x -= p.weight) < 0) || list[0]; };
const tierOf = (tier) => Math.max(0, Math.min(4, tier || 0));
const MIGHT = [1, 1.12, 1.25, 1.4, 1.55]; // can katı

export const EVENT_GAP = 15e3; // iki olay arasında en az bu kadar geçer; aynı anda tek olay olur. Süreler oyun saatiyle işler

// --- Saldırılar --- bir geminin moves listesindeki her biri ayrı davranıştır:
// kalkan: her CYCLE'ın sonunda kalkan kaldırıp yer değiştirir, vuruş yalnızca ilk OPEN'da işler. onarim: kalkanın altında canının HEAL kadarını onarır.
// kacis: DASH'te bir yer değiştirir. sis: MIST'in son MIST_ON kısmında görünmez olur, vurulamaz. bomba: BOMB_EVERY'de bir gemilerinin üstüne bomba atar.
// eskort: WAVES anlarında iki eskort çağırır, ikisi de batana kadar kalkanı inmez.
export const CYCLE = 5e3;
export const OPEN = 3.5e3;
export const HEAL = 0.05;
const DASH = 1.7e3;
const MIST = 3.5e3;
const MIST_ON = 1.1e3;
export const BOMB_EVERY = 5e3;
export const BOMB_FUSE = 4e3; // dokunulmazsa patlar: altının BOMB_BURNS kadarı yanar, savaşın süresinden BOMB_COSTS eksilir
export const BOMB_BURNS = 0.01;
export const BOMB_COSTS = 1.5e3;
const WAVES = [6e3, 17e3];

// --- Korsan baskını --- bir kez olsun vurulursa gemi batırmaz. seconds: kaç saniyelik kazanç, weight: yüzde şans
export const RAID_EVERY = 4 * 60e3;
export const RAID_STAYS = 16e3;
export const RAID_FROM = 3; // en yüksek gemi bu seviyeye gelince baskınlar başlar
// Limanı gelen korsan türü eskilerin arasına katılır. hits: batırmak için gereken dokunuş (MIGHT ile çarpılır)
export const RAIDERS = [
  { key: 'korsan', name: 'Korsan gemisi', hits: 16, moves: [], tip: 'Batırmak için gemisine dokun.' },
  { key: 'akinci', name: 'Akıncı', hits: 20, moves: ['kacis'], tip: 'Yerinde durmaz, peşini bırakma!' },
  { key: 'bombaci', name: 'Bombacı', hits: 22, moves: ['bomba'], tip: 'Gemilerine attığı bombalara dokunup söndür!' },
  { key: 'hayalet', name: 'Hayalet gemi', hits: 21, moves: ['sis'], tip: 'Sise girince vurulmaz, görünmesini bekle!' },
  { key: 'zirhli', name: 'Zırhlı kalyon', hits: 24, moves: ['kalkan'], tip: 'Kalkanı kalkıkken vuruşların işlemez!' },
];
export const RAID_STEALS = [0, 0.01, 0.015, 0.02, 0.025]; // batırılamayan baskının altından aldığı pay
const RAID_PRIZES = [
  { type: 'coin', seconds: 30, weight: 45 },
  { type: 'chest', weight: 38 },
  { type: 'income', val: 20e3, weight: 6 },
  { type: 'speed', val: 30e3, weight: 6 },
  { type: 'diamond', val: 3, weight: 5 },
];

// --- Haraç ve filo --- haraç verilmezse Kaptan Diego'nun filosu saldırır. Süre bitince batmayan her gemi altının FLEET_STEALS kadarını çalar.
export const VISIT_STAYS = 30e3; // ziyaretçinin cevap beklediği süre
export const TAX_EVERY = 10 * 60e3;
export const TAX_COSTS = [5, 6, 8, 10, 12];
export const TAX_FROM = 10;
const FLEET_SIZE = 6;
const FLEET_HITS = 9;
const TOUGH = { zirhli: 12, lider: 15 }; // batırmak için gereken dokunuş
export const FLEET_STAYS = 32e3;
export const FLEET_STEALS = [0.02, 0.02, 0.025, 0.03, 0.035];
const FLEET_PRIZES = [ // batan her gemiden
  { type: 'coin', seconds: 15, weight: 48 },
  { type: 'chest', weight: 28 },
  { type: 'speed', val: 20e3, weight: 8 },
  { type: 'income', val: 10e3, weight: 6 },
  { type: 'diamond', val: 1, weight: 10 },
];
const TOUGH_PRIZES = [ // zırhlı gemiden ve filonun liderinden
  { type: 'ship', below: 3, weight: 36 },
  { type: 'income', val: 20e3, weight: 20 },
  { type: 'speed', val: 30e3, weight: 19 },
  { type: 'diamond', val: 3, weight: 15 },
  { type: 'coin', seconds: 60, weight: 10 },
];

// --- Kaptanlar --- her limanın kendi kaptanı var. Canı süre dolmadan bitmezse kazanır: bir gemi batırır (pickVictim), takes kadar elmas alır,
// o kadar elmas yoksa altının BOSS_STEAL kadarını çalar.
export const BOSS_EVERY = 20 * 60e3;
export const BOSS_FROM = 15;
export const BOSS_WAIT = 10e3; // "Savaş" denmezse bu kadar sonra kendisi saldırır
export const BOSS_STEAL = 0.1;
const OLD_BOSS = 0.3; // ikinci limandan sonra bu olasılıkla önceki limanlardan bir kaptan, güçlenmiş olarak döner
export const BOSSES = [
  { key: 'marcos', name: 'Kaptan Marcos', hits: 90, stays: 30e3, gems: 10, takes: 5, moves: ['kalkan'], tip: 'Altın kalkanı kalkıkken vuruşların işlemez!' },
  { key: 'moreno', name: 'Kaptan Moreno', hits: 77, stays: 32e3, gems: 12, takes: 6, moves: ['kalkan', 'onarim'], tip: 'Kalkanın altında gemisini onarır, açıkken durmadan vur!' },
  { key: 'vega', name: 'Kaptan Vega', hits: 88, stays: 35e3, gems: 15, takes: 7, moves: ['kalkan', 'eskort'], tip: 'Eskortları batmadan kalkanı inmez, önce onları batır!' },
  { key: 'storm', name: 'Kaptan Storm', hits: 65, stays: 35e3, gems: 18, takes: 9, moves: ['kacis', 'sis', 'bomba'], tip: 'Sise girip yer değiştirir. Attığı bombaları söndür!' },
  { key: 'nero', name: 'Amiral Nero', hits: 80, stays: 38e3, gems: 20, takes: 10, moves: ['kalkan', 'eskort', 'bomba'], tip: 'Kalkan, eskort, bomba: elindeki her şeyle gelir!' },
];
const ESCORT_HITS = 7;
export const pickBoss = (tier, a = Math.random(), b = Math.random()) => { const t = tierOf(tier); return t && a < OLD_BOSS ? Math.floor(b * t) : t; };
export const bossGems = (no, tier) => Math.max(BOSSES[no].gems, Math.round(BOSSES[tierOf(tier)].gems * 0.8)); // güçlenip dönen eski kaptanın ödülü de büyür
export const bossTakes = (no, tier) => Math.max(BOSSES[no].takes, Math.round(BOSSES[tierOf(tier)].takes * 0.8));

const ship = (kind, hits, tier, moves = []) => { const max = Math.round(hits * MIGHT[tier]); return { kind, moves, hp: max, max, end: null, isGuarded: false, isHidden: false, spot: 0 }; };
// what: 'baskin' | 'filo' | 'kaptan' (no: BOSSES'teki sırası). left: kalan süre, t: geçen süre
export const makeRaid = (what, stars, no = 0, rnd = Math.random) => {
  const tier = tierOf(stars), raid = { what, tier, no, t: 0, bombs: [], wave: 0, thrown: 0 };
  if (what === 'kaptan') { const b = BOSSES[no]; return { ...raid, left: b.stays, ships: [ship('kaptan', b.hits * (no < tier ? 0.92 : 1), tier, b.moves)] }; }
  if (what === 'filo') { // zor gemilerin yeri her saldırıda değişir; dördüncü limandan sonra ikinci bir zırhlı gelir
    const lead = Math.floor(rnd() * FLEET_SIZE), armor = Array.from({ length: tier >= 3 ? 2 : 1 }, (_, i) => (lead + 1 + i * 2 + Math.floor(rnd() * 2)) % FLEET_SIZE);
    return { ...raid, left: FLEET_STAYS, ships: Array.from({ length: FLEET_SIZE }, (_, i) => { const kind = i === lead ? 'lider' : armor.includes(i) ? 'zirhli' : null; return ship(kind, (TOUGH[kind] || FLEET_HITS) * (1 + tier * 0.05), tier, kind === 'lider' && tier ? ['bomba'] : []); }) };
  }
  const r = RAIDERS[pick(RAIDERS.slice(0, tier + 1).map((_, i) => ({ i, weight: i === tier ? 2 : 1 })), rnd()).i]; // limanın yeni türü daha sık gelir
  return { ...raid, no: RAIDERS.indexOf(r), left: RAID_STAYS, ships: [ship(null, r.hits, tier, r.moves)] };
};
export const isOver = (raid) => (raid.what === 'kaptan' ? !!raid.ships[0].end : raid.ships.every((s) => s.end));

// Zamanı dt kadar ilerletir. cells: bomba atılabilecek dolu gözler. Dönen: { raid, booms: patlayan bomba sayısı }. Ekranda değişen bir şey yoksa raid aynı nesnedir
export const tickRaid = (raid, dt, cells = [], rnd = Math.random) => {
  const t0 = raid.t, t = t0 + dt;
  let ships = raid.ships, { bombs, wave, thrown } = raid, booms = 0;
  const live = ships.some((s, i) => i > 0 && !s.end), boss = raid.what === 'kaptan';
  if (boss && ships[0].moves.includes('eskort') && !live && wave < WAVES.length && t >= WAVES[wave] && !ships[0].end) { wave++; ships = [ships[0], ship('eskort', ESCORT_HITS, raid.tier), ship('eskort', ESCORT_HITS, raid.tier)]; }
  const hasEscort = boss && ships.some((s, i) => i > 0 && !s.end);
  ships = ships.map((s) => {
    if (s.end || !s.moves.length) return s;
    const has = (m) => s.moves.includes(m), inShield = has('kalkan') && t % CYCLE >= OPEN;
    const isGuarded = inShield || (hasEscort && s.kind === 'kaptan'), isHidden = has('sis') && t % MIST >= MIST - MIST_ON;
    const spot = has('kalkan') ? Math.floor((t + CYCLE - OPEN) / CYCLE) % 3 : has('kacis') ? [0, 1, 2, 0, 2, 1][Math.floor(t / DASH) % 6] : 0;
    const heals = has('onarim') && inShield && Math.floor((t + CYCLE - OPEN) / CYCLE) !== Math.floor((t0 + CYCLE - OPEN) / CYCLE), hp = heals ? Math.min(s.max, s.hp + s.max * HEAL) : s.hp;
    return s.isGuarded === isGuarded && s.isHidden === isHidden && s.spot === spot && s.hp === hp ? s : { ...s, isGuarded, isHidden, spot, hp };
  });
  if (bombs.length) {
    const next = bombs.filter((b) => t < b.at + BOMB_FUSE);
    booms = bombs.length - next.length;
    if (booms) bombs = next;
  }
  const free = cells.filter((c) => !bombs.some((b) => b.cell === c));
  if (free.length && ships.some((s) => !s.end && s.moves.includes('bomba')) && Math.floor((t + 2e3) / BOMB_EVERY) > thrown) { thrown = Math.floor((t + 2e3) / BOMB_EVERY); bombs = [...bombs, { id: thrown, cell: free[Math.floor(rnd() * free.length)], at: t }]; }
  const left = raid.left - dt - booms * BOMB_COSTS;
  const isSame = bombs === raid.bombs && ships.length === raid.ships.length && ships.every((s, i) => s === raid.ships[i]);
  if (isSame) { Object.assign(raid, { t, left, wave, thrown }); return { raid, booms }; }
  return { raid: { ...raid, t, left, wave, thrown, ships, bombs }, booms };
};
export const canHit = (s) => !!s && !s.end && !s.isGuarded && !s.isHidden;
// En güçlü topla bile hiçbir gemi MIN_TAPS dokunuştan önce batmaz
export const MIN_TAPS = 4;
export const hurt = (raid, i, power) => { const s = raid.ships[i], hp = Math.max(0, s.hp - Math.min(power, s.max / MIN_TAPS)); return { ...raid, ships: raid.ships.map((x, k) => (k === i ? { ...s, hp } : x)) }; };

// Hiç vurulmadan süresi dolan baskın bir gemi batırır. En yüksek seviyedeki gemiler asla seçilmez; onlardan başka gemi yoksa hiçbiri batmaz.
// ships: ızgaradaki gemiler (sandıksız) -> batacak gemi ya da null
export const pickVictim = (ships, rnd = Math.random()) => {
  const top = Math.max(...ships.map((s) => Number(s.level)));
  const weak = ships.filter((s) => Number(s.level) < top);
  return weak.length ? weak[Math.floor(rnd * weak.length)] : null;
};

// Ganimet limanla büyür. rich: Korsan Kancası hazinesi: altın dışındaki ödüllerin payını yarısı kadar artırır, altının payı o kadar düşer
const richer = (list) => {
  const others = list.reduce((s, p) => s + (p.type === 'coin' ? 0 : p.weight), 0), k = Math.min(1.5, 100 / others);
  return list.map((p) => ({ ...p, weight: p.type === 'coin' ? 100 - others * k : p.weight * k }));
};
const roll = (list, tier, rich, rnd) => { const p = pick(rich ? richer(list) : list, rnd), t = tierOf(tier); return p.type === 'coin' ? { ...p, seconds: p.seconds * (1 + t * 0.2) } : p.type === 'diamond' ? { ...p, val: p.val + Math.ceil(p.val / 3) * Math.floor(t / 2) } : p; };
export const rollRaid = (tier = 0, rnd = Math.random(), rich = false) => roll(RAID_PRIZES, tier, rich, rnd);
export const rollLoot = (isTough, tier = 0, rnd = Math.random(), rich = false) => roll(isTough ? TOUGH_PRIZES : FLEET_PRIZES, tier, rich, rnd);

// --- Keşifçi Pablo --- korsanlarla savaşa giderken elmas ister, SCOUT_OUT sonra döner. Yarı yarıya kazanır ya da kaybeder; ikisinin ortalaması verilen
// elmastır: elmas kaynağı olmaz, şans oyunudur. Çok verenin hem kazancı hem kaybı oranca büyür: 10 elmasta 1,4 / 0,6 kat, 50 elmasta 1,6 / 0,4 kat.
export const SCOUT_EVERY = 5 * 60e3;
export const SCOUT_OUT = 2 * 60e3;
export const SCOUT_MIN = 10;
export const SCOUT_MAX = 50;
export const SCOUT_FROM = 5;
const scoutSwing = (gems) => 0.4 + 0.2 * (gems - SCOUT_MIN) / (SCOUT_MAX - SCOUT_MIN);
// [kaybedince, kazanınca] ortalama. map: Define Haritası hazinesi, kazancı %10 artırır
export const scoutOdds = (gems, map = 0) => [Math.round(gems * (1 - scoutSwing(gems))), Math.round(gems * (1 + scoutSwing(gems)) * (1 + map))];
export const rollScout = (gems, map = 0, a = Math.random(), b = Math.random()) => {
  const won = a < 0.5, luck = Math.round((b * 2 - 1) * gems * 0.06); // sonuç her seferinde biraz oynar
  return { won, gems: scoutOdds(gems, map)[won ? 1 : 0] + luck };
};
