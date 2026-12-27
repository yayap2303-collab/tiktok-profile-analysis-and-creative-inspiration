"""Music sections for 'every snowman comes alive at night'. All melodies are original or public domain:
- main theme: original
- night: 4-note ostinato from Leontovych's 'Shchedryk' (1916, public domain)
- party: 'Jingle Bells' chorus (Pierpont, 1857, public domain) over a Brazilian-funk style beat
"""
import numpy as np
from synth import *

_cache = {}


def C(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]


class Seq:
    """collect notes on a beat grid, render into a stereo buffer"""
    def __init__(self, bpm, dur, offset_beats=0.0):
        self.spb = 60.0 / bpm; self.dur = dur; self.buf = np.zeros((2, int(dur * SR) + SR)); self.off = offset_beats

    def at(self, beat, audio, gain=1.0, p=0.0):
        t = (beat - self.off) * self.spb
        if t < -4 or t > self.dur: return
        place(self.buf, pan(audio, p) if audio.ndim == 1 else audio, t, gain)

    def loop(self, length_beats, fn):
        """call fn(seq, base_beat) for each loop that may be audible"""
        k = int(np.floor(self.off / length_beats)) - 1
        while (k * length_beats - self.off) * self.spb < self.dur:
            fn(self, k * length_beats); k += 1

    def out(self):
        return self.buf[:, :int(self.dur * SR)]


# ---------------- main theme (F major, 145 bpm) ----------------
THEME = [  # (beat, note, beats)
    (0, 'F6', 1), (1, 'C6', 1), (2, 'A5', 1), (3, 'C6', 1),
    (4, 'D6', 1), (5, 'Bb5', 1), (6, 'G5', 1), (7, 'A5', .5), (7.5, 'Bb5', .5),
    (8, 'C6', 1), (9, 'A5', 1), (10, 'F5', 1), (11, 'A5', .5), (11.5, 'C6', .5),
    (12, 'E6', 1), (13, 'G6', 1), (14, 'F6', 2)]
THEME_CHORDS = [('F2', ['F4', 'A4', 'C5']), ('G2', ['G4', 'Bb4', 'D5']), ('F2', ['F4', 'A4', 'C5']), ('C3', ['E4', 'G4', 'C5'])]
FIFTH = {'F2': 'C3', 'G2': 'D3', 'C3': 'G2', 'Bb2': 'F3', 'D2': 'A2'}


def intro(dur, off=0.0, energy=1.0):
    s = Seq(145, dur, off)
    def bar4(s, b):
        for bt, nm, ln in THEME:
            s.at(b + bt, C(('bell', nm), lambda: bell(nf(nm), 1.2, 1.0, 1.1)), 0.55, 0.15)
            s.at(b + bt, C(('wh', nm, ln), lambda: whistle(nf(nm), ln * s.spb * 0.92, 1.0)), 0.5, -0.1)
        for i, (root, ch) in enumerate(THEME_CHORDS):
            bb = b + i * 4
            s.at(bb, C(('pl', root), lambda: pluck(nf(root), 0.5, 1.0, 0.993, 0.4)), 0.9, 0)
            s.at(bb + 2, C(('pl', FIFTH[root]), lambda: pluck(nf(FIFTH[root]), 0.5, 1.0, 0.993, 0.4)), 0.8, 0)
            for st in (1, 3):
                s.at(bb + st, C(('oom', root), lambda: oompah([nf(n) for n in ch], 0.14)), 0.45, 0.25)
            for q in range(4):
                s.at(bb + q, C('kick', lambda: kick(1.0)), 0.55 if q % 2 == 0 else 0.0)
                s.at(bb + q, C('snare', lambda: snare(0.8)), 0.0 if q % 2 == 0 else 0.35, 0.05)
            for e in range(8):
                s.at(bb + e * 0.5, C(('sl', e % 2), lambda: sleigh(1.0, seed=e % 2)), (0.9 if e % 2 == 0 else 0.6) * energy, 0.35)
                s.at(bb + e * 0.5, C('hat', lambda: hat(1.0)), 0.5 if e % 2 else 0.25, -0.3)
    s.loop(16, bar4)
    return reverb(s.out(), 1.3, 0.16)


