# HUSS TOWN: Style Guide

> **Update, 20 Dec 2026: the format changed from episode 17 on.** See `TIKTOK_PLAYBOOK.md`, which is based on 364 videos from 7 top "In this town" channels.
> - Episodes now run 1:45–2:15. Across those channels, 100–180 s videos get a median of about 700k views; 45–70 s videos get about 100k.
> - Each episode follows one rule, structured as: rule + demo → rules of the rule → townspeople list (grandma, mayor) → "My name is Huss" → underdog montage → twist where the flaw saves the day → Huss chant → cliffhanger or comic callback ending (never the big puff).
> - On-screen labels mark names, days and numbers.
> - Titles use the pattern "In this town, [RULE]… [twist]", with CAPS on key words, 1–2 emoji, and "(Part 1)" when a sequel is planned.
>
> The measurements below describe the original 60-second format (episodes 1–16).

This is the formula reverse-engineered from @synelite1 (HUSS HERO: about 685k followers, 22.3M likes). I measured it from 7 of their videos, then rebuilt it as an original series with its own cast. The numbers below were measured, not guessed.

## 1. Format at a glance

| | Reference (measured) | Our build |
|---|---|---|
| Frame | 9:16 vertical, 1080×1920, 24 fps | same |
| Length | 60–67 s | 63.7 s |
| Edit pace | a cut every 0.9–1.3 s (47–67 cuts per video) | 51 shots, 1.25 s average |
| Narration | one kid voice, 207–270 words/min across the video, pitch (F0) 213–254 Hz | 201 words/min across the video (232 inside each line), F0 ≈ 237 Hz |
| Loudness | −11 to −14 LUFS integrated | −13.4 LUFS, −1.0 dB true peak |
| Music bed | steady, 10–12.5 dB under the voice | ≈ 12 dB under, ducked 2.5 dB while speaking |
| Captions | one lowercase word at a time, centre of frame | same (spec below) |

## 2. Story formula (beat sheet with timings)

| Time | Beat | Example (snowman episode) |
|---|---|---|
| 0–2 s | **Hook:** "In this town, [absurd rule]." | "In this town, every snowman comes alive at night." |
| 2–3 s | **"Except mine."** The music drops out and a sub-boom hits | deadpan push-in on our snowman |
| 3–4 s | **"Huss! Huss! Huss!"** Triplet chant; music restarts on the downbeat | kid punches the air, breath puffs |
| 4–13 s | **"You see, …"** Three townsfolk gags, 2 shots each, each with a mini-twist | baker's snowman sells cocoa ("he's never tried it") |
| 13–17 s | **Escalation + second "except"**: "And every night … goes out partying. Except mine." | midnight clock, conga line to the PARTY HOUSE |
| 17–21 s | **The underdog**: stares, plus a bully line starting with "Bro, …" | POV shot of the bully laughing |
| 21–29 s | **Training montage** + the signature line "While they're out partying, by the way, we're training." | push-ups in the snow |
| 29–43 s | **The big night**: the party, then the disaster, then a panic line ("Somebody do something!") | Christmas Eve; the dance floor heats up; every snowman melts |
| 43–53 s | **The turn**: "That's when … for the first time ever." Then the deepest breath and a **GIANT HUSS** | door bursts open, backlit snowman, flash + frost |
| 53–57 s | **"Turns out, …"** The heartfelt reveal | he was watching me train the whole time |
| 57–64 s | **Ironic time-skip** + "Except mine." + final chant (loops back to the hook) | "Now, it's July." Every snowman melted except ours, in sunglasses |

Writing rules:
- Write 205–215 words per episode. At this voice's pace that runs 63–65 s. The snowman episode has 211 words in 63.7 s: 201 words/min across the video, just under the reference's slowest video (207). To get denser, shorten the pauses (`gap`) instead of adding words, or the runtime passes 67 s.
- Sentences of 3–9 words, so the captions read one word per beat.
- Every townsfolk gag ends on a reversal ("Honestly? He's better at it.").
- Every "Except mine." gets its own line and a 0.15–0.22 s pause before the chant.
- Hold a 0.5 s pause before the time-skip ("Now, it's July.").

## 3. Visual style

- **Look:** bright, saturated toy-3D. Characters are rounded blocky (R6-style) avatars with flat 2D decal faces: oval eyes, thick brows and a small mouth, with 20 expressions in the rig. Soft shadows and a pastel suburb with striped skyscrapers, low-poly trees, a water tower and hills.
- **Our cast (original):**
  - The kid: orange puffer, green beanie with a pompom, red scarf, mittens. Summer outfit: a "HUSS?" tee.
  - The sidekick snowman: a red-and-white sweatband, and a mouth that never moves until the finale.
  - Recurring townsfolk: baker, grandma (glasses, bun), mayor (top hat, sash), bully (purple hoodie), DJ (pink cap, headphones).
  - None of them copy the reference mascot (blue "HUSS" hoodie, "H" beanie, basketball).
