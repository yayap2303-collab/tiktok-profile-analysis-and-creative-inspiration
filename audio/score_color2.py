"""Music for 'The Boy With One Color', part two (the champion's tower). 140 BPM, G minor, everything written for this story.
Grandma's music-box tune from part one comes back as a champion's fanfare, three doors have three songs of eight beats each
(a robot with a vocoder, a break-beat for the headspin, an anthem for the only move he knows), and when the last colour is
taken the music is not faded: it is switched off, and only what you can FEEL is left."""
import numpy as np
import score_color as SC
SC.SPB = 60 / 140.0; SC.BAR = 4 * SC.SPB
from score_color import *
from score_doomsday import aah
from score_liar import harp, theremin
from score_storm import violin, bassp, roll, mix2
from score_tiny import ep, ubass, mute, brush
import song_color2 as S2, sing as SG
SPB = 60 / 140.0; BAR = 4 * SPB
SONGS = {'song1': -1.5, 'song2': -1.0, 'song3': -0.5}         # level against the narration (dB)
AM, FM, CM, GM = SC.CH
def ramp(y, a, b): return y * np.linspace(a, b, y.shape[-1])
def Q(dur, shift=0.0): return Seq(140, dur, shift), Seq(140, dur, shift)
def end_grid(dur, t): return t - int(t / SPB) * SPB             # shift that puts a beat exactly on time t
def finish(s, D, rms, wet=.12, room=1.2): return norm(reverb((s.out() + D.out()).mean(axis=0), room, wet), rms) if wet else norm(s.out() + D.out(), rms)
def low(y, fc): return np.stack([lp(lp(q, fc), fc) for q in y])
def hit(s, D, t, ns=('A1', 'A2', 'E3', 'A3', 'C4'), v=1.0, d=.5, cr=1.6):
    s.sec(t, C(('hb', ns, d), lambda: sum(brass(N(n), d, 1.0, 1.9) for n in ns) / 2.2), v); s.sec(t, C(('hs', ns[0]), lambda: sub808(N(ns[0]), .8, 1.0, glide_from=N(ns[0]) * 2, glide=.05, drive=2.4)), .9 * v); D.sec(t, C('dk', donk), 1.1 * v)
    if cr: D.sec(t, C(('cr', cr), lambda: crash(1.0, cr)), .45 * v)


# ---------------- voices ----------------
def lead(k, crowd=0.5, hi=0.16):
    """sung line with doubles, an octave layer and a small room; stereo and its lead-in"""
    key = ('v2', k, crowd, hi)
    if key not in SC._h:
        y, L = S2.vocal(k); f0, sp, ap = SG.analyse(y.astype(np.float64)); o = SG.pw.synthesize(f0 * 2, sp, ap, SR, SG.FP * 1000).astype(np.float32); lo = SG.pw.synthesize(f0 / 2, sp, ap, SR, SG.FP * 1000).astype(np.float32)
        z = SG.stack([(y, 0.95, 0, 0, 0), (y, .30, -.85, .013, 9), (y, .30, .85, .021, -10), (o, hi, .35, .006, 0), (lo, .16, -.3, .004, 0), (y, .16 * crowd, -.6, .030, -26), (y, .16 * crowd, .6, .036, 24)]); w = reverb(hp(z.mean(axis=0), 300), 1.2, 1.0, pre=.03); n = max(z.shape[1], w.shape[1]); q = np.zeros((2, n)); q[:, :z.shape[1]] += z; q[:, :w.shape[1]] += .09 * w; SC._h[key] = (q, L)
    return SC._h[key]
def robot(k):
    """vocoder: the singer opens 24 little gates, saws on the same notes (plus fifth and octaves) go through them"""
    key = ('vc', k)
    if key not in SC._h:
        y, L = S2.vocal(k); y = np.asarray(y, dtype=float); n = len(y); f0, sp, ap = SG.analyse(y); g = np.where(f0 > 0)[0]; m = np.interp(np.arange(len(f0)), g, n2m_(f0[g])); m = np.round(m + 2) - 2; f = mtof(np.interp(np.arange(n) / SR, np.arange(len(m)) * SG.FP, m))
        out = np.zeros((2, n)); r = np.random.default_rng(3); ns = hp(r.standard_normal(n), 2500) * .35
        for ch, dt in ((0, .996), (1, 1.004)):
            ph = np.cumsum(f * dt) / SR; car = sum(a * (2 * ((ph * q) % 1.0) - 1) for q, a in ((1, 1.0), (.5, .8), (1.4983, .45), (2, .5), (.25, .4))) * .5 + ns; e = np.geomspace(110, 9800, 25)
            for a, b in zip(e, e[1:]): c = bp(y, a, b); env = np.maximum(0, lp(np.abs(c), 38)); q = bp(car, a, b); out[ch] += q * env / (np.sqrt(np.mean(q ** 2)) + 1e-9)
        out = out / (np.percentile(np.abs(out), 99.8) + 1e-9); out = np.stack([sat(q * 1.1, 1.5) for q in out]) * .80 + .42 * y / (np.abs(y).max() + 1e-9); w = reverb(hp(out.mean(axis=0), 400), .8, 1.0); z = np.zeros((2, max(n, w.shape[1]))); z[:, :n] += out; z[:, :w.shape[1]] += .06 * w; SC._h[key] = (z, L)
    return SC._h[key]
