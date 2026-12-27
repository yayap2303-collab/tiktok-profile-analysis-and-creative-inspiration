// "In this town, every house has a Christmas elf who never stops working. Except mine."
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a', scarf: '#ffffff' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'short', hairColor: '#3b2a1e', shoes: '#3b2a1e', hat: 'chef' };
const SANTA = { name: 'santa', skin: '#f5d0b5', shirt: '#d62828', style: 'puffer', pants: '#d62828', shoes: '#1d1d1d', hat: 'beanie', beanie: '#d62828', pompom: '#ffffff', hairColor: '#f4f4f4', face: { mustache: true }, mittens: '#1d1d1d' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });
const WARM = (i) => Object.assign(TOWNFOLK(i), { hat: 'beanie', beanie: ['#e23b3b', '#3b7be2', '#ffd23f', '#9b59b6', '#ff4fa3'][i % 5], pompom: '#ffffff', style: 'puffer', hair: null });
// elves: small, green tunic, pointy ears and hat (added by dress())
const ELF = (i) => ({ name: 'elf', skin: ['#f5d0b5', '#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45'][i % 5], shirt: ['#2fae62', '#23a455', '#34b86b'][i % 3], pants: ['#d62828', '#ffffff', '#d62828', '#ffd23f'][i % 4],
  shoes: '#7a4a22', style: 'plain', hair: null, hat: null, scarf: ['#d62828', '#ffd23f', '#ffffff'][i % 3], scale: 0.55, headScale: 1.15 });
const DOUG = { name: 'doug', skin: '#f5d0b5', shirt: '#4f86f7', style: 'stripes', stripe: '#ffffff', pants: '#4f86f7', shoes: '#ffffff', hair: null, hat: null, scale: 0.55, headScale: 1.15 };

