"""Music for 'One Chair Missing' (musical chairs for a place on the planet). Every tune belongs to everybody, and every tune has a job:
- 'Pop Goes the Weasel' is the game. Each round goes on where the last one was cut off, the duel plays it up to the note before
  the POP and stops there, and the POP itself only comes when he lands on the last chair.
- Strauss' 'Blue Danube' is the way off the planet: a slow waltz on the way out, a party on the way home.
- Bizet's 'Toreador' is Grandma the champion (once more in three decades for the old photos), Brahms' lullaby is Grandma at home.
- 'Auld Lang Syne' is the music that never stops, and three days later it sounds like it."""
import numpy as np
from score_ring import *
from score_ring import n_, horns, out, ld, line
from score_color import donk, clp, stomp, rise, revcym, pump, glue, ssaw, bassy, sq, echo
from score_color3 import pz, tb, st, br, boom, r2
from score_storm import violin, piano, tuba, xylo, uke, reed, bassp, roll, mix2, rim
from score_doomsday import aah, organ, mbox, tick
from score_liar import harp, theremin
import fish
DUCK = {'missing': -1.5, 'leaves': -1.0, 'round': -2.5, 'gran': -2.0, 'straight': -2.0, 'two': -1.5, 'good': -2.0, 'own': -1.5, 'man': -1.0, 'home': -3.5, 'never': -3.5, 'ran': -2.5, 'sit': -2.0, 'sit2': -2.0, 'who': -2.0}
SONGS = {'slam': -9.0, 'slam2': -9.0, 'danube': -4.0, 'r1': -2.5, 'r2': -2.0, 'r3': -2.5, 'champ': -2.5, 'duel': -1.0, 'popp': -2.0, 'eras': -4.0, 'fleet': -1.5, 'launch': -4.0, 'syne': -1.5, 'tired': -4.0, 'waitm': -8.0, 'tension': -9.0}

# ---------------- the tunes ----------------
# thirds of a beat: "All around the mulberry bush, the" / "monkey chased the weasel, the" / "POP! goes the weasel"
WA = [('C5', 2), ('C5', 1), ('D5', 2), ('D5', 1), ('E5', 1), ('G5', 1), ('E5', 1), ('C5', 2), ('G4', 1)]
WB = [('C5', 2), ('C5', 1), ('D5', 2), ('D5', 1), ('E5', 3), ('C5', 2), ('G4', 1)]
WP = [('A5', 3), ('D5', 2), ('F5', 1), ('E5', 3), ('C5', 3)]
CH3 = {'C': ('E4', 'G4', 'C5'), 'G': ('D4', 'F4', 'B4'), 'F': ('F4', 'A4', 'C5')}
HARM = ['C', 'G', 'C', 'C', 'C', 'G', 'C', 'C', 'C', 'G', 'C', 'C']
TOR = [('C5', 1), ('D5', .75), ('C5', .25), ('A4', 1), ('A4', 1), ('A4', .75), ('G4', .25), ('A4', .75), ('Bb4', .25), ('A4', 2)]
LUL = [('E5', .5), ('E5', .5), ('G5', 1.5), ('E5', .5), ('E5', 1), ('G5', 2), ('E5', .5), ('G5', .5), ('C6', 1), ('B5', 1.5), ('A5', .5), ('A5', 1), ('G5', 1)]


# ---------------- players ----------------
def cal(f, d): d = max(.07, r2(d)); return C(('cal', r2(f), d), lambda: mx(organ(f, d) * .9, sq(f * 2, d, .5, 5200) * .30, xylo(f * 2, .25) * .55))      # fairground organ
def cel(f, d=1.2): return C(('cel', r2(f), r2(d)), lambda: mbox(f, d))
def ens(f, d): d = max(.10, r2(d)); return C(('ens', r2(f), d), lambda: mx(violin(f, d), violin(f * 1.004, d) * .7, violin(f / 2, d) * .5))
def shuf(s, D, n, b0=0, key=0, k=1.):
    """swinging dance beat with the crank of the jack-in-the-box"""
    K = []
    for b in range(n):
        h = HARM[(b + b0) % 12]; f = n_(h + '2', key); D.at(b, C('dk', donk), .95 * k); K.append(b * D.spb)
        if b % 2: D.at(b, C('cl', clp), .60 * k)
        D.at(b + 2 / 3, C('oh', lambda: hat(1., True)), .28, .2); D.at(b + 1 / 3, C('hh', lambda: hat(.7)), .16, -.25)
        for j in range(3): D.at(b + j / 3, C(('ck', j == 0), lambda: tick(j == 0, 1.)), .16, .3)
        s.at(b, C(('ba', r2(f)), lambda: bassy(f, .17)), .70); s.at(b + 2 / 3, C(('bb', r2(f)), lambda: bassy(f * 2, .10)), .55)
        s.at(b + 2 / 3, C(('om', h, key), lambda: horns(CH3[h], .10, 1.9, k=key)), .55, .15)
    return K
