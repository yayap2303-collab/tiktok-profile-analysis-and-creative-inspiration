"""Music for 'In this town, everybody is born with a tiny cloud over their head... except mine' (Fairweather). All
melodies original. A ukulele-and-whistle tune in C for the sunny town, a grumpy swinging reed bass for the storm cloud,
a xylophone polka for the attempts, a dusty western for the hottest summer, tremolo strings that climb for
'almost', footsteps of doom for mom, a big rain-dance for the downpour, a tiny news jingle, a weepy violin for the sad
movies, the ukulele again for the dog and a spinning chromatic mess for the tornado.
"""
import numpy as np
from synth import *

_cache = {}


def C(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]


class Seq:
    def __init__(self, bpm, dur, shift=0.0):
        self.spb = 60.0 / bpm; self.dur = dur; self.shift = shift; self.buf = np.zeros((2, int(dur * SR) + SR))

    def at(self, beat, audio, gain=1.0, p=0.0):
        t = self.shift + beat * self.spb
        if t > self.dur or t < -0.5: return
        if t < 0:
            audio = audio[..., int(-t * SR):]; t = 0.0
        place(self.buf, pan(audio, p) if audio.ndim == 1 else audio, t, gain)

    def sec(self, t, audio, gain=1.0, p=0.0):
        if t > self.dur: return
        place(self.buf, pan(audio, p) if audio.ndim == 1 else audio, t, gain)

    def out(self):
        return self.buf[:, :int(self.dur * SR)]


def norm(y, rms):
    return y * (rms / (float(np.sqrt(np.mean(y ** 2))) + 1e-9))


def bed(s, sig, gain):
    n = min(len(sig), s.buf.shape[1]); s.buf[:, :n] += np.stack([sig[:n], sig[:n]]) * gain


# ---------------- instruments ----------------
def bassp(f, dur=0.45, vel=1.0):
    return lp(pluck(f, dur + 0.1, vel, damp=0.997, bright=0.25, seed=int(f)), 900) * 2.2


def uke(names, dur=0.5, vel=1.0, up=False):
    """a ukulele strum: four nylon strings, 11 ms apart"""
    n = int((dur + 0.1) * SR); y = np.zeros(n); seq = names[::-1] if up else names
    for i, nm in enumerate(seq):
        s = hp(pluck(nf(nm), dur, vel * (0.8 if up else 1.0), damp=0.9945, bright=0.62, seed=int(nf(nm)) % 91), 180); o = int(i * 0.011 * SR)
        k = min(len(s), n - o); y[o:o + k] += s[:k]
    return y / 2.4


def reed(f, dur, vel=1.0, bright=1.0):
    """a grumpy bass clarinet: odd harmonics with a little growl"""
    t = T(dur + 0.05); n = len(t); y = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.15 for k in (1, 3, 5, 7, 9) if f * k < 9000)
    y *= 1 + 0.12 * np.sin(2 * np.pi * 27 * t)
    return lp(y, 700 + 1500 * bright) * env(n, 0.012, 0.09, 0.62, 0.05) * vel * 0.42


def violin(f, dur, vel=1.0):
    """a very sad violin (slow vibrato, slides into the note)"""
    t = T(dur + 0.12); n = len(t); fr = f * (1 - 0.045 * np.exp(-t / 0.05)) * (1 + 0.009 * np.clip((t - 0.1) / 0.2, 0, 1) * np.sin(2 * np.pi * 5.4 * t))
    ph = np.cumsum(fr) / SR; y = 2 * (ph % 1.0) - 1
    y = bp(y, 260, 5200) + 0.4 * bp(y, 900, 1500)
    return y * env(n, 0.06, 0.12, 0.85, 0.11) * vel * 0.3


def piano(f, dur=1.2, vel=1.0):
    t = T(dur); y = sum(a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t / (dur * 0.5 / k ** 0.7)) for k, a in ((1, 1), (2, .5), (3, .28), (4, .14), (5, .08)))
    return y * np.minimum(1, t / 0.003) * vel * 0.34


