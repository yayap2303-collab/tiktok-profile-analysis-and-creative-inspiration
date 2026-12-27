  return shots;
}
// ===================================================================== sound (seconds; the narration is final)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // music
  M(0, 'newyear'), M(2.47, 'forever'), M(3.82, 'trio'), M(8.05, 'scoot'), M(9.64, 'myturn'), M(11.74, 'mousey'), M(13.06, 'eee'), M(14.47, 'stop'), M(14.88, 'deleting'), M(16.24, 'stop'),
  M(16.92, 'bakery'), M(18.02, 'bro'), M(20.14, 'mayor'), M(21.18, 'bard'), M(23.56, 'stop'), M(23.68, 'clocky'), M(25.06, 'tim'), M(27.38, 'nomid'), M(28.72, 'hatem'), M(30.16, 'stop'), M(30.44, 'hats'),
  M(31.46, 'mob'), M(33.80, 'stop'), M(34.12, 'hug'), M(35.50, 'need'), M(36.96, 'soup'), M(38.14, 'cry'), M(40.62, 'stop'), M(41.30, 'riser'), M(43.36, 'stop'), M(43.66, 'isane'),
  M(44.62, 'backs'), M(46.30, 'mobback'), M(47.74, 'nothree'), M(49.40, 'count'), M(50.86, 'stop'), M(52.62, 'count2'), M(54.68, 'cele'), M(57.08, 'pigs'), M(60.58, 'mousey'), M(61.44, 'eee'), M(61.90, 'dive'), M(62.28, 'fin'),
  // one person gets to delete one thing forever
  X(0.0, 'whoosh', -4), X(0.02, 'cheer', -7), X(1.58, 'whoosh', -6), X(1.96, 'boing', -5), X(2.48, 'keychunk', 2), X(2.48, 'impact', -10), X(2.54, 'poof', -5), X(2.75, 'yay', -7), X(2.95, 'sparkle', -5),
  // three deletions, each one with a jump, the key and a poof
  X(3.82, 'pop', -3), X(4.28, 'boing', -6), X(4.73, 'keychunk', -1), X(4.76, 'poof', -1), X(4.86, 'yay', -9), X(5.24, 'pop', -3), X(5.60, 'boing2', -6), X(5.96, 'keychunk', -1), X(5.99, 'poof', -1), X(6.08, 'yay', -9),
  X(6.42, 'pop', -3), X(6.98, 'boing3', -7), X(7.49, 'keychunk', -1), X(7.52, 'poof', -1), X(7.62, 'yay', -9),
  // grandma, 247 miles an hour
  X(8.05, 'rocket', -1), X(8.10, 'whoosh', -2), X(8.22, 'yell', -10), X(8.44, 'whoosh', -5), X(8.66, 'panic', -12), X(8.75, 'ding', -7), X(8.98, 'whoosh', -9), X(9.42, 'whoosh', -3),
  // my turn ... a mouse
  X(9.64, 'whoosh', -6), X(9.72, 'chatter_s', -9), X(11.02, 'aww', -8), X(11.76, 'scurry', 2), X(11.95, 'squeak', -3), X(12.62, 'squeak', -2), X(12.72, 'rise2', -4), X(13.08, 'impact', -9), X(13.30, 'typing', -4), X(13.72, 'plops', -5), X(14.02, 'plops', -5), X(14.52, 'crickets', -5),
  // DELETING THE LETTER E
  X(14.86, 'bonk', -1), X(15.66, 'beep_hi', -8), X(15.97, 'rattle', 2), X(16.27, 'capoff', 1), X(16.40, 'powerdown', -4), X(16.62, 'plummet', -3), X(16.90, 'splat', -7),
  // bread, Brads
  X(16.94, 'bell', -9), X(17.94, 'capoff', -6), X(18.00, 'plops', -8), X(18.12, 'pop', -4), X(18.24, 'pop', -4), X(18.36, 'pop', -3), X(19.12, 'chatter_s', -12), X(19.60, 'ding', -5),
  // beard, bard
  X(20.16, 'whoosh', -7), X(21.02, 'capoff', 0), X(21.10, 'poof', -2), X(21.20, 'gasp', -7), X(22.30, 'squeak', -7), X(23.54, 'scratch', -5),
  // time, Tim
  X(24.47, 'capoff', 0), X(24.60, 'clang', -5), X(24.68, 'plummet', -7), X(25.06, 'poof', 0), X(25.10, 'sparkle', -4), X(25.70, 'squeak', -9), X(27.40, 'crickets', -4), X(27.60, 'aww', -7),
  // hate mail, hat mail
  X(28.74, 'whoosh', -5), X(28.90, 'flap', -3), X(29.35, 'flap', -4), X(29.80, 'flap', -4), X(30.16, 'capoff', -4), X(30.18, 'whoosh', -7), X(30.46, 'fump', -2), X(30.60, 'fump2', -3), X(30.73, 'fump3', -3), X(30.86, 'fump2', -2), X(30.99, 'fump3', 1), X(31.06, 'triangle', -5), X(31.18, 'fump', 0),
  // the huge mob, the hug mob
  X(31.48, 'stomps', -4), X(32.30, 'growl', -12), X(33.02, 'stomps', 0), X(33.10, 'gulp', -2), X(33.40, 'panic', -13), X(33.96, 'capoff', 1), X(34.14, 'whoosh', -6), X(34.42, 'squeak', -4), X(34.46, 'aww', -2), X(35.00, 'pop', -7),
  // no E left
  X(35.52, 'whoosh', -7), X(36.62, 'shine', -6), X(37.02, 'slurp', -5), X(37.35, 'plops', -8), X(37.95, 'splash', -11),
  // crying on the three
  X(39.64, 'drip', -2), X(39.95, 'splash', -9), X(40.30, 'drip', -3), X(40.72, 'creak_big', -5), X(41.06, 'boing_big', -5), X(41.24, 'yell', -10), X(41.32, 'whoosh', -1), X(41.94, 'whoosh', -3), X(42.36, 'whoosh', -2), X(42.80, 'whoosh', -1), X(42.88, 'shine', 1), X(43.38, 'keyslam', 1), X(43.38, 'impact', -11), X(43.90, 'cheer', -4),
  // everything comes back
  X(44.62, 'pop', 0), X(44.66, 'capoff', -5), X(44.74, 'plops', -4), X(45.20, 'poof', -1), X(45.24, 'pop', 0), X(45.64, 'poof', -1), X(45.72, 'bell', -5), X(46.72, 'capoff', -7), X(46.78, 'keyclick', -1), X(46.92, 'growl2', -5), X(47.02, 'gulp', -1),
  X(47.76, 'whoosh', -6), X(48.70, 'whoosh', -4), X(49.02, 'gulp', -3), X(49.16, 'crickets', -7),
  // five, four, nothing
  X(49.42, 'boom_soft', 1), X(50.20, 'boom_soft', 2), X(50.70, 'bonk', 0), X(51.02, 'crickets', 2), X(51.30, 'chatter_s', -8), X(51.88, 'squeak', -9), X(52.62, 'boom_soft', 2), X(53.40, 'boom_soft', 3), X(53.92, 'rise3', -4),
  // happy new year
  X(54.68, 'cheer', 0), X(54.68, 'fw3', 2), X(54.60, 'fw1', 0), X(54.86, 'fw2', 0), X(55.38, 'fw3', -1), X(55.40, 'fw1', -1), X(55.65, 'fw2', -1), X(55.92, 'fw1', -2), X(56.20, 'fw2', -2), X(56.46, 'fw1', -3), X(56.1, 'horn', -9),
  // the third little pig
  X(57.08, 'wind', -3), X(57.30, 'slurp', -7), X(58.00, 'munch', -8), X(58.92, 'slurp', -9), X(59.22, 'knocks', 1), X(60.00, 'knocks', -1), X(60.30, 'munch', -9),
  // the mouse again
  X(60.60, 'scurry', 2), X(60.68, 'squeak', -3), X(61.12, 'squeak', -2), X(61.46, 'impact', -9), X(61.90, 'whoosh', 0), X(62.06, 'panic', -6), X(62.26, 'pile', 7), X(62.28, 'impact', -4), X(62.98, 'squeak', 0), X(63.5, 'keyclick', 3),
];
