// "In this town, everyone gets their own cloud. Mine rains." (Sunny Hills, Part 1)
// Built on the reference playbook: rule + demo, rules of the rule, a list of townspeople (Maya, Theo, Grandma,
// the mayor), "My name is Huss", an underdog montage, a heat wave where the flaw saves the day, a Huss chant,
// and a cliffhanger instead of a puff: the cloud leaves with its new family and a tiny sun moves in.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng, roundRect } from './lib.js';
import { sunnyWorld, SUNNY, PetCloud, BabyClouds, sunTex, medHouse, umbrella, thermometer, iceTruck } from './world_cloud.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const HUSS_SH = Object.assign({}, HUSS, { face: { shades: true } });
const MAYA = { name: 'maya', skin: '#c98d62', shirt: '#ff5fa2', style: 'plain', pants: '#7d3cff', hair: 'bun', hairColor: '#2b1a12', shoes: '#ffffff' };
const THEO = { name: 'theo', skin: '#e8b48c', shirt: '#4fd1c5', style: 'stripes', stripe: '#ffffff', pants: '#2c3e50', hat: 'cap', capColor: '#ff3b5c', hair: 'short', hairColor: '#a0522d', shoes: '#1d1d1d' };
const GRANDMA = { name: 'grandma', skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a' };
const MAYOR = { name: 'mayor', skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632', scale: 1.12 };
const BULLY = { name: 'bully', skin: '#f5d0b5', shirt: '#7d3cff', style: 'hoodie', pants: '#1d1d24', hair: 'spiky', hairColor: '#e2b04a', face: { shades: true }, shoes: '#ffffff' };
const LIBR = { name: 'libr', skin: '#e8b48c', shirt: '#2fae62', style: 'cardigan', pants: '#3a4a6b', hair: 'bun', hairColor: '#8a8a8a', face: { glasses: true }, shoes: '#3b2a1e', scale: 1.12 };
const SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'], SH = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const TOWN = (i, o = {}) => Object.assign({ name: 'town' + i, skin: SK[i % 6], shirt: SH[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'cardigan'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.9, 0.84, 0.96, 0.88, 1.0][i % 5] }, o);
const CC = ['#ffffff', '#ffe3f1', '#e3f1ff', '#fff6d6', '#eafff0'], CF = ['happy', 'lashes', 'smirk', 'love', 'happy'];
const DRIZ = { color: '#8e97a8', size: 0.8, rainy: true, face: 'grumpy', seed: 7 };

export const captionStyle = { mode: 'chunk', hi: '#7FD7FF', hiBy: { B: '#FFB020', L: '#7CFF6B' }, y: 0.64, size: 80, max: 3, maxChars: 15 };

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = sunnyWorld(E);
  E.scene.updateMatrixWorld(true);

  // ---------------- world state (every shot sets all of it: render workers start mid-film) ----------------
  const reset = () => { C.fallen.forEach((b) => { b.visible = false; }); C.soup.position.y = 0.42; C.soup.scale.set(1, 1, 1); };
  const day = (E, x = 0, z = 0) => { E.setEnv('sunny'); C.mode('day'); reset(); E.focus(x, 0, z); };
  const heat = (E, x = 0, z = 0) => { E.setEnv('sunny-heat'); C.mode('heat'); reset(); E.focus(x, 0, z); };
  const night = (E, x = 0, z = 0) => { E.setEnv('sunny-night'); C.mode('night'); reset(); E.focus(x, 0, z); };
  const morning = (E, x = 0, z = 0) => { E.setEnv('sunny-morning'); C.mode('day'); reset(); E.focus(x, 0, z); };

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz) => E.human(o, x, z, faceTo(x, z, tx, tz));
  const prop = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o; };
  const handR = (h, o, y = -1.85) => prop(o, h.armR, 0, y, 0.1);
  const handL = (h, o, y = -1.85) => prop(o, h.armL, 0, y, 0.1);
  const pc = (o, x, y, z) => { const c = new PetCloud(o); c.g.position.set(x, y, z); E.add(c.g); return c; };
  const camP = () => E.camera.position;
  const lookCam = (c, k = 1) => { const p = camP(); c.g.rotation.y = lerp(c.g.rotation.y, Math.atan2(p.x - c.g.position.x, p.z - c.g.position.z), k); };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const steam = (E, t0, p, n = 4, o = {}) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.09, V(p.x + Math.sin(i * 3) * 0.6, p.y, p.z + Math.cos(i * 3) * 0.6), V(0, 1, 0), Object.assign({ size: 1.2, life: 1.4, spread: 1.6, rise: 1.6, color: '#ffffff', opacity: 0.55 }, o)); };
  const sparkle = (E, t0, p, n = 8, col = '#fff6a8') => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.04, V(p.x, p.y, p.z), V(Math.cos(i * 2.4), 0.6, Math.sin(i * 2.4)), { size: 0.35, life: 0.7, spread: 2.2, rise: 0.4, color: col, opacity: 0.95 }); };
  const kidHeight = (h) => h.root.scale.x * 4.6;
  // a townsperson with their pet cloud floating above
  const kidC = (i, x, z, ry, o = {}) => { const h = E.human(TOWN(i, o.look || {}), x, z, ry); const y = kidHeight(h) + (o.dy ?? 2.3);
    const c = o.cloud === false ? null : pc({ color: o.col || CC[i % 5], size: o.size || 0.58, face: o.face || CF[i % 5], seed: 30 + i, rainy: !!o.rainy, kind: o.kind || 'puff' }, x, y, z);
    return { h, c, x, z, y, i, ph: i * 0.41 }; };
  const crowdUpd = (E, cr, t, o = {}) => cr.forEach((k) => { const a = o.anim ? o.anim(k, t) : E.A.idle(t, k.ph); k.h.apply(a); if (o.expr) k.h.setExpr(typeof o.expr === 'function' ? o.expr(k, t) : o.expr);
    if (k.c) { k.c.update(t + k.ph, { rain: o.rain ? (typeof o.rain === 'function' ? o.rain(k, t) : o.rain) : 0, len: k.c.g.position.y - 0.2 }); lookCam(k.c); } });

  // ---------------- props ----------------
  const stripeTex = (a, b, n = 6, rot = false) => canvasTex(128, 128, (x) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : b; if (rot) x.fillRect(0, i * 128 / n, 128, 128 / n); else x.fillRect(i * 128 / n, 0, 128 / n, 128); } });
  const partyHat = () => { const g = new T.Group(); const c = mesh(cone(0.42, 1.0, 20), new T.MeshStandardMaterial({ map: stripeTex('#ff5fa2', '#ffd54a', 8), roughness: 0.6 })); c.position.y = 0.5; g.add(c);
    const b = mesh(sphere(0.14, 10, 8), mat('#7ee081')); b.position.y = 1.02; g.add(b); return g; };
  const hatOn = (h, isBeanie = true) => { const ph = partyHat(); ph.position.set(0, isBeanie ? 1.55 : 1.25, 0); ph.rotation.z = -0.15; h.headMesh.add(ph); return ph; };
  const cake = () => { const g = new T.Group(); const b = mesh(cyl(0.9, 0.9, 0.8, 28), mat('#ff9cc8', { roughness: 0.6 })); b.position.y = 0.4; g.add(b);
    const f = mesh(cyl(0.94, 0.94, 0.16, 28), mat('#ffffff', { roughness: 0.5 })); f.position.y = 0.82; g.add(f); const flames = [];
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const cd = mesh(cyl(0.05, 0.05, 0.42, 8), mat(['#6fb6ff', '#ffd54a', '#7ee081'][i % 3])); cd.position.set(Math.cos(a) * 0.5, 1.1, Math.sin(a) * 0.5); g.add(cd);
      const fl = mesh(sphere(0.08, 8, 6), basic('#ffcf3a')); fl.scale.y = 1.6; fl.position.set(Math.cos(a) * 0.5, 1.4, Math.sin(a) * 0.5); g.add(fl); flames.push(fl); }
    g.userData.flames = flames; return g; };
  const table = (w = 2.4) => { const g = new T.Group(); const tp = mesh(rbox(w, 0.18, 1.6, 0.06), mat('#ffffff')); tp.position.y = 2.1; g.add(tp); for (const [x, z] of [[-w / 2 + 0.2, -0.6], [w / 2 - 0.2, -0.6], [-w / 2 + 0.2, 0.6], [w / 2 - 0.2, 0.6]]) { const l = mesh(cyl(0.06, 0.06, 2.1, 6), mat('#ffffff')); l.position.set(x, 1.05, z); g.add(l); } return g; };
  const phone = () => { const g = new T.Group(); const b = mesh(rbox(0.52, 0.95, 0.09, 0.06), mat('#1d1d24')); g.add(b); const s = mesh(new T.PlaneGeometry(0.44, 0.82), basic('#7fd7ff')); s.position.z = 0.05; g.add(s); return g; };
  const fluffMat = (col) => new T.MeshStandardMaterial({ color: col, roughness: 1, emissive: col, emissiveIntensity: 0.18 });
  const sweater = (col = '#ffffff') => { const g = new T.Group(); const m = fluffMat(col); const bd = mesh(rbox(1.7, 1.6, 0.5, 0.25), m); g.add(bd);
    for (const s of [-1, 1]) { const sl = mesh(rbox(0.5, 1.4, 0.45, 0.2), m); sl.position.set(s * 1.05, 0.05, 0); sl.rotation.z = s * 0.5; g.add(sl); }
    const nk = mesh(torus(0.3, 0.12, 8, 16), m); nk.rotation.x = Math.PI / 2; nk.position.y = 0.82; g.add(nk);
    for (let i = 0; i < 12; i++) { const p = mesh(sphere(0.22, 8, 6), m); p.position.set(-0.7 + (i % 4) * 0.47, -0.6 + Math.floor(i / 4) * 0.55, 0.22); g.add(p); }
    return g; };
  const needles = () => { const g = new T.Group(); for (const s of [-1, 1]) { const n = mesh(cyl(0.035, 0.035, 1.6, 6), mat('#c9a227', { metalness: 0.5, roughness: 0.3 })); n.rotation.z = s * 0.7; g.add(n);
      const k = mesh(sphere(0.08, 8, 6), mat('#e2574c')); k.position.set(-s * Math.sin(0.7) * 0.8, Math.cos(0.7) * 0.8, 0); g.add(k); } return g; };
  const yarn = (pts, col = '#ffffff', r = 0.06) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, r, 6), fluffMat(col));
  const rockChair = () => { const g = new T.Group(); const w = mat('#8a5a32', { roughness: 0.8 }); const seat = mesh(rbox(2.0, 0.25, 1.8, 0.08), w); seat.position.y = 1.5; g.add(seat);
    const back = mesh(rbox(2.0, 2.4, 0.22, 0.08), w); back.position.set(0, 2.7, -0.85); back.rotation.x = -0.18; g.add(back);
    for (const s of [-1, 1]) { const r = mesh(new T.TorusGeometry(2.2, 0.1, 6, 24, 0.9), w); r.rotation.set(0, Math.PI / 2, Math.PI * 1.5 - 0.45); r.position.set(s * 0.9, 2.25, 0); g.add(r);
      for (const z of [-0.7, 0.7]) { const l = mesh(cyl(0.07, 0.07, 1.4, 6), w); l.position.set(s * 0.9, 0.8, z); g.add(l); } } return g; };
  const coinGeo = new T.CylinderGeometry(0.32, 0.32, 0.07, 18), coinMat = mat('#ffcf3a', { metalness: 0.75, roughness: 0.28, emissive: '#b8860b', emissiveIntensity: 0.25 });
  const coin = () => mesh(coinGeo, coinMat, { cast: false });
  const cityHall = () => { const g = medHouse({ w: 16, h: 10, d: 12, roof: 'dome', wall: '#ffffff', roofCol: '#c9a227', door: '#7a4b2a', shutter: '#c9a227', flowers: false, seed: 9 });
    for (const x of [-6, -2.6, 2.6, 6]) { const c = mesh(cyl(0.45, 0.5, 8.6, 16), mat('#ffffff', { roughness: 0.5 })); c.position.set(x, 4.3, 7.0); g.add(c); }
    const ped = mesh(rbox(14.4, 0.8, 1.6, 0.1), mat('#f3efe6')); ped.position.set(0, 9.0, 7.0); g.add(ped);
    const sign = new T.Mesh(new T.PlaneGeometry(8, 1.3), new T.MeshBasicMaterial({ map: labelTex('CITY HALL', { w: 1024, h: 166, bg: '#c9a227', fg: '#ffffff', radius: 30 }) })); sign.position.set(0, 9.0, 7.85); g.add(sign);
    for (let i = 0; i < 3; i++) { const st = mesh(rbox(10, 0.35, 1.2, 0.05), mat('#e9e2d2')); st.position.set(0, 0.17 + i * 0.35, 8.6 - i * 0.6); g.add(st); }
    const carpet = mesh(new T.PlaneGeometry(2.6, 9), mat('#c0392b')); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.06, 12.5); g.add(carpet);
    g.position.set(0, 0, -62); return g; };
  const eggTex = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(0.78, '#fffdf6'); g.addColorStop(0.9, '#f1c27a'); g.addColorStop(1, 'rgba(200,140,60,0)'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 64, 0, 7); x.fill(); });
  const egg = () => { const g = new T.Group(); const wht = mesh(new T.CircleGeometry(1.0, 28), new T.MeshStandardMaterial({ map: eggTex, roughness: 0.4, transparent: true }), { cast: false }); wht.rotation.x = -Math.PI / 2; wht.position.y = 0.06; g.add(wht);
    const yk = mesh(new T.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffb81c', { roughness: 0.25 })); yk.position.y = 0.07; g.add(yk);
    const shell = mesh(sphere(0.32, 14, 10), mat('#f6ead6')); shell.scale.y = 1.3; g.add(shell); g.userData = { wht, yk, shell }; return g; };
  const bathtub = () => { const g = new T.Group(); const wm = mat('#ffffff', { roughness: 0.35 });
    const parts = [[5.6, 0.3, 2.8, 0, 0.15, 0], [5.6, 2.0, 0.3, 0, 1.0, 1.25], [5.6, 2.0, 0.3, 0, 1.0, -1.25], [0.3, 2.0, 2.8, 2.65, 1.0, 0], [0.3, 2.0, 2.8, -2.65, 1.0, 0]];
    for (const [w, h, d, x, y, z] of parts) { const m = mesh(rbox(w, h, d, 0.12), wm); m.position.set(x, y, z); g.add(m); }
    for (const [x, z] of [[-2.4, -1.1], [2.4, -1.1], [-2.4, 1.1], [2.4, 1.1]]) { const f = mesh(sphere(0.22, 8, 6), mat('#c9a227', { metalness: 0.5 })); f.position.set(x, -0.05, z); g.add(f); }
    const water = mesh(new T.PlaneGeometry(5.0, 2.2), new T.MeshStandardMaterial({ color: '#7fc8ff', roughness: 0.1, transparent: true, opacity: 0.82 }), { cast: false }); water.rotation.x = -Math.PI / 2; water.position.y = 0.6; g.add(water);
    const duck = new T.Group(); const db = mesh(sphere(0.32, 12, 8), mat('#ffd54a')); db.scale.set(1.2, 0.8, 1); duck.add(db); const dh = mesh(sphere(0.2, 10, 8), mat('#ffd54a')); dh.position.set(0.26, 0.3, 0); duck.add(dh);
    const bk = mesh(cone(0.08, 0.22, 8), mat('#ff8a1f')); bk.rotation.z = -Math.PI / 2; bk.position.set(0.5, 0.28, 0); duck.add(bk); g.add(duck);
    g.userData = { water, duck }; return g; };
  const beachChair = () => { const g = new T.Group(); const fab = new T.MeshStandardMaterial({ map: stripeTex('#2fb5ff', '#ffffff', 6, true), roughness: 0.7, side: T.DoubleSide });
    const seat = mesh(new T.PlaneGeometry(1.6, 2.0), fab); seat.rotation.x = -Math.PI / 2 + 0.12; seat.position.set(0, 1.0, 0.3); g.add(seat);
    const back = mesh(new T.PlaneGeometry(1.6, 2.2), fab); back.rotation.x = -0.55; back.position.set(0, 1.9, -1.1); g.add(back);
    const fr = mat('#d9d2c2'); for (const s of [-1, 1]) { const a = mesh(cyl(0.06, 0.06, 2.6, 6), fr); a.rotation.x = 0.9; a.position.set(s * 0.8, 1.0, 0); g.add(a); const b = mesh(cyl(0.06, 0.06, 2.4, 6), fr); b.rotation.x = -0.9; b.position.set(s * 0.8, 1.0, -0.5); g.add(b); }
    return g; };
  const drink = () => { const g = new T.Group(); const gl = mesh(cyl(0.2, 0.15, 0.6, 14), mat('#ffffff', { transparent: true, opacity: 0.5, roughness: 0.1 })); g.add(gl); const j = mesh(cyl(0.18, 0.14, 0.45, 14), mat('#ff8a3d', { roughness: 0.2 })); j.position.y = -0.05; g.add(j);
    const st = mesh(cyl(0.025, 0.025, 0.7, 6), mat('#ff5fa2')); st.position.set(0.06, 0.3, 0); st.rotation.z = -0.2; g.add(st); const lm = mesh(cyl(0.16, 0.16, 0.04, 14), mat('#b6e35a')); lm.rotation.x = Math.PI / 2; lm.position.set(0.18, 0.25, 0); g.add(lm); return g; };
  const cashTex = canvasTex(128, 64, (x) => { x.fillStyle = '#7fbf6a'; x.fillRect(0, 0, 128, 64); x.strokeStyle = '#2e6b2a'; x.lineWidth = 5; x.strokeRect(6, 6, 116, 52); x.fillStyle = '#2e6b2a'; x.font = '900 34px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.fillText('$', 64, 45); });
  const briefcase = () => { const g = new T.Group(); const bm = mat('#5a3a22', { roughness: 0.5 }); const base = mesh(rbox(1.8, 0.3, 1.2, 0.06), bm); g.add(base);
    const lid = mesh(rbox(1.8, 1.2, 0.12, 0.06), bm); lid.position.set(0, 0.6, -0.6); lid.rotation.x = -0.25; g.add(lid);
    const cm = new T.MeshStandardMaterial({ map: cashTex, roughness: 0.8 }); for (let i = 0; i < 8; i++) { const c = mesh(box(0.38, 0.16, 0.95), cm); c.position.set(-0.68 + (i % 4) * 0.45, 0.2 + Math.floor(i / 4) * 0.12, 0); g.add(c); } return g; };
  const heartTex = canvasTex(128, 128, (x) => { x.fillStyle = '#ff3b6b'; x.beginPath(); x.moveTo(64, 112); x.bezierCurveTo(-10, 60, 20, 0, 64, 34); x.bezierCurveTo(108, 0, 138, 60, 64, 112); x.fill(); x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.ellipse(42, 42, 12, 8, -0.6, 0, 7); x.fill(); });
  const heart = (s = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const glowTex = canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(0.35, 'rgba(255,200,80,0.55)'); g.addColorStop(1, 'rgba(255,160,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const tinySun = () => { const g = new T.Group(); const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.scale.set(5.2, 5.2, 1); g.add(glow);
    const s = new T.Sprite(new T.SpriteMaterial({ map: sunTex(true), transparent: true, depthWrite: false })); s.scale.set(2.6, 2.6, 1); g.add(s); g.userData = { glow, s }; E.add(g); return g; };
  const chair = () => { const g = new T.Group(); const w = mat('#6d4426'); const s = mesh(rbox(1.3, 0.2, 1.3, 0.05), w); s.position.y = 1.3; g.add(s); const b = mesh(rbox(1.3, 1.6, 0.18, 0.05), w); b.position.set(0, 2.1, -0.6); g.add(b);
    for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) { const l = mesh(box(0.14, 1.3, 0.14), w); l.position.set(x, 0.65, z); g.add(l); } return g; };
  const book = (col = '#2f6fd6') => { const g = new T.Group(); for (const s of [-1, 1]) { const p = mesh(rbox(0.7, 0.06, 1.0, 0.02), mat(col)); p.position.x = s * 0.36; p.rotation.z = -s * 0.18; g.add(p); const pg = mesh(box(0.62, 0.05, 0.9), mat('#fffaf0')); pg.position.set(s * 0.36, 0.05, 0); pg.rotation.z = -s * 0.18; g.add(pg); } return g; };
  const sitY = 0.9;                      // a seated human's root sits this far below the seat top
  const seat = (h, top) => { h.root.position.y = top - sitY; };
  const umbrellaOn = (h, col = '#ff5fa2') => { const u = umbrella(col); u.position.set(0.95, 1.0, 0.35); u.scale.setScalar(1.25); h.body.add(u); return u; };

  // ---------------- common setups ----------------
  const HX = -6.6, HZ = 0.6;             // Huss's usual spot on the sidewalk in front of his house
  const huss = (E, o = HUSS, x = HX, z = HZ, ry = Math.PI / 2) => E.human(o, x, z, ry);
  const drizzle = (x, y, z, o = {}) => pc(Object.assign({}, DRIZ, o), x, y, z);
  const SHOP = SUNNY.PHOTO, SLIB = SUNNY.LIB, SCAF = SUNNY.CAF, SBATH = V(600, 0, 240);
  const bathSet = () => { const g = new T.Group(); g.position.copy(SBATH); const fl = mesh(new T.PlaneGeometry(30, 24), new T.MeshStandardMaterial({ map: stripeTex('#e8f4f8', '#cfe6ee', 12), roughness: 0.5 }), { cast: false }); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; g.add(fl);
    const wl = mesh(box(30, 14, 0.3), mat('#bfe3ef')); wl.position.set(0, 7, -3); g.add(wl); const tl = mesh(box(30, 4, 0.32), new T.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e6f2f6', 16), roughness: 0.4 })); tl.position.set(0, 2, -2.95); g.add(tl);
    const sh = mesh(cyl(0.06, 0.06, 1.2, 8), mat('#c9a227', { metalness: 0.6 })); sh.rotation.x = Math.PI / 2; sh.position.set(-2.2, 6.4, -2.3); g.add(sh); const hd = mesh(cyl(0.4, 0.2, 0.3, 14), mat('#c9a227', { metalness: 0.6 })); hd.position.set(-2.2, 6.3, -1.7); g.add(hd);
    const tub = bathtub(); tub.position.set(0, 0, -1.2); g.add(tub); g.userData = { tub }; E.add(g); return g; };

  // the street full of townspeople with their clouds (hook / only / dry / now)
  const STREET = [[-3.2, 9, 'walk'], [2.8, 14, 'walk'], [6.8, 4, 'idle'], [-6.6, 16, 'idle'], [6.9, 20, 'wave'], [-2.0, 24, 'walk'], [3.4, -6, 'walk'], [-6.8, -9, 'idle'], [1.2, 31, 'walk'], [6.6, -14, 'idle']];

  const shots = [
    // ================= HOOK: a street where every person has a pet cloud =================
    { at: 0, name: 'hook', enter(E, s) { day(E, 0, 10); s.cr = STREET.map(([x, z, a], i) => Object.assign(kidC(i, x, z, a === 'walk' ? (i % 2 ? 0 : Math.PI) : -Math.PI / 2 * Math.sign(x)), { a })); },
      update(E, lt, t, s) { s.cr.forEach((k) => { if (k.a === 'walk') { const dz = (k.i % 2 ? 1 : -1) * 2.6 * lt; k.h.root.position.z = k.z + dz; k.c.g.position.z = k.z + dz - (k.i % 2 ? 0.5 : -0.5); } });
        crowdUpd(E, s.cr, t, { anim: (k, t) => k.a === 'walk' ? E.A.walk(t, k.ph) : k.a === 'wave' ? E.A.wave(t, k.ph) : E.A.idle(t, k.ph), expr: 'happy' });
        E.camMove({ pos: [5.5, 5.2, 21.5], look: [1.5, 6.4, 10.5], fov: 52 }, { pos: [12, 24, 46], look: [0, 6, 10], fov: 52 }, lt / 2.0, easeInOut); s.cr.forEach((k) => lookCam(k.c)); } },
    // ================= On your tenth birthday, one floats down and picks you =================
    { at: 'pick', name: 'pick', enter(E, s) { day(E, 7, 20); s.k = E.human(TOWN(2, { scale: 0.9 }), 6.9, 22, -Math.PI / 2); hatOn(s.k, false); s.c = pc({ color: '#ffffff', size: 0.62, face: 'happy', seed: 31 }, 6.9, 30, 22); s.sp = -1; },
      update(E, lt, t, s) { const k = easeOut(clamp((lt - 0.25) / 1.9)); const y = lerp(30, kidHeight(s.k) + 2.3, k); s.c.g.position.set(6.9 + Math.sin(lt * 2) * 0.4 * (1 - k), y, 22);
        s.c.update(t); lookCam(s.c); s.c.expr(k > 0.92 ? 'love' : 'happy');
        if (k > 0.92 && s.sp < 0) { s.sp = t; sparkle(E, t, V(6.9, y - 0.6, 22), 12); }
        s.k.apply(k > 0.92 ? E.A.cheer(t) : { armRx: -30, headX: -25 + k * 18, armLx: -20 }); s.k.setExpr(k > 0.92 ? 'joy' : 'wow');
        E.camMove({ pos: [-0.5, 2.2, 26.5], look: [6.9, 9, 22], fov: 52 }, { pos: [0.2, 3.0, 25.8], look: [6.9, 6.0, 22], fov: 50 }, lt / 2.9, easeInOut);
        tag(t, W('pick', 2), '10TH\nBIRTHDAY', { color: '#ffd54a', size: 104 }); } },
    // ================= And it follows you. Forever. =================
    { at: 'forever', name: 'forever', enter(E, s) { day(E, 6, 10); s.k = E.human(TOWN(2, { scale: 0.9 }), 6.9, 16, Math.PI); s.c = pc({ color: '#ffffff', size: 0.62, face: 'happy', seed: 31 }, 6.9, 6.4, 17); },
      update(E, lt, t, s) { const z = 16 - lt * 4.6, x = 1.8 + Math.sin(lt * 4.5) * 0.9; s.k.root.position.set(x, 0, z); s.k.root.rotation.y = Math.PI + Math.cos(lt * 4.5) * 0.5; s.k.apply(E.A.run(t)); s.k.setExpr('joy');
        const lag = 0.32, zl = 16 - Math.max(0, lt - lag) * 4.6, xl = 1.8 + Math.sin(Math.max(0, lt - lag) * 4.5) * 0.9; s.c.g.position.set(xl, kidHeight(s.k) + 2.3, zl); s.c.update(t); lookCam(s.c);
        E.cam([x - 3.5, 5.0, z - 10.5], [x, 4.6, z], { fov: 50 }); } },
    // ================= Pet clouds never rain / don't thunder / just look cute (rules card) =================
    ...['rule1', 'rule2', 'rule3'].map((id, j) => ({ at: id, name: id, enter(E, s) { day(E, 0, 30); s.c = pc({ color: ['#ffffff', '#e3f1ff', '#ffe3f1'][j], size: 1.1, face: ['happy', 'sleep', 'lashes'][j], seed: 50 + j }, 0, 8.5, 30);
        s.k = E.human(TOWN(5 + j), -1.2, 30.5, 0); s.k.root.rotation.y = 0.5; },
      update(E, lt, t, s) { s.c.update(t, { bob: 0.2 }); s.k.apply(j === 0 ? { armRx: -70, armRz: 0, headX: -20 } : j === 1 ? E.A.idle(t) : E.A.wave(t)); s.k.setExpr(j === 2 ? 'joy' : 'happy');
        E.camMove({ pos: [2.8 + j * 0.6, 6.2, 41 - j], look: [0, 7.0, 30], fov: 46 }, { pos: [2.2 + j * 0.6, 6.6, 39.6 - j], look: [0, 7.2, 30], fov: 46 }, lt / 1.3, easeOut); lookCam(s.c);
        const items = ['NEVER RAIN', 'NEVER THUNDER', 'LOOK CUTE']; lbl('PET CLOUD RULES', 0.5, 0.1, { size: 70, color: '#ffd54a' });
        items.forEach((it, i) => { const t0 = S(['rule1', 'rule2', 'rule3'][i]); if (i <= j && t >= t0) lbl((i + 1) + '. ' + it, 0.13, 0.17 + i * 0.055, { size: 64, align: 'left', scale: pop(t, t0), color: i === j ? '#ffffff' : '#cfe8ff' }); }); } })),
    // ================= Maya's cloud is shaped like a unicorn =================
    { at: 'maya', name: 'maya', enter(E, s) { day(E, 7, 0); s.m = E.human(MAYA, 7.0, 0.6, -Math.PI / 2); s.u = pc({ kind: 'unicorn', color: '#ffffff', size: 0.95, face: 'lashes', seed: 3 }, 7.2, 8.0, 0.0); },
      update(E, lt, t, s) { s.u.update(t, { bob: 0.18 }); s.m.apply(E.A.wave(t)); s.m.setExpr('joy');
        E.camMove({ pos: [-5.0, 5.6, 4.6], look: [7.0, 6.6, -0.2], fov: 50 }, { pos: [-4.2, 5.7, 4.0], look: [7.0, 6.8, -0.2], fov: 50 }, lt / 1.6, easeOut); lookCam(s.u); s.u.g.rotation.y -= 0.5;
        tag(t, S('maya') + 0.05, 'MAYA', { color: '#ff7ad9' }); } },
    // ================= It flies her to school =================
    { at: 'ride', name: 'ride', enter(E, s) { day(E, 0, 0); s.u = pc({ kind: 'unicorn', color: '#ffffff', size: 1.15, face: 'lashes', seed: 3 }, 0, 11, 0); s.u.g.rotation.y = -Math.PI / 2;
        s.m = E.human(MAYA, 0, 0, 0); s.u.body.add(s.m.root); s.m.root.position.set(0, 0.55, 0); s.m.root.scale.setScalar(0.62 / 1.15); s.m.root.rotation.y = Math.PI / 2;
        s.cr = [kidC(1, -6.8, 6, Math.PI / 2, { cloud: false }), kidC(3, 6.9, 10, -Math.PI / 2, { cloud: false })]; },
      update(E, lt, t, s) { const x = 0, z = 14 - lt * 9; s.u.g.position.set(x, 11 + Math.sin(lt * 3) * 0.3, z); s.u.update(t, { bob: 0.1 }); s.m.apply(Object.assign(E.A.sit(), { armLx: -60, armRx: -60, headZ: Math.sin(t * 3) * 6 })); s.m.setExpr('joy');
        crowdUpd(E, s.cr, t, { anim: (k, t) => E.A.wave(t, k.ph), expr: 'happy' });
        E.cam([x + 5.5, 13.0, z - 9.5], [x, 12.2, z], { fov: 50 }); } },
    // ================= Theo's cloud can do backflips / two million followers =================
    ...['theo', 'fans'].map((id, j) => ({ at: id, name: id, enter(E, s) { day(E, 7, 20); s.k = E.human(THEO, 7.0, 20.6, -Math.PI / 2 + 0.3); s.ph = handR(s.k, phone(), -1.6); s.ph.rotation.set(-Math.PI / 2 + 0.4, 0, 0);
        s.c = pc({ color: '#e3f1ff', size: 0.75, face: 'smirk', seed: 12 }, 7.2, 7.6, 20.6); },
      update(E, lt, t, s) { const fl = ((lt + (j ? 0.3 : 0)) % 1.1) / 1.1; s.c.update(t); lookCam(s.c); s.c.body.rotation.x = -easeInOut(clamp(fl * 1.4)) * Math.PI * 2; s.c.g.position.y = 7.6 + Math.sin(clamp(fl * 1.4) * Math.PI) * 1.4;
        s.k.apply(j ? { armRx: -150, armRz: -20, armLx: -10, armLz: -150, headX: -10 } : { armRx: -150, armRz: -25, headX: -18 }); s.k.setExpr(j ? 'joy' : 'happy');
        if (j === 0) E.camMove({ pos: [-2.2, 5.0, 25.2], look: [7.0, 6.2, 20.6], fov: 48 }, { pos: [-1.6, 5.2, 24.4], look: [7.0, 6.4, 20.6], fov: 48 }, lt / 1.3, easeOut);
        else E.cam([-1.0, 4.2, 22.6], [7.0, 5.6, 20.6], { fov: 46 });
        if (j === 0) tag(t, S('theo') + 0.05, 'THEO', { color: '#4fd1c5' });
        else { tag(t, W('fans', 2), '2,000,000', { color: '#ffffff', bg: '#ff3b5c', size: 96, y: 0.14, stroke: false }); tag(t, W('fans', 3), 'FOLLOWERS', { y: 0.2, size: 70, color: '#ffffff' }); } } })),
    // ================= My grandma's cloud knits sweaters. Out of itself. It's getting very small. =================
    ...['gma', 'itself', 'small'].map((id, j) => ({ at: id, name: id, enter(E, s) { day(E, -8, 20); s.ch = E.add(rockChair()); s.ch.position.set(-7.6, 0, 20); s.ch.rotation.y = Math.PI / 2;
        s.g = E.human(GRANDMA, -7.6, 20, Math.PI / 2); seat(s.g, 1.62);
        const size = [1.15, 1.0, 0.34][j]; s.c = pc({ color: '#fff7fb', size, face: ['happy', 'strain', 'sad'][j], seed: 21 }, -5.6, j === 2 ? 6.2 : 7.4, 20.4);
        s.n = needles(); s.n.position.set(0, -1.15, 0.9); s.c.g.add(s.n);
        s.sw = sweater('#fff7fb'); s.sw.scale.setScalar([0.75, 0.85, 1.25][j]);
        if (j < 2) { s.sw.position.set(-5.6, 7.4 - 2.6, 20.6); E.add(s.sw); s.y = E.add(yarn([V(-5.9, 7.0, 20.9), V(-6.2, 5.6, 21.4), V(-5.7, 5.6, 20.8)])); }
        else { handL(s.g, s.sw, -1.5); s.sw.rotation.set(Math.PI / 2, Math.PI, 0); s.sw.position.set(0.9, -1.6, 0.6); } },
      update(E, lt, t, s) { const rock = Math.sin(t * 2.4) * 0.08; s.ch.rotation.z = rock; s.g.root.rotation.z = rock;
        s.g.apply(j < 2 ? Object.assign(E.A.sit(), { armLx: -70, armRx: -70, headX: -12 }) : Object.assign(E.A.sit(), { armLx: -150, armLz: -30, armRx: -150, armRz: 30 })); s.g.setExpr(j === 2 ? 'joy' : 'happy');
        s.c.update(t, { bob: 0.08 }); lookCam(s.c); s.n.rotation.z = Math.sin(t * 16) * 0.25; s.n.children.forEach((n, i) => { n.rotation.x = Math.sin(t * 16 + i * 3) * 0.2; });
        if (j === 1) { s.c.g.scale.setScalar(1.0 - lt * 0.08); s.c.body.position.x = Math.sin(t * 30) * 0.03; }
        if (j === 0) E.camMove({ pos: [1.2, 5.5, 26.5], look: [-6.4, 5.4, 20.2], fov: 50 }, { pos: [0.4, 5.6, 25.2], look: [-6.4, 5.6, 20.2], fov: 50 }, lt / 1.6, easeOut);
        else if (j === 1) E.camMove({ pos: [-1.4, 7.0, 24.2], look: [-5.8, 6.6, 20.5], fov: 42 }, { pos: [-1.9, 7.0, 23.4], look: [-5.8, 6.6, 20.5], fov: 40 }, lt / 0.9, easeOut);
        else E.camMove({ pos: [0.8, 4.4, 24.4], look: [-6.8, 4.6, 20.2], fov: 50 }, { pos: [0.2, 4.4, 23.6], look: [-6.8, 4.6, 20.2], fov: 50 }, lt / 1.1, easeOut);
        if (j === 0) tag(t, S('gma') + 0.1, 'GRANDMA', { color: '#ffb3d1' }); } })),
    // ================= The mayor's cloud is pure gold / it rains money every Friday / don't ask me how =================
    ...['mayor', 'coins', 'ask'].map((id, j) => ({ at: id, name: id, enter(E, s) { day(E, 0, -52); s.ch = E.add(cityHall()); s.m = E.human(MAYOR, 0, -51.6, 0);
        s.c = pc({ color: '#ffcf3a', size: 1.9, face: 'smirk', seed: 5 }, 0, 12.5, -52.8); s.c.mat.metalness = 0.55; s.c.mat.roughness = 0.35; s.c.mat.emissive.set('#c98a00'); s.c.mat.emissiveIntensity = 0.35;
        s.coins = []; if (j >= 1) for (let i = 0; i < 46; i++) { const c = E.add(coin()); s.coins.push(c); }
        s.pile = E.add(mesh(new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), coinMat, { cast: false })); s.pile.position.set(0, 0, -51.4); s.pile.scale.set(0.01, 0.01, 0.01);
        if (j === 2) { s.cn = handR(s.m, coin(), -1.7); s.cn.rotation.set(Math.PI / 2, 0, 0); } s.gl = -1; },
      update(E, lt, t, s) { s.c.update(t, { bob: 0.15 }); lookCam(s.c);
        if (j === 0) { s.m.apply({ armLz: -100, armRz: 100, headX: -10 }); s.m.setExpr('joy'); if (s.gl < 0 && lt > 0.3) { s.gl = t; sparkle(E, t, V(0, 12.5, -51), 14, '#fff3a0'); }
          E.camMove({ pos: [4.5, 2.2, -36], look: [0, 8.5, -54], fov: 54 }, { pos: [3.4, 2.6, -38], look: [0, 8.8, -54], fov: 54 }, lt / 1.9, easeOut); tag(t, S('mayor') + 0.3, 'MAYOR', { color: '#ffd54a' }); }
        else if (j === 1) { s.m.apply(E.A.cheer(t)); s.m.setExpr('joy'); const pk = clamp(lt / 1.5);
          s.coins.forEach((c, i) => { const R = rng(i + 3), ph = (R() + lt * (1.1 + R() * 0.5)) % 1, a = R() * 6.28, r = R() * 2.6; c.position.set(Math.cos(a) * r, 11.2 - ph * 11.2, -52.4 + Math.sin(a) * r * 0.6); c.rotation.set(t * 6 + i, t * 3, i); });
          s.pile.scale.set(0.4 + pk * 2.0, 0.2 + pk * 0.9, 0.4 + pk * 2.0);
          E.camMove({ pos: [3.0, 3.4, -41.5], look: [0, 5.2, -52], fov: 52 }, { pos: [2.2, 3.6, -43], look: [0, 5.4, -52], fov: 52 }, lt / 1.5, easeOut); tag(t, S('coins') + 0.1, 'FRIDAY', { color: '#ffd54a', bg: '#1b5e20', stroke: false, size: 90 }); }
        else { s.m.apply({ armRx: -125, armRz: -30, headX: 6 }); s.m.setExpr(Math.floor(lt * 6) % 2 ? 'joy' : 'happy'); s.pile.scale.set(2.4, 1.1, 2.4);
          s.coins.forEach((c, i) => { const R = rng(i + 3), ph = (R() + lt * 1.2) % 1, a = R() * 6.28, r = R() * 2.6; c.position.set(Math.cos(a) * r, 11.2 - ph * 11.2, -52.4 + Math.sin(a) * r * 0.6); c.rotation.set(t * 6 + i, t * 3, i); });
          E.cam([1.4, 5.8, -46.4], [0, 5.3, -51.6], { fov: 40 }); } } })),
    // ================= My name is Huss =================
    { at: 'name', name: 'name', enter(E, s) { day(E, -7, 0); s.h = huss(E); },
      update(E, lt, t, s) { s.h.apply(E.A.wave(t)); s.h.setExpr('joy'); E.camMove({ pos: [1.8, 4.6, 5.6], look: [-6.6, 4.2, 0.6], fov: 46 }, { pos: [0.4, 4.5, 4.4], look: [-6.6, 4.3, 0.6], fov: 44 }, lt / 0.9, easeOut);
        tag(t, S('name') + 0.05, 'HUSS', { color: '#7ee081', size: 150 }); } },
    // ================= On my tenth birthday, a cloud came down for me too =================
    { at: 'mybday', name: 'mybday', enter(E, s) { day(E, -7, 0); s.h = huss(E); hatOn(s.h, true); s.tb = E.add(table(2.2)); s.tb.position.set(-4.6, 0, 0.6); s.tb.rotation.y = Math.PI / 2;
        s.ck = E.add(cake()); s.ck.position.set(-4.6, 2.2, 0.6); s.c = drizzle(-6.4, 30, 0.6, { face: 'smirk' }); s.sp = -1; },
      update(E, lt, t, s) { const k = easeOut(clamp((lt - 0.3) / 2.0)); s.c.g.position.set(-6.4 + Math.sin(lt * 2) * 0.5 * (1 - k), lerp(34, 8.2, k), 0.6); s.c.update(t); lookCam(s.c);
        s.h.apply(k > 0.85 ? E.A.cheer(t) : { armRx: -40, armLx: -40, headX: -25 }); s.h.setExpr(k > 0.85 ? 'joy' : 'wow');
        if (k > 0.85 && s.sp < 0) { s.sp = t; sparkle(E, t, V(-6.4, 7.6, 0.6), 10); }
        s.ck.userData.flames.forEach((f, i) => { f.scale.y = 1.4 + Math.sin(t * 20 + i) * 0.3; });
        E.camMove({ pos: [2.6, 2.4, 5.6], look: [-6.0, 7.5, 0.6], fov: 54 }, { pos: [3.0, 3.2, 5.0], look: [-6.0, 5.2, 0.6], fov: 52 }, lt / 2.3, easeInOut);
        tag(t, W('mybday', 2), '10TH\nBIRTHDAY', { color: '#ffd54a', size: 104 }); } },
    // ================= It was tiny. And grey. =================
    { at: 'tiny', name: 'tiny', enter(E, s) { day(E, -7, 0); s.h = huss(E); hatOn(s.h, true); s.c = drizzle(-5.0, 4.9, 0.6, { size: 0.55, face: 'grumpy' }); },
      update(E, lt, t, s) { s.c.update(t); lookCam(s.c); s.c.g.position.x = -5.0 + Math.sin(t * 3) * 0.05; s.h.apply({ headX: 4, armLx: -10, armRx: -10 }); s.h.setExpr(lt < 0.5 ? 'happy' : 'unimpressed');
        E.camMove({ pos: [-2.4, 5.0, 6.4], look: [-5.6, 4.6, 0.6], fov: 40 }, { pos: [-2.6, 5.0, 5.6], look: [-5.6, 4.6, 0.6], fov: 38 }, lt / 1.0, easeOut);
        tag(t, W('tiny', 2), 'TINY', { y: 0.14, color: '#ffffff', size: 90 }); tag(t, W('tiny', 4), 'GREY', { y: 0.2, color: '#b8c0cc', size: 90 }); } },
    // ================= And it rained. =================
    { at: 'rains', name: 'rains', enter(E, s) { day(E, -7, 0); s.h = huss(E); hatOn(s.h, true); s.c = drizzle(HX, 7.2, HZ, { face: 'grumpy' }); s.tb = E.add(table(2.2)); s.tb.position.set(-4.6, 0, 0.6); s.tb.rotation.y = Math.PI / 2;
        s.ck = E.add(cake()); s.ck.position.set(-4.6, 2.2, 0.6); s.out = -1; },
      update(E, lt, t, s) { const r = clamp(lt / 0.3); s.c.update(t, { rain: r, len: 7.0 }); lookCam(s.c); s.h.apply({ armLx: -20, armRx: -20, headX: -10 }); s.h.setExpr(lt < 0.2 ? 'unimpressed' : 'shocked');
        if (lt > 0.35) { s.ck.userData.flames.forEach((f) => { f.visible = false; }); if (s.out < 0) { s.out = t; steam(E, t, V(-4.6, 3.6, 0.6), 4, { size: 0.5, color: '#9aa0aa', life: 1.0 }); } }
        E.cam([-0.2, 4.8, 8.6], [-5.6, 4.8, 0.6], { fov: 50 }); } },
    // ================= Only on me (wide: everybody dry, one rain column) =================
    { at: 'only', name: 'only', enter(E, s) { day(E, -4, 2); s.h = huss(E, HUSS, -3.4, 2.0, 0); s.c = drizzle(-3.4, 7.2, 2.0); s.cr = STREET.slice(0, 8).map(([x, z], i) => kidC(i, x, z + 3, faceTo(x, z + 3, -3.4, 2))); },
      update(E, lt, t, s) { s.c.update(t, { rain: 1, len: 7.0 }); lookCam(s.c); s.h.apply(E.A.idle(t)); s.h.setExpr('sad'); crowdUpd(E, s.cr, t, { anim: (k, t) => E.A.laughPoint(t, k.ph), expr: 'laugh' });
        E.camMove({ pos: [-3.4, 9, 13], look: [-3.4, 4, 2], fov: 50 }, { pos: [-3.4, 18, 20], look: [-3.4, 3, 4], fov: 50 }, lt / 0.9, easeOut); s.cr.forEach((k) => lookCam(k.c)); } },
    // ================= Every single day (walking to school in his own rain) =================
    { at: 'every', name: 'every', enter(E, s) { day(E, -6, 0); s.h = huss(E, HUSS, -6.6, 14, Math.PI); s.c = drizzle(-6.6, 7.2, 14); },
      update(E, lt, t, s) { const z = 14 - lt * 3.0; s.h.root.position.z = z; s.h.apply(E.A.walk(t, 0, 0.8)); s.h.setExpr('sad'); s.c.g.position.z = z + 0.2; s.c.update(t, { rain: 1, len: 7 }); lookCam(s.c);
        E.cam([0.2, 4.6, z - 9.5], [-6.6, 4.4, z], { fov: 48 });
        const ws = L('every').words; const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY']; let d = 0; ws.forEach((w, i) => { if (t >= w.s) d = i; }); lbl(days[Math.min(d, 2)], 0.5, 0.16, { size: 100, color: '#cfe8ff', scale: pop(t, ws[Math.min(d, ws.length - 1)].s, 0.15) }); } },
    // ================= It rained on my school photo (flash + polaroid) =================
    { at: 'photo', name: 'photo', noCaption: false, enter(E, s) { day(E, 600, 0); s.h = E.human(HUSS, 600, -2.5, 0); seat(s.h, 2.35); s.c = drizzle(600, 7.4, -2.5, { face: 'smirk' }); },
      update(E, lt, t, s) { s.c.update(t, { rain: 1, len: 7.4 }); lookCam(s.c); s.h.apply(Object.assign(E.A.sit(), { armLx: -30, armRx: -30 })); s.h.setExpr('happy');
        E.cam([600, 4.2, 6.4], [600, 4.6, -2.5], { fov: 44 }); const tf = W('photo', 4) - S('photo');
        if (lt > tf) { const k = clamp((lt - tf) / 0.6); E.overlay.flash = Math.max(0, 1 - (lt - tf) * 5); E.overlay.photo = k; E.overlay.photoDev = clamp((lt - tf) / 0.5); E.overlay.photoText = 'PICTURE DAY'; } } },
    // ================= It thundered in the library =================
    { at: 'lib', name: 'lib', enter(E, s) { day(E, 600, 80); s.ch = E.add(chair()); s.ch.position.set(600, 0, 83.9); s.h = E.human(HUSS, 600, 83.9, Math.PI); seat(s.h, 1.4);
        s.bk = handL(s.h, book('#2f6fd6'), -1.6); s.c = drizzle(600, 8.0, 83.2, { face: 'angry' }); s.k2 = E.human(TOWN(4), 604.6, 83.6, -Math.PI / 2 - 0.4); s.k3 = E.human(TOWN(6), 595.6, 83.6, Math.PI / 2 + 0.4); },
      update(E, lt, t, s) { const tb = W('lib', 1) - S('lib'), hit = lt > tb; s.c.update(t, { rain: 1, len: 7.6 }); lookCam(s.c); s.c.bolt.visible = hit && (Math.floor(lt * 14) % 3 !== 0) && lt < tb + 0.7;
        s.h.apply(Object.assign(E.A.sit(), { armLx: -70, armRx: -70, headX: 10 })); s.h.setExpr(hit ? 'shocked' : 'unimpressed');
        [s.k2, s.k3].forEach((k, i) => { k.apply(hit ? Object.assign(E.A.panic(t, i), { bob: 0.4 * Math.max(0, Math.sin(clamp((lt - tb) * 3) * Math.PI)) }) : E.A.idle(t, i)); k.setExpr(hit ? 'scared' : 'happy'); });
        C.fallen.forEach((b, i) => { const k = clamp((lt - tb - i * 0.05) / 0.6); b.visible = hit; const sx = [-9, 0, 9][i % 3] + (i - 3) * 0.6; b.position.set(sx, lerp(9 - (i % 3) * 2, 0.3, easeIn(k)), lerp(-6.4, -4 + (i % 4), k)); b.rotation.set(k * 4 + i, i, k * 3); });
        if (hit) { E.overlay.flash = Math.max(0, 0.7 - (lt - tb) * 2.5); E.overlay.flashColor = '#fff6c2'; }
        E.cam([600 + (hit ? Math.sin(t * 60) * 0.12 : 0), 6.2, 95.5], [600, 5.0, 82], { fov: 50 }); } },
    // ================= Quiet, please! =================
    { at: 'shush', name: 'shush', enter(E, s) { day(E, 600, 80); s.l = E.human(LIBR, 603.5, 79.5, -0.5); },
      update(E, lt, t, s) { s.l.apply({ armRx: -128, armRz: -52, headX: 4, armLx: -60, armLz: 10, lean: 4 }); E.talk(s.l, 'shush', t, 'angry');
        E.camMove({ pos: [599.6, 6.8, 90.0], look: [603.2, 5.6, 79.5], fov: 46 }, { pos: [600.2, 6.6, 88.6], look: [603.2, 5.4, 79.5], fov: 46 }, lt / 1.2, easeOut); } },
    // ================= At lunch, it kept refilling my soup =================
    { at: 'soup', name: 'soup', enter(E, s) { day(E, 600, 160); s.h = E.human(HUSS, 600.3, 167.3, Math.PI); seat(s.h, 1.5); s.c = drizzle(600.3, 8.2, 166.0, { face: 'happy' });
        s.ov = E.add(mesh(new T.CircleGeometry(1, 28), mat('#e8a33d', { roughness: 0.2 }), { cast: false })); s.ov.rotation.x = -Math.PI / 2; s.ov.position.set(600.3, 2.67, 165.8); s.ov.scale.setScalar(0.01);
        s.sp = handR(s.h, mesh(cyl(0.05, 0.05, 1.0, 6), mat('#cfd6de', { metalness: 0.7, roughness: 0.25 })), -1.6); },
      update(E, lt, t, s) { const k = clamp(lt / 1.4); s.c.update(t, { rain: 1, len: 5.4 }); lookCam(s.c); C.soup.position.y = 0.42 + k * 0.16; s.ov.scale.setScalar(0.3 + k * 1.6);
        s.h.apply(Object.assign(E.A.sit(), { armRx: -80, armLx: -40, headX: 4 })); s.h.setExpr('unimpressed');
        E.camMove({ pos: [602.4, 4.8, 160.2], look: [600.3, 3.6, 166.6], fov: 46 }, { pos: [601.9, 4.6, 161.2], look: [600.3, 3.5, 166.6], fov: 44 }, lt / 1.5, easeOut); } },
    // ================= "Look at Huss! He brought his own weather!" =================
    { at: 'bully', name: 'bully', enter(E, s) { day(E, 600, 160); s.b = E.human(BULLY, 606.5, 166.2, faceTo(606.5, 166.2, 600.3, 167.3)); s.h = E.human(HUSS, 600.3, 167.3, Math.PI); seat(s.h, 1.5); s.c = drizzle(600.3, 8.2, 166.0); },
      update(E, lt, t, s) { s.b.apply(E.A.laughPoint(t)); E.talk(s.b, 'bully', t, 'laugh'); s.c.update(t, { rain: 1, len: 5.4 }); lookCam(s.c); s.h.apply(Object.assign(E.A.sit(), { armRx: -80, armLx: -40 })); s.h.setExpr('sad');
        E.camMove({ pos: [601.4, 5.6, 169.8], look: [606.2, 4.2, 166.2], fov: 48 }, { pos: [601.9, 5.5, 169.4], look: [606.2, 4.2, 166.2], fov: 46 }, lt / 1.3, easeOut); } },
    // ================= Everyone laughed. They called me Puddle. =================
    { at: 'laughed', name: 'laughed', enter(E, s) { day(E, 600, 160); s.h = E.human(HUSS, 600.3, 167.3, Math.PI); seat(s.h, 1.5); s.c = drizzle(600.3, 8.2, 166.0);
        s.cr = [[592, 162], [594, 161], [606, 162], [608, 161.5], [595, 170], [605, 170.5], [600, 157.5], [597.5, 158]].map(([x, z], i) => { const k = E.human(TOWN(i), x, z, faceTo(x, z, 600.3, 167.3)); return { h: k, ph: i * 0.3 }; }); },
      update(E, lt, t, s) { s.c.update(t, { rain: 1, len: 5.4 }); lookCam(s.c); s.h.apply(Object.assign(E.A.sit(), { armRx: -80, armLx: -40 })); s.h.setExpr('sad');
        s.cr.forEach((k) => { k.h.apply(E.A.laughPoint(t, k.ph)); k.h.setExpr('laugh'); });
        E.camMove({ pos: [600.3, 8.5, 179], look: [600.3, 3.6, 165], fov: 50 }, { pos: [600.3, 13, 183], look: [600.3, 3.0, 165], fov: 50 }, lt / 0.9, easeOut); } },
    { at: 'puddle', name: 'puddle', enter(E, s) { day(E, 600, 160); s.h = E.human(HUSS, 600.3, 167.3, Math.PI); seat(s.h, 1.5); s.c = drizzle(600.3, 8.2, 166.0); },
      update(E, lt, t, s) { s.c.update(t, { rain: 1, len: 5.4 }); lookCam(s.c); s.h.apply(Object.assign(E.A.sit(), { armRx: -80, armLx: -40, headX: -6 })); s.h.setExpr('cry');
        E.cam([600.3, 4.3, 161.4], [600.3, 4.0, 167.3], { fov: 38 }); if (Math.floor(lt * 5) % 3 === 0) E.breath(t, E.headPos(s.h, -0.4), V(0, -1, 0.5), { size: 0.12, life: 0.4, spread: 0.3, rise: -1.5, color: '#9fd3ff', opacity: 0.9 });
        tag(t, W('puddle', 3), 'PUDDLE', { color: '#ffffff', bg: '#2f86d6', stroke: false, size: 120, rot: -4 }); } },
    // ================= At home, I had to sleep in the bathtub =================
    { at: 'bath', name: 'bath', enter(E, s) { day(E, 600, 240); s.set = bathSet(); s.h = E.human(HUSS, 600 + 0.6, 240 - 1.2, Math.PI / 2 + 0.2); s.h.root.position.y = -0.7; s.c = drizzle(600.3, 6.6, 238.8, { face: 'sleep' }); },
      update(E, lt, t, s) { const tub = s.set.userData.tub.userData; const k = clamp(lt / 1.6); tub.water.position.y = 0.6 + k * 1.0; tub.duck.position.set(-1.2 + Math.sin(t) * 0.4, 0.66 + k * 1.0, 0.3); tub.duck.rotation.y = t * 0.6;
        s.c.update(t, { rain: 0.6, len: 5.0 }); lookCam(s.c); s.h.apply({ legLx: -80, legRx: -80, lean: -34, armLz: -62, armRz: 62, headX: 6 }); s.h.setExpr('sleep');
        if (Math.floor(t * 1.5) % 2 === 0) lbl('Z', 0.66 + Math.sin(t * 2) * 0.02, 0.3 - (t * 0.08 % 0.08), { size: 70, color: '#ffffff', alpha: 0.85 });
        E.camMove({ pos: [605.8, 6.4, 246.2], look: [600.0, 3.6, 238.8], fov: 50 }, { pos: [605.2, 6.2, 245.4], look: [600.0, 3.6, 238.8], fov: 48 }, lt / 1.8, easeOut); } },
    // ================= I tried an umbrella. It rained sideways. =================
    ...['umb', 'side'].map((id, j) => ({ at: id, name: id, enter(E, s) { day(E, -6, 0); s.h = huss(E, HUSS, HX, HZ, Math.PI / 2 + 0.35); s.u = umbrellaOn(s.h); s.c = drizzle(HX + 0.2, 8.4, HZ, { face: j ? 'smirk' : 'grumpy' }); },
      update(E, lt, t, s) { const k = j ? easeOut(clamp(lt / 0.35)) : 0; s.c.rain.rotation.z = k * 1.2; s.c.g.position.z = HZ + k * 2.3; s.c.g.position.y = 8.4 - k * 2.2;
        s.c.update(t, { rain: 1, len: j ? 3.6 : 5.4 }); lookCam(s.c); s.h.apply({ armRx: -100, armRz: -8, armLx: -10, headX: j ? 8 : -10, headY: j ? 25 : 0 }); s.h.setExpr(j ? 'shocked' : 'smirk');
        if (j) s.h.root.rotation.z = Math.sin(t * 30) * 0.02;
        E.camMove({ pos: [4.6, 5.6, 2.2], look: [-6.6, 5.6, 1.6], fov: 50 }, { pos: [3.8, 5.6, 2.2], look: [-6.6, 5.6, 1.6], fov: 50 }, lt / 1.0, easeOut); } })),
    // ================= I tried running away. Clouds are faster than you think. =================
    { at: 'ran', name: 'ran', enter(E, s) { day(E, -6, -10); s.h = huss(E, HUSS, -6.6, 6, Math.PI); s.c = drizzle(-6.6, 7.2, 6.4, { face: 'shock' }); },
      update(E, lt, t, s) { const z = 6 - lt * 9.5; s.h.root.position.z = z; s.h.apply(E.A.run(t)); s.h.setExpr('joy'); s.h.head.rotation.y = lt > 0.4 ? 0.9 : 0;
        s.c.g.position.z = 6.4 - lt * 2.0; s.c.update(t, { rain: 1, len: 7 }); lookCam(s.c);
        E.cam([0.8, 4.2, z - 9], [-6.6, 4.0, z + 1.5], { fov: 50 }); } },
    { at: 'fast', name: 'fast', enter(E, s) { day(E, -6, -14); s.h = huss(E, HUSS, -6.6, -6, Math.PI); s.c = drizzle(-6.6, 7.2, 5, { face: 'smirk' }); s.wh = -1; },
      update(E, lt, t, s) { const stop = clamp((lt - 0.35) / 0.4), z = -6 - lt * 9.5 * (1 - stop) - 0.35 * 9.5 * stop; s.h.root.position.z = Math.min(z, -6 - 0.35 * 9.5 * clamp(lt / 0.35));
        const hz = s.h.root.position.z; const k = easeIn(clamp(lt / 0.5)); s.c.g.position.z = lerp(5, hz - 0.2, k); s.c.update(t, { rain: k > 0.9 ? 1 : 0, len: 7 }); lookCam(s.c);
        if (k > 0.2 && k < 0.98 && s.wh < 0) { s.wh = t; E.breath(t, s.c.g.position.clone(), V(0, 0, 1), { size: 1.5, life: 0.6, spread: 1, rise: 0, color: '#ffffff', opacity: 0.6 }); }
        E.overlay.speed = k < 0.95 ? 0.7 : 0; s.h.apply(stop > 0.5 ? E.A.facepalm() : E.A.run(t)); s.h.setExpr(stop > 0.5 ? 'unimpressed' : 'joy');
        E.cam([0.8, 4.4, hz - 9.5], [-6.6, 4.6, hz + 0.5], { fov: 50 }); } },
    // ================= So I gave up and named him Drizzle =================
    { at: 'named', name: 'named', enter(E, s) { day(E, -6, 0); s.h = huss(E, HUSS, -5.3, 0.6, Math.PI / 2 - 0.3); seat(s.h, 0.3); s.c = drizzle(-3.6, 5.2, 0.9, { face: 'grumpy', size: 0.7 }); },
      update(E, lt, t, s) { const tn = W('named', 7) - S('named'); s.c.update(t, { rain: 0.45, len: 5.0 }); lookCam(s.c); s.c.expr(lt > tn ? 'happy' : 'grumpy');
        s.h.apply(Object.assign(E.A.sit(), { armLx: -50, armRx: -50, headY: 30, headX: -12 })); s.h.setExpr(lt > tn ? 'happy' : 'sad');
        E.camMove({ pos: [2.4, 3.6, 8.0], look: [-4.4, 3.4, 0.8], fov: 44 }, { pos: [1.6, 3.8, 7.0], look: [-4.4, 3.6, 0.8], fov: 42 }, lt / 1.6, easeOut);
        tag(t, W('named', 7), 'DRIZZLE', { color: '#ffffff', bg: '#5f7fa8', stroke: false, size: 110 }); } },
    // ================= Then came the heat wave. A hundred and twenty degrees. =================
    { at: 'heat', name: 'heat', enter(E, s) { heat(E, 0, 0); s.cr = [kidC(1, 6.6, -2, -Math.PI / 2, { cloud: false }), kidC(4, -6.8, 6, Math.PI / 2, { cloud: false })]; },
      update(E, lt, t, s) { crowdUpd(E, s.cr, t, { anim: (k, t) => ({ armRx: -150, armRz: -25, headX: -25 }), expr: 'scared' }); E.overlay.heat = 0.35 + lt * 0.3;
        E.camMove({ pos: [0, 4, 18], look: [0, 6, 0], fov: 55 }, { pos: [0, 3.2, 16], look: [14, 60, -80], fov: 55 }, lt / 1.1, easeInOut); } },
    { at: 'deg', name: 'deg', enter(E, s) { heat(E, 6, -6); s.th = E.add(thermometer()); s.th.position.copy(SUNNY.THERMO); s.th.rotation.y = -Math.PI / 2; s.pop = -1; },
      update(E, lt, t, s) { const k = clamp(lt / 1.0); s.th.userData.level(0.45 + k * 0.6); const cap = s.th.userData.cap; E.overlay.heat = 0.6;
        if (k >= 1) { const u = lt - 1.0; cap.position.set(-0.3, 8.9 + u * 9 - u * u * 6, 0.25 + u * 2); cap.rotation.x = u * 9; steam(E, t, V(6.6, 9.4, -6.3), 1, { size: 0.6 }); } else { cap.position.set(-0.3, 8.9, 0.25); cap.rotation.x = 0; }
        E.camMove({ pos: [-1.2, 5.4, -4.8], look: [6.6, 6.0, -6], fov: 50 }, { pos: [-0.6, 7.6, -5.2], look: [6.6, 7.6, -6], fov: 46 }, lt / 1.3, easeOut);
        tag(t, W('deg', 1), '120°F', { color: '#ff3b2f', size: 150 }); } },
    // ================= The sidewalk was frying eggs =================
    { at: 'eggs', name: 'eggs', enter(E, s) { heat(E, -6, 4); s.eggs = [0, 1, 2].map((i) => { const e = E.add(egg()); e.position.set(-7.4 + i * 1.2, 4.5, 1.8 + (i % 2) * 0.8); return e; }); s.sz = [-1, -1, -1]; },
      update(E, lt, t, s) { E.overlay.heat = 0.55; s.eggs.forEach((e, i) => { const t0 = 0.12 + i * 0.42, u = lt - t0, d = e.userData;
          if (u < 0) { e.position.y = 4.5; d.shell.visible = true; d.wht.visible = d.yk.visible = false; return; }
          const y = Math.max(0.03, 4.5 - 0.5 * 30 * u * u); e.position.y = y; const land = y <= 0.03;
          d.shell.visible = !land; d.wht.visible = d.yk.visible = land; if (land) { const k = clamp((u - Math.sqrt(4.5 / 15)) / 0.3); d.wht.scale.setScalar(0.3 + k * 0.7 + Math.sin(t * 30) * 0.01); if (Math.floor(t * 8 + i) % 3 === 0) steam(E, t, V(e.position.x, 0.4, e.position.z), 1, { size: 0.5, life: 0.9 }); } });
        E.camMove({ pos: [-3.2, 3.0, 6.6], look: [-6.2, 0.6, 2.2], fov: 50 }, { pos: [-3.6, 2.6, 5.8], look: [-6.2, 0.5, 2.2], fov: 48 }, lt / 2.1, easeOut); } },
    // ================= The ice cream truck melted. The whole truck. =================
    ...['truck', 'truck2'].map((id, j) => ({ at: id, name: id, enter(E, s) { heat(E, -2, 16); s.tr = E.add(iceTruck()); s.tr.position.copy(SUNNY.TRUCK); },
      update(E, lt, t, s) { E.overlay.heat = 0.55; const u = s.tr.userData; const k = j ? 1 : clamp(lt / 1.2); u.melt(j ? 1 : k * 0.95);
        const m = j ? easeOut(clamp(lt / 0.6)) : 0; s.tr.scale.set(1 + m * 0.3, 1 - m * 0.6 + Math.sin(t * 9) * 0.02 * m, 1 + m * 0.12); s.tr.rotation.z = m * 0.08; u.puddle.scale.set(4.5 + m * 6, 6.5 + m * 4, 1); u.puddle.position.y = 0.05 / Math.max(0.3, 1 - m * 0.55);
        if (Math.floor(t * 6) % 2 === 0) steam(E, t, V(-2.6, 7 - m * 3, 15), 1, { size: 0.8 });
        if (j === 0) E.camMove({ pos: [7.6, 6.2, 24.5], look: [-2.6, 5.2, 14.5], fov: 48 }, { pos: [7.0, 6.0, 23.4], look: [-2.6, 5.0, 14.5], fov: 48 }, lt / 1.3, easeOut);
        else E.cam([9.6, 6.8, 21.0], [-2.6, 2.0, 15.5], { fov: 50 }); } })),
    // ================= Maya's unicorn shrank into a pony =================
    { at: 'pony', name: 'pony', enter(E, s) { heat(E, 7, 0); s.m = E.human(MAYA, 7.0, 0.6, -Math.PI / 2); s.u = pc({ kind: 'unicorn', color: '#ffffff', size: 0.95, face: 'sad', seed: 3 }, 7.2, 7.8, 0.0); },
      update(E, lt, t, s) { E.overlay.heat = 0.5; const k = easeInOut(clamp((lt - 0.2) / 1.2)); s.u.g.scale.setScalar(lerp(0.95, 0.4, k)); s.u.g.position.y = lerp(7.8, 6.4, k); s.u.update(t, { bob: 0.1 }); lookCam(s.u); s.u.g.rotation.y -= 0.5;
        if (Math.floor(t * 5) % 2 === 0) steam(E, t, V(7.2, s.u.g.position.y + 0.6, 0), 1, { size: 0.6 }); s.m.apply({ armLx: -40, armRx: -40, headX: -20 }); s.m.setExpr('sad');
        E.cam([-2.6, 4.9, 4.4], [7.0, 5.6, 0.4], { fov: 48 }); } },
    // ================= Theo's cloud did one last backflip... and evaporated =================
    ...['flip', 'gone'].map((id, j) => ({ at: id, name: id, enter(E, s) { heat(E, 7, 20); s.k = E.human(THEO, 7.0, 20.6, -Math.PI / 2 + 0.3); s.ph = handR(s.k, phone(), -1.6); s.ph.rotation.set(-Math.PI / 2 + 0.4, 0, 0);
        s.c = pc({ color: '#e3f1ff', size: 0.75, face: j ? 'shock' : 'strain', seed: 12 }, 7.2, 7.6, 20.6); s.st = -1; },
      update(E, lt, t, s) { E.overlay.heat = 0.5; s.c.update(t, { bob: 0.05 }); lookCam(s.c);
        if (j === 0) { const fl = easeInOut(clamp((lt - 0.2) / 1.4)); s.c.body.rotation.x = -fl * Math.PI * 2; s.c.g.position.y = 7.6 + Math.sin(fl * Math.PI) * 0.8; s.k.apply({ armRx: -150, armRz: -25, headX: -18 }); s.k.setExpr('wow');
          E.camMove({ pos: [-1.6, 5.4, 25.0], look: [7.0, 6.6, 20.6], fov: 48 }, { pos: [-1.0, 5.6, 24.2], look: [7.0, 6.8, 20.6], fov: 46 }, lt / 1.7, easeOut); }
        else { const k = clamp(lt / 0.45); s.c.g.scale.setScalar(0.75 * (1 - easeIn(k))); s.c.g.visible = k < 1; if (s.st < 0) { s.st = t; steam(E, t, V(7.2, 7.6, 20.6), 8, { size: 1.8, life: 1.6 }); }
          s.k.apply({ armRx: -60, armRz: -25, armLx: -60, headX: -20 }); s.k.setExpr('shocked'); E.cam([-0.4, 5.0, 23.4], [7.0, 6.2, 20.6], { fov: 46 }); } } })),
    // ================= Grandma finally finished her sweater =================
    { at: 'sweater', name: 'sweater', enter(E, s) { heat(E, -8, 20); s.ch = E.add(rockChair()); s.ch.position.set(-7.6, 0, 20); s.ch.rotation.y = Math.PI / 2; s.g = E.human(GRANDMA, -7.6, 20, Math.PI / 2); seat(s.g, 1.62);
        s.sw = sweater('#fff7fb'); s.sw.scale.set(1.25, 1.2, 1.9); s.sw.position.set(0, 0.55, 0); s.g.body.add(s.sw); },
      update(E, lt, t, s) { E.overlay.heat = 0.55; const rock = Math.sin(t * 2.4) * 0.08; s.ch.rotation.z = rock; s.g.root.rotation.z = rock;
        s.g.apply(Object.assign(E.A.sit(), { armRx: -120 + Math.sin(t * 14) * 25, armRz: -20, armLx: -40 })); s.g.setExpr('strain');
        if (Math.floor(t * 4) % 2 === 0) E.breath(t, E.headPos(s.g, 0.4), V(0.3, -1, 0.6), { size: 0.15, life: 0.5, spread: 0.4, rise: -1, color: '#9fd3ff', opacity: 0.9 });
        E.camMove({ pos: [0.4, 4.6, 24.6], look: [-7.0, 4.4, 20.0], fov: 46 }, { pos: [-0.4, 4.6, 23.6], look: [-7.0, 4.4, 20.0], fov: 44 }, lt / 1.6, easeOut); } },
    // ================= Every cloud in town dried up =================
    { at: 'dry', name: 'dry', enter(E, s) { heat(E, 0, 10); s.cr = STREET.slice(0, 8).map(([x, z], i) => kidC(i, x, z, faceTo(x, z, x * 0.2, 60))); s.st = s.cr.map(() => -1); },
      update(E, lt, t, s) { E.overlay.heat = 0.6; s.cr.forEach((k, i) => { const u = clamp((lt - i * 0.1) / 0.7); k.c.g.scale.setScalar(0.58 * (1 - easeIn(u))); k.c.g.visible = u < 1; if (u > 0.2 && s.st[i] < 0) { s.st[i] = t; steam(E, t, V(k.x, k.y, k.z), 2, { size: 0.9 }); } });
        crowdUpd(E, s.cr, t, { anim: (k, t) => ({ headX: -28, armLx: -20, armRx: -20 }), expr: 'sad' });
        E.camMove({ pos: [2, 3, 38], look: [0, 6, 10], fov: 52 }, { pos: [2, 9, 42], look: [0, 5, 10], fov: 52 }, lt / 1.4, easeInOut); } },
    // ================= Except one. =================
    { at: 'except', name: 'except', enter(E, s) { heat(E, -4, 2); s.h = huss(E, HUSS, -3.4, 2.0, 0.25); s.c = drizzle(-3.4, 7.2, 2.0, { face: 'happy' }); s.pd = E.add(mesh(new T.CircleGeometry(2.2, 28), mat('#7fc8ff', { roughness: 0.05, transparent: true, opacity: 0.8 }), { cast: false })); s.pd.rotation.x = -Math.PI / 2; s.pd.position.set(-3.4, 0.05, 2.0); },
      update(E, lt, t, s) { E.overlay.heat = 0.45; s.c.update(t, { rain: 1, len: 7 }); lookCam(s.c); s.h.apply({ headX: -20, armLx: -15, armRx: -15 }); s.h.setExpr('wow');
        E.camMove({ pos: [-3.4, 14, 22], look: [-3.4, 4, 2], fov: 50 }, { pos: [-3.0, 5.5, 10.5], look: [-3.4, 5.2, 2], fov: 48 }, lt / 1.1, easeInOut); } },
    // ================= Suddenly, I was the coolest kid in town. Literally. =================
    { at: 'cool', name: 'cool', enter(E, s) { heat(E, -4, 2); s.bc = E.add(beachChair()); s.bc.position.set(-3.4, 0, 2.0); s.bc.rotation.y = 0.25; s.h = E.human(HUSS_SH, -3.4, 2.2, 0.25); s.h.root.position.y = -0.15;
        s.dr = handR(s.h, drink(), -1.75); s.c = drizzle(-3.4, 7.6, 1.6, { face: 'happy' });
        s.cr = [[3.2, 6, -0.7], [-9.0, 7.0, 0.9], [2.6, -2, -1.1]].map(([x, z, ry], i) => { const k = E.human(TOWN(i + 2), x, z, faceTo(x, z, -3.4, 2)); return { h: k, ph: i }; }); },
      update(E, lt, t, s) { E.overlay.heat = 0.45; s.c.update(t, { rain: 0.8, len: 7.2 }); lookCam(s.c);
        s.h.apply({ legLx: -70, legRx: -70, bob: -0.85, lean: -32, armRx: -60, armRz: -10, armLz: -50, armLx: -100, headX: -6 }); s.h.setExpr('smirk');
        s.cr.forEach((k) => { k.h.apply({ armLx: -10, armRx: -10, headX: 5, roll: Math.sin(t * 3 + k.ph) * 2 }); k.h.setExpr('strain'); });
        E.camMove({ pos: [4.2, 6.4, 14.8], look: [-3.4, 3.4, 2.0], fov: 50 }, { pos: [3.2, 6.0, 13.2], look: [-3.4, 3.4, 2.0], fov: 48 }, lt / 1.8, easeOut); } },
    { at: 'lit', name: 'lit', enter(E, s) { heat(E, -4, 2); s.bc = E.add(beachChair()); s.bc.position.set(-3.4, 0, 2.0); s.bc.rotation.y = 0.25; s.h = E.human(HUSS_SH, -3.4, 2.2, 0.25); s.h.root.position.y = -0.15;
        s.c = drizzle(-3.4, 7.6, 1.6, { face: 'happy' }); s.th = E.add(thermometer()); s.th.scale.setScalar(0.32); s.th.position.set(-1.2, 0, 3.4); s.th.rotation.y = 0.3; s.th.userData.level(0.4); },
      update(E, lt, t, s) { E.overlay.heat = 0.3; s.c.update(t, { rain: 0.8, len: 7.2 }); lookCam(s.c); s.h.apply({ legLx: -70, legRx: -70, bob: -0.85, lean: -32, armRx: -10, armLz: -50, armLx: -100 }); s.h.setExpr('smirk');
        E.cam([0.2, 2.2, 7.6], [-1.6, 1.8, 3.0], { fov: 40 }); tag(t, S('lit') + 0.05, '68°F', { color: '#7fd7ff', size: 150, y: 0.18 }); } },
    // ================= Kids lined up around the block =================
    { at: 'line', name: 'line', enter(E, s) { heat(E, -6, 12); s.h = E.human(HUSS_SH, -3.4, 2.2, 0.25); s.c = drizzle(-3.4, 7.6, 1.6, { face: 'happy' });
        s.cr = []; for (let i = 0; i < 14; i++) { const x = -3.4 + (i % 2) * 0.3, z = 5.0 + i * 2.1; s.cr.push({ h: E.human(TOWN(i), x, z, Math.PI), ph: i * 0.37 }); } },
      update(E, lt, t, s) { E.overlay.heat = 0.45; s.c.update(t, { rain: 0.8, len: 7.2 }); lookCam(s.c); s.h.apply(E.A.idle(t)); s.h.setExpr('smirk');
        s.cr.forEach((k) => { k.h.apply({ armLx: -10, armRx: -10, roll: Math.sin(t * 3 + k.ph) * 3 }); k.h.setExpr(k.ph % 2 > 1 ? 'strain' : 'sad'); });
        E.camMove({ pos: [3.6, 6.0, 38], look: [-3.4, 3.6, 28], fov: 52 }, { pos: [3.4, 5.6, 12.5], look: [-3.4, 4.4, 3], fov: 52 }, lt / 1.3, easeInOut); } },
    // ================= Even the mayor offered me a million dollars =================
    { at: 'million', name: 'million', enter(E, s) { heat(E, -5, 4); s.h = E.human(HUSS_SH, -3.4, 2.2, 0.6); s.c = drizzle(-3.4, 7.6, 1.6, { face: 'smirk' }); s.m = E.human(MAYOR, -6.2, 5.6, faceTo(-6.2, 5.6, -3.4, 2.2));
        s.bc = handR(s.m, briefcase(), -1.6); s.bc.rotation.set(Math.PI / 2 - 0.25, 0, 0); s.bc.position.set(-0.8, -1.5, 0.6); },
      update(E, lt, t, s) { E.overlay.heat = 0.45; s.c.update(t, { rain: 0.8, len: 7.2 }); lookCam(s.c); s.h.apply({ armLx: -30, armLz: 30, armRx: -30, armRz: -30 }); s.h.setExpr('smirk');
        s.m.apply({ armRx: -75, armLx: -75, armRz: 10, armLz: -10, lean: 8 + Math.sin(t * 6) * 2 }); s.m.setExpr('strain');
        E.camMove({ pos: [1.4, 5.4, 14.4], look: [-4.8, 4.4, 3.9], fov: 48 }, { pos: [0.8, 5.2, 13.2], look: [-4.8, 4.4, 3.9], fov: 46 }, lt / 1.9, easeOut);
        tag(t, W('million', 4), '$1,000,000', { color: '#7ee081', size: 120 }); } },
    // ================= HUSS! HUSS! HUSS! (the user's own chant) =================
    { at: 'chant', name: 'chant', offset: -0.08, enter(E, s) { heat(E, -4, 2); s.h = E.human(HUSS_SH, -3.4, 2.2, 0.25); s.c = drizzle(-3.4, 7.8, 1.8, { face: 'happy', size: 0.95 });
        s.cr = []; const R = rng(4); for (let i = 0; i < 12; i++) { const a = Math.PI * 0.95 + (i / 11) * Math.PI * 1.1, r = 3.2 + R() * 1.6, x = -3.4 + Math.cos(a) * r, z = 2.2 + Math.sin(a) * r; s.cr.push({ h: E.human(TOWN(i), x, z, faceTo(x, z, -3.4, 2.2)), ph: i * 0.2 }); } },
      update(E, lt, t, s) { E.overlay.heat = 0.3; s.c.update(t, { rain: 1, len: 7.4 }); lookCam(s.c); const hs = E.hussTimes('chant'); let beat = 0; hs.forEach((h) => { const d = t - h; if (d >= 0 && d < 0.25) beat = 1 - d / 0.25; });
        s.h.apply(Object.assign(E.A.cheer(t), { bob: beat * 0.4 })); s.h.setExpr('joy'); s.cr.forEach((k) => { k.h.apply(Object.assign(E.A.cheer(t, k.ph), { bob: beat * 0.5 })); k.h.setExpr('joy'); });
        E.overlay.zoomPunch = beat * 0.04; E.cam([-3.4 + Math.sin(lt * 0.8) * 2.4, 6.4, 14.0], [-3.4, 4.6, 1.6], { fov: 54 }); } },
    // ================= "Can I... stand under there?" / Bring your own weather. =================
    { at: 'beg', name: 'beg', enter(E, s) { heat(E, -4, 4); s.b = E.human(BULLY, -0.2, 6.4, faceTo(-0.2, 6.4, -3.4, 2.2)); s.h = E.human(HUSS_SH, -3.4, 2.2, 0.6); s.c = drizzle(-3.4, 7.6, 1.6, { face: 'smirk' }); },
      update(E, lt, t, s) { E.overlay.heat = 0.45; s.c.update(t, { rain: 0.8, len: 7.2 }); lookCam(s.c); s.b.apply({ armLx: -70, armRx: -70, armLz: 25, armRz: -25, headX: 12, lean: 8 }); E.talk(s.b, 'beg', t, 'sad');
        s.h.apply(E.A.idle(t)); s.h.setExpr('smirk');
        if (Math.floor(t * 4) % 2 === 0) E.breath(t, E.headPos(s.b, 0.4), V(0, -1, 0.4), { size: 0.15, life: 0.5, spread: 0.4, rise: -1, color: '#9fd3ff', opacity: 0.9 });
        E.camMove({ pos: [-5.8, 5.0, 6.8], look: [-0.2, 4.2, 6.2], fov: 46 }, { pos: [-5.2, 5.0, 6.8], look: [-0.2, 4.2, 6.2], fov: 44 }, lt / 1.4, easeOut); } },
    { at: 'own', name: 'own', enter(E, s) { heat(E, -4, 4); s.h = E.human(HUSS_SH, -3.4, 2.2, 0.6); s.c = drizzle(-3.4, 7.6, 1.6, { face: 'smirk' }); },
      update(E, lt, t, s) { E.overlay.heat = 0.35; s.c.update(t, { rain: 0.8, len: 7.2 }); lookCam(s.c); s.h.apply({ armLx: -60, armRx: -60, armLz: 38, armRz: -38, headX: -6 }); s.h.setExpr('smirk');
        E.camMove({ pos: [1.6, 5.4, 9.8], look: [-3.4, 5.6, 2.2], fov: 46 }, { pos: [1.2, 5.4, 9.0], look: [-3.4, 5.6, 2.2], fov: 44 }, lt / 0.9, easeOut); } },
    // ================= But Drizzle rained on him anyway. Drizzle is nicer than me. =================
    ...['anyway', 'nicer'].map((id, j) => ({ at: id, name: id, enter(E, s) { heat(E, -2, 4); s.b = E.human(BULLY, -0.2, 6.4, faceTo(-0.2, 6.4, -3.4, 2.2)); s.h = E.human(HUSS_SH, -3.4, 2.2, 0.6); s.c = drizzle(-3.4, 7.6, 1.6, { face: 'happy' }); },
      update(E, lt, t, s) { E.overlay.heat = 0.35; const k = j ? 0.55 : easeInOut(clamp(lt / 0.8)); s.c.g.position.x = lerp(-3.4, -0.2, k); s.c.g.position.z = lerp(1.6, 6.4, k); s.c.update(t, { rain: 1, len: 7.4 }); lookCam(s.c);
        s.b.apply(k > 0.6 ? E.A.cheer(t) : { armLx: -70, armRx: -70, armLz: 25, armRz: -25 }); s.b.setExpr(k > 0.6 ? 'joy' : 'sad');
        if (j === 0) { s.h.apply({ armLx: -60, armRx: -60, armLz: 38, armRz: -38 }); s.h.setExpr(k > 0.6 ? 'shocked' : 'smirk'); E.cam([-1.6, 5.6, 16.0], [-1.8, 5.0, 4.0], { fov: 50 }); }
        else { s.h.apply(E.A.shrug(t)); s.h.setExpr('happy'); E.camMove({ pos: [-7.0, 4.8, 9.6], look: [-3.0, 4.6, 2.6], fov: 44 }, { pos: [-6.4, 4.8, 8.8], look: [-3.0, 4.6, 2.6], fov: 44 }, lt / 1.2, easeOut); } } })),
    // ================= That night, Drizzle started flashing =================
    { at: 'night', name: 'night', enter(E, s) { night(E, -10, 0); s.h = huss(E, HUSS, -7.8, 0.6, Math.PI / 2); s.c = drizzle(-9.6, 11.2, 0.6, { face: 'love', size: 1.15 }); },
      update(E, lt, t, s) { const fl = (lt > 0.18 && lt < 0.32) || (lt > 0.92 && lt < 1.04); s.c.update(t); lookCam(s.c); s.c.bolt.visible = fl; s.c.mat.emissiveIntensity = fl ? 1.2 : 0.1;
        const pl = E.points[0]; pl.position.set(-9.6, 10, 2.5); pl.color.set('#fff3a0'); pl.intensity = fl ? 150 : 0; pl.distance = 40;
        s.h.apply({ headX: -30, armRx: -20 }); s.h.setExpr('wow'); if (fl) { E.overlay.flash = 0.08; E.overlay.flashColor = '#fff6c2'; }
        E.camMove({ pos: [2.6, 3.6, 7.6], look: [-8.6, 7.6, 0.6], fov: 54 }, { pos: [2.0, 3.8, 6.8], look: [-8.6, 7.8, 0.6], fov: 54 }, lt / 1.4, easeOut); } },
    // ================= Over the hill, a cloud made of lightning =================
    { at: 'hill', name: 'hill', enter(E, s) { night(E, -10, 0); s.c = drizzle(-11, 13.2, 0.6, { face: 'love', size: 1.0 }); s.z = pc({ color: '#6b5aa8', size: 9, face: 'lashes', seed: 9 }, -150, 50, -40); s.z.mat.emissive.set('#8f7ad8'); },
      update(E, lt, t, s) { s.c.update(t); s.z.update(t, { bob: 0.3 }); lookCam(s.c); lookCam(s.z); const fl = Math.floor(t * 10) % 3 === 0; s.z.bolt.visible = fl; s.z.mat.emissiveIntensity = fl ? 1.0 : 0.35; s.c.bolt.visible = Math.floor(t * 7) % 4 === 0;
        const pl = E.points[0]; pl.position.set(-140, 45, -30); pl.color.set('#c9b8ff'); pl.intensity = fl ? 4000 : 0; pl.distance = 200;
        E.camMove({ pos: [2, 9, 6], look: [-60, 22, -16], fov: 50 }, { pos: [1, 10, 5], look: [-90, 32, -26], fov: 46 }, lt / 2.0, easeInOut); } },
    // ================= It was love at first lightning =================
    { at: 'love', name: 'love', enter(E, s) { night(E, -10, 0); s.a = pc(Object.assign({}, DRIZ, { face: 'love', size: 1.4 }), -12, 16, 0); s.b = pc({ color: '#6b5aa8', size: 1.5, face: 'love', seed: 9 }, -4, 16, 0); s.b.mat.emissive.set('#8f7ad8');
        s.hs = []; for (let i = 0; i < 8; i++) s.hs.push(heart(0.9)); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 0.9)); s.a.g.position.x = lerp(-13.5, -10.2, k); s.b.g.position.x = lerp(-2.5, -5.8, k); s.a.update(t); s.b.update(t); s.a.g.rotation.y = 0.5; s.b.g.rotation.y = -0.5;
        s.a.bolt.visible = s.b.bolt.visible = Math.floor(t * 8) % 3 === 0; s.b.mat.emissiveIntensity = 0.4 + 0.3 * Math.sin(t * 9);
        s.hs.forEach((h, i) => { const u = (lt * 0.6 + i / 8) % 1; h.position.set(-8 + Math.sin(i * 2.1 + t) * 1.6, 15 + u * 6, 0.5 + Math.cos(i * 1.7) * 0.8); h.material.opacity = 1 - u; h.scale.setScalar(0.6 + u * 0.7); });
        E.cam([-8, 14.6, 12.5], [-8, 16.6, 0], { fov: 48 }); } },
    // ================= The next morning, a hundred babies =================
    { at: 'babies', name: 'babies', enter(E, s) { morning(E, 0, 10); s.bb = new BabyClouds(100, 5); E.add(s.bb.g); s.a = pc(Object.assign({}, DRIZ, { face: 'love', size: 1.2 }), -2.5, 15, 10); s.b = pc({ color: '#6b5aa8', size: 1.3, face: 'happy', seed: 9 }, 2.5, 15, 10); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 1.4)); s.a.update(t); s.b.update(t); lookCam(s.a); lookCam(s.b);
        s.bb.update(t, (i) => { const R = rng(i + 11), a = R() * 6.28 + t * 0.3 * (R() - 0.5), r = (3 + R() * 18) * k; return { x: Math.cos(a) * r, y: 14 + (R() - 0.5) * 10 * k + Math.sin(t * 2 + i) * 0.3, z: 10 + Math.sin(a) * r * 0.6, s: 0.6 + R() * 0.5 }; }, 0, E.camera.position);
        E.camMove({ pos: [0, 6, 40], look: [0, 14, 10], fov: 54 }, { pos: [0, 7, 34], look: [0, 14, 10], fov: 54 }, lt / 1.9, easeOut); tag(t, W('babies', 5), 'x100', { color: '#ffd1ea', size: 140 }); } },
    // ================= Now everyone in town has a rain cloud =================
    { at: 'now', name: 'now', enter(E, s) { morning(E, 0, 10); s.cr = STREET.slice(0, 8).map(([x, z], i) => kidC(i, x, z, faceTo(x, z, 2, 40), { col: ['#9aa3b5', '#b7bfcd', '#ffd1ea', '#a7b0c2'][i % 4], face: 'happy', rainy: true, size: 0.55 })); },
      update(E, lt, t, s) { crowdUpd(E, s.cr, t, { anim: (k, t) => E.A.dance(t, k.ph, k.i % 3), expr: 'joy', rain: 1 });
        E.camMove({ pos: [4, 5, 40], look: [0, 4.6, 14], fov: 50 }, { pos: [3, 4.6, 34], look: [0, 4.8, 14], fov: 50 }, lt / 1.7, easeOut); } },
    // ================= Everyone except me =================
    { at: 'exme', name: 'exme', enter(E, s) { morning(E, 0, 10); s.h = huss(E, HUSS, 0, 12, 0); s.cr = STREET.slice(0, 9).map(([x, z], i) => kidC(i, x, z, faceTo(x, z, 2, 40), { col: ['#9aa3b5', '#b7bfcd', '#ffd1ea', '#a7b0c2'][i % 4], face: 'happy', rainy: true, size: 0.55 })); },
      update(E, lt, t, s) { crowdUpd(E, s.cr, t, { anim: (k, t) => E.A.dance(t, k.ph, k.i % 3), expr: 'joy', rain: 1 }); s.h.apply({ headX: -25, armLx: -10, armRx: -10 }); s.h.setExpr('sad');
        E.camMove({ pos: [0, 5.0, 19.5], look: [0, 4.6, 12], fov: 46 }, { pos: [0, 12, 26], look: [0, 3.6, 12], fov: 50 }, lt / 1.2, easeInOut); } },
    // ================= Drizzle moved in with his family =================
    { at: 'moved', name: 'moved', enter(E, s) { morning(E, -6, 0); s.h = huss(E, HUSS, -3.0, 4, Math.PI * 0.85); s.a = pc(Object.assign({}, DRIZ, { face: 'happy', size: 0.9 }), -4, 9, 0); s.b = pc({ color: '#6b5aa8', size: 1.0, face: 'happy', seed: 9 }, -6.5, 9.4, -1);
        s.bb = new BabyClouds(10, 7); E.add(s.bb.g); },
      update(E, lt, t, s) { const k = easeIn(clamp(lt / 1.6)); const dx = -k * 18, dy = k * 9; s.a.g.position.set(-4 + dx, 9 + dy, 0 - k * 4); s.b.g.position.set(-6.5 + dx, 9.4 + dy, -1 - k * 4); s.a.update(t); s.b.update(t); lookCam(s.a); lookCam(s.b);
        s.a.body.rotation.z = Math.sin(t * 8) * 0.12; s.bb.update(t, (i) => ({ x: -5 + dx + (i % 5) * 1.0 - 2, y: 8 + dy + Math.floor(i / 5) * 0.9, z: -2 - k * 4 + (i % 3) * 0.5, s: 0.45 }), 0, E.camera.position);
        s.h.apply(E.A.wave(t)); s.h.setExpr('sad'); E.cam([3, 3.4, 13], [-6, 8, 0], { fov: 52 }); } },
    // ================= And this morning, something new floated down for me =================
    { at: 'new', name: 'new', enter(E, s) { morning(E, -7, 0); s.h = huss(E); s.sun = tinySun(); s.sun.userData.s.material.map = sunTex(false); },
      update(E, lt, t, s) { const k = easeOut(clamp((lt - 0.2) / 1.8)); s.sun.position.set(-6.6, lerp(30, 8.0, k), 0.6); s.sun.userData.glow.scale.setScalar(5 + Math.sin(t * 6) * 0.4); s.sun.userData.s.scale.setScalar(lerp(1.4, 2.4, k));
        s.h.apply({ headX: -30, armLx: -30, armRx: -30 }); s.h.setExpr('wow'); E.camMove({ pos: [1.6, 2.4, 6.4], look: [-6.4, 9, 0.6], fov: 54 }, { pos: [2.0, 3.0, 5.6], look: [-6.4, 6.8, 0.6], fov: 52 }, lt / 2.1, easeInOut); } },
    // ================= It's a sun. And every day, it gets a little bigger. =================
    { at: 'sun', name: 'sun', enter(E, s) { morning(E, -7, 0); s.h = huss(E); s.sun = tinySun(); },
      update(E, lt, t, s) { s.sun.position.set(-6.6, 8.0 + Math.sin(t * 2) * 0.1, 0.6); s.sun.userData.glow.scale.setScalar(5 + Math.sin(t * 6) * 0.4); s.sun.userData.s.scale.setScalar(2.4);
        s.h.apply({ headX: -20, armLx: -40, armRx: -40, armLz: -30, armRz: 30 }); s.h.setExpr('shocked'); E.overlay.heat = 0.2;
        E.cam([-1.6, 5.4, 6.0], [-6.4, 6.6, 0.6], { fov: 46 }); } },
    { at: 'bigger', name: 'bigger', enter(E, s) { morning(E, -7, 0); s.h = huss(E); s.sun = tinySun(); s.cr = [kidC(1, -3.0, 5.0, faceTo(-3.0, 5.0, -6.6, 0.6), { col: '#9aa3b5', face: 'shock', rainy: true, size: 0.5 }), kidC(5, -3.4, -3.8, faceTo(-3.4, -3.8, -6.6, 0.6), { col: '#b7bfcd', face: 'shock', rainy: true, size: 0.5 })]; },
      update(E, lt, t, s) { const k = easeIn(clamp(lt / 2.6)); const sc = lerp(2.4, 9, k); s.sun.position.set(-6.6, 8.0 + k * 4, 0.6); s.sun.userData.s.scale.setScalar(sc); s.sun.userData.glow.scale.setScalar(sc * 2.1 + Math.sin(t * 6) * 0.4);
        crowdUpd(E, s.cr, t, { anim: (k2, t) => ({ lean: -10, armLx: -60, armRx: -60, armLz: 25, armRz: -25 }), expr: 'scared', rain: 1 }); s.cr.forEach((c, i) => { c.h.root.position.z = c.z + (i ? -1 : 1) * k * 3; c.c.g.position.z = c.h.root.position.z; });
        s.h.apply({ headX: -25, armLx: -40, armRx: -40, armLz: -30, armRz: 30 }); s.h.setExpr('scared'); E.overlay.heat = 0.25 + k * 0.6;
        E.camMove({ pos: [4.6, 4.4, 1.6], look: [-6.4, 6.8, 0.6], fov: 54 }, { pos: [2.6, 5.4, 1.2], look: [-6.6, 9.6, 0.6], fov: 50 }, lt / 2.6, easeIn);
        const te = EN('bigger') + 0.25; if (t > te) { lbl('PART 2?', 0.5, 0.18, { size: 150, color: '#ffd54a', scale: pop(t, te) }); } } },
  ];
  // the sky dome follows the camera
  for (const s of shots) { const u = s.update; s.update = (E, lt, t, st) => { u(E, lt, t, st); C.tick(E, t); }; }
  return shots;
}

