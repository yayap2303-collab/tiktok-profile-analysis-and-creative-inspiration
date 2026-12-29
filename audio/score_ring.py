"""Music for 'Pick Up The Phone'. The ringtones are world-famous tunes that belong to everybody (Offenbach, Rossini, Mozart,
Beethoven, Rimsky-Korsakov, Strauss), played here as modern dance music by the town's own synthesizers; the last ringtone is new.
Huss has the fastest one, and because Grandma never hangs up it plays in every shape: rave, inside a fridge, on a bridge,
fighting with the moon's fanfare and, after four hours of crawling, on a very tired tuba."""
import numpy as np
from synth import *
import score_color as SC
from score_color import donk, clp, stomp, revcym, sweep, rise, pump, glue, sq, bassy, ssaw, echo
from score_storm import Seq, C, norm, mix2, tuba, xylo, piano, roll, bassp, violin
from score_doomsday import organ, aah, mbox
from score_nuts import mx
DUCK = {'silent': -4.5, 'rule': -3.0, 'goalie': -3.5, 'free': -3.5, 'gran': -2.5, 'mine': -1.0, 'bridge': -1.0, 'pick': -2.0, 'yours': -1.0}      # extra room for these lines (dB)
SONGS = {'cancan': -2.0, 'tell': -1.0, 'turk': -2.0, 'beeth': -1.0, 'bee': -2.5, 'bee2': -3.5}      # level against the narration (dB)
def n_(nm, k=0): return nf(nm) * 2 ** (k / 12)
def horns(ns, d, b=1.8, v=1., k=0): return sum(brass(n_(n, k), d, v, b) for n in ns) / max(1.6, len(ns) ** .8)
def out(s, D=None, rms=.15, wet=.06, room=1.0, drive=1.15, K=None):
    y = s.out(); n = y.shape[1]
    if K is not None: y = y * pump(n, K, .55, .11)
    if D is not None: y = y + D.out()[:, :n]
    if wet: w = reverb(hp(y.mean(axis=0), 200), room, 1.0); m = min(n, w.shape[1]); y[:, :m] += wet * w[:, :m]
    return norm(glue(y, drive), rms)
def ld(f, d, v=1., cut=6500):
    """bright lead of a cheap phone: pulse plus a glockenspiel edge"""
    return C(('ld', round(f, 1), round(d, 3), cut), lambda: mx(sq(f, d, .28, cut) * .8, sq(f * 1.006, d, .5, cut * .8) * .4, xylo(f * 2, min(.35, d + .1)) * .30)) * v
def line(s, notes, b0, inst, g=.5, p=0., gate=.92, k=0):
    b = b0
    for nm, d in notes:
        if nm != '-':
            for q in (nm if isinstance(nm, tuple) else (nm,)): s.at(b, inst(n_(q, k), d * s.spb * gate), g, p)
        b += d
    return b
def four(s, D, b0, n, root, oom=None, hats=1., k=1., clap_=True):
    """pumping dance beat over `n` beats; root(b) names the bass note"""
    K = []
    for i in range(n):
        b = b0 + i; D.at(b, C('dk', donk), .95 * k); K.append(b * D.spb)
        if i % 2 and clap_: D.at(b, C('cl', clp), .60 * k)
        D.at(b + .5, C('oh', lambda: hat(1., True)), .30 * hats, .2)
        for x in (.25, .75): D.at(b + x, C('hh', lambda: hat(.7)), .20 * hats, -.25)
        r = n_(root(i))
        while r > 70: r /= 2
        while r < 36: r *= 2
        for x in (.5, .75) if i % 2 == 0 else (.25, .5, .75): s.at(b + x, C(('bs', round(r, 1), round(s.spb, 3)), lambda: bassy(r * 2, s.spb * .24)), .62)
        if oom: s.at(b + .5, C(('om', oom(i)), lambda: horns(oom(i), .13, 1.9)), .60, .15)
    return K

# ---------------- 0 the robbery ----------------
def stick(dur):
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C('sk', lambda: horns(('E2', 'Bb2', 'E3', 'Bb3'), .55, 2.1)), 1.0); D.sec(0, C('dk', donk), 1.1); D.sec(0, C('crs', lambda: crash(1., 1.2)), .5)
    s.sec(.66, C('sk2', lambda: horns(('E2', 'B2', 'F3', 'C4'), .30, 2.2)), 1.0); D.sec(.66, C('dk', donk), 1.1); s.sec(.72, C('tr', lambda: roll(82, max(.3, dur - .72))), .5); return out(s, D, .15, .10)

