// İnternetsiz oyun: sayfa önce internetten istenir, ulaşılamazsa cihazdaki son sürüm açılır.
// Adında özet olan dosyalar (betik, resim, müzik) hiç değişmediği için önce cihazdan verilir. /api/ isteklerine ve diğer sayfalara dokunulmaz.
const CACHE = 'shipmerge-1';
const DONE = '/_tamam'; // indirmesi biten sürüm; sunucuda böyle bir adres yok
const WAIT = 4000;
const scriptOf = (html) => (/\/_expo\/static\/js\/web\/AppEntry-[0-9a-f]+\.js/.exec(html) || [])[0];
const fetchInto = async (cache, url) => {
  const res = await fetch(url);
  if (res.status !== 200) throw new Error(url);
  await cache.put(url, res);
};

// Sayfa ancak betiği de cihazdaysa saklanır: yarım inmiş yeni sürüm çalışan eskisinin yerine geçmesin
const keepPage = async (res) => {
  if (res.status !== 200 || res.redirected) return;
  const js = scriptOf(await res.clone().text());
  if (!js) return;
  const cache = await caches.open(CACHE);
  if (!(await cache.match(js))) await fetchInto(cache, js);
  await cache.put('/', res);
};

const openPage = async (req, copy) => {
  const saved = await caches.match('/', { cacheName: CACHE });
  const net = fetch(req).then((res) => { copy(res.clone()); return res; });
  if (!saved) return net;
  const late = new Promise((r) => setTimeout(r, WAIT, null));
  const res = await Promise.race([net, late]).catch(() => null);
  return res && res.status < 500 ? res : saved;
};

// Oyun bazı resimleri adresin sonuna ek koyarak ister (?platform=web&hash=...); hepsi eksiz adıyla saklanır
const openFile = async (req, name, wait) => {
  const saved = await caches.match(name, { cacheName: CACHE });
  if (saved) return saved;
  const res = await fetch(req);
  if (res.status === 200) { const copy = res.clone(); wait(caches.open(CACHE).then((c) => c.put(name, copy)).catch(() => {})); }
  return res;
};

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const { request: req } = e, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || req.headers.has('range')) return;
  if (req.mode === 'navigate') {
    if (url.pathname !== '/') return;
    let copy;
    e.waitUntil(new Promise((done) => { copy = (res) => keepPage(res).catch(() => {}).then(done); setTimeout(done, 60e3); }));
    e.respondWith(openPage(req, copy));
  } else if (url.pathname.startsWith('/_expo/') || url.pathname.startsWith('/assets/')) {
    e.respondWith(openFile(req, url.pathname, (p) => e.waitUntil(p)));
  }
});

// Oyun boştayken ister: kalan resimleri indir. top doluysa (mobil veri) yalnızca o seviyeye kadarki gemiler iner, temalar inmez
const download = async (top) => {
  const cache = await caches.open(CACHE);
  await keepPage(await fetch('/', { cache: 'no-store' }));
  const list = await (await fetch('/dosyalar.json', { cache: 'no-store' })).json();
  const page = await cache.match('/');
  if (!page || scriptOf(await page.text()) !== list.js) return; // tam o sırada yeni sürüm çıktıysa bir sonraki açılışta
  const mark = `${list.js} ${top || 'hepsi'}`, done = await cache.match(DONE);
  if (done && [mark, `${list.js} hepsi`].includes(await done.text())) return;
  const has = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  const isWanted = (f) => !top || (!f.includes('/temalar/') && !(+(/\/ships\/\D+(\d+)\./.exec(f) || [])[1] > top));
  const todo = list.files.filter((f) => !has.has(f) && isWanted(f));
  await Promise.all([1, 2, 3].map(async () => { while (todo.length) await fetchInto(cache, todo.shift()); }));
  const all = new Set(['/', DONE, ...list.files]);
  await Promise.all([...has].filter((f) => !all.has(f)).map((f) => cache.delete(f)));
  await cache.put(DONE, new Response(mark));
};
let running = null;
self.addEventListener('message', (e) => {
  if (!e.data || e.data.is !== 'indir') return;
  running = running || download(e.data.top).catch(() => {}).then(() => { running = null; });
  e.waitUntil(running);
});
