// "In this town, someone always has to hold up the sky." (Skytown: the sky is a real slab with clouds stuck to it)
// Carl let go for one second and the giraffe is a horse now. Today it is Huss's turn: an itchy nose, pants that fall down, tuna.
// At midnight somebody knocks from above: upstairs is another town, and there somebody has to hold down the ground.
// They let go, nothing happens ... until the town starts to shake, because all of it sits in the viewer's hand.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, texMat, canvasTex, roundRect, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { squircle } from './shapes.js';
import { stage, HUSS, TP, KID, SK, INK } from './stage.js';
import { FT, glowSpr, std } from './kit.js';
import { boxers } from './world_gulch.js';
import { skyWorld, Y, TOP, hardHat, pigeon, nest, floorLamp, suitcase, sandwich, phoneProp, cake, heart, books, bandAid, starOn, discoBall } from './world_sky.js';
import { beam, NEON } from './world_neon.js';
import { D } from './dances.js';
import { FACE } from './chars.js';
FACE.hd = true;

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { U: '#ff9ecb', M: '#ffc08a', O: '#cdb8ff' }, y: 0.655, size: 100, max: 2, maxChars: 13 };

const LOOK = {
  day: { top: '#ffd79a', mid: '#ffe8c4', bot: '#fff8ea', fog: '#ffecd0', fogN: 120, fogF: 520, hemi: ['#fff9ee', '#a8d488', 1.5], sun: ['#fff0d4', 2.5], amb: 0.3, dir: [26, 34, 60] },
  eve: { top: '#ff9a7a', mid: '#ffc090', bot: '#ffe6c0', fog: '#ffc8a0', fogN: 110, fogF: 480, hemi: ['#ffe4cc', '#b0a070', 1.35], sun: ['#ffc890', 2.4], amb: 0.3, dir: [-40, 24, 56] },
  night: { top: '#1d1650', mid: '#43348c', bot: '#8a5aa8', fog: '#3a2f78', fogN: 80, fogF: 380, hemi: ['#b4b8ff', '#4a4a86', 1.0], sun: ['#c4ceff', 1.25], amb: 0.26, dir: [-26, 34, 60] },
  up: { top: '#8fe4ff', mid: '#d2f4ff', bot: '#fff0fa', fog: '#e4f2ff', fogN: 110, fogF: 480, hemi: ['#ffffff', '#ffc0e0', 1.5], sun: ['#fff0dc', 2.5], amb: 0.3, dir: [26, 44, 56] },
  party: { top: '#2a0a6e', mid: '#ff2fa8', bot: '#ffb53a', fog: '#8a2fd0', fogN: 80, fogF: 340, hemi: ['#ffd8ff', '#6a4ae0', 1.25], sun: ['#ffc0f0', 1.75], amb: 0.34, dir: [-22, 40, 60] },
  desk: { top: '#2a1f4a', mid: '#5a3f86', bot: '#c88a9a', fog: '#4a3a70', fogN: 200, fogF: 900, hemi: ['#fff0e4', '#7a6aa0', 1.35], sun: ['#ffe8cc', 2.5], amb: 0.34, dir: [-30, 40, 50] },
};
const CARL = { name: 'carl', skin: '#f2c7a5', shirt: '#ffd23a', style: 'stripes', stripe: '#ff7a2a', pants: '#3a5a8a', hair: 'none', shoes: '#5a3a22', face: { mustache: true, eye: '#2fa35a' }, hairColor: '#6a3a1a', scale: 0.96 };
const MAYOR = { name: 'mayor', skin: '#f2c7a5', shirt: '#2b3350', style: 'suit', tie: '#e2394c', sash: '#ffc928', pants: '#2b3350', shoes: '#1d1d1d', hat: 'tophat', hairColor: '#eef0f6', face: { eye: '#2f86e0' }, scale: 1.0 };
const GRAN = { name: 'gran', skin: '#f2c7a5', shirt: '#b06ad8', style: 'cardigan', pants: '#5a4a8a', hair: 'bun', hairColor: '#e4e4ec', shoes: '#ff5fa2', face: { glasses: true, blush: true, eye: '#2f86e0' }, scale: 0.98 };
const UMA = { name: 'uma', skin: '#e8b48c', shirt: '#ff5fb0', style: 'stripes', stripe: '#ffffff', pants: '#7a4ad8', hair: 'none', hairColor: '#4a2a6a', shoes: '#19c8b8', face: { blush: true, eye: '#8a4af0', lash: true }, scale: 0.60 };
const GROOM = { name: 'groom', skin: '#f0cdb0', shirt: '#4a4658', style: 'suit', tie: '#c8c0d4', pants: '#4a4658', hair: 'none', hairColor: '#eef0f6', shoes: '#3a3440', face: { mustache: true, eye: '#5a7a9a' }, scale: 0.98 };
const BRIDE = { name: 'bride', skin: '#f0cdb0', shirt: '#f4ecdc', style: 'plain', pants: '#f4ecdc', hair: 'bun', hairColor: '#e8e8f0', shoes: '#d8c8b8', face: { glasses: true, eye: '#5a7a9a', lash: true }, scale: 0.92 };

