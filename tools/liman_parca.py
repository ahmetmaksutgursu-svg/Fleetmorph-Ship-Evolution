"""201-500 arası gemilerin parçaları: gövdeler, yanlar, güverte, pruva ve kıç. Hangi gemide hangisinin olduğunu gemiler_n.py söyler."""
from parca2 import *
from gemiler_j import kuskanat
from gemiler_e import kanat as zarkanat

# (y, yarı genişlik) kesitleri, yumuşak mı, güvertenin orta noktası
GOVDE = dict(
    mizrak=([(26, 0), (150, 38), (330, 66), (560, 62), (690, 46), (740, 32)], True, 400),
    kalyon=([(56, 0), (120, 44), (250, 78), (480, 86), (640, 74), (738, 56)], True, 400),
    yaprak=([(24, 0), (140, 46), (300, 92), (470, 84), (630, 44), (742, 16)], True, 360),
    damla=([(50, 0), (100, 52), (230, 100), (400, 86), (600, 46), (742, 22)], True, 280),
    kum=([(36, 0), (110, 42), (230, 78), (390, 44), (560, 82), (680, 66), (742, 40)], True, 560),
    kale=([(72, 34), (104, 66), (236, 66), (270, 94), (520, 94), (556, 72), (716, 72), (742, 52)], False, 396),
    ok=([(18, 0), (230, 46), (500, 92), (606, 92), (690, 44), (742, 32)], False, 440),
    fici=([(60, 14), (110, 60), (240, 88), (420, 94), (600, 88), (700, 60), (742, 36)], True, 410),
    igne=([(14, 0), (120, 26), (300, 52), (520, 56), (640, 68), (742, 36)], True, 420),
    zirh=([(40, 0), (130, 66), (200, 66), (230, 88), (430, 78), (460, 94), (640, 68), (742, 40)], False, 330),
    vazo=([(40, 0), (90, 34), (190, 46), (330, 100), (460, 92), (600, 40), (690, 58), (742, 44)], True, 380),
    balik=([(50, 0), (110, 46), (240, 84), (400, 78), (580, 36), (680, 22), (742, 10)], True, 300),
)


class Kur:
    """Bir geminin renkleri ve ölçüleri. A gövde, B kuşak, C metal, D taş, L ışık, e kenar."""
    def __init__(k, s, pal, i, govde, doku=None):
        k.s, k.i = s, i
        k.A, k.B, k.C, k.D, k.L, k.e = pal
        k.st, k.yum, k.c = GOVDE[govde]
        k.p, k.b = ar(s, k.e, 1)
        k.ke = mix(k.C, '#000000', .84)
        k.doku = doku
        k.guc = i / 4                       # ailenin son gemisi en gösterişlisi

    def w(k, y):
        return float(np.interp(y, [a for a, _ in k.st], [c for _, c in k.st]))


def koyu(c, t=.3): return mix(c, '#000000', t)
def acik(c, t=.3): return mix(c, '#ffffff', t)


def yaprak_(x, y, L, w, a):
    """Kökü (x, y)'de, a derece dönük yaprak ve damarı."""
    q = spline([(0, 0), (L * .28, -w * .55), (L * .66, -w * .5), (L, 0), (L * .66, w * .42), (L * .28, w * .5)], 7, True)
    return rot([(x + u, y + v) for u, v in q], a, x, y), rot([(x + L * .06, y), (x + L * .5, y - w * .04), (x + L * .9, y)], a, x, y)


# ---------- gövde ----------
def govde(k):
    s, p, b = k.s, k.p, k.b
    q = prof(k.st, k.yum)
    p(q, k.B, b=16, sh=17, o=4)
    p(q, k.A, inset=10, b=36, sh=0, o=1.8, edge=koyu(k.A, .55), tex=k.doku, spec=.9)
    y0, y1 = k.st[1][0], k.st[-1][0]
    ic = [(y, max(4, k.w(y) * .46)) for y in np.linspace(y0 + 24, y1 - 26, 9)]
    p(prof(ic), acik(k.A, .14), b=12, sh=0, o=1.5, edge=koyu(k.A, .5), spec=.6, alpha=.75)
    s.seams(k.st, range(int(y0) + 60, int(y1) - 20, 58), k=.32, f=.84)
    s.bglow([(k.w(y) * .74, y) for y in np.linspace(y0 + 44, y1 - 44, 30)], k.L, 2.2, .8)
    percin(s, k.st, range(int(y0) + 40, int(y1) - 10, 36), 3.4, k.C, .93)


