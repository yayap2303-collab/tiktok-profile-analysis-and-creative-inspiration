"""Build narration + timeline from a script JSON.
Usage: python3 tts_build.py project/script.json outdir
"""
import sys, os, json, re, numpy as np, soundfile as sf, librosa, sherpa_onnx
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import clips as CL, prosody as PR, fish as FI
MODELS = os.environ.get('HUSS_MODELS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'))  # folder holding the Kokoro and Parakeet model folders
M = MODELS + '/kokoro-multi-lang-v1_0'
ASR = MODELS + '/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'
SR = 24000      # switched to 44100 by main() when the script says "engine": "fish"
KSR = 24000     # what Kokoro produces
NAMES = 'af_alloy,af_aoede,af_bella,af_heart,af_jessica,af_kore,af_nicole,af_nova,af_river,af_sarah,af_sky,am_adam,am_echo,am_eric,am_fenrir,am_liam,am_michael,am_onyx,am_puck,am_santa'.split(',')
# speaker profiles: kokoro voice, kokoro speed, playback-rate shift (pitch+formant+tempo), gain dB
VOICES = {
  'N': dict(voice='am_fenrir', speed=0.95, rate=1.21, gain=0),  # narrator: matched to the requested sample (~170 Hz, lively, ~235 wpm in-line)
  'K': dict(voice='af_heart', speed=1.08, rate=1.14, gain=0),   # old kid narrator of ep.1 (~236 Hz)
  'B': dict(voice='am_puck',  speed=1.10, rate=1.28, gain=0),   # bully kid
  'D': dict(voice='am_onyx',  speed=0.92, rate=1.00, gain=0),   # DJ, slow & deep
  'M': dict(voice='am_michael',speed=1.18, rate=1.06, gain=0),  # panicking mayor
  'S': dict(voice='am_onyx',  speed=1.00, rate=0.86, gain=0),   # snowman (deep, used for huss)
}
# Fish Audio cast (public library voices with neutral descriptions, no celebrities, no franchise characters); `rate` > 1 = higher and faster
FISH = {
  'N': dict(fish=FI.NARRATOR, rate=1.045, f0=203),                              # narrator + Huss: the voice of the reference videos
  'G': dict(fish='001262690f2a4eea84aa764cc536df24', rate=1.00, f0=180),        # grandma
  'O': dict(fish='b0f79e4bac084142a2ca8266bd959ae5', rate=1.00, f0=130),        # old man / mayor
  'B': dict(fish='d9ce1833c191476db346efb50aa20722', rate=1.22, f0=150),        # boy, friend, bully
  'L': dict(fish='ee2fa25a56364be9a80d0028eecc6ea4', rate=1.06, f0=260),        # girl
  'A': dict(fish='802e3bc2b27e49c2995d23ef70e6ac89', rate=1.00, f0=150),        # announcer, TV, computer
  'T': dict(fish='9ef1568dbcb041969b70f17a83a2d9a9', rate=0.96, f0=95),         # giant / monster
  'C': dict(fish=FI.NARRATOR, rate=1.00, f0=205),                               # crowd: use with "chorus": [voices]
}
# ---------- lexicon with OOV extensions ----------
BASE_LEX = f'{M}/lexicon-us-en.txt'
# Kokoro (sherpa-onnx) silently SKIPS any word missing from the lexicon, so names and inflections need entries.
MANUAL = {'breadstick': 'b ɹ ˈ ɛ d s t ˌ ɪ k', 'basil': 'b ˈ A z ə l', 'santa': 's ˈ æ n t ə', 'kevin': 'k ˈ ɛ v ə n', 'doug': 'd ˈ ʌ ɡ', 'spud': 's p ˈ ʌ d', 'gerald': 'ʤ ˈ ɛ ɹ ə l d',
          'broccoli': 'b ɹ ˈ ɑ k ə l i', 'zoe': 'z ˈ O i', "zoe's": 'z ˈ O i z',
          'theo': 'θ ˈ i O', "theo's": 'θ ˈ i O z', 'babies': 'b ˈ A b i z', 'baby': 'b ˈ A b i', 'toby': 't ˈ O b i', "toby's": 't ˈ O b i z', 'larry': 'l ˈ æ ɹ i', 'backflips': 'b ˈ æ k f l ɪ p s'}
