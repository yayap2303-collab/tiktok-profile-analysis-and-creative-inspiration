#!/bin/bash
# strip.sh <story> <build> <from> <to> <step> <outdir>: quick rough stills of a stretch, three at a time, then one sheet
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; Q="$R/tools/qa"; S="${HUSS_TMP:-$R/build/tmp}"; mkdir -p "$S"
rm -rf $6; mkdir -p $6
python3 - "$3" "$4" "$5" > $6/list.txt <<'P'
import sys
a,b,s=map(float,sys.argv[1:4]); T=[]; t=a
while t<b-1e-6: T.append(f'{t:.2f}'); t+=s
n=len(T); k=(n+2)//3
for i in range(3): print(','.join(T[i*k:(i+1)*k]))
P
i=0; while read l; do [ -n "$l" ] && bash $Q/st.sh $1 $2 "$l" $6/p$i --hq 0 & i=$((i+1)); done < $6/list.txt; wait
mkdir -p $6/all; cp $6/p*/t_*.jpg $6/all/; python3 $Q/sheet.py $6/all $6.jpg ${7:-16}
