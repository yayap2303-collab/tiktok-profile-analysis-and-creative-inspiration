"""Music for 'the louder you yell, the stronger you are' (Loudville, an alpine valley). All melodies original.
An alpine palette: an oom-pah polka with accordion and glockenspiel for the yelling town, a tiny tuba-and-pizzicato
shuffle for Huss's whisper, a low pad with timpani heartbeats for the sleeping Giant, a ticking pizzicato ostinato for
the feather on his nose, a near-silent celesta for the whispers, a brass-and-accordion fanfare for the chant and a
small accordion waltz for the ending.
"""
import numpy as np
from synth import *

_cache = {}


def C(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]


class Seq:
    def __init__(self, bpm, dur):
        self.spb = 60.0 / bpm; self.dur = dur; self.buf = np.zeros((2, int(dur * SR) + SR))

    def at(self, beat, audio, gain=1.0, p=0.0):
        t = beat * self.spb
        if t > self.dur: return
        place(self.buf, pan(audio, p) if audio.ndim == 1 else audio, t, gain)

    def loops(self, length):
        k = 0
        while k * length * self.spb < self.dur: yield k * length; k += 1

    def out(self):
        return self.buf[:, :int(self.dur * SR)]


def pizz(f, dur=0.25, vel=1.0, seed=0):
    return pluck(f, dur, vel, 0.985, 0.55, seed) * 0.9


def accordion(f, dur, vel=1.0):
    """three slightly detuned reeds (musette) through a soft low-pass"""
    t = T(dur + 0.08)
    x = saw(f, t) + 0.8 * saw(f * 1.0045, t) + 0.6 * saw(f * 0.9958, t)
    x = lp(x, 2400) + 0.25 * lp(saw(f * 2, t), 3200)
    return x * env(len(t), 0.025, 0.06, 0.82, 0.08) * vel * 0.22


# ---------------- polka: Loudville, where yelling is power (G major oom-pah) ----------------
PKPROG = [('G1', 'D2', ['B3', 'D4', 'G4']), ('D2', 'A1', ['A3', 'C4', 'F#4']), ('G1', 'D2', ['B3', 'D4', 'G4']), ('C2', 'G1', ['C4', 'E4', 'G4']),
          ('G1', 'D2', ['B3', 'D4', 'G4']), ('E2', 'B1', ['B3', 'E4', 'G4']), ('A1', 'E2', ['A3', 'C#4', 'E4']), ('D2', 'A1', ['A3', 'D4', 'F#4'])]
PKMEL = [(0, 'D5', .5), (.5, 'G5', .5), (1, 'B5', .5), (1.5, 'G5', .5), (2, 'D5', .5), (2.5, 'B4', .5), (3, 'D5', 1),
         (4, 'C5', .5), (4.5, 'E5', .5), (5, 'A5', .5), (5.5, 'F#5', .5), (6, 'D5', 1.5), (7.5, 'C5', .5),
         (8, 'B4', .5), (8.5, 'D5', .5), (9, 'G5', .5), (9.5, 'B5', .5), (10, 'D6', 1), (11, 'B5', 1),
         (12, 'C6', .5), (12.5, 'B5', .5), (13, 'A5', .5), (13.5, 'G5', .5), (14, 'E5', 1.5), (15.5, 'G5', .5),
         (16, 'B5', .5), (16.5, 'A5', .5), (17, 'G5', .5), (17.5, 'D5', .5), (18, 'B4', 1), (19, 'D5', 1),
         (20, 'E5', .5), (20.5, 'G5', .5), (21, 'B5', .5), (21.5, 'E6', .5), (22, 'D6', 1.5), (23.5, 'B5', .5),
         (24, 'C#6', .5), (24.5, 'A5', .5), (25, 'E5', .5), (25.5, 'A5', .5), (26, 'G5', 1), (27, 'E5', 1),
         (28, 'F#5', .5), (28.5, 'A5', .5), (29, 'D6', .5), (29.5, 'C6', .5), (30, 'A5', 1.5), (31.5, 'F#5', .5)]


def polka(dur):
    s = Seq(132, dur)
    for b in s.loops(32):
        for i, (r1, r2, ch) in enumerate(PKPROG):
            bb = b + i * 4
            s.at(bb, C(('pt', r1), lambda: brass(nf(r1) * 2, 0.34, 1.0, 0.55)), 0.7)
            s.at(bb + 2, C(('pt', r2), lambda: brass(nf(r2) * 2, 0.34, 1.0, 0.55)), 0.6)
            for st in (1, 3):
                s.at(bb + st, C(('pc', i), lambda: oompah([nf(n) for n in ch], 0.16, 0.9)), 0.3)
                s.at(bb + st, C(('pa', i), lambda: sum(accordion(nf(n), 0.2, 0.9) for n in ch) / 2), 0.28, 0.2)
            for q in range(4):
                if q in (0, 2): s.at(bb + q, C('pk', lambda: kick(0.6, 120, 50, 0.3, 0.3)), 0.32)
                if q in (1, 3): s.at(bb + q, C('pcl', lambda: clap(0.6)), 0.2, 0.12)
                s.at(bb + q + 0.5, C('ph', lambda: hat(0.55)), 0.12, -0.3)
        for bt, nm, ln in PKMEL:
            s.at(b + bt, C(('pm', nm, ln), lambda: accordion(nf(nm), max(0.16, ln * s.spb * 0.9), 0.95)), 0.42, -0.12)
            s.at(b + bt, C(('pg', nm), lambda: bell(nf(nm) * 2, 0.7, 0.55, 1.2)), 0.1, 0.2)
    return reverb(s.out().mean(axis=0), 1.0, 0.15) * 1.25


