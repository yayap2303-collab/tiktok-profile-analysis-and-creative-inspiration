"""Music for 'everyone flies to school in a rocket' (Moon Town). All melodies original.
A space-synth palette (detuned saw pads, glassy arps, 808 bass) instead of the winter bells of earlier episodes.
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


def synth_lead(f, dur, vel=1.0, cut=2600):
    """two detuned saws through a low-pass, soft attack: a glassy space lead"""
    t = T(dur); y = saw(f, t) + saw(f, t, 0.006) * 0.8 + np.sin(2 * np.pi * f * 2 * t) * 0.25
    y = lp(y, cut) * env(len(t), 0.012, 0.08, 0.7, min(0.12, dur * 0.4))
    return y * 0.28 * vel


def arp_note(f, dur=0.22, vel=1.0):
    t = T(dur); y = (saw(f, t) * 0.5 + np.sin(2 * np.pi * f * t)) * np.exp(-t * 14)
    return lp(y, 3800) * 0.35 * vel


def supersaw_pad(freqs, dur, vel=1.0, cut=1500):
    t = T(dur); y = np.zeros(len(t))
    for f in freqs:
        for d in (-0.008, 0.0, 0.007): y += saw(f, t, d)
    y = lp(y / (3 * len(freqs)), cut) * env(len(t), 0.25, 0.3, 0.85, 0.5)
    return y * 0.9 * vel


AM, FM, CM, GM = ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['C4', 'E4', 'G4'], ['G3', 'B3', 'D4']
PROG = [('A1', AM), ('F1', FM), ('C2', CM), ('G1', GM)]
MELODY = [  # (beat, note, beats) over 16 beats (4 bars) — original motif
    (0, 'E5', 1), (1, 'A5', .5), (1.5, 'C6', .5), (2, 'B5', 1), (3, 'A5', 1),
    (4, 'C6', .5), (4.5, 'B5', .5), (5, 'A5', 1), (6, 'F5', 1), (7, 'A5', 1),
    (8, 'G5', 1), (9, 'E5', .5), (9.5, 'G5', .5), (10, 'C6', 1), (11, 'B5', 1),
    (12, 'D6', 1.5), (13.5, 'B5', .5), (14, 'G5', 2)]


def space(dur):
    """cold open: floating pad, a slow glassy arpeggio, no drums"""
    s = Seq(92, dur)
    for b in s.loops(16):
        for i, (root, ch) in enumerate([('A1', AM + ['B4']), ('F1', FM + ['G4']), ('C2', CM + ['D5']), ('G1', GM + ['A4'])]):
            bb = b + i * 4
            s.at(bb, C(('sp', root), lambda: supersaw_pad([nf(n) for n in ch], 4 * s.spb + 0.6, 1.0, 1100)), 0.5)
            s.at(bb, C(('sub', root), lambda: np.sin(2 * np.pi * nf(root) * 2 * T(4 * s.spb)) * env(int(4 * s.spb * SR), 0.2, 0.2, 0.8, 0.4) * 0.35), 0.8)
            for k, n in enumerate(ch[:3] + [ch[1]]):
                nn = n[:-1] + str(int(n[-1]) + 1)
                s.at(bb + k, C(('bl', nn), lambda: bell(nf(nn), 1.6, 0.6, 1.3)), 0.32, -0.4 + k * 0.27)
    return reverb(s.out().mean(axis=0), 2.2, 0.35) * 1.3


def main(dur, energy=1.0, lead=True):
    """town groove: four-on-the-floor, 808 bass, 16th arps, glassy lead"""
    s = Seq(118, dur)
    for b in s.loops(16):
        for i, (root, ch) in enumerate(PROG):
            bb = b + i * 4
            s.at(bb, C(('pd', root), lambda: supersaw_pad([nf(n) for n in ch], 4 * s.spb + 0.2, 1.0, 1700)), 0.32)
            for q in range(4):
                s.at(bb + q, C('kick', lambda: kick(1.0)), 0.75)
                s.at(bb + q + 0.5, C(('b8', root), lambda: sub808(nf(root) * 2, 0.32, 1.0)), 0.45)
                if q % 2: s.at(bb + q, C('clap', lambda: clap(0.9)), 0.5, 0.1)
                for e in (0, 0.5): s.at(bb + q + e, C(('hat', e), lambda: hat(0.6 if e else 0.4)), 0.35, 0.3)
            arp = [ch[0], ch[1], ch[2], ch[1]]
            for k in range(16):
                n = arp[k % 4]; nn = n[:-1] + str(int(n[-1]) + 1)
                s.at(bb + k * 0.25, C(('ap', nn), lambda: arp_note(nf(nn))), 0.5 * energy, -0.3 if k % 2 else 0.3)
        if lead:
            for bt, nm, ln in MELODY:
                s.at(b + bt, C(('ld', nm, ln), lambda: synth_lead(nf(nm), ln * s.spb * 0.95)), 0.75)
    return s.out()


def bouncy(dur):
    """'every morning I bounced': springy marimba + octave-jumping bass"""
    s = Seq(126, dur)
    for b in s.loops(8):
        for i, (root, ch) in enumerate([('A1', AM), ('F1', FM)]):
            bb = b + i * 4
            for q in range(8):
                f = nf(root) * (2 if q % 2 else 4)
                s.at(bb + q * 0.5, C(('ob', root, q % 2), lambda: sub808(f, 0.2, 1.0)), 0.5)
                n = ch[q % 3]; nn = n[:-1] + str(int(n[-1]) + 1)
                s.at(bb + q * 0.5, C(('mr', nn), lambda: marimba(nf(nn), 0.35, 1.0)), 0.6, -0.3 if q % 2 else 0.3)
            for q in range(4):
                s.at(bb + q, C('kick', lambda: kick(1.0)), 0.7)
                if q % 2: s.at(bb + q, C('snare', lambda: snare(0.8)), 0.45)
                s.at(bb + q + 0.5, C('hat8', lambda: hat(0.5)), 0.3, 0.2)
            s.at(bb, C(('pdb', root), lambda: supersaw_pad([nf(n) for n in ch], 4 * s.spb, 0.8, 1400)), 0.25)
    return s.out()


ZOO_LINE = [(0, 'D5', 1), (1, 'F5', 1), (2, 'E5', .5), (2.5, 'Eb5', .5), (3, 'D5', 1), (4, 'A5', 1.5), (5.5, 'G5', .5), (6, 'F5', 2)]


def zoo(dur):
    """the dark side: quirky marimba walk, 'theremin' whistle, pizzicato bass"""
    s = Seq(100, dur)
    for b in s.loops(8):
        for i, root in enumerate(['D2', 'Bb1']):
            bb = b + i * 4
            for q in range(4):
                s.at(bb + q, C(('pz', root, q), lambda: pluck(nf(root) * (1 if q % 2 == 0 else 1.5), 0.35, 1.0, 0.99, 0.35)), 0.6)
                s.at(bb + q + 0.5, C(('mz', root), lambda: marimba(nf(root) * 8, 0.3, 0.8)), 0.4, 0.35)
                s.at(bb + q, C('shk', lambda: shaker(0.7)), 0.3, -0.3)
            s.at(bb, C(('zpad', root), lambda: pad([nf(root) * 4, nf(root) * 4 * 1.2, nf(root) * 6], 4 * s.spb, 0.8, 900)), 0.3)
        for bt, nm, ln in ZOO_LINE:
            s.at(b + bt, C(('th', nm, ln), lambda: whistle(nf(nm), ln * s.spb * 0.95, 0.9, 6.5, 0.08)), 0.42)
    return reverb(s.out().mean(axis=0), 1.4, 0.25) * 2.2


def tension(dur):
    """countdown: pulsing sub, timpani on every beat, a rising filtered pad"""
    s = Seq(120, dur)
    for b in s.loops(4):
        for q in range(4):
            s.at(b + q, C('tp', lambda: timpani(nf('A1'), 0.9, 0.8)), 0.6)
            s.at(b + q + 0.5, C('tick', lambda: hat(0.7)), 0.4, 0.3)
            s.at(b + q, C('psub', lambda: sub808(nf('A1') * 2, 0.4, 1.0)), 0.45)
    n = int(dur * SR) + SR; t = np.arange(n) / SR
    rise = sweep_filter(sum(saw(nf(x), t, d) for x in ('A3', 'E4', 'A4') for d in (-0.006, 0.006)) / 6, 300, 3500, 'low', 1.2) * np.clip(t / max(dur, 0.1), 0, 1) * 0.5
    s.buf += np.stack([rise, rise])[:, :s.buf.shape[1]]
    return s.out()


def hero(dur):
    """'I have legs': brass stabs, big drums, rising key"""
    s = Seq(124, dur)
    chords = [('C2', ['C4', 'E4', 'G4']), ('G1', ['B3', 'D4', 'G4']), ('A1', ['C4', 'E4', 'A4']), ('F1', ['C4', 'F4', 'A4'])]
    for b in s.loops(16):
        for i, (root, ch) in enumerate(chords):
            bb = b + i * 4
            for st in (0, 1.5, 3):
                s.at(bb + st, C(('br', root, st), lambda: sum(brass(nf(n), 0.32 if st else 0.6, 1.0, 1.2) for n in ch) / 3), 0.8)
            for q in range(4):
                s.at(bb + q, C('kick', lambda: kick(1.0)), 0.8)
                if q % 2: s.at(bb + q, C('snare', lambda: snare(1.0)), 0.6)
                s.at(bb + q + 0.5, C('hat8', lambda: hat(0.5)), 0.3)
            s.at(bb, C(('hb', root), lambda: sub808(nf(root) * 2, 1.2, 1.0)), 0.55)
            s.at(bb + 3.5, C(('tm', i), lambda: tom(140 - i * 15, 0.9)), 0.5)
    return s.out()


def end(dur):
    """final button: a bright stab that rings out (not a puff)"""
    s = Seq(120, dur)
    ch = ['C4', 'E4', 'G4', 'C5']
    s.at(0, C('endpad', lambda: supersaw_pad([nf(n) for n in ch], 2.6, 1.2, 2400)), 0.6)
    s.at(0, C('endbr', lambda: sum(brass(nf(n), 0.9, 1.0, 1.3) for n in ch) / 4), 0.7)
    s.at(0, C('endkick', lambda: kick(1.0)), 0.9)
    s.at(0, C('endcr', lambda: crash(0.8, 2.6)), 0.4)
    for k, n in enumerate(['C6', 'E6', 'G6', 'C7']):
        s.at(k * 0.25, C(('eb', n), lambda: bell(nf(n), 1.4, 0.7, 1.3)), 0.35, -0.3 + k * 0.2)
    s.at(2.5, C('endkick2', lambda: kick(0.8)), 0.5)
    s.at(2.5, C('endbell', lambda: bell(nf('C6'), 2.4, 0.9, 1.0)), 0.4)
    return reverb(s.out().mean(axis=0), 1.6, 0.25) * 1.8


SECTIONS = {'space': space, 'main': main, 'bouncy': bouncy, 'zoo': zoo, 'tension': tension, 'hero': hero, 'end': end}
