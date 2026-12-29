// Music and sound effects of story_color3.js (in their own file: changing a sound does not touch the finished pictures)
const M = (at, music) => ({ at, music }), X = (at, sfx, db = 0) => ({ at, sfx, db });
export const cues = [
  // the last colour
  M(0, 'sip'), X(0.0, 'slurp', -6), X(0.9, 'slurp', -9), X(1.76, 'whoosh', -10), X(2.40, 'gulp', -5), X(2.90, 'pop', -4), X(3.02, 'powerdown', -7),
  // one thousand
  M(3.58, 'grow'), X(3.60, 'rumble', -9), X(3.75, 'stretch_big', -9), X(5.10, 'impact', -5), X(5.25, 'gasp', -8), X(5.50, 'roar_small', -9),
  // what happens if he wins, and the rule
  M(5.87, 'stones'), X(6.02, 'crackle', -12), X(6.42, 'stamp', -9), X(6.86, 'stamp', -8), X(7.24, 'stamp', -6),
  M(7.99, 'metro'), X(9.62, 'whoosh', -11), X(10.02, 'boing2', -9), X(10.42, 'smash', -7), X(10.50, 'buzzer', -7), X(10.58, 'crowdno', -99),
  // he cannot hear it
  M(11.25, 'deaf'), X(12.10, 'poof', -14), X(12.75, 'crickets', -14),
  // Grandma's foot
  M(13.23, 'foot'), X(13.30, 'whoosh', -13), X(14.78, 'stomp', -7), X(15.02, 'stomp', -7), X(15.41, 'stomp', -5), X(15.45, 'squeak', -10),
  M(15.94, 'ow'), X(16.00, 'stomp', -7), X(16.47, 'stomp', -7), X(16.92, 'stomp', -7),
  M(17.58, 'worked'), X(17.58, 'ding', -8), X(17.88, 'ding', -7), X(18.18, 'ding', -6), X(17.70, 'cheer', -11),
  // no helping
  M(18.47, 'peek'), X(18.47, 'rumble', -7), X(18.50, 'panic', -12), X(20.95, 'creak_big', -12),
  M(21.40, 'pick'), X(21.45, 'yelp', -99), X(21.50, 'whoosh', -8), X(22.05, 'squeak', -10), X(22.60, 'boing_big', -10), X(22.66, 'sparkle', -11),
  M(23.22, 'rude'), X(24.02, 'creak', -13),
  M(24.28, 'alone'), X(24.40, 'wind', -15), X(26.30, 'crickets', -15),
  // he IS the beat
  M(27.11, 'step'), X(27.15, 'creak_big', -9), X(27.70, 'whoosh', -7),
  M(28.50, 'jump'), X(28.50, 'boom', -2), X(28.53, 'stomp', -2), X(28.62, 'yell', -12), X(29.45, 'stomps', -8), X(29.95, 'rumble', -12),
  M(30.60, 'realize'), X(30.60, 'boom', -3), X(30.62, 'stomp', -2), X(32.05, 'whoosh', -10),
  M(32.51, 'king'), X(32.51, 'boom_soft', -5), X(32.55, 'cheer', -11), X(33.60, 'ding', -12), X(35.35, 'ding', -12), X(36.10, 'ding', -12),
  X(36.57, 'flipcount', -11), X(37.90, 'ding', -10), X(38.20, 'glitch', -99), X(38.25, 'lowbatt', -11), X(39.67, 'ding', -9), X(40.22, 'whoosh', -10), X(41.42, 'cheer', -13), X(42.20, 'whoosh', -10),
  // the knot
  M(42.96, 'knot'), X(42.94, 'rewind', -8), X(43.00, 'stretch_big', -5), X(43.45, 'creak_big', -7), X(43.80, 'squeak', -7),
  M(44.11, 'fly'), X(44.09, 'pop', 1), X(44.11, 'boom_soft', -4), X(44.75, 'whoosh', -9), X(45.05, 'whoosh', -8), X(45.45, 'whoosh', -8), X(45.76, 'jet', -10),
  // home
  M(46.29, 'home'), X(46.27, 'boom', -3), X(46.32, 'poof', -6), X(46.40, 'fw2', -8), X(46.85, 'sparkle', -9), X(47.15, 'fw3', -9), X(47.50, 'whistle', -13), X(47.80, 'cheer', -9), X(48.45, 'fump2', -8),
  M(48.82, 'shoe'), X(48.84, 'splat', -11), X(49.62, 'pop', -6),
  M(50.04, 'beige'), X(50.10, 'cricketsoft', -99), X(50.72, 'crickets', -13), X(52.55, 'drip', -9), X(53.05, 'drip', -9),
  M(53.38, 'cookie'), X(53.45, 'footsteps', -14), X(54.40, 'sparkle', -11), X(55.30, 'ding', -9), X(56.05, 'aww', -6), X(56.75, 'cheer', -9),
  // thank you
  M(57.18, 'thanks'), X(57.90, 'plops', -9), X(58.58, 'sparkle', -10), X(59.23, 'pop', -5), X(60.41, 'pop', -4), X(61.59, 'boom_soft', -4), X(61.62, 'cheer', -8), X(61.90, 'stretch', -10),
  M(62.94, 'more'), X(62.95, 'powerdown', -10), X(63.60, 'whoosh', -13), X(64.10, 'slurp', -5), X(64.45, 'panic', -11),
].filter((c) => c.music || c.db > -90);
