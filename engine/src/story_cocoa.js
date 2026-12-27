// "In this town, every hot cocoa is steaming hot. Except mine."
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ffffff' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'short', hairColor: '#3b2a1e', shoes: '#3b2a1e', hat: 'chef' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: '#e74c3c',
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5] });
import { cocoaStand } from './sets.js';
const PATRICK_SH = Object.assign({}, PATRICK, { face: { shades: true } });
const SWIMMER = { name: 'swimmer', skin: '#e8b48c', shirt: '#3fd2ff', style: 'stripes', pants: '#ff4f8b', hair: 'spiky', hairColor: '#1d1d1d', shoes: '#f2c7a5' };
const SKATE = (i) => Object.assign(TOWNFOLK(i + 2), { shirt: ['#3b7be2', '#22c55e', '#ff8a1f', '#d88cff', '#e23b3b', '#ffd23f'][i % 6], style: 'puffer', scarf: ['#ffffff', '#ffd23f', '#e23b3b'][i % 3] });
const H = Math.PI / 2, YEL = '#ffe14a';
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

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s, S = (id) => L(id).start;
  const KY = V(-11.3, 0, -0.4);                // the kid, in his front yard (house front x=-16.5, fence x=-10.2)
  const TB = V(-12.7, 0, -2.4);                // the yard table where Chilly sits
  E.scene.updateMatrixWorld(true);

  // ---------------- lighting ----------------
  const wm = E.town.windowMats, lamps = E.town.lampBulbs;
  const town = (E, k = 0, sky = 1) => {
    wm.forEach(m => { m.emissiveIntensity = k; }); lamps.forEach(b => { b.material.emissiveIntensity = 0.05 + 2.45 * k; });
    E.town.xmas.forEach(im => { im.material.emissiveIntensity = 0.08 + 2.12 * k; });
    E.town.partySignMat.emissiveIntensity = 0.03 + 1.57 * k; E.town.partyWinMat.emissiveIntensity = 1.4 * k;
    E.hemi.intensity = lerp(0.4, 0.85, sky); E.sun.intensity = lerp(0.45, 0.95, sky); E.amb.intensity = lerp(0.07, 0.18, sky);
  };
  const day = (E, x = 0, z = 6) => { E.setEnv('winter-day'); town(E, 0, 1); E.hemi.intensity = 1.35; E.sun.intensity = 2.9; E.amb.intensity = 0.22; E.focus(x, 0, z); };
  const hot = (E, x = 0, z = 6) => { day(E, x, z); E.sun.intensity = 3.4; E.hemi.intensity = 1.5; E.amb.color.set('#ffd9a8'); E.hemi.color.set('#fff0d0'); };
  const dusk = (E, x = 0, z = 6) => { E.setEnv('winter-dusk'); town(E, 0.75, 1); E.hemi.intensity = 1.25; E.sun.intensity = 1.9; E.amb.intensity = 0.24; E.focus(x, 0, z); };
  const ambC = E.amb.color.clone(), hemiC = E.hemi.color.clone();
  const fdir = (ch) => V(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y));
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
  // ---------------- labels ----------------
  const chilTex = labelPop('CHILLY', '#4aa8e0', '#ffffff'), patTex = labelPop('PATRICK', '#7d3cff', '#ffffff'), k1000Tex = labelPop('1000', '#ffffff', '#16161d'),
    bossTex = labelPop('RINK BOSS', '#22c55e', '#ffffff'), festTex = canvasTex(768, 420, (ctx) => { const r = 56; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(0, 0, 768, 420, r); ctx.fill(); ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.roundRect(16, 16, 736, 388, r - 12); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 150px "TikTok Sans", sans-serif'; ctx.fillText('WINTER', 384, 128); ctx.fillStyle = '#ffe14a'; ctx.font = '900 132px "TikTok Sans", sans-serif'; ctx.fillText('FESTIVAL', 384, 292); });

  // ---------------- soft sprites: steam, cold fog, snow ----------------
  const softTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.55, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const spr = (E, c = '#ffffff', op = 0.5, add = false) => E.add(new T.Sprite(new T.SpriteMaterial({ map: softTex, color: c, transparent: true, opacity: op, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending })));
  // a steam column: sprites loop upward from pos (deterministic in t)
  const wispTex = canvasTex(64, 192, (ctx) => { ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 22; const path = () => { ctx.beginPath(); ctx.moveTo(32, 182); ctx.bezierCurveTo(4, 140, 60, 110, 32, 70); ctx.bezierCurveTo(10, 40, 44, 22, 34, 10); };
    path(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; path(); ctx.stroke(); });
  const steam = (E, n = 9, c = '#ffffff', op = 0.55) => ({ sp: Array.from({ length: n }, () => spr(E, c, op)), op, w: Array.from({ length: 3 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: wispTex, color: c, transparent: true, depthWrite: false, fog: false })); s.visible = false; return E.add(s); }) });
  const steamAt = (st, t, pos, k = 1, o = {}) => { const n = st.sp.length, life = o.life || 1.5, rise = o.rise || 1.5, sz = o.size || 0.5;
    st.sp.forEach((s, i) => { const u = ((t / life) + i / n) % 1, w = i * 2.4; s.visible = k > 0.01;
      s.position.set(pos.x + Math.sin(u * 5 + w) * 0.16 * (0.3 + u), pos.y + u * rise, pos.z + Math.cos(u * 4 + w) * 0.12 * (0.3 + u));
      const sc = sz * (0.35 + 1.2 * u); s.scale.set(sc, sc * 1.25, 1); s.material.opacity = st.op * k * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.4); });
    if (st.w && o.wisps !== false) st.w.forEach((s, i) => { const u = ((t / (life * 1.1)) + i / 3) % 1; s.visible = k > 0.01; const ww = sz * 0.55, hh = ww * 3;
      s.position.set(pos.x + (i - 1) * sz * 0.42 + Math.sin(t * 3 + i * 2) * 0.05, pos.y + hh * 0.45 + u * rise * 0.55, pos.z); s.scale.set(ww * (1 - 0.3 * u), hh * (0.8 + 0.4 * u), 1); s.material.opacity = Math.min(1, 1.6 * k) * Math.sin(Math.PI * u); }); };
  // cold fog: rolls off around the base (keeps the face clear)
  const coldAt = (st, t, pos, k = 1, R = 0.5, sz = 0.4) => { const n = st.sp.length;
    st.sp.forEach((s, i) => { const u = ((t / 2.4) + i / n) % 1, a = i * 2.39996 + t * 0.15, r = R + u * 0.6; s.visible = k > 0.01;
      s.position.set(pos.x + Math.cos(a) * r, pos.y + 0.1 + 0.12 * u, pos.z + Math.sin(a) * r);
      const sc = sz * (0.6 + 1.1 * u); s.scale.set(sc * 1.5, sc * 0.8, 1); s.material.opacity = st.op * k * Math.sin(Math.PI * u); }); };

  // ---------------- materials ----------------
  const ICE = new T.MeshStandardMaterial({ color: '#d6f1ff', emissive: '#6fc3ff', emissiveIntensity: 0.18, roughness: 0.12, metalness: 0.05, flatShading: true });
  const ICEG = new T.MeshStandardMaterial({ color: '#c9ecff', emissive: '#7fd0ff', emissiveIntensity: 0.12, roughness: 0.08, transparent: true, opacity: 0.72 });
  const FROST = mat('#f4fbff'), COCOA = mat('#6b3a1e');

  // ---------------- Chilly (the frozen mug) ----------------
  const lidGeo = new T.SphereGeometry(0.145, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const chilly = (s = 1) => { const g = new T.Group(), b = new T.Group(); g.add(b); const MUG = mat('#5fb4ec'), EW = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#7fd8ff', emissiveIntensity: 0, roughness: 0.5 });
    const body = mesh(cyl(0.5, 0.42, 0.9, 28), MUG); body.position.y = 0.45; b.add(body);
    const base = mesh(cyl(0.43, 0.4, 0.06, 28), mat('#4a9bd2')); base.position.y = 0.03; b.add(base);
    const hd = mesh(torus(0.23, 0.075, 8, 18), MUG); hd.position.set(0.56, 0.47, 0); b.add(hd);
    const rim = mesh(torus(0.49, 0.07, 8, 32), FROST); rim.rotation.x = H; rim.position.y = 0.9; b.add(rim);
    const top = mesh(cyl(0.45, 0.45, 0.06, 28), COCOA); top.position.y = 0.87; b.add(top);
    const dome = mesh(new T.SphereGeometry(0.43, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), ICEG); dome.scale.y = 0.42; dome.position.y = 0.88; b.add(dome);
    const R = rng(7); for (let i = 0; i < 6; i++) { const a = i * 1.9 + 0.4, r = 0.06 + 0.24 * R(), h = 0.26 + 0.3 * R(); const c = mesh(new T.ConeGeometry(0.07 + 0.06 * R(), h, 5), ICE); c.position.set(Math.cos(a) * r, 0.9 + h / 2, Math.sin(a) * r - 0.06); c.rotation.set((R() - 0.5) * 0.6, R() * 3, (R() - 0.5) * 0.6); b.add(c); }
    for (let i = 0; i < 9; i++) { const a = -0.15 - i * 0.36, h = 0.14 + 0.16 * ((i * 0.618) % 1); const c = mesh(new T.ConeGeometry(0.04, h, 5), ICE); c.rotation.x = Math.PI; c.position.set(Math.cos(a) * 0.5, 0.86 - h / 2, -Math.sin(a) * 0.5); b.add(c); }
    for (let i = 0; i < 10; i++) { const a = i * (Math.PI * 2 / 10) + 0.31; if (Math.abs(Math.cos(a)) > 0.8 && Math.cos(a) > 0) continue; const f = mesh(sphere(0.075, 8, 6), FROST); f.scale.set(1.5, 0.75 + 0.5 * ((i * 0.618) % 1), 0.35); f.position.set(Math.cos(a) * 0.495, 0.8, Math.sin(a) * 0.495); f.lookAt(0, 0.8, 0); b.add(f); }
    const eyes = [], lids = [], pupils = [], brows = [];
    for (const sd of [-1, 1]) { const e = new T.Group(); e.position.set(sd * 0.17, 0.56, 0.455); b.add(e);
      const w = mesh(sphere(0.13, 14, 10), EW); w.scale.z = 0.55; e.add(w);
      const p = mesh(sphere(0.07, 10, 8), mat('#111111')); p.position.z = 0.055; p.scale.z = 0.5; e.add(p); pupils.push(p);
      const hl = mesh(sphere(0.022, 6, 4), mat('#ffffff')); hl.position.set(0.025, 0.03, 0.09); e.add(hl);
      const lid = mesh(lidGeo, MUG); lid.rotation.x = -1.5; e.add(lid); eyes.push(e); lids.push(lid);
      const br = mesh(rbox(0.2, 0.045, 0.04, 0.015), mat('#1f4f75')); br.position.set(sd * 0.17, 0.75, 0.47); b.add(br); brows.push(br); }
    const mLine = mesh(rbox(0.16, 0.035, 0.03, 0.012), mat('#1f2b38')); mLine.position.set(0, 0.33, 0.455); b.add(mLine);
    const mO = mesh(torus(0.05, 0.02, 6, 14), mat('#1f2b38')); mO.position.set(0, 0.33, 0.455); mO.visible = false; b.add(mO);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: '#9fe2ff', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); gl.position.y = 1.0; gl.scale.set(2.2, 2.2, 1); b.add(gl);
    g.userData = { b, eyes, lids, pupils, brows, mLine, mO, gl, body, EW }; g.scale.setScalar(s); return g; };
  // o: lid (-1.5 open .. 1.57 shut), look (x shift of pupils), wide, brow (+ = angry/determined, - = worried), mouth ('line' | 'o'), shiver, glow (0..1), blink
  const chAnim = (c, t, o = {}) => { const u = c.userData; const blink = o.blink !== false && Math.sin(t * 1.3 + (o.ph || 0)) > 0.993;
    u.lids.forEach(l => { l.rotation.x = blink ? 1.57 : (o.lid ?? -0.6); }); u.pupils.forEach(p => { p.position.x = (o.look || 0) * 0.05; });
    const ws = 1 + 0.35 * (o.wide || 0); u.eyes.forEach(e => e.scale.setScalar(ws)); const br = o.brow || 0; u.brows.forEach((b2, i) => { b2.rotation.z = (i ? -1 : 1) * br * 0.35; b2.position.y = 0.75 + 0.04 * (o.wide || 0); });
    u.mLine.visible = (o.mouth || 'line') === 'line'; u.mO.visible = o.mouth === 'o'; u.b.position.x = o.shiver ? 0.02 * Math.sin(t * 70) * o.shiver : 0; u.b.rotation.z = o.tilt || 0;
    u.gl.material.opacity = 0.9 * (o.glow || 0); u.EW.emissiveIntensity = 1.6 * (o.glow || 0); };
  const coldFog = (E, n = 7) => steam(E, n, '#e6f6ff', 0.42);

  // ---------------- mugs ----------------
  const mugX = (col = '#e23b3b', s = 1, m) => { const g = new T.Group(); const M = m || mat(col);
    const body = mesh(cyl(0.3, 0.26, 0.56, 18), M); body.position.y = 0.28; g.add(body); const hd = mesh(torus(0.15, 0.045, 6, 14), M); hd.position.set(0.33, 0.3, 0); g.add(hd);
    const c = mesh(cyl(0.27, 0.27, 0.02, 18), COCOA); c.position.y = 0.53; g.add(c); g.scale.setScalar(s); g.userData.top = 0.56 * s; return g; };
  // keep a mug in someone's hand, upright
  const inHand = (E, ch, obj, side = 1, fwd = 0.42, dy = -0.15) => { const p = hand(ch, side), f = fdir(ch); obj.position.copy(p).addScaledVector(f, fwd); obj.position.y += dy; obj.rotation.y = Math.atan2(f.x, f.z) + (side > 0 ? Math.PI : 0); return obj.position; };
  const GOLD = new T.MeshStandardMaterial({ color: '#ffc629', emissive: '#7a4f00', emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.22 });
  // flames for Patrick's mug and the fireplace
  const FLA = ['#ff5a1f', '#ff9a1f', '#ffd23f'].map(c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, transparent: true, opacity: 0.92, depthWrite: false }));
  const flames = (n = 3, s = 1) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const f = mesh(new T.ConeGeometry(0.16 * s, 0.6 * s, 7), FLA[i % 3], { cast: false }); f.position.set((i - (n - 1) / 2) * 0.12 * s, 0.3 * s, ((i * 0.37) % 1 - 0.5) * 0.1 * s); g.add(f); } return g; };
  const flick = (g, t, k = 1) => g.children.forEach((f, i) => { const s = (0.75 + 0.35 * Math.sin(t * 17 + i * 2.1) + 0.15 * Math.sin(t * 31 + i)) * k; f.scale.set(Math.max(0.01, 0.9 + 0.1 * Math.sin(t * 13 + i)) * k, Math.max(0.01, s), Math.max(0.01, k)); f.visible = k > 0.01; });
  // marshmallow tower
  const marsh = (n = 120) => { const g = new T.Group(), R = rng(11), M = [mat('#ffffff'), mat('#ffe3ef'), mat('#fff7e0')], geo = rbox(0.24, 0.2, 0.24, 0.06), bits = [];
    for (let i = 0; i < n; i++) { const y = Math.pow(i / n, 0.8) * 3.2, r = 0.62 * (1 - y / 3.6) * Math.sqrt(R()), a = R() * Math.PI * 2; const m = mesh(geo, M[i % 3]); m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.set(R() * 3, R() * 3, R() * 3); g.add(m); bits.push(m); }
    g.userData.bits = bits; return g; };

  // ---------------- kitchen (off the map) ----------------
  const KIT = V(0, 0, -700);
  const kitchen = (() => { const g = new T.Group(); g.position.copy(KIT); E.town.root.add(g); g.visible = false;
    const fl = mesh(box(15, 0.2, 13), mat('#b07d4f')); fl.position.y = -0.1; g.add(fl);
    const wallM = mat('#f2d6a2'); const back = mesh(box(15, 9, 0.3), wallM); back.position.set(0, 4.5, -6.2); g.add(back);
    for (const sx of [-1, 1]) { const w = mesh(box(0.3, 9, 13), wallM); w.position.set(sx * 7.5, 4.5, 0); g.add(w); }
    const tiles = mesh(box(6.4, 1.6, 0.05), mat('#ffffff')); tiles.position.set(-3.7, 3.1, -6.02); g.add(tiles);
    const cnt = mesh(rbox(6.4, 2.2, 1.7, 0.06), mat('#3d7a5c')); cnt.position.set(-3.7, 1.1, -5.2); g.add(cnt);
    const ctop = mesh(rbox(6.6, 0.18, 1.9, 0.04), mat('#e8e2d6')); ctop.position.set(-3.7, 2.29, -5.15); g.add(ctop);
    const cab = mesh(rbox(6.4, 1.6, 1.0, 0.06), mat('#3d7a5c')); cab.position.set(-3.7, 6.4, -5.6); g.add(cab);
    const win = new T.Mesh(new T.PlaneGeometry(2.6, 2.2), new T.MeshBasicMaterial({ map: canvasTex(128, 112, (ctx) => { const gr = ctx.createLinearGradient(0, 0, 0, 112); gr.addColorStop(0, '#2a3b7a'); gr.addColorStop(1, '#8e7ac0'); ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 112); ctx.fillStyle = '#f4f8fd'; ctx.fillRect(0, 90, 128, 22); ctx.fillStyle = '#fff'; for (let i = 0; i < 18; i++) ctx.fillRect((i * 37) % 128, (i * 23) % 80, 2, 2); }) }));
    win.position.set(0.9, 5.2, -6.03); g.add(win);
    for (const [w, h, x, y] of [[2.9, 0.18, 0.9, 6.35], [2.9, 0.18, 0.9, 4.05], [0.18, 2.4, -0.45, 5.2], [0.18, 2.4, 2.25, 5.2]]) { const f = mesh(box(w, h, 0.1), mat('#ffffff')); f.position.set(x, y, -6.0); g.add(f); }
    const tab = mesh(rbox(3.4, 0.2, 2.2, 0.05), mat('#a0703f')); tab.position.set(0.4, 2.1, -0.6); g.add(tab);
    for (const x of [-1.1, 1.9]) for (const z of [-1.5, 0.3]) { const l = mesh(box(0.18, 2.0, 0.18), mat('#7a532c')); l.position.set(x, 1.0, z); g.add(l); }
    const rug = mesh(cyl(3.0, 3.0, 0.04, 28), mat('#c0392b')); rug.position.set(0.4, 0.02, 0.2); g.add(rug);
    return g; })();
  const kroom = (E) => { day(E, KIT.x, KIT.z); E.focus(KIT.x, 0, KIT.z - 2); kitchen.visible = true; E.hemi.intensity = 1.2; E.amb.intensity = 0.3; };
  // microwave: hollow box so whatever is inside shows through the door glass
  const MW = V(KIT.x - 4.2, 2.38, KIT.z - 5.1);
  const microwave = (E) => { const g = new T.Group(); g.position.copy(MW); E.add(g); const wm = mat('#f2f2f2'), dk = mat('#2b2f36'); const parts = [];
    for (const [w, h, d, x, y, z] of [[2.2, 0.1, 1.4, 0, 1.25, 0], [2.2, 0.1, 1.4, 0, 0.05, 0], [2.2, 1.3, 0.1, 0, 0.65, -0.65], [0.1, 1.3, 1.4, -1.05, 0.65, 0], [0.55, 1.3, 1.4, 0.83, 0.65, 0]]) { const p = mesh(box(w, h, d), wm); p.position.set(x, y, z); g.add(p); parts.push(p); }
    for (const [w, h, x, y] of [[1.55, 0.14, -0.27, 1.13], [1.55, 0.14, -0.27, 0.17], [0.14, 1.1, -0.98, 0.65], [0.14, 1.1, 0.44, 0.65]]) { const p = mesh(box(w, h, 0.08), wm); p.position.set(x, y, 0.68); g.add(p); parts.push(p); }
    const glass = mesh(box(1.3, 0.86, 0.02), new T.MeshStandardMaterial({ color: '#1b2430', roughness: 0.15, transparent: true, opacity: 0.35, depthWrite: false }), { cast: false }); glass.position.set(-0.27, 0.65, 0.69); g.add(glass);
    const pan = mesh(box(0.4, 1.0, 0.03), dk); pan.position.set(0.83, 0.65, 0.71); g.add(pan);
    for (let i = 0; i < 6; i++) { const bt = mesh(box(0.09, 0.07, 0.03), mat('#9fb3c8')); bt.position.set(0.76 + (i % 2) * 0.14, 0.5 - Math.floor(i / 2) * 0.13, 0.73); g.add(bt); }
    const disp = mesh(box(0.3, 0.12, 0.02), new T.MeshStandardMaterial({ color: '#0a0a0a', emissive: '#39ff88', emissiveIntensity: 1.2 })); disp.position.set(0.83, 0.95, 0.73); g.add(disp);
    const plate = mesh(cyl(0.5, 0.5, 0.04, 24), mat('#dfe6ee')); plate.position.y = 0.12; g.add(plate);
    const lt = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: '#ffcf6a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); lt.position.set(-0.27, 0.7, 0.1); lt.scale.set(2.0, 1.4, 1); g.add(lt);
    const ics = new T.Group(); for (let i = 0; i < 11; i++) { const h = 0.16 + 0.22 * ((i * 0.618) % 1); const c = mesh(new T.ConeGeometry(0.045, h, 5), ICE); c.rotation.x = Math.PI; c.position.set(-1.05 + i * 0.2, 1.3 - h / 2, 0.72); ics.add(c); } ics.visible = false; g.add(ics);
    const cap = mesh(rbox(2.3, 0.22, 1.5, 0.1), FROST); cap.position.y = 1.36; cap.visible = false; g.add(cap);
    g.userData = { parts, glass, lt, plate, ics, cap, disp, wm }; return g; };
  const mwFreeze = (mw, k) => { const u = mw.userData, on = k > 0; u.parts.forEach(p => { p.material = on ? ICE : u.wm; }); u.ics.visible = on; u.ics.scale.y = Math.max(0.01, k); u.cap.visible = on;
    u.glass.material.color.set(on ? '#e8f7ff' : '#1b2430'); u.glass.material.opacity = on ? 0.82 : 0.35; u.disp.material.emissive.set(on ? '#7fd0ff' : '#39ff88'); };
  // fireplace
  const FP = V(KIT.x + 3.6, 0, KIT.z - 5.5);
  const fireplace = (E) => { const g = new T.Group(); g.position.copy(FP); E.add(g); const brick = mat('#b5553c');
    for (const sx of [-1, 1]) { const p = mesh(box(0.8, 2.9, 1.1), brick); p.position.set(sx * 1.55, 1.45, 0); g.add(p); }
    const lin = mesh(box(3.9, 0.85, 1.1), brick); lin.position.y = 3.3; g.add(lin); const man = mesh(rbox(4.5, 0.25, 1.45, 0.05), mat('#7a4a2b')); man.position.set(0, 3.85, 0.1); g.add(man);
    const bk = mesh(box(2.3, 2.9, 0.2), mat('#2a1a14')); bk.position.set(0, 1.45, -0.45); g.add(bk); const hr = mesh(rbox(4.6, 0.3, 2.0, 0.06), mat('#8d8d8d')); hr.position.set(0, 0.15, 0.35); g.add(hr);
    for (const [x, r] of [[-0.3, 0.2], [0.35, -0.25]]) { const lg = mesh(cyl(0.17, 0.17, 1.5, 10), mat('#5a3a22')); lg.rotation.set(0, r, H); lg.position.set(x * 0.4, 0.5, -0.05); g.add(lg); }
    const fl = flames(5, 1.9); fl.position.set(0, 0.55, -0.05); g.add(fl);
    const ice = new T.Group(); for (let i = 0; i < 6; i++) { const h = 0.7 + 0.6 * ((i * 0.618) % 1); const c = mesh(new T.ConeGeometry(0.2, h, 5), ICE); c.position.set((i - 2.5) * 0.27, 0.55 + h / 2, ((i * 0.37) % 1 - 0.5) * 0.3); c.rotation.z = (i - 2.5) * 0.08; ice.add(c); } ice.visible = false; g.add(ice);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: '#ff9a3a', transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending, fog: false })); gl.position.set(0, 1.3, 0.3); gl.scale.set(4.5, 4.5, 1); g.add(gl);
    g.userData = { fl, ice, gl }; return g; };
  const fpTick = (fp, t, frozen) => { const u = fp.userData; flick(u.fl, t, frozen ? 0 : 1); u.ice.visible = frozen; u.gl.material.color.set(frozen ? '#9fe2ff' : '#ff9a3a'); u.gl.material.opacity = frozen ? 0.55 : 0.75 + 0.15 * Math.sin(t * 23); };
  // hair dryer (barrel along +z)
  const dryer = () => { const g = new T.Group(), M = mat('#ff6bd6');
    const b = mesh(cyl(0.2, 0.2, 0.72, 14), M); b.rotation.x = H; g.add(b); const nz = mesh(cyl(0.13, 0.18, 0.24, 14), mat('#3a3a44')); nz.rotation.x = H; nz.position.z = 0.46; g.add(nz);
    const hd = mesh(rbox(0.17, 0.62, 0.22, 0.06), M); hd.position.set(0, -0.36, -0.14); hd.rotation.x = 0.25; g.add(hd);
    const ics = new T.Group(); for (let i = 0; i < 5; i++) { const c = mesh(new T.ConeGeometry(0.035, 0.18, 5), ICE); c.rotation.x = Math.PI; c.position.set(0, -0.26, -0.3 + i * 0.14); ics.add(c); } ics.visible = false; g.add(ics);
    g.userData = { M, b, ics }; return g; };

  // ---------------- the rink / pool on the square ----------------
  const RK = V(1.5, 0, 55.5);
  const rrect = (w, d, r, sh = new T.Shape()) => { const x = -w / 2, y = -d / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + d - r); sh.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    sh.lineTo(x + r, y + d); sh.quadraticCurveTo(x, y + d, x, y + d - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); return sh; };
  const RW = 11, RD = 15;                     // rink spans x -4..7, z 48..63 (long axis points at the hall)
  const ICEF = new T.MeshStandardMaterial({ color: '#a9dcff', emissive: '#7cc8ff', emissiveIntensity: 0.18, roughness: 0.1, metalness: 0.1 });
  const WATER = new T.MeshStandardMaterial({ color: '#2f9be8', emissive: '#0b4f86', emissiveIntensity: 0.25, roughness: 0.06, metalness: 0.15 });
  const rink = (E) => { const g = new T.Group(); g.position.copy(RK); E.add(g);
    const flatGeo = new T.ShapeGeometry(rrect(RW, RD, 2.2), 6); flatGeo.rotateX(-H);
    const ice = mesh(flatGeo, ICEF, { cast: false }); ice.position.y = 0.3; g.add(ice);
    const water = mesh(flatGeo, WATER, { cast: false }); water.position.y = 0.32; water.visible = false; g.add(water);
    const frontGeo = flatGeo.clone(); frontGeo.translate(0, 0, RD / 2); const front = mesh(frontGeo, ICEF, { cast: false }); front.position.set(0, 0.34, -RD / 2); front.visible = false; g.add(front);
    const ring = rrect(RW + 0.7, RD + 0.7, 2.55); ring.holes.push(new T.Path(rrect(RW, RD, 2.2).getPoints(12)));
    const bg = new T.ExtrudeGeometry(ring, { depth: 0.85, bevelEnabled: false, curveSegments: 10 }); bg.rotateX(-H); const boards = mesh(bg, mat('#ffffff')); g.add(boards);
    const cg = new T.ExtrudeGeometry(ring, { depth: 0.16, bevelEnabled: false, curveSegments: 10 }); cg.rotateX(-H); const cap = mesh(cg, mat('#e23b3b')); cap.position.y = 0.85; g.add(cap);
    const edge = mesh(box(RW - 0.3, 0.06, 0.4), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#bff0ff', emissiveIntensity: 1.6 }), { cast: false }); edge.position.y = 0.38; edge.visible = false; g.add(edge);
    g.userData = { ice, water, front, edge }; return g; };
  // state: 'ice' | 'water' | 'freeze' (k sweeps from the south edge north) | 'melt' (ice shrinks back south)
  const rinkState = (rk, st, k = 1) => { const u = rk.userData; u.ice.visible = st === 'ice'; u.water.visible = st !== 'ice'; const fr = st === 'freeze' || st === 'melt', fk = st === 'melt' ? 1 - k : k;
    u.front.visible = fr && fk > 0.001; u.edge.visible = fr && fk > 0.01 && fk < 0.99; if (fr) { u.front.scale.z = Math.max(0.001, fk); u.edge.position.z = -RD / 2 + RD * fk; } };
  const ripples = (E, n = 4) => Array.from({ length: n }, () => { const m = new T.Mesh(new T.RingGeometry(0.85, 1.0, 32), new T.MeshBasicMaterial({ color: '#d9f2ff', transparent: true, opacity: 0.5, depthWrite: false, fog: false })); m.rotation.x = -H; return E.add(m); });
  const ripplesAt = (rs, t, pts, y = 0.36) => rs.forEach((m, i) => { const u = (t * 0.7 + i / rs.length) % 1, p = pts[i % pts.length]; m.position.set(p.x, y, p.z); m.scale.setScalar(0.4 + u * 2.2); m.material.opacity = 0.55 * (1 - u); });
  const swimRing = () => { const g = new T.Group(); for (let i = 0; i < 8; i++) { const s = mesh(new T.TorusGeometry(1.15, 0.42, 10, 6, Math.PI / 4 + 0.01), mat(i % 2 ? '#ffffff' : '#ff4f8b')); s.rotation.set(H, 0, i * Math.PI / 4); g.add(s); } return g; };
  const banner = (E, z = RK.z + RD / 2 + 1.4) => { const g = new T.Group(); E.add(g); for (const sx of [-1, 1]) { const p = mesh(cyl(0.14, 0.14, 8.6, 8), mat('#d9d9d9')); p.position.set(RK.x + sx * 4.3, 4.3, z); g.add(p);
      const tp = mesh(sphere(0.26, 10, 8), mat('#ffd23f')); tp.position.set(RK.x + sx * 4.3, 8.7, z); g.add(tp); }
    const bn = new T.Mesh(new T.PlaneGeometry(8.0, 4.38), new T.MeshStandardMaterial({ map: festTex, side: T.DoubleSide, roughness: 0.9, emissive: '#ffffff', emissiveMap: festTex, emissiveIntensity: 0.25 })); bn.position.set(RK.x, 6.0, z); bn.rotation.y = Math.PI; g.add(bn);
    for (let i = 0; i < 10; i++) { const f = mesh(new T.ConeGeometry(0.24, 0.55, 3), mat(['#e23b3b', '#ffd23f', '#22c55e', '#3b7be2'][i % 4])); f.rotation.x = Math.PI; const x = -3.9 + i * 0.866; f.position.set(RK.x + x, 8.55 - 0.25 * Math.sin((i / 9) * Math.PI), z); g.add(f); }
    g.userData.bn = bn; return g; };
  // skaters glide around the rink on an ellipse
  const skaters = (E, cfgs) => cfgs.map((c, i) => { const h = E.human(c, RK.x, RK.z, 0); h.ph = i * (Math.PI * 2 / cfgs.length); return h; });
  const skateAt = (E, hs, t, speed = 0.55, ax = 3.4, az = 5.4) => hs.forEach((h, i) => { const a = t * speed + h.ph, x = RK.x + Math.cos(a) * ax * (1 - 0.12 * (i % 2)), z = RK.z + Math.sin(a) * az * (1 - 0.12 * (i % 2));
    h.root.position.set(x, 0.3, z); h.root.rotation.y = Math.atan2(-Math.sin(a) * ax, Math.cos(a) * az); const s = Math.sin(t * 4 + i);
    h.apply({ legLx: 22 * s, legRx: -22 * s, armLx: -18 * s, armRx: 18 * s, armLz: 25, armRz: -25, lean: 10, roll: 4 * s, bob: 0.03 * Math.abs(s) }); });
  // a tiny personal snow cloud
  const cloudlet = (E) => { const g = new T.Group(); E.add(g); for (const [x, y, r] of [[0, 0, 0.42], [0.42, -0.06, 0.32], [-0.42, -0.06, 0.32], [0.15, 0.18, 0.3]]) { const s = mesh(sphere(r, 12, 8), mat('#f2f6fb')); s.position.set(x, y, 0); s.scale.z = 0.7; g.add(s); }
    g.userData.fl = Array.from({ length: 10 }, () => { const sp = new T.Sprite(new T.SpriteMaterial({ map: sparkTex, color: '#ffffff', transparent: true, depthWrite: false, fog: false })); sp.scale.set(0.12, 0.12, 1); return E.add(sp); }); return g; };
  const cloudAt = (cl, t, pos, k = 1) => { cl.position.copy(pos); cl.scale.setScalar(Math.max(0.001, k)); cl.visible = k > 0.01; cl.userData.fl.forEach((s, i) => { const u = (t * 0.9 + i / 10) % 1; s.visible = k > 0.5;
    s.position.set(pos.x + Math.sin(i * 2.3) * 0.38, pos.y - 0.2 - u * 1.25, pos.z + Math.cos(i * 1.7) * 0.18); s.material.rotation = t + i; }); };
  // sparkle stars
  const sparkTex = canvasTex(128, 128, (ctx) => { ctx.translate(64, 64); ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 12 : 60; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); });
  const twinkles = (E, n, c = '#ffe9a0') => Array.from({ length: n }, () => { const sp = new T.Sprite(new T.SpriteMaterial({ map: sparkTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.visible = false; return E.add(sp); });
  const twinkleAt = (ts, t, ctr, R = 1, s = 0.5, k = 1) => ts.forEach((sp, i) => { const a = i * 2.39996, r = R * (0.35 + 0.65 * ((i * 0.618) % 1)), ph = (t * 1.6 + i * 0.37) % 1;
    sp.visible = k > 0; sp.position.set(ctr.x + Math.cos(a) * r, ctr.y + Math.sin(a * 1.3) * r * 0.8, ctr.z + Math.sin(a) * r * 0.6); const sc = s * k * Math.sin(ph * Math.PI); sp.scale.set(sc, sc, 1); sp.material.rotation = t + i; });
  // frost blast: a cone of icy puffs leaving `from` along `dir`
  const blast = (E, n = 36) => Array.from({ length: n }, () => spr(E, '#dff4ff', 0.8));
  const blastAt = (bs, t, t0, from, dir, L = 14, k = 1, spread = 0.35) => { const n = bs.length, side = new T.Vector3().crossVectors(dir, V(0, 1, 0)).normalize();
    bs.forEach((s, i) => { const st = t0 + (i % 12) * 0.05, age = t - st, u = age / 1.1; if (age < 0 || u > 1 || k <= 0) { s.visible = false; return; } s.visible = true;
      const j = ((i * 0.618) % 1) - 0.5, jy = ((i * 0.37) % 1) - 0.5, d = easeOut(u) * L;
      s.position.copy(from).addScaledVector(dir, d).addScaledVector(side, j * d * spread * 2).add(V(0, jy * d * spread, 0));
      const sc = 0.5 + d * 0.32; s.scale.set(sc, sc, 1); s.material.opacity = 0.85 * k * (1 - u) * Math.min(1, u * 8); }); };
  // green patches where the snow melted
  const GRASS = mat('#5fbf4a'), PUD = new T.MeshStandardMaterial({ color: '#8fd3ff', roughness: 0.1 });
  const patch = (E, x, z, r = 0.7, y = 0.01) => { const g = new T.Group(); g.position.set(x, y, z); const p = mesh(cyl(r * 1.15, r * 1.15, 0.02, 18), PUD, { cast: false }); g.add(p); const gr = mesh(cyl(r, r, 0.04, 18), GRASS, { cast: false }); gr.position.y = 0.01; g.add(gr); g.scale.setScalar(0.001); return E.add(g); };
  // thermometer on a little stand
  const thermo = (E) => { const g = new T.Group(); E.add(g);
    const bd = mesh(rbox(1.1, 4.6, 0.16, 0.08), mat('#ffffff')); bd.position.y = 4.2; g.add(bd);
    for (let i = 0; i < 9; i++) { const tk = mesh(box(i % 2 ? 0.16 : 0.3, 0.04, 0.03), mat('#16161d')); tk.position.set(0.3, 2.65 + i * 0.4, 0.09); g.add(tk); }
    const tube = mesh(cyl(0.14, 0.14, 3.7, 12), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, roughness: 0.1 })); tube.position.set(-0.1, 4.25, 0.12); g.add(tube);
    const liq = mesh(cyl(0.085, 0.085, 1, 10), mat('#e23b3b', { emissive: '#ff2020' })); liq.position.set(-0.1, 0, 0.12); g.add(liq);
    const bulb = mesh(sphere(0.3, 14, 10), mat('#e23b3b')); bulb.position.set(-0.1, 2.25, 0.12); g.add(bulb);
    const pole = mesh(cyl(0.08, 0.08, 2.0, 8), mat('#9a9a9a')); pole.position.y = 1.0; g.add(pole);
    g.userData = { liq }; return g; };
  const thermoAt = (th, k) => { const h = 0.2 + 3.55 * k; th.userData.liq.scale.y = h; th.userData.liq.position.y = 2.4 + h / 2; };
  // a looping stream of sprites from `from` along `dir` (hot air from the dryer)
  const streamAt = (bs, t, from, dir, L = 2.5, k = 1, spread = 0.18) => { const n = bs.length; bs.forEach((s, i) => { const u = ((t * 1.8) + i / n) % 1; s.visible = k > 0.01; const j = ((i * 0.618) % 1) - 0.5, jy = ((i * 0.37) % 1) - 0.5;
      s.position.copy(from).addScaledVector(dir, u * L).add(V(j * spread * (1 + u * 3), jy * spread * (1 + u * 3) + Math.sin(t * 9 + i) * 0.04, 0)); const sc = 0.18 + u * 0.5; s.scale.set(sc, sc, 1); s.material.opacity = 0.5 * k * Math.sin(Math.PI * u); }); };

  // ---------------- the yard table, carrying Chilly ----------------
  const WOOD = mat('#8a5a32'), WOODD = mat('#6b4423');
  const table = (E, p = TB, r = 0.95, h = 1.9) => { const g = new T.Group(); g.position.copy(p); E.add(g);
    const top = mesh(cyl(r, r, 0.14, 22), WOOD); top.position.y = h - 0.07; g.add(top); const sn = mesh(cyl(r * 0.93, r * 0.98, 0.09, 22), mat('#ffffff')); sn.position.y = h + 0.045; g.add(sn);
    const post = mesh(cyl(0.12, 0.16, h - 0.1, 10), WOODD); post.position.y = (h - 0.1) / 2; g.add(post); const foot = mesh(cyl(0.55, 0.6, 0.1, 14), WOODD); foot.position.y = 0.05; g.add(foot);
    g.userData.top = h + 0.09; return g; };
  const yard = (E, o = {}) => { const tb = table(E); const ch = chilly(o.s || 1); ch.position.set(TB.x, tb.userData.top, TB.z); ch.rotation.y = o.rot ?? H; E.add(ch); const cf = coldFog(E, 8); return { tb, ch, cf, top: tb.userData.top }; };
  const fogY = (y, t, k = 1) => coldAt(y.cf, t, V(TB.x, y.top, TB.z), k, 0.5, 0.4);
  const HOLD = { armLx: -70, armRx: -70, armLz: 48, armRz: -48 }, ONE = { armRx: -62, armRz: -30 };
  // put a held object between both hands (origin at its bottom; `half` = half its height)
  const carry = (E, k, ch, fwd = 0.05, dy = 0, half = 0.45 * ch.scale.y) => { const a = hand(k, 1), b = hand(k, -1), f = fdir(k); ch.position.copy(a).add(b).multiplyScalar(0.5).addScaledVector(f, fwd); ch.position.y += dy - half; ch.rotation.y = k.root.rotation.y + (ch.userData.ry || 0); return ch.position; };

  // ---------------- staging ----------------
  const KK = V(KIT.x - 2.6, 0, KIT.z - 2.0), CT = V(KIT.x + 0.9, 2.2, KIT.z - 0.6), KD = V(KIT.x - 2.0, 0, KIT.z - 0.3);   // kitchen: kid, Chilly on the table, kid with the dryer
  const K2 = V(3.6, 0, 42.0), K3 = V(1.5, 0, 46.4), TH = V(8.6, 0, 45.4), SW = V(0.6, 0, 55.6);                          // festival: kid, kid at the boards, thermometer, swimmer
  const CROWD = [[GRANDMA, 1.2, 45.6], [BAKER, 5.6, 45.4], [MAYOR, 3.4, 46.9], [PATRICK_SH, 0.2, 47.0], [SKATE(1), 6.6, 46.9], [SKATE(3), 2.0, 44.4]];
  const swimmer = (E, rot = 0) => { const h = E.human(SWIMMER, SW.x, SW.z, rot); h.root.position.y = -2.75; h.ri = E.add(swimRing()); h.ri.position.set(SW.x, 0.42, SW.z); return h; };
  const swimTick = (h, t, expr = 'joy', frozen = false) => { const b = frozen ? 0 : 0.06 * Math.sin(t * 4); h.root.position.y = -2.75 + b; h.ri.position.y = 0.42 + b;
    h.setExpr(expr).apply(frozen ? { armLz: -150, armRz: 150 } : { armLz: -40 - 10 * Math.sin(t * 5), armRz: 40 + 10 * Math.sin(t * 5) }); };
  const iceShards = (E, p, n = 9, R = 1.35) => { const g = new T.Group(); g.position.copy(p); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3, h = 0.45 + 0.4 * ((i * 0.618) % 1);
      const c = mesh(new T.ConeGeometry(0.17, h, 5), ICE); c.position.set(Math.cos(a) * R, h / 2, Math.sin(a) * R); c.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); g.add(c); } g.visible = false; return E.add(g); };
  const pedestal = (E) => { const g = new T.Group(); g.position.set(RK.x, 0.3, RK.z); const c = mesh(cyl(0.75, 0.95, 1.3, 16), ICE); c.position.y = 0.65; g.add(c); const cap = mesh(cyl(0.82, 0.8, 0.1, 16), FROST); cap.position.y = 1.33; g.add(cap); return E.add(g); };
  const sqTex = canvasTex(16, 16, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 16, 16); }), CONF = ['#ff4f6d', '#4fd2ff', '#ffe14a', '#7dff6b', '#ff8a1f', '#d88cff'];
  const confetti = (E, n = 40) => Array.from({ length: n }, (_, i) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: sqTex, color: CONF[i % 6], transparent: true, depthWrite: false, fog: false })); sp.visible = false; return E.add(sp); });
  const confettiAt = (cs, t, t0, ctr, R = 4, s = 0.22) => cs.forEach((sp, i) => { const a = t - t0 - (i % 8) * 0.03; if (a < 0) { sp.visible = false; return; } sp.visible = true; const ang = i * 2.39996, r = R * (0.3 + 0.7 * ((i * 0.618) % 1)), up = 3 + 2 * ((i * 0.37) % 1), o = Math.min(1, a * 2.5);
    sp.position.set(ctr.x + Math.cos(ang) * r * o + 0.3 * Math.sin(t * 3 + i), ctr.y + up * a - 1.7 * a * a, ctr.z + Math.sin(ang) * r * 0.5 * o); sp.material.rotation = t * 4 + i; sp.scale.set(s, s * (0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))), 1); });
  const FOLK = [[8.0, 34.0], [8.3, 28.6], [7.9, 23.2], [8.2, 17.8], [8.0, 12.4]], MUGC = ['#e23b3b', '#3b7be2', '#ffd23f', '#22c55e', '#ff6bd6'];
  const folk = (E, cam) => FOLK.map(([x, z], i) => { const h = E.human(SKATE(i), x, z, faceTo(x, z, cam[0], cam[2]) + (i % 2 ? 0.3 : -0.25)); h.ph = i * 0.7; h.mug = E.add(mugX(MUGC[i], 1.25)); h.st = steam(E, 7); return h; });
  const folkTick = (E, fs, t, k = 1) => fs.forEach((h, i) => { h.setExpr('happy').apply(Object.assign(E.A.idle(t, h.ph), HOLD, { headX: 6 }));
    const p = carry(E, h, h.mug, 0.05, 0, 0.36); h.mug.rotation.y += Math.PI * 0.75; steamAt(h.st, t + i * 0.3, V(p.x, p.y + 0.72, p.z), k, { size: 0.55, rise: 1.5 }); });
  const fireMug = (E) => { const m = E.add(mugX('#16161d', 1.05)), fl = flames(4, 1.0); fl.position.y = 0.55; m.add(fl); m.userData.fl = fl; m.userData.gl = glow(E, 2.4, '#ff8a2a', 0.85); return m; };
  const fireTick = (m, t, k = 1) => { flick(m.userData.fl, t, k); const g = m.userData.gl; g.visible = k > 0.01; g.position.copy(m.position).add(V(0, 0.95, 0)); g.material.opacity = 0.85 * Math.min(1, k); };
  const holdKid = (E, x, z, rot, s = 0.8) => { const k = E.human(KID, x, z, rot), c = E.add(chilly(s)), cf = coldFog(E, 6); k.apply(HOLD); carry(E, k, c); return { k, c, cf }; };
  const kidTick = (E, o, t, expr = 'determined', pose = {}, cl = {}) => { o.k.setExpr(expr).apply(Object.assign({}, HOLD, pose)); carry(E, o.k, o.c); chAnim(o.c, t, cl); coldAt(o.cf, t, o.c.position, 1, 0.42, 0.3); };

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook', snow: 0.1,
      enter(E) { dusk(E, 7, 24); this.f = folk(E, [2.6, 3.6, 44.0]); },
      update(E, lt, t) { E.camMove({ pos: [2.4, 3.7, 45.0], look: [8.2, 3.4, 24], fov: 50 }, { pos: [2.8, 3.7, 43.4], look: [8.2, 3.4, 24], fov: 50 }, lt / 1.6, easeOut); folkTick(E, this.f, t); } },
    { at: 'hook@7', name: 'hook-mug', snow: 0.1,
      enter(E) { dusk(E, 7, 30); this.f = folk(E, [2.6, 3.6, 44.0]); this.big = steam(E, 12, '#ffffff', 0.7); this.tw = twinkles(E, 5, '#fff3c0'); },
      update(E, lt, t) { folkTick(E, this.f, t, 0); const h = this.f[0], p = h.mug.position, f = fdir(h), sd = V(f.z, 0, -f.x);
        steamAt(this.big, t, V(p.x, p.y + 0.72, p.z), 1, { size: 0.75, rise: 2.0, life: 1.3 });
        const c = p.clone().addScaledVector(f, 4.2).addScaledVector(sd, 0.5).add(V(0, 1.1, 0)); E.camMove({ pos: [c.x, c.y, c.z], look: [p.x, p.y + 0.95, p.z], fov: 46 }, { pos: [c.x - f.x * 0.5, c.y, c.z - f.z * 0.5], look: [p.x, p.y + 0.95, p.z], fov: 46 }, lt / 0.8);
        twinkleAt(this.tw, t, V(p.x, p.y + 0.4, p.z), 0.5, 0.2); } },
    { at: 'except1', name: 'except', snow: 0.1,
      enter(E) { dusk(E, TB.x, TB.z); this.y = yard(E, { rot: faceTo(TB.x, TB.z, -9.6, -1.9) }); this.tw = twinkles(E, 5, '#dff6ff'); },
      update(E, lt, t) { E.camMove({ pos: [-9.3, 3.0, -1.9], look: [TB.x, 2.12, TB.z], fov: 46 }, { pos: [-9.8, 2.95, -2.0], look: [TB.x, 2.15, TB.z], fov: 46 }, lt / 0.8, easeOut);
        chAnim(this.y.ch, t, { lid: -0.9 }); fogY(this.y, t); twinkleAt(this.tw, t, V(TB.x, this.y.top + 1.15, TB.z), 0.5, 0.22); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); table(E); this.o = holdKid(E, KY.x, KY.z, H + 0.1); this.ts = E.hussTimes('huss1'); this.ts.forEach(h => puff(E, this.o.k, h, { size: 0.42 })); },
      update(E, lt, t) { E.cam([KY.x + 5.9, 4.1, KY.z - 0.9], [KY.x + 0.4, 3.45, KY.z - 0.5], { fov: 50 }); const k = hussAt(this.ts, t); punchAt(E, t, this.ts);
        kidTick(E, this.o, t, k > 0.05 ? 'huss' : 'determined', { lean: 8 * k, headX: -6 * k, bob: -0.1 * k }, { lid: -0.6, look: 0.2, wide: k }); } },

    // ================= THE NEIGHBOURS =================
    { at: 'baker', name: 'baker', snow: 0.1,
      enter(E) { dusk(E, 11, 18); this.b = E.human(BAKER, 11.2, 21.5, Math.PI); this.m = E.add(mugX('#ffffff', 1.1)); this.st = steam(E, 10, '#ffffff', 0.6); this.gl = glow(E, 1.8, '#ff9a3a', 0.55);
        this.t0 = S('baker') - 0.05; this.v = 2.1; this.pt = []; for (let i = 0; i < 10; i++) { const z = 21.5 - this.v * i * 0.31, x = 11.2 + (i % 2 ? 0.34 : -0.34); this.pt.push([patch(E, x, z, 0.55), this.t0 + i * 0.31]); }
        this.tm = W('baker', 8); this.big = patch(E, 11.2, 21.5 - this.v * (this.tm - this.t0) + 0.5, 2.4); },
      update(E, lt, t) { const u = Math.max(0, t - this.t0), z = 21.5 - this.v * u; this.b.root.position.z = z;
        this.b.setExpr('joy').apply(Object.assign(E.A.walk(t, 0, 1.25), ONE)); const p = inHand(E, this.b, this.m, 1, 0.35, -0.14);
        steamAt(this.st, t, V(p.x, p.y + 0.68, p.z), 1, { size: 0.6, rise: 1.7, life: 1.2 }); this.gl.position.set(p.x, p.y + 0.45, p.z);
        this.pt.forEach(([g, t0]) => g.scale.setScalar(Math.max(0.001, backOut(clamp((t - t0) / 0.25))))); this.big.scale.setScalar(Math.max(0.001, easeOut(clamp((t - this.tm) / 0.45))));
        E.cam([5.6, 3.9, z - 8.4], [11.3, 2.3, z + 1.2], { fov: 50 }); } },
    { at: 'grandma', name: 'grandma', snow: 0.1,
      enter(E) { dusk(E, -8, 21); this.g = E.human(GRANDMA, -8.3, 21.0, H - 0.3); this.m = E.add(mugX('#ff6bd6', 1.5)); this.tw = marsh(150); this.m.add(this.tw); this.tw.position.y = 0.56; this.tw.scale.setScalar(0.75);
        this.st = steam(E, 6); this.lb = lab(E, k1000Tex, 0.62); this.t0 = W('grandma', 4) - 0.12; },
      update(E, lt, t) { E.camMove({ pos: [-0.9, 4.4, 24.4], look: [-8.4, 4.3, 21.6], fov: 50 }, { pos: [-1.5, 4.5, 24.1], look: [-8.4, 4.4, 21.6], fov: 50 }, lt / 2.6);
        const up = t > this.t0; this.g.setExpr(up ? 'joy' : 'happy').apply({ armRx: -55, armRz: 8, armLz: -6, headX: up ? -10 : -2, headY: up ? -14 : -4 }); const p = inHand(E, this.g, this.m, 1, 0.3, -0.25);
        const n = this.tw.userData.bits.length; this.tw.userData.bits.forEach((b, i) => { const k = clamp((t - this.t0 - i / n * 0.45) / 0.1); b.visible = k > 0; b.scale.setScalar(Math.max(0.001, backOut(k))); });
        steamAt(this.st, t, V(p.x, p.y + 0.9, p.z), up ? 0 : 1, { size: 0.5 }); popLab(this.lb, t, W('grandma', 5), V(p.x + 0.4, p.y + 2.5, p.z - 1.5)); } },
    { at: 'mayor', name: 'mayor', snow: 0.1,
      enter(E) { dusk(E, 1.5, 64); this.m = E.human(MAYOR, 1.5, 64.5, Math.PI + 0.25); this.P = { armRx: -150, armRz: -12, armLz: -6, headX: -12 }; this.m.apply(this.P);
        this.g = E.add(mugX('#ffc629', 1.15, GOLD)); const p = inHand(E, this.m, this.g, 1, 0.15, -0.05); this.st = steam(E, 6); this.tw = twinkles(E, 12); this.tg = W('mayor', 6);
        sparks(E, this.tg, p.clone().add(V(0, 0.5, 0)), 12, { size: 0.26, spread: 2.6 }); this.gw = glow(E, 3.5, '#ffe9a0', 0.9); this.gw.position.copy(p).add(V(0, 0.4, 0)); },
      update(E, lt, t) { E.camMove({ pos: [3.1, 3.4, 56.6], look: [1.4, 3.9, 64.5], fov: 50 }, { pos: [2.9, 3.5, 57.4], look: [1.4, 4.0, 64.5], fov: 50 }, lt / 1.7);
        const k = clamp((t - this.tg) / 0.25); this.m.setExpr(k > 0 ? 'joy' : 'smirk').apply(this.P); const p = inHand(E, this.m, this.g, 1, 0.15, -0.05);
        steamAt(this.st, t, V(p.x, p.y + 0.7, p.z), 1, { size: 0.45 }); twinkleAt(this.tw, t, p.clone().add(V(0, 0.4, 0)), 1.4, 0.5, 0.3 + 0.7 * k); const s = 3.5 + 2.5 * k * (1 + 0.1 * Math.sin(t * 9)); this.gw.scale.set(s, s, 1); this.gw.position.copy(p).add(V(0, 0.4, 0)); } },
    { at: 'patrick', name: 'patrick', snow: 0.1,
      enter(E) { dusk(E, -8, 14); this.p = E.human(PATRICK_SH, -8.4, 14.5, H - 0.3); this.P = { armRx: -66, armRz: -32, armLz: -6, headX: -4 }; this.p.apply(this.P); this.m = fireMug(E);
        const p = inHand(E, this.p, this.m, 1, 0.4, -0.12); this.lb = lab(E, patTex, 0.6); this.tf = W('patrick', 4) - 0.05; this.tb = W('patrick', 6);
        sparks(E, this.tf, p.clone().add(V(0, 0.7, 0)), 10, { color: '#ffb02e', size: 0.2, spread: 2.2, rise: 0.8 }); sparks(E, this.tb, p.clone().add(V(0, 1.1, 0)), 14, { color: '#ff5a1f', size: 0.22, spread: 3.0, rise: 1.2 }); },
      update(E, lt, t) { E.camMove({ pos: [-2.8, 4.1, 12.6], look: [-8.4, 4.0, 14.3], fov: 50 }, { pos: [-3.4, 4.1, 12.9], look: [-8.4, 4.0, 14.3], fov: 50 }, lt / 2.3);
        const on = clamp((t - this.tf) / 0.2), big = clamp((t - this.tb) / 0.2); this.p.setExpr(on > 0 ? 'smirk' : 'unimpressed').apply(Object.assign({}, this.P, { armRx: -66 + 5 * Math.sin(t * 2) }));
        inHand(E, this.p, this.m, 1, 0.4, -0.12); fireTick(this.m, t, backOut(on) * (1 + 0.6 * big)); popLab(this.lb, t, S('patrick') + 0.04, above(E, this.p, 1.5).add(V(0, 0, 1.4)), W('patrick', 1)); } },

    // ================= CHILLY =================
    { at: 'mine', name: 'mine', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); table(E); this.o = holdKid(E, KY.x, KY.z, H + 0.25); sparks(E, W('mine', 2), this.o.c.position.clone().add(V(0, 0.9, 0)), 10, { color: '#dff6ff', size: 0.16, spread: 1.6 }); },
      update(E, lt, t) { E.camMove({ pos: [KY.x + 6.2, 4.2, KY.z - 1.9], look: [KY.x + 0.4, 3.4, KY.z - 0.3], fov: 50 }, { pos: [KY.x + 5.6, 4.1, KY.z - 1.8], look: [KY.x + 0.4, 3.38, KY.z - 0.3], fov: 50 }, lt / 1.1);
        const kn = t > W('mine', 3) && t < W('mine', 3) + 0.25; kidTick(E, this.o, t, 'unimpressed', kn ? { bob: -0.04 } : {}, { lid: -0.4, look: 0.1, shiver: kn ? 1 : 0 });
        punchAt(E, t, [W('mine', 3)], 0.03); E.overlay.frost = 0.3 * clamp((t - W('mine', 2)) / 0.2); } },
    { at: 'name', name: 'name', snow: 0.1,
      enter(E) { dusk(E, TB.x, TB.z); this.y = yard(E, { rot: faceTo(TB.x, TB.z, -8.7, -1.15) }); this.lb = lab(E, chilTex, 0.44); sparks(E, W('name', 3), V(TB.x, this.y.top + 1.65, TB.z), 8, { color: '#dff6ff' }); },
      update(E, lt, t) { E.camMove({ pos: [-8.75, 3.1, -1.15], look: [TB.x, 2.3, TB.z], fov: 48 }, { pos: [-8.5, 3.12, -1.1], look: [TB.x, 2.32, TB.z], fov: 48 }, lt / 1.0);
        chAnim(this.y.ch, t, { lid: -0.7, look: 0.3 * Math.sin(t * 2) }); fogY(this.y, t); popLab(this.lb, t, W('name', 3), V(TB.x, this.y.top + 1.68, TB.z)); } },
    { at: 'cold', name: 'cold', snow: 0.1,
      enter(E) { dusk(E, TB.x, TB.z); this.y = yard(E, { rot: H + 0.3 }); this.k = E.human(KID, TB.x - 1.6, TB.z - 0.9, faceTo(TB.x - 1.6, TB.z - 0.9, TB.x, TB.z) - 0.25); },
      update(E, lt, t) { E.camMove({ pos: [-6.4, 4.0, -3.4], look: [TB.x - 0.7, 3.2, TB.z - 0.4], fov: 50 }, { pos: [-6.9, 4.0, -3.4], look: [TB.x - 0.7, 3.2, TB.z - 0.4], fov: 50 }, lt / 1.5);
        const ln = clamp((t - W('cold', 2)) / 0.4); this.k.setExpr(t > W('cold', 5) ? 'unimpressed' : 'squint').apply({ lean: 14 * ln, headX: 10 * ln, armLz: -8, armRz: 8, armLx: -25, armRx: -25 });
        chAnim(this.y.ch, t, { lid: -0.5, look: -0.5 }); fogY(this.y, t); } },
    { at: 'cold@6', name: 'cold-cloud', snow: 0.1,
      enter(E) { dusk(E, TB.x, TB.z); this.y = yard(E, { rot: faceTo(TB.x, TB.z, -8.3, -2.4) }); this.cl = cloudlet(E); this.tc = W('cold', 11) - 0.1; },
      update(E, lt, t) { E.camMove({ pos: [-8.3, 3.0, -2.4], look: [TB.x, 2.42, TB.z], fov: 50 }, { pos: [-8.0, 3.0, -2.4], look: [TB.x, 2.42, TB.z], fov: 50 }, lt / 1.3);
        chAnim(this.y.ch, t, { lid: -0.15, blink: false }); fogY(this.y, t); cloudAt(this.cl, t, V(TB.x, this.y.top + 2.2, TB.z), backOut(clamp((t - this.tc) / 0.25))); } },
    { at: 'bully', name: 'bully', snow: 0.1,
      enter(E) { dusk(E, -6, -3); table(E); this.o = holdKid(E, -11.6, -1.2, faceTo(-11.6, -1.2, -8.4, -4.8)); this.p = E.human(PATRICK_SH, -8.4, -4.8, faceTo(-8.4, -4.8, 2.6, -2.0) - 0.4); this.m = fireMug(E); },
      update(E, lt, t) { E.camMove({ pos: [2.6, 4.8, -2.0], look: [-11.4, 4.6, -3.6], fov: 50 }, { pos: [1.8, 4.7, -2.2], look: [-11.4, 4.6, -3.6], fov: 50 }, lt / 1.2);
        E.talk(this.p, 'bully', t, 'laugh'); const s = Math.sin(t * 16); this.p.apply({ armRx: -25, armRz: -118 + 6 * s, armLx: -62, armLz: 30, lean: -8 + s * 3, headX: -8 + s * 4, headY: -10, bob: Math.abs(s) * 0.08 });
        inHand(E, this.p, this.m, -1, 0.4, -0.12); fireTick(this.m, t, 1); kidTick(E, this.o, t, 'sad', { headX: 8 }, { lid: -0.2, look: 0.4 }); } },

    // ================= TRAINING (kitchen) =================
    { at: 'train', name: 'train', snow: 0,
      enter(E) { kroom(E); this.mw = microwave(E); this.fp = fireplace(E); this.o = holdKid(E, KK.x, KK.z, 0.2); },
      update(E, lt, t) { E.camMove({ pos: [KK.x + 1.2, 4.2, KK.z + 6.6], look: [KK.x + 0.2, 3.6, KK.z], fov: 50 }, { pos: [KK.x + 1.0, 4.1, KK.z + 5.8], look: [KK.x + 0.2, 3.6, KK.z], fov: 50 }, lt / 1.3);
        kidTick(E, this.o, t, 'determined', { headX: -4 + 6 * Math.sin(t * 9) * clamp((t - W('train', 2)) / 0.1) * (t < W('train', 2) + 0.4 ? 1 : 0) }, { lid: -0.5, look: -0.2 }); fpTick(this.fp, t, false); } },
    { at: 'train@4', name: 'microwave', snow: 0,
      enter(E) { kroom(E); this.mw = microwave(E); const u = this.mw.userData; u.plate.position.x = -0.27; this.c = chilly(0.56); this.c.position.y = 0.02; u.plate.add(this.c);
        this.tf = W('train', 12) - 0.04; poof(E, V(MW.x - 0.27, MW.y + 0.75, MW.z + 0.95), this.tf, 10, 0.55, '#e6f6ff'); sparks(E, this.tf, V(MW.x - 0.27, MW.y + 0.7, MW.z + 0.8), 12, { color: '#dff6ff', size: 0.14, spread: 2.2 }); },
      update(E, lt, t) { const k = clamp((t - this.tf) / 0.18), u = this.mw.userData; mwFreeze(this.mw, k); u.plate.rotation.y = t < this.tf ? (t - this.tf) * 1.7 : 0;
        u.lt.material.opacity = k > 0 ? 0.5 : 0.85 + 0.1 * Math.sin(t * 30); u.lt.material.color.set(k > 0 ? '#9fe2ff' : '#ffcf6a');
        chAnim(this.c, t, { lid: k > 0 ? -1.0 : -0.25, look: 0, wide: k > 0 && t < this.tf + 0.5 ? 0.3 : 0 }); E.overlay.flash = k > 0 && t < this.tf + 0.12 ? 0.35 : 0; E.overlay.flashColor = '#cfeeff'; E.overlay.frost = 0.45 * k;
        E.camMove({ pos: [MW.x - 0.25, 3.25, MW.z + 3.8], look: [MW.x - 0.2, 2.68, MW.z], fov: 46 }, { pos: [MW.x - 0.25, 3.2, MW.z + 3.2], look: [MW.x - 0.2, 2.7, MW.z], fov: 46 }, lt / 2.5); } },
    { at: 'train@13', name: 'fireplace', snow: 0,
      enter(E) { kroom(E); this.fp = fireplace(E); this.c = E.add(chilly(1)); this.c.position.set(FP.x + 1.3, 0.3, FP.z + 1.0); this.c.rotation.y = -0.2; this.cf = coldFog(E, 7); this.tf = W('train', 22) - 0.04;
        poof(E, V(FP.x, 1.3, FP.z + 0.7), this.tf, 12, 0.85, '#e6f6ff'); sparks(E, this.tf, V(FP.x, 1.4, FP.z + 0.5), 14, { color: '#dff6ff', size: 0.18, spread: 2.8 }); },
      update(E, lt, t) { const fr = t > this.tf; fpTick(this.fp, t, fr); chAnim(this.c, t, { lid: -0.4, look: fr ? 0 : -0.5 }); coldAt(this.cf, t, this.c.position, 1, 0.5, 0.4);
        E.overlay.flash = fr && t < this.tf + 0.12 ? 0.35 : 0; E.overlay.flashColor = '#cfeeff'; E.overlay.frost = fr ? 0.45 : 0;
        E.camMove({ pos: [FP.x + 0.6, 1.5, FP.z + 5.9], look: [FP.x + 0.6, 0.62, FP.z + 0.4], fov: 50 }, { pos: [FP.x + 0.6, 1.45, FP.z + 5.2], look: [FP.x + 0.6, 0.6, FP.z + 0.4], fov: 50 }, lt / 2.5); } },
    { at: 'almost', name: 'almost-build', snow: 0,
      enter(E) { kroom(E); this.c = E.add(chilly(1)); this.c.position.copy(CT); this.c.rotation.y = faceTo(CT.x, CT.z, KD.x, KD.z) + 0.5; this.k = E.human(KID, KD.x, KD.z, faceTo(KD.x, KD.z, CT.x, CT.z));
        this.d = E.add(dryer()); this.hs = blast(E, 10).map(s => { s.material.color.set('#ffb070'); return s; }); },
      update(E, lt, t) { E.camMove({ pos: [KD.x + 1.2, 4.3, KD.z + 6.6], look: [(KD.x + CT.x) / 2, 3.2, CT.z], fov: 50 }, { pos: [KD.x + 1.4, 4.2, KD.z + 6.0], look: [(KD.x + CT.x) / 2, 3.15, CT.z], fov: 50 }, lt / 2.0, easeInOut);
        const pre = clamp(lt / 1.6); this.k.setExpr(pre > 0.3 ? 'strain' : 'determined').apply({ armRx: -84, armRz: -28, armLz: -8, lean: 6 * pre, bob: 0.02 * Math.sin(t * 40) * pre });
        const h = hand(this.k, 1), tg = CT.clone().add(V(0, 0.5, 0)); this.d.position.copy(h).add(V(0, 0.32, 0)); this.d.lookAt(tg); const dir = tg.clone().sub(this.d.position).normalize();
        streamAt(this.hs, t, this.d.position.clone().addScaledVector(dir, 0.6), dir, this.d.position.distanceTo(tg) - 0.6, 1); chAnim(this.c, t, { lid: -0.5, look: -0.6 }); E.overlay.heat = 0.25 * pre; } },
    { at: 'almost', offset: 2.0, name: 'almost-hits', snow: 0,
      enter(E) { kroom(E); this.c = E.add(chilly(1)); this.c.position.copy(CT); this.c.rotation.y = 0.15; this.cf = coldFog(E, 6); this.d = E.add(dryer()); this.d.position.set(CT.x - 1.45, 3.05, CT.z + 0.1); this.d.lookAt(CT.clone().add(V(0, 0.55, 0)));
        this.hs = blast(E, 10).map(s => { s.material.color.set('#ffb070'); return s; }); this.ts = E.hussTimes('almost'); this.wisp = steam(E, 6, '#ffffff', 0.8); this.tz = this.ts[2] + 0.4;
        this.ts.forEach((h, i) => sparks(E, h + 0.25, CT.clone().add(V(0, 1.35, 0)), 5, { color: '#dff6ff', size: 0.1, spread: 0.8 })); poof(E, this.d.position.clone(), this.tz, 7, 0.4, '#e6f6ff'); },
      update(E, lt, t) { E.cam([CT.x - 0.5, 3.2, CT.z + 4.0], [CT.x - 0.5, 2.45, CT.z], { fov: 46 }); let on = 0; for (const h of this.ts) { const d = t - h; if (d >= 0 && d < 0.32) on = Math.max(on, Math.sin(d / 0.32 * Math.PI)); }
        const fz = t > this.tz; this.d.userData.ics.visible = fz; this.d.userData.M.color.set(fz ? '#c9ecff' : '#ff6bd6'); const dir = CT.clone().add(V(0, 0.55, 0)).sub(this.d.position).normalize();
        streamAt(this.hs, t, this.d.position.clone().addScaledVector(dir, 0.55), dir, 0.9, fz ? 0 : 1); steamAt(this.wisp, t, CT.clone().add(V(0, 1.2, 0)), on, { size: 0.35, rise: 0.8, life: 0.6 });
        chAnim(this.c, t, { wide: on, lid: on ? -1.4 : (fz ? -0.9 : -0.3), look: -0.4, mouth: on ? 'o' : 'line' }); coldAt(this.cf, t, this.c.position, 1, 0.5, 0.4); punchAt(E, t, this.ts, 0.04);
        E.overlay.frost = fz ? 0.35 : 0; E.overlay.heat = fz ? 0 : 0.2; } },

    // ================= THE FESTIVAL =================
    { at: 'fest', name: 'fest', snow: 0,
      enter(E) { day(E, RK.x, RK.z); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.sk = skaters(E, [0, 1, 2, 3, 4, 5].map(SKATE)); this.tb = W('fest', 4) - 0.05; this.cf = confetti(E, 40);
        this.st = E.add(cocoaStand()); this.st.position.set(10.0, 0, 52.0); this.st.rotation.y = -H; },
      update(E, lt, t) { E.camMove({ pos: [1.5, 7.5, 38.6], look: [1.5, 3.6, 56.0], fov: 50 }, { pos: [1.5, 7.2, 40.0], look: [1.5, 3.7, 56.0], fov: 50 }, lt / 1.4);
        skateAt(E, this.sk, t); this.sk.forEach((h, i) => h.setExpr('joy')); const k = clamp((t - this.tb) / 0.3); this.bn.scale.setScalar(Math.max(0.001, backOut(k))); this.bn.position.set(RK.x * (1 - this.bn.scale.x), 0, (RK.z + RD / 2 + 1.4) * (1 - this.bn.scale.x));
        confettiAt(this.cf, t, this.tb, V(RK.x, 8.5, RK.z + RD / 2 + 1.4)); } },
    { at: 'fest@5', name: 'heat', snow: 0,
      enter(E) { hot(E, TH.x, TH.z); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.sk = skaters(E, [0, 1, 2, 3].map(SKATE)); this.th = thermo(E); this.th.position.copy(TH); this.th.rotation.y = Math.PI + 0.55;
        const c = V(5.4, 3.0, 40.4), d = V(8.4, 5.4, 46.0).sub(c).normalize(); this.sun = glow(E, 46, '#fff2b0', 1); this.sun.position.copy(c).addScaledVector(d, 70).add(V(0, 14, 0)); this.sun2 = glow(E, 16, '#ffffff', 1); this.sun2.position.copy(this.sun.position);
        this.t0 = S('fest') + 1.36; this.tp = W('melt', 0) - 0.3; this.f2 = E.human(TOWNFOLK(3), TH.x - 2.4, TH.z + 1.6, faceTo(TH.x - 2.4, TH.z + 1.6, 5.4, 40.4)); this.sw = [0, 1].map(() => E.add(P.sweatDrop())); },
      update(E, lt, t) { E.camMove({ pos: [5.4, 3.0, 40.4], look: [8.4, 5.4, 46.0], fov: 50 }, { pos: [5.8, 2.8, 41.0], look: [8.5, 5.6, 46.0], fov: 50 }, lt / 1.6);
        const k = clamp((t - this.t0) / (this.tp - this.t0)); thermoAt(this.th, 0.3 + 0.7 * easeIn(k)); E.overlay.heat = 0.35 + 0.5 * k; skateAt(E, this.sk, t, 0.3); this.sk.forEach(h => h.setExpr('strain'));
        this.f2.setExpr('strain').apply(Object.assign(E.A.idle(t), { armRx: -150 + 30 * Math.sin(t * 22), armRz: 10, headX: -6 })); const hp = E.headPos(this.f2);
        this.sw.forEach((s, i) => { const u = ((t * 1.4) + i * 0.5) % 1; s.position.copy(hp).add(V(0.35 * (i ? 1 : -1), 0.35 - u * 0.9, 0.45)); s.scale.setScalar(1.6); }); const s = 46 * (1 + 0.05 * Math.sin(t * 6)); this.sun.scale.set(s, s, 1); } },
    { at: 'melt', name: 'melt', snow: 0,
      enter(E) { hot(E, RK.x, RK.z); this.r = rink(E); this.bn = banner(E); this.tm = W('melt', 3) - 0.25; this.ts = W('melt', 6) - 0.08; this.sw = E.human(SWIMMER, 0.6, 55.6, faceTo(0.6, 55.6, -5.2, 42.0)); this.ri = swimRing(); E.add(this.ri);
        this.rp = ripples(E, 4); sparks(E, this.ts, V(0.6, 0.6, 55.6), 16, { color: '#bfe9ff', size: 0.22, spread: 3.2, rise: 1.0 }); this.st = steam(E, 10, '#ffffff', 0.45); },
      update(E, lt, t) { E.camMove({ pos: [-5.2, 8.0, 42.0], look: [2.0, 0.6, 55.0], fov: 50 }, { pos: [-5.6, 7.6, 42.6], look: [2.0, 0.7, 55.0], fov: 50 }, lt / 1.9);
        const k = clamp((t - this.tm) / 0.55); rinkState(this.r, 'melt', k); E.overlay.heat = 0.6 * (1 - k * 0.4); steamAt(this.st, t, V(RK.x, 0.4, RK.z + RD / 2 - RD * k), k > 0 && k < 1 ? 1 : 0, { size: 1.6, rise: 1.4 });
        const up = backOut(clamp((t - this.ts) / 0.3)), y = lerp(-4.8, -2.75, up) + 0.06 * Math.sin(t * 4); this.sw.root.position.y = y; this.sw.root.visible = t > this.ts; this.ri.visible = t > this.ts; this.ri.position.set(0.6, 0.42 + 0.06 * Math.sin(t * 4), 55.6);
        this.sw.setExpr('joy').apply({ armLz: -130, armRz: 130, armLx: -10, armRx: -10, headX: -8 }); ripplesAt(this.rp, t, [V(0.6, 0, 55.6)], t > this.ts ? 0.36 : -5); } },
    { at: 'mayorq', name: 'mayorq', snow: 0,
      enter(E) { hot(E, -5, 50); this.r = rink(E); rinkState(this.r, 'water'); this.bn = banner(E); this.m = E.human(MAYOR, -5.7, 50.6, faceTo(-5.7, 50.6, -2.6, 45.8)); this.sw = E.human(SWIMMER, 0.6, 55.6, 0.4); this.sw.root.position.y = -2.75; this.ri = swimRing(); E.add(this.ri); this.ri.position.set(0.6, 0.42, 55.6); },
      update(E, lt, t) { E.camMove({ pos: [-2.6, 4.4, 45.8], look: [-5.5, 4.1, 50.6], fov: 50 }, { pos: [-2.9, 4.4, 46.3], look: [-5.5, 4.15, 50.6], fov: 50 }, lt / 1.4);
        const l = E.lines.mayorq, on = t >= l.start && t <= l.end; this.m.setExpr(on && Math.floor(t * 11) % 2 ? 'shocked' : 'scared').apply(E.A.panic(t)); E.overlay.heat = 0.45;
        this.sw.setExpr('joy').apply({ armLz: -130, armRz: 130, headX: -8 }); this.sw.root.position.y = -2.75 + 0.06 * Math.sin(t * 4); } },
    { at: 'looked', name: 'looked', snow: 0,
      enter(E) { hot(E, 3, 46); this.r = rink(E); rinkState(this.r, 'water'); this.bn = banner(E); this.o = holdKid(E, K2.x, K2.z, Math.PI + 0.12); this.tl = W('looked', 1) - 0.1;
        this.cr = CROWD.map(([c, x, z], i) => { const h = E.human(c, x, z, (i % 2 ? 0.2 : -0.2)); h.r0 = h.root.rotation.y; h.r1 = faceTo(x, z, K2.x, K2.z); h.ph = i * 0.05; return h; }); },
      update(E, lt, t) { E.camMove({ pos: [3.2, 6.6, 35.4], look: [3.3, 3.6, 45.6], fov: 50 }, { pos: [3.2, 6.6, 36.2], look: [3.3, 3.6, 45.6], fov: 50 }, lt / 1.1);
        this.cr.forEach((h, i) => { const k = easeOut(clamp((t - this.tl - h.ph) / 0.16)); h.root.rotation.y = lerp(h.r0, h.r1, k); h.setExpr(k > 0.5 ? 'shocked' : 'strain').apply(k > 0.5 ? { headX: 4 } : E.A.idle(t, i)); });
        kidTick(E, this.o, t, t > this.tl + 0.3 ? 'scared' : 'unimpressed', { headY: t > this.tl + 0.2 ? 12 * Math.sin(t * 7) : 0 }, { lid: -0.4 }); E.overlay.heat = 0.4; } },
    { at: 'looked@4', name: 'solid', snow: 0,
      enter(E) { hot(E, 3, 44); this.r = rink(E); rinkState(this.r, 'water'); this.o = holdKid(E, K2.x, K2.z, Math.PI + 0.12); this.tw = twinkles(E, 5, '#dff6ff'); },
      update(E, lt, t) { kidTick(E, this.o, t, 'scared', {}, { lid: -0.9, look: 0.5 * Math.sin(t * 5), wide: 0.2 }); const c = this.o.c.position, f = fdir(this.o.k);
        E.camMove({ pos: [c.x + f.x * 2.9 + 0.3, c.y + 0.7, c.z + f.z * 2.9], look: [c.x, c.y + 0.25, c.z], fov: 46 }, { pos: [c.x + f.x * 2.5 + 0.3, c.y + 0.68, c.z + f.z * 2.5], look: [c.x, c.y + 0.25, c.z], fov: 46 }, lt / 1.3);
        twinkleAt(this.tw, t, c.clone().add(V(0, 0.9, 0)), 0.45, 0.2); E.overlay.heat = 0.3; } },

    // ================= THE BIG HUSS =================
    { at: 'breath', name: 'breath', snow: 0,
      enter(E) { hot(E, K3.x, K3.z); this.r = rink(E); rinkState(this.r, 'water'); this.o = holdKid(E, K3.x, K3.z, 0); this.t0 = W('breath', 4) - 0.3; },
      update(E, lt, t) { E.camMove({ pos: [1.0, 4.2, 52.6], look: [K3.x, 3.5, K3.z], fov: 50 }, { pos: [1.1, 4.25, 52.0], look: [K3.x, 3.55, K3.z], fov: 50 }, lt / 1.7);
        const k = easeInOut(clamp((t - this.t0) / 0.7)); kidTick(E, this.o, t, k > 0.1 ? 'strain' : 'determined', { headX: -8 * k }, { lid: -0.3, look: 0, wide: 0.4 * k }); inflate(this.o.k, k); carry(E, this.o.k, this.o.c); E.overlay.heat = 0.3; } },
    { at: 'bighuss', name: 'big-huss', snow: 0,
      enter(E) { hot(E, K3.x, K3.z); this.r = rink(E); rinkState(this.r, 'water'); this.o = holdKid(E, K3.x, K3.z, 0); this.th = S('bighuss') + 0.02; this.rs = rings(E, 3, '#dff6ff');
        puff(E, this.o.k, this.th, { size: 0.9, life: 0.9, spread: 2.4, up: -0.6, n: 3 }); },
      update(E, lt, t) { E.cam([K3.x + 5.4, 4.3, K3.z + 2.4], [K3.x, 3.7, K3.z + 0.5], { fov: 50 }); const k = hussAt([this.th], t), d = t - this.th;
        kidTick(E, this.o, t, d < 0.5 ? 'huss' : 'determined', { lean: 10 * k, headX: 14 * k }, { lid: d > 0.12 ? -1.5 : -0.3, wide: d > 0.12 ? 1 : 0, glow: clamp((d - 0.15) / 0.6) }); inflate(this.o.k, clamp(1 - d / 0.25)); carry(E, this.o.k, this.o.c);
        punchAt(E, t, [this.th], 0.07); ringsAt(this.rs, t, this.th, E.mouthPos(this.o.k), { every: 0.12, life: 0.5, s0: 0.5, grow: 5 }); E.overlay.whip = d > 0 && d < 0.15 ? 0.5 : 0; } },
    { at: 'bighuss', offset: 1.3, name: 'ready', snow: 0,
      enter(E) { hot(E, K3.x, K3.z); this.r = rink(E); rinkState(this.r, 'water'); this.o = holdKid(E, K3.x, K3.z, 0); this.tw = twinkles(E, 14, '#bff0ff'); this.t0 = S('bighuss') + 1.3; },
      update(E, lt, t) { const k = clamp((t - this.t0) / 1.0); kidTick(E, this.o, t, 'determined', {}, { lid: -1.5, wide: 0.6, brow: 1, glow: 0.6 + 0.4 * k, shiver: 0.3 + 0.7 * k }); const c = this.o.c.position;
        E.camMove({ pos: [c.x + 0.3, c.y + 0.75, c.z + 2.9], look: [c.x, c.y + 0.3, c.z], fov: 46 }, { pos: [c.x + 0.2, c.y + 0.7, c.z + 2.3], look: [c.x, c.y + 0.3, c.z], fov: 46 }, lt / 1.2, easeIn);
        twinkleAt(this.tw, t * (1 + 2 * k), c.clone().add(V(0, 0.6, 0)), 1.2 * (1 - 0.5 * k), 0.35); E.overlay.frost = 0.2 + 0.3 * k; } },
    { at: 'blast', name: 'blast', snow: 0,
      enter(E) { hot(E, K3.x, K3.z + 6); this.r = rink(E); rinkState(this.r, 'water'); this.bn = banner(E); this.o = holdKid(E, K3.x, K3.z, 0); this.th = W('blast', 1) - 0.05;
        puff(E, this.o.k, this.th, { size: 0.8, life: 0.8, spread: 2.2, up: -0.6, n: 3 }); this.sw = swimmer(E, Math.PI + 0.2); },
      update(E, lt, t) { E.camMove({ pos: [K3.x - 2.6, 7.6, K3.z - 5.6], look: [K3.x + 0.2, 2.2, K3.z + 6.5], fov: 50 }, { pos: [K3.x - 2.3, 7.3, K3.z - 5.0], look: [K3.x + 0.2, 2.2, K3.z + 6.5], fov: 50 }, lt / 1.3);
        const k = hussAt([this.th], t); kidTick(E, this.o, t, 'huss', { lean: 8 * k, headX: 12 * k }, { lid: -1.5, wide: 0.6, brow: 1, glow: 1, shiver: 1 }); punchAt(E, t, [this.th], 0.05);
        swimTick(this.sw, t, 'shocked'); E.overlay.frost = 0.3; } },
    { at: 'blast@7', name: 'wave', snow: 0,
      enter(E) { hot(E, 2, 54); this.r = rink(E); rinkState(this.r, 'water'); this.bn = banner(E); this.o = holdKid(E, K3.x, K3.z, 0); this.bs = blast(E, 48); this.t0 = W('blast', 7) - 0.05; this.sw = swimmer(E, -H); },
      update(E, lt, t) { E.camMove({ pos: [-9.5, 7.6, 49.0], look: [2.0, 1.6, 54.5], fov: 50 }, { pos: [-10.3, 8.0, 49.5], look: [2.0, 1.6, 54.8], fov: 50 }, lt / 1.8);
        kidTick(E, this.o, t, 'huss', { lean: 6, headX: 10 }, { lid: -1.5, wide: 0.6, brow: 1, glow: 1, shiver: 1 }); const c = this.o.c.position.clone().add(V(0, 1.0, 0.3));
        blastAt(this.bs, t, this.t0, c, V(0, -0.05, 1).normalize(), 16, 1, 0.3); swimTick(this.sw, t, t > this.t0 + 0.6 ? 'scared' : 'shocked'); E.overlay.frost = 0.2 + 0.3 * clamp((t - this.t0) / 0.5); } },
    { at: 'froze', name: 'froze', snow: 0,
      enter(E) { day(E, RK.x, RK.z); this.r = rink(E); this.bn = banner(E); this.o = holdKid(E, K3.x, K3.z, 0); this.tf = W('froze', 3) - 0.1; this.sw = swimmer(E, Math.PI + 0.3);
        this.ic = iceShards(E, V(SW.x, 0.3, SW.z)); this.ts = this.tf + 0.55 * ((SW.z - (RK.z - RD / 2)) / RD); sparks(E, this.ts, V(SW.x, 1.2, SW.z), 12, { color: '#dff6ff', size: 0.2, spread: 2.2 }); },
      update(E, lt, t) { E.camMove({ pos: [1.5, 12.5, 39.5], look: [1.5, 0.5, 55.0], fov: 50 }, { pos: [1.5, 13.2, 38.8], look: [1.5, 0.5, 55.0], fov: 50 }, lt / 1.6);
        const k = clamp((t - this.tf) / 0.55); rinkState(this.r, k >= 1 ? 'ice' : 'freeze', k); const fz = t > this.ts; swimTick(this.sw, t, fz ? 'shocked' : 'scared', fz); this.ic.visible = fz;
        kidTick(E, this.o, t, 'joy', {}, { lid: -0.5, glow: 0.6 * (1 - k) }); E.overlay.flash = k >= 1 && t < this.tf + 0.7 ? 0.3 : 0; E.overlay.flashColor = '#e6f6ff'; E.overlay.frost = 0.25 * (1 - clamp((t - this.tf - 0.6) / 0.6)); } },
    { at: 'froze@7', name: 'skate', snow: 0,
      enter(E) { day(E, RK.x, RK.z); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.sk = skaters(E, [0, 1, 2, 3, 4, 5].map(SKATE)); this.cf = confetti(E, 50); this.t0 = W('froze', 7) - 0.1;
        this.m = E.human(MAYOR, -5.7, 58.0, faceTo(-5.7, 58, 1.5, 48)); this.sw = swimmer(E, Math.PI + 0.3); this.ic = iceShards(E, V(SW.x, 0.3, SW.z)); this.ic.visible = true; },
      update(E, lt, t) { E.camMove({ pos: [8.6, 3.4, 46.4], look: [1.4, 2.6, 57.0], fov: 50 }, { pos: [8.2, 3.5, 47.0], look: [1.4, 2.7, 57.0], fov: 50 }, lt / 1.3);
        skateAt(E, this.sk, t, 0.7); this.sk.forEach(h => h.setExpr('joy')); this.m.setExpr('joy').apply(E.A.cheer(t)); swimTick(this.sw, t, 'shocked', true); confettiAt(this.cf, t, this.t0, V(1.5, 7.5, 58)); } },

    // ================= NOW =================
    { at: 'now', name: 'now', snow: 0,
      enter(E) { day(E, 1, 47); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.sk = skaters(E, [1, 3, 5].map(SKATE)); this.st = E.add(cocoaStand()); this.st.position.set(10.0, 0, 52.0); this.st.rotation.y = -H;
        this.cast = [[GRANDMA, 46.2, '#ff6bd6'], [MAYOR, 49.4, 'gold'], [BAKER, 52.6, '#ffffff'], [PATRICK_SH, 55.8, 'fire']].map(([c, z, col], i) => { const x = -5.7 + (i % 2) * 0.3, h = E.human(c, x, z, faceTo(x, z, -0.6, 41.4) + 0.2); h.ph = i;
          h.mug = col === 'fire' ? fireMug(E) : E.add(mugX(col === 'gold' ? '#ffc629' : col, 1.0, col === 'gold' ? GOLD : undefined)); if (i === 0) { const tw = marsh(90); tw.scale.setScalar(0.5); tw.position.y = 0.56; h.mug.add(tw); } h.st = steam(E, 7); return h; }); },
      update(E, lt, t) { E.camMove({ pos: [-0.6, 4.6, 41.4], look: [-5.6, 3.6, 50.5], fov: 50 }, { pos: [-0.2, 4.7, 42.4], look: [-5.6, 3.6, 51.0], fov: 50 }, lt / 1.95, easeInOut);
        skateAt(E, this.sk, t, 0.6); this.sk.forEach(h => h.setExpr('joy'));
        this.cast.forEach((h, i) => { h.setExpr(i === 3 ? 'smirk' : 'joy').apply(Object.assign(E.A.idle(t, h.ph), HOLD)); const p = carry(E, h, h.mug, 0.05, 0, 0.28); h.mug.rotation.y += Math.PI * 0.75;
          if (i === 3) fireTick(h.mug, t, 1); else steamAt(h.st, t + i * 0.4, V(p.x, p.y + (i === 0 ? 1.3 : 0.62), p.z), 1, { size: 0.5, rise: 1.5 }); }); } },
    { at: 'except3', name: 'except3', snow: 0,
      enter(E) { day(E, 3, 46); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.k = E.human(KID, 3.4, 45.6, Math.PI + 0.3); this.sk = skaters(E, [0, 2, 4].map(SKATE)); },
      update(E, lt, t) { E.camMove({ pos: [1.7, 4.9, 41.0], look: [3.4, 4.0, 45.6], fov: 46 }, { pos: [1.9, 4.85, 41.6], look: [3.4, 4.0, 45.6], fov: 46 }, lt / 0.9, easeOut);
        this.k.setExpr('smirk').apply({ armLz: -8, armRz: 8, headZ: 6, headY: -8 }); skateAt(E, this.sk, t, 0.6); } },
    { at: 'final', name: 'reveal', snow: 0,
      enter(E) { day(E, RK.x, RK.z); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.pd = pedestal(E); this.c = E.add(chilly(1)); this.c.position.set(RK.x, 1.62, RK.z); this.c.rotation.y = Math.PI + 0.12;
        this.cf = coldFog(E, 10); this.sk = skaters(E, [0, 1, 2, 3, 4].map(SKATE)); this.lb = lab(E, bossTex, 0.5); this.tl = W('final', 1); sparks(E, this.tl, V(RK.x, 3.6, RK.z), 10, { color: '#dff6ff' }); },
      update(E, lt, t) { E.camMove({ pos: [RK.x + 0.5, 3.35, RK.z - 2.9], look: [RK.x, 2.45, RK.z], fov: 50 }, { pos: [RK.x + 0.4, 3.3, RK.z - 2.5], look: [RK.x, 2.45, RK.z], fov: 50 }, lt / 1.2);
        chAnim(this.c, t, { lid: -0.7, brow: 0.6, look: 0.4 * Math.sin(t * 1.5) }); coldAt(this.cf, t, V(RK.x, 0.25, RK.z), 1, 0.9, 0.8); skateAt(E, this.sk, t, 0.65, 3.0, 3.4); this.sk.forEach(h => h.setExpr('joy'));
        popLab(this.lb, t, this.tl, V(RK.x, 3.55, RK.z)); } },
    { at: 'huss3', name: 'final-huss', snow: 0,
      enter(E) { day(E, RK.x, RK.z); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.pd = pedestal(E); this.c = E.add(chilly(1)); this.c.position.set(RK.x, 1.62, RK.z); this.c.rotation.y = Math.PI - 0.5;
        this.k = E.human(KID, RK.x - 1.9, RK.z - 1.2, faceTo(RK.x - 1.9, RK.z - 1.2, RK.x - 3.6, RK.z - 6.8)); this.k.root.position.y = 0.3; this.ts = E.hussTimes('huss3').slice(0, 3); this.ts.forEach(h => puff(E, this.k, h, { size: 0.42 })); this.sk = skaters(E, [0, 2, 4].map(SKATE)); },
      update(E, lt, t) { E.cam([RK.x - 4.2, 4.6, RK.z - 7.6], [RK.x - 1.3, 3.5, RK.z - 0.9], { fov: 50 }); const k = hussAt(this.ts, t); punchAt(E, t, this.ts);
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(hussPose(k)); chAnim(this.c, t, { lid: -0.7, brow: 0.6, look: -0.5 }); skateAt(E, this.sk, t, 0.65, 3.0, 3.4); } },
    { at: 'huss3@3', name: 'finale', snow: 0,
      enter(E) { day(E, RK.x, RK.z); this.r = rink(E); rinkState(this.r, 'ice'); this.bn = banner(E); this.pd = pedestal(E); this.c = E.add(chilly(1)); this.c.position.set(RK.x, 1.62, RK.z); this.c.rotation.y = Math.PI;
        this.k = E.human(KID, RK.x - 1.9, RK.z - 1.2, Math.PI + 0.3); this.ts = E.hussTimes('huss3').slice(3); this.ts.forEach(h => puff(E, this.k, h, { size: 0.4 })); this.rs = rings(E, 3, '#dff6ff'); this.cf = confetti(E, 50);
        this.sk = skaters(E, [0, 1, 2, 3, 4, 5].map(SKATE)); },
      update(E, lt, t) { E.camMove({ pos: [RK.x - 3.6, 4.6, RK.z - 8.0], look: [RK.x - 1.2, 3.6, RK.z - 0.6], fov: 50 }, { pos: [RK.x - 2.0, 11.5, RK.z - 17.5], look: [RK.x, 2.4, RK.z], fov: 50 }, lt / 1.5, easeInOut);
        const k = hussAt(this.ts, t), j = Math.abs(Math.sin(lt * 7)); punchAt(E, t, this.ts); this.k.root.position.y = 0.3 + j * 1.0;
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(Object.assign(hussPose(k), { armLx: -160, armRx: -160, armLz: -20, armRz: 20 })); chAnim(this.c, t, { lid: -0.6, brow: 0.6, glow: 0.4 });
        ringsAt(this.rs, t, W('huss3', 3), V(RK.x, 2.4, RK.z), { every: 0.3, life: 0.9, s0: 2, grow: 12 }); skateAt(E, this.sk, t, 0.7); this.sk.forEach(h => h.setExpr('joy')); confettiAt(this.cf, t, W('huss3', 3), V(RK.x, 8, RK.z)); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E, s) => { E.envName = null; E.amb.color.copy(ambC); E.hemi.color.copy(hemiC); };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2, ss || this); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.05 }, { at: 'hook@7', sfx: 'sizzle', offset: -0.05 }, { at: 'hook@7', sfx: 'sparkle', offset: 0.1 },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'freeze', offset: 0.1 }, { at: 'huss1', music: 'intro' },
  { at: 'baker', music: 'party' }, { at: 'baker@3', sfx: 'sizzle' }, { at: 'baker@8', sfx: 'sparkle' }, { at: 'baker@8', sfx: 'birds', offset: 0.1 },
  { at: 'grandma@4', sfx: 'plops' }, { at: 'grandma@4', sfx: 'whoosh', offset: -0.05 }, { at: 'grandma@5', sfx: 'bell' },
  { at: 'mayor@3', sfx: 'jingle' }, { at: 'mayor@6', sfx: 'sparkle' }, { at: 'mayor@6', sfx: 'bell', offset: 0.05 },
  { at: 'patrick', sfx: 'whoosh', offset: 0.05 }, { at: 'patrick@4', sfx: 'boom_soft' }, { at: 'patrick@4', sfx: 'crackle', offset: 0.1 }, { at: 'patrick@6', sfx: 'sizzle' },
  { at: 'mine', music: 'musicbox' }, { at: 'mine@2', sfx: 'freeze' }, { at: 'name@3', sfx: 'sparkle' },
  { at: 'cold', music: 'duck' }, { at: 'cold@1', sfx: 'crickets' }, { at: 'cold@11', sfx: 'wind' }, { at: 'cold@11', sfx: 'plops', offset: 0.05 },
  { at: 'bully', music: 'intro' }, { at: 'bully', sfx: 'chatter_s' }, { at: 'bully', sfx: 'crackle', offset: 0.1 },
  { at: 'train', music: 'musicbox' }, { at: 'train@4', sfx: 'door' }, { at: 'train@8', sfx: 'zap', offset: 0.1 }, { at: 'train@12', sfx: 'freeze' }, { at: 'train@12', sfx: 'bell', offset: 0.55 },
  { at: 'train@13', sfx: 'crackle' }, { at: 'train@22', sfx: 'freeze' }, { at: 'train@22', sfx: 'powerdown', offset: 0.2 },
  { at: 'almost', music: 'tension' }, { at: 'almost', sfx: 'wind', offset: 0.2 }, { at: 'almost@0', sfx: 'sizzle' }, { at: 'almost@1', sfx: 'sizzle' }, { at: 'almost@2', sfx: 'sizzle' }, { at: 'almost@2', sfx: 'freeze', offset: 0.4 },
  { at: 'fest', music: 'summer' }, { at: 'fest@4', sfx: 'cheer' }, { at: 'fest@4', sfx: 'sparkle', offset: 0.05 }, { at: 'fest@5', sfx: 'sizzle' },
  { at: 'melt', sfx: 'drip' }, { at: 'melt@3', sfx: 'drip', offset: 0.1 }, { at: 'melt@6', sfx: 'splat' },
  { at: 'mayorq', sfx: 'panic' }, { at: 'mayorq', sfx: 'chatter_s', offset: 0.2 },
  { at: 'looked', music: 'duck' }, { at: 'looked@1', sfx: 'whoosh' }, { at: 'looked@4', music: 'musicbox' }, { at: 'looked@4', sfx: 'crickets' },
  { at: 'breath', music: 'riser' }, { at: 'breath@4', sfx: 'inhale', offset: 0.1 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'freeze', offset: 0.2 }, { at: 'bighuss', sfx: 'charge', offset: 1.35 },
  { at: 'blast', music: 'triumph' }, { at: 'blast@1', sfx: 'whoosh' }, { at: 'blast@7', sfx: 'wind' }, { at: 'blast@8', sfx: 'whoosh' },
  { at: 'froze@3', sfx: 'freeze' }, { at: 'froze@3', sfx: 'impact', offset: 0.5 }, { at: 'froze@7', sfx: 'cheer' }, { at: 'froze@7', sfx: 'sparkle', offset: 0.1 },
  { at: 'now', music: 'party' }, { at: 'now@3', sfx: 'sizzle' },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'whoosh', offset: 0.05 }, { at: 'final', sfx: 'freeze', offset: 0.05 }, { at: 'final@1', sfx: 'sparkle' },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@3', sfx: 'whoosh', offset: 0.05 }, { at: 'huss3@5', sfx: 'cheer', offset: 0.3 },
];
