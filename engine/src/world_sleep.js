// DOZEBURY: a cozy village around a round green, where everybody sleeps from November 1st until spring.
// The town hall (a giant alarm clock on its roof) stands at the north end of the green (front faces +z), the ice cream
// shop SCOOPS on the east side (front faces -x), cottages all around, the bandstand in the middle of the green and a
// road along the south side (z = DZ.ROAD). Seasons (autumn / winter / spring) are material blends: setSeason().
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, canvasTex, texMat, roundRect, roofGeo, rng, clamp, lerp } from './lib.js';
import { bake, bus as schoolBus } from './world_whisper.js';
import { skyDome } from './world_sun.js';
import { glowSpr, signTex } from './world_dino.js';
import { clockTex } from './world_float.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const DZ = {
  HALL: V3(0, 0, -38),       // town hall centre (front wall at z -33)
  CLOCK: V3(0, 16.4, -35.2), // centre of the giant alarm clock face (faces +z)
  STAND: V3(0, 0, -3),       // bandstand centre (floor at y 1.0)
  SHOP: V3(29, 0, -6),       // SCOOPS centre (front wall at x 24.5, faces -x); counter at x ~22
  TREE: V3(12, 0, -9.5),     // the big hide-and-seek tree
  LINE: [V3(-17, 7.3, -11), V3(-5, 7.3, -11)], // the clothesline (Lisa's sock hangs at x -9.5)
  SWING: V3(-10, 0, 8),
  TABLE: V3(10, 0, 8),
  BENCH: V3(0, 0, 12.5),     // the waiting bench (faces +z)
  ROAD: 25,
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const FONT = (px, w = 900) => `${w} ${px}px "TikTok Sans", "Rubik", sans-serif`;
const C3 = (h) => new THREE.Color(h);

