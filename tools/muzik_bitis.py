"""Bütün filo Seviye 500 olunca oynayan bitişin müziği. Ezgi ve düzen burada sıfırdan yazıldı, sesler muzik_liman.py'deki çalgılarla üretilir; örnek (sample) yoktur.
Kullanım: python muzik_bitis.py cikti.wav     (sonra ffmpeg -b:a 96k ile assets/audio/bitis.mp3)
100 vuruş/dk, ölçü 2,4 sn: sahnede her sayı bir ölçü sürer (Finale.js). 0-28,8 sn yükseliş, 28,8. saniyede doruk (ödül kartı), 33,6-72. saniye arası döngüdür (sound.js TRACKS)."""
import os, re, sys, wave
import numpy as np

# Çalgılar muzik_liman.py'nin üst yarısından alınır (dosya çalıştırılınca parça ürettiği için içe aktarılamaz)
kaynak = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'muzik_liman.py'), encoding='utf-8').read()
exec(kaynak[:kaynak.index('# ---- parçalar')])

E, OLCU = .3, 8
SN = E * OLCU
# İlk iki ölçü Sonsuzluk Limanı'nın ezgisini uzaktan anımsatır
A = ('E5 3 B5 1 E6 4|D6 2 C6 2 G5 4|B4 2 D5 2 G5 3 A5 1|F#5 4 D5 2 E5 2|G5 3 F#5 1 E5 2 B4 2|C5 2 E5 2 G5 4|A5 3 G5 1 E5 2 C5 2|B5 4 G5 2 E5 2|C6 3 B5 1 G5 2 E5 2|A5 2 B5 2 A5 2 F#5 2|G5 4 E5 2 G5 2|A5 4 D6 4', 'eCGDeCaeCDCD')
B = ('G5 3 B5 1 D6 4|A5 2 D6 2 F#5 4|G5 3 A5 1 B5 2 E6 2|D6 4 B5 2 F#5 2|E5 2 G5 2 C6 3 B5 1|B5 4 G5 2 D5 2|C5 2 E5 2 A5 2 C6 2|B5 2 A5 6|'
     'B5 4 E5 4|G5 2 A5 2 G5 4|D5 3 E5 1 G5 2 B5 2|A5 8|C6 3 B5 1 A5 4|G5 2 B5 2 E5 4|E5 2 G5 2 C6 2 E6 2|D6 4 A5 2 D6 2', 'GDebCGaDeCGDaeCD')


class Kanal:
    def __init__(s, olcu): s.kuru, s.islak = np.zeros((2, int((olcu * SN + 8) * SR))), np.zeros((2, int((olcu * SN + 8) * SR)))
    def koy(s, ses, birim, kazanc, pan=0., yanki=.4):
        i = max(0, int(birim * E * SR)); m = min(len(ses), s.kuru.shape[1] - i)
        for k, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
            p = ses[:m] * kazanc * g; s.kuru[k, i:i + m] += p; s.islak[k, i:i + m] += p * yanki


def notalar(olcu):
    x, q = olcu.split(), 0
    for n, d in zip(x[::2], map(int, x[1::2])):
        yield n, q, d * E
        q += d


def yaz(parca, guc):
    """guc(o): o. ölçüdeki doluluk, 0 (tek başına çan) ile 5 (bütün orkestra) arası."""
    ezgi, akor = parca; K = Kanal(len(akor)); koy = K.koy
    for o, (olcu, ak) in enumerate(zip(ezgi.split('|'), akor)):
        g, b0, u = guc(o), o * OLCU, AKOR[ak].split()
        kok = yakin(u[0], 'E2'); ses3 = [yakin(n, 'C4') for n in u]; ses5 = [yakin(n, 'C5') for n in u]
        for n, q, s in notalar(olcu):
            h, v = hz(n), rng.uniform(.92, 1)
            if g < 1: koy(cam(h), b0 + q, .15 * v, .15, 1.1)
            elif g < 2.5: koy(boru(h / 2, s * .96), b0 + q, .13 * v, .05, .7); koy(cam(h, 1.8), b0 + q, .05 * v, .3, 1)
            elif g < 5: koy(boru(h, s * .96), b0 + q, .12 * v, .05, .7); koy(yay(h / 2, s * 1.05, 2400), b0 + q, .08 * v, -.3, .8)
            else: koy(boru(h, s * .97), b0 + q, .15 * v, .05, .7); koy(yay(h, s * 1.05, 2800), b0 + q, .12 * v, -.3, .8); koy(boru(h / 2, s * .97), b0 + q, .09 * v, .3, .6); koy(cam(h * 2, 1.4), b0 + q, .022 * v, .6, 1.2)
            if g >= 4: koy(koro(h, s * 1.05), b0 + q, .055 * v, -.15, 1)
        dizi = [ses3[0], ses3[1], ses3[2], ses5[0], ses5[1], ses5[0], ses3[2], ses3[1]]
        for q, h in enumerate(dizi): koy(arp(h, 1.4), b0 + q, .060 if q % 4 == 0 else .044, -.6 + q * .16, .7)
        if g >= 3:                                    # aralara giren üst arpejler: hareket artar
            for q, h in enumerate(dizi): koy(arp(h * 2, .8), b0 + q + .5, .022, .6 - q * .15, .8)
        for h, p in zip(ses3 + [ses3[0] * 2], (-.7, -.2, .3, .7)): koy(yay(h, SN + .6, 1500), b0, .020 + .006 * min(g, 5), p, .9)
        if g >= 1: koy(bas(kok, SN * .5), b0, .20, 0, .1); koy(bas(yakin(u[2], 'E2'), SN * .45), b0 + 4, .13, 0, .1)
        if g >= 3: koy(yay(kok, SN + .3, 500), b0, .07, 0, .3)
        if g >= 4:
            for h, p in zip(ses3, (-.6, 0, .6)): koy(koro(h, SN + .6), b0, .034, p, 1)
        if g >= 2: koy(davul(62, .9, .6, 5), b0, .16 + .03 * min(g, 5), 0, .5)
        if g >= 3: koy(davul(78, .6, .5, 6), b0 + 4, .14, 0, .5); koy(davul(66, .6, .5, 7), b0 + 3, .08, 0, .5)
        if g >= 5:
            koy(davul(66, .6, .5, 7), b0 + 6, .12, 0, .5); koy(davul(96, .5, .4, 8), b0 + 7, .10, .1, .5); koy(hisir(.3, 1800, 15), b0 + 4, .045, .1, .7)
            for q in range(1, 8, 2): koy(hisir(.08, 6800, 42), b0 + q, .016, .35, .3)
    return K


