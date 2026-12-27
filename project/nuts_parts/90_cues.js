
  return shots;
}
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  M(0, 'brag'), X(0.0, 'rumble', -13), X(0.02, 'whoosh', -9), X(0.32, 'cheer', -9), X(0.42, 'shine', -6), X(1.10, 'pop', -4), X(1.18, 'yay', -10),
  X(2.46, 'whoosh', -10), X(2.62, 'sparkle', -6), X(4.18, 'whoosh', -12), X(4.72, 'boing', -7), X(5.16, 'boing2', -9),
  X(5.70, 'whoosh', -10), X(6.32, 'boing2', -5), X(6.64, 'boing3', -4), X(6.86, 'squeak', -9),
  M(7.55, 'pomp'), X(7.56, 'whoosh', -10), X(8.46, 'shine', -8), X(9.18, 'horn', -10), X(9.66, 'stamp', -5),
  M(10.10, 'drums'), X(10.14, 'whoosh', -10), X(11.38, 'cheer', -8), X(12.16, 'chatter', -9),
  M(12.86, 'chantm'), X(12.96, 'stomp', -6), X(13.60, 'stomp', -5), X(14.24, 'stomp', -4), X(14.52, 'cheer', -8),
  M(15.50, 'holy'), X(15.52, 'whoosh', -12), X(16.26, 'creak', -5), X(16.32, 'shine', -4), X(16.42, 'sparkle', -6),
  M(17.10, 'stop'), X(17.14, 'crickets', -2), X(17.56, 'bonk', -7), X(17.66, 'ding', -11), X(17.94, 'bonk', -4),
  M(18.14, 'awk'), X(18.12, 'wind', -11), X(19.34, 'whoosh', -11), X(19.56, 'aww', -11), X(20.42, 'stretch', -11), X(21.96, 'dundun', -8), X(22.44, 'whoosh', -12), X(23.70, 'dundun', -6),
  M(24.27, 'love'), X(24.72, 'pop', -11), X(24.98, 'pop', -11), X(25.24, 'pop', -11), X(25.56, 'splash', -7), X(25.98, 'drip', -8), X(26.12, 'squeak', -7), X(26.34, 'sparkle', -6), X(26.52, 'squeak', -11), X(26.84, 'shine', -7), X(27.10, 'footsteps', -9), X(27.52, 'woof', -9),
  M(28.08, 'lulla'), X(28.10, 'snore', -6), X(28.44, 'whoosh', -14), X(28.60, 'creak', -8), X(28.80, 'growl', -13), X(29.66, 'punch', -4), X(29.72, 'squeak', -4), X(29.90, 'whoosh', -3), X(30.08, 'scurry', -7),
  M(30.63, 'scream'), X(30.65, 'scream', -1), X(31.31, 'smash', -4), X(31.42, 'smash', -7), X(31.61, 'smash', -1), X(31.36, 'alarm', -14),
  M(31.80, 'stop'), X(31.86, 'creak', -6), X(32.02, 'crickets', -8), X(33.24, 'ding', -10),
  M(33.36, 'noir'), X(33.30, 'siren', -13), X(34.02, 'scribble', -9), X(35.02, 'scribble', -11), X(38.74, 'stretch', -9), X(39.02, 'ding', -9), X(39.12, 'gasp', -10),
  M(39.36, 'sorry'), X(39.56, 'whoosh', -14), X(40.36, 'aww', -14),
  M(41.70, 'search'), X(41.70, 'prop', -8), X(41.90, 'woof', -12), X(42.50, 'whistle', -13),
  M(44.12, 'sneak'), X(44.47, 'crunch', -9), X(44.77, 'crunch', -9), X(45.07, 'crunch', -9), X(45.58, 'fump', -5), X(45.92, 'fump2', -6), X(46.29, 'fump3', -6), X(46.66, 'fump2', -6),
  M(47.28, 'wonder'), X(47.30, 'whoosh', -8), X(48.42, 'shine', -10), X(49.00, 'sparkle', -7), X(49.32, 'boom_soft', -8),
  M(50.42, 'grow'), X(50.62, 'stretch', -6), X(51.38, 'stretch_big', -5), X(52.30, 'stretch_big', -2), X(52.32, 'boom', -5), X(52.42, 'rumble', -7), X(52.50, 'panic', -13),
  M(53.14, 'epic'), X(53.16, 'birds', -8), X(53.70, 'whoosh', -5), X(54.10, 'wind', -13), X(55.66, 'boom_soft', -5), X(55.72, 'cheer', -11),
  M(56.36, 'smooth'), X(56.40, 'birds', -14), X(58.12, 'sparkle', -9), X(58.60, 'shine', -12), X(59.46, 'whoosh', -13), X(59.70, 'ding', -6), X(60.90, 'scratch', -3),
  M(60.92, 'stop'), X(60.98, 'pop', -4), X(61.24, 'gulp', -7),
  M(61.60, 'party'), X(61.58, 'cheer', -6),
  M(62.68, 'west'), X(62.70, 'scratch', -7), X(62.86, 'wind', -10), X(63.10, 'spur', -9), X(63.44, 'spur', -9),
  M(63.72, 'mom'), X(63.90, 'rumble', -5), X(64.28, 'growl2', -3), X(64.30, 'thunder', -6),
  M(64.90, 'stop'), X(64.92, 'wind', -8), X(65.40, 'squeak', -11), X(65.62, 'gulp', -2),
  M(65.72, 'heart2'), X(65.98, 'teeth', -13),
  M(67.30, 'grab'), X(67.42, 'whoosh', -4), X(67.65, 'impact', -1), X(67.70, 'squeak', -7), X(67.80, 'scream2', -5), X(68.02, 'whoosh', -1), X(68.47, 'clang', -9), X(68.60, 'pop', -4),
];
