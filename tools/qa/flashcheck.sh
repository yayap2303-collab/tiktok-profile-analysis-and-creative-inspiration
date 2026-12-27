#!/bin/bash
# list scene cuts and flag cut pairs closer than 3 frames (a 1-2 frame flash)
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; Q="$R/tools/qa"; S="${HUSS_TMP:-$R/build/tmp}"; mkdir -p "$S"
f="$1"
nice -n 12 ffmpeg -v info -i "$f" -vf "scale=180:-2,select='gt(scene,0.28)',showinfo" -an -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | cut -d: -f2 > $S/cuts.txt
python3 - "$f" "$S/cuts.txt" << 'PY'
import sys
c=[float(x) for x in open(sys.argv[2]) if x.strip()]
bad=[(a,b) for a,b in zip(c,c[1:]) if b-a < 0.13]
print(sys.argv[1].split('/')[-1], 'cuts', len(c), 'suspicious', bad)
PY
