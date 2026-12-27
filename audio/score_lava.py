"""Music for 'the floor turns into lava every day at three' (Jumpton, a volcano island). All melodies original.
An island palette: a bouncy steel-drum calypso for the town, a tiny marimba-and-tuba shuffle for Huss (the worst
jumper), a quick training groove with brass stabs, a ticking clock ostinato for the bus and the three o'clock
lava (named 'tension' so the background-bed version keeps it), a held pad for the eyes-closed moment, a carnival
fanfare for the orange-jelly reveal and the chant, a dark night pad for the volcano climb, and a cliffhanger sting.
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


def conga(f=210, vel=1.0):
    return tom(f, vel, 0.22) * 0.8


# ---------------- island: Jumpton (F major calypso, steel drums) ----------------
ISPROG = [('F2', ['A3', 'C4', 'F4']), ('C2', ['G3', 'C4', 'E4']), ('Bb1', ['Bb3', 'D4', 'F4']), ('C2', ['G3', 'C4', 'E4']),
          ('F2', ['A3', 'C4', 'F4']), ('D2', ['A3', 'D4', 'F4']), ('G1', ['Bb3', 'D4', 'G4']), ('C2', ['Bb3', 'C4', 'E4'])]
ISMEL = [(0, 'C5', .5), (.5, 'F5', .5), (1, 'A5', .75), (1.75, 'G5', .25), (2, 'F5', .5), (2.5, 'A5', .5), (3, 'C6', 1),
         (4, 'G5', .5), (4.5, 'E5', .5), (5, 'C5', .5), (5.5, 'E5', .5), (6, 'G5', 1.5), (7.5, 'E5', .5),
         (8, 'D5', .5), (8.5, 'F5', .5), (9, 'Bb5', .75), (9.75, 'A5', .25), (10, 'F5', .5), (10.5, 'D5', .5), (11, 'F5', 1),
         (12, 'E5', .5), (12.5, 'G5', .5), (13, 'C6', .5), (13.5, 'Bb5', .5), (14, 'G5', 1.5), (15.5, 'E5', .5),
         (16, 'F5', .5), (16.5, 'A5', .5), (17, 'C6', .75), (17.75, 'A5', .25), (18, 'F5', .5), (18.5, 'C5', .5), (19, 'F5', 1),
         (20, 'A5', .5), (20.5, 'F5', .5), (21, 'D5', .5), (21.5, 'F5', .5), (22, 'A5', 1.5), (23.5, 'D6', .5),
         (24, 'D6', .5), (24.5, 'Bb5', .5), (25, 'G5', .75), (25.75, 'A5', .25), (26, 'Bb5', .5), (26.5, 'G5', .5), (27, 'D5', 1),
         (28, 'C5', .5), (28.5, 'E5', .5), (29, 'G5', .5), (29.5, 'Bb5', .5), (30, 'C6', 1.5), (31.5, 'C5', .5)]


def island(dur):
    s = Seq(116, dur)
    for b in s.loops(32):
        for i, (root, ch) in enumerate(ISPROG):
            bb = b + i * 4
            for bt, oc in ((0, 1), (1.5, 2), (2, 1), (3.5, 2)):
                s.at(bb + bt, C(('ib', root, oc), lambda: brass(nf(root) * oc, 0.28, 0.9, 0.5)), 0.5)
            for st in (0.5, 1.5, 2.5, 3.5):
                s.at(bb + st, C(('ic', i), lambda: sum(marimba(nf(n), 0.22, 0.8) for n in ch) / 2), 0.32, 0.2)
            for q in range(4):
                s.at(bb + q, C('ik', lambda: kick(0.55, 115, 48, 0.28, 0.25)), 0.28 if q % 2 == 0 else 0.12)
                s.at(bb + q + 0.5, C('ish', lambda: shaker(0.6)), 0.14, -0.3)
                s.at(bb + q + 0.25, C('ish2', lambda: shaker(0.35)), 0.08, -0.3)
            for bt, f in ((0.75, 260), (1.5, 210), (2.75, 260), (3.25, 210), (3.5, 180)):
                s.at(bb + bt, C(('icg', f), lambda: conga(f, 0.8)), 0.25, 0.35)
        for bt, nm, ln in ISMEL:
            s.at(b + bt, C(('im', nm), lambda: steeldrum(nf(nm), 0.7, 1.0)), 0.5, -0.12)
            if ln >= 1: s.at(b + bt + 0.25, C(('im', nm), lambda: steeldrum(nf(nm), 0.7, 1.0)), 0.22, -0.12)
    return reverb(s.out().mean(axis=0), 1.0, 0.16) * 1.3


# ---------------- oops: Huss, the worst jumper (D minor, tuba + muted marimba) ----------------
def oops(dur):
    s = Seq(104, dur)
    bass = [('D2', 'A1'), ('A1', 'E2'), ('D2', 'A1'), ('G1', 'A1')]
    chords = [['D4', 'F4', 'A4'], ['C#4', 'E4', 'A4'], ['D4', 'F4', 'A4'], ['Bb3', 'D4', 'G4']]
    mel = [(0, 'A5', .5), (.5, 'F5', .5), (1, 'D5', 1), (2, 'E5', .5), (2.5, 'F5', .5), (3, 'E5', .5), (3.5, 'C#5', .5),
           (4, 'D5', .5), (4.5, 'E5', .5), (5, 'F5', .5), (5.5, 'G5', .5), (6, 'A5', .5), (6.5, 'G#5', .5), (7, 'A5', 1),
           (8, 'D6', .5), (8.5, 'A5', .5), (9, 'F5', .5), (9.5, 'D5', .5), (10, 'E5', 1), (11, 'C#5', 1),
           (12, 'D5', .5), (12.5, 'F5', .5), (13, 'E5', .5), (13.5, 'C#5', .5), (14, 'D5', 1.5)]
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


# ---------------- montage: training (G major, driving groove, brass stabs, steel lead) ----------------
def montage(dur):
    s = Seq(132, dur)
    prog = [('G1', ['G3', 'B3', 'D4']), ('E2', ['G3', 'B3', 'E4']), ('C2', ['G3', 'C4', 'E4']), ('D2', ['F#3', 'A3', 'D4'])]
    lead = [(0, 'D5'), (0.5, 'G5'), (1, 'B5'), (1.5, 'D6'), (2.5, 'B5'), (3, 'A5'), (4, 'E5'), (4.5, 'G5'), (5, 'B5'), (5.5, 'E6'), (6.5, 'D6'), (7, 'B5'),
            (8, 'C6'), (8.5, 'B5'), (9, 'A5'), (9.5, 'G5'), (10, 'E5'), (11, 'G5'), (12, 'A5'), (12.5, 'B5'), (13, 'C6'), (13.5, 'D6'), (14, 'F#6'), (15, 'D6')]
    for b in s.loops(16):
        for i, (root, ch) in enumerate(prog):
            bb = b + i * 4
            for q in range(8): s.at(bb + q * 0.5, C(('mb', root, q % 2), lambda: brass(nf(root) * (2 if q % 2 else 1), 0.2, 0.9, 0.6)), 0.42)
            for st in (0, 1.5, 3): s.at(bb + st, C(('ms', i), lambda: sum(brass(nf(n) * 2, 0.16, 1.0, 1.4) for n in ch) / 3), 0.4, 0.1)
            for q in range(4):
                s.at(bb + q, C('mk', lambda: kick(0.8, 130, 46, 0.3, 0.35)), 0.38)
                if q % 2: s.at(bb + q, C('msn', lambda: snare(0.8)), 0.3, 0.1)
                s.at(bb + q + 0.5, C('mh', lambda: hat(0.6)), 0.14, -0.3)
        for bt, nm in lead: s.at(b + bt, C(('ml', nm), lambda: steeldrum(nf(nm), 0.5, 1.0)), 0.42, -0.15)
    return reverb(s.out().mean(axis=0), 0.9, 0.14) * 1.2


# ---------------- tension: the bus at 2:58 and the three o'clock lava (A minor tick-tock ostinato) ----------------
def tension(dur):
    s = Seq(120, dur)
    prog = [('A1', ['A3', 'C4', 'E4']), ('F1', ['A3', 'C4', 'F4']), ('D2', ['A3', 'D4', 'F4']), ('E1', ['G#3', 'B3', 'E4'])]
    for b in s.loops(16):
        k = min(1.0, b / 32.0)
        for i, (root, ch) in enumerate(prog):
            bb = b + i * 4
            s.at(bb, C(('tst', root), lambda: sum(brass(nf(n), 1.6, 1.0, 0.9) for n in ch) / 3), 0.35 + 0.15 * k)
            s.at(bb, C(('tti', root), lambda: timpani(nf(root) * 2, 1.0, 1.2)), 0.45)
            for q in range(8):
                nm = ['A4', 'E5', 'C5', 'E5', 'B4', 'E5', 'C5', 'E5'][q] if i != 3 else ['G#4', 'E5', 'B4', 'E5', 'G#4', 'E5', 'D5', 'E5'][q]
                s.at(bb + q * 0.5, C(('tos', nm), lambda: pizz(nf(nm), 0.16, 0.9, 3)), 0.28, 0.2)
            for q in range(4):
                s.at(bb + q, C('ttk', lambda: hat(0.9)), 0.22, -0.35)            # tick
                s.at(bb + q + 0.5, C('tto', lambda: hat(0.5)), 0.12, 0.35)       # tock
                s.at(bb + q, C('tk', lambda: kick(0.6, 120, 45, 0.3, 0.3)), 0.3 if q % 2 == 0 else 0.0)
    return reverb(s.out().mean(axis=0), 1.2, 0.2) * 1.25


# ---------------- hush: eyes closed (held high pad + slow heartbeat) ----------------
def hush(dur):
    s = Seq(70, dur)
    p1 = pad([nf('E4'), nf('A4'), nf('B4')], dur + 0.6, 0.6, 2000, 0.8, 1.0)
    s.buf[:, :len(p1)] += np.stack([p1, p1])[:, :s.buf.shape[1]] * 0.25
    for b in s.loops(2):
        s.at(b, C('hk1', lambda: kick(0.5, 70, 38, 0.4, 0.05)), 0.4)
        s.at(b + 0.4, C('hk2', lambda: kick(0.35, 70, 38, 0.35, 0.05)), 0.25)
    for b in s.loops(4): s.at(b + 2, C('hb', lambda: bell(nf('B5'), 2.0, 0.5, 1.2)), 0.1, 0.2)
    return reverb(s.out().mean(axis=0), 2.4, 0.3) * 2.2


# ---------------- jelly: the reveal and the chant (carnival fanfare in F, steel drums, crash) ----------------
def jelly(dur):
    s = Seq(126, dur)
    fan = [(0, ['F3', 'A3', 'C4', 'F4'], 0.5), (0.75, ['F3', 'A3', 'C4', 'F4'], 0.25), (1, ['Bb3', 'D4', 'F4', 'Bb4'], 1),
           (2, ['C4', 'E4', 'G4', 'C5'], 1), (3, ['F4', 'A4', 'C5', 'F5'], 1)]
    mel = [(4, 'C6'), (4.5, 'A5'), (5, 'F5'), (5.5, 'A5'), (6, 'C6'), (6.5, 'D6'), (7, 'C6'), (7.5, 'A5')]
    for b in s.loops(8):
        for bt, ch, ln in fan:
            s.at(b + bt, C(('jf', bt), lambda: sum(brass(nf(n), ln * s.spb, 1.0, 1.4) for n in ch) / 3), 0.62)
        for bt, nm in mel: s.at(b + bt, C(('jm', nm), lambda: steeldrum(nf(nm), 0.6, 1.0)), 0.5, -0.15)
        s.at(b, C('jcr', lambda: crash(0.6, 2.4)), 0.22)
        s.at(b, C('jti', lambda: timpani(nf('F2') * 2, 1.0, 1.4)), 0.5)
        for q in range(8):
            s.at(b + q, C('jk', lambda: kick(0.75, 130, 48, 0.3, 0.3)), 0.36)
            s.at(b + q + 0.5, C('jcl', lambda: clap(0.7)), 0.2)
            s.at(b + q + 0.5, C('jsh', lambda: shaker(0.7)), 0.14, -0.3)
            s.at(b + q + 0.75, C(('jcg', q % 2), lambda: conga(240 if q % 2 else 200, 0.8)), 0.22, 0.3)
    return reverb(s.out().mean(axis=0), 1.3, 0.2) * 1.2


# ---------------- night: the volcano climb (D minor pad, slow bells, low pulse) ----------------
def night(dur):
    s = Seq(76, dur)
    p1 = pad([nf('D2'), nf('A2'), nf('F3'), nf('C4')], dur + 0.6, 0.8, 900, 1.0, 1.0)
    s.buf[:, :len(p1)] += np.stack([p1, p1])[:, :s.buf.shape[1]] * 0.42
    motif = [(0, 'A5'), (1.5, 'F5'), (3, 'E5'), (4, 'D5'), (6, 'C#5')]
    for b in s.loops(8):
        for bt, nm in motif: s.at(b + bt, C(('nb', nm), lambda: bell(nf(nm), 2.2, 0.6, 1.0)), 0.18, -0.2 + 0.1 * (bt % 3))
        for q in range(0, 8, 2): s.at(b + q, C('npk', lambda: kick(0.5, 80, 38, 0.45, 0.05)), 0.32)
        s.at(b, C('nti', lambda: timpani(nf('D2') * 2, 0.7, 1.6)), 0.3)
    return reverb(s.out().mean(axis=0), 2.4, 0.3) * 1.5


# ---------------- end: cliffhanger sting (low brass hit, timpani roll, held chord) ----------------
def end(dur):
    s = Seq(90, dur)
    s.at(0, C('eh', lambda: sum(brass(nf(n), 2.4, 1.0, 1.3) for n in ['D2', 'A2', 'D3', 'F3']) / 3), 0.9)
    s.at(0, C('et', lambda: timpani(nf('D2') * 2, 1.0, 2.0)), 0.8)
    s.at(0, C('ec', lambda: crash(0.8, 3.0)), 0.3)
    for k in range(10): s.at(1.0 + k * 0.12, C('er', lambda: timpani(nf('D2') * 2, 0.5, 0.4)), 0.15 + k * 0.03)
    s.at(2.4, C('eh2', lambda: sum(brass(nf(n), 2.0, 1.0, 1.1) for n in ['C#2', 'G#2', 'C#3', 'E3']) / 3), 0.8)
    s.at(2.4, C('eb', lambda: bell(nf('G#5'), 3.0, 0.8, 1.2)), 0.3)
    return reverb(s.out().mean(axis=0), 2.0, 0.28) * 1.4


SECTIONS = {'island': island, 'oops': oops, 'montage': montage, 'tension': tension, 'hush': hush, 'jelly': jelly, 'night': night, 'end': end}
