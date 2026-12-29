// Social dances for the block characters. Every dance is a function of the beat number (b), so it always lands on the music.
// Each returns a pose for Human.apply(); feet are planted by rig.js. `v` = small personal variation (0..1) for crowds.
const fl = Math.floor, mod = (a, n) => ((a % n) + n) % n, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), lerp = (a, b, k) => a + (b - a) * k;
const ss = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out = (x) => 1 - Math.pow(1 - clamp(x), 3), PI = Math.PI, S = Math.sin, C = Math.cos;
// value arr[k] is reached exactly on step k (steps per beat = div); `sh` = part of the step used for moving
export const seq = (b, div, arr, sh = 0.6) => { const x = b * div, k = fl(x), f = x - k, n = arr.length, q = f < 1 - sh ? 0 : ss((f - 1 + sh) / sh), a = arr[mod(k, n)], c = arr[mod(k + 1, n)]; return Array.isArray(a) ? a.map((u, i) => lerp(u, c[i], q)) : lerp(a, c, q); };
const hit = (b, d = 5) => Math.exp(-mod(b, 1) * d);                 // 1 on the beat, fading
const FEET = (w = 0.58, y = 8) => [[-w, 0, 0, -y, 0], [w, 0, 0, y, 0]];
const mixN = (a, b, k) => a.map((q, i) => lerp(q, b[i], k));