def twang(f, dur=0.7, vel=1.0):
    """a dusty western guitar with tremolo"""
    y = pluck(f, dur, vel, damp=0.9982, bright=0.9, seed=int(f) % 83); t = T(dur)[:len(y)]
    return sat(y * 1.5, 1.2) * (0.72 + 0.28 * np.sin(2 * np.pi * 6.5 * t)) * 0.8


def tuba(f, dur, vel=1.0):
    return lp(brass(f, dur, vel, 0.7), 1400) * 1.6


def xylo(f, dur=0.3, vel=1.0):
    t = T(dur); y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (0.1 * d)) for r, a, d in ((1, 1, 1), (3.0, .45, .35), (6.2, .15, .15)) if f * r < SR * .45)
    return y * np.minimum(1, t / 0.0012) * vel * 0.45


def mix2(a, b):
    n = max(len(a), len(b)); y = np.zeros(n); y[:len(a)] += a; y[:len(b)] += b
    return y


def rim(vel=1.0):
    n = int(0.05 * SR); t = np.arange(n) / SR
    return bp(np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.008) + 0.4 * noise(0.05, 'white', seed=5) * np.exp(-t / 0.004), 700, 5000) * vel


def roll(f, dur, vel=1.0):
    """timpani roll that swells"""
    n = int(dur * SR); y = np.zeros(n + SR); h = timpani(f, 0.8, 0.6); k = 0.0; i = 0
    while k < dur:
        g = 0.35 + 0.65 * k / dur; o = int(k * SR); m = min(len(h), len(y) - o); y[o:o + m] += h[:m] * g * (1 if i % 2 else 0.86); k += 0.062; i += 1
    return y[:n + int(0.3 * SR)] * vel * 0.5


# ---------------- the sunny town (C major, 112 bpm, ukulele, whistle and a little glockenspiel) ----------------
UCH = {'C': ['G4', 'C4', 'E4', 'C5'], 'Am': ['A4', 'C4', 'E4', 'A4'], 'F': ['A4', 'C4', 'F4', 'A4'], 'G': ['G4', 'D4', 'G4', 'B4'], 'Em': ['G4', 'E4', 'G4', 'B4']}
SPROG = [('C', 'C2'), ('Am', 'A1'), ('F', 'F2'), ('G', 'G1'), ('C', 'C2'), ('Em', 'E2'), ('F', 'F2'), ('G', 'G1')]
SMEL = [(0, 'E5', .5), (.5, 'G5', .5), (1, 'A5', 1), (2, 'G5', 1), (3, 'E5', .9), (4, 'C5', .5), (4.5, 'E5', .5), (5, 'D5', 1.4), (6.5, 'C5', .5), (7, 'A4', .9),
        (8, 'A4', .5), (8.5, 'C5', .5), (9, 'F5', 1), (10, 'E5', .5), (10.5, 'D5', .5), (11, 'C5', .9), (12, 'D5', 1.4), (13.5, 'B4', .5), (14, 'G4', 1.6),
        (16, 'E5', .5), (16.5, 'G5', .5), (17, 'C6', 1), (18, 'B5', .5), (18.5, 'A5', .5), (19, 'G5', .9), (20, 'E5', .5), (20.5, 'G5', .5), (21, 'B5', 1), (22, 'A5', .5), (22.5, 'G5', .5), (23, 'E5', .9),
        (24, 'F5', .5), (24.5, 'A5', .5), (25, 'C6', 1), (26, 'A5', 1), (27, 'F5', .9), (28, 'G5', 1), (29, 'F5', .5), (29.5, 'E5', .5), (30, 'D5', 1), (31, 'G5', .8)]


