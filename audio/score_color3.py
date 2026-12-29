"""Music for 'The Boy With One Color', part three (the final battle). One famous tune carries the whole fight: Grieg's
'In the Hall of the Mountain King' (1875), because it does exactly what the rule of the battle says: it gets faster and
faster. Here it really does: 128 to 330 beats a minute in ten seconds, on the same formula as the dancers' feet
(story_color3.js, bT/tB). The colours come home to Beethoven's 'Ode to Joy' (1824), which climbs with every number."""
import numpy as np
from score_ring import *
from score_ring import n_, horns, out, ld, line, four
from score_color import donk, clp, stomp, rise, revcym, pump, glue
from score_storm import violin, piano, tuba, xylo, uke, reed, bassp, roll, mix2, rim
from score_doomsday import aah, organ, mbox
from score_liar import harp, theremin
DUCK = {'rule': -2.5, 'deaf': -2.0, 'ow': -1.5, 'worked': -1.5, 'choice': -5.0, 'one': -5.0, 'knot': -5.0, 'beat': -3.0, 'home': -5.0, 'count': -2.0, 'thanks': -1.5, 'grow': -1.5}
SONGS = {'king': -1.0, 'home': -1.5}                 # level against the narration (dB)
V0, V1, DK = 128., 330., 10.4; AK = (V1 - V0) / DK
def tk(b): return (-V0 + np.sqrt(V0 * V0 + 120. * AK * np.maximum(0., b))) / AK          # second of beat b, counted from the drop
def tm(b): return (-1.5 + np.sqrt(2.25 + 5.4 * b)) / 2.7                                   # the metronome of the rule: b = 1.5u + 1.35u^2
# (note, first eighth, length in eighths) of four bars
KING = [('A4', 0, 1), ('B4', 1, 1), ('C5', 2, 1), ('D5', 3, 1), ('E5', 4, 1), ('C5', 5, 1), ('E5', 6, 2), ('D#5', 8, 1), ('B4', 9, 1), ('D#5', 10, 2), ('D5', 12, 1), ('Bb4', 13, 1), ('D5', 14, 2),
        ('A4', 16, 1), ('B4', 17, 1), ('C5', 18, 1), ('D5', 19, 1), ('E5', 20, 1), ('C5', 21, 1), ('E5', 22, 1), ('A5', 23, 1), ('G5', 24, 1), ('E5', 25, 1), ('C5', 26, 1), ('E5', 27, 1), ('G5', 28, 4)]
RT = ['A', 'A', 'B', 'Bb', 'A', 'A', 'C', 'C']; CHD = {'A': ('A3', 'C4', 'E4'), 'B': ('F#3', 'B3', 'D#4'), 'Bb': ('F3', 'Bb3', 'D4'), 'C': ('G3', 'C4', 'E4')}
ODE = [('E5', 1), ('E5', 1), ('F5', 1), ('G5', 1), ('G5', 1), ('F5', 1), ('E5', 1), ('D5', 1), ('C5', 1), ('C5', 1), ('D5', 1), ('E5', 1), ('E5', 1.5), ('D5', .5), ('D5', 2)]
def r2(x): return round(float(x), 2)
def pz(f, d=.5): return C(('pz', r2(f)), lambda: mix2(pluck(f, .5, 1.0, .992, .55), xylo(f, .22) * .35))
def tb(f, d): d = max(.06, r2(d)); return C(('tb', r2(f), d), lambda: tuba(f, d, 1.0))
def st(f, d): d = max(.06, r2(d)); return C(('st', r2(f), d), lambda: mx(sq(f, d, .32, 4200) * .55, sq(f * 1.007, d, .5, 3000) * .45))        # biting strings
def br(f, d): d = max(.07, r2(d)); return C(('br', r2(f), d), lambda: brass(f, d, 1.0, 2.1))
def boom(s, D, t, v=1., ns=('A1', 'E2', 'A2', 'C3'), d=.6, cr=1.8):
    s.sec(t, C(('bh', ns, d), lambda: horns(ns, d, 2.0)), .95 * v); D.sec(t, C('stm', lambda: stomp(1.)), 1.0 * v); D.sec(t, C('dk', donk), 1.1 * v); D.sec(t, C('tz', lambda: timpani(55, 1., 1.6)), .9 * v)
    s.sec(t, C('sb', lambda: sub808(55, .9, 1., glide_from=110, glide=.06, drive=2.2)), .95 * v)
    if cr: D.sec(t, C(('cr', cr), lambda: crash(1., cr)), .42 * v)