// ------------------------------------------------------------------ seasons
const PAL = {
  autumn: { ground: '#b8a05a', green: '#a9a44e', path: '#d2b98f', hill: '#b39a52', road: '#6e717a', leaf: ['#e8731f', '#f2a12a', '#c9452a'], pine: '#3f7a4a' },
  winter: { ground: '#f2f6fc', green: '#f6f9ff', path: '#dde6f2', hill: '#edf2fa', road: '#e4eaf4', leaf: ['#f4f8ff', '#e3ecf8', '#ffffff'], pine: '#3f6f58' },
  spring: { ground: '#8fcf68', green: '#7cc95a', path: '#e3d2a8', hill: '#8acb62', road: '#6e717a', leaf: ['#ffb7d5', '#86d672', '#ff9cc8'], pine: '#3f8a4a' },
  summer: { ground: '#7ccc5c', green: '#6cc24c', path: '#ead9b0', hill: '#78c456', road: '#6e717a', leaf: ['#4fb04a', '#6dcc5a', '#3f9a42'], pine: '#3f8a4a' },
  drought: { ground: '#d2b273', green: '#c9a865', path: '#efdcae', hill: '#cfa968', road: '#7d776b', leaf: ['#b8903e', '#cfa04a', '#a0803a'], pine: '#86844c' },
};
const smat = (h, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: h, roughness: 1 }, o));
export const SEA = {
  ground: smat(PAL.autumn.ground), green: smat(PAL.autumn.green), path: smat(PAL.autumn.path), hill: smat(PAL.autumn.hill), road: smat(PAL.autumn.road),
  leaf: PAL.autumn.leaf.map((h) => smat(h, { roughness: 0.9 })), pine: smat(PAL.autumn.pine, { roughness: 0.9 }),
  snow: new THREE.MeshStandardMaterial({ color: '#f7faff', roughness: 0.95, transparent: true, opacity: 0, depthWrite: true }),
  litter: new THREE.MeshStandardMaterial({ color: '#d9822b', roughness: 1, transparent: true, opacity: 1, polygonOffset: true, polygonOffsetFactor: -1 }),
  litter2: new THREE.MeshStandardMaterial({ color: '#c24a24', roughness: 1, transparent: true, opacity: 1, polygonOffset: true, polygonOffsetFactor: -1 }),
  flower: ['#ff5fa2', '#ffd54a', '#ffffff', '#a66bff', '#ff8a3d'].map((h) => new THREE.MeshStandardMaterial({ color: h, roughness: 0.8, transparent: true, opacity: 0 })),
  stem: new THREE.MeshStandardMaterial({ color: '#3f9a40', roughness: 0.9, transparent: true, opacity: 0 }),
  win: smat('#ffe9a6', { emissive: '#ffcf6a', emissiveIntensity: 0.0, roughness: 0.3 }),
  lamp: smat('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.2, roughness: 0.3 }),
};
const amt = (s) => ({ snow: s === 'winter' ? 1 : 0, litter: s === 'autumn' || s === 'drought' ? 1 : 0, flower: s === 'spring' || s === 'summer' ? 1 : 0 });
const _c = new THREE.Color();
export function setSeason(a, b = a, k = 0) { k = clamp(k); const A = PAL[a], B = PAL[b];
  for (const n of ['ground', 'green', 'path', 'hill', 'road', 'pine']) SEA[n].color.copy(C3(A[n])).lerp(_c.set(B[n]), k);
  SEA.leaf.forEach((m, i) => m.color.copy(C3(A.leaf[i])).lerp(_c.set(B.leaf[i]), k));
  const x = amt(a), y = amt(b), sn = lerp(x.snow, y.snow, k), li = lerp(x.litter, y.litter, k), fl = lerp(x.flower, y.flower, k);
  SEA.snow.opacity = sn; SEA.snow.visible = sn > 0.01; SEA.snow.depthWrite = sn > 0.6;
  for (const m of [SEA.litter, SEA.litter2]) { m.opacity = li; m.visible = li > 0.01; }
  for (const m of SEA.flower.concat([SEA.stem])) { m.opacity = fl; m.visible = fl > 0.01; }
  return { snow: sn, litter: li, flower: fl }; }

// ------------------------------------------------------------------ textures
const flakeTex = () => tex('flake', () => canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
const leafTex = () => tex('leaf', () => canvasTex(64, 64, (x) => { x.translate(32, 32); x.rotate(0.6); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, 0, 26, 13, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 3; x.beginPath(); x.moveTo(-24, 0); x.lineTo(24, 0); x.stroke(); }));
export const zTex = () => tex('zzz', () => canvasTex(128, 128, (x) => { x.font = FONT(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#1b2a5a'; x.strokeText('Z', 64, 68); x.fillStyle = '#ffffff'; x.fillText('Z', 64, 68); }));
const awnTex = () => tex('awn', () => canvasTex(256, 64, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff6fa8'; x.fillRect(i * 32, 0, 32, 64); } }));
export const sockTex = () => tex('sock', () => canvasTex(128, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8313f'; x.fillRect(0, i * 32, 128, 32); } x.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 40; i++) x.fillRect((i * 37) % 128, (i * 53) % 256, 6, 6); }, { repeat: [1, 1] }));
const pathTex = () => tex('ptex', () => canvasTex(256, 256, (x) => { const R = rng(4); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const o = (r % 2) * 16; x.fillStyle = `rgba(${120 + R() * 50},${110 + R() * 40},${90 + R() * 40},${0.12 + R() * 0.12})`; x.fillRect(c * 32 + o, r * 32, 30, 30); } }, { repeat: [7, 7] }));

// ------------------------------------------------------------------ pieces
const SNOWY = (geo, y = 0) => { const m = mesh(geo, SEA.snow, { cast: false }); m.position.y = y; return m; };
const put = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
// a round seasonal tree (foliage = SEA.leaf mats: orange / snowy white / pink blossom)
export function sTree(s = 1, seed = 1, o = {}) { const g = new THREE.Group(); const R = rng(seed);
  const tr = mesh(cyl(0.32 * s, 0.48 * s, 4.4 * s, 8), mat('#7a5232')); tr.position.y = 2.2 * s; g.add(tr);
  for (const sx of [-1, 1]) { const b = mesh(cyl(0.11 * s, 0.18 * s, 2.2 * s, 6), mat('#7a5232')); b.position.set(sx * 0.6 * s, 4.3 * s, 0); b.rotation.z = -sx * 0.7; g.add(b); }
  const n = o.n || 6;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + R(); const r = (i === 0 ? 0 : 1.5 + R() * 0.9) * s;
    const sp = mesh(sphere((1.45 + R() * 0.7) * s, 12, 9), SEA.leaf[i % 3]); sp.position.set(Math.cos(a) * r, (5.6 + R() * 1.5) * s, Math.sin(a) * r * 0.9); g.add(sp); }
  return g; }
export function sPine(s = 1) { const g = new THREE.Group(); const tr = mesh(cyl(0.25 * s, 0.35 * s, 1.6 * s, 6), mat('#6b4426')); tr.position.y = 0.8 * s; g.add(tr);
  for (const [r, h, y] of [[2.4, 3.2, 2.6], [1.9, 2.8, 4.3], [1.3, 2.4, 5.9]]) { const c = mesh(cone(r * s, h * s, 8), SEA.pine); c.position.y = y * s; g.add(c);
    const sc = SNOWY(cone(r * 0.82 * s, h * 0.42 * s, 8), (y + h * 0.3) * s); g.add(sc); }
  return g; }
export function flowerBed(R, n, w, d) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const x = (R() - 0.5) * w, z = (R() - 0.5) * d;
  const st = mesh(cyl(0.04, 0.04, 0.55, 4), SEA.stem, { cast: false }); st.position.set(x, 0.27, z); g.add(st);
  const fl = mesh(sphere(0.2, 7, 5), SEA.flower[i % 5], { cast: false }); fl.position.set(x, 0.6, z); fl.scale.y = 0.6; g.add(fl); } return g; }
export function litter(R, n, w, d, y = 0.03) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const l = mesh(new THREE.CircleGeometry(0.28 + R() * 0.18, 5), i % 3 ? SEA.litter : SEA.litter2, { cast: false });
  l.rotation.set(-Math.PI / 2, 0, R() * 6); l.scale.set(1, 0.6, 1); l.position.set((R() - 0.5) * w, y + R() * 0.01, (R() - 0.5) * d); g.add(l); } return g; }
// a cottage (front faces +z) with a round-top door, shutters, flower boxes and a seasonal snow cap
export function cottage({ wall = '#ffd9e6', roof = '#7a3b2c', door = '#2f6fd6', trim = '#ffffff', shutter = '#3f7d5a', w = 11, d = 9, h = 6.4, rise = 3.4, seed = 1 } = {}) {
  const g = new THREE.Group(), F = d / 2, R = rng(seed);
  const body = mesh(box(w, h, d), mat(wall)); body.position.y = h / 2; g.add(body);
  const band = mesh(box(w + 0.14, 0.3, d + 0.14), mat(trim)); band.position.y = h; g.add(band);
  const rf = mesh(roofGeo(d, rise, w, 0.75), mat(roof)); rf.position.y = h; rf.rotation.y = Math.PI / 2; g.add(rf);
  const sn = mesh(roofGeo(d, rise, w, 0.62), SEA.snow, { cast: false }); sn.position.y = h + 0.3; sn.rotation.y = Math.PI / 2; g.add(sn);
  const ch = mesh(box(1.1, 3.0, 1.1), mat('#b86a5a')); ch.position.set(w * 0.28, h + 2.2, -1.0); g.add(ch); g.add(put(SNOWY(box(1.3, 0.3, 1.3)), w * 0.28, h + 3.85, -1.0));
  const dx = -w * 0.2;
  const dr = mesh(rbox(2.0, 2.6, 0.25, 0.08), mat(door)); dr.position.set(dx, 1.3, F + 0.06); g.add(dr);
  const dt = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.25, 20, 1, false, 0, Math.PI), mat(door)); dt.rotation.set(Math.PI / 2, Math.PI / 2, 0); dt.position.set(dx, 2.6, F + 0.06); g.add(dt);
  const kn = mesh(sphere(0.12, 8, 6), mat('#ffd54a', { metalness: 0.4, roughness: 0.3 })); kn.position.set(dx + 0.6, 1.5, F + 0.24); g.add(kn);
  const st = mesh(box(2.8, 0.35, 1.2), mat('#e9e4da')); st.position.set(dx, 0.175, F + 0.6); g.add(st);
  const win = (x, y, z, ry, fb = true) => { const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; g.add(wg);
    const fr = mesh(box(2.2, 1.8, 0.2), mat(trim)); fr.position.z = 0.05; wg.add(fr);
    const gl = mesh(box(1.8, 1.4, 0.1), SEA.win); gl.position.z = 0.12; wg.add(gl);
    const mu = mesh(box(0.12, 1.4, 0.12), mat(trim)); mu.position.z = 0.18; wg.add(mu);
    for (const s of [-1, 1]) { const sh = mesh(box(0.7, 1.8, 0.12), mat(shutter)); sh.position.set(s * 1.5, 0, 0.1); wg.add(sh); }
    if (fb) { const b = mesh(box(2.3, 0.4, 0.5), mat('#8a5a3c')); b.position.set(0, -1.1, 0.3); wg.add(b); const f = flowerBed(R, 5, 2.0, 0.3); f.position.set(0, -0.9, 0.3); f.scale.setScalar(0.8); wg.add(f);
      const s2 = SNOWY(box(2.4, 0.2, 0.6)); s2.position.set(0, -0.82, 0.3); wg.add(s2); } };
  win(w * 0.2, 2.3, F, 0); win(-w * 0.2, h - 1.35, F, 0, false); win(w * 0.2, h - 1.35, F, 0, false);
  for (const s of [-1, 1]) win(s * w / 2, 2.4, 0, s * Math.PI / 2, false);
  return g; }
export function lampPost(h = 6.5) { const g = new THREE.Group(); const pm = mat('#2f3b4a');
  const p = mesh(cyl(0.12, 0.18, h, 8), pm); p.position.y = h / 2; g.add(p);
  const cap = mesh(cone(0.55, 0.5, 4), pm); cap.position.y = h + 0.95; cap.rotation.y = Math.PI / 4; g.add(cap);
  const gl = mesh(box(0.62, 0.8, 0.62), SEA.lamp); gl.position.y = h + 0.35; g.add(gl);
  const sc = SNOWY(cone(0.5, 0.3, 4), h + 1.25); sc.rotation.y = Math.PI / 4; g.add(sc);
  return g; }
export function parkBench(len = 4) { const g = new THREE.Group(); const wm = mat('#a86a3a'), im = mat('#2f3b4a');
  const s = mesh(rbox(len, 0.2, 1.1, 0.05), wm); s.position.y = 1.05; g.add(s);
  const b = mesh(rbox(len, 0.9, 0.16, 0.05), wm); b.position.set(0, 1.75, -0.5); b.rotation.x = -0.12; g.add(b);
  for (const x of [-len / 2 + 0.3, len / 2 - 0.3]) { const l = mesh(box(0.14, 1.05, 1.0), im); l.position.set(x, 0.52, 0); g.add(l); }
  g.add(put(SNOWY(rbox(len, 0.18, 1.0, 0.05)), 0, 1.22, 0));
  return g; }
// the town hall with the giant alarm clock on its roof (front faces +z)
export function townHall() { const g = new THREE.Group(); const W = 22, H = 10, D = 10, F = D / 2;
  const body = mesh(box(W, H, D), mat('#f3e6cf')); body.position.y = H / 2; g.add(body);
  const base = mesh(box(W + 0.6, 0.8, D + 0.6), mat('#c9b48e')); base.position.y = 0.4; g.add(base);
  const cor = mesh(box(W + 0.8, 0.7, D + 0.8), mat('#ffffff')); cor.position.y = H + 0.35; g.add(cor);
  const rf = mesh(box(W + 0.4, 0.4, D + 0.4), mat('#8e3b5a')); rf.position.y = H + 0.9; g.add(rf);
  g.add(put(SNOWY(box(W + 0.3, 0.3, D + 0.3)), 0, H + 1.25, 0));
  // portico: steps, four columns, pediment with sign
  for (let i = 0; i < 3; i++) { const s = mesh(box(12 - i * 0.6, 0.3, 2.6 - i * 0.6), mat('#e7dcc6')); s.position.set(0, 0.15 + i * 0.3, F + 1.4 - i * 0.3); g.add(s); }
  for (const x of [-4.5, -1.5, 1.5, 4.5]) { const c = mesh(cyl(0.42, 0.48, 7.4, 14), mat('#ffffff')); c.position.set(x, 4.6, F + 1.6); g.add(c); }
  const ent = mesh(box(11, 0.6, 2.6), mat('#ffffff')); ent.position.set(0, 8.55, F + 1.5); g.add(ent);
  const ped = mesh(roofGeo(11.6, 2.4, 2.8, 0.2), mat('#ffffff')); ped.position.set(0, 8.85, F + 1.5); g.add(ped);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.1), texMat(signTex('TOWN HALL', '#8e3b5a', '#ffffff', 1024, 176, 120, '#ffd54a'))); sg.position.set(0, 9.6, F + 2.92); g.add(sg);
  const dr = mesh(rbox(3.0, 4.6, 0.3, 0.1), mat('#5a3420')); dr.position.set(0, 2.5, F + 0.1); g.add(dr);
  for (const x of [-8, -5.5, 5.5, 8]) for (const y of [3, 7]) { const w = mesh(box(1.6, 2.2, 0.15), SEA.win); w.position.set(x, y, F + 0.06); g.add(w); const f = mesh(box(1.9, 2.5, 0.1), mat('#ffffff')); f.position.set(x, y, F + 0.02); g.add(f); }
  // the giant alarm clock
  const clk = new THREE.Group(); clk.position.set(0, DZ.CLOCK.y, 2.8); g.add(clk); clk.userData.keep = true;
  const red = mat('#e8313f', { roughness: 0.45, metalness: 0.1 }), gold = mat('#ffcf3a', { roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide });
  const bd = mesh(cyl(4.3, 4.3, 2.4, 40), red); bd.rotation.x = Math.PI / 2; clk.add(bd);
  const rim = mesh(torus(4.0, 0.32, 10, 40), gold); rim.position.z = 1.22; clk.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(3.85, 40), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6, emissive: '#fff3cf', emissiveIntensity: 0.1 })); face.position.z = 1.23; clk.add(face);
  const hands = new THREE.Group(); hands.position.z = 1.32; clk.add(hands);
  const hh = new THREE.Group(), mh = new THREE.Group(); hands.add(hh, mh);
  const hm = mesh(box(0.34, 2.0, 0.1), mat('#2b2b33')); hm.position.y = 0.9; hh.add(hm); const mm = mesh(box(0.22, 3.0, 0.1), mat('#2b2b33')); mm.position.y = 1.4; mh.add(mm);
  const hub = mesh(cyl(0.3, 0.3, 0.2, 14), gold); hub.rotation.x = Math.PI / 2; hands.add(hub);
  const bells = []; for (const s of [-1, 1]) { const bg = new THREE.Group(); bg.position.set(s * 2.7, 3.7, 0); bg.rotation.z = -s * 0.45; clk.add(bg);
    const bl = mesh(new THREE.SphereGeometry(1.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), gold); bg.add(bl); const kn = mesh(sphere(0.3, 10, 8), gold); kn.position.y = 1.75; bg.add(kn); bells.push(bg); }
  const hammer = new THREE.Group(); hammer.position.set(0, 3.9, 0.3); clk.add(hammer); const hr = mesh(cyl(0.12, 0.12, 1.4, 8), gold); hr.position.y = 0.6; hammer.add(hr); const hb = mesh(sphere(0.38, 12, 10), gold); hb.position.y = 1.3; hammer.add(hb);
  for (const s of [-1, 1]) { const ft = mesh(cyl(0.35, 0.6, 1.4, 12), red); ft.position.set(s * 2.6, -4.4, 0); ft.rotation.z = s * 0.45; clk.add(ft); }
  const hd = mesh(torus(1.5, 0.22, 8, 24, Math.PI), gold); hd.position.set(0, 4.3, -0.6); clk.add(hd);
  g.userData = { clk, bells, hammer, hh, mh };
  return g; }
