// "In this town, every shadow goes out partying at night. Except mine."  (New Year's Eve, the Shadow Club)
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, labelTex, canvasTex, texMat, clamp, lerp, smooth, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const BULLY = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const MAILMAN = { skin: '#9c6a45', shirt: '#3b5fa8', style: 'plain', pants: '#2c3e66', hat: 'cap', capColor: '#2b4c8c', hair: 'short', hairColor: '#1d1d1d', shoes: '#2b2b2b' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });

const H = Math.PI / 2, YEL = '#ffe14a', GOLD = '#ffc93c', INK = '#0d0c16';
const D2R = Math.PI / 180;

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const hz = E.town.homeZ, PR = E.party.root.position;
  const TR = [-9.5, 61.5];                  // town Christmas tree, in front of the hall (hall at z=75)
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s;
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR[0], 0, TR[1]); E.town.root.add(tree);
  const clubTex = labelTex('SHADOW CLUB', { w: 1024, h: 200, bg: '#0f0b1c', fg: '#f4ecff', font: '900 132px "TikTok Sans", sans-serif', glow: '#a77bff', border: '#a77bff', radius: 30 });
  E.town.partySignMat.map = clubTex; E.town.partySignMat.emissiveMap = clubTex; E.town.partySignMat.needsUpdate = true;
  const nyTex = labelTex('HAPPY NEW YEAR', { w: 1024, h: 170, bg: '#16123a', fg: '#ffd54a', font: '900 116px "TikTok Sans", sans-serif', glow: '#ffb300', border: '#ffd54a', radius: 18 });
  const clock = E.hall.userData.clock;
  const setClock = (h, m) => { clock.minP.rotation.z = -m / 60 * Math.PI * 2; clock.hourP.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };

  // ---------------- lighting ----------------
  const wm = E.town.windowMats, lamps = E.town.lampBulbs;
  const tb = tree.userData.bulbs, tstar = tree.userData.star;
  const town = (E, k = 1, sky = 1) => {
    wm.forEach(m => { m.emissiveIntensity = k; }); lamps.forEach(b => { b.material.emissiveIntensity = 0.05 + 2.45 * k; });
    E.town.xmas.forEach(im => { im.material.emissiveIntensity = 0.08 + 2.12 * k; });
    E.town.partySignMat.emissiveIntensity = 0.03 + 1.57 * k; E.town.partyWinMat.emissiveIntensity = 1.4 * k;
    tb.forEach((b, i) => { b.material.emissiveIntensity = k > 0.5 ? 1.4 : 0; }); tstar.material.emissiveIntensity = k > 0.5 ? 2.1 : 0;
    E.hemi.intensity = lerp(0.4, 0.85, sky); E.sun.intensity = lerp(0.45, 0.95, sky); E.amb.intensity = lerp(0.07, 0.18, sky);
  };
  const night = (E, k = 1, sky = 1) => { E.setEnv('winter-night'); town(E, k, sky); };
  const partyLights = (E, k = 1) => { const c = ['#ff4fa3', '#3fd2ff', '#ffd23f'];
    [[-8, 11, 0], [8, 11, 4], [0, 11, -8]].forEach((p, i) => { E.points[i].position.set(PR.x + p[0], p[1], PR.z + p[2]); E.points[i].color.set(c[i]); E.points[i].intensity = 140 * k; E.points[i].distance = 45; }); };
  const partyEnv = (E, k = 1) => { E.setEnv('party'); E.party.wallLights.forEach(b => b.material.emissiveIntensity = 1.6 * k); E.party.ball.material.emissiveIntensity = 0.35 * k;
    E.hemi.intensity = lerp(0.2, 0.75, k); E.sun.intensity = lerp(0.12, 0.75, k); E.amb.intensity = lerp(0.07, 0.25, k); partyLights(E, k); E.focus(PR.x, 0, PR.z); };
  const warm = (E, i, pos, k = 18, d = 14, c = '#ffcf7a') => { E.points[i].position.copy(pos); E.points[i].color.set(c); E.points[i].intensity = k; E.points[i].distance = d; };
  const square = (E, k = 1) => { night(E, k); warm(E, 0, V(1, 9, 62), 60, 40, '#ffd9a0'); warm(E, 1, V(TR[0] + 2, 6, TR[1] - 4), 30, 18, '#ffcf7a'); E.focus(1, 0, 64); };
  const day = (E) => { E.setEnv('winter-day'); town(E, 0, 1); E.hemi.intensity = 1.35; E.sun.intensity = 2.9; E.amb.intensity = 0.22; };
  const noonSun = (E, x, z) => { E.sunDir = V(0.06, 1, 0.04).normalize(); E.focus(x, 0, z); };
  const SUN0 = new T.Vector3(35, 60, 20).normalize();

  // ---------------- fx helpers ----------------
  const puff = (E, ch, t0, o = {}) => E.breath(t0, E.mouthPos(ch), E.facing(ch).applyAxisAngle(V(0, 1, 0), o.turn || 0).add(V(0, o.up ?? 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, o));
  const sparks = (E, t0, pos, n = 7, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t0; E.breath(t0 + (i % 3) * 0.025, pos, V(Math.cos(a), 0.55 + Math.sin(a * 1.7) * 0.5, Math.sin(a)), Object.assign({ size: 0.15, life: 0.5, spread: 1.5, rise: 0.4, color: YEL, opacity: 0.95, glow: 1.6, n: 1 }, o)); } };
  const glowTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const glow = (E, s = 4, c = '#fff3c0', o = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const sprite = (E, tex, w, h) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); sp.scale.set(w, h, 1); sp.renderOrder = 11; return E.add(sp); };
  // speech bubbles (cached textures; width follows the text)
  const btex = {}, bw = (txt) => Math.max(256, 70 + txt.length * 60);
  const bubTex = (txt, fg = '#16161d') => btex[txt + fg] || (btex[txt + fg] = labelTex(txt, { w: bw(txt), h: 128, bg: '#ffffff', fg, font: '900 84px "TikTok Sans", sans-serif', border: fg, radius: 44 }));
  const bubble = (E, txt, h = 0.6, fg) => { const sp = sprite(E, bubTex(txt, fg), h * bw(txt) / 128, h); sp.userData.h = h; sp.userData.txt = txt; sp.visible = false; return sp; };
  const popBub = (sp, t, t0, pos, t1 = 1e9) => { const k = clamp((t - t0) / 0.16); sp.visible = k > 0 && t < t1; if (!sp.visible) return; const s = 0.4 + 0.6 * backOut(k), h = sp.userData.h;
    sp.scale.set(h * bw(sp.userData.txt) / 128 * s, h * s, 1); if (pos) sp.position.copy(pos); };
  // pines / lamp posts between the camera and the subject (ground plane test)
  function blockers(E, from, to, rp = 4.0, rl = 1.6) {
    const Tn = E.town, out = [], dx = to.x - from.x, dz = to.z - from.z, L2 = dx * dx + dz * dz;
    for (const c of Tn.root.children) {
      if (!c.isGroup) continue;
      const pine = Tn.winterOnly.includes(c), lamp = !pine && Tn.lampBulbs.some(b => b.parent === c);
      if (!pine && !lamp) continue;
      const u = L2 ? clamp(((c.position.x - from.x) * dx + (c.position.z - from.z) * dz) / L2) : 0;
      if (u > 0.92) continue;
      if (Math.hypot(from.x + u * dx - c.position.x, from.z + u * dz - c.position.z) < (pine ? rp * c.scale.x : rl)) out.push(c);
    }
    return out;
  }
  function clearView(E, self, to) { if (!self.hb) self.hb = blockers(E, E.camera.position, to); self.hb.forEach(c => { c.visible = false; }); }
  const unclear = (self) => { if (self.hb) self.hb.forEach(c => { c.visible = true; }); self.hb = null; };
  const whiteM = mat('#ffffff');
  const noCast = (h) => { (h.root || h).traverse(c => { if (c.isMesh) c.castShadow = false; }); return h; };

  // ---------------- shadow people ----------------
  // every mesh of a rig turns to ink; the face is hidden and two white eyes go on (front, or both sides for profiles)
  const inkM = new T.MeshBasicMaterial({ color: INK });
  const eyeM = new T.MeshBasicMaterial({ color: '#ffffff' });
  const bright = {};  const brightM = (c) => bright[c] || (bright[c] = new T.MeshBasicMaterial({ color: c }));
  const inkify = (obj, m = inkM, keep = []) => { obj.traverse(c => { if (!c.isMesh) return; const km = keep.find(k => c.material === k[0]); c.material = km ? km[1] : m; c.castShadow = false; c.receiveShadow = false; }); return obj; };
  const shadowify = (h, o = {}) => {
    const keep = []; if (h.o.scarf && o.keepScarf) keep.push([mat(h.o.scarf), brightM(h.o.scarf)]);
    h.facePlane.visible = false; inkify(h.root, o.mat || inkM, keep);
    const em = o.eyeMat || eyeM; h.eyes = [];
    const add = (x, y, z, sx, sy, sz) => { const e = mesh(sphere(0.15, 14, 10), em, { cast: false }); e.scale.set(sx, sy, sz); e.position.set(x, y, z); h.head.add(e); e.userData.sy = sy; e.userData.y = y; h.eyes.push(e); };
    if (o.side) { for (const s of [-1, 1]) add(s * 0.64, 0.74, 0.3, 0.35, 1.15, 0.8); }
    else for (const s of [-1, 1]) add(s * 0.27, 0.72, 0.6, 0.85, 1.2, 0.4);
    h.isShadow = true; return h;
  };
  // eye moods: open, bored (half lid), wide, happy (squint), closed; plus blinking
  const eyes = (h, mood = 'open', t = 0, blink = true) => { const b = blink && ((t + (h.ph || 0)) % 3.3) < 0.11 ? 0.12 : 1;
    const k = mood === 'bored' ? 0.5 : mood === 'wide' ? 1.45 : mood === 'happy' ? 0.3 : mood === 'closed' ? 0.08 : mood === 'angry' ? 0.7 : 1;
    h.eyes.forEach((e, i) => { e.scale.y = e.userData.sy * k * b; e.position.y = e.userData.y - (mood === 'bored' ? 0.06 : 0) + (mood === 'happy' ? 0.05 : 0); e.rotation.z = mood === 'angry' ? (i ? -0.5 : 0.5) * (e.position.x > 0 ? 1 : -1) : 0; }); return h; };
  // a 3D shadow person
  const shade = (E, o, x, z, rot = 0, so = {}) => { const h = E.human(Object.assign({}, o, so.opts || {}), x, z, rot); shadowify(h, so); h.ph = so.ph || 0; return h; };
  // a flat shadow: the rig stands inside a group squashed along the surface normal ('x' wall, 'z' wall, or 'y' ground)
  const FLAT = 0.03;
  const projector = (E, pos, axis, k = 1) => { const g = new T.Group(); g.position.copy(pos); g.scale.set(axis === 'x' ? FLAT : k, axis === 'y' ? FLAT : k, axis === 'z' ? FLAT : k); E.add(g); return g; };
  const flat = (E, o, pos, axis, rot, k = 1.3, so = {}) => { const g = projector(E, pos, axis, k); const h = E.human(Object.assign({}, o, so.opts || {}), 0, 0, rot); g.add(h.root); shadowify(h, so); h.proj = g; h.ph = so.ph || 0; return h; };
  // a shadow lying on the ground: feet at (x, z), head pointing along angle a (0 = +z); len stretches it
  const lying = (E, o, x, z, a, k = 1, len = 1, so = {}) => { const g = new T.Group(); g.position.set(x, 0.035, z); g.rotation.y = a + Math.PI; E.add(g);
    const f = new T.Group(); f.scale.set(k, FLAT, k * len); g.add(f); const lay = new T.Group(); lay.rotation.x = -H; f.add(lay);
    const h = E.human(Object.assign({}, o, so.opts || {}), 0, 0, 0); lay.add(h.root); shadowify(h, so); h.proj = g; h.f = f; h.lay = lay; h.k = k; h.len = len; h.ph = so.ph || 0; return h; };
  // a lying shadow stands up off the ground (k 0 → 1)
  const peelUp = (h, k) => { const e = easeInOut(clamp(k)); h.lay.rotation.x = lerp(-H, 0, e); h.f.scale.set(h.k, lerp(FLAT, h.k, clamp(e * 1.4)), h.k * lerp(h.len, 1, e)); };
  // knitting needles + a growing scarf on a (shadow) rig
  const needles = (h) => [h.armL, h.armR].map((a, i) => { const n = mesh(cyl(0.05, 0.05, 1.5, 6), inkM, { cast: false }); n.position.set(0, -1.75, 0.35); n.rotation.x = 0.9; n.rotation.z = i ? 0.5 : -0.5; a.add(n); return n; });
  const sneak = (t, ph = 0) => { const s = Math.sin((t + ph) * 6); return { lean: 16, armLx: -95 + s * 8, armRx: -95 - s * 8, armLz: -28, armRz: 28, legLx: -Math.max(0, s) * 55, legRx: -Math.max(0, -s) * 55, bob: Math.abs(s) * 0.22 - 0.1, headX: -6 }; };
  const flex = (t, ph = 0) => { const s = Math.sin((t + ph) * 5) * 4; return { armLz: -95 + s, armRz: 95 - s, armLx: 0, armRx: 0, armLy: 0, armRy: 0, bob: 0.0, headZ: s * 0.5 }; };
  const tiptoe = (t, ph = 0) => Object.assign(E.A.walk(t, ph, 1.6), { lean: 8 });
  const bigArms = (h, k) => { [h.armL, h.armR].forEach(a => a.scale.set(1 + 0.45 * k, 1, 1 + 0.45 * k)); h.torso.scale.set(1 + 0.18 * k, 1, 1 + 0.12 * k); };
  const inflate = (h, k) => h.body.scale.set(1 + 0.55 * k, 1 + 0.25 * k, 1 + 0.55 * k);

  // ---------------- confetti / fireworks ----------------
  const CONF = ['#ff4fa3', '#3fd2ff', '#ffd23f', '#7a5cff', '#4cff8a', '#ff7a3f', '#ffffff'];
  const confM = CONF.map(c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
  const confetti = (E, c, n = 60, spread = 10, top = 12, seed = 3) => { const R = rng(seed), g = new T.Group(); E.add(g);
    const list = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.22, 0.32), confM[i % confM.length]); g.add(m);
      list.push({ m, x: c.x + (R() - 0.5) * spread, z: c.z + (R() - 0.5) * spread, y0: top + R() * 6, v: 1.6 + R() * 1.4, w: R() * 6, ph: R() * 6 }); }
    return { g, list, update(t) { for (const p of list) { const y = p.y0 - ((t * p.v + p.ph) % (p.y0 + 1)); p.m.position.set(p.x + Math.sin(t * 2 + p.ph) * 0.4, y, p.z + Math.cos(t * 1.7 + p.ph) * 0.4); p.m.rotation.set(t * p.w, t * p.w * 0.7, p.ph); } } }; };
  const spark = (E, c, s = 0.7) => { const sp = glow(E, s, c, 1); return sp; };
  // one rocket: launch at t0 from p0 to p1 over dur, burst of n sparks of colour c, radius r
  const rocket = (E, t0, p0, p1, c, o = {}) => { const dur = o.dur ?? 0.9, n = o.n ?? 26, r = o.r ?? 7, head = spark(E, '#fff2c8', 0.9), trail = [0, 1, 2, 3].map(() => spark(E, '#ffd27a', 0.55));
    const parts = []; const R = rng(o.seed ?? Math.floor(t0 * 100));
    for (let i = 0; i < n; i++) { const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u); parts.push({ sp: spark(E, i % 3 === 0 ? '#ffffff' : c, o.size ?? 1.1), d: V(s * Math.cos(th), u, s * Math.sin(th)), k: 0.75 + R() * 0.25 }); }
    const flash = glow(E, r * 2.6, c, 0.9);
    return { t0, update(t) { const a = (t - t0) / dur; const up = a >= 0 && a < 1; head.visible = up; trail.forEach((tr, i) => { const b = a - (i + 1) * 0.06; tr.visible = up && b > 0; if (tr.visible) tr.position.lerpVectors(p0, p1, easeOut(b)); tr.material.opacity = 0.7 - i * 0.15; });
      if (up) head.position.lerpVectors(p0, p1, easeOut(a));
      const b = (t - t0 - dur) / (o.life ?? 1.5); const on = b >= 0 && b < 1;
      flash.visible = on && b < 0.25; flash.position.copy(p1); flash.material.opacity = 0.9 * (1 - b / 0.25);
      parts.forEach(p => { p.sp.visible = on; if (!on) return; const e = easeOut(Math.min(1, b * 1.6)); p.sp.position.copy(p1).addScaledVector(p.d, r * p.k * e); p.sp.position.y -= b * b * 3.0; p.sp.material.opacity = (1 - b) * (0.6 + 0.4 * Math.sin(t * 40 + p.k * 20)); }); } }; };

  // ---------------- the wall (side of the kid's house) ----------------
  const WX = -60, WZ = 30;                       // wall face at x = WX, facing +x
  const KP = V(WX + 3.0, 0, WZ + 2.3);           // where the kid stands
  const SP = V(WX + 0.09, 0, WZ - 1.15);         // where his shadow sits on the wall
  const SK = 1.3;                                // the shadow is a bit bigger than him
  const brickTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#8ec5ec'; ctx.fillRect(0, 0, 256, 256); ctx.strokeStyle = 'rgba(30,60,90,0.22)'; ctx.lineWidth = 4;
    for (let r = 0; r < 8; r++) { const y = r * 32; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); for (let x = (r % 2) * 32; x < 256; x += 64) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke(); } } }, { repeat: [6, 3] });
  const clockTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = '#2b2b33'; ctx.stroke();
    ctx.fillStyle = '#2b2b33'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.save(); ctx.translate(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); ctx.rotate(a); ctx.fillRect(-5, -12, 10, i % 3 ? 16 : 26); ctx.restore(); } });
  const wallSet = (E, o = {}) => { const g = new T.Group(); g.position.set(WX, 0, WZ); const nc = { cast: false };
    const w = mesh(box(0.6, 12, 26), texMat(brickTex), nc); w.position.set(-0.3, 6, 0); g.add(w);
    const top = mesh(box(1.4, 0.5, 26.4), mat('#4a5d7a'), nc); top.position.set(-0.2, 12.2, 0); g.add(top);
    const winM = new T.MeshStandardMaterial({ color: '#3a2a10', emissive: '#ffcf6a', emissiveIntensity: o.win ?? 1.2 });
    const win = mesh(box(0.1, 2.2, 2.6), winM, nc); win.position.set(0.02, 7.6, 6.2); g.add(win);
    for (const [y, z, hh, ww] of [[7.6, 6.2, 0.16, 2.9], [6.45, 6.2, 0.2, 3.1], [8.75, 6.2, 0.16, 2.9]]) { const f = mesh(box(0.16, hh, ww), whiteM, nc); f.position.set(0.06, y, z); g.add(f); }
    const fv = mesh(box(0.16, 2.3, 0.14), whiteM, nc); fv.position.set(0.06, 7.6, 6.2); g.add(fv);
    const pipe = mesh(cyl(0.16, 0.16, 12, 10), mat('#9aa3ad'), nc); pipe.position.set(0.25, 6, -6.8); g.add(pipe);
    const snow = mesh(rbox(1.6, 0.5, 26, 0.2), mat('#ffffff'), nc); snow.position.set(0.5, 0.05, 0); g.add(snow);
    const cf = new T.Mesh(new T.CircleGeometry(0.85, 32), texMat(clockTex)); cf.rotation.y = H; cf.position.set(0.04, 9.6, -3.6); g.add(cf);
    const hr = new T.Group(), mn = new T.Group(); hr.position.set(0.08, 9.6, -3.6); mn.position.set(0.1, 9.6, -3.6); hr.rotation.y = H; mn.rotation.y = H;
    const hh2 = mesh(box(0.1, 0.5, 0.04), mat('#2b2b33'), nc); hh2.position.y = 0.22; hr.add(hh2); const mh = mesh(box(0.07, 0.72, 0.04), mat('#2b2b33'), nc); mh.position.y = 0.33; mn.add(mh); g.add(hr); g.add(mn);
    g.userData.clock = (h, m) => { mn.rotation.z = -m / 60 * Math.PI * 2; hr.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }; g.userData.clock(3, 0);
    E.add(g); return g; };
  const wallLight = (E, k = 1) => { night(E, 0.7, 0.55); warm(E, 0, V(WX + 11, 2.2, WZ + 8.5), 170 * k, 45, '#ffe2b0'); warm(E, 1, V(WX + 6, 10, WZ - 4), 10 * k, 20, '#9fb6ff'); E.focus(WX + 3, 0, WZ); };
  // kid + his wall shadow, same pose
  const kidWall = (E, o = {}) => { wallLight(E, o.light ?? 1); const wall = wallSet(E); const rot = o.rot ?? H, kp = o.kp || KP;
    const k = noCast(E.human(o.kid || KID, kp.x, kp.z, rot)); const sp = o.sp || SP;
    const s = flat(E, o.kid || KID, V(sp.x, 0, sp.z), 'x', rot, o.k ?? SK, { side: !!o.side }); return { k, s, wall }; };
  const both = (a, b, p) => { a.apply(p); b.apply(p); };
  const wallCam = (E, lt, d0 = 15.5, d1 = 14.5, dur = 1, y = 3.6, zc = WZ + 0.6, fov = 46) => { const d = lerp(d0, d1, clamp(lt / dur)); E.cam([WX + d, y, zc + 0.4], [WX + 1, y + 0.2, zc], { fov }); };

  // ---------------- street: mailboxes + letters ----------------
  const MBX = -9.75, MBZ = [33, 18, 3, -12, -27, -42];
  const mailbox = (E, x, z) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = H;
    const post = mesh(box(0.18, 1.7, 0.18), mat('#5d4037')); post.position.y = 0.85; g.add(post);
    const bx = mesh(rbox(0.75, 0.62, 1.2, 0.18), mat('#2f6fd6')); bx.position.y = 1.95; g.add(bx);
    const flag = new T.Group(); flag.position.set(0.4, 1.8, -0.2); g.add(flag); const fl = mesh(box(0.05, 0.75, 0.12), mat('#e23b3b')); fl.position.y = 0.37; flag.add(fl); const fh = mesh(box(0.05, 0.22, 0.34), mat('#e23b3b')); fh.position.set(0, 0.64, 0.16); flag.add(fh);
    g.userData.flag = flag; E.add(g); return g; };
  const flagUp = (mb, k) => { mb.userData.flag.rotation.x = lerp(H, 0, backOut(clamp(k))); };
  const letterM = new T.MeshBasicMaterial({ color: '#fffaf0' });
  const letter = (E) => { const l = mesh(box(0.55, 0.06, 0.38), letterM, { cast: false }); E.add(l); return l; };
  const stack = (h) => { const s = mesh(box(0.8, 0.5, 0.6), letterM, { cast: false }); s.position.set(0, -1.9, 0.5); h.armR.add(s); return s; };
  const bag = (h, c = '#8a5a2b') => { const b = mesh(rbox(0.5, 1.2, 1.3, 0.12), mat(c)); b.position.set(1.3, 0.9, 0.1); h.body.add(b); const st = mesh(box(0.12, 2.6, 0.12), mat(c)); st.position.set(0.2, 1.9, 0.55); st.rotation.z = 0.6; h.body.add(st); return b; };
  const lampGlow = (E, x, z, s = 3.4) => { const g = glow(E, s, '#ffd9a0', 0.75); g.position.set(x, 6.3, z); return g; };

  // ---------------- grandma's living room (her shadow knits on the wall) ----------------
  const GR = V(60, 0, 150);
  const paperTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#f7e3c8'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#efcfa8'; for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 26, 256);
    ctx.fillStyle = '#e9a8b8'; for (let y = 16; y < 256; y += 64) for (let x = 45; x < 256; x += 64) { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); } }, { repeat: [5, 3] });
  const woodTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#a0683a'; ctx.fillRect(0, 0, 256, 256); ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 3; for (let y = 0; y < 256; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); } }, { repeat: [4, 4] });
  const room = (E, c, o = {}) => { const g = new T.Group(); g.position.copy(c); const nc = { cast: false };
    const fl = mesh(box(24, 0.2, 18), texMat(woodTex), nc); fl.position.set(0, -0.08, 3); g.add(fl);
    const bk = mesh(box(24, 12, 0.4), texMat(o.paper || paperTex), nc); bk.position.set(0, 6, -4.2); g.add(bk);
    for (const sx of [-1, 1]) { const sw = mesh(box(0.4, 12, 18), texMat(o.paper || paperTex), nc); sw.position.set(sx * 12, 6, 3); g.add(sw); }
    const base = mesh(box(24, 0.5, 0.2), mat('#7a4a2b'), nc); base.position.set(0, 0.25, -3.95); g.add(base);
    const rug = mesh(cyl(3.2, 3.2, 0.06, 32), mat(o.rug || '#c0392b'), nc); rug.scale.z = 0.6; rug.position.set(-1.5, 0.05, 0.8); g.add(rug);
    E.add(g); return g; };
  const floorLamp = (E, x, z) => { const g = new T.Group(); g.position.set(x, 0, z); const p = mesh(cyl(0.08, 0.08, 4.8, 8), mat('#3a2a1a')); p.position.y = 2.4; g.add(p);
    const b = mesh(cyl(0.6, 0.6, 0.1, 16), mat('#3a2a1a')); b.position.y = 0.05; g.add(b);
    const sh = mesh(cyl(0.55, 0.95, 1.0, 20, 1, true), new T.MeshStandardMaterial({ color: '#ffe9b8', emissive: '#ffcf7a', emissiveIntensity: 1.2, side: T.DoubleSide })); sh.position.y = 5.0; g.add(sh);
    E.add(g); return g; };
  // rocking chair (seat top at y 1.35); faces +z in its own frame
  const rocker = (E, parent, x, z, rot, m) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; const M = m || mat('#7a4a2b');
    const seat = mesh(rbox(1.9, 0.22, 1.8, 0.06), M); seat.position.y = 1.25; g.add(seat);
    const back = mesh(rbox(1.9, 2.8, 0.2, 0.06), M); back.position.set(0, 2.7, -0.85); back.rotation.x = -0.18; g.add(back);
    for (const sx of [-1, 1]) { for (const sz of [-0.7, 0.7]) { const l = mesh(box(0.16, 1.1, 0.16), M); l.position.set(sx * 0.85, 0.68, sz); g.add(l); }
      const r = mesh(new T.TorusGeometry(2.4, 0.09, 6, 24, 1.0), M); r.rotation.y = H; r.rotation.z = 0; r.position.set(sx * 0.85, 2.48, 0); r.rotation.x = Math.PI / 2 - 0.5 + Math.PI; g.add(r);
      const arm = mesh(box(0.16, 0.12, 1.6), M); arm.position.set(sx * 0.95, 2.05, 0.05); g.add(arm); }
    (parent || E.dynamic).add(g); return g; };
  const scarfTex = canvasTex(64, 256, (ctx) => { for (let y = 0; y < 256; y += 32) { ctx.fillStyle = (y / 32) % 2 ? '#ffffff' : '#e23b3b'; ctx.fillRect(0, y, 64, 32); } });
  const scarfM = new T.MeshBasicMaterial({ map: scarfTex });

  // ---------------- the mayor's armchair + newspaper ----------------
  const MH = V(-60, 0, 150);
  const paperNews = canvasTex(512, 640, (ctx) => { ctx.fillStyle = '#f4f1e8'; ctx.fillRect(0, 0, 512, 640); ctx.fillStyle = '#1d1d1d'; ctx.textAlign = 'center';
    ctx.font = '900 54px "TikTok Sans", sans-serif'; ctx.fillText('TOWN NEWS', 256, 70); ctx.fillRect(30, 92, 452, 6);
    ctx.font = '900 92px "TikTok Sans", sans-serif'; ctx.fillText('NEW', 256, 190); ctx.fillText('MAYOR!', 256, 285);
    ctx.fillStyle = '#d9d4c6'; ctx.fillRect(116, 320, 280, 260); ctx.fillStyle = '#0d0c16';
    ctx.fillRect(206, 470, 100, 110); ctx.beginPath(); ctx.arc(256, 430, 48, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(220, 340, 72, 58); ctx.fillRect(196, 392, 120, 10);
    ctx.fillStyle = '#ffffff'; for (const x of [238, 274]) { ctx.beginPath(); ctx.ellipse(x, 426, 8, 12, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c0392b'; ctx.save(); ctx.translate(256, 520); ctx.rotate(-0.7); ctx.fillRect(-70, -10, 140, 20); ctx.restore(); });
  const armchair = (E, x, z) => { const g = P.couch('#7a2e3a'); g.scale.set(0.62, 1, 1); g.position.set(x, 0, z); E.add(g); return g; };

  // ---------------- town square bits ----------------
  const HALLZ = 75, PODZ = 72.4;                         // the mayor stands on the steps (y 0.8) behind the podium
  const hallBanner = (E, tex, w = 9.5) => { const b = new T.Mesh(new T.PlaneGeometry(w, w * 0.17), texMat(tex, { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.6 })); b.rotation.y = Math.PI; b.position.set(0, 8.4, 73.6); E.add(b); return b; };
  const mayorTex = labelTex('NEW MAYOR!', { w: 1024, h: 174, bg: '#c0392b', fg: '#ffe14a', font: '900 120px "TikTok Sans", sans-serif', border: '#ffe14a', radius: 18 });
  const sash = (h) => { const s = mesh(box(0.5, 2.9, 0.06), brightM('#d62828'), { cast: false }); s.position.set(0, 1.05, 0.56); s.rotation.z = 0.72; h.body.add(s);
    const md = mesh(cyl(0.22, 0.22, 0.06, 16), brightM(GOLD), { cast: false }); md.rotation.x = H; md.position.set(-0.35, 0.55, 0.62); h.body.add(md); return s; };
  const partyHat = (h, c) => { const ht = mesh(cone(0.42, 1.1, 14), mat(c)); ht.position.set(0.15, 1.75, 0); ht.rotation.z = -0.18; h.head.add(ht); return ht; };
  const bench = (E, x, z, rot = 0) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; const s = mesh(rbox(3.2, 0.2, 1.0, 0.05), mat('#8a5a2b')); s.position.y = 1.0; g.add(s);
    const bk = mesh(rbox(3.2, 0.8, 0.14, 0.05), mat('#8a5a2b')); bk.position.set(0, 1.55, -0.45); g.add(bk); for (const sx of [-1.3, 1.3]) { const l = mesh(box(0.14, 1.0, 0.9), mat('#2b2b33')); l.position.set(sx, 0.5, 0); g.add(l); } E.add(g); return g; };
  const GL = V(1.5, 17, 66);                             // the stuck firework glare over the square
  const glare = (E, s = 22) => { const g = new T.Group(); g.position.copy(GL); E.add(g); const a = glow(E, s, '#ffffff', 1); g.add(a); const b = glow(E, s * 0.45, '#fff8e0', 1); g.add(b);
    const rays = []; for (let i = 0; i < 10; i++) { const r = new T.Mesh(new T.PlaneGeometry(0.5, s * 0.9), new T.MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, fog: false })); r.rotation.z = i / 10 * Math.PI; g.add(r); rays.push(r); }
    g.userData = { a, b, rays }; return g; };
  const glareFace = (g, cam, t, k = 1) => { g.quaternion.copy(cam.quaternion); g.userData.rays.forEach((r, i) => { r.rotation.z = i / 10 * Math.PI + t * 0.3; r.scale.y = k * (0.8 + 0.25 * Math.sin(t * 9 + i)); r.material.opacity = 0.55 * k; });
    g.userData.a.material.opacity = k; g.userData.b.material.opacity = k; g.scale.setScalar(0.25 + 0.75 * k); g.visible = k > 0.01; };
  // white-out lighting for the stuck fireworks
  const blinding = (E, k = 1) => { night(E, 1); E.hemi.intensity = lerp(0.85, 2.6, k); E.amb.intensity = lerp(0.18, 0.9, k); E.sun.intensity = lerp(0.95, 3.6, k); E.sun.color.set('#fff6e8');
    E.sunDir = V(0.05, 1, -0.55).normalize(); E.focus(1, 0, 62); warm(E, 0, V(GL.x, GL.y - 4, GL.z), 400 * k, 80, '#ffffff'); };
  const crowdSpots = [[-5.2, 58.5], [-3.0, 56.6], [6.6, 58.0], [8.6, 56.2], [-7.6, 55.4], [4.4, 55.0], [10.4, 59.6], [-9.6, 58.8]];
  const townCrowd = (E, n = 8, o = {}) => crowdSpots.slice(0, n).map(([x, z], i) => { const h = E.human(TOWNFOLK(i + (o.off || 0)), x, z, 0); h.root.lookAt(o.look ? o.look.x : 1.5, 0, o.look ? o.look.z : 66); h.ph = i * 0.37; if (o.noCast) noCast(h); return h; });

  // ---------------- the Shadow Club (inside) ----------------
  const clubSign = (E, tex = clubTex, y = 8.6, w = 12) => { const b = new T.Mesh(new T.PlaneGeometry(w, w * 0.195), texMat(tex, { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 1.1 })); b.position.set(PR.x, y, PR.z - 15.7); E.add(b); return b; };
  const DANCE = (() => { const R = rng(77), out = []; for (let i = 0; i < 34; i++) out.push([-11 + R() * 22, -9 + R() * 18, Math.floor(R() * 4), R() * 3, R() * Math.PI * 2]); return out; })();
  const dancers = (E, n = 16, o = {}) => DANCE.slice(0, n).map(([x, z, st, ph, rot], i) => { const h = shade(E, TOWNFOLK(i), PR.x + x, PR.z + z, (o.face ?? 0) + Math.sin(rot) * 0.6, { ph, keepScarf: false, mat: o.mat }); h.st = st; return h; });
  const djShadow = (E) => { const h = shade(E, Object.assign({}, TOWNFOLK(3), { headphones: '#0d0c16' }), PR.x, PR.z - 13.9, 0, {}); return h; };
  const fadeM = (op = 1) => new T.MeshBasicMaterial({ color: INK, transparent: true, opacity: op, depthWrite: true });

  // ---------------- noon ----------------
  const blobM = new T.MeshBasicMaterial({ color: '#1b2233', transparent: true, opacity: 0.45, depthWrite: false });
  const blob = (E, x, z, r = 0.75, y = 0.05) => { const b = new T.Mesh(new T.CircleGeometry(r, 24), blobM); b.rotation.x = -H; b.position.set(x, y, z); E.add(b); return b; };
  const NZ = hz + 2;                                  // the road in front of the kid's house

  // ---------------- part C helpers ----------------
  const reTex = labelTex('RE-ELECTED!', { w: 1024, h: 174, bg: '#c0392b', fg: '#ffe14a', font: '900 112px "TikTok Sans", sans-serif', border: '#ffe14a', radius: 18 });
  const patTex = labelTex('PATRICK', { w: 640, h: 170, bg: '#7d3cff', fg: '#ffffff', font: '900 120px "TikTok Sans", sans-serif', border: '#ffffff', radius: 40 });
  const dayT = {}, dayTex = (n) => dayT[n] || (dayT[n] = labelTex('DAY ' + n, { w: 640, h: 170, bg: YEL, fg: '#16161d', font: '900 120px "TikTok Sans", sans-serif', border: '#16161d', radius: 36 }));
  const DAYS = [1, 2, 3, 5, 9, 14, 30, 60, 100, 150, 200, 250, 300, 365];
  const greenPaper = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#2f5d50'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#3c7263'; for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 30, 256);
    ctx.fillStyle = '#d9b24a'; for (let y = 24; y < 256; y += 64) for (let x = 47; x < 256; x += 64) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); } }, { repeat: [5, 3] });
  const crossed = { armLx: -80, armRx: -80, armLz: 32, armRz: -32 };
  const needleM = mat('#efe6d2');
  const knitNeedles = (h) => [-1, 1].map(sd => { const g = new T.Group(); g.position.set(0, 1.05, 2.7); h.body.add(g);
    const n = mesh(cyl(0.075, 0.075, 2.5, 8), needleM, { cast: false }); g.add(n); const kb = mesh(sphere(0.14, 10, 8), needleM, { cast: false }); kb.position.y = 1.25; g.add(kb); g.rotation.z = sd * 0.55; return g; });
  const knitPose = (t, sp) => { const kn = Math.sin(t * sp); return { lean: -4, armLx: -48 + kn * 6, armRx: -48 - kn * 6, armLz: 24, armRz: -24, headX: 10 }; };
  const knitMove = (nd, t, sp) => { const kn = Math.sin(t * sp); nd[0].rotation.z = -0.55 + kn * 0.12; nd[1].rotation.z = 0.55 + kn * 0.12; nd[0].position.y = nd[1].position.y = 1.05 + Math.abs(kn) * 0.07; };
  const PUK = V(WX + 6.2, 0, WZ + 0.2);             // push-ups: kid further out so a high camera sees him under his wall shadow
  const clockAt = (wall, y, z) => wall.children.forEach(c => { if (Math.abs(c.position.y - 9.6) < 0.01 && Math.abs(c.position.z + 3.6) < 0.01) { c.position.y = y; c.position.z = z; } });
  const flipPose = (k) => { const s = Math.sin(k * Math.PI); return { lean: -360 * k, legLx: -80 * s, legRx: -80 * s, armLx: -150 * s, armRx: -150 * s, bob: -0.3 * s }; };
  const shieldEyes = (t, ph = 0) => ({ armRx: -150, armRz: -38, armLz: -6, headX: -6 + Math.sin((t + ph) * 3) * 2, bob: Math.sin((t + ph) * 2) * 0.02 });
  const bow = (t, ph = 0) => ({ lean: 42 + Math.sin((t + ph) * 3) * 4, armLx: -25, armRx: -25, armLz: -6, armRz: 6, headX: 10 });
  const blowPose = { headX: -28, armLx: 22, armRx: 22, armLz: -14, armRz: 14, lean: -6 };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const popSp = (sp, t, t0, w, h, t1 = 1e9) => { const k = clamp((t - t0) / 0.18); sp.visible = k > 0 && t < t1; const s = 0.3 + 0.7 * backOut(k); sp.scale.set(w * s, h * s, 1); return k; };
  const hussPuffs = (E, ch, id, o = {}, a = 0, b = 99) => E.hussTimes(id).slice(a, b).forEach((t0, i) => puff(E, ch, t0, Object.assign({ turn: (i % 3 - 1) * 0.45 }, o)));
  const INKP = { color: '#1a1726', opacity: 0.8, glow: 0 };
  const myShadow = (E, x, z, rot, s = SK) => { const h = shade(E, KID, x, z, rot, {}); h.root.scale.setScalar(s); return h; };
  const fallIn = (h, x, z, rot, t, t0, y0 = 14) => { const k = clamp((t - t0) / 0.45); h.place(x, k < 1 ? y0 * (1 - easeIn(k)) : 0, z, rot); h.root.visible = t >= t0; return clamp((t - t0 - 0.45) / 0.25); };
  const SPOT = V(1.5, 0, 56.5);                      // where the kid's shadow stands to blow out the firework
  const crowdTo = (E, n, look, o = {}) => crowdSpots.slice(0, n).map(([x, z], i) => { const h = E.human(TOWNFOLK(i + (o.off || 0)), x, z, faceTo(x, z, look.x, look.z)); h.ph = i * 0.37; if (o.noCast) noCast(h); if (o.hats) partyHat(h, CONF[i % 6]); return h; });
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E) => { E.envName = null; E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; E.town.partyWinMat.emissive.set('#a77bff'); E.town.doorGlow.material.color.set('#c9a2ff'); setClock(9, 5); tree.visible = true; };

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook-peel', snow: 0.35,
      enter(E) { night(E, 0.8); warm(E, 0, V(-5.4, 6.3, -6), 70, 24, '#ffd9a0'); lampGlow(E, -5.4, -6, 3.0);
        this.p = noCast(E.human(TOWNFOLK(1), -3.4, -6.6, 0.35)); this.s = lying(E, TOWNFOLK(1), -3.4, -6.6, 1.75, 1.15, 1.9, { ph: 0.3 }); E.focus(-3, 0, -5); },
      update(E, lt, t) { const k = clamp((lt - 0.1) / 0.5), e = easeInOut(k), k2 = clamp((k - 0.45) / 0.55);
        peelUp(this.s, k); this.s.proj.position.x = lerp(-3.4, -1.5, e); this.s.proj.rotation.y = lerp(1.75 + Math.PI, 2 * Math.PI + 0.1, easeInOut(k2));
        this.s.apply(k < 1 ? E.A.idle(t) : E.A.dance(t, 0.2, 1)); eyes(this.s, k < 1 ? 'wide' : 'happy', t, false);
        this.p.place(-3.4, 0, -6.6, lerp(0.35, 1.1, e)).setExpr(k > 0.4 ? 'shocked' : 'neutral').apply(E.A.idle(t));
        E.camMove({ pos: [-0.9, 3.9, 9.8], look: [-2.4, 2.7, -6.6], fov: 44 }, { pos: [-1.3, 3.5, 8.2], look: [-2.4, 2.8, -6.6], fov: 44 }, lt / 1.12); clearView(E, this, V(-2.5, 0, -6.4)); },
      leave() { unclear(this); } },
    { at: 'hook@5', name: 'hook-street', snow: 0.35,
      enter(E) { night(E); E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25; warm(E, 0, V(12.6, 3.2, -25), 80, 20, '#b07bff');
        const sp = [[-1.6, -2.5], [1.0, -5.2], [3.4, -8.6], [-0.4, -10.2], [5.8, -13.6], [8.6, -17.6], [10.8, -21.2]];
        this.s = sp.map(([x, z], i) => { const h = shade(E, TOWNFOLK(i + 2), x, z, faceTo(x, z, 13.8, -25), { ph: i * 0.41 }); h.x0 = x; h.z0 = z; return h; });
        this.o = noCast(E.human(TOWNFOLK(3), -7.6, -0.8, 2.3)); this.o.root.position.y = 0.245; E.focus(4, 0, -12); },
      update(E, lt, t) { this.s.forEach((h, i) => { const r = faceTo(h.x0, h.z0, 13.8, -25), d = lt * 2.2, x = h.x0 + Math.sin(r) * d, z = h.z0 + Math.cos(r) * d, w = Math.sin((t + h.ph) * 9);
          h.place(x, 0, z, r).apply(Object.assign(E.A.walk(t, h.ph, 1.2), i % 2 ? { armLx: -160 + w * 20, armRx: -160 - w * 20, armLz: -15, armRz: 15 } : { armRz: 140 + w * 20 })); h.root.visible = x < 13.6; eyes(h, 'happy', t); });
        this.o.setExpr('shocked').apply(E.A.idle(t));
        E.camMove({ pos: [-5.4, 4.0, 10.5], look: [8.0, 3.8, -20], fov: 44 }, { pos: [-5.0, 3.9, 9.0], look: [8.0, 3.9, -20], fov: 44 }, lt / 1.31); clearView(E, this, V(6, 0, -15)); },
      leave() { unclear(this); } },
    // ================= THE WALL =================
    { at: 'except1', name: 'except', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); },
      update(E, lt, t) { this.k.setExpr('unimpressed'); both(this.k, this.s, E.A.idle(t)); eyes(this.s, 'bored', t); wallCam(E, lt, 16.5, 15.6, 0.87, 3.7, WZ + 0.7, 46); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); hussPuffs(E, this.k, 'huss1'); },
      update(E, lt, t) { this.k.setExpr('huss'); both(this.k, this.s, Object.assign(E.A.idle(t), { armLz: -32, armRz: 32, armLx: 10, armRx: 10 })); eyes(this.s, 'angry', t, false); wallCam(E, lt, 12.2, 10.8, 1.15, 3.6, WZ + 0.9, 46); } },
    // ================= EVERYONE ELSE'S SHADOW =================
    { at: 'mail', name: 'mailman', snow: 0.12,
      enter(E) { day(E); E.focus(-8, 0, 8); this.mb = MBZ.map(z => mailbox(E, MBX, z));
        this.m = noCast(E.human(MAILMAN, -8.3, 24.5, Math.PI)); bag(this.m); this.s = shade(E, MAILMAN, -8.8, 18, Math.PI, { ph: 0.2 }); stack(this.s); this.l = letter(E); },
      update(E, lt, t) { const zm = 24.5 - lt * 1.0, zs = 16 - lt * 7;
        this.m.place(-8.3, 0.245, zm, Math.PI).setExpr('neutral').apply(E.A.walk(t, 0, 0.7));
        this.s.place(-8.8, 0.245, zs, Math.PI).apply(Object.assign(E.A.run(t), { armRx: -75, armRz: 6 })); eyes(this.s, 'happy', t);
        this.mb.forEach((mb, i) => flagUp(mb, (lt - (16 - MBZ[i]) / 7) / 0.22));
        const kl = clamp((lt - 1.66) / 0.2); this.l.visible = kl > 0 && kl < 1; this.l.position.set(lerp(-8.6, MBX, kl), lerp(2.6, 2.05, kl), lerp(4.4, 3.0, kl)); this.l.rotation.y = kl * 3;
        E.camMove({ pos: [-3.6, 3.4, -13.5], look: [-8.6, 2.2, 10], fov: 44 }, { pos: [-3.8, 3.3, -12.0], look: [-8.6, 2.2, 10], fov: 44 }, lt / 2.08); clearView(E, this, V(-8.6, 0, 6)); },
      leave() { unclear(this); } },
    { at: 'mail@8', name: 'mail-fast', snow: 0.12,
      enter(E) { day(E); E.focus(-8, 0, 20); this.mb = MBZ.map(z => mailbox(E, MBX, z));
        this.s = shade(E, MAILMAN, -8.8, 40, Math.PI, {}); stack(this.s); this.m = noCast(E.human(MAILMAN, -8.2, 43, Math.PI)); bag(this.m); },
      update(E, lt, t) { const zs = 38 - lt * 38; this.s.place(-8.8, 0.245, zs, Math.PI).apply(Object.assign(E.A.run(t * 1.7), { lean: 24, armRx: -75 })); eyes(this.s, 'happy', t, false);
        this.mb.forEach((mb, i) => flagUp(mb, (lt - (38 - MBZ[i]) / 38) / 0.15));
        this.m.place(-8.2, 0.245, 43, Math.PI).setExpr('strain').apply({ lean: 32, armLx: -40, armRx: -40, armLz: 10, armRz: -10, bob: -0.25 + Math.sin(t * 9) * 0.03 });
        E.overlay.speed = 0.65; E.cam([-4.2, 2.6, -3.0], [-9.2, 2.0, 30], { fov: 40 }); clearView(E, this, V(-9, 0, 25)); },
      leave() { unclear(this); } },
    { at: 'grandma', name: 'knit', snow: 0,
      enter(E) { night(E, 0.5, 0.4); E.sun.intensity = 0.15; room(E, GR); floorLamp(E, GR.x - 5.0, GR.z - 2.2);
        warm(E, 0, V(GR.x - 5.0, 5.2, GR.z - 1.8), 70, 26, '#ffcf7a'); warm(E, 1, V(GR.x + 2, 7, GR.z + 8), 25, 30, '#ffe6c0');
        this.r = rocker(E, null, GR.x - 1.7, GR.z - 0.6, 0.15); this.g = E.human(GRANDMA, GR.x - 1.7, GR.z - 0.6, 0.15); this.g.root.position.y = 0.57;
        this.s = flat(E, GRANDMA, V(GR.x + 1.7, 0, GR.z - 3.94), 'z', 0, 1.35, {}); inkify(rocker(E, this.s.proj, 0, 0, 0, inkM)); this.s.root.position.y = 0.57;
        this.nd = knitNeedles(this.s); this.sc = mesh(box(0.9, 1, 0.12), scarfM, { cast: false }); this.s.proj.add(this.sc);
        this.z = bubble(E, 'Zzz', 0.6, '#5a6dff'); E.focus(GR.x, 0, GR.z); },
      update(E, lt, t) { const rk = Math.sin(t * 2.2) * 0.07; this.r.rotation.x = rk; this.g.root.rotation.x = rk;
        this.g.setExpr('sleep').apply(Object.assign(E.A.sit(), { lean: -14, armLx: -38, armRx: -38, armLz: 14, armRz: -14, headX: 14, headZ: 8 }));
        this.s.apply(Object.assign(E.A.sit(), knitPose(t, 15))); knitMove(this.nd, t, 15); eyes(this.s, 'happy', t);
        const len = 0.6 + (t - L('grandma').start) * 0.9; this.sc.scale.y = len; this.sc.position.set(0, 2.45 - len / 2, 3.0);
        popBub(this.z, t, L('grandma').start + 0.15, V(GR.x - 0.9, 5.7, GR.z - 0.2));
        E.camMove({ pos: [GR.x, 4.8, GR.z + 15.5], look: [GR.x, 3.4, GR.z - 2.5], fov: 46 }, { pos: [GR.x, 4.6, GR.z + 14.3], look: [GR.x, 3.4, GR.z - 2.5], fov: 46 }, lt / 1.44); } },
    { at: 'grandma@5', name: 'scarves', snow: 0,
      enter(E) { night(E, 0.5, 0.4); E.sun.intensity = 0.15; room(E, GR); warm(E, 0, V(GR.x - 5.0, 5.2, GR.z - 1.8), 70, 26, '#ffcf7a'); warm(E, 1, V(GR.x + 4, 7, GR.z + 8), 30, 30, '#ffe6c0');
        this.s = flat(E, GRANDMA, V(GR.x + 1.7, 0, GR.z - 3.94), 'z', 0, 1.35, {}); inkify(rocker(E, this.s.proj, 0, 0, 0, inkM)); this.s.root.position.y = 0.57; this.nd = knitNeedles(this.s);
        this.q = [[GR.x + 3.9, GR.z - 0.4], [GR.x + 5.6, GR.z + 1.4], [GR.x + 7.3, GR.z + 3.2]].map(([x, z], i) => { const h = shade(E, TOWNFOLK(i + 4), x, z, 0.25 - i * 0.12, { opts: { scarf: '#e23b3b' }, keepScarf: true, ph: i * 0.5 });
          h.root.traverse(c => { if (c.isMesh && c.material === brightM('#e23b3b')) c.material = scarfM; }); return h; });
        E.focus(GR.x + 3, 0, GR.z); },
      update(E, lt, t) { this.s.apply(Object.assign(E.A.sit(), knitPose(t, 22))); knitMove(this.nd, t, 22); eyes(this.s, 'happy', t);
        this.q.forEach(h => { h.apply(Object.assign(E.A.idle(t, h.ph), { armLz: -40, armRz: 40, armLx: 15, armRx: 15, bob: Math.abs(Math.sin((t + h.ph) * 5)) * 0.12 })); eyes(h, 'happy', t); });
        E.camMove({ pos: [GR.x + 5.2, 4.8, GR.z + 16.0], look: [GR.x + 4.2, 3.3, GR.z - 0.5], fov: 48 }, { pos: [GR.x + 4.9, 4.6, GR.z + 14.8], look: [GR.x + 4.2, 3.3, GR.z - 0.5], fov: 48 }, lt / 1.47); } },
    { at: 'mayor', name: 'elected', snow: 0.25,
      enter(E) { square(E); hallBanner(E, mayorTex); setClock(8, 10);
        this.m = shade(E, MAYOR, 0, PODZ, Math.PI, {}); this.m.root.position.y = 0.8; sash(this.m);
        this.c = crowdSpots.map(([x, z], i) => shade(E, TOWNFOLK(i), x, z, faceTo(x, z, 0, PODZ), { ph: i * 0.37 }));
        this.cf = confetti(E, V(0, 0, 64), 70, 18, 9, 5); sparks(E, W('mayor', 4) + 0.05, V(0, 6.2, 71.5), 12, { color: GOLD, spread: 2.2 }); },
      update(E, lt, t) { this.m.apply(E.A.wave(t)); eyes(this.m, 'happy', t); this.c.forEach(h => { h.apply(E.A.cheer(t, h.ph)); eyes(h, 'happy', t); }); this.cf.update(t);
        E.camMove({ pos: [2.6, 6.6, 52.5], look: [0, 4.4, 72], fov: 42 }, { pos: [2.2, 6.4, 54.0], look: [0, 4.4, 72], fov: 42 }, lt / 1.36); } },
    { at: 'mayor@5', name: 'doesnt-know', snow: 0,
      enter(E) { night(E, 0.5, 0.4); E.sun.intensity = 0.15; room(E, MH, { paper: greenPaper, rug: '#2b4c8c' }); floorLamp(E, MH.x + 3.4, MH.z - 2.4);
        warm(E, 0, V(MH.x + 3.4, 5.2, MH.z - 2.0), 70, 26, '#ffcf7a'); warm(E, 1, V(MH.x - 2, 7, MH.z + 8), 25, 30, '#ffe6c0');
        armchair(E, MH.x, MH.z - 1.4); this.m = E.human(MAYOR, MH.x, MH.z - 1.3, 0); this.m.root.position.y = 0.32;
        this.p = new T.Mesh(new T.PlaneGeometry(1.7, 2.1), texMat(paperNews)); this.p.position.set(MH.x, 2.35, MH.z + 0.6); this.p.rotation.x = -0.35; E.add(this.p);
        this.z = bubble(E, 'Zzz', 0.6, '#5a6dff'); E.focus(MH.x, 0, MH.z); },
      update(E, lt, t) { const br = Math.sin(t * 2.4); this.m.setExpr('sleep').apply(Object.assign(E.A.sit(), { lean: -20, armLx: -62, armRx: -62, armLz: 16, armRz: -16, headX: -8 + br * 3, headZ: 10, bob: -0.95 + br * 0.03 }));
        popBub(this.z, t, W('mayor', 5) + 0.2, V(MH.x + 1.0, 5.15, MH.z - 0.8));
        E.camMove({ pos: [MH.x + 0.4, 3.7, MH.z + 8.6], look: [MH.x, 3.5, MH.z - 1.0], fov: 46 }, { pos: [MH.x + 0.2, 3.4, MH.z + 5.2], look: [MH.x, 3.2, MH.z], fov: 46 }, lt / 1.29, easeInOut); } },
    // ================= THE SHADOW CLUB =================
    { at: 'club', name: 'sneak', snow: 0.3,
      enter(E) { night(E, 0.3, 0.75); this.s = [0, 1, 2, 3, 4].map(i => { const h = shade(E, TOWNFOLK(i + 1), 8.4, 12 + i * 2.4, Math.PI, { ph: i * 0.31 }); h.z0 = 12 + i * 2.4; return h; }); E.focus(8, 0, 6); },
      update(E, lt, t) { this.s.forEach(h => { h.place(8.4, 0.245, h.z0 - lt * 1.9, Math.PI).apply(sneak(t, h.ph)); eyes(h, 'bored', t, false); });
        E.camMove({ pos: [-4.0, 2.4, 6.0], look: [8.4, 2.6, 9.5], fov: 48 }, { pos: [-4.0, 2.4, 4.6], look: [8.4, 2.6, 8.0], fov: 48 }, lt / 1.69); clearView(E, this, V(8.4, 0, 9)); },
      leave() { unclear(this); } },
    { at: 'club@7', name: 'club-door', snow: 0.3,
      enter(E) { night(E); E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25; warm(E, 0, V(12.4, 3.2, -25), 90, 20, '#b07bff');
        this.b = shade(E, Object.assign({}, TOWNFOLK(2), { scale: 1.4, hat: 'cap', capColor: '#111111' }), 14.4, -21.4, -H, {});
        this.q = [0, 1, 2, 3, 4, 5].map(i => { const h = shade(E, TOWNFOLK(i + 5), 0, 0, 0, { ph: i * 0.29 }); h.u0 = i * 0.17; return h; }); E.focus(10, 0, -22); },
      update(E, lt, t) { this.b.apply(Object.assign(E.A.idle(t), crossed)); eyes(this.b, 'angry', t);
        const r = faceTo(5.5, -16.5, 14.2, -24.6); this.q.forEach(h => { const u = h.u0 + lt * 0.42 - 0.1; h.place(lerp(5.5, 14.2, u), 0, lerp(-16.5, -24.6, u), r).apply(sneak(t, h.ph)); h.root.visible = u < 1 && u > 0; eyes(h, 'happy', t); });
        E.camMove({ pos: [-3.5, 3.6, -7.0], look: [13.5, 4.8, -23.5], fov: 44 }, { pos: [-2.5, 3.6, -8.5], look: [13.5, 4.8, -23.5], fov: 44 }, lt / 1.63); clearView(E, this, V(12, 0, -23)); },
      leave() { unclear(this); } },
    { at: 'except2', name: 'except2', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); },
      update(E, lt, t) { this.k.setExpr('unimpressed'); both(this.k, this.s, E.A.wave(t)); eyes(this.s, 'bored', t); wallCam(E, lt, 15.0, 14.4, 0.86, 3.7, WZ + 0.7, 46); } },
    { at: 'wall', name: 'stays', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); this.p = shade(E, TOWNFOLK(6), WX + 8.6, WZ - 9, 0, { ph: 0.3 }); },
      update(E, lt, t) { this.k.setExpr('neutral'); both(this.k, this.s, Object.assign(E.A.idle(t), { armRx: -150, armRz: -30, headZ: 10 })); eyes(this.s, 'bored', t);
        this.p.place(WX + 8.6, 0, WZ - 9 + lt * 6.5, 0).apply(Object.assign(E.A.walk(t, 0.3, 1.2), { armLx: -160, armLz: -15 })); eyes(this.p, 'happy', t);
        wallCam(E, lt, 17.5, 16.8, 1.2, 4.2, WZ + 0.4, 50); } },
    { at: 'wall@6', name: 'copies', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); },
      update(E, lt, t) { const p = lt < 0.4 ? E.A.point(t) : lt < 0.95 ? E.A.jumpjack(t) : Object.assign(E.A.idle(t), { armLx: -160, armRx: -20, armRz: 60, armLz: -30, lean: 8, headZ: -14 });
        this.k.setExpr(lt < 0.95 ? 'determined' : 'smirk'); both(this.k, this.s, p); eyes(this.s, 'bored', t);
        E.camMove({ pos: [WX + 15.5, 3.9, WZ + 1.6], look: [WX + 1.2, 3.8, WZ + 0.4], fov: 46 }, { pos: [WX + 14.6, 3.8, WZ + 1.4], look: [WX + 1.2, 3.8, WZ + 0.4], fov: 46 }, lt / 1.33); } },
    // ================= PATRICK =================
    { at: 'patrick', name: 'patrick', snow: 0.3,
      enter(E) { night(E); warm(E, 0, V(5.4, 6.3, 1), 60, 22, '#ffd9a0'); lampGlow(E, 5.4, 1, 3.0);
        this.p = noCast(E.human(BULLY, 8.0, 3.0, -0.6)); this.p.root.position.y = 0.245; this.s = shade(E, BULLY, 11.2, 0.8, -0.6, { ph: 0.4 }); this.s.root.position.y = 0.245;
        this.n = sprite(E, patTex, 3.2, 0.85); this.n.visible = false; E.focus(8, 0, 2); },
      update(E, lt, t) { this.p.setExpr('smirk').apply(Object.assign(E.A.idle(t), crossed)); this.s.apply(Object.assign(E.A.idle(t, 0.4), crossed)); eyes(this.s, 'angry', t);
        popSp(this.n, t, W('patrick', 2), 3.2, 0.85); this.n.position.set(8.0, 6.5, 3.0);
        E.camMove({ pos: [-0.6, 3.9, 14.5], look: [9.4, 3.5, 2.0], fov: 44 }, { pos: [0.2, 3.8, 13.2], look: [9.4, 3.5, 2.0], fov: 44 }, lt / 1.54); clearView(E, this, V(9.4, 0, 2.0)); },
      leave() { unclear(this); } },
    { at: 'patrick@3', name: 'backflips', snow: 0.3,
      enter(E) { night(E); warm(E, 0, V(5.4, 6.3, 1), 60, 22, '#ffd9a0'); lampGlow(E, 5.4, 1, 3.0);
        this.p = noCast(E.human(BULLY, 8.0, 3.0, -0.3)); this.p.root.position.y = 0.245; this.s = shade(E, BULLY, 11.2, 0.8, -0.6, { ph: 0.4 });
        this.f = [W('patrick', 6) - 0.38, W('patrick', 6) + 0.1]; this.f.forEach(t0 => sparks(E, t0 + 0.5, V(11.2, 0.6, 0.8), 7, { color: '#ffffff' })); E.focus(8, 0, 2); },
      update(E, lt, t) { let k = -1; for (const t0 of this.f) if (t >= t0 && t < t0 + 0.5) k = (t - t0) / 0.5;
        this.s.place(11.2, 0.245 + (k >= 0 ? Math.sin(k * Math.PI) * 2.2 : 0), 0.8, -0.6).apply(k >= 0 ? flipPose(easeInOut(k)) : t > this.f[1] + 0.5 ? E.A.cheer(t) : E.A.idle(t)); eyes(this.s, 'happy', t, false);
        this.p.setExpr('laugh').apply(E.A.cheer(t, 0.3));
        E.camMove({ pos: [3.6, 3.4, 13.5], look: [10.4, 3.8, 1.4], fov: 44 }, { pos: [4.0, 3.5, 12.4], look: [10.4, 3.9, 1.4], fov: 44 }, lt / 1.32); clearView(E, this, V(10.4, 0, 1.4)); },
      leave() { unclear(this); } },
    { at: 'bully', name: 'bully', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); const px = WX + 4.6, pz = WZ + 5.0; this.p = noCast(E.human(BULLY, px, pz, faceTo(px, pz, WX + 10, WZ - 1.5))); },
      update(E, lt, t) { this.k.setExpr('unimpressed'); both(this.k, this.s, Object.assign(E.A.idle(t), crossed)); eyes(this.s, 'bored', t);
        E.talk(this.p, 'bully', t, 'smirk'); this.p.apply(E.A.laughPoint(t));
        E.camMove({ pos: [WX + 20.0, 4.2, WZ + 1.75], look: [WX + 3.0, 3.6, WZ + 1.75], fov: 46 }, { pos: [WX + 19.0, 4.1, WZ + 1.75], look: [WX + 3.0, 3.6, WZ + 1.75], fov: 46 }, lt / 1.14); } },
    // ================= TRAINING =================
    { at: 'train', name: 'training', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E, { rot: 0, side: true, kp: PUK })); clockAt(this.wall, 8.0, -0.6); },
      update(E, lt, t) { this.k.setExpr('determined'); both(this.k, this.s, E.A.pushup(t)); eyes(this.s, lt < 1.0 ? 'open' : 'bored', t);
        E.camMove({ pos: [WX + 17.5, 10.8, WZ + 2.2], look: [WX + 2.2, 2.6, WZ + 2.2], fov: 56 }, { pos: [WX + 15.8, 10.0, WZ + 2.2], look: [WX + 2.2, 2.6, WZ + 2.2], fov: 56 }, smooth(clamp(lt / 2.0))); } },
    { at: 'train@8', name: 'has-to', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); },
      update(E, lt, t) { this.k.setExpr('smirk'); both(this.k, this.s, E.A.jumpjack(t)); eyes(this.s, 'bored', t, false); wallCam(E, lt, 13.5, 12.8, 1.0, 3.8, WZ + 0.6, 48); } },
    { at: 'huss2', name: 'huss2', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); hussPuffs(E, this.k, 'huss2'); },
      update(E, lt, t) { this.k.setExpr('huss'); both(this.k, this.s, flex(t)); eyes(this.s, 'angry', t, false);
        E.camMove({ pos: [WX + 10.5, 1.5, WZ + 2.0], look: [WX + 1.4, 4.2, WZ + 0.4], fov: 52 }, { pos: [WX + 9.6, 1.4, WZ + 1.8], look: [WX + 1.4, 4.3, WZ + 0.4], fov: 52 }, lt / 1.12); } },
    // ================= PARTY vs PUSH-UPS =================
    { at: 'partying', name: 'club-party', snow: 0,
      enter(E) { partyEnv(E); clubSign(E); this.d = dancers(E, 24); this.d.forEach(h => { if (h.root.position.z > PR.z + 1.5) h.root.visible = false; }); this.dj = djShadow(E); this.cf = confetti(E, V(PR.x, 0, PR.z), 80, 24, 12, 9); },
      update(E, lt, t) { E.party.update(t, { intensity: 1, beams: 1 }); this.d.forEach(h => { h.apply(E.A.dance(t, h.ph, h.st)); eyes(h, 'happy', t); });
        this.dj.apply(Object.assign(E.A.dance(t, 0, 2), { armLx: -70, armRx: -70 })); eyes(this.dj, 'happy', t); this.cf.update(t);
        E.orbit(V(PR.x, 2.6, PR.z - 1), 12 - lt * 9, 24, 17, { fov: 56 }); } },
    { at: 'partying@7', name: 'same-pushups', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E, { rot: 0, side: true, kp: PUK })); clockAt(this.wall, 8.0, -0.6); },
      update(E, lt, t) { this.k.setExpr('determined'); both(this.k, this.s, E.A.pushup(t)); eyes(this.s, 'bored', t);
        E.camMove({ pos: [WX + 15.5, 9.8, WZ + 8.0], look: [WX + 2.4, 2.6, WZ + 1.8], fov: 56 }, { pos: [WX + 14.8, 9.5, WZ + 7.3], look: [WX + 2.4, 2.6, WZ + 1.8], fov: 56 }, lt / 1.6); } },
    { at: 'partying@11', name: 'same-time', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E, { rot: 0, side: true, kp: PUK })); clockAt(this.wall, 8.0, -0.6); },
      update(E, lt, t) { this.k.setExpr('determined'); both(this.k, this.s, E.A.pushup(t)); eyes(this.s, 'bored', t);
        E.camMove({ pos: [WX + 7.0, 7.9, WZ + 0.6], look: [WX, 8.0, WZ - 0.6], fov: 36 }, { pos: [WX + 16.2, 10.2, WZ + 1.8], look: [WX + 2.2, 3.6, WZ + 1.8], fov: 56 }, clamp((lt - 0.35) / 0.55), easeInOut); } },
    // ================= NEW YEAR'S EVE =================
    { at: 'nye', name: 'nye', snow: 0.35,
      enter(E) { square(E); hallBanner(E, nyTex); setClock(11, 57); this.c = townCrowd(E, 8); this.c.forEach((h, i) => partyHat(h, CONF[i % 6])); this.cf = confetti(E, V(0, 0, 62), 40, 20, 10, 2); },
      update(E, lt, t) { this.c.forEach((h, i) => h.setExpr(i % 2 ? 'joy' : 'happy').apply(i % 3 ? E.A.idle(t, h.ph) : E.A.cheer(t, h.ph))); this.cf.update(t);
        E.camMove({ pos: [0.6, 2.6, 43.5], look: [0.4, 6.6, 72], fov: 46 }, { pos: [0.6, 4.2, 46.5], look: [0.4, 7.0, 72], fov: 46 }, lt / 1.2); } },
    { at: 'nye@5', name: 'biggest-party', snow: 0,
      enter(E) { partyEnv(E, 1.15); clubSign(E); clubSign(E, nyTex, 6.3, 8.5); this.d = dancers(E, 34); this.d.forEach(h => { if (h.root.position.z > PR.z + 5.5) h.root.visible = false; }); this.dj = djShadow(E); this.cf = confetti(E, V(PR.x, 0, PR.z), 140, 24, 12, 4); },
      update(E, lt, t) { E.party.update(t, { intensity: 1.2, beams: 1 }); this.d.forEach(h => { h.apply(E.A.dance(t * 1.1, h.ph, h.st)); eyes(h, 'happy', t); });
        this.dj.apply(Object.assign(E.A.dance(t, 0, 2), { armLx: -70, armRx: -70 })); eyes(this.dj, 'happy', t); this.cf.update(t);
        E.orbit(V(PR.x, 2.6, PR.z - 1), -12 + lt * 12, lerp(8, 30, easeInOut(clamp(lt / 1.63))), 17.5, { fov: 54 }); } },
    // ================= MIDNIGHT =================
    { at: 'fireworks', name: 'midnight', snow: 0.3,
      enter(E) { square(E); hallBanner(E, nyTex); this.ts = W('fireworks', 1) + 0.06;
        this.r = [[-7, '#ff4fa3', 0], [6, '#3fd2ff', 0.12]].map(([x, c, d], i) => rocket(E, W('fireworks', 3) + d, V(x, 3, 70), V(x * 0.6, 26, 66), c, { dur: 1.0, seed: 7 + i })); },
      update(E, lt, t) { const k = clamp((t - this.ts) / 0.12); setClock(11, 59 + k); E.overlay.zoomPunch = t > this.ts && t < this.ts + 0.15 ? 0.04 : 0; this.r.forEach(r => r.update(t));
        E.camMove({ pos: [0, 12.6, 62.5], look: [0, 13.3, 74.3], fov: 28 }, { pos: [0, 12.8, 64.0], look: [0, 13.3, 74.3], fov: 27 }, lt / 1.12); } },
    { at: 'fireworks@4', name: 'rockets', snow: 0.3,
      enter(E) { square(E); hallBanner(E, nyTex); setClock(12, 0); this.c = townCrowd(E, 8); this.c.forEach((h, i) => partyHat(h, CONF[i % 6])); const tb = W('fireworks', 6); this.tb = tb;
        this.r = [[-9, 18, 62, '#ff4fa3', -0.42], [9, 20, 64, '#3fd2ff', -0.3], [-3, 23, 68, '#ffd23f', -0.2], [GL.x, GL.y, GL.z, '#ffffff', 0]].map(([x, y, z, c, d], i) => rocket(E, tb + d - 0.45, V(x * 0.5, 3, 72), V(x, y, z), c, { dur: 0.45, r: i === 3 ? 11 : 6.5, n: i === 3 ? 34 : 22, seed: 11 + i })); },
      update(E, lt, t) { this.r.forEach(r => r.update(t)); this.c.forEach(h => h.setExpr('wow').apply(E.A.cheer(t, h.ph)));
        E.overlay.flash = t > this.tb && t < this.tb + 0.25 ? 0.55 * (1 - (t - this.tb) / 0.25) : 0;
        E.cam([0.5, 2.2, 47.5], [0.8, 14.0, 68], { fov: 58, shake: t > this.tb ? 0.15 * Math.max(0, 1 - (t - this.tb) / 0.4) : 0, t }); } },
    { at: 'fireworks@7', name: 'bright', snow: 0,
      enter(E) { blinding(E, 1); this.g = glare(E); this.c = townCrowd(E, 8, { noCast: true }); this.c.forEach((h, i) => partyHat(h, CONF[i % 6])); },
      update(E, lt, t) { const k = 0.65 + 0.35 * clamp(lt / 0.3); blinding(E, k); this.c.forEach(h => h.setExpr('squint').apply(shieldEyes(t, h.ph)));
        E.cam([0.5, 3.0, 46.5], [1.0, 9.0, 64], { fov: 54 }); glareFace(this.g, E.camera, t, k); } },
    { at: 'fireworks@10', name: 'vanish', snow: 0,
      enter(E) { partyEnv(E); clubSign(E); this.t0 = W('fireworks', 14) - 0.35; const R = rng(5);
        this.d = DANCE.slice(0, 26).filter(([x, z]) => z < 4.5).map(([x, z, st, ph, rot], i) => { const m = fadeM(1), em = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true });
          const h = shade(E, TOWNFOLK(i), PR.x + x, PR.z + z, Math.sin(rot) * 0.6, { ph, mat: m, eyeMat: em }); h.st = st; h.fm = [m, em]; h.tv = this.t0 + R() * 0.45;
          E.breath(h.tv + 0.12, V(PR.x + x, 3.2, PR.z + z), V(0, 1, 0), { color: '#ffffff', glow: 1.2, size: 0.9, life: 0.6, spread: 0.6, rise: 1.0, opacity: 0.9, n: 2 }); return h; }); },
      update(E, lt, t) { const w = clamp((t - this.t0 + 0.25) / 0.35); E.party.update(t, { intensity: 1 - 0.6 * w, beams: 1 - w }); E.hemi.intensity = lerp(0.75, 3.2, w); E.amb.intensity = lerp(0.25, 1.6, w);
        this.d.forEach(h => { const a = 1 - clamp((t - h.tv) / 0.3); h.fm.forEach(m => { m.opacity = a; }); h.root.visible = a > 0.01; h.apply(E.A.dance(t, h.ph, h.st)); eyes(h, a < 1 ? 'wide' : 'happy', t, false); });
        E.overlay.flash = 0.45 * w * (1 - 0.5 * clamp((t - this.t0 - 0.6) / 0.4));
        E.orbit(V(PR.x, 2.4, PR.z - 1), 4 - lt * 4, 22, 16.5, { fov: 52 }); } },
    { at: 'lost', name: 'lost', snow: 0,
      enter(E) { blinding(E, 0.75); this.c = [[-2.0, 56.8], [2.6, 56.2], [0.3, 59.4]].map(([x, z], i) => { const h = noCast(E.human(TOWNFOLK(i), x, z, faceTo(x, z, 0.5, 40))); h.ph = i * 0.4; partyHat(h, CONF[i]); return h; }); bench(E, 0.2, 55.0, 0.15); },
      update(E, lt, t) { blinding(E, 0.75); this.c.forEach((h, i) => h.setExpr(i % 2 ? 'shocked' : 'sad').apply(Object.assign(i % 2 ? E.A.shrug(t) : E.A.idle(t, h.ph), { headX: 34 })));
        E.camMove({ pos: [0.4, 7.8, 41.0], look: [0.3, 2.6, 57.0], fov: 46 }, { pos: [0.4, 7.4, 42.2], look: [0.3, 2.6, 57.0], fov: 46 }, lt / 1.46); } },
    { at: 'mayorq', name: 'mayorq', snow: 0,
      enter(E) { blinding(E, 0.8); this.m = noCast(E.human(MAYOR, 0, PODZ, Math.PI)); this.m.root.position.y = 0.8; },
      update(E, lt, t) { blinding(E, 0.8); E.talk(this.m, 'mayorq', t, 'scared'); this.m.apply(E.A.panic(t));
        E.camMove({ pos: [0.6, 3.8, 63.2], look: [0, 4.2, 72.4], fov: 40 }, { pos: [0.4, 4.0, 64.6], look: [0, 4.3, 72.4], fov: 38 }, lt / 2.11); } },
    // ================= THE PEEL =================
    { at: 'peeled', name: 'peel', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E)); this.tp = W('peeled', 4) - 0.15; },
      update(E, lt, t) { const k = clamp((t - this.tp) / 0.75), e = easeInOut(k);
        this.k.setExpr(k > 0.15 ? 'shocked' : 'neutral').apply(k > 0.15 ? Object.assign(E.A.idle(t), { lean: -10, armLz: -35, armRz: 35, headY: 35 }) : E.A.idle(t));
        this.s.apply(k <= 0 ? E.A.idle(t) : Object.assign(E.A.walk(t, 0, 0.6), { lean: -10 * Math.sin(k * Math.PI) }));
        this.s.proj.scale.x = lerp(FLAT, SK, e); this.s.proj.position.x = lerp(SP.x, SP.x + 1.5, e); this.s.proj.rotation.z = -0.22 * Math.sin(k * Math.PI);
        eyes(this.s, k > 0 ? 'wide' : 'open', t, false);
        E.camMove({ pos: [WX + 13.0, 3.9, WZ + 7.0], look: [WX + 1.6, 3.4, WZ + 0.2], fov: 46 }, { pos: [WX + 11.6, 3.7, WZ + 6.0], look: [WX + 1.6, 3.4, WZ + 0.2], fov: 46 }, lt / 1.6); } },
    { at: 'peeled@7', name: 'first-time', snow: 0.3,
      enter(E) { wallLight(E); wallSet(E); this.k = noCast(E.human(KID, KP.x, KP.z, H)); this.s = myShadow(E, SP.x + 1.5, SP.z, H); },
      update(E, lt, t) { this.k.setExpr('shocked').apply(Object.assign(E.A.idle(t), { headY: 35, armLz: -30, armRz: 30 }));
        const look = lt < 0.65; this.s.apply(look ? { armLx: -75, armRx: -75, armLz: 12, armRz: -12, headX: 24, bob: Math.sin(t * 3) * 0.02 } : E.A.cheer(t)); eyes(this.s, look ? 'wide' : 'happy', t, false);
        E.camMove({ pos: [WX + 15.0, 4.0, WZ + 1.0], look: [WX + 2.2, 3.9, WZ + 0.6], fov: 48 }, { pos: [WX + 14.0, 3.9, WZ + 0.9], look: [WX + 2.2, 4.0, WZ + 0.6], fov: 48 }, lt / 1.14); } },
    { at: 'breath', name: 'into-light', snow: 0,
      enter(E) { blinding(E, 1); this.g = glare(E); this.c = townCrowd(E, 8, { noCast: true }); this.s = myShadow(E, 1.2, 44, 0); },
      update(E, lt, t) { blinding(E, 1); this.s.place(1.2, 0, 44 + lt * 2.4, 0).apply(E.A.walk(t, 0, 0.75)); this.c.forEach(h => h.setExpr('squint').apply(shieldEyes(t, h.ph)));
        E.cam([1.0 - lt * 0.2, 2.4, 32.5 + lt * 0.8], [1.4, 9.5, 66], { fov: 52 }); glareFace(this.g, E.camera, t, 1); } },
    { at: 'breath@5', name: 'deep-breath', snow: 0,
      enter(E) { blinding(E, 0.95); this.c = crowdTo(E, 8, SPOT, { noCast: true }); this.s = myShadow(E, SPOT.x, SPOT.z, 0); this.t0 = W('breath', 7); },
      update(E, lt, t) { blinding(E, 0.95); const k = clamp((t - this.t0) / 1.2) * 0.3; this.s.apply(Object.assign({}, blowPose, { headX: -28 * clamp((t - this.t0 + 0.3) / 0.4) })); inflate(this.s, k); eyes(this.s, t > this.t0 ? 'closed' : 'open', t, false);
        this.c.forEach(h => h.setExpr('wow').apply(shieldEyes(t, h.ph)));
        E.camMove({ pos: [1.5, 2.2, 69.6], look: [1.5, 4.8, SPOT.z], fov: 46 }, { pos: [1.5, 2.0, 68.8], look: [1.5, 5.1, SPOT.z], fov: 46 }, lt / 1.61); } },
    // ================= ALMOST =================
    { at: 'almost', name: 'inhale', snow: 0,
      enter(E) { blinding(E, 0.95); this.c = crowdTo(E, 8, SPOT, { noCast: true }); this.s = myShadow(E, SPOT.x, SPOT.z, 0); this.s.apply(blowPose); const m = E.mouthPos(this.s), t0 = L('almost').start;
        for (let i = 0; i < 12; i++) { const a = i * 2.4, p = V(m.x + Math.sin(a) * 3.2, m.y + 1.0 + Math.cos(a * 1.3) * 1.4, m.z + 2.6 + Math.cos(a) * 1.2);
          E.breath(t0 + i * 0.16, p, m.clone().sub(p), { color: '#ffffff', size: 0.5, life: 0.5, spread: 1, rise: 0, opacity: 0.6, glow: 0.4, n: 2 }); } },
      update(E, lt, t) { blinding(E, 0.95); this.s.apply(blowPose); inflate(this.s, 0.3 + 0.3 * clamp(lt / 2.1)); eyes(this.s, 'closed', t, false);
        this.c.forEach(h => h.setExpr('wow').apply(shieldEyes(t, h.ph)));
        E.orbit(V(SPOT.x, 4.6, SPOT.z), lerp(-28, 22, lt / 2.11), 2, 13, { fov: 48 }); } },
    { at: 'almost@0', name: 'almost1', snow: 0,
      enter(E) { blinding(E, 0.95); this.c = crowdTo(E, 8, SPOT, { noCast: true }); this.s = myShadow(E, SPOT.x, SPOT.z, 0); this.m = noCast(E.human(MAYOR, -4.2, 62.5, faceTo(-4.2, 62.5, SPOT.x, SPOT.z))); this.c.forEach(h => { if (h.root.position.x > 4) h.root.visible = false; }); },
      update(E, lt, t) { blinding(E, 0.95); this.s.apply(blowPose); inflate(this.s, 0.6 + 0.15 * clamp(lt / 0.78)); eyes(this.s, 'closed', t, false);
        this.c.forEach((h, i) => h.setExpr(i % 2 ? 'shocked' : 'wow').apply(Object.assign(E.A.idle(t, h.ph), { lean: -10 }))); this.m.setExpr('shocked').apply(Object.assign(E.A.idle(t), { lean: -12, armLz: -40, armRz: 40 }));
        E.camMove({ pos: [15.8, 4.6, 59.2], look: [0.6, 5.0, 56.9], fov: 50 }, { pos: [15.1, 4.6, 58.9], look: [0.6, 5.0, 56.9], fov: 50 }, lt / 0.78); } },
    { at: 'almost@1', name: 'almost2', snow: 0,
      enter(E) { blinding(E, 1); this.g = glare(E); this.c = crowdTo(E, 8, SPOT, { noCast: true }); this.s = myShadow(E, SPOT.x, SPOT.z, 0); },
      update(E, lt, t) { blinding(E, 1); this.s.apply(blowPose); inflate(this.s, 0.75 + 0.13 * clamp(lt / 0.72)); eyes(this.s, 'closed', t, false);
        this.c.forEach(h => h.setExpr('wow').apply(E.A.idle(t, h.ph)));
        E.cam([-1.0, 1.5, 44.0], [1.5, 10.0, 66], { fov: 56, shake: 0.05, t }); glareFace(this.g, E.camera, t, 0.9 + 0.1 * Math.sin(t * 40)); } },
    { at: 'almost@2', name: 'almost3', snow: 0,
      enter(E) { blinding(E, 1); this.s = myShadow(E, SPOT.x, SPOT.z, 0); this.c = crowdTo(E, 8, SPOT, { noCast: true }); },
      update(E, lt, t) { blinding(E, 1); this.s.apply(Object.assign({}, blowPose, { headX: -10, lean: -4 })); inflate(this.s, 0.88 + 0.12 * clamp(lt / 1.1)); eyes(this.s, 'closed', t, false);
        this.c.forEach(h => h.setExpr('wow').apply(E.A.idle(t, h.ph)));
        const hp = E.headPos(this.s), u = clamp(lt / 1.17); E.cam([hp.x + 0.3, hp.y + 0.1, hp.z + lerp(7.5, 5.5, u)], [hp.x, hp.y, hp.z], { fov: 40, shake: lerp(0.03, 0.22, u), t }); } },
    // ================= HUSS =================
    { at: 'bighuss', name: 'big-huss', snow: 0,
      enter(E) { blinding(E, 1); this.g = glare(E); this.c = crowdTo(E, 8, SPOT, { noCast: true }); this.s = myShadow(E, SPOT.x, SPOT.z, 0); this.t0 = W('bighuss', 0);
        this.s.apply(Object.assign({}, blowPose, { headX: -32 })); const m = E.mouthPos(this.s), d = GL.clone().sub(m);
        for (let i = 0; i < 7; i++) E.breath(this.t0 + i * 0.05, m, d, { color: '#ffffff', size: 1.4 + i * 0.35, life: 0.9, spread: 1.0, rise: 0, opacity: 0.9, glow: 0.5, n: 4 }); },
      update(E, lt, t) { const k = clamp((t - this.t0 - 0.25) / 0.35), b = 1 - k, df = clamp((t - this.t0) / 0.3);
        blinding(E, b); warm(E, 1, V(TR[0] + 2, 6, TR[1] - 4), 30 * k, 18, '#ffcf7a'); glareFace(this.g, E.camera, t, b);
        this.s.apply(Object.assign({}, blowPose, { headX: -32, lean: -6 - 10 * Math.sin(df * Math.PI) })); inflate(this.s, 1 - df); eyes(this.s, t > this.t0 + 0.4 ? 'happy' : 'angry', t, false);
        this.c.forEach(h => h.setExpr('shocked').apply(Object.assign(E.A.idle(t, h.ph), { lean: -28 * Math.max(0, 1 - Math.abs(t - this.t0 - 0.35) / 0.5), armLz: -50, armRz: 50 })));
        E.overlay.flash = t > this.t0 && t < this.t0 + 0.12 ? 0.5 : 0;
        E.cam([-4.5, 1.6, 45.5], [1.5, 10.0, 64], { fov: 58, shake: 0.4 * Math.max(0, 1 - (t - this.t0) / 0.7), t }); glareFace(this.g, E.camera, t, b); } },
    { at: 'bighuss', offset: 1.2, name: 'blast', snow: 0.2,
      enter(E) { square(E); this.c = crowdTo(E, 8, SPOT); this.s = myShadow(E, SPOT.x, SPOT.z, 0); },
      update(E, lt, t) { this.s.apply(Object.assign(E.A.idle(t), { armLz: -40, armRz: 40, armLx: 20, armRx: 20 })); eyes(this.s, 'happy', t);
        this.c.forEach((h, i) => h.setExpr(i % 2 ? 'wow' : 'shocked').apply(Object.assign(E.A.idle(t, h.ph), { lean: -8 })));
        E.camMove({ pos: [1.5, 8.8, 69.6], look: [1.5, 3.0, 54], fov: 50 }, { pos: [1.5, 9.2, 69.8], look: [1.5, 3.2, 54], fov: 50 }, lt / 1.32); } },
    { at: 'back', name: 'blew-out', snow: 0.2,
      enter(E) { square(E); setClock(12, 1); this.e = mesh(sphere(0.55, 16, 12), new T.MeshStandardMaterial({ color: '#2b2b33', emissive: '#ff7a3f', emissiveIntensity: 0.6 }), { cast: false }); E.add(this.e);
        for (let i = 0; i < 10; i++) E.breath(L('back').start + i * 0.11, GL.clone(), V(Math.sin(i) * 0.3, 1, 0), { color: '#8f949e', size: 0.7, life: 1.1, spread: 1.6, rise: 0.8, opacity: 0.55, glow: 0, n: 2 }); },
      update(E, lt, t) { const f = clamp((lt - 0.55) / 0.55); this.e.position.set(GL.x, GL.y - easeIn(f) * 9, GL.z); this.e.material.emissiveIntensity = 0.6 * (1 - clamp(lt / 1.1)); this.e.rotation.z = lt * 4;
        E.cam([GL.x - 0.5, GL.y - 3.2, GL.z - 7.5], [GL.x, GL.y - 1.2, GL.z], { fov: 40 }); } },
    { at: 'back@4', name: 'came-back', snow: 0.25,
      enter(E) { square(E); setClock(12, 1); const look = V(1.5, 0, 40); this.c = crowdTo(E, 7, look, { hats: true });
        this.sh = this.c.map((h, i) => { const p = h.root.position, r = faceTo(p.x, p.z, look.x, look.z), s = shade(E, TOWNFOLK(i), p.x + 1.3, p.z + 0.4, r, { ph: i * 0.3 }); s.x = p.x + 1.3; s.z = p.z + 0.4; s.r = r; s.t0 = W('back', 5) + i * 0.09 - 0.25; return s; }); },
      update(E, lt, t) { this.sh.forEach(s => { const land = fallIn(s, s.x, s.z, s.r, t, s.t0); s.apply(land > 0 ? E.A.cheer(t, s.ph) : { armLx: -170, armRx: -170 }); eyes(s, 'happy', t); });
        this.c.forEach((h, i) => { const on = t > this.sh[i].t0 + 0.45; h.setExpr(on ? 'joy' : 'neutral').apply(on ? E.A.cheer(t, h.ph) : E.A.idle(t, h.ph)); });
        E.camMove({ pos: [1.0, 5.2, 41.5], look: [1.0, 3.6, 57], fov: 50 }, { pos: [1.0, 5.0, 43.0], look: [1.0, 3.6, 57], fov: 50 }, lt / 1.32); } },
    // ================= PAYOFF =================
    { at: 'copy', name: 'copying', snow: 0.3,
      enter(E) { Object.assign(this, kidWall(E, { rot: 0, side: true, kp: PUK })); clockAt(this.wall, 8.0, -0.6); this.n = sprite(E, dayTex(1), 3.0, 0.8); this.n.position.set(WX + 1.0, 8.0, WZ + 3.6); DAYS.forEach(dayTex); },
      update(E, lt, t) { this.k.setExpr('determined'); both(this.k, this.s, E.A.pushup(t * 2.2)); eyes(this.s, 'open', t);
        const i = Math.min(DAYS.length - 1, Math.floor(easeIn(clamp(lt / 1.3)) * DAYS.length)); this.n.material.map = dayTex(DAYS[i]); this.wall.userData.clock((lt * 40) % 12, (lt * 480) % 60);
        E.camMove({ pos: [WX + 16.8, 10.2, WZ + 1.8], look: [WX + 2.2, 3.6, WZ + 1.8], fov: 56 }, { pos: [WX + 16.0, 9.9, WZ + 1.8], look: [WX + 2.2, 3.6, WZ + 1.8], fov: 56 }, lt / 1.6); } },
    { at: 'copy@6', name: 'strongest', snow: 0.25,
      enter(E) { square(E); const c = V(1.2, 0, 59); this.s = myShadow(E, c.x, c.z, Math.PI, 1.45);
        this.b = [70, -70, 115, -115, 160, -160].map((a, i) => { const r = a * D2R, x = c.x + Math.sin(Math.PI + r) * 3.8, z = c.z + Math.cos(Math.PI + r) * 3.8; return shade(E, TOWNFOLK(i + 2), x, z, faceTo(x, z, c.x, c.z), { ph: i * 0.4 }); });
        this.k = E.human(KID, c.x + 2.6, c.z - 4.2, Math.PI - 0.3); this.cf = confetti(E, V(1, 0, 57), 60, 14, 10, 8); sparks(E, W('copy', 9) + 0.05, V(c.x, 7.5, c.z), 14, { color: GOLD, spread: 2.6 }); },
      update(E, lt, t) { this.s.apply(flex(t)); bigArms(this.s, 1); eyes(this.s, 'angry', t, false); this.b.forEach(h => { h.apply(bow(t, h.ph)); eyes(h, 'closed', t, false); });
        this.k.setExpr('joy').apply(E.A.cheer(t)); this.cf.update(t);
        E.camMove({ pos: [-1.2, 2.2, 44.0], look: [1.2, 5.2, 59], fov: 50 }, { pos: [-0.8, 2.2, 45.5], look: [1.2, 5.4, 59], fov: 50 }, lt / 2.05); } },
    { at: 'elected', name: 'reelected', snow: 0.25,
      enter(E) { square(E); setClock(12, 30); this.bn = hallBanner(E, reTex, 8); this.m = E.human(MAYOR, -2.4, PODZ - 0.4, Math.PI - 0.5); this.m.root.position.y = 0.8;
        this.sm = shade(E, MAYOR, 0, PODZ, Math.PI, {}); sash(this.sm); this.tp = W('elected', 3) - 0.1; this.te = W('elected', 4);
        this.cf = confetti(E, V(0, 0, 66), 70, 16, 10, 6); },
      update(E, lt, t) { const k = clamp((t - this.tp) / 0.3); this.sm.root.position.y = 0.8; this.sm.root.scale.set(1, Math.max(0.01, backOut(k)), 1); this.sm.root.visible = k > 0;
        this.sm.apply(t > this.te ? E.A.wave(t) : E.A.idle(t)); eyes(this.sm, 'happy', t);
        const kb = clamp((t - this.te) / 0.25), sb = Math.max(0.01, backOut(kb)); this.bn.scale.set(sb, sb, 1); this.bn.visible = kb > 0;
        this.m.setExpr(t > this.te ? 'unimpressed' : 'shocked').apply(t > this.te + 0.3 ? E.A.facepalm() : E.A.idle(t));
        this.cf.g.visible = t > this.te; this.cf.update(t);
        E.camMove({ pos: [0.6, 5.2, 54.5], look: [-0.6, 5.4, 72.4], fov: 44 }, { pos: [0.5, 5.0, 56.0], look: [-0.6, 5.4, 72.4], fov: 44 }, lt / 2.23); } },
    // ================= NOON =================
    { at: 'noon', name: 'noon', snow: 0,
      enter(E) { day(E); noonSun(E, 0, 66); setClock(12, 0); },
      update(E, lt, t) { E.camMove({ pos: [0, 12.4, 62.0], look: [0, 13.4, 74.3], fov: 30 }, { pos: [0, 12.6, 63.2], look: [0, 13.4, 74.3], fov: 29 }, lt / 0.72); } },
    { at: 'noon@3', name: 'tiny', snow: 0,
      enter(E) { day(E); noonSun(E, -1, 5); const P3 = [[-3.4, 4.4, 0.35], [0.8, 3.4, -0.25]];
        this.p = P3.map(([x, z, r], i) => E.human(TOWNFOLK(i + 1), x, z, r)); this.s = P3.map(([x, z, r], i) => { const h = shade(E, TOWNFOLK(i + 1), x + 0.9, z + 0.7, r, { ph: i * 0.4 }); h.root.scale.setScalar(0.3); return h; }); },
      update(E, lt, t) { this.p.forEach((h, i) => h.setExpr('happy').apply(E.A.idle(t, i))); this.s.forEach((h, i) => { h.apply(i === 1 ? E.A.wave(t * 1.4) : Object.assign(E.A.idle(t, h.ph), { bob: Math.abs(Math.sin((t + h.ph) * 8)) * 0.6 })); eyes(h, 'happy', t); });
        E.camMove({ pos: [-1.3, 1.9, 15.5], look: [-1.3, 1.8, 4.0], fov: 44 }, { pos: [-1.3, 1.8, 14.3], look: [-1.3, 1.8, 4.0], fov: 44 }, lt / 1.42); } },
    { at: 'except3', name: 'except3', snow: 0,
      enter(E) { day(E); noonSun(E, -2, 0); this.k = noCast(E.human(KID, -2.0, 6.0, 0)); this.s = lying(E, KID, -2.0, 6.0, Math.PI, 1.5, 3.2, {});
        this.p = [[-6.5, 9.0], [3.6, 2.0]].map(([x, z], i) => E.human(TOWNFOLK(i + 4), x, z, faceTo(x, z, -2, -6))); },
      update(E, lt, t) { const pose = Object.assign(E.A.idle(t), { armLz: -40, armRz: 40, armLx: 20, armRx: 20 }); this.k.setExpr('smirk').apply(pose); this.s.apply(pose); eyes(this.s, 'happy', t);
        this.p.forEach(h => h.setExpr('shocked').apply(E.A.idle(t)));
        E.camMove({ pos: [1.5, 9.5, 17.0], look: [-2.0, 0.5, -2.0], fov: 50 }, { pos: [1.2, 10.2, 18.0], look: [-2.0, 0.5, -3.0], fov: 50 }, lt / 0.87); } },
    { at: 'huss3', name: 'final-huss', snow: 0,
      enter(E) { day(E); noonSun(E, -2, 4); this.k = noCast(E.human(KID, -2.0, 6.0, 0)); this.s = myShadow(E, -2.0, 2.6, 0, 2.0);
        hussPuffs(E, this.k, 'huss3', {}, 0, 3); E.hussTimes('huss3').slice(0, 3).forEach(t0 => puff(E, this.s, t0 + 0.02, Object.assign({ size: 1.1, life: 0.8, spread: 3.5 }, INKP))); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.idle(t)); this.s.apply(E.A.idle(t, 0.5)); eyes(this.s, 'angry', t, false);
        E.camMove({ pos: [-2.0, 2.2, 21.0], look: [-2.0, 6.0, 3.5], fov: 54 }, { pos: [-2.0, 2.1, 19.8], look: [-2.0, 6.2, 3.5], fov: 54 }, lt / 1.03); } },
    { at: 'huss3@3', name: 'finale-wide', snow: 0,
      enter(E) { day(E); noonSun(E, -2, 4); this.k = noCast(E.human(KID, -2.0, 6.0, 0)); this.s = myShadow(E, -2.0, 2.6, 0, 2.0);
        this.p = [[-8.0, 2.0], [5.0, 1.0], [-7.0, 7.5], [5.5, 7.8]].map(([x, z], i) => { const r = faceTo(x, z, -2, 3), h = E.human(TOWNFOLK(i + 2), x, z, r), s = shade(E, TOWNFOLK(i + 2), x + 0.8, z + 0.6, r, {}); s.root.scale.setScalar(0.3); h.tiny = s; return h; });
        hussPuffs(E, this.k, 'huss3', {}, 3, 6); E.hussTimes('huss3').slice(3).forEach(t0 => puff(E, this.s, t0 + 0.02, Object.assign({ size: 1.1, life: 0.8, spread: 3.5 }, INKP))); },
      update(E, lt, t) { this.k.setExpr('huss').apply(flex(t)); this.s.apply(flex(t, 0.3)); bigArms(this.s, 0.6); eyes(this.s, 'angry', t, false);
        this.p.forEach((h, i) => { h.setExpr('wow').apply(Object.assign(E.A.idle(t, i), { headX: -20 })); h.tiny.apply(Object.assign(E.A.idle(t, i), { headX: -25 })); eyes(h.tiny, 'wide', t); });
        E.camMove({ pos: [2.5, 2.8, 22.0], look: [-2.0, 5.2, 3.5], fov: 52 }, { pos: [6.0, 10.5, 28.0], look: [-2.0, 4.6, 3.5], fov: 52 }, lt / 1.54, easeInOut); } },
  ];
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'peel', offset: 0.12 }, { at: 'hook@5', sfx: 'whoosh', offset: -0.05 },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'crickets', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'mail', sfx: 'whoosh', offset: 0.05 }, { at: 'mail@8', sfx: 'whoosh' }, { at: 'mail@8', sfx: 'plops', offset: 0.1 },
  { at: 'grandma', sfx: 'snore', offset: 0.1 }, { at: 'grandma@5', sfx: 'sparkle' },
  { at: 'mayor@4', sfx: 'cheer' }, { at: 'mayor@4', sfx: 'sparkle', offset: 0.05 }, { at: 'mayor@5', sfx: 'snore', offset: 0.15 },
  { at: 'club', music: 'night' }, { at: 'club@7', sfx: 'door' }, { at: 'club@11', music: 'party' },
  { at: 'except2', music: 'duck' }, { at: 'except2', sfx: 'crickets', offset: 0.05 },
  { at: 'wall', music: 'night' }, { at: 'wall@6', sfx: 'whoosh', offset: 0.35 },
  { at: 'patrick', music: 'intro' }, { at: 'patrick@6', sfx: 'whoosh', offset: -0.38 }, { at: 'patrick@6', sfx: 'whoosh', offset: 0.1 }, { at: 'patrick@6', sfx: 'cheer', offset: 0.55 },
  { at: 'bully', sfx: 'scratch', offset: -0.05 }, { at: 'train', sfx: 'whoosh', offset: -0.05 },
  { at: 'partying', music: 'party' }, { at: 'partying@7', music: 'muffled' }, { at: 'partying@11', sfx: 'bell', offset: 0.1 },
  { at: 'nye', music: 'musicbox' }, { at: 'nye', sfx: 'jingle', offset: 0.1 }, { at: 'nye@5', music: 'party' },
  { at: 'fireworks', music: 'stop' }, { at: 'fireworks@1', sfx: 'bell', offset: 0.06 }, { at: 'fireworks@3', sfx: 'whistle' },
  { at: 'fireworks@6', sfx: 'boom' }, { at: 'fireworks@6', sfx: 'crackle', offset: 0.05 }, { at: 'fireworks@6', sfx: 'cheer', offset: 0.1 },
  { at: 'fireworks@7', music: 'tension' }, { at: 'fireworks@7', sfx: 'freeze' }, { at: 'fireworks@14', sfx: 'zap', offset: -0.3 },
  { at: 'lost', sfx: 'gasp', offset: 0.1 }, { at: 'mayorq', sfx: 'panic', offset: 0.1 },
  { at: 'peeled', music: 'night' }, { at: 'peeled@4', sfx: 'peel', offset: -0.15 },
  { at: 'breath', sfx: 'whoosh' }, { at: 'breath@5', sfx: 'inhale' }, { at: 'breath@5', music: 'riser' },
  { at: 'almost', music: 'duck' }, { at: 'almost@0', sfx: 'gasp', offset: 0.05 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.2 }, { at: 'bighuss', sfx: 'powerdown', offset: 0.35 },
  { at: 'back', sfx: 'drip', offset: 0.65 }, { at: 'back@4', music: 'triumph' }, { at: 'back@4', sfx: 'plops', offset: -0.1 }, { at: 'back@4', sfx: 'cheer', offset: 0.35 },
  { at: 'copy', sfx: 'whoosh' }, { at: 'copy@9', sfx: 'sparkle' }, { at: 'copy@9', sfx: 'cheer', offset: 0.1 },
  { at: 'elected@3', sfx: 'plops', offset: -0.1 }, { at: 'elected@4', sfx: 'cheer' }, { at: 'elected@4', sfx: 'sparkle' },
  { at: 'noon', music: 'musicbox' }, { at: 'noon@2', sfx: 'bell' }, { at: 'noon@3', sfx: 'birds' },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'crickets', offset: 0.05 },
  { at: 'huss3', music: 'finale' },
];
