import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

// Telefonda oyun dik ekran içindir, tablette iki yönde de tam ekran açılır. Ekran boyutuna değil cihazın yönüne bakılır: klavye açılınca da ekran enine görünür.
const isPhone = () => Math.min(window.screen.width, window.screen.height) < 500;
// Kurulu uygulamanın yönü. Manifest yön istemez: dik ekrana kilitli uygulamayı Android yan tutulan tablette ortada dar açıp iki yanı siyah bırakıyordu.
// Eski manifestle kurulmuş uygulamada da kilit böylece kalkar. Sıradan tarayıcı sekmesi kilide izin vermez, sorun olmaz.
const setTurn = () => {
  const o = window.screen.orientation;
  if (!o || !o.lock || !window.matchMedia('(pointer: coarse)').matches) return;
  try { o.lock(isPhone() ? 'portrait' : 'any').catch(() => {}); } catch (e) { /* desteklenmiyor */ }
};
const isSideways = () => !!window.screen.orientation && window.screen.orientation.type.startsWith('landscape')
  && isPhone() && window.matchMedia('(pointer: coarse)').matches;

export const useSideways = () => {
  const [is, setIs] = useState(isSideways);
  useEffect(() => {
    setTurn();
    const o = window.screen.orientation;
    if (!o || !o.addEventListener) return;
    const f = () => setIs(isSideways());
    o.addEventListener('change', f);
    return () => o.removeEventListener('change', f);
  }, []);
  return is;
};

const box = { position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 100002, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#04122b', color: '#fff', textAlign: 'center', fontFamily: 'system-ui, sans-serif' };
export const TurnPhone = () => createPortal(
  <div style={box} role="alert">
    <div style={{ width: 34, height: 60, border: '3px solid #00E5FF', borderRadius: 8 }} />
    <div style={{ marginTop: 14, fontSize: 19, fontWeight: 900, color: '#00E5FF' }}>Telefonu dik tut</div>
    <div style={{ marginTop: 4, color: '#d5e1f2' }}>Oyun kaldığı yerde bekliyor.</div>
  </div>,
  document.body,
);