// SCOOPS: the ice cream shop (front faces +z here; rotate to taste), counter with tubs in front under the awning
export function scoops() { const g = new THREE.Group(); const W = 12, H = 7.4, D = 9, F = D / 2;
  const body = mesh(box(W, H, D), mat('#bff0dc')); body.position.y = H / 2; g.add(body);
  const top = mesh(box(W + 0.5, 0.6, D + 0.5), mat('#ff8fc8')); top.position.y = H + 0.3; g.add(top);
  g.add(put(SNOWY(box(W + 0.3, 0.3, D + 0.3)), 0, H + 0.75, 0));
  const aw = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.14, 3.0), new THREE.MeshStandardMaterial({ map: awnTex(), roughness: 0.8 })); aw.position.set(0, 4.9, F + 1.4); aw.rotation.x = 0.32; g.add(aw);
  g.add(put(SNOWY(box(W + 0.4, 0.22, 2.9)), 0, 5.08, F + 1.36, 0.32));
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.6), texMat(signTex('SCOOPS', '#ff5fa2', '#ffffff', 1024, 234, 170, '#ffffff'))); sg.position.set(0, 6.4, F + 0.05); g.add(sg);
  const wn = mesh(box(7.5, 2.6, 0.12), SEA.win); wn.position.set(1.2, 2.4, F + 0.04); g.add(wn);
  const dr = mesh(rbox(2.0, 3.6, 0.2, 0.08), mat('#ff5fa2')); dr.position.set(-4.3, 1.8, F + 0.08); g.add(dr);
  // the giant cone on the roof
  const cc = new THREE.Group(); cc.position.set(0, H + 0.6, 0); g.add(cc);
  const cn = mesh(cone(1.7, 4.6, 16), mat('#d9a35b')); cn.rotation.x = Math.PI; cn.position.y = 2.3; cc.add(cn);
  for (const [c, y, s] of [['#ff9ec4', 4.9, 1.9], ['#b8f2d0', 6.3, 1.65], ['#7a4a2a', 7.5, 1.4]]) { const b = mesh(sphere(s, 18, 12), mat(c, { roughness: 0.7 })); b.position.y = y; cc.add(b); }
  const ch = mesh(sphere(0.45, 12, 10), mat('#e8313f', { roughness: 0.3 })); ch.position.y = 8.9; cc.add(ch);
  // counter with six tubs (fills hidden when the ice cream is gone)
  const ct = mesh(rbox(7.0, 2.4, 1.8, 0.1), mat('#ffffff')); ct.position.set(1.2, 1.2, F + 2.0); g.add(ct);
  const ctt = mesh(rbox(7.2, 0.2, 2.0, 0.06), mat('#ff8fc8')); ctt.position.set(1.2, 2.5, F + 2.0); g.add(ctt);
  const fills = []; ['#ff9ec4', '#fff2c4', '#7a4a2a', '#b8f2d0', '#ffd54a', '#c9a2ff'].forEach((c, i) => { const x = -1.5 + i * 1.1;
    const tb = mesh(cyl(0.45, 0.42, 0.5, 16), mat('#e9eef5', { metalness: 0.4, roughness: 0.3 })); tb.position.set(x, 2.8, F + 2.0); g.add(tb);
    const fl = mesh(new THREE.SphereGeometry(0.46, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { roughness: 0.7 })); fl.position.set(x, 3.0, F + 2.0); fl.scale.y = 0.7; fl.userData.keep = true; g.add(fl); fills.push(fl); });
  g.userData = { fills, counter: V3(1.2, 2.6, F + 2.0) };
  return g; }
