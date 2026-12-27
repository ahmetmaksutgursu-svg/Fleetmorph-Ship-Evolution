// İnternetsiz oyun (public/sw.js): giriş yapmış oyuncunun cihazına oyunun dosyaları bir kez, oyun açıldıktan sonra sessizce iner.
const AFTER = 20 * 1000; // açılışı yavaşlatmasın
const NEAR = 15; // mobil veride: sıradaki bu kadar gemi

export const startOffline = (level) => {
  const canTest = () => { try { return window.localStorage.getItem('shipmerge.sw') === '1'; } catch (e) { return false; } }; // yerel sunucuda yalnızca istenirse
  if (__DEV__ || !navigator.serviceWorker || !(window.location.protocol === 'https:' || canTest())) return undefined;
  navigator.serviceWorker.register('/sw.js').catch(() => {});
  const timer = setTimeout(async () => {
    const { saveData, type } = navigator.connection || {};
    try { (await navigator.serviceWorker.ready).active.postMessage({ is: 'indir', top: saveData || type === 'cellular' ? level() + NEAR : 0 }); } catch (e) { /* bir sonraki açılışta */ }
  }, AFTER);
  return () => clearTimeout(timer);
};