# ---------------- oops: Huss's whisper power (E minor, tiny tuba + muted marimba) ----------------
def oops(dur):
    s = Seq(100, dur)
    bass = [('E2', 'B1'), ('B1', 'F#2'), ('E2', 'B1'), ('A1', 'B1')]
    chords = [['E4', 'G4', 'B4'], ['D#4', 'F#4', 'A4', 'B4'], ['E4', 'G4', 'B4'], ['C4', 'E4', 'A4']]
    mel = [(0, 'B5', .5), (.5, 'G5', .5), (1, 'E5', 1), (2, 'F#5', .5), (2.5, 'G5', .5), (3, 'F#5', .5), (3.5, 'D#5', .5),
           (4, 'E5', .5), (4.5, 'F#5', .5), (5, 'G5', .5), (5.5, 'A5', .5), (6, 'B5', .5), (6.5, 'A#5', .5), (7, 'B5', 1),
           (8, 'E6', .5), (8.5, 'B5', .5), (9, 'G5', .5), (9.5, 'E5', .5), (10, 'F#5', 1), (11, 'D#5', 1),
           (12, 'E5', .5), (12.5, 'G5', .5), (13, 'F#5', .5), (13.5, 'D#5', .5), (14, 'E5', 1.5)]
    for b in s.loops(16):
        for i in range(4):
            bb = b + i * 4; r1, r2 = bass[i]
            s.at(bb, C(('ot', r1), lambda: brass(nf(r1), 0.3, 1.0, 0.5)), 0.6)
            s.at(bb + 2, C(('ot', r2), lambda: brass(nf(r2), 0.3, 1.0, 0.5)), 0.5)
            for st in (1, 3): s.at(bb + st, C(('oc', i), lambda: sum(pizz(nf(n), 0.18, 0.8, 4) for n in chords[i]) / 2), 0.35, 0.15)
            for q in range(4):
                s.at(bb + q, C('ok', lambda: kick(0.45, 110, 50, 0.25, 0.2)), 0.22 if q % 2 == 0 else 0)
                s.at(bb + q + 0.5, C('oh', lambda: hat(0.5)), 0.1, 0.3)
        for bt, nm, ln in mel:
            s.at(b + bt, C(('om', nm), lambda: marimba(nf(nm), 0.3, 0.8)), 0.36, -0.15)
    return reverb(s.out().mean(axis=0), 0.9, 0.14) * 1.35


# ---------------- giant: the sleeping Giant (D minor pad, timpani heartbeat, falling bell motif) ----------------
def giant(dur):
    s = Seq(66, dur)
    n = int(dur * SR) + SR
    p1 = pad([nf('D2'), nf('A2'), nf('F3')], dur + 0.6, 0.9, 900, 1.2, 1.0)
    s.buf[:, :len(p1)] += np.stack([p1, p1])[:, :s.buf.shape[1]] * 0.5
    motif = [(0, 'A5'), (1, 'F5'), (2, 'D5'), (4, 'A5'), (5, 'G5'), (6, 'E5'), (7, 'C#5')]
    for b in s.loops(8):
        s.at(b, C('gti', lambda: timpani(nf('D2') * 2, 1.0, 1.3)), 0.55)
        s.at(b + 0.6, C('gti2', lambda: timpani(nf('D2') * 2, 0.6, 1.0)), 0.3)
        s.at(b + 4, C('gti', lambda: timpani(nf('D2') * 2, 1.0, 1.3)), 0.5)
        for bt, nm in motif: s.at(b + bt, C(('gb', nm), lambda: bell(nf(nm), 2.4, 0.7, 1.0)), 0.22, -0.2 + 0.1 * (bt % 4))
        s.at(b, C('gbr', lambda: brass(nf('D3'), 4 * s.spb, 0.7, 0.7)), 0.22)
    return reverb(s.out().mean(axis=0), 2.6, 0.32) * 1.5


