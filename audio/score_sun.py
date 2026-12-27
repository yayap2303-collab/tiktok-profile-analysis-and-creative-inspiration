"""Music for 'In this town, the sun takes one day off every year' (Sunnyside). All melodies original.
A sunny steel-drum beach theme (F major, island bass), an airy sky pad (D major) for floating up, a bouncy happy-thoughts
build that hits on 'no school tomorrow', a low gloomy drop for the math test, a heartbeat strain under the trying,
warm strings for Mom, a huge brass 'glory' chord when Huss glows (Bb -> D lift), a slow steel-drum sunset reprise,
a tiny 'full time' fanfare and a music-box outro that brightens when the comment comes in.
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


def uke(ch, dur=0.3, vel=1.0):
    """a quick ukulele-ish strum: plucks rolled 18 ms apart"""
    out = np.zeros(int((dur + 0.2) * SR))
    for i, n in enumerate(ch):
        y = pluck(nf(n), dur + 0.1, vel * (0.8 + 0.1 * i), damp=0.994, bright=0.6, seed=int(nf(n)) + i)
        i0 = int(i * 0.018 * SR); m = min(len(y), len(out) - i0); out[i0:i0 + m] += y[:m]
    return out / len(ch) * 1.6


# ---------------- beach: Sunnyside (F major steel drum, 112 bpm, island bass) ----------------
BPROG = [('F2', ['A4', 'C5', 'F5']), ('Bb1', ['Bb4', 'D5', 'F5']), ('C2', ['G4', 'C5', 'E5']), ('F2', ['A4', 'C5', 'F5'])]
BMEL = [(0, 'A5', .5), (.5, 'C6', .5), (1, 'A5', .5), (1.5, 'F5', .5), (2, 'G5', 1), (3, 'A5', .5), (3.5, 'G5', .5),
        (4, 'F5', .5), (4.5, 'D5', .5), (5, 'F5', 1), (6, 'Bb5', .5), (6.5, 'A5', .5), (7, 'G5', 1),
        (8, 'C6', .5), (8.5, 'A5', .5), (9, 'G5', .5), (9.5, 'E5', .5), (10, 'G5', 1), (11, 'C6', 1),
        (12, 'A5', .5), (12.5, 'G5', .5), (13, 'F5', 1.5)]


def _island(s, bars=4, soft=1.0, drums=True):
    for b in s.loops(16):
        for i, (root, ch) in enumerate(BPROG):
            bb = b + i * 4
            for q in (0, 1.5, 2, 3.5):      # island bass: 1, and-of-2, 3, and-of-4
                nm = up8(root) if q == 1.5 else root
                s.at(bb + q, C(('bb', nm), lambda: bassp(nf(nm), 0.35, 0.9)), 0.5 * soft)
            for q in (0.5, 1.5, 2.5, 3.5):
                s.at(bb + q, C(('bu', i), lambda: uke(ch, 0.28, 0.9)), 0.36 * soft, 0.25)
            if drums:
                for q in range(8): s.at(bb + q * 0.5, C('bsh', lambda: shaker(0.5)), (0.08 if q % 2 else 0.05) * soft, -0.3)
                for q in (1, 3): s.at(bb + q, C('bcg', lambda: tom(330, 0.6, 0.14)), 0.12 * soft, 0.4)
                s.at(bb + 2.5, C('bcg2', lambda: tom(250, 0.6, 0.16)), 0.1 * soft, 0.4)
                for q in (0, 2): s.at(bb + q, C('bk', lambda: kick(0.5, 110, 48, 0.28, 0.15)), 0.22 * soft)
        for bt, nm, ln in BMEL:
            s.at(b + bt, C(('bm', nm, ln), lambda: steeldrum(nf(nm), max(0.35, ln * s.spb + 0.15), 1.0)), 0.5 * soft, -0.1)


def beach(dur):
    s = Seq(112, dur)
    _island(s)
    return norm(reverb(s.out().mean(axis=0), 1.0, 0.16), 0.085)


# ---------------- sky: floating up (D major, airy, 76 bpm) ----------------
def sky(dur):
    s = Seq(76, dur)
    prog = [(0, ['D3', 'F#3', 'A3', 'E4']), (2, ['B2', 'D3', 'F#3', 'A3']), (4, ['G2', 'B2', 'D3', 'F#3']), (6, ['A2', 'C#3', 'E3', 'G3'])]
    for i, (bt, ch) in enumerate(prog):
        ln = 2 * s.spb + 0.7
        s.at(bt, C(('kp', i), lambda: pad([nf(n) for n in ch], ln, 0.55, 2400, 0.5, 0.6)), 0.5)
        for j in range(4):
            nm = ch[j % 4]; f = nf(nm) * 4
            s.at(bt + j * 0.5, C(('ka', nm), lambda: bell(f, 1.0, 0.6, 0.6)), 0.18, (j % 3 - 1) * 0.4)
    for bt, nm, ln in [(0, 'A5', 1), (1, 'F#5', .5), (1.5, 'E5', .5), (2, 'D5', 1.5), (4, 'B4', 1), (5, 'D5', 1), (6, 'E5', 2)]:
        s.at(bt, C(('kf', nm), lambda: flute(nf(nm), ln * s.spb + 0.1, 0.9)), 0.36, -0.1)
    s.at(0, C('kc', lambda: chime(nf('D6'), 3.0, 0.6)), 0.1, 0.3)
    return norm(reverb(s.out().mean(axis=0), 2.4, 0.3), 0.075)


# ---------------- happy: pizza, puppies, NO SCHOOL (C major, 128 bpm; beat 4 = 'tomorrow!') ----------------
HAPPY_HIT = 1.76      # 'no school TOMORROW' lands 1.76 s after the section starts


def happy(dur):
    s = Seq(128, dur, shift=HAPPY_HIT - 4 * 60 / 128)
    prog = [('C2', ['C4', 'E4', 'G4']), ('A1', ['C4', 'E4', 'A4']), ('F2', ['C4', 'F4', 'A4']), ('G2', ['B3', 'D4', 'G4'])]
    nb = int((dur - s.shift) / s.spb) + 2
    for q in range(nb):
        root, ch = prog[(q // 2) % 4]
        big = q >= 4
        s.at(q, C(('hb', root), lambda: bassp(nf(root), 0.3, 0.9)), 0.5)
        s.at(q + 0.5, C(('hm', root), lambda: sum(marimba(nf(n) * 2, 0.25, 0.8) for n in ch) / 2.2), 0.42, 0.2)
        if big:
            s.at(q, C('hk', lambda: kick(0.9, 130, 46, 0.3, 0.3)), 0.36)
            s.at(q + 0.5, C('hh', lambda: hat(0.8)), 0.1, -0.3)
            if q % 2 == 1: s.at(q, C('hcl', lambda: clap(0.9)), 0.2, 0.1)
        elif q % 2 == 1: s.at(q, C('hcl', lambda: clap(0.6)), 0.12, 0.1)
    s.at(3.5, C('hfill', lambda: sum(tom(160 + 30 * j, 0.8, 0.2) for j in range(1))), 0.2)
    s.at(4, C('hcr', lambda: crash(0.9, 2.2)), 0.26)
    s.at(4, C('hst', lambda: sum(brass(nf(n), 0.5, 1.0, 1.4) for n in ['C4', 'E4', 'G4', 'C5']) / 2.4), 0.5)
    for bt, nm, ln in [(4.5, 'E5', .5), (5, 'G5', .5), (5.5, 'C6', 1), (7, 'A5', .5), (7.5, 'G5', .5), (8, 'E5', .5), (8.5, 'G5', 1.5)]:
        s.at(bt, C(('hw', nm, ln), lambda: whistle(nf(nm), ln * s.spb, 1.0)), 0.42, -0.1)
    for j, nm in enumerate(['C5', 'E5', 'G5', 'C6']):   # pizza/puppies sparkle ups
        s.at(j * 0.25, C(('hs', nm), lambda: bell(nf(nm), 0.6, 0.6)), 0.14, 0.3)
    return norm(reverb(s.out().mean(axis=0), 1.1, 0.16), 0.1)


# ---------------- gloom: the math test (C minor, low and slow) ----------------
def gloom(dur):
    s = Seq(80, dur)
    d = pad([nf('C2'), nf('G2'), nf('C3')], dur + 0.6, 0.6, 500, 0.4, 0.4)
    s.buf[:, :len(d)] += np.stack([d, d])[:, :s.buf.shape[1]] * 0.4
    for i, nm in enumerate(['C3', 'Bb2', 'Ab2', 'G2']):
        s.at(i * 1.0, C(('gb', nm), lambda: lp(brass(nf(nm), 0.7, 1.0, 0.45), 1100) * 1.5), 0.5)
        s.at(i * 1.0, C(('gt', nm), lambda: timpani(nf(nm) / 2, 0.9, 0.8)), 0.3)
    for i, nm in enumerate(['G4', 'Eb4', 'D4', 'B3']):
        s.at(i * 1.0 + 0.5, C(('gp', nm), lambda: pluck(nf(nm), 0.6, 0.7, 0.995, 0.3, 5)), 0.22, 0.2)
    return norm(reverb(s.out().mean(axis=0), 1.6, 0.24), 0.08)


# ---------------- strain: heartbeat + rising tremolo ----------------
def strain(dur):
    s = Seq(60, dur)
    for t0 in np.arange(0, dur, 0.62):
        s.sec(t0, C('sk1', lambda: kick(0.9, 90, 40, 0.3, 0.1)), 0.42)
        s.sec(t0 + 0.2, C('sk2', lambda: kick(0.6, 80, 38, 0.25, 0.05)), 0.3)
    t = T(dur + 0.3); f = nf('A4') * 2 ** (t / max(dur, 0.5) * 0.5)
    tr_ = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * np.minimum(1, t / 0.4)
    tr_ += np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t + 1)) * np.minimum(1, t / 0.4)
    s.buf[:, :len(tr_)] += np.stack([tr_, tr_])[:, :s.buf.shape[1]] * 0.08
    return norm(reverb(s.out().mean(axis=0), 1.2, 0.2), 0.085)


# ---------------- warm: 'That's my boy!' (Bb major strings, harp up into the glory) ----------------
def warm(dur):
    s = Seq(72, dur)
    half = dur / 2
    p1 = pad([nf('Bb2'), nf('F3'), nf('D4'), nf('Bb4')], half + 0.5, 0.6, 1800, 0.5, 0.5)
    p2 = pad([nf('Eb3'), nf('G3'), nf('Bb3'), nf('Eb4')], dur - half + 0.4, 0.65, 2200, 0.3, 0.3)
    s.sec(0, np.stack([p1, p1]), 0.5); s.sec(half, np.stack([p2, p2]), 0.55)
    s.sec(0, C('wc', lambda: chime(nf('Bb5'), 2.5, 0.5)), 0.08, 0.3)
    arp = ['Bb3', 'D4', 'F4', 'Bb4', 'D5', 'F5', 'Bb5', 'D6']
    for j, nm in enumerate(arp):      # harp climbing into the hit
        s.sec(dur - 1.05 + j * 0.13, C(('wa', nm), lambda: pluck(nf(nm), 0.9, 0.8, 0.998, 0.7, 4)), 0.28, (j / 7 - 0.5) * 0.8)
    for bt, nm, ln in [(0.2, 'F5', 1.0), (1.2, 'D5', 0.6), (1.8, 'Eb5', 1.2)]:
        s.sec(bt, C(('wf', nm), lambda: flute(nf(nm), ln, 0.8)), 0.3, -0.1)
    return norm(reverb(s.out().mean(axis=0), 2.0, 0.28), 0.085)


# ---------------- glory: he glows so bright (D major brass + crash + choir pad) ----------------
def glory(dur):
    s = Seq(100, dur)
    s.sec(0, C('gcr', lambda: crash(1.0, 2.6)), 0.4)
    s.sec(0, C('gti', lambda: timpani(nf('D2'), 1.2, 1.4)), 0.5)
    s.sec(0, C('gch', lambda: sum(brass(nf(n), 2.2, 1.0, 1.5) for n in ['D3', 'A3', 'D4', 'F#4', 'A4']) / 2.8), 0.62)
    ch = pad([nf('D4'), nf('F#4'), nf('A4'), nf('D5')], dur + 0.4, 0.7, 5000, 0.08, 0.6)
    s.sec(0, np.stack([ch, ch]), 0.3)
    for j, nm in enumerate(['D6', 'F#6', 'A6', 'D7']):
        s.sec(0.05 + j * 0.06, C(('gb', nm), lambda: bell(nf(nm), 1.4, 0.7, 1.3)), 0.16, (j - 1.5) * 0.3)
    return norm(reverb(s.out().mean(axis=0), 2.2, 0.3), 0.12)


# ---------------- sunset: the beach theme, slow and golden (92 bpm) ----------------
def sunset(dur):
    s = Seq(92, dur)
    _island(s, soft=0.75, drums=False)
    p = pad([nf('F3'), nf('A3'), nf('C4')], dur + 0.6, 0.5, 1400, 0.8, 0.6)
    s.buf[:, :len(p)] += np.stack([p, p])[:, :s.buf.shape[1]] * 0.14
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.26), 0.075)


# ---------------- anthem: 'Full time.' (ta-ta-ta TAAA on 0.88 s) ----------------
FULL_AT = 0.88


def anthem(dur):
    s = Seq(120, dur)
    for j, nm in enumerate(['C4', 'E4', 'G4']):
        s.sec(FULL_AT - 0.45 + j * 0.15, C(('ap', nm), lambda: brass(nf(nm), 0.14, 1.0, 1.3)), 0.42)
    s.sec(FULL_AT, C('ach', lambda: sum(brass(nf(n), 1.4, 1.0, 1.5) for n in ['C3', 'G3', 'C4', 'E4', 'G4', 'C5']) / 3.0), 0.62)
    s.sec(FULL_AT, C('acr', lambda: crash(0.9, 2.2)), 0.3)
    s.sec(FULL_AT, C('ati', lambda: timpani(nf('C2'), 1.0, 1.2)), 0.42)
    for t0 in (0.0, 0.22): s.sec(t0, C('asn', lambda: snare(0.7, 200, 0.12)), 0.18)
    return norm(reverb(s.out().mean(axis=0), 1.4, 0.22), 0.11)


# ---------------- outro: cloudy tomorrow (music box, brightens at the comment) ----------------
OUTRO_GLOW = 2.6      # Huss lights up 2.6 s into the outro


def outro(dur):
    s = Seq(84, dur)
    p = pad([nf('F3'), nf('A3'), nf('D4')], OUTRO_GLOW + 0.5, 0.45, 900, 0.6, 0.5)
    s.sec(0, np.stack([p, p]), 0.3)
    for bt, nm, ln in [(0, 'A5', 1), (1, 'C6', .5), (1.5, 'A5', .5), (2, 'G5', 1.5)]:
        s.at(bt, C(('om', nm), lambda: bell(nf(nm), 1.4, 0.8, 0.55)), 0.4, -0.15)
    p2 = pad([nf('F3'), nf('C4'), nf('F4'), nf('A4')], dur - OUTRO_GLOW + 0.5, 0.6, 2600, 0.2, 0.8)
    s.sec(OUTRO_GLOW, np.stack([p2, p2]), 0.42)
    s.sec(OUTRO_GLOW, C('oc', lambda: chime(nf('F5'), 2.0, 0.6)), 0.16, 0.2)
    for j, nm in enumerate(['F5', 'A5', 'C6', 'F6']):
        s.sec(OUTRO_GLOW + 0.05 + j * 0.09, C(('os', nm), lambda: bell(nf(nm), 1.0, 0.7)), 0.22, (j - 1.5) * 0.3)
    for bt, nm in [(0.6, 'A5'), (0.9, 'C6'), (1.2, 'F6')]:
        s.sec(OUTRO_GLOW + bt, C(('ot', nm), lambda: steeldrum(nf(nm), 0.5, 0.9)), 0.3, 0.1)
    return norm(reverb(s.out().mean(axis=0), 1.8, 0.26), 0.07)


SECTIONS = {'beach': beach, 'sky': sky, 'happy': happy, 'gloom': gloom, 'strain': strain, 'warm': warm, 'glory': glory,
            'sunset': sunset, 'anthem': anthem, 'outro': outro}
