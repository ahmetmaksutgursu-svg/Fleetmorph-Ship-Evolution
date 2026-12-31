import React, { useEffect, useRef, useState } from 'react';
import Ico from './Ico';
import { toast } from './Toast';
import { adminAction, listPlayers } from '../utils/admin';

// Yönetici paneli: oyuncu arama, elmas, ad, yasak; ikinci sekmede oynama süreleri. Her işlemin yetkisini sunucu denetler.
const CSS = `
.ad input { width: 100%; min-width: 0; height: 44px; padding: 0 14px; border: 1px solid rgba(133,190,240,.35); border-radius: 12px; outline: none; background: rgba(4,14,34,.55); color: #fff; font: 16px system-ui, sans-serif }
.ad input:focus { border-color: #7fe3ff } .ad input::placeholder { color: #8fa6c8 }
.ad-note { margin: 10px 2px; font-size: 12.5px; color: #a9bddb }
.ad-card { margin-top: 8px; border-radius: 14px; background: rgba(255,255,255,.05) } .ad-card.ad-on { box-shadow: inset 0 0 0 1px rgba(127,227,255,.45) }
.ad .ad-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 14px; border-radius: 14px; background: none; text-align: left }
.ad-who { flex: 1; min-width: 0 } .ad-who b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; color: #fff } .ad-who span { font-size: 12.5px; color: #a9bddb }
.ad-tag { flex: none; padding: 3px 9px; border-radius: 8px; background: rgba(127,227,255,.16); color: #9be9ff; font-size: 12px; font-weight: 700 } .ad-tag.ad-gri { background: rgba(255,255,255,.09); color: #a9bddb } .ad-tag.ad-red { background: rgba(255,90,80,.2); color: #ffb0a8 }
.ad-gem { display: flex; align-items: center; gap: 4px; font-weight: 700; color: #fff; font-variant-numeric: tabular-nums }
.ad-box { padding: 2px 14px 14px } .ad-box h4 { margin: 14px 0 7px; font-size: 13px; color: #c3d4ec }
.ad-line { display: flex; gap: 8px }
.ad .ad-btn { flex: none; min-height: 44px; padding: 0 14px; border-radius: 12px; background: #1e6fb0; color: #fff; font-size: 14px; font-weight: 700 }
.ad .ad-btn:hover { filter: brightness(1.12) } .ad .ad-btn:disabled { opacity: .45; cursor: default; filter: none }
.ad .ad-soft { background: rgba(255,255,255,.1) } .ad .ad-danger { background: #b3322b }
.ad-sekme { display: flex; gap: 4px; margin-bottom: 12px; padding: 4px; border-radius: 14px; background: rgba(4,14,34,.55) }
.ad .ad-sekme button { flex: 1; min-height: 42px; border-radius: 11px; background: none; color: #a9bddb; font-size: 14px; font-weight: 700 } .ad .ad-sekme button[aria-selected=true] { background: #1e6fb0; color: #fff }
.ad-top { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; padding: 14px 16px; border-radius: 16px; background: rgba(127,227,255,.1) }
.ad-top b { display: block; font-size: 27px; line-height: 1.15; font-weight: 800; color: #fff; font-variant-numeric: tabular-nums } .ad-top span { font-size: 12.5px; line-height: 1.35; color: #b9cfec }
.ad-sure { margin-top: 8px; padding: 11px 14px; border-radius: 14px; background: rgba(255,255,255,.05) } .ad-sure > div { display: flex; align-items: center; gap: 10px } .ad-sure em { flex: none; font-style: normal; font-size: 15px; font-weight: 700; color: #ffd75e; font-variant-numeric: tabular-nums } .ad-sure em.ad-yok { color: #8fa6c8; font-weight: 500; font-size: 13px }
.ad-cubuk { display: block; height: 4px; margin-top: 8px; border-radius: 2px; background: rgba(255,255,255,.09); overflow: hidden } .ad-cubuk i { display: block; height: 100%; border-radius: 2px; background: #ffc832 }
.ad-end { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px } .ad-end .ad-btn { flex: 1 1 150px }
`;

