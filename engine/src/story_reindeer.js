// "In this town, every reindeer can fly. Except ours."  (Gary, the reindeer who runs)
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, mat, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ffffff' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'short', hairColor: '#3b2a1e', shoes: '#3b2a1e' };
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
  const GY = V(-13.6, 0, hz - 2.4);           // Gary's spot in the yard
  const SQ = V(1.5, 0, 56);                   // town square, in front of the hall (hall at z=75)
  const TR = V(-9.5, 0, 61.5);                // town Christmas tree
  const MT = V(0, 0, -306), MTH = 36;         // the mountain at the end of the road (and its height)
  const END = V(0, 0, -252);                  // where the road stops
  const RAMP = V(0, 0, -16);                  // Gary's training ramp (on the road, at night)
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.copy(TR); E.town.root.add(tree);
  const MTN = (() => { const g = new T.Group(); g.position.copy(MT);
    const m = mesh(cyl(4.6, 34, MTH, 11), mat('#eef4ff', { flat: true })); m.position.y = MTH / 2; g.add(m);
    for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3, r = 21 + (i % 3) * 4, y = MTH * (1 - r / 34) + 0.2; const tr = mesh(cone(1.6, 4.2, 7), mat('#2f6b48', { flat: true })); tr.position.set(Math.sin(a) * r, y + 2.1, Math.cos(a) * r); g.add(tr); }
    const hs = new T.Group(); hs.position.set(0, MTH, 0); g.add(hs);
    const hb = mesh(box(4.4, 3.2, 4.2), mat('#c0533a')); hb.position.y = 1.6; hs.add(hb);
    const rf = mesh(cone(3.7, 2.3, 4), mat('#ffffff')); rf.position.y = 4.35; rf.rotation.y = Math.PI / 4; hs.add(rf);
    const ch = mesh(box(0.8, 1.8, 0.8), mat('#7a4a3a')); ch.position.set(1.1, 4.7, -0.5); hs.add(ch);
    const win = mesh(box(1.2, 1.0, 0.06), new T.MeshStandardMaterial({ color: '#ffd36b', emissive: '#ffb02e', emissiveIntensity: 1.8 })); win.position.set(0, 1.8, 2.12); hs.add(win);
    const door = mesh(box(0.9, 1.7, 0.06), mat('#6b4423')); door.position.set(-1.4, 0.85, 2.12); hs.add(door);
    E.town.root.add(g); return { g, hs, win }; })();
  const CHIM = V(MT.x + 1.1, MT.y + MTH + 5.7, MT.z - 0.5);   // top of the mountain-house chimney
  const ROOF = V(MT.x, MT.y + MTH + 3.2, MT.z);                // where the sleigh lands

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
  const storm = (E, x = 0, z = 6, k = 1) => { night(E, x, z, k); E.fog.color.set('#4d5f8c'); E.fog.near = 14; E.fog.far = 170; E.hemi.intensity = 1.05; E.amb.intensity = 0.24; };
  const summer = (E, x = 0, z = 6) => { E.setEnv('summer-day'); town(E, 0, 1); E.focus(x, 0, z); };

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
  const yawTo = (x, z, tx, tz) => Math.atan2(-(tz - z), tx - x);        // reindeer / sleighs face +x
  const hussAt = (ts, t) => { let k = 0; for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.3) k = Math.max(k, Math.sin(d / 0.3 * Math.PI)); } return k; };
  const hussPose = (k) => ({ lean: 8 * k, armLx: -30 - 50 * k, armRx: -30 - 50 * k, armLz: 20, armRz: -20, headX: -6 * k, bob: -0.1 * k });
  const punchAt = (E, t, ts, a = 0.05) => { for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.18) E.overlay.zoomPunch = Math.max(E.overlay.zoomPunch || 0, a * (1 - d / 0.18)); } };
  const inflate = (h, k) => h.body.scale.set(1 + 0.55 * k, 1 + 0.25 * k, 1 + 0.55 * k);
  const poof = (E, pos, t0, n = 8, s = 1, c = '#ffffff') => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0, V(pos.x, pos.y + (i % 3) * 0.5 * s, pos.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 1.0 * s, life: 0.6, spread: 2.0 * s, rise: 0.4, color: c, opacity: 0.9, glow: 0.3, n: 1 }); } };
  const lookUp = (t, ph = 0) => ({ headX: -28 + Math.sin((t + ph) * 2) * 3, armLz: -6, armRz: 6, bob: Math.sin((t + ph) * 2.2) * 0.02 });
  const crossed = { armLx: -80, armRx: -80, armLz: 32, armRz: -32 };
  const tumble = (o, t, t0, p0, p1, up, dur = 0.9, spin = 8) => { const u = clamp((t - t0) / dur); o.visible = t >= t0; if (!o.visible) return; o.position.lerpVectors(p0, p1, u); o.position.y += Math.sin(u * Math.PI) * up; o.rotation.set(u * spin, u * spin * 0.6, u * spin * 0.3); };
  const labelPop = (txt, bg = YEL, fg = '#16161d') => labelTex(txt, { w: Math.max(512, 90 + txt.length * 74), h: 170, bg, fg, font: '900 112px "TikTok Sans", sans-serif', border: '#16161d', radius: 40 });
  const garyTex = labelPop('GARY', '#2fae62', '#ffffff'), decTex = labelPop('DEC 24', '#d62828', '#ffffff'), julyTex = labelPop('JULY', YEL), bingoTex = labelPop('BINGO!', '#ff4fa3', '#ffffff'), patTex = labelPop('PATRICK', '#7d3cff', '#ffffff');
  const moonTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(205,195,165,0.55)';
    [[88, 96, 26], [162, 150, 19], [118, 182, 13], [172, 82, 11], [70, 160, 9]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }); });
  const moon = (E, pos, s = 34) => { const g = glow(E, s * 2.2, '#9fb8ff', 0.45); g.position.copy(pos); const m = new T.Sprite(new T.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false })); m.scale.set(s, s, 1); m.position.copy(pos); E.add(m); return m; };

  // ---------------- reindeer ----------------
  const recolor = (root, from, to) => { const m = mat(to); root.traverse(c => { if (c.isMesh && c.material && c.material.color && c.material.color.getHexString() === from) c.material = m; }); };
  const RIDE = (o = {}) => Object.assign({ legLx: -55, legRx: -55, legLz: -22, legRz: 22, bob: -0.95, armLx: -55, armRx: -55, armLz: 8, armRz: -8 }, o);
  const garyBits = (r) => {
    r.traverse(c => { if (c.isMesh && c.material && c.material.color && c.material.color.getHexString() === '111111') c.visible = false; });
    const hat = new T.Group(); const hb = mesh(cyl(0.25, 0.3, 0.36, 14), mat('#2fae62')); hat.add(hb); const rim = mesh(cyl(0.31, 0.31, 0.11, 14), mat('#24934f')); rim.position.y = -0.15; hat.add(rim);
    const pp = mesh(sphere(0.12, 10, 8), mat('#ffffff')); pp.position.y = 0.25; hat.add(pp); hat.position.set(1.1, 2.66, 0); r.add(hat);
    const brows = [], eyes = [];
    for (const sz of [-1, 1]) { const w = mesh(sphere(0.12, 12, 10), mat('#ffffff')); w.position.set(1.42, 2.44, sz * 0.19); r.add(w); eyes.push(w);
      const p = mesh(sphere(0.066, 10, 8), mat('#141414')); p.position.set(1.52, 2.45, sz * 0.2); r.add(p);
      const b = mesh(box(0.06, 0.05, 0.21), mat('#3a2414')); b.position.set(1.47, 2.61, sz * 0.18); r.add(b); brows.push(b); }
    const sc = mesh(rbox(0.5, 0.22, 0.56, 0.08), mat('#e23b3b')); sc.position.set(0.86, 1.92, 0); sc.rotation.z = -0.42; r.add(sc);
    const tl = mesh(box(0.14, 0.5, 0.12), mat('#e23b3b')); tl.position.set(0.95, 1.64, 0.31); r.add(tl);
    const sh = new T.Group(); for (const sz of [-1, 1]) { const l = mesh(box(0.06, 0.17, 0.22), mat('#111111')); l.position.set(1.6, 2.45, sz * 0.18); sh.add(l); }
    const br = mesh(box(0.05, 0.04, 0.16), mat('#111111')); br.position.set(1.6, 2.5, 0); sh.add(br); sh.visible = false; r.add(sh);
    const ws = []; for (const sz of [-1, 1]) { const p = new T.Group(); p.position.set(0.05, 1.74, sz * 0.36); const w = mesh(box(1.0, 0.05, 0.8), mat('#c9a06a')); w.position.set(0, 0, sz * 0.4); p.add(w); r.add(p); p.visible = false; ws.push(p); }
    Object.assign(r.userData, { hat, brows, eyes, shades: sh, wings: ws }); };
  const gface = (r, e) => { const a = { neutral: 0, sad: 0.5, worried: 0.32, det: -0.45, angry: -0.55, joy: 0.1, wow: 0.15 }[e] ?? 0, up = (e === 'joy' || e === 'wow') ? 0.07 : e === 'det' ? -0.02 : 0;
    r.userData.brows.forEach((b, i) => { b.rotation.x = (i ? 1 : -1) * a; b.position.y = 2.61 + up; }); };
  const blink = (r, t, ph = 0) => { const c = ((t + ph) % 2.7) < 0.09; r.userData.eyes.forEach(e => e.scale.set(1, c ? 0.15 : 1, 1)); };
  const flap = (r, t, a = 0.75) => r.userData.wings.forEach((p, i) => { p.visible = true; p.rotation.x = (i ? -1 : 1) * Math.sin(t * 26) * a; });
  const deer = (E, o = {}) => { const s = o.s || 1.5, g = new T.Group(), r = P.reindeer(); r.scale.setScalar(s); g.add(r); if (o.color) recolor(r, '8b5a3c', o.color);
    g.userData.r = r; g.userData.s = s; if (o.gary) garyBits(r);
    if (o.rider) { const rs = o.rs || 0.6, h = new E.Human(Object.assign({ scale: rs }, o.rider)); h.place(-0.18 * s, 1.775 * s - 0.7 * rs + (o.dy || 0), 0, H); h.apply(RIDE()); g.add(h.root); g.userData.h = h; }
    if (o.noCast) noCast(g); E.add(g); return g; };
  const gary = (E, x, z, yaw = 0, o = {}) => { const g = deer(E, Object.assign({ s: 1.25, color: '#b98250', gary: true }, o)); g.position.set(x, o.y || 0, z); g.rotation.y = yaw; gface(g.userData.r, o.face || 'neutral'); return g; };
  // flying: position + bob + gallop, facing along the velocity
  const fly = (g, t, p, yaw, ph = 0, rate = 0.7) => { g.position.set(p.x, p.y + Math.sin((t + ph) * 3.1) * 0.25, p.z); if (yaw !== undefined && yaw !== null) g.rotation.y = yaw; P.gallop(g.userData.r, t * rate, ph); };
  const run = (g, t, rate = 1.8, ph = 0) => { P.gallop(g.userData.r, t * rate, ph); g.userData.r.position.y = Math.abs(Math.sin((t + ph) * 11 * rate)) * 0.22; };
  const still = (g) => g.userData.r.userData.legs.forEach(l => { l.rotation.z = 0; });
  const iceM = new T.MeshStandardMaterial({ color: '#d4f1ff', transparent: true, opacity: 0.5, roughness: 0.12, metalness: 0.05, emissive: '#6cc4ff', emissiveIntensity: 0.22, depthWrite: false });
  const ice = (g, w = 4.6, h = 5.4, d = 2.7, x = 0.5, y = 2.6) => { const m = mesh(rbox(w, h, d, 0.3), iceM); m.position.set(x, y, 0); m.renderOrder = 5; m.castShadow = false; g.add(m); m.visible = false; return m; };
  const freeze = (g, m, t, t0) => { const k = clamp((t - t0) / 0.14); m.visible = k > 0; m.scale.setScalar(0.4 + 0.6 * backOut(k)); return t >= t0; };

  // ---------------- Santa's sleigh ----------------
  const beard = (h) => { const b = mesh(rbox(1.18, 0.72, 0.42, 0.2), mat('#ffffff')); b.position.set(0, 0.3, 0.52); h.head.add(b); const m = mesh(rbox(0.9, 0.22, 0.2, 0.08), mat('#ffffff')); m.position.set(0, 0.6, 0.66); h.head.add(m); };
  const sleighRig = (E, s = 1, o = {}) => { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(P.sleigh()); const rds = [];
    if (o.gary) { const r = P.reindeer(); recolor(r, '8b5a3c', '#b98250'); garyBits(r); gface(r, 'det'); r.position.set(4.3, 0.05, 0); r.scale.setScalar(1.0); g.add(r); rds.push(r); g.userData.gary = r;
      for (const z of [-0.5, 0.5]) g.add(P.cable([1.9, 1.1, z], [3.7, 1.35, z * 0.5], { sag: 0.1, color: '#c9a227', r: 0.05 })); }
    else { for (const [x, z] of [[4.4, -0.7], [4.4, 0.7], [6.9, -0.7], [6.9, 0.7]]) { const r = P.reindeer(); r.position.set(x, 0.1, z); r.scale.setScalar(0.78); g.add(r); rds.push(r); }
      for (const z of [-0.7, 0.7]) g.add(P.cable([1.9, 1.1, z * 0.7], [6.4, 1.3, z], { sag: 0.12, color: '#c9a227', r: 0.05 })); }
    const santa = new E.Human(Object.assign({ scale: 0.72 }, SANTA)); santa.place(-0.15, 0.5, 0, H); santa.apply(E.A.sit()).setExpr('joy'); beard(santa); g.add(santa.root);
    if (o.kid) { const k = new E.Human(Object.assign({ scale: 0.6 }, KID)); k.place(-1.2, 2.4, 0, H); g.add(k.root); g.userData.kid = k; }
    if (o.presents !== false) { const ps = []; for (let i = 0; i < 4; i++) { const p = P.present(['#e23b3b', '#3b7be2', '#2fae62', '#ffd23f'][i], '#ffffff', 0.55); p.position.set(-0.7 + (i % 2) * 0.5, 1.7 + Math.floor(i / 2) * 0.35, (i % 2 ? 0.45 : -0.4)); g.add(p); ps.push(p); } g.userData.ps = ps; }
    g.scale.setScalar(s); E.add(g); g.userData.rds = rds; g.userData.santa = santa; return g; };
  const rigRun = (g, t, rate = 1.8) => g.userData.rds.forEach((r, i) => P.gallop(r, t * rate, i * 0.13));
  const loaf = () => { const g = new T.Group(); const b = mesh(rbox(0.9, 0.38, 0.42, 0.18), mat('#c98a3c')); g.add(b); for (let i = 0; i < 3; i++) { const c = mesh(box(0.06, 0.06, 0.34), mat('#f1d29a')); c.position.set(-0.25 + i * 0.25, 0.19, 0); c.rotation.y = 0.5; g.add(c); } return g; };
  const ramp = (E) => { const m = mesh(rbox(4.6, 0.6, 7.0, 0.2), mat('#ffffff')); m.position.set(RAMP.x, 0.9, RAMP.z); m.rotation.x = 0.33; E.add(m); const pile = mesh(sphere(2.6, 14, 10), mat('#ffffff')); pile.scale.set(1.3, 0.55, 1.3); pile.position.set(RAMP.x, 0, RAMP.z - 9.5); E.add(pile); return m; };
  const RAMPTOP = V(RAMP.x, 2.05, RAMP.z - 3.35);
  const TOWERS = []; E.town.root.traverse(c => { if (c.isMesh && c.material && c.material.emissiveMap && c.material.emissiveMap === E.town.towerLit) TOWERS.push(c); });
  const towers = (v) => TOWERS.forEach(m => { m.visible = v; });
  const CEN = V(0.15, 2.7, 0);
  const spinAt = (g, p, th) => { g.rotation.set(0, 0, th); const rc = CEN.clone().applyAxisAngle(V(0, 0, 1), th); g.position.set(p.x + CEN.x - rc.x, p.y + CEN.y - rc.y, p.z); };
  const frozenRig = (s) => { s.userData.rds.forEach(r => { const m = mesh(rbox(2.3, 2.7, 1.25, 0.2), iceM); m.position.set(r.position.x + 0.3, 1.45, r.position.z); m.renderOrder = 5; s.add(m); P.gallop(r, 0.2); }); return s; };
  const shades = (r) => { const sh = mesh(box(0.34, 0.17, 0.6), mat('#161616')); sh.position.set(1.34, 2.45, 0); r.add(sh); const f = mesh(box(0.05, 0.17, 0.5), mat('#161616')); f.position.set(1.585, 2.45, 0); r.add(f); return sh; };
  const lounge = (g, k = 1) => { const r = g.userData.r; r.userData.legs.forEach((l, i) => { l.rotation.z = (i < 2 ? -1.3 : 1.3) * k; }); r.position.y = -0.95 * g.userData.s * k; };
  // one "almost" attempt: off the ramp, hang at the top, drop into the snow pile
  const air = (g, t, t0, A) => { let y, z, ph;
    if (t < t0 + 0.28) { const v = clamp((t - t0) / 0.28); y = lerp(2.05, A, easeOut(v)); z = lerp(RAMPTOP.z, RAMP.z - 6.4, v); ph = 'up'; }
    else if (t < t0 + 0.5) { y = A + Math.sin((t - t0) * 30) * 0.06; z = RAMP.z - 6.4; ph = 'hang'; }
    else { const v = clamp((t - t0 - 0.5) / 0.22); y = lerp(A, -0.5, easeIn(v)); z = lerp(RAMP.z - 6.4, RAMP.z - 9.3, v); ph = v >= 1 ? 'down' : 'fall'; }
    g.position.set(0, y, z); const r = g.userData.r; gface(r, ph === 'up' ? 'det' : ph === 'hang' ? 'wow' : ph === 'fall' ? 'worried' : 'sad');
    if (ph === 'down') { r.userData.wings.forEach(w => { w.visible = true; w.rotation.x = 0; }); lounge(g, 0.6); } else { flap(r, t, ph === 'hang' ? 1.0 : 0.6); r.userData.legs.forEach((l, i) => { l.rotation.z = i < 2 ? -0.7 : 0.7; }); r.position.y = 0; }
    return ph; };
  // the delivery run: sleigh position along the road
  const SZ = (t) => 22 - 34 * (t - S('every'));
  const RIG_END = V(0, 0, END.z);
  const launchP = (d) => { const u = clamp(d / 2.5); const c = new T.CatmullRomCurve3([V(0, 0, END.z), V(0, 7, END.z - 22), V(0, 26, END.z - 38), V(0, 46, END.z - 48), V(2, 52, END.z - 46)]); return c.getPointAt(easeIn(u) * 0.5 + u * 0.5); };

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook', snow: 0.15,
      enter(E) { day(E, 0, 10); this.d = [[-3.0, 11.6, 14, TOWNFOLK(0)], [2.8, 14.8, 7, WARM(1)], [-0.8, 19.0, -2, TOWNFOLK(5)]].map(([x, y, z, c], i) => { const g = deer(E, { rider: c, noCast: true }); g.p0 = V(x, y, z); g.ph = i * 0.4; return g; }); },
      update(E, lt, t) { this.d.forEach(g => { fly(g, t, g.p0.clone().add(V(0, 0, 5 * lt)), -H, g.ph); g.userData.h.setExpr('joy').apply(RIDE()); });
        E.camMove({ pos: [2.6, 6.5, 30], look: [0, 14.0, 6], fov: 52 }, { pos: [2.4, 6.8, 28.5], look: [0, 14.4, 5], fov: 52 }, lt / 0.72); } },
    { at: 'hook@4', name: 'swoop', snow: 0.15,
      enter(E) { day(E, 0, 14); this.g = deer(E, { rider: WARM(2), noCast: true }); this.c = new T.CatmullRomCurve3([V(9, 16, -6), V(5, 11.5, 6), V(0.8, 7.0, 14), V(-4.5, 7.6, 21.5)]); this.o = deer(E, { rider: TOWNFOLK(3), noCast: true }); },
      update(E, lt, t) { const u = easeInOut(clamp(lt / 1.13)), p = this.c.getPointAt(u), d = this.c.getTangentAt(u); fly(this.g, t, p, Math.atan2(-d.z, d.x), 0, 0.9); this.g.rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.6;
        this.g.userData.h.setExpr('joy').apply(RIDE({ armRx: -150, armRz: -20 })); fly(this.o, t, V(-7 + 5 * lt, 19, -12), 0, 0.5); this.o.userData.h.setExpr('happy').apply(RIDE());
        E.cam([2.5, 4.6, 24], [1.5, 8.5, 8], { fov: 54 }); } },
    { at: 'except1', name: 'except', snow: 0.15,
      enter(E) { day(E, -12, hz); this.g = gary(E, GY.x, GY.z, 0); },
      update(E, lt, t) { const r = this.g.userData.r; still(this.g); blink(r, t, 0.3); gface(r, 'neutral');
        E.camMove({ pos: [-4.6, 3.6, GY.z + 0.6], look: [GY.x + 0.6, 2.0, GY.z], fov: 46 }, { pos: [-7.4, 3.3, GY.z + 0.3], look: [GY.x + 0.9, 2.1, GY.z], fov: 46 }, lt / 0.96, easeOut); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.15,
      enter(E) { day(E, -12, hz); this.k = E.human(KID, YK.x, YK.z, H); this.g = gary(E, GY.x + 0.6, GY.z + 0.8, 0, { face: 'det' }); this.ts = E.hussTimes('huss1');
        this.g.updateMatrixWorld(true); const n = this.g.userData.r.localToWorld(V(1.62, 2.28, 0));
        this.ts.forEach(t0 => { puff(E, this.k, t0, { size: 0.5, spread: 2.2 }); E.breath(t0 + 0.04, n, V(1, 0.15, 0), { size: 0.3, life: 0.5, spread: 1.3, color: '#ffffff', opacity: 0.75, n: 2 }); }); },
      update(E, lt, t) { const k = hussAt(this.ts, t); this.k.setExpr(k > 0.05 ? 'huss' : 'determined').apply(hussPose(k)); punchAt(E, t, this.ts);
        const r = this.g.userData.r; still(this.g); r.position.y = 0.14 * k; blink(r, t);
        E.cam([-6.2, 4.4, hz + 10.2], [-12.7, 3.0, hz + 0.4], { fov: 50 }); } },

    // ================= TOWNSFOLK GAGS =================
    { at: 'baker', name: 'baker', snow: 0.15,
      enter(E) { day(E, 20, 10); this.g = deer(E, { rider: BAKER, noCast: true }); this.l0 = P.hold(this.g.userData.h, loaf(), 1); this.lf = E.add(loaf()); this.lf.visible = false; this.td = 5.33; },
      update(E, lt, t) { const u = lt / 1.92, p = V(21.8, 16.4, 24 - 22 * u); fly(this.g, t, p, H, 0, 0.6); const h = this.g.userData.h, drop = t >= this.td;
        h.setExpr(drop ? 'joy' : 'smirk').apply(RIDE(drop ? { armRx: -150, armRz: -15 } : { armRx: -80 })); this.l0.visible = !drop;
        const v = clamp((t - this.td) / 0.8); this.lf.visible = drop; this.lf.position.lerpVectors(V(22.0, 17.4, 8.08), V(22.2, 10.6, 8.08), easeIn(v)); this.lf.rotation.set(v * 3, 0, v * 2);
        E.cam([p.x - 13.5, p.y - 3.0, p.z + 5.0], [p.x, p.y - 0.8, p.z - 1.5], { fov: 50 }); } },
    { at: 'baker@6', name: 'chimney', snow: 0.15,
      enter(E) { day(E, 20, 8); this.lf = E.add(loaf()); this.t0 = 5.33; poof(E, V(22.2, 11.2, 8.08), this.t0 + 0.86, 6, 0.55, '#ddd6c8'); },
      update(E, lt, t) { const v = clamp((t - this.t0) / 0.8); this.lf.visible = v < 1; this.lf.position.lerpVectors(V(22.0, 17.4, 8.08), V(22.2, 10.6, 8.08), easeIn(v)); this.lf.rotation.set(v * 3, 0, v * 2);
        E.cam([17.4, 13.8, 13.6], [22.2, 11.6, 8.0], { fov: 46 }); } },
    { at: 'baker@9', name: 'warm', snow: 0.15,
      enter(E) { day(E, 15, 7); this.h = E.human(WARM(3), 15.3, 6.7, -H); const pose = { armRx: -75, armLx: -75, armLz: 22, armRz: -22 }; this.h.apply(pose); this.l = P.hold(this.h, loaf(), 1, [0.0, 0.0, 0.0]);
        this.h.root.updateMatrixWorld(true); const lp = this.l.getWorldPosition(V(0, 0, 0));
        for (let i = 0; i < 7; i++) E.breath(S('baker') + 2.5 + i * 0.1, V(lp.x + 0.25 + (i % 3 - 1) * 0.12, lp.y + 0.2, lp.z), V(0.6, 1, 0), { size: 0.16, life: 0.45, spread: 0.5, rise: 0.5, color: '#ffffff', opacity: 0.45, n: 1 }); },
      update(E, lt, t) { this.h.setExpr('joy').apply({ armRx: -75, armLx: -75, armLz: 22, armRz: -22, bob: Math.abs(Math.sin(t * 6)) * 0.05 });
        E.cam([10.0, 4.4, 9.6], [15.4, 3.6, 6.8], { fov: 46 }); } },
    { at: 'grandma', name: 'grandma', snow: 0.15,
      enter(E) { day(E, -8, -80); this.g = deer(E, { rider: GRANDMA, noCast: true, color: '#9a6a48' }); this.lb = sprite(E, bingoTex, 3.2, 1.05); this.lb.visible = false; },
      update(E, lt, t) { const u = lt / 1.84, p = V(lerp(-8.5, -7.0, u), 15.5, lerp(-92, -73, u)); fly(this.g, t, p, -H, 0.2, 0.6); this.g.userData.h.setExpr('happy').apply(RIDE());
        popSp(this.lb, t, W('grandma', 5), 3.2, 1.05); this.lb.position.set(p.x + 0.3, p.y + 5.2, p.z);
        E.cam([p.x + 4.0, p.y - 0.6, p.z + 10.5 - 1.5 * u], [p.x, p.y + 1.8, p.z], { fov: 48 }); } },
    { at: 'grandma@6', name: 'traffic', snow: 0.15,
      enter(E) { day(E, -7, -80); this.q = [GRANDMA, TOWNFOLK(2), WARM(0), TOWNFOLK(4), WARM(3), TOWNFOLK(1)].map((c, i) => { const g = deer(E, { rider: c, noCast: true, color: i === 0 ? '#9a6a48' : null });
          g.p0 = V(-7 + [0, 0.7, -0.6, 0.5, -0.4, 0.3][i], 15.0 + (i % 2) * 0.7, -70 - 5.6 * i); g.ph = i * 0.37; return g; }); this.bb = bubble(E, 'MOVE IT!', 0.8, '#e23b3b'); },
      update(E, lt, t) { this.q.forEach((g, i) => { fly(g, t, g.p0, -H, g.ph, 0.35); const h = g.userData.h; if (i === 0) h.setExpr('angry').apply(RIDE({ armRx: -150 + Math.sin(t * 18) * 25, armRz: -10 })); else h.setExpr(i % 2 ? 'unimpressed' : 'sad').apply(RIDE()); });
        const gp = this.q[0].position; popBub(this.bb, t, W('grandma', 8), V(gp.x + 2.5, gp.y + 5.2, gp.z));
        E.cam([-2.8, 16.6, -59.0], [-7.2, 15.8, -78], { fov: 44 }); } },
    { at: 'patrick', name: 'backflip', snow: 0.15,
      enter(E) { day(E, 0, 0); this.g = deer(E, { rider: PATRICK, noCast: true, color: '#6b4a35' }); this.lb = sprite(E, patTex, 3.4, 0.95); this.lb.visible = false; this.tf = W('patrick', 6) - 0.05; },
      update(E, lt, t) { const f = clamp((t - this.tf) / 0.55), mid = f > 0 && f < 1; spinAt(this.g, V(0, 15 + Math.sin(f * Math.PI) * 2.2 + Math.sin(t * 3.1) * 0.2, 0), easeInOut(f) * Math.PI * 2); P.gallop(this.g.userData.r, t * 0.6);
        this.g.userData.h.setExpr(mid ? 'scared' : (t > this.tf ? 'shocked' : 'smirk')).apply(RIDE(mid ? { armLx: -160, armRx: -160, armLz: 30, armRz: -30 } : { armRx: -70 }));
        popSp(this.lb, t, W('patrick', 0), 3.4, 0.95, this.tf); this.lb.position.set(0.6, 21.4, 0);
        E.camMove({ pos: [1.5, 15.8, 14.5], look: [0.8, 17.0, 0], fov: 50 }, { pos: [1.2, 15.8, 13.2], look: [0.8, 17.0, 0], fov: 50 }, lt / 2.31); } },
    { at: 'patrick@7', name: 'scream', snow: 0.15,
      enter(E) { day(E, 0, 0); this.g = deer(E, { rider: PATRICK, noCast: true, color: '#6b4a35' }); this.bb = bubble(E, 'AAAAAH!', 0.9, '#7d3cff'); },
      update(E, lt, t) { spinAt(this.g, V(0, 15.5, 0), lt * Math.PI * 2 * 1.3); P.gallop(this.g.userData.r, t * 0.8); this.g.userData.h.setExpr('scared').apply(RIDE({ armLx: -160, armRx: -160, armLz: 30, armRz: -30 }));
        popBub(this.bb, t, W('patrick', 8), V(0.4, 22.4, 0)); E.cam([1.0, 16.8, 12.5], [0.4, 18.0, 0], { fov: 52, shake: 0.05, t }); } },

    // ================= GARY =================
    { at: 'ours', name: 'ours', snow: 0.15,
      enter(E) { day(E, -12, hz); this.g = gary(E, GY.x, GY.z, -0.3); this.lb = sprite(E, garyTex, 2.4, 0.8); this.lb.visible = false; },
      update(E, lt, t) { const r = this.g.userData.r, on = t > W('ours', 3); still(this.g); blink(r, t, 0.6); gface(r, on ? 'joy' : 'neutral'); r.position.y = on ? 0.15 * Math.abs(Math.sin((t - W('ours', 3)) * 9)) : 0;
        popSp(this.lb, t, W('ours', 3), 2.4, 0.8); this.lb.position.set(GY.x + 1.3, 5.3, GY.z - 0.3);
        E.camMove({ pos: [-6.4, 3.9, GY.z + 3.4], look: [GY.x + 1.0, 2.8, GY.z], fov: 46 }, { pos: [-7.2, 3.7, GY.z + 3.0], look: [GY.x + 1.0, 2.9, GY.z], fov: 46 }, lt / 1.15); } },
    { at: 'gary', name: 'nofly', snow: 0.15,
      enter(E) { day(E, -12, hz); this.g = gary(E, GY.x, GY.z, -0.25, { face: 'det' }); this.tl = S('gary') + 0.55; poof(E, V(GY.x + 0.6, 0.3, GY.z), this.tl, 9, 0.8); },
      update(E, lt, t) { const r = this.g.userData.r; let y = 0, flat = 0;
        if (lt < 0.1) y = -0.15 * (lt / 0.1); else if (lt < 0.55) y = Math.sin((lt - 0.1) / 0.45 * Math.PI) * 1.9; else flat = 1;
        this.g.position.y = y; r.userData.legs.forEach((l, i) => { l.rotation.z = flat ? (i < 2 ? -1.3 : 1.3) : (lt > 0.1 ? (i < 2 ? -0.5 : 0.5) : 0); }); r.position.y = flat ? -1.1 : 0;
        gface(r, flat ? 'sad' : 'det'); blink(r, t);
        E.cam([-5.0, 3.4, GY.z + 4.4], [GY.x + 0.8, 2.0, GY.z], { fov: 48 }); } },
    { at: 'gary@3', name: 'runs', snow: 0.15,
      enter(E) { day(E, 0, 8); this.g = gary(E, 0.4, 34, H, { face: 'det' }); const t0 = W('gary', 3);
        for (let i = 0; i < 15; i++) E.breath(t0 + i * 0.05, V(0.4, 0.4, 30 - 42 * i * 0.05 + 1.5), V(0, 0.6, 1), { size: 0.7, life: 0.5, spread: 1.6, rise: 0.3, color: '#ffffff', opacity: 0.8, n: 2 }); },
      update(E, lt, t) { this.g.position.set(0.4, 0, 30 - 42 * lt); run(this.g, t, 2.4); E.overlay.speed = 0.6;
        E.cam([3.4, 1.9, -3], [0.2, 2.6, 10], { fov: 54, shake: 0.03, t }); } },
    { at: 'fast', name: 'fast', snow: 0.15,
      enter(E) { day(E, 0, -10); this.g = gary(E, 1.5, 0, H, { face: 'det' }); this.p = [[-4.6, -9, WARM(1)], [-4.2, -17, TOWNFOLK(2)]].map(([x, z, c], i) => { const h = E.human(c, x, z, H); h.z0 = z; h.ph = i; return h; }); },
      update(E, lt, t) { const z = -34 * lt; this.g.position.set(1.5, 0, z); run(this.g, t, 2.6); E.overlay.speed = 0.85;
        this.p.forEach(h => { const k = clamp((h.z0 - z) / 6); h.root.rotation.y = H + k * Math.PI * 3; h.setExpr(k > 0 ? 'shocked' : 'neutral').apply(k > 0 ? E.A.panic(t, h.ph) : E.A.idle(t, h.ph)); });
        E.cam([7.5, 2.9, z + 1.2], [1.5, 2.4, z - 0.6], { fov: 50, shake: 0.04, t }); } },
    { at: 'fast@2', name: 'ground', snow: 0.15,
      enter(E) { day(E, 0, 4); this.g = gary(E, -0.5, 6, H, { face: 'sad' }); this.d = [[-3, 12, 34, WARM(0)], [2.5, 14.5, 44, TOWNFOLK(4)], [-0.5, 17, 52, WARM(2)]].map(([x, y, z, c], i) => { const g = deer(E, { rider: c, noCast: true }); g.p0 = V(x, y, z); g.ph = i * 0.5; return g; }); },
      update(E, lt, t) { this.g.position.set(-0.5, 0, 6 - 9 * lt); run(this.g, t, 1.9); const r = this.g.userData.r; r.rotation.z = 0.22; blink(r, t);
        this.d.forEach(g => { fly(g, t, g.p0.clone().add(V(0, 0, -36 * lt)), H, g.ph, 0.8); g.userData.h.setExpr('joy').apply(RIDE()); });
        E.cam([2.6, 1.6, -11], [0, 6.0, 10], { fov: 56 }); } },
    { at: 'bully', name: 'bully', snow: 0.15,
      enter(E) { day(E, -11, hz); this.pd = V(-10.0, 4.5, hz - 1.6); this.g = gary(E, GY.x, GY.z, yawTo(GY.x, GY.z, this.pd.x, this.pd.z), { face: 'sad' }); this.p = deer(E, { rider: PATRICK, color: '#6b4a35', noCast: true }); },
      update(E, lt, t) { const r = this.g.userData.r; still(this.g); r.rotation.z = 0.3; gface(r, 'sad'); blink(r, t);
        fly(this.p, t, this.pd, yawTo(this.pd.x, this.pd.z, 0.5, hz + 1.5) + 0.35, 0, 0.5); const h = this.p.userData.h; E.talk(h, 'bully', t, 'laugh'); h.apply(RIDE({ armRx: -95 + Math.sin(t * 14) * 6, armRz: 10, armLx: -40 }));
        E.camMove({ pos: [1.2, 4.2, hz + 1.7], look: [-12.0, 4.6, hz - 1.9], fov: 55 }, { pos: [0.2, 4.2, hz + 1.4], look: [-12.0, 4.7, hz - 1.9], fov: 55 }, lt / 1.68); } },

    // ================= TRAINING (night) =================
    { at: 'train', name: 'night-sky', snow: 0.1,
      enter(E) { night(E, 0, 0); moon(E, V(6, 72, -150), 44); this.d = [[-16, 34, -50, WARM(0)], [-24, 38, -58, TOWNFOLK(2)], [-31, 31, -46, GRANDMA]].map(([x, y, z, c], i) => { const g = deer(E, { rider: c, noCast: true }); g.p0 = V(x, y, z); g.ph = i * 0.6; return g; }); },
      update(E, lt, t) { this.d.forEach(g => { fly(g, t, g.p0.clone().add(V(16 * lt, 0, 0)), 0, g.ph, 0.7); g.userData.h.setExpr('joy').apply(RIDE()); });
        E.camMove({ pos: [0, 4, 22], look: [2, 30, -60], fov: 50 }, { pos: [0, 4.6, 21], look: [3, 31, -60], fov: 50 }, lt / 1.68); } },
    { at: 'train@6', name: 'trained', snow: 0.12,
      enter(E) { night(E, -12, hz, 1); this.k = E.human(KID, YK.x - 0.4, YK.z + 0.6, H); this.g = gary(E, GY.x + 0.4, GY.z + 1.2, 0, { face: 'det' }); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.pushup(t * 1.6)); const r = this.g.userData.r, c = Math.sin(t * 1.6 * 6) * 0.5 + 0.5; r.rotation.z = -0.2 * c; r.position.y = -0.3 * c; r.userData.legs.forEach((l, i) => { l.rotation.z = i < 2 ? 0 : 0.55 * c; });
        E.cam([-8.4, 4.0, hz + 14.0], [-10.9, 1.5, hz - 0.6], { fov: 50 }); } },
    { at: 'jump', name: 'run-jump', snow: 0.1,
      enter(E) { night(E, 0, -16, 1); ramp(E); this.g = gary(E, 0, -10, H, { face: 'det' }); this.tj = W('jump', 1); },
      update(E, lt, t) { const r = this.g.userData.r; let y, z;
        if (t < this.tj) { z = lerp(-10, RAMPTOP.z, (t - S('jump')) / (this.tj - S('jump'))); y = clamp((RAMP.z + 3.35 - z) / 6.7) * 2.05; run(this.g, t, 2.4); this.g.rotation.z = z < RAMP.z + 3.35 ? 0.3 : 0; }
        else { const d = t - this.tj; z = RAMPTOP.z - 20 * d; y = 2.05 + 14 * d - 15 * d * d; r.userData.legs.forEach((l, i) => { l.rotation.z = i < 2 ? -0.7 : 0.7; }); this.g.rotation.z = 0.25; r.position.y = 0; }
        this.g.position.set(0, y, z); E.cam([-12.5, 3.0 + y * 0.5, z + 0.4], [0, 2.4 + y * 0.8, z - 0.8], { fov: 50 }); } },
    { at: 'jump@2', name: 'flap', snow: 0.1,
      enter(E) { night(E, 0, -22, 1); moon(E, V(132, 77, -74), 40); this.g = gary(E, 0, -24, H, { face: 'det' }); },
      update(E, lt, t) { const r = this.g.userData.r; flap(r, t); this.g.position.set(0, 8.0 + Math.sin(lt * 9) * 0.3, -24); r.userData.legs.forEach((l, i) => { l.rotation.z = i < 2 ? -0.6 : 0.6; });
        E.cam([-9.0, 3.5, -20.8], [0, 8.0, -24.2], { fov: 50 }); } },
    { at: 'almost', name: 'try', snow: 0.1,
      enter(E) { night(E, 0, -6, 1); ramp(E); this.k = E.human(KID, -3.6, 4.0, faceTo(-3.6, 4, 0, -4)); this.g = gary(E, 0, 0, H, { face: 'det' }); this.tb = W('almost', 0) - 0.45;
        this.g.updateMatrixWorld(true); const n = this.g.userData.r.localToWorld(V(1.62, 2.28, 0)); for (let i = 0; i < 4; i++) E.breath(S('almost') + 0.2 + i * 0.42, n, V(0, -0.7, -0.6), { size: 0.16, life: 0.4, spread: 0.9, color: '#ffffff', opacity: 0.55, n: 2 }); },
      update(E, lt, t) { const r = this.g.userData.r; flap(r, t, 0.35); gface(r, 'det'); blink(r, t, 0.4); const u = clamp((t - this.tb) / 0.45);
        this.g.position.set(0, 0, -4 * easeIn(u)); if (u > 0) run(this.g, t, 2.4); else { still(this.g); r.position.y = 0; }
        this.k.setExpr('joy').apply(E.A.cheer(t, 0));
        E.camMove({ pos: [0.6, 3.0, -7.6], look: [0.2, 2.8, 2], fov: 44 }, { pos: [0.5, 2.9, -6.4], look: [0.2, 2.8, 2], fov: 44 }, lt / 2.1); } },
    { at: 'almost@0', name: 'almost1', snow: 0.1,
      enter(E) { night(E, 0, -22, 1); ramp(E); this.g = gary(E, 0, RAMPTOP.z, H); this.t0 = W('almost', 0) - 0.1; poof(E, V(0, 1.2, RAMP.z - 9.3), this.t0 + 0.72, 10, 1.1); },
      update(E, lt, t) { air(this.g, t, this.t0, 6.0); E.cam([-4.5, 4.5, -38], [0, 5, -22.5], { fov: 50 }); } },
    { at: 'almost@1', name: 'almost2', snow: 0.1,
      enter(E) { night(E, 0, -22, 1); ramp(E); moon(E, V(-40, 110, 60), 40); this.g = gary(E, 0, RAMPTOP.z, H); this.t0 = W('almost', 1) - 0.1; poof(E, V(0, 1.2, RAMP.z - 9.3), this.t0 + 0.72, 10, 1.1); },
      update(E, lt, t) { air(this.g, t, this.t0, 8.0); E.cam([3.4, 1.6, RAMP.z - 16.5], [0, 7.6, RAMP.z - 5], { fov: 60 }); } },
    { at: 'almost@2', name: 'almost3', snow: 0.1,
      enter(E) { night(E, 0, -22, 1); ramp(E); moon(E, V(60, 70, -170), 44); this.g = gary(E, 0, RAMPTOP.z, H); this.t0 = W('almost', 2) - 0.1; poof(E, V(0, 1.2, RAMP.z - 9.3), this.t0 + 0.72, 12, 1.3);
        this.k = E.human(KID, -2.4, RAMP.z - 1.6, faceTo(-2.4, RAMP.z - 1.6, 0, RAMP.z - 9)); },
      update(E, lt, t) { const ph = air(this.g, t, this.t0, 10.5); this.k.setExpr(ph === 'down' ? 'sad' : 'wow').apply(ph === 'down' ? E.A.facepalm() : E.A.idle(t));
        E.camMove({ pos: [-7.5, 3.2, RAMP.z + 5.0], look: [0, 6.6, RAMP.z - 6.5], fov: 58 }, { pos: [-7.8, 3.4, RAMP.z + 5.6], look: [0, 6.0, RAMP.z - 7], fov: 58 }, lt / 1.04); } },

    // ================= CHRISTMAS EVE: THE BLIZZARD =================
    { at: 'eve', name: 'eve', snow: 0.3,
      enter(E) { night(E, -2, 56, 1); this.lb = sprite(E, decTex, 3.4, 1.15); this.lb.visible = false; this.s = sleighRig(E, 1.2);
        this.c = [[-3.5, 58], [1.5, 60.5], [-7.0, 55.0]].map(([x, z], i) => { const h = E.human(WARM(i), x, z, faceTo(x, z, TR.x, TR.z)); h.ph = i * 0.4; return h; }); },
      update(E, lt, t) { this.s.position.set(lerp(-40, 30, lt / 1.23), 34, 96); this.s.rotation.set(0, 0, 0); rigRun(this.s, t, 0.6); this.c.forEach(h => h.setExpr('joy').apply(E.A.idle(t, h.ph)));
        popSp(this.lb, t, W('eve', 2), 3.4, 1.15); this.lb.position.set(-1.0, 13.0, 56);
        E.camMove({ pos: [8.5, 4.6, 40], look: [-4.5, 8.5, 62], fov: 50 }, { pos: [7.6, 4.8, 41.5], look: [-4.5, 8.8, 62], fov: 50 }, lt / 1.23); } },
    { at: 'storm', name: 'storm', snow: 1.0,
      enter(E) { storm(E, -3, 26); this.f = E.human(WARM(4), -1.2, 24, 0); this.f.root.rotation.order = 'YXZ';
        this.w = [[2.4, 27.5, TOWNFOLK(1)], [-3.4, 19.5, WARM(2)]].map(([x, z, c], i) => { const h = E.human(c, x, z, -H); h.ph = i * 0.5; return h; }); },
      update(E, lt, t) { const f = this.f; f.root.position.set(-1.4, 3.3 + Math.sin(t * 9) * 0.15, 24); f.root.rotation.set(-H + Math.sin(t * 11) * 0.08, H, 0);
        f.setExpr('scared').apply({ armLx: -175, armRx: -175, armLz: 6, armRz: -6, legLx: Math.sin(t * 20) * 25, legRx: -Math.sin(t * 20) * 25 });
        this.w.forEach(h => { h.setExpr('squint').apply(Object.assign(E.A.walk(t, h.ph, 0.5), { lean: 28, armLx: -110, armRx: -110, armLz: 20, armRz: -20 })); });
        town(E, Math.sin(t * 23) > 0.6 ? 0.7 : 1.0, 0.9); E.overlay.tint = '#9fb6ff'; E.overlay.tintA = 0.1;
        E.cam([-0.5, 4.4, 33.5], [-4.0, 3.6, 24], { fov: 56 }); } },
    { at: 'frozen', name: 'frozen', snow: 1.0,
      enter(E) { storm(E, 0, 2); this.ft = [0.26, 0.52, 0.77, 0.96].map(d => S('frozen') + d);
        this.d = [[-6, 13, 0, WARM(0)], [3, 16, -6, TOWNFOLK(2)], [-2, 19, -14, GRANDMA], [5, 12.5, 6, WARM(3)]].map(([x, y, z, c], i) => { const g = deer(E, { rider: c, noCast: true, color: c === GRANDMA ? '#9a6a48' : null }); g.p0 = V(x, y, z); g.ph = i * 0.5; g.ice = ice(g); return g; }); },
      update(E, lt, t) { this.d.forEach((g, i) => { const tf = this.ft[i], fz = t >= tf; const tt = fz ? tf : t; fly(g, tt, g.p0.clone().add(V(4 * (tt - S('frozen')), 0, 0)), 0, g.ph, 0.7); freeze(g, g.ice, t, tf);
          g.userData.h.setExpr(fz ? 'shocked' : 'squint').apply(RIDE(fz ? { armLx: -120, armRx: -120 } : {})); });
        E.overlay.frost = clamp((t - this.ft[3]) / 0.4) * 0.5; E.cam([2, 3, 22], [0, 14, -2], { fov: 56 }); } },
    { at: 'frozen@4', name: 'midair', snow: 1.0,
      enter(E) { storm(E, 0, 0); this.g = deer(E, { rider: GRANDMA, color: '#9a6a48', noCast: true }); this.g.rotation.y = -0.5; this.i = ice(this.g); this.i.visible = true;
        this.g.userData.h.setExpr('shocked').apply(RIDE({ armLx: -120, armRx: -120 })); P.gallop(this.g.userData.r, 0.3); },
      update(E, lt, t) { E.overlay.frost = 0.55; this.g.position.set(0, 13.5 + Math.sin(t * 1.5) * 0.1, 0); this.g.rotation.z = 0.05 * Math.sin(t * 1.2); E.cam([4.6, 15.6, 9.8], [0.4, 15.9, 0], { fov: 48 }); } },
    { at: 'santa', name: 'santa', snow: 1.0,
      enter(E) { storm(E, 2, 56); this.s = frozenRig(sleighRig(E, 1.25)); this.tl = S('santa') + 0.32; poof(E, V(SQ.x + 1, 0.6, SQ.z), this.tl, 10, 1.3); },
      update(E, lt, t) { const u = clamp((t - S('santa')) / 0.32), d = t - this.tl; this.s.position.set(SQ.x - 2, lerp(14, 0, easeIn(u)) + (u >= 1 ? Math.abs(Math.sin(d * 12)) * 0.3 * Math.max(0, 1 - d * 3) : 0), SQ.z); this.s.rotation.set(0, 0.5, 0);
        this.s.userData.santa.setExpr(u >= 1 ? 'shocked' : 'scared').apply(Object.assign(E.A.sit(), { armLx: -150, armRx: -150, armLz: 30, armRz: -30 }));
        E.overlay.frost = 0.3; E.cam([14.5, 5.0, 47.0], [1.5, 2.8, 54.8], { fov: 50, shake: u >= 1 ? Math.max(0, 0.1 - d * 0.2) : 0, t }); } },
    { at: 'mayorq', name: 'mayorq', snow: 1.0,
      enter(E) { storm(E, 4, 52); this.s = frozenRig(sleighRig(E, 1.25)); this.s.position.set(SQ.x - 2, 0, SQ.z); this.s.rotation.set(0, 0.5, 0); this.s.userData.santa.setExpr('shocked');
        this.m = E.human(MAYOR, SQ.x + 5.5, SQ.z - 5.5, faceTo(SQ.x + 5.5, SQ.z - 5.5, 12, 44)); this.c = [[SQ.x + 8.6, SQ.z - 3.0], [SQ.x + 2.4, SQ.z - 2.0]].map(([x, z], i) => { const h = E.human(WARM(i + 1), x, z, faceTo(x, z, SQ.x + 5.5, SQ.z - 5.5)); h.ph = i * 0.7; return h; }); },
      update(E, lt, t) { E.talk(this.m, 'mayorq', t, 'scared'); this.m.apply(E.A.panic(t, 0)); this.c.forEach(h => h.setExpr('scared').apply(E.A.shiver ? E.A.shiver(t, h.ph) : E.A.idle(t, h.ph)));
        E.overlay.frost = 0.25; E.cam([12.0, 4.6, 45.0], [SQ.x + 5.2, 4.0, SQ.z - 5.0], { fov: 48 }); } },
    { at: 'looked', name: 'looked', snow: 1.0,
      enter(E) { storm(E, 2, 50); const C = V(SQ.x + 2, 0, SQ.z - 9.5); this.C = C;
        this.c = [[MAYOR, -2.2, 7.2], [SANTA, 0.6, 8.0], [WARM(0), 3.0, 7.4], [TOWNFOLK(3), -4.8, 9.6], [WARM(2), 5.2, 9.6], [TOWNFOLK(5), -0.9, 11.0]].map(([cfg, dx, dz], i) => { const h = E.human(cfg, C.x + dx, C.z + dz, 0); if (cfg === SANTA) beard(h); h.r0 = [0.8, -0.9, 1.0, -0.7, 0.9, 0.4][i]; h.ph = i * 0.3; h.isKid = cfg === KID; return h; }); },
      update(E, lt, t) { const u = easeOut(clamp(lt / 0.35)); this.c.forEach(h => { const p = h.root.position; h.root.rotation.y = lerp(h.r0, faceTo(p.x, p.z, this.C.x, this.C.z), u); h.setExpr(h.isKid ? 'determined' : 'wow').apply(Object.assign(E.A.idle(t, h.ph), { headX: 8 })); });
        E.overlay.frost = 0.2; E.cam([this.C.x, 2.9, this.C.z], [this.C.x, 3.7, this.C.z + 8], { fov: 60 }); } },

    // ================= THE RUN =================
    { at: 'ran', name: 'ran', snow: 1.0,
      enter(E) { storm(E, 2, 36); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); this.tb = W('ran', 2) - 0.08;
        for (let i = 0; i < 10; i++) E.breath(this.tb + i * 0.03, V(1.5 + (i % 3 - 1) * 0.8, 0.4, 34.5 - i * 1.2), V((i % 2 ? 1 : -1), 0.5, 0.6), { size: 1.0, life: 0.55, spread: 2.2, rise: 0.3, color: '#ffffff', opacity: 0.85, n: 1 }); },
      update(E, lt, t) { const d = Math.max(0, t - this.tb); this.s.position.set(1.5, 0, 40 - 26 * d * d - 6 * d); this.s.rotation.set(0, H, 0); if (d > 0) rigRun(this.s, t, 2.6); gface(this.s.userData.gary, 'det');
        const k = this.s.userData.kid; k.setExpr(d > 0 ? 'joy' : 'determined').apply(d > 0 ? { armRx: -160, armLx: -40, lean: -10 } : E.A.idle(t));
        this.s.userData.santa.setExpr(d > 0 ? 'shocked' : 'happy').apply(Object.assign(E.A.sit(), d > 0 ? { armLx: -170, armRx: -40, lean: -15 } : {}));
        E.overlay.speed = d > 0 ? 0.7 : 0; E.cam([-4.2, 2.5, 25.5], [1.2, 2.8, 36], { fov: 50, shake: d > 0 ? 0.04 : 0, t }); } },
    { at: 'every', name: 'street', snow: 1.0,
      enter(E) { storm(E, 2, 10); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); },
      update(E, lt, t) { const z = SZ(t); this.s.position.set(1.5, 0, z); this.s.rotation.set(0, H, 0); rigRun(this.s, t, 2.6); this.s.userData.kid.setExpr('joy').apply({ armRx: -160, armLx: -40 }); this.s.userData.santa.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -150 }));
        E.overlay.speed = 0.75; E.cam([12.5, 5.2, z - 6.5], [1.0, 2.4, z - 2.5], { fov: 50, shake: 0.03, t }); } },
    { at: 'every@2', name: 'houses', snow: 1.0,
      enter(E) { storm(E, 2, -8); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); const t0 = W('every', 2);
        this.ps = [[t0 + 0.04, V(16.0, 0.6, -8.35), '#e23b3b'], [t0 + 0.2, V(-16.0, 0.6, -18.65), '#3b7be2'], [t0 + 0.36, V(16.0, 0.6, -38.35), '#2fae62']].map(([tt, to, c]) => { const p = E.add(P.present(c, '#ffffff', 0.9)); p.tt = tt; p.to = to; p.visible = false; return p; }); },
      update(E, lt, t) { const z = SZ(t); this.s.position.set(1.5, 0, z); this.s.rotation.set(0, H, 0); rigRun(this.s, t, 2.6); this.s.userData.kid.setExpr('joy').apply({ armRx: -160, armLx: -160 }); this.s.userData.santa.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -150 }));
        this.ps.forEach(p => tumble(p, t, p.tt, V(1.5, 2.6, SZ(p.tt)), p.to, 5, 0.55, 6));
        E.overlay.speed = 0.5; E.cam([2.5, 16, z + 14], [1.5, 0, z - 10], { fov: 62 }); } },
    { at: 'every@4', name: 'present', snow: 1.0,
      enter(E) { storm(E, -14, -33, 1); this.p = E.add(P.present('#ffd23f', '#e23b3b', 1.0)); this.tt = W('every', 4) - 0.15; this.door = V(-16.2, 0.5, -33.65); poof(E, V(-16.2, 0.8, -33.65), this.tt + 0.5, 8, 0.7);
        this.f = [[-15.3, -31.6, WARM(0)], [-15.3, -35.6, TOWNFOLK(4)], [-14.4, -30.5, Object.assign(WARM(1), { scale: 0.7 })]].map(([x, z, c], i) => { const h = E.human(c, x, z, H); h.ph = i * 0.4; return h; }); },
      update(E, lt, t) { tumble(this.p, t, this.tt, V(1.5, 2.6, -22), this.door, 6, 0.5, 5); if (t > this.tt + 0.5) { this.p.position.copy(this.door); this.p.rotation.set(0, 0.3, 0); }
        const got = t > this.tt + 0.55; this.f.forEach(h => h.setExpr(got ? 'joy' : 'wow').apply(got ? E.A.cheer(t, h.ph) : E.A.idle(t, h.ph)));
        E.cam([-5.5, 4.2, -24.5], [-15.4, 2.4, -33.2], { fov: 50 }); } },
    { at: 'last', name: 'last', noTowers: true, snow: 1.0,
      enter(E) { storm(E, 0, END.z + 10); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); const ts = S('last') + 0.45; for (let i = 0; i < 8; i++) E.breath(ts + i * 0.04, V((i % 2 ? 1 : -1) * 1.5, 0.4, END.z - 4.5), V((i % 2 ? 1 : -1), 0.6, -0.4), { size: 1.0, life: 0.6, spread: 2.2, rise: 0.3, color: '#ffffff', opacity: 0.85, n: 1 }); },
      update(E, lt, t) { const u = clamp(lt / 0.6); this.s.position.set(0, 0, lerp(END.z + 22, END.z, easeOut(u))); this.s.rotation.set(0, H, -0.08 * (1 - u)); if (u < 1) rigRun(this.s, t, 2.4 * (1 - u)); gface(this.s.userData.gary, u < 1 ? 'det' : 'worried');
        this.s.userData.kid.setExpr('wow').apply(E.A.idle(t)); this.s.userData.santa.setExpr('wow').apply(E.A.sit());
        E.cam([5.0, 4.6, END.z + 28], [0, 9, END.z - 40], { fov: 52 }); } },
    { at: 'last@4', name: 'mountain', noTowers: true, snow: 1.0,
      enter(E) { storm(E, 0, END.z - 20); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); this.s.position.copy(RIG_END); this.s.rotation.set(0, H, 0); },
      update(E, lt, t) { E.fog.near = 30; E.fog.far = 260; gface(this.s.userData.gary, 'worried'); this.s.userData.kid.setExpr('wow').apply(lookUp(t)); this.s.userData.santa.setExpr('wow').apply(Object.assign(E.A.sit(), { headX: -20 }));
        E.camMove({ pos: [6.5, 3.0, END.z + 8], look: [0, 10, MT.z], fov: 54 }, { pos: [6.0, 3.4, END.z + 7], look: [0, MTH + 2.5, MT.z], fov: 30 }, lt / 1.06, easeInOut); } },
    { at: 'breath', name: 'gary-look', noTowers: true, snow: 1.0,
      enter(E) { storm(E, 0, END.z); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); this.s.position.copy(RIG_END); this.s.rotation.set(0, H, 0); },
      update(E, lt, t) { const g = this.s.userData.gary, u = easeInOut(clamp((lt - 0.1) / 0.4)); g.rotation.y = 2.3 * u; g.position.set(4.3 - 0.9 * u, 0.05, 0.5 * u); gface(g, 'worried'); blink(g, t, 0.2);
        this.s.userData.santa.setExpr('wow').apply(E.A.sit()); this.s.userData.kid.root.visible = false;
        E.cam([1.8, 6.6, END.z + 3.0], [0.2, 3.0, END.z - 4.6], { fov: 50 }); } },
    { at: 'breath@4', name: 'inhale', noTowers: true, snow: 1.0,
      enter(E) { storm(E, 0, END.z); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); this.s.position.copy(RIG_END); this.s.rotation.set(0, H, 0); this.k = this.s.userData.kid; this.k.root.rotation.y = -H;
        this.s.updateMatrixWorld(true); this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k), t0 = W('breath', 4);
        for (let i = 0; i < 18; i++) { const a = i * 2.4, p = V(m.x + Math.sin(a) * 3.0, m.y + 0.6 + Math.cos(a * 1.3) * 1.4, m.z + 3.0 + Math.cos(a) * 1.2); E.breath(t0 + 0.1 + i * 0.08, p, m.clone().sub(p), { color: '#ffffff', size: 0.22, life: 0.5, spread: 1, rise: 0, opacity: 0.4, glow: 0.4, n: 2 }); } },
      update(E, lt, t) { const k = clamp((t - W('breath', 8)) / 0.8); this.k.setExpr(k > 0 ? 'strain' : 'determined').apply({ lean: -6 * k, armLx: -20, armRx: -20, armLz: -30 * k, armRz: 30 * k, headX: -10 * k }); inflate(this.k, easeOut(k));
        E.overlay.speed = 0.3 + 0.5 * k; E.camMove({ pos: [1.8, 4.6, END.z + 13], look: [0, 4.6, END.z + 1.4], fov: 46 }, { pos: [1.4, 4.8, END.z + 10.5], look: [0, 4.8, END.z + 1.4], fov: 46 }, lt / 1.72); } },
    { at: 'bighuss', name: 'big-huss', noTowers: true, snow: 1.0,
      enter(E) { storm(E, 0, END.z - 4); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); this.k = this.s.userData.kid; this.k.root.rotation.y = -H; this.th = S('bighuss') + 0.03;
        this.s.position.copy(RIG_END); this.s.rotation.set(0, H, 0); this.s.updateMatrixWorld(true); this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k);
        for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 0.06 + (i % 5) * 0.04; const dir = V(Math.cos(a) * r, 0.12 + Math.sin(a) * r, 1).normalize();
          E.breath(this.th + i * 0.012, m, dir, { size: 1.0 + (i % 4) * 0.35, life: 0.9, spread: 14 * (0.7 + (i % 7) * 0.05), rise: 0, color: '#ffffff', opacity: 0.85, glow: 0.6, n: 1 }); } },
      update(E, lt, t) { const d = Math.max(0, t - this.th); this.s.position.copy(launchP(d)); this.s.rotation.set(0, H, Math.min(0.45, d * 0.9)); rigRun(this.s, t, 2.8);
        this.k.setExpr('huss').apply({ lean: 14, armRx: -40, armLx: -40, armLz: -30, armRz: 30, headX: -8 }); inflate(this.k, 1 - easeOut(clamp(d / 0.25))); gface(this.s.userData.gary, 'wow'); this.s.userData.santa.setExpr('shocked').apply(Object.assign(E.A.sit(), { armLx: -170, armRx: -170 }));
        E.overlay.flash = Math.max(0, 0.85 - d * 5); E.overlay.zoomPunch = Math.max(0, 0.08 - d * 0.3);
        const lp = launchP(d); E.cam([13.0, 5.5 + lp.y * 0.5, END.z + 4.0 - (END.z - lp.z) * 0.4], [lp.x, lp.y + 4.0, lp.z + 1.0], { fov: 54, shake: Math.max(0, 0.14 - d * 0.12), t }); } },
    { at: 'bighuss', offset: 1.16, name: 'launch', noTowers: true, snow: 1.0,
      enter(E) { storm(E, 0, END.z - 30); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); this.th = S('bighuss') + 0.03; this.g = glow(E, 10, GOLD, 0.5);
        for (let i = 0; i < 14; i++) { const d = 1.16 + i * 0.08, p = launchP(d); E.breath(this.th + d, V(p.x, p.y + 1.6, p.z + 2.5), V(0, -0.2, 1), { size: 1.2, life: 0.9, spread: 1.5, rise: 0, color: '#ffffff', opacity: 0.75, n: 1 }); } },
      update(E, lt, t) { const d = t - this.th, p = launchP(d); this.s.position.copy(p); this.s.rotation.set(0, H, 0.35 * (1 - clamp((d - 1.6) / 0.8))); rigRun(this.s, t, 1.6); gface(this.s.userData.gary, 'joy');
        this.s.userData.kid.root.rotation.y = H; this.s.userData.kid.setExpr('joy').apply({ armRx: -160, armLx: -160 }); this.g.position.set(p.x, p.y + 2, p.z - 3);
        E.fog.near = 30; E.fog.far = 260; E.cam([15, 4 + p.y * 0.45, p.z + 18], [p.x, p.y + 2.5, p.z - 2], { fov: 58 }); } },
    { at: 'flew', name: 'flew', noTowers: true, snow: 0.9,
      enter(E) { storm(E, 0, MT.z); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); this.gl = glow(E, 9, GOLD, 0.55); },
      update(E, lt, t) { const p = V(lerp(-4, 4, lt / 0.8), MTH + 15 + Math.sin(t * 3) * 0.3, MT.z + 6); this.s.position.copy(p); this.s.rotation.set(0, 0.15, 0.06); rigRun(this.s, t, 1.4); gface(this.s.userData.gary, 'joy');
        this.s.userData.kid.setExpr('joy').apply({ armRx: -160, armLx: -160 }); this.s.userData.santa.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -160 }));
        this.gl.position.set(p.x + 5.2, p.y + 2.2, p.z - 1); E.fog.near = 30; E.fog.far = 260; E.cam([p.x + 3.4, p.y + 1.8, p.z + 17], [p.x + 2.9, p.y + 1.8, p.z], { fov: 50 }); } },
    { at: 'flew@3', name: 'first', noTowers: true, snow: 0.9,
      enter(E) { storm(E, 0, MT.z); this.s = sleighRig(E, 1.2, { gary: true, kid: true }); sparks(E, W('flew', 3) + 0.1, V(5.6, MTH + 18, MT.z + 6), 12, { color: GOLD, spread: 2.4 }); },
      update(E, lt, t) { const p = V(lerp(0, 1.5, lt / 1.18), MTH + 15 + Math.sin(t * 3) * 0.3, MT.z + 6); this.s.position.copy(p); this.s.rotation.set(0, 0.15, 0.04); rigRun(this.s, t, 1.4); const g = this.s.userData.gary; gface(g, 'joy'); blink(g, t);
        this.s.userData.kid.setExpr('joy').apply(E.A.cheer(t, 0)); this.s.userData.santa.setExpr('joy').apply(Object.assign(E.A.sit(), { armRx: -160, armLx: -160 }));
        E.fog.near = 30; E.fog.far = 260; E.cam([p.x + 13.5, p.y + 2.8, p.z + 6.5], [p.x + 5.6, p.y + 2.6, p.z - 0.6], { fov: 48 }); } },
    { at: 'turns', name: 'roof', noTowers: true, snow: 0.7,
      enter(E) { storm(E, 0, MT.z, 1); this.s = sleighRig(E, 1.1, { gary: true, kid: true }); this.pr = E.add(P.present('#e23b3b', '#ffd23f', 0.8)); this.tp = W('turns', 4); this.tl = S('turns') + 0.45;
        poof(E, V(ROOF.x, ROOF.y + 1.4, ROOF.z), this.tl, 8, 0.8); sparks(E, this.tp + 0.42, CHIM.clone().add(V(0, 0.4, 0)), 10, { color: GOLD }); },
      update(E, lt, t) { const u = clamp(lt / 0.45); this.s.position.set(ROOF.x - 1.2, lerp(ROOF.y + 6, ROOF.y + 1.0, easeOut(u)), lerp(ROOF.z + 6, ROOF.z, easeOut(u))); this.s.rotation.set(0, -0.15, 0); if (u < 1) rigRun(this.s, t, 1.2); gface(this.s.userData.gary, 'joy');
        this.s.userData.kid.setExpr('joy').apply(E.A.idle(t)); this.s.userData.santa.setExpr('joy').apply(Object.assign(E.A.sit(), t > this.tp ? { armRx: -100 } : {}));
        tumble(this.pr, t, this.tp, V(ROOF.x, ROOF.y + 4, ROOF.z), CHIM.clone().add(V(0, -0.6, 0)), 2.0, 0.4, 4); if (t > this.tp + 0.4) this.pr.visible = false;
        MTN.win.material.emissiveIntensity = t > this.tp + 0.4 ? 3.2 : 1.8; E.fog.near = 30; E.fog.far = 260;
        E.camMove({ pos: [7.5, ROOF.y + 3.6, ROOF.z + 14.5], look: [0.6, ROOF.y + 2.2, ROOF.z], fov: 52 }, { pos: [6.5, ROOF.y + 3.2, ROOF.z + 13], look: [0.6, ROOF.y + 2.4, ROOF.z], fov: 52 }, lt / 1.6); } },
    { at: 'turns@6', name: 'push', noTowers: true, snow: 0.6,
      enter(E) { storm(E, 0, MT.z, 1); this.g = gary(E, ROOF.x + 1.2, ROOF.z + 3.2, Math.PI, { y: MTH, face: 'joy' }); this.k = E.human(KID, ROOF.x - 2.1, ROOF.z + 3.4, H); this.k.root.position.y = MTH; this.gl = glow(E, 8, GOLD, 0.45); this.gl.position.set(ROOF.x, MTH + 3.5, ROOF.z + 3.4);
        sparks(E, W('turns', 10), V(ROOF.x - 0.2, MTH + 4.6, ROOF.z + 3.4), 10, { color: GOLD, spread: 1.8 }); },
      update(E, lt, t) { const r = this.g.userData.r; still(this.g); blink(r, t); gface(r, 'joy'); MTN.win.material.emissiveIntensity = 3.2;
        this.k.setExpr('happy').apply({ armLx: -52, armRx: -52, armLz: -28, armRz: 28, lean: 6, headY: -10 }); E.fog.near = 30; E.fog.far = 260;
        E.camMove({ pos: [ROOF.x - 0.6, MTH + 4.6, ROOF.z + 17.5], look: [ROOF.x - 0.4, MTH + 2.5, ROOF.z + 3.0], fov: 46 }, { pos: [ROOF.x - 0.6, MTH + 4.4, ROOF.z + 15.5], look: [ROOF.x - 0.4, MTH + 2.6, ROOF.z + 3.0], fov: 46 }, lt / 1.15); } },

    // ================= JULY =================
    { at: 'now', name: 'july', snow: 0,
      enter(E) { summer(E, 2, 10); this.lb = sprite(E, julyTex, 4.4, 1.47); this.lb.visible = false; },
      update(E, lt, t) { E.overlay.whip = Math.max(0, 1 - lt / 0.22); E.overlay.heat = 0.6; popSp(this.lb, t, W('now', 2), 4.4, 1.47); this.lb.position.set(0, 9.6, 8);
        E.camMove({ pos: [3.5, 5.0, 26], look: [0, 7.0, 4], fov: 54 }, { pos: [3.0, 5.4, 24], look: [0, 7.4, 4], fov: 54 }, lt / 0.88); } },
    { at: 'now@3', name: 'lazy', snow: 0,
      enter(E) { summer(E, 13, 10); const cols = ['#ff4fa3', '#3fb6ff', '#ffd23f'];
        this.d = [[13.2, 14.0, 0.4], [12.6, 6.0, -0.5], [13.8, -2.0, 0.2]].map(([x, z, yaw], i) => { const tw = mesh(box(4.6, 0.08, 2.4), mat(cols[i])); tw.position.set(x + 0.4, 0.05, z); tw.rotation.y = yaw; E.add(tw);
          const g = deer(E, { s: 1.35 }); g.position.set(x, 0, z); g.rotation.y = Math.PI + yaw; g.userData.r.scale.z = 1.35 * 1.5; shades(g.userData.r); lounge(g, 1); return g; });
        this.fan = E.human(TOWNFOLK(6), 15.2, 8.6, faceTo(15.2, 8.6, 12.6, 6)); this.tj = W('now', 8) - 0.1; poof(E, V(12.6, 0.4, 6.0), this.tj + 0.5, 8, 0.8, '#e8dcc0'); },
      update(E, lt, t) { const j = clamp((t - this.tj) / 0.5), g = this.d[1]; g.position.y = j > 0 && j < 1 ? Math.sin(j * Math.PI) * 1.4 : 0; lounge(g, j > 0 && j < 1 ? 0.2 : 1); g.rotation.z = j >= 1 ? 0.1 : 0;
        this.fan.setExpr('neutral').apply({ armRx: -100 + Math.sin(t * 12) * 30, armRz: -10 }); E.overlay.heat = 0.6;
        E.camMove({ pos: [2.5, 6.6, 20], look: [12.6, 1.6, 6.0], fov: 52 }, { pos: [3.5, 6.0, 18.5], look: [12.6, 1.6, 6.0], fov: 52 }, lt / 2.31); } },
    { at: 'except3', name: 'except3', snow: 0,
      enter(E) { summer(E, 0, 4); this.g = gary(E, 0, 0, 0, { rider: KID, rs: 0.55, face: 'joy' }); this.g.userData.r.userData.shades.visible = true; },
      update(E, lt, t) { const p = V(lerp(-6, 2, lt / 0.95), 13.5, 0); fly(this.g, t, p, 0.2, 0, 0.9); this.g.userData.h.setExpr('joy').apply(RIDE({ armRx: -10, armRz: 150 + Math.sin(t * 12) * 18 })); E.overlay.heat = 0.45;
        E.camMove({ pos: [p.x + 2.4, 14.4, 8.6], look: [p.x + 1.0, 15.4, 0], fov: 50 }, { pos: [p.x + 2.0, 14.6, 7.4], look: [p.x + 1.0, 15.5, 0], fov: 50 }, lt / 0.95); } },
    { at: 'huss3', name: 'final-huss', snow: 0,
      enter(E) { summer(E, 0, 4); this.g = gary(E, 0, 0, 0, { rider: KID, rs: 0.55, face: 'joy' }); this.g.userData.r.userData.shades.visible = true; this.ts = E.hussTimes('huss3').slice(0, 3); this.h = this.g.userData.h;
        this.ts.forEach(h => { this.pose(E, h); this.g.updateMatrixWorld(true); E.breath(h, E.mouthPos(this.h), V(1, 0.2, 0), { size: 0.45, life: 0.7, spread: 1.6, color: '#ffffff', opacity: 0.8, n: 3 }); }); },
      pose(E, t) { const lt = t - S('huss3'), boost = this.ts.reduce((a, h) => a + (t > h ? easeOut(clamp((t - h) / 0.25)) : 0), 0), p = V(-3 + 1.6 * lt + boost * 1.8, 14 + boost * 0.4, 0); fly(this.g, t, p, 0.15, 0, 1.0);
        const k = hussAt(this.ts, t); this.h.setExpr(k > 0.05 ? 'huss' : 'joy').apply(RIDE({ armLx: -40 - 60 * k, armRx: -40 - 60 * k })); return { p, k }; },
      update(E, lt, t) { const { p, k } = this.pose(E, t); E.overlay.speed = 0.3 * k; punchAt(E, t, this.ts);
        E.cam([p.x + 1.5, p.y + 1.4, 10.5], [p.x + 0.6, p.y + 2.8, 0], { fov: 50 }); } },
    { at: 'huss3@3', name: 'finale', snow: 0,
      enter(E) { summer(E, 0, 4); this.g = gary(E, 0, 0, 0, { rider: KID, rs: 0.55, face: 'joy' }); this.g.userData.r.userData.shades.visible = true; this.ts = E.hussTimes('huss3').slice(3); this.c = new T.CatmullRomCurve3([V(-12, 15, 2), V(-2, 14.5, 0), V(4, 17, -1), V(1.5, 21, -2), V(-3, 18.5, -1), V(1, 15, 0), V(12, 16.5, 2)]); },
      update(E, lt, t) { const u = clamp(lt / 1.55), p = this.c.getPointAt(u), d = this.c.getTangentAt(u); this.g.position.copy(p); this.g.rotation.set(0, 0, Math.atan2(d.y, d.x)); P.gallop(this.g.userData.r, t * 1.0);
        const k = hussAt(this.ts, t); this.g.userData.h.setExpr(k > 0.05 ? 'huss' : 'joy').apply(RIDE({ armLx: -40 - 60 * k, armRx: -40 - 60 * k }));
        E.camMove({ pos: [0.5, 15, 17], look: [0, 17.5, 0], fov: 56 }, { pos: [0.5, 16.5, 24], look: [0, 17.5, 0], fov: 56 }, u, easeInOut); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E) => { E.envName = null; MTN.win.material.emissiveIntensity = 1.8; };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2); towers(!s.noTowers); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.1 }, { at: 'hook@4', sfx: 'whoosh', offset: 0.35 }, { at: 'hook@4', sfx: 'jingle', offset: 0.1 },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'crickets', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'baker', music: 'party' }, { at: 'baker', sfx: 'whoosh', offset: 0.2 }, { at: 'baker@6', sfx: 'whoosh', offset: -0.1 }, { at: 'baker@8', sfx: 'boom_soft', offset: 0.18 }, { at: 'baker@9', sfx: 'sparkle' },
  { at: 'grandma', sfx: 'whoosh', offset: 0.3 }, { at: 'grandma@5', sfx: 'bell' }, { at: 'grandma@6', sfx: 'squawk', offset: 0.1 }, { at: 'grandma@8', sfx: 'squawk' },
  { at: 'patrick', sfx: 'whoosh', offset: 0.1 }, { at: 'patrick@6', sfx: 'whoosh' }, { at: 'patrick@7', sfx: 'panic', offset: 0.1 },
  { at: 'ours@3', sfx: 'sparkle' }, { at: 'gary@1', sfx: 'scratch' }, { at: 'gary@2', sfx: 'splat', offset: 0.02 }, { at: 'gary@3', sfx: 'whoosh', offset: 0.15 },
  { at: 'fast', sfx: 'whoosh' }, { at: 'fast', sfx: 'wind', offset: 0.1 }, { at: 'fast@2', sfx: 'whoosh', offset: 0.3 },
  { at: 'bully', sfx: 'chatter_s' }, { at: 'train', music: 'night' }, { at: 'train', sfx: 'whoosh', offset: 0.5 },
  { at: 'jump@1', sfx: 'whoosh' }, { at: 'jump@2', sfx: 'whoosh', offset: 0.05 },
  { at: 'almost', music: 'tension' }, { at: 'almost@0', sfx: 'splat', offset: 0.62 }, { at: 'almost@1', sfx: 'splat', offset: 0.62 }, { at: 'almost@2', sfx: 'splat', offset: 0.62 },
  { at: 'eve', music: 'musicbox' }, { at: 'eve@2', sfx: 'jingle' }, { at: 'storm', music: 'tension' }, { at: 'storm', sfx: 'wind' }, { at: 'storm@2', sfx: 'wind' },
  { at: 'frozen', sfx: 'freeze', offset: 0.26 }, { at: 'frozen', sfx: 'freeze', offset: 0.52 }, { at: 'frozen', sfx: 'freeze', offset: 0.77 }, { at: 'frozen@3', sfx: 'freeze' }, { at: 'frozen@4', sfx: 'wind' },
  { at: 'santa', sfx: 'whoosh' }, { at: 'santa', sfx: 'boom', offset: 0.32 }, { at: 'mayorq', sfx: 'panic' }, { at: 'mayorq', sfx: 'chatter_s', offset: 0.2 },
  { at: 'looked', music: 'duck' }, { at: 'looked', sfx: 'whoosh', offset: 0.02 },
  { at: 'ran', music: 'party' }, { at: 'ran@2', sfx: 'whoosh' }, { at: 'ran@2', sfx: 'jingle' }, { at: 'every', sfx: 'jingle' }, { at: 'every@2', sfx: 'whoosh' }, { at: 'every@4', sfx: 'plops', offset: 0.35 }, { at: 'every@4', sfx: 'cheer', offset: 0.4 },
  { at: 'last', sfx: 'scratch', offset: 0.3 }, { at: 'last@4', music: 'duck' }, { at: 'last@4', sfx: 'wind' },
  { at: 'breath', music: 'riser' }, { at: 'breath@4', sfx: 'inhale', offset: 0.1 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'wind', offset: 0.1 }, { at: 'bighuss', sfx: 'jingle', offset: 1.2 },
  { at: 'flew', music: 'triumph' }, { at: 'flew', sfx: 'cheer', offset: 0.1 }, { at: 'flew@3', sfx: 'sparkle', offset: 0.1 },
  { at: 'turns', sfx: 'boom_soft', offset: 0.45 }, { at: 'turns@4', sfx: 'whoosh', offset: 0.05 }, { at: 'turns@4', sfx: 'sparkle', offset: 0.42 }, { at: 'turns@10', sfx: 'sparkle' },
  { at: 'now', music: 'summer' }, { at: 'now', sfx: 'whoosh' }, { at: 'now', sfx: 'birds', offset: 0.2 }, { at: 'now@8', sfx: 'splat', offset: 0.4 },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'whoosh', offset: 0.05 },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@5', sfx: 'cheer', offset: 0.3 }, { at: 'huss3@3', sfx: 'whoosh', offset: 0.1 },
];
