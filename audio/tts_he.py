"""Hebrew narration + timeline: Kokoro driven with hand-written IPA, Whisper (he) as the listening check.
Usage: python3 tts_he.py project/adult/script_kli.json build/kli
Each line has 'he' (caption text) and 'ipa' with the same number of space-separated words.
"""
import sys, os, json, re, difflib, numpy as np, soundfile as sf, librosa, glob, sherpa_onnx
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kokoro_ipa as K
SR = 24000
MODELS = os.environ.get('HUSS_MODELS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'))
W = MODELS + '/sherpa-onnx-whisper-turbo'
def shift(y, rate):
    return y if abs(rate - 1) < 1e-3 else librosa.resample(y, orig_sr=SR, target_sr=int(round(SR / rate)), res_type='soxr_hq')
def trim(y, top_db=40, pad=0.02):
    _, (a, b) = librosa.effects.trim(y, top_db=top_db); p = int(pad * SR); return y[max(0, a - p):b + p]
def norm(y, peak_db=-3.0):
    m = np.max(np.abs(y)) + 1e-9; return (y / m * 10 ** (peak_db / 20)).astype(np.float32)
def asr():
    enc = (glob.glob(W + '/*encoder.int8.onnx') or glob.glob(W + '/*encoder.onnx'))[0]; dec = (glob.glob(W + '/*decoder.int8.onnx') or glob.glob(W + '/*decoder.onnx'))[0]
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=enc, decoder=dec, tokens=glob.glob(W + '/*tokens.txt')[0], language='he', task='transcribe', num_threads=3)
def hear(rec, y):
    s = rec.create_stream()
    for k, v in (('max_tokens_per_second', '40'), ('max_context_tokens', '440')):
        s.set_option(k, v)   # has_option() is False until an option is set, so always set
    s.accept_waveform(16000, librosa.resample(y, orig_sr=SR, target_sr=16000)); rec.decode_stream(s); return s.result.text.strip()
HEB = lambda s: re.sub(r'[^\u05d0-\u05ea]', '', s)
def score(a, b): return difflib.SequenceMatcher(None, HEB(a), HEB(b)).ratio()
def word_times(ipa_words, dur):
    """split a line's duration over its words by phoneme count, with pauses after punctuation"""
    wt, pause = [], []
    for w in ipa_words:
        core = re.sub(r'[ˈˌː.,!?…:;]', '', w); wt.append(len(core) + 1.2)
        pause.append(6 if re.search(r'(\.\.\.|…)$', w) else 3.5 if re.search(r'[.!?:]$', w) else 2.5 if w.endswith(',') else 0)
    tot = sum(wt) + sum(pause[:-1]); k = dur / tot; t = 0.0; out = []
    for i, w in enumerate(wt):
        s = t; e = t + w * k; out.append((round(s, 3), round(e, 3))); t = e + (pause[i] * k if i < len(wt) - 1 else 0)
    return out
def main(script_path, outdir):
    os.makedirs(outdir + '/lines', exist_ok=True)
    S = json.load(open(script_path, encoding='utf-8')); V = S['voices']; rec = asr()
    t = 0.0; timeline = []; track = []; worst = []
    for i, ln in enumerate(S['lines']):
        p = V[ln['who'][0]]
        y = K.synth(ln['ipa'], p['voice'], ln.get('speed', p['speed']))
        y = norm(trim(shift(np.asarray(y, np.float32), ln.get('rate', p['rate']))), -2.0)
        he_w, ipa_w = ln['he'].split(), ln['ipa'].split(); assert len(he_w) == len(ipa_w), ln['id']
        dur = len(y) / SR; gap = ln.get('gap', 0.10 if i else 0.0); start = t + gap
        words = [{'w': hw, 's': round(start + s, 3), 'e': round(start + e, 3)} for hw, (s, e) in zip(he_w, word_times(ipa_w, dur))]
        sf.write(f"{outdir}/lines/{i:02d}_{ln['id']}.wav", y, SR)
        timeline.append({'id': ln['id'], 'who': ln['who'], 'text': ln['he'], 'start': round(start, 3), 'end': round(start + dur, 3), 'words': words})
        track.append((start, y)); t = start + dur
        heard = hear(rec, y); sc = score(heard, ln['he']); worst.append((sc, ln['id']))
        print(f"{start:6.2f}-{start+dur:6.2f} [{ln['who']}] {ln['id']:9s} {sc:4.2f} | {ln['he']}  || {heard}{'   <--' if sc < 0.8 else ''}")
    total = t + S.get('tail', 0.6); out = np.zeros(int(total * SR) + 1, np.float32)
    for st, y in track: q = int(st * SR); out[q:q + len(y)] += y
    sf.write(f'{outdir}/narration.wav', out, SR)
    json.dump({'title': S['title'], 'duration': round(total, 3), 'sr': SR, 'lang': 'he', 'lines': timeline}, open(f'{outdir}/timeline.json', 'w'), indent=1, ensure_ascii=False)
    print('TOTAL', round(total, 2), 's  mean score', round(float(np.mean([w[0] for w in worst])), 3), ' lowest', sorted(worst)[:6])
if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
