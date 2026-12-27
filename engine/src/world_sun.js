// SUNNYSIDE: "In this town, the sun takes one day off every year, and somebody has to replace it."
// A boardwalk beach town: pastel clapboard houses with porches face the sea across a road and a wooden boardwalk;
// striped beach huts, parasols and towels on the sand, a lifeguard tower, a pier with a Ferris wheel, a lighthouse on
// the rocks, SUNNYSIDE letters on the hill and a billboard bragging "364 SUNNY DAYS A YEAR!". The sun is a character
// (a glowing ball with a face, little arms, 3D sunglasses and a beach chair). A shader sky dome lets the story fade
// the whole sky from noon to overcast to pitch dark to gold; lamps, windows and the Ferris wheel light up at night.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, canvasTex, texMat, labelTex, roundRect, rng, clamp, lerp } from './lib.js';
import { bake } from './world_whisper.js';
import { palm, parasol } from './world_lava.js';
import { glowSprite } from './world_moon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const SS = {
  DECK: 0.6,              // boardwalk top; the boardwalk spans z -6 .. 2
  ROAD: 8,                // road centre (z 4 .. 12)
  FRONT: 22,              // house fronts at z = 22, facing -z (the sea); porches reach z = 19
  SHORE: -40,             // water line
  HUSS: V3(0, 0, 22),     // Huss's front door
  TRUCK: V3(-18, 0, 8.6), // Patrick's truck on the road, nose to +x, serving window on its -z side
  PIER: 48, WHEEL: V3(48, 2.0, -112),
  LIGHT: V3(-74, 0, -92),
  GUARD: V3(22, 0, -26),
  BILL: V3(-26, 0, -11),
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const F = (w, s) => `${w} ${s}px "TikTok Sans", "Rubik", sans-serif`;
// draw text shrunk to fit a width
const fit = (x, txt, cx, y, maxW, px, w = 900, style = '') => { let s = px; do { x.font = F(`${style}${w}`, s); s -= 2; } while (x.measureText(txt).width > maxW && s > 10); x.fillText(txt, cx, y); };
const fitStroke = (x, txt, cx, y, maxW, px, lw, sc, fc, w = 900) => { let s = px; do { x.font = F(w, s); s -= 2; } while (x.measureText(txt).width > maxW && s > 10);
  x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = sc; x.strokeText(txt, cx, y); x.fillStyle = fc; x.fillText(txt, cx, y); };
const hex3 = (h) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };

// ------------------------------------------------------------------ textures
const sandTex = () => tex('sand', () => canvasTex(256, 256, (x) => { const R = rng(4); x.fillStyle = '#f1dcaa'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2200; i++) { x.fillStyle = R() < 0.5 ? `rgba(255,249,228,${0.2 + R() * 0.3})` : `rgba(196,166,110,${0.16 + R() * 0.22})`; x.fillRect(R() * 256, R() * 256, 2, 2); } }, { repeat: [140, 140] }));
const grassTex = () => tex('grass', () => canvasTex(256, 256, (x) => { const R = rng(5); x.fillStyle = '#8ccb5e'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) { x.fillStyle = R() < 0.5 ? `rgba(60,140,50,${0.15 + R() * 0.2})` : `rgba(200,235,130,${0.14 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); } }, { repeat: [150, 75] }));
const plankTex = () => tex('plank', () => canvasTex(256, 64, (x) => { const R = rng(7);
  for (let i = 0; i < 8; i++) { const g = 150 + R() * 34; x.fillStyle = `rgb(${g + 34},${g + 6},${g - 42})`; x.fillRect(i * 32, 0, 30, 64); x.fillStyle = 'rgba(70,45,25,0.6)'; x.fillRect(i * 32 + 30, 0, 2, 64);
    for (let k = 0; k < 4; k++) { x.fillStyle = `rgba(90,60,30,${0.12 + R() * 0.14})`; x.fillRect(i * 32 + 3 + R() * 24, R() * 64, 2, 10 + R() * 30); } } }, { repeat: [80, 1] }));
const waterTex = () => tex('water', () => canvasTex(256, 256, (x) => { const R = rng(9); x.fillStyle = '#2ba3da'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(12,86,150,${0.12 + R() * 0.14})`; x.fillRect(R() * 256, R() * 256, 18 + R() * 34, 3); }
  for (let i = 0; i < 150; i++) { x.strokeStyle = `rgba(255,255,255,${0.16 + R() * 0.3})`; x.lineWidth = 2; const xx = R() * 256, yy = R() * 256, w = 10 + R() * 24;
    x.beginPath(); x.moveTo(xx, yy); x.quadraticCurveTo(xx + w / 2, yy - 4, xx + w, yy); x.stroke(); } }, { repeat: [160, 80] }));
const asphaltTex = () => tex('asph', () => canvasTex(256, 256, (x) => { const R = rng(9); x.fillStyle = '#5c6068'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const g = 72 + R() * 40; x.fillStyle = `rgba(${g},${g + 2},${g + 6},0.5)`; x.fillRect(R() * 256, R() * 256, 2, 2); } }, { repeat: [60, 2] }));
const sidingTex = (wall) => tex('sd' + wall, () => canvasTex(128, 256, (x) => { x.fillStyle = wall; x.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(0,0,0,0.10)'; x.fillRect(0, i * 16 + 13, 128, 3); x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(0, i * 16, 128, 2); } }, { repeat: [2, 3] }));
export const stripes = (a, b, n = 8, vert = true) => tex(`st${a}${b}${n}${vert}`, () => canvasTex(128, 128, (x) => { const s = 128 / n;
  for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; if (vert) x.fillRect(i * s, 0, s, 128); else x.fillRect(0, i * s, 128, s); } }));
const bandsTex = () => tex('bands', () => canvasTex(64, 256, (x) => { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e2394c'; x.fillRect(0, i * 256 / 6, 64, 256 / 6 + 1); } }));
const billTex = () => tex('bill', () => canvasTex(1024, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2fb3ff'); g.addColorStop(1, '#c4ecff'); x.fillStyle = g; roundRect(x, 0, 0, w, h, 40); x.fill();
  x.strokeStyle = '#ffffff'; x.lineWidth = 18; roundRect(x, 14, 14, w - 28, h - 28, 30); x.stroke();
  x.save(); x.translate(178, 262); x.fillStyle = '#ffcf33';
  for (let i = 0; i < 12; i++) { x.save(); x.rotate(i / 12 * Math.PI * 2); x.beginPath(); x.moveTo(-17, -100); x.lineTo(0, -146); x.lineTo(17, -100); x.fill(); x.restore(); }
  x.beginPath(); x.arc(0, 0, 98, 0, 7); x.fill(); x.fillStyle = 'rgba(255,120,80,0.45)'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 58, 30, 17, 0, 7); x.fill(); }
  x.fillStyle = '#1d1d24'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 36, -16, 31, 21, 0, 0, 7); x.fill(); } x.fillRect(-12, -24, 24, 8);
  x.strokeStyle = '#7a3b10'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.arc(0, 22, 40, 0.3, Math.PI - 0.3); x.stroke(); x.restore();
  x.textAlign = 'center'; x.fillStyle = '#ffffff'; fit(x, 'WELCOME TO', 650, 128, 560, 60);
  fitStroke(x, 'SUNNYSIDE', 650, 272, 640, 150, 18, '#ff7a1a', '#ffe14a');
  x.fillStyle = '#163a6e'; fit(x, '364 SUNNY DAYS A YEAR!', 650, 400, 650, 64, 900, 'italic '); }));
