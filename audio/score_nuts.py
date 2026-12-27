"""Music for 'Nut Town' (the grown-ups' page). Everything is original. One cocky riff in G is dressed up again and again: slap bass and horns
for the bragging town, tubas for the mayor, a music box when the nuts sleep, a walking bass for the police, the whole orchestra when the town
sits on them, a slow-jam saxophone for the balcony, and tubas gone to the dark side when the mom arrives."""
import os, numpy as np, soundfile as sf
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, piano, twang, tuba, xylo, mix2, rim, roll, C
from score_doomsday import organ, aah, mbox
from score_liar import harp, theremin, jaw
from score_tiny import ep, ubass, mute, brush
from score_color import ssaw, bassy, sq, mbx, donk, stomp, clp, revcym, rise, echo, glue
LINES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build', 'nuts', 'lines', '')
RIFF = [(0, .5, 'G3'), (.75, .25, 'G3'), (1, .5, 'Bb3'), (1.5, .5, 'C4'), (2.5, .25, 'Bb3'), (2.75, .25, 'G3'), (3, .5, 'F3'), (3.5, .5, 'G3')]
SONG = [(0, .75, 'G4'), (.75, .25, 'A4'), (1, 1, 'B4'), (2, .5, 'D5'), (2.5, .5, 'C5'), (3, 1, 'B4'), (4, .75, 'E4'), (4.75, .25, 'G4'), (5, 1, 'A4'), (6, .5, 'C5'), (6.5, .5, 'B4'), (7, 1, 'G4')]


def mx(*a):
    n = max(len(q) for q in a); o = np.zeros(n)
    for q in a: o[:len(q)] += q
    return o
def tune(s, notes, b0, inst, g=.5, octave=0, p=0., sc=1.):
    for q, ln, nm in notes: s.at(b0 + q * sc, inst(nf(nm) * 2 ** octave, ln * sc * s.spb), g, p)
def out(s, D=None, rms=.12, wet=.12, tail=1.2):
    y = s.out() + (D.out() if D is not None else 0); w = reverb(hp(y.mean(axis=0), 200), tail, 1.); n = min(y.shape[1], w.shape[-1]); y[:, :n] += wet * (w[:, :n] if w.ndim == 2 else np.stack([w[:n]] * 2)); return norm(y, rms)
def horns(ns, d, b=1.7, v=1.): return sum(brass(nf(n), d, v, b) for n in ns) / max(1.6, len(ns) ** .8)
def pz(f, d=.3): return pluck(f, .32, 1., damp=.985, bright=.55, seed=int(f) % 83)
def fallb(ns, d=.42):
    """a horn chord that slides off a cliff"""
    y = horns(ns, d, 1.9); n = len(y); k = np.concatenate([np.ones(int(n * .45)), 2 ** (-np.linspace(0, 7, n - int(n * .45)) / 12)]); x = np.cumsum(k); return np.interp(x, np.arange(n), y, right=0.) * np.minimum(1, (n - np.arange(n)) / (.08 * SR))
def sax(f, d):
    t = T(d); v = 1 + .012 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .25); sl = 2 ** (-1.4 * np.exp(-t / .045) / 12); ph = 2 * np.pi * np.cumsum(f * v * sl) / SR
    y = sum(np.sin(k * ph) * a for k, a in ((1, 1.), (2, .75), (3, .55), (4, .42), (5, .22), (6, .16), (7, .10), (8, .07))) + .05 * bp(noise(d, seed=int(f) % 97), 1500, 5000); return sat(y * .5, 1.5) * np.minimum(1, np.minimum(t / .03, (d - t) / .07)) * .55
def crowdnut(i=0, hi=False):
    """the town shouting 'Nuts!' (cut out of our own chant line)"""
    def f():
        y, sr = sf.read(LINES + '05_chant.wav', dtype='float32'); y = y if y.ndim == 1 else y.mean(axis=1); return y
    y = C('chant', f); a = (.02, .68, 1.32)[i]; q = y[int(a * SR):int((a + .58) * SR)].astype(np.float64); q = q * np.minimum(1, np.minimum(np.arange(len(q)) / (.008 * SR), (len(q) - np.arange(len(q))) / (.10 * SR))); return q / (np.abs(q).max() + 1e-9) * .8


