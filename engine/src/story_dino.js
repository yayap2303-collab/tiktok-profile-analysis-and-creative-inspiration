// "In this town, every kid gets a dinosaur on their tenth birthday." (Rexford)
// The bigger the dinosaur, the cooler the kid: Lisa rides her T-Rex to school, Patrick's Triceratops mows his lawn, the
// Mayor lives on his Brontosaurus and Grandma has had a Pterodactyl since 1962 (nobody knows where she goes at night).
// Huss turns ten and gets... a chicken. Nugget can't roar, can't fly, can't even cross the road. Everyone laughs.
// On Dino Day the Mega Rex wakes up under the mountain; every dinosaur runs (even the Mayor's house). Except Nugget,
// who can't cross the road. The Mega Rex comes closer (almost, almost, almost)... BAWK. He sits down: he was lonely,
// a hundred years of everyone running away, and Nugget was the first one who stayed. The town chants Huss's name,
// everyone wants a chicken (Lisa trades her T-Rex for one). Ending: Nugget still can't cross the road, but now she
// doesn't have to: the Mega Rex carries her across.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { dinoWorld, DX, rex, trike, bronto, ptero, chicken, crate, saddle, sign, glowSpr } from './world_dino.js';
import { placard, v3hex } from './world_sun.js';
import { bus } from './world_lava.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62', scale: 0.56 };
const MOM = { name: 'mom', skin: '#f2c7a5', shirt: '#7d5ce0', style: 'apron', pants: '#2c3e50', hair: 'bun', hairColor: '#2b1a12', shoes: '#1d1d1d', scale: 1.0 };
const DAD = { name: 'dad', skin: '#f2c7a5', shirt: '#2f6fd6', style: 'plain', pants: '#3a3a44', hair: 'short', hairColor: '#2b1a12', shoes: '#1d1d1d', scale: 1.05 };
const LISA = { name: 'lisa', skin: '#e8b48c', shirt: '#ff9ec8', style: 'plain', pants: '#ffffff', hair: 'curly', hairColor: '#e2b04a', shoes: '#ffffff', scale: 0.64 };
const PAT = { name: 'patrick', skin: '#f5d0b5', shirt: '#ffffff', style: 'stripes', stripe: '#ff6fa8', pants: '#3a4a6b', hat: 'cap', capColor: '#ff6fa8', hair: 'short', hairColor: '#8a5a3c', face: { mustache: true }, shoes: '#1d1d1d', scale: 0.95 };
const MAYOR = { name: 'mayor', skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632', scale: 0.62 };
const GRAN = { name: 'gran', skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ff5a5a', scale: 0.9 };
const SW = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const FOLK = (i, o = {}) => Object.assign({ name: 'f' + i, skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: SW[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'plain'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.96, 1.04, 1.0, 1.08, 0.94][i % 5] }, o);
const KID = (i, o = {}) => FOLK(i + 20, Object.assign({ scale: [0.62, 0.66, 0.6, 0.7, 0.64][i % 5] }, o));

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { L: '#ff8fb8' }, y: 0.63, size: 92, max: 3, maxChars: 16 };
const GOLD = '#ffd54a', RED = '#ff4d5e', GREEN = '#7CFF6B', PINK = '#ff8fc8', CY = '#5ff3ff';

const LOOK = {
  day:   { top: '#1f86ec', mid: '#72c0ff', bot: '#e2f6ff', fog: '#d6eeff', fogN: 190, fogF: 760, hemi: ['#fffaf0', '#a8c87a', 1.5], sun: ['#fff6e0', 2.7], amb: 0.27, dir: [40, 64, 30] },
  party: { top: '#2a7fe6', mid: '#86c8ff', bot: '#fff1d6', fog: '#fbe9d0', fogN: 190, fogF: 760, hemi: ['#fff4e6', '#b8c87a', 1.55], sun: ['#fff0d0', 2.8], amb: 0.28, dir: [30, 60, 34] },
  dread: { top: '#4a4f6a', mid: '#8a8aa0', bot: '#c8b8a8', fog: '#a8a0a0', fogN: 150, fogF: 640, hemi: ['#d8d4e6', '#6a6a5a', 1.0], sun: ['#ffd8b0', 1.1], amb: 0.22, dir: [-30, 40, 30] },
  night: { top: '#03051a', mid: '#0b1440', bot: '#1f2c66', fog: '#0f1838', fogN: 120, fogF: 700, hemi: ['#7d8fd6', '#1a1f33', 0.55], sun: ['#b8c4ff', 0.6], amb: 0.2, dir: [-20, 50, -40] },
  cave:  { top: '#05050a', mid: '#0a0a14', bot: '#14141f', fog: '#0b0b12', fogN: 20, fogF: 160, hemi: ['#7a6a8a', '#1a1414', 0.45], sun: ['#ffcf8a', 0.25], amb: 0.16, dir: [0, 30, 40] },
  warm:  { top: '#3f78d8', mid: '#f0a878', bot: '#ffd9a0', fog: '#f6c89a', fogN: 180, fogF: 720, hemi: ['#ffe2c0', '#a0a070', 1.4], sun: ['#ffc888', 2.4], amb: 0.28, dir: [-50, 30, 40] },
};

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = dinoWorld(E);
  E.scene.updateMatrixWorld(true);

  // ---------------- look (sky dome, fog, lights) ----------------
  const CC = {}, col = (h) => (CC[h] = CC[h] || new T.Color(h)), SV = {}, sv = (h) => (SV[h] = SV[h] || v3hex(h));
  const _v1 = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3();
  const look = (a, b = a, k = 0) => { const A = LOOK[a], B = LOOK[b]; k = clamp(k);
    C.dome.userData.set(_v1.copy(sv(A.top)).lerp(sv(B.top), k), _v2.copy(sv(A.mid)).lerp(sv(B.mid), k), _v3.copy(sv(A.bot)).lerp(sv(B.bot), k));
    E.fog.color.copy(col(A.fog)).lerp(col(B.fog), k); E.fog.near = lerp(A.fogN, B.fogN, k); E.fog.far = lerp(A.fogF, B.fogF, k);
    E.hemi.color.copy(col(A.hemi[0])).lerp(col(B.hemi[0]), k); E.hemi.groundColor.copy(col(A.hemi[1])).lerp(col(B.hemi[1]), k); E.hemi.intensity = lerp(A.hemi[2], B.hemi[2], k);
    E.sun.color.copy(col(A.sun[0])).lerp(col(B.sun[0]), k); E.sun.intensity = lerp(A.sun[1], B.sun[1], k); E.amb.intensity = lerp(A.amb, B.amb, k);
    E.sunDir = new T.Vector3(lerp(A.dir[0], B.dir[0], k), lerp(A.dir[1], B.dir[1], k), lerp(A.dir[2], B.dir[2], k)).normalize();
    E.scene.background = null; };

  // ---------------- camera ----------------
  const K = (tx, ty, tz, yaw, pitch, dist, fov = 46) => { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    return { pos: [tx + Math.sin(y) * Math.cos(p) * dist, ty + Math.sin(p) * dist, tz + Math.cos(y) * Math.cos(p) * dist], look: [tx, ty, tz], fov }; };
  const mv = (a, b, k, e = easeInOut, o = {}) => E.camMove(a, b, clamp(k), e, o);

  // ---------------- helpers ----------------
  const ramp = (t, t0, d) => easeOut(clamp((t - t0) / d));
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; h.base = o.scale ?? 1; return h; };
  const huss = (x, z, tx, tz, y = 0, s = 0.56) => P(Object.assign({}, HUSS, { scale: s }), x, z, tx, tz, y);
  const hp = (h, dy = 0) => E.headPos(h, dy);
  const shades = (h, on) => { if (!!h.faceStyle.shades !== on) { h.faceStyle.shades = on; if (on) h.faceStyle.glasses = false; const e = h.expr; h.expr = null; h.setExpr(e); } };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const sys = (t, t0, title, lines, o = {}) => { if (t < t0) return; const ls = lines.filter((l) => t >= l[0]).map((l) => ({ text: l[1], color: l[2] || '#ffffff', glow: !!l[3], scale: 0.85 + 0.15 * pop(t, l[0], 0.16), a: clamp((t - l[0]) / 0.08) }));
    E.overlay.cards.push(Object.assign({ title, lines: ls, x: 0.5, y: 0.19, size: 64, accent: GOLD, scale: pop(t, t0, 0.24) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const bubble = (t, t0, t1, text, p, o = {}) => { if (t < t0 || t > t1) return; const [x, y] = Array.isArray(p) ? p : scr(p);
    lbl(text, clamp(x + (o.dx || 0), 0.16, 0.84), clamp(y + (o.dy ?? -0.06), 0.06, 0.52), { size: o.size || 74, color: '#1d1d24', bg: '#ffffff', stroke: false, rot: o.rot ?? -4, scale: pop(t, t0, 0.18) }); };
  const once = (s, key, fn) => { s.f = s.f || {}; if (!s.f[key]) { s.f[key] = true; fn(); } };
  const sparkles = (t0, p, n = 18, spread = 3, sz = 0.3, cols = ['#fff6c0', '#ffd54a', '#ffffff'], rise = 0.4, life = 1.0) => { for (let i = 0; i < n; i++) { const a = i * 2.39;
    E.breath(t0 + (i % 6) * 0.03, V(p.x + Math.cos(a) * 0.4, p.y, p.z + Math.sin(a) * 0.4), V(Math.cos(a) * 0.8, 0.6 + (i % 4) * 0.3, Math.sin(a) * 0.6), { size: sz, life, spread, rise, color: cols[i % cols.length], opacity: 1, glow: 0.8, n: 1 }); } };
  const confetti = (t0, p, n = 30, spread = 6) => sparkles(t0, p, n, spread, 0.34, ['#ff5a5a', '#ffd54a', '#2fb5a3', '#7a5ce0', '#ff8a3d', '#ffffff'], 1.0, 1.6);
  const dust = (t0, p, n = 16, spread = 6, sz = 1.4) => { for (let i = 0; i < n; i++) { const a = i * 2.39; E.breath(t0 + (i % 5) * 0.02, V(p.x + Math.cos(a) * 1.2, p.y + 0.3, p.z + Math.sin(a) * 1.2), V(Math.cos(a) * 1.6, 0.25 + (i % 3) * 0.15, Math.sin(a) * 1.6),
    { size: sz, life: 1.3, spread, rise: 0.25, color: ['#d8c8a8', '#c8b898', '#e8dcc0'][i % 3], opacity: 0.85, glow: 0, n: 1 }); } };
  const hearts = (t, t0, p, n = 5) => { if (t < t0) return; for (let i = 0; i < n; i++) { const k = (t - t0 - i * 0.18); if (k < 0 || k > 1.4) continue; const q = V(p.x + Math.sin(i * 2.3) * 1.2, p.y + k * 2.2, p.z); const [x, y] = scr(q);
    lbl('\u2665', x, y, { size: 90, color: '#ff4d7a', stroke: 6, strokeColor: '#ffffff', alpha: clamp((1.4 - k) / 0.4), scale: pop(t, t0 + i * 0.18, 0.2) }); } };
  const shake = (t, t0, d, a) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
  const crowd = (list) => list.map(([o, x, z, tx, tz, y]) => P(o, x, z, tx, tz, y || 0));
  const dn = (d, x, z, ry = 0, y = 0) => { d.position.set(x, y, z); d.rotation.y = ry; E.add(d); return d; };
  // put a human on a dinosaur: parent to one of its rig groups (rig units), cancelling the dinosaur's scale
  const ride = (h, d, at, part = 'torso') => { const par = d.userData[part] || d; par.add(h.root); h.root.position.set(at[0], at[1], at[2]); h.root.rotation.set(0, at[3] || 0, 0); h.root.scale.setScalar(h.base / d.scale.x); };
  const sitOn = (h, d, seatY, z = 0, part = 'torso') => ride(h, d, [0, seatY - 1.05 * h.base / d.scale.x, z], part);
  const rexTalk = (d, t, t0, t1, f = 9) => (t >= t0 && t <= t1) ? 0.25 + 0.55 * Math.abs(Math.sin((t - t0) * f)) : 0;

  // ---------------- story clock ----------------
  const AL = [W('almost', 0), W('almost', 1), W('almost', 2)];
  const BAWK = EN('almost') + 0.12;            // Nugget's BAWK! (in the gap before 'sat')
  const ROAR = EN('dinoday') + 0.18;           // the Mega Rex's roar (in the gap before 'mega')
  const LOOKAT = (t) => {
    if (t >= S('night') && t < S('me')) return ['night', 'night', 0];
    if (t < S('dinoday')) return ['day', 'day', 0];
    if (t < W('dinoday', 4)) return ['party', 'party', 0];
    if (t < S('sat')) return ['party', 'dread', ramp(t, W('dinoday', 4), 1.2)];
    if (t < S('years')) return ['dread', 'day', ramp(t, S('sat'), 2.0)];
    if (t < S('stayed')) return ['cave', 'cave', 0];
    if (t < S('still')) return ['day', 'warm', 0.25];
    return ['warm', 'warm', 0.55];
  };

  const shots = [];
  const add = (at, name, enter, update, extra = {}) => shots.push(Object.assign({ at, name,
    enter: (E, s) => { E.setEnv('rexford'); s.f = {}; s.fp = s.fp || [0, 0, 0]; enter && enter(E, s); },
    update: (E, lt, t, s) => { C.parade.visible = t >= S('dinoday') && t < S('wants'); C.night.visible = false; C.caveEyes.visible = false;
      const [a, b, k] = LOOKAT(t); look(a, b, k); for (const p of E.points) p.intensity = 0;
      E.focus(...s.fp); update(E, lt, t, s); C.dome.position.copy(E.camera.position); C.night.position.copy(E.camera.position); } }, extra));

  // persistent spots
  const HL = V(0, 0, -13);                 // Huss's lawn
  const CURB = V(DX.CROSS - 2.6, 0.24, -7.0);  // Nugget at the north curb, next to the crosswalk

  // ===================================================================== 1. the rule: a birthday crate on a lawn
  add('hook', 'hook', (E, s) => { const X = -52; s.fp = [X, 0, -12];
    s.cr = crate(4.2, '#2fb5a3', '#ffd54a'); dn(s.cr, X + 1.5, -13.4, 0.15);
    s.d = rex({ s: 0.62 }); dn(s.d, X + 1.5, -13.4, 0.25);
    s.k = P(KID(0, { shirt: '#ff5a5a' }), X - 2.3, -12.3, X + 1.5, -9.5);
    s.w = crowd([[MOM, X - 4.8, -14.2, X + 1.5, -11], [DAD, X + 5.8, -14.0, X + 1.5, -11], [KID(1), X + 4.3, -12.0, X + 1.5, -12.6], [KID(2), X - 4.6, -12.0, X + 1.5, -12.6]]);
    s.b = sign('HAPPY 10TH!', { bg: '#ff5a5a', fg: '#ffffff', w: 5.0, h: 1.3, post: 0.9, px: 140 }); dn(s.b, X + 1.5, -16.4, 0); },
    (E, lt, t, s) => { const t0 = W('hook', 7) - 0.05; const open = ramp(t, t0, 0.35);
      mv({ pos: [-47.4, 8.6, 0.4], look: [-51.4, 2.4, -13.0], fov: 50 }, { pos: [-48.4, 6.8, -2.0], look: [-51.4, 2.2, -12.8], fov: 50 }, lt / 2.9);
      const sh = t < t0 ? Math.sin(t * 40) * 0.03 * clamp(t / 0.8) : 0; s.cr.rotation.z = sh;
      const lid = s.cr.userData.lid; lid.position.set(open * 2.5, s.cr.userData.h + open * 5.5 - easeIn(clamp((t - t0 - 0.35) / 0.6)) * 9, open * -1.0); lid.rotation.set(-open * 1.4, 0, open * 0.9); lid.visible = t < t0 + 1.2;
      const up = t < t0 ? 0 : backOut(clamp((t - t0) / 0.3)); s.d.position.y = lerp(-2.0, 0.6, up); s.d.visible = t >= t0;
      s.d.userData.pose({ t, neckX: -0.3, headX: -0.15, jaw: t > t0 + 0.2 && t < t0 + 1.0 ? 0.9 : 0.2 + 0.2 * Math.sin(t * 6), armX: -0.5, flail: 1, eye: 1.15 });
      once(s, 'cf', () => confetti(t0, V(-50.5, 4.2, -13.4), 40, 7));
      s.k.apply(t < t0 ? Object.assign(E.A.idle(t), { armLx: -40, armRx: -40 }) : E.A.cheer(t)); s.k.setExpr(t < t0 ? 'wow' : 'joy');
      s.w.forEach((h, i) => { h.apply(t < t0 ? E.A.idle(t, i) : (i % 2 ? E.A.cheer(t, i) : Object.assign(E.A.idle(t, i), { armLx: -70, armRx: -70, armLz: 20, armRz: -20 }))); h.setExpr(t < t0 ? 'happy' : 'joy'); });
      tag(t, W('hook', 10), '10 YEARS OLD', { y: 0.15, size: 104, color: GOLD }); tag(t, W('hook', 11), '= 1 DINOSAUR', { y: 0.225, size: 104, color: '#7CFF6B' }); });

  // ===================================================================== 2. the bigger the dinosaur, the cooler the kid
  add('cool', 'cool', (E, s) => { s.fp = [10, 0, 0];
    const D = [[rex({ s: 0.3, body: '#a6e36a' }), -6, 0.6], [trike({ s: 0.62, body: '#2fb5a3', belly: '#c9f2ea', frill: '#ff8a3d' }), 1.5, 0.62], [rex({ s: 0.95, body: '#ffcc33', belly: '#fff3c0', back: '#e09a1a', brow: '#6a4a10' }), 10, 0.95], [rex({ s: 1.55, body: '#7a5ce0', belly: '#d9ccff', back: '#4b3a9a', brow: '#2a1f55' }), 21, 1.55]];
    s.d = D.map(([d, x], i) => dn(d, x, -1.2, -0.25 + i * 0.05));
    s.k = [KID(3), KID(1), KID(4), KID(2)].map((o, i) => P(o, D[i][1] - 2.2 - D[i][2] * 1.4, 2.8, D[i][1] - 2.2, 12)); shades(s.k[3], true); },
    (E, lt, t, s) => { mv(K(1, 2.6, 0.5, 4, 6, 14, 56), K(13, 4.6, 0.5, -8, 5, 12.5, 56), lt / 1.9);
      s.d.forEach((d, i) => d.userData.pose({ t: t + i, neckX: -0.1, jaw: 0.15 + 0.1 * Math.sin(t * 3 + i), headY: Math.sin(t * 1.2 + i) * 0.15 }));
      s.k.forEach((h, i) => { h.apply(i === 3 ? Object.assign(E.A.idle(t, i), { armLx: -10, armRx: -10, armLz: 30, armRz: -30 }) : E.A.idle(t, i)); h.setExpr(['sad', 'neutral', 'happy', 'smirk'][i]); });
      const ts = [W('cool', 1), W('cool', 3) - 0.1, W('cool', 5), W('cool', 7)];
      [['meh', GREY()], ['COOL', '#9be7ff'], ['COOLER', GOLD], ['COOLEST', '#ff8fc8']].forEach(([tx, c], i) => { if (t < ts[i]) return; const top = s.d[i].position.clone(); top.y = 3.2 + [0.4, 1.8, 6.4, 10.2][i]; const [x, y] = scr(top);
        lbl(tx, x, Math.max(0.12, y), { size: [56, 72, 84, 96][i], color: c, scale: pop(t, ts[i]) }); }); });
  function GREY() { return '#d0d4dc'; }

  // ===================================================================== 3. Lisa rides her T-Rex to school
  add('lisa', 'lisa', (E, s) => { s.fp = [70, 0, 0];
    s.d = rex({ body: '#ff6fae', belly: '#ffe0ee', back: '#d94f8f', brow: '#7a1f4a' }); dn(s.d, 40, -1.5, Math.PI / 2);
    const sd = saddle('#7a1f4a'); sd.position.set(0, 1.78, 0.3); sd.rotation.x = -0.2; s.d.userData.torso.add(sd);
    s.l = P(LISA, 0, 0, 0, 1); sitOn(s.l, s.d, 2.0, 0.35);
    s.bus = bus(); dn(s.bus, 10, 2.6, Math.PI / 2); },
    (E, lt, t, s) => { const x = 40 + lt * 13; s.d.position.x = x; s.bus.position.x = 12 + lt * 6;
      s.d.userData.pose({ t, ph: t * 11, walk: 1.25, neckX: 0.15, jaw: 0.3, lean: 0.1 });
      s.l.apply(Object.assign(E.A.sit(), { armLx: -60, armRx: -150, armRz: 25 + Math.sin(t * 12) * 15, headY: -15, bob: -0.95 })); s.l.setExpr('joy');
      E.cam([x + 9 - lt * 1.5, 4.0, 9.5], [x + 1.5, 4.4, -1.5], { fov: 50 });
      tag(t, W('lisa', 0) + 0.05, 'LISA', { y: 0.2, size: 124, color: PINK }); tag(t, W('lisa', 4), 'TO SCHOOL', { y: 0.27, size: 70, color: '#ffffff' }); });

  // ===================================================================== 4. Patrick's Triceratops mows the lawn
  add('patrick', 'patrick', (E, s) => { const X = DX.PAT.x; s.fp = [X, 0, -13];
    s.d = trike(); dn(s.d, X - 5.5, -12.0, Math.PI / 2);
    s.p = P(PAT, X + 3.6, -14.5, X - 2, -8); s.p.root.position.y = 1.0 - 1.05 * 0.95;
    s.ch = new T.Group(); const fm = mat('#2f6fd6'); const seat = mesh(rbox(1.6, 0.18, 1.4, 0.05), fm); seat.position.y = 0.95; s.ch.add(seat); const bk = mesh(rbox(1.6, 1.4, 0.16, 0.05), fm); bk.position.set(0, 1.6, -0.7); bk.rotation.x = -0.25; s.ch.add(bk);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mesh(cyl(0.05, 0.05, 1.0, 6), mat('#d8dde6')); l.position.set(sx * 0.7, 0.5, sz * 0.55); s.ch.add(l); }
    s.ch.position.set(X + 3.6, 0, -14.5); s.ch.rotation.y = faceTo(X + 3.6, -14.5, X - 2, -8); E.add(s.ch);
    s.cup = mesh(cyl(0.16, 0.13, 0.42, 10), mat('#ffe14a', { emissive: '#ffd23a', emissiveIntensity: 0.2 })); E.add(s.cup);
    s.tuft = []; const R = rng(4); for (let i = 0; i < 26; i++) { const g = mesh(cone(0.18, 0.7 + R() * 0.3, 4), mat(i % 2 ? '#4fa83a' : '#5cbf4a'), { cast: false }); g.position.set(X - 4 + i * 0.42, 0.3, -12.0 + (R() - 0.5) * 1.6); E.add(g); s.tuft.push(g); } },
    (E, lt, t, s) => { const X = DX.PAT.x; const hx = X - 5.5 + lt * 1.6; s.d.position.x = hx;
      const chew = Math.abs(Math.sin(t * 9)); s.d.userData.pose({ t, ph: t * 4, walk: 0.35, headX: 0.45 + 0.08 * Math.sin(t * 9), jaw: chew });
      const mouthX = hx + 2.9; s.tuft.forEach((g) => { g.visible = g.position.x > mouthX; });
      mv(K(X - 1, 1.6, -12.5, 16, 8, 13.5, 48), K(X - 0.5, 1.8, -12.8, 10, 7, 12.0, 48), lt / 2.7);
      s.p.apply(Object.assign(E.A.sit(), { armRx: -95, armRz: 8, armLz: -10, headY: -18, bob: -0.95 })); s.p.setExpr('happy');
      const hand = new T.Vector3(); s.p.armR.userData.hand ? s.p.armR.userData.hand.getWorldPosition(hand) : hand.copy(hp(s.p, -1)); s.cup.position.copy(hand).add(V(0, 0.15, 0));
      if (t >= W('patrick', 0) && t < W('patrick', 0) + 2.3) tag(t, W('patrick', 0) + 0.05, 'PATRICK', { y: 0.2, size: 118, color: '#ff8fc8' });
      tag(t, W('patrick', 5), 'LAWN: MOWED', { y: 0.27, size: 70, color: GREEN }); });

  // ===================================================================== 5. the Mayor's Brontosaurus (reveal up the neck)
  const bronMayor = (s, x, z, ry) => { s.d = bronto(); dn(s.d, x, z, ry); s.m = P(MAYOR, 0, 0, 0, 1); ride(s.m, s.d, [-1.1, 0.25, 0.1], 'seat'); s.m.root.rotation.y = -Math.PI / 2; };
  add('mayor', 'mayor', (E, s) => { s.fp = [-20, 0, 0]; bronMayor(s, -24, 1.0, Math.PI / 2); },
    (E, lt, t, s) => { const x = -24 + lt * 2.4; s.d.position.x = x; s.d.userData.pose({ t, ph: t * 3.2, walk: 0.6, headY: 0 });
      s.m.apply(E.A.idle(t)); s.m.setExpr('happy');
      const k = easeInOut(clamp(lt / 1.25)); E.cam([x + 7, lerp(1.4, 4, k), 14], [x + 3.5, lerp(3, 15.5, k), 0], { fov: 56 });
      tag(t, W('mayor', 4), 'BRONTOSAURUS', { y: 0.86, size: 84, color: '#9be7ff' }); });
  add('lives', 'lives', (E, s) => { s.fp = [-14, 0, 0]; bronMayor(s, -18, 1.0, Math.PI / 2); },
    (E, lt, t, s) => { const x = -18 + lt * 2.4; s.d.position.x = x; s.d.userData.pose({ t, ph: t * 3.2, walk: 0.6 });
      s.m.apply(E.A.wave(t)); s.m.setExpr('joy');
      E.cam([x + 1.5, 10.5, 16.5], [x - 0.6, 8.6, 0.6], { fov: 46 });
      tag(t, W('lives', 3), 'THE MAYOR', { y: 0.16, size: 110, color: GOLD }); lbl('(LIVES HERE)', 0.5, 0.225, { size: 60, color: '#ffffff', alpha: clamp((t - W('lives', 3) - 0.15) / 0.12), scale: pop(t, W('lives', 3) + 0.15) }); });

  // ===================================================================== 6. Grandma's Pterodactyl (since 1962) + at night
  add('gran', 'gran', (E, s) => { const X = DX.GRAN.x; s.fp = [X, 0, 14];
    s.g = P(GRAN, X + 3.5, 15.2, X + 3.5, 0); s.g.root.position.y = 0.6 + 0.55 - 1.05 * 0.9;
    s.rc = new T.Group(); const wm = mat('#b07a48'); const seat = mesh(rbox(1.5, 0.16, 1.3, 0.05), wm); seat.position.y = 1.05; s.rc.add(seat); const bk = mesh(rbox(1.5, 1.6, 0.14, 0.05), wm); bk.position.set(0, 1.85, -0.62); s.rc.add(bk);
    for (const sx of [-1, 1]) { const rk = mesh(torus(1.0, 0.07, 6, 18, 1.2), wm); rk.rotation.set(0, Math.PI / 2, -0.6 + Math.PI); rk.position.set(sx * 0.7, 1.0, 0); s.rc.add(rk); }
    s.rc.position.set(X + 3.5, 0.15, 15.2); s.rc.rotation.y = Math.PI; E.add(s.rc);
    s.pt = ptero(); dn(s.pt, X, 33.3, Math.PI - 0.4, 0); s.pt.position.set(X - 1, 11.6, 21.5); s.pt.scale.setScalar(0.9); },
    (E, lt, t, s) => { const X = DX.GRAN.x; s.g.apply(Object.assign(E.A.sit(), { armLx: -70, armRx: -70, armLz: 25, armRz: -25, bob: -0.95 + Math.sin(t * 2.4) * 0.03 })); s.g.setExpr('happy');
      s.rc.rotation.x = Math.sin(t * 2.4) * 0.06;
      const flap = t > W('gran', 3) ? 0.5 : 0.05; s.pt.userData.pose({ ph: t * 7, flap, headY: Math.sin(t * 1.5) * 0.3 });
      mv(K(X + 1.5, 4.5, 16, 160, 12, 22, 50), K(X + 1.5, 6.0, 17, 166, 10, 20, 50), lt / 2.2);
      stamp(t, W('gran', 5), 'SINCE 1962', { y: 0.2, size: 96, bg: '#7a5ce0', rot: -8 }); });
  add('night', 'night', (E, s) => { s.fp = [0, 0, 0];
    s.pt = ptero(); E.add(s.pt); s.g = P(GRAN, 0, 0, 0, 1); sitOn(s.g, s.pt, 0.72, -0.2); },
    (E, lt, t, s) => { C.night.visible = true; const cam = V(-30, 2.2, 14), aim = V(-10, 26, -60);
      E.cam(cam.toArray(), aim.toArray(), { fov: 52 });
      const dir = aim.clone().sub(cam).normalize(); C.moon.position.copy(dir.clone().multiplyScalar(420)).add(V(30, 40, 0)); C.moon.lookAt(E.camera.position); C.moon.scale.setScalar(70);
      C.moonGlow.position.copy(C.moon.position).multiplyScalar(1.01); C.moonGlow.scale.setScalar(300);
      const k = clamp(lt / 1.5); const mp = C.moon.position.clone().add(E.camera.position); const p0 = cam.clone().lerp(mp, 0.12).add(V(-26, -6, 0)), p1 = cam.clone().lerp(mp, 0.12).add(V(26, 4, 0));
      s.pt.position.copy(p0.lerp(p1, k)); s.pt.rotation.set(0, Math.PI / 2 - 0.2, 0.1); s.pt.scale.setScalar(1.6); s.pt.userData.pose({ ph: t * 8, flap: 1, lean: -0.1 });
      s.g.apply(Object.assign(E.A.sit(), { armLx: -90, armRx: -160, armRz: 20, bob: -0.95 })); s.g.setExpr('joy');
      lbl('???', 0.5, 0.2, { size: 120, color: '#c9b8ff', scale: pop(t, W('night', 3)), alpha: t > W('night', 3) ? 1 : 0 }); });

  // ===================================================================== 7. My name is Huss. The tiny box.
  const neighborsCrates = () => [[-26, '#ff5a5a', '#ffffff'], [26, '#7a5ce0', '#ffd54a']].map(([x, c, r]) => { const cr = crate(5.2, c, r); dn(cr, x + 1.5, -13.0, 0.2); return cr; });
  add('me', 'me', (E, s) => { s.fp = [0, 0, -12];
    s.h = huss(0, -11.2, 0, 10); s.box = crate(0.75, '#ff5a5a', '#ffd54a'); dn(s.box, 1.4, -10.9, 0.3); s.cr = neighborsCrates();
    s.bl = []; for (let i = 0; i < 3; i++) { const b = mesh(sphere(0.55, 12, 10), mat(['#ff5a5a', '#ffd54a', '#2fb5a3'][i], { roughness: 0.3 })); b.scale.set(1, 1.2, 1); b.position.set(-3.6 + i * 0.6, 2.6 + (i % 2) * 0.5, -9.7); E.add(b); s.bl.push(b); } },
    (E, lt, t, s) => { mv(K(0, 1.4, -11.2, 4, 7, 8.0, 46), K(0, 1.4, -11.2, 0, 5, 6.6, 46), lt / 1.0);
      s.h.apply(E.A.wave(t)); s.h.setExpr('happy'); s.bl.forEach((b, i) => { b.position.y = 2.6 + (i % 2) * 0.5 + Math.sin(t * 2 + i) * 0.1; });
      tag(t, W('me', 3), 'HUSS', { y: 0.17, size: 140, color: GOLD }); lbl('AGE: 10', 0.5, 0.245, { size: 64, color: '#ffffff', alpha: t > W('me', 3) + 0.15 ? 1 : 0, scale: pop(t, W('me', 3) + 0.15) }); });
  add('bday', 'bday', (E, s) => { s.fp = [0, 0, -12];
    s.h = huss(0.2, -11.4, 1.4, -10.4); s.box = crate(0.75, '#ff5a5a', '#ffd54a'); dn(s.box, 1.4, -10.4, 0.3); s.cr = neighborsCrates();
    s.w = crowd([[MOM, -1.6, -13.4, 1.4, -10.4], [DAD, 3.6, -13.0, 1.4, -10.4]]); },
    (E, lt, t, s) => { mv(K(1.1, 0.9, -10.6, 34, 14, 7.4, 46), K(1.3, 0.7, -10.5, 28, 18, 4.6, 46), lt / 1.4);
      const kneel = { lean: 22, legLx: -30, legRx: -30, bob: -0.25, armLx: -60, armRx: -60, armLz: 12, armRz: -12, headX: 10 };
      s.h.apply(kneel); s.h.setExpr('wow'); s.box.rotation.z = Math.sin(t * 34) * 0.04 * clamp((t - W('bday', 4)) / 0.4);
      s.w.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { armLx: -50, armRx: -50, armLz: 20, armRz: -20 })); h.setExpr('happy'); }); });
  add('chicken', 'chicken', (E, s) => { s.fp = [0, 0, -12];
    s.h = huss(0.2, -11.4, 1.4, -10.4); s.box = crate(0.75, '#ff5a5a', '#ffd54a'); dn(s.box, 1.4, -10.4, 0.3);
    s.n = chicken({ s: 0.62 }); dn(s.n, 1.4, -10.4, -0.4); },
    (E, lt, t, s) => { const t0 = S('chicken') - 0.02; const open = ramp(t, t0, 0.2);
      E.cam([3.0, 1.6, -6.6], [1.25, 0.75, -10.4], { fov: 38 });
      const lid = s.box.userData.lid; lid.position.set(open * 0.5, s.box.userData.h + open * 0.9, open * -0.2); lid.rotation.set(-open * 0.9, 0, open * 0.6);
      s.n.position.y = lerp(-0.3, 0.42, backOut(clamp((t - t0) / 0.25))); s.n.userData.pose({ t, bawk: t > W('chicken', 1) && t < W('chicken', 1) + 0.25 ? 1 : 0, headY: Math.sin(t * 7) > 0.7 ? 0.4 : -0.1, blink: (t % 1.7) < 0.08 ? 1 : 0 });
      s.h.apply({ lean: 22, legLx: -30, legRx: -30, bob: -0.25, armLx: -60, armRx: -60, armLz: 12, armRz: -12, headX: 10 }); s.h.setExpr('unimpressed');
      stamp(t, W('chicken', 1), 'CHICKEN', { y: 0.2, size: 130, rot: -8 }); });

  // ===================================================================== 8. Nugget: can't roar, can't fly, can't cross the road
  add('nugget', 'nugget', (E, s) => { s.fp = [0, 0, -12];
    s.h = huss(0, -11.4, 0, 10); s.n = chicken({ s: 0.62 }); E.add(s.n); s.cr = neighborsCrates(); },
    (E, lt, t, s) => { mv(K(0, 2.6, -11.4, 0, -12, 7.0, 48), K(0, 2.8, -11.4, 0, -14, 6.2, 48), lt / 0.9);
      s.h.apply({ armLx: -170, armRx: -170, armLz: -8, armRz: 8, headX: -25, bob: 0.02 * Math.sin(t * 3) }); s.h.setExpr('joy');
      const top = hp(s.h, 0); s.n.position.set(top.x, top.y + 0.95, top.z + 0.1); s.n.rotation.y = 0; s.n.userData.pose({ t, flap: 0.25, headY: Math.sin(t * 5) * 0.3, puff: 0.1 });
      once(s, 'sp', () => sparkles(W('nugget', 3), top.clone().add(V(0, 1.2, 0)), 20, 3, 0.3));
      tag(t, W('nugget', 3), 'NUGGET', { y: 0.17, size: 140, color: PINK }); });
  const nuggetCard = (t) => sys(t, W('cant', 2) - 0.12, 'NUGGET STATS', [[W('cant', 2) - 0.12, 'ROAR: 0%', RED], [W('cant', 5), 'FLY: 0%', RED], [W('road', 4), 'CROSS THE ROAD: 0%', RED]], { y: 0.17, size: 60, accent: PINK });
  add('cant', 'cant', (E, s) => { s.fp = [0, 0, -13]; s.n = chicken({ s: 0.62 }); dn(s.n, 0.6, -12.6, 0.5); s.d = rex({ body: '#ffcc33', belly: '#fff3c0', back: '#e09a1a', brow: '#6a4a10', s: 0.78 }); dn(s.d, -4.8, -15.6, faceTo(-4.8, -15.6, 0.6, -12.6)); },
    (E, lt, t, s) => { E.cam([3.1, 1.4, -10.1], [-0.2, 1.9, -13.4], { fov: 54 });
      const tr = W('cant', 2), tf = W('cant', 5); const hop = t > tf ? Math.max(0, Math.sin(clamp((t - tf) / 0.5) * Math.PI)) * 0.45 : 0; const flop = t > tf + 0.5 ? clamp((t - tf - 0.5) / 0.12) : 0;
      s.n.userData.pose({ t, bawk: t > tr && t < tr + 0.3 ? 1 : 0, puff: t > tr && t < tr + 0.35 ? 0.4 : 0, flap: t > tf && t < tf + 0.6 ? 1 : 0, hop, lean: flop * 0.9, headX: flop * 0.3 });
      s.n.position.y = flop * -0.05;
      s.d.userData.pose({ t, lean: 0.4, neckX: 0.45, headX: -0.4, jaw: t > tr + 0.05 && t < tr + 0.55 ? 0.9 : 0.15, mood: 0.6, look: [0, 0.3] });
      nuggetCard(t); });
  add('road', 'road', (E, s) => { s.fp = [CURB.x, 0, CURB.z]; s.n = chicken({ s: 0.62 }); dn(s.n, CURB.x, CURB.z, 0, CURB.y);
    s.d = rex({ s: 0.8, body: '#2fb5a3', belly: '#c9f2ea', back: '#1f8a7a', brow: '#0f3a33' }); dn(s.d, -40, -2.2, Math.PI / 2); s.k = P(KID(1), 0, 0, 0, 1); sitOn(s.k, s.d, 2.0, 0.3); },
    (E, lt, t, s) => { E.cam([CURB.x + 2.2, 1.0, CURB.z + 9.5], [CURB.x - 0.2, 0.7, CURB.z], { fov: 40 });
      const step = (t - S('road')) % 1.25; const out = step < 0.35 ? easeOut(step / 0.35) : step < 0.62 ? 1 : 1 - easeOut((step - 0.62) / 0.18);
      s.n.position.z = CURB.z + out * 1.0; s.n.position.y = CURB.y - out * 0.21; s.n.userData.pose({ t, ph: t * 14, walk: step < 0.35 || (step > 0.62 && step < 0.8) ? 1 : 0, puff: step > 0.58 && step < 0.95 ? 0.5 : 0, look: [step > 0.45 && step < 0.8 ? -0.7 : 0.2, 0] });
      s.d.position.x = CURB.x - 46 + step * 66; s.d.userData.pose({ t, ph: t * 13, walk: 1.3, neckX: 0.2 }); s.k.apply(Object.assign(E.A.sit(), { armLx: -150, armRx: -150, bob: -0.95 })); s.k.setExpr('joy');
      nuggetCard(t); });
  // ===================================================================== 9. everyone laughs (even the dinosaurs)
  const HS = [1.2, -7.7];   // Huss on the north sidewalk, in front of his gate
  const laughCrowd = (s) => { s.h = huss(HS[0], HS[1], 0, 2, 0.24); s.n = chicken({ s: 0.62 }); dn(s.n, HS[0] + 1.0, HS[1] + 0.4, 0.5, 0.24);
    s.d = rex({ body: '#ff6fae', belly: '#ffe0ee', back: '#d94f8f', brow: '#7a1f4a' }); dn(s.d, -4.2, -0.8, faceTo(-4.2, -0.8, HS[0], HS[1]));
    const sd = saddle('#7a1f4a'); sd.position.set(0, 1.78, 0.3); sd.rotation.x = -0.2; s.d.userData.torso.add(sd); s.l = P(LISA, 0, 0, 0, 1); sitOn(s.l, s.d, 2.0, 0.35);
    s.k = crowd([[KID(0), 4.6, -2.2, HS[0], HS[1]], [KID(2), 6.6, -0.4, HS[0], HS[1]], [KID(3), -1.0, 1.4, HS[0], HS[1]], [KID(4), 2.4, 0.8, HS[0], HS[1]]]);
    s.d2 = trike({ body: '#2fb5a3', belly: '#c9f2ea', frill: '#ff8a3d', s: 0.8 }); dn(s.d2, 9.8, -1.5, faceTo(9.8, -1.5, HS[0], HS[1]));
    s.d3 = rex({ s: 0.9, body: '#ffcc33', belly: '#fff3c0', back: '#e09a1a', brow: '#6a4a10' }); dn(s.d3, 0.8, 3.6, faceTo(0.8, 3.6, HS[0], HS[1])); };
  add('lisaq', 'lisaq', (E, s) => { s.fp = [-3, 0, -3]; laughCrowd(s); },
    (E, lt, t, s) => { s.d.userData.pose({ t, neckX: 0.1, headX: 0.2, jaw: rexTalk(s.d, t, S('lisaq'), EN('lisaq') + 0.5, 12), headY: 0.3 });
      s.l.apply(Object.assign(E.A.sit(), { armRx: -88, armRz: 4, lean: 14, headX: 8, bob: -0.95 })); s.l.setExpr('laugh');
      s.d.updateMatrixWorld(true); const hd = hp(s.l, 0); E.cam([hd.x + 7.8, hd.y + 0.5, hd.z - 1.0], [hd.x + 0.4, hd.y - 0.9, hd.z - 0.1], { fov: 46 });
      s.h.apply(E.A.idle(t)); s.h.setExpr('sad'); s.n.userData.pose({ t }); });
  add('laughed', 'laughed', (E, s) => { s.fp = [0, 0, -5]; laughCrowd(s);
    s.b = bronto(); dn(s.b, -12, 26, Math.PI - 0.5); },
    (E, lt, t, s) => { mv({ pos: [0.6, 5.2, -12.2], look: [2.2, 1.9, -1.0], fov: 56 }, { pos: [0.4, 5.8, -13.4], look: [2.2, 2.1, -1.0], fov: 60 }, lt / 1.7);
      const lf = (i) => 0.3 + 0.5 * Math.abs(Math.sin(t * 13 + i));
      s.d.userData.pose({ t, jaw: lf(0), headX: -0.15 + 0.1 * Math.sin(t * 13), roll: 0.04 * Math.sin(t * 13) });
      s.d2.userData.pose({ t, jaw: lf(1), headX: -0.2 + 0.1 * Math.sin(t * 12) }); s.d3.userData.pose({ t, jaw: lf(2), neckX: -0.2, headX: -0.1 * Math.sin(t * 14), roll: 0.05 * Math.sin(t * 14) });
      const tb = W('laughed', 2); s.b.userData.pose({ t, neckX: t > tb ? -0.3 + 0.2 * Math.sin(t * 11) : 0, headX: t > tb ? -0.25 : 0 });
      s.l.apply(Object.assign(E.A.sit(), { armRx: -88, armRz: 4, lean: 14, bob: -0.95 + 0.03 * Math.sin(t * 14) })); s.l.setExpr('laugh');
      s.k.forEach((h, i) => { h.apply(E.A.laughPoint ? E.A.laughPoint(t, i) : E.A.point(t, i)); h.setExpr('laugh'); });
      s.h.apply(Object.assign(E.A.idle(t), { headX: 12 })); s.h.setExpr('sad'); s.n.userData.pose({ t, headX: 0.25 });
      tag(t, W('laughed', 2), 'EVEN THE DINOSAURS', { y: 0.16, size: 74, color: GOLD }); });

  // ===================================================================== 10. Dino Day: something wakes up under the mountain
  add('dinoday', 'dinoday', (E, s) => { s.fp = [-20, 0, 0];
    s.d = [[rex({ body: '#ff6fae', belly: '#ffe0ee', back: '#d94f8f', brow: '#7a1f4a' }), -30, -2.2], [trike({ s: 0.9 }), -38, 2.4], [bronto(), -58, 0.6], [rex({ s: 0.9, body: '#ffcc33', belly: '#fff3c0', back: '#e09a1a', brow: '#6a4a10' }), -46, -2.6], [trike({ s: 0.8, body: '#2fb5a3', belly: '#c9f2ea', frill: '#ff8a3d' }), -22, 2.2]].map(([d, x, z]) => { dn(d, x, z, Math.PI / 2); d.x0 = x; return d; });
    s.k = crowd([[KID(0), -14, 8.2, -14, 0, 0.24], [KID(1), -10, 8.4, -10, 0, 0.24], [FOLK(2), -6, -8.0, -6, 0, 0.24], [KID(3), -18, -8.0, -18, 0, 0.24], [FOLK(5), -2, -8.2, -2, 0, 0.24], [KID(4), 2, 8.3, 2, 0, 0.24]]); },
    (E, lt, t, s) => { const tw = W('dinoday', 4); const k = easeInOut(clamp((t - tw + 0.6) / 1.4));
      s.d.forEach((d, i) => { d.position.x = d.x0 + lt * 2.2; d.userData.pose({ t: t + i, ph: t * 4.5 + i, walk: 0.55, neckX: -0.05 }); });
      s.k.forEach((h, i) => { h.apply(t < tw ? E.A.cheer(t, i) : Object.assign(E.A.idle(t, i), { headX: -10, headY: 0 })); h.setExpr(t < tw ? 'joy' : 'shocked'); });
      const cam = V(lerp(6, 2, k), lerp(5.6, 24, k), lerp(16, 14, k)), aim = V(lerp(-22, 0, k), lerp(4, 21, k), lerp(0, -306, k));
      E.cam(cam.toArray(), aim.toArray(), { fov: lerp(52, 18, easeIn(k)), shake: t > tw ? 0.02 : 0 });
      C.caveEyes.visible = t > W('dinoday', 9) + 0.1; const ek = clamp((t - W('dinoday', 9) - 0.1) / 0.25); C.caveEyes.scale.set(1, Math.max(0.05, ek), 1);
      if (t < tw) tag(t, S('dinoday') + 0.2, 'DINO DAY!', { y: 0.16, size: 120, color: GOLD }); });
  // the roar: he bursts out of the cave
  add(ROAR - 0.18, 'roar', (E, s) => { s.fp = [0, 0, -280]; s.d = rex({ body: '#4a5068', belly: '#a9b2c6', back: '#2f3447', brow: '#1a1c26', spike: '#ff8a3d', glowEyes: '#ffc23a', s: 5 }); dn(s.d, 0, -292, 0);
    s.rk = []; const R = rng(9); for (let i = 0; i < 14; i++) { const r = mesh(sphere(1, 7, 5), mat('#7a7062', { flat: true })); r.scale.setScalar(1.5 + R() * 2.5); r.v = V((R() - 0.5) * 30, 8 + R() * 14, 10 + R() * 18); r.p0 = V((R() - 0.5) * 30, 10 + R() * 30, -300); E.add(r); s.rk.push(r); } },
    (E, lt, t, s) => { const k = easeOut(clamp(lt / 0.5)); s.d.position.z = lerp(-306, -282, k);
      s.d.userData.pose({ t, ph: lt * 5, walk: 0.5 * (1 - k), neckX: -0.45, headX: -0.3, jaw: clamp((t - ROAR) / 0.15), lean: -0.15, armX: -0.6, flail: 1, mood: 1 }); s.d.userData.glow(0.9);
      s.rk.forEach((r) => { const q = clamp(lt / 1.2); r.position.copy(r.p0).addScaledVector(r.v, q * 1.6); r.position.y -= 25 * q * q; r.visible = lt < 1.1; });
      E.cam([10, 10, -190], [0, 24, -280], { fov: 50, shake: t > ROAR ? 0.5 * clamp(1 - (t - ROAR) / 1.0) + 0.1 : 0.15 });
      if (t > ROAR) { E.overlay.flash = 0.25 * clamp(1 - (t - ROAR) / 0.3); lbl('ROOOAAAR!', 0.5, 0.2, { size: 130, color: '#ff8a3d', rot: Math.sin(t * 40) * 3, scale: pop(t, ROAR, 0.15) }); } });
  add('mega', 'mega', (E, s) => { s.fp = [0, 0, -30]; s.d = rex({ body: '#4a5068', belly: '#a9b2c6', back: '#2f3447', brow: '#1a1c26', spike: '#ff8a3d', glowEyes: '#ffc23a', s: 5 }); dn(s.d, -6, -48, 0.25); },
    (E, lt, t, s) => { s.d.userData.pose({ t, ph: t * 2.2, walk: 0.35, neckX: -0.15, headX: 0.1, jaw: 0.25, mood: 1 }); s.d.userData.glow(0.5);
      s.d.position.z = -48 + lt * 2.5;
      mv({ pos: [6, 1.2, 10], look: [-2, 30, -40], fov: 54 }, { pos: [6, 1.0, 12], look: [-2, 32, -40], fov: 56 }, lt / 1.0, easeOut, { shake: 0.06 });
      tag(t, W('mega', 1), 'MEGA REX', { y: 0.12, size: 136, color: '#ff8a3d' });
      if (t > W('mega', 1) + 0.25) lbl('100 FT TALL', 0.5, 0.19, { size: 64, color: '#ffffff', scale: pop(t, W('mega', 1) + 0.25) }); });

  // ===================================================================== 11. every dinosaur ran (even the Mayor's house). Except Nugget.
  add('ran', 'ran', (E, s) => { s.fp = [10, 0, 0];
    s.d = [[rex({ body: '#ff6fae', belly: '#ffe0ee', back: '#d94f8f', brow: '#7a1f4a' }), -10, -2.4, 0], [trike({ s: 0.9 }), -22, 2.4, 0.3], [rex({ s: 0.9, body: '#ffcc33', belly: '#fff3c0', back: '#e09a1a', brow: '#6a4a10' }), -30, 0.4, 0.6], [trike({ s: 0.8, body: '#2fb5a3', belly: '#c9f2ea', frill: '#ff8a3d' }), -4, 3.4, 0.9], [rex({ s: 0.7, body: '#a6e36a' }), -40, -3.4, 0.2]]
      .map(([d, x, z, ph]) => { dn(d, x, z, Math.PI / 2); d.x0 = x; d.ph = ph; return d; });
    const sd = saddle('#7a1f4a'); sd.position.set(0, 1.78, 0.3); sd.rotation.x = -0.2; s.d[0].userData.torso.add(sd); s.l = P(LISA, 0, 0, 0, 1); sitOn(s.l, s.d[0], 2.0, 0.35);
    s.k = crowd([[KID(0), -2, 7.6, 30, 7.6, 0.24], [FOLK(2), -8, -7.4, 30, -7.4, 0.24], [KID(3), -14, 7.9, 30, 7.9, 0.24]]); },
    (E, lt, t, s) => { s.d.forEach((d, i) => { d.position.x = d.x0 + lt * (16 + i * 1.5); d.userData.pose({ t, ph: t * 13 + d.ph * 5, walk: 1.35, neckX: 0.2, jaw: 0.6, armX: -0.4, flail: 1, mood: -0.6, eye: 1.2 }); });
      s.l.apply(Object.assign(E.A.sit(), { armLx: -160, armRx: -160, bob: -0.95 })); s.l.setExpr('scared');
      s.k.forEach((h, i) => { h.root.position.x = [-2, -8, -14][i] + lt * 9; h.apply(E.A.panic(t, i)); h.setExpr('scared'); });
      const cx = 14 + lt * 17; E.cam([cx, 2.2, 1.5], [cx - 22, 3.0, 0], { fov: 50, shake: 0.12 });
      once(s, 'du', () => { for (let i = 0; i < 4; i++) dust(S('ran') + i * 0.25, V(-6 + i * 6, 0, 0), 10, 6, 1.6); }); });
  add('house', 'house', (E, s) => { s.fp = [0, 0, 0]; bronMayor(s, -14, 0.5, Math.PI / 2); },
    (E, lt, t, s) => { const x = -14 + lt * 9; s.d.position.x = x; s.d.userData.pose({ t, ph: t * 9, walk: 1.0, roll: 0.06 * Math.sin(t * 9), neckX: 0.4, eye: 1.3 });
      s.d.userData.torso.rotation.z = 0.05 * Math.sin(t * 18); s.m.apply(E.A.panic(t)); s.m.setExpr('scared');
      E.cam([x + 9, 6.0, 15], [x + 1, 8.0, 0.5], { fov: 50, shake: 0.08 });
      tag(t, W('house', 2) + 0.05, 'EVEN THE HOUSE', { y: 0.16, size: 90, color: GOLD }); });
  add('except', 'except', (E, s) => { s.fp = [CURB.x, 0, CURB.z]; s.n = chicken({ s: 0.62 }); dn(s.n, CURB.x, CURB.z, 0, CURB.y);
    s.bal = []; for (let i = 0; i < 3; i++) { const b = mesh(sphere(0.6, 12, 10), mat(['#ff5a5a', '#ffd54a', '#2fb5a3'][i], { roughness: 0.3 })); b.scale.set(1, 1.2, 1); E.add(b); s.bal.push(b); } },
    (E, lt, t, s) => { const te = W('except', 2); const k = easeInOut(clamp((t - te + 0.1) / 0.6));
      E.cam([lerp(CURB.x + 26, CURB.x + 3.4, k), lerp(5.5, 1.0, k), lerp(14, CURB.z + 3.2, k)], [lerp(CURB.x - 4, CURB.x, k), lerp(1.5, 0.6, k), lerp(-2, CURB.z, k)], { fov: lerp(56, 40, k) });
      s.bal.forEach((b, i) => { b.position.set(CURB.x - 8 + i * 4 + lt * 1.2, 2 + i * 1.5 + lt * 2.0, -1 + i * 2); });
      s.n.userData.pose({ t, look: [Math.sin(t * 3) * 0.6, 0], headY: Math.sin(t * 2.5) * 0.5, blink: (t % 1.3) < 0.08 ? 1 : 0 });
      once(s, 'cf', () => confetti(S('except'), V(CURB.x - 4, 3, 0), 26, 10)); });

  // ===================================================================== 12. Nugget, run! But she can't cross the road.
  const HY = V(DX.CROSS + 6.5, 0.24, 8.0);   // Huss on the south sidewalk, behind a mailbox
  add('yelled', 'yelled', (E, s) => { s.fp = [HY.x, 0, HY.z]; s.h = huss(HY.x, HY.z, CURB.x, CURB.z, HY.y); },
    (E, lt, t, s) => { E.cam([HY.x - 2.6, 1.7, HY.z - 6.2], [HY.x - 0.2, 1.05, HY.z - 0.3], { fov: 46 });
      s.h.apply(Object.assign(E.A.idle(t), { armLx: -120, armRx: -120, armLz: 35, armRz: -35, lean: -6 })); s.h.setExpr('scared');
      bubble(t, W('yelled', 2), 9, 'NUGGET, RUN!', [0.42, 0.33], { size: 80 }); });
  add('cross', 'cross', (E, s) => { s.fp = [CURB.x, 0, CURB.z]; s.n = chicken({ s: 0.62 }); dn(s.n, CURB.x, CURB.z, 0, CURB.y);
    s.sh = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.0, depthWrite: false })); s.sh.rotation.x = -Math.PI / 2; s.sh.scale.set(18, 12, 1); E.add(s.sh); },
    (E, lt, t, s) => { E.cam([CURB.x + 3.2, 1.0, CURB.z + 3.8], [CURB.x - 0.2, 0.55, CURB.z + 0.6], { fov: 44 });
      const tc = W('cross', 3); const step = clamp((t - tc) / 0.3), back = clamp((t - tc - 0.45) / 0.2); const out = easeOut(step) - easeOut(back);
      s.n.position.z = CURB.z + out * 0.9; s.n.position.y = CURB.y - out * 0.21; s.n.userData.pose({ t, ph: t * 14, walk: (step > 0 && step < 1) || (back > 0 && back < 1) ? 1 : 0, look: [out > 0.5 ? 0.6 : -0.3, 0], puff: back > 0.5 ? 0.3 : 0 });
      const sk = clamp((t - W('cross', 4)) / 0.6); s.sh.material.opacity = 0.55 * sk; s.sh.position.set(lerp(CURB.x - 30, CURB.x - 2, easeOut(sk)), 0.3, CURB.z + 1); E.sun.intensity *= 1 - 0.5 * sk; });
  // ===================================================================== 13. The Mega Rex came closer. Almost, almost, almost... BAWK!
  // At the curb the Mega Rex is a smaller cut (scale 3.2 instead of 5) so his head and Nugget fit in one frame.
  // N(f, r, u): a point around Nugget. f = along his approach (+ = past Nugget), r = to his right (the road side), u = up from the curb.
  const RYc = Math.PI / 2 + 0.35, FD = V(Math.sin(RYc), 0, Math.cos(RYc)), RD = V(-Math.cos(RYc), 0, Math.sin(RYc));
  const N = (f, r = 0, u = 0) => V(CURB.x + FD.x * f + RD.x * r, CURB.y + u, CURB.z + FD.z * f + RD.z * r);
  const camN = (c, l, o = {}) => E.cam(N(...c).toArray(), N(...l).toArray(), o);
  const MEGA = { body: '#4a5068', belly: '#a9b2c6', back: '#2f3447', brow: '#1a1c26', spike: '#ff8a3d', glowEyes: '#ffc23a' };
  const MR = (s, sc = 3.2, ry = RYc) => { s.d = rex(Object.assign({ s: sc }, MEGA)); dn(s.d, 0, 0, ry); return s.d; };
  // shift a dinosaur (x/z only) so that a local point of one of its parts lands on a world target
  const alignTo = (d, part, local, tx, tz) => { d.updateMatrixWorld(true); const p = V(...local); part.localToWorld(p); d.position.x += tx - p.x; d.position.z += tz - p.z; d.updateMatrixWorld(true); };
  const SNOUT = [0, 0.4, 2.65], NOSE = [0, 1.15, 2.15];
  const snoutTo = (s, d, r = 1.5) => { const p = N(-d, r); alignTo(s.d, s.d.userData.head, SNOUT, p.x, p.z); };
  // crouch: k 0 = standing tall .. 1 = head down at Nugget's height, nose level
  const crouch = (k, t, o = {}) => Object.assign({ t, sit: 0.6 * k, bob: 0.3 * k, lean: lerp(0.15, 0.95, k), neckX: lerp(0, 0.55, k), headX: lerp(0.05, -1.05, k), jaw: 0.15, mood: 0.5, look: [0, 0.25] }, o);
  // sitting: k 0 = head up .. 1 = head down by Nugget
  const sitLow = (k, t, o = {}) => Object.assign({ t, sit: 1, lean: lerp(0.1, 0.9, k), neckX: lerp(0, 0.55, k), headX: lerp(0.2, -1.03, k), mood: -0.3, eye: 1.25, look: [0, 0.2], lift: 0.2 }, o);
  const NUG_RY = RYc + Math.PI + 0.3;   // Nugget faces him (a little toward the road)
  const nugget = (s, ry = NUG_RY) => { s.n = chicken({ s: 0.62 }); dn(s.n, CURB.x, CURB.z, ry, CURB.y); return s.n; };
  add('closer', 'closer', (E, s) => { s.fp = [CURB.x - 4, 0, CURB.z + 2]; nugget(s); MR(s); },
    (E, lt, t, s) => { const ts = W('closer', 3); const st = clamp((t - ts + 0.45) / 0.45);
      s.d.userData.pose(crouch(lerp(0.05, 0.2, st), t, { ph: lerp(-Math.PI / 2 - 1.6, -Math.PI / 2, st), walk: 0.8, mood: 0.7, jaw: 0.2, eye: 1.05, look: [0, 0.35] })); snoutTo(s, lerp(27, 20, easeIn(st)));
      camN([7.0, 3.0, 0.7], [-18, 1.5, lerp(8.5, 7.5, st)], { fov: 64, shake: shake(t, ts, 0.6, 0.6) });
      once(s, 'du', () => dust(ts, N(-36, 3), 22, 12, 3.5));
      s.n.userData.pose({ t, puff: t > ts ? 0.5 : 0, hop: t > ts && t < ts + 0.2 ? 0.25 * Math.sin((t - ts) / 0.2 * Math.PI) : 0, look: [-0.6, 0.3] }); });
  // the head comes down and closer on every "almost"; the camera cuts closer on every beat
  const AD = (t) => t < AL[0] ? lerp(9, 6.2, ramp(t, S('almost') + 0.5, 1.4)) : t < AL[1] ? lerp(6.2, 4.4, ramp(t, AL[0], 0.25)) : t < AL[2] ? lerp(4.4, 3.0, ramp(t, AL[1], 0.25)) : lerp(3.0, 1.9, ramp(t, AL[2], 0.25));
  const AK = (t) => clamp(lerp(0.5, 1, (9 - AD(t)) / 7.1));
  add('almost', 'almost', (E, s) => { s.fp = [CURB.x - 3, 0, CURB.z + 1]; nugget(s); MR(s); },
    (E, lt, t, s) => { const d = AD(t), k = AK(t); s.d.userData.pose(crouch(k, t, { jaw: 0.12 + 0.1 * k, mood: 0.6, eye: 1 + 0.1 * k, look: [0, 0.3] })); snoutTo(s, d);
      const ci = t < AL[0] ? 0 : t < AL[1] ? 1 : t < AL[2] ? 2 : 3;
      const c = [[8.5, 3.4, 1.7, 64], [7.8, 3.3, 1.6, 63], [7.2, 3.2, 1.55, 62], [6.6, 3.1, 1.5, 62]][ci];
      camN([c[0], c[1], c[2]], [-d - 3.0, 1.5, 3.0], { fov: c[3], shake: 0.02 });
      s.n.userData.pose({ t, puff: 0.2 + 0.1 * ci, look: [0.6, 0.1], eye: 1 + 0.15 * ci }); });
  add(BAWK - 0.1, 'bawk', (E, s) => { s.fp = [CURB.x - 3, 0, CURB.z + 1]; nugget(s); MR(s); },
    (E, lt, t, s) => { const fl = ramp(t, BAWK + 0.05, 0.22); const d = lerp(1.9, 6.5, fl), k = lerp(1, 0.55, fl);
      s.d.userData.pose(crouch(k, t, { jaw: lerp(0.22, 0.05, fl), mood: lerp(0.6, -0.6, fl), eye: 1 + 0.55 * fl, pupil: 1 - 0.45 * fl, lift: 0.3 * fl, headZ: -0.1 * fl })); snoutTo(s, d);
      camN([7.4, 3.3, 1.6], [-6.0, 1.5, 3.6], { fov: 64, shake: shake(t, BAWK, 0.4, 0.25) });
      const b = t > BAWK && t < BAWK + 0.55; s.n.userData.pose({ t, bawk: b ? 1 : 0, puff: b ? 0.6 : 0.2, flap: b ? 1 : 0, look: [0.6, 0.1] });
      if (t > BAWK) lbl('BAWK!', 0.64, 0.5, { size: 150, color: '#ffffff', bg: null, rot: -6, scale: pop(t, BAWK, 0.12), strokeColor: '#ff5a5a', stroke: 14 }); });

  // ===================================================================== 14. He sat down. He was lonely. 100 years. Nugget stayed.
  add('sat', 'sat', (E, s) => { s.fp = [CURB.x - 12, 0, CURB.z + 4]; nugget(s); MR(s); },
    (E, lt, t, s) => { const tp = W('sat', 4) - 0.2; const k = ramp(t, tp, 0.4);
      const a = crouch(0.55, t, { mood: -0.4, eye: 1.4, pupil: 0.7, lift: 0.3 }), b = sitLow(0.6, t, { mood: -0.2, eye: 1.3 });
      const p = Object.assign({}, k < 0.5 ? a : b); for (const key of ['sit', 'lean', 'neckX', 'headX', 'bob']) p[key] = lerp(a[key] || 0, b[key] || 0, k); p.headZ = 0.12 * k;
      s.d.userData.pose(p); snoutTo(s, lerp(6.5, 4.0, k));
      camN([30, 12, 4.5], [-13, 2, 8], { fov: 42, shake: shake(t, tp + 0.4, 0.5, 0.4) });
      once(s, 'du', () => dust(tp + 0.4, N(-26, 2), 22, 10, 2.4));
      s.n.userData.pose({ t, look: [0.4, 0.3], headZ: 0.3 * k }); if (t > tp + 0.45) lbl('?', 0.62, 0.3, { size: 140, color: GOLD, scale: pop(t, tp + 0.45) }); });
  add('lonely', 'lonely', (E, s) => { s.fp = [CURB.x - 6, 0, CURB.z + 2]; nugget(s); MR(s);
    s.tear = mesh(sphere(0.5, 12, 10), mat('#7fd0ff', { emissive: '#4fb0ff', emissiveIntensity: 0.5, roughness: 0.1 })); s.tear.scale.set(1, 1.4, 1); E.add(s.tear); },
    (E, lt, t, s) => { const sad = ramp(t, W('lonely', 3), 0.4);
      s.d.userData.pose(sitLow(0.9, t, { headZ: 0.12, mood: lerp(-0.2, -1, sad), lift: 0.15, eye: lerp(1.3, 1.6, sad), pupil: lerp(1, 1.4, sad), look: [0.2, 0.25] })); snoutTo(s, 4.0);
      const ep = new T.Vector3(); s.d.userData.eyes[0].getWorldPosition(ep);
      const tk = clamp((t - W('lonely', 5)) / 1.2); s.tear.visible = t > W('lonely', 5); s.tear.position.copy(ep).addScaledVector(RD, 1.0).add(V(0, -0.5 - tk * 3.2, 0));
      const face = V(0, 0.9, 1.6); s.d.userData.head.localToWorld(face); camN([7.5, 3.4, 2.6], [0, 0, 0], { fov: 48 }); E.camera.lookAt(face.x, face.y - 0.6, face.z);
      s.n.userData.pose({ t, look: [0.4, 0.3] }); });
  add('years', 'years', (E, s) => { s.fp = [0, 0, -40]; s.d = rex(Object.assign({ s: 1 }, MEGA)); dn(s.d, 0, -40, 0.5);
    s.cake = new T.Group(); const ck = mesh(cyl(0.5, 0.5, 0.45, 18), mat('#ffd9e6')); ck.position.y = 0.23; s.cake.add(ck); const ic = mesh(cyl(0.52, 0.52, 0.08, 18), mat('#ff6fa8')); ic.position.y = 0.46; s.cake.add(ic);
    const cd = mesh(cyl(0.04, 0.04, 0.3, 6), mat('#ffffff')); cd.position.y = 0.62; s.cake.add(cd); s.fl = glowSpr('255,200,90', 0.9, 1); s.fl.position.y = 0.85; s.cake.add(s.fl);
    dn(s.cake, 1.3, -37.2, 0); s.rk = []; for (let i = 0; i < 9; i++) { const r = mesh(sphere(1, 8, 6), mat('#3a3440', { flat: true })); const a = -1.2 + i * 0.3; r.scale.set(3 + (i % 3), 4 + (i % 2) * 2, 3); r.position.set(Math.sin(a) * 9, 2, -40 + Math.cos(a) * -6); E.add(r); s.rk.push(r); } },
    (E, lt, t, s) => { s.d.userData.pose({ t, sit: 1, neckX: 0.1, headX: 0.45, headZ: 0.1, mood: -1, lift: 0.15, eye: 1.4, pupil: 1.3, look: [0.3, 0.4] }); s.d.userData.glow(0.15);
      const p = E.points[0]; p.color.set('#ffb35a'); p.intensity = 14; p.distance = 14; p.position.set(1.3, 1.6, -36.5);
      s.fl.material.opacity = 0.8 + 0.2 * Math.sin(t * 23);
      mv(K(0.6, 2.4, -38.5, 28, 6, 9.5, 46), K(0.6, 2.5, -38.5, 22, 6, 8.2, 46), lt / 2.2);
      E.overlay.tint = '#b08850'; E.overlay.tintA = 0.22; E.overlay.vignette = 0.6;
      const yr = Math.min(100, Math.floor(1 + 99 * easeIn(clamp((t - W('years', 2)) / 1.0)))); if (t > W('years', 1)) lbl(`YEAR ${yr}`, 0.5, 0.17, { size: 110, color: '#c9ced8', scale: pop(t, W('years', 1)) });
      if (t > W('years', 5)) lbl('ALONE', 0.5, 0.25, { size: 84, color: '#9fb4ff', scale: pop(t, W('years', 5)) }); });
  add('stayed', 'stayed', (E, s) => { s.fp = [CURB.x - 4, 0, CURB.z + 2]; nugget(s); MR(s); },
    (E, lt, t, s) => { const j = clamp((t - W('stayed', 0) - 0.2) / 0.45);
      s.d.userData.pose(sitLow(0.9, t, { mood: lerp(-0.6, 0.15, ramp(t, W('stayed', 4), 0.4)), lift: 0.1, look: [0.1, 0.4], blink: t > W('stayed', 6) ? 0.55 : 0 })); snoutTo(s, 4.0);
      const nose = V(...NOSE); s.d.userData.head.localToWorld(nose);
      const q = N(0).lerp(nose, easeInOut(j)); q.y += Math.sin(j * Math.PI) * 2.0; s.n.position.copy(q); s.n.rotation.y = j < 1 ? RYc + Math.PI : 1.0;
      s.n.userData.pose({ t, flap: j > 0 && j < 1 ? 1 : 0, look: [0, -0.2] });
      camN([6.5, 5.5, 3.0], [0, 0, 0], { fov: 50 }); E.camera.lookAt(nose.x, nose.y - 0.4, nose.z);
      hearts(t, W('stayed', 6), nose.clone().add(V(0, 1.5, 0)), 5); });

  // ===================================================================== 15. the town chants Huss's name
  const NP = (o, f, r, tf = -4, tr = 1.5) => { const p = N(f, r), q = N(tf, tr); return [o, p.x, p.z, q.x, q.z, p.z < -6.1 ? 0.24 : 0]; };
  const townBack = (s) => { MR(s); s.n = chicken({ s: 0.62 }); E.add(s.n);
    const hp0 = N(3.0, 1.8), hq = N(-4, 1.5); s.h = huss(hp0.x, hp0.z, hq.x, hq.z, hp0.z < -6.1 ? 0.24 : 0);
    s.c = crowd([NP(KID(0), 6.5, 0.6), NP(LISA, 7.5, 3.2), NP(MOM, 9.5, 5.6), NP(DAD, 10.5, 1.4), NP(KID(2), 8.2, 7.8), NP(FOLK(4), 12, 4.0), NP(KID(3), 12.8, 7.0), NP(PAT, 5.6, 6.4)]); };
  add('town', 'town', (E, s) => { s.fp = [CURB.x + 2, 0, CURB.z + 4]; townBack(s); },
    (E, lt, t, s) => { s.d.userData.pose(sitLow(0.55, t, { mood: 0.2, eye: 1.2, look: [0.5, 0.3], blink: 0.5 })); snoutTo(s, 4.5);
      const nose = V(...NOSE); s.d.userData.head.localToWorld(nose); s.n.position.copy(nose); s.n.rotation.y = 1.0; s.n.userData.pose({ t });
      s.h.apply(E.A.idle(t)); s.h.setExpr('wow'); s.c.forEach((h, i) => { h.apply(lt > 0.5 + i * 0.08 ? E.A.cheer(t, i) : E.A.idle(t, i)); h.setExpr(lt > 0.5 + i * 0.08 ? 'joy' : 'wow'); });
      const k = easeInOut(clamp(lt / 1.6)); const c = N(lerp(31, 28, k), 11, lerp(7.4, 6.8, k)), l = N(-6, 2.5, lerp(4.8, 4.4, k)); E.cam(c.toArray(), l.toArray(), { fov: 44 }); });
  add('chant', 'chant', (E, s) => { s.fp = [CURB.x + 4, 0, CURB.z + 4]; townBack(s); s.h.y0 = s.h.root.position.y; },
    (E, lt, t, s) => { s.d.userData.pose(sitLow(0.3, t, { mood: 0.2, eye: 1.2, look: [0.5, 0.3], blink: 0.5, jaw: 0.35 })); snoutTo(s, 4.5);
      const hs = E.hussTimes('chant'); const beat = hs.filter((x) => t >= x).length;
      s.h.root.position.y = s.h.y0 + 0.6 * Math.abs(Math.sin(t * 7)); s.h.apply({ armLx: -160, armRx: -160, armLz: -15, armRz: 15 }); s.h.setExpr('joy');
      const hd = hp(s.h, 0); s.n.position.set(hd.x, hd.y + 0.55, hd.z); s.n.rotation.y = 1.0; s.n.userData.pose({ t, flap: 0.5 });
      s.c.forEach((h, i) => { h.apply(Object.assign(E.A.cheer(t, i), { armRx: -150 - 20 * Math.abs(Math.sin(t * 9)) })); h.setExpr('joy'); });
      camN([-3.6, 4.0, 2.0], [3.0, 1.8, 1.4], { fov: 50, shake: 0.03 }); E.camera.lookAt(s.h.root.position.x, s.h.root.position.y + 0.9, s.h.root.position.z);
      if (beat > 0) lbl(['HUSS!', 'HUSS! HUSS!', 'HUSS! HUSS! HUSS!'][Math.min(2, beat - 1)], 0.5, 0.18, { size: 108, color: GOLD, scale: 1 + 0.08 * Math.max(0, 1 - (t - hs[beat - 1]) / 0.15) }); });
  // ===================================================================== 16. everyone wants a chicken; Lisa trades her T-Rex
  add('wants', 'wants', (E, s) => { const X = DX.STALL.x; s.fp = [X, 0, 10];
    s.q = []; for (let i = 0; i < 9; i++) { const h = P(KID(i), X + 6 + i * 2.0, 8.0 - (i % 2) * 0.6, X, 10.5, 0.24); s.q.push(h); }
    s.seller = P(FOLK(1, { shirt: '#ffd54a' }), X, 15.0, X, 8); s.ch = []; for (let i = 0; i < 3; i++) { const c = chicken({ s: 0.5 }); dn(c, X - 2.6 + i * 2.6, 12.5, Math.PI + (i - 1) * 0.3, 1.2); s.ch.push(c); }
    s.so = placard('SOLD OUT', '#ff3b4a', '#ffffff'); s.so.position.set(X + 4.6, 0, 9.2); s.so.rotation.y = 1.9; E.add(s.so); },
    (E, lt, t, s) => { const X = DX.STALL.x; mv({ pos: [X + 30, 4.6, 1.0], look: [X + 3, 1.6, 10.6], fov: 38 }, { pos: [X + 26, 4.2, 1.8], look: [X + 2, 1.7, 10.8], fov: 38 }, lt / 1.4);
      s.q.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), i % 3 === 0 ? { armRx: -150, armRz: 20 } : {})); h.setExpr(i % 2 ? 'happy' : 'wow'); });
      s.seller.apply(E.A.shrug(t)); s.seller.setExpr('happy'); s.ch.forEach((c, i) => c.userData.pose({ t: t + i, peck: Math.max(0, Math.sin(t * 5 + i * 2)) * 0.6 }));
      const ts = W('wants', 4) + 0.1; s.so.visible = t > ts; s.so.scale.setScalar(Math.max(0.001, pop(t, ts, 0.25))); });
  add('traded', 'traded', (E, s) => { const X = -26; s.fp = [X, 0, -10];
    s.l = P(LISA, X + 1.0, -9.0, X + 3, 6); s.n = chicken({ s: 0.48, bow: '#7a5ce0', body: '#d9a066' }); E.add(s.n);
    s.d = rex({ body: '#ff6fae', belly: '#ffe0ee', back: '#d94f8f', brow: '#7a1f4a' }); dn(s.d, X - 3.6, -13.6, 0.5);
    s.pl = placard('FREE T-REX', '#ffffff', '#ff3b4a'); s.pl.position.set(X - 3.2, 0, -9.8); s.pl.rotation.y = 0.2; s.pl.scale.setScalar(0.85); E.add(s.pl); },
    (E, lt, t, s) => { mv(K(-26.5, 2.4, -10.6, 8, 8, 12.5, 48), K(-26.5, 2.5, -10.6, 4, 7, 11.0, 48), lt / 1.5);
      s.l.apply(Object.assign(E.A.idle(t), { armLx: -80, armRx: -80, armLz: 18, armRz: -18 })); s.l.setExpr('joy');
      const hd = hp(s.l, -1.05); s.n.position.set(hd.x + 0.05, hd.y - 0.15, hd.z + 0.75); s.n.rotation.y = faceTo(0, 0, 3, 16); s.n.userData.pose({ t });
      s.d.userData.pose({ t, sit: 1, neckX: 0.3, headX: 0.45, mood: -1, lift: 0.15, eye: 1.3, pupil: 1.3, look: [0.4, 0.2] });
      tag(t, W('traded', 3), 'TRADED!', { y: 0.17, size: 112, color: PINK }); });

  // ===================================================================== 17. She still can't cross the road. But now she doesn't have to.
  add('still', 'still', (E, s) => { s.fp = [CURB.x, 0, CURB.z]; s.n = chicken({ s: 0.62 }); dn(s.n, CURB.x, CURB.z, 0, CURB.y);
    s.cars = [[rex({ s: 0.8, body: '#2fb5a3', belly: '#c9f2ea', back: '#1f8a7a', brow: '#0f3a33' }), -50, -2.6, Math.PI / 2, 0], [trike({ s: 0.8 }), 60, 2.6, -Math.PI / 2, 0.55]].map(([d, x, z, ry, off]) => { dn(d, x, z, ry); d.x0 = x; d.off = off; return d; }); },
    (E, lt, t, s) => { E.cam([CURB.x + 2.6, 1.4, CURB.z + 4.8], [CURB.x - 0.2, 0.9, CURB.z + 0.5], { fov: 46 });
      s.n.userData.pose({ t, look: [Math.sin(t * 4) * 0.7, 0], headY: Math.sin(t * 4) * 0.6 });
      s.cars.forEach((d, i) => { const q = ((t - S('still')) * 0.9 + d.off) % 1.1; d.position.x = d.x0 + (i ? -1 : 1) * q * 100; d.userData.pose({ t, ph: t * 12, walk: 1.2 }); });
      tag(t, W('still', 7), 'STILL 0%', { y: 0.17, size: 96, color: RED }); });
  add('final', 'final', (E, s) => { s.fp = [-14, 0, 0]; MR(s, 3.2, Math.PI / 2); s.n = chicken({ s: 0.62 }); E.add(s.n);
    s.h = huss(0, 0, 0, 1); ride(s.h, s.d, [-0.35, 1.3, 0.45], 'head');
    s.c = crowd([[KID(0), -16, 7.6, -16, 0, 0.24], [LISA, -12, 7.9, -12, 0, 0.24], [MOM, -8, 7.5, -8, 0, 0.24], [KID(3), -4, 7.8, -4, 0, 0.24], [FOLK(2), 0, 7.6, 0, 0, 0.24], [KID(4), 4, 7.9, 4, 0, 0.24],
      [KID(1), -14, -7.7, -14, 0, 0.24], [DAD, -9, -7.9, -9, 0, 0.24], [PAT, -3, -7.6, -3, 0, 0.24], [FOLK(5), 2, -7.8, 2, 0, 0.24]]); },
    (E, lt, t, s) => { const x = -40 + lt * 6.0; s.d.position.set(x, 0, -1.0);
      s.d.userData.pose(crouch(0.25, t, { ph: t * 2.6, walk: 0.45, headX: -0.46, mood: 0.1, eye: 1.15, blink: 0.45, jaw: 0.12, look: [0.3, 0.1] }));
      s.d.updateMatrixWorld(true); s.h.apply(E.A.wave(t)); s.h.setExpr('joy'); s.h.root.rotation.y = 0.6;
      const nose = V(...NOSE); s.d.userData.head.localToWorld(nose); s.n.position.copy(nose); s.n.rotation.y = Math.PI / 2 + 0.5; s.n.userData.pose({ t, flap: 0.25, look: [0.3, 0] });
      s.c.forEach((h, i) => { h.apply(Object.assign(E.A.cheer(t, i), { headX: -25 })); h.setExpr('joy'); });
      const hd = V(0, 1.6, 0.8); s.d.userData.head.localToWorld(hd); const k = easeInOut(clamp(lt / 3.0));
      E.cam([hd.x + lerp(12, 14, k), hd.y + lerp(4, -1, k), hd.z + lerp(19, 26, k)], [hd.x + lerp(2.2, 2.6, k), hd.y + lerp(-1.2, -4.5, k), hd.z], { fov: lerp(46, 54, k) });
      const te = EN('final') + 0.35; if (t > te) { lbl('NUGGET 1', 0.5, 0.15, { size: 104, color: PINK, scale: pop(t, te) }); lbl('ROAD 0', 0.5, 0.225, { size: 86, color: '#ffffff', scale: pop(t, te + 0.2), alpha: t > te + 0.2 ? 1 : 0 }); } });

  return shots;
}