const lettersTex = () => tex('letters', () => canvasTex(2048, 320, (x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(900, 290);
  const sp = w / 9; 'SUNNYSIDE'.split('').forEach((c, i) => { x.fillStyle = 'rgba(40,40,60,0.35)'; x.fillText(c, sp * (i + 0.5) + 10, h / 2 + 12); x.fillStyle = '#ffffff'; x.fillText(c, sp * (i + 0.5), h / 2); }); }, { }));
const signTex = (text, bg, fg, w = 1024, h = 256) => tex('sg' + text + bg + w, () => canvasTex(w, h, (x) => { x.fillStyle = bg; roundRect(x, 0, 0, w, h, Math.round(h * 0.18)); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, text, w / 2, h / 2 + 4, w * 0.88, Math.round(h * 0.6)); }));
export const testPaperTex = () => tex('mathtest', () => canvasTex(256, 330, (x) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 256, 330);
  x.strokeStyle = '#9fc3e8'; x.lineWidth = 2; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(14, 96 + i * 23); x.lineTo(242, 96 + i * 23); x.stroke(); }
  x.textAlign = 'center'; x.fillStyle = '#1d1d24'; fit(x, 'MATH TEST', 128, 46, 226, 42); x.fillStyle = '#e2262d'; fit(x, 'MONDAY', 128, 84, 200, 30);
  x.textAlign = 'left'; x.fillStyle = '#2b2b3a'; x.font = F(800, 24); ['7 x 8 = ?', 'x + 12 = 3x', '48 / 6 = ?', '0.5 + 1/4 = ?', '9 x 9 x 9 = ?'].forEach((s, i) => x.fillText(s, 22, 136 + i * 40)); }));
export const dPaperTex = () => tex('dpaper', () => canvasTex(256, 330, (x) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 256, 330);
  x.strokeStyle = '#9fc3e8'; x.lineWidth = 2; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(14, 80 + i * 24); x.lineTo(242, 80 + i * 24); x.stroke(); }
  x.fillStyle = '#2b2b2b'; x.font = F(900, 34); x.textAlign = 'left'; x.fillText('MATH', 18, 46); x.fillStyle = '#6b6b6b'; for (let i = 0; i < 8; i++) x.fillRect(20, 72 + i * 24, 50 + ((i * 37) % 110), 6);
  x.strokeStyle = '#e2262d'; x.lineWidth = 9; x.beginPath(); x.arc(170, 228, 66, 0, 7); x.stroke(); x.fillStyle = '#e2262d'; x.textAlign = 'center'; x.font = F(900, 118); x.fillText('D', 170, 268); }));

// ------------------------------------------------------------------ shared night-able materials
export const NIGHT = {
  win: new THREE.MeshStandardMaterial({ color: '#9fd6ff', emissive: '#ffc864', emissiveIntensity: 0, roughness: 0.25 }),
  lamp: new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 0.15, roughness: 0.4 }),
  bulb: new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffcf5a', emissiveIntensity: 0.1, roughness: 0.4 }),
  beacon: new THREE.MeshStandardMaterial({ color: '#fff8d0', emissive: '#ffe08a', emissiveIntensity: 0.25, roughness: 0.2, transparent: true, opacity: 0.85 }),
};
const WIN_DAY = new THREE.Color('#9fd6ff'), WIN_NIGHT = new THREE.Color('#5a4a2a');
export function setNight(k) { k = clamp(k); NIGHT.win.emissiveIntensity = 1.25 * k; NIGHT.win.color.copy(WIN_DAY).lerp(WIN_NIGHT, k);
  NIGHT.lamp.emissiveIntensity = lerp(0.15, 2.4, k); NIGHT.bulb.emissiveIntensity = lerp(0.1, 2.6, k); NIGHT.beacon.emissiveIntensity = lerp(0.25, 2.6, k); }

// ------------------------------------------------------------------ builders
const wood = (c = '#a0703f') => mat(c, { roughness: 0.85 });
// a clapboard beach house with a gable, a front porch and shuttered windows; front facade at local +z
export function beachHouse({ w = 12, h = 9.5, d = 10, wall = '#8ec5ec', trim = '#ffffff', roof = '#e2574c', door = '#ff8a1f', shutter = '#2f6fd6', porch = true } = {}) {
  const g = new THREE.Group();
  const wm = new THREE.MeshStandardMaterial({ map: sidingTex(wall), roughness: 0.85 });
  const body = mesh(box(w, h, d), wm); body.position.y = h / 2; g.add(body);
  const rh = w * 0.4; const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rh); sh.lineTo(-w / 2, 0);
  const gg = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); gg.translate(0, 0, -d / 2);
  const gab = mesh(gg, mat(wall)); gab.position.y = h; g.add(gab);
  const sl = Math.hypot(w / 2, rh) + 1.0, ang = Math.atan2(rh, w / 2);
  for (const s of [-1, 1]) { const r = mesh(box(sl, 0.4, d + 1.4), mat(roof)); r.position.set(s * (w / 4 + 0.08), h + rh / 2 + 0.24, 0); r.rotation.z = -s * ang; g.add(r); }
  const tm = mat(trim);
  for (const s of [-1, 1]) { const c = mesh(box(0.4, h, 0.4), tm); c.position.set(s * (w / 2 - 0.1), h / 2, d / 2 + 0.05); g.add(c); }
  const fb = mesh(box(w + 0.3, 0.35, 0.35), tm); fb.position.set(0, h + 0.1, d / 2 + 0.1); g.add(fb);
  // windows: [x, y, w, h]
  const win = (x, y, ww, wh, shut = true) => { const f = mesh(box(ww + 0.4, wh + 0.4, 0.2), tm); f.position.set(x, y, d / 2 + 0.06); g.add(f);
    const gl = mesh(box(ww, wh, 0.22), NIGHT.win); gl.position.set(x, y, d / 2 + 0.1); g.add(gl);
    const mu = mesh(box(0.12, wh, 0.26), tm); mu.position.set(x, y, d / 2 + 0.12); g.add(mu); const mh = mesh(box(ww, 0.12, 0.26), tm); mh.position.set(x, y, d / 2 + 0.12); g.add(mh);
    if (shut) for (const s of [-1, 1]) { const st = mesh(box(ww * 0.42, wh + 0.2, 0.16), mat(shutter)); st.position.set(x + s * (ww / 2 + 0.2 + ww * 0.21), y, d / 2 + 0.06); g.add(st); } };
  const up = h * 0.74, dn = 3.9;
  win(-w * 0.26, up, 2.3, 2.8); win(w * 0.26, up, 2.3, 2.8); win(-w * 0.31, dn, 2.1, 2.8); win(w * 0.31, dn, 2.1, 2.8);
  win(0, h + rh * 0.34, 1.5, 1.5, false);
  // door
  const df = mesh(box(3.3, 6.6, 0.2), tm); df.position.set(0, 3.3 + 0.5, d / 2 + 0.06); g.add(df);
  const dr = mesh(rbox(2.7, 6.1, 0.24, 0.1), mat(door)); dr.position.set(0, 3.05 + 0.5, d / 2 + 0.12); g.add(dr);
  const kb = mesh(sphere(0.14, 8, 6), mat('#ffd54a', { metalness: 0.5, roughness: 0.3 })); kb.position.set(0.9, 3.3 + 0.4, d / 2 + 0.3); g.add(kb);
  if (porch) { const pd = 3.2; const deck = mesh(box(w + 0.4, 0.5, pd), wood('#e9e2d0')); deck.position.set(0, 0.25, d / 2 + pd / 2); g.add(deck);
    const stp = mesh(box(3.4, 0.25, 0.8), wood('#e9e2d0')); stp.position.set(0, 0.12, d / 2 + pd + 0.4); g.add(stp);
    const ph = 7.6; const pr = mesh(box(w + 0.8, 0.3, pd + 0.6), mat(roof)); pr.position.set(0, ph + 0.1, d / 2 + pd / 2 + 0.2); pr.rotation.x = 0.12; g.add(pr);
    for (const s of [-1, 1]) { const p = mesh(box(0.3, ph - 0.4, 0.3), tm); p.position.set(s * (w / 2 - 0.1), 0.5 + (ph - 0.4) / 2, d / 2 + pd - 0.15); g.add(p);
      const rl = mesh(box(w / 2 - 2.2, 0.18, 0.18), tm); rl.position.set(s * (w / 4 + 1.05), 2.3, d / 2 + pd - 0.15); g.add(rl);
      for (let i = 0; i < 6; i++) { const b = mesh(box(0.12, 1.7, 0.12), tm); b.position.set(s * (2.2 + i * (w / 2 - 2.5) / 5), 1.4, d / 2 + pd - 0.15); g.add(b); } } }
  g.userData = { w, h, d };
  return g;
}
export function beachHut(a = '#ff5fa2', b = '#ffffff') { const g = new THREE.Group();
  const sm = new THREE.MeshStandardMaterial({ map: stripes(a, b, 8, true), roughness: 0.8 });
  const base = mesh(box(5.4, 0.4, 5.8), wood('#c9a77a')); base.position.set(0, 0.2, 0.4); g.add(base);
  const bd = mesh(box(4.8, 6.4, 4.8), sm); bd.position.y = 3.6; g.add(bd);
  const rf = mesh(new THREE.ConeGeometry(4.1, 2.4, 4), mat(a)); rf.rotation.y = Math.PI / 4; rf.position.y = 8.0; g.add(rf);
  const dr = mesh(box(2.2, 5.0, 0.12), mat('#ffffff')); dr.position.set(0, 2.9, 2.42); g.add(dr);
  const kb = mesh(sphere(0.12, 6, 5), mat('#ffd54a')); kb.position.set(0.7, 2.9, 2.5); g.add(kb);
  return g; }
