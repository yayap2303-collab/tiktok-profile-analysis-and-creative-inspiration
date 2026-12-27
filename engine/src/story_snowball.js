// "In this town, every snowball has perfect aim. Except mine."  (the backyard snowball war)
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, mat, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ffffff' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const MAILMAN = { skin: '#9c6a45', shirt: '#3a5fa8', style: 'plain', pants: '#2b3f6b', hat: 'cap', capColor: '#2b3f6b', shoes: '#1d1d1d', face: { mustache: true }, hairColor: '#1d1d1d' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });
// our street: beanies + puffers;  Patrick's street: dark caps + hoodies
const TEAM = (i) => Object.assign(TOWNFOLK(i + 1), { hat: 'beanie', beanie: ['#e23b3b', '#3b7be2', '#ffd23f', '#9b59b6'][i % 4], pompom: '#ffffff', style: 'puffer', shirt: ['#3fb6ff', '#ff4fa3', '#7a5cff', '#2ecc71'][i % 4], scarf: ['#ffffff', '#ffd23f', '#e23b3b', '#3b7be2'][i % 4], mittens: '#ffffff', hair: null });
const RIVAL = (i) => Object.assign(TOWNFOLK(i + 4), { hat: 'cap', capColor: ['#1d1d24', '#5a1f1f', '#1f3a2a', '#2a2a5a'][i % 4], style: 'hoodie', shirt: ['#5a5f6b', '#8a2be2', '#2f4f4f', '#7a3b2e'][i % 4], scarf: null, hair: null });

