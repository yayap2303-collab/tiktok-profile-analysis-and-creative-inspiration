"""Music for 'In this town, one person gets to delete one thing forever' (Keyboard Town, New Year's Eve). All melodies original,
except the short New Year's quote (Auld Lang Syne, traditional, public domain).
The joke lives in the music, too: the little theme leans on the note E. When the letter E is deleted the note E disappears from the
music (a dry key click falls into the hole) and it only comes back, very loudly, when the upside-down 3 turns out to be an E.
After the number 3 is gone, the third beat of the New Year's march is missing, and the last lick stops right before its last note, an E.
"""
import numpy as np
from synth import *
from score_storm import Seq, norm, bed, bassp, uke, reed, violin, piano, twang, tuba, xylo, mix2, rim, roll, tension
from score_doomsday import C, chord, aah, mbox, pz, tick, organ


def tf(nm, key=0): return nf(nm) * 2 ** (key / 12)
def p_xyl(f, d): return xylo(f, 0.32, 1.0)
def p_clar(f, d): return reed(f, d * 0.88, 1.0)
def p_viol(f, d): return violin(f, d, 1.0)
def p_brass(f, d): return brass(f, d * 0.82, 1.0, 1.5)
def p_mbox(f, d): return mbox(f, 1.3, 1.0)
def p_whis(f, d): return whistle(f, d * 0.92, 1.0)
def p_twang(f, d): return twang(f, 0.4, 1.0)
def p_acc(f, d): return 0.6 * reed(f, d * 0.94, 1.0, 1.3) + 0.6 * reed(f * 1.007, d * 0.94, 1.0, 1.3)
def p_pizz(f, d): return pluck(f, 0.3, 1.0, damp=0.984, bright=0.55, seed=int(f) % 83)
def clack(): return hp(noise(0.05, seed=12), 1800) * np.exp(-T(0.05) / 0.006) + 0.5 * np.sin(2 * np.pi * 420 * T(0.05)) * np.exp(-T(0.05) / 0.012)
def stab(ns, d=0.22, b=1.6): return sum(brass(nf(n), d, 1.0, b) for n in ns) / 2.3
def square(f, d, duty=0.5): t = T(d); return lp(np.where((f * t) % 1.0 < duty, 1.0, -1.0), 5200) * np.minimum(1, np.minimum(t / 0.004, (d - t) / 0.02))


# the theme: beat, note, length
TH = [(0, 'E5', .5), (.5, 'E5', .25), (.75, 'G5', .5), (1.5, 'E5', .5), (2, 'C5', .5), (2.5, 'D5', .5), (3, 'E5', .9),
      (4, 'A5', .5), (4.5, 'G5', .5), (5, 'E5', .7), (5.75, 'D5', .25), (6, 'C5', .5), (6.5, 'D5', .5), (7, 'C5', .9)]


