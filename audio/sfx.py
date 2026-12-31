"""Synthesized sound effects (stereo float arrays at 44.1 kHz). Crowd layers use stock Kokoro voices."""
import os, numpy as np, librosa, soundfile as sf
from synth import *

CACHE = os.path.join(os.path.dirname(__file__), '..', 'build', 'sfx_cache')
CROWD_VOICES = ['af_bella', 'am_adam', 'af_nicole', 'am_eric', 'bf_emma', 'bm_lewis', 'af_sarah', 'am_liam', 'bf_lily', 'am_michael', 'af_aoede', 'bm_daniel']


def _voice(text, name, speed=1.0, rate=1.0):
    os.makedirs(CACHE, exist_ok=True)
    fn = os.path.join(CACHE, f'{name}_{text.replace(" ", "_").replace("!", "").replace("?", "")}_{speed}_{rate}.wav')
    if not os.path.exists(fn):
        from kokoro_util import say, speaker_map
        sid = speaker_map().split(',').index(name)
        y, sr = say(text, sid, speed)
        y = librosa.resample(y, orig_sr=sr, target_sr=int(SR / rate), res_type='soxr_hq')  # played at SR -> pitch * rate
        yt, _ = librosa.effects.trim(y, top_db=35)
        sf.write(fn, yt.astype(np.float32), SR)
    y, _ = sf.read(fn, dtype='float32'); return y


def crowd(words, dur, n=10, seed=1, spread=0.25, rates=(0.92, 1.18), level=0.8, bed='applause'):
    r = np.random.default_rng(seed); out = np.zeros((2, int(dur * SR)))
    for i in range(n):
        v = CROWD_VOICES[i % len(CROWD_VOICES)]; w = words[r.integers(len(words))]
        y = _voice(w, v, speed=round(float(r.uniform(0.9, 1.1)), 2), rate=round(float(r.uniform(*rates)), 2))
        y = y / (np.max(np.abs(y)) + 1e-9) * r.uniform(0.5, 1.0)
        place(out, pan(y, r.uniform(-0.8, 0.8)), r.uniform(0, spread))
    if bed == 'applause':  # dense random claps
        nz = bp(noise(dur, seed=seed), 1200, 7000); claps = np.zeros(int(dur * SR))
        for t0 in np.sort(r.uniform(0, dur * 0.8, int(dur * 60))):
            i = int(t0 * SR); k = min(len(claps) - i, int(0.03 * SR)); claps[i:i + k] += expdec(k, 0.006) * r.uniform(0.3, 1)
        b = nz * claps * env(len(claps), 0.08, 0.2, 0.7, dur * 0.5) * 0.35
        out += np.stack([b, np.roll(b, 400)])
    elif bed == 'murmur':
        b = bp(noise(dur, 'pink', seed=seed), 300, 2500) * env(int(dur * SR), 0.1, 0.2, 0.6, 0.4) * 0.15
        out += np.stack([b, np.roll(b, 900)])
    return reverb(out, 1.0, 0.22) * level


def sparkle(dur=1.0):
    out = np.zeros((2, int(dur * SR))); notes = ['C6', 'D6', 'F6', 'G6', 'A6', 'C7', 'D7', 'F7', 'A7']
    for i, nm in enumerate(notes):
        place(out, pan(bell(nf(nm), 0.7, 0.55 - i * 0.03, 1.2), -0.6 + i * 0.15), i * 0.035)
    sh = hp(noise(dur), 6000) * env(int(dur * SR), 0.05, 0.2, 0.4, 0.5) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * T(dur))) * 0.12
    out += np.stack([sh, np.roll(sh, 300)])
    return reverb(out.mean(axis=0), 1.6, 0.35) * 0.9


def boom(dur=1.6, f0=95, f1=30, vel=1.0, rumble=0.35):
    t = T(dur); n = len(t); fr = f1 + (f0 - f1) * np.exp(-t / 0.09)
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * expdec(n, dur * 0.36)
    y = sat(y * 1.6, 1.3) + lp(noise(dur, 'brown'), 160) * expdec(n, 0.3) * rumble
    y[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    return np.stack([y, y]) * vel


def whoosh(dur=0.45, f0=350, f1=3200, vel=1.0, peak=0.62):
    n = int(dur * SR); x = noise(dur, 'pink')
    k = np.linspace(0, 1, n); fc = np.where(k < peak, f0 * (f1 / f0) ** (k / peak), f1 * (f0 * 1.6 / f1) ** ((k - peak) / (1 - peak)))
    y = np.zeros(n); y_lo = bp(x, 300, 900); y_mid = bp(x, 900, 2500); y_hi = bp(x, 2500, 7000)
    w_lo = np.clip(1 - (np.log(fc) - np.log(600)) / 1.2, 0, 1); w_hi = np.clip((np.log(fc) - np.log(1500)) / 1.0, 0, 1); w_mid = 1 - np.abs(w_lo - w_hi) * 0.5
    y = y_lo * w_lo + y_mid * w_mid + y_hi * w_hi
    e = np.sin(np.pi * np.clip(k / peak, 0, 1) / 2) ** 2 * np.where(k > peak, np.exp(-(k - peak) * 7), 1)
    y = y * e * 1.4
    pn = np.clip(k * 2 - 1, -1, 1)  # pan sweep L->R
    return np.stack([y * np.cos((pn + 1) * np.pi / 4), y * np.sin((pn + 1) * np.pi / 4)]) * vel


def drip(vel=1.0):
    out = np.zeros(int(0.35 * SR))
    for o, f0, f1, a in [(0, 600, 1700, 1.0), (0.13, 900, 2200, 0.45)]:
        t = T(0.12); fr = f0 + (f1 - f0) * (1 - np.exp(-t / 0.02))
        y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * expdec(len(t), 0.035) * a
        i = int(o * SR); out[i:i + len(y)] += y
    return np.stack([out, out]) * vel * 0.6


def chime_bong(vel=1.0, f=196.0):
    y = chime(f, 4.0, 1.0); y[:int(3.0 * SR)] += chime(f * 2, 3.0, 0.25)
    return reverb(y, 2.4, 0.35) * vel


def wind(dur=2.6, vel=1.0, seed=4):
    x = noise(dur, 'pink', seed=seed); n = len(x); t = T(dur)
    sw = 0.5 + 0.5 * np.sin(2 * np.pi * 0.45 * t + 1.0)
    y = bp(x, 250, 900) * (0.4 + 0.6 * sw) + bp(x, 900, 2400) * 0.35 * (1 - sw)
    howl = np.sin(2 * np.pi * np.cumsum(520 + 160 * np.sin(2 * np.pi * 0.35 * t)) / SR) * 0.06 * sw
    y = (y + howl) * env(n, 0.5, 0.3, 0.8, 0.8)
    return np.stack([y, np.roll(y, 1300)]) * vel * 0.8


def splat(vel=1.0):
    n = int(0.3 * SR)
    th = lp(noise(0.3), 350) * expdec(n, 0.04) * 1.2
    cr = bp(noise(0.3), 1500, 7000) * expdec(n, 0.06) * 0.7
    k = kick(0.5, 110, 50, 0.3, 0.1)[:n]
    y = th + cr + np.pad(k, (0, max(0, n - len(k))))[:n]
    return np.stack([y, y]) * vel


def scratch(vel=1.0, dur=0.45):
    t = T(dur); n = len(t)
    spd = np.interp(t, [0, 0.07, 0.16, 0.24, 0.33, dur], [1.0, -1.6, 2.2, -1.2, 0.3, 0])
    ph = np.cumsum(spd) / SR
    src = sum(np.sin(2 * np.pi * f * ph * 6) for f in (110, 165, 220, 330)) / 4
    y = sat(src * 2, 2) * np.minimum(1, np.abs(spd)) + bp(noise(dur), 1500, 6000) * np.abs(spd) * 0.12
    y = lp(y, 5000) * env(n, 0.004, 0.05, 0.9, 0.06)
    return np.stack([y, y]) * vel * 0.7


def sizzle(dur=1.8, vel=1.0, seed=9):
    r = np.random.default_rng(seed); n = int(dur * SR)
    y = hp(noise(dur, seed=seed), 3500) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * T(dur)))
    pops = np.zeros(n)
    for t0 in r.uniform(0, dur, int(dur * 70)):
        i = int(t0 * SR); k = min(n - i, 90); pops[i:i + k] += r.uniform(-1, 1) * expdec(k, 0.0006) * r.uniform(0.3, 1)
    y = (y + hp(pops, 1500)) * env(n, 0.25, 0.2, 0.8, 0.5)
    return np.stack([y, np.roll(y, 211)]) * vel


def plops(n_=6, vel=1.0, seed=5):
    r = np.random.default_rng(seed); out = np.zeros((2, int(1.1 * SR)))
    for i in range(n_):
        t = T(0.14); f0 = r.uniform(280, 420); fr = f0 * (0.45 + 0.55 * np.exp(-t / 0.03))
        y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * expdec(len(t), 0.04)
        y += bp(noise(0.14), 800, 3000) * expdec(len(t), 0.01) * 0.3
        place(out, pan(y, r.uniform(-0.7, 0.7)), 0.08 + i * 0.12 + r.uniform(-0.03, 0.03), r.uniform(0.6, 1.0))
    return out * vel


def inhale_sfx(dur=1.8, vel=1.0):
    n = int(dur * SR); x = noise(dur, 'pink')
    y = sweep_filter(x, 500, 2600, 'band', 1.8) * 2.2
    y += lp(noise(dur), 250) * 0.15
    e = np.linspace(0.2, 1, n) ** 1.6; e[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
    y *= e
    return np.stack([y, y]) * vel * 0.9


def door_burst(vel=1.0):
    out = np.zeros((2, int(1.4 * SR)))
    place(out, kick(1.0, 120, 38, 0.6, 0.8), 0)
    crack = bp(noise(0.25), 300, 2500) * expdec(int(0.25 * SR), 0.035)
    place(out, pan(crack, -0.2), 0.005, 0.9); place(out, pan(crack[::-1][:4000] * 0.2, 0.3), 0.06)
    rattle = np.zeros(int(0.5 * SR)); r = np.random.default_rng(2)
    for t0 in np.sort(r.uniform(0.05, 0.45, 14)):
        i = int(t0 * SR); k = min(len(rattle) - i, 600); rattle[i:i + k] += bp(noise(k / SR), 1500, 5000) * expdec(k, 0.003) * r.uniform(0.2, 0.6)
    place(out, pan(rattle, 0.4), 0.05)
    return reverb(out.mean(axis=0), 1.1, 0.3) * vel


def impact(vel=1.0):
    out = np.zeros((2, int(3.0 * SR)))
    place(out, boom(2.6, 120, 26, 1.0, 0.6), 0)
    place(out, np.stack([crash(0.8, 2.6), np.roll(crash(0.8, 2.6), 700)]), 0)
    blast = lp(noise(1.0), 1200) * expdec(int(1.0 * SR), 0.12) * 0.8
    place(out, np.stack([blast, blast]), 0)
    return reverb(out.mean(axis=0), 2.2, 0.3) * vel


def freeze_sfx(dur=1.8, vel=1.0, seed=12):
    r = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros((2, n))
    for t0 in np.sort(r.uniform(0, dur * 0.8, 90)):
        k = 400; c = hp(noise(k / SR), 3000) * expdec(k, 0.0012) * r.uniform(0.2, 1)
        place(out, pan(c, r.uniform(-1, 1)), t0, 0.5)
    for nm in ['E7', 'B6', 'G#7', 'D#7']:
        place(out, pan(bell(nf(nm), 1.6, 0.25, 1.5), r.uniform(-0.7, 0.7)), r.uniform(0.0, 0.25))
    sw = sweep_filter(noise(dur), 1500, 9000, 'band', 2.0) * env(n, 0.3, 0.3, 0.5, 0.8) * 0.5
    out += np.stack([sw, np.roll(sw, 500)])
    return reverb(out.mean(axis=0), 1.8, 0.35) * vel


def fistbump(vel=1.0):
    out = np.zeros((2, int(1.2 * SR)))
    place(out, kick(0.9, 180, 70, 0.25, 1.0), 0); place(out, clap(0.8), 0.003)
    place(out, pan(bell(nf('C7'), 1.0, 0.7, 1.4), 0.1), 0.02)
    return reverb(out.mean(axis=0), 1.2, 0.25) * vel


def birds(dur=1.8, vel=1.0, seed=21):
    r = np.random.default_rng(seed); out = np.zeros((2, int(dur * SR)))
    for b in range(3):
        base = r.uniform(2800, 4200); p = r.uniform(-0.8, 0.8)
        for j in range(r.integers(2, 4)):
            t = T(0.09); fr = base * (1 + 0.35 * np.sin(np.pi * t / 0.09)) * (1 + 0.04 * np.sin(2 * np.pi * 90 * t))
            y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / 0.09) ** 2
            place(out, pan(y, p), b * 0.45 + j * 0.13 + r.uniform(0, 0.05), 0.25)
    return out * vel


def gasp(vel=1.0):
    return crowd(['Oh!', 'Huh!', 'Whoa!'], 1.2, n=9, seed=3, spread=0.12, rates=(0.95, 1.2), level=0.75, bed='murmur') * vel


def panic(vel=1.0):
    return crowd(['Aaah!', 'Help!', 'Ahh!', 'Nooo!'], 1.6, n=10, seed=7, spread=0.45, rates=(0.95, 1.3), level=0.7, bed='murmur') * vel


def cheer(vel=1.0, seed=1):
    return crowd(['Yeah!', 'Woo!', 'Yay!', 'Woo hoo!'], 2.0, n=12, seed=seed, spread=0.3, rates=(0.95, 1.2), level=0.75, bed='applause') * vel



def charge_up(dur=0.75, vel=1.0):
    """phone-charging chirp: quick rising sweep, then a bright two-note ding"""
    t = T(dur); n = len(t)
    fr = 420 * 2 ** (np.clip(t / 0.3, 0, 1) * 2.2)
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, 0.01, 0.05, 0.5, 0.05, hold=0.22) * 0.3
    y = y + 0.15 * np.sign(y) * np.abs(y) ** 0.5 * env(n, 0.01, 0.05, 0.5, 0.05, hold=0.22)
    out = np.zeros((2, n + int(0.9 * SR)))
    place(out, np.stack([y, y]), 0)
    place(out, pan(bell(nf('E7'), 0.9, 0.7), -0.2), 0.3)
    place(out, pan(bell(nf('B7'), 0.9, 0.55), 0.2), 0.38)
    return reverb(out.mean(axis=0), 1.0, 0.25) * vel


def power_down(dur=1.4, vel=1.0):
    """blackout: falling sweep, electric hum cut, heavy clunk"""
    t = T(dur); n = len(t)
    fr = 900 * np.exp(-t / 0.35) + 40
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * expdec(n, 0.5) * 0.45
    hum = (np.sin(2 * np.pi * 60 * t) + 0.5 * np.sin(2 * np.pi * 120 * t)) * 0.18 * (t < 0.12)
    clunk = lp(noise(dur, 'brown'), 300) * expdec(n, 0.08) * 0.9
    out = np.stack([y + hum, y + hum]) * 0.9
    place(out, boom(1.0, 70, 30, 0.6, 0.3), 0.02)
    out = out + np.stack([clunk, clunk])
    return out * vel


def zap(dur=1.2, vel=1.0, seed=33):
    """electric crackle + charge whine for the giant huss"""
    R = np.random.default_rng(seed); t = T(dur); n = len(t)
    crack = np.zeros(n)
    for k in range(70):
        i = int(R.uniform(0, 0.75) * SR); L = int(R.uniform(0.002, 0.012) * SR)
        crack[i:i + L] += R.uniform(-1, 1, min(L, n - i)) * R.uniform(0.3, 1.0)
    crack = hp(crack, 1500) * env(n, 0.002, 0.2, 0.4, 0.4)
    whine = np.sin(2 * np.pi * np.cumsum(1200 + 2600 * np.clip(t / 0.5, 0, 1)) / SR) * env(n, 0.01, 0.2, 0.3, 0.4) * 0.12
    y = sat(crack * 0.9 + whine, 1.5)
    return reverb(y, 1.2, 0.2) * vel

def low_batt(vel=1.0):
    """low-battery warning: two short descending beeps"""
    out = np.zeros(int(0.5 * SR))
    for i, f in enumerate((1318.5, 987.8)):
        t = T(0.1); y = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t)) * env(len(t), 0.004, 0.02, 0.8, 0.02)
        place_m = int(i * 0.15 * SR); out[place_m:place_m + len(y)] += y * 0.35
    return reverb(out, 0.6, 0.12) * vel


