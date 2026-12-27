"""Music for the grown-ups' page: 'every man has a huge one... except me' (Bigwood, the triangle). All melodies original.
A swanky big-shot lounge swing for the bragging town, a lonely electric-piano lament (E minor, so the sad trombone's
falling line lands on the chord), an official snare-march proclamation, a sneaky pizzicato locked to the 152-bpm
knocks behind the door, a showbiz fanfare for Friday, a quiet suspense pulse that leaves room for the drumroll and
the three instrument reveals, the band in sync, the band falling apart, the triangle groove (a ding on every beat,
locked to the picture), and a warm slow closer whose last chord lands with the final ding.
"""
import numpy as np
from synth import *
from sfx import triangle_ding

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
        if t < 0:  # a pickup that starts before the section: keep its tail only
            audio = audio[..., int(-t * SR):]; t = 0.0
        place(self.buf, pan(audio, p) if audio.ndim == 1 else audio, t, gain)

    def loops(self, length):
        k = 0
        while self.shift + k * length * self.spb < self.dur: yield k * length; k += 1

    def out(self):
        return self.buf[:, :int(self.dur * SR)]


def ep(f, dur=1.2, vel=1.0):
    """electric piano: a soft tine with a quick bright attack and a slow tremolo"""
    t = T(dur); n = len(t)
    y = np.sin(2 * np.pi * f * t) * expdec(n, 1.1) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * expdec(n, 0.28)
    if f * 7.1 < SR * 0.45: y += 0.07 * np.sin(2 * np.pi * 7.1 * f * t) * expdec(n, 0.025)
    y *= 1 + 0.1 * np.sin(2 * np.pi * 4.6 * t)
    y *= np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.05)
    return y * vel * 0.32


def chord(names, dur, vel=1.0):
    return sum(ep(nf(n), dur, vel) for n in names) / max(1.0, len(names) ** 0.7)


def ubass(f, dur=0.5, vel=1.0):
    """upright bass: a plucked string, low-passed and warm"""
    y = pluck(f, dur + 0.1, vel, damp=0.997, bright=0.25, seed=int(f))
    return lp(y, 900) * 2.2 + sat(lp(y, 2200), 1.3) * 0.2


def mute(f, dur, vel=1.0):
    """muted trumpet (harmon-ish: thin, nasal)"""
    return bp(brass(f, dur, vel, 0.9), 500, 3200) * 1.5


def brush(vel=1.0):
    return lp(snare(vel * 0.6, 180, 0.18), 5000) * 0.8


def tri(vel=1.0, dur=0.7):
    return triangle_ding(vel, dur)[0]


# ---------------- lounge: Bigwood brags (Bb major swing, 100 bpm) ----------------
LPROG = [['D4', 'F4', 'A4', 'C5'], ['D4', 'F4', 'Bb4', 'C5'], ['Eb4', 'G4', 'Bb4', 'D5'], ['Eb4', 'G4', 'A4', 'C5']]   # Bbmaj7 Gm7 Cm7 F7(9)
LBASS = [['Bb1', 'D2', 'F2', 'A2'], ['G2', 'F2', 'D2', 'Bb1'], ['C2', 'Eb2', 'G2', 'E2'], ['F2', 'Eb2', 'C2', 'A1']]
LMEL = [(0, 'F4', .5), (.66, 'G4', .3), (1, 'Bb4', .6), (1.66, 'D5', 1.1), (3.66, 'C5', .3),
        (4, 'D5', .5), (4.66, 'Bb4', .3), (5, 'G4', .9), (6.66, 'F4', .3), (7, 'G4', .6), (7.66, 'Bb4', .3),
        (8, 'C5', .6), (8.66, 'Eb5', .3), (9, 'G5', 1.4), (10.66, 'F5', .3), (11, 'Eb5', .6), (11.66, 'D5', .3),
        (12, 'C5', .9), (13, 'A4', .6), (13.66, 'F4', 1.2), (15, 'A4', .5), (15.66, 'C5', .3)]