# ---------------- 1 Offenbach: the galop everybody knows ----------------
CAN = [('C5', 2), ('D5', .5), ('F5', .5), ('E5', .5), ('D5', .5), ('G5', 1), ('G5', 1), ('G5', .5), ('A5', .5), ('E5', .5), ('F5', .5), ('D5', 1), ('D5', 1), ('D5', .5), ('F5', .5), ('E5', .5), ('D5', .5), ('C5', .5), ('C6', .5), ('B5', .5), ('A5', .5), ('G5', .5), ('F5', .5), ('E5', .5), ('D5', .5), ('C5', 1)]
CANR = ['C2', 'C2', 'G1', 'G1', 'C2', 'C2', 'C2', 'C2', 'G1', 'G1', 'G1', 'G1', 'C2', 'F1', 'G1', 'G1', 'C2']; TRI = {'C': ('E4', 'G4', 'C5'), 'G': ('D4', 'F4', 'B4'), 'F': ('F4', 'A4', 'C5')}
def cancan(dur):
    s, D = Seq(150, dur), Seq(150, dur); n = int(dur / s.spb) + 1; K = four(s, D, 0, n, lambda i: CANR[i % 16], lambda i: TRI[CANR[i % 16][0]]); b = 0
    while b < n: line(s, CAN, b, lambda f, d: ld(f, d), .60); line(s, CAN, b, lambda f, d: C(('hc', round(f), round(d, 2)), lambda: brass(f, d, 1., 2.0)), .42, -.25); b += 16
    D.at(0, C('crs', lambda: crash(1., 1.2)), .55); D.at(8, C('crs', lambda: crash(1., 1.2)), .4); return out(s, D, .17, .06, K=K)

# ---------------- 2 Rossini: the cavalry ----------------
def tell(dur):
    s, D = Seq(152, dur), Seq(152, dur); n = int(dur / s.spb) + 1
    T_ = [('G4', .25), ('G4', .25), ('G4', .5), ('G4', .25), ('G4', .25), ('G4', .5), ('G4', .25), ('G4', .25), ('C5', .5), ('D5', .5), ('E5', .5)]
    H_ = [(('E4', 'C4'), .25), (('E4', 'C4'), .25), (('E4', 'C4'), .5), (('E4', 'C4'), .25), (('E4', 'C4'), .25), (('E4', 'C4'), .5), (('E4', 'C4'), .25), (('E4', 'C4'), .25), ('E4', .5), ('G4', .5), ('G4', .5)]
    K = four(s, D, 0, n, lambda i: ['C2', 'C2', 'C2', 'G1'][i % 4], None, 1.1); tp = lambda f, d: C(('tp', round(f), round(d, 2)), lambda: mx(brass(f, d * .8, 1., 2.3), sq(f, d * .8, .3, 7000) * .5))
    for b in range(0, n, 4): line(s, T_, b, tp, .80, .1); line(s, H_, b, tp, .40, -.3); line(s, T_, b, lambda f, d: ld(f * 2, d), .30)
    for i in range(n * 4): D.at(i * .25, C(('hf', i % 4 in (0, 1)), lambda: tom(210 if i % 2 else 160, .8, .09)), .0 if i % 4 == 3 else .40, .25 * (-1) ** i)
    D.at(0, C('crs', lambda: crash(1., 1.2)), .6); return out(s, D, .17, .06, K=K)

# ---------------- 3 Mozart, played by a robot ----------------
def turk(dur):
    s, D = Seq(162, dur), Seq(162, dur); n = int(dur / s.spb) + 1
    M_ = [('B4', .25), ('A4', .25), ('G#4', .25), ('A4', .25), ('C5', .5), ('-', .5), ('D5', .25), ('C5', .25), ('B4', .25), ('C5', .25), ('E5', .5), ('-', .5), ('F5', .25), ('E5', .25), ('D#5', .25), ('E5', .25), ('B5', .25), ('A5', .25), ('G#5', .25), ('A5', .25), ('B5', .25), ('A5', .25), ('G#5', .25), ('A5', .25), ('C6', 1)]
    rb = lambda f, d: C(('rb', round(f), round(d, 2)), lambda: mx(sq(f, d * .85, .15, 5200), sq(f / 2, d * .85, .5, 2500) * .6, bp(np.sin(2 * np.pi * f * T(d * .85)) * np.sign(np.sin(2 * np.pi * 95 * T(d * .85))), 700, 3600) * .5))
    K = four(s, D, 0, n, lambda i: ['A1', 'A1', 'A1', 'A1', 'E1', 'E1', 'E1', 'A1'][i % 8], lambda i: ('A3', 'C4', 'E4') if i % 8 < 4 else ('G#3', 'B3', 'E4'), .8)
    for b in range(0, n, 8): line(s, M_, b, rb, .80); line(s, M_, b, lambda f, d: ld(f * 2, d), .22, .3)
    return out(s, D, .16, .05, K=K)