def jingle(dur=1.3, vel=1.0, seed=5):
    """Santa's sleigh bells passing: a burst of shakes that swells and fades"""
    r = np.random.default_rng(seed); out = np.zeros((2, int((dur + 0.3) * SR))); t = 0.0; k = 0
    while t < dur:
        a = np.sin(np.pi * t / dur) ** 0.7
        place(out, pan(sleigh(1.0, 0.16, seed=k % 6), np.sin(t * 3) * 0.5), t, (0.35 + 0.65 * a) * (1.0 if k % 2 == 0 else 0.6))
        t += 0.075 + r.uniform(-0.008, 0.008); k += 1
    return reverb(out.mean(axis=0) * 4.0, 1.2, 0.2) * vel


PET_WORDS = ['Woof!', 'Meow!', 'Blah blah!', 'Fish!', 'Taxes!', 'Vote for me!', 'Squawk!', 'Me!', 'Listen!', 'Hey!', 'Treats!', 'Woof woof!']


def chatter(dur=3.0, vel=1.0, seed=11, n=26):
    """a whole town of pets talking at once: sped-up stock voices over a murmur"""
    return crowd(PET_WORDS, dur, n=n, seed=seed, spread=max(0.3, dur - 0.7), rates=(1.2, 1.75), level=0.8, bed='murmur') * vel


def woof(vel=1.0):
    return crowd(['Woof!', 'Woof woof!'], 0.9, n=2, seed=4, spread=0.15, rates=(1.0, 1.08), level=0.9, bed=None) * vel


def squawk(vel=1.0):
    return crowd(['Squawk!'], 0.7, n=2, seed=6, spread=0.05, rates=(1.6, 1.8), level=0.85, bed=None) * vel


def crickets(dur=1.7, vel=1.0, seed=8):
    """awkward-silence crickets: short 4-5 kHz chirp triplets"""
    r = np.random.default_rng(seed); out = np.zeros((2, int(dur * SR)))
    for c in range(2):
        f = r.uniform(4300, 4900); p = r.uniform(-0.6, 0.6)
        for j in range(int(dur / 0.45)):
            for k in range(3):
                t = T(0.02); y = np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / 0.02) ** 2
                place(out, pan(y, p), j * 0.45 + c * 0.19 + k * 0.04, 0.16)
    return out * vel


def whistle(dur=0.95, f0=700, f1=2600, vel=1.0, seed=41):
    """firework launch: a rising whistle with a hiss tail"""
    t = T(dur); n = len(t); k = t / dur
    fr = f0 * (f1 / f0) ** (k ** 0.8) * (1 + 0.012 * np.sin(2 * np.pi * 31 * t))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * 0.32 + bp(noise(dur, seed=seed), 1800, 6500) * 0.22
    y = y * env(n, 0.06, 0.1, 0.85, 0.12) * (0.55 + 0.45 * k)
    pn = np.clip(k * 1.2 - 0.6, -1, 1)
    return np.stack([y * np.cos((pn + 1) * np.pi / 4), y * np.sin((pn + 1) * np.pi / 4)]) * vel


def crackle(dur=1.6, vel=1.0, seed=17):
    """firework burst tail: a soft boom then glittery crackles that spread out"""
    r = np.random.default_rng(seed); n = int(dur * SR)
    out = np.zeros((2, n)); b = boom(min(1.0, dur), 120, 40, 0.8, 0.25)[0] * 0.7; m = min(n, len(b)); out[:, :m] += b[:m]
    for t0 in r.uniform(0.12, dur * 0.85, int(dur * 55)):
        i = int(t0 * SR); k = min(n - i, 260)
        c = r.uniform(-1, 1) * expdec(k, 0.0012) * r.uniform(0.25, 1) * (1 - t0 / dur) ** 0.5
        p = r.uniform(-0.9, 0.9); out[0, i:i + k] += c * np.cos((p + 1) * np.pi / 4); out[1, i:i + k] += c * np.sin((p + 1) * np.pi / 4)
    out[:, :] = np.stack([hp(out[0], 90), hp(out[1], 90)])
    return out * vel


def peel(dur=0.55, vel=1.0, seed=23):
    """sticky tape / sticker peel: stick-slip ticks speeding up"""
    r = np.random.default_rng(seed); n = int(dur * SR); y = np.zeros(n); t = 0.0
    while t < dur * 0.92:
        i = int(t * SR); k = min(n - i, 160); y[i:i + k] += r.uniform(0.4, 1) * expdec(k, 0.0007) * r.choice([-1, 1])
        t += 0.022 * (1 - 0.75 * t / dur) * r.uniform(0.6, 1.4)
    y = bp(y, 900, 7000) * 1.5 + bp(noise(dur, seed=seed), 1500, 5000) * 0.18 * env(n, 0.05, 0.1, 0.8, 0.2)
    return np.stack([y, np.roll(y, 120)]) * env(n, 0.01, 0.1, 1.0, 0.15) * vel


def snore(dur=1.3, vel=1.0, seed=31):
    """a cartoon snore: rattly in-breath, soft whistle out"""
    t = T(dur); n = len(t); k = t / dur
    rat = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 34 * t))
    inb = lp(noise(dur, 'brown', seed=seed), 600) * rat * env(n, 0.25, 0.1, 0.55, 0.15) * (k < 0.62)
    out = np.sin(2 * np.pi * np.cumsum(900 - 350 * k) / SR) * 0.12 * np.clip((k - 0.62) / 0.06, 0, 1) * np.clip((1 - k) / 0.2, 0, 1)
    y = sat(inb * 2.4, 1.2) * 0.8 + out
    return np.stack([y, y]) * vel


# ---------------- moon episode ----------------
def boing(vel=1.0, f0=170.0, dur=0.6, rise=0.7):
    """cartoon spring: a wobbling tone that slides up and rings out"""
    t = T(dur); n = len(t)
    f = f0 * (1 + 0.5 * np.exp(-t * 6.5) * np.sin(2 * np.pi * 15 * t)) * (1 + rise * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.exp(-t * 5.2) * np.minimum(1, t / 0.003)
    y += bp(noise(dur, seed=3), 2000, 6000)[:n] * expdec(n, 0.015) * 0.4
    return reverb(y, 0.5, 0.1) * vel * 0.8


def rocket_sfx(dur=2.4, vel=1.0, seed=51):
    """launch: crackling roar that swells and drifts away"""
    n = int(dur * SR); k = np.linspace(0, 1, n)
    roar = lp(noise(dur, 'brown', seed), 700)[:n] * 1.2 + bp(noise(dur, seed=seed + 1), 300, 2600)[:n] * 0.35
    crack = (np.random.default_rng(seed).random(n) > 0.9985).astype(float); crack = bp(np.convolve(crack, np.hanning(60), 'same'), 800, 5000) * 3
    e = np.clip(k / 0.12, 0, 1) * np.where(k > 0.45, np.exp(-(k - 0.45) * 3.2), 1)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 10 * k) / SR) * 0.5
    y = sat((roar + crack + sub) * e, 1.4)
    return np.stack([y, np.roll(y, 220)]) * vel * 0.8


def sputter(vel=1.0, seed=61):
    """engine that will not start: a few weak 'pft' coughs"""
    out = np.zeros(int(1.0 * SR)); r = np.random.default_rng(seed)
    for i, (t0, g) in enumerate([(0.0, 1.0), (0.17, 0.8), (0.31, 0.55), (0.52, 0.35), (0.78, 0.2)]):
        d = 0.09 + r.random() * 0.04; x = bp(noise(d, seed=seed + i), 250, 1400); x = x * env(len(x), 0.004, 0.03, 0.3, 0.05)
        x += np.sin(2 * np.pi * 60 * np.arange(len(x)) / SR) * env(len(x), 0.002, 0.05, 0.0, 0.02) * 0.6
        place_at = int(t0 * SR); out[place_at:place_at + len(x)] += x * g
    return reverb(out, 0.4, 0.08) * vel


def trombone(vel=1.0):
    """sad 'wah wah wah waaah' (four falling notes, last one wobbles)"""
    notes = [('D4', 0.3), ('C#4', 0.3), ('C4', 0.3), ('B3', 1.05)]
    out = np.zeros(int(2.2 * SR)); t0 = 0.0
    for i, (nm, d) in enumerate(notes):
        f = nf(nm); tt = T(d); vib = 1 + (0.022 * np.sin(2 * np.pi * 5.5 * tt) * np.clip((tt - 0.25) / 0.3, 0, 1) if i == 3 else 0)
        ph = 2 * np.pi * np.cumsum(f * vib * (1 - 0.03 * tt)) / SR
        y = sum(np.sin(h * ph) / h ** 0.9 for h in range(1, 9)) * env(len(tt), 0.03, 0.1, 0.75, 0.12)
        y = sweep_filter(y, 400, 2200 if i < 3 else 1600, 'low', 0.9) if True else y
        place_at = int(t0 * SR); out[place_at:place_at + len(y)] += y * 0.35; t0 += d + 0.02
    return reverb(out, 0.9, 0.18) * vel


def shutter(vel=1.0):
    """camera: click-clack and a short film whir"""
    out = np.zeros(int(0.35 * SR))
    for t0, g, lo in ((0.0, 1.0, 2500), (0.06, 0.7, 1800)):
        d = 0.025; x = hp(noise(d, seed=int(t0 * 100) + 3), lo); x = x * expdec(len(x), 0.006)
        out[int(t0 * SR):int(t0 * SR) + len(x)] += x * g
    d = 0.18; w = bp(noise(d, seed=9), 3000, 7000); w = w * (0.5 + 0.5 * np.sin(2 * np.pi * 90 * np.arange(len(w)) / SR)) * env(len(w), 0.01, 0.05, 0.6, 0.05) * 0.15
    out[int(0.1 * SR):int(0.1 * SR) + len(w)] += w
    return np.stack([out, out]) * vel


def rewind(vel=1.0, dur=0.55):
    """VHS rewind: chattering, fast backwards squeal"""
    t = T(dur); n = len(t)
    f = 900 + 700 * np.sin(2 * np.pi * 7 * t) + 400 * np.sin(2 * np.pi * 23 * t)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 + bp(noise(dur, seed=5), 2000, 8000)[:n] * 0.5
    y *= (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 31 * t))) * env(n, 0.01, 0.05, 0.9, 0.08)
    return np.stack([lp(y, 7000), lp(np.roll(y, 120), 7000)]) * vel * 0.6


def beep(vel=1.0, f=880.0, dur=0.14):
    t = T(dur); y = (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)) * env(len(t), 0.003, 0.02, 0.85, 0.03)
    return reverb(y, 0.5, 0.15) * vel * 0.5


def splash(vel=1.0, seed=71):
    d = 0.9; x = bp(noise(d, seed=seed), 400, 5000); n = len(x); x = x * env(n, 0.004, 0.12, 0.25, 0.5)
    x += bp(noise(d, seed=seed + 1), 150, 600)[:n] * expdec(n, 0.08) * 0.8
    out = np.stack([x, np.roll(x, 300)]); out += plops(5, 0.5, seed)[:, :n]
    return out * vel * 0.8


def pop(vel=1.0):
    d = 0.25; t = T(d); y = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 18) + 200) / SR) * expdec(len(t), 0.05)
    y += hp(noise(d, seed=4), 1500)[:len(t)] * expdec(len(t), 0.008) * 0.8
    return reverb(y, 0.4, 0.12) * vel


def ding(vel=1.0):
    out = np.zeros((2, int(1.6 * SR)))
    for i, nm in enumerate(['E7', 'B7']):
        place(out, pan(bell(nf(nm), 1.4, 0.8 - i * 0.3, 1.4), -0.2 + i * 0.4), i * 0.07)
    return reverb(out.mean(axis=0), 1.2, 0.3) * vel


def aww(vel=1.0):
    return crowd(['Aww!', 'Awww.', 'Oh no!', 'Aww man!'], 1.6, n=10, seed=13, spread=0.25, rates=(1.05, 1.3), level=0.7, bed='murmur') * vel


def laugh(vel=1.0):
    return crowd(['Ha ha ha!', 'Ha ha!', 'Ha ha ha ha!', 'Ha!'], 1.6, n=9, seed=17, spread=0.3, rates=(1.05, 1.3), level=0.7, bed='murmur') * vel



# ---------------- candy town ----------------
def crunch(vel=1.0, seed=81, dur=0.32, n_=7):
    """a crisp bite: a burst of filtered crackles over a soft thump"""
    r = np.random.default_rng(seed); out = np.zeros(int((dur + 0.1) * SR))
    for k in range(n_):
        t0 = r.uniform(0, dur * 0.75); L = int(r.uniform(0.012, 0.035) * SR); i = int(t0 * SR)
        b = bp(noise(L / SR + 0.01, seed=seed + k), r.uniform(900, 1800), r.uniform(4000, 8000))[:L] * expdec(L, r.uniform(0.004, 0.012)) * r.uniform(0.5, 1.0)
        out[i:i + L] += b[:len(out) - i]
    th = np.sin(2 * np.pi * 110 * T(0.12)) * expdec(int(0.12 * SR), 0.03) * 0.5; out[:len(th)] += th
    return reverb(out, 0.35, 0.1) * vel


def munch_crowd(dur=2.4, vel=1.0, seed=91):
    """a whole room eating: many overlapping crunches"""
    r = np.random.default_rng(seed); out = np.zeros((2, int((dur + 0.5) * SR)))
    for k in range(int(dur * 9)):
        c = crunch(r.uniform(0.4, 1.0), seed=seed + k, dur=r.uniform(0.18, 0.35), n_=int(r.integers(4, 8)))
        p_ = r.uniform(-0.8, 0.8); c = c * np.array([[1 - max(0, p_)], [1 + min(0, p_)]])
        place(out, c * 0.7, r.uniform(0, dur))
    return out * vel


def kazoo(vel=1.0):
    """two sad kazoo 'wah-waaah' notes (a buzzy reed through a nasal formant)"""
    out = np.zeros(int(1.6 * SR)); t0 = 0.0
    for i, (f0, f1, d) in enumerate([(392.0, 370.0, 0.32), (349.0, 262.0, 0.85)]):
        tt = T(d); f = f0 * (f1 / f0) ** (tt / d) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt))
        ph = 2 * np.pi * np.cumsum(f) / SR; y = np.tanh(np.sin(ph) * 6) * 0.5  # square-ish buzz
        y = bp(y + 0.3 * np.sin(2 * ph), 500, 2600) + bp(y, 900, 1300) * 0.8
        y = y * env(len(tt), 0.02, 0.08, 0.8, 0.15); i0 = int(t0 * SR); out[i0:i0 + len(y)] += y * 0.4; t0 += d + 0.04
    return reverb(out, 0.6, 0.12) * vel


def dundun(vel=1.0):
    """dramatic 'dun dun DUN': three low brass + timpani hits"""
    out = np.zeros(int(2.6 * SR))
    for k, (t0, n, L) in enumerate([(0.0, 'D2', 0.28), (0.36, 'D2', 0.28), (0.72, 'C#2', 1.6)]):
        ch = [nf(n), nf(n) * 1.5, nf(n) * 2, nf(n) * 2.38]
        y = sum(brass(f, L, 1.0, 0.9) for f in ch) / 3
        tp = timpani(nf(n) * 2, 1.0, L + 0.5); i0 = int(t0 * SR)
        out[i0:i0 + len(y)] += y * (1.3 if k == 2 else 1.0); out[i0:i0 + len(tp)] += tp[:len(out) - i0] * 0.7
    return reverb(out, 1.6, 0.3) * vel


def party_horn(vel=1.0, seed=95):
    """a party blower that runs out of breath: buzzy reed, wobbling down"""
    d = 1.1; tt = T(d); f = 520 * (1 - 0.35 * (tt / d) ** 2) * (1 + 0.03 * np.sin(2 * np.pi * 7 * tt))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sat(np.sin(ph) * 3.0, 1.0) + 0.3 * np.sin(2 * ph)
    y = bp(y, 400, 3500) * env(len(tt), 0.01, 0.1, 0.8, 0.3) * (1 - 0.6 * (tt / d))
    y += bp(noise(d, seed=seed), 600, 3000)[:len(tt)] * 0.08
    return reverb(y, 0.5, 0.1) * vel * 0.6


def thunder(vel=1.0, seed=101, dur=3.2):
    n = int(dur * SR); r = np.random.default_rng(seed)
    rum = lp(noise(dur, 'brown', seed=seed), 180)[:n] * env(n, 0.05, 0.4, 0.55, dur * 0.6)
    crk = np.zeros(n)
    for k in range(26):
        i = int(r.uniform(0, 0.7) * SR); L = int(r.uniform(0.01, 0.06) * SR)
        crk[i:i + L] += hp(noise(L / SR + 0.01, seed=seed + k), 700)[:L] * expdec(L, 0.01) * r.uniform(0.3, 1.0)
    y = rum / (np.max(np.abs(rum)) + 1e-9) + crk * 0.5
    return reverb(y, 2.4, 0.35) * vel


