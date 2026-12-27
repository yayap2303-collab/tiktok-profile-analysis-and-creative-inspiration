// "In this town, every huss charges your phone. Except mine."  (Christmas Eve blackout)
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, torus, mat, labelTex, canvasTex, clamp, lerp, smooth, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const BULLY = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const DJ = { skin: '#9c6a45', shirt: '#1d1d24', style: 'dj', pants: '#222', hat: 'cap', capColor: '#ff3d9a', headphones: true, face: { shades: true } };
const SANTA = { name: 'santa', skin: '#f5d0b5', shirt: '#d62828', style: 'puffer', pants: '#d62828', shoes: '#1d1d1d', hat: 'beanie', beanie: '#d62828', pompom: '#ffffff', hairColor: '#f4f4f4', face: { mustache: true }, mittens: '#1d1d1d' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });

const H = Math.PI / 2, YEL = '#ffe14a';
// arm poses for holding a phone (right hand)
const SHOW = { armRx: -92, armRz: -14 };            // held out toward the viewer
const LOOK = { armRx: -74, armRz: -24, headX: 12 };  // held up to read

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const hz = E.town.homeZ, pz = E.town.partyZ, bz = E.town.bingoZ, PR = E.party.root.position;
  const YK = [-12.6, hz + 1.7];             // kid's spot in the yard (faces +x)
  const TR = [-9.5, 61.5];                  // town Christmas tree, in front of the hall
  const APEX = V(0, 16.2, 75.3);            // top of the town hall roof
  const BR = V(0, 0, -600);                 // the kid's bedroom (off the map)
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s;
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR[0], 0, TR[1]); E.town.root.add(tree);
  const bedroom = P.bedroom(); bedroom.position.copy(BR); E.town.root.add(bedroom);
  const table = new T.Group(); table.position.set(BR.x + 0.6, 0, BR.z - 1.0); E.town.root.add(table);
  { const top = mesh(rbox(3.4, 0.2, 1.7, 0.05), mat('#c08a4f')); top.position.y = 1.9; table.add(top);
    for (const x of [-1.5, 1.5]) for (const z of [-0.7, 0.7]) { const l = mesh(box(0.16, 1.9, 0.16), mat('#8a5a2b')); l.position.set(x, 0.95, z); table.add(l); } }
  const potato = P.potatoBattery(); potato.position.set(-0.45, 2.0, 0); potato.scale.setScalar(0.9); table.add(potato);
  const deskPhone = P.phone(1); deskPhone.scale.setScalar(1.25); deskPhone.position.set(1.25, 2.58, 0.15); deskPhone.rotation.x = -0.25; table.add(deskPhone);
  table.add(P.cable([-0.45 - 0.9, 2.7, 0], [1.25, 2.12, 0.1], { sag: 0.12, color: '#d62828', r: 0.028 }));
  table.add(P.cable([-0.45 + 0.9, 2.7, 0], [1.32, 2.12, 0.1], { sag: 0.06, color: '#1b1b1b', r: 0.028 }));
  // bingo hall glow: windows, neon sign and marquee bulbs (same frame as the hall: front faces +x)
  const bingo = (() => { const g = new T.Group(); g.position.set(-21, 0, bz); g.rotation.y = H; E.town.root.add(g);
    const winM = new T.MeshBasicMaterial({ color: '#ffe7a3', transparent: true, opacity: 0, depthWrite: false });
    for (const x of [-5, 5]) { const w = new T.Mesh(new T.PlaneGeometry(3, 2.4), winM); w.position.set(x, 3.4, 0.16); g.add(w); }
    const signM = new T.MeshBasicMaterial({ map: labelTex('BINGO', { w: 512, h: 128, bg: '#ff4a3d', fg: '#fffbe0', font: '900 100px "TikTok Sans", sans-serif', border: '#ffe36a', glow: '#fff3a0' }), transparent: true, opacity: 0, depthWrite: false });
    const sign = new T.Mesh(new T.PlaneGeometry(9, 2.2), signM); sign.position.set(0, 6.3, 0.14); g.add(sign);
    const bulbs = [], bm = [new T.MeshBasicMaterial({ color: '#fff1b0' }), new T.MeshBasicMaterial({ color: '#ff9b3d' })];
    for (let i = 0; i < 28; i++) { const u = i / 28 * 2 * (9.8 + 3.0); let x, y; const a = 9.8, b = 3.0;
      if (u < a) { x = -a / 2 + u; y = b / 2; } else if (u < a + b) { x = a / 2; y = b / 2 - (u - a); } else if (u < 2 * a + b) { x = a / 2 - (u - a - b); y = -b / 2; } else { x = -a / 2; y = -b / 2 + (u - 2 * a - b); }
      const s = new T.Mesh(sphere(0.17, 8, 6), bm[i % 2]); s.position.set(x, 6.3 + y, 0.25); g.add(s); bulbs.push(s); }
    return { set(k, t = 0) { winM.opacity = k * 0.95; signM.opacity = k; const on = k > 0.6, ph = Math.floor(t * 14);
      bulbs.forEach((s, i) => { s.visible = on && (i + ph) % 3 !== 0 && i / bulbs.length < (k - 0.6) / 0.4 + 0.02; }); } };
  })();

  // ---------------- lighting ----------------
  const houses = E.town.houses, wm = E.town.windowMats, lamps = E.town.lampBulbs;
  const lampPos = lamps.map(b => b.getWorldPosition(new T.Vector3()));
  const lv = (f, x, z) => clamp(typeof f === 'function' ? f(x, z) : f);
  // town power: `all` (0..1 or (x,z)=>level) for every light; o.win/lamp/xmas/tree/party/bingo override one group; o.sky dims moonlight
  const townPower = (E, all = 1, o = {}, t = 0) => {
    const g = (k) => (o[k] ?? all);
    houses.forEach((h, i) => { wm[i].emissiveIntensity = lv(g('win'), h.position.x, h.position.z); });
    for (let i = houses.length; i < wm.length; i++) wm[i].emissiveIntensity = lv(g('win'), 0, -280);
    lamps.forEach((b, i) => { b.material.emissiveIntensity = 0.05 + 2.45 * lv(g('lamp'), lampPos[i].x, lampPos[i].z); });
    const xf = g('xmas'); const xk = typeof xf === 'function' ? houses.reduce((s, h) => s + lv(xf, h.position.x, h.position.z), 0) / houses.length : clamp(xf);
    E.town.xmas.forEach(im => im.material.emissiveIntensity = 0.08 + 2.12 * xk);
    const pk = lv(g('party'), 22, pz); E.town.partySignMat.emissiveIntensity = 0.03 + 1.57 * pk; E.town.partyWinMat.emissiveIntensity = 1.4 * pk;
    treeLights(lv(g('tree'), TR[0], TR[1]), t); bingo.set(lv(g('bingo'), -21, bz), t);
    const sk = o.sky ?? 1; E.hemi.intensity = lerp(0.4, 0.85, sk); E.sun.intensity = lerp(0.45, 0.95, sk); E.amb.intensity = lerp(0.07, 0.18, sk);
  };
  const tb = tree.userData.bulbs, tstar = tree.userData.star; tb.forEach(b => { b.userData.c0 = b.material.color.clone(); }); const star0 = tstar.material.color.clone();
  // u: 0..1 fraction lit from the bottom (dir=-1: from the top); unlit bulbs turn dark
  const treeLights = (u, t = 0, dir = 1) => { tb.forEach((b, i) => { const f = dir > 0 ? i / tb.length : 1 - i / tb.length, on = f < u;
      b.material.emissiveIntensity = on ? 1.3 + 0.5 * Math.sin(t * 6 + i) : 0; b.material.color.copy(b.userData.c0).multiplyScalar(on ? 1 : 0.2); });
    const so = u >= 0.999; tstar.material.emissiveIntensity = so ? 2.1 : 0; tstar.material.color.copy(star0).multiplyScalar(so ? 1 : 0.3); };
  const night = (E, all = 1, o = {}) => { E.setEnv('winter-night'); townPower(E, all, o); };
  const partyLights = (E, k = 1) => { const c = ['#ff4fa3', '#3fd2ff', '#ffd23f'];
    [[-8, 11, 0], [8, 11, 4], [0, 11, -8]].forEach((p, i) => { E.points[i].position.set(PR.x + p[0], p[1], PR.z + p[2]); E.points[i].color.set(c[i]); E.points[i].intensity = 140 * k; E.points[i].distance = 45; }); };
  const partyEnv = (E, k = 1) => { E.setEnv('party'); E.party.wallLights.forEach(b => b.material.emissiveIntensity = 1.6 * k); E.party.ball.material.emissiveIntensity = 0.35 * k;
    E.hemi.intensity = lerp(0.2, 0.75, k); E.sun.intensity = lerp(0.12, 0.75, k); E.amb.intensity = lerp(0.07, 0.25, k); partyLights(E, k); };
  const porch = (E, i = 0) => { E.points[i].position.set(-14.8, 6.2, hz + 0.4); E.points[i].color.set('#ffd9a0'); E.points[i].intensity = 26; E.points[i].distance = 22; };
  const MOON0 = E.town.moon.position.clone();
  const moonAt = (E, from, to, lift = 0, dist = 260) => { const d = to.clone().sub(from).normalize(); E.town.moon.position.copy(from).addScaledVector(d, dist); E.town.moon.position.y += lift; };
  const moonReset = (E) => E.town.moon.position.copy(MOON0);

  // ---------------- characters & props helpers ----------------
  const yardKid = (E, all = 1, o = {}) => { night(E, all, o); porch(E); E.focus(-12, 0, hz); return E.human(KID, YK[0], YK[1], H); };
  const hand = (ch, side = 1) => { ch.root.updateMatrixWorld(true); return (side > 0 ? ch.armR : ch.armL).userData.hand.getWorldPosition(new T.Vector3()); };
  // put a phone just in front of the hand, screen facing `toward`
  const holdPhone = (ph, ch, toward, side = 1, out = 0.62) => { const v = hand(ch, side); const d = toward.clone().sub(v).normalize(); ph.position.copy(v).addScaledVector(d, out); ph.lookAt(toward); return ph; };
  const phone = (E, pct = 100, bolt = false, s = 1.35) => { const p = E.add(P.phone(pct, bolt)); p.scale.setScalar(s); return p; };
  const badge = (E, pct = 100, bolt = false, size = 1) => E.add(P.batterySprite(pct, bolt, size));
  const badgeAt = (sp, pos, pct, bolt = false, pop = 1) => { P.setBattery(sp, pct, bolt); sp.position.copy(pos); const s = sp.userData.size * (1 + 0.55 * Math.sin(clamp(pop) * Math.PI)); sp.scale.set(2.5 * s, s, 1); };
  const above = (E, ch, dy = 1.55) => E.headPos(ch, dy);
  // huss puff from the mouth; o.turn swings it sideways (radians) so it doesn't hide the face
  const puff = (E, ch, t0, o = {}) => E.breath(t0, E.mouthPos(ch), E.facing(ch).applyAxisAngle(V(0, 1, 0), o.turn || 0).add(V(0, o.up ?? 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, o));
  const mixTo = (E, ch, k = 0.45) => E.headPos(ch).lerp(E.camera.position, k);  // screen half toward the owner, half toward us
  const DARK = { sky: 0.3 }, DT = 0.22;
  // pines / lamp posts standing between the camera and the subject (tested in the ground plane)
  function blockers(E, from, to, rp = 4.0, rl = 1.6) {
    const T = E.town, out = [], dx = to.x - from.x, dz = to.z - from.z, L = dx * dx + dz * dz;
    for (const c of T.root.children) {
      if (!c.isGroup) continue;
      const pine = T.winterOnly.includes(c), lamp = !pine && T.lampBulbs.some(b => b.parent === c);
      if (!pine && !lamp) continue;
      const u = L ? clamp(((c.position.x - from.x) * dx + (c.position.z - from.z) * dz) / L) : 0;
      if (u > 0.92) continue;
      const d = Math.hypot(from.x + u * dx - c.position.x, from.z + u * dz - c.position.z);
      if (d < (pine ? rp * c.scale.x : rl)) out.push(c);
    }
    return out;
  }
  const showAll = (arr, v) => { if (arr) arr.forEach(c => { c.visible = v; }); };
  // call after the camera is placed: hides what blocks the view to `to` for the whole shot
  function clearView(E, self, to) { if (!self.hb) self.hb = blockers(E, E.camera.position, to); showAll(self.hb, false); }
  function unclear(self) { showAll(self.hb, true); self.hb = null; }
  const sparks = (E, t0, pos, n = 7, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t0; E.breath(t0 + (i % 3) * 0.025, pos, V(Math.cos(a), 0.55 + Math.sin(a * 1.7) * 0.5, Math.sin(a)), Object.assign({ size: 0.15, life: 0.5, spread: 1.5, rise: 0.4, color: YEL, opacity: 0.95, glow: 1.6, n: 1 }, o)); } };
  const bolts = (E, n = 1, s = 0.45, color = YEL) => Array.from({ length: n }, () => { const b = E.add(P.boltMesh(color, s)); b.userData.s0 = b.scale.x; b.visible = false; return b; });
  const showBolt = (E, b, pos, k, sc = 1) => { b.visible = k > 0 && k < 1; if (!b.visible) return; b.position.copy(pos); b.quaternion.copy(E.camera.quaternion); b.scale.setScalar(b.userData.s0 * sc * (0.6 + 0.8 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2))); b.material.opacity = 1 - k * k; };
  const glowTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,140,0.95)'); g.addColorStop(0.45, 'rgba(255,215,60,0.45)'); g.addColorStop(1, 'rgba(255,200,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const glow = (E, s = 4) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const dayTex = {}; const dayLabel = (n) => dayTex[n] || (dayTex[n] = labelTex('DAY ' + n, { w: 360, h: 120, bg: '#ffffff', fg: '#16161d', font: '900 84px "TikTok Sans", sans-serif', border: '#16161d', radius: 26 }));
  const qTex = labelTex('?', { w: 128, h: 128, bg: '#ffffff', fg: '#d62828', font: '900 110px "TikTok Sans", sans-serif', border: '#d62828', radius: 60 });
  const sprite = (E, tex, w, h) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); sp.scale.set(w, h, 1); sp.renderOrder = 11; return E.add(sp); };
  const beard = (h) => { const b = mesh(rbox(1.18, 0.72, 0.42, 0.2), mat('#ffffff')); b.position.set(0, 0.3, 0.52); h.head.add(b); const m = mesh(rbox(0.9, 0.22, 0.2, 0.08), mat('#ffffff')); m.position.set(0, 0.6, 0.66); h.head.add(m); };
  const sleighRig = (E, s = 1) => { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(P.sleigh()); const rds = [];
    for (const [x, z] of [[4.4, -0.7], [4.4, 0.7], [6.9, -0.7], [6.9, 0.7]]) { const r = P.reindeer(); r.position.set(x, 0.1, z); r.scale.setScalar(0.78); g.add(r); rds.push(r); }
    for (const z of [-0.7, 0.7]) g.add(P.cable([1.9, 1.1, z * 0.7], [6.4, 1.3, z], { sag: 0.12, color: '#c9a227', r: 0.05 }));
    const santa = new E.Human(Object.assign({ scale: 0.72 }, SANTA)); santa.place(-0.15, 0.5, 0, H); santa.apply(E.A.sit()).setExpr('joy'); beard(santa); g.add(santa.root);
    g.scale.setScalar(s); E.add(g); g.userData.rds = rds; g.userData.santa = santa; return g; };
  const flyRig = (g, t) => g.userData.rds.forEach((r, i) => P.gallop(r, t, i * 0.13));
  const headingTo = (g, d) => { g.rotation.y = Math.atan2(-d.z, d.x); };
  // random non-overlapping spots in a box
  const scatter = (n, seed, x0, x1, z0, z1, minD = 2.7) => { const R = rng(seed), out = []; let guard = 0;
    while (out.length < n && guard++ < 4000) { const x = lerp(x0, x1, R()), z = lerp(z0, z1, R()); if (out.every(p => Math.hypot(p[0] - x, p[1] - z) >= minD)) out.push([x, z]); } return out; };
  const floorCrowd = (E, n = 18, seed = 3, avoid = []) => scatter(n + avoid.length * 3, seed, PR.x - 11, PR.x + 11, PR.z - 8, PR.z + 11, 2.9)
    .filter(([x, z]) => avoid.every(([ax, az, r]) => Math.hypot(x - ax, z - az) > r)).slice(0, n)
    .map(([x, z], i) => { const h = E.human(TOWNFOLK(i + seed), x, z, Math.atan2(PR.x - x, PR.z + 14 - z) + Math.PI + (i % 3 - 1) * 0.5); h.ph = i * 0.37; return h; });
  const dj = (E) => E.human(DJ, PR.x, PR.z - 13.9, 0);
  const VIPs = (E, x, z, rot = 0) => [E.human(GRANDMA, x - 4.2, z + 0.4, rot), E.human(MAYOR, x + 4.3, z - 0.2, rot), E.human(BULLY, x - 1.4, z - 2.6, rot), E.human(DJ, x + 1.6, z - 2.9, rot)];

  // shockwave ring (shared by the HUSS shots): radius as a function of absolute time
  const ringR = (t) => t < W('bighuss', 0) ? -1 : t < L('lights').start ? 46 * Math.pow((t - W('bighuss', 0)) / (L('lights').start - W('bighuss', 0)), 1.25) : 46 + (t - L('lights').start) * 150;
  const ringC = V(0, 0, 74);
  const ring = (E) => { const m = new T.Mesh(new T.TorusGeometry(1, 0.035, 8, 96), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    m.rotation.x = H; m.renderOrder = 8; return E.add(m); };
  const ringAt = (m, t, y = 7) => { const r = ringR(t); m.visible = r > 0; if (!m.visible) return; m.position.set(ringC.x, y, ringC.z); m.scale.set(r, r, Math.max(1, r * 0.06)); m.material.opacity = clamp(1.2 - r / 260); };
  const litBy = (t) => (x, z) => clamp((ringR(t) - Math.hypot(x - ringC.x, z - ringC.z)) / 6);

  const shots = [
    // ================= HOOK =================
    { at: 'hook', name: 'hook-close', snow: 0.6,
      enter(E) { night(E); this.a = E.human(TOWNFOLK(1), 1, 10, 0.05); this.ph = phone(E, 9, false, 1.6); this.b = badge(E, 9, false, 1.0); this.bo = bolts(E, 2, 0.4);
        this.tc = 0.26; this.a.apply(SHOW); puff(E, this.a, this.tc, { size: 0.34, life: 0.6, turn: 0.9, up: 0.4 }); E.focus(1, 0, 8);
        E.points[1].position.set(4, 7, 15); E.points[1].color.set('#ffe3b0'); E.points[1].intensity = 30; E.points[1].distance = 22; },
      update(E, lt, t) { const on = t >= this.tc; this.a.setExpr(t < this.tc - 0.12 ? 'determined' : t < this.tc + 0.3 ? 'huss' : 'joy').apply(Object.assign({}, SHOW, { lean: on && t < this.tc + 0.2 ? 6 : 0 }));
        E.camMove({ pos: [2.7, 4.3, 19.6], look: [1.6, 3.9, 9.5], fov: 46 }, { pos: [2.5, 4.3, 18.4], look: [1.6, 3.9, 9.5], fov: 45 }, lt / 0.9);
        holdPhone(this.ph, this.a, E.camera.position.clone()); P.setPhone(this.ph, on ? 100 : 9, on);
        if (on && !this.fx) { this.fx = 1; sparks(E, this.tc, this.ph.position.clone(), 9); }
        badgeAt(this.b, above(E, this.a), on ? 100 : 9, on, (t - this.tc) / 0.3);
        this.bo.forEach((b, i) => showBolt(E, b, this.ph.position.clone().add(V(i ? 0.9 : -0.9, 0.5, 0.3)), (t - this.tc - i * 0.05) / 0.35, 1));
        E.overlay.flash = on ? 0.45 * Math.max(0, 1 - (t - this.tc) / 0.18) : 0; E.overlay.flashColor = '#fff2a8'; } },
    { at: 'hook@4', name: 'hook-street', snow: 0.6, offset: -0.04,
      enter(E) { night(E); this.p = []; const R = rng(21);
        const spots = [[-1.7, 9], [1.8, 8.6], [-3.4, 4.2], [0.1, 3.8], [3.5, 4.4], [-5.0, -0.6], [-1.7, -1.0], [1.7, -0.8], [5.0, -0.4], [-3.4, -5.6], [0, -6], [3.4, -5.4], [-5, -10.5], [-1.7, -10.8], [1.7, -10.6], [5, -10.4]];
        spots.forEach(([x, z], i) => { const h = E.human(TOWNFOLK(i + 3), x, z, (R() - 0.5) * 0.5); h.tc = W('hook', 4) + 0.02 + i * 0.06; h.p0 = Math.round(3 + R() * 30); h.b = badge(E, h.p0, false, 1.0); this.p.push(h); });
        E.focus(0, 0, 0); },
      update(E, lt, t) { this.p.forEach((h, i) => { const on = t >= h.tc; if (on && !h.fx) { h.fx = 1; puff(E, h, h.tc, { size: 0.36, life: 0.55, turn: i % 2 ? 0.8 : -0.8, up: 0.4 }); sparks(E, h.tc, above(E, h, 1.4), 5, { spread: 1.2 }); }
          h.setExpr(on ? (t < h.tc + 0.25 ? 'huss' : 'joy') : 'determined').apply(on && t < h.tc + 0.25 ? E.A.punch(t) : on ? E.A.cheer(t, i * 0.1) : E.A.idle(t, i));
          badgeAt(h.b, above(E, h, 1.5), on ? 100 : h.p0, on, (t - h.tc) / 0.3); });
        E.camMove({ pos: [0.4, 8.6, 25], look: [0, 4.2, -2], fov: 48 }, { pos: [0.3, 9.4, 21.5], look: [0, 4.0, -2], fov: 48 }, lt / 1.25, easeOut); } },
    { at: 'except1', name: 'except', snow: 0.7,
      enter(E) { this.k = yardKid(E); this.ph = phone(E, 1, false, 1.45); this.b = badge(E, 1, false, 0.95); },
      update(E, lt, t) { this.k.setExpr(lt < 0.25 ? 'neutral' : 'unimpressed').apply(Object.assign(E.A.idle(t), SHOW));
        const k = clamp((t - W('except1', 1)) / 0.12); E.orbit(E.headPos(this.k, -0.75), 84, 3, lerp(10.5, 7.2, smooth(k)), { fov: 44, lookOff: [0, 0, -0.5] }); E.overlay.zoomPunch = k > 0 && k < 1 ? 0.035 : 0;
        holdPhone(this.ph, this.k, E.camera.position.clone()); badgeAt(this.b, above(E, this.k, 1.45), 1); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.b = badge(E, 1, false, 1.0); for (const t0 of E.hussTimes('huss1')) puff(E, this.k, t0, { turn: -0.5 }); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.punch(t)); const ws = E.hussTimes('huss1'); let pop = 1, pct = 1;
        ws.forEach(s => { if (t >= s + 0.1 && t < s + 0.22) { pct = 2; pop = (t - s - 0.1) / 0.24; } });
        badgeAt(this.b, above(E, this.k, 1.5), pct, false, pop);
        E.orbit(V(-12.6, 3.3, hz + 1.2), 52, 5, 10.5, { fov: 46 }); } },
    // ================= THE TOWN =================
    { at: 'dj', name: 'dj-booth', snow: 0,
      enter(E) { partyEnv(E); this.d = dj(E); this.ph = phone(E, 12, false, 1.5); this.b = badge(E, 12, false, 1.0); this.tc = W('dj', 4); this.bo = bolts(E, 2, 0.4);
        this.cr = floorCrowd(E, 8, 4); this.d.apply(SHOW); puff(E, this.d, this.tc, { size: 0.45, turn: -0.8, up: 0.4 }); E.focus(PR.x, 0, PR.z - 8); },
      update(E, lt, t) { const on = t >= this.tc; E.party.update(t); this.cr.forEach(h => h.setExpr('joy').apply(E.A.dance(t, h.ph, 1)));
        this.d.setExpr(on ? (t < this.tc + 0.3 ? 'huss' : 'smirk') : 'neutral').apply(Object.assign({ bob: Math.abs(Math.sin(t * 6.6)) * 0.06 }, SHOW, { armLx: -40 + Math.sin(t * 8) * 10, armLz: -10 }));
        E.orbit(E.headPos(this.d, -1.0), lerp(4, 9, lt / 1.9), 4, lerp(8.6, 7.8, lt / 1.9), { fov: 46, lookOff: [0.7, 0, 0] });
        holdPhone(this.ph, this.d, E.camera.position.clone()); P.setPhone(this.ph, on ? 100 : 12, on);
        if (on && !this.fx) { this.fx = 1; sparks(E, this.tc, this.ph.position.clone(), 9); }
        badgeAt(this.b, above(E, this.d), on ? 100 : 12, on, (t - this.tc) / 0.3);
        this.bo.forEach((b, i) => showBolt(E, b, this.ph.position.clone().add(V(i ? 1.0 : -1.0, 0.6, 0.4)), (t - this.tc - i * 0.06) / 0.4));
        E.overlay.flash = on ? 0.4 * Math.max(0, 1 - (t - this.tc) / 0.18) : 0; E.overlay.flashColor = '#fff2a8'; } },
    { at: 'dj@8', name: 'dj-week', snow: 0.2,
      enter(E) { E.setEnv('winter-day'); this.d = E.human(DJ, 10.4, pz + 1.2, -H + 0.2); this.ph = phone(E, 100, true, 1.4); this.b = badge(E, 100, true, 0.9); this.day = sprite(E, dayLabel(1), 2.6, 0.87); E.focus(10, 0, pz); },
      update(E, lt, t) { const n = Math.min(7, 1 + Math.floor(lt / 0.135)); this.day.material.map = dayLabel(n);
        const poses = [E.A.idle(t), E.A.dance(t, 0, 0), E.A.idle(t), E.A.dance(t, 0, 2), E.A.idle(t), E.A.cheer(t), E.A.dance(t, 0, 1)];
        const ex = ['smirk', 'joy', 'sleep', 'laugh', 'smirk', 'joy', 'happy'];
        this.d.setExpr(ex[n - 1]).apply(Object.assign({}, poses[n - 1], [1, 3, 5, 6].includes(n - 1) ? {} : SHOW, n === 3 ? { headZ: 14, headX: 10 } : {}));
        E.cam([1.2, 4.6, pz + 3.4], [10.4, 4.6, pz + 1.0], { fov: 46 });
        holdPhone(this.ph, this.d, E.camera.position.clone()); badgeAt(this.b, above(E, this.d, 1.4), 100, true);
        this.day.position.copy(above(E, this.d, 2.75)); this.day.scale.set(2.6 * (1 + 0.12 * (1 - clamp((lt % 0.135) / 0.06))), 0.87, 1); } },
    { at: 'grandma', name: 'grandma-huss', snow: 0.5,
      enter(E) { night(E, 1, { bingo: 0 }); this.g = E.human(GRANDMA, -12.8, bz + 1.6, H - 0.2); this.ts = [W('grandma', 1), W('grandma', 3)];
        this.ts.forEach((t0, i) => { puff(E, this.g, t0, { size: 0.45 + i * 0.15, spread: 2.2, turn: 0.75, up: 0.45 }); sparks(E, t0 + 0.05, E.mouthPos(this.g).add(V(1.2, 0, 0)), 8); });
        E.points[1].position.set(-6, 6, bz + 4); E.points[1].color.set('#bcd2ff'); E.points[1].intensity = 22; E.points[1].distance = 20; E.focus(-14, 0, bz); },
      update(E, lt, t) { const h = this.ts.some(s => t >= s && t < s + 0.32); this.g.setExpr(h ? 'huss' : t > this.ts[0] ? 'strain' : 'determined').apply(h ? E.A.punch(t) : { armLx: -70, armRx: -70, armLz: 15, armRz: -15, bob: -0.1 });
        E.orbit(E.headPos(this.g, -0.7), 72, -6, lerp(8.8, 7.8, lt / 1.36), { fov: 46, shake: h ? 0.12 : 0, t }); } },
    { at: 'grandma@5', name: 'bingo-on', snow: 0.5,
      enter(E) { night(E, 1, { bingo: 0 }); this.g = E.human(GRANDMA, -11.6, bz + 4.4, 1.0);
        this.t0 = W('grandma', 5) + 0.05; sparks(E, this.t0, V(-20.5, 6.3, bz), 12, { size: 0.25, spread: 3.5 }); E.focus(-16, 0, bz + 2); },
      update(E, lt, t) { const k = clamp((t - this.t0) / 0.5), fl = k > 0 && k < 1 ? (Math.sin(t * 70) > 0 ? 1 : 0.35) : 1; townPower(E, 1, { bingo: k * fl }, t);
        this.g.setExpr(k > 0 ? 'joy' : 'huss').apply(k > 0 ? E.A.cheer(t) : E.A.punch(t));
        E.camMove({ pos: [-3.0, 4.2, bz + 10.5], look: [-19.5, 5.2, bz - 1.5], fov: 48 }, { pos: [-3.6, 4.6, bz + 9.6], look: [-19.5, 5.4, bz - 1.5], fov: 47 }, lt / 1.3);
        E.overlay.flash = t > this.t0 && t < this.t0 + 0.12 ? 0.25 : 0; E.overlay.flashColor = '#fff2a8'; } },
    { at: 'mayor', name: 'tree-dark', snow: 0.4,
      enter(E) { night(E, 1, { tree: 0 }); this.cr = [0, 1, 2].map(i => { const x = TR[0] + 3.2 + i * 2.2, z = TR[1] - 6.2 - (i % 2) * 1.3; return E.human(TOWNFOLK(i + 13), x, z, Math.atan2(TR[0] - x, TR[1] - z)); }); E.focus(TR[0], 0, TR[1] - 4); },
      update(E, lt, t) { this.cr.forEach((c, i) => c.setExpr('neutral').apply({ headX: -18 })); treeLights(0, t);
        E.camMove({ pos: [-1.5, 2.2, 42], look: [TR[0], 7.0, TR[1]], fov: 52 }, { pos: [-1.8, 2.4, 43.5], look: [TR[0], 8.4, TR[1]], fov: 51 }, lt / 0.9); } },
    { at: 'mayor@3', name: 'tree-on', snow: 0.4,
      enter(E) { night(E, 1, { tree: 0 }); this.cr = [0, 1, 2].map(i => { const x = TR[0] + 3.2 + i * 2.2, z = TR[1] - 6.2 - (i % 2) * 1.3; return E.human(TOWNFOLK(i + 13), x, z, Math.atan2(TR[0] - x, TR[1] - z)); });
        this.t0 = W('mayor', 3); this.ts = W('mayor', 8) + 0.05; for (let i = 0; i < 6; i++) sparks(E, this.t0 + i * 0.1, V(TR[0], 2 + i * 2, TR[1]), 4, { spread: 3, size: 0.2 });
        sparks(E, this.ts, V(TR[0], 13.6, TR[1]), 14, { spread: 4, size: 0.3, life: 0.7 }); E.focus(TR[0], 0, TR[1] - 4); },
      update(E, lt, t) { const u = easeOut(clamp((t - this.t0) / 0.75)); treeLights(t >= this.ts ? 1 : Math.min(u, 0.995), t);
        this.cr.forEach((c, i) => c.setExpr(u > 0.3 ? 'wow' : 'neutral').apply(t > this.ts ? E.A.cheer(t, i * 0.13) : { headX: -18 }));
        E.camMove({ pos: [-1.8, 2.4, 43.5], look: [TR[0], 8.4, TR[1]], fov: 51 }, { pos: [0.5, 5.0, 36.5], look: [TR[0], 7.6, TR[1]], fov: 54 }, lt / 1.5, easeInOut);
        E.overlay.flash = t > this.ts && t < this.ts + 0.15 ? 0.35 * (1 - (t - this.ts) / 0.15) : 0; E.overlay.flashColor = '#fff2a8'; } },
    { at: 'couch', name: 'couch', snow: 0.4,
      enter(E) { night(E); this.c = E.add(P.couch('#8e3b46')); this.c.position.set(TR[0], 0, TR[1] - 6); this.c.rotation.y = Math.PI;
        this.m = E.human(MAYOR, TR[0] + 0.5, TR[1] - 6.1, Math.PI); this.m.root.position.y = 0.32; this.ph = phone(E, 100, true, 1.3); this.b = badge(E, 100, true, 0.9);
        this.m.apply({ lean: -24, bob: -0.95 }); puff(E, this.m, L('couch').start + 0.12, { size: 0.3, life: 0.5, spread: 0.8, turn: 0.8 }); E.focus(TR[0], 0, TR[1] - 5); },
      update(E, lt, t) { treeLights(1, t); this.m.setExpr(lt < 0.25 ? 'huss' : 'smirk').apply({ lean: -24, legLx: -70, legRx: -60, bob: -0.95, armLx: -170, armLz: -40, armRx: -70, armRz: -10, headX: -6, headZ: 6 });
        E.orbit(V(TR[0] + 0.2, 3.0, TR[1] - 6), 166, 9, lerp(11.5, 10.6, lt), { fov: 44 });
        holdPhone(this.ph, this.m, mixTo(E, this.m, 0.3), 1, 0.5); badgeAt(this.b, above(E, this.m, 1.5), 100, true); } },
    // ================= ME =================
    { at: 'mine', name: 'mine-huss', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.ph = phone(E, 1, false, 1.4); this.b = badge(E, 1, false, 0.95); this.k.apply(LOOK); puff(E, this.k, W('mine', 1), { size: 0.36, life: 0.5, turn: -0.9 }); },
      update(E, lt, t) { this.k.setExpr(t > W('mine', 1) - 0.04 ? 'huss' : 'determined').apply(Object.assign({}, LOOK, { headX: 4 }));
        E.orbit(E.headPos(this.k, -0.8), 66, 3, 8.2, { fov: 44, lookOff: [0, 0, -0.4] }); holdPhone(this.ph, this.k, mixTo(E, this.k, 0.5), 1, 0.55); badgeAt(this.b, above(E, this.k, 1.45), 1); } },
    { at: 'mine@2', name: 'one-pct', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.ph = phone(E, 1, false, 1.5); this.k.apply(LOOK); const hp = E.headPos(this.k), f = E.facing(this.k).setY(0).normalize();
        this.f = f; this.pp = hp.clone().addScaledVector(f, 1.7).add(V(0, -1.25, 0)); },
      update(E, lt, t) { this.k.setExpr(lt < 0.3 ? 'wow' : 'unimpressed').apply(LOOK); const f = this.f, side = V(-f.z, 0, f.x);
        const cam = this.pp.clone().addScaledVector(f, lerp(3.7, 3.4, lt)).add(V(0, 0.75, 0)).addScaledVector(side, 0.3);
        E.cam(cam.toArray(), this.pp.clone().add(V(0, 0.95, 0)).addScaledVector(f, -0.5).toArray(), { fov: 42 }); this.ph.position.copy(this.pp); this.ph.lookAt(cam);
        P.setPhone(this.ph, 1, false, false); E.overlay.vignette = 0.35; } },
    { at: 'mine2', name: 'takes', snow: 0.8,
      enter(E) { this.k = yardKid(E); this.b = badge(E, 2, false, 1.05); this.ph = phone(E, 2, false, 1.4); this.tc = W('mine2', 2); this.k.apply(LOOK); puff(E, this.k, this.tc, { size: 0.36, turn: -0.9 }); },
      update(E, lt, t) { const on = t >= this.tc + 0.1; this.k.setExpr(t < this.tc ? 'happy' : t < this.tc + 0.25 ? 'huss' : on && lt > 1.2 ? 'sad' : 'shocked').apply(Object.assign({}, LOOK, { headX: 0 }));
        E.orbit(E.headPos(this.k, -0.45), 76, 4, lerp(7.6, 6.8, lt / 1.7), { fov: 44, lookOff: [0, 0, -0.3] });
        holdPhone(this.ph, this.k, mixTo(E, this.k, 0.5), 1, 0.55); P.setPhone(this.ph, on ? 1 : 2);
        badgeAt(this.b, above(E, this.k, 1.45), on ? 1 : 2, false, (t - this.tc - 0.1) / 0.3); E.overlay.flash = on && t < this.tc + 0.2 ? 0.18 : 0; E.overlay.flashColor = '#ff3b3b'; } },
    { at: 'party', name: 'party-ext', snow: 0.6,
      enter(E) { night(E); E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25; this.p = [];
        scatter(12, 77, 6.5, 12.5, pz - 7, pz + 9, 2.6).forEach(([x, z], i) => { const h = E.human(TOWNFOLK(i), x, z, -H + (i % 3 - 1) * 0.6); h.ph = i * 0.3; h.b = badge(E, 100, true, 0.85); this.p.push(h);
          for (let k = 0; k < 3; k++) puff(E, h, L('party').start + 0.15 + k * 0.42 + (i % 4) * 0.1, { size: 0.32, life: 0.55, up: 0.5 }); });
        E.focus(10, 0, pz); },
      update(E, lt, t) { E.town.partyWinMat.emissive.setHSL((t * 0.8) % 1, 0.9, 0.6); this.p.forEach((h, i) => { h.setExpr('joy').apply(E.A.dance(t, h.ph, i % 4)); badgeAt(h.b, above(E, h, 1.4), 100, true); });
        E.camMove({ pos: [-4.5, 6.5, pz + 22], look: [14, 5.6, pz - 1], fov: 52 }, { pos: [-2.6, 6.0, pz + 18.5], look: [14, 5.6, pz - 1], fov: 50 }, lt / 1.2); },
      leave(E) { E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; E.town.partyWinMat.emissive.set('#ff5ad1'); } },
    { at: 'party@6', name: 'party-floor', snow: 0,
      enter(E) { partyEnv(E); this.cr = floorCrowd(E, 20, 5); this.d = dj(E);
        this.cr.forEach((h, i) => { for (let k = 0; k < 2; k++) puff(E, h, W('party', 6) + 0.1 + k * 0.5 + (i % 5) * 0.08, { size: 0.32, life: 0.5, up: 0.5 }); }); E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(t); this.cr.forEach((h, i) => h.setExpr(i % 3 ? 'joy' : 'huss').apply(E.A.dance(t, h.ph, i % 4))); this.d.setExpr('joy').apply(E.A.dance(t, 0, 1));
        E.orbit(V(PR.x, 2.0, PR.z), 8 + lt * 12, 28, 17.5, { fov: 54 }); } },
    { at: 'party@10', name: 'badges', snow: 0,
      enter(E) { partyEnv(E); this.row = []; for (let i = 0; i < 6; i++) { const h = E.human(TOWNFOLK(i + 2), PR.x - 8 + i * 3.2, PR.z + 2 + (i % 2) * 1.6, (i - 2.5) * 0.08); h.tc = W('party', 10) + 0.08 + i * 0.13; h.p0 = 20 + i * 11; h.b = badge(E, h.p0, false, 1.0); this.row.push(h); }
        this.bg = floorCrowd(E, 10, 9, [[PR.x, PR.z + 2, 9]]); E.focus(PR.x, 0, PR.z + 2); },
      update(E, lt, t) { E.party.update(t); this.bg.forEach((h, i) => h.setExpr('joy').apply(E.A.dance(t, h.ph, i % 3)));
        this.row.forEach((h, i) => { const on = t >= h.tc; if (on && !h.fx) { h.fx = 1; sparks(E, h.tc, above(E, h, 1.5), 6); }
          h.setExpr(on ? 'joy' : 'happy').apply(on ? E.A.cheer(t, i * 0.2) : E.A.dance(t, i * 0.3, 1)); badgeAt(h.b, above(E, h, 1.5), on ? 100 : h.p0, on, (t - h.tc) / 0.3); });
        E.camMove({ pos: [PR.x - 6.5, 5.2, PR.z + 13], look: [PR.x - 4.5, 4.6, PR.z + 2], fov: 48 }, { pos: [PR.x + 5.5, 5.2, PR.z + 13], look: [PR.x + 6.5, 4.6, PR.z + 2], fov: 48 }, lt / 1.36, easeInOut); } },
    { at: 'party@15', name: 'except-me', snow: 0.9,
      enter(E) { night(E); E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25; this.k = E.human(KID, 1.5, pz + 9, Math.atan2(12.3, -9)); this.b = badge(E, 1, false, 0.95); E.focus(6, 0, pz + 4); },
      update(E, lt, t) { E.town.partyWinMat.emissive.setHSL((t * 0.8) % 1, 0.9, 0.6); this.k.setExpr('sad').apply({ headX: 4, armLz: -3, armRz: 3 }); badgeAt(this.b, above(E, this.k, 1.45), 1, false);
        E.camMove({ pos: [-8.8, 5.0, pz + 21.5], look: [11, 4.4, pz - 1], fov: 50 }, { pos: [-8.2, 5.0, pz + 20.5], look: [11, 4.4, pz - 1], fov: 49 }, lt / 0.7); clearView(E, this, V(11, 0, pz - 1)); },
      leave(E) { unclear(this); E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; E.town.partyWinMat.emissive.set('#ff5ad1'); } },
    { at: 'bully', name: 'bully', snow: 0.8,
      enter(E) { night(E); E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25; this.b = E.human(BULLY, 11.2, pz + 2.6, -H - 0.45); this.bb = badge(E, 100, true, 0.9);
        this.f = [E.human(TOWNFOLK(5), 13.0, pz - 1.6, -H - 0.2), E.human(TOWNFOLK(8), 13.6, pz + 5.8, -H - 0.6)]; this.fb = this.f.map(() => badge(E, 100, true, 0.8)); E.focus(10, 0, pz + 2); },
      update(E, lt, t) { E.town.partyWinMat.emissive.setHSL((t * 0.8) % 1, 0.9, 0.6); E.talk(this.b, 'bully', t, 'laugh'); const s = Math.sin(t * 16);
        this.b.apply({ armLx: -85, armRx: -20, armRz: 20, lean: -8 + s * 4, headX: -10 + s * 5, bob: Math.abs(s) * 0.1 }); badgeAt(this.bb, above(E, this.b, 1.4), 100, true);
        this.f.forEach((h, i) => { h.setExpr('laugh').apply(Object.assign(E.A.idle(t, i), { lean: -6 + Math.sin(t * 15 + i) * 3 })); badgeAt(this.fb[i], above(E, h, 1.4), 100, true); });
        E.camMove({ pos: [3.4, 4.0, pz + 6.4], look: [11.2, 4.4, pz + 2.4], fov: 46 }, { pos: [3.9, 3.9, pz + 6.2], look: [11.2, 4.5, pz + 2.4], fov: 44 }, lt / 1.3); },
      leave(E) { E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; E.town.partyWinMat.emissive.set('#ff5ad1'); } },
    // ================= TRAINING =================
    { at: 'train', name: 'trained', snow: 0.9,
      enter(E) { this.k = yardKid(E); this.b = badge(E, 1, false, 0.95); for (let i = 0; i < 2; i++) puff(E, this.k, L('train').start + 0.2 + i * 0.4, { size: 0.28, life: 0.6, turn: -1.0, up: 0.5 }); },
      update(E, lt, t) { this.k.setExpr('determined').apply({ armLx: -70, armRx: -70, armLz: 18, armRz: -18, bob: -0.08, lean: 4 }); badgeAt(this.b, above(E, this.k, 1.45), 1);
        const k = clamp((lt - 0.38) / 0.12); E.orbit(E.headPos(this.k, -0.6), 84, 2, lerp(9.5, 6.6, smooth(k)), { fov: 44 }); E.overlay.zoomPunch = k > 0 && k < 1 ? 0.03 : 0; } },
    { at: 'train2', name: 'morning', snow: 0.3,
      enter(E) { E.setEnv('winter-dusk'); E.focus(-12, 0, hz); this.k = E.human(KID, YK[0], YK[1], H); this.b = badge(E, 1, false, 0.95);
        for (let i = 0; i < 3; i++) E.breath(L('train2').start + 0.1 + i * 0.3, E.mouthPos(this.k).add(V(0, 0.4, 0)), E.facing(this.k).add(V(0, 0.4, -0.6)), { size: 0.3, life: 0.6 }); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.jumpjack(t)); badgeAt(this.b, above(E, this.k, 1.9), 1);
        E.orbit(V(-12.6, 3.6, hz + 0.9), 58, 6, 12, { fov: 48 }); } },
    { at: 'train2@2', name: 'night-train', snow: 1.0,
      enter(E) { this.k = yardKid(E); this.k.place(-15.2, 0, hz + 3.6, H); for (let i = 0; i < 3; i++) E.breath(W('train2', 2) + 0.15 + i * 0.3, V(-11.4, 2.3, hz + 3.6), V(1, 0.3, 0.2), { size: 0.3, life: 0.6 }); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.pushup(t * 1.5)); E.orbit(V(-13.1, 1.9, hz + 3.6), 30, 10, lerp(14.2, 13.2, lt / 1.2), { fov: 46 }); clearView(E, this, V(-13.1, 0, hz + 3.6)); },
      leave(E) { unclear(this); } },
    { at: 'train2@4', name: 'even', snow: 1.0,
      enter(E) { this.k = yardKid(E); this.ph = phone(E, 1, false, 1.4); this.b = badge(E, 1, false, 0.95); this.k.apply(LOOK); for (let i = 0; i < 3; i++) puff(E, this.k, W('train2', 4) + 0.1 + i * 0.36, { size: 0.34, life: 0.55, turn: -0.9 }); },
      update(E, lt, t) { this.k.setExpr(Math.floor(t * 2.8) % 2 ? 'huss' : 'strain').apply(Object.assign(E.A.shiver(t), LOOK, { headX: 2 }));
        E.orbit(E.headPos(this.k, -0.6), 70, 2, lerp(7.6, 7.0, lt / 1.2), { fov: 44, lookOff: [0, 0, -0.3] }); holdPhone(this.ph, this.k, mixTo(E, this.k, 0.5), 1, 0.55);
        badgeAt(this.b, above(E, this.k, 1.45), 1); this.b.visible = Math.floor(lt * 4) % 2 === 0; } },
    { at: 'huss2', name: 'huss2', snow: 1.0,
      enter(E) { this.k = yardKid(E); for (const t0 of E.hussTimes('huss2')) puff(E, this.k, t0, { size: 0.42, spread: 2.0, turn: 1.25 }); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.punch(t)); E.orbit(V(-12.6, 3.4, hz + 0.9), 104, -4, 9.5, { fov: 50 }); } },
    // ================= PARTY vs POTATO =================
    { at: 'partying', name: 'partying', snow: 0,
      enter(E) { partyEnv(E); this.cr = floorCrowd(E, 22, 12); this.d = dj(E); this.v = VIPs(E, PR.x, PR.z + 6, Math.PI); E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(t, { heat: 0.3 }); this.cr.forEach((h, i) => h.setExpr('joy').apply(E.A.dance(t, h.ph, i % 4))); this.v.forEach((h, i) => h.setExpr('joy').apply(E.A.dance(t, i * 0.4, (i + 1) % 4)));
        this.d.setExpr('joy').apply(E.A.dance(t, 0, 3)); E.orbit(V(PR.x, 2.2, PR.z + 1), -20 + lt * 10, 24, 15.5, { fov: 54, shake: 0.05, t }); } },
    { at: 'partying@7', name: 'room', snow: 0,
      enter(E) { E.setEnv('winter-night'); townPower(E, 1); this.k = E.human(KID, BR.x + 0.6, BR.z - 3.0, 0); P.setPhone(deskPhone, 1);
        E.points[0].position.set(BR.x + 4.0, 4.2, BR.z - 3.8); E.points[0].color.set('#ffcf8a'); E.points[0].intensity = 34; E.points[0].distance = 20;
        E.points[1].position.set(BR.x - 1, 7, BR.z + 5); E.points[1].color.set('#9fb8ff'); E.points[1].intensity = 14; E.points[1].distance = 24;
        this.k.apply({ lean: 12 }); for (let i = 0; i < 4; i++) E.breath(W('partying', 11) - 0.2 + i * 0.3, E.mouthPos(this.k), V(0.2, -0.45, 1), { size: 0.26, life: 0.5, spread: 1.0 }); E.focus(BR.x, 0, BR.z); },
      update(E, lt, t) { this.k.setExpr(Math.floor(t * 3.2) % 2 ? 'huss' : 'strain').apply({ lean: 12, armLx: -40, armRx: -40, armLz: 30, armRz: -30, headX: 0 });
        E.camMove({ pos: [BR.x + 2.6, 4.7, BR.z + 6.6], look: [BR.x + 0.5, 3.2, BR.z - 2], fov: 48 }, { pos: [BR.x + 2.0, 4.5, BR.z + 5.6], look: [BR.x + 0.5, 3.2, BR.z - 2], fov: 47 }, lt / 1.4); } },
    { at: 'partying@14', name: 'potato', snow: 0,
      enter(E) { E.setEnv('winter-night'); townPower(E, 1); this.k = E.human(KID, BR.x + 0.6, BR.z - 3.0, 0); P.setPhone(deskPhone, 1);
        E.points[0].position.set(BR.x + 4.0, 4.2, BR.z - 3.8); E.points[0].color.set('#ffcf8a'); E.points[0].intensity = 34; E.points[0].distance = 20;
        E.points[1].position.set(BR.x - 1, 7, BR.z + 5); E.points[1].color.set('#9fb8ff'); E.points[1].intensity = 14; E.points[1].distance = 24;
        this.ts = W('partying', 14) + 0.42; sparks(E, this.ts, V(BR.x + 0.6 + 0.35, 2.75, BR.z - 1), 3, { size: 0.08, spread: 0.5, life: 0.35 }); E.focus(BR.x, 0, BR.z); },
      update(E, lt, t) { this.k.setExpr(lt > 0.6 ? 'unimpressed' : 'wow').apply({ lean: 10, headX: 12 });
        E.camMove({ pos: [BR.x + 2.4, 3.5, BR.z + 3.6], look: [BR.x + 0.8, 2.85, BR.z - 1.6], fov: 46 }, { pos: [BR.x + 2.2, 3.4, BR.z + 3.1], look: [BR.x + 0.85, 2.85, BR.z - 1.6], fov: 45 }, lt / 1.1);
        deskPhone.userData.screen.visible = !(t > this.ts && t < this.ts + 0.2 && Math.floor(t * 30) % 2); } },
    // ================= CHRISTMAS EVE =================
    { at: 'eve', name: 'eve', snow: 0.8,
      enter(E) { night(E); E.town.banner.visible = true; E.town['bannerPole-1'].visible = true; E.town.bannerPole1.visible = true; E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25;
        const R = rng(31); this.p = []; for (let i = 0; i < 14; i++) { const h = E.human(TOWNFOLK(i + 1), 3 + R() * 7, pz + 13 - i * 1.9 + R(), -H + (R() - 0.5) * 0.6); h.sx = h.root.position.x; h.b = badge(E, 100, true, 0.8); this.p.push(h); }
        E.focus(10, 0, pz); },
      update(E, lt, t) { E.town.partyWinMat.emissive.setHSL((t * 0.8) % 1, 0.9, 0.6); this.p.forEach((h, i) => { h.root.position.x = h.sx + lt * 1.6; h.setExpr('joy').apply(E.A.walk(t, i * 0.2, 0.9)); badgeAt(h.b, above(E, h, 1.4), 100, true); });
        E.camMove({ pos: [-2, 2.2, pz + 16], look: [16, 4.5, pz - 2], fov: 54 }, { pos: [-2.5, 9.5, pz + 17], look: [16, 5.5, pz - 2], fov: 54 }, lt / 1.28, easeInOut); },
      leave(E) { E.town.banner.visible = false; E.town['bannerPole-1'].visible = false; E.town.bannerPole1.visible = false; E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; E.town.partyWinMat.emissive.set('#ff5ad1'); } },
    { at: 'blackout', name: 'mega-huss', snow: 0,
      enter(E) { partyEnv(E); this.cr = floorCrowd(E, 20, 14, [[PR.x, PR.z + 4, 3]]); this.d = dj(E); this.v = VIPs(E, PR.x, PR.z + 5, Math.PI + 0.2);
        this.all = this.cr.concat(this.v); this.all.forEach((h, i) => { h.b = i % 2 ? null : badge(E, 100, true, 0.8); for (let k = 0; k < 3; k++) puff(E, h, W('blackout', 1) + k * 0.4 + (i % 4) * 0.05, { size: 0.36, life: 0.5, up: 0.6 }); });
        E.focus(PR.x, 0, PR.z + 2); },
      update(E, lt, t) { const k = clamp(lt / 1.6); E.party.update(t * (1 + k), { heat: k, beams: 1 }); this.all.forEach((h, i) => { h.setExpr(Math.floor(t * 2.5 + i) % 2 ? 'huss' : 'joy').apply(E.A.punch(t, i * 0.1)); if (h.b) badgeAt(h.b, above(E, h, 1.4), 100, true); });
        this.d.setExpr('joy').apply({ armRx: -62, armLx: -40 + Math.sin(t * 8) * 10, bob: Math.abs(Math.sin(t * 6.6)) * 0.1 }); E.party.knob.rotation.y = lt * 6;
        E.orbit(V(PR.x, 2.5, PR.z + 3), lerp(-10, 10, lt / 1.7), 32, 14, { fov: 54, shake: 0.08 + k * 0.15, t }); E.overlay.heat = 0.2 + k * 0.5; } },
    { at: 'blackout@7', name: 'overload', snow: 0.5,
      enter(E) { night(E); this.tb = W('blackout', 10); this.ps = [0, 1, 2, 3].map(i => E.human(TOWNFOLK(i + 6), 9 + (i % 2) * 2, pz + 6 + i * 2.4, -H)); E.focus(8, 0, -20);
        for (let i = 0; i < 10; i++) sparks(E, this.tb - 0.32 + i * 0.03, V(17 + (i % 3), 9.3, pz - 6 + i * 1.3), 3, { spread: 2, size: 0.22 }); },
      update(E, lt, t) { const fl = t < this.tb ? (t > this.tb - 0.5 ? (Math.sin(t * 61) > -0.2 ? 1 : 0.15) : 1) : 0, dk = t < this.tb ? 0 : clamp((t - this.tb) / 0.45);
        const r = t < this.tb ? -1 : (t - this.tb) * 420; const off = (x, z) => t < this.tb ? fl : clamp((Math.hypot(x - 22, z - pz) - r) / 12);
        townPower(E, off, { tree: 1, xmas: t < this.tb ? fl : 1 - dk, sky: lerp(1, DARK.sky, dk) }, t);
        this.ps.forEach((h, i) => h.setExpr(t > this.tb ? 'shocked' : 'joy').apply(t > this.tb ? { headX: -10, armLz: -20, armRz: 20 } : E.A.dance(t, i * 0.3, i % 3)));
        E.camMove({ pos: [-7, 22, 19], look: [10, 1, -36], fov: 52 }, { pos: [-6, 23, 16.5], look: [10, 1, -36], fov: 52 }, lt / 1.3, easeOut, { shake: t > this.tb && t < this.tb + 0.4 ? 0.35 : 0, t });
        E.overlay.flash = t > this.tb && t < this.tb + 0.08 ? 0.5 : 0; E.overlay.flashColor = '#ffffff'; E.overlay.tint = '#02040f'; E.overlay.tintA = DT * dk; } },
    { at: 'dark', name: 'phones-die', snow: 0.6,
      enter(E) { night(E, 0, { tree: 1, xmas: 0, sky: DARK.sky }); this.p = [0, 1, 2].map(i => E.human(TOWNFOLK([2, 7, 10][i]), 1.2 + (i - 1) * 3.0, 8 - (i % 2) * 1.8, (1 - i) * 0.3));
        this.ph = this.p.map(() => phone(E, 100, false, 1.35)); this.td = [0, 1, 2].map(i => W('dark', 2) - 0.02 + i * 0.1); this.p.forEach(h => h.apply(LOOK));
        this.p.forEach((h, i) => { const l = E.points[i]; l.color.set('#cfe0ff'); l.distance = 6; l.intensity = 10; }); E.focus(1, 0, 7); },
      update(E, lt, t) { E.camMove({ pos: [1.6, 4.9, 18.5], look: [1.2, 3.9, 7.5], fov: 44 }, { pos: [1.5, 4.8, 17.2], look: [1.2, 3.9, 7.5], fov: 43 }, lt / 1.0);
        this.p.forEach((h, i) => { const dead = t >= this.td[i]; h.setExpr(dead ? (t > this.td[i] + 0.2 ? 'scared' : 'shocked') : 'neutral').apply(Object.assign({}, LOOK, { headX: dead ? -4 : 12 }));
          holdPhone(this.ph[i], h, mixTo(E, h, 0.55), 1, 0.55); P.setPhone(this.ph[i], 100, false, dead); const l = E.points[i]; l.position.copy(this.ph[i].position).add(V(0, 0.5, 0.2)); l.intensity = dead ? 0 : 10; });
        E.overlay.tint = '#02040f'; E.overlay.tintA = DT; E.overlay.vignette = 0.45; } },
    { at: 'dark@3', name: 'lights-off', snow: 0.6,
      enter(E) { night(E, 0, { tree: 1, xmas: 0, sky: DARK.sky }); this.to = W('dark', 5); E.focus(TR[0], 0, TR[1] - 4); },
      update(E, lt, t) { const k = clamp((t - this.to) / 0.3), fl = t > this.to - 0.25 && t < this.to ? (Math.sin(t * 55) > 0 ? 1 : 0.3) : 1;
        townPower(E, 0, { tree: 0, xmas: 0, sky: DARK.sky }, t); treeLights(t < this.to ? fl : 1 - k, t, -1);
        E.camMove({ pos: [-2.5, 3.0, 44], look: [TR[0] + 1, 7.2, TR[1]], fov: 54 }, { pos: [-2.7, 3.0, 45.5], look: [TR[0] + 1, 7.0, TR[1]], fov: 53 }, lt / 0.8);
        E.overlay.tint = '#02040f'; E.overlay.tintA = DT + 0.12 * k; E.overlay.vignette = 0.45; } },
    { at: 'dark@7', name: 'santa-lost', snow: 0.5,
      enter(E) { night(E, 0, { tree: 0, xmas: 0, sky: DARK.sky }); this.s = sleighRig(E, 1.0); this.q = sprite(E, qTex, 1.4, 1.4); this.C = V(1.5, 25, 6); E.focus(0, 0, 10); },
      update(E, lt, t) { const a = lt * 2.6 + 0.6, R = 7.5; const p = V(this.C.x + Math.cos(a) * R, this.C.y + Math.sin(a * 2) * 1.2, this.C.z + Math.sin(a) * R * 0.55);
        this.s.position.copy(p); headingTo(this.s, V(-Math.sin(a), 0, Math.cos(a) * 0.55)); this.s.rotation.x = -0.35; flyRig(this.s, t);
        this.s.userData.santa.setExpr(Math.floor(lt * 3) % 2 ? 'scared' : 'shocked');
        this.q.position.copy(p).add(V(0, 3.8, 0)); const cam = V(0.5, 3.5, 34); E.cam(cam.toArray(), this.C.toArray(), { fov: 50 }); moonAt(E, cam, this.C.clone().add(V(0, 1.5, 0)), 0);
        E.overlay.tint = '#02040f'; E.overlay.tintA = DT * 0.8; },
      leave(E) { moonReset(E); } },
    { at: 'dj2', name: 'dj-dark', snow: 0,
      enter(E) { partyEnv(E, 0); this.d = dj(E); this.ph = phone(E, 0, false, 1.4); this.cr = floorCrowd(E, 8, 4);
        E.points[0].position.set(PR.x + 3, 6, PR.z - 6); E.points[0].color.set('#6f8cff'); E.points[0].intensity = 18; E.points[0].distance = 22; E.focus(PR.x, 0, PR.z - 8); },
      update(E, lt, t) { E.party.update(0.5, { intensity: 0, beams: 0 }); E.talk(this.d, 'dj2', t, 'sad'); this.d.apply(Object.assign({}, E.A.shrug(t), SHOW, { headX: 6 }));
        this.cr.forEach((h, i) => h.setExpr('sad').apply({ headX: 10 })); E.orbit(E.headPos(this.d, -0.8), 6, 4, lerp(7.6, 6.9, lt / 1.4), { fov: 46, lookOff: [0.5, 0, 0] });
        holdPhone(this.ph, this.d, E.camera.position.clone()); P.setPhone(this.ph, 0, false, true); E.overlay.vignette = 0.5; } },
    { at: 'mayorq', name: 'mayor-panic', snow: 0,
      enter(E) { partyEnv(E, 0); this.m = E.human(MAYOR, PR.x - 2.5, PR.z + 6, 0.2); this.cr = [0, 1, 2, 3].map(i => E.human(TOWNFOLK(i + 4), PR.x - 7.5 + i * 3.6, PR.z + 0.5 - (i % 2) * 2, 0.3 - i * 0.2));
        E.points[0].position.set(PR.x - 2, 7, PR.z + 12); E.points[0].color.set('#6f8cff'); E.points[0].intensity = 24; E.points[0].distance = 24; E.focus(PR.x - 3, 0, PR.z + 3); },
      update(E, lt, t) { E.party.update(0.5, { intensity: 0, beams: 0 }); E.talk(this.m, 'mayorq', t, 'scared'); this.m.apply(E.A.panic(t));
        this.cr.forEach((c, i) => c.setExpr(i % 2 ? 'scared' : 'shocked').apply(E.A.panic(t, i * 0.3)));
        E.orbit(V(PR.x - 2.5, 3.2, PR.z + 5), 8, 7, 11.5, { fov: 50, shake: 0.1, t }); E.overlay.vignette = 0.5; } },
    // ================= THE ROOF =================
    { at: 'roof', name: 'climb', snow: 0.6,
      enter(E) { night(E, 0, DARK); this.k = E.human(KID, 7, 76.6, -H); E.focus(4, 0, 72); },
      update(E, lt, t) { const x = lerp(6.8, 1.6, lt / 0.85); this.k.root.position.set(x, 12 + 4.2 * (1 - Math.abs(x) / 13.6) - 0.1, 76.6); this.k.setExpr('determined').apply(Object.assign(E.A.walk(t, 0, 0.9), { lean: 14 }));
        E.cam([22, 20.5, 63], [3.5, 15.0, 77], { fov: 46 }); E.overlay.tint = '#02040f'; E.overlay.tintA = DT * 0.8; } },
    { at: 'roof@4', name: 'top', snow: 0.6,
      enter(E) { night(E, 0, DARK); this.k = E.human(KID, APEX.x, APEX.z, Math.PI); this.k.root.position.y = APEX.y - 0.15; E.focus(0, 10, 70); },
      update(E, lt, t) { this.k.setExpr('determined').apply({ armLz: -12, armRz: 12, headX: -4 }); const cam = V(4.2, 7.5, 50);
        E.camMove({ pos: cam.toArray(), look: [0, 18.8, 75], fov: 46 }, { pos: [3.8, 8.4, 52], look: [0, 19.2, 75], fov: 44 }, lt / 0.9); moonAt(E, cam, V(0, 21.6, 75), 0);
        E.overlay.tint = '#02040f'; E.overlay.tintA = DT * 0.7; },
      leave(E) { moonReset(E); } },
    { at: 'roof@9', name: 'inhale', snow: 0.6,
      enter(E) { night(E, 0, DARK); this.k = E.human(KID, APEX.x, APEX.z, Math.PI); this.k.root.position.y = APEX.y - 0.15; const mp = E.mouthPos(this.k), st = W('roof', 9);
        for (let i = 0; i < 16; i++) { const a = i * 2.39996, off = V(Math.cos(a) * 3.6, Math.sin(a * 1.3) * 2.4, -0.6 - Math.abs(Math.sin(a)) * 1.5); E.breath(st + i * 0.07, mp.clone().add(off), off.clone().negate().normalize(), { size: 0.2, life: 0.5, spread: off.length() * 0.7, rise: 0, color: '#e8f4ff', opacity: 0.35, glow: 0.5 }); }
        E.focus(0, 10, 72); },
      update(E, lt, t) { const k = easeIn(clamp(lt / 1.4)); this.k.setExpr(lt > 1.0 ? 'squint' : 'wow').apply({ headX: -14 * k, lean: -6 * k, armLz: -20 - 30 * k, armRz: 20 + 30 * k });
        this.k.torso.scale.set(1 + k * 0.28, 1 + k * 0.1, 1 + k * 0.4);
        E.orbit(E.headPos(this.k, -0.7), 180, -6, lerp(10, 6.4, easeInOut(lt / 1.44)), { fov: 46, shake: k * 0.12, t }); E.overlay.speed = k * 0.9; E.overlay.vignette = 0.35 + k * 0.2; E.overlay.tint = '#02040f'; E.overlay.tintA = DT * 0.6; } },
    { at: 'lookup', name: 'lookup', snow: 0.6,
      enter(E) { night(E, 0, DARK); this.p = VIPs(E, 0, 60.5, Math.PI).concat(scatter(9, 41, -10, 10, 52, 64, 3.0).filter(([x, z]) => Math.abs(x) > 6 || z < 57).slice(0, 7).map(([x, z], i) => E.human(TOWNFOLK(i + 2), x, z, Math.PI + (x > 0 ? 0.35 : -0.35))));
        this.p.forEach(h => h.root.rotation.y = Math.atan2(0 - h.root.position.x, 75 - h.root.position.z)); E.focus(0, 0, 60); },
      update(E, lt, t) { const k = smooth(clamp(lt / 0.35)); this.p.forEach((h, i) => h.setExpr(i % 3 ? 'wow' : 'shocked').apply({ headX: -42 * k, lean: -6 * k, armLz: -6, armRz: 6 }));
        E.camMove({ pos: [0.6, 17.5, 71.5], look: [0, 2.6, 57.5], fov: 50 }, { pos: [0.5, 17.2, 72.0], look: [0, 2.8, 57.0], fov: 49 }, lt / 0.95); E.overlay.tint = '#02040f'; E.overlay.tintA = DT * 0.6; } },
    { at: 'lookup', offset: 0.95, name: 'cheeks', snow: 0.6,
      enter(E) { night(E, 0, DARK); this.k = E.human(KID, APEX.x, APEX.z, Math.PI); this.k.root.position.y = APEX.y - 0.15; E.focus(0, 10, 72); },
      update(E, lt, t) { this.k.setExpr('strain').apply({ headX: 4, armLz: -55, armRz: 55 }); this.k.torso.scale.set(1.28, 1.1, 1.4); this.k.head.scale.set(1.12 + Math.sin(t * 50) * 0.012, 1.0, 1.06);
        E.orbit(E.headPos(this.k, 0.05), 180, 3, lerp(4.4, 3.9, lt / 0.6), { fov: 42, shake: 0.06, t }); E.overlay.vignette = 0.55; E.overlay.tint = '#02040f'; E.overlay.tintA = DT * 0.5; } },
    { at: 'bighuss', name: 'HUSS', snow: 0.6,
      enter(E) { night(E, 0, DARK); this.k = E.human(KID, APEX.x, APEX.z, Math.PI); this.k.root.position.y = APEX.y - 0.15; const st = W('bighuss', 0), mp = E.mouthPos(this.k);
        for (let i = 0; i < 26; i++) { const a = i * 2.39996; E.breath(st + i * 0.02, mp.clone().add(V(0, 0.1, -0.4)), V(Math.cos(a) * 0.4, Math.sin(a) * 0.35, -1), { size: 1.0 + (i % 4) * 0.3, life: 1.0, spread: 14, rise: 0, color: i % 3 ? '#fff6c8' : YEL, opacity: 0.8, glow: 0.9 }); }
        this.bo = bolts(E, 8, 0.8); this.g = glow(E, 9); this.st = st; E.points[0].color.set('#fff0a0'); E.points[0].distance = 40; E.focus(0, 10, 70); },
      update(E, lt, t) { const k = clamp(lt / 0.15); this.k.setExpr('huss').apply({ headX: 8, lean: 8, armLx: -30, armRx: -30, armLz: -70, armRz: 70 }); this.k.torso.scale.set(1.28 - 0.28 * k, 1.1 - 0.1 * k, 1.4 - 0.4 * k);
        const hp = E.headPos(this.k, -0.9); E.orbit(hp, 180, -5, 8.5 + lt * 2.5, { fov: 50, shake: 0.5 * (1 - clamp(lt / 0.9)), t });
        this.g.position.copy(hp).add(V(0, 0.3, 1.6)); const gs = 9 + lt * 10; this.g.scale.set(gs, gs, 1); this.g.material.opacity = 1 - clamp(lt / 1.0) * 0.6;
        E.points[0].position.copy(hp).add(V(0, 0, -2)); E.points[0].intensity = 90 * (1 - clamp(lt / 1.0));
        this.bo.forEach((b, i) => { const a = i / 8 * Math.PI * 2 + 0.3, rr = 2.2 + lt * 7; showBolt(E, b, hp.clone().add(V(Math.cos(a) * rr, Math.sin(a) * rr * 0.9, -0.5)), (lt - (i % 3) * 0.04) / 0.7, 1.2); b.rotation.z = a - H; });
        E.overlay.flash = lt < 0.22 ? 0.9 * (1 - lt / 0.22) : 0; E.overlay.flashColor = '#fff6c8'; E.overlay.speed = 1 - clamp(lt / 0.8); E.overlay.zoomPunch = lt < 0.2 ? 0.06 * (1 - lt / 0.2) : 0; } },
    { at: 'bighuss', offset: 1.0, name: 'shockwave', snow: 0.5,
      enter(E) { night(E, 0, DARK); this.r = ring(E); this.r2 = ring(E); this.k = E.human(KID, APEX.x, APEX.z, Math.PI); this.k.root.position.y = APEX.y - 0.15; E.focus(0, 0, 50); },
      update(E, lt, t) { const lit = litBy(t); townPower(E, lit, { xmas: lit, sky: DARK.sky }, t); ringAt(this.r, t, 8); ringAt(this.r2, t - 0.06, 1.2);
        this.k.setExpr('determined').apply({ armLz: -30, armRz: 30 });
        E.camMove({ pos: [16, 42, 24], look: [0, 4, 62], fov: 50 }, { pos: [17, 46, 20], look: [0, 4, 60], fov: 52 }, lt / 1.3); E.overlay.tint = '#02040f'; E.overlay.tintA = DT * 0.6; } },
    { at: 'lights', name: 'lights-on', snow: 0.5,
      enter(E) { night(E, 0, DARK); this.r = ring(E); this.r2 = ring(E); this.ps = [0, 1, 2, 3].map(i => E.human(TOWNFOLK(i + 6), 9 + (i % 2) * 2, pz + 6 + i * 2.4, -H)); E.focus(8, 0, -20); },
      update(E, lt, t) { const lit = litBy(t), sk = clamp((ringR(t) - 40) / 200); townPower(E, lit, { xmas: lit, sky: lerp(DARK.sky, 1, sk) }, t); ringAt(this.r, t, 8); ringAt(this.r2, t - 0.06, 1.2);
        this.ps.forEach((h, i) => { const on = lit(h.root.position.x, h.root.position.z) > 0.5; h.setExpr(on ? 'joy' : 'shocked').apply(on ? E.A.cheer(t, i * 0.15) : { headX: -10, armLz: -20, armRz: 20 }); });
        E.camMove({ pos: [-6, 23, 16.5], look: [10, 1, -36], fov: 52 }, { pos: [-7.5, 25, 19.5], look: [10, 1, -36], fov: 52 }, lt / 1.36); E.overlay.tint = '#02040f'; E.overlay.tintA = DT * (1 - sk); } },
    { at: 'lights@6', name: 'phones-100', snow: 0.5,
      enter(E) { night(E); this.p = VIPs(E, 0, 60, Math.PI).concat([0, 1, 2, 3].map(i => E.human(TOWNFOLK(i + 3), -7 + i * 4.6, 55.5 - (i % 2) * 1.2, Math.PI)));
        this.p.forEach((h, i) => { h.tc = W('lights', 6) + 0.05 + i * 0.07; h.ph = phone(E, 0, false, 1.3); h.b = badge(E, 0, false, 0.9); }); E.focus(0, 0, 58); },
      update(E, lt, t) { treeLights(1, t); E.camMove({ pos: [-6.5, 5.2, 45], look: [-2, 4.4, 59], fov: 48 }, { pos: [6.0, 5.0, 45.5], look: [2, 4.4, 59], fov: 48 }, lt / 1.28, easeInOut);
        this.p.forEach((h, i) => { const on = t >= h.tc; if (on && !h.fx) { h.fx = 1; sparks(E, h.tc, above(E, h, 1.4), 5); }
          h.setExpr(on ? 'joy' : 'wow').apply(on && t > W('lights', 8) ? Object.assign(E.A.cheer(t, i * 0.1), { armRx: -150 }) : SHOW);
          holdPhone(h.ph, h, E.camera.position.clone()); P.setPhone(h.ph, on ? 100 : 0, on, !on); badgeAt(h.b, above(E, h, 1.4), on ? 100 : 0, on, (t - h.tc) / 0.3); }); } },
    { at: 'lights@11', name: 'santa-lands', snow: 0.6,
      enter(E) { night(E); this.s = sleighRig(E, 1.0); this.tl = W('lights', 12); this.ws = W('lights', 11);
        for (let i = 0; i < 10; i++) E.breath(this.tl + i * 0.035, V((i % 2 ? 1 : -1) * 1.6, 0.4, 36 + i * 1.2), V((i % 2 ? 1 : -1) * 0.8, 0.6, 0.3), { size: 0.7, life: 0.7, spread: 2.5, color: '#ffffff', opacity: 0.8, rise: 0.3 });
        this.cr = [-1, 1].map((s, i) => E.human(TOWNFOLK(i + 11), s * 4.6, 47 + i, s > 0 ? -2.6 : 2.6)); E.focus(0, 0, 44); },
      update(E, lt, t) { treeLights(1, t); let p, pitch = 0; if (t < this.tl) { const u = clamp((t - this.ws) / (this.tl - this.ws)); p = V(0, lerp(13, 0, easeIn(u * 0.7 + 0.3 * u * u)), lerp(2, 36, u)); pitch = -0.32 * (1 - u); }
        else { const u = easeOut(clamp((t - this.tl) / 0.45)); p = V(0, 0, 36 + 13 * u); }
        this.s.position.copy(p); this.s.rotation.set(0, -H, pitch); flyRig(this.s, t < this.tl + 0.45 ? t : this.tl + 0.45);
        this.cr.forEach((h, i) => h.setExpr(t > this.tl ? 'joy' : 'wow').apply(t > this.tl ? E.A.cheer(t, i * 0.2) : {}));
        E.cam([1.2, 3.0, 64.5], [0, 2.8, 40], { fov: 46, shake: t > this.tl && t < this.tl + 0.3 ? 0.25 : 0, t }); } },
    // ================= THE TWIST =================
    { at: 'charging', name: 'flashback', snow: 0.9, offset: -0.05,
      enter(E) { this.k = yardKid(E); this.k.place(-15.2, 0, hz + 3.6, H); this.b = badge(E, 5, true, 1.3); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.pushup(t * 1.5)); const pct = Math.round(lerp(5, 61, lt / 1.25));
        badgeAt(this.b, V(-13.2, 5.4, hz + 3.6), pct, true); E.orbit(V(-13.1, 2.3, hz + 3.6), 30, 10, 14.2, { fov: 46 }); clearView(E, this, V(-13.1, 0, hz + 3.6));
        E.overlay.tint = '#ffcf8a'; E.overlay.tintA = 0.2; E.overlay.vignette = 0.5; },
      leave(E) { unclear(this); } },
    { at: 'charging@6', name: 'charging', snow: 0.4,
      enter(E) { E.setEnv('winter-dusk'); E.focus(-12, 0, hz); this.k = E.human(KID, YK[0], YK[1], H); this.b = badge(E, 61, true, 1.3); },
      update(E, lt, t) { this.k.setExpr('strain').apply(E.A.jumpjack(t)); const pct = Math.round(lerp(61, 99, lt / 0.72));
        badgeAt(this.b, above(E, this.k, 2.2), pct, true); E.orbit(V(-12.6, 3.6, hz + 0.9), 64, 6, 11, { fov: 48 });
        E.overlay.tint = '#ffcf8a'; E.overlay.tintA = 0.2; E.overlay.vignette = 0.5; } },
    { at: 'charging@8', name: 'me', snow: 0.5,
      enter(E) { night(E); this.k = E.human(KID, APEX.x, APEX.z, Math.PI); this.k.root.position.y = APEX.y - 0.15; this.b = badge(E, 100, true, 1.5); this.g = glow(E, 8); this.bo = bolts(E, 4, 0.5);
        this.t0 = W('charging', 10); sparks(E, this.t0, E.headPos(this.k), 12, { spread: 3, size: 0.25 }); E.points[0].color.set('#ffe680'); E.points[0].distance = 14; E.focus(0, 10, 70); },
      update(E, lt, t) { this.k.setExpr('smirk').apply({ armLz: -25, armRz: 25, headX: -4 }); const hp = E.headPos(this.k, -0.9); const cam = V(0, 12.5, 64);
        E.camMove({ pos: cam.toArray(), look: [0, 19.6, 75], fov: 46 }, { pos: [0, 13.4, 66.5], look: [0, 19.6, 75], fov: 44 }, lt / 0.85); moonAt(E, cam, V(0, 23.5, 75), 0);
        this.g.position.copy(hp).add(V(0, 0.6, 2.2)); const s = 10 + Math.sin(t * 9) * 0.6; this.g.scale.set(s, s * 1.3, 1); E.points[0].position.copy(hp).add(V(0, 1.5, -3)); E.points[0].intensity = 12;
        badgeAt(this.b, above(E, this.k, 1.8), 100, true, (t - this.t0) / 0.3);
        this.bo.forEach((b, i) => { const a = t * 3 + i * H; showBolt(E, b, hp.clone().add(V(Math.cos(a) * 3.2, Math.sin(a * 2) * 1.2, Math.sin(a) * 1.5)), 0.45, 1); b.material.opacity = 0.9; });
        E.overlay.flash = t > this.t0 && t < this.t0 + 0.12 ? 0.4 : 0; E.overlay.flashColor = '#fff2a8'; },
      leave(E) { moonReset(E); } },
    // ================= NOW =================
    { at: 'now', name: 'still-1', snow: 0.6,
      enter(E) { this.k = yardKid(E); this.ph = phone(E, 1, false, 1.4); this.b = badge(E, 1, false, 0.95); },
      update(E, lt, t) { this.k.setExpr(lt < 1.0 ? 'neutral' : 'unimpressed').apply(Object.assign(E.A.idle(t), SHOW)); E.orbit(E.headPos(this.k, -0.9), 84, 3, lerp(8.8, 8.2, lt / 1.8), { fov: 44, lookOff: [0, 0, -0.6] });
        holdPhone(this.ph, this.k, E.camera.position.clone()); badgeAt(this.b, above(E, this.k, 1.45), 1); this.b.visible = t < W('now', 6) || Math.floor(t * 5) % 2 === 0; } },
    { at: 'honest', name: 'toss', snow: 0.6,
      enter(E) { this.h0 = null; this.k = yardKid(E); this.ph = phone(E, 1, false, 1.4); this.tt = W('honest', 2); this.tl = this.tt + 0.5; this.land = V(-15.5, 0.25, YK[1] - 0.6);
        for (let i = 0; i < 5; i++) E.breath(this.tl, this.land, V(Math.cos(i * 1.3), 0.7, Math.sin(i * 1.3)), { size: 0.35, life: 0.6, spread: 0.9, rise: 0.2, color: '#ffffff', opacity: 0.9, n: 2 }); },
      update(E, lt, t) { const pre = t < this.tt, k = clamp((t - this.tt) / 0.5), sw = clamp((t - this.tt + 0.12) / 0.2);
        this.k.setExpr(pre ? 'unimpressed' : t < this.tl + 0.2 ? 'smirk' : 'happy').apply(pre ? Object.assign(E.A.shrug(t), { armRx: -60, armRz: 20 }) : { armRx: sw < 1 ? lerp(-60, -200, sw) : lerp(-200, -10, clamp((t - this.tt - 0.08) / 0.35)), armRz: 8, headZ: 6, armLz: -6 });
        E.orbit(V(-14.0, 2.9, YK[1]), 12, 6, 14.5, { fov: 46 }); clearView(E, this, V(-14.0, 0, YK[1]));
        if (pre) holdPhone(this.ph, this.k, mixTo(E, this.k, 0.5), 1, 0.5);
        else { const h0 = this.h0 || (this.h0 = this.ph.position.clone()); this.ph.position.lerpVectors(h0, this.land, k); this.ph.position.y += Math.sin(k * Math.PI) * 2.6; this.ph.rotation.set(k * 9, k * 4, 0);
          if (k >= 1) { this.ph.position.copy(this.land).add(V(0, -0.12, 0)); this.ph.rotation.set(-1.25, 0.4, 0); } } },
      leave(E) { unclear(this); this.h0 = null; } },
    { at: 'plug', name: 'plug', snow: 0.5,
      enter(E) { night(E); this.k = E.human(KID, 0, 59.6, Math.PI); const st = E.add(P.powerStrip(6)); st.position.set(0, 0, 56.9); this.k.apply({ armLz: -28, armRz: 28 });
        st.updateMatrixWorld(true); const sockets = st.userData.sockets.map(s => s.clone().applyMatrix4(st.matrixWorld));
        E.add(P.cable([1.9, 0.3, 56.9], [0.5, 2.6, 60.3], { sag: 0.25, color: '#202020', r: 0.09 }));
        const spots = [[-7.2, 55.2], [-5.4, 58.6], [-3.0, 61.4], [3.0, 61.4], [5.4, 58.6], [7.2, 55.2]];
        E.cam([0, 8.4, 41.5], [0, 3.0, 57.5], { fov: 50 }); const cp = E.camera.position.clone();
        this.p = spots.map(([x, z], i) => { const h = E.human(TOWNFOLK(i + 1), x, z, Math.atan2(-x, 56.9 - z) * 0.6 + (x < 0 ? 0.5 : -0.5)); h.root.position.y = -0.92;
          h.apply(Object.assign(E.A.sit(), { armRx: -58, armRz: -18, headX: 18 })); h.ph = phone(E, 100, true, 1.25); holdPhone(h.ph, h, E.headPos(h).lerp(cp, 0.55), 1, 0.5); h.b = badge(E, 100, true, 0.8);
          const pp = h.ph.position.clone().add(V(0, -0.65, 0)); E.add(P.cable(sockets[i].toArray(), pp.toArray(), { sag: 0.3, color: ['#ffffff', '#202020'][i % 2], r: 0.05 })); return h; });
        this.t0 = W('plug', 4); this.p.forEach((h, i) => sparks(E, this.t0 + i * 0.05, h.ph.position.clone(), 3, { spread: 0.8 })); E.focus(0, 0, 57); },
      update(E, lt, t) { treeLights(1, t); this.k.setExpr(t > this.t0 ? 'smirk' : 'happy').apply({ armLz: -28, armRz: 28, headX: -6, bob: Math.sin(t * 2) * 0.02 });
        this.p.forEach((h, i) => { h.setExpr('happy').apply(Object.assign(E.A.sit(), { armRx: -58, armRz: -18, headX: 18 })); badgeAt(h.b, above(E, h, 1.3), 100, true, (t - this.t0 - i * 0.05) / 0.3); });
        E.camMove({ pos: [0, 10.5, 38], look: [0, 3.0, 57.5], fov: 50 }, { pos: [0, 8.4, 41.5], look: [0, 3.0, 57.5], fov: 50 }, lt / 1.5, easeOut); } },
    { at: 'huss3', name: 'finale', snow: 0.5,
      enter(E) { night(E); this.k = E.human(KID, 0, 59, Math.PI); this.p = VIPs(E, 0, 64, Math.PI).concat([0, 1, 2, 3, 4, 5].map(i => E.human(TOWNFOLK(i + 2), (i - 2.5) * 3.4, 67.5 + (i % 2) * 1.2, Math.PI)));
        const ws = E.hussTimes('huss3'); this.ws = ws; [this.k].concat(this.p).forEach((h, i) => ws.forEach((s, j) => puff(E, h, s + (i ? 0.03 : 0), { size: i ? 0.3 : 0.36, life: 0.5, up: 0.7, turn: (j % 2 ? 0.7 : -0.7) }))); E.focus(0, 0, 62); },
      update(E, lt, t) { treeLights(1, t); this.k.setExpr('huss').apply(E.A.punch(t)); this.p.forEach((h, i) => h.setExpr(i % 2 ? 'huss' : 'joy').apply(E.A.punch(t, 0.05 * i)));
        const hit = this.ws.reduce((m, s) => t >= s ? s : m, -9), k = clamp((t - hit) / 0.2);
        E.cam([0.6, 3.0, 47.0], [0, 5.4, 62], { fov: 48, shake: k < 1 ? 0.12 * (1 - k) : 0, t }); E.overlay.flash = k < 1 ? 0.14 * (1 - k) : 0; E.overlay.flashColor = '#fff2a8'; } },
    { at: 'huss3@3', name: 'finale-wide', snow: 0.5,
      enter(E) { night(E); this.k = E.human(KID, 0, 59, Math.PI); this.p = VIPs(E, 0, 64, Math.PI).concat([0, 1, 2, 3, 4, 5].map(i => E.human(TOWNFOLK(i + 2), (i - 2.5) * 3.4, 67.5 + (i % 2) * 1.2, Math.PI)));
        this.s = sleighRig(E, 1.3); E.focus(0, 0, 50); },
      update(E, lt, t) { treeLights(1, t); this.k.setExpr('huss').apply(E.A.punch(t)); this.p.forEach((h, i) => h.setExpr('joy').apply(E.A.punch(t, 0.05 * i)));
        const u = lt / 1.5; E.camMove({ pos: [0, 9, 40], look: [0, 8, 64], fov: 50 }, { pos: [0, 24, 12], look: [0, 16, 64], fov: 54 }, u, easeInOut);
        const cam = E.camera.position.clone(), tgt = V(-6, 34, 64); moonAt(E, cam, tgt, 0); const dir = tgt.clone().sub(cam).normalize(), right = V(-dir.z, 0, dir.x).normalize();
        this.s.position.copy(cam).addScaledVector(dir, 40).addScaledVector(right, lerp(-10, 10, u)).add(V(0, -1.2, 0)); headingTo(this.s, right); this.s.rotation.x = -0.08; flyRig(this.s, t); },
      leave(E) { moonReset(E); } },
  ];
  return shots;
}

