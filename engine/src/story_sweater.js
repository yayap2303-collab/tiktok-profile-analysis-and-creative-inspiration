// "In this town, every ugly Christmas sweater comes to life. Except mine."
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ffffff' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'short', hairColor: '#3b2a1e', shoes: '#3b2a1e', hat: 'chef' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: '#e74c3c',
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5] });
// everybody wears a knitted sweater: plain torso, the picture is a live canvas on the chest
const SWEATER = (c, shirt, extra = {}) => Object.assign({}, c, { shirt, sleeves: null, style: 'plain', scarf: null, sash: null, tie: null, text: null }, extra);
const KID_S = SWEATER(KID, '#d63a3a');
const BAKER_S = SWEATER(BAKER, '#2f8f4e');
const GRANDMA_S = SWEATER(GRANDMA, '#ef87b2');
const MAYOR_S = SWEATER(MAYOR, '#22407a');
const PATRICK_S = SWEATER(PATRICK, '#7d3cff');
const FOLK_S = (i) => SWEATER(TOWNFOLK(i), ['#2b6fd6', '#e0a422', '#18a3a3', '#c2185b', '#5e8c31', '#8e44ad'][i % 6]);
const SWO = {
  potato: { band: '#ffffff', acc: '#2fae62', motif: 'trees' }, reindeer: { band: '#ffffff', acc: '#d63a3a', motif: 'hearts' },
  penguins: { band: '#ffffff', acc: '#3b7be2', motif: 'flakes' }, tree: { band: '#ffd23f', acc: '#d63a3a', motif: 'zigzag' },
  dragon: { band: '#1d1d24', acc: '#ffd23f', motif: 'zigzag' }, snowman: { band: '#ffffff', acc: '#e3262f', motif: 'stars' },
  candy: { band: '#ffffff', acc: '#2fae62', motif: 'trees' }, star: { band: '#1d1d24', acc: '#ffffff', motif: 'flakes' }, present: { band: '#ffffff', acc: '#d63a3a', motif: 'hearts' },
  family: { band: '#ffffff', acc: '#2fae62', motif: 'trees' },
};

const H = Math.PI / 2, YEL = '#ffe14a';

// ======================= knitted pictures (2D canvas) =======================
const SWP = 512, OUT = '#2a1a12';
const cnv = (w = SWP, h = SWP) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const shadeC = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const ell = (x, cx, cy, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); };
const fillO = (x, col, lw = 9) => { x.fillStyle = col; x.fill(); if (lw) { x.lineWidth = lw; x.strokeStyle = OUT; x.lineJoin = 'round'; x.stroke(); } };
const thick = (x, pts, col, w) => { x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py));
  x.strokeStyle = OUT; x.lineWidth = w + 10; x.stroke(); x.strokeStyle = col; x.lineWidth = w; x.stroke(); x.restore(); };
const eye = (x, cx, cy, r, mode = 'open') => { x.save(); x.lineCap = 'round';
  if (mode === 'closed' || mode === 'happy' || mode === 'squeeze') { x.lineWidth = Math.max(4, r * 0.55); x.strokeStyle = OUT; x.beginPath();
    if (mode === 'closed') x.arc(cx, cy - r * 0.5, r, 0.2 * Math.PI, 0.8 * Math.PI); else if (mode === 'happy') x.arc(cx, cy + r * 0.5, r, 1.2 * Math.PI, 1.8 * Math.PI);
    else { x.moveTo(cx - r, cy - r * 0.5); x.lineTo(cx + r * 0.6, cy); x.lineTo(cx - r, cy + r * 0.5); }
    x.stroke(); x.restore(); return; }
  const k = mode === 'wide' ? 1.3 : mode === 'half' ? 1 : 1; ell(x, cx, cy, r * k, r * 1.18 * k); fillO(x, '#ffffff', Math.max(3, r * 0.3));
  ell(x, cx + r * 0.12, cy + r * 0.12, r * 0.55 * k, r * 0.66 * k); x.fillStyle = '#151515'; x.fill();
  ell(x, cx + r * 0.32, cy - r * 0.22, r * 0.2, r * 0.2); x.fillStyle = '#ffffff'; x.fill();
  if (mode === 'half') { x.beginPath(); x.rect(cx - r * 1.4, cy - r * 1.4, r * 2.8, r * 1.3); x.fillStyle = '#b98549'; x.fill(); x.lineWidth = Math.max(4, r * 0.45); x.strokeStyle = OUT; x.beginPath(); x.moveTo(cx - r, cy - r * 0.1); x.lineTo(cx + r, cy - r * 0.1); x.stroke(); }
  x.restore(); };
