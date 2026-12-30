# Working in this repository

Huss Town: 9:16 story shorts (blocky 3D, English narration) made by code. `README.md` has the setup and the steps for one episode. This file holds what is easy to get wrong.

**This repository is public.** Never commit keys, account or post IDs, channel statistics, private recordings, finished videos or build output. Private notes go into `private/` (ignored by git).

## Rules for the videos
- Everything in the video is in English, 50–65 seconds, 1080×1920, 24 fps, about −14 LUFS.
- The rule of the world in the first 2–3 seconds, the danger by 5, a turn every 7–8, a flip in the middle, an ending that loops or a cliffhanger. A picture that is understood without sound comes first. See `deliverables/TIKTOK_PLAYBOOK.md`.
- **Regular narrated stories only (since 30 December 2026).** No songs, no dance numbers, no story whose subject is music: they did not catch on. Music is a quiet plain background; the version with the plain background track (`--bed`) is the one that goes up. The song and dance files stay in the repository for reference.
- Huss is the only recurring hero. New world, new story and new ending each time. Never "you see". No sentence that was used before (`tools/qa/repeats.py`).
- Characters (and any tune) are original. Voices are stock or public library voices, never a clone of a real person or a celebrity.
- The comedies in `project/adult/` have adult characters only and innocent pictures. They never go to the Huss Town channels.

## Pipeline facts
- A shot starts at a line id, `id@k` (word k, from 0), `id@end` or a number of seconds, plus `offset`. `renderAt(t)` must be stateless: anything a shot changes in the world is reset in `enter`. No `Math.random` in anything visible.
- Set the camera (`E.cam`) before computing screen positions with `scr(...)`.
- Restartable render: the pieces are keyed by the story file, the timeline and the options. Write the cues **before** the full render, and do not touch the story, its world or the shared engine files while it runs. World files and `chars.js` are not part of the key.
- At most 3 render workers on 4 cores. Run side jobs with `nice`. `--ss` (supersampling) not below 1.25.
- Rig: hips y 2.0, shoulders (±1.5, 1.62, 0) in body space, wrist 1.35 from the shoulder, head centre 4.62, top 5.2. `armL` is at x < 0; negative `armLx` lifts the arm forward. Props for bent arms go into `foreL` / `foreR`. Faces: `FACE.hd = true` at the top of a story switches the detailed faces on.
- Framing: faces at 0.35–0.55 of the height, captions at 0.655–0.755. The app covers everything below about 0.80. Captions never cover a face.
- Children's drawings that move: `doodle.js` (`doodle(w, h, draw)`, `Crayon`). Bites out of a building: `bitable` in `world_draw.js`.
- Neon: `world_neon.js`, coloured side lights, white key light on skin. `E.auras`, `E.grays`, `look.neon`, `look.refl`.
- Music: a score module is `SECTIONS = {name: function(seconds)}` returning audio arrays (must include `tension` and `riser`), plus `SONGS = {section: dB}` for sung parts. Music cue `stop` is silence. Sound effects over speech need −4 to −7 dB.
- Voice above music and effects: at least 4–5 dB for every line (`tools/qa/lvl.py`). If single lines are too close to the music, lower it only there: `DUCK = {line id: dB}` in the score module.

## Checks before a video is finished
`tools/qa/nt.sh` (contact sheet, prints page errors) → `tools/audio_check.py` (words understood) → `tools/qa/lvl.py` → `tools/qa/finish.sh` (joins, flicker check, packets, loudness, sheet). Look at every flagged cut and at the whole sheet.
