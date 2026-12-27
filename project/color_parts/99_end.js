  return shots;
}

const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // music: one tempo from the first round to the end
  M(0, 'battle'), M(2.64, 'void'), M(5.10, 'prism'), M(10.20, 'stop'), M(10.41, 'one'), M(11.68, 'gran'), M(15.71, 'plan'), M(17.54, 'prob'), M(19.79, 'stabs'), M(20.90, 'stop'), M(21.76, 'hype'), M(26.05, 'flashsong'), M(30.05, 'stop'),
  M(30.26, 'alone'), M(31.10, 'stabs'), M(32.20, 'stop'), M(32.97, 'fadeout'), M(35.30, 'stop'), M(36.403, 'rising'), M(42.35, 'chant'), M(44.255, 'drop'), M(52.02, 'bells'), M(56.76, 'stood'), M(60.52, 'me'), M(63.38, 'outro'),
  // the rule
  X(0.0, 'whoosh', -7), X(0.02, 'cheer', -9), X(1.42, 'squeak', -4), X(1.72, 'bonk', -3), X(1.76, 'gasp', -9), X(2.10, 'zap', -3), X(2.14, 'powerdown', -5), X(2.46, 'ding', -7), X(2.95, 'drip', -5), X(3.46, 'whoosh', -9), X(4.50, 'pop', -5),
  // Prism
  X(5.10, 'impact', -8), X(5.52, 'shine', -4), X(6.32, 'ticks', -5), X(7.56, 'ding', -3), X(8.17, 'whoosh', -7), X(8.75, 'cheer', -13), X(9.62, 'boom', -7), X(9.66, 'stamp', -6), X(10.42, 'whoosh', -8), X(11.00, 'pop', -6),
  // grandma's last colour
  X(11.96, 'sparkle', -5), X(12.38, 'shine', -9), X(12.93, 'impact', -9), X(12.95, 'whoosh', -3), X(13.10, 'powerdown', -6), X(13.90, 'poof', -6), X(14.34, 'creak', -4), X(15.16, 'creak', -6),
  // signed up, one problem
  X(15.72, 'whoosh', -7), X(16.10, 'stamp', -5), X(16.98, 'ignite', -4), X(17.56, 'pop', -6), X(18.32, 'squeak', -9), X(19.12, 'ding', -5), X(19.36, 'gulp', -4),
  X(20.60, 'stomp', -4), X(21.02, 'stomp', -6), X(21.10, 'crickets', 3),
  // Flash
  X(21.78, 'whoosh', -6), X(22.16, 'plummet', -8), X(22.44, 'impact', -9), X(22.90, 'cheer', -11), X(23.05, 'zap', -7), X(23.08, 'pop', -7), X(24.00, 'charge', -6), X(24.60, 'jet', -7), X(25.24, 'wind', 2), X(25.32, 'yell', -9),
  X(26.48, 'whoosh', -7), X(27.43, 'whoosh', -7), X(27.95, 'zap', -10), X(29.38, 'whoosh', -6), X(29.86, 'cheer', -4), X(30.06, 'gulp', 0),
  // my turn
  X(30.27, 'keychunk', -5), X(32.03, 'stomp', -3), X(32.42, 'stomp', -5), X(32.52, 'crickets', -2), X(33.32, 'stamp', -13), X(33.52, 'yawn', -8), X(34.42, 'powerdown', -9), X(34.62, 'crackle', -10), X(35.36, 'wind', -4),
  // a stomp
  X(36.636, 'impact', -2), X(37.112, 'stomp', -5), X(38.26, 'whoosh', -9), X(38.70, 'plummet', -15), X(39.64, 'ignite', -8), X(39.90, 'shine', -9), X(40.60, 'stomps', -8), X(41.30, 'rumble', -8), X(41.40, 'whoosh', -8),
  X(43.30, 'boom', -6), X(43.70, 'chant', -14),
  // the drop
  X(44.255, 'boom', -4), X(44.28, 'cheer', -7), X(44.30, 'fw3', -8), X(46.36, 'sparkle', -8), X(46.96, 'sparkle', -8), X(48.27, 'sparkle', -8), X(48.84, 'squeak', -9), X(49.42, 'sparkle', -8), X(49.94, 'sparkle', -8), X(50.26, 'whoosh', -8),
  X(51.874, 'fw3', -1), X(51.88, 'cheer', -2), X(52.06, 'fw1', -4), X(52.34, 'fw2', -5),
  // is that music?
  X(53.00, 'shine', -4), X(53.10, 'sparkle', -5), X(53.95, 'drip', -7), X(54.44, 'aww', -9),
  X(54.66, 'whoosh', -3), X(54.70, 'zap', -9), X(54.86, 'yell', -13), X(55.70, 'whoosh', -6), X(55.80, 'shine', -6), X(56.12, 'yay', -7),
  // he stands up
  X(56.80, 'powerdown', -4), X(57.96, 'gasp', -4), X(58.36, 'capoff', 0), X(58.80, 'plops', -3), X(59.14, 'creak_big', -4), X(59.40, 'impact', -8), X(59.70, 'boom', -4), X(59.66, 'stamp', -5),
  X(60.50, 'stomp', -8), X(61.24, 'whoosh', -7), X(62.70, 'boom', -8),
  X(63.40, 'whoosh', -7), X(63.46, 'pop', -4), X(64.30, 'pop', -13), X(64.54, 'pop', -13), X(64.78, 'pop', -13), X(65.02, 'pop', -12), X(65.34, 'pop', -9), X(65.47, 'pop', -9), X(65.60, 'pop', -9), X(65.90, 'pop', -7), X(65.96, 'whoosh', -8),
];
