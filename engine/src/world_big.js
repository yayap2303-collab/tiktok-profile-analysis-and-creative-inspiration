// BIGWOOD: a sunny suburban street that ends in a town square with a stage (the grown-ups' page:
// "In this town, every man has a HUGE instrument... except me"). Larry's little mint cottage faces Tony's big grey
// house; the Mayor's two-storey house has a balcony; the square has a curtained stage, truss towers and spotlights,
// and City Hall behind it. Interiors (an office, the upstairs hallway) sit far off-map. The instruments, the sheet,
// the cases and the police car are built here too.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, canvasTex, texMat, labelTex, roundRect, rng, clamp, lerp } from './lib.js';
import { cottage, picket, mailbox, lamp as streetLamp, desk, chair } from './world_tooth.js';
import { car, bake } from './world_whisper.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const BW = {
  LARRY: V3(-17, 0, 10),   // Larry's cottage, door faces +x (the street)
  TONY: V3(17, 0, 8),      // Tony's big house, door faces -x
  MAYOR: V3(18, 0, -16),   // the Mayor's house, balcony faces -x
  BALC: V3(11.2, 6.2, -16),// where the Mayor stands on the balcony
  STAGE: V3(0, 0, -80),    // stage centre; the deck front edge is at z = -75.5, it faces +z
  DECK: 1.5,
  OFFICE: V3(400, 0, 0),   // meeting room (table along z, the boss at the -z end)
  HALL: V3(-400, 0, 0),    // upstairs hallway with Larry's door (door on the -z wall)
  SIGN: V3(9.5, 0, 52),
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());

// ------------------------------------------------------------------ textures
const grassTex = () => tex('grass', () => canvasTex(256, 256, (x) => { const R = rng(5); x.fillStyle = '#7fc35a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) { x.fillStyle = R() < 0.5 ? `rgba(60,140,50,${0.15 + R() * 0.2})` : `rgba(190,235,130,${0.14 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); } }, { repeat: [160, 160] }));
const asphaltTex = () => tex('asph', () => canvasTex(256, 256, (x) => { const R = rng(9); x.fillStyle = '#55595f'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const g = 70 + R() * 40; x.fillStyle = `rgba(${g},${g + 2},${g + 6},0.5)`; x.fillRect(R() * 256, R() * 256, 2, 2); } }, { repeat: [2, 40] }));
const plazaTex = () => tex('plaza', () => canvasTex(256, 256, (x) => { const R = rng(12); x.fillStyle = '#d8cdb8'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const g = R(); x.fillStyle = `rgb(${226 + g * 20},${214 + g * 20},${190 + g * 22})`; roundRect(x, c * 32 + 2, r * 32 + 2, 28, 28, 4); x.fill(); } }, { repeat: [14, 16] }));
const curtainTex = () => tex('curtain', () => canvasTex(512, 256, (x, w, h) => {
  for (let i = 0; i < w; i++) { const k = 0.5 + 0.5 * Math.cos(i / w * Math.PI * 2 * 11); const r = Math.round(120 + 90 * k), g = Math.round(10 + 22 * k), b = Math.round(26 + 30 * k); x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(i, 0, 1, h); }
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }));
const skylineTex = () => tex('skyline', () => canvasTex(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fb8ff'); g.addColorStop(1, '#d8eeff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const R = rng(4); for (let i = 0; i < 16; i++) { const bw = 26 + R() * 40, bh = 60 + R() * 150, bx = i * 34 - 10; x.fillStyle = ['#8aa3c4', '#9fb6d4', '#7d95b8'][i % 3]; x.fillRect(bx, h - bh, bw, bh);
    x.fillStyle = 'rgba(255,255,255,0.45)'; for (let yy = h - bh + 8; yy < h - 6; yy += 14) for (let xx = bx + 5; xx < bx + bw - 6; xx += 10) x.fillRect(xx, yy, 5, 7); } }));
const chartTex = () => tex('chart', () => canvasTex(512, 320, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9ced8'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
  x.fillStyle = '#2b2b3a'; x.font = '900 44px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.fillText('Q3 GROWTH', w / 2, 58);
  const v = [40, 70, 60, 120, 210]; v.forEach((k, i) => { x.fillStyle = i === 4 ? '#2fae62' : '#6f9ee8'; x.fillRect(70 + i * 80, h - 30 - k, 52, k); }); }));
const noticeTex = () => tex('notice', () => canvasTex(512, 660, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1f3a6b'; x.fillRect(0, 0, w, 96); x.fillStyle = '#ffd54a'; x.font = '900 40px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.fillText('CITY OF BIGWOOD', w / 2, 62);
  x.fillStyle = '#2b2b3a'; x.font = '900 38px "TikTok Sans", sans-serif'; x.fillText('OFFICIAL NOTICE', w / 2, 160);
  x.fillStyle = '#9aa0ad'; for (let i = 0; i < 9; i++) x.fillRect(60, 210 + i * 38, i % 3 === 2 ? 260 : 392, 12);
  x.strokeStyle = '#d63b3b'; x.lineWidth = 8; x.beginPath(); x.arc(400, 580, 50, 0, 7); x.stroke(); x.fillStyle = '#d63b3b'; x.font = '900 22px "TikTok Sans", sans-serif'; x.fillText('MAYOR', 400, 588); }));
