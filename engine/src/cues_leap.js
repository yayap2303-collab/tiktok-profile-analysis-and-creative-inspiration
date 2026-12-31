// Music and sound effects of story_leap.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // everybody jumps into the new year
  M(0, 'party'), X(0, 'cheer', -14), X(0.04, 'whoosh', -13), X(0.10, 'fw1', -16), X(0.62, 'whoosh', -15), X(1.30, 'whoosh', -13), X(1.86, 'stomp', -10), X(1.92, 'pop', -13),
  // whoever misses falls between the years
  M(2.20, 'tension'), X(2.26, 'whoosh', -13), X(2.74, 'squeak', -15), X(3.04, 'plummet', -9), X(3.08, 'wind', -13), X(3.20, 'ticks', -15), X(4.00, 'ticks', -11),
  // one inch
  M(4.54, 'tiny'), X(4.59, 'whoosh', -16), X(5.72, 'creak', -15), X(6.31, 'boing3', -5), X(6.44, 'ding', -8), X(6.98, 'fump', -9), X(7.04, 'shine', -12),
  X(7.35, 'whoosh', -16), X(7.62, 'boing2', -17), X(8.14, 'boing2', -17), X(8.44, 'creak', -13), M(9.06, 'stop'), X(9.18, 'creak_big', -5), X(9.70, 'bonk', -10), X(9.76, 'crickets', -10),
  // ten seconds left
  M(10.08, 'riser'), X(10.10, 'whoosh', -14), X(10.14, 'ticks', -11), X(10.44, 'stonemove_s', -14), X(10.74, 'panic', -16), X(11.10, 'stonemove_s', -9), X(11.12, 'rumble', -12),
  X(11.60, 'whoosh', -13), X(11.75, 'boom_soft', -8), X(12.23, 'boom_soft', -7), X(12.95, 'boom_soft', -5), X(13.36, 'whoosh', -8), X(13.60, 'whoosh', -10), X(13.66, 'cheer', -13), M(14.12, 'stop'),
  // Grandma, Grandpa, and the catapult
  M(14.22, 'party'), X(14.24, 'whoosh', -5), X(14.52, 'whoosh', -7), X(14.86, 'whoosh', -13), X(15.18, 'whoosh', -13), X(15.47, 'stomp', -8), X(15.57, 'ding', -12), X(15.66, 'ding', -11), X(15.76, 'ding', -7), X(15.78, 'cheer', -11),
  X(16.09, 'whoosh', -14), X(16.90, 'fump', -7), X(16.96, 'creak', -15), X(17.14, 'snore', -13), M(17.80, 'stop'), X(17.94, 'whoosh', -7), X(18.28, 'impact', 0), X(18.28, 'smash', -6), X(18.30, 'boing_big', -2), X(18.33, 'whoosh', -3), X(18.36, 'scream', -10),
  // one toe
  M(18.74, 'dream'), X(18.78, 'shine', -10), X(18.80, 'wind', -17), X(19.77, 'fump', -13), M(20.00, 'stop'), X(20.02, 'crunch', -11), X(20.10, 'leaves', -16), X(20.38, 'flap', -5), X(20.44, 'squeak', -10),
  X(20.54, 'plummet', -1), X(20.56, 'scream2', -6), X(20.84, 'wind', -7), X(20.90, 'ticks', -5), X(21.54, 'whoosh', -6), X(22.04, 'fump', 0), X(22.06, 'poof', -4),
  // December 32nd
  M(22.38, 'lift'), X(22.40, 'ding', -9), X(23.09, 'flip', -8), X(23.51, 'stamp', -9),
  X(24.66, 'whoosh', -17), X(24.76, 'pop', -12), X(24.98, 'pop', -12), X(25.20, 'pop', -11), X(25.42, 'pop', -12), X(25.64, 'pop', -12), X(25.86, 'growl', -14), X(26.76, 'cheer', -15),
  X(27.10, 'whoosh', -17), X(27.30, 'ticks', -16), X(28.64, 'yawn', -13), X(28.96, 'drip', -13), X(28.98, 'rain', -20), X(30.37, 'squeak', -5), X(30.44, 'quack', -7),
  X(30.82, 'whoosh', -17), X(32.06, 'stonemove_s', -13), X(32.30, 'boing', -14), X(32.75, 'boing', -13), X(33.10, 'ding', -14),
  // the leap year is a frog
  M(33.44, 'tension'), X(33.46, 'boom_soft', -2), X(33.48, 'stonemove', -3), X(33.98, 'stonemove2', -4), X(34.12, 'panic', -12), X(34.30, 'stonemove_s', -5), X(34.20, 'teeth', -10), X(34.78, 'croak_low', -1),
  M(35.16, 'stop'), X(35.18, 'whoosh', -7), X(35.36, 'boom_soft', -9), X(35.38, 'fump', -9), M(35.60, 'frog'), X(36.52, 'croak_big', -5),
  X(38.32, 'whoosh', -11), X(38.68, 'fump', -8), X(38.70, 'boing_big', -13), X(38.78, 'fump2', -8), X(38.90, 'fump3', -8), X(39.03, 'fump', -9), X(39.18, 'fump2', -7), X(39.28, 'squeak', -6), X(39.30, 'quack', -11),
  M(39.40, 'stop'), X(39.42, 'whoosh', -17), M(39.46, 'tiny'), X(40.96, 'boing3', -9), X(41.23, 'boing3', -8), X(41.34, 'croak_low', -9), X(41.50, 'boing3', -7), X(41.77, 'boing3', -7), X(41.70, 'drumroll', -16),
  // it thought I was a fly
  M(42.02, 'stop'), X(42.05, 'blowout', 1), X(42.18, 'splat', -8), X(42.36, 'gulp_giant', -7), M(42.48, 'tiny'),
  M(43.92, 'riser'), X(43.96, 'stretch_big', -5), X(44.24, 'creak_big', -9), M(44.58, 'stop'), X(44.58, 'boing_big', 0), X(44.58, 'boom', -3), X(44.62, 'whoosh', -3), X(44.66, 'scream2', -9), X(44.72, 'jet', -9), X(44.86, 'cheer', -14),
  M(45.40, 'party'), X(45.40, 'whoosh', -10), X(45.42, 'fw1', -13), X(45.90, 'wind', -16), X(46.24, 'fw2', -15), M(47.12, 'stop'), X(47.14, 'whoosh', -6), X(47.24, 'snore', -10), X(47.60, 'squeak', -2), X(47.63, 'quack', -4), X(47.78, 'squeak', -11),
  // 2028
  X(48.00, 'whoosh', -5), X(48.27, 'boom_soft', -3), X(48.27, 'fump', -3), X(48.31, 'poof', -10), M(48.70, 'tiny'), M(49.84, 'stop'), X(49.87, 'burp_s', -9), X(49.88, 'whoosh', -12), X(50.11, 'fump', -8), X(50.22, 'squeak', -16), X(50.64, 'croak', -8),
  M(51.02, 'shiny'), X(51.04, 'shine', -11), X(51.60, 'crinkle', -17), X(52.70, 'creak', -14), X(52.74, 'crinkle', -12), X(53.24, 'crinkle_long', -4), X(54.70, 'pop', -4), X(54.72, 'shine', -7),
  X(54.96, 'leaves', -12), X(55.66, 'whoosh', -18), X(56.60, 'quack', -11),
  X(57.18, 'whoosh', -17), M(57.20, 'tiny'), M(58.70, 'stop'), X(58.76, 'whoosh', -5), X(58.99, 'impact', 1), X(58.99, 'boom', 2), X(59.02, 'rumble', -8), X(59.19, 'quack_giant', 3),
];
