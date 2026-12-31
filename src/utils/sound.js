// Oyunun sesleri. Efektler tarayıcıda anlık üretilir, müzikler tools/muzik.py, muzik_liman.py, muzik_bitis.py ve muzik_giris.py ile bestelendi: hepsi telifsizdir.
import { Asset } from 'expo-asset';

// Her limanın kendi müziği (tools/muzik_liman.py; ports.js skin anahtarıyla): [dosya, döngünün uzunluğu sn, döngünün başı]. giris: açılış ekranı (Intro.js), bitis: bütün filo Seviye 500 olunca oynayan sahne
const TRACKS = {
  mercan: [require('../../assets/audio/muzik.mp3'), 50.526326530612245],
  zumrut: [require('../../assets/audio/zumrut.mp3'), 78.36734693877551],
  kristal: [require('../../assets/audio/kristal.mp3'), 66.97673469387755],
  gokyuzu: [require('../../assets/audio/gokyuzu.mp3'), 72.45283446712018],
  sonsuz: [require('../../assets/audio/sonsuz.mp3'), 83.47825396825397],
  giris: [require('../../assets/audio/giris.mp3'), 19.2, 4.8],
  bitis: [require('../../assets/audio/bitis.mp3'), 38.4, 33.6],
};
const MUSIC_START = 0.5; // liman müziklerinde dosyanın iki ucunda döngüden pay var
export const ENDING_PEAK = 28.8; // bitiş müziğinin doruğu (sn)
const INTRO_ENDS = 23.6; // giriş müziğinin tek çalışı (sn)
const FADE = 2.6; // liman değişince iki müzik bu sürede (sn) iç içe geçer
const MUSIC_GAIN = 0.15; // her seviye için kazanç; müzik dosyası kısık olduğundan 10. seviyede bile (1,5) ses patlamaz
const PREF_KEY = 'shipmerge.ses';

let ctx = null;
let sfxOut = null;
let musicOut = null;
let track = 'mercan'; // bulunulan limanın müziği
let scene = null; // süren sahne: { key, zero }. zero: müziğin 0. saniyesinin anı (performance.now); geç inen müzik sahneye kaldığı yerden yetişir. null: ne zaman başlarsa baştan çalar
let playing = null; // çalan müzik: { key, src, gain, zero }, zero: müziğin 0. saniyesi (ses saatiyle)
let loading = null; // indirilen müziğin anahtarı
const lastPlayed = {};
let cfg = { soundEnabled: true, soundVolume: 7, musicEnabled: true, musicVolume: 4, vibrationEnabled: true };