def sunny(dur, start=0):
    s = Seq(112, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        ch, root = SPROG[((q + start) // 4) % 8]
        s.at(q, C(('ud', ch), lambda: uke(UCH[ch], 0.34, 1.0)), 0.3, -0.2)
        s.at(q + 0.5, C(('uu', ch), lambda: uke(UCH[ch], 0.22, 0.8, True)), 0.2, -0.2)
        if q % 2 == 0: s.at(q, C(('sb', root, q % 4), lambda: bassp(nf(root) * (1.5 if q % 4 == 2 else 1), 0.42, 1.0)), 0.44)
        else: s.at(q, C('scl', lambda: clap(0.7)), 0.12, 0.2)
        s.at(q + 0.5, C('ssh', lambda: shaker(0.7)), 0.12, 0.35)
    for off in range(-start, nb, 32):
        for bt, nm, ln in SMEL:
            if off + bt < 0: continue
            s.at(off + bt, C(('sw', nm, ln), lambda: whistle(nf(nm), ln * s.spb * 0.92, 0.85, 5.2, 0.03)), 0.26, 0.1)
            if off + bt >= 16 or start: s.at(off + bt, C(('sg', nm), lambda: bell(nf(nm) * 2, 0.7, 0.7, 0.4)), 0.12, -0.35)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.13), 0.095)


# ---------------- my cloud is a thunderstorm (D minor, swing, 118 bpm) ----------------
def storm(dur):
    s = Seq(118, dur); nb = int(dur / s.spb) + 2; sw = 0.64
    line = ['D2', 'F2', 'A2', 'G#2', 'G2', 'Bb2', 'A2', 'C#2']
    for q in range(nb):
        nm = line[q % 8]
        s.at(q, C(('rb', nm), lambda: reed(nf(nm), 0.26, 1.0)), 0.5, -0.05)
        if q % 2 == 1: s.at(q + sw, C(('rb2', nm), lambda: reed(nf(nm) * 2, 0.1, 0.8)), 0.24, -0.05)
        s.at(q, C('stk', lambda: kick(0.8, 110, 44, 0.3, 0.2)), 0.3 if q % 2 == 0 else 0.0)
        if q % 2 == 1: s.at(q, C('srm', lambda: rim(1.0)), 0.3, 0.3)
        s.at(q + sw, C('shh', lambda: hat(0.5)), 0.1, 0.35)
    mel = [(0, 'D4', .5), (.64, 'F4', .3), (1, 'E4', .5), (1.64, 'D4', .3), (2, 'C#4', .9), (4, 'G4', .5), (4.64, 'F4', .3), (5, 'E4', .5), (5.64, 'C#4', .3), (6, 'D4', 1.2),
           (8, 'A4', .5), (8.64, 'G#4', .3), (9, 'A4', .5), (9.64, 'F4', .3), (10, 'D4', .9), (12, 'Bb4', .5), (12.64, 'A4', .3), (13, 'G4', .5), (13.64, 'E4', .3), (14, 'D4', 1.2)]
    for b in range(0, nb, 16):
        for bt, nm, ln in mel: s.at(b + bt, C(('sm', nm, ln), lambda: tuba(nf(nm), ln * s.spb * 0.8, 1.0)), 0.3, 0.12)
    s.sec(0, C('stt', lambda: timpani(nf('D2'), 1.0, 1.2)), 0.4)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.095)


# ---------------- I tried everything (xylophone polka, F major, 156 bpm) ----------------
def montage(dur):
    s = Seq(156, dur); nb = int(dur / s.spb) + 2
    prog = [('F2', ['A4', 'C5', 'F5']), ('F2', ['A4', 'C5', 'F5']), ('C2', ['G4', 'Bb4', 'E5']), ('F2', ['A4', 'C5', 'F5'])]
    for q in range(nb):
        root, ch = prog[(q // 2) % 4]
        s.at(q, C(('mt', root, q % 2), lambda: tuba(nf(root) * (0.75 if q % 2 else 1), 0.16, 1.0)), 0.42)
        s.at(q + 0.5, C(('mc', root), lambda: oompah([nf(n) for n in ch], 0.12, 1.0)), 0.34, -0.25)
        s.at(q + 0.5, C('msn', lambda: snare(0.6, 220, 0.12)), 0.18, 0.2)
        s.at(q, C('mk', lambda: kick(0.8, 120, 48, 0.24, 0.2)), 0.26)
    mel = [(0, 'C6'), (.5, 'A5'), (1, 'C6'), (1.5, 'A5'), (2, 'F5'), (2.5, 'G5'), (3, 'A5'), (4, 'Bb5'), (4.5, 'G5'), (5, 'E5'), (5.5, 'G5'), (6, 'F5'), (6.5, 'A5'), (7, 'F6'),
           (8, 'C6'), (8.25, 'D6'), (8.5, 'C6'), (9, 'A5'), (9.5, 'C6'), (10, 'F6'), (11, 'C6'), (12, 'E6'), (12.5, 'D6'), (13, 'C6'), (13.5, 'Bb5'), (14, 'A5'), (14.5, 'C6'), (15, 'F6')]
    for b in range(0, nb, 16):
        for bt, nm in mel: s.at(b + bt, C(('mx', nm), lambda: xylo(nf(nm), 0.3, 1.0)), 0.34, 0.15)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.12), 0.1)


