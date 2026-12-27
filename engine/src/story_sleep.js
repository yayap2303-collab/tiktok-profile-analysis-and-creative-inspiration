// "In this town, everybody sleeps through the whole winter." (Dozebury)
// On November 1st the whole town yawns at once and falls asleep wherever they are, until spring. Lisa sleeps in a giant
// sock on the clothesline, Patrick sleeps standing up like a horse, even the dogs snore. Nobody is awake, except Huss: he's
// allergic to pillows. So every winter the town is his (ice cream for breakfast, the school bus, mayor + police + fire
// department, the talent show). But this winter he got lonely: snow friends, hide and seek, a trumpet, a snowball...
// Lisa opens one eye (almost, almost, almost)... and snores. In spring the giant alarm clock rings and the town wakes up:
// the snow is shoveled, the dogs are fed, the ice cream is gone. They cheer for him anyway and throw him the biggest party
// ever, and that's when he finally gets tired. He wakes up in November. Everyone is asleep. Again.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng, roofGeo } from './lib.js';
import { sleepWorld, DZ, SEA, setSeason, lineY, giantSock, pillow, trophy, bunting, balloon, partyCake } from './world_sleep.js';
import { v3hex } from './world_sun.js';
import { hold } from './props.js';
import { dog } from './world_moon.js';
import { glowSpr, signTex } from './world_dino.js';
import { trumpet } from './world_big.js';
import { bus as schoolBus } from './world_whisper.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62', scale: 0.56 };
const LISA = { name: 'lisa', skin: '#e8b48c', shirt: '#ff9ec8', style: 'puffer', pants: '#ffffff', hair: 'curly', hairColor: '#e2b04a', shoes: '#ffffff', scarf: '#ffffff', mittens: '#ff5fa2', scale: 0.64 };
const PAT = { name: 'patrick', skin: '#f5d0b5', shirt: '#ffffff', style: 'stripes', stripe: '#ff6fa8', pants: '#3a4a6b', hat: 'cap', capColor: '#ff6fa8', hair: 'short', hairColor: '#8a5a3c', face: { mustache: true }, shoes: '#1d1d1d', scarf: '#ff6fa8', scale: 0.95 };
const SW = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const FOLK = (i, o = {}) => Object.assign({ name: 'f' + i, skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: SW[(i * 3) % 8], style: i % 2 ? 'puffer' : 'plain', stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.96, 1.04, 1.0, 1.08, 0.94][i % 5],
  hat: i % 3 === 0 ? 'beanie' : null, beanie: SW[(i * 5 + 2) % 8], pompom: '#ffffff', scarf: i % 2 ? SW[(i * 7 + 1) % 8] : null }, o);
const KID = (i, o = {}) => FOLK(i + 20, Object.assign({ scale: [0.62, 0.66, 0.6, 0.7, 0.64][i % 5] }, o));
const MAYOR = Object.assign({}, HUSS, { hat: 'tophat', sash: '#e8313f', scarf: null });
const COP = Object.assign({}, HUSS, { hat: 'cap', capColor: '#1f2f5a', shirt: '#2c4a8a', scarf: null, face: { shades: true } });
const FIRE = Object.assign({}, HUSS, { hat: null, hair: 'short', hairColor: '#5a3a22', shirt: '#e2b200', scarf: null });

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { S: '#ff6b6b' }, y: 0.63, size: 92, max: 3, maxChars: 16 };
const GOLD = '#ffd54a', RED = '#ff4d5e', CY = '#5ff3ff', PINK = '#ff8fc8', ORANGE = '#ffb347';