const H = Math.PI / 2, YEL = '#ffe14a';

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s, S = (id) => L(id).start;
  const hz = E.town.homeZ;                    // the kid's house (left side of the road)
  const YK = V(-12.4, 0, hz + 2.2);           // the kid's spot in the yard
  const SQ = V(1.5, 0, 56);                   // town square, in front of the hall (hall at z=75)
  const TR = V(-9.5, 61.5, 0);                // town Christmas tree (x, z in .x/.y)
  const BR = V(0, 0, -600);                   // the kid's bedroom (off the map)
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR.x, 0, TR.y); E.town.root.add(tree);
  const bedroom = P.bedroom(); bedroom.position.copy(BR); E.town.root.add(bedroom);
  { const wm2 = mat('#5b7fd6'); const ext = mesh(box(12.3, 10, 0.3), wm2); ext.position.set(0, 13, -5.5); ext.castShadow = false; bedroom.add(ext);   // taller walls: wide shots never see over them
    for (const s of [-1, 1]) { const w = mesh(box(0.3, 10, 11), wm2); w.position.set(s * 6, 13, 0); w.castShadow = false; bedroom.add(w); } }
  const clk = (() => { const g = new T.Group(); g.position.set(-5.0, 6.5, -5.3); bedroom.add(g);
    const d = mesh(cyl(0.62, 0.62, 0.1, 24), mat('#ffffff')); d.rotation.x = H; g.add(d); const r = mesh(torus(0.62, 0.07, 6, 24), mat('#16161d')); g.add(r);
    const hh = new T.Group(), mh = new T.Group(); g.add(hh); g.add(mh); const a = mesh(box(0.07, 0.34, 0.04), mat('#16161d')); a.position.set(0, 0.15, 0.08); hh.add(a);
    const b = mesh(box(0.05, 0.5, 0.04), mat('#e23b3b')); b.position.set(0, 0.23, 0.1); mh.add(b); return { hh, mh }; })();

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
  const hussAt = (ts, t) => { let k = 0; for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.3) k = Math.max(k, Math.sin(d / 0.3 * Math.PI)); } return k; };
  const hussPose = (k) => ({ lean: 8 * k, armLx: -30 - 50 * k, armRx: -30 - 50 * k, armLz: 20, armRz: -20, headX: -6 * k, bob: -0.1 * k });
  const punchAt = (E, t, ts, a = 0.05) => { for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.18) E.overlay.zoomPunch = Math.max(E.overlay.zoomPunch || 0, a * (1 - d / 0.18)); } };
  const inflate = (h, k) => h.body.scale.set(1 + 0.55 * k, 1 + 0.25 * k, 1 + 0.55 * k);
  const poof = (E, pos, t0, n = 8, s = 1, c = '#ffffff') => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0, V(pos.x, pos.y + (i % 3) * 0.5 * s, pos.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 1.0 * s, life: 0.6, spread: 2.0 * s, rise: 0.4, color: c, opacity: 0.9, glow: 0.3, n: 1 }); } };
  const labelPop = (txt, bg = YEL, fg = '#16161d') => labelTex(txt, { w: Math.max(512, 90 + txt.length * 74), h: 170, bg, fg, font: '900 112px "TikTok Sans", sans-serif', border: '#16161d', radius: 40 });
  const decTex = labelPop('DEC 24', '#d62828', '#ffffff'), patTex = labelPop('PATRICK', '#7d3cff', '#ffffff'), dougTex = labelPop('DOUG', '#4f86f7', '#ffffff'), x40Tex = labelPop('x40', YEL),
    k1Tex = labelPop('1000 / MIN', '#ff8a1f', '#ffffff'), hourTex = labelPop('1 HOUR', '#d62828', '#ffffff'), tenTex = labelPop('10 SEC', '#22c55e', '#ffffff'), apTex = labelPop('A+', '#ffffff', '#d62828'),
    nwTex = labelPop('NOT WRAPPED', '#d62828', '#ffffff'), DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => labelPop(d, '#ffffff', '#16161d'));
  const asp = (tex) => tex.image.width / tex.image.height;
  const lab = (E, tex, h) => { const sp = sprite(E, tex, h * asp(tex), h); sp.userData.h = h; sp.visible = false; return sp; };
  const popLab = (sp, t, t0, pos, t1) => { const h = sp.userData.h; popSp(sp, t, t0, h * asp(sp.material.map), h, t1); if (pos) sp.position.copy(pos); };
  const setLab = (sp, tex) => { if (sp.material.map !== tex) { sp.material.map = tex; sp.material.needsUpdate = true; } };
  const moonTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(205,195,165,0.55)';
    [[88, 96, 26], [162, 150, 19], [118, 182, 13], [172, 82, 11], [70, 160, 9]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }); });
  const moon = (E, pos, s = 34) => { const g = glow(E, s * 2.2, '#9fb8ff', 0.45); g.position.copy(pos); const m = new T.Sprite(new T.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false })); m.scale.set(s, s, 1); m.position.copy(pos); E.add(m); m.userData.g = g; return m; };
  const ringTex = canvasTex(256, 256, (ctx) => { ctx.strokeStyle = 'rgba(255,240,170,1)'; ctx.lineWidth = 14; ctx.shadowColor = '#ffe27d'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(128, 128, 104, 0, Math.PI * 2); ctx.stroke(); });
  const rings = (E, n = 4) => Array.from({ length: n }, () => { const sp = new T.Sprite(new T.SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.visible = false; return E.add(sp); });
  const ringsAt = (rs, t, t0, pos, { every = 0.35, life = 1.2, s0 = 1, grow = 22 } = {}) => rs.forEach((sp, i) => { const a = t - t0 - i * every; if (a < 0) { sp.visible = false; return; } const u = (a % (every * rs.length)) / life; sp.visible = u < 1; if (!sp.visible) return;
    const s = s0 + grow * u; sp.scale.set(s, s, 1); sp.material.opacity = 0.9 * (1 - u); sp.position.copy(pos); });
  const hand = (ch, side = 1) => { ch.root.updateMatrixWorld(true); return (side > 0 ? ch.armR : ch.armL).userData.hand.getWorldPosition(new T.Vector3()); };
  const above = (E, ch, dy = 1.6) => E.headPos(ch, dy);

  // ---------------- elves ----------------
  const dress = (h, o = {}) => { const hs = h.o.headScale || 1, sk = mat(h.o.skin);
    for (const s of [-1, 1]) { const e = mesh(cone(0.2 * hs, 0.8 * hs, 8), sk); e.position.set(s * 0.95 * hs, 0.86 * hs, -0.05); e.rotation.z = -s * (H - 0.45); h.head.add(e); }
    const hat = new T.Group(); hat.position.set(0, 1.12 * hs, 0); h.head.add(hat);
    const cuff = mesh(cyl(0.74 * hs, 0.74 * hs, 0.3 * hs, 18), mat(o.cuff || '#ffffff')); hat.add(cuff);
    const tip = new T.Group(); tip.position.y = 0.12 * hs; hat.add(tip);
    const c = mesh(cone(0.66 * hs, 1.9 * hs, 14), mat(o.hat || '#2fae62')); c.position.y = 0.95 * hs; tip.add(c);
    const b = mesh(sphere(0.2 * hs, 10, 8), mat(o.ball || '#ffd23f')); b.position.y = 1.95 * hs; tip.add(b);
    tip.rotation.z = o.droop || 0; h.hatTip = tip; return h; };
  const HATS = ['#2fae62', '#d62828', '#2fae62', '#ffd23f'];
  const elf = (E, i, x, z, rot = 0) => dress(E.human(ELF(i), x, z, rot), { hat: HATS[i % 4], ball: i % 4 === 1 ? '#ffffff' : '#ffd23f' });
  const doug = (E, x, z, rot = 0) => dress(E.human(DOUG, x, z, rot), { hat: '#d62828', ball: '#ffffff', droop: 0.95 });
  const lieAt = (h, x, y, z, yaw) => { h.root.rotation.order = 'YXZ'; h.root.position.set(x, y, z); h.root.rotation.set(-H, yaw, 0); return h; };
  const zzz = (E, h = 0.6) => bubble(E, 'Zzz', h, '#3b5bdb');
  const zzzAt = (sp, t, pos, ph = 0, k = 1) => { sp.visible = k > 0; if (!sp.visible) return; const h = sp.userData.h * (0.85 + 0.2 * Math.sin(t * 3 + ph)) * k;
    sp.scale.set(h * bw('Zzz') / 128, h, 1); sp.position.copy(pos).add(V(0.2 * Math.sin(t * 1.7 + ph), 0.25 * Math.sin(t * 2.1 + ph), 0)); };
  // one eye open: left half of the 'sleep' face, right half of the 'wow' face
  const oneEye = (h) => { if (h._one) { h.faceMat.map = h._one; h.faceMat.needsUpdate = true; h.expr = 'one'; return; }
    h.setExpr('sleep'); const a = h.faceMat.map.image; h.setExpr('wow'); const b = h.faceMat.map.image;
    const tx = canvasTex(a.width, a.height, (ctx) => { ctx.drawImage(a, 0, 0, a.width / 2, a.height, 0, 0, a.width / 2, a.height); ctx.drawImage(b, b.width / 2, 0, b.width / 2, b.height, a.width / 2, 0, a.width / 2, a.height); });
    h._one = tx; h.faceMat.map = tx; h.faceMat.needsUpdate = true; h.expr = 'one'; };
  const batt = (E, pct, bolt = false, s = 1) => { const sp = E.add(P.batterySprite(pct, bolt, s)); sp.visible = false; sp.material.depthTest = false; sp.renderOrder = 12; return sp; };
  const popBatt = (sp, t, t0, pos, pct, bolt = false) => { if (pct !== undefined) P.setBattery(sp, pct, bolt); const k = clamp((t - t0) / 0.18); sp.visible = k > 0; const s = sp.userData.size * (0.3 + 0.7 * backOut(k)); sp.scale.set(2.5 * s, s, 1); if (pos) sp.position.copy(pos); };

  // ---------------- props ----------------
  const cookie = (frost = null) => { const g = new T.Group(); const c = mesh(cyl(0.42, 0.42, 0.12, 18), mat('#d9a35b')); g.add(c);
    for (let i = 0; i < 5; i++) { const ch = mesh(sphere(0.07, 6, 5), mat('#4a2c17')); const a = i * 2.4; ch.position.set(Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.24); g.add(ch); }
    const f = mesh(cyl(0.36, 0.36, 0.05, 18), mat(frost || '#ffffff')); f.position.y = 0.08; f.visible = !!frost; g.add(f); g.userData.f = f; return g; };   // lies flat (disc in xz)
  const brownBox = (s = 1) => { const g = new T.Group(); const b = mesh(rbox(1.2 * s, 1 * s, 1.2 * s, 0.05), mat('#b98a55')); b.position.y = 0.5 * s; g.add(b); const tp = mesh(box(0.24 * s, 1.02 * s, 1.22 * s), mat('#e2c79a')); tp.position.y = 0.5 * s; g.add(tp); return g; };
  const robot = () => { const g = new T.Group(), M = mat('#aab5c4', { metalness: 0.3, roughness: 0.5 }), D = mat('#5d6878'), eyeM = new T.MeshStandardMaterial({ color: '#7df9ff', emissive: '#38e8ff', emissiveIntensity: 1.6 });
    for (const s of [-1, 1]) { const l = mesh(rbox(0.9, 2.2, 0.9, 0.1), D); l.position.set(s * 0.65, 1.1, 0); g.add(l); const f = mesh(rbox(1.1, 0.4, 1.4, 0.1), M); f.position.set(s * 0.65, 0.2, 0.15); g.add(f); }
    const body = mesh(rbox(2.9, 2.6, 1.8, 0.2), M); body.position.y = 3.5; g.add(body);
    const panel = mesh(rbox(1.6, 1.0, 0.1, 0.05), D); panel.position.set(0, 3.7, 0.92); g.add(panel);
    [['#ff4d4d', -0.45], ['#ffd23f', 0], ['#38e05a', 0.45]].forEach(([c, x]) => { const b = mesh(sphere(0.14, 10, 8), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2 })); b.position.set(x, 3.75, 0.98); g.add(b); });
    const head = new T.Group(); head.position.y = 4.85; g.add(head);
    const hm = mesh(rbox(1.9, 1.4, 1.5, 0.2), M); hm.position.y = 0.75; head.add(hm);
    for (const s of [-1, 1]) { const e = mesh(rbox(0.42, 0.3, 0.1, 0.05), eyeM); e.position.set(s * 0.42, 0.85, 0.76); head.add(e); }
    const mouth = mesh(box(0.9, 0.12, 0.08), D); mouth.position.set(0, 0.38, 0.76); head.add(mouth);
    const ant = mesh(cyl(0.05, 0.05, 0.8, 6), D); ant.position.y = 1.85; head.add(ant); const ab = mesh(sphere(0.16, 10, 8), new T.MeshStandardMaterial({ color: '#ff4d4d', emissive: '#ff2020', emissiveIntensity: 1.5 })); ab.position.y = 2.3; head.add(ab);
    const arm = (s) => { const p = new T.Group(); p.position.set(s * 1.75, 4.4, 0); g.add(p); const a = mesh(rbox(0.6, 2.2, 0.6, 0.1), D); a.position.y = -1.0; p.add(a); const hnd = mesh(rbox(0.75, 0.6, 0.75, 0.12), M); hnd.position.y = -2.2; p.add(hnd); p.userData.hand = hnd; return p; };
    g.userData.armL = arm(-1); g.userData.armR = arm(1); g.userData.head = head;
    const nb = new T.Group(); const page = mesh(rbox(1.3, 0.1, 1.7, 0.03), mat('#ffffff')); nb.add(page); const cov = mesh(rbox(1.36, 0.08, 1.76, 0.03), mat('#3b7be2')); cov.position.y = -0.08; nb.add(cov);
    for (let i = 0; i < 5; i++) { const ln = mesh(box(1.0, 0.02, 0.05), mat('#9bb7e8')); ln.position.set(0, 0.06, -0.6 + i * 0.3); nb.add(ln); }
    nb.position.set(0, -2.6, 0.9); nb.rotation.x = 0.4; g.userData.armL.add(nb);
    const pen = mesh(cyl(0.07, 0.07, 1.0, 6), mat('#ffd23f')); pen.position.set(0, -2.6, 0.6); pen.rotation.x = 1.0; g.userData.armR.add(pen);
    return g; };
  const alarm = (c = '#e23b3b') => { const g = new T.Group(), m = mat(c);
    const b = mesh(cyl(0.42, 0.42, 0.28, 18), m); b.rotation.x = H; b.position.y = 0.55; g.add(b);
    const f = mesh(cyl(0.34, 0.34, 0.04, 18), mat('#ffffff')); f.rotation.x = H; f.position.set(0, 0.55, 0.15); g.add(f);
    for (const s of [-1, 1]) { const bl = mesh(sphere(0.17, 10, 8), mat('#ffd23f')); bl.position.set(s * 0.3, 0.98, 0); g.add(bl); const lg = mesh(cyl(0.04, 0.04, 0.2, 6), mat('#333333')); lg.position.set(s * 0.25, 0.12, 0); g.add(lg); }
    const hh = mesh(box(0.05, 0.22, 0.03), mat('#16161d')); hh.position.set(0, 0.64, 0.18); g.add(hh); const mh = mesh(box(0.04, 0.3, 0.03), mat('#16161d')); mh.position.set(0.08, 0.55, 0.18); mh.rotation.z = -1.2; g.add(mh); return g; };
  const pan = () => { const g = new T.Group(); const d = mesh(cyl(0.55, 0.45, 0.14, 18), mat('#3a3f47', { metalness: 0.5, roughness: 0.4 })); d.rotation.x = H; g.add(d); const hd = mesh(box(0.1, 0.1, 0.8), mat('#222222')); hd.position.z = -0.65; g.add(hd); return g; };
  const trumpet = () => { const g = new T.Group(), m = mat('#f2c14e', { metalness: 0.6, roughness: 0.3 }); const tube = mesh(cyl(0.07, 0.07, 1.4, 8), m); tube.rotation.x = H; tube.position.z = 0.7; g.add(tube);
    const bell = mesh(cone(0.42, 0.7, 16), m); bell.rotation.x = -H; bell.position.z = 1.6; g.add(bell); const v = mesh(box(0.3, 0.25, 0.4), m); v.position.set(0, 0.18, 0.7); g.add(v); return g; };
  const shovel = () => { const g = new T.Group(); const st = mesh(cyl(0.06, 0.06, 2.2, 6), mat('#8b5a2b')); g.add(st); const bl = mesh(rbox(0.9, 0.1, 0.9, 0.03), mat('#d62828')); bl.position.set(0, -1.15, 0); g.add(bl); return g; };
  const hammer = () => { const g = new T.Group(); const st = mesh(cyl(0.06, 0.06, 0.9, 6), mat('#8b5a2b')); g.add(st); const hd = mesh(rbox(0.5, 0.25, 0.25, 0.04), mat('#5d6878')); hd.position.y = -0.45; g.add(hd); return g; };
  const table = (w = 3.2, d = 1.6, ht = 1.6, c = '#a0703f') => { const g = new T.Group(); const top = mesh(rbox(w, 0.16, d, 0.04), mat(c)); top.position.y = ht; g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mesh(box(0.14, ht, 0.14), mat('#6b4423')); l.position.set(sx * (w / 2 - 0.2), ht / 2, sz * (d / 2 - 0.2)); g.add(l); } return g; };
  const pile = (n, s, seed = 1, wrapped = false) => { const R = E.rng(seed), g = new T.Group(), items = []; const COLS = ['#e23b3b', '#3b7be2', '#2fae62', '#ffd23f', '#9b59b6', '#ff4fa3'];
    for (let i = 0; i < n; i++) { const layer = i < 6 ? 0 : i < 10 ? 1 : 2, a = (i % 6) / 6 * Math.PI * 2 + layer * 0.5, r = layer === 0 ? 1.25 : layer === 1 ? 0.7 : 0;
      const sz = s * (0.8 + R() * 0.35); const p = V(Math.cos(a) * r * s, layer * 0.95 * s, Math.sin(a) * r * s);
      const bb = brownBox(sz); bb.position.copy(p); bb.rotation.y = R() * 1.5; g.add(bb); const w = P.present(COLS[i % 6], i % 2 ? '#ffffff' : '#ffd54a', sz); w.position.copy(p); w.rotation.y = bb.rotation.y; g.add(w);
      bb.visible = !wrapped; w.visible = wrapped; items.push({ bb, w, p }); }
    g.userData.items = items; return g; };
  const beard = (h) => { const b = mesh(rbox(1.18, 0.72, 0.42, 0.2), mat('#ffffff')); b.position.set(0, 0.3, 0.52); h.head.add(b); const m = mesh(rbox(0.9, 0.22, 0.2, 0.08), mat('#ffffff')); m.position.set(0, 0.6, 0.66); h.head.add(m); };
  const sleighRig = (E, s = 1) => { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(P.sleigh()); const rds = [];
    for (const [x, z] of [[4.4, -0.7], [4.4, 0.7], [6.9, -0.7], [6.9, 0.7]]) { const r = P.reindeer(); r.position.set(x, 0.1, z); r.scale.setScalar(0.78); g.add(r); rds.push(r); }
    for (const z of [-0.7, 0.7]) g.add(P.cable([1.9, 1.1, z * 0.7], [6.4, 1.3, z], { sag: 0.12, color: '#c9a227', r: 0.05 }));
    const santa = new E.Human(Object.assign({ scale: 0.72 }, SANTA)); santa.place(-0.15, 0.5, 0, H); santa.apply(E.A.sit()).setExpr('joy'); beard(santa); g.add(santa.root);
    for (let i = 0; i < 4; i++) { const p = P.present(['#e23b3b', '#3b7be2', '#2fae62', '#ffd23f'][i], '#ffffff', 0.55); p.position.set(-0.7 + (i % 2) * 0.5, 1.7 + Math.floor(i / 2) * 0.35, (i % 2 ? 0.45 : -0.4)); g.add(p); }
    g.scale.setScalar(s); noCast(g); E.add(g); g.userData.rds = rds; g.userData.santa = santa; return g; };
  const rigRun = (g, t, rate = 1.8) => g.userData.rds.forEach((r, i) => P.gallop(r, t * rate, i * 0.13));

  // ---------------- shared staging ----------------
  const BEDF = V(BR.x - 4.0, 1.43, BR.z - 1.5);                 // Doug's feet on the bed: he lies face up, head on the pillow (toward -z)
  const dougBed = (E) => { const d = doug(E, 0, 0, 0); lieAt(d, BEDF.x, BEDF.y, BEDF.z, 0); d.setExpr('sleep').apply({ armLz: -6, armRz: 6 }); d.zz = zzz(E, 0.55); return d; };
  const zHead = (E, d, dy = 1.0) => E.headPos(d).add(V(0.55, dy, 0.25));
  const KS = V(BR.x - 1.35, 0, BR.z - 2.6);                      // the kid's spot beside the bed
  const CM = { pos: [BR.x - 1.9, 5.0, BR.z + 8.4], look: [BR.x - 1.9, 2.9, BR.z - 2.6], fov: 50 };   // bedroom master: kid + Doug, wall top stays in frame
  // runners: elves running toward a camera that backs away down the street (lane x, distance ahead, speed, phase)
  const RUN = [[-0.7, 6.0, 6.3, 0.0], [1.0, 7.6, 5.7, 0.4], [-1.7, 9.6, 6.1, 0.8], [2.0, 11.2, 5.9, 1.2], [-2.5, 12.8, 6.4, 1.6], [0.5, 14.4, 5.6, 2.0], [-0.3, 16.6, 6.0, 2.4]];
  const BOXC = ['#e23b3b', '#3b7be2', '#ffd23f', '#9b59b6', '#2fae62', '#ff4fa3', '#ff8a1f'];
  const CARRY = { armLx: -72, armRx: -72, armLz: 10, armRz: -10 };
  const RZ0 = 18;
  const runners = (E) => RUN.map(([x, D, v, ph], i) => { const h = elf(E, i, x, 0, 0); h.root.rotation.order = 'YXZ'; Object.assign(h, { x0: x, D, v, ph }); h.box = E.add(P.present(BOXC[i], '#ffffff', 0.55)); return h; });
  const carryBox = (h) => { const m = hand(h, -1).add(hand(h, 1)).multiplyScalar(0.5); h.box.position.copy(m).add(V(0, -0.32, 0)); h.box.rotation.set(0, 0, 0); };
  const runCam = (E, zc) => E.cam([0.3, 3.4, zc], [0.0, 1.9, zc - 13], { fov: 50 });
  const runAt = (E, h, z, t, expr = 'determined', rate = 1.5) => { h.root.position.set(h.x0, 0, z); h.root.rotation.set(0, 0, 0); h.setExpr(expr).apply(Object.assign(E.A.run(t * rate, h.ph), CARRY)); carryBox(h); };
  const sleepers = (E, list) => list.map(([x, z, yaw], i) => { const h = elf(E, i, 0, 0, 0); lieAt(h, x, 0.28, z, yaw); h.setExpr('sleep').apply({ armLz: -25, armRz: 25 }); h.zz = zzz(E, 0.5); h.ph = i * 1.3; return h; });
  const BK = V(-3.0, 0, 30.0);                                   // the baker's elf at a cookie table in the street
  const GM = V(15.4, 0, 4.6), GE = V(10.6, 0, 6.4);              // grandma on her porch, her elf in the driveway
  const PT = V(2.2, 0, 20.5), RB = V(-1.8, 0, 13.5);             // Patrick and his robot
  const PP = V(SQ.x, 0, SQ.z);                                   // the present pile Doug sleeps on
  const DOUGP = V(PP.x + 1.6, 2.25, PP.z);                       // Doug's feet on the pile; he lies face up, head toward -x
  const KQ = V(PP.x, 0, PP.z - 4.2);                             // the kid in front of the pile, facing it (+z)
  const PILES = [[PP.x, PP.z, 3], [PP.x - 5.5, PP.z + 4.5, 7], [PP.x + 5.5, PP.z + 4.0, 11], [PP.x - 4.5, PP.z - 3.5, 5], [PP.x + 5.0, PP.z - 3.0, 9]];
  const piles = (E, wrapped = false) => PILES.map(([x, z, seed], i) => { const p = E.add(pile(i === 0 ? 10 : 11, i === 0 ? 1.05 : 0.95, seed, wrapped)); p.position.set(x, 0, z); return p; });
  const dougPile = (E, awake = false) => { const d = doug(E, 0, 0, 0); lieAt(d, DOUGP.x, DOUGP.y, DOUGP.z, H); d.setExpr(awake ? 'wow' : 'sleep').apply({ armLz: -10, armRz: 10 }); d.zz = zzz(E, 0.55); return d; };
  const CROWD = [[MAYOR, -0.6, 6.0], [GRANDMA, -3.2, 7.2], [BAKER, 2.2, 6.8], [WARM(0), -5.6, 8.6], [WARM(3), 4.6, 8.4], [TOWNFOLK(5), 0.8, 9.4]];
  const crowd = (E, rot = Math.PI) => CROWD.map(([c, dx, dz], i) => { const h = E.human(c, PP.x + dx, PP.z + dz, rot); h.ph = i * 0.6; return h; });
  const YD = V(YK.x, 0, YK.z);                                   // the yard
  const YF = V(-8.2, 0, YK.z);                                   // the sidewalk in front of the yard fence (camera on the street, looking at the house)

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook', snow: 0.12,
      enter(E) { day(E, 0, 16); this.r = runners(E); },
      update(E, lt, t) { runCam(E, RZ0 + 6.0 * lt); this.r.forEach(h => runAt(E, h, RZ0 - h.D + h.v * lt, t)); } },
    { at: 'hook@9', name: 'busy', snow: 0.12,
      enter(E) { day(E, 2, 10); this.h = elf(E, 2, 2.0, 10.0, 0); this.b = E.add(table(2.6, 1.3, 1.2)); this.b.position.set(2.0, 0, 11.2);
        this.toy = E.add(P.present('#e23b3b', '#ffd54a', 0.5)); this.toy.position.set(2.0, 1.28, 11.2); this.hm = P.hold(this.h, hammer(), 1, [0, 0.05, 0.1]);
        this.t0 = W('hook', 9); for (let i = 0; i < 14; i++) sparks(E, this.t0 + i * 0.075, V(2.0, 1.85, 11.3), 3, { size: 0.12 }); },
      update(E, lt, t) { const k = easeOut(clamp(lt / 0.25)); E.overlay.speed = 0.6 * k; E.cam([2.4, 3.3, 17.6], [2.0, 2.0, 10.6], { fov: 44, shake: 0.02 * k, t });
        const s = Math.sin(t * 46); this.h.setExpr('determined').apply({ armRx: -95 - 35 * s, armRz: -6, armLx: -60, armLz: 8, lean: 10, headX: 14, bob: Math.abs(s) * 0.03 }); this.toy.rotation.y = t * 9; } },
    { at: 'except1', name: 'except', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.k = E.human(KID, KS.x, KS.z, 0.15); },
      update(E, lt, t) { E.camMove(CM, { pos: [BR.x - 1.9, 4.9, BR.z + 7.6], look: CM.look, fov: 50 }, lt / 0.9, easeOut);
        this.k.setExpr('unimpressed').apply({ armLz: -80, armLx: -12, armRz: 6, headZ: 4 }); zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'huss1', name: 'kid-huss', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.k = E.human(KID, KS.x, KS.z, 0.15); this.ts = E.hussTimes('huss1'); this.ts.forEach(t0 => puff(E, this.k, t0, { size: 0.4 })); },
      update(E, lt, t) { E.cam([BR.x - 1.35, 4.4, BR.z + 5.6], [BR.x - 1.35, 3.4, BR.z - 2.6], { fov: 50 }); const k = hussAt(this.ts, t);
        this.k.setExpr(k > 0.05 ? 'huss' : 'determined').apply(hussPose(k)); punchAt(E, t, this.ts); zzzAt(this.d.zz, t, zHead(E, this.d)); } },

    // ================= TOWN ELVES =================
    { at: 'baker', name: 'baker-elf', snow: 0.12,
      enter(E) { day(E, BK.x, BK.z); this.h = elf(E, 0, BK.x, BK.z, 0); this.tb = E.add(table(3.4, 1.5, 1.2)); this.tb.position.set(BK.x, 0, BK.z + 1.3);
        this.cs = []; for (let i = 0; i < 6; i++) { const c = E.add(cookie('#ff9ec7')); c.position.set(BK.x - 0.75 + (i % 3) * 0.75, 1.3, BK.z + 0.95 + Math.floor(i / 3) * 0.7); c.userData.tf = W('baker', 3) + i * 0.08; this.cs.push(c); }
        this.st = [-1, 1].map((s, j) => Array.from({ length: 18 }, (_, i) => { const c = E.add(cookie(['#ffffff', '#9ed8ff'][j])); c.position.set(BK.x + s * 1.35, 1.3 + i * 0.13, BK.z + 1.3); c.rotation.y = i * 0.7; c.userData.tv = W('baker', 5) + i * 0.045 + j * 0.02; return c; }));
        this.lb = lab(E, k1Tex, 0.62); this.t0 = W('baker', 3); for (let i = 0; i < 16; i++) sparks(E, this.t0 + i * 0.09, V(BK.x - 0.4 + (i % 3) * 0.4, 1.55, BK.z + 1.1), 2, { size: 0.12, color: '#ffffff' }); },
      update(E, lt, t) { E.camMove({ pos: [BK.x + 0.5, 3.3, BK.z + 10.6], look: [BK.x, 2.0, BK.z + 0.8], fov: 46 }, { pos: [BK.x + 0.4, 3.2, BK.z + 9.8], look: [BK.x, 2.0, BK.z + 0.8], fov: 46 }, lt / 2.4);
        const go = t > this.t0, s = Math.sin(t * 44); this.h.setExpr(go ? 'determined' : 'happy').apply(go ? { armLx: -70 - 25 * s, armRx: -70 + 25 * s, armLz: 6 + 10 * s, armRz: -6 + 10 * s, headX: 16, lean: 8 } : E.A.idle(t));
        this.cs.forEach(c => { c.userData.f.visible = t > c.userData.tf; }); this.st.forEach(col => col.forEach(c => { c.visible = t > c.userData.tv; }));
        popLab(this.lb, t, W('baker', 5), V(BK.x, 5.1, BK.z + 1.0)); } },
    { at: 'baker@9', name: 'baker-eats', snow: 0.12,
      enter(E) { day(E, BK.x, BK.z); this.b = E.human(BAKER, BK.x + 2.9, BK.z + 1.4, -0.45); this.tb = E.add(table(3.4, 1.5, 1.2)); this.tb.position.set(BK.x, 0, BK.z + 1.3);
        this.e = elf(E, 0, BK.x - 0.4, BK.z, 0.15); this.st = Array.from({ length: 18 }, (_, i) => { const c = E.add(cookie('#9ed8ff')); c.position.set(BK.x + 1.35, 1.3 + i * 0.13, BK.z + 1.3); c.rotation.y = i * 0.7; return c; });
        this.c = E.add(cookie('#9ed8ff')); this.t0 = W('baker', 12) - 0.25; this.per = 0.3; for (let i = 0; i < 4; i++) E.breath(this.t0 + this.per * (i + 0.6), E.mouthPos(this.b), V(0.3, 0.2, 1), { size: 0.12, life: 0.4, spread: 1.4, rise: -0.6, color: '#c8873e', opacity: 0.95, glow: 0, n: 3 }); },
      update(E, lt, t) { E.cam([BK.x + 1.7, 4.8, BK.z + 9.4], [BK.x + 1.9, 4.0, BK.z + 1.2], { fov: 46 });
        const s = Math.sin(t * 44); this.e.setExpr('determined').apply({ armLx: -70 - 25 * s, armRx: -70 + 25 * s, headX: 16, lean: 8 });
        const a = t - this.t0, n = a < 0 ? 0 : Math.floor(a / this.per), u = a < 0 ? 0 : (a % this.per) / this.per; this.st.forEach((c, i) => { c.visible = i < 18 - n; });
        const up = a >= 0 ? Math.sin(Math.min(u / 0.6, 1) * Math.PI / 2) : 0; this.b.setExpr(a < 0 ? 'happy' : u > 0.55 ? 'joy' : 'talk2').apply({ armRx: -30 - 105 * up, armRz: -18 * up, armLz: -6, headX: -6 * up });
        this.c.visible = a >= 0 && u < 0.6; if (this.c.visible) { const from = V(BK.x + 1.35, 1.3 + (17 - n) * 0.13, BK.z + 1.3), to = E.mouthPos(this.b); this.c.position.lerpVectors(from, to, easeOut(u / 0.6)); this.c.rotation.set(H * u, 0, 0); } } },
    { at: 'grandma', name: 'grandma', snow: 0.12,
      enter(E) { day(E, 12.5, 5); this.g = E.human(GRANDMA, GM.x, GM.z, -H + 0.45); this.e = elf(E, 1, GE.x, GE.z, -H + 0.3); this.sh = P.hold(this.e, shovel(), 1, [0, 0, 0.2]);
        this.t0 = W('grandma', 2) - 0.1; for (let i = 0; i < 18; i++) E.breath(this.t0 + i * 0.055, V(GE.x - 1.2, 0.5, GE.z + 0.4 * Math.sin(i * 2.1)), V(-0.5, 1.1, 0.7 * Math.sin(i * 1.3)), { size: 0.75, life: 0.7, spread: 2.8, rise: 0.2, color: '#ffffff', opacity: 0.95, glow: 0.2, n: 1 }); },
      update(E, lt, t) { E.camMove({ pos: [4.6, 4.4, 15.5], look: [12.4, 2.8, 5.4], fov: 46 }, { pos: [5.2, 4.3, 14.6], look: [12.4, 2.8, 5.4], fov: 46 }, lt / 1.6);
        const go = t > this.t0, s = Math.sin(t * 30); this.e.setExpr(go ? 'determined' : 'happy').apply(go ? { armRx: -30 - 45 * s, armLx: -30 - 45 * s, lean: 22 + 12 * s, legLx: -12, legRx: 12, bob: -0.08 } : E.A.idle(t));
        this.g.setExpr('happy').apply(E.A.wave(t)); } },
    { at: 'grandma@5', name: 'street-zoom', snow: 0.12,
      zAt(t) { return 16 - (t - W('grandma', 5)) * 92; },
      enter(E) { day(E, 0, -10); this.e = elf(E, 1, 0, 16, Math.PI); this.sh = P.hold(this.e, shovel(), 1, [0, 0, 0.2]); const t0 = W('grandma', 5);
        for (let i = 0; i < 32; i++) { const tt = t0 + i * 0.03, z = this.zAt(tt); for (const s of [-1, 1]) E.breath(tt, V(s * 0.7, 0.4, z), V(s * 1.0, 0.9, 0.4), { size: 1.0, life: 0.9, spread: 3.2, rise: 0.3, color: '#ffffff', opacity: 0.95, glow: 0.2, n: 1 }); } },
      update(E, lt, t) { E.cam([0.6, 11.5, 31], [0, 1.2, -14], { fov: 50 }); this.e.root.position.set(0, 0, this.zAt(t)); this.e.setExpr('determined').apply(Object.assign(E.A.run(t * 2.2), { armRx: -60, armLx: -60 })); E.overlay.speed = 0.55; } },
    { at: 'grandma@9', name: 'next-town', snow: 0.12,
      enter(E) { day(E, 0, -60); const t0 = W('grandma', 9);
        for (let i = 0; i < 26; i++) { const tt = t0 + i * 0.035, u = i / 25, p = V(18 * Math.sin(u * 2.2), 2 + u * 14, -70 - u * 230); E.breath(tt, p, V(Math.sin(i * 1.7), 1.2, 0.3), { size: 4 + u * 10, life: 1.0, spread: 6 + u * 12, rise: 2, color: '#ffffff', opacity: 0.95, glow: 0.25, n: 2 }); } },
      update(E, lt, t) { E.cam([0.5, 30, 42], [0, 10, -150], { fov: 44 }); } },
    { at: 'mayor', name: 'mayor', snow: 0.12,
      enter(E) { day(E, SQ.x, SQ.z); this.m = E.human(MAYOR, SQ.x, SQ.z, Math.PI); this.e = elf(E, 3, 0, 0, 0); this.lb = lab(E, x40Tex, 0.9); this.cl = E.add(mesh(rbox(0.5, 0.35, 0.12, 0.05), mat('#ffffff')));
        this.t0 = W('mayor', 3); this.m.apply(E.A.idle(0)); this.m.root.updateMatrixWorld(true); const hat = this.m.root.localToWorld(V(0, 6.1, 0));
        for (let i = 0; i < 20; i++) sparks(E, this.t0 + i * 0.085, hat.clone().add(V(0.5 * Math.sin(i * 2.3), 0.45 * Math.cos(i * 1.7), -0.6)), 2, { size: 0.15, life: 0.35, color: i % 2 ? '#ffffff' : YEL }); },
      update(E, lt, t) { E.camMove({ pos: [SQ.x - 0.6, 5.9, SQ.z - 14.0], look: [SQ.x + 0.2, 5.0, SQ.z], fov: 44 }, { pos: [SQ.x - 0.5, 5.7, SQ.z - 12.6], look: [SQ.x + 0.2, 5.0, SQ.z], fov: 44 }, lt / 2.5);
        this.m.setExpr('smirk').apply(E.A.idle(t)); this.m.root.updateMatrixWorld(true);
        this.e.root.position.copy(this.m.root.localToWorld(V(-1.2, 4.02, 0))); this.e.root.rotation.y = Math.PI + H;
        const go = t >= this.t0 ? 1 : 0, s = Math.sin(t * 38); this.e.setExpr(go ? 'determined' : 'happy').apply({ armLx: -125 - 18 * s * go, armRx: -125 + 18 * s * go, armLz: 8, armRz: -8, headX: -12 });
        this.cl.position.copy(hand(this.e, 1)); this.cl.lookAt(E.camera.position); popLab(this.lb, t, W('mayor', 6), this.m.root.localToWorld(V(0.9, 7.7, 0))); } },
    { at: 'patrick', name: 'patrick', snow: 0.12,
      enter(E) { day(E, 0, 17); this.p = E.human(PATRICK, PT.x, PT.z, -0.15); this.lb = lab(E, patTex, 0.8); this.r = E.add(robot()); this.r.position.copy(RB); this.r.rotation.y = 0.25; this.r.visible = false;
        this.e = elf(E, 2, 0, 0, 0); this.ap = lab(E, apTex, 1.6); this.tr = W('patrick', 6); poof(E, V(RB.x, 2, RB.z), this.tr - 0.05, 10, 2.2); },
      update(E, lt, t) { E.camMove({ pos: [PT.x + 0.4, 4.9, PT.z + 7.4], look: [PT.x, 4.5, PT.z], fov: 46 }, { pos: [PT.x - 0.3, 7.2, PT.z + 18.5], look: [PT.x - 1.8, 7.0, PT.z - 5], fov: 50 }, (t - W('patrick', 1)) / 0.75, easeInOut);
        this.p.setExpr('smirk').apply(t > W('patrick', 7) ? { armLx: -75, armLz: 48, armRx: -75, armRz: -48, headZ: 6 } : E.A.idle(t));
        const k = clamp((t - this.tr) / 0.35); this.r.visible = k > 0; this.r.scale.setScalar(1.45 * backOut(k) + 0.001);
        const w = t > W('patrick', 9) ? Math.sin(t * 40) : 0; this.r.userData.armR.rotation.x = -1.15 + 0.25 * w; this.r.userData.armL.rotation.x = -0.95; this.r.userData.head.rotation.x = 0.3;
        this.r.updateMatrixWorld(true); this.e.root.position.copy(this.r.localToWorld(V(0.5, 6.3, 0))); this.e.root.rotation.y = 0.25; this.e.root.visible = k > 0.6; this.e.setExpr('happy').apply(E.A.wave(t));
        popLab(this.lb, t, S('patrick') + 0.05, above(E, this.p, 1.75), W('patrick', 1)); popLab(this.ap, t, W('patrick', 10), V(RB.x + 1.2, 6.6, RB.z + 3.2)); } },

    // ================= DOUG =================
    { at: 'mine', name: 'mine', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.k = E.human(KID, KS.x, KS.z, -0.25); this.lb = lab(E, dougTex, 0.7); },
      update(E, lt, t) { E.camMove(CM, { pos: [BR.x - 3.4, 4.0, BR.z + 3.0], look: [BR.x - 3.9, 2.0, BR.z - 3.2], fov: 50 }, lt / 1.6, easeInOut);
        this.k.setExpr(t < W('mine', 3) ? 'happy' : 'unimpressed').apply({ armLz: -80, armLx: -15, armRz: 6 }); popLab(this.lb, t, W('mine', 3), E.headPos(this.d).add(V(0.3, 1.9, 0.9)));
        zzzAt(this.d.zz, t, zHead(E, this.d), 0, t > W('mine', 5) ? 1.3 : 1); } },
    { at: 'allday', name: 'allday', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.cal = lab(E, DAYS[0], 0.75); },
      update(E, lt, t) { E.cam([BR.x - 3.4, 4.7, BR.z + 3.8], [BR.x - 3.9, 3.7, BR.z - 4.2], { fov: 50 }); const u = clamp(lt / 1.1);
        clk.mh.rotation.z = -u * Math.PI * 2 * 12; clk.hh.rotation.z = -u * Math.PI * 2;
        setLab(this.cal, DAYS[Math.min(6, Math.floor(lt / 0.16))]); popLab(this.cal, t, S('allday'), V(BR.x - 3.0, 6.75, BR.z - 5.0)); zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'bully', name: 'bully', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); const px = BR.x - 0.9, pz = BR.z - 3.6; this.p = E.human(PATRICK, px, pz, faceTo(px, pz, BR.x - 3.4, BR.z - 1.6)); },
      update(E, lt, t) { E.cam([BR.x - 1.7, 5.0, BR.z + 8.6], [BR.x - 1.8, 3.0, BR.z - 2.8], { fov: 50 });
        E.talk(this.p, 'bully', t, 'laugh'); this.p.apply(E.A.laughPoint(t)); zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'train', name: 'train', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.k = E.human(KID, KS.x, KS.z, 0.1); },
      update(E, lt, t) { E.camMove(CM, { pos: [BR.x - 1.9, 4.8, BR.z + 7.0], look: CM.look, fov: 50 }, lt / 1.9);
        this.k.setExpr('determined').apply(Object.assign(E.A.idle(t), { armLx: -15, armRx: -15, armLz: 32, armRz: -32 })); zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'train@9', name: 'alarms', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.t0 = W('train', 9);
        this.al = [[-2.75, 0.9, -4.3, '#e23b3b'], [-5.25, 0.9, -4.3, '#3b7be2'], [-4.0, 1.15, -0.5, '#ffd23f']].map(([x, y, z, c]) => { const a = E.add(alarm(c)); a.position.set(BR.x + x, y, BR.z + z); a.rotation.y = 0.35; return a; });
        this.al.forEach((a, i) => { for (let j = 0; j < 6; j++) sparks(E, this.t0 + j * 0.1 + i * 0.03, a.position.clone().add(V(0, 1.1, 0)), 2, { size: 0.11, life: 0.3 }); }); },
      update(E, lt, t) { E.cam([BR.x - 1.4, 5.4, BR.z + 2.8], [BR.x - 4.0, 1.5, BR.z - 2.6], { fov: 50 }); const r = t > this.t0 ? 1 : 0;
        this.al.forEach((a, i) => { a.rotation.z = Math.sin(t * 70 + i) * 0.18 * r; a.position.y = (i === 2 ? 1.15 : 0.9) + Math.abs(Math.sin(t * 50 + i)) * 0.08 * r; }); zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'train@11', name: 'pots', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.k = E.human(KID, KS.x, KS.z, 0.15); this.pL = E.add(pan()); this.pR = E.add(pan()); this.pL.scale.setScalar(1.35); this.pR.scale.setScalar(1.35); this.t0 = W('train', 11);
        this.hits = [0, 1, 2, 3].map(i => this.t0 + 0.08 + i * 0.19); this.k.apply({ armLx: -90, armRx: -90, armLz: 6, armRz: -6 }); const m = hand(this.k, -1).add(hand(this.k, 1)).multiplyScalar(0.5);
        this.hits.forEach(h => sparks(E, h, m, 7, { size: 0.16, life: 0.35, color: '#ffffff' })); },
      update(E, lt, t) { E.cam([BR.x - 1.9, 4.6, BR.z + 7.9], [BR.x - 1.9, 3.0, BR.z - 2.6], { fov: 50 }); let c = 0; for (const h of this.hits) { const d = t - h; if (d > -0.09 && d < 0.1) c = Math.max(c, 1 - Math.abs(d) / 0.1); }
        this.k.setExpr(c > 0.4 ? 'huss' : 'determined').apply({ armLx: -90, armRx: -90, armLz: 6 - 46 * (1 - c), armRz: -6 + 46 * (1 - c) }); const a = hand(this.k, -1), b = hand(this.k, 1);
        this.pL.position.copy(a); this.pR.position.copy(b); this.pL.lookAt(E.camera.position); this.pR.lookAt(E.camera.position); punchAt(E, t, this.hits, 0.03); zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'train@14', name: 'trumpet', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.k = E.human(KID, BR.x - 1.5, BR.z - 3.4, -H + 0.15); this.tp = E.add(trumpet()); this.rs = rings(E, 4); this.t0 = W('train', 15) - 0.05; },
      update(E, lt, t) { E.cam([BR.x - 2.4, 4.6, BR.z + 6.6], [BR.x - 2.5, 3.0, BR.z - 3.4], { fov: 50 }); const k = t > this.t0 ? 1 : 0;
        this.k.setExpr(k ? 'huss' : 'determined').apply({ armLx: -85, armRx: -85, armLz: 12, armRz: -12, lean: -5 * k }); inflate(this.k, 0.22 * k);
        const m = E.mouthPos(this.k), f = E.facing(this.k); this.tp.position.copy(m).addScaledVector(f, -0.1); this.tp.lookAt(m.clone().add(f)); this.tp.updateMatrixWorld(true);
        ringsAt(this.rs, t, this.t0, this.tp.localToWorld(V(0, 0, 2.1)), { every: 0.13, life: 0.5, s0: 0.5, grow: 4 }); this.d.hatTip.rotation.z = 0.95 + 0.4 * Math.sin(t * 45) * k; zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'almost', name: 'almost-build', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.k = E.human(KID, KS.x, KS.z, 0.15); },
      update(E, lt, t) { E.camMove(CM, { pos: [BR.x - 1.6, 4.4, BR.z + 5.2], look: [BR.x - 1.6, 3.4, BR.z - 2.6], fov: 50 }, lt / 2.0, easeInOut);
        const pre = clamp((t - S('almost') - 0.6) / 1.4); this.k.setExpr(pre > 0.05 ? 'strain' : 'determined').apply({ armLz: 18 + 22 * pre, armRz: -18 - 22 * pre, headX: -8 * pre, bob: 0.08 * pre }); inflate(this.k, 0.5 * pre);
        zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'almost', offset: 2.02, name: 'almost-eye', snow: 0,
      enter(E) { room(E); this.d = dougBed(E); this.ts = E.hussTimes('almost'); const hp = E.headPos(this.d);
        this.ts.forEach(h => { for (let i = 0; i < 3; i++) E.breath(h - 0.02 + i * 0.03, hp.clone().add(V(1.7, 0.7, 1.0)), V(-1, 0.05, -0.55), { size: 0.4, life: 0.45, spread: 0.9, rise: 0, color: '#ffffff', opacity: 0.75, glow: 0, n: 3 }); }); },
      update(E, lt, t) { const hp = E.headPos(this.d); E.cam([hp.x + 0.5, hp.y + 2.6, hp.z + 3.2], [hp.x, hp.y + 0.1, hp.z - 0.2], { fov: 46 });
        let tw = 0; for (const h of this.ts) { const d = t - h; if (d >= 0.05 && d < 0.42) tw = 1; }
        if (tw) oneEye(this.d); else this.d.setExpr('sleep'); this.d.apply({ armLz: -6, armRz: 6, headZ: tw ? 9 * Math.sin(t * 30) : 0 }); this.d.hatTip.rotation.z = 0.95 + (tw ? 0.3 * Math.sin(t * 30) : 0);
        zzzAt(this.d.zz, t, zHead(E, this.d, 0.5), 0, tw ? 0 : 0.45); punchAt(E, t, this.ts, 0.04); } },

    // ================= CHRISTMAS EVE =================
    { at: 'eve', name: 'eve', snow: 0.5,
      enter(E) { night(E, 0, 16); this.r = runners(E); this.lb = lab(E, decTex, 1.3); },
      update(E, lt, t) { const zc = RZ0 + 6.0 * lt; runCam(E, zc); this.r.forEach(h => runAt(E, h, RZ0 - h.D + h.v * lt, t)); popLab(this.lb, t, W('eve', 2), V(0.2, 5.4, zc - 9)); } },
    { at: 'asleep', name: 'collapse', snow: 0.5,
      enter(E) { night(E, 0, 14); this.r = runners(E); this.lc = W('asleep', 9) - S('asleep'); this.r.forEach((h, i) => { h.lf = this.lc + i * 0.045; }); },
      update(E, lt, t) { const zc = RZ0 + 3.4 * Math.min(lt, this.lc) + (lt > this.lc ? 0.9 * easeOut((lt - this.lc) / 0.6) : 0); runCam(E, zc);
        this.r.forEach((h, i) => { const z = RZ0 - h.D + h.v * 0.56 * Math.min(lt, h.lf);
          if (lt < h.lf) { runAt(E, h, z, t, 'strain', 0.9); return; }
          const u = easeIn(clamp((lt - h.lf) / 0.22)); h.root.position.set(h.x0, 0.28 * u, z); h.root.rotation.set(-H * u, 0, 0); h.setExpr('sleep').apply({ armLz: -25 * u, armRz: 25 * u });
          h.box.position.set(h.x0 + (i % 2 ? 1 : -1) * 0.9, 0, z + 0.7); h.box.rotation.set(0, 0.4 * i, 0); }); } },
    { at: 'asleep@11', name: 'all-asleep', snow: 0.5,
      enter(E) { night(E, 0, 8); this.s = sleepers(E, [[-3.2, 12, 0.4], [1.8, 13.5, -0.8], [-0.6, 9, 1.9], [3.6, 7.5, 2.6], [-4.4, 5.5, -1.2], [0.9, 4.0, 0.2], [-2.0, 1.0, 2.2], [4.2, 1.5, -2.4], [-0.4, -2.5, 1.2], [2.6, -5, -0.6], [-3.6, -6.5, 2.8], [0.8, -9, 1.0]]);
        this.s.forEach((h, i) => { const b = E.add(P.present(BOXC[i % 6], '#ffffff', 0.5)); const p = h.root.position; b.position.set(p.x + 0.9, 0, p.z + 0.8); b.rotation.y = i; }); },
      update(E, lt, t) { E.camMove({ pos: [0.5, 15, 25], look: [0, 0, 2], fov: 50 }, { pos: [0.5, 16, 26.5], look: [0, 0, 2], fov: 50 }, lt / 0.7);
        this.s.forEach((h, i) => zzzAt(h.zz, t, E.headPos(h).add(V(0.5, 0.9, 0)), h.ph, clamp((t - S('asleep') - 2.5 - i * 0.03) / 0.15))); } },
    { at: 'presents', name: 'unwrapped', snow: 0.4,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.s = sleepers(E, [[PP.x - 2.6, PP.z - 1.6, 0.8], [PP.x + 2.8, PP.z - 0.4, -1.1], [PP.x - 0.4, PP.z + 3.0, 2.0]]); this.lb = lab(E, nwTex, 0.85); },
      update(E, lt, t) { E.camMove({ pos: [SQ.x + 0.6, 7.0, SQ.z - 15.5], look: [SQ.x, 2.2, SQ.z + 1.5], fov: 50 }, { pos: [SQ.x + 0.5, 6.4, SQ.z - 13.5], look: [SQ.x, 2.2, SQ.z + 1.5], fov: 50 }, lt / 1.2);
        this.s.forEach(h => zzzAt(h.zz, t, E.headPos(h).add(V(0.5, 0.9, 0)), h.ph)); popLab(this.lb, t, W('presents', 4), V(SQ.x, 5.4, SQ.z)); } },
    { at: 'presents@5', name: 'santa-far', snow: 0.3,
      enter(E) { night(E, 0, 30); this.mn = moon(E, V(26, 62, -150), 36); this.sl = sleighRig(E, 2.0); this.lb = lab(E, hourTex, 1.1); },
      update(E, lt, t) { E.cam([0, 5, 32], [14, 40, -150], { fov: 50 }); const u = lt / 1.5; this.sl.position.set(lerp(-6, 40, u), 54 + 3 * Math.sin(u * 3), -148); this.sl.rotation.set(0, 0, 0.06); rigRun(this.sl, t);
        const c = E.camera.position, d = V(14, 40, -150).sub(c).normalize(); popLab(this.lb, t, W('presents', 8), c.clone().addScaledVector(d, 14).add(V(0, -1.7, 0))); } },
    { at: 'mayorq', name: 'mayorq', snow: 0.4,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.m = E.human(MAYOR, PP.x - 1.6, PP.z - 3.8, Math.PI + 0.15); this.c = crowd(E, Math.PI); },
      update(E, lt, t) { E.camMove({ pos: [PP.x - 0.6, 5.2, PP.z - 17.5], look: [PP.x - 0.9, 4.3, PP.z - 1], fov: 46 }, { pos: [PP.x - 0.7, 5.0, PP.z - 16.0], look: [PP.x - 0.9, 4.3, PP.z - 1], fov: 46 }, lt / 1.2);
        E.talk(this.m, 'mayorq', t, 'scared'); this.m.apply(E.A.panic(t)); this.c.forEach((h, i) => h.setExpr('scared').apply(E.A.shiver(t, i))); } },
    { at: 'looked', name: 'looked', snow: 0.4,
      enter(E) { night(E, SQ.x, SQ.z); this.c = crowd(E, 0); this.p = piles(E); this.d = dougPile(E); this.tl = W('looked', 1); },
      update(E, lt, t) { E.cam([PP.x + 0.4, 4.6, PP.z - 7.0], [PP.x, 4.0, PP.z + 7.5], { fov: 50 }); const u = easeInOut(clamp((t - this.tl) / 0.3));
        this.c.forEach((h, i) => { const s = i % 2 ? 1 : -1; h.root.rotation.y = lerp(0.25 * s, Math.PI + 0.12 * s, u); h.setExpr(u > 0.5 ? 'shocked' : 'happy').apply(E.A.idle(t, h.ph)); });
        zzzAt(this.d.zz, t, zHead(E, this.d)); } },
    { at: 'only', name: 'only', snow: 0.4,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.d = dougPile(E);
        this.s = sleepers(E, [[PP.x - 1.7, PP.z - 5.6, Math.PI + 0.2], [PP.x + 1.9, PP.z - 5.4, Math.PI - 0.25]]); this.sb = this.s.map(() => batt(E, 1, false, 0.7)); this.db = batt(E, 100, false, 0.9); },
      update(E, lt, t) { E.camMove({ pos: [PP.x + 0.5, 6.4, PP.z - 13.5], look: [PP.x, 1.8, PP.z - 2.0], fov: 50 }, { pos: [PP.x + 0.5, 6.0, PP.z - 12.3], look: [PP.x, 1.8, PP.z - 2.0], fov: 50 }, lt / 1.8);
        const on = W('only', 6); zzzAt(this.d.zz, t, zHead(E, this.d), 0, t > on ? 0 : 1);
        this.s.forEach((h, i) => { zzzAt(h.zz, t, E.headPos(h).add(V(0.5, 0.8, 0)), h.ph); popBatt(this.sb[i], t, W('only', 1) + i * 0.1, E.headPos(h).add(V(0, 1.5, 0)), 1); });
        popBatt(this.db, t, on, E.headPos(this.d).add(V(0, 1.7, 0)), 100, true); } },

    // ================= CLIMAX =================
    { at: 'breath', name: 'breath', snow: 0.4,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.d = dougPile(E); this.k = E.human(KID, KQ.x, KQ.z, 0); this.t0 = W('breath', 3);
        const m = E.mouthPos(this.k), f = E.facing(this.k); for (let i = 0; i < 6; i++) E.breath(W('breath', 3) + i * 0.08, m.clone().addScaledVector(f, 1.7), f.clone().multiplyScalar(-1), { size: 0.22, life: 0.4, spread: 0.9, rise: 0, color: '#ffffff', opacity: 0.6, glow: 0, n: 3 }); },
      update(E, lt, t) { const f = E.facing(this.k), hp = E.headPos(this.k), u = easeInOut(clamp(lt / 1.8));
        const c = hp.clone().addScaledVector(f, lerp(9.5, 6.6, u)).add(V(0.6, 0.5, 0)); E.cam([c.x, c.y, c.z], [hp.x, hp.y - 1.3, hp.z], { fov: 46 }); const k = clamp((t - this.t0) / 1.0);
        this.k.setExpr(k > 0.1 ? 'strain' : 'determined').apply({ armLz: 18 + 22 * k, armRz: -18 - 22 * k, headX: -10 * k, bob: 0.1 * k }); inflate(this.k, 0.6 * easeOut(k)); } },
    { at: 'bighuss', name: 'big-huss', snow: 0.4,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.d = dougPile(E); this.k = E.human(KID, KQ.x, KQ.z, 0); this.th = S('bighuss') + 0.05; this.rs = rings(E, 4);
        this.k.apply(hussPose(1)); for (let i = 0; i < 8; i++) puff(E, this.k, this.th + i * 0.04, { size: 0.45 + i * 0.06, life: 0.8, spread: 3.2, turn: i % 2 ? 0.45 : -0.45 }); },
      update(E, lt, t) { const on = t > this.th, sh = on ? Math.max(0, 1 - (t - this.th) / 1.2) : 0;
        E.cam([PP.x + 1.4, 4.3, PP.z + 4.4], [PP.x + 0.1, 3.6, PP.z - 4.2], { fov: 50, shake: 0.18 * sh, t }); if (on) E.overlay.zoomPunch = 0.08 * sh;
        this.k.setExpr(on ? 'huss' : 'strain').apply(hussPose(on ? 1 : 0)); inflate(this.k, on ? 0 : 0.6); E.snowIntensity = 0.4 + 1.6 * sh;
        const j = on ? Math.abs(Math.sin((t - this.th) * 9)) * sh : 0; this.d.root.position.y = DOUGP.y + 0.5 * j; this.d.hatTip.rotation.z = 0.95 + 0.6 * Math.sin(t * 50) * sh;
        ringsAt(this.rs, t, this.th, E.mouthPos(this.k), { every: 0.2, life: 0.8, s0: 1, grow: 10 }); zzzAt(this.d.zz, t, zHead(E, this.d), 0, on ? 0 : 1); } },
    { at: 'bighuss', offset: 1.35, name: 'blast-doug', snow: 1.2,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.d = dougPile(E); const hp = E.headPos(this.d), t0 = S('bighuss') + 1.35;
        for (let i = 0; i < 14; i++) E.breath(t0 + i * 0.08, hp.clone().add(V(0.4, 0.7, -2.6)), V(-0.15, 0.05, 1), { size: 0.5, life: 0.6, spread: 1.2, rise: 0, color: '#ffffff', opacity: 0.7, glow: 0, n: 2 }); },
      update(E, lt, t) { const hp = E.headPos(this.d); E.cam([hp.x + 3.0, hp.y + 2.3, hp.z - 1.4], [hp.x, hp.y, hp.z], { fov: 46, shake: 0.05, t }); const w = Math.max(0, 1 - lt / 1.2);
        this.d.setExpr('sleep').apply({ armLz: -10, armRz: 10, headZ: 6 * Math.sin(t * 40) * w }); this.d.hatTip.rotation.z = 0.95 + 0.5 * Math.sin(t * 45) * w; zzzAt(this.d.zz, t, zHead(E, this.d, 0.7), 0, 0.5 * clamp((lt - 0.7) / 0.3)); } },
    { at: 'woke', name: 'woke', snow: 0.4,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.d = dougPile(E); },
      update(E, lt, t) { const hp = E.headPos(this.d); E.camMove({ pos: [hp.x + 2.9, hp.y + 2.3, hp.z + 0.3], look: [hp.x, hp.y, hp.z], fov: 46 }, { pos: [hp.x + 2.2, hp.y + 1.8, hp.z + 0.2], look: [hp.x, hp.y, hp.z], fov: 46 }, lt / 1.7);
        if (t < W('woke', 2)) this.d.setExpr('sleep'); else if (t < W('woke', 6)) oneEye(this.d); else this.d.setExpr('wow'); this.d.apply({ armLz: -10, armRz: 10 });
        zzzAt(this.d.zz, t, zHead(E, this.d, 0.7), 0, t < W('woke', 2) ? 0.5 : 0); } },
    { at: 'zoom', name: 'zoom', snow: 0.3,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E); this.d = doug(E, PP.x + 2.6, PP.z - 2.4, Math.PI); this.t0 = W('zoom', 1); this.t1 = W('zoom', 6); this.lb = lab(E, tenTex, 1.4);
        this.path = [V(PP.x + 2.6, 0, PP.z - 2.4)].concat(PILES.map(([x, z]) => V(x, 0, z - 2.3)), [V(PP.x, 0, PP.z - 2.8)]);
        const all = [], seg = (this.t1 - this.t0) / (this.path.length - 1); this.p.forEach((pl, j) => pl.userData.items.forEach((it, i) => all.push({ it, pl, j, i })));
        all.forEach(o => { o.it.tf = this.t0 + (o.j + 1 + (o.i / 11 - 0.5) * 0.8) * seg; const wp = o.pl.localToWorld(o.it.p.clone()); sparks(E, o.it.tf, wp.add(V(0, 0.9, 0)), 2, { size: 0.16, life: 0.35 }); });
        this.all = all; },
      at2(t) { const u = clamp((t - this.t0) / (this.t1 - this.t0)) * (this.path.length - 1), i = Math.min(this.path.length - 2, Math.floor(u)); return this.path[i].clone().lerp(this.path[i + 1], u - i); },
      update(E, lt, t) { E.cam([SQ.x + 0.4, 15.5, SQ.z - 15], [SQ.x, 0, SQ.z + 1.5], { fov: 50 }); const go = t > this.t0 && t < this.t1;
        E.overlay.speed = go ? 0.7 : 0; const p = this.at2(t), q = this.at2(t + 0.02); this.d.root.position.copy(p); if (go && p.distanceTo(q) > 1e-4) this.d.root.rotation.y = faceTo(p.x, p.z, q.x, q.z);
        if (!go) this.d.root.rotation.y = Math.PI;
        this.d.setExpr(go ? 'determined' : 'joy').apply(go ? E.A.run(t * 2.5) : E.A.cheer(t));
        this.all.forEach(o => { const w = t > o.it.tf; o.it.w.visible = w; o.it.bb.visible = !w; if (w) { const k = clamp((t - o.it.tf) / 0.15); o.it.w.scale.setScalar(0.6 + 0.4 * backOut(k)); } });
        popLab(this.lb, t, W('zoom', 7), V(SQ.x, 7.5, SQ.z - 1)); } },
    { at: 'turns', name: 'turns', snow: 0.3,
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E, true); this.d = doug(E, PP.x, PP.z, Math.PI); this.d.root.position.y = 1.95; this.c = crowd(E, Math.PI); this.b = batt(E, 100, true, 0.9);
        this.c.forEach(h => { h.root.position.z -= 1.0; }); },
      update(E, lt, t) { E.camMove({ pos: [PP.x + 0.8, 5.6, PP.z - 10.5], look: [PP.x, 4.4, PP.z + 1], fov: 48 }, { pos: [PP.x + 0.6, 5.2, PP.z - 9.0], look: [PP.x, 4.4, PP.z + 1], fov: 48 }, lt / 2.5);
        this.d.setExpr('joy').apply(E.A.cheer(t)); this.c.forEach(h => h.setExpr('joy').apply(E.A.cheer(t, h.ph)));
        popBatt(this.b, t, W('turns', 7), E.headPos(this.d).add(V(0, 2.2, 0)), 100, true); } },
    { at: 'turns@10', name: 'santa-pass', snow: 0.3,
      slX(t) { return lerp(-15, 13, (t - W('turns', 10)) / 0.93); },
      enter(E) { night(E, SQ.x, SQ.z); this.p = piles(E, true); this.d = doug(E, PP.x, PP.z, 0); this.d.root.position.y = 1.95; this.c = crowd(E, Math.PI); this.sl = sleighRig(E, 1.2); this.mn = moon(E, V(PP.x - 4, 30, PP.z + 60), 16);
        const t0 = W('turns', 10); for (let i = 0; i < 24; i++) { const tt = t0 + i * 0.04; sparks(E, tt, V(this.slX(tt) - 2.6, 10.3, PP.z + 10), 2, { size: 0.2, life: 0.6, rise: -0.4 }); } },
      update(E, lt, t) { E.cam([PP.x + 0.8, 3.3, PP.z - 6.5], [PP.x + 0.4, 9.0, PP.z + 8], { fov: 52 }); const u = lt / 0.93; this.sl.position.set(this.slX(t), 10.5 - 0.8 * Math.sin(u * 3), PP.z + 10); this.sl.rotation.set(0, 0, 0.05); rigRun(this.sl, t);
        this.d.setExpr('joy').apply(E.A.wave(t)); this.c.forEach(h => h.setExpr('joy').apply(E.A.cheer(t, h.ph))); } },

    // ================= ENDING =================
    { at: 'now', name: 'now', snow: 0.12,
      enter(E) { day(E, 0, 8); this.s = sleepers(E, [[-2.6, 13.5, 0.4], [1.9, 12.0, -0.9], [-0.4, 9.0, 1.8], [2.8, 7.0, 2.6], [-3.2, 6.0, -1.3], [0.8, 4.0, 0.2]]); this.b = E.human(BAKER, 3.6, -1.0, 0.25); },
      update(E, lt, t) { E.camMove({ pos: [0.5, 5.6, 22.5], look: [0.2, 1.4, 6.5], fov: 50 }, { pos: [0.4, 5.0, 20.5], look: [0.2, 1.4, 6.5], fov: 50 }, lt / 1.76);
        this.s.forEach(h => zzzAt(h.zz, t, E.headPos(h).add(V(0.5, 0.9, 0)), h.ph)); this.b.setExpr('unimpressed').apply(E.A.facepalm()); } },
    { at: 'except3', name: 'except3', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID, YF.x, YF.z + 1.4, H - 0.15); this.d = doug(E, YF.x + 0.4, YF.z - 1.6, H + 0.2); },
      update(E, lt, t) { E.cam([YF.x + 11.5, 4.0, YF.z], [YF.x, 2.7, YF.z], { fov: 48 }); this.k.setExpr('joy').apply(E.A.idle(t)); this.d.setExpr('determined').apply(E.A.jumpjack(t)); } },
    { at: 'final', name: 'pushups', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID, YF.x - 0.2, YF.z - 2.8, 0); this.d = doug(E, YF.x - 0.2, YF.z + 1.6, 0); },
      update(E, lt, t) { E.cam([YF.x + 13.8, 2.4, YF.z + 0.4], [YF.x - 0.2, 1.7, YF.z + 0.4], { fov: 50 }); this.k.setExpr('determined').apply(E.A.pushup(t)); this.d.setExpr('determined').apply(E.A.pushup(t, 0.5)); } },
    { at: 'huss3', name: 'final-huss', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID, YF.x, YF.z + 1.4, H - 0.15); this.d = doug(E, YF.x + 0.4, YF.z - 1.6, H + 0.2); this.ts = E.hussTimes('huss3').slice(0, 3);
        this.ts.forEach(h => { puff(E, this.k, h, { size: 0.4 }); puff(E, this.d, h + 0.02, { size: 0.25 }); }); },
      update(E, lt, t) { E.cam([YF.x + 11.0, 4.2, YF.z], [YF.x, 2.9, YF.z], { fov: 48 }); const k = hussAt(this.ts, t); punchAt(E, t, this.ts);
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(hussPose(k)); this.d.setExpr(k > 0.05 ? 'huss' : 'joy').apply(hussPose(k)); } },
    { at: 'huss3@3', name: 'finale', snow: 0.12,
      enter(E) { day(E, YF.x, YF.z); this.k = E.human(KID, YF.x, YF.z + 1.4, H - 0.15); this.d = doug(E, YF.x + 0.4, YF.z - 1.6, H + 0.2); this.ts = E.hussTimes('huss3').slice(3); this.rs = rings(E, 3);
        this.ts.forEach(h => { puff(E, this.k, h, { size: 0.4 }); puff(E, this.d, h + 0.02, { size: 0.25 }); }); },
      update(E, lt, t) { E.camMove({ pos: [YF.x + 10.5, 4.6, YF.z], look: [YF.x, 3.4, YF.z], fov: 50 }, { pos: [YF.x + 14.5, 6.2, YF.z], look: [YF.x, 3.0, YF.z], fov: 50 }, lt / 1.5, easeInOut);
        const k = hussAt(this.ts, t), j = Math.abs(Math.sin(lt * 7)); punchAt(E, t, this.ts);
        this.k.root.position.y = j * 1.1; this.d.root.position.y = Math.abs(Math.sin(lt * 7 + 0.6)) * 0.9;
        this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(Object.assign(hussPose(k), { armLx: -160, armRx: -160, armLz: -20, armRz: 20, legLx: -20 * j, legRx: -20 * j }));
        this.d.setExpr(k > 0.05 ? 'huss' : 'joy').apply(E.A.cheer(t)); ringsAt(this.rs, t, W('huss3', 3), V(YF.x, 3.5, YF.z), { every: 0.3, life: 0.9, s0: 2, grow: 12 }); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E, s) => { E.envName = null; clk.mh.rotation.z = -1.2; clk.hh.rotation.z = 0.6; };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2, ss || this); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.05 }, { at: 'hook@3', sfx: 'plops' }, { at: 'hook@8', sfx: 'sparkle' }, { at: 'hook@9', sfx: 'whoosh' }, { at: 'hook@10', sfx: 'punch' }, { at: 'hook@12', sfx: 'punch' },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'snore', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'baker', music: 'party' }, { at: 'baker@3', sfx: 'whoosh' }, { at: 'baker@5', sfx: 'sparkle' }, { at: 'baker@6', sfx: 'plops' }, { at: 'baker@12', sfx: 'plops', offset: 0.05 },
  { at: 'grandma@2', sfx: 'whoosh' }, { at: 'grandma@5', sfx: 'whoosh' }, { at: 'grandma@5', sfx: 'wind', offset: 0.05 }, { at: 'grandma@9', sfx: 'whoosh' }, { at: 'grandma@11', sfx: 'boom_soft' },
  { at: 'mayor@3', sfx: 'sparkle' }, { at: 'mayor@6', sfx: 'sparkle' }, { at: 'mayor@6', sfx: 'bell', offset: 0.05 },
  { at: 'patrick', sfx: 'whoosh', offset: 0.05 }, { at: 'patrick@6', sfx: 'boom' }, { at: 'patrick@6', sfx: 'zap', offset: 0.1 }, { at: 'patrick@10', sfx: 'sparkle' },
  { at: 'mine', music: 'duck' }, { at: 'mine', sfx: 'snore', offset: 0.1 }, { at: 'mine@3', sfx: 'plops' }, { at: 'allday', sfx: 'whoosh' }, { at: 'allday@2', sfx: 'snore' },
  { at: 'bully', music: 'intro' }, { at: 'bully', sfx: 'chatter_s' },
  { at: 'train', music: 'musicbox' }, { at: 'train@9', sfx: 'bell' }, { at: 'train@9', sfx: 'bell', offset: 0.2 }, { at: 'train@11', sfx: 'punch', offset: 0.08 }, { at: 'train@11', sfx: 'punch', offset: 0.27 }, { at: 'train@11', sfx: 'punch', offset: 0.46 },
  { at: 'train@14', sfx: 'whistle' }, { at: 'train@15', sfx: 'snore', offset: 0.3 },
  { at: 'almost', music: 'tension' }, { at: 'almost@0', sfx: 'whoosh' }, { at: 'almost@1', sfx: 'whoosh' }, { at: 'almost@2', sfx: 'whoosh' }, { at: 'almost@2', sfx: 'snore', offset: 0.45 },
  { at: 'eve', music: 'tension' }, { at: 'eve@2', sfx: 'bell' }, { at: 'eve', sfx: 'wind', offset: 0.1 },
  { at: 'asleep@9', sfx: 'plops' }, { at: 'asleep@9', sfx: 'powerdown', offset: 0.1 }, { at: 'asleep@11', music: 'stop' }, { at: 'asleep@11', sfx: 'snore' },
  { at: 'presents', music: 'tension' }, { at: 'presents@4', sfx: 'gasp' }, { at: 'presents@6', sfx: 'jingle' }, { at: 'presents@8', sfx: 'bell' },
  { at: 'mayorq', sfx: 'panic' }, { at: 'mayorq', sfx: 'chatter_s', offset: 0.2 },
  { at: 'looked', music: 'duck' }, { at: 'looked@1', sfx: 'whoosh' }, { at: 'only', music: 'musicbox' }, { at: 'only@1', sfx: 'lowbatt' }, { at: 'only@6', sfx: 'sparkle' },
  { at: 'breath', music: 'riser' }, { at: 'breath@4', sfx: 'inhale', offset: 0.1 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'wind', offset: 0.1 },
  { at: 'woke@2', sfx: 'sparkle' }, { at: 'woke@6', sfx: 'zap' }, { at: 'woke@6', music: 'triumph' },
  { at: 'zoom', sfx: 'whoosh', offset: 0.1 }, { at: 'zoom@3', sfx: 'whoosh' }, { at: 'zoom@5', sfx: 'whoosh' }, { at: 'zoom@2', sfx: 'plops' }, { at: 'zoom@7', sfx: 'bell' }, { at: 'zoom@7', sfx: 'cheer', offset: 0.1 },
  { at: 'turns@7', sfx: 'charge' }, { at: 'turns@10', sfx: 'jingle' }, { at: 'turns@10', sfx: 'whoosh', offset: 0.2 }, { at: 'turns@11', sfx: 'cheer' },
  { at: 'now', music: 'party' }, { at: 'now@5', sfx: 'snore' },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'whoosh', offset: 0.05 }, { at: 'final@1', sfx: 'sparkle' },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@3', sfx: 'whoosh', offset: 0.05 }, { at: 'huss3@5', sfx: 'cheer', offset: 0.3 },
];
