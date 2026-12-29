"""Mix narration + music sections + SFX from a cue sheet.
usage: python3 audio/mix.py build/snowman [score_snowman]
"""
import sys, os, json, inspect, importlib, numpy as np, soundfile as sf, librosa, pyloudnorm as pyln
sys.path.insert(0, os.path.dirname(__file__))
from synth import SR, place, fade, lp
import sfx as SFXMOD

SFX_DB = {  # level of each effect relative to the narration (dB, loudest 300 ms window vs speech RMS)
    'boom': -3, 'boom_soft': -8, 'whoosh': -11, 'sparkle': -12, 'drip': -10, 'cheer': -9, 'bell': -6, 'wind': -17,
    'splat': -6, 'scratch': -5, 'sizzle': -15, 'plops': -9, 'gasp': -9, 'panic': -10, 'door': -4, 'inhale': -8,
    'impact': 0, 'freeze': -8, 'punch': -6, 'birds': -15, 'charge': -10, 'powerdown': -4, 'zap': -6, 'lowbatt': -9, 'jingle': -9,
    'boing': -7, 'boing2': -7, 'boing3': -7, 'boing_big': -5, 'rocket': -9, 'sputter': -8, 'trombone': -6, 'shutter': -8, 'rewind': -8,
    'beep': -9, 'beep_hi': -8, 'splash': -9, 'pop': -8, 'ding': -10, 'aww': -9, 'laugh': -9,
    'crunch': -8, 'munch': -9, 'kazoo': -6, 'dundun': -6, 'horn': -8, 'thunder': -6, 'rain': -15, 'growl': -6, 'growl2': -5, 'news': -7, 'slurp': -9, 'yay': -8,
    'shush': -7, 'yell': -5, 'yell_tank': -4, 'yell_lily': -5, 'squeak': -9, 'achoo': -5, 'achoo_giant': -2, 'snore': -9, 'crickets': -12,
    'roar': -2, 'roar_small': -7, 'stomp': -4, 'stomps': -8, 'rumble': -7, 'stampede': -6, 'flap': -9, 'cluck': -6, 'bawk': 1, 'alarm': -5, 'yawn': -7, 'yawns': -8}
MUSIC_DB = -10.0   # music bed vs narration (integrated loudness)
BED_DB = -11.0     # an external background track sits a little lower (it never stops for hits)
BED_KEEP_SCORE = ('tension', 'riser')   # with a bed, these sections still come from the score (the bed is muted there)
DUCK_DB = -2.5     # extra dip under speech


def peak_rms(x, win=0.3):
    m = x.mean(axis=0) if x.ndim == 2 else x; w = int(win * SR)
    if len(m) <= w: return float(np.sqrt(np.mean(m ** 2)) + 1e-9)
    c = np.cumsum(np.concatenate([[0], m ** 2])); r = (c[w:] - c[:-w]) / w
    return float(np.sqrt(r.max()) + 1e-9)


def limiter(x, ceiling=0.89, attack=0.002, release=0.08, look=0.003):
    from scipy.ndimage import minimum_filter1d
    a = np.max(np.abs(x), axis=0); L = int(look * SR)
    need = minimum_filter1d(np.minimum(1.0, ceiling / np.maximum(a, 1e-9)), size=2 * L + 1)
    g = np.empty_like(need); cur = 1.0; ka = np.exp(-1 / (attack * SR)); kr = np.exp(-1 / (release * SR))
    for i in range(len(need)):
        t = need[i]; cur = t + (cur - t) * (ka if t < cur else kr); g[i] = cur
    g = np.minimum(g, need)
    return x * g


