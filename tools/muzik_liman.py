"""2.-5. limanların müzikleri: ezgileri, akorları ve çalgı sesleri burada sıfırdan yazıldı; örnek (sample) ya da hazır ezgi yoktur, telif gerektirmez.
Kullanım: python muzik_liman.py PARCA cikti.wav     (zumrut | kristal | gokyuzu | sonsuz; sonra ffmpeg -b:a 80k ile mp3)
Dosyanın iki ucunda döngüden 1'er saniyelik pay vardır; basılan DONGU değeri src/utils/sound.js TRACKS'e yazılır."""
import sys, wave
import numpy as np

SR = 44100
NOTA = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
AKOR = {'C': 'C E G', 'G': 'G B D', 'D': 'D F# A', 'A': 'A C# E', 'F': 'F A C', 'B': 'B D# F#', 'a': 'A C E', 'e': 'E G B', 'b': 'B D F#', 'd': 'D F A'}


def hz(n):
    return 440 * 2 ** ((NOTA[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)


def yakin(ad, orta):
    """Notanın 'orta' oktavına en yakın sesi (Hz)."""
    return min((hz(ad + str(o)) for o in range(1, 8)), key=lambda x: abs(np.log2(x / hz(orta))))


def t_(sn): return np.arange(int(sn * SR)) / SR
def zarf(t, g, c): return np.minimum(1, t / g) * np.minimum(1, np.maximum(0, t[-1] - t) / c)


# ---- çalgılar ----
def kalimba(fr, sn=1.5):
    t = t_(sn); return (np.sin(2 * np.pi * fr * t) * np.exp(-t * 4.2) + .30 * np.sin(2 * np.pi * fr * 5.4 * t) * np.exp(-t * 26) + .16 * np.sin(2 * np.pi * fr * 2 * t) * np.exp(-t * 7)) * zarf(t, .003, .05)
def cam(fr, sn=2.6):      # müzik kutusu / cam çan
    t = t_(sn); return sum(a * np.sin(2 * np.pi * fr * k * t + k) * np.exp(-t * d) for k, a, d in ((1, 1, 2.0), (2.756, .34, 4.2), (5.404, .16, 8), (8.93, .06, 14))) * zarf(t, .002, .2)
def arp(fr, sn=1.8):
    t = t_(sn); return sum(np.sin(2 * np.pi * fr * k * t) / k ** 1.7 * np.exp(-t * (2 + 1.2 * k)) for k in range(1, 8)) * zarf(t, .003, .08)
def flut(fr, sn):
    t = t_(sn + .18); v = 1 + .0045 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t / .45); p = 2 * np.pi * np.cumsum(fr * v) / SR
    return (np.sin(p) + .20 * np.sin(2 * p) + .07 * np.sin(3 * p)) * zarf(t, .07, .18)
def yay(fr, sn, ust=2200):  # yaylılar: birbirinden azıcık kaçık üç ses
    t = t_(sn); s = 0
    for d in (.9965, 1.0, 1.0035):
        p = 2 * np.pi * fr * d * t + 9 * d + .012 * np.sin(2 * np.pi * 5 * t); s = s + sum(np.sin(k * p) / k / (1 + (fr * k / ust) ** 2) for k in range(1, 9))
    return s / 3 * zarf(t, min(.35, sn / 3), min(.5, sn / 3))
def koro(fr, sn):
    t = t_(sn); s = 0
    for d, f0 in ((.996, 5.0), (1.0, 4.6), (1.0045, 5.4)):
        p = 2 * np.pi * fr * d * t + .03 * np.sin(2 * np.pi * f0 * t) + d * 40
        s = s + sum(np.sin(k * p) / k ** .7 * (np.exp(-((fr * k - 620) / 260) ** 2) + .5 * np.exp(-((fr * k - 1080) / 260) ** 2) + .10) for k in range(1, 12))
    return s / 3 * zarf(t, min(.45, sn / 3), min(.6, sn / 3))
def boru(fr, sn):          # yumuşak nefesli: parlaklığı ses açıldıkça artar
    t = t_(sn + .15); p = 2 * np.pi * fr * t + .02 * np.sin(2 * np.pi * 5.2 * t); a = np.minimum(1, t / .16)
    return sum(np.sin(k * p) / k * a ** (k * .7) / (1 + (fr * k / 1700) ** 2) for k in range(1, 10)) * zarf(t, .05, .16)
def bas(fr, sn): t = t_(sn); return (np.sin(2 * np.pi * fr * t) + .35 * np.sin(4 * np.pi * fr * t) + .10 * np.sin(6 * np.pi * fr * t)) * np.exp(-t * 1.5) * zarf(t, .008, .1)
def davul(fr, sn=.5, dus=.5, c=9): t = t_(sn); return np.sin(2 * np.pi * np.cumsum(fr * (1 + dus * np.exp(-t * 32))) / SR) * np.exp(-t * c) * zarf(t, .002, .05)


rng = np.random.default_rng(12)
def hisir(sn, alt, c):     # marakas ve zil: süzülmüş gürültü
    n = rng.normal(size=int(sn * SR)); X = np.fft.rfft(n); fr = np.fft.rfftfreq(len(n), 1 / SR); t = np.arange(len(n)) / SR
    x = np.fft.irfft(X * (fr > alt) * (fr < 11000), len(n)); return x / np.abs(x).max() * np.exp(-t * c) * np.minimum(1, t / .004)


# ---- parçalar: vuruş hızı, ölçüdeki sekizlik sayısı, bölümler (ezgi, akorlar, düzen numarası) ----
Z1 = 'A4 1 C5 1 E5 2 D5 1 C5 1 D5 2|D5 1 E5 1 F#5 2 E5 1 D5 1 A4 2|C5 1 D5 1 E5 1 G5 1 E5 2 D5 1 C5 1|A4 3 B4 1 D5 2 R 2|C5 1 A4 1 C5 2 F5 2 E5 1 D5 1|D5 1 B4 1 D5 2 G5 2 E5 2|'
Z2 = 'E5 4 G5 4|D5 3 E5 1 D5 4|C5 3 D5 1 E5 2 A5 2|G5 3 F5 1 C5 4|E5 2 E5 1 G5 1 C6 4|B5 2 A5 1 G5 1 D5 4|F#5 2 E5 1 D5 1 A5 4|A5 1 G5 1 F#5 1 E5 1 D5 2 E5 2'
K1 = 'B5 2 E5 1 G5 1 F#5 2|E5 2 G5 2 B5 2|D5 2 B4 1 D5 1 G5 2|F#5 4 A5 2|C6 2 A5 1 B5 1 C6 2|B5 2 G5 2 E5 2|'
K2 = 'D6 4 B5 2|A5 2 F#5 2 D5 2|C6 4 A5 2|G5 2 B5 4|E5 2 G5 2 C6 2|B5 4 D5 2|C5 2 E5 2 A5 2|B5 4 R 2'
G1 = 'F#5 3 E5 1 D5 2 A5 2|E5 4 C#5 2 E5 2|D5 3 E5 1 F#5 2 B5 2|A5 4 G5 2 F#5 2|A5 3 B5 1 A5 2 F#5 2|E5 4 A5 4|'
G2 = 'B5 4 D6 4|B5 2 A5 2 G5 4|F#5 2 G5 2 A5 4|E5 6 C#5 2|D5 2 F#5 2 B5 4|D6 2 B5 2 G5 4|E5 2 G5 2 B5 2 G5 2|A5 6 R 2'
S1 = 'E4 3 B4 1 E5 4|D5 2 C5 2 G4 4|B4 3 D5 1 G5 4|F#5 2 E5 2 D5 4|E5 3 F#5 1 G5 2 B5 2|A5 2 G5 2 E5 4|'
S2 = 'G5 4 E5 4|A5 4 F#5 4|B5 4 G5 2 E5 2|D5 8|E5 2 G5 2 C6 4|D6 2 C6 2 A5 4|B5 6 G5 2|F#5 4 B5 4'
PARCA = dict(
    zumrut=(98, 8, [(Z1 + 'E5 1 D5 1 C5 1 D5 1 E5 3 R 1|A4 6 R 2', 'aDaDFGaa', 0), (Z1 + 'E5 1 G5 1 E5 1 D5 1 C5 2 B4 2|A4 6 R 2', 'aDaDFGGa', 1), (Z2, 'CGaFCGDG', 2), (Z1 + 'E5 1 G5 1 E5 1 D5 1 C5 2 B4 2|A4 6 R 2', 'aDaDFGGa', 3)]),
    kristal=(86, 6, [(K1 + 'G5 2 F#5 1 E5 1 C5 2|D#5 4 F#5 2', 'eCGDaeCB', 0), (K1 + 'F#5 2 D#5 2 F#5 2|E5 6', 'eCGDaeBe', 1), (K2, 'GDaeCGaB', 2), (K1 + 'F#5 2 D#5 2 F#5 2|E5 6', 'eCGDaeBe', 3)]),
    gokyuzu=(106, 8, [(G1 + 'B5 2 A5 2 G5 2 F#5 2|E5 6 R 2', 'DAbGDAGA', 0), (G1 + 'G5 2 F#5 2 E5 2 C#5 2|D5 6 R 2', 'DAbGDAAD', 1), (G2, 'bGDAbGeA', 2), (G1 + 'G5 2 F#5 2 E5 2 C#5 2|D5 6 R 2', 'DAbGDAAD', 3)]),
    sonsuz=(92, 8, [(S1 + 'C5 2 E5 2 A5 2 G5 2|F#5 6 D#5 2', 'eCGDeCaB', 0), (S1 + 'C6 2 B5 2 A5 2 F#5 2|E5 6 R 2', 'eCGDeCBe', 1), (S2, 'CDeGCDGB', 2), (S1 + 'C6 2 B5 2 A5 2 F#5 2|E5 6 R 2', 'eCGDeCBe', 3)]))

ad = sys.argv[1]
BPM, OLCU, FORM = PARCA[ad]
E = 60 / BPM / 2
N = int(round(E * OLCU * 8 * len(FORM) * SR))
kuru, islak = np.zeros((2, N)), np.zeros((2, N))


def koy(ses, birim, kazanc, pan=0., yanki=.35):
    i0, L = int(birim * E * SR) % N, len(ses)
    for k, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
        a = 0
        while a < L:                                  # taşan kuyruk başa sarar: döngü pürüzsüz
            j = (i0 + a) % N; m = min(L - a, N - j); p = ses[a:a + m] * kazanc * g
            kuru[k, j:j + m] += p; islak[k, j:j + m] += p * yanki; a += m


for bol, (ezgi, akor, dz) in enumerate(FORM):
    for o, (olcu, ak) in enumerate(zip(ezgi.split('|'), akor)):
        b0 = (bol * 8 + o) * OLCU; u = AKOR[ak].split(); dolu = dz in (1, 3); son = o == 7
        kok = yakin(u[0], 'E2'); ses3 = [yakin(n, 'C4') for n in u]; ses5 = [yakin(n, 'C5') for n in u]
        nota, q = olcu.split(), 0
        for n, d in zip(nota[::2], map(int, nota[1::2])):
            v, s = rng.uniform(.88, 1), d * E
            if n != 'R':
                h = hz(n)
                if ad == 'zumrut':
                    if dz != 2: koy(kalimba(h), b0 + q, .23 * v, .15, .4)
                    if dz == 3: koy(flut(h, s * .92), b0 + q, .055 * v, -.3, .7)
                    if dz == 2: koy(flut(h, s * .95), b0 + q, .13 * v, .1, .7); koy(kalimba(h / 2), b0 + q, .10 * v, -.2, .5)
                if ad == 'kristal':
                    koy(cam(h), b0 + q, (.17 if dz != 2 else .12) * v, .2, .9)
                    if dolu: koy(cam(h * 2, 1.4), b0 + q + 1, .035 * v, -.6, 1.2)       # yankı gibi arkadan gelen üst ses
                    if dz >= 2: koy(koro(h / 2, s * 1.05), b0 + q, .045 * v, -.1, 1)
                if ad == 'gokyuzu':
                    if dz != 2: koy(flut(h, s * .95), b0 + q, .13 * v, .1, .75)
                    if dz >= 1: koy(yay(h if dz == 2 else h / 2, s * 1.05, 2600), b0 + q, (.13 if dz == 2 else .07) * v, -.25, .8)
                    if dz == 3: koy(cam(h, 1.6), b0 + q, .03 * v, .5, 1)
                if ad == 'sonsuz':
                    if dz != 2: koy(boru(h / (2 if dz == 0 else 1), s * .95), b0 + q, .16 * v, .05, .7)
                    if dz >= 1: koy(koro(h, s * 1.05), b0 + q, (.12 if dz == 2 else .06) * v, -.2, 1)
                    if dz == 3: koy(boru(h / 2, s * .95), b0 + q, .08 * v, .25, .7)
            q += d
        if ad == 'zumrut':                            # el davulları ve marakasla orman ritmi
            for q, h, g in ((0, kok, .24), (3, kok, .13), (4, yakin(u[2], 'E2'), .16), (7, kok * 2, .08)): koy(bas(h, .7), b0 + q, g, 0, .05)
            for q, i in ((1, 0), (2, 1), (5, 2), (6, 1)): koy(arp(ses3[i], 1.0), b0 + q + rng.uniform(0, .04), .075, -.4, .4)
            for q, h, g, p in ((0, 88, .22, 0), (3, 190, .10, -.4), (4, 88, .13, 0), (5, 190, .08, -.4), (6, 250, .10, .4), (7, 250, .06, .4)):
                if dz or q in (0, 4): koy(davul(h, .4, .35, 11), b0 + q, g, p, .3)
            for q in range(OLCU): koy(hisir(.11, 5200, 42), b0 + q + (.06 if q % 2 else 0), .030 if q % 2 else .016, .5, .2)
            for h in ses3: koy(yay(h, OLCU * E + .5, 900), b0, .020, 0, .8)
            if o in (3, 7):                          # uzaktan kuş
                for j in range(3): t = t_(.13); koy(np.sin(2 * np.pi * np.cumsum(2300 + 900 * np.sin(np.pi * t / .13) + 180 * j) / SR) * np.sin(np.pi * t / .13) ** 2, b0 + 6 + j * .55, .012, .7 if o == 3 else -.7, 1.6)
        if ad == 'kristal':                           # müzik kutusu valsi
            koy(bas(kok, OLCU * E * .95), b0, .20, 0, .2)
            for q, i in ((1, 0), (2, 1), (3, 2), (4, 1), (5, 2)): koy(arp(ses5[i] if q > 2 else ses3[i], 1.7), b0 + q, .060, -.45 + .18 * q, .8)
            for h, p in zip(ses3, (-.6, 0, .6)): koy(yay(h, OLCU * E + .8, 1300), b0, .034 if dz else .024, p, 1)
            if dolu:
                for q in (2, 4): koy(hisir(.25, 7000, 16), b0 + q, .012, .3, .8)
            if o % 4 == 3:                             # yukarı serpilen ışıltı
                for j, n in enumerate((u * 2)): koy(cam(yakin(n, 'C6') * (1 + j // 3), 1.6), b0 + 3 + j * .5, .020, -.8 + j * .3, 1.4)
        if ad == 'gokyuzu':                           # arp ve yaylılarla süzülen yürüyüş
            koy(bas(kok, OLCU * E * .5), b0, .20, 0, .15); koy(bas(yakin(u[2], 'E2'), OLCU * E * .45), b0 + 4, .13, 0, .15)
            for q, h in enumerate((ses3[0], ses3[1], ses3[2], ses5[0], ses5[1], ses5[0], ses3[2], ses3[1])): koy(arp(h, 1.4), b0 + q, .070 if q % 4 == 0 else .052, -.6 + q * .16, .6)
            for h, p in zip(ses3 + [ses3[0] * 2], (-.7, -.2, .3, .7)): koy(yay(h, OLCU * E + .6, 1500), b0, .034 if dz else .024, p, .9)
            if dz:
                koy(davul(72, .8, .4, 5), b0, .20, 0, .5)
                if dz >= 2: koy(davul(72, .6, .4, 6), b0 + 3, .09, 0, .5); koy(davul(96, .6, .4, 6), b0 + 6, .11, 0, .5)
                for q in range(0, 8, 2): koy(hisir(.09, 6500, 40), b0 + q + 1, .018, .35, .3)
            if son: koy(hisir(2.4, 4500, 1.4)[::-1], b0 + OLCU - 2.4 / E, .020, 0, .8)
        if ad == 'sonsuz':                            # derin davullar, koro ve dönen yıldız arpejleri
            koy(bas(kok, OLCU * E * .9), b0, .24, 0, .1); koy(yay(kok, OLCU * E + .3, 500), b0, .10, 0, .3)
            for h, p in zip(ses3, (-.6, 0, .6)): koy(koro(h, OLCU * E + .7), b0, .052 if dz else .036, p, 1); koy(yay(h, OLCU * E + .7, 1300), b0, .030, -p, .8)
            dizi = [ses5[0], ses5[2], ses5[1] * 2, ses5[2], ses5[0] * 2, ses5[2], ses5[1] * 2, ses5[2]]
            for q in range(16): koy(arp(dizi[q % 8], .8), b0 + q / 2, .030 if q % 4 else .044, .7 * np.sin(q * .8), .8)
            koy(davul(58, 1.0, .7, 4.5), b0, .34, 0, .5)
            if dz:
                for q, g in ((3, .16), (4, .24), (6, .12), (7, .16)): koy(davul(66 if q != 4 else 84, .7, .6, 6), b0 + q, g, 0, .5)
                koy(hisir(.35, 1800, 14), b0 + 4, .050, .1, .8)
            if o == 0 or (dz == 2 and o == 4): koy(hisir(3.2, 3800, 1.5), b0, .040, 0, .9)
            if o % 4 == 3: koy(cam(yakin(u[0], 'C6'), 3), b0 + 4, .035, .5, 1.4)


def suz(x, alt, ust):
    X, fr = np.fft.rfft(x), np.fft.rfftfreq(N, 1 / SR)
    return np.fft.irfft(X / (1 + (fr / ust) ** 4) * (fr / alt) ** 2 / (1 + (fr / alt) ** 2), N)


out = np.zeros((2, N)); uz = dict(zumrut=1.5, kristal=2.6, gokyuzu=2.2, sonsuz=2.8)[ad]
for k in range(2):
    ir = np.zeros(N); m = int(uz * SR); ir[:m] = rng.normal(size=m) * np.exp(-np.arange(m) / SR * 5.6 / uz)
    out[k] = kuru[k] + suz(np.fft.irfft(np.fft.rfft(islak[k]) * np.fft.rfft(ir / np.sqrt((ir ** 2).sum())), N), 220, 5200) * .85
out = np.stack([suz(o, 42, 10000) for o in out])
out *= .066 / np.sqrt((np.stack([suz(o, 200, 6000) for o in out]) ** 2).mean())     # bütün parçalar aynı gürlükte
out = np.tanh(out / .5) * .5                                                       # tek tük tepeler yumuşatılır
print('tepe', round(float(np.abs(out).max()), 3), 'DONGU', N / SR)
out = np.concatenate([out[:, -SR:], out, out[:, :SR]], 1)
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out.T * 32767).astype('<i2').tobytes())