# ---------------- the town brags: slap bass, clavinet, horns ----------------
def strut(dur, b0=0, bpm=100):
    s, D = Seq(bpm, dur), Seq(bpm, dur); n = int(dur / s.spb) + 1; sw = .06
    B = [(0, 'G1'), (.75, 'G1'), (1.5, 'Bb1'), (2, 'C2'), (2.5, 'C#2'), (2.75, 'D2'), (3.5, 'F1'), (4, 'G1'), (4.75, 'G2'), (5.5, 'D2'), (6, 'C2'), (6.5, 'Bb1'), (7, 'G1'), (7.5, 'F1')]
    for b in range(0, n, 8):
        for q, nm in B: s.at(b + q, C(('sl', nm), lambda: mx(bassp(nf(nm) * 2, .30, 1.) * .55, bassy(nf(nm), .24, 900, 2.4) * .8)), .80)
        for q in (.5, 1.75, 2.25, 3.25, 4.5, 5.75, 6.25, 7.25): s.at(b + q, C('clv', lambda: hp(sq(nf('F4'), .07, .3) + sq(nf('B4'), .07, .3) + sq(nf('D5'), .07, .3), 500) * .4), .34, .35)
        s.at(b + 3.5, C('hs1', lambda: horns(['G4', 'B4', 'D5', 'F5'], .15, 1.9)), .62, -.2); s.at(b + 7.0, C('hs2', lambda: horns(['F4', 'A4', 'C5', 'D#5'], .14, 1.9)), .55, -.2); s.at(b + 7.5, C('hs3', lambda: horns(['G4', 'B4', 'D5', 'F5'], .20, 1.9)), .62, -.2)
    for q in range(n):
        D.at(q, C('dk', donk), .95 if q % 2 == 0 else 0); D.at(q + .75, C('dk', donk), .5 if q % 4 == 2 else 0)
        if q % 2: D.at(q, C('cl', clp), .55)
        for x, v in ((0, .7), (.25 + sw, .35), (.5, .8), (.75 + sw, .4)): D.at(q + x, C(('h', v), lambda: hat(v)), .20, -.3)
        D.at(q + .5, C('shk', lambda: shaker(1.)), .22, .3)
    return s, D
def brag(dur):
    s, D = strut(dur); s.sec(0, C('fb0', lambda: horns(['G3', 'D4', 'G4', 'B4', 'F5'], .30, 2.)), .8); D.sec(0, C('cr', lambda: crash(1., 1.6)), .4)
    s.sec(1.12, C('fb', lambda: fallb(['G4', 'B4', 'D5', 'F5'])), .85); D.sec(1.12, C('jw', lambda: jaw(98., .4, 1.)), .5)
    for b, k in ((4.2, 0), (8.2, 0)): tune(s, [(0, .5, 'G4'), (.75, .25, 'Bb4'), (1, .5, 'C5'), (1.75, .9, 'D5')], b, sax, .42, k, -.15)
    return out(s, D, .13, .07, .8)
def pomp(dur):
    """the mayor's parking spot: tubas in white gloves"""
    s, D = Seq(118, dur), Seq(118, dur)
    for q in range(int(dur / s.spb) + 1):
        s.at(q, C(('tb', q % 4), lambda: tuba(nf(('G2', 'D2', 'B1', 'D2')[q % 4]), .30, 1.)), .85); D.at(q, C('sn', lambda: snare(.7, 220, .12)), .34); D.at(q + .5, C('sn2', lambda: snare(.4, 220, .08)), .28); D.at(q + .75, C('sn2', lambda: snare(.4, 220, .08)), .22)
        s.at(q + .5, C(('ph', q % 4), lambda: horns([('B3', 'D4', 'G4'), ('C4', 'D4', 'F#4'), ('B3', 'D4', 'G4'), ('A3', 'D4', 'F#4')][q % 4], .10, 1.3)), .5)
        if q % 4 == 0: D.at(q, C('tmp', lambda: timpani(nf('G2'), 1., 1.)), .7); D.at(q, C('cr2', lambda: crash(.8, 1.6)), .22)
    tune(s, [(0, .5, 'D5'), (.5, .25, 'D5'), (.75, .25, 'E5'), (1, .75, 'G5'), (2, .5, 'F#5'), (2.5, .5, 'E5'), (3, .5, 'D5'), (3.5, .25, 'B4'), (3.75, .25, 'C5'), (4, 1.0, 'D5'), (5, .3, 'G5')], 0, lambda f, d: brass(f, d * .8, 1., 1.6), .42, 0, .2); return out(s, D, .12, .14)