export function lifeguardTower() { const g = new THREE.Group(); const wm = wood('#f4efe6'), rm = mat('#e2394c');
  for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) { const l = mesh(box(0.35, 5.2, 0.35), wm); l.position.set(x * 0.9, 2.5, z * 0.9); l.rotation.set(z * 0.05, 0, -x * 0.05); g.add(l); }
  const pl = mesh(box(4.4, 0.3, 4.4), wm); pl.position.y = 5.0; g.add(pl);
  const hut = mesh(box(3.2, 2.6, 3.0), rm); hut.position.set(0, 6.45, -0.3); g.add(hut);
  const rf = mesh(box(4.0, 0.3, 3.8), wm); rf.position.set(0, 7.9, -0.3); rf.rotation.x = -0.1; g.add(rf);
  const wdw = mesh(box(2.4, 1.0, 0.1), NIGHT.win); wdw.position.set(0, 6.7, 1.22); g.add(wdw);
  const cr1 = mesh(box(0.9, 0.25, 0.05), mat('#ffffff')); cr1.position.set(0, 5.8, 1.24); g.add(cr1); const cr2 = mesh(box(0.25, 0.9, 0.05), mat('#ffffff')); cr2.position.set(0, 5.8, 1.24); g.add(cr2);
  for (let i = 0; i < 6; i++) { const r = mesh(box(1.4, 0.12, 0.3), wm); r.position.set(0, 0.5 + i * 0.85, 2.6 - i * 0.18); g.add(r); }
  for (const x of [-0.7, 0.7]) { const s = mesh(box(0.14, 5.6, 0.14), wm); s.position.set(x, 2.7, 2.2); s.rotation.x = -0.22; g.add(s); }
  const fp = mesh(cyl(0.06, 0.06, 3.0, 6), mat('#9aa0a8')); fp.position.set(1.9, 9.0, -1.6); g.add(fp);
  const fl = mesh(box(0.05, 0.9, 1.4), rm); fl.position.set(1.9, 10.0, -0.9); g.add(fl);
  return g; }
export function towel(a = '#ff5fa2', b = '#ffffff') { const t = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 3.6), new THREE.MeshStandardMaterial({ map: stripes(a, b, 6, false), roughness: 0.9 })); t.position.y = 0.03; t.receiveShadow = true; return t; }
// folding beach chair (striped canvas); sized for a grown-up (seat at ~1.1); front at +z
export function beachChair(a = '#2f6fd6', b = '#ffffff') { const g = new THREE.Group(); const fm = wood('#c58a4e');
  const cm = new THREE.MeshStandardMaterial({ map: stripes(a, b, 6, false), roughness: 0.85, side: THREE.DoubleSide });
  const seat = mesh(box(2.0, 0.08, 1.6), cm); seat.position.set(0, 1.0, 0.1); seat.rotation.x = -0.12; g.add(seat);
  const back = mesh(box(2.0, 2.2, 0.08), cm); back.position.set(0, 2.0, -0.85); back.rotation.x = -0.32; g.add(back);
  for (const s of [-1, 1]) { const l1 = mesh(box(0.14, 2.6, 0.14), fm); l1.position.set(s * 1.05, 1.3, -0.4); l1.rotation.x = -0.35; g.add(l1);
    const l2 = mesh(box(0.14, 1.6, 0.14), fm); l2.position.set(s * 1.05, 0.75, 0.55); l2.rotation.x = 0.45; g.add(l2);
    const ar = mesh(box(0.16, 0.12, 1.7), fm); ar.position.set(s * 1.08, 1.55, 0.05); g.add(ar); }
  return g; }
export function lampPost(h = 7.5) { const g = new THREE.Group(); const pm = mat('#2f5d6e');
  const p = mesh(cyl(0.12, 0.18, h, 8), pm); p.position.y = h / 2; g.add(p);
  const b = mesh(sphere(0.55, 14, 10), NIGHT.lamp); b.position.y = h + 0.4; g.add(b);
  const c = mesh(cone(0.6, 0.45, 12), pm); c.position.y = h + 1.05; g.add(c);
  const ft = mesh(cyl(0.35, 0.45, 0.5, 10), pm); ft.position.y = 0.25; g.add(ft);
  return g; }
