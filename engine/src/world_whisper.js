// LOUDVILLE: an alpine valley where the louder you yell, the stronger you are. Wooden chalets with balconies and
// flower boxes, pines, a cobbled main street and square ('NEVER WAKE THE GIANT'), the school, Sneeze Lake,
// Huss's kitchen, and up on the flat-topped mountain the sleeping Giant (nightcap, white beard, patchwork quilt).
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, canvasTex, texMat, labelTex, roundRect, rng, clamp, lerp, roofGeo } from './lib.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const LV = {
  HUSS: V3(-16, 0, 14),                 // Huss's chalet, front door faces +x (the street)
  SQUARE: V3(0, 0, -34), SIGN: V3(0, 0, -45),
  SCHOOL: V3(36, 0, 36), YARD: V3(17, 0, 36),
  LAKE: V3(-96, 0, -40), LAKER: 24,
  MTN: V3(0, 0, -292), MTNH: 62, MTNR0: 100, MTNR: 232,
  GIANT: V3(6, 62, -292), GS: 1.6,      // the Giant's origin and scale (giant-local +x = toward his feet, +z = toward town)
  KITCHEN: V3(600, 0, 0),
};
// the Giant's head (giant-local): centre and the handy spots on his face
export const GH = { HX: -26, HY: 13.5 };

