// Grown-ups' page: "In this town, every man is judged by the size of his instrument... except me." (Bigwood)
// Innuendo only: every 'his'/'it' turns out to be a musical instrument. Tony's is so big he moves it with a cart
// (a double bass under a sheet), the boss pulls his out at every meeting (a tuba), the Mayor's wakes the street at
// six (a trumpet, pixelated until the reveal). Larry's is tiny: a triangle in a ring box. At the Friday 'Big Reveal'
// the big ones lose the beat and the triangle saves the show; the wife who said size doesn't matter comes home:
// "It's the rhythm, Larry."
import { mesh, rbox, box, sphere, cyl, torus, mat, basic, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng, canvasTex, labelTex, texMat } from './lib.js';
import { bigWorld, BW, cart, sheet, doubleBass, tuba, trumpet, triangle, hardCase, ringBox, suitcase, policeCar, notice } from './world_big.js';

const LARRY = { name: 'larry', skin: '#f2c7a5', shirt: '#d9c08a', style: 'cardigan', pants: '#6b5a48', hair: 'short', hairColor: '#7a5a3a', face: { glasses: true, mustache: true }, shoes: '#5a3a22', scale: 0.94 };
const TONY = { name: 'tony', skin: '#c98d62', shirt: '#ffffff', style: 'plain', pants: '#1d1d24', hair: 'spiky', hairColor: '#1d1d1d', shades: true, shoes: '#ffffff', scale: 1.22 };
const BOSS = { name: 'boss', skin: '#e8b48c', shirt: '#2b2b3a', style: 'suit', tie: '#d63b3b', pants: '#2b2b3a', hair: 'short', hairColor: '#9a9a9a', shoes: '#1d1d1d', scale: 1.08 };
const MAYOR = { name: 'mayor', skin: '#f5d0b5', shirt: '#2c3e66', style: 'suit', sash: '#ffd54a', pants: '#2c3e66', hair: 'short', hairColor: '#e8e8e8', face: { mustache: true }, hat: 'tophat', shoes: '#1d1d1d', scale: 1.1 };
const LINDA = { name: 'linda', skin: '#f2c7a5', shirt: '#ff5fa2', style: 'plain', pants: '#3a4a6b', hair: 'long', hairColor: '#c0392b', shoes: '#ffffff', scale: 0.98 };
const COP = (i) => ({ name: 'cop' + i, skin: ['#c98d62', '#f2c7a5'][i % 2], shirt: '#1f3a6b', style: 'plain', text: 'POLICE', textColor: '#ffffff', textSize: 40, pants: '#1d1d24', hat: 'cap', capColor: '#1f3a6b', hair: 'short', hairColor: '#1d1d1d', shoes: '#1d1d1d', scale: 1.05 });
const SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'], SH = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const FOLK = (i, o = {}) => Object.assign({ name: 'folk' + i, skin: SK[i % 6], shirt: SH[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'cardigan'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.96, 1.04, 1.0, 1.1, 0.94][i % 5] }, o);
const PJ = (i) => FOLK(i + 20, { style: 'stripes', shirt: ['#8fb8ff', '#ffb3c8', '#b8f0c8'][i % 3], stripe: '#ffffff', pants: ['#8fb8ff', '#ffb3c8', '#b8f0c8'][i % 3] });

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { W: '#ff8fb8', M: '#7fd8ff' }, y: 0.63, size: 90, max: 3, maxChars: 16 };
const CY = '#5ff3ff', GOLD = '#ffd54a', RED = '#ff4d5e', GREEN = '#7CFF6B', PINK = '#ff8fb8';

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = bigWorld(E);
  E.scene.updateMatrixWorld(true);
  const OF = BW.OFFICE, HW = BW.HALL, ST = BW.STAGE, DK = BW.DECK, SZ = ST.z + 1.0;   // performers stand at z = SZ on the deck

  // ---------------- world state (every shot sets all of it: render workers start mid-film) ----------------
  const reset = () => { C.spots.forEach((s) => { s.material.emissiveIntensity = 0.6; }); C.door.rotation.set(0, 0, 0); C.door.position.z = HW.z - 5.8; };
  const env = (name, x, y, z) => { E.setEnv(name); reset(); E.focus(x, y, z); };
  const day = (x = 0, z = 0, y = 0) => env('big', x, y, z);

  // ---------------- camera: a keyframe from a target, yaw (deg, 0 = camera on the +z side), pitch (deg), distance ----------------
  const K = (tx, ty, tz, yaw, pitch, dist, fov = 46) => { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    return { pos: [tx + Math.sin(y) * Math.cos(p) * dist, ty + Math.sin(p) * dist, tz + Math.cos(y) * Math.cos(p) * dist], look: [tx, ty, tz], fov }; };

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; return h; };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const sys = (t, t0, title, lines, o = {}) => { if (t < t0) return; const ls = lines.filter((l) => t >= l[0]).map((l) => ({ text: l[1], color: l[2] || '#ffffff', glow: !!l[3], scale: 0.85 + 0.15 * pop(t, l[0], 0.16), a: clamp((t - l[0]) / 0.08) }));
    E.overlay.cards.push(Object.assign({ title, lines: ls, x: 0.5, y: 0.19, size: 64, accent: CY, scale: pop(t, t0, 0.24) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const arrow = (t, t0, a, b, o = {}) => { if (t < t0) return; const [x1, y1] = scr(a), [x2, y2] = scr(b); const k = clamp((t - t0) / 0.3);
    E.overlay.arrows.push({ x1, y1, x2, y2, k: easeOut(k), color: o.color || GOLD, bend: o.bend ?? 0.18 }); if (k > 0.6 && o.text) lbl(o.text, o.tx ?? (x1 + x2) / 2, o.ty ?? (Math.min(y1, y2) - 0.05), { size: o.size || 84, color: o.color || GOLD, scale: pop(t, t0 + 0.2) }); };
  const meter = (t, k, o = {}) => { const v = clamp(k); E.overlay.meters.push(Object.assign({ x: 0.5, y: 0.1, w: 0.62, h: 40, k: v, title: 'SIZE', value: Math.round(v * 100) + '%', color: v > 0.75 ? GREEN : v > 0.4 ? GOLD : RED, alpha: 1, scale: o.t0 !== undefined ? pop(t, o.t0) : 1 }, o)); };
  // particle bursts are events with absolute times: emit each one once per shot entry (enter resets s.f)
  const once = (s, key, fn) => { s.f = s.f || {}; if (!s.f[key]) { s.f[key] = true; fn(); } };
  const sparkle = (t0, p, n = 8, col = '#fff6a8', sz = 0.35) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.03, V(p.x, p.y, p.z), V(Math.cos(i * 2.4), 0.6, Math.sin(i * 2.4)), { size: sz, life: 0.7, spread: 2.2, rise: 0.4, color: col, opacity: 0.95, glow: 0.9 }); };
  const confetti = (t0, p, n = 24, spread = 6) => { const cols = ['#ff4d5e', '#ffd54a', '#4fd1c5', '#ffffff', '#a66bff', '#7CFF6B']; for (let i = 0; i < n; i++) { const a = i * 2.39;
    E.breath(t0 + (i % 5) * 0.02, V(p.x + Math.cos(a) * 0.5, p.y, p.z + Math.sin(a) * 0.5), V(Math.cos(a) * 0.8, 1.4 + (i % 4) * 0.25, Math.sin(a) * 0.5), { size: 0.32, life: 1.6, spread: spread, rise: -2.0, color: cols[i % 6], opacity: 1, glow: 0.3, n: 1 }); } };
  const light = (i, p, col, k, dist = 24) => { const pl = E.points[i]; pl.color.set(col); pl.position.copy(p); pl.intensity = k; pl.distance = dist; };
  const carry = (h, prop, side = 1, dy = 0) => { const arm = side > 0 ? h.armR : h.armL; prop.position.set(0, -2.25 - dy, 0); arm.add(prop); return prop; };
  const onBody = (h, prop, x, y, z) => { prop.position.set(x, y, z); h.body.add(prop); return prop; };
  const bodyPt = (h, x, y, z) => { h.root.updateMatrixWorld(true); return h.body.localToWorld(V(x, y, z)); };
  // sound rings: a small pool made in enter, posed every frame (nothing is added to the scene during update)
  const ringGeo = torus(1, 0.05, 6, 40);
  const rings = (s, n = 4) => { s.rings = []; for (let i = 0; i < n; i++) { const r = mesh(ringGeo, basic('#ffffff', { transparent: true, opacity: 0, depthWrite: false }), { cast: false }); r.visible = false; E.add(r); s.rings.push(r); } };
  const ring = (s, i, t, t0, p, dirY, col = '#ffffff', life = 0.9, travel = 6) => { const r = s.rings[i], u = (t - t0) / life; if (u < 0 || u > 1) { r.visible = false; return; }
    r.visible = true; r.material.color.set(col); r.material.opacity = (1 - u) * 0.8; r.position.copy(p).add(V(Math.sin(dirY) * u * travel, 0, Math.cos(dirY) * u * travel)); r.rotation.set(0, dirY, 0); r.scale.setScalar(0.4 + u * 4.5); };
  // the censor mosaic (the Mayor's instrument stays pixelated until Friday)
  const mosaic = canvasTex(80, 50, (x) => { const R = rng(3); const cols = ['#f0bd3c', '#d9a43a', '#f5d0b5', '#e8b48c', '#b8862a', '#fff1c0', '#c98d62', '#8a6a2a'];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { x.fillStyle = cols[Math.floor(R() * cols.length)]; x.fillRect(c * 10, r * 10, 10, 10); } }, { filter: false });
  const censorM = (s, w = 1.9, h = 1.15) => { s.cz = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: mosaic, toneMapped: false })); E.add(s.cz); return s.cz; };
  const censorAt = (s, p) => { s.cz.position.copy(p); s.cz.quaternion.copy(E.camera.quaternion); };
  // ---------------- poses ----------------
  const pushP = (t) => Object.assign(E.A.walk(t, 0, 0.8), { armLx: -78, armRx: -78, armLz: 8, armRz: -8, lean: 12 });
  const hugP = { armLx: -58, armRx: -62, armLz: 26, armRz: -22 };
  const holdP = { armLx: -40, armRx: -40, armLz: 12, armRz: -12 };
  const blowP = { armLx: -102, armRx: -96, armLz: 14, armRz: -16, headX: -6 };
  const offerP = { armLx: -66, armRx: -66, armLz: 28, armRz: -28 };
  const pluckP = (t) => ({ armLx: -150, armLz: -6, armRx: -70 + Math.max(0, Math.sin(t * 9)) * 30, armRz: -12, lean: -4 });
  const triP = (t, hit = 0) => ({ armLx: -152, armLz: -12, armRx: -112 + hit * 22, armRz: -6, headX: -4 });
  const proud = { lean: -6, armLz: 18, armRz: -18, headX: -8 };
  const slump = { lean: 14, headX: 22, armLz: 6, armRz: -6 };
  const ears = (t, ph = 0) => ({ armLx: -170, armRx: -170, armLz: -28, armRz: 28, headZ: Math.sin((t + ph) * 18) * 6 });
  const triHit = (t, t0) => { const u = (t - t0) / 0.22; return u >= 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  const mix = (a, b, k) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = lerp(a[key] ?? 0, b[key] ?? 0, k); return o; };

  // ---------------- reusable groups ----------------
  // the cart with Tony's covered bass; returns { g, bass, sh }
  const loadTex = labelTex('OVERSIZE LOAD', { w: 512, h: 128, bg: '#ffd54a', fg: '#1b1b2a', font: '900 70px "TikTok Sans", sans-serif', radius: 8 });
  const bassCart = (x, y, z, ry, { covered = true, s = 1, sign = false } = {}) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; E.add(g);
    const c = cart(); g.add(c); const b = doubleBass(s); b.position.y = 1.0; g.add(b); const sh = sheet(9.2 * s + 0.4, 2.0); sh.position.y = 0.95; sh.visible = covered; g.add(sh);
    sh.children[0].material = sh.children[0].material.clone(); sh.children[0].material.transparent = true;
    if (sign) { const lb = new T.Mesh(new T.PlaneGeometry(2.6, 0.65), texMat(loadTex)); lb.position.set(1.73, 0.55, 0); lb.rotation.y = Math.PI / 2; g.add(lb); }
    return { g, bass: b, sh }; };
  // the stage line-up (Friday): who stands where on the deck
  const XS = { tony: -8.6, cart: -5.4, boss: 0.2, mayor: 3.8, larry: 7.6 };
  const crowd = (n = 30, { zMin = -62, zMax = -44, xMax = 14, skip = [] } = {}) => { const R = rng(9); const out = [];
    for (let i = 0; i < n; i++) { const row = Math.floor(i / 8), col = i % 8; const x = -xMax + (col + 0.5) * (2 * xMax / 8) + (R() - 0.5) * 1.2 + (row % 2) * 0.8; const z = zMin + row * 4.2 + (R() - 0.5) * 1.0;
      if (z > zMax || skip.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 2.2)) continue; const h = P(FOLK(i), x, z, x * 0.6, ST.z); h.__ph = R() * 3; out.push(h); } return out; };
  const lineup = (o = {}) => { const tony = P(TONY, XS.tony, SZ, XS.tony, SZ + 10, DK), boss = P(BOSS, XS.boss, SZ, XS.boss, SZ + 10, DK), mayor = P(MAYOR, XS.mayor, SZ, XS.mayor, SZ + 10, DK), larry = P(LARRY, XS.larry, SZ, XS.larry, SZ + 10, DK);
    const bc = bassCart(XS.cart, DK, SZ - 0.6, 0, { covered: o.covered !== false }); return { tony, boss, mayor, larry, bc }; };
  const chainOn = (h) => { const ch = mesh(torus(0.58, 0.07, 8, 26), mat('#ffd54a', { metalness: 0.8, roughness: 0.25 })); ch.rotation.x = 1.25; onBody(h, ch, 0, 1.85, 0.32); };
  const tubaOn = (h) => { const tb = tuba(1.1); tb.rotation.set(0, -0.3, -0.28); onBody(h, tb, -0.3, -1.55, 1.25); return tb; };
  const trumpetOn = (h) => { const tp = trumpet(1.15); tp.position.set(0.0, 0.62, 1.25); tp.rotation.x = -0.5; h.head.add(tp); return tp; };
  const triOn = (h) => onBody(h, triangle(1.0), -0.55, 2.55, 1.25);
  const standCase = (w, h, d, col, x, z) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = faceTo(x, z, 1.8, 46); E.add(g);
    const c = hardCase(w, h, d, col); c.rotation.x = Math.PI / 2; c.position.set(0, d / 2, -h / 2); g.add(c); return g; };

  const shots = [
    // ================= HOOK: the welcome sign, then two men comparing cases =================
    { at: 'hook', name: 'hook', enter(E, s) { day(8, 40, 0);
        s.b = P(FOLK(3), 5.8, 30.4, 4.0, 42); s.c = P(FOLK(5, { style: 'plain', shirt: '#ff8a3d' }), 9.0, 31.4, 3.0, 45);
        standCase(0.9, 0.5, 2.8, '#7a4a2b', 4.1, 29.7); standCase(1.25, 0.7, 6.6, '#2b2b3a', 10.85, 32.15); },
      update(E, lt, t, s) { s.b.apply(Object.assign(E.A.idle(t), { armRx: -20, armRz: -40, headY: t > W('hook', 9) ? -40 : 0 })); s.c.apply(Object.assign(E.A.idle(t, 1), proud, { armLx: -30, armLz: 70 }));
        s.b.setExpr(t > W('hook', 9) ? 'unimpressed' : 'neutral'); s.c.setExpr('smirk');
        const A = K(9.5, 2.6, 52, -20, 8, 17.5, 46), B = K(9.5, 2.6, 52, -20, 8, 15.8, 46), Cc = K(8.3, 4.6, 31.4, -22, 8, 18, 48);
        if (lt < 1.2) E.camMove(A, B, lt / 1.2, easeOut); else E.camMove(B, Cc, (lt - 1.2) / (S('tony') - 1.2), easeInOut);
        if (t > W('hook', 9)) arrow(t, W('hook', 9), V(12.2, 9.8, 32.6), V(11.0, 7.4, 32.4), { text: 'BIGGER', color: GOLD, tx: 0.62, ty: 0.22, bend: 0.1 }); } },

    // ================= Tony: so big he moves it with a cart =================
    { at: 'tony', name: 'tony', enter(E, s) { day(6, 12, 0); s.cart = bassCart(7.4, 0, 14, Math.PI / 2, { sign: true }); s.tony = P(TONY, 7.4, 17.4, 7.4, 0); chainOn(s.tony); },
      update(E, lt, t, s) { const z = 14 - lt * 1.0; s.cart.g.position.z = z; s.tony.root.position.z = z + 3.4; s.tony.apply(pushP(t)); s.tony.setExpr('smirk');
        const k = easeOut(clamp(lt / (S('boss') - S('tony')))), c = K(7.4, 5.0, z + 1.4, lerp(232, 222, k), lerp(3, 6, k), lerp(18, 16, k), 46);
        E.cam(c.pos, c.look, { fov: c.fov });
        arrow(t, W('tony', 2), V(5.6, 10.2, z + 5.6), V(7.2, 7.6, z + 3.7), { text: 'TONY', color: GOLD, ty: 0.2 });
        if (t > W('tony', 6)) meter(t, 1, { t0: W('tony', 6), title: 'SIZE', value: 'XXL', y: 0.1 }); } },

    // ================= the boss: pulls his out at every meeting =================
    { at: 'boss', name: 'boss', enter(E, s) { env('big-in', OF.x, 2, OF.z); s.f = {};
        s.boss = P(BOSS, OF.x, OF.z - 7.4, OF.x, OF.z + 10);
        s.case = hardCase(1.9, 0.8, 1.3, '#1d1d24'); s.case.position.set(OF.x, 2.45, OF.z - 5.5); s.case.rotation.y = Math.PI; E.add(s.case);
        s.emp = []; let i = 0; for (const z of [-3.5, 0, 3.5]) for (const sd of [-1, 1]) { const h = P(FOLK(30 + i, { style: i % 2 ? 'plain' : 'suit', shirt: ['#ffffff', '#3a4a6b', '#c9e3ff', '#2b2b3a', '#ffe2a8', '#e6d6ff'][i] }), OF.x + sd * 3.2, OF.z + z, OF.x, OF.z + z); s.emp.push(h); i++; } },
      update(E, lt, t, s) { const open = clamp((t - W('boss', 2)) / 0.45); s.case.userData.lid.rotation.x = -easeOut(open) * 1.9;
        s.boss.apply(Object.assign(E.A.idle(t), open > 0 ? { armLx: -60, armRx: -60, armLz: 10, armRz: -10, lean: 18, headX: 14 } : { armLx: -20, armRx: -20 })); s.boss.setExpr(open > 0.5 ? 'smirk' : 'neutral');
        s.emp.forEach((h, i) => { const look = faceTo(h.root.position.x, h.root.position.z, OF.x, OF.z - 7.4); h.apply(Object.assign(E.A.sit(), { headY: open > 0.2 ? (look - h.root.rotation.y) * 57.3 * 0.6 : 0, headX: -6 }, i === 3 && open > 0.5 ? E.A.facepalm() : {}));
          h.setExpr(open > 0.3 ? (i % 3 === 0 ? 'shocked' : i % 3 === 1 ? 'wow' : 'scared') : 'neutral'); });
        if (open > 0) { light(0, V(OF.x, 3.6, OF.z - 5.6), '#ffd54a', 3.5 * open, 9); once(s, 'sp', () => sparkle(W('boss', 2) + 0.2, V(OF.x, 3.2, OF.z - 5.6), 10, '#ffe27a', 0.3)); }
        const k = clamp(lt / (S('mayor') - S('boss')));
        E.camMove({ pos: [OF.x + 0.4, 7.4, OF.z + 9.0], look: [OF.x, 3.6, OF.z - 6.2], fov: 46 }, { pos: [OF.x + 0.3, 6.6, OF.z + 6.2], look: [OF.x, 3.9, OF.z - 6.4], fov: 44 }, k, easeOut);
        tag(t, W('boss', 1), 'MY BOSS', { y: 0.12, size: 100, color: GOLD }); } },

    // ================= the Mayor, six AM (his instrument is pixelated) =================
    { at: 'mayor', name: 'mayor', enter(E, s) { env('big-dawn', 6, 4, -16); rings(s, 4); censorM(s);
        s.m = P(MAYOR, BW.BALC.x + 0.4, BW.BALC.z, -10, BW.BALC.z, BW.BALC.y); light(1, V(BW.BALC.x - 4, BW.BALC.y + 6, BW.BALC.z), '#ffd0a8', 1.2, 16); },
      update(E, lt, t, s) { const t6 = W('mayor', 6), blast = t >= t6, up = easeInOut(clamp((t - (t6 - 0.5)) / 0.45));
        s.m.apply(Object.assign(E.A.idle(t), mix(holdP, blowP, up), blast ? { lean: -10, headX: -14 } : {})); s.m.setExpr(blast ? 'strain' : 'smirk');
        const k = clamp(lt / (W('mayor', 7) - S('mayor'))), sh = blast ? Math.max(0, 1 - (t - t6) * 1.5) * 0.3 : 0;
        E.camMove(K(11.4, 9.0, -16, -100, -12, 15, 42), K(11.4, 9.2, -16, -96, -10, 13.5, 42), k, easeOut, { shake: sh, t });
        const low = bodyPt(s.m, 0, 0.75, 1.9), mp = E.mouthPos(s.m, 1.2); censorAt(s, low.lerp(mp, up));
        for (let i = 0; i < 4; i++) ring(s, i, t, t6 + i * 0.22, mp, -Math.PI / 2, '#fff2d6', 0.9);
        tag(t, W('mayor', 3), '6:00 AM', { y: 0.12, size: 104, color: '#ffffff', bg: '#1b1b2a', stroke: false }); } },
    // the whole street hears it
    { at: 'mayor@7', name: 'mayor2', enter(E, s) { env('big-dawn', -10, 0, -15); rings(s, 4);
        s.n = [P(PJ(0), -11.0, -13.6, 2, -14.4), P(PJ(1), -11.4, -16.6, 2, -15.8)]; },
      update(E, lt, t, s) { s.n.forEach((h, i) => { h.apply(ears(t, i)); h.setExpr(i ? 'angry' : 'squint'); });
        const sh = Math.max(0, 1 - lt * 1.2) * 0.25;
        E.camMove(K(-11.2, 4.2, -15.1, 84, 4, 12.5, 48), K(-11.2, 4.3, -15.1, 86, 3, 11.5, 48), clamp(lt / 1.3), easeOut, { shake: sh, t });
        for (let i = 0; i < 4; i++) ring(s, i, t, W('mayor', 7) - 0.25 + i * 0.22, V(0.5, 5.6, -15.1), -Math.PI / 2, '#fff2d6', 0.8, 9);
        tag(t, W('mayor', 3), '6:00 AM', { y: 0.12, size: 104, color: '#ffffff', bg: '#1b1b2a', stroke: false }); } },

    // ================= me =================
    { at: 'me', name: 'me', enter(E, s) { day(-9, 15, 0); s.l = P(LARRY, -9.4, 16.4, 2, 16.4); },
      update(E, lt, t, s) { s.l.apply(Object.assign(E.A.idle(t), lt > 0.1 ? { armRx: -10, armRz: 120 + Math.sin(t * 10) * 10 } : {})); s.l.setExpr('happy');
        E.camMove(K(-9.4, 4.4, 16.4, 78, 4, 12.6, 42), K(-9.4, 4.4, 16.4, 80, 4, 11.6, 42), clamp(lt / 0.8), easeOut);
        arrow(t, S('me') + 0.15, V(-9.4, 8.9, 19.0), V(-9.4, 6.3, 17.4), { text: 'ME', color: GOLD, ty: 0.2 }); } },

    // ================= small: a tiny box =================
    { at: 'small', name: 'small', enter(E, s) { day(-9, 15, 0); s.l = P(LARRY, -9.4, 16.4, 2, 16.4); s.box = ringBox(1); onBody(s.l, s.box, 0, 1.3, 1.95); },
      update(E, lt, t, s) { s.l.apply(Object.assign(E.A.idle(t), offerP, { headX: 24 })); s.l.setExpr(t > W('small', 2) ? 'sad' : 'neutral');
        const k = clamp(lt / (S('wife1') - S('small')));
        E.camMove(K(-9.4, 3.9, 16.4, 76, 3, 11.0, 40), K(-9.4, 3.8, 16.4, 78, 2, 9.2, 38), k, easeInOut);
        if (t > W('small', 2)) { E.overlay.zoomPunch = Math.max(0, 0.05 * (1 - (t - W('small', 2)) * 4)); meter(t, 0.02, { t0: W('small', 2), title: 'SIZE', value: '2%', y: 0.1 }); } } },

    // ================= wife 1: size doesn't matter =================
    { at: 'wife1', name: 'wife1', enter(E, s) { day(-10, 12, 0); s.l = P(LARRY, -10.6, 13.6, 2, 13.6); s.w = P(LINDA, -10.4, 10.6, 2, 12.2); },
      update(E, lt, t, s) { s.l.apply(Object.assign(E.A.idle(t), slump)); s.l.setExpr('sad');
        s.w.apply(Object.assign(E.A.idle(t, 1), { armLx: -10, armLz: -38, armRz: 38, armRx: -10 }, E.A.talk(t), { headY: 22 })); E.talk(s.w, 'wife1', t, 'happy'); if (t > W('wife1', 6)) s.w.setExpr('smirk');
        const k = clamp(lt / (S('wife2') - S('wife1')));
        E.camMove(K(-10.5, 4.0, 12.1, 90, 3, 15.5, 46), K(-10.5, 4.1, 12.1, 90, 3, 14.2, 46), k, easeOut);
        arrow(t, W('wife1', 1), V(-10.4, 9.4, 11.8), V(-10.4, 6.4, 10.8), { text: 'MY WIFE', color: PINK, ty: 0.2 }); } },

    // ================= wife 2: moved in with Tony =================
    { at: 'wife2', name: 'wife2', enter(E, s) { day(5, 8, 0); s.w = P(LINDA, 0.6, 8.8, 8.2, 6.4); s.sc = suitcase('#ff5fa2'); E.add(s.sc); s.t = P(TONY, 11.4, 5.2, 0, 7.0); chainOn(s.t); },
      update(E, lt, t, s) { const u = clamp(lt / (S('letter') - S('wife2'))); const x = lerp(0.6, 8.0, u), z = lerp(8.8, 6.5, u), ry = faceTo(0.6, 8.8, 8.0, 6.5);
        s.w.root.position.set(x, 0, z); s.w.apply(Object.assign(E.A.walk(t), { armRx: -14, armRz: -6 })); s.w.setExpr('joy');
        s.sc.position.set(x - Math.sin(ry) * 1.3 - Math.cos(ry) * 1.0, 0, z - Math.cos(ry) * 1.3 + Math.sin(ry) * 1.0); s.sc.rotation.set(-0.3, ry, 0);
        s.t.apply(Object.assign(E.A.idle(t), t > W('wife2', 4) ? { armLx: -20, armRx: -20, armLz: 70, armRz: -70, lean: -4 } : { armRx: -10, armRz: 120 + Math.sin(t * 9) * 10 })); s.t.setExpr('smirk');
        E.camMove(K(5.0, 3.8, 7.5, -50, 7, 19, 46), K(5.6, 3.8, 7.0, -52, 7, 17.5, 46), u, easeOut); } },

    // ================= the letter =================
    { at: 'letter', name: 'letter', enter(E, s) { day(-8, 15, 0); s.l = P(LARRY, -7.6, 15.8, 4, 15.8); s.n = notice(); s.n.scale.setScalar(2.3); s.n.rotation.x = -0.15; onBody(s.l, s.n, 0, 1.5, 1.85); },
      update(E, lt, t, s) { s.l.apply(Object.assign(E.A.idle(t), { armLx: -66, armRx: -66, armLz: 18, armRz: -18, headX: 14 })); s.l.setExpr(t > W('letter', 3) ? 'shocked' : 'neutral');
        const k = clamp(lt / (S('rule') - S('letter')));
        E.camMove(K(-7.6, 4.2, 15.8, 84, 5, 10.5, 40), K(-7.6, 4.3, 15.8, 86, 4, 8.6, 38), k, easeInOut);
        tag(t, W('letter', 3), 'FROM: THE MAYOR', { y: 0.13, size: 84, color: GOLD }); } },

    // ================= the rule (the Mayor's voice) =================
    { at: 'rule', name: 'rule', enter(E, s) { day(10, -16, 4); s.m = P(MAYOR, BW.BALC.x + 0.2, BW.BALC.z, -10, BW.BALC.z, BW.BALC.y);
        s.f = [P(FOLK(40), -2, -12, 11, -16), P(FOLK(41), 1, -20, 11, -16), P(FOLK(42), -4.5, -17, 11, -16), P(FOLK(43), 3.0, -9.5, 11, -16)]; },
      update(E, lt, t, s) { s.m.apply(Object.assign(E.A.idle(t), E.A.talk(t), { armRx: -150 + Math.sin(t * 6) * 10, armRz: -10 })); E.talk(s.m, 'rule', t, 'determined');
        s.f.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { headX: -18 })); h.setExpr(t > W('rule', 4) ? (i % 2 ? 'shocked' : 'wow') : 'neutral'); });
        const k = clamp(lt / (S('practice') - S('rule')));
        E.camMove({ pos: [-1.0, 2.4, -14.2], look: [11.2, 10.6, -16.0], fov: 42 }, { pos: [0.6, 2.8, -14.6], look: [11.2, 10.4, -16.0], fov: 38 }, k, easeOut);
        sys(t, S('rule'), 'OFFICIAL NOTICE', [[W('rule', 0), 'THIS FRIDAY:', GOLD], [W('rule', 2), 'EVERY MAN'], [W('rule', 4), 'TAKES HIS OUT'], [W('rule', 7), 'IN FRONT OF', '#ffffff'], [W('rule', 10), 'THE WHOLE TOWN!', RED, true]], { y: 0.2, size: 62 });
        stamp(t, EN('rule') - 0.25, 'MANDATORY', { y: 0.42, size: 104 }); } },

    // ================= practice: alone, door locked =================
    { at: 'practice', name: 'practice', enter(E, s) { env('big-in-night', HW.x, 2, HW.z); light(0, V(HW.x, 0.6, HW.z - 5.0), '#ffd98a', 1.4, 6); },
      update(E, lt, t, s) { const j = Math.sin(t * 2 * Math.PI * 2.53);   // 152 bpm thumps
        C.door.rotation.y = 0.006 * j; C.door.position.z = HW.z - 5.8 + 0.02 * Math.max(0, j);
        const k = clamp(lt / (S('police') - S('practice')));
        E.camMove({ pos: [HW.x + 0.6, 3.4, HW.z + 5.6], look: [HW.x, 2.4, HW.z - 5.8], fov: 50 }, { pos: [HW.x + 0.3, 3.0, HW.z + 3.0], look: [HW.x, 2.3, HW.z - 5.8], fov: 48 }, k, easeInOut);
        const days = Math.min(7, 1 + Math.floor(clamp((t - S('practice')) / (W('practice', 5) - S('practice'))) * 6.99));
        tag(t, S('practice'), 'DAY ' + days, { y: 0.12, size: 96, color: '#ffffff', bg: '#1b1b2a', stroke: false, scale: 1 });
        if (t > W('practice', 5)) lbl('*rhythmic noises*', 0.5, 0.3, { size: 70, color: '#ffe6a8', rot: -4, scale: pop(t, W('practice', 5)) });
        stamp(t, W('practice', 7), 'LOCKED', { y: 0.47, size: 96, bg: '#1b1b2a' }); } },

    // ================= police =================
    { at: 'police', name: 'police', enter(E, s) { env('big-night', -6, 0, 13); s.car = policeCar(); s.car.position.set(-2.6, 0, 15.5); s.car.rotation.y = Math.PI / 2; E.add(s.car);
        s.c1 = P(COP(0), -9.4, 12.4, -12.5, 12.0); s.c2 = P(COP(1), -8.0, 13.6, -12.5, 12.0);
        s.n = [P(PJ(0), 6.6, 20, -10, 12), P(PJ(1), 7.8, 18.4, -10, 12)]; },
      update(E, lt, t, s) { const ph = Math.floor(t * 6) % 2; const rp = s.car.userData.red, bp = s.car.userData.blue;
        rp.material.emissiveIntensity = ph ? 2.2 : 0.1; bp.material.emissiveIntensity = ph ? 0.1 : 2.2;
        light(0, V(-3.6, 3.6, 15.5), '#ff2a3a', ph ? 5 : 0.3, 22); light(1, V(-2.0, 3.6, 15.5), '#2a6bff', ph ? 0.3 : 5, 22);
        s.c1.apply(Object.assign(E.A.idle(t), { armRx: -80 + Math.abs(Math.sin(t * 8)) * 30 })); s.c2.apply(E.A.idle(t, 1)); s.c1.setExpr('determined'); s.c2.setExpr('unimpressed');
        s.n.forEach((h, i) => { h.apply(i === 0 ? E.A.point(t, 0, 1) : E.A.idle(t, i)); h.setExpr(i === 0 ? 'angry' : 'unimpressed'); });
        E.camMove({ pos: [8.6, 6.4, 28.4], look: [-8.4, 3.0, 12.6], fov: 46 }, { pos: [7.8, 6.2, 27.6], look: [-8.6, 3.0, 12.6], fov: 45 }, clamp(lt / 1.6), easeOut);
        E.overlay.tint = ph ? '#ff2a3a' : '#2a6bff'; E.overlay.tintA = 0.07; } },

    // ================= Friday: the whole town =================
    { at: 'friday', name: 'friday', enter(E, s) { day(0, -70, 0); s.u = lineup(); s.f = crowd(30); chainOn(s.u.tony);
        s.bc = hardCase(1.9, 0.8, 1.3, '#1d1d24'); carry(s.u.boss, s.bc, 1, 0.1); s.mc = hardCase(0.9, 0.45, 0.6, '#5a2a10'); carry(s.u.mayor, s.mc, 1);
        s.rb = ringBox(); onBody(s.u.larry, s.rb, 0, 0.9, 1.25); },
      update(E, lt, t, s) { const { tony, boss, mayor, larry } = s.u;
        tony.apply(Object.assign(E.A.idle(t), proud)); boss.apply(Object.assign(E.A.idle(t, 1), proud)); mayor.apply(Object.assign(E.A.idle(t, 2), proud, { armLx: -10, armLz: 120 + Math.sin(t * 9) * 12 }));
        larry.apply(Object.assign(E.A.idle(t, 3), { armLx: -50, armRx: -50, armLz: 10, armRz: -10, headX: 10 })); tony.setExpr('smirk'); boss.setExpr('smirk'); mayor.setExpr('happy'); larry.setExpr('scared');
        s.f.forEach((h, i) => { h.apply(i % 3 === 0 ? E.A.cheer(t, h.__ph) : E.A.idle(t, h.__ph)); h.setExpr(i % 3 === 0 ? 'joy' : 'happy'); });
        const k = clamp(lt / (EN('friday') - S('friday') + 0.1));
        E.camMove({ pos: [2, 24, -26], look: [0, 6, -78], fov: 52 }, { pos: [0.8, 10.5, -40], look: [0, 6.2, -79], fov: 52 }, k, easeInOut); } },

    // ================= Tony goes first =================
    { at: 'tonyfirst', name: 'tonyfirst', enter(E, s) { day(-6, -76, 0); s.u = lineup(); chainOn(s.u.tony); },
      update(E, lt, t, s) { const { tony, boss, mayor, larry } = s.u;
        tony.apply(Object.assign(E.A.idle(t), { armLx: -120, armLz: 40, lean: -4, headY: 24 })); tony.setExpr('smirk');
        [boss, mayor, larry].forEach((h, i) => { h.apply(E.A.idle(t, i)); h.setExpr(i === 2 ? 'scared' : 'smirk'); });
        const k = clamp(lt / (S('bass') - S('tonyfirst')));
        E.camMove(K(-6.6, 6.8, -79, 14, 4, 16, 46), K(-6.6, 7.0, -79, 12, 4, 14.5, 46), k, easeOut); } },

    // ================= the reveal: a double bass =================
    { at: 'bass', name: 'bass', enter(E, s) { day(-6, -76, 0); s.u = lineup(); chainOn(s.u.tony); s.f = {}; },
      update(E, lt, t, s) { const { tony, bc } = s.u; const u = clamp(lt / 0.55);
        bc.sh.position.y = 0.95 + easeIn(u) * 16; bc.sh.rotation.z = u * 0.9; bc.sh.children[0].material.opacity = 1 - clamp((u - 0.5) / 0.5);
        tony.apply(Object.assign(E.A.idle(t), lt < 0.4 ? { armLx: -165, armLz: 20 } : pluckP(t))); tony.setExpr('smirk');
        once(s, 'cf', () => confetti(S('bass') + 0.15, V(XS.cart, 12, SZ - 0.6), 26, 7));
        E.camMove(K(-6.2, 7.2, -79.4, 10, 4, 15.5, 48), K(-6.2, 7.2, -79.4, 8, 4, 14.5, 48), clamp(lt / 1.0), easeOut);
        tag(t, W('bass', 1), 'DOUBLE BASS', { y: 0.12, size: 104, color: GOLD }); } },

    // ================= the boss: a tuba =================
    { at: 'tuba', name: 'tuba', enter(E, s) { day(0, -76, 0); s.u = lineup({ covered: false }); chainOn(s.u.tony); s.tb = tubaOn(s.u.boss); },
      update(E, lt, t, s) { const { tony, boss, mayor, larry } = s.u; const up = clamp(lt / 0.4);
        s.tb.position.y = lerp(-2.4, -1.55, easeOut(up)); boss.apply(Object.assign(E.A.idle(t), hugP, t > W('tuba', 2) ? { lean: -6, headX: -10 } : {})); boss.setExpr(t > W('tuba', 2) ? 'joy' : 'smirk');
        tony.apply(pluckP(t)); mayor.apply(E.A.idle(t, 2)); larry.apply(E.A.idle(t, 3)); larry.setExpr('scared');
        E.camMove(K(0.2, 5.8, -79, 0, 4, 12.5, 42), K(0.2, 5.9, -79, 0, 4, 11.5, 42), clamp(lt / 1.1), easeOut);
        tag(t, W('tuba', 3), 'TUBA', { y: 0.12, size: 120, color: GOLD }); } },

    // ================= the Mayor: a trumpet =================
    { at: 'trumpet', name: 'trumpet', enter(E, s) { day(3, -76, 0); s.u = lineup({ covered: false }); chainOn(s.u.tony); rings(s, 3); trumpetOn(s.u.mayor); tubaOn(s.u.boss); },
      update(E, lt, t, s) { const { tony, boss, mayor, larry } = s.u; const blow = t > W('trumpet', 2);
        mayor.apply(Object.assign(E.A.idle(t), blowP, blow ? { lean: -10, headX: -12 } : {})); mayor.setExpr(blow ? 'strain' : 'determined');
        tony.apply(pluckP(t)); boss.apply(Object.assign(E.A.idle(t, 1), hugP)); larry.apply(E.A.idle(t, 3)); larry.setExpr('scared');
        E.camMove(K(3.8, 6.8, -79, 26, 4, 11.5, 40), K(3.8, 6.9, -79, 24, 4, 10.5, 40), clamp(lt / 1.1), easeOut);
        const mp = E.mouthPos(mayor, 2.0); mp.y += 1.0; for (let i = 0; i < 3; i++) ring(s, i, t, W('trumpet', 2) + i * 0.2, mp, 0, '#fff2d6', 0.8);
        tag(t, W('trumpet', 3), 'TRUMPET', { y: 0.12, size: 110, color: GOLD }); } },

    // ================= Larry's turn =================
    { at: 'turn', name: 'turn', enter(E, s) { day(6, -76, 0); s.u = lineup({ covered: false }); chainOn(s.u.tony); tubaOn(s.u.boss); trumpetOn(s.u.mayor); s.rb = ringBox(); onBody(s.u.larry, s.rb, 0, 1.3, 1.95); },
      update(E, lt, t, s) { const { tony, boss, mayor, larry } = s.u; const u = clamp(lt / 1.0);
        larry.root.position.x = lerp(XS.larry, 6.2, easeInOut(u)); larry.root.position.z = lerp(SZ, SZ + 1.6, easeInOut(u));
        larry.apply(Object.assign(lt < 1.0 ? E.A.walk(t, 0, 0.6) : E.A.idle(t), offerP, { headX: 8 })); larry.setExpr('scared');
        [tony, boss, mayor].forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), i === 1 ? hugP : {}, { headY: 26 })); h.setExpr('smirk'); });
        light(0, V(larry.root.position.x, 14, SZ + 3), '#fff6dc', 3.2, 22); C.spots.forEach((sp) => { sp.material.emissiveIntensity = 1.6; });
        E.overlay.vignette = 0.55;
        E.camMove(K(5.6, 5.4, -78.2, -12, 4, 14, 42), K(5.8, 5.5, -78.0, -10, 4, 13, 42), clamp(lt / 1.3), easeOut); } },

    // ================= he slowly pulls his out =================
    { at: 'pulled', name: 'pulled', enter(E, s) { day(6, -76, 0); s.l = P(LARRY, 6.2, SZ + 1.6, 6.2, SZ + 12, DK); s.rb = ringBox(); onBody(s.l, s.rb, 0, 1.3, 1.95); },
      update(E, lt, t, s) { const u = clamp((t - W('pulled', 1)) / (EN('pulled') - W('pulled', 1))); s.rb.userData.lid.rotation.x = -easeInOut(u) * 1.7;
        s.l.apply(Object.assign(E.A.idle(t), offerP, { headX: 18 })); s.l.setExpr('strain');
        light(0, V(6.2, 12, SZ + 4), '#fff6dc', 2.6, 20); E.overlay.vignette = 0.6;
        E.camMove(K(6.2, 5.0, SZ + 1.6, 0, 3, 10.5, 40), K(6.2, 4.8, SZ + 1.6, 0, 2, 8.4, 38), clamp(lt / (S('triangle') - S('pulled'))), easeInOut); } },

    // ================= a triangle =================
    { at: 'triangle', name: 'triangle', enter(E, s) { day(6, -76, 0); s.l = P(LARRY, 6.2, SZ + 1.6, 6.2, SZ + 12, DK); s.tri = triOn(s.l); s.f = {}; },
      update(E, lt, t, s) { const t0 = W('triangle', 1), hit = triHit(t, t0); s.l.apply(Object.assign(E.A.idle(t), triP(t, hit))); s.l.setExpr('joy');
        s.tri.rotation.z = t > t0 ? Math.sin((t - t0) * 30) * 0.08 * Math.max(0, 1 - (t - t0) * 2) : 0;
        once(s, 'sp', () => sparkle(t0, bodyPt(s.l, -0.55, 2.55, 1.25), 10, '#ffffff', 0.25));
        light(0, V(6.2, 12, SZ + 4), '#fff6dc', 2.6, 20); E.overlay.vignette = 0.5;
        E.camMove(K(5.9, 5.8, SZ + 1.8, 0, 0, 8.0, 36), K(5.9, 5.8, SZ + 1.8, 0, 0, 7.0, 34), clamp(lt / 0.9), easeOut);
        if (t > t0) { E.overlay.zoomPunch = Math.max(0, 0.06 * (1 - (t - t0) * 4)); lbl('triangle', 0.5, 0.2, { size: 40, color: '#ffffff', scale: pop(t, t0) }); } } },

    // ================= everyone laughed =================
    { at: 'laughed', name: 'laughed', enter(E, s) { day(0, -60, 0); s.f = crowd(30, { skip: [[-1.0, -62.4]] }); s.w = P(LINDA, -1.0, -62.4, -1, -80); },
      update(E, lt, t, s) { s.f.forEach((h, i) => { h.apply(i % 2 ? E.A.laughPoint(t, h.__ph) : Object.assign(E.A.idle(t, h.__ph), { lean: -10, headX: -14 })); h.setExpr('laugh'); });
        s.w.apply(E.A.laughPoint(t, 0.7)); s.w.setExpr('laugh');
        E.camMove({ pos: [3.0, 7.2, -73.6], look: [-0.6, 4.4, -60], fov: 50 }, { pos: [2.6, 7.0, -73.0], look: [-0.8, 4.4, -60], fov: 48 }, clamp(lt / 1.2), easeOut); } },

    // ================= the band loses the beat =================
    { at: 'lost', name: 'lost', enter(E, s) { day(2, -76, 0); s.u = lineup({ covered: false }); chainOn(s.u.tony); tubaOn(s.u.boss); trumpetOn(s.u.mayor);
        s.u.larry.root.position.set(6.6, DK, SZ + 1.2); triOn(s.u.larry); },
      update(E, lt, t, s) { const { tony, boss, mayor, larry } = s.u; const chaos = clamp((t - W('lost', 4)) / 0.4);
        tony.apply(pluckP(t * (1 + chaos * 0.7))); tony.setExpr(chaos > 0.5 ? 'strain' : 'smirk');
        boss.apply(Object.assign(E.A.idle(t, 1), hugP, { lean: -8 + Math.sin(t * 7) * 6 * chaos })); boss.setExpr(chaos > 0.5 ? 'strain' : 'joy');
        mayor.apply(Object.assign(E.A.idle(t, 2), blowP, { roll: Math.sin(t * 5) * 6 * chaos })); mayor.setExpr(chaos > 0.5 ? 'strain' : 'determined');
        larry.apply(Object.assign(E.A.idle(t, 3), { armLx: -40, armLz: 8, armRx: -20, headY: -20 })); larry.setExpr('scared');
        E.camMove(K(2.4, 6.4, -79, 0, 4, 16, 50), K(2.4, 6.4, -79, 0, 4, 15, 50), clamp(lt / 2), easeOut, { shake: chaos * 0.12, t });
        meter(t, lerp(0.9, 0.08, chaos), { title: 'BEAT', value: chaos > 0.5 ? 'OUT OF SYNC' : 'IN SYNC', y: 0.1 }); } },

    // ================= the triangle saves the show =================
    { at: 'saved', name: 'saved', enter(E, s) { day(2, -76, 0); s.u = lineup({ covered: false }); chainOn(s.u.tony); tubaOn(s.u.boss); trumpetOn(s.u.mayor);
        s.u.larry.root.position.set(4.6, DK, SZ + 2.6); s.u.larry.root.rotation.y = 0; s.tri = triOn(s.u.larry); s.f = {}; },
      update(E, lt, t, s) { const { tony, boss, mayor, larry } = s.u; const t0 = W('saved', 0), beat = 60 / 120, ph = (t - t0) / beat, hit = ph > 0 ? Math.max(0, 1 - (ph % 1) * 4) : 0;
        larry.apply(Object.assign(E.A.idle(t), triP(t, hit), { lean: -6 })); larry.setExpr('determined');
        s.tri.rotation.z = Math.sin(t * 30) * 0.05 * hit;
        once(s, 'sp', () => { for (let b = 0; b < 6; b++) sparkle(t0 + b * beat, bodyPt(larry, -0.55, 2.55, 1.25), 5, '#ffffff', 0.16); });
        const sync = clamp((t - W('saved', 3)) / 0.6);
        tony.apply(pluckP(t)); tony.setExpr(sync > 0.5 ? 'joy' : 'strain'); boss.apply(Object.assign(E.A.idle(t, 1), hugP, { bob: Math.abs(Math.sin(t * Math.PI * 2)) * 0.08 })); boss.setExpr(sync > 0.5 ? 'joy' : 'strain');
        mayor.apply(Object.assign(E.A.idle(t, 2), blowP)); mayor.setExpr('determined');
        light(0, V(4.6, 12, SZ + 6), '#fff6dc', 2.4, 22); C.spots.forEach((sp) => { sp.material.emissiveIntensity = 1.6; });
        const k = clamp(lt / (S('home') - S('saved')));
        E.camMove(K(4.4, 5.6, SZ + 2.6, 0, -4, 12, 46), K(4.4, 5.8, SZ + 2.6, 0, -2, 10.5, 44), k, easeInOut);
        meter(t, lerp(0.08, 1, sync), { title: 'BEAT', value: sync > 0.5 ? '100% IN SYNC' : 'OUT OF SYNC', y: 0.1 }); } },

    // ================= that night, my wife came home =================
    { at: 'home', name: 'home', enter(E, s) { env('big-dusk', -8, 0, 10); s.l = P(LARRY, -10.8, 10.0, -4, 16); s.w = P(LINDA, -1.0, 10.0, -12, 10.0); s.sc = suitcase('#ff5fa2'); E.add(s.sc); },
      update(E, lt, t, s) { const u = clamp(lt / (S('rhythm') - S('home') - 0.2)); const x = lerp(-1.0, -7.8, easeOut(u));
        s.w.root.position.x = x; s.w.apply(u < 0.98 ? E.A.walk(t) : E.A.idle(t)); s.w.setExpr('happy'); s.sc.position.set(x + 1.4, 0, 10.9); s.sc.rotation.set(-0.3, -Math.PI / 2, 0);
        s.l.apply(Object.assign(E.A.idle(t), { armRx: -20 })); s.l.setExpr(t > W('home', 3) ? 'joy' : 'wow');
        E.camMove(K(-8.6, 4.2, 10.0, -16, 4, 15.5, 46), K(-9.0, 4.3, 10.0, -14, 4, 14.2, 46), u, easeOut); } },

    // ================= "It's the rhythm, Larry." =================
    { at: 'rhythm', name: 'rhythm', enter(E, s) { env('big-dusk', -9, 0, 10); s.l = P(LARRY, -10.4, 10.0, -7.6, 14.2); s.w = P(LINDA, -7.6, 10.0, -10.4, 14.2); s.tri = onBody(s.l, triangle(1.0), -1.7, 3.5, 0.9); s.f = {}; },
      update(E, lt, t, s) { const tH = W('rhythm', 9) + 0.55, hit = triHit(t, tH);
        s.w.apply(Object.assign(E.A.idle(t, 1), E.A.talk(t), t > W('rhythm', 6) ? { headZ: 10 } : {})); E.talk(s.w, 'rhythm', t, 'happy'); if (t > W('rhythm', 7)) s.w.setExpr('smirk');
        s.l.apply(Object.assign(E.A.idle(t), t > W('rhythm', 8) ? { armRx: -158, armRz: -24, armLx: -80 + hit * 18, armLz: 34 } : { armLx: -10 })); s.l.setExpr(t > W('rhythm', 8) ? 'joy' : 'wow');
        s.tri.visible = t > W('rhythm', 8);
        if (t > tH) once(s, 'sp', () => sparkle(tH, bodyPt(s.l, -1.7, 3.5, 0.9), 10, '#ffffff', 0.25));
        const k = clamp(lt / (EN('rhythm') - S('rhythm') + 1.2));
        E.camMove(K(-9.2, 4.5, 10.0, -15, 4, 13.0, 44), K(-9.6, 4.7, 10.0, -15, 3, 12.0, 42), k, easeInOut);
        if (t > tH) { E.overlay.zoomPunch = Math.max(0, 0.05 * (1 - (t - tH) * 4)); lbl('ding!', 0.3, 0.3, { size: 84, color: '#ffffff', rot: -8, scale: pop(t, tH) }); } } },
  ];
  return shots;
}

