// CANDY TOWN: a street where every house is candy (gingerbread walls, gumdrop roofs, chocolate doors),
// lollipop trees, a hot-chocolate hydrant, and one giant broccoli house. Plus a TV weather studio, the
// broccoli house at night (inside), rain, and melting. Reusable by any candy episode.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, canvasTex, labelTex, roundRect, rng, clamp, lerp } from './lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const CANDY = {
  HUSS: V3(-14, 0, 0),     // broccoli house (door faces +x, the road)
  ZOE: V3(14, 0, 0), LIAM: V3(14, 0, 20),
  OTHERS: [[-14, 20], [-14, -20], [14, -20], [-14, 40], [14, 40], [-14, -40], [14, -40]],
  HYDRANT: V3(6.4, 0, 9),
  STUDIO: V3(600, 0, 0),   // TV weather studio (presenter faces +z)
  ROOM: V3(-600, 0, 0),    // inside the broccoli house
};
export const ROOF_COLORS = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#7ee081', '#ff6b6b', '#6fb6ff'];

// ------------------------------------------------------------------ textures
const sprinkleGrass = () => canvasTex(512, 512, (x) => {
  const R = rng(5); x.fillStyle = '#9be8b5'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) { const v = R(); x.fillStyle = v < 0.5 ? 'rgba(120,214,150,0.55)' : 'rgba(178,246,200,0.55)'; x.fillRect(R() * 512, R() * 512, 2 + R() * 3, 2 + R() * 3); }
  const C = ['#ff5fa2', '#ffd54a', '#6fb6ff', '#ffffff', '#a66bff', '#ff8a3d'];
  for (let i = 0; i < 140; i++) { x.save(); x.translate(R() * 512, R() * 512); x.rotate(R() * Math.PI); x.fillStyle = C[i % C.length]; roundRect(x, -6, -2, 12, 4, 2); x.fill(); x.restore(); }
}, { repeat: [60, 60] });
const roadTex = () => canvasTex(256, 512, (x) => {
  x.fillStyle = '#ffc3dc'; x.fillRect(0, 0, 256, 512);
  x.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 0; y < 512; y += 32) x.fillRect(0, y, 256, 10);   // wafer ridges
  x.fillStyle = '#ffffff'; roundRect(x, 116, 60, 24, 140, 12); x.fill(); roundRect(x, 116, 316, 24, 140, 12); x.fill();
  x.fillStyle = '#ff9cc6'; x.fillRect(0, 0, 14, 512); x.fillRect(242, 0, 14, 512);
}, { repeat: [1, 14] });
const gingerTex = (base = '#c98a4b') => canvasTex(256, 256, (x) => {
  const R = rng(7); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(${90 + R() * 40},${50 + R() * 25},${20},${0.18 + R() * 0.2})`; x.beginPath(); x.arc(R() * 256, R() * 256, 1 + R() * 2.4, 0, 7); x.fill(); }
}, { repeat: [2, 2] });
const chocoTex = () => canvasTex(256, 512, (x) => {
  x.fillStyle = '#5a3420'; x.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const X = 18 + c * 114, Y = 18 + r * 122;
    x.fillStyle = '#6e412a'; roundRect(x, X, Y, 106, 112, 10); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.10)'; roundRect(x, X + 6, Y + 6, 94, 22, 8); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.18)'; roundRect(x, X + 6, Y + 86, 94, 20, 8); x.fill(); }
});
const sugarTex = (c) => canvasTex(256, 256, (x) => {
  const R = rng(c.length * 13 + c.charCodeAt(1)); x.fillStyle = c; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + R() * 0.55})`; x.fillRect(R() * 256, R() * 256, 1.5 + R() * 2, 1.5 + R() * 2); }
}, { repeat: [3, 2] });
const swirlTex = (a, b) => canvasTex(256, 256, (x) => {
  x.fillStyle = a; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
  x.strokeStyle = b; x.lineWidth = 20; x.lineCap = 'round'; x.beginPath();
  for (let t = 0; t < 7.2 * Math.PI; t += 0.05) { const r = 4 + t * 5.1; x.lineTo(128 + Math.cos(t) * r, 128 + Math.sin(t) * r); } x.stroke();
  x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 8; x.beginPath(); x.arc(110, 104, 70, 3.6, 4.6); x.stroke();
});
const caneTex = () => canvasTex(64, 256, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#e8283c';
  for (let y = -64; y < 256; y += 48) { x.beginPath(); x.moveTo(0, y); x.lineTo(64, y + 26); x.lineTo(64, y + 46); x.lineTo(0, y + 20); x.fill(); } }, { repeat: [1, 3] });
