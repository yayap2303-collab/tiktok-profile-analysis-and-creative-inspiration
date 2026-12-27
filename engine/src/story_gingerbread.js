// "In this town, every gingerbread man runs away. Except mine."  (Christmas Eve at the frozen river)
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, labelTex, canvasTex, texMat, clamp, lerp, smooth, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const BULLY = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'short', hairColor: '#3b2a1e', shoes: '#3b2a1e' };
const SANTA = { name: 'santa', skin: '#f5d0b5', shirt: '#d62828', style: 'puffer', pants: '#d62828', shoes: '#1d1d1d', hat: 'beanie', beanie: '#d62828', pompom: '#ffffff', hairColor: '#f4f4f4', face: { mustache: true }, mittens: '#1d1d1d' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });

const H = Math.PI / 2, YEL = '#ffe14a', GOLD = '#ffc93c';
const EARS = { armLx: -150, armRx: -150, armLz: 52, armRz: -52, headZ: 0 };  // hands over ears

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const hz = E.town.homeZ, pz = E.town.partyZ, PR = E.party.root.position;
  const YK = [-12.6, hz + 1.7];             // kid's spot in the yard (faces +x)
  const KV = [-12.1, hz + 3.7];             // the cookie's crates, next to him
  const GM = [-12.9, hz - 1.6];             // grandma's spot
  const TR = [-9.5, 61.5];                  // town Christmas tree, in front of the hall (hall at z=75)
  const SQ = V(1.5, 0, 60);                 // middle of the town square
  const POD = [5.5, 65.5];                  // the cookie's campaign stage
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s;
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR[0], 0, TR[1]); E.town.root.add(tree);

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
    E.hemi.intensity = lerp(0.2, 0.75, k); E.sun.intensity = lerp(0.12, 0.75, k); E.amb.intensity = lerp(0.07, 0.25, k); partyLights(E, k); };
  const porch = (E, i = 0, y = 6.2) => { E.points[i].position.set(-14.8, y, hz + 0.4); E.points[i].color.set('#ffd9a0'); E.points[i].intensity = 26; E.points[i].distance = 22; };
  const warm = (E, i, pos, k = 18, d = 14, c = '#ffcf7a') => { E.points[i].position.copy(pos); E.points[i].color.set(c); E.points[i].intensity = k; E.points[i].distance = d; };
  const square = (E, k = 1) => { night(E, k); warm(E, 0, V(1, 9, 62), 60, 40, '#ffd9a0'); warm(E, 1, V(TR[0] + 2, 6, TR[1] - 4), 30, 18, '#ffcf7a'); };
  const MOON0 = E.town.moon.position.clone();
  const moonAt = (E, from, to, lift = 0, dist = 260) => { const d = to.clone().sub(from).normalize(); E.town.moon.position.copy(from).addScaledVector(d, dist); E.town.moon.position.y += lift; };
  const moonReset = (E) => E.town.moon.position.copy(MOON0);

  // ---------------- fx helpers ----------------
  const puff = (E, ch, t0, o = {}) => E.breath(t0, E.mouthPos(ch), E.facing(ch).applyAxisAngle(V(0, 1, 0), o.turn || 0).add(V(0, o.up ?? 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, o));
  const sparks = (E, t0, pos, n = 7, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t0; E.breath(t0 + (i % 3) * 0.025, pos, V(Math.cos(a), 0.55 + Math.sin(a * 1.7) * 0.5, Math.sin(a)), Object.assign({ size: 0.15, life: 0.5, spread: 1.5, rise: 0.4, color: YEL, opacity: 0.95, glow: 1.6, n: 1 }, o)); } };
  const money = (E, t0, pos, n = 14) => { for (let i = 0; i < n; i++) { const a = i * 2.39996; E.breath(t0 + i * 0.04, pos.clone().add(V(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4)), V(Math.cos(a) * 0.2, -1, Math.sin(a) * 0.2), { size: 0.26, life: 1.2, spread: 0.4, rise: -1.4, color: '#4cc46a', opacity: 1, n: 1 }); } };
  const glowTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,140,0.95)'); g.addColorStop(0.45, 'rgba(255,215,60,0.45)'); g.addColorStop(1, 'rgba(255,200,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const glow = (E, s = 4) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const sprite = (E, tex, w, h) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); sp.scale.set(w, h, 1); sp.renderOrder = 11; return E.add(sp); };
  // speech bubbles (cached textures; width follows the text)
  const btex = {}, bw = (txt) => Math.max(256, 70 + txt.length * 60);
  const bubTex = (txt, fg = '#16161d') => btex[txt + fg] || (btex[txt + fg] = labelTex(txt, { w: bw(txt), h: 128, bg: '#ffffff', fg, font: '900 84px "TikTok Sans", sans-serif', border: fg, radius: 44 }));
  const bubble = (E, txt, h = 0.6, fg) => { const sp = sprite(E, bubTex(txt, fg), h * bw(txt) / 128, h); sp.userData.h = h; sp.userData.txt = txt; sp.visible = false; return sp; };
  const setBub = (sp, txt, fg) => { if (sp.userData.txt !== txt) { sp.material.map = bubTex(txt, fg); sp.material.needsUpdate = true; sp.userData.txt = txt; } };
  const popBub = (sp, t, t0, pos, t1 = 1e9) => { const k = clamp((t - t0) / 0.16); sp.visible = k > 0 && t < t1; if (!sp.visible) return; const s = 0.4 + 0.6 * backOut(k), h = sp.userData.h;
    sp.scale.set(h * bw(sp.userData.txt) / 128 * s, h * s, 1); if (pos) sp.position.copy(pos); };
  // one pet that never shuts up: cycles through its words
  const yap = (sp, t, words, ph = 0, rate = 0.5) => { const j = Math.floor((t + ph) / rate); setBub(sp, words[((j % words.length) + words.length) % words.length]); const k = clamp(((t + ph) % rate) / 0.1);
    const s = 0.55 + 0.45 * backOut(k), h = sp.userData.h; sp.scale.set(h * bw(sp.userData.txt) / 128 * s, h * s, 1); sp.visible = true; };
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

  // ---------------- pets ----------------
  const eyeW = mat('#ffffff'), eyeB = mat('#111111');  const petEyes = (parent, x, y, z, r = 0.09) => [-1, 1].map(s => { const w = mesh(sphere(r, 14, 10), eyeW); w.position.set(s * x, y, z); parent.add(w);
    const p = mesh(sphere(r * 0.55, 10, 8), eyeB); p.position.set(s * x, y - r * 0.2, z + r * 0.62); parent.add(p); p.userData.o = p.position.clone(); return p; });
  const crate = (E, x, z) => { const g = new T.Group(); g.position.set(x, 0, z); const c = mesh(rbox(1.15, 0.8, 1.15, 0.05), mat('#a8743f')); c.position.y = 0.4; g.add(c);
    for (const y of [0.18, 0.62]) { const s = mesh(box(1.19, 0.08, 1.19), mat('#7d5229')); s.position.y = y; g.add(s); }
    const cu = mesh(rbox(1.0, 0.16, 1.0, 0.07), mat('#d63a3a')); cu.position.y = 0.86; g.add(cu); E.add(g); return g; };
  const whiteM = mat('#ffffff');

  // ---------------- gingerbread people ----------------
  const GS = 0.36;                                  // a person is ~5.2 tall, a cookie ~1.9
  const GINGER = { skin: '#b8692e', shirt: '#b8692e', style: 'plain', pants: '#b8692e', shoes: '#b8692e', hair: null, scale: GS };
  const STALE = { skin: '#8f877d', shirt: '#8f877d', pants: '#8f877d', shoes: '#8f877d' };
  const icing = (h) => { for (const y of [0.4, -0.15]) { const b = mesh(sphere(0.17, 10, 8), whiteM); b.position.set(0, y, 0.52); h.torso.add(b); }
    for (const a of [h.armL, h.armR]) { const r = mesh(torus(0.53, 0.08, 6, 16), whiteM); r.rotation.x = H; r.position.y = -1.05; a.add(r); }
    for (const l of [h.legL, h.legR]) { const r = mesh(torus(0.53, 0.08, 6, 16), whiteM); r.rotation.x = H; r.position.y = -1.45; l.add(r); } };
  const ginger = (E, x, z, rot = 0, o = {}) => { const h = E.human(Object.assign({}, GINGER, o), x, z, rot); icing(h); h.setExpr(o.expr || 'happy'); return h; };
  const MINE = { scarf: '#2fae62', expr: 'unimpressed' };
  const mine = (E, x, z, rot = 0, o = {}) => ginger(E, x, z, rot, Object.assign({}, MINE, o));
  const PARK = { hat: 'cap', capColor: '#e23b3b', expr: 'joy' };      // grandma's parkour cookie (red cap)
  const bibTex = (n) => labelTex(String(n), { w: 160, h: 120, bg: '#ffffff', fg: '#16161d', font: '900 84px "TikTok Sans", sans-serif', radius: 10 });
  const bib = (h, n) => { const b = new T.Mesh(new T.PlaneGeometry(1.2, 0.9), texMat(bibTex(n))); b.position.set(0, 0.1, 0.53); h.torso.add(b); return b; };
  // runners: [h, x0, z0, speed, phase]; dir = facing angle
  const runners = (E, spots, dir, o = {}) => spots.map(([x, z, sp], i) => { const h = ginger(E, x, z, dir, o); if (o.bibs) bib(h, 7 + i * 13); return { h, x, z, sp: sp || 5.5, ph: i * 0.23 }; });
  const runAll = (rs, t, lt, dir, k = 1.5) => rs.forEach(r => { const d = lt * r.sp; r.h.place(r.x + Math.sin(dir) * d, 0, r.z + Math.cos(dir) * d, dir); r.h.apply(E.A.run(t * k, r.ph)); });
  const flipPose = (k) => { const s = Math.sin(k * Math.PI); return { lean: -360 * k, legLx: -80 * s, legRx: -80 * s, armLx: -150 * s, armRx: -150 * s, bob: -0.3 * s }; };
  const inflate = (h, k) => h.body.scale.set(1 + 0.4 * k, 1 + 0.22 * k, 1 + 0.4 * k);

  // ---------------- the fox ----------------
  const foxO = mat('#e8742a'), foxW = mat('#fff4e6'), foxB = mat('#2b2018'), tongueM = mat('#ff6f91');
  const fox = (E, s = 1) => { const g = new T.Group(); const body = new T.Group(); g.add(body);
    const tor = mesh(rbox(0.8, 0.72, 1.6, 0.18), foxO); tor.position.y = 0.98; body.add(tor);
    const chest = mesh(rbox(0.6, 0.5, 0.22, 0.08), foxW); chest.position.set(0, 0.95, 0.78); body.add(chest);
    const legs = [[-0.25, 0.55], [0.25, 0.55], [-0.25, -0.55], [0.25, -0.55]].map(([x, z]) => { const lg = new T.Group(); lg.position.set(x, 0.66, z); const l = mesh(rbox(0.2, 0.66, 0.2, 0.06), foxB); l.position.y = -0.33; lg.add(l); body.add(lg); return lg; });
    const tail = new T.Group(); tail.position.set(0, 1.1, -0.8); const tm = mesh(sphere(0.34, 14, 10), foxO); tm.scale.set(0.85, 0.85, 2.3); tm.position.z = -0.72; tail.add(tm);
    const tip = mesh(sphere(0.24, 12, 8), foxW); tip.scale.set(1, 1, 1.4); tip.position.z = -1.45; tail.add(tip); tail.rotation.x = -0.35; body.add(tail);
    const head = new T.Group(); head.position.set(0, 1.55, 0.88); body.add(head);
    head.add(mesh(rbox(0.74, 0.64, 0.64, 0.16), foxO));
    const sn = mesh(cone(0.24, 0.55, 4), foxW); sn.rotation.x = H; sn.rotation.y = Math.PI / 4; sn.position.set(0, -0.12, 0.55); head.add(sn);
    const nose = mesh(sphere(0.07, 10, 8), foxB); nose.position.set(0, -0.12, 0.83); head.add(nose);
    const tongue = mesh(rbox(0.14, 0.04, 0.26, 0.02), tongueM); tongue.position.set(0.04, -0.26, 0.5); tongue.visible = false; head.add(tongue);
    for (const sx of [-1, 1]) { const e = mesh(cone(0.17, 0.42, 4), foxO); e.position.set(sx * 0.24, 0.48, -0.02); e.rotation.y = Math.PI / 4; head.add(e); const et = mesh(cone(0.07, 0.16, 4), foxB); et.position.set(sx * 0.24, 0.64, -0.02); et.rotation.y = Math.PI / 4; head.add(et); }
    const eyes = petEyes(head, 0.17, 0.1, 0.33, 0.08);
    const nap = mesh(cone(0.42, 0.62, 3), whiteM); nap.rotation.set(Math.PI, Math.PI / 6, 0); nap.scale.z = 0.25; nap.position.set(0, 1.2, 0.98); body.add(nap);
    g.scale.setScalar(s); E.add(g); g.userData = { body, head, tail, eyes, legs, nap, tongue }; return g; };
  const foxReset = (f) => { const u = f.userData; u.body.rotation.set(0, 0, 0); u.body.position.y = 0; u.legs.forEach(l => { l.rotation.x = 0; }); u.head.rotation.set(0, 0, 0); u.tail.rotation.x = -0.35; };
  const foxRun = (f, t, k = 1) => { const u = f.userData; foxReset(f); u.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 24 + (i % 2 ? 0 : Math.PI) + (i > 1 ? 0.6 : 0)) * 1.0 * k; }); u.body.position.y = Math.abs(Math.sin(t * 24)) * 0.2 * k; u.tail.rotation.x = -0.1 - Math.sin(t * 12) * 0.25 * k; u.head.rotation.x = 0.15; };
  const foxSit = (f, t = 0) => { const u = f.userData; foxReset(f); u.body.rotation.x = -0.42; u.body.position.y = 0.12; u.legs[2].rotation.x = 1.25; u.legs[3].rotation.x = 1.25; u.legs[0].rotation.x = 0.42; u.legs[1].rotation.x = 0.42;
    u.head.rotation.x = 0.42; u.tail.rotation.set(0.5, 0, Math.sin(t * 3) * 0.3); };
  const lick = (f, t, t0 = 0) => { const k = (t - t0) % 1.3; f.userData.tongue.visible = k > 0.15 && k < 0.6; f.userData.tongue.rotation.y = Math.sin(t * 12) * 0.5; };
  const foxHead = (f, dy = 0) => { f.updateMatrixWorld(true); const v = f.userData.head.getWorldPosition(V(0, 0, 0)); v.y += dy * f.scale.x; return v; };

  // ---------------- sets: kitchen, frozen river, jar, table, bakery, banners ----------------
  const tileTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#e9f2f4'; ctx.fillRect(0, 0, 256, 256); ctx.strokeStyle = '#b9ccd3'; ctx.lineWidth = 6; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 64, 0); ctx.lineTo(i * 64, 256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(256, i * 64); ctx.stroke(); } }, { repeat: [5, 3] });
  const checkTex = canvasTex(256, 256, (ctx) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { ctx.fillStyle = (x + y) % 2 ? '#2f3542' : '#f1f2f6'; ctx.fillRect(x * 64, y * 64, 64, 64); } }, { repeat: [4, 3] });
  const KIT = V(0, 0, 150), OV = V(0, 0, 148.4);   // kitchen centre; the oven stands free in the middle
  const kitchen = (E) => { const g = new T.Group(); g.position.copy(KIT); const nc = { cast: false };
    const fl = mesh(box(18, 0.2, 17), texMat(checkTex), nc); fl.position.set(0, -0.08, 1.2); g.add(fl);
    const bw = mesh(box(18, 10, 0.3), texMat(tileTex), nc); bw.position.set(0, 5, -6.5); g.add(bw);
    const fw = mesh(box(18, 10, 0.3), mat('#f3e6cf'), nc); fw.position.set(0, 5, 9.6); g.add(fw);
    for (const sx of [-1, 1]) { const sw = mesh(box(0.3, 10, 16.4), mat('#f3e6cf'), nc); sw.position.set(sx * 9, 5, 1.5); g.add(sw); }
    for (const sx of [-1, 1]) { const ct = mesh(rbox(4.6, 2.5, 1.9, 0.06), mat('#8a5a2b')); ct.position.set(sx * 5.8, 1.25, -5.4); g.add(ct); const cw = mesh(box(4.7, 0.14, 2.0), mat('#efe9dd')); cw.position.set(sx * 5.8, 2.56, -5.4); g.add(cw); }
    const wf = mesh(box(3.0, 2.4, 0.1), new T.MeshStandardMaterial({ color: '#16265a', emissive: '#1b2f6b', emissiveIntensity: 0.8 })); wf.position.set(0, 5.4, -6.3); g.add(wf);
    for (const [x, y] of [[0, 5.4], [0, 4.2], [0, 6.6]]) { const fr = mesh(box(3.2, 0.14, 0.16), whiteM); fr.position.set(x, y, -6.25); g.add(fr); }
    const frv = mesh(box(0.14, 2.5, 0.16), whiteM); frv.position.set(0, 5.4, -6.25); g.add(frv);
    E.add(g);
    const oven = new T.Group(); oven.position.copy(OV); E.add(oven);
    const ob = mesh(rbox(2.8, 2.9, 1.9, 0.1), mat('#dfe3e8', { roughness: 0.4 })); ob.position.y = 1.45; oven.add(ob);
    const winM = new T.MeshStandardMaterial({ color: '#3a1d0e', emissive: '#ff7a1a', emissiveIntensity: 0.7, roughness: 0.3 }); const win = mesh(box(1.9, 1.1, 0.06), winM); win.position.set(0, 1.25, 0.96); oven.add(win);
    const hd = mesh(box(2.0, 0.12, 0.14), mat('#9aa3ad')); hd.position.set(0, 2.1, 1.02); oven.add(hd);
    const top = mesh(box(2.8, 0.08, 1.9), mat('#2b2b33')); top.position.y = 2.94; oven.add(top);
    for (let i = 0; i < 4; i++) { const kb = mesh(cyl(0.12, 0.12, 0.12, 12), mat('#2b2b33')); kb.rotation.x = H; kb.position.set(-0.9 + i * 0.6, 2.62, 1.0); oven.add(kb); }
    const pot = mesh(cyl(0.5, 0.45, 0.6, 16), mat('#c0392b')); pot.position.set(0.6, 3.28, 0); oven.add(pot);
    return { g, oven, winM }; };
  const kitLights = (E, k = 1) => { E.setEnv('winter-night'); town(E, 0.6); E.hemi.intensity = 0.9; E.amb.intensity = 0.3; warm(E, 0, V(KIT.x + 2, 8.5, KIT.z + 3), 90 * k, 34, '#ffe6c0');
    warm(E, 1, V(OV.x, 1.3, OV.z + 1.8), 26 * k, 9, '#ff8a2a'); warm(E, 2, V(KIT.x - 5, 7, KIT.z - 2), 40 * k, 24, '#fff1d8'); E.focus(KIT.x, 0, KIT.z); };
  const RIV = V(0, 0, 104);                     // ice from z 99 to 109
  const iceM = new T.MeshStandardMaterial({ color: '#bfe6ff', roughness: 0.12, metalness: 0.05 });
  const IY = 0.12;
  const river = (E) => { const g = new T.Group(); g.position.copy(RIV);
    const ice = mesh(box(170, 0.12, 10), iceM, { cast: false }); ice.position.y = 0.06; g.add(ice);
    for (const sz of [-1, 1]) { const e = mesh(box(170, 0.24, 0.8), mat('#f4f8fd'), { cast: false }); e.position.set(0, 0.12, sz * 5.2); g.add(e); }
    const far = mesh(box(170, 0.6, 14), mat('#f4f8fd'), { cast: false }); far.position.set(0, 0.3, 12.4); g.add(far);
    const R = rng(11); for (let i = 0; i < 26; i++) { const p = new T.Group(); const s = 0.9 + R() * 0.7; for (let k = 0; k < 3; k++) { const c = mesh(cone(1.6 - k * 0.4, 2.0, 7), mat('#1f6b43')); c.position.y = 1.4 + k * 1.1; p.add(c); }
      const sn = mesh(cone(0.55, 0.7, 7), mat('#f4f8fd')); sn.position.y = 4.45; p.add(sn); p.scale.setScalar(s); p.position.set(-44 + i * 3.6 + R() * 2.5, 0.6, 9.5 + R() * 8 + (i % 3) * 2.5); g.add(p); }
    for (let i = 0; i < 7; i++) { const c = mesh(box(2 + R() * 3, 0.02, 0.06), mat('#8fb8d4')); c.position.set(-14 + i * 5, 0.13, -3 + R() * 6); c.rotation.y = R() * 2; g.add(c); }
    E.add(g); return g; };
  const riverLights = (E) => { night(E, 1); warm(E, 0, V(0, 10, RIV.z - 2), 70, 40, '#cfe0ff'); };
  const FX = V(3.0, 0.6, 110.6);                // the fox on the far bank (faces -z)
  const MS = V(0.6, IY, 103.4);                 // where mine stops on the ice, facing the fox
  const CROWD = [[-2.8, 102.6], [-1.8, 104.2], [-0.8, 101.4], [2.0, 101.6], [2.8, 103.8], [3.8, 101.0], [-2.2, 100.6], [4.4, 103.2], [-3.6, 104.0], [2.5, 100.3]];
  const cookieCrowd = (E, o = {}) => CROWD.map(([x, z], i) => { const h = ginger(E, x, z, 0, Object.assign({ expr: 'scared' }, o)); h.root.position.y = IY; h.root.lookAt(FX.x, IY, FX.z); h.ph = i * 0.37; return h; });
  const holeM = new T.MeshBasicMaterial({ color: '#0d2a45' });
  const jar = (E, x, y, z, s = 1) => { const g = new T.Group(); g.position.set(x, y, z); const gl = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 1.9, 24, 1, true), new T.MeshStandardMaterial({ color: '#d9f1ff', transparent: true, opacity: 0.35, roughness: 0.1, side: T.DoubleSide, depthWrite: false }));
    gl.position.y = 0.95; g.add(gl); const bt = mesh(cyl(0.9, 0.9, 0.06, 24), mat('#cfe8f5')); bt.position.y = 0.03; g.add(bt);
    const lid = mesh(cyl(0.95, 0.95, 0.22, 24), mat('#d63a3a')); lid.position.y = 2.0; g.add(lid); const kn = mesh(sphere(0.18, 10, 8), mat('#d63a3a')); kn.position.y = 2.2; g.add(kn);
    for (let i = 0; i < 5; i++) { const c = mesh(cyl(0.42, 0.42, 0.12, 14), mat('#c98a4a')); c.position.set((i % 2 - 0.5) * 0.5, 0.12 + i * 0.13, (i % 3 - 1) * 0.3); c.rotation.x = 0.3 * (i % 2 ? 1 : -1); g.add(c); }
    g.scale.setScalar(s); E.add(g); g.userData.top = y + 2.11 * s; return g; };
  const table = (E, x, z, w = 2.6, d = 1.6, hgt = 2.6) => { const g = new T.Group(); g.position.set(x, 0, z);
    const top = mesh(rbox(w, 0.18, d, 0.05), mat('#c08a4f')); top.position.y = hgt; g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mesh(box(0.14, hgt, 0.14), mat('#8a5a2b')); l.position.set(sx * (w / 2 - 0.15), hgt / 2, sz * (d / 2 - 0.15)); g.add(l); }
    g.userData.top = hgt + 0.09; return E.add(g); };
  const bakeryTex = labelTex('BAKERY', { w: 640, h: 170, bg: '#7a3b1d', fg: '#ffe2a8', font: '900 120px "TikTok Sans", sans-serif', border: '#ffe2a8', radius: 20 });
  const BKZ = 5;                                  // right-side house used as the bakery (front face x = 16.5)
  const bakery = (E) => { const s = new T.Mesh(new T.PlaneGeometry(5.2, 1.4), texMat(bakeryTex, { emissive: '#ffffff', emissiveMap: bakeryTex, emissiveIntensity: 0.55 })); s.position.set(16.38, 7.2, BKZ); s.rotation.y = -H; E.add(s);
    const bl = new T.Mesh(new T.PlaneGeometry(3.4, 0.92), texMat(bakeryTex, { emissive: '#ffffff', emissiveMap: bakeryTex, emissiveIntensity: 0.55, side: T.DoubleSide })); bl.position.set(14.4, 5.6, BKZ - 3.4); bl.rotation.y = Math.PI; E.add(bl);
    const arm = mesh(box(2.4, 0.1, 0.1), mat('#2b2b33')); arm.position.set(15.3, 6.15, BKZ - 3.4); E.add(arm);
    return s; };
  const marathonTex = labelTex('MARATHON', { w: 760, h: 160, bg: '#e23b3b', fg: '#ffffff', font: '900 116px "TikTok Sans", sans-serif', radius: 14 });
  const voteTex = labelTex('VOTE COOKIE', { w: 820, h: 170, bg: '#c0392b', fg: '#ffffff', font: '900 112px "TikTok Sans", sans-serif', radius: 16 });
  const banner = (E, tex, x, z, w = 6, hgt = 5.2, rot = 0) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
    for (const sx of [-1, 1]) { const p = mesh(cyl(0.1, 0.1, hgt, 8), mat('#d9d9d9')); p.position.set(sx * w / 2, hgt / 2, 0); g.add(p); }
    const b = new T.Mesh(new T.PlaneGeometry(w, w * 0.21), texMat(tex, { side: T.DoubleSide })); b.position.y = hgt - w * 0.105; g.add(b); E.add(g); return g; };
  const stage = (E) => { const g = new T.Group(); g.position.set(POD[0], 0, POD[1]); g.rotation.y = Math.PI + 0.25;
    const b = mesh(rbox(4.2, 1.1, 2.6, 0.08), mat('#7a4a22')); b.position.y = 0.55; g.add(b);
    const lec = mesh(rbox(1.3, 1.0, 0.7, 0.06), mat('#8e5a2e')); lec.position.set(0, 1.6, 0.75); g.add(lec);
    const sign = new T.Mesh(new T.PlaneGeometry(1.2, 0.25), texMat(voteTex)); sign.position.set(0, 1.75, 1.11); g.add(sign);
    for (const sx of [-1, 1]) { const pole = mesh(cyl(0.06, 0.06, 4.2, 8), mat('#d9d9d9')); pole.position.set(sx * 1.9, 2.1 + 1.1, -1.1); g.add(pole); }
    const ban = new T.Mesh(new T.PlaneGeometry(3.6, 0.75), texMat(voteTex)); ban.position.set(0, 4.6, -1.1); g.add(ban);
    const box1 = mesh(rbox(0.7, 0.5, 0.6, 0.04), mat('#5d4037')); box1.position.set(0, 1.35, 0.2); g.add(box1);
    E.add(g); g.userData.top = 1.6; return g; };
  const podSpot = () => V(POD[0], 1.6, POD[1]).add(V(Math.sin(Math.PI + 0.25), 0, Math.cos(Math.PI + 0.25)).multiplyScalar(-0.2));
  const yardKid = (E, k = 1) => { night(E, k); porch(E); E.focus(-12, 0, hz); return E.human(KID, YK[0], YK[1], H); };
  const two = (E, self, yaw = 76, dist = 10.6, y = 2.75, fov = 46) => { E.orbit(V(-12.35, y, hz + 2.7), yaw, 6, dist, { fov }); clearView(E, self, V(-12.35, 0, hz + 2.7)); };
  const CY = 1.74;                                  // top of the two stacked crates
  const mineOnCrate = (E, rot = H) => { crate(E, KV[0], KV[1]); const c2 = crate(E, KV[0], KV[1]); c2.position.y = 0.8; c2.rotation.y = 0.2; const m = mine(E, KV[0], KV[1], rot); m.root.position.y = CY; return m; };
  const BH = () => W('bighuss', 0);
  const ring = (E, tube = 0.012) => { const m = new T.Mesh(new T.TorusGeometry(1, tube, 8, 96), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    m.rotation.x = H; m.renderOrder = 10; E.add(m); return m; };
  const summer = (E) => { E.setEnv('summer-day'); town(E, 0, 1); E.hemi.intensity = 1.55; E.sun.intensity = 2.8; E.amb.intensity = 0.25; };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const between = (c, a, b, k = 0.5) => { const da = a.clone().sub(c).normalize(), db = b.clone().sub(c).normalize(); return c.clone().add(da.multiplyScalar(1 - k).add(db.multiplyScalar(k)).normalize().multiplyScalar(10)); };
  const hideNear = (list, p, r = 2.0) => list.forEach(h => { if (Math.hypot(h.root.position.x - p.x, h.root.position.z - p.z) < r) h.root.visible = false; });
  const KIDS = Object.assign({}, KID, { style: 'plain', hat: null, hair: 'spiky', hairColor: '#3b2a1e', scarf: null, mittens: null, shortSleeves: true });   // july
  const CR6 = [[2.6, 62.8], [3.3, 61.2], [2.2, 60.0], [7.9, 62.4], [8.6, 60.9], [8.1, 59.6]];
  const crowd6 = (E) => CR6.map(([x, z], i) => { const h = ginger(E, x, z, 0, { expr: 'joy' }); h.root.lookAt(POD[0], 0, POD[1]); h.ph = i * 0.3; return h; });
  const foxAt = (E) => { const f = fox(E, 1.25); f.position.copy(FX); f.rotation.y = Math.PI; return f; };
  const MR = 0.32;                                   // mine faces the fox from MS
  const mineIce = (E) => { const m = mine(E, MS.x, MS.z, MR); m.root.position.y = IY; return m; };
  const lap = (a, h, rx, rz, w) => { const s = Math.sign(w) || 1; h.place(OV.x + Math.cos(a) * rx, 0, OV.z + Math.sin(a) * rz, Math.atan2(-Math.sin(a) * rx * s, Math.cos(a) * rz * s)); };
  const staleRow = (E, top, skip = -1) => [0, 1, 2, 3, 4].filter(i => i !== skip).map(i => { const h = ginger(E, -13.2 + i * 0.8, hz - 1.2, 0, Object.assign({ scale: 0.2, expr: 'neutral' }, STALE));
    h.root.rotation.x = -H; h.root.position.set(-13.2 + i * 0.8, top + 0.1, hz - 1.2 + 0.52); h.apply({ armLz: -14, armRz: 14 }); return h; });

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook-run', snow: 0.5,
      enter(E) { night(E); const R = rng(31), sp = [[0.2, -1.5, 4.6], [-1.3, -3.0, 5.0], [1.6, -4.5, 5.2], [-0.4, -6.0, 5.4]]; for (let i = 0; i < 14; i++) sp.push([-3.6 + R() * 7.2, -16 + R() * 11, 5.2 + R() * 1.4]); this.r = runners(E, sp, 0); E.focus(0, 0, 4); },
      update(E, lt, t) { runAll(this.r, t, lt, 0); E.camMove({ pos: [0.6, 1.2, 13.0], look: [0, 1.5, 0], fov: 48 }, { pos: [0.6, 1.3, 15.0], look: [0, 1.5, 2], fov: 48 }, lt / 2.3); } },
    { at: 'except1', name: 'except', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.m = mineOnCrate(E); },
      update(E, lt, t) { this.k.setExpr('neutral').apply(E.A.idle(t)); this.m.apply(E.A.idle(t, 1)); two(E, this, 74, lerp(10.6, 10.0, lt / 0.8)); },
      leave() { unclear(this); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.5,
      enter(E) { this.k = yardKid(E); this.m = mineOnCrate(E); E.hussTimes('huss1').forEach((t0, i) => puff(E, this.k, t0, { turn: (i - 1) * 0.5 })); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.idle(t)); this.m.apply(E.A.idle(t, 1)); two(E, this, 90, lerp(9.6, 8.6, lt / 0.85), 2.6); },
      leave() { unclear(this); } },
    // ================= EVERYONE ELSE'S COOKIES =================
    { at: 'baker', name: 'baker-door', snow: 0.4,
      enter(E) { night(E); bakery(E); warm(E, 0, V(13.0, 5.5, BKZ - 1), 40, 16); this.b = E.human(BAKER, 14.3, BKZ - 1.0, -H - 0.6);
        this.r = runners(E, [[12.4, BKZ + 0.5, 4.6], [11.4, BKZ + 2.4, 4.9], [12.6, BKZ + 4.2, 4.7], [11.2, BKZ + 6.2, 5.0], [12.2, BKZ + 8.0, 4.8], [11.6, BKZ + 10, 5.1]], Math.PI, { bibs: true }); E.focus(12, 0, BKZ); },
      update(E, lt, t) { this.b.setExpr('joy').apply(E.A.cheer(t)); runAll(this.r, t, lt, Math.PI);
        E.camMove({ pos: [3.5, 3.0, BKZ - 6.5], look: [14.5, 5.0, BKZ - 0.8], fov: 52 }, { pos: [4.1, 2.9, BKZ - 5.9], look: [14.5, 4.9, BKZ - 0.6], fov: 52 }, lt / 1.85); clearView(E, this, V(13, 0, BKZ + 1)); },
      leave() { unclear(this); } },
    { at: 'baker@7', name: 'marathon', snow: 0.4,
      enter(E) { night(E); banner(E, marathonTex, 0.3, -1.0, 4.4, 3.9, Math.PI); this.r = runners(E, [[-1.6, 2.6, 6.0], [-0.4, 4.6, 6.3], [1.0, 1.4, 5.8], [2.2, 3.6, 6.1], [0.4, 7.0, 6.4], [-1.4, 8.4, 6.0], [1.8, 9.4, 6.2]], Math.PI, { bibs: true }); E.focus(0, 0, -2); },
      update(E, lt, t) { runAll(this.r, t, lt, Math.PI); E.camMove({ pos: [0.5, 1.1, -8.6], look: [0.3, 2.3, 1], fov: 52 }, { pos: [0.5, 1.05, -8.0], look: [0.3, 2.3, 1], fov: 52 }, lt / 0.71); } },
    { at: 'grandma', name: 'jar-parkour', snow: 0.3,
      enter(E) { night(E); porch(E); this.tb = table(E, -11.6, hz - 1.2, 3.0, 1.6, 2.3); this.top = this.tb.userData.top;
        this.j = jar(E, -12.2, this.top, hz - 1.2, 0.62); this.a = ginger(E, -12.2, hz - 1.2, 2.6, Object.assign({ scale: 0.2 }, PARK)); this.b = ginger(E, -10.4, hz - 1.0, -H, { scale: 0.2, expr: 'joy' });
        this.g = E.human(GRANDMA, -14.2, hz + 0.9, 2.5); E.focus(-12, 0, hz - 1); },
      update(E, lt, t) { const top = this.top, jt = this.j.userData.top; this.g.setExpr('joy').apply(E.A.cheer(t));
        const ta = W('grandma', 2) - 0.1, ka = clamp((t - ta) / 0.62); this.a.place(lerp(-12.2, -11.2, ka), lerp(jt, top, ka) + Math.sin(ka * Math.PI) * 0.9, hz - 1.2 - ka * 0.3, 2.6);
        this.a.apply(ka > 0 && ka < 1 ? flipPose(easeInOut(ka)) : ka >= 1 ? E.A.cheer(t) : E.A.idle(t));
        const t0 = W('grandma', 0), tb = W('grandma', 5) - 0.35, kb = clamp((t - tb) / 0.5), run = clamp((t - t0) / (tb - t0));
        if (kb <= 0) { this.b.place(lerp(-10.4, -11.5, run), top, hz - 1.0, -H); this.b.apply(E.A.run(t * 1.5)); }
        else { this.b.place(lerp(-11.5, -12.2, kb), lerp(top, jt, kb) + Math.sin(kb * Math.PI) * 0.8, lerp(hz - 1.0, hz - 1.2, kb), -H + kb * 2.2); this.b.apply(kb < 1 ? { armLx: -160, armRx: -160, legLx: -60, legRx: -20 } : E.A.cheer(t, 0.4)); }
        E.camMove({ pos: [-9.2, 4.4, hz - 6.4], look: [-12.0, 3.5, hz - 0.6], fov: 44 }, { pos: [-9.6, 4.2, hz - 5.8], look: [-12.0, 3.4, hz - 0.6], fov: 44 }, lt / 2.0); clearView(E, this, V(-11.8, 0, hz - 1.2)); },
      leave() { unclear(this); } },
    { at: 'mayor', name: 'campaign', snow: 0.4,
      enter(E) { square(E); stage(E); this.c = ginger(E, POD[0], POD[1], Math.PI + 0.25, { expr: 'joy' }); this.c.root.position.y = 1.6; this.cr = crowd6(E); E.focus(5, 0, 62); },
      update(E, lt, t) { this.c.apply(E.A.wave(t)); this.cr.forEach(h => h.apply(E.A.cheer(t, h.ph)));
        E.camMove({ pos: [4.6, 4.0, 56.4], look: [5.3, 2.9, 64.6], fov: 46 }, { pos: [4.7, 3.8, 57.4], look: [5.3, 2.9, 64.6], fov: 46 }, lt / 1.2); } },
    { at: 'mayor@5', name: 'cookie-mayor', snow: 0.4,
      enter(E) { square(E); stage(E); this.c = ginger(E, POD[0], POD[1], Math.PI + 0.25, { hat: 'tophat', sash: '#c0392b', expr: 'smirk' }); this.c.root.position.y = 1.6; this.cr = crowd6(E);
        this.m = E.human(MAYOR, POD[0] - 2.7, POD[1] + 0.2, H); this.t0 = W('mayor', 5); sparks(E, this.t0 + 0.05, V(POD[0], 3.6, POD[1] - 0.4), 12, { color: GOLD }); E.focus(5, 0, 62); },
      update(E, lt, t) { this.c.apply(E.A.wave(t)); this.cr.forEach(h => h.apply(E.A.cheer(t, h.ph))); const s = t > this.t0 + 0.6;
        this.m.place(POD[0] - 2.7, 0, POD[1] + 0.2, s ? lerp(H, Math.PI - 0.2, smooth(clamp((t - this.t0 - 0.6) / 0.3))) : H); this.m.setExpr(s ? 'unimpressed' : 'shocked').apply(s ? E.A.shrug(t) : E.A.idle(t));
        E.camMove({ pos: [4.2, 4.0, 54.8], look: [4.3, 3.2, 65.0], fov: 46 }, { pos: [4.2, 3.9, 55.8], look: [4.3, 3.2, 65.0], fov: 46 }, lt / 1.43); } },
    // ================= MINE =================
    { at: 'mine', name: 'my-cookie', snow: 0.3,
      enter(E) { this.k = yardKid(E); this.m = mineOnCrate(E); },
      update(E, lt, t) { this.k.setExpr('happy').apply(E.A.idle(t)); const k = smooth(clamp((t - W('mine', 2)) / 0.5)); this.m.apply(Object.assign(E.A.idle(t, 1), { headY: -18 * k, headX: 5 * k }));
        E.orbit(V(KV[0], CY + 1.15, KV[1]), lerp(102, 96, lt), 4, lerp(4.6, 4.1, lt), { fov: 40 }); clearView(E, this, V(KV[0], 0, KV[1])); },
      leave() { unclear(this); } },
    { at: 'mine2', name: 'slowly', snow: 0.3,
      enter(E) { night(E); porch(E); this.m = mine(E, -8.6, hz + 2.6, Math.PI); this.k = E.human(KID, -8.8, hz + 6.4, Math.PI); E.focus(-8, 0, hz); },
      update(E, lt, t) { const z = hz + 2.6 - lt * 0.42; this.m.place(-8.6, 0, z, Math.PI); this.m.apply(E.A.walk(t, 0, 0.35));
        this.k.setExpr('unimpressed').apply(Object.assign(E.A.idle(t), { armLx: -50, armRx: -50, armLz: 40, armRz: -40, legRx: Math.max(0, Math.sin(t * 9)) * -12 }));
        E.camMove({ pos: [-7.2, 1.0, hz - 3.6], look: [-8.7, 2.3, hz + 4.0], fov: 46 }, { pos: [-7.3, 1.0, hz - 3.2], look: [-8.7, 2.3, hz + 4.0], fov: 46 }, lt / 2.0); clearView(E, this, V(-8.6, 0, hz + 2.4)); },
      leave() { unclear(this); } },
    // ================= THE NIGHTLY RACE =================
    { at: 'race', name: 'race-street', snow: 0.4,
      enter(E) { night(E); bakery(E); warm(E, 0, V(13.0, 5.5, BKZ - 1), 40, 16); const R = rng(5), sp = [];
        for (let i = 0; i < 24; i++) sp.push([-3.5 + R() * 8, -37 + R() * 22, 6 + R() * 1.4]); this.r = runners(E, sp, 0.1); E.focus(2, 0, -20); },
      update(E, lt, t) { runAll(this.r, t, lt, 0.1); E.camMove({ pos: [-0.5, 1.4, -40], look: [5, 2.6, 0], fov: 46 }, { pos: [0.0, 1.6, -31], look: [6, 2.8, 5], fov: 46 }, lt / 2.24); clearView(E, this, V(4, 0, -10)); },
      leave() { unclear(this); } },
    { at: 'race@8', name: 'race-aerial', snow: 0.3,
      enter(E) { night(E); bakery(E); warm(E, 0, V(13.0, 5.5, BKZ - 1), 40, 16); const R = rng(8), sp = [];
        for (let i = 0; i < 36; i++) sp.push([-5 + R() * 10, -50 + R() * 44, 6 + R() * 1.5]); this.r = runners(E, sp, 0.05);
        this.s = []; for (let i = 0; i < 8; i++) { const side = i % 2 ? 1 : -1; this.s.push({ h: ginger(E, side * 13.5, -40 + i * 6, -side * H), side, z: -40 + i * 6 }); } E.focus(0, 0, -20); },
      update(E, lt, t) { runAll(this.r, t, lt, 0.05); this.s.forEach((s, i) => { s.h.place(s.side * (13.5 - lt * 6), 0, s.z, -s.side * H); s.h.apply(E.A.run(t * 1.5, i * 0.3)); });
        E.camMove({ pos: [-9, 17, -46], look: [3, 0, -12], fov: 50 }, { pos: [-8, 18.5, -43], look: [3, 0, -10], fov: 50 }, lt / 1.2); } },
    { at: 'race@12', name: 'except-race', snow: 0.3,
      enter(E) { night(E); this.m = mine(E, -3.0, 0, Math.PI); this.r = runners(E, [[-4.2, -4.0, 9], [-1.9, -2.5, 9.5], [-4.0, -7.5, 9.2], [-1.8, -6.0, 9.8], [-4.3, -10.5, 9.0], [-1.7, -9.5, 9.4], [-4.1, -1.0, 10]], 0); E.focus(-3, 0, 0); },
      update(E, lt, t) { runAll(this.r, t, lt, 0, 1.9); this.m.apply(Object.assign(E.A.idle(t), { headY: Math.sin(t * 3) * 8 })); E.cam([-3.0, 1.5, -9.0], [-3.0, 1.1, 0], { fov: 30 }); } },
    { at: 'bully', name: 'bully', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.m = mineOnCrate(E); this.b = E.human(BULLY, -8.4, hz + 2.2, -H - 0.15); },
      update(E, lt, t) { E.talk(this.b, 'bully', t, 'laugh'); this.b.apply(E.A.laughPoint(t)); this.k.setExpr('unimpressed').apply(E.A.idle(t)); this.m.apply(E.A.idle(t, 1));
        E.camMove({ pos: [-15.6, 3.6, hz + 6.2], look: [-8.4, 3.4, hz + 2.0], fov: 46 }, { pos: [-15.3, 3.6, hz + 5.9], look: [-8.4, 3.4, hz + 2.0], fov: 45 }, lt / 1.06); clearView(E, this, V(-8.4, 0, hz + 2.0)); },
      leave() { unclear(this); } },
    // ================= THE OVEN =================
    { at: 'stares', name: 'kitchen-still', snow: 0,
      enter(E) { kitchen(E); kitLights(E); this.m = mine(E, OV.x + 0.3, OV.z + 2.9, Math.PI); this.k = E.human(KID, OV.x - 2.1, OV.z + 2.3, 0.5); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.run(t * 0.9)); this.m.apply(E.A.idle(t));
        E.camMove({ pos: [OV.x + 2.0, 3.2, OV.z + 10.6], look: [OV.x - 0.6, 2.5, OV.z + 2.0], fov: 48 }, { pos: [OV.x + 1.8, 3.1, OV.z + 9.9], look: [OV.x - 0.6, 2.5, OV.z + 2.0], fov: 48 }, lt / 0.72); } },
    { at: 'stares@3', name: 'no-jump', snow: 0,
      enter(E) { kitchen(E); kitLights(E); this.m = mine(E, OV.x + 0.3, OV.z + 2.9, Math.PI); this.k = E.human(KID, OV.x - 0.9, OV.z + 6.4, Math.PI); E.points[1].intensity = 3; E.points[2].intensity = 12; E.points[0].intensity = 55; },
      update(E, lt, t) { this.k.setExpr('joy').apply(E.A.jumpjack(t)); this.k.root.position.y = Math.abs(Math.sin(t * 9)) * 0.35; this.m.apply(E.A.idle(t));
        E.cam([OV.x + 0.3, 1.35, OV.z + 1.25], [OV.x - 0.1, 2.4, OV.z + 6.2], { fov: 60 }); } },
    { at: 'stares@6', name: 'oven-stare', snow: 0,
      enter(E) { kitchen(E); kitLights(E); this.m = mine(E, OV.x + 0.3, OV.z + 2.9, Math.PI); },
      update(E, lt, t) { this.m.apply(E.A.idle(t)); const k = easeInOut(clamp(lt / 1.22));
        E.cam([OV.x + lerp(1.7, 1.2, k), lerp(2.0, 1.85, k), OV.z + lerp(7.8, 6.6, k)], [OV.x + 0.1, 1.25, OV.z + 0.9], { fov: 40 }); } },
    // ================= TRAINING =================
    { at: 'train', name: 'training', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.k.place(-12.9, 0, hz - 2.0, 0); this.m = mineOnCrate(E); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.pushup(t * 1.5)); this.m.apply(Object.assign(E.A.idle(t, 1), { headY: 45, headX: 10 }));
        E.orbit(V(-12.5, 1.9, hz + 1.4), 88, 16, 12.0, { fov: 50 }); clearView(E, this, V(-12.5, 0, hz + 1.4)); },
      leave() { unclear(this); } },
    { at: 'train@4', name: 'i-run', snow: 0.4,
      enter(E) { night(E); porch(E); this.k = E.human(KID, -8.6, hz + 6, Math.PI); E.focus(-8, 0, hz); },
      update(E, lt, t) { this.k.place(-8.6, 0, hz + 6 - lt * 7, Math.PI); this.k.setExpr('determined').apply(E.A.run(t)); E.cam([-3.2, 2.8, hz - 4.0], [-8.6, 2.6, hz + 4.0 - lt * 4], { fov: 50 }); clearView(E, this, V(-8.6, 0, hz + 3)); },
      leave() { unclear(this); } },
    { at: 'train@6', name: 'he-watches', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.m = mineOnCrate(E); },
      update(E, lt, t) { const a = t * 3.2, cx = -12.9, cz = KV[1] - 0.4, kx = cx + Math.cos(a) * 2.5, kz = cz + Math.sin(a) * 2.6;
        this.k.place(kx, 0, kz, Math.atan2(-Math.sin(a) * 2.5, Math.cos(a) * 2.6)); this.k.setExpr('determined').apply(E.A.run(t));
        const look = wrap(Math.atan2(kx - KV[0], kz - KV[1]) - H) * 57.3; this.m.apply(Object.assign(E.A.idle(t, 1), { headY: clamp(look, -75, 75) }));
        E.orbit(V(KV[0], 2.7, KV[1] - 0.6), 92, 6, 9.0, { fov: 44 }); clearView(E, this, V(KV[0], 0, KV[1])); },
      leave() { unclear(this); } },
    { at: 'huss2', name: 'huss-run', snow: 0.5,
      enter(E) { this.k = yardKid(E); this.m = mineOnCrate(E); E.hussTimes('huss2').forEach((t0, i) => puff(E, this.k, t0, { turn: (i - 1) * 0.4 })); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.run(t * 0.8)); this.m.apply(E.A.idle(t, 1)); two(E, this, 86, 8.4, 3.0); },
      leave() { unclear(this); } },
    // ================= PARTY vs LAPS =================
    { at: 'partying', name: 'cookie-party', snow: 0,
      enter(E) { partyEnv(E); this.c = [0, 1, 2, 3, 4, 5].map(i => { const h = ginger(E, PR.x - 3.0 + (i % 3) * 3.0, PR.z + (i < 3 ? -1.2 : 1.4), Math.PI + ((i % 3) - 1) * 0.3, { expr: i % 2 ? 'joy' : 'laugh', hat: i === 4 ? 'cap' : null, capColor: '#3fd2ff' }); h.ph = i * 0.17; h.st = i % 4; return h; }); E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(t, { heat: 0.3 }); this.c.forEach(h => h.apply(E.A.dance(t, h.ph, h.st))); E.orbit(V(PR.x, 1.3, PR.z), 172 + lt * 14, 9, 6.6, { fov: 50, shake: 0.03, t }); } },
    { at: 'partying@7', name: 'oven-laps', snow: 0,
      enter(E) { kitchen(E); kitLights(E); this.k = E.human(KID, 0, 0, 0); this.m = mine(E, 0, 0, 0); this.t0 = W('partying', 7); },
      update(E, lt, t) { const d = t - this.t0; lap(1.2 - d * 3.2, this.k, 3.1, 3.4, -1); lap(0.9 - d * 0.45, this.m, 2.5, 2.8, -1);
        this.k.setExpr('determined').apply(E.A.run(t)); this.m.apply(E.A.walk(t, 0, 0.35));
        E.camMove({ pos: [OV.x + 0.4, 16.0, OV.z + 8.8], look: [OV.x, 0.3, OV.z + 0.2], fov: 54 }, { pos: [OV.x + 0.1, 16.4, OV.z + 8.2], look: [OV.x, 0.3, OV.z + 0.1], fov: 54 }, lt / 1.6); } },
    // ================= CHRISTMAS EVE =================
    { at: 'eve', name: 'eve', snow: 0.6,
      enter(E) { square(E); E.focus(0, 0, 60); },
      update(E, lt, t) { E.camMove({ pos: [-2.0, 18, 30], look: [0, 6, 66], fov: 52 }, { pos: [-1.0, 13, 36], look: [0, 6, 66], fov: 52 }, lt / 1.2); moonAt(E, E.camera.position.clone(), V(0, 12, 70), 30); },
      leave(E) { moonReset(E); } },
    { at: 'river', name: 'to-the-river', snow: 0.6,
      enter(E) { riverLights(E); river(E); const R = rng(21), sp = []; for (let i = 0; i < 18; i++) sp.push([-7 + R() * 14, 84 + R() * 8, 6.0 + R() * 1.5]); this.r = runners(E, sp, 0); E.focus(0, 0, 94); },
      update(E, lt, t) { runAll(this.r, t, lt, 0); E.camMove({ pos: [5.0, 3.4, 83.5], look: [-1, 0.8, 102], fov: 50 }, { pos: [4.6, 3.6, 85.0], look: [-1, 0.8, 104], fov: 50 }, lt / 2.0); } },
    { at: 'river@9', name: 'frozen-river', snow: 0.5,
      enter(E) { riverLights(E); river(E); const R = rng(4); this.r = []; for (let i = 0; i < 16; i++) { const h = ginger(E, -8 + R() * 16, 94 + R() * 4, 0); this.r.push({ h, x: h.root.position.x, z: h.root.position.z, sp: 3.4 + R() * 2, ph: i * 0.2, stop: 101 + R() * 4 }); } E.focus(0, 0, 103); },
      update(E, lt, t) { this.r.forEach(r => { const z = Math.min(r.z + lt * r.sp, r.stop); r.h.place(r.x, z > 99 ? IY : 0, z, 0); r.h.setExpr(z > 99.5 ? 'scared' : 'happy').apply(z > 99.5 ? Object.assign(E.A.panic(t, r.ph), { lean: -10 }) : E.A.run(t * 1.5, r.ph)); });
        E.camMove({ pos: [-13, 8.5, 92], look: [1, 0.5, 104], fov: 50 }, { pos: [-12, 8, 93.5], look: [1, 0.5, 104], fov: 50 }, lt / 1.6); } },
    { at: 'fox', name: 'fox', snow: 0.5,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.f = foxAt(E); E.focus(1, 0, 105); },
      update(E, lt, t) { foxSit(this.f, t); lick(this.f, t); this.c.forEach(h => h.apply(E.A.shiver(t, h.ph)));
        E.camMove({ pos: [0.8, 2.7, 96.0], look: [2.7, 1.8, 110.6], fov: 42 }, { pos: [0.9, 2.6, 96.8], look: [2.7, 1.8, 110.6], fov: 40 }, lt / 1.04); } },
    { at: 'fox@5', name: 'napkin', snow: 0.4,
      enter(E) { riverLights(E); river(E); this.f = foxAt(E); E.focus(3, 0, 108); },
      update(E, lt, t) { foxSit(this.f, t); lick(this.f, t, W('fox', 5) - 0.1); this.f.userData.head.rotation.z = Math.sin(t * 2.5) * 0.12; const hp = foxHead(this.f);
        E.camMove({ pos: [hp.x - 0.5, hp.y - 0.2, hp.z - 4.4], look: [hp.x, hp.y - 0.6, hp.z], fov: 40 }, { pos: [hp.x - 0.4, hp.y - 0.25, hp.z - 3.6], look: [hp.x, hp.y - 0.6, hp.z], fov: 40 }, lt / 0.91); } },
    { at: 'backflip', name: 'backflip', snow: 0.4,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.p = ginger(E, -1.6, 99.9, H, PARK); E.focus(0, 0, 103); },
      update(E, lt, t) { this.c.forEach(h => h.apply(E.A.shiver(t, h.ph))); const t0 = W('backflip', 4), k = clamp((t - t0) / 0.75), run = clamp((t - W('backflip', 0)) / (t0 - W('backflip', 0)));
        this.p.place(-1.6 + run * 1.4 + k * 1.2, IY + Math.sin(k * Math.PI) * 1.7, 99.9, H); this.p.apply(k > 0 && k < 1 ? flipPose(easeInOut(k)) : k >= 1 ? E.A.cheer(t) : E.A.run(t * 1.4));
        E.camMove({ pos: [-0.4, 1.9, 92.6], look: [-0.3, 1.6, 101], fov: 50 }, { pos: [-0.2, 1.9, 93.2], look: [-0.1, 1.6, 101], fov: 50 }, lt / 1.92); } },
    { at: 'backflip@6', name: 'splash', snow: 0.4,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.p = ginger(E, 1.0, 99.9, H, PARK); this.t0 = W('backflip', 6);
        this.hole = new T.Mesh(new T.CircleGeometry(0.9, 20), holeM); this.hole.rotation.x = -H; this.hole.position.set(1.0, IY + 0.01, 99.9); this.hole.scale.setScalar(0.01); E.add(this.hole);
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; E.breath(this.t0 + 0.12, V(1.0, 0.3, 99.9), V(Math.cos(a) * 0.6, 1.2, Math.sin(a) * 0.6), { size: 0.3, life: 0.7, spread: 1.2, color: '#d9f1ff', opacity: 0.95, rise: -0.6, n: 2 }); }
        E.focus(0, 0, 102); },
      update(E, lt, t) { this.c.forEach(h => h.setExpr('shocked').apply(E.A.panic(t, h.ph))); const k = clamp((t - this.t0) / 0.15); this.hole.scale.setScalar(Math.max(0.01, backOut(k)));
        const d = clamp((t - this.t0 - 0.08) / 0.35); this.p.place(1.0, IY - d * 1.9, 99.9, H); this.p.setExpr('shocked').apply({ armLx: -170, armRx: -170 });
        E.cam([2.8, 4.2, 95.4], [1.0, 0.4, 100.4], { fov: 46, shake: t > this.t0 && t < this.t0 + 0.3 ? 0.15 : 0, t }); } },
    { at: 'grandmaq', name: 'save-cookies', snow: 0.5,
      enter(E) { riverLights(E); river(E); this.m = E.human(MAYOR, -3.6, 96.6, 0.25); this.g = E.human(GRANDMA, -6.6, 95.8, 0.55); E.focus(-4, 0, 98); },
      update(E, lt, t) { E.talk(this.m, 'grandmaq', t, 'angry'); this.m.apply({ armLx: -150, armRx: -150, armLz: -25, armRz: 25, lean: -6, bob: Math.sin(t * 18) * 0.04 }); this.g.setExpr('scared').apply(E.A.panic(t));
        E.camMove({ pos: [-1.6, 4.0, 103.0], look: [-4.4, 3.7, 96.4], fov: 46 }, { pos: [-2.0, 3.9, 102.2], look: [-4.4, 3.7, 96.4], fov: 44 }, lt / 1.66); } },
    // ================= MINE WALKS UP =================
    { at: 'walked', name: 'walks-up', snow: 0.4,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.f = foxAt(E); this.m = mine(E, MS.x, 98.4, 0); E.focus(1, 0, 104); },
      update(E, lt, t) { foxSit(this.f, t); this.c.forEach(h => h.apply(E.A.shiver(t, h.ph))); const z = 98.4 + lt * 0.55; this.m.place(MS.x, z > 99 ? IY : 0, z, 0); this.m.apply(E.A.walk(t, 0, 0.4));
        const c = V(MS.x - 1.3, 1.15, z - 3.0); E.cam(c.toArray(), between(c, V(MS.x, 1.0, z), V(FX.x, 1.4, FX.z), 0.45).toArray(), { fov: 46 }); } },
    { at: 'walked@5', name: 'slow-feet', snow: 0.3,
      enter(E) { riverLights(E); river(E); this.m = mine(E, MS.x, 99.6, 0); E.focus(1, 0, 101); },
      update(E, lt, t) { const z = 99.6 + lt * 0.5; this.m.place(MS.x, IY, z, 0); this.m.apply(E.A.walk(t, 0, 0.4)); E.cam([MS.x + 3.3, 0.45, z + 2.4], [MS.x, 1.0, z], { fov: 40 }); } },
    { at: 'quiet', name: 'quiet', snow: 0.3,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.f = foxAt(E); this.m = mineIce(E); E.focus(1, 0, 105); },
      update(E, lt, t) { foxSit(this.f, 0); this.c.forEach(h => h.setExpr('shocked').apply(E.A.idle(0, h.ph))); this.m.apply(E.A.idle(0));
        E.camMove({ pos: [-3.6, 6.4, 94.0], look: [1.6, 0.8, 106.0], fov: 48 }, { pos: [-3.4, 6.2, 94.6], look: [1.6, 0.8, 106.0], fov: 48 }, lt / 1.12); } },
    { at: 'breath', name: 'look-fox', snow: 0.3,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.f = foxAt(E); this.m = mineIce(E); E.focus(1, 0, 105); },
      update(E, lt, t) { foxSit(this.f, t); lick(this.f, t, W('breath', 0)); this.f.userData.head.rotation.z = 0.15; this.c.forEach(h => h.apply(E.A.idle(t, h.ph))); this.m.setExpr('unimpressed').apply(E.A.idle(t));
        E.camMove({ pos: [MS.x - 1.5, 2.3, MS.z - 3.6], look: [FX.x - 0.4, 1.5, FX.z], fov: 40 }, { pos: [MS.x - 1.3, 2.2, MS.z - 3.1], look: [FX.x - 0.4, 1.5, FX.z], fov: 40 }, lt / 0.96); } },
    { at: 'breath@5', name: 'deep-breath', snow: 0.3,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.m = mineIce(E); E.focus(1, 0, 104); },
      update(E, lt, t) { const k = smooth(clamp((t - W('breath', 5) - 0.2) / 1.6)); this.m.setExpr(k > 0.3 ? 'strain' : 'determined').apply(E.A.idle(t)); inflate(this.m, k); this.c.forEach(h => h.apply(E.A.shiver(t, h.ph)));
        const z = easeInOut(clamp(lt / 2.4)), f = V(Math.sin(MR), 0, Math.cos(MR)), c = V(MS.x, 0, MS.z).addScaledVector(f, lerp(4.6, 3.1, z)); c.y = lerp(1.8, 1.72, z);
        E.cam(c.toArray(), [MS.x, 1.52, MS.z], { fov: 42, shake: k > 0.6 ? 0.02 * k : 0, t }); } },
    { at: 'bighuss', name: 'HUSS', snow: 0.6,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.m = mineIce(E); this.f = foxAt(E); const t0 = BH(), f = V(Math.sin(MR), 0, Math.cos(MR));
        for (let i = 0; i < 5; i++) E.breath(t0 + i * 0.035, V(MS.x, 1.75, MS.z).addScaledVector(f, 0.45), f.clone().add(V((i - 2) * 0.12, 0.08, 0)), { size: 0.45, life: 0.8, spread: 2.4, n: 4 });
        this.cp = V(MS.x + f.x * 3.9 - Math.cos(MR) * 1.5, 1.55, MS.z + f.z * 3.9 + Math.sin(MR) * 1.5); hideNear(this.c, this.cp, 2.2); E.focus(1, 0, 105); },
      update(E, lt, t) { const k = clamp((t - BH()) / 0.12); inflate(this.m, 1 - k); this.m.setExpr(t > BH() ? 'angry' : 'strain').apply(E.A.idle(t)); foxSit(this.f, t); this.c.forEach(h => h.apply(E.A.shiver(t, h.ph)));
        E.cam(this.cp.toArray(), [MS.x, 1.45, MS.z], { fov: 46, shake: t > BH() && t < BH() + 0.6 ? 0.3 : 0, t });
        E.overlay.flash = t > BH() && t < BH() + 0.1 ? 0.4 : 0; E.overlay.flashColor = '#ffffff'; E.overlay.zoomPunch = t > BH() && t < BH() + 0.2 ? 0.08 : 0; } },
    { at: 'bighuss', offset: 0.9, name: 'blast', snow: 0.8,
      enter(E) { riverLights(E); river(E); this.c = cookieCrowd(E); this.m = mineIce(E); this.f = foxAt(E); this.r = ring(E, 0.012); this.t0 = BH() + 0.9;
        for (let i = 0; i < 12; i++) { const a = MR - 0.7 + i / 11 * 1.4; E.breath(this.t0 + 0.02, V(MS.x, 0.6, MS.z), V(Math.sin(a), 0.1, Math.cos(a)), { size: 0.9, life: 1.1, spread: 7, color: '#ffffff', opacity: 0.85, n: 1 }); }
        for (let i = 0; i < 8; i++) E.breath(this.t0 + 0.5 + i * 0.03, V(-8 + i * 3.4, 5.5, 116 + (i % 3)), V(0.2, 0.3, 1), { size: 1.2, life: 1.0, spread: 2.5, color: '#ffffff', opacity: 0.8, n: 2 });
        E.focus(1, 0, 106); },
      update(E, lt, t) { const R = 1.0 + lt * 9; this.r.visible = R < 30; this.r.position.set(MS.x, 0.5, MS.z); this.r.scale.set(R, R, R * 8); this.r.material.opacity = 0.9 * (1 - R / 30);
        this.c.forEach(h => { const d = Math.hypot(h.root.position.x - MS.x, h.root.position.z - MS.z), hit = R > d; h.setExpr(hit ? 'shocked' : 'scared').apply(hit ? { lean: -18, armLx: -170, armRx: -170 } : E.A.shiver(t, h.ph)); });
        const fd = Math.hypot(FX.x - MS.x, FX.z - MS.z); foxSit(this.f, t); if (R > fd) { this.f.userData.body.rotation.x = -0.7; this.f.userData.tail.rotation.x = 0.9; this.f.userData.head.rotation.x = 0.05; }
        const nk = clamp((t - this.t0 - (fd - 1) / 9) / 1.0); this.f.userData.nap.position.set(0, 1.2 + nk * 2.2, 0.98 - nk * 1.8); this.f.userData.nap.rotation.z = nk * 6;
        this.m.setExpr('unimpressed').apply(E.A.idle(t)); E.cam([MS.x - 1.5, 8.0, MS.z - 11.5], [MS.x + 0.8, 0.6, MS.z + 4.0], { fov: 50 }); } },
    { at: 'ran', name: 'fox-ran', snow: 0.5,
      enter(E) { riverLights(E); river(E); this.f = fox(E, 1.25); this.f.userData.nap.visible = false; this.n = mesh(cone(0.42, 0.62, 3), whiteM); this.n.scale.z = 0.25; E.add(this.n); E.focus(4, 0, 112); },
      update(E, lt, t) { const d = Math.max(0, lt - 0.15) * 8.5, dir = V(0.35, 0, 1).normalize(), p = FX.clone().addScaledVector(dir, d); this.f.position.copy(p); this.f.rotation.y = lt < 0.15 ? Math.PI : Math.atan2(dir.x, dir.z);
        if (lt < 0.15) foxSit(this.f, t); else foxRun(this.f, t, 1.2);
        this.n.position.set(FX.x + Math.sin(t * 3) * 0.6, Math.max(0.68, 2.8 - lt * 1.1), FX.z - 0.6 - lt * 0.2); this.n.rotation.set(Math.sin(t * 4) * 0.6, t * 2, Math.cos(t * 3) * 0.5);
        const look = p.clone().lerp(FX, 0.35); E.cam([FX.x - 2.6, 2.0, FX.z - 9.0], [look.x, 1.6, look.z], { fov: lerp(42, 50, lt / 2) }); } },
    { at: 'turns', name: 'hero', snow: 0.6,
      enter(E) { riverLights(E); river(E); this.m = mineIce(E);
        this.c = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.4; const h = ginger(E, MS.x + Math.sin(a) * 2.4, MS.z + Math.cos(a) * 2.4, 0, { expr: i % 2 ? 'joy' : 'laugh' }); h.root.position.y = IY; h.root.lookAt(MS.x, IY, MS.z); h.ph = i * 0.21; return h; });
        sparks(E, W('turns', 0) + 0.1, V(MS.x, 2.6, MS.z), 10, { color: GOLD }); E.focus(MS.x, 0, MS.z); },
      update(E, lt, t) { this.c.forEach(h => h.apply(E.A.cheer(t, h.ph))); this.m.setExpr('unimpressed').apply(E.A.idle(t)); E.orbit(V(MS.x, 1.3, MS.z), 38 + lt * 7, 24, 6.4, { fov: 46 }); } },
    // ================= JULY =================
    { at: 'july', name: 'july', snow: 0,
      enter(E) { summer(E); E.focus(-12, 0, hz); this.k = E.human(KIDS, YK[0], YK[1], H); this.m = mineOnCrate(E); },
      update(E, lt, t) { this.k.setExpr('happy').apply(E.A.idle(t)); this.m.apply(E.A.idle(t, 1)); two(E, this, 70, lerp(12.5, 11.5, lt / 0.9), 3.0, 48); },
      leave() { unclear(this); } },
    { at: 'stale', name: 'stale', snow: 0,
      enter(E) { summer(E); this.tb = table(E, -11.6, hz - 1.2, 4.2, 1.8, 2.3); const top = this.tb.userData.top; this.s = staleRow(E, top); this.t0 = W('stale', 6);
        this.s.forEach((h, i) => E.breath(this.t0 + i * 0.05, V(-13.2 + i * 0.8, top + 0.2, hz - 1.2), V(0, 1, 0), { size: 0.3, life: 0.9, spread: 0.6, color: '#bfb6a8', opacity: 0.6, rise: 0.4, n: 2 })); E.focus(-12, 0, hz - 1); },
      update(E, lt, t) { this.s.forEach(h => h.setExpr(t > this.t0 ? 'unimpressed' : 'neutral'));
        E.camMove({ pos: [-14.4, 4.8, hz + 1.2], look: [-13.0, 2.4, hz - 1.2], fov: 42 }, { pos: [-10.6, 4.6, hz + 1.2], look: [-10.8, 2.4, hz - 1.2], fov: 42 }, lt / 1.84); clearView(E, this, V(-12, 0, hz - 1.2)); },
      leave() { unclear(this); } },
    { at: 'stale@7', name: 'fresh', snow: 0,
      enter(E) { summer(E); this.tb = table(E, -11.6, hz - 1.2, 4.2, 1.8, 2.3); const top = this.tb.userData.top; this.s = staleRow(E, top, 2);
        this.m = mine(E, -11.6, hz - 1.2, 1.1, { scale: 0.2, expr: 'smirk' }); this.m.root.position.y = top; sparks(E, W('stale', 7) + 0.1, V(-11.6, top + 1.0, hz - 1.2), 8); E.focus(-12, 0, hz - 1); },
      update(E, lt, t) { this.m.apply(Object.assign(E.A.idle(t), { armLz: -40, armRz: 40 }));
        E.camMove({ pos: [-9.0, 3.6, hz + 1.6], look: [-11.6, 2.9, hz - 1.2], fov: 38 }, { pos: [-9.4, 3.5, hz + 1.2], look: [-11.6, 2.9, hz - 1.2], fov: 36 }, lt / 0.8); clearView(E, this, V(-11.6, 0, hz - 1.2)); },
      leave() { unclear(this); } },
    { at: 'huss3', name: 'final-huss', snow: 0,
      enter(E) { summer(E); E.focus(-12, 0, hz); this.k = E.human(KIDS, YK[0], YK[1], H); this.m = mineOnCrate(E);
        E.hussTimes('huss3').slice(0, 3).forEach((t0, i) => { puff(E, this.k, t0, { turn: (i - 1) * 0.5, size: 0.4 }); puff(E, this.m, t0 + 0.02, { size: 0.2, life: 0.55, spread: 1.0 }); }); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.idle(t)); this.m.setExpr('determined').apply(E.A.idle(t, 1)); two(E, this, 86, 9.2, 2.7); },
      leave() { unclear(this); } },
    { at: 'huss3@3', name: 'finale-wide', snow: 0,
      enter(E) { summer(E); E.focus(-12, 0, hz); this.k = E.human(KIDS, YK[0], YK[1], H); this.m = mineOnCrate(E);
        E.hussTimes('huss3').slice(3).forEach((t0, i) => { puff(E, this.k, t0, { turn: (i - 1) * 0.5, size: 0.4 }); puff(E, this.m, t0 + 0.02, { size: 0.2, life: 0.55, spread: 1.0 }); }); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.idle(t)); this.m.setExpr('determined').apply(E.A.idle(t, 1)); const cam = V(lerp(-3.5, -1.5, lt / 1.6), lerp(6.0, 8.0, lt / 1.6), hz + lerp(11.0, 14.0, lt / 1.6));
        E.cam(cam.toArray(), [-12.0, 2.8, hz + 2.2], { fov: 48 }); clearView(E, this, V(-12.0, 0, hz + 2.2)); },
      leave() { unclear(this); } },
  ];
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.1 },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'crickets', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'baker@7', sfx: 'whoosh' }, { at: 'baker@7', sfx: 'cheer', offset: 0.1 },
  { at: 'grandma@2', sfx: 'whoosh', offset: -0.1 }, { at: 'grandma@5', sfx: 'plops' },
  { at: 'mayor@5', sfx: 'cheer' }, { at: 'mayor@5', sfx: 'sparkle', offset: 0.05 },
  { at: 'mine', music: 'duck' }, { at: 'mine', sfx: 'crickets', offset: 0.3 },
  { at: 'race', music: 'intro' }, { at: 'race@8', sfx: 'whoosh' }, { at: 'race@12', music: 'duck' }, { at: 'race@12', sfx: 'whoosh', offset: 0.05 },
  { at: 'stares', music: 'night' }, { at: 'stares@6', sfx: 'sizzle' },
  { at: 'train', sfx: 'whoosh', offset: -0.1 }, { at: 'train@4', sfx: 'whoosh' },
  { at: 'partying', music: 'party' }, { at: 'partying@7', music: 'muffled' },
  { at: 'eve', music: 'musicbox' }, { at: 'eve', sfx: 'jingle', offset: 0.1 },
  { at: 'river', music: 'tension' }, { at: 'river', sfx: 'whoosh', offset: 0.1 },
  { at: 'fox@5', sfx: 'gasp' },
  { at: 'backflip@4', sfx: 'whoosh' }, { at: 'backflip@6', sfx: 'splat', offset: 0.1 }, { at: 'backflip@6', sfx: 'boom_soft', offset: 0.1 },
  { at: 'grandmaq', sfx: 'gasp', offset: -0.25 },
  { at: 'walked', music: 'stop' }, { at: 'walked', sfx: 'crickets', offset: 0.2 }, { at: 'quiet', sfx: 'crickets', offset: 0.1 },
  { at: 'breath@5', sfx: 'inhale' }, { at: 'breath@5', music: 'riser' },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', sfx: 'zap', offset: 0.05 }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.9 },
  { at: 'ran', sfx: 'whoosh', offset: 0.15 },
  { at: 'turns', music: 'triumph' }, { at: 'turns', sfx: 'cheer' },
  { at: 'july', music: 'musicbox' }, { at: 'july', sfx: 'birds' },
  { at: 'stale@6', sfx: 'plops' }, { at: 'stale@7', sfx: 'sparkle', offset: 0.1 },
  { at: 'huss3', music: 'finale' },
];
