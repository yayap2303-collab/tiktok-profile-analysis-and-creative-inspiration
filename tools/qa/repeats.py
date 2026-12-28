"""Does a new script repeat itself? Lists every run of words that earlier episodes already used, longest first.
Usage: python3 tools/qa/repeats.py project/bank/script_<slug>.json [words=3]
Rules: "you see" never; an opening or a closing line of an earlier episode never; runs of 4+ words only when there is no other way to say it."""
import sys, os, re, json, glob
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OLD = ('button2', 'color_v1', 'name2', 'lava_s', 'charge2', 'charge3', 'petrock2', 'shadow2', 'dino2', 'sun2', 'storm2')
SMALL = set('a an the of to in on at it is was and i my me he she his her we you they that this so but no not for with as be are had have do did'.split())
w_ = lambda t: re.findall(r"[a-z0-9']+", t.lower().replace('’', "'").replace('*', ''))


def texts(p): return [l['text'] for l in json.load(open(p, encoding='utf-8')).get('lines', []) if l.get('text')]


def main(p, n=3):
    me = os.path.basename(p)[7:-5]; seen = {}; first, last = {}, {}
    for q in glob.glob(f'{R}/project/bank/script_*.json') + glob.glob(f'{R}/project/adult/*.json'):
        k = os.path.basename(q).replace('script_', '')[:-5]
        if k == me or k in OLD: continue
        L = texts(q)
        if not L or re.search('[א-ת]', ' '.join(L)): continue
        first[' '.join(w_(L[0])[:5])] = k; last[' '.join(w_(L[-1])[-5:])] = k
        for t in L:
            w = w_(t)
            for m in range(n, 13):
                for i in range(len(w) - m + 1): seen.setdefault(tuple(w[i:i + m]), set()).add(k)
    L = texts(p); bad = 0; mine = ' '.join(L).lower()
    if 'you see' in mine: print('!! "you see" is in the script'); bad += 1
    for a, d, nm in ((' '.join(w_(L[0])[:5]), first, 'opening'), (' '.join(w_(L[-1])[-5:]), last, 'ending')):
        if a in d: print(f'!! same {nm} as {d[a]}: {a}'); bad += 1
    for t in L:
        w = w_(t); i = 0
        while i < len(w):
            m = next((m for m in range(12, n - 1, -1) if i + m <= len(w) and tuple(w[i:i + m]) in seen), 0)
            if m and not all(x in SMALL for x in w[i:i + m]):
                ks = sorted(seen[tuple(w[i:i + m])]); print(f'{m} words, {len(ks)} episodes: "{" ".join(w[i:i + m])}"  ({", ".join(ks[:6])})  <- {t[:70]}'); bad += m >= 4; i += m
            else: i += 1
    print('clean' if not bad else f'{bad} to change')


if __name__ == '__main__': main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 3)