def drums(dur, hits=(1.26, 2.03)):
    s, D = Seq(100, dur), Seq(100, dur); n = int(dur / .15) + 1; dr = ssaw([nf('G2'), nf('D3'), nf('G3')], dur, 500, .6, .1); s.sec(0, dr * np.linspace(.3, 1, dr.shape[-1]), .5)
    for i in range(n):
        k = i * .15 / max(.2, dur); D.sec(i * .15, C(('tm', i % 4 == 0), lambda: tom(82 if i % 4 == 0 else 118, 1., .3)), (.30 + .55 * k) * (1. if i % 4 == 0 else .55), .3 if i % 2 else -.3)
    for h in hits: D.sec(h, C('stp', stomp), 1.); s.sec(h, C('hh', lambda: horns(['G2', 'G3', 'Bb3', 'D4'], .22, 1.7)), .75); D.sec(h, C('clp', clp), .4)
    return out(s, D, .13, .12)
def chantm(dur, hits=(.10, .74, 1.38)):
    s, D = Seq(100, dur), Seq(100, dur)
    for i, h in enumerate(hits): D.sec(h, C('stp', stomp), 1.); D.sec(h, C('dk', donk), 1.); D.sec(h, C('clp', clp), .6); s.sec(h, C(('ch', i), lambda: horns([('G2', 'G3', 'D4'), ('Bb2', 'Bb3', 'F4'), ('C3', 'C4', 'G4', 'E5')][i], .24, 1.8)), .8)
    a = hits[-1] + .34; n = int(max(0, dur - a) / .045)
    for i in range(n): D.sec(a + i * .045, C('sr', lambda: snare(.8, 230, .09)), .12 + .42 * i / max(1, n))
    if dur - a > .2: D.sec(max(a, dur - .46), revcym(.46), .5)
    return out(s, D, .13, .10)
def holy(dur, hit=.78):
    s = Seq(80, dur); d = max(.3, dur); s.sec(0, aah([nf(x) for x in ('G3', 'D4', 'G4')], min(d, hit + .1), .6), .5); s.sec(min(hit, d * .5), aah([nf(x) for x in ('G3', 'D4', 'G4', 'B4', 'D5', 'A5')], max(.3, d - min(hit, d * .5)), 1.), .95)
    for i, nm in enumerate(('G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6', 'G6')): s.sec(min(hit, d * .5) + i * .035, harp(nf(nm), 1.2, 1.), .34, (i - 5) / 8)
    s.sec(min(hit, d * .5), C('bl', lambda: bell(nf('G5'), 2., 1., .7)), .4); return out(s, None, .12, .25, 2.2)
def awk(dur):
    """two tiny peanuts: tuba, pizzicato and an embarrassed bassoon"""
    s = Seq(88, dur); n = int(dur / s.spb) + 1; B = ['G2', 'D2', 'Eb2', 'D2']
    for q in range(n):
        s.at(q, C(('at', q % 4), lambda: tuba(nf(B[q % 4]), .20, .9)), .75)
        for nm in (('Bb3', 'D4'), ('C4', 'F#4'), ('Bb3', 'Eb4'), ('C4', 'F#4'))[q % 4]: s.at(q + .5, C(('ap', nm), lambda: pz(nf(nm))), .5, .3)
    for b in range(0, n, 8):
        tune(s, [(0, .5, 'G3'), (.5, .25, 'A3'), (.75, .25, 'Bb3'), (1, .7, 'D4'), (2, .25, 'C#4'), (2.25, .25, 'D4'), (2.5, .5, 'Bb3'), (3, .9, 'G3')], b, lambda f, d: reed(f, d * .8, 1.), .55, -1, -.2)
        for q, nm, ln in ((4.5, 'Bb4', .35), (5, 'A4', .35), (5.5, 'Ab4', .35), (6, 'G4', 1.)): s.at(b + q, C(('wa', nm), lambda: mute(nf(nm), ln * s.spb, 1.)), .55, .15)
    return out(s, None, .10, .10, .9)
