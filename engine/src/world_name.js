// TALLBURY: "In this town, every time someone says your name, you grow one inch."
// A street of tall, narrow, stepped-gable row houses whose front doors match their owners (a 14-ft door for the
// popular baker, a normal one for Max, and a tiny extra door next to Huss's), lamp posts painted like rulers, a
// ruler-shaped welcome sign; Steve the giant dog lives behind the east row. Interiors far off-map: a classroom
// (desk tops at 2.6, taller than Huss) and the school cafeteria. A sea of clouds hangs over the town (hidden
// until the sky shots).
import { THREE, mesh, rbox, box, sphere, cyl, cone, mat, basic, canvasTex, texMat, labelTex, roundRect, rng } from './lib.js';
import { picket, mailbox, desk, chair } from './world_tooth.js';
import { car, bake } from './world_whisper.js';
import { tree } from './world_big.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const TB = {
  FRONT: 9.5,               // house fronts at x = -9.5 (west row, faces +x) and +9.5 (east row, faces -x)
  MAX: V3(-9.5, 0, 40.5),     // Max's door (west row)
  HUSS: V3(9.5, 0, 20),     // Huss's door (east row); his own tiny door is 2.2 further toward -z
  GRAN: V3(-9.5, 0, 4.25),     // Grandma's door (west row)
  OWNER: V3(9.5, 0, -14),   // Steve's owner's door (east row)
  STEVE: V3(31, 0, -12),    // Steve sits behind the east row
  CLASS: V3(400, 0, 0),     // classroom: chalkboard on the -z wall, desks face -z
  CAFE: V3(-400, 0, 0),     // cafeteria: two long tables along x
  CLOUD: 158,               // cloud tops
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const F = (w, s) => `${w} ${s}px "TikTok Sans", "Rubik", sans-serif`;

