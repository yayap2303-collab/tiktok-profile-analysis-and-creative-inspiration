"""The original party song of 'Hold up the sky' (words and melody written for it). 128 BPM, C major.
Put your hands DOWN! (Down! Down!) / Nobody's holding the sky! / Put your feet DOWN! (stomp, stomp)
'hands down' walks down the scale, 'holding the sky' climbs up to it: the same five notes, turned around (upstairs lives upside down)."""
import os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sing as SG
from synth import SR
BPM = 128.0; SPB = 60 / BPM; BAR = 4 * SPB
N = SG.FI.NARRATOR
CROWD = {'G': '001262690f2a4eea84aa764cc536df24', 'O': 'b0f79e4bac084142a2ca8266bd959ae5', 'B': 'd9ce1833c191476db346efb50aa20722', 'L': 'ee2fa25a56364be9a80d0028eecc6ea4', 'A': '802e3bc2b27e49c2995d23ef70e6ac89', 'N': N}
P = {
 's1': ('Put your hands down!', N, [('Put', [(0, 1, 'A4')]), ('your', [(1, 1, 'G4')]), ('hands', [(2, 1.8, 'F#4')]), ('down!', [(4, 1.7, 'D4')])]),
 's2': ("Nobody's holding the sky!", N, [("Nobody's", [(0, 1, 'D4'), (1, 1, 'E4'), (2, 1, 'F#4')]), ('holding', [(3, 1, 'G4'), (4, 1, 'F#4')]), ('the', [(5, 1, 'G4')]), ('sky!', [(6, 2.2, 'A4')])]),
 's3': ('Put your feet down!', N, [('Put', [(0, 1, 'A4')]), ('your', [(1, 1, 'G4')]), ('feet', [(2, 1.8, 'F#4')]), ('down!', [(4, 1.7, 'D4')])]),
}
TONES = ['singing, energetic pop vocal', 'excited, clear, rhythmic', 'shouting happily, clear words']


def vocal(k):
    """polished lead (mono) and its lead-in; the take whose SUNG version is understood best wins"""
    p = os.path.join(SG.CACHE, f'sky_{k}.wav')
    if not os.path.exists(p):
        import difflib
        text, v, ph = P[k]; words = [w for w, _ in ph]; ref = ' '.join(SG.FI.nrm(w) for w in words); best = None
        for tone in TONES:
            for n in range(3):
                y = SG.FI.take(f'[{tone}] {text}', v, n, 0.8); txt, heard = SG.asr(y); T, acc = SG.FI.word_times(words, heard, len(y) / SR)
                if acc < 0.9: continue
                z, lead = SG.sing(y, T, ph, SPB, key=-2, lead=0.12); q = SG.polish(z); got, _ = SG.asr(q.astype(np.float32)); r = difflib.SequenceMatcher(None, ref, ' '.join(SG.FI.nrm(w) for w in got.split()), autojunk=False).ratio(); print(f'   {k} {tone[:12]} {n}: {r:.2f} | {got}', flush=True)
                if best is None or r > best[0]: best = (r, q)
            if best and best[0] > 0.97: break
        sf.write(p, best[1], SR)
    y, _ = sf.read(p); return y, 0.12


def reply(word='Down', hz=None):
    """the crowd's one-word answer: six different voices, each cut out of its own take; returns [mono, ...]"""
    out = []
    for name, v in CROWD.items():
        p = os.path.join(SG.CACHE, f'sky_reply_{word}_{name}.wav')
        if not os.path.exists(p):
            best = None
            for n in range(2):
                y = SG.FI.take(f'[shouting happily at a party] {word}! {word}! {word}!', v, n, 0.8); txt, heard = SG.asr(y); T, acc = SG.FI.word_times([word] * 3, heard, len(y) / SR); print(f'   {word} {name} {n}: {acc:.2f} | {txt}', flush=True)
                if best is None or acc > best[0]: best = (acc, y, T)
            _, y, T = best; a = int(max(0, T[1] - 0.03) * SR); b = int(min(len(y) / SR, T[2] - 0.02) * SR); q = y[a:b].copy(); e = np.convolve(np.abs(q), np.ones(900) / 900, mode='same'); on = np.where(e > 0.12 * e.max())[0]; q = q[max(0, on[0] - 300):min(len(q), on[-1] + 1500)]; m = min(len(q), 400); q[:m] *= np.linspace(0, 1, m); m = min(len(q), 1500); q[-m:] *= np.linspace(1, 0, m); sf.write(p, q / (np.abs(q).max() + 1e-9) * 0.8, SR)
        out.append(sf.read(p)[0])
    return out


if __name__ == '__main__':
    import parselmouth
    for k in ([a for a in sys.argv[1:] if a in P] or P):
        f = os.path.join(SG.CACHE, f'sky_{k}.wav')
        if '--new' in sys.argv and os.path.exists(f): os.unlink(f)
        y, L = vocal(k); txt, w = SG.asr(y.astype(np.float32)); pt = parselmouth.Sound(y.astype(np.float64), SR).to_pitch_ac(0.01, 75, voicing_threshold=0.45, pitch_ceiling=700); tt, fq = pt.xs(), pt.selected_array['frequency']; err = []
        for word, syl in P[k][2]:
            for q, ln, nm in syl:
                a = L + q * SPB / 2 + 0.03; b = a + min(ln * SPB / 2 * 0.8, 0.5) - 0.03; m = fq[(tt > a) & (tt < b)]; m = m[m > 0]; err.append(float(round(12 * np.log2(np.median(m) / (SG.nf(nm) * 2 ** (-2 / 12))), 1)) if len(m) else None)
        print(k, f'{len(y) / SR:.2f}s', '| heard:', txt, '| pitch error (semitones):', err, flush=True)
    r = reply(); print('reply', [f'{len(q) / SR:.2f}' for q in r])