const LOOK = {
  autumn: { top: '#4f86d6', mid: '#f2b880', bot: '#ffe0b0', fog: '#f3c99a', fogN: 150, fogF: 650, hemi: ['#fff1dc', '#b8945a', 1.4], sun: ['#ffcf8a', 2.5], amb: 0.27, dir: [-40, 26, 40] },
  dusk: { top: '#26357a', mid: '#c9707a', bot: '#ffb07a', fog: '#c98a7a', fogN: 120, fogF: 560, hemi: ['#ffd9c0', '#5a4058', 1.2], sun: ['#ff9a5a', 1.8], amb: 0.3, dir: [-50, 16, 30] },
  winter: { top: '#3f8fe0', mid: '#9fd0fb', bot: '#eef6ff', fog: '#dceaf8', fogN: 160, fogF: 700, hemi: ['#f4f8ff', '#a0b0c8', 1.42], sun: ['#fff4e2', 2.3], amb: 0.27, dir: [40, 55, 30] },
  gray: { top: '#7d8aa0', mid: '#aab6c6', bot: '#d6dde6', fog: '#c3cbd6', fogN: 70, fogF: 380, hemi: ['#e8eef5', '#8a94a0', 1.55], sun: ['#e8eef5', 0.8], amb: 0.36, dir: [10, 70, 20] },
  night: { top: '#070c2a', mid: '#18205a', bot: '#3c4482', fog: '#1e2452', fogN: 110, fogF: 560, hemi: ['#b0bcff', '#2e335a', 1.1], sun: ['#c8d4ff', 1.2], amb: 0.3, dir: [-20, 45, 40] },
  spring: { top: '#3a9af0', mid: '#a6dcff', bot: '#fff3d6', fog: '#e6f3ff', fogN: 170, fogF: 720, hemi: ['#fffaf0', '#a8d08a', 1.5], sun: ['#fff2d6', 2.6], amb: 0.27, dir: [40, 62, 30] },
};

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = sleepWorld(E);
  E.scene.updateMatrixWorld(true);
  const HU = C.hall.userData, SH = C.shop.userData, SWG = C.swing.userData;

  // ---------------- look ----------------
  const CC = {}, col = (h) => (CC[h] = CC[h] || new T.Color(h)), SV = {}, sv = (h) => (SV[h] = SV[h] || v3hex(h));
  const _v1 = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3();
  const look = (a, b = a, k = 0) => { const A = LOOK[a], B = LOOK[b]; k = clamp(k);
    C.dome.userData.set(_v1.copy(sv(A.top)).lerp(sv(B.top), k), _v2.copy(sv(A.mid)).lerp(sv(B.mid), k), _v3.copy(sv(A.bot)).lerp(sv(B.bot), k));
    E.fog.color.copy(col(A.fog)).lerp(col(B.fog), k); E.fog.near = lerp(A.fogN, B.fogN, k); E.fog.far = lerp(A.fogF, B.fogF, k);
    E.hemi.color.copy(col(A.hemi[0])).lerp(col(B.hemi[0]), k); E.hemi.groundColor.copy(col(A.hemi[1])).lerp(col(B.hemi[1]), k); E.hemi.intensity = lerp(A.hemi[2], B.hemi[2], k);
    E.sun.color.copy(col(A.sun[0])).lerp(col(B.sun[0]), k); E.sun.intensity = lerp(A.sun[1], B.sun[1], k); E.amb.intensity = lerp(A.amb, B.amb, k);
    E.sunDir = new T.Vector3(lerp(A.dir[0], B.dir[0], k), lerp(A.dir[1], B.dir[1], k), lerp(A.dir[2], B.dir[2], k)).normalize();
    E.scene.background = null;
    const nk = (a === 'night' ? 1 - k : 0) + (b === 'night' ? k : 0), dk = (a === 'dusk' ? 1 - k : 0) + (b === 'dusk' ? k : 0), gk = (a === 'gray' ? 1 - k : 0) + (b === 'gray' ? k : 0);
    C.night.visible = nk > 0.5; C.glows.visible = nk + dk > 0.3 || gk > 0.5; C.glows.children.forEach((g) => { g.material.opacity = 0.85 * clamp(nk + dk + gk * 0.4); });
    SEA.lamp.emissiveIntensity = 0.15 + 1.5 * clamp(nk + dk * 0.7 + gk * 0.3); return nk; };
  const MOONDIR = V(0.42, 0.55, 0.83).normalize();
  const flick = (u, cycles) => 0.5 - 0.5 * Math.cos(Math.PI * 2 * cycles * u);
  const LOOKAT = (t) => {
    if (t < S('yawn')) return ['night', 'night', 0];
    if (t < S('lisa')) return ['autumn', 'autumn', 0];
    if (t < S('spring')) return ['winter', 'winter', 0];
    if (t < S('except')) { const u = clamp((t - S('spring')) / (S('except') - S('spring'))); return ['winter', 'night', u > 0.8 ? 1 : flick(u / 0.8, 2.5)]; }
    if (t < S('mine')) return ['night', 'night', 0];
    if (t < S('but')) return ['winter', 'winter', 0];
    if (t < S('wake')) return ['gray', 'gray', 0];
    if (t < S('waited')) return ['winter', 'winter', 0];
    if (t < S('came')) return ['winter', 'night', flick(clamp((t - S('waited')) / (S('came') - S('waited'))), 3)];
    if (t < S('woke')) return ['winter', 'spring', clamp((t - S('came') - 0.1) / 0.9)];
    if (t < S('final')) return ['spring', 'spring', 0];
    return ['dusk', 'dusk', 0];
  };
  const SEASON = (t) => t < S('yawn') ? ['winter', 'winter', 0] : t < S('lisa') ? ['autumn', 'autumn', 0] : t < S('came') ? ['winter', 'winter', 0]
    : t < S('woke') ? ['winter', 'spring', easeInOut(clamp((t - S('came') - 0.05) / (W('came', 2) + 0.25 - S('came'))))] : t < S('final') ? ['spring', 'spring', 0] : ['autumn', 'autumn', 0];
  const SNOW = (t) => t < S('yawn') ? 0.55 : t < S('lisa') ? 0 : t < S('spring') ? 0.35 : t < S('except') ? 1 : t < S('mine') ? 0.45 : t < S('but') ? 0.18 : t < S('wake') ? 0.8
    : t < S('waited') ? 0.22 : t < S('came') ? 1 : t < S('woke') ? clamp(1 - (t - S('came')) / 0.6) : t < S('final') ? 0 : 0.32 * clamp((t - W('final', 5)) / 0.6);
  const LEAVES = (t) => (t >= S('yawn') && t < S('lisa')) ? 1 : t >= S('final') ? 0.55 : 0;
  const clockTime = (hh, mm) => { HU.hh.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2; HU.mh.rotation.z = -(mm / 60) * Math.PI * 2; };

  // ---------------- camera ----------------
  const mv = (a, b, k, e = easeInOut, o = {}) => E.camMove(a, b, clamp(k), e, o);

  // ---------------- helpers ----------------
  const ramp = (t, t0, d) => easeOut(clamp((t - t0) / d));
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; h.base = o.scale ?? 1; h.root.rotation.order = 'YXZ'; h.ry = h.root.rotation.y; return h; };
  const huss = (x, z, tx, tz, y = 0) => P(HUSS, x, z, tx, tz, y);
  const hp = (h, dy = 0) => E.headPos(h, dy);
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0 || (o.until && t > o.until)) return; lbl(text, o.x ?? 0.5, o.y ?? 0.15, Object.assign({ size: 112, scale: pop(t, t0) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 104, color: '#ffffff', bg: RED, stroke: false, rot: -8, scale: lerp(2.0, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2, p.z]; };
  const once = (s, key, fn) => { s.f = s.f || {}; if (!s.f[key]) { s.f[key] = true; fn(); } };
  const shake = (t, t0, d, a) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
  const punch = (t, t0, a = 0.05, d = 0.25) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
  const puff = (t0, p, n = 12, spread = 2.4, sz = 0.7, life = 0.9, cols = ['#ffffff', '#eef4ff', '#dfe9ff']) => { for (let i = 0; i < n; i++) { const a = i * 2.39; E.breath(t0 + (i % 5) * 0.015, V(p.x + Math.cos(a) * 0.4, p.y + 0.2, p.z + Math.sin(a) * 0.4), V(Math.cos(a) * 1.4, 0.5 + (i % 3) * 0.3, Math.sin(a) * 1.4),
    { size: sz * 0.55, life: life * 0.85, spread, rise: 0.3, color: cols[i % cols.length], opacity: 0.7, glow: 0, n: 1 }); } };
  // snoring Zs (screen-space labels drifting up-right from a head)
  const zz = (t, p, o = {}) => { const [x, y, z] = scr(p); if (z > 1 || x < -0.1 || x > 1.1 || y < -0.05 || y > 0.95) return; const sz = o.size ?? 66, ph = o.ph ?? 0;
    for (let i = 0; i < 3; i++) { const u = (((t * (o.rate ?? 0.55) + ph + i / 3) % 1) + 1) % 1;
      lbl('Z', x + 0.02 + u * (o.dx ?? 0.07), y - 0.03 - u * (o.dy ?? 0.1), { size: sz * (0.5 + u * 0.8), color: o.color ?? '#ffffff', stroke: 8, strokeColor: '#1b2a5a', alpha: Math.sin(u * Math.PI) * (o.alpha ?? 1), rot: -12 + u * 18 }); } };
  const zzAll = (t, list, o = {}) => list.forEach((h, i) => { if (h && !h.awake) zz(t, h.zp ? h.zp() : hp(h, 0.35 * (h.base ?? 1)), Object.assign({ ph: i * 0.37 }, o, h.zo || {})); });
  // little flying bits (feathers, confetti, leaves, cake): burst then drift down, analytic in t
  let BITS = [];
  const BG = { sq: new T.PlaneGeometry(1, 1), feather: new T.PlaneGeometry(1, 0.32), leaf: new T.CircleGeometry(0.5, 5), ball: sphere(0.5, 8, 6) };
  const burst = (t0, o, n, { cols = ['#ffffff'], size = 0.25, speed = 4, k = 3, fall = 1.0, grav = 0, spin = 6, shape = 'sq', up = 0.5, life = 3, seed = 1, dir = null, cone: cn = 0.6, floor = 0.04 } = {}) => {
    const R = rng(seed); for (let i = 0; i < n; i++) { const m = new T.Mesh(BG[shape], mat(cols[i % cols.length], { side: T.DoubleSide })); m.castShadow = false; m.scale.setScalar(size * (0.7 + R() * 0.6)); m.visible = false; E.add(m);
      const v = V(R() - 0.5, R() * 0.8 + up - 0.2, R() - 0.5).normalize().multiplyScalar(speed * (0.5 + R() * 0.8)); if (dir) v.lerp(dir.clone().multiplyScalar(speed), cn);
      BITS.push({ m, t0: t0 + R() * 0.05, o: o.clone(), v, k, fall: fall * (0.7 + R() * 0.6), grav, spin: (R() - 0.5) * spin * 2, ph: R() * 6, life, floor }); } };
  const bitsUpdate = (t) => { for (const b of BITS) { const a = t - b.t0; if (a < 0 || a > b.life) { b.m.visible = false; continue; } b.m.visible = true; const e = (1 - Math.exp(-a * b.k)) / b.k;
    b.m.position.set(b.o.x + b.v.x * e + Math.sin(a * 2.2 + b.ph) * 0.25 * b.fall, Math.max(b.floor, b.o.y + b.v.y * e - b.fall * a - 0.5 * b.grav * a * a), b.o.z + b.v.z * e + Math.cos(a * 1.9 + b.ph) * 0.2 * b.fall);
    b.m.rotation.set(a * b.spin + b.ph, a * b.spin * 0.7, b.ph); } };
  const CONF = ['#ff5a5a', '#ffd54a', '#2fb5a3', '#7a5ce0', '#ff8a3d', '#ffffff', '#5fb8ff'];
  const LEAF = ['#e8731f', '#f2a12a', '#c9452a', '#ffcf3a'];
  // poses
  const SLEEPSTAND = (t, ph = 0) => ({ headX: 18 + Math.sin(t * 1.6 + ph) * 3, roll: Math.sin(t * 0.9 + ph) * 2.5, armLz: -3, armRz: 3, legRx: -12, bob: -0.05 + Math.sin(t * 1.6 + ph) * 0.02 });
  const SIT = (o = {}) => Object.assign({ legLx: -90, legRx: -90, bob: -0.95, armLx: -40, armRx: -40 }, o);
  const YAWN = (k, t = 0) => ({ armLx: -lerp(0, 168, k), armRx: -lerp(0, 168, k), armLz: -lerp(4, 22, k), armRz: lerp(4, 22, k), headX: -16 * k, lean: -6 * k, bob: 0.06 * k * (1 + Math.sin(t * 3) * 0.2) });
  const mixP = (a, b, k) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = lerp(a[key] ?? 0, b[key] ?? 0, k); return o; };
  // somebody lying on their back (feet at x,z; head towards -dir of ry), or tipping over from standing (k 0..1, side: -1 back, 1 face down, 'l'/'r' sideways)
  const tip = (h, k, side = -1) => { const s = h.base; if (side === 'l' || side === 'r') { h.root.rotation.set(0, h.ry, (side === 'l' ? 1 : -1) * Math.PI / 2 * k); h.root.position.y = (h.y0 || 0) + 0.62 * s * k; }
    else { h.root.rotation.set(side * Math.PI / 2 * k, h.ry, 0); h.root.position.y = (h.y0 || 0) + 0.6 * s * k; } };
  const fallK = (t, t0) => { const u = clamp((t - t0) / 0.42); const b = u < 1 ? easeIn(u) : 1; const r = t > t0 + 0.42 ? Math.sin((t - t0 - 0.42) * 18) * Math.exp(-(t - t0 - 0.42) * 7) * 0.06 : 0; return b - r; };
  // buried in snow up to the neck (head centre at headY), with a white mound
  const snowM = mat('#f7faff', { roughness: 0.95 });
  const mound = (x, z, rx, h, rz = rx, y = 0) => { const m = mesh(sphere(1, 24, 14), snowM); m.scale.set(rx, h, rz); m.position.set(x, y, z); E.add(m); return m; };
  const buried = (o, x, z, tx, tz, headY) => { const h = P(o, x, z, tx, tz); h.root.position.y = headY - 4.62 * h.base; h.apply({ armLz: 4, armRz: -4 }); h.setExpr('sleep'); h.mound = mound(x, z, 1.7 * Math.max(0.75, h.base), headY - 0.45 * h.base); return h; };
  const snowCap = (h, w = 1.3, ht = 0.4) => { const c = mesh(rbox(w, ht, w * 0.95, ht * 0.45), snowM); c.position.y = (h.o.hat === 'beanie' ? 1.62 : h.o.hat === 'cap' ? 1.5 : 1.32); h.head.add(c); return c; };
  const shoulderSnow = (h) => { for (const s of [-1, 1]) { const c = mesh(rbox(0.9, 0.3, 1.0, 0.14), snowM); c.position.set(s * 0.62, 2.12, 0); h.body.add(c); } };
  // dogs
  const doggo = (colr, x, z, ry, asleep = true) => { const d = dog(colr, false); d.rotation.order = 'YXZ'; d.position.set(x, asleep ? -0.5 : 0, z); d.rotation.y = ry; E.add(d);
    d.userData.eyes = d.userData.head.children.filter((m) => m.isMesh && m.geometry.parameters && m.geometry.parameters.radius === 0.08);
    d.userData.eyes.forEach((e) => e.scale.set(asleep ? 1.7 : 1, asleep ? 0.25 : 1, asleep ? 0.5 : 1)); if (asleep) d.userData.head.rotation.x = 0.28; return d; };
  const bubble = (d) => { const b = mesh(sphere(1, 16, 12), mat('#bfe8ff', { roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false })); b.position.set(0.05, 0.02, 0.8); d.userData.head.add(b); return b; };
  // props
  const leafPile = (x, z, r = 1.6, n = 9, seed = 3) => { const g = new T.Group(); const R = rng(seed); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = R() * r * 0.6; const b = mesh(sphere(r * (0.35 + R() * 0.25), 10, 8), SEA.leaf[i % 3]); b.position.set(Math.cos(a) * d, r * 0.12, Math.sin(a) * d); b.scale.y = 0.55; g.add(b); } g.position.set(x, 0, z); E.add(g); return g; };
  const pumpkin = (s = 0.6) => { const g = new T.Group(); for (let i = 0; i < 6; i++) { const b = mesh(sphere(0.55 * s, 14, 10), mat('#ff8a1f')); b.scale.set(0.62, 0.9, 1); b.rotation.y = i / 6 * Math.PI; b.position.y = 0.45 * s; g.add(b); }
    const st = mesh(cyl(0.07 * s, 0.1 * s, 0.35 * s, 6), mat('#4f7a2f')); st.position.y = 0.95 * s; g.add(st); return g; };
  const rake = () => { const g = new T.Group(); const h = mesh(cyl(0.05, 0.05, 2.6, 6), mat('#a86a3a')); h.position.y = -0.5; g.add(h); const hd = mesh(box(0.9, 0.08, 0.12), mat('#5a5f6a')); hd.position.y = -1.8; g.add(hd);
    for (let i = 0; i < 7; i++) { const tn = mesh(box(0.04, 0.3, 0.04), mat('#5a5f6a')); tn.position.set(-0.4 + i * 0.133, -1.95, 0.05); g.add(tn); } return g; };
  const cup = (c = '#ffffff') => { const g = new T.Group(); const b = mesh(cyl(0.16, 0.13, 0.32, 12), mat(c)); g.add(b); const h = mesh(torus(0.09, 0.025, 6, 12), mat(c)); h.position.set(0.18, 0.02, 0); g.add(h); return g; };
  const crate = (w = 1.4, h = 1.1) => { const c = mesh(rbox(w, h, w, 0.05), mat('#b07a48')); c.position.y = h / 2; return c; };
  const shovel = () => { const g = new T.Group(); const h = mesh(cyl(0.05, 0.05, 2.2, 6), mat('#a86a3a')); h.position.y = 1.1; g.add(h); const b = mesh(rbox(0.7, 0.8, 0.06, 0.03), mat('#e2394c')); b.position.y = -0.2; g.add(b);
    const gr = mesh(box(0.5, 0.08, 0.08), mat('#2b2b33')); gr.position.y = 2.2; g.add(gr); return g; };
  const scoopTower = (n = 9) => { const g = new T.Group(); const c = mesh(cone(0.26, 0.75, 12), mat('#d9a35b')); c.rotation.x = Math.PI; g.add(c); const cs = ['#ff9ec4', '#fff2c4', '#7a4a2a', '#b8f2d0', '#ffd54a', '#c9a2ff'];
    const sc = []; for (let i = 0; i < n; i++) { const b = mesh(sphere(0.3, 12, 10), mat(cs[i % 6], { roughness: 0.7 })); b.position.y = 0.45 + i * 0.44; g.add(b); sc.push(b); } g.userData.sc = sc; return g; };
  const smear = (h) => { for (const [x, y, c, s] of [[-0.24, 0.4, '#ff9ec4', 0.16], [0.2, 0.36, '#7a4a2a', 0.14], [0.02, 0.3, '#fff2c4', 0.12], [0.33, 0.52, '#ff9ec4', 0.1], [-0.36, 0.58, '#7a4a2a', 0.09]]) {
    const m = mesh(sphere(s, 10, 8), mat(c, { roughness: 0.6 })); m.scale.z = 0.35; m.position.set(x, y, 0.6); h.head.add(m); } };
  const fireHelmet = (h) => { const g = new T.Group(); const r = mat('#d62828', { roughness: 0.35 });
    const d = mesh(new T.SphereGeometry(0.78, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), r); d.position.y = 1.02; g.add(d);
    const b = mesh(cyl(0.98, 1.02, 0.08, 24), r); b.scale.z = 1.25; b.position.set(0, 1.04, -0.12); g.add(b);
    const rd = mesh(box(0.14, 0.12, 1.5), r); rd.position.y = 1.78; g.add(rd);
    const sh = mesh(rbox(0.5, 0.55, 0.06, 0.08), mat('#ffd54a', { metalness: 0.4, roughness: 0.3 })); sh.position.set(0, 1.5, 0.74); sh.rotation.x = -0.35; g.add(sh); h.head.add(g); return g; };
  const badge = (h) => { const b = mesh(rbox(0.34, 0.36, 0.06, 0.05), mat('#ffd54a', { metalness: 0.5, roughness: 0.3 })); b.position.set(0, 1.24, 0.69); h.head.add(b); const s = mesh(rbox(0.3, 0.36, 0.05, 0.05), mat('#ffd54a', { metalness: 0.5, roughness: 0.3 })); s.position.set(-0.55, 1.55, 0.6); h.body.add(s); };
  const partyHat = (h, c = '#7a5ce0') => { const p = mesh(cone(0.42, 1.0, 14), mat(c)); p.position.set(0.1, 1.62, 0); p.rotation.z = -0.15; h.head.add(p); const pp = mesh(sphere(0.14, 8, 6), mat('#ffd54a')); pp.position.set(0.18, 2.13, 0); h.head.add(pp); };
  const leavesOn = (h, n = 7, seed = 5) => { const R = rng(seed); for (let i = 0; i < n; i++) { const m = mesh(BG.leaf, mat(LEAF[i % 4], { side: T.DoubleSide })); m.scale.setScalar(0.45 + R() * 0.2);
    if (i < 3) { m.position.set((R() - 0.5) * 1.0, 1.25 + R() * 0.25, (R() - 0.5) * 0.8); m.rotation.set(-1.2 + R() * 0.5, R() * 3, 0); h.head.add(m); } else { m.position.set((R() - 0.5) * 1.8, 0.4 + R() * 1.5, 0.62); m.rotation.set(0, 0, R() * 3); h.body.add(m); } } };
  // Huss's beanie as one detachable group
  const hatGroup = (h) => { const g = new T.Group(); h.head.add(g); for (const m of [...h.head.children]) if (m.isMesh && m.position.y > 0.8) g.add(m); return g; };
  const dsock = (x, y, z) => { const p = new T.Group(); p.rotation.order = 'XYZ'; p.position.set(x, y, z); E.add(p); const sk = giantSock(1.0); sk.position.y = -0.25; sk.rotation.y = Math.PI / 2; p.add(sk);
    const ring = mesh(torus(1.22, 0.16, 8, 24), snowM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.0; p.add(ring); p.updateMatrixWorld(true); return p; };
  const lhp = (s, dy = 0.3) => { s.p.updateMatrixWorld(true); return hp(s.l, dy); };
  const LISAHEAD = 0.72;   // her head centre above the sock's hanging point
  const lisaInSock = (p, ex = 'sleep') => { const l = new E.Human(LISA); l.base = LISA.scale; l.root.position.set(0, LISAHEAD - 4.62 * LISA.scale, 0.05); l.apply({ armLz: 8, armRz: -8, headX: 10 }); l.setExpr(ex); p.add(l.root); return l; };
  const SOCKX = -9.5, SOCKP = V(SOCKX, lineY(SOCKX), DZ.LINE[0].z), LH = V(SOCKX, SOCKP.y + LISAHEAD, DZ.LINE[0].z);

  // ---------------- per-frame world state ----------------
  const shots = [];
  const add = (at, name, enter, update, extra = {}) => shots.push(Object.assign({ at, name,
    enter: (E, s) => { E.setEnv('dozebury'); BITS = []; s.f = {}; s.fp = s.fp || [0, 2, 0]; SWG.swings.forEach((p) => p.rotation.set(0, 0, 0)); SH.fills.forEach((f) => { f.visible = true; }); C.bench.visible = false;
      HU.clk.position.set(0, DZ.CLOCK.y, 2.8); HU.clk.rotation.set(0, 0, 0); HU.bells.forEach((b, i) => b.rotation.set(0, 0, (i ? 1 : -1) * 0.45)); HU.hammer.rotation.set(0, 0, 0); clockTime(6, 59); enter && enter(E, s); },
    update: (E, lt, t, s) => { const [a, b, k] = LOOKAT(t); look(a, b, k); const [sa, sb, sk] = SEASON(t); setSeason(sa, sb, sk); for (const p of E.points) p.intensity = 0;
      SEA.win.emissiveIntensity = 0; E.focus(...s.fp); update(E, lt, t, s); bitsUpdate(t);
      const cp = E.camera.position; C.dome.position.copy(cp); C.night.position.copy(cp);
      C.moon.position.copy(MOONDIR).multiplyScalar(600); C.moon.scale.setScalar(30); C.moon.lookAt(E.camera.position); C.moonGlow.position.copy(C.moon.position); C.moonGlow.scale.setScalar(110);
      C.snow.userData.update(t, cp, SNOW(t)); C.leaves.userData.update(t, cp, LEAVES(t)); } }, extra));

  // the autumn crowd (yawn + drop): [cfg, x, z, facing target, fall side, extra]
  const CROWD = () => [
    [FOLK(1), -1.7, 7.0, [2, 16], -1, 'rake'], [FOLK(4), 1.8, 7.6, [-1, 16], 1, 'pumpkin'], [KID(0), -0.9, 9.6, [0.5, 16], -1, null], [KID(2), 1.1, 9.9, [0, 16], 'sit', 'leaf'],
    [LISA, -3.3, 3.6, [0, 14], 'l', 'cup'], [PAT, 3.4, 3.2, [0, 14], 'stand', null], [FOLK(7), 0.2, 4.2, [0, 16], 1, null], [FOLK(12), -5.6, 0.4, [0, 12], -1, null], [FOLK(13), 5.8, -0.2, [0, 12], 'r', null],
    [FOLK(9), -1.7, -1.0, [0, 12], 1, 'band'], [FOLK(10), 1.6, -1.6, [0, 12], -1, 'band']];
  const buildCrowd = (s) => { s.c = CROWD().map(([o, x, z, tg, side, what], i) => { const y0 = what === 'band' ? 1.0 : 0; const h = P(o, x, z, tg[0], tg[1], y0); h.y0 = y0; h.side = side; h.d = ((i * 7) % 11) * 0.03; h.what = what; h.i = i;
      if (what === 'rake') { const r = rake(); hold(h, r, 1, [0, 0.2, 0.2]); h.rk = r; }
      if (what === 'pumpkin') { const p = pumpkin(0.62); hold(h, p, 1, [-0.55, -0.35, 0.1]); }
      if (what === 'cup') { const c = cup('#ff8fc8'); hold(h, c, 1, [0, 0.1, 0]); }
      if (what === 'leaf') { const m = mesh(BG.leaf, mat('#e8731f', { side: T.DoubleSide })); m.scale.setScalar(0.7); hold(h, m, 1, [0, 0.3, 0]); }
      return h; });
    s.dg = doggo('#c8894e', 4.9, 4.0, -0.6, false); s.dg.position.y = 0; s.dg.scale.setScalar(0.7);
    s.lp = [leafPile(-1.6, 4.9, 1.7, 10, 3), leafPile(1.9, 10.8, 1.3, 7, 8), leafPile(-4.6, 1.8, 1.5, 8, 11)]; };
  const crowdPose = (s, t, mode) => { s.c.forEach((h) => { const tY = W('yawn', 6) + h.d * 0.5, tD = W('drop', 2) - 0.12 + h.d;
    const yk = clamp((t - tY) / 0.35) * (1 - clamp((t - tY - 1.15) / 0.4) * (mode === 'drop' ? 0 : 1));
    let p = h.what === 'rake' ? { armRx: -50 + Math.sin(t * 5) * 16, armLx: -40 + Math.sin(t * 5) * 16, lean: 10 } : h.what === 'band' ? { armRx: -70, armLx: -70, armLz: 20, armRz: -20 } : E.A.idle(t, h.i);
    if (h.side === 'stand') { p = mixP(p, YAWN(1, t), yk); h.awake = true; if (mode === 'drop' && t > tD) { p = SLEEPSTAND(t, 1); h.awake = false; } h.apply(p); h.setExpr(t > tD && mode === 'drop' ? 'sleep' : yk > 0.3 ? 'yawn' : 'happy'); return; }
    if (mode === 'drop' && t > tD) { const k = fallK(t, tD); if (h.side === 'sit') { const sk = clamp((t - tD) / 0.3); h.apply(mixP(YAWN(1, t), SIT({ headX: 28, armLx: -10, armRx: -10 }), sk)); h.root.position.y = h.y0 - 0.98 * h.base * sk; }
        else { tip(h, k, h.side); h.apply({ armLz: -30 * (1 - k) - 8, armRz: 30 * (1 - k) + 8, armLx: -20, armRx: -20, headX: 0 }); }
      h.setExpr('sleep'); h.awake = false; return; }
    h.root.rotation.set(0, h.ry, 0); h.root.position.y = h.y0; h.apply(mixP(p, YAWN(1, t), yk)); h.setExpr(yk > 0.3 ? 'yawn' : h.what === 'band' ? 'joy' : 'happy'); h.awake = true; }); };

  // ===================================================================== 1. hook: the whole town asleep under the snow
  add('hook', 'hook', (E, s) => { s.fp = [0, 3, 2];
    const B = [[FOLK(2), -4.2, 4.6, 2.3], [KID(1), -1.0, 8.0, 1.75], [FOLK(5), 2.6, 5.8, 2.25], [FOLK(8), 5.6, 2.2, 2.35], [KID(3), -6.6, 0.8, 1.8], [FOLK(11), 0.8, 1.6, 2.2]];
    s.b = B.map(([o, x, z, hy]) => buried(o, x, z, x * 0.3, 30, hy)); s.b.forEach((h, i) => { snowCap(h, 1.25, 0.35); h.zo = { size: 58 + (i % 3) * 8 }; });
    s.dg = doggo('#8a6a4e', -2.8, 11.2, 0.4); s.dm = mound(-2.8, 10.9, 1.0, 0.75, 1.3); s.bb = bubble(s.dg); },
    (E, lt, t, s) => { mv({ pos: [3.0, 3.3, 27], look: [0, 6.0, -8], fov: 50 }, { pos: [2.2, 3.9, 22.5], look: [0, 6.2, -9], fov: 50 }, lt / 2.3, (x) => x);
      clockTime(2, 17); const br = Math.max(0, Math.sin(t * 4.2)); s.bb.scale.setScalar(0.06 + br * 0.24);
      zzAll(t, s.b); zz(t, V(-2.8, 1.4, 11.5), { size: 54, ph: 0.6 });
      for (const [x, y, z, sz, ph] of [[-17.9, 11.2, -35], [3.2, 9.6, -38.5]]) zz(t, V(x, y, z), { size: 52, ph: x * 0.1, alpha: 0.85 }); });
  // ===================================================================== 2. November 1st: the whole town yawns
  add('yawn', 'yawn', (E, s) => { s.fp = [0, 2, 6]; buildCrowd(s); },
    (E, lt, t, s) => { mv({ pos: [0.4, 3.7, 20.6], look: [0, 3.1, 4.5], fov: 48 }, { pos: [0.3, 3.8, 19.0], look: [0, 3.15, 4.5], fov: 48 }, lt / 2.4);
      crowdPose(s, t, 'yawn'); s.dg.rotation.y = -0.6 + Math.sin(t * 2) * 0.1; s.dg.userData.tail.rotation.z = Math.sin(t * 9) * 0.4;
      tag(t, W('yawn', 1), 'NOVEMBER 1', { color: ORANGE, size: 108, y: 0.14, strokeColor: '#5a2a0a' }); });
  // ===================================================================== 3. ...and falls asleep wherever they are
  add('drop', 'drop', (E, s) => { s.fp = [0, 1, 4]; buildCrowd(s);
    const tD = W('drop', 2) - 0.12; s.c.forEach((h) => { if (h.side === 'stand') return; const fp = h.root.position.clone(); const d = h.side === 'l' || h.side === 'r' ? 2.0 : 2.4 * h.base;
      const dir = V(Math.sin(h.ry), 0, Math.cos(h.ry)).multiplyScalar(h.side === 1 ? d : h.side === -1 ? -d : 0); burst(tD + h.d + 0.38, fp.add(dir).setY(0.3 + h.y0), 7, { cols: LEAF, shape: 'leaf', size: 0.42, speed: 3, k: 4, fall: 0.6, up: 0.9, life: 1.6, seed: h.i + 4 }); }); },
    (E, lt, t, s) => { mv({ pos: [0.6, 4.2, 20.5], look: [0, 2.0, 3], fov: 54 }, { pos: [0.4, 8.2, 19.0], look: [0, 1.2, 2.5], fov: 54 }, lt / 1.66);
      crowdPose(s, t, 'drop'); const tD = W('drop', 2) - 0.12; const dk = fallK(t, tD + 0.2); s.dg.position.y = -0.5 * clamp(dk); s.dg.userData.head.rotation.x = 0.28 * clamp(dk);
      if (t > tD + 0.5) { zzAll(t, s.c.filter((h, i) => i % 2 === 0 || h.side === 'stand'), { size: 48 }); } });
  // ===================================================================== 4. Lisa sleeps in a giant sock
  add('lisa', 'lisa', (E, s) => { s.fp = [SOCKX, 4, -11]; s.p = dsock(SOCKP.x, SOCKP.y, SOCKP.z); s.l = lisaInSock(s.p); },
    (E, lt, t, s) => { mv({ pos: [-8.6, 6.1, 2.2], look: [SOCKX + 0.4, 5.25, -11], fov: 48 }, { pos: [-8.8, 6.2, 0.8], look: [SOCKX + 0.4, 5.3, -11], fov: 48 }, lt / 1.5);
      s.p.rotation.x = Math.sin(t * 1.4) * 0.06; s.l.apply({ armLz: 8, armRz: -8, headX: 10 + Math.sin(t * 1.4) * 4 }); zz(t, lhp(s), { size: 70 });
      E.overlay.zoomPunch = punch(t, W('lisa', 5), 0.05); });
  // ===================================================================== 5. Patrick sleeps standing up, like a horse
  const PP = V(4.5, 0, 9);
  add('patrick', 'patrick', (E, s) => { s.fp = [PP.x, 2, PP.z]; s.p = P(PAT, PP.x, PP.z, PP.x + 0.4, 20); snowCap(s.p, 1.32, 0.42); shoulderSnow(s.p);
    const hb = mesh(rbox(2.2, 1.3, 1.4, 0.1), mat('#e8c25a')); hb.position.set(PP.x + 2.3, 0.65, PP.z - 0.6); hb.rotation.y = 0.3; E.add(hb); const hs = mesh(rbox(2.3, 0.3, 1.5, 0.12), snowM); hs.position.set(PP.x + 2.3, 1.38, PP.z - 0.6); hs.rotation.y = 0.3; E.add(hs);
    puff(W('patrick', 6) + 0.05, hp(s.p, 0).add(V(0, -0.35, 0.7)), 6, 1.0, 0.45, 0.8); },
    (E, lt, t, s) => { mv({ pos: [PP.x + 0.7, 3.6, PP.z + 7.4], look: [PP.x, 3.7, PP.z], fov: 46 }, { pos: [PP.x + 0.5, 3.8, PP.z + 6.2], look: [PP.x, 3.8, PP.z], fov: 46 }, lt / 2.3);
      const hk = t > W('patrick', 6) && t < W('patrick', 6) + 0.4 ? Math.sin((t - W('patrick', 6)) * 60) * 3 : 0;
      s.p.apply(Object.assign(SLEEPSTAND(t), { headY: hk })); s.p.setExpr('sleep'); zz(t, hp(s.p, 0.5), { size: 72 }); });
  // ===================================================================== 6. even the dogs snore
  const DH = V(12.5, 0, 12.5);
  add('dogs', 'dogs', (E, s) => { s.fp = [DH.x, 1, DH.z + 2];
    const hs = new T.Group(); hs.position.copy(DH); E.add(hs); const w = mesh(box(2.6, 2.0, 2.8), mat('#c0392b')); w.position.y = 1.0; hs.add(w); const rf = mesh(roofGeoLocal(2.8, 1.3, 2.6), mat('#6b3f2a')); rf.position.y = 2.0; hs.add(rf);
    const sn = mesh(roofGeoLocal(2.9, 1.3, 2.5), snowM); sn.position.y = 2.18; hs.add(sn); const dr = mesh(rbox(1.1, 1.3, 0.1, 0.3), mat('#2a1a14')); dr.position.set(0, 0.7, 1.41); hs.add(dr);
    const pl = new T.Mesh(new T.PlaneGeometry(1.2, 0.36), new T.MeshStandardMaterial({ map: signTex('REX', '#ffd54a', '#5a2a0a', 512, 154, 120, '#5a2a0a'), roughness: 0.8 })); pl.position.set(0, 1.62, 1.42); hs.add(pl);
    s.d = [doggo('#c8894e', DH.x - 1.2, DH.z + 2.6, 0.35), doggo('#f2f2f2', DH.x + 1.3, DH.z + 3.0, -0.4)]; s.d[1].scale.setScalar(0.85); s.d.forEach((d) => { d.position.y = -0.3; }); s.b = s.d.map(bubble);
    mound(DH.x, DH.z + 2.8, 2.8, 0.16, 1.5); },
    (E, lt, t, s) => { mv({ pos: [DH.x + 0.4, 2.4, DH.z + 11.4], look: [DH.x, 0.9, DH.z + 2.7], fov: 44 }, { pos: [DH.x + 0.2, 2.2, DH.z + 10.1], look: [DH.x, 0.85, DH.z + 2.7], fov: 44 }, lt / 1.1);
      s.d.forEach((d, i) => { const ph = t * 4.0 + i * 2.1, br = Math.max(0, Math.sin(ph)); s.b[i].scale.setScalar(0.06 + br * (i ? 0.22 : 0.3)); d.userData.head.rotation.x = 0.28 + br * 0.05; d.userData.tail.rotation.z = Math.sin(t * 1.5 + i) * 0.1;
        d.position.y = -0.3 + br * 0.03; zz(t, V(d.position.x, 1.8, d.position.z), { size: 52, ph: i * 0.5 }); });
      E.overlay.zoomPunch = punch(t, W('dogs', 3), 0.04); });
  // ===================================================================== 7. ...nobody wakes up until spring (days fly by, the snow piles up)
  add('spring', 'spring', (E, s) => { s.fp = [0, 2, 2];
    s.m = [[-5, 3, 0.2], [3, 6, 2.6], [-1.5, 9, 1.1], [6.5, 1, 0.3], [-7.5, 7.5, 0.9], [1, -1.5, 1.8], [-3.5, -6.5, 1.2], [7.5, 9.5, 2.2]].map(([x, z, ry]) => { const m = mound(x, z, 1.0, 0.4, 2.2); m.rotation.y = ry; return m; }); },
    (E, lt, t, s) => { mv({ pos: [7.5, 12.5, 33], look: [0, 3.5, -6], fov: 52 }, { pos: [5.5, 10.5, 28.5], look: [0, 4.0, -7], fov: 52 }, lt / 1.75, (x) => x);
      const u = clamp(lt / 1.6); s.m.forEach((m, i) => { m.scale.y = 0.35 + u * (0.7 + (i % 3) * 0.12); m.scale.x = 1.0 + u * 0.35; });
      clockTime(6 + lt * 40, (lt * 480) % 60); });
  // ===================================================================== 8. nobody... except me
  const HE = V(4.5, 0, 4.0);
  add('except', 'except', (E, s) => { s.fp = [1, 1.5, 4];
    s.r = [[FOLK(2), -4.4, 4.4, 2.05], [FOLK(5), -1.5, 4.0, 1.95], [KID(1), 1.5, 4.3, 1.62]].map(([o, x, z, hy]) => buried(o, x, z, x * 0.6 + 0.6, 14, hy)); s.r.forEach((h) => snowCap(h, 1.2, 0.32));
    s.h = buried(HUSS, HE.x, HE.z, HE.x - 0.8, 14, 1.72); s.h.awake = true; s.h.setExpr('neutral'); },
    (E, lt, t, s) => { const tx = W('except', 1), tm = W('except', 2);
      if (t < tx) mv({ pos: [-3.4, 2.05, 9.2], look: [-2.2, 1.75, 4.2], fov: 46 }, { pos: [3.9, 2.05, 8.7], look: [4.3, 1.78, 4.0], fov: 46 }, lt / (tx - S('except')));
      else E.cam([4.15, 1.95, 7.7], [4.45, 1.78, 4.0], { fov: 44 });
      E.overlay.zoomPunch = punch(t, tx, 0.07, 0.3);
      zzAll(t, s.r, { size: 56 });
      const ey = t < tx ? 'neutral' : t < tm + 0.05 ? 'wow' : 'joy'; s.h.setExpr(Math.floor(t * 3) % 7 === 0 && t < tx ? 'blink' : ey);
      s.h.apply({ armLz: 4, armRz: -4, headY: t > tm ? -10 : Math.sin(t * 3) * 6, headZ: t > tm ? 8 : 0 }); });
  // ===================================================================== 9. allergic to pillows
  add('me', 'me', (E, s) => { s.fp = [HE.x, 1.5, HE.z]; s.h = huss(HE.x, HE.z, HE.x - 0.4, 14); s.pl = pillow('#ffffff'); hold(s.h, s.pl, 1, [-0.5, 0.15, 0.25]); s.pl.rotation.set(0.2, 0, 1.3);
    mound(HE.x - 1.9, HE.z - 1.4, 1.2, 1.6); mound(HE.x + 2.2, HE.z - 2.5, 1.3, 1.7); const ps = W('me', 8);
    burst(ps + 0.02, V(HE.x, 2.35, HE.z + 0.7), 46, { cols: ['#ffffff', '#f4f6ff', '#fffaf0'], shape: 'feather', size: 0.34, speed: 7, k: 5, fall: 0.55, up: 0.7, spin: 4, life: 3.2, seed: 9 });
    puff(ps, V(HE.x, 2.3, HE.z + 0.8), 10, 2.6, 0.9, 0.7); },
    (E, lt, t, s) => { const ps = W('me', 8), hk = W('me', 3);
      mv({ pos: [HE.x + 0.35, 2.45, HE.z + 4.6], look: [HE.x, 2.2, HE.z], fov: 46 }, { pos: [HE.x + 0.25, 2.4, HE.z + 4.0], look: [HE.x, 2.2, HE.z], fov: 46 }, lt / 2.1, easeInOut, { shake: shake(t, ps, 0.35, 0.18), t });
      let p, ex;
      if (t < hk + 0.35) { p = { armRx: -88, armRz: -14, armLz: -6, headX: 0 }; ex = t > hk ? 'happy' : 'joy'; }
      else if (t < ps - 0.42) { p = { armRx: -88, armRz: -8, armLz: -6, headX: -4 }; ex = 'happy'; }
      else if (t < ps) { const k = clamp((t - (ps - 0.42)) / 0.4); p = { armRx: -88, armRz: -8, armLz: -6, headX: -22 * k, lean: -8 * k }; ex = 'squint'; }
      else { const k = clamp((t - ps) / 0.1); p = { armRx: -60, armRz: -20, armLz: -30, armLx: -30, headX: lerp(-22, 26, k), lean: lerp(-8, 14, k) }; ex = t < ps + 0.5 ? 'sneeze' : 'unimpressed'; }
      s.h.apply(p); s.h.setExpr(ex); s.pl.visible = t < ps + 0.03;
      E.overlay.flash = punch(t, ps, 0.35, 0.18); E.overlay.zoomPunch = punch(t, ps, 0.06, 0.3); });
  // ===================================================================== 10. so every winter, the whole town is mine
  add('mine', 'mine', (E, s) => { s.fp = [0, 2, 4]; s.h = huss(0, 1, 0, 20);
    s.b = [[FOLK(3), -6.5, -1, 2.2], [FOLK(6), 6.2, -2.4, 2.3], [KID(4), -5.2, 8.5, 1.7], [FOLK(14), 7.4, 9.4, 2.2], [FOLK(15), -9.4, 4.6, 2.25], [KID(0), 9.2, 3.2, 1.75], [FOLK(16), -2.5, -8.5, 2.3], [FOLK(17), 3.5, -9.2, 2.2]].map(([o, x, z, hy]) => buried(o, x, z, 0, 20, hy));
    s.b.forEach((h) => snowCap(h, 1.2, 0.3)); },
    (E, lt, t, s) => { const tm = W('mine', 7);
      mv({ pos: [0.5, 2.0, 11.5], look: [0, 2.0, 3], fov: 50 }, { pos: [0.8, 10.5, 19.5], look: [0, 1.6, 2], fov: 52 }, lt / 1.85, easeInOut);
      const z = lerp(0.5, 6.8, easeOut(clamp(lt / 1.3))); s.h.root.position.set(Math.sin(t * 2.2) * 0.6, 0, z);
      if (t < tm - 0.15) { s.h.apply(Object.assign(E.A.run(t), { armLz: -78, armRz: 78, armLx: 0, armRx: 0, roll: Math.sin(t * 2.2) * 14 })); s.h.root.rotation.set(0, Math.sin(t * 2.2) * 0.4, 0); s.h.setExpr('joy'); }
      else { s.h.root.rotation.set(0, 0, 0); s.h.apply(E.A.cheer(t)); s.h.setExpr('joy'); }
      zzAll(t, s.b, { size: 44 }); });
  // ===================================================================== 11. ice cream for breakfast
  const CX = 21.75, CZ = -4.3;   // front of the SCOOPS counter (counter top 2.6)
  const IZ = -5.85;
  add('icecream', 'icecream', (E, s) => { s.fp = [CX, 2, IZ]; s.h = huss(CX + 0.05, IZ, CX - 10, IZ, 2.62 - 1.05 * HUSS.scale); s.tw = scoopTower(6); hold(s.h, s.tw, 1, [0, 0.0, 0.25]);
    SH.fills.forEach((f, i) => { f.visible = i % 2 === 1; }); },
    (E, lt, t, s) => { const tb = W('icecream', 7);
      mv({ pos: [12.6, 4.5, IZ - 0.05], look: [CX + 0.6, 3.55, IZ], fov: 60 }, { pos: [13.9, 4.45, IZ - 0.05], look: [CX + 0.6, 3.6, IZ], fov: 60 }, lt / 1.9);
      const bite = t > tb && t < tb + 0.4; s.h.apply(SIT({ legLx: -80 + Math.sin(t * 5) * 14, legRx: -80 - Math.sin(t * 5) * 14, armRx: bite ? -138 : -118, armRz: -16, armLx: -20, armLz: -20, headX: bite ? -14 : -10 }));
      s.h.setExpr(bite ? 'joy' : t > tb + 0.4 ? 'laugh' : 'happy'); s.tw.rotation.z = Math.sin(t * 3.1) * 0.08; s.tw.rotation.x = (bite ? 2.41 : 2.06) + Math.sin(t * 2.3) * 0.05;
      if (t > tb + 0.12) s.tw.userData.sc[5].visible = false;
      tag(t, tb, '7:00 AM', { color: GOLD, y: 0.8, size: 110 }); E.overlay.zoomPunch = punch(t, tb + 0.1, 0.05); });
  // ===================================================================== 12. I drive the school bus
  add('bus', 'bus', (E, s) => { s.fp = [-6, 1, 24]; s.b = schoolBus(); s.b.position.set(-16, 0, DZ.ROAD); E.add(s.b);
    s.ws = mesh(box(0.1, 1.2, 2.6), mat('#9fd6ff', { roughness: 0.1, metalness: 0.2 })); s.ws.position.set(5.02, 2.95, 0); s.b.add(s.ws);
    s.h = new E.Human(HUSS); s.h.base = HUSS.scale; s.h.root.rotation.order = 'YXZ'; s.h.root.rotation.set(0, Math.PI / 2, -0.62); s.h.root.position.set(3.1, 0.92, -0.5); s.b.add(s.h.root);
    for (let i = 0; i < 6; i++) burst(S('bus') + i * 0.18, V(-16 + 10 * i * 0.18 - 3.2, 0.4, DZ.ROAD - 1.4), 4, { cols: ['#ffffff'], shape: 'ball', size: 0.3, speed: 2, k: 3, fall: 1.5, up: 0.8, life: 0.8, seed: i + 30 }); },
    (E, lt, t, s) => { const x = -16 + 10 * lt; s.b.position.x = x; s.b.position.y = Math.abs(Math.sin(t * 9)) * 0.05;
      E.cam([3.2, 2.5, 15.5], [x + 3.2, 2.6, DZ.ROAD - 1.5], { fov: 46 });
      s.h.apply({ armLz: -140 + Math.sin(t * 13) * 25, armRx: -60, headZ: 14 }); s.h.setExpr(Math.floor(t * 4) % 3 ? 'joy' : 'laugh');
      tag(t, W('bus', 3), 'BEEP BEEP!', { color: GOLD, y: 0.14, size: 100, rot: -6 }); });
  // ===================================================================== 13-15. mayor, police, fire department
  const TH = V(0, 0, -28.6);
  const HJ = (cfg) => Object.assign({}, cfg);
  add('mayor', 'mayor', (E, s) => { s.fp = [TH.x, 2, TH.z]; s.h = P(HJ(MAYOR), TH.x, TH.z, TH.x + 0.3, 0); s.h.setExpr('joy'); },
    (E, lt, t, s) => { mv({ pos: [0.9, 2.5, TH.z + 5.6], look: [0, 2.3, TH.z], fov: 48 }, { pos: [0.7, 2.45, TH.z + 4.8], look: [0, 2.3, TH.z], fov: 48 }, lt / 0.64);
      s.h.apply(E.A.wave(t)); s.h.setExpr('joy'); stamp(t, W('mayor', 2), 'MAYOR', { bg: '#8e3b5a' }); E.overlay.zoomPunch = punch(t, W('mayor', 2), 0.04); });
  add('mayor@3', 'police', (E, s) => { s.fp = [TH.x, 2, TH.z]; s.h = P(HJ(COP), TH.x - 0.6, TH.z + 0.4, TH.x + 1.5, 0); badge(s.h);
    const w = mesh(cyl(0.06, 0.08, 0.35, 8), mat('#c0c4cc', { metalness: 0.6, roughness: 0.3 })); w.rotation.x = Math.PI / 2; w.position.set(0.12, 0.38, 0.78); s.h.head.add(w); },
    (E, lt, t, s) => { mv({ pos: [-1.4, 2.4, TH.z + 5.2], look: [-0.6, 2.35, TH.z + 0.4], fov: 48 }, { pos: [-1.2, 2.4, TH.z + 4.5], look: [-0.6, 2.35, TH.z + 0.4], fov: 48 }, lt / 0.64);
      s.h.apply({ armRx: -95, armRz: 10, armLz: -4, headX: -4 }); s.h.setExpr(Math.floor(t * 8) % 2 ? 'determined' : 'angry'); stamp(t, W('mayor', 5), 'POLICE', { bg: '#1f2f5a' }); E.overlay.zoomPunch = punch(t, W('mayor', 5), 0.04); });
  add('mayor@6', 'fire', (E, s) => { s.fp = [TH.x, 2, TH.z]; s.h = P(HJ(FIRE), TH.x + 0.5, TH.z + 0.3, TH.x - 3, 3); fireHelmet(s.h);
    const hz = new T.Group(); const n = mesh(cyl(0.12, 0.16, 0.7, 10), mat('#c0c4cc', { metalness: 0.6 })); n.rotation.x = Math.PI / 2; hz.add(n); hold(s.h, hz, 1, [0, -0.1, 0.25]);
    const hose = mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(TH.x + 0.8, 1.2, TH.z + 0.2), V(TH.x + 2.4, 0.1, TH.z - 0.6), V(TH.x + 4.2, 0.2, TH.z - 2.0)), 20, 0.12, 8), mat('#d62828')); E.add(hose);
    const fw = W('mayor', 8); for (let i = 0; i < 14; i++) burst(fw - 0.25 + i * 0.07, V(TH.x - 0.4, 1.7, TH.z + 1.0), 4, { cols: ['#9fd6ff', '#cfeaff', '#ffffff'], shape: 'ball', size: 0.22, speed: 7, k: 0.6, fall: 0.2, grav: 9, up: 0.3, dir: V(-0.75, 0.45, 0.5).normalize(), cone: 0.85, life: 1.0, seed: 60 + i }); },
    (E, lt, t, s) => { mv({ pos: [1.6, 2.5, TH.z + 5.6], look: [0.3, 2.3, TH.z + 0.3], fov: 48 }, { pos: [1.4, 2.5, TH.z + 4.9], look: [0.3, 2.3, TH.z + 0.3], fov: 48 }, lt / 1.17);
      s.h.apply({ armRx: -70, armRz: -10, armLx: -60, armLz: 22, lean: -6 }); s.h.setExpr('determined'); stamp(t, W('mayor', 8), 'FIRE DEPT.', { bg: '#d62828' }); E.overlay.zoomPunch = punch(t, W('mayor', 8), 0.04); });
  // ===================================================================== 16. ...and I win the talent show
  add('talent', 'talent', (E, s) => { s.fp = [0, 2, 0]; s.h = huss(0, -0.6, 0, 20, 1.0); s.tr = trophy(0.8); hold(s.h, s.tr, 1, [0, 0.1, 0.1]);
    const bn = new T.Mesh(new T.PlaneGeometry(6.4, 1.1), new T.MeshStandardMaterial({ map: signTex('TALENT SHOW', '#7a5ce0', '#ffffff', 1024, 176, 118, '#ffd54a'), roughness: 0.8, side: T.DoubleSide })); bn.position.set(0, 5.75, 1.25); E.add(bn);
    s.a = [[FOLK(1), -2.4, 4.8, 2.15], [FOLK(4), 0.4, 5.3, 2.3], [KID(2), 2.9, 4.6, 1.7], [FOLK(7), -4.4, 6.9, 2.2], [FOLK(9), -1.5, 7.4, 2.25], [FOLK(10), 1.9, 7.3, 2.1], [KID(3), 4.6, 6.8, 1.75]].map(([o, x, z, hy]) => buried(o, x, z, 0, -10, hy));
    s.a.forEach((h) => snowCap(h, 1.2, 0.3)); const tw = W('talent', 4); burst(tw, V(0, 5.0, -0.2), 60, { cols: CONF, size: 0.22, speed: 5, k: 3, fall: 1.0, up: 1.2, life: 2.2, seed: 7 });
    s.sp = glowSpr('255,236,170', 7, 0.5); s.sp.position.set(0, 3.6, -0.4); E.add(s.sp); },
    (E, lt, t, s) => { const tw = W('talent', 4);
      mv({ pos: [1.0, 6.4, 15.4], look: [0, 3.0, -0.6], fov: 44 }, { pos: [0.8, 6.2, 14.0], look: [0, 3.05, -0.6], fov: 44 }, lt / 1.76);
      if (t < tw) { const b = Math.sin(clamp((t - S('talent')) / 0.55) * Math.PI); s.h.apply({ lean: 32 * b, armRx: -20, armLz: -10, headX: 10 * b }); s.h.setExpr('happy'); }
      else { s.h.apply({ armRx: -168, armRz: -6, armLx: -150, armLz: -20, bob: Math.abs(Math.sin(t * 9)) * 0.15 }); s.h.setExpr('joy'); }
      zzAll(t, s.a, { size: 44 }); s.sp.material.opacity = 0.35 + 0.25 * ramp(t, tw, 0.2); E.overlay.zoomPunch = punch(t, tw, 0.05); });
  // ===================================================================== 17. but this winter, I got lonely
  add('but', 'but', (E, s) => { s.fp = [DZ.SWING.x, 2, DZ.SWING.z]; s.g = new T.Group(); s.g.rotation.order = 'YXZ'; E.add(s.g); s.h = new E.Human(HUSS); s.h.base = HUSS.scale; s.g.add(s.h.root); },
    (E, lt, t, s) => { const th = Math.sin((t - S('but')) * 2.3) * 0.32; SWG.swings[0].rotation.x = th; SWG.swings[1].rotation.x = Math.sin(t * 1.1) * 0.03;
      const pv = V(-1.6, 5.6, 0).applyAxisAngle(V(0, 1, 0), 0.5).add(DZ.SWING); s.g.position.copy(pv); s.g.rotation.set(th, 0.5, 0); s.h.root.position.set(0, -3.53 - 1.05 * HUSS.scale, -0.05);
      s.h.apply(SIT({ armLx: -150, armRx: -150, armLz: 8, armRz: -8, headX: 14, legLx: -80 + Math.sin(t * 2.3) * 10, legRx: -80 + Math.sin(t * 2.3) * 10 })); s.h.setExpr('sad');
      const d = V(Math.sin(0.5), 0, Math.cos(0.5)), sp = V(-1.6, 2.0, 0).applyAxisAngle(V(0, 1, 0), 0.5).add(DZ.SWING);
      mv({ pos: [sp.x + d.x * 7.4 + 1.8, 3.5, sp.z + d.z * 7.4 - 0.4], look: [sp.x, 2.9, sp.z], fov: 44 }, { pos: [sp.x + d.x * 6.4 + 1.6, 3.45, sp.z + d.z * 6.4 - 0.3], look: [sp.x, 2.9, sp.z], fov: 44 }, lt / 1.46); });
  // ===================================================================== 18. I built friends out of snow. They didn't talk much.
  add('snowmen', 'snowmen', (E, s) => { s.fp = [DZ.TABLE.x, 2, DZ.TABLE.z]; const tx = DZ.TABLE.x, tz = DZ.TABLE.z;
    s.h = huss(tx, tz - 1.6, tx, 20, 1.19 - 1.05 * HUSS.scale);
    s.s = [E.snowman({ scale: 0.74, hat: 'tophat', scarf: '#e2394c' }, tx - 1.75, tz - 2.3, 0.25), E.snowman({ scale: 0.7, bowtie: '#2f6fd6', scarf: null }, tx + 1.8, tz - 2.2, -0.25)];
    const tea = [[tx - 1.5, tz - 0.6], [tx + 1.55, tz - 0.55], [tx + 0.5, tz - 0.9]]; tea.forEach(([x, z], i) => { const c = cup(['#ffffff', '#ff8fc8', '#7fb5ff'][i]); c.position.set(x, 2.38, z); E.add(c); });
    const pot = mesh(sphere(0.36, 14, 10), mat('#ffffff')); pot.position.set(tx - 0.9, 2.5, tz + 0.5); E.add(pot); const sp = mesh(cyl(0.05, 0.09, 0.45, 8), mat('#ffffff')); sp.rotation.z = -1.0; sp.position.set(tx - 0.5, 2.62, tz + 0.5); E.add(sp); },
    (E, lt, t, s) => { const th = W('snowmen', 6); const tx = DZ.TABLE.x, tz = DZ.TABLE.z;
      mv({ pos: [tx + 0.3, 3.5, tz + 9.4], look: [tx, 2.4, tz - 1.6], fov: 44 }, { pos: [tx + 0.2, 3.45, tz + 8.3], look: [tx, 2.4, tz - 1.6], fov: 44 }, lt / 2.3);
      const talking = t < th - 0.1; s.h.apply(SIT(talking ? { armRx: -70 + Math.sin(t * 6) * 20, armRz: -10, armLx: -60, armLz: 10, headY: Math.sin(t * 2.5) * 18 } : { armRx: -50, armLx: -50, headY: -18 }));
      if (talking) E.talk(s.h, 'snowmen', t, 'happy'); else s.h.setExpr('unimpressed');
      const sm = s.s[0], k = clamp((t - th) / 0.45), b = t > th + 0.45 ? Math.abs(Math.sin((t - th - 0.45) * 9)) * Math.exp(-(t - th - 0.45) * 5) * 0.35 : 0;
      if (t > th) { sm.neck.position.set(-lerp(0, 0.7, k), 3.05 - easeIn(k) * 2.55 + b, lerp(0, 0.9, k)); sm.neck.rotation.set(k * 2.0, 0, k * 1.2); } });
  // ===================================================================== 19. hide and seek
  const HT = V(DZ.TREE.x + 0.85, 0, DZ.TREE.z - 0.63);
  add('hide', 'hide', (E, s) => { s.fp = [HT.x, 2, HT.z]; s.h = huss(HT.x, HT.z, DZ.TREE.x - 2.6, DZ.TREE.z + 6.4); s.cap = snowCap(s.h, 1.3, 0.3); shoulderSnow(s.h); },
    (E, lt, t, s) => { const tn = W('hide', 5); const later = t > tn;
      const TR = DZ.TREE;
      if (!later) mv({ pos: [TR.x - 2.6, 2.5, TR.z + 6.4], look: [TR.x + 0.25, 2.25, TR.z], fov: 44 }, { pos: [TR.x - 2.35, 2.5, TR.z + 5.8], look: [TR.x + 0.25, 2.25, TR.z], fov: 44 }, lt / 1.1);
      else mv({ pos: [TR.x - 3.6, 2.9, TR.z + 8.8], look: [TR.x + 0.3, 2.5, TR.z], fov: 46 }, { pos: [TR.x - 3.3, 2.9, TR.z + 8.2], look: [TR.x + 0.3, 2.5, TR.z], fov: 46 }, (t - tn) / 1.0);
      s.h.apply({ roll: -16, armRx: later ? -10 : -128, armRz: later ? 4 : 30, armLx: -30, armLz: -8, headZ: 8 }); s.h.setExpr(later ? 'sad' : Math.floor(t * 6) % 2 ? 'joy' : 'laugh');
      s.cap.scale.set(1, later ? 2.4 + (t - tn) * 0.6 : 1, 1); s.cap.position.y = 1.62 + (later ? 0.32 : 0);
      tag(t, tn, '3 HOURS LATER...', { color: '#ffffff', y: 0.14, size: 84, strokeColor: '#2a3a5a' }); });
  // ===================================================================== 20. so I tried to wake everybody up
  add('wake', 'wake', (E, s) => { s.fp = [0, 2, 0]; s.h = huss(0, -0.4, 0, 20, 1.0);
    s.b = [[FOLK(3), -3.6, 6.4, 2.2], [KID(4), 3.4, 6.0, 1.7], [FOLK(6), -6.6, 3.4, 2.3], [FOLK(14), 6.2, 3.0, 2.2]].map(([o, x, z, hy]) => buried(o, x, z, 0, -10, hy)); s.b.forEach((h) => snowCap(h, 1.2, 0.3)); },
    (E, lt, t, s) => { mv({ pos: [0.7, 2.5, 8.0], look: [0, 3.55, -0.4], fov: 48 }, { pos: [0.45, 2.45, 6.2], look: [0, 3.6, -0.4], fov: 48 }, lt / 1.55);
      const k = Math.sin(t * 16) * 0.5 + 0.5; s.h.apply(lt < 0.8 ? { armLx: -78, armRx: -78, armLz: 34 - k * 10, armRz: -34 + k * 10, headX: 4 } : { armLz: 40, armRz: -40, armLx: -30, armRx: -30, headX: -6, bob: Math.sin(t * 8) * 0.03 });
      s.h.setExpr('determined'); zzAll(t, s.b, { size: 46 }); });
  // ===================================================================== 21. a trumpet
  add('trumpet', 'trumpet', (E, s) => { s.fp = [PP.x, 2, PP.z]; s.p = P(PAT, PP.x, PP.z, PP.x + 0.4, 20); s.cs = snowCap(s.p, 1.32, 0.42); shoulderSnow(s.p);
    const cr = crate(1.3, 1.25); cr.position.x = PP.x + 1.55; cr.position.z = PP.z + 0.2; E.add(cr);
    s.h = huss(PP.x + 1.55, PP.z + 0.2, PP.x, PP.z + 0.6, 1.25); s.tp = trumpet(0.9); hold(s.h, s.tp, 1, [0.05, 0.25, -0.1]); s.tp.rotation.set(-1.2, 0.1, 0);
    const tt = W('trumpet', 3); s.rings = [0, 1, 2].map((i) => { const r = mesh(torus(0.5, 0.06, 6, 28), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6, transparent: true, opacity: 0.8 })); r.visible = false; E.add(r); return r; });
    burst(tt + 0.08, V(PP.x, 5.0, PP.z), 22, { cols: ['#ffffff'], shape: 'ball', size: 0.22, speed: 4, k: 2.5, fall: 1.2, up: 0.4, dir: V(-1, 0.4, 0), cone: 0.6, life: 1.2, seed: 41 }); },
    (E, lt, t, s) => { const tt = W('trumpet', 3);
      mv({ pos: [PP.x + 1.3, 3.9, PP.z + 8.4], look: [PP.x + 0.8, 3.75, PP.z], fov: 46 }, { pos: [PP.x + 1.15, 3.9, PP.z + 7.6], look: [PP.x + 0.8, 3.8, PP.z], fov: 46 }, lt / 1.1, easeInOut, { shake: shake(t, tt, 0.4, 0.12), t });
      const bl = t > tt; s.h.apply({ armRx: -110, armRz: -30, armLx: -100, armLz: 22, headX: bl ? -6 : 0, lean: bl ? -6 : 4 }); s.h.setExpr(bl ? 'strain' : 'determined');
      s.p.apply(Object.assign(SLEEPSTAND(t), bl && t < tt + 0.5 ? { roll: -8, headZ: -10 } : {})); s.p.setExpr('sleep'); s.cs.visible = t < tt + 0.06;
      const bp = hp(s.h).add(V(-0.7, 0.55, 0.3)); s.rings.forEach((r, i) => { const a = t - tt - i * 0.08; r.visible = a > 0 && a < 0.45; if (!r.visible) return; r.position.copy(bp).lerp(hp(s.p, 0.1), clamp(a / 0.35)); r.scale.setScalar(0.6 + a * 3); r.lookAt(hp(s.p)); r.material.opacity = 0.8 * (1 - a / 0.45); });
      if (bl) zz(t, hp(s.p, 0.5), { size: 64 }); else zz(t, hp(s.p, 0.5), { size: 58 }); E.overlay.zoomPunch = punch(t, tt, 0.05); });
  // ===================================================================== 22. a snowball
  const HS = V(SOCKX + 0.8, 0, -4.6);
  add('snowball', 'snowball', (E, s) => { s.fp = [SOCKX, 3, -8]; s.p = dsock(SOCKP.x, SOCKP.y, SOCKP.z); s.l = lisaInSock(s.p); s.h = huss(HS.x, HS.z, SOCKX, -11);
    s.sb = mesh(sphere(0.3, 14, 10), mat('#ffffff')); E.add(s.sb); const th = W('snowball', 3) + 0.1;
    burst(th + 0.16, V(SOCKX, 4.4, -9.8), 16, { cols: ['#ffffff', '#eef4ff'], shape: 'ball', size: 0.25, speed: 3.5, k: 3, fall: 1.8, up: 0.5, life: 1.0, seed: 51 }); },
    (E, lt, t, s) => { const th = W('snowball', 3) + 0.1, hit = th + 0.16;
      mv({ pos: [HS.x + 1.7, 4.6, HS.z + 5.6], look: [SOCKX + 0.3, 3.9, -9.2], fov: 50 }, { pos: [HS.x + 1.5, 4.4, HS.z + 4.9], look: [SOCKX + 0.3, 3.9, -9.2], fov: 50 }, lt / 1.08);
      const wk = clamp((t - (th - 0.35)) / 0.35); s.h.apply(t < th ? { armRx: lerp(-20, 60, wk), armRz: -10, armLx: -40, lean: -6 * wk } : { armRx: -150 + (t - th) * 60, armRz: 6, armLx: -30, lean: 10 }); s.h.setExpr('determined');
      const u = clamp((t - th) / 0.16); s.sb.visible = t < hit; if (t < th) s.sb.position.copy(V(HS.x + 0.6, 1.6 + wk * 0.8, HS.z + 0.6)); else s.sb.position.copy(V(lerp(HS.x + 0.3, SOCKX, u), lerp(3.0, 4.4, u) + Math.sin(u * Math.PI) * 0.6, lerp(HS.z - 0.4, -9.8, u)));
      const sw = t > hit ? Math.sin((t - hit) * 7) * 0.55 * Math.exp(-(t - hit) * 1.2) : 0; s.p.rotation.x = sw; s.l.setExpr('sleep'); zz(t, lhp(s), { size: 60 });
      E.overlay.zoomPunch = punch(t, hit, 0.05); });
  // ===================================================================== 23. then Lisa opened one eye
  add('eye', 'eye', (E, s) => { s.fp = [SOCKX, 5, -11]; s.p = dsock(SOCKP.x, SOCKP.y, SOCKP.z); s.l = lisaInSock(s.p); const sp = mesh(sphere(0.55, 12, 8), snowM); sp.scale.set(1, 0.8, 0.3); sp.position.set(0.3, -1.9, 1.1); s.p.add(sp); },
    (E, lt, t, s) => { const te = W('eye', 4) - 0.05; const hit = S('snowball') + 0.7;
      mv({ pos: [LH.x + 0.1, LH.y + 0.25, -6.9], look: [LH.x, LH.y - 0.2, -11], fov: 40 }, { pos: [LH.x + 0.05, LH.y + 0.2, -7.6], look: [LH.x, LH.y - 0.2, -11], fov: 40 }, lt / 1.3);
      s.p.rotation.x = Math.sin((t - hit) * 7) * 0.55 * Math.exp(-(t - hit) * 1.2); s.l.setExpr(t > te ? 'oneeye' : 'sleep'); s.l.apply({ armLz: 8, armRz: -8, headX: t > te ? 2 : 10 });
      if (t < te) zz(t, lhp(s), { size: 64 }); E.overlay.zoomPunch = punch(t, te, 0.07, 0.3); });
  // ===================================================================== 24. almost, almost, almost...
  const HA = V(SOCKX + 1.7, 0, -9.2), HAY = 3.75;
  const crates = (x, z) => { for (let i = 0; i < 3; i++) { const c = crate(1.3, 1.25); c.position.set(x + (i % 2) * 0.08, 0.625 + i * 1.25, z); c.rotation.y = i * 0.12 - 0.1; E.add(c); } };
  add('almost', 'almost', (E, s) => { s.fp = [SOCKX, 4, -10]; s.p = dsock(SOCKP.x, SOCKP.y, SOCKP.z); s.l = lisaInSock(s.p, 'oneeye'); crates(HA.x, HA.z); s.h = huss(HA.x, HA.z, SOCKX, -11, HAY); s.l.root.rotation.y = 0.55; },
    (E, lt, t, s) => { const A = [W('almost', 0), W('almost', 1), W('almost', 2)];
      s.p.rotation.x = Math.sin(t * 1.3) * 0.03; s.h.apply({ armLx: -70, armRx: -70, armLz: 28, armRz: -28, headX: -12, bob: Math.abs(Math.sin(t * 6)) * 0.04 }); s.h.setExpr(t > A[1] ? 'joy' : 'wow');
      let le = 'oneeye'; if (t > A[0]) le = Math.floor(t * 9) % 2 ? 'oneeye' : 'talk1'; if (t > A[2]) le = 'yawn'; s.l.setExpr(le); s.l.apply({ armLz: 8, armRz: -8, headX: 6, headY: 6 });
      const HH = V(HA.x, HAY + 2.59, HA.z);
      if (t < A[0]) mv({ pos: [SOCKX + 6.0, 6.6, -3.4], look: [SOCKX + 0.9, 6.45, -10.2], fov: 48 }, { pos: [SOCKX + 5.2, 6.6, -4.4], look: [SOCKX + 0.9, 6.5, -10.2], fov: 48 }, (t - S('almost')) / (A[0] - S('almost')));
      else if (t < A[1]) E.cam([LH.x + 1.6, LH.y - 0.45, LH.z + 2.6], [LH.x, LH.y - 0.2, LH.z], { fov: 40 });
      else if (t < A[2]) E.cam([HH.x + 0.6, HH.y + 0.5, HH.z - 2.0], [HH.x, HH.y - 0.15, HH.z], { fov: 42 });
      else E.cam([LH.x + 1.0, LH.y + 0.05, LH.z + 2.2], [LH.x, LH.y - 0.12, LH.z], { fov: 36 });
      E.overlay.zoomPunch = punch(t, A[0], 0.05) + punch(t, A[1], 0.05) + punch(t, A[2], 0.07); });
  // ===================================================================== 25. nope. she just snored.
  add('nope', 'nope', (E, s) => { s.fp = [SOCKX, 4, -10]; s.p = dsock(SOCKP.x, SOCKP.y, SOCKP.z); s.l = lisaInSock(s.p, 'oneeye'); s.l.root.rotation.y = 0.55; crates(HA.x, HA.z); s.h = huss(HA.x, HA.z, SOCKX, -11, HAY); s.hg = hatGroup(s.h);
    const ts = W('nope', 3); for (let i = 0; i < 4; i++) puff(ts + i * 0.05, lhp(s, 0).add(V(0.5, -0.3, 0.8)), 6, 3.5, 0.7, 0.8); },
    (E, lt, t, s) => { const ts = W('nope', 3);
      mv({ pos: [SOCKX + 6.4, 6.4, -3.0], look: [SOCKX + 1.2, 6.2, -9.8], fov: 50 }, { pos: [SOCKX + 6.0, 6.4, -3.4], look: [SOCKX + 1.2, 6.2, -9.8], fov: 50 }, lt / 1.06, easeInOut, { shake: shake(t, ts, 0.5, 0.16), t });
      s.l.setExpr(t < S('nope') + 0.25 ? 'oneeye' : t > ts && t < ts + 0.5 ? 'yawn' : 'sleep'); s.l.apply({ armLz: 8, armRz: -8, headX: t > ts && t < ts + 0.5 ? -10 : 14 });
      const a0 = Math.max(0, t - ts); s.h.root.position.set(HA.x + a0 * 2.6, HAY + a0 * 2.2 - 4.9 * a0 * a0, HA.z + a0 * 2.0); s.h.root.rotation.set(-a0 * 2.2, s.h.ry, 0); const k = clamp(a0 / 0.45);
      s.h.apply(t < ts ? { armLx: -70, armRx: -70, armLz: 28, armRz: -28, headX: -12 } : Object.assign(E.A.panic(t), { lean: -18 * (1 - k * 0.5), headX: -10 })); s.h.setExpr(t < ts ? 'wow' : 'shocked');
      if (t > ts) { if (s.hg.parent !== E.dynamic) { s.h.root.updateMatrixWorld(true); const wp = new T.Vector3(); s.hg.getWorldPosition(wp); s.hg.userData.p0 = wp; E.add(s.hg); s.hg.scale.setScalar(HUSS.scale); }
        const a = t - ts, p0 = s.hg.userData.p0; s.hg.position.set(p0.x + a * 3.2, p0.y + a * 3.5 - 4.9 * a * a + 0.6, p0.z + a * 4.2); s.hg.rotation.set(a * 9, a * 4, a * 6); }
      if (t > ts) { const a = t - ts; for (let i = 0; i < 5; i++) { const u = clamp(a * 1.8 - i * 0.12); if (u <= 0 || u >= 1) continue; const p = lhp(s, 0.2).lerp(hp(s.h, 0.2), u); const [x, y] = scr(p);
        lbl('Z', x, y - 0.04 * Math.sin(u * 7 + i), { size: 90 + u * 120, color: '#ffffff', stroke: 10, strokeColor: '#1b2a5a', alpha: Math.sin(u * Math.PI), rot: -20 + i * 9 }); } }
      E.overlay.speed = t > ts && t < ts + 0.6 ? 0.6 : 0; });
  // ===================================================================== 26. so I waited, and waited (months fly by)
  const BB = DZ.BENCH;
  add('waited', 'waited', (E, s) => { s.fp = [BB.x, 2, BB.z]; C.bench.visible = true; s.h = huss(BB.x, BB.z, BB.x, 30, 1.21 - 1.05 * HUSS.scale); s.cap = snowCap(s.h, 1.3, 0.3);
    s.m = mound(BB.x, BB.z + 0.6, 1.6, 1.0, 1.75, 0.5); },
    (E, lt, t, s) => { const u = clamp((t - S('waited')) / (S('came') - S('waited')));
      mv({ pos: [BB.x + 0.4, 2.9, BB.z + 7.4], look: [BB.x, 2.55, BB.z], fov: 46 }, { pos: [BB.x + 0.3, 2.85, BB.z + 6.6], look: [BB.x, 2.55, BB.z], fov: 46 }, u);
      s.h.apply(SIT({ armLx: -30, armRx: -30, armLz: 10, armRz: -10, headX: 4 })); s.h.setExpr(Math.floor(t * 2.6) % 4 === 0 ? 'blink' : 'unimpressed');
      s.m.scale.set(1.6, 0.4 + u * 1.45, 1.75); s.cap.scale.set(1, 1 + u * 2.4, 1); s.cap.position.y = 1.62 + u * 0.35; clockTime(7 + u * 80, (u * 4000) % 60);
      const M = ['DEC', 'JAN', 'FEB', 'MAR'], i = Math.min(3, Math.floor(u * 4)), ti = S('waited') + i * (S('came') - S('waited')) / 4;
      lbl(M[i], 0.5, 0.14, { size: 132, color: '#ffffff', strokeColor: '#2a3a6a', scale: pop(t, ti, 0.15) }); });
  // ===================================================================== 27. then, finally, spring came
  add('came', 'came', (E, s) => { s.fp = [BB.x, 2, BB.z]; C.bench.visible = true; s.h = huss(BB.x, BB.z, BB.x, 30, 1.21 - 1.05 * HUSS.scale); s.cap = snowCap(s.h, 1.3, 0.3); s.m = mound(BB.x, BB.z + 0.6, 1.6, 1.85, 1.75, 0.5);
    const tsp = W('came', 2); burst(tsp, V(BB.x, 3.0, BB.z + 0.5), 40, { cols: ['#ff9ec4', '#ffffff', '#ffd54a', '#b8f2d0'], shape: 'leaf', size: 0.3, speed: 4, k: 2.5, fall: 0.6, up: 1.0, life: 2.0, seed: 77 }); },
    (E, lt, t, s) => { const tsp = W('came', 2), mk = clamp((t - S('came')) / 0.75);
      mv({ pos: [BB.x + 0.3, 2.85, BB.z + 6.6], look: [BB.x, 2.55, BB.z], fov: 46 }, { pos: [BB.x + 0.8, 4.2, BB.z + 10.5], look: [BB.x, 2.6, BB.z - 2], fov: 50 }, lt / 1.3, easeInOut);
      s.m.scale.set(1.6 * (1 - mk * 0.5), 1.85 * (1 - mk), 1.75 * (1 - mk * 0.5)); s.m.visible = mk < 0.98; s.cap.scale.set(1, 3.4 * (1 - mk) + 0.01, 1); s.cap.visible = mk < 0.95;
      const up = t > tsp; s.h.apply(up ? SIT({ armLx: -165, armRx: -165, armLz: -18, armRz: 18, headX: -10 }) : SIT({ armLx: -30, armRx: -30, armLz: 10, armRz: -10 })); s.h.setExpr(up ? 'joy' : 'wow');
      E.overlay.flash = punch(t, tsp, 0.25, 0.3); E.overlay.flashColor = '#fff6d0'; clockTime(6, 58); });
  // ===================================================================== 28. the whole town woke up at once (the giant alarm clock)
  add('woke', 'clock', (E, s) => { s.fp = [0, 12, -34]; s.rings = [0, 1, 2, 3].map(() => { const r = mesh(torus(4.6, 0.12, 6, 40), mat('#fff6c8', { emissive: '#ffe680', emissiveIntensity: 0.8, transparent: true, opacity: 0.7 })); r.visible = false; E.add(r); return r; }); },
    (E, lt, t, s) => { mv({ pos: [0.6, 12.4, -18.0], look: [0, 15.7, -34.6], fov: 46 }, { pos: [0.4, 12.9, -19.6], look: [0, 15.9, -34.6], fov: 46 }, lt / 0.6);
      clockTime(7, 0); const r = Math.sin(t * 95); HU.hammer.rotation.z = r * 0.55; HU.bells.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * 0.45 + Math.sin(t * 80 + i) * 0.05; });
      HU.clk.position.set(Math.sin(t * 70) * 0.12, DZ.CLOCK.y + Math.abs(Math.sin(t * 47)) * 0.2, 2.8); HU.clk.rotation.z = Math.sin(t * 61) * 0.04;
      s.rings.forEach((rg, i) => { const a = ((t * 2.2 + i / 4) % 1); rg.visible = true; rg.position.set(0, DZ.CLOCK.y, -33.6 + a * 1.5); rg.scale.setScalar(1 + a * 1.1); rg.material.opacity = 0.7 * (1 - a); });
      const sh = 0.6 + Math.sin(t * 40) * 0.4; lbl('RIIIIING!', 0.5 + Math.sin(t * 53) * 0.008, 0.15 + Math.sin(t * 61) * 0.006, { size: 128, color: GOLD, strokeColor: '#5a2a0a', scale: pop(t, S('woke'), 0.15) * (0.97 + sh * 0.03), rot: Math.sin(t * 47) * 3 }); });
  add('woke@3', 'woke', (E, s) => { s.fp = [0, 1, 4];
    const G = [[FOLK(1), -1.8, 7.2, -1], [FOLK(4), 2.0, 7.6, -1], [KID(0), -0.6, 10.0, -1], [KID(2), 1.2, 10.4, -1], [FOLK(7), 0.4, 4.0, -1], [FOLK(12), -4.4, 2.8, -1], [FOLK(13), 4.6, 2.2, -1], [FOLK(3), -2.8, 0.4, -1], [FOLK(6), 2.8, -0.5, -1]];
    s.g = G.map(([o, x, z], i) => { const h = P(o, x, z, x * 0.2, 20); h.d = (i % 4) * 0.03; h.i = i; return h; }); s.lisaP = null; },
    (E, lt, t, s) => { const tw = W('woke', 3) + 0.02;
      mv({ pos: [0.5, 4.4, 18.5], look: [0, 2.2, 3.5], fov: 52 }, { pos: [0.3, 3.6, 16.8], look: [0, 2.6, 3.5], fov: 52 }, lt / 0.86);
      s.g.forEach((h) => { const k = 1 - easeOut(clamp((t - tw - h.d) / 0.22)); tip(h, k, -1); const yk = clamp((t - tw - h.d - 0.2) / 0.25); h.apply(mixP({ armLz: -8, armRz: 8 }, YAWN(1, t), yk)); h.setExpr(k > 0.5 ? 'sleep' : yk < 0.9 ? 'wow' : 'yawn'); }); });
  // ===================================================================== 29. the snow was shoveled. the dogs were fed.
  add('saw', 'shoveled', (E, s) => { s.fp = [-3, 1, 17];
    for (let i = 0; i < 6; i++) { const c = mesh(rbox(1.3, 1.1, 1.3, 0.08), snowM); c.position.set(-7.5 + i * 2.4, 0.55, 18.6); c.rotation.y = 0.02 * i; E.add(c); const c2 = c.clone(); c2.position.y = 1.62; c2.scale.setScalar(0.8); E.add(c2); }
    const sv = shovel(); sv.position.set(5.6, 0.3, 18.9); sv.rotation.set(0.1, 0, -0.25); E.add(sv);
    s.a = [P(PAT, -2.6, 14.8, -1, 26), P(FOLK(4), -0.2, 14.2, -1, 26), P(KID(1), 1.8, 14.6, 0, 26)]; },
    (E, lt, t, s) => { mv({ pos: [2.0, 3.4, 27.0], look: [-0.8, 2.8, 15.5], fov: 50 }, { pos: [1.5, 3.5, 25.4], look: [-0.8, 2.8, 15.5], fov: 50 }, lt / 0.96);
      s.a.forEach((h, i) => { h.apply({ armLz: -30 - Math.sin(t * 3 + i) * 6, armRz: 30, headY: Math.sin(t * 1.4 + i) * 20 }); h.setExpr('wow'); }); });
  add('saw@4', 'fed', (E, s) => { s.fp = [DH.x, 1, DH.z + 2];
    const hs = new T.Group(); hs.position.copy(DH); E.add(hs); const w = mesh(box(2.6, 2.0, 2.8), mat('#c0392b')); w.position.y = 1.0; hs.add(w); const rf = mesh(roofGeoLocal(2.8, 1.3, 2.6), mat('#6b3f2a')); rf.position.y = 2.0; hs.add(rf);
    const dr = mesh(rbox(1.1, 1.3, 0.1, 0.3), mat('#2a1a14')); dr.position.set(0, 0.7, 1.41); hs.add(dr);
    s.d = [doggo('#c8894e', DH.x - 1.2, DH.z + 2.6, 0.25, false), doggo('#f2f2f2', DH.x + 1.4, DH.z + 3.0, -0.3, false)]; s.d.forEach((d, i) => { d.position.y = 0; d.scale.set(1.25, 1.0, 1.0); if (i) d.scale.multiplyScalar(0.85); });
    for (const [x, z] of [[DH.x - 1.2, DH.z + 4.2], [DH.x + 1.4, DH.z + 4.5]]) { const b = mesh(cyl(0.5, 0.42, 0.3, 16), mat('#2f6fd6')); b.position.set(x, 0.15, z); E.add(b); const f = mesh(cyl(0.44, 0.44, 0.06, 16), mat('#8a5a3c')); f.position.set(x, 0.3, z); E.add(f); }
    const bag = mesh(rbox(1.3, 1.8, 0.7, 0.15), mat('#ffd54a')); bag.position.set(DH.x - 2.7, 0.9, DH.z + 1.4); bag.rotation.y = 0.4; E.add(bag); },
    (E, lt, t, s) => { mv({ pos: [DH.x + 0.4, 2.8, DH.z + 12.4], look: [DH.x, 1.1, DH.z + 2.8], fov: 44 }, { pos: [DH.x + 0.2, 2.6, DH.z + 11.0], look: [DH.x, 1.1, DH.z + 2.8], fov: 44 }, lt / 1.15);
      s.d.forEach((d, i) => { d.userData.tail.rotation.z = Math.sin(t * 22 + i) * 0.6; d.userData.head.rotation.x = Math.sin(t * 3 + i) * 0.08; d.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.08; });
      for (let i = 0; i < 2; i++) { const d = s.d[i]; const k = (t * 0.9 + i * 0.5) % 1; const [x, y] = scr(V(d.position.x, 2.3 + k * 1.2, d.position.z)); lbl('\u2665', x, y, { size: 64, color: '#ff4d7a', stroke: 6, strokeColor: '#ffffff', alpha: Math.sin(k * Math.PI) }); } });
  // ===================================================================== 30. the ice cream... was gone
  add('icegone', 'icegone', (E, s) => { s.fp = [20.5, 2, CZ]; SH.fills.forEach((f) => { f.visible = false; });
    s.l = P(LISA, 20.0, CZ - 1.0, 12, CZ - 1.0); s.k = P(KID(1), 20.2, CZ + 1.0, 12, CZ + 0.6);
    s.tb = mesh(cyl(0.45, 0.42, 0.5, 16), mat('#e9eef5', { metalness: 0.4, roughness: 0.3 })); hold(s.l, s.tb, 1, [0, 0.2, 0.1]); s.tb.rotation.x = Math.PI * 0.9; },
    (E, lt, t, s) => { mv({ pos: [14.8, 3.1, CZ - 0.2], look: [20.0, 2.75, CZ - 0.1], fov: 46 }, { pos: [15.6, 3.1, CZ - 0.2], look: [20.0, 2.75, CZ - 0.1], fov: 46 }, lt / 0.96);
      s.l.apply({ armRx: -150 + Math.sin(t * 14) * 12, armRz: -10, armLz: -30, headX: -16 }); s.l.setExpr('shocked'); s.k.apply({ armLz: -60, armRz: 60, armLx: -40, armRx: -40 }); s.k.setExpr('shocked'); });
  add('icegone@4', 'gone', (E, s) => { const hx = 18.5, hz = -9.6; s.fp = [hx, 2, hz]; s.h = huss(hx, hz, 10, hz + 1.5); smear(s.h); const c = mesh(cone(0.26, 0.75, 12), mat('#d9a35b')); c.rotation.x = Math.PI; hold(s.h, c, 1, [0, 0.1, 0.25]); s.hx = hx; s.hz = hz; },
    (E, lt, t, s) => { mv({ pos: [s.hx - 4.1, 2.7, s.hz + 0.8], look: [s.hx, 2.45, s.hz + 0.15], fov: 42 }, { pos: [s.hx - 3.5, 2.65, s.hz + 0.7], look: [s.hx, 2.45, s.hz + 0.15], fov: 42 }, lt / 0.57);
      s.h.apply({ armRx: -60, armRz: -12, armLz: -6, headZ: 8 + Math.sin(t * 5) * 4 }); s.h.setExpr('smirk'); E.overlay.zoomPunch = punch(t, W('icegone', 4), 0.05); });
  // ===================================================================== 31. but they cheered my name anyway
  const CR = () => [[FOLK(1), -2.4, 2.6], [FOLK(4), 2.6, 2.4], [LISA, -0.9, 1.6], [PAT, 1.0, 1.0], [KID(0), -3.6, 4.4], [KID(2), 3.8, 4.6], [FOLK(7), -4.6, 0.4], [FOLK(12), 4.4, 0.0], [FOLK(13), 0.0, -0.8]];
  add('cheer', 'cheer', (E, s) => { s.fp = [0, 2, 4]; s.h = huss(0, 5.8, 0, 20); s.c = CR().map(([o, x, z], i) => { const h = P(o, x, z, 0, 5.8); h.i = i; return h; }); },
    (E, lt, t, s) => { mv({ pos: [0.4, 2.5, 12.0], look: [0, 3.0, 4.0], fov: 50 }, { pos: [0.25, 2.6, 10.8], look: [0, 3.1, 4.0], fov: 50 }, lt / 1.53);
      const tc = W('cheer', 2); s.c.forEach((h) => { if (t > tc + h.i * 0.02) { h.apply(E.A.cheer(t, h.i)); h.setExpr('joy'); } else { h.apply(E.A.idle(t, h.i)); h.setExpr('happy'); } });
      s.h.apply(t > tc + 0.4 ? E.A.cheer(t) : { armLz: -20, armRz: 20 }); s.h.setExpr(t > tc + 0.4 ? 'joy' : 'wow'); });
  // ===================================================================== 32. Huss! Huss! Huss! (thrown in the air)
  add('chant', 'chant', (E, s) => { s.fp = [0, 2, 4]; s.h = huss(0, 4.4, 0, 20); s.c = CR().map(([o, x, z], i) => { const h = P(o, x * 0.8, z + 1.4, 0, 4.4); h.i = i; return h; });
    burst(W('chant', 2) + 0.1, V(0, 7.5, 4.4), 50, { cols: CONF, size: 0.22, speed: 5, k: 3, fall: 1.0, up: 1.0, life: 2.0, seed: 17 }); },
    (E, lt, t, s) => { const H3 = [W('chant', 0), W('chant', 1), W('chant', 2)], t0 = H3[0] - 0.12, t1 = H3[2] + 0.6, u = clamp((t - t0) / (t1 - t0));
      E.cam([0.5, 1.6, 13.0], [0, 4.7, 4.2], { fov: 52 }); const y = Math.sin(u * Math.PI) * 4.3, a = -u * Math.PI * 2, cy = Math.max(0, y) + 0.1 + 1.3 * HUSS.scale; s.h.root.rotation.set(a, 0, 0); s.h.root.position.set(0, cy - 1.3 * HUSS.scale * Math.cos(a), 4.4 - 1.3 * HUSS.scale * Math.sin(a));
      s.h.apply({ armLz: -120, armRz: 120, legLz: -20, legRz: 20 }); s.h.setExpr('joy');
      s.c.forEach((h) => { h.apply({ armLx: -165 + Math.sin(t * 18 + h.i) * 10, armRx: -165 - Math.sin(t * 18 + h.i) * 10, armLz: -10, armRz: 10, bob: Math.abs(Math.sin(t * 9 + h.i)) * 0.12 }); h.setExpr('joy'); });
      E.overlay.zoomPunch = punch(t, H3[0], 0.04) + punch(t, H3[1], 0.04) + punch(t, H3[2], 0.06); });
  // ===================================================================== 33. the biggest party ever
  const PT = DZ.TABLE;
  const partySet = (s) => { const pc = partyCake(1.0); pc.position.set(PT.x + 1.6, 2.22, PT.z + 0.1); E.add(pc); s.pc = pc;
    for (const [a, b] of [[V(PT.x - 9, 6.2, PT.z - 5), V(PT.x + 9, 6.2, PT.z - 5)], [V(PT.x - 8, 5.8, PT.z - 2), V(PT.x + 8, 5.8, PT.z - 3.5)]]) E.add(bunting(a, b, 18, 0.9));
    for (const x of [PT.x - 9, PT.x + 9]) { const p = mesh(cyl(0.1, 0.12, 6.4, 8), mat('#ffffff')); p.position.set(x, 3.2, PT.z - 5); E.add(p); }
    ['#ff5fa2', '#ffd54a', '#2fb5a3', '#7a5ce0', '#ff8a3d', '#5fb8ff'].forEach((c, i) => { const b = balloon(c, 4 + (i % 3) * 0.6); b.position.set(PT.x - 5 + i * 2.1, 0, PT.z - 3.6 - (i % 2) * 1.2); E.add(b); b.userData.ph = i; s.bl = (s.bl || []).concat([b]); }); };
  add('party', 'party', (E, s) => { s.fp = [PT.x, 2, PT.z]; partySet(s); s.h = huss(PT.x - 0.4, PT.z + 2.6, PT.x, 30); partyHat(s.h);
    s.d = [[LISA, PT.x - 3.2, PT.z + 3.8], [PAT, PT.x + 3.0, PT.z + 3.2], [FOLK(1), PT.x - 5.0, PT.z + 1.0], [FOLK(4), PT.x + 5.2, PT.z + 1.4], [KID(0), PT.x - 1.6, PT.z + 5.4], [KID(2), PT.x + 1.6, PT.z + 5.6]].map(([o, x, z], i) => { const h = P(o, x, z, PT.x, PT.z + 9); h.i = i; partyHat(h, CONF[i % 7]); return h; });
    for (let i = 0; i < 5; i++) burst(S('party') + i * 0.3, V(PT.x + (i - 2) * 2, 7.5, PT.z + 2), 14, { cols: CONF, size: 0.2, speed: 2.5, k: 3, fall: 1.1, up: 0.6, life: 2.4, seed: 90 + i }); },
    (E, lt, t, s) => { mv({ pos: [PT.x + 1.0, 4.4, PT.z + 14.8], look: [PT.x, 2.7, PT.z + 2.5], fov: 52 }, { pos: [PT.x + 0.6, 4.9, PT.z + 13.2], look: [PT.x, 2.8, PT.z + 2.5], fov: 52 }, lt / 1.51);
      s.h.apply(E.A.dance(t, 0, 0)); s.h.setExpr('joy'); s.d.forEach((h) => { h.apply(E.A.dance(t, h.i * 0.3, h.i % 4)); h.setExpr(h.i % 2 ? 'joy' : 'laugh'); });
      (s.bl || []).forEach((b) => { b.rotation.z = Math.sin(t * 1.4 + b.userData.ph) * 0.08; }); });
  // ===================================================================== 34. and that's when I finally got tired
  add('tired', 'tired', (E, s) => { s.fp = [PT.x, 2, PT.z]; partySet(s); s.pc.visible = false; s.h = huss(PT.x, PT.z - 1.6, PT.x, 30, 1.19 - 1.05 * HUSS.scale); partyHat(s.h);
    const ck = new T.Group(); const b = mesh(rbox(2.2, 0.24, 1.3, 0.08), mat('#ff8fc8')); b.position.y = 0.12; ck.add(b); const fr = mesh(rbox(2.24, 0.08, 1.34, 0.04), mat('#fff4f8')); fr.position.y = 0.27; ck.add(fr);
    for (let i = 0; i < 4; i++) { const c = mesh(sphere(0.1, 8, 6), mat('#e8313f')); c.position.set(-0.75 + i * 0.5, 0.36, 0.3); ck.add(c); } ck.position.set(PT.x, 2.22, PT.z + 0.1); E.add(ck);
    const tt = W('tired', 6) + 0.05; burst(tt + 0.12, V(PT.x, 2.9, PT.z - 0.1), 30, { cols: ['#ff8fc8', '#fff4f8', '#e8313f'], shape: 'ball', size: 0.18, speed: 3.5, k: 3, fall: 1.6, up: 0.9, life: 1.2, seed: 33 }); },
    (E, lt, t, s) => { const tt = W('tired', 6) + 0.05;
      mv({ pos: [PT.x + 0.5, 3.35, PT.z + 5.4], look: [PT.x, 2.5, PT.z - 1.2], fov: 44 }, { pos: [PT.x + 0.35, 3.3, PT.z + 4.6], look: [PT.x, 2.5, PT.z - 1.2], fov: 44 }, lt / 1.68);
      const yk = clamp((t - S('tired') - 0.15) / 0.3) * (1 - clamp((t - W('tired', 4)) / 0.3)); const dk = easeIn(clamp((t - tt) / 0.22));
      s.h.apply(mixP(mixP(SIT({ armLx: -40, armRx: -40 }), Object.assign(SIT(), YAWN(1, t), { bob: -0.95 }), yk), SIT({ lean: 42, armLx: -70, armRx: -70, armLz: 20, armRz: -20, headX: 16 }), dk));
      s.h.setExpr(t > tt ? 'sleep' : yk > 0.4 ? 'yawn' : t > W('tired', 4) ? 'blink' : 'happy'); if (t > tt + 0.5) zz(t, hp(s.h, 0.4), { size: 70 });
      E.overlay.zoomPunch = punch(t, tt + 0.12, 0.05); });
  // ===================================================================== 35. I woke up in November. Everyone was asleep. Again.
  const HF = V(-1.0, 0, 7.5);
  add('final', 'final', (E, s) => { s.fp = [HF.x, 1, HF.z]; s.h = huss(HF.x, HF.z, HF.x + 0.5, 20); leavesOn(s.h); smear(s.h); s.lp = leafPile(HF.x, HF.z - 0.3, 1.7, 10, 21);
    burst(S('final') + 0.35, V(HF.x, 1.6, HF.z), 12, { cols: LEAF, shape: 'leaf', size: 0.42, speed: 2.5, k: 4, fall: 0.6, up: 0.9, life: 1.6, seed: 23 }); },
    (E, lt, t, s) => { const tn = W('final', 4);
      mv({ pos: [HF.x + 0.45, 1.85, HF.z + 4.4], look: [HF.x, 1.3, HF.z], fov: 46 }, { pos: [HF.x + 0.35, 1.9, HF.z + 3.9], look: [HF.x, 1.35, HF.z], fov: 46 }, lt / 1.1);
      const k = easeOut(clamp(lt / 0.45)); s.h.root.position.y = -0.55 - 1.0 * (1 - k); s.h.apply(SIT({ armLx: -30 - 20 * (1 - k), armRx: -30, headX: 10 * (1 - k), headY: t > tn ? Math.sin((t - tn) * 6) * 24 : 0 }));
      s.h.setExpr(t < S('final') + 0.35 ? 'sleep' : t < tn ? (Math.floor(t * 5) % 3 ? 'unimpressed' : 'blink') : 'wow');
      tag(t, tn, 'NOVEMBER 1', { color: ORANGE, y: 0.14, size: 112, strokeColor: '#5a2a0a' }); });
  add('final@5', 'asleep', (E, s) => { s.fp = [0, 1, 4];
    s.g = [[FOLK(1), -1.6, 6.6, 0.4], [FOLK(4), 2.2, 7.4, -0.6], [KID(0), -0.4, 10.2, 0.2], [LISA, 3.6, 2.2, 0.9], [PAT, -3.4, 2.6, -0.8], [FOLK(7), 0.6, 3.2, 3.0], [KID(2), 2.6, 10.6, -0.3], [FOLK(12), -4.8, 9.2, 1.2], [FOLK(13), 5.4, 5.6, -1.4]]
      .map(([o, x, z, ry]) => { const h = P(o, x, z, x + Math.sin(ry), z + Math.cos(ry)); h.ry = h.root.rotation.y; tip(h, 1, -1); h.apply({ armLz: -12, armRz: 12 }); h.setExpr('sleep'); return h; });
    s.pc = partyCake(0.8); s.pc.position.set(-5.5, 0, 4.0); E.add(s.pc); E.add(bunting(V(-8, 5.6, -1.5), V(8, 5.6, -2.5), 16, 0.9));
    for (const x of [-8, 8]) { const p = mesh(cyl(0.1, 0.12, 6, 8), mat('#ffffff')); p.position.set(x, 3.0, x < 0 ? -1.5 : -2.5); E.add(p); } },
    (E, lt, t, s) => { mv({ pos: [0.6, 7.2, 20.0], look: [0, 0.8, 4.5], fov: 52 }, { pos: [0.4, 8.0, 18.6], look: [0, 0.8, 4.5], fov: 52 }, lt / 0.88); zzAll(t, s.g.filter((h, i) => i % 2 === 0 || i === 3), { size: 48 }); });
  add('final@8', 'again', (E, s) => { s.fp = [HF.x, 1, HF.z]; s.h = huss(HF.x, HF.z, HF.x + 0.5, 20, -0.55); leavesOn(s.h); smear(s.h); s.lp = leafPile(HF.x, HF.z - 0.3, 1.7, 10, 21);
    s.fl = mesh(sphere(0.09, 8, 6), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4 })); E.add(s.fl); },
    (E, lt, t, s) => { const ta = W('final', 8);
      mv({ pos: [HF.x + 0.3, 1.75, HF.z + 3.6], look: [HF.x, 1.38, HF.z], fov: 44 }, { pos: [HF.x + 0.15, 1.7, HF.z + 2.7], look: [HF.x, 1.4, HF.z], fov: 44 }, lt / 2.4, easeOut);
      const sigh = t > ta + 1.2 && t < ta + 1.8; s.h.apply(SIT({ armLx: -30, armRx: -30, headX: sigh ? 8 : 0, bob: -0.95 + (sigh ? -0.04 : 0) })); s.h.setExpr(t > ta + 1.9 && t < ta + 2.15 ? 'blink' : 'unimpressed');
      const n = hp(s.h).add(V(0, -0.04, 0.38)); const fk = clamp((t - ta - 0.4) / 1.1); s.fl.position.set(n.x + 0.6 * (1 - fk) + Math.sin(t * 3) * 0.1 * (1 - fk), n.y + 2.2 * (1 - fk), n.z); s.fl.visible = t > ta + 0.2;
      if (t > ta + 1.2) once(s, 'sigh', () => E.breath(ta + 1.2, n.clone().add(V(0, -0.1, 0.1)), V(0, -0.1, 0.6), { size: 0.18, life: 0.9, rise: 0.15, color: '#ffffff', opacity: 0.6, n: 3 })); });

  return shots;
}
// a small gable roof (ridge along x) for the doghouse
const roofGeoLocal = (w, h, d) => roofGeo(w, h, d, 0.2);