// ------------------------------------------------------------------ textures
const grassTex = () => tex('grass', () => canvasTex(256, 256, (x) => { const R = rng(5); x.fillStyle = '#86c45c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) { x.fillStyle = R() < 0.5 ? `rgba(60,140,50,${0.15 + R() * 0.2})` : `rgba(200,235,130,${0.14 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); } }, { repeat: [160, 160] }));
const asphaltTex = () => tex('asph', () => canvasTex(256, 256, (x) => { const R = rng(9); x.fillStyle = '#5a5e66'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const g = 72 + R() * 40; x.fillStyle = `rgba(${g},${g + 2},${g + 6},0.5)`; x.fillRect(R() * 256, R() * 256, 2, 2); } }, { repeat: [2, 50] }));
const cobbleTex = () => tex('cobble', () => canvasTex(256, 256, (x) => { const R = rng(12); x.fillStyle = '#b9a88f'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const g = R(); x.fillStyle = `rgb(${214 + g * 26},${200 + g * 24},${176 + g * 22})`; roundRect(x, c * 32 + (r % 2) * 16 - 8, r * 32 + 2, 28, 28, 7); x.fill(); } }, { repeat: [2, 60] }));
// facade: wall colour, rows of tall white-framed windows with shutters; the bottom 'skip' rows are left plain (door storey)
const facadeTex = (wall, trim, shutter, cols, rows, skip) => tex(`f${wall}${cols}${rows}${skip}`, () => canvasTex(256, 512, (x, w, h) => {
  x.fillStyle = wall; x.fillRect(0, 0, w, h);
  const R = rng(wall.length * 7 + cols * 3 + rows); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.02 + R() * 0.03})`; x.fillRect(R() * w, R() * h, 3 + R() * 6, 2); }
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows - skip; r++) for (let c = 0; c < cols; c++) { const ww = cw * 0.5, wh = rh * 0.62, x0 = c * cw + (cw - ww) / 2, y0 = r * rh + rh * 0.18;
    x.fillStyle = shutter; x.fillRect(x0 - ww * 0.32, y0, ww * 0.3, wh); x.fillRect(x0 + ww * 1.02, y0, ww * 0.3, wh);
    x.fillStyle = trim; x.fillRect(x0 - 5, y0 - 5, ww + 10, wh + 10);
    const g = x.createLinearGradient(0, y0, 0, y0 + wh); g.addColorStop(0, '#cdeeff'); g.addColorStop(1, '#7fb6e0'); x.fillStyle = g; x.fillRect(x0, y0, ww, wh);
    x.fillStyle = trim; x.fillRect(x0 + ww / 2 - 2, y0, 4, wh); x.fillRect(x0, y0 + wh * 0.45, ww, 4);
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(x0 + 4, y0 + 4, ww * 0.18, wh * 0.36);
    x.fillStyle = '#8a5a3c'; x.fillRect(x0 - 6, y0 + wh + 4, ww + 12, 8); }
  x.fillStyle = trim; x.fillRect(0, h - rh * skip - 6, w, 8); }));
export const rulerTex = (n = 10, bg = '#ffd54a') => tex('ruler' + n + bg, () => canvasTex(64, 512, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1d24';
  for (let i = 0; i <= n * 4; i++) { const y = h - i * h / (n * 4); const L = i % 4 === 0 ? w * 0.7 : i % 2 === 0 ? w * 0.45 : w * 0.28; x.fillRect(0, y - 2, L, 4); } }));
const signTex = () => tex('welcome', () => canvasTex(1024, 512, (x, w, h) => {
  x.fillStyle = '#ffd54a'; roundRect(x, 0, 0, w, h, 50); x.fill(); x.fillStyle = '#1d1d24';
  for (let i = 0; i <= 40; i++) { const xx = 40 + i * (w - 80) / 40; const L = i % 10 === 0 ? 90 : i % 5 === 0 ? 62 : 36; x.fillRect(xx - 3, 0, 6, L); x.fillRect(xx - 3, h - L, 6, L); }
  x.textAlign = 'center'; x.font = F(900, 58); x.fillText('WELCOME TO', w / 2, 178);
  x.font = F(900, 168); x.fillStyle = '#e2394c'; x.fillText('TALLBURY', w / 2, 330);
  x.fillStyle = '#1d1d24'; x.font = F('italic 800', 50); x.fillText('say hi to your neighbors!', w / 2, 404); }));
const boardTex = () => tex('board', () => canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#24493a'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 30; i++) x.fillRect(Math.random() * w, Math.random() * h, 160, 30);
  x.fillStyle = '#f4f1e6'; x.font = F(800, 74); x.textAlign = 'left'; x.fillText('Spelling test:', 70, 120);
  x.font = F(700, 60); ['1. giraffe', '2. ladder', '3. skyscraper'].forEach((s, i) => x.fillText(s, 110, 220 + i * 90));
  x.font = F(800, 64); x.textAlign = 'right'; x.fillText('TUESDAY', w - 70, 120); }));
const lunchTex = () => tex('lunch', () => labelTex('LUNCH  ★  TALLBURY SCHOOL  ★  LUNCH', { w: 2048, h: 180, bg: '#ff8a1f', fg: '#ffffff', font: F(900, 110), radius: 20 }));
const cardTex = (text, bg, fg = '#ffffff') => tex('c' + text + bg, () => labelTex(text, { w: 512, h: 128, bg, fg, font: F(900, 70), radius: 22 }));

// ------------------------------------------------------------------ builders
const wood = (c = '#8a5a3c') => mat(c, { roughness: 0.8 });
// a narrow row house; front facade at local +z (z = d/2), centred on x = 0, door bottom-centre (or at doorX)
export function rowHouse({ w = 8, h = 15, d = 10, wall = '#f2a7b8', trim = '#ffffff', shutter = '#3f7d5a', door = '#2f6fd6', doorW = 2.2, doorH = 4.2, doorX = 0, gable = 'step', steps = 3, sign = null } = {}) {
  const g = new THREE.Group();
  const rows = Math.max(2, Math.round(h / 4.4)), cols = w > 8.6 ? 3 : 2, skip = Math.min(rows - 1, Math.ceil((doorH + 0.8) / (h / rows)));
  const fm = [mat(wall), mat(wall), mat(wall), mat(wall), new THREE.MeshStandardMaterial({ map: facadeTex(wall, trim, shutter, cols, rows, skip), roughness: 0.85 }), mat(wall)];
  const body = mesh(new THREE.BoxGeometry(w, h, d), fm); body.position.y = h / 2; g.add(body);
  const cornice = mesh(box(w + 0.3, 0.35, 0.5), mat(trim)); cornice.position.set(0, h, d / 2 + 0.05); g.add(cornice);
  // gable on top (front)
  const gm = mat(wall);
  if (gable === 'step') { for (let i = 0; i < steps; i++) { const ww = w * (1 - (i + 1) / (steps + 1.2)); const s = mesh(box(ww, 1.6, d * 0.5), gm); s.position.set(0, h + 0.8 + i * 1.6, d / 4); g.add(s);
      const cap = mesh(box(ww + 0.25, 0.22, d * 0.5 + 0.1), mat(trim)); cap.position.set(0, h + 1.6 + i * 1.6, d / 4); g.add(cap); }
    const top = steps * 1.6; const rf = mesh(new THREE.ConeGeometry(w * 0.62, top + 0.6, 4), mat('#6a3b2f')); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.75); rf.position.set(0, h + (top + 0.6) / 2, -d / 6); g.add(rf);
  } else if (gable === 'bell') { const b = mesh(new THREE.CylinderGeometry(0, w / 2, 3.6, 4, 1), gm); b.rotation.y = Math.PI / 4; b.scale.set(1.0, 1, 0.35); b.position.set(0, h + 1.8, d / 2 - 0.9); g.add(b);
    const orb = mesh(sphere(0.45, 12, 8), mat(trim)); orb.position.set(0, h + 3.9, d / 2 - 0.9); g.add(orb);
    const rf = mesh(new THREE.ConeGeometry(w * 0.62, 3.2, 4), mat('#3f4a6a')); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.8); rf.position.set(0, h + 1.6, -d / 8); g.add(rf);
  } else { const rf = mesh(new THREE.ConeGeometry(w * 0.64, 4.2, 4), mat('#a8453b')); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 1.35); rf.position.set(0, h + 2.1, 0); g.add(rf); }
  // door + frame + step
  const fr = mesh(box(doorW + 0.6, doorH + 0.35, 0.3), mat(trim)); fr.position.set(doorX, (doorH + 0.35) / 2, d / 2 + 0.06); g.add(fr);
  const dr = mesh(rbox(doorW, doorH, 0.22, Math.min(0.12, doorW * 0.05)), mat(door)); dr.position.set(doorX, doorH / 2, d / 2 + 0.16); g.add(dr);
  const kb = mesh(sphere(Math.max(0.08, doorW * 0.055), 10, 8), mat('#ffd54a', { metalness: 0.5, roughness: 0.3 })); kb.position.set(doorX + doorW * 0.32, doorH * 0.48, d / 2 + 0.32); g.add(kb);
  const st = mesh(box(doorW + 1.2, 0.3, 0.9), mat('#e9e4da')); st.position.set(doorX, 0.15, d / 2 + 0.45); g.add(st);
  if (sign) { const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), texMat(cardTex(sign.text, sign.bg))); sp.position.set(doorX, doorH + 0.75, d / 2 + 0.23); g.add(sp); }
  g.userData = { w, h, d, doorX, doorH };
  return g;
}
export function rulerPost(h = 10) { const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.42), new THREE.MeshStandardMaterial({ map: rulerTex(10), roughness: 0.6 })); p.position.y = h / 2; p.castShadow = true; g.add(p);
  const arm = mesh(box(0.2, 0.2, 1.8), mat('#2b2b33')); arm.position.set(0, h - 0.2, 0.8); g.add(arm);
  const lp = mesh(sphere(0.42, 12, 10), mat('#fff3c4', { emissive: '#ffe9a0', emissiveIntensity: 0.5 })); lp.position.set(0, h - 0.55, 1.55); g.add(lp);
  const hood = mesh(cone(0.6, 0.5, 12), mat('#2b2b33')); hood.position.set(0, h - 0.2, 1.55); g.add(hood);
  return g; }
export function bench(len = 18) { const g = new THREE.Group(); const s = mesh(rbox(len, 0.22, 1.1, 0.06), wood('#b07a48')); s.position.y = 1.5; g.add(s);
  for (const x of [-len / 2 + 1, len / 2 - 1]) { const l = mesh(box(0.25, 1.5, 0.8), mat('#9aa0a8')); l.position.set(x, 0.75, 0); g.add(l); } return g; }
export function longTable(len = 20) { const g = new THREE.Group(); const t = mesh(rbox(len, 0.26, 3.2, 0.08), mat('#e8e2d6')); t.position.y = 2.6; g.add(t);
  for (const x of [-len / 2 + 1.2, len / 2 - 1.2]) for (const z of [-1.1, 1.1]) { const l = mesh(cyl(0.1, 0.1, 2.5, 8), mat('#9aa0a8')); l.position.set(x, 1.3, z); g.add(l); } return g; }
export function tray(col = '#6fb6ff') { const g = new THREE.Group(); const t = mesh(rbox(1.3, 0.08, 0.9, 0.03), mat(col)); g.add(t);
  const f1 = mesh(sphere(0.2, 10, 8), mat('#ffd54a')); f1.position.set(-0.3, 0.12, 0); f1.scale.y = 0.6; g.add(f1);
  const f2 = mesh(box(0.4, 0.14, 0.3), mat('#7ec850')); f2.position.set(0.3, 0.1, 0.1); g.add(f2);
  const mk = mesh(box(0.22, 0.36, 0.22), mat('#ffffff')); mk.position.set(0.35, 0.22, -0.25); g.add(mk); return g; }
export function plane() { const g = new THREE.Group(); const wm = mat('#f4f4f6', { roughness: 0.4 }), rm = mat('#e2394c');
  const f = mesh(cyl(1.5, 1.5, 16, 20), wm); f.rotation.z = Math.PI / 2; g.add(f);
  const nose = mesh(sphere(1.5, 20, 14), wm); nose.scale.set(1.6, 1, 1); nose.position.x = 8; g.add(nose);
  const tailc = mesh(cone(1.5, 4, 20), wm); tailc.rotation.z = Math.PI / 2; tailc.position.x = -10; g.add(tailc);
  const stripe = mesh(cyl(1.52, 1.52, 16, 20, true), rm); stripe.rotation.z = Math.PI / 2; stripe.scale.set(1, 1, 1); stripe.position.y = 0; stripe.scale.set(1, 1, 0.25); g.add(stripe);
  const wing = mesh(rbox(4.2, 0.3, 22, 0.12), wm); wing.position.set(0.5, -0.4, 0); g.add(wing);
  const fin = mesh(rbox(3.0, 4.0, 0.3, 0.1), rm); fin.position.set(-9.6, 2.4, 0); fin.rotation.z = -0.35; g.add(fin);
  const tw = mesh(rbox(2.2, 0.25, 7.5, 0.08), wm); tw.position.set(-10, 0.4, 0); g.add(tw);
  for (const z of [-5.5, 5.5]) { const en = mesh(cyl(0.7, 0.7, 2.6, 14), mat('#b8bec8', { metalness: 0.5 })); en.rotation.z = Math.PI / 2; en.position.set(1.4, -1.2, z); g.add(en); }
  const cock = mesh(box(1.4, 0.9, 2.2), mat('#9fd0ff', { roughness: 0.15, transparent: true, opacity: 0.3 }), { cast: false }); cock.position.set(8.6, 0.7, 0); g.add(cock);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const wdw = mesh(box(0.5, 0.55, 0.05), mat('#2b3d52')); wdw.position.set(5.6 - i * 1.5, 0.45, s * 1.5); g.add(wdw); }
  return g; }
export function puffCloud(R, s = 1) { const g = new THREE.Group(); const n = 5 + Math.floor(R() * 4); const m = mat('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.28 });
  for (let i = 0; i < n; i++) { const r = (5 + R() * 5) * s; const sp = mesh(sphere(r, 16, 12), m, { cast: false, receive: false }); sp.position.set((i - n / 2) * 6.5 * s + R() * 3 * s, R() * 3 * s, (R() - 0.5) * 8 * s); g.add(sp); }
  return g; }

// ------------------------------------------------------------------ the world
const WEST = [ // [z centre, width, height, wall, shutter, door, doorH, gable]
  [84, 8.5, 16, '#f7d774', '#2f6fd6', '#e2394c', 4.2, 'step'], [75.5, 8, 21, '#8ec5ec', '#ffffff', '#ffb020', 9.5, 'bell'], [67.5, 8, 14, '#f4b183', '#3f7d5a', '#2f6fd6', 4.2, 'neck'],
  [59, 9, 18, '#b9a7f0', '#ffd54a', '#3f7d5a', 5.5, 'step'], [50, 9, 15, '#a8e0b8', '#e2394c', '#6b4fa0', 4.2, 'bell'],
  [40.5, 9.5, 17, '#f2a7b8', '#3f4a6a', '#2f6fd6', 4.2, 'step'],  // Max
  [31.5, 8.5, 24, '#f08a7e', '#ffffff', '#1d1d24', 14, 'bell'], [22.5, 9.5, 16, '#e9e2d0', '#2f6fd6', '#e2394c', 4.6, 'step'],
  [13.5, 8.5, 19, '#8ec5ec', '#ff8a1f', '#ffd54a', 6, 'neck'],
  [4.25, 10, 14, '#ffd0dc', '#b84a6a', '#6b4fa0', 3.8, 'bell'],   // Grandma
  [-5.5, 9.5, 17, '#f7d774', '#3f7d5a', '#2fae62', 4.2, 'step'], [-15, 9.5, 20, '#a8e0b8', '#2f6fd6', '#e2394c', 7, 'bell'],
  [-24.5, 9.5, 16, '#f4b183', '#6b4fa0', '#2f6fd6', 4.2, 'step'], [-34, 9.5, 18, '#b9a7f0', '#ffffff', '#ffb020', 4.4, 'neck'],
  [-43.5, 9.5, 15, '#f2a7b8', '#2fae62', '#3f4a6a', 4.2, 'step'], [-53, 9.5, 22, '#e9e2d0', '#e2394c', '#2f6fd6', 10, 'bell'],
  [-62.5, 9.5, 17, '#8ec5ec', '#ffd54a', '#e2394c', 4.2, 'step'], [-72, 9.5, 15, '#f08a7e', '#3f7d5a', '#ffd54a', 4.2, 'neck'], [-81.5, 9.5, 19, '#f7d774', '#2f6fd6', '#2fae62', 5, 'step'],
];
const EAST = [
  [84, 8.5, 18, '#a8e0b8', '#e2394c', '#2f6fd6', 4.2, 'bell'], [75.5, 8.5, 15, '#f2a7b8', '#2f6fd6', '#ffd54a', 4.2, 'step'], [67, 8.5, 20, '#f7d774', '#6b4fa0', '#3f7d5a', 8, 'neck'],
  [58, 9.5, 16, '#e9e2d0', '#3f7d5a', '#e2394c', 4.2, 'step'], [48.5, 9.5, 22, '#b9a7f0', '#ffffff', '#ffb020', 11, 'bell'],
  [39, 9.5, 15, '#f4b183', '#2f6fd6', '#2fae62', 4.2, 'step'], [29.5, 9.5, 17, '#8ec5ec', '#ffd54a', '#e2394c', 5, 'neck'],
  [20, 9.5, 14, '#ffe2a8', '#e2394c', '#2f6fd6', 4.2, 'step'],  // Huss (plus his own tiny door)
  [10.5, 9.5, 19, '#f08a7e', '#3f4a6a', '#ffd54a', 6, 'bell'], [1, 9.5, 16, '#a8e0b8', '#6b4fa0', '#2f6fd6', 4.2, 'step'],
  [-8.5, 9.5, 15, '#f2a7b8', '#2fae62', '#e2394c', 4.2, 'neck'],
  [-18, 9.5, 18, '#f7d774', '#2f6fd6', '#6b4fa0', 4.2, 'step'], [-27.5, 9.5, 21, '#e9e2d0', '#e2394c', '#3f7d5a', 9, 'bell'],
  [-37, 9.5, 15, '#b9a7f0', '#ffd54a', '#2f6fd6', 4.2, 'step'], [-46.5, 9.5, 17, '#8ec5ec', '#3f7d5a', '#e2394c', 4.6, 'neck'],
  [-56, 9.5, 20, '#f4b183', '#2f6fd6', '#ffd54a', 7, 'step'], [-65.5, 9.5, 16, '#a8e0b8', '#e2394c', '#2f6fd6', 4.2, 'bell'], [-75, 9.5, 18, '#f2a7b8', '#ffffff', '#2fae62', 4.2, 'step'],
];

export function tallWorld(E) {
  const root = new THREE.Group(); root.name = 'tallbury'; E.scene.add(root);
  const R = rng(91);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const st = new THREE.Group(); root.add(st);
  const road = mesh(new THREE.PlaneGeometry(11, 260), new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, -30); st.add(road);
  for (let z = 96; z > -158; z -= 7) { const dsh = mesh(box(0.3, 0.02, 3.2), basic('#f4f1e8'), { cast: false }); dsh.position.set(0, 0.05, z); st.add(dsh); }
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.22, 260), new THREE.MeshStandardMaterial({ map: cobbleTex(), roughness: 0.9 })); sw.position.set(s * 7.5, 0.11, -30); sw.receiveShadow = true; st.add(sw);
    const cb = mesh(box(0.3, 0.3, 260), mat('#bdb8ae'), { cast: false }); cb.position.set(s * 5.5, 0.15, -30); st.add(cb); }
  // the rows
  const houses = {};
  for (const [side, list] of [[-1, WEST], [1, EAST]]) for (const [z, w, h, wall, sh, door, dH, gab] of list) {
    if (!wall) continue;
    const opts = { w, h, d: 11, wall, shutter: sh, door, doorH: dH, doorW: Math.max(1.8, dH * 0.48), gable: gab, steps: h > 18 ? 4 : 3 };
    const hs = rowHouse(opts); hs.position.set(side * (TB.FRONT + 5.5), 0, z); hs.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; root.add(hs); houses[`${side < 0 ? 'w' : 'e'}${z}`] = hs;
  }
  // Huss's tiny extra door (east row, z = 20 house): 1.1 x 2.4, at 2.4 toward -z of the main door, with a name plate
  const hz = TB.HUSS.z, tdz = hz - 2.6;
  const tfr = mesh(box(0.3, 2.65, 1.5), mat('#ffffff')); tfr.position.set(TB.FRONT - 0.06, 1.32, tdz); st.add(tfr);
  const tdr = mesh(rbox(0.22, 2.4, 1.15, 0.06), mat('#2fae62')); tdr.position.set(TB.FRONT - 0.16, 1.2, tdz); st.add(tdr);
  const tkb = mesh(sphere(0.08, 8, 6), mat('#ffd54a', { metalness: 0.5 })); tkb.position.set(TB.FRONT - 0.32, 1.15, tdz + 0.35); st.add(tkb);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), texMat(cardTex('HUSS', '#1d1d24', '#ffd54a'))); plate.position.set(TB.FRONT - 0.2, 2.85, tdz); plate.rotation.y = -Math.PI / 2; st.add(plate);
  // Steve's lot: past the end of the east row (z < -84): a lawn, a picket fence along the sidewalk with a gate, a STEVE mailbox and a (far too) small doghouse
  const lot = mesh(box(70, 0.08, 60), mat('#7fbd56')); lot.position.set(45, 0.04, -118); st.add(lot);
  for (const [z0, z1] of [[-86, -97], [-103, -146]]) { const f = picket(z0 - z1, 1.4); f.position.set(TB.FRONT + 0.3, 0, (z0 + z1) / 2); f.rotation.y = Math.PI / 2; st.add(f); }
  const smb = mailbox('#ff8a1f'); smb.position.set(TB.FRONT - 1.2, 0, -96.4); smb.rotation.y = -Math.PI / 2; st.add(smb);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), texMat(cardTex('BEWARE OF STEVE', '#e2394c'))); sp.position.set(TB.FRONT + 0.1, 2.3, -91.5); sp.rotation.y = -Math.PI / 2; st.add(sp);
  const spp = mesh(box(0.2, 2.2, 0.2), mat('#6b4a2f')); spp.position.set(TB.FRONT + 0.25, 1.1, -91.5); st.add(spp);
  const dh = new THREE.Group(); const dhb = mesh(box(2.2, 1.8, 2.2), wood('#c0603a')); dhb.position.y = 0.9; dh.add(dhb);
  const dhr = mesh(new THREE.ConeGeometry(1.9, 1.1, 4), mat('#7a3a2a')); dhr.rotation.y = Math.PI / 4; dhr.position.y = 2.35; dh.add(dhr);
  const dha = mesh(box(0.05, 1.1, 1.0), mat('#2b1a12')); dha.position.set(-1.11, 0.6, 0); dh.add(dha);
  const dhs = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), texMat(cardTex('STEVE', '#ffd54a', '#1d1d24'))); dhs.position.set(-1.13, 1.45, 0); dhs.rotation.y = -Math.PI / 2; dh.add(dhs);
  dh.position.set(14.5, 0, -100); st.add(dh);
  // ruler lamp posts, mailboxes, planters
  for (const s of [-1, 1]) for (let z = 88; z > -96; z -= 22) { const l = rulerPost(10); l.position.set(s * 6.1, 0, z + (s > 0 ? 11 : 0)); l.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; st.add(l); }
  for (const [x, z, c] of [[-7.3, 36.5, '#e2574c'], [7.3, 23.4, '#2f6fd6'], [-7.3, 0.8, '#ffb020'], [7.3, -10.8, '#2fae62']]) { const mb = mailbox(c); mb.position.set(x, 0, z); mb.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; st.add(mb); }
  for (const [side, list] of [[-1, WEST], [1, EAST]]) list.forEach(([z, w, , wall], i) => { if (!wall || i % 2 || !list[i + 1] || !list[i + 1][3]) return; const zb = z - w / 2;
    const pb = mesh(rbox(1.2, 0.8, 1.2, 0.1), mat('#b86a5a')); pb.position.set(side * 8.9, 0.6, zb); st.add(pb);
    const fl = mesh(sphere(0.68, 10, 8), mat(['#ff6fa8', '#ffd54a', '#ff8a3d', '#b9a7f0'][(i / 2) % 4])); fl.position.set(side * 8.9, 1.32, zb); fl.scale.y = 0.7; st.add(fl); });
  // welcome sign: a giant ruler on two posts at the north end
  const ws = new THREE.Group(); const wsb = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), texMat(signTex())); wsb.position.y = 4.6; ws.add(wsb);
  const wsBack = mesh(rbox(10.3, 5.3, 0.3, 0.1), mat('#c9a227')); wsBack.position.set(0, 4.6, -0.17); ws.add(wsBack);
  for (const x of [-3.6, 3.6]) { const p = mesh(box(0.45, 2.4, 0.45), mat('#2b2b33')); p.position.set(x, 1.0, -0.3); ws.add(p); }
  ws.position.set(4.2, 0, 96); ws.rotation.y = -0.38; root.add(ws);
  // trees + hills behind the rows
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = 90 - Math.floor(i / 2) * 15 + R() * 4; const t = tree(1.2 + R() * 0.5, i * 13 + 5); t.position.set(s * (24 + R() * 10), 0, z); if (!(s > 0 && Math.abs(z - TB.OWNER.z) < 22)) root.add(t); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 420 + R() * 60, hs = 50 + R() * 50; const h = mesh(sphere(1, 20, 10), mat(['#7cc35b', '#6db450', '#8acb68'][i % 3]), { cast: false }); h.scale.set(hs * 1.7, hs * 0.5, hs); h.position.set(Math.cos(a) * r, -6, Math.sin(a) * r); root.add(h); }
  bake(st);

  // ---------------- the sea of clouds (only for the sky shots) ----------------
  const sky = new THREE.Group(); sky.visible = false; root.add(sky);
  const RC = rng(5);
  for (let i = 0; i < 90; i++) { const a = RC() * Math.PI * 2, r = 20 + Math.sqrt(RC()) * 260; const c = puffCloud(RC, 1.0 + RC() * 0.5); c.position.set(Math.cos(a) * r, TB.CLOUD - 14 + RC() * 4, Math.sin(a) * r - 40); c.rotation.y = RC() * 3; sky.add(c); }
  const deck = mesh(new THREE.CircleGeometry(700, 48), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.3, roughness: 1 }), { cast: false, receive: false }); deck.rotation.x = -Math.PI / 2; deck.position.y = TB.CLOUD - 14; sky.add(deck);

  // ---------------- interiors (far off-map) ----------------
  const room = (P, W, D, H, wallC, floorC) => { const g = new THREE.Group(); g.position.copy(P); root.add(g);
    const fl = mesh(box(W, 0.2, D), mat(floorC, { roughness: 0.9 })); fl.position.y = -0.08; g.add(fl);
    const wm = mat(wallC); for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [W, 0, D / 2, 0], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, Math.PI / 2]]) { const wl = mesh(box(w, H, 0.3), wm); wl.position.set(x, H / 2, z); wl.rotation.y = ry; g.add(wl); }
    const ce = mesh(box(W, 0.2, D), mat('#f6f7f9')); ce.position.y = H; g.add(ce);
    for (let i = -1; i <= 1; i++) { const lp = mesh(box(W * 0.5, 0.15, 1.0), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.8 })); lp.position.set(0, H - 0.15, i * D * 0.28); g.add(lp); }
    return g; };
  const windows = (g, x, D, H, n) => { for (let i = 0; i < n; i++) { const z = -D / 2 + (i + 0.5) * D / n; const wf = mesh(box(0.2, H * 0.42, D / n * 0.62), mat('#ffffff')); wf.position.set(x, H * 0.55, z); g.add(wf);
      const wg = mesh(box(0.1, H * 0.38, D / n * 0.56), basic('#bfe6ff')); wg.position.set(x + Math.sign(-x) * 0.08, H * 0.55, z); g.add(wg); } };
  // classroom 26 x 26, chalkboard on the -z wall, desks (rotated so the modesty panel faces the teacher) in 3 rows
  const cl = room(TB.CLASS, 26, 26, 12, '#f3e6c8', '#c8a27a');
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ map: boardTex() })); bd.position.set(0, 6.2, -12.8); cl.add(bd);
  const bdf = mesh(box(14.6, 6.6, 0.2), wood('#8a5a3c')); bdf.position.set(0, 6.2, -12.92); cl.add(bdf);
  const hc = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9, 0.12), new THREE.MeshStandardMaterial({ map: rulerTex(9, '#ffffff') })); hc.position.set(10, 4.5, -12.8); cl.add(hc);
  windows(cl, 12.85, 26, 12, 3);
  const tdk = desk(5.2, '#7a4a2b'); tdk.position.set(-5, 0, -8.4); cl.add(tdk);
  const apple = mesh(sphere(0.32, 12, 10), mat('#e2394c')); apple.position.set(-6.2, 3.05, -8.4); cl.add(apple);
  const DESKS = [];
  for (const z of [-3, 2.5, 8]) for (const x of [-6.5, 0, 6.5]) { const dk = desk(3.4, '#c99a62'); dk.position.set(x, 0, z); dk.rotation.y = Math.PI; cl.add(dk); DESKS.push([x, z]);
    const ch = chair('#2f6fd6'); ch.position.set(x, 0, z + 2.0); ch.rotation.y = Math.PI; cl.add(ch); }
  // cafeteria 36 x 30: two long tables along x with benches; banner on the -z wall; windows on the +x wall
  const cf = room(TB.CAFE, 36, 30, 13, '#dff1e8', '#d9d0c0');
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(26, 2.3), texMat(lunchTex())); ban.position.set(0, 9.6, -14.8); cf.add(ban);
  const ctr = mesh(rbox(20, 3.0, 2.4, 0.1), mat('#c9ced8', { metalness: 0.5, roughness: 0.4 })); ctr.position.set(0, 1.5, -13.2); cf.add(ctr);
  windows(cf, 17.85, 30, 13, 4);
  for (const z of [-3, 6]) { const t = longTable(22); t.position.set(0, 0, z); cf.add(t); for (const dz of [-2.4, 2.4]) { const b = bench(20); b.position.set(0, 0, z + dz); cf.add(b); }
    for (let i = 0; i < 7; i++) { const tr = tray(['#6fb6ff', '#ff8fb8', '#7ee081', '#ffd54a'][i % 4]); tr.position.set(-9 + i * 3, 2.78, z + (i % 2 ? 0.8 : -0.8)); cf.add(tr); } }
  // the plane
  const pl = plane(); pl.visible = false; root.add(pl);
  return { root, houses, sky, plane: pl, desks: DESKS, tinyDoor: V3(TB.FRONT, 0, tdz) };
}
