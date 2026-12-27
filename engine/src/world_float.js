// SNOWBURY on Christmas Eve: a snowy village square at night. The clock tower stands at the north end of the square
// (clock face towards +z), the big Christmas tree on the west side, Grandma's fruitcake stall on the east side, cottages
// all around with snowy roofs, warm windows and string lights; streets leave the square to the east and west.
// Everything stands on y = 0 (snow). Rigs here face +z unless noted.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, canvasTex, texMat, roundRect, roofGeo, rng, clamp, lerp } from './lib.js';
import { bake } from './world_whisper.js';
import { skyDome } from './world_sun.js';
import { glowSpr, signTex } from './world_dino.js';
import { bigTree } from './props.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const FT = {
  TOWER: V3(0, 0, -38),          // clock tower base centre (10 x 10)
  CLOCK: V3(0, 21.5, -32.75),     // centre of the south clock face (world)
  CLOCKR: 3.4,
  BELL: V3(0, 28.6, -38),
  TOP: V3(0, 45.5, -38),
  TREE: V3(-19, 0, -14),
  STALL: V3(19, 0, -15),          // Grandma's fruitcake stall (counter faces +z)
  PAD: V3(15, 0, 31),             // the flat-roofed bakery with Santa's landing pad (front faces -z)
  PADY: 11.2,
  GRAN: V3(-30, 0, 31),           // Grandma's cottage (front faces -z), porch at z ~ 25
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const FONT = (px, w = 900) => `${w} ${px}px "TikTok Sans", "Rubik", sans-serif`;

// ------------------------------------------------------------------ textures
const snowTex = () => tex('snow', () => canvasTex(256, 256, (x) => { const R = rng(5); x.fillStyle = '#eef3fb'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { x.fillStyle = R() < 0.5 ? `rgba(170,190,225,${0.12 + R() * 0.16})` : `rgba(255,255,255,${0.5 + R() * 0.5})`; const s = 1 + R() * 3; x.fillRect(R() * 256, R() * 256, s, s); } }, { repeat: [240, 240] }));
const pathTex = () => tex('path', () => canvasTex(256, 256, (x) => { const R = rng(9); x.fillStyle = '#dde5f1'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(150,165,195,${0.15 + R() * 0.2})`; x.lineWidth = 2 + R() * 4; x.beginPath(); const y = R() * 256; x.moveTo(0, y); x.bezierCurveTo(80, y + (R() - 0.5) * 30, 170, y + (R() - 0.5) * 30, 256, y + (R() - 0.5) * 20); x.stroke(); }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${0.4 + R() * 0.5})`; x.fillRect(R() * 256, R() * 256, 2, 2); } }, { repeat: [30, 4] }));
const stoneTex = () => tex('stone', () => canvasTex(256, 256, (x) => { const R = rng(3); x.fillStyle = '#e4d6bf'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const o = (r % 2) * 32; x.fillStyle = `rgba(${150 + R() * 40},${130 + R() * 30},${100 + R() * 30},${0.18 + R() * 0.16})`; x.fillRect(c * 64 + o + 2, r * 32 + 2, 60, 28); }
  x.strokeStyle = 'rgba(120,100,80,0.35)'; x.lineWidth = 2; for (let r = 0; r <= 8; r++) { x.beginPath(); x.moveTo(0, r * 32); x.lineTo(256, r * 32); x.stroke(); } }, { repeat: [2, 4] }));
export const clockTex = () => tex('clock', () => canvasTex(512, 512, (x) => { const c = 256;
  x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(c, c, 250, 0, 7); x.fill();
  x.strokeStyle = '#2b2b33'; x.lineWidth = 10; x.beginPath(); x.arc(c, c, 236, 0, 7); x.stroke();
  x.fillStyle = '#2b2b33'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(58, 800);
  const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.save(); x.translate(c + Math.sin(a) * 182, c - Math.cos(a) * 182); x.rotate(a); x.fillText(RN[i], 0, 0); x.restore(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 222 : 212; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); x.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); x.lineTo(c + Math.sin(a) * 232, c - Math.cos(a) * 232); x.stroke(); }
  x.fillStyle = '#2b2b33'; x.beginPath(); x.arc(c, c, 14, 0, 7); x.fill(); }));
