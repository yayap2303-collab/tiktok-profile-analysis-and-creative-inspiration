# Huss Town

Vertical 9:16 story shorts in a blocky toy-3D style, made entirely by code: a script goes in, and voices, scenes, music, sound effects and a finished video come out. The pacing and story structure come from an analysis of popular "In this town…" pages on TikTok, written up in [`deliverables/TIKTOK_PLAYBOOK.md`](deliverables/TIKTOK_PLAYBOOK.md) (Hebrew).

## Folders

| Folder | What it holds |
|---|---|
| `project/bank/` | One script per episode (`script_<slug>.json`): lines, speakers, tone cues. |
| `project/<slug>_parts/` | The scenes of the newer episodes, split into readable parts. `tools/mk_story.sh` joins them. |
| `project/adult/` | Scripts of the comedies for grown-ups (wordplay only). |
| `engine/` | The Three.js renderer. `src/story_<slug>.js` is one episode (shots, cameras, sound cues), `src/world_<name>.js` one place, `src/chars.js` and `src/faces_hd.js` the characters, `src/dances.js` the dances, `src/post.js` the picture finish. `render.js` drives headless Chromium and pipes the frames to ffmpeg. |
| `audio/` | `tts_build.py` builds voices and word timings, `fish.py` talks to Fish Audio, `sing.py` and `song_<slug>.py` turn spoken takes into sung lines, `synth.py` and `sfx.py` make the instruments and effects, `score_<slug>.py` is the music of one episode, `mix.py` mixes everything. |
| `tools/` | `mk_story.sh` and the checks in `qa/` (stills, contact sheets, speech check, loudness, flicker check, final muxing). |
| `roblox/` | A Roblox Studio project with a playable cutscene. |
| `deliverables/` | The playbook, the style guide and the script bank. |

Not in this repository: installed packages, speech models, `build/` (narration, frames, mixes), finished videos, cached voice takes and private voice recordings. `.gitignore` lists them.

## Setup

You need Node 18+, Python 3.10+ and ffmpeg.

```bash
cd engine && npm ci && npm install --no-save playwright && npx playwright install chromium && cd ..
```

```bash
pip install -r requirements.txt
```

The word timings and the older voices use two speech models. They go into `models/` (or any folder named in `HUSS_MODELS`):

```bash
mkdir -p models && cd models && for m in tts-models/kokoro-multi-lang-v1_0 asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8; do curl -LO "https://github.com/k2-fsa/sherpa-onnx/releases/download/$m.tar.bz2" && tar xjf "$(basename "$m").tar.bz2"; done; cd ..
```

Scripts with `"engine": "fish"` use [Fish Audio](https://fish.audio). Put your key in the environment variable `FISH_API_KEY`. Never write it into a file in this repository.

## Make an episode

The example is `color2` ("The Boy With One Color", part 2). Run everything from the main folder.

1. Voices and word timings, into `build/color2/`:

```bash
python3 audio/tts_build.py project/bank/script_color2.json build/color2
```

2. Join the scene parts into `engine/src/story_color2.js`:

```bash
bash tools/mk_story.sh color2
```

3. Look at a few moments before the long render:

```bash
bash tools/qa/nt.sh color2 color2 "0.4,12,30,47" build/tmp/look.jpg
```

4. Write the cue sheet that tells the mixer when each sound plays:

```bash
bash tools/qa/st.sh color2 color2 "0.1" build/tmp/cues --ss 0.5 --hq 0 --cues "$PWD/build/color2/cues.json"
```

5. Render the picture. It is made in pieces of 72 frames, so an interrupted render continues where it stopped:

```bash
node engine/render.js --story color2 --timeline /build/color2/timeline.json --video build/color2/video.mp4 --workers 3 >> build/color2/render.log 2>&1
```

6. Sing the songs (only episodes that have a `song_<slug>.py`), then mix:

```bash
python3 audio/song_color2.py && python3 audio/mix.py build/color2 score_color2
```

7. Join picture and sound, and run the final checks:

```bash
bash tools/qa/finish.sh build/color2 huss_town_color2 build/color2
```

To use your own background track instead of the score, add `--bed my_track.wav --out mix_bed.wav` to `mix.py`. The cue sheet still drives it: `stop` and `duck` mute it.

## Sources and licences

- **Voices:** stock [Kokoro](https://github.com/k2-fsa/sherpa-onnx) voices and public library voices of Fish Audio. No voice is cloned from a real person.
- **Music:** original. Exceptions, all in the public domain: "Shchedryk" (Leontovych, 1916), "Jingle Bells" (Pierpont, 1857) and "Auld Lang Syne".
- **Fonts:** TikTok Sans, Montserrat and Rubik, under the SIL Open Font License (texts in `engine/fonts/`).
- **Characters and places:** original models in a Roblox-like style. Nothing comes from Roblox.
