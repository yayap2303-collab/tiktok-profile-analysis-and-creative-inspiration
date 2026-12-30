// Music and sound effects of story_draw.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // the rule: a whale jumps out of a sheet of paper
  M(0, 'doodle'), X(0.0, 'splash', -1), X(0.0, 'boom_soft', -4), X(0.06, 'whale', -7), X(1.00, 'pop', -8), X(1.13, 'pop', -8), X(1.26, 'pop', -8), X(1.39, 'pop', -8), X(1.52, 'pop', -8), X(1.65, 'pop', -8), X(1.76, 'cheer', -12),
  // but Huss: silence, a dog falls out of the page
  M(2.26, 'stop'), X(2.64, 'boing', -8), X(2.85, 'splat', -7), X(3.14, 'squeak', -8),
  M(3.40, 'flat'), M(4.20, 'stop'), X(4.25, 'dundun', -11), M(5.02, 'flat'), X(5.98, 'moo_s', 2), X(6.16, 'plops', -8), X(6.37, 'whoosh', -8),
  // the others
  M(6.50, 'doodle'), X(6.52, 'crayon_s', -8), X(7.10, 'pop', -4), X(7.12, 'sparkle', -9), X(7.42, 'whinny', -9),
  X(7.92, 'crayon', -13), X(9.16, 'pop', -8), X(9.41, 'boom', -9), X(9.70, 'vroom', -11), X(9.80, 'honk_s', -8),
  X(9.92, 'whoosh', -10), X(10.20, 'ding', -10), X(10.36, 'crayon_s', -14), X(11.04, 'stretch', -15), X(11.34, 'shine', -8), X(11.52, 'wow', -8),
  // the bike with a square wheel
  M(11.84, 'flat'), X(11.92, 'bonk', -6), X(12.19, 'bonk', -9), X(12.45, 'bonk', -12), X(12.72, 'bonk', -12), X(12.98, 'bonk', -9), X(13.17, 'boing2', -5), M(13.20, 'stop'), X(13.24, 'scream', -10), X(13.51, 'splat', -4), X(13.52, 'boom_soft', -5), X(13.66, 'crickets', -12),
  // flowers with teeth
  M(13.92, 'sweet'), M(15.42, 'stop'), X(15.44, 'crunch', -4), X(15.50, 'yell_lily', -30), M(15.50, 'chase'), X(15.52, 'scream', -12), X(15.62, 'scurry', -12),
  // another me
  M(16.62, 'sneaky'), X(16.66, 'crayon_s', -11), X(17.46, 'pop', -7), X(17.70, 'boing3', -11), X(18.04, 'whoosh', -11), X(18.92, 'slurp', -14),
  X(19.50, 'whoosh', -12), X(19.80, 'scribble', -13), M(20.34, 'stop'), X(21.02, 'whoosh', -12),
  M(22.14, 'sneaky'), X(22.78, 'stamp', -7), X(22.86, 'ding', -8), X(23.18, 'aww', -14),
  // Lisa draws a dragon
  X(23.42, 'crayon', -13), X(24.16, 'flip', -7), M(24.42, 'tension'), X(24.52, 'growl', -11), X(25.10, 'wind', -7), X(25.14, 'gasp', -11), X(25.86, 'creak_big', -9), X(26.09, 'zoom', -8),
  M(26.34, 'stop'), X(26.36, 'boom', -13), X(26.58, 'roar', 0), X(26.70, 'panic', -9),
  M(27.68, 'dragon'), X(28.03, 'crunch_giant', -14), X(28.37, 'crunch_giant', -9), X(28.62, 'smash', -10), X(28.92, 'cheer', -9), X(29.02, 'leaves', -10),
  X(30.58, 'crunch_giant', -7), X(30.98, 'crunch_giant', -3), X(31.00, 'smash', -5), M(31.02, 'stop'), X(31.36, 'gasp', -9), X(31.44, 'boom', -9), X(31.72, 'panic', -8),
  // the best artists, and lunch
  M(32.44, 'march'), X(32.46, 'fanfare', -14), X(32.58, 'stomps', -10), X(33.82, 'stomps', -10),
  M(34.50, 'dine'), X(34.52, 'triangle', -11), X(35.44, 'slurp', -10), M(35.94, 'stop'), X(35.99, 'gulp_giant', 0), X(36.25, 'burp_giant', 0), X(36.36, 'flap', -12), X(36.58, 'bonk', -9),
  // one pencil, one artist
  M(36.70, 'lonely'), X(36.70, 'rattle', -14), X(37.32, 'shine', -10), M(38.02, 'flat'), X(38.16, 'footsteps', -11), X(38.88, 'moo_s', -5),
  M(39.04, 'stop'), X(39.10, 'crackle', -9), X(39.12, 'siren', -20), X(40.40, 'dundun', -6),
  // the scariest knight in the world
  M(40.52, 'riser'), X(40.58, 'crayon', -10), X(41.14, 'crayon', -11), X(41.86, 'crayon_s', -10), X(42.37, 'thunder', -3), X(42.40, 'gasp', -9), X(42.58, 'beam', -10), X(42.80, 'thunder', -8),
  M(43.34, 'stop'), X(43.12, 'poof', -8), X(43.42, 'squeak', -9), X(44.05, 'dundun', -12), X(44.62, 'crickets', -11),
  M(44.72, 'flat'), X(45.26, 'trombone', -14), M(45.68, 'stop'),
  // nose to nose
  X(45.92, 'boom', -8), M(45.96, 'tension'), X(46.10, 'growl2', -10), X(47.20, 'gulp', -8), X(47.42, 'whoosh', -12), X(47.52, 'teeth', -15), X(48.28, 'zoom', -8),
  M(48.38, 'love'), X(48.44, 'boing_big', -8), X(48.55, 'pop', -6), X(48.62, 'pop', -7), X(48.70, 'pop', -8), X(48.76, 'sparkle', -9), X(49.00, 'aww', -6),
  X(49.42, 'bell', -9), X(49.95, 'bell', -12), X(50.34, 'kiss', -1), X(50.56, 'cheer', -6), X(50.60, 'fw3', -12), X(50.88, 'bell', -12),
  M(51.12, 'babies'), X(51.18, 'squeak', -8), X(51.44, 'squawk', -14), X(52.00, 'burp_s', -2), X(52.05, 'ignite', -7), X(52.42, 'laugh', -8),
  // over to you
  M(52.92, 'doodle'), X(52.96, 'whoosh', -12), X(54.27, 'scribble', -7), M(54.26, 'stop'), X(54.32, 'gasp', -10), X(54.76, 'panic', -4), X(54.80, 'stampede', -10), X(54.88, 'whoosh', -5), X(55.28, 'crayon_s', -3), X(55.50, 'inhale', -8),
];