_hey = {}
def hey(i=0):
    """a crowd shouts HEY (library voices, stacked)"""
    if i not in _hey:
        L = []
        for j, v in enumerate(('d9ce1833c191476db346efb50aa20722', 'ee2fa25a56364be9a80d0028eecc6ea4', 'b0f79e4bac084142a2ca8266bd959ae5', '802e3bc2b27e49c2995d23ef70e6ac89')):
            y = np.asarray(fish.take('HEY!', v, n=i % 2), dtype=float); m = np.abs(y) > .06 * np.abs(y).max(); a = int(np.argmax(m)); y = y[max(0, a - 200):a + int(.42 * SR)].copy(); y[-3000:] *= np.linspace(1, 0, min(3000, len(y[-3000:]))); y /= np.sqrt(np.mean(y ** 2)) + 1e-9
            for q in range(3): L.append((np.interp(np.arange(0, len(y) - 1, 1 + .035 * (q - 1)), np.arange(len(y)), y), .7 * (-1) ** (j + q) * (.4 + .2 * q), .008 * q + .004 * j))
        n = max(len(y) + int(t * SR) for y, _, t in L) + 10; o = np.zeros((2, n)); [place(o, pan(y, p), t, .25) for y, p, t in L]; w = reverb(o.mean(axis=0), 1.0, 1.0); z = np.zeros((2, max(n, w.shape[1]))); z[:, :n] += o; z[:, :w.shape[1]] += .30 * w; _hey[i] = z / (np.abs(z).max() + 1e-9) * .8
    return _hey[i]
def play(s, notes, b0, inst, g=.5, p=0., k=0, unit=1 / 3, gate=.9, skip=0.):
    """notes = (name, length in units); the tune starts `skip` beats late"""
    x = 0
    for nm, d in notes:
        if x * unit >= skip - 1e-6 and nm != '-': s.at(b0 + x * unit - skip, inst(n_(nm, k), d * unit * s.spb * gate), g, p)
        x += d


# ---------------- 0 everybody sits ----------------
def slam_(dur, hit):
    """a held breath, then eight billion people sit down at once"""
    s, D = Seq(120, dur), Seq(120, dur); q = max(.1, hit - .02); s.sec(0, C(('hum', r2(q)), lambda: mx(organ(55, q), organ(82.4, q) * .4) * np.linspace(.15, 1., len(mx(organ(55, q), organ(82.4, q) * .4)))), .35); D.sec(max(0, hit - .5), C('rv5', lambda: revcym(.5)), .8)
    boom(s, D, hit, 1.25, ('C2', 'G2', 'C3', 'Eb3', 'G3'), .5, 2.2); D.sec(hit + .02, C('stm', lambda: stomp(1.)), .9); D.sec(hit + .07, C('stm', lambda: stomp(1.)), .6); return out(s, D, .13, .14, 2.2)
def slam(dur): return slam_(dur, .81)
def slam2(dur): return slam_(dur, .77)
def clock(dur, one=1.07, turn=1.83):
    """the count: one chair is missing"""
    s, D = Seq(150, dur), Seq(150, dur)
    for i in range(int(dur / s.spb) + 1): D.at(i, C(('tk', i % 2), lambda: tick(i % 2 == 0, 1.)), .55, .25 * (-1) ** i)
    for i, nm in enumerate(('C4', 'Eb4', 'G4', 'C5')): s.at(i * .5, pz(n_(nm)), .55, -.2)
    s.sec(one, C('pno', lambda: mx(piano(n_('C2'), 1.6), piano(n_('C3'), 1.6) * .6)), 1.0); s.sec(one, C('un', lambda: ens(n_('B4'), .9)), .20); s.sec(one + .02, cel(n_('F#6'), 1.0), .35, .3)
    for i, nm in enumerate(('C5', 'B4')): s.sec(turn + .09 * i, pz(n_(nm)), .8, .1)
    s.sec(turn + .02, C('und', lambda: aah([n_('C3'), n_('F#3'), n_('B3')], .8)), .30); return out(s, D, .075, .10, 1.6)
def rule(dur, up=1.43, boing=1.95):
    """if the music stops: faster and faster clock, then gone"""
    s, D = Seq(120, dur), Seq(120, dur); t = 0; i = 0
    while t < boing - .06: D.sec(t, C(('tk', i % 2), lambda: tick(i % 2 == 0, 1.)), .45 + .25 * t / boing, .25 * (-1) ** i); f = n_('C3', min(12, int(i * .75))); s.sec(t, C(('lo', r2(f)), lambda: mx(st(f, .10), pz(f * 2) * .8)), .40 + .25 * t / boing); t += .30 * (1 - .62 * t / boing); i += 1
    s.sec(up, C('trm', lambda: roll(98, max(.2, boing - up))), .5); s.sec(boing, C('bz', lambda: horns(('C2', 'G2', 'C3'), .3, 2.1)), .9); D.sec(boing, C('dk', donk), 1.1); y = out(s, D, .085, .10, 1.4); g = int((boing + .34) * SR)
    if g < y.shape[1]: y[:, g:] *= np.exp(-np.arange(y.shape[1] - g) / SR / .08)
    return y