def build_lexicon(words, out_path):
    lex = {}
    for l in open(BASE_LEX, encoding='utf-8'):
        p = l.rstrip('\n').split(' ', 1)
        if len(p) == 2 and p[0].lower() not in lex: lex[p[0].lower()] = p[1]
    for k, v in MANUAL.items(): lex.setdefault(k, v)
    VOICELESS = set('p t k f θ s ʃ'.split())
    def suffix_s(ph):
        last = ph.split()[-1]
        if last in ('s','z','ʃ','ʒ','ʧ','ʤ'): return ph + ' ɪ z'
        return ph + (' s' if last in VOICELESS else ' z')
    extra = {}
    for w in words:
        lw = w.lower()
        if lw in lex:
            if lw in MANUAL: extra[lw] = MANUAL[lw]
            continue
        ph = None
        if lw.endswith("'s") and lw[:-2] in lex: ph = suffix_s(lex[lw[:-2]])
        elif lw.endswith('s') and lw[:-1] in lex: ph = suffix_s(lex[lw[:-1]])
        elif lw.endswith('es') and lw[:-2] in lex: ph = suffix_s(lex[lw[:-2]])            # husses
        elif lw.endswith('ies') and lw[:-3] + 'y' in lex: ph = lex[lw[:-3] + 'y'] + ' z'   # copies
        elif lw.endswith('ed') and (base := next((b for b in (lw[:-2], lw[:-1], lw[:-3] if lw[-3:-2] == lw[-4:-3] else None) if b and b in lex), None)):
            last = lex[base].split()[-1]                                                   # wanted, hussed, hated, stopped
            ph = lex[base] + (' ᵻ d' if last in ('t', 'd') else ' t' if last in VOICELESS | {'ʧ'} else ' d')
        elif lw.endswith('ing') and (base := next((b for b in (lw[:-3], lw[:-3] + 'e', lw[:-4] if lw[-4:-3] == lw[-5:-4] else None) if b and b in lex), None)):
            ph = lex[base] + ' ɪ ŋ'                                                         # copying, hussing, making, running
        elif '-' in lw and all(x in lex or (x.endswith('s') and x[:-1] in lex) for x in lw.split('-')):
            parts = []
            for x in lw.split('-'):
                parts.append(lex[x] if x in lex else suffix_s(lex[x[:-1]]))
            ph = ' '.join(parts)
        if ph: extra[lw] = ph
        else: print('  !! OOV with no rule:', w)
    with open(out_path, 'w', encoding='utf-8') as f:
        for k, v in extra.items(): f.write(f'{k} {v}\n')
        for l in open(BASE_LEX, encoding='utf-8'): f.write(l)
    return extra
# ---------- engines ----------
def make_tts(lexicon):
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f'{M}/model.onnx', voices=f'{M}/voices.bin', tokens=f'{M}/tokens.txt',
            data_dir=f'{M}/espeak-ng-data', dict_dir=f'{M}/dict', lexicon=f'{lexicon},{M}/lexicon-zh.txt'),
        provider='cpu', num_threads=4), max_num_sentences=1)
    return sherpa_onnx.OfflineTts(cfg)
def make_asr():
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{ASR}/encoder.int8.onnx', decoder=f'{ASR}/decoder.int8.onnx',
        joiner=f'{ASR}/joiner.int8.onnx', tokens=f'{ASR}/tokens.txt', num_threads=4, model_type='nemo_transducer')
def shift(y, rate):
    """play back faster by `rate` (raises pitch+formants, shortens) — the classic sped-up TikTok voice"""
    if abs(rate - 1) < 1e-3: return y
    return librosa.resample(y, orig_sr=SR, target_sr=int(round(SR / rate)), res_type='soxr_hq')
def trim(y, top_db=40, pad=0.02):
    _, (a, b) = librosa.effects.trim(y, top_db=top_db)
    a = max(0, a - int(pad*SR)); b = min(len(y), b + int(pad*SR))
    y = y[a:b].copy(); n = int(0.004*SR); y[:n] *= np.linspace(0,1,n); y[-n:] *= np.linspace(1,0,n)
    return y
def norm(y, peak_db=-3.0):
    return y * (10**(peak_db/20) / (np.max(np.abs(y)) + 1e-9))
