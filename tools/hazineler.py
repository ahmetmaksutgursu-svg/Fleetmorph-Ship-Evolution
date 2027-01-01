"""Hazine çarklarının sonradan eklenen simgeleri. Kullanım: python hazineler.py CIKTI_KLASORU [simge ...]"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from simgeler import *

ALTIN = dict(edge=GD, spec=1)


# --- normal hazineler ---
def yelken(s):  # rüzgârla dolmuş yelken
    s.plate(rect(-86, K + 4, 22, 356, 8), '#a8622c', b=8, sh=8, o=4.4, edge='#3a1c08')
    s.plate([(-70, K - 148)] + spline([(-70, K - 148), (60, K - 120), (140, K - 20), (150, K + 92)], 12)[1:] + spline([(150, K + 92), (40, K + 74), (-70, K + 96)], 10)[1:], '#f6ead0', b=24, sh=10, o=5, edge='#5a4020', tex=gecis('#d9bd8a', K - 60, K + 130))
    for y0, y1, x in ((-70, -56, 92), (10, 24, 132)):
        s.line(spline([(-70, K + y0), (20, K + y0 - 2), (x, K + y1)], 10), '#b08a50', 6, .7, lit=.2)
    s.plate([(-76, K - 176), (-4, K - 158), (-76, K - 138)], '#e2483f', b=6, sh=4, o=3.6, edge='#4d0c0a')
    s.plate(rect(20, K + 120, 250, 22, 8), '#c98f4e', b=8, sh=7, o=4.4, edge='#3a1c08')
    s.dome(-86, K - 178, 15, G, 4, 3)


def kolye(s):  # mercan kolye
    s.line(ell(0, K - 46, 128, 124), '#8a5a10', 7, 1, closed=True, lit=0); s.glow(ell(0, K - 46, 128, 124), '#f6c445', 4, .5, closed=True)
    for i in range(20):
        q = math.radians(90 + i * 18)
        if i: s.dome(128 * math.cos(q), K - 46 + 124 * math.sin(q), 23 if i % 2 else 18, '#ff7a63' if i % 2 else '#fff3ea', 4, 5)
    s.plate(ell(0, K + 84, 28), G, b=8, sh=5, o=4, hole=ell(0, K + 84, 13), **ALTIN)
    s.plate(spline([(0, K + 98), (54, K + 122), (38, K + 168), (0, K + 192), (-38, K + 168), (-54, K + 122)], closed=True), '#ff5f4a', b=18, sh=8, o=5, edge='#5a0f08', spec=1.1)
    s.glow([(-26, K + 132), (-12, K + 122)], '#ffffff', 7, .8)


def halat(s):  # sarılı gemi halatı
    for i, r in enumerate((156, 112, 68)):
        s.plate(ell(0, K, r, r * .92), ('#d9ae6c', '#c99a55', '#d9ae6c')[i], b=20, sh=8 if not i else 3, o=4.6, edge='#4a2a0c', hole=ell(0, K, r - 42, (r - 42) * .92))
        n = int(r / 6.2)
        for k in range(n):
            a = 360 * k / n; c, q = math.radians(a), math.radians(a + 13)
            s.line([((r - 38) * math.cos(c), K + (r - 38) * .92 * math.sin(c)), ((r - 5) * math.cos(q), K + (r - 5) * .92 * math.sin(q))], '#6b4216', 5, .75, lit=.25)
    s.plate(spline([(120, K + 76), (168, K + 120), (150, K + 176), (118, K + 168), (128, K + 130), (92, K + 104)], closed=True), '#d9ae6c', b=13, sh=7, o=4.6, edge='#4a2a0c')
    s.plate(rot(rect(138, K + 150, 50, 20, 6), 12, 138, K + 150), '#e2483f', b=6, sh=3, o=3.6, edge='#4d0c0a')


def ag(s):  # balık ağı
    s.plate(rot(rect(104, K + 104, 26, 190, 9), -45, 104, K + 104), '#a8622c', b=9, sh=8, o=4.6, edge='#3a1c08')
    s.plate(ell(-32, K - 32, 146), '#123a5c', b=8, sh=8, o=3, edge='#0a1a2c')
    s.plate(rot(spline([(-118, K - 36), (-70, K - 76), (-6, K - 66), (34, K - 34), (74, K - 68), (66, K - 30), (74, K + 10), (34, K - 22), (-6, K + 6), (-70, K + 10)], closed=True), 24, -32, K - 32), '#ffa63a', b=16, sh=5, o=4.4, edge='#6a2c04', spec=.9)
    s.dome(-92, K - 78, 9, '#10151f', 2, 0)
    for k in range(-4, 5):
        v = k * 32; L = math.sqrt(max(0, 138 ** 2 - v * v))
        for a in (45, -45): s.line(rot([(-32 + v, K - 32 - L), (-32 + v, K - 32 + L)], a, -32, K - 32), '#f4ead2', 5.5, .92, lit=0)
    s.plate(ell(-32, K - 32, 158), G, b=12, sh=7, o=5, hole=ell(-32, K - 32, 132), **ALTIN)


def can(s):  # gemi çanı
    s.plate(ell(0, K - 156, 32), G, b=8, sh=6, o=4.4, hole=ell(0, K - 156, 15), **ALTIN)
    s.dome(0, K + 142, 32, '#a8690d', 5, 6)
    p = spline([(0, K - 132), (56, K - 116), (84, K - 50), (94, K + 30), (142, K + 102)], 12)
    s.plate(p + mir(p)[::-1], G, b=36, sh=10, o=5, tex=gecis('#d99a1f', K - 60, K + 110), **ALTIN)
    s.plate(rect(0, K + 104, 304, 34, 14), '#ffdb78', b=13, sh=7, o=5, **ALTIN)
    s.line(spline([(-88, K + 20), (0, K + 34), (88, K + 20)], 10), '#8a5a10', 7, .8, lit=.3)
    s.glow(spline([(-52, K - 84), (-66, K - 36), (-70, K + 4)], 10), '#ffffff', 10, .75)


def gulle(s):  # üst üste üç gülle
    s.plate([(-164, K + 126), (164, K + 126), (146, K + 168), (-146, K + 168)], '#a8622c', b=10, sh=9, o=4.8, edge='#3a1c08')
    for x, y in ((-76, 62), (76, 62), (0, -66)):
        s.plate(ell(x, K + y, 78), '#3a465a', b=60, sh=8, o=5, edge='#070b12', spec=1.2)
        s.glow(ell(x - 28, K + y - 30, 13, 9), '#dfeaff', 6, .75, fill=True)


def sapka(s):  # tüylü kaptan şapkası
    s.plate(spline([(30, K - 52), (74, K - 152), (150, K - 184), (180, K - 128), (142, K - 62), (84, K - 20)], closed=True), '#ff6a4a', b=18, sh=8, o=4.8, edge='#5a1408')
    s.line(spline([(50, K - 40), (100, K - 108), (160, K - 160)], 10), '#ffd0b8', 6, .8, lit=0)
    s.plate(spline([(-104, K + 40), (-96, K - 66), (-40, K - 118), (40, K - 112), (92, K - 58), (104, K + 40)]), '#2c5aa8', b=26, sh=9, o=5, edge='#0a1c3c', tex=gecis('#17376e', K - 70, K + 60))
    s.plate(spline([(-186, K + 10), (-110, K + 52), (0, K + 66), (110, K + 52), (186, K + 10), (168, K + 92), (84, K + 134), (0, K + 142), (-84, K + 134), (-168, K + 92)], closed=True), '#21498c', b=18, sh=10, o=5, edge='#0a1c3c', spec=.7)
    s.line(spline([(-166, K + 62), (-84, K + 112), (0, K + 122), (84, K + 112), (166, K + 62)], 12), G, 10, 1, lit=.3)
    s.plate(yildiz(0, K + 22, 42), G, b=9, sh=5, o=4, **ALTIN)


def denizyildizi(s):
    p = []
    for i in range(5):
        a = -90 + i * 72
        for d, r in ((-36, 74), (-9, 164), (0, 182), (9, 164)): p.append((r * math.cos(math.radians(a + d)), K + 12 + r * math.sin(math.radians(a + d))))
    s.plate(spline(p, 8, closed=True), '#ff8a3a', b=34, sh=10, o=5.4, edge='#6a2204', spec=.9, tex=gecis('#f2582a', K - 90, K + 170))
    for i in range(5):
        a = math.radians(-90 + i * 72)
        for r, z in ((46, 11), (80, 9), (112, 7), (138, 5)): s.dome(r * math.cos(a), K + 12 + r * math.sin(a), z, '#ffe2b0', 1.8, 2)
    s.dome(0, K + 12, 15, '#ffe2b0', 2.4, 3)


def terazi(s):  # tüccar terazisi
    s.plate(rect(0, K + 10, 22, 270, 7), G, b=8, sh=7, o=4.6, **ALTIN)
    s.plate([(-84, K + 146), (84, K + 146), (104, K + 180), (-104, K + 180)], G, b=10, sh=8, o=4.8, **ALTIN)
    s.plate(rot(rect(0, K - 112, 304, 24, 10), -6, 0, K - 112), G, b=9, sh=7, o=4.6, **ALTIN)
    s.dome(0, K - 132, 30, '#e2332d', 5, 6)
    for d, y in ((-1, -94), (1, -126)):
        x = d * 134
        for e in (-50, 50): s.line([(x, K + y), (x + e, K + y + 128)], '#8a5a10', 7, 1, lit=.3); s.glow([(x, K + y), (x + e, K + y + 128)], '#f6c445', 3, .55)
    for d, y in ((-1, -94), (1, -126)):
        x = d * 134
        s.plate(spline([(x - 64, K + y + 126), (x - 42, K + y + 164), (x, K + y + 180), (x + 42, K + y + 164), (x + 64, K + y + 126)], 10), '#ffdb78', b=13, sh=7, o=4.8, **ALTIN)


def kabuk(s):  # deniz kabuğu: yelpaze
    p = spline([(-30, K + 118), (-110, K + 46), (-170, K - 44), (-132, K - 112), (-72, K - 148), (0, K - 164), (72, K - 148), (132, K - 112), (170, K - 44), (110, K + 46), (30, K + 118)], 10)
    s.plate(p, '#ffc2a6', b=24, sh=10, o=5.2, edge='#6a2a1c', spec=.9, tex=gecis('#f2785e', K - 150, K + 110))
    for x, y in ((-136, -52), (-88, -104), (-32, -132), (32, -132), (88, -104), (136, -52)):
        s.line([(x * .14, K + 100), (x, K + y)], '#b34a36', 8, .7, lit=.35)
    s.plate(spline([(-66, K + 104), (0, K + 90), (66, K + 104), (44, K + 158), (0, K + 168), (-44, K + 158)], closed=True), '#ffdcc8', b=14, sh=7, o=5, edge='#6a2a1c', spec=.9)


def kurek(s):  # çapraz iki kürek
    for a, c in ((38, '#c98f4e'), (-38, '#b8743a')):
        r = lambda p: rot(p, a, 0, K)
        s.plate(r(rect(0, K + 46, 24, 268, 9)), c, b=10, sh=8, o=4.6, edge='#3a1c08')
        s.plate(r(spline([(-16, K - 74), (-42, K - 112), (-40, K - 182), (0, K - 202), (40, K - 182), (42, K - 112), (16, K - 74)], closed=True)), '#35a7d8', b=14, sh=7, o=4.8, edge='#06304a')
        s.plate(r(rect(0, K - 150, 76, 20, 4)), '#f4f8fc', b=4, sh=0, o=2.6, edge='#06304a')
        s.plate(r(rect(0, K + 178, 54, 22, 9)), G, b=8, sh=5, o=4, **ALTIN)


# --- elit hazineler ---
def tac(s):  # okyanus tacı
    s.plate([(-138, K + 66), (-172, K - 78), (-84, K - 4), (0, K - 138), (84, K - 4), (172, K - 78), (138, K + 66)], G, b=17, sh=10, o=5.2, **ALTIN)
    s.plate(rect(0, K + 92, 296, 64, 14), '#ffdb78', b=14, sh=9, o=5.2, **ALTIN)
    for x, y, c in ((-172, -90, '#35d6ff'), (0, -152, '#35d6ff'), (172, -90, '#35d6ff')): s.dome(x, K + y, 24, c, 4.6, 5)
    for x, c in ((-92, '#ff5a8a'), (0, '#35d6ff'), (92, '#ff5a8a')): s.plate(ngon(x, K + 92, 24, 8), c, b=11, sh=3, o=3.6, edge='#3a1408', spec=1.3)
    s.shard(0, K + 8, 46, 84, 0, '#2fb8ff', edge='#06344a', o=3.4)
    s.glow([(-120, K - 14), (-112, K + 30)], '#ffffff', 8, .7)


def aytasi(s):  # hilal yuvada ay taşı
    a = spline([(70, K - 166), (-54, K - 158), (-150, K - 66), (-150, K + 62), (-54, K + 158), (70, K + 166), (-10, K + 106), (-58, K + 12), (-40, K - 90)], closed=True)
    s.plate(a, '#dfe8f5', b=22, sh=10, o=5.2, edge='#26324a', spec=1.2, tex=gecis('#9fb2d6', K - 120, K + 160))
    s.orb(62, K, 108, '#8fd0ff', k=.55)
    s.plate(ell(62, K, 78), '#c6ecff', b=46, sh=8, o=5, edge='#1a4a7a', spec=1.3, tex=gecis('#8a8cf0', K - 70, K + 80))
    s.glow(ell(38, K - 28, 15, 11), '#ffffff', 8, .9, fill=True)
    for x, y, r in ((138, -128, 24), (164, 104, 17), (110, 150, 12)): s.plate(yildiz(x, K + y, r, .32, 4), '#fff6c8', b=4, sh=3, o=2.6, edge='#7a5a10', spec=1)


def sise(s):  # şişedeki fırtına
    s.plate(rect(0, K - 164, 66, 46, 10), '#b8743a', b=10, sh=7, o=4.8, edge='#3a1c08')
    p = spline([(36, K - 142), (40, K - 92), (104, K - 30), (136, K + 54), (104, K + 146), (0, K + 176)], 12)
    s.plate(p + mir(p)[::-1], '#274a86', b=30, sh=10, o=5.4, edge='#0a1a38', spec=1.1, tex=gecis('#101f4a', K - 60, K + 150))
    s.plate(rect(0, K - 130, 96, 24, 9), G, b=8, sh=5, o=4.4, **ALTIN)
    for x, y, r in ((-52, -8, 34), (-8, -26, 42), (44, -6, 36)): s.plate(ell(x, K + y, r), '#b9c9e6', b=20, sh=0, o=0, spec=.5)
    s.plate(rect(0, K + 12, 158, 34, 16), '#a5b8da', b=12, sh=0, o=0, spec=.3)
    s.plate([(18, K + 22), (-44, K + 86), (-8, K + 86), (-28, K + 148), (44, K + 70), (8, K + 70), (34, K + 22)], '#ffd23a', b=7, sh=4, o=3.6, edge='#6a3a04', spec=1)
    s.glow(spline([(-98, K - 2), (-116, K + 54), (-98, K + 108)], 10), '#ffffff', 9, .7)


def yuzuk(s):  # tüccar kralın yüzüğü
    s.plate(ell(0, K + 62, 124), G, b=15, sh=10, o=5.4, hole=ell(0, K + 62, 86), **ALTIN)
    s.plate([(-76, K - 40), (76, K - 40), (50, K - 4), (-50, K - 4)], '#ffdb78', b=9, sh=6, o=4.6, **ALTIN)
    T = [(-58, K - 172), (58, K - 172), (104, K - 118), (0, K - 24), (-104, K - 118)]
    s.plate(T, '#2fc46a', b=9, sh=8, o=5, edge='#04401c', spec=1.2)
    for q, c in (([(-58, K - 172), (-104, K - 118), (-40, K - 118)], '#b6ffd0'), ([(-58, K - 172), (-40, K - 118), (40, K - 118), (58, K - 172)], '#7af2a6'), ([(58, K - 172), (40, K - 118), (104, K - 118)], '#36b968'), ([(-104, K - 118), (-40, K - 118), (0, K - 24)], '#52dc88'), ([(40, K - 118), (104, K - 118), (0, K - 24)], '#128a44')):
        s.plate(q, c, b=3, sh=0, o=1.2, edge='#d6ffe4', alpha=.95)
    for d in (-1, 1): s.plate([(d * 40, K - 2), (d * 110, K - 104), (d * 118, K - 78), (d * 64, K + 2)], G, b=6, sh=4, o=3.6, **ALTIN)


def duduk(s):  # altın porsun düdüğü
    r = lambda p: rot(p, -18, 0, K)
    s.line(r(spline([(-96, K + 46), (-140, K + 130), (-40, K + 170), (70, K + 140)], 12)), '#e2332d', 14, 1, lit=.3)
    s.plate(r([(-176, K - 30), (70, K - 52), (70, K - 4), (-176, K - 2)]), G, b=14, sh=9, o=5, **ALTIN)
    s.plate(r(ell(104, K - 8, 74)), G, b=42, sh=10, o=5.2, **ALTIN)
    s.plate(r([(58, K - 88), (108, K - 96), (100, K - 54), (64, K - 52)]), '#3a1f06', b=4, sh=0, o=3.4, edge=GD)
    s.plate(r([(-120, K - 4), (10, K - 6), (-20, K + 48), (-96, K + 42)]), '#ffdb78', b=10, sh=6, o=4.6, **ALTIN)
    s.plate(r(rect(-164, K - 16, 30, 52, 9)), '#ffdb78', b=8, sh=5, o=4.4, **ALTIN)
    s.glow(r([(76, K - 30), (88, K - 46)]), '#ffffff', 9, .8)
    for q in (30, 62): s.glow(rot(ell(118, K - 128, q, a0=-70, a1=10, n=16), -10, 118, K - 128), '#8ff0ff', 8, .8)


def karatop(s):  # tekerlekli kara top
    r = lambda p: rot(p, -24, -20, K + 10)
    s.plate(r([(-136, K - 52), (40, K - 44), (150, K - 40), (150, K + 36), (40, K + 44), (-136, K + 56)]), '#39455a', b=34, sh=10, o=5.4, edge='#070b12', spec=1.2)
    for x, h in ((-96, 120), (20, 104), (146, 104)): s.plate(r(rect(x, K, 30, h, 9)), G, b=10, sh=6, o=4.6, **ALTIN)
    s.dome(*r([(-164, K + 2)])[0], 25, G, 4.6, 5)
    s.plate(r(ell(164, K - 2, 13, 34)), '#05070b', b=4, sh=0, o=2)
    s.plate([(-150, K + 70), (70, K + 70), (104, K + 130), (-170, K + 130)], '#a3302a', b=12, sh=9, o=5, edge='#3a0806')
    for x in (-98, 42):
        s.plate(ell(x, K + 130, 52), '#a8622c', b=11, sh=7, o=5, edge='#3a1c08')
        for a in range(0, 180, 45): s.line(rot([(x - 40, K + 130), (x + 40, K + 130)], a, x, K + 130), '#4a240a', 7, .8, lit=.2)
        s.dome(x, K + 130, 15, G, 4, 3)


def nisan(s):  # amiral nişanı
    for d in (-1, 1): s.plate([(d * 6, K - 176), (d * 78, K - 176), (d * 54, K - 20), (d * 6, K - 50)], '#2458b8' if d < 0 else '#1b4796', b=9, sh=6, o=4.8, edge='#071c44')
    for d in (-1, 1): s.plate([(d * 28, K - 176), (d * 46, K - 176), (d * 34, K - 34), (d * 20, K - 40)], '#ffffff', b=3, sh=0, o=0)
    s.plate(yildiz(0, K + 62, 142, .58, 8), '#eaf1fa', b=12, sh=9, o=5, edge='#26324a', spec=1.1)
    s.plate(yildiz(0, K + 62, 120, .5, 4, -45), G, b=12, sh=5, o=4.4, **ALTIN)
    s.plate(ell(0, K + 62, 56), '#c9203a', b=13, sh=5, o=4.6, edge=GD, spec=1)
    capa(s, 0, K + 64, .58, sh=3)


def kilic(s):  # kaptan kılıcı
    r = lambda p: rot(p, 38, 0, K)
    s.plate(r(spline([(-22, K + 66), (-30, K - 30), (-16, K - 120), (34, K - 196), (40, K - 120), (26, K - 30), (24, K + 66)], closed=True)), '#dfe9f5', b=13, sh=10, o=5.2, edge='#26324a', spec=1.3)
    s.line(r(spline([(0, K + 54), (-4, K - 40), (18, K - 148)], 10)), '#7f93ad', 7, .8, lit=.4)
    s.plate(r(spline([(-76, K + 58), (-40, K + 74), (0, K + 66), (40, K + 74), (84, K + 58), (96, K + 110), (70, K + 176), (30, K + 186), (54, K + 140), (56, K + 98), (0, K + 92), (-56, K + 100), (-88, K + 84)], closed=True)), G, b=10, sh=8, o=5, **ALTIN)
    s.plate(r(rect(0, K + 128, 30, 86, 9)), '#a3302a', b=9, sh=5, o=4.6, edge='#3a0806')
    s.dome(*r([(0, K + 182)])[0], 21, G, 4.6, 4)
    s.dome(*r([(0, K + 78)])[0], 15, '#35d6ff', 4, 3)


def hayaletbayrak(s):  # hayalet korsan bayrağı
    s.plate(rect(-132, K + 6, 24, 356, 9), '#6a7c94', b=9, sh=8, o=4.8, edge='#141c2a')
    s.dome(-132, K - 176, 20, '#5dffc0', 4.6, 4)
    p = spline([(-120, K - 148), (-40, K - 166), (50, K - 130), (168, K - 152)], 10) + spline([(150, K - 84), (172, K - 20), (140, K + 30), (164, K + 84)], 8) + spline([(70, K + 64), (20, K + 104), (-50, K + 72), (-120, K + 92)], 8)
    s.plate(p, '#1f6a66', b=18, sh=10, o=5.2, edge='#04201f', spec=.7, tex=gecis('#0c3a40', K - 130, K + 90))
    s.orb(22, K - 32, 92, '#5dffc0', k=.4)
    kurukafa(s, 22, K - 40, 1.5)
    for d in (-1, 1): s.orb(22 + d * 19.5, K - 34, 15, '#5dffc0')


def anka(s):  # anka tüyü: alevden, uçları ayrık, gözlü bir kuş tüyü
    r = lambda p: rot(p, 32, 0, K)
    def tuy(z, e):  # dik duran tüy: geniş yuvarlak tepe, aşağı taranmış üç ayrık uç
        y = [(0, -190), (52, -168), (84, -112), (88, -46), (74, 2), (96, 12), (70, 58), (58, 56), (72, 82), (44, 112), (34, 104), (38, 128), (0, 150)]
        p = [(x * z, K + (q + 40) * z - 40) for x, q in y]
        return r(p + mir(p)[::-1])
    s.plate(tuy(1, 0), '#ee3326', b=18, sh=10, o=5.2, edge='#5a1004', spec=.9, tex=gecis('#ff8a1e', K - 150, K + 150))
    s.plate(tuy(.7, 0), '#ffb02e', b=12, sh=0, o=2.8, edge='#b33a0a', spec=.8, tex=gecis('#ffe27a', K - 120, K + 90))
    s.line(r([(0, K + 196), (0, K - 30)]), '#fff6dc', 11, 1, lit=.3)
    s.plate(r(rect(0, K + 172, 15, 56, 5)), '#fff0c0', b=5, sh=6, o=3.6, edge='#8f2c06')
    s.plate(r(ell(0, K - 84, 38, 44)), '#1f9ad8', b=10, sh=4, o=4, edge='#06304a', spec=1)
    s.plate(r(ell(0, K - 80, 19, 23)), '#0c2250', b=6, sh=0, o=2.6, edge='#8ff0ff', spec=1.2)
    for x, y in ((-140, -96), (150, 60), (-128, 20)): s.plate(yildiz(x, K + y, 24, .3, 4), '#ffd23a', b=3, sh=3, o=2.6, edge='#8f2c06', spec=1)


def defter(s):  # kaptanın seyir defteri
    s.plate(rect(10, K + 12, 264, 324, 12), '#f1dcae', b=8, sh=10, o=5, edge='#5a3a18')
    for y in (150, 160): s.line([(-106, K + y), (136, K + y)], '#b08a50', 4, .8, lit=0)
    s.plate(rect(-4, K - 8, 264, 320, 16), '#7a2f8f', b=16, sh=6, o=5.2, edge='#240830', spec=.8, tex=gecis('#4a1560', K - 100, K + 150))
    s.plate(rect(-114, K - 8, 42, 320, 12), '#5a1c70', b=10, sh=0, o=4, edge='#240830')
    for x, y, a in ((104, -144, 0), (104, 128, 90)): s.plate(rot([(x - 42, K + y - 24), (x + 24, K + y - 24), (x + 24, K + y + 42)], a, x, K + y), G, b=7, sh=4, o=4, **ALTIN)
    s.plate(ell(16, K - 10, 68), G, b=11, sh=6, o=4.8, **ALTIN)
    s.plate(ell(16, K - 10, 48), NV, b=7, sh=0, o=3.4, edge=GD)
    for a in (0, 90): s.plate(rot([(16, K - 52), (26, K - 10), (16, K + 32), (6, K - 10)], a, 16, K - 10), '#fff0bd', b=4, sh=0, o=2, edge=GD, spec=1)
    s.plate([(60, K + 130), (92, K + 130), (92, K + 194), (76, K + 178), (60, K + 194)], '#e2332d', b=5, sh=5, o=4, edge='#4d0c0a')


def pervane(s):  # altın pervane
    for a in (0, 120, 240):
        s.plate(rot(spline([(-22, K - 30), (-74, K - 92), (-62, K - 170), (6, K - 190), (62, K - 142), (54, K - 70), (22, K - 28)], closed=True), a, 0, K), G, b=24, sh=10, o=5.4, tex=gecis('#d99a1f', K - 190, K + 190), **ALTIN)
        s.glow(rot(spline([(-44, K - 96), (-34, K - 144), (2, K - 166)], 8), a, 0, K), '#ffffff', 7, .55)
    s.plate(ell(0, K, 54), '#ffdb78', b=14, sh=8, o=5.2, **ALTIN)
    s.plate(ngon(0, K, 32, 6), '#35d6ff', b=12, sh=4, o=4.2, edge='#06344a', spec=1.3)


def elithazine(s):  # elit hazine çarkı: kızıl ve altın sandık, tacı ve elmas ışığıyla mor sandıktan ayrılır
    for a in range(-78, 79, 13):
        s.glow([(0, K - 6), (196 * math.sin(math.radians(a)), K - 6 - 196 * math.cos(math.radians(a)))], '#ffe36a' if (a // 13) % 2 else '#ff5a5a', 13, .7)
    s.plate([(-132, K - 24), (-120, K - 96), (-84, K - 122), (84, K - 122), (120, K - 96), (132, K - 24)], '#b01020', b=15, sh=8, o=5, edge='#3a0208')
    s.plate([(-106, K - 30), (-96, K - 86), (-70, K - 102), (70, K - 102), (96, K - 86), (106, K - 30)], '#4a0410', b=8, sh=0, o=3, edge='#3a0208')
    for d in (-1, 1): s.plate([(d * 92, K - 118), (d * 116, K - 98), (d * 130, K - 24), (d * 102, K - 24)], G, b=6, sh=4, o=3.4, **ALTIN)
    s.plate(ell(0, K - 6, 118, 42), '#ffcf4a', b=18, sh=0, o=3, **ALTIN)
    s.plate([(-88, K - 30), (-108, K - 138), (-52, K - 90), (0, K - 182), (52, K - 90), (108, K - 138), (88, K - 30)], '#ffe06a', b=14, sh=9, o=5.2, edge=GD, spec=1.4)
    for x, y in ((-108, -144), (0, -186), (108, -144)): s.dome(x, K + y, 16, '#ff4a6a', 4, 4)
    s.plate(ngon(0, K - 66, 24, 8), '#35d6ff', b=11, sh=3, o=3.6, edge='#06344a', spec=1.4)
    s.plate([(-146, K + 4), (146, K + 4), (130, K + 144), (-130, K + 144)], '#e0202e', b=17, sh=10, o=5, edge='#3a0208', tex=gecis('#a80c1c', K + 20, K + 150))
    for d in (-1, 1): s.plate([(d * 92, K + 4), (d * 124, K + 4), (d * 112, K + 144), (d * 82, K + 144)], G, b=7, sh=5, o=3.4, **ALTIN)
    s.plate(rect(0, K + 14, 312, 34, 9), G, b=9, sh=6, o=4.4, **ALTIN)
    s.plate(ell(0, K + 72, 46), G, b=11, sh=8, o=4.4, **ALTIN)
    T = [(-16, K + 48), (16, K + 48), (32, K + 66), (0, K + 102), (-32, K + 66)]
    s.plate(T, '#5ce1ff', b=7, sh=0, o=3, edge='#06344a', spec=1.4)


YENI = dict(yelken=yelken, kolye=kolye, halat=halat, ag=ag, can=can, gulle=gulle, sapka=sapka, denizyildizi=denizyildizi, terazi=terazi, kabuk=kabuk, kurek=kurek,
            tac=tac, aytasi=aytasi, sise=sise, yuzuk=yuzuk, duduk=duduk, karatop=karatop, nisan=nisan, kilic=kilic, hayaletbayrak=hayaletbayrak, anka=anka, defter=defter, pervane=pervane, elithazine=elithazine)


def ciz_yeni(a):
    ad, out = a
    from PIL import Image
    cv2.setNumThreads(1)
    s = Gemi(7, '#0a1526')
    YENI[ad](s)
    im = s.bitir(.8, 400, 800)[200:600]
    Image.fromarray(im, 'RGBA').resize((160, 160), Image.LANCZOS).save(os.path.join(out, ad + '.webp'), quality=92, method=6)
    return ad


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    with ProcessPoolExecutor(min(8, os.cpu_count() or 4)) as ex:
        print(*ex.map(ciz_yeni, [(k, sys.argv[1]) for k in (sys.argv[2:] or YENI)]))