export const signTex = () => tex('welcome', () => canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#1f5f3a'; roundRect(x, 0, 0, w, h, 60); x.fill(); x.strokeStyle = '#f6f1e3'; x.lineWidth = 18; roundRect(x, 24, 24, w - 48, h - 48, 44); x.stroke();
  x.fillStyle = '#f6f1e3'; x.textAlign = 'center'; x.font = '900 64px "TikTok Sans", sans-serif'; x.fillText('WELCOME TO', w / 2, 150);
  x.font = '900 170px "TikTok Sans", sans-serif'; x.fillText('BIGWOOD', w / 2, 320); x.fillStyle = '#ffd54a'; x.font = 'italic 800 56px "TikTok Sans", sans-serif'; x.fillText('where size matters', w / 2, 420); }));
const bannerTex = () => tex('banner', () => canvasTex(1024, 192, (x, w, h) => { x.fillStyle = '#7a0f22'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd54a'; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12);
  x.textAlign = 'center'; x.font = '900 46px "TikTok Sans", sans-serif'; x.fillStyle = '#ffffff'; x.fillText('FRIDAY', w / 2, 70); x.font = '900 82px "TikTok Sans", sans-serif'; x.fillStyle = '#ffd54a'; x.fillText('THE BIG REVEAL', w / 2, 152); }));
const dndTex = () => tex('dnd', () => canvasTex(256, 384, (x, w, h) => { x.fillStyle = '#ff4d5e'; roundRect(x, 8, 8, w - 16, h - 16, 26); x.fill(); x.fillStyle = '#1b1b2a'; x.beginPath(); x.arc(w / 2, 70, 38, 0, 7); x.fill();
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = '900 50px "TikTok Sans", sans-serif'; x.fillText('DO', w / 2, 190); x.fillText('NOT', w / 2, 248); x.font = '900 38px "TikTok Sans", sans-serif'; x.fillText('DISTURB', w / 2, 306); }));
const policeTex = () => tex('police', () => canvasTex(512, 128, (x, w, h) => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '900 86px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.fillText('POLICE', w / 2, 96); }));

// ------------------------------------------------------------------ small builders
const wood = (c = '#8a5a3c') => mat(c, { roughness: 0.8 });
export function tree(s = 1, seed = 1) { const g = new THREE.Group(); const R = rng(seed);
  const tr = mesh(cyl(0.35 * s, 0.5 * s, 4.2 * s, 8), mat('#7a5232')); tr.position.y = 2.1 * s; g.add(tr);
  const greens = ['#4fae48', '#5fbf52', '#3f9a40'];
  for (let i = 0; i < 4; i++) { const b = mesh(sphere((2.0 + R() * 0.8) * s, 14, 10), mat(greens[i % 3], { roughness: 0.9 })); b.position.set((R() - 0.5) * 2.2 * s, (5.0 + R() * 1.6) * s, (R() - 0.5) * 2.2 * s); g.add(b); }
  return g; }
function bush(s = 1, col = '#4fae48') { const b = mesh(sphere(1, 12, 8), mat(col, { roughness: 0.9 })); b.scale.set(1.3 * s, 0.9 * s, 1.1 * s); b.position.y = 0.6 * s; return b; }
export function cart() { const g = new THREE.Group(); const p = mesh(rbox(3.4, 0.3, 2.4, 0.06), wood('#a0703f')); p.position.y = 0.85; g.add(p);
  for (const x of [-1.25, 1.25]) for (const z of [-1.0, 1.0]) { const w = mesh(cyl(0.42, 0.42, 0.28, 16), mat('#1d1d1d')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, z * 1.2); g.add(w); }
  const h1 = mesh(cyl(0.07, 0.07, 2.3, 8), mat('#3b3f4a')); h1.position.set(-1.9, 1.6, 0); h1.rotation.z = 0.5; g.add(h1);
  const bar = mesh(cyl(0.08, 0.08, 2.0, 8), mat('#e2394c')); bar.rotation.x = Math.PI / 2; bar.position.set(-2.45, 2.55, 0); g.add(bar);
  return g; }
// a white sheet draped over something tall (lathe with folds)
export function sheet(h = 9.2, r = 2.0) {
  const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; const rad = u < 0.92 ? r * (1 - 0.42 * Math.pow(u, 1.6)) : r * 0.58 * Math.cos((u - 0.92) / 0.08 * Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.001, rad), u * h)); }
  const geo = new THREE.LatheGeometry(pts, 40); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), k = 1 + 0.07 * Math.sin(a * 9) * (1 - y / h) + 0.03 * Math.sin(a * 4 + 1); p.setX(i, x * k); p.setZ(i, z * k * 0.62); }
  geo.computeVertexNormals();
  const m = mesh(geo, mat('#f3f1ea', { roughness: 0.95, side: THREE.DoubleSide })); const g = new THREE.Group(); g.add(m); return g; }