def n2m_(f): return 69 + 12 * np.log2(np.maximum(f, 1e-6) / 440)
def sing_at(V, beat, zl, g=1.0): z, L = zl; t = beat * SPB - L; V.sec(max(0, t), z[:, int(max(0, -t) * SR):], g)
def bleep(f, d=.09): t = T(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .012) * .5


# ---------------- WRONG MOVE ----------------
def hook(dur):
    s, D = Q(dur); K = groove(s, D, 1, [AM])
    for q, ln, nm in TUNE[0]: s.at(q, C(('bh', nm), lambda: sq(N(nm) * 2, SPB * .4, .5, 6500)), .62, .1)
    return master(s, D, K, max(dur, .6), rms=.15)
def tower(dur, dance=2.29, one=3.50):
    """the tower: a giant wakes up. The beat only starts on the word DANCE, and it stops on the word ONE"""
    s, D = Q(dur); hit(s, D, 0, v=.85); ar = ['A4', 'C5', 'E5', 'A5', 'C6', 'A5', 'E5', 'C5']
    for i in range(int(dance / (SPB / 4))): t = i * SPB / 4; s.sec(t, C(('pa', ar[i % 8]), lambda: bell(N(ar[i % 8]), .5, 1.0, 1.0)), .12 + .16 * i * SPB / 4 / dance, .7 * np.sin(i))
    for t in (.72, 1.25): hit(s, D, t, ('F1', 'F2', 'C3', 'A3'), .38, .4, 0)
    p = pad([N(n) for n in ('A2', 'E3', 'A3', 'C4')], dance, 1.0, 1400, .5, .1); s.sec(0, p, .45); D.sec(max(0, dance - .8), rise(.78), .5); g, G = Seq(140, dur), Seq(140, dur); n = int((one - dance) / SPB)
    for q in range(n + 1):
        t = dance + q * SPB
        if t > one - .05 or t > dur: break
        D.sec(t, C('dk', donk), 1.0); D.sec(t + SPB / 2, C('oh', lambda: hat(1.0, True)), .34, .2); s.sec(t + SPB / 2, C('hyb2', lambda: bassy(N('A2'), SPB * .4)), .8); s.sec(t, C('tw', lambda: ssaw([N(x) for x in ('A3', 'C4', 'E4', 'A4')], .16, 5600)), .8)
        if q % 2: D.sec(t, C('cl', clp), .6)
    if dur > one: s.sec(one, C('mr1', lambda: marimba(N('A4'), .5, 1.0)), 1.0); s.sec(one + .2, C('mr2', lambda: marimba(N('D#4'), .5, 1.0)), .7)
    return finish(s, D, .125, .10)
def theft(dur, stole=.62, gran_=2.34):
    """down the straw: everything slides up into his tower; grandma's tune is the last thing to go"""
    s, D = Q(dur); hit(s, D, .02, ('A1', 'A2', 'C3'), .8, .4, 0); hit(s, D, stole, ('F1', 'F2', 'C3', 'A3'), .9, .5, 1.6); n = int(1.55 * SR); t = np.arange(n) / SR; f = N('A2') * 2 ** ((t / 1.55) ** 1.4 * 2.6)
    for k, (m, pn) in enumerate(((1, -.6), (1.4983, .6), (2.006, 0))): s.sec(stole + .12, lp(2 * ((np.cumsum(f * m) / SR) % 1.0) - 1, 3800) * np.minimum(1, t / .2) * np.minimum(1, (1.55 - t) / .06), .16, pn)
    for i in range(18): u = i / 18; s.sec(stole + .2 + 1.3 * u, C(('tb', i), lambda: bell(N('A4') * 2 ** (i / 6), .4, 1.0, 1.0)), .22, .8 * np.sin(i * 1.7))
    if dur > gran_ + .2:
        for i, (q, nm) in enumerate(((0, 'A3'), (.5, 'C4'), (1, 'D4'))): s.sec(gran_ + q * SPB * .55, mbx(N(nm) * 4), .8, 0)
        d = max(.3, dur - gran_ - .42); t = T(d); y = np.sin(2 * np.pi * np.cumsum(N('E4') * 2 * 2 ** (1.6 * (t / d) ** 2) * (1 + .02 * np.sin(2 * np.pi * 9 * t))) / SR) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .2 + .02); s.sec(gran_ + .40, y, .30)
    return finish(s, D, .11, .16, 1.6)