def king(dur, when=tk, beats=48, b0=0, full=True, lvl=.17):
    """the tune on a clock that never stops speeding up. More players join every phrase"""
    s, D = Seq(120, dur), Seq(120, dur); K = []
    for i in range(beats):
        t = float(when(i)); L = float(when(i + 1)) - t; q = i + b0; ph = q // 16; k = (0, 7, 0)[ph % 3]; r = RT[(q % 16) // 2]
        if t > dur: break
        s.sec(t, tb(n_(r + '2', k if k < 5 else k - 12), L * .45), .80); s.sec(t + L / 2, C(('om', r, k), lambda: horns(CHD[r], .12, 1.7, k=k if k < 5 else k - 12)), .42 if full else .30, .2)
        if full:
            D.sec(t, C('dk', donk), .95); K.append(t)
            if i % 2: D.sec(t, C('cl', clp), .55)
            D.sec(t + L / 2, C('oh', lambda: hat(1., True)), .26, .2)
            for x in (.25, .75): D.sec(t + L * x, C('hh', lambda: hat(.7)), .16 + .06 * (ph > 0), -.25)
            if ph and i % 2: D.sec(t + L * .5, C('s16', lambda: snare(.7, 230, .09)), .30, -.1); D.sec(t + L * .75, C('s16', lambda: snare(.7, 230, .09)), .22, .1)
            if q % 16 == 0 or (ph > 1 and q % 4 == 0): D.sec(t, C('crs', lambda: crash(1., 1.2)), .5)
            if ph > 1: D.sec(t, C('tmp', lambda: timpani(98, .8, .3)), .35)
        else: D.sec(t, C('tik', lambda: rim(1.)), .55 if q % 2 == 0 else .38, .2)
    for ph in range(4):
        k = (0, 7, 0)[ph % 3]; hi = 12 if ph % 3 == 2 else 0
        for nm, e, ln in KING:
            b = ph * 16 + e / 2 - b0
            if b < 0 or b >= beats: continue
            t = float(when(b)); L = float(when(b + ln / 2)) - t; f = n_(nm, k)
            if t > dur: continue
            s.sec(t, pz(f), .80 if full else .95, -.15); s.sec(t, pz(f / 2), .55, .2)
            if full: s.sec(t, st(f, L * .8), .42 + .10 * ph, .25); s.sec(t, st(f / 2, L * .8), .30, -.25)
            if full and ph > 0: s.sec(t, br(f / 2, L * .85), .62, -.1); s.sec(t, br(f, L * .85), .34, .1)
            if full and hi: s.sec(t, st(f * 2, L * .8), .40, 0); s.sec(t, C(('ch', nm), lambda: aah([f, f * 1.5], .34)), .42)
    return out(s, D, lvl, .07, 1.1, K=K if full else None)
# ---------------- the last colour ----------------
def sip(dur, then=2.40, mine=2.88):
    """eight beats of the tune while he drinks; it is gone the moment he drinks MINE"""
    y = king(dur, lambda b: np.asarray(b) * .30, 9, 0, True, .15); n = y.shape[1]; g = int(then * SR); y[:, g:] *= np.exp(-np.arange(n - g) / SR / .05); s, D = Seq(120, dur), Seq(120, dur)
    s.sec(then, C('hb', lambda: sub808(55, .5, 1.)), .5); s.sec(mine, C('dn', lambda: mx(*[theremin(f, f * .25, .62) for f in (440, 523)])), .22); s.sec(mine, C('dnp', lambda: piano(55, 1.2)), .9); return y + norm(s.out(), .045)[:, :n]
def grow(dur, hit=1.55):
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C(('ro', r2(hit)), lambda: roll(65, hit) * np.linspace(.2, 1, len(roll(65, hit)))), .9)
    for i in range(12): t = hit * (1 - (1 - i / 12) ** 1.25); f = n_('A2', i); s.sec(t, C(('gr', i), lambda: brass(f, .22, 1., 1.6 + i * .06)), .20 + .045 * i, -.2); s.sec(t, C(('gs', i), lambda: st(f * 4, .20)), .10 + .02 * i, .3)
    D.sec(max(0, hit - .8), C('rv8', lambda: revcym(.8)), .6); boom(s, D, hit, 1.15, ('A1', 'A2', 'E3', 'A3', 'C4', 'E4'), max(.3, dur - hit), 1.8); s.sec(hit, C('gch', lambda: aah([220, 330, 440, 523], 1.0)), .8); return out(s, D, .15, .12, 1.8)
