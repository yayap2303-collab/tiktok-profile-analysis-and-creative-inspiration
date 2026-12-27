# Your own voice clips

`audio/clips.py` looks for three recordings here. They are private, so git ignores them:

| File | Plays when a script says |
|---|---|
| `huss3.mp3` | a three-huss chant (a six-huss chant plays it twice) |
| `almost3.mp3` | `Almost. Almost. Almost.` |
| `patrick.mp3` | `Patrick` |

Without them everything still builds, and the synthetic voice speaks these words. If you use other recordings, measure their word onsets and update `CLIPS` in `audio/clips.py`.
