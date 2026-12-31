// Liman binaları: elmasla alınan kalıcı geliştirmeler, her biri HARBOR_STEPS kademe. perk: skins.js perksOf'taki avantajla aynı ad, step: her kademenin
// yüzde katkısı, power: kademe başına korsana vuruş gücü (yüzde), base: ilk kademenin elması; sonrakiler GROW ile artar, beşe yuvarlanır.
// Bütün binaların toplamı 6.180 elmas, oyun boyunca kazanılanın üçte birinden az: kazanç saatte hep ~200 olduğu için fiyat da yumuşak artar; tools/gorev.mjs binaların ilerlemeye etkisini gösterir.
// Altın bonusu bilerek yok. Market ve sandık kazancı dolaylı hızlandırır: step ya da kademe artarsa sunucudaki MARGIN (egri.js) de gözden geçirilmeli.
export const HARBOR_STEPS = 15;
const GROW = 1.15;
const tr = (n) => n.toLocaleString('tr-TR');
export const HARBOR = [
  { key: 'tersane', name: 'Tersane', note: 'Gemiler daha ucuza yapılır', perk: 'market', step: 0.5, base: 30, text: (n) => `Market %${tr(n)} ucuz` },
  { key: 'vinc', name: 'Yük Vinci', note: 'Sandıklar çabuk iner', perk: 'chest', step: 1, base: 30, text: (n) => `Sandıklar %${tr(n)} sık` },
  { key: 'kule', name: 'Fırtına Kulesi', note: 'Rüzgârı ve şimşeği tutar', perk: 'boost', step: 1.5, base: 25, text: (n) => `Güçlendirme %${tr(n)} uzun` },
  { key: 'ambar', name: 'Ambar', note: 'Kazancını saklar', perk: 'away', step: 2.5, base: 20, text: (n) => `Sen yokken +%${tr(n)} altın` },
  { key: 'batarya', name: 'Top Bataryası', note: 'Her kademe korsana vuruşunu %2 güçlendirir', perk: 'loot', step: 3, power: 2, base: 25, text: (n) => `Korsan altını %${tr(n)} fazla` },
].map((b) => ({ ...b, costs: Array.from({ length: HARBOR_STEPS }, (_, i) => 5 * Math.round((b.base * GROW ** i) / 5)) }));
const levelOf = (port, b) => Math.max(0, Math.min(HARBOR_STEPS, Math.floor(Number(port[b.key])) || 0));
// port: { tersane: kademe, ... }
export const harborList = (port) => HARBOR.map((b) => { const level = levelOf(port, b); return { ...b, level, cost: b.costs[level] || null }; });
export const harborPerks = (port) => ({ ...Object.fromEntries(HARBOR.map((b) => [b.perk, levelOf(port, b) * b.step])), power: HARBOR.reduce((n, b) => n + levelOf(port, b) * (b.power || 0), 0) });
export const harborTotal = (port) => HARBOR.reduce((n, b) => n + levelOf(port, b), 0);
export const HARBOR_MAX = HARBOR.length * HARBOR_STEPS;
// Binalar eskiden 5 kademeydi ve her kademe şimdikinin iki katını verirdi: eski kaydın kademesi ikiye katlanır, etkisi aynı kalır. Kayıttaki kademe: 15 bir kez yapıldığını gösterir
// İşareti eski sürümce silinmiş ama çoktan katlanmış kayda (ports.js isStripped) dokunulmaz
export const upgradeHarbor = (save) => (!save || save.kademe === HARBOR_STEPS ? save : save.clock && save.clock.extra ? { ...save, kademe: HARBOR_STEPS } : { ...save, kademe: HARBOR_STEPS, liman: Object.fromEntries(Object.entries(save.liman || {}).map(([k, n]) => [k, Math.min(HARBOR_STEPS, (Number(n) || 0) * 2)])) });