def theme(s, off, beats, inst, key=0, gain=0.5, gone=False, p=0.0, octave=0, start=0):
    for rep in range(int((beats + start) // 8) + 1):
        for bt, nm, ln in TH:
            b = rep * 8 + bt - start
            if b < 0 or b >= beats: continue
            if gone and nm[0] == 'E': s.at(off + b, C('clack', clack), gain * 0.62, p); continue
            s.at(off + b, C((inst.__name__, nm, ln, key, octave, round(s.spb, 4)), lambda: inst(tf(nm, key + 12 * octave), ln * s.spb)), gain, p)


# ---------------- New Year's Eve, a whole town in front of one key (disco march, straight into the jump) ----------------
def newyear(dur):
    s = Seq(158, dur); nb = int(dur / s.spb) + 2; s.sec(0, C('ncr', lambda: crash(1.0, 2.2)), 0.3)
    for q in range(nb):
        s.at(q, C('nk', lambda: kick(1.0, 130, 46, 0.24, 0.45)), 0.62); r = ['C2', 'C2', 'F2', 'G2'][(q // 2) % 4]
        s.at(q, C(('nb', r), lambda: bassp(nf(r), 0.16)), 0.6); s.at(q + .5, C(('nb8', r), lambda: bassp(nf(r) * 2, 0.16)), 0.52)
        if q % 2: s.at(q, C('nc', lambda: clap(1.0)), 0.42, 0.08)
        s.at(q + .5, C('nh', lambda: hat(0.8, True)), 0.16, 0.25); s.at(q + .25, C('nh2', lambda: hat(0.6)), 0.12, 0.25); s.at(q + .75, C('nh2', lambda: hat(0.6)), 0.12, 0.25)
        ch = [('C4', 'E4', 'G4', 'C5'), ('C4', 'E4', 'G4', 'C5'), ('F4', 'A4', 'C5'), ('G4', 'B4', 'D5')][(q // 2) % 4]; s.at(q + .5, C(('nch', ch), lambda: uke(list(ch), 0.2, 1.0)), 0.4, -0.2)
    theme(s, 0, nb, p_brass, 0, 0.5, p=0.05); theme(s, 0, nb, p_xyl, 0, 0.34, p=-0.15, octave=1)
    t = T(dur + .05); g = np.clip(t / dur, 0, 1); bed(s, hp(noise(dur + .05, seed=3), 1500) * g ** 3, 0.10)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.12), 0.115)


# ---------------- pressed: gone, forever (a hit, a falling glissando, a second hit on "forever") ----------------
def forever(dur, h2=0.64):
    s = Seq(120, dur); t = T(1.0); s.sec(0, C('fk', lambda: kick(1.0, 170, 32, 0.8, 0.5)), 0.9); s.sec(0, C('fs', lambda: stab(('C2', 'G2', 'C3', 'G3'), 0.34, 1.7)), 0.9); s.sec(0, C('ft', lambda: timpani(nf('C2'), 1.0, 1.3)), 0.6)
    f = nf('G5') * 2 ** (-3.2 * (t / 1.0) ** 0.7); s.sec(0.04, lp(2 * ((np.cumsum(f) / SR) % 1.0) - 1, 2600) * np.exp(-t / 0.42), 0.16)
    s.sec(h2, C('fs2', lambda: stab(('C2', 'F#2', 'C3', 'D#3', 'F#3'), 0.62, 1.8)), 0.9); s.sec(h2, C('ft2', lambda: timpani(nf('F#1'), 1.0, 1.4)), 0.7); s.sec(h2, aah([nf(n) for n in ('C4', 'D#4', 'F#4', 'C5')], max(dur - h2, .3), 1.0), 0.6)
    return norm(reverb(s.out().mean(axis=0), 1.7, 0.24), 0.12)


# ---------------- Lisa, Tommy, Grandma: the same lick three times, always one step higher, cut off by the poof ----------------
def trio(dur, starts=(0.02, 1.42, 2.60), cuts=(0.93, 2.16, 3.69)):
    y = np.zeros(int(dur * SR))
    for i, (a, b) in enumerate(zip(starts, cuts)):
        d = b - a; s = Seq(174, d + 0.5); key = i * 2; nb = int(d / s.spb) + 2; lead = (p_xyl, p_twang, p_acc)[i]
        for q in range(nb):
            if q * s.spb > d - 0.03: break
            s.at(q, C(('tb', key, q % 2), lambda: tuba(tf(['C3', 'G2'][q % 2], key), 0.17, 1.0)), 0.66); s.at(q + .5, C(('tu', key), lambda: sum(pluck(tf(n, key), 0.16, 1.0, damp=0.99, bright=0.7, seed=9) for n in ('E4', 'G4', 'C5')) / 2.0), 0.42, -0.2)
            s.at(q, C('tk', lambda: kick(0.9, 120, 48, 0.18, 0.4)), 0.42); s.at(q + .5, C('tc', lambda: clap(0.8)), 0.24, 0.1)
        theme(s, 0, d / s.spb - 0.1, lead, key, 0.56, p=0.08)
        z = s.out().mean(axis=0); m = int(d * SR); z[m:m + 200] *= np.linspace(1, 0, 200); z[m + 200:] = 0
        hit = stab([['C3', 'G3', 'E4', 'C5'], ['D3', 'A3', 'F#4', 'D5'], ['E3', 'B3', 'G#4', 'E5']][i], 0.15, 1.8); e = min(len(hit), len(z) - m); z[m:m + e] += 0.7 * hit[:e]
        i0 = int(a * SR); n = min(len(z), len(y) - i0)
        if n > 0: y[i0:i0 + n] += z[:n]
    return norm(reverb(y, 0.6, 0.1), 0.105)


# ---------------- grandma without a speed limit (surf guitar at full speed) ----------------
def scoot(dur):
    s = Seq(212, dur); s.sec(0, C('scr', lambda: crash(1.0, 2.0)), 0.3); R = ['A2', 'A2', 'C3', 'A2', 'D3', 'A2', 'C3', 'G2']; M = ['A4', 'A4', 'C5', 'A4', 'D5', 'D#5', 'D5', 'C5', 'A4', 'A4', 'G4', 'A4', 'C5', 'A4', 'G4', 'E4']
    for q in range(int(dur / s.spb) + 2):
        s.at(q, C(('sb', R[q % 8]), lambda: mix2(bassp(nf(R[q % 8]), 0.2), 0.8 * twang(nf(R[q % 8]), 0.24, 1.0))), 0.62); s.at(q, C('sk', lambda: kick(1.0, 130, 46, 0.2, 0.4)), 0.46)
        for o in (0, .25, .5, .75): nm = M[(q * 2 + int(o * 2)) % 16]; s.at(q + o, C(('sg', nm), lambda: twang(nf(nm), 0.16, 1.0)), 0.44, 0.15); s.at(q + o, C('sh', lambda: hat(0.6)), 0.12, 0.3)
        if q % 2: s.at(q, C('ss', lambda: snare(1.0, 190, 0.16)), 0.5, 0.05)
        else: s.at(q + .5, C('ss2', lambda: snare(0.7, 210, 0.1)), 0.26, 0.05)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.16), 0.115)


# ---------------- and tonight it's my turn (the theme, whistled, with every E in place) ----------------
def myturn(dur):
    s = Seq(150, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        s.at(q, C(('mb', q % 4), lambda: bassp(nf(['C3', 'G2', 'F2', 'G2'][q % 4]), 0.24)), 0.6); s.at(q + .5, C(('mu', q % 4), lambda: uke([['C4', 'E4', 'G4'], ['C4', 'E4', 'G4'], ['C4', 'F4', 'A4'], ['B3', 'D4', 'G4']][q % 4], 0.24, 1.0)), 0.46, -0.18)
        s.at(q, C('mk', lambda: kick(0.8, 110, 46, 0.2, 0.3)), 0.36); s.at(q + .5, C('mr', lambda: rim(0.8)), 0.2, 0.2)
    theme(s, 0, nb, p_whis, 0, 0.5, p=0.05)
    for bt, nm, ln in TH:
        if nm[0] == 'E' and bt < nb: s.at(bt, C('mbell', lambda: bell(nf('E6'), 0.7, 1.0, 0.8)), 0.16, 0.2)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.15), 0.095)


# ---------------- a (computer) mouse runs up my leg ----------------
def mousey(dur):
    s = Seq(150, dur); run = ['C4', 'D4', 'D#4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5', 'B5', 'C6']; n = int(dur / (s.spb / 4))
    for i in range(n):
        nm = run[min(len(run) - 1, int(i * len(run) / max(1, n)))]; s.at(i * .25, C(('rx', nm), lambda: xylo(nf(nm), 0.12, 1.0)), 0.46, -0.3 + 0.6 * i / max(1, n)); s.at(i * .25, C(('rp', nm), lambda: p_pizz(nf(nm), .2)), 0.4, 0.1)
        if i % 2 == 0: s.at(i * .25, C('rr', lambda: rim(0.9)), 0.22, 0.2)
        if i % 4 == 0: s.at(i * .25, C(('rt', i // 4 % 2), lambda: tuba(nf(['C3', 'F#2'][i // 4 % 2]), 0.13, 1.0)), 0.55)
    t = T(dur + .05); g = np.clip((t - dur * .35) / (dur * .65), 0, 1); bed(s, lp(sum(2 * ((np.cumsum(nf(n_) * 2 ** (g * 9 / 12)) / SR) % 1.0) - 1 for n_ in ('C5', 'F#5')), 3200) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) * g ** 1.5, 0.07)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.12), 0.1)


# ---------------- EEEEEEEE (the whole orchestra screams an E) ----------------
def eee(dur):
    s = Seq(200, dur); t = T(dur + .02); y = sum(2 * ((nf(n) * (1 + 0.006 * np.sin(2 * np.pi * 7.3 * t + i)) * t) % 1.0) - 1 for i, n in enumerate(('E5', 'E6', 'F6', 'E4'))); bed(s, lp(y, 5200) * (0.6 + 0.4 * np.sin(2 * np.pi * 15 * t)), 0.07); s.sec(0, C('ec', lambda: crash(1.0, 1.8)), 0.36)
    for q in range(int(dur / s.spb) + 1):
        for o in (0, .5): nm = ['E3', 'D#3', 'E3', 'F3'][(q * 2 + int(o * 2)) % 4]; s.at(q + o, C(('eb', nm), lambda: brass(nf(nm), 0.12, 1.0, 1.7)), 0.55); s.at(q + o, C('es', lambda: snare(0.8, 220, 0.09)), 0.26, 0.15)
        s.at(q, C('ek', lambda: kick(1.0, 130, 46, 0.2, 0.4)), 0.5)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.13), 0.115)


