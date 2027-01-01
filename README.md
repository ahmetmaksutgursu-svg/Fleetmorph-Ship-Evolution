# Fleetmorph: Ship Evolution

Aynı gemileri birleştirip 500 seviyelik bir filo kurduğun, tarayıcıda çalışan Türkçe oyun.

**Oyna:** https://ahmetmaksutgursu.online (telefon ve bilgisayar, indirmeden, ücretsiz)

![Fleetmorph: Ship Evolution](public/og.jpg)

## Özellikler

- 500 farklı gemi, beşerli temalar halinde ([bütün gemiler](tum_gemiler.png))
- Pistte yüzen gemilerle altın kazanma, sandıklar ve denizaltı teklifleri
- 5 güçlendirme: 2x Hız, 5x Altın, Sandık Yağmuru (sandıklar iki kat sık iner), Korsan Borazanı (baskınlar dört kat sıklaşır) ve Çifte Barut (vuruşlar iki kat güçlü)
- Parmakla savrularak ya da düğmeyle çevrilen (tek tek ya da beşli) şans çarkı, kalıcı etkisi olan 20 hazinenin çıktığı hazine çarkı ve 20 elit hazinenin çıktığı elit hazine çarkı (şansı %0,5 ile başlar, her 10 çevirişte %0,1 artar, çıkınca başa döner), 500. seviyeye kadar süren 34 görev (526 aşama). Elit çark ve elit hazine bütün ekranda patlar; sende olan yine çıkarsa nadirliğine göre 25-250 elmas verir
- Her gece yenilenen üç günlük görev ve sandığı, günlük ödüller
- Beşerli temalara ayrılmış gemi albümü
- 80. seviyeden sonra en yüksek geminin her 60 turunda elmas
- 5 liman (her birinin kendi teması, müziği, korsanları ve gittikçe güçlenen avantajları var) ve 15 deniz teması: kendi müziği olan 4 efsanevi (Kayıp Atlantis, Kutup Işıkları, Galaksi Okyanusu, Volkanın Kalbi), 5 destansı (Mehtap, Buzul Denizi, Günbatımı Körfezi, Sakura Körfezi, Hayalet Koyu) ve 6 sıradan. Görünümü, efektleri ve müziği değiştirir; avantaj bulunulan limandan gelir ve her temada işler. Temalar penceresinde her tema bir limanın altında durur; limana varınca açılır, elmasla alınır ya da çark sandığından çıkar. Limanın resmine dokununca da değiştirilebilir
- Elmasla yükseltilen, 15'er kademeli 5 liman binası ve oynadıkça açılan, sıralamada görünen 22 unvan
- Son limanda on geminin hepsi 500. seviye olunca yolculuğun dökümünü (süre, birleştirme, yenilen korsanlar) gösteren bitiş sahnesi, beşinci yıldız ve Efsaneler Duvarı'nda bir yer
- Oyunun yüzde kaçının bittiğini gösteren ilerleme çubuğu
- Beş liman, beş yıldız: Mercan Adası (1-200), Zümrüt Lagün (200-300), Kristal Koy (300-400), Gök Limanı (400-450) ve Sonsuzluk Limanı (450-500). Izgaranın tamamı limanın son gemisiyle dolunca liman tamamlanır, bir yıldız gelir (200, 300, 400, 450 ve 500. seviye) ve filo olduğu gibi sıradaki limana geçer; hiçbir şey sıfırlanmaz. Her liman kalıcı altın bonusu, elmas, tema ve unvan getirir. Sıralama önce yıldıza, eşitse kazanılan altına bakar
- Gemi satma: ızgaradan tutulan gemi pistin üstündeki çöp kutusunda biraz bekletilip bırakılınca satılır, 8 saniye içinde geri alınabilir; filonun en büyük gemisi satılmaz
- 100 kaptan seviyesi: her seviyede elmas ve altın, gittikçe daha çok XP ister; son gemilere yaklaşan kaptan 100. seviyeye varır
- Her günün ilk çark çevirişi ücretsiz; çarkı hiç çevirmemiş oyuncunun ilk 5 çevirişi hediye
- Yeni oyuncuya adım adım tanıtım: Seviye 3 gemiye kadar birleştirmeyi öğretir, sonra bütün düğmeleri tek tek gösterir, istenirse atlanır; hediye ilk gemi ve 50 elmas; üç gün ve daha uzun aradan dönen kaptana karşılama hediyesi
- Korsanlarla savaşa giderken 10-50 elmas isteyen Keşifçi Pablo (yarı yarıya, büyük oynayan büyük kazanır ya da kaybeder), haraç isteyen Kaptan Demirkanca ve filosuyla saldıran Kaptan Diego
- Her limanın kendi kaptanı: Marcos, Moreno, Vega, Storm ve Nero. Limanlar ilerledikçe korsanlar güçlenir, yeni saldırılar öğrenir: kalkan, onarım, eskort, sis, bomba. Yenersen elması senin, yenilirsen bir gemin gider
- Oyuncu seviyesi atladıkça elmas, altın ve her beş seviyede 5x altın
- Müzikli giriş ekranı: çubuk dolunca oyun açılır, giriş müziği temanın müziğine karışır
- Dokundukça batan korsan gemileri, oyun kapalıyken küçük bir kazanç
- Filonu resim olarak paylaşma
- Her Pazartesi sıfırdan başlayan haftalık yarış: puan altından değil yapılan işten gelir, yeni kaptan da kazanabilir; ilk üçe elmas
- İnternetsiz oynama: giriş yapan oyuncunun cihazında oyun bağlantı olmadan da açılır, bağlanınca ilerleme eşitlenir. Süreye bağlı ödüller sunucunun saatiyle verilir
- Google ile giriş, cihazlar arası kayıt ve küresel sıralama; istersen misafir olarak da oynanır
- Ana ekrana uygulama gibi eklenebilir