export function buildShots(E) {
  const C = skyWorld(E), ST = stage(E, C, LOOK); E.scene.updateMatrixWorld(true);
  const { T, V, L, W, S, EN, CONF, CROSS, D2, P, at, bigPuff, bitsUpdate, blink, burst, clearBits, crowdFace, faceTo, finger, flame, hp, huss, inHand, lbl, light, look, mixP, mv, once, pop, puff, punch, put, ramp, scr, shake, smoke, sparkles, sparks, steam, tag } = ST;
  const A = E.A, PL = Y.PL, SKY = Y.B, HZ = Y.HZ, BH = 2.43, BY = PL + BH, HIPS = { armLz: -34, armRz: 34, armLx: 16, armRx: 16 }, UP2 = { armLx: -178, armRx: -178, armLz: -14, armRz: 14 };
  const PCOL = ['#ffffff', '#ffd24a', '#ff5a78', '#7dffa8', '#6fb8ff'];

  // ---------------- plumbing ----------------
  const shots = [];
  const sky = (d) => C.sag(-d);                                        // d = how far the sky has come down
  const slab = (m) => { C.tall.visible = m === 'tall'; C.thin.visible = m !== 'tall'; C.up.visible = m !== 'tall'; C.lid.position.z = m === 'cut' ? -9.8 : 0; C.hat.visible = m !== 'cut'; };
  const reset = () => { sky(0); slab('tall'); C.hat.userData.open(0); C.hat.visible = false; C.gir.userData.neckTo(0); C.gir.userData.lids(0.25); C.gir.userData.look(0, 0); C.gir.rotation.y = 0.12; C.gir.visible = C.zs.visible = C.pen.visible = true; C.zs.userData.set(1); C.zs.rotation.set(0, -0.12, 0); C.sign.userData.set("DON'T LET GO"); C.sign.visible = C.town.visible = C.tw.visible = C.root.visible = true; };
  const add = (at0, name, lk, enter, update, extra = {}) => shots.push(Object.assign({ at: at0, name,
    enter: (E, s) => { E.setEnv('keytown'); clearBits(); s.f = {}; s.fp = s.fp || [0, 10, 16]; reset(); E.captions.style.y = extra.capY ?? 0.655; if (extra.slab) slab(extra.slab); if (extra.hatch) C.hat.visible = true; enter && enter(E, s); },
    update: (E, lt, t, s) => { E.now = t; const q = typeof lk === 'function' ? lk(t, lt) : [lk, lk, 0]; look(...q); const n = (k) => (k === 'night' || k === 'eve' || k === 'party' ? k : 'day'); C.paint(n(q[0]), n(q[1]), q[2]); for (const p of E.points) { p.intensity = 0; p.distance = 40; } E.focus(...s.fp); C.wind(t); update(E, lt, t, s); bitsUpdate(t); C.dome.position.copy(E.camera.position); } }, extra));

  // ---------------- holding up the sky ----------------
  // arms always end exactly at the sky: their length follows from where the holder stands and how low the sky is
  const reach = (h, p, side = 0) => { const q = p.squash ?? 1, top = (SKY + C.lid.position.y - 0.03 - h.root.position.y) / h.base, k = clamp((top - (2.0 + (p.bob ?? 0) + 1.62 * q)) / (1.6 * q), 0.35, 3.4); if (side <= 0) h.armL.scale.y = k; if (side >= 0) h.armR.scale.y = k; return k; };
  const free = (h) => { h.armL.scale.y = h.armR.scale.y = 1; };
  const HOLD = { armLx: -178, armRx: -178, armLz: -7, armRz: 7, legLz: -6, legRz: 6 };
  const hold = (h, t, o = {}) => { const e = o.e ?? 1, p = Object.assign({}, HOLD, { roll: Math.sin(t * 43) * 0.7 * e, headZ: Math.sin(t * 31) * 1.2 * e, bob: Math.sin(t * 5.1) * 0.025 * e }, o.p || {}); h.apply(p); reach(h, p); return p; };
  const STK = [['#ff5a6e', 2.7, 0.52, 2.1, 0.08], ['#3f8fe0', 2.5, 0.46, 2.0, -0.14], ['#ffc22e', 2.6, 0.50, 1.9, 0.10], ['#2fb27a', 2.3, 0.48, 1.9, -0.05], ['#9a6bff', 2.2, 0.47, 1.8, 0.16]];
  const holder = (s, o = {}) => { s.bk = put(books(STK), 0, PL, HZ); s.h = huss(0, HZ, o.tx ?? 0, o.tz ?? 60, BY); if (o.bare) { boxers(s.h, HUSS.skin, HUSS.shoes); if (o.bare !== 2) { s.tr = trousers(s.h); s.tr(1); } } return s.h; };
  // the pants: k = 0 on, 1 = around the ankles
  const trousers = (h) => { const m = mat(HUSS.pants, { roughness: 0.85 }), dk = mat('#22304f', { roughness: 0.85 }), G = [h.legL, h.legR].map((l, i) => { const g = new T.Group(); l.add(g); const tube = at(mesh(rbox(1.22, 1, 1.22, 0.13), m), 0, 0, 0, g), f = [0, 1, 2].map((q) => { const r = at(mesh(rbox(1.36 - q * 0.05, 0.30, 1.36 - q * 0.05, 0.13), q === 2 ? dk : m), (i ? 0.05 : -0.05) * q, -1.62 + q * 0.24, 0.03, g); r.rotation.set(0.06 * (q - 1), 0.25 * (i ? 1 : -1) * q, 0.07 * (1 - q)); return r; }); return { tube, f }; });
    const hip = at(mesh(rbox(2.24, 0.5, 1.26, 0.14), m), 0, 0.05, 0, h.body), belt = at(mesh(rbox(2.28, 0.2, 1.30, 0.08), mat('#5a3a22')), 0, 0.26, 0, h.body), bk = at(mesh(rbox(0.36, 0.28, 0.1, 0.04), mat('#ffc928', { metalness: 0.5, roughness: 0.3 })), 0, 0.26, 0.66, h.body);
    return (k) => { const top = lerp(0.10, -1.02, k), bot = -1.70; for (const g of G) { g.tube.scale.y = Math.max(0.02, top - bot); g.tube.position.y = (top + bot) / 2; g.tube.visible = k < 0.98; g.f.forEach((r, q) => { r.visible = k > 0.35 + q * 0.2; }); } const y = lerp(0.05, -1.00, k); hip.position.y = y; hip.scale.y = lerp(1, 0.62, k); belt.position.y = y + lerp(0.21, 0.14, k); bk.position.y = belt.position.y; hip.rotation.z = belt.rotation.z = 0.07 * k; }; };
  const butterfly = () => { const g = new T.Group(), sh = new T.Shape(); sh.moveTo(0, 0.05); sh.bezierCurveTo(0.2, 0.75, 1.05, 0.75, 0.95, 0.15); sh.bezierCurveTo(0.95, -0.05, 0.6, -0.08, 0.5, -0.05); sh.bezierCurveTo(0.95, -0.25, 0.7, -0.75, 0.38, -0.6); sh.bezierCurveTo(0.15, -0.5, 0.05, -0.2, 0, -0.05); const geo = new T.ShapeGeometry(sh, 14), m = new T.MeshStandardMaterial({ color: '#8a4aff', emissive: '#6a2aff', emissiveIntensity: 0.35, side: T.DoubleSide, roughness: 0.6 }), m2 = new T.MeshStandardMaterial({ color: '#ffd24a', emissive: '#ffb02a', emissiveIntensity: 0.3, side: T.DoubleSide }); const W2 = [-1, 1].map((q) => { const w = new T.Group(); g.add(w); const a = new T.Mesh(geo, m); a.scale.x = q; w.add(a); for (const [x, y, r] of [[0.62, 0.30, 0.15], [0.42, -0.36, 0.10]]) { const d = new T.Mesh(new T.CircleGeometry(r, 16), m2); d.position.set(x * q, y, 0.012); w.add(d); const d2 = d.clone(); d2.position.z = -0.012; w.add(d2); } return w; });
    at(mesh(squircle(0.07, 0.36, 0.07, 2.2, 12, 10), mat('#2b2040')), 0, 0, 0, g); for (const q of [-1, 1]) { const l = at(mesh(cyl(0.012, 0.012, 0.34, 5), mat('#2b2040'), { cast: false }), q * 0.08, 0.48, 0.02, g); l.rotation.z = -q * 0.4; } g.userData.flap = (t, f = 9, a = 1) => { const k = (0.55 + 0.55 * Math.sin(t * f * 2)) * a; W2[0].rotation.y = -k; W2[1].rotation.y = k; }; return g; };
  const tails = (h, col) => { const m = mat(col, { roughness: 0.8 }), hd = h.head; const cap = at(mesh(squircle(0.70, 0.34, 0.66, 3.4, 32, 16), m), 0, 1.02, -0.05, hd); at(mesh(squircle(0.70, 0.52, 0.22, 3.4, 28, 16), m), 0, 0.72, -0.48, hd); h.pt = [-1, 1].map((q) => { const g = new T.Group(); at(g, q * 0.74, 1.02, -0.12, hd); at(mesh(torus(0.15, 0.07, 8, 16), mat('#19c8b8')), 0, 0, 0, g); at(mesh(squircle(0.26, 0.60, 0.26, 2.4, 20, 16), m), 0, -0.52, 0, g); return g; }); return h; };
  const uma = (x, y, z, o = {}) => { const h = P(UMA, x, z, x, 60, y); tails(h, UMA.hairColor); h.root.rotation.set(0, o.ry ?? 0, Math.PI); return h; };       // upside down; y = where her feet are
  const umaHang = (h, t, a = 0) => { h.pt.forEach((g, i) => { g.rotation.z = Math.PI + (i ? -1 : 1) * 0.35 + Math.sin(t * 7 + i) * 0.12 + a; }); };           // pigtails hang towards our ground
  const umaHold = (h, t, y0 = TOP, e = 1) => { const p = { armLx: -178, armRx: -178, armLz: -8, armRz: 8, legLx: 10 + Math.sin(t * 9) * 12 * e, legRx: -10 - Math.sin(t * 9) * 12 * e, legLz: -8, legRz: 8, headX: -10, roll: Math.sin(t * 41) * 0.8 * e }; h.apply(p); const k = clamp(((h.root.position.y - y0) / h.base - 3.62) / 1.6, 0.4, 3); h.armL.scale.y = h.armR.scale.y = k; };
  const PHONEC = ['#2b2440', '#ff5fa2', '#3f8fe0', '#ffc22e', '#19b8a8', '#ffffff'];
  // people on the ground in front of the tower
  const crowd = (list, o = {}) => list.map(([x, z], i) => P(i % 4 === 3 ? KID(i + (o.k || 0)) : TP(i + (o.k || 0), { scale: 0.90 + (i % 3) * 0.05 }), x, z, o.tx ?? 0, o.tz ?? HZ, 0));
  const dustFall = (t0, p, n = 10, w = 1.6) => { burst(t0, p, n, { cols: ['#8fd0ff', '#ffffff', '#5ab0ff'], size: 0.16, speed: 1.2, k: 1.5, fall: 0.3, grav: 9, up: -0.6, life: 1.1, seed: Math.round(t0 * 100), fx: true, shape: 'sq' }); };
  const sweat = (s, t, h, n = 6, sc = 1) => { if (!s.sw) { const g = sphere(0.085, 10, 8), m = mat('#9fe0ff', { roughness: 0.1, emissive: '#3f9fe8', emissiveIntensity: 0.35 }); s.sw = Array.from({ length: n }, () => { const q = new T.Mesh(g, m); q.castShadow = false; E.add(q); return q; }); } const p = hp(h, 0.14); s.sw.forEach((q, i) => { const u = (t * 1.3 + i / n) % 1, sd = i % 2 ? 1 : -1; q.position.set(p.x + sd * (0.40 + 0.75 * u) * sc, p.y + (0.35 * u - 1.5 * u * u) * sc + 0.1, p.z + 0.28 * sc); q.scale.set(sc, sc * 1.35, sc); }); };
