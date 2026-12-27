# HUSS TOWN: "Legendary Sword", Part 1 (Roblox Studio cutscene)

This place plays a cutscene of about 43 seconds, framed for vertical
9:16 video:

> "In this town everyone got a legendary sword… except me"

Your own avatar plays **Huss**. The cutscene builds everything else
from code: the town square, Fire Kid, Ice Kid, Rex the bully, the
crowd, the swords, the mud and the dragon eye. You don't need to
download any models.

| Key | What it does |
|-----|--------------|
| **P** | play the cutscene |
| **R** | reset it (record as many takes as you like) |
| **1 – 9** | switch to Part1 … Part9 and reset |

While the cutscene plays, Roblox's own interface (chat, player list,
backpack, top bar) is hidden. The small key hint and the red crop
lines are also hidden. Only the captions stay on screen.

---

## What's in this folder

| File / folder | What it is |
|---|---|
| `HussTown_Part1.rbxlx` | **the ready-made place.** Open it in Roblox Studio and press Play. |
| `copy-paste/` | every script as a plain text file, numbered in the order you add them (option B) |
| `src/` + `default.project.json` | the same scripts as a Rojo project (option C) |
| `README.md` | this guide |

---

## 1. Setup (pick ONE option)

### Option A: open the ready-made place (easiest, 1 minute)

1. Open **Roblox Studio** and sign in.
2. Go to **File → Open from File…** and choose `HussTown_Part1.rbxlx`.
3. Press **Play** (the ▶ button, or **F5**). Don't use "Run": it has
   no player, so your avatar can't load.
4. The bottom of the screen says *"Loading the actors…"*. After a few
   seconds you see the town square with four kids standing on a red
   rug and a crowd behind them.
5. Click once inside the game view so it receives your keys. Then
   press **P**.

To use a different avatar than the one you're signed in with, see
[Your avatar as Huss](#2-your-avatar-as-huss). To save your changes, use
**File → Save to File** (or **Publish to Roblox** to keep the place in
your account).

### Option B: build it yourself by copy-paste (about 10 minutes)

The `copy-paste/` folder has one text file per script. The file name
says where the script goes and what kind of object it is. The finished
Explorer looks like this:

```
ReplicatedStorage
└─ HussCutscene            (Folder)
   ├─ Actors               (ModuleScript)
   ├─ CameraRig            (ModuleScript)
   ├─ Cast                 (ModuleScript)
   ├─ Config               (ModuleScript)   ← your settings
   ├─ Director             (ModuleScript)
   ├─ Props                (ModuleScript)
   ├─ Sfx                  (ModuleScript)
   ├─ TownBuilder          (ModuleScript)
   ├─ UI                   (ModuleScript)
   └─ Timelines            (Folder)
      ├─ Part1             (ModuleScript)
      └─ Part2             (ModuleScript)
ServerScriptService
└─ HussServer              (Script)
StarterPlayer
└─ StarterPlayerScripts
   └─ HussClient           (LocalScript)
```

Step by step:

1. Open Roblox Studio and choose **New → Baseplate**.
2. Open the **Explorer** and **Properties** windows. In the **View**
   tab (or the **Window** menu), click *Explorer* and *Properties*.
3. **The folder.** In Explorer, hover over **ReplicatedStorage** and
   click the small **⊕**. Type `Folder` and click it. Rename it
   (double-click the name, or press F2) to exactly **`HussCutscene`**.
   Upper and lower case matter.
4. **The modules.** Hover over **HussCutscene**, click **⊕** and
   insert a **ModuleScript**. Rename it `Config`. Do the same for
   `Actors`, `CameraRig`, `Cast`, `Director`, `Props`, `Sfx`,
   `TownBuilder` and `UI`.
5. **The timelines.** Inside **HussCutscene**, insert a **Folder**
   named `Timelines`. Inside it, insert two **ModuleScripts** named
   `Part1` and `Part2`.
6. **The server script.** Hover over **ServerScriptService**, click
   **⊕** and insert a **Script**. Rename it `HussServer`.
7. **The client script.** Expand **StarterPlayer**, hover over
   **StarterPlayerScripts**, click **⊕** and insert a **LocalScript**.
   Rename it `HussClient`.
8. **Paste the code.** For each script, open the matching file in
   `copy-paste/` (it opens in Notepad or TextEdit), select everything
   and copy it. Then double-click the script in Studio, press
   **Ctrl+A** (Mac: **Cmd+A**) and paste over the placeholder line.
9. *(Optional)* Click **Players**, and in Properties untick
   **CharacterAutoLoads**. The server script does this anyway.
10. *(Optional, looks better)* Click **Lighting**, and in Properties
    set **Technology** to **Future**. This gives the lamps and the
    glowing swords real light and shadows at night.
11. **File → Save to File**, then press **Play** and **P**.

If something doesn't start, open **View → Output**. Every message from
this project starts with **[HussTown]** and says what's missing (for
example, a script with a misspelled name).