def love(dur):
    """he washes them, he polishes them, he takes them for walks"""
    s = Seq(104, dur); CH = [('G2', 'D3', 'G3', 'B3', 'D4'), ('E2', 'B2', 'G3', 'B3', 'E4'), ('C2', 'G2', 'E3', 'G3', 'C4'), ('D2', 'A2', 'F#3', 'A3', 'D4')]
    for q in range(int(dur / s.spb / 2) + 1):
        c = CH[q % 4]; s.at(q * 2, C(('lb', c[0]), lambda: ubass(nf(c[0]), 1., 1.)), .5)
        for i, nm in enumerate((c[1], c[2], c[3], c[4])): s.at(q * 2 + i * .5, C(('lp', nm), lambda: piano(nf(nm), 1.1, .8)), .42, (i - 1.5) * .2)
        s.at(q * 2, C(('lv', q % 4), lambda: sum(violin(nf(x), 2 * s.spb, .6) for x in c[2:]) / 2.2), .32)
    tune(s, SONG, 0, lambda f, d: violin(f, d, 1.), .58, 0, -.1); tune(s, SONG, 0, lambda f, d: mbx(f, 1.4), .20, 1, .2)
    for q in range(int(dur / s.spb) + 1): s.at(q + .5, C('sh', lambda: shaker(.6)), .10, .3)
    return out(s, None, .11, .20, 1.8)
def lulla(dur, creep=1.10, grab=1.58):
    s = Seq(84, dur); D = Seq(84, dur)
    for q, ln, nm in SONG[:5]:
        t = q * s.spb * .82
        if t < grab - .25: s.sec(t, mbx(nf(nm) * 2 ** (-.10 * max(0, t - creep) / .3 / 12), 1.4), .55, .1)
    for i, nm in enumerate(('G3', 'D4', 'B3', 'D4')): s.sec(i * s.spb * .41, C(('ll', nm), lambda: mbx(nf(nm), 1.4)), .25, -.2)
    if dur > creep + .1: k = min(dur, grab) - creep; s.sec(creep, mx(violin(nf('F#3'), k, 1.) * .5, violin(nf('G3'), k, 1.) * .5), .55)
    if dur > grab:
        s.sec(grab, sum(brass(nf(x), .9, 1., 1.9) for x in ('G1', 'G2', 'C#3', 'F#3', 'C4')) / 2.4, 1.05); s.sec(grab, sum(violin(nf(x) * 2, .8, 1.) for x in ('F#5', 'G5', 'C#6')) / 2.4, .55); D.sec(grab, C('tim', lambda: timpani(nf('G1') * 2, 1., 1.4)), 1.); D.sec(grab, C('cr3', lambda: crash(1.2, 2.4)), .5); D.sec(grab, C('dk', donk), 1.)
    return out(s, D, .13, .18, 1.6)
def scream(dur):
    s, D = Seq(120, dur), Seq(120, dur); t = T(dur); y = np.zeros(len(t))
    for i, nm in enumerate(('G5', 'Ab5', 'A5', 'C#6', 'D6')): f = nf(nm) * 2 ** (np.minimum(t / .7, 1) * 5 / 12) * (1 + .02 * np.sin(2 * np.pi * (11 + i) * t)); y += np.sin(2 * np.pi * np.cumsum(f) / SR + i) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    s.sec(0, y * .12 * np.minimum(1, t / .05), .7); s.sec(0, sum(brass(nf(x), min(dur, 1.), 1., 1.9) for x in ('G2', 'C#3', 'F#3')) / 2, .7); n = int(dur / .05)
    for i in range(n): D.sec(i * .05, C('tr', lambda: timpani(98, .8, .3)), .18 + .35 * i / max(1, n))
    return out(s, D, .13, .15)