export function ferris(R = 15) { const g = new THREE.Group(); const wm = mat('#ffffff', { roughness: 0.5 }), sm = mat('#e2394c');
  const hubY = R + 3.5; const rot = new THREE.Group(); rot.position.y = hubY; g.add(rot);
  for (const z of [-1.3, 1.3]) { const rim = mesh(torus(R, 0.25, 8, 72), wm); rim.position.z = z; rot.add(rim);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const sp = mesh(cyl(0.1, 0.1, R, 6), wm); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, z); sp.rotation.z = a - Math.PI / 2; rot.add(sp); }
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; const b = mesh(sphere(0.22, 6, 5), NIGHT.bulb, { cast: false }); b.position.set(Math.cos(a) * R, Math.sin(a) * R, z * 1.18); rot.add(b); } }
  const hub = mesh(cyl(1.2, 1.2, 3.4, 16), sm); hub.rotation.x = Math.PI / 2; rot.add(hub);
  const cols = ['#ff5fa2', '#ffd54a', '#4fd1c5', '#a66bff', '#ff8a3d', '#7ee081'], gons = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const piv = new THREE.Group(); piv.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); rot.add(piv);
    const cab = new THREE.Group(); piv.add(cab); const c = mesh(rbox(2.2, 1.7, 2.0, 0.3), mat(cols[i % 6])); c.position.y = -1.5; cab.add(c);
    const rf = mesh(cyl(0.25, 1.35, 0.55, 12), mat('#ffffff')); rf.position.y = -0.45; cab.add(rf); gons.push(cab); }
  for (const z of [-2.4, 2.4]) for (const s of [-1, 1]) { const L = Math.hypot(R * 0.55, hubY); const lg = mesh(box(0.6, L, 0.6), wm); lg.position.set(s * R * 0.275, hubY / 2, z); lg.rotation.z = s * Math.atan2(R * 0.55, hubY); g.add(lg); }
  const ax = mesh(cyl(0.4, 0.4, 5.4, 10), mat('#9aa0a8')); ax.rotation.x = Math.PI / 2; ax.position.y = hubY; g.add(ax);
  g.userData = { rot, gons, spin(t) { rot.rotation.z = t * 0.12; for (const c of gons) c.rotation.z = -rot.rotation.z; } };
  return g; }
export function lighthouse() { const g = new THREE.Group(); const H = 24;
  const tw = mesh(cyl(2.2, 3.3, H, 24), new THREE.MeshStandardMaterial({ map: bandsTex(), roughness: 0.7 })); tw.position.y = H / 2; g.add(tw);
  const gal = mesh(cyl(3.1, 3.1, 0.4, 24), mat('#2b2b33')); gal.position.y = H + 0.2; g.add(gal);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = mesh(box(0.1, 1.0, 0.1), mat('#2b2b33')); r.position.set(Math.cos(a) * 3.0, H + 0.9, Math.sin(a) * 3.0); g.add(r); }
  const lr = mesh(cyl(1.8, 1.8, 2.6, 16), NIGHT.beacon); lr.position.y = H + 1.7; g.add(lr);
  const rf = mesh(cone(2.4, 2.2, 16), mat('#e2394c')); rf.position.y = H + 4.1; g.add(rf);
  const kn = mesh(sphere(0.35, 8, 6), mat('#2b2b33')); kn.position.y = H + 5.3; g.add(kn);
  const rm = mat('#8a8780', { flat: true }); const R = rng(31);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 4 + R() * 3; const s = mesh(new THREE.DodecahedronGeometry(2.4 + R() * 2.2, 0), rm); s.position.set(Math.cos(a) * r, 0.4 + R() * 0.8, Math.sin(a) * r); s.rotation.set(R() * 3, R() * 3, 0); g.add(s); }
  g.userData = { top: V3(0, H + 1.7, 0) };
  return g; }
export function placard(text, bg = '#ff5fa2', fg = '#ffffff') { const g = new THREE.Group();
  const st = mesh(box(0.14, 2.6, 0.14), wood('#c58a4e')); st.position.y = 1.3; g.add(st);
  const bd = mesh(rbox(3.2, 1.5, 0.12, 0.08), mat('#ffffff')); bd.position.y = 3.0; g.add(bd);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.3), texMat(signTex(text, bg, fg, 768, 320))); f.position.set(0, 3.0, 0.07); g.add(f);
  const f2 = f.clone(); f2.rotation.y = Math.PI; f2.position.z = -0.07; g.add(f2);
  return g; }