def robotq(dur):
    """a robot that has read about robots"""
    s, D = Q(dur, .05); b = 0; L = [(0, 'A3'), (1, 'E3'), (1.5, 'E3'), (2, 'A3'), (3, 'G3'), (3.5, 'G#3'), (4, 'A3'), (5, 'D#3'), (5.5, 'D3')]
    for q, nm in L: s.at(q, C(('pz', nm), lambda: pluck(N(nm), .35, 1.0, damp=.986, bright=.5, seed=3)), .9, -.1); s.at(q, C(('ot', nm), lambda: oompah([N(nm)], .14)), .5)
    for q, nm in ((.5, 'C5'), (.75, 'A4'), (2.5, 'D#5'), (2.75, 'A4'), (4.5, 'C5'), (4.75, 'F#5')): s.at(q, C(('bl', nm), lambda: bleep(N(nm) * 2)), .55, .3 * (-1) ** int(q * 4))
    for q in range(6): D.at(q + .5, C('rmh', lambda: hat(.8)), .22, .2); D.at(q, C('cb8', lambda: sq(560, .07, .5, 3000) + .7 * sq(845, .07, .5, 3000)), .20, -.3)
    return finish(s, D, .085, .10, .7)
def threat(dur):
    s, D = Q(dur); d = max(.3, dur - .02); D.sec(0, rise(d, 300, 10000), .8); m = int(d / .07)
    for i in range(m): D.sec(i * .07, C('sr2', lambda: snare(.8, 220, .10)), .06 + .34 * (i / m) ** 2); s.sec(i * .07, C('tmp', lambda: timpani(N('A1'), .8, .4)), .10 + .24 * (i / m))
    for nm, g in (('A4', .22), ('A#4', .22), ('E5', .12)): v = violin(N(nm), d, .9); s.sec(0, ramp(v, .1, 1.), g)
    return finish(s, D, .12, .08)
def caught(dur):
    s, D = Q(dur); hit(s, D, 0, ('A1', 'A2', 'E3', 'A3', 'E4'), 1.1, .5, 2.4); D.sec(0, C('stp', stomp), .8)
    if dur > .5: v = violin(N('E5'), dur - .1, .8); s.sec(.08, ramp(v, .5, .15), .16); v = violin(N('A5'), dur - .1, .8); s.sec(.08, ramp(v, .5, .15), .10)
    return finish(s, D, .10, .22, 1.9)
def hero(dur, him=2.21, him2=None):
    """the music box was a champion's fanfare all along"""
    s, D = Q(dur, .30); K = []
    for q in range(6):
        t = .30 + q * SPB
        if t > him - .1: break
        D.at(q, C('dk', donk), .85); D.at(q + .5, C('hsn', lambda: snare(.8, 200, .12)), .34); D.at(q + .75, C('hsn', lambda: snare(.8, 200, .12)), .26)
        if q % 2: D.at(q, C('cl', clp), .55)
    for b, bar in enumerate((TUNE[0], TUNE[2])):
        for q, ln, nm in bar:
            t = .30 + (b * 4 + q) * SPB
            if t < him - .06: s.sec(t, C(('hr', nm, ln), lambda: sum(brass(N(nm) * m, SPB * min(ln, 1) * .95, 1.0, 1.7) * g for m, g in ((1, 1.0), (2, .5), (.5, .5))) / 1.5), .85); s.sec(t, C(('hm', nm), lambda: mbx(N(nm) * 4)), .5, .2)
    for q, ch in ((0, ('A2', 'E3', 'A3', 'C4')), (4, ('C3', 'G3', 'C4', 'E4'))): s.at(q, C(('hc', ch), lambda: ssaw([N(n) for n in ch], BAR * .9 if q == 0 else .5, 2600, atk=.02)), .55)
    D.sec(.28, C(('cr', 1.6), lambda: crash(1.0, 1.6)), .4); hit(s, D, him, ('A1', 'A2', 'D#3', 'A3', 'C4'), 1.1, .55, 1.6)
    return finish(s, D, .125, .12)
