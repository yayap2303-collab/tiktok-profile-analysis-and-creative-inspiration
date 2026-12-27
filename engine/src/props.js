// Small props used by stories.
import { THREE, rbox, box, sphere, cyl, cone, torus, mesh, mat, canvasTex, roundRect, labelTex, texMat } from './lib.js';
export function mug(color = '#e23b3b') {
  const g = new THREE.Group();
  const body = mesh(cyl(0.26, 0.22, 0.5, 14), mat(color)); g.add(body);
  const h = mesh(torus(0.14, 0.04, 6, 12), mat(color)); h.position.x = 0.28; g.add(h);
  const cocoa = mesh(cyl(0.23, 0.23, 0.02, 14), mat('#6b3a1e')); cocoa.position.y = 0.22; g.add(cocoa);
  return g;
}
export function carrot() { const c = mesh(cone(0.085, 0.55, 10), mat('#ff8a1f')); c.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(c); return g; }
export function bowtie(color = '#d6336c') { const g = new THREE.Group(); for (const s of [-1, 1]) { const w = mesh(cone(0.2, 0.36, 4), mat(color)); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.17; g.add(w); } g.add(mesh(sphere(0.08, 8, 6), mat(color))); return g; }
export function snowball() { return mesh(sphere(0.32, 14, 10), mat('#ffffff')); }
export function iceCream() { const g = new THREE.Group(); const c = mesh(cone(0.22, 0.6, 12), mat('#d9a35b')); c.rotation.x = Math.PI; g.add(c); const s = mesh(sphere(0.25, 12, 10), mat('#ff9ec4')); s.position.y = 0.38; g.add(s); return g; }
export function sweatDrop() { const g = new THREE.Group(); const s = mesh(sphere(0.07, 10, 8), mat('#8fd3ff', { roughness: 0.2 })); g.add(s); const c = mesh(cone(0.065, 0.12, 8), mat('#8fd3ff', { roughness: 0.2 })); c.position.y = 0.09; g.add(c); return g; }
export function present(color = '#e23b3b', ribbon = '#ffd54a', s = 1) { const g = new THREE.Group(); const b = mesh(rbox(1.2 * s, 1 * s, 1.2 * s, 0.06), mat(color)); b.position.y = 0.5 * s; g.add(b);
  const r1 = mesh(box(1.22 * s, 1.02 * s, 0.2 * s), mat(ribbon)); r1.position.y = 0.5 * s; g.add(r1); const r2 = mesh(box(0.2 * s, 1.02 * s, 1.22 * s), mat(ribbon)); r2.position.y = 0.5 * s; g.add(r2); return g; }
// attach a prop to a human's hand (side 1 = right) or a snowman's stick hand
export function hold(ch, prop, side = 1, offset = [0, 0, 0]) {
  const arm = side > 0 ? ch.armR : ch.armL;
  if (arm.userData.hand) { const h = arm.userData.hand; prop.position.set(offset[0], h.position.y - 0.55 + offset[1], 0.5 + offset[2]); }
  else prop.position.set(side * 1.32 + offset[0], 0.1 + offset[1], 0.15 + offset[2]);
  arm.add(prop); return prop;
}