const readPrefs = () => {
  try { return JSON.parse(window.localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; }
};
cfg = { ...cfg, ...readPrefs() };
export const getAudioPrefs = () => cfg;

const level = (on, v, max) => (on ? Math.pow(v / 10, 1.6) * max : 0);

const wanted = () => (scene ? scene.key : track);
const begin = (key, buffer) => {
  const [, loop, loopStart = MUSIC_START] = TRACKS[key], src = ctx.createBufferSource(), gain = ctx.createGain(), t = ctx.currentTime;
  const isScene = !!scene && scene.key === key, isJump = !!playing && playing.key === key; // atlama: sahne geçilince müziğin doruğuna
  const fade = isJump ? 0.12 : isScene ? 1 : FADE;
  let at = !isScene ? MUSIC_START : scene.zero === null ? 0 : Math.max(0, (performance.now() - scene.zero) / 1000);
  if (at > loopStart + loop) at = loopStart + ((at - loopStart) % loop);
  src.buffer = buffer;
  src.loop = true;
  src.loopStart = loopStart;
  src.loopEnd = loopStart + loop;
  src.connect(gain).connect(musicOut);
  if (playing) {
    const old = playing;
    old.gain.gain.cancelScheduledValues(t);
    old.gain.gain.setTargetAtTime(0, t, fade / 4);
    old.src.stop(t + fade * 1.5);
    old.src.onended = () => old.gain.disconnect(); // çözülmüş müzik bellekte kalmasın
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + (isJump ? 0.03 : fade));
  }
  src.start(t, at);
  playing = { key, src, gain, zero: t - at };
  if (key === 'giris') endIntro();
};
// Giriş müziği bir kez baştan sona çalar, sonra limanın müziğine geçer: oyun o sırada çoktan açılmış olabilir. Sekme arkadayken müzik durur, süre de beklemiş olur
const endIntro = () => {
  if (!scene || scene.key !== 'giris' || !playing || playing.key !== 'giris') return;
  const left = playing.zero + INTRO_ENDS - ctx.currentTime;
  if (left <= 0.05) stopScene(); else setTimeout(endIntro, Math.max(200, left * 1000));
};
const startMusic = async () => {
  if (!ctx || loading || (playing && playing.key === wanted()) || !cfg.musicEnabled || cfg.musicVolume === 0) return;
  const key = wanted(), [file] = TRACKS[key];
  loading = key;
  try {
    const res = await fetch(Asset.fromModule(file).uri);
    if (!res.ok) throw new Error('muzik');
    const buffer = await ctx.decodeAudioData(await res.arrayBuffer());
    if (key === wanted()) begin(key, buffer);
    loading = null;
    if (key !== wanted()) startMusic(); // inerken liman değişti ya da bitiş başladı
  } catch (e) {
    loading = null; // bağlantı koptuysa ayar değişince ya da sonraki dokunuşta yeniden dener; o ana kadar eski müzik sürer
  }
};
// key: ports.js'teki liman temasının anahtarı
export const setTrack = (key) => {
  if (!TRACKS[key] || key === track) return;
  track = key;
  startMusic();
};
// Bitiş müziğini second. saniyesinden çalar; zaten oralardaysa dokunmaz, değilse oraya atlar. Müzik kapalıysa false döner
export const playEnding = (second) => {
  scene = { key: 'bitis', zero: performance.now() - second * 1000 };
  if (playing && playing.key === 'bitis' && Math.abs(ctx.currentTime - playing.zero - second) > 0.35) begin('bitis', playing.src.buffer);
  startMusic();
  return isMusicOn();
};
// Giriş müziği. Tarayıcı ses için ilk dokunuşu bekler: dokunuş oyun açıldıktan sonra gelirse müzik o anda baştan başlar. İzin veren (oyunu sık açan ya da kuran) Chrome'da dokunmadan çalar
export const playIntro = () => {
  if (!isMusicOn()) return; // müziği kapalı olan sonradan açarsa limanın müziği çalar
  scene = { key: 'giris', zero: null };
  fetch(Asset.fromModule(TRACKS.giris[0]).uri).then((r) => r.blob()).catch(() => {});
  if (navigator.userAgentData) unlock();
};
export const isSoundOpen = () => !isMusicOn() || (!!ctx && ctx.state === 'running');
export const stopScene = () => { scene = null; startMusic(); }; // liman müziği iç içe geçerek döner
export const warmEnding = () => { if (isMusicOn()) fetch(Asset.fromModule(TRACKS.bitis[0]).uri).then((r) => r.blob()).catch(() => {}); }; // son gemiler birleşirken iner, sahne beklemez

// Müzik kapalıyken ve ses çalmıyorken ses donanımı da dinlenir; sonraki seste hemen uyanır
let restTimer = null;
const isMusicOn = () => cfg.musicEnabled && cfg.musicVolume > 0;
const rest = () => {
  clearTimeout(restTimer);
  if (!isMusicOn()) restTimer = setTimeout(() => { if (ctx && ctx.state === 'running' && !isMusicOn()) ctx.suspend(); }, 5000);
};
const wake = () => ctx.resume().catch(() => {}); // her seferinde yeniden istenir: iPhone dokunuşsuz isteği askıda bırakabiliyor

