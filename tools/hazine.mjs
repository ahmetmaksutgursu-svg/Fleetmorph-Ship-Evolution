// Hazine ve elit çark sınaması: node tools/hazine.mjs. Kuralları denetler, sonra elit çarkın kaç çevirişte çıktığını ve çarkın elmas dengesini yazar.
import fs from 'fs';
const load = (f) => import(`data:text/javascript;base64,${fs.readFileSync(new URL(`../src/constants/${f}.js`, import.meta.url)).toString('base64')}`);
const I = await load('items'), E = await load('economy'), { againGems, rollSkin } = await load('skins');
let bad = 0; const is = (n, ok, x = '') => { if (!ok) bad++; console.log(ok ? '  tamam ' : '  HATA  ', n, x); };
const sum = (l, k) => Math.round(l.reduce((s, x) => s + (x[k] || 0), 0) * 1000) / 1000;
is('20 normal, 20 elit, anahtarlar tek', I.NORMALS.length === 20 && I.ELITES.length === 20 && new Set(I.ITEMS.map((i) => i.key)).size === 40);
is('şansların toplamı 100', sum(I.NORMALS, 'chance') === 100 && sum(I.ELITES, 'chance') === 100, `${sum(I.NORMALS, 'chance')} / ${sum(I.ELITES, 'chance')}`);
is('altın bonusu en çok 88', I.itemBonus(I.ITEMS.map((i) => i.key)) <= 88, I.itemBonus(I.ITEMS.map((i) => i.key)));
// Aynı işi yapanlarda güçlü olan hep daha nadir ve tekrarı en az o kadar değerli (kendi çarkı içinde)
const num = (t) => Number((t.match(/\d+/) || [0])[0]), kind = (i) => (i.bonus ? 'altın' : i.effect.replace(/%?\d+/g, '#'));
for (const list of [I.NORMALS, I.ELITES]) {
  const g = {}; for (const i of list) (g[kind(i)] = g[kind(i)] || []).push({ ...i, p: i.bonus || num(i.effect) });
  for (const [k, l] of Object.entries(g)) if (l.length > 1) { l.sort((a, b) => a.p - b.p); is(`güçlü olan nadir: ${k}`, l.every((x, i) => !i || (x.chance < l[i - 1].chance && x.again >= l[i - 1].again)), l.map((x) => `${x.p}→%${x.chance}`).join('  ')); }
  const s = [...list].sort((a, b) => b.chance - a.chance); is('nadir olanın tekrarı daha değerli', s.every((x, i) => !i || x.again >= s[i - 1].again));
  is('çark sırası eksiksiz', new Set(I.onWheel(list)).size === list.length);
}
for (const d of [0, 9, 10, 55, 100, 5000]) is(`${d} çeviriş sonra toplam 100`, Math.abs(sum(E.spinPrizes(d), 'weight') - 100) < 1e-9, `elit %${E.eliteChance(d)}`);
is('0 → 0,5  10 → 0,6  100 → 1,5', E.eliteChance(0) === 0.5 && E.eliteChance(9) === 0.5 && E.eliteChance(10) === 0.6 && E.eliteChance(100) === 1.5);

const pick = (l, k) => { let x = Math.random() * 100; return l.find((p) => (x -= p[k]) < 0) || l[0]; };
const N = 2e6; let dry = 0, hits = 0; const gaps = [];
for (let i = 0; i < N; i++) { if (pick(E.spinPrizes(dry), 'weight').type === 'elit') { hits++; gaps.push(dry + 1); dry = 0; } else dry++; }
gaps.sort((a, b) => a - b);
console.log(`\nElit çark: ortalama ${(N / hits).toFixed(0)} çevirişte bir, yarısı ${gaps[gaps.length >> 1]} çevirişten önce, şanssız %5 ${gaps[Math.floor(gaps.length * 0.95)]} çevirişten sonra`);
// Bütün hazineleri ve temaları olan oyuncu: her tekrar elmas. En kötü durum, yine de zararda kalmalı
for (const cost of [5, 4]) {
  let win = 0, all = 0; const H = 5000, K = 200;
  for (let h = 0; h < H; h++) { let g = 0, d = 0; for (let k = 0; k < K; k++) { g -= cost; const z = pick(E.spinPrizes(d), 'weight'); d = z.type === 'elit' ? 0 : d + 1; g += z.type === 'diamond' ? z.val : z.type === 'marti' ? -z.val : z.type === 'sandik' ? againGems(rollSkin(5)) : z.type === 'treasure' ? pick(I.NORMALS, 'chance').again : z.type === 'elit' ? pick(I.ELITES, 'chance').again : 0; } all += g; if (g > 0) win++; }
  console.log(`Çark ${cost} elmas, her şeyi toplamış oyuncu: çeviriş başına ${(all / H / K).toFixed(2)} elmas, 200 çevirişi kârla bitiren %${(100 * win / H).toFixed(1)}`);
}
console.log(bad ? `\n${bad} HATA` : '\nHepsi tamam'); process.exit(bad ? 1 : 0);