def noir(dur, small=3.20):
    """detective music for a very small crime"""
    s, D = Seq(108, dur), Seq(108, dur); W = ['G2', 'Bb2', 'D3', 'E3', 'Eb3', 'D3', 'C3', 'A2', 'G2', 'A2', 'Bb2', 'B2', 'C3', 'C#3', 'D3', 'F#2']; n = int(dur / s.spb) + 1; q2 = 2 / 3
    for q in range(n):
        s.at(q, C(('nb', W[q % 16]), lambda: ubass(nf(W[q % 16]), .5, 1.)), .80); D.at(q, C('br', lambda: brush(.8)), .24 if q % 2 else .10, .2); D.at(q, C('ht', lambda: hat(.7)), .20, -.3)
        if q % 2: D.at(q + q2, C('ht2', lambda: hat(.45)), .18, -.3)
    for b in range(0, n, 8):
        for q, c in ((1 + q2, ('F3', 'Bb3', 'D4', 'A4')), (5 + q2, ('E3', 'Bb3', 'D4', 'G4'))): s.at(b + q, C(('nv', c), lambda: sum(ep(nf(x), .7, 1.) for x in c) / 2.4), .7, .25)
    for q, ln, nm in ((.33, .3, 'D5'), (.66, .3, 'F5'), (1, .9, 'E5'), (2.3, .3, 'D5'), (2.66, .3, 'Bb4'), (3, 1.4, 'G4'), (7.66, .3, 'Bb4'), (8, .6, 'C5'), (8.66, .3, 'C#5'), (9, 1.2, 'D5')): s.at(q, mute(nf(nm), ln * s.spb, 1.), .55, -.15)
    if dur > small: s.sec(small, C('npl', lambda: sum(piano(nf(x), 1.6, 1.2) for x in ('G1', 'G2', 'Db3')) / 1.8), .9)
    return out(s, D, .11, .16, 1.4)
def sorry(dur):
    s = Seq(66, dur); s.sec(0, pad([nf('G2'), nf('D3'), nf('Bb3')], dur, .8, 900, .3, .4), .5)
    tune(s, [(0, .45, 'D4'), (.45, .3, 'G4'), (.75, .75, 'Bb4'), (1.5, .35, 'A4'), (1.85, .35, 'G4'), (2.2, 1.2, 'F#4')], 0, lambda f, d: brass(f, d * .96, .8, .75), .60, 0, -.1); tune(s, [(0, .75, 'G3'), (.75, .75, 'G3'), (1.5, .7, 'Eb3'), (2.2, 1.2, 'D3')], 0, lambda f, d: violin(f, d, 1.), .5, 0, .2); return out(s, None, .09, .28, 2.2)
def search(dur):
    s, D = Seq(150, dur), Seq(150, dur); n = int(dur / s.spb) + 1
    for q in range(n * 2): nm = ('G2', 'G3', 'D3', 'G3', 'Bb2', 'G3', 'C#3', 'D3')[q % 8]; s.at(q * .5, C(('se', nm), lambda: ssaw([nf(nm)], .10, 2200)), .55, .25 if q % 2 else -.25)
    for q in range(n):
        for x, v in ((0, 1.), (.25, .4), (.5, .7), (.75, .5)): D.at(q + x, C(('ss', v), lambda: snare(v, 230, .10)), .30)
        if q % 2 == 0: D.at(q, C('tmp', lambda: timpani(nf('G2'), 1., 1.)), .55)
    for q, ln, nm in ((0, .5, 'D5'), (.5, .5, 'Eb5'), (1, .5, 'D5'), (1.5, .5, 'Bb4'), (2, 1, 'G4'), (3, .5, 'A4'), (3.5, .5, 'Bb4'), (4, 1, 'C5'), (5, .8, 'C#5')): s.at(q, horns([nm], ln * s.spb * .8, 1.5), .5)
    return out(s, D, .12, .12)