// the bandstand (floor at y 1.0)
export function bandstand() { const g = new THREE.Group(); const R = 4.8;
  const base = mesh(cyl(R, R + 0.2, 1.0, 8), mat('#ffffff')); base.position.y = 0.5; g.add(base);
  const fl = mesh(cyl(R - 0.1, R - 0.1, 0.08, 8), mat('#b07a48')); fl.position.y = 1.04; g.add(fl);
  g.add(put(SNOWY(cyl(R - 0.2, R - 0.2, 0.2, 8)), 0, 1.12, 0));
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; const p = mesh(cyl(0.16, 0.16, 5.2, 8), mat('#ffffff')); p.position.set(Math.sin(a) * (R - 0.4), 3.6, Math.cos(a) * (R - 0.4)); g.add(p); }
  const rf = mesh(cone(R + 1.0, 2.8, 8), mat('#e2394c')); rf.position.y = 7.6; g.add(rf);
  const sc = SNOWY(cone(R + 0.7, 1.6, 8), 8.5); g.add(sc);
  const fin = mesh(sphere(0.35, 10, 8), mat('#ffd54a', { metalness: 0.4 })); fin.position.y = 9.2; g.add(fin);
  const st = mesh(box(2.6, 0.5, 1.4), mat('#ffffff')); st.position.set(0, 0.25, R + 0.4); g.add(st);
  return g; }
