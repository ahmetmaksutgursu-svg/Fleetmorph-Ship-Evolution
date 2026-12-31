"""201-500 arası gemiler (2.-5. limanlar). Her satır bir gemi:
Ad | gövde | yanlar | güverte (ilki ortada büyük, ikincisi küçük) | pruva | kıç ve süsler
Aile başlığı: # Ad | gövde kuşak metal taş ışık kenar | doku
Parçalar liman_parca.py'de. Gemi adlarını src/constants/ships.js'e `python gemiler_n.py` yazar (elle değiştirme)."""
from liman_parca import *
import liman_parca as P

AILELER = '''
# Yosun Filosu | #3f7a44 #6fae4a #c9a25a #9be05a #b8ff6a #10200f | tahta
Yosunlu Kayık|yaprak|yaprak|agac|uc|sarmasik
Yosun Avcısı|ok|yuzgec|goz|yaba|sarmasik
Yosun Kalkanı|zirh|kule|hilal|boynuz|kuyruk
Batık Bahçe|kum|dokunac|agac/cicek|inci|sarmasik lamba
Yosun Hükümdarı|kalyon|yaprak yuzgec|agac/tas|tac|sarmasik kivilcim
# Sarmaşık | #2f6b3c #8a5a34 #d8b36a #ff8fc0 #ffd0e8 #14180c | tahta
Dolanan|igne|kol|cicek|uc|sarmasik
Sarmaşık Teknesi|kalyon|yelken|yelkenli|inci|sarmasik
Düğüm|kum|halka|dumen|boynuz|sarmasik
Asma Köprü|kale|yaprak|top|yaba|sarmasik serit
Kök Kraliçe|vazo|dokunac yaprak|cicek/cicek|tac|sarmasik kivilcim
# Bambu | #8fae4a #d9c27a #6a8a34 #e8563a #ffe07a #20240c | serit
Bambu Salı|kale|pod|fener|yaba|lamba
Kamış Oku|igne|metal|dumen|matkap|taslar
Fener Alayı|fici|yelken|fener|inci|lamba serit
Bambu Bekçisi|zirh|kol|kubbe|boynuz|yelpaze
Bambu İmparatoru|kalyon|yelken pervane|yelkenli/fener|tac|lamba yelpaze
# Mantar Ormanı | #7a4a34 #e8dcc0 #b98a4a #e84a4a #7affd8 #22120c | tahta
Mantarcık|damla|yuzgec|mantar|inci|lamba
Spor Bulutu|yaprak|kule|mantar|uc|kivilcim
Peri Halkası|fici|halka|mantar/cicek|kristal|lamba
Kök Tüneli|igne|dokunac|goz|matkap|serit
Mantar Kral|vazo|yaprak pod|mantar/mantar|tac|kivilcim yelpaze
# Nilüfer | #2f8a78 #f59ac4 #f7e2a0 #ff6fae #fff0a0 #10282a | yok
Nilüfer Yaprağı|damla|petal|cicek|inci|taslar
Su Perisi|balik|zar|ay|kristal|serit
Göl Aynası|yaprak|yuzgec|run|uc|lamba
Lotus Tapınağı|kale|yaprak|tapinak|yaba|taslar yelpaze
Bin Yapraklı|vazo|petal dokunac|cicek/yildiz|tac|kivilcim
# Ateş Böceği | #2c3a34 #59724a #e0a83a #ffd84a #f4ff5a #0c120c | pul
Işıltı|igne|zar|cekirdek|boynuz|lamba
Gece Kanadı|balik|zar|ay|kus|kivilcim
Kıvılcım Böceği|damla|kol|cekirdek|boynuz|simsek
Fener Kuyruk|kum|zar|fener|yaba|lamba kuyruk
Işık Sürüsü|yaprak|zar kol|cekirdek/fener|tac|kivilcim yorunge
# Timsah Irmağı | #4f7a3a #a9b25a #d8d0b0 #ffb02a #ffdf4a #141c0c | pul
Bataklık Devriyesi|ok|kule|top|yaba|lamba
Timsah Dişi|zirh|boynuz|hilal|matkap|kuyruk
Pullu Mızrak|mizrak|yuzgec|goz|boynuz|taslar
Çamur Kralı|fici|kol|disli|yaba|serit
Irmak Canavarı|zirh|boynuz kol|goz/hilal|tac|kuyruk taslar
# Tropik | #18a0a8 #ffc23a #ff7a3a #ff4a7a #8affea #0c2430 | yok
Mango|damla|yaprak|gunes|inci|serit
Tukan|balik|tuy|goz|kus|yelpaze
Papaya Fırtınası|ok|metal|yelkenli|uc|simsek
Ada Rüzgârı|kalyon|yelken|yelkenli|yaba|lamba serit
Tropik Tören|vazo|tuy yaprak|gunes/cicek|tac|yelpaze kivilcim
# Orkide | #6a3a9a #e07ad8 #f2d27a #ffb0f0 #ffa0ff #1c0c2a | yok
Mor Tomurcuk|yaprak|petal|cicek|uc|lamba
Orkide Dansı|kum|zar|cicek|kristal|serit
Kadife|kalyon|yelken|kubbe|inci|taslar
Gece Orkidesi|mizrak|petal|ay|boynuz|kivilcim
Orkide Sarayı|vazo|petal kule|tapinak/cicek|tac|yelpaze taslar
# Zehir Sarmaşığı | #3a2a4a #7ac83a #8a7a9a #b8ff2a #a8ff2a #100a18 | kaya
Dikenli|igne|kristal|goz|yaba|sarmasik
Zehir Damlası|damla|dokunac|cekirdek|uc|kivilcim
Isırgan|ok|boynuz|disli|boynuz|sarmasik
Kara Asma|zirh|dokunac|run|matkap|sarmasik kuyruk
Zehirli Taht|kale|boynuz dokunac|goz/cekirdek|tac|kivilcim sarmasik
# Kehribar | #b8621a #f0a83a #7a4a24 #ffb02a #ffd86a #2a1406 | gecis
Reçine|fici|pod|tas|inci|lamba
Fosil|kum|kol|hilal|boynuz|taslar
Kehribar Göz|damla|yuzgec|goz|kristal|kivilcim
Çağ Taşı|kale|kristal|petek|matkap|serit
Kehribar Kalbi|kalyon|kristal metal|tas/tas|tac|taslar kivilcim
# Bal Peteği | #e8a01a #3a2a1a #ffd86a #ffb82a #fff07a #1c1206 | serit
İşçi|damla|zar|petek|boynuz|lamba
İğneli|igne|zar|petek|matkap|taslar
Nektar|vazo|petal|cicek|inci|serit
Kovan|fici|kule|petek|yaba|lamba yelpaze
Kovan Kraliçesi|balik|zar tuy|petek/tas|tac|taslar kivilcim
# Yağmur Ormanı | #1f6a4a #3a9ad0 #b88a4a #5ae0ff #7af0ff #0a1c1c | tahta
Yağmur Damlası|damla|bulut|cekirdek|inci|kivilcim
Orman Sisi|mizrak|bulut|agac|uc|sarmasik
Jaguar Pençesi|ok|boynuz|goz|boynuz|serit
Ağaç Evi|kale|yaprak|agac|yaba|lamba sarmasik
Orman Ruhu|yaprak|tuy bulut|run/agac|tac|kivilcim simsek
# Şelale | #2a7ab8 #a8e4f4 #e8f4fa #4ac8ff #b8f8ff #0c2036 | gecis
Köpük|kum|yuzgec|kubbe|inci|serit
Çağlayan|vazo|yelken|yelkenli|uc|lamba
Buhar Perdesi|kalyon|bulut|dumen|yaba|kivilcim
Uçurum|kale|metal|top|matkap|kuyruk
Şelale Efendisi|mizrak|yuzgec yelken|cekirdek/run|tac|serit kivilcim
# Kaktüs | #4a9a5a #d8925a #f0d8a0 #ff5a8a #ffe08a #18200e | serit
Dikencik|fici|kristal|cicek|matkap|taslar
Çöl Gülü|kalyon|petal|cicek|uc|lamba
Kum Kirpisi|damla|gunes|disli|boynuz|serit
Kaktüs Kalesi|kale|kule|top|yaba|kuyruk
Çöl Sultanı|zirh|gunes kol|gunes/cicek|tac|yelpaze taslar
# Gece Bahçesi | #1e2a5a #4a5ab8 #c8d0f0 #8ae0ff #9ad0ff #080c20 | yok
Ay Çiçeği|yaprak|petal|ay|inci|lamba
Bilge Baykuş|vazo|tuy|goz|kus|kivilcim
Gece Güvesi|balik|zar|yildiz|boynuz|lamba
Gölge Gülü|mizrak|yaprak|cicek|kristal|serit
Bahçe Bekçisi|zirh|tuy petal|ay/cicek|tac|yorunge kivilcim
# Mercan Bahçesi | #e0604a #ffb08a #f4e4c8 #3ae0c8 #7affe8 #30100e | yok
Mercan Dalı|kum|dokunac|agac|yaba|lamba
İnci Avcısı|mizrak|pod|kubbe|inci|taslar
Deniz Tavuskuşu|balik|yelken|goz|kus|yelpaze
Resif Kalkanı|fici|kol|petek|boynuz|serit
Mercan Sarayı|vazo|dokunac petal|tapinak/tas|tac|lamba kivilcim
# Kayıp Tapınak | #8a8a72 #5a7a4a #d8b04a #3ae08a #6affb0 #1c1e14 | kaya
Taş Kayık|kale|metal|tapinak|uc|sarmasik
Yitik Harita|kalyon|kule|dumen|yaba|taslar
Jaguar Tapınağı|zirh|boynuz|goz|boynuz|lamba
Altın Merdiven|fici|halka|tapinak|matkap|taslar serit
Tapınak Ruhu|kale|kule halka|run/tapinak|tac|sarmasik kivilcim
# Yeşim | #2aa078 #8ae8b8 #f0c85a #3affa0 #a0ffd0 #0c2a20 | pul
Yeşim Yılan|igne|yuzgec|tas|boynuz|taslar
Yeşim Fener|fici|pervane|fener|inci|lamba
Yeşim Turna|balik|tuy|kubbe|kus|serit
Yeşim Ejder|mizrak|zar|goz|boynuz|kuyruk
Yeşim Hanedanı|kalyon|yelken halka|tas/fener|tac|taslar yelpaze
# Zümrüt Taht | #0f7a4a #f0c04a #ffe08a #2aff8a #7affb0 #06200f | gecis
Zümrüt Muhafız|zirh|metal|tas|uc|taslar
Zümrüt Kanat|mizrak|tuy|yildiz|kus|lamba
Zümrüt Yelken|kalyon|yelken|yelkenli|inci|serit
Zümrüt Çark|fici|pervane halka|disli/tas|kristal|taslar
Lagünün Hâkimi|vazo|tuy kristal|tas/tas|tac|yorunge yelpaze kivilcim
# Ametist Damarı | #5a2a9a #a86ae8 #d8c8f0 #c87aff #e0a0ff #160a2a | kaya
Mor Kıymık|igne|kristal|tas|kristal|taslar
Ametist Yarığı|zirh|metal|run|matkap|serit
Mor Maden|kale|kule|disli|yaba|lamba
Ametist Kanat|balik|zar|tas|boynuz|kristal
Damarın Efendisi|kalyon|kristal boynuz|tas/tas|tac|kristal kivilcim
# Buz Çiçeği | #6ab8e8 #e8f6ff #a0c8e0 #7ae8ff #c8f8ff #10283c | gecis
Kırağı|yaprak|petal|cicek|kristal|kivilcim
Buz Sarkıtı|igne|yuzgec|kubbe|matkap|kristal
Kar Kristali|damla|gunes|yildiz|uc|taslar
Donmuş Lale|vazo|petal|cicek|inci|lamba
Kış Gelini|balik|petal zar|cicek/kubbe|tac|kivilcim kristal
# Gül Kuvarsı | #e87aa0 #ffd0dc #f4d8a0 #ff8ab8 #ffc0dc #32101e | yok
Pembe Düş|damla|yaprak|tas|inci|serit
Kuvars Kalp|kum|kristal|kubbe|kristal|taslar
Gül Yaprağı|yaprak|petal|cicek|uc|lamba
Allık|kalyon|yelken|yelkenli|kus|yelpaze
Gül Kraliçesi|vazo|petal kristal|cicek/tas|tac|taslar kivilcim
# Safir Fırtına | #1a3a9a #3a7ae8 #d0dcf0 #2a8aff #7ac0ff #060e2a | gecis
Safir Dalga|kum|yuzgec|tas|uc|simsek
Mavi Yıldırım|ok|metal|simsek|yaba|simsek
Safir Girdap|fici|halka|cekirdek|inci|yorunge
Fırtına Taşı|zirh|kristal|top|matkap|lamba simsek
Safir Kasırga|mizrak|bulut kristal|simsek/tas|tac|yorunge simsek
# Yakut Alevi | #a01a2a #ff5a3a #f4c04a #ff2a4a #ff9a5a #28060a | gecis
Kor Tanesi|damla|yaprak|cekirdek|uc|kivilcim
Yakut Pençe|ok|boynuz|tas|boynuz|kuyruk
Alev Yelkeni|kalyon|yelken|yelkenli|yaba|serit
Yakut Anka|balik|tuy|gunes|kus|yelpaze
Alev Tacı|zirh|tuy boynuz|tas/gunes|tac|yelpaze kivilcim
# Opal | #dfe8f0 #8ad8d0 #f0b8d8 #ffd08a #b8fff0 #28303e | renk
Süt Beyazı|yaprak|zar|kubbe|inci|lamba
Renk Oyunu|vazo|kristal|petek|kristal|taslar
Opal Balina|fici|yuzgec|goz|boynuz|serit
Gökkuşağı Taşı|mizrak|yelken|tas|uc|kristal
Opal Rüya|balik|petal zar|kubbe/yildiz|tac|yorunge kivilcim
# Obsidyen | #22202c #4a4658 #a8a0b8 #ff5a2a #ff8a3a #050408 | kaya
Kara Cam|ok|kristal|tas|matkap|kristal
Volkan Bıçağı|igne|metal|cekirdek|yaba|serit
Lav Çatlağı|kale|boynuz|run|boynuz|kivilcim
Kara Ayna|kum|kol|goz|kristal|kuyruk
Obsidyen Lord|zirh|kristal metal|cekirdek/tas|tac|kristal kivilcim
# Cam Filo | #8ad0e0 #d8f4f8 #f0f4f8 #ff9ac0 #e0ffff #1c3444 | renk
Billur Kayık|yaprak|pod|kubbe|inci|lamba
Vitray|kalyon|yelken|petek|uc|taslar
Cam Üfleyici|damla|pervane|cekirdek|yaba|serit
Kum Saati|kum|halka|saat|kristal|lamba
Cam Katedral|kale|yelken kristal|petek/kubbe|tac|taslar yorunge
# Prizma Işığı | #3a3a6a #e8e8ff #c0c8e8 #ff5ac8 #5affe8 #0e0e24 | renk
Işık Kırılması|ok|kristal|tas|kristal|serit
Tayf|mizrak|metal|yildiz|uc|yelpaze
Renk Çarkı|fici|gunes|disli|yaba|taslar
Prizma Kapısı|kale|halka|run|matkap|yorunge
Beyaz Işık|yaprak|kristal gunes|tas/yildiz|tac|yorunge yelpaze
# Mağara Kalbi | #5a4a4a #8a6a5a #b89a7a #5affc8 #8affd8 #180f10 | kaya
Mağara Yarasası|balik|zar|goz|boynuz|kivilcim
Sarkıt|igne|kristal|disli|matkap|kristal
Maden Arabası|kale|pod|tas|yaba|lamba
Yeraltı Gölü|damla|dokunac|kubbe|inci|kivilcim
Mağaranın Nabzı|zirh|kristal dokunac|cekirdek/mantar|tac|kristal lamba
# Rün | #3a4a5a #6a8298 #c8b078 #4ac8ff #5ad8ff #0c1218 | kaya
Yazıt|kale|metal|run|uc|lamba
Kadim Söz|kum|halka|run|yaba|yorunge
Rün Kalkanı|fici|kol|hilal|boynuz|taslar
Mühür|zirh|kule|run|matkap|serit
Rün Ustası|mizrak|halka boynuz|run/run|tac|yorunge simsek
# Ay Taşı | #7a88b0 #dfe6fa #c0c8dc #b8d0ff #e8f0ff #161c30 | gecis
Gelgit|kum|yuzgec|ay|inci|serit
Hilal Boynuz|igne|boynuz|ay|boynuz|lamba
Dolunay|damla|halka|kubbe|uc|kivilcim
Ay Kurdu|ok|tuy|goz|kus|kuyruk
Ay Rahibesi|vazo|petal halka|ay/kubbe|tac|yorunge kivilcim
# Turmalin | #1a7a5a #e85a8a #e8d0a0 #ff4a8a #ff9ac8 #0a2018 | serit
Karpuz Taşı|fici|kristal|tas|kristal|taslar
Çift Renk|kalyon|metal|kubbe|uc|serit
Turmalin Diken|ok|gunes|yildiz|matkap|kristal
Pembe Damar|mizrak|yelken|run|yaba|lamba
Turmalin Hanı|zirh|yelken kristal|tas/kubbe|tac|yelpaze taslar
# Akuamarin | #2ab0b8 #b0f0ec #f0e0b0 #5affff #a8ffff #08282e | pul
Sığ Su|yaprak|yuzgec|kubbe|inci|kivilcim
Denizkızı|balik|petal|tas|kus|serit
Turkuaz Akıntı|igne|dokunac|cekirdek|uc|lamba
Su Kemeri|kale|halka|fener|yaba|taslar
Akuamarin Tanrıça|vazo|yuzgec petal|tas/ay|tac|taslar yorunge
# Sihirli Ayna | #6a4a8a #c0b8d8 #e8c870 #a0e8ff #d0f0ff #180e24 | renk
Yansıma|kum|pod|kubbe|uc|lamba
Ters Dünya|vazo|kol|saat|yaba|yorunge
Gümüş Sır|mizrak|metal|goz|kristal|taslar
Ayna Labirenti|kale|kristal|petek|matkap|serit
Aynanın Sahibi|kalyon|halka zar|goz/kubbe|tac|yorunge kivilcim
# Neon Kristal | #1a1a3a #ff2ac8 #5a5a8a #2affe8 #ff5af0 #06061a | serit
Neon Çizgi|ok|metal|cekirdek|uc|simsek
Elektro Kuvars|igne|kristal|simsek|matkap|kristal
Gece Kulübü|fici|pervane|yildiz|yaba|lamba
Aşırı Yük|zirh|kule|disli|kristal|simsek
Neon Hükümdar|mizrak|kristal pervane|cekirdek/simsek|tac|yorunge simsek
# Kutup Kristali | #a8d0f0 #3a6ab0 #e8f0fa #8affc8 #a0ffd8 #0e1c34 | gecis
Buzkıran|zirh|metal|top|matkap|lamba
Kutup Işığı|yaprak|zar|run|kristal|yorunge
Kar Baykuşu|damla|tuy|goz|kus|kivilcim
Buzul Kalesi|kale|kristal|hilal|yaba|kristal
Kutup Yıldızı|mizrak|tuy gunes|yildiz/tas|tac|yorunge kristal
# Topaz | #d88a1a #ffe07a #f8f0d0 #ffa81a #fff08a #2c1804 | renk
Topaz Damlası|damla|gunes|tas|uc|taslar
Topaz Mızrağı|igne|metal|kubbe|yaba|serit
Bal Işığı|vazo|yaprak|fener|inci|lamba
Topaz Aslan|fici|boynuz|gunes|kus|yelpaze
Topaz Hazinesi|kalyon|gunes kristal|tas/petek|tac|taslar kivilcim
# Kristal Şövalye | #4a6a9a #d8e0ec #f0c860 #5ac8ff #a0e0ff #0e1626 | pul
Kristal Mızrak|igne|boynuz|dumen|matkap|taslar
Zırhlı At|zirh|kol|hilal|boynuz|kuyruk
Kalkan Kardeşi|fici|metal|yildiz|uc|lamba
Kılıç Ustası|ok|kule|tas|yaba|serit
Kristal Komutan|kale|metal tuy|hilal/yildiz|tac|yelpaze taslar
# Elmas Taht | #b8d8f0 #ffffff #f0c04a #9ae8ff #e8ffff #1a2840 | renk
Elmas Tozu|yaprak|kristal|yildiz|kristal|kivilcim
Kesim Ustası|ok|metal|petek|matkap|taslar
Pırlanta|damla|petal|tas|inci|yorunge
Elmas Kanat|mizrak|tuy|kubbe|kus|kristal
Koyun Hâkimi|vazo|tuy kristal|tas/tas|tac|yorunge yelpaze kivilcim
# Bulut | #dce8f8 #8ab8e8 #f4d88a #ffc85a #fff4c8 #26364e | gecis
Pamuk|damla|bulut|kubbe|inci|kivilcim
Sis Gezgini|igne|bulut|dumen|uc|lamba
Yağmur Taşıyan|fici|bulut|simsek|yaba|simsek
Kümülüs|kum|bulut|yelkenli|kus|serit
Bulut Şatosu|kale|bulut tuy|tapinak/gunes|tac|yorunge lamba
# Rüzgâr | #4ab0a8 #e8f8f0 #e0b860 #6affe0 #c0fff0 #0e2a2a | yok
Esinti|igne|yelken|dumen|uc|serit
Fırıldak|damla|pervane|disli|yaba|lamba
Lodos|kalyon|yelken|yelkenli|inci|yelpaze
Kasırga Kanadı|ok|tuy|cekirdek|kus|simsek
Rüzgârın Efesi|mizrak|pervane yelken|yelkenli/disli|tac|serit yorunge
# Gökkuşağı | #f4f0ff #ff6a8a #ffd84a #5ad0ff #ffffc0 #2a2444 | renk
Yedi Renk|yaprak|yelken|yildiz|uc|yelpaze
Renkli Köprü|kale|halka|gunes|yaba|lamba
Şeker Bulutu|damla|bulut|kubbe|inci|serit
Boya Kutusu|kalyon|petal|cicek|kus|taslar
Gökkuşağının Ucu|vazo|yelken halka|yildiz/tas|tac|yelpaze kivilcim
# Şafak | #e87a5a #ffd09a #f8e8c0 #ff9a4a #ffe0a0 #30141a | gecis
İlk Işık|mizrak|gunes|gunes|uc|lamba
Horoz|damla|tuy|goz|kus|yelpaze
Tan Kızılı|ok|metal|tas|yaba|serit
Çiy Tanesi|yaprak|yaprak|kubbe|inci|kivilcim
Şafak Müjdecisi|kalyon|gunes tuy|gunes/yildiz|tac|yelpaze yorunge
# Fırtına Bekçisi | #3a4664 #7a8cb0 #d8dce8 #ffe04a #fff06a #0c1020 | kaya
Gök Gürültüsü|zirh|kule|simsek|matkap|simsek
Şimşek Süvarisi|ok|boynuz|simsek|boynuz|kuyruk
Kara Bulut|fici|bulut|top|yaba|simsek
Paratoner|igne|halka|cekirdek|uc|lamba simsek
Fırtına Kapısı|kale|bulut kule|simsek/run|tac|simsek yorunge
# Ay Işığı | #2a3a7a #b8c8f8 #e8ecf8 #d8e4ff #f0f4ff #0a1030 | yok
Gümüş Yol|mizrak|yuzgec|ay|inci|serit
Uyku Perisi|yaprak|zar|ay|kristal|kivilcim
Gece Yelkeni|kalyon|yelken|yelkenli|uc|lamba
Yarımay|kum|boynuz|goz|boynuz|yorunge
Ay Kraliçesi|balik|zar halka|ay/tas|tac|yorunge kivilcim
# Gümüş Kanat | #c0ccdc #5a7aa8 #f4f8ff #4ab0ff #b0e4ff #182236 | yok
Tüy|igne|tuy|yildiz|kus|lamba
Şahin Gözü|ok|tuy|goz|uc|kuyruk
Kuğu|vazo|tuy|kubbe|inci|serit
Pike|mizrak|metal|top|matkap|yelpaze
Gümüş Kartal|zirh|tuy metal|yildiz/goz|tac|yelpaze taslar
# Zeplin Filosu | #a8583a #e8d0a0 #d8a848 #4ae0d0 #ffd88a #2a140c | serit
Balon|damla|pod|dumen|inci|lamba
Posta Zeplini|fici|pervane|top|uc|taslar
Buharlı Bulut|kalyon|bulut|disli|yaba|serit
Hava Gemisi|yaprak|pod|kubbe|kus|kuyruk
Gök Amirali|fici|pervane pod|disli/dumen|tac|lamba yelpaze
# Güneş Tapınağı | #f0a02a #fff0c0 #ffd04a #ff6a2a #fff07a #34180a | pul
Güneş Kursu|fici|gunes|gunes|uc|taslar
Altın Şahin|balik|tuy|goz|kus|yelpaze
Obelisk|igne|kule|tapinak|matkap|lamba
Güneş Rahibi|vazo|petal|run|inci|serit
Güneş Hükümdarı|kale|gunes halka|gunes/tapinak|tac|yorunge kivilcim
# Gök Taht | #5a8ae8 #ffffff #ffd45a #5ae0ff #e0f8ff #101e44 | gecis
Gök Muhafızı|zirh|metal|yildiz|uc|taslar
Gök Çanı|damla|halka|saat|inci|lamba
Göksel Kanat|balik|tuy|tas|kus|kristal
Bulutların Üstü|kalyon|bulut yelken|yelkenli/yildiz|yaba|yelpaze
Göklerin Hâkimi|mizrak|tuy gunes|tas/yildiz|tac|yorunge yelpaze kivilcim
# Yıldız Tozu | #2a2460 #8a7ae8 #e8d8ff #ffd86a #fff0b0 #0a0820 | yildiz
Toz Tanesi|yaprak|zar|yildiz|uc|kivilcim
Dilek|igne|tuy|yildiz|inci|kivilcim
Yıldız Bahçesi|vazo|petal|cicek|kristal|kivilcim lamba
Samanyolu|kum|halka|cekirdek|yaba|yorunge
Yıldız Dokuyan|mizrak|zar halka|yildiz/yildiz|tac|yorunge kivilcim
# Meteor | #4a3a3a #8a5a44 #c8a088 #ff7a2a #ffb04a #140a08 | kaya
Göktaşı|damla|kristal|cekirdek|matkap|kivilcim
Krater|fici|kule|hilal|yaba|serit
Kuyruklu|igne|yuzgec|tas|kristal|yelpaze
Çarpma|zirh|boynuz|disli|matkap|simsek
Yok Edici Yağmur|ok|kristal kol|cekirdek/cekirdek|tac|yelpaze kivilcim
# Nebula | #4a1a6a #e84ab0 #b8a0f0 #5ac8ff #ff9aff #12061e | yildiz
Gaz Bulutu|damla|bulut|cekirdek|inci|yorunge
Renk Girdabı|kum|dokunac|goz|yaba|kivilcim
Nebula Çiçeği|yaprak|petal|cicek|uc|lamba
Yıldız Beşiği|vazo|halka|kubbe|kristal|kivilcim
Nebula Ana|balik|dokunac petal|cekirdek/cicek|tac|yorunge kivilcim
# Kara Güneş | #18141c #3a2a34 #f0a83a #ff4a2a #ffb04a #040204 | yildiz
Tutulma|damla|gunes|ay|boynuz|yorunge
Kara Taç|zirh|boynuz|tas|yaba|taslar
Güneş Yutan|ok|kol|goz|matkap|kuyruk
Son Alev|kalyon|tuy|gunes|kus|yelpaze
Kara Güneş Lordu|kale|gunes boynuz|gunes/tas|tac|yorunge kivilcim
# Zaman | #7a5a34 #e8d8b0 #f0c05a #4ae0c0 #8affe0 #20160a | tahta
Saniye|igne|pod|saat|uc|lamba
Dişli Kalp|fici|pervane|disli|yaba|taslar
Sarkaç|kum|halka|saat|inci|serit
Geçmiş Zaman|kalyon|yelken|dumen|kus|yorunge
Zamanın Bekçisi|kale|halka metal|saat/disli|tac|yorunge lamba
# Kuasar | #10204a #2a8aff #c8e0ff #ff5aff #8ae0ff #040818 | yildiz
Sinyal|mizrak|metal|cekirdek|uc|yorunge
Parçacık|igne|kristal|petek|kristal|simsek
Işın Topu|ok|kule|top|matkap|lamba
Olay Ufku|damla|halka|goz|yaba|yorunge
Kuasar Çekirdeği|zirh|halka kristal|cekirdek/cekirdek|tac|yorunge simsek
# Kadim Muhafız | #3a6a6a #b89a5a #e8d090 #5affc0 #a0ffe0 #0c1e1e | pul
Uyanan Dev|zirh|kol|goz|boynuz|lamba
Taş Yürek|kale|kule|run|yaba|kivilcim
Bronz Kanat|balik|tuy|disli|kus|taslar
Sessiz Nöbet|fici|boynuz|hilal|matkap|kuyruk
Kadim Titan|zirh|kol tuy|cekirdek/run|tac|taslar yorunge
# Işık Filosu | #fff4d8 #ffd87a #ffffff #ffc02a #ffffb0 #4a3412 | yildiz
Parıltı|igne|zar|cekirdek|uc|kivilcim
Işık Hızı|ok|metal|yildiz|kristal|serit
Aydınlık|vazo|gunes|kubbe|inci|lamba
Işık Meleği|balik|tuy|gunes|kus|yorunge
Saf Işık|mizrak|tuy petal|cekirdek/yildiz|tac|yorunge yelpaze
# Ebediyet | #6a1a4a #f0c860 #ffe8b0 #ff5a9a #ffd0e0 #1e0614 | gecis
Sonsuz Döngü|kum|halka|run|uc|yorunge
Ölümsüz Gül|yaprak|petal|cicek|kristal|serit
Ebedî Alev|damla|tuy|cekirdek|kus|yelpaze
Sonsuz Saray|kale|yelken|tapinak|yaba|taslar
Ebedî Kraliçe|vazo|tuy halka|tas/cicek|tac|yorunge kivilcim
# Son Ufuk | #1a1040 #ffd45a #fff4d0 #6af0ff #fff0a0 #06041a | yildiz
Ufuk Çizgisi|mizrak|yelken|yildiz|uc|lamba yorunge
Son Yıldız|damla|gunes|yildiz|kristal|yorunge kivilcim
Evrenin Kapısı|kale|halka kule|run/cekirdek|yaba|yorunge simsek
Her Şeyin Başı|vazo|petal tuy|cekirdek/tas|kus|yorunge yelpaze
Son Ufkun Işığı|kalyon|tuy gunes halka|tas/yildiz/cekirdek|tac|yorunge yelpaze taslar kivilcim
'''


