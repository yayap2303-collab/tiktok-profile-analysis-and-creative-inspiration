// "In this town, on Christmas Eve, gravity turns off for one hour." (Snowbury)
// So Santa can land on any roof. Kids backflip over the houses, Lisa swims through the air like a dolphin, Patrick chases
// his mustache, the dogs float (they hate it) and Grandma knits upside down. Huss doesn't float: he's the only one who eats
// Grandma's fruitcake, and one slice weighs more than a bowling ball. They call him Huss the Rock.
// This year Santa comes in too fast, crashes into the clock tower and every present floats away. Nobody can reach them,
// except the one kid who's still on the ground: Huss grabs the ribbon and pulls (almost, almost, almost: the presents nearly
// lift him off). Then gravity comes back on and the whole town falls into the snow. They chant his name; Santa gives him
// his own present: a whole fruitcake. Three days later he still can't get up.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { floatWorld, FT, WIN, BULBS, LAMPGLASS, CLOCKMAT, gift, fruitcake, cakeSlice, balance, bowlingBall, mustache, drift } from './world_float.js';
import { v3hex } from './world_sun.js';
import { sleigh, reindeer, gallop, cable, setTreeLights, hold } from './props.js';
import { dog } from './world_moon.js';
import { glowSpr } from './world_dino.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62', scale: 0.56 };
const LISA = { name: 'lisa', skin: '#e8b48c', shirt: '#ff9ec8', style: 'puffer', pants: '#ffffff', hair: 'curly', hairColor: '#e2b04a', shoes: '#ffffff', scarf: '#ffffff', mittens: '#ff5fa2', scale: 0.64 };
const PAT = { name: 'patrick', skin: '#f5d0b5', shirt: '#ffffff', style: 'stripes', stripe: '#ff6fa8', pants: '#3a4a6b', hat: 'cap', capColor: '#ff6fa8', hair: 'short', hairColor: '#8a5a3c', face: { mustache: true }, shoes: '#1d1d1d', scarf: '#ff6fa8', scale: 0.95 };
const PATN = Object.assign({}, PAT, { face: {} });
const GRAN = { name: 'gran', skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ff5a5a', scale: 0.9 };
const SANTA = { name: 'santa', skin: '#f5d0b5', shirt: '#d62828', style: 'puffer', pants: '#d62828', shoes: '#1d1d1d', hat: 'beanie', beanie: '#d62828', pompom: '#ffffff', hairColor: '#f4f4f4', face: { mustache: true }, mittens: '#1d1d1d', scale: 0.95 };
const MARSHAL = { name: 'marshal', skin: '#c98d62', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e50', hat: 'beanie', beanie: '#ffd54a', pompom: '#ff8a1f', shoes: '#1d1d1d', scale: 0.96 };
const SW = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const FOLK = (i, o = {}) => Object.assign({ name: 'f' + i, skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: SW[(i * 3) % 8], style: i % 2 ? 'puffer' : 'plain', stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.96, 1.04, 1.0, 1.08, 0.94][i % 5],
  hat: i % 3 === 0 ? 'beanie' : null, beanie: SW[(i * 5 + 2) % 8], pompom: '#ffffff', scarf: i % 2 ? SW[(i * 7 + 1) % 8] : null }, o);
const KID = (i, o = {}) => FOLK(i + 20, Object.assign({ scale: [0.62, 0.66, 0.6, 0.7, 0.64][i % 5] }, o));

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { S: '#ff6b6b' }, y: 0.63, size: 92, max: 3, maxChars: 16 };
const GOLD = '#ffd54a', RED = '#ff4d5e', CY = '#5ff3ff', PINK = '#ff8fc8', GREEN = '#7CFF6B';

