// Shared stage helpers for every story: looks, camera moves, characters, labels, puffs, confetti, lights.
// const S = stage(E, C, LOOK); C needs `dome` (skyDome) and may have night(k). Destructure what a story uses.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, texMat, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { v3hex } from './world_sun.js';
import { glowSpr, signTex } from './world_dino.js';

export const INK = '#1b1b2a', WH = '#ffffff';
export const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62', scale: 0.56 };
export const SW = ['#ff5fa2', '#2fc4b2', '#ffc93f', '#a66bff', '#ff7a3d', '#4f9bff', '#6fd070', '#ff5b5b'];
export const HAIR = ['short', 'bun', 'curly', 'short', 'long', 'spiky'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'], SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'];
export const TP = (i, o = {}) => Object.assign({ name: 'p' + i, skin: SK[(i * 5) % 6], shirt: SW[(i * 3) % 8], style: ['plain', 'stripes', 'plain', 'cardigan', 'hoodie'][i % 5], stripe: '#ffffff', pants: ['#3a5a8a', '#5a4a7a', '#2f6a6a', '#7a4a3a'][i % 4], hair: HAIR[(i * 5 + 1) % 6], hairColor: HC[(i * 7) % 6], shoes: '#3b2a2a', face: { mustache: i % 6 === 1, glasses: i % 7 === 3 }, scale: [0.96, 1.04, 1.0, 1.08, 0.94][i % 5] }, o);
export const KID = (i, o = {}) => TP(i + 20, Object.assign({ face: { blush: true }, scale: [0.62, 0.66, 0.6, 0.7, 0.64][i % 5] }, o));

