
  return shots;
}

const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // music: one tune of five notes, down for the people who push up, up for the people who push down
  M(0, 'work'), M(3.79, 'stop'), M(4.65, 'slam'), M(5.12, 'stop'), M(5.52, 'horse'), M(7.68, 'turn'), M(9.26, 'dont'), M(11.45, 'itch'), M(13.58, 'pants'), M(15.70, 'pics'), M(17.60, 'sand'), M(18.75, 'stop'), M(20.45, 'mid'), M(22.70, 'tension'), M(25.78, 'stop'),
  M(27.95, 'above'), M(29.64, 'stop'), M(29.90, 'row'), M(32.90, 'her'), M(36.84, 'years'), M(40.12, 'count'), M(41.25, 'stop'), M(44.06, 'wed'), M(46.75, 'free'), M(49.646, 'party'), M(55.271, 'after'), M(57.50, 'saw'), M(59.05, 'hand'), M(61.00, 'please'), M(62.79, 'stop'),
  // somebody holds up the sky; Carl lets go for one second
  X(0.0, 'whoosh', -7), X(0.10, 'creak_big', -11), X(1.30, 'creak', -13), X(2.26, 'shine', -10), X(2.86, 'whoosh', -10), X(3.82, 'pop', -7), X(4.10, 'shutter', -3), X(4.14, 'plummet', -9), X(4.66, 'impact', -2), X(4.68, 'boom', -5), X(4.74, 'squeak', -6),
  // the giraffe becomes a horse
  X(5.14, 'chew', -9), X(5.32, 'whoosh', -4), X(5.50, 'boing_big', -3), X(5.51, 'bonk', -2), X(5.56, 'impact', -9), X(6.86, 'stamp', -6), X(7.30, 'whinny', -5),
  // my turn; don't let go
  X(7.70, 'whoosh', -9), X(8.48, 'stretch', -9), X(8.72, 'footsteps', -8), X(8.78, 'whoosh', -8), X(9.12, 'gulp', -4), X(9.38, 'punch', -12), X(10.18, 'punch', -12), X(10.66, 'punch', -10), X(11.10, 'gulp', -4),
  // the nose, the pants, the pictures
  X(11.55, 'flap', -9), X(12.10, 'flap', -11), X(12.62, 'pop', -9), X(12.84, 'squeak', -9), X(13.25, 'squeak', -10), X(15.05, 'plummet', -12), X(15.29, 'plops', -4), X(15.46, 'crickets', -5),
  X(15.74, 'chatter', -10), X(15.98, 'shutter', -9), X(16.24, 'shutter', -10), X(16.44, 'shutter', -9), X(16.62, 'laugh', -13), X(16.83, 'shutter', -7), X(16.98, 'shutter', -9), X(17.13, 'shutter', -7), X(17.29, 'shutter', -9), X(17.44, 'shutter', -7),
  // the sandwich
  X(18.06, 'whoosh', -4), X(18.73, 'splat', 0), X(18.75, 'impact', -11), X(19.10, 'slurp', -9), X(20.08, 'trombone', -4),
  // midnight, almost
  X(20.50, 'bell', -11), X(20.90, 'crickets', -11), X(21.98, 'coo', -8), X(22.28, 'creak', -8), X(23.27, 'creak_big', -7), X(24.05, 'creak_big', -6), X(24.77, 'creak_big', -5), X(24.80, 'rumble', -11), X(25.45, 'coo_low', -7),
  // knock, knock
  X(25.85, 'knock1', -1), X(26.04, 'knock1', -1), X(26.23, 'knock1', -1), X(27.30, 'coo', -13), X(27.88, 'knock1', 4), X(28.06, 'knock1', 4), X(28.24, 'knock1', 4), X(28.46, 'creak', -6),
  X(29.68, 'door', -3), X(29.72, 'pop', -7), X(29.80, 'gasp', -8), X(31.50, 'whoosh', -10), X(32.60, 'crickets', -9), X(33.88, 'zoom', -8), X(33.96, 'shine', -8), X(34.30, 'chatter', -14),
  // three hundred years, one two three
  X(36.84, 'whoosh', -9), X(38.56, 'creak_big', -8), X(39.44, 'creak_big', -8), X(40.36, 'beep', -11), X(40.68, 'beep', -11), X(40.84, 'beep_hi', -10), X(41.23, 'whoosh', -4), X(41.40, 'gasp', -9), X(41.98, 'wind', -8), X(42.21, 'whistle', -12), X(42.63, 'ding', 0), X(42.67, 'squeak', -5), X(43.62, 'crickets', 1),
  // the wedding, the holiday, the giraffe
  X(44.08, 'whoosh', -10), X(44.10, 'poof', -8), X(45.14, 'poof', -12), X(46.46, 'gasp', -10), X(46.86, 'birds', -10), X(47.50, 'slurp', -13), X(48.42, 'stretch', -7), X(48.87, 'boing_big', -3), X(48.90, 'pop', -4), X(49.02, 'cheer', -9), X(49.19, 'stamp', -9), X(49.40, 'rise', -9),
  // the party
  X(49.66, 'cheer', -11), X(50.58, 'boom', -9), X(50.62, 'fw1', -9), X(51.05, 'stomp', -9), X(51.29, 'stomp', -9), X(52.93, 'fw2', -9), X(52.96, 'cheer', -9), X(54.33, 'boom', -7), X(54.80, 'boom', -6), X(55.04, 'boom', -5),
  // the town shakes
  X(55.30, 'rumble', -9), X(56.32, 'powerdown', -5), X(56.36, 'panic', -11), X(56.50, 'creak_big', -7), X(57.12, 'bonk', -2), X(57.14, 'smash', -7), X(57.30, 'creak', -5), X(58.30, 'gasp', -8),
  // you
  X(59.05, 'whoosh', -8), X(59.40, 'zoom', -9), X(60.80, 'gasp', -10), X(62.79, 'whoosh', 0), X(62.84, 'scream', -4), X(63.06, 'panic', -5), X(63.40, 'boom', -2),
];
