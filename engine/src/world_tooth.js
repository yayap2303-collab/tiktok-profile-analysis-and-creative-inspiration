// BLOSSOM LANE: a pastel spring suburb where the Tooth Fairy hands out superpowers instead of money.
// Street of cottages with cherry-blossom trees and falling petals, the neighbour's pool (with a flamingo float),
// garbage-day bins, a principal's office, a cafeteria, a bingo hall, Huss's bedroom, and the meteor kit
// (flaming rock, red target ring, water splash).
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, canvasTex, texMat, labelTex, roundRect, rng, clamp, lerp, roofGeo } from './lib.js';
import { bedroom } from './props.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const BL = {
  HUSS: V3(-18, 0, 0),                 // Huss's house, front door faces +x (the road)
  NEIGH: V3(-18, 0, -20),              // the neighbour with the pool
  POOL: V3(-10.5, 0, -11.6), POOLW: 4.8, POOLD: 4.6, POOLY: 0.55,
  FENCEZ: -8.2,                        // white fence between Huss's yard and the neighbour's
  BINS: V3(3.6, 0, 22),                // garbage-day bins on the road edge (right side of the street)
  OFFICE: V3(600, 0, 0), CAF: V3(600, 0, 100), BINGO: V3(600, 0, 200), BED: V3(600, 0, 300),
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());

// ------------------------------------------------------------------ textures
const grassTex = () => canvasTex(256, 256, (x) => { const R = rng(4); x.fillStyle = '#93d46c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { x.fillStyle = R() < 0.5 ? `rgba(70,150,60,${0.18 + R() * 0.2})` : `rgba(200,240,150,${0.15 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); }
  for (let i = 0; i < 26; i++) { x.fillStyle = ['#ffffff', '#ffd54a', '#ff9cc8'][i % 3]; x.beginPath(); x.arc(R() * 256, R() * 256, 2.2, 0, 7); x.fill(); } }, { repeat: [140, 140] });
const roadTex = () => canvasTex(256, 512, (x) => { const R = rng(8); x.fillStyle = '#676b75'; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1800; i++) { const g = 90 + R() * 40; x.fillStyle = `rgba(${g},${g},${g + 8},0.35)`; x.fillRect(R() * 256, R() * 512, 2, 2); }
  x.fillStyle = '#ffd54a'; x.fillRect(122, 40, 12, 180); x.fillRect(122, 296, 12, 180); }, { repeat: [1, 18] });