const smile = (x, cx, cy, w, d = 0.5, lw = 7) => { x.save(); x.lineCap = 'round'; x.lineWidth = lw; x.strokeStyle = OUT; x.beginPath(); x.moveTo(cx - w / 2, cy); x.quadraticCurveTo(cx, cy + w * d, cx + w / 2, cy); x.stroke(); x.restore(); };
const flake = (x, cx, cy, r, col = '#ffffff') => { x.save(); x.strokeStyle = col; x.lineWidth = Math.max(2, r * 0.24); x.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.beginPath(); x.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); } x.restore(); };
const heart = (x, cx, cy, r) => { x.beginPath(); x.moveTo(cx, cy + r); x.bezierCurveTo(cx - r * 1.6, cy - r * 0.2, cx - r * 0.6, cy - r * 1.3, cx, cy - r * 0.4); x.bezierCurveTo(cx + r * 0.6, cy - r * 1.3, cx + r * 1.6, cy - r * 0.2, cx, cy + r); x.fill(); };
const star5 = (x, cx, cy, r, ri = 0.45) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * ri : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); };
const KNIT = (() => { const c = cnv(), x = c.getContext('2d'); x.lineWidth = 2.4; x.lineCap = 'round';
  for (let y = 7, r = 0; y < SWP + 8; y += 13, r++) for (let i = -1; i < SWP / 13 + 1; i++) { const cx = i * 13 + (r % 2) * 6.5;
    x.strokeStyle = 'rgba(0,0,0,0.13)'; x.beginPath(); x.moveTo(cx - 5, y - 5); x.lineTo(cx, y + 2); x.lineTo(cx + 5, y - 5); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.10)'; x.beginPath(); x.moveTo(cx - 5, y - 3); x.lineTo(cx, y + 4); x.lineTo(cx + 5, y - 3); x.stroke(); } return c; })();
const band = (x, y0, hh, col, acc, motif) => { x.fillStyle = col; x.fillRect(0, y0, SWP, hh); x.fillStyle = acc; x.fillRect(0, y0, SWP, 6); x.fillRect(0, y0 + hh - 6, SWP, 6);
  const cy = y0 + hh / 2; for (let i = 0; i < 11; i++) { const cx = 23 + i * 46.6;
    if (motif === 'trees') { x.beginPath(); x.moveTo(cx, cy - 17); x.lineTo(cx + 15, cy + 14); x.lineTo(cx - 15, cy + 14); x.closePath(); x.fill(); }
    else if (motif === 'hearts') heart(x, cx, cy, 12);
    else if (motif === 'flakes') flake(x, cx, cy, 14, acc);
    else if (motif === 'zigzag') { x.save(); x.beginPath(); x.moveTo(cx - 23, cy + 12); x.lineTo(cx, cy - 12); x.lineTo(cx + 23, cy + 12); x.lineWidth = 8; x.strokeStyle = acc; x.stroke(); x.restore(); }
    else { star5(x, cx, cy, 14); x.fill(); } } };
const sweaterBase = (baseCol, o) => { const c = cnv(), x = c.getContext('2d');
  x.fillStyle = baseCol; x.fillRect(0, 0, SWP, SWP); x.fillStyle = shadeC(baseCol, 0.78); x.fillRect(0, 0, SWP, 18);
  band(x, 30, 58, o.band, o.acc, o.motif); band(x, 424, 54, o.band, o.acc, o.motif);
  x.fillStyle = shadeC(baseCol, 0.76); x.fillRect(0, 484, SWP, 28); x.fillStyle = 'rgba(0,0,0,0.16)'; for (let i = 0; i < 64; i++) x.fillRect(i * 8 + 3, 486, 2.5, 26);
  for (const [px, py] of [[46, 126], [466, 132], [40, 396], [472, 392], [60, 262], [452, 268]]) flake(x, px, py, 11, 'rgba(255,255,255,0.75)');
  return c; };
const FROST = (() => { const c = cnv(), x = c.getContext('2d'), R = rng(7);
  x.fillStyle = 'rgba(200,235,255,0.6)'; x.fillRect(0, 0, SWP, SWP);
  for (let i = 0; i < 300; i++) { const px = R() * SWP, py = R() * SWP, e = Math.min(px, py, SWP - px, SWP - py), keep = e < 110 || R() < 0.3, a = 0.35 + 0.5 * R(), r = 3 + 9 * R(); if (!keep) continue;
    x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  for (let i = 0; i < 16; i++) flake(x, R() * SWP, R() * SWP, 14 + 18 * R(), 'rgba(255,255,255,0.9)');
  x.fillStyle = 'rgba(230,248,255,0.95)'; for (let i = 0; i < 18; i++) { const px = 14 + i * 28 + R() * 8, L = 34 + R() * 46; x.beginPath(); x.moveTo(px - 10, 420); x.lineTo(px + 10, 420); x.lineTo(px, 420 + L); x.closePath(); x.fill(); }
  return c; })();
const frost = (x, k) => { if (k <= 0) return; x.save(); x.globalAlpha = clamp(k); x.drawImage(FROST, 0, 0); x.restore(); };

const FIG = {};
FIG.reindeer = (x, t, st = {}) => { const B = '#a0612f', L = '#e2b27f', D = '#5e3517', a = st.work ? Math.sin(t * 22) : 0;
  for (const s of [-1, 1]) { thick(x, [[256 + s * 30, 120], [256 + s * 50, 58], [256 + s * 36, 22]], D, 12); thick(x, [[256 + s * 45, 76], [256 + s * 86, 50]], D, 11); }
  for (const s of [-1, 1]) { ell(x, 256 + s * 76, 132, 28, 13, s * 0.45); fillO(x, B, 8); }
  for (const s of [-1, 1]) { x.beginPath(); x.roundRect(256 + s * 30 - 17, 372, 34, 66, 10); fillO(x, B, 8); x.beginPath(); x.roundRect(256 + s * 30 - 20, 426, 40, 22, 8); fillO(x, D, 7); }
  ell(x, 256, 316, 82, 92); fillO(x, B, 10); ell(x, 256, 332, 52, 62); fillO(x, L, 0);
  thick(x, [[190, 270], [160, 334 + 10 * a]], B, 24); ell(x, 160, 340 + 10 * a, 15, 15); fillO(x, D, 6);
  const hx = 344 + 6 * a, hy = st.work ? 250 + 14 * a : 334;
  thick(x, [[322, 270], [hx, hy]], B, 24); ell(x, hx, hy, 15, 15); fillO(x, D, 6);
  if (st.work) { x.beginPath(); x.moveTo(hx - 18, hy - 4); x.lineTo(hx + 22, hy - 10); x.lineTo(hx + 6, hy + 48); x.closePath(); fillO(x, '#ffffff', 6); ell(x, hx + 6, hy + 52, 7, 7); x.fillStyle = '#ff7ab8'; x.fill(); }
  ell(x, 256, 172, 74, 66); fillO(x, B, 10); ell(x, 256, 208, 48, 32); fillO(x, L, 0);
  eye(x, 222, 160, 13, st.eyes || 'open'); eye(x, 290, 160, 13, st.eyes || 'open');
  x.save(); if (st.alive) { x.shadowColor = '#ff2a2a'; x.shadowBlur = 30; } ell(x, 256, 194, 20, 17); fillO(x, '#e3262f', 6); x.restore();
  ell(x, 249, 187, 6, 4); x.fillStyle = 'rgba(255,255,255,0.8)'; x.fill(); smile(x, 256, 218, 34, 0.45, 6); };
const penguin = (x, cx, cy, s, st) => { x.save(); x.translate(cx, cy); x.rotate(st.lean || 0); x.scale(s, s);
  for (const k of [-1, 1]) { ell(x, k * 26, 98, 25, 12); fillO(x, '#ff9f1c', 6); }
  for (const k of [-1, 1]) { x.save(); x.translate(k * 50, -10); x.rotate(k * (0.3 + (st.flap || 0))); ell(x, k * 8, 36, 17, 48); fillO(x, '#1d2030', 7); x.restore(); }
  ell(x, 0, 0, 62, 98); fillO(x, '#1d2030', 9); ell(x, 0, 26, 44, 66); fillO(x, '#ffffff', 0); ell(x, 0, -42, 40, 32); fillO(x, '#ffffff', 0);
  eye(x, -17, -48, 9, st.eyes); eye(x, 17, -48, 9, st.eyes);
  x.beginPath(); x.moveTo(-13, -30); x.lineTo(13, -30); x.lineTo(0, -12); x.closePath(); fillO(x, '#ff9f1c', 5);
  if (st.hat) { x.save(); x.translate(0, -86); x.rotate(-0.3); x.beginPath(); x.moveTo(-40, 8); x.lineTo(40, 8); x.lineTo(14, -60); x.closePath(); fillO(x, '#e3262f', 6);
    x.beginPath(); x.roundRect(-46, 0, 92, 18, 9); fillO(x, '#ffffff', 5); ell(x, 14, -62, 12, 12); fillO(x, '#ffffff', 5); x.restore(); }
  if (st.scarf) { x.beginPath(); x.roundRect(-50, -16, 100, 18, 8); fillO(x, '#e3262f', 5); x.beginPath(); x.roundRect(18, -6, 18, 46, 6); fillO(x, '#e3262f', 5); }
  x.restore(); };
FIG.penguins = (x, t, st = {}) => { const d = st.dance ? 1 : 0;
  [[166, 0], [346, 1]].forEach(([cx, i]) => { const ph = t * 8.5 + i * Math.PI, b = d * Math.abs(Math.sin(ph)) * 36;
    penguin(x, cx, 292 - b, 1.12, { lean: d * 0.3 * Math.sin(ph * 0.5 + i * 1.3), flap: d * 0.9 * Math.abs(Math.sin(ph)), hat: i === 0, scarf: i === 1, eyes: st.eyes || (d ? 'happy' : 'open') }); }); };
const ORN = [[256, 124], [228, 180], [288, 196], [200, 262], [256, 244], [314, 270], [180, 350], [238, 332], [300, 354], [340, 330], [214, 298], [272, 300]];
const BULB = ['#ff3b3b', '#ffd23f', '#3ba7ff', '#ffffff', '#ff5ec4'];
FIG.tree = (x, t, st = {}) => { const lit = st.lit || 0;
  x.beginPath(); x.roundRect(232, 378, 48, 58, 6); fillO(x, '#7a4a26', 8);
  const tier = (yb, w, yt) => { x.beginPath(); x.moveTo(256, yt); x.lineTo(256 + w / 2, yb); x.lineTo(256 - w / 2, yb); x.closePath(); fillO(x, '#1f9a52', 9); };
  tier(392, 330, 236); tier(306, 262, 150); tier(222, 190, 70);
  ORN.forEach(([px, py], i) => { const on = lit > 0 && ((Math.floor(t * 7) + i) % 4 !== 0), c = BULB[i % 5];
    x.save(); if (on) { x.shadowColor = c; x.shadowBlur = 28; } ell(x, px, py, 14, 14); fillO(x, on ? c : shadeC(c, 0.45), 4); x.restore(); });
  x.save(); if (lit) { x.shadowColor = '#ffe14a'; x.shadowBlur = 34; } star5(x, 256, 66, 40); fillO(x, lit ? '#ffe14a' : '#c9a227', 7); x.restore(); };
FIG.dragon = (x, t, st = {}) => { const G = '#3cb54a', Dk = '#26843a', Y = '#f6d55c', fl = st.fly ? Math.sin(t * 16) : 0;
  for (const s of [-1, 1]) { x.save(); x.translate(256 + s * 46, 258); x.scale(s, 1); x.rotate(-0.2 - 0.35 * fl);
    x.beginPath(); x.moveTo(0, 0); x.lineTo(118, -96); x.lineTo(160, -18); x.quadraticCurveTo(128, -4, 134, 30); x.quadraticCurveTo(98, 18, 86, 50); x.quadraticCurveTo(56, 30, 34, 62); x.closePath(); fillO(x, Dk, 8); x.restore(); }
  thick(x, [[300, 386], [380, 420], [424, 360], [420, 318]], G, 22);
  x.beginPath(); x.moveTo(402, 324); x.lineTo(421, 282); x.lineTo(440, 324); x.closePath(); fillO(x, Y, 6);
  for (const s of [-1, 1]) { ell(x, 256 + s * 42, 420, 32, 22); fillO(x, G, 8); }
  ell(x, 256, 320, 86, 100); fillO(x, G, 10); ell(x, 256, 338, 54, 72); fillO(x, Y, 0);
  x.save(); x.strokeStyle = 'rgba(150,100,20,0.55)'; x.lineWidth = 5; for (let i = 0; i < 4; i++) { const yy = 296 + i * 26; x.beginPath(); x.moveTo(214, yy); x.quadraticCurveTo(256, yy + 9, 298, yy); x.stroke(); } x.restore();
  for (const s of [-1, 1]) thick(x, [[256 + s * 70, 282], [256 + s * 104, 334]], G, 20);
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(256 + s * 30, 116); x.lineTo(256 + s * 60, 56); x.lineTo(256 + s * 66, 124); x.closePath(); fillO(x, Y, 7); }
  ell(x, 256, 170, 82, 68); fillO(x, G, 10); ell(x, 256, 204, 56, 34); fillO(x, '#62d070', 0);
  for (const s of [-1, 1]) { ell(x, 256 + s * 17, 194, 7, 5); x.fillStyle = OUT; x.fill(); }
  eye(x, 222, 152, 15, st.eyes || 'open'); eye(x, 290, 152, 15, st.eyes || 'open');
  if (st.fire) { ell(x, 256, 224, 30, 16); fillO(x, '#5a1010', 6); } else smile(x, 256, 218, 44, 0.35, 7); };
const potShape = (x, cx, cy, R, sd = 1) => { x.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2, r = R * (1 + 0.06 * Math.sin(3 * a + sd) + 0.04 * Math.sin(5 * a + sd * 2.1) + 0.025 * Math.sin(8 * a + sd * 0.7));
  const px = cx + Math.cos(a) * r * 0.88, py = cy + Math.sin(a) * r * 1.04; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); };
const spud = (x, cx, cy, R, t, st = {}) => { const bk = st.baked || 0, g = st.glow || 0, lw = Math.max(5, 10 * R / 130);
  if (st.antlers) for (const s of [-1, 1]) { thick(x, [[cx + s * 0.3 * R, cy - 0.9 * R], [cx + s * 0.42 * R, cy - 1.24 * R]], '#6b4423', 0.1 * R); thick(x, [[cx + s * 0.39 * R, cy - 1.12 * R], [cx + s * 0.58 * R, cy - 1.2 * R]], '#6b4423', 0.08 * R); }
  x.save(); if (g > 0) { x.shadowColor = '#ffae3d'; x.shadowBlur = 80 * g; }
  potShape(x, cx, cy, R, st.seed || 1); fillO(x, bk ? '#dda65e' : '#b98549', lw); x.restore();
  if (g > 0) { potShape(x, cx, cy, R, st.seed || 1); x.fillStyle = `rgba(255,200,90,${0.5 * g})`; x.fill(); }
  for (const [dx, dy, r] of [[-0.5, -0.55, 0.07], [0.52, 0.3, 0.06], [-0.32, 0.62, 0.05], [0.55, -0.5, 0.045], [0.05, 0.78, 0.04]]) { ell(x, cx + dx * R * 0.85, cy + dy * R, r * R, r * R * 0.7); x.fillStyle = 'rgba(95,58,24,0.5)'; x.fill(); }
  if (st.blush !== false) for (const s of [-1, 1]) { ell(x, cx + s * 0.5 * R, cy + 0.12 * R, 0.13 * R, 0.08 * R); x.fillStyle = 'rgba(255,120,120,0.35)'; x.fill(); }
  const er = 0.13 * R; eye(x, cx - 0.33 * R, cy - 0.2 * R, er, st.eyeL || st.eyes || 'closed'); eye(x, cx + 0.33 * R, cy - 0.2 * R, er, st.eyeR || st.eyes || 'closed');
  if (st.nose) { ell(x, cx, cy + 0.04 * R, 0.13 * R, 0.12 * R); fillO(x, '#e3262f', lw * 0.6); }
  if (st.mouth === 'o') { ell(x, cx, cy + 0.36 * R, 0.1 * R, 0.13 * R); fillO(x, '#5a1a10', lw * 0.6); }
  else smile(x, cx, cy + 0.3 * R, (st.mouth === 'big' ? 0.5 : 0.28) * R, st.mouth === 'big' ? 0.6 : 0.3, lw * 0.75);
  if (st.butter !== undefined) { const by = cy - 1.0 * R - (1 - clamp(st.butter)) * 1.7 * R; x.save(); x.translate(cx + 0.05 * R, by); x.rotate(-0.12); x.beginPath(); x.roundRect(-0.3 * R, -0.13 * R, 0.6 * R, 0.26 * R, 0.06 * R); fillO(x, '#ffe680', lw * 0.7); x.restore(); }
  if (st.steam) { x.save(); x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 0.06 * R; x.lineCap = 'round'; for (let i = -1; i <= 1; i++) { x.beginPath(); for (let j = 0; j <= 10; j++) { const yy = cy - 1.25 * R - j * 0.06 * R, xx = cx + i * 0.4 * R + Math.sin(j * 0.9 + t * 8 + i) * 0.07 * R; j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } x.restore(); }
  if (st.bow) { x.save(); x.translate(cx + 0.45 * R, cy - 0.85 * R); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 0); x.lineTo(s * 0.32 * R, -0.18 * R); x.lineTo(s * 0.32 * R, 0.18 * R); x.closePath(); fillO(x, '#ff5ec4', lw * 0.6); } ell(x, 0, 0, 0.09 * R, 0.09 * R); fillO(x, '#ff5ec4', lw * 0.6); x.restore(); }
};
FIG.potato = (x, t, st = {}) => spud(x, 256, 276 - (st.hop ? Math.abs(Math.sin(t * 9 + (st.ph || 0))) * 26 : 0), 136, t, Object.assign({ antlers: 1, nose: 1 }, st));
FIG.family = (x, t, st = {}) => { const b = st.bounce || 0, hp = st.huss || 0, hop = (i) => -Math.abs(Math.sin(t * 9 + i * 0.9)) * 20 * b - hp * 24;
  for (const [fx0, i] of [[60, 0], [452, 1]]) { x.save(); x.translate(fx0, 330 + hop(i + 5)); x.rotate(i ? 0.14 : -0.14); x.beginPath(); x.roundRect(-20, -110, 40, 220, 10); fillO(x, '#ffd34a', 7); eye(x, -8, -62, 6, 'happy'); eye(x, 8, -62, 6, 'happy'); smile(x, 0, -44, 14, 0.5, 4); x.restore(); }
  spud(x, 142, 302 + hop(1), 78, t, { eyes: 'happy', mouth: 'big', bow: 1, seed: 2.3 });
  spud(x, 370, 302 + hop(2), 74, t, { eyes: 'open', mouth: 'big', seed: 3.7 });
  spud(x, 256, 238 + hop(0), 102, t, { eyes: 'happy', mouth: 'big', antlers: 1, nose: 1, baked: 1, butter: 1, seed: 1 });
  [[178, 422, 3], [256, 434, 4], [334, 422, 5]].forEach(([px, py, i]) => spud(x, px, py + hop(i), 40, t, { eyes: 'happy', mouth: 'big', seed: i * 1.7, blush: false })); };
FIG.snowman = (x, t, st = {}) => { ell(x, 256, 352, 96, 88); fillO(x, '#ffffff', 9); ell(x, 256, 214, 70, 64); fillO(x, '#ffffff', 9);
  x.beginPath(); x.roundRect(206, 124, 100, 24, 6); fillO(x, '#1d1d1d', 7); x.beginPath(); x.roundRect(222, 62, 68, 68, 8); fillO(x, '#1d1d1d', 7);
  eye(x, 232, 204, 10, st.eyes || 'open'); eye(x, 280, 204, 10, st.eyes || 'open'); x.beginPath(); x.moveTo(256, 220); x.lineTo(306, 230); x.lineTo(256, 238); x.closePath(); fillO(x, '#ff8a1f', 5);
  for (const yy of [320, 358, 396]) { ell(x, 256, yy, 9, 9); x.fillStyle = OUT; x.fill(); } };