# ---------------- the hottest summer in a hundred years (a dusty western, E minor, 92 bpm) ----------------
def drought(dur):
    s = Seq(92, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):                                                  # a tired horse: clip, clop
        for o, g in ((0, .34), (.5, .2), (.75, .26)): s.at(q + o, C(('dh', o), lambda: rim(1.0) if o else tom(190, 1.0, 0.16)), g, 0.3 if o else -0.2)
        root = ['E2', 'E2', 'G2', 'D2', 'C2', 'C2', 'B1', 'B1'][q % 8]
        s.at(q, C(('dt', root), lambda: twang(nf(root), 0.8, 1.0)), 0.34, -0.15)
        s.at(q + 0.5, C(('dt2', root), lambda: twang(nf(root) * 2, 0.45, 0.8)), 0.2, -0.15)
    for bt, nm, ln in ((0, 'E5', .75), (.75, 'G5', .25), (1, 'B5', 1.6), (3, 'A5', .5), (3.5, 'G5', .5), (4, 'E5', .75), (4.75, 'F#5', .25), (5, 'G5', .9), (6, 'F#5', 1.7), (8, 'E5', .75), (8.75, 'G5', .25), (9, 'E6', 1.8)):
        s.at(bt, C(('dw', nm, ln), lambda: whistle(nf(nm), ln * s.spb * 0.95, 0.9, 4.6, 0.07)), 0.32, 0.1)
    s.sec(0, C('dc', lambda: crash(0.5, 1.6)), 0.14)
    t = T(dur + 0.3); w = lp(noise(dur + 0.3, 'white', seed=8), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t)[:int((dur + .3) * SR)])
    bed(s, w, 0.03)
    return norm(reverb(s.out().mean(axis=0), 1.9, 0.26), 0.09)


# ---------------- please be sad / almost, almost, almost (tremolo strings that climb) ----------------
def tension(dur):
    s = Seq(126, dur); nb = int(dur / s.spb) + 2; t = T(dur + 0.3); g = t / (dur + 0.3)
    base = nf('A3'); step = np.floor(g * 9) / 12.0; f = base * 2 ** step
    trem = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 9.5 * t)); trem = lp(trem, 60)
    y = np.zeros_like(t)
    for r, a in ((1, 1.0), (1.189, .7), (1.498, .6), (2.0, .35)):
        ph = np.cumsum(f * r) / SR; y += a * (2 * (ph % 1.0) - 1)
    bed(s, lp(y, 1500) * trem * (0.25 + 0.75 * g) * np.minimum(1, t / 0.3), 0.075)
    for q in range(nb):
        k = q / max(nb - 1, 1); st = int(k * 9); fr = nf('A2') * 2 ** (st / 12)
        for o, m in ((0, 1), (.5, 1.5)): s.at(q + o, C(('tp', st, o), lambda: lp(pluck(fr * m, 0.18, 1.0, damp=0.99, bright=0.4, seed=int(fr) % 89), 2400) * 1.3), 0.34 if o == 0 else 0.22, -0.2 if o else 0.2)
        if q % 2 == 0: s.at(q, C('tk', lambda: kick(0.9, 76, 38, 0.32, 0.05)), 0.26 + 0.24 * k)
        if q % 2 == 0: s.at(q + 0.38, C('tk2', lambda: kick(0.7, 70, 36, 0.3, 0.05)), 0.18 + 0.2 * k)   # a heartbeat
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.09)