def sneak(dur):
    s, D = Seq(126, dur), Seq(126, dur); P = [(0, 'G2'), (.5, 'Bb2'), (1, 'C#3'), (1.5, 'D3'), (2.5, 'C#3'), (3, 'Bb2'), (3.5, 'A2')]
    for b in range(0, int(dur / s.spb) + 1, 4):
        for q, nm in P: s.at(b + q, C(('sn', nm), lambda: mx(reed(nf(nm), .16, 1.) * .7, pz(nf(nm) * 2) * .7)), .75)
        for q in (1.75, 3.75): s.at(b + q, C('xy', lambda: xylo(nf('G5'), .2, .8)), .22, .3)
        for q in range(4): D.at(b + q, C('rm', lambda: rim(.8)), .22 if q % 2 else .12, .2)
    return out(s, D, .10, .10)
def wonder(dur, up=1.66, low=2.0):
    s = Seq(96, dur)
    for i, nm in enumerate(('G3', 'D4', 'A4', 'B4', 'E5', 'D5', 'B4', 'A4', 'G3', 'D4', 'A4', 'C#5', 'E5', 'G5', 'A5', 'C#6')): s.sec(i * .155, harp(nf(nm), 1.4, 1.), .50, (i % 5 - 2) * .2)
    s.sec(0, aah([nf(x) for x in ('G3', 'D4', 'B4')], min(dur, up + .3), .7), .40)
    if dur > up: s.sec(up, aah([nf(x) for x in ('A3', 'E4', 'C#5', 'E5')], dur - up, 1.), .60); s.sec(up, C('wb', lambda: bell(nf('E6'), 1.6, 1., .6)), .3)
    if dur > low: s.sec(low, C('wsub', lambda: sub808(nf('A1'), 1.1, 1., nf('A2'), .10, 1.8)), .8)
    return out(s, None, .11, .24, 2.)
def grow(dur, hits=(.20, .96, 1.88)):
    s, D = Seq(120, dur), Seq(120, dur); R = [('G1', 'G2', 'D3', 'G3', 'B3'), ('C2', 'C3', 'G3', 'C4', 'E4'), ('Eb2', 'Eb3', 'Bb3', 'Eb4', 'G4', 'Bb4')]; s.sec(0, rise(min(dur, hits[-1]), 200, 9000), .34)
    for i, h in enumerate(hits):
        if h > dur: continue
        s.sec(h, sum(brass(nf(x), .45 + .25 * i, 1., 1.6 + .2 * i) for x in R[i]) / 2.6, .75 + .18 * i); D.sec(h, C('stp', stomp), .8 + .15 * i); D.sec(h, C(('gt', i), lambda: timpani((98, 131, 78)[i], 1., 1.4)), .8 + .2 * i); s.sec(h, C(('gs', i), lambda: sub808(nf(('G1', 'C2', 'Eb1')[i]), .7, 1., nf(('G2', 'C3', 'Eb2')[i]), .06, 2.)), .6 + .2 * i); D.sec(h, C(('gc', i), lambda: crash(.8 + .3 * i, 2.4)), .16 + .16 * i)
    return out(s, D, .13, .14, 1.4)
def epic(dur, go=.58, last=2.50):
    """the whole town is sitting on them"""
    s, D = Seq(100, dur), Seq(100, dur); s.sec(0, sum(violin(nf(x) * 2, min(dur, go + .1), .6) for x in ('D5', 'G5')) / 2, .28); k = max(.2, (last - go) / 3); CH = [('G2', 'D3', 'G3', 'B3', 'D4', 'G4'), ('Eb2', 'Bb2', 'G3', 'Bb3', 'Eb4', 'G4'), ('F2', 'C3', 'F3', 'A3', 'C4', 'F4'), ('G1', 'G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4')]; TOP = ['B4', 'Bb4', 'C5', 'D5']
    for i, c in enumerate(CH):
        t = go + i * k
        if t > dur: break
        d = k + .06 if i < 3 else max(.3, dur - t); s.sec(t, sum(brass(nf(x), d, 1., 1.35) for x in c) / 3.2, .85); s.sec(t, aah([nf(x) for x in c[2:]], d, 1.), .75); s.sec(t, horns([TOP[i]], d, 1.8), .55); D.sec(t, C(('et', i), lambda: timpani((98, 78, 87, 98)[i], 1., 1.4)), .9); D.sec(t, C('ecr', lambda: crash(1., 2.4)), .34 if i in (0, 3) else .14); s.sec(t, C(('eb', i), lambda: bell(nf(TOP[i]) * 2, 2., 1., .6)), .22)
        for j in range(4): D.sec(t + j * k / 4, C('esn', lambda: snare(.8, 220, .12)), .16)
    D.sec(max(0, go - .46), revcym(.46), .55); return out(s, D, .14, .24, 2.2)
