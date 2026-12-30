"""Quiet music for 'everything you draw comes to life, and I can't draw'. The words lead; the music only colours the scenes.
One small original tune in C: the good artists get it on ukulele, xylophone and whistle; every drawing of Huss gets the same
tune on a toy piano that is out of tune, with a tuba that is late. The dragon has a heavy brass figure, lunch is a
restaurant waltz, the last pencil a music box, the stand-off a drone with a heartbeat, the love story a harp and strings.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, tuba, xylo, mix2
from score_doomsday import aah, mbox, tick
from score_liar import harp

DUCK = {'ate': -3.0, 'pizza': -1.5, 'scary': -1.0, 'look1': -1.5}
SONGS = {}
_c = {}


def K(key, fn):
    if key not in _c: _c[key] = fn()
    return _c[key]


def pz(nm, d=0.24): return K(('pz', nm, d), lambda: pluck(nf(nm), d, 1.0, damp=0.985, bright=0.55, seed=int(nf(nm)) % 91))
def fin(s, dec, mix, rms=0.10): return norm(reverb(s.out().mean(axis=0), dec, mix), rms)


TUNE = [(0, 'E5', .5), (.5, 'G5', .5), (1, 'C6', .9), (2, 'B5', .5), (2.5, 'G5', .5), (3, 'A5', .9), (4, 'C5', .5), (4.5, 'E5', .5), (5, 'A5', .9), (6, 'G5', .5), (6.5, 'E5', .5), (7, 'D5', .9),
        (8, 'F5', .5), (8.5, 'A5', .5), (9, 'C6', .9), (10, 'D6', .5), (10.5, 'C6', .5), (11, 'A5', .9), (12, 'G5', .5), (12.5, 'B5', .5), (13, 'D6', .9), (14, 'E6', .5), (14.5, 'D6', .5), (15, 'B5', .9)]
CH = [('C3', 'G2', ('C4', 'E4', 'G4')), ('A2', 'E2', ('C4', 'E4', 'A4')), ('F2', 'C3', ('C4', 'F4', 'A4')), ('G2', 'D3', ('B3', 'D4', 'G4'))]


def doodle(dur, lead=True):
    """the town: everybody can draw"""
    s = Seq(132, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        a, b, ch = CH[(q // 4) % 4]; nm = a if q % 2 == 0 else b
        s.at(q, K(('db', nm), lambda: bassp(nf(nm), 0.32, 1.0)), 0.50); s.at(q + .5, K(('du', a), lambda: uke(ch, 0.26, 1.0)), 0.34, -0.2)
        s.at(q, K('dt', lambda: tick(True, 1.0)), 0.07, 0.3); s.at(q + .5, K('ds', lambda: shaker(0.7)), 0.10, 0.25)
        if q % 2: s.at(q, K('dr', lambda: rimc()), 0.12, 0.1)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE:
            s.at(bar + bt, K(('dx', nm), lambda: xylo(nf(nm), 0.24, 1.0)), 0.26, 0.15)
            if lead: s.at(bar + bt, K(('dw', nm, ln), lambda: whistle(nf(nm), ln * s.spb * .92, 0.8)), 0.13, -0.1)
    return fin(s, 0.9, 0.14)


def rimc(): return bp(noise(0.06, 'white', seed=9), 1200, 5200) * np.exp(-T(0.06)[:int(0.06 * SR)] / 0.012)


def flat(dur):
    """the same tune, but Huss drew it: a toy piano with bent notes, a late tuba"""
    s = Seq(112, dur); nb = int(dur / s.spb) + 2; r = np.random.default_rng(5)
    for q in range(nb):
        a, b, ch = CH[(q // 4) % 4]; nm = a if q % 2 == 0 else b; f = nf(nm) * 2 ** ((-30 if q % 3 == 1 else 12) / 1200)
        s.at(q + (0.0, 0.10, 0.0, 0.16)[q % 4], K(('ft', nm, q % 3 == 1), lambda: tuba(f, 0.22, 1.0)), 0.44); s.at(q + .5, K(('fu', a, q % 2), lambda: uke([ch[0], ch[1] if q % 2 else ch[2]], 0.18, 1.0)), 0.20, -0.2)
    for bar in range(0, nb, 16):
        for i, (bt, nm, ln) in enumerate(TUNE):
            if i % 7 == 5: continue
            f = nf(nm) * 2 ** (((-38, 0, 26, 0, -100, 14)[i % 6]) / 1200); s.at(bar + bt + float(r.uniform(-.03, .07)), K(('fp', i % 24), lambda: toy(f)), 0.42, 0.12)
    return fin(s, 0.6, 0.10)


def toy(f, d=0.5):
    t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12) + 0.5 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.05) + 0.25 * np.sin(2 * np.pi * f * 5.43 * t) * np.exp(-t / 0.02)) * np.minimum(1, t / 0.002)


def sweet(dur):
    s = Seq(84, dur)
    for i, ns in enumerate((('C4', 'E4', 'G4', 'C5', 'E5', 'G5'), ('F3', 'C4', 'F4', 'A4', 'C5', 'F5'), ('G3', 'D4', 'G4', 'B4', 'D5', 'G5'))):
        for j, n in enumerate(ns): s.at(i * 2 + j * .25, K(('sh', n), lambda: harp(nf(n), 0.9, 1.0)), 0.34, -0.3 + j * .1)
    for bt, nm, ln in ((0.5, 'E5', 1.2), (2, 'A5', 1.0), (3, 'G5', 1.0), (4, 'D5', 1.8)): s.at(bt, K(('sv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 0.8)), 0.18, 0.2)
    return fin(s, 1.4, 0.24, 0.085)


def chase(dur):
    s = Seq(176, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        nm = ('G2', 'D2')[q % 2]; s.at(q, K(('ct', nm), lambda: tuba(nf(nm), 0.16, 1.0)), 0.5); s.at(q + .5, K('cu', lambda: uke(('B3', 'D4', 'G4'), 0.14, 1.0)), 0.32); s.at(q + .5, K('cs', lambda: rimc()), 0.14)
    for i in range(nb * 2): nm = ('G5', 'A5', 'B5', 'D6', 'C6', 'A5', 'F#5', 'D5')[i % 8]; s.at(i * .5, K(('cx', nm), lambda: xylo(nf(nm), 0.14, 1.0)), 0.30, 0.15)
    return fin(s, 0.6, 0.1)


def sneaky(dur):
    s = Seq(116, dur); nb = int(dur / s.spb) + 2; line = ('A2', 'C3', 'E3', 'D#3', 'E3', 'C3', 'B2', 'G#2')
    for q in range(nb): nm = line[q % 8]; s.at(q, pz(nm, 0.3), 0.72, -0.1); s.at(q + .5, K(('nh', q % 2), lambda: hat(0.35 + .2 * (q % 2))), 0.09, 0.3)
    for b in range(0, nb, 8):
        for bt, nm in ((0.5, 'E4'), (1.5, 'E4'), (2.5, 'A4'), (3, 'G#4'), (3.5, 'A4'), (4.5, 'C5'), (5.5, 'B4'), (6.5, 'G#4'), (7, 'A4')): s.at(b + bt, pz(nm), 0.44, 0.2)
        s.at(b + 7.5, K('nx', lambda: xylo(nf('A5'), 0.16, 0.7)), 0.16, 0.3)
    return fin(s, 0.8, 0.13, 0.09)


def tension(dur):
    """a drone, a heartbeat, strings that climb: something very big, very close"""
    s = Seq(100, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    y = sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('A1', 0), ('A1', .004), ('E2', -.002), ('Bb2', .001))); bed(s, lp(y, 420) * (0.45 + 0.55 * g) * np.minimum(1, t / 0.25), 0.10)
    f = nf('A4') * 2 ** (np.floor(g * 5) / 12); tr = 0.5 + 0.5 * lp(np.sign(np.sin(2 * np.pi * 10.5 * t)), 70); v = sum(2 * ((np.cumsum(f * r) / SR) % 1.0) - 1 for r in (1, 1.4142)); bed(s, bp(v, 500, 2600) * tr * (0.2 + 0.8 * g), 0.045)
    for q in range(int(dur / .62) + 1):
        for o, v0 in ((0, 1.0), (.20, .7)): s.sec(q * .62 + o, K(('tk', o), lambda: kick(1.0, 70, 34, 0.34, 0.04)), 0.40 * v0 * (0.6 + 0.4 * q / max(1, dur / .62)))
    return fin(s, 1.4, 0.2, 0.095)


def dragon(dur):
    s = Seq(104, dur); nb = int(dur / s.spb) + 2; L = ('C2', 'C2', 'Db2', 'C2', 'Eb2', 'C2', 'Gb2', 'F2')
    for q in range(nb):
        nm = L[q % 8]; s.at(q, K(('gt', nm), lambda: mix2(tuba(nf(nm), 0.30, 1.0), brass(nf(nm) * 2, 0.26, 0.8, 1.6) * .5)), 0.52); s.at(q, K('gk', lambda: kick(1.0, 90, 38, 0.4, 0.2)), 0.34)
        if q % 4 == 0: s.at(q, K('gm', lambda: timpani(nf('C2'), 1.0, 1.0)), 0.42)
        if q % 2: s.at(q + .5, K('gc', lambda: sum(brass(nf(n), 0.13, 1.0, 1.7) for n in ('G3', 'C4', 'Eb4')) / 2.6), 0.40, 0.2)
        s.at(q + .5, K('gs', lambda: snare(0.4, 170, 0.12)), 0.12, 0.1)
    s.sec(0, aah([nf(n) for n in ('C4', 'Eb4', 'Gb4')], max(.5, dur), 0.8), 0.30)
    return fin(s, 1.2, 0.18)


def march(dur):
    s = Seq(186 / 2, dur); nb = int(dur / s.spb) + 2                                       # the soldiers take 3.1 steps a second
    for q in range(nb * 2): s.at(q * .5, K(('mk', q % 2), lambda: snare(1.0 if q % 2 else .7, 200, 0.12)), 0.26); s.at(q * .5 + .25, K('mg', lambda: snare(0.35, 220, 0.06)), 0.16); s.at(q * .5, K(('mt', q % 2), lambda: tuba(nf(('C2', 'G2')[q % 2]), 0.18, 1.0)), 0.40)
    for bt, nm, ln in ((0, 'G4', .45), (.5, 'C5', .45), (1, 'E5', .7), (1.75, 'C5', .22), (2, 'G5', 1.4), (3.5, 'E5', .4), (4, 'G5', 1.2)):
        s.at(bt, K(('mb', nm, ln), lambda: brass(nf(nm), ln * s.spb, 1.0, 1.5) + 0.6 * brass(nf(nm) * .7492, ln * s.spb, 1.0, 1.3)), 0.44, -0.1)
    return fin(s, 0.9, 0.14)


def dine(dur):
    """lunch is served: a small waltz in a good restaurant"""
    s = Seq(168, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        root, ch = (('F2', ('A3', 'C4', 'F4')), ('C2', ('Bb3', 'C4', 'E4')))[(q // 3) % 2]
        if q % 3 == 0: s.at(q, K(('ib', root), lambda: bassp(nf(root), 0.4, 1.0)), 0.55)
        else: s.at(q, K(('ic', root), lambda: sum(reed(nf(n), 0.14, 1.0) for n in ch) / 2.4), 0.30, -0.15)
    for bt, nm, ln in ((0, 'C5', .9), (1, 'F5', .9), (2, 'A5', .9), (3, 'G5', 1.8), (5, 'E5', .9), (6, 'F5', 2.6)): s.at(bt, K(('iv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 0.9)), 0.30, 0.15)
    return fin(s, 1.0, 0.18, 0.09)


def lonely(dur):
    s = Seq(76, dur)
    for bt, nm in ((0, 'E5'), (.5, 'G5'), (1, 'C6'), (2, 'B5'), (2.5, 'G5')): s.at(bt, K(('lm', nm), lambda: mbox(nf(nm), 1.3, 1.0)), 0.5)
    s.sec(0, pad([nf(n) for n in ('A2', 'E3', 'C4')], max(.6, dur), 0.6, 900, 0.3, 0.3), 0.30)
    return fin(s, 2.2, 0.32, 0.08)


HIT = 1.87


def riser(dur):
    """he draws the scariest knight in the world: everything climbs, and then he stands there"""
    h = min(HIT, max(.25, dur - .1)); s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / h, 0, 1); on = (t < h) * 1.0
    f = nf('D3') * 2 ** (np.floor(g * 12) / 12); tr = 0.45 + 0.55 * lp(np.sign(np.sin(2 * np.pi * (9 + 7 * g) * t)), 90); y = sum(a * (2 * ((np.cumsum(f * r) / SR) % 1.0) - 1) for r, a in ((1, 1), (1.189, .7), (1.498, .7), (2, .5))); bed(s, lp(y, 2200) * tr * (0.2 + 0.8 * g) * on, 0.10)
    q = 0.0
    while q < h: s.sec(q, K('rk', lambda: kick(1.0, 96, 40, 0.3, 0.2)), 0.26 + 0.30 * q / h); s.sec(q + .02, K('rs', lambda: snare(0.7, 190, 0.1)), 0.10 + 0.25 * q / h); q += lerp_(0.30, 0.085, q / h)
    bed(s, hp(noise(dur + .3, 'white', seed=6)[:len(t)], 2600) * g ** 2 * on, 0.10)
    if dur > h + .3:
        w = dur - h; s.sec(h, sum(brass(nf(n), min(1.1, w), 1.0, 1.9) for n in ('D2', 'A2', 'D3', 'F3', 'Ab3')) / 2.6, 0.85); s.sec(h, timpani(nf('D2'), 1.0, 1.4), 0.75); s.sec(h, crash(1.0, 2.2), 0.30); s.sec(h, aah([nf(n) for n in ('D4', 'F4', 'Ab4', 'D5')], max(.4, w), 1.0), 0.80)
    return fin(s, 1.7, 0.24, 0.12)


def lerp_(a, b, k): return a + (b - a) * min(1.0, max(0.0, k))


def love(dur):
    s = Seq(96, dur)
    for i, n in enumerate(('C4', 'E4', 'G4', 'B4', 'C5', 'E5', 'G5', 'B5', 'C6', 'E6')): s.sec(i * .035, K(('oh', n), lambda: harp(nf(n), 1.0, 1.0)), 0.30, -0.4 + i * .08)
    nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        ns = (('C3', 'E4', 'G4', 'B4'), ('A2', 'E4', 'G4', 'C5'), ('F2', 'C4', 'F4', 'A4'), ('G2', 'B3', 'D4', 'F4'))[(q // 2) % 4]
        s.at(q, sum(violin(nf(n), 2 * s.spb, 0.7) for n in ns[1:]) / 2.4, 0.26, -0.1); s.at(q, K(('ob', ns[0]), lambda: bassp(nf(ns[0]), 0.6, 1.0)), 0.44)
        for j in range(4): s.at(q + j * .5, K(('oa', ns[1 + j % 3], j), lambda: harp(nf(ns[1 + j % 3]) * (2 if j > 1 else 1), 0.6, 1.0)), 0.20, 0.25)
    for bt, nm, ln in ((.5, 'G5', .9), (1.5, 'E5', .5), (2, 'C6', 1.4), (3.5, 'B5', .5), (4, 'A5', 1.4), (5.5, 'C6', .5), (6, 'B5', 1.8)): s.at(bt, K(('ov', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0)), 0.30, 0.1)
    return fin(s, 1.7, 0.26)


def babies(dur):
    """a music box for three very ugly babies"""
    s = Seq(126, dur); r = np.random.default_rng(7); nb = int(dur / s.spb) + 2
    for q in range(nb): nm = ('C4', 'G4', 'E4', 'G4')[q % 4]; s.at(q, K(('yb', nm), lambda: mbox(nf(nm), 0.7, 0.8)), 0.30, -0.2)
    for i, (bt, nm, ln) in enumerate(TUNE[:12]): f = nf(nm) * 2 ** (((0, 0, 0, 0, -90, 0)[i % 6]) / 1200); s.at(bt + float(r.uniform(-.02, .03)), K(('ym', i), lambda: mbox(f, 0.9, 1.0)), 0.44, 0.15)
    return fin(s, 1.3, 0.2, 0.085)


SECTIONS = {'doodle': doodle, 'flat': flat, 'sweet': sweet, 'chase': chase, 'sneaky': sneaky, 'tension': tension, 'dragon': dragon, 'march': march, 'dine': dine, 'lonely': lonely, 'riser': riser, 'love': love, 'babies': babies}