const brassM = () => mat('#f0bd3c', { metalness: 0.7, roughness: 0.26, emissive: '#6a4400', emissiveIntensity: 0.18 });
const flare = (r0, r1, len, seg = 28, p = 3) => { const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push(new THREE.Vector2(r0 + (r1 - r0) * Math.pow(u, p), u * len)); } return new THREE.LatheGeometry(pts, seg); };
export function doubleBass(s = 1) {
  const g = new THREE.Group(); const wd = mat('#a4511f', { roughness: 0.42, metalness: 0.05 }), dk = mat('#17110d', { roughness: 0.5 }), lt = mat('#e8c896');
  const lb = mesh(sphere(1, 30, 20), wd); lb.scale.set(1.55, 1.5, 0.44); lb.position.y = 2.1; g.add(lb);
  const ub = mesh(sphere(1, 30, 20), wd); ub.scale.set(1.18, 1.25, 0.42); ub.position.y = 4.25; g.add(ub);
  const ws = mesh(cyl(1.0, 1.25, 1.3, 26), wd); ws.scale.z = 0.4; ws.position.y = 3.2; g.add(ws);
  for (const sx of [-1, 1]) { const f = mesh(rbox(0.1, 1.15, 0.06, 0.04), dk); f.position.set(sx * 0.58, 3.05, 0.4); f.rotation.z = sx * 0.12; g.add(f); }
  const fb = mesh(box(0.34, 4.6, 0.12), dk); fb.position.set(0, 5.25, 0.5); g.add(fb);
  const nk = mesh(box(0.4, 2.2, 0.36), wd); nk.position.set(0, 6.5, 0.24); g.add(nk);
  const pb = mesh(box(0.42, 1.0, 0.44), wd); pb.position.set(0, 8.05, 0.2); g.add(pb);
  const sc = mesh(torus(0.26, 0.11, 8, 18), wd); sc.position.set(0, 8.75, 0.2); sc.rotation.y = Math.PI / 2; g.add(sc);
  for (let i = 0; i < 4; i++) { const pg = mesh(cyl(0.06, 0.06, 0.55, 6), lt); pg.rotation.z = Math.PI / 2; pg.position.set((i % 2 ? 1 : -1) * 0.4, 7.75 + Math.floor(i / 2) * 0.42, 0.2); g.add(pg); }
  const br = mesh(box(0.95, 0.55, 0.08), lt); br.position.set(0, 2.55, 0.64); g.add(br);
  const tp = mesh(box(0.42, 1.1, 0.07), dk); tp.position.set(0, 1.45, 0.55); g.add(tp);
  for (let i = 0; i < 4; i++) { const st = mesh(cyl(0.012, 0.012, 5.9, 4), mat('#e8e8e8', { metalness: 0.6, roughness: 0.3 })); st.position.set(-0.11 + i * 0.075, 4.95, 0.62); g.add(st); }
  const ep = mesh(cyl(0.05, 0.05, 0.7, 6), mat('#9aa0ad')); ep.position.y = 0.35; g.add(ep);
  g.scale.setScalar(s); return g; }
export function tuba(s = 1) {
  const g = new THREE.Group(); const b = brassM();
  const c1 = mesh(torus(0.85, 0.24, 12, 34), b); c1.position.set(0, 1.5, 0); g.add(c1);
  const c2 = mesh(torus(0.55, 0.16, 10, 28), b); c2.position.set(0, 1.5, 0.05); g.add(c2);
  const tube = mesh(cyl(0.34, 0.3, 2.1, 20), b); tube.position.set(0.55, 2.7, -0.1); g.add(tube);
  const bell = new THREE.Mesh(flare(0.34, 1.15, 1.25), b); bell.material.side = THREE.DoubleSide; bell.position.set(0.55, 3.7, -0.1); g.add(bell); bell.castShadow = true;
  for (let i = 0; i < 4; i++) { const v = mesh(cyl(0.11, 0.11, 0.75, 10), b); v.position.set(-0.55 + i * 0.26, 2.25, 0.35); g.add(v); const cap = mesh(cyl(0.14, 0.14, 0.08, 10), mat('#f6f1e3', { metalness: 0.3 })); cap.position.set(-0.55 + i * 0.26, 2.66, 0.35); g.add(cap); }
  const mp = mesh(cyl(0.06, 0.04, 1.0, 8), b); mp.rotation.z = 1.1; mp.position.set(-0.95, 2.55, 0.35); g.add(mp);
  g.userData.bellTop = V3(0.55, 4.95, -0.1); g.scale.setScalar(s); return g; }
export function trumpet(s = 1) { // long axis along +z (bell at +z), mouthpiece at -z
  const g = new THREE.Group(); const b = brassM();
  const t1 = mesh(cyl(0.065, 0.065, 1.4, 10), b); t1.rotation.x = Math.PI / 2; t1.position.set(0, 0, 0.1); g.add(t1);
  const t2 = mesh(cyl(0.06, 0.06, 1.0, 10), b); t2.rotation.x = Math.PI / 2; t2.position.set(0, -0.28, -0.05); g.add(t2);
  const lp1 = mesh(torus(0.14, 0.06, 8, 16, Math.PI), b); lp1.rotation.y = Math.PI / 2; lp1.position.set(0, -0.14, -0.55); lp1.rotation.x = Math.PI / 2; g.add(lp1);
  const bell = new THREE.Mesh(flare(0.065, 0.36, 0.7, 24, 3), b); bell.material.side = THREE.DoubleSide; bell.rotation.x = Math.PI / 2; bell.position.set(0, 0, 0.8); g.add(bell);
  for (let i = 0; i < 3; i++) { const v = mesh(cyl(0.075, 0.075, 0.5, 10), b); v.position.set(0, -0.12, -0.15 + i * 0.17); g.add(v); const cap = mesh(sphere(0.07, 8, 6), mat('#f6f1e3')); cap.position.set(0, 0.17, -0.15 + i * 0.17); g.add(cap); }
  const mp = mesh(cone(0.07, 0.3, 10), b); mp.rotation.x = -Math.PI / 2; mp.position.set(0, 0, -0.75); g.add(mp);
  g.scale.setScalar(s); return g; }