# ---------------- 1 the way out: a waltz ----------------
DAN = [('D5', 1), ('D5', 1), ('F#5', 1), ('A5', 1), ('A5', 2.8)]
def danube(dur, shift=.02, bpm=200):
    s, D = Seq(bpm, dur, shift), Seq(bpm, dur, shift); b = 0
    for nm, d in DAN: s.at(b, ens(n_(nm), d * s.spb * 1.04), .62 + .05 * (b > 3), -.1); s.at(b, C(('fl', nm), lambda: flute(n_(nm) * 2, d * s.spb)), .20, .3); b += min(d, 1) if d < 2 else d
    for x, ch in ((5, ('F#5', 'A5')), (6, ('F#5', 'A5')), (8, ('D5', 'F#5')), (9, ('D5', 'F#5'))):
        for nm in ch: s.at(x, C(('dd', nm), lambda: mx(pz(n_(nm, 12)), cel(n_(nm, 12), .7) * .8, flute(n_(nm, 12), .14) * .8)), .50, .2)
        D.at(x, C('tri', lambda: bell(4200, .5, .5)), .05, .3)
    for i in range(int(dur / s.spb / 3) + 2):
        o = 1 + 3 * i; s.at(o, C('dbs', lambda: bassp(n_('D2'), .7)), .85); s.at(o, C('dba', lambda: aah([n_('D3'), n_('A3'), n_('F#4')], .95)), .20)
        for x in (1, 2): s.at(o + x, C(('dch', x), lambda: sum(pluck(n_(q), .4, .8, seed=5) for q in ('A3', 'D4', 'F#4'))), .26, .15)
    for i, nm in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6')): s.sec(.90 + i * .045, C(('hp', nm), lambda: pluck(n_(nm), .9, .8, seed=7)), .20, -.3 + .1 * i)
    return out(s, D, .12, .22, 2.4, 1.05)

# ---------------- 2 the game ----------------
def rnd(dur, b0, key):
    s, D = Seq(140, dur), Seq(140, dur); n = int(dur / s.spb) + 1; K = shuf(s, D, n, b0, key); G = WA + WB + WA
    play(s, G, 0, cal, .75, 0., key, skip=b0); play(s, G, 0, lambda f, d: ld(f, r2(d)), .34, .25, key, skip=b0); play(s, G, 0, lambda f, d: pz(f / 2), .45, -.3, key, skip=b0)
    D.at(0, C('crs', lambda: crash(1., 1.2)), .45); return out(s, D, .16, .06, K=K)
def r1(dur): return rnd(dur, 0, 0)
def r2_(dur): return rnd(dur, 4, 2)
def r3(dur): return rnd(dur, 6, 4)
def streak(dur, land=.55):
    """whoever has no chair goes up"""
    s, D = Seq(120, dur), Seq(120, dur)
    for i in range(16): s.sec(i * land / 16, C(('gl', i), lambda: pluck(n_('C4', [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5)), .7, .9, seed=9)), .40, -.4 + .05 * i)
    D.sec(0, C(('rvl', r2(land)), lambda: revcym(max(.3, land))), .9); s.sec(land, cel(n_('G6'), 1.), .6); s.sec(land, cel(n_('C6'), 1.), .5); return out(s, D, .08, .18, 1.8)

# ---------------- 3 Grandma, the champion ----------------
def champ(dur, bpm=156):
    s, D = Seq(bpm, dur), Seq(bpm, dur); n = int(dur / s.spb) + 1; K = []; RT = ['F1', 'F1', 'F1', 'F1', 'F1', 'C2', 'F1', 'F1']; TR = {'F': ('A3', 'C4', 'F4'), 'C': ('Bb3', 'C4', 'E4')}
    for b in range(n):
        D.at(b, C('dk', donk), .9); K.append(b * s.spb)
        if b % 2: D.at(b, C('cl', clp), .65); D.at(b, C('stm', lambda: stomp(1.)), .5)
        for x in (.25, .5, .75): D.at(b + x, C(('hc', x == .5), lambda: hat(.8, x == .5)), .20, .2)
        f = n_(RT[b % 8]); s.at(b, C(('s8', r2(f)), lambda: sub808(f * 2, .34, 1., glide_from=f * 3, glide=.03, drive=2.4)), .62); s.at(b + .5, C(('oc', RT[b % 8]), lambda: horns(TR[RT[b % 8][0]], .12, 2.0)), .50, .2)
    b = 0
    for nm, d in TOR:
        L = r2(d * s.spb * .88); s.at(b, br(n_(nm), L), .85, -.12); s.at(b, br(n_(nm, -12), L), .60, .12); s.at(b, br(n_(nm, 12), L), .24); s.at(b, st(n_(nm, 12), L), .26, .3)
        if d >= 1: s.at(b, C(('ca', nm, L), lambda: aah([n_(nm), n_(nm, -5), n_(nm, 12)], L + .1)), .30)
        b += d
    D.at(0, C('crs', lambda: crash(1., 1.6)), .55); D.at(4, C('crs', lambda: crash(1., 1.6)), .45); [D.at(4 + x, C('tz', lambda: timpani(87, 1., .8)), .5) for x in (0, .75, 1, 1.75, 2)]; return out(s, D, .17, .10, 1.4, K=K)
def calm(dur):
    """tea in the middle of a war: her lullaby on a harp"""
    s = Seq(125, dur); b = 0; s.sec(0, C('cp', lambda: pad([n_('F3'), n_('A3'), n_('C4')], dur + .3, .8, 1500, .08, .5)), .35)
    for nm, d in LUL[:6]: s.at(b, C(('hl', nm, 5), lambda: mx(pluck(n_(nm, 5), 1.1, .9, seed=3), cel(n_(nm, 5), 1.) * .5)), .60, -.1); b += d
    for i, nm in enumerate(('F3', 'C4', 'A3', 'C4', 'F3', 'C4')): s.at(i * .5, C(('hb', nm), lambda: pluck(n_(nm), .8, .7, seed=4)), .35, .2)
    return out(s, None, .055, .16, 1.6)