# ---------------- 4 Beethoven: fate, twice ----------------
def beeth(dur, one=.52, two=1.72):
    """`one` and `two` are the seconds of the two long notes"""
    s, D = Seq(108, dur), Seq(108, dur)
    for t0, a, z, L in ((one, ('G1', 'G2', 'G3', 'G4'), ('Eb1', 'Eb2', 'Eb3', 'Eb4'), .98), (two, ('F1', 'F2', 'F3', 'F4'), ('D1', 'D2', 'D3', 'D4'), max(.3, dur - two))):
        for i in range(3): t = t0 - (3 - i) * .165; s.sec(t, C(('bt', a), lambda: mx(horns(a, .11, 2.1), .6 * organ(n_(a[2]), .11))), 1.0); D.sec(t, C('dk', donk), .8); D.sec(t, C('tb', lambda: timpani(98, .8, .4)), .5)
        s.sec(t0, C(('bz', z, round(L, 2)), lambda: mx(horns(z, L * .8, 2.2) * np.linspace(1, .55, int(0) or len(horns(z, L * .8, 2.2))), .7 * organ(n_(z[2]), L * .8), .5 * organ(n_(z[1]), L * .8))), 1.15); D.sec(t0, C('dk', donk), 1.2); D.sec(t0, C('cl', clp), .7); D.sec(t0, C('tz', lambda: timpani(78, 1., 1.2)), .9); D.sec(t0, C('crs', lambda: crash(1., 1.2)), .55); s.sec(t0, C(('sb', z), lambda: sub808(n_(z[1]), .8, 1., glide_from=n_(z[1]) * 2, glide=.05, drive=2.4)), .8)
    return out(s, D, .18, .12, 1.8)