const H = Math.PI / 2, YEL = '#ffe14a', GOLD = '#ffc93c';

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s;
  const FF = V(58, 0, 4);                     // the snowball battlefield (open field behind the right-hand houses)
  const HILL = V(FF.x - 5, 0, FF.z + 47);     // the sledding hill
  const PINE = V(FF.x + 1, 0, FF.z + 18.5);   // the giant snow-loaded pine behind Patrick's team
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
  const field = (E, x = FF.x, z = FF.z) => day(E, x, z);
  const dusk = (E, x, z) => { E.setEnv('winter-dusk'); town(E, 0.45, 0.6); E.focus(x, 0, z); };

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
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const hussAt = (ts, t) => { let k = 0; for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.3) k = Math.max(k, Math.sin(d / 0.3 * Math.PI)); } return k; };
  const hussPose = (k) => ({ lean: 8 * k, armLx: -30 - 50 * k, armRx: -30 - 50 * k, armLz: 20, armRz: -20, headX: -6 * k, bob: -0.1 * k });
  const punchAt = (E, t, ts, a = 0.05) => { for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.18) E.overlay.zoomPunch = Math.max(E.overlay.zoomPunch || 0, a * (1 - d / 0.18)); } };
  const inflate = (h, k) => h.body.scale.set(1 + 0.55 * k, 1 + 0.25 * k, 1 + 0.55 * k);
  const poof = (E, pos, t0, n = 8, s = 1) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0, V(pos.x, pos.y + (i % 3) * 0.6 * s, pos.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 1.1 * s, life: 0.6, spread: 2.0 * s, rise: 0.4, color: '#ffffff', opacity: 0.9, glow: 0.3, n: 1 }); } };
  const lookUp = (t, ph = 0) => ({ headX: -28 + Math.sin((t + ph) * 2) * 3, armLz: -6, armRz: 6, bob: Math.sin((t + ph) * 2.2) * 0.02 });
  const crouch = (t, ph = 0) => ({ bob: -0.7, lean: 18, legLx: -40, legRx: -40, armLx: -100, armRx: -100, armLz: 30, armRz: -30, headX: 10 + Math.sin((t + ph) * 30) * 2 });
  const crossed = { armLx: -80, armRx: -80, armLz: 32, armRz: -32 };

  // ---------------- snowballs ----------------
  const SB = mat('#ffffff', { roughness: 0.55 });
  const splat = (E, p, t0, n = 9, s = 1) => { for (let i = 0; i < n; i++) { const a = i * 2.39996; E.breath(t0, p, V(Math.cos(a), 0.35 + (i % 3) * 0.3, Math.sin(a)), { size: 0.34 * s, life: 0.45, spread: 1.3 * s, rise: 0.2, color: '#ffffff', opacity: 0.95, glow: 0.15, n: 1 }); } };
  // a snowball flying along a smooth path through the given points, with a short ghost trail and a splat at the end
  const flyBall = (E, pts, t0, dur, o = {}) => { const curve = new T.CatmullRomCurve3(pts.map(p => (p.isVector3 ? p.clone() : V(...p)))); const s = o.s ?? 1, ease = o.ease || ((x) => x);
    const m = mesh(sphere(0.32 * s, 14, 10), SB); m.visible = false; E.add(m);
    if (o.env) { const en = mesh(rbox(0.62, 0.42, 0.06, 0.03), mat('#f5e6c8')); en.position.set(0, 0, 0.3 * s); m.add(en); const st = mesh(box(0.14, 0.14, 0.02), mat('#e23b3b')); st.position.set(0.18, 0.1, 0.34 * s); m.add(st); }
    const tr = [0, 1, 2].map(i => { const q = new T.Mesh(new T.SphereGeometry(0.26 * s * (1 - i * 0.22), 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 - i * 0.15, depthWrite: false })); q.visible = false; E.add(q); return q; });
    const b = { m, curve, t0, t1: t0 + dur, end: curve.getPoint(1), at: (u) => curve.getPointAt(ease(clamp(u))), pos: (t) => curve.getPointAt(ease(clamp((t - t0) / dur))),
      update(t) { const u = (t - t0) / dur, on = u >= 0 && u <= 1 && !b.off; m.visible = on;
        tr.forEach((q, i) => { const v = u - (i + 1) * (o.gap ?? 0.035); q.visible = on && v > 0 && o.trail !== false; if (q.visible) q.position.copy(curve.getPointAt(ease(clamp(v)))); });
        if (on) { m.position.copy(curve.getPointAt(ease(clamp(u)))); if (!o.env) m.rotation.set(t * 9, t * 7, 0); } } };
    if (o.splat !== false) splat(E, b.end, t0 + dur, o.n ?? 9, o.ss ?? 1);
    return b; };
  const arc = (a, b, h) => { const A = a.isVector3 ? a : V(...a), B = b.isVector3 ? b : V(...b); const m = A.clone().lerp(B, 0.5); m.y = Math.max(A.y, B.y) + h; return [A, A.clone().lerp(m, 0.5).setY(lerp(A.y, m.y, 0.8)), m, m.clone().lerp(B, 0.5).setY(lerp(m.y, B.y, 0.2)), B]; };
  const hand = (h) => { h.root.updateMatrixWorld(true); const v = V(0, 0, 0); h.armR.localToWorld(v.set(0, h.armR.userData.hand ? h.armR.userData.hand.position.y - 0.55 : -1.9, 0.5)); return v; };
  const holdBall = (h, s = 1) => { const b = mesh(sphere(0.32 * s, 14, 10), SB); P.hold(h, b, 1); return b; };
  // overhand throw: wind-up then release at tr
  const throwPose = (t, tr) => { const u = clamp((t - tr + 0.38) / 0.5), back = easeOut(clamp(u / 0.72)), fwd = easeIn(clamp((u - 0.72) / 0.22));
    return { armRx: 65 * back - 200 * fwd, armRz: -6, armLx: -45 * back + 30 * fwd, lean: -6 * back + 16 * fwd, headX: -3 }; };
  const faceSnow = (h) => { const g = new T.Group(); const a = mesh(rbox(1.34, 0.98, 0.3, 0.14), SB); a.position.set(0, 0.62, 0.55); g.add(a);
    [[-0.5, 1.02, 0.7, 0.24], [0.46, 0.28, 0.66, 0.2], [0.12, 1.14, 0.62, 0.2], [-0.36, 0.2, 0.68, 0.16]].forEach(([x, y, z, r]) => { const b = mesh(sphere(r, 10, 8), SB); b.position.set(x, y, z); g.add(b); }); h.head.add(g); g.visible = false; return g; };

  // ---------------- set pieces ----------------
  const fort = (E, x, z, rot, n = 5) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; const blocks = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < n - (r === 2 ? 1 : 0); i++) { const b = mesh(rbox(1.5, 0.85, 1.1, 0.18), SB); b.position.set((i - (n - 1) / 2 + (r % 2) * 0.5) * 1.55, 0.43 + r * 0.86, 0); b.rotation.y = ((i * 7 + r * 3) % 5 - 2) * 0.03; b.userData.p0 = b.position.clone(); g.add(b); blocks.push(b); }
    E.add(g); g.userData.blocks = blocks; return g; };
  const hillSet = (E) => { const h = mesh(sphere(15, 44, 24), mat('#f6f9ff'), { cast: false }); h.scale.y = 0.42; h.position.set(HILL.x, -0.2, HILL.z); E.add(h);
    const pole = mesh(cyl(0.12, 0.12, 4.4, 8), mat('#8a5a2b')); pole.position.set(HILL.x, 6.0 + 2.2, HILL.z); E.add(pole);
    const fl = mesh(box(2.4, 1.4, 0.08), mat('#e23b3b')); fl.position.set(HILL.x + 1.25, 6.0 + 3.6, HILL.z); E.add(fl);
    [[-5, 4], [4.5, -3], [-2.5, -6]].forEach(([dx, dz], i) => { const s = mesh(rbox(1.0, 0.3, 2.4, 0.12), mat(['#e23b3b', '#3b7be2', '#ffd23f'][i])); s.position.set(HILL.x + dx, hillY(dx, dz) + 0.1, HILL.z + dz); s.rotation.y = i * 1.3; E.add(s); });
    return { h, fl, pole }; };
  const hillY = (dx, dz) => 0.42 * Math.sqrt(Math.max(0, 225 - dx * dx - dz * dz)) - 0.2;
  const giantPine = (E) => { const g = new T.Group(); g.position.copy(PINE); g.scale.setScalar(1.15);
    const trunk = mesh(cyl(0.7, 0.95, 4, 10), mat('#6b4423')); trunk.position.y = 2; g.add(trunk); const gm = mat('#1f5c3a');
    [[5.4, 5, 3.6], [4.3, 4.6, 6.7], [3.3, 4.2, 9.5], [2.2, 3.6, 12.0]].forEach(([r, h, y]) => { const c = mesh(cone(r, h, 9), gm); c.position.y = y; g.add(c); const sc = mesh(cone(r * 0.6, h * 0.4, 9), SB); sc.position.y = y + h * 0.31; g.add(sc); });
    const load = new T.Group(); [[0, 14.0, 0, 1.5], [-2.7, 9.7, 1.3, 1.35], [2.5, 9.9, -0.9, 1.4], [0.4, 10.5, 2.6, 1.2], [-3.5, 6.7, -1, 1.45], [3.7, 6.9, 1.5, 1.5], [0.2, 7.3, -3.4, 1.3], [-1.6, 12.6, -0.6, 1.1], [1.9, 12.3, 1.0, 1.05], [-0.8, 7.0, 3.6, 1.35]]
      .forEach(([a, b, c, r]) => { const m = mesh(sphere(r, 12, 10), SB); m.position.set(a, b, c); m.scale.y = 0.72; m.userData.p0 = m.position.clone(); load.add(m); });
    g.add(load); E.add(g); return { g, load, trunk }; };
  const mound = (E, x, z, r = 6.6) => { const m = mesh(sphere(r, 32, 18), SB, { cast: false }); m.scale.y = 0.45; m.position.set(x, -0.3, z); E.add(m); return m; };
  const moundY = (dx, dz, r = 6.6) => 0.45 * Math.sqrt(Math.max(0, r * r - dx * dx - dz * dz)) - 0.3;
  const beanieTop = (E, x, y, z, c) => { const g = new T.Group(); const b = mesh(new T.SphereGeometry(0.78, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(c)); g.add(b); const pp = mesh(sphere(0.24, 10, 8), mat('#ffffff')); pp.position.y = 0.8; g.add(pp); g.position.set(x, y, z); E.add(g); return g; };
  const capTop = (E, x, y, z, c, rot = 0) => { const g = new T.Group(); const b = mesh(new T.SphereGeometry(0.76, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(c)); b.scale.y = 0.7; g.add(b); const br = mesh(rbox(1.0, 0.1, 0.8, 0.04), mat(c)); br.position.set(0, 0.03, 0.78); g.add(br); g.position.set(x, y, z); g.rotation.set(-0.2, rot, 0.15); E.add(g); return g; };
  const mailbox = (E, x, z, rot) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; const p = mesh(box(0.24, 2.4, 0.24), mat('#6b4423')); p.position.y = 1.2; g.add(p);
    const b = mesh(rbox(1.0, 0.85, 1.5, 0.22), mat('#3b7be2')); b.position.y = 2.8; g.add(b); const fl = new T.Group(); fl.position.set(0.56, 2.55, 0.35); const f = mesh(box(0.07, 0.8, 0.3), mat('#e23b3b')); f.position.set(0, 0.4, 0); fl.add(f); g.add(fl); fl.rotation.x = H;
    g.userData.flag = fl; g.userData.slot = V(0, 2.8, 0.8); E.add(g); return g; };
  const labelPop = (txt, bg = YEL, fg = '#16161d') => labelTex(txt, { w: Math.max(512, 90 + txt.length * 74), h: 170, bg, fg, font: '900 112px "TikTok Sans", sans-serif', border: '#16161d', radius: 40 });
  const patTex = labelTex('PATRICK', { w: 640, h: 170, bg: '#7d3cff', fg: '#ffffff', font: '900 118px "TikTok Sans", sans-serif', border: '#ffffff', radius: 36 });
  const fightTex = labelPop('SNOWBALL WAR', '#e23b3b', '#ffffff'), foreverTex = labelPop('FOREVER'), teamTex = labelPop('OUR STREET', '#3b7be2', '#ffffff'), rivTex = labelPop('PATRICK’S STREET', '#7d3cff', '#ffffff');
  const novTex = canvasTex(256, 280, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 280); ctx.fillStyle = '#e23b3b'; ctx.fillRect(0, 0, 256, 84); ctx.fillStyle = '#ffffff'; ctx.font = '900 64px "TikTok Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NOV', 128, 44);
    ctx.fillStyle = '#16161d'; ctx.font = '900 140px "TikTok Sans", sans-serif'; ctx.fillText('1', 128, 182); ctx.strokeStyle = '#16161d'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 272); });
  // our team / Patrick's team on the battlefield (our fort at -z, theirs at +z)
  const OZ = FF.z - 12.5, RZ = FF.z + 13.5;
  const ourTeam = (E, o = {}) => { const xs = [-3.6, -1.2, 1.2, 3.6]; return xs.map((dx, i) => { const isKid = i === 2; const h = noCast(E.human(isKid ? KID : TEAM(i), FF.x + dx, o.z ?? OZ, o.rot ?? 0)); h.ph = i * 0.37; h.isKid = isKid; return h; }); };
  const rivals = (E, o = {}) => { const xs = [-4.2, -2.1, 0, 2.1, 4.2]; return xs.map((dx, i) => { const isP = i === 2; const h = noCast(E.human(isP ? PATRICK : RIVAL(i), FF.x + dx, o.z ?? RZ, o.rot ?? Math.PI)); h.ph = i * 0.41; h.isP = isP; return h; }); };
  const battle = (E, o = {}) => { field(E); const f1 = fort(E, FF.x, FF.z - 10.6, 0), f2 = fort(E, FF.x, FF.z + 11.4, Math.PI); const pine = giantPine(E); const hl = hillSet(E);
    [[-14, -4, 0.7], [15, 2, 0.8], [-13, 16, 0.75], [14, 22, 0.7], [-16, 30, 0.8]].forEach(([dx, dz, s]) => { const tr = P.bigTree(s); tr.position.set(FF.x + dx, 0, FF.z + dz); (tr.userData.bulbs || []).forEach(b => { b.visible = false; }); if (tr.userData.star) tr.userData.star.visible = false; E.add(tr); });
    return { f1, f2, pine, hl }; };
  const colorMeshes = (root, hexes) => { const out = []; root.traverse(c => { if (c.isMesh && c.material && c.material.color && hexes.includes(c.material.color.getHexString())) out.push(c); }); return out; };
  const topHat = (E, s = 1) => { const g = new T.Group(); const k = mat('#151515'); const br = mesh(cyl(0.95 * s, 0.95 * s, 0.08, 24), k); g.add(br); const tp = mesh(cyl(0.58 * s, 0.6 * s, 1.1 * s, 24), k); tp.position.y = 0.56 * s; g.add(tp);
    const rb = mesh(cyl(0.61 * s, 0.61 * s, 0.18 * s, 24), mat('#c0392b')); rb.position.y = 0.14 * s; g.add(rb); g.visible = false; return E.add(g); };
  const flyCap = (E, c = '#1d1d24') => { const g = new T.Group(); const m = mat(c); const d = mesh(rbox(1.36, 0.42, 1.3, 0.2), m); g.add(d); const b = mesh(rbox(1.1, 0.08, 0.7, 0.04), m); b.position.set(0, -0.18, 0.82); g.add(b); g.visible = false; return E.add(g); };
  const tumble = (o, t, t0, p0, p1, up, dur = 0.9, spin = 8) => { const u = clamp((t - t0) / dur); o.visible = t >= t0; if (!o.visible) return; o.position.lerpVectors(p0, p1, u); o.position.y += Math.sin(u * Math.PI) * up; o.rotation.set(u * spin, u * spin * 0.6, u * spin * 0.3); };
  const secT = {}, secTex = (n) => secT[n] || (secT[n] = labelTex('0:' + String(n).padStart(2, '0'), { w: 512, h: 170, bg: '#16161d', fg: '#ff4d4d', font: '900 120px "TikTok Sans", sans-serif', border: '#ff4d4d', radius: 30 }));
  const S = (id) => L(id).start;

  const shots = [
    // ================= HOOK: perfect aim =================
    { at: 'hook', name: 'hook', snow: 0.15,
      enter(E) { day(E, 2, 6); this.a = E.human(TEAM(1), -5.0, 10.0, faceTo(-5, 10, 8, -1.5)); this.a.ph = 0; this.hb = holdBall(this.a); this.tr = 0.62;
        this.b = E.human(RIVAL(1), 8.0, -1.5, Math.PI); this.b.ph = 0.5; this.hit = 1.62;
        this.ball = flyBall(E, [[-4.4, 5.4, 9.4], [-0.6, 7.0, 6.2], [4.4, 5.8, 3.4], [5.6, 4.8, 1.6], [6.0, 4.6, -0.3], [7.9, 4.9, -1.0]], this.tr, this.hit - this.tr, { n: 12 }); },
      update(E, lt, t) { this.hb.visible = t < this.tr; this.a.setExpr(t > this.hit ? 'laugh' : 'determined').apply(t > this.hit ? E.A.laughPoint(t) : throwPose(t, this.tr)); this.ball.update(t);
        const hit = t > this.hit; this.b.root.rotation.y = hit ? lerp(Math.PI, faceTo(8, -1.5, -5, 10), easeOut(clamp((t - this.hit - 0.12) / 0.25))) : Math.PI;
        this.b.setExpr(hit ? 'shocked' : 'happy').apply(hit ? Object.assign(E.A.idle(t), { armLx: -150, armRx: -150, armLz: 30, armRz: -30 }) : E.A.walk(t, 0.5, 0.6));
        E.camMove({ pos: [-8.2, 6.4, 15.4], look: [5.5, 3.6, 0.5], fov: 50 }, { pos: [-7.7, 6.2, 14.6], look: [5.5, 3.6, 0.5], fov: 50 }, lt / 2.17); } },
    { at: 'except1', name: 'except', snow: 0.15,
      enter(E) { day(E, -3, 6); this.k = E.human(KID, -3.0, 6.0, 0.3); this.hb = holdBall(this.k); },
      update(E, lt, t) { this.k.setExpr(lt < 0.3 ? 'neutral' : 'unimpressed').apply(Object.assign(E.A.idle(t), { armRx: -50, armRz: -6 }));
        E.camMove({ pos: [-1.2, 4.5, 14.0], look: [-2.8, 4.1, 6.0], fov: 44 }, { pos: [-1.4, 4.5, 13.2], look: [-2.8, 4.1, 6.0], fov: 44 }, lt / 0.87); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.15,
      enter(E) { day(E, -3, 6); this.k = E.human(KID, -3.0, 6.0, 0.3); this.hb = holdBall(this.k); this.ts = E.hussTimes('huss1'); this.ts.forEach((t0, i) => puff(E, this.k, t0, { turn: (i - 1) * 0.4 })); },
      update(E, lt, t) { this.k.setExpr('huss').apply(hussPose(hussAt(this.ts, t))); punchAt(E, t, this.ts);
        E.camMove({ pos: [-1.6, 4.6, 12.2], look: [-2.9, 4.4, 6.0], fov: 44 }, { pos: [-1.8, 4.6, 11.4], look: [-2.9, 4.4, 6.0], fov: 44 }, lt / 1.16); } },
    // around corners, through fences
    { at: 'aim', name: 'aim', snow: 0.15,
      enter(E) { day(E, -4, 2); this.a = E.human(TEAM(3), 4.5, 16.0, faceTo(4.5, 16, -3, -1)); this.hb = holdBall(this.a); this.tr = W('aim', 1) + 0.14;
        this.sm = E.snowman({ scarf: '#e23b3b', hat: 'tophat' }, -13.2, -2.4, H); this.hat = colorMeshes(this.sm.head || this.sm.root, ['151515', 'c0392b']); this.fh = topHat(E, 0.74);
        this.hit = W('aim', 11) + 0.32;
        this.ball = flyBall(E, [[4.0, 5.5, 15.2], [2.4, 6.2, 7.0], [-3.0, 5.2, -1.0], [-5.4, 4.6, -4.6], [-6.4, 4.4, -7.4], [-8.4, 3.0, -6.0], [-9.5, 1.3, -4.0], [-10.2, 0.72, -3.5], [-11.4, 1.6, -3.0], [-12.9, 4.9, -2.4]], this.tr, this.hit - this.tr, { n: 10, gap: 0.02 }); },
      update(E, lt, t) { this.hb.visible = t < this.tr; this.a.setExpr('determined').apply(throwPose(t, this.tr)); this.ball.update(t);
        const off = t > this.hit; this.hat.forEach(m => { m.visible = !off; }); tumble(this.fh, t, this.hit, V(-13.1, 5.3, -2.4), V(-15.6, 0.5, -3.2), 2.2, 0.7, 7);
        if (t < this.tr + 0.25) { E.cam([-0.6, 4.8, 24.0], [4.0, 4.2, 15.0], { fov: 48 }); return; }
        if (t > this.hit) { E.cam([-8.0, 4.4, 2.6], [-13.0, 4.0, -2.4], { fov: 50 }); return; }
        const u = clamp((t - this.tr) / (this.hit - this.tr)), p = this.ball.at(u), d = this.ball.curve.getTangentAt(clamp(u)), sd = V(-d.z, 0, d.x).normalize();
        E.cam([p.x - d.x * 4.6 + sd.x * 1.2, Math.max(1.4, p.y - d.y * 4.6 + 1.3), p.z - d.z * 4.6 + sd.z * 1.2], [p.x + d.x * 3, p.y + d.y * 3, p.z + d.z * 3], { fov: 58 }); } },
    // grandma, three streets away
    { at: 'grandma', name: 'grandma', snow: 0.15,
      enter(E) { day(E, 2, -20); this.g = E.human(GRANDMA, 2.0, -20.0, 0.15); this.hb = holdBall(this.g); this.tr = W('grandma', 1) + 0.06;
        this.ball = flyBall(E, [[2.3, 5.8, -19.4], [2.8, 12, -12], [3.2, 22, 8]], this.tr, 0.42, { splat: false }); },
      update(E, lt, t) { this.hb.visible = t < this.tr; this.g.setExpr('determined').apply(throwPose(t, this.tr)); this.ball.update(t);
        E.camMove({ pos: [5.8, 2.6, -11.8], look: [2.0, 4.4, -20], fov: 48 }, { pos: [5.6, 2.5, -12.4], look: [2.0, 4.6, -20], fov: 48 }, lt / 0.8); } },
    { at: 'grandma@3', name: 'mayor-hat', snow: 0.15,
      enter(E) { day(E, 1.5, 64); this.m = E.human(MAYOR, 1.5, 64.5, Math.PI); this.hat = colorMeshes(this.m.head, ['151515', 'c0392b']); this.fh = topHat(E, 1); this.hit = W('grandma', 4) + 0.06;
        this.ball = flyBall(E, [[1.0, 16, 44], [1.3, 10, 57], [1.5, 6.9, 64.4]], this.hit - 0.42, 0.42, { n: 10 }); },
      update(E, lt, t) { const off = t > this.hit; this.hat.forEach(m => { m.visible = !off; }); this.ball.update(t); tumble(this.fh, t, this.hit, V(1.5, 6.9, 64.5), V(2.2, 0.4, 70.5), 3.2, 1.0, 9);
        this.m.setExpr(off ? 'shocked' : 'happy').apply(off ? { armLx: -165, armRx: -165, armLz: 28, armRz: -28, headX: -8 } : E.A.idle(t));
        E.camMove({ pos: [2.8, 5.0, 54.8], look: [1.5, 5.6, 64.5], fov: 46 }, { pos: [2.6, 5.1, 55.8], look: [1.5, 5.6, 64.5], fov: 46 }, lt / 1.8); } },
    // the mailman doesn't walk anymore
    { at: 'mail', name: 'mail', snow: 0.15,
      enter(E) { day(E, 0, -32); const c = P.couch('#c0392b'); c.position.set(4.5, 0, -19.8); E.add(c); this.m = E.human(MAILMAN, 4.5, -19.7, 0); this.hb = holdBall(this.m);
        const bag = mesh(rbox(1.2, 0.9, 0.5, 0.12), mat('#8a5a2b')); bag.position.set(6.5, 1.4, -19.9); E.add(bag);
        this.mb = [[8.4, -30.0], [9.6, -40.0], [8.4, -50.0]].map(([x, z], i) => mailbox(E, x, z, -Math.PI * 0.25));
        this.tr = [0.18, 0.62, 1.06].map(d => S('mail') + d);
        this.balls = this.mb.map((b, i) => { b.updateMatrixWorld(true); const sl = b.localToWorld(b.userData.slot.clone()); return flyBall(E, arc(V(4.9, 5.6, -20.2), sl, 2.4 + i * 1.4), this.tr[i], 0.5 + i * 0.12, { env: true, n: 6, ss: 0.6 }); }); },
      update(E, lt, t) { const k = this.tr.findIndex(x => t < x + 0.1); const cur = k < 0 ? 2 : k; this.hb.visible = t < this.tr[2];
        this.m.setExpr('smirk').apply(Object.assign(E.A.sit(), throwPose(t, this.tr[cur]), { lean: -8, legLx: -90, legRx: -90, bob: -0.95 }));
        this.balls.forEach(b => b.update(t)); this.mb.forEach((b, i) => { const u = clamp((t - this.balls[i].t1) / 0.2); b.userData.flag.rotation.x = H * (1 - backOut(u)); });
        E.camMove({ pos: [3.0, 6.2, -5.8], look: [6.4, 3.0, -40.0], fov: 50 }, { pos: [3.1, 6.1, -6.8], look: [6.4, 3.0, -40.0], fov: 50 }, lt / 1.82); } },
    // mine: I aimed at Patrick
    { at: 'mine', name: 'mine', snow: 0.15,
      enter(E) { day(E, 2, 9); this.k = E.human(KID, -4.5, 9.0, faceTo(-4.5, 9, 8.5, 9.5)); this.hb = holdBall(this.k); this.p = E.human(PATRICK, 8.5, 9.5, faceTo(8.5, 9.5, -4.5, 9)); E.snowman({ scarf: '#3b7be2' }, 10.4, 12.0, -H);
        this.lb = sprite(E, patTex, 3.2, 0.85); this.lb.visible = false; this.tr = L('mine').end - 0.12;
        this.ball = flyBall(E, [[-4.0, 5.6, 8.7], [0.0, 6.4, 8.9], [3.0, 5.6, 9.1]], this.tr, 0.4, { splat: false }); },
      update(E, lt, t) { this.hb.visible = t < this.tr; this.k.setExpr('determined').apply(t > this.tr - 0.45 ? throwPose(t, this.tr) : E.A.idle(t)); this.ball.update(t);
        this.p.setExpr('smirk').apply(Object.assign(E.A.idle(t, 0.4), crossed)); popSp(this.lb, t, W('mine', 4), 3.2, 0.85); this.lb.position.set(8.5, 8.2, 9.5);
        E.camMove({ pos: [-8.6, 5.2, 6.0], look: [5.0, 3.8, 9.6], fov: 44 }, { pos: [-8.0, 5.1, 6.3], look: [5.0, 3.8, 9.6], fov: 44 }, lt / 1.8); } },
    { at: 'boomerang', name: 'u-turn', snow: 0.15,
      enter(E) { day(E, 4, 9); this.p = E.human(PATRICK, 8.5, 9.5, faceTo(8.5, 9.5, 2.0, 16.0)); E.snowman({ scarf: '#3b7be2' }, 10.4, 12.0, -H); this.k = E.human(KID, -4.5, 9.0, faceTo(-4.5, 9, 8.5, 9.5));
        this.stop = W('boomerang', 1) + 0.05; this.b1 = flyBall(E, [[1.0, 6.0, 9.0], [4.4, 5.3, 9.3], [6.9, 4.8, 9.4]], S('boomerang') - 0.05, this.stop - S('boomerang') + 0.05, { splat: false, ease: easeOut });
        this.b2 = flyBall(E, [[6.9, 4.8, 9.4], [6.3, 5.4, 9.9], [3.0, 5.8, 9.4], [-1.0, 5.2, 9.1]], this.stop + 0.12, 0.45, { splat: false, ease: easeIn }); },
      update(E, lt, t) { this.b1.update(t); this.b2.update(t); const hang = t >= this.stop && t < this.stop + 0.12; if (hang) { this.b1.m.visible = true; this.b1.m.position.set(6.9, 4.8 + Math.sin(t * 40) * 0.05, 9.4); }
        this.p.setExpr(t > this.stop ? 'shocked' : 'smirk').apply(Object.assign(E.A.idle(t, 0.4), crossed)); this.k.apply(Object.assign(E.A.idle(t), { armRx: -40 }));
        E.camMove({ pos: [7.2, 4.8, 20.6], look: [7.7, 4.4, 9.4], fov: 46 }, { pos: [7.2, 4.8, 19.8], look: [7.7, 4.4, 9.4], fov: 46 }, lt / 0.64); } },
    { at: 'boomerang@3', name: 'hit-me', snow: 0.15,
      enter(E) { day(E, -4, 9); this.k = E.human(KID, -4.5, 9.0, faceTo(-4.5, 9, 8.5, 9.5)); this.fs = faceSnow(this.k); this.hit = W('boomerang', 5) - 0.04;
        this.ball = flyBall(E, [[1.6, 5.6, 9.6], [-1.5, 5.0, 9.3], [-3.7, 4.65, 9.05]], this.hit - 0.3, 0.3, { n: 12 }); },
      update(E, lt, t) { this.ball.update(t); const hit = t > this.hit; this.fs.visible = hit; this.k.setExpr('neutral').apply(hit ? Object.assign(E.A.idle(t), { lean: -10 * clamp(1 - (t - this.hit) / 0.3), headX: -12 }) : E.A.idle(t));
        if (hit && t < this.hit + 0.12) E.overlay.zoomPunch = 0.06;
        E.cam([1.6, 4.7, 10.4], [-4.5, 4.3, 9.0], { fov: 42, shake: hit ? 0.15 * clamp(1 - (t - this.hit) / 0.3) : 0, t }); } },
    { at: 'bully', name: 'bully', snow: 0.15,
      enter(E) { day(E, 8, 9); this.p = E.human(PATRICK, 8.5, 9.5, faceTo(8.5, 9.5, 3.0, 11.5)); E.snowman({ scarf: '#3b7be2' }, 10.4, 12.0, -H); },
      update(E, lt, t) { E.talk(this.p, 'bully', t, 'laugh'); this.p.apply(E.A.laughPoint(t));
        E.camMove({ pos: [2.4, 4.8, 12.4], look: [8.6, 4.3, 9.8], fov: 46 }, { pos: [2.8, 4.8, 12.2], look: [8.6, 4.3, 9.8], fov: 46 }, lt / 1.45); } },
    // ================= THE WAR =================
    { at: 'fight', name: 'fight', snow: 0.15,
      enter(E) { this.s = battle(E); this.us = ourTeam(E); this.them = rivals(E); this.lb = sprite(E, fightTex, 6.4, 1.6); this.lb.visible = false;
        const t0 = S('fight'); this.thr = [];
        this.us.forEach((h, i) => { const tr = t0 + 0.25 + i * 0.42; this.thr.push([h, tr]); h.hb = holdBall(h); const p = h.root.position; flyBall(E, arc(V(p.x + 0.4, 5.4, p.z + 0.6), V(FF.x + (i - 1.5) * 2.2, 3.6, RZ - 1.6), 6), tr, 0.8, { n: 6 }); });
        this.them.forEach((h, i) => { const tr = t0 + 0.05 + i * 0.36; this.thr.push([h, tr]); h.hb = holdBall(h); const p = h.root.position; flyBall(E, arc(V(p.x - 0.4, 5.4, p.z - 0.6), V(FF.x + (i - 2) * 1.8, 3.4, OZ + 1.6), 6.5), tr, 0.8, { n: 6 }); });
        },
      update(E, lt, t) { this.thr.forEach(([h, tr]) => { h.hb.visible = t < tr; h.setExpr(h.isP ? 'smirk' : 'determined').apply(t < tr + 0.4 ? throwPose(t, tr) : E.A.idle(t, h.ph)); });
        popSp(this.lb, t, W('fight', 5) - 0.1, 6.4, 1.6); this.lb.position.set(FF.x, 12.6, FF.z + 2);
        E.camMove({ pos: [FF.x + 7.0, 11.2, FF.z - 27.5], look: [FF.x, 2.8, FF.z + 6], fov: 54 }, { pos: [FF.x + 6.2, 10.4, FF.z - 25.5], look: [FF.x, 2.8, FF.z + 6], fov: 54 }, lt / 1.96); } },
    { at: 'sides', name: 'ours', snow: 0.15,
      enter(E) { battle(E); this.us = ourTeam(E); this.us.forEach(h => { h.hb = holdBall(h); }); this.lb = sprite(E, teamTex, 5.0, 1.3); this.lb.visible = false; },
      update(E, lt, t) { this.us.forEach(h => h.setExpr('determined').apply(Object.assign(E.A.idle(t, h.ph), { armRx: -60 }))); popSp(this.lb, t, S('sides') + 0.05, 5.0, 1.3); this.lb.position.set(FF.x, 7.6, OZ);
        E.camMove({ pos: [FF.x + 0.6, 4.4, FF.z + 0.8], look: [FF.x, 4.0, OZ], fov: 60 }, { pos: [FF.x + 0.5, 4.3, FF.z - 0.2], look: [FF.x, 4.0, OZ], fov: 60 }, lt / 0.9); } },
    { at: 'sides@3', name: 'theirs', snow: 0.15,
      enter(E) { battle(E); this.them = rivals(E); this.them.forEach(h => { h.hb = holdBall(h); }); this.lb = sprite(E, patTex, 3.2, 0.85); this.lb.visible = false; this.lb2 = sprite(E, rivTex, 7.0, 1.3); this.lb2.visible = false; },
      update(E, lt, t) { this.them.forEach(h => h.setExpr(h.isP ? 'smirk' : 'unimpressed').apply(h.isP ? Object.assign(E.A.idle(t), crossed) : Object.assign(E.A.idle(t, h.ph), { armRx: -60 })));
        popSp(this.lb, t, W('sides', 3), 3.2, 0.85, W('sides', 6)); this.lb.position.set(FF.x, 7.4, RZ); popSp(this.lb2, t, W('sides', 6), 7.0, 1.3); this.lb2.position.set(FF.x, 8.4, RZ);
        E.camMove({ pos: [FF.x - 0.5, 4.6, FF.z - 1.0], look: [FF.x, 4.0, RZ], fov: 58 }, { pos: [FF.x - 0.5, 4.5, FF.z + 0.4], look: [FF.x, 4.0, RZ], fov: 58 }, lt / 1.71); } },
    { at: 'sides@8', name: 'hill', snow: 0.15,
      enter(E) { battle(E); [[-13, 6, 0.7], [12, 4, 0.75], [-9, -10, 0.6], [10, -9, 0.65]].forEach(([dx, dz, s]) => { const tr = P.bigTree(s); tr.position.set(HILL.x + dx, Math.max(0, hillY(dx, dz)) - 0.3, HILL.z + dz); (tr.userData.bulbs || []).forEach(b => { b.visible = false; }); if (tr.userData.star) tr.userData.star.visible = false; E.add(tr); });
        this.sl = noCast(E.human(TEAM(1), HILL.x + 2, HILL.z - 2, Math.PI)); this.sd = mesh(rbox(1.2, 0.3, 2.6, 0.12), mat('#e23b3b')); E.add(this.sd); this.lb = sprite(E, foreverTex, 4.6, 1.3); this.lb.visible = false; this.g = glow(E, 7, GOLD, 0); this.g.position.set(HILL.x + 0.6, 9.4, HILL.z); sparks(E, W('sides', 13) + 0.02, V(HILL.x + 0.6, 9.2, HILL.z), 12, { color: GOLD, spread: 2.6 }); },
      update(E, lt, t) { const sv = clamp(lt / 1.7), dz = lerp(-1.0, -13.2, easeIn(sv)), hy = Math.max(0, hillY(2.6, dz)); this.sl.root.position.set(HILL.x + 2.6, hy + 0.2, HILL.z + dz); this.sl.setExpr('joy').apply(Object.assign(E.A.sit(), { armLx: -150, armRx: -150, bob: -1.0 }));
        this.sd.position.set(HILL.x + 2.6, hy + 0.15, HILL.z + dz); this.sd.rotation.x = Math.atan2(0.42 * dz, Math.sqrt(Math.max(1, 218.2 - dz * dz))); this.sl.root.rotation.x = this.sd.rotation.x;
        const k = clamp((t - W('sides', 13)) / 0.25); this.g.material.opacity = 0.7 * k; popSp(this.lb, t, W('sides', 13), 4.6, 1.3); this.lb.position.set(HILL.x + 0.4, 12.4, HILL.z);
        E.camMove({ pos: [HILL.x + 2.6, 7.2, HILL.z - 29], look: [HILL.x + 0.8, 7.4, HILL.z], fov: 46 }, { pos: [HILL.x + 2.2, 7.8, HILL.z - 24.5], look: [HILL.x + 0.8, 7.8, HILL.z], fov: 46 }, lt / 1.88); } },
    { at: 'losing', name: 'losing', snow: 0.15,
      enter(E) { battle(E); this.us = ourTeam(E); this.hits = [0.2, 0.48, 0.74, 1.0].map(d => S('losing') + d); const who = [0, 3, 1, 2];
        this.fs = this.us.map(h => faceSnow(h)); this.hits.forEach((th, j) => { const h = this.us[who[j]], p = h.root.position; flyBall(E, [[p.x - 1.5, 9.0, p.z + 9], [p.x - 0.4, 6.2, p.z + 3.0], [p.x, 4.75, p.z + 0.55]], th - 0.36, 0.36, { n: 10 }); }); this.who = who; },
      update(E, lt, t) { this.us.forEach((h, i) => { const j = this.who.indexOf(i), th = this.hits[j], hit = t > th; this.fs[i].visible = hit && i !== 2;
          h.setExpr(hit ? (i === 2 ? 'shocked' : 'cry') : 'scared').apply(hit ? Object.assign(E.A.idle(t, h.ph), { lean: -14 * clamp(1 - (t - th) / 0.35), headX: -10 }) : crouch(t, h.ph)); });
        E.camMove({ pos: [FF.x + 5.8, 4.4, OZ + 9.0], look: [FF.x, 3.6, OZ], fov: 50 }, { pos: [FF.x + 5.2, 4.3, OZ + 8.2], look: [FF.x, 3.6, OZ], fov: 50 }, lt / 1.34); } },
    { at: 'nolook', name: 'no-look', snow: 0.15,
      enter(E) { battle(E); const tr = P.bigTree(0.62); tr.position.set(FF.x + 7.0, 0, FF.z + 7.6); (tr.userData.bulbs || []).forEach(b => { b.visible = false; }); if (tr.userData.star) tr.userData.star.visible = false; E.add(tr);
        this.p = E.human(PATRICK, FF.x + 7.0, FF.z + 10.2, 0.25); this.hb = holdBall(this.p); this.tr = W('nolook', 3); this.lb = sprite(E, patTex, 3.2, 0.85); this.lb.visible = false;
        this.ball = flyBall(E, [[FF.x + 7.0, 7.6, FF.z + 9.8], [FF.x + 6.4, 11.5, FF.z + 6], [FF.x + 4, 10, FF.z - 2]], this.tr, 0.6, { splat: false }); },
      update(E, lt, t) { this.hb.visible = t < this.tr; const u = clamp((t - this.tr + 0.35) / 0.45); this.ball.update(t);
        this.p.setExpr(t > this.tr - 0.5 ? 'sleep' : 'smirk').apply(Object.assign(E.A.idle(t), { armRx: lerp(-20, -205, easeIn(u)), armRz: -6, armLx: -10, lean: -4 }));
        popSp(this.lb, t, W('nolook', 0), 3.2, 0.85, W('nolook', 1) + 0.3); this.lb.position.set(FF.x + 7.0, 8.3, FF.z + 10.2);
        E.camMove({ pos: [FF.x + 4.8, 4.5, FF.z + 18.6], look: [FF.x + 6.8, 4.4, FF.z + 10.2], fov: 46 }, { pos: [FF.x + 5.2, 4.5, FF.z + 17.8], look: [FF.x + 6.8, 4.4, FF.z + 10.2], fov: 46 }, lt / 2.07); } },
    { at: 'nolook@7', name: 'hit-2', snow: 0.15,
      enter(E) { battle(E); this.us = ourTeam(E); this.k = this.us[2]; this.fs = faceSnow(this.k); this.hit = W('nolook', 7) + 0.3; const p = this.k.root.position;
        this.ball = flyBall(E, [[p.x + 3.0, 11.5, p.z + 12], [p.x + 1.0, 7.0, p.z + 4], [p.x, 4.75, p.z + 0.55]], this.hit - 0.42, 0.42, { n: 12 }); },
      update(E, lt, t) { this.ball.update(t); const hit = t > this.hit; this.fs.visible = hit; this.us.forEach(h => h.setExpr(h === this.k ? 'neutral' : 'scared').apply(h === this.k && hit ? Object.assign(E.A.idle(t), { lean: -12, headX: -14 }) : E.A.idle(t, h.ph)));
        if (hit && t < this.hit + 0.12) E.overlay.zoomPunch = 0.06;
        E.cam([FF.x + 2.4, 4.5, OZ + 6.8], [FF.x + 1.2, 4.3, OZ], { fov: 42, shake: hit ? 0.14 * clamp(1 - (t - this.hit) / 0.3) : 0, t }); } },
    { at: 'fort', name: 'fort', snow: 0.15,
      enter(E) { this.s = battle(E); this.us = ourTeam(E); const bl = this.s.f1.userData.blocks; this.order = [13, 9, 12, 4, 8, 3, 11, 0, 7, 2, 10, 1]; this.t0 = S('fort') + 0.08;
        this.order.forEach((bi, j) => { const b = bl[bi], w = b.getWorldPosition(V(0, 0, 0)); b.userData.th = this.t0 + j * 0.115; flyBall(E, [[w.x + 0.6, w.y + 5, w.z + 9], [w.x + 0.2, w.y + 1.6, w.z + 2.5], [w.x, w.y + 0.1, w.z + 0.6]], b.userData.th - 0.3, 0.3, { n: 6 });
          b.userData.dir = V((bi % 3 - 1) * 0.8, 1.6, -2.2 - (bi % 2)); });
        this.tm = sprite(E, secTex(1), 2.4, 0.8); },
      update(E, lt, t) { this.s.f1.userData.blocks.forEach(b => { const th = b.userData.th; if (th === undefined) return; const u = clamp((t - th) / 0.45); if (u <= 0) { b.position.copy(b.userData.p0); b.rotation.x = 0; return; }
          b.position.copy(b.userData.p0).addScaledVector(b.userData.dir, u * 1.6); b.position.y = Math.max(0.35, b.userData.p0.y + b.userData.dir.y * u * 1.6 - 9 * u * u * 0.45); b.rotation.x = u * 2.2; });
        this.us.forEach(h => h.setExpr(h.isKid ? 'shocked' : 'scared').apply(crouch(t, h.ph)));
        const n = Math.min(10, 1 + Math.floor(clamp((t - S('fort')) / (L('fort').end - S('fort'))) * 10)); this.tm.material.map = secTex(n); this.tm.position.set(FF.x - 0.4, 6.4, OZ + 0.6);
        E.camMove({ pos: [FF.x + 7.6, 4.8, OZ + 8.6], look: [FF.x - 0.4, 2.6, OZ + 0.6], fov: 50 }, { pos: [FF.x + 7.0, 4.6, OZ + 7.8], look: [FF.x - 0.4, 2.6, OZ + 0.6], fov: 50 }, lt / 1.63); } },
    { at: 'left', name: 'last-ball', snow: 0.15,
      enter(E) { const s = battle(E); s.f1.userData.blocks.forEach((b, i) => { if (![5, 6].includes(i)) b.visible = false; }); this.us = ourTeam(E); this.k = this.us[2]; this.hb = holdBall(this.k, 1.1); this.g = glow(E, 1.6, '#cfe9ff', 0.0);
        this.fs = this.us.map((h, i) => { const f = faceSnow(h); f.visible = i !== 2; return f; }); },
      update(E, lt, t) { this.us.forEach(h => h.setExpr(h.isKid ? 'determined' : 'sad').apply(h.isKid ? Object.assign(E.A.idle(t), { armRx: -78, armRz: -14, headX: 16 }) : crouch(t, h.ph)));
        this.k.root.updateMatrixWorld(true); this.g.position.copy(this.hb.getWorldPosition(V(0, 0, 0))); this.g.material.opacity = 0.8 * clamp((t - W('left', 1)) / 0.2);
        E.camMove({ pos: [FF.x + 2.6, 4.6, OZ + 5.4], look: [FF.x + 1.2, 3.8, OZ], fov: 42 }, { pos: [FF.x + 2.4, 4.5, OZ + 4.6], look: [FF.x + 1.2, 3.8, OZ], fov: 42 }, lt / 1.28); } },
    { at: 'doomed', name: 'doomed', snow: 0.15,
      enter(E) { const s = battle(E); s.f1.userData.blocks.forEach((b, i) => { if (![5, 6].includes(i)) b.visible = false; }); this.us = ourTeam(E); this.d = this.us[1]; const f = faceSnow(this.d); f.visible = false; },
      update(E, lt, t) { E.talk(this.d, 'doomed', t, 'cry'); this.d.apply(Object.assign(E.A.idle(t), { armLx: -100, armRx: -100, armLz: 30, armRz: -30, headX: 6 }));
        E.camMove({ pos: [FF.x - 0.4, 4.4, OZ + 5.6], look: [FF.x - 1.2, 4.2, OZ], fov: 42 }, { pos: [FF.x - 0.5, 4.4, OZ + 5.0], look: [FF.x - 1.2, 4.2, OZ], fov: 42 }, lt / 1.1); } },
    { at: 'looked', name: 'looked', snow: 0.15,
      enter(E) { const s = battle(E); s.f1.userData.blocks.forEach(b => { b.visible = false; }); this.us = ourTeam(E); this.us[2].root.visible = false;
        [[-1.7, -3.7], [0.0, -3.3], null, [1.7, -3.8]].forEach((q, i) => { if (q) { this.us[i].root.position.set(FF.x + q[0], 0, OZ + q[1]); this.us[i].r0 = [0.9, -0.8, 0, -1.0][i]; } }); },
      update(E, lt, t) { const u = easeOut(clamp(lt / 0.3)); this.us.forEach((h, i) => { if (i === 2) return; const p = h.root.position; h.root.rotation.y = lerp(h.r0, faceTo(p.x, p.z, FF.x + 0.1, OZ + 3.4), u); h.setExpr('wow').apply(Object.assign(E.A.idle(t, h.ph), { headX: 6 })); });
        E.cam([FF.x + 0.1, 4.5, OZ + 3.4], [FF.x, 3.9, OZ - 3.6], { fov: 62 }); } },
    { at: 'breath', name: 'breath', snow: 0.15,
      enter(E) { const s = battle(E); s.f1.userData.blocks.forEach((b, i) => { if (![5, 6].includes(i)) b.visible = false; }); this.us = ourTeam(E); this.k = this.us[2]; this.hb = holdBall(this.k, 1.1);
        this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k), t0 = W('breath', 4);
        for (let i = 0; i < 16; i++) { const a = i * 2.4, p = V(m.x + Math.sin(a) * 3.0, m.y + 0.6 + Math.cos(a * 1.3) * 1.3, m.z + 2.8 + Math.cos(a) * 1.0);
          E.breath(t0 + 0.1 + i * 0.1, p, m.clone().sub(p), { color: '#ffffff', size: 0.45, life: 0.5, spread: 1, rise: 0, opacity: 0.6, glow: 0.4, n: 2 }); } },
      update(E, lt, t) { const k = clamp((t - W('breath', 4)) / 1.3); this.k.setExpr(t > W('breath', 1) ? (k > 0 ? 'strain' : 'sleep') : 'determined').apply(Object.assign(E.A.idle(t), { armRx: -60, headX: -14 * k, lean: -6 * k })); inflate(this.k, 0.35 * k);
        this.us.forEach(h => { if (h !== this.k) h.setExpr('wow').apply(E.A.idle(t, h.ph)); });
        E.camMove({ pos: [FF.x + 1.4, 4.7, OZ + 10.2], look: [FF.x + 1.2, 4.3, OZ], fov: 44 }, { pos: [FF.x + 1.4, 4.6, OZ + 8.4], look: [FF.x + 1.2, 4.4, OZ], fov: 44 }, lt / 2.65); } },
    { at: 'almost', name: 'inhale', snow: 0.15,
      enter(E) { const s = battle(E); s.f1.userData.blocks.forEach((b, i) => { if (![5, 6].includes(i)) b.visible = false; }); this.us = ourTeam(E); this.k = this.us[2]; this.hb = holdBall(this.k, 1.1); this.k.apply(E.A.idle(0));
        const m = E.mouthPos(this.k), t0 = S('almost'); this.m = m;
        for (let i = 0; i < 22; i++) { const a = i * 2.4, p = V(m.x + Math.sin(a) * 4.0, 0.3 + (i % 4) * 0.2, m.z + Math.cos(a) * 4.0);
          E.breath(t0 + i * 0.09, p, m.clone().sub(p), { color: '#ffffff', size: 0.5, life: 0.55, spread: 1, rise: 0, opacity: 0.7, glow: 0.3, n: 2 }); }
        this.hats = this.us.filter(h => h !== this.k).map((h, i) => { const ht = beanieTop(E, 0, 0, 0, ['#e23b3b', '#3b7be2', '#ffd23f', '#9b59b6'][this.us.indexOf(h) % 4]); ht.p0 = h.root.position.clone().setY(5.6); ht.t0 = t0 + 0.5 + i * 0.4; ht.h = h; return ht; });
        this.hatM = this.us.filter(h => h !== this.k).map((h, i) => colorMeshes(h.head, [new T.Color(['#e23b3b', '#3b7be2', '#ffd23f', '#9b59b6'][this.us.indexOf(h) % 4]).getHexString(), 'ffffff'])); },
      update(E, lt, t) { const k = clamp(lt / 2.1); this.k.setExpr('strain').apply(Object.assign(E.A.idle(t), { armRx: -60, headX: -14, lean: -6 })); inflate(this.k, 0.35 + 0.33 * k);
        this.us.forEach(h => { if (h !== this.k) h.setExpr('wow').apply(Object.assign(E.A.idle(t, h.ph), { lean: 10, armLx: -60, armRx: -60 })); });
        this.hats.forEach((ht, i) => { const u = clamp((t - ht.t0) / 0.55); ht.visible = u > 0 && u < 1; this.hatM[i].forEach(m => { m.visible = u <= 0; }); ht.position.lerpVectors(ht.p0, this.m, easeIn(u)); ht.scale.setScalar(1 - 0.75 * u); ht.rotation.set(u * 8, u * 3, u * 5); });
        E.orbit(V(FF.x + 1.2, 4.4, OZ), lerp(-34, 28, lt / 2.1), 6, 12.0, { fov: 50 }); } },
    { at: 'almost@0', name: 'almost1', snow: 0.15,
      enter(E) { battle(E); this.them = rivals(E); this.them.forEach(h => { h.hb = holdBall(h); }); },
      update(E, lt, t) { this.them.forEach(h => h.setExpr(h.isP ? 'shocked' : 'scared').apply(Object.assign(E.A.idle(t, h.ph), { armRx: -150, lean: -10 })));
        E.camMove({ pos: [FF.x + 0.6, 4.4, RZ - 8.2], look: [FF.x, 4.2, RZ], fov: 48 }, { pos: [FF.x + 0.6, 4.4, RZ - 7.4], look: [FF.x, 4.2, RZ], fov: 48 }, lt / 0.78); } },
    { at: 'almost@1', name: 'almost2', snow: 0.15,
      enter(E) { const s = battle(E); s.f1.userData.blocks.forEach((b, i) => { if (![5, 6].includes(i)) b.visible = false; }); this.us = ourTeam(E); this.k = this.us[2]; this.hb = holdBall(this.k, 1.1); },
      update(E, lt, t) { this.k.setExpr('strain').apply(Object.assign(E.A.idle(t), { armRx: -60, headX: -14, lean: -6 })); inflate(this.k, 0.7 + 0.1 * clamp(lt / 0.72));
        this.us.forEach(h => { if (h !== this.k) h.setExpr('shocked').apply(Object.assign(E.A.idle(t, h.ph), { lean: -14 })); });
        E.camMove({ pos: [FF.x + 7.4, 4.6, OZ + 7.2], look: [FF.x + 0.4, 4.2, OZ], fov: 50 }, { pos: [FF.x + 6.8, 4.6, OZ + 6.6], look: [FF.x + 0.4, 4.2, OZ], fov: 50 }, lt / 0.72); } },
    { at: 'almost@2', name: 'almost3', snow: 0.15,
      enter(E) { battle(E); this.k = noCast(E.human(KID, FF.x + 1.2, OZ, 0)); this.hb = holdBall(this.k, 1.1); },
      update(E, lt, t) { const u = clamp(lt / 1.18); this.k.setExpr('strain').apply(Object.assign(E.A.idle(t), { armRx: -60, headX: -8, lean: -4 })); inflate(this.k, 0.8 + 0.2 * u);
        const hp = E.headPos(this.k); E.cam([hp.x + 0.3, hp.y + 0.1, hp.z + lerp(6.4, 4.6, u)], [hp.x, hp.y, hp.z], { fov: 40, shake: lerp(0.03, 0.22, u), t }); } },
    // ================= HUSS =================
    { at: 'bighuss', name: 'big-huss', snow: 0.15,
      enter(E) { const s = battle(E); s.f1.userData.blocks.forEach((b, i) => { if (![5, 6].includes(i)) b.visible = false; }); this.us = ourTeam(E); this.k = this.us[2]; this.hb = holdBall(this.k, 1.1); this.tr = S('bighuss') + 0.03;
        this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k);
        this.ball = flyBall(E, [[FF.x + 1.4, 6.0, OZ + 0.8], [FF.x + 1.0, 12, OZ + 9], [FF.x + 0.4, 26, FF.z + 8]], this.tr, 0.7, { splat: false, s: 1.15, gap: 0.05 });
        for (let i = 0; i < 24; i++) { const a = i * 2.39996, r = 0.06 + (i % 5) * 0.035; const dir = V(Math.cos(a) * r - 0.02, 0.55 + Math.sin(a) * r, 0.83).normalize();
          E.breath(this.tr + i * 0.012, m, dir, { size: 0.9 + (i % 4) * 0.3, life: 0.8, spread: 12 * (0.7 + (i % 7) * 0.05), rise: 0, color: '#ffffff', opacity: 0.85, glow: 0.6, n: 1 }); } },
      update(E, lt, t) { const k = clamp(lt / 0.25); this.hb.visible = t < this.tr; this.ball.update(t);
        this.k.setExpr('huss').apply({ lean: 16, armRx: -150, armRz: -10, armLx: 30, armLz: -20, headX: -12, legLx: 12, legRx: -16 }); inflate(this.k, 1 - easeOut(k));
        this.us.forEach(h => { if (h !== this.k) h.setExpr('shocked').apply(Object.assign(E.A.idle(t, h.ph), { lean: -18, armLx: -150, armRx: -150 })); });
        E.overlay.flash = clamp(0.7 - lt * 2.4); E.overlay.zoomPunch = 0.07 * clamp(1 - lt / 0.3);
        E.cam([FF.x + 1.7, 2.0, OZ + 8.6], [FF.x + 1.2, 3.4, OZ], { fov: 56, shake: lerp(0.35, 0.05, clamp(lt / 1.0)), t }); } },
    { at: 'bighuss', offset: 1.2, name: 'flyover', snow: 0.15,
      enter(E) { const s = battle(E); s.pine.g.visible = false; this.us = ourTeam(E); this.them = rivals(E); const t0 = S('bighuss') + 1.2;
        this.ball = flyBall(E, [[FF.x - 2.0, 9, RZ - 15], [FF.x - 0.6, 13.5, RZ - 7], [FF.x + 0.6, 16.5, RZ - 1], [FF.x + 2.0, 18.5, RZ + 6], [FF.x + 3.4, 19.5, RZ + 14]], t0, 1.32, { splat: false, s: 3.0, gap: 0.02 }); },
      update(E, lt, t) { this.ball.update(t); [...this.us, ...this.them].forEach(h => h.setExpr('wow').apply(lookUp(t, h.ph)));
        E.camMove({ pos: [FF.x + 1.0, 2.2, RZ - 7.4], look: [FF.x + 0.4, 12.0, RZ + 3], fov: 62 }, { pos: [FF.x + 1.2, 2.2, RZ - 7.8], look: [FF.x + 1.4, 12.6, RZ + 4], fov: 62 }, lt / 1.32); } },
    { at: 'missed', name: 'missed', snow: 0.15,
      enter(E) { battle(E); this.them = rivals(E); this.p = this.them[2]; this.cap = colorMeshes(this.p.head, ['1d1d24']); this.fc = flyCap(E); this.tp = W('missed', 2) + 0.02;
        this.ball = flyBall(E, [[FF.x + 3, 6.2, FF.z - 4], [FF.x + 1.2, 6.0, RZ - 4], [FF.x + 0.1, 6.2, RZ], [FF.x - 0.6, 7.4, RZ + 7]], this.tp - 0.42, 0.62, { splat: false, s: 1.15, gap: 0.04 }); },
      update(E, lt, t) { this.ball.update(t); const ducking = t > this.tp - 0.45 && t < this.tp + 0.4; const off = t > this.tp; this.cap.forEach(m => { m.visible = !off; }); tumble(this.fc, t, this.tp, V(FF.x, 6.4, RZ), V(FF.x - 1.4, 0.4, RZ + 4.5), 2.4, 0.8, 9);
        this.them.forEach(h => h.setExpr(off && h.isP ? 'shocked' : ducking ? 'scared' : 'wow').apply(ducking ? crouch(t, h.ph) : Object.assign(E.A.idle(t, h.ph), h.isP && off ? { armLx: -165, armRx: -165, armLz: 26, armRz: -26 } : {})));
        E.camMove({ pos: [FF.x + 1.0, 4.4, RZ - 8.6], look: [FF.x, 4.2, RZ], fov: 50 }, { pos: [FF.x + 1.0, 4.4, RZ - 8.0], look: [FF.x, 4.2, RZ], fov: 50 }, lt / 1.49); } },
    { at: 'missed@3', name: 'everybody', snow: 0.15,
      enter(E) { battle(E); this.us = ourTeam(E); this.them = rivals(E); colorMeshes(this.them[2].head, ['1d1d24']).forEach(m => { m.visible = false; });
        this.ball = flyBall(E, [[FF.x - 0.6, 7.4, RZ + 2], [FF.x - 2.2, 9.6, RZ + 5], [FF.x - 1.2, 7.6, PINE.z - 4], [PINE.x, 5.4, PINE.z - 1.2]], W('missed', 3) - 0.1, 1.45, { splat: false, s: 1.15, gap: 0.04 }); },
      update(E, lt, t) { const u = easeOut(clamp(lt / 0.35)); this.ball.update(t); this.them.forEach(h => { h.root.rotation.y = lerp(Math.PI, 0.25, u); h.setExpr('wow').apply(lookUp(t, h.ph)); }); this.us.forEach(h => h.setExpr('wow').apply(E.A.idle(t, h.ph)));
        E.camMove({ pos: [FF.x + 17, 7.4, FF.z + 4], look: [FF.x, 5.0, FF.z + 14], fov: 52 }, { pos: [FF.x + 16, 7.8, FF.z + 5], look: [FF.x, 5.6, FF.z + 15], fov: 52 }, lt / 1.08); } },
    { at: 'tree', name: 'tree', snow: 0.15,
      enter(E) { this.s = battle(E); this.them = rivals(E, { rot: 0.1 }); colorMeshes(this.them[2].head, ['1d1d24']).forEach(m => { m.visible = false; }); this.hit = W('tree', 1) + 0.12;
        this.ball = flyBall(E, [[PINE.x - 1.5, 7.0, PINE.z - 9], [PINE.x - 0.6, 5.8, PINE.z - 4], [PINE.x, 5.2, PINE.z - 0.9]], this.hit - 0.4, 0.4, { n: 14, ss: 1.4, s: 1.15 }); },
      update(E, lt, t) { this.ball.update(t); const d = t - this.hit, w = d > 0 ? Math.sin(d * 34) * 0.05 * Math.exp(-d * 3) : 0; this.s.pine.g.rotation.z = w; this.s.pine.g.rotation.x = w * 0.6;
        if (d > 0 && d < 0.12) E.overlay.zoomPunch = 0.05; this.them.forEach(h => h.setExpr('wow').apply(lookUp(t, h.ph)));
        E.camMove({ pos: [PINE.x + 5.0, 2.2, PINE.z - 14.5], look: [PINE.x, 8.6, PINE.z], fov: 58 }, { pos: [PINE.x + 4.6, 2.4, PINE.z - 13.8], look: [PINE.x, 9.0, PINE.z], fov: 58 }, lt / 1.77); } },
    { at: 'november', name: 'november', snow: 0.15,
      enter(E) { this.s = battle(E); this.them = rivals(E, { rot: 0.1 }); colorMeshes(this.them[2].head, ['1d1d24']).forEach(m => { m.visible = false; }); this.cal = sprite(E, novTex, 1.9, 2.1); this.cal.visible = false; },
      update(E, lt, t) { this.s.pine.load.children.forEach((m, i) => { m.position.copy(m.userData.p0); m.position.x += Math.sin(t * 18 + i) * 0.06 * clamp(lt / 0.5); m.position.y -= clamp(lt / 1.6) * 0.25; });
        this.s.pine.g.rotation.z = Math.sin(t * 9) * 0.012; this.them.forEach(h => h.setExpr('scared').apply(lookUp(t, h.ph)));
        popSp(this.cal, t, W('november', 5), 1.9, 2.1); this.cal.position.set(PINE.x - 2.2, 13.0, PINE.z - 3);
        E.camMove({ pos: [PINE.x - 3.6, 5.6, PINE.z - 15.5], look: [PINE.x, 10.0, PINE.z], fov: 56 }, { pos: [PINE.x - 3.2, 5.4, PINE.z - 14.6], look: [PINE.x, 10.4, PINE.z], fov: 56 }, lt / 1.6); } },
    { at: 'november@8', name: 'avalanche', snow: 0.3,
      enter(E) { this.s = battle(E); this.them = rivals(E, { rot: 0.1 }); colorMeshes(this.them[2].head, ['1d1d24']).forEach(m => { m.visible = false; }); this.t0 = W('november', 8) + 0.02; this.tl = this.t0 + 0.32;
        this.mo = mound(E, FF.x, RZ + 1.0); this.mo.visible = false; this.hats = [[-4.2, '#1d1d24'], [-2.1, '#5a1f1f'], [2.1, '#2a2a5a'], [4.2, '#1d1d24']].map(([dx, c], i) => capTop(E, FF.x + dx, moundY(dx, -1.0) - 0.1, RZ, c, i * 0.7));
        this.hats.forEach(h => { h.visible = false; }); for (let i = 0; i < 4; i++) poof(E, V(FF.x + (i - 1.5) * 3.2, 1.0, RZ + 1), this.tl + i * 0.03, 8, 1.6); },
      update(E, lt, t) { const u = clamp((t - this.t0) / 0.32); this.s.pine.load.children.forEach((m, i) => { m.visible = u < 1; m.position.copy(m.userData.p0); m.position.y -= easeIn(u) * (m.userData.p0.y - 1); m.position.z -= u * 3.5; m.scale.set(1 + u * 0.8, 0.72, 1 + u * 0.8); });
        const done = t > this.tl; this.mo.visible = done; this.hats.forEach(h => { h.visible = done; }); this.them.forEach(h => { h.root.visible = !done; h.setExpr('scared').apply(lookUp(t, h.ph)); });
        if (done && t < this.tl + 0.25) E.overlay.flash = 0.45 * (1 - (t - this.tl) / 0.25);
        E.cam([FF.x + 3.0, 6.4, FF.z - 7.0], [FF.x, 4.6, RZ + 2], { fov: 56, shake: done ? 0.3 * clamp(1 - (t - this.tl) / 0.5) : 0.03, t }); } },
    { at: 'won', name: 'won', snow: 0.15,
      enter(E) { battle(E); this.us = [-3.0, -1.0, 1.0, 3.0].map((dx, i) => { const dz = -1.6, h = noCast(E.human(i === 2 ? KID : TEAM(i), HILL.x + dx, HILL.z + dz, Math.PI - dx * 0.06)); h.root.position.y = hillY(dx, dz); h.ph = i * 0.3; return h; });
        sparks(E, S('won') + 0.05, V(HILL.x + 1.2, 10.4, HILL.z - 0.2), 12, { color: GOLD, spread: 2.4 }); },
      update(E, lt, t) { this.us.forEach((h, i) => h.setExpr('joy').apply(E.A.cheer(t, h.ph)));
        E.camMove({ pos: [HILL.x + 1.4, 7.4, HILL.z - 21.5], look: [HILL.x, 9.0, HILL.z - 1.6], fov: 46 }, { pos: [HILL.x + 1.3, 7.6, HILL.z - 20.5], look: [HILL.x, 9.2, HILL.z - 1.6], fov: 46 }, lt / 0.88); } },
    { at: 'patq', name: 'patq', snow: 0.15,
      enter(E) { this.s = battle(E); this.s.pine.load.visible = false; mound(E, FF.x, RZ + 1.0); [[-4.2, '#1d1d24'], [-2.1, '#5a1f1f'], [2.1, '#2a2a5a'], [4.2, '#1d1d24']].forEach(([dx, c], i) => capTop(E, FF.x + dx, moundY(dx, -1.0) - 0.1, RZ, c, i * 0.7));
        this.p = noCast(E.human(PATRICK, FF.x, RZ, Math.PI)); colorMeshes(this.p.head, ['1d1d24']).forEach(m => { m.visible = false; }); const f = faceSnow(this.p); f.visible = false; },
      update(E, lt, t) { const u = backOut(clamp(lt / 0.22)); this.p.root.position.y = lerp(-4.6, -1.7, u); E.talk(this.p, 'patq', t, 'angry'); this.p.apply({ armLx: 0, armRx: 0 });
        E.camMove({ pos: [FF.x + 1.2, 4.0, RZ - 7.0], look: [FF.x, 2.9, RZ], fov: 46 }, { pos: [FF.x + 1.1, 3.9, RZ - 6.4], look: [FF.x, 2.9, RZ], fov: 46 }, lt / 0.99); } },
    { at: 'turns', name: 'smirk', snow: 0.15,
      enter(E) { battle(E); this.k = noCast(E.human(KID, HILL.x + 1.0, HILL.z - 1.6, Math.PI - 0.15)); this.k.root.position.y = hillY(1.0, -1.6); this.b = mesh(sphere(0.34, 14, 10), SB); E.add(this.b);
        this.mates = [-3.0, -1.0, 3.0].map((dx, i) => { const h = noCast(E.human(TEAM(i === 2 ? 3 : i), HILL.x + dx, HILL.z - 0.4, Math.PI - dx * 0.06)); h.root.position.y = hillY(dx, -0.4); h.ph = i * 0.4; return h; }); },
      update(E, lt, t) { this.k.setExpr('smirk').apply(Object.assign(E.A.idle(t), { armRx: -70, armRz: -10 })); this.mates.forEach(h => h.setExpr('joy').apply(E.A.idle(t, h.ph)));
        this.k.root.updateMatrixWorld(true); const hp = hand(this.k); this.b.position.set(hp.x, hp.y + 0.35 + Math.abs(Math.sin(t * 4.5)) * 1.3, hp.z); this.b.rotation.x = t * 6;
        const y0 = this.k.root.position.y; E.camMove({ pos: [HILL.x + 1.6, y0 + 4.6, HILL.z - 9.4], look: [HILL.x + 1.0, y0 + 4.2, HILL.z - 1.6], fov: 44 }, { pos: [HILL.x + 1.5, y0 + 4.5, HILL.z - 8.4], look: [HILL.x + 1.0, y0 + 4.2, HILL.z - 1.6], fov: 44 }, lt / 2.0); } },
    { at: 'turns@8', name: 'funniest', snow: 0.15,
      enter(E) { this.s = battle(E); mound(E, FF.x, RZ + 1.0); [[-4.2, '#1d1d24'], [-2.1, '#5a1f1f'], [2.1, '#2a2a5a'], [4.2, '#1d1d24']].forEach(([dx, c], i) => capTop(E, FF.x + dx, moundY(dx, -1.0) - 0.1, RZ, c, i * 0.7));
        this.p = noCast(E.human(PATRICK, FF.x, RZ, Math.PI)); colorMeshes(this.p.head, ['1d1d24']).forEach(m => { m.visible = false; }); this.fs = faceSnow(this.p); this.hit = W('turns', 13) + 0.05;
        this.cl = mesh(sphere(1.25, 16, 12), SB); this.cl.scale.y = 0.8; E.add(this.cl); this.s.pine.load.children.forEach((m, i) => { m.visible = i === 0; }); splat(E, V(FF.x, 5.2, RZ), this.hit, 14, 1.5); },
      update(E, lt, t) { const up = clamp(lt / 0.7), hit = t > this.hit; this.p.root.position.y = hit ? lerp(0.4, -2.0, easeOut(clamp((t - this.hit) / 0.25))) : lerp(-1.7, 0.4, easeOut(up));
        this.p.setExpr(hit ? 'neutral' : 'determined').apply(hit ? { armLx: -40, armRx: -40 } : { armLx: -120 + Math.sin(t * 12) * 20, armRx: -120 - Math.sin(t * 12) * 20, armLz: -20, armRz: 20 }); this.fs.visible = hit;
        const u = clamp((t - this.hit + 0.42) / 0.42); this.cl.visible = u > 0 && u < 1; this.cl.position.set(FF.x, lerp(15.5, 6.2, easeIn(u)), RZ + 0.2);
        if (hit && t < this.hit + 0.12) E.overlay.zoomPunch = 0.06;
        E.camMove({ pos: [FF.x + 1.2, 5.4, RZ - 8.6], look: [FF.x, 4.2, RZ], fov: 48 }, { pos: [FF.x + 1.1, 5.3, RZ - 8.0], look: [FF.x, 4.2, RZ], fov: 48 }, lt / 1.58); } },
    // ================= ENDING =================
    { at: 'now', name: 'now', snow: 0.15,
      enter(E) { day(E, -1, 8); this.k = E.human(KID, -1.0, 8.0, 0); const txt = ['PICK ME!', 'MY TEAM!', 'PLEASE!', 'ME!', 'TEAM ME!', 'PICK ME!'];
        this.c = [[-5.0, 9.6], [3.0, 9.8], [-3.6, 5.6], [2.6, 5.2], [-6.2, 6.8], [4.6, 7.4]].map(([x, z], i) => { const h = E.human(i % 2 ? TEAM(i) : RIVAL(i), x, z, faceTo(x, z, -1, 8)); h.ph = i * 0.3; h.bb = bubble(E, txt[i], 0.62, ['#e23b3b', '#3b7be2', '#16161d'][i % 3]); h.t0 = S('now') + 0.15 + i * 0.22; return h; }); },
      update(E, lt, t) { this.k.setExpr('smirk').apply(Object.assign(E.A.idle(t), crossed)); this.c.forEach(h => { h.setExpr('joy').apply(t > h.t0 ? E.A.cheer(t, h.ph) : E.A.idle(t, h.ph)); const p = h.root.position; popBub(h.bb, t, h.t0, V(-1 + (p.x + 1) * 0.3, 7.1 + (this.c.indexOf(h) % 3) * 0.85, p.z)); });
        E.camMove({ pos: [-1.0, 6.0, 20.5], look: [-1.0, 4.6, 7.6], fov: 50 }, { pos: [-1.0, 5.8, 19.4], look: [-1.0, 4.6, 7.6], fov: 50 }, lt / 2.08); } },
    { at: 'except3', name: 'except3', snow: 0.15,
      enter(E) { day(E, 9, 8); this.p = E.human(PATRICK, 9.0, 8.0, faceTo(9, 8, 9.6, 16)); colorMeshes(this.p.head, ['1d1d24']).forEach(m => { m.visible = false; });
        const f = faceSnow(this.p); f.visible = true; f.children[0].visible = false; this.lb = sprite(E, patTex, 3.2, 0.85); this.lb.visible = false; },
      update(E, lt, t) { this.p.setExpr('angry').apply(Object.assign(E.A.idle(t), crossed)); popSp(this.lb, t, W('except3', 1), 3.2, 0.85); this.lb.position.set(9.0, 6.9, 8.0);
        E.camMove({ pos: [9.8, 4.6, 16.4], look: [9.0, 4.4, 8.0], fov: 44 }, { pos: [9.7, 4.6, 15.6], look: [9.0, 4.4, 8.0], fov: 44 }, lt / 1.53); } },
    { at: 'huss3', name: 'final-huss', snow: 0.25,
      enter(E) { day(E, 2, 8); this.k = E.human(KID, -1.0, 8.0, faceTo(-1, 8, 9, 8.6)); this.ts = E.hussTimes('huss3').slice(0, 3); this.ts.forEach((t0, i) => puff(E, this.k, t0, { turn: (i - 1) * 0.3, size: 0.5, spread: 2.4 }));
        this.c = [[-5.0, 11.0], [-4.0, 4.2], [1.8, 3.8]].map(([x, z], i) => { const h = E.human(TEAM(i), x, z, faceTo(x, z, -1, 8)); h.ph = i * 0.3; return h; }); },
      update(E, lt, t) { const k = hussAt(this.ts, t); this.k.setExpr('huss').apply(hussPose(k)); punchAt(E, t, this.ts); this.c.forEach(h => h.setExpr('joy').apply(E.A.cheer(t, h.ph)));
        E.cam([4.2, 4.4, 13.6], [-1.2, 4.4, 7.6], { fov: 46 }); } },
    { at: 'huss3@3', name: 'finale', snow: 0.25,
      enter(E) { day(E, 4, 8); this.k = E.human(KID, -1.0, 8.0, faceTo(-1, 8, 9, 8.6)); this.ts = E.hussTimes('huss3').slice(3); this.p = E.human(PATRICK, 9.0, 8.6, faceTo(9, 8.6, -1, 8));
        colorMeshes(this.p.head, ['1d1d24']).forEach(m => { m.visible = false; }); this.fs = faceSnow(this.p);
        this.balls = this.ts.map((t0, i) => flyBall(E, arc(V(-0.2, 5.2, 8.1), V(8.7, 4.8 - i * 0.6, 8.6 + (i - 1) * 0.3), 3 + i), t0 + 0.04, 0.4, { n: 10 }));
        this.ts.forEach((t0, i) => puff(E, this.k, t0, { size: 0.5, spread: 2.0, turn: (i - 1) * 0.2 }));
        this.c = [[-5.0, 11.0], [-4.0, 4.2], [2.0, 12.6], [-2.6, 14.0]].map(([x, z], i) => { const h = E.human(TEAM(i), x, z, faceTo(x, z, -1, 8)); h.ph = i * 0.3; return h; }); },
      update(E, lt, t) { const k = hussAt(this.ts, t); this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(hussPose(k)); this.balls.forEach(b => b.update(t)); const hit = t > this.balls[0].t1;
        this.fs.visible = hit; this.p.setExpr(hit ? 'neutral' : 'angry').apply(hit ? Object.assign(E.A.idle(t), { lean: -10, armLx: -40, armRx: -40 }) : Object.assign(E.A.idle(t), crossed));
        this.c.forEach(h => h.setExpr('laugh').apply(E.A.cheer(t, h.ph)));
        E.camMove({ pos: [2.0, 4.6, 17.5], look: [4.0, 4.0, 8.2], fov: 50 }, { pos: [3.6, 13.0, 27.0], look: [4.0, 3.0, 8.2], fov: 50 }, lt / 1.54, easeInOut); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E) => { E.envName = null; };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.6 }, { at: 'hook@7', sfx: 'splat', offset: -0.06 },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'crickets', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'aim@1', sfx: 'whoosh', offset: 0.12 }, { at: 'aim@8', sfx: 'whoosh' }, { at: 'aim@10', sfx: 'whoosh', offset: -0.05 }, { at: 'aim@11', sfx: 'splat', offset: 0.3 }, { at: 'aim@11', sfx: 'plops', offset: 0.36 },
  { at: 'grandma@1', sfx: 'whoosh' }, { at: 'grandma@4', sfx: 'splat', offset: 0.04 }, { at: 'grandma@5', sfx: 'gasp' },
  { at: 'mail', sfx: 'whoosh', offset: 0.18 }, { at: 'mail', sfx: 'bell', offset: 0.7 }, { at: 'mail', sfx: 'bell', offset: 1.14 }, { at: 'mail', sfx: 'bell', offset: 1.58 },
  { at: 'mine@4', sfx: 'plops' }, { at: 'mine', sfx: 'whoosh', offset: 1.55 }, { at: 'boomerang@1', sfx: 'scratch', offset: 0.02 }, { at: 'boomerang@2', sfx: 'whoosh' }, { at: 'boomerang@5', sfx: 'splat', offset: -0.05 },
  { at: 'bully', sfx: 'chatter_s' },
  { at: 'fight', music: 'party' }, { at: 'fight', sfx: 'cheer', offset: 0.1 }, { at: 'fight', sfx: 'whoosh', offset: 0.3 }, { at: 'fight@5', sfx: 'plops', offset: -0.1 }, { at: 'fight', sfx: 'splat', offset: 0.95 }, { at: 'fight', sfx: 'splat', offset: 1.4 },
  { at: 'sides', sfx: 'plops', offset: 0.05 }, { at: 'sides@3', sfx: 'plops' }, { at: 'sides@6', sfx: 'plops' }, { at: 'sides@13', sfx: 'sparkle' },
  { at: 'losing', music: 'tension' }, { at: 'losing', sfx: 'splat', offset: 0.2 }, { at: 'losing', sfx: 'splat', offset: 0.48 }, { at: 'losing', sfx: 'splat', offset: 0.74 }, { at: 'losing', sfx: 'splat', offset: 1.0 },
  { at: 'nolook', sfx: 'plops', offset: 0.05 }, { at: 'nolook@3', sfx: 'whoosh' }, { at: 'nolook@7', sfx: 'splat', offset: 0.28 },
  { at: 'fort', sfx: 'splat', offset: 0.08 }, { at: 'fort', sfx: 'splat', offset: 0.42 }, { at: 'fort', sfx: 'splat', offset: 0.77 }, { at: 'fort', sfx: 'splat', offset: 1.12 }, { at: 'fort', sfx: 'panic', offset: 0.3 },
  { at: 'left@1', sfx: 'sparkle' }, { at: 'looked', sfx: 'whoosh', offset: 0.02 },
  { at: 'breath', music: 'riser' }, { at: 'breath@4', sfx: 'inhale', offset: 0.05 },
  { at: 'almost', music: 'duck' }, { at: 'almost@0', sfx: 'gasp', offset: 0.05 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'wind', offset: 0.1 },
  { at: 'bighuss', sfx: 'whistle', offset: 1.2 }, { at: 'missed@2', sfx: 'whoosh', offset: -0.3 }, { at: 'missed@2', sfx: 'gasp', offset: 0.1 }, { at: 'missed@3', sfx: 'whoosh', offset: 0.2 },
  { at: 'tree@1', sfx: 'boom_soft', offset: 0.1 }, { at: 'tree@1', sfx: 'splat', offset: 0.12 }, { at: 'november', sfx: 'freeze', offset: 0.1 },
  { at: 'november@8', sfx: 'boom', offset: 0.3 }, { at: 'november@8', sfx: 'wind', offset: 0.05 },
  { at: 'won', music: 'triumph' }, { at: 'won', sfx: 'cheer', offset: 0.05 }, { at: 'won', sfx: 'sparkle', offset: 0.05 },
  { at: 'turns@13', sfx: 'splat', offset: 0.05 }, { at: 'turns@13', sfx: 'plops', offset: 0.1 },
  { at: 'now', sfx: 'chatter', offset: 0.1 }, { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'crickets', offset: 0.05 },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@3', sfx: 'splat', offset: 0.44 }, { at: 'huss3@4', sfx: 'splat', offset: 0.44 }, { at: 'huss3@5', sfx: 'splat', offset: 0.44 }, { at: 'huss3@5', sfx: 'cheer', offset: 0.5 },
];