const applyLevels = () => {
  if (!ctx) return;
  sfxOut.gain.setTargetAtTime(level(cfg.soundEnabled, cfg.soundVolume, 0.55), ctx.currentTime, 0.02);
  musicOut.gain.setTargetAtTime(cfg.musicEnabled ? cfg.musicVolume * MUSIC_GAIN : 0, ctx.currentTime, 0.25);
  startMusic();
  if (isMusicOn() && ctx.state === 'suspended' && !document.hidden) wake();
  rest();
};

export const setAudio = (next) => {
  cfg = next;
  try { window.localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch (e) { /* gizli modda depolama kapalı olabilir */ }
  applyLevels();
};

const tone = (freq, at, dur, gain, { type = 'triangle', to, swell } = {}) => {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + (swell ? dur * 0.95 : 0.006)); // swell: giderek yükselir
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(sfxOut);
  o.start(t);
  o.stop(t + dur + 0.02);
};

const noise = (at, dur, gain, from, to = from, swell = false) => {
  const t = ctx.currentTime + at;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource();
  s.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(swell ? 0.001 : gain, t);
  if (swell) g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.95);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sfxOut);
  s.start(t);
};

const notes = (list, step, dur, gain, opt) => list.forEach((f, i) => tone(f, i * step, dur, gain, opt));

const SOUNDS = {
  click: () => { tone(700, 0, 0.06, 0.28, { to: 420 }); noise(0, 0.02, 0.12, 2500); },
  buy: () => { tone(988, 0, 0.09, 0.25); tone(1319, 0.07, 0.28, 0.28); },
  merge: () => { notes([523, 659, 784], 0.05, 0.22, 0.28); tone(1568, 0.15, 0.4, 0.13, { type: 'sine' }); },
  splash: () => noise(0, 0.45, 0.35, 1400, 350),
  chest: () => { noise(0, 0.12, 0.25, 500, 900); notes([392, 523, 659, 784], 0.07, 0.25, 0.24); },
  reward: () => { notes([1319, 1568, 1319, 2093], 0.06, 0.2, 0.18); },
  levelup: () => { notes([523, 659, 784, 1047], 0.1, 0.35, 0.28); notes([262, 392], 0.3, 0.6, 0.18, { type: 'sine' }); },
  win: () => { notes([659, 784, 1047, 1319], 0.09, 0.35, 0.28); tone(2093, 0.36, 0.6, 0.1, { type: 'sine' }); },
  final: () => { notes([392, 523, 659, 784, 659, 784, 1047], 0.34, 1.1, 0.24); notes([131, 196, 262], 0.8, 2.4, 0.18, { type: 'sine' }); notes([1319, 1568, 2093], 0.3, 1.6, 0.08, { type: 'sine' }); },
  error: () => { tone(230, 0, 0.12, 0.3); tone(170, 0.11, 0.2, 0.3); },
  trol: () => { notes([311, 294, 277], 0.2, 0.2, 0.24); tone(262, 0.6, 0.6, 0.26, { to: 196 }); },
  tick: () => { tone(1500, 0, 0.025, 0.16, { to: 900 }); },
  unlock: () => { // çarpışma 0,9. saniyede (UnlockShow ile eşleşir)
    noise(0, 0.9, 0.3, 250, 3200, true);
    tone(180, 0, 0.9, 0.22, { type: 'sine', to: 900, swell: true });
    tone(130, 0.9, 0.55, 0.6, { type: 'sine', to: 42 });
    noise(0.9, 0.4, 0.4, 1800, 300);
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.98 + i * 0.09, 0.4, 0.26));
    [523, 784, 1047].forEach((f) => tone(f, 1.5, 2, 0.2));
    tone(2093, 1.5, 1.6, 0.1, { type: 'sine' });
  },
  gecis: () => { // liman değişimi: geçidin açılışı 3. saniyede (PortTravel ile eşleşir)
    notes([392, 523, 659], 0.26, 0.9, 0.16);
    noise(1.2, 1.8, 0.24, 220, 2600, true);
    tone(110, 1.2, 1.8, 0.2, { type: 'sine', to: 660, swell: true });
    tone(98, 3, 0.8, 0.5, { type: 'sine', to: 41 });
    noise(3, 0.7, 0.22, 2400, 400);
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 3.1 + i * 0.11, 0.9, 0.2));
    [262, 392, 523, 659].forEach((f) => tone(f, 3.8, 2.4, 0.13));
  },
  korsan: () => { [196, 185, 147].forEach((f, i) => tone(f, i * 0.2, 0.34, 0.26)); noise(0, 0.5, 0.18, 900, 300); },
  top: () => { tone(150, 0, 0.16, 0.42, { type: 'sine', to: 55 }); noise(0, 0.1, 0.26, 1500, 400); },
  kalkan: () => { tone(1180, 0, 0.09, 0.16, { to: 760 }); tone(2360, 0, 0.05, 0.07); },
  bomba: () => { tone(120, 0, 0.5, 0.6, { type: 'sine', to: 36 }); noise(0, 0.5, 0.42, 1600, 180); },
  sondur: () => { noise(0, 0.28, 0.24, 5200, 1400); tone(620, 0, 0.12, 0.16, { to: 980 }); },
  elit: () => { // patlama 0,55. saniyede (EliteShow ile eşleşir)
    noise(0, 0.55, 0.26, 300, 4200, true);
    tone(200, 0, 0.55, 0.2, { type: 'sine', to: 1200, swell: true });
    tone(140, 0.55, 0.9, 0.7, { type: 'sine', to: 34 });
    noise(0.55, 0.9, 0.42, 2600, 200);
    [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.68 + i * 0.08, 0.6, 0.22));
    [262, 392, 523, 659, 784].forEach((f) => tone(f, 1.3, 2.6, 0.14));
    [2093, 2637, 3136].forEach((f, i) => tone(f, 1.5 + i * 0.16, 1.4, 0.06, { type: 'sine' }));
  },
  sonar: () => { [0.22, 0.09, 0.04].forEach((g, i) => tone(880, i * 0.32, 0.5, g, { type: 'sine' })); },
};