def lounge(dur):
    s = Seq(100, dur)
    sw = 2 / 3
    for b in s.loops(16):
        for i in range(4):
            bb = b + i * 4
            for q, nm in enumerate(LBASS[i]): s.at(bb + q, C(('lb', nm), lambda: ubass(nf(nm), 0.55, 0.9)), 0.62)
            for st, ln in ((0, 0.5), (1 + sw, 1.0), (3 + sw, 0.3)):
                s.at(bb + st, C(('lc', i, ln), lambda: chord(LPROG[i], ln * s.spb + 0.25, 0.8)), 0.42 if st else 0.5, 0.2)
            for st, v in ((0, 0.8), (1, 0.6), (1 + sw, 0.5), (2, 0.8), (3, 0.6), (3 + sw, 0.5)):
                s.at(bb + st, C(('lr', v), lambda: hat(v) * 0.9), 0.16, -0.3)
            for q in (1, 3): s.at(bb + q, C('lbr', lambda: brush(0.8)), 0.22, 0.1)
            for q in (0, 2): s.at(bb + q, C('lk', lambda: kick(0.45, 110, 48, 0.3, 0.15)), 0.2)
        for bt, nm, ln in LMEL:
            s.at(b + bt, C(('lm', nm, ln), lambda: mute(nf(nm), ln * s.spb, 1.0)), 0.5, -0.15)
    return reverb(s.out().mean(axis=0), 1.1, 0.16) * 1.3


# ---------------- sad: 'mine is... tiny' (E minor, lonely electric piano, 70 bpm) ----------------
def sad(dur):
    s = Seq(70, dur)
    prog = [['E3', 'B3', 'G4'], ['C3', 'G3', 'B3', 'E4'], ['A2', 'E3', 'G3', 'C4'], ['B2', 'D#3', 'A3', 'F#4']]
    mel = [(0.5, 'B4', 1.2), (2, 'E5', .9), (3, 'D5', .5), (3.5, 'B4', .9), (4.5, 'C5', .5), (5, 'A4', 1.0), (6, 'F#4', .5), (6.5, 'A4', .5), (7, 'B4', 1.4)]
    p1 = pad([nf('E3'), nf('B3')], dur + 0.6, 0.5, 900, 0.8, 0.8)
    s.buf[:, :len(p1)] += np.stack([p1, p1])[:, :s.buf.shape[1]] * 0.18
    for b in s.loops(8):
        for i, ch in enumerate(prog):
            s.at(b + i * 2, C(('sc', i), lambda: chord(ch, 2 * s.spb + 0.4, 0.7)), 0.5)
            s.at(b + i * 2, C(('sb', i), lambda: ubass(nf(ch[0]) / 2, 1.2, 0.7)), 0.45)
        for bt, nm, ln in mel: s.at(b + bt, C(('sm', nm), lambda: ep(nf(nm), ln * s.spb + 0.4, 0.9)), 0.42, -0.1)
    return reverb(s.out().mean(axis=0), 2.0, 0.26) * 1.8


# ---------------- tension: the Mayor's letter and the rule (D minor proclamation march, 116 bpm) ----------------
def tension(dur):
    s = Seq(116, dur)
    s.at(0, C('tf1', lambda: sum(brass(nf(n), 0.5, 1.0, 1.2) for n in ['D3', 'A3', 'D4', 'F4']) / 3), 0.7)
    s.at(0.75, C('tf2', lambda: sum(brass(nf(n), 0.18, 1.0, 1.2) for n in ['D3', 'A3', 'D4', 'F4']) / 3), 0.55)
    s.at(1, C('tf3', lambda: sum(brass(nf(n), 0.9, 1.0, 1.3) for n in ['A2', 'E3', 'A3', 'C#4']) / 3), 0.7)
    s.at(0, C('tcr', lambda: crash(0.5, 2.0)), 0.18)
    prog = [('D2', ['D3', 'F3', 'A3']), ('Bb1', ['D3', 'F3', 'Bb3']), ('G1', ['D3', 'G3', 'Bb3']), ('A1', ['C#3', 'E3', 'A3'])]
    for b in s.loops(16):
        for i, (root, ch) in enumerate(prog):
            bb = b + i * 4
            if b + i > 0: s.at(bb, C(('tst', i), lambda: sum(brass(nf(n), 1.5, 1.0, 0.8) for n in ch) / 3), 0.3)
            s.at(bb, C(('tti', root), lambda: timpani(nf(root) * 2, 1.0, 1.0)), 0.42)
            s.at(bb + 2, C(('tti', root), lambda: timpani(nf(root) * 2, 1.0, 1.0)), 0.28)
            for st, v in ((0, 1.0), (0.75, 0.5), (1, 0.7), (2, 0.9), (2.5, 0.5), (2.75, 0.6), (3, 0.8), (3.5, 0.6)):
                s.at(bb + st, C(('tsn', v), lambda: snare(v, 220, 0.16)), 0.2, 0.15)
            for q in range(4): s.at(bb + q, C('tk', lambda: kick(0.6, 120, 45, 0.3, 0.3)), 0.3 if q % 2 == 0 else 0.1)
            for q in range(8):
                nm = ch[q % 3].replace('3', '5')
                s.at(bb + q * 0.5, C(('tos', nm), lambda: pluck(nf(nm), 0.16, 0.9, 0.985, 0.55, 3) * 0.9), 0.2, 0.2)
    return reverb(s.out().mean(axis=0), 1.2, 0.2) * 1.25