export function triangle(s = 1) { // side 0.62, apex up, small gap at the lower-left corner; a string loop at the apex
  const g = new THREE.Group(); const m = mat('#e3e8f0', { metalness: 0.9, roughness: 0.18, emissive: '#8aa0c0', emissiveIntensity: 0.12 }); const L = 0.62, h = L * Math.sqrt(3) / 2;
  const A = V3(0, h / 2, 0), B = V3(L / 2, -h / 2, 0), C = V3(-L / 2, -h / 2, 0);
  const bar = (p, q, cut = 0) => { const d = q.clone().sub(p); const len = d.length() - cut; const c = mesh(cyl(0.022, 0.022, len, 8), m); c.position.copy(p).addScaledVector(d.normalize(), len / 2); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d); g.add(c); };
  bar(A, B); bar(B, C, 0.07); bar(C.clone().add(V3(0.03, 0.05, 0)), A);
  const str = mesh(cyl(0.01, 0.01, 0.34, 4), mat('#d6336c')); str.position.set(0, h / 2 + 0.17, 0); g.add(str);
  const beater = mesh(cyl(0.016, 0.016, 0.5, 6), m); beater.position.set(0.45, 0.0, 0.05); beater.rotation.z = 0.9; g.add(beater);
  g.userData = { beater, top: V3(0, h / 2 + 0.34, 0) }; g.scale.setScalar(s); return g; }
// a hard case with a lid hinged at the back edge; userData.lid rotates on x (negative opens)
export function hardCase(w = 1.6, h = 0.7, d = 1.0, col = '#1d1d24') {
  const g = new THREE.Group(); const m = mat(col, { roughness: 0.55 });
  const base = mesh(rbox(w, h * 0.62, d, 0.12), m); base.position.y = h * 0.31; g.add(base);
  const inside = mesh(box(w * 0.9, 0.04, d * 0.86), mat('#7a1428', { roughness: 1 })); inside.position.y = h * 0.6; g.add(inside);
  const lid = new THREE.Group(); lid.position.set(0, h * 0.62, -d / 2); g.add(lid);
  const lm = mesh(rbox(w, h * 0.38, d, 0.12), m); lm.position.set(0, h * 0.19, d / 2); lid.add(lm);
  const hd = mesh(torus(0.16, 0.04, 6, 14, Math.PI), mat('#3b3f4a')); hd.position.set(0, h * 0.62, d / 2 + 0.02); g.add(hd);
  for (const x of [-w * 0.32, w * 0.32]) { const l = mesh(box(0.14, 0.1, 0.05), mat('#d8d8d8', { metalness: 0.6 })); l.position.set(x, h * 0.6, d / 2 + 0.02); g.add(l); }
  g.userData = { lid, inside }; return g; }
export function ringBox(s = 1) { const g = hardCase(0.46 * s, 0.34 * s, 0.4 * s, '#b0122e'); return g; }
export function suitcase(col = '#ff5fa2') { const g = new THREE.Group(); const b = mesh(rbox(1.5, 2.0, 0.7, 0.12), mat(col)); b.position.y = 1.25; g.add(b);
  const h = mesh(box(0.08, 0.8, 0.08), mat('#3b3f4a')); h.position.set(0, 2.6, -0.2); g.add(h); const t = mesh(box(0.6, 0.08, 0.08), mat('#3b3f4a')); t.position.set(0, 3.0, -0.2); g.add(t);
  for (const x of [-0.55, 0.55]) { const w = mesh(cyl(0.12, 0.12, 0.1, 10), mat('#1d1d1d')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.14, -0.2); g.add(w); }
  return g; }
export function policeCar() { const g = car('#f4f4f4'); const dk = mat('#1d1d24');
  for (const x of [-0.95, 0.55]) for (const z of [-1.17, 1.17]) { const d = mesh(box(1.45, 0.9, 0.05), dk); d.position.set(x, 1.25, z); g.add(d); }
  const bar = mesh(rbox(1.6, 0.22, 0.7, 0.05), mat('#2b2b33')); bar.position.set(-0.3, 2.9, 0); g.add(bar);
  const red = mesh(rbox(0.7, 0.26, 0.62, 0.05), mat('#ff2a3a', { emissive: '#ff2a3a', emissiveIntensity: 0.2 })); red.position.set(-0.7, 3.06, 0); g.add(red);
  const blue = mesh(rbox(0.7, 0.26, 0.62, 0.05), mat('#2a6bff', { emissive: '#2a6bff', emissiveIntensity: 0.2 })); blue.position.set(0.1, 3.06, 0); g.add(blue);
  for (const z of [-1.2, 1.2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), new THREE.MeshBasicMaterial({ map: policeTex(), transparent: true })); p.position.set(-0.2, 1.3, z * 1.0 + Math.sign(z) * 0.01); if (z < 0) p.rotation.y = Math.PI; g.add(p); }
  g.userData = { red, blue }; return g; }
