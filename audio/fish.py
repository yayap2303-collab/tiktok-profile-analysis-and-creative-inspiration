"""Fish Audio voices for the narration (api.fish.audio, model s2.1-pro-free).
The API key is never stored here: set FISH_API_KEY, or let a network proxy add it to the requests to that host.
- narrator: the public library voice the user picked ("In this town Roblox"); measured 27 Dec 2026: 0.85-0.87 speaker similarity
  to the narrator of the reference page (two of that page's own videos score 0.95-0.97), our old narrator scored 0.55-0.60.
- several takes per passage, the best one is chosen by: words heard correctly, melody range, pitch, pace.
- a passage (several lines in a row by one speaker) is spoken in one go so the story flows, then cut back into its lines."""
import os, re, json, time, pickle, hashlib, subprocess, difflib, numpy as np, soundfile as sf, librosa
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CACHE = os.path.join(ROOT, 'project', 'bank', 'fish'); os.makedirs(CACHE, exist_ok=True)
SR = 44100
MODEL = os.environ.get('FISH_MODEL', 's2.1-pro-free')
NARRATOR = '6eb2ba32c27f4b7fbe149036cc973097'


def _request(body, out):
    raw = out + '.json'; json.dump(body, open(raw, 'w'))
    key = os.environ.get('FISH_API_KEY'); extra = dict(input=f'header = "Authorization: Bearer {key}"\n') if key else {}      # through stdin, so it never shows in the process list
    err = ''
    for k in range(5):
        r = subprocess.run(['curl', '-sS', '-m', '90', '-o', out + '.part', '-w', '%{http_code}', '-X', 'POST', 'https://api.fish.audio/v1/tts',
                            '-H', 'Content-Type: application/json', '-H', f'model: {MODEL}', '--data-binary', f'@{raw}'] + (['-K', '-'] if key else []), capture_output=True, text=True, **extra)
        if r.stdout.strip() == '200':
            os.replace(out + '.part', out); os.unlink(raw); return
        err = r.stdout + ' ' + r.stderr[:160] + ' ' + (open(out + '.part', 'rb').read(200).decode('utf8', 'replace') if os.path.exists(out + '.part') else '')
        time.sleep(2 * (k + 1))
    raise RuntimeError('Fish Audio: ' + err)


def take(text, voice, n=0, temperature=0.9, top_p=0.9):
    """one generation, cached on disk; n = take number"""
    key = hashlib.sha1(json.dumps([MODEL, text, voice, n, temperature, top_p]).encode()).hexdigest()[:20]; p = os.path.join(CACHE, key + '.wav')
    if not os.path.exists(p):
        _request(dict(text=text, reference_id=voice, format='wav', sample_rate=SR, latency='normal', normalize=True, temperature=temperature, top_p=top_p), p)
    y, sr = sf.read(p, dtype='float32', always_2d=True); y = y.mean(1)
    return y if sr == SR else librosa.resample(y, orig_sr=sr, target_sr=SR, res_type='soxr_hq')


def spoken(line):
    """text for the voice: `say` overrides the caption text, `tone` is a [bracket cue], *word* becomes an emphasis cue"""
    t = line.get('say') or line['text']
    t = re.sub(r'\*([^*]+)\*', r'[emphasis] \1', t)
    return (f"[{line['tone']}] " if line.get('tone') else '') + t


NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve', '100': 'onehundred'}
def nrm(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower()); return NUM.get(w, w)


def word_times(words, heard, dur):
    """start time of every script word: character-level alignment of the script with what the recogniser heard"""
    a, ai = '', []
    for i, w in enumerate(words): s = nrm(w); a += s; ai += [i] * len(s)
    b, bt = '', []
    for j, h in enumerate(heard):
        s = nrm(h['w']); e = heard[j + 1]['s'] if j + 1 < len(heard) else min(dur, h['s'] + 0.5)
        for c in range(len(s)): bt.append(h['s'] + (min(e, h['s'] + 0.6) - h['s']) * c / max(1, len(s)))
        b += s
    m = difflib.SequenceMatcher(None, a, b, autojunk=False); T = [None] * len(words); hit = 0
    for blk in m.get_matching_blocks():
        for k in range(blk.size):
            i = ai[blk.a + k]; hit += 1
            if T[i] is None:
                first = blk.a + k == 0 or ai[blk.a + k - 1] != i
                T[i] = bt[blk.b + k] if first else None if blk.size < 2 else bt[blk.b + k] - 0.05 * sum(1 for q in range(blk.a + k) if ai[q] == i)
    known = [(i, t) for i, t in enumerate(T) if t is not None]
    if not known: known = [(0, 0.0)]
    if known[0][0] != 0: known.insert(0, (0, 0.0))
    for (i0, t0), (i1, t1) in zip(known, known[1:] + [(len(words), dur)]):
        L = sum(len(nrm(w)) + 1 for w in words[i0:i1]); acc = 0
        for i in range(i0, i1):
            if T[i] is None: T[i] = t0 + (t1 - t0) * acc / max(1, L)
            acc += len(nrm(words[i])) + 1
    for i in range(1, len(T)): T[i] = max(T[i], T[i - 1] + 0.02)
    return T, hit / max(1, len(a), len(b))


def env(y, sr=SR, hop=0.005):
    h = int(hop * sr); n = len(y) // h
    return np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)


def melody(y, sr=SR):
    import parselmouth
    p = parselmouth.Sound(np.asarray(y, np.float64), sr).to_pitch_ac(0.01, 75.0, voicing_threshold=0.6, pitch_ceiling=620.0).selected_array['frequency']; p = p[p > 0]
    if len(p) < 20: return 0.0, 0.0
    st = 12 * np.log2(p / np.median(p)); return float(np.median(p)), float(np.percentile(st, 95) - np.percentile(st, 5))