export const cues = [
  { at: 0, music: 'sunny' }, { at: 0, sfx: 'sparkle', db: -4 },
  { at: 'pick@2', sfx: 'sparkle' }, { at: 'pick@11', sfx: 'ding', offset: 0.1, db: -4 },
  { at: 'forever', sfx: 'whoosh', db: -6 },
  { at: 'rule1', sfx: 'pop', db: -4 }, { at: 'rule2', sfx: 'pop', db: -4 }, { at: 'rule3', sfx: 'pop', db: -4 },
  { at: 'maya', sfx: 'sparkle', db: -4 }, { at: 'ride', sfx: 'whoosh', db: -6 },
  { at: 'theo', sfx: 'boing', offset: 0.2, db: -8 }, { at: 'fans@2', sfx: 'ding', db: -4 },
  { at: 'gma', sfx: 'pop', db: -6 }, { at: 'small@3', sfx: 'boing3', db: -8 },
  { at: 'mayor', sfx: 'sparkle' }, { at: 'coins', sfx: 'jingle', db: -2 }, { at: 'ask', sfx: 'crunch', offset: 0.2, db: -6 },
  { at: 'name', music: 'duck' }, { at: 'name', sfx: 'whoosh', db: -6 },
  { at: 'mybday', music: 'sunny' }, { at: 'mybday@3', sfx: 'sparkle' },
  { at: 'tiny', music: 'stop' }, { at: 'tiny@4', sfx: 'trombone', offset: 0.15, db: -6 },
  { at: 'rains', music: 'sad' }, { at: 'rains', sfx: 'rain' }, { at: 'rains@2', sfx: 'thunder', db: -8 },
  { at: 'only', sfx: 'laugh', db: -6 },
  { at: 'photo@4', sfx: 'shutter' },
  { at: 'lib@1', sfx: 'thunder' }, { at: 'shush', sfx: 'gasp', offset: -0.1, db: -8 },
  { at: 'soup', sfx: 'plops' }, { at: 'bully@1', sfx: 'laugh', offset: 0.1, db: -4 },
  { at: 'puddle@3', sfx: 'splash', db: -4 },
  { at: 'bath', sfx: 'snore', offset: 0.5, db: -6 },
  { at: 'umb', sfx: 'pop', offset: 0.1 }, { at: 'side', sfx: 'whoosh' }, { at: 'side@2', sfx: 'splash', db: -6 },
  { at: 'ran', sfx: 'whoosh', db: -6 }, { at: 'fast', sfx: 'rocket', db: -6 }, { at: 'fast@4', sfx: 'splat', db: -6 },
  { at: 'named@7', sfx: 'ding', offset: 0.05 },
  { at: 'heat', music: 'heat' }, { at: 'heat', sfx: 'dundun', offset: -0.05, db: -4 },
  { at: 'deg@1', sfx: 'boing_big', offset: 0.9, db: -8 },
  { at: 'eggs@6', sfx: 'sizzle', db: 4 }, { at: 'truck', sfx: 'sizzle', db: 2 }, { at: 'truck2', sfx: 'trombone', offset: 0.1, db: -4 },
  { at: 'pony@4', sfx: 'boing3', db: -6 }, { at: 'flip', sfx: 'whoosh', offset: 0.3 }, { at: 'gone', sfx: 'pop' }, { at: 'gone', sfx: 'sizzle', db: 2 },
  { at: 'dry', sfx: 'wind' },
  { at: 'except', music: 'stop' }, { at: 'except', sfx: 'rain', db: -2 }, { at: 'except@1', sfx: 'impact', offset: 0.2, db: -6 },
  { at: 'cool', music: 'hero' }, { at: 'lit', sfx: 'ding' },
  { at: 'line', sfx: 'chatter' }, { at: 'million@4', sfx: 'jingle', db: -4 },
  { at: 'chant', music: 'duck' }, { at: 'chant', sfx: 'cheer', offset: 0.9, db: -6 },
  { at: 'beg', music: 'sneak' },
  { at: 'own@3', sfx: 'kazoo', offset: 0.15, db: -6 },
  { at: 'anyway@3', sfx: 'rain', db: -4 }, { at: 'anyway@5', sfx: 'yay', db: -4 },
  { at: 'night', music: 'night' }, { at: 'night', sfx: 'crickets', db: -6 }, { at: 'night@4', sfx: 'zap', db: -8 },
  { at: 'hill@4', sfx: 'thunder', db: -6 }, { at: 'love@4', sfx: 'sparkle' }, { at: 'love@5', sfx: 'zap', db: -8 },
  { at: 'babies', music: 'babies' }, { at: 'babies@5', sfx: 'pop' }, { at: 'babies@5', sfx: 'aww', offset: 0.2, db: -4 },
  { at: 'now', sfx: 'rain', db: -4 }, { at: 'now', sfx: 'cheer', offset: 0.3, db: -8 },
  { at: 'exme', music: 'sad' },
  { at: 'new', music: 'stop' }, { at: 'new', sfx: 'sparkle' },
  { at: 'sun', sfx: 'dundun', offset: 0.05, db: -4 }, { at: 'bigger', music: 'end' }, { at: 'bigger@end', sfx: 'impact', offset: 0.25, db: -6 },
];
