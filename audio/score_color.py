"""Music for 'The Boy With One Color' (Neon Town). Everything is written for this story: 126 BPM, G minor.
One tune runs through all of it, the chorus 'Feel it in your feet': a synth hook in the opening battle, a lonely music box for grandma,
falling apart when the orange fades, then the real song when the gray people feel the beat. Prism has his own heavy half-time march."""
import os, numpy as np
from synth import *
from score_storm import Seq, norm, bed, mix2, C, tension
import sing as SG, song_color as SO
SPB = 60 / 126.0; BAR = 4 * SPB; KEY = -2
SONGS = {'flashsong': -2.0, 'chant': -3.5, 'drop': -0.5}     # level against the narration (dB)
def N(nm, k=0): return nf(nm) * 2 ** ((KEY + k) / 12)         # notes are written in A minor
CH = [('A2', ('A3', 'C4', 'E4', 'A4')), ('F2', ('A3', 'C4', 'F4', 'A4')), ('C2', ('G3', 'C4', 'E4', 'G4')), ('G2', ('G3', 'B3', 'D4', 'G4'))]
TUNE = [[(0, .5, 'A3'), (.5, .5, 'C4'), (1, .5, 'D4'), (1.5, .5, 'C4'), (2, .5, 'E4')], [(0, .5, 'A3'), (.5, .5, 'C4'), (1, .5, 'D4'), (1.5, .5, 'C4'), (2, .5, 'F4')],
        [(0, .5, 'G4'), (.5, .5, 'E4'), (1, .5, 'D4'), (1.5, .5, 'C4'), (2, 1.2, 'E4')], [(-.5, .5, 'E4'), (0, .5, 'D4'), (.5, .5, 'D4'), (1, .5, 'D4'), (1.5, .5, 'E4'), (2, .5, 'D4'), (2.5, .5, 'G4'), (3, .5, 'E4'), (3.5, 1.6, 'A4')]]


# ---------------- instruments ----------------
def ssaw(fs, d, cut=5200.0, atk=0.004, rel=0.05, bright=1.0):
    """wide detuned saw chord, stereo"""
    t = T(d + rel); r = np.random.default_rng(int(sum(fs)) % 9973); o = np.zeros((2, len(t)))
    for f in fs:
        for j, dt in enumerate((-.0118, -.0072, -.0033, 0, .0035, .0070, .0121)):
            y = 2 * ((f * (1 + dt) * t + r.random()) % 1.0) - 1; a = ((j - 3) / 3 * 0.9 + 1) * np.pi / 4; o[0] += y * np.cos(a); o[1] += y * np.sin(a)
    o = np.stack([hp(lp(q, cut), 160) for q in o]) / (len(fs) * 7) ** 0.5 * 0.34; e = np.minimum(1, t / atk) * np.minimum(1, np.maximum(0, (d + rel - t) / rel)); return o * e
def bassy(f, d, cut=700.0, drive=2.2):
    t = T(d + .02); y = lp(2 * ((f * t) % 1.0) - 1 + 0.7 * (2 * ((f * 1.006 * t) % 1.0) - 1), cut) * 0.5 + 0.9 * np.sin(2 * np.pi * f * t); e = np.minimum(1, t / .004) * np.minimum(1, np.maximum(0, (d + .02 - t) / .025)); return sat(y * drive * 0.5, 1.4) * e * 0.6
