"""Music for 'everyone gets their own cloud' (Sunny Hills, Part 1). All melodies original.
A seaside palette: ukulele + mandolin-ish plucks + whistle for the sunny town, a rainy music box for Huss's cloud,
a dry desert ostinato for the heat wave, a proud-but-silly brass fanfare for the coolest kid in town,
tiptoe pizzicato for the bully's plea, a lullaby for love at first lightning, a glockenspiel romp for the babies,
and an unresolved low swell for the cliffhanger (no big puff).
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


def uke(freqs, dur=0.5, vel=1.0, seed=0):
    n = int(dur * SR) + int(0.05 * SR); y = np.zeros(n)
    for i, f in enumerate(freqs):
        p = pluck(f, dur, vel, 0.993, 0.7, seed + i); o = int(i * 0.012 * SR); y[o:o + len(p)] += p[:n - o]
    return y / len(freqs) * 1.6


def mando(f, dur=0.3, vel=1.0, seed=0):
    """tremolo-ish double pluck"""
    a = pluck(f, dur, vel, 0.99, 0.8, seed); b = pluck(f * 1.003, dur, vel * 0.8, 0.99, 0.8, seed + 7)
    n = max(len(a), len(b) + int(0.045 * SR)); y = np.zeros(n); y[:len(a)] += a; o = int(0.045 * SR); y[o:o + len(b)] += b
    return y * 0.8


# I - vi - IV - V in G, with a sunny whistle tune
SUNPROG = [('G2', ['G4', 'B4', 'D5']), ('E2', ['E4', 'G4', 'B4']), ('C2', ['C4', 'E4', 'G4']), ('D2', ['D4', 'F#4', 'A4'])]
SUNMEL = [(0, 'D6', .5), (.5, 'B5', .5), (1, 'G5', 1), (2, 'A5', .5), (2.5, 'B5', .5), (3, 'D6', 1),
          (4, 'E6', .5), (4.5, 'D6', .5), (5, 'B5', 1), (6, 'G5', 1.5), (7.5, 'B5', .5),
          (8, 'C6', .5), (8.5, 'E6', .5), (9, 'G6', 1), (10, 'E6', .5), (10.5, 'C6', .5), (11, 'A5', 1),
          (12, 'D6', .5), (12.5, 'F#6', .5), (13, 'A6', .5), (13.5, 'F#6', .5), (14, 'D6', 1.5), (15.5, 'A5', .5)]


def sunny(dur):
    s = Seq(118, dur)
    for b in s.loops(16):
        for i, (root, ch) in enumerate(SUNPROG):
            bb = b + i * 4
            for st, v in ((0, 1.0), (1, 0.55), (1.5, 0.7), (2.5, 0.6), (3, 0.8), (3.5, 0.5)):
                s.at(bb + st, C(('suk', i, v), lambda: uke([nf(n) for n in ch], 0.4, v, i * 3)), 0.5, 0.2)
            s.at(bb, C(('sb', root), lambda: pluck(nf(root), 0.8, 1.0, 0.995, 0.35, 2)), 0.75)
            s.at(bb + 2, C(('sb2', root), lambda: pluck(nf(root) * 1.5, 0.8, 0.8, 0.995, 0.35, 4)), 0.55)
            for q in range(4):
                if q in (0, 2): s.at(bb + q, C('skick', lambda: kick(0.7, 120, 50, 0.3, 0.3)), 0.4)
                if q in (1, 3): s.at(bb + q, C('sclap', lambda: clap(0.7)), 0.3, 0.15)
                for e in (0, 0.5): s.at(bb + q + e, C(('ssh', e), lambda: shaker(0.7 if e else 0.45)), 0.24, -0.35)
        for bt, nm, ln in SUNMEL:
            s.at(b + bt, C(('smd', nm, ln), lambda: mando(nf(nm), max(0.22, ln * s.spb * 0.9), 0.9, 5)), 0.42, -0.1)
            if bt % 2 == 0: s.at(b + bt, C(('swh', nm), lambda: whistle(nf(nm), max(0.2, ln * s.spb * 0.85), 0.5, 5.0, 0.03)), 0.12, 0.1)
    return reverb(s.out().mean(axis=0), 1.1, 0.16) * 1.15


RAINBOX = [(0, 'E6', 1), (1, 'C6', 1), (2, 'A5', 1), (3, 'B5', 2), (5, 'G5', 1), (6, 'A5', 1), (7, 'E5', 2),
           (9, 'F5', 1), (10, 'A5', 1), (11, 'C6', 1), (12, 'B5', 1.5), (13.5, 'A5', .5), (14, 'G#5', 2)]


def sad(dur):
    """a rainy music box with soft drops"""
    s = Seq(80, dur)
    for b in s.loops(16):
        for bt, nm, ln in RAINBOX:
            f = nf(nm) * (1 + 0.003 * np.sin(bt * 1.3))
            s.at(b + bt, C(('rbx', nm), lambda: bell(f, 1.8, 0.7, 1.5)), 0.4, 0.2)
        for i, ch in enumerate([['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['E3', 'G#3', 'B3']]):
            s.at(b + i * 4, C(('rsp', i), lambda: pad([nf(n) for n in ch], 4 * s.spb + 0.6, 0.7, 900)), 0.22)
        for k in range(8):
            s.at(b + k * 2 + 1.5, C(('drop', k % 3), lambda: pluck(nf(['E7', 'B6', 'G6'][k % 3]), 0.18, 0.6, 0.97, 0.9, k)), 0.1, -0.4 + (k % 3) * 0.4)
    return reverb(s.out().mean(axis=0), 2.0, 0.35) * 1.6


def heat(dur):
    """the heat wave: a dry Phrygian ostinato over a drone, hand drums, a rising heat shimmer"""
    s = Seq(104, dur)
    n = int(dur * SR) + SR; t = np.arange(n) / SR
    drone = lp(saw(nf('D2'), t) + saw(nf('A2'), t, 0.003), 400) * 0.09 * np.clip(t / 0.8, 0, 1)
    shimmer = np.sin(2 * np.pi * (nf('A5') + 40 * t / max(dur, 1)) * t) * 0.025 * np.clip(t / dur, 0, 1)
    s.buf += np.stack([drone + shimmer, drone - shimmer])[:, :s.buf.shape[1]]
    ost = ['D4', 'D#4', 'F#4', 'G4', 'A4', 'G4', 'F#4', 'D#4']
    for b in s.loops(8):
        for k in range(16):
            nm = ost[k % 8]; s.at(b + k * 0.5, C(('ho', nm), lambda: pluck(nf(nm), 0.3, 0.9, 0.985, 0.75, 4)), 0.42, -0.25 if k % 2 else 0.25)
        for q in range(8):
            s.at(b + q, C('hdk', lambda: tom(110, 0.9, 0.3)), 0.5 if q % 2 == 0 else 0.3)
            s.at(b + q + 0.5, C('hdh', lambda: tom(220, 0.6, 0.18)), 0.28, 0.3)
            s.at(b + q + 0.75, C('hsh', lambda: shaker(0.5)), 0.2, -0.3)
    return reverb(s.out().mean(axis=0), 1.3, 0.2) * 1.4


def hero(dur):
    """the coolest kid in town: proud, silly brass + timpani + glockenspiel"""
    s = Seq(96, dur)
    chords = [('G2', ['G3', 'B3', 'D4', 'G4']), ('C2', ['G3', 'C4', 'E4', 'G4']), ('D2', ['F#3', 'A3', 'D4', 'F#4']), ('G2', ['G3', 'B3', 'D4', 'G4'])]
    for b in s.loops(16):
        for i, (root, ch) in enumerate(chords):
            bb = b + i * 4
            s.at(bb, C(('hb', root), lambda: sum(brass(nf(n), 3.3 * s.spb, 1.0, 1.1) for n in ch) / 3), 0.7)
            s.at(bb, C(('ht', root), lambda: timpani(nf(root) * 2, 1.0, 1.4)), 0.65)
            s.at(bb + 2.5, C(('ht2', root), lambda: timpani(nf(root) * 2, 0.7, 0.8)), 0.4)
            if i == 0: s.at(bb, C('hcr', lambda: crash(0.55, 2.4)), 0.22)
            for k, nn in enumerate(ch): s.at(bb + 1 + k * 0.25, C(('hg', nn), lambda: bell(nf(up(nn, 2)), 1.0, 0.6, 1.3)), 0.16, -0.3 + k * 0.2)
            for q in (1, 3): s.at(bb + q, C('hcl', lambda: clap(0.8)), 0.28)
    return reverb(s.out().mean(axis=0), 1.6, 0.26) * 1.2


def sneak(dur):
    """tiptoe pizzicato: the bully asks nicely"""
    s = Seq(112, dur)
    line = ['G3', 'B3', 'D4', 'B3', 'C4', 'A3', 'F#3', 'A3']
    for b in s.loops(8):
        for k in range(8):
            nm = line[k]; s.at(b + k, C(('sk', nm), lambda: pluck(nf(nm), 0.22, 1.0, 0.98, 0.5, 6)), 0.6, -0.2 if k % 2 else 0.2)
            s.at(b + k + 0.5, C(('sk2', nm), lambda: pluck(nf(up(nm)), 0.15, 0.6, 0.98, 0.6, 8)), 0.3, 0.3)
        s.at(b, C('sbs', lambda: bell(nf('D6'), 0.8, 0.5, 1.2)), 0.12)
        s.at(b + 4, C('sbs2', lambda: bell(nf('C6'), 0.8, 0.5, 1.2)), 0.12)
    return reverb(s.out().mean(axis=0), 1.0, 0.18) * 2.1


LULL = [(0, 'A5', 1), (1, 'C6', .5), (1.5, 'A5', .5), (2, 'G5', 2), (4, 'F5', 1), (5, 'A5', .5), (5.5, 'C6', .5), (6, 'D6', 2),
        (8, 'C6', 1), (9, 'A5', 1), (10, 'F5', 1.5), (11.5, 'G5', .5), (12, 'A5', 3)]


def night(dur):
    """love at first lightning: a slow lullaby with harp-ish arpeggios and a whistle"""
    s = Seq(72, dur)
    chords = [['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['A#2', 'D3', 'F3'], ['C3', 'E3', 'G3']]
    for b in s.loops(16):
        for i, ch in enumerate(chords):
            bb = b + i * 4
            s.at(bb, C(('np', i), lambda: pad([nf(n) for n in ch], 4 * s.spb + 0.8, 0.6, 1100)), 0.24)
            for k in range(8):
                nn = (ch + [up(ch[0])])[k % 4]; s.at(bb + k * 0.5, C(('na', nn), lambda: pluck(nf(up(nn)), 0.9, 0.7, 0.997, 0.4, 3)), 0.22, -0.3 + (k % 4) * 0.2)
        for bt, nm, ln in LULL:
            s.at(b + bt, C(('nw', nm, ln), lambda: whistle(nf(nm), ln * s.spb * 0.9, 0.7, 4.6, 0.04)), 0.2)
    return reverb(s.out().mean(axis=0), 2.2, 0.32) * 2.1


BABY = [(0, 'C6', .5), (.5, 'E6', .5), (1, 'G6', .5), (1.5, 'E6', .5), (2, 'C7', 1), (3, 'G6', 1),
        (4, 'A6', .5), (4.5, 'G6', .5), (5, 'F6', .5), (5.5, 'E6', .5), (6, 'D6', 2)]


def babies(dur):
    """a hundred baby clouds: glockenspiel romp, pizzicato bass, claps"""
    s = Seq(132, dur)
    roots = ['C2', 'A1', 'F1', 'G1']
    for b in s.loops(8):
        for i in range(2):
            r = roots[(b // 8 * 2 + i) % 4]; bb = b + i * 4
            for q in range(4):
                s.at(bb + q, C(('bbs', r, q), lambda: pluck(nf(r) * (2 if q % 2 else 1), 0.3, 1.0, 0.99, 0.5, 3)), 0.6)
                if q in (1, 3): s.at(bb + q, C('bcl', lambda: clap(0.8)), 0.3, 0.1)
                s.at(bb + q + 0.5, C('bsh', lambda: shaker(0.6)), 0.22, -0.3)
        for bt, nm, ln in BABY:
            s.at(b + bt, C(('bgl', nm), lambda: bell(nf(nm), 0.8, 0.8, 1.4)), 0.3, 0.1)
            s.at(b + bt, C(('bmr', nm), lambda: marimba(nf(nm) / 2, 0.3, 0.8)), 0.25, -0.2)
    return reverb(s.out().mean(axis=0), 1.0, 0.16) * 1.4


def end(dur):
    """the sun keeps growing: a low swell that never resolves, ticking clock, a final dun-dun"""
    s = Seq(90, dur)
    n = int(dur * SR) + SR; t = np.arange(n) / SR
    sw = np.clip(t / max(0.5, dur - 0.6), 0, 1)
    drone = sweep_filter(saw(nf('C2'), t) + saw(nf('F#2'), t, 0.004) + 0.6 * saw(nf('C3'), t, 0.002), 300, 1800, 'low') * 0.11 * sw
    s.buf += np.stack([drone, drone])[:, :s.buf.shape[1]]
    for b in range(0, int(dur / s.spb) + 1):
        s.at(b, C('etk', lambda: hat(0.7)), 0.22 + 0.2 * min(1.0, b * s.spb / max(dur, 1)), 0.3)
    hit = max(0.0, dur - 0.95) / s.spb
    s.at(hit, C('edd1', lambda: sum(brass(nf(n), 0.35, 1.0, 1.2) for n in ['C3', 'F#3', 'C4']) / 3), 0.9)
    s.at(hit, C('eti', lambda: timpani(nf('C2') * 2, 1.0, 1.0)), 0.8)
    return reverb(s.out().mean(axis=0), 1.6, 0.25) * 1.4


SECTIONS = {'sunny': sunny, 'sad': sad, 'heat': heat, 'hero': hero, 'sneak': sneak, 'night': night, 'babies': babies, 'end': end}