def asr_words(asr, y):
    y16 = librosa.resample(y, orig_sr=SR, target_sr=16000)
    s = asr.create_stream(); s.accept_waveform(16000, y16); asr.decode_stream(s); r = s.result
    words, cur = [], None
    for tok, ts in zip(r.tokens, r.timestamps):
        if tok.startswith(' ') or cur is None:
            if cur: words.append(cur)
            cur = {'w': tok.strip(), 's': float(ts)}
        else: cur['w'] += tok
    if cur: words.append(cur)
    return r.text, words
def align_caption_words(script_words, asr_ws, dur):
    """give each script word a start time: match ASR words in order by normalized text, interpolate the rest"""
    normw = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
    times = [None]*len(script_words); j = 0
    for i, w in enumerate(script_words):
        for k in range(j, min(j+4, len(asr_ws))):
            if normw(asr_ws[k]['w']) == normw(w) or (normw(w)[:3] and normw(asr_ws[k]['w']).startswith(normw(w)[:3])):
                times[i] = asr_ws[k]['s']; j = k+1; break
    # fill gaps by character-proportional interpolation
    known = [(i, t) for i, t in enumerate(times) if t is not None]
    if not known: known = [(0, 0.0)]
    if known[0][0] != 0: known.insert(0, (0, 0.0))
    for (i0, t0), (i1, t1) in zip(known, known[1:] + [(len(script_words), dur)]):
        span = script_words[i0:i1]; L = sum(len(x)+1 for x in span) or 1; acc = 0
        for k, w in enumerate(span):
            if times[i0+k] is None: times[i0+k] = t0 + (t1-t0)*acc/L
            acc += len(w)+1
    out = []
    for i, w in enumerate(script_words):
        e = times[i+1] if i+1 < len(script_words) else dur
        out.append({'w': w, 's': round(times[i], 3), 'e': round(max(e, times[i]+0.05), 3)})
    return out
def breath_noise(n, sr=None, seed=0):
    sr = sr or SR
    rng = np.random.default_rng(seed); x = rng.standard_normal(n).astype(np.float32)
    # band-pass 900-5000 Hz via FFT mask
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1/sr); X[(f < 900) | (f > 5000)] = 0; x = np.fft.irfft(X, n).astype(np.float32)
    env = np.exp(-np.linspace(0, 6, n)) * np.minimum(1, np.linspace(0, 12, n)); return x*env/np.max(np.abs(x))
def whisperize(y, seed=0, keep=0.12):
    """unvoiced copy of a line: each STFT frame's formant envelope (cepstral smoothing) excites white noise"""
    n_fft, hop = 1024, 256
    X = librosa.stft(y, n_fft=n_fft, hop_length=hop); mag = np.abs(X) + 1e-7
    cep = np.fft.irfft(np.log(mag), axis=0); L = 34
    cep[L:-L] = 0; env = np.exp(np.fft.rfft(cep, axis=0).real)[:mag.shape[0]]
    rng = np.random.default_rng(seed); ph = np.exp(2j*np.pi*rng.random(mag.shape))
    f = librosa.fft_frequencies(sr=SR, n_fft=n_fft); tilt = np.clip((f - 250) / 900, 0, 1)[:, None] * (1 + 0.6*np.clip((f - 2000) / 3000, 0, 1))[:, None]
    w = librosa.istft(env * ph * tilt, hop_length=hop, length=len(y)).astype(np.float32)
    w = norm(w, -2.0) + keep * norm(librosa.effects.preemphasis(y), -2.0)
    return norm(w, -2.0)
def room(y, secs=1.6, wet=0.35, seed=3):
    """cheap mono reverb: exponentially decaying noise impulse"""
    rng = np.random.default_rng(seed); n = int(secs*SR); ir = rng.standard_normal(n).astype(np.float32) * np.exp(-np.linspace(0, 7, n)).astype(np.float32)
    from scipy.signal import fftconvolve
    ir[0] = 0; wetsig = fftconvolve(y, ir)[:len(y) + n]; wetsig = np.pad(wetsig, (0, len(y) + n - len(wetsig))).astype(np.float32); wetsig = wetsig / (np.max(np.abs(wetsig)) + 1e-9)
    out = np.zeros(len(y) + n, np.float32); out[:len(y)] += y / (np.max(np.abs(y)) + 1e-9); out += wet * wetsig
    keep = len(y) + int(0.7*SR); out = out[:keep]; m = int(0.5*SR); out[-m:] *= np.linspace(1, 0, m)
    return out