const LOOK = {
  night: { top: '#0a1036', mid: '#2a3479', bot: '#7566b4', fog: '#30366f', fogN: 170, fogF: 720, hemi: ['#c6ceff', '#3f4470', 1.3], sun: ['#e2e8ff', 1.5], amb: 0.3, dir: [-30, 52, 40] },
  bright: { top: '#0d1640', mid: '#33408a', bot: '#8a78c2', fog: '#3a4080', fogN: 170, fogF: 720, hemi: ['#d4daff', '#4a4f7a', 1.42], sun: ['#eef0ff', 1.6], amb: 0.32, dir: [-20, 55, 45] },
  day: { top: '#3f8fe0', mid: '#9fd0fb', bot: '#eef6ff', fog: '#dceaf8', fogN: 170, fogF: 720, hemi: ['#f4f8ff', '#a0b0c8', 1.5], sun: ['#fff4e2', 2.4], amb: 0.27, dir: [40, 60, 30] },
};

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = floatWorld(E);
  E.scene.updateMatrixWorld(true);
  const UP = V(0, 1, 0);

  // ---------------- look ----------------
  const CC = {}, col = (h) => (CC[h] = CC[h] || new T.Color(h)), SV = {}, sv = (h) => (SV[h] = SV[h] || v3hex(h));
  const _v1 = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3();
  const look = (a, b = a, k = 0) => { const A = LOOK[a], B = LOOK[b]; k = clamp(k);
    C.dome.userData.set(_v1.copy(sv(A.top)).lerp(sv(B.top), k), _v2.copy(sv(A.mid)).lerp(sv(B.mid), k), _v3.copy(sv(A.bot)).lerp(sv(B.bot), k));
    E.fog.color.copy(col(A.fog)).lerp(col(B.fog), k); E.fog.near = lerp(A.fogN, B.fogN, k); E.fog.far = lerp(A.fogF, B.fogF, k);
    E.hemi.color.copy(col(A.hemi[0])).lerp(col(B.hemi[0]), k); E.hemi.groundColor.copy(col(A.hemi[1])).lerp(col(B.hemi[1]), k); E.hemi.intensity = lerp(A.hemi[2], B.hemi[2], k);
    E.sun.color.copy(col(A.sun[0])).lerp(col(B.sun[0]), k); E.sun.intensity = lerp(A.sun[1], B.sun[1], k); E.amb.intensity = lerp(A.amb, B.amb, k);
    E.sunDir = new T.Vector3(lerp(A.dir[0], B.dir[0], k), lerp(A.dir[1], B.dir[1], k), lerp(A.dir[2], B.dir[2], k)).normalize();
    E.scene.background = null; };
  const MOONDIR = V(0.42, 0.55, 0.83).normalize();

  // ---------------- camera ----------------
  const mv = (a, b, k, e = easeInOut, o = {}) => E.camMove(a, b, clamp(k), e, o);

  // ---------------- helpers ----------------
  const ramp = (t, t0, d) => easeOut(clamp((t - t0) / d));
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; h.base = o.scale ?? 1; h.root.rotation.order = 'YXZ'; return h; };
  const huss = (x, z, tx, tz) => P(HUSS, x, z, tx, tz);
  const hp = (h, dy = 0) => E.headPos(h, dy);
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const once = (s, key, fn) => { s.f = s.f || {}; if (!s.f[key]) { s.f[key] = true; fn(); } };
  const sparkles = (t0, p, n = 18, spread = 3, sz = 0.3, cols = ['#fff6c0', '#ffd54a', '#ffffff'], rise = 0.4, life = 1.0) => { for (let i = 0; i < n; i++) { const a = i * 2.39;
    E.breath(t0 + (i % 6) * 0.03, V(p.x + Math.cos(a) * 0.4, p.y, p.z + Math.sin(a) * 0.4), V(Math.cos(a) * 0.8, 0.6 + (i % 4) * 0.3, Math.sin(a) * 0.6), { size: sz, life, spread, rise, color: cols[i % cols.length], opacity: 1, glow: 0.8, n: 1 }); } };
  const confetti = (t0, p, n = 30, spread = 6) => sparkles(t0, p, n, spread, 0.34, ['#ff5a5a', '#ffd54a', '#2fb5a3', '#7a5ce0', '#ff8a3d', '#ffffff'], 1.0, 1.6);
  const puff = (t0, p, n = 14, spread = 3, sz = 0.9, life = 1.0) => { for (let i = 0; i < n; i++) { const a = i * 2.39; E.breath(t0 + (i % 5) * 0.015, V(p.x + Math.cos(a) * 0.5, p.y + 0.2, p.z + Math.sin(a) * 0.5), V(Math.cos(a) * 1.4, 0.5 + (i % 3) * 0.3, Math.sin(a) * 1.4),
    { size: sz * 0.55, life: life * 0.85, spread, rise: 0.3, color: ['#ffffff', '#eef4ff', '#dfe9ff'][i % 3], opacity: 0.7, glow: 0, n: 1 }); } };
  const hearts = (t, t0, p, n = 5) => { if (t < t0) return; for (let i = 0; i < n; i++) { const k = (t - t0 - i * 0.18); if (k < 0 || k > 1.4) continue; const q = V(p.x + Math.sin(i * 2.3) * 1.0, p.y + k * 2.0, p.z); const [x, y] = scr(q);
    lbl('\u2665', x, y, { size: 84, color: '#ff4d7a', stroke: 6, strokeColor: '#ffffff', alpha: clamp((1.4 - k) / 0.4), scale: pop(t, t0 + i * 0.18, 0.2) }); } };
  const shake = (t, t0, d, a) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
  const beard = (h) => { const b = mesh(rbox(1.18, 0.62, 0.42, 0.2), mat('#ffffff')); b.position.set(0, 0.13, 0.52); h.head.add(b); const m = mesh(rbox(0.86, 0.17, 0.2, 0.07), mat('#ffffff')); m.position.set(0, 0.47, 0.64); h.head.add(m); };
  const bandage = (h) => { const b = mesh(rbox(1.0, 0.26, 0.12, 0.05), mat('#fbe3c8')); b.position.set(0.18, 1.0, 0.62); b.rotation.z = 0.5; h.head.add(b); const c = mesh(rbox(0.26, 0.9, 0.12, 0.05), mat('#fbe3c8')); c.position.set(0.18, 1.0, 0.63); c.rotation.z = 0.5; h.head.add(c); };
  // floating: centre-pivoted placement (the root sits at the feet)
  const _o = new T.Vector3();
  const placeC = (h, c, k = 2.6) => { _o.set(0, k * h.base, 0).applyEuler(h.root.rotation); h.root.position.copy(c).sub(_o); };
  const FP = {
    float: (t, ph) => E.A.float(t, ph),
    star: (t, ph) => ({ armLz: -112 + Math.sin(t * 2 + ph) * 12, armRz: 112 - Math.sin(t * 2 + ph) * 12, legLz: -24, legRz: 24, headX: -6 }),
    swim: (t, ph) => { const s = Math.sin(t * 4 + ph); return { armLx: -150 + s * 40, armRx: -150 + s * 40, armLz: -30 - s * 30, armRz: 30 + s * 30, legLx: s * 25, legRx: -s * 25 }; },
    sitair: () => ({ legLx: -90, legRx: -90, legLz: -18, legRz: 18, armLx: -40, armRx: -40, armLz: 10, armRz: -10 }),
    tuck: () => ({ legLx: -115, legRx: -115, armLx: -95, armRx: -95, armLz: 14, armRz: -14, headX: 18 }),
    cheer: (t, ph) => E.A.cheer(t, ph),
    laugh: (t, ph) => E.A.laughPoint(t, ph),
    reach: (t, ph) => ({ armRx: -170, armRz: 8 + Math.sin(t * 5 + ph) * 6, armLx: -40, armLz: -30, legLx: 18 + Math.sin(t * 3 + ph) * 10, legRx: -12, headX: -25 }),
    panic: (t, ph) => E.A.panic(t, ph),
  };
  // a floater: cfg, centre (x,y,z), yaw, pose kind, tumble rate, expression
  const FL = (o, x, y, z, ry, kind = 'float', tum = 0, ex = 'joy') => { const h = E.human(o, x, 0, ry); h.base = o.scale ?? 1; h.root.rotation.order = 'YXZ'; h.c0 = V(x, y, z); h.ry = ry; h.ph = x * 0.37 + z * 0.21 + y * 0.13; h.kind = kind; h.tum = tum; h.ex = ex; h.setExpr(ex); return h; };
  const fly = (h, t, amp = 1, o = {}) => { const p = h.ph, c = h.c0;
    h.root.rotation.set((o.pitch ?? 0) + (h.tum ? t * h.tum + p : Math.sin(t * 0.6 + p) * 0.16), h.ry + Math.sin(t * 0.3 + p) * 0.22 * amp, (o.roll ?? 0) + Math.sin(t * 0.5 + p * 0.7) * 0.18 * amp);
    placeC(h, _v1.set(c.x + Math.sin(t * 0.45 + p) * 0.5 * amp, c.y + Math.sin(t * 0.8 + p * 1.3) * 0.45 * amp, c.z + Math.cos(t * 0.37 + p) * 0.5 * amp));
    h.apply(FP[o.kind || h.kind](t, p)); };
  const airCrowd = (list) => list.map(([o, x, y, z, ry, kind, tum, ex]) => FL(o, x, y, z, ry, kind, tum, ex));
  // the plaza's airborne crowd (centres)
  const AIR = () => [
    [KID(0), -6, 9.5, 1, 0.5, 'star', 0, 'joy'], [KID(1), 6, 12, -4, -0.6, 'swim', 0, 'laugh'], [FOLK(2), -12, 14, -7, 0.7, 'sitair', 0, 'happy'], [FOLK(3), 10, 8.5, 3, -0.4, 'float', 0.35, 'wow'],
    [KID(2), 2, 16.5, -10, 0.2, 'tuck', 1.6, 'joy'], [FOLK(5), -3, 20, -16, 0.1, 'star', 0, 'joy'], [FOLK(6), 14, 17, -13, -0.6, 'float', 0, 'happy'], [KID(3), -15, 7.5, 5, 0.9, 'swim', 0, 'joy'],
    [FOLK(8), 6, 23, -20, -0.2, 'sitair', 0.2, 'happy'], [KID(4), -9, 25, -21, 0.3, 'float', 0.6, 'wow'], [FOLK(10), 17, 11, -1, -1.0, 'star', 0, 'joy'], [FOLK(11), -18, 18, -3, 0.8, 'float', 0, 'laugh'],
    [FOLK(12), 1, 28, -24, 0.0, 'star', 0.15, 'joy'], [KID(5), 12, 21, -6, -0.3, 'tuck', 1.1, 'joy'] ];
  // dogs: floating, grumpy brows
  const doggo = (colr, x, y, z, ry) => { const d = dog(colr, false); d.rotation.order = 'YXZ'; d.position.set(x, y, z); d.rotation.y = ry; E.add(d);
    const bm = mat('#3a2414'); d.userData.brows = [-1, 1].map((s) => { const b = mesh(rbox(0.3, 0.08, 0.08, 0.03), bm); b.position.set(s * 0.22, 0.42, 0.44); b.rotation.z = s * 0.5; d.userData.head.add(b); return b; });
    d.c0 = V(x, y, z); d.ry = ry; d.ph = x * 0.3 + z * 0.17; return d; };
  const dogFly = (d, t, amp = 1, roll = 0) => { const p = d.ph; d.rotation.set(Math.sin(t * 0.7 + p) * 0.3, d.ry + Math.sin(t * 0.4 + p) * 0.3, roll + Math.sin(t * 0.55 + p) * 0.25);
    _o.set(0, 1.1, 0).applyEuler(d.rotation); d.position.set(d.c0.x + Math.sin(t * 0.5 + p) * 0.35 * amp, d.c0.y + Math.sin(t * 0.9 + p) * 0.3 * amp, d.c0.z).sub(_o);
    d.userData.tail.rotation.z = Math.sin(t * 9 + p) * 0.2; };
  // Santa's sleigh: faces +x (reindeer in front), sack at userData.sack
  const sleighRig = (s = 1.6, o = {}) => { const g = new T.Group(); g.rotation.order = 'YXZ'; const sl = sleigh(); g.add(sl); const sack = sl.children[sl.children.length - 1]; const rds = [];
    for (const [x, z] of [[4.4, -0.7], [4.4, 0.7], [6.9, -0.7], [6.9, 0.7]]) { const r = reindeer(); r.position.set(x, 0.1, z); r.scale.setScalar(0.78); g.add(r); rds.push(r); }
    const reins = []; for (const z of [-0.7, 0.7]) { const c = cable([1.9, 1.1, z * 0.7], [6.4, 1.3, z], { sag: 0.12, color: '#c9a227', r: 0.05 }); g.add(c); reins.push(c); }
    const santa = new E.Human(Object.assign({}, SANTA, { scale: 0.72 })); santa.root.rotation.order = 'YXZ'; santa.place(-0.15, 0.5, 0, Math.PI / 2); santa.apply(E.A.sit()).setExpr('joy'); beard(santa); g.add(santa.root);
    const ps = []; for (let i = 0; i < 4; i++) { const p = gift(['#e23b3b', '#3b7be2', '#2fae62', '#ffd23f'][i], '#ffffff', 0.45); p.position.set(-0.7 + (i % 2) * 0.5, 1.7 + Math.floor(i / 2) * 0.3, (i % 2 ? 0.45 : -0.4)); g.add(p); ps.push(p); }
    g.scale.setScalar(s); E.add(g); g.userData = { rds, santa, sack, ps, reins }; return g; };
  const rigRun = (g, t, rate = 1.8) => g.userData.rds.forEach((r, i) => gallop(r, t * rate, i * 0.13));
  const yawTo = (d) => Math.atan2(-d.z, d.x);   // yaw that turns +x onto direction d
  // after the crash: the sleigh nose-first in the clock face, reindeer splatted on the wall, Santa hanging from the hands
  const QX = (a) => new T.Quaternion().setFromAxisAngle(V(1, 0, 0), a), QY = (a) => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a), QZ = (a) => new T.Quaternion().setFromAxisAngle(V(0, 0, 1), a);
  const wreck = (s) => { const g = new T.Group(); E.add(g);
    const sl = sleigh(); sl.scale.setScalar(1.6); sl.quaternion.copy(QY(Math.PI / 2 + 0.25)).multiply(QZ(-0.5)).multiply(QX(0.3)); sl.position.set(2.9, 23.2, -29.9); g.add(sl);
    const sack = sl.children[sl.children.length - 1];
    const rds = [[-3.6, 24.8, 0.5], [4.4, 18.6, -0.9], [-3.4, 17.8, 2.6], [0.6, 26.6, -2.2]].map(([x, y, a]) => { const r = reindeer(); r.scale.setScalar(1.3); r.quaternion.copy(QZ(a)).multiply(QX(Math.PI / 2)); r.position.set(x, y, -32.75); g.add(r);
      r.userData.legs.forEach((l, i) => { l.rotation.z = (i < 2 ? 1 : -1) * 0.9; }); return r; });
    const sa = new E.Human(Object.assign({}, SANTA)); sa.root.rotation.order = 'YXZ'; sa.base = SANTA.scale; beard(sa); g.add(sa.root);
    s.wk = { g, sl, sack, rds, sa }; return s.wk; };
  const santaHang = (sa, t) => { sa.root.rotation.set(0, Math.sin(t * 2.2) * 0.12, Math.sin(t * 1.7) * 0.08); sa.apply({ armLx: -176, armRx: -176, armLz: -6, armRz: 6, legLx: Math.sin(t * 7) * 25, legRx: -Math.sin(t * 7) * 25 });
    sa.setExpr(Math.floor(t * 6) % 2 ? 'scared' : 'shocked'); sa.root.position.set(0, 21.5 - 5.3 * sa.base, -32.3); };
  // the sleigh's dive (from the south-east sky into the clock face)
  const SP0 = V(330, 170, 470), SPM = V(70, 70, 130), SP1 = V(0.6, 21.8, -31.6);
  const tDive0 = S('but') - 0.3, tHit = W('crash', 1) + 0.02;
  const sleighAt = (t) => { const u = clamp((t - tDive0) / (tHit - tDive0)), k = 1 - Math.pow(1 - u, 1.6) * (1 - u * 0.3); const a = SP0.clone().lerp(SPM, k), b = SPM.clone().lerp(SP1, k); return a.lerp(b, k); };
  const sleighDir = (t) => sleighAt(t + 0.02).sub(sleighAt(t - 0.02)).normalize();
  // gold ribbon: a chain of thin segments along a smooth curve through pts
  const ribbon = (n = 70, colr = '#ffd54a', w = 0.16) => { const g = new T.Group(); const m = mat(colr, { emissive: colr, emissiveIntensity: 0.3, roughness: 0.4 }); const segs = [];
    for (let i = 0; i < n; i++) { const s = new T.Mesh(box(w, 1, 0.06), m); s.castShadow = false; g.add(s); segs.push(s); } E.add(g);
    const d = new T.Vector3(), pr = new T.Vector3(), pn = new T.Vector3();
    g.userData.set = (pts) => { const cv = new T.CatmullRomCurve3(pts); cv.getPoint(0, pr);
      for (let i = 0; i < n; i++) { cv.getPoint((i + 1) / n, pn); const s = segs[i]; s.position.copy(pr).add(pn).multiplyScalar(0.5); d.copy(pn).sub(pr); const Ln = d.length();
        s.scale.set(1, Ln + 0.03, 1); if (Ln > 1e-5) s.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / Ln)); pr.copy(pn); } };
    return g; };
  const GC = [['#e8313f', '#ffd54a'], ['#2f6fd6', '#ffffff'], ['#2fae62', '#ff5fa2'], ['#ffd23f', '#e8313f'], ['#a66bff', '#ffd54a'], ['#ff8a3d', '#ffffff'], ['#4fd1c5', '#e8313f'], ['#ff5fa2', '#ffffff'], ['#7ee081', '#a66bff'], ['#ffffff', '#e8313f']];
  const gifts = (n = 10, s = 1.0) => Array.from({ length: n }, (_, i) => { const g = gift(GC[i % GC.length][0], GC[i % GC.length][1], s * (0.85 + (i % 3) * 0.15)); g.rotation.order = 'YXZ'; E.add(g); return g; });
  // the floating chain of presents above the square: i = 0 is the top; top height H0, lowest present ~H0 - 2.4*(n-1)
  const CH = V(0.5, 0, 2.5);
  const chainPos = (i, t, H0, n = 10, sway = 1) => { const sp = Math.min(2.35, Math.max(0.9, (H0 - 4.5) / (n - 1))); return V(CH.x + Math.sin(i * 0.9 + t * 0.7) * 1.6 * sway + (n - 1 - i) * 0.06, H0 - i * sp, CH.z - 3.5 + i * 0.6 + Math.cos(i * 0.6 + t * 0.5) * 1.0 * sway); };
  const setChain = (gs, rb, t, H0, end, sway = 1) => { const n = gs.length, pts = [];
    gs.forEach((g, i) => { const p = chainPos(i, t, H0, n, sway); g.position.copy(p); g.rotation.set(Math.sin(t * 0.8 + i) * 0.3, t * 0.4 + i, Math.cos(t * 0.6 + i) * 0.3); pts.push(p.clone().add(V(0, 1.05 * g.scale.x, 0))); });
    const last = pts[pts.length - 1]; pts.push(V(lerp(last.x, end.x, 0.5) + Math.sin(t * 1.3) * 0.5 * sway, lerp(last.y, end.y, 0.5), lerp(last.z, end.z, 0.5)), end.clone()); rb.userData.set(pts); };
  const hands = (h) => { h.root.updateMatrixWorld(true); const a = V(0, 0, 0), b = V(0, 0, 0); h.armL.userData.hand.getWorldPosition(a); h.armR.userData.hand.getWorldPosition(b); return a.add(b).multiplyScalar(0.5); };
  const PULL = (t, k = 1) => ({ lean: -22 * k + Math.sin(t * 9) * 2, armLx: -158, armRx: -146, armLz: 6, armRz: -6, legLx: -26 * k, legRx: 24 * k, bob: -0.2 * k, headX: -14 });
  const footprints = (x0, x1, z, step = 0.9) => { const m = mat('#c4d2e8', { roughness: 1 }); for (let x = x0, i = 0; x < x1; x += step, i++) { const f = mesh(new T.CircleGeometry(0.32, 12), m, { cast: false }); f.rotation.x = -Math.PI / 2; f.scale.set(1, 1.5, 1); f.position.set(x, 0.035, z + (i % 2 ? 0.35 : -0.35)); E.add(f); } };
  const twinkle = (t) => { BULBS.forEach((m, i) => { m.emissiveIntensity = 1.15 + 0.55 * Math.sin(t * 4.2 + i * 1.9); }); setTreeLights(C.tree, 1, t); };
  const clockTime = (hh, mm, spin = 0) => { const th = -((hh % 12) + mm / 60) / 12 * Math.PI * 2, tm = -(mm / 60) * Math.PI * 2; C.tower.userData.hands.forEach((H, i) => { H.hh.rotation.z = th - spin * 0.08 * (i ? 0 : 1); H.mh.rotation.z = tm - spin * (i ? 0 : 1); }); };

  // ---------------- story clock ----------------
  const TG = W('hook', 7) - 0.08;           // gravity turns off (the hook)
  const TON = W('back', 1) + 0.12;           // gravity back on
  const TFALL = EN('back') + 0.05;           // ... and everyone drops
  const AL = [W('almost', 0), W('almost', 1), W('almost', 2)];
  const LOOKAT = (t) => t >= S('final') ? ['day', 'day', 0] : (t >= S('crash') && t < S('got')) ? ['night', 'night', 0] : ['bright', 'bright', 0];

  const shots = [];
  const add = (at, name, enter, update, extra = {}) => shots.push(Object.assign({ at, name,
    enter: (E, s) => { E.setEnv('snowbury'); s.f = {}; s.fp = s.fp || [0, 0, 0]; clockTime(11, 59); C.tower.userData.bell.rotation.set(0, 0, 0); enter && enter(E, s); },
    update: (E, lt, t, s) => { const [a, b, k] = LOOKAT(t); look(a, b, k); const day = a === 'day'; for (const p of E.points) p.intensity = 0;
      C.night.visible = !day; C.glows.visible = !day; WIN.emissiveIntensity = day ? 0.25 : 0.9; LAMPGLASS.emissiveIntensity = day ? 0.3 : 1.2; CLOCKMAT.emissiveIntensity = day ? 0.15 : 0.55;
      twinkle(t); if (t < S('crash')) clockTime(11, 59 + clamp((t - TG) / 60)); E.focus(...s.fp); update(E, lt, t, s);
      C.dome.position.copy(E.camera.position); C.night.position.copy(E.camera.position);
      C.moon.position.copy(MOONDIR).multiplyScalar(600); C.moon.scale.setScalar(30); C.moon.lookAt(E.camera.position); C.moonGlow.position.copy(C.moon.position); C.moonGlow.scale.setScalar(110); } }, extra));

  const HS = V(0, 0, 6);   // Huss's spot in the square

  // ===================================================================== 1. the rule (gravity switches off)
  add('hook', 'hook', (E, s) => { s.fp = [0, 4, 4];
    const G = [[FOLK(1), -7, 2, 0.4], [KID(0), -3.5, 7.5, 0.2], [FOLK(4), 3.5, 0.5, -0.3], [KID(1), 8, 6, -0.5], [FOLK(7), -12, -5, 0.6], [KID(2), 0.5, -4, 0.1], [FOLK(9), 11, -3, -0.6], [LISA, -9.5, 9, 0.7], [KID(3), 5.5, 10.5, -0.2], [FOLK(13), -1.5, -10, 0.2], [FOLK(14), 14, 4, -0.9], [KID(4), -15, 4, 0.9]];
    s.g = G.map(([o, x, z, ry], i) => { const h = FL(o, x, 0, z, ry, ['star', 'float', 'swim', 'star', 'float', 'tuck'][i % 6], i % 6 === 5 ? 1.4 : 0, ['joy', 'wow', 'laugh', 'joy'][i % 4]); h.up = 6 + ((i * 7) % 12) * 1.1; h.d = (i % 5) * 0.05; return h; });
    s.h = huss(HS.x + 4.5, HS.z + 6.5, 2, 26); s.dog = doggo('#c8894e', -4.5, 0, 12, 0.5); s.tz = TG; for (const h of s.g) puff(TG + h.d, V(h.c0.x, 0, h.c0.z), 6, 2.2, 0.8, 0.9); puff(TG + 0.1, V(-4.5, 0, 12), 6, 2, 0.7, 0.9); },
    (E, lt, t, s) => {
      mv({ pos: [2, 3.0, 27], look: [0, 9.5, -8], fov: 54 }, { pos: [2, 3.8, 23], look: [0, 12.5, -10], fov: 54 }, lt / 2.9);
      s.g.forEach((h, i) => { const k = easeOut(clamp((t - TG - h.d) / 1.5)); if (k <= 0) { h.root.rotation.set(0, h.ry, 0); h.root.position.set(h.c0.x, 0, h.c0.z); h.apply(E.A.idle(t, i)); h.setExpr('happy'); return; }
        h.c0.y = 2.6 * h.base + k * h.up + Math.max(0, t - TG - 1.5) * 0.4; fly(h, t, k); h.setExpr(h.ex); });
      const kd = easeOut(clamp((t - TG - 0.1) / 1.5)); s.dog.c0.y = 1.1 + kd * 5; dogFly(s.dog, t, kd, kd * 2.6);
      s.h.apply(t < TG ? E.A.idle(t) : Object.assign(E.A.idle(t), { headX: -22 })); s.h.setExpr(t < TG ? 'happy' : 'wow');
      if (t > TG) lbl('GRAVITY: OFF', 0.5, 0.14, { size: 104, color: CY, scale: pop(t, TG), strokeColor: '#101a3a' });
    });
  // ===================================================================== 2. the landing pad
  add('why', 'why', (E, s) => { s.fp = [FT.PAD.x, FT.PADY, FT.PAD.z];
    s.m = FL(MARSHAL, FT.PAD.x + 2.2, FT.PADY + 3.6, FT.PAD.z + 2.0, 0.15, 'float', 0, 'happy');
    s.w = [0, 1].map(() => { const w = mesh(cyl(0.12, 0.12, 1.5, 8), mat('#ff8a1f', { emissive: '#ff6a00', emissiveIntensity: 1.6 })); return w; }); hold(s.m, s.w[0], 1, [0, -0.7, 0]); hold(s.m, s.w[1], -1, [0, -0.7, 0]);
    s.a = airCrowd(AIR().slice(0, 8)); },
    (E, lt, t, s) => { mv({ pos: [FT.PAD.x - 1, 21, FT.PAD.z + 19], look: [FT.PAD.x - 1, 12.5, FT.PAD.z - 6], fov: 58 }, { pos: [FT.PAD.x - 2, 20, FT.PAD.z + 16.5], look: [FT.PAD.x - 1.5, 12.8, FT.PAD.z - 7], fov: 58 }, lt / 2.0);
      fly(s.m, t, 0.5); const w = Math.sin(t * 7); s.m.apply({ armLx: -10, armRx: -10, armLz: -100 - w * 35, armRz: 100 - w * 35, legLx: 10, legRx: -8 }); s.m.setExpr(Math.floor(t * 3) % 2 ? 'happy' : 'joy');
      s.a.forEach((h) => fly(h, t)); });
  // ===================================================================== 3. backflips over the houses
  add('flips', 'flips', (E, s) => { s.fp = [-14, 12, 27];
    s.k = [[KID(1), -16.9, 15.4, 27.5, 0], [KID(3), -14.5, 17.4, 26.6, 1.7], [KID(0), -12.1, 15.0, 27.5, 3.3]].map(([o, x, y, z, ph]) => { const h = FL(o, x, y, z, Math.PI / 2, 'tuck', 0, 'joy'); h.ph2 = ph; return h; });
    s.a = airCrowd([[FOLK(3), -21, 11.5, 19, 2.3, 'star', 0, 'wow']]); },
    (E, lt, t, s) => { mv({ pos: [-14.0, 12.0, 10.6], look: [-14.5, 15.4, 27], fov: 56 }, { pos: [-14.2, 12.4, 12.2], look: [-14.5, 15.8, 27], fov: 56 }, lt / 1.7);
      s.k.forEach((h, i) => { const a = -(t * 6.6 + h.ph2); h.root.rotation.set(a, h.ry, 0); placeC(h, V(h.c0.x, h.c0.y + Math.sin(t * 3.3 + h.ph2) * 0.8, h.c0.z), 2.4);
        const op = clamp(Math.abs(Math.sin((t * 6.6 + h.ph2) / 2)) * 1.6 - 0.3); h.apply(op > 0.6 ? FP.tuck() : FP.star(t, h.ph2)); });
      s.a.forEach((h) => fly(h, t)); });
  // ===================================================================== 4. Lisa the dolphin
  add('lisa', 'lisa', (E, s) => { s.fp = [0, 11, -2]; s.l = FL(LISA, 0, 11, -2, Math.PI / 2, 'float', 0, 'joy'); s.a = airCrowd(AIR().slice(5, 12));
    for (let i = 0; i < 9; i++) { const tt = S('lisa') + i * 0.2; const x = lerp(-15, 13, i * 0.2 / 1.85); sparkles(tt, V(x - 1.5, 11 + 2.4 * Math.sin((x + 15) / 28 * Math.PI * 2) + 0.3, -2), 4, 1.2, 0.22, ['#bff6ff', '#ffffff', '#7fe0ff'], 0.1, 0.9); } },
    (E, lt, t, s) => { const k = clamp(lt / 1.85), x = lerp(-15, 13, k), ph = (x + 15) / 28 * Math.PI * 2, y = 11 + 2.4 * Math.sin(ph), sl = Math.atan(2.4 * Math.cos(ph) * Math.PI * 2 / 28);
      s.l.root.rotation.set(Math.PI / 2 - sl, Math.PI / 2, Math.sin(t * 4) * 0.12); placeC(s.l, V(x, y, -2), 2.4);
      s.l.apply({ armLx: -172, armRx: -172, armLz: 4, armRz: -4, legLx: Math.sin(t * 12) * 16, legRx: Math.sin(t * 12) * 16, headX: -20, turn: -55 }); s.l.setExpr('joy');
      E.cam([x - 3.2, y - 1.2, 10.5], [x + 1.2, y + 0.4, -2], { fov: 52 }); s.a.forEach((h) => fly(h, t)); });
  // ===================================================================== 5. Patrick chases his mustache
  add('patrick', 'patrick', (E, s) => { s.fp = [0, 12, -1]; s.p = FL(PATN, -8, 12, -1, Math.PI / 2, 'swim', 0, 'shocked'); s.m = mustache('#8a5a3c', 1.05); E.add(s.m); s.a = airCrowd(AIR().slice(0, 6)); },
    (E, lt, t, s) => { const px = -7 + lt * 2.4, py = 12 + Math.sin(t * 2.2) * 0.5;
      s.p.root.rotation.set(0.55 + Math.sin(t * 4) * 0.06, Math.PI / 2, 0); placeC(s.p, V(px, py, -1)); const sw = Math.sin(t * 6);
      s.p.apply({ armRx: -165 + sw * 14, armLx: -120 - sw * 30, armLz: -20, armRz: 12, legLx: sw * 28, legRx: -sw * 28, headX: -24, headY: -38, turn: -22 }); s.p.setExpr(t < S('patrick') + 0.9 ? 'shocked' : 'determined');
      const mx = px + 2.6 + Math.sin(t * 2.6) * 0.5, my = py + 1.9 + Math.sin(t * 4.1) * 0.45; s.m.position.set(mx, my, -0.4); s.m.rotation.set(Math.sin(t * 9) * 0.35, -0.2 + Math.sin(t * 2) * 0.3, Math.sin(t * 5) * 0.25);
      s.m.children.forEach((c, i) => { if (i % 2 === 0) c.rotation.z = (i ? 1 : -1) * (0.18 + Math.sin(t * 16) * 0.35); });
      E.cam([px + 0.8, py + 0.5, 13.2], [px + 0.8, py + 0.9, -1.0], { fov: 50 }); s.a.forEach((h) => fly(h, t)); });
  // ===================================================================== 6. the dogs
  add('dogs', 'dogs', (E, s) => { s.fp = [44, 9, -10]; s.d = [doggo('#c8894e', 44.5, 8.6, -9.5, 0.4), doggo('#f4f0e6', 47.6, 10.6, -11.5, -0.5), doggo('#4a3a32', 40.8, 11.2, -12.5, 0.9)];
    s.a = airCrowd([[KID(2), 50, 14, -14, -0.6, 'star', 0, 'laugh']]); },
    (E, lt, t, s) => { const k = easeInOut(clamp((t - W('dogs', 4) + 0.15) / 0.5));
      E.cam([lerp(42.5, 43.6, k), lerp(9.4, 9.1, k), lerp(3.5, -2.2, k)], [lerp(44, 44.4, k), lerp(9.6, 8.9, k), -10], { fov: 48 });
      s.d.forEach((d, i) => { dogFly(d, t, 1, i === 1 ? Math.PI + Math.sin(t * 0.8) * 0.3 : 0); d.userData.brows.forEach((b) => { b.position.y = 0.42 - (t > W('dogs', 4) ? 0.05 : 0); }); });
      s.a.forEach((h) => fly(h, t)); });
  // ===================================================================== 7. Grandma knits upside down
  add('gran', 'gran', (E, s) => { s.fp = [-30, 9, 21]; s.g = FL(GRAN, -30, 10, 20.5, 2.64, 'float', 0, 'happy');
    s.n = [0, 1].map((i) => { const n = mesh(cyl(0.05, 0.05, 1.3, 6), mat('#c9ced8', { metalness: 0.4 })); return hold(s.g, n, i ? 1 : -1, [0, -0.2, 0.2]); });
    s.n[0].rotation.x = 0.9; s.n[1].rotation.x = 0.9;
    s.sc = mesh(rbox(0.55, 0.8, 0.1, 0.04), mat('#ff5a5a')); E.add(s.sc); s.y = mesh(sphere(0.5, 16, 12), mat('#ff5a5a')); E.add(s.y); s.yt = ribbon(24, '#ff5a5a', 0.05);
    s.cat = null; },
    (E, lt, t, s) => { const g = s.g; g.root.rotation.set(0.15, g.ry + Math.sin(t * 0.5) * 0.15, Math.PI + Math.sin(t * 0.7) * 0.1); placeC(g, V(-30, 10 + Math.sin(t * 1.3) * 0.3, 20.5));
      const kn = Math.sin(t * 10); g.apply({ armLx: -62 + kn * 8, armRx: -62 - kn * 8, armLz: 26, armRz: -26, legLx: 8, legRx: -6, headX: 8 }); g.setExpr(Math.floor(t * 1.7) % 3 === 0 ? 'blink' : 'happy');
      const hc = hands(g); s.sc.position.copy(hc).add(V(0, 0.45, 0)); s.sc.rotation.set(0.2, g.ry, Math.sin(t * 2) * 0.2);
      s.y.position.set(-28.2 + Math.sin(t * 1.1) * 0.3, 12.6 + Math.sin(t * 1.6) * 0.3, 20.8); s.yt.userData.set([hc.clone(), hc.clone().lerp(s.y.position, 0.5).add(V(0.3, 0.6, 0)), s.y.position.clone()]);
      mv({ pos: [-23.0, 8.0, 7.5], look: [-30, 7.6, 20.5], fov: 46 }, { pos: [-23.6, 8.1, 9.0], look: [-30, 7.6, 20.5], fov: 46 }, lt / 1.5); });
  // ===================================================================== 8-9. Huss stays on the ground
  const groundSet = (s) => { s.h = huss(HS.x, HS.z, HS.x, HS.z + 10); s.a = airCrowd([[KID(0), -2.2, 6.4, 1.5, 0.4, 'star', 0, 'joy'], [FOLK(3), 3.2, 6.9, 0.5, -0.4, 'float', 0.35, 'wow'], [KID(1), 0.8, 7.8, -1.5, -0.2, 'swim', 0, 'laugh']].concat(AIR().slice(4, 10))); };
  add('me', 'me', (E, s) => { s.fp = [0, 2, 4]; groundSet(s); },
    (E, lt, t, s) => { mv({ pos: [0.7, 2.9, 13.8], look: [0, 2.0, 2], fov: 52 }, { pos: [0.5, 2.8, 12.6], look: [0, 2.0, 2], fov: 52 }, lt / 1.0);
      s.h.apply(E.A.wave(t)); s.h.setExpr('joy'); s.a.forEach((h) => fly(h, t)); });
  add('dont', 'dont', (E, s) => { s.fp = [0, 2, 4]; groundSet(s); s.tj = W('dont', 2) - 0.12; s.tl = W('dont', 3) + 0.02; puff(s.tl, HS, 12, 2.6, 0.8, 0.9); },
    (E, lt, t, s) => { const up = t > s.tj && t < s.tl ? Math.sin(clamp((t - s.tj) / (s.tl - s.tj)) * Math.PI) * 0.45 : 0; s.h.root.position.y = up;
      const crouch = t > s.tj - 0.15 && t < s.tj ? 1 : 0, land = t > s.tl && t < s.tl + 0.25 ? 1 - (t - s.tl) / 0.25 : 0;
      s.h.apply(Object.assign({ squash: 1 - 0.18 * (crouch + land), bob: -0.25 * (crouch + land) }, up > 0 ? { armLz: -150, armRz: 150 } : E.A.idle(t))); s.h.setExpr(t < s.tj ? 'determined' : t < s.tl ? 'strain' : 'unimpressed');
      E.cam([3.2 + shake(t, s.tl, 0.3, 0.3), 2.6, 12.0], [0, 2.2, 4.5], { fov: 50 }); s.a.forEach((h) => fly(h, t)); });
  // ===================================================================== 10-12. Grandma's fruitcake
  const ST = FT.STALL;
  const granStall = (s) => { s.g = P(GRAN, ST.x + 0.8, ST.z - 1.7, ST.x + 0.8, ST.z + 10); s.g.root.position.y = 0.6; };
  add('cake', 'cake', (E, s) => { s.fp = [ST.x, 3, ST.z]; granStall(s); s.c = fruitcake(1.15); E.add(s.c); sparkles(W('cake', 6) + 0.05, V(ST.x + 0.8, 4.6, ST.z + 0.2), 22, 3.2, 0.34); s.a = airCrowd([[FOLK(5), ST.x - 7, 9, ST.z + 2, 0.4, 'float', 0, 'happy']]); },
    (E, lt, t, s) => { mv({ pos: [ST.x + 0.6, 3.5, ST.z + 12.6], look: [ST.x + 0.6, 3.9, ST.z], fov: 46 }, { pos: [ST.x + 0.6, 3.5, ST.z + 10.8], look: [ST.x + 0.6, 3.85, ST.z], fov: 46 }, lt / 2.6);
      s.g.root.position.y = 0.6 + Math.sin(t * 1.6) * 0.15; const lift = ramp(t, W('cake', 6) - 0.2, 0.3);
      s.g.apply({ armLx: -80 - lift * 40, armRx: -80 - lift * 40, armLz: 22, armRz: -22, headX: -4 }); s.g.setExpr(lift > 0.5 ? 'joy' : 'happy');
      s.c.position.set(ST.x + 0.8, s.g.root.position.y + 2.15 + lift * 0.35, ST.z - 0.45); s.c.rotation.y = Math.sin(t * 1.2) * 0.15; s.a.forEach((h) => fly(h, t)); });
  add('only', 'only', (E, s) => { s.fp = [ST.x, 3, ST.z]; granStall(s); s.h = huss(ST.x - 1.6, ST.z + 2.8, ST.x + 3, ST.z + 12); s.sl = hold(s.h, cakeSlice(0.62), 1, [0, -0.05, 0.1]); s.sl.rotation.set(-0.9, 0, 0);
    s.tm = W('only', 6) - 0.05; s.c = fruitcake(1.15); s.c.position.set(ST.x + 0.8, 2.65, ST.z - 0.1); E.add(s.c); },
    (E, lt, t, s) => { mv({ pos: [ST.x - 0.4, 3.0, ST.z + 10.8], look: [ST.x - 0.6, 2.3, ST.z + 1.5], fov: 46 }, { pos: [ST.x - 0.8, 2.9, ST.z + 9.6], look: [ST.x - 1.0, 2.3, ST.z + 1.8], fov: 46 }, lt / 1.4);
      const ch = t > s.tm ? Math.abs(Math.sin((t - s.tm) * 12)) : 0; s.h.apply({ armRx: -128 - ch * 14, armRz: -18, armLz: -6, headX: -6 + ch * 6 }); s.h.setExpr(t > s.tm ? (Math.floor((t - s.tm) * 10) % 2 ? 'joy' : 'happy') : 'joy');
      const bite = clamp((t - s.tm) / 0.6); s.sl.scale.set(0.62 * (1 - bite * 0.35), 0.62, 0.62);
      s.g.root.position.y = 0.6 + Math.sin(t * 1.6) * 0.15; s.g.apply({ armLx: -60, armRx: -60, armLz: 30, armRz: -30 }); s.g.setExpr('joy'); hearts(t, s.tm + 0.1, hp(s.g, 0.8), 4); });
  add('heavy', 'heavy', (E, s) => { s.fp = [ST.x, 3, ST.z + 3.4]; s.g = P(GRAN, ST.x + 2.0, ST.z + 1.8, ST.x - 0.2, ST.z + 6); s.b = balance(); s.b.scale.setScalar(1.15); s.b.position.set(ST.x - 0.2, 1.6, ST.z + 3.4); E.add(s.b);
    const cr = mesh(rbox(2.2, 1.6, 1.5, 0.08), mat('#a0703f')); cr.position.set(ST.x - 0.2, 0.8, ST.z + 3.4); E.add(cr); const cb = mesh(box(2.24, 0.16, 1.54), mat('#6b4426')); cb.position.set(ST.x - 0.2, 0.8, ST.z + 3.4); E.add(cb);
    s.sl = cakeSlice(0.8); s.b.userData.pans[0].add(s.sl); s.sl.position.set(0, -1.22, 0); s.sl.rotation.y = 0.25;
    s.ball = bowlingBall(0.56); E.add(s.ball); s.ts = W('heavy', 2) - 0.08; },
    (E, lt, t, s) => { E.cam([ST.x - 0.2, 3.3, ST.z + 12.4], [ST.x - 0.2, 3.0, ST.z + 3.4], { fov: 56, shake: shake(t, s.ts, 0.35, 0.25), t });
      const k = t < s.ts ? 0 : easeOut(clamp((t - s.ts) / 0.12)), wob = t > s.ts ? Math.sin((t - s.ts) * 30) * 0.04 * Math.exp(-(t - s.ts) * 6) : 0;
      const bm = s.b.userData.beam; bm.rotation.z = (0.46 * k + wob); s.b.userData.pans.forEach((p) => { p.rotation.z = -bm.rotation.z; });
      s.b.updateMatrixWorld(true); const rp = V(0, -1.22 + 0.5, 0); s.b.userData.pans[1].localToWorld(rp);
      if (t < s.ts) { s.ball.position.copy(rp); s.ball.rotation.set(0, 0, 0); } else { const d = t - s.ts, u = (1 - Math.exp(-d * 4)) * 2.2 + d * 0.4; s.ball.position.set(rp.x + u * 0.25, rp.y + u, rp.z + u * 0.1); s.ball.rotation.set(d * 2, d * 1.4, 0); }
      s.g.root.rotation.set(0.1, s.g.root.rotation.y, 0); s.g.root.position.y = 1.0 + Math.sin(t * 1.6) * 0.15; s.g.apply(Object.assign(E.A.float(t, 0.4), { headX: 18 })); s.g.setExpr(t > s.ts ? 'wow' : 'happy');
      lbl('1 SLICE', 0.22, 0.4, { size: 76, color: GOLD, scale: pop(t, W('heavy', 1)), alpha: t > W('heavy', 1) ? 1 : 0 });
      lbl('BOWLING BALL', 0.7, 0.3, { size: 64, color: '#9fc4ff', scale: pop(t, W('heavy', 6)), alpha: t > W('heavy', 6) ? 1 : 0 }); });
  // ===================================================================== 13-15. the whole town flies, Huss walks
  add('fly', 'fly', (E, s) => { s.fp = [0, 8, -4]; s.a = airCrowd(AIR()); s.h = huss(-3, HS.z, 10, HS.z); footprints(-12, -3.2, HS.z); },
    (E, lt, t, s) => { mv({ pos: [27, 31, 40], look: [0, 9, -3], fov: 54 }, { pos: [23, 34, 37], look: [0, 10, -5], fov: 54 }, lt / 1.7);
      s.a.forEach((h) => fly(h, t)); s.h.root.position.x = -3 + lt * 1.6; s.h.apply(E.A.walk(t, 0, 0.8)); s.h.setExpr('neutral'); });
  add('walk', 'walk', (E, s) => { s.fp = [0, 2, 6]; s.h = huss(-1, HS.z, 10, HS.z); footprints(-9, -1.2, HS.z, 0.85);
    s.a = airCrowd([[FOLK(2), -1.7, 6.9, 3.2, 0.3, 'sitair', 0, 'happy'], [KID(1), 1.9, 5.7, 2.4, -0.5, 'star', 0, 'joy'], [FOLK(9), 3.0, 8.0, 0.5, -1.0, 'float', 0, 'happy'], [KID(4), -3.0, 5.4, 1.5, 0.8, 'swim', 0, 'joy']]); s.tt = [0, 1, 2].map((i) => S('walk') + 0.05 + i * 0.27); for (const tt of s.tt) puff(tt, V(-0.2 + (tt - S('walk')) * 1.9, 0, HS.z), 4, 1.2, 0.45, 0.6); },
    (E, lt, t, s) => { const hx = -0.6 + lt * 1.9; s.h.root.position.x = hx; s.h.apply(E.A.walk(t, 0, 0.75)); s.h.setExpr('unimpressed');
      E.cam([hx + 2.4, 1.2, HS.z + 10.2], [hx + 0.6, 2.6, HS.z], { fov: 50, shake: (t % 0.27) < 0.06 ? 0.07 : 0, t }); s.a.forEach((h) => fly(h, t)); });
  add('laugh', 'laugh', (E, s) => { s.fp = [0, 6, 5]; s.h = huss(HS.x, HS.z, HS.x, HS.z - 10);
    s.a = [[FOLK(1), 0], [KID(0), 1], [FOLK(4), 2], [KID(2), 3], [FOLK(7), 4], [LISA, 5], [PAT, 6], [KID(3), 7]].map(([o, i]) => { const a = i / 8 * Math.PI * 2 + 0.3, r = 4.6 + (i % 2) * 1.4;
      const x = HS.x + Math.sin(a) * r, z = HS.z - 0.5 + Math.cos(a) * r, y = 8.5 + (i % 3) * 1.4; const h = FL(o, x, y, z, faceTo(x, z, HS.x, HS.z), 'laugh', 0, 'laugh'); return h; }); },
    (E, lt, t, s) => { E.cam([HS.x + 1.4, 0.9, HS.z + 4.0], [HS.x - 0.3, 7.6, HS.z - 1.5], { fov: 64 });
      s.a.forEach((h, i) => { fly(h, t, 0.6, { pitch: 0.75 }); h.apply(Object.assign(E.A.laughPoint(t, i), { armRx: -60 })); h.setExpr(Math.floor(t * 8 + i) % 2 ? 'laugh' : 'joy'); });
      s.h.apply(Object.assign(E.A.idle(t), { headX: -30 })); s.h.setExpr('sad');
      if (t > W('laugh', 5) - 0.05) lbl('HUSS THE ROCK', 0.5, 0.17, { size: 108, color: '#d8d2c6', strokeColor: '#3a3530', scale: pop(t, W('laugh', 5) - 0.05), rot: -4 }); });
  // ===================================================================== 16-18. Santa comes in too fast
  add('but', 'but', (E, s) => { s.fp = [0, 10, 0]; s.r = sleighRig(1.6); s.a = airCrowd(AIR().slice(0, 6)); s.gl = glowSpr('255,226,150', 10, 0.9); E.add(s.gl);
    for (let i = 0; i < 28; i++) { const tt = S('but') - 0.2 + i * 0.08, q = sleighAt(tt); sparkles(tt, q, 2, 1.5, 0.02 * q.distanceTo(V(0, 3, 0)), ['#fff6c0', '#ffd54a', '#ffffff'], 0, 0.8); } },
    (E, lt, t, s) => { const p = sleighAt(t), d = sleighDir(t); s.r.position.copy(p); s.r.rotation.set(0, yawTo(d), -Math.asin(clamp(d.y, -1, 1)) * 0.8); rigRun(s.r, t, 2.4);
      const cp = V(0, 3, 0), m = MOONDIR.clone().multiplyScalar(600).add(cp); E.cam(cp.toArray(), m.clone().lerp(p, easeInOut(clamp(lt / 1.6)) * 0.85).toArray(), { fov: lerp(52, 40, easeInOut(clamp(lt / 2.0))) });
      s.gl.position.copy(p); s.gl.scale.setScalar(4 + p.distanceTo(cp) * 0.11);
      s.a.forEach((h) => fly(h, t)); stamp(t, W('but', 6), 'TOO FAST!', { y: 0.3 }); if (lt > 0.8) E.overlay.speed = clamp((lt - 0.8) / 1.0) * 0.6; });
  add('santa', 'santa', (E, s) => { s.r = sleighRig(1.6); s.tw = W('santa', 3) - 0.08; },
    (E, lt, t, s) => { const p = sleighAt(t), d = sleighDir(t); s.r.position.copy(p); s.r.rotation.set(0, yawTo(d), -Math.asin(clamp(d.y, -1, 1)) * 0.8); rigRun(s.r, t, 2.6); s.fp = [p.x, p.y, p.z];
      const sa = s.r.userData.santa, whoa = t >= s.tw; sa.apply(whoa ? Object.assign(E.A.sit(), { armLx: -150 + Math.sin(t * 18) * 25, armRx: -150 - Math.sin(t * 18) * 25, armLz: -25, armRz: 25, lean: -10 }) : Object.assign(E.A.sit(), { armRx: -60, armLx: -50, lean: Math.sin(t * 8) * 6 }));
      sa.setExpr(whoa ? (Math.floor(t * 8) % 2 ? 'scared' : 'shocked') : (Math.floor(t * 7) % 2 ? 'laugh' : 'joy'));
      s.r.updateMatrixWorld(true); const head = hp(sa, 0.2);
      if (!whoa) { const c = V(4.6, 3.2, 3.2).applyQuaternion(s.r.quaternion).multiplyScalar(1.6).add(p); E.cam(c.toArray(), head.toArray(), { fov: 46 }); }
      else { const c = V(-4.5, 6, 2.2).applyQuaternion(s.r.quaternion).multiplyScalar(1.6).add(p); E.cam(c.toArray(), FT.CLOCK.toArray(), { fov: 52, shake: 0.12, t }); E.overlay.speed = 0.8; } });
  add('crash', 'crash', (E, s) => { s.fp = [0, 18, -30]; s.r = sleighRig(1.6); wreck(s); s.a = airCrowd(AIR().slice(3, 8));
    s.snowfall = []; for (let i = 0; i < 26; i++) { const sb = mesh(sphere(0.25 + (i % 3) * 0.1, 8, 6), mat('#ffffff')); sb.visible = false; E.add(sb); s.snowfall.push(sb); }
    puff(tHit, V(0, 21.5, -31.8), 22, 6, 1.6, 1.4); sparkles(tHit, V(0, 23.5, -31.5), 16, 4, 0.36, ['#ffd54a', '#ffffff'], 0.6, 1.0); },
    (E, lt, t, s) => { const hit = t >= tHit, sh = shake(t, tHit, 0.6, 0.9);
      E.cam([6 + sh, 15 + sh * 0.5, -8], [0.5, 21.5, -32], { fov: 56 }); E.overlay.flash = t > tHit && t < tHit + 0.15 ? 0.55 * (1 - (t - tHit) / 0.15) : 0;
      s.r.visible = !hit; s.wk.g.visible = hit; if (hit) santaHang(s.wk.sa, t);
      if (!hit) { const p = sleighAt(t), d = sleighDir(t); s.r.position.copy(p); s.r.rotation.set(0, yawTo(d), -Math.asin(clamp(d.y, -1, 1)) * 0.8); rigRun(s.r, t, 2.8); }
      clockTime(11, 59, hit ? (t - tHit) * 40 * Math.exp(-(t - tHit) * 0.8) : 0); C.tower.userData.bell.rotation.z = hit ? Math.sin((t - tHit) * 7) * 0.5 * Math.exp(-(t - tHit) * 1.2) : 0;
      s.snowfall.forEach((b, i) => { const d = t - tHit - (i % 7) * 0.05; b.visible = d > 0; if (d > 0) b.position.set(((i * 7) % 11) - 5, 26.6 - d * d * 9 - (i % 4), -33 + (i % 3) * 0.5); });
      s.a.forEach((h) => fly(h, t)); });
  // ===================================================================== 19-21. presents everywhere
  add('presents', 'presents', (E, s) => { s.fp = [0, 22, -30]; wreck(s); s.tb = W('presents', 2) - 0.06; s.g = gifts(14, 1.0);
    s.v = s.g.map((g, i) => { const a = i / 14 * Math.PI * 2; return V(Math.cos(a) * (3 + (i % 3)), 2.5 + Math.sin(a) * 3 + (i % 4), 4 + (i % 5) * 1.2); });
    confetti(s.tb, V(-0.2, 24.2, -30.6), 30, 6); puff(s.tb, V(-0.2, 24.2, -30.6), 10, 4, 1.2, 1.0); },
    (E, lt, t, s) => { mv({ pos: [7.5, 18.5, -17.5], look: [0, 22.5, -31.5], fov: 54 }, { pos: [8.5, 18.0, -15.5], look: [0, 23.5, -30.5], fov: 54 }, lt / 1.8);
      clockTime(11, 59, 30 + (t - tHit) * 4); santaHang(s.wk.sa, t);
      s.wk.g.updateMatrixWorld(true); const sp = V(0, 0, 0); s.wk.sack.getWorldPosition(sp); s.wk.sack.visible = t < s.tb; s.wk.sack.scale.set(1, 1.2, 1).multiplyScalar(1 + clamp((t - s.tb + 0.25) / 0.25) * 0.35);
      s.g.forEach((g, i) => { const d = Math.max(0, t - s.tb), k = (1 - Math.exp(-d * 1.8)) / 1.8; g.visible = t >= s.tb; g.position.copy(sp).addScaledVector(s.v[i], k).add(V(0, d * 0.8, 0)); g.rotation.set(d * (1 + i % 3), d * 1.3 + i, d * 0.7); }); });
  add('up', 'up', (E, s) => { s.fp = [0, 24, -18]; wreck(s); s.wk.sack.visible = false; s.g = gifts(10, 1.0); s.rb = ribbon(90); },
    (E, lt, t, s) => { mv({ pos: [6, 14, -4], look: [0, 22, -22], fov: 58 }, { pos: [5.5, 15, -2], look: [0, 33, -20], fov: 58 }, lt / 1.15);
      const n = s.g.length; s.g.forEach((g, i) => { const p = V(Math.sin(i * 0.9 + t * 0.7) * 2.2, 25 + (n - 1 - i) * 2.4 + lt * 3.2, -27 + (n - 1 - i) * 1.0 + Math.cos(i * 0.6) * 1.2); g.position.copy(p); g.rotation.set(Math.sin(t + i) * 0.4, t * 0.6 + i, 0.2); });
      const pts = s.g.slice().reverse().map((g) => g.position.clone().add(V(0, 1.05, 0))); pts.unshift(V(1.0, 16, -20)); s.rb.userData.set(pts.reverse().concat([V(1.5, 10, -12)]));
      clockTime(11, 59, 34); santaHang(s.wk.sa, t); });
  add('nobody', 'nobody', (E, s) => { s.fp = [0, 15, 0]; s.g = gifts(10, 1.0); s.rb = ribbon(90);
    s.a = airCrowd([[KID(1), 2.4, 13.0, 1.5, Math.PI - 0.2, 'reach', 0, 'strain'], [LISA, -3.4, 15.5, 0.0, 2.6, 'float', 1.8, 'scared'], [PAT, 5.5, 16.5, -2.5, -2.2, 'swim', 0, 'determined'], [FOLK(4), -5.0, 11.5, 1.5, 2.0, 'swim', 0, 'strain'], [KID(3), 0.5, 18.5, -4.5, 3.0, 'reach', 0.4, 'strain'], [FOLK(11), -1.5, 10.5, 5.0, 2.5, 'panic', 0, 'scared']]); },
    (E, lt, t, s) => { mv({ pos: [4.5, 12.2, 13.5], look: [0, 16.5, -1], fov: 56 }, { pos: [3.8, 12.8, 12.0], look: [0, 17.5, -1.5], fov: 56 }, lt / 2.4);
      setChain(s.g, s.rb, t, 35, V(0.6, 2.4, HS.z - 1.0)); s.a.forEach((h, i) => { if (h.kind === 'reach') { h.c00 = h.c00 || h.c0.clone(); h.c0.set(h.c00.x + lt * (i ? -0.5 : 0.7), h.c00.y - lt * 0.35, h.c00.z); } fly(h, t); }); });
  // ===================================================================== 22-25. except me: the ribbon, almost, almost, almost
  add('except', 'except', (E, s) => { s.fp = [0, 2.5, 6]; s.h = huss(HS.x, HS.z, HS.x - 1.5, HS.z - 8); s.g = gifts(10, 1.0); s.rb = ribbon(90);
    s.a = airCrowd([[KID(0), -1.8, 6.2, 12.5, 2.8, 'star', 0, 'joy'], [FOLK(3), 3.6, 7.4, 13.5, -2.8, 'float', 0, 'happy'], [LISA, 0.8, 8.6, 15.5, 3.1, 'swim', 0, 'joy'], [KID(3), 3.0, 5.2, 10.5, -2.9, 'sitair', 0, 'laugh'], [FOLK(9), -2.6, 9.2, 17, 2.9, 'star', 0, 'joy']]); },
    (E, lt, t, s) => { mv({ pos: [HS.x - 1.0, 2.4, HS.z - 6.5], look: [HS.x, 2.1, HS.z], fov: 50 }, { pos: [HS.x - 0.8, 2.4, HS.z - 5.6], look: [HS.x, 2.15, HS.z], fov: 50 }, lt / 1.2);
      s.h.apply(Object.assign(E.A.idle(t), { headX: -34 })); s.h.setExpr('determined');
      setChain(s.g, s.rb, t, 31, V(HS.x - 0.5 + Math.sin(t * 1.7) * 0.35, 3.4, HS.z - 1.2)); s.a.forEach((h) => fly(h, t)); });
  add('grab', 'grab', (E, s) => { s.fp = [0, 4, 5]; s.h = huss(HS.x, HS.z, HS.x - 1.5, HS.z - 8); s.g = gifts(10, 1.0); s.rb = ribbon(90); s.tg = W('grab', 1) + 0.05; s.tp = W('grab', 6) - 0.05; },
    (E, lt, t, s) => { E.cam([HS.x + 3.4, 3.2, HS.z - 4.8], [HS.x - 0.2, 2.2, HS.z + 0.4], { fov: 50 });
      const g = t > s.tg, pl = ramp(t, s.tp, 0.25);
      s.h.apply(g ? PULL(t, pl) : Object.assign(E.A.idle(t), { headX: -30, armRx: -60 })); s.h.setExpr(g ? (pl > 0.3 ? 'strain' : 'determined') : 'determined');
      const end = g ? hands(s.h) : V(HS.x - 0.5 + Math.sin(t * 1.7) * 0.35, 3.4, HS.z - 1.2); setChain(s.g, s.rb, t, 31, end, g ? 0.6 : 1); });
  // almost: the presents nearly lift Huss off the ground
  const LIFT = (t) => { let y = 0; AL.forEach((ta, i) => { const d = t - ta + 0.18; if (d > 0 && d < 0.62) y = Math.max(y, Math.sin(d / 0.62 * Math.PI) * [0.35, 0.7, 1.1][i]); }); return y; };
  const almostSet = (s) => { s.h = huss(HS.x, HS.z, HS.x - 1.5, HS.z - 8); s.g = gifts(10, 1.0); s.rb = ribbon(90); s.a = airCrowd(AIR().slice(0, 7)); };
  const almostUpd = (E, t, s, H0) => { const y = LIFT(t); s.h.root.position.y = y; s.h.apply(Object.assign(PULL(t, 1), y > 0.05 ? { legLx: -8 + Math.sin(t * 20) * 20, legRx: 8 - Math.sin(t * 20) * 20, lean: -8 } : {}));
    s.h.setExpr(y > 0.25 ? 'scared' : 'strain'); setChain(s.g, s.rb, t, H0, hands(s.h), 0.5); s.a.forEach((h) => fly(h, t)); };
  const HAL = (t) => lerp(31, 24, ramp(t, AL[0] - 0.1, 0.4)) - lerp(0, 6, ramp(t, AL[1] - 0.1, 0.4)) - lerp(0, 5, ramp(t, AL[2] + 0.4, 0.6));
  add('almost', 'almostA', (E, s) => { s.fp = [0, 3, 5]; almostSet(s); },
    (E, lt, t, s) => { E.cam([HS.x + 3.0, 3.0, HS.z - 4.4], [HS.x - 0.1, 2.0, HS.z + 0.3], { fov: 50 }); almostUpd(E, t, s, HAL(t) + Math.sin(t * 2) * 0.5); });
  add(AL[0] - 0.2, 'almostB', (E, s) => { s.fp = [0, 8, 4]; almostSet(s); },
    (E, lt, t, s) => { E.cam([HS.x + 13, 9.5, HS.z + 13.5], [HS.x - 0.5, 10.5, HS.z - 2], { fov: 60 }); almostUpd(E, t, s, HAL(t)); });
  add(AL[1] - 0.2, 'almostC', (E, s) => { s.fp = [0, 3, 5]; almostSet(s); },
    (E, lt, t, s) => { E.cam([HS.x - 1.8, 0.9, HS.z + 3.8], [HS.x + 0.2, 4.6, HS.z - 1.0], { fov: 58, shake: 0.05, t }); almostUpd(E, t, s, HAL(t)); });
  add(AL[2] - 0.2, 'almostD', (E, s) => { s.fp = [0, 8, 4]; almostSet(s); },
    (E, lt, t, s) => { mv({ pos: [HS.x + 11, 8.5, HS.z + 12.5], look: [HS.x - 0.5, 9.5, HS.z - 2], fov: 60 }, { pos: [HS.x + 9, 7, HS.z + 11], look: [HS.x - 0.5, 7.5, HS.z - 2], fov: 58 }, lt / 1.4); almostUpd(E, t, s, HAL(t)); });
  // ===================================================================== 25. every present back down
  const PILE = (n = 18) => { const out = []; let i = 0; for (let row = 0; row < 4; row++) { const m = 5 - row; for (let j = 0; j < m && i < n; j++, i++) out.push(V(HS.x + 2.4 + (j - (m - 1) / 2) * 1.25 + (row % 2) * 0.2, row * 1.0, HS.z - 2.4 + (j % 2) * 0.5)); } return out; };
  const pileUp = (k = 1) => { const ps = PILE(14), gs = gifts(14, 1.0); gs.forEach((g, i) => { g.position.copy(ps[i]); g.rotation.set(0, (i * 0.7) % 1.2 - 0.6, 0); g.scale.setScalar(0.95); }); return gs; };
  add('got', 'got', (E, s) => { s.fp = [1, 3, 4]; s.h = huss(HS.x, HS.z, HS.x + 1, HS.z + 10); s.pile = pileUp(); s.a = airCrowd(AIR().slice(0, 9).map((r) => (r[5] = 'cheer', r))); sparkles(W('got', 5), V(HS.x + 2.4, 4.4, HS.z - 2), 24, 4, 0.34); },
    (E, lt, t, s) => { mv({ pos: [HS.x + 1.5, 3.4, HS.z + 11.5], look: [HS.x + 1.2, 4.2, HS.z - 1], fov: 52 }, { pos: [HS.x + 1.6, 3.6, HS.z + 10.2], look: [HS.x + 1.2, 4.4, HS.z - 1], fov: 52 }, lt / 1.6);
      s.h.apply({ armLz: -40, armRz: 40, armLx: 15, armRx: 15, legLz: -6, legRz: 6, headX: -6 }); s.h.setExpr(t > W('got', 4) ? 'joy' : 'smirk'); s.a.forEach((h) => { fly(h, t); h.setExpr('joy'); }); });
  // ===================================================================== 26-27. gravity comes back on
  add('back', 'back', (E, s) => { s.fp = [0, 13, 0];
    s.a = airCrowd([[PAT, -2.8, 13.2, 1.0, 0.25, 'star', 0, 'happy'], [LISA, 0.6, 14.6, 1.6, -0.1, 'float', 0, 'happy'], [KID(2), 3.6, 12.8, 0.6, -0.35, 'sitair', 0, 'happy'], [FOLK(6), -6, 16.5, -3, 0.4, 'swim', 0, 'happy'], [KID(4), 6.5, 16, -2.5, -0.5, 'star', 0, 'joy']]); },
    (E, lt, t, s) => { const on = t >= TON, dropK = clamp((t - TFALL) / 0.6);
      E.cam([0.4, 13.4, 9.6 - (on ? 1.2 * ramp(t, TON, 0.25) : 0)], [0.2, 13.6, 0.6], { fov: 50, shake: shake(t, TON, 0.25, 0.2), t }); E.overlay.zoomPunch = on ? 0.06 * (1 - ramp(t, TON, 0.3)) : 0;
      s.a.forEach((h, i) => { if (!on) { fly(h, t); return; } const tf = TON; fly(h, tf, 1); h.root.position.y -= dropK * dropK * 14; h.apply(Object.assign(FP[h.kind](tf, h.ph), { headX: 25 })); h.setExpr('shocked'); });
      if (on) lbl('GRAVITY: ON', 0.5, 0.15, { size: 108, color: RED, strokeColor: '#2a0a10', scale: pop(t, TON) }); });
  const BURY = [[FOLK(1), -7, 2], [KID(0), -3.5, 7.5], [FOLK(4), 3.5, 0.5], [KID(1), 8, 6], [FOLK(7), -12, -5], [KID(2), 0.5, -4], [FOLK(9), 11, -3], [LISA, -9.5, 9], [KID(3), 5.5, 10.5], [FOLK(13), -1.5, -10], [FOLK(14), 14, 4], [KID(4), -15, 4], [PAT, 6.5, -8.5], [FOLK(6), -6, -13]];
  const buried = (s, t0) => { s.b = BURY.map(([o, x, z], i) => { const h = P(o, x, z, x + 1, z + 1); h.tl = t0 + (i % 7) * 0.07; h.dr = drift(1.5 * h.base + 0.5, i + 3); h.dr.position.set(x, 0, z); E.add(h.dr); puff(h.tl, V(x, 0.2, z), 10, 3, 1.0, 1.1); return h; });
    s.gr = P(GRAN, -16, 10, -10, 22); s.grd = drift(1.6, 99); s.grd.position.set(-16, 0, 10); E.add(s.grd);
    s.dg = [doggo('#c8894e', 9.5, 0, 12, 0.4), doggo('#f4f0e6', -5, 0, 13.5, -0.6)]; s.dgd = s.dg.map((d, i) => { const r = drift(1.0, 60 + i); r.position.set(d.c0.x, 0, d.c0.z); E.add(r); return r; }); };
  const buriedUpd = (s, t, t0) => { s.b.forEach((h, i) => { const fall = h.tl - t; const k = clamp((t - h.tl) / 0.12);
      h.root.rotation.set(Math.PI + 0.12 * Math.sin(i), h.root.rotation.y, 0.15 * Math.sin(i * 2));
      const yb = 2.0 * h.base + 0.25; h.root.position.y = fall > 0 ? yb + fall * fall * 40 + fall * 6 : yb; h.dr.scale.setScalar(fall > 0 ? 0.001 : lerp(0.5, 1, easeOut(k)));
      const kick = fall > 0 ? 0 : Math.sin(t * 13 + i) * 22; h.apply({ legLx: kick, legRx: -kick, legLz: -10, legRz: 10, armLz: -150, armRz: 150 }); h.setExpr('shocked'); });
    s.gr.root.rotation.set(0, s.gr.root.rotation.y, 0); s.gr.root.position.y = -0.25; s.gr.apply(Object.assign(E.A.sit(), { armLx: -62 + Math.sin(t * 10) * 8, armRx: -62 - Math.sin(t * 10) * 8, armLz: 26, armRz: -26 })); s.gr.setExpr('happy');
    s.dg.forEach((d, i) => { d.rotation.set(0, d.ry, Math.PI); d.position.set(d.c0.x, 1.65, d.c0.z); d.userData.tail.rotation.z = Math.sin(t * 9 + i) * 0.5; s.dgd[i].scale.setScalar(t > t0 + 0.2 ? 1 : 0.001); }); };
  add('plop', 'plop', (E, s) => { s.fp = [0, 2, 2]; buried(s, S('plop') - 0.05); wreck(s); s.wk.sack.visible = false; s.pile = pileUp(); },
    (E, lt, t, s) => { mv({ pos: [15, 19, 31], look: [0, 4.5, -4], fov: 54 }, { pos: [14, 18, 28.5], look: [0, 4.2, -4], fov: 54 }, lt / 1.6); buriedUpd(s, t, S('plop')); clockTime(1, 0); santaHang(s.wk.sa, t); });
  // ===================================================================== 28-29. the town chants
  const RING = [[FOLK(1), -4, 1.5], [KID(0), -2.6, 3.0], [FOLK(4), 3.2, 1.2], [KID(1), 4.6, 3.6], [FOLK(7), -6, -1], [LISA, -1.2, 0.6], [PAT, 1.6, -0.4], [KID(3), 5.6, 5.8], [FOLK(13), -5.6, 4.6], [FOLK(14), 7.0, 0.5], [KID(4), -7.4, 2.4], [GRAN, 0.2, -2.2]];
  const ringSet = (s) => { s.h = huss(HS.x, HS.z, HS.x, HS.z + 10); s.c = RING.map(([o, x, z]) => P(o, HS.x + x, HS.z + z - 2.5, HS.x, HS.z)); s.pile = pileUp(); };
  add('town', 'town', (E, s) => { s.fp = [0, 3, 4]; ringSet(s); confetti(S('town') + 0.3, V(0, 8, 4), 40, 9); },
    (E, lt, t, s) => { mv({ pos: [1.5, 4.6, 19.5], look: [0.5, 4.2, 3], fov: 52 }, { pos: [1.2, 4.2, 17], look: [0.5, 4.0, 3], fov: 52 }, lt / 1.9);
      s.c.forEach((h, i) => { h.apply(E.A.cheer(t, i * 0.3)); h.root.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.4; h.setExpr('joy'); }); s.h.apply(E.A.idle(t)); s.h.setExpr('wow'); });
  add('chant', 'chant', (E, s) => { s.fp = [0, 3, 4]; ringSet(s); s.ht = E.hussTimes('chant'); },
    (E, lt, t, s) => { const b = s.ht.reduce((m, x) => (t >= x && t - x < 0.25 ? 1 - (t - x) / 0.25 : m), 0);
      E.cam([HS.x + 0.6, 1.9, HS.z + 7.8], [HS.x, 3.4, HS.z - 1], { fov: 54, shake: b * 0.06, t }); E.overlay.zoomPunch = b * 0.035;
      s.c.forEach((h, i) => { h.apply(E.A.cheer(t, i * 0.3)); h.root.position.y = b * 0.5; h.setExpr('joy'); }); s.h.apply(E.A.cheer(t)); s.h.setExpr('joy'); });
  // ===================================================================== 30-32. Santa's present
  const santaG = (s) => { s.sa = P(SANTA, HS.x + 2.8, HS.z + 0.6, HS.x - 1, HS.z + 3); beard(s.sa); bandage(s.sa); };
  add('gift', 'gift', (E, s) => { s.fp = [1, 3, 5]; s.h = huss(HS.x, HS.z, HS.x + 2.8, HS.z + 0.6); santaG(s); s.bx = gift('#e8313f', '#ffd54a', 1.15); E.add(s.bx);
    s.c = RING.slice(0, 6).map(([o, x, z]) => P(o, HS.x + x - 1.5, HS.z + z - 5, HS.x + 1, HS.z)); },
    (E, lt, t, s) => { mv({ pos: [HS.x + 1.2, 3.3, HS.z + 10.5], look: [HS.x + 1.3, 3.2, HS.z], fov: 46 }, { pos: [HS.x + 1.1, 3.1, HS.z + 9.2], look: [HS.x + 1.3, 3.0, HS.z], fov: 46 }, lt / 1.9);
      const k = ramp(t, W('gift', 2), 0.5); s.sa.apply({ armLx: -70, armRx: -70, armLz: 18, armRz: -18, lean: 8 * k }); s.sa.setExpr('joy');
      s.bx.position.set(lerp(HS.x + 1.7, HS.x + 1.0, k), 2.2 + 0.2 * k, HS.z + 1.0); s.bx.rotation.y = -0.3;
      s.h.apply(k > 0.5 ? { armLx: -70, armRx: -70, armLz: 18, armRz: -18 } : E.A.idle(t)); s.h.setExpr(k > 0.3 ? 'wow' : 'joy');
      s.c.forEach((h, i) => { h.apply(E.A.idle(t, i)); h.setExpr('happy'); }); });
  add('open', 'open', (E, s) => { s.fp = [0, 2, 6]; s.h = huss(HS.x, HS.z, HS.x, HS.z + 10); s.bx = gift('#e8313f', '#ffd54a', 1.3); s.bx.position.set(HS.x, 0, HS.z + 1.9); E.add(s.bx);
    s.lid = new T.Group(); E.add(s.lid); const lm = mesh(rbox(1.62, 0.26, 1.62, 0.06), mat('#e8313f')); s.lid.add(lm); const lr = mesh(box(1.66, 0.28, 0.3), mat('#ffd54a')); s.lid.add(lr); const lr2 = mesh(box(0.3, 0.28, 1.66), mat('#ffd54a')); s.lid.add(lr2);
    s.bx.children.slice(3).forEach((c) => { c.visible = false; });
    s.c = fruitcake(0.62, true); E.add(s.c); s.to = W('open', 3) - 0.12; sparkles(s.to + 0.05, V(HS.x, 2.4, HS.z + 1.9), 20, 3, 0.32); },
    (E, lt, t, s) => { mv({ pos: [HS.x + 0.5, 4.8, HS.z + 8.6], look: [HS.x, 2.1, HS.z + 1.2], fov: 46 }, { pos: [HS.x + 0.4, 4.4, HS.z + 7.6], look: [HS.x, 2.0, HS.z + 1.2], fov: 46 }, lt / 1.6);
      const k = ramp(t, s.to, 0.35); s.lid.position.set(HS.x + k * 1.6, 1.43 + k * 2.4 - easeIn(clamp((t - s.to - 0.35) / 0.5)) * 3.6, HS.z + 1.9 + k * 0.6); s.lid.rotation.set(k * 0.9, 0, -k * 1.6);
      s.c.position.set(HS.x, 0.75 + k * 0.85, HS.z + 1.9); s.c.rotation.y = t * 0.6;
      s.h.apply(t < s.to ? { armLx: -60, armRx: -60, armLz: 14, armRz: -14, lean: 10 } : t < s.to + 0.5 ? E.A.cheer(t) : E.A.idle(t)); s.h.setExpr(t < s.to + 0.45 ? 'joy' : 'unimpressed'); });
  add('whole', 'whole', (E, s) => { s.fp = [0, 2, 6]; s.h = huss(HS.x, HS.z, HS.x, HS.z + 10); s.c = fruitcake(0.62, true); E.add(s.c); s.th = W('whole', 1) - 0.02; puff(s.th, V(HS.x, 0.2, HS.z + 0.5), 16, 3.5, 1.0, 1.0); },
    (E, lt, t, s) => { const sit = t >= s.th, k = ramp(t, s.th, 0.12); E.cam([HS.x + 0.6, 2.7, HS.z + 6.6], [HS.x, 1.9, HS.z], { fov: 48, shake: shake(t, s.th, 0.35, 0.35), t });
      s.h.root.position.y = sit ? -1.05 * 0.56 * k + 0.24 : 0; s.h.apply(sit ? Object.assign(E.A.sit(), { armLx: -50, armRx: -50, armLz: 14, armRz: -14, squash: 1 - 0.15 * (1 - k) }) : { armLx: -60, armRx: -60, armLz: 14, armRz: -14, bob: -0.1 });
      s.h.setExpr(sit ? (t > s.th + 0.3 ? 'unimpressed' : 'shocked') : 'neutral');
      s.c.position.set(HS.x, sit ? lerp(1.55, 0.55, k) : 1.55, HS.z + 0.9); s.c.rotation.y = 0.3; });
  // ===================================================================== 33. three days later
  add('final', 'final', (E, s) => { s.fp = [0, 2, 6]; s.h = huss(HS.x, HS.z, HS.x, HS.z + 10); s.c = fruitcake(0.62, true); E.add(s.c);
    s.cap = mesh(sphere(0.62, 14, 10), mat('#ffffff')); s.cap.scale.set(1, 0.45, 1); E.add(s.cap); s.cc = mesh(sphere(0.7, 14, 10), mat('#ffffff')); s.cc.scale.set(1, 0.35, 1); E.add(s.cc);
    s.dog = doggo('#c8894e', HS.x - 2.0, 0, HS.z + 1.4, 1.2); s.w = [P(FOLK(3), -14, -4, 10, -4), P(KID(2), 16, -6, -10, -6)]; s.td = S('final'); },
    (E, lt, t, s) => { mv({ pos: [HS.x + 0.8, 2.5, HS.z + 7.4], look: [HS.x, 2.0, HS.z], fov: 48 }, { pos: [HS.x + 0.5, 2.3, HS.z + 6.0], look: [HS.x, 1.9, HS.z], fov: 48 }, lt / 4.0);
      const tr = t > W('final', 6) - 0.1 && t < W('final', 9) + 0.2; const rk = tr ? Math.sin(t * 22) * 6 : 0;
      s.h.root.position.y = -1.05 * 0.56 + 0.24; s.h.apply(Object.assign(E.A.sit(), { armLx: -50, armRx: -50, armLz: 14, armRz: -14, lean: 6 + rk })); s.h.setExpr(tr ? 'strain' : 'unimpressed');
      s.c.position.set(HS.x, 0.55, HS.z + 0.9); s.c.rotation.y = 0.3; s.h.root.updateMatrixWorld(true); const hd = hp(s.h, 0.62); s.cap.position.copy(hd); s.cc.position.set(HS.x, 0.55 + 0.62 * 0.95 + 0.08, HS.z + 0.9);
      s.dog.position.set(HS.x - 2.0, 0, HS.z + 1.4); s.dog.rotation.set(0, 1.2, 0); s.dog.userData.head.rotation.x = 0.2 + Math.sin(t * 5) * 0.12; s.dog.userData.tail.rotation.z = Math.sin(t * 10) * 0.5;
      s.w.forEach((h, i) => { h.root.position.x = (i ? 16 : -14) + (i ? -1 : 1) * lt * 2.2; h.apply(E.A.walk(t, i)); h.setExpr('happy'); });
      if (t < s.td + 1.3) lbl('3 DAYS LATER', 0.5, 0.15, { size: 100, color: '#ffffff', bg: '#2f6fd6', stroke: false, scale: pop(t, s.td), alpha: clamp((s.td + 1.3 - t) / 0.2) }); });
  return shots;
}