def rain(dur=6.0, vel=1.0, seed=111):
    n = int(dur * SR); r = np.random.default_rng(seed)
    hiss = hp(noise(dur, 'pink', seed=seed), 700)[:n]
    hiss = hiss / (np.max(np.abs(hiss)) + 1e-9) * 0.35
    drops = np.zeros(n)
    for t0 in r.uniform(0, dur, int(dur * 140)):
        i = int(t0 * SR); L = min(n - i, int(0.006 * SR)); drops[i:i + L] += expdec(L, 0.0015) * r.uniform(0.2, 1.0) * (1 if r.random() < 0.5 else -1)
    y = hiss + hp(drops, 1500) * 0.6
    y *= env(n, 0.6, 0.1, 1.0, 1.0)
    return np.stack([y, np.roll(y, 777)]) * vel


def growl(vel=1.0, seed=121, dur=1.3):
    """a stomach rumble: gurgling low tone with bubbly amplitude wobble"""
    tt = T(dur); r = np.random.default_rng(seed)
    f = 95 + 45 * np.sin(2 * np.pi * 1.3 * tt) + 25 * np.sin(2 * np.pi * 3.7 * tt + 1)
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sat(np.sin(ph) + 0.5 * np.sin(2.01 * ph), 1.5)
    am = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * (6 + 4 * np.sin(2 * np.pi * 0.9 * tt)) * tt))
    y = lp(y * am, 900) + bp(noise(dur, seed=seed), 150, 500)[:len(tt)] * 0.15 * am
    return reverb(y * env(len(tt), 0.08, 0.2, 0.8, 0.35), 0.5, 0.12) * vel


def news_sting(vel=1.0):
    """TV weather-report sting: timpani roll into a bright brass chord with a glock"""
    out = np.zeros(int(2.4 * SR)); r = np.random.default_rng(7)
    for k in range(10):
        tp = timpani(nf('G1') * 2, 0.35 + k * 0.05, 0.5); i0 = int(k * 0.045 * SR); out[i0:i0 + len(tp)] += tp[:len(out) - i0] * 0.5
    ch = [nf('G3'), nf('B3'), nf('D4'), nf('G4')]; y = sum(brass(f, 1.0, 1.0, 1.3) for f in ch) / 3; i0 = int(0.48 * SR); out[i0:i0 + len(y)] += y
    for k, n in enumerate(['G5', 'B5', 'D6', 'G6']):
        b = bell(nf(n), 1.2, 0.6, 1.2); i0 = int((0.48 + k * 0.07) * SR); out[i0:i0 + len(b)] += b[:len(out) - i0] * 0.35
    return reverb(out, 1.2, 0.2) * vel


def slurp(vel=1.0, seed=131):
    d = 0.75; n = int(d * SR); x = noise(d, seed=seed)[:n]
    y = sweep_filter(x, 500, 2600, 'low', 2.5)[:n]
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 22 * T(d))[:n]
    y = bp(y, 300, 3000) * am * env(n, 0.04, 0.2, 0.7, 0.2)
    return reverb(y, 0.4, 0.1) * vel


def yay(vel=1.0):
    return crowd(['Yay!', 'Hooray!', 'Yeah!', 'Yay!'], 1.9, n=16, seed=3, spread=0.2, level=0.8) * vel

# ---------------- whisper episode ----------------
def shush(dur=1.5, vel=1.0, seed=71, n=9):
    """a whole crowd going 'SHHHH!': overlapping hissy noise bursts, panned wide"""
    r = np.random.default_rng(seed); out = np.zeros((2, int(dur * SR)))
    for i in range(n):
        d = float(r.uniform(0.75, 1.15))
        x = bp(noise(d, seed=seed + i), float(r.uniform(1800, 2600)), float(r.uniform(5200, 7600))); m = len(x)
        e = np.clip(np.linspace(0, 1, m) / 0.12, 0, 1) * np.clip((1 - np.linspace(0, 1, m)) / 0.35, 0, 1)
        y = x * e / (np.max(np.abs(x)) + 1e-9) * float(r.uniform(0.6, 1.0))
        place(out, pan(y, float(r.uniform(-0.85, 0.85))), float(r.uniform(0, 0.18)))
    return reverb(out, 0.8, 0.18) * vel
def yell(word='Move!', voice='am_puck', rate=1.22, vel=1.0):
    """a shouted word: TTS pushed into saturation with a big room"""
    y = _voice(word, voice, 1.05, rate); y = y / (np.max(np.abs(y)) + 1e-9)
    y = sat(y * 3.0, 1.6); y = y / (np.max(np.abs(y)) + 1e-9)
    return reverb(np.stack([y, y]), 1.2, 0.25) * vel

def squeak(vel=1.0, n=3):
    """sneaker squeaks on a shiny floor"""
    out = np.zeros(int(0.62 * SR))
    for k in range(n):
        d = 0.075 + 0.015 * k; t = T(d)
        f = 2200 + 1100 * (t / d) + 140 * np.sin(2 * np.pi * 47 * t)
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
        i0 = int(k * 0.18 * SR); out[i0:i0 + len(y)] += y * (1 - 0.12 * k)
    return reverb(out, 0.35, 0.1) * vel * 0.45


# ---------------- bigwood (instruments, police, crowd) ----------------
def _put(out, y, t0, g=1.0):
    i = int(t0 * SR); m = max(0, min(len(y), len(out) - i)); out[i:i + m] += y[:m] * g


def drumroll(dur=1.5, vel=1.0, seed=141):
    """snare roll that swells into a crash"""
    n = int((dur + 1.6) * SR); out = np.zeros(n); r = np.random.default_rng(seed); t = 0.0
    while t < dur:
        k = t / dur; _put(out, snare(0.3 + 0.7 * k, tone=215, dur=0.08), t, (0.35 + 0.65 * k) * r.uniform(0.8, 1.0)); t += 1 / 27 + r.uniform(-0.003, 0.003)
    _put(out, crash(1.0, 1.5), dur); _put(out, kick(0.9), dur)
    return reverb(out, 0.9, 0.15) * 0.55 * vel


def bass_pluck(vel=1.0):
    """two deep plucked double-bass notes"""
    out = np.zeros(int(2.4 * SR))
    for t0, nm, a in [(0.0, 'E1', 1.0), (0.5, 'B1', 0.75)]:
        y = pluck(nf(nm), 1.7, a, damp=0.9988, bright=0.3, seed=7)
        _put(out, lp(y, 700) * 2.6 + sat(lp(y, 2000), 1.4) * 0.25, t0)
    return reverb(out, 1.1, 0.16) * vel


def tuba_toot(vel=1.0):
    """'oom-pah' and one proud low note"""
    out = np.zeros(int(2.0 * SR)); t0 = 0.0
    for nm, d in [('F2', 0.2), ('C3', 0.2), ('F2', 0.95)]:
        _put(out, lp(brass(nf(nm), d, 1.0, bright=0.5), 1500) * 1.7, t0); t0 += d + 0.07
    return reverb(out, 1.0, 0.18) * vel


def fanfare(vel=1.0):
    """da-da-da-DAAA trumpet"""
    out = np.zeros(int(2.0 * SR)); t0 = 0.0
    for nm, d in [('G4', 0.12), ('G4', 0.12), ('G4', 0.12), ('D5', 0.8)]:
        _put(out, brass(nf(nm), d, 1.0, bright=1.3), t0); t0 += d + 0.045
    return reverb(out, 1.2, 0.2) * vel


def triangle_ding(vel=1.0, dur=2.4):
    """a small orchestral triangle: bright inharmonic partials, long shimmering decay"""
    t = T(dur); n = len(t)
    y = np.zeros(n)
    for i, (f, a, d) in enumerate([(2730, 1.0, 1.1), (4290, 0.55, 0.8), (5710, 0.42, 0.6), (7470, 0.3, 0.45), (9310, 0.18, 0.3)]):
        y += a * np.sin(2 * np.pi * f * t + i * 1.3) * expdec(n, d)
    y *= 1 + 0.08 * np.sin(2 * np.pi * 5.0 * t)
    a = int(0.003 * SR); y[:a] *= np.linspace(0, 1, a)
    clk = hp(noise(0.03, seed=9), 5000); m = len(clk); y[:m] += clk * expdec(m, 0.003) * 0.5
    return reverb(y * 0.32, 1.3, 0.22) * vel


def siren(dur=2.2, vel=1.0):
    """police 'whoop' siren"""
    t = T(dur); f = 780 + 520 * (0.5 + 0.5 * np.sin(2 * np.pi * 1.4 * t - 1.6))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    return reverb(lp(y, 3200) * env(len(t), 0.06, 0.1, 0.9, 0.35) * 0.3, 1.3, 0.25) * vel


def knock1(vel=1.0):
    """one knuckle on a wooden trapdoor"""
    n = int(0.22 * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 235 * t) * np.exp(-t / 0.030) + 0.6 * np.sin(2 * np.pi * 512 * t) * np.exp(-t / 0.018) + 0.35 * np.sin(2 * np.pi * 1190 * t) * np.exp(-t / 0.007) + 0.5 * lp(noise(0.22, seed=17), 2600)[:n] * np.exp(-t / 0.004)
    return reverb(y * 0.9, 0.5, 0.16) * vel


def knocks(dur=2.4, vel=1.0, bpm=152):
    """muffled rhythmic thumps through a wall"""
    out = np.zeros(int((dur + 0.4) * SR)); step = 60 / bpm
    for i in range(int(dur / step)):
        _put(out, kick(0.85 if i % 2 == 0 else 0.55, f0=130, f1=58, dur=0.2, click=0.15), i * step)
    return reverb(lp(out, 420) * 1.5, 0.4, 0.05) * vel


def blat(vel=1.0):
    """the mayor's 6 AM wake-up: a huge, slightly sour brass blast"""
    y = brass(nf('Bb4'), 1.25, 1.0, bright=1.5) + 0.55 * brass(nf('B4'), 1.25, 1.0, bright=1.2) + 0.5 * brass(nf('Bb3'), 1.25, 1.0, bright=1.0)
    return reverb(sat(y * 1.3, 1.5) * 0.7, 1.6, 0.3) * vel


def wow(vel=1.0):
    return crowd(['Wow!', 'Whoa!', 'Ooh!', 'Wow!'], 1.7, n=11, seed=23, spread=0.25, rates=(1.0, 1.25), level=0.75, bed='murmur') * vel


def ooh(vel=1.0):
    return crowd(['Ooooh...', 'Oooh!', 'Ooh.'], 1.8, n=10, seed=29, spread=0.3, rates=(0.95, 1.2), level=0.6, bed='murmur') * vel



def chant_crowd(dur=4.0, bpm=150, word='Huss!', n=14, seed=7, level=0.8, stomp=True):
    """a whole crowd chanting one word on a steady beat (jittered voices, panned wide) with stomps and a murmur bed"""
    r = np.random.default_rng(seed); out = np.zeros((2, int(dur * SR))); spb = 60.0 / bpm
    vs = [(CROWD_VOICES[i % len(CROWD_VOICES)], round(float(r.uniform(0.95, 1.12)), 2), round(float(r.uniform(0.98, 1.2)), 2), float(r.uniform(-0.85, 0.85)), float(r.uniform(0.45, 1.0))) for i in range(n)]
    clips = [(_voice(word, v, sp, rt), pn, g) for v, sp, rt, pn, g in vs]
    k = 0; t = 0.0
    while t < dur - 0.3:
        for y, pn, g in clips:
            if r.uniform() < 0.85: place(out, pan(y / (np.max(np.abs(y)) + 1e-9) * g * 0.55, pn), max(0.0, t + float(r.normal(0, 0.018))))
        if stomp:
            d = 0.22; m = int(d * SR); tt = np.arange(m) / SR
            th = np.sin(2 * np.pi * np.cumsum(110 * np.exp(-tt * 30) + 45) / SR) * np.exp(-tt * 16) * 0.5 + lp(noise(d, seed=seed + k), 900)[:m] * np.exp(-tt * 30) * 0.4
            place(out, np.stack([th, th]), t + 0.01)
        k += 1; t = k * spb
    b = bp(noise(dur, 'pink', seed=seed), 300, 2500) * env(int(dur * SR), 0.15, 0.2, 0.7, 0.4) * 0.12
    out += np.stack([b, np.roll(b, 900)])
    return reverb(out, 1.1, 0.25) * level


def jet(dur=2.6, vel=1.0, seed=59):
    """a plane flying past: roaring noise that swells, a doppler whine that drops, panned left to right"""
    t = T(dur); n = len(t); k = t / dur; prox = np.exp(-((k - 0.5) / 0.22) ** 2)
    roar = lp(noise(dur, 'brown', seed=seed), 700)[:n] * 0.8 + bp(noise(dur, seed=seed + 1), 900, 4000)[:n] * 0.35
    f = 1250 * (1 + 0.12 * np.tanh((0.5 - k) * 6))
    wh = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.07
    y = (roar + wh) * (0.15 + 0.85 * prox) * env(n, 0.3, 0.1, 1.0, 0.4)
    p = np.clip((k - 0.5) * 2.4, -1, 1); L = y * np.sqrt((1 - p) / 2); R = y * np.sqrt((1 + p) / 2)
    return reverb(np.stack([L, R]), 0.8, 0.15) * vel


def stretch(dur=1.1, f0=180, f1=900, vel=1.0):
    """growing: a rubbery rising slide with a wobble and a creak"""
    t = T(dur); n = len(t); k = t / dur
    f = f0 * (f1 / f0) ** (k ** 1.3) * (1 + 0.04 * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * 0.35 * env(n, 0.04, 0.1, 0.9, 0.15)
    cr = bp(noise(dur, seed=17), 400, 1600)[:n] * (0.5 + 0.5 * np.sin(2 * np.pi * 37 * t)) * 0.12 * env(n, 0.1, 0.1, 0.8, 0.2)
    return reverb(y + cr, 0.5, 0.15) * vel


# ---------------- sun episode ----------------
def waves(dur=4.0, vel=1.0, seed=8):
    """gentle surf: brown/pink noise swells breaking every ~2 s"""
    x = noise(dur, 'pink', seed=seed); n = len(x); t = T(dur)
    sw = np.clip(np.sin(2 * np.pi * t / 2.1 - 1.2), 0, 1) ** 1.6
    y = lp(x, 900) * (0.25 + 0.75 * sw) + bp(x, 1500, 6000) * 0.5 * sw ** 3
    y = y * env(n, 0.6, 0.3, 0.9, 0.8)
    return np.stack([y, np.roll(y, 2200)]) * vel * 0.9

def beam(vel=1.0):
    """heavenly spotlight: a bright major chord swelling in, with a glassy shimmer"""
    d = 1.5; out = np.zeros((2, int(d * SR)))
    pd = pad([nf('C5'), nf('E5'), nf('G5'), nf('C6')], d, 0.9, cutoff=5200, a=0.18, r=0.6)
    out += np.stack([pd, np.roll(pd, 500)])
    for i, nm in enumerate(['G6', 'C7', 'E7', 'G7']):
        place(out, pan(bell(nf(nm), 1.2, 0.45, 1.2), -0.5 + i * 0.33), 0.05 + i * 0.05)
    sh = hp(noise(d, seed=12), 5000) * env(int(d * SR), 0.25, 0.3, 0.4, 0.5) * 0.08
    out += np.stack([sh, np.roll(sh, 300)])
    return reverb(out, 2.0, 0.35) * vel

def zoom(vel=1.0):
    """something flying off into the distance: falling 'peeeow' + whoosh"""
    d = 0.9; t = T(d); fr = 1500 * np.exp(-t * 2.4) + 180
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.01, 0.2, 0.6, 0.5) * 0.35
    w = whoosh(0.45, 2600, 400, 1.0, 0.3)[0]
    y[:len(w)] += w * 0.9
    return reverb(y, 1.0, 0.25) * vel

def vertigo(vel=1.0):
    """dolly-zoom sting: low drone + rising detuned saws through an opening filter"""
    d = 1.4; t = T(d); n = len(t)
    fr = 110 * 2 ** (t / d * 1.5)
    s = sum(np.sin(2 * np.pi * np.cumsum(fr * (1 + dt)) / SR) for dt in (-0.012, 0, 0.013)) / 3
    s = sweep_filter(sat(s * 1.5, 1.2), 300, 4000, 'low') * env(n, 0.3, 0.2, 0.9, 0.3)
    dr = np.sin(2 * np.pi * 55 * t) * env(n, 0.1, 0.2, 0.8, 0.4) * 0.5
    return reverb(s * 0.6 + dr, 1.6, 0.35) * vel

def shine(vel=1.0):
    """sunglasses glint: a 'ting' with a high shimmer"""
    out = np.zeros((2, int(1.0 * SR)))
    place(out, pan(bell(nf('E7'), 0.9, 0.9, 1.6), 0.2), 0)
    place(out, pan(bell(nf('B7'), 0.7, 0.4, 1.6), -0.2), 0.03)
    sh = hp(noise(0.5, seed=21), 7000) * expdec(int(0.5 * SR), 0.12) * 0.25
    place(out, np.stack([sh, np.roll(sh, 200)]), 0)
    return reverb(out, 1.0, 0.3) * vel