# ---------------- DELETING THE LETTER E (the computer eats the note E, quieter every time) ----------------
def deleting(dur):
    s = Seq(150, dur); seq = ['E4', 'G4', 'B4', 'E5', 'B4', 'G4']; n = int(dur / (s.spb / 4)); t = T(dur + .05); bed(s, lp(2 * ((nf('E2') * t) % 1.0) - 1 + 2 * ((nf('E2') * 1.004 * t) % 1.0) - 1, 420), 0.09)
    for i in range(n): nm = seq[i % 6]; g = (1 - i / n) if nm[0] == 'E' else 1.0; s.at(i * .25, C(('dq', nm), lambda: square(nf(nm), s.spb / 4 * 0.8, 0.25)), 0.22 * g, -0.25 + 0.5 * (i % 2)); s.at(i * .25, C('dt', lambda: tick(False)), 0.16, 0.3)
    for q in range(int(dur / s.spb) + 1): s.at(q, C('dk', lambda: kick(1.0, 80, 38, 0.3, 0.1)), 0.55)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.12), 0.085)


# ---------------- the bakery (a little waltz with holes in it) ----------------
def bakery(dur):
    s = Seq(204, dur)
    for q in range(int(dur / s.spb) + 2):
        if q % 3 == 0: s.at(q, C(('kb', q // 3 % 2), lambda: tuba(nf(['C3', 'G2'][q // 3 % 2]), 0.2, 1.0)), 0.7)
        else: s.at(q, C(('kc', q // 3 % 2), lambda: sum(p_acc(nf(n), 0.14) for n in (('G3', 'C4', 'G4') if q // 3 % 2 == 0 else ('G3', 'B3', 'D4'))) / 2.4), 0.46, -0.15)
    for bt, nm, ln in ((0, 'G5', 1), (1, None, 1), (2, 'C5', 1), (3, 'D5', 1.5), (4.5, None, .5), (5, 'G5', 1), (6, 'C6', 2)):
        if nm is None: s.at(bt, C('clack', clack), 0.36, 0.15)
        else: s.at(bt, C(('km', nm, ln), lambda: p_acc(nf(nm), ln * s.spb)), 0.6, 0.12)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.15), 0.1)


# ---------------- forty Brads (extremely relaxed) ----------------
def bro(dur):
    s = Seq(104, dur); s.sec(0, C('gc', lambda: crash(0.6, 1.2)), 0.16)
    for rep in range(int(dur / s.spb // 4) + 1):
        for bt, nm, ln in ((0, 'C2', .4), (.75, 'C3', .15), (1.25, 'A#2', .2), (1.5, 'C3', .3), (2.5, 'F2', .25), (2.75, 'G2', .25), (3.25, 'A#2', .2), (3.5, 'G2', .3)): s.at(rep * 4 + bt, C(('gb', nm, ln), lambda: mix2(bassp(nf(nm), ln * 0.9), 0.5 * twang(nf(nm), 0.2, 1.0))), 0.8)
    for q in range(int(dur / s.spb) + 2):
        s.at(q, C('gk', lambda: kick(1.0, 110, 44, 0.26, 0.35)), 0.5 if q % 2 == 0 else 0.0)
        if q % 2: s.at(q, C('gs', lambda: hp(clap(1.0, 0.12), 1400)), 0.4, 0.1)
        for o in (0, .5): s.at(q + o + (.08 if o else 0), C('gh', lambda: hat(0.7)), 0.16, 0.25)
        s.at(q + .5, C('gch', lambda: sum(organ(nf(n), 0.12, 1.0) for n in ('A#3', 'D4', 'G4')) / 2), 0.32, -0.2)
    return norm(reverb(s.out().mean(axis=0), 0.6, 0.1), 0.105)


# ---------------- the mayor (short, important) ----------------
def mayor(dur):
    s = Seq(112, dur)
    for bt, ns, ln in ((0, ('C3', 'G3', 'C4'), .4), (.5, ('C3', 'G3', 'C4'), .2), (.75, ('F3', 'A3', 'C4', 'F4'), .25), (1, ('G3', 'B3', 'D4', 'G4'), .6)): s.at(bt, C(('yb', bt), lambda: stab(ns, ln * s.spb, 1.4)), 0.8); s.at(bt, C(('yt', bt), lambda: tuba(nf(ns[0]) / 2, ln * s.spb, 1.0)), 0.5)
    s.at(0, C('ys', lambda: snare(0.8, 200, 0.12)), 0.2); s.at(1, C('ys', lambda: snare(0.8, 200, 0.12)), 0.24)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.18), 0.1)


# ---------------- a bard instead of a beard (a very cheerful lute; there is no E in his scale either) ----------------
def bard(dur):
    s = Seq(148, dur); mel = ['D5', 'F5', 'A5', 'G5', 'F5', 'G5', 'A5', 'D6', 'C6', 'A5', 'G5', 'F5', 'D5', 'F5', 'G5', 'A5', 'G5', 'F5', 'C5', 'F5', 'D5', 'D5', 'A4', 'D5']; sp = s.spb / 3
    for i in range(int(dur / sp) + 1):
        nm = mel[i % len(mel)]; s.sec(i * sp, C(('ll', nm), lambda: pluck(nf(nm), 0.5, 1.0, damp=0.993, bright=0.95, seed=4)), 0.6, 0.1); s.sec(i * sp, C(('ll2', nm), lambda: pluck(nf(nm) / 2, 0.5, 1.0, damp=0.993, bright=0.9, seed=6)), 0.3, -0.1)
        if i % 3 == 0: s.sec(i * sp, C(('ld', i // 3 % 4), lambda: sum(pluck(nf(n), 0.4, 1.0, damp=0.992, bright=0.7, seed=8) for n in (('D3', 'A3', 'D4') if i // 3 % 4 < 2 else ('C3', 'G3', 'C4'))) / 1.8), 0.55, -0.2); s.sec(i * sp, C('lt', lambda: tom(150, 0.8, 0.2)), 0.36)
        if i % 3 == 2: s.sec(i * sp, C('lj', lambda: sleigh(0.8)), 0.16, 0.3)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.15), 0.115)


# ---------------- we ran out of time (tick, tock, and the clock slides down) ----------------
def clocky(dur, fall=0.80):
    s = Seq(120, dur)
    for i in range(int(fall / .25) + 1): s.sec(i * .25, C(('ck', i % 2), lambda: tick(i % 2 == 0)), 0.55, 0.1); s.sec(i * .25, C(('cp', i % 2), lambda: p_pizz(nf(['C4', 'G3'][i % 2]), .2)), 0.5, -0.1)
    d = max(0.3, dur - fall); t = T(d); f = nf('C4') * 2 ** (-1.6 * (t / d) ** 1.2); s.sec(fall, reedish(f, d), 0.5); s.sec(fall, C('ct', lambda: timpani(nf('C2'), 1.0, 0.8)), 0.4)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.09)


def reedish(f, d):
    ph = np.cumsum(f) / SR; y = sum(np.sin(2 * np.pi * ph * k) / k for k in (1, 3, 5, 7)); t = T(d); y = y[:len(t)]; return y * np.minimum(1, np.minimum(t[:len(y)] / 0.02, (d - t[:len(y)]) / 0.08)) * 0.5


# ---------------- hi, I'm Tim (ukulele, a small whistle, nothing to worry about) ----------------
def tim(dur):
    s = Seq(138, dur); nb = int(dur / s.spb) + 2; ch = [['C4', 'G4', 'C5'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5'], ['C4', 'G4', 'C5']]
    for q in range(nb):
        s.at(q, C(('ib', q % 4), lambda: bassp(nf(['C3', 'F2', 'G2', 'C3'][q % 4]), 0.24)), 0.56)
        for o, v in ((0, .7), (.5, 1), (.75, .6)): s.at(q + o, C(('iu', q % 4, o), lambda: uke(ch[q % 4], 0.2, 1.0, up=o == .75)), 0.42 * v, -0.15)
        s.at(q + .5, C('is', lambda: shaker(0.8)), 0.2, 0.3)
    theme(s, 0, nb, p_whis, 0, 0.5, gone=True, p=0.1)
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.12), 0.095)


# ---------------- so midnight never came (everybody waits; the clock does not) ----------------
def nomid(dur):
    s = Seq(100, dur); s.sec(0, C('oc', lambda: bell(nf('G4'), 1.4, 0.9, 0.6)), 0.3)
    for bt, nm, ln in ((0, 'G3', .7), (.75, 'F3', .25), (1.0, 'D#3', .5), (1.5, 'D3', .9)): s.at(bt, C(('om', nm, ln), lambda: reed(nf(nm), ln * s.spb, 1.0)), 0.6, 0.1); s.at(bt, C(('ob', nm), lambda: p_pizz(nf(nm) / 2, .3)), 0.5, -0.1)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.2), 0.085)


# ---------------- hate mail (low, tense, faster and faster) ... hat mail (charleston) ----------------
def hatem(dur):
    s = Seq(132, dur); t = T(dur + .05); g = np.clip(t / dur, 0, 1); bed(s, lp(sum(2 * ((np.cumsum(nf(n) * 2 ** (g * 4 / 12)) / SR) % 1.0) - 1 for n in ('C3', 'F#3', 'C4')), 1500) * (0.4 + 0.6 * g) * (0.6 + 0.4 * np.sin(2 * np.pi * 10 * t)), 0.07)
    for i in range(int(dur / s.spb * 2) + 1): nm = ['C2', 'C2', 'C#2', 'C2'][i % 4]; s.at(i * .5, C(('hb', nm), lambda: mix2(brass(nf(nm) * 2, 0.16, 1.0, 1.4), tuba(nf(nm), 0.16, 1.0))), 0.7); s.at(i * .5, C('hk', lambda: kick(0.9, 90, 40, 0.26, 0.2)), 0.5); s.at(i * .5 + .25, C('hs', lambda: snare(0.5, 220, 0.08)), 0.2, 0.2)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.14), 0.1)