def straight(dur, snap=.79):
    """sweet, and everybody sits up like a soldier"""
    s, D = Seq(116, dur), Seq(116, dur); b = 0
    for nm, d in LUL[:4]: s.at(b, cel(n_(nm, 5), 1.1), .55, .1); s.at(b, pz(n_(nm, -7)), .35, -.2); b += d
    for i in range(5): s.sec(snap + i * .028, C(('xs', i), lambda: xylo(n_('C5', (0, 4, 7, 12, 16)[i]), .2)), .55, -.2 + .1 * i)
    D.sec(snap + .14, C('rm', lambda: rim(1.)), 1.0); D.sec(snap + .14, C('sn', lambda: snare(1., 210, .14)), .5)
    for i, t in enumerate((.42, .56, .70)): s.sec(snap + t, C(('tr', i), lambda: brass(n_(('C5', 'C5', 'F5')[i]), .10 if i < 2 else .22, 1., 1.6)), .42)
    return out(s, D, .06, .12)
def poofs(dur, at=(.05, .17, .29, .41, .53)):
    s = Seq(120, dur)
    for i, t in enumerate(at): s.sec(t, C(('pf', i), lambda: mx(xylo(n_('F5', -2 * i), .3), pz(n_('F4', -2 * i)))), .8, .3 - .15 * i)
    return out(s, None, .07, .12)
def gold(dur, w1=.24, w2=.72):
    """LAST. CHAIR. and the light goes on"""
    s, D = Seq(120, dur), Seq(120, dur); D.sec(0, C(('rl', r2(w2)), lambda: roll(73, w2) * np.linspace(.4, 1, len(roll(73, w2)))), .55); boom(s, D, w1, .75, ('D2', 'A2', 'D3', 'F3'), .30, 0)
    boom(s, D, w2, 1.0, ('D2', 'A2', 'D3', 'F#3', 'A3', 'D4'), .8, 1.8); s.sec(w2, C('gl_', lambda: aah([n_(q) for q in ('D4', 'F#4', 'A4', 'D5')], max(.4, dur - w2))), .95)
    for i, nm in enumerate(('D6', 'A5', 'F#6', 'D6', 'A6')): s.sec(w2 + .06 + i * .10, cel(n_(nm), 1.), .30, -.3 + .15 * i)
    return out(s, D, .10, .20, 2.2)
def versus(dur, hit=.32):
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C('vd', lambda: st(n_('D2'), hit)), .6); D.sec(max(0, hit - .3), C('rv3', lambda: revcym(.3)), .9); boom(s, D, hit, 1.1, ('D2', 'A2', 'D3', 'Eb3', 'A3'), .42, 1.0); D.sec(hit, C('cl', clp), .5); return out(s, D, .12, .14, 1.6)
def crust(dur):
    """a kitchen, a long time ago: the lullaby in a music box"""
    s = Seq(118, dur); b = 0; s.sec(0, C(('kp', r2(dur)), lambda: pad([n_('C4'), n_('E4'), n_('G4')], dur + .3, .8, 1700, .12, .5)), .30)
    for nm, d in LUL[:6]: s.at(b, cel(n_(nm), 1.4), .62, .1); b += d
    for i, nm in enumerate(('C4', 'G4', 'E4', 'G4', 'C4', 'G4', 'E4', 'G4')): s.at(1 + i * .5, C(('kb', nm), lambda: pluck(n_(nm), .7, .6, seed=6)), .26, -.2)
    y = out(s, None, .07, .22, 1.8, 1.0); n = y.shape[1]; w = np.clip(np.arange(n) / SR + .0022 * np.sin(2 * np.pi * 1.7 * np.arange(n) / SR), 0, (n - 1) / SR); return np.stack([np.interp(w, np.arange(n) / SR, q) for q in y]) + .0016 * hp(noise(n / SR + .01, seed=12), 2500)[:n]
def person(dur, glint=.37, neck=1.40):
    """nothing personal"""
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C(('dro', r2(dur)), lambda: mx(organ(n_('C2'), dur), st(n_('C2'), dur) * .35, organ(n_('G2'), dur) * .4)), .60); s.sec(glint, cel(n_('G6'), 1.2), .35, .3)
    for i, nm in enumerate(('C4', 'Db4', 'C4', 'B3')): s.sec(.18 + .30 * i, pz(n_(nm)), .70, -.1)
    for t in (.10, .38, .72, 1.0): D.sec(t, C('hrt', lambda: kick(.9, 90, 38, .3, .1)), .7)
    D.sec(max(0, neck - .55), C('rv5', lambda: revcym(.5)), .7); return out(s, D, .10, .14, 1.8)

