// "In this town, the Tooth Fairy brings SUPERPOWERS... I got the worst one." (Blossom Lane)
// Lessons from the latest references: game-UI 'system' windows for powers and stats (badges, warnings, %),
// one-word captions, a nickname from the bully that pays off, the flaw that saves the town, and a callback
// ending (invisible Toby) instead of a big finish.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, labelTex, canvasTex, texMat, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { blossomWorld, BL, glowTex, fireTex, testTex, tooth, juiceBox, lightbulb, meteor, meteorTick, targetRing } from './world_tooth.js';
import { dog } from './world_moon.js';
import { boltMesh } from './props.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const HUSS_SH = Object.assign({}, HUSS, { face: { shades: true } });
const LILY = { name: 'lily', skin: '#c98d62', shirt: '#ff5fa2', style: 'plain', pants: '#7d3cff', hair: 'long', hairColor: '#2b1a12', shoes: '#ffffff', scale: 0.9 };
const TOBY = { name: 'toby', skin: '#f5d0b5', shirt: '#4fd1c5', style: 'stripes', stripe: '#ffffff', pants: '#2c3e50', hat: 'cap', capColor: '#ffd54a', hair: 'short', hairColor: '#a0522d', shoes: '#1d1d1d', scale: 0.88 };
const GPA = { name: 'gpa', skin: '#f5d0b5', shirt: '#8fb3d9', style: 'cardigan', pants: '#6b5a4a', hair: 'short', hairColor: '#ececec', face: { glasses: true, mustache: true }, shoes: '#4a3a2a', scale: 1.02 };
const PRINC = { name: 'princ', skin: '#e8b48c', shirt: '#2c3e50', style: 'suit', tie: '#c0392b', pants: '#2c3e50', hair: 'short', hairColor: '#3b2a1e', face: { mustache: true }, shoes: '#1d1d1d', scale: 1.16 };
const BULLY = { name: 'bully', skin: '#e8b48c', shirt: '#e2574c', style: 'hoodie', pants: '#1d1d24', hair: 'spiky', hairColor: '#1d1d1d', shoes: '#ffffff', scale: 1.04 };
const MOM = { name: 'mom', skin: '#f2c7a5', shirt: '#7ee081', style: 'apron', pants: '#3a4a6b', hair: 'long', hairColor: '#7a4a2a', shoes: '#ffffff', scale: 1.1 };
const NEIGH = { name: 'neigh', skin: '#9c6a45', shirt: '#ffd54a', style: 'stripes', stripe: '#ffffff', pants: '#2c3e50', hair: 'curly', hairColor: '#1d1d1d', face: { shades: true }, shoes: '#ffffff', scale: 1.1 };
const KID = { name: 'kid', skin: '#e8b48c', shirt: '#6fb6ff', style: 'plain', pants: '#2c3e50', hair: 'curly', hairColor: '#5a3a22', shoes: '#ff5fa2', scale: 0.9 };
const SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'], SH = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const TOWN = (i, o = {}) => Object.assign({ name: 'town' + i, skin: SK[i % 6], shirt: SH[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'cardigan'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.9, 1.0, 0.96, 1.08, 0.86][i % 5] }, o);

export const captionStyle = { mode: 'chunk', hi: '#ffffff', hiBy: { B: '#FFB020' }, y: 0.63, size: 94, max: 1, maxChars: 14 };

