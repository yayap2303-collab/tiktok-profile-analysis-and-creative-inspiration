// Music and sound effects of story_statue.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // the rule: one blink, and he is behind us
  M(0, 'sneaky'), X(0.02, 'gasp', -14), X(0.40, 'lid', -1), M(0.44, 'stop'), X(0.44, 'stonemove', 2), M(0.72, 'sneaky'), X(1.30, 'teeth', -17),
  // he moves when nobody looks
  X(2.27, 'lid', -4), X(2.32, 'stonemove', -1), X(2.77, 'lid', -4), X(2.82, 'stonemove2', 0), X(3.32, 'lid', -2), X(3.36, 'stonemove', 2), X(3.52, 'gasp', -12),
  // last time everybody blinked at once
  M(4.10, 'march'), X(5.38, 'lid', 2), M(5.42, 'stop'), X(5.48, 'stomp', -5), X(5.66, 'crunch_giant', -3), X(5.80, 'stomp', -3), X(5.98, 'creak_big', -7),
  M(6.18, 'town'), X(6.18, 'whoosh', -10), X(6.30, 'bell', -9), X(6.86, 'bell', -13), X(7.56, 'cheer', -15), X(7.60, 'birds', -14),
  // grandma, and my record
  M(8.70, 'clock'), X(8.80, 'creak', -13), X(9.42, 'creak', -15), X(10.18, 'shine', -12), X(10.40, 'squeak', -14), X(10.70, 'ticks', -11), X(11.62, 'beep_hi', -13), X(11.96, 'buzzer', -10),
  // alone with him
  M(12.20, 'night'), X(12.28, 'fw1', -13), X(12.92, 'fw2', -15), X(13.46, 'fw3', -14), M(13.86, 'stop'), X(14.52, 'crickets', -9),
  M(14.76, 'tiptoe'), X(15.24, 'lid', -1), X(15.28, 'stonemove2', -1), X(16.12, 'lid', 1), M(16.18, 'stop'), X(16.18, 'stonemove', 2), X(16.62, 'crunch_giant', -2),
  X(17.02, 'whoosh', -10), M(17.04, 'tiptoe'), X(17.90, 'crunch_giant', -8), X(18.44, 'gulp_giant', -1), M(18.44, 'stop'),
  // where did he go
  X(18.78, 'lid', 0), X(18.82, 'stonemove_s', -3), M(18.92, 'tension'), X(19.30, 'whoosh', -14), X(20.12, 'stomp', -15), X(20.30, 'whoosh', -6), M(20.44, 'stop'), X(20.46, 'dundun', -14), X(21.00, 'leaves', -9),
  // the harder I tried
  M(21.30, 'riser'), X(21.70, 'teeth', -14),
  X(22.09, 'lid', -3), X(22.13, 'stonemove_s', -2), X(22.26, 'shine', -10), X(22.47, 'lid', -3), X(22.51, 'stonemove_s', -2), X(22.63, 'triangle', -11), X(22.84, 'lid', -2), X(22.88, 'stonemove_s', -1), X(23.03, 'shutter', -3), X(23.22, 'lid', -2), X(23.26, 'stonemove_s', 0), X(23.38, 'flip', -4), M(23.60, 'stop'), X(23.56, 'lid', -3),
  // the nose
  M(23.72, 'tickle'), X(24.62, 'squeak', -13), M(25.12, 'riser'), X(26.50, 'zoom', -11), X(27.96, 'inhale', -10), M(28.56, 'stop'), X(28.60, 'splat', -9), X(28.62, 'boom_soft', -7), X(28.74, 'lid', -1),
  X(29.02, 'stomp', -4), X(29.32, 'stomp', -2), X(29.62, 'stomp', 0), X(30.16, 'lid', -4), X(30.22, 'wind', -8), X(30.92, 'crickets', -10),
  // a tap on the shoulder
  M(31.26, 'tension'), X(31.68, 'lid', -2), M(31.74, 'stop'), X(31.74, 'stonemove_s', -1), X(31.86, 'knock1', -6), X(32.84, 'gulp', -7),
  X(33.04, 'rumble', -16), X(34.44, 'aww', -13), X(34.90, 'whoosh', -13), X(35.44, 'boing', -13),
  // he is shy
  X(35.98, 'stonemove2', -3), M(36.04, 'shy'), X(38.06, 'lid', -4), X(38.10, 'stonemove_s', -4), X(39.12, 'aww', -9), X(39.30, 'squeak', -13),
  M(39.98, 'town'), X(40.02, 'whoosh', -12), X(40.70, 'ticks', -15), X(41.26, 'whoosh', -9), X(41.46, 'crickets', -11),
  // the bathroom
  M(41.98, 'stop'), X(42.00, 'stonemove', -2), X(42.72, 'rumble', -9), X(42.90, 'teeth', -9), M(43.44, 'hurry'), X(44.52, 'bell', -8), X(45.30, 'whoosh', -12), X(45.72, 'gasp', -8),
  // everybody, close your eyes
  X(46.20, 'whoosh', -9), X(46.26, 'beep', -16), X(47.02, 'pop', -13), X(47.10, 'pop', -13), X(47.18, 'pop', -12), X(47.28, 'pop', -12), X(47.44, 'shutters', 0), X(47.70, 'lid', 0), M(47.76, 'stop'), X(47.86, 'crickets', -10),
  X(48.98, 'zoom', -9), M(49.98, 'tension'), X(50.52, 'gasp', -11), X(51.02, 'dundun', -8),
  M(51.50, 'hurry'), X(52.40, 'whoosh', -6), X(52.52, 'poof', -6), M(52.58, 'stop'),
  // no peeking
  X(52.84, 'stomp', -7), X(53.00, 'stomp', -6), X(53.16, 'stomp', -5), X(53.27, 'scratch', -1), X(53.66, 'lid', -1), X(54.62, 'gush', 3), X(55.36, 'splash', 0),
  // the beach
  M(55.46, 'beach'), X(55.40, 'lid', -6), X(55.52, 'gulls', -8), X(55.60, 'waves', -9), X(56.86, 'whoosh', -13), X(58.02, 'slurp', -5), X(58.62, 'slurp', 3), M(58.78, 'stop'), X(58.92, 'ding', -6), X(59.22, 'lid', -1),
];