export function swingSet() { const g = new THREE.Group(); const fm = mat('#e2394c'), rm = mat('#3b3f4a'); const L = 7, H = 5.6;
  for (const x of [-L / 2, L / 2]) for (const s of [-1, 1]) { const l = mesh(cyl(0.12, 0.12, 6.0, 8), fm); l.position.set(x, H / 2, s * 1.1); l.rotation.x = s * 0.37; g.add(l); }
  const bar = mesh(cyl(0.14, 0.14, L + 0.4, 8), fm); bar.rotation.z = Math.PI / 2; bar.position.y = H; g.add(bar);
  g.add(put(SNOWY(cyl(0.2, 0.2, L + 0.3, 8)), 0, H + 0.14, 0, 0, 0, Math.PI / 2));
  const sw = [-1.6, 1.6].map((x) => { const p = new THREE.Group(); p.position.set(x, H, 0); g.add(p); p.userData.keep = true;
    for (const s of [-0.5, 0.5]) { const r = mesh(cyl(0.03, 0.03, 3.6, 4), rm); r.position.set(s, -1.8, 0); p.add(r); }
    const seat = mesh(rbox(1.3, 0.14, 0.6, 0.04), mat('#2f6fd6')); seat.position.y = -3.6; p.add(seat); return p; });
  g.userData = { swings: sw, seatY: H - 3.6 }; return g; }
export function picnic() { const g = new THREE.Group(); const wm = mat('#b07a48');
  const t = mesh(rbox(4.6, 0.22, 2.0, 0.06), wm); t.position.y = 2.0; g.add(t);
  for (const s of [-1, 1]) { const b = mesh(rbox(4.6, 0.18, 0.7, 0.05), wm); b.position.set(0, 1.1, s * 1.6); g.add(b); }
  for (const x of [-1.8, 1.8]) for (const s of [-1, 1]) { const l = mesh(box(0.16, 2.0, 0.16), wm); l.position.set(x, 1.0, s * 0.7); l.rotation.x = s * 0.45; g.add(l); }
  g.add(put(SNOWY(rbox(4.5, 0.16, 1.9, 0.05)), 0, 2.16, 0));
  return g; }