FIG.candy = (x, t, st = {}) => { const p = [[300, 440], [300, 170], [296, 124], [270, 98], [236, 98], [210, 122], [206, 162]];
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.strokeStyle = OUT; x.lineWidth = 64; x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = 50; x.stroke();
  x.setLineDash([26, 26]); x.strokeStyle = '#e3262f'; x.lineCap = 'butt'; x.stroke(); x.restore(); };
FIG.star = (x, t, st = {}) => { star5(x, 256, 264, 172, 0.46); fillO(x, '#ffd23f', 12); eye(x, 226, 252, 16, st.eyes || 'open'); eye(x, 286, 252, 16, st.eyes || 'open'); smile(x, 256, 288, 44, 0.5, 8); };
FIG.present = (x, t, st = {}) => { x.beginPath(); x.roundRect(126, 200, 260, 220, 14); fillO(x, '#3b7be2', 10); x.fillStyle = '#ffd23f'; x.fillRect(236, 204, 40, 212); x.fillRect(130, 290, 252, 40);
  x.beginPath(); x.roundRect(112, 170, 288, 50, 12); fillO(x, '#3b7be2', 10); x.fillStyle = '#ffd23f'; x.fillRect(236, 172, 40, 46);
  for (const s of [-1, 1]) { ell(x, 256 + s * 44, 146, 44, 26, s * 0.4); fillO(x, '#ffd23f', 8); } };

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s, S = (id) => L(id).start;
  const hz = E.town.homeZ;
  const YK = V(-12.4, 0, hz + 2.2);
  const SQ = V(1.5, 0, 56);                   // town square, in front of the hall (hall front at z=75)
  const TR = V(-9.5, 61.5, 0);                // town Christmas tree (x, z in .x/.y)
  const BR = V(0, 0, -600);                   // the kid's bedroom (off the map)
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR.x, 0, TR.y); E.town.root.add(tree);
  const bedroom = P.bedroom(); bedroom.position.copy(BR); E.town.root.add(bedroom);
  { const wm2 = mat('#5b7fd6'); const ext = mesh(box(12.3, 10, 0.3), wm2); ext.position.set(0, 13, -5.5); ext.castShadow = false; bedroom.add(ext);
    for (const s of [-1, 1]) { const w = mesh(box(0.3, 10, 11), wm2); w.position.set(s * 6, 13, 0); w.castShadow = false; bedroom.add(w); } }
  // string lights on the town hall (lit by the mayor's sweater)
  const HB = []; { const C = ['#ff3b3b', '#ffd23f', '#3ba7ff', '#ffffff', '#ff5ec4', '#38e05a'];
    const add = (x, y, z) => { const c = C[HB.length % C.length], m = new T.MeshStandardMaterial({ color: shadeC(c, 0.45), emissive: c, emissiveIntensity: 0, roughness: 0.4 });
      const b = mesh(sphere(0.27, 10, 8), m); b.castShadow = false; b.position.set(x, y, z); E.town.root.add(b); HB.push({ m, d: Math.hypot(x - SQ.x, y - 3) }); };
    for (let x = -12.6; x <= 12.61; x += 0.7) add(x, 11.9, 74.45);
    for (const cx of [-10, -6, -2, 2, 6, 10]) for (let y = 1.2; y <= 10.0; y += 0.62) add(cx, y, 73.7);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; add(Math.cos(a) * 1.85, 13.4 + Math.sin(a) * 1.85, 74.1); } }
  const hallLights = (t, t0 = -1e9, speed = 16) => HB.forEach((h, i) => { const on = t >= t0 + h.d / speed; h.m.emissiveIntensity = on ? 1.5 + 0.9 * Math.sin(t * 7 + i * 1.7) : 0; });

  // ---------------- lighting ----------------
  const wm = E.town.windowMats, lamps = E.town.lampBulbs, tb = tree.userData.bulbs, tstar = tree.userData.star;
  const town = (E, k = 0, sky = 1) => {
    wm.forEach(m => { m.emissiveIntensity = k; }); lamps.forEach(b => { b.material.emissiveIntensity = 0.05 + 2.45 * k; });
    E.town.xmas.forEach(im => { im.material.emissiveIntensity = 0.08 + 2.12 * k; });
    E.town.partySignMat.emissiveIntensity = 0.03 + 1.57 * k; E.town.partyWinMat.emissiveIntensity = 1.4 * k;
    tb.forEach(b => { b.material.emissiveIntensity = k > 0.5 ? 1.4 : 0; }); tstar.material.emissiveIntensity = k > 0.5 ? 2.1 : 0.1;
    E.hemi.intensity = lerp(0.4, 0.85, sky); E.sun.intensity = lerp(0.45, 0.95, sky); E.amb.intensity = lerp(0.07, 0.18, sky);
  };
  const day = (E, x = 0, z = 6) => { E.setEnv('winter-day'); town(E, 0, 1); E.hemi.intensity = 1.35; E.sun.intensity = 2.9; E.amb.intensity = 0.22; E.focus(x, 0, z); };
  const night = (E, x = 0, z = 6, k = 1) => { E.setEnv('winter-night'); town(E, k, 0.9); E.focus(x, 0, z); };
  const room = (E, dark = false) => { if (dark) night(E, BR.x, BR.z); else day(E, BR.x, BR.z); E.focus(BR.x, 0, BR.z - 2); };
  const ambC = E.amb.color.clone(), hemiC = E.hemi.color.clone();
  const warmTint = (E, k) => { E.amb.color.copy(ambC).lerp(new T.Color('#ff9a3c'), k); E.amb.intensity += 0.9 * k; E.hemi.color.copy(hemiC).lerp(new T.Color('#ffb15a'), 0.7 * k); };

  // ---------------- fx helpers ----------------
  const puff = (E, ch, t0, o = {}) => E.breath(t0, E.mouthPos(ch), E.facing(ch).applyAxisAngle(V(0, 1, 0), o.turn || 0).add(V(0, o.up ?? 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, o));
  const sparks = (E, t0, pos, n = 7, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t0; E.breath(t0 + (i % 3) * 0.025, pos, V(Math.cos(a), 0.55 + Math.sin(a * 1.7) * 0.5, Math.sin(a)), Object.assign({ size: 0.15, life: 0.5, spread: 1.5, rise: 0.4, color: YEL, opacity: 0.95, glow: 1.6, n: 1 }, o)); } };
  const glowTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const glow = (E, s = 4, c = '#fff3c0', o = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const sprite = (E, tex, w, h) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false })); sp.scale.set(w, h, 1); sp.renderOrder = 11; return E.add(sp); };
  const btex = {}, bw = (txt) => Math.max(256, 70 + txt.length * 60);
  const bubTex = (txt, fg = '#16161d') => btex[txt + fg] || (btex[txt + fg] = labelTex(txt, { w: bw(txt), h: 128, bg: '#ffffff', fg, font: '900 84px "TikTok Sans", sans-serif', border: fg, radius: 44 }));
  const bubble = (E, txt, h = 0.6, fg) => { const sp = sprite(E, bubTex(txt, fg), h * bw(txt) / 128, h); sp.userData.h = h; sp.userData.txt = txt; sp.visible = false; return sp; };
  const popSp = (sp, t, t0, w, h, t1 = 1e9) => { const k = clamp((t - t0) / 0.18); sp.visible = k > 0 && t < t1; const s = 0.3 + 0.7 * backOut(k); sp.scale.set(w * s, h * s, 1); return k; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);          // humans face +z
  const hussAt = (ts, t) => { let k = 0; for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.3) k = Math.max(k, Math.sin(d / 0.3 * Math.PI)); } return k; };
  const hussPose = (k) => ({ lean: 8 * k, armLx: -30 - 50 * k, armRx: -30 - 50 * k, armLz: 20, armRz: -20, headX: -6 * k, bob: -0.1 * k });
  const punchAt = (E, t, ts, a = 0.05) => { for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.18) E.overlay.zoomPunch = Math.max(E.overlay.zoomPunch || 0, a * (1 - d / 0.18)); } };
  const inflate = (h, k) => h.body.scale.set(1 + 0.55 * k, 1 + 0.25 * k, 1 + 0.55 * k);
  const poof = (E, pos, t0, n = 8, s = 1, c = '#ffffff') => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0, V(pos.x, pos.y + (i % 3) * 0.5 * s, pos.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 1.0 * s, life: 0.6, spread: 2.0 * s, rise: 0.4, color: c, opacity: 0.9, glow: 0.3, n: 1 }); } };
  const labelPop = (txt, bg = YEL, fg = '#16161d') => labelTex(txt, { w: Math.max(512, 90 + txt.length * 74), h: 170, bg, fg, font: '900 112px "TikTok Sans", sans-serif', border: '#16161d', radius: 40 });
  const decTex = labelPop('DEC 24', '#d62828', '#ffffff'), patTex = labelPop('PATRICK', '#7d3cff', '#ffffff'), spudTex = labelPop('SPUD', '#b98549', '#ffffff'),
    coldTex = labelPop('-100°', '#3b7be2', '#ffffff'), planTex = labelPop('PLAN', '#22c55e', '#ffffff'), realTex = labelPop('REALITY', '#d62828', '#ffffff'),
    fol1Tex = labelPop('1M FOLLOWERS', '#ff2d55', '#ffffff'), fol2Tex = labelPop('3 FOLLOWERS', '#ffffff', '#16161d'), bakedTex = labelPop('BAKED POTATO', YEL), tenTex = labelPop('10 SEC', '#22c55e', '#ffffff');
  const asp = (tex) => tex.image.width / tex.image.height;
  const lab = (E, tex, h) => { const sp = sprite(E, tex, h * asp(tex), h); sp.userData.h = h; sp.visible = false; return sp; };
  const popLab = (sp, t, t0, pos, t1) => { const h = sp.userData.h; popSp(sp, t, t0, h * asp(sp.material.map), h, t1); if (pos) sp.position.copy(pos); };
  const ringTex = canvasTex(256, 256, (ctx) => { ctx.strokeStyle = 'rgba(255,240,170,1)'; ctx.lineWidth = 14; ctx.shadowColor = '#ffe27d'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(128, 128, 104, 0, Math.PI * 2); ctx.stroke(); });
  const rings = (E, n = 4, c = '#ffffff') => Array.from({ length: n }, () => { const sp = new T.Sprite(new T.SpriteMaterial({ map: ringTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.visible = false; return E.add(sp); });
  const ringsAt = (rs, t, t0, pos, { every = 0.35, life = 1.2, s0 = 1, grow = 22 } = {}) => rs.forEach((sp, i) => { const a = t - t0 - i * every; if (a < 0) { sp.visible = false; return; } const u = (a % (every * rs.length)) / life; sp.visible = u < 1; if (!sp.visible) return;
    const s = s0 + grow * u; sp.scale.set(s, s, 1); sp.material.opacity = 0.9 * (1 - u); sp.position.copy(pos); });
  const hand = (ch, side = 1) => { ch.root.updateMatrixWorld(true); return (side > 0 ? ch.armR : ch.armL).userData.hand.getWorldPosition(new T.Vector3()); };
  const above = (E, ch, dy = 1.6) => E.headPos(ch, dy);
  const zzz = (E, h = 0.5) => bubble(E, 'Zzz', h, '#3b5bdb');
  const zzzAt = (sp, t, pos, ph = 0, k = 1) => { sp.visible = k > 0; if (!sp.visible) return; const h = sp.userData.h * (0.85 + 0.2 * Math.sin(t * 3 + ph)) * k;
    sp.scale.set(h * bw('Zzz') / 128, h, 1); sp.position.copy(pos).add(V(0.15 * Math.sin(t * 1.7 + ph), 0.18 * Math.sin(t * 2.1 + ph), 0)); };

  // ---------------- sweaters ----------------
  const dynTex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const sweater = (h, fig, st = {}) => { const o = SWO[fig] || SWO.potato, base = sweaterBase(h.o.shirt, o), c = cnv(), x = c.getContext('2d'), tex = dynTex(c), fc = cnv(), fx = fc.getContext('2d'), ftex = dynTex(fc);
    const m = new T.MeshStandardMaterial({ map: tex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0 });
    const pl = new T.Mesh(new T.PlaneGeometry(1.84, 1.86), m); pl.position.set(0, 1.0, 0.506); pl.receiveShadow = true; h.body.add(pl);
    const sw = { h, fig, base, x, tex, fc, fx, ftex, m, key: null };
    sw.draw = (t, s = {}) => { const key = s.anim ? null : JSON.stringify(s); if (key !== null && key === sw.key) return; sw.key = key;
      fx.clearRect(0, 0, SWP, SWP); FIG[s.fig || fig](fx, t, s); fx.save(); fx.globalCompositeOperation = 'source-atop'; fx.drawImage(KNIT, 0, 0); fx.restore(); ftex.needsUpdate = true;
      x.drawImage(base, 0, 0); const jx = s.jit ? Math.sin(t * 70) * 12 * s.jit : 0;
      if (s.out) { x.save(); x.globalAlpha = 0.22; x.filter = 'brightness(0)'; x.drawImage(sw.g || fc, 88, 92, 336, 336); x.restore(); }
      else x.drawImage(fc, 88 + jx, 92, 336, 336);
      x.drawImage(KNIT, 0, 0); frost(x, s.frost || 0); tex.needsUpdate = true; };
    h.sw = sw; sw.draw(0, st); sw.g = cnv(); sw.g.getContext('2d').drawImage(fc, 0, 0); return sw; };
  const chest = (h, dz = 0.6, dy = 0) => { h.root.updateMatrixWorld(true); return h.body.localToWorld(V(0, 1.0 + dy, dz)); };
  const figSprite = (E, sw, s = 2) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: sw.ftex, transparent: true, depthWrite: false, fog: false })); sp.scale.set(s, s, 1); sp.visible = false; E.add(sp); sw.sp = sp; return sp; };
  // the picture jumps off the chest at t0 and lands at `to`
  const popOut = (sp, h, t, t0, to, s = 2, dur = 0.45, arc = 1.2) => { const k = clamp((t - t0) / dur); sp.visible = t >= t0; if (!sp.visible) return 0;
    const from = chest(h, 0.7), e = easeOut(k); sp.position.lerpVectors(from, to, e); sp.position.y += Math.sin(k * Math.PI) * arc; const sc = lerp(1.2, s, backOut(k)); sp.scale.set(sc, sc, 1); return k; };
  const SPUD = (o = {}) => Object.assign({ eyes: 'closed' }, o);
  const kidS = (E, x, z, rot = 0, st = SPUD()) => { const k = E.human(KID_S, x, z, rot); sweater(k, 'potato', st); return k; };
  const person = (E, c, fig, x, z, rot = Math.PI, st = {}) => { const h = E.human(c, x, z, rot); sweater(h, fig, st); return h; };

  // ---------------- ice ----------------
  const iceBlock = (E, h, ht = 4.3) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#d4f1ff', transparent: true, opacity: 0.5, roughness: 0.1, metalness: 0, emissive: '#8fd8ff', emissiveIntensity: 0.3, depthWrite: false });
    const b = mesh(rbox(4.5, ht, 2.6, 0.22), m); b.position.y = ht / 2; b.castShadow = false; g.add(b);
    const em = new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(4.5, ht, 2.6)), em); e.position.y = ht / 2; g.add(e);
    g.position.copy(h.root.position); g.rotation.y = h.root.rotation.y; E.add(g); g.userData = { m, em }; g.scale.y = 0.001; g.visible = false; return g; };
  const iceK = (g, k, op = 1) => { g.visible = k > 0.003; g.scale.y = Math.max(0.003, k); g.userData.m.opacity = 0.5 * op; g.userData.em.opacity = 0.8 * op; };
  const puddle = (E, h) => { const p = mesh(cyl(2.5, 2.5, 0.03, 24), new T.MeshStandardMaterial({ color: '#9fd6ff', transparent: true, opacity: 0.6, roughness: 0.05 })); p.position.copy(h.root.position).add(V(0, 0.02, 0)); p.castShadow = false; p.scale.setScalar(0.001); return E.add(p); };

  // ---------------- props ----------------
  const cookie = (frost = null) => { const g = new T.Group(); const c = mesh(cyl(0.42, 0.42, 0.12, 18), mat('#d9a35b')); g.add(c);
    for (let i = 0; i < 5; i++) { const ch = mesh(sphere(0.07, 6, 5), mat('#4a2c17')); const a = i * 2.4; ch.position.set(Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.24); g.add(ch); }
    const f = mesh(cyl(0.36, 0.36, 0.05, 18), mat(frost || '#ffffff')); f.position.y = 0.08; f.visible = !!frost; g.add(f); g.userData.f = f; return g; };
  const table = (w = 3.2, d = 1.6, ht = 1.6, c = '#a0703f') => { const g = new T.Group(); const top = mesh(rbox(w, 0.16, d, 0.04), mat(c)); top.position.y = ht; g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mesh(box(0.14, ht, 0.14), mat('#6b4423')); l.position.set(sx * (w / 2 - 0.2), ht / 2, sz * (d / 2 - 0.2)); g.add(l); } return g; };
  const stick = () => { const g = new T.Group(); const s = mesh(cyl(0.035, 0.035, 1.5, 6), mat('#8b5a2b')); s.position.y = -0.75; g.add(s);
    const mm = new T.MeshStandardMaterial({ color: '#fbf6ee', roughness: 0.8 }); const m = mesh(cyl(0.2, 0.2, 0.34, 14), mm); m.position.y = -1.58; g.add(m); g.userData.mm = mm; return g; };
  const needles = (h) => { for (const s of [-1, 1]) { const n = mesh(cyl(0.04, 0.03, 1.3, 6), mat('#c9c9d6', { metalness: 0.6, roughness: 0.3 })); n.rotation.x = H; n.position.set(0, -0.2, 0.55); P.hold(h, n, s, [0, 0.2, -0.3]); } };
  const yarnBall = (c = '#d63a3a') => { const g = new T.Group(); const b = mesh(sphere(0.45, 14, 10), mat(c)); b.position.y = 0.45; g.add(b);
    for (let i = 0; i < 4; i++) { const r = mesh(torus(0.45, 0.035, 6, 24), mat(shadeC(c, 0.75))); r.position.y = 0.45; r.rotation.set(i * 0.8, i * 1.1, 0); g.add(r); } return g; };
  const dryer = () => { const g = new T.Group(), W2 = mat('#f4f6f8'), Dk = mat('#2b2f36');
    const b = mesh(rbox(2.6, 3.0, 2.4, 0.12), W2); b.position.y = 1.5; g.add(b); const pnl = mesh(rbox(2.62, 0.45, 0.2, 0.05), Dk); pnl.position.set(0, 2.85, 1.12); g.add(pnl);
    for (const x of [-0.8, -0.35]) { const kb = mesh(cyl(0.13, 0.13, 0.12, 12), mat('#c9ccd3')); kb.rotation.x = H; kb.position.set(x, 2.85, 1.25); g.add(kb); }
    const led = mesh(rbox(0.6, 0.18, 0.05, 0.02), new T.MeshStandardMaterial({ color: '#38e05a', emissive: '#38e05a', emissiveIntensity: 1.2 })); led.position.set(0.6, 2.85, 1.23); g.add(led);
    const ring = mesh(torus(0.95, 0.14, 10, 32), mat('#aab2bd', { metalness: 0.5, roughness: 0.3 })); ring.position.set(0, 1.35, 1.22); g.add(ring);
    const hole = mesh(cyl(0.95, 0.95, 0.1, 32), mat('#15181d')); hole.rotation.x = H; hole.position.set(0, 1.35, 1.15); g.add(hole);
    const drum = new T.Group(); drum.position.set(0, 1.35, 1.21); g.add(drum); g.userData.drum = drum;
    const glass = mesh(cyl(0.9, 0.9, 0.04, 32), new T.MeshStandardMaterial({ color: '#bfe3ff', transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false })); glass.rotation.x = H; glass.position.set(0, 1.35, 1.3); g.add(glass);
    return g; };
  const plug = () => { const g = new T.Group(); const b = mesh(rbox(0.36, 0.3, 0.5, 0.06), mat('#1d1d22')); g.add(b); for (const s of [-1, 1]) { const p = mesh(box(0.05, 0.12, 0.26), mat('#d8d8d8', { metalness: 0.7 })); p.position.set(s * 0.08, 0, 0.36); g.add(p); } return g; };
  const noteTex = canvasTex(128, 128, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#16161d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(46, 96, 22, 16, -0.4, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#16161d'; ctx.fillRect(62, 20, 9, 76); ctx.beginPath(); ctx.moveTo(71, 20); ctx.quadraticCurveTo(108, 36, 96, 70); ctx.quadraticCurveTo(96, 46, 71, 46); ctx.fill(); });
  const planCard = canvasTex(512, 560, (ctx) => { ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(8, 8, 496, 544, 30); ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#16161d'; ctx.stroke();
    ctx.strokeStyle = 'rgba(80,140,220,0.25)'; ctx.lineWidth = 2; for (let i = 32; i < 512; i += 24) { ctx.beginPath(); ctx.moveTo(i, 24); ctx.lineTo(i, 536); ctx.stroke(); ctx.beginPath(); ctx.moveTo(24, i); ctx.lineTo(488, i); ctx.stroke(); }
    ctx.save(); ctx.translate(0, 30); FIG.reindeer(ctx, 0, { eyes: 'open' }); ctx.restore(); });

  // ---------------- staging ----------------
  const KS = V(BR.x - 1.35, 0, BR.z - 2.6);                                  // the kid's spot in the bedroom
  const KF = { pos: [BR.x - 1.35, 4.4, BR.z + 5.6], look: [BR.x - 1.35, 3.4, BR.z - 2.6], fov: 50 };   // kid, full body
  const CC = (h, d = 4.6, cy = 3.45, fov = 46) => { const c = chest(h, 0); return { pos: [c.x, cy + 0.3, c.z + d], look: [c.x, cy, c.z], fov }; };   // chest close-up (kid faces +z)
  const camC = (E, c, o = {}) => E.cam(c.pos, c.look, Object.assign({ fov: c.fov }, o));
  const zSpud = (h) => chest(h, 0.7, 0.72).add(V(0.62, 0, 0));
  const ALIVE = { reindeer: { work: 1, alive: 1, eyes: 'happy' }, penguins: { dance: 1 }, tree: { lit: 1 }, dragon: { fly: 1 }, snowman: { eyes: 'happy' }, candy: {}, star: { eyes: 'happy' }, present: {},
    potato: { hop: 1, eyes: 'happy', mouth: 'big', baked: 1, butter: 1 } };
  // the square: everybody in sweaters, facing the camera (which looks +z toward the hall)
  const CROWD = [[GRANDMA_S, 'penguins', -0.2, 55.0], [BAKER_S, 'reindeer', 3.2, 55.3], [FOLK_S(0), 'snowman', -2.9, 59.3], [MAYOR_S, 'tree', 1.5, 59.6], [FOLK_S(1), 'candy', 5.9, 59.1], [PATRICK_S, 'dragon', -0.9, 63.5], [FOLK_S(2), 'star', 4.0, 63.7]];
  const crowd = (E, o = {}) => CROWD.map(([c, fig, x, z], i) => { const h = person(E, c, o.fig || fig, x, z, Math.PI, o.st ? o.st(i) : {}); h.ph = i * 0.7; h.fg = o.fig || fig; return h; });
  const WIDE = { pos: [1.5, 6.8, 39.5], look: [1.5, 3.4, 60], fov: 50 }, WIDE2 = { pos: [1.5, 6.4, 42.0], look: [1.5, 3.4, 60], fov: 50 };
  const KQ = V(SQ.x, 0, SQ.z - 4.2);                                          // the kid on the square, in front of the crowd
  const BK = V(-3.0, 0, 30.0), GM = V(15.4, 0, 4.6), PT = V(2.2, 0, 20.5), YF = V(-8.2, 0, YK.z);
  const GCAM = { pos: [7.7, 4.3, 11.5], look: [14.2, 3.2, 5.4], fov: 46 }, GCAM2 = { pos: [8.2, 4.25, 11.0], look: [14.2, 3.2, 5.4], fov: 46 };
  const PSTICK = { armRx: -120, armRz: -6, armLz: -6, armLx: -10 };
  const SIDESH = (t, ph = 0) => ({ armLz: -8, armRz: 8, roll: Math.sin((t + ph) * 60) * 2.5, bob: -0.05 });   // shivering, arms down (sweater stays visible)
  const headTo = (h, x, z) => { let a = Math.atan2(x - h.root.position.x, z - h.root.position.z) - h.root.rotation.y; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return clamp(a * 180 / Math.PI, -70, 70); };
  const swStatic = (shirt, fig, st = {}) => { const c = sweaterBase(shirt, SWO[fig]), x = c.getContext('2d'), f = cnv(), fx = f.getContext('2d'); FIG[fig](fx, 0, st);
    fx.save(); fx.globalCompositeOperation = 'source-atop'; fx.drawImage(KNIT, 0, 0); fx.restore(); x.drawImage(f, 88, 92, 336, 336); x.drawImage(KNIT, 0, 0); return c; };
  const KIDTEE = Object.assign({}, KID);

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook', snow: 0.12,
      enter(E) { day(E, SQ.x, SQ.z + 4); this.c = crowd(E); },
      update(E, lt, t) { E.camMove(WIDE, WIDE2, lt / 1.6); this.c.forEach(h => h.setExpr('happy').apply(E.A.idle(t, h.ph))); } },
    { at: 'hook@6', name: 'hook-pop', snow: 0.12,
      enter(E) { day(E, SQ.x, SQ.z + 4); this.c = crowd(E); this.sp = this.c.map((h, i) => figSprite(E, h.sw, i < 2 ? 1.9 : 2.2)); this.t0 = W('hook', 7) - 0.12; this.dt = [0, 0.05, 0.12, 0.08, 0.16, 0.2, 0.24];
        this.c.forEach((h, i) => sparks(E, this.t0 + this.dt[i], chest(h, 0.8), 6, { color: '#ffffff', size: 0.13 })); },
      update(E, lt, t) { E.camMove({ pos: [1.0, 4.7, 44.5], look: [1.2, 4.4, 56], fov: 50 }, { pos: [1.0, 4.9, 45.6], look: [1.2, 4.6, 56], fov: 50 }, lt / 1.2);
        this.c.forEach((h, i) => { const tp = this.t0 + this.dt[i], out = t >= tp; h.setExpr(out ? 'joy' : 'happy').apply(E.A.idle(t, h.ph));
          const to = chest(h, 1.3, 3.7); to.x += (1.1 - to.x) * 0.3; const k = popOut(this.sp[i], h, t, tp, to, i < 2 ? 1.9 : 2.2, 0.4, 0.6);
          if (out && k >= 1) this.sp[i].position.y += Math.abs(Math.sin(t * 8 + i)) * 0.3;
          h.sw.draw(t, out ? Object.assign({ anim: 1, out: 1 }, ALIVE[h.fg]) : {}); }); } },
    { at: 'except1', name: 'except', snow: 0,
      enter(E) { room(E); this.k = kidS(E, KS.x, KS.z, 0); this.z = zzz(E, 0.42); },
      update(E, lt, t) { E.camMove(KF, { pos: [BR.x - 1.35, 4.2, BR.z + 4.7], look: [BR.x - 1.35, 3.3, BR.z - 2.6], fov: 50 }, lt / 0.9, easeOut);
        this.k.setExpr('unimpressed').apply({ armLz: -6, armRz: 6, headX: 16 }); zzzAt(this.z, t, zSpud(this.k)); } },
    { at: 'huss1', name: 'kid-huss', snow: 0,
      enter(E) { room(E); this.k = kidS(E, KS.x, KS.z, 0); this.z = zzz(E, 0.42); this.ts = E.hussTimes('huss1'); this.k.apply({ headX: 22 }); this.ts.forEach(t0 => puff(E, this.k, t0, { size: 0.34, up: -0.45 })); },
      update(E, lt, t) { E.cam([BR.x - 1.35, 4.1, BR.z + 3.7], [BR.x - 1.35, 3.4, BR.z - 2.6], { fov: 50 }); const k = hussAt(this.ts, t);
        this.k.setExpr(k > 0.05 ? 'huss' : 'determined').apply(Object.assign(hussPose(k), { headX: 22 })); punchAt(E, t, this.ts); zzzAt(this.z, t, zSpud(this.k)); } },

    // ================= THE TOWN'S SWEATERS =================
    { at: 'baker', name: 'baker', snow: 0.12,
      enter(E) { day(E, BK.x, BK.z); this.b = person(E, BAKER_S, 'reindeer', BK.x, BK.z, 0); this.tb = E.add(table(3.6, 1.5, 1.2)); this.tb.position.set(BK.x, 0, BK.z + 1.5);
        this.sp = figSprite(E, this.b.sw, 1.7); this.tp = W('baker', 2) - 0.05; this.tw = W('baker', 3);
        this.cs = []; for (let i = 0; i < 6; i++) { const c = E.add(cookie('#ff9ec7')); c.position.set(BK.x - 0.75 + (i % 3) * 0.75, 1.3, BK.z + 1.15 + Math.floor(i / 3) * 0.65); c.userData.tf = this.tw + 0.05 + i * 0.12; this.cs.push(c); }
        this.cs.forEach(c => sparks(E, c.userData.tf, c.position.clone().add(V(0, 0.25, 0)), 4, { size: 0.12, color: '#ffffff' })); },
      update(E, lt, t) { E.camMove({ pos: [BK.x + 0.5, 3.7, BK.z + 9.4], look: [BK.x, 2.7, BK.z + 0.8], fov: 46 }, { pos: [BK.x + 0.4, 3.6, BK.z + 8.6], look: [BK.x, 2.7, BK.z + 0.8], fov: 46 }, lt / 2.0);
        const out = t >= this.tp; this.b.setExpr(out ? 'joy' : 'happy').apply(E.A.idle(t));
        const i = clamp(Math.floor((t - this.tw) / 0.12), 0, 5), c = this.cs[i].position, to = t < this.tw ? V(BK.x - 0.75, 2.2, BK.z + 1.1) : V(c.x + 0.3, 2.2, c.z - 0.05);
        const k = popOut(this.sp, this.b, t, this.tp, to, 1.7, 0.4, 0.7); if (k >= 1) this.sp.position.y += Math.abs(Math.sin(t * 16)) * 0.14;
        this.b.sw.draw(t, out ? Object.assign({ anim: 1, out: 1 }, ALIVE.reindeer) : {}); this.cs.forEach(cc => { cc.userData.f.visible = t > cc.userData.tf; }); } },
    { at: 'grandma', name: 'grandma', snow: 0.12,
      enter(E) { day(E, 12.5, 5); this.g = person(E, GRANDMA_S, 'penguins', GM.x, GM.z, faceTo(GM.x, GM.z, GCAM.pos[0], GCAM.pos[2]) - 0.2); this.sp = figSprite(E, this.g.sw, 2.3);
        this.tp = W('grandma', 1) - 0.05; this.lb = lab(E, fol1Tex, 0.5); sparks(E, this.tp, chest(this.g, 0.8), 8, { color: '#ffffff' }); sparks(E, W('grandma', 8), above(E, this.g, 1.3), 10, {}); },
      update(E, lt, t) { E.camMove(GCAM, GCAM2, lt / 2.4); const out = t >= this.tp; this.g.setExpr(out ? 'joy' : 'happy').apply(out ? E.A.wave(t) : E.A.idle(t));
        const to = V(13.3, 1.2 + 0.12 * Math.abs(Math.sin(t * 7)), 5.8);
        popOut(this.sp, this.g, t, this.tp, to, 2.3, 0.45, 0.6); this.g.sw.draw(t, out ? { anim: 1, out: 1, dance: 1 } : {});
        popLab(this.lb, t, W('grandma', 8), above(E, this.g, 1.35)); } },
    { at: 'grandma@9', name: 'followers', snow: 0,
      enter(E) { room(E); this.k = kidS(E, KS.x, KS.z, 0); this.lb = lab(E, fol2Tex, 0.48); this.z = zzz(E, 0.42); },
      update(E, lt, t) { camC(E, KF); this.k.setExpr('sad').apply({ armLz: -4, armRz: 4, headX: 6 }); popLab(this.lb, t, W('grandma', 9) + 0.04, above(E, this.k, 1.55)); zzzAt(this.z, t, zSpud(this.k)); } },
    { at: 'mayor', name: 'mayor', snow: 0.12,
      enter(E) { day(E, SQ.x, SQ.z + 6); this.m = person(E, MAYOR_S, 'tree', SQ.x, SQ.z, Math.PI); this.tl = W('mayor', 4) - 0.05; this.tw = W('mayor', 7);
        sparks(E, this.tl, chest(this.m, 0.7, 0.3), 10, { color: '#ffffff' }); },
      update(E, lt, t) { E.camMove({ pos: [SQ.x, 4.1, SQ.z - 7.4], look: [SQ.x, 3.5, SQ.z], fov: 50 }, { pos: [SQ.x - 0.3, 3.6, SQ.z - 13.5], look: [SQ.x - 0.2, 8.2, 75], fov: 50 }, (t - this.tw + 0.25) / 0.7, easeInOut);
        this.m.setExpr(t > this.tl ? 'joy' : 'smirk').apply(t > this.tw ? E.A.cheer(t) : E.A.idle(t)); this.m.sw.draw(t, t > this.tl ? { anim: 1, lit: 1 } : {}); this.m.sw.m.emissiveIntensity = t > this.tl ? 0.12 : 0;
        hallLights(t, this.tw); } },
    { at: 'patrick', name: 'patrick', snow: 0.12,
      enter(E) { day(E, 0, 17); this.p = person(E, PATRICK_S, 'dragon', PT.x, PT.z, -0.15); this.lb = lab(E, patTex, 0.8); this.sp = figSprite(E, this.p.sw, 1.7);
        this.st = P.hold(this.p, stick(), 1, [0, 0.35, -0.5]); this.tp = W('patrick', 2) - 0.05; this.tf = W('patrick', 3);
        this.p.apply(PSTICK); this.p.root.updateMatrixWorld(true); this.mm = this.st.localToWorld(V(0, -1.58, 0)); this.from = this.mm.clone().add(V(-1.3, 0.2, 0.4));
        const dir = this.mm.clone().sub(this.from).normalize(); for (let i = 0; i < 22; i++) E.breath(this.tf + i * 0.04, this.from.clone().addScaledVector(dir, 0.5), dir, { size: 0.32, life: 0.4, spread: 1.0, rise: 0.25, color: i % 2 ? '#ff8a1f' : '#ffd23f', opacity: 0.95, glow: 1.6, n: 2 }); },
      update(E, lt, t) { E.camMove({ pos: [PT.x + 0.6, 4.6, PT.z + 9.0], look: [PT.x + 0.4, 4.1, PT.z], fov: 48 }, { pos: [PT.x + 0.8, 4.6, PT.z + 8.2], look: [PT.x + 0.5, 4.2, PT.z], fov: 48 }, lt / 2.5);
        const out = t >= this.tp; this.p.setExpr(out ? 'joy' : 'smirk').apply(PSTICK);
        const k = popOut(this.sp, this.p, t, this.tp, this.from, 1.7, 0.35, 0.6); if (k >= 1) this.sp.position.y += Math.sin(t * 9) * 0.1;
        this.p.sw.draw(t, out ? { anim: 1, out: 1, fly: 1, fire: t > this.tf && t < this.tf + 0.95 ? 1 : 0 } : {});
        this.st.userData.mm.color.set('#fbf6ee').lerp(new T.Color('#b9772f'), clamp((t - this.tf - 0.15) / 0.7));
        popLab(this.lb, t, S('patrick') + 0.05, above(E, this.p, 1.75), W('patrick', 1)); } },

    // ================= SPUD =================
    { at: 'mine', name: 'knit', snow: 0,
      enter(E) { room(E); this.g = person(E, GRANDMA_S, 'penguins', BR.x + 0.6, BR.z - 2.2, 0); needles(this.g); this.yb = E.add(yarnBall('#d63a3a')); this.yb.position.set(BR.x + 2.3, 0, BR.z - 0.9);
        this.cl = E.add(new T.Mesh(new T.PlaneGeometry(1.5, 1.2), new T.MeshStandardMaterial({ map: canvasTex(256, 256, (x) => { x.fillStyle = '#d63a3a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#ffffff'; x.fillRect(0, 206, 256, 30); x.fillStyle = '#2f8f4e'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 30 + 2, 232); x.lineTo(i * 30 + 15, 210); x.lineTo(i * 30 + 28, 232); x.closePath(); x.fill(); } x.beginPath(); x.ellipse(128, 120, 64, 52, 0.25, 0, Math.PI * 2); x.fillStyle = '#b5803f'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#4a2c12'; x.stroke(); x.fillStyle = '#7a4f22'; for (const [a, b] of [[104, 100], [150, 140], [120, 150]]) { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); } x.fillStyle = '#d63a3a'; x.fillRect(0, 0, 256, 44); x.drawImage(KNIT, 0, 0, 512, 512, 0, 0, 256, 256); }), side: T.DoubleSide, roughness: 0.95 }))); },
      update(E, lt, t) { E.cam([BR.x + 0.6, 4.3, BR.z + 5.4], [BR.x + 0.6, 3.3, BR.z - 2.2], { fov: 50 }); const s = Math.sin(t * 30);
        this.g.setExpr('happy').apply({ armLx: -62 + 8 * s, armRx: -62 - 8 * s, armLz: 22, armRz: -22, headX: 14 });
        const m = hand(this.g, -1).add(hand(this.g, 1)).multiplyScalar(0.5); const g = 0.4 + 0.6 * clamp(lt / 1.1); this.cl.scale.set(1, g, 1); this.cl.position.copy(m).add(V(0, -0.6 * g - 0.1, 0.25)); this.yb.rotation.y = t * 3; } },
    { at: 'mine@3', name: 'plan', snow: 0,
      enter(E) { room(E); this.card = sprite(E, planCard, 1, 1); this.card.visible = false; this.lb = lab(E, planTex, 0.5); },
      update(E, lt, t) { E.cam([BR.x + 0.6, 4.0, BR.z + 4.0], [BR.x + 0.6, 3.6, BR.z - 4.0], { fov: 50 }); const fwd = new T.Vector3(); E.camera.getWorldDirection(fwd);
        const p = E.camera.position.clone().addScaledVector(fwd, 6); popSp(this.card, t, W('mine', 3), 2.7, 2.95); this.card.position.copy(p).add(V(0, -0.3 + 0.05 * Math.sin(t * 3), 0)); this.card.material.rotation = 0.04 * Math.sin(t * 2);
        popLab(this.lb, t, W('mine', 3) + 0.1, p.clone().add(V(0, 1.72, 0))); } },
    { at: 'potato', name: 'reality', snow: 0,
      enter(E) { room(E); this.k = kidS(E, KS.x, KS.z, 0); this.lb = lab(E, realTex, 0.48); this.z = zzz(E, 0.42); },
      update(E, lt, t) { E.camMove(KF, { pos: [BR.x - 1.35, 4.3, BR.z + 5.0], look: [BR.x - 1.35, 3.4, BR.z - 2.6], fov: 50 }, lt / 0.9, easeOut);
        this.k.setExpr('unimpressed').apply({ armLz: -30, armRz: 30, armLx: -10, armRx: -10 }); popLab(this.lb, t, S('potato') + 0.02, above(E, this.k, 1.5)); zzzAt(this.z, t, zSpud(this.k)); } },
    { at: 'name', name: 'name', snow: 0,
      enter(E) { room(E); this.k = kidS(E, KS.x, KS.z, 0); this.lb = lab(E, spudTex, 0.4); this.z = zzz(E, 0.34); },
      update(E, lt, t) { E.camMove(CC(this.k, 4.7), CC(this.k, 4.1), lt / 1.0); this.k.setExpr('unimpressed').apply({ armLz: -5, armRz: 5, headX: 10 });
        popLab(this.lb, t, W('name', 3), chest(this.k, 0.8, 1.05)); zzzAt(this.z, t, zSpud(this.k)); } },
    { at: 'bully', name: 'bully', snow: 0.12,
      enter(E) { day(E, SQ.x, SQ.z + 4); const kx = SQ.x + 1.3, kz = KQ.z, px = SQ.x - 1.4, pz = KQ.z + 0.4; this.k = kidS(E, kx, kz, Math.PI + 0.35);
        this.p = person(E, PATRICK_S, 'dragon', px, pz, faceTo(px, pz, kx, kz) + 0.35); this.z = zzz(E, 0.36); },
      update(E, lt, t) { E.camMove({ pos: [SQ.x - 0.05, 4.6, KQ.z - 12.0], look: [SQ.x - 0.05, 3.1, KQ.z + 0.2], fov: 50 }, { pos: [SQ.x - 0.05, 4.5, KQ.z - 11.2], look: [SQ.x - 0.05, 3.1, KQ.z + 0.2], fov: 50 }, lt / 1.4);
        E.talk(this.p, 'bully', t, 'laugh'); this.p.apply(E.A.laughPoint(t)); this.k.setExpr('sad').apply({ armLz: -4, armRz: 4, headX: 6 }); zzzAt(this.z, t, zSpud(this.k)); } },
    { at: 'train', name: 'train', snow: 0,
      enter(E) { room(E, true); this.k = kidS(E, KS.x, KS.z, 0); this.z = zzz(E, 0.42); },
      update(E, lt, t) { E.camMove(KF, { pos: [BR.x - 1.35, 4.2, BR.z + 4.8], look: KF.look, fov: 50 }, lt / 1.9);
        E.talk(this.k, 'train', t, 'determined'); this.k.apply(Object.assign(E.A.talk(t), { headX: 14 })); zzzAt(this.z, t, zSpud(this.k)); } },
    { at: 'train@9', name: 'sang', snow: 0,
      enter(E) { room(E, true); this.k = kidS(E, KS.x, KS.z, 0); this.z = zzz(E, 0.42); this.nt = Array.from({ length: 6 }, () => { const s = sprite(E, noteTex, 0.55, 0.55); s.visible = false; return s; }); },
      update(E, lt, t) { E.cam([BR.x - 1.35, 4.2, BR.z + 4.6], [BR.x - 1.35, 3.6, BR.z - 2.6], { fov: 50 });
        this.k.setExpr(Math.floor(t * 8) % 2 ? 'joy' : 'talk2').apply({ armLz: -60, armRz: 60, armLx: -20, armRx: -20, headZ: 8 * Math.sin(t * 6), roll: 4 * Math.sin(t * 6) });
        const m = E.mouthPos(this.k); this.nt.forEach((s, i) => { const a = (lt * 1.4 + i / 6) % 1; s.visible = true; s.position.copy(m).add(V(-1.0 + 2.0 * ((i * 0.37) % 1) + 0.25 * Math.sin(t * 4 + i), 0.2 + a * 1.5, 0.5)); s.material.opacity = 1 - a * a; });
        zzzAt(this.z, t, zSpud(this.k), 0, 1.25); } },
    { at: 'train@13', name: 'dryer', snow: 0,
      enter(E) { room(E, true); this.d = E.add(dryer()); this.d.position.set(BR.x + 2.6, 0, BR.z - 2.4); this.k = E.human(KIDTEE, BR.x - 0.3, BR.z - 1.4, 0.55);
        const tx = canvasTex(512, 512, (x) => x.drawImage(swStatic(KID_S.shirt, 'potato', { eyes: 'squeeze', mouth: 'o' }), 0, 0)); const dm = mesh(new T.CircleGeometry(0.86, 32), new T.MeshBasicMaterial({ map: tx })); this.d.userData.drum.add(dm); },
      update(E, lt, t) { E.cam([BR.x + 1.3, 3.5, BR.z + 5.6], [BR.x + 1.9, 2.0, BR.z - 2.0], { fov: 50 }); this.d.userData.drum.rotation.z = -t * 9; this.d.rotation.z = 0.025 * Math.sin(t * 38); this.d.position.x = BR.x + 2.6 + 0.04 * Math.sin(t * 47);
        this.k.setExpr('determined').apply({ armLx: -60, armRx: -60, armLz: 38, armRz: -38, headY: 10 }); } },
    { at: 'train@19', name: 'plug', snow: 0,
      enter(E) { room(E, true); this.k = kidS(E, KS.x, KS.z, 0); this.k.apply({ armLz: -6, armRz: 6, headX: 12 }); this.z = zzz(E, 0.42); this.pg = E.add(plug()); this.tz = W('train', 23);
        const c = chest(this.k, 0.62); this.pc = c; E.add(P.cable([c.x, c.y - 0.05, c.z + 0.42], [BR.x + 3.6, 0.06, BR.z - 0.6], { sag: 0.7, color: '#1b1b1b', r: 0.05 }));
        sparks(E, this.tz, c, 12, { size: 0.2, life: 0.4, color: '#bfe9ff' }); sparks(E, this.tz + 0.12, c, 10, { size: 0.18, life: 0.4 });
        for (let i = 0; i < 6; i++) E.breath(this.tz + 0.05 + i * 0.04, c.clone().add(V(0, 0.3, 0)), V(0.2 * Math.sin(i), 1, 0.3), { size: 0.6, life: 0.8, spread: 1.4, rise: 0.8, color: '#6b6b6b', opacity: 0.8, glow: 0, n: 2 }); },
      update(E, lt, t) { const z = t > this.tz; E.cam([BR.x - 1.0, 4.0, BR.z + 4.9], [BR.x - 1.2, 3.3, BR.z - 2.6], { fov: 50, shake: z ? 0.08 * Math.max(0, 1 - (t - this.tz) / 0.5) : 0, t });
        this.k.setExpr(z ? 'shocked' : 'determined').apply(z ? { armLz: -70 + 10 * Math.sin(t * 60), armRz: 70 - 10 * Math.sin(t * 60) } : { armLz: -6, armRz: 6, headX: 12 });
        this.k.sw.draw(t, z ? { anim: 1, jit: 0.5, eyes: 'squeeze' } : {}); this.pg.position.copy(this.pc).add(V(0, -0.05, 0.22)); this.pg.rotation.set(0, Math.PI, 0); zzzAt(this.z, t, zSpud(this.k), 0, z ? 0 : 1); } },
    { at: 'almost', name: 'almost-build', snow: 0,
      enter(E) { room(E, true); this.k = kidS(E, KS.x, KS.z, 0); this.z = zzz(E, 0.42); },
      update(E, lt, t) { E.camMove(KF, { pos: [BR.x - 1.35, 4.2, BR.z + 4.4], look: [BR.x - 1.35, 3.4, BR.z - 2.6], fov: 50 }, lt / 2.0, easeInOut);
        const pre = clamp((t - S('almost') - 0.6) / 1.4); this.k.setExpr(pre > 0.05 ? 'strain' : 'determined').apply({ armLz: 18 + 22 * pre, armRz: -18 - 22 * pre, headX: 10 - 18 * pre, bob: 0.08 * pre }); inflate(this.k, 0.5 * pre);
        zzzAt(this.z, t, zSpud(this.k)); } },
    { at: 'almost', offset: 2.02, name: 'almost-eye', snow: 0,
      enter(E) { room(E, true); this.k = kidS(E, KS.x, KS.z, 0); this.z = zzz(E, 0.34); this.ts = E.hussTimes('almost'); this.k.apply({ armLz: 40, armRz: -40, headX: -8, bob: 0.08 }); inflate(this.k, 0.5); this.c = CC(this.k, 4.3, 3.85); },
      update(E, lt, t) { camC(E, this.c); let tw = 0; for (const h of this.ts) { const d = t - h; if (d >= 0.05 && d < 0.42) tw = 1; }
        this.k.setExpr('strain').apply({ armLz: 40, armRz: -40, headX: -8, bob: 0.08 }); inflate(this.k, 0.5);
        this.k.sw.draw(t, tw ? { eyeL: 'closed', eyeR: 'half', anim: 1, jit: 0.25 } : {}); zzzAt(this.z, t, zSpud(this.k), 0, tw ? 0 : 0.85); punchAt(E, t, this.ts, 0.04); } },

    // ================= CHRISTMAS EVE =================
    { at: 'eve', name: 'eve', snow: 0.8,
      enter(E) { night(E, SQ.x, SQ.z + 4); this.c = crowd(E, { st: (i) => Object.assign({ anim: 0 }, ALIVE[CROWD[i][1]]) }); this.lb = lab(E, decTex, 1.1); this.lc = lab(E, coldTex, 1.1); },
      update(E, lt, t) { E.camMove(WIDE, WIDE2, lt / 2.8); const cold = t > W('eve', 4);
        this.c.forEach(h => { h.setExpr(cold ? 'scared' : 'happy').apply(cold ? SIDESH(t, h.ph) : E.A.idle(t, h.ph)); h.sw.draw(t, Object.assign({ anim: 1 }, ALIVE[h.fg])); });
        hallLights(t); popLab(this.lb, t, W('eve', 3), V(1.5, 8.0, 51), W('eve', 4)); popLab(this.lc, t, W('eve', 5), V(1.5, 8.0, 51)); } },
    { at: 'froze', name: 'froze-a', snow: 0.8,
      enter(E) { night(E, -0.2, 55); this.g = person(E, GRANDMA_S, 'penguins', -0.2, 55, Math.PI); this.tf = W('froze', 4);
        for (let i = 0; i < 10; i++) sparks(E, this.tf + i * 0.03, chest(this.g, 0.7).add(V(0.6 * Math.sin(i * 2.1), 0.6 * Math.cos(i * 1.3), 0)), 2, { color: '#bfe9ff', size: 0.14 }); },
      update(E, lt, t) { E.cam([-0.1, 4.1, 48.6], [-0.2, 3.7, 55], { fov: 50 }); const f = clamp((t - this.tf) / 0.35);
        this.g.setExpr(f > 0 ? 'shocked' : 'happy').apply(f > 0 ? SIDESH(t) : E.A.idle(t)); this.g.sw.draw(t, f >= 1 ? { frost: 1 } : { anim: 1, dance: f > 0 ? 0 : 1, frost: f }); hallLights(t); } },
    { at: 'froze@6', name: 'froze-b', snow: 0.9,
      enter(E) { night(E, SQ.x, SQ.z + 4); this.c = crowd(E, { st: () => ({ frost: 1 }) }); this.ib = this.c.map(h => iceBlock(E, h)); this.te = W('froze', 9) - 0.1;
        this.c.forEach((h, i) => sparks(E, this.te + i * 0.06, chest(h, 0.6, 1.2), 6, { color: '#dff4ff', size: 0.18 })); },
      update(E, lt, t) { E.camMove(WIDE2, WIDE, lt / 1.5);
        this.c.forEach((h, i) => { const k = clamp((t - this.te - i * 0.06) / 0.3); iceK(this.ib[i], easeOut(k)); h.setExpr(k > 0 ? 'shocked' : 'scared').apply(k >= 1 ? { armLz: -8, armRz: 8 } : SIDESH(t, h.ph)); });
        hallLights(t); } },
    { at: 'mayorq', name: 'mayorq', snow: 0.8,
      enter(E) { night(E, SQ.x, SQ.z); this.m = person(E, MAYOR_S, 'tree', SQ.x, SQ.z, Math.PI, { frost: 1 }); this.ib = iceBlock(E, this.m); iceK(this.ib, 1); },
      update(E, lt, t) { E.cam([SQ.x - 0.4, 5.1, SQ.z - 6.6], [SQ.x, 4.4, SQ.z], { fov: 50, shake: 0.02, t }); E.talk(this.m, 'mayorq', t, 'scared'); this.m.apply({ armLz: -8, armRz: 8, headZ: 6 * Math.sin(t * 18) }); hallLights(t); } },
    { at: 'looked', name: 'looked', snow: 0.7,
      enter(E) { night(E, SQ.x, SQ.z + 2); this.c = crowd(E, { st: () => ({ frost: 1 }) }); this.c.forEach(h => iceK(iceBlock(E, h), 1)); this.k = kidS(E, KQ.x, KQ.z, 0); this.tl = W('looked', 1); },
      update(E, lt, t) { E.cam([KQ.x + 1.6, 5.6, KQ.z - 6.0], [KQ.x + 0.4, 3.8, KQ.z + 8], { fov: 50 });
        this.c.forEach((h, i) => { const k = easeOut(clamp((t - this.tl - i * 0.04) / 0.15)); h.setExpr(k > 0.5 ? 'shocked' : 'scared').apply({ armLz: -8, armRz: 8, headY: lerp(i % 2 ? 45 : -45, headTo(h, KQ.x, KQ.z), k) }); });
        this.k.setExpr('scared').apply(SIDESH(t)); hallLights(t); } },
    { at: 'looked@4', name: 'only', snow: 0.7,
      enter(E) { night(E, KQ.x, KQ.z); this.k = kidS(E, KQ.x, KQ.z, 0); this.z = zzz(E, 0.42); },
      update(E, lt, t) { E.camMove({ pos: [KQ.x, 4.3, KQ.z + 8.2], look: [KQ.x, 3.3, KQ.z], fov: 50 }, { pos: [KQ.x, 4.1, KQ.z + 6.6], look: [KQ.x, 3.3, KQ.z], fov: 50 }, lt / 2.0);
        this.k.setExpr('scared').apply(SIDESH(t)); zzzAt(this.z, t, zSpud(this.k)); hallLights(t); } },
    { at: 'breath', name: 'breath', snow: 0.6,
      enter(E) { night(E, KQ.x, KQ.z); this.k = kidS(E, KQ.x, KQ.z, 0); this.z = zzz(E, 0.42); this.t0 = W('breath', 3);
        const m = E.mouthPos(this.k), f = E.facing(this.k); for (let i = 0; i < 6; i++) E.breath(this.t0 + i * 0.08, m.clone().addScaledVector(f, 1.7), f.clone().multiplyScalar(-1), { size: 0.22, life: 0.4, spread: 0.9, rise: 0, color: '#ffffff', opacity: 0.6, glow: 0, n: 3 }); },
      update(E, lt, t) { const u = easeInOut(clamp(lt / 1.8)); E.cam([KQ.x + 0.5, lerp(4.4, 4.6, u), KQ.z + lerp(7.4, 5.6, u)], [KQ.x, 3.6, KQ.z], { fov: 50 }); const k = clamp((t - this.t0) / 1.0);
        this.k.setExpr(k > 0.1 ? 'strain' : 'determined').apply({ armLz: 18 + 22 * k, armRz: -18 - 22 * k, headX: -10 * k, bob: 0.1 * k }); inflate(this.k, 0.6 * easeOut(k)); zzzAt(this.z, t, zSpud(this.k)); hallLights(t); } },
    { at: 'bighuss', name: 'big-huss', snow: 0.6,
      enter(E) { night(E, KQ.x, KQ.z); this.k = kidS(E, KQ.x, KQ.z, 0); this.th = S('bighuss') + 0.05; this.rs = rings(E, 4); this.z = zzz(E, 0.42);
        this.k.apply(Object.assign(hussPose(1), { headX: 30 })); for (let i = 0; i < 8; i++) puff(E, this.k, this.th + i * 0.04, { size: 0.45 + i * 0.06, life: 0.8, spread: 3.2, turn: i % 2 ? 0.45 : -0.45, up: -0.55 }); },
      update(E, lt, t) { const on = t > this.th, sh = on ? Math.max(0, 1 - (t - this.th) / 1.2) : 0;
        E.cam([KQ.x + 1.6, 4.6, KQ.z + 6.4], [KQ.x + 0.2, 3.5, KQ.z], { fov: 50, shake: 0.18 * sh, t }); if (on) E.overlay.zoomPunch = 0.08 * sh;
        this.k.setExpr(on ? 'huss' : 'strain').apply(Object.assign(hussPose(on ? 1 : 0), { headX: on ? 30 : 0 })); inflate(this.k, on ? 0 : 0.6); E.snowIntensity = 0.6 + 1.6 * sh;
        this.k.sw.draw(t, on ? { anim: 1, jit: sh, eyes: 'squeeze' } : {}); ringsAt(this.rs, t, this.th, chest(this.k, 0.8), { every: 0.2, life: 0.8, s0: 1, grow: 9 }); zzzAt(this.z, t, zSpud(this.k), 0, on ? 0 : 1); hallLights(t); } },
    { at: 'bighuss', offset: 1.35, name: 'blast', snow: 1.2,
      enter(E) { night(E, KQ.x, KQ.z); this.k = kidS(E, KQ.x, KQ.z, 0); this.k.apply({ armLz: -8, armRz: 8, headX: 26 }); this.z = zzz(E, 0.36); const c = chest(this.k, 1.4, 0.4), t0 = S('bighuss') + 1.35;
        for (let i = 0; i < 14; i++) E.breath(t0 + i * 0.07, c.clone().add(V(0, 1.1, 0.3)), V(0.1 * Math.sin(i), -1, -0.3), { size: 0.5, life: 0.5, spread: 1.4, rise: 0, color: '#ffffff', opacity: 0.6, glow: 0, n: 2 }); this.c = CC(this.k, 4.4, 3.3); },
      update(E, lt, t) { camC(E, this.c, { shake: 0.05, t }); const w = Math.max(0, 1 - lt / 1.1);
        this.k.setExpr('huss').apply({ armLz: -8, armRz: 8, headX: 26 }); this.k.sw.draw(t, w > 0.02 ? { anim: 1, jit: w, eyes: 'squeeze', mouth: 'o' } : {});
        zzzAt(this.z, t, zSpud(this.k).add(V(lt * 3, lt * 1.5, 0)), 0, Math.max(0, 1 - lt * 1.5)); hallLights(t); } },
    { at: 'woke', name: 'woke', snow: 0.4,
      enter(E) { night(E, KQ.x, KQ.z); this.k = kidS(E, KQ.x, KQ.z, 0); this.k.apply({ armLz: -10, armRz: 10, headX: 16 }); this.gl = glow(E, 3.4, '#ffb14a', 0); this.tg = W('woke', 7) - 0.1;
        this.pl = E.add(new T.PointLight('#ffa040', 0, 14, 1.2)); this.c0 = CC(this.k, 4.8, 3.45); this.c1 = CC(this.k, 3.9, 3.35);
        sparks(E, W('woke', 3), chest(this.k, 0.7), 8, { color: '#ffffff' }); sparks(E, this.tg, chest(this.k, 0.7), 14, { color: '#ffd27a', size: 0.2 }); },
      update(E, lt, t) { E.camMove(this.c0, this.c1, lt / 2.0); const g = clamp((t - this.tg) / 0.5), eL = t < W('woke', 1) ? 'closed' : 'wide', eR = t < W('woke', 3) ? 'closed' : 'wide';
        this.k.setExpr(g > 0 ? 'wow' : t > W('woke', 1) ? 'shocked' : 'neutral').apply({ armLz: -10, armRz: 10, headX: 16 });
        this.k.sw.draw(t, { eyeL: eL, eyeR: eR, mouth: t > W('woke', 3) ? 'o' : 'smile', glow: g, anim: g > 0 ? 1 : 0 }); this.k.sw.m.emissiveIntensity = 0.3 * g;
        this.gl.position.copy(chest(this.k, 0.9)); this.gl.material.opacity = 0.8 * g; const s = 3.2 + 0.4 * Math.sin(t * 10) * g; this.gl.scale.set(s, s, 1);
        this.pl.position.copy(chest(this.k, 1.8)); this.pl.intensity = 30 * g; hallLights(t); } },
    { at: 'baked', name: 'baked', snow: 0.3,
      enter(E) { night(E, KQ.x, KQ.z); this.k = kidS(E, KQ.x, KQ.z, 0, SPUD({ eyes: 'wide', mouth: 'o', glow: 1 })); this.sp = figSprite(E, this.k.sw, 2.3); this.tp = W('baked', 2) - 0.05; this.tb = W('baked', 10) - 0.1;
        this.gl = glow(E, 5, '#ffb14a', 0.8); this.lb = lab(E, bakedTex, 0.5); this.pl = E.add(new T.PointLight('#ffa040', 30, 16, 1.2)); this.to = V(KQ.x, 7.3, KQ.z + 0.8);
        sparks(E, this.tb + 0.3, this.to, 14, { size: 0.2 }); },
      update(E, lt, t) { E.camMove({ pos: [KQ.x + 0.4, 4.7, KQ.z + 9.8], look: [KQ.x, 5.3, KQ.z], fov: 50 }, { pos: [KQ.x + 0.4, 4.8, KQ.z + 9.2], look: [KQ.x, 5.3, KQ.z], fov: 50 }, lt / 3.0);
        const out = t >= this.tp; this.k.setExpr(out ? 'joy' : 'wow').apply(out ? { armLz: -32, armRz: 32, armLx: -20, armRx: -20 } : { armLz: -10, armRz: 10 });
        const k = popOut(this.sp, this.k, t, this.tp, this.to, 2.3, 0.6, 0.8); if (k >= 1) this.sp.position.y += Math.sin(t * 3) * 0.12;
        const bt = clamp((t - this.tb) / 0.35); warmTint(E, 0.35 * clamp((t - this.tp) / 1.5));
        this.k.sw.draw(t, out ? { anim: 1, out: 1, eyes: 'wide', mouth: t > this.tb + 0.3 ? 'big' : 'o', glow: 1, baked: bt > 0 ? 1 : 0, butter: t > this.tb ? easeIn(bt) : undefined, steam: t > this.tb + 0.3 ? 1 : 0 } : { eyes: 'wide', mouth: 'o', glow: 1 });
        const p = out ? this.sp.position : chest(this.k, 0.9); this.gl.position.copy(p); const s = out ? 5 + 0.5 * Math.sin(t * 8) : 3; this.gl.scale.set(s, s, 1); this.pl.position.copy(p).add(V(0, 0, 1.2));
        popLab(this.lb, t, this.tb + 0.25, V(KQ.x, 9.0, KQ.z + 0.8)); hallLights(t); } },
    { at: 'warm', name: 'warm', snow: 0.15,
      enter(E) { night(E, SQ.x, SQ.z + 4); this.c = crowd(E, { st: () => ({ frost: 1 }) }); this.ib = this.c.map(h => iceBlock(E, h)); this.pd = this.c.map(h => puddle(E, h));
        this.k = kidS(E, KQ.x, KQ.z, 0, SPUD({ out: 1 })); this.sp = figSprite(E, this.k.sw, 3.0); this.gl = glow(E, 12, '#ffb14a', 0.9); this.rs = rings(E, 4, '#ffc070'); this.sun = V(SQ.x, 9.6, 60); this.lb = lab(E, tenTex, 1.0);
        this.tm = W('warm', 1); this.tc = W('warm', 8);
        this.c.forEach((h, i) => { const t0 = this.tm + 0.15 + i * 0.09; for (let j = 0; j < 5; j++) E.breath(t0 + j * 0.12, h.root.position.clone().add(V(0, 3.2, 0)), V(0.2 * Math.sin(i + j), 1, 0.1), { size: 0.8, life: 0.9, spread: 1.6, rise: 0.9, color: '#ffffff', opacity: 0.7, glow: 0, n: 2 }); }); },
      update(E, lt, t) { E.camMove(WIDE, WIDE2, lt / 2.0); warmTint(E, 0.3 + 0.7 * clamp(lt / 0.8));
        this.k.sw.draw(t, { anim: 1, out: 1, eyes: 'happy', mouth: 'big', glow: 1, baked: 1, butter: 1, steam: 1 }); this.sp.visible = true; this.sp.position.copy(this.sun).add(V(0, 0.2 * Math.sin(t * 3), 0)); const ss = 3.0 + 0.12 * Math.sin(t * 6); this.sp.scale.set(ss, ss, 1);
        this.gl.position.copy(this.sun); const gs = 13 + 1.5 * Math.sin(t * 5); this.gl.scale.set(gs, gs, 1); ringsAt(this.rs, t, S('warm'), this.sun, { every: 0.3, life: 1.2, s0: 3, grow: 26 });
        const cheer = t > this.tc; this.k.setExpr('joy').apply(cheer ? E.A.cheer(t) : { armLz: -10, armRz: 10 });
        this.c.forEach((h, i) => { const m = clamp((t - this.tm - 0.1 - i * 0.09) / 0.8); iceK(this.ib[i], 1 - easeIn(m), 1 - 0.5 * m); this.pd[i].scale.setScalar(Math.max(0.001, m)); h.sw.draw(t, m >= 1 ? (cheer ? Object.assign({ anim: 1 }, ALIVE[h.fg]) : {}) : { frost: 1 - m });
          h.setExpr(cheer ? 'joy' : m > 0.6 ? 'wow' : 'shocked').apply(cheer ? E.A.cheer(t, h.ph) : { armLz: -8, armRz: 8 }); });
        popLab(this.lb, t, W('warm', 7), V(SQ.x, 6.5, 49)); hallLights(t); } },

    // ================= NOW =================
    { at: 'now', name: 'now', snow: 0.12,
      enter(E) { day(E, SQ.x, SQ.z + 4); this.c = crowd(E, { fig: 'potato', st: () => ALIVE.potato }); this.tp = W('now', 7); this.c.forEach((h, i) => sparks(E, this.tp + i * 0.04, chest(h, 0.8), 5, {})); },
      update(E, lt, t) { E.camMove(WIDE2, WIDE, lt / 2.2); this.c.forEach((h, i) => { h.setExpr('joy').apply(E.A.cheer(t, h.ph)); h.sw.draw(t, Object.assign({ anim: 1, ph: i }, ALIVE.potato)); }); hallLights(t); } },
    { at: 'except3', name: 'except3', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID_S, YF.x, YF.z + 1.4, H); sweater(this.k, 'family', {}); },
      update(E, lt, t) { E.cam([YF.x + 8.4, 3.9, YF.z + 1.4], [YF.x, 3.2, YF.z + 1.4], { fov: 50 }); this.k.setExpr('smirk').apply({ armLx: -62, armRx: -62, armLz: 40, armRz: -40, headZ: 6 }); } },
    { at: 'final', name: 'reveal', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID_S, YF.x, YF.z + 1.4, H); sweater(this.k, 'family', {}); this.t0 = S('final') + 0.05; sparks(E, this.t0 + 0.12, chest(this.k, 0.9), 16, { size: 0.2 }); },
      update(E, lt, t) { const k = easeOut(clamp((t - this.t0) / 0.25));
        E.camMove({ pos: [YF.x + 8.4, 3.9, YF.z + 1.4], look: [YF.x, 3.2, YF.z + 1.4], fov: 50 }, { pos: [YF.x + 5.8, 3.7, YF.z + 1.4], look: [YF.x, 3.3, YF.z + 1.4], fov: 50 }, lt / 1.2, easeOut);
        this.k.setExpr(k > 0.5 ? 'joy' : 'smirk').apply({ armLx: lerp(-62, -10, k), armRx: lerp(-62, -10, k), armLz: lerp(40, -75, k), armRz: lerp(-40, 75, k) }); this.k.sw.draw(t, { anim: 1, bounce: k }); } },
    { at: 'huss3', name: 'final-huss', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID_S, YF.x, YF.z + 1.4, H); sweater(this.k, 'family', {}); this.ts = E.hussTimes('huss3').slice(0, 3); this.ts.forEach(h => puff(E, this.k, h, { size: 0.4 })); },
      update(E, lt, t) { E.cam([YF.x + 6.8, 4.0, YF.z + 1.4], [YF.x, 3.4, YF.z + 1.4], { fov: 50 }); const k = hussAt(this.ts, t); punchAt(E, t, this.ts);
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(hussPose(k)); this.k.sw.draw(t, { anim: 1, bounce: 1, huss: k }); } },
    { at: 'huss3@3', name: 'finale', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID_S, YF.x, YF.z + 1.4, H); sweater(this.k, 'family', {}); this.ts = E.hussTimes('huss3').slice(3); this.rs = rings(E, 3); this.ts.forEach(h => puff(E, this.k, h, { size: 0.4 })); },
      update(E, lt, t) { E.camMove({ pos: [YF.x + 7.5, 4.4, YF.z + 1.4], look: [YF.x, 3.6, YF.z + 1.4], fov: 50 }, { pos: [YF.x + 12.5, 6.0, YF.z + 1.4], look: [YF.x, 3.4, YF.z + 1.4], fov: 50 }, lt / 1.5, easeInOut);
        const k = hussAt(this.ts, t), j = Math.abs(Math.sin(lt * 7)); punchAt(E, t, this.ts); this.k.root.position.y = j * 1.1;
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(Object.assign(hussPose(k), { armLx: -160, armRx: -160, armLz: -20, armRz: 20, legLx: -20 * j, legRx: -20 * j }));
        this.k.sw.draw(t, { anim: 1, bounce: 1, huss: k }); ringsAt(this.rs, t, W('huss3', 3), V(YF.x, 3.5, YF.z + 1.4), { every: 0.3, life: 0.9, s0: 2, grow: 12 }); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E, s) => { E.envName = null; HB.forEach(h => { h.m.emissiveIntensity = 0; }); E.amb.color.copy(ambC); E.hemi.color.copy(hemiC); };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2, ss || this); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.05 }, { at: 'hook@7', sfx: 'plops', offset: -0.12 }, { at: 'hook@7', sfx: 'sparkle' },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'snore', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'baker', music: 'party' }, { at: 'baker@2', sfx: 'plops' }, { at: 'baker@3', sfx: 'sparkle' },
  { at: 'grandma@1', sfx: 'plops' }, { at: 'grandma@1', sfx: 'whoosh', offset: 0.05 }, { at: 'grandma@8', sfx: 'bell' }, { at: 'grandma@9', sfx: 'boom_soft' },
  { at: 'mayor@4', sfx: 'sparkle' }, { at: 'mayor@7', sfx: 'jingle' }, { at: 'mayor@7', sfx: 'whoosh', offset: 0.05 },
  { at: 'patrick', sfx: 'whoosh', offset: 0.05 }, { at: 'patrick@2', sfx: 'plops' }, { at: 'patrick@3', sfx: 'crackle' }, { at: 'patrick@5', sfx: 'sizzle' },
  { at: 'mine', music: 'musicbox' }, { at: 'mine@3', sfx: 'sparkle' }, { at: 'potato', music: 'duck' }, { at: 'potato', sfx: 'boom_soft' }, { at: 'name@3', sfx: 'snore' },
  { at: 'bully', music: 'intro' }, { at: 'bully', sfx: 'chatter_s' },
  { at: 'train', music: 'musicbox' }, { at: 'train@9', sfx: 'whistle' }, { at: 'train@13', sfx: 'door' }, { at: 'train@16', sfx: 'door' }, { at: 'train@23', sfx: 'zap' },
  { at: 'almost', music: 'tension' }, { at: 'almost@0', sfx: 'whoosh' }, { at: 'almost@1', sfx: 'whoosh' }, { at: 'almost@2', sfx: 'whoosh' }, { at: 'almost@2', sfx: 'snore', offset: 0.45 },
  { at: 'eve', music: 'tension' }, { at: 'eve@3', sfx: 'bell' }, { at: 'eve', sfx: 'wind', offset: 0.1 }, { at: 'eve@5', sfx: 'wind' },
  { at: 'froze@4', sfx: 'freeze' }, { at: 'froze@9', sfx: 'freeze' }, { at: 'froze@9', sfx: 'impact', offset: 0.25 },
  { at: 'mayorq', sfx: 'panic' }, { at: 'mayorq', sfx: 'chatter_s', offset: 0.2 },
  { at: 'looked', music: 'duck' }, { at: 'looked@1', sfx: 'whoosh' }, { at: 'looked@4', music: 'musicbox' }, { at: 'looked@4', sfx: 'wind' },
  { at: 'breath', music: 'riser' }, { at: 'breath@4', sfx: 'inhale', offset: 0.1 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'wind', offset: 0.1 },
  { at: 'woke@1', sfx: 'sparkle' }, { at: 'woke@3', sfx: 'sparkle' }, { at: 'woke@7', sfx: 'charge' }, { at: 'woke@7', music: 'triumph' },
  { at: 'baked@2', sfx: 'whoosh' }, { at: 'baked@2', sfx: 'plops', offset: 0.1 }, { at: 'baked@10', sfx: 'sizzle' }, { at: 'baked@10', sfx: 'bell', offset: 0.3 },
  { at: 'warm@1', sfx: 'sizzle' }, { at: 'warm@2', sfx: 'drip' }, { at: 'warm@5', sfx: 'drip' }, { at: 'warm@7', sfx: 'sparkle' }, { at: 'warm@8', sfx: 'cheer' },
  { at: 'now', music: 'party' }, { at: 'now@7', sfx: 'plops' },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'whoosh', offset: 0.05 }, { at: 'final', sfx: 'sparkle', offset: 0.1 }, { at: 'final@3', sfx: 'plops' },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@3', sfx: 'whoosh', offset: 0.05 }, { at: 'huss3@5', sfx: 'cheer', offset: 0.3 },
];