# ---------------- danger: the feather on his nose (A minor ticking ostinato, brass, timpani) ----------------
def danger(dur):
    s = Seq(128, dur)
    prog = [('A1', ['A3', 'C4', 'E4']), ('F1', ['A3', 'C4', 'F4']), ('D2', ['A3', 'D4', 'F4']), ('E1', ['G#3', 'B3', 'E4'])]
    ost = ['A4', 'E5', 'C5', 'E5', 'B4', 'E5', 'C5', 'E5']
    for b in s.loops(16):
        for i, (root, ch) in enumerate(prog):
            bb = b + i * 4
            s.at(bb, C(('dst', root), lambda: sum(brass(nf(n), 0.5, 1.0, 1.2) for n in ch) / 3), 0.45)
            s.at(bb, C(('dti', root), lambda: timpani(nf(root) * 2, 1.0, 1.0)), 0.5)
            for k in range(8):
                nm = ost[k] if i != 3 else ['G#4', 'E5', 'B4', 'E5', 'G#4', 'E5', 'D5', 'E5'][k]
                s.at(bb + k * 0.5, C(('dos', nm), lambda: pizz(nf(nm), 0.16, 0.9, 3)), 0.3, 0.2)
            for q in range(4):
                s.at(bb + q, C('dk', lambda: kick(0.7, 130, 45, 0.3, 0.35)), 0.35)
                s.at(bb + q + 0.5, C('dh', lambda: hat(0.6)), 0.12, -0.3)
    return reverb(s.out().mean(axis=0), 1.2, 0.2) * 1.2


# ---------------- hush: the whispers (very soft celesta + high pad) ----------------
def hush(dur):
    s = Seq(72, dur)
    p1 = pad([nf('E4'), nf('B4'), nf('F#5')], dur + 0.6, 0.6, 2200, 1.0, 1.0)
    s.buf[:, :len(p1)] += np.stack([p1, p1])[:, :s.buf.shape[1]] * 0.22
    arp = ['B5', 'E6', 'F#6', 'B5', 'G6', 'F#6', 'E6', 'D#6']
    for b in s.loops(8):
        for k, nm in enumerate(arp): s.at(b + k, C(('hc', nm), lambda: bell(nf(nm), 1.6, 0.5, 1.4)), 0.16, -0.3 + (k % 4) * 0.2)
        for q in (0, 4): s.at(b + q, C('hk', lambda: kick(0.35, 90, 40, 0.3, 0.1)), 0.2)
    return reverb(s.out().mean(axis=0), 2.4, 0.3) * 2.4


# ---------------- triumph: the chant (brass + accordion fanfare in G) ----------------
def triumph(dur):
    s = Seq(132, dur)
    fan = [(0, ['G3', 'B3', 'D4', 'G4'], 0.5), (0.75, ['G3', 'B3', 'D4', 'G4'], 0.25), (1, ['C4', 'E4', 'G4', 'C5'], 1),
           (2, ['D4', 'F#4', 'A4', 'D5'], 1), (3, ['G4', 'B4', 'D5', 'G5'], 2.5)]
    for b in s.loops(8):
        for bt, ch, ln in fan:
            s.at(b + bt, C(('tf', bt), lambda: sum(brass(nf(n), ln * s.spb, 1.0, 1.4) for n in ch) / 3), 0.7)
            s.at(b + bt, C(('ta', bt), lambda: sum(accordion(nf(n) * 2, ln * s.spb, 0.9) for n in ch[1:]) / 2), 0.3, 0.2)
        s.at(b, C('tcr', lambda: crash(0.6, 2.4)), 0.25)
        s.at(b, C('tti', lambda: timpani(nf('G2') * 2, 1.0, 1.4)), 0.6)
        for q in range(8):
            s.at(b + q, C('tk', lambda: kick(0.7, 130, 48, 0.3, 0.3)), 0.35)
            s.at(b + q + 0.5, C('tcl', lambda: clap(0.7)), 0.22)
    return reverb(s.out().mean(axis=0), 1.4, 0.22) * 1.2


# ---------------- end: a small accordion waltz button ----------------
def end(dur):
    s = Seq(150, dur)
    mel = [(0, 'D5', 1), (1, 'G5', 1), (2, 'B5', 1), (3, 'A5', 2), (5, 'F#5', 1), (6, 'G5', 1), (7, 'E5', 1), (8, 'C5', 1),
           (9, 'D5', 2), (11, 'B4', 1)]
    prog = ['G2', 'G2', 'C3', 'D3']
    hitb = max(0.0, dur - 0.9) / s.spb
    for b in s.loops(12):
        for bt, nm, ln in mel:
            if b + bt < hitb - 0.4: s.at(b + bt, C(('em', nm, ln), lambda: accordion(nf(nm), ln * s.spb * 0.9, 0.9)), 0.4, -0.1)
        for m in range(4):
            bb = b + m * 3
            if bb < hitb - 0.4:
                s.at(bb, C(('eb', m), lambda: brass(nf(prog[m]), 0.3, 0.9, 0.5)), 0.45)
                for k in (1, 2): s.at(bb + k, C(('ec', m), lambda: pizz(nf(prog[m]) * 4, 0.16, 0.8, 2)), 0.25, 0.2)
    s.at(hitb, C('ehit', lambda: sum(accordion(nf(n), 1.0, 1.0) for n in ['G4', 'B4', 'D5', 'G5']) / 2), 0.7)
    s.at(hitb, C('ehitg', lambda: bell(nf('G6'), 1.6, 0.8, 1.4)), 0.3)
    return reverb(s.out().mean(axis=0), 1.3, 0.2) * 1.4


SECTIONS = {'polka': polka, 'oops': oops, 'giant': giant, 'danger': danger, 'hush': hush, 'triumph': triumph, 'end': end}
