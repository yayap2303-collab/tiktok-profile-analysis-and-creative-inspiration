"""Music for 'In this town, every time someone says your name, you grow one inch' (Tallbury). All melodies original.
A bouncy whistled town theme (G major), a tiny music-box tune for the boy nobody names (E minor), a snare-roll climb
up to the table, a stomp-and-clap build locked to the kids' chant (150 bpm), a stadium anthem on the same grid whose
key climbs a whole step every bar while Huss grows (D, E, F#, G#, then A at 'tallest'), an uh-oh sting under the chant
nobody can stop, an airy above-the-clouds pad that ends unresolved, and an endless Shepard riser for the last growth.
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

    def loops(self, length):
        k = 0
        while self.shift + k * length * self.spb < self.dur: yield k * length; k += 1

    def out(self):
        return self.buf[:, :int(self.dur * SR)]


def norm(y, rms):
    return y * (rms / (float(np.sqrt(np.mean(y ** 2))) + 1e-9))


def tr(name, semis):
    return nf(name) * 2 ** (semis / 12)


def pizz(f, dur=0.35, vel=1.0):
    return pluck(f, dur + 0.1, vel, damp=0.993, bright=0.45, seed=int(f) + 3)


def bassp(f, dur=0.45, vel=1.0):
    y = pluck(f, dur + 0.1, vel, damp=0.997, bright=0.25, seed=int(f))
    return lp(y, 900) * 2.2


def musicbox(f, dur=1.2, vel=1.0):
    return bell(f, dur, vel, 0.55)


# ---------------- main: Tallbury, where everybody grows (G major, 116 bpm, whistled) ----------------
MPROG = [('G2', ['B3', 'D4', 'G4']), ('C3', ['C4', 'E4', 'G4']), ('E2', ['B3', 'E4', 'G4']), ('D2', ['A3', 'D4', 'F#4'])]
MMEL = [(0, 'G4', .5), (.5, 'B4', .5), (1, 'D5', .75), (2, 'B4', .5), (2.5, 'C5', .5), (3, 'D5', 1),
        (4, 'E5', .5), (4.5, 'D5', .5), (5, 'C5', .5), (5.5, 'G4', .5), (6, 'A4', 1.5),
        (8, 'G4', .5), (8.5, 'B4', .5), (9, 'D5', .75), (10, 'G5', .5), (10.5, 'F#5', .5), (11, 'E5', 1),
        (12, 'D5', .5), (12.5, 'E5', .25), (12.75, 'F#5', .25), (13, 'G5', 1.4)]


def main(dur):
    s = Seq(116, dur)
    for b in s.loops(16):
        for i, (root, ch) in enumerate(MPROG):
            bb = b + i * 4
            for q, nm in enumerate([root, root, root.replace('2', '3') if '2' in root else root, root]):
                s.at(bb + q, C(('mb', nm), lambda: bassp(nf(nm), 0.4, 0.9)), 0.55)
            for q in (0.5, 1.5, 2.5, 3.5):
                s.at(bb + q, C(('mc', i), lambda: sum(marimba(nf(n), 0.3, 0.8) for n in ch) / 2.2), 0.5, 0.2)
            for q in (0, 2): s.at(bb + q, C('mk', lambda: kick(0.6, 120, 46, 0.3, 0.2)), 0.32)
            for q in (1, 3): s.at(bb + q, C('mcl', lambda: clap(0.6)), 0.16, 0.1)
            for q in range(8): s.at(bb + q * 0.5, C('msh', lambda: shaker(0.5)), 0.08 if q % 2 else 0.05, -0.3)
        for bt, nm, ln in MMEL:
            s.at(b + bt, C(('mw', nm, ln), lambda: whistle(nf(nm), ln * s.spb, 1.0)), 0.5, -0.1)
            if b >= 16 and ln >= 0.75: s.at(b + bt, C(('mg', nm), lambda: bell(nf(nm) * 2, 0.9, 0.6)), 0.14, 0.3)
        s.at(b + 13, C('mup', lambda: bell(nf('G6'), 0.8, 0.7)), 0.12, 0.3)    # a little 'boing' sparkle on the rising end
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.1)


# ---------------- small: nobody says my name (E minor music box, 84 bpm) ----------------
def small(dur):
    s = Seq(84, dur)
    p1 = pad([nf('E3'), nf('B3'), nf('G4')], dur + 0.6, 0.45, 900, 0.6, 0.6)
    s.buf[:, :len(p1)] += np.stack([p1, p1])[:, :s.buf.shape[1]] * 0.16
    prog = [('E2', ['E4', 'G4', 'B4']), ('C2', ['C4', 'E4', 'G4']), ('A1', ['A3', 'C4', 'E4']), ('B1', ['B3', 'D#4', 'F#4'])]
    mel = [(0, 'B5', 1), (1, 'E6', .5), (1.5, 'D6', .5), (2, 'B5', 1.5), (4, 'C6', .5), (4.5, 'B5', .5), (5, 'G5', 1.5),
           (8, 'A5', 1), (9, 'C6', .5), (9.5, 'B5', .5), (10, 'A5', .75), (11, 'F#5', .5), (11.5, 'D#5', .5), (12, 'E5', 2)]
    for b in s.loops(16):
        for i, (root, ch) in enumerate(prog):
            bb = b + i * 4
            s.at(bb, C(('sb', root), lambda: bassp(nf(root), 1.4, 0.7)), 0.4)
            for q in (1, 2, 3): s.at(bb + q, C(('sp', i), lambda: sum(pizz(nf(n), 0.3, 0.7) for n in ch) / 2.4), 0.32, 0.2)
        for bt, nm, ln in mel: s.at(b + bt, C(('sm', nm), lambda: musicbox(nf(nm), 1.4, 0.9)), 0.42, -0.15)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.24), 0.075)


# ---------------- plan: up on the table (D major snare roll + climbing brass, 132 bpm) ----------------
def plan(dur):
    s = Seq(132, dur)
    n = int(dur / s.spb * 4) + 1
    for q in range(n):     # a sixteenth-note roll that swells
        v = 0.25 + 0.75 * q / n
        s.at(q * 0.25, C(('pr', round(v, 2)), lambda: snare(v, 210, 0.12)), 0.18 * v, 0.15)
    for i, nm in enumerate(['D3', 'E3', 'F#3', 'G3', 'A3', 'B3', 'C#4', 'D4']):
        s.at(i * 0.75, C(('pb', nm), lambda: brass(nf(nm), 0.75 * s.spb + 0.05, 1.0, 0.9) + brass(nf(nm) / 2, 0.75 * s.spb + 0.05, 1.0, 0.6) * 0.6), 0.42 + 0.04 * i)
        s.at(i * 0.75, C(('pt', nm), lambda: timpani(nf(nm) / 2, 0.8, 0.7)), 0.25)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.18), 0.1)


# ---------------- build: the kid joins, then the table, then the school (150 bpm; beat 6 = the kids' chant) ----------------
BUILD_SHIFT = -0.1     # 'school' starts 2.30 s into this section = beat 6 at 150 bpm


def build(dur):
    s = Seq(150, dur, shift=BUILD_SHIFT)
    for q in range(12):
        s.at(q, C('bk', lambda: kick(0.9, 130, 44, 0.32, 0.35)), 0.34 + 0.02 * q)
        if q >= 4 and q % 2 == 1: s.at(q, C('bc', lambda: clap(0.9)), 0.22)
        if q >= 4: s.at(q, C(('bb', q >= 8), lambda: sub808(nf('A1' if q >= 8 else 'D2'), 0.32, 0.9)), 0.34)
        if q >= 6: s.at(q + 0.5, C('bh', lambda: hat(0.7)), 0.1, -0.3)
        if q >= 8:
            nm = ['A3', 'C#4', 'E4', 'A4'][q - 8]
            s.at(q, C(('bs', nm), lambda: brass(nf(nm), 0.3, 1.0, 1.1)), 0.34, 0.15)
    d = pad([nf('D2'), nf('A2'), nf('D3')], dur + 0.6, 0.5, 600, 1.2, 0.3)
    s.buf[:, :len(d)] += np.stack([d, d])[:, :s.buf.shape[1]] * 0.3 * np.linspace(0.4, 1.0, s.buf.shape[1])[None, :len(d)] if len(d) <= s.buf.shape[1] else 0
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.1)


# ---------------- anthem: the whole town (stadium march, 150 bpm on the crowd's grid; the key climbs while Huss grows) ----------------
ANTHEM_SHIFT = 0.4     # beat 0 a beat after 'town', so 'tallest' falls on beat 20 (a downbeat)
KEYS = [(0, 0), (8, 2), (12, 4), (16, 6), (20, 7)]   # (beat, semitones above D): D, E, F#, G#, then A at 'tallest'
RIFF = [(0, 'A4', .5), (.5, 'D5', .5), (1, 'F#5', 1), (2, 'E5', .5), (2.5, 'D5', .5), (3, 'E5', 1),
        (4, 'A4', .5), (4.5, 'D5', .5), (5, 'F#5', .5), (5.5, 'A5', 1.5), (7, 'F#5', .5), (7.5, 'E5', .5)]


def key_at(b):
    k = 0
    for bt, sm in KEYS:
        if b >= bt: k = sm
    return k


def anthem(dur):
    s = Seq(150, dur, shift=ANTHEM_SHIFT)
    hit = lambda sm, ln: sum(brass(tr(n, sm), ln, 1.0, 1.3) for n in ['D3', 'A3', 'D4', 'F#4']) / 2.6
    s.at(-1, C(('ah', 0), lambda: hit(0, 0.5)), 0.6); s.at(-1, C('acr', lambda: crash(0.9, 2.4)), 0.26)
    s.at(-1, C(('ati', 0), lambda: timpani(tr('D2', 0), 1.0, 1.0)), 0.4)
    nb = int((dur - ANTHEM_SHIFT) / s.spb) + 1
    for q in range(nb):
        sm = key_at(q)
        s.at(q, C('ak', lambda: kick(1.0, 140, 45, 0.35, 0.4)), 0.4)
        if q % 2 == 1:
            s.at(q, C('acl', lambda: clap(1.0)), 0.24, 0.1); s.at(q, C('asn', lambda: snare(0.9, 200, 0.18)), 0.18, -0.1)
        s.at(q + 0.5, C('ahh', lambda: hat(0.8)), 0.1, -0.3)
        s.at(q, C(('ab', sm), lambda: sub808(tr('D2', sm), 0.36, 1.0)), 0.36)
        s.at(q + 0.5, C(('ab2', sm), lambda: sub808(tr('D2', sm), 0.2, 0.8)), 0.22)
    for bt, sm in KEYS:     # each new key: a crash, a timpani hit and a held brass chord
        s.at(bt, C('acr', lambda: crash(0.9, 2.4)), 0.22)
        s.at(bt, C(('ati', sm), lambda: timpani(tr('D2', sm), 1.0, 1.0)), 0.36)
        ln = (4 if bt < 20 else 8) * s.spb
        if bt > 0: s.at(bt, C(('ach', sm, round(ln, 2)), lambda: hit(sm, ln)), 0.36)
    s.at(0, C(('ach', 0, 8), lambda: hit(0, 8 * s.spb)), 0.34)
    for bt, nm, ln in RIFF:      # the riff in D, then in A for the arrival
        s.at(bt, C(('ar', nm, ln, 0), lambda: brass(nf(nm), ln * s.spb, 1.0, 1.4)), 0.42, -0.1)
        s.at(20 + bt, C(('ar', nm, ln, 7), lambda: brass(tr(nm, 7), ln * s.spb, 1.0, 1.5)), 0.46, -0.1)
    for bt, sm in KEYS[1:4]:     # while growing: a rising arpeggio per bar
        for j, n in enumerate(['D4', 'F#4', 'A4', 'D5']):
            s.at(bt + j, C(('aa', n, sm), lambda: brass(tr(n, sm), 0.9 * s.spb, 1.0, 1.3)), 0.4, -0.1)
    for j in range(4):           # tom fill into 'tallest'
        s.at(19 + j * 0.25, C(('atm', j), lambda: tom(150 - j * 18, 1.0, 0.3)), 0.32, (j - 1.5) * 0.3)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.18), 0.12)


# ---------------- tension: nobody knows how to stop a chant (D minor, on the chant's 150 bpm grid) ----------------
def tension(dur):
    s = Seq(150, dur)
    low = lambda a, b: lp(brass(nf(a), 0.5, 1.0, 0.5) + brass(nf(b), 0.5, 1.0, 0.5), 1300) * 1.4
    s.at(0, C('t1', lambda: low('D2', 'A2')), 0.6); s.at(0, C('tt1', lambda: timpani(nf('D2'), 1.0, 1.2)), 0.4)
    s.at(2, C('t2', lambda: low('D#2', 'A#2')), 0.6); s.at(2, C('tt2', lambda: timpani(nf('D#2'), 1.0, 1.0)), 0.4)
    for i, nm in enumerate(['D3', 'D#3', 'E3', 'F3', 'F#3', 'G3', 'G#3', 'A3']):
        s.at(i * 0.5, C(('tp', nm), lambda: pizz(nf(nm), 0.25, 1.0)), 0.34, 0.25)
    tr_ = pad([nf('D5'), nf('D#5')], dur + 0.3, 0.5, 3000, 0.3, 0.2) * (1 + 0.6 * np.sin(2 * np.pi * 9 * T(dur + 0.3)))
    s.buf[:, :len(tr_)] += np.stack([tr_, tr_])[:, :s.buf.shape[1]] * 0.1
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.1)


# ---------------- sky: above the clouds (A major, airy, 80 bpm; ends on E, unresolved) ----------------
def sky(dur):
    s = Seq(80, dur)
    prog = [(0, ['A3', 'C#4', 'E4', 'B4']), (2, ['F#3', 'A3', 'C#4', 'E4']), (4, ['D3', 'F#3', 'A3', 'E4']), (6, ['E3', 'G#3', 'B3', 'D4'])]
    for i, (bt, ch) in enumerate(prog):
        ln = (2 if i < 3 else 3) * s.spb + 0.6
        p = pad([nf(n) for n in ch], ln, 0.55, 2200, 0.5, 0.5)
        s.at(bt, C(('kp', i), lambda: p), 0.5)
        arp = ch + [ch[1].replace('3', '5').replace('4', '5'), ch[2].replace('3', '5').replace('4', '5')]
        for j in range(4 if i < 3 else 6):
            nm = arp[j % len(arp)]; f = nf(nm) * (2 if nf(nm) < 500 else 1)
            s.at(bt + j * 0.5, C(('ka', nm, f), lambda: pluck(f, 0.9, 0.8, 0.998, 0.75, 9)), 0.26, (j % 3 - 1) * 0.4)
    for bt, nm, ln in [(0, 'E5', 1.5), (1.5, 'F#5', .5), (2, 'A5', 1.5), (3.5, 'G#5', .5), (4, 'F#5', 1), (5, 'E5', 1), (6, 'B4', 1.5)]:
        s.at(bt, C(('kf', nm), lambda: flute(nf(nm), ln * s.spb + 0.1, 0.9)), 0.38, -0.1)
    s.at(0, C('kc', lambda: chime(nf('A5'), 3.0, 0.6)), 0.1, 0.3)
    return norm(reverb(s.out().mean(axis=0), 2.4, 0.3), 0.08)


# ---------------- riser: oh no, no, no (an endless Shepard-Risset climb with a swelling roll) ----------------
def riser(dur):
    t = T(dur); n = len(t); y = np.zeros(n); N = 8; rate = 0.42; c = N / 2; sig = 1.25
    for i in range(N):
        o = (i + rate * t) % N
        f = 32.7 * 2 ** o
        a = np.exp(-0.5 * ((o - c) / sig) ** 2)
        ph = 2 * np.pi * np.cumsum(f) / SR
        y += a * (np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph))
    y = y / N * np.minimum(1, t / 0.15)
    roll = np.zeros(n); k = 0; tt = 0.0
    while tt < dur:
        v = 0.3 + 0.7 * min(1.0, tt / dur)
        sn = snare(v, 220, 0.1); i0 = int(tt * SR); m = min(len(sn), n - i0)
        if m > 0: roll[i0:i0 + m] += sn[:m] * v
        k += 1; tt = k * max(0.045, 0.11 - 0.02 * tt)
    out = np.stack([y, y]) + pan(roll * 0.35, 0.15)
    return norm(reverb(out, 1.2, 0.2), 0.1)


SECTIONS = {'main': main, 'small': small, 'plan': plan, 'build': build, 'anthem': anthem, 'tension': tension, 'sky': sky, 'riser': riser}
