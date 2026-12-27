"""Tiny numpy synth: instruments, drums, effects and a step sequencer (44.1 kHz, mono float32 unless noted)."""
import numpy as np
from scipy import signal

SR = 44100
RNG = np.random.default_rng(7)


def T(dur):
    return np.arange(int(round(dur * SR))) / SR


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def n2m(name):
    """'C#5' -> midi number"""
    i = 2 if len(name) > 2 and name[1] in '#b' else 1
    return 12 * (int(name[i:]) + 1) + NOTE[name[:i]]


def nf(name):
    return mtof(n2m(name))


# ---------------- filters / fx ----------------
def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc, SR * 0.45), 'low', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = signal.butter(order, fc, 'high', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, min(hi, SR * 0.45)], 'band', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def sweep_filter(x, f0, f1, kind='low', q=0.9, curve='exp'):
    """time-varying 2-pole state-variable filter (cutoff sweeps f0->f1)."""
    n = len(x); k = np.linspace(0, 1, n)
    fc = f0 * (f1 / f0) ** k if curve == 'exp' else f0 + (f1 - f0) * k
    g = np.tan(np.pi * np.clip(fc, 20, SR * 0.45) / SR); R = 1 / (2 * q)
    y = np.zeros(n); s1 = s2 = 0.0
    for i in range(n):  # TPT SVF
        hp_ = (x[i] - (2 * R + g[i]) * s1 - s2) / (1 + 2 * R * g[i] + g[i] * g[i])
        bp_ = g[i] * hp_ + s1; s1 = g[i] * hp_ + bp_
        lp_ = g[i] * bp_ + s2; s2 = g[i] * bp_ + lp_
        y[i] = lp_ if kind == 'low' else bp_ if kind == 'band' else hp_
    return y


def sat(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def noise(dur, color='white', seed=None):
    r = np.random.default_rng(seed) if seed is not None else RNG
    w = r.standard_normal(int(round(dur * SR)))
    if color == 'pink':
        b, a = [0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400]
        w = signal.lfilter(b, a, w) * 4
    elif color == 'brown':
        w = np.cumsum(w); w = hp(w, 20); w /= np.max(np.abs(w)) + 1e-9
    return w


def env(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=None):
    """ADSR over n samples; hold = sustain length in s (default: fill)."""
    A, D, Rr = int(a * SR), int(d * SR), int(r * SR)
    H = n - A - D - Rr if hold is None else int(hold * SR)
    H = max(0, H)
    e = np.concatenate([np.linspace(0, 1, max(A, 1)), np.linspace(1, s, max(D, 1)), np.full(H, s), np.linspace(s, 0, max(Rr, 1))])
    if len(e) < n: e = np.concatenate([e, np.zeros(n - len(e))])
    return e[:n]


def expdec(n, tau):
    return np.exp(-np.arange(n) / SR / max(tau, 1e-4))


_IR = {}


def reverb(x, decay=1.4, mix=0.18, pre=0.012, bright=6000, seed=3):
    key = (decay, bright, seed)
    if key not in _IR:
        n = int(decay * SR); r = np.random.default_rng(seed)
        ir = r.standard_normal((2, n)) * np.exp(-np.arange(n) / SR * 6.9 / decay)
        ir = np.stack([lp(ch, bright) for ch in ir]); ir[:, :int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
        ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True)) + 1e-9
        _IR[key] = ir
    ir = _IR[key]
    mono = x if x.ndim == 1 else x.mean(axis=0)
    wet = np.stack([signal.fftconvolve(mono, ir[c])[:len(mono)] for c in range(2)])
    d = int(pre * SR); wet = np.pad(wet, ((0, 0), (d, 0)))[:, :len(mono)]
    dry = np.stack([x, x]) if x.ndim == 1 else x
    return dry * (1 - mix * 0.5) + wet * mix


def pan(x, p=0.0):
    """mono -> stereo, p in [-1, 1] (constant power)."""
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)])


def place(buf, x, t, gain=1.0):
    """add mono or stereo x into stereo buf at time t (s)."""
    i = int(round(t * SR))
    if i >= buf.shape[1] or len(x) == 0: return
    if x.ndim == 1: x = np.stack([x, x])
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], buf.shape[1] - i)
    if n > 0: buf[:, i:i + n] += x[:, :n] * gain


