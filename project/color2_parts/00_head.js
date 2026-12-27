// "The Boy With One Color", Part 2. The champion stole every colour in town, and every door in his tower opens only for the right dance.
// Grandma knows every dance but is gray and cannot hear music. Huss knows one move but can hear. "You be my ears. I'll be your legs."
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, texMat, canvasTex, roundRect, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { stage, HUSS, TP, KID, SK, INK } from './stage.js';
import { FT, glowSpr } from './kit.js';
import { squircle } from './shapes.js';
import { neonWorld, trim, dressPrism, PRISM, grayOf, gray, ribbon, rainbowMat, glowM, NEON, FR, speaker, edged, beam, U } from './world_neon.js';
import { D } from './dances.js';
import { FACE } from './chars.js';
FACE.hd = true;
import { towerWorld, bigJar, glove } from './world_tower.js';

export const captionStyle = { mode: 'chunk', hi: '#FFE600', hiBy: { G: '#ff9ad8', T: '#ff5a6e', D: '#5ff0ff' }, y: 0.655, size: 100, max: 2, maxChars: 13 };

const LOOK = {
  party: { top: '#12063c', mid: '#5a1ab0', bot: '#ff4ac0', fog: '#3c1478', fogN: 90, fogF: 420, hemi: ['#cdb8ff', '#6a34b8', 1.25], sun: ['#fff4ff', 2.1], amb: 0.42, dir: [14, 34, 40] },
  dark: { top: '#050212', mid: '#160a38', bot: '#3a1468', fog: '#120830', fogN: 40, fogF: 260, hemi: ['#8f7ae0', '#2a1258', 0.42], sun: ['#e8dcff', 0.55], amb: 0.12, dir: [6, 46, 26] },
  dim: { top: '#0a0428', mid: '#30107a', bot: '#a02a9a', fog: '#24104e', fogN: 60, fogF: 340, hemi: ['#b0a0f0', '#4a2490', 0.85], sun: ['#f4ecff', 1.5], amb: 0.26, dir: [10, 40, 34] },
  past: { top: '#1c0a4a', mid: '#8a2ab0', bot: '#ffa04a', fog: '#6a2a90', fogN: 70, fogF: 360, hemi: ['#ffd8f0', '#8a4ab0', 1.15], sun: ['#ffe0b0', 2.3], amb: 0.36, dir: [-16, 26, 40] },
  back: { top: '#0a0428', mid: '#30107a', bot: '#a02a9a', fog: '#24104e', fogN: 60, fogF: 340, hemi: ['#c0b0ff', '#4a2490', 1.0], sun: ['#f4ecff', 1.9], amb: 0.30, dir: [-10, 40, -34] },
  partyB: { top: '#12063c', mid: '#5a1ab0', bot: '#ff4ac0', fog: '#3c1478', fogN: 90, fogF: 420, hemi: ['#cdb8ff', '#6a34b8', 1.25], sun: ['#fff4ff', 2.1], amb: 0.42, dir: [-14, 34, -40] },
  hall: { top: '#0a0428', mid: '#1a0a4a', bot: '#2a0f6a', fog: '#1a0a48', fogN: 40, fogF: 190, hemi: ['#d8c8ff', '#4a2aa0', 1.25], sun: ['#fff4ff', 1.9], amb: 0.40, dir: [12, 34, 44] },
  vault: { top: '#0a0428', mid: '#1a0a4a', bot: '#2a0f6a', fog: '#1a0a48', fogN: 60, fogF: 220, hemi: ['#ffe8ff', '#5a34b8', 1.15], sun: ['#fff4e4', 1.8], amb: 0.40, dir: [12, 40, 40] },
  dead: { top: '#040208', mid: '#0a0716', bot: '#15102a', fog: '#0a0716', fogN: 24, fogF: 120, hemi: ['#a8a4c8', '#1a1430', 0.5], sun: ['#e8ecff', 0.8], amb: 0.14, dir: [8, 40, 40] },
  theft: { top: '#0a0230', mid: '#5a1ab0', bot: '#ff4ac0', fog: '#3a1a70', fogN: 90, fogF: 420, hemi: ['#d8c4ff', '#5a3a90', 1.0], sun: ['#ffe8ff', 1.7], amb: 0.34, dir: [18, 40, 40] },
  boss: { top: '#0a0230', mid: '#4a0a90', bot: '#ff2a8a', fog: '#300a60', fogN: 70, fogF: 380, hemi: ['#c8a8ff', '#5a1a9a', 0.9], sun: ['#ffe8ff', 2.4], amb: 0.26, dir: [-18, 40, 30] },
};

