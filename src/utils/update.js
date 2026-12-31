import { useEffect, useRef } from 'react';

// Açık kalan sayfa yeni sürüme kendisi geçer. canReload: oyuncunun bir şeyi yarıda kalmayacaksa true
const DONE = 'shipmerge.surum';
const pick = (text) => (/AppEntry-[0-9a-f]+/.exec(text) || [])[0];

const currentScript = () => { const s = document.querySelector('script[src*="AppEntry-"]'); return s && pick(s.src); };
// Yeni sürüm yayındaysa sayfa yenilenir. can: () => şu an yenilenebilir mi
const reloadIfNew = async (can) => {
  const mine = currentScript();
  if (!mine || document.hidden) return;
  try {
    const live = pick(await (await fetch('/', { cache: 'no-store' })).text());
    // aynı sürüm için ikinci kez yenilenmez: önbellek eski sayfayı verirse döngüye girmesin
    if (!live || live === mine || window.sessionStorage.getItem(DONE) === live || !can()) return;
    window.sessionStorage.setItem(DONE, live);
    window.location.reload();
  } catch (e) { /* bağlantı yok */ }
};
export const updateNow = () => reloadIfNew(() => true); // sunucu "bu kayıt daha yeni bir sürümden" dedi: beklenmez

export function useAutoUpdate(canReload) {
  const can = useRef(canReload);
  can.current = canReload;
  useEffect(() => {
    if (!currentScript()) return undefined;
    const look = () => reloadIfNew(() => can.current);
    const timer = setInterval(look, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', look);
    look();
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look); };
  }, []);
}
