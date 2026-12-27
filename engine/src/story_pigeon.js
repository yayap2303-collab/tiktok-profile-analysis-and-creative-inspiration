// "In this town, every Christmas tree has a shining star on top. Except mine."
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ffffff' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'short', hairColor: '#3b2a1e', shoes: '#3b2a1e', hat: 'chef' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: '#e74c3c',
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5] });
const SANTA = { name: 'santa', skin: '#f5d0b5', shirt: '#d62828', style: 'puffer', pants: '#d62828', shoes: '#1d1d1d', hat: 'beanie', beanie: '#d62828', pompom: '#ffffff', hairColor: '#f4f4f4', face: { mustache: true }, mittens: '#1d1d1d' };
const GRANDMA_SH = Object.assign({}, GRANDMA, { face: { shades: true } });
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

// mirror tiles for the disco star
const DISCO = (() => { const c = cnv(256, 256), x = c.getContext('2d'), R = rng(5); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 140 + Math.floor(R() * 115); x.fillStyle = `rgb(${v},${v},${Math.min(255, v + 14)})`; x.fillRect(i * 32, j * 32, 31, 31); }
  x.fillStyle = 'rgba(255,255,255,0.95)'; for (let k = 0; k < 10; k++) x.fillRect(Math.floor(R() * 8) * 32 + 5, Math.floor(R() * 8) * 32 + 5, 14, 14); return c; })();