# ---------------- then my mom walked in (footsteps of doom) ----------------
def mom(dur):
    s = Seq(120, dur)
    for i, (tt, g) in enumerate(((0, .55), (.36, .7), (.72, 1.0))):
        s.sec(tt, C(('mb', i), lambda: sum(brass(nf(n), 0.26 if i < 2 else 0.9, 1.0, 1.2) for n in (['D2', 'D3', 'G#3'] if i < 2 else ['D2', 'D3', 'G#3', 'C#4'])) / 2), 0.62 * g)
        s.sec(tt, C('mti', lambda: timpani(nf('D2'), 1.0, 1.0)), 0.6 * g)
    t = T(dur + 0.3); y = sum((2 * ((nf(n) * t) % 1.0) - 1) for n in ('D2', 'A2', 'Eb3')) / 3
    bed(s, lp(y, 420) * np.clip((t - 1.1) / 0.3, 0, 1) * (0.7 + 0.3 * np.sin(2 * np.pi * 8 * t)), 0.1)
    for i in range(8):
        tt = 1.32 + i * 0.5
        s.sec(tt, C('mk', lambda: kick(0.9, 70, 36, 0.4, 0.05)), 0.34)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.24), 0.09)


def riser(dur):
    t = T(dur + 0.05); g = t / (dur + 0.05); n = len(t); s = Seq(120, dur)
    f = 110 * 2 ** (g * 2.6); y = 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * (2 * ((np.cumsum(f * 1.5) / SR) % 1.0) - 1)
    nz = hp(noise(dur + 0.05, 'white', seed=4)[:n], 1200)
    bed(s, (y * 0.5 + nz * 0.5) * g ** 1.6, 0.4); s.sec(0, roll(nf('G1') * 1.0, dur, 1.0), 0.5)
    return norm(s.out(), 0.1)


# ---------------- the sky exploded (a stomping rain dance, C major, 132 bpm) ----------------
def triumph(dur):
    s = Seq(132, dur); nb = int(dur / s.spb) + 2
    s.sec(0, C('vcr', lambda: crash(1.0, 2.2)), 0.34); s.sec(0, C('vti', lambda: timpani(nf('C2'), 1.0, 1.3)), 0.5)
    for q in range(nb):
        root, ch = [('C2', ['C4', 'E4', 'G4']), ('F2', ['C4', 'F4', 'A4']), ('A1', ['C4', 'E4', 'A4']), ('G1', ['B3', 'D4', 'G4'])][(q // 2) % 4]
        s.at(q, C('vk', lambda: kick(1.0, 130, 44, 0.36, 0.35)), 0.42)
        s.at(q + 0.75, C('vt', lambda: tom(120, 1.0, 0.24)), 0.2, -0.3)
        if q % 2 == 1: s.at(q, C('vc', lambda: clap(1.0)), 0.36, 0.1)
        s.at(q + 0.5, C('vh', lambda: hat(0.7, True)), 0.09, 0.3)
        s.at(q, C(('vb', root), lambda: bassp(nf(root), 0.34, 1.0)), 0.46)
        s.at(q, C(('vu', root), lambda: uke([n for n in ch] + [ch[0]], 0.3, 1.0)), 0.26, -0.3)
        s.at(q + 0.5, C(('vu2', root), lambda: uke([n for n in ch] + [ch[0]], 0.2, 0.8, True)), 0.2, -0.3)
    for b in range(0, nb, 16):
        for bt, nm, ln in ((0, 'G4', .5), (.5, 'C5', .5), (1, 'E5', .75), (1.75, 'D5', .25), (2, 'F5', .5), (2.5, 'E5', .5), (3, 'C5', 1), (4, 'E5', .5), (4.5, 'A5', .5), (5, 'G5', .75), (5.75, 'E5', .25), (6, 'D5', 1), (7, 'G5', 1),
                           (8, 'C6', .75), (8.75, 'B5', .25), (9, 'A5', .5), (9.5, 'G5', .5), (10, 'A5', 1), (11, 'G5', 1), (12, 'E5', .5), (12.5, 'G5', .5), (13, 'D5', 1), (14, 'C5', 1.6)):
            s.at(b + bt, C(('vm', nm, ln), lambda: brass(nf(nm), ln * s.spb + 0.04, 1.0, 1.5) + 0.5 * brass(nf(nm) / 2, ln * s.spb + 0.04, 1.0, 1.0)), 0.3, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.17), 0.11)


# ---------------- the official weatherman (a very small news jingle, D major, 144 bpm) ----------------
def news(dur):
    s = Seq(144, dur); nb = int(dur / s.spb) + 2
    for e in range(nb * 4):
        nm = ['D6', 'A5', 'D6', 'E6'][e % 4]
        s.at(e * 0.25, C(('nt', nm), lambda: xylo(nf(nm), 0.12, 1.0)), 0.2, 0.3 if e % 2 else -0.3)
    for bt, ch, ln in ((0, ['D3', 'A3', 'D4', 'F#4'], .5), (.75, ['D3', 'A3', 'D4', 'F#4'], .22), (1, ['G3', 'B3', 'D4', 'G4'], .8), (2, ['A3', 'C#4', 'E4', 'A4'], .5), (2.75, ['A3', 'C#4', 'E4', 'A4'], .22), (3, ['D3', 'A3', 'F#4', 'D5'], 1.2)):
        s.at(bt, C(('nb', bt), lambda: sum(brass(nf(n), ln * s.spb, 1.0, 1.5) for n in ch) / 2.6), 0.5)
        s.at(bt, C('ntt', lambda: timpani(nf('D2'), 1.0, 0.7)), 0.3)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.1)


