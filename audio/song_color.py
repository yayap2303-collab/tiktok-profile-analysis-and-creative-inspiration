"""The two original songs of the colour-battle series (words and melodies written for it). 126 BPM, G minor.
Chorus: Feel it in your feet (Huss! Huss! Huss!) / Feel it in the street (Huss! Huss! Huss!) / Even when it's gray / nobody can take your beat away!
Flash:  I go left! I go right! / I go faster than the light!"""
import os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sing as SG
from synth import SR
BPM = 126.0; SPB = 60 / BPM; BAR = 4 * SPB
N, B = SG.FI.NARRATOR, 'd9ce1833c191476db346efb50aa20722'
O = SG.CACHE
# (word, [(eighth note number, length, note)])   key: written in A minor, sung two semitones lower
P = {
 'c1': ('Feel it in your feet!', N, [('Feel', [(0, 1, 'A3')]), ('it', [(1, 1, 'C4')]), ('in', [(2, 1, 'D4')]), ('your', [(3, 1, 'C4')]), ('feet!', [(4, 1.0, 'E4')])]),
 'c2': ('Feel it in the street!', N, [('Feel', [(0, 1, 'A3')]), ('it', [(1, 1, 'C4')]), ('in', [(2, 1, 'D4')]), ('the', [(3, 1, 'C4')]), ('street!', [(4, 1.0, 'F4')])]),
 'c3': ("Even when it's gray!", N, [('Even', [(0, 1, 'G4'), (1, 1, 'E4')]), ('when', [(2, 1, 'D4')]), ("it's", [(3, 1, 'C4')]), ('gray!', [(4, 2.4, 'E4')])]),
 'c4': ('Nobody can take your beat away!', N, [('Nobody', [(0, 1, 'E4'), (1, 1, 'D4'), (2, 1, 'D4')]), ('can', [(3, 1, 'D4')]), ('take', [(4, 1, 'E4')]), ('your', [(5, 1, 'D4')]), ('beat', [(6, 1, 'G4')]), ('away!', [(7, 1, 'E4'), (8, 3.4, 'A4')])]),
 'f1': ('I go left! I go right!', B, [('I', [(0, 1, 'A3')]), ('go', [(1, 1, 'C4')]), ('left!', [(2, 1.9, 'E4')]), ('I', [(4, 1, 'C4')]), ('go', [(5, 1, 'E4')]), ('right!', [(6, 1.9, 'G4')])]),
 'f2': ('I go faster than the light!', B, [('I', [(0, 1, 'E4')]), ('go', [(1, 1, 'G4')]), ('faster', [(2, 1, 'A4'), (3, 1, 'G4')]), ('than', [(4, 1, 'E4')]), ('the', [(5, 1, 'D4')]), ('light!', [(6, 2.6, 'A4')])]),
}


TONES = ['singing, energetic pop vocal', 'excited, clear, rhythmic', 'shouting happily, clear words']


def vocal(k):
    """polished lead (mono) and its lead-in time, remembered on disk; the take whose SUNG version is understood best wins"""
    p = os.path.join(O, f'color_{k}.wav')
    if not os.path.exists(p):
        import difflib
        text, v, ph = P[k]; words = [w for w, _ in ph]; ref = ' '.join(SG.FI.nrm(w) for w in words); best = None
        for tone in TONES:
            for n in range(3):
                y = SG.FI.take(f'[{tone}] {text}', v, n, 0.8); txt, heard = SG.asr(y); T, acc = SG.FI.word_times(words, heard, len(y) / SR)
                if acc < 0.9: continue
                z, lead = SG.sing(y, T, ph, SPB, key=-2, lead=0.12, formant=1.10 if v == B else 1.0); q = SG.polish(z); got, _ = SG.asr(q.astype(np.float32)); r = difflib.SequenceMatcher(None, ref, ' '.join(SG.FI.nrm(w) for w in got.split()), autojunk=False).ratio(); print(f'   {k} {tone[:12]} {n}: {r:.2f} | {got}')
                if best is None or r > best[0]: best = (r, q)
            if best and best[0] > 0.97: break
        sf.write(p, best[1], SR)
    y, _ = sf.read(p); return y, 0.12


if __name__ == '__main__':
    import parselmouth
    for k in ([a for a in sys.argv[1:] if a in P] or P):
        f = os.path.join(O, f'color_{k}.wav')
        if '--new' in sys.argv and os.path.exists(f): os.unlink(f)
        y, L = vocal(k); txt, w = SG.asr(y.astype(np.float32)); pt = parselmouth.Sound(y.astype(np.float64), SR).to_pitch_ac(0.01, 75, voicing_threshold=0.45, pitch_ceiling=700); tt, fq = pt.xs(), pt.selected_array['frequency']; err = []
        for word, syl in P[k][2]:
            for q, ln, nm in syl:
                a = L + q * SPB / 2 + 0.03; b = a + min(ln * SPB / 2 * 0.8, 0.5) - 0.03; m = fq[(tt > a) & (tt < b)]; m = m[m > 0]; err.append(float(round(12 * np.log2(np.median(m) / (SG.nf(nm) * 2 ** (-2 / 12))), 1)) if len(m) else None)
        print(k, f'{len(y) / SR:.2f}s', '| heard:', txt, '| pitch error (semitones):', err)
