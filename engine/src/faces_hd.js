// Big shiny eyes: white, coloured iris with two lights, lids that show the mood, tapered brows, soft cheeks.
// Switched on per story with FACE.hd = true (chars.js); the classic dot eyes stay the default for older episodes.
import { THREE, roundRect } from './lib.js';
const TAU = Math.PI * 2;
const shade = (c, k) => { const q = new THREE.Color(c); return '#' + (k < 0 ? q.multiplyScalar(1 + k) : q.lerp(new THREE.Color('#ffffff'), k)).getHexString(); };
const EYES = ['#7a4520', '#2f86e0', '#2fa35a', '#a2621f', '#7a55e0', '#1fa7b8', '#5a3418'];
const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const eyeColor = (st) => st.eye || EYES[hash((st.hairColor || '') + (st.seed ?? '')) % EYES.length];

export function drawFaceHD(ctx, e, st, m = '') {
  const W = 256, cx = 128, ink = st.ink || '#2a1d1c', col = eyeColor(st), eyeY = 116, DX = 46;
  ctx.clearRect(0, 0, W, W); ctx.save(); ctx.translate(128, 134 + (st.dy || 0)); ctx.scale(1.24, 1.24); ctx.translate(-128, -134); ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // ---------------- cheeks (under everything) ----------------
  const cheeks = (a) => { for (const s of [-1, 1]) { const g = ctx.createRadialGradient(cx + s * 72, 152, 1, cx + s * 72, 152, 21); g.addColorStop(0, `rgba(255,96,120,${a})`); g.addColorStop(0.55, `rgba(255,96,120,${a * 0.6})`); g.addColorStop(1, 'rgba(255,96,120,0)'); ctx.save(); ctx.translate(cx + s * 72, 152); ctx.scale(1.15, 0.72); ctx.translate(-(cx + s * 72), -152); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + s * 72, 152, 21, 0, TAU); ctx.fill(); ctx.restore(); } };
  cheeks(st.blush || e === 'joy' || e === 'laugh' ? 0.62 : e === 'angry' || e === 'yell' || e === 'rage' ? 0.5 : 0.24);

  // ---------------- beard (st.beard = colour, st.beardA = strength; a low strength is stubble) ----------------
  if (st.beard) { const k = 2, o = document.createElement('canvas'); o.width = o.height = W * k; const b = o.getContext('2d'); b.scale(k, k); b.fillStyle = st.beard; b.beginPath(); b.moveTo(16, 128); b.quadraticCurveTo(34, 156, 66, 160); b.quadraticCurveTo(90, 160, 102, 152); b.quadraticCurveTo(128, 141, 154, 152); b.quadraticCurveTo(166, 160, 190, 160); b.quadraticCurveTo(222, 156, 240, 128); b.lineTo(240, 250); b.lineTo(16, 250); b.closePath(); if ((st.beardA ?? 1) > 0.6) b.ellipse(128, 173, 30, 14.5, 0, 0, TAU, true); b.fill('evenodd');
    b.globalCompositeOperation = 'destination-in'; const g = b.createLinearGradient(20, 0, 236, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.11, 'rgba(0,0,0,1)'); g.addColorStop(0.89, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = g; b.fillRect(0, 0, W, W); ctx.save(); ctx.globalAlpha = st.beardA ?? 1; ctx.drawImage(o, 0, 0, W, W); ctx.restore(); }
  // ---------------- parts ----------------
  const brow = (s, y, ang, len = 38, th = 11, dx = 0) => { ctx.save(); ctx.translate(cx + s * (DX + dx), y); ctx.rotate(s * ang); ctx.scale(s, 1); ctx.fillStyle = ctx.strokeStyle = st.brow || ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-len / 2, -th * 0.42); ctx.quadraticCurveTo(0, -th * 0.98, len / 2, th * 0.12); ctx.quadraticCurveTo(0, th * 0.12, -len / 2, th * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  // s: -1 / 1 side; cut: how much of the eye the upper lid hides (0..1); slope > 0: the inner corner is lower (cross), < 0: the outer corner is lower (sad)
  const eye = (s, o = {}) => {
    const rx = (o.rx ?? 17.5) * 1.1, ry = (o.ry ?? 23) * 1.1, x = cx + s * DX, y = o.y ?? eyeY, k = o.iris ?? 1, cut = o.cut ?? 0, d = o.slope ?? 0, lx = o.lx ?? 0, ly = o.ly ?? 0, low = o.low ?? 0;
    const top = y - ry + 2 * ry * cut, yl = top + (s > 0 ? d : -d), yr = top + (s > 0 ? -d : d), P0 = () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); };
    ctx.save();
    if (cut) { ctx.beginPath(); ctx.moveTo(x - rx - 8, yl); ctx.quadraticCurveTo(x, (yl + yr) / 2 - 4, x + rx + 8, yr); ctx.lineTo(x + rx + 8, y + ry + 8); ctx.lineTo(x - rx - 8, y + ry + 8); ctx.closePath(); ctx.clip(); }
    if (low) { ctx.beginPath(); ctx.moveTo(x - rx - 8, y - ry - 12); ctx.lineTo(x + rx + 8, y - ry - 12); ctx.lineTo(x + rx + 8, y + ry * (1 - 2 * low) + 3); ctx.quadraticCurveTo(x, y + ry * (1 - 2 * low) - 7, x - rx - 8, y + ry * (1 - 2 * low) + 3); ctx.closePath(); ctx.clip(); }
    ctx.save(); P0(); ctx.clip();
    let g = ctx.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#c9d3ea'); g.addColorStop(0.32, '#ffffff'); g.addColorStop(1, '#f4f7ff'); ctx.fillStyle = g; ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    const ix = x + lx, iy = y + ly + (cut ? ry * cut * 0.42 : 0), a = rx * 0.80 * k, b = ry * 0.80 * k;
    if (o.veins) { ctx.strokeStyle = 'rgba(232,40,60,0.80)'; ctx.lineWidth = 1.7; for (let i = 0; i < 9; i++) { const q = i / 9 * TAU + 0.35 * s, l = 0.30 + 0.16 * (i % 3), bx = Math.cos(q), by = Math.sin(q); ctx.beginPath(); ctx.moveTo(x + bx * rx * 1.02, y + by * ry * 1.02); ctx.quadraticCurveTo(x + bx * rx * (1 - l * 0.5) - by * 3, y + by * ry * (1 - l * 0.5) + bx * 3, x + bx * rx * (1 - l), y + by * ry * (1 - l)); ctx.stroke(); } }
    g = ctx.createLinearGradient(0, iy - b, 0, iy + b); g.addColorStop(0, shade(col, -0.72)); g.addColorStop(0.45, shade(col, -0.22)); g.addColorStop(0.8, shade(col, 0.22)); g.addColorStop(1, shade(col, 0.5)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ix, iy, a, b, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = shade(col, -0.8); ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#0e0a14'; ctx.beginPath(); ctx.ellipse(ix, iy - b * 0.04, a * 0.54, b * 0.56, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(ix - a * 0.30, iy - b * 0.36, a * 0.38 * (o.shine ?? 1), b * 0.30 * (o.shine ?? 1), -0.35, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(ix + a * 0.36, iy + b * 0.42, a * 0.17 * (o.shine ?? 1), b * 0.14 * (o.shine ?? 1), 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    if (o.wet) { ctx.fillStyle = 'rgba(205,234,255,0.62)'; ctx.beginPath(); ctx.moveTo(x - rx, y + ry * 0.72); ctx.quadraticCurveTo(x, y + ry * 0.46, x + rx, y + ry * 0.72); ctx.lineTo(x + rx, y + ry); ctx.lineTo(x - rx, y + ry); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x - rx * 0.35, y + ry * 0.76, 3.6, 2.2, 0, 0, TAU); ctx.fill(); }
    g = ctx.createLinearGradient(0, cut ? Math.min(yl, yr) : y - ry, 0, (cut ? Math.max(yl, yr) : y - ry) + ry * 0.55); g.addColorStop(0, 'rgba(30,20,60,0.42)'); g.addColorStop(1, 'rgba(30,20,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2); ctx.restore();
    P0(); ctx.strokeStyle = ink; ctx.lineWidth = 3.4; ctx.stroke(); ctx.restore();
    // upper lid: the thick line that carries the mood
    ctx.strokeStyle = ink; ctx.lineWidth = 7.5; ctx.beginPath();
    if (cut) { const f = (px) => Math.sqrt(Math.max(0, 1 - Math.pow((px - x) / rx, 2))) * ry, L = x - rx * 0.97, R = x + rx * 0.97; ctx.moveTo(L - 2, yl + (yr - yl) * ((L - x + rx + 8) / (2 * rx + 16))); ctx.quadraticCurveTo(x, (yl + yr) / 2 - 4, R + 2, yl + (yr - yl) * ((R - x + rx + 8) / (2 * rx + 16))); }
    else ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    if (low) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - rx * 0.86, y + ry * (1 - 2 * low) + 1); ctx.quadraticCurveTo(x, y + ry * (1 - 2 * low) - 7, x + rx * 0.86, y + ry * (1 - 2 * low) + 1); ctx.stroke(); }
    if (st.lash && !cut) { ctx.lineWidth = 4.2; for (const [q, l] of [[-0.12, 11], [-0.34, 12]]) { const ax = x + s * Math.cos(q) * rx * (q < -0.2 ? 0.96 : 1), ay = y + Math.sin(q - 0.32) * ry; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + s * l, ay - l * 0.62); ctx.stroke(); } }
  };
  const arcUp = (s, y = eyeY + 11, r = 17) => { ctx.strokeStyle = ink; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.arc(cx + s * DX, y, r, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); if (st.lash) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + s * (DX + r * 0.95), y - 5); ctx.lineTo(cx + s * (DX + r * 0.95 + 8), y - 9); ctx.stroke(); } };      // ^ ^
  const arcDown = (s, y = eyeY - 6, r = 18) => { ctx.strokeStyle = ink; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.arc(cx + s * DX, y, r, Math.PI * 0.16, Math.PI * 0.84); ctx.stroke(); if (st.lash || e === 'sleep') { ctx.lineWidth = 4; for (const q of [0.25, 0.42]) { const an = s > 0 ? Math.PI * q : Math.PI * (1 - q); ctx.beginPath(); ctx.moveTo(cx + s * DX + Math.cos(an) * r, y + Math.sin(an) * r); ctx.lineTo(cx + s * DX + Math.cos(an) * (r + 8), y + Math.sin(an) * (r + 8)); ctx.stroke(); } } };   // closed
  const pinch = (s, w = 14, h = 11, y = eyeY + 4) => { ctx.strokeStyle = ink; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.moveTo(cx + s * (DX + w), y - h); ctx.lineTo(cx + s * (DX - w * 0.72), y); ctx.lineTo(cx + s * (DX + w), y + h); ctx.stroke(); };      // > <
  const both = (f) => { f(-1); f(1); };

  // ---------------- eyes and brows ----------------
  if (e === 'joy' || e === 'laugh') both((s) => { arcUp(s); brow(s, 78, 0.12); });
  else if (e === 'yawn') both((s) => { arcDown(s); brow(s, 74, 0.24); });
  else if (e === 'sneeze' || e === 'strain') both((s) => { pinch(s); brow(s, 88, -0.34); });
  else if (e === 'huss') both((s) => { arcDown(s, eyeY - 5); brow(s, 90, -0.34); });
  else if (e === 'squint') both((s) => { eye(s, { cut: 0.62, low: 0.10, slope: 3 }); brow(s, 95, -0.26); });
  else if (e === 'oneeye') { arcDown(-1); eye(1, { rx: 19, ry: 25, iris: 0.86 }); brow(-1, 92, 0); brow(1, 72, 0.22); }
  else if (e === 'sleep') both((s) => { arcDown(s); brow(s, 88, 0.06); });
  else if (e === 'blink') both((s) => { arcDown(s); brow(s, 84, 0.04); });
  else if (e === 'smirk') both((s) => { eye(s, { cut: 0.40, low: 0.06, lx: 2.5 }); brow(s, s < 0 ? 90 : 78, s < 0 ? -0.08 : 0.16); });
  else if (e === 'unimpressed') both((s) => { eye(s, { cut: 0.50 }); brow(s, 91, -0.04); });
  else if (e === 'shocked') both((s) => { eye(s, { rx: 20, ry: 26, iris: 0.56, ly: 0, shine: 1.1 }); brow(s, 66, 0.18); });
  else if (e === 'scared') both((s) => { eye(s, { rx: 20, ry: 25, iris: 0.50, ly: 0, shine: 1.1 }); brow(s, 70, 0.34); });
  else if (e === 'wow') both((s) => { eye(s, { rx: 20, ry: 26, iris: 1.0, shine: 1.3 }); brow(s, 66, 0.16); });
  else if (e === 'scream') both((s) => { eye(s, { rx: 20, ry: 25, y: 103, iris: 0.34, shine: 1.0 }); brow(s, 56, 0.36, 36, 10); });
  else if (e === 'crazy') { eye(-1, { rx: 21, ry: 26, y: 110, iris: 0.36, lx: -4, ly: -4, shine: 1.0 }); eye(1, { rx: 15, ry: 18, y: 116, iris: 0.42, lx: 4, ly: 4, shine: 1.0 }); brow(-1, 62, 0.30); brow(1, 84, -0.22); }
  else if (e === 'angry') both((s) => { eye(s, { cut: 0.30, slope: 8, iris: 0.84 }); brow(s, 90, -0.44, 42, 13, -3); });
  else if (e === 'hungry') both((s) => { eye(s, { rx: 20, ry: 24, cut: 0.34, slope: 8, iris: 0.52, ly: 2, shine: 1.0 }); brow(s, 88, -0.46, 44, 13, -3); });
  else if (e === 'determined') both((s) => { eye(s, { cut: 0.24, slope: 5, iris: 0.94 }); brow(s, 89, -0.28, 40, 12, -2); });
  else if (e === 'yell') both((s) => { eye(s, { cut: 0.14, slope: 7, iris: 0.72 }); brow(s, 86, -0.44, 42, 13, -3); });
  else if (e === 'rage') both((s) => { eye(s, { y: 124, cut: 0.26, slope: 10, iris: 0.50 }); brow(s, 100, -0.52, 54, 17, -4); });
  else if (e === 'sad') both((s) => { eye(s, { cut: 0.16, slope: -5, wet: true, ly: 1 }); brow(s, 82, 0.40, 36, 10, -3); });
  else if (e === 'cry') both((s) => { eye(s, { cut: 0.16, slope: -6, wet: true, iris: 0.92 }); brow(s, 80, 0.46, 36, 10, -3); });
  // eyes that must not close: huge white, tiny iris, red veins (picks: held open with toothpicks; hold: tears and gritted teeth)
  else if (e === 'stare' || e === 'picks' || e === 'hold') both((s) => { eye(s, { rx: 23, ry: 33, y: 108, iris: e === 'hold' ? 0.36 : 0.44, shine: 1.35, veins: true, wet: e === 'hold' }); brow(s, 52, e === 'hold' ? 0.34 : 0.14, 38, 11); if (e === 'picks') for (const q of [-13, 13]) { const X = cx + s * DX + q; ctx.strokeStyle = '#7a4a14'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(X, 72); ctx.lineTo(X, 144); ctx.stroke(); ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X, 72); ctx.lineTo(X, 144); ctx.stroke(); } });
  else both((s) => { eye(s); brow(s, 80, 0.06); });

  // ---------------- mouth ----------------
  const mk = st.lips || ink, lp = st.lips ? 3 : 0;
  const line = (w = 26, y = 172, th = 6.5) => { ctx.strokeStyle = mk; ctx.lineWidth = th + lp; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx, y + 2, cx + w / 2, y); ctx.stroke(); };
  const smile = (w = 46, y = 163, d = 13) => { ctx.strokeStyle = mk; ctx.lineWidth = 6.5 + lp; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx, y + d * 2, cx + w / 2, y); ctx.stroke(); ctx.lineWidth = 5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * (w / 2 - 3), y - 4); ctx.quadraticCurveTo(cx + s * (w / 2 + 3), y - 1, cx + s * (w / 2 + 2), y + 3); ctx.stroke(); } };
  const frown = (w = 32, y = 182, d = 9) => { ctx.strokeStyle = mk; ctx.lineWidth = 6.5 + lp; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx, y - d * 2, cx + w / 2, y); ctx.stroke(); };
  const open = (w = 46, h = 34, y = 160, tongue = true, teeth = true) => {
    const P = () => { ctx.beginPath(); ctx.moveTo(cx - w / 2 + 4, y); ctx.lineTo(cx + w / 2 - 4, y); ctx.quadraticCurveTo(cx + w / 2 + 2, y, cx + w / 2, y + 6); ctx.quadraticCurveTo(cx + w * 0.44, y + h, cx, y + h); ctx.quadraticCurveTo(cx - w * 0.44, y + h, cx - w / 2, y + 6); ctx.quadraticCurveTo(cx - w / 2 - 2, y, cx - w / 2 + 4, y); ctx.closePath(); };
    ctx.save(); P(); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2a0a12'); g.addColorStop(1, '#6e1a28'); ctx.fillStyle = g; ctx.fillRect(cx - w, y - 2, w * 2, h + 4); if (tongue) { ctx.fillStyle = '#ff6d7c'; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.98, w * 0.33, h * 0.42, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.08, y + h * 0.74, w * 0.09, h * 0.07, 0, 0, TAU); ctx.fill(); } if (teeth) { ctx.fillStyle = '#ffffff'; roundRect(ctx, cx - w / 2 + 5, y - 4, w - 10, Math.min(11.5, h * 0.4) + 1, 4); ctx.fill(); } ctx.restore(); P(); ctx.strokeStyle = mk; ctx.lineWidth = 4 + lp; ctx.stroke(); };
  const oval = (rx = 11, ry = 13, y = 174, tongue = true) => { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, TAU); ctx.clip(); ctx.fillStyle = '#3a0f18'; ctx.fillRect(cx - 40, y - 50, 80, 100); if (tongue) { ctx.fillStyle = '#ff6d7c'; ctx.beginPath(); ctx.ellipse(cx, y + ry * 0.9, rx * 0.72, ry * 0.5, 0, 0, TAU); ctx.fill(); } ctx.restore(); ctx.strokeStyle = mk; ctx.lineWidth = 4 + lp; ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, TAU); ctx.stroke(); };
  const grit = (w = 50, h = 20, y = 161) => { ctx.fillStyle = '#ffffff'; roundRect(ctx, cx - w / 2, y, w, h, 7); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4.5; roundRect(ctx, cx - w / 2, y, w, h, 7); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - w / 2, y + h / 2); ctx.lineTo(cx + w / 2, y + h / 2); for (let i = 1; i < 4; i++) { ctx.moveTo(cx - w / 2 + (w * i) / 4, y + 2); ctx.lineTo(cx - w / 2 + (w * i) / 4, y + h - 2); } ctx.stroke(); };
  const low = e === 'sad' || e === 'cry' || e === 'scared', gape = (w, h, y) => { ctx.save(); ctx.translate(0, 2 * y + h); ctx.scale(1, -1); open(w, h, y, false, false); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(cx - w / 2 + 6, y + h * 0.60, w - 12, h * 0.40 - 3); ctx.clip(); ctx.fillStyle = '#ff6d7c'; ctx.beginPath(); ctx.ellipse(cx, y + h * 1.02, w * 0.30, h * 0.34, 0, 0, TAU); ctx.fill(); ctx.restore(); };
  const glad = e === 'happy' || e === 'joy' || e === 'laugh' || e === 'smirk' || e === 'wow';
  // the comic scream: a mouth as big as the face
  const scream = (k = 1) => { const y = 141, h = 70 * k, P = () => { ctx.beginPath(); ctx.moveTo(cx - 22, y); ctx.lineTo(cx + 22, y); ctx.bezierCurveTo(cx + 36, y, cx + 40, y + h * 0.40, cx + 38, y + h * 0.62); ctx.bezierCurveTo(cx + 36, y + h * 0.94, cx + 18, y + h, cx, y + h); ctx.bezierCurveTo(cx - 18, y + h, cx - 36, y + h * 0.94, cx - 38, y + h * 0.62); ctx.bezierCurveTo(cx - 40, y + h * 0.40, cx - 36, y, cx - 22, y); ctx.closePath(); };
    ctx.save(); P(); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1c050c'); g.addColorStop(1, '#7a1c2c'); ctx.fillStyle = g; ctx.fillRect(cx - 50, y - 4, 100, h + 8); ctx.fillStyle = '#ff6d7c'; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.98, 27, h * 0.30, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(cx - 9, y + h * 0.80, 7, 4, -0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8465c'; ctx.beginPath(); ctx.ellipse(cx, y + 19, 5, 11, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; roundRect(ctx, cx - 27, y - 5, 54, 14, 5); ctx.fill(); ctx.restore(); P(); ctx.strokeStyle = mk; ctx.lineWidth = 4.5 + lp; ctx.stroke(); };
  // far too many teeth for a mayor
  const fangs = (h = 34) => { const w = 104, y = 152, P = () => { ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx, y + 13, cx + w / 2, y); ctx.quadraticCurveTo(cx + w * 0.40, y + h, cx, y + h + 9); ctx.quadraticCurveTo(cx - w * 0.40, y + h, cx - w / 2, y); ctx.closePath(); }; ctx.save(); P(); ctx.clip(); ctx.fillStyle = '#4a0a24'; ctx.fillRect(cx - w, y - 10, w * 2, h + 30); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { const x = cx - w / 2 + 2 + i * 12.6, u = (i - 3.5) / 3.5, t = y + 10 * (1 - u * u) - 4; ctx.beginPath(); ctx.moveTo(x, t - 3); ctx.lineTo(x + 12.6, t - 3); ctx.lineTo(x + 6.3, t + 15); ctx.closePath(); ctx.fill(); const b = y + h + 9 - (h + 2) * Math.pow(Math.abs(u), 2.4); ctx.beginPath(); ctx.moveTo(x, b + 3); ctx.lineTo(x + 12.6, b + 3); ctx.lineTo(x + 6.3, b - 13); ctx.closePath(); ctx.fill(); } ctx.restore(); P(); ctx.strokeStyle = ink; ctx.lineWidth = 4.5; ctx.stroke(); ctx.fillStyle = '#9fe4ff'; ctx.strokeStyle = 'rgba(40,110,190,0.75)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(cx + 27, y + h - 4); ctx.bezierCurveTo(cx + 25, y + h + 12, cx + 21, y + h + 17, cx + 21, y + h + 24); ctx.arc(cx + 28.5, y + h + 24, 7.5, Math.PI, 0, true); ctx.bezierCurveTo(cx + 36, y + h + 17, cx + 32, y + h + 12, cx + 32, y + h - 6); ctx.fill(); ctx.stroke(); };
  if (e === 'hungry') fangs(m === 'A' ? 44 : m === 'O' || m === 'E' ? 36 : m === 'M' ? 20 : 30);
  else if (e === 'scream') scream(m === 'M' ? 0.55 : m === 'O' ? 0.8 : 1);
  else if (e === 'crazy' && !m) grit(54, 20, 162);
  else if (m === 'M') { if (glad) smile(34, 168, 5); else line(24, 172); }
  else if (low && (m === 'S' || m === 'E' || m === 'A')) gape(...(m === 'S' ? [32, 15, 165] : m === 'E' ? [44, 22, 162] : [44, 36, 157]));
  else if (m === 'S') open(glad ? 38 : 31, 14, 165, false);
  else if (m === 'E') open(glad ? 56 : 48, 21, 162, true);
  else if (m === 'A') open(glad ? 54 : 46, 36, 157);
  else if (m === 'O') oval(13, 16, 173);
  else if (m === 'F') { open(36, 16, 164, false, false); ctx.fillStyle = '#fff'; roundRect(ctx, cx - 13, 165, 26, 8, 3); ctx.fill(); }
  else if (e === 'happy') smile();
  else if (e === 'joy') open(56, 39, 157);
  else if (e === 'laugh' || e === 'talk2') open(46, 31);
  else if (e === 'talk1') open(33, 17, 164, false);
  else if (e === 'shocked') oval(12, 16, 177);
  else if (e === 'wow') open(42, 32, 161);
  else if (e === 'scared') { ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 24, 176); for (let i = 1; i <= 6; i++) ctx.quadraticCurveTo(cx - 24 + i * 8 - 4, 176 + (i % 2 ? -8 : 8), cx - 24 + i * 8, 176); ctx.stroke(); }
  else if (e === 'sad') frown();
  else if (e === 'cry') open(42, 26, 166, true);
  else if (e === 'angry') frown(30, 180, 6);
  else if (e === 'yell') open(50, 38, 159);
  else if (e === 'rage') open(84, 56, 160);
  else if (e === 'smirk') { ctx.strokeStyle = mk; ctx.lineWidth = 6.5 + lp; ctx.beginPath(); ctx.moveTo(cx - 18, 171); ctx.quadraticCurveTo(cx + 8, 179, cx + 24, 160); ctx.stroke(); }
  else if (e === 'huss') oval(9, 7, 173, false);
  else if (e === 'strain') grit();
  else if (e === 'hold') grit(54, 21, 163);
  else if (e === 'stare' || e === 'picks') line(22, 178, 6);
  else if (e === 'sleep') oval(6, 6, 176, false);
  else if (e === 'yawn') oval(24, 31, 168);
  else if (e === 'sneeze') open(56, 40, 156);
  else if (e === 'determined') line(30, 173, 7);
  else line();

  // ---------------- tears and sweat ----------------
  if (e === 'cry') for (const s of [-1, 1]) { const g = ctx.createLinearGradient(0, eyeY + 20, 0, 232); g.addColorStop(0, 'rgba(120,205,255,0.95)'); g.addColorStop(1, 'rgba(120,205,255,0.35)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx + s * DX - 8, eyeY + 19); ctx.lineTo(cx + s * DX + 8, eyeY + 19); ctx.quadraticCurveTo(cx + s * (DX + 6) + 9, 190, cx + s * (DX + 6) + 10, 232); ctx.lineTo(cx + s * (DX + 6) - 10, 232); ctx.quadraticCurveTo(cx + s * (DX + 6) - 9, 190, cx + s * DX - 8, eyeY + 19); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(cx + s * (DX + 3) - 3, eyeY + 28, 3.5, 60); }
  if (e === 'scared' || e === 'strain' || e === 'crazy' || e === 'hold') { ctx.save(); ctx.translate(cx + 73, 62); ctx.fillStyle = '#8fd6ff'; ctx.strokeStyle = 'rgba(40,110,190,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -17); ctx.bezierCurveTo(3, -6, 10, 0, 10, 8); ctx.arc(0, 8, 10, 0, Math.PI); ctx.bezierCurveTo(-10, 0, -3, -6, 0, -17); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-4, 8, 2.4, 4, 0.3, 0, TAU); ctx.fill(); ctx.restore(); }
  // ---------------- glasses, shades, mustache ----------------
  if (st.glasses) { for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(200,230,255,0.13)'; ctx.beginPath(); ctx.arc(cx + s * DX, eyeY + 1, 31, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1c1418'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + s * DX, eyeY + 1, 25, Math.PI * 1.12, Math.PI * 1.34); ctx.stroke(); } ctx.strokeStyle = '#1c1418'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - DX + 31, eyeY - 2); ctx.quadraticCurveTo(cx, eyeY - 10, cx + DX - 31, eyeY - 2); ctx.stroke(); }
  if (st.shades) { for (const s of [-1, 1]) { const g = ctx.createLinearGradient(0, eyeY - 22, 0, eyeY + 22); g.addColorStop(0, '#05060c'); g.addColorStop(1, '#2a2f4a'); ctx.fillStyle = g; roundRect(ctx, cx + s * DX - 34, eyeY - 22, 68, 42, 14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.beginPath(); ctx.moveTo(cx + s * DX - 22, eyeY - 16); ctx.lineTo(cx + s * DX - 6, eyeY - 16); ctx.lineTo(cx + s * DX - 18, eyeY + 12); ctx.lineTo(cx + s * DX - 28, eyeY + 2); ctx.fill(); } ctx.fillStyle = '#05060c'; ctx.fillRect(cx - 20, eyeY - 16, 40, 8); }
  if (st.mustache) { ctx.fillStyle = st.hairColor || '#3b2a1e'; ctx.beginPath(); ctx.moveTo(cx, 148); ctx.bezierCurveTo(cx + 14, 140, cx + 32, 148, cx + 42, 162); ctx.bezierCurveTo(cx + 28, 164, cx + 10, 166, cx, 157); ctx.bezierCurveTo(cx - 10, 166, cx - 28, 164, cx - 42, 162); ctx.bezierCurveTo(cx - 32, 148, cx - 14, 140, cx, 148); ctx.fill(); }
  ctx.restore();
  if (st.gray) { const cv = ctx.canvas, im = ctx.getImageData(0, 0, cv.width, cv.height), q = im.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const v = 0.32 * q[i] + 0.52 * q[i + 1] + 0.16 * q[i + 2]; q[i] = v * 0.98; q[i + 1] = v * 0.985; q[i + 2] = Math.min(255, v * 1.03); } ctx.putImageData(im, 0, 0); }
}