const walkTex = () => canvasTex(256, 256, (x) => { x.fillStyle = '#ece6da'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(120,110,95,0.35)'; x.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); } x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.stroke(); }, { repeat: [1, 60] });
const waterTex = () => canvasTex(256, 256, (x) => { x.fillStyle = '#3fc3ee'; x.fillRect(0, 0, 256, 256); const R = rng(2);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const cx = R() * 256, cy = R() * 256; x.beginPath(); x.moveTo(cx - 18, cy); x.bezierCurveTo(cx - 6, cy - 8, cx + 6, cy + 8, cx + 18, cy); x.stroke(); } }, { repeat: [2, 2] });
const poolTileTex = () => canvasTex(128, 128, (x) => { x.fillStyle = '#f6fbff'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#9fd6ef'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 128); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke(); } }, { repeat: [4, 1] });
const petalTex = () => canvasTex(64, 64, (x) => { x.translate(32, 32); x.rotate(0.6); const g = x.createRadialGradient(0, 0, 2, 0, 0, 26); g.addColorStop(0, '#fff4f8'); g.addColorStop(1, '#ff9cc8'); x.fillStyle = g;
  x.beginPath(); x.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, -4, 4, 9, 0, 0, Math.PI * 2); x.fill(); });
const cloudTex = () => tex('cloudpuff', () => canvasTex(512, 256, (x, w, h) => { const bl = [[150, 160, 78], [250, 118, 100], [356, 148, 84], [208, 176, 70], [306, 180, 72], [96, 192, 50], [420, 190, 54]];
  x.fillStyle = '#d9e2f7'; for (const [cx, cy, r] of bl) { x.beginPath(); x.arc(cx, cy + 9, r, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = '#ffffff'; for (const [cx, cy, r] of bl) { x.beginPath(); x.arc(cx, cy - 5, r * 0.93, 0, Math.PI * 2); x.fill(); } x.clearRect(0, 222, w, h - 222); }));
export const glowTex = (col = '#ffb347') => tex('glow' + col, () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
export const fireTex = () => tex('fire', () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 70, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.3, 'rgba(255,190,60,0.95)'); g.addColorStop(0.62, 'rgba(255,80,20,0.6)'); g.addColorStop(1, 'rgba(160,20,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
const hillTex = () => canvasTex(64, 64, (x) => { x.fillStyle = '#a7dc8a'; x.fillRect(0, 0, 64, 64); });
// the grading sheet: lines, a TEST title and a big red F
export const testTex = (grade = 'F') => tex('test' + grade, () => canvasTex(256, 330, (x) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 256, 330); x.fillStyle = '#2b2b2b'; x.font = '900 34px "TikTok Sans", sans-serif'; x.fillText('TEST', 18, 44);
  x.strokeStyle = '#9fc3e8'; x.lineWidth = 2; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(16, 80 + i * 24); x.lineTo(240, 80 + i * 24); x.stroke(); }
  x.fillStyle = '#6b6b6b'; for (let i = 0; i < 9; i++) x.fillRect(20, 70 + i * 24, 60 + ((i * 37) % 120), 6);
  x.strokeStyle = '#e2262d'; x.lineWidth = 8; x.beginPath(); x.arc(186, 236, 50, 0, 7); x.stroke(); x.fillStyle = '#e2262d'; x.font = '900 86px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.fillText(grade, 186, 266); }));
// bingo card
const bingoTex = (seed) => canvasTex(200, 230, (x) => { const R = rng(seed); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 200, 230); x.fillStyle = '#e2574c'; x.fillRect(0, 0, 200, 40);
  x.fillStyle = '#fff'; x.font = '900 30px "TikTok Sans", sans-serif'; x.textAlign = 'center'; 'BINGO'.split('').forEach((c, i) => x.fillText(c, 20 + i * 40, 31));
  x.fillStyle = '#333'; x.font = '700 20px "TikTok Sans", sans-serif'; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { x.strokeStyle = '#bbb'; x.strokeRect(c * 40, 40 + r * 38, 40, 38); x.fillText(String(c * 15 + 1 + Math.floor(R() * 15)), 20 + c * 40, 66 + r * 38); } });

// ------------------------------------------------------------------ props
export function cottage({ wall = '#ffd9e6', roof = '#e86a92', door = '#6b4fa0', trim = '#ffffff', w = 11, d = 9, h = 6.4 } = {}) {
  const g = new THREE.Group();
  const body = mesh(box(w, h, d), mat(wall)); body.position.y = h / 2; g.add(body);
  const rf = mesh(roofGeo(d, 3.4, w, 0.6), mat(roof)); rf.position.y = h; rf.rotation.y = Math.PI / 2; g.add(rf);
  const band = mesh(box(w + 0.12, 0.26, d + 0.12), mat(trim)); band.position.y = h; g.add(band);
  const dr = mesh(rbox(1.9, 3.4, 0.25, 0.1), mat(door)); dr.position.set(-w * 0.2, 1.7, d / 2 + 0.06); g.add(dr);
  const knob = mesh(sphere(0.12, 10, 8), mat('#ffd54a', { metalness: 0.4, roughness: 0.3 })); knob.position.set(-w * 0.2 + 0.6, 1.7, d / 2 + 0.22); g.add(knob);
  for (const [x, y] of [[w * 0.2, 2.3], [-w * 0.2, 4.95], [w * 0.2, 4.95]]) {
    const fr = mesh(box(2.2, 1.8, 0.2), mat(trim)); fr.position.set(x, y, d / 2 + 0.05); g.add(fr);
    const gl = mesh(box(1.8, 1.4, 0.1), mat('#bfe6ff', { emissive: '#7fc8ff', emissiveIntensity: 0.15, roughness: 0.2 })); gl.position.set(x, y, d / 2 + 0.12); g.add(gl);
    const mid = mesh(box(0.12, 1.4, 0.12), mat(trim)); mid.position.set(x, y, d / 2 + 0.18); g.add(mid);
    const fb = mesh(box(2.3, 0.4, 0.5), mat('#8a5a3c')); fb.position.set(x, y - 1.1, d / 2 + 0.3); g.add(fb);
    for (let i = 0; i < 4; i++) { const fl = mesh(sphere(0.22, 8, 6), mat(['#ff6fa8', '#ffd54a', '#ffffff', '#ff9cc8'][i])); fl.position.set(x - 0.8 + i * 0.53, y - 0.82, d / 2 + 0.32); g.add(fl); }
  }
  const ch = mesh(box(1.1, 2.6, 1.1), mat('#b86a5a')); ch.position.set(w * 0.3, h + 2.3, -1.0); g.add(ch);
  const st = mesh(box(2.8, 0.35, 1.2), mat('#e9e4da')); st.position.set(-w * 0.2, 0.175, d / 2 + 0.6); g.add(st);
  return g;
}
export function blossomTree(s = 1, seed = 1) {
  const R = rng(seed); const g = new THREE.Group(); const bark = mat('#7a5136');
  const tr = mesh(cyl(0.28 * s, 0.42 * s, 4.4 * s, 8), bark); tr.position.y = 2.2 * s; tr.rotation.z = (R() - 0.5) * 0.12; g.add(tr);
  for (const sx of [-1, 1]) { const b = mesh(cyl(0.12 * s, 0.2 * s, 2.3 * s, 6), bark); b.position.set(sx * 0.62 * s, 4.4 * s, 0); b.rotation.z = -sx * 0.7; g.add(b); }
  const cols = ['#ffb7d5', '#ff9cc8', '#ffc8de', '#ffd9e8', '#ff8fbf'];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + R(); const r = (i === 0 ? 0 : 1.6 + R() * 0.9) * s;
    const sp = mesh(sphere((1.45 + R() * 0.7) * s, 12, 9), mat(cols[i % 5], { emissive: '#ff7fb0', emissiveIntensity: 0.08, roughness: 0.95 })); sp.position.set(Math.cos(a) * r, (5.7 + R() * 1.4) * s, Math.sin(a) * r * 0.9); g.add(sp); }
  return g;
}
export function picket(len, h = 1.6) {
  const g = new THREE.Group(); const m = mat('#ffffff'); const n = Math.max(1, Math.round(len / 0.6));
  for (let i = 0; i <= n; i++) { const x = -len / 2 + i * len / n; const p = mesh(box(0.28, h, 0.12), m); p.position.set(x, h / 2, 0); g.add(p); const tip = mesh(cone(0.2, 0.3, 4), m); tip.position.set(x, h + 0.15, 0); tip.rotation.y = Math.PI / 4; g.add(tip); }
  for (const y of [0.45, h - 0.35]) { const r = mesh(box(len, 0.16, 0.1), m); r.position.set(0, y, -0.1); g.add(r); }
  return g;
}
export function bin(col = '#2f8f5b', s = 1) {
  const g = new THREE.Group(); const b = mesh(rbox(1.3 * s, 2.0 * s, 1.3 * s, 0.12), mat(col)); b.position.y = 1.0 * s; g.add(b);
  const lid = mesh(rbox(1.45 * s, 0.22, 1.45 * s, 0.08), mat(col)); lid.position.y = 2.1 * s; g.add(lid);
  for (const k of [-1, 1]) { const w = mesh(cyl(0.18 * s, 0.18 * s, 0.12, 10), mat('#222222')); w.rotation.z = Math.PI / 2; w.position.set(k * 0.6 * s, 0.18 * s, -0.55 * s); g.add(w); }
  g.userData = { lid, top: 2.1 * s }; return g;
}
export function lamp() { const g = new THREE.Group(); const p = mesh(cyl(0.1, 0.14, 6, 8), mat('#3b3f4a')); p.position.y = 3; g.add(p);
  const hd = mesh(rbox(0.7, 0.5, 0.7, 0.15), mat('#3b3f4a')); hd.position.y = 6.2; g.add(hd); const gl = mesh(sphere(0.28, 10, 8), mat('#fff3c4', { emissive: '#ffd98a', emissiveIntensity: 0.25 })); gl.position.y = 5.85; g.add(gl); return g; }
export function mailbox(col = '#e2574c') { const g = new THREE.Group(); const p = mesh(box(0.18, 1.5, 0.18), mat('#f4efe6')); p.position.y = 0.75; g.add(p);
  const b = mesh(rbox(0.6, 0.6, 1.1, 0.25), mat(col)); b.position.y = 1.75; g.add(b); const fl = mesh(box(0.06, 0.5, 0.2), mat('#ffd54a')); fl.position.set(0.33, 2.0, 0.2); g.add(fl); return g; }
// a juice box (Toby's tell)
export function juiceBox() { const g = new THREE.Group(); const b = mesh(rbox(0.5, 0.75, 0.32, 0.05), mat('#ff8a1f')); g.add(b);
  const lb = mesh(box(0.42, 0.36, 0.02), mat('#ffffff')); lb.position.set(0, 0.02, 0.17); g.add(lb); const dot = mesh(sphere(0.1, 10, 8), mat('#7ee081')); dot.scale.z = 0.3; dot.position.set(0, 0.02, 0.19); g.add(dot);
  const st = mesh(cyl(0.035, 0.035, 0.6, 6), mat('#ff5fa2')); st.position.set(0.12, 0.6, 0); st.rotation.z = -0.25; g.add(st); return g; }
export function tooth(s = 1) { const g = new THREE.Group(); const m = mat('#ffffff', { roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.12 });
  const c = mesh(rbox(0.5 * s, 0.42 * s, 0.4 * s, 0.14 * s), m); c.position.y = 0.25 * s; g.add(c);
  for (const k of [-1, 1]) { const r = mesh(cone(0.12 * s, 0.36 * s, 8), m); r.rotation.x = Math.PI; r.position.set(k * 0.12 * s, -0.08 * s, 0); g.add(r); } return g; }
export function lightbulb() { const g = new THREE.Group(); const gl = mesh(sphere(0.55, 18, 14), new THREE.MeshStandardMaterial({ color: '#fff7c2', emissive: '#ffd84a', emissiveIntensity: 1.2, roughness: 0.3 })); g.add(gl);
  const base = mesh(cyl(0.26, 0.3, 0.42, 12), mat('#9aa0a8', { metalness: 0.5, roughness: 0.4 })); base.position.y = -0.62; g.add(base);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#ffe27a'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(3.2, 3.2, 1); g.add(halo);
  g.userData = { gl, halo }; return g; }
// the meteor: faceted rock with glowing cracks, a halo and a fire trail
export function meteor(R = 6) {
  const g = new THREE.Group(); const rk = rng(5);
  const rock = mesh(new THREE.IcosahedronGeometry(R, 1), mat('#5b4b45', { flat: true, roughness: 1 }), { cast: false }); g.add(rock);
  const lava = new THREE.MeshStandardMaterial({ color: '#ff7a1a', emissive: '#ff5200', emissiveIntensity: 1.6, flatShading: true });
  for (let i = 0; i < 16; i++) { const c = mesh(new THREE.IcosahedronGeometry(R * (0.16 + rk() * 0.1), 0), lava, { cast: false }); c.position.setFromSphericalCoords(R * 0.94, Math.acos(2 * rk() - 1), rk() * Math.PI * 2); rock.add(c); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#ffa040'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.scale.set(R * 4, R * 4, 1); g.add(glow);
  const fires = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); g.add(s); fires.push(s); }
  g.userData = { rock, glow, fires, R }; return g;
}
// dir: direction of travel (unit); fire: 1 normal, 2+ = engulfed
export function meteorTick(m, t, dir, fire = 1) {
  const u = m.userData, R = u.R; u.rock.rotation.set(t * 0.5, t * 0.8, t * 0.2);
  u.glow.scale.setScalar(R * (3.6 + fire * 0.8 + Math.sin(t * 7) * 0.2));
  u.fires.forEach((s, i) => { const k = i / u.fires.length; const ph = (t * 1.7 + i * 0.37) % 1;
    if (i < 9) { const back = R * (0.4 + k * 3.8 + ph * 0.6); s.position.set(-dir.x * back + Math.sin(i * 2.3 + t * 5) * R * 0.25, -dir.y * back + Math.cos(i * 1.7 + t * 6) * R * 0.25, -dir.z * back); s.scale.setScalar(R * (2.6 - k * 1.6) * (0.85 + 0.3 * Math.sin(t * 9 + i)) * (0.75 + fire * 0.25)); s.material.opacity = 0.9 - k * 0.5; }
    else { const a = i * 1.3 + t * 2; s.position.set(Math.cos(a) * R * 0.8, R * (0.2 + ph * 1.4) * (fire > 1.5 ? 1.3 : 0.9), Math.sin(a) * R * 0.8); s.scale.setScalar(R * (fire > 1.5 ? 2.2 : 1.1) * (1 - ph * 0.5)); s.material.opacity = (fire > 1.5 ? 0.95 : 0.55) * (1 - ph); } });
}
export function targetRing(r = 7) { const g = new THREE.Group(); const m = basic('#ff2d3a', { transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const a = new THREE.Mesh(new THREE.RingGeometry(r - 0.45, r, 72), m); a.rotation.x = -Math.PI / 2; g.add(a); const b = new THREE.Mesh(new THREE.RingGeometry(r * 0.45 - 0.35, r * 0.45, 48), m); b.rotation.x = -Math.PI / 2; g.add(b);
  for (let i = 0; i < 4; i++) { const hd = new THREE.Group(); hd.rotation.y = i * Math.PI / 2; g.add(hd); const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.45, r * 0.5), m); bar.rotation.x = -Math.PI / 2; bar.position.set(0, 0, -r * 0.72); hd.add(bar); }
  g.userData.mat = m; return g; }
export function pool(w = BL.POOLW, d = BL.POOLD) {
  const g = new THREE.Group(); const T = 0.55, H = 0.7; const rimM = new THREE.MeshStandardMaterial({ map: tex('ptile', poolTileTex), roughness: 0.5 });
  for (const [x, z, ww, dd] of [[0, d / 2 + T / 2, w + 2 * T, T], [0, -d / 2 - T / 2, w + 2 * T, T], [w / 2 + T / 2, 0, T, d], [-w / 2 - T / 2, 0, T, d]]) { const r = mesh(rbox(ww, H, dd, 0.08), rimM); r.position.set(x, H / 2, z); g.add(r); }
  const wt = tex('water', waterTex); const water = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.12, metalness: 0.05, emissive: '#1a8fc4', emissiveIntensity: 0.22 }));
  water.rotation.x = -Math.PI / 2; water.position.y = BL.POOLY; water.receiveShadow = true; g.add(water);
  const board = mesh(rbox(0.9, 0.18, 2.6, 0.06), mat('#ffffff')); board.position.set(-w / 2 - 0.2, H + 0.35, 0.6); board.rotation.y = Math.PI / 2; g.add(board);
  const bp = mesh(box(0.5, 0.5, 0.5), mat('#2f6fd6')); bp.position.set(-w / 2 - 0.9, H + 0.1, 0.6); g.add(bp);
  // flamingo float
  const fl = new THREE.Group(); const pk = mat('#ff7fb6', { roughness: 0.35 }); const ring = mesh(torus(0.75, 0.3, 10, 24), pk); ring.rotation.x = Math.PI / 2; fl.add(ring);
  const neck = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0.1, -0.75), V3(0, 1.0, -0.9), V3(0, 1.6, -0.6), V3(0, 1.7, -0.25)]), 12, 0.16, 8), pk); fl.add(neck);
  const hd = mesh(sphere(0.26, 12, 10), pk); hd.position.set(0, 1.72, -0.2); fl.add(hd); const bk = mesh(cone(0.11, 0.36, 8), mat('#2b2b2b')); bk.rotation.x = Math.PI / 2 + 0.6; bk.position.set(0, 1.62, 0.08); fl.add(bk);
  for (const k of [-1, 1]) { const e = mesh(sphere(0.05, 8, 6), mat('#111111')); e.position.set(k * 0.2, 1.8, -0.12); fl.add(e); }
  fl.position.set(w * 0.18, BL.POOLY + 0.12, d * 0.12); g.add(fl);
  g.userData = { water, flamingo: fl, wt }; return g;
}
function room({ w = 18, d = 12, h = 8.5, wall = '#f3e7c9', floor = '#c99a6b', base = '#ffffff' } = {}) {
  const g = new THREE.Group(); const fl = mesh(box(w, 0.2, d), mat(floor)); fl.position.y = -0.1; g.add(fl);
  const back = mesh(box(w, h, 0.3), mat(wall)); back.position.set(0, h / 2, -d / 2); g.add(back);
  for (const s of [-1, 1]) { const sw = mesh(box(0.3, h, d), mat(wall)); sw.position.set(s * w / 2, h / 2, 0); g.add(sw); }
  const bb = mesh(box(w, 0.5, 0.36), mat(base)); bb.position.set(0, 0.25, -d / 2 + 0.05); g.add(bb);
  return g;
}
const sign = (text, w, h, o = {}) => { const hp = Math.round(512 * h / w), fs = Math.round(Math.min(hp * 0.62, 512 * 1.7 / text.length)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), texMat(labelTex(text, Object.assign({ w: 512, h: hp, bg: '#e2574c', fg: '#ffffff', font: `900 ${fs}px "TikTok Sans", sans-serif`, radius: 16 }, o)))); return m; };
export function desk(w = 4.4, col = '#a0703f') { const g = new THREE.Group(); const top = mesh(rbox(w, 0.22, 2.2, 0.06), mat(col)); top.position.y = 2.6; g.add(top);
  const fr = mesh(box(w - 0.2, 2.5, 0.16), mat(col)); fr.position.set(0, 1.3, 1.0); g.add(fr); for (const s of [-1, 1]) { const sd = mesh(box(0.18, 2.5, 2.0), mat(col)); sd.position.set(s * (w / 2 - 0.15), 1.25, 0); g.add(sd); } return g; }
