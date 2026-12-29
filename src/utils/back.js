import { useEffect, useRef } from 'react';
import { isApp } from './install';

// Android uygulamasında telefonun geri tuşu: en üstteki pencereyi kapatır, açık pencere yoksa çıkış sorusunu açar.
// Tarayıcı sekmesinde geri tuşuna dokunulmaz.
const stack = [];

// f: geri basılınca yapılacak iş; false dönerse çıkış sorulur
export const useBack = (f, isOn = true) => {
  const run = useRef(f);
  run.current = f;
  useEffect(() => {
    if (!isOn) return undefined;
    const h = () => run.current();
    stack.push(h);
    return () => { stack.splice(stack.indexOf(h), 1); };
  }, [isOn]);
};

const GUARDS = 3;
const level = () => (window.history.state && window.history.state.geri) || 0;

// onAsk: çıkış sorusunu aç. Soru açıkken tuş serbesttir: bir kez daha basan doğrudan çıkar. Dönen resume, soru kapanınca nöbeti yeniden başlatır.
export const watchBack = (onAsk) => {
  if (!isApp || !/Android/.test(navigator.userAgent)) return { resume: () => {}, stop: () => {} };
  let isAsking = false, watcher = null;
  const press = () => {
    const top = stack[stack.length - 1];
    if (top && top() !== false) return;
    isAsking = true;
    onAsk();
  };
  if (window.CloseWatcher) {
    const arm = () => {
      isAsking = false;
      watcher = new window.CloseWatcher();
      watcher.onclose = () => { watcher = null; press(); if (!isAsking) arm(); };
    };
    arm();
    return { resume: () => { if (!watcher) arm(); }, stop: () => { if (watcher) watcher.destroy(); } };
  }
  // Eski tarayıcı: geçmişe boş adımlar eklenir. Dokunmadan eklenen adımı tarayıcı atladığı için dokunuşlarda tamamlanır.
  const fill = () => { if (!isAsking) for (let i = level() + 1; i <= GUARDS; i++) window.history.pushState({ geri: i }, ''); };
  const onPop = () => {
    if (isAsking) return;
    press();
    if (isAsking && level()) window.history.go(-level());
  };
  window.addEventListener('pointerup', fill);
  window.addEventListener('popstate', onPop);
  return { resume: () => { isAsking = false; fill(); }, stop: () => { window.removeEventListener('pointerup', fill); window.removeEventListener('popstate', onPop); } };
};