// ------------------------------------------------------------------ the sun (a character); unit radius, faces +z
const SUN_FACE = (kind) => tex('sunface' + kind, () => canvasTex(512, 512, (x) => {
  x.clearRect(0, 0, 512, 512); const cx = 256, eyeY = 212, dx = 96;
  x.fillStyle = 'rgba(255,105,70,0.5)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 158, 300, 42, 27, 0, 0, 7); x.fill(); }
  const eye = (s, open = 1) => { if (open < 0.3) { x.strokeStyle = '#3a1a08'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.arc(cx + s * dx, eyeY + 10, 30, Math.PI + 0.35, -0.35); x.stroke(); return; }
    x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx + s * dx, eyeY, 40, 48 * open, 0, 0, 7); x.fill(); x.strokeStyle = '#7a3b10'; x.lineWidth = 5; x.stroke();
    x.fillStyle = '#2b1606'; x.beginPath(); x.ellipse(cx + s * dx + 4, eyeY + 6, 21, 25 * open, 0, 0, 7); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx + s * dx + 12, eyeY - 6, 8, 0, 7); x.fill(); };
  const chill = kind === 'chill';
  if (chill) { for (const s of [-1, 1]) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx + s * dx, eyeY + 8, 38, 24, 0, 0, 7); x.fill(); x.fillStyle = '#2b1606'; x.beginPath(); x.arc(cx + s * dx + 4, eyeY + 12, 16, 0, 7); x.fill();
      x.fillStyle = '#ffb81c'; x.fillRect(cx + s * dx - 44, eyeY - 30, 88, 34); x.strokeStyle = '#7a3b10'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx + s * dx - 40, eyeY + 3); x.lineTo(cx + s * dx + 40, eyeY + 3); x.stroke(); } }
  else if (kind === 'wink') { eye(-1); eye(1, 0); }
  else for (const s of [-1, 1]) eye(s, kind === 'wow' ? 1.15 : 1);
  x.strokeStyle = '#7a3b10'; x.lineWidth = 9; x.lineCap = 'round';
  for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * dx, eyeY - (kind === 'wow' ? 78 : 66), 34, Math.PI + 0.5, -0.5); x.stroke(); }
  x.fillStyle = '#7a1f10'; x.strokeStyle = '#7a3b10'; x.lineWidth = 12;
  const mY = 330;
  if (kind === 'smile' || kind === 'wink' || kind === 'chill') { x.beginPath(); x.arc(cx, mY - 46, 66, 0.35, Math.PI - 0.35); x.stroke(); }
  else if (kind === 'talk1') { x.beginPath(); x.ellipse(cx, mY, 46, 22, 0, 0, 7); x.fill(); }
  else if (kind === 'talk2' || kind === 'grin') { x.beginPath(); x.moveTo(cx - 84, mY - 22); x.quadraticCurveTo(cx, mY - 6, cx + 84, mY - 22); x.quadraticCurveTo(cx, mY + 86, cx - 84, mY - 22); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(cx - 70, mY - 16); x.quadraticCurveTo(cx, mY - 4, cx + 70, mY - 16); x.lineTo(cx + 62, mY + 2); x.quadraticCurveTo(cx, mY + 10, cx - 62, mY + 2); x.fill();
    x.fillStyle = '#ff6f6f'; x.beginPath(); x.ellipse(cx, mY + 38, 34, 14, 0, 0, 7); x.fill(); }
  else if (kind === 'wow') { x.beginPath(); x.ellipse(cx, mY + 6, 34, 42, 0, 0, 7); x.fill(); }
}));
export function sunGuy() {
  const g = new THREE.Group(); g.name = 'sun';
  const core = new THREE.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ffb000', emissiveIntensity: 0.95, roughness: 0.6 });
  const ball = mesh(sphere(1, 48, 32), core, { cast: false, receive: false }); g.add(ball);
  const fm = new THREE.MeshBasicMaterial({ map: SUN_FACE('smile'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = new THREE.Mesh(new THREE.SphereGeometry(1.004, 48, 32, Math.PI / 2 - 1.0, 2.0, Math.PI / 2 - 0.9, 1.8), fm); g.add(face);
  const rays = new THREE.Group(); g.add(rays); const rm = new THREE.MeshBasicMaterial({ color: '#ffc21f' });
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const r = new THREE.Mesh(cone(0.17, 0.5, 4), rm); r.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, -0.25); r.rotation.z = a - Math.PI / 2; rays.add(r); }
  const halo = glowSprite('rgba(255,214,90,0.85)', 4.4, 1); halo.position.z = -0.6; g.add(halo);
  const am = mat('#ff9f1a', { emissive: '#ff8a00', emissiveIntensity: 0.5 });
  const arm = (s) => { const p = new THREE.Group(); p.position.set(s * 0.9, -0.28, 0.12); g.add(p);
    const a = mesh(cyl(0.075, 0.075, 0.6, 8), am, { cast: false }); a.position.y = -0.3; p.add(a);
    const h = mesh(sphere(0.15, 12, 10), am, { cast: false }); h.position.y = -0.62; p.add(h); p.userData.hand = h; return p; };
  const armL = arm(-1), armR = arm(1);
  const shades = new THREE.Group(); g.add(shades); const sm = mat('#121212', { roughness: 0.15, metalness: 0.3 });
  for (const s of [-1, 1]) { const l = mesh(rbox(0.44, 0.3, 0.08, 0.08), sm, { cast: false }); l.position.set(s * 0.33, 0, 0); l.rotation.y = s * 0.33; shades.add(l);
    const hl = mesh(box(0.1, 0.05, 0.01), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), { cast: false }); hl.position.set(s * 0.33 - 0.1, 0.07, 0.05); hl.rotation.y = s * 0.33; shades.add(hl);
    const tp = mesh(box(0.05, 0.05, 0.75), sm, { cast: false }); tp.position.set(s * 0.6, 0.02, -0.3); tp.rotation.y = s * 0.55; shades.add(tp); }
  const br = mesh(box(0.2, 0.05, 0.05), sm, { cast: false }); br.position.set(0, 0.04, 0.06); shades.add(br);
  shades.position.set(0, 0.17, 0.93); shades.visible = false;
  const chair = beachChair('#ff5fa2', '#ffffff'); chair.scale.setScalar(0.24); chair.rotation.set(0.2, Math.PI / 2, -0.15); chair.position.set(0.12, -0.2, 0.05); armR.userData.hand.add(chair); chair.visible = false;
  const hat = new THREE.Group(); const hb = mesh(box(1.0, 0.28, 0.7), mat('#ffffff'), { cast: false }); hat.add(hb);
  const ht = mesh(new THREE.ConeGeometry(0.62, 0.45, 4), mat('#ffffff'), { cast: false }); ht.rotation.y = Math.PI / 4; ht.scale.set(1.0, 1, 0.55); ht.position.y = 0.36; hat.add(ht);
  const hs = mesh(box(1.02, 0.1, 0.72), mat('#ff5fa2'), { cast: false }); hs.position.y = -0.04; hat.add(hs);
  hat.position.set(0, 1.02, 0.05); hat.rotation.z = 0.12; hat.visible = false; g.add(hat);
  const YEL = new THREE.Color('#ffd23a'), TAN = new THREE.Color('#e88a3a'), EY = new THREE.Color('#ffb000'), ET = new THREE.Color('#c8501a');
  g.userData = { ball, face, rays, halo, armL, armR, shades, chair, hat,
    setFace(k) { const t = SUN_FACE(k); if (fm.map !== t) { fm.map = t; fm.needsUpdate = true; } },
    tan(k) { core.color.copy(YEL).lerp(TAN, clamp(k)); core.emissive.copy(EY).lerp(ET, clamp(k)); rm.color.set(k > 0.5 ? '#ff9a2a' : '#ffc21f'); },
    pose({ L = 0, R = 0, Lx = 0, Rx = 0 } = {}) { armL.rotation.set(Lx * Math.PI / 180, 0, -L * Math.PI / 180); armR.rotation.set(Rx * Math.PI / 180, 0, R * Math.PI / 180); },
    spin(t, k = 1) { rays.rotation.z = t * 0.35 * k; },
  };
  return g;
}

// thought bubble: a flattened cloud facing +z, contents go in userData.slot
export function thought() { const g = new THREE.Group(); const m = mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 1 });
  for (const [x, y, z, r] of [[0, 0, 0, 1.0], [-1.15, 0.12, -0.1, 0.78], [1.15, 0.08, -0.1, 0.8], [-0.6, 0.78, -0.15, 0.72], [0.6, 0.8, -0.15, 0.74], [0, -0.62, -0.1, 0.7], [-0.95, -0.5, -0.2, 0.6], [0.95, -0.5, -0.2, 0.62]]) {
    const s = mesh(sphere(r, 18, 12), m, { cast: false, receive: false }); s.position.set(x, y, z); s.scale.z = 0.45; g.add(s); }
  for (const [x, y, r] of [[-1.3, -1.55, 0.26], [-1.72, -2.05, 0.17], [-2.0, -2.42, 0.1]]) { const s = mesh(sphere(r, 10, 8), m, { cast: false, receive: false }); s.position.set(x, y, 0); g.add(s); }
  const slot = new THREE.Group(); slot.position.z = 0.55; g.add(slot); g.userData.slot = slot; return g; }
export function pizza() { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, -0.95); sh.lineTo(0.78, 0.7); sh.quadraticCurveTo(0, 0.92, -0.78, 0.7); sh.lineTo(0, -0.95);
  const ch = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), mat('#ffc93c', { emissive: '#ff9a00', emissiveIntensity: 0.15 }), { cast: false }); g.add(ch);
  const cr = mesh(cyl(0.15, 0.15, 1.62, 10), mat('#d9893b'), { cast: false }); cr.rotation.z = Math.PI / 2; cr.position.set(0, 0.8, 0.06); g.add(cr);
  for (const [x, y] of [[0, 0.38], [-0.32, 0.5], [0.33, 0.48], [0.04, -0.2], [-0.14, 0.08], [0.2, 0.1]]) { const p = mesh(cyl(0.13, 0.13, 0.04, 12), mat('#d8342b'), { cast: false }); p.rotation.x = Math.PI / 2; p.position.set(x, y, 0.14); g.add(p); }
  return g; }
export function miniSchool() { const g = new THREE.Group(); const b = mesh(box(2.2, 1.3, 0.6), mat('#e2574c'), { cast: false }); g.add(b);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.35, 0.6, 4, 1), mat('#3f4a6a')); rf.rotation.y = Math.PI / 4; rf.scale.set(1.15, 1, 0.42); rf.position.y = 0.95; g.add(rf);
  const tw = mesh(box(0.5, 0.6, 0.5), mat('#e2574c'), { cast: false }); tw.position.y = 1.35; g.add(tw); const bl = mesh(sphere(0.14, 8, 6), mat('#ffd54a'), { cast: false }); bl.position.set(0, 1.4, 0.26); g.add(bl);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.36), texMat(signTex('SCHOOL', '#ffffff', '#1d1d24', 512, 128))); sg.position.set(0, 0.3, 0.31); g.add(sg);
  const xm = mat('#ff2d3a', { emissive: '#ff2d3a', emissiveIntensity: 0.5 }); for (const s of [-1, 1]) { const x = mesh(box(2.8, 0.3, 0.1), xm, { cast: false }); x.position.z = 0.45; x.rotation.z = s * 0.62; g.add(x); }
  return g; }