# ---------------- 4 the duel: the same tune in the dark, and it stops right before the POP ----------------
def duel(dur, bpm=124):
    s, D = Seq(bpm, dur), Seq(bpm, dur); K = []; mn = {'E5': 'Eb5', 'D5': 'D5'}; G = [(mn.get(a, a), d) for a, d in WB + WA]; n = int(dur / s.spb) + 1
    play(s, G, 0, lambda f, d: cel(f, 1.0), .80, .1); play(s, G, 0, lambda f, d: pz(f / 2), .55, -.25); play(s, G, 4, lambda f, d: st(f, r2(d)), .0); play(s, WA_m(), 4, lambda f, d: st(f, max(.08, r2(d))), .40, .2); play(s, WA_m(), 4, lambda f, d: br(f / 2, max(.08, r2(d))), .55, -.1)
    R8 = [('C2', 0), ('C2', .75), ('C2', 1.5), ('Bb1', 2), ('C2', 3), ('Eb2', 3.5), ('Ab1', 4), ('Ab1', 4.75), ('Ab1', 5.5), ('G1', 6), ('G1', 6.5), ('G1', 7), ('G1', 7.25), ('G1', 7.5)]
    for nm, x in R8: f = n_(nm); s.at(x, C(('d8', nm), lambda: sub808(f, .36, 1., glide_from=f * 1.6, glide=.035, drive=2.8)), .95)
    for x in (0, 1.5, 2, 3.5, 4, 5.5, 6, 6.5, 7, 7.25, 7.5): D.at(x, C('dk', donk), .95); K.append(x * s.spb)
    for x in (1, 3, 5, 7): D.at(x, C('cl', clp), .75)
    x = 0.
    while x < n: D.at(x, C('ht', lambda: hat(.9)), .24, .25); x += (1 / 3 if int(x) % 4 != 3 else 1 / 6)
    for b, ch in ((0, ('C3', 'Eb3', 'G3')), (2, ('C3', 'Eb3', 'G3')), (4, ('Ab2', 'C3', 'Eb3', 'G3')), (6, ('G2', 'B2', 'D3', 'F3'))): s.at(b, C(('dp', ch), lambda: mx(aah([n_(q, 12) for q in ch], s.spb * 1.9), horns(ch, s.spb * .5, 1.7) * .6)), .42)
    for i in range(12): D.at(6 + i / 8, C('s16', lambda: snare(.7, 230, .09)), .10 + .03 * i, .1)
    D.at(0, C('crs', lambda: crash(1., 1.4)), .55); D.at(4, C('crs', lambda: crash(1., 1.4)), .5); return out(s, D, .18, .09, 1.4, K=K)
def WA_m(): return [({'E5': 'Eb5'}.get(a, a), d) for a, d in WA]
def tension(dur, end=2.03):
    """no music at all: only a heart and a string that climbs"""
    s, D = Seq(120, dur), Seq(120, dur); t = 0.; i = 0
    while t < end - .1: D.sec(t, C('hrt', lambda: kick(.9, 90, 38, .3, .1)), .95); D.sec(t + .13, C('hr2', lambda: kick(.7, 80, 36, .25, .05)), .6); t += .42 - .10 * t / end; i += 1
    n = int(min(dur, end) * SR); q = np.arange(n) / SR; f = 520 * 2 ** (q / end * 1.0); ph = 2 * np.pi * np.cumsum(f) / SR; y = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * (.6 + .4 * np.sin(2 * np.pi * 13 * q)) * (q / end) ** 1.5; s.sec(0, y * .10, 1.); D.sec(max(0, end - .72), C('rv7', lambda: revcym(.72)), .9); return out(s, D, .09, .12, 1.5)
def popp(dur, bpm=166):
    """...POP! goes the weasel"""
    s, D = Seq(bpm, dur), Seq(bpm, dur); K = [0, s.spb, 2 * s.spb, 3 * s.spb]; b = 0
    for nm, d in WP: L = r2(d / 3 * s.spb * .85); [s.at(b, inst(n_(nm, k), L), g, p) for inst, k, g, p in ((br, 0, .95, -.1), (br, -12, .7, .1), (cal, 0, .55, 0), (st, 12, .30, .3))]; b += d / 3
    for x, ch, r in ((0, ('F3', 'A3', 'C4', 'F4', 'A4'), 'F1'), (1, ('G3', 'B3', 'D4', 'F4'), 'G1'), (2, ('G3', 'C4', 'E4', 'G4'), 'C2'), (3, ('C3', 'G3', 'C4', 'E4', 'C5'), 'C2')): s.at(x, C(('ph', ch), lambda: horns(ch, .26, 2.1)), .85); D.at(x, C('dk', donk), 1.0); D.at(x, C('cl', clp), .6); s.at(x, C(('p8', r), lambda: sub808(n_(r) * (2 if n_(r) < 50 else 1), .3, 1., drive=2.2)), .7)
    D.at(0, C('crs', lambda: crash(1., 1.8)), .8); s.at(0, C('pa', lambda: aah([n_(q) for q in ('F4', 'A4', 'C5', 'F5')], .6)), .55); D.at(3, C('crs', lambda: crash(1., 1.8)), .5); return out(s, D, .17, .10, 1.4, K=K)

# ---------------- 5 she brought her own ----------------
def huh(dur):
    s = Seq(120, dur)
    for i, (t, nm) in enumerate(((.24, 'C4'), (.48, 'E4'), (.86, 'Bb4'))): s.sec(t, pz(n_(nm)), .8, -.1); s.sec(t, C(('hz', nm), lambda: bassp(n_(nm, -12), .4)), .5)
    return out(s, None, .05, .12)
def teatime(dur):
    """the lullaby again, in the garden"""
    s, D = Seq(112, dur), Seq(112, dur); b = 0
    for nm, d in LUL: s.at(b, C(('tw', nm, d), lambda: whistle(n_(nm), d * s.spb * .92, .8)), .26, .2); s.at(b, pz(n_(nm, -12)), .55, -.1); s.at(b, cel(n_(nm), .9), .26, .1); b += d
    for i in range(int(dur / s.spb) + 1): ch = ('C4', 'E4', 'G4') if i < 5 else ('F3', 'A3', 'C4') if i < 7 else ('C4', 'E4', 'G4'); s.at(i, C(('ub', ch[0]), lambda: bassp(n_(ch[0], -12), .45)), .60) if (i - 1) % 3 == 0 else s.at(i, C(('uk', ch), lambda: uke(list(ch), .4)), .42, .25); D.at(i, C('sh', lambda: shaker(.7)), .18, -.3)
    return out(s, D, .065, .12)
