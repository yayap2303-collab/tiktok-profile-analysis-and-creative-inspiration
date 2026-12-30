// Music and sound effects of story_chairs.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // the needle goes up, everybody sits
  M(0, 'slam'), X(0.0, 'scratch', 0), X(0.24, 'gasp', -9), X(0.30, 'scurry', -8), X(0.80, 'impact', -7), X(0.86, 'stampede', -11), X(1.02, 'creak_big', -13),
  // one chair is missing
  M(1.55, 'clock'), X(1.58, 'whoosh', -13), X(1.70, 'beep_hi', -20), X(2.60, 'whoosh', -13), X(2.66, 'ding', -9), X(3.38, 'whoosh', -12), X(3.42, 'gulp', -10),
  // the rule
  M(3.80, 'rule'), X(5.22, 'creak', -11), X(5.75, 'boing_big', -2), X(5.78, 'yell', -9), X(5.90, 'whoosh', -7),
  // the way out
  M(6.44, 'danube'), X(6.46, 'wind', -14), X(7.40, 'whoosh', -13), X(8.25, 'plops', -9), X(8.27, 'pop', -10), X(8.84, 'whistle', -15), X(9.42, 'pop', -14),
  // three rounds
  M(9.54, 'r1'), X(9.52, 'scratch', -9), X(11.10, 'squeak', -9), X(11.22, 'scratch', -4), M(11.24, 'stop'), X(11.36, 'fump', -5), X(11.42, 'ding', -5),
  X(11.60, 'whoosh', -13), M(11.84, 'r2'), X(12.56, 'scratch', -4), M(12.58, 'stop'), X(12.66, 'gasp', -9), X(13.04, 'boom', -7), X(13.06, 'ding', -6),
  M(13.34, 'r3'), X(13.42, 'yawn', -13), X(14.10, 'snore', -10), X(14.56, 'scratch', -4), M(14.58, 'stop'), X(14.68, 'boing2', -7), X(14.76, 'boing3', -8), X(14.73, 'ding', -6),
  M(14.98, 'streak'), X(15.00, 'rocket', -12), X(15.54, 'ding', -8),
  // the champion
  M(15.72, 'champ'), X(15.72, 'cheer', -14), X(15.96, 'stamp', -11), X(17.24, 'whoosh', -11), X(17.36, 'stamp', -8), X(17.50, 'sparkle', -12),
  M(18.10, 'calm'), X(18.12, 'panic', -13), X(18.16, 'smash', -13), X(18.62, 'bonk', -13), X(18.92, 'slurp', -11),
  M(19.25, 'straight'), X(20.04, 'boing', -10), X(20.10, 'creak', -14), X(20.18, 'stamp', -13),
  // the last chair
  M(21.10, 'poofs'), X(21.15, 'poof', -9), X(21.27, 'poof', -9), X(21.39, 'poof', -8), X(21.51, 'poof', -8), X(21.63, 'poof', -7),
  M(21.84, 'gold'), X(22.56, 'shine', -8), X(23.10, 'cheer', -15),
  M(23.54, 'versus'), X(23.56, 'whoosh', -10), X(23.86, 'impact', -12),
  M(24.34, 'crust'), X(24.36, 'sparkle', -17), X(25.24, 'scribble', -13), X(25.72, 'munch', -11),
  M(26.48, 'person'), X(26.50, 'whoosh', -12), X(26.86, 'shine', -9), X(27.86, 'crackle', -13), X(27.88, 'crunch', -7),
  // the duel: it stops right before the POP
  M(27.98, 'duel'), X(27.98, 'cheer', -13), X(28.93, 'whoosh', -12), X(29.90, 'whoosh', -12), X(30.88, 'whoosh', -12), X(31.24, 'whoosh', -13), X(31.64, 'scratch', -1),
  M(31.66, 'stop'), X(31.70, 'gasp', -8), M(31.98, 'tension'), X(32.00, 'scurry', -9), X(32.34, 'scurry', -9), X(32.72, 'whoosh', -6), X(32.76, 'jet', -13), X(33.30, 'whoosh', -9), X(33.52, 'fump2', -4), X(33.60, 'spur', -11), X(34.03, 'boom', -9),
  M(34.03, 'popp'), X(34.09, 'cheer', -9), X(34.12, 'pop', -8), X(34.22, 'pop', -7), X(34.32, 'pop', -6),
  // or not
  M(35.16, 'huh'), X(36.34, 'whoosh', -12), M(36.40, 'teatime'), X(36.44, 'birds', -16), X(38.90, 'slurp', -3),
  M(39.56, 'own'), X(40.20, 'whoosh', -11), X(40.32, 'ding', -8), X(40.76, 'dundun', -9), X(41.18, 'scream', -13),
  // sixty-one years of the same trick
  M(41.60, 'eras'), X(41.60, 'shutter', -4), X(42.04, 'shutter', -4), X(42.46, 'shutter', -4), X(41.72, 'yell', -15), X(42.16, 'yell_tank', -15), X(42.58, 'panic', -15),
  M(42.92, 'bagm'), X(43.10, 'pop', -5), X(43.12, 'whoosh', -10), X(43.56, 'pop', -4), X(43.58, 'whoosh', -10), X(43.98, 'boing_big', -11), X(44.02, 'boom', -9),
  // the moon gets it
  M(44.67, 'moonc'), X(44.68, 'gasp', -12), X(45.40, 'cheer', -11),
  M(45.72, 'fleet'), X(45.76, 'rocket', -12), X(46.86, 'whoosh', -13), X(46.92, 'flush', -12), X(47.18, 'whoosh', -13), X(47.24, 'splash', -12), X(47.62, 'squeak', -9), X(47.73, 'cheer', -11),
  // sit down, once more
  X(48.70, 'scratch', -1), M(48.73, 'slam2'), X(48.78, 'gasp', -10), X(49.12, 'scurry', -9), X(49.50, 'impact', -7), X(49.56, 'stampede', -11), X(49.72, 'creak_big', -13), X(49.86, 'squeak', -11),
  M(50.41, 'count'), X(50.44, 'whoosh', -13), X(51.17, 'ding', -9), X(52.21, 'ding', -7),
  M(53.13, 'man'), X(53.14, 'whoosh', -12), X(54.08, 'crickets', -11), X(54.36, 'squeak', -14),
  M(54.52, 'ohno'), X(54.54, 'gulp', -10), X(55.42, 'creak', -11),
  M(55.69, 'launch'), X(55.69, 'boing_big', -2), X(55.72, 'yell', -9), X(55.78, 'rocket', -9), X(56.44, 'plops', -10),
  M(56.63, 'riser'), X(56.64, 'whoosh', -9), X(57.05, 'boom', -9), X(57.05, 'scratch', -11),
  // the music never stops
  M(57.05, 'syne'), X(57.47, 'fw1', -13), X(57.67, 'fw2', -13), X(57.91, 'fw3', -13), X(58.10, 'fw1', -13), X(58.30, 'fw2', -11), X(58.69, 'cheer', -9), X(58.73, 'fw3', -8), X(59.03, 'fw1', -9), X(59.33, 'fw2', -9),
  M(59.69, 'tired'), X(59.69, 'whoosh', -10), X(59.90, 'yawns', -9), X(60.55, 'aww', -11),
  M(61.06, 'waitm'), X(61.10, 'boing3', -14), X(61.56, 'whoosh', -13), X(61.80, 'whistle', -10), X(62.16, 'impact', -5),
];
