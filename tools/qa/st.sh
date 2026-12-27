#!/bin/bash
# st.sh <story> <build> <times> <outdir> [extra args]: stills at given seconds, prints time per picture
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; Q="$R/tools/qa"; S="${HUSS_TMP:-$R/build/tmp}"; mkdir -p "$S"
O="$(realpath -m "$4")"; mkdir -p "$O"; cd "$R/engine"; a=$(date +%s.%N); timeout 280 nice -n 2 node render.js --story $1 --timeline /build/$2/timeline.json --stills $3 --outdir $O "${@:5}" > $O/log.txt 2>&1; b=$(date +%s.%N); echo "$O $(echo "$b - $a" | bc)s"; grep -v "^duration\|stills done" $O/log.txt | head -5 | cut -c1-400