def hats(dur):
    s = Seq(216, dur); s.sec(0, C('zc', lambda: crash(0.9, 1.5)), 0.26); CH = [('F3', 'A3', 'C4', 'F4'), ('F3', 'A3', 'C4', 'F4'), ('G3', 'B3', 'D4', 'F4'), ('G3', 'B3', 'D4', 'F4')]
    for q in range(int(dur / s.spb) + 2):
        c = CH[(q // 2) % 4]
        if q % 2 == 0: s.at(q, C(('zb', c[0]), lambda: tuba(nf(c[0]) / 2, 0.16, 1.0)), 0.72)
        else: s.at(q, C(('zu', c), lambda: sum(twang(nf(n) * 2, 0.16, 1.0) for n in c) / 2.6), 0.55, -0.15); s.at(q, C('zs', lambda: rim(1.0)), 0.32, 0.15)
    for bt, nm, ln in ((0, 'C5', .5), (1.5, 'C5', .5), (2, 'D5', .5), (3, 'F5', 1), (4.5, 'D5', .5), (5, 'B4', .5), (6, 'G4', .5), (6.5, 'A4', .5), (7, 'B4', 1)): s.at(bt, C(('zm', nm, ln), lambda: brass(nf(nm), ln * s.spb * .8, 1.0, 1.9)), 0.6, 0.12); s.at(bt, C(('zx', nm), lambda: xylo(nf(nm) * 2, 0.2, 1.0)), 0.3, -0.1)
    return norm(reverb(s.out().mean(axis=0), 0.6, 0.1), 0.11)


# ---------------- the huge mob (war drums) ... the hug mob ----------------
def mob(dur):
    s = Seq(126, dur); t = T(dur + .1); g = np.clip(t / dur, 0, 1); bed(s, lp(sum(2 * ((nf(n) * (1 + d) * t) % 1.0) - 1 for n, d in (('C2', 0), ('C2', .004), ('G2', .002), ('C#3', -.003))), 620) * (0.4 + 0.6 * g), 0.10); bed(s, aah([nf(n) for n in ('C3', 'G3', 'C4')], dur + .1, 1.0)[:len(t)] * g, 0.4)
    for q in range(int(dur / s.spb) + 2):
        for o, v in ((0, 1), (.5, .5), (.75, .7)): s.at(q + o, C(('wt', o), lambda: timpani(nf('C2') * (1 if o else 1), 1.0, 0.5)), 0.7 * v); s.at(q + o, C('wm', lambda: tom(92, 1.0, 0.3)), 0.6 * v, -0.2)
        s.at(q, C('wk', lambda: kick(1.0, 100, 38, 0.32, 0.3)), 0.6); s.at(q, C(('wb', q % 4), lambda: stab([('C3', 'G3'), ('C3', 'G3'), ('C#3', 'G#3'), ('C3', 'F#3')][q % 4], 0.22, 1.7)), 0.7)
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.12)


def hug(dur):
    s = Seq(76, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('F3', 'A3', 'C4', 'G4')], dur + .3, 1.0, 2200, 0.05, 0.3)[:len(t)], 0.4); bed(s, aah([nf(n) for n in ('A4', 'C5', 'F5')], dur + .3, 1.0)[:len(t)], 0.5)
    for i, nm in enumerate(('F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5', 'C6')): s.sec(i * 0.045, C(('uh', nm), lambda: pluck(nf(nm), 0.9, 1.0, damp=0.996, bright=0.6, seed=int(nf(nm)) % 91)), 0.36, -0.4 + i * 0.09)
    for bt, nm, ln in ((0.25, 'C5', .5), (.75, 'A4', .25), (1, 'G4', .25), (1.25, 'A4', 1.0)): s.at(bt, C(('uv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0) + 0.6 * violin(nf(nm) * 2, ln * s.spb, 1.0)), 0.6, 0.1)
    s.at(0, C('uk', lambda: kick(0.8, 80, 40, 0.3, 0.1)), 0.4); s.at(1, C('ur', lambda: rim(0.9)), 0.26, 0.15); s.at(.5, C('uh8', lambda: hat(0.6)), 0.1, 0.25)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.27), 0.1)


# ---------------- I only needed one E (the theme on a music box; every E is a hole) ... there were none left ----------------
def need(dur):
    s = Seq(126, dur); nb = int(dur / s.spb) + 2
    for q in range(nb): s.at(q, C(('eb', q % 4), lambda: p_pizz(nf(['C3', 'G2', 'F2', 'G2'][q % 4]), .3)), 0.56, -0.1); s.at(q + .5, C(('ec', q % 4 == 2), lambda: sum(p_pizz(nf(n), .2) for n in (('F3', 'A3', 'C4') if q % 4 == 2 else ('G3', 'C4'))) / 1.7), 0.32, 0.2)
    theme(s, 0, nb, p_mbox, 0, 0.5, gone=True, p=0.08)
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.2), 0.08)