### Option C: Rojo (if you already use VS Code + Rojo)

```bash
rojo serve
```

Then click **Connect** in the Rojo Studio plugin. Or build a place file:

```bash
rojo build default.project.json -o HussTown_Part1.rbxlx
```

---

## 2. Your avatar as Huss

Open **ReplicatedStorage → HussCutscene → Config**. At the top:

```lua
CONFIG.UserId = 0
```

* **0** uses whoever presses Play. In Studio that's you, so you
  usually don't need to change anything.
* To use another account, put its UserId here. Open the profile on
  roblox.com. The number in the address is the UserId:
  `roblox.com/users/`**`123456789`**`/profile` → `CONFIG.UserId = 123456789`.

`CONFIG.ForceR15 = true` rebuilds an R6 avatar as R15 from its outfit,
because the emotes and sword poses need R15. Leave it on.

The project loads your avatar with `Players:CreateHumanoidModelFromUserIdAsync`
(the current name of `CreateHumanoidModelFromUserId`; the old name is
tried as a fallback).

---

## 3. The supporting cast

All in **Config → `CONFIG.Cast`**:

* `Skin`, `Shirt`, `Pants`: colors, written as `Color3.fromRGB(red, green, blue)`.
* `Extra`: a small built-in accessory: `"FlameHair"`, `"Beanie"`,
  `"Sunglasses"`, `"Cap"` or `""`.
* Real catalog items (optional): `ShirtId`, `PantsId`, `FaceId` and
  `Hats`, `Hair`, `FaceAcc` (several ids are written like
  `"4819740796,123"`). The id is the number in the item's address on
  roblox.com. If an id fails to load, the kid is still built from the
  colors alone.
* `CONFIG.CrowdCount`: the number of extra townspeople (0 for none).

---

## 4. Sounds: finding free ones in the Creator Store

Sounds live in **Config → `CONFIG.Sounds`**. A sound with an empty Id
(`""`) is skipped, so the cutscene works before you add any.
Whoosh, sword, splat and thud already have built-in sounds.

To add one:

1. In Studio open the **Toolbox** (View tab → *Toolbox*).
2. In the Creator Store / Marketplace, set the category to **Audio**.
3. Search for what you need:

   | Config name | search for |
   |---|---|
   | `Sparkle` | "magic sparkle", "shimmer" |
   | `Zap` | "electric zap", "lightning crackle" |
   | `Drumroll` | "drum roll" |
   | `CrowdLaugh` | "crowd laugh", "kids laughing" |
   | `NightAmbience` | "crickets", "night ambience" |
   | `Sting` | "dramatic sting", "suspense hit" |
   | `Pop` | "cartoon pop", "boing" |

4. Press the ▶ on a result to listen.
5. Right-click the sound → **Copy Asset ID**.
6. Paste the id into Config, like this:
   ```lua
   Sparkle = { Id = "rbxassetid://123456789", Volume = 0.6 },
   ```

Tips:

* Sounds uploaded by **Roblox** play in every experience. Filter the
  creator to *Roblox* when you can. If a sound stays silent and Output
  says it failed to load, the uploader made it private. Pick another
  one.
* **For YouTube and TikTok, leave `Music` empty** and add your music
  in the video editor. Music from the Roblox library can still get a
  Content ID claim on your video.

---

## 5. Recording a vertical 1080×1920 video

The camera keeps every shot inside the **middle 9:16 strip** of the
screen. Before you press P, two thin **red lines** mark that strip.
Everything between them is your video. The lines and the hint
disappear when the cutscene starts.

### The simple way: OBS (free, Windows and Mac)

1. **Settings → Video**
   * Base (Canvas) Resolution: **1080x1920** (type it in)
   * Output (Scaled) Resolution: **1080x1920**
   * Common FPS: **60** (or 30)
2. **Settings → Output**: Output Mode *Simple*, Recording Quality
   *High Quality, Medium File Size*, Recording Format **mkv**
   (crash-safe). Afterwards, **File → Remux Recordings** turns it
   into mp4.
3. **Sources → + → Window Capture** (Mac: *macOS Screen Capture* →
   *Window*) and pick **Roblox Studio**.
4. Press Play in Studio. Then in OBS, hold **Alt** (Mac: **Option**)
   and drag the left and right edges of the capture inward until only
   the strip between the red lines is left. Crop the top and bottom to
   the edges of the game view.
