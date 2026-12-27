"""Music for 'In this town, Santa stays exactly ten seconds at every house... at mine, he never left' (Jinglehill). All
melodies original, no carols: a sprinting xylophone and sleigh bells for the ten-second visits, a lazy bossa for Santa on
the couch, a ticking minor clock for the town that waits, sneaky plucks for the failed plans, a heroic build for the suit,
a galloping brass ride, a tuba that gets stuck, a cowbell party, a music box, a beach ukulele and a celesta for the last gift.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, piano, tuba, xylo, mix2, rim, roll, tension, riser

_cache = {}


def C(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]


def cowbell(vel=1.0):
    t = T(0.22); y = np.sign(np.sin(2 * np.pi * 562 * t)) + np.sign(np.sin(2 * np.pi * 845 * t))
    return bp(y, 600, 4200) * np.exp(-t / 0.055) * vel * 0.4


def tick(hi=True, vel=1.0):
    t = T(0.05); f = 2300 if hi else 1500
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) + 0.3 * np.sin(2 * np.pi * f * 1.7 * t) * np.exp(-t / 0.003)) * vel


def mbox(f, dur=1.4, vel=1.0):
    """a small music box"""
    return mix2(bell(f * 2, dur, vel, 0.5) * 0.8, 0.25 * bell(f * 4, dur * 0.5, vel, 0.3))


# ---------------- ten seconds a house (G major, 184 bpm) ----------------
def jolly(dur):
    s = Seq(184, dur); nb = int(dur / s.spb) + 2
    prog = [('G2', ['G4', 'B4', 'D5']), ('G2', ['G4', 'B4', 'D5']), ('C2', ['G4', 'C5', 'E5']), ('G2', ['G4', 'B4', 'D5']), ('A2', ['A4', 'C5', 'E5']), ('D2', ['F#4', 'A4', 'D5']), ('G2', ['G4', 'B4', 'D5']), ('D2', ['F#4', 'A4', 'C5'])]
    for q in range(nb):
        root, ch = prog[(q // 2) % 8]
        s.at(q, C(('jb', root, q % 2), lambda: bassp(nf(root) * (1.5 if q % 2 else 1), 0.24, 1.0)), 0.44)
        s.at(q + 0.5, C(('jc', root), lambda: oompah([nf(n) for n in ch], 0.1, 1.0)), 0.3, -0.25)
        s.at(q, C('js', lambda: sleigh(1.0, seed=3)), 0.2, 0.3); s.at(q + 0.5, C('js2', lambda: sleigh(0.7, seed=4)), 0.14, 0.3)
        s.at(q, C(('jt', q % 2), lambda: tick(q % 2 == 0)), 0.16, -0.4)
        if q % 2 == 1: s.at(q, C('jsn', lambda: snare(0.5, 230, 0.1)), 0.16, 0.1)
    mel = [(0, 'D5'), (.5, 'G5'), (1, 'F#5'), (1.5, 'E5'), (2, 'D5'), (3, 'B4'), (4, 'C5'), (4.5, 'E5'), (5, 'D5'), (5.5, 'C5'), (6, 'B4'), (6.5, 'D5'), (7, 'G5'), (8, 'A5'), (8.5, 'E5'), (9, 'C5'), (9.5, 'E5'), (10, 'A5'), (10.5, 'F#5'), (11, 'D5'),
           (12, 'G5'), (12.5, 'B5'), (13, 'A5'), (13.5, 'F#5'), (14, 'G5'), (15, 'D6')]
    for b in range(0, nb, 16):
        for bt, nm in mel:
            s.at(b + bt, C(('jm', nm), lambda: xylo(nf(nm) * 2, 0.24, 1.0)), 0.26, 0.15); s.at(b + bt, C(('jp', nm), lambda: pluck(nf(nm), 0.22, 1.0, damp=0.985, bright=0.6, seed=int(nf(nm)) % 91)), 0.24, -0.1)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.13), 0.1)


# ---------------- Santa on my couch (a very lazy bossa, Eb major, 122 bpm) ----------------
def lounge(dur):
    s = Seq(122, dur); nb = int(dur / s.spb) + 2
    prog = [('Eb2', ['G3', 'D4', 'F4', 'Bb4']), ('C2', ['Eb4', 'G4', 'Bb4', 'D5']), ('F2', ['Ab3', 'C4', 'Eb4', 'G4']), ('Bb1', ['Ab3', 'D4', 'G4', 'C5'])]
    for bar in range(nb // 4 + 1):
        root, ch = prog[bar % 4]; b = bar * 4
        for o, m, g in ((0, 1, .5), (1.5, 1.5, .34), (2, 1.5, .4), (3.5, 1, .34)): s.at(b + o, C(('lb', root, m), lambda: bassp(nf(root) * m, 0.42, 1.0)), g)
        for o in (0, .75, 1.5, 2.5, 3.25): s.at(b + o, C(('lg', root), lambda: sum(np.pad(pluck(nf(n), 0.36, 0.9, damp=0.993, bright=0.35, seed=i + 5), (int(i * .006 * SR), int((3 - i) * .006 * SR))) for i, n in enumerate(ch)) / 2.4), 0.26, -0.25)
        for o in (0, 1.5, 3): s.at(b + o, C('lr', lambda: rim(1.0)), 0.2, 0.3)
        for o in np.arange(0, 4, .5): s.at(b + o, C(('lsh', o % 1), lambda: shaker(0.8 if o % 1 == 0 else 0.5)), 0.12, 0.4)
    mel = [(0.5, 'Bb4', .5), (1, 'D5', 1.4), (2.5, 'C5', .5), (3, 'Bb4', .9), (4, 'G4', 1.6), (6, 'Bb4', .5), (6.5, 'C5', .5), (7, 'Eb5', 1), (8, 'D5', .5), (8.5, 'C5', 1.4), (10, 'Ab4', .5), (10.5, 'C5', .5), (11, 'Eb5', .9), (12, 'D5', 1), (13, 'F5', .5), (13.5, 'D5', .5), (14, 'Bb4', 1.7)]
    for b in range(0, nb, 16):
        for bt, nm, ln in mel: s.at(b + bt, C(('lm', nm, ln), lambda: mix2(flute(nf(nm), ln * s.spb * 0.95, 0.9), 0.35 * brass(nf(nm) / 2, ln * s.spb * 0.9, 0.7, 0.5))), 0.4, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.18), 0.092)


# ---------------- the whole town still waiting (E minor, a clock, 120 bpm) ----------------
def cold(dur):
    s = Seq(120, dur); nb = int(dur / s.spb) + 2; t = T(dur + 0.3)
    y = sum((2 * ((nf(n) * (1 + d) * t) % 1.0) - 1) for n, d in (('E3', 0), ('B3', .002), ('G3', -.002), ('E2', 0))) / 4
    bed(s, lp(y, 700) * np.minimum(1, t / 0.5) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t)), 0.16)
    for q in range(nb):
        s.at(q, C(('ct', q % 2), lambda: tick(q % 2 == 0, 1.0)), 0.5, 0.25 if q % 2 else -0.25)
        if q % 4 == 0: s.at(q, C('ck', lambda: kick(0.9, 72, 36, 0.4, 0.05)), 0.4)
    for bt, nm in ((0, 'B5'), (1, 'G5'), (2, 'E5'), (3, 'F#5'), (4, 'G5'), (5, 'E5'), (6, 'B4'), (8, 'C6'), (9, 'G5'), (10, 'E5'), (11, 'D#5'), (12, 'E5')): s.at(bt, C(('cm', nm), lambda: mbox(nf(nm) / 2, 1.6, 1.0)), 0.3, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.26), 0.09)


# ---------------- my plans (sneaky plucks, A minor, 138 bpm) ----------------
def sneaky(dur):
    s = Seq(138, dur); nb = int(dur / s.spb) + 2; ln = ['A2', 'E3', 'C3', 'E3', 'F2', 'C3', 'E2', 'B2']
    for q in range(nb):
        nm = ln[q % 8]; s.at(q, C(('sb', nm), lambda: reed(nf(nm), 0.16, 1.0)), 0.4, -0.1); s.at(q + 0.5, C('sr', lambda: rim(0.8)), 0.16, 0.3)
        if q % 2 == 0: s.at(q, C('sk', lambda: kick(0.7, 100, 44, 0.24, 0.15)), 0.26)
    mel = [(0, 'A4'), (.5, 'C5'), (1, 'B4'), (1.5, 'A4'), (2, 'G#4'), (2.5, 'A4'), (3.5, 'E4'), (4, 'F4'), (4.5, 'A4'), (5, 'C5'), (5.5, 'D5'), (6, 'E5'), (6.5, 'D#5'), (7, 'E5'), (8, 'A5'), (8.5, 'G5'), (9, 'F5'), (9.5, 'E5'), (10, 'D5'), (10.5, 'C5'), (11, 'B4'), (12, 'C5'), (12.5, 'A4'), (13, 'B4'), (13.5, 'G#4'), (14, 'A4')]
    for b in range(0, nb, 16):
        for bt, nm in mel: s.at(b + bt, C(('sm', nm), lambda: mix2(pluck(nf(nm), 0.24, 1.0, damp=0.985, bright=0.6, seed=int(nf(nm)) % 91), 0.5 * xylo(nf(nm), 0.2, 0.7))), 0.4, 0.12)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.14), 0.095)


# ---------------- only one thing left to do ----------------
def hero(dur):
    s = Seq(100, dur); t = T(dur + 0.3); g = np.clip(t / max(dur, 0.1), 0, 1)
    for i, (tt, ch) in enumerate(((0, ['D3', 'A3', 'D4', 'F4']), (0.75, ['Bb2', 'F3', 'D4', 'F4']), (1.25, ['C3', 'G3', 'E4', 'G4']))):
        s.sec(tt, C(('hb', i), lambda: sum(brass(nf(n), 0.7, 1.0, 1.2) for n in ch) / 2.4), 0.5); s.sec(tt, C('ht', lambda: timpani(nf('D2'), 1.0, 1.0)), 0.4)
    s.sec(0, roll(nf('D2'), max(dur, 0.2), 1.0), 0.4); nz = hp(noise(dur + 0.3, 'white', seed=6)[:len(t)], 2500); bed(s, nz * g ** 2, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.24), 0.1)


# ---------------- five hundred houses (a sleigh at full gallop, D major, 172 bpm) ----------------
def gallop(dur):
    s = Seq(172, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('gcr', lambda: crash(0.9, 1.8)), 0.26)
    prog = [('D2', ['F#4', 'A4', 'D5']), ('G2', ['G4', 'B4', 'D5']), ('A2', ['E4', 'A4', 'C#5']), ('D2', ['F#4', 'A4', 'D5'])]
    for q in range(nb):
        root, ch = prog[(q // 4) % 4]
        for o, gg in ((0, .4), (.5, .22), (.75, .28)): s.at(q + o, C(('gt', o), lambda: tom(130 if o == 0 else 190, 1.0, 0.16)), gg * 0.8, -0.2 if o else 0)
        s.at(q, C(('gb', root), lambda: bassp(nf(root), 0.26, 1.0)), 0.46); s.at(q, C('gs', lambda: sleigh(1.0, seed=3)), 0.24, 0.35); s.at(q + 0.5, C('gs2', lambda: sleigh(0.7, seed=4)), 0.16, 0.35)
        s.at(q + 0.5, C(('gc', root), lambda: oompah([nf(n) for n in ch], 0.1, 1.0)), 0.26, -0.3)
    mel = [(0, 'A4', .75), (.75, 'A4', .25), (1, 'D5', 1), (2, 'F#5', .75), (2.75, 'E5', .25), (3, 'D5', 1), (4, 'B4', .5), (4.5, 'D5', .5), (5, 'G5', 1.5), (6.5, 'F#5', .5), (7, 'G5', 1), (8, 'A5', .75), (8.75, 'G5', .25), (9, 'E5', 1), (10, 'C#5', .5), (10.5, 'E5', .5), (11, 'A5', 1), (12, 'F#5', .5), (12.5, 'A5', .5), (13, 'D6', 2)]
    for b in range(0, nb, 16):
        for bt, nm, ln in mel: s.at(b + bt, C(('gm', nm, ln), lambda: brass(nf(nm), ln * s.spb + 0.03, 1.0, 1.5) + 0.5 * brass(nf(nm) / 2, ln * s.spb + 0.03, 1.0, 1.0)), 0.32, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.11)


# ---------------- a little tight ----------------
def squeeze(dur):
    s = Seq(104, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        nm = ['Bb1', 'E2', 'Bb1', 'F2'][q % 4]; s.at(q, C(('qb', nm), lambda: tuba(nf(nm), 0.3, 1.0)), 0.6); s.at(q + 0.5, C(('qt', q % 2), lambda: tick(q % 2 == 0)), 0.3, 0.3)
        s.at(q + 0.5, C(('qx', q % 3), lambda: xylo(nf(['Bb4', 'B4', 'C5'][q % 3]), 0.2, 1.0)), 0.24, -0.2)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.12), 0.09)


# ---------------- everybody got the wrong present (a cowbell party, C major, 128 bpm) ----------------
def funk(dur):
    s = Seq(128, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('fcr', lambda: crash(0.8, 1.8)), 0.24)
    prog = [('C2', ['E4', 'G4', 'Bb4']), ('C2', ['E4', 'G4', 'Bb4']), ('F2', ['Eb4', 'A4', 'C5']), ('G2', ['F4', 'B4', 'D5'])]
    for q in range(nb):
        root, ch = prog[(q // 4) % 4]
        s.at(q, C('fk', lambda: kick(1.0, 130, 46, 0.32, 0.4)), 0.44); s.at(q, C('fcb', lambda: cowbell(1.0)), 0.24, 0.25)
        if q % 2 == 1: s.at(q, C('fs', lambda: snare(1.0, 200, 0.18)), 0.34); s.at(q, C('fc', lambda: clap(0.9)), 0.26, 0.1)
        s.at(q + 0.5, C('fh', lambda: hat(0.7, True)), 0.1, 0.35)
        for o, m, g in ((0, 1, .5), (.75, 1, .3), (1.5 % 1, 2, .3)): s.at(q + o, C(('fb', root, m), lambda: bassp(nf(root) * m, 0.2, 1.0)), g)
        if q % 4 in (0, 2): s.at(q + 0.5, C(('fst', root), lambda: sum(brass(nf(n), 0.1, 1.0, 1.6) for n in ch) / 2), 0.4, -0.2)
    mel = [(0, 'G5', .4), (.5, 'E5', .4), (1, 'G5', .4), (1.5, 'Bb5', .9), (3, 'A5', .4), (3.5, 'G5', .4), (4, 'C6', .8), (5, 'Bb5', .4), (5.5, 'G5', .9), (7, 'E5', .4), (7.5, 'G5', .4), (8, 'A5', .4), (8.5, 'C6', .4), (9, 'A5', .4), (9.5, 'F5', .9), (11, 'G5', .4), (11.5, 'A5', .4), (12, 'B5', .8), (13, 'G5', .4), (13.5, 'A5', .4), (14, 'B5', .4), (14.5, 'D6', .9)]
    for b in range(0, nb, 16):
        for bt, nm, ln in mel: s.at(b + bt, C(('fm', nm, ln), lambda: brass(nf(nm) / 2, ln * s.spb, 1.0, 1.5) + 0.35 * brass(nf(nm), ln * s.spb, 1.0, 1.2)), 0.36, 0.12)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.13), 0.112)


# ---------------- Santa was gone (music box, F major, 92 bpm) ----------------
def home(dur):
    s = Seq(92, dur)
    for i, nm in enumerate(['F3', 'C4', 'A4', 'C4', 'D3', 'A3', 'F4', 'A3', 'Bb2', 'F3', 'D4', 'F3', 'C3', 'G3', 'E4', 'G3']): s.at(i * 0.5, C(('ha', nm), lambda: mbox(nf(nm) / 2, 1.2, 0.8)), 0.22, -0.2)
    for bt, nm in ((0, 'C5'), (1, 'A4'), (1.5, 'C5'), (2, 'F5'), (3, 'E5'), (4, 'D5'), (5, 'C5'), (5.5, 'Bb4'), (6, 'A4'), (7, 'G4'), (8, 'F4')): s.at(bt, C(('hm', nm), lambda: mbox(nf(nm), 1.6, 1.0)), 0.34, 0.12)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.28), 0.085)


# ---------------- a thousand years (a beach, C major, 118 bpm) ----------------
def beach(dur):
    s = Seq(118, dur); nb = int(dur / s.spb) + 2; prog = [('C2', ['G4', 'C4', 'E4', 'C5']), ('F2', ['A4', 'C4', 'F4', 'A4']), ('G2', ['G4', 'D4', 'G4', 'B4']), ('C2', ['G4', 'C4', 'E4', 'C5'])]
    for q in range(nb):
        root, ch = prog[(q // 2) % 4]
        s.at(q, C(('bu', root), lambda: uke(ch, 0.34, 1.0)), 0.32, -0.25); s.at(q + 0.5, C(('bu2', root), lambda: uke(ch, 0.2, 0.8, True)), 0.24, -0.25)
        if q % 2 == 0: s.at(q, C(('bb', root), lambda: bassp(nf(root), 0.4, 1.0)), 0.46)
        s.at(q + 0.5, C('bs', lambda: shaker(0.8)), 0.14, 0.35)
    for bt, nm in ((0, 'E5'), (.5, 'G5'), (1, 'C6'), (1.75, 'A5'), (2.5, 'G5'), (3, 'E5'), (3.5, 'F5'), (4, 'G5'), (4.75, 'B5'), (5.5, 'D6'), (6, 'C6'), (7, 'G5'), (8, 'E6')): s.at(bt, C(('bm', nm), lambda: steeldrum(nf(nm), 0.6, 1.0)), 0.34, 0.15)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.1)


# ---------------- one last present (celesta, A major, rising) ----------------
def magic(dur):
    s = Seq(112, dur); nb = int(dur / s.spb) + 2; t = T(dur + 0.3)
    bed(s, pad([nf(n) for n in ('A3', 'E4', 'A4', 'C#5')], dur + 0.3, 1.0, 1800, 0.4, 0.3)[:len(t)], 0.2)
    ar = ['A4', 'C#5', 'E5', 'A5', 'F#4', 'A4', 'D5', 'F#5', 'G#4', 'B4', 'E5', 'G#5', 'A4', 'C#5', 'E5', 'A5']
    for i in range(nb * 4): nm = ar[i % 16]; s.at(i * 0.25, C(('ma', nm), lambda: bell(nf(nm) * 2, 0.8, 0.8, 0.5)), 0.2 + 0.1 * min(1, i / 16), 0.4 * np.sin(i * 0.9))
    for bt, nm, ln in ((0, 'E5', 1), (1, 'A5', 1), (2, 'F#5', .5), (2.5, 'G#5', .5), (3, 'A5', .9), (4, 'B5', .5), (4.5, 'C#6', 1.5)): s.at(bt, C(('mm', nm, ln), lambda: flute(nf(nm), ln * s.spb, 0.9)), 0.36, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.9, 0.28), 0.095)


def hired(dur):
    s = Seq(132, dur); s.sec(0, C('icr', lambda: crash(1.0, 2.0)), 0.3)
    for tt, ch, ln in ((0, ['G3', 'C4', 'E4'], .12), (.17, ['G3', 'C4', 'E4'], .12), (.34, ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], .9)):
        s.sec(tt, C(('ib', tt), lambda: sum(brass(nf(n), ln, 1.0, 1.6) for n in ch) / 2.4), 0.6); s.sec(tt, C('it', lambda: timpani(nf('C2'), 1.0, 0.9)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.12)


def elves(dur):
    return jolly(dur) * 0.9


SECTIONS = {'jolly': jolly, 'lounge': lounge, 'cold': cold, 'sneaky': sneaky, 'hero': hero, 'gallop': gallop, 'squeeze': squeeze, 'tension': tension, 'riser': riser, 'funk': funk, 'home': home, 'beach': beach, 'magic': magic, 'hired': hired, 'elves': elves}