def deafm(dur, cant=.74):
    """the speaker plays his favourite beat; then we hear it the way she does"""
    d = max(dur, 1.0); s, D = Q(d); K = groove(s, D, 2, [AM, FM], hats=1.1)
    for b in (0, 1):
        for q, ln, nm in TUNE[b]: s.at(b * 4 + q, C(('bh', nm), lambda: sq(N(nm) * 2, SPB * .4, .5, 6500)), .55, .1)
    y = master(s, D, K, d, rms=.13); n = y.shape[1]; m = low(y, 210) * 1.2; t = np.arange(n) / SR; k = np.clip((t - cant) / .14, 0, 1); z = y * (1 - k) + m * k * np.clip(1.25 - (t - cant) / (d - cant + .1), .3, 1); return z
def deal(dur, legs=2.28, taps=2.97):
    """you be my ears, I'll be your legs: a promise, then a run-up, then only the taps"""
    s, D = Q(dur); box(s, [(0, TUNE[0]), (1, TUNE[1])], 1.0, .55, .05); sh = end_grid(dur, dur - .05)
    s.sec(0, pad([N(n) for n in ('F2', 'C3', 'A3', 'C4')], legs, 1.0, 1300, .3, .2), .55); s.sec(legs, pad([N(n) for n in ('A2', 'E3', 'A3', 'E4')], max(.3, taps - legs), 1.0, 1900, .08, .08), .7)
    for i in range(5): t = legs - .02 + i * .14; D.sec(t, C('stp', stomp), .30 + .12 * i) if t < taps - .05 else None
    if dur > taps + .4: D.sec(taps, rise(dur - .06 - taps, 500, 9000), .42)
    return finish(s, D, .085, .22, 1.8)


# ---------------- door one: the robot ----------------
def song1(dur):
    s, D, V = Seq(140, dur), Seq(140, dur), Seq(140, dur); K = []
    for q in range(8):
        D.at(q, C('dk', donk), 1.0); K.append(q * SPB)
        if q % 2: D.at(q, C('cl', clp), .72)
        for x in (.25, .5, .75): D.at(q + x, C('hh8', lambda: hat(.8)), .22 if x != .5 else .36, .25)
        r = N('A2' if q < 4 else 'F2' if q < 6 else 'G2')
        for x, m in ((0, 1), (.5, 1), (.75, 2)): s.at(q + x, C(('rb', round(r * m)), lambda: bassy(r * m, SPB * .20, 900, 2.8)), .85)
    ar = ['A4', 'E5', 'A5', 'E5', 'C5', 'E5', 'G5', 'E5']
    for i in range(32): nm = ar[(i * 5) % 8]; s.at(i * .25, C(('ra', nm), lambda: sq(N(nm), SPB * .12, .25, 5200)), .24, .6 * (-1) ** i)
    for b in (0, 4):
        for q, ch in ((0, ('A3', 'E4', 'A4')), (1, ('C4', 'E4', 'A4'))): s.at(b + q, C(('rs', ch), lambda: ssaw([N(n) for n in ch], SPB * .30, 4600)), 1.0)
    for q, nm in ((2, 'A5'), (2.5, 'A4'), (3, 'A5')): s.at(q, C(('be', nm), lambda: bleep(N(nm), .13) + .5 * bleep(N(nm) * 2, .13)), .75, .5 if nm == 'A5' else -.5)
    for b, k in ((0, 'r1'), (4, 'r2')): sing_at(V, b, robot(k), 1.0)
    for i in range(6): D.at(7.25 + i * .125, C('sr3', lambda: snare(.8, 230, .10)), .18 + .07 * i)
    if dur > 8 * SPB: D.at(8, C('dk', donk), 1.0); s.at(8, C('re', lambda: ssaw([N(n) for n in ('A3', 'C4', 'E4', 'A4')], .3)), 1.0)
    return master(s, D, K, dur, V, .28, .16)
def win(dur):
    s, D = Q(dur); s.sec(0, C('wch', lambda: sum(brass(N(n), .7, 1.0, 1.6) for n in ('C3', 'G3', 'C4', 'E4', 'G4')) / 2.3), .9); D.sec(0, C('dk', donk), 1.0); D.sec(0, C(('cr', 2.4), lambda: crash(1.2, 2.4)), .5)
    for i, nm in enumerate(('C5', 'E5', 'G5', 'C6', 'E6', 'G6')): s.sec(.04 + i * .065, bell(N(nm), .9, 1.0, .8), .32, .5 * np.sin(i))
    s.sec(.1, harp(N('C4') * 2, 1.2, .8), .3); s.sec(.05, pad([N(n) for n in ('C3', 'G3', 'E4')], max(.5, dur - .1), 1.0, 2000, .05, .5), .4); return finish(s, D, .10, .20, 1.6)
