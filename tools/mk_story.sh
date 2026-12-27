#!/bin/bash
# joins project/<slug>_parts/*.js (in name order) into engine/src/story_<slug>.js and checks the syntax
# bash tools/mk_story.sh color2
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; P="$R/project/$1_parts"; O="$R/engine/src/story_$1.js"
[ -d "$P" ] || { echo "no such folder: $P"; exit 1; }
cat "$P"/[0-9]*.js > "$O.new" && node --check --input-type=module < "$O.new" && mv "$O.new" "$O" && echo "ok $(wc -c < "$O") bytes: engine/src/story_$1.js"