// game-UI colours
const CY = '#5ff3ff', GOLD = '#ffd54a', RED = '#ff4d5e', GREEN = '#7CFF6B';

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = blossomWorld(E);
  E.scene.updateMatrixWorld(true);
  const OF = BL.OFFICE, CF = BL.CAF, BG = BL.BINGO, BD = BL.BED;
  const at = (P, x, y, z) => V(P.x + x, y, P.z + z);

  // ---------------- world state (every shot sets all of it: render workers start mid-film) ----------------
  const LAMPS = C.root.children.filter((o) => o.isGroup && Math.abs(Math.abs(o.position.x) - 5.9) < 0.01);
  const lampOff = (x, z) => LAMPS.forEach((l) => { if (Math.abs(l.position.x - x) < 0.1 && Math.abs(l.position.z - z) < 0.1) l.visible = false; });
  const MAILS = C.root.children.filter((o) => o.isGroup && Math.abs(Math.abs(o.position.x) - 8.0) < 0.01 && [2.8, -17, -7, 13].some((z) => Math.abs(o.position.z - z) < 0.01));
  const mailOff = (x, z) => MAILS.forEach((m) => { if (Math.abs(m.position.x - x) < 0.1 && Math.abs(m.position.z - z) < 0.1) m.visible = false; });
  const reset = () => { LAMPS.forEach((l) => { l.visible = true; }); MAILS.forEach((m) => { m.visible = true; }); C.pillowTooth.visible = false; C.bins.forEach((b) => { b.userData.lid.position.set(0, 2.1, 0); b.userData.lid.rotation.set(0, 0, 0); b.visible = true; });
    C.pool.userData.flamingo.visible = true; C.pool.userData.flamingo.position.x = -BL.POOLW * 0.25; C.pool.userData.flamingo.position.z = -BL.POOLD * 0.22; C.pool.userData.flamingo.rotation.set(0, 0, 0); };
  const day = (E, x = 0, z = 0) => { E.setEnv('blossom'); C.mode('day'); reset(); E.focus(x, 0, z); };
  const red = (E, x = 0, z = 0) => { E.setEnv('blossom-red'); C.mode('red'); reset(); E.focus(x, 0, z); };
  const night = (E, x = 0, z = 0) => { E.setEnv('blossom-night'); C.mode('night'); reset(); E.focus(x, 0, z); };
  const inside = (E, P, lx = 0, lz = 0, env = 'blossom-in') => { E.setEnv(env); C.mode(env === 'blossom-night' ? 'night' : 'in'); reset(); C.petals.visible = false; E.focus(P.x + lx, 0, P.z + lz); };

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz) => E.human(o, x, z, faceTo(x, z, tx, tz));
  const prop = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o; };
  const handR = (h, o, y = -1.85) => prop(o, h.armR, 0, y, 0.1);
  const handL = (h, o, y = -1.85) => prop(o, h.armL, 0, y, 0.1);
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  // a game-UI window; lines: [[t0, text, color?], ...] appear one by one
  const sys = (t, t0, title, lines, o = {}) => { if (t < t0) return; const ls = lines.filter((l) => t >= l[0]).map((l) => ({ text: l[1], color: l[2] || '#ffffff', glow: !!l[3], scale: 0.85 + 0.15 * pop(t, l[0], 0.16), a: clamp((t - l[0]) / 0.08) }));
    E.overlay.cards.push(Object.assign({ title, lines: ls, x: 0.5, y: 0.19, size: 64, accent: CY, scale: pop(t, t0, 0.24) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const kidH = (h) => h.root.scale.x * 4.6;
  const sparkle = (E, t0, p, n = 8, col = '#fff6a8', sz = 0.35) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.03, V(p.x, p.y, p.z), V(Math.cos(i * 2.4), 0.6, Math.sin(i * 2.4)), { size: sz, life: 0.7, spread: 2.2, rise: 0.4, color: col, opacity: 0.95, glow: 0.9 }); };
  const smoke = (E, t0, p, n = 5, o = {}) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.12, V(p.x + Math.sin(i * 3) * 0.3, p.y, p.z + Math.cos(i * 3) * 0.3), V(0, 1, 0), Object.assign({ size: 0.6, life: 1.3, spread: 1.0, rise: 1.4, color: '#6d6d6d', opacity: 0.5, glow: 0 }, o)); };
  const splash = (E, t0, p, s = 1) => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; E.breath(t0 + (i % 3) * 0.03, V(p.x, p.y + 0.3, p.z), V(Math.cos(a) * 0.8, 1.6, Math.sin(a) * 0.8), { size: 0.7 * s, life: 0.8, spread: 2.2 * s, rise: 0.6, color: i % 2 ? '#e8fbff' : '#8fe3ff', opacity: 0.9, glow: 0.3, n: 2 }); } };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const ft3 = (t, t0, a, b, o = {}) => { if (t < t0) return; const [x1, y1] = scr(a), [x2, y2] = scr(b); const k = clamp((t - t0) / 0.3);
    E.overlay.arrows.push({ x1, y1, x2, y2, k: easeOut(k), color: o.color || GOLD, bend: o.bend ?? 0.18 }); if (k > 0.6) lbl(o.text || '3 FT', (x1 + x2) / 2 + (o.dx || 0), Math.min(y1, y2) - (o.dy ?? 0.05), { size: o.size || 84, color: o.color || GOLD, scale: pop(t, t0 + 0.2) }); };
  const freezeFX = (E, t, t0, t1 = 1e9) => { if (t < t0 || t > t1) return 0; const k = clamp((t - t0) / 0.12) * clamp((t1 - t) / 0.12);
    E.overlay.desat = 0.85 * k; E.overlay.tint = '#6fb8ff'; E.overlay.tintA = 0.14 * k; lbl('II  PAUSED', 0.5, 0.085, { size: 66, color: '#dff3ff', alpha: k, font: 'mono', stroke: 8 }); return k; };

  // ---------------- teleport (the effect every gag hangs on) ----------------
  const beamGeo = new T.CylinderGeometry(1, 1, 7, 24, 1, true);
  const beam = (p, s = 1) => { const m = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color: '#6fe6ff', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    m.position.set(p.x, p.y + 3.4 * s, p.z); m.scale.setScalar(s); m.renderOrder = 6; return E.add(m); };
  const TPC = ['#9ff3ff', '#ffffff', '#c7a6ff'];
  // registers the sparkle bursts now (deterministic for every render worker) and returns the beam updater
  const tp = (E, t0, from, to, o = {}) => { const n = o.n ?? 7, sc = o.s ?? 1;
    for (const p of [from, to]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (p === to ? 0.4 : 0);
      E.breath(t0 + i * 0.01, V(p.x, p.y + 1.0 * sc + (i % 3) * 1.1 * sc, p.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 0.5 * sc, life: 0.55, spread: 1.6 * sc, rise: 0.6, color: TPC[i % 3], opacity: 0.95, glow: 1.0, n: 2 }); }
    const b1 = o.noBeam ? null : beam(from, sc), b2 = o.noBeam ? null : beam(to, sc);
    return (t) => { const k = (t - t0) / 0.25, a = k < 0 || k > 1 ? 0 : 1 - k; if (b1) { b1.material.opacity = 0.42 * a; b1.scale.set(sc * (1 + k), sc, sc * (1 + k)); }
      if (b2) { b2.material.opacity = 0.5 * a; b2.scale.set(sc * (1.7 - k * 0.7), sc, sc * (1.7 - k * 0.7)); } }; };
  const arrive = (h, t, t0, base) => { const k = clamp((t - t0) / 0.2); h.root.scale.setScalar(base * (t < t0 ? 1 : 1 + 0.18 * (1 - k) * Math.sin(k * Math.PI * 1.5 + 0.3))); };

  // ---------------- props ----------------
  const FAIRY = { name: 'fairy', skin: '#ffe3ef', shirt: '#ff8fd0', style: 'plain', pants: '#ff8fd0', hair: 'bun', hairColor: '#ffd54a', shoes: '#ffffff' };
  const fairy = (s = 1) => { const h = E.human(Object.assign({}, FAIRY, { scale: 0.34 * s }), 0, 0, 0);
    const wm = new T.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false });
    const wings = []; for (const k of [-1, 1]) { const hg = new T.Group(); hg.position.set(0, 1.5, -0.55); h.body.add(hg);
      for (const [dy, sz] of [[0.55, 1.5], [-0.6, 1.0]]) { const w = new T.Mesh(new T.CircleGeometry(sz, 20), wm); w.scale.set(1, 0.6, 1); w.position.set(k * sz * 0.95, dy, 0); w.rotation.z = k * (dy > 0 ? 0.4 : -0.4); hg.add(w); } wings.push(hg); }
    const glow = glowS('#bfefff', 4.2); glow.material.opacity = 0.5; glow.position.set(0, 2.0, -0.4); h.body.add(glow);
    const wand = mesh(cyl(0.08, 0.08, 1.8, 6), basic('#fff1b8'), { cast: false }); const star = glowS('#fff3a0', 1.8); star.position.y = -0.9; wand.add(star); handR(h, wand, -1.9); wand.rotation.x = 0.5;
    h.wings = wings; h.glow = glow; h.star = star; h.fs = s; return h; };
  const fairyTick = (h, t) => { h.wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.25 + (Math.sin(t * 38) * 0.5 + 0.5) * 0.9); }); h.glow.scale.setScalar(4.2 + Math.sin(t * 6) * 0.3); h.star.scale.setScalar(1.6 + Math.sin(t * 11) * 0.3);
    h.apply(Object.assign(E.A.float(t), { armRx: -80 + Math.sin(t * 4) * 25, armRz: 10 })); h.setExpr('happy'); const c = E.camera.position; h.root.rotation.y = Math.atan2(c.x - h.root.position.x, c.z - h.root.position.z); };
  const fpos = (h, p) => h.root.position.set(p.x, p.y - 0.8 * h.fs, p.z);
  // sparkle trail along a path, registered up front: path(u) -> Vector3 over [t0, t1]
  const trail = (E, t0, t1, path, step = 0.04) => { for (let tt = t0; tt < t1; tt += step) { const p = path((tt - t0) / (t1 - t0)); E.breath(tt, p, V(0, -0.3, 0), { size: 0.22, life: 0.7, spread: 0.4, rise: -0.4, color: ['#fff3a0', '#9ff3ff', '#ffffff'][Math.round(tt / step) % 3], opacity: 0.95, glow: 1, n: 1 }); } };
  const capeOn = (h, col = '#ff3b8b') => { const pv = new T.Group(); pv.position.set(0, 1.85, -0.52); h.body.add(pv);
    const c = mesh(new T.PlaneGeometry(1.55, 2.5), new T.MeshStandardMaterial({ color: col, side: T.DoubleSide, roughness: 0.7 })); c.position.set(0, -1.25, -0.05); pv.add(c); return pv; };
  const fly = (h) => { h.root.rotation.order = 'YXZ'; return h; };
  const ghostify = (h) => { const ms = []; h.root.traverse((o) => { if (o.isMesh) { const isFace = o.material === h.faceMat; const m = o.material.clone(); m.transparent = true; m.userData.dw = o.material.depthWrite; o.material = m; if (isFace) h.faceMat = m; ms.push(m); o.castShadow = false; } }); h.ghost = ms; return h; };
  const setGhost = (h, a) => h.ghost.forEach((m) => { m.opacity = a; m.depthWrite = m.userData.dw && a > 0.97; m.visible = a > 0.01; });
  const glowS = (col, s = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(col), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.scale.set(s, s, 1); return sp; };
  const flames = (parent, n = 6, s = 1) => { const fs = []; for (let i = 0; i < n; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: fireTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); parent.add(sp); fs.push(sp); }
    return (t) => fs.forEach((sp, i) => { const ph = (t * 1.6 + i / n) % 1; sp.position.set(Math.sin(i * 2.3) * 0.3 * s, (0.1 + ph * 0.9) * s, 0.05); sp.scale.setScalar(s * (0.75 - ph * 0.45) * (0.9 + 0.2 * Math.sin(t * 13 + i))); sp.material.opacity = 1 - ph; }); };
  const paper = (grade = '', w = 1.0) => mesh(new T.PlaneGeometry(w, w * 1.29), new T.MeshStandardMaterial({ map: testTex(grade), roughness: 0.9, side: T.DoubleSide }), { cast: false });
  const burrito = () => { const g = new T.Group(); const tm = mat('#e8c48a', { roughness: 0.8 }); const b = mesh(cyl(0.36, 0.36, 1.5, 14), tm); b.rotation.z = Math.PI / 2; g.add(b);
    for (const s of [-1, 1]) { const e = mesh(sphere(0.36, 12, 10), tm); e.position.x = s * 0.75; g.add(e); }
    const ice = mat('#e8fbff', { emissive: '#bfefff', emissiveIntensity: 0.35, roughness: 0.2 }); for (let i = 0; i < 12; i++) { const c = mesh(box(0.15, 0.15, 0.15), ice); const a = i * 2.1; c.position.set(-0.85 + i * 0.155, Math.cos(a) * 0.37, Math.sin(a) * 0.37); c.rotation.set(a, a * 2, 0); g.add(c); }
    return g; };
  const lunchBag = () => { const g = new T.Group(); const b = mesh(rbox(0.9, 1.25, 0.6, 0.06), mat('#c9a27a', { roughness: 0.9 })); g.add(b);
    const lb = new T.Mesh(new T.PlaneGeometry(0.8, 0.4), texMat(labelTex('LEFTY', { w: 256, h: 128, bg: '#ffffff', fg: '#e2574c', font: '900 74px "TikTok Sans", sans-serif', radius: 10 }))); lb.position.set(0, 0.1, 0.31); g.add(lb);
    const hz = mesh(heartGeo, mat('#ff5fa2')); hz.position.set(0.28, 0.42, 0.31); hz.scale.setScalar(0.12); g.add(hz); return g; };
  const heartGeo = new T.SphereGeometry(1, 10, 8);
  const lounger = () => { const g = new T.Group(); const fm = mat('#2fb5ff', { roughness: 0.7 }); const s = mesh(rbox(1.6, 0.2, 2.6, 0.06), fm); s.position.set(0, 1.0, 0.3); g.add(s);
    const b = mesh(rbox(1.6, 0.2, 1.8, 0.06), fm); b.position.set(0, 1.7, -1.4); b.rotation.x = 0.9; g.add(b);
    for (const [x, z] of [[-0.7, 1.4], [0.7, 1.4], [-0.7, -1.2], [0.7, -1.2]]) { const l = mesh(box(0.1, 1.0, 0.1), mat('#ffffff')); l.position.set(x, 0.5, z); g.add(l); } return g; };
  const browsOn = (d) => { const bm = mat('#151515'); for (const k of [-1, 1]) { const b = mesh(box(0.32, 0.08, 0.06), bm, { cast: false }); b.position.set(k * 0.22, 0.42, 0.44); b.rotation.z = -k * 0.5; d.userData.head.add(b); } return d; };
  const mkDog = (angry = false) => { const d = dog('#c8894e', false); if (angry) browsOn(d); return E.add(d); };
  const chair = (col = '#2f6fd6') => { const g = new T.Group(); const s = mesh(rbox(1.5, 0.2, 1.4, 0.06), mat(col)); s.position.y = 1.55; g.add(s); const bk = mesh(rbox(1.5, 1.5, 0.2, 0.06), mat(col)); bk.position.set(0, 2.35, -0.62); g.add(bk);
    for (const [x, z] of [[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.55], [0.6, 0.55]]) { const l = mesh(cyl(0.07, 0.07, 1.5, 6), mat('#9aa0a8')); l.position.set(x, 0.75, z); g.add(l); } return g; };
  const sitY = 0.9, seat = (h, top) => { h.root.position.y = top - sitY; };
  const laser = () => { const g = new T.Group(); const core = mesh(new T.CylinderGeometry(0.06, 0.06, 1, 8), basic('#fff4f4'), { cast: false }); core.position.y = 0.5; g.add(core);
    const gl = mesh(new T.CylinderGeometry(0.2, 0.2, 1, 12), new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false }), { cast: false }); gl.position.y = 0.5; g.add(gl); return E.add(g); };
  const aim = (b, from, to) => { b.position.copy(from); const d = to.clone().sub(from); b.scale.set(1, d.length(), 1); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  const eyes = (h) => [-1, 1].map((k) => { h.root.updateMatrixWorld(true); return h.headMesh.localToWorld(V(k * 0.24, 0.08, 0.62)); });
  const eyeGlows = (h) => [-1, 1].map((k) => { const s = glowS('#ff3030', 1.1); s.position.set(k * 0.24, 0.08, 0.66); h.headMesh.add(s); return s; });
  const testStack = (n = 6) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const p = paper(i % 2 ? 'F' : 'D-', 1.0); p.rotation.x = -Math.PI / 2; p.rotation.z = (i * 0.37) % 0.4 - 0.2; p.position.y = i * 0.03; g.add(p); } return g; };

  // ---------------- the meteor's flight (one trajectory for every shot; time stops while Grandpa holds it) ----------------
  const R = 2.8, IMP = V(-9.2, 0, -11.6), M0 = V(-300, 170, -11.6), M1 = V(IMP.x, 1.5, IMP.z);
  const TIMP = () => S('missed') + 0.3, FR0 = () => W('gpa2', 2) + 0.05, FR1 = () => W('nine', 6);
  const mte = (t) => { const a = FR0(), b = FR1(); return t < a ? t : t < b ? a : t - (b - a); };
  const mU = (t) => { const t0 = S('meteor'), t1 = mte(TIMP()); return Math.pow(clamp((mte(t) - t0) / (t1 - t0)), 3); };
  const MDIR = M1.clone().sub(M0).normalize();
  const mPlace = (m, t, fire = 1) => { const u = mU(t); m.position.lerpVectors(M0, M1, u); m.scale.setScalar(lerp(7, 1, Math.pow(u, 0.6))); meteorTick(m, mte(t), MDIR, fire); return u; };

  // ---------------- common setups ----------------
  const HX = -9.6, HZ = 1.4;                      // Huss's spot in his front yard (faces +x, the street)
  const CHX = -7.2, CHZ0 = -11.6, CHD = 3.2;      // the human chain on the sidewalk, Huss at the head (z0), all facing -x
  const CHAIN = [HUSS, LILY, GPA, PRINC, MOM, BULLY, TOWN(0), TOWN(1), TOWN(2), TOWN(3), TOWN(4), TOWN(5), TOWN(6), TOWN(7)];
  const chainZ = (k, shift = 0) => CHZ0 + k * CHD + shift;
  const holdPose = (k, n, t, ph = 0) => ({ armLz: k < n - 1 ? -24 : -4, armRz: k > 0 ? 24 : 4, armLx: -8, armRx: -8, bob: Math.sin((t + ph) * 2.2) * 0.02, headZ: Math.sin((t + ph) * 1.3) * 3 });
  const mkChain = (E, shift = 0, n = CHAIN.length) => CHAIN.slice(0, n).map((o, k) => { const h = E.human(o, CHX, chainZ(k, shift), -Math.PI / 2); return { h, k, ph: k * 0.37, s: h.root.scale.x }; });
  const mkChainR = (E, k0, k1, shift = 0) => CHAIN.slice(k0, k1).map((o, j) => { const k = k0 + j; const h = E.human(o, CHX, chainZ(k, shift), -Math.PI / 2); return { h, k, ph: k * 0.37, s: h.root.scale.x }; });
  // the meteor placed relative to the current camera (sky shots): du/dv = offsets in view widths, dist = distance
  const mSky = (E, m, t, du, dv, dist, sc, fire = 1) => { const c = E.camera; c.updateMatrixWorld(); const f = V(0, 0, -1).applyQuaternion(c.quaternion), r = V(1, 0, 0).applyQuaternion(c.quaternion), u = V(0, 1, 0).applyQuaternion(c.quaternion);
    m.position.copy(c.position).addScaledVector(f, dist).addScaledVector(r, du * dist).addScaledVector(u, dv * dist); m.scale.setScalar(sc); meteorTick(m, mte(t), MDIR, fire); };
  const chainDog = (E, shift = 0, n = CHAIN.length) => { const d = mkDog(true); d.position.set(CHX + 0.8, 0, chainZ(n, shift) - 1.5); d.rotation.y = -Math.PI / 2; return d; };
  const STREET = [[-3.2, 9, 'walk'], [2.8, 14, 'walk'], [6.8, 4, 'idle'], [-6.6, 16, 'idle'], [6.9, 20, 'idle'], [-2.0, 24, 'walk'], [3.4, -6, 'walk'], [-6.8, -9, 'idle']];
  const crowd = (E, list, off = 0) => list.map(([x, z, a], i) => ({ h: E.human(TOWN(i + off), x, z, a === 'walk' ? (i % 2 ? 0 : Math.PI) : -Math.PI / 2 * Math.sign(x)), x, z, a, i, ph: i * 0.41 }));

  const shots = [
    // ================= HOOK: a street where kids have superpowers =================
    { at: 0, name: 'hook', enter(E, s) { day(E, 0, 6);
        s.fl = fly(E.human(TOWN(3, { shirt: '#ffd54a', scale: 0.9 }), 0, 30, Math.PI)); s.cape = capeOn(s.fl, '#e2574c');
        s.tk = E.human(TOWN(5, { scale: 0.9 }), 7.2, 1.0, -Math.PI / 2); s.bn = E.add(new T.Group()); const b = mesh(rbox(2.0, 0.9, 3.6, 0.25), mat('#3fae8f')); s.bn.add(b); const cab = mesh(rbox(1.7, 0.8, 1.9, 0.25), mat('#bfe6ff', { roughness: 0.2 })); cab.position.set(0, 0.8, -0.2); s.bn.add(cab);
        for (const [x, z] of [[-1, 1.2], [1, 1.2], [-1, -1.2], [1, -1.2]]) { const w = mesh(cyl(0.42, 0.42, 0.3, 14), mat('#2b2b2b')); w.rotation.z = Math.PI / 2; w.position.set(x, -0.45, z); s.bn.add(w); }
        s.aura = glowS('#b07bff', 5.5); s.bn.add(s.aura);
        s.sp = E.human(TOWN(1, { scale: 0.88 }), -6.4, -14, 0);
        s.cr = crowd(E, [[6.8, 12, 'idle'], [-6.6, 9, 'idle'], [6.6, -6, 'idle']], 6);
        for (let k = 0; k < 14; k++) E.breath(k * 0.12, V(-6.4, 1.4, -14 + k * 0.12 * 15), V(0, 0, -1), { size: 0.7, life: 0.5, spread: 1.2, rise: 0.2, color: '#ffffff', opacity: 0.55, n: 2 }); },
      update(E, lt, t, s) { const z = 17.5 - lt * 13, y = 7.4 + Math.sin(lt * 3) * 0.4; s.fl.root.position.set(-1.0 + Math.sin(lt * 1.4) * 1.0, y, z); s.fl.root.rotation.set(Math.PI / 2 * 0.82, Math.PI, Math.sin(lt * 2) * 0.2);
        s.fl.apply({ armRx: -170, armRz: 6, armLx: -10, armLz: -20, legLx: 6, legRx: -4, headX: -50 }); s.fl.setExpr('joy'); s.cape.rotation.x = 1.0 + Math.sin(t * 14) * 0.15;
        s.tk.apply({ armLx: -150, armRx: -150, armLz: -15, armRz: 15, headX: -20 }); s.tk.setExpr('determined'); s.bn.position.set(4.2, 5.2 + Math.sin(t * 2.2) * 0.5, 0.8); s.bn.rotation.set(Math.sin(t) * 0.15, t * 0.4, 0.1);
        const sz = -14 + lt * 15; s.sp.root.position.set(-6.4, 0, sz); s.sp.apply(E.A.run(t * 1.6)); s.sp.setExpr('joy');
        s.cr.forEach((k) => { k.h.apply(E.A.cheer(t, k.ph)); k.h.setExpr('joy'); });
        E.camMove({ pos: [2.6, 6.8, 24.5], look: [0, 6.6, 12], fov: 54 }, { pos: [6.4, 9.6, 20.5], look: [0.5, 3.6, 2], fov: 52 }, lt / 2.3, easeInOut);
        tag(t, W('hook', 9), 'NO MONEY', { color: RED, y: 0.15 }); } },
    // ================= She brings you a superpower (the fairy at night) =================
    { at: 'power', name: 'power', enter(E, s) { night(E, -6, 20); s.f = fairy(1.6); s.path = (u) => V(lerp(6, -13.2, u), lerp(7, 4.2, u) + Math.sin(u * Math.PI) * 3.0, lerp(31, 19, u)); trail(E, S('power'), EN('power') + 0.1, s.path); s.b = E.add(boltMesh(GOLD, 1.3)); },
      update(E, lt, t, s) { const u = clamp(lt / 1.3); fpos(s.f, s.path(easeInOut(u)));
        const k = clamp((lt - 0.55) / 0.3); s.b.visible = k > 0; s.b.position.copy(s.path(easeInOut(u))).add(V(0, 1.2 + k * 0.6, 0)); s.b.scale.setScalar(0.4 + backOut(k) * 0.9); s.b.rotation.y = t * 5;
        E.camMove({ pos: [3.0, 5.6, 37], look: [4, 7.5, 29], fov: 50 }, { pos: [0.5, 5.8, 33], look: [-8, 6.4, 21], fov: 50 }, lt / 1.35, easeInOut); fairyTick(s.f, t); } },
    // ================= Lose a tooth, put it under your pillow, and boom =================
    { at: 'how', name: 'how', enter(E, s) { inside(E, BD, -2, -3, 'blossom-night'); s.k = E.human(KID, BD.x - 1.4, BD.z - 2.0, 0.37); s.tt = E.add(tooth(0.9));
        const ps = E.add(new T.Mesh(new T.PlaneGeometry(2.4, 1.3), texMat(labelTex('ROCKETS', { w: 512, h: 280, bg: '#2f6fd6', fg: '#ffffff', font: '900 110px "TikTok Sans", sans-serif', border: '#ffffff' })))); ps.position.set(BD.x - 2.6, 5.4, BD.z - 5.31);
        s.bolt = E.add(boltMesh(GOLD, 1.0)); s.tb = W('how', 9); sparkle(E, s.tb, at(BD, -4, 1.6, -4.4), 14, '#fff3a0', 0.45); },
      update(E, lt, t, s) { const t1 = W('how', 3), t2 = W('how', 6), tb = s.tb; const hand = s.k.armR; s.k.root.updateMatrixWorld(true);
        const hp = hand.localToWorld(V(0, -1.9, 0.2)); const pil = at(BD, -4, 1.25, -4.4);
        if (t < t1) { s.k.apply({ armRx: -150, armRz: -10, headX: -8 }); s.tt.position.copy(hp); s.k.setExpr('joy'); }
        else if (t < t2) { const k = clamp((t - t1) / (t2 - t1)); s.k.apply({ armRx: lerp(-150, -60, k), armRz: -10, lean: k * 20, headX: 10 }); s.tt.position.lerpVectors(hp, pil, easeInOut(k)); s.tt.position.y += Math.sin(k * Math.PI) * 0.8; s.k.setExpr('happy'); }
        else { s.tt.position.copy(pil); s.tt.visible = t < tb; s.k.apply(t < tb ? { armRx: -40, headX: 10 } : E.A.float(t)); s.k.setExpr(t < tb ? 'smirk' : 'wow'); }
        s.tt.rotation.set(t * 3, t * 2, 0);
        const kb = clamp((t - tb) / 0.4); s.bolt.visible = t >= tb; s.bolt.position.copy(pil).add(V(0, kb * 1.4, 0)); s.bolt.scale.setScalar(backOut(kb) * 0.9); s.bolt.rotation.y = t * 6;
        if (t >= tb) s.k.root.position.y = easeOut(clamp((t - tb) / 0.5)) * 1.6;
        E.camMove({ pos: [BD.x + 1.2, 4.0, BD.z + 5.4], look: [BD.x - 2.2, 2.8, BD.z - 2.6], fov: 50 }, { pos: [BD.x + 0.8, 4.1, BD.z + 4.6], look: [BD.x - 2.4, 3.0, BD.z - 2.8], fov: 48 }, lt / 2.4, easeOut);
        if (t >= tb) E.overlay.zoomPunch = 0.06 * (1 - clamp((t - tb) / 0.3));
        sys(t, tb, 'SYSTEM', [[tb, 'SUPERPOWER UNLOCKED', GOLD, true]], { size: 58, accent: GOLD, y: 0.17 }); } },
    // ================= But there are rules (game-UI window) =================
    ...['rules', 'rule2'].map((id, j) => ({ at: id, name: id, enter(E, s) { night(E, 0, 26); s.f = fairy(1.5);
        s.small = E.add(new T.Group()); s.small.add(tooth(0.6)); const b1 = boltMesh(GOLD, 0.35); b1.position.y = 0.95; s.small.add(b1);
        s.big = E.add(new T.Group()); s.big.add(tooth(1.7)); const b2 = boltMesh(GOLD, 1.0); b2.position.y = 2.2; s.big.add(b2); s.bolts = [b1, b2]; },
      update(E, lt, t, s) { const fc = V(0, 6.4 + Math.sin(t * 2.2) * 0.25, 26); fpos(s.f, fc);
        const r1 = S('rule1'); const k = pop(t, r1, 0.3); s.small.visible = s.big.visible = t >= r1 && j === 0; s.small.position.set(-1.7, 4.4, 27.2); s.big.position.set(1.8, 3.6, 27.2); s.small.scale.setScalar(k); s.big.scale.setScalar(k);
        s.bolts.forEach((b, i) => { b.rotation.y = t * (3 + i); });
        if (j === 0) E.camMove({ pos: [0, 6.4, 36.5], look: [0, 6.2, 26], fov: 50 }, { pos: [0, 6.5, 35.0], look: [0, 6.3, 26], fov: 48 }, lt / 2.8, easeOut);
        else E.camMove({ pos: [2.4, 6.6, 33.8], look: [0, 6.4, 26], fov: 46 }, { pos: [1.8, 6.7, 33.2], look: [0, 6.5, 26], fov: 45 }, lt / 2.2, easeOut);
        sys(t, S('rules') + 0.1, 'TOOTH FAIRY RULES', [[S('rule1'), '1. BIGGER TOOTH = BIGGER POWER'], [S('rule2'), '2. ONE POWER EACH'], [S('rule3'), '3. NO REFUNDS', RED]], { size: 54, y: 0.2, scale: j ? 1 : pop(t, S('rules') + 0.1, 0.24) });
        stamp(t, W('rule3', 1) + 0.05, 'NO REFUNDS', { y: 0.37 }); fairyTick(s.f, t); s.f.root.rotation.z = Math.sin(t * 3) * 0.1; } })),
    // ================= Lily lost her front tooth. Now she can fly. =================
    { at: 'lily', name: 'lily', enter(E, s) { day(E, 0, 12); s.l = fly(E.human(LILY, 0, 30, Math.PI)); s.cape = capeOn(s.l, '#ff3b8b'); s.cr = crowd(E, [[6.8, 8, 'idle'], [-6.6, 4, 'idle']], 3); },
      update(E, lt, t, s) { const z = 26 - lt * 8, y = 8.2 + Math.sin(lt * 2.4) * 0.4, x = Math.sin(lt * 1.2) * 0.8; s.l.root.position.set(x, y, z); s.l.root.rotation.set(Math.PI / 2 * 0.62, Math.PI, Math.sin(lt * 2) * 0.15);
        s.l.apply({ armRx: -172, armRz: 4, armLx: 0, armLz: -150 + Math.sin(t * 12) * 18, legLx: 6, legRx: -6, headX: -30, headY: 20 }); s.l.setExpr('joy'); s.cape.rotation.x = 0.8 + Math.sin(t * 15) * 0.12;
        s.cr.forEach((k) => { k.h.apply(E.A.wave(t, k.ph)); k.h.setExpr('happy'); k.h.root.rotation.y = faceTo(k.x, k.z, x, z); });
        E.cam([x - 9.0, y + 1.2, z - 2.4], [x, y + 0.8, z - 2.4], { fov: 48 });
        tag(t, S('lily') + 0.05, 'LILY', { color: '#ff7ad9' });
        sys(t, W('lily', 5), 'POWER', [[W('lily', 5), 'FLIGHT', GOLD, true]], { accent: GOLD, y: 0.27, size: 70 }); } },
    // ================= She hasn't walked in two years =================
    { at: 'walk', name: 'walk', enter(E, s) { day(E, 6, 0); s.l = E.human(LILY, 6.4, 6, Math.PI); s.cape = capeOn(s.l, '#ff3b8b'); s.ph = handR(s.l, mesh(rbox(0.5, 0.9, 0.08, 0.06), mat('#1d1d24')), -1.6); s.ph.rotation.set(-1.0, 0, 0);
        s.k = E.human(TOWN(2), 6.6, 7.2, Math.PI); },
      update(E, lt, t, s) { const z = 6 - lt * 1.6; s.l.root.position.set(6.2, 3.0 + Math.sin(t * 2) * 0.2, z); s.l.apply(Object.assign(E.A.sit(), { legLx: -80, legRx: -95, legRz: 10, armRx: -70, armLx: -30, headX: 18, roll: -6 })); s.l.setExpr('smirk');
        s.cape.rotation.x = 0.2 + Math.sin(t * 3) * 0.05; s.k.root.position.set(7.0, 0, z + 1.6); s.k.apply(E.A.walk(t)); s.k.setExpr('unimpressed');
        E.camMove({ pos: [-2.0, 5.0, -4.0], look: [6.4, 3.8, 5.0], fov: 48 }, { pos: [-1.4, 5.0, -4.6], look: [6.4, 3.8, 4.0], fov: 48 }, lt / 1.6, easeOut);
        sys(t, S('walk') + 0.15, 'STEP COUNTER', [[S('walk') + 0.15, 'TODAY: 0'], [W('walk', 4), 'LAST WALK: 2 YEARS AGO', GOLD]], { size: 56, y: 0.18 }); } },
    // ================= Toby can turn invisible =================
    { at: 'toby', name: 'toby', enter(E, s) { day(E, 6, -10); s.k = ghostify(E.human(TOBY, 6.6, -10, -Math.PI / 2 + 0.4)); s.jb = handL(s.k, juiceBox(), -1.75); s.ti = W('toby', 2);
        sparkle(E, s.ti, V(6.6, 2.6, -10), 12, '#d8f4ff', 0.4); },
      update(E, lt, t, s) { const a = 1 - clamp((t - s.ti) / 0.45); setGhost(s.k, a); s.k.apply(t < s.ti ? E.A.wave(t) : { armLx: -60, armLz: -10 }); s.k.setExpr(t < s.ti ? 'joy' : 'smirk');
        E.camMove({ pos: [0.5, 4.6, -4.8], look: [6.6, 3.3, -10], fov: 46 }, { pos: [1.2, 4.6, -5.6], look: [6.6, 3.0, -10], fov: 44 }, lt / 1.3, easeOut);
        tag(t, S('toby') + 0.05, 'TOBY', { color: '#4fd1c5' });
        sys(t, W('toby', 3), 'POWER', [[W('toby', 3), 'INVISIBLE', CY, true]], { y: 0.27, size: 70 }); } },
    // ================= He could be behind you right now =================
    { at: 'behind', name: 'behind', enter(E, s) { day(E, 0, 6); s.jb = E.add(juiceBox()); s.cr = crowd(E, [[-3.0, -4, 'walk'], [2.8, -8, 'walk']], 1); },
      update(E, lt, t, s) { E.cam([0.6, 4.4, 12], [0.2, 3.9, 2], { fov: 50 }); const k = easeOut(clamp(lt / 0.7));
        s.jb.position.set(lerp(2.2, 0.95, k), lerp(1.4, 3.7, k) + Math.sin(t * 2.5) * 0.06, 9.4); s.jb.rotation.set(0.1, -0.5 + Math.sin(t * 1.4) * 0.1, Math.sin(t * 2) * 0.08);
        const sl = W('behind', 4); if (t > sl) s.jb.children[0].scale.set(1 - 0.12 * Math.abs(Math.sin((t - sl) * 9)), 1, 1);
        s.cr.forEach((c) => { c.h.root.position.z = c.z + (c.i % 2 ? 1 : -1) * 2.2 * lt; c.h.apply(E.A.walk(t, c.ph)); c.h.setExpr('happy'); });
        tag(t, W('behind', 5) - 0.1, '?!', { x: 0.84, y: 0.36, size: 120, color: GOLD, rot: 8 }); } },
    // ================= My grandpa lost all his teeth at once =================
    { at: 'gpa', name: 'gpa', enter(E, s) { inside(E, BG, 0, 0); const ch = E.add(chair('#c0392b')); ch.position.copy(at(BG, 0.5, 0, -1.3)); s.g = E.human(GPA, BG.x + 0.5, BG.z - 1.3, 0); seat(s.g, 1.65);
        s.ld = [E.human(TOWN(5, { hair: 'bun', hairColor: '#d8d8d8', style: 'cardigan', scale: 1.0 }), BG.x - 5.5, BG.z - 1.6, 0.2), E.human(TOWN(0, { hair: 'curly', hairColor: '#d8d8d8', scale: 1.0 }), BG.x - 2.5, BG.z - 5.3, 0)]; s.ld.forEach((h) => seat(h, 1.65)); },
      update(E, lt, t, s) { s.g.apply(Object.assign(E.A.sit(), { armLx: -60, armRx: -150, armRz: -20, headX: -6 })); s.g.setExpr(lt < 0.9 ? 'happy' : 'joy'); s.ld.forEach((h, i) => { h.apply(Object.assign(E.A.sit(), { armLx: -55, armRx: -55, headX: 10 })); h.setExpr('neutral'); });
        E.camMove({ pos: [BG.x + 1.4, 4.9, BG.z + 8.2], look: [BG.x + 0.9, 3.7, BG.z + 0.4], fov: 46 }, { pos: [BG.x + 1.2, 4.5, BG.z + 6.6], look: [BG.x + 1.0, 3.5, BG.z + 0.8], fov: 44 }, lt / 1.9, easeOut);
        tag(t, S('gpa') + 0.05, 'GRANDPA', { color: '#8fb3d9' });
        sys(t, W('gpa', 4), 'TEETH LOST', [[W('gpa', 4), '32 / 32', GOLD, true]], { accent: GOLD, y: 0.27, size: 70 }); } },
    // ================= Now he can stop time (freeze) =================
    { at: 'time', name: 'time', enter(E, s) { inside(E, BG, 0, 0); const ch = E.add(chair('#c0392b')); ch.position.copy(at(BG, 0.5, 0, -1.3)); s.g = E.human(GPA, BG.x + 0.5, BG.z - 1.3, 0); seat(s.g, 1.65);
        s.ld = E.human(TOWN(5, { hair: 'bun', hairColor: '#d8d8d8', style: 'cardigan', scale: 1.0 }), BG.x - 5.5, BG.z - 1.6, 0.2); seat(s.ld, 1.65); s.cup = handR(s.ld, mesh(cyl(0.25, 0.2, 0.5, 12), mat('#ffffff')), -1.7);
        s.ball = E.add(mesh(sphere(0.3, 12, 10), mat('#ffd54a'))); s.tf = W('time', 3); },
      update(E, lt, t, s) { const tt = Math.min(t, s.tf); const fz = t >= s.tf; s.freeze = fz ? { frozen: true, still: s.tf } : {};
        s.g.apply(Object.assign(E.A.sit(), { armRx: -160, armRz: -10, armLx: -40, headX: -10 })); s.g.setExpr(fz ? 'smirk' : 'determined');
        s.ld.apply(Object.assign(E.A.sit(), { armRx: -60 - Math.sin(tt * 5) * 40, armLx: -40, headX: -12 })); s.ld.setExpr(fz ? 'shocked' : 'neutral');
        const bk = (tt - S('time')) / 1.0; s.ball.position.copy(at(BG, 5.6 - bk * 3.4, 3.6 + Math.sin(bk * Math.PI) * 2.4, -3.2 + bk * 2.4));
        E.camMove({ pos: [BG.x + 4.6, 5.6, BG.z + 8.6], look: [BG.x + 0.2, 3.4, BG.z - 0.8], fov: 50 }, { pos: [BG.x + 4.0, 5.4, BG.z + 7.6], look: [BG.x + 0.2, 3.4, BG.z - 0.8], fov: 48 }, lt / 1.2, easeOut);
        freezeFX(E, t, s.tf); sys(t, s.tf + 0.05, 'POWER', [[s.tf + 0.05, 'STOP TIME', GOLD, true]], { accent: GOLD, y: 0.2, size: 70 }); } },
    // ================= He uses it to cheat at bingo =================
    { at: 'bingo', name: 'bingo', enter(E, s) { inside(E, BG, -2, 0); s.g = E.human(GPA, BG.x - 1.2, BG.z + 4.2, -2.4); s.ld = E.human(TOWN(5, { hair: 'bun', hairColor: '#d8d8d8', style: 'cardigan', scale: 1.0 }), BG.x - 5.5, BG.z - 1.6, 0.2); seat(s.ld, 1.65);
        s.cd = E.add(new T.Mesh(new T.PlaneGeometry(0.95, 1.1), new T.MeshStandardMaterial({ map: labelTex('B I N G O', { w: 256, h: 290, bg: '#ffffff', fg: '#c0392b', font: '900 40px "TikTok Sans", sans-serif', radius: 10 }), side: T.DoubleSide }))); s.tr = W('bingo', 4) + 0.1; },
      update(E, lt, t, s) { const fz = t < s.tr; s.freeze = fz ? { frozen: true, still: W('time', 3) } : {}; freezeFX(E, t, S('bingo') - 1, s.tr);
        const k = clamp(lt / 0.8); const gx = lerp(BG.x - 1.2, BG.x - 2.6, k), gz = lerp(BG.z + 4.2, BG.z + 2.6, k); s.g.root.position.set(gx, 0, gz); s.g.root.rotation.y = fz ? -2.4 : 0.3;
        s.g.apply(fz ? Object.assign(E.A.walk(t), { armRx: -80 }) : E.A.cheer(t)); s.g.setExpr(fz ? 'smirk' : 'laugh');
        s.ld.apply(Object.assign(E.A.sit(), { armRx: -60, armLx: -40, headX: -12 })); s.ld.setExpr(fz ? 'shocked' : 'angry');
        s.g.root.updateMatrixWorld(true); const hp = s.g.armR.localToWorld(V(0, -2.0, 0.3)); s.cd.position.copy(hp); s.cd.lookAt(E.camera.position);
        E.camMove({ pos: [BG.x + 0.6, 4.6, BG.z + 10.4], look: [BG.x - 2.6, 3.6, BG.z + 1.6], fov: 48 }, { pos: [BG.x + 0.2, 4.4, BG.z + 9.4], look: [BG.x - 2.6, 3.8, BG.z + 1.8], fov: 46 }, lt / 1.6, easeOut);
        tag(t, W('bingo', 6), 'BINGO!', { color: GOLD, size: 140, rot: -6, y: 0.2 }); } },
    // ================= And our principal shoots lasers out of his eyes =================
    { at: 'princ', name: 'princ', enter(E, s) { inside(E, OF, 0, -2); s.p = E.human(PRINC, OF.x, OF.z - 3.4, 0); s.eg = eyeGlows(s.p); s.bm = [laser(), laser()]; s.tl = W('princ', 4);
        for (let i = 0; i < 10; i++) { const tt = s.tl + i * 0.14; E.breath(tt, V(OF.x - 2 + Math.sin(tt * 3) * 1.5, 0.2, OF.z + 5.0), V(0, 1, 0), { size: 0.3, life: 0.5, spread: 1.2, rise: 0.6, color: i % 2 ? '#ffb070' : '#ff5030', opacity: 0.9, glow: 1, n: 2 }); } },
      update(E, lt, t, s) { const on = t >= s.tl; s.p.apply(on ? { armLz: -20, armRz: 20, headX: 4 } : E.A.talk(t)); s.p.setExpr(on ? 'angry' : 'neutral');
        s.eg.forEach((g) => { g.visible = on; g.scale.setScalar(1.0 + Math.sin(t * 20) * 0.15); });
        E.camMove({ pos: [OF.x + 3.8, 5.2, OF.z + 7.0], look: [OF.x, 4.6, OF.z - 3.2], fov: 46 }, { pos: [OF.x + 2.6, 5.4, OF.z + 5.2], look: [OF.x, 5.0, OF.z - 3.2], fov: 44 }, lt / 2.3, easeOut);
        const ey = eyes(s.p); s.bm.forEach((b, i) => { b.visible = on; if (on) aim(b, ey[i], V(OF.x - 2 + i * 0.4 + Math.sin(t * 3) * 1.5, 0.1, OF.z + 5.0)); });
        if (on) { E.overlay.tint = '#ff2020'; E.overlay.tintA = 0.06; }
        tag(t, S('princ') + 0.2, 'PRINCIPAL', { color: '#ffb0b0', y: 0.15 });
        sys(t, s.tl + 0.1, 'POWER', [[s.tl + 0.1, 'EYE LASERS', RED, true]], { accent: RED, y: 0.24, size: 70 }); } },
    // ================= He uses them to grade tests =================
    { at: 'grade', name: 'grade', enter(E, s) { inside(E, OF, 0, -1); s.p = E.human(PRINC, OF.x, OF.z - 3.4, 0); s.eg = eyeGlows(s.p); s.bm = [laser(), laser()];
        s.pp = [-0.3, 0.9, 2.05].map((x, i) => { const p = E.add(paper('', 1.0)); p.rotation.x = -Math.PI / 2; p.position.set(OF.x + x, 2.74, OF.z - 1.0); p.userData.g = ['F', 'D-', 'F'][i]; return p; });
        s.ts = s.pp.map((p, i) => S('grade') + 0.15 + i * 0.4); s.ts.forEach((t0, i) => smoke(E, t0 + 0.1, V(OF.x + [-0.3, 0.9, 2.05][i], 2.9, OF.z - 1.0), 3)); },
      update(E, lt, t, s) { s.p.apply({ armLz: -10, armRz: 10, headX: 22 }); s.p.setExpr('angry'); s.eg.forEach((g) => { g.scale.setScalar(1 + Math.sin(t * 20) * 0.15); });
        let tgt = -1; s.ts.forEach((t0, i) => { if (t >= t0 && t < t0 + 0.32) tgt = i; if (t >= t0 + 0.2 && !s.pp[i].userData.done) { s.pp[i].material.map = testTex(s.pp[i].userData.g); s.pp[i].material.needsUpdate = true; s.pp[i].userData.done = true; }
          if (t < t0 + 0.2 && s.pp[i].userData.done) { s.pp[i].material.map = testTex(''); s.pp[i].material.needsUpdate = true; s.pp[i].userData.done = false; } });
        const ey = eyes(s.p); s.bm.forEach((b, i) => { b.visible = tgt >= 0; if (tgt >= 0) aim(b, ey[i], s.pp[tgt].position.clone().add(V(0.15 * (i ? 1 : -1), 0, 0))); });
        E.camMove({ pos: [OF.x + 2.2, 6.6, OF.z + 3.2], look: [OF.x, 2.9, OF.z - 1.4], fov: 46 }, { pos: [OF.x + 1.8, 6.4, OF.z + 2.6], look: [OF.x, 2.9, OF.z - 1.4], fov: 44 }, lt / 1.5, easeOut);
        E.overlay.tint = '#ff2020'; E.overlay.tintA = tgt >= 0 ? 0.07 : 0.03; } },
    // ================= Mine came back on fire =================
    { at: 'fire1', name: 'fire1', enter(E, s) { day(E, HX, HZ); s.h = E.human(HUSS, HX, HZ, Math.PI / 2 - 0.35); mailOff(-8, 2.8); s.pp = E.add(paper('F', 1.2)); s.fl = flames(s.pp, 8, 1.6);
        s.h.apply({ armRx: -80, armRz: 34 }); s.h.root.updateMatrixWorld(true); const hp = s.h.armR.localToWorld(V(0, -1.95, 0.25)); smoke(E, S('fire1') + 0.3, V(hp.x, hp.y + 2.4, hp.z), 4, { size: 0.45, opacity: 0.35 }); },
      update(E, lt, t, s) { s.h.apply({ armRx: -80, armRz: 34, armLx: -20, armLz: -30, lean: -10, headY: 26 }); s.h.setExpr(lt < 0.3 ? 'neutral' : 'shocked'); s.fl(t);
        E.camMove({ pos: [HX + 10.8, 5.0, HZ - 0.5], look: [HX + 1.0, 4.2, HZ - 0.8], fov: 50 }, { pos: [HX + 9.8, 4.9, HZ - 0.6], look: [HX + 1.0, 4.2, HZ - 0.8], fov: 48 }, lt / 1.5, easeOut);
        s.h.root.updateMatrixWorld(true); const hp = s.h.armR.localToWorld(V(0, -1.95, 0.25)); s.pp.position.copy(hp).add(V(0, 0.6, 0)); s.pp.lookAt(E.camera.position);
        if (lt > 0.25) { E.overlay.heat = 0.25; } } },
    // ================= My name is Huss =================
    { at: 'name', name: 'name', enter(E, s) { day(E, HX, HZ); s.h = E.human(HUSS, HX, HZ, Math.PI / 2); s.pp = handR(s.h, paper('F', 1.2), -2.2); s.pp.rotation.set(-0.3, Math.PI, 0); s.pp.material = s.pp.material.clone(); s.pp.material.color.set('#3a3a3a');
        smoke(E, S('name'), V(HX + 1.2, 2.6, HZ + 1.0), 6, { color: '#8a8a8a' }); },
      update(E, lt, t, s) { s.h.apply({ armRx: -40, armLz: 150 + Math.sin(t * 10) * 12, armLx: -10, headZ: 6 }); E.talk(s.h, 'name', t, 'squint');
        E.camMove({ pos: [HX + 9.5, 4.8, HZ + 1.4], look: [HX, 4.0, HZ + 0.2], fov: 46 }, { pos: [HX + 8.4, 4.7, HZ + 1.2], look: [HX, 4.0, HZ + 0.2], fov: 44 }, lt / 1.0, easeOut);
        tag(t, W('name', 3), 'HUSS', { color: '#ff8a1f', size: 150, y: 0.16 }); } },
    // ================= I lost my first tooth on a frozen burrito =================
    { at: 'burrito', name: 'burrito', enter(E, s) { inside(E, BD, 0, 0); s.h = E.human(HUSS, BD.x + 0.4, BD.z + 0.2, 0.25); s.b = handR(s.h, burrito(), -1.9); s.b.rotation.set(0, 0.3, 0); s.tt = E.add(tooth(0.55));
        s.tb = S('burrito') + 0.22; for (let i = 0; i < 6; i++) E.breath(s.tb + i * 0.02, V(BD.x + 0.6, 4.2, BD.z + 0.9), V(Math.cos(i), 0.5, Math.sin(i) * 0.4 + 0.5), { size: 0.28, life: 0.5, spread: 1.4, rise: 0.2, color: '#e8fbff', opacity: 0.9, glow: 0.6, n: 2 }); },
      update(E, lt, t, s) { const bite = clamp((t - s.tb + 0.18) / 0.18), dn = easeOut(clamp((t - s.tb - 0.1) / 0.3)); s.h.apply({ armRx: lerp(lerp(-60, -118, bite), -40, dn), armRz: lerp(-28, 12, dn), armLx: -40, headX: t > s.tb ? 6 : -4, lean: t > s.tb ? -8 : 0 });
        s.h.setExpr(t < s.tb ? 'determined' : t < s.tb + 0.5 ? 'strain' : 'shocked');
        const k = clamp((t - s.tb) / 1.3); s.tt.visible = t >= s.tb; const p0 = V(BD.x + 0.6, 4.1, BD.z + 0.9);
        s.tt.position.set(p0.x + k * 2.8, p0.y + Math.sin(k * Math.PI) * 1.8 - k * 3.6, p0.z + k * 1.8); s.tt.rotation.set(t * 9, t * 6, 0);
        E.camMove({ pos: [BD.x + 5.0, 4.6, BD.z + 4.8], look: [BD.x + 0.4, 4.0, BD.z + 0.4], fov: 46 }, { pos: [BD.x + 4.4, 4.5, BD.z + 4.2], look: [BD.x + 0.6, 3.8, BD.z + 0.6], fov: 46 }, lt / 2.1, easeOut);
        E.overlay.zoomPunch = t > s.tb ? 0.07 * (1 - clamp((t - s.tb) / 0.25)) : 0; E.overlay.frost = 0.35;
        tag(t, s.tb, 'CRUNCH!', { color: '#e8fbff', rot: -8, y: 0.2, size: 128 }); } },
    // ================= I put it under my pillow, and in the morning... =================
    { at: 'pillow', name: 'pillow', enter(E, s) { inside(E, BD, -3, -3, 'blossom-night'); C.pillowTooth.visible = true; s.h = E.human(HUSS, BD.x - 4.0, BD.z + 0.1, 0); s.h.root.rotation.order = 'YXZ'; s.h.root.rotation.set(-Math.PI / 2, 0, 0); s.h.root.position.y = 1.45;
        s.bl = E.add(mesh(rbox(3.2, 0.5, 3.4, 0.2), mat('#2fae62'))); s.bl.position.copy(at(BD, -4.0, 1.85, -1.6));
        s.f = fairy(1.0); s.path = (u) => at(BD, lerp(1.6, -2.5, u), 4.6 - Math.sin(u * Math.PI) * 0.5 - u * 1.3, lerp(-4.8, -4.4, u)); s.tm = W('pillow', 6); trail(E, S('pillow'), s.tm, s.path, 0.05);
        sparkle(E, s.tm - 0.2, at(BD, -4, 1.6, -4.4), 12, '#fff3a0', 0.4); },
      update(E, lt, t, s) { const morn = t >= s.tm; s.h.apply({ armLz: -10, armRz: 10 }); s.h.setExpr(morn ? 'wow' : 'sleep');
        if (morn) { E.setEnv('blossom-in'); C.mode('in'); C.petals.visible = false; } else { E.setEnv('blossom-night'); C.mode('night'); C.petals.visible = false; }
        C.pillowTooth.visible = !morn; s.f.root.visible = !morn; const u = clamp(lt / (s.tm - S('pillow'))); fpos(s.f, s.path(easeInOut(u)));
        E.camMove({ pos: [BD.x - 2.9, 7.6, BD.z - 0.2], look: [BD.x - 3.9, 1.5, BD.z - 4.0], fov: 50 }, { pos: [BD.x - 3.2, 6.8, BD.z - 1.2], look: [BD.x - 3.9, 1.5, BD.z - 4.2], fov: 48 }, lt / 2.1, easeOut); fairyTick(s.f, t);
        if (!morn && lt < 0.8) lbl('Z z z', 0.3, 0.42, { size: 70, color: '#cfe8ff', alpha: 0.9, rot: -10 }); } },
    // ================= I could teleport! / Three feet. / To the left. / Only to the left. =================
    { at: 'tele', name: 'tele', enter(E, s) { inside(E, BD, 0, 0); s.h = E.human(HUSS, BD.x + 0.6, BD.z + 0.2, 0); sparkle(E, S('tele') + 0.05, at(BD, 0.6, 3.4, 0.4), 12, '#9ff3ff', 0.4); },
      update(E, lt, t, s) { const t3 = S('three'), tl = S('left'), to = S('only');
        if (t < t3) { s.h.apply(E.A.cheer(t)); s.h.setExpr('joy'); } else if (t < tl) { s.h.apply({ armLx: -150, armRx: -150, armLz: -20, armRz: 20 }); s.h.setExpr('shocked'); }
        else if (t < to) { s.h.apply({ armLz: -10, armRz: 10, headZ: 6 }); s.h.setExpr('unimpressed'); } else { s.h.apply({ armLz: -4, armRz: 4, headX: 14, lean: 4 }); s.h.setExpr('sad'); }
        const cams = [[[BD.x + 0.6, 4.6, BD.z + 9.4], [BD.x + 0.6, 3.6, BD.z]], [[BD.x + 0.6, 4.4, BD.z + 6.6], [BD.x + 0.6, 4.0, BD.z]], [[BD.x + 0.6, 4.4, BD.z + 5.2], [BD.x + 0.6, 4.2, BD.z]], [[BD.x + 0.6, 4.4, BD.z + 4.1], [BD.x + 0.6, 4.3, BD.z]]];
        const ci = t < t3 ? 0 : t < tl ? 1 : t < to ? 2 : 3, c0 = [S('tele'), t3, tl, to][ci]; const c = cams[ci]; E.cam([c[0][0], c[0][1], c[0][2] - (t - c0) * 0.25], c[1], { fov: 46 });
        if (t >= t3) E.overlay.zoomPunch = 0.05 * (1 - clamp((t - c0) / 0.2));
        sys(t, S('tele') + 0.1, 'NEW POWER UNLOCKED', [[S('tele') + 0.1, 'TELEPORT', CY, true], [t3 + 0.05, 'RANGE: 3 FT', GOLD], [W('left', 2), 'DIRECTION: LEFT', GOLD], [W('only', 1), 'LEFT. ONLY.', RED]], { size: 64, y: 0.2 }); } },
    // ================= The most useless superpower in history =================
    { at: 'useless', name: 'useless', enter(E, s) { day(E, HX, HZ - 3); s.h = E.human(HUSS, HX, HZ + 1.6, Math.PI / 2);
        s.ts = [S('useless') + 0.15, S('useless') + 0.75, S('useless') + 1.35]; s.bs = s.ts.map((t0, i) => tp(E, t0, V(HX, 0, HZ + 1.6 - i * 3.2), V(HX, 0, HZ + 1.6 - (i + 1) * 3.2), { n: 5 })); },
      update(E, lt, t, s) { let n = 0; s.ts.forEach((t0) => { if (t >= t0) n++; }); s.h.root.position.set(HX, 0, HZ + 1.6 - n * 3.2); s.bs.forEach((b) => b(t)); arrive(s.h, t, s.ts[Math.max(0, n - 1)], 1);
        s.h.apply(n >= 3 ? E.A.shrug(t) : { armLz: -10, armRz: 10 }); s.h.setExpr(n >= 3 ? 'unimpressed' : 'determined');
        E.camMove({ pos: [HX + 15.5, 5.4, HZ - 1.4], look: [HX, 3.6, HZ - 1.5], fov: 52 }, { pos: [HX + 14.5, 5.2, HZ - 4.6], look: [HX, 3.6, HZ - 5.0], fov: 52 }, lt / 2, easeOut);
        sys(t, W('useless', 3), 'POWER RANK', [[W('useless', 3), 'LAST PLACE', RED, true]], { accent: RED, y: 0.2, size: 74 }); } },
    // ================= On my first try, I teleported into a wall =================
    { at: 'wall', name: 'wall', enter(E, s) { inside(E, BD, 2, 0); s.h = E.human(HUSS, BD.x + 2.7, BD.z + 0.4, 0); s.tt = W('wall', 5); s.b = tp(E, s.tt, at(BD, 2.7, 0, 0.4), at(BD, 5.9, 0, 0.4)); },
      update(E, lt, t, s) { const in_ = t >= s.tt; s.h.root.position.copy(at(BD, in_ ? 5.9 : 2.7, 0, 0.4)); s.b(t);
        s.h.apply(in_ ? { armRz: 70, armRx: -20, headZ: -10 } : { armLx: -90, armRx: -90, armLz: -10, armRz: 10 }); s.h.setExpr(in_ ? (t > s.tt + 0.5 ? 'cry' : 'shocked') : 'determined');
        E.camMove({ pos: [BD.x + 0.6, 4.8, BD.z + 10.5], look: [BD.x + 3.4, 3.4, BD.z], fov: 48 }, { pos: [BD.x + 1.8, 4.7, BD.z + 9.0], look: [BD.x + 4.4, 3.5, BD.z], fov: 46 }, lt / 2.4, easeOut);
        if (in_) E.overlay.zoomPunch = 0.06 * (1 - clamp((t - s.tt) / 0.25));
        stamp(t, s.tt + 0.35, 'STUCK', { y: 0.3, rot: 10 }); } },
    // ================= At lunch, I teleported off my chair... onto Toby =================
    { at: 'lunch', name: 'lunch', enter(E, s) { inside(E, CF, 0, -2); s.h = E.human(HUSS, CF.x - 1.6, CF.z - 2.6, 0); seat(s.h, 1.65);
        s.ks = [E.human(TOWN(2), CF.x - 4.8, CF.z - 2.6, 0), E.human(TOWN(6), CF.x + 4.8, CF.z - 2.6, 0)]; s.ks.forEach((h) => seat(h, 1.65));
        s.jb = E.add(juiceBox()); s.tt = W('lunch', 3) + 0.1; s.b = tp(E, s.tt, at(CF, -1.6, 0.8, -2.6), at(CF, 1.6, 1.8, -2.6), { s: 0.8 }); },
      update(E, lt, t, s) { const on = t >= s.tt; s.h.root.position.x = CF.x + (on ? 1.6 : -1.6); seat(s.h, on ? 2.75 : 1.65); s.b(t); s.h.root.rotation.z = on ? Math.sin((t - s.tt) * 9) * 0.04 * Math.max(0, 1 - (t - s.tt)) : 0;
        s.h.apply(Object.assign(E.A.sit(), on ? { armLz: -40, armRz: 40, armLx: -20, armRx: -20 } : { armLx: -60, armRx: -60 })); s.h.setExpr(on ? 'shocked' : 'determined');
        s.ks.forEach((h, i) => { h.apply(Object.assign(E.A.sit(), { armLx: -60, armRx: -60, headY: on ? (i ? -30 : 30) : 0 })); h.setExpr(on ? 'shocked' : 'happy'); });
        s.jb.position.copy(at(CF, 2.3, 2.9 + (on ? Math.abs(Math.sin((t - s.tt) * 10)) * 0.2 : 0), -1.6)); s.jb.rotation.z = on ? Math.sin(t * 20) * 0.3 : 0;
        E.camMove({ pos: [CF.x + 0.2, 5.4, CF.z + 12.5], look: [CF.x + 0.2, 3.2, CF.z - 2.4], fov: 48 }, { pos: [CF.x + 0.6, 5.2, CF.z + 11.0], look: [CF.x + 0.6, 3.3, CF.z - 2.4], fov: 46 }, lt / 2.7, easeOut);
        tag(t, W('lunch', 7), 'OOF!', { x: 0.74, y: 0.3, color: '#4fd1c5', rot: 10, size: 110 }); } },
    // ================= Sorry, Toby =================
    { at: 'sorry', name: 'sorry', enter(E, s) { inside(E, CF, 1, -2); s.h = E.human(HUSS, CF.x + 1.6, CF.z - 2.6, 0); seat(s.h, 2.75); s.jb = E.add(juiceBox()); },
      update(E, lt, t, s) { s.h.apply(Object.assign(E.A.sit(), { armRx: -150 + Math.sin(t * 9) * 12, armRz: 30, armLx: -30, headX: 14 })); s.h.setExpr('squint'); s.h.root.position.y = 2.75 - sitY + Math.sin(t * 3) * 0.06;
        s.jb.position.copy(at(CF, 2.3, 2.9, -1.6)); s.jb.rotation.z = Math.sin(t * 6) * 0.15;
        E.camMove({ pos: [CF.x + 4.2, 6.2, CF.z + 7.6], look: [CF.x + 1.8, 4.9, CF.z - 2.4], fov: 46 }, { pos: [CF.x + 3.8, 6.1, CF.z + 6.8], look: [CF.x + 1.8, 4.9, CF.z - 2.4], fov: 45 }, lt / 1.1, easeOut); } },
    // ================= I tried to teleport to Paris =================
    { at: 'paris', name: 'paris', enter(E, s) { day(E, -10, -8); s.h = E.human(HUSS, -10.5, -6.9, Math.PI / 2); s.d = mkDog(false); s.h.body.add(s.d); s.d.position.set(0, 0.3, 1.25); s.d.rotation.y = Math.PI / 2; s.d.scale.setScalar(0.62);
        s.ne = E.human(NEIGH, -12.2, -15.6, 0.2); s.lo = E.add(lounger()); s.lo.position.set(-12.2, 0, -16.2); seat(s.ne, 1.1); },
      update(E, lt, t, s) { s.h.apply({ armLx: -70, armRx: -70, armLz: 12, armRz: -12, headX: 6 }); s.h.setExpr('strain'); s.h.root.position.x = -10.5 + Math.sin(t * 40) * 0.02;
        s.ne.apply(Object.assign(E.A.sit(), { lean: -30, armLz: -150, armRz: 150, headX: -10 })); s.ne.setExpr('happy');
        E.camMove({ pos: [-2.4, 5.6, -2.2], look: [-10.4, 4.2, -7.4], fov: 50 }, { pos: [-3.0, 5.5, -2.8], look: [-10.4, 4.2, -7.6], fov: 48 }, lt / 1.6, easeOut);
        const k = clamp((t - S('paris') - 0.2) / 1.3), n = Math.floor(k * 8); sys(t, S('paris') + 0.1, 'TELEPORTING TO...', [[S('paris') + 0.1, 'PARIS', '#ffffff', true], [S('paris') + 0.2, '■'.repeat(n) + '□'.repeat(8 - n), CY]], { size: 64, y: 0.19 }); } },
    // ================= I landed in my neighbor's pool =================
    { at: 'pool', name: 'pool', enter(E, s) { day(E, -10, -11); s.tt = S('pool') + 0.08; s.h = E.human(HUSS, -10.5, -6.9, Math.PI / 2); s.d = mkDog(false); s.d.scale.setScalar(0.62);
        s.b = tp(E, s.tt, V(-10.5, 0, -6.9), V(-10.5, 0, -10.1)); splash(E, s.tt + 0.08, V(-10.5, BL.POOLY, -10.3), 1.2);
        s.ne = E.human(NEIGH, -12.2, -15.6, 0.2); s.lo = E.add(lounger()); s.lo.position.set(-12.2, 0, -16.2); seat(s.ne, 1.1); },
      update(E, lt, t, s) { const in_ = t >= s.tt; s.b(t);
        if (!in_) { s.h.root.position.set(-10.5, 0, -6.9); s.h.apply({ armLx: -70, armRx: -70 }); s.d.position.set(-9.3, 1.2, -6.9); s.d.rotation.y = Math.PI; }
        else { const sink = easeOut(clamp((t - s.tt) / 0.35)); s.h.root.position.set(-10.5, lerp(-1.6, -3.25, sink) + Math.sin(t * 3) * 0.05, -10.1); s.h.apply({ armLx: -150, armRx: -150, armLz: -30, armRz: 30 });
          s.d.position.set(-9.0, lerp(0, -0.2, sink) + Math.sin(t * 3 + 1) * 0.05, -10.6); s.d.rotation.y = -0.6; }
        s.h.setExpr(in_ ? 'shocked' : 'strain'); s.ne.apply(Object.assign(E.A.sit(), in_ ? { lean: -10, armLz: -40, armRz: 40, armLx: -60, armRx: -60 } : { lean: -30, armLz: -150, armRz: 150 })); s.ne.setExpr(in_ ? 'shocked' : 'happy');
        E.camMove({ pos: [-3.8, 4.8, -4.4], look: [-10.4, 0.3, -10.6], fov: 48 }, { pos: [-4.2, 4.6, -5.0], look: [-10.4, 0.3, -10.6], fov: 46 }, lt / 1.5, easeOut);
        if (in_) E.overlay.zoomPunch = 0.05 * (1 - clamp((t - s.tt) / 0.25));
        stamp(t, s.tt + 0.25, 'ERROR: 3 FT LEFT', { size: 74, y: 0.22, rot: -6 }); } },
    // ================= I was holding my dog =================
    { at: 'dog', name: 'dog', enter(E, s) { day(E, -10, -11); s.h = E.human(HUSS, -10.5, -10.1, Math.PI / 2 + 0.5); s.h.root.position.y = -3.25; s.d = mkDog(false); s.d.scale.setScalar(0.62);
        for (let i = 0; i < 8; i++) E.breath(S('dog') + i * 0.13, V(-9.6, 2.6, -10.1), V(0, -1, 0), { size: 0.18, life: 0.5, spread: 1.6, rise: -1.2, color: '#8fe3ff', opacity: 0.9, n: 2 }); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 0.5)); s.h.apply({ armLx: -170, armRx: -170, armLz: -8, armRz: 8 }); s.h.setExpr('squint'); s.h.root.position.y = -3.25 + Math.sin(t * 3) * 0.05;
        s.h.root.updateMatrixWorld(true); const hp = s.h.armR.localToWorld(V(0, -1.6, 0)).add(s.h.armL.localToWorld(V(0, -1.6, 0))).multiplyScalar(0.5);
        s.d.position.copy(hp).add(V(0, lerp(-1.2, -0.2, k), 0)); s.d.rotation.set(0, -Math.PI / 2 + 0.3, 0.1);
        E.camMove({ pos: [-4.6, 2.7, -7.6], look: [-10.0, 1.3, -10.2], fov: 50 }, { pos: [-5.0, 2.6, -8.0], look: [-10.0, 1.35, -10.2], fov: 48 }, lt / 1.2, easeOut);
        sys(t, W('dog', 3) + 0.1, 'DOG', [[W('dog', 3) + 0.1, 'WET: 100%', CY, true]], { y: 0.13, size: 62 }); } },
    // ================= He hates me now =================
    { at: 'hates', name: 'hates', enter(E, s) { day(E, -9, -9); s.d = mkDog(true); s.d.position.set(-8.0, 0, -6.6); s.d.rotation.y = 0.64; s.h = E.human(HUSS, -10.5, -10.1, Math.PI / 2 - 0.4); s.h.root.position.y = -3.25;
        s.tw = E.add(mesh(rbox(1.3, 0.9, 1.9, 0.3), mat('#ff9cc8'))); s.tw.position.set(-8.0, 1.3, -6.75); s.tw.rotation.y = 0.64; },
      update(E, lt, t, s) { s.d.userData.head.rotation.set(0.15, 0, Math.sin(t * 30) * 0.03); s.d.userData.tail.rotation.x = -0.2; s.h.apply({ armLx: -150, armRz: 20 }); s.h.setExpr('squint'); s.h.root.position.y = -3.25 + Math.sin(t * 3) * 0.05;
        E.camMove({ pos: [-3.2, 2.8, -0.4], look: [-8.2, 1.6, -7.0], fov: 46 }, { pos: [-3.8, 2.7, -1.2], look: [-8.2, 1.6, -7.0], fov: 44 }, lt / 1.1, easeOut);
        sys(t, S('hates') + 0.2, "DOG'S TRUST", [[S('hates') + 0.2, '0%', RED, true]], { accent: RED, y: 0.2, size: 80 }); } },
    // ================= Yo, Lefty! Teleport into the garbage! =================
    { at: 'bully', name: 'bully', enter(E, s) { day(E, 6, 18); s.h = E.human(HUSS, 6.8, 20.1, Math.PI + 0.55); s.b = E.human(BULLY, 6.4, 16.4, -0.55);
        s.fr = [E.human(TOWN(3, { style: 'hoodie' }), 8.4, 15.2, -0.4), E.human(TOWN(7), 5.0, 14.6, -0.3)]; lampOff(5.9, 16); },
      update(E, lt, t, s) { s.b.apply(E.A.laughPoint(t)); E.talk(s.b, 'bully', t, 'smirk'); s.fr.forEach((h, i) => { h.apply(E.A.laughPoint(t, i)); h.setExpr('laugh'); });
        s.h.apply({ armLz: -6, armRz: 6, headX: 6 }); s.h.setExpr('sad');
        E.camMove({ pos: [-8.4, 5.6, 17.9], look: [6.6, 3.7, 18.0], fov: 46 }, { pos: [-7.4, 5.5, 18.0], look: [6.6, 3.7, 18.1], fov: 46 }, lt / 1.7, easeOut);
        tag(t, W('bully', 1), 'LEFTY', { color: GOLD, rot: -8, y: 0.17, size: 130 }); } },
    // ================= I flinched =================
    { at: 'flinch', name: 'flinch', enter(E, s) { day(E, 6, 20); lampOff(5.9, 16); s.h = E.human(HUSS, 6.8, 20.1, Math.PI); s.tt = W('flinch', 1) + 0.12; s.b = tp(E, s.tt, V(6.8, 0, 20.1), V(3.6, -2.2, 20.1)); },
      update(E, lt, t, s) { const on = t >= s.tt; s.b(t); s.h.root.visible = !on; s.h.apply({ armLx: -140, armRx: -140, armLz: 30, armRz: -30, headX: 14, lean: 8 }); s.h.setExpr('scared');
        E.cam([7.4, 4.6, 14.6], [6.8, 4.0, 20.1], { fov: 42, shake: on ? 0 : 0.03 }); } },
    // ================= And three feet to my left... was the garbage =================
    { at: 'garbage', name: 'garbage', enter(E, s) { day(E, 5, 20); lampOff(5.9, 16); s.h = E.human(HUSS, 3.6, 20.1, Math.PI); s.h.root.position.y = -2.25; const bn = C.bins[1]; bn.userData.lid.position.set(0, 3.6, 0.1); bn.userData.lid.rotation.set(0.2, 0, -0.25);
        s.pe = E.add(new T.Group()); const pe = mesh(new T.TorusGeometry(0.4, 0.13, 6, 12, Math.PI), mat('#ffe14a')); pe.rotation.z = 0.4; s.pe.add(pe); s.pe.position.set(3.0, 2.15, 19.7);
        for (let i = 0; i < 3; i++) { const f = mesh(sphere(0.07, 6, 4), basic('#111111')); f.userData.i = i; s.pe.add(f); } },
      update(E, lt, t, s) { s.h.apply({ armLx: -165, armRx: -165, armLz: -6, armRz: 6 }); s.h.setExpr(lt < 1.2 ? 'shocked' : 'unimpressed');
        s.pe.children.slice(1).forEach((f) => { const i = f.userData.i, a = t * (4 + i) + i * 2; f.position.set(0.4 + Math.cos(a) * 1.0, 2.5 + Math.sin(a * 1.3) * 0.4, 0.6 + Math.sin(a) * 1.0); });
        const k = easeInOut(clamp((t - W('garbage', 5)) / 0.7)); E.cam([lerp(9.0, 7.2, k), 4.4, 14.4], [lerp(6.8, 4.4, k), 3.1, 20.1], { fov: 48 });
        ft3(t, W('garbage', 1), V(6.8, 2.6, 20.1), V(4.4, 2.6, 20.1), { bend: -0.3, dy: 0.06 }); } },
    // ================= Now everyone calls me Lefty =================
    { at: 'lefty', name: 'lefty', enter(E, s) { day(E, 0, 30); s.h = E.human(HUSS, 0, 30, 0); s.ks = [[-3.6, 27.2], [3.4, 26.8], [-1.4, 25.4], [1.8, 25.0], [-4.8, 29.4], [4.6, 29.6]].map(([x, z], i) => P(i === 0 ? BULLY : TOWN(i + 1), x, z, 0, 30)); },
      update(E, lt, t, s) { s.h.apply({ armLz: -6, armRz: 6, headX: 10 }); s.h.setExpr('unimpressed'); s.ks.forEach((h, i) => { h.apply(E.A.laughPoint(t, i * 0.3)); h.setExpr('laugh'); });
        E.camMove({ pos: [0, 5.4, 41.0], look: [0, 3.6, 31.6], fov: 50 }, { pos: [0, 5.2, 39.6], look: [0, 3.8, 31.0], fov: 48 }, lt / 1.5, easeOut);
        if (t >= S('lefty') + 0.1) { lbl('HUSS', 0.5, 0.15, { size: 120, color: '#ff8a1f' }); const k = clamp((t - W('lefty', 2)) / 0.2); if (k > 0) E.overlay.arrows.push({ x1: 0.3, y1: 0.155, x2: 0.7, y2: 0.145, k: 0.89 * k, bend: 0, color: RED }); }
        tag(t, W('lefty', 4), 'LEFTY', { color: GOLD, rot: -8, y: 0.25, size: 120 }); } },
    // ================= Even my mom =================
    { at: 'mom', name: 'mom', enter(E, s) { day(E, -11, 0.6); s.m = E.human(MOM, -12.5, 0.6, Math.PI / 2); s.h = E.human(HUSS, -9.6, 0.6, -Math.PI / 2); s.bag = handR(s.m, lunchBag(), -2.1); s.bag.rotation.set(0, -Math.PI / 2, 0); },
      update(E, lt, t, s) { s.m.apply({ armRx: -80, armRz: 0, headZ: 6 }); E.talk(s.m, 'mom', t, 'happy'); s.h.apply({ armLz: -6, armRz: 6 }); s.h.setExpr('unimpressed');
        E.camMove({ pos: [-4.4, 4.6, 6.8], look: [-11.0, 3.8, 0.6], fov: 48 }, { pos: [-5.0, 4.5, 6.2], look: [-11.0, 3.8, 0.6], fov: 46 }, lt / 1.2, easeOut); } },
    // ================= But one day, the sky turned red =================
    { at: 'oneday', name: 'oneday', enter(E, s) { day(E, 0, 4); s.cr = crowd(E, STREET); s.tr = W('oneday', 5); },
      update(E, lt, t, s) { const r = t >= s.tr; if (r) { E.setEnv('blossom-red'); C.mode('red'); } else { E.setEnv('blossom'); C.mode('day'); }
        s.cr.forEach((k) => { k.h.apply(r ? { headX: -32, armLz: -10, armRz: 10 } : E.A.idle(t, k.ph)); k.h.setExpr(r ? 'scared' : 'happy'); });
        E.camMove({ pos: [9.5, 3.4, 30], look: [0, 6.4, 6], fov: 54 }, { pos: [8.5, 3.0, 28], look: [0, 9.4, 4], fov: 54 }, lt / 1.6, easeInOut, { shake: r ? 0.04 : 0 });
        if (r) { E.overlay.flash = 0.22 * (1 - clamp((t - s.tr) / 0.5)); E.overlay.flashColor = '#ff3020'; } } },
    // ================= A giant meteor was heading straight for our town =================
    { at: 'meteor', name: 'meteor', enter(E, s) { red(E, 0, 0); s.m = E.add(meteor(R)); s.cr = crowd(E, [[-6.6, 3, 'idle'], [6.8, -2, 'idle'], [-2.4, -6, 'idle']], 2); },
      update(E, lt, t, s) { const cp = V(4, 2.4, 14); s.m.position.set(-120 + lt * 14, 92 - lt * 9, -60 + lt * 4); s.m.scale.setScalar(5.2 + lt * 0.4); meteorTick(s.m, t, MDIR, 1);
        s.cr.forEach((k) => { k.h.root.rotation.y = -Math.PI * 0.8; k.h.apply({ headX: -40, armLz: -20, armRz: 20 }); k.h.setExpr('scared'); });
        E.cam([cp.x, cp.y, cp.z], [-60 + lt * 6, 52, -30], { fov: 50, shake: 0.03 });
        sys(t, W('meteor', 2), 'WARNING', [[W('meteor', 2), 'METEOR INCOMING', RED, true], [W('meteor', 7), 'TARGET: OUR TOWN', '#ffffff']], { accent: RED, y: 0.2, size: 64 }); } },
    // ================= We had five minutes =================
    { at: 'mins', name: 'mins', enter(E, s) { red(E, HX, HZ); s.h = E.human(HUSS, -8.0, 6, 0.6); },
      update(E, lt, t, s) { s.h.apply({ headX: -24, armLz: -8, armRz: 8 }); s.h.setExpr('scared');
        E.camMove({ pos: [-4.2, 4.4, 9.4], look: [-8.0, 4.4, 6.0], fov: 40 }, { pos: [-4.6, 4.4, 8.8], look: [-8.0, 4.5, 6.0], fov: 38 }, lt / 1.1, easeOut, { shake: 0.02 });
        const left = Math.max(0, 300 - Math.floor((t - W('mins', 2)) * 1)); if (t >= W('mins', 2)) lbl(Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), 0.5, 0.2, { size: 170, color: RED, font: 'mono', scale: pop(t, W('mins', 2)), stroke: 12 }); } },
    // ================= Everyone panicked =================
    { at: 'panic', name: 'panic', enter(E, s) { red(E, 0, 4); s.cr = crowd(E, STREET); },
      update(E, lt, t, s) { s.cr.forEach((k) => { const a = t * (1.2 + (k.i % 3) * 0.3) + k.i; k.h.root.position.set(k.x + Math.sin(a) * 2.2, 0, k.z + Math.cos(a) * 2.2); k.h.root.rotation.y = a + Math.PI / 2; k.h.apply(E.A.panic(t, k.ph)); k.h.setExpr('scared'); });
        E.camMove({ pos: [3.0, 7.4, 28], look: [0, 2.6, 8], fov: 52 }, { pos: [2.6, 7.0, 25], look: [0, 2.6, 8], fov: 52 }, lt / 1.2, easeOut, { shake: 0.04 }); } },
    // ================= Lily flew up to stop it =================
    { at: 'lily2', name: 'lily2', enter(E, s) { red(E, 0, 8); s.l = fly(E.human(LILY, 0, 8, 0)); s.cape = capeOn(s.l, '#ff3b8b'); s.m = E.add(meteor(R)); s.cr = crowd(E, [[-6.6, 4, 'idle'], [6.8, 10, 'idle']], 4); },
      update(E, lt, t, s) { const y = 2 + easeIn(clamp(lt / 1.2)) * 22; s.l.root.position.set(0, y, 8); s.l.root.rotation.set(-0.15, -Math.PI / 2, 0); s.l.apply({ armRx: -175, armLx: -175, armLz: -6, armRz: 6, legLx: 8, legRx: -4 }); s.l.setExpr('determined'); s.cape.rotation.x = 0.4 + Math.sin(t * 16) * 0.12;
        s.m.position.set(-60, 120, -20); s.m.scale.setScalar(6); meteorTick(s.m, t, MDIR, 1);
        s.cr.forEach((k) => { k.h.root.rotation.y = faceTo(k.x, k.z, 0, 8); k.h.apply(E.A.cheer(t, k.ph)); k.h.setExpr('wow'); });
        E.cam([6.4, 1.6, 15.5], [0, y + 3, 6], { fov: 54 }); } },
    // ================= Lily bounced right off =================
    { at: 'bounce', name: 'bounce', enter(E, s) { red(E, 0, 0); s.l = fly(E.human(LILY, 0, 0, 0)); s.cape = capeOn(s.l, '#ff3b8b'); s.m = E.add(meteor(R)); s.th = S('bounce') + 0.32; },
      update(E, lt, t, s) { const mc = V(-30, 80, -20); s.m.position.copy(mc); s.m.scale.setScalar(3.2); meteorTick(s.m, t, MDIR, 1); const k0 = clamp((t - S('bounce')) / 0.32), k1 = clamp((t - s.th) / 1.0);
        const hit = V(mc.x + 6, mc.y - 7.5, mc.z + 6); let p; if (t < s.th) p = V(lerp(-18, hit.x, k0), lerp(60, hit.y, k0), lerp(-6, hit.z, k0)); else p = V(hit.x + k1 * 22, hit.y + Math.sin(k1 * Math.PI) * 6 - k1 * 16, hit.z + k1 * 14);
        s.l.root.position.copy(p); s.l.root.rotation.set(t < s.th ? -0.3 : k1 * 9, -Math.PI * 0.75, t < s.th ? 0 : k1 * 5); s.l.apply(t < s.th ? { armRx: -175, armLx: -175 } : { armLz: -150, armRz: 150, legLz: -30, legRz: 30 }); s.l.setExpr(t < s.th ? 'determined' : 'shocked');
        E.cam([hit.x + 24, hit.y - 6, hit.z + 30], [hit.x + 2, hit.y - 1, hit.z], { fov: 46, shake: t > s.th && t < s.th + 0.3 ? 0.08 : 0 });
        if (t >= s.th) lbl('BOING!', 0.62, 0.3, { size: 120, color: '#ff7ad9', rot: 10, scale: pop(t, s.th) }); } },
    // ================= Grandpa stopped time =================
    { at: 'gpa2', name: 'gpa2', enter(E, s) { red(E, -2, 10); s.g = E.human(GPA, -3.0, 12, 0.5); s.m = E.add(meteor(R)); s.cr = crowd(E, [[2.4, 4, 'idle'], [-6.2, 4, 'idle'], [5.6, 9, 'idle']], 1); s.tf = FR0(); },
      update(E, lt, t, s) { const fz = t >= s.tf, tt = Math.min(t, s.tf); s.freeze = fz ? { frozen: true, still: s.tf } : {};
        s.g.apply({ armRx: -165, armRz: -12, headX: -20 }); s.g.setExpr(fz ? 'smirk' : 'determined');
        s.cr.forEach((k) => { k.h.root.position.set(k.x + Math.sin(tt * 1.3 + k.i) * 2, 0, k.z + Math.cos(tt * 1.3 + k.i) * 2); k.h.apply(E.A.panic(tt, k.ph)); k.h.setExpr('scared'); });
        s.m.position.set(-40, 60, -60); s.m.scale.setScalar(5); meteorTick(s.m, tt, MDIR, 1);
        E.camMove({ pos: [3.4, 3.0, 22], look: [-4.0, 7.8, 6], fov: 52 }, { pos: [2.6, 3.2, 20.5], look: [-4.0, 8.2, 6], fov: 50 }, lt / 1.2, easeOut);
        freezeFX(E, t, s.tf); } },
    // ================= For nine seconds. Then he fell asleep. =================
    { at: 'nine', name: 'nine', enter(E, s) { red(E, -2, 10); s.g = E.human(GPA, -3.0, 12, 0.6); s.cr = crowd(E, [[2.4, 4, 'idle'], [-6.2, 4, 'idle'], [5.6, 9, 'idle']], 1); s.tf = FR0(); s.tr = FR1(); s.ts = W('nine', 3); },
      update(E, lt, t, s) { const fz = t < s.tr, tt = fz ? s.tf : t - (s.tr - s.tf); s.freeze = fz ? { frozen: true, still: s.tf } : {};
        s.g.apply(t < s.ts ? { armRx: -165, armRz: -12, headX: -20 } : { armLz: -6, armRz: 6, headX: 30, headZ: 14, lean: 6 }); s.g.setExpr(t < s.ts ? 'strain' : 'sleep');
        s.cr.forEach((k) => { k.h.root.position.set(k.x + Math.sin(tt * 1.3 + k.i) * 2, 0, k.z + Math.cos(tt * 1.3 + k.i) * 2); k.h.apply(E.A.panic(tt, k.ph)); k.h.setExpr('scared'); });
        E.camMove({ pos: [1.2, 4.6, 17.4], look: [-3.0, 4.2, 12], fov: 44 }, { pos: [0.6, 4.6, 16.4], look: [-3.0, 4.0, 12], fov: 42 }, lt / 2, easeOut);
        freezeFX(E, t, S('nine') - 1, s.tr); const n = Math.max(0, 9 - Math.floor(clamp((t - S('nine')) / (s.ts - S('nine'))) * 9.99));
        if (t < s.tr) lbl('0:0' + n, 0.5, 0.2, { size: 150, color: n <= 3 ? RED : '#dff3ff', font: 'mono', stroke: 12 });
        if (t >= s.ts && t < s.tr + 0.4) lbl('Z z z', 0.62, 0.36, { size: 80, color: '#cfe8ff', rot: -10 }); } },
    // ================= The principal blasted it with his lasers =================
    { at: 'laser', name: 'laser', enter(E, s) { red(E, 0, 6); s.p = E.human(PRINC, 0.6, 6, -2.29); s.eg = eyeGlows(s.p); s.bm = [laser(), laser()]; s.m = E.add(meteor(R)); s.tl = S('laser') + 0.35; },
      update(E, lt, t, s) { const on = t >= s.tl; s.p.apply({ armLz: -20, armRz: 20, headX: -38 }); s.p.setExpr('angry'); s.eg.forEach((g) => { g.visible = on; });
        const mp = V(-40, 62, -30); s.m.position.copy(mp); s.m.scale.setScalar(4.2); meteorTick(s.m, t, MDIR, on ? 1.4 : 1);
        E.camMove({ pos: [5.4, 2.4, 13.4], look: [-6, 14, -2], fov: 56 }, { pos: [5.0, 2.2, 12.4], look: [-8, 16, -4], fov: 56 }, lt / 2, easeOut);
        const ey = eyes(s.p); s.bm.forEach((b, i) => { b.visible = on; if (on) aim(b, ey[i], mp.clone().add(V(i * 1.2, 0, 0))); }); if (on) { E.overlay.tint = '#ff2020'; E.overlay.tintA = 0.05; } } },
    // ================= Now it was on fire (more) =================
    { at: 'worse', name: 'worse', enter(E, s) { red(E, 0, 6); s.p = E.human(PRINC, 0.6, 6, -2.29); s.m = E.add(meteor(R)); },
      update(E, lt, t, s) { s.p.apply({ armLz: -10, armRz: 10, headX: -30 }); s.p.setExpr('shocked'); const mp = V(-40, 62, -30); s.m.position.copy(mp); s.m.scale.setScalar(4.6); meteorTick(s.m, t, MDIR, 2.8);
        E.camMove({ pos: [-14, 40, -2], look: mp.toArray(), fov: 50 }, { pos: [-16, 42, -4], look: mp.toArray(), fov: 48 }, lt / 1.2, easeOut, { shake: 0.03 });
        sys(t, W('worse', 3), 'METEOR', [[W('worse', 3), 'FIRE +200%', RED, true]], { accent: RED, y: 0.2, size: 74 }); } },
    // ================= And Toby... nobody knows what Toby did =================
    { at: 'toby2', name: 'toby2', enter(E, s) { red(E, 4, 8); s.jb = E.add(juiceBox()); s.jb.scale.setScalar(1.5); s.cr = crowd(E, [[2.3, 4.2, 'idle'], [6.5, 4.6, 'idle']], 2); },
      update(E, lt, t, s) { s.jb.position.set(4.4 + Math.sin(t * 7) * 0.08, 3.4 + Math.abs(Math.sin(t * 5)) * 0.4, 8.2); s.jb.rotation.set(0.2, -0.3, Math.sin(t * 11) * 0.3);
        s.cr.forEach((k) => { k.h.root.rotation.y = faceTo(k.x, k.z, 4.4, 8.2); k.h.apply(E.A.shrug(t)); k.h.setExpr('unimpressed'); });
        E.camMove({ pos: [4.4, 4.4, 16.4], look: [4.4, 3.5, 8.2], fov: 50 }, { pos: [4.4, 4.3, 15.4], look: [4.4, 3.5, 8.2], fov: 48 }, lt / 2.4, easeOut);
        tag(t, W('toby2', 1), 'TOBY?', { color: '#4fd1c5', y: 0.2 }); tag(t, W('toby2', 3), '???', { color: GOLD, y: 0.3, size: 110, rot: 6 }); } },
    // ================= Then I had an idea / A really dumb idea =================
    ...['idea', 'dumb'].map((id, j) => ({ at: id, name: id, enter(E, s) { red(E, -2, 8); s.h = E.human(HUSS, -2.5, 8.0, 0.84); s.lb = E.add(lightbulb()); },
      update(E, lt, t, s) { s.h.apply(j ? { armRx: -150, armRz: -30, headX: 8 } : { armRx: -140, armRz: 10, headX: -10 }); s.h.setExpr(j ? 'smirk' : 'wow');
        const hp = E.headPos(s.h, 2.0); const k = j ? 1 : pop(t, S('idea') + 0.15, 0.3); s.lb.position.copy(hp); s.lb.scale.setScalar(k * 0.9);
        const fl = j ? (Math.sin(lt * 9) > 0.2 ? 0.35 : 0.12) : 1.2; s.lb.userData.gl.material.emissiveIntensity = fl; s.lb.userData.halo.material.opacity = j ? fl * 0.6 : 1;
        E.camMove({ pos: [2.0, 5.6, 12.0], look: [-2.5, 5.4, 8.0], fov: 46 }, { pos: [1.6, 5.7, 11.4], look: [-2.5, 5.5, 8.0], fov: 44 }, lt / 1.2, easeOut);
        if (j) sys(t, S('dumb') + 0.1, 'IDEA QUALITY', [[S('dumb') + 0.1, '2%', RED, true]], { accent: RED, y: 0.2, size: 84 }); } })),
    // ================= Everybody! Hold hands! =================
    { at: 'hold', name: 'hold', enter(E, s) { red(E, -4, 6); s.h = E.human(HUSS, -6.0, 6, Math.PI / 2); s.cr = crowd(E, [[1.4, 2.6, 'idle'], [2.4, 7.4, 'idle'], [0.2, 11, 'idle']], 0); },
      update(E, lt, t, s) { s.h.apply({ armLz: -120, armRz: 120, armLx: -30, armRx: -30, lean: -6 }); E.talk(s.h, 'hold', t, 'huss');
        s.cr.forEach((k) => { k.h.root.rotation.y = faceTo(k.x, k.z, -6, 6); k.h.apply(E.A.idle(t, k.ph)); k.h.setExpr('shocked'); });
        E.camMove({ pos: [1.0, 3.2, 4.0], look: [-6.0, 4.6, 6.0], fov: 44 }, { pos: [0.2, 3.3, 4.6], look: [-6.0, 4.6, 6.0], fov: 42 }, lt / 1.3, easeOut);
        sys(t, W('hold', 1), 'NEW QUEST', [[W('hold', 1), 'HOLD HANDS', GOLD, true]], { accent: GOLD, y: 0.2, size: 74 }); } },
    // ================= Nobody had a better idea =================
    { at: 'nobody', name: 'nobody', enter(E, s) { red(E, 0, 6); s.g = E.human(GPA, -1.6, 6.4, -0.4); s.p = E.human(PRINC, 1.8, 6.0, 0.4); s.l = E.human(LILY, 0.2, 8.2, 0); s.b = E.human(BULLY, 3.6, 8.6, -0.2); },
      update(E, lt, t, s) { [s.g, s.p, s.l, s.b].forEach((h, i) => { h.apply(E.A.shrug(t)); h.setExpr(i === 3 ? 'unimpressed' : 'neutral'); h.neck.rotation.y = Math.sin(t * 2 + i) * 0.4; });
        E.camMove({ pos: [0.6, 5.0, 20.0], look: [0.6, 3.8, 7.2], fov: 48 }, { pos: [0.6, 4.8, 18.6], look: [0.6, 3.8, 7.2], fov: 46 }, lt / 1.4, easeOut); } },
    // ================= The whole town held hands (wide) =================
    { at: 'chain', name: 'chain', enter(E, s) { red(E, CHX, 0); lampOff(-5.9, -10); s.ch = mkChain(E); s.d = chainDog(E); s.m = E.add(meteor(R)); s.ring = E.add(targetRing(3.6)); s.ring.position.set(IMP.x, 0.08, IMP.z); },
      update(E, lt, t, s) { s.ch.forEach((c) => { c.h.apply(holdPose(c.k, s.ch.length, t, c.ph)); c.h.setExpr(c.k === 0 ? 'determined' : 'scared'); }); s.ring.userData.mat.opacity = 0.5 + 0.35 * Math.sin(t * 6);
        E.camMove({ pos: [8, 7, -6], look: [-30, 4, -8], fov: 52 }, { pos: [12, 14, -2], look: [-30, 3, -8], fov: 52 }, lt / 1.3, easeInOut); mSky(E, s.m, t, -0.12, 0.33, 150, 6.5); } },
    // ================= Lily held Grandpa. Grandpa held the principal. =================
    { at: 'chain2', name: 'chain2', enter(E, s) { red(E, CHX, -4); s.ch = mkChain(E, 0, 6); },
      update(E, lt, t, s) { s.ch.forEach((c) => { c.h.apply(holdPose(c.k, 99, t, c.ph)); c.h.setExpr(c.k === 0 ? 'determined' : 'scared'); });
        const z = lerp(chainZ(1) - 1, chainZ(3) + 1, easeInOut(clamp(lt / 2.4))); E.cam([CHX - 5.0, 4.6, z - 5.5], [CHX, 3.6, z + 1.0], { fov: 50 }); } },
    // ================= And my dog held a grudge =================
    { at: 'grudge', name: 'grudge', enter(E, s) { red(E, CHX, chainZ(13)); lampOff(-5.9, 30); s.ch = mkChainR(E, 12, CHAIN.length); s.d = chainDog(E); },
      update(E, lt, t, s) { s.ch.forEach((c) => { c.h.apply(holdPose(c.k, CHAIN.length, t, c.ph)); c.h.setExpr('scared'); }); s.d.userData.head.rotation.set(0.1, -0.5, 0); s.d.userData.tail.rotation.x = -0.1;
        s.d.rotation.y = 0.61; const dz = chainZ(CHAIN.length); E.camMove({ pos: [CHX + 3.4, 2.0, dz + 2.2], look: [CHX + 0.6, 0.5, dz - 2.2], fov: 50 }, { pos: [CHX + 3.0, 1.9, dz + 1.7], look: [CHX + 0.6, 0.55, dz - 2.2], fov: 48 }, lt / 1.5, easeOut);
        sys(t, W('grudge', 3) + 0.1, 'GRUDGE', [[W('grudge', 3) + 0.1, 'LEVEL: MAX', RED, true]], { accent: RED, y: 0.2, size: 70 }); } },
    // ================= And I teleported =================
    { at: 'go', name: 'go', enter(E, s) { red(E, CHX, CHZ0); lampOff(-5.9, -10); s.ch = mkChain(E, 0, 3); for (let i = 0; i < 10; i++) E.breath(S('go') + i * 0.1, V(CHX + Math.cos(i * 2) * 1.2, 0.6, CHZ0 + Math.sin(i * 2) * 1.2), V(0, 1, 0), { size: 0.35, life: 0.8, spread: 0.6, rise: 2.4, color: '#9ff3ff', opacity: 0.9, glow: 1, n: 2 }); },
      update(E, lt, t, s) { s.ch.forEach((c) => { c.h.apply(holdPose(c.k, 99, t, c.ph)); c.h.setExpr(c.k === 0 ? 'strain' : 'scared'); }); s.ch[0].h.root.position.x = CHX + Math.sin(t * 50) * 0.02;
        E.camMove({ pos: [CHX - 7.4, 3.8, CHZ0 + 2.0], look: [CHX, 4.0, CHZ0 + 0.6], fov: 46 }, { pos: [CHX - 6.6, 3.9, CHZ0 + 1.8], look: [CHX, 4.1, CHZ0 + 0.6], fov: 44 }, lt / 1.2, easeIn);
        sys(t, S('go') + 0.1, 'TELEPORT', [[S('go') + 0.1, 'PASSENGERS: 1,204', CY, true], [S('go') + 0.45, 'RANGE: 3 FT', GOLD]], { y: 0.19, size: 62 }); } },
    // ================= Three feet to the left (everyone moves) =================
    { at: 'three2', name: 'three2', enter(E, s) { red(E, CHX, 0); lampOff(-5.9, -10); s.tt = S('three2') + 0.12; s.ch = mkChain(E); s.d = chainDog(E); s.m = E.add(meteor(R)); s.ring = E.add(targetRing(3.6)); s.ring.position.set(IMP.x, 0.08, IMP.z);
        s.bs = s.ch.slice(0, 6).map((c) => tp(E, s.tt, V(CHX, 0, chainZ(c.k)), V(CHX, 0, chainZ(c.k, 3.2)), { n: 3, noBeam: c.k > 2 })); },
      update(E, lt, t, s) { const on = t >= s.tt; s.ch.forEach((c) => { c.h.root.position.z = chainZ(c.k, on ? 3.2 : 0); c.h.apply(holdPose(c.k, s.ch.length, t, c.ph)); c.h.setExpr(on ? 'shocked' : 'strain'); arrive(c.h, t, s.tt, c.s); });
        s.d.position.z = chainZ(CHAIN.length, on ? 3.2 : 0) - 1.5; s.bs.forEach((b) => b(t));
        E.camMove({ pos: [6.0, 12, -18], look: [-8, 1.2, -8], fov: 52 }, { pos: [5.0, 12.6, -17], look: [-8, 1.2, -8], fov: 52 }, lt / 1.4, easeOut); mSky(E, s.m, t, -0.12, 0.36 - lt * 0.05, 90, 3.0 + lt);
        ft3(t, s.tt + 0.25, V(CHX, 6.0, CHZ0), V(CHX, 6.0, CHZ0 + 3.2), { dy: 0.06 }); } },
    // ================= The meteor missed us =================
    { at: 'missed', name: 'missed', enter(E, s) { red(E, CHX, -8); lampOff(-5.9, -10); s.ch = mkChain(E, 3.2, 4); s.m = E.add(meteor(R)); s.ti = TIMP(); splash(E, s.ti, V(IMP.x, BL.POOLY, IMP.z), 2.4); smoke(E, s.ti + 0.1, V(IMP.x, 1.0, IMP.z), 8, { color: '#ffffff', size: 1.6, opacity: 0.6 }); },
      update(E, lt, t, s) { const hit = t >= s.ti; mPlace(s.m, Math.min(t, s.ti)); s.ch.forEach((c) => { c.h.apply(hit ? Object.assign(holdPose(c.k, 99, t, c.ph), { lean: -10, headX: -10 }) : holdPose(c.k, 99, t, c.ph)); c.h.setExpr(hit ? 'scared' : 'shocked'); });
        E.cam([-1.0, 5.5, -5.0], [-8.6, 1.8, -10.0], { fov: 60, shake: hit ? 0.25 * Math.max(0, 1 - (t - s.ti) / 0.6) : 0 });
        if (hit) { E.overlay.flash = 0.3 * Math.max(0, 1 - (t - s.ti) / 0.3); E.overlay.flashColor = '#ffd0a0'; } } },
    // ================= By three feet =================
    { at: 'byfeet', name: 'byfeet', enter(E, s) { red(E, CHX, -9); lampOff(-5.9, -10); s.h = E.human(HUSS, CHX, chainZ(0, 3.2), -Math.PI / 2); s.m = E.add(meteor(R)); s.m.position.copy(M1); s.m.scale.setScalar(1); smoke(E, S('byfeet'), V(IMP.x, 1.4, IMP.z), 8, { color: '#ffffff', size: 1.4, opacity: 0.5 }); },
      update(E, lt, t, s) { meteorTick(s.m, t, MDIR, 0.5); s.h.apply({ armLz: -24, armRz: 24, lean: -8 }); s.h.setExpr('shocked');
        E.cam([CHX + 6.2, 2.8, -9.6], [CHX - 0.8, 2.4, -9.8], { fov: 60 });
        ft3(t, S('byfeet') + 0.05, V(CHX - 0.3, 3.0, chainZ(0, 3.2) - 0.8), V(CHX - 0.6, 3.0, -10.5), { dy: 0.07 }); } },
    // ================= It landed in my neighbor's pool =================
    { at: 'poolhit', name: 'poolhit', enter(E, s) { red(E, -10, -11); lampOff(-5.9, -10); s.m = E.add(meteor(R)); s.m.position.copy(M1); s.m.scale.setScalar(1); s.ne = E.human(NEIGH, -14.6, -16.4, 0.7); s.h = E.human(HUSS, CHX, chainZ(0, 3.2), -Math.PI / 2 - 0.5);
        C.pool.userData.flamingo.visible = false; s.fl = C.pool.userData.flamingo.clone(); s.fl.visible = true; E.add(s.fl); for (let i = 0; i < 4; i++) smoke(E, S('poolhit') + i * 0.35, V(IMP.x, 1.2, IMP.z), 4, { color: '#ffffff', size: 1.4, opacity: 0.5 }); s.tl = S('poolhit') + 0.9; },
      update(E, lt, t, s) { meteorTick(s.m, t, MDIR, 0.4); s.ne.apply({ armLz: -40, armRz: 40, armLx: -30, armRx: -30 }); s.ne.setExpr('shocked');
        const k = clamp((t - S('poolhit') - 0.2) / (s.tl - S('poolhit') - 0.2)); s.h.root.updateMatrixWorld(true); const hp = E.headPos(s.h, 0.6);
        s.fl.position.set(lerp(IMP.x, hp.x, k), lerp(4, hp.y, k) + Math.sin(k * Math.PI) * 6, lerp(IMP.z, hp.z, k)); s.fl.rotation.set(k * 6, k * 3, 0); if (t >= s.tl) { s.fl.position.copy(hp).add(V(0, -0.4, 0)); s.fl.rotation.set(0, 0, 0.15); }
        s.h.apply({ armLz: -10, armRz: 10 }); s.h.setExpr(t >= s.tl ? 'unimpressed' : 'shocked');
        E.camMove({ pos: [-2.0, 7.0, -16.5], look: [-9.0, 1.8, -10.6], fov: 50 }, { pos: [-2.6, 7.2, -17.2], look: [-9.0, 1.8, -10.6], fov: 48 }, lt / 1.5, easeOut);
        if (t >= s.tl) lbl('BOING', 0.3, 0.3, { size: 100, color: '#ff7ad9', rot: -10, scale: pop(t, s.tl) }); } },
    // ================= Huss! Huss! Huss! =================
    { at: 'chant', name: 'chant', enter(E, s) { day(E, -4, -5); s.h = E.human(HUSS, CHX, -5.0, Math.PI / 2); s.fl = C.pool.userData.flamingo.clone(); s.fl.visible = true; s.h.head.add(s.fl); s.fl.position.set(0, 1.25, 0); s.fl.scale.setScalar(0.85); s.fl.rotation.set(0, Math.PI / 2, 0.12);
        C.pool.userData.flamingo.visible = false; s.cr = [[-9.6, -7.0], [-10.4, -4.2], [-9.0, -2.2], [-8.8, -7.6], [-11.2, -6.0], [-6.0, -8.4], [-6.2, -1.6]].map(([x, z], i) => P([LILY, GPA, PRINC, MOM, BULLY, TOWN(1), TOWN(4)][i], x, z, CHX, -5.0));
        s.hs = E.hussTimes('chant'); s.hs.forEach((h) => sparkle(E, h, V(CHX, 6.4, -5.0), 8, '#ffd54a', 0.4)); },
      update(E, lt, t, s) { const hk = s.hs.reduce((a, h) => (t >= h ? Math.max(0, 1 - (t - h) / 0.22) : a), 0);
        s.h.apply(E.A.cheer(t)); s.h.setExpr('joy'); s.h.root.position.y = Math.abs(Math.sin(t * 7)) * 0.3; s.cr.forEach((h, i) => { h.apply(E.A.cheer(t, i * 0.3)); h.setExpr('joy'); });
        E.camMove({ pos: [1.5, 4.8, -4.0], look: [CHX, 4.2, -5.0], fov: 50 }, { pos: [0.8, 4.8, -4.2], look: [CHX, 4.3, -5.0], fov: 48 }, lt / 1.3, easeOut); E.overlay.zoomPunch = hk * 0.06; } },
    // ================= Turns out, left was right =================
    { at: 'right', name: 'right', enter(E, s) { day(E, HX, HZ); s.h = E.human(HUSS_SH, HX + 1.0, HZ, Math.PI / 2 - 0.2); },
      update(E, lt, t, s) { s.h.apply({ armLx: -70, armRx: -70, armLz: 30, armRz: -30, headZ: 8, lean: -4 }); s.h.setExpr('smirk');
        E.camMove({ pos: [HX + 6.6, 3.2, HZ + 2.6], look: [HX + 1.0, 4.2, HZ], fov: 44 }, { pos: [HX + 5.6, 3.4, HZ + 2.0], look: [HX + 1.0, 4.4, HZ], fov: 42 }, lt / 1.5, easeOut);
        sys(t, W('right', 2), 'POWER RANK', [[W('right', 2), '#1', GOLD, true]], { accent: GOLD, y: 0.2, size: 96 }); } },
    // ================= Now everyone wants to hold my hand (the bully is first in line) =================
    { at: 'now', name: 'now', enter(E, s) { day(E, 0, 10); s.h = E.human(HUSS, -0.4, 6, 0); s.q = [BULLY, PRINC, GPA, LILY, MOM, TOWN(3), TOWN(5), TOWN(0), TOWN(1), TOWN(2), TOWN(4), TOWN(6), TOWN(7), KID].map((o, i) => E.human(o, 0.2, 8.6 + i * 2.0, Math.PI)); },
      update(E, lt, t, s) { s.h.apply({ armLz: -10, armRx: -70, armRz: 4 }); s.h.setExpr('smirk');
        s.q.forEach((h, i) => { h.apply(i === 0 ? { armLx: -75, headX: 8 } : E.A.idle(t, i * 0.4)); h.setExpr(i === 0 ? 'sad' : 'happy'); h.root.position.x = 0.2 + (i % 2 ? 0.5 : -0.5) * (i > 0 ? 1 : 0); });
        E.camMove({ pos: [-0.6, 10.8, 0.2], look: [0.2, 2.0, 15.0], fov: 50 }, { pos: [-0.5, 10.2, 1.0], look: [0.2, 2.2, 15.0], fov: 48 }, lt / 1.7, easeOut);
        sys(t, W('now', 3), 'HAND-HOLDING QUEUE', [[W('now', 3), 'WAIT: 3 HOURS', GOLD]], { accent: GOLD, y: 0.18, size: 62 }); } },
    // ================= Just in case =================
    { at: 'case', name: 'case', enter(E, s) { day(E, 0, 7); s.h = E.human(HUSS, -0.95, 6, 0); s.b = E.human(BULLY, 0.95, 6, 0); },
      update(E, lt, t, s) { s.h.apply({ armLz: -30, armRz: 4 }); s.h.setExpr('unimpressed'); s.b.apply({ armRz: 32, armLz: -6, headX: -30 + Math.sin(t * 2.2) * 6, headY: Math.sin(t * 1.3) * 22 }); s.b.setExpr('scared');
        E.camMove({ pos: [0, 4.4, 15.6], look: [0, 3.9, 6], fov: 42 }, { pos: [0, 4.4, 14.6], look: [0, 4.0, 6], fov: 41 }, lt / 1.2, easeOut); } },
    // ================= Toby hasn't let go in three weeks =================
    { at: 'toby3', name: 'toby3', enter(E, s) { day(E, 6, 10); lampOff(5.9, -4); s.h = E.human(HUSS, 6.6, 14, Math.PI); s.jb = E.add(juiceBox()); },
      update(E, lt, t, s) { const z = 14 - lt * 2.6; s.h.root.position.set(6.6, 0, z); s.h.apply(Object.assign(E.A.walk(t, 0, 0.8), { armLx: -12, armLz: -62 })); s.h.setExpr(lt < 1.8 ? 'unimpressed' : 'squint');
        s.jb.position.set(4.3, 2.5 + Math.sin(t * 5) * 0.08, z + 0.2 + Math.sin(t * 7) * 0.05); s.jb.rotation.set(0, Math.PI + 0.3, Math.sin(t * 5.6) * 0.1);
        const sl = W('toby3', 5); if (t > sl) s.jb.children[0].scale.set(1 - 0.1 * Math.abs(Math.sin((t - sl) * 8)), 1, 1);
        E.cam([5.6, 4.8, z - 13.0], [5.5, 3.2, z], { fov: 46 });
        tag(t, W('toby3', 4), 'DAY 21', { color: '#4fd1c5', font: 'mono', size: 110, y: 0.17 }); } },
  ];
  // every shot ticks the world (petals, water, sky); frozen shots pass their still time
  for (const s of shots) { const u = s.update; s.update = (E, lt, t, st) => { u(E, lt, t, st); C.tick(E, t, st.freeze || {}); }; }
  return shots;
}

