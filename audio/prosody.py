"""Livelier TTS lines: shorter inner pauses, wider melody and a lift on *marked* words (Praat PSOLA, pip install praat-parselmouth).
Why: measured on 24 Dec, our narrator's melody covered 10.6-11.9 semitones, the narrators of the big pages 12.8-15.9."""
import numpy as np
try:
    import parselmouth
    from parselmouth.praat import call
except ImportError:
    parselmouth = None


def tighten(y, sr, keep=0.06, longer=0.11, db=-36):
    """cut every silence inside the line that is longer than `longer` s down to `keep` s (short cross-fade at the joint)"""
    hop = int(0.005 * sr); n = len(y) // hop
    if n < 20: return y
    r = np.sqrt((y[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12); q = 20 * np.log10(r / (np.max(r) + 1e-9)) < db
    out, pos, i = [], 0, 0; fade = int(0.006 * sr)
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if (j - i) * hop / sr > longer and i > 0 and j < n:
                a = i * hop + int(keep * sr / 2); b = j * hop - int(keep * sr / 2)
                seg = y[pos:a].copy(); seg[-fade:] *= np.linspace(1, 0, fade); out.append(seg)
                y = y.copy(); y[b:b + fade] *= np.linspace(0, 1, fade); pos = b
            i = j
        else: i += 1
    out.append(y[pos:]); return np.concatenate(out).astype(np.float32)


def lively(y, sr, k=1.3, shift=0.0, lifts=(), fmin=80, fmax=560, limit=13.0):
    """k: melody range factor around the line's median pitch; shift: semitones up; lifts: [(t0, t1, semitones, dB)]"""
    if parselmouth is None or len(y) < sr * 0.12: return y
    snd = parselmouth.Sound(np.asarray(y, np.float64), sampling_frequency=sr); dur = snd.get_total_duration()
    man = call(snd, 'To Manipulation', 0.01, fmin, fmax); pt = call(man, 'Extract pitch tier'); n = int(call(pt, 'Get number of points'))
    if n < 4: return y
    t = np.array([call(pt, 'Get time from index', i + 1) for i in range(n)]); f = np.array([call(pt, 'Get value at index', i + 1) for i in range(n)])
    med = np.median(f); st = 12 * np.log2(f / med)
    sm = np.array([np.median(st[max(0, i - 3):i + 4]) for i in range(n)]); st = np.where(np.abs(st - sm) > 5, sm, st)   # octave slips
    s2 = st * k + shift
    for a, b, up, _ in lifts:
        c, w = (a + b) / 2, max(0.09, (b - a) / 2); s2 = s2 + up * np.exp(-0.5 * ((t - c) / w) ** 2)
    s2 = np.clip(s2, -limit, limit)
    call(pt, 'Remove points between', 0, dur)
    for ti, si in zip(t, s2): call(pt, 'Add point', float(ti), float(med * 2 ** (si / 12)))
    call([pt, man], 'Replace pitch tier'); o = call(man, 'Get resynthesis (overlap-add)').values[0].astype(np.float32)
    o = o[:len(y)] if len(o) >= len(y) else np.pad(o, (0, len(y) - len(o)))
    if any(d for *_, d in lifts):
        tt = np.arange(len(o)) / sr; g = np.zeros(len(o))
        for a, b, _, d in lifts: c, w = (a + b) / 2, max(0.08, (b - a) / 2); g += d * np.exp(-0.5 * ((tt - c) / w) ** 2)
        o = o * 10 ** (g / 20)
    return o.astype(np.float32)


def faster(y, sr, f, fmin=75, fmax=600):
    """same pitch, `f` times faster (overlap-add on pitch periods)"""
    if parselmouth is None or abs(f - 1) < 0.004: return y
    return call(parselmouth.Sound(np.asarray(y, np.float64), sampling_frequency=sr), 'Lengthen (overlap-add)', fmin, fmax, 1.0 / f).values[0].astype(np.float32)
