"""The user's own voice clips, used in place of TTS for set phrases (project/clips/).
- huss3:   'Huss! Huss! Huss!'  -> every three-huss chant (a six-huss chant plays it twice). The recording runs on into "you see"
           after the third huss: `end` cuts it there. The narrator never says "you see".
- almost3: build-up + 'Almost, almost, almost' -> any line written as 'Almost. Almost. Almost.' (or with "clip": "almost3")
- patrick: the name 'Patrick' -> every time a line says Patrick
Onsets are the word starts inside each file (seconds), measured once with onset detection + ASR."""
import os, numpy as np, librosa

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'project', 'clips')
CLIPS = {
    'huss3':   dict(file='huss3.mp3',   words=['Huss!', 'Huss!', 'Huss!'],       onsets=[0.07, 0.33, 0.515], end=0.69, rms_db=-18.0),
    'almost3': dict(file='almost3.mp3', words=['Almost.', 'Almost.', 'Almost.'], onsets=[2.10, 2.88, 3.60], rms_db=-19.0),
    'patrick': dict(file='patrick.mp3', words=['Patrick'],                     onsets=[0.04], rms_db=-18.5),
}
SIX_GAP = 0.96   # a six-huss chant: the second clip starts this long after the first
_cache = {}


def have(name):
    """the clips are private recordings and are not part of the public repository"""
    return os.path.exists(os.path.join(ROOT, CLIPS[name]['file']))


def load(name, sr=24000, peak_db=-1.0):
    """mono clip at `sr`, levelled to sit with the TTS lines (their speech is about -19.7 dB RMS at -2 dBFS peak):
    scaled to the clip's rms_db over its non-silent part, peak capped at peak_db; 4 ms fades. Returns (samples, meta)"""
    if (name, sr) not in _cache:
        c = CLIPS[name]
        y, _ = librosa.load(os.path.join(ROOT, c['file']), sr=sr, mono=True)
        if 'end' in c: n = int(c['end'] * sr); f = int(0.03 * sr); y = y.copy(); y[n - f:n] *= np.linspace(1, 0, f); y[n:] = 0   # same length, silent tail
        act = y[np.abs(y) > 1e-3]; rms = np.sqrt(np.mean(act ** 2)) if len(act) else 1.0
        y = y * min(10 ** (c.get('rms_db', -19.0) / 20) / (rms + 1e-9), 10 ** (peak_db / 20) / (np.abs(y).max() + 1e-9))
        n = int(0.004 * sr); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
        _cache[(name, sr)] = y.astype(np.float32)
    return _cache[(name, sr)], CLIPS[name]


def huss_chant(count, sr=24000):
    """the user's 'Huss! Huss! Huss!' for a 3- or 6-huss chant: (samples, word starts) or None for other counts"""
    if count not in (3, 6) or not have('huss3'): return None
    y, meta = load('huss3', sr)
    if count == 3: return y.copy(), list(meta['onsets'])
    g = int(SIX_GAP * sr); out = np.zeros(g + len(y), np.float32); out[:len(y)] += y; out[g:] += y
    return out, list(meta['onsets']) + [o + SIX_GAP for o in meta['onsets']]


def is_almost(text):
    return [w.lower().strip('.,!?…') for w in text.split()] == ['almost'] * 3
