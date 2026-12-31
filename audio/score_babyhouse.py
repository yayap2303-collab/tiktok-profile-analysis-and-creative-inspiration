"""Quiet music for 'every house on my street can run, and mine is still a baby'. The words lead, the music only colours the scenes.
One small original tune: by day it runs, for the baby it is a music box, at night it creeps in minor, the mother wears it like a brass band,
and the father brings it home on a banjo.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, tuba, xylo
from score_doomsday import mbox, tick, aah
from score_liar import harp, banjo
from score_leap import K, low, fin, pz, sh, soft, rim, vib

DUCK = {'dozer': -5, 'tower': -4}
SONGS = {}

TUNE = [(0, 'D5', .45), (.5, 'F#5', .45), (1, 'A5', .9), (2.5, 'G5', .45), (3, 'F#5', .45), (3.5, 'E5', .45), (4, 'F#5', .45), (4.5, 'D5', .45), (5, 'B4', .9), (6.5, 'C#5', .45), (7, 'D5', .9),
        (8, 'E5', .45), (8.5, 'G5', .45), (9, 'B5', .9), (10.5, 'A5', .45), (11, 'G5', .45), (11.5, 'F#5', .45), (12, 'G5', .45), (12.5, 'E5', .45), (13, 'C#5', .45), (13.5, 'E5', .45), (14, 'D5', 1.4)]
CH = [('D2', 'A2', ('A3', 'D4', 'F#4')), ('B1', 'F#2', ('B3', 'D4', 'F#4')), ('E2', 'B2', ('B3', 'E4', 'G4')), ('A2', 'E2', ('A3', 'C#4', 'G4'))]
MOLL = {'F#': 'F', 'B': 'A#', 'C#': 'C#'}
CM = [('D2', 'A2', ('A3', 'D4', 'F4')), ('A#1', 'F2', ('A#3', 'D4', 'F4')), ('G2', 'D2', ('A#3', 'D4', 'G4')), ('A2', 'E2', ('A3', 'C#4', 'G4'))]


def mo(nm): return MOLL.get(nm[:-1], nm[:-1]) + nm[-1]


def _run(dur, bpm, rms):
    s = Seq(bpm, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]; s.at(q, K(('pb', c[q % 2]), lambda: bassp(nf(c[q % 2]), 0.28, 1.0)), 0.42); s.at(q, soft(), 0.30); s.at(q + .5, K(('pu', c[2]), lambda: uke(c[2], 0.12, 1.0)), 0.24, -0.25); s.at(q + .5, sh(0.8), 0.15, 0.25); s.at(q + .75, sh(0.4), 0.09, 0.25)
        if q % 2: s.at(q, rim(), 0.20, 0.15)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, K(('pm', nm), lambda: marimba(nf(nm), 0.35, 1.0)), 0.38, 0.15); s.at(bar + bt, K(('pw', nm, ln, bpm), lambda: whistle(nf(nm), ln * s.spb * .8, 0.7)), 0.09, -0.2)
    return fin(s, 0.8, 0.13, rms)


def street(dur):
    """the houses jog to the store"""
    return _run(dur, 152, 0.092)


def dash(dur):
    """the father runs, too"""
    return _run(dur, 184, 0.10)


def baby(dur):
    """a music box above the crib"""
    s = Seq(104, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        c = CH[(q // 4) % 4]; s.at(q, K(('bb', c[0]), lambda: bassp(nf(c[0]) * (2 if nf(c[0]) < 70 else 1), 0.4, 1.0)), 0.24); s.at(q + 1, pz(c[2][1], 0.18), 0.20, -0.2); s.at(q + 1.5, pz(c[2][2], 0.18), 0.14, 0.1)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, K(('bm', nm), lambda: mbox(nf(nm) * 2, 0.9, 1.0)), 0.34, 0.15); s.at(bar + bt, K(('bx', nm), lambda: xylo(nf(nm), 0.18, 0.8)), 0.10, -0.15)
    return fin(s, 1.1, 0.18, 0.08)


def night(dur):
    """something big comes slowly down the street"""
    s = Seq(96, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CM[(q // 4) % 4]
        if q % 2 == 0: s.at(q, K(('nt', c[0]), lambda: tuba(nf(c[0]), 0.26, 0.9)), 0.36)
        s.at(q + .5, pz(low(c[2][q % 3]), 0.16), 0.22, -0.2); s.at(q, K('ntk', lambda: tick(True, 1.0)), 0.09, 0.3)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, pz(low(mo(nm), 2), 0.24, 0.55), 0.46, 0.1); s.at(bar + bt, K(('nr', nm, ln), lambda: reed(nf(low(mo(nm), 2)), ln * s.spb * .6, 0.7)), 0.12, -0.1)
    return fin(s, 1.2, 0.2, 0.085)


def chase(dur):
    """run, sweetie"""
    s = Seq(172, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CM[(q // 4) % 4]; s.at(q, K(('cb', c[q % 2]), lambda: bassp(nf(c[q % 2]), 0.22, 1.0)), 0.44); s.at(q, soft(), 0.40); s.at(q + .5, K(('cv', c[2]), lambda: sum(np.pad(violin(nf(x), 0.13, 0.8), (0, 400))[:int(.13 * SR)] for x in c[2])), 0.12, -0.2); s.at(q + .5, sh(0.9), 0.17, 0.25)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, K(('cx', nm), lambda: xylo(nf(mo(nm)), 0.2, 1.0)), 0.24, 0.15); s.at(bar + bt, K(('cr', nm, ln), lambda: reed(nf(low(mo(nm))), ln * s.spb * .7, 0.8)), 0.18, 0)
    return fin(s, 0.8, 0.14, 0.095)


def mother(dur):
    """a lady of a hundred and ten metres"""
    s = Seq(84, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CM[(q // 4) % 4]; s.at(q, K(('mt', c[q % 2]), lambda: tuba(nf(c[q % 2]), 0.42, 1.0)), 0.44); s.at(q, K('mk', lambda: kick(1.0, 88, 36, 0.4, 0.05)), 0.50); s.at(q + .5, sh(0.6, 0.1), 0.10, 0.2)
        if q % 4 == 0: s.at(q, K(('mp', c[2]), lambda: pad([nf(x) / 2 for x in c[2]], 4 * s.spb + .3, 1.0, 1100, 0.10, 0.4)), 0.24)
    for bt, nm, ln in TUNE: s.at(bt, K(('mr', nm, ln), lambda: reed(nf(low(mo(nm), 1)), ln * s.spb * .85, 1.0)), 0.30, 0.05); s.at(bt, K(('mu', nm, ln), lambda: tuba(nf(low(mo(nm), 2)), ln * s.spb * .8, 1.0)), 0.20, -0.05)
    return fin(s, 1.4, 0.2, 0.09)


def home(dur):
    """the next morning"""
    s = Seq(112, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        c = CH[(q // 4) % 4]; s.at(q, K(('hb', c[0]), lambda: bassp(nf(c[0]) * (2 if nf(c[0]) < 70 else 1), 0.6, 1.0)), 0.30)
        for j in range(4): nm = c[2][(0, 1, 2, 1)[j]]; s.at(q + j * .5, K(('hh', nm), lambda: harp(nf(nm), 0.6, 1.0)), 0.20, -0.25 + .15 * j)
        s.at(q + 1, rim(), 0.12, 0.3)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, vib(nm, max(.5, ln)), 0.34, 0.12)
    return fin(s, 1.0, 0.17, 0.082)


def sad(dur):
    """nine years are a long time"""
    s = Seq(72, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 4):
        c = CM[(q // 4) % 4]; s.at(q, K(('sp', c[2]), lambda: pad([nf(x) for x in c[2]], 4 * s.spb + .3, 1.0, 1300, 0.12, 0.5)), 0.18)
        for j in range(4): nm = c[2][(0, 1, 2, 1)[j]]; s.at(q + j, K(('sh2', nm), lambda: harp(nf(nm), 0.9, 1.0)), 0.20, -.2 + .1 * j)
    for bt, nm, ln in TUNE: s.at(bt, K(('sv', nm, ln), lambda: violin(nf(low(mo(nm), 0)), ln * s.spb * .9, 0.8)), 0.20, 0.1)
    return fin(s, 1.7, 0.26, 0.08)


def dad(dur):
    """an old red barn with a beard"""
    s = Seq(100, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]; s.at(q, K(('db', c[q % 2]), lambda: bassp(nf(c[q % 2]) * (2 if nf(c[q % 2]) < 70 else 1), 0.34, 1.0)), 0.34); s.at(q + .5, K(('dj', c[2][2]), lambda: banjo(nf(c[2][2]), 0.3, 1.0)), 0.16, -0.25); s.at(q + .75, K(('dj', c[2][0]), lambda: banjo(nf(c[2][0]), 0.3, 1.0)), 0.13, -0.15)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, K(('dt', nm), lambda: banjo(nf(low(nm)), 0.5, 1.0)), 0.34, 0.12)
    return fin(s, 0.8, 0.13, 0.08)


def tension(dur):
    """an engine under the asphalt, two teeth that click"""
    s = Seq(100, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    y = sum(2 * ((np.cumsum(nf(n) * (1 + d)) / SR) % 1.0) - 1 for n, d in (('D2', 0), ('D2', .004), ('G#2', -.002), ('D3', .001))); bed(s, lp(y, 420) * (0.55 + 0.45 * np.sin(2 * np.pi * 5.5 * t)) * (0.5 + 0.5 * g) * np.minimum(1, t / 0.12), 0.10)
    v = sum(np.sin(2 * np.pi * nf(n) * (1 + .003 * np.sin(2 * np.pi * 5 * t)) * t) for n in ('D5', 'D#5', 'A5')); bed(s, v * (0.35 + 0.65 * g) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)), 0.012)
    q = 0.0; j = 0
    while q < dur: s.sec(q, K(('tick', j % 2), lambda: tick(j % 2 == 0, 1.0)), 0.13, (-.4, .4)[j % 2]); q += 0.34; j += 1
    for q in range(int(dur / 0.9) + 1):
        for o, v0 in ((0, 1.0), (.18, .7)): s.sec(q * .9 + o, K(('tk', o), lambda: kick(1.0, 70, 34, 0.34, 0.04)), 0.36 * v0)
    return fin(s, 1.4, 0.2, 0.085)


def riser(dur):
    s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / max(dur, .2), 0, 1); on = np.clip((dur - t) / 0.03, 0, 1)
    f = nf('D2') * 2 ** (np.floor(g * 14) / 12); tr = 0.45 + 0.55 * lp(np.sign(np.sin(2 * np.pi * (6 + 8 * g) * t)), 90); y = sum(a * (2 * ((np.cumsum(f * r) / SR) % 1.0) - 1) for r, a in ((1, 1), (1.498, .7), (2, .6), (3, .3))); bed(s, lp(y, 2000) * tr * (0.16 + 0.84 * g) * on, 0.08)
    q = 0.0; j = 0
    while q < dur - .05: s.sec(q, K(('rt', j % 2), lambda: tick(j % 2 == 0, 1.0)), 0.30, .3 if j % 2 else -.3); s.sec(q, soft(), 0.20 + 0.28 * q / dur); q += 0.42 + (0.11 - 0.42) * min(1, q / dur); j += 1
    bed(s, hp(noise(dur + .3, 'white', seed=9)[:len(t)], 2800) * g ** 2 * on, 0.05)
    return fin(s, 1.0, 0.16, 0.095)


SECTIONS = {'street': street, 'dash': dash, 'baby': baby, 'night': night, 'chase': chase, 'mother': mother, 'home': home, 'sad': sad, 'dad': dad, 'tension': tension, 'riser': riser}