def sq(f, d, duty=0.5, cut=6000.0): t = T(d + .03); y = lp(np.where((f * t) % 1.0 < duty, 1.0, -1.0) * 0.5 + 0.25 * (2 * ((f * 2.003 * t) % 1.0) - 1), cut); return y * np.minimum(1, t / .003) * np.minimum(1, np.maximum(0, (d + .03 - t) / .03)) * 0.4
def mbx(f, d=1.6): t = T(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / .12) + .22 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .05)) * np.exp(-t / .55) * np.minimum(1, t / .002) * 0.4
def donk(): t = T(.5); f = 38 + 190 * np.exp(-t / .028); return sat(np.sin(2 * np.pi * np.cumsum(f) / SR) * 1.6, 1.5) * np.exp(-t / .19) * 0.9
def stomp(v=1.0): t = T(.55); f = 46 + 90 * np.exp(-t / .03); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .16) + 0.5 * lp(noise(.55, seed=4), 900) * np.exp(-t / .05) + 0.18 * hp(noise(.55, seed=5), 1800) * np.exp(-t / .02)) * 0.95 * v
def clp(): return mix2(clap(1.0, 0.3) * 1.2, 0.7 * snare(1.0, 210, 0.2))
def revcym(d): y = hp(noise(d, seed=8), 3200) * np.linspace(0, 1, int(d * SR)) ** 3; return y * 0.4
def sweep(d, a=300, b=9000): x = noise(d, seed=6); n = len(x); o = np.zeros(n); k = 24
def rise(d, a=400.0, b=11000.0):
    """noise sweep + climbing saw"""
    n = int(d * SR); t = np.arange(n) / SR; g = t / d; x = noise(d + .01, seed=6)[:n]; o = np.zeros(n); m = 16
    for i in range(m):
        i0, i1 = int(n * i / m), int(n * (i + 1) / m); fc = a * (b / a) ** ((i + .5) / m); lo = max(0, i0 - 900); q = bp(x[lo:min(n, i1 + 900)], fc * .6, min(fc * 1.7, 20000)); w = np.ones(i1 - i0); o[i0:i1] += q[i0 - lo:i1 - lo] * w
    f = 110 * 2 ** (g * 3); s = lp(2 * ((np.cumsum(f) / SR) % 1.0) - 1, 5000) * 0.35; return (o * 0.8 + s) * g ** 1.6 * 0.5
def pump(n, kicks, depth=0.80, rel=0.13):
    g = np.ones(n); m = int(0.42 * SR); c = 1 - depth * np.exp(-np.arange(m) / SR / rel)
    for k in kicks:
        i = int(k * SR)
        if 0 <= i < n: e = min(m, n - i); g[i:i + e] = np.minimum(g[i:i + e], c[:e])
    return g
def echo(y, d, fb=0.35, n=3):
    o = np.array(y, dtype=float); L = int(d * SR)
    for i in range(1, n + 1):
        if L * i < o.shape[-1]: o[..., L * i:] += y[..., :-L * i] * fb ** i
    return o
def glue(y, drive=1.25): p = np.percentile(np.abs(y), 99.7) + 1e-9; return np.stack([sat(q / p * 0.9, drive) for q in y]) if y.ndim == 2 else sat(y / p * 0.9, drive)


# ---------------- the crowd shouts: the user's own 'Huss! Huss! Huss!' clip, cut into three hits ----------------
_h = {}
def hits():
    if 'h' not in _h:
        import librosa
        y, _ = librosa.load(os.path.join(SG.FI.ROOT, 'project', 'clips', 'huss3.mp3'), sr=SR, mono=True); a = [0.055, 0.315, 0.500, 0.665]; _h['h'] = [fade(y[int(p * SR):int(min(len(y) / SR, q + .02) * SR)] / (np.abs(y).max() + 1e-9), 0.004, 0.03) for p, q in zip(a, a[1:])]
    return _h['h']
def shout(i, crowd=1.0):
    """hit number i with a crowd around it (stereo)"""
    k = (i, crowd)
    if k not in _h:
        y = np.asarray(hits()[i], dtype=float); r = np.random.default_rng(40 + i); L = [(y, 1.0, 0.0, 0.0, 0)]
        for j in range(int(11 * crowd)): L.append((y, 0.24, r.uniform(-1, 1), r.uniform(0, .034), r.uniform(-420, 380)))
        z = SG.stack(L); w = reverb(z.mean(axis=0), 0.9, 0.5); n = max(z.shape[-1], w.shape[-1]); o = np.zeros((2, n)); o[:, :z.shape[-1]] += z * 0.9; o[:, :w.shape[-1]] += w * 0.45 * crowd; _h[k] = o * 0.62
    return _h[k]