export const D = {
  // arms swing across the front and the back, hips the other way
  floss: (b) => {
    const w = seq(b, 2, [1, -1], 0.86), h = Math.abs(w);
    return { armLz: 47 * w - 3, armRz: 47 * w + 3, armLx: seq(b, 2, [-30, -2, 28, -2], 0.9), armRx: seq(b, 2, [-2, -30, -2, 28], 0.9), bodyX: -0.36 * w, roll: -7 * w, turn: 7 * w, headZ: 6 * w, headY: -6 * w, bob: -0.20 + 0.07 * (1 - h), feet: FEET(0.62, 6), elL: 6, elR: 6 };
  },
  robot: (b) => {
    const K = [ // armLz, elL, tL, armLx,  armRz, elR, tR, armRx, turn, headY, bob, headZ
      [-88, 90, -90, 0, 88, 90, -90, 0, 0, 28, -0.10, 0], [-88, 90, 90, 0, 88, 90, 90, 0, 0, -28, -0.22, 0], [-88, 90, -90, 0, 88, 90, 90, 0, 18, 0, -0.10, 14], [-6, 90, 0, 0, 6, 90, 0, 0, -20, 24, -0.26, 0],
      [-6, 88, 0, -40, 6, 88, 0, 38, 22, -24, -0.10, 0], [-6, 88, 0, 38, 6, 88, 0, -40, -22, 24, -0.22, 0], [-88, 2, 0, 0, 88, 2, 0, 0, 0, 0, -0.08, -16], [-88, 90, 0, 0, 88, 90, 0, 0, 0, 34, -0.30, 16]];
    const p = seq(b, 2, K, 0.34), j = S(mod(b * 2, 1) * 40) * Math.exp(-mod(b * 2, 1) * 7) * 3.2;
    return { armLz: p[0] + j, elL: p[1] + j, elLt: p[2], armLx: p[3], armRz: p[4] - j, elR: p[5] + j, elRt: p[6], armRx: p[7], turn: p[8] + j * 0.6, headY: p[9] - j, bob: p[10], headZ: p[11], feet: FEET(0.66, 10) };
  },
  // heel taps while hopping, arms swing together, then "goggles"
  griddy: (b) => {
    const m = mod(b, 8), k = fl(b), side = k % 2 === 0, e = mod(b * 2, 1), hop = 0.20 * S(e * PI), g = m >= 6 ? ss((m - 6) / 0.35) * (1 - ss((m - 7.7) / 0.3)) : 0;
    const tap = S(clamp(e / 0.55) * PI) * 0.34, L = side ? [-0.42, hop, -0.15, -4, 8] : [-0.5, 0.05 + tap, 0.95 - 0.25 * tap, -8, -34], R = side ? [0.5, 0.05 + tap, 0.95 - 0.25 * tap, 8, -34] : [0.42, hop, -0.15, 4, 8];
    const sw = seq(b, 2, [-62, 34], 0.8), o = { lean: -7 - 6 * g, turn: side ? 9 : -9, roll: side ? 3 : -3, headZ: side ? -5 : 5, bob: -0.24 + hop, armLx: sw, armRx: sw, elL: 46, elR: 46, armLz: -10, armRz: 10, feet: [L, R] };
    if (g > 0.02) { const a = [-1.75, 0.55, 0.45, -1, -0.4, -0.3], z = 0.05 * S(b * PI * 4); o.hands = [mixN(a, [-0.80, 2.42 + z, 0.92, -1, 0.1, 0.1], g), mixN([1.75, 0.55, 0.45, 1, -0.4, -0.3], [0.80, 2.42 + z, 0.92, 1, 0.1, 0.1], g)]; o.lean = -16 * g; o.headX = 6 * g; }
    return o;
  },
  // on the belly; the wave runs from the chest to the feet (turn the root to choose the direction)
  worm: (b) => {
    const w = b * 2 * PI, a = S(w), up = 0.5 + 0.5 * S(w + 0.5);
    return { lean: 90 - 26 * a, bob: -1.50 + 0.46 * (0.5 + 0.5 * S(w - 0.9)) + 0.10, headX: -34 - 20 * S(w + 0.7), armLx: -112 + 34 * S(w + 0.4), armRx: -112 + 34 * S(w + 0.4), armLz: -16, armRz: 16, elL: 30 + 34 * (1 - up), elR: 30 + 34 * (1 - up), legLx: 24 * S(w - 1.5) + 4, legRx: 24 * S(w - 1.5) + 4, knL: 26 + 26 * S(w - 2.4), knR: 26 + 26 * S(w - 2.4), legLz: -3, legRz: 3 };
  },
  // the knee comes up, the other foot slides back
  run: (b) => {
    const foot = (o, x) => { const p = mod(b + o, 2); if (p < 0.5) { const q = p / 0.5; return [x, 0.98 * S(PI * Math.min(1, q * 1.02)), lerp(-0.72, 0.66, ss(q)), 0, lerp(38, -8, q)]; } const q = (p - 0.5) / 1.5; return [x, 0, lerp(0.66, -0.72, q), 0, 40 * ss((q - 0.72) / 0.28)]; };
    const a = S(b * PI + 0.5);
    return { bob: -0.20 + 0.12 * Math.abs(S(b * PI)), lean: 7, armLx: -28 - 46 * a, armRx: -28 + 46 * a, elL: 84, elR: 84, armLz: -8, armRz: 8, turn: 8 * a, headY: -5 * a, feet: [foot(0, -0.48), foot(1, 0.48)] };
  },
  // deep squat with kicks, arms folded
  squat: (b) => {
    const k = fl(b), e = mod(b, 1), kick = S(clamp((e - 0.04) / 0.80) * PI), hop = 0.26 * S(clamp((e + 0.12) % 1) * PI), L = k % 2 === 0;
    const free = (x) => [x * 1.05, lerp(0.02, 0.74, kick), lerp(0.10, 1.62, kick), 0, lerp(10, -46, kick)], st = (x) => [x * 0.72, hop * 0.35, -0.10, x * 14, 22];
    return { bob: -0.98 + hop, lean: -8, turn: L ? 7 : -7, headZ: L ? -5 : 5, feet: L ? [free(-0.55), st(0.55)] : [st(-0.55), free(0.55)], hands: [[-0.30, 1.22, 0.86, -1, -0.15, 0.1], [0.30, 1.48, 0.92, 1, -0.1, 0.1]] };
  },
  twist: (b, v = 0) => {
    const w = S(b * PI * 2), dn = 0.30 + 0.24 * S(b * PI / 4 - 0.8 + v);
    return { bob: -dn, turn: 27 * w, lean: -4, headY: -25 * w, armLx: -46 + 30 * w, armRx: -46 - 30 * w, elL: 92, elR: 92, armLz: -20, armRz: 20, roll: 4 * C(b * PI), feet: [[-0.62, 0, 0.06 * w, -40 * w - 6, 16], [0.62, 0, -0.06 * w, -40 * w + 6, 16]] };
  },
  disco: (b) => {
    const u = seq(b, 1, [1, 0], 0.55), h = seq(b, 1, [1, -1], 0.7);
    return { armRz: lerp(-38, 148, u), armRx: lerp(-46, -14, u), elR: lerp(16, 0, u), hands: [[-1.42, 0.42, 0.42, -1, 0.2, -0.4], null], bodyX: 0.28 * h, roll: 8 * h, turn: lerp(16, -14, u), headY: lerp(-22, 24, u), headX: lerp(12, -14, u), bob: -0.22 + 0.12 * hit(b * 1, 4), feet: [[-0.80, 0, 0.1, -16, u * 26], [0.80, 0, 0, 14, (1 - u) * 20]] };
  },
  // a wave from one hand to the other
  wave: (b) => {
    const p = (o) => { const x = mod(b / 2 - o, 1); return x < 0.42 ? S(x / 0.42 * PI) : 0; }, a = p(0), c = p(0.10), d = p(0.20), e = p(0.34), f = p(0.44);
    return { armLz: -84 - 34 * c, elL: 52 * a, elLt: 90, armRz: 84 + 34 * e, elR: 52 * f, elRt: -90, bodyX: lerp(-0.12, 0.12, clamp(d + e)), roll: -7 * c + 7 * e, headZ: 10 * d * -1 + 5, bob: -0.14 - 0.16 * d, feet: FEET(0.70, 12) };
  },
  headspin: (b) => ({ lean: 180, bob: 1.22 + 0.05 * S(b * PI * 4), turn: b * 300, headX: 0, armLx: -164, armRx: -164, armLz: -30, armRz: 30, elL: 30, elR: 30, legLz: -46 - 10 * S(b * PI * 2), legRz: 46 + 10 * S(b * PI * 2), knL: 34 + 30 * S(b * PI * 2), knR: 34 - 30 * S(b * PI * 2) }),
  // the town's own dance: three punches on three eighth notes, a stomp, arms up. b = 0 is the first "Huss!"
  huss: (b) => {
    const m = mod(b, 4), T0 = [0, 0.5, 1.0], ext = [0, 0]; let tw = 0, sq = 0;
    T0.forEach((q, i) => { const a = m - q; if (a > -0.16 && a < 0.62) { const e = a < 0 ? ss((a + 0.16) / 0.16) : a < 0.26 ? 1 : 1 - ss((a - 0.26) / 0.30), s = i % 2; if (e > ext[s]) { ext[s] = e; } tw += (s ? 1 : -1) * e; if (a > -0.02) sq = Math.max(sq, Math.exp(-Math.max(0, a) * 8)); } });
    const st = m > 1.55 && m < 2.0 ? S((m - 1.55) / 0.45 * PI * 0.5) : m >= 2 && m < 2.12 ? 1 - (m - 2) / 0.12 : 0, sl = m >= 2.02 ? Math.exp(-(m - 2.02) * 5) : 0, up = ss((m - 2.42) / 0.30) * (1 - ss((m - 3.62) / 0.34)), jump = 0.75 * S(clamp((m - 2.5) / 0.9) * PI);
    const arm = (e, s) => ({ x: lerp(lerp(34, -90, e), -174, up), z: lerp(lerp(s * 12, -s * 6, e), s * 26, up), el: lerp(lerp(112, 0, e), 4, up) }), L = arm(ext[0], -1), R = arm(ext[1], 1);
    return { armLx: L.x, armLz: L.z, elL: L.el, armRx: R.x, armRz: R.z, elR: R.el, turn: clamp(tw, -1, 1) * -24 * (1 - up), lean: lerp(5, -4, up), headY: clamp(tw, -1, 1) * 22 * (1 - up), headX: -8 * up, bob: lerp(-0.46, -0.16, up) - 0.10 * sq - 0.16 * sl + jump + 0.10 * st, feet: [[-0.98, jump * 0.92, 0.10, -20, up * 18], [lerp(0.98, 0.72, st), jump * 0.92 + 1.0 * st, 0.10 + 0.35 * st, 20, up * 18 - 10 * st]] };
  },
  // hop on one leg, the free leg kicks forward and back, arms follow
  hop: (b) => {
    const k = fl(b / 4) % 2, e = mod(b, 1), h = 0.24 * S(e * PI), w = seq(b, 1, [1, -1], 0.8), fr = [0.30, 0.45 + 0.34 * Math.abs(w) + h, lerp(-0.95, 1.10, (w + 1) / 2), 0, lerp(40, -24, (w + 1) / 2)], st = [0.12, h * 0.8, 0, 0, 14 * h * 4];
    const x = (f, s) => [f[0] * s + s * 0.18, f[1], f[2], f[3] + s * 6, f[4]];
    return { bob: -0.20 + h, lean: -9 * w, armLx: -80 * (k ? -w : w) - 30, armRx: -80 * (k ? w : -w) - 30, elL: 34, elR: 34, armLz: -14, armRz: 14, turn: 10 * w, headX: 6 * w, feet: k ? [x(st, -1), x(fr, 1)] : [x(fr, -1), x(st, 1)] };
  },
  // both arms up, hips draw circles: the easy crowd dance
  wiggle: (b, v = 0) => { const w = (b + v * 0.2) * PI; return { armLx: -168 + 14 * S(w * 2), armRx: -168 - 14 * S(w * 2), armLz: -20 + 16 * S(w), armRz: 20 + 16 * S(w), elL: 16 + 16 * S(w * 2), elR: 16 - 16 * S(w * 2), bodyX: 0.24 * S(w), bodyZ: 0.12 * C(w), roll: 7 * S(w), headZ: -8 * S(w), bob: -0.22 - 0.10 * C(w * 2), feet: FEET(0.60 + 0.12 * v, 10) }; },
  // two claps a beat, side steps
  clap: (b, v = 0) => { const c = Math.abs(S(b * PI)), w = seq(b, 1, [1, -1], 0.7), x = 0.12 + 0.62 * (1 - Math.pow(1 - c, 2)); return { hands: [[-x, 1.52 + 0.1 * v, 1.05, -1, -0.5, 0], [x, 1.52 + 0.1 * v, 1.05, 1, -0.5, 0]], bodyX: 0.26 * w, roll: -4 * w, headZ: 6 * w, bob: -0.18 - 0.10 * hit(b, 5), feet: [[-0.62 + 0.10 * w, 0, 0, -8, w > 0 ? 22 * w : 0], [0.62 + 0.10 * w, 0, 0, 8, w < 0 ? -22 * w : 0]] }; },
  // backwards glide
  glide: (b) => { const f = (o, x) => { const p = mod(b + o, 2); return p < 1 ? [x, 0, lerp(0.42, -0.50, ss(p)), 0, 0] : [x, 0, lerp(-0.50, 0.42, ss(p - 1)), 0, 44 * S((p - 1) * PI)]; }, w = S(b * PI); return { lean: -7, bob: -0.16, armLx: 16 * w, armRx: -16 * w, elL: 20, elR: 20, armLz: -8, armRz: 8, headX: 10, turn: 6 * w, feet: [f(0, -0.46), f(1, 0.46)] }; },
  // kick line: hop on the beat, the knee lifts first, then the straight kick; legs alternate. `line` = arms rest on the neighbours' shoulders
  cancan: (b, line = 1, high = 1) => {
    const k = fl(b), e = mod(b, 1), L = mod(k, 2) === 0, hop = 0.20 * S(clamp(e * 1.05) * PI), knee = S(clamp(e / 0.42) * PI), kick = S(clamp((e - 0.26) / 0.70) * PI) * high;
    const fr = [lerp(0.34, 0.40, kick), lerp(lerp(0.02, 1.02, knee), 2.15, kick) , lerp(lerp(0.02, 0.62, knee), 1.86, kick), 0, lerp(22 * knee, -62, kick)], st = [0.34, hop * 0.9, -0.06 - 0.14 * kick, 0, 22 * hop * 4], x = (f, s) => [f[0] * s, f[1], f[2], f[3] + s * 5, f[4]];
    const o = { bob: -0.14 + hop, lean: -11 * kick, headX: 8 * kick, headZ: L ? 7 : -7, turn: L ? 4 : -4, feet: L ? [x(fr, -1), x(st, 1)] : [x(st, -1), x(fr, 1)] };
    return Object.assign(o, line ? { armLz: -74, armRz: 74, armLx: 30, armRx: 30, elL: 4, elR: 4 } : { hands: [[-1.18, 0.30, 0.42, -1, 0.3, -0.5], [1.18, 0.30, 0.42, 1, 0.3, -0.5]] }); },
  // riding an invisible horse: ti-ti-ta, reins in front, one arm swings a lasso on every second bar
  gallop: (b) => {
    const e = mod(b, 1), j = e < 0.25 ? S(e / 0.25 * PI) * 0.5 : e < 0.5 ? S((e - 0.25) / 0.25 * PI) * 0.5 : S((e - 0.5) / 0.5 * PI), h = 0.40 * j, la = mod(b, 8) >= 4, w = b * PI * 4, r = 0.10 * S(b * PI * 4);
    return { bob: -0.62 + h, lean: 11 - 7 * j, headX: -8 + 6 * j, turn: 5 * S(b * PI), hands: [[-0.34, 1.02 + r, 1.02, -1, -0.4, 0.1], la ? null : [0.34, 1.02 - r, 1.02, 1, -0.4, 0.1]], armRx: la ? -172 + 16 * S(w) : 0, armRz: la ? 16 + 16 * C(w) : 0, elR: la ? 26 : 0, feet: [[-0.98, h * 0.75, 0.24 - 0.34 * j, -24, 18 * j], [0.98, h * 0.75, 0.24 - 0.34 * j, 24, 18 * j]] }; },
  dab: () => ({ hands: [[-0.10, 2.20, 0.92, -0.6, 0.4, 0.3], null], armRz: 128, armRx: -12, elR: 0, turn: -16, roll: -8, headX: 26, headY: -30, headZ: 10, bob: -0.26, feet: [[-0.86, 0, 0.1, -20, 0], [0.80, 0, 0, 12, 0]] }),
  // stomp-stomp on the beat, heavy
  stomp: (b) => { const e = mod(b, 1), k = fl(b) % 2, up = e > 0.45 ? S((e - 0.45) / 0.55 * PI * 0.5) : 0, d = Math.exp(-e * 6), f = [[-0.66, k ? 0.72 * up : 0, 0.1 + (k ? 0.25 * up : 0), -8, 0], [0.66, k ? 0 : 0.72 * up, 0.1 + (k ? 0 : 0.25 * up), 8, 0]]; return { bob: -0.16 - 0.20 * d + 0.06 * up, armLx: 6 - 20 * up, armRx: 6 - 20 * up, elL: 20 + 30 * up, elR: 20 + 30 * up, armLz: -10, armRz: 10, lean: 6 * d, headX: 8 * d, roll: (k ? 1 : -1) * 4 * up, feet: f }; },
};
export const NAMES = Object.keys(D);
