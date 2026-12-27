"""The three door songs of the colour-battle series, part two (words and melodies written for it). 140 BPM, G minor, eight beats each.
Robot:    Grandma-Tron! Beep boop beep! / Grandma-Tron! Got the beat!
Headspin: Spin, granny, spin, spin! / Round and round, upside down!
One move: (Huss! Huss! Huss!) One move! / (Huss! Huss! Huss!) Best move!"""
import os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sing as SG
from synth import SR
BPM = 140.0; SPB = 60 / BPM
N, B, A, L_ = SG.FI.NARRATOR, 'd9ce1833c191476db346efb50aa20722', '802e3bc2b27e49c2995d23ef70e6ac89', 'ee2fa25a56364be9a80d0028eecc6ea4'
O = SG.CACHE
# (words, voice, [(word, [(eighth note number, length, note)])])   written in A minor, sung two semitones lower
P = {
 'r1': ('Grandma Tron! Beep, boop, beep!', A, [('Grandma', [(0, 1, 'A3'), (1, 1, 'A3')]), ('Tron!', [(2, 1.8, 'E4')]), ('Beep,', [(4, 1, 'A4')]), ('boop,', [(5, 1, 'A3')]), ('beep!', [(6, 1.8, 'A4')])]),
 'r2': ('Grandma Tron! Got the beat!', A, [('Grandma', [(0, 1, 'A3'), (1, 1, 'A3')]), ('Tron!', [(2, 1.8, 'E4')]), ('Got', [(4, 1, 'D4')]), ('the', [(5, 1, 'C4')]), ('beat!', [(6, 1.9, 'A3')])]),
 'g1': ('Spin, granny, spin, spin!', L_, [('Spin,', [(0, 1.8, 'E4')]), ('granny,', [(2, 1, 'G4'), (3, 1, 'E4')]), ('spin,', [(4, 1.8, 'A4')]), ('spin!', [(6, 1.8, 'A4')])]),
 'g2': ('Round and round, upside down!', L_, [('Round', [(0, 1, 'C4')]), ('and', [(1, 1, 'D4')]), ('round,', [(2, 1.8, 'E4')]), ('upside', [(4, 1, 'G4'), (5, 1, 'E4')]), ('down!', [(6, 2.4, 'A4')])]),
 'm': ('One move! Best move!', N, [('One', [(0, 1.8, 'E4')]), ('move!', [(2, 1.9, 'G4')]), ('Best', [(8, 1.8, 'G4')]), ('move!', [(10, 3.0, 'A4')])]),
}
TONES = {A: ['chanting on the beat, clear words', 'excited announcer, rhythmic, clear', 'shouting happily, clear words'], None: ['singing, energetic pop vocal', 'excited, clear, rhythmic', 'shouting happily, clear words']}
FORM = {A: 1.0, B: 1.10, L_: 1.03, N: 1.0}


def vocal(k):
    """polished lead (mono) and its lead-in time, remembered on disk; the take whose SUNG version is understood best wins"""
    p = os.path.join(O, f'color2_{k}.wav')
    if not os.path.exists(p):
        import difflib
        text, v, ph = P[k]; words = [w for w, _ in ph]; ref = ' '.join(SG.FI.nrm(w) for w in words); best = None
        for tone in TONES.get(v, TONES[None]):
            for n in range(3):
                y = SG.FI.take(f'[{tone}] {text}', v, n, 0.8); txt, heard = SG.asr(y); T, acc = SG.FI.word_times(words, heard, len(y) / SR)
                if acc < 0.74: print('   skip', k, tone[:18], n, round(acc, 2), txt); continue
                z, lead = SG.sing(y, T, ph, SPB, key=-2, lead=0.12, formant=FORM[v]); q = SG.polish(z); got, _ = SG.asr(q.astype(np.float32)); r = difflib.SequenceMatcher(None, ref, ' '.join(SG.FI.nrm(w) for w in got.split())).ratio(); print('  ', k, tone[:18], n, round(r, 2), '|', got)
                if best is None or r > best[0]: best = (r, q)
            if best and best[0] > 0.95: break
        sf.write(p, best[1], SR); print(k, 'best', round(best[0], 2))
    y, _ = sf.read(p); return y, 0.12


if __name__ == '__main__':
    for k in ([a for a in sys.argv[1:] if a in P] or P):
        f = os.path.join(O, f'color2_{k}.wav')
        if '--new' in sys.argv and os.path.exists(f): os.unlink(f)
        y, L = vocal(k); print(k, f'{len(y) / SR:.2f}s ready', flush=True)