export const cues = [
  { at: 0, music: 'lullaby' }, { at: 0, sfx: 'snore', db: -12 }, { at: 'hook@4', sfx: 'snore', db: -14 }, { at: 0.2, sfx: 'crickets', db: -16 },
  { at: 'yawn', music: 'autumn' }, { at: 'yawn@1', sfx: 'ding', db: -14 }, { at: 'yawn@6', offset: -0.1, sfx: 'yawns', db: -6 },
  { at: 'drop@2', offset: 0.1, sfx: 'plops', db: -6 }, { at: 'drop@2', offset: 0.32, sfx: 'plops', db: -8 }, { at: 'drop@4', sfx: 'snore', db: -10 },
  { at: 'lisa', music: 'lullaby' }, { at: 'lisa@5', sfx: 'boing', db: -12 }, { at: 'lisa', offset: 0.3, sfx: 'snore', db: -12 },
  { at: 'patrick@1', sfx: 'snore', db: -10 }, { at: 'patrick@6', sfx: 'blat', db: -10 },
  { at: 'dogs@3', sfx: 'snore', db: -8 }, { at: 'dogs@3', offset: 0.5, sfx: 'pop', db: -12 },
  { at: 'spring', sfx: 'rewind', db: -12 }, { at: 'spring', sfx: 'wind', db: -14 },
  { at: 'except', music: 'stop' }, { at: 'except', sfx: 'crickets', db: -12 }, { at: 'except@1', sfx: 'dundun', db: -8 }, { at: 'except@2', sfx: 'ding', db: -12 },
  { at: 'me', music: 'night' }, { at: 'me@8', offset: -0.4, sfx: 'inhale', db: -10 }, { at: 'me@8', sfx: 'achoo_giant', db: -4 }, { at: 'me@8', offset: 0.05, sfx: 'pop', db: -8 },
  { at: 'mine', music: 'montage' }, { at: 'mine@7', sfx: 'yay', db: -12 },
  { at: 'icecream@4', sfx: 'slurp', db: -10 }, { at: 'icecream@7', sfx: 'munch', db: -8 }, { at: 'icecream@7', offset: 0.1, sfx: 'ding', db: -14 },
  { at: 'bus@3', sfx: 'beep', db: -8 }, { at: 'bus@3', offset: 0.22, sfx: 'beep', db: -8 },
  { at: 'mayor@2', sfx: 'stamp', db: -10 }, { at: 'mayor@2', offset: 0.05, sfx: 'fanfare', db: -14 }, { at: 'mayor@5', sfx: 'whistle', db: -10 }, { at: 'mayor@5', offset: 0.02, sfx: 'stamp', db: -10 },
  { at: 'mayor@8', sfx: 'siren', db: -13 }, { at: 'mayor@8', offset: 0.02, sfx: 'stamp', db: -10 }, { at: 'mayor@8', offset: 0.1, sfx: 'splash', db: -12 },
  { at: 'talent@4', sfx: 'cheer', db: -12 }, { at: 'talent@4', offset: 0.02, sfx: 'sparkle', db: -12 },
  { at: 'but', music: 'lonely' }, { at: 'but', sfx: 'wind', db: -14 }, { at: 'but', offset: 0.4, sfx: 'squeak', db: -16 },
  { at: 'snowmen@6', sfx: 'boing', db: -12 }, { at: 'snowmen@6', offset: 0.3, sfx: 'plops', db: -9 },
  { at: 'hide@5', sfx: 'crickets', db: -12 },
  { at: 'wake', music: 'tension' }, { at: 'wake@4', sfx: 'crunch', db: -12 },
  { at: 'trumpet@3', sfx: 'tuba', db: -5 }, { at: 'trumpet@3', offset: 0.05, sfx: 'whoosh', db: -10 },
  { at: 'snowball@3', sfx: 'whoosh', db: -10 }, { at: 'snowball@3', offset: 0.26, sfx: 'splat', db: -6 },
  { at: 'eye@4', sfx: 'ding', db: -10 },
  { at: 'almost@0', sfx: 'rise', db: -13 }, { at: 'almost@1', sfx: 'rise2', db: -12 }, { at: 'almost@2', sfx: 'rise3', db: -11 },
  { at: 'nope', music: 'stop' }, { at: 'nope@3', sfx: 'snore', db: -2 }, { at: 'nope@3', offset: 0.05, sfx: 'whoosh', db: -8 }, { at: 'nope@3', offset: 0.35, sfx: 'trombone', db: -10 },
  { at: 'waited', music: 'lonely' }, { at: 'waited', sfx: 'wind', db: -13 }, { at: 'waited', offset: 0.05, sfx: 'pop', db: -14 },
  { at: 'came@2', music: 'spring' }, { at: 'came@2', sfx: 'birds', db: -10 }, { at: 'came@2', offset: 0.02, sfx: 'sparkle', db: -12 },
  { at: 'woke', music: 'stop' }, { at: 'woke', sfx: 'alarm', db: -3 }, { at: 'woke@3', sfx: 'yawns', db: -7 }, { at: 'woke@3', offset: 0.05, sfx: 'boing', db: -12 },
  { at: 'saw', music: 'spring' }, { at: 'saw@1', sfx: 'ooh', db: -12 }, { at: 'saw@5', sfx: 'woof', db: -10 },
  { at: 'icegone', music: 'stop' }, { at: 'icegone', sfx: 'gasp', db: -9 }, { at: 'icegone@4', sfx: 'dundun', db: -8 },
  { at: 'cheer', music: 'victory' }, { at: 'cheer@2', sfx: 'cheer', db: -9 },
  { at: 'chant', sfx: 'cheer', db: -12 },
  { at: 'party', sfx: 'horn', db: -10 }, { at: 'party', offset: 0.5, sfx: 'yay', db: -12 },
  { at: 'tired', music: 'stop' }, { at: 'tired', offset: 0.1, sfx: 'yawn', db: -6 }, { at: 'tired@6', offset: 0.15, sfx: 'splat', db: -5 }, { at: 'tired@6', offset: 0.6, sfx: 'snore', db: -10 },
  { at: 'final', music: 'outro' }, { at: 'final', sfx: 'wind', db: -18 }, { at: 'final@4', sfx: 'ding', db: -14 }, { at: 'final@5', sfx: 'snore', db: -12 }, { at: 'final@8', offset: 1.2, sfx: 'wind', db: -16 },
];
