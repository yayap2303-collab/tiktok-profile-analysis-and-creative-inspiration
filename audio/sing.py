"""Turns a spoken Fish Audio line into a sung one (auto-tuned pop sound).
speech -> words found by the recogniser -> syllables -> WORLD vocoder: every vowel lands on the beat, lasts as long as its note and
gets the pitch of its note (short glide, light vibrato) -> doubled, harmonised and compressed.
A phrase: [(word, [(eighth, length in eighths, note), ... one entry per syllable]), ...]"""
import os, sys, pickle, hashlib, json, numpy as np, pyworld as pw, librosa, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fish as FI
from synth import SR, lp, hp, bp, sat, reverb, nf, n2m, mtof
FP = 0.005
CACHE = os.path.join(FI.ROOT, 'project', 'bank', 'sung'); os.makedirs(CACHE, exist_ok=True)
_rec = None


def asr(y):
    """(text, [{'w', 's'}]) of a 44.1 kHz line"""
    global _rec
    import tts_build as TB
    TB.SR = SR
    if _rec is None: _rec = TB.make_asr()
    return TB.asr_words(_rec, y)


def frames_energy(y, n):
    h = int(FP * SR); e = np.array([np.sqrt(np.mean(y[max(0, int((i - 1) * h)):int((i + 2) * h)] ** 2) + 1e-12) for i in range(n)]); return e


def analyse(y):
    x = np.asarray(y, np.float64); f0, t = pw.harvest(x, SR, f0_floor=75, f0_ceil=620, frame_period=FP * 1000); sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR); return f0, sp, ap


def syllables(e, v, a, b, k):
    """split frames a..b of a word into k syllables at the weakest places"""
    if k <= 1: return [(a, b)]
    s = np.convolve(e, np.ones(5) / 5, mode='same'); cuts = [a]
    for i in range(1, k):
        c = a + (b - a) * i / k; w = (b - a) / k * 0.42; lo, hi = int(max(cuts[-1] + 6, c - w)), int(min(b - 6, c + w))
        cuts.append(lo + int(np.argmin(s[lo:max(hi, lo + 1)])) if hi > lo else int(c))
    cuts.append(b); return list(zip(cuts[:-1], cuts[1:]))


def nucleus(e, f0, a, b):
    """vowel part of a syllable: voiced frames near its loudest place"""
    seg = e[a:b] * (0.25 + 0.75 * (f0[a:b] > 0)); m = int(np.argmax(np.convolve(seg, np.ones(5) / 5, mode='same'))); th = 0.42 * seg.max(); i = j = m
    while i > 0 and seg[i - 1] > th and f0[a + i - 1] > 0: i -= 1
    while j < len(seg) - 1 and seg[j + 1] > th and f0[a + j + 1] > 0: j += 1
    return a + i, a + j + 1