def dilim(k, y0, y1, f=.94, uc=0):
    """Gövdenin y0-y1 arasını kaplayan parça; uc: ortadaki sivrilik."""
    yy = np.linspace(y0, y1, 14)
    r = [(k.w(y) * f, y) for y in yy]
    return r + [(0, y1 + uc)] + [(-x, y) for x, y in r[::-1]] + [(0, y0 + uc * (abs(uc) < 60))]


def donat(k, n, bos):
    """Pruva kaplaması, kuşaklar ve kıç köşkü: gemiden gemiye değişir."""
    s, p, b = k.s, k.p, k.b
    t, alt = k.st[0][0], koyu(k.B, .12)
    v = n * 7 % 6
    p(dilim(k, t + 6, t + 128 + 6 * v, .97, (46, -40, 30, 58, -26, 40)[v]), k.B, b=11, sh=7, o=2.6, spec=1)
    s.glow([(-k.w(t + 128 + 6 * v) * .9, t + 134 + 6 * v), (0, t + 134 + 6 * v + (46, -40, 30, 58, -26, 40)[v]), (k.w(t + 128 + 6 * v) * .9, t + 134 + 6 * v)], k.L, 2, .8)
    for y in ((640, 668), (618,), (600, 690), (650,), (596, 626, 656), (680,))[v]:
        p(dilim(k, y, y + 15, .99), k.C, b=5, sh=6, o=2.2, edge=k.ke)
    y = 584 if k.c < 470 else 300
    if any(abs(y - q) < 62 for q in bos): y = 640 if k.c < 470 else 250
    w = min(74, k.w(y) * 1.25)
    v = n * 5 % 7
    if v == 0: s.bridge(0, y, w, 62, k.C, koyu(k.D, .25), k.L)
    elif v == 1:
        for d in (-20, 20): s.vls(0, y + d, w, 30, 4, 2, k.C, k.L)
    elif v == 2: p(ngon(0, y, w * .56, 8, 22.5), k.C, b=8, sh=9, o=2.7, edge=k.ke); p(ell(0, y, w * .4), k.D, b=w * .36, sh=0, o=1.8, spec=1.6)
    elif v == 3: s.turret(0, y + 8, w * .34, k.C, 2, 34, 0, k.L)
    elif v == 4:
        for j, z in enumerate((1, .74, .46)): p(rect(0, y + 8 * j, w * z, 66 * z, 7), [k.C, k.B, k.D][j], b=7, sh=8, o=2.4)
        s.glow(ell(0, y + 16, 5), k.L, fill=True)
    elif v == 5:
        for m in (-1, 1): s.dome(m * w * .27, y, w * .24, k.D, 2.4, 7); s.glow(ell(m * w * .27, y, w * .25), k.L, 1.6, .7, True)
        p(rect(0, y, w * .16, 56, 3), k.C, b=4, sh=6, o=2.2, edge=k.ke)
    else:
        p([(-w * .5, y + 28), (0, y - 40), (w * .5, y + 28), (0, y + 12)], k.C, b=9, sh=9, o=2.6, edge=k.ke, spec=1.3); p(ell(0, y - 4, 9), k.D, b=8, sh=2, o=1.8, spec=1.8)


def hale(k):
    """5. liman gemilerinin arkasındaki ışık çemberi."""
    s, c = k.s, k.c
    for a in range(0, 360, 15): q = 192 if a % 30 else 176; s.glow(rot([(0, c - q + 26), (0, c - q)], a, 0, c), k.L, 2.6, .75)
    halka(s, 0, c, 168, 7, k.C, k.ke, sh=5); s.glow(ell(0, c, 158), k.L, 2, .8, True)


def kanatcik(k):
    """4. ve 5. liman gemilerinin kıç kanatçıkları."""
    for j, a in enumerate((58, 36, 14)): tuy(k.s, k.w(610) * .6, 604 + 24 * j, 112 - 14 * j, 26, a, [k.C, k.B, k.A][j], k.L, k.e, 2.6)