def _scream(dur=1.0, semis=4.0, seed=0):
    """a long scream: Kokoro 'Ahhh!' stretched, pitched up, wobbled and overdriven"""
    y = _voice('Ahhh!', 'am_fenrir', 1.0, 1.0); y = y / (np.max(np.abs(y)) + 1e-9)
    y = librosa.effects.time_stretch(y.astype(np.float32), rate=len(y) / SR / dur)
    y = librosa.effects.pitch_shift(y, sr=SR, n_steps=semis)
    t = np.arange(len(y)) / SR; y = y * (1 + 0.25 * np.sin(2 * np.pi * 7.5 * t))
    y = sat(y * 2.6, 1.5); y = y / (np.max(np.abs(y)) + 1e-9)
    n = len(y); y = y * np.clip(np.arange(n) / (0.03 * SR), 0, 1) * np.clip((n - np.arange(n)) / (0.25 * SR), 0, 1)
    return y

def scream_far(vel=1.0):
    """a scream somewhere far away in the dark: filtered, lots of echo"""
    y = bp(_scream(1.1, 7.0), 450, 3600)
    out = np.zeros((2, int(2.4 * SR))); place(out, pan(y, 0.0), 0); place(out, pan(y * 0.35, -0.6), 0.32); place(out, pan(y * 0.18, 0.6), 0.64)
    return reverb(out, 2.4, 0.5) * vel

def scream_close(vel=1.0):
    y = _scream(0.55, 8.0)
    return reverb(np.stack([y, y]), 0.8, 0.15) * vel

def rise(f0=330, vel=1.0):
    """quick rising blip for each 'almost'"""
    d = 0.42; t = T(d); fr = f0 * 2 ** (t / d * 1.0)
    y = sum(np.sin(2 * np.pi * np.cumsum(fr * k) / SR) * a for k, a in ((1, 1.0), (2, 0.3), (3, 0.12)))
    y = y * env(len(t), 0.02, 0.1, 0.8, 0.12) * 0.5
    return reverb(y, 0.8, 0.2) * vel

def stamp(vel=1.0):
    """rubber stamp: a hard thump + papery slap"""
    d = 0.4; n = int(d * SR)
    k = kick(0.9, 130, 45, 0.3, 0.8)[:n]; k = np.pad(k, (0, max(0, n - len(k))))[:n]
    sl = bp(noise(d, seed=31), 900, 5000) * expdec(n, 0.02) * 0.9
    y = k + sl
    return reverb(y, 0.5, 0.12) * vel

def typing(n=9, dur=0.42, vel=1.0, seed=5):
    """phone keyboard taps"""
    r = np.random.default_rng(seed); out = np.zeros((2, int((dur + 0.2) * SR)))
    for i in range(n):
        d = 0.03; c = hp(noise(d, seed=seed + i), 2500) * expdec(int(d * SR), 0.004) * float(r.uniform(0.6, 1.0))
        c += np.sin(2 * np.pi * float(r.uniform(1800, 2400)) * T(d)) * expdec(int(d * SR), 0.003) * 0.3
        place(out, pan(c, float(r.uniform(-0.2, 0.2))), i * dur / n + float(r.uniform(0, 0.012)))
    return out * vel


def alarm_ring(vel=1.0, dur=1.7):
    """a big wind-up alarm clock: the hammer rattles between two bells (~20 strikes a second each)"""
    t = T(dur); n = len(t); y = np.zeros(n)
    bells = [[(1870, 1.0, 0.09), (2410, 0.6, 0.07), (3460, 0.4, 0.05), (5020, 0.22, 0.03)], [(2015, 1.0, 0.09), (2620, 0.6, 0.07), (3790, 0.4, 0.05), (5410, 0.22, 0.03)]]
    k = 0; ts = 0.004
    while ts < dur - 0.35:
        i0 = int(ts * SR); m = n - i0; tt = np.arange(m) / SR
        for f, a, d in bells[k % 2]:
            y[i0:] += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) * (0.85 + 0.15 * np.sin(k * 1.7))
        y[i0:i0 + 90] += hp(noise(90 / SR, seed=k + 3), 3000) * np.linspace(1, 0, 90) * 0.6
        k += 1; ts += 1 / 40.0 + 0.0015 * np.sin(k * 0.9)
    y *= np.clip((dur - t) / 0.5, 0, 1) ** 0.5
    return reverb(np.stack([y, y]) * 0.35, 1.1, 0.12) * vel


def _yawn1(f0=1.0, dur=1.9, seed=1):
    t = T(dur); n = len(t); k = t / dur
    f = 205 * f0 * (1 + 0.45 * np.sin(np.pi * np.clip(k / 0.32, 0, 1) / 2)) * (1 - 0.42 * np.clip((k - 0.32) / 0.68, 0, 1)) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t))
    ph = np.cumsum(f) / SR; src = 2 * (ph % 1.0) - 1
    a = env(n, 0.3 * dur, 0.1, 0.85, 0.32 * dur)
    v = bp(src, 500, 1500) * 1.0 + bp(src, 150, 500) * 0.6 + bp(src, 2200, 3200) * 0.25
    v = sweep_filter(v, 3200, 900, 'low', 0.7)
    br = bp(noise(dur, seed=seed), 600, 2600) * 0.35
    return (v + br) * a


def yawn(vel=1.0):
    y = _yawn1(1.0, 1.9, 2); return reverb(np.stack([y, y]) * 0.7, 0.9, 0.1) * vel


def yawns(vel=1.0):
    out = np.zeros((2, int(2.4 * SR)))
    for i, (f0, off, p) in enumerate([(1.0, 0.0, -0.3), (0.72, 0.08, 0.4), (1.35, 0.15, -0.7), (0.85, 0.05, 0.7), (1.18, 0.2, 0.1), (0.62, 0.12, -0.5)]):
        place(out, pan(_yawn1(f0, 1.9 + 0.1 * (i % 3), i + 5) * (0.9 - 0.08 * i), p), off)
    return reverb(out * 0.55, 1.2, 0.16) * vel


SFX = {
    'sparkle': lambda: sparkle() * 0.55, 'boom': lambda: boom() * 0.85, 'boom_soft': lambda: boom(1.2, 80, 34, 0.55, 0.2),
    'whoosh': lambda: whoosh() * 0.45, 'drip': lambda: drip() * 0.7, 'cheer': lambda: cheer() * 0.55, 'bell': lambda: chime_bong() * 0.8,
    'wind': lambda: wind() * 0.3, 'splat': lambda: splat() * 0.8, 'scratch': lambda: scratch() * 0.75, 'sizzle': lambda: sizzle() * 0.35,
    'plops': lambda: plops() * 0.7, 'gasp': lambda: gasp() * 0.6, 'panic': lambda: panic() * 0.5, 'door': lambda: door_burst() * 0.9,
    'inhale': lambda: inhale_sfx() * 0.55, 'impact': lambda: impact() * 1.0, 'freeze': lambda: freeze_sfx() * 0.6, 'punch': lambda: fistbump() * 0.75,
    'birds': lambda: birds() * 0.5, 'charge': lambda: charge_up() * 0.6, 'powerdown': lambda: power_down() * 0.85, 'zap': lambda: zap() * 0.7, 'lowbatt': lambda: low_batt() * 0.8, 'jingle': lambda: jingle() * 0.8,
    'chatter': lambda: chatter() * 0.7, 'chatter_s': lambda: chatter(1.5, seed=5, n=12) * 0.6, 'woof': lambda: woof() * 0.8, 'squawk': lambda: squawk() * 0.7, 'crickets': lambda: crickets() * 4.0,
    'boing': lambda: boing(), 'boing2': lambda: boing(f0=215), 'boing3': lambda: boing(f0=270), 'boing_big': lambda: boing(f0=120, dur=1.0, rise=1.4) * 1.2,
    'rocket': lambda: rocket_sfx(), 'sputter': lambda: sputter(), 'trombone': lambda: trombone(), 'shutter': lambda: shutter(), 'rewind': lambda: rewind(),
    'beep': lambda: beep(), 'beep_hi': lambda: beep(f=1320.0, dur=0.5), 'splash': lambda: splash(), 'pop': lambda: pop(), 'ding': lambda: ding(), 'aww': lambda: aww(), 'laugh': lambda: laugh(),
    'whistle': lambda: whistle() * 0.75, 'crackle': lambda: crackle() * 0.6, 'peel': lambda: peel() * 0.7, 'snore': lambda: snore() * 0.6,
    'crunch': lambda: crunch(), 'munch': lambda: munch_crowd(), 'kazoo': lambda: kazoo(), 'dundun': lambda: dundun(), 'horn': lambda: party_horn(),
    'thunder': lambda: thunder(), 'rain': lambda: rain(), 'growl': lambda: growl(), 'growl2': lambda: growl(1.0, 127, 1.8), 'news': lambda: news_sting(),
    'slurp': lambda: slurp(), 'yay': lambda: yay(),
    'shush': lambda: shush(), 'yell': lambda: yell(), 'yell_tank': lambda: yell('Out!', 'am_onyx', 1.08), 'yell_lily': lambda: yell('Go!', 'af_bella', 1.12),
    'squeak': lambda: squeak(), 'achoo': lambda: yell('Ah... chew!', 'am_michael', 1.12) * 0.8, 'achoo_giant': lambda: yell('Ahhh... CHEW!', 'am_onyx', 0.62),
    'dinner_far': lambda: yell('Dinner!', 'af_bella', 1.06) * 0.4,
    'drumroll': lambda: drumroll(), 'bass': lambda: bass_pluck(), 'tuba': lambda: tuba_toot(), 'fanfare': lambda: fanfare(),
    'triangle': lambda: triangle_ding(), 'siren': lambda: siren(), 'knocks': lambda: knocks(), 'knock1': lambda: knock1(), 'blat': lambda: blat(),
    'wow': lambda: wow(), 'ooh': lambda: ooh(),
    'chant': lambda: chant_crowd(), 'chant_long': lambda: chant_crowd(9.0, seed=11), 'chant_kids': lambda: chant_crowd(3.0, 150, n=10, seed=3, level=0.7, stomp=False),
    'jet': lambda: jet(), 'stretch': lambda: stretch(), 'stretch_big': lambda: stretch(1.6, 90, 520),
    'waves': lambda: waves(), 'beam': lambda: beam() * 0.8, 'zoom': lambda: zoom(), 'vertigo': lambda: vertigo() * 0.8, 'shine': lambda: shine() * 0.7,
    'scream': lambda: scream_far() * 0.8, 'scream2': lambda: normalize(scream_close(), 0.85), 'rise': lambda: rise(330), 'rise2': lambda: rise(392), 'rise3': lambda: rise(494),
    'stamp': lambda: normalize(stamp(), 0.8), 'typing': lambda: normalize(typing(), 0.6),
}


# ---------------------------------------------------------------- episode 23 (dinosaurs, a chicken)
def _stretch(y, dur):
    return librosa.effects.time_stretch(y.astype(np.float32), rate=max(0.05, len(y) / SR / dur))

def _ipa(ipa, name, speed=1.0, rate=1.0):
    """Kokoro driven with IPA directly (for animal noises that are not words); cached like _voice"""
    os.makedirs(CACHE, exist_ok=True)
    import hashlib
    fn = os.path.join(CACHE, f'ipa_{name}_{hashlib.md5(ipa.encode()).hexdigest()[:10]}_{speed}_{rate}.wav')
    if not os.path.exists(fn):
        import kokoro_ipa
        y = kokoro_ipa.synth(ipa, name, speed)
        y = librosa.resample(y.astype(np.float32), orig_sr=24000, target_sr=int(SR / rate), res_type='soxr_hq')
        yt, _ = librosa.effects.trim(y, top_db=35)
        sf.write(fn, yt.astype(np.float32), SR)
    y, _ = sf.read(fn, dtype='float32'); return y

def roar_big(vel=1.0):
    """the Mega Rex: a stretched, pitched-down voice roar over a saturated sub growl, huge echo"""
    y = _ipa('ɹˈɔːːɹ', 'am_onyx', 0.7, 0.55); y = y / (np.max(np.abs(y)) + 1e-9); y = _stretch(y, 1.9)
    n = len(y); t = np.arange(n) / SR; y = y * (1 + 0.35 * np.sin(2 * np.pi * 11 * t))
    y = sat(y * 3.0, 1.8); y = y / (np.max(np.abs(y)) + 1e-9)
    f = 58 - 14 * t / (n / SR) + 6 * np.sin(2 * np.pi * 3.1 * t); sub = np.sin(2 * np.pi * np.cumsum(f) / SR)
    sub = sat((sub + 0.5 * np.sign(sub)) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t))), 1.6); sub = lp(sub, 420)
    br = bp(noise(n / SR + 0.01, seed=41), 250, 1800)[:n] * 0.35
    e = np.clip(t / 0.08, 0, 1) * np.clip((n / SR - t) / 0.6, 0, 1)
    m = (y * 0.85 + sub * 0.7 + br) * e
    return reverb(np.stack([m, np.roll(m, 330)]), 2.6, 0.32) * vel

def roar_small(vel=1.0):
    """a young dinosaur's 'rawr': a little gritty, a little cute"""
    y = _ipa('ɹˈɔːɹ!', 'am_puck', 0.9, 0.86); y = y / (np.max(np.abs(y)) + 1e-9)
    y = sat(y * 2.2, 1.4); y = y / (np.max(np.abs(y)) + 1e-9)
    return reverb(np.stack([y, y]), 0.8, 0.18) * vel

def stomp_big(vel=1.0):
    """one giant footstep: a deep thud, a dirt crunch and a long rumble tail"""
    d = 1.6; n = int(d * SR); b = boom(d, 72, 26, 1.0, 0.7)[0][:n]
    cr = bp(noise(d, seed=51), 260, 2600)[:n] * expdec(n, 0.05) * 0.55
    deb = np.zeros(n); r = np.random.default_rng(52)
    for k in range(14):
        i = int(r.uniform(0.04, 0.45) * SR); L = min(n - i, int(0.02 * SR)); deb[i:i + L] += hp(noise(0.03, seed=60 + k), 1500)[:L] * expdec(L, 0.004) * r.uniform(0.1, 0.35)
    y = b + cr + deb
    return reverb(np.stack([y, np.roll(y, 220)]), 1.8, 0.22) * vel

def stomps(n=4, gap=0.3, vel=1.0):
    """a medium dinosaur trotting past: a few lighter thuds"""
    out = np.zeros((2, int((n * gap + 0.8) * SR)))
    for i in range(n):
        k = kick(0.85, 120 - i * 4, 42, 0.38, 0.3); th = bp(noise(0.2, seed=70 + i), 200, 1400) * expdec(int(0.2 * SR), 0.03) * 0.3
        y = np.zeros(max(len(k), len(th))); y[:len(k)] += k; y[:len(th)] += th
        place(out, pan(y * (0.75 + 0.25 * (i % 2)), -0.5 + i * 0.3), i * gap)
    return reverb(out, 0.9, 0.15) * vel

def rumble(dur=2.8, vel=1.0):
    """the ground rumbling: low brown noise swelling, with a slow wobble"""
    n = int(dur * SR); t = np.arange(n) / SR
    y = lp(noise(dur, 'brown', seed=81), 140)[:n]; y = y / (np.max(np.abs(y)) + 1e-9)
    y = y * (0.7 + 0.3 * np.sin(2 * np.pi * 5.5 * t)) + 0.35 * np.sin(2 * np.pi * (34 + 4 * np.sin(2 * np.pi * 0.7 * t)) * t)
    y = sat(y * 1.4, 1.2) * env(n, 0.7, 0.2, 0.9, 0.9)
    return np.stack([y, np.roll(y, 600)]) * vel

def stampede(dur=2.6, vel=1.0, seed=91):
    """a herd running: dense random thumps panned around, a dust bed"""
    r = np.random.default_rng(seed); out = np.zeros((2, int((dur + 0.6) * SR)))
    for i in range(70):
        t0 = r.uniform(0, dur); k = kick(float(r.uniform(0.4, 1.0)), float(r.uniform(85, 150)), 40, 0.3, 0.2)
        place(out, pan(k, float(r.uniform(-0.9, 0.9))), t0)
    nb = bp(noise(dur, 'pink', seed=seed), 180, 1400)[:int(dur * SR)] * env(int(dur * SR), 0.2, 0.2, 0.8, 0.6) * 0.35
    out[:, :len(nb)] += np.stack([nb, np.roll(nb, 500)])
    return reverb(out, 1.2, 0.18) * vel

def flap(n=4, gap=0.2, vel=1.0):
    """big leathery wing flaps"""
    out = np.zeros((2, int((n * gap + 0.5) * SR)))
    for i in range(n):
        d = 0.22; m = int(d * SR); x = lp(noise(d, 'pink', seed=100 + i), 1400)[:m]
        e = np.sin(np.pi * np.clip(np.arange(m) / m, 0, 1)) ** 2; y = x * e
        y = y + lp(noise(d, 'brown', seed=110 + i), 200)[:m] * e * 0.6
        place(out, pan(y / (np.max(np.abs(y)) + 1e-9), -0.3 + i * 0.2), i * gap)
    return reverb(out, 0.6, 0.12) * vel