| Telefon | Bilgisayar |
|---|---|
| <img src="public/ekran-telefon.jpg" width="220" alt="Telefonda oyun"> | <img src="public/ekran-bilgisayar.jpg" width="520" alt="Bilgisayarda oyun"> |

## Kendi bilgisayarında çalıştırma

[Node.js](https://nodejs.org) kurulu olmalı.

```bash
npm install
npx expo start --web --port 8081
```

Sonra tarayıcıda http://localhost:8081 adresini aç. Sıralama ve cihazlar arası kayıt ayrı bir sunucuda çalışır; sunucu olmadan oyun misafir olarak oynanır.

## Klasörler

| Yer | İçinde ne var |
|---|---|
| `App.js` | Ana oyun ekranı |
| `src/components` | Pencereler, çark, deniz animasyonu |
| `src/constants/economy.js` | Fiyat, kazanç, teklif ve çark dengesi |
| `src/constants/pirates.js` | Korsanlar, kaptanlar, saldırıları ve keşifçi |
| `src/constants/quests.js` | Görevler |
| `src/constants/ports.js` | Limanlar, yıldızlar ve eski kayıtların çevrilmesi |
| `src/components/PortTravel.js` | Yeni limana geçiş animasyonu |
| `src/components/Trash.js` | Gemi satma: çöp kutusu ve geri alma |
| `src/components/Intro.js` | Giriş ekranı (ilk karesi `public/index.html` içinde) |
| `src/components/Finale.js` | Bütün filo 500. seviye olunca oynayan bitiş |
| `src/constants/race.js` | Haftalık yarışın puanları ve ödülleri |
| `src/utils/time.js` | Sunucunun saati (cihazın saati değiştirilince ödül çıkmaması için) |
| `public/sw.js` | İnternetsiz açılış; dosya listesini derlemeden sonra `tools/dosyalar.mjs` yazar |
| `src/utils/pace.js` | Görüntü ayarı: zorlanan telefonda süsleri azaltır, pil dostu seçilince kareyi düşürür |
| `src/utils` | Kayıt, ses, sıralama, cihazlar arası bağlantı |
| `tools` | Gemi, simge, logo ve müzik üreten betikler; denge benzetimi |

Ekonomiyi sınamak için:

```bash
node tools/denge.mjs
node tools/gorev.mjs 1 limanlar
node tools/korsan.mjs
node tools/hazine.mjs
```

## Kullanılanlar

React Native Web ve Expo (oyun), Cloudflare Workers ve D1 (sunucu), Python ile NumPy, OpenCV ve Pillow (11-29, 31-34, 36-39, 41-44, 46-49 ve 51-500 arası gemilerin çizimi).