# ---------------- 5 Rimsky-Korsakov: the bee ----------------
CHR = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def down(a, o, n): i = CHR.index(a) + 12 * o; return [CHR[(i - k) % 12] + str((i - k) // 12) for k in range(n)]
BEE = ['E6', 'D#6', 'D6', 'C#6', 'D6', 'C#6', 'C6', 'B5', 'C6', 'B5', 'A#5', 'A5', 'G#5', 'G5', 'F#5', 'F5', 'E5', 'D#5', 'D5', 'C#5', 'D5', 'C#5', 'C5', 'B4', 'C5', 'B4', 'A#4', 'A4', 'G#4', 'G4', 'F#4', 'F4', 'E4', 'D#4', 'D4', 'C#4', 'D4', 'C#4', 'C4', 'B3', 'E4', 'D#4', 'D4', 'C#4', 'D4', 'C#4', 'C4', 'B3', 'E4', 'D#4', 'D4', 'C#4', 'C4', 'F4', 'E4', 'D#4', 'E4', 'D#4', 'D4', 'C#4', 'C4', 'C#4', 'D4', 'D#4']
OST = ['A4', 'G#4', 'G4', 'F#4', 'F4', 'A#4', 'A4', 'G#4', 'A4', 'G#4', 'G4', 'F#4', 'F4', 'F#4', 'G4', 'G#4']; TUNE = [q[:-1] + str(int(q[-1]) - 1) for q in BEE[:32]] + OST + OST + [q[:-1] + str(int(q[-1]) + 1) for q in OST] + [q[:-1] + str(int(q[-1]) + 1) for q in OST]
def bz(f, d, wob=0.): t = T(d + .02); ph = 2 * np.pi * f * t + wob * np.sin(2 * np.pi * 28 * t); y = np.sin(ph) + .55 * np.sign(np.sin(ph)) + .35 * np.sin(2 * ph); return lp(sat(y, 1.4), min(9000, 6 * f + 1500)) * np.minimum(1, t / .003) * np.minimum(1, (d + .02 - t) / .02) * .34
def bee_(dur, bpm=172, b0=0, drums=1., lead=1., low=True, oct_=True):
    s, D = Seq(bpm, dur), Seq(bpm, dur); n = int(dur / s.spb) + 1; RT = ['A1', 'A1', 'A1', 'A1', 'A1', 'A1', 'D1', 'E1']; K = four(s, D, 0, n, lambda i: RT[(i + b0) % 8], lambda i: ('A3', 'C4', 'E4') if (i + b0) % 8 < 6 else ('G#3', 'B3', 'E4'), drums, drums) if drums else []
    for i in range(n * 4):
        nm = TUNE[(i + b0 * 4) % 96]; f = n_(nm); s.at(i * .25, C(('bz', nm, bpm), lambda: bz(f, s.spb * .24, .6)), .62 * lead, .35 * np.sin(i * .35))
        if oct_: s.at(i * .25, C(('bx', nm, bpm), lambda: ld(f * 2 if f < 700 else f, s.spb * .2)), .26 * lead, -.3 * np.sin(i * .35))
        if drums and i % 2: D.at(i * .25, C('sn16', lambda: snare(.7, 240, .09)), .12 + .08 * (i % 4 == 3), -.1)
    return s, D, K
def bee(dur, go=2.68):
    """a proud little solo under the words, then everything at once at `go`"""
    s, D, K = bee_(dur, 172, 0, 0, .55, oct_=False); g = int(go * SR); s2, D2, K2 = bee_(max(.4, dur - go), 172, 0); a = s.out(); a[:, g:] = 0; D.sec(max(0, go - .45), C('rv', lambda: revcym(.45)), .8); y = out(s2, D2, .17, .05, K=K2); a = norm(a[:, :max(1, g)], .055); r = np.zeros((2, int(dur * SR))); r[:, :a.shape[1]] += a[:, :r.shape[1]]; n = min(y.shape[1], r.shape[1] - g); r[:, g:g + n] += y[:, :n]; return r + D.out()[:, :r.shape[1]] * .12
def bee2(dur):
    """Grandma calls: the whole town, with a horn riff"""
    s, D, K = bee_(dur, 172, 0, 1.); D.at(0, C('crs', lambda: crash(1., 1.6)), .7)
    for b in range(0, int(dur / s.spb) + 1, 4):
        for x, ch in ((0, ('A2', 'E3', 'A3', 'C4')), (1.5, ('A2', 'E3', 'A3', 'C4')), (3, ('G#2', 'E3', 'G#3', 'B3'))): s.at(b + x, C(('hr', ch), lambda: horns(ch, .20, 2.1)), .75)
    return out(s, D, .16, .06, K=K)
def inside(dur, cuts=(0, 1.14, 2.22)):
    """the same party heard from inside a fridge, a dog and a hot dog"""
    s, D, K = bee_(dur, 172, 8, 1.); y = s.out() * pump(s.out().shape[1], K, .5, .11) + D.out(); n = y.shape[1]; r = np.zeros_like(y); X = list(cuts) + [dur]
    for i, (a, b, lo, hi, rm) in enumerate(((X[0], X[1], 90, 620, .5), (X[1], X[2], 160, 1150, .35), (X[2], X[3], 60, 480, .2))):
        A, B = int(a * SR), min(n, int(b * SR))
        if B - A < 400: continue
        z = np.stack([bp(q, lo, hi) for q in y[:, A:B]]); w = reverb(z.mean(axis=0), rm + .2, 1.); m = min(B - A, w.shape[1]); z[:, :m] += .35 * w[:, :m]; r[:, A:B] = norm(z, .12)
    return r
def bridge(dur, crack=2.10):
    """flossing on a bridge: the bee as an epic, then the crack"""
    s, D, K = bee_(dur, 172, 0, 1.); g = int(crack * SR)
    for b, ch in enumerate([('A2', 'E3', 'A3', 'C4'), ('F2', 'C3', 'A3', 'C4'), ('G2', 'D3', 'G3', 'B3'), ('E2', 'B2', 'G#3', 'B3')]): s.at(b * 2, C(('br', ch), lambda: mx(horns(ch, .62, 2.0), aah([n_(q, 12) for q in ch[1:]], .7) * .5)), .85)
    y = out(s, D, .16, .10, 1.6, K=K); f = y[:, g:]; n = f.shape[1]; pos = np.cumsum(np.linspace(1, .25, n)); idx = np.clip(pos.astype(int), 0, n - 1); y[:, g:] = f[:, idx] * np.linspace(1, .1, n); return y
def moonm(dur, zara=2.08):
    """midnight: the bee is still going, far below, then a second phone starts in the sky"""
    s, D, K = bee_(dur, 172, 8, .55, .6); g = int(zara * SR); y = out(s, D, .10, .10, 1.4, K=K); z = Seq(120, dur); ZQ = Seq(120, dur); tp = lambda f, d: mx(brass(f, d, 1., 2.3), organ(f, d) * .5)
    for t, nm, d in ((zara, 'C4', .34), (zara + .36, 'G4', .34), (zara + .72, 'C5', .62)): z.sec(t, tp(n_(nm), d), .9); z.sec(t, tp(n_(nm) / 2, d), .6)
    for t, ch, d in ((zara + 1.36, ('C3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5'), .15), (zara + 1.52, ('C3', 'G3', 'C4', 'Eb4', 'G4', 'C5', 'Eb5'), max(.3, dur - zara - 1.52))): z.sec(t, horns(ch, d, 2.2), 1.3); ZQ.sec(t, C('tz', lambda: timpani(78, 1., 1.2)), .8); ZQ.sec(t, C('crs', lambda: crash(1., 1.2)), .4)
    q = out(z, ZQ, .15, .14, 2.0); y[:, :g] *= .8; m = min(q.shape[1], y.shape[1]); y[:, :m] = y[:, :m] * .75 + q[:, :m] * .95; return norm(glue(y, 1.1), .15)
def wormm(dur):
    """four hours later: the bee on a tuba that wants to go to bed"""
    s, D = Seq(100, dur), Seq(100, dur); nt = OST + OST
    for i in range(int(dur / s.spb * 2) + 1): f = n_(nt[i % 32]) / 4; s.at(i * .5, C(('tw', round(f, 1)), lambda: tuba(f, s.spb * .46, 1.)), .95); s.at(i * .5, C(('tx', round(f, 1)), lambda: xylo(f * 8, .25)), .16, .3)
    for i in range(int(dur / s.spb) + 1): s.at(i + .5, C(('ooh', i % 2), lambda: horns(('A3', 'C4', 'E4'), .10, 1.0)), .22, .2); D.at(i, C('kb', lambda: kick(.6)), .4); D.at(i + .5, C('sh', lambda: shaker(.8)), .4)
    return out(s, D, .11, .10)
# ---------------- 6 Grandma's garden ----------------
def _far(dur, b0=0, fc=1500, g=1.):
    s, D, K = bee_(dur, 172, b0, 0, .9); return np.stack([bp(q, 420, fc) for q in s.out()]) * g
def garden(dur):
    """she cannot hear it; everybody else can: a tiny phone speaker over a cosy waltz-like pluck"""
    s = Seq(96, dur); ch = [('C3', 'E4', 'G4'), ('A2', 'C4', 'E4'), ('F2', 'A3', 'C4'), ('G2', 'B3', 'D4')]
    for i in range(int(dur / s.spb / 2) + 1):
        a = ch[i % 4]; s.at(i * 2, C(('gb', a[0]), lambda: bassp(n_(a[0]), .5)), .8)
        for x in (.5, 1., 1.5): s.at(i * 2 + x, C(('gp', a, x), lambda: sum(pluck(n_(q, 12), .4, .8, seed=3) for q in a[1:])), .30, .2)
    y = s.out(); f = _far(dur, 0); return norm(y, .070) + norm(f, .040)[:, :y.shape[1]]
def stare(dur): f = _far(dur, 8, 2600); return norm(f * np.linspace(.5, 1.3, f.shape[1]), .055)
def flash(dur, n=5):
    """everywhere he looked: the full blast in little pieces"""
    y = bee2(dur); m = y.shape[1]; q = np.ones(m); st = m // n
    for i in range(1, n): q[i * st - 700:i * st] = np.linspace(1, 0, 700); q[i * st:i * st + 200] = np.linspace(0, 1, 200)
    D = Seq(120, dur); [D.sec(i * dur / n, C('dk', donk), .9) for i in range(n)]; [D.sec(i * dur / n, C('cl', clp), .5) for i in range(n)]; return norm(y * q + D.out()[:, :m], .18)
def sleep(dur):
    """a music box, everybody is on the floor"""
    s = Seq(76, dur); t = T(dur); cr = sum(np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * 27 * t + p) > .2) * (np.sin(2 * np.pi * r * t + p) > .55) for f, r, p in ((4300, 1.1, 0), (3950, .9, 2), (4650, 1.3, 4))) * .010
    for b, nm in enumerate(('G5', 'E5', 'C5', 'G4', 'A4', 'C5', 'G4')): s.at(b * .75 + .25, mbox(n_(nm), 1.6), .30, .3 * np.sin(b))
    s.sec(0, pad([n_(q) for q in ('C3', 'G3', 'E4')], dur, 1., 900, .4, .6), .35); y = s.out() + cr[:s.out().shape[1]]; return norm(y, .050)