def own(dur, tag=.64, z=(1.20, 1.41, 1.62)):
    """her own... chair. DUN. DUN. DUNNN."""
    s, D = Seq(120, dur), Seq(120, dur)
    for i, t in enumerate((.02, .32, .50)): s.sec(t, pz(n_(('C4', 'Eb4', 'F#4')[i])), .55, -.1)
    for i in range(7): s.sec(tag - .10 + i * .03, C(('gt', i), lambda: pluck(n_('C5', (0, 3, 6, 9, 12, 15, 18)[i]), .7, .8, seed=8)), .26, -.3 + .1 * i)
    s.sec(tag + .10, cel(n_('C7'), 1.), .22)
    for t, ch in zip(z, (('C2', 'C3', 'G3', 'C4'), ('Ab1', 'Ab2', 'Eb3', 'C4'), ('B1', 'B2', 'F3', 'Ab3', 'D4'))): boom(s, D, t, 1.15, ch, .17 if t < z[-1] else .55, 0 if t < z[-1] else 1.5)
    return out(s, D, .10, .14, 1.8)
def eras(dur, cuts=(0, .44, .86)):
    """the champion's tune in 1966, 1987 and 2008"""
    r = np.zeros((2, int(dur * SR) + SR)); q = [('C5', 1), ('D5', .75), ('C5', .25), ('A4', 1), ('A4', 1)]; X = list(cuts) + [dur]
    for i in range(3):
        L = X[i + 1] - X[i]; s, D = Seq(60 / (L / 4.0), L + .02), Seq(60 / (L / 4.0), L + .02); b = 0
        for nm, d in q:
            u = max(.05, r2(d * s.spb * .9)); f = n_(nm)
            if i == 0: s.at(b, C(('e0', nm, u), lambda: reed(f, u)), .8); s.at(b, C(('e0b', nm, u), lambda: brass(f / 2, u, 1., 1.0)), .5)
            if i == 1: s.at(b, C(('e1', nm, u), lambda: mx(sq(f, u, .25, 4200), sq(f * 2.01, u, .5, 5200) * .5)), .9); s.at(b, C(('e1b', nm, u), lambda: bassy(f / 4, u)), .6)
            if i == 2: s.at(b, C(('e2', nm, u), lambda: ssaw([f, f * 1.5, f * 2], u, 7500)), 1.0); s.at(b, C(('e2b', nm, u), lambda: bassy(f / 4, u, 900)), .8)
            b += d
        if i == 0: D.at(0, C('tb0', lambda: tom(150, .8, .15)), .4); D.at(2, C('tb0', lambda: tom(150, .8, .15)), .4)
        if i == 1: D.at(0, C('dk', donk), .7); D.at(2, C('gsn', lambda: snare(1., 170, .28) * np.minimum(1, np.maximum(0, (.20 - np.arange(len(snare(1., 170, .28))) / SR) / .01))), 1.0)
        if i == 2: [D.at(x, C('dk', donk), 1.) for x in (0, 1, 2, 3)]; D.at(2, C('cl', clp), .7)
        y = s.out() + D.out()
        if i == 0: y = np.stack([bp(z, 420, 2600) for z in y]) * 1.5; y = np.stack([y.mean(axis=0)] * 2) + .02 * hp(noise(y.shape[1] / SR + .01, seed=3), 3000)[:y.shape[1]]
        place(r, norm(y, .12), X[i], 1.)
    return norm(r[:, :int(dur * SR)], .13)
def bagm(dur, pull=(.18, .64, 1.06)):
    """like a magician's hat"""
    s, D = Seq(120, dur), Seq(120, dur); D.sec(0, C(('br', r2(pull[2])), lambda: sum(place_(snare(.6, 220, .07), k * .043, pull[2]) * (.35 + .65 * k * .043 / pull[2]) for k in range(int(pull[2] / .043)))), .55)
    for i, t in enumerate(pull): ch = (('C3', 'E3', 'G3', 'C4'), ('D3', 'F#3', 'A3', 'D4'), ('G2', 'D3', 'G3', 'B3', 'D4', 'G4'))[i]; boom(s, D, t, .75 if i < 2 else 1.2, ch, .16 if i < 2 else .6, 0 if i < 2 else 1.8)
    for i, nm in enumerate(('G4', 'B4', 'D5', 'G5', 'B5', 'D6')): s.sec(pull[2] + .03 * i, C(('gb', nm), lambda: mx(xylo(n_(nm), .3), br(n_(nm), .3) * .4)), .38, -.3 + .1 * i)
    return out(s, D, .11, .12, 1.5)
def place_(x, t, d): o = np.zeros(int((d + .2) * SR)); i = int(t * SR); m = min(len(x), len(o) - i); o[i:i + m] += x[:m]; return o
def moonc(dur, go=1.05):
    """the whole moon gets it, and the drummer counts them in"""
    s, D = Seq(150, dur), Seq(150, dur); s.sec(0, C('mc', lambda: mx(aah([n_(q) for q in ('D4', 'F#4', 'A4', 'D5')], .9), organ(n_('D3'), .9) * .5)), .55); t0 = go - 1.5 * .4
    for i, x in enumerate((0, .5, .75, 1.0, 1.25)): D.sec(t0 + x * .4, C(('fl_', i), lambda: tom(230 - 28 * i, 1., .16)), .9, -.3 + .15 * i); D.sec(t0 + x * .4, C('s16', lambda: snare(.7, 230, .09)), .5)
    return out(s, D, .10, .12, 1.4)

