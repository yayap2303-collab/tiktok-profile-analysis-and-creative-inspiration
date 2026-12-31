// Music and sound effects of story_subs.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // a falling piano, stopped
  M(0, 'tension'), X(0, 'whoosh', -8), X(0.09, 'beep_hi', -5), X(0.11, 'freeze', -1), X(0.30, 'wind', -13), X(1.80, 'whoosh', -17),
  M(3.00, 'stop'), X(3.01, 'beep', -4), X(3.05, 'whoosh', -6), X(3.25, 'pianocrash', 3), X(3.27, 'smash', -10),
  // rewind the cake
  M(3.74, 'show'), X(5.24, 'whoosh', -12), X(5.48, 'gulp', -3), X(5.60, 'munch', -10), M(7.30, 'stop'), X(7.31, 'beep', -8), X(7.33, 'rewind', 1), M(7.80, 'show'), X(7.80, 'gulp', -4),
  // mine only does subtitles
  X(9.94, 'whoosh', -16), M(11.32, 'stop'), X(11.36, 'beep', -5), X(11.44, 'pop', -9), X(11.50, 'trombone', 1),
  M(12.56, 'sly'), X(12.56, 'pop', -11), X(13.16, 'whoosh', -16), X(13.26, 'pop', -11), X(13.32, 'squeak', -15), X(13.86, 'whoosh', -16), X(13.96, 'pop', -11), X(14.18, 'meow', -4),
  X(14.70, 'whoosh', -16), X(15.83, 'beep', -8), X(15.90, 'pop', -6), X(16.16, 'powerdown', -11),
  X(17.00, 'whoosh', -16), X(18.36, 'beep', -8), X(18.43, 'pop', -6), X(18.86, 'burp_s', -9),
  X(19.51, 'whoosh', -16), M(20.54, 'stop'), X(20.58, 'woof', 0), X(20.70, 'beep', -11), X(20.84, 'dundun', 0),
  // the new mayor
  M(22.06, 'parade'), X(22.06, 'cheer', -8), X(22.22, 'pop', -8), X(22.38, 'pop', -9), X(22.54, 'pop', -10), X(22.70, 'sparkle', -15), M(25.58, 'stop'), X(25.60, 'beep', -8), X(25.66, 'boom_soft', 1), X(25.72, 'shine', -4), X(26.16, 'slurp', -6),
  M(26.70, 'tension'), X(27.26, 'gasp', -13), X(28.00, 'whoosh', -16), X(28.84, 'rise', -15), X(29.86, 'beep', -8), X(29.91, 'pop', -6), X(30.24, 'boom_soft', -5), X(30.46, 'boom_soft', -8), X(30.88, 'boom_soft', -5),
  X(31.12, 'whoosh', -15), X(32.86, 'beep', -9), X(32.93, 'growl', 1),
  M(33.66, 'riser'), X(33.88, 'zipper', -8), M(34.98, 'stop'), X(35.03, 'whoosh', -3), X(35.08, 'boom', 0), X(35.32, 'roar', 1), X(35.50, 'scream', -8), X(35.70, 'panic', -7),
  // the remotes are lunch
  M(36.70, 'tension'), X(36.86, 'beep', -8), X(37.14, 'beep', -9), X(37.42, 'beep', -8), X(37.72, 'beep', -9), X(38.17, 'whoosh', -3), X(38.38, 'crunch_giant', 0), X(38.58, 'munch', -5),
  X(38.94, 'beep', -8), X(39.24, 'beep', -9), X(39.54, 'beep', -10), X(39.98, 'whoosh', -3), X(40.20, 'crunch_giant', 0), X(40.40, 'gulp_giant', -3), X(40.72, 'rumble', -15),
  M(43.34, 'beast'), X(43.52, 'stamp', -3), X(43.54, 'boom_soft', -6), X(44.30, 'boom_soft', -13), X(45.02, 'boom_soft', -13),
  // nobody ever checks the settings
  M(46.24, 'stop'), M(46.32, 'sly'), X(47.20, 'beep_hi', -12), X(47.22, 'pop', -11), M(48.04, 'riser'), X(48.30, 'beep_hi', -10), X(48.70, 'beep_hi', -8), X(48.72, 'stretch', -10), X(49.26, 'beep_hi', -7), X(49.28, 'stretch_big', -9), X(49.74, 'beep_hi', -6), X(49.76, 'stretch_big', -5), X(49.80, 'boom', -8),
  X(50.00, 'plummet', -8), M(50.27, 'stop'), X(50.68, 'boom', 4), X(50.69, 'smash', -2), X(50.70, 'impact', 1), X(50.86, 'rumble', -7),
  X(51.68, 'wind', -13), X(52.25, 'bonk', -9), M(53.62, 'gentle'), X(53.66, 'squeak', -10), X(54.31, 'beep', -10), X(54.36, 'pop', -8),
  X(55.21, 'whoosh', -17), X(55.32, 'munch', -15), X(56.42, 'slurp', -10), X(57.76, 'beep', -10), X(57.80, 'pop', -7), X(58.30, 'gulp', -9),
  // and it works on you, too
  M(58.90, 'show'), X(58.92, 'whoosh', -16), X(60.02, 'whoosh', -12), M(60.54, 'stop'), X(60.56, 'beep', -2), X(60.60, 'shine', -7), X(60.68, 'pop', -6), X(61.24, 'plummet', -9),
];