def dare(dur, gag=2.52, roll_=3.20):
    """swagger, a gap for the teeth, a run-up"""
    sh = end_grid(dur, dur - .05); s, D = Q(dur, sh); hit(s, D, .03, ('A1', 'A2', 'D#3', 'A3'), .7, .35, 0); n = int(dur / SPB) + 1
    for q in range(-1, n):
        t = sh + q * SPB
        if t < .30 or t > gag - .1: continue
        D.sec(t, C('dk', donk), .75); s.sec(t, C(('db', q % 4), lambda: bassy(N(('A2', 'A2', 'C3', 'D#3')[q % 4]), SPB * .55, 600, 2.6)), .8)
        if q % 2: D.sec(t, C('cl', clp), .5)
        for x in (.5, .75): D.sec(t + x * SPB, C('hh8', lambda: hat(.8)), .25, .2)
        s.sec(t + SPB * .5, C(('dm', q % 2), lambda: mute(N('A3' if q % 2 else 'E3'), .2, 1.0)), .5, -.3)
    if dur > gag: s.sec(gag + .06, C('mr1', lambda: marimba(N('A4'), .5, 1.0)), .8); s.sec(gag + .30, C('mr2', lambda: marimba(N('D#4'), .5, 1.0)), .8); s.sec(gag + .56, C('tbg', lambda: oompah([N('A2')], .25)), .8)
    if dur > roll_ + .3:
        d = dur - .08 - roll_; m = int(d / (SPB / 8)); D.sec(roll_, rise(d, 500, 11000), .6)
        for i in range(m): D.sec(roll_ + i * SPB / 8, C('sr2', lambda: snare(.8, 220, .10)), .10 + .40 * (i / m) ** 1.5)
    return finish(s, D, .11, .08, .9)


# ---------------- door two: the headspin ----------------
def song2(dur):
    s, D, V = Seq(140, dur), Seq(140, dur), Seq(140, dur); K = []
    for o in (0, 4):
        for q, g in ((0, 1), (.75, .75), (2.5, .95), (2.25, .5)): D.at(o + q, C('dk', donk), g); K.append((o + q) * SPB)
        for q, g in ((1, 1), (3, 1), (1.75, .28), (2.0 + 1.75, .34), (.25, .16)): D.at(o + q, C('bk', lambda: mix2(snare(1.0, 215, .20), .6 * clap(1.0, .2))), .80 * g, .05)
        for i in range(16): D.at(o + i * .25, C('hh8', lambda: hat(.8)), (.36, .16, .28, .20)[i % 4], .3)
        for q in (.5, 1.5, 2.5, 3.5): D.at(o + q, C('oh', lambda: hat(1.0, True)), .26, -.2)
    for i, (r, ch) in enumerate((('A2', ('A3', 'C4', 'E4', 'A4')), ('F2', ('A3', 'C4', 'F4', 'A4')), ('C3', ('G3', 'C4', 'E4', 'G4')), ('G2', ('G3', 'B3', 'D4', 'G4')))):
        for x in (0, .75, 1.5): s.at(i * 2 + x, C(('sb', r), lambda: bassy(N(r), SPB * .40, 760, 3.0)), .85)
        for x in (.5, 1.25, 1.75): s.at(i * 2 + x, C(('ss', ch), lambda: ssaw([N(n) for n in ch], SPB * .20, 6400)), .85)
        for k, nm in enumerate(ch * 2): s.at(i * 2 + k * .25, C(('sp', nm), lambda: sq(N(nm) * 2, SPB * .14, .5, 6000)), .22, .5 * np.sin(k + i))
    n = int(min(dur, 8 * SPB) * SR); t = np.arange(n) / SR; w = np.sin(2 * np.pi * np.cumsum(N('A5') * 2 ** (.30 * np.sin(2 * np.pi * t / (SPB * 2)) + t / (8 * SPB) * .8)) / SR) * .10; pn = np.sin(2 * np.pi * np.cumsum(1.2 + 2.6 * t / (8 * SPB)) / SR); s.sec(0, np.stack([w * np.sqrt(.5 - .48 * pn), w * np.sqrt(.5 + .48 * pn)]), 1.0)   # the spin goes round your head
    for b, k in ((0, 'g1'), (4, 'g2')): sing_at(V, b, lead(k, 1.0, .20), 1.0)
    for i in range(8): D.at(7 + i * .125, C('sr3', lambda: snare(.8, 230, .10)), .16 + .06 * i)
    D.sec(0, C(('cr', 2.4), lambda: crash(1.2, 2.4)), .5); return master(s, D, K, dur, V, .28, .165)