# ---------------- 6 the way home: the waltz is a party now ----------------
def fleet(dur, bpm=150):
    s, D = Seq(bpm, dur), Seq(bpm, dur); n = int(dur / s.spb) + 1; K = []; CHD = ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'A']; TR = {'D': ('F#4', 'A4', 'D5'), 'A': ('E4', 'A4', 'C#5')}
    for b in range(n):
        D.at(b, C('dk', donk), .95); K.append(b * s.spb); c = CHD[b % 8]; f = n_(c + '2' if c == 'D' else 'A1')
        if b % 2: D.at(b, C('cl', clp), .60)
        D.at(b + .5, C('oh', lambda: hat(1., True)), .32, .2); [D.at(b + x, C('hh', lambda: hat(.7)), .18, -.25) for x in (.25, .75)]
        for x in (.5, .75) if b % 2 == 0 else (.25, .5, .75): s.at(b + x, C(('fb', c), lambda: bassy(f * (1 if f > 60 else 2), s.spb * .24)), .65)
        s.at(b + .5, C(('fs', c), lambda: ssaw([n_(q) for q in TR[c]], .14, 6000)), .75)
    for o in (0, 6):
        for nm, x, d in (('D5', 0, .5), ('D5', .5, .5), ('F#5', 1, .5), ('A5', 1.5, .5), ('A5', 2, 1)): L = r2(d * s.spb * .9); s.at(o + x, br(n_(nm), L), .80, -.1); s.at(o + x, br(n_(nm, -12), L), .5, .1); s.at(o + x, C(('fz', nm, L), lambda: ssaw([n_(nm), n_(nm, 12)], L, 7000)), .75); s.at(o + x, cel(n_(nm, 12), .7), .25)
        for x, ch in ((3, ('F#5', 'A5', 'D6')), (3.5, ('F#5', 'A5', 'D6')), (5, ('D5', 'F#5', 'A5')), (5.5, ('D5', 'F#5', 'A5'))): s.at(o + x, C(('fa', ch), lambda: mx(horns(ch, .13, 2.2), sum(xylo(n_(q, 12), .2) for q in ch) * .4)), .85, .1); D.at(o + x, hey(int(2 * x) % 2), .95)
    D.at(0, C('crs', lambda: crash(1., 1.6)), .7); return out(s, D, .17, .06, K=K)
def count(dur, a=.76, b=1.80):
    """eight billion people: ding. Eight billion chairs: ding."""
    s, D = Seq(150, dur), Seq(150, dur)
    for i in range(int(dur / s.spb) + 1): D.at(i, C(('tk', i % 2), lambda: tick(i % 2 == 0, 1.)), .50, .25 * (-1) ** i)
    for t, k in ((0, 0), (a + .30, 2)):
        for i, nm in enumerate(('C4', 'E4', 'G4', 'C5')): s.sec(t + i * .19, pz(n_(nm, k)), .55, -.2)
    for t, ch in ((a, ('C5', 'E5', 'G5')), (b, ('D5', 'F#5', 'A5'))): s.sec(t, C(('cd', ch), lambda: sum(cel(n_(q), 1.2) for q in ch)), .45, .1); s.sec(t, C(('ch', ch), lambda: horns(ch, .22, 1.3)), .30)
    return out(s, D, .07, .12, 1.4)
def man(dur, look=.92):
    """one man is still standing"""
    s, D = Seq(120, dur), Seq(120, dur)
    for i, (t, nm) in enumerate(((0, 'C3'), (.30, 'Bb2'), (.60, 'Ab2'), (look, 'G2'))): s.sec(t, tb(n_(nm), .22 if i < 3 else .55), 1.0); s.sec(t, pz(n_(nm, 12)), .5, .2)
    s.sec(look, C(('mu', r2(dur - look)), lambda: ens(n_('B5'), max(.2, dur - look))), .12, .2); return out(s, D, .065, .12, 1.4)
def ohno(dur, at=(.16, .56)):
    s = Seq(120, dur)
    for i, t in enumerate(at): s.sec(t, C(('on', i), lambda: mx(tuba(n_(('Eb3', 'C3')[i]), .34, 1.) , violin(n_(('Eb5', 'C5')[i]), .40) * .5, pz(n_(('Eb4', 'C4')[i])))), .8)
    s.sec(0, C(('onr', r2(dur)), lambda: roll(65, dur) * np.linspace(.2, 1, len(roll(65, dur)))), .22); return out(s, None, .065, .12, 1.4)
def launch(dur):
    """the waltz off the planet once more, in a hurry"""
    s, D = Seq(120, dur), Seq(120, dur)
    for i, nm in enumerate(('D5', 'D5', 'F#5', 'A5', 'A5')): t = .03 + .115 * i; s.sec(t, ens(n_(nm), .13 if i < 4 else .34), .8); s.sec(t, C(('lf', nm), lambda: flute(n_(nm) * 2, .12)), .30, .2); s.sec(t, br(n_(nm, -12), .10 if i < 4 else .30), .45)
    for t in (.70, .82): s.sec(t, C('ldd', lambda: mx(pz(n_('F#6')), pz(n_('A6')), cel(n_('A6'), .6))), .7, .2)
    D.sec(0, C('dk', donk), 1.); D.sec(0, C('crs', lambda: crash(1., 1.2)), .5); return out(s, D, .12, .14, 1.6)