def build_music(score, cues, dur):
    mcues = sorted([c for c in cues if 'music' in c], key=lambda c: c['t'])
    segs = []  # merge consecutive identical sections
    for c in mcues:
        if segs and segs[-1]['name'] == c['music']: continue
        segs.append({'name': c['music'], 't': c['t']})
    for i, s in enumerate(segs): s['end'] = segs[i + 1]['t'] if i + 1 < len(segs) else dur
    music = np.zeros((2, int(dur * SR) + SR)); party_t0 = None
    for s in segs:
        n, t0, d = s['name'], s['t'], s['end'] - s['t']
        if n in ('duck', 'stop') or d <= 0.02: continue
        if n == 'party': party_t0 = t0
        variants = getattr(score, 'PARTY_VARIANTS', {'loud': {'loud': True}})
        fn = score.SECTIONS.get(n)
        if n in variants:  # party variants continue the running party loop
            off = (t0 - party_t0) / (60 / 130) if party_t0 is not None else 0
            y = score.party(d + 0.05, off, **variants[n])
        elif fn is not None and 'end_hit' in inspect.signature(fn).parameters:  # stop on the final huss
            eh = getattr(score, 'END_HIT', None)
            y = fn(d + 0.05, 0, end_hit=None if eh is None else eh - t0)
        else:
            y = fn(d + 0.05)
        nxt = next((x for x in segs if x['t'] >= s['end'] - 1e-6), None)
        hard = nxt is not None and nxt['name'] in ('duck', 'stop')
        y = fade(y[:, :int((d + (0.0 if hard else 0.04)) * SR)], 0.012, 0.012 if hard else 0.05)
        place(music, y, t0)
        print(f'  music {n:8s} {t0:6.2f} -> {s["end"]:6.2f}')
    return music[:, :int(dur * SR)]


def without_songs(cues, songs):
    """songs have their own level: the quiet background track pauses there"""
    return [dict(c, music='stop') if c.get('music') in songs else c for c in cues]


def song_tracks(score, cues, songs, dur, level):
    """every song section of the score (score.SONGS = {name: dB against the narration}) at full level"""
    mc = sorted([c for c in cues if 'music' in c], key=lambda c: c['t']); out = np.zeros((2, int(dur * SR)))
    for i, c in enumerate(mc):
        if c['music'] not in songs or (i and mc[i - 1]['music'] == c['music']): continue
        j = i + 1
        while j < len(mc) and mc[j]['music'] == c['music']: j += 1
        only = [{'music': c['music'], 't': c['t']}] + ([{'music': 'stop', 't': mc[j]['t']}] if j < len(mc) else [])
        out += level(build_music(score, only, dur), -16.0 + songs[c['music']])[:, :out.shape[1]]
    return out


def smooth_gain(g, sec):
    k = max(1, int(sec * SR)); p = np.pad(g, (k, k), mode='edge')
    return np.convolve(p, np.ones(k) / k, mode='same')[k:-k]


def build_bed(path, cues, dur, start=0.0):
    """an external background track instead of the score; the cue sheet still drives it:
    'stop'/'duck' sections mute it (the bed keeps running underneath), 'muffled' low-passes it"""
    y, sr = sf.read(path, dtype='float32', always_2d=True)
    y = librosa.resample(np.ascontiguousarray(y.T), orig_sr=sr, target_sr=SR, res_type='soxr_hq').astype(np.float64)
    if y.shape[0] == 1: y = np.vstack([y, y])
    n = int(dur * SR); s0 = int(start * SR)
    if y.shape[1] - s0 < n: y = np.tile(y, int(np.ceil((n + s0) / y.shape[1])) + 1)
    m = y[:2, s0:s0 + n].copy()
    mc = sorted([c for c in cues if 'music' in c], key=lambda c: c['t'])
    g = np.ones(n); muff = np.zeros(n)
    for i, c in enumerate(mc):
        a = int(c['t'] * SR); b = int(mc[i + 1]['t'] * SR) if i + 1 < len(mc) else n
        if c['music'] in ('stop', 'duck') or c['music'] in BED_KEEP_SCORE: g[a:b] = 0.0
        elif c['music'] == 'muffled': muff[a:b] = 1.0
        print(f'  bed   {c["music"]:8s} {c["t"]:6.2f}')
    if muff.any():
        from scipy.signal import butter, sosfiltfilt
        lpm = sosfiltfilt(butter(4, 520, 'low', fs=SR, output='sos'), m, axis=1) * 1.6
        w = smooth_gain(muff, 0.05); m = m * (1 - w) + lpm * w
    m *= smooth_gain(g, 0.025)
    f = int(1.2 * SR); m[:, -f:] *= np.linspace(1, 0, f)
    return m


