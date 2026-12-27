"""Music for 'Friday Night' (the grown-ups' page). Everything is original. The secret of the story is hidden in the music from the first
second: a rising call of FIVE notes. The big band shouts it, the saxophone whispers it, the clinic's waiting-room organ hums it, and
when the five house letters light up it finally rings as five bells."""
import os, numpy as np, soundfile as sf, glob
from synth import *
from score_storm import Seq, norm, bassp, uke, reed, violin, piano, twang, tuba, xylo, rim, roll, C
from score_doomsday import organ, aah, mbox
from score_liar import harp, theremin
from score_tiny import ep, ubass, mute, brush
from score_color import ssaw, bassy, sq, donk, stomp, clp, rise
LINES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build', 'bingo', 'lines', '')
FIVE = ('C5', 'D5', 'F5', 'A5', 'C6')
CH = (('F3', 'A3', 'C4', 'D4'), ('F#3', 'A3', 'C4', 'D4'), ('G3', 'Bb3', 'D4', 'F4'), ('G3', 'Bb3', 'C4', 'E4'))
WALK = ('F2', 'A2', 'D2', 'F#2', 'G2', 'Bb2', 'C2', 'E2')
HOOK = [(0, .66, 'C5'), (.66, .34, 'D5'), (1, .9, 'F5'), (2, .5, 'A5'), (2.66, .34, 'F5'), (3, .9, 'C6'), (4, .66, 'Bb5'), (4.66, .34, 'A5'), (5, .9, 'G5'), (6, .66, 'E5'), (6.66, 1.1, 'C5')]


def fr(nm, k=0): return nf(nm) * 2 ** (k / 12)
def mx(*a):
    n = max(len(q) for q in a); o = np.zeros(n)
    for q in a: o[:len(q)] += q
    return o
def out(s, D=None, rms=.12, wet=.12, tail=1.2):
    y = s.out() + (D.out() if D is not None else 0); w = reverb(hp(y.mean(axis=0), 200), tail, 1.); n = min(y.shape[1], w.shape[-1]); y[:, :n] += wet * (w[:, :n] if w.ndim == 2 else np.stack([w[:n]] * 2)); return norm(y, rms)
def horns(ns, d, k=0, b=1.8): return sum(brass(fr(n, k), d, 1., b) for n in ns) / max(1.6, len(ns) ** .8)
def ramp(y, a, b): return y * np.linspace(a, b, len(y))
def pz(f, d=.3): return pluck(f, .32, 1., damp=.985, bright=.55, seed=int(f) % 83)
def sax(f, d):
    t = T(d); v = 1 + .012 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .25); sl = 2 ** (-1.4 * np.exp(-t / .045) / 12); ph = 2 * np.pi * np.cumsum(f * v * sl) / SR
    y = sum(np.sin(k * ph) * a for k, a in ((1, 1.), (2, .75), (3, .55), (4, .42), (5, .22), (6, .16), (7, .10), (8, .07))) + .05 * bp(noise(d, seed=int(f) % 97), 1500, 5000); return sat(y * .5, 1.5) * np.minimum(1, np.minimum(t / .03, (d - t) / .07)) * .55
def vib(f, d=1.2):
    t = T(d); return (np.sin(2 * np.pi * f * t) + .28 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .12)) * np.exp(-t / (d * .42)) * (1 + .22 * np.sin(2 * np.pi * 5.5 * t)) * .42 * np.minimum(1, (d - t) / .05)
def muz(f, d):
    """the little organ of a waiting room"""
    t = T(d); return (np.sin(2 * np.pi * f * t + .25 * np.sin(2 * np.pi * 6.4 * t)) + .4 * np.sin(2 * np.pi * 2 * f * t) + .16 * np.sin(2 * np.pi * 3 * f * t)) * .32 * np.minimum(1, np.minimum(t / .012, (d - t) / .04))
def tune(s, notes, b0, inst, g=.5, k=0, p=0.):
    for q, ln, nm in notes: s.at(b0 + q, inst(fr(nm, k), ln * s.spb), g, p)