def stones(dur, dead=1.27):
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C(('dr', r2(dur)), lambda: mx(organ(55, dur), organ(82.4, dur) * .5)), .55); D.sec(0, C('stm', lambda: stomp(1.)), .6)
    for i, nm in enumerate(('A5', 'B5', 'C6', 'D6', 'E6')): t = .10 + .22 * i + .02 * i * i; s.sec(t, C(('mb', nm), lambda: mbox(n_(nm), .9)), .55 - .05 * i, .3 - .1 * i)
    s.sec(dead + .06, C('mbd', lambda: theremin(1319, 300, .5)), .16); return out(s, D, .075, .14, 1.6)
def metro(dur, stop=2.48):
    y = king(dur, tm, 12, 0, False, .115); n = y.shape[1]; g = int(stop * SR); y[:, g:] *= np.exp(-np.arange(n - g) / SR / .02); s, D = Seq(120, dur), Seq(120, dur); boom(s, D, stop, .8, ('A1', 'Bb1', 'A2'), .35, 0); return y + norm(s.out() + D.out(), .05)[:, :n]
def deaf(dur):
    """the same tune, heard by somebody who cannot hear"""
    y = king(dur, lambda b: tm(np.asarray(b) + 9) - tm(9), 14, 8, True, .16); e = np.linspace(1, 0, y.shape[1]) ** 1.6; y = np.stack([lp(lp(q, 230), 230) for q in y]) * e; t = T(dur); return norm(y, .045)[:, :len(t)] + .0045 * np.sin(2 * np.pi * 3700 * t)[:y.shape[1]] * np.minimum(1, t / .4)[:y.shape[1]]
def foot(dur, at=(1.52, 1.76, 2.16)):
    s, D = Seq(120, dur), Seq(120, dur)
    for i, t in enumerate((.12, .42, .72, 1.02)): s.sec(t, pz(n_(('A2', 'E3', 'A2', 'E3')[i])), .34, .2)
    for i, t in enumerate(at): D.sec(t, C('stm', lambda: stomp(1.)), 1.05); s.sec(t, pz(n_(('A4', 'B4', 'C5')[i])), .9); s.sec(t, pz(n_(('A3', 'B3', 'C4')[i])), .7)
    return out(s, D, .085, .10)
def ow(dur, at=(.05, .52, .97)):
    """each stomp plays a piece of the tune, right through his boot"""
    s, D = Seq(120, dur), Seq(120, dur); X = [('A4', 'B4', 'C5', 'D5'), ('E5', 'C5', 'E5', None), ('D#5', 'B4', 'D#5', None, 'D5', 'Bb4', 'D5')]
    for t, fr in zip(at, X):
        D.sec(t, C('stm', lambda: stomp(1.)), 1.1); s.sec(t, tb(110., .2), .8)
        for i, nm in enumerate(fr):
            if nm: s.sec(t + i * .088, pz(n_(nm)), .9); s.sec(t + i * .088, pz(n_(nm) / 2), .6); s.sec(t + i * .088, st(n_(nm), .07), .22, .3)
    return out(s, D, .12, .08)
def worked(dur):
    s, D = Seq(200, dur), Seq(200, dur); K = []
    for i in range(3): D.at(i, C('dk', donk), .9); K.append(i * .3); D.at(i, C('cl', clp), .5); s.at(i, C(('pf', i), lambda: mx(bell(n_(('E6', 'A6', 'C7')[i]), .5), bell(n_(('C6', 'E6', 'A6')[i]), .5))), .42); s.at(i, C(('wh', i), lambda: horns((('A3', 'C4', 'E4'), ('B3', 'D#4', 'F#4'), ('C4', 'E4', 'A4'))[i], .22, 2.)), .6)
    for nm, e, ln in KING[:7]: s.at(e / 2, st(n_(nm) * 2, .12), .45); s.at(e / 2, pz(n_(nm)), .7)
    return out(s, D, .16, .08, K=K)
def peek(dur):
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C(('pd', r2(dur)), lambda: mx(organ(55, dur), organ(58.3, dur) * .6, organ(27.5 * 3, dur) * .3)), .5); s.sec(0, C('pt', lambda: theremin(233, 220, 1.6)), .28); boom(s, D, .02, .55, ('A1', 'Eb2', 'A2'), .7, 0)
    for t in (1.0, 1.28, 2.0, 2.28): D.sec(t, C('hbt', lambda: timpani(48, .7, .5)), .5)
    return out(s, D, .075, .14, 2.0)
