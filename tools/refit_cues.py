"""Move a finished cue sheet (seconds) to a re-voiced narration: python3 tools/refit_cues.py build/old/cues.json build/new
Uses timeline['shift'] of the new build (written by tts_build.py when the script has "fit")."""
import sys, json, bisect
cues = json.load(open(sys.argv[1])); tl = json.load(open(sys.argv[2] + '/timeline.json')); S = tl['shift']; K = [a for a, _ in S]
for c in cues:
    i = bisect.bisect_right(K, c['t'] + 0.02) - 1; c['t'] = round(c['t'] + (S[i][1] if i >= 0 else 0.0), 3)
json.dump(cues, open(sys.argv[2] + '/cues.json', 'w'), indent=1); print('cues', len(cues), 'last', cues[-1]['t'], 'of', tl['duration'])