def vox(k, crowd=0.6, hi=0.16):
    """sung line: lead, two tight doubles, an octave layer; returns stereo and its lead-in"""
    key = ('v', k, crowd, hi)
    if key not in _h:
        y, L = SO.vocal(k); up = y if hi == 0 else np.interp(np.arange(0, len(y) - 1, 1.0), np.arange(len(y)), y); f0, sp, ap = SG.analyse(y.astype(np.float64)); o = SG.pw.synthesize(f0 * 2, sp, ap, SR, SG.FP * 1000).astype(np.float32); lo = SG.pw.synthesize(f0 / 2, sp, ap, SR, SG.FP * 1000).astype(np.float32)
        z = SG.stack([(y, 0.95, 0, 0, 0), (y, 0.30, -.85, .013, 9), (y, 0.30, .85, .021, -10), (o, hi, .35, .006, 0), (lo, 0.16, -.3, .004, 0), (y, .16 * crowd, -.6, .030, -26), (y, .16 * crowd, .6, .036, 24)]); w = reverb(hp(z.mean(axis=0), 300), 1.3, 1.0, pre=0.03); n = max(z.shape[1], w.shape[1]); q = np.zeros((2, n)); q[:, :z.shape[1]] += z; q[:, :w.shape[1]] += 0.10 * w; _h[key] = (q, L)
    return _h[key]


# ---------------- drums and bass that the battles share ----------------
def groove(s, D, bars, chords=CH, b0=0, kick4=True, hats=1.0, bass=1.0, stabs=1.0, cut=5200):
    """s: pumped bus, D: drum bus; returns kick times"""
    K = []
    for b in range(bars):
        root, ch = chords[(b + b0) % len(chords)]; o = b * 4
        for q in range(4):
            if kick4: D.at(o + q, C('dk', donk), 0.92); K.append((o + q) * SPB)
            if q % 2: D.at(o + q, C('cl', clp), 0.62)
            D.at(o + q + .5, C('oh', lambda: hat(1.0, True)), 0.34 * hats, 0.2)
            for x, g in ((0, .16), (.25, .26), (.5, .14), (.75, .30)): D.at(o + q + x, C(('hh', g), lambda: hat(0.8)), g * hats, -0.25)
            for x in (.5, .75) if q % 2 == 0 else (.25, .5, .75): s.at(o + q + x, C(('bs', root), lambda: bassy(N(root) * (1 if N(root) > 60 else 2), SPB * .23)), 0.74 * bass)
        for x in (0, .75, 1.5, 2, 2.75, 3.5): s.at(o + x, C(('st', ch, cut), lambda: ssaw([N(n) for n in ch], SPB * .42, cut)), 0.95 * stabs)
    return K


def master(s, D, K, dur, V=None, vduck=0.0, rms=0.16, wet=0.05):
    n = int((dur) * SR); a = s.out()[:, :n]; d = D.out()[:, :n]; n = a.shape[1]; a = a * pump(n, K); y = a + d[:, :n]
    if wet: w = reverb(hp(a.mean(axis=0), 250), 1.0, 1.0); y[:, :min(n, w.shape[1])] += wet * w[:, :n]
    if V is not None: v = V.out()[:, :n]; e = np.convolve(np.abs(v).mean(axis=0), np.ones(1200) / 1200, mode='same'); y = y * (1 - vduck * np.clip(e / (np.percentile(e, 95) + 1e-9), 0, 1)); y = glue(y, 1.2) * 0.62 + v
    return norm(glue(y, 1.15), rms)


