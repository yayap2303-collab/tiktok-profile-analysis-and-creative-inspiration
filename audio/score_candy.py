"""Music for 'every house is made of candy' (Candy Town). All melodies original.
A sugar palette: steel drum + marimba + pizzicato + glockenspiel, a music box for the sad birthday,
a minor pizzicato storm for the melting, a comic brass fanfare for the broccoli, ukulele for the crowded house.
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
    """a ukulele-ish strum: bright plucks a few ms apart"""
    n = int(dur * SR) + int(0.05 * SR); y = np.zeros(n)
    for i, f in enumerate(freqs):
        p = pluck(f, dur, vel, 0.993, 0.7, seed + i); o = int(i * 0.012 * SR); y[o:o + len(p)] += p[:n - o]
    return y / len(freqs) * 1.6


# I - vi - IV - V in F
PROG = [('F2', ['F4', 'A4', 'C5']), ('D2', ['D4', 'F4', 'A4']), ('A#1', ['A#3', 'D4', 'F4']), ('C2', ['C4', 'E4', 'G4'])]
MELODY = [(0, 'C6', .5), (.5, 'A5', .5), (1, 'F5', .5), (1.5, 'A5', .5), (2, 'C6', 1), (3, 'D6', .5), (3.5, 'C6', .5),
          (4, 'A5', 1), (5, 'F5', .5), (5.5, 'G5', .5), (6, 'A5', 1), (7, 'D5', 1),
          (8, 'A#5', .5), (8.5, 'D6', .5), (9, 'F6', 1), (10, 'D6', .5), (10.5, 'A#5', .5), (11, 'G5', 1),
          (12, 'C6', .5), (12.5, 'E6', .5), (13, 'G6', .5), (13.5, 'E6', .5), (14, 'C6', 1.5), (15.5, 'E5', .5)]


def candy(dur, lead=True):
    """the sugar groove: steel-drum tune, marimba 8ths, pizzicato bass, claps and shaker"""
    s = Seq(128, dur)
    for b in s.loops(16):
        for i, (root, ch) in enumerate(PROG):
            bb = b + i * 4
            for q in range(4):
                s.at(bb + q, C(('pzb', root, q % 2), lambda: pluck(nf(root) * (1 if q % 2 == 0 else 1.5), 0.4, 1.0, 0.992, 0.45, 3)), 0.75)
                if q in (0, 2): s.at(bb + q, C('kick', lambda: kick(0.8, 130, 50, 0.3, 0.4)), 0.5)
                if q in (1, 3): s.at(bb + q, C('clap', lambda: clap(0.9)), 0.42, 0.1)
                for e in (0, 0.5): s.at(bb + q + e, C(('shk', e), lambda: shaker(0.8 if e else 0.5)), 0.28, -0.35)
            for k in range(8):
                n = ch[[0, 1, 2, 1][k % 4]]; s.at(bb + k * 0.5, C(('mb', n), lambda: marimba(nf(up(n)), 0.3, 1.0)), 0.34, 0.35 if k % 2 else -0.15)
            s.at(bb, C(('gl', root), lambda: bell(nf(up(ch[2], 2)), 1.2, 0.6, 1.4)), 0.16, 0.4)
        if lead:
            for bt, nm, ln in MELODY:
                s.at(b + bt, C(('sd', nm, ln), lambda: steeldrum(nf(nm), max(0.25, ln * s.spb), 1.0)), 0.55, -0.05)
    return reverb(s.out().mean(axis=0), 1.0, 0.16) * 1.0


SAD = [(0, 'C7', 1), (1, 'G#6', 1), (2, 'F6', 1), (3, 'G6', 2), (5, 'D#6', 1), (6, 'F6', 1), (7, 'C6', 2),
       (9, 'C#6', 1), (10, 'F6', 1), (11, 'G#6', 1), (12, 'G6', 1.5), (13.5, 'F6', .5), (14, 'E6', 2)]


def sad(dur):
    """the birthday nobody came to: a slow, slightly wobbly music box"""
    s = Seq(78, dur)
    for b in s.loops(16):
        for bt, nm, ln in SAD:
            f = nf(nm) * (1 + 0.004 * np.sin(bt))
            s.at(b + bt, C(('mbx', nm), lambda: bell(f, 1.8, 0.7, 1.6)), 0.42, 0.2)
        for i, ch in enumerate([['F3', 'G#3', 'C4'], ['C#3', 'F3', 'G#3'], ['A#2', 'C#3', 'F3'], ['C3', 'E3', 'G3']]):
            s.at(b + i * 4, C(('sp', i), lambda: pad([nf(n) for n in ch], 4 * s.spb + 0.6, 0.7, 900)), 0.22)
    return reverb(s.out().mean(axis=0), 2.0, 0.35) * 1.7


def storm(dur):
    """rain = lava: driving minor pizzicato, timpani, ticking hats, a low brass warning"""
    s = Seq(120, dur)
    seq = ['D3', 'F3', 'A3', 'D4', 'A3', 'F3', 'A3', 'F3']
    for b in s.loops(8):
        for i, (root, shift) in enumerate([('D2', 0), ('A#1', -4)]):
            bb = b + i * 4
            for k in range(8):
                n = seq[k]; f = nf(n) * 2 ** (shift / 12)
                s.at(bb + k * 0.5, C(('pz', n, shift), lambda: pluck(f, 0.25, 1.0, 0.985, 0.6, 9)), 0.55, -0.3 if k % 2 else 0.3)
            for q in range(4):
                s.at(bb + q, C(('tp', root), lambda: timpani(nf(root) * 2, 0.8, 0.9)), 0.55 if q % 2 == 0 else 0.3)
                s.at(bb + q + 0.5, C('hk', lambda: hat(0.6)), 0.3, 0.3)
                if q == 3: s.at(bb + q + 0.5, C('sn', lambda: snare(0.7)), 0.3)
            s.at(bb, C(('bw', root), lambda: brass(nf(root) * 2, 3.6 * s.spb, 0.9, 0.7)), 0.45)
    return s.out() * 1.45


def hero(dur):
    """'except one house': a slow, proud (and slightly ridiculous) brass fanfare"""
    s = Seq(92, dur)
    chords = [('F2', ['F3', 'A3', 'C4', 'F4']), ('A#1', ['F3', 'A#3', 'D4', 'F4']), ('C2', ['E3', 'G3', 'C4', 'E4']), ('F2', ['F3', 'A3', 'C4', 'F4'])]
    for b in s.loops(8):
        for i, (root, ch) in enumerate(chords[:2] if (b // 8) % 2 == 0 else chords[2:]):
            bb = b + i * 4
            s.at(bb, C(('hb', root), lambda: sum(brass(nf(n), 3.4 * s.spb, 1.0, 1.1) for n in ch) / 3), 0.75)
            s.at(bb, C(('ht', root), lambda: timpani(nf(root) * 2, 1.0, 1.4)), 0.7)
            s.at(bb + 2.5, C(('ht2', root), lambda: timpani(nf(root) * 2, 0.7, 0.8)), 0.45)
            s.at(bb, C('hcr', lambda: crash(0.6, 2.4)), 0.25)
            for k, n in enumerate(ch): s.at(bb + 1 + k * 0.25, C(('hg', n), lambda: bell(nf(up(n, 2)), 1.0, 0.6, 1.3)), 0.18, -0.3 + k * 0.2)
    return reverb(s.out().mean(axis=0), 1.8, 0.28) * 1.2


COZY = [(0, 'A5', .5), (.5, 'C6', .5), (1, 'D6', 1), (2, 'C6', .5), (2.5, 'A5', .5), (3, 'G5', 1),
        (4, 'F5', .5), (4.5, 'G5', .5), (5, 'A5', 1), (6, 'C6', 2), (8, 'A#5', .5), (8.5, 'A5', .5), (9, 'G5', 1), (10, 'F5', 2)]


def cozy(dur):
    """everyone moves in: ukulele strums, a whistled tune, brushes"""
    s = Seq(104, dur)
    chords = [['F4', 'A4', 'C5', 'F5'], ['C4', 'E4', 'G4', 'C5'], ['D4', 'F4', 'A4', 'D5'], ['A#3', 'D4', 'F4', 'A#4']]
    roots = ['F2', 'C2', 'D2', 'A#1']
    for b in s.loops(16):
        for i, ch in enumerate(chords):
            bb = b + i * 4
            for st, v in ((0, 1.0), (1, 0.6), (1.5, 0.7), (2.5, 0.6), (3, 0.8)):
                s.at(bb + st, C(('uk', i, v), lambda: uke([nf(n) for n in ch], 0.45, v, i * 5)), 0.6, 0.15)
            s.at(bb, C(('cb', i), lambda: pluck(nf(roots[i]), 0.9, 1.0, 0.996, 0.3, 2)), 0.7)
            s.at(bb + 2, C(('cb2', i), lambda: pluck(nf(roots[i]) * 1.5, 0.9, 0.8, 0.996, 0.3, 4)), 0.55)
            for q in range(4): s.at(bb + q + 0.5, C('csk', lambda: shaker(0.6)), 0.25, -0.3)
        for bt, nm, ln in COZY:
            s.at(b + bt, C(('wh', nm, ln), lambda: whistle(nf(nm), ln * s.spb * 0.92, 0.8, 5.0, 0.03)), 0.26)
    return reverb(s.out().mean(axis=0), 1.2, 0.2) * 1.7


def hungry(dur):
    """night: a low drone, a heartbeat, a music box that slowly detunes"""
    s = Seq(76, dur)
    n = int(dur * SR) + SR; t = np.arange(n) / SR
    drone = lp(saw(nf('D1'), t) + saw(nf('A1'), t, 0.004), 260) * 0.12 * np.clip(t / 1.5, 0, 1)
    s.buf += np.stack([drone, drone])[:, :s.buf.shape[1]]
    for b in s.loops(2):
        s.at(b, C('hb1', lambda: kick(0.9, 90, 40, 0.3, 0.1)), 0.6)
        s.at(b + 0.35, C('hb2', lambda: kick(0.6, 80, 40, 0.3, 0.1)), 0.45)
    for k, nm in enumerate(['D6', 'F6', 'A6', 'G#6'] * 8):
        f = nf(nm) * (1 - 0.006 * k)
        s.at(k * 0.5, C(('hm', k), lambda: bell(f, 1.2, 0.5, 1.4)), 0.16, 0.3)
    return reverb(s.out().mean(axis=0), 2.2, 0.3) * 0.9


def end(dur):
    """the button: an oompah 'ta-da' with glockenspiel (no big puff)"""
    s = Seq(132, dur)
    for k, (f, v) in enumerate([('C2', 0.9), ('F2', 1.0)]):
        s.at(k * 1.0, C(('oo', f), lambda: oompah([nf(f)], 0.6, v)), 0.9)
    s.at(1.0, C('ech', lambda: sum(brass(nf(n), 1.6, 1.0, 1.2) for n in ['F3', 'A3', 'C4', 'F4']) / 3), 0.6)
    s.at(1.0, C('ecr', lambda: crash(0.6, 2.2)), 0.3)
    for k, n in enumerate(['F6', 'A6', 'C7', 'F7']): s.at(1.0 + k * 0.25, C(('eg', n), lambda: bell(nf(n), 1.4, 0.7, 1.3)), 0.32, -0.3 + k * 0.2)
    return reverb(s.out().mean(axis=0), 1.4, 0.22) * 1.6


SECTIONS = {'candy': candy, 'sad': sad, 'storm': storm, 'hero': hero, 'cozy': cozy, 'hungry': hungry, 'end': end}
