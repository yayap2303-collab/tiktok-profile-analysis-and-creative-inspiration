"""Music for 'Hold up the sky' (Skytown). Everything is original. One tune of five notes: going DOWN it is the work song of the people
who push the sky up (tuba, stomps, 'Hey! Ho!'), turned upside down and going UP it belongs to the girl from the town upstairs
(celesta, ukulele). Under '300 years' both are played at once; at the party the same notes are sung: 'Put your hands down'."""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, piano, tuba, xylo, mix2, rim, roll, C, tension
from score_doomsday import organ, aah, mbox
from score_liar import harp
import sing as SG, song_sky as SO, score_color as SC
from score_color import ssaw, bassy, sq, donk, stomp, clp, revcym, rise, glue
SPB = 60 / 128.0; KEY = -2
SONGS = {'party': -0.5}
def N(nm, k=0): return nf(nm) * 2 ** ((KEY + k) / 12)                                          # written in D major
DOWN = [(0, .5, 'A4'), (.5, .5, 'G4'), (1, .9, 'F#4'), (2, .9, 'D4')]                          # hands down
UP = [(0, .5, 'D4'), (.5, .5, 'E4'), (1, .5, 'F#4'), (1.5, .5, 'G4'), (2, .5, 'F#4'), (2.5, .5, 'G4'), (3, 1.0, 'A4')]     # holding the sky
def tune(s, bar, b0, inst, g=0.5, octave=0, p=0.0, sc=1.0):
    for q, ln, nm in bar: s.at(b0 + q * sc, inst(N(nm) * 2 ** octave, ln * sc * s.spb), g, p)
def out(s, D=None, rms=0.12, wet=0.12, tail=1.2):
    y = s.out() + (D.out() if D is not None else 0); w = reverb(hp(y.mean(axis=0), 200), tail, 1.0); n = min(y.shape[1], w.shape[-1]); y[:, :n] += wet * (w[:, :n] if w.ndim == 2 else np.stack([w[:n]] * 2)); return norm(y, rms)
def cut(y, t, k):
    n = min(int(t * SR), y.shape[1]); y[:, n:] = 0; k = min(k, n); y[:, n - k:n] *= np.linspace(1, 0, k); return y
def bone(f, d): return brass(f, d * 0.86, 1.0, 1.35)
def cel(f, d): return SC.mbx(f, 1.5)
def pz(f, d=.3): return pluck(f, 0.32, 1.0, damp=0.985, bright=0.55, seed=int(f) % 83)


# ---------------- six people from the crowd ----------------
_h = {}
def shoutout(word, crowd=1.0):
    k = (word, crowd)
    if k not in _h:
        L, r = [], np.random.default_rng(len(word) * 7)
        for i, y in enumerate(SO.reply(word)):
            L.append((y, 0.42, (i - 2.5) / 3.0, r.uniform(0, .018), r.uniform(-30, 30)))
            for j in range(int(2 * crowd)): L.append((y, 0.16, r.uniform(-1, 1), r.uniform(.004, .040), r.uniform(-260, 260)))
        z = SG.stack(L); w = reverb(z.mean(axis=0), 0.9, 0.5); n = max(z.shape[-1], w.shape[-1]); o = np.zeros((2, n)); o[:, :z.shape[-1]] += z; o[:, :w.shape[-1]] += w * 0.4; _h[k] = o / (np.abs(o).max() + 1e-9) * 0.85
    return _h[k]
