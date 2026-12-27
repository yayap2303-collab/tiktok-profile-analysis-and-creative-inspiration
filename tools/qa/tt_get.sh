#!/bin/bash
# tt_get.sh <short code> <dir>: opens a shared TikTok link, prints its numbers, saves picture sheet, sound and cut list
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; Q="$R/tools/qa"; S="${HUSS_TMP:-$R/build/tmp}"; mkdir -p "$S"
mkdir -p $S/$2 && cd $S/$2 || exit 1
U=$(curl -sS -L -o /dev/null -w '%{url_effective}' --max-time 40 "https://www.tiktok.com/t/$1/" | sed 's/?.*//'); echo "$U"
timeout 60 python3 -I -m yt_dlp --no-update -J "$U" > meta.json 2> err.txt
python3 -I - <<'P'
import json
j=json.load(open('meta.json')); print({k:j.get(k) for k in ('id','uploader','description','duration','view_count','like_count','repost_count','comment_count','timestamp')})
f=[f['format_id'] for f in j.get('formats',[]) if (f.get('url') or '').startswith('https://v16-webapp-prime') and str(f.get('vcodec','')).startswith('h264') and f['format_id']!='download']; open('fmt.txt','w').write(f[-1] if f else ''); open('dur.txt','w').write(str(j.get('duration') or 60))
P
timeout 100 python3 -I -m yt_dlp --no-update -q -f "$(cat fmt.txt)" -o a.mp4 "$U" >/dev/null 2>&1; ls -la a.mp4
D=$(cat dur.txt); F=$(python3 -c "print(32/float($D))")
nice -n 6 ffmpeg -y -v error -i a.mp4 -ac 1 -ar 16000 a16.wav; nice -n 6 ffmpeg -y -v error -i a.mp4 -vf "fps=$F,scale=216:-1,tile=8x4" -frames:v 1 g.jpg
nice -n 6 ffmpeg -hide_banner -nostats -i a.mp4 -vf "scale=160:-1,select='gt(scene,0.24)',showinfo" -an -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | cut -d: -f2 | tr '\n' ' ' > cuts.txt
: > asr.txt; for ((a=0;a<${D%.*};a+=24)); do echo "[$a] $(nice -n 6 python3 $Q/asr_ref.py a16.wav $a $((a+24)) 2>/dev/null | tail -1)" >> asr.txt; done; echo done > ok.txt