export function barbell() { const g = new THREE.Group(); const bar = mesh(cyl(0.06, 0.06, 3.0, 8), mat('#b8bec8', { metalness: 0.7 })); bar.rotation.z = Math.PI / 2; bar.position.y = 0.55; g.add(bar);
  for (const x of [-1.2, -1.0, 1.0, 1.2]) { const p = mesh(cyl(0.55, 0.55, 0.16, 18), mat('#1d1d24')); p.rotation.z = Math.PI / 2; p.position.set(x, 0.55, 0); g.add(p); } return g; }
export const notice = () => new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshStandardMaterial({ map: noticeTex(), side: THREE.DoubleSide, roughness: 0.9 }));

// a two-storey house with a balcony on its front (+z local); used for the Mayor
function mayorHouse() {
  const g = new THREE.Group(); const wall = mat('#f6f1e7'), trim = mat('#ffffff'), roof = mat('#2c3e66');
  const body = mesh(box(13, 11, 11), wall); body.position.y = 5.5; g.add(body);
  const rf = mesh(new THREE.ConeGeometry(9.6, 4.2, 4), roof); rf.position.y = 13.1; rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.86); g.add(rf);
  const band = mesh(box(13.2, 0.3, 11.2), trim); band.position.y = 11; g.add(band);
  const slab = mesh(box(7.4, 0.45, 2.8), mat('#e9e4da')); slab.position.set(0, 6.0, 5.5 + 1.4); g.add(slab);
  for (let i = 0; i <= 12; i++) { const p = mesh(box(0.14, 1.3, 0.14), trim); p.position.set(-3.6 + i * 0.6, 6.85, 5.5 + 2.7); g.add(p); }
  for (const s of [-1, 1]) { const p = mesh(box(0.14, 1.3, 2.8), trim); p.position.set(s * 3.62, 6.85, 5.5 + 1.4); g.add(p); }
  const rail = mesh(box(7.4, 0.16, 0.2), trim); rail.position.set(0, 7.55, 5.5 + 2.7); g.add(rail);
  const fd = mesh(box(2.6, 3.4, 0.2), mat('#2b3d52', { roughness: 0.2, emissive: '#1a2a3a', emissiveIntensity: 0.2 })); fd.position.set(0, 7.9, 5.56); g.add(fd);
  const dr = mesh(rbox(2.0, 3.6, 0.25, 0.08), mat('#2c3e66')); dr.position.set(-3.5, 1.8, 5.56); g.add(dr);
  const wins = []; for (const [x, y] of [[3.6, 2.6], [-4.8, 8.0], [4.8, 8.0]]) { const fr = mesh(box(2.4, 2.0, 0.2), trim); fr.position.set(x, y, 5.55); g.add(fr);
    const gl = mesh(box(2.0, 1.6, 0.1), mat('#bfe6ff', { emissive: '#ffd98a', emissiveIntensity: 0.05, roughness: 0.2 })); gl.position.set(x, y, 5.62); g.add(gl); wins.push(gl); }
  const pole = mesh(cyl(0.07, 0.07, 5, 6), mat('#cccccc')); pole.position.set(3.2, 9.7, 8.0); g.add(pole);
  const fl = mesh(box(2.2, 1.3, 0.05), mat('#2fae62')); fl.position.set(4.3, 11.4, 8.0); g.add(fl);
  g.userData.wins = wins; return g;
}
// Tony's big house: a wide cottage + a garage
function tonyHouse() {
  const g = cottage({ wall: '#a9b9c9', roof: '#2f3b4a', door: '#d8a03a', trim: '#ffffff', w: 13, d: 10, h: 7.4 });
  const gar = mesh(box(7, 5.2, 9), mat('#a9b9c9')); gar.position.set(9.8, 2.6, -0.5); g.add(gar);
  const gd = mesh(box(5.4, 4.0, 0.15), mat('#e9eef3')); gd.position.set(9.8, 2.0, 4.05); g.add(gd);
  for (let i = 1; i < 5; i++) { const l = mesh(box(5.4, 0.06, 0.05), mat('#c4ccd6')); l.position.set(9.8, i * 0.8, 4.15); g.add(l); }
  const gr = mesh(box(7.4, 0.4, 9.4), mat('#2f3b4a')); gr.position.set(9.8, 5.3, -0.5); g.add(gr);
  return g;
}