// the giant striped sock (sleeping bag): opening at y = 0 (top), hangs down along -y; toe bends towards +z
export function giantSock(s = 1) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ map: sockTex(), roughness: 0.9 });
  const leg = mesh(cyl(1.15 * s, 1.05 * s, 4.2 * s, 20), m); leg.position.y = -2.1 * s; g.add(leg);
  const cuff = mesh(cyl(1.3 * s, 1.3 * s, 0.9 * s, 20), mat('#ffffff')); cuff.position.y = -0.2 * s; g.add(cuff);
  const heel = mesh(sphere(1.06 * s, 18, 12), m); heel.position.y = -4.2 * s; g.add(heel);
  const foot = mesh(cyl(1.0 * s, 1.0 * s, 2.0 * s, 18), m); foot.rotation.x = Math.PI / 2; foot.position.set(0, -4.3 * s, 1.0 * s); g.add(foot);
  const toe = mesh(sphere(1.0 * s, 18, 12), mat('#e8313f')); toe.position.set(0, -4.3 * s, 2.0 * s); g.add(toe);
  return g; }
export function pillow(col = '#ffffff') { const p = mesh(rbox(1.7, 0.45, 1.1, 0.22), mat(col, { roughness: 0.95 })); return p; }
export function trophy(s = 1) { const g = new THREE.Group(); const gm = mat('#ffcf3a', { metalness: 0.6, roughness: 0.25 });
  const b = mesh(box(0.7 * s, 0.3 * s, 0.7 * s), mat('#3b3f4a')); b.position.y = 0.15 * s; g.add(b);
  const st = mesh(cyl(0.08 * s, 0.14 * s, 0.6 * s, 10), gm); st.position.y = 0.6 * s; g.add(st);
  const cup = mesh(cyl(0.48 * s, 0.2 * s, 0.75 * s, 18), gm); cup.position.y = 1.25 * s; g.add(cup);
  for (const x of [-1, 1]) { const h = mesh(torus(0.22 * s, 0.05 * s, 8, 14), gm); h.position.set(x * 0.5 * s, 1.3 * s, 0); h.rotation.y = Math.PI / 2; g.add(h); }
  return g; }
export function bunting(a, b, n = 14, sag = 0.8) { const g = new THREE.Group(); const cols = ['#ff5fa2', '#ffd54a', '#2fb5a3', '#7a5ce0', '#ff8a3d'];
  const P = (u) => a.clone().lerp(b, u).add(V3(0, -Math.sin(u * Math.PI) * sag, 0));
  const pts = []; for (let i = 0; i <= 24; i++) pts.push(P(i / 24)); const ln = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.03, 4), mat('#ffffff')); g.add(ln);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = P(u); const sh = new THREE.Shape(); sh.moveTo(-0.38, 0); sh.lineTo(0.38, 0); sh.lineTo(0, -0.8); sh.lineTo(-0.38, 0);
    const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(cols[i % 5], { side: THREE.DoubleSide })); f.position.copy(p); f.lookAt(p.clone().add(V3(-(b.z - a.z), 0, b.x - a.x))); g.add(f); }
  return g; }
export function balloon(col, h = 4) { const g = new THREE.Group(); const b = mesh(sphere(0.7, 16, 12), mat(col, { roughness: 0.3 })); b.scale.y = 1.2; b.position.y = h; g.add(b);
  const s = mesh(cyl(0.015, 0.015, h - 0.8, 4), mat('#ffffff')); s.position.y = (h - 0.8) / 2; g.add(s); return g; }
export function partyCake(s = 1) { const g = new THREE.Group(); const ic = mat('#fff4f8'), pk = mat('#ff8fc8');
  for (const [r, h, y, m] of [[1.3, 0.9, 0.45, pk], [1.0, 0.8, 1.3, ic], [0.7, 0.7, 2.05, pk]]) { const c = mesh(cyl(r * s, r * s, h * s, 24), m); c.position.y = y * s; g.add(c); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const cd = mesh(cyl(0.05 * s, 0.05 * s, 0.4 * s, 6), mat(['#2f6fd6', '#ffd54a', '#2fb5a3', '#ff5fa2', '#7a5ce0'][i])); cd.position.set(Math.sin(a) * 0.4 * s, 2.6 * s, Math.cos(a) * 0.4 * s); g.add(cd);
    const fl = mesh(sphere(0.07 * s, 6, 5), mat('#ffb020', { emissive: '#ff9a00', emissiveIntensity: 1.2 })); fl.position.set(Math.sin(a) * 0.4 * s, 2.86 * s, Math.cos(a) * 0.4 * s); g.add(fl); }
  return g; }


// the clothesline: two T-posts, a sagging rope with pegs and a giant shirt (the sock is added by the story)
export const lineY = (x) => { const [a, b] = DZ.LINE; const u = clamp((x - a.x) / (b.x - a.x)); return a.y - Math.sin(u * Math.PI) * 0.6; };
export function clothesline(a, b) { const g = new THREE.Group(); const pm = mat('#8a5a3c');
  for (const p of [a, b]) { const po = mesh(cyl(0.16, 0.2, p.y + 0.4, 8), pm); po.position.set(p.x, (p.y + 0.4) / 2, p.z); g.add(po); const tb = mesh(box(0.2, 0.2, 2.0), pm); tb.position.set(p.x, p.y + 0.3, p.z); g.add(tb);
    g.add(put(SNOWY(box(0.3, 0.18, 2.1)), p.x, p.y + 0.48, p.z)); }
  const pts = []; for (let i = 0; i <= 24; i++) { const x = lerp(a.x, b.x, i / 24); pts.push(V3(x, lineY(x), a.z)); }
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 5), mat('#f4f1ea'), { cast: false }));
  // a giant shirt (somebody's pyjama top) hanging at x -14
  const sx = -14.2, sy = lineY(sx); const sh = mesh(rbox(2.6, 2.4, 0.16, 0.08), mat('#7fb5ff')); sh.position.set(sx, sy - 1.25, a.z); g.add(sh);
  for (const s of [-1, 1]) { const sl = mesh(rbox(1.0, 1.1, 0.16, 0.08), mat('#7fb5ff')); sl.position.set(sx + s * 1.55, sy - 0.75, a.z); sl.rotation.z = s * 0.6; g.add(sl); }
  for (let i = 0; i < 5; i++) { const d = mesh(sphere(0.13, 8, 6), mat('#ffffff')); d.position.set(sx - 0.8 + (i % 3) * 0.8, sy - 0.7 - Math.floor(i / 3) * 0.9, a.z + 0.1); g.add(d); }
  for (const x of [sx - 1.1, sx + 1.1, -10.6, -8.4]) { const pg = mesh(box(0.12, 0.42, 0.16), mat('#ffd54a')); pg.position.set(x, lineY(x) - 0.05, a.z); g.add(pg); }
  return g; }