# ---------------- 7 a new ringtone: yours ----------------
def yours(dur, pulse=.0):
    """a friendly wooden phone tune of its own; gets a kick drum when people start to move"""
    s, D = Seq(128, dur), Seq(128, dur); nt = [('E5', 0), ('B5', .5), ('G5', 1), ('B5', 1.5), ('E6', 2.25), ('D6', 2.75), ('B5', 3.25)]; hm = [('E4', 'G4', 'B4'), ('C4', 'E4', 'G4'), ('D4', 'F#4', 'A4'), ('B3', 'D#4', 'F#4')]
    n = int(dur / s.spb) + 1
    for b in range(0, n, 4):
        for nm, x in nt: f = n_(nm); s.at(b + x, C(('mr', nm), lambda: mx(marimba(f, .5, 1.), .35 * bell(f * 2, .5, .6))), .85, .25 * np.sin(x * 3)); s.at(b + x + .02, C(('m2', nm), lambda: marimba(f / 2, .4, .8)), .35)
        for x in (0, 1, 2, 3): s.at(b + x, C(('mh', hm[(b // 4) % 4]), lambda: sum(marimba(n_(q), .4, .7) for q in hm[(b // 4) % 4])), .22)
    if pulse:
        for i in range(n):
            if i * s.spb >= pulse - .02: D.at(i, C('dk', donk), .8); D.at(i + .5, C('oh', lambda: hat(1., True)), .22); (i % 2) and D.at(i, C('cl', clp), .5); D.at(i + .5, C('bsy', lambda: bassy(n_('E2'), s.spb * .3)), .5)
    return out(s, D, .13, .08)
def yoursB(dur): return yours(dur, max(.05, dur - 1.55))
def cosy(dur):
    """a careful step on tiptoe"""
    s, D = Seq(132, dur), Seq(132, dur)
    for i, nm in enumerate(['C3', 'G3', 'E3', 'G3', 'A2', 'E3', 'C3', 'E3'] * 2): s.at(i * .5, C(('cs', nm), lambda: pluck(n_(nm), .35, 1., damp=.985, bright=.5, seed=4)), .7, -.2); (i % 2) and s.at(i * .5, C('csx', lambda: xylo(n_('G5'), .2)), .20, .3); D.at(i * .5, C('fs', lambda: rimlike()), .16 if i % 2 else .0)
    return out(s, D, .075, .10)
def rimlike(): return bp(noise(.03, seed=2), 1500, 5000) * np.exp(-T(.03) / .008)
def lost(dur, pats=(.55, .80, 1.10)):
    """nothing. three pats on empty pockets, one low note"""
    s = Seq(100, dur); s.sec(.05, C('lo', lambda: ep_(n_('A2'), 1.6)), .5); s.sec(1.02, C('lo2', lambda: ep_(n_('G#2'), 1.0)), .5); return norm(reverb(s.out().mean(axis=0), 1.6, .2), .045)
def ep_(f, d): t = T(d); return (np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .3))) * np.exp(-t / (.45 * d)) * np.minimum(1, t / .01)
def tension(dur): s = Seq(100, dur); s.sec(0, roll(82, dur), .7); return norm(s.out(), .06)
def riser(dur): return np.stack([rise(max(.2, dur))] * 2) * .5
SECTIONS = dict(stick=stick, cancan=cancan, cosy=cosy, tell=tell, turk=turk, beeth=beeth, bee=bee, lost=lost, bee2=bee2, inside=inside, bridge=bridge, moonm=moonm, wormm=wormm, garden=garden, stare=stare, flash=flash, sleep=sleep, yours=yoursB, tension=tension, riser=riser)