const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const rgbK = (h, k = 1) => { const n = parseInt(h.slice(1), 16); const c = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return [c((n >> 16) & 255), c((n >> 8) & 255), c(n & 255)]; };
const hexK = (h, k) => '#' + rgbK(h, k).map((v) => v.toString(16).padStart(2, '0')).join('');
const smooth01 = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ textures
const grassTex = () => tex('grass', () => canvasTex(256, 256, (x) => { const R = rng(4); x.fillStyle = '#86c45f'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i++) { x.fillStyle = R() < 0.5 ? `rgba(60,130,50,${0.18 + R() * 0.2})` : `rgba(190,235,140,${0.15 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); }
  for (let i = 0; i < 30; i++) { x.fillStyle = ['#ffffff', '#ffd54a', '#b99cff', '#ff8fb8'][i % 4]; x.beginPath(); x.arc(R() * 256, R() * 256, 2.0, 0, 7); x.fill(); } }, { repeat: [170, 170] }));
const detailTex = () => tex('detail', () => canvasTex(256, 256, (x) => { const R = rng(9); x.fillStyle = '#eeeeee'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { const g = 165 + R() * 90; x.fillStyle = `rgba(${g},${g},${g},0.5)`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); }
  for (let i = 0; i < 20; i++) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(R() * 256, R() * 256, 2, 0, 7); x.fill(); } }, { repeat: [44, 44] }));
const cobbleTex = (rx, ry) => canvasTex(256, 256, (x) => { const R = rng(12); x.fillStyle = '#77726c'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 8; c++) { const g = 150 + R() * 55; x.fillStyle = `rgb(${g},${g - 8},${g - 16})`; roundRect(x, c * 32 + (r % 2) * 16 + 2, r * 32 + 2, 28, 28, 9); x.fill(); } }, { repeat: [rx, ry] });
const plankTex = (col) => tex('plank' + col, () => canvasTex(256, 256, (x) => { const R = rng(5); for (let i = 0; i < 8; i++) { const [r, g, b] = rgbK(col, 0.88 + R() * 0.22); x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(0, i * 32, 256, 32);
    x.fillStyle = 'rgba(40,20,10,0.45)'; x.fillRect(0, i * 32 + 29, 256, 3); for (let k = 0; k < 3; k++) { x.fillStyle = 'rgba(60,30,15,0.18)'; x.fillRect(R() * 256, i * 32 + 6 + R() * 18, 40 + R() * 80, 2); } }
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(60,30,15,0.5)'; x.beginPath(); x.ellipse(R() * 256, R() * 256, 5, 3, 0, 0, 7); x.fill(); } }));
const woodMat = (c) => tex('wm' + c, () => new THREE.MeshStandardMaterial({ map: plankTex(c), roughness: 0.85 }));
const waterTex = () => tex('water', () => canvasTex(256, 256, (x) => { x.fillStyle = '#2fc6d8'; x.fillRect(0, 0, 256, 256); const R = rng(2);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const cx = R() * 256, cy = R() * 256; x.beginPath(); x.moveTo(cx - 18, cy); x.bezierCurveTo(cx - 6, cy - 8, cx + 6, cy + 8, cx + 18, cy); x.stroke(); } }, { repeat: [5, 5] }));
const quiltTex = () => tex('quilt', () => canvasTex(512, 256, (x) => { const R = rng(21); const C = ['#d9584c', '#efc26a', '#5fa8a0', '#f3ead8', '#c97a5a', '#7fa7d8', '#e9a0a8', '#9cc37a'];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const col = C[(r * 3 + c * 5 + (r * c) % 3) % 8]; x.fillStyle = col; x.fillRect(c * 64, r * 64, 64, 64);
    const k = (r * 7 + c * 3) % 4; x.fillStyle = 'rgba(255,255,255,0.35)';
    if (k === 0) for (let i = 0; i < 4; i++) x.fillRect(c * 64, r * 64 + 8 + i * 16, 64, 6);
    else if (k === 1) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(c * 64 + 12 + i * 20, r * 64 + 12 + j * 20, 4.5, 0, 7); x.fill(); }
    else if (k === 2) { x.beginPath(); x.moveTo(c * 64 + 32, r * 64 + 10); x.lineTo(c * 64 + 54, r * 64 + 32); x.lineTo(c * 64 + 32, r * 64 + 54); x.lineTo(c * 64 + 10, r * 64 + 32); x.fill(); } }
  x.strokeStyle = 'rgba(60,35,25,0.55)'; x.lineWidth = 2.5; x.setLineDash([7, 5]); for (let r = 0; r <= 4; r++) { x.beginPath(); x.moveTo(0, r * 64 + 3); x.lineTo(512, r * 64 + 3); x.stroke(); }
  for (let c = 0; c <= 8; c++) { x.beginPath(); x.moveTo(c * 64 + 3, 0); x.lineTo(c * 64 + 3, 256); x.stroke(); } }));
const capTex = () => tex('cap', () => canvasTex(256, 256, (x) => { x.fillStyle = '#3b5bdb'; x.fillRect(0, 0, 256, 256); const R = rng(6); x.fillStyle = '#ffe066';
  const star = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
  for (let i = 0; i < 9; i++) star(R() * 256, R() * 256, 9 + R() * 8); x.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 20; i++) { x.beginPath(); x.arc(R() * 256, R() * 256, 2, 0, 7); x.fill(); } }));
export const featherTex = () => tex('feather', () => canvasTex(128, 384, (x) => { x.translate(64, 192);
  const g = x.createLinearGradient(0, -170, 0, 170); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#e9f3ff'); g.addColorStop(1, '#bcd7f5'); x.fillStyle = g;
  x.beginPath(); x.moveTo(0, -176); x.bezierCurveTo(54, -120, 52, 60, 8, 150); x.lineTo(-8, 150); x.bezierCurveTo(-52, 60, -50, -120, 0, -176); x.fill();
  x.strokeStyle = 'rgba(150,180,215,0.85)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = -150 + i * 18; x.beginPath(); x.moveTo(0, y + 6); x.lineTo(-40 + Math.abs(i - 7) * 1.5, y - 10); x.moveTo(0, y + 6); x.lineTo(40 - Math.abs(i - 7) * 1.5, y - 10); x.stroke(); }
  x.clearRect(30, -40, 30, 6); x.clearRect(-58, 20, 30, 5);
  x.strokeStyle = '#9db6d6'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, -170); x.lineTo(0, 186); x.stroke(); }));
const cloudTex = () => tex('cloudpuff', () => canvasTex(512, 256, (x, w, h) => { const bl = [[150, 160, 78], [250, 118, 100], [356, 148, 84], [208, 176, 70], [306, 180, 72], [96, 192, 50], [420, 190, 54]];
  x.fillStyle = '#d9e2f7'; for (const [cx, cy, r] of bl) { x.beginPath(); x.arc(cx, cy + 9, r, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = '#ffffff'; for (const [cx, cy, r] of bl) { x.beginPath(); x.arc(cx, cy - 5, r * 0.93, 0, Math.PI * 2); x.fill(); } x.clearRect(0, 222, w, h - 222); }));
export const glowTex = (col = '#ffffff') => tex('glow' + col, () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
const checkTex = () => tex('check', () => canvasTex(128, 128, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(226,57,76,0.85)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, 128); x.fillRect(0, i * 16, 128, 8); } }, { repeat: [3, 3] }));
const viewTex = () => tex('view', () => canvasTex(256, 200, (x) => { const g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#6db8ff'); g.addColorStop(1, '#d8efff'); x.fillStyle = g; x.fillRect(0, 0, 256, 200);
  x.fillStyle = '#8aa1bd'; x.beginPath(); x.moveTo(0, 150); x.lineTo(60, 70); x.lineTo(110, 130); x.lineTo(170, 50); x.lineTo(256, 140); x.lineTo(256, 200); x.lineTo(0, 200); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(170, 50); x.lineTo(150, 78); x.lineTo(190, 74); x.fill(); x.beginPath(); x.moveTo(60, 70); x.lineTo(46, 88); x.lineTo(74, 86); x.fill();
  x.fillStyle = '#6fbf5a'; x.fillRect(0, 160, 256, 40); x.fillStyle = '#2f6e3e'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(10 + i * 30, 176); x.lineTo(20 + i * 30, 146); x.lineTo(30 + i * 30, 176); x.fill(); } }));
const neverTex = () => tex('never', () => canvasTex(1024, 560, (x) => { x.fillStyle = '#f6ead0'; roundRect(x, 0, 0, 1024, 560, 40); x.fill(); x.strokeStyle = '#b3261e'; x.lineWidth = 22; roundRect(x, 22, 22, 980, 516, 30); x.stroke();
  x.fillStyle = '#b3261e'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 150px "TikTok Sans", sans-serif'; x.fillText('NEVER WAKE', 512, 170); x.fillText('THE GIANT', 512, 330);
  x.font = '800 70px "TikTok Sans", sans-serif'; x.fillStyle = '#5a3a22'; x.fillText('shhh...  z z z', 512, 460); }));

// ------------------------------------------------------------------ baking: merge static meshes per material (fewer draw calls)
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), byMat = new Map(), drop = [];
  root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.keep || Array.isArray(o.material)) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    const key = o.material.uuid + '|' + o.castShadow; if (!byMat.has(key)) byMat.set(key, { m: o.material, cast: o.castShadow, gs: [] }); byMat.get(key).gs.push(g); drop.push(o); });
  for (const o of drop) o.parent.remove(o);
  for (const { m, cast, gs } of byMat.values()) { const me = new THREE.Mesh(mergeGeometries(gs, false), m); me.castShadow = cast; me.receiveShadow = true; root.add(me); }
  return root;
}

// ------------------------------------------------------------------ props
const stoneM = () => mat('#9a958c'), glassM = () => mat('#a9dcff', { emissive: '#7fc8ff', emissiveIntensity: 0.12, roughness: 0.25 });
export function chalet({ wood = '#9a5b32', plaster = '#f7f0e3', roof = '#6b3f2a', shutter = '#2f8f5b', flowers = '#e2394c', door = '#5a3420', w = 11, d = 10, h1 = 3.6, h2 = 3.2, balcony = true, doorX = null, chimney = true } = {}) {
  const g = new THREE.Group(), H = h1 + h2, F = d / 2;
  const pl = mat(plaster), wm = woodMat(wood), dk = mat(hexK(wood, 0.6)), gm = mat(hexK(wood, 0.85)), rf = mat(roof), sh = mat(shutter), fl = mat(flowers), lf = mat('#3f8f3a'), wh = mat('#ffffff'), gl = glassM();
  const base = mesh(box(w + 0.4, 0.5, d + 0.4), stoneM()); base.position.y = 0.25; g.add(base);
  const lo = mesh(box(w, h1, d), pl); lo.position.y = h1 / 2; g.add(lo);
  const up = mesh(box(w, h2, d), wm); up.position.y = h1 + h2 / 2; g.add(up);
  const belt = mesh(box(w + 0.24, 0.32, d + 0.24), dk); belt.position.y = h1; g.add(belt);
  const p = 0.6, R = Math.tan(p) * w / 2;
  const gab = mesh(roofGeo(d, R, w, 0), gm); gab.rotation.y = Math.PI / 2; gab.position.y = H; g.add(gab);
  const oh = 1.4, ext = w / 2 + oh, L = ext / Math.cos(p) + 0.4;
  for (const s of [-1, 1]) { const sl = mesh(box(L, 0.5, d + 2.8), rf); sl.rotation.z = -s * p; sl.position.set(s * (ext / 2 - 0.15), H + R + 0.3 - Math.tan(p) * ext / 2, 0); g.add(sl); }
  const ridge = mesh(box(0.8, 0.5, d + 2.9), dk); ridge.position.y = H + R + 0.55; g.add(ridge);
  if (chimney) { const ch = mesh(box(1.1, 3.0, 1.1), stoneM()); ch.position.set(w * 0.26, H + R * 0.55 + 1.0, -d * 0.2); g.add(ch); }
  // door
  const dx = doorX ?? -w * 0.24;
  const dfr = mesh(box(2.4, 3.3, 0.2), dk); dfr.position.set(dx, 1.65, F + 0.05); g.add(dfr);
  const dr = mesh(rbox(1.9, 3.0, 0.3, 0.08), mat(door)); dr.position.set(dx, 1.55, F + 0.12); g.add(dr);
  const kn = mesh(sphere(0.12, 8, 6), mat('#ffd54a', { metalness: 0.4, roughness: 0.3 })); kn.position.set(dx + 0.6, 1.6, F + 0.32); g.add(kn);
  // windows with shutters and flower boxes
  const win = (x, y, z, ry, fbox = true) => { const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; g.add(wg);
    const fr = mesh(box(1.95, 1.75, 0.16), wh); fr.position.z = 0.06; wg.add(fr);
    const gs = mesh(box(1.6, 1.4, 0.1), gl); gs.position.z = 0.12; wg.add(gs);
    const mu = mesh(box(0.1, 1.4, 0.12), wh); mu.position.z = 0.16; wg.add(mu);
    for (const s of [-1, 1]) { const st = mesh(box(0.8, 1.75, 0.12), sh); st.position.set(s * 1.4, 0, 0.08); wg.add(st); }
    if (fbox) { const bx = mesh(box(2.2, 0.48, 0.6), dk); bx.position.set(0, -1.1, 0.32); wg.add(bx);
      for (let i = 0; i < 5; i++) { const f = mesh(sphere(0.27, 8, 6), i % 2 ? lf : fl); f.position.set(-0.84 + i * 0.42, -0.72, 0.34 + (i % 2) * 0.1); wg.add(f); } } };
  win(doorX === null ? w * 0.24 : w * 0.3, 2.1, F, 0);
  if (doorX !== null) win(-w * 0.3, 2.1, F, 0);
  for (const s of [-1, 1]) win(s * w * 0.25, h1 + 1.6, F, 0, false);
  win(0, H + R * 0.36, F, 0, false);
  for (const s of [-1, 1]) { win(s * w / 2, 2.1, 0, s * Math.PI / 2); win(s * w / 2, h1 + 1.6, 0, s * Math.PI / 2, false); }
  win(0, 2.1, -F, Math.PI); win(0, h1 + 1.6, -F, Math.PI, false);
  if (balcony) { const by = h1 + 0.12, bz = F + 0.75, bw = w * 0.86;
    const slab = mesh(box(bw, 0.24, 1.5), dk); slab.position.set(0, by, bz); g.add(slab);
    const rail = mesh(box(bw, 0.22, 0.22), dk); rail.position.set(0, by + 1.25, bz + 0.62); g.add(rail);
    const nB = Math.floor(bw / 0.55); for (let i = 0; i <= nB; i++) { const b = mesh(box(0.2, 1.1, 0.1), gm); b.position.set(-bw / 2 + i * bw / nB, by + 0.66, bz + 0.62); g.add(b); }
    for (const s of [-1, 1]) { const sr = mesh(box(0.22, 1.25, 1.5), dk); sr.position.set(s * bw / 2, by + 0.66, bz); g.add(sr); }
    for (const s of [-1, 1]) { const fb = mesh(box(bw * 0.36, 0.42, 0.5), dk); fb.position.set(s * bw * 0.25, by + 1.55, bz + 0.62); g.add(fb);
      for (let i = 0; i < 6; i++) { const f = mesh(sphere(0.28, 8, 6), i % 3 === 1 ? lf : fl); f.position.set(s * bw * 0.25 - bw * 0.16 + i * bw * 0.064, by + 1.86, bz + 0.62 + ((i % 2) - 0.5) * 0.2); g.add(f); } } }
  g.userData.size = { w, d, H: H + R };
  return g;
}
const PINE = () => [[cyl(0.35, 0.55, 2.6, 7), mat('#6b4a2f'), 1.3], [cone(2.7, 3.8, 8), mat('#2f6e3e', { flat: true }), 3.4], [cone(2.15, 3.3, 8), mat('#3d8a4c', { flat: true }), 5.2], [cone(1.5, 2.9, 8), mat('#2f6e3e', { flat: true }), 6.9]];
export function pine(s = 1) { const g = new THREE.Group(); for (const [geo, m, y] of PINE()) { const p = mesh(geo, m); p.position.y = y; g.add(p); } g.scale.setScalar(s); return g; }
// many pines as 4 instanced meshes: list of [x, y, z, scale, rotY]
export function forest(list) {
  const g = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), up = V3(0, 1, 0);
  for (const [geo, m, y] of PINE()) { const im = new THREE.InstancedMesh(geo, m, list.length); im.castShadow = true; im.receiveShadow = true;
    list.forEach(([x, by, z, s, r], i) => { Q.setFromAxisAngle(up, r); S.set(s, s, s); P.set(x, by + y * s, z); M.compose(P, Q, S); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); g.add(im); }
  return g;
}
export function board(text, w = 6, h = 2, { bg = '#f6ead0', fg = '#5a3a22', border = '#7a4a2a', font = null, posts = true, postH = 2.2, map = null } = {}) {
  const g = new THREE.Group(); const t = map || labelTex(text, { w: Math.round(256 * w / h), h: 256, bg, fg, border, radius: 26, font: font || `900 ${Math.round(150 * Math.min(1, (w / h) / (text.length * 0.62)))}px "TikTok Sans", sans-serif` });
  const b = mesh(rbox(w + 0.3, h + 0.3, 0.3, 0.1), mat('#7a4a2a')); b.position.y = postH + h / 2; g.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), texMat(t)); f.position.set(0, postH + h / 2, 0.17); g.add(f);
  if (posts) for (const s of [-1, 1]) { const p = mesh(box(0.34, postH + h, 0.34), mat('#6b4a2f')); p.position.set(s * w * 0.38, (postH + h) / 2, -0.25); g.add(p); }
  return g;
}
export function car(col = '#e2394c') { const g = new THREE.Group(); const bm = mat(col, { roughness: 0.4 });
  const b = mesh(rbox(4.8, 1.3, 2.3, 0.45), bm); b.position.y = 1.15; g.add(b);
  const c = mesh(rbox(2.7, 1.15, 2.1, 0.4), bm); c.position.set(-0.3, 2.2, 0); g.add(c);
  const w1 = mesh(box(2.3, 0.75, 2.16), mat('#2b3d52', { roughness: 0.2 })); w1.position.set(-0.3, 2.25, 0); g.add(w1);
  for (const x of [-1.55, 1.55]) for (const z of [-1.08, 1.08]) { const wh = mesh(cyl(0.58, 0.58, 0.4, 16), mat('#1d1d1d')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.58, z); g.add(wh);
    const hub = mesh(cyl(0.26, 0.26, 0.44, 10), mat('#d8d8d8')); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.58, z); g.add(hub); }
  for (const z of [-0.7, 0.7]) { const l = mesh(sphere(0.22, 8, 6), mat('#fff6c8', { emissive: '#ffe9a0', emissiveIntensity: 0.4 })); l.position.set(2.38, 1.3, z); g.add(l); }
  return g; }
export function bus() { const g = new THREE.Group(); const ym = mat('#f7c31b', { roughness: 0.5 });
  const b = mesh(rbox(10, 3.0, 3.1, 0.4), ym); b.position.y = 2.3; g.add(b);
  const wn = mesh(box(8.4, 1.0, 3.16), mat('#2b3d52', { roughness: 0.2 })); wn.position.set(-0.5, 2.9, 0); g.add(wn);
  const st = mesh(box(10.04, 0.2, 3.14), mat('#1d1d1d')); st.position.y = 1.9; g.add(st);
  for (const s of [-1, 1]) { const lb = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.62), texMat(labelTex('SCHOOL BUS', { w: 512, h: 64, bg: null, fg: '#1d1d1d', font: '900 52px "TikTok Sans", sans-serif' }), { transparent: true }));
    lb.position.set(-0.4, 1.45, s * 1.58); lb.rotation.y = s > 0 ? 0 : Math.PI; g.add(lb); }
  for (const x of [-3.2, 3.0]) for (const z of [-1.4, 1.4]) { const wh = mesh(cyl(0.72, 0.72, 0.45, 16), mat('#1d1d1d')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.72, z); g.add(wh); }
  for (const z of [-1.0, 1.0]) { const l = mesh(sphere(0.24, 8, 6), mat('#fff6c8', { emissive: '#ffe9a0', emissiveIntensity: 0.4 })); l.position.set(5.02, 1.5, z); g.add(l); }
  return g; }
function room({ w = 18, d = 12, h = 9, wall = '#f3e6cf', floor = '#a0703f', wains = '#9a5b32' } = {}) {
  const g = new THREE.Group();
  const fl = mesh(box(w, 0.3, d), woodMat(floor)); fl.position.y = -0.15; g.add(fl);
  const bw = mesh(box(w, h, 0.3), mat(wall)); bw.position.set(0, h / 2, -d / 2); g.add(bw);
  for (const s of [-1, 1]) { const sw = mesh(box(0.3, h, d), mat(wall)); sw.position.set(s * w / 2, h / 2, 0); g.add(sw); }
  const wb = mesh(box(w, 2.6, 0.2), woodMat(wains)); wb.position.set(0, 1.3, -d / 2 + 0.2); g.add(wb);
  for (const s of [-1, 1]) { const ws = mesh(box(0.2, 2.6, d), woodMat(wains)); ws.position.set(s * (w / 2 - 0.2), 1.3, 0); g.add(ws); }
  for (let i = 0; i < 4; i++) { const bm = mesh(box(0.5, 0.6, d), mat('#6b4a2f')); bm.position.set(-w / 2 + (i + 0.5) * w / 4, h - 0.3, 0); g.add(bm); }
  return g;
}

// ------------------------------------------------------------------ the mountain
export function mtnY(x, z) { const dx = x - LV.MTN.x, dz = z - LV.MTN.z, r = Math.hypot(dx, dz), H = LV.MTNH, r0 = LV.MTNR0, R = LV.MTNR;
  let y = r <= r0 ? H : r >= R ? -1.2 : H * (0.5 + 0.5 * Math.cos(Math.PI * (r - r0) / (R - r0)));
  const w = smooth01(r0, r0 + 25, r) * (1 - smooth01(R - 28, R, r));
  return y + w * (3.2 * Math.sin(dx * 0.045 + 1.3) * Math.cos(dz * 0.05 - 0.4) + 1.6 * Math.sin(dx * 0.11 + dz * 0.08) + 0.8 * Math.cos(dx * 0.21 - dz * 0.17)); }
function mountain() {
  const R = LV.MTNR + 6, seg = 150, g = new THREE.PlaneGeometry(2 * R, 2 * R, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), C = new THREE.Color();
  const meadow = new THREE.Color('#8fd06e'), slope = new THREE.Color('#71b45a'), rock = new THREE.Color('#9a958c'), dark = new THREE.Color('#5e9e4c');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + LV.MTN.x, z = p.getZ(i) + LV.MTN.z, y = mtnY(x, z); p.setY(i, y);
    const r = Math.hypot(x - LV.MTN.x, z - LV.MTN.z), e = 1.5, sx = (mtnY(x + e, z) - mtnY(x - e, z)) / (2 * e), sz = (mtnY(x, z + e) - mtnY(x, z - e)) / (2 * e), sl = Math.hypot(sx, sz);
    C.copy(meadow).lerp(slope, smooth01(LV.MTNR0, LV.MTNR0 + 20, r)); const rk = smooth01(0.55, 0.9, sl + 0.25 * Math.sin(x * 0.13) * Math.cos(z * 0.11)); C.lerp(rock, rk * 0.85);
    if (r > LV.MTNR0 + 10) C.lerp(dark, 0.25 * (0.5 + 0.5 * Math.sin(x * 0.07 + z * 0.05)));
    col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; }
  p.needsUpdate = true; g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: detailTex(), roughness: 1 })); m.position.set(LV.MTN.x, 0, LV.MTN.z); m.receiveShadow = true; m.castShadow = false;
  return m;
}

// ------------------------------------------------------------------ the Giant (lying face-up, crown toward -x, his right side toward the town)
export function giant() {
  const g = new THREE.Group(); g.name = 'giant';
  const skinM = mat('#f0bd96'), noseM = mat('#f2a88a'), hairM = mat('#f6f3ee', { roughness: 1 }), hairS = mat('#ded8cd', { roughness: 1 }), inkM = mat('#2a1d1a'), pjM = mat('#5a7fd6');
  const { HX, HY } = GH;
  const head = new THREE.Group(); head.rotation.order = 'YXZ'; head.rotation.set(-Math.PI / 2, Math.PI / 2, 0); head.position.set(HX, HY, 0); g.add(head);
  // built in the usual character frame: face toward +z, crown toward +y, his left = +x (world: +z face -> up, +y -> -x, +x -> -z)
  const hm = mesh(rbox(17, 16, 15, 4.6, 5), skinM); head.add(hm);
  for (const s of [-1, 1]) { const e = mesh(rbox(1.8, 4.4, 3.2, 0.8), skinM); e.position.set(s * 8.7, 0.4, -0.6); head.add(e);
    for (const [y, z, r] of [[3.4, -2.2, 1.7], [1.6, -4.4, 1.9], [4.6, -4.8, 1.5], [-0.4, -5.6, 1.5]]) { const t = mesh(sphere(r, 12, 9), hairM); t.position.set(s * 8.2, y, z); head.add(t); } }
  const lashG = new THREE.TorusGeometry(1.55, 0.36, 8, 24, Math.PI);
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 3.5, 1.7, 7.35); head.add(e);
    const lash = mesh(lashG, inkM); lash.rotation.z = Math.PI; lash.position.set(0, 0.3, 0.1); e.add(lash);
    const lid = mesh(lashG, inkM); lid.visible = false; e.add(lid);
    const ball = new THREE.Group(); e.add(ball);
    const wht = mesh(sphere(1.9, 22, 16), mat('#ffffff', { roughness: 0.35 })); wht.scale.set(1, 1.08, 0.5); ball.add(wht);
    const pup = mesh(sphere(0.98, 16, 12), mat('#3b2a20')); pup.position.set(0, -0.15, 0.72); pup.scale.z = 0.42; ball.add(pup);
    const hl = mesh(sphere(0.3, 8, 6), basic('#ffffff')); hl.position.set(0.38, 0.3, 1.05); ball.add(hl);
    ball.scale.y = 0.02; ball.visible = false; return { e, lash, lid, ball, pup }; });
  const brows = [-1, 1].map((s) => { const b = new THREE.Group(); b.position.set(s * 3.4, 4.1, 7.1); head.add(b);
    [[-1.8, 0, 1.15], [-0.55, 0.2, 1.35], [0.75, 0.1, 1.25], [1.9, -0.3, 1.0]].forEach(([x, y, r]) => { const t = mesh(sphere(r, 12, 9), hairM); t.position.set(s * x, y, 0); t.scale.z = 0.62; b.add(t); }); return b; });
  const cheeks = [-1, 1].map((s) => { const c = mesh(sphere(1.9, 16, 10), mat('#f59a9a')); c.scale.set(1, 0.72, 0.28); c.position.set(s * 5.5, -1.6, 7.3); head.add(c); return c; });
  const nose = new THREE.Group(); nose.position.set(0, -0.6, 7.4); head.add(nose);
  const bulb = mesh(sphere(2.8, 22, 16), noseM); bulb.scale.set(1.0, 1.08, 1.3); bulb.position.z = 2.4; nose.add(bulb);
  const bridge = mesh(rbox(2.6, 3.6, 2.6, 1.1), noseM); bridge.position.set(0, 2.2, 0.6); nose.add(bridge);
  const nostrils = [-1, 1].map((s) => { const n = mesh(sphere(0.72, 12, 9), mat('#5a2a22')); n.scale.set(1.15, 0.5, 1.0); n.position.set(s * 1.15, -2.7, 2.9); nose.add(n); return n; });
  const mus = new THREE.Group(); mus.position.set(0, -4.4, 8.0); head.add(mus);
  const musL = [-1, 1].map((s) => { const m = new THREE.Group(); mus.add(m);
    [[1.2, 0.1, 0, 1.55], [2.9, -0.2, -0.1, 1.5], [4.6, 0.1, -0.4, 1.3], [5.9, 0.8, -0.7, 1.05], [6.6, 1.8, -1.0, 0.8]].forEach(([x, y, z, r]) => { const t = mesh(sphere(r, 14, 10), hairM); t.position.set(s * x, y, z); m.add(t); }); return m; });
  const mouth = mesh(sphere(1.6, 16, 10), mat('#4a1d1a')); mouth.scale.set(1.25, 0.3, 0.35); mouth.position.set(0, -6.2, 7.3); head.add(mouth);
  // the body's height under the quilt (giant-local x along the body, z across)
  const bodyH = (x) => { const c = 11.5 * Math.exp(-(((x + 11) / 9) ** 2)), b = 16.5 * Math.exp(-(((x - 4) / 10) ** 2)), l = 8.8 * Math.exp(-(((x - 25) / 12) ** 2)); return Math.pow(c ** 4 + b ** 4 + l ** 4, 0.25); };
  const surf = (x, z) => { const u = Math.abs(z) / 14.5; return u < 1 ? bodyH(x) * Math.pow(1 - u ** 4, 0.5) : 0; };
  // beard: round the mouth and jaw (head frame) ...
  const beard = new THREE.Group(); head.add(beard); const BR = rng(41);
  for (const [y, z, w] of [[-6.9, 6.9, 6.6], [-8.1, 5.6, 7.0], [-8.9, 3.8, 7.0]]) { const n = Math.round(w / 1.5); for (let i = 0; i <= n; i++) { const t = mesh(sphere(1.75 + BR() * 0.4, 12, 9), i % 3 ? hairM : hairS); t.position.set(-w + 2 * w * i / n, y, z); beard.add(t); } }
  // ... then down off the chin and along the chest (giant frame)
  const chestB = new THREE.Group(); g.add(chestB);
  for (let x = -19.6; x <= 1.6; x += 1.15) { const k = (x + 19.6) / 21.2, w = lerp(6.8, 1.0, Math.pow(k, 1.3)), n = Math.max(1, Math.round(w / 1.55));
    for (let i = 0; i <= n; i++) { const z = -w + 2 * w * i / n, top = surf(x, z) + 1.0, y = x < -16 ? lerp(20.2, top + 0.5, smooth01(-19.6, -16, x)) : top; const r = 1.95 - k * 0.55 + BR() * 0.35;
      const t = mesh(sphere(r, 12, 9), (i + Math.round(x)) % 3 ? hairM : hairS); t.position.set(x + (BR() - 0.5) * 0.5, y, z); chestB.add(t); } }
  // the beard spills over his right side (toward town) down to the ground: Huss climbs this
  const ramp = []; for (let v = 0; v <= 1.0001; v += 0.065) { for (const dx of [-2.3, 0, 2.3]) { const x = -14.2 + dx + v * 0.8, z = 6.5 + 13.5 * v;
    const t = mesh(sphere(2.25 - v * 0.35, 12, 9), (Math.round(v * 15) + dx) % 2 ? hairM : hairS); t.position.set(x, Math.max(surf(x, z), 0) + 1.35, z); chestB.add(t); ramp.push(t); } }
  // nightcap
  const band = mesh(rbox(17.6, 2.6, 15.8, 1.2), mat('#ffffff')); band.position.y = 7.6; head.add(band);
  const capM = new THREE.MeshStandardMaterial({ map: capTex(), roughness: 0.85 }); capTex().wrapS = capTex().wrapT = THREE.RepeatWrapping; capTex().repeat.set(3, 1.4);
  const cap1 = mesh(cyl(4.8, 8.0, 9, 24), capM); cap1.position.y = 13.2; head.add(cap1);
  const piv = new THREE.Group(); piv.position.set(0, 17.4, 0); piv.rotation.x = -1.15; head.add(piv);
  const cap2 = mesh(cone(4.8, 12, 24), capM); cap2.position.y = 6; piv.add(cap2);
  const pom = mesh(sphere(2.3, 14, 10), mat('#ffffff')); pom.position.y = 12.2; piv.add(pom);
  // pillow
  const pil = mesh(rbox(24, 6.6, 28, 3.0, 4), mat('#f4f1ff')); pil.position.set(HX - 2, 3.0, 0); g.add(pil);
  // neck / pyjama shoulders under the beard
  const sh = mesh(rbox(8, 11, 27, 3.5), pjM); sh.position.set(-17.5, 5.5, 0); g.add(sh);
  // the quilt: a draped grid over chest, round tummy, legs and two feet
  const QX0 = -19, QX1 = 47, QW = 17, qg = new THREE.PlaneGeometry(QX1 - QX0, 2 * QW, 90, 40); qg.rotateX(-Math.PI / 2);
  const qp = qg.attributes.position;
  for (let i = 0; i < qp.count; i++) { const x = qp.getX(i) + (QX0 + QX1) / 2, z = qp.getZ(i); const u = Math.abs(z) / 14.5;
    const prof = u < 1 ? Math.pow(1 - u ** 4, 0.5) : 0; const drape = u < 1 ? 1 : Math.max(0, 1 - (u - 1) / 0.17);
    const top = bodyH(x) * prof; const feet = 18.5 * Math.exp(-(((x - 41) / 2.9) ** 2)) * Math.exp(-(((Math.abs(z) - 6) / 3.2) ** 2));
    let y = Math.pow(top ** 3 + feet ** 3, 1 / 3); if (u >= 1) y = Math.max(0.15, bodyH(x) * 0.18 * drape);
    const endFade = smooth01(QX1, QX1 - 4, x); y = Math.max(0.15, y * (x > QX1 - 4 ? endFade : 1)); qp.setX(i, x); qp.setY(i, y); }
  qp.needsUpdate = true; qg.computeVertexNormals();
  const qt = quiltTex(); qt.wrapS = qt.wrapT = THREE.RepeatWrapping; qt.repeat.set(3, 2);
  const quiltG = new THREE.Group(); g.add(quiltG); quiltG.add(chestB);
  const quilt = new THREE.Mesh(qg, new THREE.MeshStandardMaterial({ map: qt, roughness: 0.92, side: THREE.DoubleSide })); quilt.castShadow = true; quilt.receiveShadow = true; quiltG.add(quilt);
  const hemPts = []; for (let z = -16.5; z <= 16.51; z += 1.5) { const u = Math.abs(z) / 14.5; const prof = u < 1 ? Math.pow(1 - u ** 4, 0.5) : 0; hemPts.push(V3(QX0 + 0.4, Math.max(0.6, bodyH(QX0 + 0.4) * prof + 0.4), z)); }
  const hem = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hemPts), 40, 1.25, 10, false), mat('#ffffff')); quiltG.add(hem);
  // hands folded on the tummy
  const hands = new THREE.Group(); hands.position.set(1.5, bodyH(1.5) - 0.6, 0); quiltG.add(hands);
  for (const s of [-1, 1]) { const hd = mesh(rbox(5.4, 2.4, 4.0, 1.0), skinM); hd.position.set(s * 0.6, 1.1, s * 1.9); hd.rotation.y = s * 0.25; hands.add(hd);
    const sl = mesh(rbox(7.5, 3.4, 3.8, 1.4), pjM); sl.position.set(-4.2, 0.3, s * 6.6); sl.rotation.y = -s * 0.5; sl.rotation.z = -0.25; hands.add(sl); }
  g.userData = { head, eyes, brows, cheeks, nose, nostrils, mus, musL, mouth, beard, chestB, ramp, quiltG, quilt, hands, piv, bodyH, surf };
  // eye: k 0 = asleep, 1 = wide open; look: pupil offset [x, y]
  g.setEye = (side, k, look = [0, 0]) => { const e = eyes[side < 0 ? 0 : 1]; const o = k > 0.12; e.lash.visible = !o; e.ball.visible = o; e.lid.visible = o;
    e.ball.scale.y = Math.max(0.05, k); e.lid.position.set(0, 1.95 * Math.max(0.05, k) * 1.05, 0.25); e.lid.scale.set(1.2, 0.5, 1); e.pup.position.set(look[0], -0.15 + look[1], 0.72); };
  g.breathe = (t, amp = 1) => { const s = 1 + 0.022 * amp * Math.sin(t * 1.25); quiltG.scale.set(1, s, 1); };
  return g;
}

// ------------------------------------------------------------------ the world
export function loudWorld(E) {
  const root = new THREE.Group(); root.name = 'loudville'; E.scene.add(root);
  const R = rng(23);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const st = new THREE.Group(); root.add(st);   // everything static in town gets baked
  const road = mesh(new THREE.PlaneGeometry(9, 160), new THREE.MeshStandardMaterial({ map: cobbleTex(2, 36), roughness: 0.9 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 30); st.add(road);
  const sq = mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshStandardMaterial({ map: cobbleTex(6, 6), roughness: 0.9 }), { cast: false }); sq.rotation.x = -Math.PI / 2; sq.position.set(LV.SQUARE.x, 0.04, LV.SQUARE.z); st.add(sq);
  const path = mesh(new THREE.PlaneGeometry(4.5, 60), mat('#c9ad7f'), { cast: false }); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.035, -78); st.add(path);
  // chalets
  const PAL = [['#9a5b32', '#7a2e1f', '#2f8f5b', '#e2394c'], ['#b5743f', '#4a3a32', '#c0392b', '#ff8fb8'], ['#8a5030', '#2f5d8a', '#e0a020', '#e2394c'], ['#a86a3c', '#5a3a2a', '#2f6fd6', '#ffd54a'], ['#93552e', '#3f6b3a', '#7d3c98', '#e2394c']];
  const houses = {};
  const mk = (key, x, z, i, o = {}) => { const p = PAL[i % PAL.length]; const h = chalet(Object.assign({ wood: p[0], roof: p[1], shutter: p[2], flowers: p[3] }, o)); h.position.set(x, 0, z); h.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; houses[key] = h; return h; };
  [[-16, -8], [-16, 34], [-16, 54], [-16, 74], [16, -8], [16, 14], [16, 56], [16, 76], [-44, 0], [-44, 26], [-44, 52], [44, -4], [44, 66], [-44, -26], [44, -30]].forEach(([x, z], i) => st.add(mk('h' + i, x, z, i + 1)));
  const sc = mk('school', LV.SCHOOL.x, LV.SCHOOL.z, 0, { w: 21, d: 13, h1: 4.6, h2: 3.8, balcony: false, doorX: 0, wood: '#b5651d', roof: '#7a2e1f', shutter: '#2f6fd6', chimney: false }); st.add(sc);
  const bell = new THREE.Group(); bell.position.set(0, 4.6 + 3.8 + Math.tan(0.6) * 10.5 - 0.6, 0); sc.add(bell);
  const tw = mesh(box(3.2, 3.6, 3.2), woodMat('#b5651d')); tw.position.y = 1.8; bell.add(tw);
  for (const s of [-1, 1]) { const r = mesh(box(2.6, 0.3, 4.4), mat('#7a2e1f')); r.rotation.z = -s * 0.6; r.position.set(s * 1.05, 4.3, 0); bell.add(r); }
  const bl = mesh(cone(0.9, 1.3, 14), mat('#e0b02a', { metalness: 0.5, roughness: 0.35 })); bl.position.y = 2.6; bell.add(bl);
  const ssign = board('SCHOOL', 6.4, 1.5, { bg: '#2f6fd6', fg: '#ffffff', border: '#ffffff', posts: false, postH: 0 }); ssign.position.set(0, 4.85, 6.6); sc.add(ssign);
  // the square: big sign, benches, planters
  const nv = board('', 9, 4.9, { map: neverTex(), postH: 2.4 }); nv.position.copy(LV.SIGN); st.add(nv);
  for (const [x, z, r] of [[-10, -28, 0.9], [10, -28, -0.9], [-12, -38, 1.6], [12, -38, -1.6]]) { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = r; st.add(b);
    const s1 = mesh(box(3.6, 0.25, 1.1), woodMat('#9a5b32')); s1.position.y = 1.2; b.add(s1); const bk = mesh(box(3.6, 1.0, 0.2), woodMat('#9a5b32')); bk.position.set(0, 1.9, -0.5); b.add(bk);
    for (const s of [-1, 1]) { const l = mesh(box(0.2, 1.2, 1.0), mat('#3b3f4a')); l.position.set(s * 1.5, 0.6, 0); b.add(l); } }
  for (const [x, z] of [[-7, -46], [7, -46], [-15, -34], [15, -34]]) { const pt = mesh(cyl(1.4, 1.2, 1.2, 14), stoneM()); pt.position.set(x, 0.6, z); st.add(pt);
    for (let i = 0; i < 7; i++) { const f = mesh(sphere(0.45, 8, 6), mat(i % 2 ? '#3f8f3a' : ['#e2394c', '#ffd54a', '#ff8fb8'][i % 3])); f.position.set(x + Math.cos(i) * 0.8, 1.4 + (i % 3) * 0.15, z + Math.sin(i) * 0.8); st.add(f); } }
  // fences along the street edge (low wooden rail)
  for (const s of [-1, 1]) for (let z = -18; z < 100; z += 20) { if (s > 0 && z > 20 && z < 50) continue; const f = new THREE.Group(); f.position.set(s * 8.2, 0, z); st.add(f);
    const rl = mesh(box(0.2, 0.2, 9), woodMat('#9a5b32')); rl.position.y = 1.1; f.add(rl); const rl2 = mesh(box(0.2, 0.2, 9), woodMat('#9a5b32')); rl2.position.y = 0.55; f.add(rl2);
    for (let k = -4; k <= 4; k += 2) { const p = mesh(box(0.28, 1.4, 0.28), mat('#6b4a2f')); p.position.set(0, 0.7, k); f.add(p); } }
  // the lake (Sneeze Lake)
  const lake = new THREE.Group(); lake.position.copy(LV.LAKE); root.add(lake);
  const wt = waterTex(); const water = mesh(new THREE.CircleGeometry(LV.LAKER, 64), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.25, metalness: 0.05, color: '#ffffff' }), { cast: false }); water.rotation.x = -Math.PI / 2; water.position.y = 0.09; lake.add(water);
  const shore = mesh(new THREE.RingGeometry(LV.LAKER - 0.5, LV.LAKER + 3.6, 64), mat('#e6d3a0'), { cast: false }); shore.rotation.x = -Math.PI / 2; shore.position.y = 0.06; lake.add(shore);
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + R() * 0.2, r = LV.LAKER + 3 + R() * 2; const rk = mesh(sphere(0.9 + R() * 1.2, 8, 6), stoneM()); rk.scale.y = 0.55; rk.position.set(Math.cos(a) * r, 0.2, Math.sin(a) * r); lake.add(rk); }
  const pier = new THREE.Group(); pier.position.set(LV.LAKER - 4, 0, 0); lake.add(pier); const deck = mesh(box(12, 0.35, 3), woodMat('#a86a3c')); deck.position.set(-3, 1.0, 0); pier.add(deck);
  for (const x of [-8, -4, 0, 2]) for (const z of [-1.3, 1.3]) { const p = mesh(cyl(0.2, 0.2, 2, 6), mat('#6b4a2f')); p.position.set(x, 0.4, z); pier.add(p); }
  const lsign = board('', 8, 3.6, { map: canvasTex(1024, 460, (x) => { x.fillStyle = '#f6ead0'; roundRect(x, 0, 0, 1024, 460, 36); x.fill(); x.strokeStyle = '#2b7a8c'; x.lineWidth = 20; roundRect(x, 20, 20, 984, 420, 28); x.stroke();
    x.fillStyle = '#1f6a7a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 150px "TikTok Sans", sans-serif'; x.fillText('SNEEZE LAKE', 512, 180); x.font = '800 74px "TikTok Sans", sans-serif'; x.fillStyle = '#5a3a22'; x.fillText('est. 300 years ago', 512, 330); }), postH: 2.4 });
  lsign.position.set(LV.LAKE.x + LV.LAKER + 6, 0, LV.LAKE.z + 8); lsign.rotation.y = 1.2; root.add(lsign);
  // town pines + mountain pines (instanced)
  const trees = []; const busyT = (x, z) => Math.abs(x) < 9 || (Math.abs(Math.abs(x) - 16) < 9 && z > -18 && z < 86) || (Math.abs(Math.abs(x) - 44) < 9 && z > -36 && z < 76) || Math.hypot(x - LV.SQUARE.x, z - LV.SQUARE.z) < 20 || Math.hypot(x - LV.LAKE.x, z - LV.LAKE.z) < LV.LAKER + 8 || (x > 22 && x < 50 && z > 22 && z < 52);
  for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 260, z = -60 + R() * 200; if (busyT(x, z) || Math.hypot(x - LV.MTN.x, z - LV.MTN.z) < LV.MTNR) continue; trees.push([x, 0, z, 0.8 + R() * 0.6, R() * 6]); }
  for (let i = 0; i < 520; i++) { const a = R() * Math.PI * 2, r = LV.MTNR0 + 12 + R() * (LV.MTNR - LV.MTNR0 - 22); const x = LV.MTN.x + Math.cos(a) * r, z = LV.MTN.z + Math.sin(a) * r;
    if (Math.abs(x) < 7 && z > LV.MTN.z) continue; trees.push([x, mtnY(x, z) - 0.3, z, 0.9 + R() * 0.8, R() * 6]); }
  for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, r = 55 + R() * 40; const x = LV.MTN.x + Math.cos(a) * r, z = LV.MTN.z + Math.sin(a) * r; if (z > LV.MTN.z - 42) continue; trees.push([x, LV.MTNH, z, 1.1 + R() * 0.6, R() * 6]); }
  root.add(forest(trees));
  root.add(mountain());
  // far peaks with snow caps
  const peakM = mat('#8798b0', { flat: true }), snowM = mat('#f4f8ff', { flat: true });
  for (let i = 0; i < 13; i++) { const a = -Math.PI * 0.95 + i / 12 * Math.PI * 1.9 + (R() - 0.5) * 0.12, r = 560 + R() * 160, h = 170 + R() * 150, rb = 150 + R() * 90;
    const x = Math.sin(a) * r, z = -Math.cos(a) * r - 120, ry = R() * 3; if (Math.hypot(x - LV.KITCHEN.x, z - LV.KITCHEN.z) < rb + 60) continue;
    const pk = mesh(cone(rb, h, 7), peakM, { cast: false, receive: false }); pk.position.set(x, h / 2 - 4, z); pk.rotation.y = ry; root.add(pk);
    const sn = mesh(cone(rb * 0.34, h * 0.34, 7), snowM, { cast: false, receive: false }); sn.position.set(x, h - h * 0.17 - 4 + 0.6, z); sn.rotation.y = pk.rotation.y; root.add(sn); }
  // sky puffs (follow the camera)
  const sky = new THREE.Group(); root.add(sky); const puffM = new THREE.SpriteMaterial({ map: cloudTex(), transparent: true, depthWrite: false, fog: false, opacity: 0.95 });
  for (let i = 0; i < 11; i++) { const p = new THREE.Sprite(puffM); const a = i / 11 * Math.PI * 2; p.position.set(Math.cos(a) * 300, 120 + R() * 70, Math.sin(a) * 300); p.scale.set(130 + R() * 70, 58 + R() * 22, 1); sky.add(p); }
  // the Giant on the summit
  const G = giant(); G.position.copy(LV.GIANT); G.scale.setScalar(LV.GS); root.add(G);
  // Huss's chalet stays its own object (hidden when the house 'moves')
  const hh = chalet({ wood: '#a86a3c', roof: '#7a2e1f', shutter: '#2f8f5b', flowers: '#e2394c' }); hh.position.copy(LV.HUSS); hh.rotation.y = Math.PI / 2; root.add(bake(hh)); houses.huss = hh;
  bake(st);
  // ---------------- interior: Huss's kitchen (far away)
  const kit = room({ w: 18, d: 12, h: 9 }); kit.position.copy(LV.KITCHEN); root.add(kit);
  const vw = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshBasicMaterial({ map: viewTex() })); vw.position.set(3.5, 5.0, -5.66); kit.add(vw);
  for (const [x, y, w, h] of [[3.5, 6.7, 4.7, 0.3], [3.5, 3.3, 4.7, 0.3], [1.3, 5.0, 0.3, 3.7], [5.7, 5.0, 0.3, 3.7], [3.5, 5.0, 0.15, 3.2]]) { const vf = mesh(box(w, h, 0.2), mat('#ffffff')); vf.position.set(x, y, -5.6); kit.add(vf); }
  const tbl = new THREE.Group(); tbl.position.set(0, 0, 0); kit.add(tbl);
  const top = mesh(rbox(6.4, 0.3, 4.2, 0.08), new THREE.MeshStandardMaterial({ map: checkTex(), roughness: 0.9 })); top.position.y = 2.7; tbl.add(top);
  for (const [x, z] of [[-2.8, -1.7], [2.8, -1.7], [-2.8, 1.7], [2.8, 1.7]]) { const l = mesh(box(0.3, 2.6, 0.3), woodMat('#8a5030')); l.position.set(x, 1.3, z); tbl.add(l); }
  const plate = mesh(cyl(0.95, 0.75, 0.14, 24), mat('#ffffff', { roughness: 0.3 })); plate.position.set(0.4, 2.93, 0.2); tbl.add(plate);
  const cab = mesh(box(6, 3.0, 1.6), woodMat('#9a5b32')); cab.position.set(-5.4, 1.5, -5.0); kit.add(cab); const ctop = mesh(box(6.2, 0.2, 1.8), mat('#e8e2d6')); ctop.position.set(-5.4, 3.1, -5.0); kit.add(ctop);
  const ucab = mesh(box(6, 2.2, 1.2), woodMat('#9a5b32')); ucab.position.set(-5.4, 6.6, -5.2); kit.add(ucab);
  for (let i = 0; i < 3; i++) { const j = mesh(cyl(0.35, 0.35, 0.8, 12), mat(['#ffd54a', '#e2394c', '#7ee081'][i])); j.position.set(-7 + i * 1.1, 3.6, -5.0); kit.add(j); }
  const clock = new THREE.Group(); clock.position.set(-3.2, 6.6, -5.8); kit.add(clock);
  const face = mesh(cyl(1.25, 1.25, 0.2, 28), mat('#ffffff')); face.rotation.x = Math.PI / 2; clock.add(face); const rim = mesh(torus(1.25, 0.14, 8, 28), mat('#e2394c')); rim.position.z = 0.1; clock.add(rim);
  for (let i = 0; i < 12; i++) { const tk = mesh(box(0.08, 0.22, 0.05), mat('#333333')); const a = i / 12 * Math.PI * 2; tk.position.set(Math.sin(a) * 1.0, Math.cos(a) * 1.0, 0.14); tk.rotation.z = -a; clock.add(tk); }
  const hand = (len, w) => { const p = new THREE.Group(); p.position.z = 0.18; const m = mesh(box(w, len, 0.05), mat('#222222')); m.position.y = len / 2 - 0.1; p.add(m); clock.add(p); return p; };
  const hMin = hand(0.95, 0.09), hHour = hand(0.62, 0.13);
  const lampK = new THREE.Group(); lampK.position.set(0, 9, 0); kit.add(lampK); const cord = mesh(cyl(0.04, 0.04, 2.4, 6), mat('#333333')); cord.position.y = -1.2; lampK.add(cord);
  const shade = mesh(cone(1.2, 0.9, 16, true), mat('#2f8f5b')); shade.position.y = -2.6; lampK.add(shade); const bulb = mesh(sphere(0.3, 10, 8), mat('#fff6c8', { emissive: '#ffe9a0', emissiveIntensity: 1 })); bulb.position.y = -2.9; lampK.add(bulb);
  [clock, hMin, hHour].forEach((o) => o.traverse((c) => { c.userData.keep = true; }));
  bake(kit);

  let still = null;
  const api = { root, houses, giant: G, lake, water, kit, plate, clock: { hMin, hHour }, sky, school: sc,
    freeze(v) { still = v; },
    tick(E, t, { breath = 1 } = {}) {
      const tt = still ?? t;
      wt.offset.set((tt * 0.02) % 1, (tt * 0.035) % 1);
      sky.position.set(E.camera.position.x, 0, E.camera.position.z);
      if (breath) G.breathe(tt, breath);
    } };
  return api;
}