def love(dur):
    """a door in love"""
    s, D = Q(dur)
    for i, nm in enumerate(('F3', 'A3', 'C4', 'E4', 'F4', 'A4', 'C5', 'E5', 'G5', 'A5')): s.sec(.02 + i * .05, harp(N(nm), 1.3, .9), .5, -.5 + i * .1)
    d = max(.5, dur - .1); s.sec(.05, pad([N(n) for n in ('F2', 'C3', 'A3', 'E4')], d, 1.0, 1700, .25, .4), .6); v = violin(N('A4'), d, .9); s.sec(.1, ramp(v, .3, 1.), .26, .2); v = violin(N('E5'), max(.4, d - .6), .9); s.sec(.7, ramp(v, .3, 1.), .22, -.2)
    for t, nm in ((.62, 'G5'), (.90, 'A5'), (1.18, 'E5')): s.sec(t, bell(N(nm), 1.0, 1.0, .6), .30, .3)
    return finish(s, D, .085, .30, 2.0)
def last(dur, t0=.88, step=.58, on=.27):
    """the last door has seen everything: three dances, three times the plug is pulled"""
    s, D = Q(dur); hit(s, D, .05, ('A1', 'A2', 'E3', 'A3'), 1.1, .7, 2.4); g = N('A1'); t = T(min(t0, dur)); s.sec(0, lp(2 * ((g * t) % 1.0) - 1 + 2 * ((g * 1.006 * t) % 1.0) - 1, 260) * np.minimum(1, t / .3), .25)
    F = ((('A3', 'C4', 'E4'), ('A4', 'C5', 'D5')), (('F3', 'A3', 'C4'), ('C5', 'A4', 'F4')), (('G3', 'B3', 'D4'), ('D5', 'B4', 'G4')))
    for n, (ch, tu) in enumerate(F):
        a = t0 + n * step
        if a + on > dur: break
        for q in range(2): D.sec(a + q * on / 2, C('dk', donk), 1.0); s.sec(a + q * on / 2, C(('lc', ch), lambda: ssaw([N(x) for x in ch], .10, 6000)), .95); s.sec(a + q * on / 2, C(('lb', ch[0]), lambda: bassy(N(ch[0]) / 2, .10)), .8)
        D.sec(a + on / 2, C('cl', clp), .7); [s.sec(a + i * on / 3, C(('lt', nm), lambda: sq(N(nm), .07, .5, 6500)), .6, .2) for i, nm in enumerate(tu)]
    a = t0 + 3 * step                                                                          # the fourth one gets tired by itself
    if dur > a + .5:
        for i, (nm, d) in enumerate((('E4', .20), ('D#4', .22), ('D4', .24), ('C#4', .5))): s.sec(a + i * .20, sum(brass(N(nm) * m, d, 1.0, 1.0) for m in (1, .5)) / 1.6, .6)
    return finish(s, D, .115, .08)
def soft(dur):
    s, D = Q(dur); box(s, [(0, TUNE[0])], 1.15, .8, .12); s.sec(.05, pad([N(n) for n in ('F2', 'C3', 'A3', 'C4')], max(.5, dur - .2), 1.0, 1100, .3, .3), .5); return finish(s, D, .07, .34, 2.0)
def stabs(dur, at=(.02, .28, .465)):
    s, D = Q(dur)
    for i, t in enumerate(at): s.sec(t, C(('sx', i), lambda: ssaw([N(n) for n in (('A3', 'E4', 'A4'), ('A3', 'E4', 'A4'), ('C4', 'G4', 'C5'))[i]], .12, 5200)), 1.0); D.sec(t, C('stp', stomp), .9)
    a = at[2] + .16; d = dur - .05 - .075 - a
    if d > .1:
        D.sec(a, rise(d, 600, 11000), .7); [D.sec(a + i * d / 7, C('sr2', lambda: snare(.8, 220, .10)), .25 + .06 * i) for i in range(7)]
    y = s.out() + D.out(); y[:, int((dur - .05 - .07) * SR):] = 0; return norm(y, .125)


