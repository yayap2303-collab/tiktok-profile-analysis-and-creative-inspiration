"""Repair finished episodes: the chant recording used to run on into "you see". Silences that tail in build/<slug>/narration.wav
(same length, so the picture and every later word stay where they are). Then build the mix again and join.
Usage: python3 tools/qa/cut_tail.py build/<slug> [build/<slug2> ...]"""
import sys, os, json, shutil, numpy as np, soundfile as sf, librosa
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sys.path.insert(0, os.path.join(R, 'audio'))
import clips as CL


def main(b):
    tl = json.load(open(f'{b}/timeline.json')); nar = f'{b}/narration.wav'; keep = f'{b}/narration_before_cut.wav'
    if not os.path.exists(keep): shutil.copy(nar, keep)
    y, sr = sf.read(keep, dtype='float32'); mono = y if y.ndim == 1 else y.mean(1); c = CL.CLIPS['huss3']; end = c['end']
    ref, _ = librosa.load(os.path.join(CL.ROOT, c['file']), sr=sr, mono=True); full = len(ref) / sr; n = 0
    for l in tl['lines']:
        w = l['words']; h = [x for x in w if x['w'].lower().strip('!.,?').startswith('huss')]
        if len(h) != len(w) or len(h) % 3: continue
        for g in range(0, len(h), 3):
            p0 = h[g]['s'] - c['onsets'][0]; k = int(full * sr); hop = int(0.004 * sr); best = (-1, 0)
            pic = lambda z: np.log(np.abs(librosa.stft(z, n_fft=1024, hop_length=hop))[4:200] + 1e-2 * np.abs(z).max())
            A = pic(ref); A = A - A.mean()                                        # compare pictures of the sound: filters in the mix do not matter
            for d in np.arange(-0.10, 0.1001, 0.004):
                a = int((p0 + d) * sr)
                if a < 0 or a + k > len(mono): continue
                B = pic(mono[a:a + k]); B = B[:, :A.shape[1]] - B.mean(); q = float((A[:, :B.shape[1]] * B).sum() / (np.linalg.norm(A) * np.linalg.norm(B) + 1e-9))
                if q > best[0]: best = (q, d)
            if best[0] < 0.55: print(f"  {l['id']} group {g // 3}: no recording here (match {best[0]:.2f}), left alone"); continue
            p = p0 + best[1]; a, b1 = int((p + end - 0.03) * sr), int((p + end) * sr); stop = p + full + 0.03
            if g + 3 < len(h): stop = min(stop, h[g + 3]['s'] - 0.012)
            f = np.linspace(1, 0, b1 - a); y[a:b1] = (y[a:b1].T * f).T; y[b1:int(stop * sr)] = 0; n += 1
            print(f"  {l['id']} group {g // 3}: at {p:.3f} s, match {best[0]:.2f}, silent {p + end:.3f}-{stop:.3f}")
    sf.write(nar, y, sr); print(b, 'repaired' if n else 'nothing to repair', n)


for b in sys.argv[1:]: main(b.rstrip('/'))
