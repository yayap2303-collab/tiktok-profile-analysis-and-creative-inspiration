#!/bin/bash
# neon colours + coloured glow for a finished video: bash tools/neon_grade.sh in.mp4 out.mp4
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; C=${3:-$R/build/neon.cube}
[ -f "$C" ] || { mkdir -p "$(dirname "$C")"; python3 "$R/tools/neon_lut.py" "$C"; }
nice -n 3 ffmpeg -y -v error -i "$1" -filter_complex "[0:v]format=gbrp,lut3d=$C:interp=tetrahedral,split[a][b];[b]scale=270:-1,colorlevels=rimin=0.60:gimin=0.60:bimin=0.60,gblur=sigma=9,scale=1080:1920:flags=bilinear[g];[a][g]blend=all_mode=screen:all_opacity=0.34,scale=out_color_matrix=bt601:out_range=tv,format=yuv420p" -an -c:v libx264 -preset medium -crf 16 -colorspace bt470bg -color_range tv "$2" && echo "grade done $2"