// ------------------------------------------------------------------ falling particles (snow or leaves), analytic in t
export function fallers(n, { leaves = false } = {}) { const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); const R = rng(leaves ? 31 : 17);
  const P = []; const lc = ['#e8731f', '#f2a12a', '#c9452a', '#ffcf3a'].map((h) => new THREE.Color(h));
  for (let i = 0; i < n; i++) { P.push([R(), R(), R(), 0.5 + R() * 0.8, R() * 6.28]); const c = leaves ? lc[i % 4] : new THREE.Color('#ffffff'); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ map: leaves ? leafTex() : flakeTex(), size: leaves ? 0.7 : 0.42, sizeAttenuation: true, transparent: true, depthWrite: false, vertexColors: true, alphaTest: leaves ? 0.3 : 0 });
  const pts = new THREE.Points(geo, m); pts.frustumCulled = false;
  const B = leaves ? 46 : 60, H = 30, sp = leaves ? 1.6 : 2.4;
  pts.userData.update = (t, c, amount) => { const k = Math.floor(n * clamp(amount)); geo.setDrawRange(0, k); pts.visible = k > 0; if (!k) return;
    for (let i = 0; i < k; i++) { const [a, b, d, v, ph] = P[i]; const y = H - ((t * sp * v + d * H) % H);
      const x = c.x - B / 2 + ((a * B - c.x) % B + B) % B + Math.sin(t * 0.9 * v + ph) * (leaves ? 1.4 : 0.5);
      const z = c.z - B / 2 + ((b * B - c.z) % B + B) % B + Math.cos(t * 0.7 * v + ph) * (leaves ? 1.0 : 0.4);
      pos[i * 3] = x; pos[i * 3 + 1] = y - 2; pos[i * 3 + 2] = z; }
    geo.attributes.position.needsUpdate = true; };
  return pts; }

