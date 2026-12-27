import os, sys, numpy as np, librosa, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import kokoro_util as k
names = k.speaker_map().split(',')
text = "In this town, every snowman comes alive at night. Except mine! You see, the baker's snowman sells hot cocoa. He's never tried it."
nwords = len(text.split())
def stats(y, sr):
    f0, vf, _ = librosa.pyin(y, fmin=60, fmax=600, sr=sr, frame_length=1024, hop_length=256)
    f0 = f0[~np.isnan(f0)]
    # speech span (trim silence)
    yt, idx = librosa.effects.trim(y, top_db=35)
    dur = len(yt)/sr
    return np.median(f0), np.percentile(f0,10), np.percentile(f0,90), 60*nwords/dur
print('REFERENCE: F0 median ~235Hz (p10 ~160, p90 ~365), ~240 wpm')
for v in ['af_heart','af_bella','af_sky','af_nova','af_jessica','af_kore','am_puck','am_liam','am_echo','am_michael']:
    sid = names.index(v)
    y, sr = k.say(text, sid, speed=1.1)
    for r in (1.0, 1.1, 1.18):
        yr = librosa.resample(y, orig_sr=sr, target_sr=int(sr/r)) if r != 1.0 else y  # play back at sr -> pitch & speed up by r
        m, p10, p90, wpm = stats(yr, sr)
        print(f'{v:11s} rate x{r:<4} F0 med={m:4.0f} p10={p10:4.0f} p90={p90:4.0f}  wpm={wpm:4.0f}')
        if r == 1.1: sf.write(f'tests/{v}_x{r}.wav', yr, sr)
