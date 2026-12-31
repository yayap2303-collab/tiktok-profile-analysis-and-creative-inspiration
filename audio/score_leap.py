"""Quiet music for 'at midnight everybody jumps into the new year, and I can't jump'. The words lead, the music only colours the scenes.
One small original tune that jumps an octave in every bar. For Huss it only gets one semitone up. In the waiting room between the years
it is lift music, for the frog it lies two octaves lower, and in the brand-new year it is a music box.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, tuba, xylo
from score_doomsday import mbox, tick, aah
from score_liar import harp

DUCK = {}
SONGS = {}
_c = {}


def K(key, fn):
    if key not in _c: _c[key] = fn()
    return _c[key]


def low(nm, k=1): return nm[:-1] + str(int(nm[-1]) - k)
def fin(s, dec, mix, rms=0.095): return norm(reverb(s.out().mean(axis=0), dec, mix), rms)
def pz(nm, d=0.24, br=0.5): return K(('pz', nm, d, br), lambda: pluck(nf(nm), d, 1.0, damp=0.988, bright=br, seed=int(nf(nm)) % 91))
def sh(v=1.0, d=0.06): return K(('sh', v, d), lambda: hp(noise(d, seed=17), 4200)[:int(d * SR)] * np.linspace(1, 0, int(d * SR)) ** 1.8 * v)
def soft(): return K('soft', lambda: kick(1.0, 96, 48, 0.16, 0.04))
def rim(): return K('rim', lambda: bp(noise(0.05, seed=8), 1300, 3600)[:int(.05 * SR)] * np.exp(-T(.05) / .008))
def vib(nm, d=0.9): return K(('vib', nm, d), lambda: (np.sin(2 * np.pi * nf(nm) * T(d)) + .28 * np.sin(2 * np.pi * nf(nm) * 4 * T(d)) * np.exp(-T(d) / .12)) * np.exp(-T(d) / (d * .42)) * (1 + .18 * np.sin(2 * np.pi * 5.2 * T(d))) * np.minimum(1, T(d) / .002) * .5)


# each bar: a step, a big jump, and down the stairs again
TUNE = [(0, 'C5', .45), (.5, 'C6', .9), (1.5, 'A5', .45), (2, 'G5', .45), (2.5, 'A5', .45), (3, 'F5', .9), (4, 'D5', .45), (4.5, 'D6', .9), (5.5, 'A#5', .45), (6, 'A5', .45), (6.5, 'A#5', .45), (7, 'G5', .9),
        (8, 'E5', .45), (8.5, 'E6', .9), (9.5, 'C6', .45), (10, 'A#5', .45), (10.5, 'G5', .45), (11, 'A5', .9), (12, 'F5', .45), (12.5, 'F6', .9), (13.5, 'C6', .45), (14, 'A5', .45), (14.5, 'G5', .45), (15, 'F5', .9)]
UP = {'C6': 'C#5', 'D6': 'D#5', 'E6': 'F5', 'F6': 'F#5'}
CH = [('F2', 'C3', ('A3', 'C4', 'F4')), ('G2', 'D3', ('A#3', 'D4', 'G4')), ('C2', 'G2', ('A#3', 'E4', 'G4')), ('F2', 'C3', ('A3', 'C4', 'F4'))]


def party(dur):
    """everybody runs and jumps"""
    s = Seq(140, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]; s.at(q, K(('pb', c[q % 2]), lambda: bassp(nf(c[q % 2]), 0.30, 1.0)), 0.42); s.at(q, soft(), 0.30)
        s.at(q + .5, K(('pu', c[2]), lambda: uke(c[2], 0.12, 1.0)), 0.24, -0.25); s.at(q + .5, sh(0.8), 0.16, 0.25); s.at(q + .75, sh(0.4), 0.10, 0.25)
        if q % 2: s.at(q, K('pcl', lambda: hp(noise(0.05, seed=5), 1500)[:int(.05 * SR)] * np.linspace(1, 0, int(.05 * SR)) ** 2), 0.15, 0.1)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, K(('pm', nm), lambda: marimba(nf(nm), 0.4, 1.0)), 0.38, 0.15); s.at(bar + bt, K(('pw', nm, ln), lambda: whistle(nf(nm), ln * s.spb * .8, 0.7)), 0.10, -0.2)
    return fin(s, 0.8, 0.13)


def tiny(dur):
    """the same tune, but every jump is one semitone high"""
    s = Seq(112, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]
        if q % 2 == 0: s.at(q, K(('tb', c[0]), lambda: tuba(nf(c[0]) * (2 if nf(c[0]) < 70 else 1), 0.16, 0.9)), 0.34)
        else: s.at(q, pz(c[2][0], 0.18), 0.20, -0.2); s.at(q, pz(c[2][1], 0.18), 0.18, 0.0)
        s.at(q + .5, sh(0.4), 0.07, 0.3)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: m = UP.get(nm, nm); s.at(bar + bt, pz(low(m), 0.22, 0.6), 0.44, 0.1); s.at(bar + bt, K(('tr', m, ln), lambda: reed(nf(low(m, 2)), ln * s.spb * .5, 0.8)), 0.16, -0.1)
    return fin(s, 0.8, 0.13, 0.085)


def dream(dur):
    """he really flies"""
    s = Seq(92, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 4):
        c = CH[(q // 4) % 4]; s.at(q, K(('dp', c[2]), lambda: pad([nf(x) for x in c[2]], 4 * s.spb + .3, 1.0, 1500, 0.15, 0.5)), 0.20)
        for j in range(16): nm = (c[2] + (c[2][0][:-1] + str(int(c[2][0][-1]) + 1),))[(0, 1, 2, 3)[j % 4]]; s.at(q + j * .25, K(('dh', nm), lambda: harp(nf(nm), 0.8, 1.0)), 0.22, -.3 + .04 * j)
    for bt, nm, ln in TUNE: s.at(bt, K(('dm', nm), lambda: mbox(nf(nm), 1.2, 1.0)), 0.24, 0.1)
    return fin(s, 1.8, 0.28, 0.09)


def lift(dur):
    """December 32nd: the music of a waiting room"""
    s = Seq(118, dur); nb = int(dur / s.spb) + 2; J = [('F2', 'C3', ('A3', 'C4', 'E4')), ('G2', 'D3', ('A#3', 'D4', 'F4')), ('C2', 'G2', ('A#3', 'D4', 'E4')), ('F2', 'C3', ('A3', 'C4', 'G4'))]
    for q in range(0, nb, 4):
        c = J[(q // 4) % 4]
        for o, k in ((0, 0), (1.5, 1), (2, 1), (3.5, 0)): s.at(q + o, K(('lb', c[k]), lambda: bassp(nf(c[k]) * (2 if nf(c[k]) < 70 else 1), 0.42, 1.0)), 0.36)
        for o in (0, 1.5, 3): s.at(q + o, K(('lu', c[2]), lambda: uke(c[2], 0.20, 1.0)), 0.17, -0.3)
        for o in (0, 1.5, 3): s.at(q + o, rim(), 0.15, 0.3)
        for j in range(8): s.at(q + j * .5, sh(0.55 if j % 2 else 0.3), 0.08, 0.35)
    for bar in range(0, nb, 32):
        for bt, nm, ln in TUNE: s.at(bar + bt * 2, vib(nm, max(.6, ln)), 0.36, 0.1)
    return fin(s, 1.0, 0.17, 0.085)


def frog(dur):
    """the leap year itself"""
    s = Seq(92, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]; s.at(q, K(('ft', c[q % 2]), lambda: tuba(nf(c[q % 2]), 0.30, 1.0)), 0.46); s.at(q, soft(), 0.42); s.at(q + .5, sh(0.7, 0.09), 0.12, 0.2); s.at(q + .5, K(('fx', c[2]), lambda: uke(c[2], 0.10, 1.0)), 0.12, -0.3)
    for bt, nm, ln in TUNE: s.at(bt, K(('fr', nm, ln), lambda: reed(nf(low(nm, 2)), ln * s.spb * .8, 1.0)), 0.40, 0.05); s.at(bt, K(('fy', nm), lambda: xylo(nf(low(nm)), 0.25, 0.9)), 0.10, 0.25)
    return fin(s, 0.9, 0.15, 0.09)


def shiny(dur):
    """a year that is still in its plastic"""
    s = Seq(108, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        c = CH[(q // 4) % 4]; s.at(q, K(('sb', c[0]), lambda: bassp(nf(c[0]) * (2 if nf(c[0]) < 70 else 1), 0.6, 1.0)), 0.26)
        for j in range(4): nm = c[2][(0, 1, 2, 1)[j]]; s.at(q + j * .5, K(('sh', nm), lambda: harp(nf(nm), 0.6, 1.0)), 0.20, -0.25 + .15 * j)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, K(('sm', nm), lambda: mbox(nf(nm) * (2 if nf(nm) < 1100 else 1), 1.0, 1.0)), 0.36, 0.15)
    return fin(s, 1.4, 0.22, 0.085)


def tension(dur):
    """clocks that do not agree with each other, and a floor that sinks"""
    s = Seq(100, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    y = sum(2 * ((np.cumsum(nf(n) * (1 + d) * 2 ** (-g * 2 / 12)) / SR) % 1.0) - 1 for n, d in (('F2', 0), ('F2', .004), ('B2', -.002), ('F3', .001))); bed(s, lp(y, 460) * (0.5 + 0.5 * g) * np.minimum(1, t / 0.12), 0.10)
    v = sum(np.sin(2 * np.pi * nf(n) * (1 + .003 * np.sin(2 * np.pi * 5 * t)) * t) for n in ('F5', 'F#5', 'C6')); bed(s, v * (0.35 + 0.65 * g) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)), 0.014)
    for i, (st, o, p) in enumerate(((.50, 0, -.4), (.37, .11, .4), (.62, .21, .1))):
        q = o; j = 0
        while q < dur: s.sec(q, K(('tick', j % 2, i), lambda: tick(j % 2 == 0, 1.0)), 0.13, p); q += st; j += 1
    for q in range(int(dur / 1.0) + 1):
        for o, v0 in ((0, 1.0), (.19, .7)): s.sec(q + o, K(('tk', o), lambda: kick(1.0, 72, 36, 0.32, 0.04)), 0.34 * v0)
    return fin(s, 1.4, 0.2, 0.085)


def riser(dur):
    """ten seconds left"""
    s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / max(dur, .2), 0, 1); on = np.clip((dur - t) / 0.03, 0, 1)
    f = nf('F2') * 2 ** (np.floor(g * 14) / 12); tr = 0.45 + 0.55 * lp(np.sign(np.sin(2 * np.pi * (6 + 8 * g) * t)), 90); y = sum(a * (2 * ((np.cumsum(f * r) / SR) % 1.0) - 1) for r, a in ((1, 1), (1.498, .7), (2, .6), (3, .3))); bed(s, lp(y, 2000) * tr * (0.16 + 0.84 * g) * on, 0.08)
    q = 0.0; j = 0
    while q < dur - .05: s.sec(q, K(('rt', j % 2), lambda: tick(j % 2 == 0, 1.0)), 0.30, .3 if j % 2 else -.3); s.sec(q, soft(), 0.20 + 0.28 * q / dur); q += 0.42 + (0.11 - 0.42) * min(1, q / dur); j += 1
    bed(s, hp(noise(dur + .3, 'white', seed=9)[:len(t)], 2800) * g ** 2 * on, 0.05)
    return fin(s, 1.0, 0.16, 0.095)


SECTIONS = {'party': party, 'tiny': tiny, 'dream': dream, 'lift': lift, 'frog': frog, 'shiny': shiny, 'tension': tension, 'riser': riser}
