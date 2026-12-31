"""Giriş ekranının müziği: 6/8'lik, davullu bir denize açılma ezgisi. Ezgi ve düzen burada sıfırdan yazıldı, sesler muzik_liman.py'deki çalgılarla üretilir; örnek (sample) yoktur.
Kullanım: python muzik_giris.py cikti.wav     (sonra ffmpeg -b:a 80k ile assets/audio/giris.mp3)
0-2,4 sn hazırlık, sonra ezgi; 4,8. saniyeden başlayan 19,2 saniyelik döngü (sound.js TRACKS) giriş uzun sürerse yinelenir."""
import os, sys, wave
import numpy as np

kaynak = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'muzik_liman.py'), encoding='utf-8').read()
exec(kaynak[:kaynak.index('# ---- parçalar')])

E, OLCU, HAZIRLIK = .2, 6, 2                      # sekizlik .2 sn, ölçü 1,2 sn, hazırlık 2 ölçü
SN, SAG = E * OLCU, 1.2                            # SAG: döngüden sonraki pay
EZGI = ('D5 2 F5 1 A5 3|G5 2 E5 1 C5 3|F5 2 A5 1 C6 3|G5 3 E5 3|A5 2 D6 1 C6 2 A5 1|A5 2 G5 1 F5 3|G5 2 B5 1 D6 3|C#6 3 A5 3|'
        'D6 3 A5 2 F5 1|E5 2 G5 1 C6 3|C6 2 A5 1 F5 2 A5 1|G5 3 E5 2 G5 1|B5 2 D6 1 G5 3|F6 2 E6 1 D6 3|E6 2 C#6 1 A5 3|D6 6').split('|')
AK = 'dCFCdFGAdCFCGdAd'
N = len(EZGI); DONGU = N * SN
UZ = int((HAZIRLIK * SN + 2 * DONGU + 8) * SR)
kuru, islak = np.zeros((2, UZ)), np.zeros((2, UZ))


def koy(ses, sn, kazanc, pan=0., yanki=.4):
    i = max(0, int(sn * SR)); m = min(len(ses), UZ - i)
    for k, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
        p = ses[:m] * kazanc * g; kuru[k, i:i + m] += p; islak[k, i:i + m] += p * yanki


def olcu(o, b0):
    u = AKOR[AK[o]].split(); kok = yakin(u[0], 'D2'); ses3 = [yakin(n, 'A3') for n in u]; ses5 = [yakin(n, 'C5') for n in u]; ikinci = o >= 8
    x, q = EZGI[o].split(), 0
    for n, d in zip(x[::2], map(int, x[1::2])):
        h, s, v = hz(n), d * E, rng.uniform(.93, 1)
        koy(boru(h, s * .92), b0 + q * E, .14 * v, .05, .6); koy(yay(h / 2, s * 1.05, 2200), b0 + q * E, .08 * v, -.35, .7); koy(cam(h, 1.6), b0 + q * E, .030 * v, .5, 1.1)
        if ikinci: koy(flut(h * 2, s * .9), b0 + q * E, .030 * v, .35, .9); koy(koro(h, s * 1.05), b0 + q * E, .040 * v, -.1, 1)
        q += d
    for q, j in enumerate((0, 1, 2, 1, 2, 1)): koy(arp(ses5[j], 1.1), b0 + q * E, .055 if q % 3 == 0 else .036, -.6 + q * .22, .6)
    for h, p in zip(ses3, (-.6, .1, .6)):          # yaylıların kısa vuruşları: kürek temposu
        for q in (0, 2, 3, 5): koy(yay(h, .24, 1900), b0 + q * E, .034 if q % 3 == 0 else .022, p, .5)
    koy(bas(kok, .55), b0, .22, 0, .1); koy(bas(yakin(u[2], 'A2') if o % 2 else kok, .5), b0 + 3 * E, .16, 0, .1)
    koy(davul(60, .8, .6, 6), b0, .24, 0, .45); koy(davul(82, .5, .5, 8), b0 + 3 * E, .15, .1, .45); koy(davul(98, .35, .4, 11), b0 + 5 * E, .08, -.2, .4)
    for q in range(6): koy(hisir(.07, 6500, 45), b0 + q * E, .018 if q % 3 == 0 else .009, .4, .3)
    if o % 8 == 0: koy(hisir(2.6, 3600, 1.7), b0, .040, 0, .8)
    if o % 8 == 7:
        for q in range(6): koy(davul(74 + 5 * q, .4, .4, 9), b0 + q * E, .05 + .018 * q, -.3 + .12 * q, .5)


# hazırlık: uzaktan gelen boru ve büyüyen davul
for h, p in zip((yakin('D', 'D3'), yakin('A', 'A3'), yakin('D', 'D4')), (-.4, 0, .4)): koy(boru(h, 2.3), .05, .085, p, .9)
for j, n in enumerate('D A D F A D'.split()): koy(cam(yakin(n, 'D6') * (1 + j // 3) / 2, 1.8), .3 + j * .2, .034, -.6 + j * .24, 1.2)
for q in range(6): koy(davul(58 + 4 * q, .5, .5, 8), HAZIRLIK * SN - 1.2 + q * E, .06 + .025 * q, 0, .5)
koy(hisir(1.6, 3200, 2.2)[::-1], HAZIRLIK * SN - 1.6, .040, 0, .8)
for tur in range(2):
    rng = np.random.default_rng(12)                # iki tur birbirinin aynısı olsun
    for o in range(N): olcu(o, HAZIRLIK * SN + tur * DONGU + o * SN)


def suz(x, alt, ust):
    n = len(x); X, fr = np.fft.rfft(x, 2 * n), np.fft.rfftfreq(2 * n, 1 / SR)
    return np.fft.irfft(X / (1 + (fr / ust) ** 4) * (fr / alt) ** 2 / (1 + (fr / alt) ** 2), 2 * n)[:n]


out = []
for k in range(2):
    m = int(1.9 * SR); ir = rng.normal(size=m) * np.exp(-np.arange(m) / SR * 5.6 / 1.9); ir /= np.sqrt((ir ** 2).sum()); n = UZ + m
    out.append(kuru[k] + suz(np.fft.irfft(np.fft.rfft(islak[k], n) * np.fft.rfft(ir, n), n)[:UZ], 220, 5200) * .75)
out = np.stack([suz(o, 42, 10500) for o in out])
# Döngü ikinci vuruştan alınır: yankısı oturmuş olsun
BAS = HAZIRLIK * SN + 2 * SN
out *= .082 / np.sqrt((np.stack([suz(o, 200, 6000) for o in out])[:, int(BAS * SR):int((BAS + DONGU) * SR)] ** 2).mean())
out = np.tanh(out / .6) * .6
out = out[:, :int((BAS + DONGU + SAG) * SR)]
out[:, -int(.2 * SR):] *= np.linspace(1, 0, int(.2 * SR))
f = lambda x, y: out[:, int(round(x * SR)):int(round(y * SR))]
print('döngü', DONGU, 'başı', round(BAS, 3), 'tepe', round(float(np.abs(out).max()), 3), 'döngü farkı', float(np.abs(f(BAS, BAS + .3) - f(BAS + DONGU, BAS + DONGU + .3)).max()))
print('gürlük', [round(20 * np.log10(np.sqrt((f(x, x + 2.4) ** 2).mean())), 1) for x in np.arange(0, BAS + DONGU - 2, 2.4)])
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
