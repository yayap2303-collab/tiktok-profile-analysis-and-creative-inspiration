"""Music for 'In this town, every kid gets a dinosaur on their tenth birthday' (Rexford). All melodies original.
A bouncy prehistoric-adventure theme (marimba, log drums, brass hook in G mixolydian), a silly pizzicato 'chicken' theme
with a whistled bok-bok motif, a tiny parade march for Dino Day, a driving minor chase for the stampede, a low heartbeat
tension under the 'almost's, a tender music-box lullaby for the lonely Mega Rex, a stomp-stomp-clap victory for the chant,
the adventure theme again for the chicken craze and a warm brass sign-off.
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


def up8(nm):
    return nm[:-1] + str(int(nm[-1]) + 1)


def logdrum(f, vel=1.0):
    """a hollow wooden log drum: a short tom with a woody click"""
    y = tom(f, vel, 0.32); c = bp(noise(0.03, seed=int(f)), 1500, 4000) * expdec(int(0.03 * SR), 0.004) * 0.4
    y[:len(c)] += c
    return y


# ---------------- jungle: the adventure theme (G mixolydian, 118 bpm) ----------------
JPROG = [('G2', ['G4', 'B4', 'D5']), ('F2', ['F4', 'A4', 'C5']), ('C2', ['E4', 'G4', 'C5']), ('G2', ['G4', 'B4', 'D5'])]
JMEL = [(0, 'D5', .5), (.5, 'G5', .5), (1, 'A5', .5), (1.5, 'B5', 1), (2.5, 'A5', .5), (3, 'G5', 1),
        (4, 'F5', .5), (4.5, 'A5', .5), (5, 'C6', 1), (6, 'A5', .5), (6.5, 'F5', .5), (7, 'G5', 1),
        (8, 'E5', .5), (8.5, 'G5', .5), (9, 'C6', .5), (9.5, 'B5', .5), (10, 'A5', 1), (11, 'G5', .5), (11.5, 'F5', .5),
        (12, 'G5', .5), (12.5, 'B5', .5), (13, 'D6', 1.5), (14.5, 'B5', .5), (15, 'G5', 1)]


def _jungle(s, soft=1.0, lead='marimba', drums=True):
    for b in s.loops(16):
        for i, (root, ch) in enumerate(JPROG):
            bb = b + i * 4
            for q in (0, 0.75, 2, 2.75, 3.5):         # galloping bass
                nm = up8(root) if q == 3.5 else root
                s.at(bb + q, C(('jb', nm), lambda: bassp(nf(nm), 0.3, 0.9)), 0.48 * soft)
            for q in (1, 3):
                s.at(bb + q, C(('jc', i), lambda: sum(marimba(nf(n), 0.3, 0.8) for n in ch) / 2.2), 0.34 * soft, 0.25)
            if drums:
                for q, f, g in ((0, 150, 0.2), (0.5, 230, 0.1), (1, 190, 0.14), (1.5, 230, 0.1), (2, 150, 0.2), (2.75, 260, 0.1), (3, 190, 0.14), (3.5, 230, 0.12)):
                    s.at(bb + q, C(('jl', f), lambda: logdrum(f, 0.8)), g * soft, 0.35 if f > 200 else -0.2)
                for q in range(8): s.at(bb + q * 0.5, C('jsh', lambda: shaker(0.5)), (0.07 if q % 2 else 0.045) * soft, -0.4)
                for q in (0, 2): s.at(bb + q, C('jk', lambda: kick(0.6, 110, 46, 0.3, 0.15)), 0.24 * soft)
        for bt, nm, ln in JMEL:
            if lead == 'marimba':
                s.at(b + bt, C(('jm', nm, ln), lambda: marimba(nf(nm), max(0.3, ln * s.spb), 1.0)), 0.5 * soft, -0.1)
            else:
                s.at(b + bt, C(('jbr', nm, ln), lambda: brass(nf(nm), ln * s.spb * 0.9 + 0.05, 0.9, 1.2)), 0.36 * soft, -0.1)


def jungle(dur):
    s = Seq(118, dur)
    _jungle(s)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.085)


def jungle2(dur):
    s = Seq(124, dur)
    _jungle(s, lead='brass')
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.09)


# ---------------- cluck: Nugget's theme (C major pizzicato, whistled bok-bok, 132 bpm) ----------------
def cluck(dur):
    s = Seq(132, dur)
    prog = [('C2', ['C4', 'E4', 'G4']), ('G1', ['B3', 'D4', 'G4']), ('A1', ['C4', 'E4', 'A4']), ('G1', ['B3', 'D4', 'G4'])]
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        root, ch = prog[(q // 4) % 4]
        s.at(q, C(('cb', root, q % 2), lambda: bassp(nf(root) * (2 if q % 2 else 1), 0.18, 0.9)), 0.5)
        s.at(q + 0.5, C(('cp', root), lambda: sum(pluck(nf(n), 0.15, 0.8, 0.99, 0.7, 3) for n in ch) / 2.0), 0.34, 0.25)
        if q % 2 == 1: s.at(q, C('cw', lambda: logdrum(420, 0.7)), 0.12, -0.3)
    # the bok-bok motif: two quick whistles and a squeak up, every two bars
    for b in range(0, nb, 8):
        for bt, nm, ln in ((0, 'E5', .25), (0.5, 'E5', .25), (1, 'G5', .25), (1.5, 'C6', .75), (4, 'D5', .25), (4.5, 'D5', .25), (5, 'F5', .25), (5.5, 'B5', .75)):
            s.at(b + bt, C(('cm', nm, ln), lambda: whistle(nf(nm), ln * s.spb, 1.0, 7.0, 0.05)), 0.4, -0.1)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.14), 0.08)


# ---------------- parade: Dino Day (a tiny oompah march, F major, 120 bpm) ----------------
def parade(dur):
    s = Seq(120, dur)
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        s.at(q, C(('pb', q % 2), lambda: bassp(nf('F2') if q % 2 == 0 else nf('C2'), 0.25, 1.0)), 0.5)
        s.at(q + 0.5, C('po', lambda: oompah([nf('A3'), nf('C4'), nf('F4')], 0.16, 1.0)), 0.3, 0.2)
        s.at(q, C('psn', lambda: snare(0.6, 200, 0.12)), 0.12 if q % 2 else 0.08, -0.2)
    for bt, nm, ln in ((0, 'C5', .5), (0.5, 'F5', .5), (1, 'A5', .5), (1.5, 'C6', 1), (2.5, 'A5', .5), (3, 'F5', 1)):
        s.at(bt, C(('pm', nm, ln), lambda: brass(nf(nm), ln * s.spb * 0.9, 0.9, 1.4)), 0.42, -0.1)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.095)


# ---------------- chase: everybody runs (D minor, 150 bpm) ----------------
def chase(dur):
    s = Seq(150, dur)
    prog = ['D2', 'D2', 'Bb1', 'C2']
    nb = int(dur / s.spb) + 2
    for q in range(nb):
        root = prog[(q // 4) % 4]
        for e in (0, 0.5):
            s.at(q + e, C(('cb', root, e), lambda: bassp(nf(root) * (2 if e else 1), 0.18, 1.0)), 0.5)
        s.at(q, C('ck', lambda: kick(0.9, 120, 44, 0.3, 0.3)), 0.3)
        s.at(q + 0.5, C('chh', lambda: hat(0.8)), 0.1, -0.3)
        if q % 2 == 1: s.at(q, C('csn', lambda: snare(0.9, 190, 0.18)), 0.26, 0.1)
    for b in range(0, nb, 8):   # brass stabs: dun-dun ... dun-dun-DUNNN
        for bt, ch, ln in ((0, ['D4', 'F4', 'A4'], .4), (0.75, ['D4', 'F4', 'A4'], .4), (4, ['Bb3', 'D4', 'F4'], .4), (4.75, ['C4', 'E4', 'G4'], .4), (5.5, ['C#4', 'E4', 'A4'], 1.2)):
            s.at(b + bt, C(('cs', tuple(ch), ln), lambda: sum(brass(nf(n), ln, 1.0, 1.4) for n in ch) / 2.0), 0.4)
    t = T(dur + 0.3); tr_ = np.sin(2 * np.pi * nf('A5') * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t))
    s.buf[:, :len(tr_)] += np.stack([tr_, tr_])[:, :s.buf.shape[1]] * 0.025
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.1)


# ---------------- tension: closer, almost, almost, almost (heartbeat + rising drone) ----------------
def tension(dur):
    s = Seq(60, dur)
    for t0 in np.arange(0, dur, 0.7):
        s.sec(t0, C('tk1', lambda: kick(0.9, 80, 36, 0.35, 0.1)), 0.46)
        s.sec(t0 + 0.22, C('tk2', lambda: kick(0.6, 72, 34, 0.3, 0.05)), 0.32)
    t = T(dur + 0.3); f = nf('D3') * 2 ** (t / max(dur, 0.5) * 0.6)
    dr = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.498) / SR)
    dr *= (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.minimum(1, t / 0.6)
    s.buf[:, :len(dr)] += np.stack([dr, dr])[:, :s.buf.shape[1]] * 0.07
    d = pad([nf('D2'), nf('A2')], dur + 0.5, 0.6, 400, 0.6, 0.4)
    s.buf[:, :len(d)] += np.stack([d, d])[:, :s.buf.shape[1]] * 0.3
    return norm(reverb(s.out().mean(axis=0), 1.4, 0.22), 0.08)


# ---------------- tender: he was lonely (A minor music box + strings) ----------------
def tender(dur):
    s = Seq(70, dur)
    prog = [(0, ['A2', 'E3', 'A3', 'C4']), (2, ['F2', 'C3', 'F3', 'A3']), (4, ['C3', 'G3', 'C4', 'E4']), (6, ['G2', 'D3', 'G3', 'B3'])]
    for i, (bt, ch) in enumerate(prog):
        s.at(bt, C(('tp', i), lambda: pad([nf(n) for n in ch], 2 * s.spb + 0.8, 0.55, 1500, 0.5, 0.7)), 0.46)
    for bt, nm, ln in ((0, 'E5', 1), (1, 'C5', .5), (1.5, 'B4', .5), (2, 'A4', 1.5), (3.5, 'C5', .5), (4, 'G5', 1), (5, 'E5', 1), (6, 'D5', 2)):
        s.at(bt, C(('tm', nm), lambda: bell(nf(nm), 1.6, 0.75, 0.5)), 0.4, -0.15)
    for bt, nm in ((0.5, 'A3'), (2.5, 'F3'), (4.5, 'C4'), (6.5, 'G3')):
        s.at(bt, C(('tc', nm), lambda: pluck(nf(nm), 1.0, 0.6, 0.998, 0.4, 2)), 0.2, 0.3)
    return norm(reverb(s.out().mean(axis=0), 2.2, 0.3), 0.075)


# ---------------- victory: the town chants (stomp-stomp-clap, a brass hit, D major, 104 bpm) ----------------
def victory(dur):
    s = Seq(104, dur)
    s.sec(0, C('vcr', lambda: crash(0.9, 2.2)), 0.32)
    s.sec(0, C('vti', lambda: timpani(nf('D2'), 1.0, 1.2)), 0.42)
    s.sec(0, C('vch', lambda: sum(brass(nf(n), 1.2, 1.0, 1.5) for n in ['D3', 'A3', 'D4', 'F#4', 'A4']) / 2.6), 0.55)
    nb = int(dur / s.spb) + 2
    for q in range(0, nb, 2):
        s.at(q, C('vk', lambda: kick(1.0, 100, 40, 0.38, 0.2)), 0.4)
        s.at(q + 0.5, C('vk', lambda: kick(1.0, 100, 40, 0.38, 0.2)), 0.36)
        s.at(q + 1, C('vcl', lambda: clap(1.0)), 0.36, 0.1)
    p = pad([nf('D3'), nf('F#3'), nf('A3'), nf('D4')], dur + 0.4, 0.5, 2600, 0.2, 0.5)
    s.buf[:, :len(p)] += np.stack([p, p])[:, :s.buf.shape[1]] * 0.16
    return norm(reverb(s.out().mean(axis=0), 1.4, 0.2), 0.1)


# ---------------- outro: carried across (the adventure hook in warm brass, a last chord) ----------------
def outro(dur):
    s = Seq(96, dur)
    for bt, nm, ln in ((0, 'D5', .5), (.5, 'G5', .5), (1, 'A5', .5), (1.5, 'B5', 1), (2.5, 'A5', .5), (3, 'G5', 2)):
        s.at(bt, C(('om', nm, ln), lambda: brass(nf(nm), ln * s.spb * 0.95, 0.9, 1.1)), 0.38, -0.1)
    for i, (root, ch) in enumerate((('G2', ['G3', 'B3', 'D4']), ('C2', ['E3', 'G3', 'C4']), ('G2', ['G3', 'B3', 'D4', 'G4']))):
        bt = (0, 1.5, 3)[i]; ln = (1.5, 1.5, 3.0)[i]
        s.at(bt, C(('ob', root), lambda: bassp(nf(root), 0.6, 1.0)), 0.5)
        s.at(bt, C(('op', i), lambda: pad([nf(n) for n in ch], ln * s.spb + 0.6, 0.6, 2200, 0.15, 0.6)), 0.4)
        s.at(bt, C(('omr', i), lambda: sum(marimba(nf(n) * 2, 0.4, 0.8) for n in ch) / 2.4), 0.26, 0.25)
    s.at(3, C('ocr', lambda: crash(0.7, 2.0)), 0.18)
    s.at(3, C('oti', lambda: timpani(nf('G1') * 2, 0.8, 1.2)), 0.3)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.24), 0.085)


SECTIONS = {'jungle': jungle, 'cluck': cluck, 'parade': parade, 'chase': chase, 'tension': tension, 'tender': tender,
            'victory': victory, 'jungle2': jungle2, 'outro': outro}
