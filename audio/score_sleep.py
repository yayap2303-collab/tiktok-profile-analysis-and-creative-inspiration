"""Music for 'In this town, everybody sleeps through the whole winter... except me' (Dozebury). All melodies original.
A breathing music-box lullaby in G for the sleeping town, a lazy yawning walk for November 1, a sneaky pizzicato
for the boy who is allergic to pillows, a bright steel-drum montage for 'the whole town is mine', a lonely bell tune
for the empty winter, a ticking-clock tension for the wake-up attempts, a harp-and-flute spring, a party groove for
the cheer and the lullaby again, slower, for the last 'again'.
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


def bassp(f, dur=0.45, vel=1.0):
    return lp(pluck(f, dur + 0.1, vel, damp=0.997, bright=0.25, seed=int(f)), 900) * 2.2


def harp(f, dur=0.9, vel=1.0):
    return pluck(f, dur, vel, damp=0.9985, bright=0.55, seed=int(f) % 97)


def pizz(f, dur=0.22, vel=1.0):
    return lp(pluck(f, dur, vel, damp=0.99, bright=0.4, seed=int(f) % 89), 2400) * 1.3


def tuba(f, dur, vel=1.0):
    return lp(brass(f, dur, vel, 0.7), 1400) * 1.6


def block(vel=1.0, f=1250):
    """a wooden tick for the town hall clock"""
    n = int(0.06 * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012) + 0.3 * noise(0.06, 'white', seed=int(f)) * np.exp(-t / 0.004)
    return bp(y, 600, 4000) * vel


def bed(s, sig, gain):
    s.buf[:, :len(sig)] += np.stack([sig, sig])[:, :s.buf.shape[1]] * gain


# ---------------- the Dozebury lullaby (G major, 3/4) ----------------
LPROG = [('G2', ['G3', 'B3', 'D4']), ('C3', ['G3', 'C4', 'E4']), ('G2', ['G3', 'B3', 'D4']), ('D2', ['F#3', 'A3', 'D4']),
         ('E2', ['G3', 'B3', 'E4']), ('C3', ['G3', 'C4', 'E4']), ('D2', ['F#3', 'A3', 'C4']), ('G2', ['G3', 'B3', 'D4'])]
LMEL = [(0, 'B4', 1), (1, 'D5', 2), (3, 'C5', 1), (4, 'A4', 2), (6, 'G4', 1), (7, 'B4', 1), (8, 'A4', 1), (9, 'F#4', 3),
        (12, 'G4', 1), (13, 'B4', 2), (15, 'E5', 1), (16, 'D5', 2), (18, 'C5', 1), (19, 'A4', 1), (20, 'F#4', 1), (21, 'G4', 3)]


def lullaby(dur):
    s = Seq(84, dur)
    for i, (root, ch) in enumerate(LPROG * 2):
        bb = i * 3
        s.at(bb, C(('lb', root), lambda: tuba(nf(root), 0.9, 0.7)), 0.3)
        for q in (1, 2):
            s.at(bb + q, C(('lc', i % 8, q), lambda: sum(harp(nf(n), 0.6, 0.7) for n in ch) / 2.6), 0.22, 0.3 if q == 1 else -0.25)
    for off in (0, 24):
        for bt, nm, ln in LMEL:
            s.at(off + bt, C(('lm', nm, ln), lambda: bell(nf(nm) * 2, max(1.0, ln * s.spb * 1.8), 0.9, 0.55)), 0.4, -0.1)
    t = T(dur + 0.5); br = 0.55 + 0.45 * np.sin(2 * np.pi * 0.22 * t - 1.2)      # the pad breathes in and out, like a sleeper
    p = lp(sum(np.sin(2 * np.pi * nf(n) * t) for n in ('G3', 'D4', 'B4')) / 3, 1400) * br * np.minimum(1, t / 0.6)
    bed(s, p, 0.08)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.28), 0.075)


# ---------------- November 1: everyone yawns (a lazy, swinging walk in D) ----------------
def autumn(dur):
    s = Seq(96, dur)
    prog = [('D2', ['F#4', 'A4', 'D5']), ('B1', ['F#4', 'B4', 'D5']), ('G1', ['G4', 'B4', 'D5']), ('A1', ['E4', 'A4', 'C#5'])]
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        root, ch = prog[(q // 2) % 4]
        if q % 2 == 0: s.at(q, C(('ab', root), lambda: bassp(nf(root), 0.5, 1.0)), 0.5)
        else: s.at(q, C(('ab5', root), lambda: bassp(nf(root) * 1.5, 0.4, 0.8)), 0.4)
        s.at(q + 0.66, C(('ac', root), lambda: sum(marimba(nf(n), 0.3, 0.8) for n in ch) / 2.4), 0.24, 0.3)
        s.at(q, C('ash', lambda: shaker(0.6)), 0.08, -0.3)
    mel = [(0, 'F#5', 1.5), (1.66, 'E5', .34), (2, 'D5', 1), (3, 'A4', 1), (4, 'B4', 1.5), (5.66, 'C#5', .34), (6, 'D5', 2)]
    for b in range(0, nb, 8):
        for bt, nm, ln in mel:
            s.at(b + bt, C(('am', nm, ln), lambda: whistle(nf(nm), ln * s.spb * 0.9, 0.8, 4.5, 0.05)), 0.22, -0.1)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.18), 0.08)


# ---------------- except me: allergic to pillows (sneaky pizzicato, A minor) ----------------
def night(dur):
    s = Seq(132, dur)
    nb = int(dur / s.spb) + 2
    bass = ['A2', 'E2', 'A2', 'E2', 'F2', 'C3', 'E2', 'B1']
    for q in range(nb * 2):
        nm = bass[(q // 2) % 8] if q % 2 == 0 else bass[(q // 2) % 8]
        s.at(q * 0.5, C(('np', nm, q % 2), lambda: pizz(nf(nm) * (2 if q % 2 else 1), 0.2, 1.0)), 0.36 if q % 2 == 0 else 0.22, -0.2)
        if q % 2 == 1: s.at(q * 0.5, C('nh', lambda: hat(0.5)), 0.06, 0.3)
    for b in range(0, nb, 4):
        for bt, nm in ((0, 'A3'), (0.5, 'C4'), (1, 'E4'), (1.5, 'D#4'), (2, 'E4'), (3, 'B3')):
            s.at(b + bt, C(('nt', nm), lambda: tuba(nf(nm), 0.18, 1.0)), 0.3, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.14), 0.085)


# ---------------- the whole town is mine (bright steel-drum montage, F major, 124 bpm) ----------------
def montage(dur):
    s = Seq(124, dur)
    s.sec(0, C('mcr', lambda: crash(0.6, 1.6)), 0.16)
    prog = [('F2', ['A4', 'C5', 'F5']), ('Bb1', ['Bb4', 'D5', 'F5']), ('C2', ['G4', 'C5', 'E5']), ('F2', ['A4', 'C5', 'F5'])]
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        root, ch = prog[(q // 4) % 4]
        s.at(q, C('mk', lambda: kick(0.9, 130, 46, 0.32, 0.3)), 0.34)
        if q % 2 == 1: s.at(q, C('mcl', lambda: clap(0.9)), 0.22, 0.1)
        s.at(q + 0.5, C('mh', lambda: hat(0.6)), 0.1, 0.3)
        s.at(q, C(('mb', root, q % 2), lambda: bassp(nf(root) * (1.5 if q % 4 == 3 else 1), 0.3, 1.0)), 0.46)
        s.at(q + 0.5, C(('mc', root), lambda: sum(marimba(nf(n), 0.22, 0.8) for n in ch) / 2.4), 0.24, -0.25)
    mel = [(0, 'A5', .5), (.5, 'C6', .5), (1, 'A5', .5), (1.5, 'F5', .5), (2, 'G5', 1), (3, 'A5', 1),
           (4, 'Bb5', .5), (4.5, 'A5', .5), (5, 'G5', .5), (5.5, 'F5', .5), (6, 'D5', 1), (7, 'F5', 1),
           (8, 'G5', .5), (8.5, 'A5', .5), (9, 'Bb5', .5), (9.5, 'C6', .5), (10, 'D6', 1), (11, 'C6', 1),
           (12, 'A5', .5), (12.5, 'G5', .5), (13, 'F5', 1), (14, 'C5', .5), (14.5, 'F5', 1.5)]
    for b in range(0, nb, 16):
        for bt, nm, ln in mel:
            s.at(b + bt, C(('ms', nm, ln), lambda: steeldrum(nf(nm), max(0.3, ln * s.spb), 0.9)), 0.34, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.1)


# ---------------- but nobody to talk to (lonely bells, A minor, 66 bpm) ----------------
def lonely(dur):
    s = Seq(66, dur)
    for i, (root, ch) in enumerate([('A2', ['A3', 'C4', 'E4']), ('F2', ['A3', 'C4', 'F4']), ('C3', ['G3', 'C4', 'E4']), ('E2', ['G#3', 'B3', 'E4'])]):
        s.at(i * 4, C(('lp', i), lambda: pad([nf(n) for n in ch], 4 * s.spb + 0.8, 0.5, 1300, 0.5, 0.8)), 0.3)
        s.at(i * 4, C(('lpb', root), lambda: bassp(nf(root), 1.6, 0.7)), 0.3)
    for bt, nm, ln in ((0, 'E5', 2), (2, 'D5', 1), (3, 'C5', 1), (4, 'A4', 2), (6, 'C5', 1), (7, 'B4', 1), (8, 'G4', 2), (10, 'A4', 1), (11, 'B4', 1), (12, 'G#4', 4)):
        s.at(bt, C(('lnm', nm), lambda: bell(nf(nm), 2.2, 0.8, 0.45)), 0.4, -0.1)
    return norm(reverb(s.out().mean(axis=0), 2.4, 0.32), 0.07)


# ---------------- trying to wake them up (the town hall clock ticks, a pizzicato that keeps climbing) ----------------
def tension(dur):
    s = Seq(120, dur)
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        s.at(q, C(('tb', q % 2), lambda: block(1.0, 1250 if q % 2 == 0 else 950)), 0.3, 0.35 if q % 2 == 0 else -0.35)
        step = min(q // 8, 6); root = nf('D3') * 2 ** (step / 12)
        for e in (0, 0.5):
            s.at(q + e, C(('tp', step, e), lambda: pizz(root * (1 if e == 0 else 1.5), 0.18, 1.0)), 0.3 if e == 0 else 0.2, -0.1)
        if q >= nb - 10 and q % 2 == 0: s.at(q, C('thb', lambda: kick(0.8, 80, 36, 0.35, 0.1)), 0.34)
    t = T(dur + 0.3); f = nf('D3') * 2 ** (t / max(dur, 0.5) * 0.6)
    dr = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)) * np.minimum(1, t / 1.5) * (t / (dur + 0.3))
    bed(s, dr, 0.05)
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.08)


# ---------------- spring (harp glissando, flute and birds, F major 6/8) ----------------
def spring(dur):
    s = Seq(132, dur)
    for j, nm in enumerate(['F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6']):
        s.sec(j * 0.05, C(('sg', nm), lambda: harp(nf(nm), 1.2, 0.8)), 0.2, -0.4 + j * 0.13)
    s.sec(0.3, C('sch', lambda: pad([nf(n) for n in ('F3', 'C4', 'A4', 'F5')], max(dur, 1.0) + 0.6, 0.6, 2400, 0.1, 0.6)), 0.3)
    s.sec(0.3, C('sbs', lambda: bassp(nf('F2'), 1.2, 0.9)), 0.4)
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        s.at(1 + q * 0.5, C(('sa', q % 6), lambda: harp(nf(['F4', 'A4', 'C5', 'A4', 'C5', 'F5'][q % 6]), 0.5, 0.6)), 0.16, 0.3)
    for bt, nm, ln in ((1, 'C6', 1), (2, 'A5', .5), (2.5, 'F5', .5), (3, 'G5', 1), (4, 'A5', 1.5), (5.5, 'Bb5', .5), (6, 'A5', 2)):
        s.at(bt, C(('sf', nm, ln), lambda: flute(nf(nm), ln * s.spb * 0.9, 0.8)), 0.24, -0.1)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.24), 0.085)


# ---------------- the cheer and the biggest party ever (C major, 126 bpm) ----------------
def victory(dur):
    s = Seq(126, dur)
    s.sec(0, C('vcr', lambda: crash(0.9, 2.0)), 0.3)
    s.sec(0, C('vti', lambda: timpani(nf('C2'), 1.0, 1.2)), 0.4)
    s.sec(0, C('vch', lambda: sum(brass(nf(n), 0.9, 1.0, 1.5) for n in ['C3', 'G3', 'C4', 'E4', 'G4']) / 2.6), 0.5)
    nb = int(dur / s.spb) + 2
    for q in range(2, nb):
        s.at(q, C('vk', lambda: kick(1.0, 120, 44, 0.34, 0.3)), 0.36)
        if q % 2 == 1: s.at(q, C('vcl', lambda: clap(1.0)), 0.3, 0.1)
        s.at(q + 0.5, C('vh', lambda: hat(0.7, True)), 0.08, 0.3)
        root = ['C2', 'C2', 'F2', 'G2'][(q // 2) % 4]
        s.at(q, C(('vb', root), lambda: bassp(nf(root), 0.3, 1.0)), 0.4)
        s.at(q + 0.5, C(('vb2', root), lambda: bassp(nf(root) * 2, 0.2, 0.8)), 0.24)
    for b in range(2, nb, 8):
        for bt, nm, ln in ((0, 'C5', .25), (.5, 'C5', .25), (1, 'E5', .25), (1.5, 'G5', .5), (2.5, 'A5', .25), (3, 'G5', .5), (4, 'E5', .25), (4.5, 'C5', .25), (5, 'D5', .5), (6, 'C5', 1)):
            s.at(b + bt, C(('vm', nm, ln), lambda: brass(nf(nm), ln * s.spb + 0.08, 1.0, 1.4)), 0.3, -0.1)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.18), 0.1)


# ---------------- November 1 again (the lullaby as a slow music box, falling asleep) ----------------
def outro(dur):
    s = Seq(72, dur)
    s.at(0, C('op1', lambda: pad([nf(n) for n in ('G3', 'B3', 'D4')], 6 * s.spb + 0.6, 0.5, 1500, 0.4, 0.8)), 0.3)
    s.at(0, C('ob1', lambda: bassp(nf('G2'), 2.0, 0.7)), 0.3)
    for bt, nm, ln in LMEL[:5]:
        s.at(bt, C(('om', nm), lambda: bell(nf(nm) * 2, 2.0, 0.85, 0.5)), 0.42, -0.1)
    s.at(6, C('op2', lambda: pad([nf(n) for n in ('C3', 'G3', 'E4')], dur, 0.5, 1300, 0.4, 1.2)), 0.3)
    return norm(reverb(s.out().mean(axis=0), 2.4, 0.32), 0.07)


SECTIONS = {'lullaby': lullaby, 'autumn': autumn, 'night': night, 'montage': montage, 'lonely': lonely, 'tension': tension,
            'spring': spring, 'victory': victory, 'outro': outro}
