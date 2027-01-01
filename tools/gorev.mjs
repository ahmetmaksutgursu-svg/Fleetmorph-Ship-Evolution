// Görev benzetimi: node tools/gorev.mjs [tohum] [liman]  500. seviyeye kadar. node tools/gorev.mjs [tohum] limanlar: her limanın kaç saat sürdüğü.
// Her görevin hangi oyun seviyesinde bittiğini ve elmas gelirini gösterir.
// Elmas yalnızca görevlerden, çarktan ve günlük ödülden gelir; yarısı çarka, yarısı güçlendirmelere harcanır.
import fs from 'fs';
const load = (s) => import(`data:text/javascript;base64,${Buffer.from(s).toString('base64')}`);
const read = (f) => fs.readFileSync(new URL(`../src/constants/${f}.js`, import.meta.url), 'utf8');
const E = await load(read('economy'));
const { QUESTS } = await load(read('quests').replace(/import \{[^}]*\} from '.\/economy';/, `const NUMBER_UNITS = ${JSON.stringify(E.NUMBER_UNITS)}; const MAX_LEVEL = ${E.MAX_LEVEL};`));
const I = await load(read('items')); // hazinelerin etkileri de işler
const P = await load(read('pirates'));
const { rollSkin, SKINS, againGems } = await load(read('skins'));
const { harborList, harborPerks, harborTotal } = await load(read('harbor'));
const { PORTS, PORT_TASK_EVERY, PORT_TASK_GEMS, isPortFull, portGems, portRate } = await load(read('ports').replace(/import \{[^}]*\} from '.\/economy';/, `const MAX_LEVEL = ${E.MAX_LEVEL}, coinPerSecond = () => 0;`));
const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BIG = 50, HUGE = 100;