def cluck(vel=1.0):
    """a hen's 'bok bok bok'"""
    y = _ipa('bˈɔːk, bˈɔːk, bˈɔːk!', 'af_bella', 1.1, 1.4); y = y / (np.max(np.abs(y)) + 1e-9)
    y = sat(y * 1.6, 1.2); y = y / (np.max(np.abs(y)) + 1e-9)
    return reverb(np.stack([y, y]), 0.5, 0.12) * vel

def bawk(vel=1.0):
    """Nugget's one big BAWK: a shrieked word, overdriven, with an echo off the houses"""
    y = _ipa('bˈɔːːk!', 'af_sky', 1.0, 1.25); y = y / (np.max(np.abs(y)) + 1e-9)
    y = sat(y * 1.3, 1.0); y = y / (np.max(np.abs(y)) + 1e-9)
    out = np.zeros((2, len(y) + int(1.0 * SR))); place(out, pan(y, 0.0), 0); place(out, pan(lp(y, 2500) * 0.12, -0.4), 0.42)
    return reverb(out, 1.1, 0.14) * vel


SFX.update({
    'roar': lambda: normalize(roar_big(), 0.9), 'roar_small': lambda: normalize(roar_small(), 0.8), 'stomp': lambda: normalize(stomp_big(), 0.9),
    'stomps': lambda: normalize(stomps(), 0.8), 'rumble': lambda: normalize(rumble(), 0.8), 'stampede': lambda: normalize(stampede(), 0.8),
    'flap': lambda: normalize(flap(), 0.7), 'cluck': lambda: normalize(cluck(), 0.8), 'bawk': lambda: normalize(bawk(), 0.92),
})
SFX.update({'alarm': lambda: normalize(alarm_ring(), 0.85), 'yawn': lambda: normalize(yawn(), 0.8), 'yawns': lambda: normalize(yawns(), 0.8)})


# ---------- Jinglehill: a cow, a kitchen timer, a fridge ----------
def moo(vel=1.0, dur=1.05):
    t = T(dur); n = len(t); g = t / dur
    f = 128 * (1 + 0.22 * np.sin(np.pi * np.clip(g * 1.15, 0, 1)) - 0.1 * g) * (1 + 0.012 * np.sin(2 * np.pi * 6.2 * t))
    ph = np.cumsum(f) / SR; y = 2 * (ph % 1.0) - 1 + 0.25 * noise(dur, 'white', seed=12)[:n] * 0.4
    op = np.clip((t - 0.16) / 0.16, 0, 1) * np.clip((dur - t) / 0.25, 0, 1)
    a = lp(y, 420); b = bp(y, 300, 900) * 1.3 + bp(y, 1900, 2600) * 0.35
    return (a * (1 - 0.5 * op) + b * op) * env(n, 0.05, 0.1, 0.9, 0.2) * vel


def ticks(dur=1.5, gap=0.15, vel=1.0):
    y = np.zeros(int(dur * SR) + 2000)
    for i in range(int(dur / gap)):
        t = T(0.05); f = 2300 if i % 2 == 0 else 1600; k = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t / 0.006); o = int(i * gap * SR); y[o:o + len(k)] += k
    return y * vel


def fridge_hum(dur=2.0, vel=1.0):
    t = T(dur); y = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((60, 1), (120, .7), (180, .35), (240, .2)))
    return y * np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.3) * vel * 0.4


SFX.update({'moo': lambda: normalize(moo(), 0.85), 'ticks': lambda: normalize(ticks(), 0.6), 'hum': lambda: normalize(fridge_hum(), 0.5)})


# ---------- Reelwood: a censor bleep, a bucket against a lamppost, a propeller, a flush ----------
def bleep(dur=0.5, vel=1.0):
    t = T(dur); y = np.sin(2 * np.pi * 1000 * t) + 0.16 * np.sin(2 * np.pi * 3000 * t)
    return y * np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.006) * vel * 0.6


def clang(vel=1.0, f=318.0):
    """a tin bucket meets an iron lamppost"""
    t = T(1.5); y = np.zeros_like(t)
    for r, a, d in ((1, 1.0, .55), (1.483, .8, .42), (2.07, .75, .34), (2.61, .6, .27), (3.46, .5, .2), (4.23, .45, .15), (5.4, .4, .1), (7.1, .3, .06)): y += a * np.sin(2 * np.pi * f * r * t * (1 + 0.004 * np.exp(-t / 0.03))) * np.exp(-t / d)
    y *= 1 + 0.35 * np.sin(2 * np.pi * 11 * t) * np.exp(-t / 0.5); k = int(0.03 * SR); y[:k] += hp(noise(0.03, 'white', seed=5), 1200)[:k] * np.linspace(2.2, 0, k)
    y += 1.4 * np.sin(2 * np.pi * 92 * t) * np.exp(-t / 0.07)
    return reverb(sat(y * 0.5, 1.4), 0.9, 0.14) * vel


def flush(dur=2.1, vel=1.0):
    t = T(dur); n = len(t); x = noise(dur, 'white', seed=61)[:n]; g = t / dur
    a = bp(x, 500, 3600) * np.clip(t / 0.16, 0, 1) * np.exp(-np.clip(t - 0.75, 0, None) / 0.42)
    ph = np.cumsum(13 - 8 * g) / SR; gur = bp(x, 180, 760) * (0.5 + 0.5 * np.sin(2 * np.pi * ph)) ** 2 * np.clip((t - 0.5) / 0.5, 0, 1) * np.clip((dur - t) / 0.4, 0, 1) * 2.4
    y = a + gur; k = T(0.05); y[:len(k)] += np.sin(2 * np.pi * 420 * k) * np.exp(-k / 0.008) * 1.5
    return reverb(np.stack([y, np.roll(y, 380)]), 1.0, 0.16) * vel


def prop(dur=1.5, vel=1.0):
    """a small plane passing overhead"""
    t = T(dur); g = t / dur; f = 104 * (1.1 - 0.2 / (1 + np.exp(-(g - 0.5) * 9))); ph = np.cumsum(f) / SR
    y = (2 * (ph % 1) - 1) + 0.6 * np.sign(np.sin(2 * np.pi * ph * 0.5)) + 0.5 * noise(dur, 'pink', seed=62)[:len(t)]; y = lp(y, 1500) * (0.62 + 0.38 * np.sin(2 * np.pi * 27 * t)); e = 0.25 + 0.75 * np.exp(-((g - 0.5) / 0.3) ** 2)
    y = y * e * np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.3); r = np.clip(g, 0, 1)
    return np.stack([y * np.cos(r * np.pi / 2) ** 0.7, y * np.sin(r * np.pi / 2 + 1e-6) ** 0.7]) * vel


def smash(vel=1.0):
    """a window frame leaves the wall"""
    out = np.zeros((2, int(1.5 * SR))); r = np.random.default_rng(63)
    for i, (t0, lo, hi, d) in enumerate(((0, 260, 2600, .05), (.03, 500, 4200, .04), (.075, 350, 3000, .06))): k = T(0.25); place(out, pan(bp(noise(0.25, 'white', seed=64 + i), lo, hi)[:len(k)] * np.exp(-k / d) * 1.5, (i - 1) * 0.3), t0)
    k = T(0.3); place(out, pan(np.sin(2 * np.pi * 74 * k) * np.exp(-k / 0.07) * 1.5, 0), 0)
    for i in range(34): f = float(r.uniform(2400, 8800)); d = float(r.uniform(.03, .2)); k = T(d * 4); place(out, pan((np.sin(2 * np.pi * f * k) + 0.5 * np.sin(2 * np.pi * f * 1.52 * k)) * np.exp(-k / d) * float(r.uniform(.08, .3)), float(r.uniform(-.9, .9))), 0.02 + float(r.exponential(0.17)))
    return reverb(out, 0.8, 0.12) * vel


def burp(vel=1.0, dur=0.5):
    t = T(dur); n = len(t); g = t / dur; r = np.random.default_rng(65); jit = lp(r.standard_normal(n), 30); jit /= np.max(np.abs(jit)) + 1e-9
    f = (82 + 34 * np.sin(np.pi * g * 0.9)) * (1 + 0.12 * jit); ph = np.cumsum(f) / SR; y = 2 * (ph % 1.0) - 1; y = y * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t))
    y = bp(y, 280, 620) * 1.6 + bp(y, 820, 1250) * 1.1 + lp(y, 200) * 0.5
    return sat(y * 1.6, 1.5) * np.minimum(1, t / 0.03) * np.clip((dur - t) / 0.16, 0, 1) * vel


def gulp(vel=1.0):
    out = np.zeros(int(0.36 * SR))
    for t0, d, a, b, g in ((0, .07, 210, 430, .8), (.085, .13, 330, 105, 1.0)): k = T(d); f = a * (b / a) ** (k / d); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(k / d, 0, 1)) ** 0.6 * g; o = int(t0 * SR); out[o:o + len(y)] += y
    return lp(out, 1600) * vel


def pour(dur=0.9, vel=1.0):
    """water into a glass, the pitch climbs as it fills"""
    t = T(dur); n = len(t); y = bp(noise(dur, 'white', seed=66)[:n], 900, 5200) * 0.22; r = np.random.default_rng(67)
    for i in range(int(dur * 70)): t0 = float(r.uniform(0, dur - 0.06)); f = float(r.uniform(520, 1100)) * (1 + 0.9 * t0 / dur); k = T(0.05); o = int(t0 * SR); m = min(len(k), n - o); y[o:o + m] += (np.sin(2 * np.pi * f * k * (1 + 2.2 * k)) * np.exp(-k / 0.012))[:m] * float(r.uniform(.2, .8))
    return y * np.minimum(1, t / 0.04) * np.clip((dur - t) / 0.12, 0, 1) * vel


def buzzer(dur=0.55, vel=1.0):
    t = T(dur); y = np.sign(np.sin(2 * np.pi * 116 * t)) + np.sign(np.sin(2 * np.pi * 123.5 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 58 * t))
    return lp(y, 2400) * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.03) * vel * 0.4


def scribble(dur=0.24, vel=1.0):
    """a red marker draws a circle"""
    t = T(dur); g = t / dur; y = bp(noise(dur, 'white', seed=68)[:len(t)], 1500, 5200) * (0.5 + 0.5 * np.sin(np.pi * g * 2.2) ** 2); f = 1500 + 900 * np.sin(np.pi * g * 1.6); y += 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return y * np.sin(np.pi * np.clip(g, 0, 1)) ** 0.5 * vel


SFX.update({'bleep': lambda: normalize(bleep(), 0.6), 'clang': lambda: normalize(clang(), 0.9), 'flush': lambda: normalize(flush(), 0.8), 'prop': lambda: normalize(prop(), 0.7), 'smash': lambda: normalize(smash(), 0.9),
            'burp': lambda: normalize(burp(), 0.8), 'gulp': lambda: normalize(gulp(), 0.8), 'pour': lambda: normalize(pour(), 0.7), 'buzzer': lambda: normalize(buzzer(), 0.7), 'scribble': lambda: normalize(scribble(), 0.6)})


# ---------------- Honesty Gulch: fire, a horse, a banjo, a drill, a long way down ----------------
def ignite(dur=1.0, vel=1.0):
    """fwoosh: a pair of trousers catches fire"""
    t = T(dur); n = len(t); x = noise(dur, 'white', seed=71)[:n]; b = noise(dur, 'brown', seed=72)[:n]; b = b / (np.max(np.abs(b)) + 1e-9)
    e = np.where(t < 0.11, (t / 0.11) ** 1.6, np.exp(-(t - 0.11) / 0.24)); y = bp(x, 260, 1500) * e * 1.5 + bp(x, 1500, 5200) * np.where(t < 0.09, (t / 0.09) ** 2.2, np.exp(-(t - 0.09) / 0.1)) * 1.0 + lp(b, 300) * np.minimum(1, t / 0.05) * np.exp(-t / 0.34) * 1.6
    y *= 1 + 0.35 * lp(noise(dur, 'white', seed=73)[:n], 26) * 6; k = T(0.3); y[:len(k)] += np.sin(2 * np.pi * np.cumsum(92 * 2 ** (-k * 3)) / SR) * np.exp(-k / 0.09) * 1.0; r = np.random.default_rng(74)
    for i in range(26): t0 = 0.12 + float(r.uniform(0, dur - 0.2)); o = int(t0 * SR); c = T(0.012); a = float(r.uniform(.1, .5)) * np.exp(-t0 / 0.6); y[o:o + len(c)] += a * np.sin(2 * np.pi * float(r.uniform(1400, 4200)) * c) * np.exp(-c / 0.0025)
    return np.stack([y, np.roll(y, 260)]) * np.clip((dur - t) / 0.12, 0, 1) * vel


def flame(dur=1.6, vel=1.0):
    """a steady fire"""
    t = T(dur); n = len(t); x = noise(dur, 'white', seed=75)[:n]; b = noise(dur, 'brown', seed=76)[:n]; b = b / (np.max(np.abs(b)) + 1e-9); w = 1 + 5 * lp(noise(dur, 'white', seed=77)[:n], 18)
    y = (bp(x, 180, 900) * 0.7 + lp(b, 260) * 1.2) * np.clip(w, 0.3, 1.9); r = np.random.default_rng(78)
    for i in range(int(dur * 34)): o = int(float(r.uniform(0, dur - 0.05)) * SR); c = T(0.014); y[o:o + len(c)] += float(r.uniform(.1, .7)) * np.sin(2 * np.pi * float(r.uniform(1100, 3900)) * c) * np.exp(-c / 0.0028)
    return np.stack([y, np.roll(y, 410)]) * np.minimum(1, t / 0.08) * np.clip((dur - t) / 0.35, 0, 1) * vel


def whinny(vel=1.0, dur=1.05):
    """a horse who has an opinion"""
    t = T(dur); n = len(t); g = t / dur; tr = 13.5 - 3 * g; am = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(tr) / SR); f = (640 + 760 * np.exp(-((g - 0.16) / 0.2) ** 2) - 220 * g) * (1 + 0.07 * (am - 0.5)); ph = np.cumsum(f) / SR
    y = 2 * (ph % 1.0) - 1 + 0.5 * np.sin(2 * np.pi * ph * 0.5); y = bp(y, 700, 1500) * 1.2 + bp(y, 1900, 3200) * 0.8 + bp(noise(dur, 'white', seed=79)[:n], 1200, 4200) * 0.12
    e = np.minimum(1, t / 0.04) * np.clip((dur - t) / 0.3, 0, 1) * (0.25 + 0.75 * am ** 1.4); s = T(0.32); z = bp(noise(0.32, 'white', seed=80)[:len(s)], 160, 900) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * s))) * np.sin(np.pi * s / 0.32) * 0.9
    out = np.zeros(n + int(0.2 * SR)); out[:n] += y * e; o = n - int(0.14 * SR); out[o:o + len(s)] += z[:len(out) - o]
    return reverb(out, 0.7, 0.12) * vel


def banjo_lick(vel=1.0):
    """a banjo comments"""
    out = np.zeros(int(1.0 * SR))
    for i, (tt, f, g) in enumerate(((0, 392, .8), (.07, 493.9, .7), (.14, 587.3, .8), (.21, 784, 1), (.36, 587.3, .8), (.36, 784, 1), (.36, 392, .9))):
        y = pluck(f, 0.42, 1.0, damp=0.9905, bright=0.98, seed=7 + i); y = (hp(y, 230) + 0.7 * bp(y, 1500, 5200)) * g; o = int(tt * SR); m = min(len(y), len(out) - o); out[o:o + m] += y[:m]
    return reverb(sat(out * 1.4, 1.3), 0.5, 0.08) * vel


def drill(dur=1.2, vel=1.0):
    """a very large dentist's drill that is not sure about this"""
    t = T(dur); n = len(t); g = t / dur; f = 210 + 250 * np.clip(g / 0.3, 0, 1) + 130 * np.clip((g - 0.62) / 0.2, 0, 1) + 9 * np.sin(2 * np.pi * 9 * t); ph = np.cumsum(f) / SR
    y = 0.7 * (2 * (ph % 1) - 1) + 0.5 * np.sign(np.sin(2 * np.pi * ph * 3.02)) + 0.35 * np.sin(2 * np.pi * ph * 7); y = bp(y, 380, 5200) * (0.8 + 0.2 * np.sin(2 * np.pi * 31 * t))
    return y * np.minimum(1, t / 0.05) * np.clip((dur - t) / 0.15, 0, 1) * vel


