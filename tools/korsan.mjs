// Korsan dengesi: node tools/korsan.mjs  Kaptanları, filoyu ve baskınları batırmak için saniyede kaç dokunuş gerektiğini yazar.
import fs from 'fs';
const P = await import(`data:text/javascript;base64,${fs.readFileSync(new URL('../src/constants/pirates.js', import.meta.url)).toString('base64')}`);
const TICK = 100, REACH = 350; // ms; REACH: hedef değişince parmağın ya da imlecin yetişmesi
export const fight = (what, tier, no, rate, power) => {
  let r = P.makeRaid(what, tier, no), wait = 0, target = null, bank = 0;
  while (r.left > 0 && !P.isOver(r)) {
    r = P.tickRaid(r, TICK, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).raid;
    const bomb = r.bombs[0], weak = r.ships.map((s, i) => [s, i]).filter(([s]) => P.canHit(s)).sort((a, b) => (a[0].kind === 'eskort' ? -1 : 0) - (b[0].kind === 'eskort' ? -1 : 0) || a[0].hp - b[0].hp)[0];
    const aim = bomb ? `b${bomb.id}` : weak ? `${weak[1]}.${weak[0].spot}` : null;
    if (aim !== target) { if (aim) wait = REACH; target = aim; bank = 0; }
    if (!aim || (wait -= TICK) > 0) continue;
    for (bank += rate * TICK / 1000; bank >= 1; bank -= 1) {
      if (bomb) { r = { ...r, bombs: r.bombs.filter((b) => b !== bomb) }; bank = 0; break; }
      if (!P.canHit(r.ships[weak[1]])) break;
      r = P.hurt(r, weak[1], power); const s = r.ships[weak[1]];
      if (!s.hp) r = { ...r, ships: r.ships.map((x) => (x === s ? { ...s, end: 'batti' } : x)) };
    }
  }
  return { won: P.isOver(r), sunk: r.ships.filter((s) => s.end).length / r.ships.length, left: r.left };
};
const POWER = [[1, 1.5], [1.08, 1.6], [1.14, 1.7], [1.2, 1.8], [1.3, 1.95]]; // limandaki olağan güç: [Barut Fıçısı yok, var], batarya kademesiyle
// Savaşların en az yarısını kazandıran dokunuş hızı
const need = (what, tier, no, power) => { for (let r = 1; r < 12; r += 0.2) { let w = 0; for (let i = 0; i < 12; i++) w += fight(what, tier, no, r, power).won; if (w >= 6) return r.toFixed(1).padStart(6); } return '     -'; };
const line = (name, what, no, t) => console.log(`${name} (${t + 1}. liman)`.padEnd(32), POWER[t].map((p) => need(what, t, no, p)).join('  '));
console.log('Kazanmak için saniyede dokunuş'.padEnd(32), ' barutsuz, barutlu');
P.BOSSES.forEach((b, i) => line(b.name, 'kaptan', i, i));
[[0, 1], [0, 4], [1, 4], [2, 4], [3, 4]].forEach(([n, t]) => line(`${P.BOSSES[n].name} geri döndü`, 'kaptan', n, t));
[0, 1, 2, 3, 4].forEach((t) => line('Baskın', 'baskin', 0, t));
[0, 1, 2, 3, 4].forEach((t) => line('Filonun tamamı', 'filo', 0, t));
console.log('\nKeşifçi [kaybedince, kazanınca]:', [10, 20, 30, 40, 50].map((g) => `${g}: ${P.scoutOdds(g).join('/')}`).join('  '), ' haritayla 50:', P.scoutOdds(50, 0.1).join('/'));