- **Recurring sets:** the kid's yard with a picket fence, the PARTY HOUSE (neon sign, string lights), the Town Hall with its clock, the Bingo hall, the hot cocoa stand, and the party room (LED dance floor, DJ booth, disco ball, light beams).
- **Camera:** mostly close-ups and medium shots, as the vertical frame needs. Use these:
  - over-the-shoulder and POV for dialogue
  - push-ins on "Except mine"
  - a low hero angle for training
  - a wide orbit for crowd beats
  - shake on impacts
- **Overlays:**
  - white flash and zoom punch on the big HUSS
  - frost crystals and a blue tint for freezing
  - a heat gradient for "hotter"
  - speed lines on the inhale
  - a whip-pan smear for time skips
  - a warm tint and vignette for flashbacks

## 4. Captions

- One word at a time. Each word stays up from its start until the next word starts, or 0.45 s after it ends.
- Text is lowercase. "HUSS!" is always in capitals.
- Font: TikTok Sans weight 700 (open-source, OFL), 82 px on a 1080-wide frame.
- White fill, black stroke at 13% of the font size, and a soft drop shadow.
- Centred horizontally, with the baseline at 58.5% of the frame height.
- Pop-in: scale 1.12 → 1.0 over 0.09 s.
- Word timings come from speech recognition run on the generated voice (NeMo Parakeet), so captions land exactly on the syllable.

## 5. Voice

- **Narrator:** the stock Kokoro TTS voice `af_heart`. This is a standard voice, not a clone of anyone. Settings:
  - speed 1.08, then a ×1.14 resample, which raises pitch and formants together into a kid register
  - the result is a median F0 of 237 Hz (reference: 213–254 Hz) at 232 words/min inside each line
- **Side characters:**

| Character | Voice | Speed | Resample |
|---|---|---|---|
| Bully | `am_puck` | 1.10 | ×1.28 |
| DJ | `am_fenrir` | 0.92 | ×0.97 |
| Mayor | `am_michael` | 1.18 | ×1.06 |
| Snowman's giant HUSS | `am_onyx` | 1.00 | ×0.86, plus ×0.92 |

- **The HUSS chant:**
  - "Huss!" is generated at speed 1.55.
  - Each one is layered with a band-passed (900–5000 Hz) breath burst.
  - Husses come in triplets 0.24 s apart; the second triplet starts 0.96 s later (the reference's timing).
  - The finale chant layers the kid and the snowman.
  - The giant HUSS is slowed down, with a 1.6 s exhale.

## 6. Music and sound design

- **Bed:**
  - steady, about 12 dB under the voice
  - a whistle and glockenspiel lead in the 1–1.6 kHz band, which sits above the voice
  - oom-pah pizzicato bass, 145 BPM, with sleigh bells for winter episodes
- **Dropouts:** the music cuts to silence on every "Except mine." and on every punchline, with a sub-boom, then restarts on the next line.
- **Sections in the snowman episode:**

| Section | Music |
|---|---|
| intro | original theme |
| night | the 4-note "Shchedryk" bell ostinato (Leontovych, 1916, public domain), trap-style hats, 808 |
| party | "Jingle Bells" (1857, public domain) as a Brazilian-funk remix, 130 BPM, tamborzão kick pattern. This rides the trending "Jingle Bell Rock Brazil" sound without using the copyrighted song |
| loud | the same remix, saturated |
| record scratch, then silence | — |
| tension | heartbeat, clock tick, cluster drone |
| music box | the theme played slowly on celesta |
| riser | — |
| impact, then silence | — |
| triumph | brass and timpani version of the theme |
| summer | steel-drum version of the theme, ending with a final hit on the last huss |

- **Effect palette (all synthesized, royalty-free):**
  - sub boom, whoosh, magic sparkle, tower bell, wind, snowball splat, record scratch
  - sizzle, plops, door burst, inhale, giant impact, ice-crackle freeze, fist-bump "ding", birds
  - crowd cheer, gasp and panic, layered from 10–12 stock TTS voices plus synthetic applause
- **Master:** −13.4 LUFS integrated; a look-ahead limiter holds samples at −1.2 dBFS, which measures −1.0 dB true peak after AAC 192 kbps encoding.

## 7. Posting checklist

- **Caption:** the hook sentence, then "… except mine", one emoji, then `#huss #inthistown` plus 2 topical tags plus `#robloxanimation`.
  Example: "In this town every snowman comes alive at night… except mine ☃️ #huss #inthistown #snowman #christmas #robloxanimation"
- **Sound:** keep it as "original sound", so every repost and duet credits your account.
- **Cover:** pick the frame where the hook word is on screen and the main character looks into the camera.
- **Seasonal timing:** post the snowman and Christmas episodes before Dec 24. New Year's scripts (shadow, resolution) belong in the Dec 26–31 window.
- **Labels and tags:** the characters and sets are original models built in a Roblox-like *style*; nothing comes from Roblox itself. Hashtags such as `#robloxanimation` describe the look. If you want to avoid implying the video was made in Roblox, use `#robloxstyle` or `#3danimation` instead. The narration is synthetic (TTS), so consider turning on TikTok's "AI-generated content" label.
