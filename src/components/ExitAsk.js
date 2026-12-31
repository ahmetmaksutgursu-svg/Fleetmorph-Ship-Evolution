import React, { useState } from 'react';
import { createPortal } from 'react-dom';

// Android uygulamasında ana ekrandayken geri tuşuna basılınca
const CSS = `
.ex { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 100003; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(2,8,22,.78); color: #d5e1f2; font: 14px/1.45 system-ui, sans-serif; text-align: center }
.ex-box { box-sizing: border-box; width: 100%; max-width: 340px; padding: 22px 18px 18px; border-radius: 24px; background: linear-gradient(#17335f, #0a1833); box-shadow: 0 0 0 1px rgba(133,190,240,.32), 0 24px 60px rgba(0,0,0,.55) }
.ex h2, .ex p { text-wrap: balance } .ex h2 { margin: 0; font-size: 19px; line-height: 1.3; font-weight: 800; color: #fff } .ex p { margin: 8px 0 0 }
.ex-iki { display: flex; gap: 10px; margin-top: 18px }
.ex button { flex: 1; min-height: 48px; border: 0; border-radius: 14px; font: 800 15px system-ui, sans-serif; cursor: pointer; -webkit-tap-highlight-color: transparent }
.ex .ex-kal { background: linear-gradient(#ffd75e, #f7b521); box-shadow: 0 3px 0 #a96f08; color: #3b2300 } .ex .ex-cik { background: rgba(255,255,255,.12); color: #fff }
.ex button:focus-visible { outline: 2px solid #7fe3ff; outline-offset: 2px }
`;

export default function ExitAsk({ isSaved, onStay }) {
  const [isStuck, setIsStuck] = useState(false); // tarayıcı pencereyi kapattırmadı
  const leave = () => { window.close(); setTimeout(() => setIsStuck(true), 400); };
  return createPortal(
    <div className="ex" role="alertdialog" aria-label="Oyundan çıkılsın mı?">
      <style>{CSS}</style>
      <div className="ex-box">
        <h2>Çıkmak istediğine emin misin kaptan?</h2>
        {isStuck ? <p>Çıkmak için bir kez daha geri tuşuna bas.</p> : isSaved && <p>İlerlemen kaydedildi, gemilerin seni burada bekler.</p>}
        <div className="ex-iki">
          <button className="ex-cik" onClick={leave}>Çık</button>
          <button className="ex-kal" onClick={onStay}>Oyunda kal</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
