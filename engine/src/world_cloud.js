// SUNNY HILLS: a white-washed seaside town where every kid owns a pet cloud. Huss's cloud is grey and rains
// (only on him). Street of stucco houses with blue domes / terracotta roofs, palms, the sea; a school with a
// photo corner, a library and a cafeteria; a heat-wave kit (sun in shades, giant thermometer, ice-cream truck);
// pet clouds with faces, rain and lightning; baby clouds; night sky.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, canvasTex, labelTex, roundRect, rng, clamp, lerp } from './lib.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const SUNNY = {
  HUSS: V3(-14, 0, 0),                      // Huss's house (door faces +x, the road)
  MAYA: V3(14, 0, 0), THEO: V3(14, 0, 20),
  OTHERS: [[-14, 20], [-14, -20], [14, -20], [-14, 40], [14, 40], [-14, -40], [14, -40]],
  THERMO: V3(6.6, 0, -6),                   // giant thermometer on the sidewalk
  TRUCK: V3(-2.6, 0, 16),                   // ice-cream truck parked on the road
  PHOTO: V3(600, 0, 0), LIB: V3(600, 0, 80), CAF: V3(600, 0, 160),
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());

// ------------------------------------------------------------------ textures
const stuccoTex = (base) => canvasTex(256, 256, (x) => {
  const R = rng(base.charCodeAt(1) * 7); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '160,140,110'},${0.04 + R() * 0.07})`; const s = 2 + R() * 7; x.fillRect(R() * 256, R() * 256, s, s); }
}, { repeat: [2, 2] });
const cobbleTex = () => canvasTex(512, 512, (x) => {
  const R = rng(5); x.fillStyle = '#8f8276'; x.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let c = 0; c < 10; c++) { const w = 46 + R() * 10, h = 28, ox = (row % 2) * 26;
    const g = 150 + R() * 50; x.fillStyle = `rgb(${g + 18},${g + 6},${g - 12})`; roundRect(x, c * 52 + ox - 20 + R() * 3, row * 32 + 2, w, h, 8); x.fill(); }
}, { repeat: [2, 14] });
const tileTex = (a, b, n = 8) => canvasTex(256, 256, (x) => { const s = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); }
  x.strokeStyle = 'rgba(0,0,0,0.08)'; x.lineWidth = 2; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(256, i * s); x.stroke(); } }, { repeat: [12, 12] });
const sandTex = () => canvasTex(256, 256, (x) => { const R = rng(3); x.fillStyle = '#e9dcb5'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,250,230' : '190,170,120'},${0.15 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 2); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(120,170,80,${0.25 + R() * 0.2})`; x.beginPath(); x.arc(R() * 256, R() * 256, 3 + R() * 7, 0, 7); x.fill(); } }, { repeat: [90, 90] });
const tilesRoof = () => canvasTex(256, 256, (x) => { x.fillStyle = '#c8602f'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { x.fillStyle = (r + c) % 3 ? '#d9733f' : '#b9552a'; x.beginPath(); x.arc(c * 32 + (r % 2) * 16 + 16, r * 32 + 32, 16, Math.PI, 0); x.fill(); } }, { repeat: [2, 2] });
// the sun, wearing sunglasses (heat wave)
export const sunTex = (shades = true) => canvasTex(512, 512, (x) => {
  x.translate(256, 256); x.fillStyle = '#ffd23a';
  for (let i = 0; i < 14; i++) { x.save(); x.rotate(i / 14 * Math.PI * 2); x.beginPath(); x.moveTo(-26, -150); x.lineTo(0, -246); x.lineTo(26, -150); x.fill(); x.restore(); }
  const g = x.createRadialGradient(-40, -40, 20, 0, 0, 160); g.addColorStop(0, '#fff3a6'); g.addColorStop(1, '#ffb81c'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,120,80,0.45)'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 86, 40, 26, 0, 7); x.fill(); }
  if (shades) { x.fillStyle = '#141414'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 56, -26, 50, 34, 0, 0, 7); x.fill(); }
    x.fillRect(-20, -40, 40, 12); x.strokeStyle = '#141414'; x.lineWidth = 10; x.beginPath(); x.moveTo(-104, -30); x.lineTo(-146, -46); x.moveTo(104, -30); x.lineTo(146, -46); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 56 - 18, -38, 12, 7, -0.4, 0, 7); x.fill(); } }
  x.strokeStyle = '#7a3b10'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.arc(14, 46, 52, 0.25, 1.35); x.stroke();
});
const moonTex = () => canvasTex(256, 256, (x) => { const g = x.createRadialGradient(110, 110, 10, 128, 128, 120); g.addColorStop(0, '#fffbe6'); g.addColorStop(1, '#e8dfb8');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.fill(); x.fillStyle = 'rgba(180,170,130,0.35)'; for (const [a, b, r] of [[90, 150, 20], [160, 100, 14], [140, 170, 10], [80, 90, 9]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } });
const backdropTex = () => canvasTex(512, 512, (x) => { const g = x.createRadialGradient(256, 220, 30, 256, 256, 380); g.addColorStop(0, '#8fb6e8'); g.addColorStop(1, '#2f4f8a'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const R = rng(11); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${R() * 0.06})`; x.beginPath(); x.arc(R() * 512, R() * 512, 10 + R() * 40, 0, 7); x.fill(); } });
const menuTex = () => canvasTex(512, 256, (x) => { x.fillStyle = '#20302a'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#c9a26b'; x.lineWidth = 14; x.strokeRect(7, 7, 498, 242);
  x.fillStyle = '#f4f1e8'; x.font = '900 58px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.fillText("TODAY'S LUNCH", 256, 96); x.font = '800 70px "TikTok Sans", sans-serif'; x.fillStyle = '#ffd54a'; x.fillText('SOUP', 256, 190); });
const thermoTex = () => canvasTex(128, 512, (x) => { x.fillStyle = '#ffffff'; roundRect(x, 4, 4, 120, 504, 40); x.fill(); x.fillStyle = '#1b1b2a'; x.font = '800 22px "TikTok Sans", sans-serif'; x.textAlign = 'left';
  for (let i = 0; i <= 12; i++) { const y = 430 - i * 30; x.fillRect(64, y, i % 2 ? 14 : 24, 4); if (i % 2 === 0) x.fillText(String(i * 10), 92, y + 8); } x.font = '900 30px "TikTok Sans", sans-serif'; x.fillText('°F', 14, 40); });

// ------------------------------------------------------------------ pet clouds
// faces drawn on a canvas; lids are painted in the cloud's own colour
const _faces = {};
export function faceTex(kind, col = '#ffffff') {
  const k = kind + col; if (_faces[k]) return _faces[k];
  const t = canvasTex(256, 128, (x) => {
    x.lineCap = 'round'; x.lineJoin = 'round'; const ink = '#1d1d2b';
    const eye = (cx, cy, rx = 15, ry = 21) => { x.fillStyle = ink; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx - 5, cy - 8, 5.5, 0, 7); x.fill(); };
    const lid = (cx, cy, k2 = 0.5, tilt = 0) => { x.fillStyle = col; x.save(); x.translate(cx, cy); x.rotate(tilt); x.fillRect(-24, -30, 48, 30 * k2 * 2 - 6); x.restore(); };
    const cheeks = () => { x.fillStyle = 'rgba(255,120,150,0.45)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 66, 82, 16, 10, 0, 0, 7); x.fill(); } };
    const heart = (cx, cy, s) => { x.fillStyle = '#ff3b6b'; x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.6, cy - s * 0.2, cx - s * 0.7, cy - s * 1.3, cx, cy - s * 0.45); x.bezierCurveTo(cx + s * 0.7, cy - s * 1.3, cx + s * 1.6, cy - s * 0.2, cx, cy + s * 0.9); x.fill(); };
    x.strokeStyle = ink; x.lineWidth = 7;
    if (kind === 'happy') { eye(98, 52); eye(158, 52); cheeks(); x.beginPath(); x.arc(128, 74, 20, 0.2, Math.PI - 0.2); x.stroke(); }
    else if (kind === 'grumpy') { eye(98, 56); eye(158, 56); lid(98, 56, 0.55, 0.18); lid(158, 56, 0.55, -0.18); x.beginPath(); x.moveTo(112, 96); x.lineTo(144, 94); x.stroke(); }
    else if (kind === 'sad') { eye(98, 56, 14, 18); eye(158, 56, 14, 18); lid(98, 56, 0.35, -0.4); lid(158, 56, 0.35, 0.4); x.beginPath(); x.arc(128, 108, 18, Math.PI + 0.35, -0.35); x.stroke();
      x.fillStyle = '#6fc3ff'; x.beginPath(); x.moveTo(166, 74); x.quadraticCurveTo(176, 92, 166, 98); x.quadraticCurveTo(156, 92, 166, 74); x.fill(); }
    else if (kind === 'shock') { eye(96, 50, 17, 25); eye(160, 50, 17, 25); x.fillStyle = ink; x.beginPath(); x.ellipse(128, 98, 12, 16, 0, 0, 7); x.fill(); }
    else if (kind === 'love') { heart(98, 52, 22); heart(158, 52, 22); cheeks(); x.beginPath(); x.arc(128, 76, 18, 0.2, Math.PI - 0.2); x.stroke(); }
    else if (kind === 'smirk') { eye(98, 56); eye(158, 56); lid(98, 56, 0.5, 0); lid(158, 56, 0.5, 0); x.beginPath(); x.moveTo(110, 92); x.quadraticCurveTo(132, 98, 150, 82); x.stroke(); }
    else if (kind === 'strain') { x.beginPath(); x.moveTo(80, 40); x.lineTo(108, 54); x.lineTo(80, 66); x.moveTo(176, 40); x.lineTo(148, 54); x.lineTo(176, 66); x.stroke();
      x.fillStyle = '#ffffff'; x.strokeStyle = ink; x.lineWidth = 5; roundRect(x, 104, 80, 48, 22, 8); x.fill(); x.stroke(); x.beginPath(); for (let i = 1; i < 4; i++) { x.moveTo(104 + i * 12, 80); x.lineTo(104 + i * 12, 102); } x.stroke(); }
    else if (kind === 'sleep') { x.beginPath(); x.arc(98, 50, 14, 0.2, Math.PI - 0.2); x.stroke(); x.beginPath(); x.arc(158, 50, 14, 0.2, Math.PI - 0.2); x.stroke(); x.fillStyle = ink; x.beginPath(); x.ellipse(128, 92, 7, 9, 0, 0, 7); x.fill(); }
    else if (kind === 'angry') { eye(98, 58); eye(158, 58); lid(98, 58, 0.5, 0.45); lid(158, 58, 0.5, -0.45); x.beginPath(); x.arc(128, 110, 18, Math.PI + 0.35, -0.35); x.stroke(); }
    else if (kind === 'lashes') { eye(98, 54); eye(158, 54); x.lineWidth = 5; for (const cx of [98, 158]) for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(cx + i * 10, 32); x.lineTo(cx + i * 15, 20); x.stroke(); }
      cheeks(); x.lineWidth = 7; x.beginPath(); x.arc(128, 74, 16, 0.25, Math.PI - 0.25); x.stroke(); }
  });
  _faces[k] = t; return t;
}

const PUFF = [[0, 0.1, 0, 1.25], [1.15, -0.12, 0.05, 0.95], [-1.15, -0.08, 0, 1.0], [0.55, 0.62, -0.1, 0.9], [-0.6, 0.55, 0.05, 0.85], [1.95, -0.32, 0, 0.62], [-1.95, -0.28, 0.05, 0.66], [0, -0.3, 0.42, 0.92], [0.7, -0.35, -0.5, 0.8], [-0.7, -0.3, -0.45, 0.8]];
// a unicorn-shaped cloud: body, head (on +x), legs, tail
const UNI = [[0, 0.1, 0, 1.15], [0.9, 0.05, 0, 0.95], [-0.9, 0.0, 0, 0.95], [0, 0.35, 0.35, 0.8], [0, 0.3, -0.35, 0.8],
  [1.75, 0.95, 0, 0.62], [2.25, 0.78, 0, 0.42], [1.5, 0.5, 0, 0.5],
  [0.95, -0.95, 0.42, 0.32], [0.95, -0.95, -0.42, 0.32], [-0.95, -0.95, 0.42, 0.32], [-0.95, -0.95, -0.42, 0.32], [0.95, -0.55, 0.42, 0.36], [0.95, -0.55, -0.42, 0.36], [-0.95, -0.55, 0.42, 0.36], [-0.95, -0.55, -0.42, 0.36],
  [-1.85, 0.4, 0, 0.45], [-2.25, 0.15, 0, 0.36]];

export class PetCloud {
  constructor({ color = '#ffffff', size = 1, kind = 'puff', seed = 1, rainy = false, face = 'happy', rainN = 70 } = {}) {
    this.color = color; this.kind = kind;
    this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body);
    this.mat = new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: color, emissiveIntensity: rainy ? 0.05 : 0.2 });
    const R = rng(seed * 13 + 1), geos = [];
    for (const [x, y, z, r] of (kind === 'unicorn' ? UNI : PUFF)) { const s = new THREE.SphereGeometry(r * (0.94 + R() * 0.12), 18, 14); s.translate(x, y, z); geos.push(s); }
    this.puff = new THREE.Mesh(mergeGeometries(geos), this.mat); this.puff.castShadow = true; this.body.add(this.puff);
    // face: on the front (+z) of the body; the unicorn wears it on its head
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: faceTex(face, color), transparent: true, alphaTest: 0.05, depthWrite: false }));
    this.face.renderOrder = 2;
    if (kind === 'unicorn') { this.face.scale.setScalar(0.55); this.face.position.set(1.95, 0.95, 0.6); this.face.rotation.y = 0.35;
      const horn = mesh(cone(0.16, 0.9, 12), mat('#ffd54a', { roughness: 0.3, emissive: '#ffb81c', emissiveIntensity: 0.3 })); horn.position.set(2.05, 1.75, 0); horn.rotation.z = -0.45; this.body.add(horn);
      for (const z of [-0.22, 0.22]) { const ear = mesh(cone(0.12, 0.36, 8), this.mat); ear.position.set(1.62, 1.52, z); ear.rotation.z = 0.2; this.body.add(ear); }
      ['#ff6b9d', '#ffb347', '#ffe066', '#7ee081', '#6fb6ff', '#a66bff'].forEach((c, i) => { const m = mesh(sphere(0.2, 10, 8), mat(c, { roughness: 0.8, emissive: c, emissiveIntensity: 0.3 })); m.position.set(1.4 - i * 0.12, 1.35 - i * 0.16, -0.05); this.body.add(m); });
    } else this.face.position.set(0, 0.05, 1.37);
    this.body.add(this.face);
    // rain: short streaks falling from the underside to the ground (local units; set rainLen)
    this.rainN = rainN; this.rainLen = 6; const rp = new Float32Array(rainN * 6), rb = new Float32Array(rainN * 3);
    for (let i = 0; i < rainN; i++) { rb[i * 3] = (R() - 0.5) * 3.2; rb[i * 3 + 1] = R(); rb[i * 3 + 2] = (R() - 0.5) * 1.6; }
    this.rb = rb; const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#8fc4ff', transparent: true, opacity: 0.75, depthWrite: false })); this.rain.frustumCulled = false; this.rain.visible = false; this.g.add(this.rain);
    // lightning bolt (flat zigzag ribbon under the cloud)
    const sh = new THREE.Shape(); const pts = [[0, 0], [0.5, 0], [0.15, -1.1], [0.62, -1.1], [-0.25, -2.9], [0.0, -1.55], [-0.45, -1.55], [-0.15, 0]];
    sh.moveTo(pts[0][0], pts[0][1]); for (const [a, b] of pts.slice(1)) sh.lineTo(a, b);
    this.bolt = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#fff36b', side: THREE.DoubleSide })); this.bolt.position.set(0.2, -0.75, 0.3); this.bolt.visible = false; this.g.add(this.bolt);
    this.g.scale.setScalar(size); this.size = size;
  }
  expr(kind) { const m = faceTex(kind, this.color); if (this.face.material.map !== m) { this.face.material.map = m; this.face.material.needsUpdate = true; } }
  // k: rain density 0..1, len: drop distance in world units (cloud height above the ground)
  update(t, { rain = 0, len = null, bob = 0.12, speed = 1 } = {}) {
    this.body.position.y = Math.sin(t * 2.1 + this.size) * bob;
    const s = this.g.scale.x || 1; if (len != null) this.rainLen = len / s;
    this.rain.visible = rain > 0.01; if (!this.rain.visible) return;
    const p = this.rain.geometry.attributes.position.array, n = Math.floor(this.rainN * clamp(rain)), L = this.rainLen;
    for (let i = 0; i < this.rainN; i++) { const o = i * 6; if (i >= n) { p[o + 1] = p[o + 4] = 999; continue; }
      const u = (this.rb[i * 3 + 1] + t * 1.6 * speed * (6 / Math.max(2, L))) % 1, y = -0.7 - u * (L - 0.7), x = this.rb[i * 3], z = this.rb[i * 3 + 2];
      p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x; p[o + 4] = Math.min(-0.6, y + 0.55 / s * 1.4); p[o + 5] = z; }
    this.rain.geometry.attributes.position.needsUpdate = true;
  }
}

// a sky full of baby clouds (merged puffs; one face plane each; shared rain)
export class BabyClouds {
  constructor(n = 40, seed = 3) {
    this.g = new THREE.Group(); this.items = []; const R = rng(seed);
    const cols = ['#9aa3b5', '#b7bfcd', '#ffd1ea', '#a7b0c2'];
    const geo = (() => { const gs = []; for (const [x, y, z, r] of [[0, 0, 0, 0.62], [0.55, -0.08, 0.05, 0.46], [-0.55, -0.06, 0, 0.48], [0.25, 0.33, 0, 0.42], [-0.25, 0.3, 0.05, 0.4]]) { const s = new THREE.SphereGeometry(r, 14, 10); s.translate(x, y, z); gs.push(s); } return mergeGeometries(gs); })();
    const mats = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, emissive: c, emissiveIntensity: 0.15 }));
    for (let i = 0; i < n; i++) { const c = new THREE.Group(); const k = i % cols.length;
      const m = new THREE.Mesh(geo, mats[k]); c.add(m);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: faceTex(['happy', 'grumpy', 'love', 'smirk'][i % 4], cols[k]), transparent: true, alphaTest: 0.05, depthWrite: false })); f.position.set(0, 0, 0.66); f.renderOrder = 2; c.add(f);
      c.userData = { ph: R() * 6, sp: 0.6 + R() * 0.8 }; this.g.add(c); this.items.push(c); }
    const N = n * 10; this.rp = new Float32Array(N * 6); this.rb = new Float32Array(N * 3); for (let i = 0; i < N; i++) { this.rb[i * 3] = (R() - 0.5) * 1.3; this.rb[i * 3 + 1] = R(); this.rb[i * 3 + 2] = (R() - 0.5) * 0.6; }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(this.rp, 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#8fc4ff', transparent: true, opacity: 0.7, depthWrite: false })); this.rain.frustumCulled = false; this.g.add(this.rain);
  }
  // place: (i) -> {x,y,z,s} ; rain: 0..1 ; cam: face the camera
  update(t, place, rain = 1, cam = null) {
    const p = this.rp; let o = 0;
    this.items.forEach((c, i) => { const q = place(i); if (!q) { c.visible = false; for (let j = 0; j < 10; j++) { p[o + 1] = p[o + 4] = 999; o += 6; } return; }
      c.visible = true; c.position.set(q.x, q.y + Math.sin(t * 2 + c.userData.ph) * 0.15, q.z); c.scale.setScalar(q.s || 1);
      if (cam) c.rotation.y = Math.atan2(cam.x - q.x, cam.z - q.z);
      const L = Math.max(0.5, q.y - 0.4 * (q.s || 1));
      for (let j = 0; j < 10; j++) { const b = (i * 10 + j) * 3; if (!(rain > 0) || j >= rain * 10) { p[o + 1] = p[o + 4] = 999; o += 6; continue; }
        const u = (this.rb[b + 1] + t * 1.7 * c.userData.sp) % 1, x = q.x + this.rb[b] * (q.s || 1), z = q.z + this.rb[b + 2] * (q.s || 1), y = q.y - 0.4 * (q.s || 1) - u * L;
        p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x; p[o + 4] = y + 0.5; p[o + 5] = z; o += 6; } });
    this.rain.geometry.attributes.position.needsUpdate = true;
  }
}

// ------------------------------------------------------------------ props
export function medHouse({ wall = '#f6f1e7', roof = 'dome', roofCol = '#2f6fd6', door = '#2f6fd6', shutter = '#2f6fd6', w = 10, h = 7.5, d = 10, seed = 1, flowers = true } = {}) {
  const g = new THREE.Group(); const R = rng(seed * 31);
  const wm = new THREE.MeshStandardMaterial({ map: tex('st' + wall, () => stuccoTex(wall)), roughness: 0.9 });
  const body = mesh(rbox(w, h, d, 0.45), wm); body.position.y = h / 2; g.add(body);
  const trimM = mat('#ffffff', { roughness: 0.6 });
  if (roof === 'dome') { const pm = mesh(rbox(w + 0.3, 0.5, d + 0.3, 0.2), trimM); pm.position.y = h + 0.1; g.add(pm);
    const drum = mesh(cyl(2.9, 2.9, 1.6, 32), wm); drum.position.set(-w * 0.12, h + 1.1, -d * 0.1); g.add(drum);
    const dome = mesh(new THREE.SphereGeometry(3.05, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(roofCol, { roughness: 0.35 })); dome.position.set(-w * 0.12, h + 1.85, -d * 0.1); g.add(dome);
    const cross = mesh(sphere(0.3, 10, 8), mat('#ffffff')); cross.position.set(-w * 0.12, h + 5.0, -d * 0.1); g.add(cross);
  } else if (roof === 'tile') { const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 3.6, 4, 1), new THREE.MeshStandardMaterial({ map: tex('roofT', tilesRoof), roughness: 0.75 })); rf.rotation.y = Math.PI / 4; rf.position.y = h + 1.8; rf.castShadow = true; g.add(rf);
  } else { const pm = mesh(rbox(w + 0.3, 0.9, d + 0.3, 0.25), trimM); pm.position.y = h + 0.3; g.add(pm); const rail = mesh(rbox(w * 0.6, 0.8, 0.2, 0.08), mat(roofCol)); rail.position.set(0, h + 1.2, d / 2 - 0.2); g.add(rail); }
  // door: arched, coloured, with a step
  const dm = mat(door, { roughness: 0.55 });
  const dr = mesh(rbox(2.4, 4.0, 0.3, 0.1), dm); dr.position.set(0, 2.0, d / 2 + 0.05); g.add(dr);
  const arch = mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.3, 24, 1, false, 0, Math.PI), dm); arch.rotation.set(Math.PI / 2, Math.PI / 2, 0); arch.rotation.order = 'YXZ'; arch.rotation.set(Math.PI / 2, 0, Math.PI / 2); arch.position.set(0, 4.0, d / 2 + 0.05); g.add(arch);
  const knob = mesh(sphere(0.14, 8, 6), mat('#ffd54a', { metalness: 0.5, roughness: 0.3 })); knob.position.set(0.8, 2.0, d / 2 + 0.25); g.add(knob);
  const step = mesh(rbox(3.6, 0.35, 1.4, 0.1), mat('#e3d8c2')); step.position.set(0, 0.17, d / 2 + 0.7); g.add(step);
  // windows with shutters
  const glass = mat('#27405e', { roughness: 0.15, emissive: '#ffcf7a', emissiveIntensity: 0 });
  const wins = [];
  for (const s of [-1, 1]) { const wy = 3.6; const gl = mesh(rbox(1.8, 2.0, 0.2, 0.08), glass); gl.position.set(s * 3.3, wy, d / 2 + 0.04); g.add(gl); wins.push(gl);
    const fr = mesh(rbox(2.2, 0.25, 0.5, 0.08), trimM); fr.position.set(s * 3.3, wy - 1.15, d / 2 + 0.2); g.add(fr);
    for (const q of [-1, 1]) { const sh = mesh(rbox(0.95, 2.2, 0.16, 0.06), mat(shutter)); sh.position.set(s * 3.3 + q * 1.45, wy, d / 2 + 0.12); sh.rotation.y = q * 0.35; g.add(sh); }
    if (flowers) { const box_ = mesh(rbox(2.0, 0.5, 0.6, 0.1), mat('#c8602f')); box_.position.set(s * 3.3, wy - 1.45, d / 2 + 0.45); g.add(box_);
      for (let i = 0; i < 5; i++) { const f = mesh(sphere(0.26, 8, 6), mat(['#ff4f9a', '#ff7aa8', '#ffffff', '#ff3b6b'][i % 4], { roughness: 0.8 })); f.position.set(s * 3.3 - 0.8 + i * 0.4, wy - 1.1 + R() * 0.15, d / 2 + 0.5); g.add(f); } } }
  // bougainvillea on one corner
  if (flowers) { const sd = R() < 0.5 ? -1 : 1; for (let i = 0; i < 14; i++) { const b = mesh(sphere(0.45 + R() * 0.35, 10, 8), mat(R() < 0.75 ? '#d6338a' : '#3f8f3a', { roughness: 0.9 }));
    b.position.set(sd * (w / 2 - 0.2), h - 0.6 - R() * 3.5, d / 2 - R() * 2.2); g.add(b); } }
  g.userData = { wins, glass, lights(k) { glass.emissiveIntensity = k; } };
  return g;
}
export function palm(h = 9, seed = 1) {
  const g = new THREE.Group(); const R = rng(seed * 17); const tm = mat('#a8794a', { roughness: 0.9 }), lm = mat('#3f9a4a', { roughness: 0.7 }), lm2 = mat('#57b85a', { roughness: 0.7 });
  let y = 0, x = 0; const bend = 0.04 + R() * 0.05;
  for (let i = 0; i < 8; i++) { const s = mesh(cyl(0.42 - i * 0.025, 0.5 - i * 0.025, h / 8 + 0.05, 10), tm); x += bend * i * 0.25; s.position.set(x, y + h / 16, 0); s.rotation.z = -bend * i * 0.5; g.add(s); y += h / 8; }
  const top = new THREE.Group(); top.position.set(x, y, 0); g.add(top);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + R() * 0.3; const leaf = new THREE.Group(); leaf.rotation.y = a; top.add(leaf);
    for (let j = 0; j < 4; j++) { const seg = mesh(rbox(1.3, 0.12, 0.7 - j * 0.12, 0.05), j % 2 ? lm : lm2); seg.position.set(0.7 + j * 1.15, -j * j * 0.16, 0); seg.rotation.z = -0.12 - j * 0.16; leaf.add(seg); } }
  for (let i = 0; i < 3; i++) { const c = mesh(sphere(0.3, 8, 6), mat('#6b4423')); c.position.set(Math.cos(i * 2.1) * 0.4, -0.35, Math.sin(i * 2.1) * 0.4); top.add(c); }
  g.userData.top = top; return g;
}
export function umbrella(col = '#ff5fa2') {
  const g = new THREE.Group(); const c = mesh(new THREE.ConeGeometry(1.7, 0.75, 8, 1, true), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, side: THREE.DoubleSide })); c.position.y = 2.2; g.add(c);
  const tip = mesh(sphere(0.08, 6, 5), mat('#333')); tip.position.y = 2.62; g.add(tip);
  const pole = mesh(cyl(0.05, 0.05, 2.3, 6), mat('#333')); pole.position.y = 1.1; g.add(pole);
  const hk = mesh(torus(0.18, 0.05, 6, 10, Math.PI), mat('#333')); hk.position.set(0.18, -0.02, 0); hk.rotation.z = Math.PI; g.add(hk);
  return g;
}
export function stroller() {
  const g = new THREE.Group(); const bm = mat('#9ad7ff', { roughness: 0.5 });
  const tub = mesh(rbox(1.5, 1.0, 2.2, 0.4), bm); tub.position.y = 1.4; g.add(tub);
  const hood = mesh(new THREE.SphereGeometry(1.0, 20, 10, 0, Math.PI, 0, Math.PI / 2), mat('#4fa3e0', { side: THREE.DoubleSide })); hood.rotation.y = Math.PI / 2; hood.scale.set(1, 1, 0.8); hood.position.set(0, 1.85, -0.8); g.add(hood);
  for (const [x, z] of [[-0.75, -0.8], [0.75, -0.8], [-0.75, 0.8], [0.75, 0.8]]) { const w = mesh(torus(0.32, 0.09, 8, 16), mat('#333')); w.rotation.y = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); }
  const h = mesh(cyl(0.06, 0.06, 1.6, 6), mat('#555')); h.rotation.x = 0.5; h.position.set(0, 2.1, -1.4); g.add(h); const bar = mesh(cyl(0.07, 0.07, 1.3, 6), mat('#555')); bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.75, -1.75); g.add(bar);
  return g;
}
export function thermometer() {
  const g = new THREE.Group(); const board = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 8.8), new THREE.MeshStandardMaterial({ map: tex('thermo', thermoTex), roughness: 0.5, transparent: true }));
  board.position.y = 5.2; g.add(board); const back = mesh(rbox(2.3, 8.9, 0.2, 0.3), mat('#e9e4da')); back.position.set(0, 5.2, -0.12); g.add(back);
  const pole = mesh(cyl(0.16, 0.16, 1.2, 8), mat('#888')); pole.position.y = 0.6; g.add(pole);
  const tube = mesh(cyl(0.22, 0.22, 7.0, 12), mat('#ffffff', { transparent: true, opacity: 0.45, roughness: 0.1 })); tube.position.set(-0.3, 5.3, 0.25); g.add(tube);
  const bulb = mesh(sphere(0.48, 16, 12), mat('#ff2d2d', { roughness: 0.3, emissive: '#ff2d2d', emissiveIntensity: 0.25 })); bulb.position.set(-0.3, 1.6, 0.25); g.add(bulb);
  const col = mesh(cyl(0.15, 0.15, 1, 12), mat('#ff2d2d', { roughness: 0.3, emissive: '#ff2d2d', emissiveIntensity: 0.25 })); col.position.set(-0.3, 1.8, 0.25); g.add(col);
  const cap = mesh(sphere(0.26, 10, 8), mat('#cccccc', { metalness: 0.6, roughness: 0.3 })); cap.position.set(-0.3, 8.9, 0.25); g.add(cap);
  g.userData = { col, cap, level(k) { const L = 0.05 + 7.0 * clamp(k); col.scale.y = L; col.position.y = 1.8 + L / 2; } };
  g.userData.level(0.45); return g;
}
export function iceTruck() {
  const g = new THREE.Group(); const R = rng(8);
  const bodyTex = canvasTex(256, 128, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ff8fc0' : '#ffffff'; x.fillRect(i * 32, 96, 32, 32); } });
  const bm = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.5 });
  const body = mesh(rbox(4.6, 4.2, 8.0, 0.4), bm); body.position.set(0, 2.9, 0); g.add(body);
  const cab = mesh(rbox(4.4, 3.0, 2.6, 0.5), mat('#ff8fc0', { roughness: 0.4 })); cab.position.set(0, 2.3, 5.1); g.add(cab);
  const ws = mesh(rbox(3.8, 1.3, 0.2, 0.1), mat('#27405e', { roughness: 0.1 })); ws.position.set(0, 3.0, 6.42); g.add(ws);
  for (const [x, z] of [[-2.1, -2.6], [2.1, -2.6], [-2.1, 4.6], [2.1, 4.6]]) { const w = mesh(cyl(0.85, 0.85, 0.6, 18), mat('#222')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.85, z); g.add(w); }
  const win = mesh(rbox(0.2, 1.8, 3.6, 0.1), mat('#3a2a3a')); win.position.set(2.32, 3.3, -0.4); g.add(win);
  const shelf = mesh(rbox(0.8, 0.2, 3.8, 0.08), mat('#ffffff')); shelf.position.set(2.6, 2.35, -0.4); g.add(shelf);
  const signA = labelTex('ICE CREAM', { w: 1024, h: 256, bg: '#ff3b8a', fg: '#ffffff', radius: 60 }), signB = labelTex('SMOOTHIE', { w: 1024, h: 256, bg: '#7ee081', fg: '#1b5e20', radius: 60 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 1.5), new THREE.MeshBasicMaterial({ map: signA })); sign.position.set(2.42, 4.55, -0.4); sign.rotation.y = Math.PI / 2; g.add(sign);
  // giant cone on the roof
  const topG = new THREE.Group(); topG.position.set(0, 5.0, -1.0); g.add(topG);
  const cn = mesh(cone(1.1, 2.8, 20), mat('#e0a85b', { roughness: 0.8 })); cn.rotation.x = Math.PI; cn.position.y = 1.4; topG.add(cn);
  const s1 = mesh(sphere(1.25, 20, 14), mat('#ff9cc8', { roughness: 0.6 })); s1.position.y = 3.2; topG.add(s1);
  const s2 = mesh(sphere(1.05, 20, 14), mat('#a8f0c9', { roughness: 0.6 })); s2.position.y = 4.6; topG.add(s2);
  const ch = mesh(sphere(0.32, 10, 8), mat('#e3263b', { roughness: 0.3 })); ch.position.y = 5.7; topG.add(ch);
  const drips = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const dr = mesh(cyl(0.16, 0.2, 1, 8), mat(i % 2 ? '#ff9cc8' : '#a8f0c9', { roughness: 0.4 })); dr.position.set(Math.cos(a) * 2.0, 4.6, Math.sin(a) * 3.4 - 1.0); dr.visible = false; g.add(dr); drips.push(dr); }
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#ffb7d5', roughness: 0.1, transparent: true, opacity: 0.92 })); puddle.rotation.x = -Math.PI / 2; puddle.position.set(1.0, 0.05, -1); puddle.scale.setScalar(0.01); g.add(puddle);
  g.userData = { sign, signA, signB, s1, s2, ch, drips, puddle,
    smoothie(on) { sign.material.map = on ? signB : signA; sign.material.needsUpdate = true; },
    melt(k) { k = clamp(k); s1.scale.set(1 + 0.5 * k, Math.max(0.2, 1 - 0.7 * k), 1 + 0.5 * k); s1.position.y = 3.2 - 1.0 * k; s2.scale.set(1 + 0.6 * k, Math.max(0.15, 1 - 0.8 * k), 1 + 0.6 * k); s2.position.y = 4.6 - 2.3 * k;
      ch.position.y = 5.7 - 3.6 * k; drips.forEach((d, i) => { d.visible = k > 0.15; const L = 0.2 + k * (2.6 + (i % 3) * 0.9); d.scale.y = L; d.position.y = 5.2 - L / 2; }); puddle.scale.set(0.01 + 4.5 * k, 0.01 + 6.5 * k, 1); } };
  return g;
}

// ------------------------------------------------------------------ the world
export function sunnyWorld(E) {
  const root = new THREE.Group(); root.name = 'sunny'; E.scene.add(root);
  const R = rng(21);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const road = mesh(new THREE.PlaneGeometry(10, 140), new THREE.MeshStandardMaterial({ map: cobbleTex(), roughness: 0.85 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.y = 0.02; root.add(road);
  for (const s of [-1, 1]) { const walk = mesh(new THREE.PlaneGeometry(3.2, 140), new THREE.MeshStandardMaterial({ map: tileTex('#efe6d2', '#e2d6bc', 6), roughness: 0.8 }), { cast: false }); walk.material.map.repeat.set(1.5, 60); walk.rotation.x = -Math.PI / 2; walk.position.set(s * 6.9, 0.03, 0); root.add(walk);
    const curb = mesh(box(0.5, 0.28, 140), mat('#ffffff', { roughness: 0.5 })); curb.position.set(s * 5.25, 0.14, 0); root.add(curb); }
  const houses = {};
  const mk = (key, p, ry, o) => { const h = medHouse(o); h.position.copy(p); h.rotation.y = ry; root.add(h); houses[key] = h; return h; };
  const WALLS = ['#f6f1e7', '#fbe9c8', '#f7dfe4', '#e3eef7', '#f6f1e7', '#fff4d6'], DOORS = ['#2f6fd6', '#f2b134', '#2fae8f', '#e2574c', '#7d5ad8', '#2f6fd6'];
  mk('huss', SUNNY.HUSS, Math.PI / 2, { roof: 'flat', roofCol: '#2f6fd6', door: '#2f6fd6', shutter: '#2f6fd6', seed: 1 });
  mk('maya', SUNNY.MAYA, -Math.PI / 2, { roof: 'dome', roofCol: '#2f6fd6', wall: '#f7dfe4', door: '#e2574c', shutter: '#e2574c', seed: 2 });
  mk('theo', SUNNY.THEO, -Math.PI / 2, { roof: 'tile', wall: '#fbe9c8', door: '#2fae8f', shutter: '#2fae8f', seed: 3 });
  SUNNY.OTHERS.forEach(([x, z], i) => mk('h' + i, V3(x, 0, z), x < 0 ? Math.PI / 2 : -Math.PI / 2, { roof: ['tile', 'dome', 'flat'][i % 3], roofCol: ['#2f6fd6', '#2f6fd6', '#2fae8f'][i % 3], wall: WALLS[i % 6], door: DOORS[i % 6], shutter: DOORS[(i + 2) % 6], seed: 10 + i }));
  const palms = [];
  for (const z of [-30, -10, 10, 30, 50, -50]) for (const s of [-1, 1]) { const p = palm(8.5 + R() * 2.5, Math.abs(z) + (s > 0 ? 3 : 0)); p.position.set(s * 7.6, 0, z + (s > 0 ? 3 : -3)); p.rotation.y = R() * 6; root.add(p); palms.push(p); }
  // lamp posts
  for (const z of [-20, 0, 20]) for (const s of [-1, 1]) { const lp = new THREE.Group(); lp.position.set(s * 6.2, 0, z + 5); root.add(lp); const pl = mesh(cyl(0.1, 0.14, 6, 8), mat('#2b2b2b')); pl.position.y = 3; lp.add(pl);
    const hd = mesh(rbox(0.6, 0.8, 0.6, 0.15), mat('#2b2b2b')); hd.position.y = 6.2; lp.add(hd); const gl = mesh(sphere(0.25, 8, 6), mat('#fff3c4', { emissive: '#ffd98a', emissiveIntensity: 0.2 })); gl.position.y = 5.9; lp.add(gl); }
  // the sea + distant hills
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 1600), new THREE.MeshStandardMaterial({ color: '#2f9fdc', roughness: 0.18, metalness: 0.1 })); sea.rotation.x = -Math.PI / 2; sea.position.set(420, 0.06, 0); root.add(sea);
  for (let i = 0; i < 12; i++) { const a = Math.PI * 0.55 + i / 12 * Math.PI * 0.9, r = 260 + R() * 120; const hl = mesh(sphere(45 + R() * 40, 24, 12), mat(['#c9b27a', '#9fb56b', '#d8c18a'][i % 3], { roughness: 1 }), { cast: false }); hl.scale.y = 0.42; hl.position.set(Math.cos(a) * r, -6, Math.sin(a) * r); root.add(hl); }
  const lh = new THREE.Group(); lh.position.set(120, 0, -160); root.add(lh); const lt = mesh(cyl(3, 4, 26, 16), mat('#ffffff')); lt.position.y = 13; lh.add(lt); for (let i = 0; i < 3; i++) { const b = mesh(cyl(3.1 - i * 0.25, 3.3 - i * 0.25, 2.6, 16), mat('#e2574c')); b.position.y = 5 + i * 7; lh.add(b); }

  // sky things that follow the camera: sun (with or without shades), moon + stars, fluffy background clouds
  const sky = new THREE.Group(); root.add(sky);
  const sunA = sunTex(false), sunB = sunTex(true);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunA, transparent: true, depthWrite: false, fog: false })); sun.scale.set(60, 60, 1); sun.position.set(60, 150, -230); sky.add(sun);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), transparent: true, depthWrite: false, fog: false })); moon.scale.set(34, 34, 1); moon.position.set(-60, 120, -220); moon.visible = false; sky.add(moon);
  const sp = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { const a = R() * Math.PI * 2, b = 0.12 + R() * 1.3, r = 300; sp[i * 3] = Math.cos(a) * Math.cos(b) * r; sp[i * 3 + 1] = Math.sin(b) * r; sp[i * 3 + 2] = Math.sin(a) * Math.cos(b) * r; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false })); stars.visible = false; sky.add(stars);
  const bgClouds = new THREE.Group(); sky.add(bgClouds);
  for (let i = 0; i < 8; i++) { const c = new PetCloud({ color: '#ffffff', size: 9 + R() * 5, seed: 40 + i, face: 'happy' }); c.face.visible = false; const a = i / 8 * Math.PI * 2; c.g.position.set(Math.cos(a) * 200, 70 + R() * 30, Math.sin(a) * 200); c.g.lookAt(0, c.g.position.y, 0); bgClouds.add(c.g); }

  // ---- school: photo corner, library, cafeteria (separate little sets)
  const set = (p) => { const g = new THREE.Group(); g.position.copy(p); root.add(g); return g; };
  // photo day
  const ph = set(SUNNY.PHOTO);
  const pfl = mesh(box(30, 0.2, 24), mat('#8d8f99', { roughness: 0.8 })); pfl.position.y = 0.1; ph.add(pfl);
  const pw = mesh(box(30, 16, 0.3), mat('#c9ccd6')); pw.position.set(0, 8, -6); ph.add(pw);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), new THREE.MeshStandardMaterial({ map: backdropTex(), roughness: 0.9 })); bd.position.set(0, 5.6, -5.7); ph.add(bd);
  const stool = mesh(cyl(0.9, 0.9, 0.3, 20), mat('#3a3a44')); stool.position.set(0, 2.2, -2.5); ph.add(stool); const sl = mesh(cyl(0.12, 0.12, 2.1, 8), mat('#777')); sl.position.set(0, 1.05, -2.5); ph.add(sl);
  for (const s of [-1, 1]) { const st = mesh(cyl(0.06, 0.06, 6, 6), mat('#333')); st.position.set(s * 6, 3, 1); ph.add(st); const sb = mesh(rbox(2.2, 2.2, 1.0, 0.2), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 })); sb.position.set(s * 6, 6.2, 1); sb.rotation.y = -s * 0.5; ph.add(sb); }
  const tri = new THREE.Group(); tri.position.set(0.5, 0, 7.5); ph.add(tri); for (let i = 0; i < 3; i++) { const l = mesh(cyl(0.05, 0.05, 4.2, 6), mat('#222')); const a = i / 3 * Math.PI * 2; l.position.set(Math.cos(a) * 0.5, 2.0, Math.sin(a) * 0.5); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); tri.add(l); }
  const camB = mesh(rbox(1.0, 0.8, 0.7, 0.1), mat('#1d1d1d')); camB.position.y = 4.4; tri.add(camB); const lens = mesh(cyl(0.3, 0.32, 0.6, 16), mat('#111')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 4.4, -0.6); tri.add(lens);
  // library
  const lb = set(SUNNY.LIB);
  const lfl = mesh(box(34, 0.2, 26), mat('#9b6a43', { roughness: 0.8 })); lfl.position.y = 0.1; lb.add(lfl);
  const lw = mesh(box(34, 16, 0.3), mat('#e9dcc0')); lw.position.set(0, 8, -8); lb.add(lw);
  const bookCols = ['#c0392b', '#2f6fd6', '#27ae60', '#f2b134', '#8e44ad', '#e67e22', '#16a085'];
  for (const sx of [-9, 0, 9]) { const sh = new THREE.Group(); sh.position.set(sx, 0, -7); lb.add(sh); const frame = mesh(rbox(7.6, 12, 1.6, 0.1), mat('#6d4426', { roughness: 0.8 })); frame.position.y = 6; sh.add(frame);
    const byCol = bookCols.map(() => []); const RR = rng(sx + 50);
    for (let row = 0; row < 5; row++) { let x = -3.4; while (x < 3.3) { const w = 0.3 + RR() * 0.3, hh = 1.4 + RR() * 0.6; const k = Math.floor(RR() * bookCols.length); const geo = new THREE.BoxGeometry(w, hh, 1.1); geo.translate(x + w / 2, 1.0 + row * 2.2 + hh / 2, 0.35); byCol[k].push(geo); x += w + 0.04; }
      const plank = mesh(box(7.2, 0.18, 1.5), mat('#5a371e')); plank.position.set(0, 0.92 + row * 2.2, 0.1); sh.add(plank); }
    byCol.forEach((gs, k) => { if (gs.length) { const m = new THREE.Mesh(mergeGeometries(gs), mat(bookCols[k], { roughness: 0.7 })); sh.add(m); } }); }
  const quiet = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.6), new THREE.MeshBasicMaterial({ map: labelTex('QUIET PLEASE', { w: 1024, h: 232, bg: '#20302a', fg: '#ffffff', radius: 30 }) })); quiet.position.set(0, 13.6, -7.8); lb.add(quiet);
  const ltab = mesh(rbox(8, 0.4, 3.6, 0.1), mat('#8a5a32')); ltab.position.set(0, 2.6, 1.5); lb.add(ltab); for (const [x, z] of [[-3.6, 0], [3.6, 0], [-3.6, 3], [3.6, 3]]) { const l = mesh(box(0.3, 2.5, 0.3), mat('#6d4426')); l.position.set(x, 1.25, z); lb.add(l); }
  const lamp = mesh(cone(0.8, 0.8, 16), mat('#2fae62', { roughness: 0.4 })); lamp.position.set(-2.2, 4.2, 1.2); lb.add(lamp); const lampS = mesh(cyl(0.06, 0.06, 1.4, 6), mat('#888')); lampS.position.set(-2.2, 3.4, 1.2); lb.add(lampS);
  for (let i = 0; i < 4; i++) { const bk = mesh(rbox(1.4, 0.3, 1.0, 0.05), mat(bookCols[i], { roughness: 0.7 })); bk.position.set(1.6 + i * 0.2, 2.95 + i * 0.3, 1.4); bk.rotation.y = i * 0.3; lb.add(bk); }
  const fallen = []; for (let i = 0; i < 7; i++) { const bk = mesh(rbox(1.1, 1.6, 0.35, 0.05), mat(bookCols[i % 7], { roughness: 0.7 })); bk.visible = false; lb.add(bk); fallen.push(bk); }
  // cafeteria
  const cf = set(SUNNY.CAF);
  const cfl = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ map: tileTex('#f3efe6', '#7fc7c0', 8), roughness: 0.6 })); cfl.material.map.repeat.set(6, 5); cfl.rotation.x = -Math.PI / 2; cfl.position.y = 0.02; cf.add(cfl);
  const cw = mesh(box(40, 14, 0.3), mat('#f2e7c9')); cw.position.set(0, 7, -9); cf.add(cw);
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: menuTex() })); menu.position.set(0, 9.4, -8.8); cf.add(menu);
  const cafTables = [];
  for (const [x, z] of [[-8.5, -2], [8.5, -2], [0, 5]]) { const t = new THREE.Group(); t.position.set(x, 0, z); cf.add(t); cafTables.push(t);
    const top = mesh(rbox(7.5, 0.3, 2.8, 0.1), mat('#e8e8ee')); top.position.y = 2.5; t.add(top); for (const s of [-1, 1]) { const bn = mesh(rbox(7.2, 0.3, 1.0, 0.1), mat('#5aa9e6')); bn.position.set(0, 1.35, s * 2.2); t.add(bn); }
    for (const lx of [-3.2, 3.2]) { const l = mesh(box(0.3, 2.4, 0.3), mat('#777')); l.position.set(lx, 1.2, 0); t.add(l); }
    for (let i = 0; i < 3; i++) { const tr = mesh(rbox(1.6, 0.12, 1.1, 0.05), mat('#ff9f43')); tr.position.set(-2.4 + i * 2.4, 2.72, (i % 2 ? 0.7 : -0.7)); t.add(tr); } }
  const bowl = new THREE.Group(); bowl.position.set(0.3, 2.75, 5.8); cf.add(bowl); const bw = mesh(new THREE.SphereGeometry(0.62, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#ffffff', { side: THREE.DoubleSide })); bw.position.y = 0.55; bowl.add(bw);
  const soup = mesh(cyl(0.58, 0.58, 0.05, 20), mat('#e8a33d', { roughness: 0.3 })); soup.position.y = 0.42; bowl.add(soup);

  const api = { root, sky, houses, palms, sun, moon, stars, bgClouds, ground, photo: ph, lib: lb, caf: cf, fallen, cafTables, bowl, soup,
    // 'day' | 'heat' (sun in shades) | 'night'
    mode(m) { sun.visible = m !== 'night'; sun.material.map = m === 'heat' ? sunB : sunA; sun.material.needsUpdate = true; sun.scale.setScalar(m === 'heat' ? 95 : 60); moon.visible = stars.visible = m === 'night'; bgClouds.visible = m === 'day';
      for (const h of Object.values(houses)) h.userData.lights(m === 'night' ? 1.2 : 0); },
    tick(E, t) { sky.position.set(E.camera.position.x, 0, E.camera.position.z); },
  };
  api.mode('day');
  return api;
}