def soup(dur):
    s = Seq(104, dur)
    for bt, nm, ln in ((0, 'G3', .45), (.5, 'F3', .45), (1, 'D#3', .45), (1.5, 'D3', 1.0)): s.at(bt, C(('vt', nm, ln), lambda: tuba(nf(nm), ln * s.spb, 1.0)), 0.6, -0.05); s.at(bt, C(('vr', nm, ln), lambda: reed(nf(nm) * 2, ln * s.spb, 1.0)), 0.46, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.085)


# ---------------- crying on the number three ----------------
def cry(dur):
    s = Seq(88, dur); t = T(dur + .3); bed(s, pad([nf(n) for n in ('C3', 'G3', 'D#4')], dur + .3, 1.0, 1300, 0.1, 0.3)[:len(t)], 0.32)
    for i, nm in enumerate(('C3', 'G3', 'D#4', 'G3', 'G#2', 'D#3', 'C4', 'D#3')): s.at(i * .5, C(('xp', nm), lambda: piano(nf(nm), 1.2, 1.0)), 0.36, -0.15)
    for bt, nm, ln in ((0, 'G4', .75), (.75, 'G#4', .25), (1, 'G4', .5), (1.5, 'F4', .5), (2, 'D#4', .75), (2.75, 'D4', .25), (3, 'C4', 1.0)): s.at(bt, C(('xv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0)), 0.66, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.7, 0.26), 0.095)


# ---------------- upside-down (everything climbs; three turns, three harps) ----------------
def riser(dur, turns=(0.0, 0.42, 0.84, 1.26, 1.66)):
    s = Seq(120, dur); t = T(dur + .02); g = np.clip(t / dur, 0, 1); y = np.zeros(len(t))
    for i, n in enumerate(('B2', 'F#3', 'B3', 'D#4', 'A4')): f = nf(n) * 2 ** (g * 17 / 12); y += (2 * ((np.cumsum(f * (1 + .002 * i)) / SR) % 1.0) - 1)
    bed(s, sweep_filter(y, 400, 6500, 'low', 0.8)[:len(t)] * (0.15 + 0.85 * g ** 1.4) * (0.7 + 0.3 * np.sin(2 * np.pi * (6 + 10 * g) * t)), 0.07); r = roll(nf('B1'), dur, 1.0); s.sec(0, r * np.linspace(.1, 1, len(r)) ** 1.5, 0.5); bed(s, hp(noise(dur + .02, seed=8), 2500) * g ** 2.5, 0.09)
    for k, t0 in enumerate(turns):
        for i, nm in enumerate(('B3', 'D#4', 'F#4', 'A4', 'B4', 'D#5', 'F#5')): s.sec(t0 * dur / 2.09 + i * 0.045, C(('qh', nm, k), lambda: pluck(tf(nm, k * 2), 0.6, 1.0, damp=0.995, bright=0.7, seed=int(nf(nm)) % 91)), 0.34 + 0.05 * k, -0.4 + i * 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.105)


# ---------------- ... IS AN E! (the note E is back, all of it) ----------------
def isane(dur):
    s = Seq(120, dur); s.sec(0, C('jc', lambda: crash(1.0, 2.6)), 0.36); s.sec(0, C('jt', lambda: timpani(nf('E2'), 1.0, 1.6)), 0.7); s.sec(0, C('jk', lambda: kick(1.0, 140, 40, 0.5, 0.4)), 0.7)
    d = max(dur, .3) + .2; s.sec(0, aah([nf(n) for n in ('E4', 'G#4', 'B4', 'E5')], d, 1.0), 0.9); s.sec(0, sum(brass(nf(n), d - .1, 1.0, 1.5) for n in ('E2', 'E3', 'B3', 'E4', 'G#4')) / 2.4, 0.75); s.sec(0, C('jb', lambda: mix2(bell(nf('E5'), 2.2, 1.0, 1.0), 0.7 * bell(nf('E6'), 1.6, 1.0, 1.0))), 0.42, 0.1)
    for i, nm in enumerate(('E3', 'G#3', 'B3', 'E4', 'G#4', 'B4', 'E5', 'G#5', 'B5', 'E6')): s.sec(i * 0.04, C(('jh', nm), lambda: pluck(nf(nm), 0.9, 1.0, damp=0.996, bright=0.7, seed=int(nf(nm)) % 91)), 0.32, -0.4 + i * 0.08)
    for h in (0.44, 0.66, 0.88): s.sec(h, C('jf', lambda: stab(('E3', 'B3', 'E4', 'G#4', 'E5'), 0.16, 1.8)), 0.8)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.25), 0.13)


# ---------------- everything came back (the theme with all its notes) ----------------
def backs(dur):
    s = Seq(164, dur); nb = int(dur / s.spb) + 2
    for q in range(nb):
        s.at(q, C(('ab', q % 4), lambda: tuba(nf(['C3', 'G2', 'F2', 'G2'][q % 4]), 0.18, 1.0)), 0.7); s.at(q + .5, C(('au', q % 4), lambda: uke([['C4', 'E4', 'G4', 'C5'], ['C4', 'E4', 'G4', 'C5'], ['C4', 'F4', 'A4', 'C5'], ['B3', 'D4', 'G4', 'B4']][q % 4], 0.22, 1.0)), 0.44, -0.18)
        s.at(q, C('ak', lambda: kick(1.0, 125, 48, 0.2, 0.4)), 0.5); s.at(q + .5, C('ac', lambda: clap(0.9)), 0.3, 0.1); s.at(q + .5, C('as', lambda: snare(0.6, 220, 0.1)), 0.2, 0.1)
    theme(s, 0, nb, p_brass, 0, 0.56, p=0.08); theme(s, 0, nb, p_xyl, 0, 0.36, p=-0.12, octave=1); theme(s, 0, nb, p_viol, 0, 0.26, p=-0.05)
    return norm(reverb(s.out().mean(axis=0), 0.8, 0.13), 0.115)


# ---------------- even the huge mob (the hug turns back) ----------------
def mobback(dur, hit=0.46):
    a = hug(max(hit, .2)); b = mob(max(dur - hit, .3)) * 1.05; k = int(0.02 * SR); a[..., -k:] *= np.linspace(1, 0, k); y = np.concatenate([a, b], axis=-1); n = int(dur * SR); return np.pad(y, [(0, 0)] * (y.ndim - 1) + [(0, max(0, n - y.shape[-1]))])[..., :n]


# ---------------- everything, except the number three (the band stops, one pizzicato is left alone) ----------------
def nothree(dur):
    s = Seq(132, dur)
    for i, nm in enumerate(('C4', 'G3', 'A3', 'E3', 'F3', 'F#3')): s.at(i * .5, C(('yp', nm), lambda: p_pizz(nf(nm), .3)), 0.62 - 0.05 * i, -0.1); s.at(i * .5, C(('yb', nm), lambda: bassp(nf(nm) / 2, 0.16)), 0.34)
    s.at(3.0, C('yl', lambda: reed(nf('G3'), 0.5, 1.0)), 0.6, 0.1); s.at(3.0, C('yl2', lambda: reed(nf('C#4'), 0.5, 1.0)), 0.36, 0.1)
    return norm(reverb(s.out().mean(axis=0), 0.9, 0.15), 0.09)


# ---------------- FIVE! FOUR! ... TWO! ONE! ----------------
def count(dur, up=0, step=0.80):
    s = Seq(150, dur); n = int(dur / step) + 1; r = roll(nf('G2'), dur + .1, 1.0); s.sec(0, r * np.linspace(.3, 1, len(r)), 0.34); t = T(dur + .05)
    sn = np.zeros(len(t))
    for i in range(int(dur / 0.045)): i0 = int(i * 0.045 * SR); h = C('cs', lambda: snare(0.6, 230, 0.06)); e = min(len(h), len(sn) - i0); sn[i0:i0 + e] += h[:e] * (0.4 + 0.6 * i * 0.045 / dur)
    bed(s, sn, 0.16)
    for i in range(n): k = up + i * 2; s.sec(0.03 + i * step, C(('ch', k), lambda: sum(brass(tf(m, k), 0.3, 1.0, 1.7) for m in ('G2', 'G3', 'D4', 'G4', 'B4')) / 2.4), 0.85); s.sec(0.03 + i * step, C(('ct', k), lambda: timpani(tf('G2', k), 1.0, 0.7)), 0.7); s.sec(0.03 + i * step, C('cc', lambda: crash(0.6, 0.8)), 0.16)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.115)