# ---------------- instruments ----------------
def bell(f, dur=1.4, vel=1.0, bright=1.0):
    """glockenspiel / celesta"""
    t = T(dur); y = np.zeros_like(t)
    for r, a, dk in [(1, 1.0, 1.0), (2.756, 0.42 * bright, 0.42), (5.404, 0.22 * bright, 0.25), (8.933, 0.1 * bright, 0.16)]:
        if f * r < SR * 0.45: y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (dur * dk * 0.45))
    y *= np.minimum(1, t / 0.0015)
    return y * vel * 0.5


def whistle(f, dur, vel=1.0, vib=5.6, slide=0.035):
    """whistled lead: sine with slide-in, delayed vibrato and breath."""
    t = T(dur + 0.06); n = len(t)
    vibd = 0.012 * np.clip((t - 0.12) / 0.2, 0, 1)
    fr = f * (1 - 0.06 * np.exp(-t / slide)) * (1 + vibd * np.sin(2 * np.pi * vib * t))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.sin(ph) + 0.06 * np.sin(2 * ph)
    br = bp(noise(dur + 0.06), f * 0.8, f * 1.5) * 0.08
    e = env(n, 0.018, 0.08, 0.8, 0.06)
    return (y + br) * e * vel * 0.45


def flute(f, dur, vel=1.0):
    t = T(dur + 0.05); n = len(t)
    ph = 2 * np.pi * f * t * (1 + 0.004 * np.sin(2 * np.pi * 5 * t))
    y = np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    y += bp(noise(dur + 0.05), f, f * 3) * 0.05
    return y * env(n, 0.03, 0.1, 0.75, 0.05) * vel * 0.4


def pluck(f, dur=0.6, vel=1.0, damp=0.996, bright=0.5, seed=None):
    """Karplus-Strong pluck (pizzicato / guitar / bass)."""
    n = int(dur * SR); p = max(2, int(round(SR / f)))
    r = np.random.default_rng(seed if seed is not None else int(f * 10))
    buf = r.uniform(-1, 1, p); buf = lp(buf, 800 + bright * 8000) if p > 16 else buf
    y = np.zeros(n); b = buf.copy(); idx = 0
    for i in range(n):
        y[i] = b[idx]; nxt = (idx + 1) % p
        b[idx] = damp * 0.5 * (b[idx] + b[nxt]); idx = nxt
    return y * env(n, 0.001, 0.05, 1.0, 0.03) * vel * 0.6


def sub808(f, dur=0.5, vel=1.0, glide_from=None, glide=0.06, drive=1.6):
    t = T(dur); n = len(t)
    fr = np.full(n, f) if glide_from is None else f + (glide_from - f) * np.exp(-t / glide)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = sat(np.sin(ph) + 0.15 * np.sin(2 * ph), drive)
    return y * env(n, 0.004, 0.05, 0.85, 0.06) * vel * 0.55


def oompah(freqs, dur=0.18, vel=1.0):
    """short staccato chord stab (pizz strings-ish)"""
    y = sum(pluck(f, dur + 0.15, 1.0, damp=0.99, bright=0.7, seed=int(f)) for f in freqs) / max(1, len(freqs))
    return y * vel


def saw(f, t, detune=0.0):
    ph = (f * (1 + detune) * t) % 1.0
    return 2 * ph - 1


def brass(f, dur, vel=1.0, bright=1.0):
    t = T(dur + 0.08); n = len(t)
    y = (saw(f, t) + saw(f, t, 0.004) + saw(f, t, -0.0045)) / 3
    cut = 900 + 4500 * bright * env(n, 0.05, 0.25, 0.55, 0.08)
    # approximate time-varying LP by mixing two static filters
    lo, hi = lp(y, 900), lp(y, 900 + 4500 * bright)
    k = (cut - 900) / (4500 * bright + 1e-9)
    y = lo * (1 - k) + hi * k
    return sat(y * 1.4, 1.2) * env(n, 0.04, 0.12, 0.8, 0.08) * vel * 0.35


def pad(freqs, dur, vel=1.0, cutoff=1800, a=0.4, r=0.6):
    t = T(dur); n = len(t)
    y = sum(saw(f, t, d) for f in freqs for d in (-0.006, 0.0, 0.0065)) / (3 * len(freqs))
    return lp(y, cutoff) * env(n, a, 0.3, 0.85, r) * vel * 0.5


def steeldrum(f, dur=0.6, vel=1.0):
    t = T(dur); y = np.zeros_like(t)
    for r, a, dk in [(1, 1.0, 1.0), (2.0, 0.55, 0.6), (3.01, 0.3, 0.4), (4.17, 0.12, 0.25), (0.5, 0.1, 0.8)]:
        y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (0.32 * dk))
    y *= np.minimum(1, t / 0.003)
    return y * vel * 0.4