# ---------------- sneaky: practising behind a locked door (E minor pizzicato, locked to the knocks) ----------------
KNOCK_AT = 0.48    # the knocks start 0.48 s into this section (practice@2); the eighth-note grid lines up with them


def sneaky(dur):
    step = 60 / 152.0
    s = Seq(76, dur, shift=KNOCK_AT - 2 * step)   # eighths at 152 per minute (two per beat)
    line = ['E2', None, 'G2', None, 'A2', None, 'A#2', None, 'B2', None, None, 'A#2', 'B2', None, 'E2', None]
    hi = [(1, 'B4'), (3, 'C5'), (5, 'B4'), (7, 'A#4'), (9, 'B4'), (13, 'D5'), (15, 'E5')]
    for b in s.loops(8):
        for q, nm in enumerate(line):
            if nm: s.at(b + q * 0.5, C(('nb', nm), lambda: lp(brass(nf(nm), 0.12, 1.0, 0.4), 1200) * 1.6), 0.45)
        for q, nm in hi: s.at(b + q * 0.5, C(('np', nm), lambda: pluck(nf(nm), 0.18, 0.9, 0.985, 0.6, 5) * 0.9), 0.3, 0.25)
        for q in range(16): s.at(b + q * 0.5, C('nh', lambda: hat(0.35)), 0.1 if q % 2 else 0.05, -0.3)
    return reverb(s.out().mean(axis=0), 0.9, 0.14) * 1.4


# ---------------- stage: Friday, the whole town (Bb showbiz fanfare, 128 bpm) ----------------
def stage(dur):
    s = Seq(128, dur)
    hits = [(0, ['Bb2', 'F3', 'Bb3', 'D4'], 0.35), (0.75, ['Bb2', 'F3', 'Bb3', 'D4'], 0.2), (1, ['C3', 'G3', 'C4', 'E4'], 0.35),
            (1.75, ['D3', 'A3', 'D4', 'F#4'], 0.2), (2, ['Eb3', 'Bb3', 'Eb4', 'G4'], 0.9), (3, ['F3', 'C4', 'F4', 'A4'], 1.6)]
    for bt, ch, ln in hits:
        s.at(bt, C(('gh', bt), lambda: sum(brass(nf(n), ln, 1.0, 1.4) for n in ch) / 3), 0.6)
        s.at(bt, C(('gt', bt), lambda: timpani(nf(ch[0]), 1.0, 0.8)), 0.35)
    s.at(0, C('gcr', lambda: crash(0.8, 2.4)), 0.25)
    for q in range(5):
        s.at(q, C('gk', lambda: kick(0.8, 130, 46, 0.3, 0.35)), 0.38)
        s.at(q + 0.5, C('gcl', lambda: clap(0.7)), 0.16)
        s.at(q + 0.5, C('gsh', lambda: shaker(0.7)), 0.12, -0.3)
    return reverb(s.out().mean(axis=0), 1.3, 0.2) * 1.2


# ---------------- reveal: the line-up (a quiet pulse on a C-G fifth: it sits under the E, F and G reveals) ----------------
def reveal(dur):
    s = Seq(100, dur)
    p1 = pad([nf('C2'), nf('G2'), nf('C3'), nf('G3')], dur + 0.6, 0.7, 700, 0.6, 0.6)
    s.buf[:, :len(p1)] += np.stack([p1, p1])[:, :s.buf.shape[1]] * 0.3
    for q in range(int(dur / s.spb) + 1):
        s.at(q, C('rk1', lambda: kick(0.5, 80, 40, 0.4, 0.05)), 0.32)
        s.at(q + 0.3, C('rk2', lambda: kick(0.35, 80, 40, 0.35, 0.05)), 0.18)
        s.at(q + 0.5, C('rsh', lambda: shaker(0.4)), 0.07, 0.3)
    return reverb(s.out().mean(axis=0), 1.6, 0.22) * 1.6