def line_fx(y, fx, seed=0):
    """returns (audio, time_scale) for a per-line effect"""
    if fx == 'whisper': return whisperize(y, seed), 1.0
    if fx == 'giant':   # deep, slow, half-whispered, big room
        r = 0.74; d = shift(y, r); d = 0.55 * norm(d, -2.0) + 0.75 * whisperize(d, seed, keep=0.0)
        return norm(room(d, 2.2, 0.45, seed), -2.0), 1 / r
    if fx == 'titan':   # a friendly giant: deep and roomy but every word stays clear
        r = 0.80; d = norm(shift(y, r), -2.0); return norm(room(d, 2.0, 0.30, seed), -2.0), 1 / r
    if fx == 'stone':   # a shy stone giant: almost normal speed, an octave of rumble under every word, a town square around him, no long tail
        r = 0.90; d = norm(shift(y, r), -2.0); sub = librosa.effects.pitch_shift(d, sr=SR, n_steps=-12, res_type='soxr_hq')
        from scipy.signal import butter, sosfilt
        sub = sosfilt(butter(2, 420, 'lowpass', fs=SR, output='sos'), sub).astype(np.float32); d = norm(d + 0.55 * sub, -2.0)
        y = room(d, 1.5, 0.20, seed); n = min(len(y), len(d) + int(0.22 * SR)); y = y[:n].copy(); f = int(0.20 * SR); y[-f:] *= np.linspace(1, 0, f) ** 1.5
        return norm(y, -2.0), 1 / r
    if fx == 'door':    # a talking machine door: metal throat, small loudspeaker, a hall behind it
        n = np.arange(len(y)); y0 = norm(y, -2.0); ring = y0 * (0.62 + 0.38 * np.sign(np.sin(2 * np.pi * 58 * n / SR))); comb = ring.copy()
        for ms, g in ((4.3, .55), (8.6, .30), (12.9, .16)): d = int(ms * SR / 1000); comb[d:] += g * ring[:-d]
        from scipy.signal import butter, sosfilt
        comb = sosfilt(butter(2, [170, 6800], 'bandpass', fs=SR, output='sos'), comb); comb = np.tanh(comb / (np.max(np.abs(comb)) + 1e-9) * 1.9)
        return norm(room(norm((0.8 * comb + 0.35 * y0).astype(np.float32), -2.0), 1.1, 0.20, seed), -2.0), 1.0
    return y, 1.0
def koko(tts, text, sid, speed):
    """Kokoro speech at the working sample rate"""
    y = np.asarray(tts.generate(text, sid=sid, speed=speed).samples, np.float32)
    return y if SR == KSR else librosa.resample(y, orig_sr=KSR, target_sr=SR, res_type='soxr_hq')
def level(y, target=-19.7, peak=-1.5):
    """scale the speaking part of a line to `target` dB RMS, soft-limit what sticks out"""
    e = FI.env(y, SR); act = e > np.percentile(e, 95) * 0.08; r = 20 * np.log10(np.sqrt(np.mean(e[act] ** 2)) + 1e-9)
    y = y * 10 ** ((target - r) / 20); c = 10 ** (peak / 20); k = 0.6 * c; a = np.abs(y)
    return np.where(a <= k, y, np.sign(y) * (k + (c - k) * np.tanh((a - k) / (c - k)))).astype(np.float32)
def crowd(text, who, asr, takes=2, tone=None, seed=0):
    """several voices shout the same words together (Fish): starts lined up, a little spread in time, pitch and loudness, short room"""
    rng = np.random.default_rng(seed); L = []
    for k, v in enumerate(who):
        prof = VOICES[v]; y = FI.passage([{'id': f'c{k}', 'text': text, 'tone': tone or 'crowd shouting together'}], prof['fish'], lambda q: asr_words(asr, q), takes=takes, f0=prof.get('f0', 205.0))[0][0][0]
        L.append(level(trim(shift(y, prof['rate'] * (1 + 0.05 * (rng.random() - 0.5))), top_db=34, pad=0.01), -21))
    n = int(np.median([len(y) for y in L])); L = [PR.faster(y, SR, float(np.clip(len(y) / n, 0.8, 1.35))) for y in L]
    out = np.zeros(max(len(y) for y in L) * 1 + int(0.12 * SR), np.float32)
    for k, y in enumerate(L):
        for c in range(2):                                    # each voice twice: once close, once smaller and a hair later
            d = int((0.004 + 0.035 * rng.random() + 0.03 * c) * SR); z = shift(y, 1.0 + 0.06 * (rng.random() - 0.5)) if c else y; z = z[:len(out) - d]; out[d:d + len(z)] += z * (0.45 if c else 1.0)
    return room(out, 1.1, 0.22, seed + 1)
