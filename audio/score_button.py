"""Music for 'In this town, nobody is allowed to press the giant red button' (Honkville). All melodies original.
One little tune in C minor is the button's theme: pizzicato, clarinet and a ticking clock while everybody is afraid of it,
low brass when Steve arrives, a music box at midnight, a chase, and in the morning the very same tune comes back in C major
as a jaunty march with clown accents, because the terrible button was a nose all along.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, piano, twang, tuba, xylo, mix2, rim, roll, tension, riser
from score_doomsday import C, chord, aah, mbox, pz, tick, organ


def tf(nm, key=0): return nf(nm) * 2 ** (key / 12)


# the button's theme (beat, note in C minor, note in C major, length)
TH = [(0, 'C4', 'C5', .5), (.5, 'D#4', 'E5', .5), (1, 'G4', 'G5', .75), (1.75, 'G#4', 'A5', .25), (2, 'G4', 'G5', .5), (2.5, 'F#4', 'F#5', .5), (3, 'G4', 'G5', .9),
      (4, 'C5', 'C6', .5), (4.5, 'B4', 'B5', .5), (5, 'G#4', 'A5', .75), (5.75, 'G4', 'G5', .25), (6, 'F4', 'F5', .5), (6.5, 'D#4', 'E5', .5), (7, 'D4', 'D5', .9)]
BASS = ['C3', 'G2', 'C3', 'G2', 'F2', 'C3', 'G2', 'B2']


def theme(s, off, dur_beats, inst, key=0, gain=0.5, major=False, p=0.0):
    for rep in range(int(dur_beats // 8) + 1):
        for bt, mi, ma, ln in TH: nm = ma if major else mi; s.at(off + rep * 8 + bt, C((inst.__name__, nm, ln, key), lambda: inst(tf(nm, key), ln * s.spb)), gain, p)


def p_pizz(f, d): return pluck(f, 0.3, 1.0, damp=0.984, bright=0.55, seed=int(f) % 83)
def p_clar(f, d): return reed(f, d * 0.86, 1.0)
def p_xyl(f, d): return xylo(f, 0.3, 1.0)
def p_mbox(f, d): return mbox(f, 1.3, 1.0)
def p_brass(f, d): return brass(f, d * 0.8, 1.0, 1.5)
def p_viol(f, d): return violin(f, d, 1.0)


# ---------------- the rule: everybody dives (fast, bright, dangerous) ----------------
def rule(dur, hit=2.12):
    s = Seq(164, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('rcr', lambda: crash(0.8, 1.8)), 0.3); s.sec(0, C('rst', lambda: chord(('C3', 'G3', 'C4', 'D#4', 'G4'), 0.3, 1.6)), 0.6); t = T(hit)
    s.sec(0, lp(sum(2 * ((np.cumsum(tf(n) * 2 ** (t / hit * 7 / 12)) / SR) % 1.0) - 1 for n in ('C3', 'G3', 'D#4')), 1700) * (0.3 + 0.7 * t / hit) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * np.clip((hit - t) / 0.02, 0, 1), 0.1)
    for q in range(nb):
        if q * s.spb < hit - 0.05:
            s.at(q, C(('rb', q % 8), lambda: bassp(nf(BASS[q % 8]), 0.2)), 0.6); s.at(q, C('rk', lambda: kick(1.0, 130, 46, 0.22, 0.4)), 0.46); s.at(q + .5, C('rs', lambda: snare(0.8, 200, 0.12)), 0.26, 0.1)
            for o in (0, .25, .5, .75): nm = ['C5', 'D#5', 'G5', 'F#5'][int(o * 4)]; s.at(q + o, C(('rv', nm, q % 2), lambda: violin(tf(nm, q % 2 * 2), 0.09, 1.0)), 0.3, 0.2)
    s.sec(hit, C('rti', lambda: timpani(nf('C2'), 1.0, 1.0)), 0.6); s.sec(hit, C('rh', lambda: hp(noise(0.9, seed=4), 3000) * np.exp(-T(0.9) / 0.2)), 0.1); s.sec(hit + .3, C('rx', lambda: violin(nf('G5'), 0.5, 0.8)), 0.24, 0.2)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.12), 0.115)


# ---------------- half the town: doom / pizza (two versions of the same four bars) ----------------
def doom(dur):
    s = Seq(150, dur); s.sec(0, C('dti', lambda: timpani(nf('C2'), 1.0, 1.0)), 0.6)
    for i, nm in enumerate(('C4', 'B3', 'A#3', 'A3', 'G#3')): s.at(i * .5, C(('dor', nm), lambda: mix2(organ(nf(nm), 0.26, 1.0), brass(nf(nm) / 2, 0.24, 1.0, 1.3))), 0.6)
    return norm(reverb(s.out().mean(axis=0), 1.4, 0.2), 0.1)


def pizzatime(dur):
    s = Seq(176, dur); CH = [('G3', 'B3', 'D4', 'G4'), ('D4', 'F#4', 'A4', 'C5')]
    for q in range(int(dur / s.spb) + 1): c = CH[(q // 3) % 2]; s.at(q, C(('pb', q % 3 == 0, q // 3 % 2), lambda: tuba(nf(['G2', 'D2'][q // 3 % 2]), 0.2, 1.0) if q % 3 == 0 else uke(list(c), 0.24, 1.0)), 0.7 if q % 3 == 0 else 0.5, -0.1)
    for bt, nm in ((0, 'D5'), (.5, 'E5'), (1, 'D5'), (2, 'B4'), (3, 'C5'), (3.5, 'D5'), (4, 'C5'), (5, 'A4'), (6, 'G4')):
        for k in range(3): s.at(bt + k * .17, C(('pm', nm), lambda: pluck(nf(nm), 0.2, 1.0, damp=0.993, bright=0.8, seed=5)), 0.42 - 0.08 * k, 0.15)
        s.at(bt, C(('pa', nm), lambda: reed(nf(nm), 0.16, 1.0)), 0.24, 0.2)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.12), 0.1)


# ---------------- the night watch: pizzicato, a clock and a clarinet that is trying to be brave ----------------
def watch(dur, off=0.0, lead='clar', bpm=126, key=0, rms=0.085):
    s = Seq(bpm, dur, shift=-off * 60 / bpm); nb = int(dur / s.spb + off) + 2
    for q in range(int(off), nb):
        s.at(q, C(('wb', q % 8, key), lambda: mix2(p_pizz(tf(BASS[q % 8], key), .3), 0.6 * bassp(tf(BASS[q % 8], key), 0.24))), 0.62, -0.1)
        s.at(q + .5, C(('wc', q % 8 in (4, 5), key), lambda: sum(p_pizz(tf(n, key), .2) for n in (('F3', 'G#3', 'C4') if q % 8 in (4, 5) else ('D#3', 'G3', 'C4'))) / 1.8), 0.32, 0.2)
        s.at(q, C('wt1', lambda: tick(True)), 0.26, 0.35); s.at(q + .5, C('wt0', lambda: tick(False)), 0.2, 0.35)
    theme(s, 0, nb, {'clar': p_clar, 'xyl': p_xyl, 'mbox': p_mbox, 'none': p_pizz}[lead], key, 0.46 if lead != 'none' else 0.3, False, 0.1)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.16), rms)


# ---------------- Steve ----------------
def steve(dur):
    s = Seq(96, dur); t = T(dur + .2); bed(s, lp(sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('C2', 0), ('C2', .004), ('G2', .002))), 520) * np.minimum(1, t / .2), 0.12)
    for bt, nm, ln in ((0, 'C3', .5), (.5, 'C3', .25), (.75, 'D#3', .5), (1.25, 'D3', .3), (1.6, 'F#2', 1.0)): s.at(bt, C(('sb', nm, ln), lambda: brass(nf(nm), ln * s.spb, 1.0, 1.4)), 0.8); s.at(bt, C(('st', nm, ln), lambda: tuba(nf(nm) / 2, ln * s.spb, 1.0)), 0.6)
    for q in (0, 1, 2): s.at(q, C('stk', lambda: timpani(nf('C2'), 1.0, 0.8)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.22), 0.11)


# ---------------- hugging Steve goodbye (a tiny gallop) ----------------
def gallop(dur):
    s = Seq(184, dur); seq = ['G4', 'A4', 'B4', 'C5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5']; s.sec(0, C('gc', lambda: crash(0.8, 1.7)), 0.22)
    for q in range(int(dur / s.spb) + 1):
        for o, v in ((0, 1), (.5, .5), (.75, .7)): s.at(q + o, C(('gs', o), lambda: snare(0.7, 220, 0.09)), 0.3 * v, 0.15)
        s.at(q, C(('gb', q % 2), lambda: bassp(nf(['G2', 'D2'][q % 2]), 0.2)), 0.6)
        for i in (0, 1): nm = seq[min(11, q * 2 + i)]; s.at(q + i * .5, C(('gm', nm), lambda: xylo(nf(nm) * 2, 0.2, 1.0)), 0.5, 0.1); s.at(q + i * .5, C(('gv', nm), lambda: violin(nf(nm), 0.13, 1.0)), 0.36, -0.1)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.12), 0.1)


# ---------------- munching along the breadstick ----------------
def munchrun(dur):
    s = Seq(236, dur); seq = ['C5', 'D5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5', 'B5', 'C6']
    for i in range(int(dur / s.spb * 2) + 1):
        if i * .5 * s.spb > 1.12: break
        nm = seq[min(10, i)]; s.at(i * .5, C(('mx', nm), lambda: xylo(nf(nm), 0.18, 1.0)), 0.6, -0.1); s.at(i * .5, C(('mc', nm), lambda: reed(nf(nm) / 2, 0.08, 1.0)), 0.4, 0.15); s.at(i * .5, C('mr', lambda: rim(1.0)), 0.3, 0.2)
        if i % 2 == 0: s.at(i * .5, C(('mb', i % 4), lambda: tuba(nf(['C3', 'G2'][i // 2 % 2]) , 0.12, 1.0)), 0.6)
    return norm(reverb(s.out().mean(axis=0), 0.5, 0.1), 0.1)


# ---------------- midnight: just me and the button (a western stare on a music box) ----------------
def midnight(dur):
    s = Seq(84, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('C3', 'G3', 'D#4', 'B4')], dur + .3, 1.0, 1200, 0.2, 0.3)[:len(t)], 0.34); s.sec(0, C('nb', lambda: bell(nf('C4'), 2.4, 1.0, 0.8)), 0.5, -0.1)
    for bt, nm in ((0, 'C5'), (.5, 'D#5'), (1, 'G5'), (1.75, 'G#5'), (2, 'G5'), (2.5, 'F#5'), (3, 'G5'), (4, 'C6'), (4.5, 'B5'), (5, 'G#5')): s.at(bt, C(('nm', nm), lambda: mbox(nf(nm), 1.5, 1.0)), 0.44, 0.1)
    for q in range(int(dur / s.spb) + 1): s.at(q, C('nk', lambda: kick(0.9, 64, 36, 0.36, 0.05)), 0.5); s.at(q + .3, C('nk2', lambda: kick(0.6, 60, 34, 0.3, 0.05)), 0.3); s.at(q + .5, C('nt', lambda: tick(False)), 0.24, 0.35)
    return norm(reverb(s.out().mean(axis=0), 1.9, 0.27), 0.085)


# ---------------- almost ... (strings climb while the clock slows down, the user's own clip is on top) ----------------
def itch(dur):
    s = Seq(100, dur); t = T(dur + .1); g = np.clip(t / dur, 0, 1); bed(s, lp(sum(2 * ((np.cumsum(nf(n) * 2 ** (g * 6 / 12)) / SR) % 1.0) - 1 for n in ('C4', 'C#4', 'G4')), 1500) * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * t)) * (0.2 + 0.8 * g ** 1.3), 0.07)
    tt = 0.0
    while tt < dur: s.sec(tt, C('ik', lambda: kick(1.0, 70, 36, 0.32, 0.05)), 0.6); s.sec(tt + .16, C('ik2', lambda: kick(0.7, 64, 34, 0.3, 0.05)), 0.36); tt += 0.72 - 0.3 * tt / dur
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.18), 0.075)


# ---------------- it was freezing (celesta and wind) ----------------
def frost(dur):
    s = Seq(120, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('C4', 'G4', 'D5')], dur + .3, 1.0, 2400, 0.1, 0.3)[:len(t)], 0.2)
    for i in range(int(dur / s.spb * 4) + 1): nm = ['C7', 'G6', 'D#6', 'G6', 'B6', 'G6', 'D6', 'G6'][i % 8]; s.at(i * .25, C(('fz', nm), lambda: mbox(nf(nm) / 2, 0.6, 0.9)), 0.3, -0.3 + 0.6 * (i % 2))
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.3), 0.08)


# ---------------- do not forget to press (three hits, one per row of the sign) ----------------
def verdict(dur, hits=(0.0, 0.40, 0.72)):
    s = Seq(100, dur); t = T(dur + .2); bed(s, lp(sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('C2', 0), ('G2', .003), ('C3', -.003), ('D#3', .002))), 700) * np.minimum(1, t / .1), 0.09)
    for i, h in enumerate(hits): ns = (('C3', 'G3', 'C4', 'D#4'), ('C3', 'G#3', 'C4', 'F4'), ('B2', 'G3', 'D4', 'F#4'))[i]; s.sec(h, C(('vb', i), lambda: sum(brass(nf(n), 0.34 if i < 2 else 0.6, 1.0, 1.6) for n in ns) / 2.2), 0.9); s.sec(h, C(('vt', i), lambda: timpani(nf(['C2', 'C2', 'G1'][i]), 1.0, 1.0)), 0.7); s.sec(h, C('vk', lambda: kick(1.0, 100, 40, 0.4, 0.3)), 0.6)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.24), 0.12)


# ---------------- the ground shakes, the town runs (the theme at full speed) ----------------
def chase(dur):
    s = Seq(188, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('hcr', lambda: crash(1.0, 2.0)), 0.3)
    for q in range(nb):
        k = q // 8; s.at(q, C(('hb', q % 8, k), lambda: mix2(bassp(tf(BASS[q % 8], k), 0.18), 0.8 * brass(tf(BASS[q % 8], k), 0.14, 1.0, 1.3))), 0.6); s.at(q, C('hk', lambda: kick(1.0, 130, 46, 0.2, 0.4)), 0.46)
        for o in (0, .25, .5, .75): s.at(q + o, C('hs', lambda: hp(snare(0.6, 220, 0.07), 900)), 0.32 if o == .5 else 0.15, 0.2)
        for o in (0, .5): nm = ['C5', 'G5', 'D#5', 'G5'][(q * 2 + int(o * 2)) % 4]; s.at(q + o, C(('hv', nm, k), lambda: violin(tf(nm, k), 0.12, 1.0)), 0.26, -0.2)
    theme(s, 0, nb, p_brass, 0, 0.62, False, 0.1); theme(s, 0, nb, p_xyl, 12, 0.3, False, -0.15)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.11), 0.12)


# ---------------- so I jumped (time stops; a choir over a drum roll that never arrives) ----------------
def leap(dur):
    s = Seq(80, dur); t = T(dur + .05); g = np.clip(t / dur, 0, 1); y = aah([nf(n) for n in ('C4', 'G4', 'C5', 'D#5')], dur + .1, 1.0)[:len(t)]; bed(s, y * (0.3 + 0.7 * g), 0.8); s.sec(0, roll(nf('C2'), dur, 1.0) * np.linspace(0.2, 1, len(roll(nf('C2'), dur, 1.0))), 0.4)
    f = nf('G4') * 2 ** (g * 12 / 12); bed(s, np.sin(2 * np.pi * np.cumsum(f) / SR) * g ** 1.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 14 * t)), 0.16)
    for i, nm in enumerate(('C6', 'G5', 'D#6', 'G6', 'C7')): s.sec(i * 0.16, C(('lp', nm), lambda: mbox(nf(nm) / 2, 1.2, 0.9)), 0.26, -0.3 + 0.15 * i)
    return norm(reverb(s.out().mean(axis=0), 1.9, 0.26), 0.1)


# ---------------- the hills open their eyes ----------------
def eyes(dur, hit=0.62):
    s = Seq(70, dur); t = T(dur + .3); st = np.clip((t - hit) / .06, 0, 1); bed(s, lp(sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('C2', 0), ('C2', .004), ('F#2', .002))), 480) * (0.35 + 0.65 * st), 0.12)
    s.sec(hit, C('ey', lambda: sum(brass(nf(n), 1.0, 1.0, 1.7) for n in ('C2', 'C3', 'G3', 'C#4', 'F#4')) / 2.4), 0.8); s.sec(hit, C('eyt', lambda: timpani(nf('C2'), 1.0, 1.6)), 0.7); s.sec(hit, C('eyc', lambda: crash(0.9, 2.2)), 0.24); s.sec(hit, aah([nf(n) for n in ('C4', 'C#4', 'G4', 'G#4')], max(dur - hit, .4) + .2, 1.0), 0.5)
    for i, nm in enumerate(('G5', 'F#5')): s.sec(hit + 0.86 + i * 0.26, C(('eyx', nm), lambda: p_pizz(nf(nm), .3)), 0.4)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.28), 0.115)


# ---------------- it was a nose (the camera goes up, the theme turns to C major) ----------------
def reveal(dur, hit=0.95):
    s = Seq(96, dur); t = T(hit); g = t / hit; s.sec(0, roll(nf('G1'), hit, 1.0) * np.linspace(.15, 1, len(roll(nf('G1'), hit, 1.0))), 0.4)
    for i, nm in enumerate(('G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7')): s.sec(i * hit / 11, C(('vh', nm), lambda: pluck(nf(nm), 0.9, 1.0, damp=0.996, bright=0.6, seed=int(nf(nm)) % 91)), 0.36, -0.4 + i * 0.08)
    s.sec(hit, C('vcr', lambda: crash(1.0, 2.6)), 0.34); s.sec(hit, C('vti', lambda: timpani(nf('C2'), 1.0, 1.6)), 0.6); d = max(dur - hit, .5) + .3; s.sec(hit, aah([nf(n) for n in ('C4', 'E4', 'G4', 'C5', 'E5')], d, 1.0), 0.9); s.sec(hit, sum(brass(nf(n), d - .2, 1.0, 1.4) for n in ('C3', 'G3', 'E4', 'G4')) / 2.4, 0.6)
    for bt, nm, ln in ((0, 'C5', .5), (.5, 'E5', .5), (1, 'G5', 1.2)): s.sec(hit + bt * s.spb, C(('vm', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0) + 0.7 * violin(nf(nm) * 2, ln * s.spb, 1.0)), 0.5, 0.1)
    return norm(reverb(s.out().mean(axis=0), 2.2, 0.3), 0.125)


# ---------------- the giant talks: big, slow, very relieved ----------------
def giant(dur):
    s = Seq(104, dur); nb = int(dur / s.spb) + 2
    for q in range(nb): s.at(q, C(('ib', q % 4), lambda: tuba(nf(['C2', 'G1', 'F2', 'G1'][q % 4]) * (1 if q % 4 != 1 else 2), 0.36, 1.0)), 0.7); s.at(q + .5, C(('ic', q % 4 == 2), lambda: chord(('F3', 'A3', 'C4') if q % 4 == 2 else ('E3', 'G3', 'C4'), 0.16, 1.2)), 0.4, -0.2); s.at(q, C('ik', lambda: kick(0.9, 90, 42, 0.26, 0.2)), 0.4)
    theme(s, 0, nb, p_clar, -12, 0.5, True, 0.15)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.085)


# ---------------- every single morning (the theme as a parade) ----------------
def morning(dur):
    s = Seq(150, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('ocr', lambda: crash(0.8, 1.8)), 0.26)
    for q in range(nb):
        s.at(q, C(('ob', q % 4), lambda: tuba(nf(['C3', 'G2', 'C3', 'G2'][q % 4]), 0.2, 1.0)), 0.7); s.at(q + .5, C('oc', lambda: uke(['C4', 'E4', 'G4', 'C5'], 0.26, 1.0)), 0.44, -0.15); s.at(q, C('ok', lambda: kick(1.0, 120, 48, 0.22, 0.35)), 0.44); s.at(q + .5, C('ocl', lambda: clap(1.0)), 0.3, 0.1)
        for o in (0, .5, .75): s.at(q + o, C('osn', lambda: snare(0.5, 230, 0.08)), 0.18, 0.2)
    theme(s, 0, nb, p_brass, -12, 0.5, True, 0.1); theme(s, 0, nb, p_xyl, 0, 0.42, True, -0.1)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.12), 0.11)


# ---------------- the pizza people are sad ----------------
def sad(dur):
    s = Seq(92, dur)
    for bt, nm, ln in ((0, 'G4', .5), (.5, 'E4', .5), (1, 'D#4', .5), (1.5, 'D4', 1.0)): s.at(bt, C(('qv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0)), 0.6, 0.1); s.at(bt, C(('qa', nm), lambda: reed(nf(nm) / 2, 0.3, 1.0)), 0.3, -0.2)
    s.sec(0, C('qp', lambda: piano(nf('C3'), 1.4, 1.0)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.085)


# ---------------- pizza rain ----------------
def feast(dur):
    s = Seq(176, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('acr', lambda: crash(1.0, 2.0)), 0.3); CH = [('G3', 'B3', 'D4', 'G4'), ('D4', 'F#4', 'A4', 'C5')]
    for q in range(nb): c = CH[(q // 4) % 2]; s.at(q, C(('ab', q % 2, q // 4 % 2), lambda: tuba(nf([['G2', 'D2'], ['D2', 'A2']][q // 4 % 2][q % 2]), 0.18, 1.0)), 0.7); s.at(q + .5, C(('ac', q // 4 % 2), lambda: uke(list(c), 0.24, 1.0)), 0.5, -0.12); s.at(q, C('ak', lambda: kick(1.0, 120, 48, 0.2, 0.35)), 0.46); s.at(q + .5, C('acl', lambda: clap(1.0)), 0.34, 0.1)
    for bt, nm in ((0, 'G5'), (.5, 'A5'), (1, 'B5'), (1.5, 'A5'), (2, 'G5'), (2.5, 'D5'), (3, 'G5'), (4, 'A5'), (4.5, 'B5'), (5, 'C6'), (5.5, 'B5'), (6, 'A5'), (6.5, 'F#5'), (7, 'A5')):
        for k in range(2): s.at(bt + k * .25, C(('am', nm), lambda: pluck(nf(nm), 0.2, 1.0, damp=0.993, bright=0.8, seed=5)), 0.44 - 0.1 * k, 0.15)
        s.at(bt, C(('ax', nm), lambda: violin(nf(nm), 0.15, 1.0)), 0.34, -0.12)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.13), 0.115)


# ---------------- that's not basil (plink, plink ... and a last chord) ----------------
def basil(dur, hit=1.36):
    s = Seq(120, dur)
    for i, nm in enumerate(('C5', 'G4', 'F#4', 'G4')): s.sec(i * 0.26, C(('zz', nm), lambda: p_pizz(nf(nm), .3)), 0.6, -0.1)
    for tt, ns, v in ((hit, ('C3', 'E4', 'G4', 'C5'), 1.0),): s.sec(tt, C(('zc', ns), lambda: sum(brass(nf(n), 0.2, 1.0, 1.5) for n in ns) / 2.3), 0.8 * v); s.sec(tt, C('zt', lambda: timpani(nf('C2'), 1.0, 0.7)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 0.6, 0.12), 0.095)


SECTIONS = {'rule': rule, 'doom': doom, 'pizzatime': pizzatime, 'watch': lambda d: watch(d, 0, 'clar'), 'pigeon': lambda d: watch(d, 0, 'xyl', 132), 'steve': steve, 'gallop': gallop, 'sticknight': lambda d: watch(d, 0, 'clar', 138, 2), 'munchrun': munchrun, 'midnight': midnight, 'itch': itch, 'frost': frost,
            'verdict': verdict, 'chase': chase, 'leap': leap, 'eyes': eyes, 'reveal': reveal, 'giant': giant, 'morning': morning, 'sad': sad, 'feast': feast, 'basil': basil, 'tension': itch, 'riser': riser}   # 'tension' also survives in the version with the background track
