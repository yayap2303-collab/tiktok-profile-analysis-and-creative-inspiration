"""Music for 'In this town, if you tell a lie, your pants catch fire' (Honesty Gulch). All melodies original.
One town tune runs through everything: a banjo hoedown that changes clothes for the school, the wagon, the dentist, mom and
the mayor, goes frantic whenever somebody catches fire, and comes back at the end as slow strings when Huss sees his town.
Also: a halo choir, a tiptoe, a sneaky night, a pants check at high noon, a warm porch song, a duel, the lift-off, deep
space, a music box for the shooting star, a fall and a last banjo button.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, piano, twang, tuba, xylo, mix2, rim, roll, tension, riser
from score_doomsday import C, chord, aah, mbox, pz, tick


def tf(nm, key=0): return nf(nm) * 2 ** (key / 12)


def banjo(f, dur=0.34, vel=1.0):
    """a five-string banjo: a very bright, short pluck on a drum skin"""
    y = pluck(f, dur + 0.06, vel, damp=0.9905, bright=0.98, seed=int(f) % 89); t = np.arange(len(y)) / SR
    y = hp(y, 230) + 0.7 * bp(y, 1500, 5200) + 0.25 * np.sin(2 * np.pi * 310 * t) * np.exp(-t / 0.018) * vel
    return sat(y * 1.7, 1.4) * np.clip((dur + 0.06 - t) / 0.05, 0, 1) * 0.62


def jaw(f=98.0, dur=0.3, vel=1.0, up=True):
    """a jaw harp: one buzzing reed, the mouth opens and closes around it"""
    t = T(dur); y = 2 * ((f * t) % 1.0) - 1; g = t / dur; fc = 520 + 1900 * (np.sin(np.pi * g) if up else 1 - g); out = np.zeros_like(t); n = len(t)
    for lo, hi in ((420, 800), (800, 1300), (1300, 1900), (1900, 2700)): c = (lo + hi) / 2; out += bp(y, lo, hi) * np.exp(-((fc - c) / 420) ** 2)
    return (out * 2.4 + lp(y, 240) * 0.4) * np.exp(-t / (dur * 0.55)) * np.minimum(1, t / 0.004) * vel


def harp(f, dur, vel=1.0):
    """a harmonica"""
    t = T(dur + 0.05); n = len(t); y = sum((2 * ((f * (1 + d) * t + q) % 1.0) - 1) for d, q in ((0, 0), (0.004, .3))); y += 0.5 * (2 * ((f * 2 * t) % 1.0) - 1)
    return bp(y, 380, 3600) * (0.8 + 0.2 * np.sin(2 * np.pi * 5.6 * t)) * env(n, 0.05, 0.08, 0.85, 0.09) * vel * 0.24


def theremin(f0, f1, dur, vel=1.0):
    t = T(dur); g = np.clip(t / dur, 0, 1); f = f0 * (f1 / f0) ** (0.5 - 0.5 * np.cos(np.pi * g)) * (1 + 0.018 * np.sin(2 * np.pi * 6.2 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)) * np.minimum(1, t / 0.08) * np.clip((dur - t) / 0.15, 0, 1) * vel * 0.5


# the town tune: 16 beats in G (beat, note, length)
TUNE = [(0, 'G4', .5), (.5, 'B4', .5), (1, 'D5', .75), (1.75, 'E5', .25), (2, 'D5', .5), (2.5, 'B4', .5), (3, 'G4', .5), (3.5, 'A4', .5),
        (4, 'B4', .5), (4.5, 'D5', .5), (5, 'G5', .75), (5.75, 'F#5', .25), (6, 'E5', .5), (6.5, 'D5', .5), (7, 'B4', .9),
        (8, 'C5', .5), (8.5, 'E5', .5), (9, 'G5', .75), (9.75, 'A5', .25), (10, 'G5', .5), (10.5, 'E5', .5), (11, 'C5', .5), (11.5, 'D5', .5),
        (12, 'E5', .25), (12.25, 'D5', .25), (12.5, 'B4', .5), (13, 'A4', .5), (13.5, 'B4', .25), (13.75, 'A4', .25), (14, 'G4', .9), (15, 'D4', .5), (15.5, 'F#4', .5)]
HARM = [('G2', 'D2', ('G4', 'B4', 'D5')), ('G2', 'D2', ('G4', 'B4', 'D5')), ('C3', 'G2', ('G4', 'C5', 'E5')), ('D3', 'G2', ('F#4', 'A4', 'D5'))]


def hoedown(dur, b0=0, key=0, kind='full', bpm=156):
    spb = 60 / bpm; s = Seq(bpm, dur, shift=-b0 * spb); q0 = int(b0); nb = int(dur / spb) + 2
    s.sec(0, C(('hstab', key), lambda: sum(banjo(tf(n, key), 0.5) for n in ('G3', 'D4', 'G4', 'B4')) / 2.2), 0.46)
    for q in range(q0, q0 + nb):
        root, fifth, ch = HARM[(q // 4) % 4]; b = root if q % 2 == 0 else fifth
        if kind in ('full', 'gallop'): s.at(q, C(('hb', b, key), lambda: bassp(tf(b, key), 0.3)), 0.52); s.at(q, C('hk', lambda: kick(1.0, 120, 48, 0.24, 0.35)), 0.42); s.at(q + .5, C('hc', lambda: clap(0.9)), 0.3, 0.12)
        if kind == 'gallop':
            for o, v in ((0, .5), (.25, .26), (.5, .8), (.75, .34)): s.at(q + o, C('hbr', lambda: hp(snare(0.5, 240, 0.07), 1200)), 0.3 * v, 0.2)
        if kind == 'march': s.at(q, C(('hu', b, key), lambda: tuba(tf(b, key), 0.24, 1.0)), 0.6); s.at(q + .5, C(('ho', ch, key), lambda: chord([n for n in ch], 0.1, 1.2)), 0.3, -0.2); s.at(q, C('hmk', lambda: kick(0.8, 96, 44, 0.24, 0.2)), 0.34)
        if kind == 'school': s.at(q, C(('hw', b, key), lambda: marimba(tf(b, key), 0.3, 1.0)), 0.5); s.at(q + .5, C('hrim', lambda: rim(0.8)), 0.22, 0.2)
        if kind == 'dent': s.at(q, C(('hd', b, key), lambda: reed(tf(b, key), 0.14, 1.0)), 0.5); s.at(q + .5, C('htk', lambda: tick(True)), 0.2, 0.3)
        if kind == 'sweet': s.at(q, C(('hsw', ch, key), lambda: uke([n for n in ch] + [ch[0]], 0.3, 1.0)), 0.44, -0.1)
        roll_ = [ch[0], ch[1], ch[2], ch[1]]
        if kind != 'sweet':
            for i, nm in enumerate(roll_): s.at(q + i * .25, C(('hr', nm, key), lambda: banjo(tf(nm, key), 0.22, 0.8)), 0.2 if i else 0.28, -0.22)
        if q % 4 == 3 and kind in ('full', 'gallop', 'dent'): s.at(q + .5, C(('hj', key), lambda: jaw(tf('G2', key), 0.3)), 0.34, 0.25)
    for lap in range(int(b0 // 16), int((b0 + nb) // 16) + 1):
        for bt, nm, ln in TUNE:
            B = lap * 16 + bt
            if B < b0 - 0.01: continue
            if kind in ('full', 'gallop', 'dent'): s.at(B, C(('hf', nm, ln, key), lambda: violin(tf(nm, key), ln * spb * 0.86, 1.0)), 0.4, 0.16)
            if kind in ('full', 'gallop'): s.at(B, C(('hm', nm, key), lambda: banjo(tf(nm, key), 0.3, 1.0)), 0.34, 0.02)
            if kind == 'school': s.at(B, C(('hx', nm, key), lambda: xylo(tf(nm, key) * 2, 0.24, 1.0)), 0.5, 0.12)
            if kind == 'dent': s.at(B, C(('hz', nm, key), lambda: pluck(tf(nm, key), 0.2, 1.0, damp=0.985, bright=0.6, seed=int(tf(nm, key)) % 91)), 0.34, -0.1)
            if kind == 'march': s.at(B, C(('hp', nm, ln, key), lambda: flute(tf(nm, key) * 2, ln * spb * 0.8, 1.0)), 0.4, 0.15)
            if kind == 'sweet': s.at(B, C(('hwh', nm, ln, key), lambda: whistle(tf(nm, key) * 2, ln * spb * 0.9, 0.9)), 0.3, 0.1)
    return norm(reverb(s.out().mean(axis=0), 0.6, 0.1), 0.105)


# ---------------- somebody is on fire (the same banjo, much too fast) ----------------
def frantic(dur, key=0):
    s = Seq(196, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('fcr', lambda: crash(0.8, 1.7)), 0.26); s.sec(0, C(('fst', key), lambda: sum(brass(tf(n, key), 0.3, 1.0, 1.6) for n in ('G2', 'D3', 'B3', 'F4')) / 2.4), 0.5)
    seq = ['G4', 'B4', 'D5', 'F5', 'D5', 'B4', 'A#4', 'B4', 'G4', 'C5', 'E5', 'F5', 'F#5', 'E5', 'D#5', 'D5']
    for q in range(nb):
        k = key + min(q // 2, 5)
        for i in range(4): nm = seq[(q * 4 + i) % 16]; s.at(q + i * .25, C(('fb', nm, k), lambda: banjo(tf(nm, k), 0.16, 1.0)), 0.36 if i == 0 else 0.26, -0.15)
        s.at(q, C(('fbs', q % 2, k), lambda: bassp(tf(['G2', 'D2'][q % 2], k), 0.2)), 0.56); s.at(q, C('fk', lambda: kick(1.0, 130, 48, 0.2, 0.4)), 0.42)
        for o in (0, .25, .5, .75): s.at(q + o, C('fsn', lambda: hp(snare(0.6, 220, 0.07), 900)), 0.3 if o == .5 else 0.14, 0.2)
        for o in (0, .5): s.at(q + o, C(('fv', q % 2, o, k), lambda: violin(tf(['B5', 'C6'][q % 2] if o == 0 else 'D6', k), 0.12, 1.0)), 0.2, 0.25)
    return norm(reverb(s.out().mean(axis=0), 0.5, 0.08), 0.11)


# ---------------- 'I have never told a lie' (a halo) ----------------
def halo(dur):
    s = Seq(80, dur); y = aah([nf(n) for n in ('G4', 'B4', 'D5', 'G5')], max(dur, .5) + .3, 1.0); s.sec(0, y * np.minimum(1, T(max(dur, .5) + .3)[:len(y)] / 0.3), 0.9)
    for i, nm in enumerate(('G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6', 'B6', 'D7')): s.sec(i * 0.05, C(('hh', nm), lambda: pluck(nf(nm), 0.9, 1.0, damp=0.996, bright=0.5, seed=int(nf(nm)) % 91)), 0.32, -0.4 + i * 0.1)
    for i, nm in enumerate(('D6', 'E6', 'G6', 'B6')): s.sec(0.85 + i * 0.22, C(('hb2', nm), lambda: mbox(nf(nm) / 2, 1.2, 0.8)), 0.24, 0.2)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.3), 0.1)


# ---------------- okay, once (a guilty tiptoe) ----------------
def tiptoe(dur):
    s = Seq(132, dur); s.sec(0, C('tj', lambda: jaw(nf('E2'), 0.45)), 0.5)
    for bt, nm in ((0, 'E4'), (.5, 'G4'), (1, 'F#4'), (1.5, 'F4'), (2, 'E4'), (3, 'B3'), (3.5, 'D4'), (4, 'C#4'), (4.5, 'C4'), (5, 'B3')): s.at(bt, C(('tp', nm), lambda: pz(nm, 0, 0.24)), 0.5, -0.1); s.at(bt, C(('tr', nm), lambda: reed(nf(nm) / 2, 0.1, 1.0)), 0.34, 0.12)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.14), 0.085)


# ---------------- one night (E minor, sneaking) ----------------
def sneak(dur):
    s = Seq(118, dur); nb = int(dur / s.spb) + 2; line = ['E2', None, 'G2', 'E2', 'A2', None, 'A#2', 'B2']
    for i in range(nb * 2):
        nm = line[i % 8]
        if nm: s.at(i * .5, C(('nl', nm), lambda: reed(nf(nm), 0.13, 1.0)), 0.6, -0.1); s.at(i * .5, C(('np', nm), lambda: pz(nm.replace('2', '3'), 3, 0.2)), 0.34, 0.15)
        if i % 2: s.at(i * .5, C('nt', lambda: tick(True)), 0.24, 0.3)
        if i % 4 == 0: s.at(i * .5, C('nk', lambda: kick(0.7, 80, 40, 0.24, 0.1)), 0.34)
    for bt, nm, ln in ((0, 'B4', .7), (1, 'E5', .4), (1.5, 'D#5', .4), (2, 'E5', .9)): s.at(bt, C(('nw', nm, ln), lambda: whistle(nf(nm) * 2, ln * s.spb, 0.8)), 0.2, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.2), 0.085)


# ---------------- who did this (a pants check at high noon, at night) ----------------
def showdown(dur):
    s = Seq(112, dur); nb = int(dur / s.spb) + 2; t = T(dur + .3); bed(s, lp(sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('E2', 0), ('B2', .003), ('E3', -.002))), 620) * np.minimum(1, t / .25), 0.09)
    s.sec(0, C('sb', lambda: bell(nf('E4'), 2.2, 1.0, 0.8)), 0.5, -0.2); s.sec(0, C('sti', lambda: timpani(nf('E2'), 1.0, 1.2)), 0.5)
    for q in range(nb):
        for o, v in ((0, .9), (.5, .42), (.75, .6)): s.at(q + o, C(('st', o), lambda: tom(92 if o == 0 else 124, 1.0, 0.22)), 0.4 * v, -0.15 if o else 0.1)
        if q % 2 == 0: s.at(q, C(('sg', (q // 2) % 4), lambda: twang(nf(['E2', 'G2', 'D2', 'B1'][(q // 2) % 4]), 0.9, 1.0)), 0.46, -0.25)
        s.at(q + .5, C('ssh', lambda: shaker(1.0)), 0.14, 0.35)
    for bt, nm, ln in ((0, 'B4', .5), (.5, 'E5', 1.4), (2, 'G5', .5), (2.5, 'F#5', .5), (3, 'D5', .9), (4, 'E5', 1.8), (6, 'B4', .5), (6.5, 'C5', .5), (7, 'A4', .9), (8, 'B4', 1.9)): s.at(bt, C(('sw', nm, ln), lambda: whistle(nf(nm) * 2, ln * s.spb + .06, 0.9)), 0.36, 0.12)
    for bt in (3.5, 7.5): s.at(bt, C('sj', lambda: jaw(nf('E2'), 0.32)), 0.3, 0.3)
    return norm(reverb(s.out().mean(axis=0), 1.5, 0.22), 0.095)


# ---------------- he's my best friend (a porch at sunset, G major) ----------------
def porch(dur):
    s = Seq(104, dur); CH = [('G3', 'B3', 'D4', 'G4'), ('C4', 'E4', 'G4', 'C5'), ('D4', 'F#4', 'A4', 'D5')]
    for q in range(int(dur / s.spb) + 2): c = CH[[0, 0, 1, 2][q % 4]]; s.at(q, C(('pu', c), lambda: uke(list(c), 0.6, 1.0)), 0.5, -0.12); s.at(q, C(('pb', c), lambda: bassp(nf(c[0]) / 2, 0.5)), 0.4)
    for bt, nm, ln in ((0, 'D5', .9), (1, 'B4', .45), (1.5, 'C5', .45), (2, 'E5', .9), (3, 'D5', .9)): s.at(bt, C(('ph', nm, ln), lambda: harp(nf(nm), ln * s.spb, 1.0)), 0.6, 0.15)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.18), 0.09)


# ---------------- so I told the biggest lie of my life (one step at a time) ----------------
def duel(dur):
    s = Seq(92, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1); nb = int(dur / s.spb) + 2
    bed(s, lp(sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('E2', 0), ('E2', .004), ('B2', .002), ('C3', -.002))), 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * (0.25 + 0.75 * g), 0.09)
    for q in range(nb): s.at(q, C('dk', lambda: kick(1.0, 72, 36, 0.36, 0.05)), 0.6); s.at(q + .33, C('dk2', lambda: kick(0.7, 66, 34, 0.32, 0.05)), 0.36)
    for bt, nm in ((0, 'E3'), (1, 'B3'), (2, 'G3'), (3, 'F#3'), (3.5, 'F3'), (4, 'E3')): s.at(bt, C(('dt', nm), lambda: twang(nf(nm), 1.1, 1.0)), 0.5, -0.2)
    s.sec(0, C('db', lambda: bell(nf('E4'), 2.0, 0.8, 0.8)), 0.34, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.9, 0.27), 0.09)


# ---------------- the fire was so big, I took off (swells, then flies at 1.1 s) ----------------
def liftoff(dur, hit=1.1):
    s = Seq(168, dur, shift=hit); t = T(hit); g = t / hit; s.sec(0, roll(nf('G1'), hit, 1.0), 0.34); y = sum(2 * ((np.cumsum(nf(n) * 2 ** (g * 5 / 12)) / SR) % 1.0) - 1 for n in ('G2', 'D3', 'G3')); s.sec(0, lp(y, 1500) * g ** 1.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 12 * t)), 0.1)
    s.at(0, C('lcr', lambda: crash(1.0, 2.0)), 0.42); s.at(0, C('lti', lambda: timpani(nf('C2'), 1.0, 1.2)), 0.6)
    for q in range(int(max(dur - hit, 0) / s.spb) + 2):
        s.at(q, C('lk', lambda: kick(1.0, 130, 46, 0.24, 0.4)), 0.44)
        for o in (0, .5, .75): s.at(q + o, C(('ls', q % 4, o), lambda: brass(nf(['C4', 'C4', 'D4', 'E4'][q % 4]), 0.1, 1.0, 1.7) + brass(nf(['G4', 'G4', 'A4', 'B4'][q % 4]), 0.1, 1.0, 1.7)), 0.3, -0.2)
        for o in (0, .25, .5, .75): s.at(q + o, C(('lv', q % 2, o), lambda: violin(nf(['E5', 'G5', 'C6', 'G5'][int(o * 4)]), 0.09, 1.0)), 0.24, 0.2)
    for bt, nm, ln in ((0, 'G4', .5), (.5, 'C5', 1.0), (1.5, 'E5', .5), (2, 'G5', 1.6), (4, 'A5', 1)): s.at(bt, C(('lb', nm, ln), lambda: brass(nf(nm), ln * s.spb, 1.0, 1.5)), 0.6, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.12)


def relaunch(dur): return liftoff(dur, 0.04)


# ---------------- and then I left the planet ----------------
def space(dur):
    s = Seq(80, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('C3', 'G3', 'D4', 'F#4')], dur + .3, 1.0, 1700, 0.12, 0.3)[:len(t)], 0.34)
    s.sec(0, C('oti', lambda: timpani(nf('C2'), 1.0, 1.6)), 0.5); s.sec(0.02, theremin(nf('G4'), nf('F#5'), max(min(dur, 1.4), .3), 1.0), 0.34, 0.1)
    for i, nm in enumerate(('C6', 'G6', 'F#6', 'D7', 'B6', 'G6')): s.sec(0.12 + i * 0.2, C(('om', nm), lambda: mbox(nf(nm) / 2, 1.1, 0.7)), 0.2, -0.4 + 0.16 * i)
    return norm(reverb(s.out().mean(axis=0), 2.4, 0.34), 0.085)


# ---------------- it was me, he lied for me ----------------
def tender(dur):
    s = Seq(88, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('C3', 'G3', 'E4', 'B4')], dur + .3, 1.0, 1300, 0.15, 0.3)[:len(t)], 0.3)
    for bt, nm in ((0, 'C3'), (.5, 'G3'), (1, 'E4'), (1.5, 'B4'), (2, 'D3'), (2.5, 'A3'), (3, 'F#4')): s.at(bt, C(('cp', nm), lambda: piano(nf(nm), 1.3, 1.0)), 0.5, -0.1)
    for bt, nm, ln in ((0, 'G4', .9), (1, 'E5', .9), (2, 'D5', 1.4)): s.at(bt, C(('cv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0)), 0.44, 0.15)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.26), 0.085)


# ---------------- huss! huss! huss! ----------------
def crowd(dur):
    s = Seq(168, dur); s.sec(0, C('wti', lambda: timpani(nf('G2'), 1.0, 1.0)), 0.5)
    for tt in (0.17, 0.43, 0.61, 0.86, 1.03): s.sec(tt, C('wk', lambda: kick(1.0, 110, 42, 0.3, 0.3)), 0.5); s.sec(tt, C('wc', lambda: clap(1.0)), 0.34); s.sec(tt, C('wb', lambda: chord(('G2', 'D3', 'G3', 'B3'), 0.16, 1.5)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.14), 0.095)


# ---------------- now I'm a shooting star (the town tune on a music box, half speed) ----------------
def star(dur):
    s = Seq(100, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('G3', 'D4', 'B4')], dur + .3, 1.0, 1500, 0.25, 0.3)[:len(t)], 0.2); ar = ['G5', 'D6', 'B5', 'D6', 'C6', 'E6', 'G6', 'E6']
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6', 'B6', 'D7')): s.sec(i * 0.045, C(('rc', nm), lambda: chime(nf(nm), 2.0, 0.8)), 0.14, -0.3 + 0.12 * i)
    for i in range(int(dur / s.spb * 2) + 2): s.at(i * .5 + .25, C(('ra', ar[i % 8]), lambda: mbox(nf(ar[i % 8]) / 2, 0.9, 0.8)), 0.16, -0.25)
    for bt, nm, ln in TUNE: s.at(bt, C(('rm', nm), lambda: mbox(nf(nm), 1.4, 1.0)), 0.42, 0.1)
    for q in range(0, int(dur / s.spb) + 2, 2): s.at(q, C(('rb', q % 4), lambda: bassp(nf(['G2', 'C3'][q // 2 % 2]), 0.8)), 0.24)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.27), 0.09)


# ---------------- if I ever start to fall ----------------
def fall(dur):
    s = Seq(120, dur); t = T(dur + .3); g = np.clip(t / max(dur, .1), 0, 1); st = np.floor(np.clip(g - .25, 0, 1) * 16); f = nf('B3') * 2 ** (-st / 12); y = sum(2 * ((np.cumsum(f * r) / SR) % 1.0) - 1 for r in (1, 1.189, 1.414, 2.0))
    bed(s, lp(y, 1700) * (0.55 + 0.45 * np.sin(2 * np.pi * 10 * t)) * np.minimum(1, t / .15) * (0.35 + 0.65 * g), 0.07)
    for i, nm in enumerate(('G5', 'F#5', 'F5', 'E5', 'D#5', 'D5', 'C#5', 'C5', 'B4', 'A#4', 'A4', 'G#4', 'G4')): s.sec(0.62 + i * 0.125, C(('gm', nm), lambda: mbox(nf(nm), 0.6, 0.9)), 0.36, 0.3 - 0.05 * i)
    for q in range(int(dur / s.spb) + 2): s.at(q, C('gk', lambda: kick(0.9, 76, 38, 0.3, 0.05)), 0.34 + 0.05 * q)
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.09)


# ---------------- and no, I don't miss home at all (a harmonica, very far away) ----------------
def lonely(dur):
    s = Seq(84, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('E3', 'B3', 'G4')], dur + .3, 1.0, 1100, 0.12, 0.3)[:len(t)], 0.26)
    for bt, nm, ln in ((0, 'B4', .8), (.75, 'D5', .4), (1.1, 'E5', 1.3)): s.at(bt, C(('yh', nm, ln), lambda: harp(nf(nm), ln * s.spb, 1.0)), 0.6, 0.1)
    return norm(reverb(s.out().mean(axis=0), 2.2, 0.34), 0.08)


# ---------------- they wrote it for me (the same tune, all the strings, half speed) ----------------
def home(dur):
    s = Seq(92, dur); t = T(dur + .3); n = len(t); bed(s, aah([nf(x) for x in ('G3', 'D4', 'G4', 'B4')], dur + .3, 1.0)[:n] * np.minimum(1, t / .2), 0.5); s.sec(0, C('zti', lambda: roll(nf('G1'), 0.5, 1.0)), 0.3); s.sec(0.0, C('zcr', lambda: crash(0.6, 2.0)), 0.16)
    for bt, nm, ln in ((0, 'G5', .5), (.5, 'B5', .5), (1, 'D6', .8), (1.75, 'E6', .28), (2, 'D6', .55), (2.5, 'B5', .5), (3, 'G5', .6), (3.5, 'A5', .5), (4, 'B5', 1.4)): s.at(bt, C(('zv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0) + 0.8 * violin(nf(nm) / 2, ln * s.spb, 1.0)), 0.5, 0.12); s.at(bt, C(('zm', nm), lambda: mbox(nf(nm), 1.2, 1.0)), 0.24, -0.2)
    for bt, nm in ((0, 'G2'), (1, 'D3'), (2, 'E3'), (3, 'C3'), (4, 'D3')): s.at(bt, C(('zb', nm), lambda: bassp(nf(nm), 0.8) + piano(nf(nm), 1.2, 0.8)[:int(0.9 * SR)]), 0.4)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.3), 0.11)


# ---------------- welcome home, liar (one last lick) ----------------
def button(dur):
    s = Seq(156, dur); s.sec(0, C('bcr', lambda: crash(1.0, 2.0)), 0.34)
    for i, nm in enumerate(('G4', 'A4', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4', 'G4', 'B4')): s.at(i * .25, C(('bn', nm), lambda: banjo(nf(nm), 0.24, 1.0)), 0.5, -0.1); s.at(i * .25, C(('bv', nm), lambda: violin(nf(nm) * 2, 0.09, 1.0)), 0.26, 0.2)
    for q in (0, 1, 2): s.at(q, C(('bb', q % 2), lambda: bassp(nf(['G2', 'D2'][q % 2]), 0.3)), 0.6); s.at(q, C('bk', lambda: kick(1.0, 120, 48, 0.24, 0.35)), 0.46); s.at(q + .5, C('bc', lambda: clap(1.0)), 0.34)
    for bt, ns, v in ((3, ('D3', 'F#4', 'A4', 'D5'), .8), (3.5, ('D3', 'F#4', 'C5', 'D5'), .8), (4, ('G2', 'G3', 'D4', 'B4', 'G5'), 1.1)):
        s.at(bt, C(('bs', ns), lambda: sum(banjo(nf(n), 0.5) for n in ns) / 2.2), 0.7 * v); s.at(bt, C(('bw', ns), lambda: sum(brass(nf(n), 0.16 if bt < 4 else 0.3, 1.0, 1.4) for n in ns) / 2.6), 0.5 * v); s.at(bt, C('bk', lambda: kick(1.0, 120, 48, 0.24, 0.35)), 0.5)
    s.at(4, C('bj', lambda: jaw(nf('G2'), 0.45)), 0.4, 0.2)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.13), 0.12)


SECTIONS = {'hoe': lambda d: hoedown(d, 0, 0, 'full'), 'school': lambda d: hoedown(d, 4, 1, 'school'), 'wagon': lambda d: hoedown(d, 8, 2, 'gallop'), 'dentist': lambda d: hoedown(d, 0, -3, 'dent', 144), 'mom': lambda d: hoedown(d, 4, 3, 'sweet', 132), 'mayor': lambda d: hoedown(d, 0, 0, 'march', 144),
            'fire1': lambda d: frantic(d, 0), 'fire2': lambda d: frantic(d, 1), 'fire3': lambda d: frantic(d, 2), 'fire4': lambda d: frantic(d, 3), 'fire5': lambda d: frantic(d, 5), 'halo': halo, 'tiptoe': tiptoe, 'sneak': sneak, 'showdown': showdown, 'porch': porch, 'duel': duel,
            'liftoff': liftoff, 'relaunch': relaunch, 'space': space, 'tender': tender, 'crowd': crowd, 'star': star, 'fall': fall, 'lonely': lonely, 'home': home, 'button': button, 'tension': tension, 'riser': riser}