const awningTex = () => tex('awn', () => canvasTex(256, 64, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8313f'; x.fillRect(i * 32, 0, 32, 64); } }));
const padTex = () => tex('pad', () => canvasTex(512, 512, (x) => { const c = 256; x.fillStyle = '#3a3f52'; x.beginPath(); x.arc(c, c, 250, 0, 7); x.fill();
  x.strokeStyle = '#ffd54a'; x.lineWidth = 22; x.beginPath(); x.arc(c, c, 205, 0, 7); x.stroke();
  x.fillStyle = '#ffffff'; x.font = FONT(300); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('S', c, c + 16);
  x.font = FONT(44); x.fillStyle = '#ffd54a'; x.fillText('SANTA ONLY', c, c - 160); }));
const starTex = () => tex('star', () => canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,240,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
const moonTex = () => tex('moon', () => canvasTex(256, 256, (x) => { x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); const R = rng(8);
  for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(210,196,150,${0.35 + R() * 0.3})`; x.beginPath(); x.arc(50 + R() * 156, 50 + R() * 156, 8 + R() * 22, 0, 7); x.fill(); } }));

// ------------------------------------------------------------------ shared materials (lights can twinkle / dim)
export const WIN = new THREE.MeshStandardMaterial({ color: '#ffe3a0', emissive: '#ffb84a', emissiveIntensity: 0.9, roughness: 0.4 });
export const BULB_COLS = ['#ff3b3b', '#ffd23f', '#3fd2ff', '#ff6bd6', '#7CFF6B'];
export const BULBS = BULB_COLS.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: 0.4 }));
export const LAMPGLASS = new THREE.MeshStandardMaterial({ color: '#fff1c4', emissive: '#ffc85a', emissiveIntensity: 1.2, roughness: 0.3 });
export const CLOCKMAT = new THREE.MeshStandardMaterial({ map: null, emissive: '#ffe9b0', emissiveIntensity: 0.55, roughness: 0.6 });
const D = (h) => mat(h);
const SNOW = () => mat('#f7faff', { roughness: 0.95 });
const ICE = () => mat('#d8eeff', { roughness: 0.25, emissive: '#9fd4ff', emissiveIntensity: 0.15 });

// ------------------------------------------------------------------ props
// a snowy cottage (front at +z): gable roof with a snow blanket, icicles, warm windows, a wreath and string lights
export function snowHouse({ wall = '#f2a7b8', roof = '#3f4a6a', door = '#2f6fd6', trim = '#ffffff', w = 11, d = 9, h = 6.6, rise = 3.6, lights = true, seed = 1, chimney = true, flat = false } = {}) {
  const g = new THREE.Group(), F = d / 2, R = rng(seed);
  const body = mesh(box(w, h, d), D(wall)); body.position.y = h / 2; g.add(body);
  const band = mesh(box(w + 0.14, 0.3, d + 0.14), D(trim)); band.position.y = h; g.add(band);
  if (flat) { const top = mesh(box(w + 0.5, 0.5, d + 0.5), D(roof)); top.position.y = h + 0.25; g.add(top); const sn = mesh(box(w + 0.3, 0.3, d + 0.3), SNOW()); sn.position.y = h + 0.62; g.add(sn); }
  else {
    const rf = mesh(roofGeo(d, rise, w, 0.75), D(roof)); rf.position.y = h; rf.rotation.y = Math.PI / 2; g.add(rf);
    const sn = mesh(roofGeo(d, rise, w, 0.6), SNOW()); sn.position.y = h + 0.32; sn.rotation.y = Math.PI / 2; g.add(sn);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const L = 0.35 + R() * 0.55; const ic = mesh(cone(0.11, L, 5), ICE(), { cast: false }); ic.rotation.x = Math.PI; ic.position.set(-w / 2 + 0.5 + i * (w - 1) / 8 + (R() - 0.5) * 0.4, h - L / 2 + 0.02, s * (F + 0.55)); g.add(ic); }
    if (lights) for (let i = 0; i < 15; i++) { const b = mesh(sphere(0.16, 8, 6), BULBS[(i + seed) % 5], { cast: false }); b.position.set(-w / 2 - 0.4 + i * (w + 0.8) / 14, h - 0.12 - 0.18 * Math.sin((i % 3) / 2 * Math.PI), F + 0.85); g.add(b); }
  }
  if (chimney && !flat) { const ch = mesh(box(1.1, 3.0, 1.1), D('#b86a5a')); ch.position.set(w * 0.28, h + 2.3, -1.0); g.add(ch); const cs = mesh(box(1.3, 0.35, 1.3), SNOW()); cs.position.set(w * 0.28, h + 3.95, -1.0); g.add(cs); }
  // door + wreath
  const dx = -w * 0.2;
  const dr = mesh(rbox(1.9, 3.4, 0.25, 0.1), D(door)); dr.position.set(dx, 1.7, F + 0.06); g.add(dr);
  const wr = mesh(torus(0.55, 0.2, 8, 18), D('#2f8f4a')); wr.position.set(dx, 2.5, F + 0.3); g.add(wr);
  const bw = mesh(sphere(0.18, 8, 6), D('#e8313f')); bw.position.set(dx, 1.98, F + 0.42); g.add(bw);
  const st = mesh(box(2.8, 0.35, 1.2), D('#e9e4da')); st.position.set(dx, 0.175, F + 0.6); g.add(st);
  // windows (front x2 upstairs, x1 downstairs; sides; back)
  const win = (x, y, z, ry) => { const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; g.add(wg);
    const fr = mesh(box(2.2, 1.8, 0.2), D(trim)); fr.position.z = 0.05; wg.add(fr);
    const gl = mesh(box(1.8, 1.4, 0.1), WIN); gl.position.z = 0.12; wg.add(gl);
    const mu = mesh(box(0.12, 1.4, 0.12), D(trim)); mu.position.z = 0.18; wg.add(mu); const mu2 = mesh(box(1.8, 0.12, 0.12), D(trim)); mu2.position.z = 0.18; wg.add(mu2);
    const sl = mesh(box(2.3, 0.22, 0.5), SNOW()); sl.position.set(0, -0.98, 0.3); wg.add(sl); };
  win(w * 0.2, 2.3, F, 0); win(-w * 0.2, h - 1.65, F, 0); win(w * 0.2, h - 1.65, F, 0);
  for (const s of [-1, 1]) win(s * w / 2, 2.4, 0, s * Math.PI / 2);
  win(0, 2.4, -F, Math.PI);
  g.userData.size = { w, d, h: h + (flat ? 0.8 : rise) };
  return g;
}
// snowy pines as instanced meshes: list of [x, z, scale, rotY]
const PINE = () => [[cyl(0.35, 0.55, 2.6, 7), D('#6b4a2f'), 1.3, 1, 1], [cone(2.7, 3.8, 8), mat('#2a6b45', { flat: true }), 3.4, 1, 1], [cone(1.9, 1.3, 8), SNOW(), 4.55, 1, 1],
  [cone(2.15, 3.3, 8), mat('#33805a', { flat: true }), 5.2, 1, 1], [cone(1.5, 1.2, 8), SNOW(), 6.3, 1, 1], [cone(1.5, 2.9, 8), mat('#2a6b45', { flat: true }), 6.9, 1, 1], [cone(0.75, 1.1, 8), SNOW(), 7.95, 1, 1]];
export function snowForest(list) {
  const g = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), up = V3(0, 1, 0);
  for (const [geo, m, y] of PINE()) { const im = new THREE.InstancedMesh(geo, m, list.length); im.castShadow = true; im.receiveShadow = true;
    list.forEach(([x, z, s, r], i) => { Q.setFromAxisAngle(up, r); S.set(s, s, s); P.set(x, y * s, z); M.compose(P, Q, S); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); g.add(im); }
  return g;
}
export function snowPine(s = 1) { const g = new THREE.Group(); for (const [geo, m, y] of PINE()) { const p = mesh(geo, m); p.position.y = y; g.add(p); } g.scale.setScalar(s); return g; }
// Victorian street lamp with a warm lantern
export function streetLamp(h = 7) { const g = new THREE.Group(); const gm = D('#24433a');
  const base = mesh(cyl(0.4, 0.5, 0.8, 10), gm); base.position.y = 0.4; g.add(base);
  const p = mesh(cyl(0.13, 0.18, h, 8), gm); p.position.y = h / 2; g.add(p);
  const lan = mesh(box(0.8, 1.0, 0.8), LAMPGLASS); lan.position.y = h + 0.5; g.add(lan);
  const cap = mesh(cone(0.75, 0.6, 4), gm); cap.rotation.y = Math.PI / 4; cap.position.y = h + 1.3; g.add(cap);
  const sn = mesh(cone(0.6, 0.3, 4), SNOW()); sn.rotation.y = Math.PI / 4; sn.position.y = h + 1.55; g.add(sn);
  const bot = mesh(box(0.95, 0.14, 0.95), gm); bot.position.y = h; g.add(bot);
  g.userData.glowY = h + 0.5; return g; }
// the clock tower (clock faces on all four sides; the south face's hands move); centre of the base at the origin
export function clockTower() { const g = new THREE.Group(); const sm = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.9 }), tr = D('#a8553f'), dk = D('#7a3b2c'), gold = mat('#f2c14e', { metalness: 0.5, roughness: 0.35 });
  const base = mesh(box(10, 16, 10), sm); base.position.y = 8; g.add(base);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = mesh(box(1.3, 16.2, 1.3), tr); c.position.set(sx * 4.85, 8.1, sz * 4.85); g.add(c); }
  const door = mesh(rbox(3.0, 4.6, 0.4, 0.2), D('#5a3420')); door.position.set(0, 2.3, 5.05); g.add(door);
  const arch = mesh(torus(1.5, 0.28, 8, 16, Math.PI), tr); arch.position.set(0, 4.6, 5.1); g.add(arch);
  for (const y of [7.5, 12]) for (const s of [-1, 1]) { const w = mesh(box(1.3, 2.4, 0.2), WIN); w.position.set(s * 2.2, y, 5.02); g.add(w); const f = mesh(box(1.6, 0.2, 0.4), SNOW()); f.position.set(s * 2.2, y - 1.3, 5.15); g.add(f); }
  const c1 = mesh(box(11, 0.8, 11), tr); c1.position.y = 16.4; g.add(c1); const c1s = mesh(box(11.1, 0.3, 11.1), SNOW()); c1s.position.y = 16.95; g.add(c1s);
  const mid = mesh(box(9.4, 9, 9.4), sm); mid.position.y = 21.4; g.add(mid);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = mesh(box(1.1, 9, 1.1), tr); c.position.set(sx * 4.6, 21.4, sz * 4.6); g.add(c); }
  CLOCKMAT.map = clockTex(); CLOCKMAT.emissiveMap = clockTex(); CLOCKMAT.needsUpdate = true;
  const hands = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, face = new THREE.Group(); face.rotation.y = a; g.add(face);
    const disc = mesh(new THREE.CircleGeometry(3.4, 48), CLOCKMAT, { cast: false }); disc.position.set(0, 21.5, 4.73); face.add(disc);
    const rim = mesh(torus(3.45, 0.22, 8, 48), gold); rim.position.set(0, 21.5, 4.75); face.add(rim);
    const hp = new THREE.Group(); hp.position.set(0, 21.5, 4.86); face.add(hp);
    const hh = new THREE.Group(), mh = new THREE.Group(); hp.add(hh); hp.add(mh);
    const hm = mesh(box(0.34, 2.0, 0.08), D('#1d1d24')); hm.position.y = 0.85; hh.add(hm);
    const mm = mesh(box(0.22, 2.95, 0.08), D('#1d1d24')); mm.position.set(0, 1.3, 0.06); mh.add(mm);
    const cap = mesh(sphere(0.26, 10, 8), gold); hp.add(cap);
    hands.push({ hh, mh, hp }); }
  const c2 = mesh(box(10.4, 0.7, 10.4), tr); c2.position.y = 26.2; g.add(c2); const c2s = mesh(box(10.5, 0.3, 10.5), SNOW()); c2s.position.y = 26.7; g.add(c2s);
  // belfry: four corner piers, an open middle, the bell
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = mesh(box(1.8, 6.0, 1.8), sm); p.position.set(sx * 3.9, 29.6, sz * 3.9); g.add(p); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const ar = mesh(torus(3.0, 0.35, 8, 20, Math.PI), tr); ar.position.set(Math.sin(a) * 4.5, 29.4, Math.cos(a) * 4.5); ar.rotation.y = a; g.add(ar); }
  const bellG = new THREE.Group(); bellG.position.set(0, 31.2, 0); g.add(bellG);
  const bl = mesh(cyl(0.9, 1.9, 2.6, 18), gold); bl.position.y = -1.6; bellG.add(bl); const bt = mesh(sphere(0.95, 14, 10), gold); bt.position.y = -0.35; bellG.add(bt);
  const lip = mesh(torus(1.85, 0.16, 8, 24), gold); lip.rotation.x = Math.PI / 2; lip.position.y = -2.9; bellG.add(lip);
  const c3 = mesh(box(10.2, 0.8, 10.2), tr); c3.position.y = 33.0; g.add(c3); const c3s = mesh(box(10.3, 0.3, 10.3), SNOW()); c3s.position.y = 33.55; g.add(c3s);
  const roof = mesh(cone(7.0, 9.5, 4), D('#2f6e6a')); roof.rotation.y = Math.PI / 4; roof.position.y = 38.15; g.add(roof);
  const rs = mesh(cone(4.0, 3.2, 4), SNOW()); rs.rotation.y = Math.PI / 4; rs.position.y = 40.5; g.add(rs);
  const sp = mesh(cyl(0.08, 0.25, 3.0, 8), gold); sp.position.y = 44.0; g.add(sp);
  const star = mesh(new THREE.OctahedronGeometry(0.9), new THREE.MeshStandardMaterial({ color: '#ffd23b', emissive: '#ffd23b', emissiveIntensity: 1.6 })); star.position.y = 45.8; g.add(star);
  g.userData = { hands, bell: bellG, star };
  return g;
}
// Grandma's fruitcake stall (counter faces +z)
export function fruitStall() { const g = new THREE.Group(); const wd = D('#a0703f'), dk = D('#6b4426');
  const ctr = mesh(rbox(7.0, 2.4, 2.2, 0.1), wd); ctr.position.set(0, 1.2, 0); g.add(ctr);
  const top = mesh(rbox(7.4, 0.25, 2.6, 0.06), dk); top.position.set(0, 2.52, 0.1); g.add(top);
  for (const sx of [-1, 1]) for (const z of [-1.0, 1.3]) { const p = mesh(box(0.25, 6.0, 0.25), dk); p.position.set(sx * 3.4, 3.0, z); g.add(p); }
  const aw = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 3.6), new THREE.MeshStandardMaterial({ map: awningTex(), roughness: 0.8 })); aw.position.set(0, 6.0, 0.4); aw.rotation.x = 0.22; aw.castShadow = true; g.add(aw);
  const as = mesh(box(7.9, 0.24, 3.4), SNOW()); as.position.set(0, 6.22, 0.35); as.rotation.x = 0.22; g.add(as);
  for (let i = 0; i < 9; i++) { const sc = mesh(cyl(0.42, 0.42, 0.1, 3), D(i % 2 ? '#ffffff' : '#e8313f')); sc.rotation.set(Math.PI / 2, 0, Math.PI / 2); sc.position.set(-3.5 + i * 0.875, 5.35, 2.2); g.add(sc); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.5), texMat(signTex("GRANDMA'S FRUITCAKE", '#2f8f4a', '#ffffff', 1536, 320, 132, '#ffd54a'))); sg.position.set(0, 7.35, 1.0); g.add(sg);
  const sgb = mesh(box(6.8, 1.6, 0.1), dk); sgb.position.set(0, 7.35, 0.93); g.add(sgb);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.0), texMat(signTex('FREE!', '#ffd54a', '#e8313f', 512, 256, 150, '#ffffff'))); fr.position.set(2.2, 1.35, 1.13); g.add(fr);
  for (let i = 0; i < 13; i++) { const b = mesh(sphere(0.15, 8, 6), BULBS[i % 5], { cast: false }); b.position.set(-3.6 + i * 0.6, 5.2 - 0.2 * Math.sin(i / 12 * Math.PI), 2.3); g.add(b); }
  return g; }
// a fruitcake: dark loaf with candied fruit, icing and holly; unit ~ 1.6 x 0.8 x 0.9, base on y = 0
export function fruitcake(s = 1, round = false) { const g = new THREE.Group(); const cm = D('#5a2e1a'), ic = mat('#fbf6ee', { roughness: 0.6 });
  const R = rng(round ? 7 : 3), fruit = [D('#e8313f'), D('#3fbf4a'), D('#ffd23f'), D('#ff8a3d')];
  if (round) { const b = mesh(cyl(1.0, 1.0, 0.85, 28), cm); b.position.y = 0.425; g.add(b); const top = mesh(cyl(1.02, 1.02, 0.14, 28), ic); top.position.y = 0.86; g.add(top);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const d = mesh(cyl(0.1, 0.06, 0.28 + R() * 0.2, 6), ic); d.position.set(Math.sin(a) * 1.0, 0.74, Math.cos(a) * 1.0); g.add(d); }
    for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, y = 0.12 + R() * 0.55; const f = mesh(box(0.14, 0.14, 0.08), fruit[i % 4]); f.position.set(Math.sin(a) * 1.0, y, Math.cos(a) * 1.0); f.rotation.y = a; g.add(f); } }
  else { const b = mesh(rbox(1.6, 0.8, 0.9, 0.12), cm); b.position.y = 0.4; g.add(b); const top = mesh(rbox(1.62, 0.12, 0.92, 0.05), ic); top.position.y = 0.82; g.add(top);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const d = mesh(cyl(0.07, 0.04, 0.2 + R() * 0.18, 6), ic); d.position.set(-0.7 + i * 0.23, 0.7, s * 0.46); g.add(d); }
    for (let i = 0; i < 22; i++) { const sd = i % 2 ? 1 : -1; const f = mesh(box(0.13, 0.13, 0.06), fruit[i % 4]); f.position.set(-0.68 + R() * 1.36, 0.12 + R() * 0.52, sd * 0.455); g.add(f); } }
  const hy = round ? 0.95 : 0.9; for (const s of [-1, 1]) { const l = mesh(rbox(0.42, 0.06, 0.2, 0.03), D('#2f8f4a')); l.position.set(s * 0.2, hy, 0); l.rotation.y = s * 0.5; g.add(l); }
  for (let i = 0; i < 3; i++) { const b = mesh(sphere(0.08, 8, 6), D('#e8313f')); b.position.set(-0.08 + i * 0.08, hy + 0.06, (i - 1) * 0.06); g.add(b); }
  g.scale.setScalar(s); return g; }
// one slice of fruitcake (a thick slab, cut face towards +z)
export function cakeSlice(s = 1) { const g = new THREE.Group(); const b = mesh(rbox(0.9, 0.8, 0.28, 0.05), D('#5a2e1a')); b.position.y = 0.4; g.add(b);
  const ic = mesh(rbox(0.92, 0.1, 0.3, 0.03), mat('#fbf6ee', { roughness: 0.6 })); ic.position.y = 0.83; g.add(ic); const R = rng(4), fruit = ['#e8313f', '#3fbf4a', '#ffd23f', '#ff8a3d'];
  for (let i = 0; i < 12; i++) for (const sd of [-1, 1]) { const f = mesh(box(0.11, 0.11, 0.04), D(fruit[(i + (sd > 0 ? 1 : 0)) % 4])); f.position.set(-0.36 + R() * 0.72, 0.1 + R() * 0.62, sd * 0.14); g.add(f); }
  g.scale.setScalar(s); return g; }
// an old-fashioned balance scale; userData.beam tilts (rotation.z), pans hang from it. left pan at -x
export function balance() { const g = new THREE.Group(); const br = mat('#d4a73a', { metalness: 0.55, roughness: 0.35 }), dk = D('#6b4426');
  const base = mesh(rbox(1.6, 0.25, 1.0, 0.08), dk); base.position.y = 0.125; g.add(base);
  const post = mesh(cyl(0.08, 0.11, 2.4, 10), br); post.position.y = 1.4; g.add(post);
  const beam = new THREE.Group(); beam.position.y = 2.6; g.add(beam); const bm = mesh(box(3.2, 0.12, 0.12), br); beam.add(bm);
  const knob = mesh(sphere(0.16, 10, 8), br); beam.add(knob);
  const pans = [];
  for (const s of [-1, 1]) { const hang = new THREE.Group(); hang.position.x = s * 1.5; beam.add(hang);
    for (const a of [0, 2.1, 4.2]) { const ch = mesh(cyl(0.015, 0.015, 1.3, 4), br); ch.position.set(Math.cos(a) * 0.32, -0.62, Math.sin(a) * 0.32); ch.rotation.set(Math.sin(a) * 0.24, 0, -Math.cos(a) * 0.24); hang.add(ch); }
    const pan = mesh(cyl(0.62, 0.48, 0.12, 20), br); pan.position.y = -1.28; hang.add(pan); pans.push(hang); }
  g.userData = { beam, pans }; return g; }
export function bowlingBall(r = 0.42) { const g = new THREE.Group(); const b = mesh(sphere(r, 22, 16), mat('#1f2a7a', { roughness: 0.15, metalness: 0.1 })); g.add(b);
  for (const [x, y] of [[-0.12, 0.2], [0.12, 0.2], [0, -0.02]]) { const h = mesh(sphere(r * 0.13, 8, 6), D('#05060c')); h.position.set(x * r / 0.42, y * r / 0.42, r * 0.93); g.add(h); }
  return g; }
// a present with a long ribbon tail point at userData.tie (top centre)
export function gift(col = '#e8313f', rib = '#ffd54a', s = 1) { const g = new THREE.Group();
  const b = mesh(rbox(1.2, 1.0, 1.2, 0.06), mat(col)); b.position.y = 0.5; g.add(b);
  const r1 = mesh(box(1.24, 1.02, 0.22), mat(rib)); r1.position.y = 0.5; g.add(r1); const r2 = mesh(box(0.22, 1.02, 1.24), mat(rib)); r2.position.y = 0.5; g.add(r2);
  for (const s2 of [-1, 1]) { const l = mesh(torus(0.2, 0.07, 6, 12), mat(rib)); l.position.set(s2 * 0.2, 1.12, 0); l.rotation.set(0, Math.PI / 2, s2 * 0.6); g.add(l); }
  g.scale.setScalar(s); g.userData.tie = V3(0, 1.1, 0); return g; }
// floating mustache (Patrick's): ~1.0 wide, faces +z
export function mustache(col = '#8a5a3c', s = 1) { const g = new THREE.Group(); const m = D(col);
  for (const sx of [-1, 1]) { const a = mesh(rbox(0.5, 0.2, 0.16, 0.08), m); a.position.set(sx * 0.24, 0, 0); a.rotation.z = sx * 0.18; g.add(a);
    const c = mesh(torus(0.11, 0.06, 6, 10, Math.PI * 1.2), m); c.position.set(sx * 0.52, 0.06, 0); c.rotation.z = sx > 0 ? -0.4 : Math.PI + 0.4; g.add(c); }
  g.scale.setScalar(s); return g; }
// a big snow drift / heap (for the fall)
export function drift(r = 2.4, seed = 1) { const g = new THREE.Group(); const R = rng(seed), m = SNOW();
  for (let i = 0; i < 4; i++) { const s = mesh(sphere(r * (0.6 + R() * 0.35), 14, 10), m); s.scale.set(1, 0.42 + R() * 0.15, 1); s.position.set((R() - 0.5) * r * 0.9, 0, (R() - 0.5) * r * 0.9); g.add(s); }
  return g; }
// string of lights along a sagging curve between a and b (static); returns a group
export function lightString(a, b, sag = 2.0, n = 24, seed = 0) { const g = new THREE.Group();
  const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const cv = new THREE.QuadraticBezierCurve3(a, mid, b);
  const w = mesh(new THREE.TubeGeometry(cv, 24, 0.035, 4, false), D('#1d1d24'), { cast: false }); g.add(w);
  for (let i = 1; i < n; i++) { const p = cv.getPoint(i / n); const bl = mesh(sphere(0.2, 8, 6), BULBS[(i + seed) % 5], { cast: false }); bl.position.copy(p); bl.position.y -= 0.18; g.add(bl); }
  return g; }

// ------------------------------------------------------------------ the world
export function floatWorld(E) {
  const root = new THREE.Group(); root.name = 'snowbury'; E.scene.add(root);
  const st = new THREE.Group(); root.add(st); const R = rng(31);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; root.add(gr);
  // packed-snow streets: the square and the east/west street
  const sq = mesh(new THREE.PlaneGeometry(64, 58), new THREE.MeshStandardMaterial({ map: pathTex(), roughness: 0.95 }), { cast: false }); sq.rotation.x = -Math.PI / 2; sq.position.set(0, 0.02, -4); st.add(sq);
  const stx = mesh(new THREE.PlaneGeometry(420, 14), new THREE.MeshStandardMaterial({ map: pathTex(), roughness: 0.95 }), { cast: false }); stx.rotation.x = -Math.PI / 2; stx.position.set(0, 0.015, 0); st.add(stx);
  // the clock tower
  const tw = clockTower(); tw.position.copy(FT.TOWER); root.add(tw);
  // houses around the square: north (beside the tower), south, then along the street
  const PAL = [['#f2a7b8', '#3f4a6a', '#2f6fd6'], ['#ffe08a', '#c0392b', '#2f8f4a'], ['#9fd3f2', '#7a3b2c', '#e8313f'], ['#c8f0d0', '#8e3b5a', '#ff8a3d'], ['#e0cfff', '#2f6e6a', '#e8313f'], ['#ffc8a0', '#3f4a6a', '#2f6fd6'], ['#ffffff', '#c0392b', '#2f8f4a'], ['#f7d0e8', '#2f6e6a', '#6b4fa0']];
  let pi = 0; const house = (x, z, ry, o = {}) => { const p = PAL[pi++ % PAL.length]; const h = snowHouse(Object.assign({ wall: p[0], roof: p[1], door: p[2], w: 11, d: 9, h: 6.6 + (pi % 3) * 0.9, seed: pi }, o)); h.position.set(x, 0, z); h.rotation.y = ry; st.add(h); return h; };
  for (const x of [-15.5, -28.5, 15.5, 28.5]) house(x, -34, 0);
  for (const x of [-30, -16, 0]) house(x, 31, Math.PI);
  house(FT.PAD.x, FT.PAD.z, Math.PI, { flat: true, h: 10.4, wall: '#f4c27a', roof: '#7a3b2c', door: '#e8313f', w: 12, d: 10 });
  house(29.5, 31, Math.PI);
  for (let i = 0; i < 9; i++) { const x = 46 + i * 14; house(x, -20, 0); house(x + 7, 20, Math.PI); house(-x, -20, 0); house(-x - 7, 20, Math.PI); }
  // landing pad on the bakery roof (+ two runway light rows)
  const pad = mesh(new THREE.CircleGeometry(4.2, 40), new THREE.MeshStandardMaterial({ map: padTex(), roughness: 0.8 }), { cast: false }); pad.rotation.x = -Math.PI / 2; pad.position.set(FT.PAD.x, FT.PADY, FT.PAD.z); st.add(pad);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const b = mesh(sphere(0.2, 8, 6), BULBS[i % 2 ? 1 : 0], { cast: false }); b.position.set(FT.PAD.x + Math.cos(a) * 4.6, FT.PADY + 0.15, FT.PAD.z + Math.sin(a) * 4.6); st.add(b); }
  // bakery sign
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.4), texMat(signTex('BAKERY', '#e8313f', '#ffffff', 1024, 224, 140, '#ffd54a'))); bs.position.set(FT.PAD.x, 8.6, FT.PAD.z - 5.12); bs.rotation.y = Math.PI; st.add(bs);
  // Grandma's stall
  const fs = fruitStall(); fs.position.copy(FT.STALL); st.add(fs);
  // street lamps around the square and along the street
  const lamps = [];
  for (const [x, z] of [[-25, -22], [25, -22], [-25, 2], [25, 2], [-25, 21], [25, 21], [-9, 21], [9, 21]]) { const l = streetLamp(7); l.position.set(x, 0, z); st.add(l); lamps.push(V3(x, 7.5, z)); }
  for (let x = 44; x <= 170; x += 21) for (const sd of [-1, 1]) { const l = streetLamp(7); l.position.set(sd * x, 0, sd * 8.6); st.add(l); lamps.push(V3(sd * x, 7.5, sd * 8.6)); }
  // string lights: from the belfry fanning out to the south houses, and across the street
  const bel = V3(FT.TOWER.x, 27.0, FT.TOWER.z + 4.4);
  // (only around the edges: nothing crosses the open square)
  for (const x of [-28.5, -15.5, 15.5, 28.5]) st.add(lightString(bel.clone().setX(bel.x + Math.sign(x) * 1.2), V3(x, 7.6, -29.6), 2.2, 22, Math.abs(x)));
  const SX = [-30, -16, 0, 15, 29.5]; for (let i = 0; i < SX.length - 1; i++) st.add(lightString(V3(SX[i] + 3, SX[i] === 15 ? 10.6 : 7.8, 26.4), V3(SX[i + 1] - 3, SX[i + 1] === 15 ? 10.6 : 7.8, 26.4), 1.4, 12, i + 3));
  for (let x = 52; x <= 166; x += 14) for (const sd of [-1, 1]) st.add(lightString(V3(sd * x, 8.0, -15.4), V3(sd * x, 8.0, 15.4), 1.6, 20, x));
  // pines behind the houses, around the square and on the hills
  const pines = [];
  for (let i = 0; i < 160; i++) { const sd = i % 2 ? 1 : -1; const x = -220 + (i * 11.3) % 440 + R() * 6, z = sd * (30 + R() * 80); if (Math.abs(x) < 40 && sd < 0 && z > -60) continue; pines.push([x, z, 0.9 + R() * 0.9, R() * 6]); }
  for (const [x, z] of [[-36, -26], [36, -26], [-38, 12], [38, 12], [-40, 30], [40, 30], [-8, -50], [8, -50], [-20, -48], [20, -48]]) pines.push([x, z, 1.0 + R() * 0.4, R() * 6]);
  root.add(snowForest(pines));
  // snowy hills and far mountains
  for (const [x, z, sx, sy, sz] of [[-160, -260, 170, 60, 90], [140, -280, 190, 70, 100], [0, -340, 220, 90, 110], [-260, 120, 140, 50, 90], [260, 140, 150, 55, 90]]) {
    const h = mesh(sphere(1, 32, 16), mat('#e6eef9', { roughness: 0.95 }), { cast: false }); h.scale.set(sx, sy, sz); h.position.set(x, -6, z); root.add(h); }
  for (const [x, z, r, h] of [[-300, -520, 150, 230], [-60, -600, 180, 300], [240, -560, 160, 260]]) { const m = mesh(cone(r, h, 7), mat('#c9d6ee', { flat: true }), { cast: false }); m.position.set(x, h / 2 - 4, z); root.add(m);
    const cap = mesh(cone(r * 0.42, h * 0.42, 7), mat('#ffffff', { flat: true }), { cast: false }); cap.position.set(x, h - h * 0.21 - 4, z); root.add(cap); }
  bake(st);
  // the big tree (kept separate so its lights can twinkle)
  const tree = bigTree(1.55); tree.position.copy(FT.TREE); root.add(tree);
  const tsn = []; for (let k = 0; k < 5; k++) { const c = mesh(cone(2.6 - k * 0.45, 0.6, 12), SNOW()); c.position.set(0, (3.0 + k * 2.4 + (4.2 - k * 0.4) / 2 - 0.55), 0); tree.add(c); tsn.push(c); }
  // glow sprites (lamps, tree star, clock)
  const glows = new THREE.Group(); root.add(glows);
  for (const p of lamps) { const s = glowSpr('255,200,110', 5.5, 0.75); s.position.copy(p); glows.add(s); }
  const cg = glowSpr('255,236,180', 14, 0.35); cg.position.copy(FT.CLOCK).add(V3(0, 0, 0.6)); glows.add(cg);
  const sgw = glowSpr('255,214,80', 9, 0.9); sgw.position.copy(FT.TOP).add(V3(0, 0.3, 0)); glows.add(sgw);
  const tgw = glowSpr('255,214,80', 6, 0.9); tgw.position.set(FT.TREE.x, 15.4 * 1.55, FT.TREE.z); glows.add(tgw);
  // night sky: moon + stars
  const night = new THREE.Group(); E.scene.add(night);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ map: moonTex(), transparent: true, fog: false })); night.add(moon);
  const mg = glowSpr('255,240,190', 1, 0.55); night.add(mg);
  const sg = new THREE.BufferGeometry(); const sp = []; const SR = rng(77); for (let i = 0; i < 900; i++) { const a = SR() * Math.PI * 2, e = 0.06 + SR() * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: starTex(), size: 8, sizeAttenuation: true, transparent: true, depthWrite: false, fog: false, color: '#ffffff' })); night.add(stars);
  const dome = skyDome(); E.scene.add(dome);
  return { root, tower: tw, tree, dome, night, moon, moonGlow: mg, stars, glows, lamps };
}