# ---------------- sad movies (one violin, one piano, A minor, 72 bpm) ----------------
def movie(dur):
    s = Seq(72, dur)
    for i, nm in enumerate(['A2', 'E3', 'A3', 'C4', 'E4', 'C4', 'F2', 'C3', 'F3', 'A3', 'C4', 'A3']):
        s.at(i * 0.5 / 1.5, C(('pn', nm), lambda: piano(nf(nm), 1.6, 0.9)), 0.4, -0.2)
    for bt, nm, ln in ((0, 'E5', .66), (.66, 'D5', .33), (1, 'C5', .66), (1.66, 'B4', .33), (2, 'F5', 1.6), (3.6, 'E5', 1.2)):
        s.at(bt, C(('vn', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0)), 0.5, 0.12)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.28), 0.09)


def cute(dur):
    return sunny(dur, 16) * 0.95


# ---------------- a tornado (everything spins) ----------------
def tornado(dur):
    s = Seq(176, dur); nb = int(dur / s.spb) + 2
    s.sec(0, C('tcr', lambda: crash(1.0, 2.0)), 0.34); s.sec(0, C('tti', lambda: timpani(nf('E2'), 1.0, 1.0)), 0.5)
    for e in range(nb * 4):
        m = 64 + int(round(9 * np.sin(e * 2 * np.pi / 16))) + min(e // 8, 6)
        s.at(e * 0.25, C(('tx', m), lambda: mix2(xylo(mtof(m + 12), 0.14, 1.0), 0.7 * brass(mtof(m), 0.06, 1.0, 1.4))), 0.3, 0.6 * np.sin(e * 0.8))
    for q in range(nb):
        s.at(q, C('tkk', lambda: kick(1.0, 130, 44, 0.26, 0.3)), 0.36); s.at(q + 0.5, C('tss', lambda: snare(0.8, 200, 0.14)), 0.22)
        nm = ['E2', 'F2', 'F#2', 'G2'][q % 4]; s.at(q, C(('ttb', nm), lambda: tuba(nf(nm), 0.2, 1.0)), 0.44)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.115)


SECTIONS = {'sunny': sunny, 'storm': storm, 'montage': montage, 'drought': drought, 'tension': tension, 'mom': mom, 'riser': riser,
            'triumph': triumph, 'news': news, 'movie': movie, 'cute': cute, 'tornado': tornado}
