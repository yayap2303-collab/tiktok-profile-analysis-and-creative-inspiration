#!/bin/bash
# finish.sh <build dir> <deliverable name> [bed]: waits for "video done", muxes, checks; log to stdout
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; Q="$R/tools/qa"; S="${HUSS_TMP:-$R/build/tmp}"; mkdir -p "$S"
B=$1; N=$2
for i in $(seq 1 400); do [ -f $B/video.mp4 ] && tail -3 $B/render.log | grep -q "video done" && break; sleep 3; done
V=$B/video.mp4; sz=$(stat -c %s $V); echo "video $sz"
if [ $sz -gt 93000000 ]; then nice -n 1 ffmpeg -y -v error -i $V -an -c:v libx264 -preset medium -crf 17.6 -pix_fmt yuv420p -tune animation $B/v17.mp4; V=$B/v17.mp4; echo "re-encoded $(stat -c %s $V)"; fi
AF="volume=-0.3dB,alimiter=limit=0.66:attack=1:release=60:level=false"
A=${3:-$R/build/sky}
mux() { nice -n 3 ffmpeg -y -v error -i $V -i $1 -map 0:v -map 1:a -c:v copy -af "$AF" -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart $2; }
mux $A/mix.wav $R/deliverables/$N.mp4 & [ -f $A/mix_bed.wav ] && mux $A/mix_bed.wav $R/deliverables/${N}_bed.mp4 & wait
ls -la $R/deliverables/$N*.mp4
echo "MUXED"
O=$R/deliverables/$N.mp4
(bash $Q/flashcheck.sh $O > $B/fc.txt 2>&1) & (ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets,width,height,r_frame_rate:format=duration -of default=nw=1 $O > $B/pr.txt 2>&1) & (nice -n 5 ffmpeg -hide_banner -nostats -i $O -af ebur128=framelog=quiet:peak=true -vn -f null - 2>&1 | grep -E "I:|Peak:" > $B/lu.txt) & (D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O); nice -n 5 ffmpeg -y -v error -i $O -vf "fps=$(python3 -c "print(32/$D)"),scale=216:-1,tile=8x4" -frames:v 1 $S/${N}_sheet.jpg) & wait
cat $B/fc.txt | tail -4; cat $B/pr.txt $B/lu.txt; echo "QA DONE"