def plummet(dur=0.8, vel=1.0):
    """the long whistle of somebody coming home"""
    t = T(dur); g = t / dur; f = 2300 * (430 / 2300) ** (g ** 1.15) * (1 + 0.012 * np.sin(2 * np.pi * 9 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.12 * bp(noise(dur, 'white', seed=81)[:len(t)], 900, 4000)
    return reverb(y * np.minimum(1, t / 0.03) * np.clip((dur - t) / 0.05, 0, 1) * (0.5 + 0.5 * g), 0.5, 0.1) * vel


def spur(vel=1.0):
    """one step in cowboy boots"""
    out = np.zeros((2, int(0.4 * SR))); k = T(0.12); place(out, pan(np.sin(2 * np.pi * 86 * k) * np.exp(-k / 0.03) * 1.2 + bp(noise(0.12, 'white', seed=82)[:len(k)], 300, 1500) * np.exp(-k / 0.02) * 0.6, 0), 0); r = np.random.default_rng(83)
    for i in range(5): f = float(r.uniform(3800, 7200)); d = T(0.2); place(out, pan((np.sin(2 * np.pi * f * d) + 0.4 * np.sin(2 * np.pi * f * 1.51 * d)) * np.exp(-d / 0.05) * 0.3, float(r.uniform(-.4, .4))), 0.03 + i * 0.022)
    return out * vel


SFX.update({'ignite': lambda: normalize(ignite(), 0.9), 'flame': lambda: normalize(flame(), 0.7), 'whinny': lambda: normalize(whinny(), 0.8), 'banjo': lambda: normalize(banjo_lick(), 0.8), 'drill': lambda: normalize(drill(), 0.6), 'plummet': lambda: normalize(plummet(), 0.7), 'spur': lambda: normalize(spur(), 0.7)})


# ---------------------------------------------------------------- episode 30 (the giant red button)
def honk(vel=1.0, f=196.0, d1=0.2, d2=0.34, big=0.0):
    """a clown horn: squeeze (HOONK) and let go (a short, lower 'onk'). big > 0 makes it as large as a hill"""
    def reed_part(f0, f1, d, seed):
        t = T(d); n = len(t); g = t / d; fr = (f0 + (f1 - f0) * g) * (1 + 0.018 * np.sin(2 * np.pi * 29 * t)); ph = 2 * np.pi * np.cumsum(fr) / SR
        y = np.zeros(n)
        for k in range(1, 26): y += np.sin(k * ph + 0.3 * k) / k ** 0.62 * (1.0 if k % 2 else 0.72)
        r = np.random.default_rng(seed); y *= 1 + 0.16 * lp(r.standard_normal(n), 900)
        s = 1 - 0.42 * min(1, big); out = bp(y, 420 * s, 900 * s) * 1.5 + bp(y, 1150 * s, 1900 * s) * 1.15 + bp(y, 2500 * s, 3500 * s) * 0.5 + 0.2 * lp(y, 400 * s)
        return sat(out / (np.max(np.abs(out)) + 1e-9) * 2.6, 1.5) * np.minimum(1, t / 0.007) * np.clip((d - t) / 0.035, 0, 1)
    a = reed_part(f * 0.94, f * 1.05, d1, 3); b = reed_part(f * 0.8, f * 0.66, d2, 4) * 0.8; gap = int((0.022 + 0.03 * big) * SR); out = np.concatenate([a, np.zeros(gap), b, np.zeros(int(0.25 * SR))])
    if big: t = np.arange(len(out)) / SR; out = out + sat(np.sin(2 * np.pi * (f / 4) * t) * 2, 1.4) * np.exp(-t / 0.8) * 0.5 * big
    return reverb(out, 0.4 + 2.2 * big, 0.09 + 0.2 * big) * vel


def coo(vel=1.0, f=330.0, n=2):
    """a pigeon: 'coo-coo-roo', round and a little silly"""
    out = np.zeros(int(1.25 * SR)); t0 = 0.0
    for k in range(n):
        for d, a, b in ((0.13, 0.92, 1.02), (0.24, 1.06, 0.86)):
            t = T(d); g = t / d; fr = f * (a + (b - a) * g) * (1 + 0.035 * np.sin(2 * np.pi * 25 * t)); ph = 2 * np.pi * np.cumsum(fr) / SR
            y = (np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)) * (0.65 + 0.35 * np.sin(2 * np.pi * 25 * t)) * np.sin(np.pi * np.clip(g, 0, 1)) ** 0.6; i = int(t0 * SR); out[i:i + len(y)] += y; t0 += d + 0.03
        t0 += 0.12
    return reverb(out, 0.6, 0.14) * vel


def creak(vel=1.0, d=0.5, f0=95, f1=170, seed=9):
    """something heavy and springy gives way a little"""
    t = T(d); n = len(t); g = t / d; r = np.random.default_rng(seed); fr = f0 * (f1 / f0) ** g * (1 + 0.12 * np.sin(2 * np.pi * 3.1 * t)); ph = np.cumsum(fr) / SR; p = (ph % 1.0); y = np.exp(-p * 9) - 0.12; y = y * (1 + 0.5 * lp(r.standard_normal(n), 60))
    y = bp(y, 380, 760) * 1.2 + bp(y, 1100, 1900) * 0.8 + bp(y, 2600, 3600) * 0.35
    return reverb(y * np.sin(np.pi * np.clip(g, 0, 1)) ** 0.5, 0.5, 0.12) * vel


def teeth(vel=1.0, d=0.8):
    """chattering teeth"""
    out = np.zeros(int((d + 0.1) * SR))
    for k in range(int(d * 15)):
        n = int(0.018 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * (1500 + 260 * (k % 3)) * t) * np.exp(-t / 0.004) + 0.4 * hp(noise(0.02, seed=k), 2500)[:n] * np.exp(-t / 0.002); i = int(k / 15 * SR); out[i:i + n] += y * (0.8 + 0.2 * (k % 2))
    return reverb(out, 0.3, 0.08) * vel


def bigbreath(vel=1.0, d=0.95):
    """a hill breathes in: ah ... AH"""
    t = T(d); g = t / d; x = noise(d, 'pink', seed=71)[:len(t)]; y = sweep_filter(x, 260, 2400)[:len(t)] * g ** 1.4; f = 82 * 2 ** (g * 5 / 12); v = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in range(1, 9)); y = y * 1.2 + bp(v, 500, 1200) * 0.7 * g ** 1.2
    return reverb(y * np.clip((d - t) / 0.03, 0, 1), 1.6, 0.25) * vel


def rock_open(vel=1.0):
    """two hills lift: a stone rumble that ends in two wet pops"""
    d = 0.75; t = T(d); y = lp(noise(d, 'brown', seed=72)[:len(t)], 240) * 2.2 * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.2, 0, 1); y += bp(noise(d, seed=73)[:len(t)], 500, 1800) * 0.25 * np.exp(-((t - .3) / .14) ** 2)
    for t0, f in ((0.34, 210), (0.42, 170)): n = int(0.12 * SR); q = np.arange(n) / SR; i = int(t0 * SR); y[i:i + n] += np.sin(2 * np.pi * (f * q + f * 5 * q * q)) * np.exp(-q / 0.03) * 1.1
    return reverb(sat(y, 1.3), 1.2, 0.2) * vel


SFX.update({'honk': lambda: normalize(honk(), 0.9), 'honk2': lambda: normalize(honk(f=174, d1=0.24, d2=0.4, big=0.12), 0.9), 'honk_s': lambda: normalize(honk(f=370, d1=0.09, d2=0.13), 0.6),
            'honk_giant': lambda: normalize(honk(f=98, d1=0.62, d2=0.72, big=1.0), 0.95), 'honk_big': lambda: normalize(honk(f=124, d1=0.42, d2=0.55, big=0.55), 0.95),
            'coo': lambda: normalize(coo(), 0.6), 'coo_low': lambda: normalize(coo(f=128, n=1), 0.8), 'creak': lambda: normalize(creak(), 0.7), 'creak_big': lambda: normalize(creak(d=0.8, f0=52, f1=95), 0.85), 'teeth': lambda: normalize(teeth(), 0.6), 'bigbreath': lambda: normalize(bigbreath(), 0.8), 'hillopen': lambda: normalize(rock_open(), 0.95)})


def pigeonpops(n=10, gap=0.075, vel=1.0):
    """ten pigeons land one by one, each a little higher"""
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        f = 300 * 2 ** (k * 1.6 / 12); d = 0.09; t = T(d); y = np.sin(2 * np.pi * (f * t + f * 3.2 * t * t)) * np.exp(-t / 0.026) + 0.25 * bp(noise(d, seed=90 + k)[:len(t)], 900, 4200) * np.exp(-t / 0.012); i = int(k * gap * SR); out[i:i + len(y)] += y * (0.75 + 0.03 * k)
    return reverb(out, 0.4, 0.1) * vel


def footsteps(n=5, gap=0.25, vel=1.0):
    """small shoes on stone, alone at night"""
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        d = 0.1; t = T(d); y = np.sin(2 * np.pi * (150 - 20 * (k % 2)) * t) * np.exp(-t / 0.018) + bp(noise(d, seed=120 + k)[:len(t)], 700, 3000) * np.exp(-t / 0.01) * 0.6; i = int(k * gap * SR); out[i:i + len(y)] += y * (1.0 if k % 2 else 0.8)
    return reverb(out, 1.3, 0.28) * vel


def leaves(d=1.0, vel=1.0):
    """a whole curtain of frozen leaves lets go of a sign"""
    t = T(d); n = len(t); r = np.random.default_rng(131); y = np.zeros(n)
    for k in range(110):
        i = int(min(d - .06, abs(r.normal(0.16, 0.2))) * SR); L = min(n - i, int(r.uniform(.01, .045) * SR)); y[i:i + L] += hp(noise(0.05, seed=140 + k), r.uniform(1400, 3800))[:L] * np.hanning(L) * r.uniform(.2, 1)
    y += bp(noise(d, 'pink', seed=132)[:n], 400, 2200) * np.exp(-((t - .18) / .16) ** 2) * 1.1
    return reverb(y, 0.7, 0.14) * vel


def chew_giant(vel=1.0):
    """the second half of a sneeze, as big as a hill: the voice, a blast of air and a thud"""
    y = np.asarray(yell('Ahhh... CHEW!', 'am_onyx', 0.62)); y = y if y.ndim == 2 else np.stack([y, y]); y = y[:, int(0.655 * SR):]; y = y / (np.max(np.abs(y)) + 1e-9); n = int(1.7 * SR); out = np.zeros((2, n)); out[:, :min(n, y.shape[1])] += sat(y[:, :n] * 1.8, 1.3)
    t = np.arange(n) / SR; air = bp(noise(1.71, 'pink', seed=151)[:n], 300, 4200) * np.minimum(1, t / 0.02) * np.exp(-t / 0.32) * 1.7; b = boom(1.7, 90, 28, 1.0, 0.6)[0][:n]; out += np.stack([air, np.roll(air, 260)]); out[:, :len(b)] += b * 0.8
    return reverb(out, 2.0, 0.22) * vel


def flipcount(vel=1.0):
    """a split-flap counter: two digits roll over and lock"""
    out = np.zeros(int(0.5 * SR))
    for t0, g, f in ((0.0, .7, 1900), (0.05, .6, 2300), (0.1, 1.0, 1500)): d = 0.05; t = T(d); y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.004) + bp(noise(d, seed=int(f))[:len(t)], 800, 5000) * np.exp(-t / 0.007); i = int(t0 * SR); out[i:i + len(y)] += y * g
    return reverb(out, 0.4, 0.1) * vel


SFX.update({'pigeonpops': lambda: normalize(pigeonpops(), 0.8), 'footsteps': lambda: normalize(footsteps(), 0.5), 'leaves': lambda: normalize(leaves(), 0.8), 'chew': lambda: normalize(chew_giant(), 0.95), 'flipcount': lambda: normalize(flipcount(), 0.8)})


# ---------------------------------------------------------------- Keyboard Town
def keychunk(f=74, d=0.9, up=0.36, big=1.0, vel=1.0):
    """a key as big as a square goes down (ka-CHUNK) and comes back up (clack)"""
    out = np.zeros(int((d + 0.4) * SR))
    for t0, g, ff, br in ((0.0, .45, f * 3.1, 2600), (0.035, 1.0, f, 1500), (up, .42, f * 2.4, 3200)):
        t = T(0.5); y = np.sin(2 * np.pi * (ff * t + ff * 0.5 * (1 - np.exp(-t * 26)) / 26 * 1.6)) * np.exp(-t / (0.10 * big + 0.02)) * 1.1; y += bp(noise(0.5, seed=int(ff) + 3)[:len(t)], 300, br) * np.exp(-t / 0.018) * 1.3
        for q, a in ((1130, .22), (1870, .14), (2710, .08)): y += a * np.sin(2 * np.pi * q * (f / 74) ** 0.4 * t) * np.exp(-t / 0.03)
        i = int(t0 * SR); e = min(len(y), len(out) - i); out[i:i + e] += sat(y, 1.4)[:e] * g
    return reverb(out, 1.1, 0.16) * vel


def poof(vel=1.0, seed=211):
    """something big disappears: a soft burst of air, crumpled paper, and the lid of the bin"""
    d = 0.8; t = T(d); n = len(t); y = bp(noise(d, 'pink', seed=seed)[:n], 160, 1500) * np.minimum(1, t / 0.006) * np.exp(-t / 0.11) * 2.4 + np.sin(2 * np.pi * (120 * t - 60 * t * t)) * np.exp(-t / 0.07) * 0.8; r = np.random.default_rng(seed)
    for k in range(16): i = int((0.05 + abs(r.normal(0, .09))) * SR); L = int(r.uniform(.008, .03) * SR); y[i:i + L] += hp(noise(0.04, seed=seed + k), r.uniform(1500, 4000))[:L] * np.hanning(L) * r.uniform(.3, .9)
    m = int(0.30 * SR); q = t[:n - m]; y[m:] += (np.sin(2 * np.pi * 1420 * q) * .5 + np.sin(2 * np.pi * 2310 * q) * .35 + np.sin(2 * np.pi * 3590 * q) * .2) * np.exp(-q / 0.05) * 0.55
    return reverb(y, 0.8, 0.16) * vel


def rattle(d=0.30, vel=1.0):
    """a plastic cap shakes in its socket"""
    out = np.zeros(int((d + 0.15) * SR))
    for k in range(int(d * 34)): t = T(0.03); y = np.sin(2 * np.pi * (900 + 230 * (k % 3)) * t) * np.exp(-t / 0.004) + bp(noise(0.03, seed=230 + k)[:len(t)], 900, 4200) * np.exp(-t / 0.004); i = int(k / 34 * SR); out[i:i + len(y)] += y * (0.5 + 0.5 * k / (d * 34))
    return reverb(out, 0.3, 0.08) * vel


def capoff(vel=1.0):
    """a key cap flies off: tock, a spring, and a whirl"""
    d = 0.75; t = T(d); y = np.sin(2 * np.pi * (520 * t + 700 * t * t)) * np.exp(-t / 0.035) * 1.2 + bp(noise(d, seed=251)[:len(t)], 700, 3800) * np.exp(-t / 0.008) * 1.4
    f = 330 * 2 ** (1.5 * t / d); y += np.sin(2 * np.pi * np.cumsum(f * (1 + 0.10 * np.sin(2 * np.pi * 23 * t))) / SR) * np.exp(-t / 0.26) * np.minimum(1, t / 0.02) * 0.6
    y += bp(noise(d, 'pink', seed=252)[:len(t)], 500, 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) ** 2 * np.exp(-((t - .28) / .16) ** 2) * 0.7
    return reverb(y, 0.7, 0.14) * vel


def scurry(d=1.0, vel=1.0):
    """tiny plastic feet, very fast"""
    out = np.zeros(int((d + 0.12) * SR)); n = int(d * 22)
    for k in range(n): t = T(0.03); y = np.sin(2 * np.pi * (2100 + 380 * (k % 4) + 500 * k / n) * t) * np.exp(-t / 0.003) + hp(noise(0.03, seed=270 + k)[:len(t)], 2500) * np.exp(-t / 0.002) * 0.6; i = int(k / 22 * SR); out[i:i + len(y)] += y * (0.7 + 0.3 * (k % 2))
    return reverb(out, 0.3, 0.09) * vel


def bonk(vel=1.0):
    """a computer that is very sure about it: two square tones down"""
    out = np.zeros(int(0.6 * SR))
    for t0, f in ((0, 311.1), (0.14, 207.7)): t = T(0.26); y = lp(np.sign(np.sin(2 * np.pi * f * t)), 2600) * np.minimum(1, t / 0.004) * np.exp(-t / 0.11); i = int(t0 * SR); out[i:i + len(y)] += y
    return reverb(out, 0.5, 0.1) * vel


