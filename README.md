# Ship Merge

Aynı gemileri birleştirip 200 seviyelik bir filo kurduğun, tarayıcıda çalışan Türkçe oyun.

**Oyna:** https://ahmetmaksutgursu.online (telefon ve bilgisayar, indirmeden, ücretsiz)

![Ship Merge](public/og.jpg)

## Özellikler

- 200 farklı gemi: kayıktan "Okyanusların Hükümdarı"na kadar, beşerli temalar halinde ([bütün gemiler](tum_gemiler.png))
- Pistte yüzen gemilerle altın kazanma, sandıklar, güçlendirmeler ve denizaltı teklifleri
- Parmakla savrularak ya da düğmeyle çevrilen (tek tek ya da beşli) şans çarkı, kalıcı etkisi olan 17 hazinenin çıktığı ikinci çark, 200. seviyeye kadar süren 24 görev
- Her gece yenilenen üç günlük görev ve sandığı, günlük ödüller
- Beşerli temalara ayrılmış gemi albümü
- 80. seviyeden sonra en yüksek geminin her 25 turunda elmas
- 13 deniz teması: 4 efsanevi (Kayıp Atlantis, Kutup Işıkları, Galaksi Okyanusu, Volkanın Kalbi), 5 destansı (Mehtap, Buzul Denizi, Günbatımı Körfezi, Sakura Körfezi, Hayalet Koyu) ve 4 sıradan. Bütün ekranı değiştirir; efsanevi ve destansı olanlar kullanıldıkları sürece avantaj verir. Elmasla alınır ya da çark sandığından çıkar
- Elmasla yükseltilen 5 bina (Liman) ve oynadıkça açılan, sıralamada görünen 21 unvan
- Görevlerin %100'ünü bitirene final sahnesi, satılmayan ve en güçlü avantajları taşıyan "Zafer Denizi" teması ve Efsaneler Duvarı'nda bir yer
- Oyunun yüzde kaçının bittiğini gösteren ilerleme çubuğu; bütün filo 200. seviye olunca yeniden doğuş: filo sıfırlanır, karşılığında yıldız, kalıcı altın bonusu, gökkuşağı isim ve özel unvan gelir. Yıldızlı kaptana her turda yenilenen Yıldız görevleri açılır. En çok 5 yıldız alınır. Sıralama önce yıldıza, eşitse son doğuştan beri kazanılan altına bakar
- Gemi satma: ızgaradan tutulan gemi alttaki çöp kutusuna bırakılınca satılır, 5 saniye içinde geri alınabilir; filonun en büyük gemisi satılmaz
- Yeni oyuncuya adım adım giriş rehberi, hediye ilk gemi ve 50 elmas; üç gün ve daha uzun aradan dönen kaptana karşılama hediyesi
- Elmas borç isteyen Keşifçi Oruçhan, haraç isteyen Kaptan Demirkanca ve filosuyla saldıran Korsan Emirhan
- 20 dakikada bir gelen güçlü rakip Korsan Melih Tuğra: yenersen 20 elmas, yenilirsen bir gemin gider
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
| `src/constants/quests.js` | Görevler |
| `src/constants/rebirth.js` | Yeniden doğuş ve yıldızlar |
| `src/components/Trash.js` | Gemi satma: çöp kutusu ve geri alma |
| `src/components/Finale.js` | Görevler bitince oynayan final |
| `src/constants/race.js` | Haftalık yarışın puanları ve ödülleri |
| `src/utils/time.js` | Sunucunun saati (cihazın saati değiştirilince ödül çıkmaması için) |
| `public/sw.js` | İnternetsiz açılış; dosya listesini derlemeden sonra `tools/dosyalar.mjs` yazar |
| `src/utils/pace.js` | Görüntü ayarı: zorlanan telefonda süsleri azaltır, pil dostu seçilince kareyi düşürür |
| `src/utils` | Kayıt, ses, sıralama, cihazlar arası bağlantı |
| `tools` | Gemi, simge, logo ve müzik üreten betikler; denge benzetimi |

Ekonomiyi sınamak için:

```bash
node tools/denge.mjs
```

## Kullanılanlar

React Native Web ve Expo (oyun), Cloudflare Workers ve D1 (sunucu), Python ile NumPy, OpenCV ve Pillow (11-29, 31-34, 36-39, 41-44, 46-49 ve 51-200 arası gemilerin çizimi).