export const cues = [
  { at: 0, music: 'lounge' }, { at: 'hook@9', sfx: 'ding', db: -12 },
  { at: 'tony', sfx: 'squeak', db: -8 }, { at: 'tony@6', sfx: 'wow', db: -6 },
  { at: 'boss@2', sfx: 'sparkle', db: -4 }, { at: 'boss@4', sfx: 'gasp', db: -4 },
  { at: 'mayor@6', sfx: 'blat', db: -4 }, { at: 'mayor@6', offset: 0.35, sfx: 'birds', db: -8 },
  { at: 'me', music: 'sad' }, { at: 'small@2', sfx: 'trombone', db: -6 },
  { at: 'wife2@5', sfx: 'scratch', db: -6 }, { at: 'wife2@5', music: 'stop' },
  { at: 'letter', music: 'tension' }, { at: 'letter@3', sfx: 'whoosh', db: -8 }, { at: 'rule@10', sfx: 'dundun', db: -6 }, { at: 'rule', offset: 3.9, sfx: 'punch', db: -4 },
  { at: 'practice', music: 'sneaky' }, { at: 'practice@2', sfx: 'knocks', db: -6 }, { at: 'practice@7', sfx: 'beep', db: -10 },
  { at: 'police', sfx: 'siren', db: -6 },
  { at: 'friday', music: 'stage' }, { at: 'friday', sfx: 'cheer', db: -6 },
  { at: 'tonyfirst', offset: -0.3, sfx: 'drumroll', db: -4 }, { at: 'tonyfirst', offset: -0.3, music: 'reveal' },
  { at: 'bass', sfx: 'wow', db: -4 }, { at: 'bass@1', sfx: 'bass', db: 0 },
  { at: 'tuba@2', sfx: 'tuba', db: -2 }, { at: 'trumpet@2', sfx: 'fanfare', db: -2 },
  { at: 'turn', music: 'stop' }, { at: 'turn', sfx: 'crickets', db: -6 }, { at: 'pulled@1', sfx: 'ooh', db: -6 },
  { at: 'triangle@1', sfx: 'triangle', db: 0 }, { at: 'laughed', sfx: 'laugh', db: -2 },
  { at: 'lost', music: 'band' }, { at: 'lost@4', music: 'chaos' },
  { at: 'saved', music: 'groove' },
  { at: 'home', music: 'sweet' }, { at: 'rhythm@9', offset: 0.55, sfx: 'triangle', db: 0 },
];