# ---------- yanlar ---------- (gövdeden önce çizilir)
def y_tuy(k):
    L = 116 + 30 * k.guc
    kuskanat(k.s, k.c - 70, [k.A, k.B, acik(k.B, .3), acik(k.A, .35)], L + 30, 32, 8 + k.i // 2, -52, 14, 17, 30, k.L, k.e)
def y_kristal(k):
    n = 5 + k.i // 2
    for j in range(n):
        t = j / (n - 1); y = k.c - 170 + 340 * t; a = 38 + 88 * t
        k.s.bshard(k.w(y) * .7 + 58 - 18 * abs(t - .4), y - 26 + 34 * t, 34, 128 + 34 * (1 - abs(2 * t - .8)), a, k.D if j % 2 else acik(k.B, .15), edge=k.e, sh=8, o=2.2)
def y_yaprak(k):
    n = 5 + k.i // 2
    for j in range(n - 1, -1, -1):
        t = j / (n - 1); y = k.c - 150 + 320 * t
        q, d = yaprak_(k.w(y) * .55, y, 122 + 26 * math.sin(t * 3.1), 52, -48 + 92 * t)
        k.b(q, k.B if j % 2 else acik(k.A, .12), b=13, sh=11, o=3); k.s.bline(d, koyu(k.A, .5), 2.4, .7); k.s.bglow(d, k.L, 1.3, .5)
def y_zar(k):
    x, y = k.w(k.c - 60) * .6, k.c - 60
    zarkanat(k.s, x, y, [(150, y - 190), (190, y - 70), (184, y + 60), (138, y + 170), (70, y + 230)], k.C, k.B, k.e, k.L)
def y_metal(k):
    y = k.c
    k.b([(30, y - 120), (120, y - 10), (190, y + 90), (188, y + 160), (120, y + 120), (30, y + 150)], k.B, b=14, sh=15, o=3.6)
    k.b([(50, y - 54), (112, y + 18), (164, y + 92), (160, y + 124), (110, y + 88), (50, y + 104)], k.A, b=8, sh=0, o=1.8, edge=koyu(k.A, .5))
    k.s.bglow([(58, y - 30), (112, y + 34), (168, y + 112)], k.L, 2.6)
    for x, d in ((188, 60), (128, -30)): k.b(prof([(0, 0), (16, 8), (96, 9), (112, 5)]) and [(x + u, y + d + v) for u, v in prof([(0, 0), (16, 8), (96, 9), (112, 5)])], k.C, b=7, sh=9, o=2.6, edge=k.ke)
def y_yelken(k):
    for j, (dy, L) in enumerate(((-120, 118), (0, 142), (120, 112))):
        y = k.c + dy
        k.b(rect(L * .55 + 20, y, L, 9, 3), k.C, b=4, sh=8, o=2.4, edge=k.ke)
        q = spline([(40, y - 6), (L * .6, y - 14), (L + 34, y - 2)], 7) + spline([(L + 34, y - 2), (L + 20, y + 44), (L + 40, y + 88)], 7) + spline([(L + 40, y + 88), (L * .6, y + 66), (44, y + 80)], 7)
        k.b(q, k.B if j % 2 else acik(k.B, .22), b=18, sh=13, o=3.2); k.s.bline([(L * .62, y - 8), (L * .62, y + 66)], koyu(k.B, .4), 2.2, .5)
        k.s.bline(spline([(52, y + 58), (L * .6, y + 46), (L + 26, y + 64)], 7), k.C, 5, .9)
def y_halka(k):
    r = 148 + 22 * k.guc
    halka(k.s, 0, k.c, r, 24, k.B, k.e, sh=14); halka(k.s, 0, k.c, r - 6, 8, k.C, k.ke, sh=0)
    k.s.glow(ell(0, k.c, r - 24), k.L, 3, 1, True)
    for a in range(0, 360, 45 if k.i > 1 else 60): x, y = r * math.cos(math.radians(a)) * .93, k.c + r * math.sin(math.radians(a)) * .93; k.p(ell(x, y, 13), k.C, b=6, sh=6, o=2.4, edge=k.ke); k.p(ell(x, y, 8), k.D, b=6, sh=0, o=1.4, spec=1.8)
def y_pervane(k):
    for dy, x, r in ((-110, 126, 40), (90, 140, 48)):
        k.b(kol([(20, k.c + dy + 24), (x * .6, k.c + dy + 10), (x, k.c + dy)], 26, 18), k.C, b=9, sh=11, o=3, edge=k.ke)
        for m in (1, -1): k.s.fan(m * x, k.c + dy, r, k.B, 7, k.C); k.s.glow(ell(m * x, k.c + dy, r * .9), k.L, 2.4, .9, True)
def y_pod(k):
    st = [(-150, 0), (-90, 22), (40, 30), (150, 24), (200, 14)]
    for dy in (-60, 90): k.b(rect(70, k.c + dy, 120, 22, 5), k.C, b=8, sh=10, o=2.8, edge=k.ke)
    q = [(140 + u, k.c + 20 + v) for u, v in prof(st)]
    k.b(q, k.B, b=12, sh=14, o=3.6); k.b(q, k.A, inset=8, b=18, sh=0, o=1.6, edge=koyu(k.A, .5))
    k.s.bglow([(140, k.c - 80), (140, k.c + 180)], k.L, 2.4)
    k.b(ell(140, k.c - 10, 13), k.D, b=10, sh=4, o=2.2, spec=1.7); mot(k.s, (140,), 24, k.C, k.L, k.c + 222, 40)
def y_kol(k):
    for j, (dy, tx, ty) in enumerate(((-90, 168, -190), (0, 184, 30), (100, 160, 210))):
        k.b(kol([(24, k.c + dy), (tx * .75, k.c + dy + 14), (tx, k.c + ty)], 34, 14), k.B if j != 1 else k.A, b=12, sh=12, o=3.2)
        k.b(ell(tx, k.c + ty, 17), k.C, b=8, sh=7, o=2.6, edge=k.ke)
        for m in (1, -1): k.s.orb(m * tx, k.c + ty, 15, k.L)
def y_petal(k):
    n = 12 + k.i
    for kat, (L, w, c) in enumerate(((176, 62, k.B), (136, 52, acik(k.B, .3)))):
        for j in range(n):
            q, d = yaprak_(0, k.c, L, w, 360 / n * (j + .5 * kat) + 4); k.p(q, c, b=13, sh=8, o=2.8); k.s.line(d, koyu(c, .4), 2, .5)
def y_gunes(k):
    n = 16 + 2 * k.i
    for j in range(n):
        L = 184 if j % 2 else 142
        k.p(rot([(-13, k.c - 90), (0, k.c - L), (13, k.c - 90)], 360 / n * j, 0, k.c), k.C if j % 2 else k.B, b=7, sh=7, o=2.5, edge=k.ke)
    halka(k.s, 0, k.c, 116, 20, k.C, k.ke); k.s.glow(ell(0, k.c, 122), k.L, 2.6, .9, True)
def y_boynuz(k):
    y = k.c
    k.b(kol([(34, y + 60), (140, y + 20), (178, y - 120), (128, y - 262)], 58, 7), k.C, b=17, sh=14, o=3.4, edge=k.ke)
    for t in range(5): k.s.bline([(124 + 10 * t, y + 26 - 26 * t), (150 + 9 * t, y + 44 - 34 * t)], k.ke, 3, .5)
    k.b(kol([(34, y + 110), (150, y + 130), (176, y + 236)], 44, 6), k.B, b=14, sh=12, o=3.2)
def y_bulut(k):
    for x, dy, r in ((88, 150, 54), (108, 40, 60), (94, -80, 48), (132, 106, 38)):
        for m in (1, -1): bulut(k.s, m * x, k.c + dy, r, acik(k.B, .55) if r > 50 else acik(k.B, .75))
    simsek(k.s, (70, k.c + 30), (186, k.c + 150), k.L, 2.6)
def y_dokunac(k):
    for j in range(4):
        x = 30 + 26 * j; bogum(k.s, [(x * .6, k.c + 40), (x + 66, k.c + 110 + 14 * j), (x + 50 + 10 * j, k.c + 230), (x + 92, k.c + 330 - 50 * j)], 32, 9, 13, k.B, acik(k.A, .15), k.L)
def y_kule(k):
    for dy in (-120, 30, 170):
        k.b(rect(k.w(k.c + dy) + 6, k.c + dy, 64, 30, 6), k.C, b=9, sh=9, o=2.8, edge=k.ke)
        for m in (1, -1): k.s.turret(m * (k.w(k.c + dy) + 34), k.c + dy, 22, k.B, 2, 40, m * 16, k.L)
def y_yuzgec(k):
    for dy, L, h in ((-120, 104, 120), (110, 148, 176)):
        y = k.c + dy; q = spline([(26, y - h * .35), (L * .8, y - h * .1), (L + 40, y + h * .55), (L * .62, y + h * .42), (28, y + h * .5)], 8)
        k.b(q, k.B, b=16, sh=13, o=3.4)
        for t in (.25, .5, .75): k.s.bline([(34, y - h * .2 + h * .5 * t), ((L + 14) * (.62 + .3 * t), y + h * (.08 + .4 * t))], koyu(k.B, .5), 2.6, .6)
        k.s.bglow(spline([(30, y - h * .33), (L * .8, y - h * .08), (L + 36, y + h * .52)], 8), k.L, 2, .8)


# ---------- güverte ---------- (gövdenin üstüne; y: merkez, r: yer)
def g_cekirdek(k, y, r=40):
    halka(k.s, 0, y, r * 1.5, r * .28, k.C, k.ke); k.s.core(0, y, r * .82, k.C, k.L, 7)
    for a in range(0, 360, 60): k.p(ell(1.36 * r * math.cos(math.radians(a)), y + 1.36 * r * math.sin(math.radians(a)), r * .13), k.D, b=4, sh=1, o=1.4, spec=1.7)
def g_tas(k, y, r=40):
    k.p(ngon(0, y, r * 1.42, 8, 22.5), k.C, b=11, sh=11, o=3, edge=k.ke); tas(k.s, [(0, y - r * 1.2), (r * .8, y - r * .62), (r * .92, y + r * .3), (0, y + r * 1.2), (-r * .92, y + r * .3), (-r * .8, y - r * .62)], k.D, k.e)
def g_cicek(k, y, r=40):
    for n, L, c in ((8, 1.75, k.D), (8, 1.25, acik(k.D, .4))):
        for j in range(n): q, d = yaprak_(0, y, r * L, r * .86, 45 * j + (22 if L < 1.5 else 0)); k.p(q, c, b=9, sh=6, o=2.3); k.s.line(d, koyu(c, .4), 1.6, .4)
    k.p(ell(0, y, r * .5), k.C, b=9, sh=5, o=2.4, edge=k.ke); k.s.orb(0, y, r * .4, k.L)
def g_mantar(k, y, r=40):
    for x, dy, q in ((0, 0, 1.36), (-r * 1.0, r * 1.15, .62), (r * 1.02, r * .98, .7)):
        k.p(ell(x, y + dy, r * q), k.D, b=r * q * .8, sh=12, o=3, spec=1.1)
        for a, d, z in ((20, .55, .2), (110, .6, .17), (200, .52, .22), (290, .62, .16), (0, 0, .24)): k.p(ell(x + r * q * d * math.cos(math.radians(a)), y + dy + r * q * d * math.sin(math.radians(a)), r * q * z), '#fff8e6', b=4, sh=0, o=1, edge=koyu(k.D, .4))
        k.s.glow(ell(x, y + dy, r * q * .97), k.L, 1.8, .6, True)
def g_yildiz(k, y, r=40):
    k.p(ell(0, y, r * 1.4), k.B, b=10, sh=11, o=3); yildiz(k.s, 0, y, r * 1.36, k.C, 5 + k.i % 3, .5, b=13, edge=k.ke, sh=6, o=2.6); k.s.core(0, y, r * .4, k.C, k.L, 5)
def g_disli(k, y, r=40):
    cark(k.s, 0, y, r * 1.4, k.C, 14, e=k.ke); cark(k.s, r * 1.0, y + r * 1.5, r * .74, k.B, 10, e=k.e); k.s.orb(0, y, r * .3, k.L)
def g_goz(k, y, r=40):
    q = spline([(-r * 1.5, y), (-r * .6, y - r * .9), (r * .6, y - r * .9), (r * 1.5, y), (r * .6, y + r * .9), (-r * .6, y + r * .9)], 8, True)
    k.p(q, k.C, b=11, sh=11, o=3, edge=k.ke); k.p(q, '#fffaf0', inset=9, b=14, sh=0, o=1.6); k.p(ell(0, y, r * .62), k.D, b=11, sh=0, o=2.4, spec=1.5); k.p(ell(0, y, r * .13, r * .5), '#0a0612', b=2, sh=0, o=0); k.s.glow(ell(0, y, r * .56), k.L, 2.4, .9, True); k.s.glow(ell(-r * .2, y - r * .26, r * .12), '#ffffff', fill=True)
def g_petek(k, y, r=40):
    for q, w in ((0, 0), (1, 0), (-1, 0), (.5, .87), (-.5, .87), (.5, -.87), (-.5, -.87)):
        x, v = q * r * .98, y + w * r * .98; k.p(ngon(x, v, r * .55, 6), k.C, b=6, sh=6, o=2.2, edge=k.ke); k.p(ngon(x, v, r * .38, 6), k.D, b=8, sh=0, o=1.4, spec=1.5); k.s.glow(ell(x, v, r * .12), k.L, fill=True)
def g_run(k, y, r=40):
    k.p(ell(0, y, r * 1.45), koyu(k.A, .45), b=8, sh=10, o=3); k.s.glow(ell(0, y, r * 1.28), k.L, 3, 1, True); k.s.glow(ell(0, y, r * .98), k.L, 1.6, .8, True)
    for a in range(0, 360, 45): k.s.glow(rot([(0, y - r * 1.05), (r * .1, y - r * 1.13), (0, y - r * 1.21)], a, 0, y), k.L, 2)
    z = [[(-.5, .5), (0, -.7), (.5, .5)], [(-.5, -.5), (.5, .5), (.5, -.5), (-.5, .5)], [(-.45, -.6), (-.45, .6), (.45, -.6), (.45, .6)], [(-.5, 0), (0, -.6), (.5, 0), (0, .6), (-.5, 0)], [(-.5, -.6), (0, 0), (.5, -.6)]][k.i]
    k.s.glow([(a * r, y + b2 * r) for a, b2 in z], k.L, 5); k.s.glow([(-r * .3, y + r * .1), (r * .3, y + r * .1)], k.L, 4)
def g_tapinak(k, y, r=40):
    for j, z in enumerate((1.5, 1.14, .8)): k.p(rect(0, y, r * 2 * z, r * 2 * z, 5), [k.B, k.C, acik(k.B, .3)][j], b=9, sh=11, o=2.9, flat=True)
    for a in range(4): k.p(rot(rect(0, y - r * 1.15, r * .5, r * .66), 90 * a, 0, y), acik(k.C, .3), b=3, sh=2, o=1.6, edge=k.ke, tex=lambda X, Y, c, d: c * (1 - .28 * ((np.floor(np.maximum(abs(X), abs(Y - y)) / 5) % 2)))[..., None])
    k.s.core(0, y, r * .38, k.C, k.L, 5)
def g_fener(k, y, r=40):
    for dy in (-1.5, 0, 1.5): k.p(ngon(0, y + dy * r, r * .74, 6), k.C, b=8, sh=9, o=2.8, edge=k.ke); k.s.orb(0, y + dy * r, r * .52, k.L, 0); k.s.line([(-r * .5, y + dy * r), (r * .5, y + dy * r)], k.ke, 2.6, .7)
def g_saat(k, y, r=40):
    k.p(ell(0, y, r * 1.5), k.C, b=11, sh=12, o=3, edge=k.ke); k.p(ell(0, y, r * 1.2), '#fff8e8', b=6, sh=0, o=2); 
    for a in range(0, 360, 30): k.p(rot(rect(0, y - r * 1.02, r * .09, r * (.24 if a % 90 else .36)), a, 0, y), k.ke, b=1, sh=0, o=0)
    k.p(rot([(-r * .07, y + r * .2), (0, y - r * .92), (r * .07, y + r * .2)], 30 + 62 * k.i, 0, y), k.D, b=3, sh=3, o=1.4); k.p(rot([(-r * .09, y + r * .16), (0, y - r * .6), (r * .09, y + r * .16)], 290 - 40 * k.i, 0, y), k.B, b=3, sh=3, o=1.4); k.s.orb(0, y, r * .2, k.L)
def g_agac(k, y, r=40):
    n = 9
    for j in range(n): a = 2 * math.pi * j / n; k.p(gear(r * .92 * math.cos(a), y + r * .92 * math.sin(a), r * .66, 9, r * .09), koyu(k.D, .22) if j % 2 else k.D, b=r * .5, sh=9, o=2.4)
    for j in range(5): a = 2 * math.pi * j / 5; k.p(gear(r * .4 * math.cos(a), y + r * .4 * math.sin(a), r * .56, 9, r * .08), acik(k.D, .22), b=r * .46, sh=6, o=1.8)
    for j in range(8): a = k.s.rng.uniform(0, 6.28); q = k.s.rng.uniform(.3, 1.2) * r; k.p(ell(q * math.cos(a), y + q * math.sin(a), 6), k.C, b=5, sh=3, o=1.4, edge=k.ke, spec=1.4)
def g_gunes(k, y, r=40):
    for j in range(16): k.p(rot([(-r * .2, y - r * .9), (0, y - r * (1.8 if j % 2 else 1.45)), (r * .2, y - r * .9)], 22.5 * j, 0, y), k.C, b=5, sh=5, o=2, edge=k.ke)
    k.p(ell(0, y, r * 1.06), k.C, b=14, sh=6, o=2.8, edge=k.ke); k.s.orb(0, y, r * .9, k.L, 3, 1, 5)
def g_ay(k, y, r=40):
    k.p(ell(0, y, r * 1.45), koyu(k.A, .35), b=9, sh=11, o=3); q = ell(0, y, r * 1.1, None, 40, 60, 300) + ell(r * .42, y, r * .86, None, 40, 285, 75)[::1]
    k.p(ell(0, y, r * 1.12), k.C, b=11, sh=5, o=2.6, edge=k.ke, hole=ell(r * .46, y - r * .1, r * .88)); k.s.glow(ell(0, y, r * 1.3), k.L, 2.2, .8, True); yildiz(k.s, r * .5, y - r * .1, r * .4, k.D, 5)
def g_dumen(k, y, r=40):
    for a in range(0, 360, 45): k.p(rot(rect(0, y - r * 1.2, r * .2, r * .8, 3), a, 0, y), k.C, b=4, sh=5, o=2, edge=k.ke)
    halka(k.s, 0, y, r * 1.14, r * .3, k.B, k.e); k.p(ell(0, y, r * .46), k.C, b=10, sh=5, o=2.6, edge=k.ke); k.s.orb(0, y, r * .3, k.L)
def g_kubbe(k, y, r=40):
    k.p(ell(0, y, r * 1.5), k.C, b=9, sh=12, o=3, edge=k.ke); k.p(ell(0, y, r * 1.24), k.D, b=r * 1.1, sh=0, o=2, spec=1.6)
    for a in range(0, 180, 45): k.s.line(rot([(0, y - r * 1.2), (0, y + r * 1.2)], a, 0, y), koyu(k.D, .5), 2, .45)
    k.p(ell(0, y, r * .24), k.C, b=6, sh=5, o=2, edge=k.ke)
def g_yelkenli(k, y, r=40):
    for j, (dy, w) in enumerate(((3.1, 1.5), (.2, 2.15), (-2.7, 1.7))):
        v, a = y + dy * r, w * r
        k.p(spline([(-a, v), (-a * .5, v - r * .34), (0, v - r * .46), (a * .5, v - r * .34), (a, v)], 7) + spline([(a, v), (a * .92, v + r * .5), (a * .8, v + r * .74)], 6) + spline([(a * .8, v + r * .74), (0, v + r * .3), (-a * .8, v + r * .74)], 7), k.D if j == 1 else acik(k.D, .25), b=17, sh=14, o=3.2, spec=.5)
        k.p(rect(0, v + r * .66, a * 1.9, 9, 4), k.C, b=4, sh=7, o=2.3, edge=k.ke); k.p(ell(0, v + r * .6, 11), k.C, b=8, sh=5, o=2.3, edge=k.ke)
    yildiz(k.s, 0, y + r * .2, r * .5, k.C, 5, edge=k.ke)
def g_top(k, y, r=40):
    for dy, a in ((-2.9, 0), (-.9, 0), (2.7, 180)): k.s.turret(0, y + dy * r, r * .72, k.B, 2 + (k.i > 2), 46, a, k.L, 6)
    k.s.bridge(0, y + r * .9, r * 1.9, r * 1.7, k.C, koyu(k.D, .2), k.L)
def g_simsek(k, y, r=40):
    bulut(k.s, 0, y - r * .2, r * 1.4, acik(k.B, .7)); k.p([(r * .2, y - r * .7), (-r * .7, y + r * .35), (-r * .1, y + r * .3), (-r * .4, y + r * 1.4), (r * .75, y + r * .05), (r * .12, y + r * .1), (r * .6, y - r * .7)], k.C, b=8, sh=8, o=2.8, edge=k.ke, spec=1.4); k.s.glow([(r * .3, y - r * .5), (-r * .3, y + r * .2), (r * .2, y + r * .2), (-r * .2, y + r)], k.L, 2.6)
def g_hilal(k, y, r=40):  # üst üste zırh yayları
    for j in range(5): v = y - r * 1.7 + j * r * .82; z = r * (1.5 - .12 * abs(j - 2)); k.p(spline([(-z, v + r * .5), (-z * .5, v - r * .1), (0, v - r * .34), (z * .5, v - r * .1), (z, v + r * .5)], 6) + spline([(z, v + r * .5), (0, v + r * .3), (-z, v + r * .5)], 6)[1:-1], k.B if j % 2 else k.C, b=10, sh=9, o=2.7)
    k.p(ell(0, y, r * .5), k.D, b=12, sh=6, o=2.6, spec=1.8)


# ---------- pruva ----------
def p_uc(k): t = k.st[0][0]; k.p([(-24, t + 92), (0, t - 6), (24, t + 92), (0, t + 74)], k.C, b=11, sh=10, o=3, edge=k.ke, spec=1.5); k.p(ell(0, t + 58, 7), k.D, b=6, sh=0, o=1.4, spec=1.7)
def p_yaba(k): t = k.st[0][0] + 20; k.b(kol([(4, t + 96), (38, t + 74), (38, t + 6)], 15, 7), k.C, b=7, sh=9, o=2.7, edge=k.ke); k.b([(26, t + 24), (38, t - 14), (50, t + 24)], k.C, b=5, sh=5, o=2.3, edge=k.ke); k.p([(-12, t + 100), (0, t - 16), (12, t + 100)], k.C, b=7, sh=8, o=2.7, edge=k.ke)
def p_kristal(k): t = k.st[0][0] + 50; k.s.bshard(24, t + 22, 24, 84, 20, acik(k.D, .2), edge=k.e); k.s.shard(0, t, 36, 118, 0, k.D, edge=k.e)
def p_boynuz(k): t = k.st[0][0] + 60; k.b(kol([(12, t + 52), (66, t + 40), (80, t - 14), (52, t - 54)], 26, 4), k.C, b=10, sh=10, o=2.8, edge=k.ke); k.p(ell(0, t + 26, 20, 24), k.B, b=14, sh=8, o=2.8); goz(k.s, 12, t + 20, 8, k.L, 20)
def p_kus(k):
    t = k.st[0][0] + 54; k.p(ell(0, t + 26, 38, 44), k.B, b=26, sh=12, o=3.2); k.p([(-15, t + 4), (0, t - 48), (15, t + 4), (0, t + 14)], k.C, b=9, sh=8, o=2.8, edge=k.ke); gz(k.s, 21, t + 18, 10, k.D, k.e)
    for a in (-24, 0, 24): k.p(rot([(-8, t + 40), (0, t + 92), (8, t + 40)], a, 0, t + 30), k.D, b=5, sh=5, o=2.1)
def p_inci(k): t = k.st[0][0] + 48; k.b(kol([(6, t + 46), (40, t + 26), (32, t - 24)], 18, 6), k.C, b=8, sh=9, o=2.7, edge=k.ke); k.p(ell(0, t, 22), acik(k.D, .3), b=19, sh=8, o=2.6, spec=1.8); k.s.orb(0, t, 14, k.L, 0, .6)
def p_tac(k): t = k.st[0][0] + 70; k.p([(-48, t + 40), (-58, t - 18), (-30, t + 8), (0, t - 48), (30, t + 8), (58, t - 18), (48, t + 40)], k.C, b=11, sh=12, o=3, edge=k.ke, spec=1.4); [k.p(ell(x, t + y, 7), k.D, b=6, sh=2, o=1.6, spec=1.8) for x, y in ((-58, -18), (0, -48), (58, -18), (0, 18), (-24, 24), (24, 24))]
def p_matkap(k): t = k.st[0][0] + 10; [k.p([(-w, t + y), (w, t + y - 8), (w * .8, t + y + 22), (-w * .8, t + y + 26)], k.C if j % 2 else acik(k.C, .3), b=7, sh=5, o=2.4, edge=k.ke, spec=1.4) for j, (y, w) in enumerate(((94, 34), (70, 27), (46, 20), (22, 13), (2, 7)))]


# ---------- kıç ve süsler ----------
def motor(k): mot(k.s, (0, 34) if k.w(728) > 34 else (0,), 27 + 3 * k.guc, k.C, k.L, 748, 44)
def k_yelpaze(k):
    for a in (62, 40, 18): q, d = yaprak_(0, 640, 146, 42, 90 - a); k.b(q, k.B if a != 40 else k.D, b=11, sh=9, o=2.8); k.s.bglow(d, k.L, 1.4, .6)
def k_kuyruk(k): k.b([(20, 600), (92, 660), (118, 764), (64, 728), (20, 736)], k.B, b=12, sh=12, o=3.2); k.s.bglow([(28, 616), (82, 670), (108, 746)], k.L, 2.2)
def k_kristal(k): [k.s.bshard(x, y, 26, 100, a, k.D if a != 150 else k.B, edge=k.e) for x, y, a in ((78, 664, 128), (54, 706, 150), (24, 720, 168))]
def k_serit(k): [k.b(kol([(16 + 8 * j, 640), (70 + 16 * j, 680), (52 + 34 * j, 780 - 22 * j)], 22, 5), [k.B, k.D, k.C][j], b=8, sh=8, o=2.6) for j in range(3)]

def s_kivilcim(k): kivilcim(k.s, 16 + 4 * k.i, -188, 188, 20, 786, ['#ffffff', k.L, acik(k.L, .5)], 3)
def s_sarmasik(k):
    for m in (1, -1):
        q = spline([(m * k.w(y) * (.5 + .34 * (-1) ** j), y) for j, y in enumerate(range(int(k.st[1][0]) + 40, 700, 52))], 8); k.s.line(q, koyu(k.B, .2), 5, .95)
        for j in range(6, len(q), 9): x, y = q[j]; w, d = yaprak_(x, y, 25, 15, m * 40 + (90 if m < 0 else 0)); k.p(w, acik(k.B, .2), b=5, sh=3, o=1.6)
def s_simsek(k): [simsek(k.s, (k.w(k.c + d) * .8, k.c + d), (178, k.c + d + v), k.L, 2.4) for d, v in ((-140, -60), (20, 30), (170, 80))]
def s_yorunge(k): k.s.ring(0, k.c, 186, 58, k.L, 4, -14, 'front'); [k.s.orb(x, k.c + y, 11, k.L) for x, y in ((-172, 30), (120, 14))]
def s_taslar(k): [baklava(k.s, 0, y, 10, 15, k.D, edge=k.ke) for y in range(int(k.st[1][0]) + 60, 720, 44) if abs(y - k.c) > 86]
def s_lamba(k): [(k.b(ell(k.w(y) * .93, y, 9), k.C, b=5, sh=5, o=2, edge=k.ke), k.s.bglow(ell(k.w(y) * .93, y, 5), k.L, fill=True)) for y in range(int(k.st[1][0]) + 60, 700, 74)]