const ago = (ms) => {
  if (!ms) return '';
  const m = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  return m < 2 ? 'az önce' : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.floor(m / 60)} sa önce` : `${Math.floor(m / 1440)} gün önce`;
};

const hours = (ms) => (ms / 3600e3).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
const spent = (ms) => (ms < 3600e3 ? `${Math.floor(ms / 60e3)} dk` : `${hours(ms)} saat`);
const TimeRow = ({ p, most }) => (
  <div className="ad-sure">
    <div>
      <div className="ad-who"><b>{p.ad}</b><span>{[p.seviye && `Seviye ${p.seviye}`, p.yildiz > 0 && `${p.yildiz + 1}. Liman`, ago(p.guncel)].filter(Boolean).join(' · ')}</span></div>
      {p.yasak ? <span className="ad-tag ad-red">Yasaklı</span> : p.ben && <span className="ad-tag">Sen</span>}
      {p.sure === null ? <em className="ad-yok">Bilinmiyor</em> : <em>{spent(p.sure)}</em>}
    </div>
    {p.sure !== null && <span className="ad-cubuk"><i style={{ width: `${most ? Math.max(1, (p.sure / most) * 100) : 0}%` }} /></span>}
  </div>
);

// Geri dönüşü oyuncuyu etkileyen işlemler iki dokunuş ister
const Danger = ({ label, sure, disabled, onClick }) => {
  const [asked, setAsked] = useState(false);
  useEffect(() => { if (asked) { const t = setTimeout(() => setAsked(false), 4000); return () => clearTimeout(t); } }, [asked]);
  return <button className={`ad-btn ${asked ? 'ad-danger' : 'ad-soft'}`} disabled={disabled} onClick={() => { if (asked) onClick(); setAsked(!asked); }}>{asked ? sure : label}</button>;
};

const Player = ({ p, isOpen, isBusy, format, onToggle, onAct }) => {
  const [gems, setGems] = useState('');
  const [name, setName] = useState(p.ad);
  useEffect(() => { setName(p.ad); }, [p.ad]);
  const n = /^\d{1,6}$/.test(gems) ? Number(gems) : 0;
  const give = async (miktar, text) => { if (await onAct(p, { islem: 'elmas', miktar }, text)) setGems(''); };
  const info = [p.seviye && `Seviye ${p.seviye}`, p.yildiz > 0 && `${p.yildiz + 1}. Liman`, p.puan !== null ? `${format(p.puan)} puan` : 'Sıralamada değil', ago(p.guncel)].filter(Boolean).join(' · ');
  return (
    <div className={`ad-card${isOpen ? ' ad-on' : ''}`}>
      <button className="ad-row" aria-expanded={isOpen} onClick={onToggle}>
        <div className="ad-who"><b>{p.ad}</b><span>{info}</span></div>
        {p.yasak ? <span className="ad-tag ad-red">Yasaklı</span> : p.ben && <span className="ad-tag">Sen</span>}
        {p.elmas === null ? <span className="ad-tag ad-gri">Kaydı kapalı</span> : <span className="ad-gem"><Ico n="elmas" s={18} />{format(Math.max(0, p.elmas + p.yolda))}</span>}
      </button>
      {isOpen && (
        <div className="ad-box">
          {p.elmas === null && <p className="ad-note">Bu oyuncu cihazlar arası kaydı açmamış; elması, seviyesi ve süresi yalnızca kendi telefonunda duruyor. Yine de elmas gönderebilirsin.</p>}
          <h4>Elmas{p.yolda ? ` (${p.yolda > 0 ? '+' : ''}${p.yolda} yolda)` : ''}</h4>
          <div className="ad-line">
            <input inputMode="numeric" aria-label="Elmas miktarı" placeholder="Miktar" maxLength={6} value={gems} onChange={(e) => setGems(e.target.value.replace(/\D/g, ''))} />
            <button className="ad-btn" disabled={isBusy || !n} onClick={() => give(n, `${p.ad} için ${n} elmas gönderildi.`)}>Ekle</button>
            <button className="ad-btn ad-soft" disabled={isBusy || !n} onClick={() => give(-n, `${p.ad} hesabından ${n} elmas düşülecek.`)}>Çıkar</button>
          </div>
          <h4>Kaptan adı{p.kilitli ? ' (sen belirledin, oyuncu değiştiremez)' : ''}</h4>
          <div className="ad-line">
            <input aria-label="Yeni kaptan adı" maxLength={14} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="ad-btn" disabled={isBusy || !name.trim() || name.trim() === p.ad} onClick={() => onAct(p, { islem: 'ad', ad: name.trim().normalize('NFC') }, 'Kaptan adı değişti.')}>Değiştir</button>
          </div>
          {(p.kilitli || p.puan !== null || !p.ben) && (
            <div className="ad-end">
              {p.kilitli && <button className="ad-btn ad-soft" disabled={isBusy} onClick={() => onAct(p, { islem: 'ad_serbest' }, 'Oyuncu adını yeniden değiştirebilir.')}>Ad kilidini kaldır</button>}
              {p.puan !== null && <Danger label="Sıralamadan çıkar" sure="Emin misin? Puanı silinir" disabled={isBusy} onClick={() => onAct(p, { islem: 'siradan_cikar' }, `${p.ad} sıralamadan çıkarıldı.`)} />}
              {!p.ben && (p.yasak
                ? <button className="ad-btn" disabled={isBusy} onClick={() => onAct(p, { islem: 'yasak_kaldir' }, `${p.ad} artık oynayabilir.`)}>Yasağı kaldır</button>
                : <Danger label="Yasakla" sure="Emin misin? Yasakla" disabled={isBusy} onClick={() => onAct(p, { islem: 'yasakla' }, `${p.ad} yasaklandı.`)} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function AdminPanel({ account, format }) {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('oyuncu'); // 'oyuncu' ya da 'sure'
  const [data, setData] = useState(null); // { oyuncular, toplam, sure: { toplam: ms, oyuncu: süresi bilinen oyuncu sayısı } }
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const turn = useRef(0);

  const load = async (text) => {
    const n = ++turn.current;
    try {
      const d = await listPlayers(account, text.trim(), tab === 'sure' ? 'sure' : '');
      if (n === turn.current) { setData(d); setError(''); }
    } catch (e) { if (n === turn.current) setError(e.status ? e.message : 'Sunucuya ulaşılamadı.'); }
  };
  useEffect(() => {
    const timer = setTimeout(() => load(search), data ? 300 : 0);
    return () => { clearTimeout(timer); turn.current++; };
  }, [search, tab]);
  const isTime = tab === 'sure';
  const pick = (key) => { if (key === tab) return; setTab(key); setOpenId(null); };
  const most = data ? data.oyuncular.reduce((m, p) => Math.max(m, p.sure || 0), 0) : 0;

  const act = async (p, body, text) => {
    setIsBusy(true);
    let ok = false;
    try {
      const { oyuncu } = await adminAction(account, { id: p.id, ...body });
      setData((d) => ({ ...d, oyuncular: d.oyuncular.flatMap((x) => (x.id !== p.id ? [x] : oyuncu ? [oyuncu] : [])) }));
      toast(text);
      ok = true;
    } catch (e) {
      toast(e.status ? e.message : 'Cevap gelmedi. İşlem yapılmış olabilir, listeye bak.');
      if (!e.status) load(search);
    }
    setIsBusy(false);
    return ok;
  };

  return (
    <div className="ad">
      <style>{CSS}</style>
      <div className="ad-sekme" role="tablist">
        {[['oyuncu', 'Oyuncular'], ['sure', 'Oynama süreleri']].map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => pick(key)}>{label}</button>)}
      </div>
      {isTime && data && data.sure && (
        <div className="ad-top">
          <Ico n="kumsaati" s={46} />
          <div><b>{hours(data.sure.toplam)} saat</b><span>Bütün oyuncuların toplamı{data.sure.oyuncu > 0 && `. ${data.sure.oyuncu} oyuncu, kişi başı ortalama ${spent(data.sure.toplam / data.sure.oyuncu)}`}</span></div>
        </div>
      )}
      <input type="search" aria-label="Oyuncu ara" placeholder="Kaptan adı ara" maxLength={20} autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)} />
      <p className="ad-note" style={error ? { color: '#ffb4a8' } : undefined}>
        {error || (!data ? 'Oyuncular yükleniyor…' : !data.oyuncular.length ? 'Bu ada uyan oyuncu yok.' : isTime ? 'Süre yalnızca oyun açıkken sayılır. Cihazlar arası kaydı kapalı olanların ve misafirlerin süresi bilinmez, toplama girmez.' : `Sunucuda ${data.toplam} oyuncu var. Misafirler ve ne sıralamaya katılan ne de kaydını açanlar burada görünmez. Değişiklik açık oyuna genelde hemen, en geç 1 dakikada; kapalı oyuna girince ulaşır.`)}
      </p>
      {data && isTime && data.oyuncular.map((p) => <TimeRow key={p.id} p={p} most={most} />)}
      {data && !isTime && data.oyuncular.map((p) => <Player key={p.id} p={p} isOpen={openId === p.id} isBusy={isBusy} format={format} onToggle={() => setOpenId(openId === p.id ? null : p.id)} onAct={act} />)}
    </div>
  );
}