// ------------------------------------------------------------------ who dances
const ONE = Object.assign({}, HUSS, { shirt: '#ff7a00', pants: '#5b5d68', shoes: '#43454e', beanie: '#8b8d98', pompom: '#d2d3da', scarf: '#777984', mittens: '#9a9ca6' });
const NONE = grayOf(ONE);
const PINKY = { name: 'pinky', skin: '#f2c7a5', shirt: '#ff2fa0', style: 'plain', pants: '#5a14d8', hair: 'long', hairColor: '#ffe600', shoes: '#00e5ff', scale: 1.0, hi: true, face: { blush: true, lash: true, eye: '#1f8fff' }, trim: '#ffe600' };
const BLU = { name: 'blu', skin: '#efc09a', shirt: '#0a7bff', style: 'plain', pants: '#0a2a9a', hair: 'curly', hairColor: '#7a3a1a', shoes: '#ffffff', scale: 1.0, hi: true, face: { eye: '#1f8fff' }, trim: '#00e5ff' };
const FLASH = { name: 'flash', skin: '#e8b48c', shirt: '#0ad0ff', style: 'plain', pants: '#4a16d8', hair: 'spiky', hairColor: '#ffe600', shoes: '#ff2fa0', scale: 1.0, hi: true, face: { eye: '#ff9a00' }, trim: '#ffe600' };
const GRANC = { name: 'gran', skin: '#f2c7a5', shirt: '#ff3fae', style: 'plain', pants: '#7a2cff', hair: 'bun', hairColor: '#f6f0ff', shoes: '#ff2fa0', scale: 0.94, hi: true, face: { glasses: true, blush: true, lash: true, eye: '#8a4bff' } };
const OLD = { name: 'old', skin: '#e8b48c', shirt: '#00c8f0', style: 'cardigan', pants: '#7a3cff', hair: 'none', hairColor: '#f6f0ff', shoes: '#ffe600', scale: 0.98, hi: true, face: { glasses: true, mustache: true, eye: '#1f8fff' }, trim: '#ff2fa0' };
const GIRL = { name: 'girl', skin: '#d8a074', shirt: '#ffe600', style: 'plain', pants: '#ff2fa0', hair: 'curly', hairColor: '#24103a', shoes: '#00e5ff', scale: 0.74, hi: true, face: { blush: true, lash: true, eye: '#7a3cff' }, trim: '#39ff6a' };
const MAYOR = { name: 'mayor', skin: '#f2c7a5', shirt: '#8a3cff', style: 'suit', tie: '#ffe600', sash: '#ff2fa0', pants: '#8a3cff', shoes: '#ffe600', hat: 'tophat', hairColor: '#eef0f6', scale: 1.02, hi: true, face: { mustache: true, eye: '#2fa35a' }, trim: '#39ff6a' };
const BABY = { name: 'baby', skin: '#f5d0b5', shirt: '#39ff6a', style: 'plain', pants: '#ffffff', hair: 'none', hairColor: '#e2b04a', shoes: '#ffffff', headScale: 1.22, scale: 0.50, hi: true, face: { blush: true, eye: '#1f9fe0' }, trim: '#ff2fa0' };
const COP = { name: 'cop', skin: '#c98d62', shirt: '#2f6bff', style: 'plain', pants: '#1a2fb8', hair: 'short', hairColor: '#24103a', hat: 'cap', capColor: '#2f6bff', shoes: '#ffffff', scale: 1.04, hi: true, face: { mustache: true, eye: '#7a4520' }, trim: '#00e5ff' };
const TWIN = (i) => ({ name: 'twin' + i, skin: '#f2c7a5', shirt: i ? '#00e5ff' : '#ff7a1a', style: 'plain', pants: i ? '#ff7a1a' : '#00a8e8', hair: 'spiky', hairColor: i ? '#ff7a1a' : '#00e5ff', shoes: '#ffffff', scale: 0.82, hi: true, face: { eye: i ? '#ff7a1a' : '#00b4e8' }, trim: '#ffe600' });
const CHEF = { name: 'chef', skin: '#6e4a32', shirt: '#ff3b4e', style: 'plain', pants: '#ffffff', hat: 'chef', hair: 'short', hairColor: '#24103a', shoes: '#ff7a1a', scale: 1.0, hi: true, face: { eye: '#7a4520' }, trim: '#ffe600' };
const TWISTA = { name: 'twista', skin: '#c98d62', shirt: '#39ff6a', style: 'plain', pants: '#a014ff', hair: 'none', hairColor: '#24103a', shoes: '#ffe600', scale: 1.06, hi: true, face: { eye: '#2fb84a' }, trim: '#ff2fa0' };

