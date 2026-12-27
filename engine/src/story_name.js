// "In this town, every time someone says your name, you grow one inch." (Tallbury)
// Max grows when his mom calls him, the 50-ft Mayor Bob grows every time somebody complains, and Steve the dog is
// enormous because his owner never stops yelling his name. Huss is 3 ft 1 in: everyone uses nicknames ("Buddy",
// "Sweetie", "Shorty") and nicknames don't count. He starts his own chant at lunch; his own name doesn't count
// either, until one kid joins in, then the school, then the whole town. He passes his teacher, the Mayor and Steve,
// then the clouds, and nobody knows how to stop a chant. Ending: "Don't say my name in the comments."
import { mesh, rbox, box, sphere, cyl, cone, mat, basic, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { tallWorld, TB } from './world_name.js';
import { dog } from './world_moon.js';
import { car } from './world_whisper.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62', scale: 0.56 };
const MAX = { name: 'max', skin: '#e8b48c', shirt: '#4fd1c5', style: 'plain', pants: '#3a4a6b', hair: 'spiky', hairColor: '#7a4a2a', shoes: '#ffffff', scale: 0.8 };
const MOMX = { name: 'momx', skin: '#e8b48c', shirt: '#4f7bd8', style: 'cardigan', pants: '#3a4a6b', hair: 'long', hairColor: '#5a3a22', shoes: '#ffffff', scale: 1.0 };
const MOMH = { name: 'momh', skin: '#f2c7a5', shirt: '#7d5ce0', style: 'apron', pants: '#2c3e50', hair: 'bun', hairColor: '#2b1a12', shoes: '#1d1d1d', scale: 1.0 };
const MAYOR = { name: 'bob', skin: '#f5d0b5', shirt: '#2c3e66', style: 'suit', tie: '#e2394c', pants: '#2c3e66', hair: 'short', hairColor: '#8a6a4a', face: { mustache: true }, shoes: '#1d1d1d', scale: 9 };
const GRUMP = { name: 'grump', skin: '#e8b48c', shirt: '#7ee081', style: 'stripes', stripe: '#ffffff', pants: '#5b3a29', hat: 'cap', capColor: '#3b7dd8', hair: 'short', hairColor: '#3b2a1e', face: { mustache: true }, shoes: '#1d1d1d', scale: 1.02 };
const LADY = { name: 'lady', skin: '#c98d62', shirt: '#ff6b9a', style: 'hoodie', pants: '#2c3e50', hair: 'curly', hairColor: '#2b1a12', shoes: '#ffffff', scale: 0.98 };
const TEACH = { name: 'teach', skin: '#f2c7a5', shirt: '#8a5a3c', style: 'cardigan', pants: '#3a4a6b', hair: 'short', hairColor: '#3b2a1e', face: { glasses: true, mustache: true }, shoes: '#1d1d1d', scale: 1.05 };
const GRAN = { name: 'gran', skin: '#f5d0b5', shirt: '#b9a7f0', style: 'cardigan', pants: '#6b5a7a', hair: 'bun', hairColor: '#e8e8e8', face: { glasses: true }, shoes: '#ffffff', scale: 0.9 };
const BULLY = { name: 'bully', skin: '#f2c7a5', shirt: '#1d1d24', style: 'plain', text: 'TALL', textColor: '#ffd54a', pants: '#3a4a6b', hair: 'spiky', hairColor: '#e2b04a', shoes: '#ff3b5c', scale: 1.0 };
const GIRL = { name: 'girl', skin: '#9c6a45', shirt: '#ffd54a', style: 'plain', pants: '#ff5fa2', hair: 'bun', hairColor: '#1d1d1d', shoes: '#ffffff', scale: 0.66 };
const PILOT = { name: 'pilot', skin: '#e8b48c', shirt: '#ffffff', style: 'plain', pants: '#1d1d24', hat: 'cap', capColor: '#1f3a6b', hair: 'short', hairColor: '#1d1d1d', shoes: '#1d1d1d', scale: 1 };
const SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'], SH = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const FOLK = (i, o = {}) => Object.assign({ name: 'folk' + i, skin: SK[i % 6], shirt: SH[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'cardigan'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.96, 1.04, 1.0, 1.1, 0.94][i % 5] }, o);
const KID = (i, o = {}) => FOLK(i + 40, Object.assign({ scale: [0.78, 0.84, 0.8, 0.88, 0.82][i % 5] }, o));

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { A: '#ff8fb8', G: '#7fd8ff', L: '#ff8fb8', T: '#7fd8ff', B: '#FFB020', K: '#7CFF6B' }, y: 0.63, size: 92, max: 3, maxChars: 16 };
const CY = '#5ff3ff', GOLD = '#ffd54a', RED = '#ff4d5e', GREEN = '#7CFF6B', GREY = '#c9ced8';
const ft = (s) => 5.5 * s;   // Huss is 0.56 -> 3 ft 1 in
const ftTxt = (s) => { const f = ft(s); if (f >= 5280 * 0.9) return (f / 5280).toFixed(0) + ' MILES'; if (f >= 12) return Math.round(f) + ' FT'; const i = Math.round(f * 12); return Math.floor(i / 12) + ' FT ' + (i % 12) + ' IN'; };

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = tallWorld(E);
  E.scene.updateMatrixWorld(true);
  const CL = TB.CLASS, CF = TB.CAFE;

  // ---------------- world state (every shot sets all of it: render workers start mid-film) ----------------
  const env = (name, x, y, z) => { E.setEnv(name); C.sky.visible = name === 'tall-sky'; C.plane.visible = false; E.focus(x, y, z); };
  const day = (x = 0, z = 0, y = 0) => env('tall', x, y, z);
  const dusk = (x = 0, z = 0, y = 0) => env('tall-dusk', x, y, z);
  const inside = (P) => env('tall-in', P.x, P.y, P.z);

  // ---------------- camera keyframes: target, yaw (deg, 0 = camera on the +z side), pitch (deg), distance ----------------
  const K = (tx, ty, tz, yaw, pitch, dist, fov = 46) => { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    return { pos: [tx + Math.sin(y) * Math.cos(p) * dist, ty + Math.sin(p) * dist, tz + Math.cos(y) * Math.cos(p) * dist], look: [tx, ty, tz], fov }; };
  const mv = (a, b, k, e = easeInOut, o = {}) => E.camMove(a, b, clamp(k), e, o);

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; h.base = o.scale ?? 1; return h; };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const sys = (t, t0, title, lines, o = {}) => { if (t < t0) return; const ls = lines.filter((l) => t >= l[0]).map((l) => ({ text: l[1], color: l[2] || '#ffffff', glow: !!l[3], scale: 0.85 + 0.15 * pop(t, l[0], 0.16), a: clamp((t - l[0]) / 0.08) }));
    E.overlay.cards.push(Object.assign({ title, lines: ls, x: 0.5, y: 0.19, size: 64, accent: CY, scale: pop(t, t0, 0.24) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const arrow = (t, t0, a, b, o = {}) => { if (t < t0) return; const [x1, y1] = Array.isArray(a) ? a : scr(a), [x2, y2] = Array.isArray(b) ? b : scr(b); const k = clamp((t - t0) / 0.3);
    E.overlay.arrows.push({ x1, y1, x2, y2, k: easeOut(k), color: o.color || GOLD, bend: o.bend ?? 0.18 }); if (k > 0.6 && o.text) lbl(o.text, o.tx ?? (x1 + x2) / 2, o.ty ?? (Math.min(y1, y2) - 0.05), { size: o.size || 84, color: o.color || GOLD, scale: pop(t, t0 + 0.2) }); };
  // aim a camera at cp so that world points pa (lower) and pb (upper) land at screen heights ya and yb (0 = top)
  const fitCam = (cp, pa, pb, ya, yb, o = {}) => { const el = (p) => Math.atan2(p.y - cp[1], Math.hypot(p.x - cp[0], p.z - cp[2]));
    const a1 = el(pa), a2 = el(pb); let lo = a1, hi = a2, m = a1, th = 1;
    for (let i = 0; i < 40; i++) { m = (lo + hi) / 2; th = Math.tan(m - a1) / (2 * (ya - 0.5)); const yy = 0.5 - 0.5 * Math.tan(a2 - m) / th; if (yy < yb) lo = m; else hi = m; }
    const mx = (pa.x + pb.x) / 2 - cp[0], mz = (pa.z + pb.z) / 2 - cp[2], hl = Math.hypot(mx, mz) || 1;
    E.cam(cp, [cp[0] + mx / hl * 20, cp[1] + Math.tan(m) * 20, cp[2] + mz / hl * 20], Object.assign({ fov: Math.min(100, 2 * Math.atan(th) * 180 / Math.PI) }, o)); };
  const once = (s, key, fn) => { s.f = s.f || {}; if (!s.f[key]) { s.f[key] = true; fn(); } };
  const confetti = (t0, p, n = 24, spread = 6, sz = 0.32) => { const cols = ['#ff4d5e', '#ffd54a', '#4fd1c5', '#ffffff', '#a66bff', '#7CFF6B']; for (let i = 0; i < n; i++) { const a = i * 2.39;
    E.breath(t0 + (i % 5) * 0.02, V(p.x + Math.cos(a) * 0.5, p.y, p.z + Math.sin(a) * 0.5), V(Math.cos(a) * 0.8, 1.4 + (i % 4) * 0.25, Math.sin(a) * 0.5), { size: sz, life: 1.6, spread, rise: -2.0, color: cols[i % 6], opacity: 1, glow: 0.3, n: 1 }); } };
  // '+1 INCH' floating up from a world point
  const inch = (t, t0, p, o = {}) => { if (t < t0 || t > t0 + 1.0) return; const u = (t - t0) / 1.0; const [x, y] = scr(p);
    lbl(o.text || '+1 INCH', clamp(x + (o.dx || 0), 0.14, 0.86), clamp(y - 0.03 - u * 0.07, 0.06, 0.52), { size: o.size || 66, color: o.color || GREEN, alpha: 1 - clamp((u - 0.65) / 0.35), scale: pop(t, t0, 0.18) }); };
  // a speech bubble (silent shout) near a world point
  const bubble = (t, t0, t1, text, p, o = {}) => { if (t < t0 || t > t1) return; const [x, y] = scr(p);
    lbl(text, clamp(x + (o.dx || 0), 0.16, 0.84), clamp(y + (o.dy ?? -0.06), 0.06, 0.52), { size: o.size || 74, color: '#1d1d24', bg: '#ffffff', stroke: false, rot: o.rot ?? -4, scale: pop(t, t0, 0.18) }); };
  // a quick spring when someone grows an inch: returns the scale multiplier and a little hop
  const boing = (t, t0) => (t > t0 && t < t0 + 0.4) ? Math.sin((t - t0) / 0.4 * Math.PI) * Math.exp(-(t - t0) * 4) : 0;
  const setS = (h, s) => { h.root.scale.setScalar(s); };
  const pump = (t, ph = 0, hz = 2.5) => { const s = Math.max(0, Math.sin((t + ph) * Math.PI * 2 * hz)); return { armRx: -125 - s * 45, armRz: 14, armLx: -20, armLz: -8, bob: s * 0.12, headX: -6 }; };
  const pumpBoth = (t, ph = 0, hz = 2.5) => { const s = Math.max(0, Math.sin((t + ph) * Math.PI * 2 * hz)); return { armRx: -160, armLx: -160, armRz: 10 + s * 14, armLz: -10 - s * 14, bob: s * 0.15 }; };
  const lookUp = (a = -30) => ({ headX: a });
  const walkTo = (h, x0, z0, x1, z1, t, t0, dur, ph = 0) => { const u = clamp((t - t0) / dur); h.root.position.x = lerp(x0, x1, u); h.root.position.z = lerp(z0, z1, u); h.root.rotation.y = faceTo(x0, z0, x1, z1); h.apply(u > 0 && u < 1 ? E.A.walk(t, ph) : E.A.idle(t, ph)); };
  const seatY = (s, seat = 1.62) => seat - 1.05 * s;
  const sitP = (t, ph = 0) => Object.assign(E.A.sit(), { armLx: -60, armRx: -60 + Math.sin((t + ph) * 3) * 6, armLz: 6, armRz: -6 });
  // the mayor (50 ft), Steve (a dog the size of a building, with the owner's car in his mouth)
  const mayor = (x = 0, z = -30, s = 9) => { const m = P(Object.assign({}, MAYOR, { scale: s }), x, z, x, z + 10); return m; };
  const steve = (s = 26, x = 0, z = -132, withCar = true, ry = 0) => { const d = dog('#c8894e', false); d.scale.setScalar(s); d.position.set(x, 0, z); d.rotation.y = ry; E.add(d);
    if (withCar) { const c = car('#3b7dd8'); c.scale.setScalar(0.045); c.position.set(0, -0.3, 0.6); c.rotation.set(0, 0, 0.12); d.userData.head.add(c); d.userData.car = c; }
    const tagM = mesh(sphere(0.16, 10, 8), mat('#ffd54a', { metalness: 0.6, roughness: 0.3 })); tagM.position.set(0, 1.18, 1.38); d.add(tagM); return d; };
  const wag = (d, t, k = 1) => { d.userData.tail.rotation.z = Math.sin(t * 9) * 0.5 * k; };
  const huss = (x, z, tx, tz, s = 0.56, y = 0) => { const h = P(Object.assign({}, HUSS, { scale: s }), x, z, tx, tz, y); return h; };
  const folks = (list) => list.map(([o, x, z, tx, tz, y]) => P(o, x, z, tx, tz, y || 0));
  const hp = (h, dy = 0) => E.headPos(h, dy);

  const shots = [];
  const add = (at, name, enter, update, extra = {}) => shots.push(Object.assign({ at, name, enter, update }, extra));

  // ===================================================================== 1. the rule (street)
  add('hook', 'hook', (E, s) => { day(2, 70); s.f = {};
    s.w = [[FOLK(1, { scale: 1.6 }), -7.3, 78, -1, 1.5], [KID(0), -7.0, 66, 1, 1.7], [FOLK(2, { scale: 1.05 }), 7.3, 62, 1, 1.4], [FOLK(3, { scale: 2.1 }), 7.2, 76, -1, 1.2],
      [KID(1, { scale: 0.86 }), -7.4, 60, 1, 1.9], [FOLK(4), 6.9, 70, -1, 1.5], [FOLK(5, { scale: 1.3 }), -6.8, 50, 1, 1.3], [KID(2), 7.4, 50, 1, 1.8]].map(([o, x, z, dir, sp]) => { const h = P(o, x, z, x, z + dir); h.d = [x, z, dir, sp]; return h; }); },
    (E, lt, t, s) => { mv(K(5.1, 3.4, 96.4, -22, 6, 26, 50), K(1, 8, 60, 6, 10, 40, 50), lt / 2.9, easeInOut);
      s.w.forEach((h, i) => { const [x, z, dir, sp] = h.d; h.root.position.z = z + dir * sp * t; h.apply(E.A.walk(t, i * 0.3)); }); });

  // ===================================================================== 2. Max (+1 inch, every time)
  add('max', 'max', (E, s) => { day(-6, 40); s.f = {};
    s.mom = P(MOMX, -8.75, 40.5, -3, 38, 0.3); s.k = P(MAX, -3.6, 38.2, -8.7, 40.5); s.ball = mesh(sphere(0.42, 14, 10), mat('#ff4d5e')); s.ball.position.set(-2.6, 0.42, 37.0); E.add(s.ball); },
    (E, lt, t, s) => { const kk = clamp(lt / 2.0); E.cam([lerp(-1.0, -0.8, kk), 3.6, lerp(58.0, 56.5, kk)], [-6.2, 2.7, 39.35], { fov: 50 });
      const b1 = W('max', 0), b2 = W('every', 2), b = boing(t, b1 + 0.08) + boing(t, b2 + 0.08);
      const grown = 0.8 * (1 + 0.012 * ((t > b1 ? 1 : 0) + (t > b2 ? 1 : 0)));
      setS(s.k, grown * (1 + 0.1 * b)); s.k.root.position.y = b * 0.5; s.k.apply(Object.assign(E.A.idle(t), b > 0.05 ? { armLz: -40, armRz: 40 } : {})); s.k.setExpr(t > b1 ? 'joy' : 'happy');
      s.mom.apply(t > S('max') - 0.1 && t < EN('max') + 0.2 ? { armRx: -30, armRz: 120, armLz: -4 } : t > b2 - 0.1 && t < b2 + 0.5 ? { armRx: -30, armRz: 120 } : E.A.idle(t)); E.talk(s.mom, 'max', t, 'happy');
      if (t > b2 - 0.1 && t < b2 + 0.5) s.mom.setExpr('talk1');
      bubble(t, b2 - 0.05, b2 + 0.6, 'MAX!', hp(s.mom, 1.4), { dx: -0.02 });
      inch(t, b1 + 0.08, hp(s.k, 0.9)); inch(t, b2 + 0.08, hp(s.k, 0.9)); });

  // ===================================================================== 3. Mayor Bob, 50 ft
  add('mayor', 'mayor', (E, s) => { day(0, -26); s.m = mayor(0, -30);
    s.f2 = folks([[FOLK(6), -2.5, -21, 0, -30], [FOLK(7), 2.6, -22, 0, -30], [KID(3), 0.4, -19.5, 0, -30], [FOLK(8), -4.4, -24, 0, -30]]); },
    (E, lt, t, s) => { const k = clamp(lt / 1.5); E.cam([0.5, 2.2, 0], [0, lerp(5, 40, easeInOut(k)), -30], { fov: 52 });
      s.m.apply(E.A.idle(t)); s.m.setExpr(lt > 0.9 ? 'unimpressed' : 'neutral'); s.f2.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), lookUp(-28))); });
      tag(t, S('mayor') + 0.5, 'MAYOR BOB', { y: 0.1, size: 100, color: GOLD }); tag(t, W('mayor', 5), '50 FT', { y: 0.2, size: 130, color: '#ffffff' }); });
  add('complain', 'complain', (E, s) => { day(0, -26); s.m = mayor(0, -30);
    s.f2 = folks([[FOLK(6), -2.5, -21, 0, -30], [FOLK(7), 2.6, -22, 0, -30], [KID(3), 0.4, -19.5, 0, -30], [FOLK(8), -4.4, -24, 0, -30], [FOLK(9), 4.2, -25, 0, -30], [FOLK(10), -1.2, -23, 0, -30]]); },
    (E, lt, t, s) => { mv(K(0, 22, -30, 0, 4, 78, 46), K(0, 22, -30, 4, 4, 72, 46), lt / 1.5);
      s.m.apply(Object.assign(E.A.idle(t), { headX: 14 })); s.m.setExpr('unimpressed');
      s.f2.forEach((h, i) => { h.apply(Object.assign(i % 2 ? E.A.point(t, i, 1) : { armRx: -150 + Math.sin(t * 9 + i) * 20, armLx: -150 - Math.sin(t * 9 + i) * 20, armLz: -15, armRz: 15 }, lookUp(-30))); h.setExpr('angry'); });
      [['BOB!', 0.24, 0.44], ['BOB!!', 0.76, 0.42], ['TAXES!', 0.3, 0.52], ['BOB!', 0.72, 0.51]].forEach(([w, x, y], i) => { const t0 = S('complain') + 0.2 + i * 0.28; if (t > t0) lbl(w, x, y, { size: 62, color: '#1d1d24', bg: '#ffffff', stroke: false, rot: i % 2 ? 6 : -6, scale: pop(t, t0, 0.18) }); }); });
  add('bob', 'bob', (E, s) => { day(0, -20); s.m = mayor(0, -30); s.g = P(GRUMP, -2.0, -11.5, 0, -30);
    s.hole = mesh(new T.CircleGeometry(1.3, 18), basic('#2a2a30')); s.hole.rotation.x = -Math.PI / 2; s.hole.position.set(0.8, 0.06, -10.5); E.add(s.hole); },
    (E, lt, t, s) => { const k = clamp(lt / 2.3); E.cam([lerp(-4.4, -4.0, k), 1.6, lerp(-1.6, -2.4, k)], [0, 20, -30], { fov: 62 });
      const b1 = W('bob', 0), b2 = W('bob', 4), b = boing(t, b1 + 0.05) + boing(t, b2 + 0.05);
      setS(s.m, 9 * (1 + 0.003 * ((t > b1 ? 1 : 0) + (t > b2 ? 1 : 0))) * (1 + 0.02 * b)); s.m.apply(Object.assign(E.A.idle(t), { headX: 26, armLz: -18, armRz: 18 })); s.m.setExpr(b > 0.05 ? 'shocked' : 'sad');
      s.g.apply(Object.assign(t > W('bob', 1) && t < W('bob', 4) ? E.A.point(t, 0, 1) : { armRx: -150 + Math.sin(t * 10) * 20, armRz: 12 }, lookUp(-38))); E.talk(s.g, 'bob', t, 'angry');
      inch(t, b1 + 0.05, hp(s.m, 6), { size: 70 }); inch(t, b2 + 0.05, hp(s.m, 6), { size: 70 }); });

  // ===================================================================== 4. Steve
  add('steve', 'steve', (E, s) => { day(0, -90); s.d = steve(); s.l = P(LADY, -2.0, -88, 0, -110); },
    (E, lt, t, s) => { const k = clamp(lt / 1.4); E.cam([1.5, 3.0, -40], [0, lerp(8, 30, easeInOut(k)), -105], { fov: 56 });
      wag(s.d, t); s.d.userData.head.rotation.set(Math.sin(t * 1.3) * 0.05, Math.sin(t * 0.9) * 0.08, 0); s.l.apply(Object.assign(E.A.idle(t), lookUp(-40))); s.l.setExpr('unimpressed');
      tag(t, W('steve', 5), 'STEVE', { y: 0.1, size: 120, color: GOLD }); });
  add('drop', 'drop', (E, s) => { day(0, -90); s.d = steve(); s.l = P(LADY, -2.0, -88, 0, -110); },
    (E, lt, t, s) => { const k = clamp(lt / 2.1); E.cam([lerp(-3.6, -3.2, k), 1.6, lerp(-60, -62, k)], [0, 27.3, -107], { fov: 68 });
      const b1 = W('drop', 0), b2 = W('drop', 4), b = boing(t, b1 + 0.05) + boing(t, b2 + 0.05);
      s.d.scale.setScalar(26 * (1 + 0.004 * ((t > b1 ? 1 : 0) + (t > b2 ? 1 : 0))) * (1 + 0.025 * b)); wag(s.d, t, 1.4);
      s.d.userData.head.rotation.set(Math.sin(t * 2.2) * 0.06, Math.sin(t * 1.4) * 0.12, Math.sin(t * 3) * 0.04);
      s.l.apply(Object.assign({ armRx: -150 + Math.sin(t * 9) * 25, armRz: 15, armLx: -100, armLz: -10 }, lookUp(-42))); E.talk(s.l, 'drop', t, 'angry');
      inch(t, b1 + 0.05, V(12, 60, -107), { size: 72 }); inch(t, b2 + 0.05, V(12, 60, -107), { size: 72 }); });

  // ===================================================================== 5. Huss, 3 ft 1 in
  const tiny = V(8.3, 0, TB.HUSS.z - 2.6);
  add('name', 'name', (E, s) => { day(8, 18); s.h = huss(tiny.x, tiny.z + 1.8, 2, 22); },
    (E, lt, t, s) => { mv(K(8.6, 1.9, 18.3, -64, 6, 7.4, 42), K(8.6, 1.8, 18.3, -66, 5, 6.6, 42), lt / 1.0);
      s.h.apply(E.A.wave(t)); s.h.setExpr('happy');
      arrow(t, S('name') + 0.25, [0.32, 0.19], hp(s.h, 0.45), { text: 'HUSS', size: 104, tx: 0.3, ty: 0.13 }); });
  add('never', 'never', (E, s) => { day(8, 18); s.h = huss(6.6, 18.4, -5, 18.6);
    s.w = [[FOLK(11), 8.4, 20.0, 1, 1.9], [FOLK(12, { scale: 1.25 }), 8.5, 16.6, -1, 1.8], [KID(4, { scale: 0.92 }), 8.3, 21.8, -1, 2.1]].map(([o, x, z, dir, sp]) => { const h = P(o, x, z, x, z + dir); h.d = [x, z, dir, sp]; return h; }); },
    (E, lt, t, s) => { const k = clamp(lt / 1.0); E.cam([lerp(-7.0, -6.4, k), 3.4, 18.6], [7.2, 3.1, 18.4], { fov: 46 });
      s.w.forEach((h, i) => { const [x, z, dir, sp] = h.d; h.root.position.z = z + dir * sp * lt; h.apply(E.A.walk(t, i * 0.4)); h.setExpr('neutral'); });
      s.h.apply(E.A.wave(t)); s.h.setExpr(lt > 0.5 ? 'sad' : 'happy'); bubble(t, S('never') + 0.05, S('never') + 0.6, 'HI!', hp(s.h, 0.9), { size: 64 }); });
  add('mom', 'mom', (E, s) => { day(8, 19); s.h = huss(7.0, 18.9, -2, 17.6); s.m = P(MOMH, 8.85, TB.HUSS.z, -2, 18.6, 0.3); },
    (E, lt, t, s) => { const k = clamp(lt / 1.1); E.cam([lerp(-1.5, -0.7, k), 3.0, lerp(17.4, 17.6, k)], [8.0, 2.9, 19.4], { fov: 46 });
      s.m.apply(lt > 0.25 && lt < 0.95 ? { armRx: -30, armRz: 120 } : E.A.idle(t)); s.m.setExpr(lt > 0.25 && lt < 0.95 ? 'talk1' : 'happy'); s.h.apply(E.A.idle(t)); s.h.setExpr('unimpressed');
      bubble(t, S('mom') + 0.25, 99, 'BUDDY! DINNER!', hp(s.m, 1.3), { size: 62 }); inch(t, S('mom') + 0.7, hp(s.h, 0.7), { text: '+0', color: GREY, size: 76 }); });
  add('short', 'short', (E, s) => { day(0, 26);
    s.k = [P(Object.assign({}, KID(5), { scale: 1.35, name: 'tallkid' }), -3.9, 24, -3.9, 40), P(KID(6, { scale: 1.05 }), -1.2, 24.2, -1.2, 40), P(KID(7, { scale: 0.9 }), 1.1, 24.1, 1.1, 40)];
    s.h = huss(3.0, 24.3, 3.0, 40); },
    (E, lt, t, s) => { mv(K(-0.9, 3.3, 24.2, 2, 6, 20, 50), K(-0.9, 3.1, 24.2, 0, 5, 18.6, 50), lt / 1.5);
      s.k.forEach((h, i) => { h.apply(E.A.idle(t, i * 0.5)); h.setExpr(i === 0 ? 'smirk' : 'neutral'); }); s.h.apply(E.A.idle(t)); s.h.setExpr('sad');
      stamp(t, W('short', 4), 'RANK: LAST', { x: 0.6, y: 0.22, size: 92 }); });
  add('feet', 'feet', (E, s) => { day(6, 11); s.h = huss(6.75, 11.85, 0, 12.4); },
    (E, lt, t, s) => { mv(K(6.4, 1.75, 11.3, -84, 3, 6.4, 40), K(6.4, 1.75, 11.3, -86, 3, 5.8, 40), lt / 1.1);
      s.h.apply(Object.assign(E.A.idle(t), { headX: 4 })); s.h.setExpr('sad');
      sys(t, S('feet'), 'HEIGHT', [[S('feet') + 0.05, '3 FT 1 IN', GOLD, true]], { y: 0.16, size: 92 }); stamp(t, W('feet', 3), 'SHORTEST', { y: 0.47, size: 90 }); });

  // ===================================================================== 6. nobody says it (classroom, grandma, the kids)
  const CLx = (x) => CL.x + x, CLz = (z) => CL.z + z;
  const classKids = (skipBack = true) => { const out = []; let i = 0;
    for (const z of [-3, 2.5, 8]) for (const x of [-6.5, 0, 6.5]) { i++; if (skipBack && z === 8 && x === 6.5) continue; const sc = [0.8, 0.86, 0.82, 0.9, 0.78][i % 5];
      out.push(P(KID(i + 10, { scale: sc }), CLx(x), CLz(z + 2.0), CLx(x), CLz(z - 5), seatY(sc, 1.66))); }
    return out; };
  add('teacher', 'teacher', (E, s) => { inside(CL); s.t = P(TEACH, CLx(-3.4), CLz(-9.0), CLx(3.2), CLz(1.2)); s.kids = classKids(); s.h = huss(CLx(6.5), CLz(9.35), CLx(-1), CLz(-9)); },
    (E, lt, t, s) => { const k = clamp(lt / 1.0); E.cam([CLx(3.2), 5.6, lerp(CLz(1.2), CLz(0.6), k)], [CLx(-3.4), 4.5, CLz(-9.0)], { fov: 44 });
      s.t.apply(E.A.point(t, 0, 1)); E.talk(s.t, 'teacher', t, 'angry');
      s.kids.forEach((h, i) => { h.apply(sitP(t, i)); h.setExpr(i % 3 ? 'neutral' : 'smirk'); }); });
  add('teacher@3', 'teacher2', (E, s) => { inside(CL); s.t = P(TEACH, CLx(-3.4), CLz(-9.0), CLx(6.5), CLz(9)); s.kids = classKids(); s.h = huss(CLx(8.85), CLz(8.8), CLx(11.6), CLz(-1)); },
    (E, lt, t, s) => { const k = clamp(lt / 1.2); E.cam([CLx(11.6), 5.2, CLz(-1)], [CLx(8.4), 2.2, CLz(8.8)], { fov: lerp(34, 30, easeInOut(k)) });
      s.t.apply(E.A.point(t, 0, 1)); E.talk(s.t, 'teacher', t, 'angry');
      s.kids.forEach((h, i) => { h.apply(Object.assign(sitP(t, i), { headY: (i % 2 ? 1 : -1) * 30 })); h.setExpr(i % 3 ? 'neutral' : 'smirk'); });
      s.h.apply(Object.assign(E.A.idle(t), { headX: -6 })); s.h.setExpr('unimpressed');
      arrow(t, W('teacher', 3) + 0.08, [0.24, 0.22], hp(s.h, 0.5), { color: GOLD }); });
  add('standing', 'standing', (E, s) => { inside(CL); s.kids = classKids(); s.h = huss(CLx(8.85), CLz(8.8), CLx(11), CLz(4)); },
    (E, lt, t, s) => { E.cam([CLx(11.2), 2.4, CLz(3.6)], [CLx(8.0), 1.7, CLz(8.6)], { fov: 48 });
      s.kids.forEach((h, i) => { h.apply(sitP(t, i)); h.setExpr('neutral'); }); s.h.apply(E.A.stand()); s.h.setExpr(lt > 0.2 ? 'unimpressed' : 'neutral');
      lbl('* standing *', 0.5, 0.2, { size: 80, color: '#ffffff', alpha: clamp((lt - 0.15) / 0.15), scale: pop(t, S('standing') + 0.15) }); });
  const GD = TB.GRAN;
  add('gran', 'gran', (E, s) => { day(-8, 4); s.g = P(GRAN, -8.5, GD.z, -7.0, GD.z + 0.6); s.h = huss(-7.0, GD.z + 0.7, -3.2, 8.4); },
    (E, lt, t, s) => { mv(K(-7.7, 2.7, GD.z + 0.5, 62, 5, 10.5, 44), K(-7.7, 2.7, GD.z + 0.5, 58, 5, 9.6, 44), lt / 1.2);
      const pinch = Math.sin(t * 16) * 4; s.g.apply({ armRx: -52 + pinch, armRz: -6, armLx: -10, armLz: -4, headX: 18, lean: 8 }); s.g.setExpr('joy');
      s.h.apply(Object.assign(E.A.idle(t), { headY: -30, headZ: 8 + pinch * 0.5 })); s.h.setExpr('squint');
      bubble(t, S('gran') + 0.35, 99, 'SWEETIE!', hp(s.g, 1.3), { size: 70 }); inch(t, S('gran') + 0.75, hp(s.h, 0.7), { text: '+0', color: GREY, size: 76, dx: 0.2 }); });
  const BX = 2.0, BZ = 26.6;
  const bullies = () => folks([[BULLY, BX, BZ, 2.2, 30.4], [KID(20), 0.3, BZ - 0.4, 2.2, 30.4], [KID(21, { scale: 0.9 }), 3.9, BZ - 0.6, 2.2, 30.4], [KID(22), -1.4, BZ + 0.3, 2.2, 30.4]]);
  add('kids', 'kids', (E, s) => { day(2, 28); s.b = bullies(); s.h = huss(2.2, 30.4, BX, BZ); },
    (E, lt, t, s) => { mv(K(2.0, 2.6, 27.8, 16, 9, 10.5, 46), K(2.0, 2.6, 27.8, 20, 8, 9.6, 46), lt / 1.2);
      s.b.forEach((h, i) => { h.apply(i === 0 ? E.A.point(t, 0, 1) : E.A.laughPoint(t, i * 0.3)); h.setExpr(i === 0 ? 'smirk' : 'laugh'); }); s.h.apply(E.A.idle(t)); s.h.setExpr('sad'); });
  add('shorty', 'shorty', (E, s) => { day(2, 28); s.b = bullies(); },
    (E, lt, t, s) => { mv(K(BX, 4.9, BZ, 8, 3, 6.4, 40), K(BX, 4.9, BZ, 4, 3, 5.8, 40), lt / 0.9);
      s.b.forEach((h, i) => { h.apply(i === 0 ? E.A.cheer(t) : E.A.laughPoint(t, i * 0.3)); if (i) h.setExpr('laugh'); }); E.talk(s.b[0], 'shorty', t, 'smirk'); });
  add('nick', 'nick', (E, s) => { day(2, 28); s.h = huss(2.2, 30.4, BX, BZ); },
    (E, lt, t, s) => { mv(K(2.2, 3.3, 30.4, 196, 2, 6.4, 40), K(2.2, 3.3, 30.4, 194, 2, 5.8, 40), lt / 1.3);
      s.h.apply(Object.assign(E.A.idle(t), { headX: 10 })); s.h.setExpr('sad');
      sys(t, S('nick') + 0.05, 'RULE #2', [[S('nick') + 0.05, 'NICKNAMES', '#ffffff'], [W('nick', 2), "DON'T COUNT", RED, true]], { y: 0.17, size: 80, accent: RED });
      stamp(t, W('nick', 3), '+0 INCH', { y: 0.33, x: 0.5, size: 96 }); });

  // ===================================================================== 7. the chant (cafeteria)
  const CFx = (x) => CF.x + x, CFz = (z) => CF.z + z, TOP = 2.73;
  const lunchKids = () => { const out = []; let i = 0;
    for (const [z, face] of [[3.6, 1], [8.4, -1], [-5.4, 1], [-0.6, -1]]) for (const x of [-8, -4.8, -1.6, 4.6, 7.8]) { i++; if (z === 3.6 && x === 4.6) continue;
      const sc = [0.8, 0.86, 0.82, 0.9, 0.78, 0.84][i % 6]; const h = P(KID(i + 30, { scale: sc }), CFx(x), CFz(z), CFx(x), CFz(z + face * 5), seatY(sc)); h.seat = [x, z, face, sc]; out.push(h); }
    return out; };
  const girlSeat = () => P(GIRL, CFx(1.8), CFz(8.4), CFx(1.8), CFz(3), seatY(0.66));
  const standUp = (h, t, t0, ph) => { const [x, z, face, sc] = h.seat; const u = clamp((t - t0) / 0.3); h.root.position.y = lerp(seatY(sc), 0, u); h.root.position.z = CFz(z - face * 0.9 * u);
    h.apply(u < 1 ? E.A.sit() : pump(t, ph)); };
  add('plan', 'plan', (E, s) => { inside(CF); s.kids = lunchKids(); s.g = girlSeat(); s.h = huss(CFx(0.6), CFz(9.6), CFx(0), CFz(0)); },
    (E, lt, t, s) => { mv(K(CFx(0.3), 3.4, CFz(5.5), 10, 30, 9.6, 58), K(CFx(0.3), 3.6, CFz(5.5), 6, 26, 8.8, 56), lt / 2.9);
      s.kids.forEach((h, i) => { h.apply(sitP(t, i)); h.setExpr('neutral'); }); s.g.apply(sitP(t, 9)); s.g.setExpr('neutral');
      const c0 = W('plan', 6), u = clamp((t - c0) / 0.7);   // 'climbed'
      const x = CFx(lerp(0.6, 0.2, u)), z = CFz(lerp(9.6, 6.2, easeInOut(u))), y = u < 0.5 ? lerp(0, 1.62, easeOut(u * 2)) : lerp(1.62, TOP, easeOut((u - 0.5) * 2));
      s.h.root.position.set(x, y, z); s.h.root.rotation.y = u < 0.6 ? Math.PI : 0;
      s.h.apply(u > 0 && u < 1 ? E.A.walk(t, 0, 1.4) : t > W('plan', 11) ? { armRx: -160, armRz: 12, armLz: -6 } : E.A.idle(t)); s.h.setExpr(t > W('plan', 11) ? 'determined' : 'neutral'); });
  const onTable = (s) => { s.h = huss(CFx(0.2), CFz(6.2), CFx(0.2), CFz(20), 0.56, TOP); };
  const HC = [0.07, 0.33, 0.515];   // onsets of the user's 'Huss! Huss! Huss!' clip
  add('chant1', 'chant1', (E, s) => { inside(CF); s.kids = lunchKids(); s.g = girlSeat(); onTable(s); },
    (E, lt, t, s) => { mv(K(CFx(0.2), 3.9, CFz(6.2), 6, -10, 7.4, 46), K(CFx(0.2), 3.9, CFz(6.2), 4, -12, 6.6, 46), lt / 1.4);
      const hit = HC.some((o) => t > S('chant1') + o && t < S('chant1') + o + 0.14);
      s.h.apply({ armRx: hit ? -170 : -128, armRz: 12, armLz: -6, bob: hit ? 0.08 : 0 }); s.h.setExpr(t < EN('chant1') ? (hit ? 'huss' : 'determined') : 'determined');
      s.kids.forEach((h, i) => { h.apply(Object.assign(sitP(t, i), { headX: -12 })); h.setExpr('unimpressed'); }); s.g.apply(Object.assign(sitP(t, 9), { headX: -16 })); s.g.setExpr('neutral'); });
  add('nothing', 'nothing', (E, s) => { inside(CF); s.kids = lunchKids(); s.g = girlSeat(); onTable(s); },
    (E, lt, t, s) => { mv(K(CFx(0.3), 3.8, CFz(5.5), -24, 14, 9.6, 54), K(CFx(0.3), 3.8, CFz(5.5), -20, 14, 9.0, 54), lt / 1.4);
      s.h.apply({ armRx: -170, armRz: 12, armLz: -6 }); s.h.setExpr(lt > 0.5 ? 'unimpressed' : 'determined');
      s.kids.forEach((h, i) => { h.apply(Object.assign(sitP(t, i), { headX: -10 })); h.setExpr('unimpressed'); }); s.g.apply(sitP(t, 9)); s.g.setExpr('neutral');
      sys(t, S('nothing') + 0.05, 'HEIGHT', [[S('nothing') + 0.05, '+0 INCH', RED, true]], { y: 0.16, size: 88, accent: RED });
      stamp(t, W('nothing', 2), 'OWN NAME', { y: 0.47, size: 84 }); stamp(t, W('nothing', 4), "DOESN'T COUNT", { y: 0.54, size: 78, rot: -8 }); });
  add('joined', 'joined', (E, s) => { inside(CF); s.kids = lunchKids(); s.g = girlSeat(); onTable(s); },
    (E, lt, t, s) => { mv(K(CFx(1.0), 4.9, CFz(7.3), -20, 8, 6.9, 60), K(CFx(1.0), 4.9, CFz(7.3), -17, 8, 6.4, 60), lt / 1.4);
      const u = clamp((t - W('joined', 3)) / 0.35); s.g.root.position.y = lerp(seatY(0.66), 1.62, easeOut(u)); s.g.root.rotation.y = lerp(Math.PI, Math.PI * 2 - 0.7, u);
      s.g.apply(u < 0.2 ? sitP(t, 9) : pump(t, 0, 2.2)); s.g.setExpr(u > 0.5 ? 'determined' : 'neutral');
      s.h.apply({ armRx: -120, armRz: 12, armLz: -6, headY: u > 0.4 ? 35 : 0 }); s.h.setExpr(u > 0.6 ? 'wow' : 'unimpressed');
      s.kids.forEach((h, i) => { h.apply(sitP(t, i)); h.setExpr('neutral'); }); });
  add('kid', 'kid', (E, s) => { inside(CF); s.kids = lunchKids(); s.g = girlSeat(); s.g.root.position.y = 1.62; s.g.root.rotation.y = -0.7; onTable(s); },
    (E, lt, t, s) => { mv(K(CFx(0.6), 3.9, CFz(6.6), 16, 6, 7.4, 50), K(CFx(0.6), 3.9, CFz(6.6), 14, 6, 6.9, 50), lt / 0.8);
      const b1 = W('kid', 0), b2 = W('kid', 1), b = boing(t, b1 + 0.04) + boing(t, b2 + 0.04);
      setS(s.h, 0.56 * (1 + 0.025 * ((t > b1 ? 1 : 0) + (t > b2 ? 1 : 0))) * (1 + 0.08 * b)); s.h.root.position.y = TOP + b * 0.25;
      s.h.apply({ armLz: -60, armRz: 60, armLx: -20, armRx: -20 }); s.h.setExpr('joy');
      s.g.apply(pump(t, 0, 2.6)); E.talk(s.g, 'kid', t, 'determined');
      s.kids.forEach((h, i) => { h.apply(Object.assign(sitP(t, i), { headX: -10 })); h.setExpr('wow'); });
      inch(t, b1 + 0.04, hp(s.h, 0.9)); inch(t, b2 + 0.04, hp(s.h, 0.9), { dx: 0.08 }); });
  add('school', 'school', (E, s) => { inside(CF); s.f = {}; s.kids = lunchKids(); s.g = girlSeat(); s.g.root.position.y = 1.62; s.g.root.rotation.y = -0.7; onTable(s); },
    (E, lt, t, s) => { mv(K(CFx(0.2), 4.6, CFz(4.5), 10, 8, 9.2, 56), K(CFx(0.2), 6.0, CFz(3.5), 8, 14, 10.4, 62), lt / 1.8);
      const k = clamp(lt / 1.8), sc = lerp(0.588, 1.0, easeIn(k)); setS(s.h, sc); s.h.root.position.y = TOP;
      s.h.apply(pumpBoth(t, 0, 2.5)); s.h.setExpr('joy'); s.g.apply(pump(t, 0, 2.5)); s.g.setExpr('determined');
      const half = W('school', 4);
      s.kids.forEach((h, i) => { const [x, z] = h.seat; const t0 = (Math.abs(z - 6) < 3 ? S('school') : half) + (i % 5) * 0.05; standUp(h, t, t0, i * 0.13); h.setExpr(t > t0 ? 'joy' : 'wow'); });
      for (let i = 0; i < 6; i++) inch(t, S('school') + 0.15 + i * 0.27, hp(s.h, 0.6), { dx: (i % 3 - 1) * 0.14, size: 58 }); });

  // ===================================================================== 8. the whole town
  const townCrowd = (cx = 0, cz = 0, n = 34, r0 = 4.5) => { const out = []; const R = rng(7);
    for (let i = 0; i < n; i++) { const a = i * 2.39996, r = r0 + Math.sqrt(i / n) * 13; const x = clamp(cx + Math.cos(a) * r * 0.42, -5.2, 5.2), z = cz + Math.sin(a) * r;
      const o = i % 4 === 0 ? KID(i + 60) : FOLK(i + 60); out.push(P(o, x, z, cx, cz)); } return out; };
  add('town', 'town', (E, s) => { dusk(0, 0); s.c = townCrowd(); s.h = huss(0, 0, 0, 30, 1.3); },
    (E, lt, t, s) => { mv(K(0, 4, 0, 14, 22, 24, 50), K(0, 5, 0, 10, 20, 27, 50), lt / 1.5);
      setS(s.h, lerp(1.3, 1.45, clamp(lt / 1.5))); s.h.apply(pumpBoth(t)); s.h.setExpr('joy');
      s.c.forEach((h, i) => { h.apply(pump(t, i * 0.031)); h.setExpr(i % 3 ? 'joy' : 'determined'); }); });
  const C2 = [0.07, 0.33, 0.515, 1.03, 1.29, 1.475];
  add('chant2', 'chant2', (E, s) => { dusk(0, 0); s.c = townCrowd(); s.h = huss(0, 0, 0, 30, 1.45); },
    (E, lt, t, s) => { const n = C2.filter((o) => t > S('chant2') + o).length; const b = C2.reduce((a, o) => a + boing(t, S('chant2') + o), 0);
      const sc = lerp(1.45, 1.82, n / 6) * (1 + 0.05 * b); setS(s.h, sc);
      mv(K(0, 3 + 2.4 * sc, 0, 8, 6, 13 + 4 * sc, 48), K(0, 3 + 2.4 * sc, 0, 4, 6, 13 + 4 * sc, 48), lt / 2.0);
      s.h.apply(pumpBoth(t, 0, 2.6)); s.h.setExpr('joy'); s.c.forEach((h, i) => { h.apply(Object.assign(pump(t, i * 0.031), lookUp(-20))); h.setExpr('joy'); });
      C2.forEach((o, i) => inch(t, S('chant2') + o, hp(s.h, 1), { dx: (i % 3 - 1) * 0.16, size: 60 }));
      sys(t, S('chant2') + 0.1, 'HEIGHT', [[S('chant2') + 0.1, ftTxt(sc), GOLD, true]], { y: 0.12, size: 82, scale: 1 }); });
  add('grow', 'grow', (E, s) => { dusk(0, 0); s.c = townCrowd(); s.h = huss(0, 0, 0, 30, 1.82); },
    (E, lt, t, s) => { const w = [W('grow', 0), W('grow', 2), W('grow', 4)], v = [1.82, 3.64, 9.1];
      let sc = v[0]; for (let i = 1; i < 3; i++) sc = lerp(sc, v[i], easeOut(clamp((t - w[i] + 0.1) / 0.35)));
      setS(s.h, sc); E.cam(K(0, 5.2 * sc * 0.55 + 2, 0, 10, 10, 12 + 6.2 * sc, 50).pos, [0, 5.2 * sc * 0.55 + 2, 0], { fov: 50 });
      s.h.apply(Object.assign(E.A.cheer(t), {})); s.h.setExpr('joy'); s.c.forEach((h, i) => { h.apply(Object.assign(pump(t, i * 0.031), lookUp(-40))); h.setExpr('wow'); });
      sys(t, S('grow'), 'HEIGHT', [[S('grow'), ftTxt(sc), GOLD, true]], { y: 0.12, size: 92, scale: 1 }); });
  // ---- I passed my teacher / the mayor / Steve
  add('passed', 'passed1', (E, s) => { dusk(0, 0); s.h = huss(0, -8, 0, 30, 9.1); s.t = P(TEACH, 0.4, 6, 1.4, 14); s.c = townCrowd(0, -20, 12, 6); },
    (E, lt, t, s) => { const k = clamp(lt / 1.0);
      s.h.apply(E.A.cheer(t)); s.h.setExpr('joy'); s.t.apply(Object.assign(E.A.idle(t), lookUp(-40))); s.t.setExpr('shocked');
      s.c.forEach((h, i) => { h.apply(Object.assign(pump(t, i * 0.05), lookUp(-40))); h.setExpr('joy'); });
      fitCam([lerp(1.4, 1.2, k), 0.7, lerp(13.8, 13.2, k)], hp(s.t), hp(s.h), 0.78, 0.27); });
  add('passed@4', 'passed2', (E, s) => { dusk(0, 0); s.h = huss(7, -10, 7, 30, 9.1); s.m = P(Object.assign({}, MAYOR, { scale: 9 }), -8, -4, 0, 20); },
    (E, lt, t, s) => { const k = clamp(lt / 1.0); setS(s.h, lerp(9.1, 10.2, easeInOut(k)));
      E.cam([0, 34, 100], [-0.5, 34, -7], { fov: 40 });
      s.h.apply(E.A.cheer(t)); s.h.setExpr('joy'); s.m.apply(Object.assign(E.A.idle(t), { headX: -6 - 14 * k, headY: 24 })); s.m.setExpr('shocked'); });
  add('passed@8', 'passed3', (E, s) => { dusk(0, -10); s.h = huss(9, -8, 9, 30, 10.2); s.d = steve(30, -14, -36, false, 0); },
    (E, lt, t, s) => { const k = clamp(lt / 1.4); setS(s.h, lerp(10.2, 14.5, easeInOut(k)));
      E.cam([-2, 44, 127], [-2.5, 44, -8], { fov: 42 }); wag(s.d, t, 1.6); s.d.userData.head.rotation.set(-0.35 * k, 0.3, 0);
      s.h.apply(E.A.cheer(t)); s.h.setExpr('joy'); });
  add('tallest', 'tallest', (E, s) => { dusk(0, 0); s.f = {}; s.h = huss(0, -2, 0, 40, 14.5); s.c = townCrowd(0, 8, 26, 5); },
    (E, lt, t, s) => { mv(K(0, 44, 0, 24, 14, 150, 50), K(0, 48, 0, 18, 12, 138, 50), lt / 2.6);
      setS(s.h, lerp(14.5, 15.2, clamp(lt / 2.6))); s.h.apply(E.A.cheer(t)); s.h.setExpr('joy');
      s.c.forEach((h, i) => { h.apply(pump(t, i * 0.031)); h.setExpr('joy'); });
      once(s, 'cf', () => { for (let i = 0; i < 4; i++) confetti(S('tallest') + 0.2 + i * 0.4, V((i - 1.5) * 6, 70, 0), 30, 28, 1.6); });
      tag(t, W('tallest', 7), '#1 TALLEST', { y: 0.14, size: 110, color: GOLD }); });
  add('problem', 'problem', (E, s) => { dusk(0, 0); s.h = huss(0, -2, 0, 40, 15.2); },
    (E, lt, t, s) => { const hd = hp(s.h); mv(K(hd.x, hd.y - 4, hd.z, 4, 2, 96, 36), K(hd.x, hd.y - 4, hd.z, 2, 2, 84, 36), lt / 1.2);
      s.h.apply(lt < 0.45 ? E.A.cheer(t) : { armLz: -10, armRz: 10, headX: 8 }); s.h.setExpr(lt < 0.45 ? 'joy' : 'scared'); });
  add('stop', 'stop', (E, s) => { dusk(0, 10); s.c = townCrowd(0, 12, 30, 3).map((h) => { h.root.rotation.y = Math.PI; return h; }); s.h = huss(0, -24, 0, 40, 15.2); s.m = P(GRUMP, 1.2, 3.4, 0, 12); },
    (E, lt, t, s) => { const k = clamp(lt / 1.5); E.cam([lerp(1.0, 0.6, k), lerp(15, 16.5, k), lerp(-2.0, -3.0, k)], [0, 1.5, 13], { fov: 54 }); setS(s.h, lerp(15.2, 22, easeIn(k)));
      s.c.forEach((h, i) => { h.apply(Object.assign(pump(t, i * 0.031), lookUp(-45))); h.setExpr('joy'); });
      s.m.apply({ armRx: -160 + Math.sin(t * 12) * 25, armLx: -160 - Math.sin(t * 12) * 25, armRz: 30, armLz: -30 }); s.m.setExpr('angry');
      bubble(t, S('stop') + 0.2, 99, 'STOP!!', hp(s.m, 1.2), { size: 90 }); s.h.apply(E.A.idle(t)); s.h.setExpr('scared'); });

  // ===================================================================== 9. above the clouds
  const SKY = 38, sky = () => { env('tall-sky', 0, TB.CLOUD, 0); };
  add('clouds', 'clouds', (E, s) => { sky(); s.h = huss(0, 0, 0, 100, SKY); C.plane.visible = true; s.p = P(PILOT, 0, 0, 0, 1); C.plane.add(s.p.root); s.p.root.position.set(8.6, -0.6, 0.0); s.p.root.rotation.y = Math.PI / 2; s.p.root.scale.setScalar(0.32); },
    (E, lt, t, s) => { const hd = hp(s.h); mv(K(hd.x, hd.y - 26, hd.z, 10, 4, 330, 40), K(hd.x, hd.y - 26, hd.z, 6, 4, 300, 40), lt / 2.1);
      const u = clamp((t - W('clouds', 5) + 0.6) / 2.4); C.plane.scale.setScalar(2.4); C.plane.position.set(lerp(-95, 95, u), hd.y - 10, hd.z + 70); C.plane.rotation.set(0, 0, 0);
      bubble(t, W('clouds', 7), 99, 'HI!', C.plane.position.clone().add(V(10, 6, 0)), { size: 70 });
      s.p.apply(t > W('clouds', 7) ? E.A.wave(t) : E.A.idle(t)); s.p.setExpr('happy');
      s.h.apply(t > W('clouds', 8) ? E.A.wave(t) : Object.assign(E.A.idle(t), { headY: u > 0.2 ? -20 + u * 40 : 0 })); s.h.setExpr(t > W('clouds', 5) ? 'shocked' : 'scared');  }, { leave: (E, s) => { if (s.p) C.plane.remove(s.p.root); } });
  const comments = (t, list) => { const ls = list.filter((c) => t >= c[0]).map((c) => ({ text: c[1], color: c[2] || '#ffffff', scale: 0.85 + 0.15 * pop(t, c[0], 0.16), a: clamp((t - c[0]) / 0.08) }));
    E.overlay.cards.push({ title: 'COMMENTS', lines: ls.length ? ls : [{ text: 'Add a comment...', color: '#8a8fa0' }], x: 0.5, y: 0.15, size: 54, accent: '#ff4d8a', bg: 'rgba(20,20,28,0.92)', w: 0.78 }); };
  add('please', 'please', (E, s) => { sky(); s.h = huss(0, 0, 0, 100, SKY); },
    (E, lt, t, s) => { const hd = hp(s.h); mv(K(hd.x, hd.y - 24, hd.z, 4, 2, 300, 40), K(hd.x, hd.y - 12, hd.z, 2, 2, 230, 40), lt / 2.8);
      s.h.apply({ armLx: -80, armRx: -80, armLz: 22, armRz: -22, headX: 6 }); s.h.setExpr(t < S('comments') ? 'scared' : 'sad');
      if (t > S('comments') + 0.2) comments(t, []); });
  const FC = [[0.07, 'max_2015:  Huss', '#ffffff'], [0.33, 'grandma_rose:  HUSS!', '#ffffff'], [0.515, 'steve:  woof', '#ffffff']];
  add('final', 'final', (E, s) => { sky(); s.h = huss(0, 0, 0, 100, SKY); },
    (E, lt, t, s) => { const hd0 = V(0, ft(SKY) * 0.84, 0); const n = FC.filter((c) => t > S('final') + c[0]).length; const b = FC.reduce((a, c) => a + boing(t, S('final') + c[0]), 0);
      setS(s.h, SKY * (1 + 0.02 * n + 0.03 * b)); E.cam([hd0.x + 1, hd0.y - 12, hd0.z + 230], [hd0.x, hd0.y - 12, hd0.z], { fov: 40 });
      s.h.apply({ armLx: -80, armRx: -80, armLz: 22, armRz: -22, headX: -6 }); s.h.setExpr(n ? 'shocked' : 'sad');
      comments(t, FC.map((c) => [S('final') + c[0], c[1], c[2]])); });
  add('ohno', 'ohno', (E, s) => { sky(); s.h = huss(0, 0, 0, 100, SKY * 1.06); C.plane.visible = true; s.p = P(PILOT, 0, 0, 0, 1); C.plane.add(s.p.root); s.p.root.position.set(8.6, -0.6, 0); s.p.root.rotation.y = Math.PI / 2; s.p.root.scale.setScalar(0.32); },
    (E, lt, t, s) => { const hd0 = V(0, ft(SKY) * 0.84, 0); const k = clamp((lt - 0.4) / 1.6);
      setS(s.h, SKY * 1.06 * (1 + 2.2 * easeIn(k))); E.cam([hd0.x + 1, hd0.y - 12, hd0.z + 230], [hd0.x, hd0.y - 12, hd0.z], { fov: 40, shake: 0.3 * (1 - k) });
      C.plane.scale.setScalar(2.4); C.plane.position.set(lerp(90, -90, clamp(lt / 3.0)), hd0.y - 40, 70); C.plane.rotation.set(0, Math.PI, 0);
      s.h.apply({ armLz: -40, armRz: 40, armLx: -150, armRx: -150 }); s.h.setExpr('scared'); s.p.apply(Object.assign(E.A.idle(t), { headX: -40 })); s.p.setExpr('shocked');
      comments(t, [...FC.map((c) => [S('final') + c[0], c[1], c[2]]), [S('ohno') + 0.3, 'mayor_bob:  HUSS HUSS', GOLD], [S('ohno') + 0.7, 'you:  Huss', GREEN]]);
      tag(t, S('ohno') + 1.4, '2 MILES TALL', { y: 0.5, size: 120, color: GOLD }); }, { leave: (E, s) => { if (s.p) C.plane.remove(s.p.root); } });

  return shots;
}

