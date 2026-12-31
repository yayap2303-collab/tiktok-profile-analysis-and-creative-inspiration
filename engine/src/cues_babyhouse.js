// Music and sound effects of story_babyhouse.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // every house can run
  M(0, 'street'), X(0.02, 'whoosh', -15), X(0.16, 'fump', -13), X(0.48, 'fump2', -13), X(0.80, 'fump', -12), X(0.96, 'whoosh', -13), X(1.12, 'boing2', -15), X(1.52, 'fump', -7), X(1.54, 'squeak', -13),
  X(1.76, 'rattle', -16), X(2.17, 'drip', -9), X(2.38, 'whoosh', -16), X(2.50, 'ding', -15), X(2.75, 'fump', -14), X(3.07, 'fump2', -14), X(3.39, 'fump', -13), X(3.70, 'fump2', -10),
  // mine
  M(3.92, 'baby'), X(3.94, 'whoosh', -15), X(4.30, 'whoosh', -17), X(4.86, 'suck', -13), X(5.42, 'suck', -8), X(5.86, 'pop', -10), X(6.78, 'ding', -12),
  M(7.30, 'stop'), X(7.36, 'whoosh', -9), X(7.54, 'crunch_giant', -5), X(7.56, 'clank', -8), X(7.91, 'crunch_giant', -4), X(7.93, 'clank', -9), X(8.02, 'gulp', -8),
  M(8.11, 'baby'), X(8.14, 'chew', -17), X(8.72, 'carlock', -10), X(9.14, 'burp_s', -7), X(9.40, 'giggle', -15),
  // but at night
  M(9.95, 'night'), X(9.97, 'whoosh', -14), X(10.12, 'crickets', -17), X(10.52, 'creak', -15), X(10.92, 'creak', -15), X(11.16, 'diesel', -14), X(11.17, 'keyclick', -9), X(11.78, 'growl2', -8),
  M(12.06, 'tension'), X(12.08, 'clang', -14), X(14.09, 'whoosh', -15), X(14.65, 'squeak', -10), X(14.67, 'clank', -10), X(14.73, 'whoosh', -10), X(14.80, 'scurry', -12),
  // run, sweetie
  M(15.50, 'chase'), X(15.52, 'whoosh', -13), X(15.80, 'fump', -14), X(16.12, 'fump2', -14), X(16.44, 'fump', -14), X(16.80, 'whoosh', -11), X(17.02, 'whoosh', -11), X(17.26, 'whoosh', -8), X(17.40, 'stomps', -16),
  M(17.50, 'baby'), X(18.06, 'creak', -14), X(18.40, 'stretch', -17), X(18.80, 'creak', -16), X(19.14, 'whoosh', -13), X(19.30, 'fump', -5), X(19.32, 'squeak', -9), X(19.62, 'suck', -8),
  // the biggest stroller
  M(19.83, 'street'), X(19.86, 'shine', -14), X(20.18, 'whoosh', -13), X(20.51, 'fump', -6), X(20.53, 'boing3', -11), X(20.84, 'creak', -15), X(21.70, 'suck', -9),
  M(22.08, 'night'), X(22.12, 'creak_big', -13), X(22.56, 'scurry', -17), X(22.72, 'creak', -14), X(23.10, 'diesel', -13), X(23.62, 'growl2', -16), X(23.70, 'diesel', -13),
  M(24.10, 'stop'), X(24.12, 'roar_small', -8), X(24.25, 'bonk', 1), X(24.25, 'clank', -3), X(24.26, 'impact', -7), M(24.47, 'chase'), X(24.49, 'scream2', -9), X(24.50, 'vroom', -8), X(24.78, 'scurry', -12),
  X(25.03, 'skid', -4), M(25.16, 'stop'), X(25.36, 'fump', -11), X(25.80, 'gulp', -6), X(25.96, 'diesel', -14),
  X(26.24, 'whoosh', -10), X(26.28, 'teeth', -6), X(26.32, 'growl2', -9), X(26.44, 'giggle', -13),
  M(26.64, 'tension'), X(26.76, 'stretch', -13), X(27.28, 'pop', -4), X(27.30, 'boing2', -10), X(27.32, 'whoosh', -11), M(27.42, 'stop'), X(27.50, 'suck', -6), X(27.82, 'suck', -8),
  // big mistake
  X(28.30, 'drip', -13), X(28.60, 'drip', -11), X(28.84, 'wail', 1), X(28.88, 'gush', -9), X(29.52, 'splash', -8), X(29.56, 'gush', -9), X(29.80, 'splash', -9), X(29.60, 'rain', -14),
  X(30.47, 'wind', -15), X(31.45, 'blinds', -5), X(31.47, 'boom_soft', -10), X(31.98, 'boom_soft', -6),
  // the tallest tower stands up
  M(32.12, 'riser'), X(32.14, 'rumble', -14), X(32.90, 'stonemove', -13), X(33.40, 'stonemove2', -14), X(33.90, 'whoosh', -13), M(34.16, 'stop'), X(34.22, 'stomp', -3), X(34.22, 'boom', -5), X(34.26, 'clank', -14),
  M(34.60, 'mother'), X(34.62, 'whoosh', -13), X(35.14, 'boom_soft', -8), X(35.58, 'whoosh', -13),
  X(37.17, 'whoosh', -15), X(37.24, 'squeak', -12), X(37.52, 'pop', -13), X(37.86, 'fump', -13), M(38.06, 'stop'),
  X(38.34, 'backup', -3), X(38.62, 'whoosh', -13), X(38.92, 'clank', -2), X(38.93, 'boing2', -9), X(39.00, 'creak_big', -6), X(39.10, 'squeak', -5), X(39.44, 'squeak', -8),
  // a new toy
  M(39.72, 'home'), X(39.74, 'shine', -12), X(39.80, 'giggle', -13), X(40.70, 'creak', -15), X(41.10, 'giggle', -6),
  M(41.51, 'stop'), X(41.53, 'boom_soft', -8), X(41.55, 'whoosh', -11), X(43.10, 'crickets', -12),
  M(43.58, 'baby'), X(43.62, 'rattle', -16), X(44.06, 'ding', -15), M(44.88, 'home'), X(44.92, 'squeak', -5), X(44.94, 'aww', -10), X(45.16, 'giggle', -10), X(46.98, 'whoosh', -13),
  // he went out for milk
  M(47.19, 'sad'), X(49.05, 'whoosh', -17), X(49.53, 'drip', -14), X(49.95, 'splash', -14), M(50.73, 'stop'), X(50.79, 'boom_soft', -8), X(51.21, 'boom_soft', -6), X(51.23, 'panic', -18), X(51.63, 'boom_soft', -4), X(51.99, 'boom_soft', -2),
  M(52.11, 'dad'), X(52.13, 'fump', -8), X(52.16, 'creak', -12), X(53.10, 'whoosh', -16), X(52.20, 'flies', -18), X(54.98, 'flies', -15), M(55.30, 'stop'), X(55.02, 'boing2', -11),
  // the slipper
  X(55.32, 'whoosh', -11), X(55.46, 'creak_big', -7), X(55.72, 'clank', -7), X(55.76, 'squeak', -9), X(55.94, 'gasp', -8),
  M(56.24, 'dash'), X(56.26, 'whoosh', -9), X(56.28, 'fump', -8), X(56.34, 'scream2', -10), X(56.53, 'fump2', -8), X(56.78, 'fump', -8), X(56.98, 'bonk', -1), X(57.00, 'squeak', -4), X(57.03, 'fump2', -9), X(57.10, 'giggle', -5), X(57.28, 'fump', -7), X(57.46, 'whoosh', -8), X(57.53, 'fump', -6),
];