export const cues = [
  { at: 0, music: 'bright' }, { at: 0.05, sfx: 'whoosh' }, { at: 'hook@9', sfx: 'pop' },
  { at: 'power', sfx: 'sparkle' }, { at: 'power@3', sfx: 'bell', db: -8 },
  { at: 'how@3', sfx: 'whoosh', db: -4 }, { at: 'how@9', sfx: 'boom_soft' },
  { at: 'rule1', sfx: 'pop' }, { at: 'rule2', sfx: 'pop' }, { at: 'rule3', sfx: 'pop' }, { at: 'rule3@1', offset: 0.05, sfx: 'punch' },
  { at: 'lily', sfx: 'whoosh' }, { at: 'lily@5', sfx: 'sparkle' },
  { at: 'toby@2', sfx: 'sparkle' }, { at: 'behind@4', sfx: 'slurp' },
  { at: 'gpa@4', sfx: 'pop' }, { at: 'time@3', sfx: 'freeze' }, { at: 'bingo@4', offset: 0.1, sfx: 'rewind' }, { at: 'bingo@6', sfx: 'ding' },
  { at: 'princ@4', sfx: 'zap' }, { at: 'grade', offset: 0.15, sfx: 'zap', db: -4 }, { at: 'grade', offset: 0.55, sfx: 'zap', db: -4 }, { at: 'grade', offset: 0.95, sfx: 'zap', db: -4 },
  { at: 'fire1', music: 'stop' }, { at: 'fire1', sfx: 'crackle' },
  { at: 'name', music: 'oops' },
  { at: 'burrito', offset: 0.22, sfx: 'crunch' },
  { at: 'pillow', music: 'dream' }, { at: 'pillow', sfx: 'snore' }, { at: 'pillow@6', offset: -0.2, sfx: 'sparkle' },
  { at: 'tele', music: 'bright' }, { at: 'tele', sfx: 'sparkle' },
  { at: 'three', music: 'stop' }, { at: 'three', sfx: 'scratch' }, { at: 'left@2', sfx: 'pop' }, { at: 'only@1', sfx: 'dundun' },
  { at: 'useless', music: 'oops' }, { at: 'useless', offset: 0.15, sfx: 'zap', db: -6 }, { at: 'useless', offset: 0.75, sfx: 'zap', db: -6 }, { at: 'useless', offset: 1.35, sfx: 'zap', db: -6 }, { at: 'useless@3', sfx: 'trombone' },
  { at: 'wall@5', sfx: 'zap' }, { at: 'wall@5', offset: 0.05, sfx: 'impact', db: -6 },
  { at: 'lunch@3', offset: 0.1, sfx: 'zap' }, { at: 'lunch@7', sfx: 'boing' },
  { at: 'paris', sfx: 'charge' }, { at: 'pool', offset: 0.08, sfx: 'zap' }, { at: 'pool', offset: 0.14, sfx: 'splash' }, { at: 'dog', sfx: 'drip' }, { at: 'hates', sfx: 'growl' },
  { at: 'bully@1', sfx: 'laugh' }, { at: 'flinch@1', offset: 0.12, sfx: 'zap' }, { at: 'garbage@6', sfx: 'splat' },
  { at: 'lefty', sfx: 'laugh' }, { at: 'mom', sfx: 'aww' },
  { at: 'oneday', music: 'stop' }, { at: 'oneday@5', sfx: 'thunder' },
  { at: 'meteor', music: 'danger' }, { at: 'meteor@2', sfx: 'news' },
  { at: 'panic', sfx: 'panic' }, { at: 'lily2', sfx: 'whoosh' }, { at: 'bounce', offset: 0.32, sfx: 'boing_big' },
  { at: 'gpa2@2', offset: 0.05, music: 'stop' }, { at: 'gpa2@2', offset: 0.05, sfx: 'freeze' }, { at: 'nine@3', sfx: 'snore' },
  { at: 'laser', music: 'danger' }, { at: 'laser', offset: 0.35, sfx: 'zap' }, { at: 'worse', sfx: 'crackle' },
  { at: 'toby2', music: 'stop' }, { at: 'toby2@2', sfx: 'crickets' },
  { at: 'idea', offset: 0.15, sfx: 'ding' },
  { at: 'hold', music: 'hero' },
  { at: 'go', sfx: 'charge' },
  { at: 'three2', music: 'stop' }, { at: 'three2', offset: 0.12, sfx: 'zap' }, { at: 'three2', offset: 0.14, sfx: 'whoosh' },
  { at: 'missed', offset: 0.3, sfx: 'impact' }, { at: 'missed', offset: 0.34, sfx: 'splash' }, { at: 'byfeet', sfx: 'sizzle' },
  { at: 'poolhit', offset: 0.9, sfx: 'boing' },
  { at: 'chant', music: 'triumph' }, { at: 'chant', sfx: 'cheer' },
  { at: 'now', music: 'end' }, { at: 'toby3@5', sfx: 'slurp' },
];
