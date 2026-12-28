#!/bin/bash
# rejoin.sh <deliverable name> <build dir with the new mixes>: same picture, new sound (both versions)
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; N=$1; B=$R/build/$2; D=$R/deliverables
AF="volume=-0.3dB,alimiter=limit=0.66:attack=1:release=60:level=false"
one() { nice -n 3 ffmpeg -y -v error -i $D/$N.mp4 -i $1 -map 0:v -map 1:a -c:v copy -af "$AF" -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart $D/tmp_$2.mp4; }
one $B/mix.wav $N & one $B/mix_bed.wav ${N}_bed & wait
mv $D/tmp_$N.mp4 $D/$N.mp4; mv $D/tmp_${N}_bed.mp4 $D/${N}_bed.mp4; ls -la $D/$N.mp4 $D/${N}_bed.mp4 | awk '{print $5,$9}'
