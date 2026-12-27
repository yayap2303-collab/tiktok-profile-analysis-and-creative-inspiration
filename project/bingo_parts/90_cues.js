
  return shots;
}

const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  M(0, 'yell'), X(0.02, 'boom_soft', -6), X(0.70, 'boom_soft', -5), X(1.34, 'boom', -8), X(1.36, 'sparkle', -9),
  M(2.08, 'velvet'), X(2.04, 'whoosh', -8), X(3.24, 'pop', -6), X(3.86, 'pop', -6), X(4.38, 'pop', -6),
  M(4.95, 'dud'), X(5.02, 'crickets', -2), X(5.36, 'drip', -4),
  M(6.10, 'sw1'), X(6.06, 'whoosh', -9), X(6.96, 'beam', -9), X(8.00, 'smash', -4), X(8.10, 'gasp', -8),
  M(9.07, 'sw2'), X(9.79, 'boing', -5), X(10.07, 'boing2', -5), X(10.45, 'boing3', -5), X(11.79, 'stamp', -6), X(11.84, 'ding', -2),
  M(12.54, 'sw3'), X(13.62, 'ticks', -4), X(14.00, 'wow', -8), X(14.76, 'stamp', -5), X(14.80, 'sparkle', -8),
  M(15.76, 'flat'), X(15.76, 'wind', -8), X(16.56, 'shutter', -5), X(17.38, 'drip', -2),
  M(18.17, 'circus'), X(18.40, 'boing', -9), X(18.80, 'boing2', -9), X(19.29, 'zoom', -8), X(19.77, 'powerdown', -7), X(20.57, 'knock1', -1),
  M(21.26, 'deadair'), X(21.24, 'knock1', -2), X(22.10, 'boing3', -6), X(22.42, 'bonk', -4), X(22.62, 'boing', -9),
  M(22.84, 'noirpro'), X(22.90, 'footsteps', -4), X(23.96, 'creak', -4),
  M(24.49, 'clinic'), X(24.54, 'boing2', -6), X(25.30, 'squeak', -8), X(26.20, 'boing', -9), X(27.12, 'stamp', -4), X(27.50, 'ding', -5),
  M(28.55, 'closer'), X(29.80, 'pour', -7), X(30.72, 'scratch', -2), X(31.36, 'gulp', -1), X(31.80, 'splash', -8),
  M(32.11, 'mellow'), X(32.16, 'footsteps', -7), X(34.28, 'shine', -7),
  M(34.98, 'surf'), X(34.96, 'waves', -3), X(35.30, 'squawk', -8), X(36.14, 'dundun', -3),
  M(36.59, 'nine'), X(36.92, 'bell', -8), X(37.58, 'freeze', -7),
  M(38.34, 'far'), X(38.38, 'boom_soft', -6), X(39.24, 'boom_soft', -6), X(39.88, 'boom_soft', -5), X(40.26, 'smash', -7),
  M(40.69, 'heartbreak'), X(41.62, 'zoom', -7), X(42.28, 'wow', -8),
  M(42.68, 'opera'), X(42.70, 'rain', -4), X(42.84, 'thunder', -4), X(42.90, 'footsteps', -3), X(43.62, 'thunder', -3),
  M(44.19, 'caught'), X(44.12, 'door', -1), X(44.14, 'impact', -3), X(44.40, 'thunder', -7),
  M(45.58, 'hush'), X(45.62, 'crickets', 0), X(46.44, 'rattle', -9), X(46.62, 'drip', -5), X(46.86, 'knock1', -5),
  M(47.01, 'um'), X(47.80, 'pop', -6),
  M(48.99, 'letters'), X(49.09, 'pop', -4), X(49.235, 'pop', -4), X(49.38, 'pop', -4), X(49.525, 'pop', -4), X(49.67, 'boom_soft', -6), X(49.72, 'sparkle', -7),
  M(50.02, 'oops'), X(50.00, 'whoosh', -9), X(51.40, 'drip', -7), X(53.40, 'squeak', -6), X(53.62, 'ding', -7), X(54.18, 'boing', -4), X(54.29, 'boing2', -6), X(54.39, 'boing3', -7),
  M(54.54, 'build'), X(54.88, 'creak', -5), X(55.40, 'stamp', -6), X(56.20, 'rattle', -5), X(56.90, 'shine', -5),
  M(57.57, 'final'), X(57.60, 'boom', -6), X(57.62, 'cheer', -4), X(58.10, 'boom_soft', -4), X(58.58, 'boom', -5), X(58.62, 'fw1', -6), X(58.98, 'pop', -4), X(59.05, 'ding', -5), X(59.12, 'pop', -5),
  M(59.80, 'buddies'), X(59.62, 'whoosh', -9), X(59.80, 'crickets', -10), X(59.92, 'squeak', -8),
];
