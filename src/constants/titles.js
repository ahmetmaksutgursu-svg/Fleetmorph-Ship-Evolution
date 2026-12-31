// Unvanlar: oynadıkça açılır, yalnızca görünüştür, oyuna etkisi yoktur. Seçilen unvan sıralamada adın altında görünür.
// stat: App.js questProgress'teki sayaç, need: gereken sayı. Anahtarlar sunucuda da denetlenir (index.js bu listeyi okur); yayındaki bir anahtarı değiştirme.
export const TITLES = [
  { key: 'mico', name: 'Çalışkan Miço', stat: 'merges', need: 100, tier: 'sik', icon: 'zincir', how: '100 gemi birleştir' },
  { key: 'sandikci', name: 'Sandık Kurdu', stat: 'chests', need: 300, tier: 'sik', icon: 'sandik', how: '300 hediye sandığı aç' },
  { key: 'tuccar', name: 'Pazarlıkçı', stat: 'deals', need: 20, tier: 'sik', icon: 'denizalti', how: 'Denizaltıdan 20 teklif al' },
  { key: 'avci', name: 'Korsan Avcısı', stat: 'raids', need: 50, tier: 'sik', icon: 'korsan', how: '50 korsan gemisi batır' },
  { key: 'marti', name: 'Martı Mağduru', stat: 'marti', need: 5, tier: 'nadir', icon: 'marti', how: 'Çarkta martıya 5 kez elmas kaptır' },
  { key: 'cark', name: 'Çark Bağımlısı', stat: 'spins', need: 200, tier: 'nadir', icon: 'cark', how: 'Çarkı 200 kez çevir' },
  { key: 'usta', name: 'Birleştirme Ustası', stat: 'merges', need: 2500, tier: 'nadir', icon: 'yildiz', how: '2.500 gemi birleştir' },
  { key: 'musrif', name: 'Müsrif Kaptan', stat: 'spent', need: 1500, tier: 'nadir', icon: 'elmas', how: '1.500 elmas harca' },
  { key: 'kurt', name: 'Deniz Kurdu', stat: 'played', need: 900, tier: 'nadir', icon: 'pusula', how: '15 saat oyna' },
  { key: 'yuzler', name: 'Yüzler Kulübü', stat: 'top', need: 100, tier: 'nadir', icon: 'kupa', how: '100. seviye gemiye ulaş' },
  { key: 'tugra', name: 'Kaptanların Kâbusu', stat: 'boss', need: 10, tier: 'efsane', icon: 'marcos', how: 'Liman kaptanlarını 10 kez yen' },
  { key: 'moda', name: 'Yedi Denizin Şıkı', stat: 'skins', need: 5, tier: 'efsane', icon: 'tema', how: 'Destansı ya da efsanevi 5 deniz teması topla' },
  { key: 'sadik', name: 'Sadık Kaptan', stat: 'dailies', need: 30, tier: 'efsane', icon: 'gunluk', how: 'Günlük ödülü 30 kez al' },
  { key: 'reis', name: 'Liman Reisi', stat: 'port', need: 50, tier: 'efsane', icon: 'liman', how: 'Limanlar bölümünde toplam 50 kademe yükselt' },
  { key: 'hazine', name: 'Hazine Bekçisi', stat: 'treasure', need: 13, tier: 'efsane', icon: 'hazine', how: '13 farklı hazine topla' },
  { key: 'hukumdar', name: 'Okyanus Hâkimi', stat: 'top', need: 200, tier: 'efsane', icon: 'amblem', how: '200. seviye gemiye ulaş' },
  { key: 'ufuk', name: 'Son Ufkun Sahibi', stat: 'top', need: 500, tier: 'efsane', icon: 'kupa', how: '500. seviye gemiye ulaş' },
  // stat 'star' olanlar limanı tamamlayınca gelir, need yıldız sayısıdır (ports.js starsOf); sunucu yıldızı yetmeyenden kabul etmez
  { key: 'kul', name: 'Yeni Ufuklar Kaptanı', stat: 'star', need: 1, tier: 'yildiz', icon: 'yildiz', how: '2. limana geç' },
  { key: 'firtina', name: 'Fırtınanın Efendisi', stat: 'star', need: 2, tier: 'yildiz', icon: 'yildiz', how: '3. limana geç' },
  { key: 'olumsuz', name: 'Ölümsüz Amiral', stat: 'star', need: 3, tier: 'yildiz', icon: 'yildiz', how: '4. limana geç' },
  { key: 'poseidon', name: 'Poseidon\'un Varisi', stat: 'star', need: 4, tier: 'yildiz', icon: 'yildiz', how: '5. limana geç' },
  { key: 'okyanus', name: 'Okyanusun Efsanesi', stat: 'star', need: 5, tier: 'final', icon: 'kupa', how: 'Son limanda bütün filonu 500. seviye yap' },
];
export const TITLE_COLOR = { final: '#ffe7a6', sik: '#7fe3ff', nadir: '#d9a6ff', efsane: '#ffd84d', yildiz: '#ffb48a' };
export const titleBy = (key) => TITLES.find((t) => t.key === key) || null;
export const isEarned = (t, progress) => (progress[t.stat] || 0) >= t.need;