def zil(K, birim, g): K.koy(hisir(3.4, 3600, 1.4), birim, g, 0, .9)                              # açık zil
def kabar(K, birim, sn, g): K.koy(hisir(sn, 3400, 3.2 / sn)[::-1], birim - sn / E, g, 0, .8)     # dorukta biten kabarma


a = yaz(A, lambda o: [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4][o])
b = yaz(B, lambda o: 5 if o < 8 else [2.6, 2.6, 2.6, 2.6, 3, 3, 4, 4][o - 8])
kabar(a, 6 * OLCU, 1.6, .016); kabar(a, 12 * OLCU, 4.2, .050); zil(a, 8 * OLCU, .022)
for i in range(12): a.koy(davul(58 + i, .5, .4, 8), 11 * OLCU + 2 + i * .5, .03 + .012 * i, 0, .5)  # son ölçüde yükselen davul
zil(b, 0, .060); zil(b, 4 * OLCU, .030); kabar(b, 16 * OLCU, 2.4, .034)
for j, n in enumerate('G B D G B D G'.split()): b.koy(cam(yakin(n, 'C6') * (1 + j // 4), 2), j * .5, .024, -.7 + j * .22, 1.4)

UZ = int((28.8 + 38.4 + 4.8 + 1) * SR); kuru, islak = np.zeros((2, UZ)), np.zeros((2, UZ))
for K, bas_sn in ((a, 0), (b, 28.8), (b, 67.2)):      # b aynen yinelenir: 33,6 ile 72. saniye birbirinin aynısıdır
    i = int(round(bas_sn * SR)); m = min(K.kuru.shape[1], UZ - i); kuru[:, i:i + m] += K.kuru[:, :m]; islak[:, i:i + m] += K.islak[:, :m]


def suz(x, alt, ust):
    n = len(x); X, fr = np.fft.rfft(x, 2 * n), np.fft.rfftfreq(2 * n, 1 / SR)
    return np.fft.irfft(X / (1 + (fr / ust) ** 4) * (fr / alt) ** 2 / (1 + (fr / alt) ** 2), 2 * n)[:n]


out = []
for k in range(2):
    m = int(2.7 * SR); ir = rng.normal(size=m) * np.exp(-np.arange(m) / SR * 5.6 / 2.7); ir /= np.sqrt((ir ** 2).sum()); n = UZ + m
    out.append(kuru[k] + suz(np.fft.irfft(np.fft.rfft(islak[k], n) * np.fft.rfft(ir, n), n)[:UZ], 220, 5200) * .85)
out = np.stack([suz(o, 42, 10500) for o in out])
out *= .082 / np.sqrt((np.stack([suz(o, 200, 6000) for o in out])[:, int(28.8 * SR):int(67.2 * SR)] ** 2).mean())
out = np.tanh(out / .6) * .6
out[:, -int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
f = lambda x, y: out[:, int(x * SR):int(y * SR)]
print('tepe', round(float(np.abs(out).max()), 3), 'döngü farkı', float(np.abs(f(33.6, 33.9) - f(72, 72.3)[:, :f(33.6, 33.9).shape[1]]).max()))
print('gürlük', [round(20 * np.log10(np.sqrt((f(x, x + 4.8) ** 2).mean())), 1) for x in np.arange(0, 67.2, 4.8)])
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