5. Right-click the source → **Transform → Fit to screen**.
6. Audio: on Windows, add an **Application Audio Capture** source for
   Roblox Studio and mute Desktop Audio and the mic. On Mac, the
   window capture records the app's audio (OBS 30 or newer).
7. Start recording, click into the game view, press **P**. Stop after
   the end card. Press **R** and **P** for another take.

### Sharper video: give the strip more pixels

A 1920×1080 game view gives a strip only about 608 pixels wide, which
looks soft at 1080×1920. Any of these helps:

* **Portrait device in Studio.** Turn on the device emulator (the
  *Device* button in the Test tab or the viewport toolbar). Pick a
  portrait phone, or add a custom device of **1080 × 1920**. The game
  view becomes a 9:16 window, and the captions fill it automatically.
  Make Studio as tall as possible and capture the whole game view.
* **Turn your monitor to portrait.** Windows: Settings → System →
  Display → *Display orientation: Portrait*. Mac: System Settings →
  Displays → *Rotation 90°*. Then maximize Studio.
* **Graphics quality.** During Play, press Esc → Settings → Graphics
  *Manual* and slide it all the way up. Also set File → Studio
  Settings → Rendering → *Editor Quality Level* to the highest level.

---

## 6. Part 2 to Part 10: writing a new timeline

The **Director** plays any timeline. A timeline is a list of steps,
and each step is one line:

```lua
{ t = 4.00, action = "caption", text = "FIRE SWORD!", color = RGB(255, 140, 40), time = 1.5 },
```

* `t`: when it happens (seconds after you press P)
* `action`: what happens
* the rest: the details (`time` is usually how long it lasts)

**To make Part 3:** in Explorer, right-click
**Timelines → Part2 → Duplicate**, rename the copy `Part3` and change
its steps. In Play mode press **3** to load it, then **P**.
`CONFIG.Timeline` in Config picks the part that loads at start.

The full list of actions is at the top of the **Director** script. The
ones you'll use most:

| action | example |
|---|---|
| caption | `{ t = 1, action = "caption", text = "Wait…", time = 2 }` (colored words: `'<font color="#FFD23F">except me</font>'`) |
| bubble | `{ t = 2, action = "bubble", who = "Rex", text = "LOL", time = 1.5 }`, style `"comic"` (big SPLAT word) or `"emote"` (?!) |
| camera | see below |
| anim | `{ t = 3, action = "anim", who = "Kids", name = "laugh", loop = true }` (idle, walk, run, wave, point, laugh, cheer, dance) |
| pose | `{ t = 3, action = "pose", who = "Huss", name = "sad", time = 0.6 }` (hold, raise, flex, shocked, sad, hopeful, lookSword, point…) |
| walk | `{ t = 5, action = "walk", who = "IceKid", to = Vector3.new(-20, 0, 6), run = true }` |
| face | `{ t = 5, action = "face", who = "Kids", toward = "Huss" }` |
| hide / show | `{ t = 9, action = "hide", who = "Crowd" }` |
| swordDrop | `{ t = 3, action = "swordDrop", who = "FireKid", sword = "Fire", thenPose = "raise" }` |
| sound | `{ t = 4, action = "sound", name = "Sparkle" }` (names from Config.Sounds) |
| lighting | `{ t = 20, action = "lighting", preset = "Night", time = 2.5 }` |
| shake / flash / fade | `{ t = 31, action = "shake", intensity = 0.7, time = 0.6 }` |
| dragonEye | `{ t = 31, action = "dragonEye", sword = "MudSword", mode = "open" }` (open, close, blink, glow) |
| endCard | `{ t = 35, action = "endCard", title = "PART 3 TOMORROW", subtitle = "Follow so you don't miss it" }` |

`who` can be one name (`"Huss"`, `"FireKid"`, `"IceKid"`, `"Rex"`,
`"Crowd1"`), a group from the timeline's `groups` (`"Kids"`,
`"Crowd"`), `"All"`, or a list like `{ "FireKid", "IceKid" }`. Swords
get names from their kind: `"FireSword"`, `"IceSword"`,
`"LightningSword"`, `"MudSword"`.

### Camera steps

```lua
{ t = 11.00, action = "camera", target = "Huss", part = "Head", front = 7, up = -1, side = -1, fov = 46 },
{ t = 11.02, action = "camera", target = "Huss", part = "Head", front = 5.6, up = -0.8, side = -0.8, fov = 44, time = 1.6 },
```

* `target` + `part`: what the camera looks at. Use `"Head"` for faces.
  For a sword, use its name and `"Blade"`.
* `front`: how far in front of the target the camera stands, in studs
  (negative = behind it).
