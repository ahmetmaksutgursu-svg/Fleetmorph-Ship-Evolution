import React, { useState } from 'react';
import { getChoice, setChoice } from '../utils/pace';

// Ayarlar'daki görüntü seçimi; cihaza özeldir, hesaba yazılmaz
const CSS = `
.gr { display: flex; gap: 4px; padding: 4px; border-radius: 13px; background: rgba(4,14,34,.55) }
.gr button { flex: 1; min-height: 44px; padding: 3px 5px; border: 0; border-radius: 10px; background: none; color: #a9bddb; font: 700 13.5px/1.15 system-ui, sans-serif; cursor: pointer } .gr button[aria-checked=true] { background: #1e6fb0; color: #fff } .gr button:focus-visible { outline: 2px solid #7fe3ff }
.gr-not { margin: 8px 2px 0; font: 12.5px/1.45 system-ui, sans-serif; color: #9fb6d6 }
`;
const MODES = [
  ['oto', 'Otomatik', 'Deniz süsleri açık. Telefonun zorlanırsa oyun süsleri kendisi azaltır.'],
  ['hizli', 'En iyi performans', 'Deniz süsleri kapanır; gemiler ve çark en akıcı hâliyle hareket eder.'],
  ['pil', 'Pil dostu', 'Telefon en az ısınır, ama gemiler biraz daha kesik kesik yüzer.'],
];
export default function PaceSetting() {
  const [mode, setMode] = useState(getChoice);
  return (
    <div>
      <style>{CSS}</style>
      <div className="gr" role="radiogroup" aria-label="Görüntü">
        {MODES.map(([key, name]) => <button key={key} role="radio" aria-checked={mode === key} onClick={() => { setChoice(key); setMode(key); }}>{name}</button>)}
      </div>
      <p className="gr-not">{MODES.find((m) => m[0] === mode)[2]}</p>
    </div>
  );
}