// port: elması yettikçe en ucuz liman binasını yükseltir. usta: bütün hazineler var, elması bol, hiç durmadan oynar (sunucudaki puan eğrisi bununla çıkarılır)
export const run = (seed = 1, hours = 400, port = false, usta = false, kit = null) => { // kit: ustanın elindeki hazineler (verilmezse hepsi)
  let gecilen = 0; const gecis = []; // geçilen liman, geçiş anları
  const tema = () => SKINS.find((s) => s.key === PORTS[gecilen].skin).perks; // limanın kendi teması
  const cap = () => PORTS[gecilen].to;
  const kat = () => portRate(gecilen) * (1 + ((tema().bonus || 0) + I.itemBonus(own())) / 100);
  const limanEtki = (l) => { const e = harborPerks(l), o = {}; for (const k of ['boost', 'market', 'chest']) o[k] = (e[k] || 0) + (tema()[k] || 0); return o; };
  const TUR = () => (tema().laps || E.GEM_LAPS) - I.lapCut(own()), CARK = () => tema().spin || E.SPIN_COST;
  const has = new Set(), ALL = kit || I.ITEMS.map((i) => i.key); let dry = 0, elits = 0; const own = () => (usta ? ALL : [...has]); let liman = {}, etki = limanEtki(liman);
  const rnd = rng(seed), counts = {}, taken = {}, skins = new Set(), doneAt = {}, rows = {};
  const p = { maxLevel: 1, merges: 0, bought: 0, earned: 50, chests: 0, fleet: 0, track: 0, playerLevel: 1, spins: 0, boosts: 0, deals: 0, played: 0, dailies: 1, spent: 0, exchange: 0, combo: 0, treasure: 0, income: 0, floor: 0, bigBuy: 0, bigMerge: 0, hugeMerge: 0, hugeBuy: 0, lapGems: 0, raids: 0, boss: 0, bombs: 0, scouts: 0, star: 1, harbor: 0, skins: 0, merge200: 0, merge300: 0, merge400: 0, kalan: 0 };
  let ships = [1], coins = 50, gems = usta ? 4000 : 3, xp = 0, speed = 0, inc = 0, questGems = 0, turn = 0, t = 0, laps = 0, chest = 0;
  const gainXp = (n) => { xp += n * I.xpRate(own()); while (p.playerLevel < E.LEVEL_CAP && xp >= E.xpNeed(p.playerLevel)) { xp -= E.xpNeed(p.playerLevel++); gems += E.levelGems(p.playerLevel); } };
  const add = (l) => {
    ships.push(l);
    for (;;) {
      ships.sort((a, b) => b - a);
      const i = ships.findIndex((x, k) => x === ships[k + 1] && x < cap());
      if (i < 0) break;
      gainXp(ships[i] * 10); p.merges++; if (ships[i] >= BIG) p.bigMerge++; if (ships[i] >= HUGE) p.hugeMerge++; for (const n of [200, 300, 400]) if (ships[i] >= n) p[`merge${n}`]++;
      ships.splice(i, 2, ships[i] + 1);
    }
    for (let l = p.maxLevel + 1; l <= ships[0]; l++) gems += (l > PORTS[0].to && l % PORT_TASK_EVERY === 0 ? PORT_TASK_GEMS : 0) + (E.MILESTONES[l] || 0);
    p.maxLevel = Math.max(p.maxLevel, ships[0]); p.fleet = Math.max(p.fleet, ships.length); p.track = Math.max(p.track, Math.min(9, ships.length));
    if (ships.length >= 10) p.floor = Math.max(p.floor, ships[ships.length - 1]);
  };
  const gemKeep = () => (t % 1200 < 600 ? 1e9 : 0); // elmasının yarı zamanını limana biriktirir
  const uzun = () => (1 + etki.boost / 100) * I.boostLength(own());
  const shipCost = (l) => E.getShipCost(l, counts[l] || 0) * (1 - etki.market / 100) * I.marketRate(own());
  const earn = (n) => { coins += n; p.earned += n; };
  for (; t < hours * 3600; t++) {
    if (ships.length === 10 && ships[9] >= cap()) { gecis.push({ t, earned: p.earned }); if (gecilen === PORTS.length - 1) break; gecilen++; p.star = gecilen + 1; gems += portGems(gecilen + 1); etki = limanEtki(liman); add(ships.pop()); }
    const base = ships.reduce((s, l) => s + E.coinPerSecond(l), 0);
    p.income = Math.max(p.income, base);
    earn(base * kat() * (speed > 0 ? 2 : 1) * (inc > 0 ? 5 : 1)); speed--; inc--;
    p.played = t / 60;
    const per = E.lapGems(p.maxLevel, I.extraLapGems(own())); // elmas turu
    if (per && (laps += (speed > 0 ? 2 : 1) * 1000 / E.getLapMs(p.maxLevel, p.maxLevel)) >= TUR()) { laps -= TUR(); gems += per; p.lapGems += per; }
    if (t % 480 === 479) p.raids++; // korsanların yarısı batırılır
    if (t % 1200 === 900 && p.maxLevel >= P.BOSS_FROM) { if (rnd() < 0.6) { gems += P.BOSSES[gecilen].gems + I.bossExtra(own()); p.boss++; p.raids++; } else gems -= Math.min(gems, P.BOSSES[gecilen].takes); } // liman kaptanları on savaşın altısında yenilir
    if (gecilen && t % 240 === 200) p.bombs++;
    if (t % 600 === 500 && gems >= P.SCOUT_MIN) { const n = Math.min(P.SCOUT_MAX, Math.floor(gems / 4 / 5) * 5); if (n >= P.SCOUT_MIN) { gems += P.rollScout(n, I.scoutMap(own()), rnd(), rnd()).gems - n; p.scouts++; } } // Pablo'ya elmasının dörtte birini verir, iki isteğinden birine
    if ((chest += 1) >= 30 * (1 - etki.chest / 100) * I.chestSpeed(own()) && ships.length < 10) { chest = 0; add(Math.max(1, p.maxLevel - 5 + I.chestLevel(own()))); p.chests++; }
    if (t % 7200 === 3600) { for (const z of E.rollBox(rnd())) { if (z.type === 'coin') earn(E.fleetIncome(ships, p.maxLevel) * z.seconds); else if (z.type === 'diamond') gems += z.val; else if (z.type === 'ship') { if (ships.length < 10) add(Math.max(1, p.maxLevel - z.below)); } else { p.boosts++; if (z.type === 'speed') speed = Math.max(0, speed) + z.val / 1e3 * uzun(); else inc = Math.max(0, inc) + z.val / 1e3 * uzun(); } } } // günlük görev sandığı
    if (t % 7200 === 7199) { p.dailies++; gems += 8; } // günde ~2 saat oynayan
    if (t % 1500 === 1499 && gems >= 6) { gems -= 6; p.spent += 6; p.deals++; p.boosts++; inc = Math.max(0, inc) + 60 * uzun(); }
    if (t % 2400 === 2399) { gems += 5; p.exchange += 5; }
    if (t % 5 === 0) for (const q of QUESTS) {
      const i = taken[q.key] || 0, st = q.stages[i];
      if (st && p[q.key] >= st[0]) { taken[q.key] = i + 1; gems += st[1]; questGems += st[1]; gainXp(st[2]); if (i + 1 === q.stages.length) doneAt[q.key] = p.maxLevel; }
    }
    if (port && t % 60 === 0) { const b = harborList(liman).filter((x) => x.cost).sort((a, c) => a.cost - c.cost)[0]; if (b && gems >= b.cost + 5) { gems -= b.cost; p.spent += b.cost; liman = { ...liman, [b.key]: b.level + 1 }; etki = limanEtki(liman); p.harbor = harborTotal(liman); } }
    p.kalan = gems;
    if (gems >= (port && p.harbor < 75 ? 10 + gemKeep() : 10) && turn % 2 === 0) {
      turn++; gems -= CARK(); p.spent += CARK(); p.spins++;
      let r = rnd() * 100, z = null; for (const x of E.spinPrizes(dry)) { if ((r -= x.weight) < 0) { z = x; break; } }
      dry = z && z.type === 'elit' ? 0 : dry + 1; if (z && z.type === 'elit') elits++;
      if (!z || z.type === 'treasure' || z.type === 'elit') { const list = z && z.type === 'elit' ? I.ELITES : I.NORMALS; let x = rnd() * 100; const it = list.find((i) => (x -= i.chance) < 0) || list[0]; if (has.has(it.key)) gems += it.again; else { has.add(it.key); p.treasure++; } } else if (z.type === 'sandik') { const s = rollSkin(gecilen, rnd(), rnd()); if (skins.has(s.key)) gems += againGems(s); else { skins.add(s.key); p.skins = skins.size; } } else if (z.type === 'coin') earn(E.spinCoins(z.base, p.maxLevel)); else if (z.type === 'marti') gems = Math.max(0, gems - z.val); else if (z.type === 'bos') { /* çizme */ } else if (z.type === 'diamond') gems += z.val; else if (z.type === 'ship') { if (ships.length < 10) add(Math.max(1, p.maxLevel - z.below)); } else { p.boosts++; if (z.type === 'speed') speed = Math.max(0, speed) + z.val / 1e3 * uzun(); else inc = Math.max(0, inc) + z.val / 1e3 * uzun(); }
      if (speed > 0 && inc > 0) p.combo += rnd() < 0.3 ? 1 : 0;
    } else if (gems >= 15 + (port && p.harbor < 75 ? gemKeep() : 0) && speed <= 0 && inc <= 0) { turn++; gems -= 15; p.spent += 15; p.boosts += 2; p.combo++; speed = 60 * uzun(); inc = 60 * uzun(); }
    for (let k = 0; k < 5; k++) { // sandıklara bir yer bırakılır, geride takılan gemi temizlenir
      const low = ships[ships.length - 1]; if (ships.length >= 9 && low < p.maxLevel - 10) { const c = shipCost(low); if (c < coins / 20) { coins -= c; counts[low] = (counts[low] || 0) + 1; p.bought++; add(low); continue; } }
      let best = null;
      for (let l = Math.max(1, Math.min(p.maxLevel - 14, ships[ships.length - 1])); l <= (p.maxLevel === cap() ? cap() - 1 : Math.max(1, p.maxLevel - 3)); l++) { if (ships.length >= (rnd() < 0.02 || p.maxLevel === cap() ? 10 : 9) && !ships.includes(l)) continue; const c = shipCost(l); if (!best || c / 2 ** l < best.c / 2 ** best.l) best = { l, c }; }
      if (!best || best.c > coins) break;
      coins -= best.c; counts[best.l] = (counts[best.l] || 0) + 1; p.bought++; if (best.l >= BIG) p.bigBuy++; if (best.l >= HUGE) p.hugeBuy++; gainXp(best.l * 5); add(best.l);
    }
    if (!rows[p.maxLevel]) rows[p.maxLevel] = { ...p, questGems, t };
  }
  return { elits, hazine: [...has], rows, doneAt, taken, p, questGems, t, ships, gecis };
};

