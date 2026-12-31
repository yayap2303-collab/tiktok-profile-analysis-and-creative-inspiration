"""Quiet music for 'in this town nobody is allowed to blink'. The words lead; the music only colours the scenes.
One small original tune: on tiptoe in A minor while everybody is afraid of the giant (pizzicato, marimba, a low reed),
the same notes in A major once we know him (music box and harp: he is shy; steel drum and ukulele: we live at the beach).
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, tuba, xylo, mix2
from score_doomsday import mbox, tick
from score_liar import harp

DUCK = {}
SONGS = {}
_c = {}


def K(key, fn):
    if key not in _c: _c[key] = fn()
    return _c[key]


def pz(nm, d=0.24): return K(('pz', nm, d), lambda: pluck(nf(nm), d, 1.0, damp=0.985, bright=0.5, seed=int(nf(nm)) % 91))
def fin(s, dec, mix, rms=0.095): return norm(reverb(s.out().mean(axis=0), dec, mix), rms)


MINOR = [(0, 'A4', .9), (1, 'C5', .45), (1.5, 'B4', .45), (2, 'A4', .9), (3, 'E5', .9), (4, 'D5', .45), (4.5, 'C5', .45), (5, 'B4', .9), (6, 'G#4', .9), (7, 'B4', .45), (7.5, 'G#4', .45),
         (8, 'A4', .9), (9, 'C5', .45), (9.5, 'E5', .45), (10, 'F5', .9), (11, 'D5', .9), (12, 'E5', .45), (12.5, 'D#5', .45), (13, 'E5', .45), (13.5, 'B4', .45), (14, 'A4', 1.8)]
MAJOR = [(b, {'C5': 'C#5', 'F5': 'F#5'}.get(n, n), d) for b, n, d in MINOR]
AM = [('A2', 'E2', ('A3', 'C4', 'E4')), ('E2', 'B2', ('G#3', 'B3', 'E4')), ('D2', 'A2', ('A3', 'D4', 'F4')), ('E2', 'B2', ('G#3', 'D4', 'E4'))]
AJ = [('A2', 'E2', ('A3', 'C#4', 'E4')), ('E2', 'B2', ('G#3', 'B3', 'E4')), ('D2', 'A2', ('A3', 'D4', 'F#4')), ('E2', 'B2', ('G#3', 'D4', 'E4'))]
def low(nm, k=1): return nm[:-1] + str(int(nm[-1]) - k)


def sneaky(dur):
    """everybody stands very still"""
    s = Seq(118, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        a, b, ch = AM[(q // 4) % 4]; nm = a if q % 2 == 0 else b; s.at(q, pz(nm, 0.32), 0.66, -0.1); s.at(q + .5, K(('sc', ch), lambda: sum(pluck(nf(n), 0.16, 1.0, damp=0.98, bright=0.4, seed=3) for n in ch) / 2.6), 0.26, 0.2); s.at(q + .5, K('sh', lambda: hat(0.3)), 0.07, 0.3)
    for bar in range(0, nb, 16):
        for bt, nm, ln in MINOR: s.at(bar + bt, K(('sm', nm), lambda: marimba(nf(nm), 0.30, 1.0)), 0.34, 0.12); s.at(bar + bt, K(('sr', nm, ln), lambda: reed(nf(low(nm)), ln * s.spb * .7, 0.8)), 0.13, -0.2)
    return fin(s, 0.8, 0.13)


def march(dur):
    s = Seq(112, dur); nb = int(dur / s.spb) + 2
    for q in range(nb): s.at(q, K(('mt', q % 2), lambda: tuba(nf(('A1', 'E2')[q % 2]), 0.22, 1.0)), 0.46); s.at(q + .5, K('ms', lambda: snare(0.5, 200, 0.10)), 0.18); s.at(q + .75, K('mg', lambda: snare(0.3, 220, 0.06)), 0.12)
    for bt, nm, ln in MINOR: s.at(bt, K(('mm', nm, ln), lambda: reed(nf(nm), ln * s.spb * .8, 0.9)), 0.22, 0.1)
    return fin(s, 0.8, 0.12, 0.085)


def town(dur):
    """the hat fits him"""
    s = Seq(128, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        a, b, ch = AJ[(q // 4) % 4]; nm = a if q % 2 == 0 else b; s.at(q, K(('tb', nm), lambda: bassp(nf(nm), 0.32, 1.0)), 0.48); s.at(q + .5, K(('tu', ch), lambda: uke(ch, 0.24, 1.0)), 0.32, -0.2); s.at(q + .5, K('ts', lambda: shaker(0.6)), 0.09, 0.3)
    for bar in range(0, nb, 16):
        for bt, nm, ln in MAJOR: s.at(bar + bt, K(('tx', nm), lambda: xylo(nf(nm) * 2, 0.22, 1.0)), 0.22, 0.15); s.at(bar + bt, K(('tw', nm, ln), lambda: whistle(nf(nm) * 2, ln * s.spb * .9, 0.8)), 0.12, -0.1)
    return fin(s, 0.9, 0.14)


def clock(dur):
    """since March"""
    s = Seq(96, dur); nb = int(dur / s.spb) + 2
    for q in range(nb): s.at(q, K(('ck', q % 2), lambda: tick(q % 2 == 0, 1.0)), 0.30, -0.15 + .3 * (q % 2)); s.at(q, pz(('A2', 'E3')[q % 2], 0.4), 0.34)
    for bt, nm in ((0, 'E5'), (1, 'A5'), (2, 'G#5'), (3, 'E5'), (4, 'F5'), (5, 'D5'), (6, 'E5')): s.at(bt, K(('cm', nm), lambda: mbox(nf(nm), 1.2, 1.0)), 0.34, 0.15)
    return fin(s, 1.4, 0.2, 0.08)


def night(dur):
    s = Seq(84, dur); s.sec(0, pad([nf(n) for n in ('A2', 'E3', 'C4', 'E4')], max(.6, dur), 0.7, 1000, 0.3, 0.3), 0.34)
    for i, nm in enumerate(('A4', 'E5', 'C5', 'A5', 'G#5', 'E5', 'B4', 'E5')): s.at(i * .5, K(('nc', nm), lambda: mbox(nf(nm), 1.0, 0.8)), 0.26, -0.2 + .05 * i)
    return fin(s, 1.9, 0.28, 0.08)


def tiptoe(dur):
    """one foot after the other"""
    s = Seq(104, dur); nb = int(dur / s.spb) + 2; L = ('A2', None, 'C3', None, 'E3', 'D#3', 'E3', None)
    for q in range(nb * 2):
        nm = L[q % 8]
        if nm: s.at(q * .5, pz(nm, 0.30), 0.62, -0.1); s.at(q * .5, K(('tr', nm), lambda: reed(nf(nm), 0.10, 0.8)), 0.16, 0.1)
    for bt, nm in ((1.5, 'A5'), (3.5, 'G#5'), (5.5, 'A5')): s.at(bt, K(('tt', nm), lambda: xylo(nf(nm), 0.14, 0.7)), 0.14, 0.3)
    return fin(s, 0.9, 0.16, 0.085)


def tension(dur):
    """a drone and a heartbeat: he is somewhere"""
    s = Seq(100, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    y = sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('A1', 0), ('A1', .004), ('E2', -.002), ('F2', .001))); bed(s, lp(y, 420) * (0.45 + 0.55 * g) * np.minimum(1, t / 0.25), 0.10)
    f = nf('G#4') * 2 ** (np.floor(g * 4) / 12); tr = 0.5 + 0.5 * lp(np.sign(np.sin(2 * np.pi * 10.5 * t)), 70); v = sum(2 * ((np.cumsum(f * r) / SR) % 1.0) - 1 for r in (1, 1.4142)); bed(s, bp(v, 500, 2600) * tr * (0.2 + 0.8 * g), 0.040)
    for q in range(int(dur / .62) + 1):
        for o, v0 in ((0, 1.0), (.20, .7)): s.sec(q * .62 + o, K(('tk', o), lambda: kick(1.0, 70, 34, 0.34, 0.04)), 0.40 * v0 * (0.6 + 0.4 * q / max(1, dur / .62)))
    return fin(s, 1.4, 0.2, 0.09)


def riser(dur):
    """his eyes are burning: everything climbs until he has to blink"""
    s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / max(dur, .2), 0, 1); on = np.clip((dur - t) / 0.03, 0, 1)
    f = nf('A3') * 2 ** (np.floor(g * 12) / 12); tr = 0.45 + 0.55 * lp(np.sign(np.sin(2 * np.pi * (9 + 8 * g) * t)), 90); y = sum(a * (2 * ((np.cumsum(f * r) / SR) % 1.0) - 1) for r, a in ((1, 1), (1.189, .7), (1.498, .6), (2, .5))); bed(s, lp(y, 2400) * tr * (0.18 + 0.82 * g) * on, 0.085)
    q = 0.0
    while q < dur - .05: s.sec(q, K(('rt', int(q * 10) % 2), lambda: tick(True, 1.0)), 0.10 + 0.22 * q / dur); s.sec(q, K('rk', lambda: kick(1.0, 92, 40, 0.26, 0.15)), 0.20 + 0.26 * q / dur); q += 0.36 + (0.10 - 0.36) * min(1, q / dur)
    bed(s, hp(noise(dur + .3, 'white', seed=6)[:len(t)], 2800) * g ** 2 * on, 0.07)
    return fin(s, 1.0, 0.16, 0.10)


def tickle(dur):
    """a feather comes down"""
    s = Seq(120, dur); n = max(3, int(dur / 0.105)); seq = ('E6', 'D#6', 'D6', 'C#6', 'C6', 'B5', 'C6', 'B5', 'A#5', 'A5', 'G#5', 'A5', 'G#5', 'A5', 'G#5', 'A5')
    for i in range(n): nm = seq[min(i, 11) if i < 12 else 10 + i % 2]; s.sec(i * .105, K(('tf', nm), lambda: xylo(nf(nm), 0.12, 0.8)), 0.24, -0.3 + .6 * (i % 6) / 5); s.sec(i * .105, K(('tl', nm), lambda: flute(nf(nm), 0.10, 0.7)), 0.12)
    for q in range(int(dur / s.spb) + 1): s.at(q, pz(('E3', 'B2')[q % 2], 0.2), 0.40)
    return fin(s, 0.9, 0.16, 0.08)


def shy(dur):
    """the same tune, now we know him"""
    s = Seq(88, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        a, b, ch = AJ[(q // 4) % 4]; s.at(q, K(('hb', a), lambda: bassp(nf(a), 0.6, 1.0)), 0.36)
        for j in range(4): nm = ch[(0, 1, 2, 1)[j]]; s.at(q + j * .5, K(('ha', nm), lambda: harp(nf(nm), 0.8, 1.0)), 0.26, -0.25 + .15 * j)
    for bt, nm, ln in MAJOR: s.at(bt, K(('hm', nm), lambda: mbox(nf(nm) * 2, 1.2, 1.0)), 0.36, 0.15); s.at(bt, K(('hv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 0.6)), 0.10, -0.1)
    return fin(s, 1.6, 0.24, 0.085)


def hurry(dur):
    """three hundred years is a long time to hold it"""
    s = Seq(168, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        a, b, ch = AM[(q // 4) % 4]; nm = a if q % 2 == 0 else b; s.at(q, K(('gt', nm), lambda: tuba(nf(nm), 0.15, 1.0)), 0.44); s.at(q + .5, K(('gu', ch), lambda: uke(ch, 0.13, 1.0)), 0.30, -0.1); s.at(q + .5, K('gc', lambda: hat(0.5)), 0.08, 0.2)
    for bar in range(0, nb, 16):
        for bt, nm, ln in MINOR: s.at(bar + bt, K(('gp', nm), lambda: pluck(nf(nm), 0.16, 1.0, damp=0.98, bright=0.6, seed=5)), 0.42, 0.15); s.at(bar + bt, K(('gx', nm), lambda: xylo(nf(nm) * 2, 0.12, 1.0)), 0.16, 0.25)
    return fin(s, 0.6, 0.1, 0.09)


def beach(dur):
    """and now we live at the beach"""
    s = Seq(126, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        a, b, ch = AJ[(q // 4) % 4]; s.at(q, K(('bb', a, q % 2), lambda: bassp(nf(a if q % 2 == 0 else b), 0.30, 1.0)), 0.46); s.at(q + .5, K(('bu', ch), lambda: uke(ch, 0.22, 1.0, True)), 0.36, -0.2); s.at(q + .25, K('b1', lambda: shaker(0.6)), 0.08, 0.3); s.at(q + .75, K('b2', lambda: shaker(0.9)), 0.11, 0.3); s.at(q + .5, K('bc', lambda: hat(0.5)), 0.05)
    for bt, nm, ln in MAJOR: s.at(bt, K(('bs', nm, ln), lambda: steeldrum(nf(nm), max(.35, ln * s.spb), 1.0)), 0.40, 0.1)
    return fin(s, 1.0, 0.15, 0.10)


SECTIONS = {'sneaky': sneaky, 'march': march, 'town': town, 'clock': clock, 'night': night, 'tiptoe': tiptoe, 'tension': tension, 'riser': riser, 'tickle': tickle, 'shy': shy, 'hurry': hurry, 'beach': beach}