# ---------------- song 1: Flash, two bars at double speed ----------------
def flashsong(dur):
    s, D, V = Seq(126, dur), Seq(126, dur), Seq(126, dur); K = groove(s, D, 2, [('A2', ('A3', 'C4', 'E4', 'A4')), ('F2', ('A3', 'C4', 'F4', 'A4'))], hats=1.25, cut=6500)
    ar = ['A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'D5', 'C5']
    for i in range(32): nm = ar[(i * 3) % 8]; s.at(i * .25, C(('ar', nm), lambda: sq(N(nm), SPB * .16, 0.25, 7000)), 0.36, 0.5 * (-1) ** i)
    for i in range(16): D.at(i * .5 + .25, C('sn16', lambda: snare(0.7, 240, 0.09)), 0.16 + 0.10 * (i % 4 == 3), -0.1)
    for b, k in ((0, 'f1'), (4, 'f2')): z, L = vox(k, 0.5, 0.20); V.sec(max(0, b * SPB - L), z[:, int(max(0, L - b * SPB) * SR):], 0.98)
    for x in (2, 6): V.at(x, C(('wh', x), lambda: np.concatenate([revcym(.22)[::-1]])), 0.4, -0.7 if x == 2 else 0.7)
    D.at(8, C('dk', donk), 1.0); D.at(8, C('cr', lambda: crash(1.0, 1.2)), 0.5); s.at(8, ssaw([N(n) for n in ('A3', 'C4', 'E4', 'A4')], .22), 1.1)
    return master(s, D, K, dur, V, 0.25, 0.16)


# ---------------- the town does the only move it knows, then jumps into the drop ----------------
def chant(dur):
    s, D = Seq(126, dur), Seq(126, dur)
    for i, b in enumerate((0, .5, 1.0)): D.at(b, shout(i, 1.6), 1.0); D.at(b, C('stp', stomp), 0.8); s.at(b, C(('cs', i), lambda: ssaw([N(n) for n in (('A2', 'E3', 'A3'), ('A2', 'E3', 'A3'), ('C3', 'G3', 'C4'))[i]], .16, 3200)), 1.1); s.at(b, C('cb', lambda: bassy(N('A2') / 2 * 2, .16)), 0.7)
    D.at(2, C('stp2', lambda: stomp(1.0)), 1.35); D.at(2, C('dk', donk), 1.0); D.at(2, C('crp', lambda: crash(1.0, 1.6)), 0.35)
    d = max(0.3, dur - 2.2 * SPB); z = rise(d); D.sec(2.2 * SPB, z / (np.abs(z).max() + 1e-9), 0.62)
    for i in range(12): b = 2.5 + i * .125; D.at(b, C('snr', lambda: snare(0.8, 220, 0.10)), 0.30 + 0.06 * i)
    k = int((dur - 0.075) * SR); y = s.out() + D.out(); y[:, k:] *= 0.0                          # a tiny hole right before the drop
    return norm(glue(y, 1.15), 0.15)


# ---------------- song 2: the drop ----------------
def drop(dur):
    s, D, V = Seq(126, dur), Seq(126, dur), Seq(126, dur); K = groove(s, D, 4, stabs=1.0); D.sec(0, C('crb', lambda: crash(1.2, 2.4)), 0.62); D.at(8, C('crb', lambda: crash(1.2, 2.4)), 0.4); D.sec(0, C('dk0', lambda: donk()), 0.6)
    for i, b in enumerate((0, 4, 8, 12)): k = f'c{i + 1}'; z, L = vox(k, 0.8, 0.18); t0 = (b - (0.5 if i == 3 else 0)) * SPB - L; V.sec(max(0, t0), z[:, int(max(0, -t0) * SR):], 1.0)
    for b in (0, 4):
        for i in range(3): x = b + 2.5 + .5 * i; V.at(x, shout(i, 1.5), 0.88); D.at(x, C('stp', stomp), 0.5); s.at(x, C(('hs', b, i), lambda: ssaw([N(n) * (2 ** (i * 2 / 12) if i == 2 else 1) for n in CH[b // 4][1]], .13, 7500)), 0.9)
    for b, bar in enumerate(TUNE):                                                            # the hook doubles the singer one octave up
        for q, ln, nm in bar: s.at(b * 4 + q, C(('hk', nm, ln), lambda: 0.55 * sq(N(nm) * 2, SPB * ln * .8, 0.5, 5200) + 0.0), 0.42, 0.18); s.at(b * 4 + q, C(('hb', nm), lambda: bell(N(nm) * 4, 0.5, 1.0, 0.8)), 0.16, -0.35)
    for i in range(8): D.at(14 + i * .25, C('snf', lambda: snare(0.9, 230, 0.12)), 0.20 + 0.05 * i, 0.1)
    D.at(7, C('rv', lambda: revcym(SPB)), 0.5); D.at(15, C('rv', lambda: revcym(SPB)), 0.6)
    D.at(16, C('dk', donk), 1.0); D.at(16, C('crb', lambda: crash(1.2, 2.4)), 0.6); s.at(16, ssaw([N(n) for n in ('A3', 'C4', 'E4', 'A4')], max(.2, dur - 16 * SPB), 4200, rel=.02), 0.9); K.append(16 * SPB)
    return master(s, D, K, dur, V, 0.30, 0.17)


# ---------------- opening battle: the hook as a synth line, then the music is pulled out like a plug ----------------
def battle(dur, stop=2.20):
    d = max(dur, stop + 0.1); s, D = Seq(126, d), Seq(126, d); K = groove(s, D, 2, [CH[0], CH[1]])
    for b in (0, 1):
        for q, ln, nm in TUNE[b]: s.at(b * 4 + q, C(('bh', nm), lambda: sq(N(nm) * 2, SPB * .4, 0.5, 6500)), 0.62, 0.1); s.at(b * 4 + q, C(('bh2', nm), lambda: sq(N(nm) * 4, SPB * .3, 0.25, 6500)), 0.22, -0.3)
    for i in range(3): D.at(2.5 + .5 * i, shout(i, 0.9), 0.34)
    D.sec(0, C('crb', lambda: crash(1.2, 2.4)), 0.4); y = master(s, D, K, d, rms=0.15); n = y.shape[1]; a = int(stop * SR)
    if dur > stop + 0.05:                                                                      # tape stop
        m = n - a; t = np.arange(m) / SR; L = 0.42; sp = np.clip(1 - t / L, 0, 1) ** 1.2; pos = a + np.cumsum(sp); z = np.stack([np.interp(pos, np.arange(n), q) for q in y]); z *= np.clip(1.15 - t / L, 0, 1); y = np.concatenate([y[:, :a], z], axis=1)
    return y


def void(dur, gone=1.88):
    """gray: the same battle far away behind a wall, then nothing at all; a deep hit on 'forever'"""
    y = np.zeros((2, int(dur * SR))); g = battle(gone + .5, 99.0)[:, :int(gone * SR)]; g = np.stack([lp(lp(q, 170), 170) for q in g]); t = np.arange(g.shape[1]) / SR; g *= np.clip((gone - t) / 0.55, 0, 1) * np.clip((t - .35) / .5, 0, 1); y[:, :g.shape[1]] += g * 1.5
    h = 0.9 * sub808(41, 1.1, 1.0, glide_from=90, glide=.05); i = int(.10 * SR); k = min(len(h), y.shape[1] - i); y[:, i:i + k] += h[:k] * 0.5; r = reverb(bell(N('A3') / 2, 1.6, 1.0, .3), 2.0, 0.6); k = min(r.shape[1], y.shape[1] - i); y[:, i:i + k] += r[:, :k] * 0.25; return norm(y, 0.10)


# ---------------- Prism: a heavy half-time march with rainbow arpeggios; the last hit falls on 'down' ----------------
def prism(dur, last=4.51):
    s, D = Seq(126, dur), Seq(126, dur); K = []
    for b in range(0, 12, 4):
        r, ch = [('A1', ('A2', 'E3', 'A3', 'C4')), ('F1', ('F2', 'C3', 'A3', 'C4')), ('E1', ('E2', 'B2', 'G#3', 'B3'))][b // 4 % 3]
        for q in (0, 1.5, 2.25):
            if (b + q) * SPB > last - .15: continue
            s.at(b + q, C(('p8', r), lambda: sub808(N(r), .55, 1.0, glide_from=N(r) * 1.8, glide=.03, drive=2.4)), 0.9); s.at(b + q, C(('pb', ch), lambda: sum(brass(N(n), .30, 1.0, 1.7) for n in ch) / 2.2), 0.62); D.at(b + q, C('dk', donk), 0.8)
        if (b + 3) * SPB < last - .1: D.at(b + 3, C('cl', clp), 0.6)
        for i in range(16):
            if (b + i * .25) * SPB < last: nm = ['A4', 'C5', 'E5', 'A5', 'C6', 'E6', 'C6', 'A5'][i % 8]; s.at(b + i * .25, C(('pa', nm), lambda: bell(N(nm), .5, 1.0, 1.0)), 0.30, 0.7 * np.sin(i))
    D.sec(last, C('dk', donk), 1.1); D.sec(last, C('crp', lambda: crash(1.0, 1.6)), 0.5); s.sec(last, sum(brass(N(n), .5, 1.0, 1.9) for n in ('A1', 'A2', 'E3', 'A3', 'C4')) / 2.2, 1.0); s.sec(last, C('p8l', lambda: sub808(N('A1'), .8, 1.0, glide_from=N('A2'), glide=.05, drive=2.4)), 0.9)
    return norm(reverb((s.out() + D.out()).mean(axis=0), 1.4, 0.16), 0.13)


def one(dur):
    s = Seq(126, dur)
    for t, nm in ((0, 'E4'), (.38, 'C4'), (.70, 'A3')): s.sec(t, C(('mr', nm), lambda: marimba(N(nm) * 2, .5, 1.0)), 0.9); s.sec(t, C(('mp', nm), lambda: pluck(N(nm), .35, 1.0, damp=.985, bright=.5, seed=11)), 0.6)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.25), 0.07)


def box(s, bars, bpm_scale=1.0, g=0.7, t0=0.0, drift=0.0):
    """the chorus on a music box"""
    i = 0
    for b, bar in bars:
        for q, ln, nm in bar: t = t0 + (b * 4 + q) * SPB * bpm_scale; k = 2 ** (-drift * max(0, t - t0) / 12); s.sec(max(0, t), mbx(N(nm) * 4 * k), g, 0.25 * (-1) ** i); s.sec(max(0, t), 0.4 * mbx(N(nm) * 2 * k), g, 0); i += 1
def gran(dur):
    s = Seq(126, dur); box(s, [(0, TUNE[0]), (1, TUNE[1])], 1.08, 0.75, 0.05); p = pad([N(n) for n in ('A2', 'E3', 'A3', 'C4')], BAR * 1.08, 1.0, 1100, .5, .5); s.sec(0, p, 0.55); p2 = pad([N(n) for n in ('F2', 'C3', 'A3', 'C4')], max(.8, dur - BAR * 1.08 - .3), 1.0, 1000, .3, .6); s.sec(BAR * 1.08, p2, 0.55)
    return norm(reverb(s.out().mean(axis=0), 2.2, 0.36), 0.075)
def plan(dur):
    s, D = Seq(126, dur), Seq(126, dur); n = int(dur / SPB) + 1
    for q in range(n): D.at(q, C('stp', stomp), 0.6 + .06 * q); D.at(q + .5, C('cl', clp), 0.16 + .05 * q); [D.at(q + x, C('snr', lambda: snare(0.8, 220, 0.10)), .06 + .035 * q) for x in (0, .25, .5, .75)]
    for i, nm in enumerate(('A3', 'C4', 'E4', 'A4')): s.at(i * n / 4, ssaw([N(nm), N(nm) * 1.498], max(.1, dur - i * n / 4 * SPB), 1400 + 900 * i, atk=.12), .34)
    return norm(reverb((s.out() + D.out()).mean(axis=0), .9, .12), 0.105)
def prob(dur):
    s = Seq(126, dur)
    for i, (b, nm) in enumerate(((0, 'A2'), (1, 'E3'), (2, 'A2'), (3, 'D#3'), (4, 'E3'), (4.5, 'E2'))): s.at(b, C(('pz', nm), lambda: pluck(N(nm), .4, 1.0, damp=.986, bright=.5, seed=3)), 0.9, -.1); s.at(b, C(('pt', nm), lambda: oompah([N(nm)], .16)), 0.5)
    for b, nm in ((.5, 'C5'), (1.5, 'B4'), (2.5, 'C5'), (3.5, 'A4')): s.at(b, C(('px', nm), lambda: marimba(N(nm), .3, 1.0)), 0.5, .25)
    return norm(reverb(s.out().mean(axis=0), .7, .14), 0.08)
def stabs(dur, at=(.07, .33, .52)):
    s, D = Seq(126, dur), Seq(126, dur)
    for i, t in enumerate(at): s.sec(t, C(('sx', i), lambda: ssaw([N(n) for n in (('A3', 'E4', 'A4'), ('A3', 'E4', 'A4'), ('C4', 'G4', 'C5'))[i]], .12, 5200)), 0.9); D.sec(t, C('stp', stomp), 0.8)
    return norm(s.out() + D.out(), 0.12)
def hype(dur, hits_=(0.02, .72, 1.28)):
    s, D = Seq(126, dur), Seq(126, dur); n = int(dur / SPB) + 1; off = dur - 0.05 - int((dur - .05) / SPB) * SPB; D.shift = s.shift = off
    for q in range(-1, n): D.at(q, C('dk', donk), 0.62); D.at(q + .5, C('cl', clp), 0.34)
    for i in range(n * 4):
        b = i * .25
        if b > n * .45: D.at(b, C('snr', lambda: snare(0.8, 220, 0.10)), .05 + .22 * (b / n) ** 2)
    for b in range(0, n, 1): s.at(b + .5, C('hyb', lambda: bassy(N('A2'), SPB * .4)), 0.6); s.at(b, C(('hyc', b % 4), lambda: ssaw([N(x) for x in ('E3', 'A3', 'E4')], SPB * .3, 1500 + 700 * (b % 4))), .34)
    for t in hits_: s.sec(t, C('hyh', lambda: ssaw([N(x) for x in ('A2', 'A3', 'C4', 'E4', 'A4')], .22, 6000)), 0.9); D.sec(t, C('stp', stomp), 0.8)
    D.sec(dur - 1.7, rise(1.65), 0.7); return norm(s.out() + D.out(), 0.12)
def alone(dur): s = Seq(126, dur); s.sec(0.0, C('al', lambda: bell(N('A3'), 1.6, 1.0, .4)), 0.5); s.sec(0.0, C('al2', lambda: sub808(N('A1'), .7, 1.0)), 0.5); return norm(reverb(s.out().mean(axis=0), 2.4, 0.5), 0.05)
def fadeout(dur):
    """the tune runs out of colour: slower, lower, duller"""
    s = Seq(126, dur); box(s, [(0, TUNE[0]), (1, TUNE[1])], 1.25, 0.75, 0.05, drift=2.4); y = reverb(s.out().mean(axis=0), 2.0, 0.4); n = y.shape[1]; k = np.linspace(0, 1, n); dull = np.stack([lp(q, 700) for q in y]); y = y * (1 - k) + dull * k; t = T(dur + .05)[:n]; d = lp(2 * ((np.cumsum(N('A1') * 2 ** (-t / dur * 3 / 12)) / SR) % 1.0) - 1, 240); y[:, :len(d)] += 0.10 * d * np.minimum(1, t[:len(d)] / .8); return norm(y, 0.07)
def rising(dur, grid=0.233):
    """stomps, then claps, then the whole town (the beat already belongs to the drop)"""
    s, D = Seq(126, dur, grid), Seq(126, dur, grid); n = int((dur - grid) / SPB) + 1
    for q in range(n):
        k = q / n; D.at(q, C('stp', stomp), 0.55 + .5 * k)
        if q >= 3 and q % 2: D.at(q, C('cl', clp), 0.25 + .3 * k)
        if q >= 5: D.at(q + .5, C('stp', stomp), 0.18 + .3 * k)
        if q >= 7: [D.at(q + x, C('tm', lambda: tom(105, 1.0, .25)), .12 + .22 * k, .3) for x in (.25, .75)]
    d = pad([N(x) for x in ('A1', 'E2', 'A2')], dur, 1.0, 700, 1.0, .1); s.sec(0, d, 0.5)
    for i, (b, nm) in enumerate(((6, 'A3'), (7, 'C4'), (8, 'D4'), (9, 'E4'))): s.at(b, ssaw([N(nm), N(nm) / 2], SPB * .9, 1700 + 500 * i, atk=.02), .30 + .06 * i)
    D.sec(max(0, dur - 2.2), rise(2.15), .4); return norm(s.out() + D.out(), 0.12)
def bells(dur):
    """she hears it: the chorus as a music box inside a warm chord, a soft beat comes in under 'one by one'"""
    s, D = Seq(126, dur), Seq(126, dur); box(s, [(0, TUNE[0]), (1, TUNE[1]), (2, TUNE[2])], 1.0, 0.7, 0.30)
    for b, ch in ((0, ('A2', 'E3', 'A3', 'C4', 'E4')), (1, ('F2', 'C3', 'A3', 'C4', 'F4')), (2, ('C3', 'G3', 'C4', 'E4', 'G4'))):
        if b * BAR < dur - .5: s.sec(b * BAR + .05, pad([N(n) for n in ch], min(BAR, dur - b * BAR - .4), 1.0, 1900, .35, .45), .8)
    for q in range(6, 10): D.at(q, C('dk', donk), .10 * (q - 5)); D.at(q + .5, C('oh', lambda: hat(1.0, True)), .05 * (q - 5), .2)
    return norm(reverb((s.out() + D.out()).mean(axis=0), 1.8, 0.3), 0.09)
def stood(dur, up=2.64):
    s, D = Seq(126, dur), Seq(126, dur); t = T(up); f = N('A1') * 2 ** (np.clip(t / up, 0, 1) ** 2 * 5 / 12); y = lp(2 * ((np.cumsum(f) / SR) % 1.0) - 1 + 2 * ((np.cumsum(f * 1.007) / SR) % 1.0) - 1, 500); s.sec(0, y * np.clip(t / up, .1, 1) ** 1.4, 0.34)
    for i in range(int(up / .085)): D.sec(i * .085, C('tmr', lambda: timpani(N('A1') * 1.0, 1.0, .5)), .05 + .30 * (i * .085 / up) ** 2)
    for i, tt in enumerate((.15, .95, 1.75)): D.sec(tt, C('dk', donk), .7); s.sec(tt, C(('sb', i), lambda: sum(brass(N(n) * 2 ** (i / 12), .5, 1.0, 1.4) for n in ('A1', 'A2', 'C3')) / 1.8), .55)
    s.sec(up, sum(brass(N(n), 1.0, 1.0, 2.0) for n in ('A1', 'A2', 'E3', 'A3', 'C4', 'E4')) / 2.4, 1.1); D.sec(up, C('dk', donk), 1.3); D.sec(up, C('crb', lambda: crash(1.2, 2.4)), .6); s.sec(up, sub808(N('A1'), 1.1, 1.0, glide_from=N('A2') * 1.4, glide=.08, drive=2.6), 1.0)
    return norm(reverb((s.out() + D.out()).mean(axis=0), 1.6, .18), 0.13)
def me(dur, hit=1.92):
    s, D = Seq(126, dur), Seq(126, dur); n = int(hit / (SPB / 2))
    for i in range(n): s.at(i * .5, C(('mb', i % 8 == 7), lambda: bassy(N('A1' if i % 8 != 7 else 'A#1') * 1.0, SPB * .22, 420, 3.0)), .75); D.at(i * .5, C('hh', lambda: hat(.8)), .2, .2)
    for q in range(0, n // 2, 2): D.at(q, C('dk', donk), .8)
    s.sec(hit, sum(brass(N(n), .55, 1.0, 2.0) for n in ('A1', 'A2', 'D#3', 'A3', 'C4')) / 2.2, 1.1); D.sec(hit, C('dk', donk), 1.3); D.sec(hit, C('crp', lambda: crash(1.0, 1.6)), .5); s.sec(hit, C('p8l', lambda: sub808(N('A1'), .8, 1.0, glide_from=N('A2'), glide=.05, drive=2.4)), 1.0)
    return norm(s.out() + D.out(), 0.12)
def outro(dur):
    """the opening beat again, so the loop closes"""
    s, D = Seq(126, dur), Seq(126, dur); K = groove(s, D, 2, [CH[0], CH[3]])
    for b in (0, 1):
        for q, ln, nm in TUNE[b]: s.at(b * 4 + q, C(('bh', nm), lambda: sq(N(nm) * 2, SPB * .4, 0.5, 6500)), 0.55, 0.1)
    D.sec(max(0, dur - .75), rise(.72, 800), .6); return master(s, D, K, dur, rms=0.14)


SECTIONS = {'battle': battle, 'void': void, 'prism': prism, 'one': one, 'gran': gran, 'plan': plan, 'prob': prob, 'stabs': stabs, 'hype': hype, 'flashsong': flashsong, 'alone': alone, 'fadeout': fadeout, 'rising': rising, 'chant': chant, 'drop': drop, 'bells': bells, 'stood': stood, 'me': me, 'outro': outro, 'tension': tension, 'riser': lambda d: np.stack([rise(d)] * 2)}