if (process.argv[3] === 'limanlar') { // [ortalama oyuncu, usta oyuncu]: usta sunucudaki puan sınırının altında kalmalı
  for (const usta of [false, true]) {
    const x = run(Number(process.argv[2]) || 1, 400, true, usta);
    console.log(JSON.stringify({ ...x.p, earned: undefined, income: undefined, elmas: Math.round(x.questGems) }));
    console.log(usta ? 'usta' : 'ortalama', `son filo ${x.ships.join(' ')}, toplam altın ${x.p.earned.toExponential(2)}, alınan aşama ${Object.values(x.taken).reduce((a, b) => a + b, 0)}/${QUESTS.reduce((a, q) => a + q.stages.length, 0)}`);
    x.gecis.forEach((g, i) => console.log(`  ${PORTS[i].no}. liman ${PORTS[i].name.padEnd(17)} ${((g.t - (i ? x.gecis[i - 1].t : 0)) / 3600).toFixed(1).padStart(5)} saat, toplam ${(g.t / 3600).toFixed(1).padStart(5)} saat, o ana kadar ${g.earned.toExponential(2)} altın`));
    if (usta) console.log('  eğri [log10 altın, sn]:', [65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155].map((k) => { const q = Object.values(x.rows).find((v) => Math.log10(v.earned) >= k); return q ? `[${k}, ${q.t}]` : ''; }).join(' '));
  }
  process.exit();
}
const r = run(Number(process.argv[2]) || 1, 400, process.argv[3] === 'liman');
const LV = [10, 20, 30, 40, 48, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 220, 250, 280, 300, 330, 360, 400, 425, 450, 475, 500].filter((l) => r.rows[l]);
const s = (n) => (n >= 1e6 ? n.toExponential(1) : String(Math.round(n)));
console.log('seviye'.padEnd(12), LV.map((l) => String(l).padStart(7)).join(''));
for (const k of [...Object.keys(r.p).filter((x) => x !== 'maxLevel'), 'questGems']) console.log(k.padEnd(12), LV.map((l) => s(r.rows[l][k]).padStart(7)).join(''));
console.log('\nGörev: aşama sayısı, alınan, bittiği seviye, toplam elmas');
for (const q of QUESTS) console.log(q.key.padEnd(12), String(q.stages.length).padStart(3), String(r.taken[q.key] || 0).padStart(3), String(r.doneAt[q.key] || '-').padStart(5), String(q.stages.reduce((a, x) => a + x[1], 0)).padStart(6));
console.log(`\nToplam ${(r.t / 3600).toFixed(1)} saat, görev elması ${r.questGems} (saatte ${(r.questGems / (r.t / 3600)).toFixed(0)})`);