// ------------------------------------------------------------------ the world
export function sleepWorld(E) { const root = new THREE.Group(); E.scene.add(root); const st = new THREE.Group(); root.add(st); const R = rng(21);
  // ground, the green, the ring path, the road
  const gr = mesh(new THREE.PlaneGeometry(900, 900), SEA.ground, { cast: false }); gr.rotation.x = -Math.PI / 2; root.add(gr);
  const gn = mesh(new THREE.CircleGeometry(16, 64), SEA.green, { cast: false }); gn.rotation.x = -Math.PI / 2; gn.position.y = 0.01; st.add(gn);
  const ring = mesh(new THREE.RingGeometry(16, 19.5, 64), new THREE.MeshStandardMaterial({ map: pathTex(), color: SEA.path.color, roughness: 1 }), { cast: false }); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; st.add(ring);
  ring.material.color = SEA.path.color;
  const rd = mesh(new THREE.PlaneGeometry(900, 8), SEA.road, { cast: false }); rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.025, DZ.ROAD); st.add(rd);
  for (let x = -300; x < 300; x += 6) { const ln = mesh(new THREE.PlaneGeometry(2.6, 0.3), mat('#ffd54a'), { cast: false }); ln.rotation.x = -Math.PI / 2; ln.position.set(x, 0.03, DZ.ROAD); st.add(ln); }
  const sp = mesh(new THREE.PlaneGeometry(900, 2.4), SEA.path, { cast: false }); sp.rotation.x = -Math.PI / 2; sp.position.set(0, 0.022, DZ.ROAD - 5.2); st.add(sp);
  const sp2 = mesh(new THREE.PlaneGeometry(900, 2.4), SEA.path, { cast: false }); sp2.rotation.x = -Math.PI / 2; sp2.position.set(0, 0.022, DZ.ROAD + 5.2); st.add(sp2);
  // landmarks
  const hall = townHall(); hall.position.copy(DZ.HALL); root.add(hall);
  const shop = scoops(); shop.position.copy(DZ.SHOP); shop.rotation.y = -Math.PI / 2; root.add(shop);
  const stand = bandstand(); stand.position.copy(DZ.STAND); st.add(stand);
  const sw = swingSet(); sw.position.copy(DZ.SWING); sw.rotation.y = 0.5; root.add(sw);
  const pt = picnic(); pt.position.copy(DZ.TABLE); st.add(pt);
  const cl = clothesline(DZ.LINE[0], DZ.LINE[1]); st.add(cl);
  // cottages
  const PAL2 = [['#ffd9e6', '#7a3b2c', '#2f6fd6', '#3f7d5a'], ['#ffe9a8', '#3f4a6a', '#e8313f', '#2f6fd6'], ['#c8ecff', '#8e3b5a', '#ff8a3d', '#e8313f'], ['#d8f5c8', '#6b3f2a', '#a66bff', '#ff5fa2'],
    ['#e6d9ff', '#2f6e6a', '#ffd54a', '#2f8f5b'], ['#ffd2b0', '#3f4a6a', '#2fb5a3', '#8e3b5a'], ['#fff4e2', '#c0392b', '#2f6fd6', '#2f6e6a']];
  let pi = 0; const house = (x, z, ry, o = {}) => { const p = PAL2[pi++ % PAL2.length]; const h = cottage(Object.assign({ wall: p[0], roof: p[1], door: p[2], shutter: p[3], h: 6.0 + (pi % 3) * 0.7, seed: pi }, o)); h.position.set(x, 0, z); h.rotation.y = ry; st.add(h); return h; };
  for (const z of [-18, -2, 13]) house(-31, z, Math.PI / 2);
  for (const z of [10]) house(31, z, -Math.PI / 2);
  house(-21, -34, 0); house(21, -34, 0);
  for (const x of [-34, -18, -2, 14, 30]) house(x, DZ.ROAD + 12, Math.PI);
  for (let i = 0; i < 8; i++) { const x = 50 + i * 15; house(x, DZ.ROAD + 12, Math.PI); house(-x, DZ.ROAD + 12, Math.PI); house(x, DZ.ROAD - 13, 0); house(-x, DZ.ROAD - 13, 0); }
  // lamps and benches around the green
  const lamps = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; const l = lampPost(6.5); l.position.set(Math.sin(a) * 20.4, 0, Math.cos(a) * 20.4); st.add(l); lamps.push(V3(Math.sin(a) * 20.4, 6.85, Math.cos(a) * 20.4)); }
  for (const x of [-60, -40, 40, 60]) { const l = lampPost(6.5); l.position.set(x, 0, DZ.ROAD - 5.2); st.add(l); lamps.push(V3(x, 6.85, DZ.ROAD - 5.2)); }
  const bn = parkBench(4); bn.position.copy(DZ.BENCH); root.add(bn);
  for (const [x, z, ry] of [[-15, -2, Math.PI / 2], [15.5, 3, -Math.PI / 2]]) { const b = parkBench(4); b.position.set(x, 0, z); b.rotation.y = ry; st.add(b); }
  // trees: a ring around the green, the big sock tree, a forest behind the houses, pines on the hills
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26; if ((Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) < 0) || Math.cos(a) > 0.9 || (Math.sin(a) > 0.9 && Math.cos(a) < 0)) continue; const r = 23 + (i % 2) * 2; const t = sTree(1.0 + (i % 3) * 0.12, i + 3); t.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); st.add(t); }
  const big = sTree(1.35, 77, { n: 7 }); big.position.copy(DZ.TREE); st.add(big);
  for (let i = 0; i < 70; i++) { const sd = i % 2 ? 1 : -1; const x = -200 + (i * 13.7) % 400 + R() * 5, z = sd > 0 ? DZ.ROAD + 24 + R() * 40 : -50 - R() * 50; if (Math.abs(x) < 30 && sd < 0 && z > -48) continue; const t = sTree(1.1 + R() * 0.6, 100 + i); t.position.set(x, 0, z); st.add(t); }
  for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1; const x = sd * (38 + R() * 8), z = -30 + R() * 36; const t = sTree(1.0 + R() * 0.5, 300 + i); t.position.set(x, 0, z); st.add(t); }
  for (let i = 0; i < 60; i++) { const a = R() * Math.PI * 2, r = 150 + R() * 90; const p = sPine(1.4 + R() * 1.0); p.position.set(Math.sin(a) * r, 0, Math.cos(a) * r - 40); st.add(p); }
  for (const [x, z, sx, sy, sz] of [[-170, -260, 170, 60, 90], [150, -280, 190, 70, 100], [0, -340, 220, 90, 110], [-280, 80, 140, 50, 90], [280, 100, 150, 55, 90], [0, 300, 260, 60, 100]]) {
    const h = mesh(sphere(1, 32, 16), SEA.hill, { cast: false }); h.scale.set(sx, sy, sz); h.position.set(x, -6, z); root.add(h); }
  // autumn leaf litter and spring flowers on the green and along the paths
  st.add(litter(R, 260, 40, 40)); const l2 = litter(R, 160, 120, 12); l2.position.z = DZ.ROAD; st.add(l2);
  const fb = flowerBed(R, 160, 30, 30); st.add(fb); for (const [x, z] of [[-24, -24], [24, -24], [-24, 18], [24, 18]]) { const f = flowerBed(R, 40, 8, 8); f.position.set(x, 0, z); st.add(f); }
  bake(st);
  // glows (lamps at night)
  const glows = new THREE.Group(); root.add(glows); for (const p of lamps) { const s = glowSpr('255,210,120', 5.0, 0.8); s.position.copy(p); glows.add(s); }
  const dome = skyDome(); E.scene.add(dome);
  const snow = fallers(1600), leaves = fallers(260, { leaves: true }); E.scene.add(snow, leaves);
  // stars + moon for the night
  const night = new THREE.Group(); E.scene.add(night);
  const sg = new THREE.BufferGeometry(); const spos = []; const SR = rng(77); for (let i = 0; i < 700; i++) { const a = SR() * Math.PI * 2, e = 0.08 + SR() * 1.3; spos.push(Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(spos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: flakeTex(), size: 7, sizeAttenuation: true, transparent: true, depthWrite: false, fog: false, color: '#ffffff' })); night.add(stars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false })); night.add(moon);
  const mg = glowSpr('255,240,190', 1, 0.5); night.add(mg);
  return { root, hall, shop, stand, swing: sw, table: pt, big, bench: bn, dome, glows, snow, leaves, night, moon, moonGlow: mg, stars, lamps };
}