export const cues = [
  { at: 0, music: 'jungle' }, { at: 0, sfx: 'birds', db: -16 },
  { at: 'hook@7', offset: -0.05, sfx: 'pop', db: -7 }, { at: 'hook@7', offset: 0.05, sfx: 'roar_small', db: -2 }, { at: 'hook@7', offset: 0.1, sfx: 'yay', db: -13 },
  { at: 'cool@3', sfx: 'ding', db: -14 }, { at: 'cool@5', sfx: 'ding', db: -13 }, { at: 'cool@7', sfx: 'ding', db: -12 },
  { at: 'lisa', sfx: 'stomps', db: -6 }, { at: 'lisa@4', sfx: 'whoosh', db: -14 },
  { at: 'patrick@4', sfx: 'munch', db: -12 },
  { at: 'mayor@4', sfx: 'stomp', db: -10 }, { at: 'lives@3', sfx: 'pop', db: -12 },
  { at: 'gran@5', sfx: 'stamp', db: -9 }, { at: 'night', sfx: 'flap', db: -5 }, { at: 'night', sfx: 'crickets', db: -12 },
  { at: 'me@3', sfx: 'ding', db: -12 },
  { at: 'bday@3', sfx: 'drumroll', db: -10 },
  { at: 'chicken', music: 'stop' }, { at: 'chicken', offset: -0.02, sfx: 'scratch', db: -7 }, { at: 'chicken@1', sfx: 'cluck', db: -3 }, { at: 'chicken@1', offset: 0.05, sfx: 'stamp', db: -10 },
  { at: 'nugget', music: 'cluck' }, { at: 'nugget@3', sfx: 'sparkle', db: -10 },
  { at: 'cant@2', sfx: 'squeak', db: -9 }, { at: 'cant@2', offset: 0.1, sfx: 'roar_small', db: -5 }, { at: 'cant@5', sfx: 'flap', db: -5 }, { at: 'cant@5', offset: 0.6, sfx: 'boing', db: -10 },
  { at: 'road', sfx: 'whoosh', db: -10 }, { at: 'road', offset: 1.2, sfx: 'whoosh', db: -10 }, { at: 'road@3', sfx: 'cluck', db: -7 },
  { at: 'lisaq', offset: 0.6, sfx: 'laugh', db: -12 }, { at: 'laughed', sfx: 'laugh', db: -8 }, { at: 'laughed@2', sfx: 'roar_small', db: -7 },
  { at: 'dinoday', music: 'parade' }, { at: 'dinoday', sfx: 'cheer', db: -13 },
  { at: 'dinoday@4', music: 'stop' }, { at: 'dinoday@4', sfx: 'rumble', db: -2 },
  { at: 'mega', offset: -1.02, sfx: 'roar', db: 1 },
  { at: 'mega', music: 'chase' }, { at: 'mega', sfx: 'stomp', db: -3 },
  { at: 'ran', sfx: 'stampede', db: -2 }, { at: 'ran', offset: 0.1, sfx: 'panic', db: -10 },
  { at: 'house@2', sfx: 'boing', db: -12 },
  { at: 'except', sfx: 'wind', db: -12 },
  { at: 'cross@4', sfx: 'stomp', db: -8 },
  { at: 'closer', music: 'tension' }, { at: 'closer@3', sfx: 'stomp', db: 1 },
  { at: 'almost', sfx: 'growl2', db: -10 },
  { at: 'almost@0', sfx: 'rise', db: -13 }, { at: 'almost@1', sfx: 'rise2', db: -12 }, { at: 'almost@2', sfx: 'rise3', db: -11 },
  { at: 'sat', offset: -0.78, music: 'stop' }, { at: 'sat', offset: -0.78, sfx: 'bawk', db: 1 },
  { at: 'sat@4', sfx: 'boom_soft', db: -8 },
  { at: 'lonely', music: 'tender' }, { at: 'lonely@5', sfx: 'aww', db: -13 },
  { at: 'years@1', sfx: 'rewind', db: -14 },
  { at: 'stayed@6', sfx: 'sparkle', db: -9 },
  { at: 'town', music: 'victory' }, { at: 'town', offset: 0.5, sfx: 'cheer', db: -10 },
  { at: 'wants', music: 'jungle2' }, { at: 'wants@4', offset: 0.1, sfx: 'pop', db: -10 },
  { at: 'traded@3', sfx: 'ding', db: -12 },
  { at: 'still', sfx: 'whoosh', db: -12 }, { at: 'still', offset: 0.9, sfx: 'whoosh', db: -12 },
  { at: 'final', music: 'outro' }, { at: 'final@1', sfx: 'stomp', db: -12 }, { at: 'final', offset: 1.6, sfx: 'cluck', db: -7 }, { at: 'final', offset: 1.6, sfx: 'yay', db: -14 },
];