# ---------------- door three: the only move he knows ----------------
def song3(dur):
    s, D, V = Seq(140, dur), Seq(140, dur), Seq(140, dur); K = groove(s, D, 2, [AM, FM], hats=1.1); D.sec(0, C(('cr', 2.4), lambda: crash(1.2, 2.4)), .62); D.at(4, C(('cr', 1.6), lambda: crash(1.0, 1.6)), .35)
    for b in (0, 4):
        for i in range(3): x = b + .5 * i; V.at(x, shout(i, 1.7), .98); D.at(x, C('stp', stomp), .6); s.at(x, C(('hz', b, i), lambda: ssaw([N(n) * (2 ** (3 / 12) if i == 2 else 1) for n in ('A3', 'E4', 'A4', 'C5')], .13, 7500)), .95)
    sing_at(V, 2, lead('m', 1.4, .22), 1.0)
    for b in (0, 1):
        for q, ln, nm in (TUNE[0], TUNE[2])[b]: s.at(b * 4 + q, C(('hk', nm, ln), lambda: .55 * sq(N(nm) * 2, SPB * ln * .8, .5, 5200)), .40, .18); s.at(b * 4 + q, C(('hb2', nm), lambda: bell(N(nm) * 4, .5, 1.0, .8)), .16, -.35)
    for i in range(8): D.at(7 + i * .125, C('snf', lambda: snare(.9, 230, .12)), .18 + .06 * i, .1)
    D.at(7, C('rv', lambda: revcym(SPB)), .6); D.at(8, C('dk', donk), 1.1); D.at(8, C(('cr', 2.4), lambda: crash(1.2, 2.4)), .7); s.at(8, C('end3', lambda: ssaw([N(n) for n in ('C4', 'E4', 'G4', 'C5')], .5, 5200, rel=.2)), 1.0); K.append(8 * SPB)
    return master(s, D, K, dur, V, .30, .17)
def vault(dur, hers=3.26):
    """nine hundred and ninety-nine jars; one of them sings back"""
    s, D = Q(dur)
    for i, nm in enumerate(('F3', 'A3', 'C4', 'E4', 'G4', 'A4', 'C5', 'E5', 'G5', 'C6')): s.sec(.0 + i * .045, harp(N(nm), 1.4, .9), .42, -.6 + i * .12)
    s.sec(0, aah([N(n) for n in ('F3', 'C4', 'E4', 'A4')], min(dur, hers), 1.0), .55); s.sec(0, pad([N(n) for n in ('F2', 'C3', 'A3', 'E4')], min(dur, hers), 1.0, 1900, .3, .3), .5); D.sec(0, C('tmv', lambda: timpani(N('F1') * 2, 1.0, .8)), .5)
    ar = ('C5', 'E5', 'A5', 'G5', 'C6', 'E6', 'A5', 'G5')
    for i in range(int(min(dur, hers) / (SPB / 2))): s.sec(.3 + i * SPB / 2, C(('va', ar[i % 8]), lambda: bell(N(ar[i % 8]), .8, 1.0, .7)), .20, .7 * np.sin(i * 1.3))
    if dur > hers + .3:
        D.sec(max(0, hers - .7), rise(.68, 900, 9000), .28); s.sec(hers, C('vch', lambda: sum(brass(N(n), .9, 1.0, 1.4) for n in ('C3', 'G3', 'C4', 'E4')) / 2.2), .48); s.sec(hers, aah([N(n) for n in ('C4', 'E4', 'G4', 'C5')], dur - hers, 1.0), .6); D.sec(hers, C(('cr', 1.6), lambda: crash(1.0, 1.6)), .3); D.sec(hers, C('dk', donk), .7)
        for q, ln, nm in TUNE[2]: s.sec(hers + .04 + q * SPB * .8, C(('vb', nm), lambda: mix2(mbx(N(nm) * 4), .5 * bell(N(nm) * 2, .9, 1.0, .8))), .75, .2)
    return finish(s, D, .10, .26, 2.2)
def empty(dur, his=1.88, refl=2.36):
    """the same tune, but this jar has forgotten how it goes"""
    s, D = Q(dur)
    for t, nm in ((.10, 'A3'), (.62, 'C4'), (1.14, 'D#4')): s.sec(t, mbx(N(nm) * 4 * .985), .7, 0); s.sec(t, .4 * mbx(N(nm) * 2), .6)
    t = T(dur); s.sec(0, lp(2 * ((N('A1') * t) % 1.0) - 1 + 2 * ((N('A1') * 1.008 * t) % 1.0) - 1, 210) * np.minimum(1, t / .6), .22)
    if dur > his: D.sec(his, C('eb', lambda: sub808(N('A1'), 1.0, 1.0, glide_from=N('A2'), glide=.08, drive=2.0)), .8)
    if dur > refl + .3:
        d = dur - refl
        for nm, g in (('A4', .17), ('A#4', .17), ('E5', .11), ('F5', .09)): s.sec(refl, ramp(violin(N(nm), d, .9), .15, 1.), g)
    return finish(s, D, .075, .32, 2.2)
def prism(dur, at=(.05, .78, 1.49)):
    s, D = Q(dur)
    for i, t in enumerate(at): hit(s, D, t, (('A1', 'A2', 'E3', 'A3', 'C4'), ('A#1', 'A#2', 'F3', 'A#3', 'D4'), ('A1', 'A2', 'D#3', 'A3', 'C4'))[i], 1.0 + .1 * i, .45, 1.6 if i == 2 else 0)
    for i in range(int(dur / (SPB / 4))): nm = ('A4', 'C5', 'D#5', 'A5')[i % 4]; s.sec(i * SPB / 4, C(('pa2', nm), lambda: bell(N(nm), .4, 1.0, 1.0)), .20, .7 * np.sin(i))
    return finish(s, D, .125, .14, 1.4)