def firework(seed=0, whistle_up=True, vel=1.0):
    """a rocket, a bang, a crackle"""
    w = 0.26 if whistle_up else 0.0; d = w + 1.3; t = T(d); n = len(t); y = np.zeros(n)
    if w: q = T(w); f = 900 + 1500 * (q / w) ** 0.8 + 120 * seed; k = int(w * SR); y[:k] += (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.22 + bp(noise(w, seed=300 + seed)[:len(q)], 900, 3800) * 0.20)[:k] * np.minimum(1, q / 0.04)[:k]
    i = int(w * SR); q = t[:n - i]; f0 = 92 - 9 * seed; y[i:] += np.sin(2 * np.pi * (f0 * q + 60 * (1 - np.exp(-q * 18)) / 18)) * np.exp(-q / 0.16) * 1.3 + bp(noise(d, seed=310 + seed)[:n - i], 180, 2600) * np.exp(-q / 0.09) * 1.5; r = np.random.default_rng(320 + seed)
    for k in range(70): j = i + int((0.16 + abs(r.normal(.2, .22))) * SR); L = int(r.uniform(.002, .007) * SR); e = min(L, n - j); y[j:j + max(0, e)] += hp(noise(0.02, seed=330 + k), 2500)[:max(0, e)] * r.uniform(.15, .55)
    return reverb(y, 1.6, 0.24) * vel


def pile(n=9, gap=0.07, vel=1.0):
    """nine people land on each other"""
    out = np.zeros(int((n * gap + 0.6) * SR)); r = np.random.default_rng(401)
    for k in range(n): t = T(0.3); f = 96 + r.uniform(-14, 22); y = np.sin(2 * np.pi * (f * t + 40 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t / 0.06) * 1.2 + bp(noise(0.3, 'pink', seed=402 + k)[:len(t)], 200, 1400) * np.exp(-t / 0.03) * 1.5; i = int(k * gap * SR); out[i:i + len(y)] += y * r.uniform(.75, 1)
    return reverb(sat(out, 1.2), 0.7, 0.14) * vel


def fump(vel=1.0, f=170):
    """a hat lands on a hat"""
    t = T(0.25); y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.03) + bp(noise(0.25, 'pink', seed=int(f))[:len(t)], 250, 1800) * np.exp(-t / 0.028) * 1.6
    return reverb(y, 0.4, 0.1) * vel


SFX.update({'keychunk': lambda: normalize(keychunk(), 0.95), 'keyslam': lambda: normalize(keychunk(48, 1.2, 0.0, 1.8), 0.95), 'keyclick': lambda: normalize(keychunk(210, 0.3, 0.09, 0.2), 0.7), 'poof': lambda: normalize(poof(), 0.85), 'rattle': lambda: normalize(rattle(), 0.7), 'capoff': lambda: normalize(capoff(), 0.85),
            'scurry': lambda: normalize(scurry(), 0.55), 'bonk': lambda: normalize(bonk(), 0.6), 'fw1': lambda: normalize(firework(0), 0.9), 'fw2': lambda: normalize(firework(1), 0.85), 'fw3': lambda: normalize(firework(2, False), 0.9), 'pile': lambda: normalize(pile(), 0.95),
            'fump': lambda: normalize(fump(), 0.7), 'fump2': lambda: normalize(fump(f=215), 0.7), 'fump3': lambda: normalize(fump(f=270), 0.7)})


# ---------------- everything you draw comes to life: crayons, paper, a whale, a kiss, a dragon with an upset stomach ----------------
def crayon(dur=0.8, rate=13.0, vel=1.0, seed=501):
    """a wax crayon that goes back and forth on paper"""
    t = T(dur); n = len(t); g = np.abs(np.sin(np.pi * rate / 2 * t)) ** 0.7; y = bp(noise(dur, 'white', seed=seed)[:n], 900, 3800) * g + bp(noise(dur, 'pink', seed=seed + 1)[:n], 240, 900) * g * 0.8
    return y * np.minimum(1, t / 0.02) * np.clip((dur - t) / 0.04, 0, 1) * vel


def pageflip(vel=1.0, seed=511, dur=0.34):
    """a big sheet of paper is turned"""
    t = T(dur); n = len(t); g = t / dur; r = np.random.default_rng(seed); y = bp(noise(dur, 'white', seed=seed)[:n], 700, 6500) * np.sin(np.pi * g) ** 1.4 * (0.55 + 0.45 * np.sin(2 * np.pi * (18 + 40 * g) * t))
    for _ in range(9): i = int(r.uniform(.05, .8) * n); k = min(int(.006 * SR), n - i); y[i:i + k] += hp(noise(.02, seed=seed + 3), 1800)[:k] * r.uniform(.3, .9)
    return y * vel


def whale_call(vel=1.0, dur=1.25):
    t = T(dur); g = t / dur; f = 190 * 2 ** (1.35 * np.sin(np.pi * np.clip(g * 1.15, 0, 1)) - 0.5 * g) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.minimum(1, t / 0.06) * np.clip((dur - t) / 0.4, 0, 1); return reverb(y, 1.6, 0.35) * vel


def kiss(vel=1.0):
    t = T(0.30); f = 900 + 2600 * (t / 0.2) ** 2; y = bp(noise(0.30, 'white', seed=521)[:len(t)], 1400, 5200) * np.clip(t / 0.18, 0, 1) ** 2 * (t < 0.19) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * (t < 0.19) * np.clip(t / 0.19, 0, 1) ** 2 * 0.35
    k = T(0.10); p_ = np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-k * 26) + 260) / SR) * np.exp(-k / 0.018) * 1.4; i = int(0.19 * SR); m = min(len(p_), len(y) - i); y[i:i + m] += p_[:m]; return reverb(y, 0.5, 0.12) * vel


def slower(y, k):
    """the same sound from a much bigger animal: k times slower and lower"""
    y = np.asarray(y); m = y if y.ndim == 1 else y.mean(axis=0); return np.interp(np.arange(0, len(m) - 1, 1 / k), np.arange(len(m)), m)


def vroom(vel=1.0, dur=0.85):
    t = T(dur); g = t / dur; f = 62 * 2 ** (1.5 * np.clip(g / 0.45, 0, 1) - 0.9 * np.clip((g - 0.55) / 0.45, 0, 1)); ph = np.cumsum(f) / SR; y = (2 * (ph % 1) - 1) + 0.6 * (2 * ((ph * 1.5) % 1) - 1) + 0.25 * noise(dur, 'white', seed=531)[:len(t)]
    return reverb(sat(lp(y, 1500) * 1.8, 1.8) * np.minimum(1, t / 0.03) * np.clip((dur - t) / 0.2, 0, 1), 0.6, 0.12) * vel


SFX.update({'crayon': lambda: normalize(crayon(), 0.7), 'crayon_s': lambda: normalize(crayon(0.34, 17), 0.7), 'flip': lambda: normalize(pageflip(), 0.7), 'whale': lambda: normalize(whale_call(), 0.8), 'kiss': lambda: normalize(kiss(), 0.8), 'vroom': lambda: normalize(vroom(), 0.8), 'moo_s': lambda: normalize(moo(dur=0.62), 0.8),
            'gulp_giant': lambda: normalize(reverb(slower(gulp(), 1.7), 0.8, 0.14), 0.9), 'burp_giant': lambda: normalize(reverb(slower(burp(dur=0.62), 1.45), 1.2, 0.2), 0.95), 'crunch_giant': lambda: normalize(reverb(slower(crunch(seed=541, dur=0.34, n_=9), 1.6), 0.9, 0.16), 0.95), 'burp_s': lambda: normalize(slower(burp(dur=0.40), 0.55), 0.7)})


# ---------------------------------------------------------------- the statue that only moves when nobody looks
def stonemove(vel=1.0, dur=0.50, seed=601, big=1.0):
    """tons of stone snap into a new pose while your eyes are shut: a short grind and one heavy thud"""
    t = T(dur); n = len(t); g = bp(noise(dur, 'brown', seed=seed)[:n], 160, 1500); g = g / (np.max(np.abs(g)) + 1e-9); r = np.random.default_rng(seed)
    e = np.where(t < 0.10, t / 0.10, np.exp(-(t - 0.10) / 0.05)); y = g * e * (0.62 + 0.38 * np.sign(np.sin(2 * np.pi * (46 + 120 * t) * t))) * 0.9; out = np.zeros(int(1.3 * SR)); out[:n] += y; b = boom(1.1, 104, 36, 1.0, 0.45)[0][:int(1.1 * SR)]; i = int(0.09 * SR); out[i:i + len(b)] += b * 1.05 * big
    for k in range(9): j = int((0.12 + r.uniform(0, .34)) * SR); m = int(0.016 * SR); out[j:j + m] += bp(noise(0.03, seed=seed + 5 + k)[:m], 900, 5200) * expdec(m, 0.003) * r.uniform(.12, .38)
    return reverb(np.stack([out, np.roll(out, 190)]), 1.0, 0.16) * vel


def lidclick(vel=1.0):
    """an eyelid, heard from the inside: a soft wet flick"""
    t = T(0.13); f = 300 * np.exp(-t * 11) + 95; y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.026) + bp(noise(0.13, 'pink', seed=611)[:len(t)], 700, 3600) * np.exp(-t / 0.010) * 1.2 + bp(noise(0.13, 'pink', seed=612)[:len(t)], 1500, 5200) * np.exp(-((t - 0.07) / 0.012) ** 2) * 0.35
    return y * vel


def gulls(vel=1.0, seed=621):
    """two seagulls"""
    out = np.zeros((2, int(1.7 * SR)))
    for i, (t0, d, f0, p) in enumerate(((0.0, .34, 1250, -.5), (.38, .24, 1180, -.4), (.66, .20, 1120, -.35), (.95, .32, 1420, .55), (1.30, .22, 1330, .5))):
        t = T(d); g = t / d; f = f0 * (1 + 0.42 * np.sin(np.pi * np.clip(g * 1.25, 0, 1)) - 0.16 * g); ph = 2 * np.pi * np.cumsum(f) / SR; y = (np.sin(ph) + .55 * np.sin(2 * ph) + .32 * np.sin(3 * ph)) * (1 + .35 * np.sin(2 * np.pi * 34 * t)) * np.sin(np.pi * g) ** .55; place(out, pan(y * .5, p), t0)
    return reverb(out, 1.5, 0.3) * vel


def shutters(vel=1.0, seed=631):
    """a whole street closes its window shutters"""
    out = np.zeros((2, int(1.1 * SR))); r = np.random.default_rng(seed)
    for i in range(9):
        t = T(0.12); f = r.uniform(280, 520); y = np.sin(2 * np.pi * f * t) * np.exp(-t / .013) + .6 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t / .007) + bp(noise(0.12, seed=seed + i)[:len(t)], 600, 4200) * np.exp(-t / .006) * .9; place(out, pan(y * r.uniform(.55, 1), r.uniform(-.8, .8)), i * .055 + r.uniform(0, .03))
    return reverb(out, 0.7, 0.16) * vel


def gush(vel=1.0, dur=1.15, seed=641):
    """a lot of water, all at once"""
    t = T(dur); n = len(t); w = bp(noise(dur, 'pink', seed=seed)[:n], 260, 5200); w = w / (np.max(np.abs(w)) + 1e-9); lo = lp(noise(dur, 'brown', seed=seed + 1)[:n], 300); lo = lo / (np.max(np.abs(lo)) + 1e-9); e = np.minimum(1, t / 0.16) * np.clip((dur - t) / 0.35, 0, 1); y = (w * (0.75 + .25 * np.sin(2 * np.pi * 9 * t + 2 * np.sin(2 * np.pi * 2.3 * t))) + lo * .8) * e; r = np.random.default_rng(seed)
    for _ in range(26): i = int(r.uniform(.05, .85) * n); m = int(.05 * SR); q = np.arange(m) / SR; f = r.uniform(420, 1500); k = min(m, n - i); y[i:i + k] += (np.sin(2 * np.pi * (f * q + f * 4 * q * q)) * np.exp(-q / .014))[:k] * r.uniform(.12, .34)
    return reverb(np.stack([y, np.roll(y, 310)]), 0.9, 0.16) * vel


SFX.update({'stonemove': lambda: normalize(stonemove(), 0.95), 'stonemove2': lambda: normalize(stonemove(seed=602, dur=0.42), 0.95), 'stonemove_s': lambda: normalize(stonemove(seed=603, dur=0.30, big=0.7), 0.85), 'lid': lambda: normalize(lidclick(), 0.8),
            'gulls': lambda: normalize(gulls(), 0.7), 'shutters': lambda: normalize(shutters(), 0.8), 'gush': lambda: normalize(gush(), 0.85)})


def _string(f, dur, seed, br=1.0):
    """one low piano string: slightly stretched partials, a hard hammer"""
    t = T(dur); r = np.random.default_rng(seed); y = np.zeros(len(t))
    for k in range(1, 15):
        fk = f * k * np.sqrt(1 + 0.0005 * k * k)
        if fk < 9000: y += np.sin(2 * np.pi * fk * t + r.uniform(0, 6)) * np.exp(-t / (1.5 / (0.6 + 0.42 * k))) * br ** k / k ** 0.85
    return y


def pianocrash(vel=1.0, seed=701):
    """a grand piano hits the street: wood, every string at once, a few last keys"""
    out = np.zeros((2, int(2.3 * SR))); r = np.random.default_rng(seed)
    for i, f in enumerate([41, 46, 52, 58, 65, 73, 87, 98, 110, 139, 155, 185, 208, 247, 311, 370, 466, 622]):
        y = _string(f * r.uniform(.985, 1.015), 2.0, seed + i, 0.94); place(out, pan(y / (np.max(np.abs(y)) + 1e-9) * r.uniform(.5, 1) * .34, r.uniform(-.7, .7)), r.uniform(0, .045))
    t = T(0.6); n = len(t); w = lp(noise(0.6, 'brown', seed=seed)[:n], 240); w /= np.max(np.abs(w)) + 1e-9; c = bp(noise(0.6, seed=seed + 1)[:n], 700, 5200); c /= np.max(np.abs(c)) + 1e-9
    place(out, pan(w * np.exp(-t / .13) * 1.5 + c * np.exp(-t / .05) * .8 + np.sin(2 * np.pi * (52 * t - 14 * t * t)) * np.exp(-t / .16) * 1.4, 0), 0)
    for i in range(14):
        q = T(0.09); f = r.uniform(300, 1500); y = np.sin(2 * np.pi * f * q) * np.exp(-q / .012) + bp(noise(0.09, seed=seed + 40 + i)[:len(q)], 900, 6000) * np.exp(-q / .008); place(out, pan(y * r.uniform(.12, .3), r.uniform(-.8, .8)), .06 + r.uniform(0, .55))
    for d, f in ((.86, 988), (1.12, 740), (1.50, 1245)): y = _string(f, 0.7, int(f), 0.7); place(out, pan(y / np.max(np.abs(y)) * .20, .25), d)
    return reverb(out, 1.3, 0.2) * vel


def zipper(dur=0.95, vel=1.0, seed=721):
    """a very long zipper, faster and higher towards the end"""
    t = T(dur); n = len(t); u = t / dur; ph = np.cumsum(46 + 120 * u ** 1.3) / SR; tick = np.exp(-(ph % 1.0) * 5.5); nz = noise(dur, seed=seed)[:n]; y = np.zeros(n); B = 24
    for i in range(B):
        a, b = i * n // B, (i + 1) * n // B; f = 1300 + 3300 * (i / B); w = np.clip(1 - np.abs((np.arange(n) - (a + b) / 2) / (n / B)), 0, 1); y += bp(nz, f * .72, f * 1.5) * w
    y /= np.max(np.abs(y)) + 1e-9; y = y * tick * np.minimum(1, t / .03) * np.clip((dur - t) / .03, 0, 1) + .25 * np.sin(2 * np.pi * np.cumsum(500 + 1500 * u) / SR) * tick * .5
    return reverb(np.stack([y, np.roll(y, 160)]), 0.4, 0.10) * vel