// ------------------------------------------------------------------ the world
export function bigWorld(E) {
  const root = new THREE.Group(); root.name = 'bigwood'; E.scene.add(root);
  const R = rng(77);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const st = new THREE.Group(); root.add(st);
  const road = mesh(new THREE.PlaneGeometry(11, 140), new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 26); st.add(road);
  for (let z = 92; z > -40; z -= 7) { const d = mesh(box(0.3, 0.02, 3.2), basic('#f4f1e8'), { cast: false }); d.position.set(0, 0.05, z); st.add(d); }
  for (const s of [-1, 1]) { const sw = mesh(box(3.0, 0.22, 140), mat('#d9d6cf'), { cast: false }); sw.position.set(s * 7.0, 0.11, 26); st.add(sw);
    const cb = mesh(box(0.3, 0.3, 140), mat('#bdb8ae'), { cast: false }); cb.position.set(s * 5.5, 0.15, 26); st.add(cb); }
  const plaza = mesh(new THREE.PlaneGeometry(64, 70), new THREE.MeshStandardMaterial({ map: plazaTex(), roughness: 0.9 }), { cast: false }); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.04, -78); st.add(plaza);
  // houses
  const H = [
    ['larry', BW.LARRY, Math.PI / 2, () => cottage({ wall: '#bfead8', roof: '#3f8f74', door: '#e2574c', trim: '#ffffff', w: 10, d: 9, h: 6.2 })],
    ['tony', BW.TONY, -Math.PI / 2, tonyHouse],
    ['mayor', BW.MAYOR, -Math.PI / 2, mayorHouse],
    ['w1', V3(-17, 0, -14), Math.PI / 2, () => cottage({ wall: '#ffe2a8', roof: '#d0603a', door: '#2f6fd6', w: 11, d: 9 })],
    ['w2', V3(-17, 0, 34), Math.PI / 2, () => cottage({ wall: '#ffd0dc', roof: '#b84a6a', door: '#6b4fa0', w: 11, d: 9 })],
    ['w3', V3(-17, 0, 58), Math.PI / 2, () => cottage({ wall: '#d6e4ff', roof: '#4a64a8', door: '#e2574c', w: 11, d: 9 })],
    ['e1', V3(17, 0, 34), -Math.PI / 2, () => cottage({ wall: '#f6efe2', roof: '#7a5232', door: '#2fae62', w: 11, d: 9 })],
    ['e2', V3(17, 0, 58), -Math.PI / 2, () => cottage({ wall: '#e6d6ff', roof: '#6a4aa8', door: '#ffb020', w: 11, d: 9 })],
  ];
  const houses = {};
  for (const [k, p, ry, fn] of H) { const h = fn(); h.position.copy(p); h.rotation.y = ry; root.add(h); houses[k] = h; }
  // yards: fences, paths, mailboxes, trees, lamps
  let yi = 0;
  for (const s of [-1, 1]) for (const z of [-14, 10, 34, 58]) {
    if (s > 0 && z === -14) continue; yi++;
    const zz = s > 0 && z === 10 ? 8 : z;
    for (const dz of [-1, 1]) { const f = picket(5.0, 1.4); f.position.set(s * 10.2, 0, zz + dz * 4.6); f.rotation.y = Math.PI / 2; st.add(f); }
    const path = mesh(box(4.0, 0.06, 2.2), mat('#d9d6cf'), { cast: false }); path.position.set(s * 10.4, 0.05, zz + (s < 0 ? 2.2 : -2.6)); st.add(path);
    const mb = mailbox(['#e2574c', '#2f6fd6', '#2fae62', '#ffb020'][yi % 4]); mb.position.set(s * 8.9, 0, zz + (s < 0 ? 4.2 : -4.6)); mb.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; st.add(mb);
    const tr = tree(1.0, (z + 40) * (s + 3)); tr.position.set(s * 13.0, 0, zz - 8); root.add(tr);
    const bu = bush(1.0); bu.position.set(s * 12.4, 0, zz + 3.0); st.add(bu);
  }
  for (const s of [-1, 1]) for (let z = 66; z > -36; z -= 22) { const l = streetLamp(); l.position.set(s * 6.6, 0, z); st.add(l); }
  // Tony's lawn: barbell + truck
  const bb = barbell(); bb.position.set(12.6, 0, 14.2); bb.rotation.y = 0.3; st.add(bb);
  const truck = car('#1d1d24'); truck.scale.setScalar(1.25); truck.position.set(9.4, 0, 17.8); root.add(truck);
  // welcome sign
  const ws = new THREE.Group(); const wsb = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), texMat(signTex())); wsb.position.y = 3.9; ws.add(wsb);
  const wsBack = mesh(rbox(8.3, 4.3, 0.3, 0.1), mat('#183f28')); wsBack.position.set(0, 3.9, -0.17); ws.add(wsBack);
  for (const x of [-2.8, 2.8]) { const p = mesh(box(0.4, 2.2, 0.4), mat('#6b4a2f')); p.position.set(x, 1.0, -0.3); ws.add(p); }
  for (let i = 0; i < 6; i++) { const fl = mesh(sphere(0.35, 8, 6), mat(['#ff6fa8', '#ffd54a', '#ffffff'][i % 3])); fl.position.set(-2.5 + i, 0.3, 0.5); ws.add(fl); }
  ws.position.copy(BW.SIGN); ws.rotation.y = -0.35; root.add(ws);
  // ---------------- the square: stage, truss, spotlights, City Hall ----------------
  const S = BW.STAGE, sq = new THREE.Group(); sq.position.copy(S); root.add(sq);
  const deck = mesh(rbox(22, BW.DECK, 9, 0.1), wood('#9a6a40')); deck.position.y = BW.DECK / 2; sq.add(deck);
  const skirt = mesh(box(22.1, BW.DECK - 0.1, 0.1), mat('#7a0f22')); skirt.position.set(0, BW.DECK / 2, 4.52); sq.add(skirt);
  const trimS = mesh(box(22.2, 0.16, 0.16), mat('#ffd54a', { metalness: 0.4 })); trimS.position.set(0, BW.DECK, 4.55); sq.add(trimS);
  for (let i = 0; i < 4; i++) { const stp = mesh(box(3, 0.38, 0.9), wood('#8a5a34')); stp.position.set(12.4, 0.19 + i * 0.38, 2.2 - i * 0.9); stp.scale.y = 1 + i; stp.position.y = (0.38 * (i + 1)) / 2; sq.add(stp); }
  const cur = new THREE.Mesh(new THREE.PlaneGeometry(24, 11), new THREE.MeshStandardMaterial({ map: curtainTex(), roughness: 0.85 })); cur.position.set(0, BW.DECK + 5.5, -4.4); sq.add(cur);
  const val = mesh(box(25, 1.4, 0.5), mat('#8a1024')); val.position.set(0, BW.DECK + 11.2, -4.2); sq.add(val);
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.0), texMat(bannerTex())); ban.position.set(0, BW.DECK + 9.4, -4.1); sq.add(ban);
  const trussM = mat('#c9ced8', { metalness: 0.6, roughness: 0.35 });
  const spots = [];
  for (const s of [-1, 1]) { const tw = new THREE.Group(); tw.position.set(s * 12.6, 0, 3.4); sq.add(tw);
    for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) { const p = mesh(cyl(0.07, 0.07, 14, 6), trussM); p.position.set(dx, 7, dz); tw.add(p); }
    for (let y = 1; y < 14; y += 1.6) { const r = mesh(box(1.0, 0.06, 1.0), trussM); r.position.y = y; tw.add(r); }
    for (const y of [10.5, 12.8]) { const sp = mesh(cyl(0.38, 0.5, 0.9, 12), mat('#1d1d24')); sp.position.set(-s * 0.8, y, 0.3); sp.rotation.z = s * 1.0; sp.rotation.x = -0.4; tw.add(sp);
      const lens = mesh(cyl(0.36, 0.36, 0.05, 12), mat('#fff3c4', { emissive: '#fff0b0', emissiveIntensity: 0.6 })); lens.position.y = -0.47; sp.add(lens); spots.push(lens); }
    const spk = mesh(rbox(2.0, 3.4, 1.6, 0.1), mat('#1d1d24')); spk.position.set(s * 1.8, 1.7, 1.0); tw.add(spk);
    for (const y of [1.0, 2.4]) { const cone_ = mesh(cyl(0.6, 0.6, 0.05, 16), mat('#3b3f4a')); cone_.rotation.x = Math.PI / 2; cone_.position.set(s * 1.8, y, 1.81); tw.add(cone_); } }
  // bunting from truss to lamp posts
  const flagCols = ['#ff4d5e', '#ffd54a', '#4fd1c5', '#ffffff', '#6fb6ff'];
  for (const s of [-1, 1]) { const a = V3(S.x + s * 12.6, 13.6, S.z + 3.4), b = V3(s * 18, 6.4, -40); for (let i = 1; i < 22; i++) { const u = i / 22; const p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * 2.2;
    const f = mesh(cone(0.32, 0.7, 3), mat(flagCols[i % 5])); f.position.copy(p); f.rotation.x = Math.PI; root.add(f); } }
  // City Hall behind the stage
  const ch = new THREE.Group(); ch.position.set(0, 0, -104); root.add(ch);
  const chb = mesh(box(40, 16, 12), mat('#efe6d2')); chb.position.y = 8; ch.add(chb);
  const ped = mesh(new THREE.ConeGeometry(14, 6, 4), mat('#dcd1b8')); ped.position.set(0, 19, 2); ped.rotation.y = Math.PI / 4; ped.scale.set(1.4, 1, 0.3); ch.add(ped);
  for (let i = 0; i < 8; i++) { const c = mesh(cyl(0.7, 0.75, 14, 14), mat('#ffffff')); c.position.set(-15.75 + i * 4.5, 7, 6.6); ch.add(c); }
  const chs = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.0), texMat(labelTex('BIGWOOD CITY HALL', { w: 1024, h: 146, bg: '#1f3a6b', fg: '#ffd54a', font: '900 92px "TikTok Sans", sans-serif', radius: 18 }))); chs.position.set(0, 14.6, 6.2); ch.add(chs);
  // plaza trees + benches + lamps
  for (const [x, z] of [[-26, -50], [26, -50], [-27, -72], [27, -72], [-26, -94], [26, -94]]) { const t = tree(1.1, x * 3 + z); t.position.set(x, 0, z); root.add(t); }
  for (const [x, z] of [[-18, -40], [18, -40], [-20, -64], [20, -64]]) { const l = streetLamp(); l.position.set(x, 0, z); st.add(l); }
  // backdrop hills
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 420 + R() * 60, hs = 50 + R() * 50; const h = mesh(sphere(1, 20, 10), mat(['#7cc35b', '#6db450', '#8acb68'][i % 3]), { cast: false }); h.scale.set(hs * 1.7, hs * 0.5, hs); h.position.set(Math.cos(a) * r, -6, Math.sin(a) * r); root.add(h); }
  bake(st);

  // ---------------- interiors (far off-map) ----------------
  // office: floor at y=0, table along z, back wall (window) at -z
  const of = new THREE.Group(); of.position.copy(BW.OFFICE); root.add(of);
  const ofl = mesh(box(22, 0.2, 22), mat('#8e96a3', { roughness: 1 })); ofl.position.y = -0.1; of.add(ofl);
  const owM = mat('#eef1f5');
  for (const [w, x, z, ry] of [[22, 0, -11, 0], [22, 0, 11, 0], [22, -11, 0, Math.PI / 2], [22, 11, 0, Math.PI / 2]]) { const wl = mesh(box(w, 10, 0.3), owM); wl.position.set(x, 5, z); wl.rotation.y = ry; of.add(wl); }
  const ceil = mesh(box(22, 0.2, 22), mat('#f6f7f9')); ceil.position.y = 10; of.add(ceil);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.5), new THREE.MeshBasicMaterial({ map: skylineTex() })); win.position.set(0, 5.4, -10.8); of.add(win);
  for (const x of [-7, -3.5, 0, 3.5, 7]) { const m = mesh(box(0.2, 5.7, 0.3), mat('#3b3f4a')); m.position.set(x, 5.4, -10.75); of.add(m); }
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshStandardMaterial({ map: chartTex() })); chart.position.set(-10.8, 5.2, -2); chart.rotation.y = Math.PI / 2; of.add(chart);
  const tbl = mesh(rbox(4.4, 0.3, 13, 0.08), mat('#6b4a2f', { roughness: 0.5 })); tbl.position.set(0, 2.3, 0); of.add(tbl);
  for (const z of [-5, 5]) for (const x of [-1.2, 1.2]) { const lg = mesh(box(0.3, 2.2, 0.3), mat('#3b3f4a')); lg.position.set(x, 1.1, z); of.add(lg); }
  for (const z of [-3.5, 0, 3.5]) for (const s of [-1, 1]) { const c = chair('#2b2b3a'); c.position.set(s * 3.2, 0, z); c.rotation.y = -s * Math.PI / 2; of.add(c); }
  for (let i = 0; i < 4; i++) { const cup = mesh(cyl(0.18, 0.15, 0.4, 10), mat('#ffffff')); cup.position.set((i % 2 ? 1 : -1) * 1.4, 2.65, -3 + i * 2); of.add(cup); }
  const lamp1 = mesh(box(6, 0.2, 1.2), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.8 })); lamp1.position.set(0, 9.85, 0); of.add(lamp1);
  // upstairs hallway: Larry's door on the -z wall (door centre x = 0)
  const hw = new THREE.Group(); hw.position.copy(BW.HALL); root.add(hw);
  const hfl = mesh(box(16, 0.2, 14), mat('#8a6a4a', { roughness: 0.9 })); hfl.position.y = -0.1; hw.add(hfl);
  const runner = mesh(box(3.2, 0.04, 12), mat('#b0122e', { roughness: 1 })); runner.position.set(0, 0.02, 1); hw.add(runner);
  const hwM = mat('#e9d7b8');
  for (const [w, x, z, ry] of [[16, 0, -6, 0], [16, 0, 7, 0], [14, -8, 0, Math.PI / 2], [14, 8, 0, Math.PI / 2]]) { const wl = mesh(box(w, 9, 0.3), hwM); wl.position.set(x, 4.5, z); wl.rotation.y = ry; hw.add(wl); }
  const hc = mesh(box(16, 0.2, 14), mat('#f2e8d8')); hc.position.y = 9; hw.add(hc);
  const doorG = new THREE.Group(); doorG.position.set(-1.05, 0, -5.8); hw.add(doorG);   // hinge on the left
  const dpan = mesh(rbox(2.1, 4.2, 0.2, 0.05), mat('#7a4a2b')); dpan.position.set(1.05, 2.1, 0); doorG.add(dpan);
  for (const [y, h] of [[3.05, 1.3], [1.15, 1.5]]) { const pn = mesh(box(1.5, h, 0.06), mat('#6a3e22')); pn.position.set(1.05, y, 0.12); doorG.add(pn); }
  const kn = mesh(sphere(0.12, 10, 8), mat('#ffd54a', { metalness: 0.6, roughness: 0.3 })); kn.position.set(1.8, 2.0, 0.18); doorG.add(kn);
  const dnd = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.05), new THREE.MeshStandardMaterial({ map: dndTex(), transparent: true })); dnd.position.set(1.8, 1.35, 0.2); doorG.add(dnd);
  const lockM = mesh(rbox(0.3, 0.3, 0.12, 0.04), mat('#c9ced8', { metalness: 0.7 })); lockM.position.set(1.8, 2.55, 0.16); doorG.add(lockM);
  const frame = mesh(box(2.6, 4.5, 0.25), mat('#f6efe2')); frame.position.set(0, 2.25, -5.95); hw.add(frame);
  const glow = mesh(box(2.0, 0.08, 0.05), basic('#ffd98a')); glow.position.set(0, 0.04, -5.68); hw.add(glow);
  const pic = mesh(box(1.8, 1.3, 0.1), mat('#ffffff')); pic.position.set(-4.5, 5.2, -5.8); hw.add(pic); const picIn = mesh(box(1.5, 1.0, 0.05), mat('#6fb6ff')); picIn.position.set(-4.5, 5.2, -5.74); hw.add(picIn);
  const tbl2 = mesh(rbox(1.8, 0.2, 1.0, 0.05), wood('#6b4a2f')); tbl2.position.set(4.6, 2.4, -5.2); hw.add(tbl2); const pl = mesh(sphere(0.6, 10, 8), mat('#4fae48')); pl.position.set(4.6, 3.3, -5.2); hw.add(pl);
  const sconce = mesh(sphere(0.3, 10, 8), mat('#fff3c4', { emissive: '#ffd98a', emissiveIntensity: 1.0 })); sconce.position.set(4.6, 6.2, -5.7); hw.add(sconce);

  return { root, houses, spots, door: doorG, doorGlow: glow, mayorWins: houses.mayor.userData.wins,
    larryDoor: V3(BW.LARRY.x + 4.5, 0, BW.LARRY.z + 2.0), tonyDoor: V3(BW.TONY.x - 5.0, 0, BW.TONY.z - 2.6) };
}
