#!/bin/bash
# quick sheet: bash nt.sh story build "t1,t2,.." out.jpg [cols] [w]
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; Q="$R/tools/qa"; S="${HUSS_TMP:-$R/build/tmp}"; mkdir -p "$S"
D=$S/q_$(date +%s%N); bash $Q/st.sh $1 $2 $3 $D ${7:-} ${8:-} | tail -1; grep -v "^duration\|stills done" $D/log.txt | cut -c1-700 | head -12
python3 - $D $4 ${5:-3} ${6:-480} <<P
import sys, glob, os
from PIL import Image, ImageDraw
d,o,c,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); f=sorted(glob.glob(d+'/t_*.jpg')); h=w*16//9; r=(len(f)+c-1)//c
W=Image.new('RGB',(w*c,h*r)); 
for i,p in enumerate(f):
    im=Image.open(p).resize((w,h)); ImageDraw.Draw(im).text((6,4),os.path.basename(p)[2:-4],fill='white',stroke_width=2,stroke_fill='black'); W.paste(im,((i%c)*w,(i//c)*h))
W.save(o,quality=90); print(o,len(f))
P
