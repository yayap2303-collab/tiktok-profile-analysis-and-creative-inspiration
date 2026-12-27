// "In this town, every grandma has a superpower. Except mine."  (Christmas snowstorm)
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, torus, mat, labelTex, canvasTex, clamp, lerp, smooth, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const BULLY = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const DJ = { skin: '#9c6a45', shirt: '#1d1d24', style: 'dj', pants: '#222', hat: 'cap', capColor: '#ff3d9a', headphones: true, face: { shades: true } };
const TYLER = { skin: '#e8b48c', shirt: '#3498db', style: 'hoodie', pants: '#34495e', hair: 'spiky', hairColor: '#a0522d', scarf: '#ffffff' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });
// superhero grandmas: [0] Tyler's (flies), [1] the mayor's (lifts a bus), [2] the baker's (lasers), [3] the bully's, [4..5] extras
const SUPER = [
  { o: { skin: '#f5d0b5', shirt: '#7d5fff', style: 'cardigan', pants: '#4b3b8f', hair: 'bun', hairColor: '#e8e8e8', face: { glasses: true }, shoes: '#3a2a4a' }, cape: '#e23b3b' },
  { o: { skin: '#e8b48c', shirt: '#2fae62', style: 'cardigan', pants: '#2a5d3c', hair: 'bun', hairColor: '#d9d9d9', hat: 'tophat', shoes: '#3b2a1e' }, cape: '#1f6fe0' },
  { o: { skin: '#c98d62', shirt: '#ffffff', style: 'apron', pants: '#5d4037', hair: 'bun', hairColor: '#f0f0f0', face: { glasses: true }, shoes: '#3b2a1e' }, cape: '#ff8a1f' },
  { o: { skin: '#9c6a45', shirt: '#ff6b9a', style: 'cardigan', pants: '#7a3150', hair: 'curly', hairColor: '#e0e0e0', shoes: '#2b2b2b' }, cape: '#ffd23f' },
  { o: { skin: '#f2c7a5', shirt: '#1abc9c', style: 'cardigan', pants: '#16695c', hair: 'long', hairColor: '#cfcfcf', face: { glasses: true }, shoes: '#2b2b2b' }, cape: '#9b59b6' },
  { o: { skin: '#6e4a32', shirt: '#e67e22', style: 'cardigan', pants: '#6b3e16', hair: 'bun', hairColor: '#ececec', shoes: '#2b2b2b' }, cape: '#2ecc71' },
];