export const cues = [
  { at: 0, music: 'main' }, { at: 0, sfx: 'birds', db: -14 },
  { at: 'max', offset: 0.08, sfx: 'boing', db: -6 }, { at: 'every@2', offset: 0.08, sfx: 'boing2', db: -7 },
  { at: 'mayor', sfx: 'whoosh', db: -10 }, { at: 'mayor@5', sfx: 'boom_soft', db: -8 },
  { at: 'complain', sfx: 'chatter', db: -10 },
  { at: 'bob', offset: 0.12, sfx: 'boing_big', db: -12 }, { at: 'bob@4', offset: 0.12, sfx: 'boing_big', db: -12 },
  { at: 'steve@5', sfx: 'woof', db: -4 },
  { at: 'drop', offset: 0.12, sfx: 'boing_big', db: -12 }, { at: 'drop@4', offset: 0.12, sfx: 'boing_big', db: -12 },
  { at: 'name', music: 'small' }, { at: 'name', sfx: 'ding', db: -12 },
  { at: 'mom', offset: 0.25, sfx: 'pop', db: -10 }, { at: 'feet', sfx: 'trombone', db: -9 },
  { at: 'standing', music: 'stop' }, { at: 'standing', sfx: 'crickets', db: -12 },
  { at: 'gran', music: 'small', offset: 0 }, { at: 'gran', offset: 0.35, sfx: 'pop', db: -10 },
  { at: 'shorty', sfx: 'laugh', db: -9 }, { at: 'nick@3', sfx: 'beep', db: -12 },
  { at: 'plan', music: 'plan' }, { at: 'plan@6', sfx: 'whoosh', db: -12 },
  { at: 'chant1', music: 'stop' }, { at: 'nothing', sfx: 'crickets', db: -6 },
  { at: 'joined', music: 'build' }, { at: 'kid', offset: 0.04, sfx: 'boing', db: -8 }, { at: 'kid@1', offset: 0.04, sfx: 'boing2', db: -8 },
  { at: 'school', sfx: 'chant_kids', db: -9 }, { at: 'school', sfx: 'stretch', db: -10 },
  { at: 'town', music: 'anthem' }, { at: 'town', sfx: 'chant', db: -10 }, { at: 'chant2', sfx: 'stretch', db: -9 }, { at: 'chant2', offset: 1.0, sfx: 'stretch', db: -9 },
  { at: 'grow@2', sfx: 'stretch_big', db: -8 }, { at: 'grow@4', sfx: 'stretch_big', db: -7 },
  { at: 'passed@4', sfx: 'stretch_big', db: -9 }, { at: 'passed@8', sfx: 'woof', db: -6 }, { at: 'tallest', sfx: 'cheer', db: -8 },
  { at: 'problem', music: 'stop' }, { at: 'problem', sfx: 'scratch', db: -8 },
  { at: 'stop', music: 'tension' }, { at: 'stop', sfx: 'chant_long', db: -12 }, { at: 'stop@3', sfx: 'shush', db: -12 },
  { at: 'clouds', music: 'sky' }, { at: 'clouds@5', offset: -0.5, sfx: 'jet', db: -8 },
  { at: 'final', music: 'stop' }, { at: 'final', offset: 0.07, sfx: 'pop', db: -10 }, { at: 'final', offset: 0.33, sfx: 'pop', db: -10 }, { at: 'final', offset: 0.515, sfx: 'pop', db: -10 },
  { at: 'ohno', music: 'riser' }, { at: 'ohno', sfx: 'stretch_big', db: -6 }, { at: 'ohno', offset: 0.5, sfx: 'whoosh', db: -8 }, { at: 'ohno', offset: 0.9, sfx: 'chant_kids', db: -16 },
];
