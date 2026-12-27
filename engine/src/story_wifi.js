// "In this town, everyone has the fastest Wi-Fi in the world. Except me."
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, mat, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ffffff' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'short', hairColor: '#3b2a1e', shoes: '#3b2a1e', hat: 'chef' };
const SANTA = { name: 'santa', skin: '#f5d0b5', shirt: '#d62828', style: 'puffer', pants: '#d62828', shoes: '#1d1d1d', hat: 'beanie', beanie: '#d62828', pompom: '#ffffff', hairColor: '#f4f4f4', face: { mustache: true }, mittens: '#1d1d1d' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });
const WARM = (i) => Object.assign(TOWNFOLK(i), { hat: 'beanie', beanie: ['#e23b3b', '#3b7be2', '#ffd23f', '#9b59b6', '#ff4fa3'][i % 5], pompom: '#ffffff', style: 'puffer', hair: null });

const H = Math.PI / 2, YEL = '#ffe14a', GOLD = '#ffc93c';

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s, S = (id) => L(id).start;
  const hz = E.town.homeZ;                    // the kid's house (left side of the road)
  const YK = V(-12.4, 0, hz + 2.2);           // the kid's spot in the yard
  const SQ = V(1.5, 0, 56);                   // town square, in front of the hall (hall at z=75)
  const TR = V(-9.5, 61.5, 0);                // town Christmas tree (x, z in .x/.y)
  const BR = V(0, 0, -600);                   // the kid's bedroom (off the map)
  const TW = V(44, 0, -46), TB = 5, TWH = 26; // the Wi-Fi tower: hill top at y=TB, platform at TB+TWH
  const TOP = V(TW.x, TB + TWH, TW.z);
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR.x, 0, TR.y); E.town.root.add(tree);
  const bedroom = P.bedroom(); bedroom.position.copy(BR); E.town.root.add(bedroom);
  const iceM = new T.MeshStandardMaterial({ color: '#d4f1ff', transparent: true, opacity: 0.62, roughness: 0.12, metalness: 0.05, emissive: '#6cc4ff', emissiveIntensity: 0.3, depthWrite: false });
  const beam = (a, b, r, m) => { const d = b.clone().sub(a), l = d.length(); const c = mesh(cyl(r, r, l, 6), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return c; };
  const TWR = (() => { const g = new T.Group(); g.position.copy(TW); E.town.root.add(g);
    const hill = mesh(sphere(1, 28, 16), mat('#f4f8fd')); hill.scale.set(16, 6, 16); hill.position.y = TB - 6; g.add(hill);
    const steel = mat('#b9c0ca', { metalness: 0.35, roughness: 0.55 }), red = mat('#e23b3b');
    const half = (y) => lerp(3.0, 0.8, (y - TB) / TWH), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [sx, sz] of C) g.add(beam(V(sx * 3.0, TB - 0.5, sz * 3.0), V(sx * 0.8, TB + TWH, sz * 0.8), 0.16, (sx + sz) % 4 === 0 ? red : steel));
    for (let k = 0; k <= 6; k++) { const y = TB + 0.6 + k * (TWH - 0.6) / 6, w = half(y), y2 = TB + 0.6 + (k + 1) * (TWH - 0.6) / 6, w2 = half(y2);
      for (let i = 0; i < 4; i++) { const [ax, az] = C[i], [bx, bz] = C[(i + 1) % 4]; g.add(beam(V(ax * w, y, az * w), V(bx * w, y, bz * w), 0.07, k % 2 ? red : steel));
        if (k < 6) g.add(beam(V(ax * w, y, az * w), V(bx * w2, y2, bz * w2), 0.05, steel)); } }
    const plat = mesh(rbox(3.4, 0.3, 3.4, 0.06), mat('#8b939e')); plat.position.y = TB + TWH; g.add(plat);
    for (const [sx, sz] of C) { const p = mesh(box(0.08, 1.0, 0.08), steel); p.position.set(sx * 1.6, TB + TWH + 0.6, sz * 1.6); g.add(p); }
    for (let i = 0; i < 4; i++) { const [ax, az] = C[i], [bx, bz] = C[(i + 1) % 4]; g.add(beam(V(ax * 1.6, TB + TWH + 1.05, az * 1.6), V(bx * 1.6, TB + TWH + 1.05, bz * 1.6), 0.05, steel)); }
    const dishes = []; [[1, 0, 0], [-0.5, 0, 0.87], [-0.5, 0, -0.87]].forEach(([dx, , dz]) => { const d = new T.Group(); const c = mesh(cyl(0.85, 0.55, 0.3, 16), mat('#f2f4f7')); c.rotation.x = H; d.add(c);
      d.position.set(dx * 1.2, TB + TWH - 2.2, dz * 1.2); d.lookAt(V(dx * 10, TB + TWH - 2.2, dz * 10)); g.add(d); dishes.push(d); });
    const mast = mesh(cyl(0.07, 0.1, 4.0, 6), steel); mast.position.y = TB + TWH + 2.0; g.add(mast);
    const lm = new T.MeshStandardMaterial({ color: '#ff3b3b', emissive: '#ff2020', emissiveIntensity: 2.4 }); const light = mesh(sphere(0.28, 12, 10), lm); light.position.y = TB + TWH + 4.1; g.add(light);
    return { g, light, lm, dishes }; })();
  const surfY = (dx, dz) => { const r2 = (dx * dx + dz * dz) / 256; return r2 >= 1 ? 0 : TB - 6 + 6 * Math.sqrt(1 - r2); };   // hill surface height (local to TW)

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

  // ---------------- fx helpers ----------------
  const puff = (E, ch, t0, o = {}) => E.breath(t0, E.mouthPos(ch), E.facing(ch).applyAxisAngle(V(0, 1, 0), o.turn || 0).add(V(0, o.up ?? 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, o));
  const sparks = (E, t0, pos, n = 7, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t0; E.breath(t0 + (i % 3) * 0.025, pos, V(Math.cos(a), 0.55 + Math.sin(a * 1.7) * 0.5, Math.sin(a)), Object.assign({ size: 0.15, life: 0.5, spread: 1.5, rise: 0.4, color: YEL, opacity: 0.95, glow: 1.6, n: 1 }, o)); } };
  const glowTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const glow = (E, s = 4, c = '#fff3c0', o = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const sprite = (E, tex, w, h) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false })); sp.scale.set(w, h, 1); sp.renderOrder = 11; return E.add(sp); };
  const btex = {}, bw = (txt) => Math.max(256, 70 + txt.length * 60);
  const bubTex = (txt, fg = '#16161d') => btex[txt + fg] || (btex[txt + fg] = labelTex(txt, { w: bw(txt), h: 128, bg: '#ffffff', fg, font: '900 84px "TikTok Sans", sans-serif', border: fg, radius: 44 }));
  const bubble = (E, txt, h = 0.6, fg) => { const sp = sprite(E, bubTex(txt, fg), h * bw(txt) / 128, h); sp.userData.h = h; sp.userData.txt = txt; sp.visible = false; return sp; };
  const popBub = (sp, t, t0, pos, t1 = 1e9) => { const k = clamp((t - t0) / 0.16); sp.visible = k > 0 && t < t1; if (!sp.visible) return; const s = 0.4 + 0.6 * backOut(k), h = sp.userData.h;
    sp.scale.set(h * bw(sp.userData.txt) / 128 * s, h * s, 1); if (pos) sp.position.copy(pos); };
  const popSp = (sp, t, t0, w, h, t1 = 1e9) => { const k = clamp((t - t0) / 0.18); sp.visible = k > 0 && t < t1; const s = 0.3 + 0.7 * backOut(k); sp.scale.set(w * s, h * s, 1); return k; };
  const noCast = (h) => { (h.root || h).traverse(c => { if (c.isMesh) c.castShadow = false; }); return h; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);          // humans face +z
  const yawTo = (x, z, tx, tz) => Math.atan2(-(tz - z), tx - x);        // sleighs face +x
  const hussAt = (ts, t) => { let k = 0; for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.3) k = Math.max(k, Math.sin(d / 0.3 * Math.PI)); } return k; };
  const hussPose = (k) => ({ lean: 8 * k, armLx: -30 - 50 * k, armRx: -30 - 50 * k, armLz: 20, armRz: -20, headX: -6 * k, bob: -0.1 * k });
  const punchAt = (E, t, ts, a = 0.05) => { for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.18) E.overlay.zoomPunch = Math.max(E.overlay.zoomPunch || 0, a * (1 - d / 0.18)); } };
  const inflate = (h, k) => h.body.scale.set(1 + 0.55 * k, 1 + 0.25 * k, 1 + 0.55 * k);
  const poof = (E, pos, t0, n = 8, s = 1, c = '#ffffff') => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0, V(pos.x, pos.y + (i % 3) * 0.5 * s, pos.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 1.0 * s, life: 0.6, spread: 2.0 * s, rise: 0.4, color: c, opacity: 0.9, glow: 0.3, n: 1 }); } };
  const lookUp = (t, ph = 0) => ({ headX: -28 + Math.sin((t + ph) * 2) * 3, armLz: -6, armRz: 6, bob: Math.sin((t + ph) * 2.2) * 0.02 });
  const tumble = (o, t, t0, p0, p1, up, dur = 0.9, spin = 8) => { const u = clamp((t - t0) / dur); o.visible = t >= t0; if (!o.visible) return; o.position.lerpVectors(p0, p1, u); o.position.y += Math.sin(u * Math.PI) * up; o.rotation.set(u * spin, u * spin * 0.6, u * spin * 0.3); };
  const labelPop = (txt, bg = YEL, fg = '#16161d') => labelTex(txt, { w: Math.max(512, 90 + txt.length * 74), h: 170, bg, fg, font: '900 112px "TikTok Sans", sans-serif', border: '#16161d', radius: 40 });
  const decTex = labelPop('DEC 24', '#d62828', '#ffffff'), patTex = labelPop('PATRICK', '#7d3cff', '#ffffff'), dlTex = labelPop('DOWNLOADING…', '#3b7be2', '#ffffff'), nosTex = labelPop('NO SIGNAL', '#ef4444', '#ffffff');
  const moonTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(205,195,165,0.55)';
    [[88, 96, 26], [162, 150, 19], [118, 182, 13], [172, 82, 11], [70, 160, 9]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }); });
  const moon = (E, pos, s = 34) => { const g = glow(E, s * 2.2, '#9fb8ff', 0.45); g.position.copy(pos); const m = new T.Sprite(new T.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false })); m.scale.set(s, s, 1); m.position.copy(pos); E.add(m); m.userData.g = g; return m; };
  const ringTex = canvasTex(256, 256, (ctx) => { ctx.strokeStyle = 'rgba(120,255,170,1)'; ctx.lineWidth = 14; ctx.shadowColor = '#7dffb0'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(128, 128, 104, 0, Math.PI * 2); ctx.stroke(); });
  // expanding signal rings: deterministic in t
  const rings = (E, n = 4) => Array.from({ length: n }, () => { const sp = new T.Sprite(new T.SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.visible = false; return E.add(sp); });
  const ringsAt = (rs, t, t0, pos, { every = 0.35, life = 1.2, s0 = 1, grow = 22 } = {}) => rs.forEach((sp, i) => { const a = t - t0 - i * every; if (a < 0) { sp.visible = false; return; } const u = (a % (every * rs.length)) / life; sp.visible = u < 1; if (!sp.visible) return;
    const s = s0 + grow * u; sp.scale.set(s, s, 1); sp.material.opacity = 0.9 * (1 - u); sp.position.copy(pos); });

  // ---------------- Wi-Fi icons and phone screens ----------------
  const wcache = {};
  const wtex = (n, x = false) => { const k = n + '|' + x; if (wcache[k]) return wcache[k]; const col = n >= 4 ? '#22c55e' : n >= 2 ? '#f59e0b' : '#ef4444';
    return wcache[k] = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#16161d'; ctx.stroke(); ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.lineWidth = 21; ctx.strokeStyle = (i + 2 <= n && !x) ? col : '#d5d9e0'; ctx.arc(128, 184, 40 + i * 34, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); }
      ctx.fillStyle = (n >= 1 && !x) ? col : '#d5d9e0'; ctx.beginPath(); ctx.arc(128, 184, 15, 0, Math.PI * 2); ctx.fill();
      if (x) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(66, 66); ctx.lineTo(190, 190); ctx.moveTo(190, 66); ctx.lineTo(66, 190); ctx.stroke(); } }); };
  const wifi = (E, n = 4, s = 1.1, x = false) => { const sp = sprite(E, wtex(n, x), s, s); sp.userData.s = s; sp.visible = false; return sp; };
  const setWifi = (sp, n, x = false) => { const tx = wtex(n, x); if (sp.material.map !== tx) { sp.material.map = tx; sp.material.needsUpdate = true; } };
  const popWifi = (sp, t, t0, pos, n, x = false, pulse = 0) => { if (n !== undefined) setWifi(sp, n, x); const k = clamp((t - t0) / 0.18); sp.visible = k > 0; const s = sp.userData.s * (0.3 + 0.7 * backOut(k)) * (1 + pulse); sp.scale.set(s, s, 1); if (pos) sp.position.copy(pos); return k; };
  const scache = {};
  const stex = (kind) => scache[kind] || (scache[kind] = canvasTex(160, 320, (ctx) => {
    const F = (px) => '900 ' + px + 'px "TikTok Sans", sans-serif'; ctx.textAlign = 'center';
    if (kind === 'dead') { ctx.fillStyle = '#050507'; ctx.fillRect(0, 0, 160, 320); return; }
    if (kind === 'nosig') { ctx.fillStyle = '#111318'; ctx.fillRect(0, 0, 160, 320); ctx.font = F(30); ctx.fillStyle = '#ef4444'; ctx.fillText('NO', 80, 150); ctx.fillText('SIGNAL', 80, 186); return; }
    const g = ctx.createLinearGradient(0, 0, 0, 320); const cols = { home: ['#3b5bdb', '#9b4dff'], cookie: ['#ffb347', '#ff7e5f'], bingo: ['#ff4fa3', '#9b4dff'], selfie: ['#ff6b9a', '#ffb3c7'], game: ['#22c55e', '#15803d'], load: ['#1f2937', '#111827'], full: ['#22c55e', '#3b82f6'] }[kind] || ['#3b5bdb', '#9b4dff'];
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, 160, 320);
    if (kind === 'home' || kind === 'full') { const ac = ['#ffd23f', '#ff4fa3', '#22c55e', '#3b82f6', '#f97316', '#ffffff']; for (let i = 0; i < 12; i++) { ctx.fillStyle = ac[i % 6]; ctx.fillRect(18 + (i % 3) * 46, 40 + Math.floor(i / 3) * 52, 32, 32); } }
    if (kind === 'full') { ctx.font = F(26); ctx.fillStyle = '#fff'; ctx.fillText('5 BARS!', 80, 290); }
    if (kind === 'cookie') { ctx.font = F(22); ctx.fillStyle = '#fff'; ctx.fillText('COOKIE.zip', 80, 60); ctx.fillStyle = '#fff'; ctx.fillRect(20, 150, 120, 22); ctx.fillStyle = '#22c55e'; ctx.fillRect(24, 154, 112, 14); ctx.font = F(30); ctx.fillStyle = '#fff'; ctx.fillText('100%', 80, 220); }
    if (kind === 'bingo') { for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 3 ? '#ffffff' : '#ffd23f'; ctx.fillRect(14 + (i % 4) * 34, 60 + Math.floor(i / 4) * 40, 28, 32); } ctx.font = F(28); ctx.fillStyle = '#fff'; ctx.fillText('BINGO', 80, 40); }
    if (kind === 'selfie') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(80, 270, 24, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c98d62'; ctx.fillRect(45, 70, 70, 70); ctx.fillStyle = '#1d1d24'; ctx.fillRect(40, 58, 80, 20); ctx.fillStyle = '#7d3cff'; ctx.fillRect(30, 150, 100, 60); }
    if (kind === 'game') { for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#ffd23f', '#ff4fa3', '#3b82f6'][i % 3]; ctx.fillRect(20 + (i % 3) * 42, 80 + Math.floor(i / 3) * 50, 34, 34); } ctx.font = F(24); ctx.fillStyle = '#fff'; ctx.fillText('LVL 99', 80, 50); }
    if (kind === 'load') { ctx.lineWidth = 12; ctx.strokeStyle = '#374151'; ctx.beginPath(); ctx.arc(80, 150, 36, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(80, 150, 36, -H, 0.2); ctx.stroke(); ctx.font = F(22); ctx.fillStyle = '#9ca3af'; ctx.fillText('LOADING', 80, 230); ctx.fillText('1%', 80, 260); }
  }));
  const setScr = (ph, kind) => { const m = ph.userData.screen.material, tx = stex(kind); if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } };
  const phone = (E, kind = 'home', s = 1.35) => { const p = E.add(P.phone(100)); p.scale.setScalar(s); setScr(p, kind); return p; };
  const hand = (ch, side = 1) => { ch.root.updateMatrixWorld(true); return (side > 0 ? ch.armR : ch.armL).userData.hand.getWorldPosition(new T.Vector3()); };
  const holdPhone = (ph, ch, toward, side = 1, out = 0.62) => { const v = hand(ch, side); const d = toward.clone().sub(v).normalize(); ph.position.copy(v).addScaledVector(d, out); ph.lookAt(toward); return ph; };
  const mixTo = (E, ch, k = 0.45) => E.headPos(ch).lerp(E.camera.position, k);
  const above = (E, ch, dy = 1.6) => E.headPos(ch, dy);
  const LOOK = (o = {}) => Object.assign({ armRx: -62, armRz: -8, armLz: -4, headX: 16 }, o);      // looking down at the phone in the right hand
  // little video-call faces (grandmas / Patrick selfies)
  const faceTex = (bg, skin, shirt, o = {}) => canvasTex(128, 128, (ctx) => { ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 128); ctx.lineWidth = 8; ctx.strokeStyle = '#16161d'; ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = shirt; ctx.fillRect(24, 98, 80, 26); ctx.fillStyle = skin; ctx.fillRect(36, 36, 56, 56);
    if (o.bun) { ctx.fillStyle = '#ececec'; ctx.fillRect(32, 26, 64, 16); ctx.beginPath(); ctx.arc(64, 20, 13, 0, Math.PI * 2); ctx.fill(); }
    if (o.cap) { ctx.fillStyle = '#1d1d24'; ctx.fillRect(32, 24, 64, 18); ctx.fillRect(60, 34, 44, 8); }
    ctx.fillStyle = '#16161d'; ctx.fillRect(49, 56, 8, 10); ctx.fillRect(71, 56, 8, 10);
    if (o.glasses) { ctx.lineWidth = 4; ctx.strokeRect(43, 51, 20, 18); ctx.strokeRect(65, 51, 20, 18); }
    ctx.lineWidth = 5; ctx.beginPath(); if (o.smirk) { ctx.moveTo(54, 80); ctx.quadraticCurveTo(70, 84, 80, 72); } else ctx.arc(64, 74, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); });
  const gmaTex = ['#ffd23f', '#3b82f6', '#22c55e', '#ff4fa3', '#f97316', '#a78bfa'].map((bg, i) => faceTex(bg, ['#f5d0b5', '#e8b48c', '#c98d62', '#f2c7a5'][i % 4], ['#f2a7c3', '#a78bfa', '#60a5fa', '#fca5a5'][i % 4], { bun: true, glasses: true }));
  const patFace = faceTex('#c4b5fd', '#c98d62', '#7d3cff', { cap: true, smirk: true });

  // ---------------- props ----------------
  const cookie = () => { const g = new T.Group(); const c = mesh(cyl(0.42, 0.42, 0.12, 18), mat('#d9a35b')); c.rotation.x = H; g.add(c); for (let i = 0; i < 6; i++) { const ch = mesh(sphere(0.07, 6, 5), mat('#4a2c17')); const a = i * 2.4; ch.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.06); g.add(ch); } return g; };
  const snowman = () => { const g = new T.Group(), w = mat('#ffffff'); [[1.0, 0.9], [0.72, 2.3], [0.52, 3.35]].forEach(([r, y]) => { const s = mesh(sphere(r, 16, 12), w); s.position.y = y; g.add(s); });
    for (const sx of [-1, 1]) { const e = mesh(sphere(0.07, 6, 5), mat('#111111')); e.position.set(sx * 0.18, 3.48, 0.46); g.add(e); }
    const n = P.carrot(); n.position.set(0, 3.36, 0.62); g.add(n); const hb = mesh(cyl(0.36, 0.36, 0.5, 12), mat('#1d1d24')); hb.position.y = 4.05; g.add(hb); const hr = mesh(cyl(0.55, 0.55, 0.06, 14), mat('#1d1d24')); hr.position.y = 3.82; g.add(hr);
    for (const sx of [-1, 1]) { const a = beam(V(sx * 0.6, 2.4, 0), V(sx * 1.5, 3.0, 0), 0.05, mat('#6b4423')); g.add(a); } return g; };
  const sled = (c = '#e23b3b') => { const g = new T.Group(); const b = mesh(rbox(1.1, 0.18, 2.3, 0.08), mat(c)); b.position.y = 0.34; g.add(b);
    for (const sx of [-1, 1]) { const r = mesh(box(0.08, 0.08, 2.5), mat('#c9a227')); r.position.set(sx * 0.45, 0.06, 0.05); g.add(r); const u = mesh(box(0.06, 0.3, 0.06), mat('#c9a227')); u.position.set(sx * 0.45, 0.2, 1.1); g.add(u); } return g; };
  const icicle = (s = 1) => { const g = new T.Group(); const c = mesh(cone(1.5 * s, 11 * s, 9), iceM); c.rotation.x = Math.PI; c.renderOrder = 6; g.add(c); return g; };     // tip points down, at y = -5.5 s
  const pine = () => { const g = new T.Group(); const tr = mesh(cyl(0.3, 0.38, 1.6, 8), mat('#6b4423')); tr.position.y = 0.8; g.add(tr);
    [[2.4, 3.0, 2.4], [1.9, 2.6, 4.0], [1.3, 2.2, 5.4]].forEach(([r, h, y]) => { const c = mesh(cone(r, h, 9), mat('#2f6b48')); c.position.y = y; g.add(c); const s = mesh(cone(r * 0.62, h * 0.42, 9), mat('#ffffff')); s.position.y = y + h * 0.3; g.add(s); }); return g; };
  const windowPane = () => { const g = new T.Group(); const fr = mesh(box(0.12, 1.9, 2.3), mat('#ffffff')); g.add(fr); const gl = mesh(box(0.14, 1.6, 2.0), new T.MeshStandardMaterial({ color: '#bfe3ff', emissive: '#ffd77a', emissiveIntensity: 0.25, roughness: 0.1 })); g.add(gl);
    const b1 = mesh(box(0.16, 1.6, 0.08), mat('#ffffff')); g.add(b1); const b2 = mesh(box(0.16, 0.08, 2.0), mat('#ffffff')); g.add(b2); return g; };
  // throw: wind-up then release at tr (right arm)
  const throwPose = (t, tr) => { const u = clamp((t - tr + 0.38) / 0.5), back = easeOut(clamp(u / 0.72)), fwd = easeIn(clamp((u - 0.72) / 0.22));
    return { armRx: 65 * back - 200 * fwd, armRz: -6, armLx: -45 * back + 30 * fwd, lean: -6 * back + 16 * fwd, headX: -3 }; };
  // lying in the snow, face up, feet at (x, z), head toward yaw direction
  const lie = (h, x, z, yaw) => { h.root.rotation.order = 'YXZ'; h.root.position.set(x, 0.42, z); h.root.rotation.set(-H, yaw, 0); };
  const angel = (t, ph = 0) => { const u = Math.sin((t + ph) * 9) * 0.5 + 0.5; return { armLz: -(15 + 135 * u), armRz: 15 + 135 * u, legLz: -(4 + 22 * u), legRz: 4 + 22 * u }; };
  const climb = (t) => { const s = Math.sin(t * 16); return { armLx: -165 + s * 25, armRx: -165 - s * 25, armLz: -12, armRz: 12, legLx: -35 + s * 30, legRx: -35 - s * 30 }; };

  // ---------------- Santa's sleigh ----------------
  const beard = (h) => { const b = mesh(rbox(1.18, 0.72, 0.42, 0.2), mat('#ffffff')); b.position.set(0, 0.3, 0.52); h.head.add(b); const m = mesh(rbox(0.9, 0.22, 0.2, 0.08), mat('#ffffff')); m.position.set(0, 0.6, 0.66); h.head.add(m); };
  const sleighRig = (E, s = 1) => { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(P.sleigh()); const rds = [];
    for (const [x, z] of [[4.4, -0.7], [4.4, 0.7], [6.9, -0.7], [6.9, 0.7]]) { const r = P.reindeer(); r.position.set(x, 0.1, z); r.scale.setScalar(0.78); g.add(r); rds.push(r); }
    for (const z of [-0.7, 0.7]) g.add(P.cable([1.9, 1.1, z * 0.7], [6.4, 1.3, z], { sag: 0.12, color: '#c9a227', r: 0.05 }));
    const santa = new E.Human(Object.assign({ scale: 0.72 }, SANTA)); santa.place(-0.15, 0.5, 0, H); santa.apply(E.A.sit()).setExpr('joy'); beard(santa); g.add(santa.root);
    const ps = []; for (let i = 0; i < 4; i++) { const p = P.present(['#e23b3b', '#3b7be2', '#2fae62', '#ffd23f'][i], '#ffffff', 0.55); p.position.set(-0.7 + (i % 2) * 0.5, 1.7 + Math.floor(i / 2) * 0.35, (i % 2 ? 0.45 : -0.4)); g.add(p); ps.push(p); }
    g.scale.setScalar(s); noCast(g); E.add(g); g.userData.rds = rds; g.userData.santa = santa; return g; };
  const rigRun = (g, t, rate = 1.8) => g.userData.rds.forEach((r, i) => P.gallop(r, t * rate, i * 0.13));
  // ---------------- shared staging ----------------
  const asp = (tex) => tex.image.width / tex.image.height;
  const lab = (E, tex, h) => { const sp = sprite(E, tex, h * asp(tex), h); sp.userData.h = h; sp.visible = false; return sp; };
  const popLab = (sp, t, t0, pos, t1) => { const h = sp.userData.h; popSp(sp, t, t0, h * asp(sp.material.map), h, t1); if (pos) sp.position.copy(pos); };
  const camRight = (pos, look) => V(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]).cross(V(0, 1, 0)).normalize();
  const gridPts = (C, right, n, cols, dx, dy) => { const rows = Math.ceil(n / cols); return Array.from({ length: n }, (_, i) => C.clone().addScaledVector(right, ((i % cols) - (cols - 1) / 2) * dx).add(V(0, ((rows - 1) / 2 - Math.floor(i / cols)) * dy, 0))); };
  const ROOFS = [[21, 35], [21, 20], [21, 5], [21, -10], [22, -25], [21, -40], [-21, 28], [-21, 13], [-21, -2], [-21, -17], [-21, -32]];
  const roofIcons = (E, s = 2.4) => ROOFS.map(([x, z]) => { const w = wifi(E, 4, s); w.position.set(x, 14.5, z); return w; });
  const STREET = [[-1.8, 12, TOWNFOLK(0)], [1.6, 9, WARM(1)], [-0.7, 5.5, TOWNFOLK(5)], [2.2, 2.0, WARM(3)]];
  const street = (E) => STREET.map(([x, z, c], i) => { const h = E.human(c, x, z, 0.25 * (i % 2 ? -1 : 1)); h.ph = i * 0.7; h.pp = phone(E, 'home', 1.2); h.w = wifi(E, 4, 1.8); return h; });
  const KIDSPOT = V(BR.x + 0.6, 0, BR.z - 1.8);
  const BED = V(BR.x - 4.0, 0, BR.z - 2.2);
  const REST = TOP.clone().add(V(0.5, 5.0, -0.3));                               // the icicle, stuck in the platform
  const MOON = V(TW.x + 60, 260, TW.z - 120);
  const ICDIR = MOON.clone().sub(REST).normalize(), PERP = V(-ICDIR.z, 0, ICDIR.x).normalize();
  const TH = () => S('bighuss') + 0.05;
  const icPos = (t) => { const d = Math.max(0, t - TH()); return REST.clone().addScaledVector(ICDIR, 45 * d + 20 * d * d); };   // the icicle after the huss
  const qRest = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -0.32)), qFly = new T.Quaternion().setFromUnitVectors(V(0, -1, 0), ICDIR);
  const icAim = (ic, t) => { const d = Math.max(0, t - TH()); ic.quaternion.slerpQuaternions(qRest, qFly, easeOut(clamp(d / 0.35))); if (d > 0) ic.rotateY(d * 9); };
  // a sled with its rider (the rider sits in the sled's frame; the sled faces +z)
  const rider = (E, cfg, col) => { const s = E.add(sled(col)); const h = E.human(cfg, 0, 0, 0); s.add(h.root); h.root.position.set(0, -0.13, -0.15); return { s, h }; };
  const SLED = (o = {}) => Object.assign({ legLx: -90, legRx: -90, bob: -0.95, armLx: -150, armRx: -150, armLz: -30, armRz: 30, lean: -10 }, o);
  const onHill = (s, dx, dz, yaw = -1.2) => { const y = surfY(dx, dz), y2 = surfY(dx - 0.6, dz + 0.23); s.position.set(TW.x + dx, y, TW.z + dz); s.rotation.set(0, yaw, 0); s.rotateX(Math.atan2(y - y2, 0.64)); };

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook', snow: 0.15,
      enter(E) { day(E, 0, 8); this.p = street(E); this.tw = [W('hook', 2), W('hook', 3), W('hook', 4), W('hook', 5)]; },
      update(E, lt, t) { E.camMove({ pos: [0.4, 4.2, 27], look: [0.2, 3.8, 6], fov: 50 }, { pos: [0.3, 4.0, 25.5], look: [0.2, 3.8, 6], fov: 50 }, lt / 1.28);
        this.p.forEach((h, i) => { h.setExpr('happy').apply(LOOK({ bob: Math.sin((t + h.ph) * 2.2) * 0.02 })); holdPhone(h.pp, h, E.headPos(h)); popWifi(h.w, t, this.tw[i], above(E, h, 1.5), 4); }); } },
    { at: 'hook@6', name: 'speed', snow: 0.15,
      enter(E) { day(E, 0, 6); this.h = E.human(WARM(1), 0, 6, 0); this.pp = phone(E, 'home', 1.25); this.w = wifi(E, 4, 0.9); this.t0 = W('hook', 6) + 0.02;
        this.h.apply(LOOK({ lean: -14, armRx: -80 })); holdPhone(this.pp, this.h, E.headPos(this.h)); const sp = this.pp.position.clone(), hp = E.headPos(this.h);
        for (let i = 0; i < 18; i++) E.breath(this.t0 + i * 0.07, sp, hp.clone().sub(sp).add(V(((i * 7) % 5 - 2) * 0.15, ((i * 3) % 5 - 2) * 0.12, 0)), { size: 0.12, life: 0.28, spread: 3.2, rise: 0, color: i % 2 ? '#7dd3fc' : '#ffffff', opacity: 0.9, glow: 1.4, n: 1 }); },
      update(E, lt, t) { const k = easeOut(clamp(lt / 0.3)); E.overlay.speed = 0.9 * k; E.cam([0.4, 4.6, 13.5], [0, 4.3, 6], { fov: 46, shake: 0.03 * k, t });
        this.h.setExpr('wow').apply(LOOK({ lean: -14 * k, armRx: -80, headX: 4, bob: Math.sin(t * 40) * 0.015 * k })); holdPhone(this.pp, this.h, E.headPos(this.h));
        popWifi(this.w, t, this.t0, above(E, this.h, 1.4), 4, false, 0.12 * Math.sin(t * 20)); } },
    { at: 'except1', name: 'except', snow: 0,
      enter(E) { room(E); this.k = E.human(KID, KIDSPOT.x, KIDSPOT.z, 0); this.pp = phone(E, 'load', 1.2); this.w = wifi(E, 1, 0.9); },
      update(E, lt, t) { E.camMove({ pos: [BR.x + 0.9, 4.6, BR.z + 7.6], look: [BR.x + 0.6, 4.2, BR.z - 1.8], fov: 46 }, { pos: [BR.x + 0.8, 4.4, BR.z + 6.0], look: [BR.x + 0.6, 4.2, BR.z - 1.8], fov: 46 }, lt / 0.81, easeOut);
        this.k.setExpr('unimpressed').apply(LOOK()); holdPhone(this.pp, this.k, mixTo(E, this.k, 0.35)); popWifi(this.w, t, S('except1') + 0.1, above(E, this.k, 1.4), 1); } },
    { at: 'huss1', name: 'kid-huss', snow: 0,
      enter(E) { room(E); this.k = E.human(KID, KIDSPOT.x, KIDSPOT.z, 0.35); this.pp = phone(E, 'load', 1.2); this.w = wifi(E, 1, 0.9); this.ts = E.hussTimes('huss1');
        this.ts.forEach(t0 => puff(E, this.k, t0, { turn: -0.7, size: 0.4 })); },
      update(E, lt, t) { E.cam([BR.x + 3.6, 4.6, BR.z + 6.6], [BR.x + 0.4, 4.2, BR.z - 1.8], { fov: 48 }); const k = hussAt(this.ts, t);
        this.k.setExpr(k > 0.05 ? 'huss' : 'determined').apply(Object.assign(hussPose(k), { armRx: -70, armRz: -8 })); holdPhone(this.pp, this.k, mixTo(E, this.k, 0.35)); punchAt(E, t, this.ts);
        popWifi(this.w, t, S('huss1') - 1, above(E, this.k, 1.4), k > 0.3 ? 2 : 1, false, 0.25 * k); } },

    // ================= TOWNSFOLK =================
    { at: 'baker', name: 'baker', snow: 0.15,
      enter(E) { day(E, 15, 6); this.h = E.human(BAKER, 14.8, 6.0, -H); this.pp = phone(E, 'cookie', 1.25); this.lb = lab(E, dlTex, 0.55); },
      update(E, lt, t) { E.camMove({ pos: [7.8, 4.7, 11.2], look: [14.8, 4.0, 6.0], fov: 48 }, { pos: [8.4, 4.6, 10.6], look: [14.8, 4.0, 6.0], fov: 48 }, lt / 1.36);
        this.h.setExpr('happy').apply(LOOK()); holdPhone(this.pp, this.h, mixTo(E, this.h, 0.4)); popLab(this.lb, t, W('baker', 2), above(E, this.h, 1.6)); } },
    { at: 'baker@4', name: 'cookie', snow: 0.15,
      enter(E) { day(E, 15, 6); this.h = E.human(BAKER, 14.8, 6.0, -H); this.pp = phone(E, 'cookie', 1.25); this.c = E.add(cookie()); this.t0 = W('baker', 4) + 0.05; },
      update(E, lt, t) { E.cam([9.4, 4.6, 9.8], [14.7, 4.1, 6.4], { fov: 44 }); const k = clamp((t - this.t0) / 0.3);
        this.h.setExpr(k > 0.2 ? 'wow' : 'happy').apply(LOOK({ armLx: -60 * k, armLz: 10 * k })); holdPhone(this.pp, this.h, mixTo(E, this.h, 0.4));
        const hp = E.headPos(this.h), from = this.pp.position.clone(), to = hp.clone().add(V(-0.4, -0.3, 1.5)); this.c.visible = k > 0; this.c.position.lerpVectors(from, to, easeOut(k)); this.c.position.y += Math.sin(k * Math.PI) * 0.6;
        this.c.scale.setScalar(0.95 * backOut(clamp(k * 1.4)) + 0.01); this.c.lookAt(E.camera.position); this.c.rotateZ(t * 3); } },
    { at: 'grandma', name: 'grandma', snow: 0.15,
      enter(E) { day(E, -12, 13); const c = E.add(P.couch('#6b8f71')); c.position.set(-13.6, 0, 13); c.rotation.y = H;
        this.h = E.human(GRANDMA, -13.5, 13, H); this.pp = phone(E, 'bingo', 1.25);
        const cp = [-5.0, 5.0, 16.8], cl = [-13.0, 4.0, 13.0]; this.cp = cp; this.cl = cl;
        this.f = gridPts(V(-11.8, 5.9, 13.6), camRight(cp, cl), 12, 4, 0.78, 0.78).map((p, i) => { const sp = sprite(E, gmaTex[i % 6], 0.7, 0.7); sp.position.copy(p); sp.visible = false; sp.ti = W('grandma', 4) + i * 0.035; return sp; }); },
      update(E, lt, t) { E.camMove({ pos: this.cp, look: this.cl, fov: 50 }, { pos: [this.cp[0] - 0.6, this.cp[1], this.cp[2] - 0.5], look: this.cl, fov: 50 }, lt / 2.32);
        this.h.setExpr('happy').apply(Object.assign(E.A.sit(), LOOK({ legLx: -90, legRx: -90 }))); holdPhone(this.pp, this.h, mixTo(E, this.h, 0.4));
        this.f.forEach(sp => popSp(sp, t, sp.ti, 0.7, 0.7)); } },
    { at: 'grandma@7', name: 'bingo', snow: 0.15,
      enter(E) { day(E, -12, 13); const c = E.add(P.couch('#6b8f71')); c.position.set(-13.6, 0, 13); c.rotation.y = H;
        this.h = E.human(GRANDMA, -13.5, 13, H); this.pp = phone(E, 'bingo', 1.25); this.bb = bubble(E, 'BINGO!', 0.9, '#ff4fa3');
        const cp = [-5.4, 5.2, 16.6], cl = [-12.6, 4.8, 13.0]; this.cp = cp; this.cl = cl;
        this.f = gridPts(V(-11.8, 5.9, 13.6), camRight(cp, cl), 12, 4, 0.78, 0.78).map((p, i) => { const sp = sprite(E, gmaTex[i % 6], 0.7, 0.7); sp.position.copy(p); sp.ph = i * 0.37; return sp; }); },
      update(E, lt, t) { E.cam(this.cp, this.cl, { fov: 50 });
        this.h.setExpr('joy').apply(Object.assign(E.A.sit(), { armLx: -150, armRx: -150, armLz: -25, armRz: 25, legLx: -90, legRx: -90 })); holdPhone(this.pp, this.h, above(E, this.h, 2));
        this.f.forEach(sp => { const s = 0.7 * (1 + 0.25 * Math.abs(Math.sin((t + sp.ph) * 14))); sp.scale.set(s, s, 1); });
        popBub(this.bb, t, W('grandma', 7), V(-12.4, 7.7, 12.6)); } },
    { at: 'patrick', name: 'patrick', snow: 0.15,
      enter(E) { day(E, 3, 30); this.h = E.human(PATRICK, 3.0, 30, 0); this.pp = phone(E, 'selfie', 1.25); this.lb = lab(E, patTex, 0.9); this.fl = [W('patrick', 3), W('patrick', 5)]; this.fg = glow(E, 3.2, '#ffffff', 0); },
      update(E, lt, t) { E.camMove({ pos: [4.4, 5.0, 40.5], look: [3.0, 4.6, 30], fov: 46 }, { pos: [4.2, 4.9, 39.2], look: [3.0, 4.6, 30], fov: 46 }, lt / 2.55);
        const sm = Math.sin(t * 3) * 6; this.h.setExpr('smirk').apply({ armRx: -125, armRz: -14, armLz: -6, headZ: 8 + sm * 0.3, headY: -8, lean: -3 }); holdPhone(this.pp, this.h, E.headPos(this.h), 1, 0.35);
        popLab(this.lb, t, W('patrick', 0), above(E, this.h, 2.3));
        let fo = 0; for (const f of this.fl) { const d = t - f; if (d >= 0 && d < 0.1) E.overlay.flash = Math.max(E.overlay.flash || 0, 0.35 * (1 - d / 0.1)); if (d >= 0 && d < 0.2) fo = Math.max(fo, 1 - d / 0.2); }
        this.fg.position.copy(this.pp.position); this.fg.material.opacity = fo; } },
    { at: 'patrick@7', name: 'sameface', snow: 0.15,
      enter(E) { day(E, 3, 30); this.h = E.human(PATRICK, 3.0, 30, 0); this.pp = phone(E, 'selfie', 1.25); const cp = [3.6, 5.6, 42.5], cl = [3.0, 5.4, 30]; this.cp = cp; this.cl = cl;
        this.f = gridPts(V(3.0, 8.6, 31.2), camRight(cp, cl), 6, 3, 1.25, 1.25).map((p, i) => { const sp = sprite(E, patFace, 1.1, 1.1); sp.position.copy(p); sp.ti = W('patrick', 7) + i * 0.06; sp.visible = false; return sp; }); },
      update(E, lt, t) { E.cam(this.cp, this.cl, { fov: 50 });
        this.h.setExpr('smirk').apply({ armRx: -125, armRz: -14, armLz: -6, headZ: 8, headY: -8, lean: -3 }); holdPhone(this.pp, this.h, E.headPos(this.h), 1, 0.35);
        this.f.forEach(sp => popSp(sp, t, sp.ti, 1.1, 1.1)); } },
    { at: 'mine', name: 'mine', snow: 0,
      enter(E) { room(E); this.k = E.human(KID, BED.x, BED.z, 0.3); this.k.root.position.y = 1.15; this.pp = phone(E, 'load', 1.2); this.w = wifi(E, 1, 0.9); },
      update(E, lt, t) { E.camMove({ pos: [BR.x - 0.6, 5.6, BR.z + 8.8], look: [BED.x + 0.2, 6.0, BED.z], fov: 50 }, { pos: [BR.x - 0.9, 5.8, BR.z + 7.6], look: [BED.x + 0.2, 6.2, BED.z], fov: 50 }, lt / 1.12);
        this.k.setExpr('determined').apply({ armRx: -172 + Math.sin(t * 6) * 6, armRz: -6, armLz: -10, headX: -24, bob: Math.abs(Math.sin(t * 7)) * 0.05 }); const hp = hand(this.k, 1);
        this.pp.position.copy(hp).add(V(0, 0.45, 0.05)); this.pp.lookAt(E.camera.position); popWifi(this.w, t, S('mine') + 0.45, hp.clone().add(V(0, 1.6, 0)), 1); } },
    { at: 'mine@4', name: 'roof', snow: 0.5,
      enter(E) { day(E, -21, hz); this.k = E.human(KID, -21.0, hz, H); this.k.root.position.y = 10.28; this.pp = phone(E, 'load', 1.2); this.w = wifi(E, 2, 1.0); },
      update(E, lt, t) { E.cam([-7.0, 11.6, hz + 7.0], [-21.0, 14.0, hz], { fov: 50, shake: 0.02, t });
        this.k.setExpr('determined').apply({ armRx: -172, armRz: -6, armLz: -24 + Math.sin(t * 9) * 8, legLz: -8, legRz: 8, headX: -20, roll: Math.sin(t * 5) * 3 }); const hp = hand(this.k, 1);
        this.pp.position.copy(hp).add(V(0, 0.45, 0)); this.pp.lookAt(E.camera.position); popWifi(this.w, t, S('mine') + 1.15, hp.clone().add(V(0, 1.7, 0)), Math.sin(t * 13) > 0.2 ? 2 : 1); } },
    { at: 'bully', name: 'bully', snow: 0.15,
      enter(E) { day(E, -7, hz - 2); this.p = E.human(PATRICK, -4.4, hz - 3.4, faceTo(-4.4, hz - 3.4, -9.6, hz + 1.8)); },
      update(E, lt, t) { E.camMove({ pos: [-9.6, 4.4, hz + 1.8], look: [-4.4, 4.0, hz - 3.4], fov: 48 }, { pos: [-9.2, 4.4, hz + 1.4], look: [-4.4, 4.1, hz - 3.4], fov: 48 }, lt / 1.75);
        E.talk(this.p, 'bully', t, 'laugh'); this.p.apply(E.A.laughPoint(t)); } },

    // ================= OUTSIDE =================
    { at: 'outside', name: 'outside', snow: 0.25,
      enter(E) { day(E, -14, hz - 3); this.k = E.human(KID, -16.8, hz - 1.65, H); this.g = glow(E, 6, '#fff3c0', 0.6); this.g.position.set(-16.4, 3.2, hz - 1.65); },
      update(E, lt, t) { E.cam([-4.6, 3.8, hz + 2.4], [-15.0, 3.4, hz - 2.2], { fov: 48 }); const u = clamp(lt / 0.9), x = lerp(-16.8, -13.6, easeOut(u)); this.k.root.position.x = x;
        this.k.setExpr(u > 0.6 ? 'wow' : 'neutral').apply(u < 1 ? E.A.walk(t, 0, 1.1) : lookUp(t)); this.g.material.opacity = 0.6 * (1 - u); } },
    { at: 'alone', name: 'snowman', snow: 0.25,
      enter(E) { day(E, -12, hz); this.s = E.add(snowman()); this.s.position.set(-12.4, 0, hz - 2.0); this.s.rotation.y = H; this.k = E.human(KID, -13.6, hz + 0.2, H + 0.2); poof(E, V(-12.4, 0.4, hz - 2.0), S('alone') + 0.05, 6, 0.6); },
      update(E, lt, t) { E.cam([-1.5, 4.6, hz + 2.6], [-12.8, 3.4, hz - 0.8], { fov: 50 });
        this.k.setExpr('happy').apply({ armRx: -150, armRz: -30, armLz: -6, bob: Math.abs(Math.sin(t * 6)) * 0.06 }); const u = backOut(clamp(lt / 0.25)); this.s.scale.setScalar(Math.max(0.01, u)); } },
    { at: 'alone@3', name: 'sled', snow: 0.25,
      enter(E) { day(E, TW.x - 9, TW.z + 4); this.r = rider(E, KID, '#e23b3b'); },
      update(E, lt, t) { E.cam([25.5, 3.0, -27.5], [TW.x - 4, 4.2, TW.z + 2.5], { fov: 50 }); const u = clamp(lt / 0.72);
        onHill(this.r.s, lerp(-4.5, -14.5, easeIn(u)), lerp(3.0, 6.9, easeIn(u))); this.r.h.setExpr('joy').apply(SLED()); } },
    { at: 'alone@6', name: 'lonely', snow: 0.35,
      enter(E) { day(E, -6, 27); this.r = rider(E, KID, '#e23b3b'); this.r.s.position.set(-6.0, 0, 27.5); const sm = E.add(snowman()); sm.position.set(-8.4, 0, 26.0); sm.rotation.y = 0.3;
        this.ic = ROOFS.filter(([x]) => x < 0).map(([x, z]) => { const w = wifi(E, 4, 4.5); w.position.set(x, 15.5, z); return w; }); },
      update(E, lt, t) { E.camMove({ pos: [-4.0, 7.0, 42], look: [-14, 8.0, -12], fov: 50 }, { pos: [-4.0, 7.6, 44], look: [-14, 8.0, -12], fov: 50 }, lt / 0.64);
        this.r.h.setExpr('sad').apply(SLED({ armLx: -30, armRx: -30, armLz: 0, armRz: 0, lean: 6, headX: 14 })); this.ic.forEach((w, i) => popWifi(w, t, S('alone') - 1, null, 4, false, 0.06 * Math.sin(t * 6 + i))); } },

    // ================= CHRISTMAS EVE: THE ICICLE =================
    { at: 'eve', name: 'eve', snow: 0.3,
      enter(E) { night(E, 8, -10); this.lb = lab(E, decTex, 1.6); },
      update(E, lt, t) { E.camMove({ pos: [3.0, 3.4, 16], look: [26, 16, -30], fov: 50 }, { pos: [3.4, 3.6, 14.5], look: [27, 17, -31], fov: 50 }, lt / 1.12);
        TWR.lm.emissiveIntensity = Math.sin(t * 6) > 0 ? 3 : 0.3; popLab(this.lb, t, W('eve', 2), V(8.2, 9.6, 5.6)); } },
    { at: 'eve@4', name: 'icicle', snow: 0.3,
      enter(E) { night(E, TW.x, TW.z); this.ic = E.add(icicle()); this.tf = W('eve', 7);
        sparks(E, this.tf, TOP.clone().add(V(0, 0.5, 0)), 14, { spread: 3, color: '#bfe8ff' }); poof(E, TOP.clone().add(V(0, 0.3, 0)), this.tf, 8, 0.6, '#dff4ff'); },
      update(E, lt, t) { const d = t - this.tf; E.cam([TW.x - 15, TOP.y - 3, TW.z + 13], [TW.x, TOP.y + 3.5, TW.z], { fov: 50, shake: d > 0 && d < 0.4 ? 0.15 * (1 - d / 0.4) : 0, t });
        const u = clamp((t - W('eve', 4)) / (this.tf - W('eve', 4)));
        this.ic.position.copy(REST).add(V(0, 10 * (1 - easeIn(u)), 0)); this.ic.rotation.set(0, 0, d > 0 ? -0.32 : 0);
        TWR.lm.emissiveIntensity = d > 0 ? 0 : (Math.sin(t * 6) > 0 ? 3 : 0.3); } },
    { at: 'eve@10', name: 'down', snow: 0.3,
      enter(E) { night(E, 20, -20); this.ic = roofIcons(E, 4.5); this.ic.forEach((w, i) => { w.tx = W('eve', 10) + 0.1 + i * 0.06; }); this.icl = E.add(icicle()); this.icl.position.copy(REST); this.icl.rotation.z = -0.32; },
      update(E, lt, t) { E.cam([2, 30, 30], [30, 8, -36], { fov: 50 }); this.ic.forEach(w => popWifi(w, t, -1, null, 4, t > w.tx, t > w.tx && t < w.tx + 0.12 ? 0.3 : 0)); } },
    { at: 'gone', name: 'gone', snow: 0.2,
      enter(E) { night(E, 2, 20); this.h = E.human(TOWNFOLK(2), 2, 20, 0); this.pp = phone(E, 'home', 1.25); },
      update(E, lt, t) { const off = t > W('gone', 1); this.h.setExpr(off ? 'shocked' : 'happy').apply(LOOK({ armRx: -80, headX: off ? 0 : 12 }));
        const ph = hand(this.h, 1).add(V(0, 0.35, 0.15)), mid = ph.clone().lerp(E.headPos(this.h), 0.45); E.cam([mid.x + 0.2, mid.y + 0.3, mid.z + 4.4], [mid.x, mid.y, mid.z], { fov: 44 });
        this.pp.position.copy(ph); this.pp.lookAt(E.camera.position); setScr(this.pp, off ? 'nosig' : 'home'); } },
    { at: 'gone@2', name: 'game', snow: 0.2,
      enter(E) { night(E, 6, 46); const c = E.add(P.couch('#3b5bdb')); c.position.set(6.4, 0, 46); c.rotation.y = Math.PI; this.h = E.human(TOWNFOLK(4), 6.4, 46, Math.PI); this.pp = phone(E, 'game', 1.3); },
      update(E, lt, t) { const off = t > W('gone', 3) + 0.05; E.cam([6.2, 3.9, 38.6], [6.4, 3.0, 45.8], { fov: 48, shake: off ? 0.03 : 0, t });
        this.h.setExpr(off ? 'shocked' : 'determined').apply(Object.assign(E.A.sit(), off ? { armLx: -150, armRx: -150, armLz: -25, armRz: 25, lean: -8 } : { armLx: -70, armRx: -70, armLz: 20, armRz: -20, headX: 14 }));
        if (off) { this.pp.position.copy(hand(this.h, 1)).add(V(0, 0.35, 0)); this.pp.rotation.set(0.3, 0, 0.4); } else { holdPhone(this.pp, this.h, E.headPos(this.h), 1, 0.5); this.pp.lookAt(E.camera.position); this.pp.rotateZ(H); }
        setScr(this.pp, off ? 'dead' : 'game'); } },
    { at: 'gone@4', name: 'gone2', snow: 0.2,
      enter(E) { night(E, 0, 8); this.p = street(E); },
      update(E, lt, t) { E.camMove({ pos: [0.3, 4.2, 29.2], look: [0.2, 3.7, 6], fov: 50 }, { pos: [0.3, 4.4, 31.5], look: [0.2, 3.7, 6], fov: 50 }, lt / 0.6);
        this.p.forEach((h, i) => { h.setExpr(i % 2 ? 'shocked' : 'sad').apply(LOOK({ headX: 4 })); holdPhone(h.pp, h, E.headPos(h)); setScr(h.pp, 'dead'); popWifi(h.w, t, -1, above(E, h, 1.5), 4, true); }); } },
    { at: 'swipe', name: 'swipe', snow: 0.2,
      enter(E) { night(E, 15, 3); const w = E.add(windowPane()); w.position.set(16.42, 3.7, 2.4); this.h = E.human(GRANDMA, 15.0, 2.4, H - 0.7); },
      update(E, lt, t) { E.cam([8.6, 5.0, 10.8], [15.6, 3.8, 2.6], { fov: 46 }); const s = Math.sin(t * 10); this.h.setExpr('squint').apply({ armRx: -100, armRz: -12 + s * 28, armLz: -4, headX: -4, lean: 4 }); } },
    { at: 'like', name: 'like', snow: 0.2,
      enter(E) { night(E, 5, 30); const pn = E.add(pine()); pn.position.set(6.4, 0, 29.2); this.h = E.human(PATRICK, 3.6, 30.0, faceTo(3.6, 30.0, 6.4, 29.2)); this.lb = lab(E, patTex, 0.9);
        this.td = W('like', 5) + 0.12; this.cap = E.add(mesh(sphere(0.75, 12, 10), mat('#ffffff'))); this.cap.scale.set(1.2, 0.6, 1.2); this.cap.visible = false; poof(E, V(3.6, 6.2, 30.0), this.td, 8, 0.8); this.taps = [W('like', 3), W('like', 4) + 0.04]; },
      update(E, lt, t) { E.cam([10.0, 4.8, 37.5], [5.0, 4.2, 29.8], { fov: 48 }); const tap = this.taps.reduce((a, x) => Math.max(a, t > x && t < x + 0.12 ? 1 - (t - x) / 0.12 : 0), 0), hit = t > this.td;
        this.h.setExpr(hit ? 'shocked' : 'smirk').apply(hit ? { armLz: -30, armRz: 30, bob: -0.05 } : { armRx: -88 + 14 * tap, armRz: 4, armLz: -4, lean: 4 * tap });
        popLab(this.lb, t, W('like', 0), above(E, this.h, 2.2), this.taps[0]); this.cap.visible = hit; if (hit) this.cap.position.copy(E.headPos(this.h, 0.75)); } },
    { at: 'mayorq', name: 'mayorq', snow: 0.2,
      enter(E) { night(E, 1.5, 56); this.m = E.human(MAYOR, 1.5, 56, Math.PI); this.pp = phone(E, 'dead', 1.3); this.c = [[-1.8, 59.5, WARM(0)], [4.6, 60, TOWNFOLK(3)], [1.2, 62, BAKER]].map(([x, z, c], i) => { const h = E.human(c, x, z, Math.PI); h.ph = i * 0.6; return h; }); },
      update(E, lt, t) { E.cam([2.0, 5.0, 46.2], [1.5, 4.6, 56], { fov: 48 }); E.talk(this.m, 'mayorq', t, 'scared');
        this.m.apply({ armRx: -160 + Math.sin(t * 16) * 16, armRz: -14, armLx: -120 + Math.sin(t * 16 + 1) * 20, armLz: -20, bob: Math.abs(Math.sin(t * 16)) * 0.12 });
        this.pp.position.copy(hand(this.m, 1)).add(V(0, 0.4, 0)); this.pp.lookAt(E.camera.position); this.c.forEach(h => h.setExpr('scared').apply(E.A.shiver(t, h.ph))); } },
    { at: 'looked', name: 'looked', snow: 0.2,
      enter(E) { night(E, 1.5, 56); const C = V(1.5, 0, 48.5); this.C = C;
        this.c = [[MAYOR, -1.3, 6.8], [GRANDMA, 0.3, 7.4], [PATRICK, 1.9, 6.9], [BAKER, -2.6, 9.4], [WARM(2), 3.0, 9.8], [TOWNFOLK(5), 0.6, 10.8]].map(([cfg, dx, dz], i) => { const h = E.human(cfg, C.x + dx, C.z + dz, 0); h.r0 = [0.8, -0.9, 1.0, -0.7, 0.9, 0.4][i]; h.ph = i * 0.3; return h; }); },
      update(E, lt, t) { E.cam([this.C.x, 2.9, this.C.z - 3], [this.C.x, 3.8, this.C.z + 8], { fov: 60 }); const u = easeOut(clamp(lt / 0.35));
        this.c.forEach(h => { const p = h.root.position; h.root.rotation.y = lerp(h.r0, faceTo(p.x, p.z, this.C.x, this.C.z), u); h.setExpr('wow').apply(Object.assign(E.A.idle(t, h.ph), { headX: 10 })); }); } },
    { at: 'only', name: 'only', snow: 0.2,
      enter(E) { night(E, 1.5, 48); this.k = E.human(KID, 1.5, 47.6, 0); this.g = glow(E, 9, GOLD, 0.55); this.g.position.set(1.5, 3.6, 46.2); sparks(E, S('only') + 0.3, V(1.5, 4.5, 47.6), 10, { color: GOLD, spread: 2.2 }); this.c = []; },
      update(E, lt, t) { E.camMove({ pos: [2.0, 1.5, 57.0], look: [1.5, 4.6, 47.6], fov: 50 }, { pos: [1.9, 1.6, 55.6], look: [1.5, 4.6, 47.6], fov: 50 }, lt / 1.78);
        this.k.setExpr('smirk').apply({ armLz: 22, armRz: -22, armLx: -10, armRx: -10, headX: -4 }); this.c.forEach((h, i) => h.setExpr('wow').apply(E.A.idle(t, i))); } },
    { at: 'showed', name: 'showed', snow: 0.2,
      enter(E) { night(E, 1.5, 51); this.k = E.human(KID, 1.5, 49.4, 0); this.c = [[-0.6, 52.4, WARM(0)], [2.8, 52.8, TOWNFOLK(3)], [0.8, 54.2, GRANDMA], [3.6, 54.6, MAYOR]].map(([x, z, c], i) => { const h = E.human(c, x, z, Math.PI); h.ph = i * 0.5; return h; }); },
      update(E, lt, t) { E.cam([-14, 4.8, 51.4], [1.5, 3.4, 51.4], { fov: 50 }); const u = clamp((lt - 0.2) / 0.3);
        this.k.setExpr('joy').apply(Object.assign(E.A.wave(t), { armRx: -60 - 40 * Math.abs(Math.sin(t * 9)), armRz: 10 }));
        this.c.forEach(h => h.setExpr(u > 0.5 ? 'joy' : 'wow').apply(u > 0.5 ? E.A.cheer(t, h.ph) : E.A.idle(t, h.ph))); } },
    { at: 'showed@4', name: 'fights', snow: 0.25,
      enter(E) { night(E, 1.5, 60); const P0 = [[-0.8, 56.0, WARM(1)], [3.6, 62.6, TOWNFOLK(2)], [-0.6, 63.4, MAYOR], [4.0, 56.6, GRANDMA]];
        this.a = P0.map(([x, z, c], i) => { const [tx, tz] = P0[(i + 1) % 4]; const h = E.human(c, x, z, faceTo(x, z, tx, tz)); h.tr = W('showed', 4) + 0.12 + i * 0.16; return h; });
        this.b = this.a.map(() => E.add(P.snowball())); this.a.forEach((h, i) => poof(E, E.headPos(this.a[(i + 1) % 4]), h.tr + 0.45, 5, 0.4)); },
      update(E, lt, t) { E.cam([1.6, 8.0, 42], [1.6, 2.4, 60], { fov: 50 });
        this.a.forEach((h, i) => { h.setExpr(t > this.a[(i + 3) % 4].tr + 0.45 ? 'laugh' : 'determined').apply(throwPose(t, h.tr)); const b = this.b[i], u = clamp((t - h.tr) / 0.45);
          b.visible = u > 0 && u < 1; b.position.lerpVectors(hand(h, 1), E.headPos(this.a[(i + 1) % 4]), u); b.position.y += Math.sin(u * Math.PI) * 1.4; }); } },
    { at: 'showed@6', name: 'angels', snow: 0.25,
      enter(E) { night(E, 1.5, 60); this.g = E.human(GRANDMA, 0, 0, 0); lie(this.g, 0.4, 58.4, Math.PI); this.m = E.human(MAYOR, 0, 0, 0); lie(this.m, 3.2, 58.2, Math.PI); },
      update(E, lt, t) { E.cam([1.8, 14, 56], [1.8, 0.4, 60.2], { fov: 50 }); this.g.setExpr('laugh').apply(angel(t)); this.m.setExpr('joy').apply(angel(t, 0.4)); } },
    { at: 'showed@8', name: 'sledding', snow: 0.25,
      enter(E) { night(E, TW.x - 9, TW.z + 4); this.r = [[TOWNFOLK(0), '#3b7be2', 0], [WARM(2), '#2fae62', 0.15], [PATRICK, '#ffd23f', 0.3]].map(([c, col, d], i) => Object.assign(rider(E, c, col), { d, z: 0.5 + i * 3.0 })); },
      update(E, lt, t) { E.cam([43.2, 5.6, -23.0], [36.5, 4.0, -41.5], { fov: 50 });
        this.r.forEach(({ s, h, d, z }) => { const u = clamp((lt - d) / 0.5); onHill(s, lerp(-4.5, -14.5, easeIn(u)), z + 3.6 * easeIn(u)); h.setExpr('joy').apply(SLED()); }); } },
    { at: 'best', name: 'best', snow: 0.25,
      enter(E) { night(E, 0, 58); this.k = E.human(KID, 0.4, 55.0, Math.PI); this.c = [[-3.2, 56.6, GRANDMA], [3.6, 56.4, MAYOR], [-1.4, 58.6, PATRICK], [2.2, 59.0, BAKER], [-5.0, 59.6, WARM(1)], [5.4, 60.0, TOWNFOLK(2)]].map(([x, z, c], i) => { const h = E.human(c, x, z, Math.PI + (i % 2 ? 0.3 : -0.3)); h.ph = i * 0.4; return h; });
        sparks(E, S('best') + 0.1, V(-2, 7, 58), 10, { color: GOLD, spread: 3 }); sparks(E, S('best') + 0.45, V(3, 7.5, 59), 10, { color: '#ff4fa3', spread: 3 }); },
      update(E, lt, t) { E.camMove({ pos: [1.4, 4.0, 45.0], look: [0, 4.4, 57], fov: 52 }, { pos: [1.2, 4.4, 43.8], look: [0, 4.6, 57], fov: 52 }, lt / 1.28);
        this.k.setExpr('joy').apply(E.A.cheer(t, 0)); this.c.forEach(h => h.setExpr('joy').apply(E.A.cheer(t, h.ph))); } },

    // ================= SANTA IS LOST =================
    { at: 'santa', name: 'santa', snow: 0.2,
      enter(E) { night(E, 0, -20); moon(E, V(-70, 90, -190), 46); this.s = sleighRig(E, 1.2); this.pp = phone(E, 'nosig', 1.0); this.w = wifi(E, 4, 1.3, true); },
      update(E, lt, t) { const p = V(lerp(-14, 6, lt / 1.6), 40 + Math.sin(t * 2.5) * 0.4, -20); this.s.position.copy(p); this.s.rotation.set(0, 0, 0.04); this.s.updateMatrixWorld(true); rigRun(this.s, t, 1.2);
        E.cam([p.x + 6.5, p.y + 3.4, p.z + 8.5], [p.x + 0.2, p.y + 2.6, p.z], { fov: 48 }); const sa = this.s.userData.santa;
        sa.setExpr(t > W('santa', 5) ? 'squint' : 'neutral').apply(Object.assign(E.A.sit(), { armRx: -95, armRz: -10, headX: 6 })); holdPhone(this.pp, sa, E.headPos(sa), 1, 0.35);
        popWifi(this.w, t, W('santa', 5), E.headPos(sa, 1.6), 4, true); } },
    { at: 'santa@6', name: 'lost', snow: 0.2,
      enter(E) { night(E, 0, -20); moon(E, V(-70, 90, -190), 46); this.s = sleighRig(E, 1.2); this.bb = bubble(E, '???', 0.9, '#d62828'); },
      update(E, lt, t) { E.cam([0, 52, 2], [0, 40, -20], { fov: 54 }); const a = 1.6 + lt * 2.6, p = V(Math.cos(a) * 3.5, 40, -20 + Math.sin(a) * 3.5); this.s.position.copy(p);
        this.s.rotation.set(0, yawTo(0, 0, -Math.sin(a), Math.cos(a)), -0.25); this.s.updateMatrixWorld(true); rigRun(this.s, t, 1.4);
        const sa = this.s.userData.santa; sa.setExpr('squint').apply(Object.assign(E.A.sit(), E.A.shrug(t))); popBub(this.bb, t, W('santa', 6), E.headPos(sa, 1.4)); } },

    // ================= THE CLIMB AND THE BIG HUSS =================
    { at: 'breath', name: 'climb', snow: 0.25,
      enter(E) { night(E, TW.x, TW.z); this.k = E.human(KID, 0, 0, H); this.ic = E.add(icicle()); this.ic.position.copy(REST); this.ic.rotation.z = -0.32; },
      update(E, lt, t) { const u = easeInOut(clamp(lt / 1.0)), y = lerp(TB + 0.5, TB + TWH - 3.2, u), w = lerp(3.0, 0.8, (y - TB) / TWH);
        E.cam([TW.x - 13, TB + 1 + y * 0.35, TW.z + 7], [TW.x - 1, y + 2.2, TW.z], { fov: 52 }); this.k.root.position.set(TW.x - w - 0.55, y, TW.z + 0.2); this.k.setExpr('determined').apply(climb(t)); } },
    { at: 'breath@5', name: 'inhale', snow: 0.25,
      enter(E) { night(E, TW.x, TW.z); this.k = E.human(KID, TW.x - 0.9, TW.z + 0.7, faceTo(TW.x - 0.9, TW.z + 0.7, TW.x + 0.5, TW.z - 0.3)); this.k.root.position.y = TOP.y + 0.15;
        this.ic = E.add(icicle()); this.ic.position.copy(REST); this.ic.rotation.z = -0.32;
        this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k), t0 = W('breath', 5);
        for (let i = 0; i < 18; i++) { const a = i * 2.4, p = V(m.x - 2.6 + Math.sin(a) * 1.2, m.y + 0.5 + Math.cos(a * 1.3) * 1.3, m.z + 2.6 + Math.cos(a) * 1.0); E.breath(t0 + 0.1 + i * 0.08, p, m.clone().sub(p), { color: '#ffffff', size: 0.22, life: 0.5, spread: 1, rise: 0, opacity: 0.45, glow: 0.4, n: 2 }); } },
      update(E, lt, t) { E.camMove({ pos: [TW.x + 7.6, TOP.y + 3.8, TW.z + 4.3], look: [TW.x - 0.6, TOP.y + 4.0, TW.z + 0.4], fov: 50 }, { pos: [TW.x + 6.6, TOP.y + 3.8, TW.z + 3.8], look: [TW.x - 0.6, TOP.y + 4.1, TW.z + 0.4], fov: 50 }, lt / 1.75);
        const k = clamp((t - W('breath', 8)) / 0.85); this.k.setExpr(k > 0 ? 'strain' : 'determined').apply({ lean: -6 * k, armLx: -20, armRx: -20, armLz: -30 * k, armRz: 30 * k, headX: -10 * k }); inflate(this.k, easeOut(k));
        E.overlay.speed = 0.25 + 0.5 * k; } },
    { at: 'bighuss', name: 'big-huss', snow: 0.25,
      enter(E) { night(E, TW.x, TW.z); this.k = E.human(KID, TW.x - 0.9, TW.z + 0.7, faceTo(TW.x - 0.9, TW.z + 0.7, TW.x + 0.5, TW.z - 0.3)); this.k.root.position.y = TOP.y + 0.15; this.ic = E.add(icicle()); this.th = S('bighuss') + 0.03; this.rs = rings(E, 3);
        this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k), dir = V(TW.x + 0.5, 0, TW.z - 0.3).sub(V(m.x, 0, m.z)).normalize();
        for (let i = 0; i < 24; i++) { const a = i * 2.39996, r = 0.08 + (i % 5) * 0.05; const d = dir.clone().add(V(Math.cos(a) * r, 0.35 + Math.sin(a) * r, Math.sin(a) * r)).normalize();
          E.breath(this.th + i * 0.012, m, d, { size: 0.9 + (i % 4) * 0.3, life: 0.8, spread: 10 * (0.7 + (i % 7) * 0.05), rise: 0, color: '#ffffff', opacity: 0.85, glow: 0.6, n: 1 }); }
        poof(E, TOP.clone().add(V(0, 0.4, 0)), this.th + 0.05, 10, 0.9, '#dff4ff'); },
      update(E, lt, t) { const d = Math.max(0, t - this.th); E.cam([TW.x + 9.0, TOP.y + 2.4, TW.z + 6.0], [TW.x + 0.2, TOP.y + 5.0, TW.z + 0.2], { fov: 56, shake: Math.max(0, 0.16 - d * 0.14), t });
        this.k.setExpr('huss').apply({ lean: 14, armRx: -40, armLx: -40, armLz: -30, armRz: 30, headX: -8 }); inflate(this.k, 1 - easeOut(clamp(d / 0.25)));
        this.ic.position.copy(icPos(t)); icAim(this.ic, t); ringsAt(this.rs, t, this.th, TOP.clone().add(V(0, 2.5, 0)), { every: 0.25, life: 0.75, s0: 2, grow: 26 });
        E.overlay.flash = Math.max(0, 0.85 - d * 5); E.overlay.zoomPunch = Math.max(0, 0.08 - d * 0.3); } },
    { at: 'bighuss', offset: 1.25, name: 'skyward', snow: 0.2,
      enter(E) { night(E, TW.x, TW.z); this.ic = E.add(icicle()); this.m = moon(E, MOON, 60); },
      update(E, lt, t) { const p = icPos(t); this.ic.position.copy(p); icAim(this.ic, t); const C = REST.clone().addScaledVector(ICDIR, 130).addScaledVector(PERP, 16);
        E.cam([C.x, C.y, C.z], [p.x, p.y, p.z], { fov: 54 }); } },
    { at: 'back', name: 'moon', snow: 0,
      enter(E) { night(E, 0, 0); this.ic = E.add(icicle(1.4)); this.tm = W('back', 5); this.cp = [MOON.x, MOON.y - 8, MOON.z + 140]; this.m = moon(E, MOON, 60);
        sparks(E, this.tm, MOON.clone().add(V(-4, -8, 6)), 12, { color: '#fff6d8', spread: 3 }); },
      update(E, lt, t) { E.cam(this.cp, [MOON.x, MOON.y - 4, MOON.z], { fov: 50 }); const u = clamp((t - S('back')) / (this.tm - S('back'))), hit = MOON.clone().add(V(-5, -9, 8)), from = MOON.clone().add(V(-50, -130, 60));
        this.ic.position.lerpVectors(from, hit, u); this.ic.lookAt(hit.clone().add(V(8, 20, -10))); this.ic.rotateX(-H);
        const d = t - this.tm, wob = d > 0 ? Math.sin(d * 30) * 0.12 * Math.max(0, 1 - d * 2) : 0; this.m.material.rotation = wob; } },
    { at: 'back@6', name: 'wifiback', snow: 0.15,
      enter(E) { night(E, 20, -20); this.ic = roofIcons(E, 4.5); this.tb = W('back', 6); this.ic.forEach((w, i) => { w.tx = this.tb + 0.25 + i * 0.06; }); this.rs = rings(E, 4); },
      update(E, lt, t) { E.cam([2, 30, 30], [30, 8, -36], { fov: 50 }); TWR.lm.emissiveIntensity = 3.4;
        this.ic.forEach(w => popWifi(w, t, -1, null, t > w.tx ? 4 : 0, t <= w.tx, t > w.tx && t < w.tx + 0.15 ? 0.35 : 0));
        ringsAt(this.rs, t, this.tb, TOP.clone().add(V(0, 4, 0)), { every: 0.3, life: 1.2, s0: 4, grow: 90 }); } },
    { at: 'turns', name: 'signal', snow: 0.15,
      enter(E) { night(E, TW.x, TW.z); this.k = E.human(KID, TW.x - 0.4, TW.z + 0.6, faceTo(TW.x - 0.4, TW.z + 0.6, TW.x - 8, TW.z + 8)); this.k.root.position.y = TOP.y + 0.15; this.rs = rings(E, 4);
        this.g = glow(E, 7, '#7dffb0', 0.45); this.s = sleighRig(E, 1.0); this.w = wifi(E, 4, 1.1); sparks(E, W('turns', 5), V(TW.x - 0.4, TOP.y + 4.2, TW.z + 0.6), 10, { color: '#7dffb0', spread: 2 }); },
      update(E, lt, t) { E.camMove({ pos: [TW.x - 7.0, TOP.y + 2.2, TW.z + 7.4], look: [TW.x - 0.6, TOP.y + 4.6, TW.z - 1], fov: 54 }, { pos: [TW.x - 8.5, TOP.y + 2.0, TW.z + 9.0], look: [TW.x - 0.6, TOP.y + 4.8, TW.z - 1], fov: 54 }, lt / 2.39);
        this.k.setExpr('joy').apply({ armLx: -165, armRx: -165, armLz: -20, armRz: 20, bob: Math.abs(Math.sin(t * 5)) * 0.05 });
        const hp = E.headPos(this.k); ringsAt(this.rs, t, S('turns'), hp, { every: 0.3, life: 1.2, s0: 1.5, grow: 16 }); this.g.position.copy(hp);
        const u = clamp((lt - 0.9) / 1.4), sp = V(lerp(30, 80, u), 40 + Math.sin(t * 2) * 0.4, TW.z - 16); this.s.position.copy(sp); this.s.rotation.set(0, 0, 0.05); this.s.updateMatrixWorld(true); rigRun(this.s, t, 1.4);
        this.s.userData.santa.setExpr('joy').apply(Object.assign(E.A.sit(), E.A.wave(t))); popWifi(this.w, t, S('turns') + 0.9, sp.clone().add(V(0, 4.2, 0)), 4); } },

    // ================= NOW =================
    { at: 'now', name: 'now', snow: 0.15,
      enter(E) { day(E, 1.5, 58); const sm = E.add(snowman()); sm.position.set(4.6, 0, 55.2); sm.rotation.y = -0.3;
        const P0 = [[-1.6, 55.0, WARM(1)], [3.8, 60.4, TOWNFOLK(2)], [-0.6, 61.8, MAYOR]];
        this.a = P0.map(([x, z, c], i) => { const [tx, tz] = P0[(i + 1) % 3]; const h = E.human(c, x, z, faceTo(x, z, tx, tz)); h.tr = S('now') + 0.25 + i * 0.4; return h; });
        this.b = this.a.map(() => E.add(P.snowball())); this.gm = E.human(GRANDMA, 0, 0, 0); lie(this.gm, 1.6, 57.2, Math.PI * 0.5); },
      update(E, lt, t) { E.camMove({ pos: [1.4, 9.0, 38], look: [1.2, 2.2, 58], fov: 50 }, { pos: [1.4, 8.6, 39.5], look: [1.2, 2.2, 58], fov: 50 }, lt / 1.72);
        this.a.forEach((h, i) => { h.setExpr('laugh').apply(throwPose(t, h.tr)); const b = this.b[i], tg = this.a[(i + 1) % 3], u = clamp((t - h.tr) / 0.45); b.visible = u > 0 && u < 1; b.position.lerpVectors(hand(h, 1), E.headPos(tg), u); b.position.y += Math.sin(u * Math.PI) * 1.3; });
        this.gm.setExpr('laugh').apply(angel(t)); } },
    { at: 'except3', name: 'except3', snow: 0,
      enter(E) { room(E); this.k = E.human(KID, BR.x - 4.0, BR.z - 2.0, 0.25); this.k.root.position.y = 0.2; this.pp = phone(E, 'full', 1.2); },
      update(E, lt, t) { E.camMove({ pos: [BR.x - 1.4, 4.8, BR.z + 6.2], look: [BR.x - 3.9, 3.6, BR.z - 2.0], fov: 48 }, { pos: [BR.x - 1.8, 4.6, BR.z + 5.0], look: [BR.x - 3.9, 3.6, BR.z - 2.0], fov: 48 }, lt / 0.8);
        this.k.setExpr('smirk').apply(Object.assign(E.A.sit(), LOOK({ legLx: -90, legRx: -90 }))); holdPhone(this.pp, this.k, mixTo(E, this.k, 0.4)); } },
    { at: 'final', name: 'final', snow: 0,
      enter(E) { room(E); this.k = E.human(KID, BR.x - 4.0, BR.z - 2.0, 0.25); this.k.root.position.y = 0.2; this.pp = phone(E, 'full', 1.2); this.w = wifi(E, 4, 1.5); this.t0 = W('final', 1);
        sparks(E, this.t0 + 0.05, V(BR.x - 3.8, 6.0, BR.z - 1.6), 12, { color: '#7dffb0', spread: 2.4 }); },
      update(E, lt, t) { E.cam([BR.x - 2.0, 5.0, BR.z + 5.4], [BR.x - 3.9, 4.8, BR.z - 2.0], { fov: 48 });
        this.k.setExpr('joy').apply(Object.assign(E.A.sit(), LOOK({ legLx: -90, legRx: -90, headX: 4 }))); holdPhone(this.pp, this.k, mixTo(E, this.k, 0.4));
        popWifi(this.w, t, this.t0, above(E, this.k, 1.9), 4, false, 0.08 * Math.sin(t * 10)); } },
    { at: 'huss3', name: 'final-huss', snow: 0,
      enter(E) { room(E); this.k = E.human(KID, BR.x - 4.0, BR.z - 2.0, 0.25); this.k.root.position.y = 0.2; this.pp = phone(E, 'full', 1.2); this.w = wifi(E, 4, 1.5); this.ts = E.hussTimes('huss3').slice(0, 3);
        this.ts.forEach(h => puff(E, this.k, h, { turn: 0.8, size: 0.4 })); },
      update(E, lt, t) { E.cam([BR.x - 1.8, 4.9, BR.z + 5.8], [BR.x - 3.9, 4.6, BR.z - 2.0], { fov: 50 }); const k = hussAt(this.ts, t);
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(Object.assign(E.A.sit(), hussPose(k), { legLx: -90, legRx: -90, armRx: -70 })); holdPhone(this.pp, this.k, mixTo(E, this.k, 0.4)); punchAt(E, t, this.ts);
        popWifi(this.w, t, -1, above(E, this.k, 1.9), 4, false, 0.4 * k); } },
    { at: 'huss3@3', name: 'finale', snow: 0,
      enter(E) { room(E); this.k = E.human(KID, BED.x, BED.z, 0.2); this.pp = phone(E, 'full', 1.2); this.w = wifi(E, 4, 1.6); this.ts = E.hussTimes('huss3').slice(3); this.rs = rings(E, 3);
        this.ts.forEach(h => puff(E, this.k, h, { turn: 0.8, size: 0.4 })); },
      update(E, lt, t) { E.camMove({ pos: [BR.x - 1.2, 5.2, BR.z + 6.8], look: [BED.x + 0.3, 5.0, BED.z], fov: 52 }, { pos: [BR.x - 0.4, 6.4, BR.z + 9.5], look: [BED.x + 0.6, 4.6, BED.z], fov: 52 }, lt / 1.55, easeInOut);
        const k = hussAt(this.ts, t), j = Math.abs(Math.sin(lt * 7)); this.k.root.position.y = 1.15 + j * 1.2; this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(Object.assign(hussPose(k), { armLx: -160, armLz: -20, armRx: -150, legLx: -20 * j, legRx: -20 * j })); punchAt(E, t, this.ts);
        const hp = hand(this.k, 1); this.pp.position.copy(hp).add(V(0, 0.4, 0)); this.pp.lookAt(E.camera.position); popWifi(this.w, t, -1, above(E, this.k, 1.9), 4, false, 0.4 * k);
        ringsAt(this.rs, t, W('huss3', 3), above(E, this.k, 1.9), { every: 0.3, life: 0.9, s0: 1.5, grow: 9 }); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E, s) => { E.envName = null; const t0 = (s && s._start) || 0, off = t0 > W('eve', 7) && t0 < W('back', 6) - 0.01, green = t0 >= W('back', 6) - 0.01;
    TWR.lm.color.set(green ? '#22ff77' : '#ff3b3b'); TWR.lm.emissive.set(green ? '#22ff77' : '#ff2020'); TWR.lm.emissiveIntensity = off ? 0 : green ? 3.4 : 2.4; };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2, ss || this); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.05 }, { at: 'hook@2', sfx: 'sparkle' }, { at: 'hook@4', sfx: 'sparkle' }, { at: 'hook@6', sfx: 'whoosh' }, { at: 'hook@6', sfx: 'wind', offset: 0.05 },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'crickets', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'baker', music: 'party' }, { at: 'baker@2', sfx: 'sparkle' }, { at: 'baker@4', sfx: 'plops', offset: 0.05 }, { at: 'baker@4', sfx: 'sparkle', offset: 0.1 },
  { at: 'grandma@4', sfx: 'plops' }, { at: 'grandma@7', sfx: 'bell' }, { at: 'grandma@7', sfx: 'cheer', offset: 0.05 },
  { at: 'patrick', sfx: 'whoosh', offset: 0.05 }, { at: 'patrick@3', sfx: 'zap' }, { at: 'patrick@5', sfx: 'zap' }, { at: 'patrick@7', sfx: 'plops' },
  { at: 'mine', music: 'duck' }, { at: 'mine', sfx: 'crickets', offset: 0.1 }, { at: 'mine@4', sfx: 'wind' },
  { at: 'bully', music: 'intro' }, { at: 'bully', sfx: 'chatter_s' }, { at: 'bully@8', sfx: 'boom_soft' },
  { at: 'outside', music: 'musicbox' }, { at: 'outside', sfx: 'door', offset: 0.05 }, { at: 'alone', sfx: 'plops', offset: 0.05 }, { at: 'alone@3', sfx: 'whoosh' }, { at: 'alone@6', sfx: 'wind' },
  { at: 'eve', music: 'tension' }, { at: 'eve@2', sfx: 'bell' }, { at: 'eve@7', sfx: 'whoosh', offset: -0.4 }, { at: 'eve@7', sfx: 'boom' }, { at: 'eve@7', sfx: 'zap', offset: 0.05 }, { at: 'eve@10', sfx: 'powerdown', offset: 0.1 },
  { at: 'gone@1', sfx: 'powerdown' }, { at: 'gone@3', sfx: 'powerdown', offset: 0.05 }, { at: 'gone@4', music: 'stop' }, { at: 'gone@4', sfx: 'wind' }, { at: 'gone@4', sfx: 'gasp', offset: 0.05 },
  { at: 'swipe', music: 'intro' }, { at: 'swipe@3', sfx: 'whoosh' }, { at: 'like@3', sfx: 'plops' }, { at: 'like@5', sfx: 'splat', offset: 0.12 },
  { at: 'mayorq', music: 'tension' }, { at: 'mayorq', sfx: 'panic' }, { at: 'mayorq', sfx: 'chatter_s', offset: 0.2 },
  { at: 'looked', music: 'duck' }, { at: 'looked', sfx: 'whoosh', offset: 0.02 }, { at: 'only', music: 'musicbox' }, { at: 'only', sfx: 'sparkle', offset: 0.3 },
  { at: 'showed', music: 'party' }, { at: 'showed@4', sfx: 'splat', offset: 0.57 }, { at: 'showed@4', sfx: 'splat', offset: 0.89 }, { at: 'showed@6', sfx: 'whoosh' }, { at: 'showed@8', sfx: 'whoosh' }, { at: 'showed@8', sfx: 'cheer', offset: 0.1 },
  { at: 'best', sfx: 'cheer' }, { at: 'best', sfx: 'bell', offset: 0.1 }, { at: 'best', sfx: 'sparkle', offset: 0.45 },
  { at: 'santa', music: 'tension' }, { at: 'santa', sfx: 'jingle' }, { at: 'santa@5', sfx: 'lowbatt' }, { at: 'santa@6', sfx: 'whoosh' },
  { at: 'breath', music: 'riser' }, { at: 'breath@1', sfx: 'whoosh' }, { at: 'breath@5', sfx: 'inhale', offset: 0.1 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'wind', offset: 0.1 }, { at: 'bighuss', sfx: 'whoosh', offset: 1.3 },
  { at: 'back@5', sfx: 'boom_soft' }, { at: 'back@6', music: 'triumph' }, { at: 'back@6', sfx: 'charge' }, { at: 'back@7', sfx: 'sparkle', offset: 0.2 },
  { at: 'turns', sfx: 'cheer', offset: 0.1 }, { at: 'turns@3', sfx: 'jingle' }, { at: 'turns@5', sfx: 'sparkle' },
  { at: 'now', music: 'party' }, { at: 'now', sfx: 'whoosh' }, { at: 'now', sfx: 'splat', offset: 0.7 }, { at: 'now', sfx: 'splat', offset: 1.1 },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'crickets', offset: 0.05 }, { at: 'final@1', sfx: 'sparkle' }, { at: 'final@1', sfx: 'bell', offset: 0.05 },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@3', sfx: 'whoosh', offset: 0.05 }, { at: 'huss3@5', sfx: 'cheer', offset: 0.3 },
];