// Titreşim (ms: titre, dur, titre...). iPhone tarayıcıları desteklemez.
const VIBRATION = { merge: 25, buy: 12, top: 15, chest: [15, 30, 15], reward: 20, win: [30, 40, 30], bomba: 90, sondur: 15, elit: [15, 535, 140, 60, 140], error: [40, 50, 40], unlock: [15, 885, 80, 60, 120] };
export const canVibrate = typeof navigator !== 'undefined' && !!navigator.vibrate && window.matchMedia('(pointer: coarse)').matches;

export const play = (name) => {
  if (canVibrate && cfg.vibrationEnabled && VIBRATION[name] && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(VIBRATION[name]);
  if (!ctx || document.hidden || !cfg.soundEnabled || cfg.soundVolume === 0) return;
  const now = performance.now();
  if (now - (lastPlayed[name] || -1e9) < 35) return; // aynı ses üst üste binmesin
  lastPlayed[name] = now;
  rest();
  if (ctx.state === 'running') SOUNDS[name](); else wake().then(() => { if (ctx.state === 'running' && performance.now() - now < 400) SOUNDS[name](); }); // geç uyanırsa bayat ses çalmasın
};

// Tarayıcılar sesi ancak ilk dokunuştan sonra açmaya izin verir.
const unlock = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    sfxOut = ctx.createGain();
    musicOut = ctx.createGain();
    sfxOut.gain.value = 0;
    musicOut.gain.value = 0;
    sfxOut.connect(ctx.destination);
    musicOut.connect(ctx.destination);
    applyLevels();
  }
  if (ctx.state !== 'running' && !document.hidden) wake();
  startMusic();
  rest();
};

if (typeof document !== 'undefined') {
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((e) => document.addEventListener(e, unlock, true));
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[tabindex="0"], button, [role="switch"]');
    if (el && el.getAttribute('aria-disabled') !== 'true') play('click');
  }, true);
  // Sekme arka plana geçince müzik de susar
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else { wake(); rest(); }
  });
}