# ---------------- band: in sync for a moment (F major oompah, 120 bpm) ----------------
def tuba_n(f, dur, vel=1.0):
    return lp(brass(f, dur, vel, 0.5), 1400) * 1.7


def trp(f, dur, vel=1.0, cents=0.0):
    return brass(f * 2 ** (cents / 1200), dur, vel, 1.3)


def band(dur):
    s = Seq(120, dur)
    for q, (bn, tn) in enumerate([('F1', 'F2'), ('C2', 'C3'), ('F1', 'F2'), ('A1', 'A2'), ('Bb1', 'Bb2')]):
        s.at(q, C(('bb', bn), lambda: ubass(nf(bn), 0.45, 1.0)), 0.55)
        s.at(q, C(('bt', tn), lambda: tuba_n(nf(tn), 0.22)), 0.5)
        s.at(q + 0.5, C(('bo', q % 2), lambda: oompah([nf('A3'), nf('C4'), nf('F4')], 0.14)), 0.35, 0.2)
        s.at(q, C('bk', lambda: kick(0.7, 120, 46, 0.3, 0.3)), 0.32)
        if q % 2: s.at(q, C('bs', lambda: snare(0.7)), 0.22)
    for bt, nm, ln in [(0, 'C5', .4), (0.5, 'F5', .4), (1, 'A5', .9), (2, 'G5', .4), (2.5, 'F5', .4)]:
        s.at(bt, C(('bm', nm, ln), lambda: trp(nf(nm), ln * s.spb)), 0.4, -0.15)
    return reverb(s.out().mean(axis=0), 1.0, 0.16) * 1.3


# ---------------- chaos: the band loses the beat (every player on a different tempo, out of tune) ----------------
def chaos(dur):
    out = np.zeros((2, int(dur * SR) + SR))
    R = np.random.default_rng(5)
    t = 0.0; k = 0
    while t < dur:      # the bass rushes
        place(out, pan(ubass(nf(['F1', 'C2', 'A1', 'E1'][k % 4]), 0.35, 1.0), -0.2), t, 0.55); t += 0.31 - 0.03 * k; k += 1
    t = 0.05; k = 0
    while t < dur:      # the tuba drags, and slides flat
        f = nf(['F2', 'C3', 'Bb2', 'F2'][k % 4]) * 2 ** (-0.6 * k / 12)
        place(out, pan(tuba_n(f, 0.3), 0.1), t, 0.55); t += 0.62 + 0.05 * k; k += 1
    t = 0.12; k = 0
    while t < dur:      # the trumpet cracks
        f = nf(['A5', 'G#5', 'C6', 'F5', 'B5'][k % 5]); place(out, pan(trp(f, 0.18, 1.0, R.uniform(-60, 60)), 0.25), t, 0.42); t += R.uniform(0.16, 0.34); k += 1
    t = 0.0; k = 0
    while t < dur:      # the drummer gives up on a steady beat
        place(out, kick(0.7, 120, 46, 0.3, 0.3), t, 0.3); place(out, snare(0.6), t + R.uniform(0.12, 0.3), 0.2); t += R.uniform(0.28, 0.5); k += 1
    place(out, crash(0.6, 1.6), 0.55, 0.16)
    return reverb(out[:, :int(dur * SR)].mean(axis=0), 1.1, 0.2) * 1.25