def smooth(dur):
    """a balcony, a sunset, a saxophone"""
    s, D = Seq(82, dur), Seq(82, dur); CH = [('G2', 'F#3', 'B3', 'D4', 'A4'), ('E2', 'G3', 'B3', 'D4', 'F#4'), ('A2', 'G3', 'C4', 'E4', 'B4'), ('D2', 'F#3', 'C4', 'E4', 'B4')]
    for q in range(int(dur / s.spb / 2) + 1):
        c = CH[q % 4]
        for x, g in ((0, .9), (1.25, .5)): s.at(q * 2 + x, C(('sm', q % 4, x), lambda: sum(ep(nf(n), 1.3, 1.) for n in c[1:]) / 2.2), g * .75, .15)
        s.at(q * 2, C(('sbs', c[0]), lambda: sub808(nf(c[0]), .7, .9)), .55); s.at(q * 2 + 1.5, C(('sb2', c[0]), lambda: sub808(nf(c[0]), .35, .8)), .4); D.at(q * 2, C('kk', lambda: kick(.8, 110, 46, .3, .2)), .6); D.at(q * 2 + 1, C('snap', lambda: mx(rim(1.) * .6, clap(.6, .14) * .6)), .55, .1)
    for q in range(int(dur / s.spb * 2) + 1): D.at(q * .5, C('sht', lambda: hat(.4)), .13, -.3)
    tune(s, [(.25, .25, 'D4'), (.5, .25, 'E4'), (.75, 1.1, 'F#4'), (2, .25, 'E4'), (2.25, .25, 'D4'), (2.5, 1.0, 'B3'), (3.75, .25, 'C4'), (4, .25, 'D4'), (4.25, .25, 'E4'), (4.5, .9, 'G4'), (5.5, .5, 'F#4'), (6, 1.3, 'E4')], 0, sax, .60, 0, -.12); return out(s, D, .11, .22, 1.8)
