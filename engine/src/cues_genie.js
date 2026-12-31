// Music and sound effects of story_genie.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // every house has a genie
  M(0, 'street'), X(0.02, 'poof', -11), X(0.10, 'sparkle', -13), X(1.44, 'whoosh', -15), X(2.50, 'zoom', -17), X(3.18, 'chatter_s', -15),
  X(4.38, 'whoosh', -15), X(5.00, 'poof', -9), X(5.06, 'splash', -6), X(5.60, 'cheer', -15), X(6.44, 'poof', -9), X(6.50, 'boing2', -11),
  X(7.10, 'ding', -13), X(7.27, 'ding', -12), X(7.44, 'ding', -11),
  // louder!
  M(8.78, 'tiptoe'), X(9.86, 'inhale', -11), X(10.40, 'whoosh', -15), M(11.60, 'stop'), X(11.62, 'chatter_s', -17),
  X(12.05, 'ticks', -16), X(13.50, 'pop', -7), X(13.54, 'sparkle', -7), X(13.60, 'powerdown', -15), X(13.78, 'poof', 0), X(13.80, 'boom_soft', -3), X(14.12, 'squeak', -6),
  M(14.46, 'mouse'), X(15.08, 'whoosh', -15), X(15.80, 'squeak', -9), X(16.14, 'zoom', -16), X(17.02, 'shine', -10), X(17.66, 'gulp', -8),
  // stop! hop!
  X(17.98, 'whoosh', -13), M(18.48, 'stop'), M(19.10, 'tiptoe'), X(20.13, 'pop', -7), X(20.17, 'sparkle', -7), X(20.24, 'powerdown', -15), M(20.70, 'stop'), X(20.82, 'boing_big', -9),
  M(21.30, 'hops'), X(21.30, 'stomp', -5), X(21.45, 'boing', -13), X(21.98, 'stomp', -4), X(22.02, 'rattle', -12), X(22.13, 'boing', -14), X(22.66, 'stomp', -4), X(22.81, 'boing', -11), X(22.70, 'rattle', -12),
  X(23.34, 'stomp', -9), X(23.96, 'splat', -4), X(24.02, 'stomp', -8), X(24.17, 'boing', -13),
  // one wish left
  M(24.40, 'tension'), X(24.46, 'zap', -17), X(24.70, 'stomp', -13), X(25.38, 'stomp', -10), X(25.74, 'whoosh', -12), X(26.06, 'boom_soft', -13), X(26.78, 'whoosh', -13), X(26.74, 'boom_soft', -14), X(27.42, 'boom_soft', -13),
  X(27.70, 'creak', -13), M(27.70, 'riser'), X(28.10, 'boom_soft', -14), X(28.50, 'inhale', -8), X(28.78, 'boom_soft', -14), M(29.20, 'stop'),
  X(29.26, 'honk_giant', 2), X(29.40, 'wind', -8), X(30.10, 'crickets', -11),
  // so true
  M(31.60, 'tension'), X(31.86, 'stretch', -14), X(32.18, 'stomp', -7), X(32.24, 'rise', -13), X(32.66, 'whoosh', -8), M(32.88, 'stop'), X(32.91, 'crunch_giant', 2), X(33.02, 'munch', -6),
  X(33.18, 'powerdown', -5), M(33.40, 'tension'), X(34.02, 'gasp', -9), X(34.26, 'plummet', -9), X(34.96, 'squeak', -13), X(35.30, 'whoosh', -8),
  M(35.44, 'riser'), X(35.52, 'footsteps', -13), X(35.80, 'stretch', -10), M(36.17, 'stop'), X(36.17, 'zap', -5), X(36.20, 'pop', -4), X(36.52, 'powerdown', -3),
  // what he was listening to
  X(36.98, 'beep_hi', -12), X(39.96, 'crickets', -8),
  M(40.74, 'gentle'), X(40.84, 'squeak', -15), M(42.00, 'tension'), X(42.02, 'rumble', -14), X(43.52, 'rumble', -12),
  M(44.56, 'gentle'), X(46.08, 'pop', -8), X(46.12, 'sparkle', -6), X(46.18, 'powerdown', -15), M(46.50, 'stop'), X(46.46, 'gasp', -13),
  // morning number forty
  X(47.16, 'rewind', -2), X(47.24, 'ticks', -8), X(47.76, 'shine', -7), M(47.82, 'street'), X(47.90, 'birds', -12), X(48.28, 'crayon_s', -6), X(48.44, 'crayon_s', -9), X(49.56, 'whoosh', -11), X(49.80, 'poof', -14),
];