// sound design cue sheet (resolved against the timeline in main.js)
export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'charge', offset: 0.1 },
  { at: 'hook@4', sfx: 'whoosh', offset: -0.08 }, { at: 'hook@5', sfx: 'sparkle' },
  { at: 'except1', music: 'duck' }, { at: 'except1@1', sfx: 'boom' },
  { at: 'huss1', music: 'intro' }, { at: 'huss1@2', sfx: 'lowbatt', offset: 0.28 },
  { at: 'dj', sfx: 'whoosh', offset: -0.08 }, { at: 'dj@4', sfx: 'charge', offset: -0.12 },
  { at: 'dj@8', sfx: 'whoosh', offset: -0.06 },
  { at: 'grandma', sfx: 'whoosh', offset: -0.08 }, { at: 'grandma@1', sfx: 'charge', offset: -0.1 }, { at: 'grandma@5', sfx: 'zap', offset: 0.02 }, { at: 'grandma@5', sfx: 'sparkle', offset: 0.25 },
  { at: 'mayor', sfx: 'whoosh', offset: -0.08 }, { at: 'mayor@3', sfx: 'sparkle' }, { at: 'mayor@8', sfx: 'bell', offset: 0.05 },
  { at: 'couch@2', sfx: 'boom_soft' },
  { at: 'mine', music: 'duck' }, { at: 'mine@2', sfx: 'lowbatt', offset: 0.05 },
  { at: 'mine2', music: 'night' }, { at: 'mine2@2', sfx: 'lowbatt', offset: 0.1 },
  { at: 'party', sfx: 'whoosh', offset: -0.08 }, { at: 'party', music: 'party' }, { at: 'party@10', sfx: 'sparkle' },
  { at: 'party@15', music: 'duck' }, { at: 'party@16', sfx: 'boom' }, { at: 'party@15', sfx: 'wind' },
  { at: 'bully', music: 'night' },
  { at: 'train2', sfx: 'whoosh', offset: -0.06 }, { at: 'train2@2', sfx: 'whoosh', offset: -0.06 }, { at: 'train2@6', sfx: 'lowbatt' },
  { at: 'huss2', sfx: 'whoosh', offset: -0.05 },
  { at: 'partying', sfx: 'whoosh', offset: -0.08 }, { at: 'partying', music: 'party' }, { at: 'partying@7', music: 'muffled' },
  { at: 'partying@14', sfx: 'zap', offset: 0.42, db: -9 },
  { at: 'eve', sfx: 'whoosh', offset: -0.08 }, { at: 'eve', music: 'party' }, { at: 'eve@2', sfx: 'sparkle' },
  { at: 'blackout', music: 'loud' }, { at: 'blackout@1', sfx: 'cheer' }, { at: 'blackout@9', sfx: 'zap', offset: -0.1 },
  { at: 'blackout@10', sfx: 'powerdown' }, { at: 'blackout@10', music: 'stop' },
  { at: 'dark', music: 'tension' }, { at: 'dark', sfx: 'wind' }, { at: 'dark@2', sfx: 'lowbatt' }, { at: 'dark@5', sfx: 'boom_soft', offset: 0.05 }, { at: 'dark@7', sfx: 'jingle' },
  { at: 'mayorq', sfx: 'panic' },
  { at: 'roof', sfx: 'whoosh', offset: -0.06 },
  { at: 'roof@9', sfx: 'inhale' }, { at: 'roof@9', music: 'riser' },
  { at: 'lookup', sfx: 'gasp' },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', sfx: 'zap', offset: 0.05 }, { at: 'bighuss', music: 'stop' },
  { at: 'bighuss', sfx: 'whoosh', offset: 0.95 },
  { at: 'lights', music: 'triumph' }, { at: 'lights', sfx: 'charge' }, { at: 'lights@6', sfx: 'cheer', offset: 0.2 },
  { at: 'lights@11', sfx: 'jingle' }, { at: 'lights@12', sfx: 'boom_soft' },
  { at: 'charging', sfx: 'whoosh', offset: -0.1 }, { at: 'charging@6', sfx: 'charge', offset: -0.05 }, { at: 'charging@10', sfx: 'boom' },
  { at: 'now', music: 'musicbox' }, { at: 'now@6', sfx: 'lowbatt' },
  { at: 'honest@2', sfx: 'whoosh' }, { at: 'honest@2', sfx: 'plops', offset: 0.5 },
  { at: 'plug', music: 'finale' }, { at: 'plug@4', sfx: 'charge' },
];