def party(dur):
    s, D = Seq(120, dur), Seq(120, dur); n = int(dur / s.spb) + 1
    for q in range(n):
        D.at(q, C('dk', donk), 1.05); D.at(q + .5, C('oh', lambda: hat(1., True)), .30, .2)
        if q % 2: D.at(q, C('cl', clp), .6)
        s.at(q, C(('pc', q % 4 // 2), lambda: ssaw([nf(x) for x in (('G3', 'B3', 'D4', 'G4') if q % 4 < 2 else ('F3', 'A3', 'C4', 'F4'))], .20, 5000)), .62); s.at(q + .5, C(('pc2', q % 4 // 2), lambda: ssaw([nf(x) for x in (('G3', 'B3', 'D4', 'G4') if q % 4 < 2 else ('F3', 'A3', 'C4', 'F4'))], .14, 5000)), .5)
        for x in (0, .5, .75): s.at(q + x, C(('pb', x), lambda: bassy(nf('G1'), .16, 900, 2.6)), .8)
        if q % 4 < 3: s.at(q, C(('cn', q % 3), lambda: crowdnut(q % 3)), .95)
    D.sec(0, C('cr', lambda: crash(1., 1.6)), .45); return out(s, D, .14, .08, .8)
def west(dur):
    s = Seq(80, dur); dr = ssaw([nf('G1'), nf('G2')], dur, 420, .10, .1); s.sec(0, dr * (1 + .5 * np.sin(2 * np.pi * 9 * np.arange(dr.shape[-1]) / SR)), .75); s.sec(0, C('wch', lambda: chime(nf('G3'), 3., 1.)), .55)
    for t, ln, nm in ((.10, .16, 'D5'), (.26, .16, 'G5'), (.42, .55, 'Bb5')): s.sec(t, whistle(nf(nm), ln, 1.), .42, .1)
    s.sec(.10, C('wt', lambda: twang(nf('G2'), .9, 1.)), .5); return out(s, None, .10, .30, 2.4)
def mom(dur, hit=.57):
    s, D = Seq(100, dur), Seq(100, dur)
    for i, t in enumerate((0., .19, .38)): D.sec(t, C('stp', stomp), .7 + .15 * i); s.sec(t, tuba(nf(('G1', 'Ab1', 'A1')[i]) * 2, .18, 1.), .8)
    s.sec(0, rise(min(dur, hit), 120, 3000), .28)
    if dur > hit: d = dur - hit; s.sec(hit, sum(brass(nf(x), d, 1., 1.9) for x in ('G1', 'G2', 'Db3', 'G3', 'Bb3', 'E4')) / 2.6, 1.1); s.sec(hit, aah([nf(x) for x in ('G3', 'Bb3', 'Db4', 'E4')], d, 1.), .6); s.sec(hit, C('msub', lambda: sub808(nf('G0') * 2, 1., 1., nf('G2'), .08, 2.4)), 1.); D.sec(hit, C('mt', lambda: timpani(65, 1.2, 1.4)), 1.1); D.sec(hit, C('mc', lambda: crash(1.3, 2.4)), .5); D.sec(hit, C('dk', donk), 1.)
    return out(s, D, .15, .20, 1.8)
def heart2(dur):
    s = Seq(66, dur); n = int(dur / .9) + 1
    for i in range(n): s.sec(i * .9, C('hb', lambda: lp(kick(1., 80, 40, .3, .05), 200)), 1.); s.sec(i * .9 + .22, C('hb', lambda: lp(kick(1., 80, 40, .3, .05), 200)), .6)
    s.sec(0, violin(nf('G5'), dur, .5), .16); return out(s, None, .07, .15)
def grab(dur, hit=.35, up=.71, land=1.17):
    """the big hand; then the riff gets the last word"""
    s, D = Seq(100, dur), Seq(100, dur); s.sec(0, rise(min(dur, hit), 200, 9000), .4)
    if dur > hit: s.sec(hit, sum(brass(nf(x), .34, 1., 1.9) for x in ('G1', 'G2', 'Db3', 'G3', 'C4')) / 2.4, 1.); D.sec(hit, C('stp', stomp), 1.1); D.sec(hit, C('mt', lambda: timpani(65, 1.2, 1.4)), 1.); D.sec(hit, C('cr', lambda: crash(1., 1.6)), .4)
    if dur > up: t = T(.40); f = nf('G2') * 2 ** (t / .40 * 3); s.sec(up, mx(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .3) * .5, .3 * horns(['G3'], .40, 1.6)), .6)
    if dur > land:
        for x, nm, d in ((0.02, 'G2', .12), (.17, 'Bb2', .12), (.32, 'C3', .30)): s.sec(land + x, mx(tuba(nf(nm), d, 1.) * .9, bassp(nf(nm), d, 1.) * .5), .9); s.sec(land + x, horns([nm.replace('2', '4').replace('3', '5'), 'G4'], d, 1.7), .45); D.sec(land + x, C('sn', lambda: snare(.7, 220, .12)), .5)
        D.sec(land + .32, C('cl', clp), .7); D.sec(land + .32, C('dk', donk), 1.); D.sec(land + .32, C('crs', lambda: crash(.8, 1.6)), .3)
    return out(s, D, .14, .12, 1.)
def tension(dur): return west(dur)
def riser(dur): return grow(dur, (.18, dur * .45, max(.3, dur - .6)))


SECTIONS = dict(brag=brag, pomp=pomp, drums=drums, chantm=chantm, holy=holy, awk=awk, love=love, lulla=lulla, scream=scream, noir=noir, sorry=sorry, search=search, sneak=sneak, wonder=wonder, grow=grow, epic=epic, smooth=smooth, party=party, west=west, mom=mom, heart2=heart2, grab=grab, tension=tension, riser=riser)