# ---------------- night: Shchedryk ostinato (G minor, 3/4, 150 bpm) ----------------
OST = [(0, 'Bb5', 1), (1, 'A5', .5), (1.5, 'Bb5', .5), (2, 'G5', 1)]
NIGHT_BASS = ['G2', 'F2', 'Eb2', 'D2']
NIGHT_PAD = [['G3', 'Bb3', 'D4'], ['F3', 'A3', 'C4'], ['Eb3', 'G3', 'Bb3'], ['D3', 'F#3', 'A3']]


def night(dur, off=0.0):
    s = Seq(150, dur, off)
    def cyc(s, b):
        for bar in range(4):
            bb = b + bar * 3
            for bt, nm, ln in OST:
                s.at(bb + bt, C(('bellN', nm), lambda: bell(nf(nm), 1.0, 1.0, 0.9)), 0.62, 0.2)
                s.at(bb + bt, C(('bellN8', nm), lambda: bell(nf(nm) * 2, 0.6, 1.0, 0.6)), 0.12, -0.3)
            s.at(bb, C(('808', NIGHT_BASS[bar]), lambda: sub808(nf(NIGHT_BASS[bar]), 1.1, 1.0, nf(NIGHT_BASS[bar]) * 1.5)), 0.6)
            s.at(bb, C(('padN', bar), lambda: pad([nf(n) for n in NIGHT_PAD[bar]], 3 * s.spb + 0.3, 1.0, 1400, 0.15, 0.3)), 0.32)
            s.at(bb, C('kickN', lambda: kick(1.0, 130, 42, 0.5)), 0.6)
            s.at(bb + 2, C('clapN', lambda: clap(1.0)), 0.42)
            for e in range(6):
                s.at(bb + e * 0.5, C('hatN', lambda: hat(1.0)), 0.45 if e % 2 else 0.3, -0.35)
            if bar == 3:
                for k in range(4): s.at(bb + 2 + k * 0.25, C('hatN', lambda: hat(1.0)), 0.35, -0.35)
    s.loop(12, cyc)
    return reverb(s.out(), 1.6, 0.2)


# ---------------- party: Jingle Bells funk (C major, 130 bpm) ----------------
JB = [(0, 'E6', .75), (1, 'E6', .75), (2, 'E6', 1.5), (4, 'E6', .75), (5, 'E6', .75), (6, 'E6', 1.5),
      (8, 'E6', .75), (9, 'G6', .75), (10, 'C6', 1.2), (11.5, 'D6', .4), (12, 'E6', 3),
      (16, 'F6', .75), (17, 'F6', .75), (18, 'F6', 1.2), (19.5, 'F6', .4), (20, 'F6', .75), (21, 'E6', .75), (22, 'E6', .75), (23, 'E6', .4), (23.5, 'E6', .4),
      (24, 'E6', .75), (25, 'D6', .75), (26, 'D6', .75), (27, 'E6', .75), (28, 'D6', 1.6), (30, 'G6', 1.6)]
JB_ROOTS = ['C2', 'C2', 'C2', 'C2', 'F2', 'C2', 'D2', 'G2']
JB_CH = {'C2': ['C5', 'E5', 'G5'], 'F2': ['F4', 'A4', 'C5'], 'D2': ['D5', 'F#5', 'A5'], 'G2': ['G4', 'B4', 'D5']}
K16 = [0, 3, 6, 10, 13]; CL16 = [4, 12]; TOM16 = [2, 7, 9, 11, 14, 15]