def marimba(f, dur=0.5, vel=1.0):
    t = T(dur); y = np.zeros_like(t)
    for r, a, dk in [(1, 1.0, 1.0), (3.93, 0.32, 0.22), (9.2, 0.08, 0.1)]:
        if f * r < SR * 0.45: y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (0.22 * dk))
    return y * np.minimum(1, t / 0.002) * vel * 0.45


def chime(f, dur=4.0, vel=1.0):
    """tower bell (inharmonic, long)."""
    t = T(dur); y = np.zeros_like(t)
    for r, a, dk in [(0.5, 0.6, 1.0), (1.0, 1.0, 0.8), (1.19, 0.5, 0.6), (1.5, 0.35, 0.5), (2.0, 0.4, 0.4), (2.52, 0.2, 0.3), (3.0, 0.12, 0.25)]:
        y += a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / (dur * 0.35 * dk))
    y *= np.minimum(1, t / 0.002) * (1 + 0.15 * np.sin(2 * np.pi * 2.2 * t))
    return y * vel * 0.3


# ---------------- drums ----------------
def kick(vel=1.0, f0=150, f1=44, dur=0.42, click=0.6):
    t = T(dur); n = len(t)
    fr = f1 + (f0 - f1) * np.exp(-t / 0.035)
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * expdec(n, 0.16)
    cl = hp(noise(0.012), 2500) * click * expdec(int(0.012 * SR), 0.003)
    y[:len(cl)] += cl
    return sat(y * 1.3, 1.1) * vel * 0.8


def snare(vel=1.0, tone=190, dur=0.22):
    t = T(dur); n = len(t)
    body = np.sin(2 * np.pi * tone * t) * expdec(n, 0.05) * 0.5
    nz = bp(noise(dur), 1500, 9000) * expdec(n, 0.07)
    return (body + nz) * vel * 0.55


def clap(vel=1.0, dur=0.25):
    n = int(dur * SR); y = np.zeros(n); nz = bp(noise(dur), 900, 6000)
    for k, o in enumerate([0, 0.011, 0.022, 0.031]):
        i = int(o * SR); e = expdec(n - i, 0.009 if k < 3 else 0.075); y[i:] += nz[i:] * e * (0.8 if k < 3 else 1.0)
    return y * vel * 0.5


def hat(vel=1.0, open_=False):
    dur = 0.3 if open_ else 0.06
    y = hp(noise(dur), 7000, 3) * expdec(int(dur * SR), 0.11 if open_ else 0.018)
    return y * vel * 0.32


def sleigh(vel=1.0, dur=0.16, seed=None):
    """jingle bells shake: cluster of tiny inharmonic bells."""
    r = np.random.default_rng(seed); t = T(dur); y = np.zeros_like(t)
    for _ in range(9):
        f = r.uniform(5200, 9800); o = r.uniform(0, 0.03)
        y += np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - o) / 0.03) * (t > o)
    y += hp(noise(dur), 6000) * expdec(len(t), 0.02) * 0.6
    return y * vel * 0.09


def tom(f=140, vel=1.0, dur=0.3):
    t = T(dur); n = len(t)
    fr = f * (1 + 0.5 * np.exp(-t / 0.02))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * expdec(n, 0.09)
    return y * vel * 0.55


def shaker(vel=1.0):
    y = bp(noise(0.09), 4000, 11000) * env(int(0.09 * SR), 0.02, 0.06, 0, 0.01)
    return y * vel * 0.2


def crash(vel=1.0, dur=2.2):
    y = hp(noise(dur), 3500, 2) * expdec(int(dur * SR), 0.6)
    return y * vel * 0.3


def timpani(f=90, vel=1.0, dur=1.4):
    t = T(dur); n = len(t)
    y = sum(a * np.sin(2 * np.pi * f * r * t) for r, a in [(1, 1), (1.5, 0.4), (1.99, 0.25)]) * expdec(n, 0.5)
    y += lp(noise(dur), 300) * expdec(n, 0.03) * 0.6
    return y * vel * 0.5


# ---------------- master ----------------
def normalize(x, peak=0.89):
    m = np.max(np.abs(x)); return x * (peak / m) if m > 0 else x


def fade(x, fin=0.0, fout=0.0):
    x = x.copy(); n = x.shape[-1]
    if fin > 0: k = min(n, int(fin * SR)); x[..., :k] *= np.linspace(0, 1, k)
    if fout > 0: k = min(n, int(fout * SR)); x[..., n - k:] *= np.linspace(1, 0, k)
    return x