def passage(lines, voice, asr_words, takes=3, temperature=0.9, top_p=0.9, f0=205.0, want_range=20.0, log=print):
    """speak consecutive lines in one breath -> list of (samples, [word start times]) per line"""
    text = ' '.join(spoken(l) for l in lines); clean = [l['text'].replace('*', '').split() for l in lines]
    heard_as = [(l.get('hear') or l['text']).replace('*', '').split() for l in lines]      # `hear`: how a word sounds when its spelling is unusual
    if any(len(a) != len(b) for a, b in zip(clean, heard_as)): heard_as = clean
    flat = [w for ws in heard_as for w in ws]
    # choosing a take needs a recogniser pass over every take, so the choice is remembered too
    memo = os.path.join(CACHE, 'pick_' + hashlib.sha1(json.dumps([MODEL, text, clean, heard_as, voice, takes, temperature, top_p, f0, want_range]).encode()).hexdigest()[:20] + '.pkl')
    if os.path.exists(memo): return pickle.load(open(memo, 'rb'))
    with ThreadPoolExecutor(3) as ex: ys = list(ex.map(lambda n: take(text, voice, n, temperature, top_p), range(takes)))
    best = None
    for n, y in enumerate(ys):
        txt, heard = asr_words(y); T, acc = word_times(flat, heard, len(y) / SR); m, r = melody(y)
        e = env(y); act = float((e > np.percentile(e, 95) * 0.05).sum() * 0.005); wpm = 60 * len(flat) / max(0.3, act)
        extra = max(0, len(heard) - len(flat))
        score = 60 * acc - 0.9 * abs(r - want_range) * (1.6 if r < want_range else 0.5) - 4.0 * abs(12 * np.log2(max(60, m) / f0)) / 3 - 0.03 * abs(wpm - 255) - 1.5 * extra
        if best is None or score > best[0]: best = (score, n, y, T, acc, m, r, wpm, txt)
    s, n, y, T, acc, m, r, wpm, txt = best
    log(f'   fish take {n + 1}/{takes}: words {100 * acc:.0f}%  F0 {m:.0f}  range {r:.1f}  {wpm:.0f} wpm' + ('' if acc > 0.93 else f'   <-- heard: {txt}'))
    # cut between lines at the quietest point of the pause
    e = np.convolve(env(y), np.ones(5) / 5, mode='same'); cuts = [0]; k = 0
    for ws in clean[:-1]:
        k += len(ws); a = max(T[k - 1] + 0.10, T[k] - 0.60); b = T[k] + 0.10
        i0, i1 = int(a / 0.005), max(int(a / 0.005) + 2, int(b / 0.005)); seg = e[i0:i1]
        if len(seg) == 0: cuts.append(int(T[k] * SR)); continue
        q = seg < max(seg.min() * 2.5, 1e-3); j = int(np.argmin(seg)); lo = hi = j
        while lo > 0 and q[lo - 1]: lo -= 1
        while hi < len(q) - 1 and q[hi + 1]: hi += 1
        cuts.append(int((i0 + (lo + hi) / 2) * 0.005 * SR))
    cuts.append(len(y)); out = []; k = 0
    for i, ws in enumerate(clean):
        out.append((y[cuts[i]:cuts[i + 1]].copy(), [T[k + j] - cuts[i] / SR for j in range(len(ws))])); k += len(ws)
    pickle.dump((out, acc), open(memo, 'wb')); return out, acc


def letters_to_mouth(word):
    """rough mouth shapes for the letters of a word: M closed, F teeth on lip, O round, A open, E wide, S small"""
    w = re.sub(r'[^a-z]', '', word.lower()); out = []; i = 0
    while i < len(w):
        d = w[i:i + 2]; c = w[i]
        if d in ('oo', 'ou', 'ow', 'oa'): out += ['O', 'O']; i += 2; continue
        if d in ('ee', 'ea', 'ie', 'ei', 'ey'): out += ['E', 'E']; i += 2; continue
        if d in ('th', 'sh', 'ch'): out.append('S'); i += 2; continue
        if c in 'mbp': out.append('M')
        elif c in 'fv': out.append('F')
        elif c in 'ouw': out.append('O')
        elif c == 'a': out.append('A')
        elif c in 'iey': out.append('E' if not (c == 'e' and i == len(w) - 1 and len(w) > 2) else 'S')
        elif c == 'r': out.append('O' if i == 0 else 'S')
        elif c == 'h' and i: pass
        else: out.append('S')
        i += 1
    return out or ['S']


def mouth_track(y, sr, words, fps=24):
    """one character per frame for the lip animation: letters give the shape, loudness opens and closes the mouth"""
    n = int(np.ceil(len(y) / sr * fps)) + 1; h = sr / fps
    e = np.array([np.sqrt(np.mean(y[int(i * h):int((i + 1) * h) + 1] ** 2) + 1e-12) if int(i * h) < len(y) else 0 for i in range(n)]); ref = np.percentile(e, 92) + 1e-9; k = e / ref
    out = []
    for i in range(n):
        t = (i + 0.5) / fps; w = next((w for w in reversed(words) if t >= w['s'] - 0.02), None)
        if w is None or k[i] < 0.10: out.append('X'); continue
        sh = letters_to_mouth(w['w']); f = (t - w['s']) / max(0.08, min(w['e'], w['s'] + 0.09 * len(sh) + 0.06) - w['s'])
        c = sh[min(len(sh) - 1, max(0, int(f * len(sh))))]
        if c == 'M' and k[i] > 0.75: c = 'S'
        if c in 'AE' and k[i] > 0.95: c = 'A'
        if c == 'S' and k[i] > 0.85: c = 'E'
        out.append(c)
    return ''.join(out)