const floretTex = () => canvasTex(256, 256, (x) => {
  const R = rng(17); x.fillStyle = '#2f7d32'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 520; i++) { const cx = R() * 256, cy = R() * 256, r = 4 + R() * 7;
    const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r); g.addColorStop(0, R() < 0.5 ? '#5fb04a' : '#4fa03e'); g.addColorStop(1, 'rgba(25,80,30,0.9)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
}, { repeat: [2, 2] });
const stalkTex = () => canvasTex(256, 256, (x) => {
  const R = rng(19); x.fillStyle = '#a6d46c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) { const X = R() * 256; x.strokeStyle = `rgba(${R() < 0.5 ? '120,170,70' : '200,235,150'},0.55)`; x.lineWidth = 2 + R() * 4; x.beginPath(); x.moveTo(X, 0); x.bezierCurveTo(X + R() * 10 - 5, 90, X + R() * 10 - 5, 170, X + R() * 8 - 4, 256); x.stroke(); }
}, { repeat: [3, 1] });
export const cookieTex = (bite = 0, side = 1) => canvasTex(256, 256, (x) => {
  const R = rng(23); x.fillStyle = '#d9a35e'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill();
  x.strokeStyle = '#b97f3c'; x.lineWidth = 8; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke();
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(150,90,40,${0.2 + R() * 0.3})`; x.fillRect(16 + R() * 224, 16 + R() * 224, 2, 2); }
  for (let i = 0; i < 16; i++) { const a = R() * 7, r = R() * 96; x.fillStyle = '#3b2115'; x.beginPath(); x.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 9 + R() * 6, 7 + R() * 4, R() * 3, 0, 7); x.fill(); }
  if (bite > 0) { x.globalCompositeOperation = 'destination-out'; // a bite out of the top-right edge
    for (let i = 0; i < 4 + bite * 2; i++) { const a = -0.7 + (i - 2) * 0.28 / (1 + bite * 0.2), r = 128; x.beginPath(); x.arc(128 + side * Math.cos(a) * r * 0.98, 128 + Math.sin(a) * r * 0.98, 26 + bite * 14, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over'; }
});
const brocWallTex = () => canvasTex(512, 512, (x) => {
  const R = rng(29); x.fillStyle = '#8fc45a'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const X = R() * 512; x.strokeStyle = `rgba(${R() < 0.5 ? '110,160,60' : '190,230,140'},0.5)`; x.lineWidth = 3 + R() * 6; x.beginPath(); x.moveTo(X, 0); x.bezierCurveTo(X + R() * 20 - 10, 170, X + R() * 20 - 10, 340, X + R() * 16 - 8, 512); x.stroke(); }
}, { repeat: [3, 1] });
const woodTex = () => canvasTex(256, 256, (x) => { const R = rng(31); x.fillStyle = '#b9824f'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#a9743f' : '#c08a55'; x.fillRect(0, i * 32, 256, 30); }
  for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(90,50,20,0.25)'; x.lineWidth = 1.5; x.beginPath(); const y = R() * 256; x.moveTo(0, y); x.bezierCurveTo(80, y + R() * 6, 170, y - R() * 6, 256, y); x.stroke(); } }, { repeat: [4, 4] });
export const stinkTex = () => canvasTex(128, 256, (x) => { x.strokeStyle = 'rgba(120,200,70,0.95)'; x.lineWidth = 10; x.lineCap = 'round';
  for (const dx of [34, 64, 94]) { x.beginPath(); for (let y = 240; y > 20; y -= 4) x.lineTo(dx + Math.sin(y / 22 + dx) * 12, y); x.stroke(); } });

// weather map: mode 'sun' or 'rain'
export const weatherTex = (mode) => canvasTex(1024, 640, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, mode === 'sun' ? '#2a8cff' : '#2a3352'); g.addColorStop(1, mode === 'sun' ? '#7fd0ff' : '#4a5478'); x.fillStyle = g; x.fillRect(0, 0, 1024, 640);
  // the town map
  x.fillStyle = mode === 'sun' ? '#9be8b5' : '#6f8f88'; x.beginPath(); x.moveTo(140, 420); x.bezierCurveTo(200, 250, 420, 230, 560, 300); x.bezierCurveTo(720, 380, 860, 300, 900, 430); x.bezierCurveTo(880, 560, 300, 600, 140, 420); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#ffffff'; x.font = '900 40px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.fillText('CANDY TOWN', 520, 470);
  x.fillStyle = '#ff5fa2'; x.beginPath(); x.arc(520, 420, 12, 0, 7); x.fill();
  const cloud = (cx, cy, s, col) => { x.fillStyle = col; for (const [dx, dy, r] of [[-60, 10, 46], [0, -18, 62], [62, 8, 48], [0, 24, 44]]) { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); x.fill(); } };
  if (mode === 'sun') {
    x.fillStyle = '#ffd54a'; x.beginPath(); x.arc(760, 170, 80, 0, 7); x.fill();
    x.strokeStyle = '#ffd54a'; x.lineWidth = 14; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * 7; x.beginPath(); x.moveTo(760 + Math.cos(a) * 104, 170 + Math.sin(a) * 104); x.lineTo(760 + Math.cos(a) * 136, 170 + Math.sin(a) * 136); x.stroke(); }
    cloud(330, 170, 0.9, '#ffffff');
  } else {
    cloud(520, 210, 2.3, '#9aa3b8'); cloud(500, 190, 2.0, '#c3c9d6');
    x.strokeStyle = '#7fd0ff'; x.lineWidth = 10; x.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const X = 330 + i * 28, Y = 330 + (i % 3) * 18; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 16, Y + 50); x.stroke(); }
    // seven days, all rain
    const D = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    for (let i = 0; i < 7; i++) { const X = 40 + i * 136; x.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(x, X, 520, 124, 104, 14); x.fill();
      x.fillStyle = '#ffffff'; x.font = '900 26px "TikTok Sans", sans-serif'; x.fillText(D[i], X + 62, 550); cloud(X + 62, 580, 0.32, '#c3c9d6');
      x.strokeStyle = '#7fd0ff'; x.lineWidth = 5; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(X + 44 + k * 18, 598); x.lineTo(X + 38 + k * 18, 616); x.stroke(); } }
    x.fillStyle = '#ff3b5c'; roundRect(x, 262, 28, 500, 86, 18); x.fill(); x.fillStyle = '#ffffff'; x.font = '900 60px "TikTok Sans", sans-serif'; x.fillText('RAIN ALL WEEK', 512, 92);
  }
});

// ------------------------------------------------------------------ props
const T_ = {};
const tex = (k, f) => T_[k] || (T_[k] = f());

export function lollipopTree(a = '#ff5fa2', b = '#ffffff', h = 7.5, r = 2.6) {
  const g = new THREE.Group();
  const stick = mesh(cyl(0.22, 0.26, h, 12), mat('#fff7ee', { roughness: 0.5 })); stick.position.y = h / 2; g.add(stick);
  const disc = new THREE.Group(); disc.position.y = h + r * 0.85; g.add(disc);
  const m = new THREE.MeshStandardMaterial({ map: tex('sw' + a + b, () => swirlTex(a, b)), roughness: 0.25, metalness: 0.05 });
  const face = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.7, 40), [mat(a, { roughness: 0.3 }), m, m]); face.rotation.x = Math.PI / 2; face.castShadow = true; disc.add(face);
  g.userData = { disc, stick, h, r };
  return g;
}

export function caneFence(n = 4, gap = 1.6) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ map: tex('cane', caneTex), roughness: 0.35 });
  for (let i = 0; i < n; i++) { const x = i * gap; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.4, 10), m); p.position.set(x, 1.2, 0); p.castShadow = true; g.add(p);
    const hk = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.16, 8, 16, Math.PI), m); hk.position.set(x + 0.4, 2.4, 0); g.add(hk); }
  const rail = mesh(cyl(0.1, 0.1, (n - 1) * gap, 8), mat('#ffffff', { roughness: 0.4 })); rail.rotation.z = Math.PI / 2; rail.position.set((n - 1) * gap / 2, 1.5, 0); g.add(rail);
  return g;
}

export function hydrant() {
  const g = new THREE.Group(); const c = mat('#6e3b22', { roughness: 0.45 }), cap = mat('#f2d6a8', { roughness: 0.4 });
  const b = mesh(cyl(0.55, 0.62, 1.7, 18), c); b.position.y = 0.85; g.add(b);
  const top = mesh(sphere(0.6, 18, 10), cap); top.scale.y = 0.6; top.position.y = 1.72; g.add(top);
  const nub = mesh(cyl(0.16, 0.16, 0.3, 10), cap); nub.position.y = 2.1; g.add(nub);
  for (const s of [-1, 1]) { const o = mesh(cyl(0.26, 0.26, 0.5, 12), c); o.rotation.z = Math.PI / 2; o.position.set(s * 0.72, 1.15, 0); g.add(o); }
  const noz = mesh(cyl(0.3, 0.3, 0.5, 12), cap); noz.rotation.x = Math.PI / 2; noz.position.set(0, 1.15, 0.7); g.add(noz);
  const base = mesh(cyl(0.8, 0.85, 0.22, 18), c); base.position.y = 0.11; g.add(base);
  g.userData.nozzle = V3(0, 1.15, 1.0);
  return g;
}

// a candy house: gingerbread walls, icing trim with drips, sugar-glass windows, chocolate door, gumdrop roof
export function candyHouse({ wall = '#c98a4b', roof = '#ff5fa2', kind = 'gumdrop', door = 'choco', w = 10, h = 7, d = 10 } = {}) {
  const g = new THREE.Group(); const walls = new THREE.Group(); g.add(walls);
  const wm = new THREE.MeshStandardMaterial({ map: tex('gw' + wall, () => gingerTex(wall)), roughness: 0.85 });
  const body = mesh(rbox(w, h, d, 0.5), wm); body.position.y = h / 2; walls.add(body);
  const icing = mat('#fffaf4', { roughness: 0.35 });
  const trim = mesh(rbox(w + 0.5, 0.6, d + 0.5, 0.28), icing); trim.position.y = h - 0.1; walls.add(trim);
  const R = rng(w * 7 + roof.charCodeAt(2));
  for (const [ax, sx, len] of [['x', 1, w], ['x', -1, w], ['z', 1, d], ['z', -1, d]]) for (let k = 0; k < 6; k++) {
    const u = -len / 2 + 0.9 + k * (len - 1.8) / 5, dl = 0.5 + R() * 0.9;
    const dr = mesh(cyl(0.2, 0.24, dl, 8), icing); const tip = mesh(sphere(0.24, 8, 6), icing);
    const px = ax === 'x' ? u : sx * (w / 2 + 0.2), pz = ax === 'x' ? sx * (d / 2 + 0.2) : u;
    dr.position.set(px, h - 0.3 - dl / 2, pz); tip.position.set(px, h - 0.3 - dl, pz); walls.add(dr); walls.add(tip); }
  // door (front = +z)
  let doorMesh;
  if (door === 'cookie') {
    doorMesh = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshStandardMaterial({ map: cookieTex(0), roughness: 0.8, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
    doorMesh.position.set(0, 2.45, d / 2 + 0.06); doorMesh.castShadow = true;
  } else {
    doorMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.0), new THREE.MeshStandardMaterial({ map: tex('choco', chocoTex), roughness: 0.5 })); doorMesh.position.set(0, 2.5, d / 2 + 0.06);
    const fr = mesh(rbox(3.0, 5.3, 0.25, 0.1), icing); fr.position.set(0, 2.6, d / 2 - 0.02); walls.add(fr);
  }
  // the door hangs on a pivot at its bottom edge (a cookie door can sag forward and flop over)
  const doorPivot = new THREE.Group(); const half = door === 'cookie' ? 2.3 : 2.5;
  doorPivot.position.set(doorMesh.position.x, doorMesh.position.y - half, doorMesh.position.z); doorMesh.position.set(0, half, 0); doorPivot.add(doorMesh); walls.add(doorPivot);
  // sugar-glass windows
  const glass = mat('#bfe9ff', { roughness: 0.1, emissive: '#bfe9ff', emissiveIntensity: 0.25, transparent: true, opacity: 0.85 });
  for (const s of [-1, 1]) { const wf = mesh(rbox(2.4, 2.2, 0.3, 0.12), icing); wf.position.set(s * 3.2, 4.2, d / 2 + 0.02); walls.add(wf);
    const gl = mesh(rbox(1.9, 1.7, 0.32, 0.1), glass); gl.position.set(s * 3.2, 4.2, d / 2 + 0.04); walls.add(gl);
    const bar = mesh(box(0.14, 1.7, 0.36), icing); bar.position.set(s * 3.2, 4.2, d / 2 + 0.05); walls.add(bar); }
  // roof
  const roofG = new THREE.Group(); roofG.position.y = h; g.add(roofG);
  const fluff = [];
  if (kind === 'cotton') {
    const cm = mat('#ffb3d9', { roughness: 1, emissive: '#ff9ccc', emissiveIntensity: 0.18 }), cm2 = mat('#ffd1ea', { roughness: 1, emissive: '#ffc2e2', emissiveIntensity: 0.18 });
    for (let i = 0; i < 26; i++) { const a = R() * 7, rr = R() * w * 0.42, y = 1 + R() * 3.2 - rr * 0.18; const s = mesh(sphere(1.7 + R() * 1.4, 16, 12), i % 3 ? cm : cm2);
      s.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); roofG.add(s); fluff.push({ m: s, s: s.scale.x, p: s.position.clone() }); }
  } else {
    const rm = new THREE.MeshStandardMaterial({ map: tex('su' + roof, () => sugarTex(roof)), roughness: 0.55 });
    const dome = mesh(new THREE.SphereGeometry(w * 0.66, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), rm); dome.scale.y = 0.85; roofG.add(dome);
    const rim = mesh(torus(w * 0.64, 0.42, 12, 48), rm); rim.rotation.x = Math.PI / 2; rim.position.y = 0.2; roofG.add(rim);
    const top = mesh(sphere(0.9, 16, 10), mat('#ffffff', { roughness: 0.3 })); top.position.y = w * 0.66 * 0.85 + 0.5; roofG.add(top);
  }
  // syrup puddle for melting
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: kind === 'cotton' ? '#ff9ccc' : roof, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.92 }));
  puddle.rotation.x = -Math.PI / 2; puddle.position.y = 0.04; puddle.scale.setScalar(0.01); puddle.receiveShadow = true; g.add(puddle);
  const brown = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.12, transparent: true, opacity: 0.95 }));
  brown.rotation.x = -Math.PI / 2; brown.position.y = 0.03; brown.scale.setScalar(0.01); g.add(brown);
  g.userData = { walls, roofG, fluff, puddle, brown, door: doorMesh, doorPivot, h, w, d, kind,
    // k: 0 solid → 1 soup. Walls sag from the base, the roof slumps and spreads, syrup spreads.
    melt(k) { k = clamp(k); const s = 1 - 0.9 * k; walls.scale.set(1 + 0.25 * k, Math.max(0.04, s), 1 + 0.25 * k);
      roofG.position.y = h * Math.max(0.04, s); roofG.scale.set(1 + 0.4 * k, Math.max(0.05, 1 - 0.85 * k), 1 + 0.4 * k);
      puddle.scale.setScalar(0.01 + 8.5 * k); brown.scale.setScalar(0.01 + 7.4 * k); g.visible = true; },
    dissolve(k) { k = clamp(k); for (const f of fluff) { f.m.scale.setScalar(f.s * Math.max(0.001, 1 - k * (0.8 + 0.4 * Math.sin(f.p.x * 3)))); f.m.position.set(f.p.x, f.p.y - k * 1.6, f.p.z); f.m.visible = k < 0.999; }
      puddle.scale.setScalar(0.01 + 6 * k); },
  };
  return g;
}

// the giant broccoli house (door faces +z)
export function broccoliHouse() {
  const g = new THREE.Group();
  const sm = new THREE.MeshStandardMaterial({ map: tex('stalk', stalkTex), roughness: 0.75 });
  const stalk = mesh(new THREE.CylinderGeometry(4.3, 5.0, 10, 40), sm); stalk.position.y = 5; g.add(stalk);
  const branches = new THREE.Group(); g.add(branches);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; const b = mesh(new THREE.CylinderGeometry(1.3, 2.0, 6, 16), sm);
    b.position.set(Math.cos(a) * 3.2, 11.5, Math.sin(a) * 3.2); b.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55); branches.add(b); }
  const crown = new THREE.Group(); g.add(crown);
  const fm = [0.9, 1.0, 1.12].map((k) => { const m = new THREE.MeshStandardMaterial({ map: tex('floret', floretTex), roughness: 0.9 }); m.color.setScalar(k); return m; });
  const R = rng(41), florets = [];
  for (let i = 0; i < 46; i++) { const u = R(), v = R(); const th = u * Math.PI * 2, ph = Math.acos(1 - v * 1.15) * 0.98;
    const rr = 7.4, p = V3(Math.sin(ph) * Math.cos(th) * rr, 15.2 + Math.cos(ph) * rr * 0.72, Math.sin(ph) * Math.sin(th) * rr);
    const s = mesh(sphere(2.3 + R() * 1.4, 18, 14), fm[i % 3]); s.position.copy(p); s.rotation.set(R() * 3, R() * 3, 0); crown.add(s); florets.push(s); }
  const core = mesh(sphere(7.2, 32, 20), fm[0]); core.position.y = 14.8; core.scale.y = 0.72; crown.add(core);
  // wooden door + round windows + a doorstep
  const wood = new THREE.MeshStandardMaterial({ map: tex('wood', woodTex), roughness: 0.7 });
  const doorG = new THREE.Group(); doorG.position.set(0, 0, 4.72); g.add(doorG);
  const dframe = mesh(rbox(3.6, 6.3, 0.5, 0.25), mat('#5f8f3a')); dframe.position.y = 3.15; doorG.add(dframe);
  const dpiv = new THREE.Group(); dpiv.position.set(-1.4, 0, 0.3); doorG.add(dpiv);
  const door = mesh(rbox(2.8, 5.7, 0.25, 0.2), wood); door.position.set(1.4, 2.95, 0); dpiv.add(door);
  const knob = mesh(sphere(0.18, 10, 8), mat('#ffd54a', { roughness: 0.3, metalness: 0.4 })); knob.position.set(2.5, 2.9, 0.2); dpiv.add(knob);
  const step = mesh(rbox(5, 0.4, 2.2, 0.15), mat('#cfc3a8')); step.position.set(0, 0.2, 5.7); g.add(step);
  const glassM = mat('#fff3c4', { roughness: 0.2, emissive: '#ffe08a', emissiveIntensity: 0.0 });
  const windows = [];
  for (const [a, y] of [[-0.62, 6.6], [0.62, 6.6]]) { const wg = new THREE.Group(); wg.position.set(Math.sin(a) * 4.45, y, Math.cos(a) * 4.45); wg.rotation.y = a; g.add(wg);
    const fr = mesh(torus(1.35, 0.24, 10, 32), mat('#5f8f3a')); wg.add(fr);
    const gl = mesh(cyl(1.3, 1.3, 0.2, 32), glassM); gl.rotation.x = Math.PI / 2; wg.add(gl);
    const bar = mesh(box(0.16, 2.6, 0.3), mat('#5f8f3a')); wg.add(bar); windows.push(wg); }
  const sill = new THREE.Group(); g.add(sill);
  // the stump left after the town ate the house
  const stump = new THREE.Group(); stump.visible = false; g.add(stump);
  const st = mesh(new THREE.CylinderGeometry(4.3, 5.0, 1.6, 40), sm); st.position.y = 0.8; stump.add(st);
  const top = mesh(new THREE.CylinderGeometry(4.3, 4.3, 0.1, 40), mat('#d9efb0')); top.position.y = 1.62; stump.add(top);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 7; const bite = mesh(sphere(0.9, 10, 8), mat('#d9efb0')); bite.position.set(Math.cos(a) * 4.4, 1.6, Math.sin(a) * 4.4); bite.scale.set(1, 0.5, 1); stump.add(bite); }
  g.userData = { stalk, branches, crown, florets, doorG, door: dpiv, windows, glass: glassM, stump,
    eaten(on) { stalk.visible = branches.visible = crown.visible = doorG.visible = !on; windows.forEach((w) => { w.visible = !on; }); stump.visible = on; },
    lights(k) { glassM.emissiveIntensity = k; } };
  return g;
}

// a giant toothbrush (dentist prop), bristles at +y
export function toothbrush(s = 1) {
  const g = new THREE.Group();
  const h = mesh(rbox(0.5, 4.2, 0.36, 0.16), mat('#4fd1c5', { roughness: 0.3 })); h.position.y = 2.1; g.add(h);
  const neck = mesh(rbox(0.36, 0.9, 0.3, 0.12), mat('#4fd1c5', { roughness: 0.3 })); neck.position.y = 4.6; g.add(neck);
  const head = mesh(rbox(0.5, 1.4, 0.3, 0.12), mat('#4fd1c5', { roughness: 0.3 })); head.position.y = 5.6; g.add(head);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const b = mesh(box(0.14, 0.14, 0.5), mat(i % 2 ? '#ffffff' : '#7fe6ff')); b.position.set(-0.13 + j * 0.26, 5.05 + i * 0.27, 0.36); g.add(b); }
  g.scale.setScalar(s); return g;
}

// dentist head mirror on a band
export function headMirror(ch) {
  const g = new THREE.Group(); const band = mesh(torus(0.78, 0.07, 8, 32), mat('#2b2b2b')); band.rotation.x = Math.PI / 2; g.add(band);
  const m = mesh(cyl(0.32, 0.32, 0.06, 24), mat('#dfe7ef', { roughness: 0.1, metalness: 0.9 })); m.rotation.x = Math.PI / 2 - 0.4; m.position.set(0, 0.32, 0.72); g.add(m);
  const rim = mesh(torus(0.32, 0.05, 8, 24), mat('#9aa0a6')); rim.rotation.x = -0.4; rim.position.copy(m.position); g.add(rim);
  g.position.set(0, 0.62, 0); ch.headMesh.add(g); return g;
}

// sky clouds: cotton-candy puffs
function cloud(R, cols) {
  const g = new THREE.Group(); const n = 5 + Math.floor(R() * 4);
  for (let i = 0; i < n; i++) { const s = mesh(sphere(3 + R() * 3, 16, 12), mat(cols[i % cols.length], { roughness: 1, emissive: cols[i % cols.length], emissiveIntensity: 0.35 }), { cast: false, receive: false });
    s.position.set((i - n / 2) * 3.6 + R() * 2, R() * 2.5, R() * 3); g.add(s); }
  return g;
}

// ------------------------------------------------------------------ rain
export class Rain {
  constructor(n = 3200) {
    this.n = n; const R = rng(77); this.base = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { this.base[i * 4] = (R() - 0.5) * 60; this.base[i * 4 + 1] = R() * 40; this.base[i * 4 + 2] = (R() - 0.5) * 60; this.base[i * 4 + 3] = R(); }
    const geo = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 6); geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#dbe8ff', transparent: true, opacity: 0.55, depthWrite: false }));
    this.lines.frustumCulled = false; this.lines.visible = false;
  }
  update(t, c, k = 1) {
    this.lines.visible = k > 0.01; if (!this.lines.visible) return;
    const H = 40, b = this.base, p = this.pos, cnt = Math.floor(this.n * clamp(k));
    for (let i = 0; i < this.n; i++) { const o = i * 6;
      if (i >= cnt) { p[o + 1] = p[o + 4] = -999; continue; }
      let y = (b[i * 4 + 1] - t * 34 * (0.85 + b[i * 4 + 3] * 0.3)) % H; if (y < 0) y += H;
      const x = c.x + b[i * 4], z = c.z + b[i * 4 + 2];
      p[o] = x; p[o + 1] = y - 4 + c.y * 0; p[o + 2] = z; p[o + 3] = x + 0.12; p[o + 4] = y - 4 + 1.1; p[o + 5] = z; }
    this.lines.geometry.attributes.position.needsUpdate = true;
  }
}

// ------------------------------------------------------------------ the world
export function candyWorld(E) {
  const root = new THREE.Group(); root.name = 'candy'; E.scene.add(root);
  const R = rng(9);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: sprinkleGrass(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const road = mesh(new THREE.PlaneGeometry(10, 140), new THREE.MeshStandardMaterial({ map: roadTex(), roughness: 0.7 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 0); root.add(road);
  for (const s of [-1, 1]) { const curb = mesh(box(0.6, 0.3, 140), mat('#ffffff', { roughness: 0.4 })); curb.position.set(s * 5.3, 0.15, 0); root.add(curb); }
  // houses
  const houses = {};
  const mk = (key, p, ry, o) => { const h = candyHouse(o); h.position.copy(p); h.rotation.y = ry; root.add(h); houses[key] = h; return h; };
  mk('zoe', CANDY.ZOE, -Math.PI / 2, { roof: '#ff9ccc', kind: 'cotton', wall: '#e0a970' });
  mk('liam', CANDY.LIAM, -Math.PI / 2, { roof: '#4fd1c5', door: 'cookie', wall: '#c98a4b' });
  CANDY.OTHERS.forEach(([x, z], i) => mk('h' + i, V3(x, 0, z), x < 0 ? Math.PI / 2 : -Math.PI / 2, { roof: ROOF_COLORS[i % ROOF_COLORS.length], wall: ['#c98a4b', '#d99a5b', '#b97a3f'][i % 3] }));
  const broc = broccoliHouse(); broc.position.copy(CANDY.HUSS); broc.rotation.y = Math.PI / 2; root.add(broc);
  // lollipop trees + cane fences
  const trees = [];
  const TC = [['#ff5fa2', '#ffffff'], ['#4fd1c5', '#ffffff'], ['#ffd54a', '#ff8a3d'], ['#a66bff', '#ffffff'], ['#ff6b6b', '#ffd54a']];
  for (let z = -50; z <= 50; z += 10) for (const s of [-1, 1]) { if (Math.abs(z) % 20 === 0) continue; const c = TC[(Math.abs(z) / 10 + (s > 0 ? 1 : 0)) % TC.length];
    const t = lollipopTree(c[0], c[1], 6.5 + R() * 2.5, 2.2 + R() * 0.8); t.position.set(s * 7.6, 0, z); t.userData.disc.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; root.add(t); trees.push(t); }
  for (const z of [-30, -10, 10, 30]) for (const sd of [-1, 1]) { const f = caneFence(8, 1.6); f.position.set(sd < 0 ? -20.5 : 9.3, 0, z); root.add(f); }
  const hyd = hydrant(); hyd.position.copy(CANDY.HYDRANT); hyd.rotation.y = -Math.PI / 2; root.add(hyd);
  // candy hills + a peppermint mountain far away
  const hillC = ['#ffb3d9', '#b8f0d0', '#ffe6a6', '#d9c2ff'];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 230 + R() * 120; const hl = mesh(sphere(40 + R() * 40, 24, 12), mat(hillC[i % 4], { roughness: 1 }), { cast: false });
    hl.scale.y = 0.45; hl.position.set(Math.cos(a) * r, -6, Math.sin(a) * r); root.add(hl); }
  const mtn = new THREE.Mesh(new THREE.ConeGeometry(90, 150, 40), new THREE.MeshStandardMaterial({ map: tex('cane', caneTex), roughness: 0.4 })); mtn.position.set(-120, 60, -420); root.add(mtn);
  // sky clouds follow the camera (parallax-free backdrop)
  const sky = new THREE.Group(); root.add(sky);
  const clouds = []; for (let i = 0; i < 9; i++) { const c = cloud(R, ['#ffffff', '#ffe3f1', '#ffd1ea']); const a = i / 9 * Math.PI * 2; c.position.set(Math.cos(a) * 190, 62 + R() * 30, Math.sin(a) * 190); c.lookAt(0, c.position.y, 0); c.scale.setScalar(2.2); sky.add(c); clouds.push(c); }
  const storm = new THREE.Group(); storm.visible = false; root.add(storm);
  for (let i = 0; i < 12; i++) { const c = cloud(R, ['#7d8597', '#8e96a8', '#6b7385']); const a = i / 12 * Math.PI * 2; c.position.set(Math.cos(a) * 120, 46 + R() * 12, Math.sin(a) * 120); c.lookAt(0, c.position.y, 0); c.scale.setScalar(3.2); storm.add(c); }
  const rain = new Rain(); root.add(rain.lines);

  // ---- weather studio
  const S = CANDY.STUDIO, studio = new THREE.Group(); studio.position.copy(S); root.add(studio);
  const sfloor = mesh(box(40, 0.2, 30), mat('#1b2440', { roughness: 0.5 })); sfloor.position.y = 0.1; studio.add(sfloor);
  const swall = mesh(box(40, 22, 0.4), mat('#24305a')); swall.position.set(0, 11, -8); studio.add(swall);
  const screenFrame = mesh(rbox(17.6, 11.2, 0.5, 0.3), mat('#0d1226')); screenFrame.position.set(0, 9.6, -7.6); studio.add(screenFrame);
  const sunT = weatherTex('sun'), rainT = weatherTex('rain');
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(16.8, 10.5), new THREE.MeshBasicMaterial({ map: sunT })); screen.position.set(0, 9.6, -7.3); studio.add(screen);
  const desk = mesh(rbox(9, 3.2, 2.6, 0.3), mat('#ff5fa2', { roughness: 0.4 })); desk.position.set(6.5, 1.6, 0.5); studio.add(desk);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.6), new THREE.MeshBasicMaterial({ map: labelTex('CANDY NEWS 7', { w: 1024, h: 216, bg: '#ffffff', fg: '#ff3b8a', radius: 40 }) })); logo.position.set(6.5, 1.8, 1.82); studio.add(logo);
  for (const x of [-16, 16]) { const l = mesh(rbox(1.6, 1.2, 1.2, 0.2), mat('#111')); l.position.set(x, 18, 6); studio.add(l); const gl = mesh(sphere(0.5, 10, 8), basic('#fff6d8')); gl.position.set(x, 18, 6.7); studio.add(gl); }

  // ---- inside the broccoli house (night)
  const Rm = CANDY.ROOM, room = new THREE.Group(); room.position.copy(Rm); root.add(room);
  const wallM = new THREE.MeshStandardMaterial({ map: tex('bw', brocWallTex), roughness: 0.85, side: THREE.BackSide });
  const shell = mesh(new THREE.CylinderGeometry(13, 13, 11, 48, 1, true), wallM); shell.position.y = 5.5; room.add(shell);
  const rfloor = mesh(new THREE.CircleGeometry(13, 48), new THREE.MeshStandardMaterial({ map: tex('wood', woodTex), roughness: 0.7 })); rfloor.rotation.x = -Math.PI / 2; rfloor.position.y = 0.02; room.add(rfloor);
  const ceil = mesh(new THREE.CircleGeometry(13, 48), new THREE.MeshStandardMaterial({ map: tex('floret', floretTex), roughness: 0.9, side: THREE.DoubleSide })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 11; room.add(ceil);
  const rwin = new THREE.Group(); rwin.position.set(0, 6.2, -12.6); room.add(rwin);
  const rwf = mesh(torus(2.2, 0.3, 10, 32), mat('#5f8f3a')); rwin.add(rwf);
  const rwg = new THREE.Mesh(new THREE.CircleGeometry(2.1, 32), new THREE.MeshBasicMaterial({ color: '#1a2347' })); rwg.position.z = -0.05; rwin.add(rwg);
  const lamp = mesh(sphere(0.6, 14, 10), basic('#ffd98a')); lamp.position.set(5, 9.4, -6); room.add(lamp);

  const api = { root, sky, houses, broc, trees, hydrant: hyd, rain, storm, clouds, studio, screen, room, rwin,
    weather(mode) { screen.material.map = mode === 'rain' ? rainT : sunT; screen.material.needsUpdate = true; },
    // 'sun' (sunny candy town) | 'storm' (grey clouds, rain on)
    setStorm(on) { storm.visible = on; sky.visible = !on; },
    meltAll(k, except = []) { for (const [key, h] of Object.entries(houses)) { if (except.includes(key)) continue; h.userData.kind === 'cotton' ? (h.userData.dissolve(k * 1.6), h.userData.melt(Math.max(0, k * 1.2 - 0.2))) : h.userData.melt(k); }
      trees.forEach((t, i) => { const s = clamp(k * 1.3 - (i % 3) * 0.1); t.rotation.z = (i % 2 ? 1 : -1) * s * 0.5; t.userData.disc.scale.setScalar(Math.max(0.05, 1 - s * 0.7)); t.scale.y = 1 - s * 0.45; }); },
    reset() { for (const h of Object.values(houses)) { h.userData.melt(0); if (h.userData.kind === 'cotton') h.userData.dissolve(0); }
      trees.forEach((t) => { t.rotation.z = 0; t.userData.disc.scale.setScalar(1); t.scale.y = 1; }); broc.userData.eaten(false); broc.userData.lights(0); },
    tick(E, t) { sky.position.set(E.camera.position.x, 0, E.camera.position.z); storm.position.set(E.camera.position.x, 0, E.camera.position.z);
      rain.update(t, E.rainCenter || E.camera.position, E.rainK || 0); },
  };
  return api;
}
