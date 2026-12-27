"""Music for 'In this town, everyone has seen the movie... except me' (Reelwood). All melodies original, nothing from any film:
a brass premiere march, a chromatic chase, a calm ukulele that gets a door in the face, a pizzicato kitchen waltz, a school
xylophone, a music-box lullaby, a western stand-off with a baby, a flying theme, a bucket oompah, a sneaky typewriter, trailer
hits for Sunday, a red-carpet disco, a cinema organ, the tension, a sprint, a choir of relief, horror stabs, detective brushes
and a villain's organ.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, piano, twang, tuba, xylo, mix2, rim, roll, tension, riser

_cache = {}


def C(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]


def tick(hi=True, vel=1.0):
    t = T(0.05); f = 2300 if hi else 1500
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) + 0.3 * np.sin(2 * np.pi * f * 1.7 * t) * np.exp(-t / 0.003)) * vel


def mbox(f, dur=1.4, vel=1.0):
    return mix2(bell(f * 2, dur, vel, 0.5) * 0.8, 0.25 * bell(f * 4, dur * 0.5, vel, 0.3))


def pz(nm, seed=0, d=0.26):
    return pluck(nf(nm), d, 1.0, damp=0.985, bright=0.6, seed=int(nf(nm) + seed) % 91)


def chord(notes, d, b=1.4):
    return sum(brass(nf(n), d, 1.0, b) for n in notes) / 2.4


def organ(f, dur, vel=1.0):
    t = T(dur); y = sum(a * np.sin(2 * np.pi * f * r * t * (1 + 0.0015 * np.sin(2 * np.pi * 6.1 * t))) for r, a in ((0.5, .5), (1, 1.0), (2, .6), (3, .32), (4, .3), (6, .14), (8, .12)))
    return y * np.minimum(1, t / 0.02) * np.clip((dur - t) / 0.05, 0, 1) * vel * 0.4


def aah(freqs, dur, vel=1.0):
    """a small choir on 'aah'"""
    t = T(dur); y = np.zeros_like(t); r = np.random.default_rng(3)
    for f in freqs:
        for k in range(4): ph = np.cumsum(f * (1 + float(r.uniform(-.006, .006)) + 0.007 * np.sin(2 * np.pi * float(r.uniform(4.6, 6.0)) * t + k))) / SR + k * 0.23; y += 2 * (ph % 1.0) - 1
    z = bp(y, 620, 1000) * 1.3 + bp(y, 1050, 1500) * 0.8 + bp(y, 2500, 3300) * 0.25 + lp(y, 420) * 0.4
    return z / (len(freqs) * 3) * np.minimum(1, t / 0.12) * np.clip((dur - t) / 0.25, 0, 1) * vel


# ---------------- opening night (a brass march, Bb major, 150 bpm) ----------------
def premiere(dur):
    s = Seq(150, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('pcr', lambda: crash(1.0, 2.0)), 0.3); s.sec(0, C('pbr', lambda: chord(('Bb1', 'F2', 'Bb2', 'D3'), 0.62, 1.8)), 0.62)
    prog = [('Bb1', ['D4', 'F4', 'Bb4']), ('Eb2', ['Eb4', 'G4', 'Bb4']), ('F2', ['F4', 'A4', 'C5']), ('Bb1', ['D4', 'F4', 'Bb4'])]
    for q in range(nb):
        root, ch = prog[(q // 2) % 4]
        s.at(q, C('pk', lambda: kick(1.0, 130, 46, 0.32, 0.4)), 0.46); s.at(q, C(('pb', root), lambda: tuba(nf(root), 0.24, 1.0)), 0.4); s.at(q + 0.5, C(('pc', root), lambda: chord(ch, 0.11, 1.6)), 0.36, -0.2)
        if q % 2 == 1: s.at(q, C('ps', lambda: snare(1.0, 200, 0.18)), 0.34); s.at(q, C('pcl', lambda: clap(0.9)), 0.26, 0.1)
        for o in (.5, .75): s.at(q + o, C('ps2', lambda: snare(0.4, 230, 0.08)), 0.16, 0.15)
    mel = [(0, 'Bb4', .4), (.5, 'D5', .4), (1, 'F5', .7), (1.75, 'D5', .25), (2, 'G5', .9), (3, 'F5', .4), (3.5, 'Eb5', .4), (4, 'F5', .7), (4.75, 'G5', .25), (5, 'A5', .4), (5.5, 'C6', .5), (6, 'Bb5', 1.6)]
    for b in range(0, nb, 8):
        for bt, nm, ln in mel: s.at(b + bt, C(('pm', nm, ln), lambda: brass(nf(nm), ln * s.spb + .02, 1.0, 1.5) + 0.5 * brass(nf(nm) / 2, ln * s.spb + .02, 1.0, 1.1)), 0.34, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.115)


# ---------------- everybody is talking at once (a chase in D minor, 196 bpm) ----------------
def chase(dur):
    s = Seq(196, dur); nb = int(dur / s.spb) + 2; ln = ['D2', 'A2', 'C#2', 'A2', 'C2', 'A2', 'B1', 'G2', 'Bb1', 'F2', 'A1', 'E2', 'G#1', 'E2', 'A1', 'C#2']
    for q in range(nb):
        s.at(q, C(('hb', ln[q % 16]), lambda: bassp(nf(ln[q % 16]), 0.2, 1.0)), 0.46); s.at(q + .5, C('hs', lambda: snare(0.6, 230, 0.09)), 0.24, 0.1)
        if q % 2 == 0: s.at(q, C('hk', lambda: kick(0.9, 130, 46, 0.26, 0.3)), 0.36)
    mel = ['D5', 'E5', 'F5', 'E5', 'D5', 'C#5', 'D5', 'A4', 'G5', 'F5', 'E5', 'F5', 'E5', 'D5', 'C#5', 'E5', 'F5', 'G5', 'A5', 'G5', 'F5', 'E5', 'F5', 'D5', 'Bb5', 'A5', 'G#5', 'A5', 'G5', 'E5', 'C#5', 'A4']
    for i in range(nb * 2): nm = mel[i % 32]; s.at(i * .5, C(('hm', nm), lambda: xylo(nf(nm) * 2, 0.18, 1.0)), 0.24, 0.15); s.at(i * .5, C(('hr', nm), lambda: reed(nf(nm), 0.11, 1.0)), 0.3, -0.15)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.1), 0.11)


# ---------------- a quiet Monday ----------------
def calm(dur):
    s = Seq(116, dur); nb = int(dur / s.spb) + 2; prog = [['G4', 'C4', 'E4', 'C5'], ['A4', 'C4', 'F4', 'A4']]
    for q in range(nb): s.at(q, C(('ku', q // 2 % 2), lambda: uke(prog[q // 2 % 2], 0.36, 1.0)), 0.4, -0.2); s.at(q + .5, C(('ku2', q // 2 % 2), lambda: uke(prog[q // 2 % 2], 0.2, 0.8, True)), 0.28, -0.2)
    for bt, nm, ln in ((0, 'E5', .5), (.5, 'G5', .9), (1.5, 'A5', .4), (2, 'G5', 1), (3, 'E5', .9), (4, 'F5', 1)): s.at(bt, C(('kw', nm, ln), lambda: whistle(nf(nm) * 2, ln * s.spb, 0.8)), 0.24, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.085)


# ---------------- he took a deep breath (everything goes up) ----------------
def breath(dur):
    s = Seq(140, dur); t = T(dur + 0.3); g = np.clip(t / max(dur, .1), 0, 1); y = np.zeros_like(t)
    for r, a in ((1, 1.0), (1.189, .7), (1.414, .7), (2.0, .4)): ph = np.cumsum(nf('D3') * r * 2 ** (g ** 1.6 * 1.25)) / SR; y += a * (2 * (ph % 1.0) - 1)
    bed(s, lp(y, 1700) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)) * (0.2 + 0.8 * g), 0.1); s.sec(0, roll(nf('D2'), max(dur, .2), 1.0), 0.45); bed(s, hp(noise(dur + .3, 'white', seed=6)[:len(t)], 2200) * g ** 2, 0.14)
    s.sec(0, C('bst', lambda: chord(('D3', 'F3', 'G#3', 'B3'), 0.4, 1.8)), 0.6)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.18), 0.1)


# ---------------- I took the window ----------------
def escape(dur):
    s = Seq(168, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('ecr', lambda: crash(0.8, 1.6)), 0.24)
    for i in range(nb * 2): nm = ['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G#5', 'A5'][min(i, 7)]; s.at(i * .5, C(('em', nm), lambda: brass(nf(nm), 0.15, 1.0, 1.6)), 0.4, 0.1)
    for q in range(nb): s.at(q, C(('eb', q % 2), lambda: bassp(nf(['A1', 'E2'][q % 2]), 0.22, 1.0)), 0.46); s.at(q + .5, C('es', lambda: snare(0.8, 220, 0.12)), 0.26); s.at(q, C('ek', lambda: kick(1.0, 130, 46, 0.3, 0.3)), 0.4)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.11)


# ---------------- Tuesday: soup (a pizzicato waltz, F major, 176 bpm) ----------------
def kitchen(dur):
    s = Seq(176, dur); nb = int(dur / s.spb) + 2; prog = [('F2', ['A4', 'C5']), ('C2', ['Bb4', 'E5']), ('D2', ['A4', 'D5']), ('C2', ['G4', 'Bb4'])]
    for q in range(nb):
        root, ch = prog[(q // 3) % 4]
        if q % 3 == 0: s.at(q, C(('tb', root), lambda: bassp(nf(root), 0.3, 1.0)), 0.48)
        else: s.at(q, C(('tc', root), lambda: sum(pz(n, 3, 0.2) for n in ch) / 1.6), 0.34, -0.25)
        s.at(q, C(('tt', q % 3), lambda: tick(q % 3 == 0, 0.8)), 0.1, 0.35)
    for b in range(0, nb, 12):
        for bt, nm, ln in ((0, 'C5', .9), (1, 'F5', .9), (2, 'A5', .9), (3, 'G5', 1.8), (5, 'E5', .9), (6, 'F5', .9), (7, 'D5', .9), (8, 'A5', .9), (9, 'G5', 1.4), (10.5, 'E5', .45), (11, 'C5', .9)): s.at(b + bt, C(('tm', nm, ln), lambda: mix2(reed(nf(nm), ln * s.spb * .9, 0.9), 0.7 * pz(nm))), 0.36, 0.12)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.14), 0.095)


# ---------------- Wednesday: the math test (C major, 150 bpm) ----------------
def school(dur):
    s = Seq(150, dur); nb = int(dur / s.spb) + 2; prog = [('C2', ['E4', 'G4', 'C5']), ('G2', ['D4', 'G4', 'B4'])]
    for q in range(nb):
        root, ch = prog[(q // 4) % 2]; s.at(q, C(('sb', root, q % 2), lambda: tuba(nf(root) * (1.5 if q % 2 else 1), 0.22, 1.0)), 0.42); s.at(q + .5, C(('sc', root), lambda: oompah([nf(n) for n in ch], 0.1, 1.0)), 0.28, -0.25)
        s.at(q, C('sr', lambda: rim(1.0)), 0.18, 0.25); s.at(q + .5, C('ss', lambda: shaker(0.8)), 0.12, 0.35)
    for b in range(0, nb, 8):
        for bt, nm in ((0, 'G5'), (.5, 'E5'), (1, 'G5'), (1.5, 'E5'), (2, 'A5'), (2.5, 'G5'), (3, 'E5'), (4, 'F5'), (4.5, 'D5'), (5, 'F5'), (5.5, 'D5'), (6, 'G5'), (6.5, 'B5'), (7, 'C6')): s.at(b + bt, C(('sm', nm), lambda: xylo(nf(nm), 0.24, 1.0)), 0.36, 0.15); s.at(b + bt, C(('sw', nm), lambda: flute(nf(nm), 0.16, 0.8)), 0.2, 0.1)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.13), 0.1)


# ---------------- Thursday: his first words (music box, G major, 96 bpm) ----------------
def cradle(dur):
    s = Seq(96, dur); nb = int(dur / s.spb) + 2; ar = ['G4', 'D5', 'B4', 'D5', 'C5', 'E5', 'G5', 'E5', 'D5', 'F#5', 'A5', 'F#5', 'G4', 'D5', 'B4', 'D5']
    t = T(dur + .3); bed(s, pad([nf(n) for n in ('G3', 'D4', 'B4')], dur + .3, 1.0, 1400, 0.3, 0.3)[:len(t)], 0.16)
    for i in range(nb * 2): s.at(i * .5, C(('da', ar[i % 16]), lambda: mbox(nf(ar[i % 16]) / 2, 1.0, 0.8)), 0.24, -0.2)
    for bt, nm in ((0, 'D6'), (.75, 'B5'), (1, 'G5'), (2, 'A5'), (2.75, 'B5'), (3, 'C6'), (4, 'B5'), (4.75, 'A5'), (5, 'G5'), (6, 'F#5'), (7, 'G5')): s.at(bt, C(('dm', nm), lambda: mbox(nf(nm), 1.5, 1.0)), 0.36, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.7, 0.26), 0.085)


# ---------------- me and the baby (a stand-off, E minor) ----------------
def standoff(dur):
    s = Seq(108, dur); nb = int(dur / s.spb) + 2; t = T(dur + .3); bed(s, lp(sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('E2', 0), ('B2', .003))), 500) * np.minimum(1, t / .3), 0.1)
    for bt, nm, ln in ((0, 'E4', .25), (.25, 'A4', .25), (.5, 'E4', .25), (.75, 'A4', .25), (1, 'E4', 1.6), (3, 'C4', .5), (3.5, 'D4', .5), (4, 'B3', 2)): s.at(bt, C(('ow', nm, ln), lambda: whistle(nf(nm) * 4, ln * s.spb + .1, 0.9)), 0.26, 0.1)
    for q in range(nb): s.at(q, C('ot', lambda: twang(nf('E2'), 0.9, 1.0)), 0.36 if q % 2 == 0 else 0.0, -0.2); s.at(q + .5, C('or', lambda: shaker(1.0)), 0.14, 0.3)
    return norm(reverb(s.out().mean(axis=0), 1.9, 0.26), 0.085)


# ---------------- Friday: they wrote it in the sky (D major, 138 bpm) ----------------
def skyride(dur):
    s = Seq(138, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('ycr', lambda: crash(0.8, 1.8)), 0.24); prog = [('D2', ['F#4', 'A4', 'D5']), ('G2', ['G4', 'B4', 'D5']), ('A2', ['E4', 'A4', 'C#5'])]
    for q in range(nb):
        root, ch = prog[(q // 2) % 3]; s.at(q, C(('yb', root), lambda: bassp(nf(root), 0.34, 1.0)), 0.44)
        for o in (0, .25, .5, .75): s.at(q + o, C(('ys', ch[int(o * 4) % 3]), lambda: violin(nf(ch[int(o * 4) % 3]), 0.1, 1.0)), 0.24, -0.25)
        if q % 2 == 0: s.at(q, C('yt', lambda: timpani(nf('D2'), 1.0, 0.8)), 0.36)
    for bt, nm, ln in ((0, 'A4', .5), (.5, 'D5', 1.4), (2, 'E5', .5), (2.5, 'F#5', 1), (3.5, 'E5', .5), (4, 'A5', 1.8), (6, 'F#5', 1)): s.at(bt, C(('ym', nm, ln), lambda: brass(nf(nm), ln * s.spb, 1.0, 1.4) + 0.5 * brass(nf(nm) / 2, ln * s.spb, 1.0, 1.0)), 0.38, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.5, 0.22), 0.108)


# ---------------- so I started wearing a bucket ----------------
def march(dur):
    s = Seq(132, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        s.at(q, C(('mb', q % 2), lambda: tuba(nf(['G1', 'D2'][q % 2]), 0.26, 1.0)), 0.6); s.at(q + .5, C('mo', lambda: oompah([nf(n) for n in ('B3', 'D4', 'G4')], 0.12, 1.0)), 0.36, -0.2); s.at(q, C('mk', lambda: kick(0.8, 100, 44, 0.24, 0.2)), 0.3)
    for bt, nm in ((0, 'D5'), (.75, 'B4'), (1, 'D5'), (1.5, 'G5'), (2, 'F#5'), (2.5, 'E5'), (3, 'D5'), (4, 'C5'), (4.5, 'A4')): s.at(bt, C(('mm', nm), lambda: reed(nf(nm), 0.18, 1.0)), 0.42, 0.12); s.at(bt, C(('mx', nm), lambda: xylo(nf(nm) * 2, 0.2, 0.8)), 0.2, 0.2)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.12), 0.1)


# ---------------- Saturday: somebody is typing (B minor, 128 bpm) ----------------
def typer(dur):
    s = Seq(128, dur); nb = int(dur / s.spb) + 2; ln = ['B1', 'F#2', 'D2', 'F#2', 'G1', 'D2', 'F#1', 'C#2']
    for q in range(nb):
        s.at(q, C(('ib', ln[q % 8]), lambda: reed(nf(ln[q % 8]) * 2, 0.15, 1.0)), 0.4, -0.1); s.at(q + .5, C('ir', lambda: rim(0.8)), 0.16, 0.3)
        for o in (0, .25, .75): s.at(q + o, C(('it', o), lambda: tick(o == 0, 0.9)), 0.2, 0.3)
    for bt, nm in ((0, 'B4'), (.5, 'D5'), (1, 'C#5'), (1.5, 'B4'), (2, 'A#4'), (2.5, 'B4'), (3.5, 'F#4'), (4, 'G4'), (4.5, 'B4'), (5, 'E5'), (5.5, 'D5'), (6, 'C#5'), (6.5, 'A#4'), (7, 'B4')): s.at(bt, C(('im', nm), lambda: pz(nm)), 0.46, 0.12)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.14), 0.09)


# ---------------- Sunday: six days, zero spoilers, one ticket ----------------
HITS = (0.0, 0.5, 1.09, 1.84)   # Sunday / Six / Zero / One (seconds after the section starts, matched to the narration)


def glory(dur):
    s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    for i, tt in enumerate(HITS):
        ch = (('D2', 'A2', 'D3', 'F3'), ('Bb1', 'F2', 'D3', 'F3'), ('C2', 'G2', 'E3', 'G3'), ('D2', 'A2', 'D3', 'F#3', 'A3', 'D4'))[i]; s.sec(tt, C(('gb', i), lambda: chord(ch, 0.5 if i < 3 else 0.95, 1.9)), 0.62); s.sec(tt, C('gt', lambda: timpani(nf('D2'), 1.0, 1.0)), 0.55); s.sec(tt, C('gk', lambda: kick(1.0, 90, 36, 0.5, 0.2)), 0.5)
    s.sec(1.84, C('gc', lambda: crash(1.0, 2.2)), 0.34)
    for i, nm in enumerate(('D5', 'F#5', 'A5', 'D6', 'F#6', 'A6')): s.sec(1.84 + i * 0.055, C(('gm', nm), lambda: bell(nf(nm), 1.0, 0.9, 0.6)), 0.24, 0.3 - i * 0.1)
    for i in range(int(dur * 8)): s.sec(i / 8, C(('gs', i % 2), lambda: violin(nf(['D4', 'A4'][i % 2]), 0.09, 1.0)), 0.16 + 0.1 * i / 16, -0.2)
    bed(s, hp(noise(dur + .3, 'white', seed=6)[:len(t)], 2600) * np.clip(t / 1.84, 0, 1) ** 2 * (t < 1.84), 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.24), 0.11)


# ---------------- the red carpet (a glitter disco, A minor, 126 bpm) ----------------
def carpet(dur):
    s = Seq(126, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('ccr', lambda: crash(0.9, 1.8)), 0.24); prog = [('A1', ['C5', 'E5', 'A5']), ('F1', ['C5', 'F5', 'A5'])]
    for q in range(nb):
        root, ch = prog[(q // 4) % 2]; s.at(q, C('ck', lambda: kick(1.0, 130, 46, 0.32, 0.4)), 0.5); s.at(q + .5, C('ch', lambda: hat(0.8, True)), 0.16, 0.3)
        for o, m in ((0, 1), (.5, 2), (.75, 2)): s.at(q + o, C(('cb', root, m), lambda: sub808(nf(root) * m, 0.16, 1.0)), 0.36)
        if q % 2 == 1: s.at(q, C('cs', lambda: clap(1.0)), 0.36, 0.1)
        s.at(q + (.5 if q % 2 else .25), C(('cv', root), lambda: sum(violin(nf(n), 0.12, 1.0) for n in ch) / 2), 0.34, -0.15); s.at(q + .5, C(('cg', root), lambda: chord([c[:-1] + '4' for c in ch], 0.09, 1.8)), 0.26, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.15), 0.115)


# ---------------- front row (a cinema organ, G major, 132 bpm) ----------------
def cinema(dur):
    s = Seq(132, dur); nb = int(dur / s.spb) + 2; prog = [('G2', ['B3', 'D4', 'G4']), ('E2', ['B3', 'E4', 'G4']), ('C2', ['C4', 'E4', 'G4']), ('D2', ['C4', 'D4', 'F#4'])]
    for q in range(nb):
        root, ch = prog[(q // 2) % 4]; s.at(q, C(('nb', root), lambda: bassp(nf(root), 0.3, 1.0)), 0.44); s.at(q + .5, C(('nc', root), lambda: sum(organ(nf(n), 0.14, 1.0) for n in ch) / 2.4), 0.34, -0.2); s.at(q + .5, C('nh', lambda: hat(0.6)), 0.12, 0.3)
        if q % 2 == 1: s.at(q, C('ns', lambda: snare(0.5, 220, 0.12)), 0.18, 0.1)
    for bt, nm, ln in ((0, 'D5', .5), (.5, 'G5', .9), (1.5, 'B5', .45), (2, 'A5', .5), (2.5, 'G5', .5), (3, 'E5', .9), (4, 'G5', .5), (4.5, 'E5', .5), (5, 'C6', .9), (6, 'B5', .5), (6.5, 'A5', .5), (7, 'D5', .9)): s.at(bt, C(('nm', nm, ln), lambda: organ(nf(nm), ln * s.spb, 1.0)), 0.36, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.18), 0.095)


# ---------------- one minute left ----------------
def sprint(dur):
    s = Seq(210, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('rcr', lambda: crash(0.8, 1.6)), 0.2)
    for q in range(nb):
        nm = ['E2', 'E2', 'G2', 'A2', 'Bb2', 'A2', 'G2', 'F#2'][q % 8]; s.at(q, C(('rb', nm), lambda: bassp(nf(nm), 0.18, 1.0)), 0.48); s.at(q + .5, C(('rb2', nm), lambda: bassp(nf(nm), 0.12, 0.8)), 0.3); s.at(q, C('rk', lambda: kick(1.0, 130, 46, 0.24, 0.3)), 0.4); s.at(q + .5, C('rs', lambda: snare(0.8, 230, 0.1)), 0.3)
    mel = ['E5', 'G5', 'A5', 'Bb5', 'A5', 'G5', 'E5', 'D5', 'E5', 'G5', 'E5', 'D5', 'E5', 'B5', 'Bb5', 'A5']
    for i in range(nb * 2): s.at(i * .5, C(('rm', mel[i % 16]), lambda: brass(nf(mel[i % 16]), 0.1, 1.0, 1.7)), 0.3, 0.1); s.at(i * .5, C(('rx', mel[i % 16]), lambda: xylo(nf(mel[i % 16]) * 2, 0.14, 1.0)), 0.18, 0.25)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.1), 0.115)


# ---------------- aaaah ----------------
def heaven(dur):
    s = Seq(80, dur); s.sec(0, aah([nf(n) for n in ('D4', 'F#4', 'A4', 'D5')], max(dur, .4), 1.0), 0.9)
    for i, nm in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6', 'A6', 'D7')): s.sec(i * 0.05, C(('vh', nm), lambda: pluck(nf(nm), 0.9, 1.0, damp=0.996, bright=0.5, seed=int(nf(nm)) % 91)), 0.3, -0.4 + i * 0.09)
    return norm(reverb(s.out().mean(axis=0), 2.2, 0.32), 0.1)


# ---------------- on the door ----------------
def dread(dur):
    s = Seq(96, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1)
    y = sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('C2', 0), ('F#2', .002), ('C3', -.002), ('G3', .001))); bed(s, lp(y, 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 11 * t)) * (0.4 + 0.6 * g), 0.1)
    for tt in (0.0, 0.62): s.sec(tt, C('vb', lambda: chord(('C2', 'G2', 'C3', 'F#3'), 0.5, 1.9)), 0.62); s.sec(tt, C('vt', lambda: timpani(nf('C2'), 1.0, 1.0)), 0.6)
    for i in range(int(dur * 4) + 1): s.sec(0.9 + i * 0.25, C(('vs', i % 2), lambda: violin(nf(['F#6', 'G6'][i % 2]), 0.1, 1.0) + violin(nf(['C6', 'C#6'][i % 2]), 0.1, 1.0)), 0.14, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.5, 0.24), 0.105)


# ---------------- the soup, the test, the baby, the sky ----------------
def case(dur):
    s = Seq(125, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        nm = ['G2', 'Bb2', 'A2', 'Ab2'][q % 4]; s.at(q, C(('zb', nm), lambda: bassp(nf(nm), 0.3, 1.0)), 0.55); s.at(q, C('zk', lambda: kick(1.0, 100, 40, 0.36, 0.2)), 0.4)
        for o in (0, .67): s.at(q + o, C(('zr', o), lambda: hat(0.7)), 0.16, 0.3)
        s.at(q, C(('zc', q % 4), lambda: chord((['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'E4'], ['A3', 'C4', 'Eb4'], ['Ab3', 'C4', 'F#4'])[q % 4], 0.12, 1.8)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.105)


def villain(dur):
    s = Seq(100, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1); hit = max(0.2, dur - 0.5)
    for i, nm in enumerate(('C3', 'Eb3', 'D3', 'F3', 'Eb3', 'G3', 'F#3', 'A3')): s.sec(i * hit / 8, organ(nf(nm), hit / 8 + .03, 1.0) + 0.6 * organ(nf(nm) / 2, hit / 8 + .03, 1.0), 0.4 + 0.04 * i)
    s.sec(0, roll(nf('C2'), hit, 1.0), 0.4)
    for nm in ('C2', 'G2', 'C3', 'Eb3', 'Ab3', 'B3', 'D4'): s.sec(hit, organ(nf(nm), dur - hit + .05, 1.0), 0.42)
    s.sec(hit, C('lt', lambda: timpani(nf('C2'), 1.0, 1.0)), 0.7); s.sec(hit, C('lb', lambda: chord(('C2', 'G2', 'Eb3', 'B3'), 0.6, 1.8)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.28), 0.11)


# ---------------- wanna hear the post credits scene? ----------------
def peek(dur):
    s = Seq(112, dur); nb = int(dur / s.spb) + 2
    for q in range(nb): s.at(q, C(('wb', q % 4), lambda: pz(['A2', 'E3', 'G#2', 'E3'][q % 4], 0, 0.4)), 0.6, -0.1); s.at(q + .5, C('wr', lambda: rim(0.7)), 0.12, 0.3)
    for bt, nm in ((0, 'A4'), (.5, 'C5'), (1, 'E5'), (1.5, 'D#5'), (2, 'E5'), (2.5, 'C5'), (3, 'B4'), (3.5, 'G#4'), (4, 'A4')): s.at(bt, C(('wm', nm), lambda: mix2(pz(nm), 0.6 * reed(nf(nm), 0.14, 0.8))), 0.42, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.17), 0.085)


SECTIONS = {'premiere': premiere, 'chase': chase, 'calm': calm, 'breath': breath, 'escape': escape, 'kitchen': kitchen, 'school': school, 'cradle': cradle, 'standoff': standoff, 'skyride': skyride, 'march': march, 'typer': typer, 'glory': glory, 'carpet': carpet, 'cinema': cinema,
            'tension': tension, 'riser': riser, 'sprint': sprint, 'heaven': heaven, 'dread': dread, 'case': case, 'villain': villain, 'peek': peek}