def vox(k, crowd=0.7, hi=0.18):
    key = ('v', k, crowd, hi)
    if key not in _h:
        y, L = SO.vocal(k); f0, sp, ap = SG.analyse(y.astype(np.float64)); o = SG.pw.synthesize(f0 * 2, sp, ap, SR, SG.FP * 1000).astype(np.float32); lo = SG.pw.synthesize(f0 / 2, sp, ap, SR, SG.FP * 1000).astype(np.float32); th = SG.pw.synthesize(f0 * 2 ** (4 / 12), sp, ap, SR, SG.FP * 1000).astype(np.float32)
        z = SG.stack([(y, 0.95, 0, 0, 0), (y, 0.30, -.85, .013, 9), (y, 0.30, .85, .021, -10), (o, hi, .35, .006, 0), (lo, 0.16, -.3, .004, 0), (y, .16 * crowd, -.6, .030, -26), (y, .16 * crowd, .6, .036, 24)]); w = reverb(hp(z.mean(axis=0), 300), 1.3, 1.0, pre=0.03); n = max(z.shape[1], w.shape[1]); q = np.zeros((2, n)); q[:, :z.shape[1]] += z; q[:, :w.shape[1]] += 0.10 * w; _h[key] = (q, L)
    return _h[key]


# ---------------- the work song: heave and ho ----------------
def work(dur, b0=0, hey=1.0):
    s, D = Seq(112, dur), Seq(112, dur); n = int(dur / s.spb) + 1
    for q in range(n):
        D.at(q, C('stp', stomp), 0.95 if q % 2 == 0 else 0.5); s.at(q, C(('tb', q % 4 // 2), lambda: tuba(N('D2') if q % 4 < 2 else N('A1'), .34, 1.0)), 0.75)
        if q % 2: D.at(q, C('cl', clp), 0.36); D.at(q, C('anv', lambda: hp(bell(1480, .5, 1.0, 1.0), 900)), 0.16, 0.4); D.at(q, C(('hey', q % 4), lambda: shoutout('Hey' if q % 4 == 1 else 'Ho', 0.6)), 0.42 * hey)
        D.at(q + .5, C('shk', lambda: shaker(1.0)), 0.3, -0.3)
    for b in range(0, n, 8): tune(s, DOWN, b, bone, 0.62, -1); tune(s, UP, b + 4, bone, 0.5, -1)
    for b in range(0, n, 4): s.at(b, C('sg', lambda: ssaw([N(x) for x in ('D3', 'A3', 'F#4')], .32, 2600)), 0.5); s.at(b + 2, C('sg2', lambda: ssaw([N(x) for x in ('A2', 'E3', 'C#4')], .32, 2600)), 0.5)
    return out(s, D, 0.13)
def slam(dur):
    s, D = Seq(112, dur), Seq(112, dur); D.sec(0, C('dk', donk), 1.1); D.sec(0, C('crp', lambda: crash(1.0, 1.6)), .5); s.sec(0, sum(brass(N(x), .5, 1.0, 1.8) for x in ('D2', 'D3', 'G#3', 'D4')) / 2.2, 1.0); s.sec(.02, C('p8', lambda: sub808(N('D1') * 1.0, .9, 1.0, glide_from=N('D2'), glide=.05, drive=2.2)), .9); return out(s, D, 0.13)
def horse(dur, now=1.5):
    """clip, clop: a giraffe learns to be a horse"""
    s, D = Seq(132, dur), Seq(132, dur); n = int(dur / s.spb) + 1
    for q in range(n):
        for x, f in ((0, 1050), (.5, 820)): D.at(q + x, C(('cc', f), lambda: np.sin(2 * np.pi * f * T(.07)) * np.exp(-T(.07) / .014)), 0.55, .25 if x else -.25)
        s.at(q, C(('ht', q % 2), lambda: tuba(N('D2') if q % 2 == 0 else N('A1'), .22, 1.0)), 0.7); s.at(q + .5, C('hu', lambda: uke(['D4', 'F#4', 'A4'], .14, 1.0)), 0.4)
    for q, ln, nm in ((0, .5, 'F#3'), (.5, .5, 'A3'), (1, .5, 'F#3'), (1.5, .5, 'D3'), (2, .5, 'E3'), (2.5, .5, 'F3'), (3, .9, 'E3'), (4, .5, 'A3'), (4.5, .5, 'G3'), (5, .9, 'D3')): s.at(q, reed(N(nm), ln * s.spb * .85, 1.0), 0.62)
    return out(s, D, 0.10)
def turn(dur, hit=0.96):
    s, D = Seq(112, dur), Seq(112, dur)
    for t, nm in ((0, 'D3'), (.24, 'F#3'), (.48, 'A3')): s.sec(t, sum(brass(N(nm) * k, .2, 1.0, 1.6) for k in (1, 1.5)) / 1.5, .8)
    s.sec(hit - .18, sum(brass(N(x), .5, 1.0, 1.9) for x in ('D3', 'A3', 'D4', 'F#4')) / 2, 1.0); D.sec(hit - .18, C('dk', donk), 1.0); D.sec(hit - .18, C('crp', lambda: crash(1.0, 1.6)), .4)
    for i in range(int((hit - .18) / .07)): D.sec(i * .07, C('snr', lambda: snare(0.8, 220, 0.10)), .05 + .22 * i * .07 / hit)
    k = max(.1, dur - hit - .45); t = T(k); s.sec(hit + .42, reed(N('G#2'), k * .9, 1.0) * np.minimum(1, t[:len(reed(N('G#2'), k * .9, 1.0))] / .02) if False else reed(N('G#2'), k * .8, 1.0), .7); return out(s, D, 0.12)
def dont(dur, hits=(0.12, 0.92, 1.40)):
    s, D = Seq(112, dur), Seq(112, dur)
    for i, t in enumerate(hits): s.sec(t, sum(brass(N(x) * 2 ** (i / 12), .34 if i < 2 else .7, 1.0, 1.9) for x in ('D2', 'D3', 'F3', 'G#3')) / 2.1, 1.0 + .15 * i); D.sec(t, C('tm', lambda: timpani(N('D2'), 1.0, 1.0)), 1.0); D.sec(t, C('stp', stomp), .8)
    D.sec(hits[2], C('crb', lambda: crash(1.2, 2.4)), .5); return out(s, D, 0.12, .2)
def itch(dur):
    s, D = Seq(126, dur), Seq(126, dur); w = ('D5', 'C#5', 'D5', 'D#5', 'D5', 'C#5', 'C5', 'C#5')
    for i in range(int(dur / s.spb * 4) + 1): s.at(i * .25, C(('iz', w[i % 8]), lambda: pz(N(w[i % 8]))), .30 + .035 * (i % 16), .35 * (-1) ** i); D.at(i * .25, C('shk', lambda: shaker(1.0)), .18 if i % 2 else .3, -.3)
    for q in range(0, int(dur / s.spb) + 1, 2): s.at(q, C(('ib', q % 4), lambda: bassp(N('D2') if q % 4 == 0 else N('G#2'), .3)), .8)
    return out(s, D, 0.085)
def pants(dur, fall=1.45):
    s, D = Seq(112, dur), Seq(112, dur)
    for i, (t, nm) in enumerate(((0, 'D3'), (.27, 'C#3'), (.54, 'C3'), (.81, 'B2'), (1.06, 'A#2'))):
        if t < fall - .05: s.sec(t, tuba(N(nm), .20, 1.0), .9); D.sec(t, C('rm', lambda: rim(1.0)), .5)
    k = .55; t = T(k); f = N('A3') * 2 ** (-1.6 * np.clip(t / k, 0, 1) ** 1.3); s.sec(fall, lp(np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR), 3000) * np.minimum(1, (k - t) / .05) * .5, .8); s.sec(fall + .50, tuba(N('D1') * 2, .5, 1.0), 1.1); D.sec(fall + .50, C('stp', stomp), .9); return out(s, D, 0.10)
def pics(dur):
    """paparazzi disco"""
    s, D = Seq(122, dur), Seq(122, dur); n = int(dur / s.spb) + 1
    for q in range(n):
        D.at(q, C('dk', donk), .8); D.at(q + .5, C('oh', lambda: hat(1.0, True)), .3)
        if q % 2: D.at(q, C('cl', clp), .5)
        r = ('D2', 'D2', 'G2', 'A2')[q % 4]
        for x in (0, .5): s.at(q + x, C(('pb', r, x), lambda: bassy(N(r) * (2 if x else 1), .12)), .75)
        for x in (.25, .75): s.at(q + x, C(('pg', q % 4 > 1), lambda: ssaw([N(z) for z in (('F#4', 'A4', 'D5') if q % 4 < 2 else ('G4', 'B4', 'D5'))], .07, 7000)), .75)
    tune(s, DOWN, 0, lambda f, d: brass(f, d * .7, 1.0, 1.9), .6); return out(s, D, 0.11)
def sand(dur, hit=1.12):
    """the sandwich of hope flies in slow motion, then lands on the face"""
    s, D = Seq(112, dur), Seq(112, dur); k = hit - .02; a = aah([N(x) for x in ('D4', 'F#4', 'A4', 'D5')], k, 1.0); a = a * np.linspace(.25, 1, a.shape[-1]) ** 1.2; s.sec(0, a, 1.0); s.sec(0, pad([N(x) for x in ('D3', 'A3', 'D4', 'F#4')], k * .92, 1.0, 2400, .15, .05), .8)
    for i, nm in enumerate(('D4', 'F#4', 'A4', 'D5', 'E5', 'F#5', 'A5', 'D6')): s.sec(.10 + i * .105, C(('hp', nm), lambda: harp(N(nm), .8, 1.0)), .45, -.6 + .15 * i)
    return cut(out(s, D, 0.11, .25), hit, 600)
def mid(dur):
    """a tired lullaby; the work song limps in three"""
    s, D = Seq(96, dur), Seq(96, dur)
    for i, (q, nm) in enumerate(((0, 'A4'), (1, 'G4'), (2, 'F#4'), (3, 'D4'))): s.at(q, 0.8 * cel(N(nm) * 2 * 2 ** (-.012 * i), 1), .7, .3 * (-1) ** i); s.at(q, .4 * cel(N(nm) * 2 ** (-.012 * i), 1), .6)
    for q in (0, 2): D.at(q, C('stp', stomp), .30); s.at(q, C(('mb', q), lambda: bassp(N('D2') if q == 0 else N('B1'), .6)), .8)
    s.sec(0, pad([N(x) for x in ('D3', 'A3', 'F#4')], max(.5, dur - .4), 1.0, 1200, .4, .4), .5); return out(s, D, 0.075, .3, 1.8)
def above(dur, up=1.10):
    """something is up there"""
    s, D = Seq(112, dur), Seq(112, dur); t = T(dur); s.sec(0, np.sin(2 * np.pi * N('D2') * t) * np.clip(t / .5, 0, 1) * (0.7 + .3 * np.sin(2 * np.pi * 5.5 * t)), .30)
    for i, nm in enumerate(('A5', 'G#5', 'D6', 'C#6', 'G#6')): s.sec(up + i * .11, C(('ab', nm), lambda: bell(N(nm), 1.4, 1.0, .5)), .30, (-1) ** i * .6)
    v = violin(N('G#5'), max(.3, dur - up), .8); s.sec(up, v * np.clip(np.arange(len(v)) / SR / .3, 0, 1), .22); return out(s, D, 0.07, .4, 2.2)
def row(dur, ans=1.57):
    """two people who are both right: a high clarinet and a low one shout the same tune at each other"""
    s, D = Seq(150, dur), Seq(150, dur); n = int(dur / s.spb) + 1
    for q in range(n): s.at(q, C(('rb', q % 2), lambda: pz(N('D3') if q % 2 == 0 else N('A2'))), .8); s.at(q + .5, C('ru', lambda: uke(['A3', 'C#4', 'G4'], .09, 1.0)), .45); D.at(q + .5, C('rm', lambda: rim(1.0)), .3)
    for i, (q, ln, nm) in enumerate(((0, .5, 'D5'), (.5, .5, 'E5'), (1, .5, 'F#5'), (1.5, .5, 'G5'), (2, .9, 'A5'), (3, .4, 'A5'))): s.at(q, reed(N(nm), ln * s.spb * .8, 1.0, 1.4), .42, .5)
    for q, ln, nm in ((0, .5, 'A2'), (.5, .5, 'G2'), (1, .5, 'F#2'), (1.5, .9, 'D2')): s.sec(ans + q * s.spb, reed(N(nm), ln * s.spb * .85, 1.0, 1.2), .8, -.5)
    return out(s, D, 0.095)
def her(dur, wow=1.05):
    """through the sky into the other town: the tune is upside down and pink"""
    s, D = Seq(120, dur), Seq(120, dur); t = T(wow); s.sec(0, np.sin(2 * np.pi * np.cumsum(N('D3') * 2 ** (np.clip(t / wow, 0, 1) ** 2)) / SR) * np.clip(t / wow, 0, 1) * .4, .5)
    for i in range(12): s.sec(wow - .72 + i * .06, C(('gl', i), lambda: harp(N(('D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6')[i]), .7, 1.0)), .20 + .03 * i, -.8 + .14 * i)
    q0 = wow / s.spb; D.at(q0, C('dk', donk), .9); D.at(q0, C('crb', lambda: crash(1.2, 2.4)), .45); s.sec(wow, pad([N(x) for x in ('D3', 'A3', 'D4', 'F#4', 'A4')], max(.5, dur - wow - .3), 1.0, 3000, .03, .3), .8)
    n = int((dur - wow) / s.spb) + 1
    for q in range(n): s.at(q0 + q, C(('hu', q % 4 // 2), lambda: uke(['D4', 'F#4', 'A4', 'D5'] if q % 4 < 2 else ['E4', 'G4', 'A4', 'C#5'], .22, 1.0)), .8); s.at(q0 + q + .5, C(('hu2', q % 4 // 2), lambda: uke(['D4', 'F#4', 'A4', 'D5'] if q % 4 < 2 else ['E4', 'G4', 'A4', 'C#5'], .16, .8, True)), .6); D.at(q0 + q, C('stl', lambda: stomp(.7)), .55 if q % 2 == 0 else .3); D.at(q0 + q + .5, C('shk', lambda: shaker(1.0)), .35, -.3); s.at(q0 + q, C(('hb', q % 4 // 2), lambda: bassp(N('D2') if q % 4 < 2 else N('A2'), .3)), .8)
    tune(s, UP, q0, cel, .55, 1, .25); tune(s, UP, q0, lambda f, d: flute(f, d * .9, 1.0), .40, 1, -.2); return out(s, D, 0.12, .2)
def years(dur, up=1.72, dn=2.60):
    """down below and up above, three hundred years at the same time"""
    s, D = Seq(112, dur), Seq(112, dur); n = int(dur / s.spb) + 1
    for q in range(n):
        D.at(q, C('stp', stomp), 1.0 if q % 2 == 0 else .55); D.at(q, C('tmq', lambda: timpani(N('D2'), 1.0, .7)), .5 if q % 2 == 0 else .25)
        for x in (.5, .75): D.at(q + x, C('tml', lambda: tom(110, .7)), .22, .3)
        if q % 2: D.at(q, C(('hey', q % 4), lambda: shoutout('Hey' if q % 4 == 1 else 'Ho', 0.6)), .30)
    tune(s, DOWN, 0, bone, .85, -1); tune(s, UP, 0, cel, .55, 1, .3); tune(s, UP, 0, lambda f, d: violin(f, d, 1.0), .36, 1, -.3); tune(s, DOWN, 4, bone, .85, -1); tune(s, UP, 4, cel, .55, 1, .3); tune(s, UP, 4, lambda f, d: violin(f, d, 1.0), .36, 1, -.3)
    for t, ns in ((up, ('D3', 'A3', 'D4', 'F#4')), (dn, ('G2', 'D3', 'G3', 'B3'))): s.sec(t, sum(brass(N(x), .42, 1.0, 1.7) for x in ns) / 2.2, .85); D.sec(t, C('dk', donk), .9)
    for i, ch in enumerate((('D3', 'A3', 'F#4'), ('G2', 'D3', 'B3'), ('A2', 'E3', 'C#4'))): s.at(i * 2, ssaw([N(x) for x in ch], 2 * s.spb * .95, 2200, atk=.03), .45)
    return out(s, D, 0.13, .18)
def count(dur, hits=(.24, .56, .72), go=1.11):
    s, D = Seq(112, dur), Seq(112, dur)
    for i, t in enumerate(hits): D.sec(t, C('tm', lambda: timpani(N('D2'), 1.0, 1.0)), .9); s.sec(t, sum(brass(N(x) * 2 ** (i * 2 / 12), .16, 1.0, 1.6) for x in ('D3', 'A3', 'D4')) / 1.8, .8)
    n = int(go / .055)
    for i in range(n): D.sec(i * .055, C('snr', lambda: snare(0.8, 220, 0.10)), .04 + .30 * (i / n) ** 1.6, .1)
    return cut(out(s, D, 0.12), go, 300)
def wed(dur):
    """the church organ has waited three hundred years too: wheezy, late and out of tune"""
    s, D = Seq(104, dur), Seq(104, dur)
    for q, ch in ((0, ('D3', 'F3', 'A3', 'D4')), (1, ('A2', 'E3', 'G3', 'C#4')), (2, ('D3', 'F3', 'A3', 'D4')), (3, ('G#2', 'D3', 'F3', 'B3'))):
        for k, g in ((1.0, 1), (1.019, .8), (.985, .6)): s.at(q, organ(N(ch[0]) * k / 2, s.spb * .8, 1.0), .22 * g); [s.at(q + .5, organ(N(x) * k, s.spb * .34, 1.0), .15 * g) for x in ch[1:]]
        D.at(q, C('stp', stomp), .4)
    for q, ln, nm in ((0, .75, 'A4'), (.75, .25, 'A4'), (1, .5, 'G4'), (1.5, .5, 'F4'), (2, .9, 'D4'), (3, .5, 'F4'), (3.5, .5, 'G#4')): [s.at(q, organ(N(nm) * k, ln * s.spb * .85, 1.0), .26) for k in (1.0, 1.016)]
    return out(s, D, 0.10, .3, 1.8)
def free(dur, back=2.02):
    """nobody holds anything: a lazy bossa that wakes up"""
    s, D = Seq(128, dur), Seq(128, dur); L = [('D', ['D4', 'F#4', 'A4', 'C#5'], 'D2'), ('G', ['G4', 'B4', 'D5', 'F#5'], 'G2'), ('A', ['E4', 'G4', 'A4', 'C#5'], 'A2')]; up = dur - 6 * SPB / 2 * 1.0
    n = int(dur / SPB) + 1
    for q in range(n):
        c, ch, r = L[(q // 2) % 3]
        for x in (0, .75): s.at(q + x, C(('fu', c, x), lambda: uke(ch, .20, 1.0, x > 0)), .75)
        s.at(q, C(('fb', r), lambda: bassp(N(r), .28)), .9); D.at(q + (.5 if q % 2 else 0), C('rm', lambda: rim(1.0)), .5, .3); D.at(q + .5, C('shk', lambda: shaker(1.0)), .35, -.3); D.at(q, C('shk', lambda: shaker(1.0)), .2, -.3)
    tune(s, UP, 0, lambda f, d: whistle(f, d * .92, 1.0), .42, 1, .2); m = min(1.4, dur - .2); D.sec(dur - m, rise(m), .55)
    for i in range(12): D.sec(dur - 12 * SPB / 4 + i * SPB / 4, C('snr', lambda: snare(0.8, 220, 0.10)), .10 + .04 * i)
    y = out(s, D, 0.10, .12); a = int(.045 * SR); y[:, -a:] = 0; return y


# ---------------- the party ----------------
CHP = [('D2', ('A3', 'D4', 'F#4', 'A4')), ('G2', ('B3', 'D4', 'G4', 'B4')), ('B1', ('B3', 'D4', 'F#4', 'B4')), ('A2', ('A3', 'C#4', 'E4', 'A4'))]
def groove(s, D, beats, stops=()):
    K = []
    for q in range(beats):
        root, ch = CHP[0] if q < 4 else CHP[1] if q < 7 else CHP[3] if q < 8 else CHP[2] if q < 10 else CHP[0]
        if any(a <= q < b for a, b in stops): continue
        D.at(q, C('dk', donk), .92); K.append(q * SPB)
        if q % 2: D.at(q, C('cl', clp), .62)
        D.at(q + .5, C('oh', lambda: hat(1.0, True)), .36, .2)
        for x, g in ((0, .14), (.25, .24), (.5, .12), (.75, .28)): D.at(q + x, C(('hh', g), lambda: hat(0.8)), g, -.25)
        for x, k in ((0, 1), (.5, 2), (.75, 1)): f = N(root) * (1 if N(root) > 52 else 2) * k; s.at(q + x, C(('ob', root, k), lambda: bassy(f, SPB * .24, 800)), .74 if x else .5)
        for x in ((0, .75) if q % 2 == 0 else (.5,)): s.at(q + x, C(('st', ch), lambda: ssaw([N(z) for z in ch], SPB * .40, 5600)), .92)
        for x in (.25, .5, .75): s.at(q + x, C(('gt', ch, x == .5), lambda: hp(sum(pluck(N(z) * 2, .08, 1.0, damp=.95, bright=.8, seed=int(N(z)) % 77) for z in ch[1:]) / 2, 700)), .50, .55)
    return K
def party(dur, voice=True, clean=False):
    s, D, V = Seq(128, dur), Seq(128, dur), Seq(128, dur); K = groove(s, D, 12, ((10.9, 12),)); D.sec(0, C('crb', lambda: crash(1.2, 2.4)), .62); D.at(8, C('crb', lambda: crash(1.2, 2.4)), .4); D.sec(0, C('dk', donk), .6)
    for b, k in ((0, 's1'), (4, 's2'), (8, 's3')):
        if voice: z, L = vox(k, .8, .20); t0 = b * SPB - L; V.sec(max(0, t0), z[:, int(max(0, -t0) * SR):], 1.0)
    for b in (3, 3.5):
        V.at(b, shoutout('Down', 1.5), .95); D.at(b, C('stp', stomp), .7); s.at(b, C(('dn', b), lambda: ssaw([N(z) for z in ('D3', 'A3', 'D4', 'F#4')], .14, 7000)), .9)
    tune(s, DOWN, 0, lambda f, d: .55 * sq(f, d * .8, .5, 5200), .42, 1, .18); tune(s, UP, 4, lambda f, d: .55 * sq(f, d * .8, .5, 5200), .42, 1, .18); tune(s, DOWN, 8, lambda f, d: .55 * sq(f, d * .8, .5, 5200), .42, 1, .18); tune(s, UP, 4, lambda f, d: bell(f * 2, .5, 1.0, .8), .20, 1, -.35)
    for i in range(6): s.at(6.5 + i * .25, C(('br', i), lambda: harp(N(('A4', 'B4', 'C#5', 'D5', 'E5', 'F#5')[i]), .4, 1.0)), .3, .4)
    for b, g in ((10, 1.0), (11, 1.15), (11.5, 1.3)): D.at(b, C('stp', stomp), 1.5 * g); D.at(b, C('dk', donk), 1.0); D.at(b, C('cl', clp), .7); s.at(b, C(('sm', b), lambda: ssaw([N(z) * (1 if b < 11 else 1.0595 if b == 11 else 1.1225) for z in ('D2', 'D3', 'A3', 'D4')], .20, 5200)), 1.1); K.append(b * SPB)
    D.at(7, C('rv', lambda: revcym(.46)), .5); D.at(9, C('rv', lambda: revcym(.46)), .55)
    if dur > 12 * SPB + .05: D.at(12, C('dk', donk), 1.1); D.at(12, C('crb', lambda: crash(1.2, 2.4)), .6); s.at(12, ssaw([N(z) for z in ('D3', 'A3', 'D4', 'F#4')], .26, 5200), 1.0); K.append(12 * SPB)
    return SC.master(s, D, K, dur, V if voice else None, .30, .17)
def after(dur, stop=1.05):
    """the band plays on, then the town tips over: tape stop, a deep rumble"""
    d = stop + 1.6; s, D = Seq(128, d), Seq(128, d); K = groove(s, D, 4); y = SC.master(s, D, K, d, rms=.15); n = y.shape[1]; a = int(stop * SR); m = n - a; t = np.arange(m) / SR; sp = np.clip(1 - t / .5, 0, 1) ** 1.2; pos = a + np.cumsum(sp); z = np.stack([np.interp(pos, np.arange(n), q) for q in y]) * np.clip(1.15 - t / .5, 0, 1); y = np.concatenate([y[:, :a], z], axis=1)
    o = np.zeros((2, int(dur * SR))); k = min(o.shape[1], y.shape[1]); o[:, :k] += y[:, :k]; t = T(max(.1, dur - stop)); r = lp(noise(len(t) / SR, seed=3), 140) * 1.6 + .5 * np.sin(2 * np.pi * np.cumsum(38 + 6 * np.sin(2 * np.pi * 3 * t)) / SR); r = r[:len(t)] * np.clip(t / .08, 0, 1); k = min(len(r), o.shape[1] - a); o[:, a:a + k] += r[:k] * .35; return o
def saw(dur, you=.80):
    """a heartbeat, and a very quiet thought"""
    s, D = Seq(112, dur), Seq(112, dur); v = violin(N('A5'), max(.4, you - .02), .8); s.sec(0, v * np.linspace(.2, 1, len(v)), .20)
    for t in (0, .16, .52, .68): D.sec(t, C('hb', lambda: lp(stomp(1.0), 160)), .9)
    s.sec(you, C('p8', lambda: sub808(N('D1'), .9, 1.0, glide_from=N('D2'), glide=.05, drive=2.2)), .8); s.sec(you, C('yb', lambda: bell(N('D6'), 1.6, 1.0, .5)), .35); s.sec(you, aah([N(x) for x in ('D4', 'G#4', 'D5')], max(.3, dur - you - .05), 1.0), .5); return out(s, D, 0.09, .35, 2.0)
def hand(dur):
    """the party again, out of the little speaker of a phone"""
    y = party(12 * SPB, False)[:, int(4 * SPB * SR):]; k = int(dur * SR); y = np.tile(y, (1, 1 + k // y.shape[1]))[:, :k].mean(axis=0); y = sat(bp(bp(y, 650, 3400), 650, 3400) * 5, 1.6); w = reverb(y, .35, .25); w = w.mean(axis=0) if w.ndim == 2 else w; m = min(len(y), len(w)); return norm(np.stack([y[:m] + .3 * w[:m]] * 2), .055)
def please(dur):
    s = Seq(92, dur)
    for i, (q, nm) in enumerate(((0, 'A4'), (.5, 'G4'), (1, 'F#4'), (2, 'E4'))): s.at(q, cel(N(nm) * 2, 1), .7, .3 * (-1) ** i)
    s.sec(0, pad([N(x) for x in ('G2', 'D3', 'B3', 'E4')], max(.5, dur - .3), 1.0, 1500, .2, .3), .7); return out(s, None, 0.07, .3, 1.8)


SECTIONS = {'work': work, 'slam': slam, 'horse': horse, 'turn': turn, 'dont': dont, 'itch': itch, 'pants': pants, 'pics': pics, 'sand': sand, 'mid': mid, 'tension': tension, 'above': above, 'row': row, 'her': her, 'years': years, 'count': count, 'wed': wed, 'free': free, 'party': party, 'after': after, 'saw': saw, 'hand': hand, 'please': please, 'riser': lambda d: np.stack([rise(d)] * 2)}
