"""Quiet music for 'everybody has a magic remote, and mine only turns on the subtitles'. The words lead, the music only colours the scenes.
One small original tune like the theme of an old television show: with a walking bass and brushes for the town, on tiptoe for the subtitles,
as a pompous little march for the new mayor, very low for what is inside his suit, and on a music box when it has become tiny.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, tuba, xylo, mix2
from score_doomsday import mbox, tick, organ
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
def brush(v=1.0, d=0.10): return K(('br', v, d), lambda: bp(noise(d, seed=17), 2200, 8800)[:int(d * SR)] * np.linspace(1, 0, int(d * SR)) ** 1.6 * v)
def soft(): return K('soft', lambda: kick(1.0, 96, 48, 0.16, 0.04))
def vib(nm, d=0.9): return K(('vib', nm, d), lambda: (np.sin(2 * np.pi * nf(nm) * T(d)) + .30 * np.sin(2 * np.pi * nf(nm) * 4 * T(d)) * np.exp(-T(d) / .12)) * np.exp(-T(d) / (d * .42)) * (1 + .16 * np.sin(2 * np.pi * 5.6 * T(d))) * np.minimum(1, T(d) / .002) * .5)


# swung eighths: the second one comes at 2/3 of the beat
S3 = 2 / 3
TUNE = [(0, 'F5', .9), (1, 'C5', S3), (1 + S3, 'D5', .33), (2, 'F5', .9), (3, 'G5', S3), (3 + S3, 'G#5', 1.0), (5, 'G5', S3), (5 + S3, 'F5', .33), (6, 'D#5', 1.4),
        (8, 'D5', .9), (9, 'A#4', S3), (9 + S3, 'C5', .33), (10, 'D5', .9), (11, 'F5', S3), (11 + S3, 'E5', 1.0), (13, 'D5', S3), (13 + S3, 'C5', .33), (14, 'E5', 1.6)]
CH = [('F2', 'A2', 'C3', 'D3', ('A3', 'C4', 'D4')), ('D#2', 'G2', 'A#2', 'C3', ('G3', 'A#3', 'D4')), ('A#1', 'D2', 'F2', 'G2', ('F3', 'A#3', 'D4')), ('C2', 'E2', 'G2', 'A#2', ('E3', 'A#3', 'D4'))]


def show(dur):
    """an old television show about a very nice town"""
    s = Seq(132, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]; s.at(q, K(('wb', c[q % 4]), lambda: bassp(nf(c[q % 4]), 0.36, 1.0)), 0.44)
        s.at(q, brush(0.7 if q % 2 else 0.35), 0.16 if q % 2 else 0.08, 0.25); s.at(q + S3, brush(0.4, 0.06), 0.09, 0.25)
        if q % 2: s.at(q, K(('hu', c[4]), lambda: uke(c[4], 0.12, 1.0)), 0.15, -0.3); s.at(q, K('fing', lambda: hp(noise(0.03, seed=5), 1800)[:int(.03 * SR)] * np.linspace(1, 0, int(.03 * SR))), 0.12, 0.1)
        if q % 4 == 0: s.at(q, soft(), 0.22)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, vib(nm, max(.5, ln * .55)), 0.40, 0.15); s.at(bar + bt, K(('sf', nm, ln), lambda: whistle(nf(nm), ln * s.spb * .8, 0.7)), 0.10, -0.2)
    return fin(s, 0.9, 0.15)


def sly(dur):
    """what do they really think?"""
    s = Seq(112, dur); nb = int(dur / s.spb) + 2; L = ('F2', None, 'G#2', 'A2', 'C3', None, 'B2', 'A#2', 'A2', None, 'F2', None, 'E2', 'F2', None, None)
    for q in range(nb * 2):
        nm = L[q % 16]; o = (q // 2) + (S3 if q % 2 else 0)
        if nm: s.at(o, pz(low(nm, -1), 0.26), 0.55, -0.1); s.at(o, K(('sr', nm), lambda: reed(nf(low(nm, -1)), 0.11, 0.8)), 0.16, 0.1); s.at(o, K(('sb', nm), lambda: bassp(nf(nm), 0.22, 0.9)), 0.26)
        if q % 4 == 2: s.at(o, brush(0.4, 0.07), 0.12, 0.3)
    for bt, nm in ((2 + S3, 'G#5'), (3, 'A5'), (6 + S3, 'C6'), (7, 'B5')): s.at(bt, vib(nm, 0.5), 0.16, 0.3)
    return fin(s, 0.9, 0.16, 0.085)


def parade(dur):
    """a small march for a very big smile"""
    s = Seq(126, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]; s.at(q, K(('pt', c[0], c[2], q % 2), lambda: tuba(nf(c[0] if q % 2 == 0 else c[2]) * (2 if nf(c[0]) < 62 else 1), 0.18, 1.0)), 0.44); s.at(q + .5, K(('pu', c[4]), lambda: uke(c[4], 0.12, 1.0)), 0.22, -0.2)
        for o, v in ((0, .5), (.5, .8), (.75, .4)): s.at(q + o, K(('ps', v), lambda: hp(snare(0.5 * v, 260, 0.06), 700)), 0.13, 0.15)
    for bt, nm, ln in TUNE: b = round(bt * 2) / 2; s.at(b, K(('po', nm, ln), lambda: organ(nf(nm), ln * s.spb * .8, 0.8)), 0.20, 0.1); s.at(b, K(('px', nm), lambda: xylo(nf(nm) * 2, 0.12, 0.9)), 0.16, 0.3)
    return fin(s, 0.8, 0.13, 0.09)


def beast(dur):
    """the same tune, eleven metres high"""
    s = Seq(96, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        c = CH[(q // 4) % 4]; s.at(q, K(('bt', c[0]), lambda: tuba(nf(c[0]), 0.34, 1.0)), 0.52); s.at(q, soft(), 0.50); s.at(q + .5, K(('bt5', c[2]), lambda: tuba(nf(c[2]), 0.16, 0.8)), 0.26); s.at(q + .5, brush(0.8, 0.12), 0.12, 0.2)
    for bt, nm, ln in TUNE: s.at(bt, K(('br', nm, ln), lambda: reed(nf(low(nm, 2)), ln * s.spb * .8, 1.0)), 0.40, 0.05)
    return fin(s, 0.9, 0.15, 0.095)


def gentle(dur):
    """he is very small now, and he skipped breakfast"""
    s = Seq(104, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        c = CH[(q // 4) % 4]; s.at(q, K(('gb', c[0]), lambda: bassp(nf(c[0]) * (2 if nf(c[0]) < 62 else 1), 0.6, 1.0)), 0.32)
        for j in range(4): nm = c[4][(0, 1, 2, 1)[j]]; s.at(q + j * .5, K(('gh', nm), lambda: harp(nf(nm), 0.7, 1.0)), 0.24, -0.25 + .15 * j)
    for bt, nm, ln in TUNE: s.at(bt, K(('gm', nm), lambda: mbox(nf(nm) * 2, 1.0, 1.0)), 0.36, 0.15); s.at(bt, K(('gv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 0.6)), 0.07, -0.1)
    return fin(s, 1.4, 0.22, 0.085)


def tension(dur):
    """a paused world: a hum, a clock, and a heart"""
    s = Seq(100, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    y = sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('F2', 0), ('F2', .004), ('C2', -.002), ('F#2', .001))); bed(s, lp(y, 430) * (0.5 + 0.5 * g) * np.minimum(1, t / 0.12), 0.10)
    v = sum(np.sin(2 * np.pi * nf(n) * (1 + .003 * np.sin(2 * np.pi * 5 * t)) * t) for n in ('C5', 'C#5', 'G5')); bed(s, v * (0.35 + 0.65 * g) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)), 0.018)
    for q in range(int(dur / .5) + 1): s.sec(q * .5, K(('tick', q % 2), lambda: tick(0.8 if q % 2 else 1.0)), 0.16, 0.3 if q % 2 else -0.3)
    for q in range(int(dur / 1.0) + 1):
        for o, v0 in ((0, 1.0), (.19, .7)): s.sec(q + o, K(('tk', o), lambda: kick(1.0, 72, 36, 0.32, 0.04)), 0.36 * v0)
    return fin(s, 1.4, 0.2, 0.085)


def riser(dur):
    """bigger, bigger, bigger"""
    s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / max(dur, .2), 0, 1); on = np.clip((dur - t) / 0.03, 0, 1)
    f = nf('F2') * 2 ** (np.floor(g * 18) / 12); tr = 0.45 + 0.55 * lp(np.sign(np.sin(2 * np.pi * (7 + 9 * g) * t)), 90); y = sum(a * (2 * ((np.cumsum(f * r) / SR) % 1.0) - 1) for r, a in ((1, 1), (1.498, .7), (2, .6), (3, .3))); bed(s, lp(y, 2200) * tr * (0.18 + 0.82 * g) * on, 0.085)
    q = 0.0
    while q < dur - .05: s.sec(q, brush(0.8, 0.06), 0.14 + 0.26 * q / dur); s.sec(q, soft(), 0.20 + 0.26 * q / dur); q += 0.34 + (0.10 - 0.34) * min(1, q / dur)
    bed(s, hp(noise(dur + .3, 'white', seed=9)[:len(t)], 2800) * g ** 2 * on, 0.06)
    return fin(s, 1.0, 0.16, 0.10)


SECTIONS = {'show': show, 'sly': sly, 'parade': parade, 'beast': beast, 'gentle': gentle, 'tension': tension, 'riser': riser}
