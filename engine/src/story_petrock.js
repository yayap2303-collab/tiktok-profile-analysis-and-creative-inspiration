// "In this town, every pet can talk on Christmas Eve. Except mine."  (Kevin, the pet rock)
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
  const KV = [-12.1, hz + 3.3];             // Kevin's crate, next to him
  const GM = [-12.9, hz - 1.6];             // grandma's spot
  const TR = [-9.5, 61.5];                  // town Christmas tree, in front of the hall (hall at z=75)
  const SQ = V(1.5, 0, 60);                 // middle of the town square
  const POD = [5.5, 65.5];                  // the dog's campaign stage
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
  const tagTex = labelTex('KEVIN', { w: 420, h: 150, bg: '#ffffff', fg: '#e23b3b', font: '900 104px "TikTok Sans", sans-serif', border: '#e23b3b', radius: 26 });
  const pollTex = labelTex('DOG 97%   MAYOR 3%', { w: 980, h: 150, bg: '#1f3a6b', fg: '#ffd54a', font: '900 88px "TikTok Sans", sans-serif', border: '#ffd54a', radius: 30 });
  const refundTex = labelTex('REFUND!', { w: 560, h: 170, bg: '#ffffff', fg: '#1e9e4a', font: '900 120px "TikTok Sans", sans-serif', border: '#1e9e4a', radius: 30 });
  const voteTex = labelTex('VOTE DOG', { w: 720, h: 170, bg: '#c0392b', fg: '#ffffff', font: '900 120px "TikTok Sans", sans-serif', radius: 16 });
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
  const eyeW = mat('#ffffff'), eyeB = mat('#111111');
  const petEyes = (parent, x, y, z, r = 0.09) => [-1, 1].map(s => { const w = mesh(sphere(r, 14, 10), eyeW); w.position.set(s * x, y, z); parent.add(w);
    const p = mesh(sphere(r * 0.55, 10, 8), eyeB); p.position.set(s * x, y - r * 0.2, z + r * 0.62); parent.add(p); p.userData.o = p.position.clone(); return p; });
  const jiggle = (eyes, t, amt = 1, r = 0.15) => eyes.forEach((p, i) => { p.position.copy(p.userData.o); p.position.x += Math.sin(t * 9.3 + i * 2) * 0.22 * r * amt; p.position.y += Math.cos(t * 11.7 + i) * 0.18 * r * amt; });
  // Kevin: a grey rock with googly eyes
  const rockM = new T.MeshStandardMaterial({ color: '#8f9399', roughness: 0.95, flatShading: true });
  const rockGeo = (() => { const g = new T.IcosahedronGeometry(0.6, 1); const R = rng(3), seen = new Map(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!seen.has(key)) seen.set(key, 0.86 + R() * 0.24);
      const f = seen.get(key); p.setXYZ(i, p.getX(i) * f * 1.22, p.getY(i) * f * 0.8, p.getZ(i) * f); }
    g.computeVertexNormals(); return g; })();
  const kevin = (E, s = 1) => { const g = new T.Group(); const b = new T.Group(); b.position.y = 0.46; g.add(b);
    const r = new T.Mesh(rockGeo, rockM); r.castShadow = true; r.receiveShadow = true; b.add(r);
    const eyes = petEyes(b, 0.21, 0.2, 0.47, 0.15); g.scale.setScalar(s); E.add(g); g.userData = { b, eyes }; return g; };
  const kband = (k) => { const b = mesh(torus(0.6, 0.07, 8, 28), mat('#e23b3b')); b.rotation.x = H; b.scale.set(1.2, 1.02, 1); b.position.y = 0.26; k.userData.b.add(b); return b; };
  const crate = (E, x, z) => { const g = new T.Group(); g.position.set(x, 0, z); const c = mesh(rbox(1.15, 0.8, 1.15, 0.05), mat('#a8743f')); c.position.y = 0.4; g.add(c);
    for (const y of [0.18, 0.62]) { const s = mesh(box(1.19, 0.08, 1.19), mat('#7d5229')); s.position.y = y; g.add(s); }
    const cu = mesh(rbox(1.0, 0.16, 1.0, 0.07), mat('#d63a3a')); cu.position.y = 0.86; g.add(cu); E.add(g); return g; };
  // the baker's cat
  const catM = mat('#f39c34'), catD = mat('#d9792b'), pinkM = mat('#ff9eb5'), whiteM = mat('#ffffff');
  const cat = (E, s = 1, chef = false, color = null) => { const cM = color ? mat(color) : catM, dM = color ? mat(color) : catD;
    const g = new T.Group(); const body = new T.Group(); g.add(body);
    const tor = mesh(rbox(0.75, 0.65, 1.3, 0.15), cM); tor.position.y = 0.7; body.add(tor);
    for (const [x, z] of [[-0.24, 0.45], [0.24, 0.45], [-0.24, -0.45], [0.24, -0.45]]) { const l = mesh(rbox(0.2, 0.45, 0.2, 0.06), cM); l.position.set(x, 0.24, z); body.add(l); }
    const tail = new T.Group(); tail.position.set(0, 0.9, -0.62); const tm = mesh(rbox(0.14, 0.14, 0.8, 0.05), dM); tm.position.z = -0.38; tail.add(tm); tail.rotation.x = -0.8; body.add(tail);
    const head = new T.Group(); head.position.set(0, 1.2, 0.62); body.add(head);
    head.add(mesh(rbox(0.75, 0.62, 0.62, 0.14), cM));
    for (const sx of [-1, 1]) { const e = mesh(cone(0.15, 0.3, 4), dM); e.position.set(sx * 0.24, 0.4, 0); e.rotation.y = Math.PI / 4; head.add(e); }
    const eyes = petEyes(head, 0.17, 0.06, 0.3, 0.085);
    const nose = mesh(box(0.1, 0.07, 0.05), pinkM); nose.position.set(0, -0.09, 0.32); head.add(nose);
    if (chef) { const hb = mesh(cyl(0.22, 0.22, 0.3, 14), whiteM); hb.position.y = 0.46; head.add(hb); const ht = mesh(sphere(0.3, 14, 10), whiteM); ht.scale.y = 0.75; ht.position.y = 0.7; head.add(ht); }
    g.scale.setScalar(s); E.add(g); g.userData = { body, head, tail, eyes, kind: 'cat', hy: 1.7 }; return g; };
  // grandma's parrot
  const parM = mat('#27c26a'), parD = mat('#1f8f4f'), beakM = mat('#f5b041'), parT = mat('#2e86de'), parR = mat('#e74c3c');
  const parrot = (E, s = 1, glasses = false) => { const g = new T.Group(); const body = new T.Group(); g.add(body);
    const tor = mesh(rbox(0.55, 0.8, 0.5, 0.18), parM); tor.position.y = 0.75; body.add(tor);
    const belly = mesh(rbox(0.4, 0.5, 0.1, 0.08), mat('#9be27a')); belly.position.set(0, 0.68, 0.24); body.add(belly);
    const wings = [-1, 1].map(sx => { const w = new T.Group(); w.position.set(sx * 0.3, 1.0, 0); const m = mesh(rbox(0.1, 0.6, 0.42, 0.04), parD); m.position.y = -0.28; w.add(m); body.add(w); return w; });
    const tail = mesh(rbox(0.3, 0.12, 0.7, 0.04), parT); tail.position.set(0, 0.42, -0.4); tail.rotation.x = 0.7; body.add(tail);
    for (const sx of [-1, 1]) { const l = mesh(box(0.07, 0.36, 0.07), mat('#555555')); l.position.set(sx * 0.12, 0.18, 0.02); body.add(l); }
    const head = new T.Group(); head.position.set(0, 1.35, 0.04); body.add(head);
    head.add(mesh(rbox(0.5, 0.48, 0.48, 0.16), parR));
    const beak = mesh(cone(0.11, 0.3, 4), beakM); beak.rotation.x = H + 0.5; beak.position.set(0, -0.06, 0.3); head.add(beak);
    const eyes = petEyes(head, 0.15, 0.08, 0.22, 0.075);
    if (glasses) { for (const sx of [-1, 1]) { const r = mesh(torus(0.1, 0.022, 6, 16), eyeB); r.position.set(sx * 0.15, 0.08, 0.3); head.add(r); } const br = mesh(box(0.1, 0.02, 0.02), eyeB); br.position.set(0, 0.1, 0.3); head.add(br); }
    g.scale.setScalar(s); E.add(g); g.userData = { body, head, wings, eyes, kind: 'parrot', hy: 1.9 }; return g; };
  // dogs (the mayor's has a top hat)
  const dogM = mat('#b5733a'), dogD = mat('#7a4a22'), dogL = mat('#e8c39e');
  const dog = (E, s = 1, o = {}) => { const cM = o.color ? mat(o.color) : dogM, eM = o.ears ? mat(o.ears) : dogD;
    const g = new T.Group(); const body = new T.Group(); g.add(body);
    const tor = mesh(rbox(0.85, 0.75, 1.5, 0.16), cM); tor.position.y = 0.85; body.add(tor);
    for (const [x, z] of [[-0.27, 0.5], [0.27, 0.5], [-0.27, -0.5], [0.27, -0.5]]) { const l = mesh(rbox(0.24, 0.55, 0.24, 0.06), cM); l.position.set(x, 0.3, z); body.add(l); }
    const tail = new T.Group(); tail.position.set(0, 1.05, -0.72); const tm = mesh(rbox(0.14, 0.14, 0.6, 0.05), cM); tm.position.z = -0.28; tail.add(tm); tail.rotation.x = -0.7; body.add(tail);
    const head = new T.Group(); head.position.set(0, 1.45, 0.72); body.add(head);
    head.add(mesh(rbox(0.78, 0.72, 0.72, 0.16), cM));
    const sn = mesh(rbox(0.46, 0.32, 0.36, 0.1), dogL); sn.position.set(0, -0.14, 0.45); head.add(sn);
    const nose = mesh(rbox(0.18, 0.12, 0.08, 0.04), eyeB); nose.position.set(0, -0.04, 0.64); head.add(nose);
    const ears = [-1, 1].map(sx => { const e = mesh(rbox(0.16, 0.5, 0.34, 0.06), eM); e.position.set(sx * 0.44, -0.05, -0.02); e.rotation.z = sx * 0.18; head.add(e); return e; });
    const eyes = petEyes(head, 0.18, 0.12, 0.37, 0.085);
    if (o.tophat) { const b = mesh(cyl(0.42, 0.42, 0.05, 18), eyeB); b.position.y = 0.38; head.add(b); const c = mesh(cyl(0.27, 0.27, 0.5, 18), eyeB); c.position.y = 0.64; head.add(c);
      const r = mesh(cyl(0.275, 0.275, 0.1, 18), mat('#c0392b')); r.position.y = 0.45; head.add(r); }
    g.scale.setScalar(s); E.add(g); g.userData = { body, head, tail, eyes, ears, kind: 'dog', hy: 2.2 }; return g; };
  // pet motion: talking head bob, tail wag, sitting
  const petTalk = (p, t, k = 1, ph = 0) => { p.userData.head.rotation.x = -Math.abs(Math.sin((t + ph) * 13)) * 0.22 * k; p.userData.head.rotation.z = Math.sin((t + ph) * 4) * 0.08 * k;
    if (p.userData.tail) p.userData.tail.rotation.y = Math.sin((t + ph) * 15) * 0.6 * k; if (p.userData.wings) p.userData.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.abs(Math.sin((t + ph) * 16)) * 0.7 * k; });
    if (p.userData.eyes) jiggle(p.userData.eyes, t + ph, 0.4 * k, 0.09); };
  const petSit = (p, k) => { p.userData.body.rotation.x = -0.42 * k; p.userData.body.position.y = 0.12 * k; p.userData.head.rotation.x = 0.4 * k; p.userData.head.rotation.z = 0; };
  const headW = (p, dy = 0) => { p.updateMatrixWorld(true); const v = p.userData.head.getWorldPosition(new T.Vector3()); v.y += dy * p.scale.x; return v; };
  // the town square crowd of pets (kind, x, z, rotY, colour)
  const PETS = [['dog', -2.4, 57.5, 0.5, '#e8e0d4'], ['cat', 0.6, 56.2, -0.2, null], ['parrot', 3.4, 57.4, -0.4], ['dog', 6.6, 58.6, -0.8, '#3b2a1e'], ['cat', -4.8, 60.4, 0.9, '#5a5a62'],
    ['parrot', -0.6, 60.8, 0.3], ['dog', 2.6, 61.6, 0.2, '#d9a066'], ['cat', 8.6, 61.8, -1.4, '#f5f5f5'], ['dog', -6.6, 56.8, 0.9, '#7a4a22'], ['parrot', 9.6, 57.2, -1.0]];
  const WORDS = { dog: ['WOOF!', 'BALL?', 'WOOF WOOF', 'SQUIRREL!'], cat: ['FISH.', 'MEOW?', 'MORE FISH', 'NO.'], parrot: ['TAXES!', 'SQUAWK!', 'HELLO!', 'REFUND!'] };
  const crowdPets = (E, s = 1) => PETS.map(([kind, x, z, r, c], i) => { const p = kind === 'dog' ? dog(E, 0.95 * s, { color: c }) : kind === 'cat' ? cat(E, 1.0 * s, false, c) : parrot(E, 0.95 * s);
    p.position.set(x, 0, z); p.rotation.y = r; p.userData.sp = bubble(E, WORDS[kind][0], 0.42); p.userData.ph = i * 0.37; return p; });
  const crowdYap = (pets, t, k = 1, rate = 0.5) => pets.forEach((p, i) => { petTalk(p, t, k, p.userData.ph); if (k > 0) { yap(p.userData.sp, t, WORDS[p.userData.kind], p.userData.ph, rate); p.userData.sp.position.copy(headW(p, 1.15)); } else p.userData.sp.visible = false; });
  const stage = (E) => { const g = new T.Group(); g.position.set(POD[0], 0, POD[1]); g.rotation.y = Math.PI + 0.25;
    const b = mesh(rbox(4.2, 1.1, 2.6, 0.08), mat('#7a4a22')); b.position.y = 0.55; g.add(b);
    const lec = mesh(rbox(1.3, 1.0, 0.7, 0.06), mat('#8e5a2e')); lec.position.set(0, 1.6, 0.75); g.add(lec);
    const sign = new T.Mesh(new T.PlaneGeometry(1.15, 0.27), texMat(voteTex)); sign.position.set(0, 1.75, 1.11); g.add(sign);
    for (const sx of [-1, 1]) { const pole = mesh(cyl(0.06, 0.06, 4.2, 8), mat('#d9d9d9')); pole.position.set(sx * 1.9, 2.1 + 1.1, -1.1); g.add(pole); }
    const ban = new T.Mesh(new T.PlaneGeometry(3.6, 0.86), texMat(voteTex)); ban.position.set(0, 4.6, -1.1); g.add(ban);
    E.add(g); g.userData.top = 1.1; return g; };
  const stageDog = (E) => { const d = dog(E, 1.2, { tophat: true }); const sp = V(POD[0], 1.1, POD[1]).add(V(Math.sin(Math.PI + 0.25), 0, Math.cos(Math.PI + 0.25)).multiplyScalar(-0.2)); d.position.copy(sp); d.rotation.y = Math.PI + 0.25; return d; };
  // Santa's sleigh (same rig as the charge episode)
  const beard = (h) => { const b = mesh(rbox(1.18, 0.72, 0.42, 0.2), mat('#ffffff')); b.position.set(0, 0.3, 0.52); h.head.add(b); const m = mesh(rbox(0.9, 0.22, 0.2, 0.08), mat('#ffffff')); m.position.set(0, 0.6, 0.66); h.head.add(m); };
  const sleighRig = (E, s = 1) => { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(P.sleigh()); const rds = [];
    for (const [x, z] of [[4.4, -0.7], [4.4, 0.7], [6.9, -0.7], [6.9, 0.7]]) { const r = P.reindeer(); r.position.set(x, 0.1, z); r.scale.setScalar(0.78); g.add(r); rds.push(r); }
    for (const z of [-0.7, 0.7]) g.add(P.cable([1.9, 1.1, z * 0.7], [6.4, 1.3, z], { sag: 0.12, color: '#c9a227', r: 0.05 }));
    const santa = new E.Human(Object.assign({ scale: 0.72 }, SANTA)); santa.place(-0.15, 0.5, 0, H); santa.apply(E.A.sit()).setExpr('joy'); beard(santa); g.add(santa.root);
    g.scale.setScalar(s); E.add(g); g.userData.rds = rds; g.userData.santa = santa; return g; };
  const flyRig = (g, t) => g.userData.rds.forEach((r, i) => P.gallop(r, t, i * 0.13));
  // the kid with Kevin riding on his back during push-ups
  const rider = (E, h, k) => { h.body.add(k); k.position.set(0, 1.25, -0.98); k.scale.setScalar(1.0); return k; };
  const pushRide = (h, k, t, sp = 1.5, ph = 0) => { const p = E.A.pushup(t * sp, ph); h.apply(p); k.rotation.x = -p.lean * Math.PI / 180; return p; };
  const yardKid = (E, k = 1) => { night(E, k); porch(E); E.focus(-12, 0, hz); return E.human(KID, YK[0], YK[1], H); };
  const two = (E, self, yaw = 76, dist = 10.6, y = 2.75, fov = 46) => { E.orbit(V(-12.35, y, hz + 2.5), yaw, 6, dist, { fov }); clearView(E, self, V(-12.35, 0, hz + 2.5)); };
  const kevinOnCrate = (E) => { crate(E, KV[0], KV[1]); const k = kevin(E, 1); k.position.set(KV[0], 0.94, KV[1]); k.rotation.y = H; return k; };
  // big huss shockwave across the square
  const BH = () => W('bighuss', 0);
  const ring = (E, tube = 0.035) => { const m = new T.Mesh(new T.TorusGeometry(1, tube, 8, 96), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    m.rotation.x = H; m.renderOrder = 10; E.add(m); return m; };
  const KS = V(1.0, 0, 59.0);              // where Kevin stops in the square
  const ringAt = (m, t, y = 0.6) => { const r = t < BH() ? -1 : 1.5 + (t - BH()) * 34; m.visible = r > 0 && r < 60; if (!m.visible) return; m.position.set(KS.x, y, KS.z); m.scale.set(r, r, r); m.material.opacity = 0.85 * (1 - r / 60); };

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook-pets', snow: 0.5,
      enter(E) { square(E); this.p = crowdPets(E); E.focus(1, 0, 59); },
      update(E, lt, t) { crowdYap(this.p, t, 1, 0.42); E.camMove({ pos: [1.8, 4.0, 68.0], look: [1.5, 1.5, 57.5], fov: 50 }, { pos: [1.8, 3.4, 66.2], look: [1.5, 1.4, 57.5], fov: 50 }, lt / 2.3); } },
    { at: 'except1', name: 'except', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); },
      update(E, lt, t) { this.k.setExpr('neutral').apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); two(E, this, 74, lerp(10.6, 10.0, lt / 0.8)); },
      leave() { unclear(this); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.5,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); E.hussTimes('huss1').forEach((t0, i) => puff(E, this.k, t0, { turn: (i - 1) * 0.5 })); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0);
        two(E, this, 90, lerp(9.6, 8.6, lt / 0.85), 2.6); },
      leave() { unclear(this); } },
    // ================= THE OTHER PETS =================
    { at: 'cat', name: 'baker-cat', snow: 0.4,
      enter(E) { night(E); this.tb = table(E, 12.2, 5.5, 3.0, 1.8, 2.3); this.c = cat(E, 0.95, true); this.c.position.set(12.4, this.tb.userData.top, 5.3); this.c.rotation.y = -H - 0.55;
        this.b = E.human(BAKER, 14.6, 7.6, -H - 0.7); this.bt = bubble(E, 'MORE BUTTER.', 0.5); this.bf = bubble(E, 'FISH.', 0.62);
        this.f = new T.Group(); const fb = mesh(sphere(0.32, 12, 8), mat('#8ec5e8')); fb.scale.set(1.5, 0.7, 0.45); this.f.add(fb); const ft = mesh(cone(0.26, 0.4, 3), mat('#6aa9d4')); ft.rotation.z = H; ft.position.x = -0.6; this.f.add(ft); E.add(this.f);
        this.f.position.set(11.4, this.tb.userData.top + 0.18, 4.6); warm(E, 0, V(10, 6, 8), 30, 16); E.focus(12, 0, 6); },
      update(E, lt, t) { const talking = t > W('cat', 5) - 0.05; petTalk(this.c, t, talking ? 1 : 0.2); this.b.setExpr(t > W('cat', 8) ? 'unimpressed' : 'happy').apply(E.A.idle(t));
        const hp = headW(this.c, 1.15); popBub(this.bt, t, W('cat', 5), hp, W('cat', 8)); popBub(this.bf, t, W('cat', 8), hp);
        this.f.visible = t > W('cat', 9); this.f.position.y = this.tb.userData.top + 0.18 + (this.f.visible ? backOut(clamp((t - W('cat', 9)) / 0.2)) * 0.15 : 0);
        E.camMove({ pos: [5.8, 4.4, 10.5], look: [12.4, 3.4, 5.4], fov: 46 }, { pos: [6.6, 4.3, 9.8], look: [12.4, 3.4, 5.4], fov: 46 }, lt / 2.9); clearView(E, this, V(12.4, 0, 5.4)); },
      leave() { unclear(this); } },
    { at: 'parrot', name: 'tax-parrot', snow: 0.4,
      enter(E) { night(E); porch(E); this.tb = table(E, -11.6, hz - 1.2, 2.6, 1.6, 2.2); const top = this.tb.userData.top;
        this.p = parrot(E, 0.9, true); this.p.position.set(-11.7, top, hz - 1.0); this.p.rotation.y = H;
        for (let i = 0; i < 4; i++) { const pp = mesh(box(0.9, 0.03, 1.15), whiteM); pp.position.set(-11.0 + (i % 2) * 0.12, top + 0.02 + i * 0.03, hz - 1.6 + i * 0.1); pp.rotation.y = i * 0.18; E.add(pp); }
        const calc = mesh(rbox(0.5, 0.1, 0.7, 0.03), mat('#3a3f47')); calc.position.set(-11.0, top + 0.18, hz - 0.4); E.add(calc);
        const scr = mesh(box(0.36, 0.02, 0.2), new T.MeshStandardMaterial({ color: '#9be27a', emissive: '#4caf50', emissiveIntensity: 0.9 })); scr.position.set(-11.0, top + 0.24, hz - 0.6); E.add(scr);
        this.g = E.human(GRANDMA, -13.4, hz - 2.6, 0.9); this.b = bubble(E, 'DEDUCTIBLE!', 0.5); E.focus(-12, 0, hz - 1); },
      update(E, lt, t) { petTalk(this.p, t, t > W('parrot', 2) ? 1 : 0.3); this.g.setExpr('happy').apply(E.A.idle(t)); popBub(this.b, t, W('parrot', 2), headW(this.p, 0.95));
        E.camMove({ pos: [-6.2, 4.2, hz + 3.0], look: [-11.8, 3.1, hz - 1.2], fov: 46 }, { pos: [-6.8, 4.0, hz + 2.4], look: [-11.8, 3.1, hz - 1.2], fov: 46 }, lt / 1.5); clearView(E, this, V(-11.8, 0, hz - 1.2)); },
      leave() { unclear(this); } },
    { at: 'refund', name: 'refund', snow: 0.4,
      enter(E) { night(E); porch(E); this.g = E.human(GRANDMA, -12.6, hz - 1.2, H); this.p = parrot(E, 0.8, true); this.g.body.add(this.p); this.p.position.set(0.72, 2.05, 0); this.p.scale.setScalar(0.62);
        this.r = sprite(E, refundTex, 2.6, 0.79); this.r.visible = false; this.t0 = W('refund', 3); money(E, this.t0, V(-12.4, 7.5, hz - 1.2), 18); sparks(E, this.t0, V(-12.4, 5.2, hz - 1.2), 8, { color: '#4cc46a' }); E.focus(-12, 0, hz); },
      update(E, lt, t) { const on = t > this.t0; this.g.setExpr(on ? 'joy' : 'happy').apply(on ? E.A.cheer(t) : E.A.idle(t)); petTalk(this.p, t, 0.6);
        this.r.visible = on; if (on) { const k = backOut(clamp((t - this.t0) / 0.18)); this.r.scale.set(2.6 * k, 0.79 * k, 1); this.r.position.set(-12.0, 6.6, hz - 0.8); }
        E.orbit(V(-12.6, 4.4, hz - 1.0), 88, 6, 7.6, { fov: 48, shake: on && t < this.t0 + 0.2 ? 0.12 : 0, t }); } },
    { at: 'dog', name: 'mayor-dog', snow: 0.4,
      enter(E) { square(E); this.s = stage(E); this.d = stageDog(E); this.m = E.human(MAYOR, POD[0] - 3.6, POD[1] - 1.0, Math.PI + 0.6); this.b = bubble(E, 'VOTE WOOF!', 0.55);
        this.poll = sprite(E, pollTex, 3.6, 0.55); this.poll.visible = false; this.tw = W('dog', 8); E.focus(POD[0], 0, POD[1] - 3); },
      update(E, lt, t) { petTalk(this.d, t, 1); popBub(this.b, t, W('dog', 2), headW(this.d, 1.35)); const won = t > this.tw;
        this.m.setExpr(won ? 'shocked' : 'unimpressed').apply(won ? E.A.shrug(t) : E.A.idle(t));
        this.poll.visible = won; if (won) { const k = backOut(clamp((t - this.tw) / 0.2)); this.poll.scale.set(3.6 * k, 0.55 * k, 1); this.poll.position.set(3.7, 5.9, POD[1] - 2.0); }
        E.camMove({ pos: [3.4, 4.0, 52.0], look: [3.8, 3.2, POD[1]], fov: 48 }, { pos: [3.5, 4.0, 53.4], look: [3.8, 3.3, POD[1]], fov: 48 }, lt / 2.8); } },
    // ================= MINE =================
    { at: 'rock', name: 'and-mine', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); },
      update(E, lt, t) { this.k.setExpr('joy').apply({ armRx: -70, armRz: -30, armLz: -4 }); jiggle(this.kv.userData.eyes, 0, 0); two(E, this, 62, 9.6); },
      leave() { unclear(this); } },
    { at: 'rock@4', name: 'rock-close', snow: 0.3,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); },
      update(E, lt, t) { this.k.apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0);
        const z = easeOut(clamp(lt / 0.25)); E.cam([lerp(-8.6, -9.5, z), 1.8, KV[1] + 0.25], [KV[0], 1.4, KV[1]], { fov: lerp(46, 40, z) }); E.overlay.zoomPunch = lt < 0.15 ? 0.06 : 0; } },
    { at: 'kevin', name: 'kevin-tag', snow: 0.3,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); this.tag = sprite(E, tagTex, 1.15, 0.41); this.tag.visible = false; sparks(E, W('kevin', 3), V(KV[0] + 0.4, 2.1, KV[1]), 6); },
      update(E, lt, t) { this.k.apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); const on = t > W('kevin', 3) - 0.05;
        this.tag.visible = on; if (on) { const k = backOut(clamp((t - W('kevin', 3) + 0.05) / 0.18)); this.tag.scale.set(1.15 * k, 0.41 * k, 1); this.tag.position.set(KV[0] + 0.45, 2.05, KV[1] + 0.1); }
        E.cam([-8.9, 2.0, KV[1] + 0.9], [KV[0], 1.7, KV[1] - 0.1], { fov: 42 }); } },
    { at: 'bully', name: 'bully', snow: 0.5,
      enter(E) { night(E); this.b = E.human(BULLY, -6.4, hz + 4.2, -1.73); this.d = dog(E, 0.55, { color: '#e8c39e', ears: '#c9a27a' }); this.d.position.set(-6.9, 0, hz + 6.0); this.d.rotation.y = -1.9;
        this.bb = bubble(E, 'LOL', 0.5); E.focus(-7, 0, hz + 4); },
      update(E, lt, t) { E.talk(this.b, 'bully', t, 'laugh'); this.b.apply(E.A.laughPoint(t)); petTalk(this.d, t, 1); popBub(this.bb, t, W('bully', 4), headW(this.d, 1.1));
        E.camMove({ pos: [-11.6, 2.0, hz + 3.6], look: [-6.4, 3.0, hz + 4.6], fov: 50 }, { pos: [-11.2, 2.0, hz + 3.7], look: [-6.4, 3.0, hz + 4.6], fov: 50 }, lt / 1.2); clearView(E, this, V(-6.4, 0, hz + 4.6)); },
      leave() { unclear(this); } },
    { at: 'believes', name: 'no-bark', snow: 0.3,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); },
      update(E, lt, t) { this.k.apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); E.cam([-9.3, 1.7, KV[1] - 1.0], [KV[0], 1.45, KV[1]], { fov: 42 }); } },
    { at: 'believes@3', name: 'no-blink', snow: 0.2,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); },
      update(E, lt, t) { this.k.apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); E.cam([-10.0, 1.62, KV[1] + 0.05], [KV[0], 1.58, KV[1]], { fov: lerp(34, 30, lt / 0.8) }); } },
    { at: 'believes@6', name: 'believes', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); this.k.root.rotation.y = H + 0.9; sparks(E, W('believes', 8), V(KV[0], 1.8, KV[1]), 8); warm(E, 1, V(-10.5, 3, KV[1] + 1), 10, 8); },
      update(E, lt, t) { this.k.setExpr('happy').apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); two(E, this, 96, lerp(9.0, 8.2, lt / 1.0), 2.3, 44); },
      leave() { unclear(this); } },
    // ================= TRAINING =================
    { at: 'train', name: 'train-wide', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.k.place(-14.6, 0, hz + 3.4, H); this.kv = rider(E, this.k, kevin(E, 1)); },
      update(E, lt, t) { this.k.setExpr('strain'); pushRide(this.k, this.kv, t); E.orbit(V(-13.4, 1.6, hz + 3.4), 66, 14, 11.0, { fov: 46 }); clearView(E, this, V(-13.4, 0, hz + 3.4)); },
      leave() { unclear(this); } },
    { at: 'train@5', name: 'pushups', snow: 0.7,
      enter(E) { this.k = yardKid(E); this.k.place(-14.6, 0, hz + 3.4, H); this.kv = rider(E, this.k, kevin(E, 1)); },
      update(E, lt, t) { this.k.setExpr('strain'); pushRide(this.k, this.kv, t); E.orbit(V(-13.0, 1.6, hz + 3.4), 82, 10, 7.0, { fov: 44 }); clearView(E, this, V(-13.0, 0, hz + 3.4)); },
      leave() { unclear(this); } },
    { at: 'train@9', name: 'kevin-weight', snow: 0.6,
      enter(E) { this.k = yardKid(E); this.k.place(-14.6, 0, hz + 3.4, H); this.kv = rider(E, this.k, kevin(E, 1)); },
      update(E, lt, t) { this.k.setExpr('strain'); pushRide(this.k, this.kv, t); jiggle(this.kv.userData.eyes, t, 1);
        E.orbit(V(-13.9, 2.2, hz + 3.4), 100, 26, 5.6, { fov: 42 }); clearView(E, this, V(-13.9, 0, hz + 3.4)); },
      leave() { unclear(this); } },
    { at: 'huss2', name: 'huss2', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); E.hussTimes('huss2').forEach((t0, i) => puff(E, this.k, t0, { turn: (i - 1) * 0.5, size: 0.42 })); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); two(E, this, 64, 9.4, 2.7); },
      leave() { unclear(this); } },
    // ================= PARTY vs SNOW =================
    { at: 'partying', name: 'pet-party', snow: 0,
      enter(E) { partyEnv(E); this.p = [dog(E, 1.3, { tophat: true }), cat(E, 1.35, true), parrot(E, 1.3, true), dog(E, 1.2, { color: '#e8e0d4' }), cat(E, 1.2, false, '#5a5a62')];
        this.p.forEach((p, i) => { p.position.set(PR.x - 4.6 + i * 2.3, 0, PR.z + (i % 2 ? 1.2 : -1.2)); p.rotation.y = Math.PI + (i - 2) * 0.18; }); E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(t, { heat: 0.3 }); this.p.forEach((p, i) => { const b = Math.abs(Math.sin((t + i * 0.2) * 6.6)); p.userData.body.position.y = b * 0.35; p.userData.body.rotation.z = Math.sin((t + i * 0.3) * 3.3) * 0.25; petTalk(p, t, 1, i * 0.3); });
        E.orbit(V(PR.x, 2.9, PR.z), 170 + lt * 12, 9, 10.5, { fov: 52, shake: 0.04, t }); } },
    { at: 'partying@7', name: 'in-the-snow', snow: 1.0,
      enter(E) { this.k = yardKid(E, 0.8); this.kv = kevinOnCrate(E); this.k.place(YK[0], 0, YK[1] + 0.4, H + 0.5); },
      update(E, lt, t) { this.k.setExpr('determined').apply(Object.assign({}, E.A.sit(), E.A.shiver(t), { legLx: -90, legRx: -90, bob: -0.95 })); jiggle(this.kv.userData.eyes, 0, 0);
        E.orbit(V(-12.3, 2.3, hz + 2.8), 72, 13, lerp(10.5, 9.5, lt / 1.3), { fov: 46 }); clearView(E, this, V(-12.3, 0, hz + 2.8)); },
      leave() { unclear(this); } },
    // ================= CHRISTMAS EVE =================
    { at: 'eve', name: 'eve', snow: 0.6,
      enter(E) { square(E); E.focus(0, 0, 60); },
      update(E, lt, t) { E.camMove({ pos: [-2.0, 18, 30], look: [0, 6, 66], fov: 52 }, { pos: [-1.0, 13, 36], look: [0, 6, 66], fov: 52 }, lt / 1.2); moonAt(E, E.camera.position.clone(), V(0, 12, 70), 30); },
      leave(E) { moonReset(E); } },
    { at: 'talking', name: 'talking', snow: 0.5,
      enter(E) { square(E); this.p = crowdPets(E); E.focus(1, 0, 59); },
      update(E, lt, t) { crowdYap(this.p, t, 1, 0.36); E.camMove({ pos: [3.5, 2.6, 68.5], look: [1.0, 1.6, 57.0], fov: 48 }, { pos: [3.0, 2.4, 66.8], look: [1.0, 1.5, 57.0], fov: 46 }, lt / 1.8); } },
    { at: 'talking@8', name: 'would-not-stop', snow: 0.5,
      enter(E) { square(E); this.p = crowdPets(E); this.h = [0, 1, 2].map(i => E.human(TOWNFOLK(i + 2), -4.0 + i * 4.4, 52.6 - (i % 2) * 1.2, 0.3 - i * 0.3)); E.focus(1, 0, 57); },
      update(E, lt, t) { crowdYap(this.p, t, 1, 0.3); this.h.forEach((h, i) => h.setExpr('scared').apply(Object.assign({}, EARS, { bob: Math.sin((t + i) * 9) * 0.03, headY: Math.sin((t + i) * 7) * 10 })));
        E.cam([1.2, 5.2, 70.0], [1.5, 2.6, 54.0], { fov: 48 }); } },
    { at: 'santa', name: 'santa-flies', snow: 0.5,
      enter(E) { square(E); this.s = sleighRig(E, 1.0); this.q = bubble(E, '?', 1.5, '#d62828'); this.p = crowdPets(E); E.focus(0, 0, 58); },
      update(E, lt, t) { crowdYap(this.p, t, 1, 0.36); const u = lt / 3.1; const p = V(lerp(-18, 16, u), 11.5 + Math.sin(u * 3) * 0.6, 58); this.s.position.copy(p); this.s.rotation.set(0, 0, -0.06); flyRig(this.s, t);
        const sa = this.s.userData.santa; sa.setExpr('shocked').apply(Object.assign({}, E.A.sit(), { armRx: -120, armRz: -70, headZ: -14 })); popBub(this.q, t, W('santa', 3), p.clone().add(V(0.5, 3.6, 0)));
        E.cam([1.0, 2.2, 42], [0.5, 8.0, 58], { fov: 54 }); } },
    { at: 'santa@6', name: 'flying-past', snow: 0.5,
      enter(E) { square(E); this.s = sleighRig(E, 1.0); E.focus(0, 0, 58); },
      update(E, lt, t) { const u = lt / 1.5; this.s.position.set(lerp(-6, 30, u), 13.5 + u * 2, 58); this.s.rotation.set(0, 0, 0.1); flyRig(this.s, t); this.s.userData.santa.setExpr('neutral');
        E.cam([-3.0, 11.0, 74], [2.0, 12.5, 58], { fov: 50 }); } },
    { at: 'speech', name: 'dog-speech', snow: 0.4,
      enter(E) { square(E); this.s = stage(E); this.d = stageDog(E); this.b = bubble(E, 'MY FELLOW DOGS', 0.34); E.focus(POD[0], 0, POD[1] - 2); },
      update(E, lt, t) { petTalk(this.d, t, 1); popBub(this.b, t, W('speech', 4), headW(this.d, 1.3)); E.cam([POD[0] - 2.8, 3.0, POD[1] - 7.4], [POD[0] - 0.4, 3.2, POD[1]], { fov: 44 }); } },
    { at: 'speech@7', name: 'to-himself', snow: 0.4,
      enter(E) { square(E); this.s = stage(E); this.d = stageDog(E); this.p = crowdPets(E); this.p.forEach((p, i) => { p.rotation.y = (i % 2 ? 1 : -1) * 1.6 + i * 0.2; }); this.b = bubble(E, 'BLAH BLAH', 0.5); E.focus(3, 0, 61); },
      update(E, lt, t) { petTalk(this.d, t, 1); popBub(this.b, t, W('speech', 7), headW(this.d, 1.3)); crowdYap(this.p, t, 1, 0.4);
        E.cam([-6.0, 9.0, 47.0], [3.0, 1.8, 62.0], { fov: 50 }); } },
    { at: 'mayorq', name: 'mayor-shout', snow: 0.5,
      enter(E) { square(E); this.m = E.human(MAYOR, 1.2, 54.0, Math.PI + 0.15); this.p = crowdPets(E); E.focus(1, 0, 57); },
      update(E, lt, t) { E.talk(this.m, 'mayorq', t, 'angry'); this.m.apply({ armLx: -150, armRx: -150, armLz: -25, armRz: 25, lean: -6, bob: Math.sin(t * 18) * 0.04 }); crowdYap(this.p, t, 1, 0.4);
        E.cam([0.8, 4.4, 47.2], [1.2, 4.1, 54.0], { fov: 44, shake: 0.12, t }); E.overlay.zoomPunch = lt < 0.2 ? 0.05 : 0; } },
    { at: 'nobody', name: 'nobody-quiet', snow: 0.5,
      enter(E) { square(E); this.p = crowdPets(E); this.m = E.human(MAYOR, 1.2, 54.0, Math.PI + 0.15); E.focus(1, 0, 58); },
      update(E, lt, t) { crowdYap(this.p, t, 1, 0.26); this.m.setExpr('unimpressed').apply(E.A.idle(t)); E.cam([1.5, 13.0, 45.0], [1.5, 1.0, 59.0], { fov: 50 }); } },
    // ================= KEVIN =================
    { at: 'rolled', name: 'kevin-rolls', snow: 0.4,
      enter(E) { square(E); this.p = crowdPets(E); this.kv = kevin(E, 1.0); E.focus(1, 0, 56); },
      update(E, lt, t) { crowdYap(this.p, t, 1, 0.4); const u = easeOut(clamp(lt / 1.6)); const x = lerp(-9.0, KS.x, u); this.kv.position.set(x, 0, KS.z - 3.2); this.kv.rotation.y = Math.PI; this.kv.userData.b.rotation.z = (x - KS.x) / 0.55; jiggle(this.kv.userData.eyes, t, 1 - u);
        E.cam([KS.x - 2.0, 0.9, KS.z - 9.5], [KS.x - 2.6, 1.0, KS.z - 3.2], { fov: 46 }); } },
    { at: 'breath', name: 'kevin-breath', snow: 0.4,
      enter(E) { square(E); this.p = crowdPets(E); this.kv = kevin(E, 1.0); this.kv.position.set(KS.x, 0, KS.z - 3.2); this.kv.rotation.y = Math.PI; E.focus(1, 0, 57); },
      update(E, lt, t) { crowdYap(this.p, t, 1, 0.4); const k = smooth(clamp((t - W('breath', 3)) / 1.3)); this.kv.userData.b.scale.set(1 + 0.32 * k, 1 + 0.45 * k, 1 + 0.32 * k); jiggle(this.kv.userData.eyes, 0, 0);
        const z = easeInOut(clamp((t - W('breath', 0)) / 1.85)); E.cam([KS.x, lerp(1.7, 1.25, z), KS.z - 3.2 - lerp(5.5, 2.9, z)], [KS.x, lerp(1.2, 0.95, z), KS.z - 3.2], { fov: 44 }); } },
    { at: 'bighuss', name: 'HUSS', snow: 0.6,
      enter(E) { square(E); this.kv = kevin(E, 1.0); this.kv.position.set(KS.x, 0, KS.z - 3.2); this.kv.rotation.y = Math.PI; const t0 = BH();
        for (let i = 0; i < 4; i++) E.breath(t0 + i * 0.04, V(KS.x, 0.8, KS.z - 3.9), V((i - 1.5) * 0.45, 0.55, -1), { size: 0.5, life: 0.75, spread: 1.5, n: 4 });
        this.r = ring(E); E.focus(1, 0, 56); },
      update(E, lt, t) { const k = clamp((t - BH()) / 0.12); this.kv.userData.b.scale.set(1.32 - 0.32 * k, 1.45 - 0.45 * k + Math.sin(t * 40) * 0.03 * (1 - k), 1.32 - 0.32 * k); ringAt(this.r, t);
        E.cam([KS.x + 0.4, 1.3, KS.z - 8.6], [KS.x, 1.1, KS.z - 3.2], { fov: 46, shake: t > BH() && t < BH() + 0.6 ? 0.35 : 0, t }); E.overlay.flash = t > BH() && t < BH() + 0.1 ? 0.4 : 0; E.overlay.flashColor = '#ffffff'; E.overlay.zoomPunch = t > BH() && t < BH() + 0.2 ? 0.08 : 0; } },
    { at: 'bighuss', offset: 0.9, name: 'blast', snow: 0.8,
      enter(E, s) { square(E); this.p = crowdPets(E); this.kv = kevin(E, 1.0); this.kv.position.set(KS.x, 0, KS.z - 3.2); this.kv.rotation.y = Math.PI; this.r = ring(E, 0.012); this.t0 = BH() + 0.9;
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; E.breath(this.t0 + 0.02, V(KS.x, 0.4, KS.z - 3.2), V(Math.cos(a), 0.12, Math.sin(a)), { size: 0.9, life: 1.1, spread: 7, color: '#ffffff', opacity: 0.85, n: 1 }); } E.focus(1, 0, 58); },
      update(E, lt, t) { const R = 1.0 + lt * 9; this.r.visible = R < 30; this.r.position.set(KS.x, 0.5, KS.z - 3.2); this.r.scale.set(R, R, R * 8); this.r.material.opacity = 0.9 * (1 - R / 30); this.p.forEach(p => { const d = Math.hypot(p.position.x - KS.x, p.position.z - KS.z + 3.2); const hit = R > d; petTalk(p, t, hit ? 0 : 1, p.userData.ph);
          if (hit) { p.userData.sp.visible = false; p.userData.body.rotation.x = -0.25; } else { yap(p.userData.sp, t, WORDS[p.userData.kind], p.userData.ph, 0.4); p.userData.sp.position.copy(headW(p, 1.15)); } });
        E.cam([KS.x - 0.5, 8.5, KS.z - 15.5], [KS.x, 0.5, KS.z + 0.5], { fov: 50 }); } },
    { at: 'silent', name: 'silent', snow: 0.4,
      enter(E) { square(E); this.p = crowdPets(E); this.p.forEach(p => { p.lookAt(KS.x, 0, KS.z - 3.2); }); this.kv = kevin(E, 1.0); this.kv.position.set(KS.x, 0, KS.z - 3.2); E.focus(1, 0, 58); },
      update(E, lt, t) { this.p.forEach(p => { p.userData.sp.visible = false; jiggle(p.userData.eyes, 0, 0); }); E.cam([KS.x + 0.5, 4.0, KS.z - 12.5], [KS.x, 1.2, KS.z + 0.5], { fov: 48 }); } },
    { at: 'silent@5', name: 'santa-lands', snow: 0.6,
      enter(E) { square(E); this.s = sleighRig(E, 1.0); this.kv = kevin(E, 1.0); this.kv.position.set(KS.x, 0, KS.z - 3.2); this.tl = W('silent', 6) + 0.1; this.ws = W('silent', 5) - 0.1;
        for (let i = 0; i < 10; i++) E.breath(this.tl + i * 0.035, V(KS.x + (i % 2 ? 1 : -1) * 1.6, 0.4, KS.z + 3 + i * 0.6), V((i % 2 ? 1 : -1) * 0.8, 0.6, 0.3), { size: 0.7, life: 0.7, spread: 2.5, color: '#ffffff', opacity: 0.8, rise: 0.3 }); E.focus(1, 0, 60); },
      update(E, lt, t) { let p, pitch = 0; if (t < this.tl) { const u = clamp((t - this.ws) / (this.tl - this.ws)); p = V(KS.x - 2, lerp(12, 0, easeIn(u * 0.7 + 0.3 * u * u)), lerp(84, KS.z + 3, u)); pitch = -0.3 * (1 - u); }
        else { const u = easeOut(clamp((t - this.tl) / 0.45)); p = V(KS.x - 2, 0, KS.z + 3 - 2.5 * u); }
        this.s.position.copy(p); this.s.rotation.set(0, H, pitch); flyRig(this.s, t < this.tl + 0.45 ? t : this.tl + 0.45);
        E.cam([KS.x + 1.5, 2.8, KS.z - 11.0], [KS.x - 1.0, 2.2, KS.z + 3.0], { fov: 50, shake: t > this.tl && t < this.tl + 0.3 ? 0.25 : 0, t }); } },
    { at: 'sat', name: 'pets-sit', snow: 0.4,
      enter(E) { square(E); this.p = crowdPets(E); this.p.forEach(p => { p.lookAt(KS.x, 0, KS.z - 3.2); }); this.kv = kevin(E, 1.0); this.kv.position.set(KS.x, 0, KS.z - 3.2); this.kv.rotation.y = Math.PI; E.focus(1, 0, 58); },
      update(E, lt, t) { this.p.forEach((p, i) => { p.userData.sp.visible = false; petSit(p, backOut(clamp((t - W('sat', 2) - i * 0.04) / 0.25))); }); E.cam([KS.x + 0.4, 5.0, KS.z - 13.0], [KS.x, 0.9, KS.z - 0.5], { fov: 50 }); } },
    { at: 'listening', name: 'listening', snow: 0.4,
      enter(E) { square(E); this.kv = kevin(E, 1.0); this.kv.position.set(KS.x, 0, KS.z - 3.2); this.kv.rotation.y = Math.PI + 0.5;
        this.sa = E.human(SANTA, KS.x - 1.4, KS.z - 2.2, Math.PI - 0.95); beard(this.sa); this.k = E.human(KID, KS.x + 1.5, KS.z - 2.4, Math.PI + 0.75); this.gl = glow(E, 2.0); this.t0 = W('listening', 7);
        sparks(E, this.t0, V(KS.x, 1.6, KS.z - 3.2), 10, { color: GOLD }); E.focus(1, 0, 57); },
      update(E, lt, t) { this.sa.setExpr('joy').apply({ legLx: -80, legRx: -30, bob: -0.85, armRx: -60, armRz: -10, lean: 22 }); this.k.setExpr('joy').apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0);
        const g = clamp((t - this.t0) / 0.3); this.gl.position.set(KS.x, 0.6, KS.z - 3.2); this.gl.scale.setScalar(0.5 + 2.6 * g);
        E.camMove({ pos: [KS.x - 0.2, 3.6, KS.z - 14.5], look: [KS.x, 2.1, KS.z - 2.6], fov: 46 }, { pos: [KS.x - 0.2, 2.8, KS.z - 11.4], look: [KS.x, 1.6, KS.z - 2.8], fov: 44 }, lt / 2.6); } },
    // ================= NOW =================
    { at: 'again', name: 'again', snow: 0.5,
      enter(E) { square(E); this.p = crowdPets(E); E.focus(1, 0, 59); },
      update(E, lt, t) { crowdYap(this.p, t, t > W('again', 4) ? 1 : 0, 0.42); E.camMove({ pos: [-2.5, 8.5, 72], look: [1.5, 1.4, 57.5], fov: 50 }, { pos: [-1.5, 6.5, 70], look: [1.5, 1.4, 57.5], fov: 50 }, lt / 2.2); } },
    { at: 'except3', name: 'still-training', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.k.place(-14.6, 0, hz + 3.4, H); this.kv = rider(E, this.k, kevin(E, 1)); kband(this.kv); },
      update(E, lt, t) { this.k.setExpr('determined'); pushRide(this.k, this.kv, t); jiggle(this.kv.userData.eyes, 0, 0);
        E.orbit(V(-12.8, 1.9, hz + 3.4), 96, 24, 9.5, { fov: 44 }); clearView(E, this, V(-12.8, 0, hz + 3.4)); },
      leave() { unclear(this); } },
    { at: 'huss3', name: 'final-huss', snow: 0.7,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); kband(this.kv); const ts = E.hussTimes('huss3');
        ts.slice(0, 3).forEach((t0, i) => { puff(E, this.k, t0, { turn: (i - 1) * 0.5, size: 0.4 }); E.breath(t0 + 0.02, V(KV[0] + 0.5, 1.5, KV[1]), V(1, 0.2, 0), { size: 0.22, life: 0.6, spread: 1.0 }); }); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); two(E, this, 86, 9.2, 2.7); },
      leave() { unclear(this); } },
    { at: 'huss3@3', name: 'finale-wide', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.kv = kevinOnCrate(E); kband(this.kv); E.hussTimes('huss3').slice(3).forEach((t0, i) => { puff(E, this.k, t0, { turn: (i - 1) * 0.5, size: 0.4 }); E.breath(t0 + 0.02, V(KV[0] + 0.5, 1.5, KV[1]), V(1, 0.2, 0), { size: 0.22, life: 0.6, spread: 1.0 }); }); },
      update(E, lt, t) { this.k.setExpr('determined').apply(E.A.idle(t)); jiggle(this.kv.userData.eyes, 0, 0); const cam = V(lerp(-3.5, -1.5, lt / 1.6), lerp(6.0, 8.0, lt / 1.6), hz + lerp(11.0, 14.0, lt / 1.6));
        E.cam(cam.toArray(), [-12.0, 2.8, hz + 2.2], { fov: 48 }); moonAt(E, cam, V(-12, 6, hz + 2), 12); clearView(E, this, V(-12.0, 0, hz + 2.2)); },
      leave(E) { unclear(this); moonReset(E); } },
  ];
  return shots;

  function table(E, x, z, w = 2.6, d = 1.6, hgt = 2.6) { const g = new T.Group(); g.position.set(x, 0, z);
    const top = mesh(rbox(w, 0.18, d, 0.05), mat('#c08a4f')); top.position.y = hgt; g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mesh(box(0.14, hgt, 0.14), mat('#8a5a2b')); l.position.set(sx * (w / 2 - 0.15), hgt / 2, sz * (d / 2 - 0.15)); g.add(l); }
    g.userData.top = hgt + 0.09; return E.add(g); }
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.1 }, { at: 'hook@3', sfx: 'chatter_s' },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'crickets', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'cat@5', sfx: 'plops' }, { at: 'cat@9', sfx: 'splat' }, { at: 'parrot@2', sfx: 'squawk' }, { at: 'refund@3', sfx: 'bell' }, { at: 'refund@3', sfx: 'sparkle', offset: 0.05 },
  { at: 'dog@2', sfx: 'woof' }, { at: 'dog@8', sfx: 'cheer' },
  { at: 'rock', music: 'duck' }, { at: 'rock@5', sfx: 'scratch', offset: 0.36 }, { at: 'kevin@3', sfx: 'sparkle' }, { at: 'kevin', sfx: 'crickets', offset: 0.6 },
  { at: 'believes', music: 'night' }, { at: 'believes@8', sfx: 'sparkle' },
  { at: 'train', sfx: 'whoosh', offset: -0.1 }, { at: 'train@9', sfx: 'punch' },
  { at: 'partying', music: 'party' }, { at: 'partying@7', music: 'muffled' },
  { at: 'eve', music: 'musicbox' }, { at: 'eve', sfx: 'jingle', offset: 0.1 },
  { at: 'talking', music: 'stop' }, { at: 'talking', sfx: 'chatter' }, { at: 'talking@8', sfx: 'chatter' },
  { at: 'santa', sfx: 'chatter' }, { at: 'santa@3', sfx: 'jingle' }, { at: 'santa@6', sfx: 'whoosh' },
  { at: 'speech', sfx: 'chatter_s' }, { at: 'speech@7', sfx: 'chatter' }, { at: 'mayorq', sfx: 'chatter_s' }, { at: 'nobody', sfx: 'chatter' },
  { at: 'rolled', music: 'tension' }, { at: 'rolled', sfx: 'chatter_s' },
  { at: 'breath@3', sfx: 'inhale' }, { at: 'breath@3', music: 'riser' },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', sfx: 'zap', offset: 0.05 }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.9 },
  { at: 'silent', sfx: 'crickets', offset: 0.1 }, { at: 'silent@5', sfx: 'jingle', offset: -0.2 }, { at: 'silent@6', sfx: 'boom_soft', offset: 0.1 },
  { at: 'sat@2', sfx: 'plops' },
  { at: 'listening', music: 'triumph' }, { at: 'listening@7', sfx: 'sparkle' },
  { at: 'again', music: 'musicbox' }, { at: 'again@4', sfx: 'chatter_s' },
  { at: 'except3', sfx: 'whoosh', offset: -0.08 },
  { at: 'huss3', music: 'finale' },
];