def sing(y, starts, phrase, spb, key=0, lead=0.10, gate=0.90, vib=0.30, tail=0.25, formant=1.0, cons=1.0):
    """y: spoken line (44.1 kHz), starts: start second of every word -> (audio, seconds before the first beat)"""
    f0, sp, ap = analyse(y); n = len(f0); e = frames_energy(y, n); act = np.where(e > e.max() * 0.02)[0]; end = min(n - 1, act[-1] + 3)
    W = [int(s / FP) for s in starts] + [end]; notes = []                         # (onset frame, vowel start, vowel end, syllable end, t0, t1, midi)
    for i, (w, syl) in enumerate(phrase):
        a, b = max(0, W[i] - 6 if i == 0 else W[i]), W[i + 1]
        if i + 1 < len(phrase):                                                    # the recogniser is a little rough: look for the real gap
            lo, hi = max(a + 8, b - 14), min(end, b + 10); b = lo + int(np.argmin(e[lo:hi])) if hi > lo else b; W[i + 1] = b
        for (sa, sb), (q, ln, nm) in zip(syllables(e, f0, a, b, len(syl)), syl):
            va, vb = nucleus(e, f0, sa, sb); notes.append([sa, va, vb, sb, q * spb / 2, (q + ln) * spb / 2, n2m(nm) + key])
    tot = notes[-1][5] + tail + lead; N = int(tot / FP) + 1; src = np.full(N, -1.0); mid = np.full(N, np.nan)
    for k, (sa, va, vb, sb, t0, t1, m) in enumerate(notes):
        c = min((va - sa) * FP * cons, 0.13); nx = notes[k + 1] if k + 1 < len(notes) else None; e1 = t0 + (t1 - t0) * gate
        cd = min((sb - vb) * FP, 0.09); T0, V0 = lead + t0 - c, lead + t0; V1 = max(V0 + 0.045, lead + e1 - cd); E1 = V1 + cd
        if nx is not None: lim = lead + nx[4] - min((nx[1] - nx[0]) * FP * cons, 0.13); E1 = min(E1, lim); V1 = min(V1, max(V0 + 0.04, E1 - cd))
        for i in range(max(0, int(T0 / FP)), min(N, int(E1 / FP) + 1)):
            t = i * FP
            if t < V0: s = sa + (t - T0) / max(1e-3, c) * (va - sa) if c > 0 else va
            elif t < V1:                                                          # hold the vowel: quick start, slow middle
                q = (t - V0) / max(1e-3, V1 - V0); dur_src = (vb - va) * FP; r = min(1.0, dur_src / max(1e-3, V1 - V0)); s = va + (vb - va) * (q if r > 0.8 else 0.18 * min(1, (t - V0) / 0.05) + 0.72 * q * 0.8 + 0.10 * q) if q < 1 else vb
            else: s = vb + (t - V1) / max(1e-3, cd) * (sb - vb)
            src[i] = min(n - 1, max(0, s)); mid[i] = m
    ok = src >= 0; M = np.interp(np.arange(N), np.where(ok)[0], mid[ok]); g = 5; kern = np.hanning(2 * g + 1); kern /= kern.sum(); M = np.convolve(np.pad(M, g, mode='edge'), kern, mode='valid')
    F = np.zeros(N); S = np.full((N, sp.shape[1]), 1e-12); A = np.ones((N, ap.shape[1])); L = np.log(sp + 1e-14)
    for k, (sa, va, vb, sb, t0, t1, m) in enumerate(notes):
        for i in range(max(0, int((lead + t0) / FP)), min(N, int((lead + t1) / FP))):
            x = i * FP - lead - t0
            if t1 - t0 > 0.30: M[i] += vib * min(1, max(0, x - 0.16) / 0.12) * np.sin(2 * np.pi * 5.6 * x)
    for i in np.where(ok)[0]:
        a = int(src[i]); b = min(n - 1, a + 1); q = src[i] - a; S[i] = np.exp(L[a] * (1 - q) + L[b] * q); A[i] = ap[a] * (1 - q) + ap[b] * q; F[i] = mtof(M[i]) if f0[int(round(src[i]))] > 0 else 0.0
    # every syllable equally loud
    for (sa, va, vb, sb, t0, t1, m) in notes:
        i0, i1 = max(0, int((lead + t0) / FP) - 24), min(N, int((lead + t1) / FP)); r = np.sqrt(np.mean(e[va:vb] ** 2)) + 1e-9; S[i0:i1] *= (np.clip(0.12 / r, 0.4, 3.0)) ** 2 if i1 > i0 else 1
    if formant != 1.0: k = np.arange(S.shape[1]) / formant; S = np.array([np.exp(np.interp(k, np.arange(S.shape[1]), np.log(q + 1e-14))) for q in S])
    return pw.synthesize(F, S, np.clip(A, 0, 1), SR, FP * 1000).astype(np.float32), lead


def polish(y, drive=1.6):
    """close, bright pop vocal: low cut, compression, air"""
    y = hp(y, 130); e = np.sqrt(np.convolve(y ** 2, np.ones(441) / 441, mode='same') + 1e-9); r = np.percentile(e, 90) + 1e-9; y = y * np.minimum(2.2, (np.maximum(e, r * 0.05) / r) ** -0.45); y = y / (np.abs(y).max() + 1e-9)
    y = sat(y * 1.1, drive); y = y + 0.35 * hp(y, 4200)
    s = bp(y, 5200, 12000); q = np.sqrt(np.convolve(s ** 2, np.ones(300) / 300, mode='same') + 1e-12); lim = 0.050                 # soften hissing s sounds
    return y - s * (1 - np.minimum(1, lim / q)) * 0.85


def stack(parts, width=1.0):
    """parts: [(audio, gain, pan, delay s, cents)] -> stereo"""
    L = []
    for y, g, p, d, c in parts:
        y = np.asarray(y, dtype=float)
        if c: y = np.interp(np.arange(0, len(y) - 1, 2 ** (c / 1200)), np.arange(len(y)), y)
        L.append((y, g, p, int(d * SR)))
    out = np.zeros((2, max(len(y) + i for y, g, p, i in L) + 500))
    for y, g, p, i in L: a = (np.clip(p * width, -1, 1) + 1) * np.pi / 4; out[0, i:i + len(y)] += y * g * np.cos(a) * 1.414; out[1, i:i + len(y)] += y * g * np.sin(a) * 1.414
    return out


def spoken_take(text, words, voice, tone='singing, energetic pop vocal', takes=4, f0=205.0, temperature=0.8):
    """the clearest of several takes: (audio, word starts)"""
    key = hashlib.sha1(json.dumps([text, words, voice, tone, takes, temperature]).encode()).hexdigest()[:18]; memo = os.path.join(CACHE, 'say_' + key + '.pkl')
    if os.path.exists(memo): return pickle.load(open(memo, 'rb'))
    best = None
    for n in range(takes):
        y = FI.take(f'[{tone}] {text}', voice, n, temperature); txt, heard = asr(y); T, acc = FI.word_times(words, heard, len(y) / SR); m, r = FI.melody(y); d = len(y) / SR
        sc = 60 * acc - 2 * abs(12 * np.log2(max(60, m) / f0)) - 1.5 * max(0, len(heard) - len(words)); print(f'   sung take {n + 1}: words {100 * acc:.0f}%  F0 {m:.0f}  {d:.2f} s  | {txt}')
        if best is None or sc > best[0]: best = (sc, y, T, acc)
    pickle.dump(best[1:], open(memo, 'wb')); return best[1:]