export function stage(E, C, LOOK) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  // ---------------- look ----------------
  const CC = {}, col = (h) => (CC[h] = CC[h] || new T.Color(h)), SV = {}, sv = (h) => (SV[h] = SV[h] || v3hex(h)), _v1 = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3();
  const look = (a, b = a, k = 0) => { const A = LOOK[a], B = LOOK[b]; k = clamp(k);
    C.dome.userData.set(_v1.copy(sv(A.top)).lerp(sv(B.top), k), _v2.copy(sv(A.mid)).lerp(sv(B.mid), k), _v3.copy(sv(A.bot)).lerp(sv(B.bot), k));
    E.fog.color.copy(col(A.fog)).lerp(col(B.fog), k); E.fog.near = lerp(A.fogN, B.fogN, k); E.fog.far = lerp(A.fogF, B.fogF, k);
    E.hemi.color.copy(col(A.hemi[0])).lerp(col(B.hemi[0]), k); E.hemi.groundColor.copy(col(A.hemi[1])).lerp(col(B.hemi[1]), k); E.hemi.intensity = lerp(A.hemi[2], B.hemi[2], k);
    E.sun.color.copy(col(A.sun[0])).lerp(col(B.sun[0]), k); E.sun.intensity = lerp(A.sun[1], B.sun[1], k); E.amb.intensity = lerp(A.amb, B.amb, k);
    E.sunDir = new T.Vector3(lerp(A.dir[0], B.dir[0], k), lerp(A.dir[1], B.dir[1], k), lerp(A.dir[2], B.dir[2], k)).normalize(); E.scene.background = null; if (C.night) C.night(lerp(A.n ?? 0, B.n ?? 0, k)); };

  // ---------------- camera + helpers ----------------
  const mv = (a, b, k, e = easeInOut, o = {}) => E.camMove(a, b, clamp(k), e, o);
  const ramp = (t, t0, d) => easeOut(clamp((t - t0) / d));
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; h.base = o.scale ?? 1; h.root.rotation.order = 'YXZ'; h.ry = h.root.rotation.y; h.x0 = x; h.z0 = z; h.skin = o.skin; return h; };
  const huss = (x, z, tx, tz, y = 0) => P(HUSS, x, z, tx, tz, y);
  const hp = (h, dy = 0) => E.headPos(h, dy);
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: INK }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0 || (o.until && t > o.until)) return; lbl(text, o.x ?? 0.5, o.y ?? 0.13, Object.assign({ size: 112, scale: pop(t, t0) }, o)); };
  const bubble = (t, t0, text, x, y, o = {}) => tag(t, t0, text, Object.assign({ x, y, size: 58, color: INK, bg: '#ffffff', stroke: false }, o));
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2, p.z]; };
  const once = (s, key, fn) => { s.f = s.f || {}; if (!s.f[key]) { s.f[key] = true; fn(); } };
  const shake = (t, t0, d, a) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
  const punch = (t, t0, a = 0.05, d = 0.25) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
  const puff = (t0, p, n = 12, spread = 2.4, sz = 0.7, life = 0.9, cols = ['#ffffff', '#fff4e4', '#f2ead8']) => { for (let i = 0; i < n; i++) { const a = i * 2.39; E.breath(t0 + (i % 5) * 0.015, V(p.x + Math.cos(a) * 0.4, p.y + 0.2, p.z + Math.sin(a) * 0.4), V(Math.cos(a) * 1.4, 0.5 + (i % 3) * 0.3, Math.sin(a) * 1.4),
    { size: sz * 0.5, life: life * 0.85, spread, rise: 0.3, color: cols[i % cols.length], opacity: 0.92, glow: 0.1, n: 1 }); } };
  const steam = (t0, p, n = 8, sz = 0.6, life = 1.0, cols = ['#ffffff', '#eaf6ff']) => { for (let i = 0; i < n; i++) { const a = i * 2.39; E.breath(t0 + i * 0.04, V(p.x + Math.cos(a) * 0.5, p.y, p.z + Math.sin(a) * 0.3), V(Math.cos(a) * 1.1, 0.8, Math.sin(a) * 0.5), { size: sz * 0.6, life, spread: 0.9, rise: 1.5, color: cols[i % 2], opacity: 0.9, glow: 0.1, n: 1 }); } };
  const sparkles = (t0, p, n = 18, spread = 3, sz = 0.3, cols = ['#fff6c0', '#ffd54a', '#ffffff'], rise = 0.4, life = 1.0) => { for (let i = 0; i < n; i++) { const a = i * 2.39;
    E.breath(t0 + (i % 6) * 0.03, V(p.x + Math.cos(a) * 0.4, p.y, p.z + Math.sin(a) * 0.4), V(Math.cos(a) * 0.8, 0.6 + (i % 4) * 0.3, Math.sin(a) * 0.6), { size: sz, life, spread, rise, color: cols[i % cols.length], opacity: 1, glow: 0.8, n: 1 }); } };
  let BITS = [];
  const starGeo = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.42 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new T.ShapeGeometry(s); })();
  const BG = { sq: new T.PlaneGeometry(1, 1), plank: new T.BoxGeometry(0.4, 2.4, 0.14), ball: sphere(0.5, 14, 10), star: starGeo };
  const burst = (t0, o, n, { cols = ['#ffffff'], size = 0.25, speed = 4, k = 3, fall = 1.0, grav = 0, spin = 6, shape = 'sq', up = 0.5, life = 3, seed = 1, dir = null, cone: cn = 0.6, floor = 0.04, fx = false } = {}) => {
    const R = rng(seed); for (let i = 0; i < n; i++) { const m = new T.Mesh(BG[shape], fx ? new T.MeshBasicMaterial({ color: cols[i % cols.length], side: T.DoubleSide, fog: false }) : mat(cols[i % cols.length], { side: T.DoubleSide })); m.castShadow = false; m.scale.setScalar(size * (0.7 + R() * 0.6)); m.visible = false; E.add(m);
      const v = V(R() - 0.5, R() * 0.8 + up - 0.2, R() - 0.5).normalize().multiplyScalar(speed * (0.5 + R() * 0.8)); if (dir) v.lerp(dir.clone().multiplyScalar(speed), cn);
      BITS.push({ m, t0: t0 + R() * 0.05, o: o.clone(), v, k, fall: fall * (0.7 + R() * 0.6), grav, spin: (R() - 0.5) * spin * 2, ph: R() * 6, life, floor, s0: m.scale.x, fx }); } };
  const bitsUpdate = (t) => { for (const b of BITS) { const a = t - b.t0; if (a < 0 || a > b.life) { b.m.visible = false; continue; } b.m.visible = true; const e = (1 - Math.exp(-a * b.k)) / b.k; if (b.fx) b.m.scale.setScalar(b.s0 * (1 - a / b.life));
    b.m.position.set(b.o.x + b.v.x * e + Math.sin(a * 2.2 + b.ph) * 0.25 * b.fall, Math.max(b.floor, b.o.y + b.v.y * e - b.fall * a - 0.5 * b.grav * a * a), b.o.z + b.v.z * e + Math.cos(a * 1.9 + b.ph) * 0.2 * b.fall); b.m.rotation.set(a * b.spin + b.ph, a * b.spin * 0.7, b.ph); } };
  const FIRE = ['#fff3a0', '#ffc02a', '#ff8f1f', '#ff5a1f'];
  const sparks = (t0, p, n = 24, sp = 9, sz = 0.2, o = {}) => burst(t0, p, n, Object.assign({ cols: FIRE, size: sz, speed: sp, grav: 9, up: 0.7, k: 1.6, life: 1.1, fall: 0.2, fx: true, seed: Math.round(t0 * 100) }, o));
  const splash = (t0, p, n = 34, sp = 9, sz = 0.42) => { burst(t0, p, n, { cols: ['#ffffff', '#d8f6ff', '#9fe6fb', '#6fd6f7'], size: sz, speed: sp, grav: 30, up: 1.6, k: 0.7, life: 0.95, fall: 0.2, shape: 'ball', fx: true, seed: Math.round(t0 * 90) }); };
  const CONF = ['#ff5a5a', '#ffd54a', '#2fb5a3', '#7a5ce0', '#ff8a3d', '#ffffff'];
  const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; E.add(o); return o; };
  const at = (m, x, y, z, parent) => { m.position.set(x, y, z); parent.add(m); return m; };
  const grip = (h, p, side, x, y, z, rx = 0) => { (side > 0 ? h.armR : h.armL).add(p); p.position.set(x, y, z); p.rotation.x = rx; return p; };
  const mixP = (a, b, k) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = lerp(a[key] ?? 0, b[key] ?? 0, k); return o; };
  const blink = (t, a, b = 'blink') => (Math.floor((t + 0.35) * 24) % 52 < 3 ? b : a);
  const D2 = Math.PI / 180;
  const CROSS = { armLx: -72, armRx: -72, armLz: 48, armRz: -48 }, HIPS = { armLz: -34, armRz: 34, armLx: 16, armRx: 16 }, UP2 = { armLx: -178, armRx: -178, armLz: -14, armRz: 14 };
  const byHips = (h, p, ry, rx, rz = 0) => { const s = h.base; h.root.rotation.set(rx, ry, rz); const u = V(0, 2.0 * s, 0).applyEuler(new T.Euler(rx, ry, rz, 'YXZ')); h.root.position.set(p.x - u.x, p.y - u.y, p.z - u.z); };
  const hips = (h, dy = 0) => { h.root.updateMatrixWorld(true); const v = new T.Vector3(); h.body.getWorldPosition(v); v.y += dy; return v; };

  const lit = (i, p, k, c = '#ff9a3a', pw = 60, d = 34) => { const q = E.points[i]; q.position.copy(p); q.color.set(c); q.intensity = pw * k * (1 + 0.16 * Math.sin(E.now * 41) + 0.1 * Math.sin(E.now * 27)); q.distance = d; };
  const smoke = (s, key, t, p, every = 0.09, sz = 0.7, cols = ['#6a5a5a', '#8a7a74']) => { const n = Math.floor(t / every); if (s.f[key] !== n) { s.f[key] = n; E.breath(t, V(p.x + Math.sin(n * 2.4) * 0.3, p.y, p.z + Math.cos(n * 2.4) * 0.3), V(0, 1.4, 0), { size: sz, life: 1.0, spread: 0.5, rise: 1.8, color: cols[n % 2], opacity: 0.5, glow: 0, n: 1 }); } };
  const sign3 = (text, w = 3, h = 1.2, bg = '#fff3d6', fg = '#5a2c1c', px = 150) => { const g = new T.Group(); at(mesh(rbox(w, h, 0.14, 0.05), mat(fg)), 0, 0, 0, g); const m = at(new T.Mesh(new T.PlaneGeometry(w - 0.1, h - 0.1), texMat(signTex(text, bg, fg, 1024, Math.round(1024 * h / w), px, fg))), 0, 0, 0.08, g); m.material.transparent = true; return g; };

  const flame = (sz = 1) => { const g = new T.Group(); at(mesh(cyl(0.13, 0.17, 1.7, 8), mat('#8a5a3a')), 0, 0, 0, g); at(new T.Mesh(sphere(0.34, 12, 10), new T.MeshBasicMaterial({ color: '#ffd24a', fog: false })), 0, 1.15, 0, g).scale.y = 1.5; g.add(at(glowSpr('255,170,60', 4.2, 0.75), 0, 1.2, 0, g)); g.scale.setScalar(sz); return g; };
  const inHand = (h, p, side = 1, rx = -90) => { const a = side > 0 ? h.armR : h.armL; a.add(p); p.position.set(0, -1.5, 0.1); p.rotation.x = rx * D2; return p; };
  const finger = (h, c, L = 0.62) => { const f = at(mesh(rbox(0.32, L, 0.32, 0.13), mat(c)), 0, -1.62 - L / 2 + 0.06, 0.05, h.armR); h.fg = f; return f; };
  const crowdFace = (hs, x, z) => hs.forEach((h) => { h.root.rotation.y = faceTo(h.root.position.x, h.root.position.z, x, z); });
  const bigPuff = (t0, p, n, sz, sp, cols, rise = 1.2, life = 1.2) => { for (let i = 0; i < n; i++) { const a = i * 2.39; E.breath(t0 + (i % 6) * 0.02, V(p.x + Math.cos(a) * 0.8, p.y, p.z + Math.sin(a) * 0.8), V(Math.cos(a) * sp, 0.3 + (i % 3) * 0.3, Math.sin(a) * sp), { size: sz, life, spread: 0.6, rise, color: cols[i % cols.length], opacity: 0.9, glow: 0.1, n: 1 }); } };
  const light = (i, p, c, I, d = 40) => { const q = E.points[i]; q.position.copy(p); q.color.set(c); q.intensity = I; q.distance = d; };
  const chip = (t, t0, text, until, o = {}) => tag(t, t0, text, Object.assign({ x: 0.5, y: 0.115, size: 92, color: '#ffffff', bg: '#1b1b2a', stroke: false, until }, o));
  const clearBits = () => { BITS = []; };
  return { T, V, L, W, S, EN, clearBits, BG, CONF, CROSS, D2, FIRE, P, at, bigPuff, bitsUpdate, blink, bubble, burst, byHips, chip, crowdFace, faceTo, finger, flame, grip, hips, hp, huss, inHand, lbl, light, lit, look, mixP, mv, once, pop, puff, punch, put, ramp, scr, shake, sign3, smoke, sparkles, sparks, splash, steam, tag };
}
