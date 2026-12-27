"""Music for 'the Tooth Fairy brings superpowers' (Blossom Lane). All melodies original.
A spring palette: pizzicato + glockenspiel for the superpowered street, a wobbly tuba-and-marimba shuffle for
Huss's useless power, a music box for the Tooth Fairy's visit, a minor brass ostinato for the meteor, a rising
march for the hand-holding plan, a short fanfare for the chant and a small marimba button for the ending.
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


def up(n, k=1):
    return n[:-1] + str(int(n[-1]) + k)


def pizz(f, dur=0.25, vel=1.0, seed=0):
    return pluck(f, dur, vel, 0.985, 0.55, seed) * 0.9


# ---------------- bright: the superpowered street (F major, pizzicato + glock) ----------------
BRPROG = [('F2', ['F4', 'A4', 'C5']), ('D2', ['D4', 'F4', 'A4']), ('A#1', ['D4', 'F4', 'A#4']), ('C2', ['E4', 'G4', 'C5'])]
BRMEL = [(0, 'C6', .5), (.5, 'A5', .5), (1, 'F5', .5), (1.5, 'A5', .5), (2, 'C6', 1), (3, 'D6', 1),
         (4, 'A5', .5), (4.5, 'F5', .5), (5, 'D5', .5), (5.5, 'F5', .5), (6, 'A5', 1.5), (7.5, 'G5', .5),
         (8, 'F5', .5), (8.5, 'A#5', .5), (9, 'D6', 1), (10, 'C6', .5), (10.5, 'A#5', .5), (11, 'A5', 1),
         (12, 'G5', .5), (12.5, 'A5', .5), (13, 'C6', .5), (13.5, 'E6', .5), (14, 'F6', 1.5), (15.5, 'C6', .5)]


def bright(dur):
    s = Seq(124, dur)
    for b in s.loops(16):
        for i, (root, ch) in enumerate(BRPROG):
            bb = b + i * 4
            for st in (0, 1, 1.5, 2, 3, 3.5):
                for k, nn in enumerate(ch): s.at(bb + st, C(('bpz', nn, st), lambda: pizz(nf(nn), 0.22, 0.8 if st % 1 else 1.0, k + 2)), 0.22, -0.3 + k * 0.3)
            s.at(bb, C(('bbs', root), lambda: marimba(nf(root) * 2, 0.6, 1.0)), 0.55)
            s.at(bb + 2, C(('bbs5', root), lambda: marimba(nf(root) * 3, 0.5, 0.8)), 0.4)
            for q in range(4):
                if q in (0, 2): s.at(bb + q, C('bk', lambda: kick(0.6, 120, 50, 0.3, 0.3)), 0.35)
                if q in (1, 3): s.at(bb + q, C('bcl', lambda: clap(0.6)), 0.24, 0.12)
                for e in (0, 0.5): s.at(bb + q + e, C(('bsh', e), lambda: shaker(0.7 if e else 0.45)), 0.2, -0.35)
        for bt, nm, ln in BRMEL:
            s.at(b + bt, C(('bgl', nm), lambda: bell(nf(nm), 0.9, 0.8, 1.2)), 0.2, 0.15)
            s.at(b + bt, C(('bfl', nm, ln), lambda: flute(nf(nm) / 2, max(0.2, ln * s.spb * 0.85), 0.7)), 0.16, -0.1)
    return reverb(s.out().mean(axis=0), 1.1, 0.16) * 1.2


# ---------------- oops: a useless power (D minor tuba + marimba shuffle) ----------------
def oops(dur):
    s = Seq(104, dur)
    bass = [('D2', 'A1'), ('A1', 'E2'), ('D2', 'A1'), ('A1', 'C#2')]
    chords = [['D4', 'F4', 'A4'], ['C#4', 'E4', 'G4', 'A4'], ['D4', 'F4', 'A4'], ['C#4', 'E4', 'G4', 'A4']]
    mel = [(0, 'A5', .5), (.5, 'F5', .5), (1, 'D5', .75), (2, 'E5', .5), (2.5, 'F5', .5), (3, 'E5', .5), (3.5, 'C#5', .5),
           (4, 'D5', .5), (4.5, 'E5', .5), (5, 'F5', .5), (5.5, 'G5', .5), (6, 'A5', .5), (6.5, 'G#5', .5), (7, 'A5', 1),
           (8, 'D6', .5), (8.5, 'A5', .5), (9, 'F5', .5), (9.5, 'D5', .5), (10, 'E5', 1), (11, 'C#5', 1),
           (12, 'D5', .5), (12.5, 'F5', .5), (13, 'E5', .5), (13.5, 'C#5', .5), (14, 'D5', 1.5)]
    for b in s.loops(16):
        for i in range(4):
            bb = b + i * 4; r1, r2 = bass[i]
            s.at(bb, C(('ot', r1), lambda: brass(nf(r1), 0.32, 1.0, 0.55)), 0.75)
            s.at(bb + 2, C(('ot', r2), lambda: brass(nf(r2), 0.32, 1.0, 0.55)), 0.65)
            for st in (1, 3):
                s.at(bb + st, C(('oc', i % 2), lambda: oompah([nf(n) for n in chords[i % 2]], 0.16, 0.9)), 0.32)
            for q in range(4):
                s.at(bb + q, C('ok', lambda: kick(0.5, 110, 50, 0.25, 0.2)), 0.25 if q % 2 == 0 else 0)
                s.at(bb + q + 0.5, C('oh', lambda: hat(0.6)), 0.14, 0.3)
        for bt, nm, ln in mel:
            s.at(b + bt, C(('om', nm), lambda: marimba(nf(nm), 0.35, 0.9)), 0.42, -0.15)
    return reverb(s.out().mean(axis=0), 0.9, 0.14) * 1.35


# ---------------- dream: the Tooth Fairy's visit (music box in E-flat) ----------------
def dream(dur):
    s = Seq(84, dur)
    arp = ['D#5', 'G5', 'A#5', 'D#6', 'A#5', 'G5', 'C6', 'G5', 'D#5', 'G#5', 'C6', 'D#6', 'D6', 'A#5', 'F5', 'A#5']
    n = int(dur * SR) + SR; t = np.arange(n) / SR
    padx = pad([nf('D#3'), nf('G3'), nf('A#3')], dur + 0.5, 0.5, 1400, 0.6, 0.8)
    s.buf[:, :len(padx)] += np.stack([padx, padx])[:, :s.buf.shape[1]] * 0.35
    for b in s.loops(8):
        for k, nm in enumerate(arp):
            s.at(b + k * 0.5, C(('dm', nm), lambda: bell(nf(nm), 1.4, 0.7, 1.6)), 0.3, -0.4 + (k % 4) * 0.25)
    return reverb(s.out().mean(axis=0), 2.2, 0.32) * 1.7


# ---------------- danger: the meteor (C minor ostinato + brass stabs + timpani) ----------------
def danger(dur):
    s = Seq(140, dur)
    prog = [('C2', ['C4', 'D#4', 'G4']), ('G#1', ['C4', 'D#4', 'G#4']), ('A#1', ['D4', 'F4', 'A#4']), ('G1', ['D4', 'G4', 'B4'])]
    ost = ['C5', 'G4', 'D#5', 'G4', 'D5', 'G4', 'D#5', 'G4']
    for b in s.loops(16):
        for i, (root, ch) in enumerate(prog):
            bb = b + i * 4
            s.at(bb, C(('dst', root), lambda: sum(brass(nf(n), 0.5, 1.0, 1.3) for n in ch) / 3), 0.55)
            s.at(bb + 1.5, C(('dst2', root), lambda: sum(brass(nf(n), 0.3, 0.8, 1.3) for n in ch) / 3), 0.4)
            s.at(bb, C(('dti', root), lambda: timpani(nf(root) * 2, 1.0, 1.0)), 0.6)
            s.at(bb + 2, C(('dti2', root), lambda: timpani(nf(root) * 2, 0.7, 0.6)), 0.35)
            for k in range(8):
                nm = ost[k] if i != 3 else ['B4', 'G4', 'D5', 'G4', 'D5', 'G4', 'F5', 'G4'][k]
                s.at(bb + k * 0.5, C(('dos', nm), lambda: pizz(nf(nm), 0.18, 0.9, 3)), 0.3, 0.2)
            for q in range(4):
                s.at(bb + q, C('dk', lambda: kick(0.8, 140, 45, 0.35, 0.4)), 0.45)
                s.at(bb + q + 0.5, C('dh', lambda: hat(0.7)), 0.16, -0.3)
            if i == 0: s.at(bb, C('dcr', lambda: crash(0.5, 2.0)), 0.18)
    return reverb(s.out().mean(axis=0), 1.3, 0.2) * 1.25


# ---------------- hero: the hand-holding plan (rising march in F) ----------------
def hero(dur):
    s = Seq(112, dur)
    prog = [('F2', ['F3', 'A3', 'C4', 'F4']), ('D2', ['F3', 'A3', 'D4', 'F4']), ('A#1', ['F3', 'A#3', 'D4', 'F4']), ('C2', ['G3', 'C4', 'E4', 'G4'])]
    nb = int(dur / s.spb) + 1
    for b in s.loops(16):
        for i, (root, ch) in enumerate(prog):
            bb = b + i * 4; lift = min(1.0, 0.45 + bb / max(nb, 1) * 0.7)
            s.at(bb, C(('hb', root), lambda: sum(brass(nf(n), 3.4 * s.spb, 1.0, 1.1) for n in ch) / 3), 0.6 * lift)
            s.at(bb, C(('ht', root), lambda: timpani(nf(root) * 2, 1.0, 1.2)), 0.55 * lift)
            for q in range(4):
                s.at(bb + q, C('hsn', lambda: snare(0.6, 200, 0.16)), 0.16 * lift, 0.2)
                s.at(bb + q + 0.5, C('hsn2', lambda: snare(0.4, 200, 0.12)), 0.1 * lift, 0.2)
            for k, nn in enumerate(ch): s.at(bb + 2 + k * 0.25, C(('hg', nn), lambda: bell(nf(up(nn, 2)), 1.0, 0.6, 1.3)), 0.14, -0.3 + k * 0.2)
    # snare roll into the teleport
    roll0 = max(0.0, dur - 1.6) / s.spb
    for k in range(int(1.6 / s.spb * 4)):
        s.at(roll0 + k * 0.25, C('hroll', lambda: snare(0.5, 210, 0.1)), 0.12 + 0.25 * k / max(1, int(1.6 / s.spb * 4)), 0.1)
    return reverb(s.out().mean(axis=0), 1.5, 0.24) * 1.25


# ---------------- triumph: the chant (short brass fanfare) ----------------
def triumph(dur):
    s = Seq(120, dur)
    fan = [(0, ['F3', 'A3', 'C4', 'F4'], 0.5), (0.75, ['F3', 'A3', 'C4', 'F4'], 0.25), (1, ['A#3', 'D4', 'F4', 'A#4'], 1),
           (2, ['C4', 'E4', 'G4', 'C5'], 1), (3, ['F4', 'A4', 'C5', 'F5'], 2.5)]
    for b in s.loops(8):
        for bt, ch, ln in fan:
            s.at(b + bt, C(('tf', bt), lambda: sum(brass(nf(n), ln * s.spb, 1.0, 1.4) for n in ch) / 3), 0.75)
        s.at(b, C('tcr', lambda: crash(0.6, 2.4)), 0.25)
        s.at(b, C('tti', lambda: timpani(nf('F2') * 2, 1.0, 1.4)), 0.6)
        for q in range(8):
            s.at(b + q, C('tk', lambda: kick(0.7, 130, 48, 0.3, 0.3)), 0.35)
            s.at(b + q + 0.5, C('tcl', lambda: clap(0.7)), 0.22)
    return reverb(s.out().mean(axis=0), 1.4, 0.22) * 1.2


# ---------------- end: a small marimba button ----------------
def end(dur):
    s = Seq(100, dur)
    mel = [(0, 'F5'), (.5, 'A5'), (1, 'C6'), (1.5, 'A5'), (2, 'A#5'), (2.5, 'G5'), (3, 'E5'), (3.5, 'G5'),
           (4, 'F5'), (4.5, 'A5'), (5, 'C6'), (5.5, 'F6'), (6, 'E6'), (6.5, 'C6'), (7, 'A#5'), (7.5, 'G5')]
    hitb = max(0.0, dur - 0.9) / s.spb
    for b in s.loops(8):
        for bt, nm in mel:
            if b + bt < hitb - 0.25: s.at(b + bt, C(('em', nm), lambda: marimba(nf(nm), 0.35, 0.85)), 0.4, -0.1)
        for q in range(0, 8, 2):
            if b + q < hitb - 0.25:
                s.at(b + q, C('eb', lambda: pizz(nf('F2'), 0.3, 1.0, 1)), 0.5)
                s.at(b + q + 1, C('eb2', lambda: pizz(nf('C3'), 0.3, 0.9, 1)), 0.4)
    s.at(hitb, C('ehit', lambda: sum(marimba(nf(n), 1.2, 1.0) for n in ['F4', 'A4', 'C5', 'F5']) / 2), 0.8)
    s.at(hitb, C('ehitg', lambda: bell(nf('F6'), 1.6, 0.8, 1.4)), 0.3)
    return reverb(s.out().mean(axis=0), 1.3, 0.2) * 1.4


SECTIONS = {'bright': bright, 'oops': oops, 'dream': dream, 'danger': danger, 'hero': hero, 'triumph': triumph, 'end': end}