// map pin with a little house (homing pigeon)
const PIN = (() => { const c = cnv(256, 320), x = c.getContext('2d'); x.beginPath(); x.moveTo(128, 312); x.bezierCurveTo(40, 200, 18, 160, 18, 118); x.arc(128, 118, 110, Math.PI, 0); x.bezierCurveTo(238, 160, 216, 200, 128, 312); x.closePath();
  x.fillStyle = '#ff3b3b'; x.fill(); x.lineWidth = 12; x.strokeStyle = '#16161d'; x.stroke();
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(128, 46); x.lineTo(196, 108); x.lineTo(180, 108); x.lineTo(180, 172); x.lineTo(76, 172); x.lineTo(76, 108); x.lineTo(60, 108); x.closePath(); x.fill();
  x.fillStyle = '#ff3b3b'; x.fillRect(114, 132, 28, 40); return c; })();

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s, S = (id) => L(id).start;
  const SQ = V(1.5, 0, 56);                   // town square in front of the hall (hall front at z=75)
  const BR = V(0, 0, -600);                   // a room (off the map)
  const KT = V(-14.2, 0, -2.6), KY = V(-11.3, 0, -0.4);   // the kid's tree and the kid, in his front yard (house front x=-16.5, fence x=-10.2)
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const bedroom = P.bedroom(); bedroom.position.copy(BR); E.town.root.add(bedroom);
  { const wm2 = mat('#5b7fd6'); const ext = mesh(box(12.3, 10, 0.3), wm2); ext.position.set(0, 13, -5.5); ext.castShadow = false; bedroom.add(ext);
    for (const s of [-1, 1]) { const w = mesh(box(0.3, 10, 11), wm2); w.position.set(s * 6, 13, 0); w.castShadow = false; bedroom.add(w); } }
  const poster = bedroom.children.find(o => o.geometry && o.geometry.parameters && o.geometry.parameters.width === 2.4 && o.geometry.parameters.height === 1.3);

  // ---------------- lighting ----------------
  const wm = E.town.windowMats, lamps = E.town.lampBulbs;
  const town = (E, k = 0, sky = 1) => {
    wm.forEach(m => { m.emissiveIntensity = k; }); lamps.forEach(b => { b.material.emissiveIntensity = 0.05 + 2.45 * k; });
    E.town.xmas.forEach(im => { im.material.emissiveIntensity = 0.08 + 2.12 * k; });
    E.town.partySignMat.emissiveIntensity = 0.03 + 1.57 * k; E.town.partyWinMat.emissiveIntensity = 1.4 * k;
    E.hemi.intensity = lerp(0.4, 0.85, sky); E.sun.intensity = lerp(0.45, 0.95, sky); E.amb.intensity = lerp(0.07, 0.18, sky);
  };
  const day = (E, x = 0, z = 6) => { E.setEnv('winter-day'); town(E, 0, 1); E.hemi.intensity = 1.35; E.sun.intensity = 2.9; E.amb.intensity = 0.22; E.focus(x, 0, z); };
  const dusk = (E, x = 0, z = 6) => { E.setEnv('winter-dusk'); town(E, 0.75, 1); E.hemi.intensity = 1.25; E.sun.intensity = 1.9; E.amb.intensity = 0.24; E.focus(x, 0, z); };
  const night = (E, x = 0, z = 6, k = 1) => { E.setEnv('winter-night'); town(E, k, 0.9); E.focus(x, 0, z); };
  const FOGC = '#5d6987', fogBg = new T.Color(FOGC);
  const fogK = (E, k) => { E.fog.color.set(FOGC); E.fog.near = lerp(70, 1.0, k); E.fog.far = lerp(360, 24, k); };
  const foggy = (E, x, z, k = 1) => { night(E, x, z); E.town.moon.visible = false; E.town.stars.visible = false; E.scene.background = fogBg; fogK(E, k); E.hemi.intensity = 1.0; E.amb.intensity = 0.3; };
  const room = (E) => { day(E, BR.x, BR.z); E.focus(BR.x, 0, BR.z - 2); };
  const ambC = E.amb.color.clone(), hemiC = E.hemi.color.clone();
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
  const gerTex = labelPop('GERALD', '#6d788e', '#ffffff'), patTex = labelPop('PATRICK', '#7d3cff', '#ffffff'), k24Tex = labelPop('24K', '#ffcc33'),
    decTex = labelPop('DEC 24', '#d62828', '#ffffff'), minTex = labelPop('1 MINUTE LATER', '#16161d', '#ffffff'), homTex = labelPop('HOMING PIGEON', '#22c55e', '#ffffff'),
    wattTex = labelPop('0 WATTS', '#ffffff', '#16161d');
  const pinTex = (() => { const t = new T.CanvasTexture(PIN); t.colorSpace = T.SRGBColorSpace; return t; })();

  // ---------------- trees + stars ----------------
  const glowSp = (s = 4, c = '#fff3c0', o = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return sp; };
  const starGeo = (() => { const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = H + i * Math.PI / 5, r = i % 2 ? 0.45 : 1; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 2, curveSegments: 1 }); g.center(); return g; })();
  const starMat = (c, e = 1.3) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.45 });
  const discoT = (() => { const t = new T.CanvasTexture(DISCO); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.6, 1.6); return t; })();
  const TREEM = mat('#1f8f4a', { flat: true }), TRUNKM = mat('#5a3a22'), BULBC = ['#ff3b3b', '#ffd23f', '#3fd2ff', '#ff6bd6', '#ffffff'];
  const CONES = [0, 1, 2, 3].map(k => ({ r: 2.0 - k * 0.42, h: 2.0 - k * 0.2, c: 1.5 + k * 1.15 }));
  const treeR = (y) => { let r = 0; for (const c of CONES) { const b = c.c - c.h / 2, tp = c.c + c.h / 2; if (y >= b && y <= tp) r = Math.max(r, c.r * (tp - y) / c.h); } return r; };
  const xtree = (kind = 'gold', s = 1) => { const g = new T.Group();
    const tr = mesh(cyl(0.3, 0.36, 0.9, 8), TRUNKM); tr.position.y = 0.45; g.add(tr);
    for (const c of CONES) { const m = mesh(cone(c.r, c.h, 10), TREEM); m.position.y = c.c; g.add(m); }
    const bulbs = []; for (let k = 0; k < 24; k++) { const col = BULBC[k % 5], m = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2 });
      const y = 0.75 + (k / 24) * 4.5, r = treeR(y) + 0.07, a = k * 2.399; if (r < 0.2) continue; const b = mesh(sphere(0.12, 8, 6), m, { cast: false }); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b); bulbs.push(b); }
    const u = { kind, bulbs, tip: 5.65, ph: Math.random() * 6 };
    if (kind !== 'none') {
      const sm = kind === 'disco' ? new T.MeshStandardMaterial({ map: discoT, emissive: '#ffffff', emissiveMap: discoT, emissiveIntensity: 0.9, metalness: 0.2, roughness: 0.25 })
        : kind === 'gold24' ? new T.MeshStandardMaterial({ color: '#ffc629', emissive: '#a06a00', emissiveIntensity: 0.9, metalness: 0.75, roughness: 0.22 })
        : kind === 'bright' ? starMat('#fffbe6', 3.0) : kind === 'fire' ? starMat('#c06bff', 1.6) : starMat('#ffd23b', 1.4);
      u.star = mesh(starGeo, sm); u.star.position.y = 6.15; u.star.scale.setScalar(kind === 'gold24' ? 0.8 : 0.55); g.add(u.star);
      u.gl = glowSp(kind === 'bright' ? 9 : 2.6, kind === 'fire' ? '#e7b6ff' : kind === 'disco' ? '#ffffff' : '#ffe9a0', kind === 'bright' ? 1 : 0.8); u.gl.position.y = 6.15; g.add(u.gl);
      u.gs = kind === 'bright' ? 9 : 2.6; }
    g.userData = u; g.scale.setScalar(s); return g; };
  // per-frame: twinkle, stars face the camera (the disco star spins), `k` = extra shine
  const treeTick = (E, tr, t, k = 0, on = 1, fg = 0) => { const u = tr.userData; u.bulbs.forEach((b, i) => { b.material.emissiveIntensity = on * (0.9 + 0.6 * Math.sin(t * 5 + i * 1.3 + u.ph)); });
    if (!u.star) return; if (u.kind === 'disco') { u.star.rotation.set(0, t * 2.6, 0); } else { u.star.lookAt(E.camera.position); u.star.rotateZ(0.08 * Math.sin(t * 2 + u.ph)); }
    const s = u.gs * (1 + 0.08 * Math.sin(t * 6 + u.ph) + 0.6 * k); u.gl.scale.set(s, s, 1); u.gl.material.opacity = (u.kind === 'bright' ? 1 : 0.8) * (1 - 0.85 * fg); };
  const TREES = [[V(10.8, 0, 33.0), 'gold'], [V(10.8, 0, 18.0), 'disco'], [V(10.8, 0, 7.4), 'bright'], [V(10.8, 0, -12.0), 'gold'], [V(10.8, 0, -27.0), 'gold'], [V(-10.8, 0, 26.0), 'gold'], [V(-10.8, 0, 14.6), 'fire'], [V(-10.8, 0, -18.0), 'gold'], [V(-10.8, 0, -33.0), 'gold']];
  const street = (E, o = {}) => TREES.map(([p, kind]) => { const tr = xtree(o.kind || kind); tr.position.copy(p); E.add(tr); if (o.pigeons) { const pg = pigeon(1.15); pg.position.y = 5.5; pg.rotation.y = p.x > 0 ? -H : H; tr.add(pg); tr.userData.pg = pg; } return tr; });
  const popcorn = (tr) => { const g = new T.Group(), m = mat('#fff4d6'), geo = new T.IcosahedronGeometry(0.11, 0), bits = [];
    for (let k = 0; k < 64; k++) { const y = 0.9 + k / 64 * 4.5, a = k * 0.55, r = treeR(y) + 0.09; if (r < 0.18) continue; const b = new T.Mesh(geo, m); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); b.rotation.set(k, k * 2, 0); g.add(b); bits.push(b); }
    tr.add(g); tr.userData.pop = bits; return g; };

  // ---------------- Gerald ----------------
  const PG1 = mat('#9aa5b9'), PG2 = mat('#6e7990'), PGD = mat('#3b4150'), PGW = mat('#8590a6'), PGB = mat('#4a5163'), POR = mat('#ff9a3a'), PWH = mat('#ffffff'), PBK = mat('#111111');
  const PNK = new T.MeshStandardMaterial({ color: '#4aa38a', roughness: 0.3, metalness: 0.35, emissive: '#3a2d7a', emissiveIntensity: 0.3 });
  const lidGeo = new T.SphereGeometry(0.155, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const WINGG = (() => { const sh = new T.Shape(); sh.moveTo(0.3, 0.04); sh.quadraticCurveTo(0.44, -0.28, 0.1, -0.56); sh.lineTo(-0.62, -0.5); sh.lineTo(-0.98, -0.4); sh.quadraticCurveTo(-0.62, 0.08, 0.3, 0.04);
    const g = new T.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 8 }); g.rotateY(-H); g.translate(0.04, 0, 0); g.computeVertexNormals(); return g; })();
  const pigeon = (s = 1) => { const g = new T.Group(), b = new T.Group(); g.add(b);
    const torso = mesh(rbox(0.95, 0.85, 1.25, 0.32), PG1); torso.position.set(0, 0.72, 0); b.add(torso);
    const bib = mesh(rbox(0.8, 0.5, 0.3, 0.14), PNK); bib.position.set(0, 0.98, 0.5); b.add(bib);
    const neck = new T.Group(); neck.position.set(0, 1.05, 0.38); b.add(neck);
    const head = mesh(rbox(0.66, 0.62, 0.66, 0.24), PG2); head.position.set(0, 0.36, 0.08); neck.add(head);
    const beak = mesh(rbox(0.15, 0.12, 0.34, 0.05), POR); beak.position.set(0, 0.27, 0.52); neck.add(beak);
    const cere = mesh(rbox(0.17, 0.09, 0.12, 0.04), mat('#eeeeee')); cere.position.set(0, 0.36, 0.42); neck.add(cere);
    const eyes = [], lids = [];
    for (const sd of [-1, 1]) { const e = new T.Group(); e.position.set(sd * 0.19, 0.5, 0.36); neck.add(e);
      const w = mesh(sphere(0.14, 12, 10), PWH); w.scale.z = 0.6; e.add(w);
      const ir = mesh(sphere(0.085, 10, 8), POR); ir.position.z = 0.065; ir.scale.z = 0.45; e.add(ir);
      const pu = mesh(sphere(0.046, 8, 6), PBK); pu.position.z = 0.1; pu.scale.z = 0.45; e.add(pu);
      const lid = mesh(lidGeo, PG2); lid.rotation.x = -1.5; e.add(lid); eyes.push(e); lids.push(lid); }
    const wings = []; for (const sd of [-1, 1]) { const p = new T.Group(); p.position.set(sd * 0.44, 1.02, 0.02); b.add(p);
      const w = mesh(WINGG, PGW); w.position.set(sd * 0.07, 0, 0); p.add(w);
      for (const [z, y] of [[-0.3, -0.27], [-0.52, -0.25]]) { const bar = mesh(box(0.03, 0.4, 0.07), PGB); bar.position.set(sd * 0.145, y, z); bar.rotation.x = -0.15; p.add(bar); } wings.push(p); }
    const tail = mesh(rbox(0.6, 0.12, 0.62, 0.05), PG2); tail.position.set(0, 0.66, -0.84); tail.rotation.x = 0.15; b.add(tail);
    const tip = mesh(box(0.62, 0.13, 0.14), PGD); tip.position.set(0, 0.7, -1.12); tip.rotation.x = 0.15; b.add(tip);
    for (const sd of [-1, 1]) { const l = mesh(rbox(0.1, 0.32, 0.1, 0.03), POR); l.position.set(sd * 0.22, 0.16, 0.08); b.add(l); const f = mesh(rbox(0.24, 0.06, 0.32, 0.03), POR); f.position.set(sd * 0.22, 0.03, 0.2); b.add(f); }
    g.userData = { b, neck, eyes, lids, wings, tail, torso, bib }; g.scale.setScalar(s); return g; };
  // o: bob, peck (0..1 amount), flap (rate), spread, lid (rad; -1.5 open, 0 half, 1.57 shut), look, tilt, wide, puff
  const pgAnim = (pg, t, o = {}) => { const u = pg.userData;
    u.neck.position.z = 0.38 + (o.bob ? 0.13 * Math.sin(t * 10) : 0);
    const pk = o.peck ? 1.0 * Math.pow(Math.max(0, Math.sin(t * 8)), 3) * o.peck : 0;
    u.neck.rotation.set(pk + (o.nod || 0), o.look || 0, o.tilt || 0);
    const a = o.flap ? 0.3 + 1.25 * (0.5 + 0.5 * Math.sin(t * o.flap)) : (o.spread || 0); u.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * a; });
    const blink = Math.sin(t * 1.7 + (pg.id || 0)) > 0.97; const lid = o.lid ?? (blink ? 1.57 : -1.5); u.lids.forEach(l => { l.rotation.x = lid; });
    const ws = o.wide ? 1 + 0.4 * o.wide : 1; u.eyes.forEach(e => e.scale.setScalar(ws));
    const pf = 1 + 0.25 * (o.puff || 0); u.torso.scale.set(pf, 1 + 0.1 * (o.puff || 0), 1); u.bib.scale.set(pf, pf, pf); };
  const yard = (E, o = {}) => { const tr = xtree('none'); tr.position.copy(KT); E.add(tr); popcorn(tr); const pg = pigeon(1.15); pg.position.y = 5.5; pg.rotation.y = H + (o.rot ?? 0.25); if (o.pg !== false) tr.add(pg); return { tr, pg }; };

  // ---------------- props ----------------
  const stack = (E, x, z) => { const g = new T.Group(); let y = 0;
    for (const [w, h, c, r] of [[1.7, 1.0, '#d62828', '#ffd23f'], [1.4, 0.9, '#2f8f4e', '#ffffff'], [1.1, 0.8, '#3b7be2', '#ffd23f']]) { const bx = mesh(rbox(w, h, w, 0.06), mat(c)); bx.position.y = y + h / 2; g.add(bx);
      const r1 = mesh(box(w + 0.03, h + 0.02, 0.2), mat(r)); r1.position.y = y + h / 2; g.add(r1); const r2 = mesh(box(0.2, h + 0.02, w + 0.03), mat(r)); r2.position.y = y + h / 2; g.add(r2); y += h; }
    g.position.set(x, 0, z); E.add(g); g.userData.top = y; return g; };
  const flashlight = () => { const g = new T.Group(); const b = mesh(cyl(0.1, 0.1, 0.55, 10), mat('#2b2f36')); b.rotation.x = H; g.add(b);
    const hd = mesh(cyl(0.17, 0.11, 0.2, 12), mat('#ffd23f')); hd.rotation.x = H; hd.position.z = 0.35; g.add(hd);
    const lens = mesh(cyl(0.15, 0.15, 0.02, 12), new T.MeshStandardMaterial({ color: '#fffbe0', emissive: '#fffbe0', emissiveIntensity: 2.5 })); lens.rotation.x = H; lens.position.z = 0.46; g.add(lens); return g; };
  const beamGeo = new T.ConeGeometry(1.0, 3.4, 24, 1, true); beamGeo.translate(0, -1.7, 0); beamGeo.rotateX(-H);
  const beam = (E) => E.add(new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color: '#fff3b8', transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })));
  const wrapLights = (pg) => { const bs = []; for (let i = 0; i < 16; i++) { const a = i * 1.2, y = 0.35 + i * 0.07, col = BULBC[i % 5];
      const m = new T.MeshStandardMaterial({ color: shadeC(col, 0.55), emissive: col, emissiveIntensity: 0 }); const b = mesh(sphere(0.09, 8, 6), m, { cast: false }); b.position.set(Math.cos(a) * 0.56, y, Math.sin(a) * 0.72); pg.userData.b.add(b); bs.push(b); }
    const wire = mesh(torus(0.62, 0.025, 6, 40), mat('#1d1d1d')); wire.rotation.x = H - 0.25; wire.scale.set(0.95, 1.2, 1); wire.position.y = 0.85; pg.userData.b.add(wire); return bs; };
  const lightsOn = (bs, k, t = 0) => bs.forEach((b, i) => { b.material.emissiveIntensity = k * (1.8 + 0.6 * Math.sin(t * 9 + i)); });
  const sparkTex = canvasTex(128, 128, (ctx) => { ctx.translate(64, 64); ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 12 : 60; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); });
  const twinkles = (E, n, c = '#ffe9a0') => Array.from({ length: n }, () => { const sp = new T.Sprite(new T.SpriteMaterial({ map: sparkTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.visible = false; return E.add(sp); });
  const twinkleAt = (ts, t, ctr, R = 1, s = 0.5, k = 1) => ts.forEach((sp, i) => { const a = i * 2.39996, r = R * (0.35 + 0.65 * ((i * 0.618) % 1)), ph = (t * 1.6 + i * 0.37) % 1;
    sp.visible = k > 0; sp.position.set(ctr.x + Math.cos(a) * r, ctr.y + Math.sin(a * 1.3) * r * 0.8, ctr.z + Math.sin(a) * r * 0.6); const sc = s * k * Math.sin(ph * Math.PI); sp.scale.set(sc, sc, 1); sp.material.rotation = t + i; });

  // ---------------- Santa ----------------
  const beard = (h) => { const b = mesh(rbox(1.18, 0.72, 0.42, 0.2), mat('#ffffff')); b.position.set(0, 0.3, 0.52); h.head.add(b); const m = mesh(rbox(0.9, 0.22, 0.2, 0.08), mat('#ffffff')); m.position.set(0, 0.6, 0.66); h.head.add(m); };
  const sleighRig = (E, s = 1) => { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(P.sleigh()); const rds = [];
    for (const [x, z] of [[4.4, -0.7], [4.4, 0.7], [6.9, -0.7], [6.9, 0.7]]) { const r = P.reindeer(); r.position.set(x, 0.1, z); r.scale.setScalar(0.78); g.add(r); rds.push(r); }
    for (const z of [-0.7, 0.7]) g.add(P.cable([1.9, 1.1, z * 0.7], [6.4, 1.3, z], { sag: 0.12, color: '#c9a227', r: 0.05 }));
    const santa = new E.Human(Object.assign({ scale: 0.72 }, SANTA)); santa.place(-0.15, 0.5, 0, H); santa.apply(E.A.sit()).setExpr('joy'); beard(santa); g.add(santa.root);
    for (let i = 0; i < 4; i++) { const p = P.present(['#e23b3b', '#3b7be2', '#2fae62', '#ffd23f'][i], '#ffffff', 0.55); p.position.set(-0.7 + (i % 2) * 0.5, 1.7 + Math.floor(i / 2) * 0.35, (i % 2 ? 0.45 : -0.4)); g.add(p); }
    const lamp = glowSp(3.5, '#ffd27a', 0.9); lamp.position.set(8.2, 1.6, 0); g.add(lamp);
    g.scale.setScalar(s); E.add(g); g.userData.rds = rds; g.userData.santa = santa; return g; };
  const rigRun = (g, t, rate = 1.8) => g.userData.rds.forEach((r, i) => P.gallop(r, t * rate, i * 0.13));

  // ---------------- fog wisps ----------------
  const fogTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.6, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const wisps = (E, c, n = 14, R = 12, y0 = 1.5, s0 = 9, col = '#aab4c8', op = 0.35) => Array.from({ length: n }, (_, i) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: fogTex, color: col, transparent: true, opacity: op, depthWrite: false }));
    const a = i * 2.39996, r = R * (0.25 + 0.75 * ((i * 0.618) % 1)); sp.position.set(c.x + Math.cos(a) * r, y0 + (i % 4) * 1.6, c.z + Math.sin(a) * r); const s = s0 * (0.7 + (i % 3) * 0.25); sp.scale.set(s * 1.7, s, 1); sp.userData.p0 = sp.position.clone(); sp.userData.op = op; return E.add(sp); });
  const wispsAt = (ws, t, k = 1, drift = 0.5) => ws.forEach((sp, i) => { sp.position.x = sp.userData.p0.x + Math.sin(t * 0.35 + i) * 1.5 + drift * t * (i % 2 ? 1 : -1); sp.material.opacity = sp.userData.op * k; sp.visible = k > 0.01; });
  const santaTop = (E, tr) => { const s = new E.Human(Object.assign({ scale: 0.72 }, SANTA)); s.place(0, 4.95, 0.1, H); s.apply(E.A.sit()).setExpr('joy'); beard(s); tr.add(s.root);
    const pg = pigeon(1.25); pg.position.set(0, 1.55, 0); s.head.add(pg); return { s, pg }; };
  const pcBits = (tr) => { const pc = new T.Group(); for (let i = 0; i < 6; i++) { const b = mesh(new T.IcosahedronGeometry(0.11, 0), mat('#fff4d6')); b.position.set(0.32 + 0.05 * Math.sin(i * 2), 5.62 + 0.04 * (i % 2), -0.3 + i * 0.11); pc.add(b); } tr.add(pc); return pc; };

  // ---------------- staging ----------------
  const STK = V(-11.7, 0, -1.8), KTR = V(-11.3, 0, 0.9);              // training: present stack + kid
  const CROWD = [[GRANDMA, -8.4, -3.6], [BAKER, -7.6, -1.4], [MAYOR, -8.6, 0.9], [PATRICK, -7.4, 2.8], [TOWNFOLK(0), -6.6, -4.4], [TOWNFOLK(1), -6.4, 0.2], [TOWNFOLK(2), -6.2, 2.6]];
  const crowd = (E) => CROWD.map(([c, x, z], i) => { const h = E.human(c, x, z, faceTo(x, z, KT.x, KT.z)); h.ph = i * 0.6; return h; });
  const pgW = (tr) => { tr.updateMatrixWorld(true); return tr.userData.pgPos || V(tr.position.x, 6.1, tr.position.z); };
  const GER = V(KT.x, 6.15, KT.z);                                      // Gerald's head-ish, on the tree
  const plug = () => { const g = new T.Group(); const b = mesh(rbox(0.36, 0.3, 0.5, 0.06), mat('#1d1d22')); g.add(b); for (const s of [-1, 1]) { const p = mesh(box(0.05, 0.12, 0.26), mat('#d8d8d8', { metalness: 0.7 })); p.position.set(s * 0.08, 0, 0.36); g.add(p); } return g; };
  const coo = (E) => bubble(E, 'coo', 0.42, '#6e7990');
  const crumbs = (E, t0, pos, n = 5) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + t0 * 7; E.breath(t0 + i * 0.02, pos, V(Math.cos(a) * 0.7, 0.6, Math.sin(a) * 0.7), { size: 0.09, life: 0.45, spread: 1.0, rise: -1.2, color: '#fff4d6', opacity: 1, glow: 0, n: 1 }); } };
  const pecks = (E, t0, t1, pos) => { for (let t = t0; t < t1; t += Math.PI * 2 / 8) crumbs(E, t + 0.12, pos, 3); };
  const bgNight = new T.Color('#16224a');

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook', snow: 0.1,
      enter(E) { dusk(E, 6, 26); this.tr = street(E); this.t0 = W('hook', 3); this.tw = twinkles(E, 6, '#fff3b0'); },
      update(E, lt, t) { E.camMove({ pos: [7.4, 3.3, 45.5], look: [11.6, 5.4, 20], fov: 50 }, { pos: [7.6, 3.35, 44.0], look: [11.6, 5.45, 20], fov: 50 }, lt / 1.7, easeOut);
        this.tr.forEach(tr => { treeTick(E, tr, t, 0.2); const u = tr.userData, a = clamp((t - this.t0 - (33 - tr.position.z) * 0.012) / 0.16); u.star.visible = a > 0; u.star.scale.setScalar(0.55 * backOut(a)); u.gl.material.opacity *= a; });
        twinkleAt(this.tw, t, V(10.8, 6.15, 33.0), 1.2, 0.5, t > this.t0 ? 1 : 0); } },
    { at: 'hook@8', name: 'hook-star', snow: 0.1,
      enter(E) { dusk(E, 8, 30); this.tr = street(E); this.tw = twinkles(E, 8, '#fff3b0'); this.c = V(10.8, 6.15, 33.0); },
      update(E, lt, t) { E.camMove({ pos: [6.2, 5.3, 34.6], look: [10.8, 6.0, 33.0], fov: 46 }, { pos: [7.0, 5.7, 34.2], look: [10.8, 6.1, 33.0], fov: 46 }, lt / 1.3);
        this.tr.forEach(tr => treeTick(E, tr, t, 0.5 + 0.3 * Math.sin(t * 7))); twinkleAt(this.tw, t, this.c, 1.3, 0.55); } },
    { at: 'except1', name: 'except', snow: 0.1,
      enter(E) { dusk(E, KT.x, KT.z); this.y = yard(E); },
      update(E, lt, t) { E.camMove({ pos: [KT.x + 6.4, 5.6, KT.z + 0.9], look: [KT.x, 6.05, KT.z], fov: 46 }, { pos: [KT.x + 5.0, 5.9, KT.z + 0.7], look: [KT.x, 6.1, KT.z], fov: 46 }, lt / 0.85, easeOut);
        pgAnim(this.y.pg, t, { tilt: 0.3 * clamp((t - S('except1') - 0.3) / 0.2), lid: t > W('except1', 1) + 0.15 && t < W('except1', 1) + 0.3 ? 1.57 : -1.5 }); treeTick(E, this.y.tr, t); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); this.y = yard(E); this.k = E.human(KID, KY.x, KY.z, H + 0.1); this.ts = E.hussTimes('huss1'); this.ts.forEach(h => puff(E, this.k, h, { size: 0.42 })); },
      update(E, lt, t) { E.cam([KY.x + 7.6, 4.3, KY.z - 1.1], [KY.x, 4.0, KY.z - 1.1], { fov: 50 }); const k = hussAt(this.ts, t); punchAt(E, t, this.ts);
        this.k.setExpr(k > 0.05 ? 'huss' : 'determined').apply(hussPose(k)); pgAnim(this.y.pg, t, { look: -0.3 }); treeTick(E, this.y.tr, t); } },

    // ================= THE NEIGHBOURS =================
    { at: 'baker', name: 'baker', snow: 0.1,
      enter(E) { dusk(E, 9, 18); this.tr = street(E); this.b = E.human(BAKER, 8.3, 19.7, -H + 0.25); const u = this.tr[1].userData; u.star.scale.setScalar(0.95); u.star.position.y = 6.45; u.gl.position.y = 6.45; u.gs = 4.2;
        this.sp = Array.from({ length: 12 }, (_, i) => glow(E, 0.75, ['#ff4fd8', '#4fd2ff', '#ffe14a', '#7dff6b'][i % 4], 0.95)); },
      update(E, lt, t) { E.camMove({ pos: [-2.5, 3.4, 19.7], look: [9.8, 4.6, 18.6], fov: 50 }, { pos: [-1.5, 3.3, 19.5], look: [9.8, 4.6, 18.6], fov: 50 }, lt / 2.0);
        this.tr.forEach(tr => treeTick(E, tr, t)); this.b.setExpr('joy').apply(E.A.dance(t, 0, 1));
        this.sp.forEach((s, i) => { const a = t * 1.9 + i * 0.52, r = 1.7 + (i % 3) * 0.7; s.position.set(9.6 + Math.cos(a) * r * 0.5, 1.0 + (i % 4) * 1.15 + 0.3 * Math.sin(t * 3 + i), 18.9 + Math.sin(a) * r); }); } },
    { at: 'grandma', name: 'grandma', snow: 0.1,
      enter(E) { dusk(E, 9, 8); this.tr = street(E); this.g = E.human(GRANDMA, 8.4, 9.3, -H + 0.3); this.tw = twinkles(E, 10, '#ffffff');
        const u = this.tr[2].userData; u.star.material = starMat('#ffd84a', 2.2); u.star.scale.setScalar(0.85); u.gl.material.color.set('#fff6d0'); u.gs = 6.5; },
      update(E, lt, t) { E.camMove({ pos: [-0.8, 3.4, 9.0], look: [9.8, 4.2, 8.2], fov: 50 }, { pos: [0.0, 3.5, 8.9], look: [9.8, 4.2, 8.2], fov: 50 }, lt / 1.3);
        const k = clamp((t - W('grandma', 4)) / 0.25); this.tr.forEach(tr => treeTick(E, tr, t, tr.userData.kind === 'bright' ? 0.6 * k : 0)); E.overlay.flash = 0.06 + 0.24 * k;
        this.g.setExpr(k > 0.2 ? 'squint' : 'happy').apply(k > 0.2 ? { armRx: -150, armRz: 30, headX: 8, lean: -6 } : E.A.idle(t)); twinkleAt(this.tw, t, V(10.8, 6.15, 7.4), 1.6, 0.9 * (0.5 + k)); } },
    { at: 'grandma@5', name: 'shades', snow: 0,
      enter(E) { room(E); if (poster) poster.visible = false; this.g = E.human(GRANDMA_SH, BR.x + 0.8, BR.z - 2.4, 0.15); P.hold(this.g, P.mug('#e23b3b'), 1);
        this.gw = glow(E, 11, '#fffbe6', 1); this.gw.position.set(BR.x + 3.8, 5.0, BR.z - 5.0); this.tw = twinkles(E, 3, '#ffffff'); },
      update(E, lt, t) { E.camMove({ pos: [BR.x + 0.8, 4.4, BR.z + 4.4], look: [BR.x + 0.8, 3.9, BR.z - 2.4], fov: 50 }, { pos: [BR.x + 0.8, 4.6, BR.z + 3.4], look: [BR.x + 0.8, 4.1, BR.z - 2.4], fov: 50 }, lt / 1.5);
        E.overlay.flash = 0.18; this.g.setExpr('smirk').apply({ armRx: -68 + 4 * Math.sin(t * 2), armRz: -8, headZ: 4 }); const s = 11 + Math.sin(t * 5); this.gw.scale.set(s, s, 1);
        twinkleAt(this.tw, t, above(E, this.g, -0.25).add(V(0.25, 0, 0.6)), 0.45, 0.45); } },
    { at: 'mayor', name: 'mayor', snow: 0.1,
      enter(E) { dusk(E, -3, 62); this.t = xtree('gold24', 1.9); this.t.position.set(-7.4, 0, 67.0); E.add(this.t); this.m = E.human(MAYOR, -0.9, 61.0, Math.PI + 0.3);
        this.tw = twinkles(E, 12); this.lb = lab(E, k24Tex, 1.3); this.st = V(-7.4, 11.7, 67.0); sparks(E, W('mayor', 7), this.st, 12, { size: 0.3, spread: 3 }); },
      update(E, lt, t) { E.camMove({ pos: [-2.2, 4.0, 45.0], look: [-4.0, 6.8, 64], fov: 50 }, { pos: [-2.4, 4.4, 47.0], look: [-4.2, 7.0, 64], fov: 50 }, lt / 2.0);
        treeTick(E, this.t, t, 0.3 * clamp((t - W('mayor', 7)) / 0.3)); this.m.setExpr('joy').apply({ armRx: -160, armRz: -8, armLz: -6, headX: -10 });
        twinkleAt(this.tw, t, this.st, 2.0, 1.0); popLab(this.lb, t, W('mayor', 7), this.st.clone().add(V(2.0, 1.9, 0))); } },
    { at: 'patrick', name: 'patrick', snow: 0.1,
      enter(E) { dusk(E, -9, 14); this.tr = street(E); this.p = E.human(PATRICK, -8.5, 12.7, H - 0.25); this.lb = lab(E, patTex, 0.6);
        const C = ['#ff4f6d', '#4fd2ff', '#ffe14a', '#7dff6b', '#ff8a1f', '#d88cff'], st = V(-10.8, 6.4, 14.6), t0 = W('patrick', 3);
        for (let i = 0; i < 6; i++) { const tb = t0 + 0.1 + i * 0.22, p = V(-10.8 + [0.8, -1.4, 1.6, -0.6, 0.2, -1.8][i], 9.0 + [0.6, 1.4, 0.2, 1.8, 2.4, 0.9][i], 14.6 + [0.6, -0.8, -0.4, 0.9, 0, 0.3][i]);
          for (let j = 0; j < 4; j++) E.breath(tb - 0.28 + j * 0.06, st.clone().lerp(p, j / 4), V(0, 1, 0), { size: 0.16, life: 0.3, spread: 0.2, rise: 0.2, color: '#ffe9a0', opacity: 0.9, glow: 1.6, n: 1 });
          sparks(E, tb, p, 18, { color: C[i], size: 0.2, spread: 3.4, life: 0.85, rise: -0.4 }); } },
      update(E, lt, t) { E.camMove({ pos: [-0.8, 3.9, 13.4], look: [-9.8, 6.0, 13.8], fov: 50 }, { pos: [-1.4, 4.0, 13.5], look: [-9.8, 6.1, 13.8], fov: 50 }, lt / 2.2);
        this.tr.forEach(tr => treeTick(E, tr, t, tr.userData.kind === 'fire' && t > W('patrick', 3) ? 0.5 : 0)); const up = t > W('patrick', 3) - 0.1;
        this.p.setExpr(up ? 'joy' : 'smirk').apply(up ? { armRx: -165, armRz: 6, armLz: -8 } : E.A.idle(t)); popLab(this.lb, t, S('patrick') + 0.04, above(E, this.p, 1.5).add(V(0, 0, 1.4)), W('patrick', 2)); } },

    // ================= GERALD =================
    { at: 'mine', name: 'mine', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); this.y = yard(E); this.k = E.human(KID, KY.x, KY.z, H + 0.35); this.cb = coo(E); },
      update(E, lt, t) { E.camMove({ pos: [KY.x + 6.6, 3.9, KY.z - 1.0], look: [KY.x - 0.6, 4.0, KY.z - 1.1], fov: 50 }, { pos: [KY.x + 6.0, 5.4, KY.z - 1.4], look: [KT.x, 6.1, KT.z], fov: 50 }, lt / 0.75, easeInOut);
        this.k.setExpr('unimpressed').apply({ armLz: -6, armRz: 6, headX: -18, headY: -25 }); const c = t > W('mine', 3) + 0.05; pgAnim(this.y.pg, t, { bob: c ? 1 : 0, look: -0.2 }); treeTick(E, this.y.tr, t);
        popLab(this.cb, t, W('mine', 3) + 0.1, GER.clone().add(V(0.5, 1.2, 0.3))); } },
    { at: 'name', name: 'name', snow: 0.1,
      enter(E) { dusk(E, KT.x, KT.z); this.y = yard(E); this.lb = lab(E, gerTex, 0.5); sparks(E, W('name', 3), V(KT.x + 0.3, 7.6, KT.z + 0.2), 8, {}); },
      update(E, lt, t) { E.camMove({ pos: [KT.x + 6.6, 5.9, KT.z + 1.6], look: [KT.x, 6.4, KT.z], fov: 46 }, { pos: [KT.x + 7.2, 6.0, KT.z + 1.8], look: [KT.x, 6.4, KT.z], fov: 46 }, lt / 1.1);
        pgAnim(this.y.pg, t, { look: 0.15 * Math.sin(t * 2.5), tilt: 0.15 }); treeTick(E, this.y.tr, t); popLab(this.lb, t, W('name', 3), V(KT.x + 0.2, 8.45, KT.z + 0.2)); } },
    { at: 'eats', name: 'shine', snow: 0.1,
      enter(E) { dusk(E, KT.x, KT.z); this.y = yard(E, { rot: 0.55 }); this.lb = lab(E, wattTex, 0.4); },
      update(E, lt, t) { E.cam([KT.x + 6.8, 6.3, KT.z + 2.6], [KT.x, 6.45, KT.z], { fov: 46 }); pgAnim(this.y.pg, t, { lid: 0.05 }); treeTick(E, this.y.tr, t);
        popLab(this.lb, t, W('eats', 2) - 0.05, V(KT.x + 0.3, 8.4, KT.z + 0.3)); } },
    { at: 'eats@3', name: 'popcorn', snow: 0.1,
      enter(E) { dusk(E, KT.x, KT.z); this.y = yard(E, { rot: 0.4 }); pcBits(this.y.tr);
        this.y.pg.updateMatrixWorld(true); pecks(E, S('eats') - 0.2, S('bully') + 0.2, V(KT.x + 0.5, 5.75, KT.z + 0.3)); },
      update(E, lt, t) { E.camMove({ pos: [KT.x + 5.6, 6.0, KT.z + 2.1], look: [KT.x, 6.2, KT.z], fov: 46 }, { pos: [KT.x + 5.0, 6.0, KT.z + 1.9], look: [KT.x, 6.2, KT.z], fov: 46 }, lt / 1.2);
        pgAnim(this.y.pg, t, { peck: 1, lid: -0.4 }); treeTick(E, this.y.tr, t); } },
    { at: 'bully', name: 'bully', snow: 0.1,
      enter(E) { dusk(E, -6, -3); this.y = yard(E, { rot: 0.7 }); this.k = E.human(KID, -11.6, -1.2, faceTo(-11.6, -1.2, -8.4, -4.8)); this.p = E.human(PATRICK, -8.4, -4.8, faceTo(-8.4, -4.8, 2.6, -2.0) - 0.4); },
      update(E, lt, t) { E.camMove({ pos: [2.6, 4.8, -2.0], look: [-11.4, 4.6, -3.6], fov: 50 }, { pos: [1.8, 4.7, -2.2], look: [-11.4, 4.6, -3.6], fov: 50 }, lt / 1.2);
        E.talk(this.p, 'bully', t, 'laugh'); const s = Math.sin(t * 16); this.p.apply({ armRx: -25, armRz: -118 + 6 * s, armLx: -40, armLz: 30, lean: -8 + s * 3, headX: -8 + s * 4, headY: -10, bob: Math.abs(s) * 0.08 });
        this.k.setExpr('sad').apply({ armLz: -4, armRz: 4, headX: 8 }); pgAnim(this.y.pg, t, { look: 0.3, lid: -0.3 }); treeTick(E, this.y.tr, t); } },

    // ================= TRAINING =================
    { at: 'train', name: 'train', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.s = stack(E, STK.x, STK.z); this.pg = pigeon(1.05); this.pg.position.set(STK.x, this.s.userData.top, STK.z); this.pg.rotation.y = 0.55; E.add(this.pg);
        this.k = E.human(KID, KTR.x, KTR.z, Math.PI - 0.55); const st = mesh(starGeo, starMat('#ffd23b', 0.5)); st.scale.setScalar(0.42); st.rotation.y = -0.6; P.hold(this.k, st, 1, [0, 0.25, 0.1]); },
      update(E, lt, t) { E.camMove({ pos: [-3.0, 4.1, -0.4], look: [-11.5, 3.5, -0.4], fov: 50 }, { pos: [-3.8, 4.0, -0.4], look: [-11.5, 3.45, -0.4], fov: 50 }, lt / 1.8);
        this.k.setExpr('determined').apply({ armRx: -110 + 12 * Math.sin(t * 6), armRz: 6, headY: -10 }); pgAnim(this.pg, t, { look: 0.25 * Math.sin(t * 2), tilt: 0.2 }); treeTick(E, this.y.tr, t); } },
    { at: 'train@8', name: 'glitter', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.s = stack(E, STK.x, STK.z); this.pg = pigeon(1.05); this.pg.position.set(STK.x, this.s.userData.top, STK.z); this.pg.rotation.y = 0.55; E.add(this.pg);
        this.k = E.human(KID, KTR.x, KTR.z, Math.PI - 0.55); this.tw = twinkles(E, 14, '#ffffff'); this.tg = W('train', 12) - 0.25; this.k.apply({ armRx: -95, armRz: 10 }); const h = hand(this.k, 1); const g = V(STK.x, 3.5, STK.z);
        const C = ['#ff4fd8', '#4fd2ff', '#ffe14a', '#7dff6b', '#ffffff']; for (let i = 0; i < 26; i++) { const d = g.clone().sub(h).normalize(); E.breath(this.tg + (i % 6) * 0.02, h, d.add(V(0, 0.25, 0)), { size: 0.1, life: 0.55, spread: 1.6, rise: 0.1, color: C[i % 5], opacity: 1, glow: 1.6, n: 1 }); } },
      update(E, lt, t) { E.cam([-4.6, 3.9, -0.6], [-11.5, 3.3, -0.6], { fov: 46 }); const thr = t > this.tg - 0.2 && t < this.tg + 0.2;
        this.k.setExpr('joy').apply(thr ? { armRx: -95, armRz: 10 } : { armRx: -30, armRz: 10 }); const sh = t > this.tg + 0.55 ? Math.sin(t * 60) * 0.12 : 0;
        pgAnim(this.pg, t, { lid: t > this.tg + 0.1 ? 0.2 : -1.5, tilt: sh, puff: 0.3 }); this.pg.userData.b.rotation.y = sh; twinkleAt(this.tw, t, V(STK.x, 3.5, STK.z), 0.9, 0.35, t > this.tg + 0.1 ? 1 : 0); treeTick(E, this.y.tr, t); } },
    { at: 'train@13', name: 'flashlight', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); E.amb.intensity = 0.16; this.y = yard(E, { pg: false }); this.s = stack(E, STK.x, STK.z); this.pg = pigeon(1.05); this.pg.position.set(STK.x, this.s.userData.top, STK.z); this.pg.rotation.y = 0.35; E.add(this.pg);
        this.fl = flashlight(); this.fl.position.set(0, 0.27, 0.62); this.pg.userData.neck.add(this.fl); this.k = E.human(KID, KTR.x, KTR.z, Math.PI - 0.55); this.bm = beam(E); this.gl = glow(E, 1.4, '#fff6c8', 1); },
      update(E, lt, t) { E.cam([-4.0, 4.0, 0.9], [-11.4, 3.6, -0.6], { fov: 48 }); const on = t > W('train', 17) - 0.05;
        this.k.setExpr(on ? 'squint' : 'happy').apply(on ? { armLx: -150, armLz: 20, headX: -4, lean: -8 } : E.A.idle(t)); pgAnim(this.pg, t, { nod: -0.25, lid: -0.2 });
        this.pg.updateMatrixWorld(true); const lp = this.fl.localToWorld(V(0, 0, 0.5)); this.bm.visible = on; this.gl.visible = on; this.gl.position.copy(lp); this.bm.position.copy(lp); this.bm.lookAt(E.headPos(this.k, 0.6)); this.bm.scale.set(0.55, 0.55, 1.0);
        treeTick(E, this.y.tr, t); } },
    { at: 'train@18', name: 'lights', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.s = stack(E, STK.x, STK.z); this.pg = pigeon(1.05); this.pg.position.set(STK.x, this.s.userData.top, STK.z); this.pg.rotation.y = 0.55; E.add(this.pg); this.bs = wrapLights(this.pg);
        this.k = E.human(KID, KTR.x, KTR.z, Math.PI - 0.55); this.k.apply({ armRx: -55, armRz: 8 }); this.pl = P.hold(this.k, plug(), 1, [0, 0.1, 0.1]); this.k.root.updateMatrixWorld(true); this.pg.updateMatrixWorld(true);
        const a = this.pl.localToWorld(V(0, 0, -0.25)), b = this.pg.localToWorld(V(0.5, 0.6, 0.2)); E.add(P.cable([a.x, a.y, a.z], [b.x, b.y, b.z], { sag: 0.6, color: '#1d1d1d', r: 0.03 })); },
      update(E, lt, t) { E.camMove({ pos: [-4.4, 3.9, -0.4], look: [-11.5, 3.4, -0.4], fov: 48 }, { pos: [-5.0, 3.9, -0.4], look: [-11.5, 3.4, -0.4], fov: 48 }, lt / 1.3);
        this.k.setExpr('determined').apply({ armRx: -55, armRz: 8 }); pgAnim(this.pg, t, { lid: 0, look: -0.3 }); lightsOn(this.bs, 0); treeTick(E, this.y.tr, t); } },
    { at: 'almost', name: 'almost-build', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.s = stack(E, STK.x, STK.z); this.pg = pigeon(1.05); this.pg.position.set(STK.x, this.s.userData.top, STK.z); this.pg.rotation.y = faceTo(STK.x, STK.z, -9.6, -6.6); E.add(this.pg); this.bs = wrapLights(this.pg);
        this.k = E.human(KID, KTR.x, KTR.z, faceTo(KTR.x, KTR.z, STK.x, STK.z) + 0.25); this.k.apply({ armRx: -70, armRz: -14, armLx: -70, armLz: 14 }); this.pl = P.hold(this.k, plug(), 1, [0, 0.1, 0.1]); this.ps = P.hold(this.k, P.powerStrip(3), -1, [0, 0.1, 0.1]);
        this.k.root.updateMatrixWorld(true); this.pg.updateMatrixWorld(true); const a = this.pl.localToWorld(V(0, 0, -0.25)), b = this.pg.localToWorld(V(-0.5, 0.6, -0.2)); E.add(P.cable([a.x, a.y, a.z], [b.x, b.y, b.z], { sag: 0.6, color: '#1d1d1d', r: 0.03 })); },
      update(E, lt, t) { E.camMove({ pos: [-9.2, 5.2, -6.9], look: [-11.5, 3.6, -0.4], fov: 48 }, { pos: [-9.8, 5.0, -6.0], look: [-11.5, 3.6, -0.4], fov: 48 }, lt / 2.0, easeInOut); const pre = clamp(lt / 1.6);
        this.k.setExpr(pre > 0.3 ? 'strain' : 'determined').apply({ armRx: -70, armRz: -14 - 6 * pre, armLx: -70, armLz: 14 + 6 * pre, bob: 0.03 * Math.sin(t * 40) * pre }); pgAnim(this.pg, t, { lid: 0, look: 0.15 * Math.sin(t * 1.5) }); lightsOn(this.bs, 0); treeTick(E, this.y.tr, t); } },
    { at: 'almost', offset: 2.0, name: 'almost-hits', snow: 0.1,
      enter(E) { dusk(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.s = stack(E, STK.x, STK.z); this.pg = pigeon(1.05); this.pg.position.set(STK.x, this.s.userData.top, STK.z); this.pg.rotation.y = 0.75; E.add(this.pg); this.bs = wrapLights(this.pg);
        this.ts = E.hussTimes('almost'); this.gl = glow(E, 3.2, '#ffe9a0', 0.9); this.gl.position.set(STK.x, 3.6, STK.z); this.ts.forEach((h, i) => sparks(E, h + 0.02, V(STK.x + 0.4, 3.3, STK.z + 0.3), 6, { size: 0.12 })); poof(E, V(STK.x, 3.0, STK.z), this.ts[2] + 0.45, 6, 0.5, '#8a8f99'); },
      update(E, lt, t) { E.cam([STK.x + 3.7, 3.65, STK.z + 1.5], [STK.x, 3.35, STK.z], { fov: 46 }); let on = 0; for (const h of this.ts) { const d = t - h; if (d >= 0 && d < 0.32) on = 1; }
        lightsOn(this.bs, on, t); this.gl.visible = on > 0; pgAnim(this.pg, t, { wide: on, lid: on ? -1.5 : (t > this.ts[2] + 0.4 ? 0.35 : 0), look: -0.2 }); punchAt(E, t, this.ts, 0.04); treeTick(E, this.y.tr, t); } },

    // ================= CHRISTMAS EVE =================
    { at: 'eve', name: 'eve', snow: 0.4,
      enter(E) { night(E, 0, 12); this.tr = street(E); this.lb = lab(E, decTex, 2.2); },
      update(E, lt, t) { E.camMove({ pos: [0, 15.5, 42], look: [0, 3.4, 6], fov: 50 }, { pos: [0, 14.5, 39.5], look: [0, 3.4, 6], fov: 50 }, lt / 1.2); this.tr.forEach(tr => treeTick(E, tr, t)); popLab(this.lb, t, W('eve', 3), V(0, 10.5, 24)); } },
    { at: 'eve@4', name: 'fog', snow: 0.3,
      enter(E) { night(E, 2, 20); E.town.moon.visible = false; E.town.stars.visible = false; this.tr = street(E); this.ws = wisps(E, V(1.5, 0, 14), 18, 10, 1.5, 9, '#b8c1d4', 0.45); this.bg = new T.Color(); },
      update(E, lt, t) { E.camMove({ pos: [1.8, 4.6, 34], look: [3.0, 4.8, 4], fov: 50 }, { pos: [1.8, 4.8, 31], look: [3.0, 4.9, 4], fov: 50 }, lt / 1.6);
        const k = easeInOut(clamp(lt / 1.3)); fogK(E, k); E.scene.background = this.bg.copy(bgNight).lerp(fogBg, k); this.tr.forEach(tr => treeTick(E, tr, t, 0, 1, k)); wispsAt(this.ws, t, k, 0.8); } },
    { at: 'lost', name: 'lost', snow: 0.3,
      enter(E) { foggy(E, 0, -40); this.s = sleighRig(E, 1.0); this.q = bubble(E, '?', 0.9, '#d62828'); this.ws = wisps(E, V(0, 0, -38), 12, 10, 21, 8, '#b8c1d4', 0.4); },
      update(E, lt, t) { const x = -3 + lt * 1.2; this.s.position.set(x, 24 + 0.25 * Math.sin(t * 2), -40); this.s.rotation.set(0, 0.25 * Math.sin(t * 1.3), 0.03 * Math.sin(t * 2)); rigRun(this.s, t);
        E.cam([x + 6.8, 25.9, -33.2], [x + 0.9, 24.9, -40], { fov: 50 }); const sa = this.s.userData.santa; sa.setExpr('scared').apply(Object.assign(E.A.sit(), { headY: 25 + 30 * Math.sin(t * 3.2), armRx: -40, armRz: 20 }));
        popLab(this.q, t, S('lost') + 0.35, E.headPos(sa, 1.0)); wispsAt(this.ws, t, 1, 1.5); } },
    { at: 'lost@6', name: 'stars', snow: 0.2,
      enter(E) { foggy(E, 0, 0); E.fog.near = 14; E.fog.far = 150; this.sea = E.add(mesh(new T.PlaneGeometry(600, 600), new T.MeshBasicMaterial({ color: '#7a85a2' }), { cast: false, receive: false })); this.sea.rotation.x = -H; this.sea.position.y = 10.6;
        this.gs = TREES.map(([p]) => { const g = glow(E, 2.0, '#ffe9a0', 0.25); g.position.set(p.x, 10.7, p.z); return g; }); this.s = sleighRig(E, 1.0); this.ws = wisps(E, V(-4, 0, 14), 16, 22, 11.0, 12, '#a9b3c8', 0.55); },
      update(E, lt, t) { E.camMove({ pos: [-15, 20, 42], look: [-2, 11, 10], fov: 50 }, { pos: [-14, 19.5, 39], look: [-2, 11, 10], fov: 50 }, lt / 1.5);
        this.s.position.set(-10 + lt * 5, 14.2, 24 - lt * 3); this.s.rotation.set(0, 0.54, 0); rigRun(this.s, t); const sa = this.s.userData.santa; sa.setExpr('sad').apply(Object.assign(E.A.sit(), { headX: 22, headY: -35 * Math.sin(t * 2.5) }));
        this.gs.forEach((g, i) => { const s = 2.0 + 0.3 * Math.sin(t * 3 + i); g.scale.set(s, s, 1); }); wispsAt(this.ws, t, 1, 0.8); } },
    { at: 'mayorq', name: 'mayorq', snow: 0.3,
      enter(E) { foggy(E, -6, 2); this.m = E.human(MAYOR, -6.8, 2.4, H + 0.2); this.ws = wisps(E, V(-6, 0, 2), 10, 7, 1.5, 6, '#b8c1d4', 0.45); },
      update(E, lt, t) { E.camMove({ pos: [-1.2, 4.6, 4.2], look: [-6.8, 4.2, 2.4], fov: 50 }, { pos: [-2.2, 4.6, 3.9], look: [-6.8, 4.3, 2.4], fov: 50 }, lt / 1.2);
        const l = E.lines.mayorq, on = l && t >= l.start && t <= l.end; this.m.setExpr(on && Math.floor(t * 11) % 2 ? 'shocked' : 'scared').apply(E.A.panic(t)); wispsAt(this.ws, t, 1, 0.5); } },
    { at: 'looked', name: 'looked', snow: 0.3,
      enter(E) { foggy(E, -9, 0); this.y = yard(E); this.c = crowd(E); this.k = E.human(KID, KY.x, KY.z, faceTo(KY.x, KY.z, KT.x, KT.z)); },
      update(E, lt, t) { E.camMove({ pos: [KT.x + 0.3, 7.7, KT.z + 0.2], look: [-8.2, 3.4, -0.4], fov: 50 }, { pos: [KT.x + 0.8, 7.5, KT.z + 0.3], look: [-8.2, 3.6, -0.4], fov: 50 }, lt / 1.2);
        const k = clamp((t - W('looked', 1) + 0.1) / 0.3); this.c.forEach(h => h.setExpr('unimpressed').apply({ headX: -24 * k, armLz: -5, armRz: 5 })); this.k.setExpr('determined').apply({ headX: -22 * k });
        pgAnim(this.y.pg, t, { peck: 0.6 }); treeTick(E, this.y.tr, t, 0, 1, 1); } },
    { at: 'looked@4', name: 'eating', snow: 0.3,
      enter(E) { foggy(E, KT.x, KT.z); this.y = yard(E, { rot: 0.4 }); pcBits(this.y.tr); pecks(E, W('looked', 4) - 0.1, S('breath') + 0.2, V(KT.x + 0.5, 5.75, KT.z + 0.3)); this.ws = wisps(E, V(KT.x, 0, KT.z), 8, 5, 4.5, 5, '#b8c1d4', 0.35); },
      update(E, lt, t) { E.cam([KT.x + 4.4, 6.0, KT.z + 1.6], [KT.x, 5.9, KT.z], { fov: 46 }); pgAnim(this.y.pg, t, { peck: 1, lid: -0.3 }); treeTick(E, this.y.tr, t, 0, 1, 1); wispsAt(this.ws, t, 1, 0.4); } },

    // ================= HUSS =================
    { at: 'breath', name: 'breath', snow: 0.3,
      enter(E) { foggy(E, KY.x, KY.z); this.y = yard(E); this.k = E.human(KID, KY.x, KY.z, faceTo(KY.x, KY.z, KT.x, KT.z) + 0.4); },
      update(E, lt, t) { E.camMove({ pos: [KY.x - 3.9, 4.3, KY.z + 1.3], look: [KY.x, 4.3, KY.z], fov: 50 }, { pos: [KY.x - 3.2, 4.4, KY.z + 1.0], look: [KY.x, 4.5, KY.z], fov: 50 }, lt / 1.8);
        const k = clamp((t - W('breath', 4)) / 0.8); inflate(this.k, 0.55 * easeOut(k)); this.k.setExpr(k > 0.1 ? 'strain' : 'determined').apply({ headX: -15, armLz: 15 + 25 * k, armRz: -15 - 25 * k, bob: 0.08 * k }); treeTick(E, this.y.tr, t, 0, 1, 1); } },
    { at: 'bighuss', name: 'big-huss', snow: 0.4,
      enter(E) { foggy(E, KY.x, KY.z); this.y = yard(E); this.k = E.human(KID, KY.x, KY.z, faceTo(KY.x, KY.z, KT.x, KT.z)); this.ts = E.hussTimes('bighuss'); this.rs = rings(E, 4);
        this.k.apply(hussPose(1)); this.k.root.updateMatrixWorld(true); const m = E.mouthPos(this.k), d = GER.clone().sub(m), L2 = d.length(); d.normalize();
        for (let i = 0; i < 16; i++) E.breath(S('bighuss') + 0.02 + i * 0.03, m, d, { size: 0.9, life: 0.7, spread: L2, rise: 0.1, color: '#ffffff', opacity: 0.85, glow: 0.2, n: 2 }); },
      update(E, lt, t) { E.cam([KY.x + 8.6, 4.2, KY.z - 0.4], [KT.x + 1.4, 4.6, KT.z + 0.9], { fov: 50 }); const k = t < S('bighuss') + 0.7 ? 1 : 0.6; punchAt(E, t, this.ts, 0.07);
        this.k.setExpr('huss').apply(hussPose(k)); const hit = t > S('bighuss') + 0.22; pgAnim(this.y.pg, t, { wide: hit ? 1 : 0, lid: -1.5, tilt: hit ? 0.1 * Math.sin(t * 40) : 0.2, spread: hit ? 0.5 + 0.3 * Math.sin(t * 30) : 0 });
        ringsAt(this.rs, t, S('bighuss'), GER, { every: 0.18, life: 0.7, s0: 1, grow: 9 }); treeTick(E, this.y.tr, t, 0, 1, 1); } },
    { at: 'bighuss', offset: 1.35, name: 'ready', snow: 0.3,
      enter(E) { foggy(E, KT.x, KT.z); this.y = yard(E, { rot: 0.5 }); this.gl = glow(E, 4, '#ffe9a0', 0.7); this.gl.position.copy(GER).add(V(-0.5, 0.2, -0.4)); this.t0 = S('bighuss') + 1.35; sparks(E, this.t0 + 0.45, GER, 10, {}); },
      update(E, lt, t) { E.camMove({ pos: [KT.x + 6.8, 4.5, KT.z + 2.4], look: [KT.x, 6.4, KT.z], fov: 46 }, { pos: [KT.x + 6.2, 4.4, KT.z + 2.2], look: [KT.x, 6.4, KT.z], fov: 46 }, lt / 1.2);
        const b = clamp((lt - 0.45) / 0.3); pgAnim(this.y.pg, t, { wide: 1 - b, lid: b > 0 ? lerp(-1.5, -0.15, b) : -1.5, spread: 1.35 * easeOut(b), puff: b, nod: -0.15 * b }); this.gl.material.opacity = 0.7 * b; treeTick(E, this.y.tr, t, 0, 1, 1); } },
    { at: 'fly', name: 'fly', snow: 0.4,
      enter(E) { foggy(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.pg = pigeon(1.15); this.pg.rotation.order = 'YXZ'; E.add(this.pg); this.k = E.human(KID, KY.x + 0.6, KY.z + 1.2, faceTo(KY.x + 0.6, KY.z + 1.2, KT.x, KT.z)); this.t0 = W('fly', 1) - 0.1;
        this.a = V(KT.x, 5.5, KT.z); this.b = V(KT.x - 9, 17, KT.z - 10); this.yaw = Math.atan2(this.b.x - this.a.x, this.b.z - this.a.z); poof(E, this.a.clone().add(V(0, 0.8, 0)), this.t0, 6, 0.4, '#d9dde6'); this.ws = wisps(E, V(KT.x - 6, 0, KT.z - 6), 10, 8, 9, 9, '#b8c1d4', 0.5); },
      update(E, lt, t) { E.cam([KY.x + 6.0, 2.4, KY.z + 3.4], [KT.x - 1.6, 8.6, KT.z - 1.6], { fov: 50 }); const u = clamp((t - this.t0) / 1.3), e = easeIn(u);
        this.pg.position.lerpVectors(this.a, this.b, e); this.pg.position.y += Math.sin(u * Math.PI) * 1.5; this.pg.rotation.set(-0.5 * u, u > 0 ? this.yaw : H + 0.5, 0);
        pgAnim(this.pg, t, u > 0 ? { flap: 34, lid: -0.15 } : { lid: -0.15, spread: 1.2, puff: 1 }); this.k.setExpr('wow').apply({ headX: -25 }); treeTick(E, this.y.tr, t, 0, 1, 1); wispsAt(this.ws, t, 1, 0.5); } },
    { at: 'back', name: 'later', snow: 0.3,
      enter(E) { foggy(E, -8, 0); this.y = yard(E, { pg: false }); this.c = crowd(E); this.k = E.human(KID, KY.x, KY.z, faceTo(KY.x, KY.z, KT.x, KT.z)); this.lb = lab(E, minTex, 0.44); this.ws = wisps(E, V(-8, 0, 0), 10, 8, 1.5, 7, '#b8c1d4', 0.45); this.lp = glow(E, 3, '#ffd27a', 0); },
      update(E, lt, t) { E.cam([0.8, 4.4, 5.8], [-9.4, 5.8, -1.6], { fov: 50 }); this.c.forEach((h, i) => h.setExpr(i % 2 ? 'unimpressed' : 'sad').apply({ headX: -20, armLz: -4, armRz: 4, bob: 0.02 * Math.sin(t * 2 + i) }));
        this.k.setExpr('determined').apply({ headX: -22 }); const fwd = new T.Vector3(); E.camera.getWorldDirection(fwd); popLab(this.lb, t, S('back') + 0.02, E.camera.position.clone().addScaledVector(fwd, 7).add(V(0, 1.7, 0)));
        this.lp.material.opacity = 0.8 * clamp((t - W('back', 3)) / 0.4); this.lp.position.set(-22, 13, -12); wispsAt(this.ws, t, 1, 0.5); treeTick(E, this.y.tr, t, 0, 1, 1); } },
    { at: 'back@5', name: 'back', snow: 0.4,
      enter(E) { foggy(E, -8, -4); fogK(E, 0.9); this.y = yard(E, { pg: false }); this.s = sleighRig(E, 1.0); this.pg = pigeon(1.3); this.pg.position.set(9.6, 1.5, 0); this.pg.rotation.set(-0.1, H, 0); this.s.add(this.pg);
        this.a = V(-34, 15, -42); this.b = V(-13.0, 7.8, -12.0); this.t0 = W('back', 5) - 0.15; this.ws = wisps(E, V(-14, 0, -18), 14, 12, 6, 10, '#b8c1d4', 0.5); },
      update(E, lt, t) { fogK(E, 0.9); E.cam([-1.0, 2.6, 6.5], [-10.5, 9.2, -10], { fov: 50 }); const u = clamp((t - this.t0) / 1.25), e = easeOut(u), d = this.b.clone().sub(this.a).normalize();
        this.s.position.lerpVectors(this.a, this.b, e); this.s.position.y += 0.2 * Math.sin(t * 3); this.s.rotation.set(0, Math.atan2(-d.z, d.x), -0.18 * (1 - u)); rigRun(this.s, t, 2.4); this.s.userData.santa.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -150 }));
        pgAnim(this.pg, t, { flap: 30, lid: -0.2 }); wispsAt(this.ws, t, 1, 0.8); treeTick(E, this.y.tr, t, 0, 1, 1); } },
    { at: 'turns', name: 'turns', snow: 0.3,
      enter(E) { foggy(E, -6, 0, 0.6); this.y = yard(E, { pg: false }); this.k = E.human(KID, KY.x, KY.z, -H + 0.25); this.pg = pigeon(0.95); this.pg.position.set(0, 1.62, 0.05); this.k.head.add(this.pg); this.bg = new T.Color(); },
      update(E, lt, t) { const k = 0.6 - 0.25 * clamp(lt / 1.8); fogK(E, k); E.scene.background = this.bg.copy(fogBg).lerp(bgNight, 1 - k);
        E.camMove({ pos: [KY.x - 4.4, 4.1, KY.z - 0.8], look: [KY.x, 5.7, KY.z], fov: 50 }, { pos: [KY.x - 4.7, 4.0, KY.z - 0.9], look: [KY.x, 5.75, KY.z], fov: 50 }, lt / 1.8);
        this.k.setExpr('joy').apply(E.A.idle(t)); pgAnim(this.pg, t, { puff: 0.6, lid: -0.2, nod: -0.1 }); treeTick(E, this.y.tr, t, 0, 1, k); } },
    { at: 'turns@7', name: 'homing', snow: 0.2,
      enter(E) { foggy(E, -8, 0, 0.35); this.y = yard(E, { pg: false }); this.k = E.human(KID, KY.x, KY.z, H - 0.2); this.pg = pigeon(0.95); this.pg.position.set(0, 1.62, 0.05); this.k.head.add(this.pg);
        this.lb = lab(E, homTex, 0.36); this.pin = sprite(E, pinTex, 0.62, 0.78); this.pin.visible = false; this.tw = twinkles(E, 8); this.bg = new T.Color(); this.k.root.updateMatrixWorld(true); sparks(E, W('turns', 10), V(KY.x, 7.4, KY.z), 10, {}); },
      update(E, lt, t) { fogK(E, 0.35); E.scene.background = this.bg.copy(fogBg).lerp(bgNight, 0.65); E.camMove({ pos: [KY.x + 6.8, 5.4, KY.z + 1.5], look: [KY.x, 6.2, KY.z], fov: 46 }, { pos: [KY.x + 6.4, 5.4, KY.z + 1.4], look: [KY.x, 6.2, KY.z], fov: 46 }, lt / 1.1);
        this.k.setExpr('joy').apply({ headX: -4 }); pgAnim(this.pg, t, { puff: 1, lid: -0.2, nod: -0.12 });
        popLab(this.lb, t, W('turns', 10), V(KY.x, 8.55, KY.z)); popSp(this.pin, t, W('turns', 10) + 0.12, 0.62, 0.78); this.pin.position.set(KY.x, 7.75 + 0.06 * Math.sin(t * 5), KY.z); twinkleAt(this.tw, t, V(KY.x, 6.6, KY.z), 0.9, 0.4); } },

    // ================= NOW =================
    { at: 'now', name: 'now', snow: 0.1,
      enter(E) { day(E, 0, 12); this.tr = street(E, { kind: 'none', pigeons: true }); },
      update(E, lt, t) { E.camMove({ pos: [0, 16, 44], look: [0, 3.4, 8], fov: 50 }, { pos: [4.0, 7.4, 39.5], look: [10.8, 6.2, 33.0], fov: 46 }, lt / 1.9, easeInOut); this.tr.forEach((tr, i) => { treeTick(E, tr, t); pgAnim(tr.userData.pg, t + i * 0.7, { bob: 1 }); }); } },
    { at: 'except3', name: 'except3', snow: 0.1,
      enter(E) { day(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.sa = santaTop(E, this.y.tr); this.k = E.human(KID, KY.x, KY.z, H + 0.15); },
      update(E, lt, t) { E.cam([KY.x + 6.0, 3.6, KY.z - 0.5], [KY.x, 3.5, KY.z - 0.5], { fov: 50 }); this.k.setExpr('smirk').apply(E.A.idle(t)); this.sa.s.apply(E.A.sit()); treeTick(E, this.y.tr, t); } },
    { at: 'final', name: 'reveal', snow: 0.1,
      enter(E) { day(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.sa = santaTop(E, this.y.tr); this.k = E.human(KID, KY.x, KY.z, H + 0.15); sparks(E, S('final') + 0.1, V(KT.x, 7.5, KT.z), 12, { size: 0.25, spread: 2.5 }); },
      update(E, lt, t) { E.camMove({ pos: [KY.x + 6.0, 3.6, KY.z - 0.5], look: [KY.x, 3.5, KY.z - 0.5], fov: 50 }, { pos: [KY.x + 10.5, 4.8, KY.z - 0.9], look: [KT.x + 0.4, 6.4, KT.z + 0.8], fov: 50 }, lt / 0.6, easeOut);
        this.k.setExpr('joy').apply({ armRx: -150, armLx: -150, armLz: -20, armRz: 20 }); this.sa.s.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -150 + 25 * Math.sin(t * 7), armRz: 10 })); pgAnim(this.sa.pg, t, { bob: 1 }); treeTick(E, this.y.tr, t); } },
    { at: 'huss3', name: 'final-huss', snow: 0.1,
      enter(E) { day(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.sa = santaTop(E, this.y.tr); this.k = E.human(KID, KY.x, KY.z, H + 0.15); this.ts = E.hussTimes('huss3').slice(0, 3); this.ts.forEach(h => puff(E, this.k, h, { size: 0.4 })); },
      update(E, lt, t) { E.cam([KY.x + 8.4, 4.8, KY.z - 1.4], [KY.x - 0.9, 4.8, KY.z - 1.3], { fov: 50 }); const k = hussAt(this.ts, t); punchAt(E, t, this.ts);
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(hussPose(k)); this.sa.s.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -150 + 25 * Math.sin(t * 7) })); pgAnim(this.sa.pg, t, { bob: 1 }); treeTick(E, this.y.tr, t); } },
    { at: 'huss3@3', name: 'finale', snow: 0.1,
      enter(E) { day(E, KY.x, KY.z); this.y = yard(E, { pg: false }); this.sa = santaTop(E, this.y.tr); this.k = E.human(KID, KY.x, KY.z, H + 0.15); this.ts = E.hussTimes('huss3').slice(3); this.rs = rings(E, 3); this.ts.forEach(h => puff(E, this.k, h, { size: 0.4 })); },
      update(E, lt, t) { E.camMove({ pos: [KY.x + 8.4, 4.6, KY.z - 1.3], look: [KY.x - 1.0, 4.8, KY.z - 1.3], fov: 50 }, { pos: [KY.x + 14.0, 6.4, KY.z - 1.1], look: [KY.x - 1.6, 5.2, KY.z - 1.3], fov: 50 }, lt / 1.5, easeInOut);
        const k = hussAt(this.ts, t), j = Math.abs(Math.sin(lt * 7)); punchAt(E, t, this.ts); this.k.root.position.y = j * 1.0;
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(Object.assign(hussPose(k), { armLx: -160, armRx: -160, armLz: -20, armRz: 20 }));
        this.sa.s.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -150 + 25 * Math.sin(t * 7), armLx: -150 + 25 * Math.cos(t * 7) })); pgAnim(this.sa.pg, t, { flap: 20 });
        ringsAt(this.rs, t, W('huss3', 3), V(KY.x, 3.5, KY.z), { every: 0.3, life: 0.9, s0: 2, grow: 12 }); treeTick(E, this.y.tr, t); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E, s) => { E.envName = null; E.amb.color.copy(ambC); E.hemi.color.copy(hemiC); if (poster) poster.visible = true; };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2, ss || this); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.05 }, { at: 'hook@8', sfx: 'sparkle' }, { at: 'hook@8', sfx: 'bell', offset: 0.1 },
  { at: 'except1', music: 'duck' }, { at: 'except1@1', sfx: 'squawk', offset: 0.12 }, { at: 'huss1', music: 'intro' },
  { at: 'baker', music: 'party' }, { at: 'baker@3', sfx: 'sparkle' }, { at: 'baker@6', sfx: 'scratch' },
  { at: 'grandma@4', sfx: 'sparkle' }, { at: 'grandma@4', sfx: 'whoosh', offset: -0.05 }, { at: 'grandma@5', sfx: 'whoosh', offset: -0.05 }, { at: 'grandma@7', sfx: 'bell' },
  { at: 'mayor@4', sfx: 'jingle' }, { at: 'mayor@7', sfx: 'sparkle' }, { at: 'mayor@7', sfx: 'bell', offset: 0.05 },
  { at: 'patrick', sfx: 'whoosh', offset: 0.05 }, { at: 'patrick@3', sfx: 'whistle' }, { at: 'patrick@4', sfx: 'boom' }, { at: 'patrick@4', sfx: 'crackle', offset: 0.2 },
  { at: 'mine', music: 'musicbox' }, { at: 'mine@3', sfx: 'squawk', offset: 0.1 }, { at: 'name@3', sfx: 'sparkle' },
  { at: 'eats', music: 'duck' }, { at: 'eats@1', sfx: 'crickets' }, { at: 'eats@3', music: 'musicbox' }, { at: 'eats@5', sfx: 'plops' }, { at: 'eats@7', sfx: 'plops' },
  { at: 'bully', music: 'intro' }, { at: 'bully', sfx: 'chatter_s' },
  { at: 'train', music: 'musicbox' }, { at: 'train@9', sfx: 'sparkle' }, { at: 'train@12', sfx: 'whoosh' }, { at: 'train@17', sfx: 'zap' }, { at: 'train@19', sfx: 'jingle' },
  { at: 'almost', music: 'tension' }, { at: 'almost@0', sfx: 'zap' }, { at: 'almost@1', sfx: 'zap' }, { at: 'almost@2', sfx: 'zap' }, { at: 'almost@2', sfx: 'powerdown', offset: 0.4 },
  { at: 'eve', music: 'tension' }, { at: 'eve@3', sfx: 'bell' }, { at: 'eve@4', sfx: 'wind' }, { at: 'eve@6', sfx: 'wind', offset: 0.2 },
  { at: 'lost', sfx: 'jingle' }, { at: 'lost@2', sfx: 'whoosh' }, { at: 'lost@6', sfx: 'wind' },
  { at: 'mayorq', sfx: 'panic' }, { at: 'mayorq', sfx: 'chatter_s', offset: 0.2 },
  { at: 'looked', music: 'duck' }, { at: 'looked@1', sfx: 'whoosh' }, { at: 'looked@4', music: 'musicbox' }, { at: 'looked@4', sfx: 'crickets' }, { at: 'looked@6', sfx: 'plops' },
  { at: 'breath', music: 'riser' }, { at: 'breath@4', sfx: 'inhale', offset: 0.1 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'wind', offset: 0.1 },
  { at: 'bighuss', sfx: 'squawk', offset: 1.45 }, { at: 'bighuss', sfx: 'charge', offset: 1.75 }, { at: 'fly', music: 'triumph' },
  { at: 'fly@1', sfx: 'whoosh' }, { at: 'fly@1', sfx: 'birds', offset: 0.05 }, { at: 'fly@5', sfx: 'wind' },
  { at: 'back', sfx: 'wind' }, { at: 'back@3', sfx: 'jingle' }, { at: 'back@5', sfx: 'whoosh' }, { at: 'back@7', sfx: 'cheer' },
  { at: 'turns@10', sfx: 'sparkle' }, { at: 'turns@10', sfx: 'bell', offset: 0.15 },
  { at: 'now', music: 'party' }, { at: 'now@7', sfx: 'squawk' },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'whoosh', offset: 0.05 }, { at: 'final', sfx: 'jingle', offset: 0.05 }, { at: 'final@2', sfx: 'sparkle' },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@3', sfx: 'whoosh', offset: 0.05 }, { at: 'huss3@5', sfx: 'cheer', offset: 0.3 },
];