def aileler():
    r = []
    for l in AILELER.strip().split('\n'):
        h = [q.strip() for q in l.lstrip('# ').split('|')]
        if l[0] == '#':
            r.append((h[0], h[1].split(), h[2], []))
        else:
            var = {tuple(g[1:4]) for a in r for g in a[3]}
            for q in GOVDE:                 # aynı gövde + yan + güverte iki gemide olmasın
                if tuple(h[1:4]) not in var: break
                h[1] = q
            r[-1][3].append(h)
    return r


GEMILER = [(a, i, g) for a in aileler() for i, g in enumerate(a[3])]


def renk(c, w=150):
    """Yanardöner yüzey."""
    def f(X, Y, col, d):
        h = np.stack([.5 + .5 * np.sin((Y + X * .6 + 18 * np.sin(X / 31)) / w * 6.28 + q) for q in (0, 2.1, 4.2)], -1).astype(np.float32)
        return col * .62 + h * .5 * (.4 + .6 * col)
    return f


def yildizli(seed, c):
    r = np.random.default_rng(seed)
    N = [(r.uniform(-90, 90), r.uniform(30, 740), r.uniform(.8, 2.3)) for _ in range(120)]

    def f(X, Y, col, d):
        n = .5 + .5 * np.sin(X / 23 + 2 * np.sin(Y / 47)) * np.sin(Y / 61 + seed)
        o = col * (.75 + .5 * n[..., None]) + hx(c) * (.16 * n[..., None])
        for x, y, q in N:
            o = np.where((np.hypot(X - x, Y - y) < q)[..., None], 1., o)
        return o.astype(np.float32)
    return f


