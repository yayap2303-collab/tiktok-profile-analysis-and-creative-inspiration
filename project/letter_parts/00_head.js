// "In this town, every New Year's Eve, one person gets to delete one thing forever." (Keytown, a town on a giant keyboard)
// Huss wants to delete broccoli. A mouse runs up his leg, he screams EEEEE into the microphone, and the letter E is gone:
// bread is Brads, the beard is a bard, time is Tim, and the huge mob is a hug mob ... until a 3 falls over.
// Signs are rows of key caps and the E is always green, so everybody can follow the joke with the sound off. The captions lose their E's too.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, texMat, canvasTex, roundRect, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { squircle } from './shapes.js';
import { stage, HUSS, TP, KID, SK, INK } from './stage.js';
import { FT, capWord, letterCap, capGeo, capMat, cottage, ECOL, glowSpr, LITE } from './kit.js';
import { letterWorld, K, topOf, compMouse, mic, loaf, HATS, envelope, mailbox, scooter, clockTower, bakery, soup, pigFace } from './world_letter.js';

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { G: '#ff9ecb', A: '#7dffb0', B: '#8fd0ff', M: '#ffc08a', P: '#ff9fb8', C: '#ff8ad0' }, y: 0.655, size: 100, max: 2, maxChars: 13 };

const LOOK = {
  night: { top: '#1a1450', mid: '#3a2c9c', bot: '#8a4fc0', fog: '#4a3aa8', fogN: 190, fogF: 620, hemi: ['#c8c4ff', '#7a5aa8', 1.35], sun: ['#ffe2bc', 2.1], amb: 0.34, dir: [-34, 58, 44] },
  dark: { top: '#0c0a30', mid: '#1c1660', bot: '#3a2a80', fog: '#241c68', fogN: 120, fogF: 420, hemi: ['#a4a4ff', '#4a3a80', 0.9], sun: ['#c8ccff', 1.3], amb: 0.26, dir: [-34, 58, 44] },
  party: { top: '#2a1a70', mid: '#6a3ac0', bot: '#ff7ab8', fog: '#7a4ac8', fogN: 200, fogF: 700, hemi: ['#ffe0f4', '#a07ad0', 1.5], sun: ['#ffeccc', 2.4], amb: 0.36, dir: [-30, 58, 48] },
};
const GRAN = { name: 'gran', skin: '#f2c7a5', shirt: '#b06ad8', style: 'cardigan', pants: '#5a4a8a', hair: 'bun', hairColor: '#e4e4ec', shoes: '#ff5fa2', face: { glasses: true, blush: true }, scale: 0.98 };
const MAYOR = { name: 'mayor', skin: '#f2c7a5', shirt: '#2b3350', style: 'suit', tie: '#e2394c', sash: '#ffc928', pants: '#2b3350', shoes: '#1d1d1d', hat: 'tophat', hairColor: '#eef0f6', face: {}, scale: 1.05 };
const LISA = { name: 'lisa', skin: '#c98d62', shirt: '#ffd24a', style: 'plain', pants: '#3a5a8a', hair: 'long', hairColor: '#2b1a12', shoes: '#ff5fa2', face: { blush: true }, scale: 0.72 };
const TOMMY = { name: 'tommy', skin: '#f5d0b5', shirt: '#2fc4b2', style: 'stripes', stripe: '#ffffff', pants: '#3a4a7a', hair: 'spiky', hairColor: '#d2552a', shoes: '#ffffff', face: { blush: true }, scale: 0.72 };
const BRAD = { name: 'brad', skin: '#f2c7a5', shirt: '#4f9bff', style: 'plain', pants: '#3a4a7a', hair: 'short', hairColor: '#f0c04a', shoes: '#ffffff', face: {}, scale: 0.5 };
const TIM = { name: 'tim', skin: '#f5d0b5', shirt: '#16b3a6', style: 'plain', pants: '#5a4a8a', hair: 'short', hairColor: '#8a4a2a', shoes: '#3b2a2a', bowtie: '#ff3b62', face: { glasses: true }, scale: 0.86 };
const BARD = { name: 'bard', skin: '#f2c7a5', shirt: '#2fae62', style: 'plain', pants: '#ff5fa2', hair: 'long', hairColor: '#8a4a2a', shoes: '#5a3a22', face: { blush: true }, scale: 0.34 };