export const cues = [
  { at: 0, music: 'jingle' },
  { at: 'hook@7', offset: -0.12, sfx: 'whoosh', db: -8 }, { at: 'hook@7', offset: -0.05, sfx: 'boing', db: -11 }, { at: 'hook@7', offset: 0.2, sfx: 'wow', db: -14 },
  { at: 'why@6', sfx: 'ding', db: -14 },
  { at: 'flips', sfx: 'whoosh', db: -14 }, { at: 'flips@3', sfx: 'yay', db: -15 },
  { at: 'lisa', sfx: 'splash', db: -14 }, { at: 'lisa@7', sfx: 'sparkle', db: -14 },
  { at: 'patrick@2', sfx: 'flap', db: -9 },
  { at: 'dogs@2', sfx: 'woof', db: -12 }, { at: 'dogs@4', sfx: 'growl', db: -10 },
  { at: 'gran', sfx: 'triangle', db: -16 },
  { at: 'me@3', sfx: 'ding', db: -14 },
  { at: 'dont@3', sfx: 'stomp', db: -7 },
  { at: 'cake', music: 'cake' }, { at: 'cake@7', sfx: 'sparkle', db: -11 },
  { at: 'only@6', sfx: 'munch', db: -10 },
  { at: 'heavy@2', offset: -0.08, sfx: 'stomp', db: -5 }, { at: 'heavy@2', offset: 0.02, sfx: 'boing', db: -10 },
  { at: 'fly', music: 'jingle2' }, { at: 'fly', sfx: 'wind', db: -16 },
  { at: 'walk', music: 'stop' }, { at: 'walk', sfx: 'stomps', db: -6 },
  { at: 'laugh', music: 'cake' }, { at: 'laugh', sfx: 'laugh', db: -8 }, { at: 'laugh@5', sfx: 'stamp', db: -10 },
  { at: 'but', music: 'chase' }, { at: 'but', sfx: 'jingle', db: -9 }, { at: 'but@3', sfx: 'zoom', db: -10 }, { at: 'but@6', sfx: 'stamp', db: -9 },
  { at: 'santa', sfx: 'jingle', db: -11 }, { at: 'santa@3', sfx: 'whoosh', db: -10 },
  { at: 'crash@1', music: 'stop' }, { at: 'crash@1', offset: 0.02, sfx: 'impact', db: -2 }, { at: 'crash@1', offset: 0.1, sfx: 'bell', db: -5 }, { at: 'crash', offset: 1.0, sfx: 'jingle', db: -14 },
  { at: 'presents@2', sfx: 'pop', db: -7 }, { at: 'presents@2', offset: 0.05, sfx: 'sparkle', db: -11 },
  { at: 'up', music: 'tension' }, { at: 'up', sfx: 'rise', db: -12 },
  { at: 'nobody', sfx: 'panic', db: -14 },
  { at: 'except', sfx: 'wind', db: -12 },
  { at: 'grab@1', sfx: 'whoosh', db: -10 }, { at: 'grab@6', sfx: 'stretch', db: -10 },
  { at: 'almost@0', sfx: 'rise', db: -13 }, { at: 'almost@1', sfx: 'rise2', db: -12 }, { at: 'almost@2', sfx: 'rise3', db: -11 },
  { at: 'almost@0', offset: 0.4, sfx: 'stomp', db: -10 }, { at: 'almost@1', offset: 0.4, sfx: 'stomp', db: -9 }, { at: 'almost@2', offset: 0.42, sfx: 'stomp', db: -8 },
  { at: 'got', music: 'triumph' }, { at: 'got@5', sfx: 'ding', db: -10 },
  { at: 'back@1', offset: 0.12, music: 'stop' }, { at: 'back@1', offset: 0.12, sfx: 'powerdown', db: -8 }, { at: 'back@1', offset: 0.14, sfx: 'scratch', db: -9 },
  { at: 'plop', offset: -0.05, sfx: 'plops', db: -4 }, { at: 'plop', offset: 0.25, sfx: 'plops', db: -6 }, { at: 'plop@4', sfx: 'boom_soft', db: -10 },
  { at: 'town', music: 'victory' }, { at: 'town', offset: 0.3, sfx: 'cheer', db: -10 },
  { at: 'gift', music: 'outro' }, { at: 'gift@2', sfx: 'jingle', db: -14 },
  { at: 'open@3', offset: -0.12, sfx: 'pop', db: -9 }, { at: 'open@3', offset: -0.05, sfx: 'sparkle', db: -11 },
  { at: 'whole', music: 'stop' }, { at: 'whole@1', sfx: 'stomp', db: -4 }, { at: 'whole@1', offset: 0.25, sfx: 'trombone', db: -9 },
  { at: 'final', music: 'outro2' }, { at: 'final', sfx: 'wind', db: -18 }, { at: 'final@6', sfx: 'stretch', db: -12 },
];