def pick(dur, hang=1.19):
    s, D = Seq(120, dur), Seq(120, dur); sc = ['A3', 'C4', 'D#4', 'F#4', 'A4', 'C5', 'D#5', 'F#5', 'A5', 'C6', 'D#6', 'F#6']; s.sec(0, C(('lift', r2(hang)), lambda: theremin(180, 760, hang)), .26)
    for i, nm in enumerate(sc): s.sec(hang * (i / 12) ** .9, C(('hp', nm), lambda: harp(n_(nm), .7)), .45, -.4 + .07 * i)
    for i, nm in enumerate(('A6', 'E6', 'C6', 'E6')): s.sec(hang + i * .14, C(('tw', nm), lambda: bell(n_(nm), 1.1, 1., .7)), .34, .3 - .2 * i)
    s.sec(hang, C('mpad', lambda: aah([440, 523, 659], .62)), .30); return out(s, D, .085, .2, 1.8)
def rude(dur):
    s, D = Seq(120, dur), Seq(120, dur)
    for t, a in ((.62, ('E3', 'G#3', 'B3')), (.80, ('A2', 'E3', 'A3'))):
        for nm in a: s.sec(t, pz(n_(nm)), .6)
    return out(s, D, .075, .1)
def alone(dur, at=(.31, .95, 1.67)):
    s = Seq(120, dur)
    for t, a in zip(at, (('A1', 'A2'), ('G1', 'G2'), ('F1', 'F2'))):
        for nm in a: s.sec(t, C(('pi', nm), lambda: piano(n_(nm), 1.8)), .8)
    s.sec(at[2], C('pe', lambda: piano(n_('E5'), 1.6)), .22); return out(s, None, .055, .30, 2.6, 1.0)
def step(dur): s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C(('rl', r2(dur)), lambda: roll(41, dur) * np.linspace(.15, 1, len(roll(41, dur)))), .9); s.sec(0, C(('ri', r2(dur)), lambda: theremin(55, 196, dur)), .25); D.sec(max(0, dur - .7), C('rv7', lambda: revcym(.72)), .7); return out(s, D, .085, .12, 1.6)
def jump(dur):
    s, D = Seq(120, dur), Seq(120, dur); boom(s, D, .0, 1.2, ('A1', 'E2', 'A2', 'C3', 'E3'), .9, 1.9); s.sec(.12, C('jv', lambda: violin(880, 1.2, 1.)), .16); s.sec(.12, C('jv2', lambda: violin(1318, 1.2, 1.)), .12)
    for t in (.95, 1.42): D.sec(t, C('stm', lambda: stomp(1.)), .45)
    return out(s, D, .13, .16, 2.2)
def realize(dur):
    """he listens with his feet: four steps, and the last one is the drop"""
    s, D = Seq(128, dur, dur - 4 * 60 / 128), Seq(128, dur, dur - 4 * 60 / 128); boom(s, D, 0, 1.0, ('A1', 'E2', 'A2'), .5, 1.2)
    for i in range(1, 4): D.at(i, C('dk', donk), 1.); D.at(i, C('stm', lambda: stomp(1.)), .6); s.at(i, C(('rb', i), lambda: horns((('A1', 'E2', 'A2'), ('B1', 'F#2', 'B2'), ('E2', 'B2', 'G#3', 'E3'))[i - 1], .22, 2.)), .7)
    for i in range(24): D.at(1 + i / 8, C('s16', lambda: snare(.7, 230, .09)), .08 + .022 * i, .2 * (-1) ** i)
    s.at(1, C('rz', lambda: rise(1.40)), .8); return out(s, D, .14, .08)
def knot(dur):
    """a rope that is about to snap"""
    s, D = Seq(120, dur), Seq(120, dur); n = 18
    for i in range(n): t = dur * i / n; s.sec(t, C(('kn', i), lambda: st(n_('A4', i * .7), dur / n * .8)), .25 + .03 * i, .4 * (-1) ** i); s.sec(t, C(('kn2', i), lambda: st(n_('D#5', i * .7), dur / n * .8)), .18 + .02 * i, -.4 * (-1) ** i)
    s.sec(0, C(('kr', r2(dur)), lambda: roll(98, dur) * np.linspace(.3, 1, len(roll(98, dur)))), .7); return out(s, D, .11, .06)
