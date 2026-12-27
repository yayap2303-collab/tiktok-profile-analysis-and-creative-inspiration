"""Music for 'In this town, on Christmas Eve, gravity turns off for one hour' (Snowbury). All melodies original.
A floaty celesta waltz in F with sleigh bells and harp-like plucks (the zero-gravity theme), a heavy waddling tuba
tune for Grandma's fruitcake, the waltz again in brass for the whole town flying, a sleigh-bell gallop in D minor for
Santa coming in too fast, a heartbeat with a twinkling tremolo under the 'almost's, a short brass lift when every
present comes back down, a stomp-stomp-clap with bells for the chant, a music-box waltz for Santa's present and a
sleepy last phrase for 'three days later'.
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

    def loops(self, length):
        k = 0
        while self.shift + k * length * self.spb < self.dur: yield k * length; k += 1

    def out(self):
        return self.buf[:, :int(self.dur * SR)]


def norm(y, rms):
    return y * (rms / (float(np.sqrt(np.mean(y ** 2))) + 1e-9))


def bassp(f, dur=0.45, vel=1.0):
    y = pluck(f, dur + 0.1, vel, damp=0.997, bright=0.25, seed=int(f))
    return lp(y, 900) * 2.2


def harp(f, dur=0.9, vel=1.0):
    return pluck(f, dur, vel, damp=0.9985, bright=0.55, seed=int(f) % 97)


def tuba(f, dur, vel=1.0):
    """a round low brass note with a little bounce"""
    return lp(brass(f, dur, vel, 0.7), 1400) * 1.6


def bed(s, sig, gain):
    s.buf[:, :len(sig)] += np.stack([sig, sig])[:, :s.buf.shape[1]] * gain


# ---------------- the zero-gravity waltz (F major, 3/4) ----------------
WPROG = [('F2', ['A3', 'C4', 'F4']), ('C2', ['G3', 'C4', 'E4']), ('C2', ['G3', 'C4', 'E4']), ('F2', ['A3', 'C4', 'F4']),
         ('Bb1', ['Bb3', 'D4', 'F4']), ('F2', ['A3', 'C4', 'F4']), ('C2', ['G3', 'Bb3', 'E4']), ('F2', ['A3', 'C4', 'F4'])]
WMEL = [(0, 'C5', 1), (1, 'F5', 1), (2, 'A5', 1), (3, 'G5', 2), (5, 'E5', 1), (6, 'C5', 1), (7, 'E5', 1), (8, 'G5', 1), (9, 'A5', 2), (11, 'F5', 1),
        (12, 'D5', 1), (13, 'F5', 1), (14, 'Bb5', 1), (15, 'A5', 2), (17, 'F5', 1), (18, 'E5', 1), (19, 'G5', 1), (20, 'Bb5', 1), (21, 'A5', 3)]
WMEL2 = [(0, 'F5', 1), (1, 'A5', 1), (2, 'C6', 1), (3, 'Bb5', 2), (5, 'G5', 1), (6, 'E5', 1), (7, 'G5', 1), (8, 'C6', 1), (9, 'A5', 2), (11, 'F5', 1),
         (12, 'Bb5', 1), (13, 'A5', 1), (14, 'G5', 1), (15, 'F5', 1), (16, 'A5', 1), (17, 'C6', 1), (18, 'Bb5', 1), (19, 'G5', 1), (20, 'E5', 1), (21, 'F5', 3)]


def _waltz(s, lead='bell', soft=1.0, drums=False, bells=True):
    for k, b in enumerate(s.loops(24)):
        for i, (root, ch) in enumerate(WPROG):
            bb = b + i * 3
            s.at(bb, C(('wb', root), lambda: bassp(nf(root), 0.5, 0.9)), 0.5 * soft)
            for q in (1, 2):
                s.at(bb + q, C(('wc', i), lambda: sum(harp(nf(n), 0.45, 0.8) for n in ch) / 2.4), 0.3 * soft, 0.25 if q == 1 else -0.2)
            if bells:
                for q in (0, 1, 2): s.at(bb + q, C(('wsl', q), lambda: sleigh(1.0, 0.14, seed=q)), (0.55 if q == 0 else 0.32) * soft, 0.35)
            if drums:
                s.at(bb, C('wk', lambda: kick(0.7, 120, 46, 0.32, 0.2)), 0.3 * soft)
                for q in (1, 2): s.at(bb + q, C('wsn', lambda: snare(0.5, 210, 0.12)), 0.1 * soft, -0.2)
            if i == 0:   # a harp run up at the top of every phrase
                for j, nm in enumerate(['F4', 'A4', 'C5', 'F5', 'A5']):
                    s.at(bb - 0.5 + j * 0.1, C(('wr', nm), lambda: harp(nf(nm), 0.6, 0.6)), 0.18 * soft, -0.3 + j * 0.15)
        mel = WMEL if k % 2 == 0 else WMEL2
        for bt, nm, ln in mel:
            if lead == 'bell':
                s.at(b + bt, C(('wm', nm, ln), lambda: bell(nf(nm), max(0.8, ln * s.spb * 1.6), 1.0, 0.8)), 0.56 * soft, -0.1)
                s.at(b + bt, C(('wf', nm, ln), lambda: flute(nf(nm), ln * s.spb * 0.92, 0.6)), 0.14 * soft, 0.1)
            else:
                s.at(b + bt, C(('wbr', nm, ln), lambda: brass(nf(nm), ln * s.spb * 0.9 + 0.05, 0.9, 1.2)), 0.36 * soft, -0.1)
                s.at(b + bt, C(('wm', nm, ln), lambda: bell(nf(nm), max(0.8, ln * s.spb * 1.6), 1.0, 0.8)), 0.25 * soft, 0.15)
    t = T(s.dur + 0.5); vib = 1 + 0.004 * np.sin(2 * np.pi * 0.7 * t)       # a slow, floaty pad underneath
    p = lp(sum(np.sin(2 * np.pi * np.cumsum(nf(n) * vib) / SR) for n in ('F3', 'C4', 'A4')) / 3, 1600) * np.minimum(1, t / 0.8)
    bed(s, p, 0.05 * soft)


def jingle(dur):
    s = Seq(168, dur)
    _waltz(s)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.22), 0.085)


def jingle2(dur):
    s = Seq(176, dur, shift=0.0)
    s.sec(0, C('j2cr', lambda: crash(0.7, 1.8)), 0.22)
    _waltz(s, lead='brass', drums=True)
    return norm(reverb(s.out().mean(axis=0), 1.4, 0.2), 0.095)


# ---------------- Grandma's fruitcake (Bb major, a heavy waddle, 100 bpm) ----------------
def cake(dur):
    s = Seq(100, dur)
    prog = [('Bb1', ['D4', 'F4', 'Bb4']), ('Eb2', ['Eb4', 'G4', 'Bb4']), ('F1', ['C4', 'Eb4', 'A4']), ('Bb1', ['D4', 'F4', 'Bb4'])]
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        root, ch = prog[(q // 2) % 4]
        s.at(q, C(('cb', root, q % 2), lambda: tuba(nf(root) * (1.5 if q % 2 else 1), 0.34, 1.0)), 0.5)
        s.at(q + 0.5, C(('cp', root), lambda: oompah([nf(n) for n in ch], 0.14, 1.0)), 0.26, 0.25)
        s.at(q, C('cwb', lambda: tom(520, 0.6, 0.08)), 0.07, -0.35)
        if q % 4 == 0: s.at(q, C('cpl', lambda: tom(70, 1.0, 0.4)), 0.2)
    mel = [(0, 'Bb3', .5), (.5, 'D4', .5), (1, 'F4', .5), (1.5, 'D4', .5), (2, 'Eb4', 1), (3, 'C4', 1),
           (4, 'A3', .5), (4.5, 'C4', .5), (5, 'F4', .5), (5.5, 'Eb4', .5), (6, 'D4', 1), (7, 'Bb3', 1)]
    for b in range(0, nb, 8):
        for bt, nm, ln in mel:
            s.at(b + bt, C(('cm', nm, ln), lambda: tuba(nf(nm), ln * s.spb * 0.85, 1.0)), 0.36, -0.1)
            s.at(b + bt, C(('cmb', nm, ln), lambda: bell(nf(nm) * 2, 0.5, 0.7, 0.6)), 0.12, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.085)


# ---------------- chase: Santa comes in way too fast (D minor, sleigh-bell gallop, 160 bpm) ----------------
def chase(dur):
    s = Seq(160, dur)
    prog = ['D2', 'D2', 'Bb1', 'A1']
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        root = prog[(q // 4) % 4]
        for e in (0, 0.5, 0.75):
            s.at(q + e, C(('xb', root, e), lambda: bassp(nf(root) * (2 if e == 0.5 else 1), 0.16, 1.0)), 0.44)
        s.at(q, C('xk', lambda: kick(0.9, 120, 44, 0.3, 0.3)), 0.3)
        for e in (0, 0.25, 0.5, 0.75): s.at(q + e, C(('xsl', e), lambda: sleigh(1.0, 0.1, seed=int(e * 4))), 0.8 if e == 0 else 0.45, 0.35)
        if q % 2 == 1: s.at(q, C('xsn', lambda: snare(0.9, 190, 0.18)), 0.24, 0.1)
    for b in range(0, nb, 8):   # brass: dun-dun ... dun-dun-DUNNN, with a whirling flute run
        for bt, ch, ln in ((0, ['D4', 'F4', 'A4'], .35), (0.75, ['D4', 'F4', 'A4'], .35), (4, ['Bb3', 'D4', 'F4'], .35), (4.75, ['A3', 'C#4', 'E4'], .35), (5.5, ['A3', 'C#4', 'E4', 'A4'], 1.1)):
            s.at(b + bt, C(('xs', tuple(ch), ln), lambda: sum(brass(nf(n), ln, 1.0, 1.4) for n in ch) / 2.2), 0.4)
        for j, nm in enumerate(['D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'C#6', 'D6']):
            s.at(b + 2 + j * 0.25, C(('xf', nm), lambda: flute(nf(nm), 0.14, 0.9)), 0.2, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.1)


# ---------------- tension: up, up, nobody can reach them, almost, almost, almost ----------------
def tension(dur):
    s = Seq(60, dur)
    for t0 in np.arange(0, dur, 0.7):
        s.sec(t0, C('tk1', lambda: kick(0.9, 80, 36, 0.35, 0.1)), 0.46)
        s.sec(t0 + 0.22, C('tk2', lambda: kick(0.6, 72, 34, 0.3, 0.05)), 0.32)
    t = T(dur + 0.3); f = nf('D3') * 2 ** (t / max(dur, 0.5) * 0.7)
    dr = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.498) / SR)
    dr *= (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.minimum(1, t / 0.6)
    bed(s, dr, 0.07)
    bed(s, pad([nf('D2'), nf('A2')], dur + 0.5, 0.6, 400, 0.6, 0.4), 0.3)
    for i, t0 in enumerate(np.arange(0.35, dur, 0.175)):   # a high twinkle tremolo that slowly climbs
        nm = ['A5', 'D6', 'A5', 'E6'][i % 4]; k = min(1.0, t0 / max(dur, 0.5))
        s.sec(t0, C(('tt', nm), lambda: bell(nf(nm), 0.35, 0.6, 0.5)), 0.05 + 0.07 * k, 0.4 if i % 2 else -0.4)
    return norm(reverb(s.out().mean(axis=0), 1.4, 0.22), 0.08)


# ---------------- triumph: every present back down (a quick brass lift into a held C major) ----------------
def triumph(dur):
    s = Seq(132, dur)
    for j, nm in enumerate(['G3', 'C4', 'E4', 'G4']):
        s.at(j * 0.25, C(('tr', nm), lambda: brass(nf(nm), 0.16, 1.0, 1.4)), 0.36)
    s.at(1, C('trc', lambda: crash(0.8, 2.0)), 0.26)
    s.at(1, C('trt', lambda: timpani(nf('C2'), 1.0, 1.3)), 0.4)
    s.at(1, C('trch', lambda: sum(brass(nf(n), 1.6, 1.0, 1.5) for n in ['C3', 'G3', 'C4', 'E4', 'G4', 'C5']) / 2.8), 0.55)
    for j, nm in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']):
        s.at(1.1 + j * 0.12, C(('trb', nm), lambda: bell(nf(nm), 1.0, 0.8, 0.7)), 0.2, -0.3 + j * 0.15)
    for q in range(4, 12): s.at(q * 0.5, C(('trs', q % 2), lambda: sleigh(1.0, 0.14, seed=q % 2)), 0.4, 0.3)
    return norm(reverb(s.out().mean(axis=0), 1.5, 0.22), 0.1)


# ---------------- victory: the town chants (stomp-stomp-clap with sleigh bells, D major, 104 bpm) ----------------
def victory(dur):
    s = Seq(104, dur)
    s.sec(0, C('vcr', lambda: crash(0.9, 2.2)), 0.3)
    s.sec(0, C('vti', lambda: timpani(nf('D2'), 1.0, 1.2)), 0.42)
    s.sec(0, C('vch', lambda: sum(brass(nf(n), 1.2, 1.0, 1.5) for n in ['D3', 'A3', 'D4', 'F#4', 'A4']) / 2.6), 0.55)
    nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        s.at(q, C('vk', lambda: kick(1.0, 100, 40, 0.38, 0.2)), 0.4)
        s.at(q + 0.5, C('vk', lambda: kick(1.0, 100, 40, 0.38, 0.2)), 0.36)
        s.at(q + 1, C('vcl', lambda: clap(1.0)), 0.36, 0.1)
    for e in range(nb * 2): s.at(e * 0.5, C(('vsl', e % 2), lambda: sleigh(1.0, 0.14, seed=e % 2)), 0.6 if e % 2 == 0 else 0.35, 0.35)
    bed(s, pad([nf('D3'), nf('F#3'), nf('A3'), nf('D4')], dur + 0.4, 0.5, 2600, 0.2, 0.5), 0.16)
    return norm(reverb(s.out().mean(axis=0), 1.4, 0.2), 0.1)


# ---------------- outro: Santa's present (the waltz as a music box) ----------------
def outro(dur):
    s = Seq(150, dur)
    for i, (root, ch) in enumerate(WPROG):
        bb = i * 3
        s.at(bb, C(('ob', root), lambda: bassp(nf(root), 0.6, 0.8)), 0.36)
        s.at(bb, C(('op', i), lambda: pad([nf(n) for n in ch], 3 * s.spb + 0.6, 0.5, 1800, 0.2, 0.6)), 0.3)
    for bt, nm, ln in WMEL:
        s.at(bt, C(('om', nm), lambda: bell(nf(nm) * 2, 1.2, 0.9, 0.5)), 0.42, -0.1)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.28), 0.075)


# ---------------- outro2: three days later (sleepy last phrase, a warm final chord) ----------------
def outro2(dur):
    s = Seq(96, dur)
    for bt, nm, ln in ((0, 'E5', 1), (1, 'G5', 1), (2, 'Bb5', 1), (3, 'A5', 3)):
        s.at(bt, C(('o2m', nm), lambda: bell(nf(nm), 2.0, 0.85, 0.6)), 0.42, -0.1)
        s.at(bt, C(('o2f', nm, ln), lambda: flute(nf(nm), ln * s.spb * 0.95, 0.5)), 0.12, 0.1)
    s.at(0, C('o2p1', lambda: pad([nf(n) for n in ('C3', 'G3', 'Bb3', 'E4')], 3 * s.spb + 0.6, 0.5, 1600, 0.3, 0.6)), 0.34)
    s.at(0, C('o2b1', lambda: bassp(nf('C2'), 1.2, 0.8)), 0.4)
    s.at(3, C('o2p2', lambda: pad([nf(n) for n in ('F3', 'A3', 'C4', 'F4')], dur, 0.5, 1800, 0.4, 1.2)), 0.38)
    s.at(3, C('o2b2', lambda: bassp(nf('F1') * 2, 2.0, 0.9)), 0.45)
    for j, nm in enumerate(['F4', 'A4', 'C5', 'F5', 'A5', 'C6']):
        s.at(3 + j * 0.08, C(('o2h', nm), lambda: harp(nf(nm), 1.4, 0.6)), 0.14, -0.3 + j * 0.12)
    s.at(3, C('o2sl', lambda: sleigh(1.0, 0.4, seed=5)), 0.5, 0.3)
    return norm(reverb(s.out().mean(axis=0), 2.2, 0.3), 0.075)


SECTIONS = {'jingle': jingle, 'jingle2': jingle2, 'cake': cake, 'chase': chase, 'tension': tension, 'triumph': triumph,
            'victory': victory, 'outro': outro, 'outro2': outro2}