export function paper(texFn) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.68), new THREE.MeshStandardMaterial({ map: texFn(), roughness: 0.9, side: THREE.DoubleSide })); return p; }
// Patrick's ice-cream truck: nose to +x, serving window on the -z side; melt(k) slumps it into a puddle
export function truck() { const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const bm = mat('#9fe3d0', { roughness: 0.45 }), wm = mat('#ffffff', { roughness: 0.5 }), pm = mat('#ff6fa8', { roughness: 0.5 });
  const main = mesh(rbox(8.6, 6.4, 4.8, 0.8), bm); main.position.set(-1.0, 4.3, 0); body.add(main);
  const cab = mesh(rbox(3.4, 4.2, 4.6, 0.8), bm); cab.position.set(4.6, 3.2, 0); body.add(cab);
  const ws = mesh(rbox(0.2, 1.8, 3.8, 0.1), mat('#27405e', { roughness: 0.1 })); ws.position.set(6.25, 4.0, 0); ws.rotation.z = 0.25; body.add(ws);
  const sw = mesh(rbox(1.7, 1.5, 0.2, 0.1), mat('#27405e', { roughness: 0.1 })); sw.position.set(4.6, 4.0, -2.32); body.add(sw);
  const st = mesh(rbox(13.0, 0.6, 4.95, 0.2), pm); st.position.set(0.6, 2.0, 0); body.add(st);
  const win = mesh(box(4.8, 2.9, 0.2), mat('#3a2a3a')); win.position.set(-1.2, 4.95, -2.35); body.add(win);
  const aw = mesh(box(5.4, 0.12, 1.6), new THREE.MeshStandardMaterial({ map: stripes('#ff6fa8', '#ffffff', 10, true), roughness: 0.8 })); aw.position.set(-1.2, 6.75, -3.05); aw.rotation.x = -0.3; body.add(aw);
  const sh = mesh(box(5.0, 0.2, 0.9), wm); sh.position.set(-1.2, 3.45, -2.75); body.add(sh);
  const sb = new THREE.Group(); sb.position.set(-1.0, 8.6, 0); body.add(sb); const sbb = mesh(rbox(7.2, 1.6, 0.3, 0.12), mat('#ff3b8a')); sb.add(sbb);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.3), texMat(signTex("PATRICK'S", '#ff3b8a', '#ffffff', 1024, 200))); f.position.z = s * 0.17; if (s < 0) f.rotation.y = Math.PI; sb.add(f); }
  for (const x of [-2.8, 2.8]) { const p = mesh(box(0.2, 1.2, 0.2), wm); p.position.set(x, -1.0, 0); sb.add(p); }
  const top = new THREE.Group(); top.position.set(2.0, 7.4, 0); top.scale.setScalar(0.62); body.add(top);
  const cn = mesh(cone(1.0, 2.4, 20), mat('#e0a85b', { roughness: 0.8 })); cn.rotation.x = Math.PI; cn.position.y = 1.2; top.add(cn);
  const sw1 = [[1.25, 2.6, '#ffffff'], [1.0, 3.2, '#ff9cc8'], [0.75, 3.75, '#ffffff'], [0.5, 4.25, '#ff9cc8']];
  for (const [r, y, c] of sw1) { const t = mesh(torus(r, 0.42, 10, 24), mat(c, { roughness: 0.6 })); t.rotation.x = Math.PI / 2; t.position.y = y; top.add(t); }
  const tip = mesh(cone(0.35, 0.7, 12), mat('#ffffff')); tip.position.y = 4.75; tip.rotation.z = 0.4; top.add(tip);
  const wheels = []; for (const [x, z] of [[-3.6, -2.3], [-3.6, 2.3], [4.4, -2.3], [4.4, 2.3]]) { const w = new THREE.Group(); w.position.set(x, 1.0, z); g.add(w);
    const t = mesh(cyl(1.0, 1.0, 0.6, 18), mat('#222')); t.rotation.x = Math.PI / 2; w.add(t); const hc = mesh(cyl(0.45, 0.45, 0.64, 12), wm); hc.rotation.x = Math.PI / 2; w.add(hc); wheels.push(w); }
  const pud = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: '#9fe3d0', roughness: 0.12, transparent: true, opacity: 0.95, emissive: '#3fb79a', emissiveIntensity: 0.1 }));
  pud.rotation.x = -Math.PI / 2; pud.position.set(0, 0.06, 0); pud.scale.setScalar(0.01); g.add(pud);
  const pud2 = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#ff9cc8', roughness: 0.12, transparent: true, opacity: 0.95 })); pud2.rotation.x = -Math.PI / 2; pud2.position.set(-1.6, 0.08, 0.6); pud2.scale.setScalar(0.01); g.add(pud2);
  const drips = []; for (let i = 0; i < 12; i++) { const d = mesh(cyl(0.22, 0.3, 1, 8), i % 2 ? bm : pm); d.position.set(-5 + i * 0.95, 1, (i % 2 ? 1 : -1) * 2.45); d.visible = false; g.add(d); drips.push(d); }
  g.userData = { body, top, wheels, pud, pud2, drips,
    melt(k) { k = clamp(k); const sy = Math.max(0.06, 1 - 0.95 * k);
      body.scale.set(1 + 0.45 * k, sy, 1 + 0.7 * k); body.position.y = 0;
      top.rotation.z = 0.9 * k; top.position.x = 2.0 - 2.0 * k;
      wheels.forEach((w, i) => { w.position.y = 1.0 * (1 - 0.6 * k); w.rotation.x = (i % 2 ? 1 : -1) * 1.3 * k; w.position.z = (i % 2 ? 1 : -1) * (2.2 + 2.5 * k); });
      pud.scale.set(0.01 + 9.5 * k, 0.01 + 6.5 * k, 1); pud2.scale.setScalar(0.01 + 4.0 * k);
      drips.forEach((d, i) => { d.visible = k > 0.08 && k < 0.95; const L = 0.2 + 3.2 * k * (0.6 + (i % 3) * 0.2); d.scale.y = L; d.position.y = 7.4 * sy - L / 2; }); } };
  g.userData.melt(0);
  return g; }

// ------------------------------------------------------------------ sky dome (gradient, colours set every frame)
export function skyDome() { const u = { top: { value: hex3('#2a8cf0') }, mid: { value: hex3('#7cc6ff') }, bot: { value: hex3('#e6f6ff') } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float y = vP.y; vec3 c = y > 0.12 ? mix(mid, top, smoothstep(0.12, 0.8, y)) : mix(bot, mid, smoothstep(-0.04, 0.12, y)); gl_FragColor = vec4(c, 1.0); }' });
  const s = new THREE.Mesh(new THREE.SphereGeometry(950, 32, 16), m); s.renderOrder = -100; s.frustumCulled = false;
  s.userData.set = (top, mid, bot) => { u.top.value.copy(top); u.mid.value.copy(mid); u.bot.value.copy(bot); };
  return s; }