def party(dur, off=0.0, loud=False):
    s = Seq(130, dur, off)
    def phrase(s, b):
        for bt, nm, ln in JB:
            s.at(b + bt, C(('fl', nm, ln), lambda: whistle(nf(nm), ln * s.spb, 1.0, vib=6.0)), 0.55, -0.05)
            s.at(b + bt, C(('bellP', nm), lambda: bell(nf(nm), 0.8, 1.0, 1.0)), 0.3, 0.2)
            if loud: s.at(b + bt, C(('brL', nm, ln), lambda: brass(nf(nm) / 2, ln * s.spb, 1.0, 1.2)), 0.5, 0)
        for bar, root in enumerate(JB_ROOTS):
            bb = b + bar * 4
            for st in K16:
                s.at(bb + st / 4, C(('808P', root, st, loud), lambda: sub808(nf(root), 0.32 if st != 13 else 0.5, 1.0, nf(root) * (2 if st == 0 else 1.06), drive=2.4 if loud else 1.6)), 0.62 if loud else 0.5)
                s.at(bb + st / 4, C('kickP', lambda: kick(1.0, 160, 48, 0.3)), 0.62 if loud else 0.52)
            for st in CL16: s.at(bb + st / 4, C('clapP', lambda: clap(1.0)), 0.6 if loud else 0.48)
            for st in TOM16: s.at(bb + st / 4, C(('tomP', st % 3), lambda: tom(220 + (st % 3) * 60, 1.0, 0.18)), 0.28, 0.4 - (st % 3) * 0.3)
            for e in range(16):
                s.at(bb + e / 4, C(('slP', e % 4), lambda: sleigh(1.0, 0.12, seed=e % 4)), 0.75 if e % 2 == 0 else 0.4, 0.3)
            if loud:
                for e in range(4): s.at(bb + e + 0.5, C('ohat', lambda: hat(1.0, True)), 0.35, -0.3)
            s.at(bb, C(('stab', root), lambda: brass_chord(JB_CH[root], 0.28)), 0.38 if loud else 0.22, 0)
            s.at(bb + 2.5, C(('stab', root), lambda: brass_chord(JB_CH[root], 0.28)), 0.3 if loud else 0.16, 0)
    s.loop(32, phrase)
    y = reverb(s.out(), 1.1, 0.14)
    return sat(y * 1.5, 1.4) * 0.8 if loud else y


def brass_chord(notes, dur):
    return sum(brass(nf(n), dur, 1.0, 1.0) for n in notes) / len(notes) * 1.6


# ---------------- tension ----------------
def tension(dur, off=0.0):
    t = T(dur); n = len(t); out = np.zeros((2, n))
    drone = pad([nf('D2'), nf('Eb2'), nf('A2')], dur, 1.0, 900, 0.6, 0.4) * (0.75 + 0.25 * np.sin(2 * np.pi * 10 * t))
    out += np.stack([drone, np.roll(drone, 300)]) * 0.55
    hi = np.sin(2 * np.pi * np.cumsum(nf('A6') * 2 ** (0.6 * t / dur / 12) * np.ones(n)) / SR) * env(n, 1.0, 0.2, 0.8, 0.3) * 0.05
    out += np.stack([hi, hi])
    for k in range(int(dur / 0.8) + 1):
        place(out, kick(0.7, 90, 38, 0.35, 0.0), k * 0.8); place(out, kick(0.45, 85, 36, 0.3, 0.0), k * 0.8 + 0.24)
    for k in range(int(dur / 0.4) + 1):
        tk = bp(noise(0.03), 2500 if k % 2 else 3500, 7000) * expdec(int(0.03 * SR), 0.004)
        place(out, pan(tk, 0.3 if k % 2 else -0.3), k * 0.4, 0.25)
    return reverb(out, 1.4, 0.2)