def voice_polish(y):
    """voice-over chain for the whole track: rumble cut, gentle compression, a touch of presence"""
    from scipy.signal import butter, sosfilt
    y = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), y); h = int(0.002 * SR); n = len(y) // h + 1; p = np.pad(y, (0, n * h - len(y)))
    e = 20 * np.log10(np.sqrt((p.reshape(n, h) ** 2).mean(1)) + 1e-7); g = np.zeros(n); cur = 0.0; at, rl = np.exp(-0.002 / 0.006), np.exp(-0.002 / 0.090)
    for i in range(n):
        want = -max(0.0, e[i] + 21.0) * (1 - 1 / 2.4); cur = want + (cur - want) * (at if want < cur else rl); g[i] = cur
    gain = 10 ** (np.interp(np.arange(len(y)), np.arange(n) * h + h / 2, g) / 20); y = y * gain
    air = sosfilt(butter(1, 3500, 'high', fs=SR, output='sos'), y); return (y + 0.22 * air).astype(np.float32)
def huss_chant(tts, prof, count, style, seed=0):
    """rapid training-breath triplets like the meme (~0.24 s apart), each 'huss' = TTS syllable + exhale noise"""
    sid = NAMES.index(prof['voice'])
    h = trim(shift(koko(tts, 'Huss!', sid, 1.55 if style != 'big' else 0.9), prof['rate']), top_db=38, pad=0.005)
    if style == 'big':
        # giant snowman HUSS: slow, deep, with long exhale
        h = trim(shift(h, 0.92))
        noise = breath_noise(int(1.6*SR), seed=seed) * 0.55
        out = np.zeros(len(noise) + len(h), np.float32); out[:len(h)] += norm(h, -2); out[int(0.08*SR):int(0.08*SR)+len(noise)] += noise
        return norm(out, -1.5), [0.0]
    h = norm(h, -2.5); spacing = 0.24; group_gap = 0.96
    starts = []
    for g in range((count + 2)//3):
        for k in range(min(3, count - 3*g)): starts.append(g*group_gap + k*spacing)
    total = starts[-1] + len(h)/SR + 0.05
    out = np.zeros(int(total*SR) + 1, np.float32)
    for i, st in enumerate(starts):
        hh = shift(h, 1.0 + 0.04*((i % 3) - 1))   # tiny pitch variation per breath
        p = int(st*SR); out[p:p+len(hh)] += hh[:len(out)-p]
        bn = breath_noise(int(0.16*SR), seed=seed+i) * 0.22
        out[p:p+len(bn)] += bn[:len(out)-p]
    return norm(out, -2.0), starts
# ---------- main ----------
def main(script_path, outdir):
    os.makedirs(outdir, exist_ok=True); os.makedirs(f'{outdir}/lines', exist_ok=True)
    global SR
    S = json.load(open(script_path, encoding='utf-8')); fishy = S.get('engine') == 'fish'
    if fishy:
        SR = FI.SR
        for k, v in FISH.items(): VOICES[k] = dict(VOICES.get(k, VOICES['N']), **v)
    for k, v in S.get('voices', {}).items(): VOICES[k] = dict(VOICES.get(k, {}), **v)
    for ln in S['lines']: ln['text'] = ln['text'].replace('’', "'").replace('‘', "'")   # curly quotes split words in the TTS front end
    allwords = set(w for ln in S['lines'] for w in re.findall(r"[A-Za-z][A-Za-z'\-]*", ln['text'].replace('*', '')))
    lexpath = f'{outdir}/lexicon-ext.txt'; extra = build_lexicon(allwords, lexpath); print('lexicon extensions:', extra)
    tts = make_tts(lexpath); asr = make_asr()
    def clip_of(ln):                                     # a recorded clip replaces the voice only when its file is there
        c = ln.get('clip') or ('almost3' if CL.is_almost(ln['text']) else None); return c if c and CL.have(c) else None
    def says_patrick(ln): return bool(re.search(r"\bPatrick\b", ln['text'])) and CL.have('patrick')
    def is_special(ln): return bool(ln.get('wav') or ln.get('huss') or clip_of(ln) or says_patrick(ln))
    # Fish: consecutive lines of one speaker are spoken in one go, then cut back into lines
    said = {}; group = []
    def flush():
        if not group: return
        prof = VOICES[S['lines'][group[0]]['who'][0]]; ls = [S['lines'][g] for g in group]
        parts, acc = FI.passage(ls, prof['fish'], lambda y: asr_words(asr, y), takes=S.get('takes', 3), f0=prof.get('f0', 205.0), want_range=prof.get('range', 20.0))
        if acc < 0.90 and len(ls) > 1:                        # a word went missing: speak these lines one by one
            for g, l in zip(group, ls): said[g] = FI.passage([l], prof['fish'], lambda y: asr_words(asr, y), takes=S.get('takes', 3), f0=prof.get('f0', 205.0), want_range=prof.get('range', 20.0))[0][0]
        else:
            for g, x in zip(group, parts): said[g] = x
        group.clear()
    if fishy:
        for i, ln in enumerate(S['lines']):
            ok = VOICES[ln['who'][0]].get('fish') and not is_special(ln) and not ln.get('chorus')
            if group and (not ok or ln['who'] != S['lines'][group[-1]]['who'] or ln.get('solo') or S['lines'][group[-1]].get('solo') or sum(len(S['lines'][g]['text']) for g in group) + len(ln['text']) > 230): flush()
            if ok: group.append(i)
        flush()
    # "fit": an older timeline of the same script. Every line starts where it used to (later lines move only when a new line is longer),
    # so scenes and sounds that were placed on the old narration stay in place; timeline['shift'] = [[old start, seconds moved], ...]
    fit = json.load(open(S['fit']))['lines'] if S.get('fit') else None; moved = 0.0; shifts = []
    t = 0.0; timeline = []; track = []
    for i, ln in enumerate(S['lines']):
        prof = VOICES[ln['who'][0]]; sid = NAMES.index(prof.get('voice', VOICES['N']['voice']))
        clip_chant = None
        if ln.get('huss') and not (ln['id'] == 'bighuss' or ln.get('style') == 'big') and not ln.get('synth'):
            clip_chant = CL.huss_chant(ln['huss'], SR)          # the user's own 'Huss! Huss! Huss!'
        clip_name = clip_of(ln)
        if clip_chant is not None or clip_name:
            if clip_chant is not None: y, starts = clip_chant; meta_words = ['Huss!'] * len(starts)
            else:
                y, meta = CL.load(clip_name, SR); y = y.copy(); starts = list(meta['onsets']); meta_words = meta['words']
                if ln.get('skip'):                               # leave out the first seconds of the clip's build-up
                    k0 = float(ln['skip']); y = y[int(k0 * SR):].copy(); q0 = int(0.12 * SR); y[:q0] *= np.linspace(0, 1, q0); starts = [q - k0 for q in starts]
            tw = re.findall(r"[A-Za-z!.,']+", ln['text'])
            cap_words = tw if len(tw) == len(starts) else meta_words
            words = [{'w': cw.strip('.,'), 's': round(st, 3), 'e': round(st + 0.3, 3)} for cw, st in zip(cap_words, starts)]
            asr_text = '(user clip: %s)' % (clip_name or 'huss3')
        elif says_patrick(ln):
            # say everything with TTS except the name, which is the user's 'Patrick' clip
            pc, pm = CL.load('patrick', SR); toks = ln['text'].split(); chunks = []
            for w in toks:
                if re.sub(r'[^A-Za-z]', '', w) == 'Patrick': chunks.append(('P', [w]))
                elif chunks and chunks[-1][0] == 'T': chunks[-1][1].append(w)
                else: chunks.append(('T', [w]))
            ys, words, tpos, asr_parts = [], [], 0.0, []
            for kind, ws in chunks:
                if kind == 'P': yy = pc.copy(); wl = [{'w': ws[0], 's': pm['onsets'][0], 'e': len(pc)/SR}]; asr_parts.append('Patrick')
                else:
                    if prof.get('fish'): yy = level(trim(shift(FI.passage([dict(ln, text=' '.join(ws), say=None)], prof['fish'], lambda y: asr_words(asr, y), takes=S.get('takes', 3), f0=prof.get('f0', 205.0))[0][0][0], prof['rate'])))
                    else: yy = norm(trim(shift(koko(tts, re.sub(r"\bMe\b", 'me', ' '.join(ws)), sid, ln.get('speed', prof['speed'])), prof['rate'])), -2.0)
                    at, aw = asr_words(asr, yy); asr_parts.append(at); wl = align_caption_words(ws, aw, len(yy)/SR)
                for w in wl: words.append({'w': w['w'].replace('*', ''), 's': round(w['s'] + tpos, 3), 'e': round(w['e'] + tpos, 3)})
                ys.append(yy); ys.append(np.zeros(int(0.03*SR), np.float32)); tpos += len(yy)/SR + 0.03
            y = np.concatenate(ys[:-1]); asr_text = ' '.join(asr_parts)
        elif ln.get('huss'):
            style = 'big' if ln['id'] == 'bighuss' or ln.get('style') == 'big' else 'chant'
            if ln['who'] == 'NS':   # kid + snowman in unison
                y1, starts = huss_chant(tts, VOICES['N'], ln['huss'], style, seed=i*10)
                y2, _ = huss_chant(tts, VOICES['S'] | {'rate': 0.95}, ln['huss'], style, seed=i*10+5)
                n = max(len(y1), len(y2)); y = np.zeros(n, np.float32); y[:len(y1)] += y1; y[:len(y2)] += 0.8*y2; y = norm(y, -2.0)
            elif ln['who'] == 'S' and style != 'big':
                y, starts = huss_chant(tts, VOICES['S'] | {'rate': 0.95}, ln['huss'], style, seed=i*10)
            else:
                y, starts = huss_chant(tts, prof, ln['huss'], style, seed=i*10)
            cap_words = (re.findall(r"[A-Za-z!.,']+", ln['text']) * 3)[:len(starts)]
            words = [{'w': cw.strip('.,'), 's': round(st, 3), 'e': round(st + (0.22 if style!='big' else 1.2), 3)} for cw, st in zip(cap_words, starts)]
            asr_text = '(huss chant)'
        elif ln.get('wav'):                                       # a ready recording (project-relative path); words are spread over it
            y, sr0 = sf.read(ln['wav'], dtype='float32', always_2d=True); y = y.mean(1); y = y if sr0 == SR else librosa.resample(y, orig_sr=sr0, target_sr=SR)
            y = level(y, -19.7 + ln.get('gain', 0)); cw = ln['text'].replace('*', '').split(); asr_text = '(recording)'; words = [{'w': w, 's': round(j * len(y) / SR / len(cw), 3), 'e': round((j + 1) * len(y) / SR / len(cw), 3)} for j, w in enumerate(cw)]
        elif fishy and ln.get('chorus'):
            y = level(crowd(ln['text'].replace('*', ''), ln['chorus'], asr, takes=S.get('takes', 3) - 1 or 1, tone=ln.get('tone'), seed=i), -19.0 + ln.get('gain', 0))
            asr_text, aw = asr_words(asr, y); cw = ln['text'].split(); T, _ = FI.word_times((ln.get('hear') or ln['text']).split(), aw, len(y)/SR)
            words = [{'w': w, 's': round(T[j], 3), 'e': round(max(T[j] + 0.05, T[j + 1] if j + 1 < len(cw) else len(y)/SR), 3)} for j, w in enumerate(cw)]
        elif i in said:
            y = trim(shift(said[i][0], ln.get('rate', prof['rate'])), top_db=42, pad=0.03)
            y = level(PR.tighten(y, SR, keep=ln.get('pause', 0.10), longer=0.17, db=-38), -19.7 + ln.get('gain', 0))
            ln['text'] = ln['text'].replace('*', ''); asr_text, aw = asr_words(asr, y); cw = ln['text'].split()
            hw = (ln.get('hear') or ln['text']).split(); T, _ = FI.word_times(hw if len(hw) == len(cw) else cw, aw, len(y)/SR)
            words = [{'w': w, 's': round(T[j], 3), 'e': round(max(T[j] + 0.05, T[j + 1] if j + 1 < len(cw) else len(y)/SR), 3)} for j, w in enumerate(cw)]
        else:
            # capitalised 'Me' is read as 'May' by the Kokoro front end; the caption keeps the original text
            # 'Me' -> 'me'; *word* marks a word that gets a pitch lift; a voice with `k` gets a wider melody and shorter pauses
            marks = [w.startswith('*') for w in ln['text'].split()]; ln['text'] = ln['text'].replace('*', '')
            y = koko(tts, re.sub(r"\bMe\b", 'me', ln['text']), sid, ln.get('speed', prof['speed'])); k = ln.get('k', prof.get('k', 0))
            y = trim(shift(y, ln.get('rate', prof['rate'])))
            if k: y = PR.tighten(y, SR, keep=ln.get('pause', prof.get('pause', 0.06)))
            y = norm(y, -2.0)
            asr_text, aw = asr_words(asr, y)
            words = align_caption_words(ln['text'].split(), aw, len(y)/SR)
            if k:
                lf = [(w['s'], w['e'], ln.get('lift', prof.get('lift', 3.5)), 2.0) for w, m in zip(words, marks) if m]
                y = norm(PR.lively(y, SR, k=k, shift=ln.get('up', prof.get('up', 0.0)), lifts=lf), -2.0)
        if ln.get('fx'):
            y, k = line_fx(y, ln['fx'], seed=i)
            for w in words: w['s'] = round(w['s'] * k, 3); w['e'] = round(w['e'] * k, 3)
        gap = ln.get('gap', 0.10 if i else 0.0)
        if fit and i in said and i + 1 < len(fit):
            slot = fit[i + 1]['start'] - fit[i]['start'] - 0.05; f = min(ln.get('squeeze', 1.08), len(y) / SR / slot)
            if f > 1.005:
                y = PR.faster(y, SR, f)
                for w in words: w['s'] = round(w['s'] / f, 3); w['e'] = round(w['e'] / f, 3)
        start = t + gap; dur = len(y)/SR
        if fit: start = max(fit[i]['start'] + moved, t + min(gap, 0.05)); moved = start - fit[i]['start']; shifts.append([fit[i]['start'], round(moved, 3)])
        sf.write(f"{outdir}/lines/{i:02d}_{ln['id']}.wav", y, SR)
        mouth = FI.mouth_track(y, SR, words)
        for w in words: w['s'] = round(w['s'] + start, 3); w['e'] = round(w['e'] + start, 3)
        ring = 0.72 if ln.get('chorus') else 0.0              # the echo after a crowd shout may run into the next line
        if ring: words[-1]['e'] = round(max(words[-1]['s'] + 0.25, min(words[-1]['e'], start + dur - ring - 0.45)), 3)
        timeline.append({'id': ln['id'], 'who': ln['who'], 'text': ln['text'], 'start': round(start, 3), 'end': round(start+dur-ring, 3), 'words': words, 'mouth': mouth})
        track.append((start, y)); t = start + dur - ring
        flag = '' if (ln.get('huss') or ln.get('wav') or clip_name or 'Patrick' in ln['text']) else ('' if re.sub(r'[^a-z]','',asr_text.lower()) == re.sub(r'[^a-z]','',ln['text'].lower()) else '   <-- ASR mismatch')
        print(f"{start:6.2f}-{start+dur:6.2f} [{ln['who']}] {ln['text']}  | ASR: {asr_text}{flag}")
    total = max(t + S.get('tail', 0.6), max(st + len(y)/SR for st, y in track) + 0.05)
    out = np.zeros(int(total*SR)+1, np.float32)
    for st, y in track: p = int(st*SR); out[p:p+len(y)] += y
    if fishy: out = voice_polish(out); out *= min(1.0, 0.97 / (np.abs(out).max() + 1e-9))
    sf.write(f'{outdir}/narration.wav', out, SR)
    json.dump({'title': S['title'], 'duration': round(total, 3), 'sr': SR, 'lines': timeline, **({'shift': shifts} if fit else {})}, open(f'{outdir}/timeline.json', 'w'), indent=1)
    print('TOTAL', round(total, 2), 's')
if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