export function buildShots(E) {
  const C = letterWorld(E), ST = stage(E, C, LOOK); E.scene.updateMatrixWorld(true);
  const { T, V, L, W, S, EN, CONF, CROSS, D2, P, at, bigPuff, bitsUpdate, blink, burst, byHips, clearBits, crowdFace, faceTo, finger, flame, hips, hp, huss, inHand, lbl, light, look, mixP, mv, once, pop, puff, punch, put, ramp, scr, shake, smoke, sparkles, sparks, steam, tag } = ST;
  const DY = K.DEL.h - 0.33, DZ = K.DEL.z, RY = 1.1, A = E.A, UP2 = { armLx: -178, armRx: -178, armLz: -14, armRz: 14 }, HIPS = { armLz: -34, armRz: 34, armLx: 16, armRx: 16 };

  // ---------------- screens ----------------
  const bgScr = (x, w, h, a = '#2b1f7a', b = '#6a3ac8') => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${0.05 + (i % 4) * 0.02})`; x.beginPath(); x.arc((i * 197) % w, (i * 131) % h, 8 + (i % 5) * 9, 0, 7); x.fill(); } };
  const line = (x, s, cx, cy, px, col = '#ffffff', maxW = 940) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FT(px); const w = x.measureText(s).width; if (w > maxW) x.font = FT(px * maxW / w); x.lineJoin = 'round'; x.lineWidth = px * 0.16; x.strokeStyle = 'rgba(20,12,60,0.85)'; x.strokeText(s, cx, cy); x.fillStyle = col; x.fillText(s, cx, cy); };
  const bin = (x, cx, cy, s, col = '#ffffff') => { x.fillStyle = col; roundRect(x, cx - s * 0.36, cy - s * 0.28, s * 0.72, s * 0.8, s * 0.1); x.fill(); roundRect(x, cx - s * 0.48, cy - s * 0.46, s * 0.96, s * 0.13, s * 0.05); x.fill(); roundRect(x, cx - s * 0.16, cy - s * 0.58, s * 0.32, s * 0.14, s * 0.05); x.fill(); x.fillStyle = 'rgba(60,30,140,0.55)'; for (const q of [-0.18, 0, 0.18]) { roundRect(x, cx + q * s - s * 0.035, cy - s * 0.14, s * 0.07, s * 0.52, s * 0.03); x.fill(); } };
  const SCR = {
    title: (x, w, h) => { bgScr(x, w, h); line(x, 'DELETE', w / 2, h * 0.22, 200, '#ff5a78'); line(x, '1 THING', w / 2, h * 0.50, 210); line(x, 'FOREVER', w / 2, h * 0.78, 200, '#ffe14a'); },
    deleted: (x, w, h) => { bgScr(x, w, h, '#0f5a3a', '#19b86a'); bin(x, w / 2, h * 0.47, 270); line(x, 'DELETED', w / 2, h * 0.84, 160); },
    broc: (x, w, h) => { bgScr(x, w, h, '#7a1f5a', '#e2508a'); x.fillStyle = '#8ade5a'; roundRect(x, w / 2 - 62, h * 0.42, 124, 220, 40); x.fill(); for (const [a, b, r] of [[-150, 0.36, 100], [150, 0.36, 100], [0, 0.25, 130], [-80, 0.40, 90], [80, 0.40, 90]]) { x.fillStyle = '#2f9a3a'; x.beginPath(); x.arc(w / 2 + a, h * b, r, 0, 7); x.fill(); x.fillStyle = 'rgba(120,220,100,0.5)'; x.beginPath(); x.arc(w / 2 + a - r * 0.25, h * b - r * 0.3, r * 0.45, 0, 7); x.fill(); } line(x, 'BYE BROCCOLI', w / 2, h * 0.86, 140, '#ffffff', 830); },
    eee: (x, w, h) => { bgScr(x, w, h, '#5a0f2a', '#d8283a'); for (let r = 0; r < 4; r++) line(x, 'EEEEEEE', w / 2, h * (0.16 + r * 0.225), 200, '#7dffa8', 980); },
    clock: (x, w, h) => { bgScr(x, w, h); line(x, '11:59', w / 2, h * 0.5, 380, '#ffe14a', 930); },
    plain: (x, w, h) => { bgScr(x, w, h, '#1c1560', '#4a2fb0'); },
    msg: (x, w, h) => { bgScr(x, w, h, '#2b1f7a', '#c04ad0'); line(x, 'COMMENT', w / 2, h * 0.17, 150); line(x, 'WITHOUT', w / 2, h * 0.38, 150); line(x, 'THE LETTER', w / 2, h * 0.58, 130); line(x, 'E', w / 2, h * 0.83, 250, '#7dffa8'); },
    hny: (x, w, h) => { bgScr(x, w, h, '#5a1f9a', '#ff6fae'); line(x, 'HAPPY', w / 2, h * 0.2, 200, '#ffe14a'); line(x, 'NEW', w / 2, h * 0.5, 200); line(x, 'YEAR!', w / 2, h * 0.79, 210, '#7dffe0'); },
  };
  const num = (n) => C.show('n' + n, (x, w, h) => { bgScr(x, w, h, '#7a1f8a', '#ff5a8a'); if (n === '') { line(x, '?', w / 2, h * 0.5, 480, '#ffffff'); return; } line(x, n, w / 2, h * 0.53, 620, '#ffe14a'); });
  const show = (k) => C.show(k, SCR[k]);
  const delBar = (k) => { const n = Math.round(clamp(k) * 20); C.show('bar' + n, (x, w, h) => { bgScr(x, w, h, '#12103a', '#2a2a7a'); line(x, 'DELETING', w / 2, h * 0.17, 150, '#ff8a9a'); line(x, 'E', w / 2, h * 0.47, 300, '#7dffa8'); x.fillStyle = '#0a0828'; roundRect(x, 92, h * 0.75, w - 184, 110, 40); x.fill(); x.fillStyle = '#ff3b62'; if (n) { roundRect(x, 104, h * 0.75 + 12, (w - 208) * n / 20, 86, 32); x.fill(); } }); };

  // ---------------- plumbing ----------------
  const shots = []; const tE = () => S('comp') + 1.45, tBACK = () => S('isane') + 0.12; // when the E goes and when it returns
  const reset = () => { C.press(0); show('title'); C.town.visible = C.houses.visible = C.trees.visible = C.lamps.visible = C.big.visible = C.lamp.visible = true; C.del.visible = C.rest.visible = true; for (const [id, g] of Object.entries(C.caps)) { g.visible = true; g.position.set(g.userData.x, g.userData.y, g.userData.z); g.rotation.set(0, 0, 0); g.scale.setScalar(1); } C.holeState(false, false); C.caps.E.children[0].material = capMat('E', ECOL, { size: 0.62, glow: 0.5 }); };
  const add = (at0, name, lk, enter, update, extra = {}) => shots.push(Object.assign({ at: at0, name,
    enter: (E, s) => { E.setEnv('keytown'); clearBits(); s.f = {}; s.fp = s.fp || [0, 6, 44]; reset(); E.captions.style.y = extra.capY ?? 0.655; const e = s._start >= tE() - 0.02 && s._start < tBACK() - 0.02, th = s._start >= tBACK() - 0.02; C.holeState(e, th); if (e || th) show('plain'); if (th) { C.caps.E.children[0].material = capMat('3', '#ff8a1f', { size: 0.62, glow: 0.5 }); C.caps.E.rotation.y = Math.PI; } enter && enter(E, s); },
    update: (E, lt, t, s) => { E.now = t; const q = typeof lk === 'function' ? lk(t, lt) : [lk, lk, 0]; look(...q); for (const p of E.points) { p.intensity = 0; p.distance = 40; } E.focus(...s.fp); C.rgb(t); update(E, lt, t, s); bitsUpdate(t); C.dome.position.copy(E.camera.position); } }, extra));
  const lamp = (s = 1) => light(0, V(-30, 74, 6), '#ffd9a0', 2600 * s, 200), glowS = (c = '#8a6aff', s = 1) => light(1, V(0, 40, -40), c, 1500 * s, 160);
  // people standing around the key; list of [x, z]
  const crowd = (list, o = {}) => list.map(([x, z, y], i) => { const h = P((i % 4 === 3 ? KID(i + (o.k || 0)) : TP(i + (o.k || 0), { scale: 0.92 + (i % 3) * 0.05 })), x, z, o.tx ?? 0, o.tz ?? DZ, y ?? RY); if (o.hats !== false && i % 2 === 0 && !(h.o?.hat)) { const q = HATS.party(); at(q, 0, 1.18, 0, h.head); q.rotation.z = (i % 4 - 1) * 0.12; } return h; });
  const poof = (t0, p, n = 26, sz = 1.4, cols = ['#ffffff', '#e8dcff', '#ffd0e8'], o = {}) => { const q = sz / 1.4; bigPuff(t0, p, n, sz, 5.5 * q, cols, 1.0 * q, o.life ?? 0.55); burst(t0, p, 44, { cols: ['#ff5a78', '#ffe14a', '#7dffa8', '#6fb8ff', '#ffffff'], size: 0.42 * q, speed: 13 * q, k: 2.6, fall: 0.6, grav: 9 * q, up: 0.5, life: 1.0, shape: 'sq', fx: true, seed: Math.round(t0 * 100) }); };
  const caps = (word, s = 2, o = {}) => { const g = capWord(word, Object.assign({ s }, o)); E.add(g); return g; };

  // ===================================================================== 1. the rule
  add(0, 'hook', 'night', (E, s) => { s.fp = [0, 4, 50]; s.c = crowd([[-14, 62], [-7.5, 66], [0.5, 63], [8, 66.5], [15, 62], [-3.6, 70], [4.6, 71], [-11, 71], [12, 71.5], [-19, 67], [20, 68], [-17.4, 74], [17.5, 75]]); s.hero = P(LISA, 0, DZ, 0, 80, DY); },
    (E, lt, t, s) => { lamp(); glowS(); s.c.forEach((h, i) => { h.apply(A.cheer(t, i * 0.31)); h.setExpr(i % 2 ? 'joy' : 'happy'); }); s.hero.apply(A.wave(t)); s.hero.setExpr('joy'); mv({ pos: [0, 40, 138], look: [0, 27, 0], fov: 52 }, { pos: [0, 22, 96], look: [0, 21, 0], fov: 52 }, t / 1.75, (x) => x * (1.5 - 0.5 * x)); }, { snow: 0.25 });
  const tJ = W('hook', 11) + 0.16;
  add('hook@7', 'press', 'night', (E, s) => { s.fp = [0, 6, 40]; s.c = crowd([[-13, 56], [-8, 59], [8.5, 58.5], [13.5, 56], [-17, 60], [17.5, 60]]); s.hero = P(TOMMY, 0, DZ, 0, 80, DY); burst(tJ, V(0, DY + 0.4, DZ), 34, { cols: ['#ffe14a', '#ff5a78', '#7dffa8', '#6fb8ff'], size: 0.5, speed: 20, k: 2.4, grav: 14, up: 0.5, life: 1.1, shape: 'star', fx: true, seed: 4 }); },
    (E, lt, t, s) => { lamp(); glowS(); const u = clamp((t - tJ + 0.62) / 0.62), hit = t > tJ, kd = hit ? Math.min(1, (t - tJ) / 0.05) * (1 - 0.8 * easeInOut(clamp((t - tJ - 0.35) / 0.4))) : 0; C.press(kd); const y = hit ? DY - 4.4 * kd : DY + Math.sin(u * Math.PI) * 6.4; s.hero.root.position.y = y; s.hero.apply(hit ? { armLx: -150, armRx: -150, armLz: -26, armRz: 26, legLz: -12, legRz: 12, squash: 1 - 0.16 * Math.exp(-(t - tJ) * 9) } : u > 0 ? { armLx: -170, armRx: -170, legLx: -70, legRx: -70 } : A.idle(t)); s.hero.setExpr(hit ? 'joy' : 'happy');
      show(hit ? 'deleted' : 'title'); s.c.forEach((h, i) => { h.apply(hit ? A.cheer(t, i * 0.31) : A.idle(t, i)); h.setExpr(hit ? 'joy' : 'wow'); }); E.overlay.flash = hit ? 0.45 * Math.exp(-(t - tJ) * 12) : 0; E.overlay.zoomPunch = punch(t, tJ, 0.06, 0.3);
      mv({ pos: [2.4, 14.6, 72], look: [1.0, 14.3, 34], fov: 53 }, { pos: [0.8, 13.6, 65], look: [0.4, 13.7, 34], fov: 53 }, lt / 1.9, (x) => x, { shake: shake(t, tJ, 0.4, 0.8), t }); }, { capY: 0.86 });