def doku(ad, n, A, B, L):
    return {'yok': None, 'tahta': tahta(13, .26), 'pul': pul(20, .3), 'kaya': kaya(n, 60, mix(L, A, .35), 2.0, .3), 'serit': serit(mix(A, B, .45), 30, 35),
            'gecis': gecis(mix(B, '#ffffff', .1), 60, 740, A), 'renk': renk(L), 'yildiz': yildizli(n, L)}[ad]


def gemi(n):
    (ad, pal, dk, _), i, (_, govde, yan, guv, pruva, kic) = GEMILER[n - 201]

    def f(s):
        A, B, C, D, L, e = pal
        if i in (1, 3): A, B = B, A
        k = Kur(s, (A, B, C, D, L, e), i, govde, doku(dk, n, A, B, L))
        ek = kic.split()
        motor(k)
        if 'yorunge' in ek: s.ring(0, k.c, 186, 58, L, 4, -14, 'back')
        if n > 450: hale(k)
        if n > 400: kanatcik(k)
        for q in ek:
            if 'k_' + q in vars(P): getattr(P, 'k_' + q)(k)
        for y in yan.split(): getattr(P, 'y_' + y)(k)
        P.govde(k)
        g = guv.split('/')
        yer = [k.c + (150, -128)[j] for j in range(len(g) - 1)]
        donat(k, n, yer)
        if 'sarmasik' in ek: s_sarmasik(k)
        if 'taslar' in ek: s_taslar(k)
        R = 40 + 2.4 * i
        for j, q in enumerate(g[1:]):
            getattr(P, 'g_' + q)(k, yer[j], 23)
        getattr(P, 'g_' + g[0])(k, k.c, R)
        getattr(P, 'p_' + pruva)(k)
        for q in ek:
            if q not in ('sarmasik', 'taslar') and 's_' + q in vars(P): getattr(P, 's_' + q)(k)
    return f


for _n in range(201, 201 + len(GEMILER)):
    globals()[f'g{_n}'] = gemi(_n)

if __name__ == '__main__':   # adları src/constants/ships.js'e yazar
    import os, re
    yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'constants', 'ships.js')
    js = open(yol, encoding='utf8').read()
    odul = lambda n: 25 if n <= 300 else 35 if n <= 400 else 50 if n <= 450 else 70     # ailenin elması: limana göre
    sat = [f"  [{a[0]!r}, {200 if j == 59 else 60 if (j + 1) in (20, 40, 50) else odul(201 + 5 * j)}, " + ', '.join(repr(g[0]) for g in a[3]) + '],' for j, a in enumerate(aileler())]
    bas, son = '  // 2.-5. limanlar (tools/gemiler_n.py yazar)\n', '].map((['
    js = js[:js.index(bas) if bas in js else js.index(son)] + bas + '\n'.join(sat) + '\n' + js[js.index(son):]
    open(yol, 'w', encoding='utf8', newline='').write(js)
    adlar = re.findall(r"'([^']+)'", js[js.index('THEMES'):js.index(son)])
    print(len(adlar), 'ad; yinelenen:', {a for a in adlar if adlar.count(a) > 1})
