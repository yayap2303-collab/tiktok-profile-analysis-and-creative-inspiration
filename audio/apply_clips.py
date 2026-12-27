"""Swap the synthesized huss chants of an already-built episode for the user's 'Huss! Huss! Huss!' clip,
keeping the timeline (and so the rendered video) unchanged: each clip is placed so its huss onsets land on
the chant's caption times, and its tail is faded out before the next line starts.
Usage: python3 audio/apply_clips.py build/<slug> project/bank/script_<slug>.json
Keeps the previous narration as narration_synth.wav."""
import sys, os, json, shutil, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import clips as CL


def main(bdir, script_path):
    tl = json.load(open(os.path.join(bdir, 'timeline.json'))); S = json.load(open(script_path, encoding='utf-8'))
    sr = tl.get('sr', 24000); src = {ln['id']: ln for ln in S['lines']}
    nar_path = os.path.join(bdir, 'narration.wav'); keep = os.path.join(bdir, 'narration_synth.wav')
    if not os.path.exists(keep): shutil.copy(nar_path, keep)
    base, _ = sf.read(keep, dtype='float32')
    out = base.copy()   # the chant regions are cut out of the synthesized narration; everything else stays bit-identical
    lines = tl['lines']; clip, meta = CL.load('huss3', sr); o0 = meta['onsets'][0]
    for i, l in enumerate(lines):
        ln = src[l['id']]; nxt = lines[i + 1]['start'] if i + 1 < len(lines) else len(out) / sr
        big = l['id'] == 'bighuss' or ln.get('style') == 'big'
        if ln.get('huss') in (3, 6) and not big and not ln.get('synth'):
            starts = [w['s'] for w in l['words']]
            seg = np.zeros(len(out), np.float32)
            for g in range(0, len(starts), 3):
                p = int(round((starts[g] - o0) * sr)); n = min(len(clip), len(seg) - p); seg[p:p + n] += clip[:n]
            # fade the clip tail out so it is gone 30 ms after the next line starts
            e = int((nxt + 0.03) * sr); f = int(0.12 * sr)
            seg[max(0, e - f):e] *= np.linspace(1, 0, min(f, e))[-len(seg[max(0, e - f):e]):]; seg[e:] = 0
            a, b = int(l['start'] * sr), min(len(out), int(l['end'] * sr) + int(0.01 * sr)); out[a:b] = 0
            out += seg; print(f"{l['id']:10s} clip at {starts[0] - o0:6.2f}s ({len(starts)} huss)")
    sf.write(nar_path, out, sr); print('wrote', nar_path)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