// ---------- phone-charge episode ----------
const battCol = (p) => p >= 60 ? '#38e05a' : p >= 20 ? '#ffd23f' : '#ff3b3b';
function boltPath(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x + 18 * s, y); ctx.lineTo(x, y + 34 * s); ctx.lineTo(x + 14 * s, y + 34 * s); ctx.lineTo(x + 6 * s, y + 62 * s); ctx.lineTo(x + 30 * s, y + 22 * s); ctx.lineTo(x + 16 * s, y + 22 * s); ctx.lineTo(x + 26 * s, y); ctx.closePath(); }
const battCache = new Map();
// battery badge texture (320x128): optional lightning bolt on the left
export function batteryTex(pct, bolt = false) {
  pct = Math.round(pct); const key = pct + '|' + bolt; if (battCache.has(key)) return battCache.get(key);
  const t = canvasTex(320, 128, (ctx) => {
    if (bolt) { boltPath(ctx, 8, 30, 1.05); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1a1a'; ctx.stroke(); }
    ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff'; ctx.fillStyle = 'rgba(12,12,24,0.82)'; roundRect(ctx, 66, 18, 214, 92, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; roundRect(ctx, 284, 46, 24, 36, 8); ctx.fill();
    const fw = pct <= 0 ? 0 : Math.max(14, 186 * pct / 100); if (fw) { ctx.fillStyle = battCol(pct); roundRect(ctx, 80, 32, fw, 64, 12); ctx.fill(); }
    ctx.font = '900 58px "TikTok Sans", "Rubik", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(pct + '%', 173, 68); ctx.fillStyle = '#fff'; ctx.fillText(pct + '%', 173, 68);
  });
  battCache.set(key, t); return t;
}
// floating battery badge (sprite). setBattery(sprite, pct, bolt)
export function batterySprite(pct = 100, bolt = false, size = 1) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: batteryTex(pct, bolt), transparent: true, depthWrite: false, fog: false }));
  sp.scale.set(2.5 * size, 1.0 * size, 1); sp.renderOrder = 10; sp.userData.size = size; return sp;
}
export function setBattery(sp, pct, bolt = false) { const t = batteryTex(pct, bolt); if (sp.material.map !== t) { sp.material.map = t; sp.material.needsUpdate = true; } }
const scrCache = new Map();
function screenTex(pct, bolt, dead) {
  const key = dead ? 'dead' : Math.round(pct) + '|' + bolt; if (scrCache.has(key)) return scrCache.get(key);
  const t = canvasTex(160, 320, (ctx) => {
    if (dead) { ctx.fillStyle = '#050507'; ctx.fillRect(0, 0, 160, 320); return; }
    const g = ctx.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#3b5bdb'); g.addColorStop(1, '#9b4dff'); ctx.fillStyle = g; ctx.fillRect(0, 0, 160, 320);
    ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; roundRect(ctx, 30, 70, 100, 170, 16); ctx.stroke(); ctx.fillStyle = '#fff'; roundRect(ctx, 60, 54, 40, 16, 5); ctx.fill();
    const p = Math.round(pct), h = p <= 0 ? 0 : Math.max(10, 150 * p / 100); if (h) { ctx.fillStyle = battCol(p); roundRect(ctx, 40, 230 - h, 80, h, 8); ctx.fill(); }
    if (bolt) { boltPath(ctx, 56, 110, 1.4); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#222'; ctx.stroke(); }
    ctx.font = '900 44px "TikTok Sans", "Rubik", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(p + '%', 80, 292);
  });
  scrCache.set(key, t); return t;
}
export function phone(pct = 100, bolt = false) {
  const g = new THREE.Group(); const body = mesh(rbox(0.46, 0.86, 0.08, 0.06), mat('#141418')); g.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.76), new THREE.MeshBasicMaterial({ map: screenTex(pct, bolt, false) })); scr.position.z = 0.045; g.add(scr);
  g.userData.screen = scr; return g;
}
export function setPhone(ph, pct, bolt = false, dead = false) { const m = ph.userData.screen.material, t = screenTex(pct, bolt, dead); if (m.map !== t) { m.map = t; m.needsUpdate = true; } }
export function couch(color = '#8e3b46') {
  const g = new THREE.Group(), m = mat(color);
  const seat = mesh(rbox(3.6, 0.7, 1.6, 0.15), m); seat.position.y = 0.75; g.add(seat);
  const back = mesh(rbox(3.6, 1.5, 0.45, 0.15), m); back.position.set(0, 1.5, -0.62); g.add(back);
  for (const s of [-1, 1]) { const a = mesh(rbox(0.45, 1.05, 1.6, 0.12), m); a.position.set(s * 1.85, 1.05, 0); g.add(a); }
  for (const x of [-1.6, 1.6]) for (const z of [-0.6, 0.6]) { const l = mesh(cyl(0.08, 0.08, 0.4, 6), mat('#3a2a1a')); l.position.set(x, 0.2, z); g.add(l); }
  const cush = mesh(rbox(0.9, 0.7, 0.3, 0.12), mat('#ffd23f')); cush.position.set(-1.2, 1.3, -0.3); cush.rotation.z = 0.25; g.add(cush);
  return g;
}
// sagging cable between two points
export function cable(a, b, { sag = 0.5, color = '#1b1b1b', r = 0.035 } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), M = A.clone().lerp(B, 0.5); M.y = Math.min(A.y, B.y) - sag * 2;
  return mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 28, r, 6, false), mat(color), { cast: false });
}
export function potatoBattery() {
  const g = new THREE.Group(), cu = mat('#d98c4a', { metalness: 0.5, roughness: 0.35 }), zn = mat('#b8c0c8', { metalness: 0.5, roughness: 0.35 });
  for (let i = 0; i < 3; i++) { const p = mesh(sphere(0.34, 12, 10), mat('#b5895a')); p.scale.set(1.35, 0.85, 1); p.position.set(-0.85 + i * 0.85, 0.28, 0); g.add(p);
    const a = mesh(box(0.05, 0.36, 0.14), cu); a.position.set(-1.0 + i * 0.85, 0.6, 0); g.add(a); const b = mesh(box(0.05, 0.36, 0.14), zn); b.position.set(-0.7 + i * 0.85, 0.6, 0); g.add(b);
    if (i < 2) g.add(cable([-0.7 + i * 0.85, 0.78, 0], [-0.15 + i * 0.85, 0.78, 0], { sag: 0.08, color: '#d62828', r: 0.02 })); }
  g.userData.outA = new THREE.Vector3(-1.0, 0.78, 0); g.userData.outB = new THREE.Vector3(1.0, 0.78, 0);
  return g;
}
export function powerStrip(n = 6) {
  const g = new THREE.Group(); const body = mesh(rbox(0.55 * n + 0.3, 0.26, 0.62, 0.08), mat('#f2f2f2')); body.position.y = 0.13; g.add(body); g.userData.sockets = [];
  for (let i = 0; i < n; i++) { const x = -0.275 * (n - 1) + i * 0.55; const s = mesh(box(0.26, 0.04, 0.3), mat('#333')); s.position.set(x, 0.27, 0); g.add(s); g.userData.sockets.push(new THREE.Vector3(x, 0.3, 0)); }
  const led = mesh(box(0.12, 0.05, 0.12), new THREE.MeshBasicMaterial({ color: '#4cff8a' })); led.position.set(0.275 * n, 0.28, 0); g.add(led);
  return g;
}
// town Christmas tree with switchable lights: setTreeLights(tree, 0..1)
export function bigTree(scale = 1) {
  const g = new THREE.Group(), cols = ['#ff3b3b', '#ffd23f', '#3fd2ff', '#ff6bd6', '#ffffff'];
  const trunk = mesh(cyl(0.6, 0.7, 2, 10), mat('#5a3a22')); trunk.position.y = 1; g.add(trunk);
  for (let k = 0; k < 5; k++) { const c = mesh(cone(4.4 - k * 0.8, 4.2 - k * 0.4, 12), mat('#1f8f4a', { flat: true })); c.position.y = 3.0 + k * 2.4; g.add(c); }
  const bulbs = []; for (let k = 0; k < 70; k++) { const c = cols[k % 5]; const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0 });
    const y = 1.6 + (k / 70) * 12.2, r = Math.max(0.3, 4.3 * (1 - (y - 1.2) / 14)) + 0.15, a = k * 2.399; const b = mesh(sphere(0.22, 8, 6), m, { cast: false }); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b); bulbs.push(b); }
  const star = mesh(new THREE.OctahedronGeometry(1.0), new THREE.MeshStandardMaterial({ color: '#ffd23b', emissive: '#ffd23b', emissiveIntensity: 0.1 })); star.position.y = 15.4; g.add(star);
  g.userData.bulbs = bulbs; g.userData.star = star; g.scale.setScalar(scale); return g;
}
export function setTreeLights(tree, k, t = 0) { tree.userData.bulbs.forEach((b, i) => { b.material.emissiveIntensity = k * (1.3 + 0.5 * Math.sin(t * 6 + i)); }); tree.userData.star.material.emissiveIntensity = 0.1 + k * 2.0; }
export function sleigh() {
  const g = new THREE.Group(), red = mat('#c62828'), gold = mat('#f2c14e', { metalness: 0.4, roughness: 0.4 });
  const body = mesh(rbox(2.6, 1.1, 1.7, 0.22), red); body.position.set(0, 1.05, 0); g.add(body);
  const back = mesh(rbox(0.5, 1.7, 1.7, 0.2), red); back.position.set(-1.15, 1.55, 0); g.add(back);
  const trim = mesh(box(2.7, 0.12, 1.76), gold); trim.position.set(0, 1.62, 0); g.add(trim);
  for (const s of [-1, 1]) { const run = mesh(box(3.3, 0.12, 0.12), gold); run.position.set(0.2, 0.2, s * 0.72); g.add(run);
    const curl = mesh(torus(0.32, 0.06, 6, 14, Math.PI), gold); curl.position.set(1.85, 0.52, s * 0.72); curl.rotation.z = -Math.PI / 2; g.add(curl);
    for (const x of [-0.85, 0.85]) { const st = mesh(box(0.1, 0.5, 0.1), gold); st.position.set(x, 0.45, s * 0.72); g.add(st); } }
  const sack = mesh(sphere(0.62, 12, 10), mat('#8d6e4a')); sack.scale.set(1, 1.2, 1); sack.position.set(-0.55, 2.0, 0); g.add(sack);
  return g;
}
export function reindeer() {
  const g = new THREE.Group(), brown = mat('#8b5a3c'), dark = mat('#4a3020');
  const body = mesh(rbox(1.7, 0.85, 0.75, 0.22), brown); body.position.y = 1.35; g.add(body);
  const belly = mesh(rbox(1.2, 0.3, 0.6, 0.1), mat('#e8d6b8')); belly.position.y = 0.98; g.add(belly);
  const neck = mesh(rbox(0.42, 0.95, 0.42, 0.12), brown); neck.position.set(0.78, 1.85, 0); neck.rotation.z = -0.42; g.add(neck);
  const head = mesh(rbox(0.75, 0.48, 0.48, 0.14), brown); head.position.set(1.2, 2.3, 0); g.add(head);
  const nose = mesh(sphere(0.11, 8, 6), mat('#2a1a10')); nose.position.set(1.58, 2.28, 0); g.add(nose);
  for (const s of [-1, 1]) { const e = mesh(sphere(0.06, 8, 6), mat('#111')); e.position.set(1.32, 2.42, s * 0.22); g.add(e);
    const a = mesh(cyl(0.04, 0.05, 0.75, 5), dark); a.position.set(1.02, 2.82, s * 0.18); a.rotation.x = s * 0.35; g.add(a);
    const b = mesh(cyl(0.03, 0.04, 0.38, 5), dark); b.position.set(1.16, 2.9, s * 0.32); b.rotation.set(s * 0.2, 0, -0.8); g.add(b); }
  g.userData.legs = [];
  for (const x of [-0.6, 0.6]) for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(x, 1.05, s * 0.24); const l = mesh(cyl(0.09, 0.08, 1.0, 6), brown); l.position.y = -0.5; piv.add(l); g.add(piv); g.userData.legs.push(piv); }
  const tail = mesh(sphere(0.14, 8, 6), mat('#e8d6b8')); tail.position.set(-0.9, 1.6, 0); g.add(tail);
  return g;
}
export function gallop(rd, t, ph = 0) { rd.userData.legs.forEach((l, i) => { l.rotation.z = Math.sin((t + ph) * 11 + (i < 2 ? 0 : Math.PI)) * 0.6; }); }
// zigzag lightning bolt (flat, unlit)
export function boltMesh(color = '#ffe14a', s = 1) {
  const sh = new THREE.Shape(); const P = [[0.18, 0], [0, 0.34], [0.14, 0.34], [0.06, 0.62], [0.3, 0.22], [0.16, 0.22], [0.26, 0]];
  sh.moveTo(P[0][0], -P[0][1]); for (const p of P.slice(1)) sh.lineTo(p[0], -p[1]);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false }));
  m.geometry.translate(-0.15, 0.31, 0); m.scale.setScalar(s * 3); m.renderOrder = 9; return m;
}
// the kid's bedroom (open top, faces +z)
export function bedroom() {
  const g = new THREE.Group(), wall = mat('#5b7fd6');
  const floor = mesh(box(12, 0.2, 11), mat('#8a6a4a')); floor.position.y = -0.1; g.add(floor);
  const back = mesh(box(12, 8, 0.3), wall); back.position.set(0, 4, -5.5); g.add(back);
  for (const s of [-1, 1]) { const w = mesh(box(0.3, 8, 11), wall); w.position.set(s * 6, 4, 0); g.add(w); }
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 208, (ctx) => {
    const gr = ctx.createLinearGradient(0, 0, 0, 208); gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#2d3f7c'); ctx.fillStyle = gr; ctx.fillRect(0, 0, 256, 208);
    ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % 256, (i * 53) % 150, 2, 2);
    ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(190, 50, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f8fd'; ctx.fillRect(0, 170, 256, 38); }) }));
  win.position.set(2.6, 4.8, -5.33); g.add(win);
  const fr = mat('#ffffff'); for (const [w, h, x, y] of [[3.5, 0.2, 2.6, 6.15], [3.5, 0.2, 2.6, 3.45], [0.2, 2.9, 0.85, 4.8], [0.2, 2.9, 4.35, 4.8], [0.12, 2.6, 2.6, 4.8]]) { const b = mesh(box(w, h, 0.16), fr); b.position.set(x, y, -5.28); g.add(b); }
  const bed = mesh(rbox(3.3, 0.9, 5.2, 0.1), mat('#f0f0f0')); bed.position.set(-4.0, 0.45, -2.6); g.add(bed);
  const blanket = mesh(rbox(3.4, 0.3, 3.4, 0.12), mat('#2fae62')); blanket.position.set(-4.0, 1.0, -1.8); g.add(blanket);
  const pillow = mesh(rbox(2.2, 0.45, 0.9, 0.18), mat('#ffffff')); pillow.position.set(-4.0, 1.15, -4.5); g.add(pillow);
  const desk = mesh(rbox(3.8, 0.2, 1.6, 0.05), mat('#a0703f')); desk.position.set(2.6, 2.2, -4.5); g.add(desk);
  for (const x of [0.9, 4.3]) for (const z of [-5.1, -3.9]) { const l = mesh(box(0.15, 2.1, 0.15), mat('#7a532c')); l.position.set(x, 1.05, z); g.add(l); }
  const lampB = mesh(cyl(0.3, 0.35, 0.12, 12), mat('#333')); lampB.position.set(4.0, 2.36, -4.6); g.add(lampB);
  const lampS = mesh(cone(0.45, 0.6, 12), new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb84a', emissiveIntensity: 1.2 })); lampS.position.set(4.0, 3.2, -4.6); g.add(lampS);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), texMat(labelTex('HUSS!', { w: 512, h: 280, bg: '#ff8a1f', fg: '#ffffff', font: '900 150px "TikTok Sans", "Rubik", sans-serif', border: '#ffffff' })));
  poster.position.set(-2.6, 5.4, -5.33); g.add(poster);
  const rug = mesh(cyl(2.4, 2.4, 0.05, 28), mat('#ff8a1f')); rug.position.set(0.6, 0.03, 0.2); g.add(rug);
  return g;
}