export function buildShots(E) {
  const C = neonWorld(E), K = towerWorld(E), ST = stage(E, C, LOOK); E.scene.add(C.dome); E.scene.updateMatrixWorld(true);
  const { T, V, L, W, S, EN, CONF, CROSS, D2, P, at, bigPuff, bitsUpdate, blink, bubble, burst, byHips, clearBits, crowdFace, faceTo, finger, hp, inHand, lbl, light, look, mixP, mv, once, pop, puff, punch, put, ramp, scr, shake, smoke, sparkles, sparks, steam, tag } = ST;
  const SPB = 60 / 140, PI = Math.PI, SEAT = [0, 5.92, -26.55];
  // three little songs, one per door, all at 140 bpm; b = 0 is the first beat of each dance
  const S1 = S('right') - 8 * SPB, S2 = S('wow') - 8 * SPB, S3 = EN('huss') + 0.10;
  const beat = (t) => (t < S('right') ? (t - S1) / SPB : t < S('teeth') ? (t - S('right')) / SPB : t < S('ask3') ? (t - S2) / SPB : (t - S3) / SPB);
  const HUE = (h, s = 1, l = 0.6) => `hsl(${((h % 1) + 1) % 1 * 360},${s * 100}%,${l * 100}%)`;

  // ---------------- plumbing ----------------
  const shots = [], set0 = new T.Group(); E.scene.add(set0);
  const add = (at0, name, lk, enter, update, extra = {}) => shots.push(Object.assign({ at: at0, name }, extra, { look: Object.assign({ refl: 1.0 }, extra.look),
    enter: (E, s) => { E.setEnv('keytown'); clearBits(); s.f = {}; s.fp = s.fp || [0, 3, 0]; E.captions.style.y = extra.capY ?? 0.655; ledRays(); s.set = extra.set || null; s.U = s.set ? K.show(s.set).userData : (K.show(null), null); s.X = K.X(s.set); C.root.visible = !s.set && extra.world !== false; if (s.set === 'hall') { s.U.glove.visible = false; s.U.door.userData.open(0); for (const q of s.U.eq) q.userData.lv(0.2); } C.dome.visible = true; C.scr.visible = true; C.throne.visible = true; C.moon.visible = true; for (const q of C.speakers) q.visible = true; C.throne.userData.seat.visible = true; enter && enter(E, s); },
    update: (E, lt, t, s) => { E.now = t; const q = typeof lk === 'function' ? lk(t, lt) : [lk, lk, 0]; look(...q); for (const p of E.points) { p.intensity = 0; p.distance = 40; } E.focus(...s.fp); const b = beat(t); C.wave(0, 0, 0, 0, 0); C.wave(1, 0, 0, 0, 0); if (!s.set) C.play(b, t, (typeof extra.play === 'function' ? extra.play(t, lt, s) : extra.play) || {}); update(E, lt, t, s, b); bitsUpdate(t); C.dome.position.copy(E.camera.position); } }));

  // ---------------- people ----------------
  const mk = (o, x, z, tx = x, tz = 60, y = 0) => { const h = P(o, x, z, tx, tz, y); if (o.trim) trim(h, o.trim, { chest: false }); if (o.name === 'gran') { h.torso.material = rainbowMat(0.75); trim(h, '#ffe600', { arms: [-0.30], legs: [-0.55] }); trim(h, '#00e5ff', { arms: [-0.98], legs: [-1.15], belt: false, sole: false }); } if (o.name === 'baby') { const g = new T.Group(); at(g, 0, 0.40, 0.62, h.head); at(mesh(squircle(0.30, 0.20, 0.07, 2.6, 20, 10), glowM('#ffe600'), { cast: false }), 0, 0, 0, g); at(mesh(torus(0.15, 0.045, 8, 24), glowM('#ff2fa0'), { cast: false }), 0, -0.06, 0.12, g); const c = at(mesh(torus(0.17, 0.05, 8, 20, 5.0), mat('#c98a3a')), 0, 1.48, 0.10, h.head); c.rotation.y = 0.5; h.paci = g; } return h; };
  const prism = (o = {}) => { const h = P(PRISM, SEAT[0], SEAT[2], 0, 60, SEAT[1]); dressPrism(h); return h; };
  const SITP = { legLx: -86, legRx: -86, knL: 86, knR: 86, legLz: -8, legRz: 8, bob: -0.35, armLx: -38, armRx: -38, elL: 62, elR: 62, armLz: -16, armRz: 16 };
  const huss = (x, z, tx = x, tz = 60, o = ONE) => mk(o, x, z, tx, tz);
  // colours climb up (or run out) between two heights; before/after that the person is completely gray (or completely coloured)
  const H0 = (h) => 5.7 * h.base;
  const fillUp = (h, t, t0, d = 0.36) => { if (t < t0) E.grays.push({ obj: h }); else if (t < t0 + d) E.grays.push({ obj: h, level: h.root.position.y - 0.2 + H0(h) * easeOut((t - t0) / d), up: true, line: 1 }); };
  const drain = (h, t, t0, d = 0.5) => { if (t >= t0 + d) E.grays.push({ obj: h }); else if (t > t0) E.grays.push({ obj: h, level: h.root.position.y - 0.1 + H0(h) * clamp((t - t0) / d), line: 1 }); };
  const aura = (h, color, k = 0.8) => E.auras.push({ obj: h, color, k });
  // his own dance on the three hits of the voice clip (seconds), later in music tempo
  const hussClip = (t, a, b, c, sp = 0.44) => (t < a ? (t - a) / 0.42 : t < b ? 0.5 * (t - a) / (b - a) : t < c ? 0.5 + 0.5 * (t - b) / (c - b) : 1 + (t - c) / sp);
  const SITF = { legLx: -86, legRx: -86, bob: -1.46, armLx: 42, armRx: 42, armLz: -22, armRz: 22, lean: -10 };                    // on the floor, hands behind

  // a raised finger on an arm that can bend
  const fing = (h, c, L0 = 0.62, side = 1) => { h.apply({ elL: 1, elR: 1 }); return at(mesh(rbox(0.34, L0, 0.34, 0.13), mat(c)), 0, -1.62 - L0 / 2 + 0.06, 0.05, side > 0 ? h.foreR : h.foreL); };
  const armsUp = { armLx: -174, armRx: -174, armLz: -20, armRz: 20, elL: 6, elR: 6 };

  // ---------------- things ----------------
  const spot = (c = '#fff2c8', r = 3.2, L0 = 30) => { const b = beam(c, r, L0); E.add(b); const d = new T.Mesh(new T.CircleGeometry(r * 1.02, 48), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.20, blending: T.AdditiveBlending, depthWrite: false, fog: false })); d.rotation.x = -PI / 2; d.position.y = 0.03; d.userData.noAura = d.userData.noGray = true; E.add(d); return (x, z, k = 1, fx = x * 0.4, fz = z + 9) => { b.userData.aim(V(fx, L0 * 0.96, fz), V(x, 0, z)); b.userData.k(0.55 * k); d.position.set(x, 0.03, z); d.material.opacity = 0.22 * k; }; };
  const ring = (c = '#ffffff') => { const m = new T.Mesh(new T.RingGeometry(0.93, 1, 72), new T.MeshBasicMaterial({ color: c, transparent: true, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false })); m.userData.noAura = m.userData.noGray = true; m.castShadow = false; E.add(m); return m; };
  const note = (c = '#ff7a00') => { const g = new T.Group(), m = glowM(c); at(mesh(squircle(0.34, 0.26, 0.20, 2.2, 18, 12), m, { cast: false }), 0, 0, 0, g).rotation.z = 0.4; at(mesh(box(0.10, 1.15, 0.10), m, { cast: false }), 0.27, 0.62, 0, g); const f = at(mesh(box(0.10, 0.50, 0.09), m, { cast: false }), 0.40, 1.02, 0, g); f.rotation.z = 0.7; return g; };

  // ---------------- overlay ----------------
  const NEOC = ['#ff2fa0', '#00e5ff', '#ffe600', '#39ff6a', '#ff7a1a', '#b06bff'];
  // a level tag over somebody's head: "4 COLORS" with little colour squares
  const ctag = (h, n, cols, o = {}) => { const p = scr(hp(h, (o.dy ?? 1.55) * h.base)); if (p[2] > 1 || p[2] < -1) return; const word = o.text ?? (n === 1 ? '1 COLOR' : n + ' COLORS'), k = o.k ?? 1, sz = o.size ?? 50, acc = o.acc ?? (cols[0] || '#9a9caa');
    E.overlay.draws.push((x, W0, H1) => { x.translate(clamp(p[0], 0.20, 0.80) * W0 + (o.sh || 0) * Math.sin(E.now * 90), clamp(p[1], 0.07, 0.9) * H1); x.scale(k, k); x.font = FT(sz); x.textAlign = 'left'; x.textBaseline = 'middle'; const m = Math.min(cols.length, 12), sq = sz * 0.30, tw = x.measureText(word).width, cw = m ? m * (sq + 5) + 10 : 0, w = Math.max(tw, cw) + sz * 0.9, h1 = sz * 1.36 + (m ? sq + 12 : 0);
      x.shadowColor = acc; x.shadowBlur = 34; x.fillStyle = 'rgba(10,4,30,0.86)'; roundRect(x, -w / 2, -h1 / 2, w, h1, sz * 0.34); x.fill(); x.lineWidth = sz * 0.09; x.strokeStyle = acc; x.stroke(); x.shadowBlur = 0; x.fillStyle = o.col ?? '#ffffff'; x.fillText(word, -tw / 2, -h1 / 2 + sz * 0.72);
      for (let i = 0; i < m; i++) { x.fillStyle = cols[i]; roundRect(x, -cw / 2 + 5 + i * (sq + 5), h1 / 2 - sq - 12, sq, sq, 4); x.fill(); } }); };
  // big glowing words of the songs
  const glowWord = (text, x0, y0, size, color, k = 1, rot = 0, alpha = 1) => E.overlay.draws.push((x, W0, H1) => { x.translate(W0 * x0, H1 * y0); x.rotate(rot * D2); x.scale(k, k); x.globalAlpha = alpha; x.font = FT(size); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.shadowColor = color; x.shadowBlur = 46; x.strokeStyle = color; x.lineWidth = size * 0.20; x.strokeText(text, 0, 0); x.shadowBlur = 24; x.lineWidth = size * 0.07; x.strokeStyle = '#12062e'; x.strokeText(text, 0, 0); x.shadowBlur = 0; x.fillStyle = '#ffffff'; x.fillText(text, 0, 0); });
  // sung lines: [[beat, text], ...]; `b` = beat now
  const sung = (b, list, o = {}) => { let i = -1; list.forEach((q, j) => { if (b >= q[0] - 0.04) i = j; }); if (i < 0) return; const [b0, text, col] = list[i], nx = list[i + 1]; if (!text || (nx === undefined && b > b0 + (o.hold ?? 2.2))) return; const k = 1 + 0.26 * Math.exp(-(b - b0) * 7) - 0.12 * Math.exp(-(b - b0) * 26), sz = o.size ?? (text.length > 9 ? 128 : text.length > 6 ? 150 : 172); glowWord(text, 0.5, o.y ?? 0.665, sz, col || NEOC[i % 6], k, ((i % 3) - 1) * 2.4); };
  const bigNum = (n, y, size, o = {}) => E.overlay.draws.push((x, W0, H1) => { x.translate(W0 * (o.x ?? 0.5), H1 * y); x.scale(o.k ?? 1, o.k ?? 1); x.font = FT(size); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const w = x.measureText(String(n)).width, g = x.createLinearGradient(-w / 2, 0, w / 2, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, o.gray ? '#c6c8d2' : HUE(i / 8 * 0.9 - E.now * 0.5, 1, 0.62)); x.shadowColor = o.gray ? '#8a8c98' : '#ffffff'; x.shadowBlur = 40; x.strokeStyle = '#12062e'; x.lineWidth = size * 0.17; x.strokeText(n, 0, 0); x.shadowBlur = 0; x.fillStyle = g; x.fillText(n, 0, 0); if (o.sub) { x.font = FT(size * 0.40); x.lineWidth = size * 0.08; x.strokeText(o.sub, 0, size * 0.74); x.fillStyle = '#ffffff'; x.fillText(o.sub, 0, size * 0.74); } });
  // Prism's counter in the corner while the town takes its colours back
  const hud = (n, k = 1) => E.overlay.draws.push((x, W0, H1) => { x.translate(W0 * 0.5, H1 * 0.108); x.scale(k, k); x.font = FT(54); const a = 'PRISM', q = String(n), wa = x.measureText(a).width; x.font = FT(70); const wq = Math.max(x.measureText('999').width, x.measureText(q).width), w = wa + wq + 110; x.shadowColor = '#c89bff'; x.shadowBlur = 34; x.fillStyle = 'rgba(10,4,30,0.86)'; roundRect(x, -w / 2, -56, w, 112, 28); x.fill(); x.lineWidth = 6; x.strokeStyle = '#c89bff'; x.stroke(); x.shadowBlur = 0; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = FT(54); x.fillStyle = '#ffffff'; x.fillText(a, -w / 2 + 36, 3); x.font = FT(70); const g = x.createLinearGradient(w / 2 - 36 - wq, 0, w / 2 - 36, 0); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, HUE(i / 6 * 0.9 - E.now * 0.5, 1, 0.64)); x.fillStyle = g; x.textAlign = 'right'; x.fillText(q, w / 2 - 36, 3); });
  const led = (key, draw) => C.scr.userData.show(key, (x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; draw(x, w, h); });
  const ledBig = (key, lines, c0 = '#3a0a78', c1 = '#0a1a7a') => led(key, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, w, h); lines.forEach(([t0, y, s, c]) => { x.font = FT(s); x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 30; x.fillText(t0, w / 2, h * y); x.shadowBlur = 0; }); });
  const ledRays = (key = 'rays', a = '#2a0a6a', b = '#7a1ad0') => led(key, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.translate(w / 2, h * 0.92); for (let i = 0; i < 28; i++) { const q = i / 28 * PI * 2; x.fillStyle = i % 2 ? b : a; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(q) * w, Math.sin(q) * w); x.lineTo(Math.cos(q + PI / 14) * w, Math.sin(q + PI / 14) * w); x.fill(); } x.setTransform(1, 0, 0, 1, 0, 0); });
  // glowing colour cubes that are pulled out of one person and fly to another: k = 0..1 of the whole flight
  const cubes = (cols, n = 16, sz = 0.30) => { const L0 = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(rbox(1, 1, 1, 0.18, 3), glowM(cols[i % cols.length])); m.castShadow = false; m.userData.noAura = m.userData.noGray = true; m.visible = false; E.add(m); return m; }), R = rng(n * 7 + cols.length), Q = L0.map(() => [R() - 0.5, R() - 0.5, R() - 0.5, R()]); return (from, to, k, o = {}) => L0.forEach((m, i) => { const q = Q[i], u = clamp((k * (1 + (o.sp ?? 0.55)) - q[3] * (o.sp ?? 0.55))); m.visible = u > 0.001 && u < 0.999; if (!m.visible) return; const e = u * u * (3 - 2 * u), w = (o.w ?? 1.6) * Math.sin(u * PI); m.position.set(lerp(from.x + q[0] * (o.a ?? 1.2), to.x, e) + q[0] * w, lerp(from.y + q[1] * (o.h ?? 2.2), to.y, e) + (o.lift ?? 1.6) * Math.sin(u * PI) + q[1] * w, lerp(from.z + q[2] * 0.6, to.z, e) + q[2] * w); m.rotation.set(E.now * 6 + i, E.now * 5 + i * 2, i); m.scale.setScalar(sz * (0.6 + q[3] * 0.7) * Math.min(1, u * 9, (1 - u) * 5)); }); };
  const conf = (t0, p, n = 60, sp = 9, o = {}) => burst(t0, p, n, Object.assign({ cols: NEON, size: 0.34, speed: sp, up: 1.5, k: 0.9, grav: 4, fall: 1.1, life: 3.2, fx: false, seed: Math.round(t0 * 37) }, o));