def sip(dur):
    """the whole band goes up the straw"""
    d = max(dur, .3); s, D = Q(d + .3); K = groove(s, D, 1, [AM])
    for q, ln, nm in TUNE[0]: s.at(q, C(('bh', nm), lambda: sq(N(nm) * 2, SPB * .4, .5, 6500)), .6, .1)
    y = master(s, D, K, d + .3, rms=.14); n = int(d * SR); t = np.arange(n) / SR; sp = np.clip(1 - .92 * (t / d) ** 1.3, .04, 1); pos = np.cumsum(sp); z = np.stack([np.interp(pos, np.arange(y.shape[1]), q) for q in y]); k = t / d; return z * (1 - k) + low(z, 240) * k * .8
def dead(dur):
    """off. A little ringing in the ears, then not even that"""
    n = int(dur * SR); t = np.arange(n) / SR; y = .010 * np.sin(2 * np.pi * 2650 * t) * np.exp(-t / .45) * np.minimum(1, t / .02) + .05 * np.sin(2 * np.pi * 46 * t) * np.exp(-t / .5); return np.stack([y, y])
def heart(dur):
    """what is left: you cannot hear it, you can only feel it"""
    s, D = Q(dur); b = C('hbt', lambda: lp(donk(), 130) * 1.6)
    for i in range(int(dur / .667) + 1): D.sec(.27 + i * .667, b, .9); D.sec(.27 + i * .667 + .20, b, .55)
    y = Seq(140, dur); box(y, [(0, TUNE[0])], 1.3, .8, .35); w = y.out(); k = np.clip(np.arange(w.shape[1]) / SR / max(.6, dur), 0, 1); w = low(w, 500) * (1 - k) * 1.5 + w * k * .7; s.sec(0, w, .40); return finish(s, D, .075, .20, 1.6)
def final(dur, battle_=1.17, ask=1.55, com=2.70, end=3.69):
    """round three is coming"""
    s, D = Q(dur, .05); K = groove(s, D, 1, [AM], hats=1.2); hit(s, D, .05, v=.8, cr=2.4)
    for q, ln, nm in TUNE[0]:
        if q * SPB < battle_ - .2: s.at(q, C(('bh', nm), lambda: sq(N(nm) * 2, SPB * .4, .5, 6500)), .55, .1)
    y0 = master(s, D, K, max(dur, 1.0), rms=.095); n = y0.shape[1]; y0[:, int(battle_ * SR):] *= 0; e, E = Q(max(dur, 1.0)); hit(e, E, battle_ + .34, ('A1', 'A2', 'D#3', 'A3', 'C4'), .8, .30, 0)
    for i in range(8):                                                                          # which move? the wheel spins
        t = ask + i * .145
        if t < com - .05: e.sec(t, C(('fw', i), lambda: sq(N(('A4', 'C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'C5')[i]), .09, .5, 6000)), .8, .5 * (-1) ** i); E.sec(t, C('hh8', lambda: hat(.8)), .4); E.sec(t, C('dk', donk), .5 if i % 3 == 0 else 0)
    if dur > com: E.sec(com, C('stp', stomp), 1.0); e.sec(com, C('fc1', lambda: ssaw([N(x) for x in ('A3', 'C4', 'E4', 'A4')], .14, 6000)), 1.0); E.sec(com + .32, C('stp', stomp), .25); e.sec(com + .32, C('fc2', lambda: ssaw([N(x) for x in ('C4', 'E4', 'G4', 'C5')], .16, 6500)), .28)
    if dur > com + .9: E.sec(com + .45, rise(min(end, dur) - com - .47, 700, 11000), .7)
    z = norm(e.out() + E.out(), .13)[:, :n]; y0[:, :z.shape[1]] += z; y0[:, int(min(end + .02, dur) * SR):] *= 0; return y0
def riser(dur): return np.stack([rise(max(.2, dur))] * 2) * .5


SECTIONS = dict(hook=hook, tower=tower, theft=theft, robotq=robotq, threat=threat, caught=caught, hero=hero, deafm=deafm, deal=deal, song1=song1, win=win, dare=dare, song2=song2, love=love, last=last, soft=soft, stabs=stabs, song3=song3, vault=vault, empty=empty, prism=prism, sip=sip, dead=dead, heart=heart, final=final, tension=tension, riser=riser)
