"""Objective checks for a mix: ASR word accuracy vs the script, voice/music ratio, spectrogram image."""
import sys, os, json, re, numpy as np, soundfile as sf, librosa, librosa.display
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
bdir = sys.argv[1]
tl = json.load(open(f'{bdir}/timeline.json'))
mix, sr = sf.read(f'{bdir}/mix.wav', dtype='float32'); mono = mix.mean(axis=1)
# --- ASR on the final mix
from tts_build import make_asr, asr_words
asr = make_asr(); y24 = librosa.resample(mono, orig_sr=sr, target_sr=24000)
_, ws = asr_words(asr, y24)
hyp = [re.sub(r"[^a-z']", '', w['w'].lower()) for w in ws]; hyp = [h for h in hyp if h]
ref = []
for l in tl['lines']:
    ref += [re.sub(r"[^a-z']", '', w['w'].lower()) for w in l['words']]
ref = [r for r in ref if r]
import difflib
sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
match = sum(b.size for b in sm.get_matching_blocks())
print(f'ASR on mix: {match}/{len(ref)} script words matched ({100*match/len(ref):.1f}%), hyp words {len(hyp)}')
miss = [ref[i1:i2] for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag in ('replace', 'delete')]
print('missed:', miss[:25])
# --- stems ratio
import pyloudnorm as pyln
m = pyln.Meter(sr)
st = {k: sf.read(f'{bdir}/stem_{k}.wav', dtype='float32')[0] for k in ('voice', 'music', 'fx')}
for k, v in st.items():
    act = v[np.max(np.abs(v), axis=1) > 1e-4]
    print(k, 'LUFS(active)', round(m.integrated_loudness(act), 2) if len(act) > sr else 'n/a')