* `up`: higher (+) or lower (−) than the target. Low is heroic, high
  makes the character look small.
* `side`: to the target's right (+) or left (−).
* `lookUp`: aim a bit above (+) or below (−) the target.
* `fov`: zoom. A smaller number is tighter (35 = close, 60 = wide).
* `time`: **0 or missing = hard cut.** A number = a smooth move over
  that many seconds.
* Instead of a target you can give two points:
  `pos = Vector3.new(0, 10, 30), look = Vector3.new(0, 3, 0)`.

The pair above shows the trick used all through Part 1: a **cut**,
then 0.02 s later a slow **push-in**.

Keep in mind:

* Leave the top third of the frame free for captions. Faces read best
  around the middle of the frame.
* Speech bubbles take care of themselves. They follow their character,
  stay inside the 9:16 strip and under the caption, and hide while
  their character is out of the shot. To nudge one:
  `shift = Vector2.new(0.15, 0)` moves it right by 15% of the frame.

### Example: Part 2, "the mud sword defeats a slime and upgrades to STONE sword"

`Timelines → Part2` is a complete, playable example (about 35 seconds;
press **2**, then **P**). A slime attacks and Rex zaps it, which only
makes it bigger. Everyone runs except Huss. The mud sword splats the
slime and levels up. This is the core of it:

```lua
{ t = 3.00, action = "spawnSlime", at = V(0, 0, -15), size = 6 },
{ t = 3.40, action = "slimeHop", to = V(0, 0, -7), hops = 2, time = 1.4 },
{ t = 5.60, action = "zap", from = "LightningSword", to = "Slime", time = 0.8 },
{ t = 6.40, action = "slimeGrow", by = 1.5, time = 0.6 },
{ t = 6.60, action = "caption", text = "...it made it BIGGER", time = 2.2 },
{ t = 9.10, action = "caption", text = 'Everyone ran... <font color="#FFD23F">except me</font>', time = 2.6 },
{ t = 14.00, action = "swing", who = "Huss" },
{ t = 14.42, action = "slimeSplat" },
{ t = 16.60, action = "upgradeSword", sword = "MudSword", to = "Stone" },
{ t = 16.80, action = "caption", text = "LEVEL UP: STONE SWORD!", time = 2.2 },
{ t = 28.80, action = "endCard", title = "PART 3 TOMORROW", subtitle = "Follow so you don't miss it" },
```

A timeline file also has a `setup` part: where everyone stands, what
they hold and how the shot starts. Part 2 starts with the kids already
holding their swords.

---

## 7. How it fits together

| Script | Runs on | Job |
|---|---|---|
| `HussServer` | server | stops your normal character from spawning, builds the town, builds the actors (your avatar + cast) into `ReplicatedStorage > HussActors` |
| `HussClient` | your client | hides the Roblox interface, waits for the actors, handles P / R / 1-9 |
| `Config` | both | **your settings**: avatar, cast, animation ids, sound ids, fonts, keys, lighting presets |
| `Director` | client | plays a timeline, step by step |
| `Timelines/PartN` | client | the episodes (only data, no logic) |
| `Actors` | client | moves, poses and animates characters (Animator:LoadAnimation, the current form of Humanoid:LoadAnimation; Humanoid:MoveTo) |
| `CameraRig` | client | scriptable camera: cuts, TweenService moves, shake, zoom punch |
| `Props` | client | swords + VFX (fire, ice, lightning, dripping mud), dragon eye, slime |
| `UI` | client | captions, badge, bubbles, flash, fade, end card |
| `Sfx` | client | sounds |
| `TownBuilder` / `Cast` | server | the town square and the characters |

The cutscene runs only on your screen (client side), so every take
starts identically after **R**.

---

## 8. If something goes wrong

| Problem | Fix |
|---|---|
| Nothing happens on P | Click inside the game view first. Wait until "Loading the actors…" is gone. Check **View → Output** for `[HussTown]` messages. |
| Huss is plain orange/gray | Your avatar couldn't load (wrong UserId, or you pressed *Run* instead of *Play*). Check `CONFIG.UserId`. |
| Characters don't wave/laugh | They need R15. Keep `CONFIG.ForceR15 = true`. |
| No sound | Empty ids are skipped. Add ids (section 4). A private sound won't play. Pick another. |
| A built-in sound is silent | Whoosh, SwordGet, Splat, Squish and Thud use Roblox's own files. If one is silent in your Studio version, give it a Creator Store id like the others. |
| A shot frames something oddly | Change that camera step's numbers, press **R**, then **P**. |
| Night looks flat | Lighting → Technology → **Future** (already set in the .rbxlx). |