def fly(dur):
    """a balloon that somebody let go of"""
    n = int(dur * SR); t = np.arange(n) / SR; r = np.random.default_rng(5); w = np.interp(t, np.linspace(0, dur, 40), r.uniform(-1, 1, 40)); f = (150 + 330 * np.abs(np.sin(2 * np.pi * .95 * t + .4)) + 60 * w) * (1 - .35 * t / dur); ph = np.cumsum(f) / SR
    fl = .55 + .45 * np.sign(np.sin(2 * np.pi * np.cumsum(27 + 9 * w) / SR)); y = lp(sat((2 * (ph % 1) - 1) * 1.6 * fl + .35 * noise(dur, seed=9)[:n], 1.6), 2600); y = hp(y, 140); y *= np.minimum(1, t / .01) * np.minimum(1, (dur - t) / .12); p = .75 * np.sin(2 * np.pi * .8 * t)
    return norm(np.stack([y * np.sqrt(.5 * (1 - p)), y * np.sqrt(.5 * (1 + p))]), .075)
# ---------------- the colours come home ----------------
def ode(s, D, b0, n, k=0, step=.5, big=1., K=None):
    b = b0; R = ['C', 'C', 'G', 'C', 'C', 'G', 'C', 'G']; CD = {'C': ('E4', 'G4', 'C5'), 'G': ('D4', 'G4', 'B4')}; spb = s.spb
    for nm, d in ODE * 3:
        L = d * step
        if b - b0 >= n - 1e-6: break
        f = n_(nm, k); s.at(b, br(f, L * spb * .85), .60 * big); s.at(b, st(f, L * spb * .85), .40, .3); s.at(b, st(f * 2, L * spb * .8), .22, -.3); s.at(b, C(('ob', r2(f)), lambda: bell(f * 2, .7)), .26, .15); b += L
    for i in range(int(np.ceil(n))):
        r = R[(i // 2) % 8] if step >= 1 else R[i % 8]; D.at(b0 + i, C('dk', donk), .95); D.at(b0 + i + .5, C('oh', lambda: hat(1., True)), .30, .2); s.at(b0 + i, tb(n_(r + '2', k), spb * .4), .7); s.at(b0 + i + .5, C(('oc', r, k), lambda: horns(CD[r], .15, 1.9, k=k)), .5, -.2)
        if i % 2: D.at(b0 + i, C('cl', clp), .6)
        if K is not None: K.append((b0 + i) * D.spb + D.shift)
def home(dur):
    s, D = Seq(152, dur), Seq(152, dur); K = []; ode(s, D, 0, dur / s.spb, 0, .5, 1., K); D.at(0, C('crs', lambda: crash(1., 1.2)), .7); s.at(0, C('hc', lambda: aah([523, 659, 784], 1.4)), .55); s.sec(0, C('hrp', lambda: rise(.5)), .2); return out(s, D, .17, .09, 1.4, K=K)
def shoe(dur, stop=1.22):
    s, D = Seq(120, dur), Seq(120, dur)
    for i, nm in enumerate(('C4', 'G3', 'C4', 'G3', 'C4')): s.sec(.05 + i * .235, pz(n_(nm)), .55, .2 * (-1) ** i); s.sec(.05 + i * .235, C('shk', lambda: shaker(.7)), .3)
    return out(s, D, .07, .1)
def beige(dur):
    """the smallest fanfare in the world"""
    s = Seq(120, dur); kz = lambda f, d: lp(hp(sat(np.sin(2 * np.pi * f * T(d)) + .8 * np.sin(4 * np.pi * f * T(d)) + .6 * np.sign(np.sin(2 * np.pi * f * T(d) + .5 * np.sin(2 * np.pi * 5.5 * T(d)))), 1.4), 260), 3200) * np.minimum(1, T(d) / .03) * np.minimum(1, (d - T(d)) / .05) * .4
    for t, nm, d in ((.62, 'E4', .30), (.95, 'E4', .30), (1.28, 'Eb4', .30), (1.61, 'D4', .30), (1.94, 'C4', 1.0)): s.sec(t, C(('kz', nm, d), lambda: kz(n_(nm), d) * (np.linspace(1, .4, len(kz(n_(nm), d))) if d > .5 else 1)), .55); s.sec(t, C(('kv', nm, d), lambda: violin(n_(nm) * 2, d, 1.)), .16, .3)
    s.sec(1.94, C('kt', lambda: tb(n_('C2'), .6)), .4); return out(s, None, .055, .16, 1.6)
def cookie(dur, ooh=2.67):
    s, D = Seq(112, dur), Seq(112, dur); P_ = [('C4', 'E4', 'G4', 'C5'), ('F3', 'A3', 'C4', 'F4'), ('G3', 'B3', 'D4', 'G4'), ('C4', 'E4', 'G4', 'C5')]
    for i in range(int(dur / s.spb) + 1):
        ch = P_[(i // 2) % 4]; s.at(i, C(('uk', ch, 0), lambda: sum_(ch)), .75); s.at(i + .5, C(('uk', ch, 0), lambda: sum_(ch)), .45); s.at(i, C(('ub', ch[0]), lambda: bassp(n_(ch[0]) / 2, .4)), .6)
        s.at(i + .25, C(('um', ch[i % 4]), lambda: mbox(n_(ch[i % 4]) * 2, 1.)), .35, .3); s.at(i + .75, C(('um', ch[(i + 2) % 4]), lambda: mbox(n_(ch[(i + 2) % 4]) * 2, 1.)), .28, -.3)
        if i % 2: D.at(i, C('rm', lambda: rim(.6)), .25)
    s.sec(ooh, C('oo', lambda: aah([523, 659, 784, 1047], 1.1)), .8); return out(s, D, .085, .12, 1.3)
def sum_(ch):
    L = [pluck(n_(q), .5, 1., .990, .45) for q in ch]; m = max(len(q) for q in L) + int(.03 * SR); o = np.zeros(m)
    for i, q in enumerate(L): a = int(i * .009 * SR); o[a:a + len(q)] += q
    return o * .5
def thanks(dur, at=(2.05, 3.23, 4.41)):
    """a polite little march, then every number lifts the whole town a step"""
    spb = (at[1] - at[0]) / 3; bpm = 60 / spb; s, D = Seq(bpm, dur, at[0] - 5 * spb), Seq(bpm, dur, at[0] - 5 * spb); K = []
    for i in range(5): ch = (('C4', 'E4', 'G4', 'C5'), ('G3', 'B3', 'D4', 'G4'))[i // 2 % 2]; s.at(i, C(('uk', ch, 0), lambda: sum_(ch)), .7); s.at(i + .5, C(('uk', ch, 0), lambda: sum_(ch)), .45); s.at(i, tb(n_('C2' if i // 2 % 2 == 0 else 'G2'), .2), .5); D.at(i + .5, C('rm', lambda: rim(.6)), .3)
    for i, (nm, d) in enumerate(ODE[:10]): s.at(i * .5, C(('um', nm), lambda: mbox(n_(nm), 1.)), .55, .2)
    for j in range(3): ode(s, D, 5 + 3 * j, 3 if j < 2 else (dur - at[2]) / spb, 2 * j, .5, .8 + .2 * j, K); D.at(5 + 3 * j, C('crs', lambda: crash(1., 1.2)), .4 + .15 * j); s.at(5 + 3 * j, C(('tc', j), lambda: aah([n_(q, 2 * j) for q in ('C5', 'E5', 'G5')], 1.0)), .4 + .12 * j)
    y = out(s, D, .15, .09, 1.4, K=K); n = y.shape[1]; g = np.interp(np.arange(n) / SR, [0, at[0] - .02, at[0], dur], [.62, .62, .95, 1.1]); return y * g
def more(dur):
    """he is still smiling, but the tune is back"""
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C(('md', r2(dur)), lambda: mx(organ(55, dur), organ(82.4, dur) * .5)), .5); s.sec(.10, C('mt', lambda: theremin(220, 233, 1.4)), .22)
    for i, nm in enumerate(('A3', 'B3', 'C4', 'D4', 'E4', 'C4', 'E4')): s.sec(.52 + i * .185, pz(n_(nm)), .45 + .09 * i); s.sec(.52 + i * .185, tb(n_(nm) / 2, .14), .25 + .05 * i)
    D.sec(max(0, dur - .7), C('rv7', lambda: revcym(.72)), .6); return out(s, D, .09, .12, 1.5)
def tension(dur): return peek(dur)
def riser(dur): return np.stack([rise(max(.2, dur))] * 2) * .5
SECTIONS = {f.__name__: f for f in (sip, grow, stones, metro, deaf, foot, ow, worked, peek, pick, rude, alone, step, jump, realize, king, knot, fly, home, shoe, beige, cookie, thanks, more, tension, riser)}