export const v3hex = hex3;

// ------------------------------------------------------------------ the world
const HOUSES = [ // x centre, width, height, wall, roof, door, shutter
  [-102, 12, 14.5, '#f2a7b8', '#3f4a6a', '#2f6fd6', '#ffffff'], [-88, 11, 16, '#f7d774', '#e2574c', '#2fae62', '#2f6fd6'], [-74.5, 12, 14, '#8ec5ec', '#ffffff', '#ff8a1f', '#ffffff'],
  [-60.5, 12, 15.5, '#ffffff', '#2f6fd6', '#e2394c', '#2f6fd6'], [-46.5, 12, 14.5, '#b9a7f0', '#ffd54a', '#ffffff', '#6b4fa0'], [-32.5, 12, 16, '#f4b183', '#3f7d5a', '#2f6fd6', '#ffffff'],
  [-18.5, 12, 14, '#a8e0b8', '#e2574c', '#ffd54a', '#3f7d5a'], [-5.5, 10.5, 15, '#f7d774', '#2f6fd6', '#e2394c', '#ffffff'],
  [7, 12, 14.5, '#9fe3d0', '#e2574c', '#ff8a1f', '#ffffff'],     // Huss (door at x = 7 ... see SS.HUSS: x 7)
  [20.5, 12, 15.5, '#f2a7b8', '#ffffff', '#2fae62', '#e2394c'], [34.5, 12, 14, '#8ec5ec', '#ffd54a', '#e2394c', '#ffffff'],
  [62, 12, 15, '#ffffff', '#e2574c', '#2f6fd6', '#2f6fd6'], [76, 12, 16, '#f7d774', '#3f4a6a', '#6b4fa0', '#ffffff'], [90, 12, 14.5, '#b9a7f0', '#e2574c', '#ffd54a', '#ffffff'], [104, 12, 15.5, '#a8e0b8', '#2f6fd6', '#e2394c', '#ffffff'],
];
SS.HUSS.set(7, 0, SS.FRONT);