# ---------------- groove: the triangle saves the show (F major, 120 bpm, a ding on every beat from beat 0) ----------------
def groove(dur):
    s = Seq(120, dur)
    walk = ['F2', 'A2', 'C3', 'D3', 'Bb1', 'D2', 'F2', 'G2', 'C2', 'E2', 'G2', 'Bb2', 'F2', 'C2', 'A1', 'C2']
    tub = ['F2', 'C3', 'F2', 'C3', 'Bb1', 'F2', 'Bb1', 'F2', 'C2', 'G2', 'C2', 'G2', 'F2', 'C3', 'F2', 'A2']
    chs = [['A3', 'C4', 'F4'], ['Bb3', 'D4', 'F4'], ['Bb3', 'C4', 'E4'], ['A3', 'C4', 'F4']]
    mel = [(0, 'C5', .5), (0.5, 'F5', .5), (1, 'A5', .5), (1.5, 'C6', .5), (2, 'A5', .4), (2.5, 'F5', .4), (3, 'G5', .9),
           (4, 'D5', .5), (4.5, 'F5', .5), (5, 'Bb5', .5), (5.5, 'D6', .5), (6, 'C6', .9), (7, 'A5', .9)]
    for b in s.loops(16):
        for q in range(16):
            s.at(b + q, C(('gb', walk[q]), lambda: ubass(nf(walk[q]), 0.45, 1.0)), 0.5)
            s.at(b + q, C(('gtu', tub[q]), lambda: tuba_n(nf(tub[q]), 0.2)), 0.4 if q % 2 == 0 else 0.3)
            s.at(b + q + 0.5, C(('gc', q // 4), lambda: oompah([nf(n) for n in chs[q // 4]], 0.13)), 0.32, 0.2)
            s.at(b + q, C('gk', lambda: kick(0.8, 125, 46, 0.3, 0.35)), 0.36)
            if q % 2: s.at(b + q, C('gs', lambda: snare(0.8)), 0.24, 0.1)
            s.at(b + q + 0.5, C('gh', lambda: hat(0.6)), 0.12, -0.3)
            s.at(b + q, C(('gtr', q % 2), lambda: tri(1.0 if q % 2 == 0 else 0.75)), 0.7, 0.3)
        for bt, nm, ln in mel: s.at(b + bt, C(('gm', nm, ln), lambda: trp(nf(nm), ln * s.spb)), 0.36, -0.15)
    return reverb(s.out().mean(axis=0), 1.0, 0.16) * 1.25


# ---------------- sweet: 'it's the rhythm, Larry' (F major, slow and warm; the last chord lands with the final ding) ----------------
FINAL_AT = 4.59    # seconds into this section: the final triangle ding (rhythm@9 + 0.55)


def sweet(dur):
    s = Seq(60 * 6 / FINAL_AT, dur)   # the final chord falls on beat 6
    prog = [(0, ['F3', 'A3', 'C4', 'E4'], 2), (2, ['D3', 'F3', 'A3', 'C4'], 1), (3, ['G3', 'Bb3', 'D4', 'F4'], 1),
            (4, ['G3', 'C4', 'F4', 'Bb4'], 1), (5, ['G3', 'Bb3', 'E4', 'C5'], 1), (6, ['F3', 'A3', 'C4', 'E4', 'G4'], 6)]
    bassn = [(0, 'F2'), (2, 'D2'), (3, 'G2'), (4, 'C2'), (5, 'C2'), (6, 'F1')]
    for bt, ch, ln in prog: s.at(bt, C(('wc', bt), lambda: chord(ch, ln * s.spb + 0.6 if bt < 6 else 4.0, 0.75)), 0.5 if bt < 6 else 0.6)
    for bt, nm in bassn: s.at(bt, C(('wb', nm), lambda: ubass(nf(nm), 1.6 if bt == 6 else 0.9, 0.8)), 0.45)
    for bt, nm, ln in [(0.5, 'A4', 1.0), (1.5, 'C5', .5), (2, 'D5', .9), (3, 'F5', .9), (4, 'E5', .5), (4.5, 'D5', .5), (5, 'C5', .9)]:
        s.at(bt, C(('wf', nm), lambda: flute(nf(nm), ln * s.spb + 0.1, 0.9)), 0.42, -0.1)
    for q in range(6):
        s.at(q, C('wbr', lambda: brush(0.5)), 0.12 if q % 2 else 0.06, 0.1)
        s.at(q + 0.5, C('wsh', lambda: shaker(0.35)), 0.06, -0.3)
    s.at(6, C('wbell', lambda: bell(nf('G5'), 3.0, 0.5, 0.6)), 0.12, 0.2)
    return reverb(s.out().mean(axis=0), 2.0, 0.24) * 1.5


SECTIONS = {'lounge': lounge, 'sad': sad, 'tension': tension, 'sneaky': sneaky, 'stage': stage, 'reveal': reveal,
            'band': band, 'chaos': chaos, 'groove': groove, 'sweet': sweet}