def riser(dur):
    s, D = Seq(120, dur), Seq(120, dur); s.sec(0, C(('rs', r2(dur)), lambda: rise(max(.15, dur - .02))), 1.0)
    for i in range(int(dur / .055)): D.sec(i * .055, C('s16', lambda: snare(.7, 230, .09)), .25 + .6 * i * .055 / dur)
    return out(s, D, .11, .06)

# ---------------- 7 the music that never stops ----------------
SY = [('F5', .75), ('F5', .25), ('F5', .5), ('A5', .5), ('G5', .75), ('F5', .25), ('G5', .5), ('A5', .5), ('F5', .75), ('F5', .25), ('A5', .5), ('C6', .5), ('D6', 1.5), ('D6', .5), ('C6', .75), ('A5', .25), ('A5', .5), ('F5', .5), ('G5', .75), ('F5', .25), ('G5', .5), ('A5', .5), ('F5', .75), ('D5', .25), ('D5', .5), ('C5', .5), ('F5', 2)]
SR_ = ['F', 'F', 'C', 'C', 'F', 'F', 'Bb', 'Bb', 'F', 'F', 'C', 'C', 'Bb', 'C', 'F', 'F']; ST = {'F': ('F4', 'A4', 'C5'), 'C': ('E4', 'G4', 'C5'), 'Bb': ('F4', 'Bb4', 'D5')}
def syne_(dur, b0=0., bpm=128, full=True):
    s, D = Seq(bpm, dur), Seq(bpm, dur); n = int(dur / s.spb) + 1; K = []; i0 = int(b0)
    for b in range(n):
        c = SR_[(b + i0) % 16]; f = n_(c + '1') * 2; f = f / 2 if f > 100 else f; D.at(b, C('dk', donk), .95); K.append(b * s.spb)
        if b % 2: D.at(b, C('cl', clp), .60)
        D.at(b + .5, C('oh', lambda: hat(1., True)), .30, .2); [D.at(b + x, C('hh', lambda: hat(.7)), .18, -.25) for x in (.25, .75)]
        for x in (.25, .5, .75): s.at(b + x, C(('sb', c), lambda: bassy(f, s.spb * .24)), .62); s.at(b + x, C(('ss', c), lambda: ssaw([n_(q) for q in ST[c]], .10, 5200)), .55 if x == .5 else .30)
    x = 0
    for nm, d in SY:
        if x >= b0 - 1e-6: L = r2(d * s.spb * .92); s.at(x - b0, br(n_(nm), L), .72, -.1); s.at(x - b0, C(('sl', nm, L), lambda: ssaw([n_(nm), n_(nm, -12)], L, 7500)), .95); s.at(x - b0, cel(n_(nm, 12), .9), .24, .2); s.at(x - b0, C(('sh_', nm, L), lambda: harp(n_(nm), L)), .30, .15)
        if x >= b0 - 1e-6 and d >= .5 and full: s.at(x - b0, C(('sa', nm, r2(d)), lambda: aah([n_(nm), n_(nm, -12)], d * s.spb)), .22)
        x += d
    if full: D.at(0, C('crs', lambda: crash(1., 2.0)), .8); [D.at(x, hey(int(x) % 2), .55) for x in (3, 7) if x * s.spb < dur - .3]
    return out(s, D, .17, .08, 1.2, K=K)
def syne(dur): return syne_(dur, 0.)
def worn(y, pitch=.955, wob=.028, cut=3000):
    """a record after three days"""
    n = y.shape[1]; t = np.arange(n) / SR; r = pitch + wob * np.sin(2 * np.pi * 1.35 * t) + .010 * np.sin(2 * np.pi * 5.1 * t); idx = np.cumsum(r); idx = np.clip(idx, 0, n - 1.001); a = idx.astype(int); w = idx - a; z = y[:, a] * (1 - w) + y[:, np.minimum(a + 1, n - 1)] * w
    g = np.random.default_rng(5); c = np.zeros(n); k = g.integers(0, n - 60, int(n / SR * 26)); c[k] = g.uniform(-.5, .5, len(k)); return np.stack([lp(hp(q, 160), cut) for q in z]) + .05 * bp(np.convolve(c, np.hanning(24), 'same'), 900, 7000)
def tired(dur): return norm(worn(syne_(dur + .3, 8., 128, False)[:, :int((dur + .1) * SR)]), .11)
def waitm(dur):
    """he stops. The music does not"""
    y = worn(syne_(dur + .3, 11., 128, False)[:, :int((dur + .1) * SR)], .955, .028, 900); return norm(y, .09)
SECTIONS = {k: v for k, v in globals().items() if k in ('slam', 'slam2', 'clock', 'rule', 'danube', 'r1', 'r3', 'streak', 'champ', 'calm', 'straight', 'poofs', 'gold', 'versus', 'crust', 'person', 'duel', 'tension', 'popp', 'huh', 'teatime', 'own', 'eras', 'bagm', 'moonc', 'fleet', 'count', 'man', 'ohno', 'launch', 'riser', 'syne', 'tired', 'waitm')}
SECTIONS['r2'] = r2_