export function sunWorld(E) {
  const root = new THREE.Group(); root.name = 'sunnyside'; E.scene.add(root);
  const R = rng(22);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 0.95 })); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; root.add(sand);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(1800, 900), new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0.03, 14.5 + 450); grass.receiveShadow = true; root.add(grass);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1800, 900), new THREE.MeshStandardMaterial({ map: waterTex(), roughness: 0.3, metalness: 0.05, emissive: '#0a3a5a', emissiveIntensity: 0.25 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.12, SS.SHORE - 450); water.receiveShadow = true; root.add(water);
  const wet = mesh(new THREE.PlaneGeometry(1800, 7), mat('#d9c08a', { roughness: 0.4 }), { cast: false }); wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.05, SS.SHORE + 3.4); root.add(wet);
  const foam = mesh(new THREE.PlaneGeometry(1800, 1.6), mat('#ffffff', { roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.15 }), { cast: false }); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.16, SS.SHORE - 0.4); root.add(foam);
  const st = new THREE.Group(); root.add(st);
  // boardwalk (z -6 .. 2) on posts, railing on the beach side with gaps for stairs
  const deck = mesh(new THREE.BoxGeometry(280, 0.3, 8), new THREE.MeshStandardMaterial({ map: plankTex(), roughness: 0.85 })); deck.position.set(0, SS.DECK - 0.15, -2); st.add(deck);
  const skirt = mesh(box(280, 0.5, 0.3), wood('#8a5a3c')); skirt.position.set(0, 0.25, -6.0); st.add(skirt);
  const gaps = [-60, -8, 30, 48];
  for (let x = -138; x <= 138; x += 3) { if (gaps.some((g) => Math.abs(x - g) < 3.5)) continue; const p = mesh(box(0.22, 1.3, 0.22), wood('#f4efe6')); p.position.set(x, SS.DECK + 0.65, -5.8); st.add(p); }
  for (let i = 0; i < gaps.length + 1; i++) { const x0 = i === 0 ? -140 : gaps[i - 1] + 3.5, x1 = i === gaps.length ? 140 : gaps[i] - 3.5; if (x1 <= x0) continue;
    const r = mesh(box(x1 - x0, 0.22, 0.32), wood('#f4efe6')); r.position.set((x0 + x1) / 2, SS.DECK + 1.3, -5.8); st.add(r); }
  for (const x of gaps) if (x !== 48) for (let i = 0; i < 3; i++) { const s = mesh(box(6, 0.2, 0.9), wood('#c8a274')); s.position.set(x, 0.42 - i * 0.18, -6.45 - i * 0.9); st.add(s); }
  // road, curbs, sidewalk
  const road = mesh(new THREE.PlaneGeometry(280, 8), new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.05, SS.ROAD); st.add(road);
  for (let x = -136; x < 140; x += 8) { const d = mesh(box(3.2, 0.02, 0.28), mat('#f4f1e8'), { cast: false }); d.position.set(x, 0.07, SS.ROAD); st.add(d); }
  const swk = mesh(box(280, 0.24, 3.6), mat('#e7e0d2')); swk.position.set(0, 0.12, 13.8); st.add(swk);
  const cb = mesh(box(280, 0.3, 0.3), mat('#c9c2b4')); cb.position.set(0, 0.15, 12.0); st.add(cb);
  const strip = mesh(box(280, 0.12, 2.0), mat('#e9d6a8')); strip.position.set(0, 0.06, 3.0); st.add(strip);
  // houses (fronts at z = 22, facing the sea) with picket fences and mailboxes
  const houses = {};
  for (const [x, w, h, wall, roof, door, shut] of HOUSES) { const hs = beachHouse({ w, h, d: 10, wall, roof, door, shutter: shut }); hs.position.set(x, 0, SS.FRONT + 5); hs.rotation.y = Math.PI; st.add(hs); houses[x] = hs;
    for (const s of [-1, 1]) { const len = w / 2 - 2.0; for (let i = 0; i < Math.floor(len / 0.6); i++) { const pk = mesh(box(0.2, 1.1, 0.12), wood('#ffffff')); pk.position.set(x + s * (2.0 + i * 0.6), 0.55, 15.9); st.add(pk); }
      const rl = mesh(box(len, 0.14, 0.1), wood('#ffffff')); rl.position.set(x + s * (2.0 + len / 2), 0.8, 15.85); st.add(rl); } }
  // Huss's house extras: a mailbox and a garden gnome in sunglasses
  const mb = new THREE.Group(); const mbp = mesh(box(0.2, 1.4, 0.2), wood('#f4efe6')); mbp.position.y = 0.7; mb.add(mbp); const mbb = mesh(rbox(0.6, 0.6, 1.0, 0.25), mat('#ff8a1f')); mbb.position.y = 1.6; mb.add(mbb);
  mb.position.set(SS.HUSS.x + 3.0, 0, 16.6); st.add(mb);
  // beach huts on the sand, facing the sea
  const HUT = [['#ff5fa2', '#ffffff'], ['#4fd1c5', '#ffffff'], ['#ffd54a', '#ffffff'], ['#6fb6ff', '#ffffff'], ['#ff8a3d', '#ffffff'], ['#a66bff', '#ffffff']];
  let hi = 0; for (const [x0, x1] of [[-132, -70], [66, 130]]) for (let x = x0; x <= x1; x += 7) { const [a, b] = HUT[hi++ % HUT.length]; const h = beachHut(a, b); h.position.set(x, 0, -12); h.rotation.y = Math.PI; st.add(h); }
  // billboard on the sand (double sided)
  const bill = new THREE.Group(); const bt = billTex();
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), texMat(bt)); f.position.set(0, 7.2, s * 0.18); if (s > 0) f.rotation.y = Math.PI; bill.add(f); }
  const bb = mesh(rbox(16.6, 8.6, 0.3, 0.2), mat('#ffffff')); bb.position.y = 7.2; bill.add(bb);
  for (const x of [-5, 5]) { const p = mesh(box(0.6, 3.2, 0.6), wood('#8a5a3c')); p.position.set(x, 1.6, 0); bill.add(p); }
  bill.position.copy(SS.BILL); st.add(bill);
  // lifeguard tower
  const lg = lifeguardTower(); lg.position.copy(SS.GUARD); lg.rotation.y = Math.PI; lg.scale.setScalar(1.5); st.add(lg);
  // parasols + towels
  const PAR = [['#ffffff', '#ff5a5a'], ['#ffffff', '#2f6fd6'], ['#ffd54a', '#ff8a3d'], ['#ffffff', '#2fae62'], ['#ff5fa2', '#ffffff']];
  for (let i = 0; i < 42; i++) { const x = -128 + (i * 6.3 + R() * 4) % 256, z = -15 - R() * 20; if (Math.abs(x - SS.PIER) < 7 || Math.abs(x - SS.BILL.x) < 10 || (Math.abs(x) < 9 && z > -30) || Math.abs(x - SS.GUARD.x) < 5) continue;
    const [a, b] = PAR[i % PAR.length]; if (i % 3 !== 2) { const p = parasol(a, b, 3.6, 2.4); p.position.set(x, 0, z); p.rotation.z = (R() - 0.5) * 0.12; st.add(p); }
    const t = towel(b, '#ffffff'); t.position.set(x + 1.2, 0.03, z + 1.0); t.rotation.y = (R() - 0.5) * 0.5; st.add(t); }
  // sandcastle near the water
  const sc = new THREE.Group(); const sm = mat('#e8cf98'); const scb = mesh(box(2.4, 0.9, 2.4), sm); scb.position.y = 0.45; sc.add(scb);
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) { const t = mesh(cyl(0.45, 0.55, 1.6, 10), sm); t.position.set(x, 0.8, z); sc.add(t); const c = mesh(cone(0.5, 0.5, 10), sm); c.position.set(x, 1.85, z); sc.add(c); }
  const fl = mesh(box(0.04, 0.4, 0.5), mat('#e2394c')); fl.position.set(0, 1.6, 0.25); sc.add(fl); sc.position.set(-8, 0, -33); st.add(sc);
  // palms and lamps along the boardwalk
  for (let x = -126; x <= 126; x += 18) { if (Math.abs(x - SS.TRUCK.x) < 6) continue; const p = palm(1.05 + R() * 0.2, 0.25 + R() * 0.2, Math.round(x + 200)); p.position.set(x + R() * 2, 0.12, 3.2); st.add(p); }
  for (let x = -117; x <= 126; x += 18) { const l = lampPost(10.5); l.position.set(x, SS.DECK, 1.6); st.add(l); }
  for (let x = -126; x <= 126; x += 24) { const l = lampPost(10.5); l.position.set(x + 6, 0.24, 13.2); st.add(l); }
  // pier + Ferris wheel + arch
  const pier = new THREE.Group(); const pd = mesh(new THREE.BoxGeometry(8, 0.4, 110), new THREE.MeshStandardMaterial({ map: plankTex(), roughness: 0.85 })); pd.position.set(0, 1.8, -67); pier.add(pd);
  for (let z = -13; z > -122; z -= 7) for (const s of [-1, 1]) { const p = mesh(cyl(0.3, 0.3, 2.6, 8), wood('#6b4a2f')); p.position.set(s * 3.6, 0.6, z); pier.add(p); }
  for (const s of [-1, 1]) { const r = mesh(box(0.22, 0.22, 110), wood('#f4efe6')); r.position.set(s * 3.9, 3.1, -67); pier.add(r); for (let z = -12; z > -122; z -= 3) { const b = mesh(box(0.18, 1.1, 0.18), wood('#f4efe6')); b.position.set(s * 3.9, 2.5, z); pier.add(b); } }
  const ramp = mesh(box(8, 0.3, 6.3), wood('#c8a274')); ramp.position.set(0, 1.3, -9); ramp.rotation.x = -0.23; pier.add(ramp);
  const arch = new THREE.Group(); for (const s of [-1, 1]) { const p = mesh(box(0.6, 8, 0.6), wood('#ffffff')); p.position.set(s * 4.4, 4, 0); arch.add(p); }
  const ab = mesh(rbox(10.4, 2.0, 0.5, 0.2), mat('#2f6fd6')); ab.position.y = 8.6; arch.add(ab);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.6), texMat(signTex('SUNNYSIDE PIER', '#2f6fd6', '#ffffff', 1024, 170))); f.position.set(0, 8.6, s * 0.27); if (s < 0) f.rotation.y = Math.PI; arch.add(f); }
  arch.position.set(0, SS.DECK, -1.0); pier.add(arch);
  pier.position.set(SS.PIER, 0, 0); st.add(pier);
  // hill with SUNNYSIDE letters and trees
  const hill = mesh(sphere(1, 40, 20), mat('#7cc35b'), { cast: false }); hill.scale.set(520, 110, 170); hill.position.set(0, -30, 262); root.add(hill);
  const lt = new THREE.Mesh(new THREE.PlaneGeometry(132, 20.6), new THREE.MeshStandardMaterial({ map: lettersTex(), transparent: true, depthWrite: false, roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.12 })); lt.position.set(0, 72.5, 166); lt.rotation.set(0.15, Math.PI, 0); root.add(lt);
  for (let i = 0; i < 34; i++) { const x = -220 + i * 13 + R() * 6, z = 150 + R() * 70; const dz = (z - 262) / 170, dx = x / 520; const k = 1 - dz * dz - dx * dx; if (k <= 0.05) continue; if (Math.abs(x) < 72 && z < 186) continue;
    const y = -30 + 110 * Math.sqrt(k); const p = palm(1.3 + R() * 0.4, 0.15, i + 300); p.position.set(x, y - 0.5, z); root.add(p); }
  // lighthouse on the rocks
  const lh = lighthouse(); lh.position.copy(SS.LIGHT); st.add(lh);
  // distant sailboat + buoys
  const boat = new THREE.Group(); const hull = mesh(rbox(6, 1.4, 2.2, 0.5), mat('#ffffff')); hull.position.y = 0.6; boat.add(hull);
  const ms = mesh(cyl(0.12, 0.12, 8, 6), mat('#8a5a3c')); ms.position.y = 4.8; boat.add(ms); const sail = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6.8, 3), mat('#ff5a5a')); sail.scale.set(1, 1, 0.1); sail.position.set(1.4, 4.9, 0); boat.add(sail);
  boat.position.set(-30, 0.1, -190); st.add(boat);
  bake(st);
  const wheel = ferris(15); wheel.position.copy(SS.WHEEL); root.add(wheel);
  const dome = skyDome(); E.scene.add(dome);
  return { root, houses, wheel, dome, lighthouse: lh };
}