def meow(vel=1.0, dur=0.62, f0=560.0):
    """m-ee-a-ow: a buzzy voice through moving formants"""
    t = T(dur); n = len(t); u = t / dur; f = f0 * (1 + .42 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) - .20 * u) * (1 + .012 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(n)
    F1 = np.interp(u, [0, .12, .45, .8, 1], [320, 420, 1050, 700, 380]); F2 = np.interp(u, [0, .12, .45, .8, 1], [1500, 2700, 1900, 1200, 850])
    for k in range(1, 15):
        fk = f * k; g = np.exp(-((fk - F1) / 330) ** 2) + .8 * np.exp(-((fk - F2) / 420) ** 2) + .25 * np.exp(-((fk - 3900) / 700) ** 2) + .03; y += np.sin(k * ph) * g / k ** .35
    y *= np.minimum(1, t / .07) * np.clip((dur - t) / .16, 0, 1); return reverb(np.stack([y, np.roll(y, 90)]), 0.5, 0.12) * vel


SFX.update({'pianocrash': lambda: normalize(pianocrash(), 0.95), 'zipper': lambda: normalize(zipper(), 0.7), 'meow': lambda: normalize(meow(), 0.6), 'meow2': lambda: normalize(meow(f0=690.0, dur=0.45), 0.5)})


def croak(vel=1.0, big=0.0, two=True):
    """rib-bit: a throat that rattles through two resonances; big > 0 makes the frog as large as a bus"""
    k = 1 - 0.52 * min(1, big); st = 1 + 0.75 * big
    def part(d, r0, r1, f1, f2, seed):
        d = d * st; t = T(d); n = len(t); u = t / d; rate = (r0 + (r1 - r0) * u) * (1 - 0.40 * min(1, big)); x = (np.cumsum(rate) / SR) % 1.0; a = np.exp(-x * 4.2) * np.minimum(1, x / 0.03)
        w = np.cumsum((f1 * (1 + 0.22 * u)) * k * np.ones(n)) / SR; y = a * (np.sin(2 * np.pi * w) + 0.7 * np.sin(2 * np.pi * w * f2 / f1) + 0.25 * np.sin(2 * np.pi * w * 3.1)); y += a * bp(noise(d, seed=seed), 500 * k, 2600 * k)[:n] * 0.35
        return sat(y * 1.8, 1.4) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.45
    a = part(0.24, 46, 62, 430, 1180, 5); gap = np.zeros(int(0.045 * st * SR)); y = np.concatenate([a, gap, part(0.13, 70, 58, 640, 1500, 6) * 0.95]) if two else a
    if big: t = np.arange(len(y)) / SR; y = y + sat(np.sin(2 * np.pi * 52 * t) * 1.5, 1.2) * np.abs(lp(np.abs(y), 14)) * 0.9 * big
    return reverb(np.concatenate([y, np.zeros(int(0.15 * SR))]), 0.5 + 0.9 * big, 0.10 + 0.10 * big) * vel


def quack(vel=1.0, f=215.0, dur=0.22, big=0.0):
    """a rubbery nose voice that starts hard and falls; big > 0 for a duck of eleven metres"""
    t = T(dur); n = len(t); u = t / dur; k = 1 - 0.50 * min(1, big); fr = f * (1.16 - 0.34 * u + 0.05 * np.sin(2 * np.pi * 23 * t)); ph = np.cumsum(fr) / SR; y = 2 * (ph % 1.0) - 1; y = y * (0.72 + 0.28 * np.sin(2 * np.pi * ph * 0.5))
    o = bp(y, 780 * k, 1350 * k) * 1.7 + bp(y, 2100 * k, 3100 * k) * 1.1 + lp(y, 420 * k) * 0.35 + bp(noise(dur, seed=71), 900 * k, 3600 * k)[:n] * 0.12
    y = sat(o / (np.max(np.abs(o)) + 1e-9) * 2.4, 1.5) * np.minimum(1, t / 0.008) * np.clip((dur - t) / (0.30 * dur), 0, 1) ** 0.8
    if big: y = y + sat(np.sin(2 * np.pi * np.cumsum(fr * 0.5) / SR) * 2, 1.4) * np.exp(-t / 0.5) * 0.55 * big
    return reverb(np.concatenate([y, np.zeros(int((0.1 + 0.6 * big) * SR))]), 0.4 + 1.6 * big, 0.08 + 0.18 * big) * vel


def crinkle(vel=1.0, dur=1.0, seed=61, dens=130, up=0.0):
    """stiff plastic film: hundreds of tiny snaps in different sizes"""
    r = np.random.default_rng(seed); n = int(dur * SR); y = np.zeros((2, n))
    for t0 in np.sort(r.uniform(0, dur * 0.95, int(dens * dur))):
        if r.random() > (0.45 + 0.55 * np.sin(t0 * 21 + seed) ** 2) * (1 - up + up * t0 / dur + 0.15): continue
        L = int(r.uniform(0.0015, 0.010) * SR); i = int(t0 * SR); b = bp(r.standard_normal(L + 400), r.uniform(1400, 3200), r.uniform(5200, 13000))[200:200 + L] * expdec(L, L / SR / 3.2) * r.uniform(0.15, 1.0) ** 1.6; p = r.uniform(0.25, 0.75); m = min(L, n - i); y[0, i:i + m] += b[:m] * (1 - p); y[1, i:i + m] += b[:m] * p
    y += np.stack([bp(noise(dur, seed=seed + s), 3000, 9000)[:n] for s in (1, 2)]) * 0.012 * (0.5 + 0.5 * np.sin(np.arange(n) / SR * 26) ** 2)
    return reverb(y, 0.35, 0.08) * vel


def blowout(vel=1.0):
    """a party blower: it shoots out with a toot and rolls up again"""
    d = 0.42; t = T(d); n = len(t); f = np.interp(t, [0, .03, .13, .20, .38, d], [300, 470, 560, 520, 330, 290]); ph = 2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 31 * t))) / SR
    y = sum(np.sin(k * ph) / k ** .55 for k in range(1, 14)); y = sat(bp(y / np.max(np.abs(y)) * 2.4, 420, 4200), 1.4) * np.interp(t, [0, .012, .14, .20, .36, d], [0, 1, .9, .55, .30, 0]); y += bp(noise(d, seed=77), 1500, 7000)[:n] * np.interp(t, [0, .02, .13, .20, .30, d], [0, .5, .15, .10, .35, 0])
    for q in range(9): i = int((.21 + .019 * q) * SR); L = min(int(.004 * SR), n - i); y[i:i + L] += expdec(L, .001) * (.5 if q % 2 else -.5)
    return reverb(np.concatenate([y, np.zeros(int(.1 * SR))]), 0.4, 0.10) * vel


SFX.update({'croak': lambda: normalize(croak(), 0.75), 'croak_big': lambda: normalize(croak(big=0.8), 0.95), 'croak_low': lambda: normalize(croak(big=1.0, two=False), 0.9), 'quack': lambda: normalize(quack(), 0.7), 'quack_giant': lambda: normalize(quack(f=104.0, dur=0.95, big=1.0), 0.98),
            'crinkle': lambda: normalize(crinkle(), 0.6), 'crinkle_long': lambda: normalize(crinkle(dur=1.9, seed=62, dens=170, up=0.6), 0.7), 'blowout': lambda: normalize(blowout(), 0.8)})


# ---------------------------------------------------------------- the house that is still a baby
def _vowel(f0, dur, f1, f2, f3, seed=0, rough=0.0, breath=0.05):
    """a small voice: a buzzing source through three moving formants (f0, f1, f2, f3 are arrays over the whole length)"""
    n = len(f0); r = np.random.default_rng(seed); jit = 1 + 0.006 * lp(r.standard_normal(n), 30) * 8; ph = np.cumsum(f0 * jit) / SR; src = 2 * (ph % 1.0) - 1
    if rough: src = src * (1 - rough + rough * np.sign(np.sin(np.pi * ph)) * 0.5 + rough * 0.5)
    src = src + breath * r.standard_normal(n) * 2; out = np.zeros(n); B = 512; idx = np.arange(0, n + B, B)   # overlapping blocks, every block has its own filters
    w = np.hanning(2 * B); S = np.concatenate([np.zeros(B), src, np.zeros(2 * B)]); O = np.zeros(len(S)); fr = np.fft.rfftfreq(2 * B, 1 / SR)
    for i in idx:
        k = min(n - 1, i); H = sum(g / (1 + ((fr - f) / bw) ** 2) for f, bw, g in ((f1[k], 90, 1.0), (f2[k], 130, 0.75), (f3[k], 220, 0.42), (4600, 500, 0.12))) + 0.015
        seg = S[i:i + 2 * B]
        if len(seg) < 2 * B: break
        O[i:i + 2 * B] += np.fft.irfft(np.fft.rfft(seg * w) * H, 2 * B)
    return O[B:B + n]


def wail(vel=1.0):
    """a house cries for its pacifier: two long waaahs with a gasp between them"""
    def one(d, a, b, seed):
        t = T(d); n = len(t); u = t / d; f0 = np.interp(u, [0, .10, .22, .75, 1], [a * .72, a, b, b * .95, a * .72]) * (1 + 0.045 * np.sin(2 * np.pi * 8.5 * t) * np.clip((u - .15) / .2, 0, 1)); op = np.clip(t / 0.13, 0, 1)
        y = _vowel(f0, d, 480 + 560 * op, 900 + 700 * op, 3300 + 0 * t, seed, 0.28, 0.07); return y / (np.max(np.abs(y)) + 1e-9) * np.interp(u, [0, .05, .8, 1], [0, 1, .92, 0]) * (0.86 + 0.14 * np.sin(2 * np.pi * 8.5 * t))
    a = one(0.88, 395, 500, 811); b = one(0.70, 420, 545, 812); br = bp(noise(0.10, seed=813), 900, 4200)[:int(.10 * SR)] * np.hanning(int(.10 * SR)) * 0.35; y = np.concatenate([a, br, b]); t = np.arange(len(y)) / SR
    e = np.abs(lp(np.abs(y), 12)); y = sat(y * 1.5, 1.3) + 0.35 * sat(np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, .2, .88, 1.1, 1.68], [100, 125, 105, 132, 98])) / SR) * 2, 1.2) * e * 2
    return reverb(np.concatenate([y, np.zeros(int(0.5 * SR))]), 1.5, 0.22) * vel


def giggle(vel=1.0, n=6, seed=821):
    """a baby laughs"""
    y = np.zeros(int((0.15 * n + 0.25) * SR)); r = np.random.default_rng(seed)
    for i in range(n):
        d = 0.095 + 0.02 * r.random(); t = T(d); u = t / d; top = (640, 760, 820, 730, 640, 560)[i % 6]; f0 = top * (0.80 + 0.32 * np.sin(np.pi * u ** 0.7)); v = _vowel(f0, d, 980 + 0 * t, 1750 + 0 * t, 3500 + 0 * t, seed + i, 0.0, 0.16)
        v = v / (np.max(np.abs(v)) + 1e-9) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6 * (1 - 0.09 * i); k = int((0.143 * i + 0.01 * r.random()) * SR); y[k:k + len(v)] += v
    return reverb(y, 0.5, 0.12) * vel


def suck(vel=1.0):
    """rubber between two gums: squeak, squeak"""
    y = np.zeros(int(0.42 * SR))
    for k, (a, b, d) in enumerate(((760, 1180, .085), (1120, 700, .10))):
        t = T(d); f = a * (b / a) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR; v = (np.sin(ph) + 0.45 * np.sin(2 * ph + 1.2 * np.sin(ph)) + 0.2 * np.sin(3 * ph)) * np.sin(np.pi * t / d) ** 0.7; v += bp(noise(d, seed=831 + k), 1800, 6000)[:len(t)] * np.sin(np.pi * t / d) * 0.18; i = int((0.0, 0.16)[k] * SR); y[i:i + len(v)] += v
    p = T(.02); y[int(.27 * SR):int(.27 * SR) + len(p)] += np.sin(2 * np.pi * 420 * p) * np.exp(-p / .004) * 0.8
    return reverb(y, 0.3, 0.08) * vel


def backup(vel=1.0, n=3):
    """beep, beep, beep: a big machine goes backwards"""
    y = np.zeros(int((0.286 * n + 0.1) * SR)); t = T(0.17); b = lp(np.sign(np.sin(2 * np.pi * 1180 * t)) + 0.4 * np.sin(2 * np.pi * 2360 * t), 4200) * np.minimum(1, t / .004) * np.clip((0.17 - t) / .02, 0, 1)
    for i in range(n): k = int(0.286 * i * SR); y[k:k + len(b)] += b
    return reverb(y, 0.5, 0.12) * vel


def diesel(vel=1.0, dur=1.6, seed=841):
    """an old engine that is hungry"""
    n = int(dur * SR); r = np.random.default_rng(seed); t = np.arange(n) / SR; y = np.zeros(n + SR); q = 0.0; j = 0
    while q < dur:
        d = 0.09; p = T(d); k = int(q * SR); v = np.sin(2 * np.pi * 58 * p * (1 + .5 * np.exp(-p / .012))) * np.exp(-p / .028) * (1.0 if j % 4 else 1.35) + lp(r.standard_normal(len(p)), 420) * np.exp(-p / .020) * 1.6 + bp(r.standard_normal(len(p)), 1500, 3600) * np.exp(-p / .006) * 0.16; y[k:k + len(v)] += v; q += (1 / 19.0) * (1 + 0.05 * r.standard_normal()); j += 1
    y = sat(y[:n] * 1.1, 1.3) + 0.25 * lp(2 * ((t * 38) % 1.0) - 1, 260); return reverb(y * np.interp(t, [0, .10, dur - .35, dur], [0, 1, .9, 0]), 0.6, 0.12) * vel


def clank(vel=1.0, seed=851):
    """iron on iron"""
    r = np.random.default_rng(seed); y = np.zeros(int(0.8 * SR))
    for at, f, g in ((0.0, 410, 1.0), (0.075, 655, 0.55), (0.17, 520, 0.28)):
        t = T(0.6); v = sum(a * np.sin(2 * np.pi * f * m * t + r.uniform(0, 6)) * np.exp(-t / d) for m, a, d in ((1, 1, .16), (2.31, .8, .12), (2.94, .55, .10), (4.17, .5, .07), (5.46, .35, .05), (7.3, .25, .03))); v += bp(noise(0.6, seed=seed), 2000, 8000)[:len(t)] * np.exp(-t / .006) * 1.4; k = int(at * SR); y[k:k + len(v)] += v[:len(y) - k] * g
    return reverb(y, 0.7, 0.16) * vel


def carlock(vel=1.0):
    """beep-beep, somewhere inside a belly"""
    y = np.zeros(int(0.5 * SR)); t = T(0.10); b = (np.sign(np.sin(2 * np.pi * 740 * t)) + np.sign(np.sin(2 * np.pi * 932 * t))) * np.minimum(1, t / .004) * np.clip((.10 - t) / .012, 0, 1)
    for q in (0.0, 0.24): k = int(q * SR); y[k:k + len(b)] += b
    return reverb(lp(y, 1500) + 0.4 * bp(y, 500, 1100), 0.35, 0.30) * vel


def skid(vel=1.0, dur=0.62, seed=861):
    """four wheels stop, the stroller does not"""
    t = T(dur); n = len(t); r = np.random.default_rng(seed); y = np.zeros(n)
    for f, g in ((980, 1.0), (1420, .8), (2130, .5), (2900, .25)): fm = f * (1 + .05 * lp(r.standard_normal(n), 14) * 9 - .10 * t / dur); y += g * np.sin(2 * np.pi * np.cumsum(fm) / SR + 1.4 * lp(r.standard_normal(n), 300) * 3)
    y = sat(y * 0.8, 1.5) + bp(r.standard_normal(n), 900, 3800) * 0.35; return reverb(y * np.interp(t, [0, .03, dur * .6, dur], [0, 1, .85, 0]), 0.5, 0.12) * vel


def blinds(vel=1.0):
    """two blinds fly up in the middle of the night"""
    y = np.zeros(int(0.75 * SR)); q = 0.0; gap = 0.030
    for i in range(17):
        d = T(0.05); f = 1500 + 90 * i; v = (bp(noise(0.05, seed=870 + i), f, f * 2.4)[:len(d)] * 1.6 + 0.5 * np.sin(2 * np.pi * (300 + 22 * i) * d)) * np.exp(-d / .007); k = int(q * SR); y[k:k + len(v)] += v * (0.5 + 0.03 * i); q += gap; gap *= 0.955
    d = T(0.22); v = bp(noise(0.22, seed=899), 500, 5000)[:len(d)] * np.exp(-d / .020) * 2.2 + np.sin(2 * np.pi * 190 * d) * np.exp(-d / .035); k = int(q * SR); m = min(len(v), len(y) - k); y[k:k + m] += v[:m]
    return reverb(y, 0.9, 0.18) * vel


def flies(vel=1.0, dur=1.5):
    """nine-year-old milk has friends"""
    t = T(dur); n = len(t); y = np.zeros((2, n))
    for f, a, b, s in ((196, 2.1, 0.0, 0), (233, 1.6, 2.0, 1), (178, 2.7, 4.0, 2)):
        near = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * a * t / 2 + b)) ** 2; fr = f * (1 + .05 * np.sin(2 * np.pi * a * t / 2 + b + 1.2) + .02 * np.sin(2 * np.pi * 9 * t + s)); ph = np.cumsum(fr) / SR; v = bp(2 * (ph % 1.0) - 1, 180, 4200) * near; p = 0.5 + 0.4 * np.sin(2 * np.pi * a * t / 2 + b + .6); y += np.stack([v * (1 - p), v * p])
    return y * np.interp(t, [0, .08, dur - .2, dur], [0, 1, .9, 0]) * vel


SFX.update({'wail': lambda: normalize(wail(), 0.98), 'giggle': lambda: normalize(giggle(), 0.72), 'suck': lambda: normalize(suck(), 0.6), 'backup': lambda: normalize(backup(), 0.62), 'diesel': lambda: normalize(diesel(), 0.8), 'clank': lambda: normalize(clank(), 0.85),
            'carlock': lambda: normalize(carlock(), 0.7), 'skid': lambda: normalize(skid(), 0.8), 'blinds': lambda: normalize(blinds(), 0.85), 'flies': lambda: normalize(flies(), 0.5)})