# ---------------- riser into the big HUSS ----------------
def riser(dur, off=0.0):
    t = T(dur); n = len(t); k = t / dur
    nz = sweep_filter(noise(dur), 300, 9000, 'band', 1.4) * (0.15 + 0.85 * k ** 2) * 1.2
    f = 110 * 2 ** (k * 1.5)
    tone = sum(np.sin(2 * np.pi * np.cumsum(f * r) / SR) for r in (1, 1.5, 2.0)) / 3 * k ** 1.5 * 0.35
    out = np.stack([nz + tone, np.roll(nz, 200) + tone])
    tt = 0.0
    while tt < dur:  # accelerating snare roll
        place(out, snare(0.3 + 0.7 * (tt / dur)), tt, 0.55)
        tt += 0.14 * (1 - 0.8 * tt / dur)
    out[:, -int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return out


# ---------------- triumph -> warm ----------------
def triumph(dur, off=0.0):
    s = Seq(145, dur, off)
    s.at(0, np.stack([crash(1.0, 2.6), np.roll(crash(1.0, 2.6), 600)]), 0.5)
    for bt, nm, ln in THEME[:9]:
        s.at(bt, brass(nf(nm) / 2, ln * s.spb * 0.95, 1.0, 1.3), 0.55, -0.1)
        s.at(bt, bell(nf(nm), 1.0, 1.0, 1.0), 0.35, 0.2)
    for bt, nm in [(0, 'F2'), (2, 'C3'), (4, 'G2'), (6, 'D3')]:
        s.at(bt, timpani(nf(nm), 1.0), 0.7)
        s.at(bt, pad([nf(nm) * 2, nf(nm) * 2 * 1.26, nf(nm) * 3], 2 * s.spb, 1.0, 2200, 0.05, 0.2), 0.35)
    # warm tail: soft bells + pad on F major (bars 3-4 of the theme)
    for bt, nm, ln in THEME[9:]:
        s.at(bt, bell(nf(nm), 1.4, 1.0, 0.7), 0.45, 0.15)
    s.at(8, pad([nf('F3'), nf('A3'), nf('C4'), nf('F4')], 9 * s.spb, 1.0, 1600, 0.6, 1.0), 0.45)
    y = reverb(s.out(), 1.8, 0.22)
    return y


# ---------------- summer: tropical theme ----------------
def summer(dur, off=0.0, end_hit=None):
    s = Seq(145, dur, off)
    def bar4(s, b):
        for bt, nm, ln in THEME:
            s.at(b + bt, C(('sd', nm), lambda: steeldrum(nf(nm) / 2, 0.6, 1.0)), 0.7, 0.1)
            s.at(b + bt, C(('sd2', nm), lambda: steeldrum(nf(nm), 0.4, 1.0)), 0.22, -0.2)
        for i, (root, ch) in enumerate(THEME_CHORDS):
            bb = b + i * 4
            s.at(bb, C(('808S', root), lambda: sub808(nf(root), 0.4, 1.0)), 0.5)
            s.at(bb + 2, C(('808S', FIFTH[root]), lambda: sub808(nf(FIFTH[root]), 0.4, 1.0)), 0.45)
            for st in (0.5, 1.5, 2.5, 3.5):
                s.at(bb + st, C(('mar', root), lambda: sum(marimba(nf(n), 0.35, 1.0) for n in ch) / 3), 0.55, -0.25)
            for k_ in (0, 2): s.at(bb + k_, C('kickS', lambda: kick(1.0, 140, 46, 0.3)), 0.5)
            for k_ in (0.75, 1.5, 2.75, 3.5): s.at(bb + k_, C('snS', lambda: snare(0.7, 230, 0.12)), 0.3, 0.1)
            for e in range(16): s.at(bb + e / 4, C('shk', lambda: shaker(1.0)), 0.5 if e % 2 else 0.3, 0.35)
    s.loop(16, bar4)
    y = s.out()
    if end_hit is not None:  # stop the loop on the final huss, ring out a big chord
        i = int(end_hit * SR); y[:, i:] *= np.linspace(1, 0, y.shape[1] - i) ** 4 if y.shape[1] > i else 1
        hit = sum(steeldrum(nf(n), 1.6, 1.0) for n in ['F4', 'A4', 'C5', 'F5']) / 2
        place(y, pan(hit, 0), end_hit, 0.7); place(y, kick(1.0), end_hit, 0.6)
        place(y, np.stack([crash(0.7, 1.5), np.roll(crash(0.7, 1.5), 500)]), end_hit, 0.45)
    return reverb(y, 1.2, 0.15)


# ---------------- music box: the theme, slow and fragile (snowman wakes up) ----------------
def musicbox(dur, off=0.0):
    s = Seq(150, dur, off)  # half-time feel: each theme beat = 2 beats here
    for bt, nm, ln in THEME:
        s.at(bt * 2, C(('mb', nm), lambda: bell(nf(nm) * 2, 1.6, 1.0, 0.6)), 0.5, 0.2)
        s.at(bt * 2, C(('mbl', nm), lambda: bell(nf(nm), 1.4, 1.0, 0.4)), 0.25, -0.2)
    s.at(0, pad([nf('F3'), nf('A3'), nf('C4')], dur + 0.5, 1.0, 1100, 1.0, 0.8), 0.28)
    return reverb(s.out(), 2.2, 0.32)


def end_hit(tl):
    l = [x for x in tl['lines'] if x['id'] == 'huss3'][0]; return l['words'][-1]['s']


SECTIONS = {'musicbox': musicbox, 'intro': intro, 'night': night, 'party': party, 'tension': tension, 'riser': riser, 'triumph': triumph, 'summer': summer}
