"""Quiet music for 'every house here has a genie, and mine never takes off his headphones'. The words lead, the music only colours the scenes.
One small original tune: over the desert street on a plucked string with a hand drum, as a fat tuba for the mouse,
in time with the hops (one hop = one beat), and the same notes in a bright major when the genie finally listens.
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


def pz(nm, d=0.24, br=0.5): return K(('pz', nm, d, br), lambda: pluck(nf(nm), d, 1.0, damp=0.988, bright=br, seed=int(nf(nm)) % 91))
def doum(): return K('doum', lambda: kick(1.0, 108, 62, 0.20, 0.05))
def tek(v=1.0): return K(('tek', v), lambda: hp(snare(0.5 * v, 320, 0.05), 900))
def fin(s, dec, mix, rms=0.095): return norm(reverb(s.out().mean(axis=0), dec, mix), rms)
def low(nm, k=1): return nm[:-1] + str(int(nm[-1]) - k)


TUNE = [(0, 'D5', .9), (1, 'D#5', .45), (1.5, 'F#5', .45), (2, 'G5', .9), (3, 'F#5', .45), (3.5, 'D#5', .45), (4, 'D5', 1.4), (5.5, 'C5', .45), (6, 'D5', .9), (7, 'A4', .9),
        (8, 'D5', .9), (9, 'D#5', .45), (9.5, 'F#5', .45), (10, 'A5', .9), (11, 'G5', .45), (11.5, 'F#5', .45), (12, 'D#5', .45), (12.5, 'F#5', .45), (13, 'D#5', .9), (14, 'D5', 1.8)]
BRIGHT = [(b, {'D#5': 'E5', 'C5': 'C#5'}.get(n, n), d) for b, n, d in TUNE]
CH = [('D2', 'A2', ('A3', 'D4', 'F#4')), ('D2', 'A2', ('A3', 'D4', 'F#4')), ('D#2', 'A#2', ('A#3', 'D#4', 'G4')), ('D2', 'A2', ('A3', 'C4', 'F#4'))]
CB = [('D2', 'A2', ('A3', 'D4', 'F#4')), ('G2', 'D2', ('B3', 'D4', 'G4')), ('A2', 'E2', ('A3', 'C#4', 'E4')), ('D2', 'A2', ('A3', 'D4', 'F#4'))]


def street(dur):
    """a sunny street, a genie on every teapot"""
    s = Seq(122, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        a, b, ch = CH[(q // 4) % 4]; s.at(q, K(('sb', a, b, q % 2), lambda: bassp(nf(a if q % 2 == 0 else b), 0.30, 1.0)), 0.42)
        for o, d, g in (((0, 'd', .50), (.5, 't', .20)) if q % 4 == 0 else ((.0, 'n', 0), (.5, 't', .22)) if q % 4 == 1 else ((0, 'd', .42), (.75, 't', .10)) if q % 4 == 2 else ((0, 't', .24), (.5, 't', .10))):
            if d != 'n': s.at(q + o, doum() if d == 'd' else tek(), g, 0.12 if d == 't' else -0.05)
        s.at(q + .5, K(('su', ch), lambda: uke(ch, 0.18, 1.0)), 0.20, -0.25); s.at(q + .5, K('ss', lambda: shaker(0.6)), 0.07, 0.3); s.at(q + .25, K('s2', lambda: shaker(0.35)), 0.05, 0.3)
    for bar in range(0, nb, 16):
        for bt, nm, ln in TUNE: s.at(bar + bt, pz(nm, max(.24, ln * .42), 0.75), 0.50, 0.12); s.at(bar + bt + .25, pz(nm, 0.16, 0.6), 0.16, 0.2) if ln > .8 else None; s.at(bar + bt, K(('sf', nm, ln), lambda: flute(nf(nm), ln * s.spb * .85, 0.7)), 0.10, -0.2)
    return fin(s, 0.8, 0.13)


def tiptoe(dur):
    """up on the roof, close to his ear"""
    s = Seq(110, dur); nb = int(dur / s.spb) + 2; L = ('D2', None, 'F#2', None, 'A2', 'G#2', 'A2', None)
    for q in range(nb * 2):
        nm = L[q % 8]
        if nm: s.at(q * .5, pz(nm, 0.30), 0.66, -0.1); s.at(q * .5, K(('tr', nm), lambda: reed(nf(low(nm, -1)), 0.10, 0.8)), 0.15, 0.1)
    for bt, nm in ((1.5, 'D6'), (3.5, 'C#6'), (5.5, 'D6')): s.at(bt, K(('tt', nm), lambda: xylo(nf(nm), 0.14, 0.7)), 0.14, 0.3)
    return fin(s, 0.9, 0.16, 0.085)


def mouse(dur):
    """the same tune, now very big and very slow"""
    s = Seq(104, dur); nb = int(dur / s.spb) + 2
    for q in range(nb): a, b, ch = CH[(q // 4) % 4]; s.at(q, K(('mt', a, b, q % 2), lambda: tuba(nf(a if q % 2 == 0 else b), 0.24, 1.0)), 0.46); s.at(q + .5, K(('mu', ch), lambda: uke(ch, 0.14, 1.0)), 0.20, -0.2); s.at(q + .5, tek(), 0.10, 0.2)
    for bt, nm, ln in TUNE: s.at(bt, K(('mr', nm, ln), lambda: reed(nf(low(nm)), ln * s.spb * .8, 0.9)), 0.24, 0.1); s.at(bt, K(('mx', nm), lambda: xylo(nf(nm) * 2, 0.10, 0.8)), 0.12, 0.3)
    return fin(s, 0.8, 0.13, 0.09)


def hops(dur):
    """one beat = one hop of the mouse (0.68 s)"""
    s = Seq(60 / 0.68, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        a, b, ch = CB[q % 4]; s.at(q, K(('ht', a), lambda: tuba(nf(a), 0.26, 1.0)), 0.44); s.at(q, doum(), 0.40)
        for o in (.25, .5, .75): s.at(q + o, K(('hu', ch), lambda: uke(ch, 0.12, 1.0)), 0.24, -0.15)
        s.at(q + .5, tek(), 0.22, 0.15)
    for bt, nm, ln in BRIGHT: s.at(bt * .5, K(('hx', nm), lambda: xylo(nf(nm) * 2, 0.14, 1.0)), 0.26, 0.15); s.at(bt * .5, K(('hw', nm, ln), lambda: whistle(nf(nm) * 2, ln * s.spb * .42, 0.8)), 0.12, -0.1)
    return fin(s, 0.7, 0.12)


def gentle(dur):
    """he is a very friendly genie"""
    s = Seq(92, dur); nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        a, b, ch = CB[(q // 2) % 4]; s.at(q, K(('gb', a), lambda: bassp(nf(a), 0.6, 1.0)), 0.36)
        for j in range(4): nm = ch[(0, 1, 2, 1)[j]]; s.at(q + j * .5, K(('gh', nm), lambda: harp(nf(nm), 0.8, 1.0)), 0.26, -0.25 + .15 * j)
    for bt, nm, ln in BRIGHT: s.at(bt, K(('gm', nm), lambda: mbox(nf(nm) * 2, 1.1, 1.0)), 0.36, 0.15); s.at(bt, K(('gv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 0.6)), 0.08, -0.1)
    return fin(s, 1.5, 0.22, 0.085)


def tension(dur):
    """a low drone and a heartbeat"""
    s = Seq(100, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    y = sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('D2', 0), ('D2', .004), ('A1', -.002), ('D#2', .001))); bed(s, lp(y, 460) * (0.45 + 0.55 * g) * np.minimum(1, t / 0.25), 0.10)
    f = nf('A4') * 2 ** (np.floor(g * 4) / 12); tr = 0.5 + 0.5 * lp(np.sign(np.sin(2 * np.pi * 9.5 * t)), 70); v = sum(2 * ((np.cumsum(f * r) / SR) % 1.0) - 1 for r in (1, 1.0595)); bed(s, bp(v, 500, 2400) * tr * (0.2 + 0.8 * g), 0.036)
    for q in range(int(dur / .58) + 1):
        for o, v0 in ((0, 1.0), (.19, .7)): s.sec(q * .58 + o, K(('tk', o), lambda: kick(1.0, 72, 36, 0.32, 0.04)), 0.40 * v0 * (0.6 + 0.4 * q / max(1, dur / .58)))
    return fin(s, 1.4, 0.2, 0.09)


def riser(dur):
    """he fills his lungs: everything climbs"""
    s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / max(dur, .2), 0, 1); on = np.clip((dur - t) / 0.03, 0, 1)
    f = nf('D3') * 2 ** (np.floor(g * 14) / 12); tr = 0.45 + 0.55 * lp(np.sign(np.sin(2 * np.pi * (8 + 8 * g) * t)), 90); y = sum(a * (2 * ((np.cumsum(f * r) / SR) % 1.0) - 1) for r, a in ((1, 1), (1.26, .7), (1.498, .6), (2, .5))); bed(s, lp(y, 2300) * tr * (0.18 + 0.82 * g) * on, 0.085)
    q = 0.0
    while q < dur - .05: s.sec(q, tek(), 0.12 + 0.24 * q / dur); s.sec(q, doum(), 0.20 + 0.26 * q / dur); q += 0.34 + (0.11 - 0.34) * min(1, q / dur)
    bed(s, hp(noise(dur + .3, 'white', seed=9)[:len(t)], 2800) * g ** 2 * on, 0.06)
    return fin(s, 1.0, 0.16, 0.10)


SECTIONS = {'street': street, 'tiptoe': tiptoe, 'mouse': mouse, 'hops': hops, 'gentle': gentle, 'tension': tension, 'riser': riser}