export function chair(col = '#e2574c') { const g = new THREE.Group(); const s = mesh(rbox(1.6, 0.2, 1.5, 0.06), mat(col)); s.position.y = 1.55; g.add(s);
  const bk = mesh(rbox(1.6, 1.6, 0.2, 0.06), mat(col)); bk.position.set(0, 2.4, -0.68); g.add(bk);
  for (const [x, z] of [[-0.65, -0.6], [0.65, -0.6], [-0.65, 0.6], [0.65, 0.6]]) { const l = mesh(cyl(0.07, 0.07, 1.5, 6), mat('#9aa0a8')); l.position.set(x, 0.75, z); g.add(l); } return g; }

// ------------------------------------------------------------------ the world
export function blossomWorld(E) {
  const root = new THREE.Group(); root.name = 'blossom'; E.scene.add(root);
  const R = rng(17);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const road = mesh(new THREE.PlaneGeometry(10, 220), new THREE.MeshStandardMaterial({ map: roadTex(), roughness: 0.9 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.y = 0.02; root.add(road);
  for (const s of [-1, 1]) { const wk = mesh(new THREE.PlaneGeometry(2.4, 220), new THREE.MeshStandardMaterial({ map: walkTex(), roughness: 0.85 }), { cast: false }); wk.rotation.x = -Math.PI / 2; wk.position.set(s * 6.45, 0.04, 0); root.add(wk);
    const curb = mesh(box(0.3, 0.24, 220), mat('#f4f1ea')); curb.position.set(s * 5.15, 0.12, 0); root.add(curb); }
  const houses = {};
  const PAL = [['#ffd9e6', '#e86a92', '#6b4fa0'], ['#d6f5e8', '#3fae8f', '#e2574c'], ['#fff1c9', '#f2a03a', '#2f6fd6'], ['#e6dcff', '#8a6bd8', '#ff8a3d'], ['#d9ecff', '#4a8fe0', '#ffd54a'], ['#ffe4d1', '#e2744c', '#2fae62']];
  const mk = (key, x, z, i) => { const p = PAL[i % PAL.length]; const h = cottage({ wall: p[0], roof: p[1], door: p[2] }); h.position.set(x, 0, z); h.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; root.add(h); houses[key] = h; return h; };
  mk('huss', BL.HUSS.x, BL.HUSS.z, 2); mk('neigh', BL.NEIGH.x, BL.NEIGH.z, 1);
  [[-18, 20], [-18, 40], [-18, -40], [-18, -60], [-18, 60], [-18, 80], [-18, -80]].forEach(([x, z], i) => mk('l' + i, x, z, i + 3));
  [[18, -30], [18, -10], [18, 10], [18, 30], [18, 50], [18, -50], [18, 70], [18, -70]].forEach(([x, z], i) => mk('r' + i, x, z, i));
  // trees: front-yard blossoms (kept off the sidewalks so cameras on the road stay clear)
  const trees = [];
  for (const [x, z] of [[-11, 5.6], [-11, 15], [-11, 26], [-11, 36], [-11, -27], [-11, -34], [-11, -46], [11, -22], [11, -2], [11, 4], [11, 16], [11, 24], [11, 36], [11, -40], [-11, 46], [11, 46]]) {
    const tr = blossomTree(0.95 + R() * 0.25, Math.floor(R() * 999)); tr.position.set(x, 0, z); tr.rotation.y = R() * 6; root.add(tr); trees.push(tr); }
  for (const z of [-30, -10, 10, 30, 50]) for (const s of [-1, 1]) { const lp = lamp(); lp.position.set(s * 5.9, 0, z + (s > 0 ? 6 : 0)); root.add(lp); }
  for (const [x, z, c] of [[-8.0, 2.8, '#e2574c'], [-8.0, -17, '#2f6fd6'], [8.0, -7, '#7d5ad8'], [8.0, 13, '#2fae62']]) { const mb = mailbox(c); mb.position.set(x, 0, z); mb.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; root.add(mb); }
  // fences: Huss | neighbour, plus low front hedges elsewhere
  const fz = picket(6.0); fz.position.set(-10.5, 0, BL.FENCEZ); root.add(fz);
  const hedge = mat('#4fae5a'); for (const [x, z, len] of [[-13.6, 16, 8], [13.6, -16, 8], [13.6, 20, 8]]) { const hg = mesh(rbox(1.2, 1.4, len, 0.4), hedge); hg.position.set(x, 0.7, z); root.add(hg); }
  // the neighbour's pool
  const pl = pool(); pl.position.copy(BL.POOL); root.add(pl);
  // garbage-day bins on the right curb
  const bins = []; [['#2f8f5b', 0], ['#2f6fd6', 1.9], ['#8a8f99', 3.8]].forEach(([c, dz]) => { const b = bin(c); b.position.set(BL.BINS.x, 0, BL.BINS.z - dz); root.add(b); bins.push(b); });
  // horizon: pastel hills + a ring of far blossom puffs
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = 300 + R() * 80; const hl = mesh(sphere(60 + R() * 40, 24, 12), mat(['#a7dc8a', '#bde59a', '#9fd27e'][i % 3], { roughness: 1 }), { cast: false, receive: false }); hl.scale.y = 0.38; hl.position.set(Math.cos(a) * r, -6, Math.sin(a) * r); root.add(hl); }
  // sky puffs (day), follow the camera
  const sky = new THREE.Group(); root.add(sky); const puffM = new THREE.SpriteMaterial({ map: cloudTex(), transparent: true, depthWrite: false, fog: false, opacity: 0.95 });
  for (let i = 0; i < 10; i++) { const p = new THREE.Sprite(puffM); const a = i / 10 * Math.PI * 2; p.position.set(Math.cos(a) * 260, 70 + R() * 50, Math.sin(a) * 260); p.scale.set(110 + R() * 60, 50 + R() * 20, 1); sky.add(p); }
  // petals: a drifting field that follows the action
  const NP = 420, pp = new Float32Array(NP * 3), seeds = []; for (let i = 0; i < NP; i++) seeds.push([R() * 44 - 22, R() * 44 - 22, R() * 14, 0.5 + R() * 0.7, R() * 10]);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const petals = new THREE.Points(pg, new THREE.PointsMaterial({ map: petalTex(), size: 0.55, transparent: true, depthWrite: false, alphaTest: 0.08, sizeAttenuation: true })); petals.frustumCulled = false; root.add(petals);

  // ---------------- interiors (far away, each its own room)
  // principal's office
  const office = room({ w: 18, d: 12, wall: '#cfe3f5', floor: '#b88a5a' }); office.position.copy(BL.OFFICE); root.add(office);
  const od = desk(5.2, '#7a4a2b'); od.position.set(0, 0, -1.2); office.add(od);
  const stack = mesh(box(1.4, 0.9, 1.0), mat('#fffdf6')); stack.position.set(-1.4, 3.16, -1.2); office.add(stack);
  const plate = sign('PRINCIPAL', 2.6, 0.55, { bg: '#2c3e50', fg: '#ffd54a' }); plate.position.set(1.2, 2.95, -0.05); office.add(plate);
  const dip = sign('★ BEST SCHOOL ★', 3.6, 1.2, { bg: '#ffffff', fg: '#2c3e50', border: '#c9a227' }); dip.position.set(-4.5, 5.6, -5.83); office.add(dip);
  const win = mesh(box(4.2, 3.0, 0.1), mat('#bfe6ff', { emissive: '#9fd8ff', emissiveIntensity: 0.3 })); win.position.set(3.8, 5.0, -5.82); office.add(win);
  for (let i = 0; i < 3; i++) { const b = mesh(sphere(0.9, 10, 8), mat('#ffb7d5', { emissive: '#ff9cc8', emissiveIntensity: 0.2 })); b.position.set(2.6 + i * 1.2, 4.2 + (i % 2) * 0.8, -5.74); b.scale.z = 0.2; office.add(b); }
  const flag = mesh(box(1.6, 1.0, 0.04), mat('#2f6fd6')); flag.position.set(-7.6, 6.2, -4.5); office.add(flag); const fp = mesh(cyl(0.06, 0.06, 7, 6), mat('#c9a227')); fp.position.set(-8.4, 3.5, -4.5); office.add(fp);
  // cafeteria
  const caf = room({ w: 22, d: 14, wall: '#fff1c9', floor: '#d9d2c3' }); caf.position.copy(BL.CAF); root.add(caf);
  const ban = sign('LUNCH', 6, 1.4, { bg: '#2fae62' }); ban.position.set(0, 6.8, -6.83); caf.add(ban);
  const ct = mesh(rbox(16, 0.25, 3.2, 0.08), mat('#f4f4f4')); ct.position.set(0, 2.5, 0); caf.add(ct);
  for (const x of [-6.6, 6.6]) { const lg = mesh(box(0.3, 2.4, 2.4), mat('#9aa0a8')); lg.position.set(x, 1.2, 0); caf.add(lg); }
  const cafChairs = []; for (const x of [-4.8, -1.6, 1.6, 4.8]) { const c = chair(['#e2574c', '#2f6fd6', '#ffd54a', '#2fae62'][cafChairs.length % 4]); c.position.set(x, 0, -2.6); caf.add(c); cafChairs.push(c); }
  const trays = []; for (const x of [-4.8, -1.6, 1.6, 4.8]) { const tr = mesh(rbox(1.8, 0.1, 1.2, 0.04), mat('#ff9cc8')); tr.position.set(x, 2.68, -0.6); caf.add(tr); trays.push(tr);
    const fd = mesh(sphere(0.32, 10, 8), mat(['#ffd54a', '#e2744c', '#7ee081', '#c98d62'][trays.length % 4])); fd.position.set(x - 0.4, 2.88, -0.6); caf.add(fd); }
  const counter = mesh(rbox(9, 2.6, 1.6, 0.1), mat('#c9ced8')); counter.position.set(-3, 1.3, -5.6); caf.add(counter);
  // bingo hall
  const bingo = room({ w: 22, d: 14, wall: '#f7dfe4', floor: '#8a5a3c' }); bingo.position.copy(BL.BINGO); root.add(bingo);
  const bb = sign('BINGO NIGHT', 7.5, 1.5, { bg: '#c0392b', fg: '#ffd54a', border: '#ffd54a' }); bb.position.set(0, 7.0, -6.83); bingo.add(bb);
  const board = mesh(box(8, 3.2, 0.2), mat('#1d1d24')); board.position.set(0, 4.4, -6.7); bingo.add(board);
  const lit = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) { const on = ((r * 7 + c * 5) % 3) === 0; const d = mesh(sphere(0.18, 8, 6), mat(on ? '#ffd54a' : '#555555', on ? { emissive: '#ffb400', emissiveIntensity: 0.8 } : {})); d.position.set(-3.3 + c * 0.6, 3.3 + r * 0.7, -6.55); bingo.add(d); lit.push(d); }
  const cage = new THREE.Group(); cage.position.set(5.6, 3.6, -3.2); bingo.add(cage); for (let i = 0; i < 4; i++) { const rg = mesh(torus(1.1, 0.05, 6, 28), mat('#c9a227', { metalness: 0.6, roughness: 0.3 })); rg.rotation.y = i * Math.PI / 4; cage.add(rg); }
  const stand = mesh(cyl(0.12, 0.3, 2.5, 8), mat('#c9a227')); stand.position.set(5.6, 1.25, -3.2); bingo.add(stand);
  const balls = []; for (let i = 0; i < 7; i++) { const b = mesh(sphere(0.22, 10, 8), mat(['#ffffff', '#ffd54a', '#ff9cc8', '#7fd7ff'][i % 4])); b.position.set(5.6 + Math.cos(i) * 0.6, 3.3 + (i % 3) * 0.3, -3.2 + Math.sin(i) * 0.6); bingo.add(b); balls.push(b); }
  const btables = []; for (const [x, z] of [[-5.5, 0.5], [0.5, 1.5], [-2.5, -3.2]]) { const tb = new THREE.Group(); tb.position.set(x, 0, z); bingo.add(tb); btables.push(tb);
    const top = mesh(cyl(2.2, 2.2, 0.16, 28), mat('#ffffff')); top.position.y = 2.5; tb.add(top); const leg = mesh(cyl(0.18, 0.4, 2.4, 10), mat('#9aa0a8')); leg.position.y = 1.2; tb.add(leg);
    for (let i = 0; i < 3; i++) { const cd = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.04), texMat(bingoTex(i + x * 7))); cd.rotation.x = -Math.PI / 2; cd.rotation.z = i * 2.1; cd.position.set(Math.cos(i * 2.1 + 0.5) * 1.3, 2.6, Math.sin(i * 2.1 + 0.5) * 1.3); tb.add(cd); } }
  // dentures in a glass (grandpa's table)
  const glass = mesh(cyl(0.32, 0.28, 0.8, 16), new THREE.MeshStandardMaterial({ color: '#d9f2ff', transparent: true, opacity: 0.45, roughness: 0.1 })); glass.position.set(0.9, 3.0, 0.9); btables[1].add(glass);
  const dent = mesh(torus(0.18, 0.07, 6, 14, Math.PI), mat('#ffffff')); dent.position.set(0.9, 3.0, 0.9); dent.rotation.x = Math.PI / 2; btables[1].add(dent);
  // bedroom
  const bed = bedroom(); bed.position.copy(BL.BED); root.add(bed);
  const dayWin = mesh(new THREE.PlaneGeometry(3.2, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 208, (x) => { const g = x.createLinearGradient(0, 0, 0, 208); g.addColorStop(0, '#7cc8ff'); g.addColorStop(1, '#ffe2f0'); x.fillStyle = g; x.fillRect(0, 0, 256, 208);
    x.fillStyle = '#ffb7d5'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(30 + i * 40, 170 + (i % 2) * 14, 30, 0, 7); x.fill(); } x.fillStyle = '#fff6c8'; x.beginPath(); x.arc(196, 52, 24, 0, 7); x.fill(); }) }));
  dayWin.position.set(2.6, 4.8, -5.31); bed.add(dayWin);
  const pillowTooth = tooth(0.7); pillowTooth.position.set(-4.0, 1.18, -4.05); bed.add(pillowTooth);

  let mode = 'day';
  const api = { root, houses, trees, pool: pl, bins, office, caf, cafChairs, trays, bingo, balls, cage, lit, btables, bed, dayWin, pillowTooth, sky, petals, glass,
    mode(m) { mode = m; sky.visible = m === 'day'; petals.visible = m !== 'in'; dayWin.visible = m !== 'night'; },
    petalCenter: new THREE.Vector3(),
    // tick: petals drift (frozen = time stop), water ripples, sky follows camera
    tick(E, t, { frozen = false, still = 0 } = {}) {
      const c = E.snowCenter || E.camera.position; const tt = frozen ? still : t;
      for (let i = 0; i < NP; i++) { const [x0, z0, y0, sp, ph] = seeds[i]; const y = 14 - ((tt * 1.1 * sp + y0 + ph) % 14);
        pp[i * 3] = c.x + x0 + Math.sin(tt * 0.9 + ph) * 1.4; pp[i * 3 + 1] = Math.max(0.05, y); pp[i * 3 + 2] = c.z + z0 + Math.cos(tt * 0.7 + ph) * 1.1; }
      pg.attributes.position.needsUpdate = true;
      pl.userData.wt.offset.set((tt * 0.03) % 1, (tt * 0.05) % 1);
      pl.userData.flamingo.rotation.y = Math.sin(tt * 0.4) * 0.5; pl.userData.flamingo.position.y = BL.POOLY + 0.12 + Math.sin(tt * 1.6) * 0.04;
      sky.position.set(E.camera.position.x, 0, E.camera.position.z);
      cage.rotation.x = frozen ? still * 2 : t * 2;
    } };
  api.mode('day');
  return api;
}