def main(bdir, score_name='score_snowman', bed=None, bed_start=0.0, out='mix.wav'):
    tl = json.load(open(os.path.join(bdir, 'timeline.json'))); cues = json.load(open(os.path.join(bdir, 'cues.json')))
    score = importlib.import_module(score_name)
    if hasattr(score, 'end_hit'): score.END_HIT = score.end_hit(tl)
    dur = tl['duration'] + 0.25
    nar, sr = sf.read(os.path.join(bdir, 'narration.wav'), dtype='float32')
    if nar.ndim == 2: nar = nar.mean(axis=1)
    nar = librosa.resample(nar, orig_sr=sr, target_sr=SR, res_type='soxr_hq')
    voice = np.zeros((2, int(dur * SR))); place(voice, nar, 0)
    meter = pyln.Meter(SR)
    v_lufs = meter.integrated_loudness(voice.T)
    g = 10 ** ((-16.0 - v_lufs) / 20); voice *= g                       # voice at -16 LUFS
    speech = np.zeros(voice.shape[1], bool)
    for l in tl['lines']: speech[int(l['start'] * SR):int(l['end'] * SR)] = True
    v_rms = float(np.sqrt(np.mean(voice[0, speech] ** 2)))
    print('voice LUFS (raw)', round(v_lufs, 2), 'speech rms', round(v_rms, 4))

    def level(x, target):
        nz = np.max(np.abs(x), axis=0) > 1e-4
        if nz.sum() < SR // 2: return x
        return x * 10 ** ((target - meter.integrated_loudness(x.T[nz])) / 20)
    songs = getattr(score, 'SONGS', {}); all_cues = cues; cues = without_songs(cues, songs) if songs else cues
    if bed:
        music = level(build_bed(bed, cues, dur, bed_start), -16.0 + BED_DB)
        keep = []
        for c in sorted([c for c in cues if 'music' in c], key=lambda c: c['t']):
            keep.append(c if c['music'] in BED_KEEP_SCORE else {'music': 'stop', 't': c['t']})
        if any(c['music'] != 'stop' for c in keep):
            music = music + level(build_music(score, keep, dur), -16.0 + MUSIC_DB - 1.5)
    else:
        music = level(build_music(score, cues, dur), -16.0 + MUSIC_DB)
    if songs: music = music + song_tracks(score, all_cues, songs, dur, level)
    # duck under speech (smoothed)
    d = np.where(speech, 10 ** (DUCK_DB / 20), 1.0)
    for l in tl['lines']:                                                # score.DUCK = {line id: extra dB under this line}
        if l.get('id') in getattr(score, 'DUCK', {}): d[int(l['start'] * SR):int(l['end'] * SR)] *= 10 ** (score.DUCK[l['id']] / 20)
    k = int(0.06 * SR); d = np.convolve(d, np.ones(k) / k, mode='same'); music *= d

    fx = np.zeros_like(voice)
    for c in cues:
        if 'sfx' not in c: continue
        y = SFXMOD.SFX[c['sfx']]()
        y = y * (v_rms * 10 ** ((SFX_DB.get(c['sfx'], -10) + c.get('db', 0)) / 20) / peak_rms(y))
        place(fx, y, c['t'])
        print(f'  sfx   {c["sfx"]:9s} {c["t"]:6.2f}')
    mix = voice + music + fx
    for name, x in (('stem_voice', voice), ('stem_music', music), ('stem_fx', fx)):
        sf.write(os.path.join(bdir, name + ('' if out == 'mix.wav' else '_' + os.path.splitext(out)[0]) + '.wav'), x.T.astype(np.float32), SR)   # each mix keeps its own stems, so both can run at once
    lufs = meter.integrated_loudness(mix.T)
    mix *= 10 ** ((-12.5 - lufs) / 20)
    mix = limiter(mix, 10 ** (-2.2 / 20))   # headroom for AAC overshoot
    print('final LUFS', round(meter.integrated_loudness(mix.T), 2), 'peak dBFS', round(20 * np.log10(np.max(np.abs(mix))), 2))
    sf.write(os.path.join(bdir, out), mix.T.astype(np.float32), SR, subtype='PCM_24')


if __name__ == '__main__':
    # python3 audio/mix.py build/x score_x [--bed track.wav] [--bed-start 0] [--out mix.wav]
    pos = [a for a in sys.argv[1:] if not a.startswith('--')]; opt = {}
    i = 1
    while i < len(sys.argv):
        if sys.argv[i].startswith('--'): opt[sys.argv[i][2:]] = sys.argv[i + 1]; pos.remove(sys.argv[i + 1]) if sys.argv[i + 1] in pos else None; i += 2
        else: i += 1
    main(pos[0], pos[1] if len(pos) > 1 else 'score_snowman', bed=opt.get('bed'), bed_start=float(opt.get('bed-start', 0)), out=opt.get('out', 'mix.wav'))