const H = Math.PI / 2, YEL = '#ffe14a', GOLD = '#ffc93c';
const TRAY = { armLx: -62, armRx: -62, armLz: 12, armRz: -12 };          // both hands out, holding a tray
const HERO = { armLz: -30, armRz: 30, armLx: 12, armRx: 12, headX: -8 };   // fists on hips, chin up
const FLY = (t, ph = 0) => ({ lean: 80, armRx: -176, armRz: -4, armLx: -14, armLz: -12, legLx: 6, legRx: -6, headX: -62, bob: Math.sin((t + ph) * 3) * 0.08 });
const LIFT = { armLx: -178, armRx: -178, armLz: -8, armRz: 8 };

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const hz = E.town.homeZ, pz = E.town.partyZ, PR = E.party.root.position;
  const YK = [-12.6, hz + 1.7];             // kid's spot in the yard (faces +x)
  const GM = [-12.9, hz - 1.6];             // grandma's spot next to him
  const TR = [-9.5, 61.5];                  // town Christmas tree, in front of the hall
  const TH = E.town.houses[18];             // Tyler's house: right side, front faces -x at x=16.5
  const THZ = TH.position.z;
  const DEEP = 7.2;                         // snow level at the height of the storm
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s;
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR[0], 0, TR[1]); E.town.root.add(tree);
  // the storm: a snow slab that rises over the whole town (top surface at group y)
  const snowM = mat('#f4f8fd');
  const deep = new T.Group(); deep.visible = false; E.town.root.add(deep);
  { const slab = mesh(box(150, 1, 470), snowM, { cast: false }); slab.position.set(0, -0.5, -120); deep.add(slab);
    const R = rng(7); for (let i = 0; i < 90; i++) { const d = mesh(sphere(3 + R() * 3.5, 10, 6), snowM, { cast: false }); d.scale.set(1, 0.16, 1); d.position.set((R() - 0.5) * 120, 0, 85 - R() * 400); deep.add(d); } }
  const setDeep = (y) => { deep.visible = y > 0.02; deep.position.y = y; };

  // ---------------- lighting ----------------
  const houses = E.town.houses, wm = E.town.windowMats, lamps = E.town.lampBulbs;
  const tb = tree.userData.bulbs, tstar = tree.userData.star;
  const town = (E, k = 1, sky = 1) => {
    wm.forEach(m => { m.emissiveIntensity = k; }); lamps.forEach(b => { b.material.emissiveIntensity = 0.05 + 2.45 * k; });
    E.town.xmas.forEach(im => { im.material.emissiveIntensity = 0.08 + 2.12 * k; });
    E.town.partySignMat.emissiveIntensity = 0.03 + 1.57 * k; E.town.partyWinMat.emissiveIntensity = 1.4 * k;
    tb.forEach((b, i) => { b.material.emissiveIntensity = k > 0.5 ? 1.4 : 0; }); tstar.material.emissiveIntensity = k > 0.5 ? 2.1 : 0;
    E.hemi.intensity = lerp(0.4, 0.85, sky); E.sun.intensity = lerp(0.45, 0.95, sky); E.amb.intensity = lerp(0.07, 0.18, sky);
  };
  const night = (E, k = 1, sky = 1) => { E.setEnv('winter-night'); town(E, k, sky); };
  const day = (E) => { E.setEnv('winter-day'); };
  const partyLights = (E, k = 1) => { const c = ['#ff4fa3', '#3fd2ff', '#ffd23f'];
    [[-8, 11, 0], [8, 11, 4], [0, 11, -8]].forEach((p, i) => { E.points[i].position.set(PR.x + p[0], p[1], PR.z + p[2]); E.points[i].color.set(c[i]); E.points[i].intensity = 140 * k; E.points[i].distance = 45; }); };
  const partyEnv = (E, k = 1) => { E.setEnv('party'); E.party.wallLights.forEach(b => b.material.emissiveIntensity = 1.6 * k); E.party.ball.material.emissiveIntensity = 0.35 * k;
    E.hemi.intensity = lerp(0.2, 0.75, k); E.sun.intensity = lerp(0.12, 0.75, k); E.amb.intensity = lerp(0.07, 0.25, k); partyLights(E, k); };
  const porch = (E, i = 0, y = 6.2) => { E.points[i].position.set(-14.8, y, hz + 0.4); E.points[i].color.set('#ffd9a0'); E.points[i].intensity = 26; E.points[i].distance = 22; };
  const warm = (E, i, pos, k = 18, d = 14, c = '#ffcf7a') => { E.points[i].position.copy(pos); E.points[i].color.set(c); E.points[i].intensity = k; E.points[i].distance = d; };
  const MOON0 = E.town.moon.position.clone();
  const moonAt = (E, from, to, lift = 0, dist = 260) => { const d = to.clone().sub(from).normalize(); E.town.moon.position.copy(from).addScaledVector(d, dist); E.town.moon.position.y += lift; };
  const moonReset = (E) => E.town.moon.position.copy(MOON0);
  // storm snow: faster, bigger flakes, blown sideways by sliding the snow field
  const storm = (E, t, k = 1) => { E.snow.speed = lerp(2.2, 9, k); E.snow.points.material.size = lerp(0.32, 0.5, k);
    E.snowCenter = E.camera.position.clone().add(V(-((t * 14 * k) % 30) + 15, 0, 0)); };
  const calm = (E) => { E.snow.speed = 2.2; E.snow.points.material.size = 0.32; E.snowCenter = null; };

  // ---------------- props ----------------
  const cape = (h, color) => { const piv = new T.Group(); piv.position.set(0, 1.95, -0.58); h.body.add(piv);
    const c = mesh(rbox(2.25, 2.8, 0.08, 0.04), mat(color)); c.position.y = -1.4; piv.add(c);
    const col = mesh(rbox(2.35, 0.24, 0.34, 0.1), mat(color)); col.position.set(0, 0, 0.12); piv.add(col);
    piv.rotation.x = 0.14; h.cape = piv; h.capeMat = c.material; return piv; };
  const flap = (h, t, amt = 1, base = 0.16) => { if (h.cape) h.cape.rotation.x = base + amt * (0.14 + 0.1 * Math.sin(t * 11 + h.root.position.x * 0.7)); };
  const hero = (E, i, x, z, rot = 0, y = 0) => { const s = SUPER[i]; const h = E.human(s.o, x, z, rot); h.root.position.y = y; cape(h, s.cape); return h; };
  const busM = mat('#f7c31b');
  const bus = (E) => { const g = new T.Group();
    const b = mesh(rbox(7.2, 2.6, 2.6, 0.3), busM); b.position.y = 1.9; g.add(b);
    const win = mesh(box(6.0, 0.85, 2.66), mat('#2b3d52')); win.position.set(-0.25, 2.5, 0); g.add(win);
    const st = mesh(box(7.24, 0.16, 2.64), mat('#1d1d1d')); st.position.y = 1.5; g.add(st);
    for (const x of [-2.3, 2.3]) for (const z of [-1.25, 1.25]) { const w = mesh(cyl(0.62, 0.62, 0.42, 14), mat('#1d1d1d')); w.rotation.x = H; w.position.set(x, 0.62, z); g.add(w); }
    const lamp = mesh(sphere(0.2, 8, 6), mat('#fff3c4', { emissive: '#ffd27a' })); lamp.position.set(3.62, 1.2, 0.8); g.add(lamp);
    return E.add(g); };
  const cookieM = mat('#d9a066'), chipM = mat('#4a2b1a');
  const cookie = (s = 1) => { const g = new T.Group(); const c = mesh(cyl(0.5, 0.52, 0.14, 18), cookieM); g.add(c);
    for (let i = 0; i < 6; i++) { const a = i * 2.4, r = 0.12 + (i % 3) * 0.13; const ch = mesh(sphere(0.07, 6, 4), chipM); ch.position.set(Math.cos(a) * r, 0.07, Math.sin(a) * r); g.add(ch); }
    g.scale.setScalar(s); return g; };
  const goldM = new T.MeshStandardMaterial({ color: '#ffd36a', emissive: '#ffb31a', emissiveIntensity: 1.4, roughness: 0.5 });
  const goldCookie = (s = 1) => { const g = cookie(s); g.children[0].material = goldM; return g; };
  const tray = (E, n = 6, gold = false) => { const g = new T.Group(); const t = mesh(rbox(3.0, 0.12, 2.0, 0.05), mat('#c7ccd3', { roughness: 0.35 })); g.add(t);
    const cs = []; for (let i = 0; i < n; i++) { const c = gold ? goldCookie(0.95) : cookie(0.95); c.position.set(-0.95 + (i % 3) * 0.95, 0.13, -0.45 + Math.floor(i / 3) * 0.9); g.add(c); cs.push(c); }
    g.userData.cookies = cs; return E.add(g); };
  const hand = (ch, side = 1) => { ch.root.updateMatrixWorld(true); return (side > 0 ? ch.armR : ch.armL).userData.hand.getWorldPosition(new T.Vector3()); };
  const fwd = (ch) => V(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y));
  const holdTray = (tr, ch, out = 0.7, up = 0.55) => { const m = hand(ch, 1).add(hand(ch, -1)).multiplyScalar(0.5); tr.position.copy(m).addScaledVector(fwd(ch), out); tr.position.y += up; tr.rotation.set(0, ch.root.rotation.y, 0); return tr; };
  const toast = (E) => { const g = new T.Group(); const m = new T.MeshStandardMaterial({ color: '#f1dfb8', roughness: 0.85 }); const s = mesh(rbox(1.1, 1.2, 0.24, 0.12), m); s.position.y = 0.6; g.add(s);
    const top = mesh(sphere(0.58, 14, 8), m); top.scale.set(1, 0.42, 0.21); top.position.y = 1.2; g.add(top); g.userData.m = m; return E.add(g); };
  const toastK = (tg, k) => tg.userData.m.color.set('#f1dfb8').lerp(new T.Color('#c27a2c'), clamp(k));
  const table = (E, x, z, w = 2.6, d = 1.6, hgt = 2.6) => { const g = new T.Group(); g.position.set(x, 0, z);
    const top = mesh(rbox(w, 0.18, d, 0.05), mat('#c08a4f')); top.position.y = hgt; g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mesh(box(0.14, hgt, 0.14), mat('#8a5a2b')); l.position.set(sx * (w / 2 - 0.15), hgt / 2, sz * (d / 2 - 0.15)); g.add(l); }
    g.userData.top = hgt + 0.09; return E.add(g); };
  const beamM = new T.MeshBasicMaterial({ color: '#ff2b2b', transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  const beam = (E) => { const m = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1, 8, 1, true), beamM); m.renderOrder = 9; m.visible = false; return E.add(m); };
  const beamBetween = (m, a, b) => { const d = b.clone().sub(a); const len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.visible = true; };
  const eye = (ch, side) => { ch.root.updateMatrixWorld(true); return ch.headMesh.localToWorld(V(side * 0.26, 0.06, 0.62)); };
  const ice = (E, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: '#c8ecff', transparent: true, opacity: 0.45, roughness: 0.12, emissive: '#7cc8ff', emissiveIntensity: 0.25, depthWrite: false }));
    m.renderOrder = 7; return E.add(m); };
  const bulbCols = ['#ff3b3b', '#3bff6e', '#3b8bff', '#ffd23b', '#ff6bd6'];
  // a string of bulbs from a to b; set(k) lights the first k fraction
  const lightString = (E, a, b, n = 16, sag = 0.35) => { const g = new T.Group(); E.add(g); const bulbs = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); const p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * sag;
      const c = bulbCols[i % 5]; const m = new T.Mesh(sphere(0.17, 8, 6), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0 })); m.position.copy(p); g.add(m); bulbs.push(m); }
    g.add(P.cable(a.toArray(), b.toArray(), { sag, color: '#1e3b1e', r: 0.03 }));
    return { g, bulbs, set(k, t = 0, blink = 0) { bulbs.forEach((m, i) => { const on = i / n < k; const bl = blink ? (Math.sin(t * 13 + i * 2.1) > 0.3 ? 1 : 0.15) : 1;
      m.material.emissiveIntensity = on ? 1.8 * bl : 0; m.material.color.set(bulbCols[i % 5]).multiplyScalar(on ? 1 : 0.25); }); } }; };
  const sweatband = (h) => { const b = mesh(torus(0.69, 0.11, 8, 24), mat('#e23b3b')); b.rotation.x = H; b.position.y = 1.0; h.head.add(b); return b; };

  // ---------------- fx helpers ----------------
  const yardKid = (E, k = 1) => { night(E, k); porch(E); E.focus(-12, 0, hz); return E.human(KID, YK[0], YK[1], H); };
  const puff = (E, ch, t0, o = {}) => E.breath(t0, E.mouthPos(ch), E.facing(ch).applyAxisAngle(V(0, 1, 0), o.turn || 0).add(V(0, o.up ?? 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, o));
  const sparks = (E, t0, pos, n = 7, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t0; E.breath(t0 + (i % 3) * 0.025, pos, V(Math.cos(a), 0.55 + Math.sin(a * 1.7) * 0.5, Math.sin(a)), Object.assign({ size: 0.15, life: 0.5, spread: 1.5, rise: 0.4, color: YEL, opacity: 0.95, glow: 1.6, n: 1 }, o)); } };
  const crumbs = (E, t0, pos, n = 6) => { for (let i = 0; i < n; i++) { const a = i * 2.1; E.breath(t0 + i * 0.03, pos, V(Math.cos(a) * 0.6, -0.4, Math.sin(a) * 0.6), { size: 0.1, life: 0.45, spread: 0.8, rise: -0.6, color: '#c98a4a', opacity: 1, n: 1 }); } };
  const steam = (E, t0, pos, n = 4) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.22, pos.clone().add(V((i % 2 - 0.5) * 0.8, 0, 0)), V(0, 1, 0), { size: 0.28, life: 1.1, spread: 0.4, rise: 0.9, color: '#ffffff', opacity: 0.55, n: 1 }); };
  const glowTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,140,0.95)'); g.addColorStop(0.45, 'rgba(255,215,60,0.45)'); g.addColorStop(1, 'rgba(255,200,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const glow = (E, s = 4) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const bolts = (E, n = 1, s = 0.45, color = YEL) => Array.from({ length: n }, () => { const b = E.add(P.boltMesh(color, s)); b.userData.s0 = b.scale.x; b.visible = false; return b; });
  const showBolt = (E, b, pos, k, sc = 1) => { b.visible = k > 0 && k < 1; if (!b.visible) return; b.position.copy(pos); b.quaternion.copy(E.camera.quaternion); b.scale.setScalar(b.userData.s0 * sc * (0.6 + 0.8 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2))); b.material.opacity = 1 - k * k; };
  const sprite = (E, tex, w, h) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); sp.scale.set(w, h, 1); sp.renderOrder = 11; return E.add(sp); };
  const recipeTex = labelTex('RECIPE?', { w: 420, h: 128, bg: '#ffffff', fg: '#16161d', font: '900 86px "TikTok Sans", sans-serif', border: '#16161d', radius: 40 });
  const cntTex = {}; const countLabel = (n) => cntTex[n] || (cntTex[n] = labelTex('x' + n, { w: 256, h: 128, bg: '#ffffff', fg: '#d9822b', font: '900 96px "TikTok Sans", sans-serif', border: '#d9822b', radius: 40 }));
  const dayTex = labelTex('EVERY MORNING', { w: 640, h: 120, bg: '#ffffff', fg: '#16161d', font: '900 76px "TikTok Sans", sans-serif', border: '#16161d', radius: 30 });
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
  // shockwave ring from the kid's yard
  const ringC = V(YK[0] + 4, 0, YK[1]);
  const ringR = (t) => t < W('bighuss', 0) ? -1 : 4 + (t - W('bighuss', 0)) * 45;
  const ring = (E) => { const m = new T.Mesh(new T.TorusGeometry(1, 0.035, 8, 96), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    m.rotation.x = H; m.renderOrder = 8; return E.add(m); };
  const ringAt = (m, t, y) => { const r = ringR(t); m.visible = r > 0; if (!m.visible) return; m.position.set(ringC.x, y, ringC.z); m.scale.set(r, r, Math.max(1, r * 0.06)); m.material.opacity = clamp(1.2 - r / 260); };
  // the snow level over time during the storm part
  const deepAt = (t) => { const a = W('buried', 1), b = W('buried', 8) + 0.3, c = W('bighuss', 0) + 0.15, d = c + 1.6;
    if (t < a) return 0; if (t < b) return DEEP * easeInOut(clamp((t - a) / (b - a))); if (t < c) return DEEP; return DEEP * (1 - easeIn(clamp((t - c) / (d - c)))); };
  const onSnow = (h, t, extra = 0) => { h.root.position.y = deepAt(t) + extra; return h; };

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook-fly', snow: 0.5,
      enter(E) { night(E); this.g = [0, 4, 5].map((k, i) => { const h = hero(E, k, 20, 7 - i * 3.5, -H, 9.5 + i * 1.8); h.ph = i * 0.4; return h; }); E.focus(0, 8, 4); },
      update(E, lt, t) { const cam = V(0.5, 2.4, 22);
        this.g.forEach((h, i) => { h.root.position.x = 11 - lt * 26 + i * 5.5; h.setExpr('determined').apply(FLY(t, h.ph)); flap(h, t, 1.6, 0.9); });
        E.cam(cam.toArray(), [0, 11.5, 2], { fov: 54 }); moonAt(E, cam, V(-2, 13, 2), 0); E.overlay.speed = 0.25; },
      leave(E) { moonReset(E); } },
    { at: 'hook@4', name: 'hook-heroes', snow: 0.5,
      enter(E) { night(E); this.g = [4, 1, 0, 2, 5].map((k, i) => hero(E, k, (i - 2) * 2.15, -2 - Math.abs(i - 2) * 1.7, -(i - 2) * 0.12)); this.gl = this.g.map(() => glow(E, 5)); this.tp = W('hook', 7);
        this.g.forEach((h, i) => sparks(E, this.tp + i * 0.04, E.headPos(h, 0.4), 6, { spread: 1.4 })); E.focus(0, 0, -2); },
      update(E, lt, t) { const up = easeOut(clamp((t - this.tp) / 0.35));
        this.g.forEach((h, i) => { h.root.position.y = up * (i === 2 ? 1.6 : 0.5) + Math.sin(t * 3 + i) * 0.05 * up; h.setExpr(up > 0.2 ? 'smirk' : 'determined').apply(HERO); flap(h, t, 1.3);
          this.gl[i].position.copy(E.headPos(h, -1.6)).add(V(0, 0, -1.2)); const s = 5 + up * 2.5; this.gl[i].scale.set(s, s * 1.4, 1); this.gl[i].material.opacity = 0.35 + up * 0.6; });
        E.camMove({ pos: [0, 1.4, 15.5], look: [0, 4.6, -2], fov: 50 }, { pos: [0, 1.7, 12.2], look: [0, 5.0, -2], fov: 50 }, lt / 1.5, easeOut); } },
    { at: 'except1', name: 'except', snow: 0.6,
      enter(E) { this.k = yardKid(E); this.g = E.human(GRANDMA, GM[0], GM[1], H); this.tr = tray(E, 6); },
      update(E, lt, t) { this.k.setExpr(lt < 0.3 ? 'neutral' : 'unimpressed').apply(E.A.idle(t)); this.g.setExpr('happy').apply(Object.assign(E.A.idle(t, 1), TRAY)); holdTray(this.tr, this.g);
        const k = clamp((t - W('except1', 1)) / 0.12); E.orbit(V(-12.7, 3.9, hz + 0.05), 90, 4, lerp(13.5, 10.2, smooth(k)), { fov: 44 }); E.overlay.zoomPunch = k > 0 && k < 1 ? 0.035 : 0; } },
    { at: 'huss1', name: 'kid-huss', snow: 0.8,
      enter(E) { this.k = yardKid(E); for (const t0 of E.hussTimes('huss1')) puff(E, this.k, t0, { turn: -0.6 }); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.punch(t)); E.orbit(V(-12.6, 3.3, hz + 1.2), 52, 5, 10.5, { fov: 46 }); } },
    // ================= THE TOWN =================
    { at: 'fly', name: 'tyler-fly', snow: 0.5,
      enter(E) { night(E); this.g = hero(E, 0, 14.2, THZ - 22, 0, 9.5); E.focus(14, 6, THZ - 10); },
      update(E, lt, t) { const p = V(14.2, 9.5 + Math.sin(t * 2.5) * 0.3, THZ - 22 + lt * 9); this.g.root.position.copy(p); this.g.setExpr('joy').apply(FLY(t)); flap(this.g, t, 1.8, 0.95);
        E.orbit(p.clone().add(V(0, 0.6, 0)), -38 + lt * 6, 10, 10.5, { fov: 50 }); E.overlay.speed = 0.3; } },
    { at: 'fly@6', name: 'lights-string', snow: 0.5,
      enter(E) { night(E); this.g = hero(E, 0, 15.4, THZ - 6.2, 0, 6.6); this.ty = E.human(TYLER, 11.6, THZ - 1.5, -H + 0.5); this.t0 = W('fly', 6) - 0.05; this.t1 = L('fly').end - 0.05;
        this.ls = lightString(E, V(16.3, 6.55, THZ - 5.4), V(16.3, 6.55, THZ + 5.4), 18, 0.3); E.focus(15, 4, THZ); },
      update(E, lt, t) { const u = clamp((t - this.t0) / (this.t1 - this.t0)); const z = lerp(THZ - 6.2, THZ + 6.6, u);
        this.g.root.position.set(15.2, 6.4 + Math.sin(u * Math.PI * 3) * 0.25, z); this.g.setExpr('joy').apply(FLY(t)); flap(this.g, t, 1.8, 0.95);
        this.ls.set(clamp((z - (THZ - 5.4)) / 10.8), t); this.ty.setExpr(u > 0.4 ? 'wow' : 'happy').apply(u > 0.55 ? E.A.cheer(t) : E.A.idle(t));
        E.cam([2.6, 4.2, THZ + 1.5], [15.5, 5.8, THZ + 0.2], { fov: 50 }); clearView(E, this, V(15, 0, THZ)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'lift', name: 'bus-lift', snow: 0.3,
      enter(E) { night(E); this.g = hero(E, 1, 1.5, 38, 0); this.b = bus(E); this.tl = W('lift', 4); E.focus(1.5, 3, 38); },
      update(E, lt, t) { const k = easeOut(clamp((t - this.tl) / 0.3)); this.b.position.set(1.5 + lerp(0, 0, k), lerp(0, 6.0, k), lerp(35.0, 38.0, k)); this.b.rotation.set(0, 0, lerp(0, 0, k));
        this.g.setExpr(k > 0.5 ? 'smirk' : 'determined').apply(k > 0 ? LIFT : HERO); flap(this.g, t, 0.8);
        E.camMove({ pos: [4.6, 1.5, 51], look: [1.5, 5.6, 37], fov: 52 }, { pos: [4.0, 1.4, 49], look: [1.5, 6.2, 37], fov: 52 }, lt / 1.6);
        E.overlay.zoomPunch = t > this.tl + 0.25 && t < this.tl + 0.4 ? 0.03 : 0; } },
    { at: 'lift@7', name: 'bus-park', snow: 0.3,
      enter(E) { night(E); this.h0 = houses[0]; const hp = this.h0.position; this.b = bus(E); this.g = hero(E, 1, -9.5, hp.z + 6, -H - 0.6); this.tl = W('lift', 9) + 0.1;
        for (let i = 0; i < 7; i++) E.breath(this.tl, V(hp.x, 10.4, hp.z), V(Math.cos(i * 0.9), 0.5, Math.sin(i * 0.9)), { size: 0.7, life: 0.7, spread: 2.4, rise: 0.3, color: '#ffffff', opacity: 0.9, n: 2 });
        E.focus(-14, 6, hp.z); },
      update(E, lt, t) { const hp = this.h0.position; const k = clamp((t - (this.tl - 0.45)) / 0.45);
        const a = V(-9.5, 6.5, hp.z + 6), b = V(hp.x, 10.3, hp.z); const p = a.clone().lerp(b, easeIn(k)); p.y += Math.sin(k * Math.PI) * 3.5;
        this.b.position.copy(p); this.b.rotation.set(0, H + 0.25 * (1 - k), k >= 1 ? 0.06 : 0.4 * (1 - k));
        this.g.setExpr(k >= 1 ? 'smirk' : 'determined').apply(k < 0.3 ? LIFT : E.A.idle(t)); flap(this.g, t, 0.7);
        E.cam([-2.5, 10.5, hp.z + 18], [-16, 8.6, hp.z + 1], { fov: 52, shake: t > this.tl && t < this.tl + 0.3 ? 0.2 : 0, t }); } },
    { at: 'laser', name: 'laser', snow: 0.2,
      enter(E) { night(E); this.g = hero(E, 2, 6.6, 52, -H); this.tb = table(E, 3.6, 52, 2.4, 1.6, 2.7); this.ts = toast(E); this.ts.position.set(3.6, this.tb.userData.top, 52); this.ts.rotation.y = 0;
        this.bm = [beam(E), beam(E)]; this.tf = W('laser', 3); warm(E, 1, V(4.5, 6, 56), 10, 16, '#ffdcb0'); E.focus(5, 2, 52); },
      update(E, lt, t) { const on = t >= this.tf; this.g.setExpr(on ? 'angry' : 'determined').apply(HERO); flap(this.g, t, 0.6);
        const tgt = this.ts.position.clone().add(V(0, 0.7, 0)); this.bm.forEach((b, i) => { if (on) beamBetween(b, eye(this.g, i ? 1 : -1), tgt); else b.visible = false; });
        toastK(this.ts, (t - this.tf) / 0.6); if (on && !this.fx) { this.fx = 1; sparks(E, this.tf, tgt, 10, { color: '#ffb347' }); }
        if (on) { E.points[0].position.copy(tgt); E.points[0].color.set('#ff4a2a'); E.points[0].intensity = 18; E.points[0].distance = 8; }
        E.camMove({ pos: [5.2, 4.0, 65], look: [5.1, 3.9, 52], fov: 46 }, { pos: [5.2, 4.0, 63.5], look: [5.1, 3.9, 52], fov: 46 }, lt / 1.6); } },
    { at: 'laser@5', name: 'toast', snow: 0.2,
      enter(E) { night(E); this.g = hero(E, 2, 6.6, 52, -H); this.tb = table(E, 3.6, 52, 2.4, 1.6, 2.7); this.ts = toast(E); this.ts.position.set(3.6, this.tb.userData.top, 52); this.ts.rotation.y = 0; toastK(this.ts, 1);
        this.stack = []; for (let i = 0; i < 7; i++) { const s = toast(E); toastK(s, 1); s.scale.set(1, 0.22, 1); s.rotation.set(H, 0, 0.2 * (i % 2 - 0.5)); s.position.set(3.6 + (i % 2) * 0.08, 0, 51.2); s.visible = false; this.stack.push(s); }
        this.t1 = W('laser', 7); sparks(E, this.t0 = W('laser', 5) + 0.05, V(3.6, 4, 52), 8, { color: YEL }); E.focus(4, 2, 52); },
      update(E, lt, t) { const st = t >= this.t1; this.ts.position.y = this.tb.userData.top + (st ? 0 : Math.sin(clamp((t - this.t0) / 0.4) * Math.PI) * 0.9);
        this.stack.forEach((s, i) => { s.visible = st && t > this.t1 + i * 0.05; s.position.y = this.tb.userData.top + 0.1 + i * 0.27; });
        this.g.setExpr(st ? 'smirk' : 'joy').apply(st ? HERO : E.A.cheer(t)); flap(this.g, t, 0.6);
        if (!st) E.cam([3.7, 4.2, 56.6], [3.6, 3.5, 52], { fov: 40 }); else E.cam([5.0, 4.6, 64.5], [5.0, 4.1, 52], { fov: 46 }); } },
    // ================= MINE =================
    { at: 'mine', name: 'grandma-tray', snow: 0.5,
      enter(E) { this.k = yardKid(E); this.g = E.human(GRANDMA, GM[0], GM[1], H); this.tr = tray(E, 6); steam(E, W('mine', 3), V(GM[0] + 1.4, 4.4, GM[1])); },
      update(E, lt, t) { this.g.setExpr('happy').apply(Object.assign(E.A.idle(t, 1), TRAY)); holdTray(this.tr, this.g); this.k.setExpr('neutral').apply(E.A.idle(t));
        E.orbit(V(-12.9, 3.8, GM[1] + 0.6), lerp(78, 86, lt / 1.4), 4, lerp(9.5, 8.2, lt / 1.4), { fov: 44 }); } },
    { at: 'normal', name: 'cookies-close', snow: 0.4,
      enter(E) { this.k = yardKid(E); this.g = E.human(GRANDMA, GM[0], GM[1], H); this.tr = tray(E, 6); },
      update(E, lt, t) { this.g.setExpr('happy').apply(TRAY); holdTray(this.tr, this.g); this.k.setExpr('unimpressed').apply(E.A.idle(t));
        const c = this.tr.position; E.cam([c.x + 3.4, c.y + 2.6, c.z + 0.4], [c.x, c.y + 0.1, c.z], { fov: 42 }); } },
    { at: 'cant', name: 'cant-fly', snow: 0.5,
      enter(E) { this.k = yardKid(E); this.g = E.human(GRANDMA, GM[0], GM[1], H); },
      update(E, lt, t) { const f = Math.sin(t * 16); this.g.setExpr('determined').apply({ armLz: -40 - f * 40, armRz: 40 + f * 40, bob: Math.max(0, Math.sin(lt * 9)) * 0.25 });
        this.k.setExpr('unimpressed').apply(E.A.idle(t)); E.orbit(V(-12.8, 3.6, hz - 0.2), 70, 3, 10.5, { fov: 46 }); } },
    { at: 'cant@3', name: 'cant-lift', snow: 0.5,
      enter(E) { night(E); porch(E); this.b = bus(E); this.b.position.set(-2.5, 0, hz - 3); this.b.rotation.y = H; this.g = E.human(GRANDMA, -2.5, hz + 2.4, Math.PI); E.focus(-2.5, 0, hz); },
      update(E, lt, t) { this.g.setExpr('strain').apply({ lean: 24, armLx: -88, armRx: -88, armLz: -6, armRz: 6, legLx: -14, legRx: 16, roll: Math.sin(t * 40) * 1.2 });
        E.cam([14.5, 4.4, hz + 6.5], [-2.5, 3.0, hz - 0.8], { fov: 50 }); clearView(E, this, V(-2.5, 0, hz - 0.8)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'cant@8', name: 'just-bakes', snow: 0.5,
      enter(E) { this.k = yardKid(E); this.g = E.human(GRANDMA, GM[0], GM[1], H); this.tr = tray(E, 6); steam(E, L('cant').words[8].s, V(GM[0] + 1.4, 4.4, GM[1]), 3); sparks(E, W('cant', 10), V(GM[0] + 1.6, 4.6, GM[1]), 6); },
      update(E, lt, t) { this.g.setExpr('joy').apply(Object.assign(E.A.idle(t, 1), TRAY)); holdTray(this.tr, this.g); this.k.setExpr('neutral').apply(E.A.idle(t));
        E.orbit(V(-12.9, 4.2, GM[1]), 84, 4, 7.2, { fov: 44 }); } },
    { at: 'bully', name: 'bully', snow: 0.7,
      enter(E) { night(E); this.b = E.human(BULLY, 9.0, pz + 6, -H - 0.35); this.g = hero(E, 3, 10.8, pz + 3.2, -H - 0.5, 1.4); E.focus(10, 0, pz + 4); },
      update(E, lt, t) { E.talk(this.b, 'bully', t, 'laugh'); this.b.apply(E.A.laughPoint(t)); this.g.root.position.y = 1.4 + Math.sin(t * 2.4) * 0.2; this.g.setExpr('smirk').apply(E.A.float(t)); flap(this.g, t, 1.2);
        E.camMove({ pos: [-0.2, 3.8, pz + 9.8], look: [9.8, 4.6, pz + 4.6], fov: 50 }, { pos: [0.6, 3.8, pz + 9.2], look: [9.8, 4.6, pz + 4.6], fov: 49 }, lt / 1.4); } },
    // ================= TRAINING =================
    { at: 'train', name: 'train-pushups', snow: 0.9,
      enter(E) { this.k = yardKid(E); this.k.place(-15.2, 0, hz + 3.6, H); for (let i = 0; i < 3; i++) E.breath(W('train', 0) + 0.2 + i * 0.3, V(-11.4, 2.3, hz + 3.6), V(1, 0.3, 0.2), { size: 0.3, life: 0.6 }); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.pushup(t * 1.5)); E.orbit(V(-13.1, 1.9, hz + 3.6), 30, 10, 13.6, { fov: 46 }); clearView(E, this, V(-13.1, 0, hz + 3.6)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'train@3', name: 'she-baked', snow: 0.6,
      enter(E) { night(E); porch(E); this.g = E.human(GRANDMA, -14.2, hz - 0.4, H); this.tr = tray(E, 6); steam(E, W('train', 3), V(-12.8, 4.4, hz - 0.4), 3); E.focus(-14, 0, hz); },
      update(E, lt, t) { this.g.setExpr('joy').apply(Object.assign(E.A.idle(t), TRAY)); holdTray(this.tr, this.g); E.orbit(E.headPos(this.g, -1.2), 60, 4, 7.6, { fov: 44 }); } },
    { at: 'percookie', name: 'morning', snow: 0.2,
      enter(E) { day(E); E.focus(-12, 0, hz); this.k = E.human(KID, -15.2, hz + 3.6, H); this.g = E.human(GRANDMA, -17.2, hz + 0.6, 0.75); this.pl = mesh(cyl(1.0, 1.0, 0.08, 20), mat('#ffffff')); E.add(this.pl); this.pl.position.set(-12.2, 0.06, hz + 5.6);
        this.cs = []; for (let i = 0; i < 6; i++) { const c = cookie(0.9); c.position.set(-12.2 + Math.cos(i * 2.2) * 0.35, 0.14 + i * 0.13, hz + 5.6 + Math.sin(i * 2.2) * 0.35); c.visible = false; E.add(c); this.cs.push(c); }
        this.lab = sprite(E, countLabel(1), 1.6, 0.8); this.dl = sprite(E, dayTex, 4.2, 0.8); this.t2 = W('percookie', 2); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.pushup(t * 1.5)); const n = t < this.t2 ? 0 : Math.min(6, 1 + Math.floor((t - this.t2) / 0.16));
        this.cs.forEach((c, i) => { c.visible = i < n; }); this.lab.visible = n > 0; if (n) this.lab.material.map = countLabel(n); this.lab.position.set(-12.2, 2.4, hz + 5.6);
        this.dl.visible = t < this.t2; this.dl.position.set(-13.2, 6.4, hz + 3.6);
        this.g.setExpr('happy').apply(t > this.t2 ? { armRx: -50, armRz: -10 } : E.A.idle(t)); E.orbit(V(-13.2, 2.4, hz + 4.2), 32, 12, 13.0, { fov: 46 }); clearView(E, this, V(-13.2, 0, hz + 4)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'huss2', name: 'huss2', snow: 0.3,
      enter(E) { day(E); E.focus(-12, 0, hz); this.k = E.human(KID, YK[0], YK[1], H); for (const t0 of E.hussTimes('huss2')) puff(E, this.k, t0, { size: 0.42, spread: 2.0, turn: 1.25 }); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.punch(t)); E.orbit(V(-12.6, 3.4, hz + 0.9), 104, -4, 9.5, { fov: 50 }); } },
    // ================= PARTY vs COOKIES IN THE SNOW =================
    { at: 'partying', name: 'grandma-party', snow: 0,
      enter(E) { partyEnv(E); this.g = SUPER.map((s, i) => { const h = hero(E, i, PR.x - 7 + i * 2.8, PR.z + (i % 2 ? 1.5 : -1.5), Math.PI + (i - 2.5) * 0.15); h.ph = i * 0.31; return h; });
        this.d = E.human(DJ, PR.x, PR.z - 13.9, 0); E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(t, { heat: 0.3 }); this.g.forEach((h, i) => { h.setExpr('joy').apply(E.A.dance(t, h.ph, i % 4)); flap(h, t, 1.4); });
        this.d.setExpr('joy').apply(E.A.dance(t, 0, 3)); E.orbit(V(PR.x, 2.6, PR.z), 160 + lt * 10, 14, 14.5, { fov: 54, shake: 0.04, t }); } },
    { at: 'partying@7', name: 'snow-cookie', snow: 0.9,
      enter(E) { this.k = yardKid(E, 1); this.c = cookie(0.8); E.add(this.c); this.te = [W('partying', 8), W('partying', 9) + 0.1, W('partying', 12)]; this.te.forEach(x => crumbs(E, x + 0.1, E.mouthPos(this.k, 0.9), 4)); },
      update(E, lt, t) { const bite = this.te.some(x => t > x && t < x + 0.2); this.k.setExpr(bite ? 'joy' : 'happy').apply({ armRx: -128, armRz: -26, headX: 4 });
        const m = E.mouthPos(this.k, 1.0); this.c.position.copy(m).add(V(0, -0.15, 0.3)); this.c.rotation.set(0, 0, H); this.c.scale.setScalar(0.8 * (1 - 0.2 * this.te.filter(x => t > x).length));
        E.orbit(E.headPos(this.k, -0.5), 72, 4, 7.0, { fov: 44 }); } },
    { at: 'partying@13', name: 'snow-pushups', snow: 1.0,
      enter(E) { this.k = yardKid(E); this.k.place(-15.2, 0, hz + 3.6, H); for (let i = 0; i < 3; i++) E.breath(W('partying', 13) + 0.1 + i * 0.3, V(-11.4, 2.3, hz + 3.6), V(1, 0.3, 0.2), { size: 0.3, life: 0.6 }); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.pushup(t * 1.5)); E.orbit(V(-13.1, 1.9, hz + 3.6), 75, 6, 11.5, { fov: 46 }); clearView(E, this, V(-13.1, 0, hz + 3.6)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    // ================= THE STORM =================
    { at: 'storm', name: 'storm', snow: 1.0,
      enter(E) { night(E, 1, 0.8); E.focus(0, 0, 0); },
      update(E, lt, t) { const k = clamp(lt / 1.2); storm(E, t, k); town(E, 1, lerp(0.8, 0.35, k)); E.overlay.frost = 0.25 + 0.45 * k; E.overlay.tint = '#a9c4e6'; E.overlay.tintA = 0.25 * k;
        E.camMove({ pos: [0, 16, 42], look: [0, 4, -20], fov: 50 }, { pos: [0, 14.5, 36], look: [0, 4, -20], fov: 50 }, lt / 1.8, easeInOut, { shake: 0.08, t }); },
      leave(E) { calm(E); } },
    { at: 'buried', name: 'buried', snow: 1.0,
      enter(E) { night(E, 1, 0.4); E.focus(0, 0, 0); },
      update(E, lt, t) { storm(E, t, 1); setDeep(deepAt(t)); town(E, 1, 0.4); E.overlay.frost = 0.6; E.overlay.tint = '#a9c4e6'; E.overlay.tintA = 0.2;
        E.camMove({ pos: [-2, 24, 48], look: [0, 3, -16], fov: 50 }, { pos: [-2, 22, 44], look: [0, 4, -16], fov: 50 }, lt / 1.2); },
      leave(E) { calm(E); } },
    { at: 'buried@5', name: 'roofs', snow: 1.0,
      enter(E) { night(E, 1, 0.4); E.focus(0, 6, 0); },
      update(E, lt, t) { storm(E, t, 0.55); setDeep(deepAt(t)); town(E, 1, 0.4); E.overlay.frost = 0.35; E.overlay.tint = '#a9c4e6'; E.overlay.tintA = 0.12;
        E.camMove({ pos: [-6.0, DEEP + 1.3, 40], look: [-19.0, DEEP + 2.8, 2], fov: 50 }, { pos: [-6.6, DEEP + 1.2, 38.5], look: [-19.0, DEEP + 2.8, 2], fov: 50 }, lt / 0.9); },
      leave(E) { calm(E); } },
    { at: 'powers', name: 'frozen', snow: 0.9,
      enter(E) { night(E, 1, 0.4); setDeep(DEEP); const y = DEEP; this.g = [hero(E, 0, -3, 20, 0.4, y + 2.2), hero(E, 1, 1.5, 16, -0.2, y), hero(E, 2, 5.5, 20, -0.5, y)];
        this.b = bus(E); this.b.position.set(1.5, y + 6.0, 16); this.ic = [ice(E, 4.6, 3.2, 6.2), ice(E, 8.4, 10.6, 3.8), ice(E, 3.4, 6.6, 3.2)];
        this.ic[0].position.set(-3, y + 3.2, 20); this.ic[1].position.set(1.5, y + 4.9, 16); this.ic[2].position.set(5.5, y + 3.2, 20); E.focus(1, y, 18); },
      update(E, lt, t) { const [a, b, c] = this.g; a.setExpr('scared').apply(FLY(0)); b.setExpr('shocked').apply(LIFT); c.setExpr('shocked').apply(HERO); this.g.forEach(h => { if (h.cape) h.cape.rotation.x = 0.4; });
        E.overlay.frost = 0.7; E.overlay.tint = '#a9c4e6'; E.overlay.tintA = 0.22; storm(E, t, 0.5);
        E.camMove({ pos: [-9, DEEP + 4.2, 38], look: [1.2, DEEP + 4.4, 18], fov: 52 }, { pos: [-6, DEEP + 4.4, 37], look: [1.2, DEEP + 4.4, 18], fov: 52 }, lt / 2.1); },
      leave(E) { calm(E); } },
    { at: 'roof', name: 'tyler-roof', snow: 0.9,
      enter(E) { night(E, 1, 0.4); setDeep(DEEP); this.g = hero(E, 0, TH.position.x, THZ + 1, -H, 9.05); this.ls = lightString(E, V(20.2, 10.6, THZ - 2.5), V(21.6, 10.4, THZ + 3.5), 16, 0.6);
        this.t7 = W('roof', 7); E.focus(19, 9, THZ); },
      update(E, lt, t) { this.g.setExpr(t < this.t7 ? 'scared' : 'sad').apply(Object.assign({}, E.A.shiver(t), { legLx: -90, legRx: -90, bob: -0.95 })); if (this.g.cape) this.g.cape.rotation.x = 0.3;
        this.ls.set(t > this.t7 ? 1 : 0, t, 1); this.ls.bulbs.forEach(b => { if (t > this.t7) b.material.emissiveIntensity *= 0.45; });
        E.overlay.frost = 0.6; E.overlay.tint = '#a9c4e6'; E.overlay.tintA = 0.18; storm(E, t, 0.5);
        if (t < this.t7) E.cam([12.5, 12.0, THZ + 8.5], [20.6, 10.8, THZ + 1], { fov: 48 }); else E.cam([15.2, 11.6, THZ + 4.2], [20.6, 10.9, THZ + 1.2], { fov: 44 }); },
      leave(E) { calm(E); } },
    { at: 'mayorq', name: 'mayor-stuck', snow: 0.9,
      enter(E) { night(E, 1, 0.4); setDeep(DEEP); this.m = E.human(MAYOR, 0.5, 30, Math.PI - 0.2); this.m.root.position.y = DEEP - 2.6; E.focus(0.5, DEEP, 30); },
      update(E, lt, t) { E.talk(this.m, 'mayorq', t, 'scared'); this.m.apply(E.A.panic(t)); E.overlay.frost = 0.55; E.overlay.tint = '#a9c4e6'; E.overlay.tintA = 0.15; storm(E, t, 0.5);
        E.cam([1.6, DEEP + 2.6, 22.6], [0.5, DEEP + 2.0, 30], { fov: 46, shake: 0.05, t }); },
      leave(E) { calm(E); } },
    { at: 'still', name: 'heads-turn', snow: 0.8,
      enter(E) { night(E, 1, 0.45); setDeep(DEEP); this.p = [[-4, 6], [-1, 8.5], [2, 5.4], [-6.5, 9.5], [1.5, 11]].map(([x, z], i) => { const h = E.human(TOWNFOLK(i + 2), x, hz + z, 0.2); h.root.position.y = DEEP - 2.3 - (i % 2) * 0.4; h.ph = i * 0.07; return h; });
        this.g = E.human(GRANDMA, -15.6, hz, H); this.g.root.position.y = DEEP; this.tr = tray(E, 6, true); this.gl = glow(E, 4); this.tt = W('still', 1); E.focus(-8, DEEP, hz + 4); },
      update(E, lt, t) { this.p.forEach((h, i) => { const k = easeInOut(clamp((t - this.tt - h.ph) / 0.4)); h.root.rotation.y = lerp(0.2, -H - 0.3, k); h.setExpr(k > 0.5 ? 'wow' : 'scared').apply({ armLz: -30, armRz: 30 }); });
        this.g.setExpr('happy').apply(TRAY); holdTray(this.tr, this.g); this.gl.position.copy(this.tr.position).add(V(0, 0.4, 0)); this.gl.scale.set(4.5, 4.5, 1);
        E.overlay.frost = 0.4; storm(E, t, 0.3);
        E.cam([4.5, DEEP + 8.0, hz + 15.5], [-12.5, DEEP + 2.4, hz + 1], { fov: 50 }); },
      leave(E) { calm(E); } },
    { at: 'still@5', name: 'still-baking', snow: 0.6,
      enter(E) { night(E, 1, 0.45); setDeep(DEEP); this.g = E.human(GRANDMA, -15.6, hz, H); this.g.root.position.y = DEEP; this.k = E.human(KID, -14.8, hz + 3, H - 0.4); this.k.root.position.y = DEEP;
        this.tr = tray(E, 6, true); this.gl = glow(E, 4); steam(E, W('still', 5), V(-13.9, DEEP + 4.4, hz), 4); warm(E, 0, V(-12, DEEP + 5, hz + 1), 22, 14); E.focus(-14, DEEP, hz); },
      update(E, lt, t) { this.g.setExpr('joy').apply(Object.assign(E.A.idle(t), TRAY)); holdTray(this.tr, this.g); this.k.setExpr('wow').apply(E.A.idle(t));
        this.gl.position.copy(this.tr.position).add(V(0, 0.5, 0)); const s = 4.5 + Math.sin(t * 6) * 0.3; this.gl.scale.set(s, s, 1);
        E.orbit(V(-14.6, DEEP + 3.8, hz + 1.2), lerp(66, 76, lt / 1.6), 6, lerp(10, 8.8, lt / 1.6), { fov: 46 }); } },
    // ================= THE COOKIE =================
    { at: 'cookie', name: 'hand-cookie', snow: 0.5,
      enter(E) { night(E, 1, 0.45); setDeep(DEEP); this.g = E.human(GRANDMA, -15.0, hz - 0.6, 0.785); this.k = E.human(KID, -12.8, hz + 1.6, -H - 0.9); [this.g, this.k].forEach(h => { h.root.position.y = DEEP; });
        this.c = goldCookie(0.9); E.add(this.c); this.gl = glow(E, 2.5); this.tg = W('cookie', 5); sparks(E, this.tg, V(-13.9, DEEP + 4.0, hz + 0.5), 10, { color: GOLD }); warm(E, 0, V(-13.6, DEEP + 5.5, hz + 2), 20, 12); E.focus(-14, DEEP, hz); },
      update(E, lt, t) { const k = easeInOut(clamp((t - W('cookie', 2)) / 0.5)); this.g.setExpr('happy').apply({ armRx: -80, armRz: -6 }); this.k.setExpr(t > this.tg ? 'wow' : 'neutral').apply({ armRx: lerp(-20, -70, k), armRz: 4 });
        const p = hand(this.g, 1).lerp(hand(this.k, 1), k * 0.85); this.c.position.copy(p).add(V(0, 0.55, 0)); this.c.rotation.set(H * 0.9, 0, 0);
        const g = clamp((t - this.tg) / 0.25); goldM.emissiveIntensity = lerp(0.2, 1.8, g); this.gl.position.copy(this.c.position); const s = 0.5 + 3.2 * g + Math.sin(t * 9) * 0.2 * g; this.gl.scale.set(s, s, 1);
        E.cam([-12.7, DEEP + 4.7, hz - 7.4], [-13.6, DEEP + 3.6, hz + 0.8], { fov: 46 }); clearView(E, this, V(-13.6, DEEP, hz + 0.8)); E.overlay.flash = g > 0 && g < 1 ? 0.25 * (1 - g) : 0; E.overlay.flashColor = '#ffe9a0'; },
      leave() { goldM.emissiveIntensity = 1.4; if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'breath', name: 'eat', snow: 0.5,
      enter(E) { night(E, 1, 0.45); setDeep(DEEP); this.k = E.human(KID, -12.8, hz + 1.6, H); this.k.root.position.y = DEEP; this.c = goldCookie(0.9); E.add(this.c); this.te = W('breath', 1) + 0.12;
        crumbs(E, this.te, E.mouthPos(this.k, 0.9), 8); sparks(E, this.te + 0.05, E.headPos(this.k), 10, { color: GOLD }); E.focus(-12, DEEP, hz); },
      update(E, lt, t) { const eaten = t > this.te; this.c.visible = !eaten; this.c.scale.setScalar(0.55); this.c.position.copy(E.mouthPos(this.k, 1.0)).add(V(0, -0.38, 0.1)); this.c.rotation.set(0, 0, H);
        this.k.setExpr(eaten ? (t < this.te + 0.25 ? 'joy' : 'determined') : 'happy').apply(eaten ? E.A.idle(t) : { armRx: -128, armRz: -26 });
        E.orbit(E.headPos(this.k, -0.4), 88, 2, lerp(6.6, 5.8, lt / 0.6), { fov: 44 }); E.overlay.flash = eaten && t < this.te + 0.15 ? 0.35 : 0; E.overlay.flashColor = '#ffe9a0'; } },
    { at: 'breath@3', name: 'inhale', snow: 0.8,
      enter(E) { night(E, 1, 0.45); setDeep(DEEP); this.k = E.human(KID, -12.8, hz + 1.6, H); this.k.root.position.y = DEEP;
        for (let i = 0; i < 16; i++) { const a = i * 0.7; const from = E.mouthPos(this.k, 3.2).add(V(Math.cos(a) * 2.2, Math.sin(a * 1.3) * 1.6, Math.sin(a) * 2.2));
          E.breath(W('breath', 4) + i * 0.06, from, E.mouthPos(this.k, 0.6).sub(from).normalize(), { size: 0.22, life: 0.45, spread: 2.5, rise: 0, opacity: 0.7 }); } E.focus(-12, DEEP, hz); },
      update(E, lt, t) { const k = clamp(lt / 1.0); this.k.setExpr('squint').apply({ lean: -8 * k, armLz: -20 * k, armRz: 20 * k, headX: -10 * k, squash: 1 + 0.06 * k });
        E.orbit(E.headPos(this.k, -0.9), 80, 8, lerp(7.8, 5.6, easeIn(k)), { fov: 46 }); E.overlay.speed = 0.4 * k; } },
    { at: 'breath@8', name: 'cheeks', snow: 0.6,
      enter(E) { night(E, 1, 0.45); setDeep(DEEP); this.k = E.human(KID, -12.8, hz + 1.6, H); this.k.root.position.y = DEEP; this.gl = glow(E, 3); },
      update(E, lt, t) { const k = clamp(lt / 0.55); this.k.setExpr('strain').apply({ headX: -6, armLz: -24, armRz: 24 }); this.k.head.scale.set(1 + 0.22 * k, 1 + 0.06 * k, 1 + 0.12 * k);
        this.gl.position.copy(E.headPos(this.k, -0.2)).add(V(-1.2, 0, 0)); const s = 3 + k * 3; this.gl.scale.set(s, s, 1); this.gl.material.opacity = 0.4 + 0.5 * k;
        E.orbit(E.headPos(this.k), 90, 0, lerp(4.4, 3.9, k), { fov: 44, shake: 0.03 * k, t }); },
      leave() { } },
    { at: 'bighuss', name: 'HUSS', snow: 0.4,
      enter(E) { night(E, 1, 0.45); setDeep(DEEP); this.k = E.human(KID, -12.8, hz + 1.6, H); this.k.root.position.y = DEEP; this.gl = glow(E, 8); this.bo = bolts(E, 4, 0.6); this.r = ring(E); this.t0 = W('bighuss', 0);
        puff(E, this.k, this.t0, { size: 1.0, life: 0.9, spread: 3.0, turn: 0.9, up: 0.3 }); sparks(E, this.t0, E.headPos(this.k), 14, { spread: 3, size: 0.25 }); E.focus(-12, DEEP, hz); },
      update(E, lt, t) { this.k.setExpr('huss').apply({ armLz: -35, armRz: 35, lean: 6 }); const hp = E.headPos(this.k, -1.0);
        this.gl.position.copy(hp).add(V(-2.4, 0.4, 0)); const s = 9 + Math.sin(t * 9) * 0.6; this.gl.scale.set(s, s * 1.3, 1);
        this.bo.forEach((b, i) => { const a = t * 3 + i * H; showBolt(E, b, hp.clone().add(V(Math.cos(a) * 0.4, Math.sin(a * 2) * 1.6 + 0.6, Math.sin(a) * 3.0)), 0.45, 1); b.material.opacity = 0.9; });
        ringAt(this.r, t, DEEP + 0.4); E.orbit(V(-12.8, DEEP + 3.4, hz + 1.6), 90, 6, lerp(9.8, 12.5, easeOut(clamp(lt / 1.2))), { fov: 48, shake: lt < 0.5 ? 0.25 : 0.05, t });
        E.overlay.flash = lt < 0.12 ? 0.6 : 0; E.overlay.flashColor = '#fff2a8'; E.overlay.zoomPunch = lt < 0.2 ? 0.05 : 0; } },
    { at: 'bighuss', offset: 0.95, name: 'blast', snow: 0.3,
      enter(E) { night(E, 1, 0.45); this.r = ring(E); E.focus(0, 0, 0); this.b = [];
        for (let i = 0; i < 26; i++) { const a = i * 0.52; const d = 14 + (i % 5) * 8; const p = V(ringC.x + Math.cos(a) * d, DEEP, ringC.z + Math.sin(a) * d);
          E.breath(W('bighuss', 0) + d / 45, p, V(Math.cos(a), 0.9, Math.sin(a)), { size: 1.4, life: 0.9, spread: 3, rise: 1.2, color: '#ffffff', opacity: 0.85, n: 2 }); } },
      update(E, lt, t) { setDeep(deepAt(t)); ringAt(this.r, t, deepAt(t) + 0.3); E.camMove({ pos: [8, 34, 40], look: [-6, 0, -8], fov: 52 }, { pos: [8, 38, 46], look: [-6, 0, -8], fov: 54 }, lt / 1.2, easeOut, { shake: 0.15, t }); } },
    // ================= AFTER =================
    { at: 'melted', name: 'melted', snow: 0.3,
      enter(E) { night(E, 0.2, 0.6); this.r = ring(E); E.focus(0, 0, 0); this.t0 = W('melted', 0); },
      update(E, lt, t) { setDeep(deepAt(t)); const k = clamp((t - this.t0) / 1.2); town(E, 0.2 + 0.8 * k, lerp(0.6, 1, k)); ringAt(this.r, t, 0.5);
        E.camMove({ pos: [-6, 23, 16.5], look: [10, 1, -36], fov: 52 }, { pos: [-6, 21, 13], look: [10, 1, -36], fov: 52 }, lt / 2.0); } },
    { at: 'landed', name: 'tyler-lands', snow: 0.4,
      enter(E) { night(E); this.g = hero(E, 0, 13.6, THZ + 1.4, -H, 0); this.ty = E.human(TYLER, 11.2, THZ - 1.2, -H + 0.9); this.ls = lightString(E, V(16.3, 6.55, THZ - 5.4), V(16.3, 6.55, THZ + 5.4), 18, 0.3);
        this.tl = W('landed', 2); this.cr = [E.human(TOWNFOLK(4), 9.6, THZ + 4.4, -H + 0.3), E.human(TOWNFOLK(7), 10.2, THZ - 4.6, -H - 0.2)]; E.focus(13, 0, THZ); },
      update(E, lt, t) { const k = easeOut(clamp((t - (this.tl - 0.5)) / 0.55)); this.g.root.position.y = lerp(5.0, 0, k); this.g.setExpr(k >= 1 ? 'joy' : 'happy').apply(k >= 1 ? E.A.cheer(t) : E.A.float(t)); flap(this.g, t, 1.2);
        this.ls.set(1, t); this.ty.setExpr('joy').apply(k >= 1 ? E.A.cheer(t, 0.2) : E.A.idle(t)); this.cr.forEach((h, i) => h.setExpr('joy').apply(E.A.cheer(t, i * 0.3)));
        E.camMove({ pos: [1.5, 3.8, THZ + 2.6], look: [13.2, 3.4, THZ + 0.4], fov: 50 }, { pos: [2.5, 3.6, THZ + 2.4], look: [13.2, 3.0, THZ + 0.4], fov: 49 }, lt / 1.4); clearView(E, this, V(13, 0, THZ)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'turns', name: 'cookie-power', snow: 0.4,
      enter(E) { night(E); porch(E); this.g = E.human(GRANDMA, GM[0], GM[1], H); this.k = E.human(KID, YK[0], YK[1] + 0.6, H - 0.3); this.tr = tray(E, 6, true); this.gl = glow(E, 5);
        this.tg = W('turns', 3);
        sparks(E, this.tg, V(GM[0] + 1.6, 4.4, GM[1]), 12, { color: GOLD }); E.focus(-11, 0, hz); },
      update(E, lt, t) { const g = clamp((t - this.tg) / 0.3); goldM.emissiveIntensity = lerp(0.5, 2.0, g); this.g.setExpr(g > 0 ? 'smirk' : 'happy').apply(TRAY); holdTray(this.tr, this.g);
        this.k.setExpr('joy').apply(E.A.idle(t));
        this.gl.position.copy(this.tr.position).add(V(0, 0.5, 0)); const s = 3 + 4 * g + Math.sin(t * 8) * 0.3; this.gl.scale.set(s, s, 1);
        E.orbit(V(-12.7, 3.9, hz - 0.8), 88, 4, lerp(12.5, 9.6, easeInOut(clamp((t - this.tg + 0.2) / 0.8))), { fov: 46 }); },
      leave() { goldM.emissiveIntensity = 1.4; } },
    { at: 'now', name: 'recipe-line', snow: 0.5,
      enter(E) { night(E); porch(E); this.g = E.human(GRANDMA, -14.0, hz - 0.5, H); this.line = [0, 1, 2, 3, 4, 5].map((k, i) => hero(E, k, -8.6 + (i % 2) * 0.9, hz - 0.5 + i * 2.3, -H - 0.35 + (i % 2 ? 0.2 : -0.1)));
        this.bub = this.line.map(() => sprite(E, recipeTex, 1.5, 0.46)); this.t0 = W('now', 3); E.focus(-11, 0, hz + 4); },
      update(E, lt, t) { this.line.forEach((h, i) => { h.setExpr('happy').apply(E.A.wave(t, i * 0.3)); flap(h, t, 0.8); this.bub[i].visible = t > this.t0 + i * 0.07; this.bub[i].position.copy(E.headPos(h, 1.75 + (i % 2) * 0.55)); });
        this.g.setExpr('smirk').apply({ armRx: -40, armRz: -60 + Math.sin(t * 10) * 20 });
        E.camMove({ pos: [-12.4, 4.2, hz - 8.4], look: [-8.0, 4.4, hz + 5.0], fov: 50 }, { pos: [-12.0, 4.1, hz - 7.6], look: [-8.0, 4.4, hz + 5.0], fov: 50 }, lt / 1.8); clearView(E, this, V(-8.0, 0, hz + 5.0)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'training', name: 'grandma-training', snow: 0.7,
      enter(E) { this.k = yardKid(E); this.k.place(-15.2, 0, hz + 4.4, H); this.g = E.human(GRANDMA, -15.2, hz + 0.6, H); sweatband(this.g); E.focus(-13, 0, hz + 2.5); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.pushup(t * 1.5)); this.g.setExpr('determined').apply(E.A.pushup(t * 1.5, 0.3));
        E.orbit(V(-13.1, 1.9, hz + 2.5), 62, 10, 13.0, { fov: 46 }); clearView(E, this, V(-13.1, 0, hz + 2.5)); },
      leave(E) { if (this.hb) this.hb.forEach(c => { c.visible = true; }); this.hb = null; } },
    { at: 'huss3', name: 'final-huss', snow: 0.7,
      enter(E) { this.k = yardKid(E); this.g = E.human(GRANDMA, GM[0], GM[1], H); sweatband(this.g); const ts = E.hussTimes('huss3');
        ts.slice(0, 3).forEach(t0 => { puff(E, this.k, t0, { turn: -0.8, size: 0.4 }); puff(E, this.g, t0 + 0.02, { turn: 0.8, size: 0.4 }); }); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.punch(t)); this.g.setExpr('huss').apply(E.A.punch(t, 0.12)); E.orbit(V(-12.8, 3.6, hz + 0.1), 84, 4, 10.5, { fov: 46 }); } },
    { at: 'huss3@3', name: 'finale-wide', snow: 0.8,
      enter(E) { night(E); porch(E); this.k = E.human(KID, 1.6, hz + 1.2, 0.1); this.g = E.human(GRANDMA, -1.4, hz + 0.6, 0.1); sweatband(this.g);
        this.sg = SUPER.map((s, i) => hero(E, i, -4.5 + (i % 3) * 4.2 + Math.floor(i / 3) * 1.6, hz - 5.5 - Math.floor(i / 3) * 3.4, 0, i === 0 ? 4.5 : 0));
        E.hussTimes('huss3').slice(3).forEach(t0 => { puff(E, this.k, t0, { turn: -0.8, size: 0.36 }); puff(E, this.g, t0 + 0.02, { turn: 0.8, size: 0.36 }); }); E.focus(-4, 0, hz); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.punch(t)); this.g.setExpr('huss').apply(E.A.punch(t, 0.12)); this.sg.forEach((h, i) => { h.setExpr(i % 2 ? 'huss' : 'joy').apply(i === 0 ? E.A.float(t) : E.A.punch(t, i * 0.07)); flap(h, t, 1.2); });
        const cam = V(2.5, 5.2, hz + 15); E.camMove({ pos: cam.toArray(), look: [0, 4.6, hz - 3], fov: 52 }, { pos: [2.8, 6.4, hz + 19], look: [0, 5.0, hz - 3], fov: 52 }, lt / 2.0); moonAt(E, cam, V(-4, 14, hz - 6), 10); },
      leave(E) { moonReset(E); } },
  ];
  // every shot starts with the snow back down and normal weather
  for (const s of shots) { const en = s.enter; s.enter = function (E2, s2) { setDeep(0); calm(E2); return en ? en.call(this, E2, s2) : undefined; }; }
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'whoosh', offset: 0.1 }, { at: 'hook@7', sfx: 'sparkle' },
  { at: 'except1', music: 'duck' }, { at: 'huss1', music: 'intro' },
  { at: 'fly@2', sfx: 'whoosh' }, { at: 'fly@6', sfx: 'whoosh' }, { at: 'fly@9', sfx: 'jingle' },
  { at: 'lift@4', sfx: 'punch' }, { at: 'lift@9', sfx: 'whoosh', offset: -0.3 }, { at: 'lift@9', sfx: 'boom_soft', offset: 0.1 },
  { at: 'laser@3', sfx: 'zap' }, { at: 'laser@3', sfx: 'sizzle', offset: 0.1 }, { at: 'laser@5', sfx: 'sparkle' }, { at: 'laser@7', sfx: 'plops' },
  { at: 'mine', music: 'duck' }, { at: 'normal', sfx: 'scratch' }, { at: 'cant', music: 'night' },
  { at: 'cant@10', sfx: 'sparkle' },
  { at: 'train', sfx: 'whoosh', offset: -0.1 }, { at: 'percookie@2', sfx: 'plops' },
  { at: 'partying', music: 'party' }, { at: 'partying@7', music: 'muffled' },
  { at: 'storm', music: 'stop' }, { at: 'storm', sfx: 'wind' }, { at: 'buried', sfx: 'wind' }, { at: 'buried', music: 'tension' },
  { at: 'powers@2', sfx: 'freeze' }, { at: 'mayorq', sfx: 'panic' },
  { at: 'still@5', sfx: 'sparkle' }, { at: 'cookie@5', sfx: 'charge' },
  { at: 'breath@1', sfx: 'plops' }, { at: 'breath@4', sfx: 'inhale' }, { at: 'breath@4', music: 'riser' },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', sfx: 'zap', offset: 0.05 }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.95 },
  { at: 'melted', music: 'triumph' }, { at: 'melted', sfx: 'boom_soft' }, { at: 'melted@6', sfx: 'cheer', offset: 0.1 },
  { at: 'landed@2', sfx: 'cheer' }, { at: 'turns@3', sfx: 'charge' },
  { at: 'now', music: 'musicbox' }, { at: 'now@3', sfx: 'plops' },
  { at: 'training', sfx: 'whoosh', offset: -0.08 },
  { at: 'huss3', music: 'finale' },
];