def hit(s, t, ns, k=0, d=.34, g=1.): s.sec(t, horns(ns, d, k, 1.95), g); s.sec(t, C('stp', stomp), .75 * g); s.sec(t, C('mt', lambda: timpani(65, 1.0, 1.2)), .5 * g); s.sec(t, C('cr', lambda: crash(1., 1.6)), .36 * g)
def voice(name, a, b, cut=900.):
    """a shout from far away, behind walls"""
    f = sorted(glob.glob(LINES + f'*_{name}.wav'))[0]; y, sr = sf.read(f, dtype='float32'); y = y if y.ndim == 1 else y.mean(axis=1); q = y[int(a * sr):int(b * sr)].astype(np.float64); m = min(len(q), int(.02 * sr)); q[:m] *= np.linspace(0, 1, m); q[-m:] *= np.linspace(1, 0, m); return lp(lp(q, cut), cut * 1.4) / (np.abs(q).max() + 1e-9)


# ---------------- the shuffle of Friday night ----------------
def shuffle(dur, k=0, bpm=172, lead='org', full=1., b0=0):
    s, D = Seq(bpm, dur), Seq(bpm, dur); n = int(dur / s.spb) + 1; sw = .66
    for q in range(n):
        c = CH[(q // 2) % 4]; s.at(q, C(('wk', q % 8, k), lambda: mx(ubass(fr(WALK[q % 8], k), .42, 1.), .35 * bassp(fr(WALK[q % 8], k) * 2, .3, .8))), .95)
        if q % 2: s.at(q, C(('cp', q % 8, k), lambda: sum(organ(fr(x, k), .13, 1.) for x in c)), .34, .3); D.at(q, C('sn', lambda: snare(.8, 210, .13)), .42); D.at(q, C('cl', clp), .25 * full)
        s.at(q + sw, C(('cg', q % 8, k), lambda: sum(muz(fr(x, k) * 2, .08) for x in c[1:])), .24, -.35); D.at(q, C('h1', lambda: hat(.8)), .20, -.3); D.at(q + sw, C('h2', lambda: hat(.5)), .16, -.3)
        if q % 2 == 0: D.at(q, C('kk', lambda: kick(1., 120, 50, .22, .4)), .72)
    inst = {'org': lambda f, d: organ(f, d, 1.), 'mute': lambda f, d: mute(f, d, 1.), 'xyl': lambda f, d: xylo(f, .3, 1.), 'horn': lambda f, d: brass(f, d, 1., 1.7), 'sax': sax}[lead]
    for b in range(b0, n, 8): tune(s, HOOK, b, inst, {'org': .62, 'mute': .60, 'xyl': .62, 'horn': .62, 'sax': .5}[lead], k + (-12 if lead == 'sax' else 0), -.12)
    return s, D
def yell(dur, hits=(.02, .70, 1.34), k=0):
    s, D = Seq(172, dur), Seq(172, dur)
    for i, h in enumerate(hits):
        if h < dur: hit(s, h, (('F3', 'C4', 'F4', 'A4'), ('G3', 'D4', 'G4', 'B4'), ('A3', 'E4', 'A4', 'C#5', 'G5'))[i], k, .30 if i < 2 else min(.62, dur - h), 1.)
    t0 = hits[2] + .34
    for i, nm in enumerate(FIVE):
        if t0 + i * .075 < dur: s.sec(t0 + i * .075, xylo(fr(nm, k), .25, 1.), .4, .1 * i - .2)
    return out(s, D, .15, .16, 1.4)
def velvet(dur):
    """the slow jam that makes everybody think the wrong thing"""
    s, D = Seq(92, dur), Seq(92, dur); P = [('Bb2', 'D4', 'F4', 'A4', 'C5'), ('A2', 'C#4', 'G4', 'Bb4', 'F4'), ('D2', 'F4', 'A4', 'C5', 'E4')]
    for q in range(int(dur / s.spb / 2) + 1):
        c = P[q % 3]
        for x, g in ((0, .9), (1.25, .5)): s.at(q * 2 + x, C(('vm', q % 3, x), lambda: sum(ep(nf(n), 1.3, 1.) for n in c[1:]) / 2.2), g * .75, .15)
        s.at(q * 2, C(('vs', c[0]), lambda: sub808(nf(c[0]), .7, .9)), .55); s.at(q * 2 + 1.5, C(('v2', c[0]), lambda: sub808(nf(c[0]), .35, .8)), .4); D.at(q * 2, C('vk', lambda: kick(.8, 110, 46, .3, .2)), .6); D.at(q * 2 + 1, C('snap', lambda: mx(rim(1.) * .6, clap(.6, .14) * .6)), .55, .1)
    for q in range(int(dur / s.spb * 2) + 1): D.at(q * .5, C('sht', lambda: hat(.4)), .13, -.3)
    tune(s, [(.25, .25, 'C4'), (.5, .25, 'D4'), (.75, .25, 'F4'), (1, .25, 'A4'), (1.25, 1.2, 'C5'), (2.75, .25, 'Bb4'), (3, .5, 'A4'), (3.5, .9, 'E4')], 0, sax, .60, 0, -.12); return out(s, D, .12, .22, 1.8)
def dud(dur):
    s = Seq(80, dur)
    for i, (t, nm) in enumerate(((.02, 'F2'), (.34, 'E2'), (.62, 'Eb2'))):
        if t < dur: s.sec(t, reed(nf(nm), .22 if i < 2 else min(.7, dur - t), 1., .6), .8)
    return out(s, None, .07, .15)
def sw1(dur): s, D = shuffle(dur, 0, 172, 'org'); return out(s, D, .13, .07, .8)
def sw2(dur, stop=2.74):
    s, D = shuffle(dur, 2, 176, 'mute'); y = out(s, D, .13, .07, .8); n = int(stop * SR)
    if dur > stop: y[:, n:] = 0; e = Seq(100, dur); e.sec(stop + .02, bell(nf('C7'), 1.2, 1.), .8); y = y[:, :e.out().shape[1]] + e.out()[:, :y.shape[1]] * .5
    return y
def sw3(dur):
    s, D = shuffle(dur, 4, 186, 'xyl')
    for i, x in enumerate(np.arange(.75, min(dur, 2.4), .12)): D.sec(x, C(('tk', i % 2), lambda: rim(1.) * (1. if i % 2 == 0 else .6)), .35, (-1) ** i * .4)
    return out(s, D, .13, .07, .8)
def flat(dur, none=1.45):
    s = Seq(60, dur)
    for t, ns in ((0., ('D3', 'F3', 'A3', 'C4')), (1.0, ('Bb2', 'D3', 'F3', 'A3'))):
        if t < dur: s.sec(t, sum(ep(nf(n), 1.6, .9) for n in ns) / 2, .7)
    for t, nm in ((.25, 'A4'), (.62, 'G4'), (.95, 'F4')): 
        if t < dur: s.sec(t, reed(nf(nm), .34, .9), .5)
    if dur > none + .1: s.sec(none, tuba(nf('Bb1'), min(.6, dur - none), 1.), .5)
    return out(s, None, .075, .30, 2.2)
def circus(dur, fast=1.14, slow=1.62, off=2.42):
    """three juggling balls: a clown gallop that speeds up, slows down and gets its light switched off"""
    s, D = Seq(120, dur), Seq(120, dur); G = ('F4', 'A4', 'C5', 'D5', 'C5', 'A4', 'G4', 'Bb4', 'D5', 'F5', 'E5', 'C5'); t = 0.; i = 0
    while t < min(dur, off):
        st = .150 if t < fast else .072 if t < slow else .30; det = 0 if t < slow else -4 - 3 * (t - slow)
        s.sec(t, xylo(fr(G[i % 12], det), .22, 1.), .62, .25 * (-1) ** i); s.sec(t, muz(fr(G[i % 12], det - 12), st * .8), .30)
        if i % 2 == 0: s.sec(t, tuba(fr('F2' if i % 4 == 0 else 'C2', det), st * 1.2, 1.), .66); D.sec(t, C('ck', lambda: kick(.9, 120, 52, .2, .4)), .55)
        else: D.sec(t, C('cs', lambda: snare(.6, 230, .09)), .34); s.sec(t, C(('cc', round(det)), lambda: sum(muz(fr(x, det), .07) for x in ('A3', 'C4', 'F4'))), .3, -.2)
        t += st; i += 1
    if dur > off:
        for j, nm in enumerate(FIVE[:4]): s.sec(off + .04 + j * .12, vib(nf(nm), .9), .42, .3 * (-1) ** j)
    return out(s, D, .125, .10, 1.)
def deadair(dur):
    s = Seq(60, dur)
    for i, t in enumerate(np.arange(.05, dur, .5)): s.sec(t, C(('dt', i % 2), lambda: hp(rim(1.), 1200) * (.8 if i % 2 else 1.)), .5)
    s.sec(0, muz(nf('F3'), max(.1, dur - .1)) * .4, .5); return out(s, None, .035, .25, 1.4)
def noirpro(dur):
    s, D = Seq(112, dur), Seq(112, dur)
    for q, nm in enumerate(('D2', 'F2', 'A2', 'G#2', 'G2', 'Bb2', 'A2', 'C#2')): s.at(q, ubass(nf(nm), .5, 1.), .95); D.at(q + .66, C('b8', lambda: brush(.8)), .35, .2)
    tune(s, [(.5, .4, 'C4'), (1, .4, 'D4'), (1.5, .4, 'F4'), (2, .5, 'A4'), (2.66, 1.3, 'C5')], 0, lambda f, d: vib(f * 2, 1.2), .6, 0, .2); return out(s, D, .10, .22, 1.8)
def clinic(dur, stop=2.66):
    """waiting-room bossa: polite, small, and very quiet when the diagnosis comes"""
    s, D = Seq(126, dur), Seq(126, dur); n = int(min(dur, stop) / s.spb) + 1; P = [('F3', 'A3', 'C4', 'E4'), ('G3', 'Bb3', 'D4', 'F4')]
    for q in range(n):
        c = P[(q // 4) % 2]; s.at(q, C(('bb', q % 8), lambda: ubass(nf(('F2', 'C2', 'F2', 'C2', 'G2', 'D2', 'C2', 'E2')[q % 8]), .4, .9)), .7)
        for x in (0, .5) if q % 4 in (0, 3) else (.5,): s.at(q + x, C(('bc', (q // 4) % 2), lambda: sum(muz(nf(n2), .11) for n2 in c)), .30, .25)
        for x in (0, .5): D.at(q + x, C('bs', lambda: shaker(.7)), .16, -.3)
        if q % 4 in (0, 3): D.at(q + (.5 if q % 4 == 3 else 0), C('br', lambda: rim(.8)), .35, .2)
    tune(s, [(.5, .4, 'C5'), (1, .4, 'D5'), (1.5, .4, 'F5'), (2, .4, 'A5'), (2.5, 1.2, 'C6'), (4, .4, 'Bb5'), (4.5, .4, 'A5'), (5, .4, 'G5')], 0, muz, .52, 0, -.1); y = out(s, D, .085, .14, 1.2)
    if dur > stop: m = int(stop * SR); y[:, m:] *= np.exp(-np.arange(y.shape[1] - m) / (.05 * SR))
    return y
def closer(dur, stop=2.18):
    """she leans in ... and the needle jumps off the record"""
    y = velvet(dur) * .9
    if dur > stop: m = int(stop * SR); y[:, m:] *= np.exp(-np.arange(y.shape[1] - m) / (.03 * SR)); s = Seq(66, dur); [(s.sec(stop + .35 + i * .62, C('hb', lambda: lp(kick(1., 80, 40, .3, .05), 200)), .9), s.sec(stop + .53 + i * .62, C('hb', lambda: lp(kick(1., 80, 40, .3, .05), 200)), .5)) for i in range(3)]; h = s.out(); q = min(h.shape[1], y.shape[1]); y[:, :q] += h[:, :q] * .5
    return y
def mellow(dur):
    s, D = Seq(120, dur), Seq(120, dur)
    for q in range(int(dur / s.spb) + 1):
        c = (('F4', 'A4', 'C5'), ('Bb3', 'D4', 'F4'))[(q // 4) % 2]; s.at(q, C(('u', (q // 4) % 2), lambda: uke(c, .4, .9)), .55, .2); s.at(q + .5, C(('u2', (q // 4) % 2), lambda: uke(c, .25, .7, True)), .35, .2); D.at(q + .5, C('ms', lambda: shaker(.7)), .18, -.3)
        if q % 2 == 0: s.at(q, C(('mb', q % 4), lambda: ubass(nf('F2' if q % 4 == 0 else 'C2'), .45, .9)), .7)
    tune(s, [(0, .45, 'C5'), (.5, .45, 'D5'), (1, .45, 'F5'), (1.5, .45, 'A5'), (2, 1., 'C6'), (3.5, .4, 'A5'), (4, .9, 'G5')], 0, lambda f, d: whistle(f, d, 1.), .42, 0, -.1); return out(s, D, .11, .12, 1.2)
def surf(dur, turn=1.15):
    s, D = Seq(150, dur), Seq(150, dur)
    for i, (t, nm) in enumerate(((0, 'F5'), (.5, 'A5'), (1, 'C6'), (1.5, 'A5'), (2, 'Bb5'), (2.5, 'G5'), (3, 'F5'))): s.at(t, C(('sd', nm), lambda: steeldrum(nf(nm), .8, 1.)), .6, .2)
    for q in range(4): s.at(q, uke(('F4', 'A4', 'C5'), .3, .9), .45, -.2); s.at(q, ubass(nf('F2' if q % 2 == 0 else 'C2'), .35, .9), .7); D.at(q + .5, C('ss', lambda: shaker(1.)), .25)
    y = out(s, D, .12, .14, 1.2)
    if dur > turn:
        m = int(turn * SR); y[:, m:] *= np.exp(-np.arange(y.shape[1] - m) / (.05 * SR)); e = Seq(60, dur); e.sec(turn + .05, sum(violin(nf(x), max(.2, dur - turn - .1), 1.) for x in ('Eb4', 'A4', 'Gb5')) / 2.4, .7); e.sec(turn + .05, tuba(nf('Eb2'), .7, 1.), .8); h = norm(e.out(), .11); q = min(h.shape[1], y.shape[1]); y[:, :q] += h[:, :q] * np.minimum(1, np.maximum(0, (np.arange(q) - m) / 200.))
    return y
def nine(dur):
    s = Seq(60, dur)
    for i, t in enumerate(np.arange(.0, dur, .30)): s.sec(t, C(('tt', i % 2), lambda: hp(rim(1.), 900) * (.7 if i % 2 else 1.)), .55, .3 * (-1) ** i)
    s.sec(0, chime(nf('F4'), 2.2, 1.), .5); s.sec(0, ramp(violin(nf('F5'), dur, .7), .35, 1.), .30); s.sec(0, ramp(violin(nf('E5'), dur, .7), 0., 1.), .26); s.sec(0, sub808(nf('F1'), min(1.4, dur), .8), .4); return out(s, None, .085, .25, 2.)
def far(dur, hits=(.04, .90, 1.54)):
    """the same big band, but next door. And next to it: one breaking heart"""
    y = yell(max(dur, 2.1), hits); y = np.stack([lp(lp(c, 520), 700) for c in y]) * .85; y = y[:, :int(dur * SR)]; s = Seq(60, dur); tune(s, [(.05, .8, 'A4'), (.95, .55, 'G4'), (1.55, .9, 'E4')], 0, lambda f, d: violin(f, d, 1.), .5); h = norm(s.out(), .055); q = min(h.shape[1], y.shape[1]); y[:, :q] += h[:, :q]; return y[:, :q]
def heartbreak(dur, chad=1.12):
    s, D = Seq(70, dur), Seq(132, dur); t = min(dur, chad)
    for nm, a in (('D4', 0), ('F4', 0), ('A4', .05)): s.sec(a, violin(nf(nm), max(.1, t - a), 1.), .40)
    s.sec(0, piano(nf('D3'), 1.2, 1.), .5); s.sec(0, piano(nf('A3'), 1.2, .8), .35)
    if dur > chad:
        for q in range(int((dur - chad) / .2273) + 2): D.sec(chad + q * .4545, C('dk', donk), 1.); D.sec(chad + q * .4545 + .2273, C('oh', lambda: hat(1., True)), .3, .2); D.sec(chad + q * .4545, C('hbs', lambda: bassy(nf('F1'), .18, 900, 2.6)), .9); D.sec(chad + q * .4545 + .2273, C('hst', lambda: ssaw([nf(x) for x in ('A3', 'C4', 'F4')], .14, 4200)), .55)
    return out(s, D, .13, .16, 1.6)
def opera(dur, kk=0):
    """Gary runs through the storm, and the orchestra believes every bit of it"""
    s, D = Seq(168, dur), Seq(168, dur); R = ('D3', 'F3', 'A3', 'D4', 'C#4', 'A3', 'F3', 'E3')
    for q in range(int(dur / s.spb * 2) + 1): s.at(q * .5, C(('or', q % 8), lambda: mx(violin(nf(R[q % 8]) * 2, .16, 1.), .6 * bassp(nf(R[q % 8]), .16, 1.))), .60, .2 * (-1) ** q)
    for q in range(int(dur / s.spb) + 1): D.at(q, C('ot', lambda: timpani(73.4, .7, 1.)), .5 if q % 2 == 0 else .3)
    s.sec(0, sum(brass(nf(x), dur, 1., 1.8) for x in ('D3', 'A3', 'D4', 'F4')) / 2.8, .75); s.sec(0, aah([nf(x) for x in ('D4', 'F4', 'A4', 'D5')], dur, 1.), .5); s.sec(0, C('ocr', lambda: crash(1., 2.4)), .4); tune(s, [(0, .9, 'D5'), (1, .9, 'F5'), (2, 1.4, 'A5'), (3.5, .4, 'G5'), (4, .9, 'Bb5')], 0, lambda f, d: violin(f, d, 1.), .5); return out(s, D, .15, .22, 2.)
def caught(dur, cut=1.37):
    s, D = Seq(100, dur), Seq(100, dur); hit(s, .02, ('D3', 'A3', 'D4', 'F4', 'A4'), 0, .5, 1.); s.sec(.05, aah([nf(x) for x in ('D4', 'F4', 'A4', 'D5')], min(dur, 1.25), 1.), .7); s.sec(.02, organ(nf('D3'), min(dur, 1.25), 1.), .7); s.sec(.62, horns(('E3', 'C#4', 'G4', 'Bb4'), min(.6, max(.1, dur - .62)), 0, 1.9), .9) if dur > .75 else None
    y = out(s, D, .15, .18, 1.8)
    if dur > cut: m = int(cut * SR); y[:, m:] *= np.exp(-np.arange(y.shape[1] - m) / (.02 * SR))
    return y
def hush(dur):
    """the hall organ loses its breath"""
    d = min(dur, .9); t = T(d); f = nf('F3') * 2 ** (-t / d * 14 / 12); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(ph * r) * a for r, a in ((1, 1.), (1.26, .8), (1.5, .8), (2, .5))) * .3 * np.exp(-t / .5) * np.minimum(1, (d - t) / .1); s = Seq(60, dur); s.sec(0, y, .8); return out(s, None, .05, .2, 1.4)
def um(dur, b=.88):
    s = Seq(60, dur); s.sec(.0, muz(nf('F4'), min(dur, .5)) * .5, .4)
    if dur > b + .1: s.sec(b, bell(nf('C6'), 1.1, 1.), .55); s.sec(b, vib(nf('F5'), 1.), .5)
    return out(s, None, .05, .25, 1.6)
def letters(dur, t0=.10, st=.145):
    """B, I, N, G, O: the five notes were there all along"""
    s, D = Seq(100, dur), Seq(100, dur)
    for i, nm in enumerate(FIVE):
        t = t0 + i * st
        if t < dur: s.sec(t, bell(nf(nm) * 2, 1.4, 1.), .75, .3 * (i / 2 - 1)); s.sec(t, xylo(nf(nm), .3, 1.), .6); s.sec(t, horns((nm.replace('5', '4').replace('6', '5'),), .13, 0, 1.8), .55); D.sec(t, C('lk', lambda: kick(.9, 120, 52, .2, .4)), .5)
    e = t0 + 5 * st
    if dur > e: s.sec(e, horns(('F3', 'C4', 'F4', 'A4', 'D5'), max(.1, dur - e), 0, 1.9), .9); D.sec(e, C('cr', lambda: crash(1., 1.6)), .4)
    return out(s, D, .14, .18, 1.4)
def oops(dur, lin=3.39):
    """the bingo hall is polite again. Too polite"""
    s, D = Seq(104, dur), Seq(104, dur); end = min(dur, lin)
    for q in range(int(end / s.spb) + 1):
        if q * s.spb > end - .1: break
        s.at(q, C(('ob', q % 4), lambda: ubass(nf(('F2', 'C2', 'G2', 'C2')[q % 4]), .3, .9)), .7); s.at(q + .5, C(('oc', (q // 2) % 2), lambda: sum(muz(nf(x), .09) for x in (('A3', 'C4', 'F4'), ('Bb3', 'D4', 'E4'))[(q // 2) % 2])), .28, .25)
    if dur > lin + .1:
        for i, nm in enumerate(FIVE[:3]): s.sec(lin + .10 + i * .16, pz(nf(nm)), .5)
        s.sec(lin + .62, C('ob', lambda: tuba(nf('F2'), .16, 1.)), .7); s.sec(lin + .84, C('ob2', lambda: tuba(nf('F1') * 2, .22, 1.)), .7) if dur > lin + .95 else None
    return out(s, D, .07, .14, 1.2)
def build(dur, card=.88, ball=1.68, a=2.32):
    """one card, one ball, and a drum roll that stops one centimetre before the cliff"""
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, sum(ep(nf(x), 1., .9) for x in ('D3', 'F3', 'A3')) / 2, .55)
    for t, nm in ((card, 'C5'), (card + .22, 'D5'), (ball, 'F5'), (ball + .22, 'A5')):
        if t < dur: s.sec(t, bell(nf(nm), 1., 1.), .5); s.sec(t, pz(nf(nm)), .45)
    if dur > card:
        d = dur - card; D.sec(card, roll(200, d, 1.) * np.linspace(.25, 1., len(roll(200, d, 1.))), .55); s.sec(card, rise(d, 160, 9000), .30); s.sec(card, ramp(violin(nf('C6'), d, .8), 0., 1.), .30); s.sec(card, ramp(violin(nf('B4'), d, .8), 0., 1.), .30)
    return out(s, D, .115, .16, 1.4)
def final(dur, hits=(.03, .53, 1.01)):
    """YES. The whole band, and the five notes as a victory song"""
    y = yell(dur, hits); t0 = hits[2] + .42
    if dur > t0 + .1:
        s, D = shuffle(dur - t0, 0, 178, 'horn', 1.); s.sec(0, C('fcr', lambda: crash(1., 1.6)), .4)
        for i, nm in enumerate(FIVE): s.at(i * .5, bell(nf(nm) * 2, .8, 1.), .4)
        h = out(s, D, .15, .08, .8); m = int(t0 * SR); q = min(h.shape[1], y.shape[1] - m); y[:, m:] *= .25; y[:, m:m + q] += h[:, :q]
    return y
def buddies(dur, far_=(1.86, .0)):
    """two old husbands on the bench. Up on the hill somebody is still celebrating"""
    s, D = Seq(112, dur), Seq(112, dur); W2 = ('F2', 'A2', 'Bb2', 'B2', 'C2', 'E2', 'F2', 'F2'); n = int(dur / s.spb) + 1
    for q in range(n):
        s.at(q, C(('yw', q % 8), lambda: ubass(nf(W2[q % 8]), .5, 1.)), .85); D.at(q + .66, C('yb', lambda: brush(.8)), .3, .2); D.at(q, C('yb2', lambda: brush(.6)), .22, -.2)
        if q % 2: s.at(q, C(('yc', q % 8 // 2), lambda: sum(ep(nf(x), .5, .9) for x in (('A3', 'C4', 'E4', 'G4'), ('Bb3', 'D4', 'F4', 'G4'), ('Bb3', 'C4', 'E4', 'G4'), ('A3', 'C4', 'F4', 'D4'))[q % 8 // 2]) / 2.2), .5, .2)
    tune(s, [(0, .45, 'C5'), (.66, .34, 'D5'), (1, .45, 'F5'), (1.66, .34, 'A5'), (2, 1., 'C6'), (3.66, .3, 'A5'), (4, .45, 'G5'), (4.66, .34, 'E5'), (5, .7, 'F5')], 0, lambda f, d: mute(f / 2, d, 1.), .5, 0, -.12); y = out(s, D, .105, .16, 1.4)
    if dur > far_[0] + .4: v = voice('yes3', 0., 1.45, 1000.); e = Seq(60, dur); e.sec(far_[0], v * np.minimum(1, (len(v) - np.arange(len(v))) / (.1 * SR)), .20, .25); w = e.out(); r = reverb(w.mean(axis=0), 1.4, 1.); q = min(w.shape[1], y.shape[1], r.shape[-1]); y[:, :q] += w[:, :q] + .25 * (r[:, :q] if r.ndim == 2 else np.stack([r[:q]] * 2))
    return y
def tension(dur): return build(dur, .1, dur * .5)
def riser(dur): return yell(dur, (.02, dur * .33, dur * .66))


SECTIONS = dict(yell=yell, velvet=velvet, dud=dud, sw1=sw1, sw2=sw2, sw3=sw3, flat=flat, circus=circus, deadair=deadair, noirpro=noirpro, clinic=clinic, closer=closer, mellow=mellow, surf=surf, nine=nine, far=far, heartbreak=heartbreak, opera=opera, caught=caught, hush=hush, um=um, letters=letters, oops=oops, build=build, final=final, buddies=buddies, tension=tension, riser=riser)