# ---------------- happy new year (Auld Lang Syne as a street band; the third beat is still missing) ----------------
def cele(dur):
    s = Seq(200, dur); s.sec(0, C('Qc', lambda: crash(1.0, 2.6)), 0.34); nb = int(dur / s.spb) + 2; BASS = ['C3', 'C3', 'G2', 'G2', 'C3', 'C3', 'F2', 'F2']
    for q in range(nb):
        if q % 4 == 2: s.at(q, C('clack', clack), 0.3); continue                      # there is no "three" in this town any more
        s.at(q, C(('Qb', BASS[(q // 2) % 8]), lambda: tuba(nf(BASS[(q // 2) % 8]), 0.2, 1.0)), 0.66); s.at(q, C('Qk', lambda: kick(1.0, 125, 48, 0.22, 0.4)), 0.5); s.at(q + .5, C('Qs', lambda: snare(0.6, 220, 0.1)), 0.24, 0.12)
        c = {'C3': ('C4', 'E4', 'G4'), 'G2': ('B3', 'D4', 'G4'), 'F2': ('C4', 'F4', 'A4')}[BASS[(q // 2) % 8]]; s.at(q + .5, C(('Qu', c), lambda: uke(list(c), 0.2, 1.0)), 0.4, -0.2)
    for bt, nm, ln in ((0, 'C5', 1.4), (1.5, 'C5', .45), (2, 'C5', .9), (3, 'E5', .9), (4, 'D5', 1.4), (5.5, 'C5', .45), (6, 'D5', .9), (7, 'E5', .9), (8, 'C5', 1.4)):
        s.at(bt, C(('Qm', nm, ln), lambda: sum(brass(nf(nm) * k, ln * s.spb, 1.0, 1.6) for k in (1, .5)) / 1.4), 0.62, 0.05); s.at(bt, C(('Qx', nm), lambda: bell(nf(nm) * 2, 0.8, 1.0, 0.9)), 0.26, -0.15); s.at(bt, C(('Qv', nm, ln), lambda: violin(nf(nm) * 2, ln * s.spb, 1.0)), 0.2, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.18), 0.12)


# ---------------- the third little pig (a very small violin) ----------------
def pigs(dur):
    s = Seq(80, dur)
    for i, nm in enumerate(('A2', 'E3', 'C4', 'E3', 'D3', 'A3', 'F4', 'A3', 'E3', 'B3', 'G#4', 'B3')): s.at(i * .5, C(('gp', nm), lambda: mix2(p_acc(nf(nm), 0.3) * 0.7, 0.6 * p_pizz(nf(nm), .3))), 0.34, -0.15)
    for bt, nm, ln in ((0, 'E5', .75), (.75, 'F5', .25), (1, 'E5', .5), (1.5, 'C5', .5), (2, 'D5', .75), (2.75, 'C5', .25), (3, 'B4', .5), (3.5, 'A4', .5), (4, 'G#4', 1.4)): s.at(bt, C(('gv', nm, ln), lambda: violin(nf(nm), ln * s.spb, 1.0)), 0.6, 0.12)
    return norm(reverb(s.out().mean(axis=0), 1.3, 0.2), 0.085)


# ---------------- NOOOO (everybody dives), the pile, and a last lick without its last note ----------------
def dive(dur):
    s = Seq(120, dur); t = T(dur + .05); g = np.clip(t / dur, 0, 1); f = nf('G4') * 2 ** (-g * 14 / 12); bed(s, lp(2 * ((np.cumsum(f) / SR) % 1.0) - 1 + 2 * ((np.cumsum(f * 1.498) / SR) % 1.0) - 1, 2600), 0.12); r = roll(nf('C2'), dur + .05, 1.0); s.sec(0, r, 0.5)
    return norm(reverb(s.out().mean(axis=0), 0.6, 0.1), 0.115)


def fin(dur, lick=0.86):
    s = Seq(168, dur); s.sec(0, C('Zs', lambda: stab(('C2', 'G2', 'C3', 'F#3', 'C4'), 0.4, 1.9)), 0.9); s.sec(0, C('Zt', lambda: timpani(nf('C2'), 1.0, 1.2)), 0.7); s.sec(0, C('Zc', lambda: crash(1.0, 2.0)), 0.3)
    for i, nm in enumerate(('C3', 'A2', 'F2')): s.sec(0.17 + i * 0.15, C(('Zp', nm), lambda: tuba(nf(nm), 0.13, 1.0)), 0.6); s.sec(0.17 + i * 0.15, C('Zm', lambda: tom(110, 1.0, 0.2)), 0.5, -0.1)
    q = s.spb
    for bt, nm in ((0, 'G4'), (.5, 'A4'), (1, 'B4'), (1.5, 'C5'), (2, 'D5')): s.sec(lick + bt * q, C(('Zl', nm), lambda: mix2(xylo(nf(nm) * 2, 0.24, 1.0), 0.8 * p_pizz(nf(nm), .3))), 0.62, 0.05); s.sec(lick + bt * q, C(('Zb', nm), lambda: brass(nf(nm), 0.11, 1.0, 1.4)), 0.42, -0.1)
    s.sec(lick + 3 * q, C('clack', clack), 0.9)                                             # the E that should be here has been deleted again
    return norm(reverb(s.out().mean(axis=0), 0.7, 0.12), 0.115)


SECTIONS = {'newyear': newyear, 'forever': forever, 'trio': trio, 'scoot': scoot, 'myturn': myturn, 'mousey': mousey, 'eee': eee, 'deleting': deleting, 'bakery': bakery, 'bro': bro, 'mayor': mayor, 'bard': bard, 'clocky': clocky, 'tim': tim, 'nomid': nomid,
            'hatem': hatem, 'hats': hats, 'mob': mob, 'hug': hug, 'need': need, 'soup': soup, 'cry': cry, 'riser': riser, 'isane': isane, 'backs': backs, 'mobback': mobback, 'nothree': nothree, 'count': count, 'count2': lambda d: count(d, 4), 'cele': cele, 'pigs': pigs, 'dive': dive, 'fin': fin, 'tension': tension}
