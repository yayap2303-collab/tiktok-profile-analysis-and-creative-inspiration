// FAIRWEATHER: a sunny hill town where everybody is born with a tiny mood cloud over their head.
// The plaza with its fountain is in the middle (0,0,0); the school stands to the north (front faces +z), Huss's house to the
// west (front faces +x) with the doghouse beside it, the lake with its pier to the east, the water tower in the north-west and
// the road along the south side. Two little sets sit far away: the TV weather studio (z +300) and the living room (z -300).
// Seasons come from world_sleep's setSeason ('summer' / 'drought'); the lake and the fountain dry up via FW handles.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, canvasTex, texMat, roundRect, roofGeo, rng, clamp, lerp } from './lib.js';
import { bake } from './world_whisper.js';
import { skyDome } from './world_sun.js';
import { glowSpr, signTex } from './world_dino.js';
import { SEA, sTree, cottage, parkBench, picnic, flowerBed, lampPost, litter } from './world_sleep.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const FW = {
  PLAZA: V3(0, 0, 0),          // fountain centre, plaza radius 11
  SCHOOL: V3(0, 0, -34),       // school centre (front wall at z -28, steps down to z -26.6)
  HOUSE: V3(-27, 0, 4),        // Huss's house centre (front faces +x, front wall at x -22.5, porch to x -21)
  DOGHOUSE: V3(-20.5, 0, 12),  // the doghouse (door faces +x)
  LAKE: V3(36, 0, 8),          // lake centre, rx 15, rz 12
  PIER: V3(22.5, 0, 6),        // the pier starts on the west shore and runs +x for 10
  TOWER: V3(-34, 0, -30),      // water tower
  ROAD: 25,                    // road centre line (z)
  STUDIO: V3(0, 0, 300),       // TV weather set (the map wall at z 296, faces +z)
  ROOM: V3(0, 0, -300),        // living room (back wall at z -305, faces +z)
  BUS: V3(300, 0, 0),          // school bus interior (rows run along z, seats face +z, back row at z -7)
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const FONT = (px, w = 900) => `${w} ${px}px "TikTok Sans", "Rubik", sans-serif`;
const put = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const smat = (h, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: h, roughness: 1 }, o));

// ------------------------------------------------------------------ cloud faces
const faceTex = (kind) => tex('face' + kind, () => canvasTex(256, 256, (x) => {
  x.lineCap = 'round'; x.lineJoin = 'round'; const ink = '#2a2f3a';
  const eye = (cx, cy, r = 17) => { x.fillStyle = ink; x.beginPath(); x.ellipse(cx, cy, r * 0.8, r, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx - r * 0.25, cy - r * 0.35, r * 0.3, 0, 7); x.fill(); };
  const arcEye = (cx, cy, up = true) => { x.strokeStyle = ink; x.lineWidth = 11; x.beginPath(); up ? x.arc(cx, cy + 8, 16, Math.PI * 1.15, Math.PI * 1.85) : x.arc(cx, cy - 10, 16, Math.PI * 0.15, Math.PI * 0.85); x.stroke(); };
  const cheeks = () => { x.fillStyle = 'rgba(255,120,150,0.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 66, 150, 20, 12, 0, 0, 7); x.fill(); } };
  const heart = (cx, cy, r, c = '#ff3d6e') => { x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy + r * 0.9); x.bezierCurveTo(cx - r * 1.6, cy - r * 0.2, cx - r * 0.6, cy - r * 1.4, cx, cy - r * 0.45); x.bezierCurveTo(cx + r * 0.6, cy - r * 1.4, cx + r * 1.6, cy - r * 0.2, cx, cy + r * 0.9); x.fill(); };
  const mouth = (path, fill = null) => { x.strokeStyle = ink; x.lineWidth = 10; x.beginPath(); path(); if (fill) { x.fillStyle = fill; x.fill(); } x.stroke(); };
  if (kind === 'happy') { eye(96, 112); eye(160, 112); cheeks(); mouth(() => x.arc(128, 140, 30, 0.15 * Math.PI, 0.85 * Math.PI)); }
  else if (kind === 'sad') { eye(96, 118, 15); eye(160, 118, 15); x.strokeStyle = ink; x.lineWidth = 8; x.beginPath(); x.moveTo(72, 98); x.lineTo(108, 84); x.moveTo(184, 98); x.lineTo(148, 84); x.stroke(); mouth(() => x.arc(128, 186, 26, 1.2 * Math.PI, 1.8 * Math.PI)); }
  else if (kind === 'love') { heart(96, 112, 22); heart(160, 112, 22); cheeks(); mouth(() => x.arc(128, 142, 26, 0.15 * Math.PI, 0.85 * Math.PI)); }
  else if (kind === 'cry') { arcEye(96, 112, false); arcEye(160, 112, false); x.fillStyle = 'rgba(90,170,255,0.9)'; for (const cx of [92, 164]) { roundRect(x, cx - 9, 122, 18, 96, 9); x.fill(); }
    mouth(() => { x.ellipse(128, 168, 30, 22, 0, 0, 7); }, '#7a2a3a'); }
  else if (kind === 'laugh') { arcEye(96, 108); arcEye(160, 108); cheeks(); mouth(() => { x.moveTo(84, 138); x.quadraticCurveTo(128, 134, 172, 138); x.quadraticCurveTo(168, 200, 128, 202); x.quadraticCurveTo(88, 200, 84, 138); x.closePath(); }, '#7a2a3a');
    x.fillStyle = '#ff7a9a'; x.beginPath(); x.ellipse(128, 186, 22, 12, 0, 0, 7); x.fill(); }
  else if (kind === 'angry') { eye(96, 120, 15); eye(160, 120, 15); x.strokeStyle = ink; x.lineWidth = 13; x.beginPath(); x.moveTo(68, 84); x.lineTo(114, 104); x.moveTo(188, 84); x.lineTo(142, 104); x.stroke();
    x.fillStyle = '#ffffff'; roundRect(x, 92, 150, 72, 30, 8); x.fill(); x.strokeStyle = ink; x.lineWidth = 7; roundRect(x, 92, 150, 72, 30, 8); x.stroke(); x.lineWidth = 4; x.beginPath(); for (const cx of [110, 128, 146]) { x.moveTo(cx, 150); x.lineTo(cx, 180); } x.moveTo(92, 165); x.lineTo(164, 165); x.stroke(); }
  else if (kind === 'strain') { arcEye(96, 112, false); arcEye(160, 112, false); x.strokeStyle = ink; x.lineWidth = 9; x.beginPath(); x.moveTo(98, 168); for (let i = 0; i < 6; i++) x.lineTo(104 + i * 10, i % 2 ? 160 : 176); x.stroke(); }
  else if (kind === 'shock') { eye(96, 112, 19); eye(160, 112, 19); mouth(() => x.ellipse(128, 168, 16, 22, 0, 0, 7), '#7a2a3a'); }
  else if (kind === 'sleep') { arcEye(96, 116, false); arcEye(160, 116, false); mouth(() => x.arc(128, 150, 14, 0.2 * Math.PI, 0.8 * Math.PI)); }
}));
const sunTex = () => tex('sunic', () => canvasTex(256, 256, (x) => { x.translate(128, 128); x.fillStyle = '#ffc62e';
  for (let i = 0; i < 12; i++) { x.save(); x.rotate(i / 12 * Math.PI * 2); x.beginPath(); x.moveTo(-13, -70); x.lineTo(0, -122); x.lineTo(13, -70); x.closePath(); x.fill(); x.restore(); }
  const g = x.createRadialGradient(0, 0, 10, 0, 0, 66); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#ffc62e'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 64, 0, 7); x.fill(); }));
const heartTex = () => tex('heartp', () => canvasTex(64, 64, (x) => { const cx = 32, cy = 30, r = 20; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(cx, cy + r * 0.9);
  x.bezierCurveTo(cx - r * 1.6, cy - r * 0.2, cx - r * 0.6, cy - r * 1.4, cx, cy - r * 0.45); x.bezierCurveTo(cx + r * 0.6, cy - r * 1.4, cx + r * 1.6, cy - r * 0.2, cx, cy + r * 0.9); x.fill(); }));
const mudTex = () => tex('mud', () => canvasTex(512, 512, (x) => { x.fillStyle = '#b58a55'; x.fillRect(0, 0, 512, 512); const R = rng(9); x.strokeStyle = '#7a5530'; x.lineWidth = 4;
  for (let i = 0; i < 70; i++) { let px = R() * 512, py = R() * 512; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (R() - 0.5) * 90; py += (R() - 0.5) * 90; x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = 'rgba(255,230,180,0.18)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(R() * 512, R() * 512, 10 + R() * 30, 0, 7); x.fill(); } }));
const ringTex = (word, bg, fg) => tex('ring' + word, () => canvasTex(2048, 256, (x) => { x.fillStyle = bg; x.fillRect(0, 0, 2048, 256); x.fillStyle = fg; x.font = FONT(150); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(word, 512, 136); x.fillText(word, 1536, 136); }));
const mapTex = () => tex('wmap', () => canvasTex(1024, 640, (x) => { x.fillStyle = '#2f7fd6'; x.fillRect(0, 0, 1024, 640);
  x.fillStyle = '#7ccc5c'; x.beginPath(); x.moveTo(90, 120); x.bezierCurveTo(300, 40, 640, 60, 880, 150); x.bezierCurveTo(960, 300, 900, 520, 700, 560); x.bezierCurveTo(480, 600, 220, 590, 120, 470); x.bezierCurveTo(40, 360, 50, 220, 90, 120); x.fill();
  x.fillStyle = '#4fa8e8'; x.beginPath(); x.ellipse(720, 330, 110, 80, 0, 0, 7); x.fill();
  x.fillStyle = '#ffffff'; x.font = FONT(56); x.textAlign = 'center'; x.fillText('FAIRWEATHER', 420, 330);
  const sun = (cx, cy) => { x.fillStyle = '#ffc62e'; x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.fill(); };
  sun(240, 200); sun(620, 180); sun(760, 470);
  x.fillStyle = '#4b5563'; for (const [cx, cy, r] of [[300, 430, 46], [350, 410, 56], [400, 430, 44]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  x.fillStyle = '#ffe24a'; x.beginPath(); x.moveTo(350, 460); x.lineTo(325, 520); x.lineTo(350, 515); x.lineTo(335, 570); x.lineTo(380, 500); x.lineTo(355, 505); x.lineTo(370, 460); x.closePath(); x.fill();
  x.fillStyle = '#ffffff'; x.font = FONT(40); x.fillText('HUSS', 350, 610); }));
const movieTex = () => tex('movie', () => canvasTex(512, 320, (x) => { const g = x.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#5d6b80'); g.addColorStop(1, '#2d3645'); x.fillStyle = g; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = 'rgba(200,220,255,0.55)'; x.lineWidth = 3; const R = rng(5); for (let i = 0; i < 90; i++) { const px = R() * 512, py = R() * 320; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 6, py + 22); x.stroke(); }
  x.fillStyle = '#c9a06a'; x.beginPath(); x.ellipse(256, 230, 70, 44, 0, 0, 7); x.fill(); x.beginPath(); x.arc(256, 168, 46, 0, 7); x.fill();
  x.fillStyle = '#8a6440'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(256 + s * 44, 160, 14, 32, s * 0.4, 0, 7); x.fill(); }
  x.fillStyle = '#1d1d1d'; for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 17, 164, 7, 0, 7); x.fill(); } x.beginPath(); x.arc(256, 184, 8, 0, 7); x.fill();
  x.fillStyle = 'rgba(120,190,255,0.95)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(256 + s * 19, 184, 4, 10, 0, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.font = FONT(26, 700); x.textAlign = 'center'; x.fillText('"...and he never found his ball."', 256, 300); }));

// ------------------------------------------------------------------ mood clouds
// a puffy cloud (local radius ~1.1) with a camera-facing face sprite; kinds: sun, drizzle, hearts, rainbow, cry, laugh, storm, plain
const CLOUD_COL = { sun: '#ffffff', drizzle: '#c3cdda', hearts: '#ffd6ea', rainbow: '#ffffff', cry: '#aeb8c8', laugh: '#ffffff', storm: '#59636f', plain: '#ffffff' };
const FACE_OF = { sun: 'happy', drizzle: 'sad', hearts: 'love', rainbow: 'happy', cry: 'cry', laugh: 'laugh', storm: 'angry', plain: 'happy' };
export function moodCloud(kind = 'plain', s = 1) { const g = new THREE.Group(); const m = smat(CLOUD_COL[kind] || '#ffffff', { roughness: 0.95 });
  for (const [x, y, z, r] of [[0, 0, 0, 0.66], [0.6, -0.1, 0.04, 0.5], [-0.6, -0.08, 0, 0.52], [0.26, 0.32, -0.06, 0.46], [-0.3, 0.3, 0.04, 0.44], [1.02, -0.2, 0, 0.34], [-1.0, -0.18, 0.02, 0.35], [0, -0.22, 0.25, 0.42]]) {
    const p = mesh(sphere(r, 16, 12), m); p.position.set(x, y, z); p.scale.y = 0.9; g.add(p); }
  const fm = new THREE.SpriteMaterial({ map: faceTex(FACE_OF[kind] || 'happy'), transparent: true, depthWrite: false }); const face = new THREE.Sprite(fm); face.scale.setScalar(0.92); face.renderOrder = 3; g.add(face);
  const ud = g.userData = { kind, mat: m, face, s, wob: 0 };
  if (kind === 'sun') { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex(), transparent: true, depthWrite: false })); sp.scale.setScalar(1.25); sp.position.set(0.55, 0.55, -0.35); g.add(sp); ud.sun = sp; }
  if (kind === 'rainbow') { const rb = new THREE.Group(); ['#ff4d4d', '#ff9f2e', '#ffe14a', '#5fd36b', '#4fa8ff', '#9b6bff'].forEach((c, i) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(1.55 - i * 0.1, 0.055, 6, 40, Math.PI), new THREE.MeshBasicMaterial({ color: c })); rb.add(t); }); rb.position.set(-0.1, -0.15, -0.1); g.add(rb); ud.rainbow = rb; }
  g.scale.setScalar(s);
  ud.setFace = (k) => { fm.map = faceTex(k); fm.needsUpdate = true; };
  ud.update = (t, cam) => { const wp = g.getWorldPosition(new THREE.Vector3()); const d = cam.clone().sub(wp); d.y *= 0.6; d.normalize();
    face.position.copy(d.multiplyScalar(0.84)); face.position.y += 0.02;
    if (ud.sun) ud.sun.material.rotation = t * 0.6;
    if (ud.rainbow) { ud.rainbow.rotation.y = Math.atan2(cam.x - wp.x, cam.z - wp.z); } };
  return g; }
export function setCloudColor(c, hex, k = 1) { c.userData.mat.color.lerp(new THREE.Color(hex), k); }

// rain: thin streaks falling from a cloud to the ground, world space (InstancedMesh)
export function rainFx(n = 160, o = {}) { const g = new THREE.Group(); const geo = new THREE.BoxGeometry(o.w || 0.035, o.len || 0.5, o.w || 0.035);
  const mt = new THREE.MeshBasicMaterial({ color: o.color || '#9ccaff', transparent: true, opacity: o.op || 0.8, depthWrite: false });
  const im = new THREE.InstancedMesh(geo, mt, n); im.frustumCulled = false; im.count = 0; g.add(im);
  const rg = new THREE.RingGeometry(0.6, 1, 10); rg.rotateX(-Math.PI / 2); const sp = new THREE.InstancedMesh(rg, new THREE.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }), n); sp.frustumCulled = false; sp.count = 0; if (!o.noSplash) g.add(sp);
  const R = rng(o.seed || 3); const P = []; for (let i = 0; i < n; i++) P.push([R(), R(), R(), 0.8 + R() * 0.4]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q0 = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), S2 = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  g.userData.update = (t, cx, cy, cz, r, amount, floor = 0, speed = 14, tilt = 0) => { const k = Math.floor(n * clamp(amount)); im.count = k; g.visible = k > 0; if (!k) { sp.count = 0; return; } const H = Math.max(0.5, cy - floor);
    Q.setFromAxisAngle(Z, tilt); let q = 0;
    for (let i = 0; i < k; i++) { const [a, b, c, v] = P[i]; const ang = a * Math.PI * 2, rr = Math.sqrt(b) * r, fall = ((t * speed * v + c * H) % H), sh = Math.tan(tilt);
      const bx = cx + Math.cos(ang) * rr, bz = cz + Math.sin(ang) * rr * 0.8;
      X.set(bx + sh * fall, cy - fall, bz); M.compose(X, Q, S); im.setMatrixAt(i, M);
      const age = fall / (speed * v); if (age < 0.13) { X.set(bx + sh * H, floor + 0.05, bz); S2.setScalar(0.06 + age * 1.7); M.compose(X, Q0, S2); sp.setMatrixAt(q++, M); } }
    sp.count = q; im.instanceMatrix.needsUpdate = true; sp.instanceMatrix.needsUpdate = true; };
  return g; }
// cartoon tear fountains: two arcs of drops from the eyes
export function tearFx(n = 44) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#6fc0ff', roughness: 0.15, transparent: true, opacity: 0.9 }), n); im.frustumCulled = false; im.count = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), X = new THREE.Vector3();
  im.userData.update = (t, eL, eR, side, fwd, amount, s = 1) => { const k = Math.floor(n * clamp(amount)); im.count = k; im.visible = k > 0;
    for (let i = 0; i < k; i++) { const sd = i % 2 ? 1 : -1, u = (t * 1.5 + (i * 0.618)) % 1, e = sd > 0 ? eR : eL; const w = ((i * 7) % 5 - 2) * 0.05;
      X.copy(e).addScaledVector(side, sd * (u * 1.5 + w * u) * s).addScaledVector(fwd, (0.05 + u * 0.55 + w) * s); X.y += (u * 1.9 - u * u * 4.2 + w * u) * s; S.setScalar((0.05 + 0.05 * (1 - u)) * s); M.compose(X, Q, S); im.setMatrixAt(i, M); }
    im.instanceMatrix.needsUpdate = true; };
  return im; }
// little falling hearts (Points)
export function heartFx(n = 24) { const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pm = new THREE.PointsMaterial({ map: heartTex(), color: '#ff4f86', size: 0.32, transparent: true, depthWrite: false, alphaTest: 0.2 }); const pts = new THREE.Points(geo, pm); pts.frustumCulled = false; const R = rng(12); const P = []; for (let i = 0; i < n; i++) P.push([R(), R(), R()]);
  pts.userData.update = (t, cx, cy, cz, r, amount, floor = 0) => { const k = Math.floor(n * clamp(amount)); geo.setDrawRange(0, k); pts.visible = k > 0; const H = Math.max(0.5, cy - floor);
    for (let i = 0; i < k; i++) { const [a, b, c] = P[i]; const fall = (t * 1.3 + c * H) % H; pos[i * 3] = cx + (a - 0.5) * r * 2 + Math.sin(t * 2 + i) * 0.12; pos[i * 3 + 1] = cy - fall; pos[i * 3 + 2] = cz + (b - 0.5) * r; }
    geo.attributes.position.needsUpdate = true; };
  return pts; }
// a lightning bolt between two points (zigzag of thin boxes + a glow)
export function boltFx() { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#fffbd6', fog: false }); const segs = [];
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1, 0.09), m); g.add(b); segs.push(b); }
  const gl = glowSpr('255,246,190', 3.5, 0.9); g.add(gl); g.visible = false;
  g.userData.set = (a, b, seed = 1, jag = 0.5) => { const R = rng(seed); const pts = [a.clone()]; for (let i = 1; i < 9; i++) { const p = a.clone().lerp(b, i / 9); p.x += (R() - 0.5) * jag * 2; p.z += (R() - 0.5) * jag; pts.push(p); } pts.push(b.clone());
    for (let i = 0; i < 9; i++) { const p = pts[i], q = pts[i + 1], d = q.clone().sub(p), L = d.length(); const s = segs[i]; s.position.copy(p).addScaledVector(d, 0.5); s.scale.set(1, L, 1);
      s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    gl.position.copy(b); };
  return g; }
// a tornado: stacked spinning rings that widen upwards, with bits of debris going round
export function tornado(s = 1) { const g = new THREE.Group(); const rings = []; const mt = new THREE.MeshStandardMaterial({ color: '#8e96a3', roughness: 1, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 9; i++) { const r = 0.16 + i * 0.13; const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07 + i * 0.022, 6, 18), mt); t.rotation.x = Math.PI / 2; t.position.y = i * 0.26; g.add(t); rings.push(t); }
  const deb = []; const dc = ['#ff5fa2', '#ffd54a', '#ffffff', '#5fb8ff']; for (let i = 0; i < 10; i++) { const d = mesh(box(0.14, 0.14, 0.14), mat(dc[i % 4])); g.add(d); deb.push(d); }
  g.scale.setScalar(s);
  g.userData.update = (t) => { rings.forEach((r, i) => { r.position.x = Math.sin(t * 5 + i * 0.5) * 0.06 * i; r.position.z = Math.cos(t * 4 + i * 0.6) * 0.04 * i; r.rotation.z = t * (8 - i * 0.4); });
    deb.forEach((d, i) => { const a = t * (5 + (i % 3)) + i * 0.63, h = 0.3 + (i % 5) * 0.42; const rr = 0.3 + h * 0.5; d.position.set(Math.cos(a) * rr, h, Math.sin(a) * rr); d.rotation.set(t * 7 + i, t * 5, 0); }); };
  return g; }

// ------------------------------------------------------------------ landmarks
function fountain() { const g = new THREE.Group(); const st = mat('#eef1f4'), st2 = mat('#d9dee6');
  const basin = mesh(new THREE.CylinderGeometry(3.3, 3.5, 0.9, 32, 1, true), st); basin.material = st; basin.position.y = 0.45; g.add(basin);
  const rim = mesh(new THREE.TorusGeometry(3.4, 0.18, 8, 40), st2); rim.rotation.x = Math.PI / 2; rim.position.y = 0.9; g.add(rim);
  const floor = mesh(new THREE.CircleGeometry(3.3, 32), mat('#c9b38a')); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.06; g.add(floor);
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.28, 32), new THREE.MeshStandardMaterial({ color: '#58b4f0', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.72; water.userData.keep = true; g.add(water);
  const col = mesh(cyl(0.35, 0.5, 2.6, 12), st); col.position.y = 1.3; g.add(col);
  const bowl = mesh(new THREE.SphereGeometry(1.2, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), st); bowl.position.y = 2.75; g.add(bowl);
  const jets = new THREE.Group(); jets.userData.keep = true; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const j = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.4, 6), new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.75, roughness: 0.1 }));
    j.position.set(Math.cos(a) * 0.9, 3.0, Math.sin(a) * 0.9); j.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); jets.add(j); }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.6, 6), new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.75, roughness: 0.1 })); top.position.y = 3.6; jets.add(top); g.add(jets);
  g.userData = { water, jets }; return g; }
function school() { const g = new THREE.Group(); const W = 26, H = 9, D = 12, F = D / 2; const brick = mat('#d0634a'), trim = mat('#fff7ec');
  const b = mesh(box(W, H, D), brick); b.position.y = H / 2; g.add(b);
  const cap = mesh(box(W + 0.6, 0.6, D + 0.6), trim); cap.position.y = H + 0.3; g.add(cap);
  const cen = mesh(box(8, H + 2.4, D + 0.6), brick); cen.position.y = (H + 2.4) / 2; g.add(cen); const cc = mesh(box(8.6, 0.6, D + 1.2), trim); cc.position.y = H + 2.7; g.add(cc);
  const ped = mesh(roofGeo(D + 1.2, 2.3, 8.8, 0.1), trim); ped.rotation.y = Math.PI / 2; ped.position.set(0, H + 3.0, 0); g.add(ped); const pd2 = mesh(roofGeo(0.12, 1.45, 5.6, 0), brick); pd2.rotation.y = Math.PI / 2; pd2.position.set(0, H + 3.3, F + 0.76); g.add(pd2);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 })); clk.position.set(0, H + 0.9, F + 0.34); g.add(clk);
  const rimc = mesh(new THREE.TorusGeometry(1.3, 0.12, 6, 32), mat('#2f3b4a')); rimc.position.set(0, H + 0.9, F + 0.36); g.add(rimc);
  for (const [l, a] of [[0.9, 0.5], [0.65, 2.1]]) { const hnd = mesh(box(0.1, l, 0.05), mat('#2f3b4a')); hnd.geometry.translate(0, l / 2, 0); hnd.position.set(0, H + 0.9, F + 0.4); hnd.rotation.z = -a; g.add(hnd); }
  const dr = mesh(rbox(3.0, 3.6, 0.25, 0.1), mat('#2f6fd6')); dr.position.set(0, 1.8, F + 0.2); g.add(dr);
  for (let i = 0; i < 3; i++) { const sp = mesh(box(7 - i * 0.8, 0.4, 1.2), mat('#e9e4da')); sp.position.set(0, 0.2 + i * 0.4 - 0.4 * 0 , F + 1.8 - i * 0.5); sp.scale.y = 1; g.add(sp); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.1), texMat(signTex('SCHOOL', '#2f6fd6', '#ffffff', 1024, 160, 112, '#ffffff'))); sg.position.set(0, 4.6, F + 0.33); g.add(sg);
  for (let fl = 0; fl < 2; fl++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (6.2 + i * 2.6), y = 2.6 + fl * 3.6;
    const fr = mesh(box(1.8, 2.2, 0.2), trim); fr.position.set(x, y, F + 0.06); g.add(fr); const gl = mesh(box(1.4, 1.8, 0.1), SEA.win); gl.position.set(x, y, F + 0.14); g.add(gl); }
  for (let fl = 0; fl < 2; fl++) for (const s of [-1, 1]) { const fr = mesh(box(1.8, 2.2, 0.2), trim); fr.position.set(s * 2.6, 2.6 + fl * 3.6 + (fl ? 0 : 3.6) * 0, F + 0.36); if (fl) { g.add(fr); const gl = mesh(box(1.4, 1.8, 0.1), SEA.win); gl.position.set(s * 2.6, 6.2, F + 0.44); g.add(gl); } }
  const fp = mesh(cyl(0.1, 0.12, 9, 8), mat('#d9dee6')); fp.position.set(9.5, 4.5, F + 3); g.add(fp);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshStandardMaterial({ map: signTex('FW', '#ffcf3a', '#2f6fd6', 256, 152, 96, '#ffcf3a'), side: THREE.DoubleSide, roughness: 0.8 })); flag.position.set(10.65, 8.3, F + 3); flag.userData.keep = true; g.add(flag);
  g.userData = { flag }; return g; }
function waterTower() { const g = new THREE.Group(); const lm = mat('#c9ced6');
  for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) { const l = mesh(cyl(0.2, 0.28, 11, 8), lm); l.position.set(x, 5.5, z); g.add(l); }
  for (const y of [3.5, 7.5]) for (const r of [0, Math.PI / 2]) { const br = mesh(box(4.6, 0.16, 0.16), lm); br.position.y = y; br.rotation.y = r; g.add(br); const br2 = br.clone(); br2.position.set(0, y, 0); g.add(br2); }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 4.4, 40, 1, false), [new THREE.MeshStandardMaterial({ map: ringTex('FAIRWEATHER', '#9ad0ff', '#ffffff'), roughness: 0.6 }), mat('#9ad0ff'), mat('#9ad0ff')]);
  tank.position.y = 13.2; tank.userData.keep = true; g.add(tank);
  const rf = mesh(cone(3.9, 2.0, 40), mat('#3f5a8a')); rf.position.y = 16.4; g.add(rf); const kb = mesh(sphere(0.35, 10, 8), mat('#3f5a8a')); kb.position.y = 17.5; g.add(kb);
  return g; }
function pier() { const g = new THREE.Group(); const wm = mat('#a8794a'), pm = mat('#7a5232');
  const deck = mesh(box(10, 0.3, 2.6), wm); deck.position.set(5, 0.55, 0); g.add(deck);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const p = mesh(cyl(0.16, 0.16, 3.4, 8), pm); p.position.set(0.4 + i * 1.9, -0.9, s * 1.2); g.add(p); }
  return g; }
function boat() { const g = new THREE.Group(); const hull = mesh(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#e2394c')); hull.scale.set(1.9, 0.6, 0.9); g.add(hull);
  const seat = mesh(box(0.4, 0.12, 1.4), mat('#a8794a')); seat.position.set(0, -0.15, 0); g.add(seat); return g; }
function doghouse() { const g = new THREE.Group(); const w = mesh(box(2.4, 1.8, 2.4), mat('#ff8a3d')); w.position.y = 0.9; g.add(w);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.0, 1.2, 4, 1), mat('#3f5a8a')); rf.rotation.y = Math.PI / 4; rf.position.y = 2.4; g.add(rf);
  const dr = mesh(rbox(1.0, 1.2, 0.1, 0.3), mat('#2a1a14')); dr.position.set(1.21, 0.62, 0); dr.rotation.y = Math.PI / 2; g.add(dr); return g; }
function hill(R, x, z, r, h) { const m = mesh(sphere(1, 22, 12), SEA.hill, { cast: false }); m.scale.set(r, h, r * (0.7 + R() * 0.4)); m.position.set(x, -0.2, z); return m; }

// ------------------------------------------------------------------ sets far away
function studioSet() { const g = new THREE.Group();
  const fl = mesh(box(30, 0.2, 24), mat('#24324a')); fl.position.y = -0.1; g.add(fl);
  const wall = mesh(box(30, 14, 0.4), mat('#1a2438')); wall.position.set(0, 7, -4.2); g.add(wall);
  const map = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 6.6), texMat(mapTex())); map.position.set(0, 4.8, -3.86); g.add(map);
  const fr = mesh(rbox(11.1, 7.2, 0.2, 0.1), mat('#e9eef5')); fr.position.set(0, 4.8, -4.05); g.add(fr);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.3), texMat(signTex('WEATHER', '#ffcf3a', '#1a2438', 1024, 166, 120, '#ffffff'))); sg.position.set(0, 9.0, -3.95); g.add(sg);
  for (const s of [-1, 1]) { const st = mesh(cyl(0.06, 0.06, 5, 6), mat('#2b2b33')); st.position.set(s * 8, 2.5, 3); g.add(st); const lt = mesh(cyl(0.5, 0.7, 0.9, 12), mat('#2b2b33')); lt.position.set(s * 8, 5.2, 3); lt.rotation.x = -0.6; g.add(lt);
    const gls = glowSpr('255,240,200', 2.4, 0.6); gls.position.set(s * 8, 5.2, 3.5); g.add(gls); }
  return g; }
function roomSet() { const g = new THREE.Group(); const wl = mat('#ffe2a8');
  const fl = mesh(box(18, 0.2, 14), mat('#b98352')); fl.position.y = -0.1; g.add(fl);
  for (let i = 0; i < 9; i++) { const ln = mesh(box(0.04, 0.02, 14), mat('#9a6a3e')); ln.position.set(-8 + i * 2, 0.01, 0); g.add(ln); }
  const back = new THREE.Group(); g.add(back); const bw = mesh(box(18, 9, 0.3), wl); bw.position.set(0, 4.5, -5); back.add(bw);
  for (const s of [-1, 1]) { const sd = mesh(box(0.3, 9, 14), wl); sd.position.set(s * 9, 4.5, 2); g.add(sd); }
  const wf = mesh(rbox(5.2, 3.4, 0.3, 0.08), mat('#ffffff')); wf.position.set(3.6, 4.8, -4.8); back.add(wf);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.8), new THREE.MeshBasicMaterial({ color: '#8fd0ff' })); sky.position.set(3.6, 4.8, -4.62); back.add(sky);
  const mu = mesh(box(0.12, 2.8, 0.1), mat('#ffffff')); mu.position.set(3.6, 4.8, -4.58); back.add(mu);
  const rug = mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.04, 32), mat('#6fb3e0')); rug.scale.z = 0.6; rug.position.set(0, 0.02, 0.6); g.add(rug);
  const couch = new THREE.Group(); g.add(couch); const cm = mat('#e2394c'); const seat = mesh(rbox(5.4, 0.9, 2.2, 0.3), cm); seat.position.set(-0.8, 0.95, -3.3); couch.add(seat);
  const bk = mesh(rbox(5.4, 1.8, 0.7, 0.3), cm); bk.position.set(-0.8, 1.9, -4.2); couch.add(bk);
  for (const s of [-1, 1]) { const ar = mesh(rbox(0.7, 1.5, 2.2, 0.3), cm); ar.position.set(-0.8 + s * 2.95, 1.25, -3.3); couch.add(ar); }
  const tvG = new THREE.Group(); g.add(tvG); const tvs = mesh(box(3.4, 1.4, 1.2), mat('#7a5232')); tvs.position.set(-0.8, 0.7, 3.6); tvG.add(tvs);
  const tv = mesh(rbox(4.0, 2.5, 0.25, 0.08), mat('#1d1d1d')); tv.position.set(-0.8, 2.75, 3.7); tvG.add(tv);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.2), new THREE.MeshBasicMaterial({ map: movieTex() })); scr.position.set(-0.8, 2.75, 3.56); scr.rotation.y = Math.PI; tvG.add(scr);
  const lampG = new THREE.Group(); g.add(lampG); const lamp = mesh(cyl(0.06, 0.06, 3.2, 6), mat('#2b2b33')); lamp.position.set(-4.6, 1.6, -3.8); lampG.add(lamp); const sh = mesh(cyl(0.45, 0.75, 0.8, 14), mat('#fff3c4')); sh.position.set(-4.6, 3.3, -3.8); lampG.add(sh);
  const plant = mesh(cyl(0.45, 0.35, 0.8, 10), mat('#c46a3a')); plant.position.set(5.6, 0.4, -3.8); g.add(plant); for (let i = 0; i < 5; i++) { const lf = mesh(sphere(0.55, 10, 8), mat('#4fb04a')); lf.position.set(5.6 + Math.cos(i) * 0.35, 1.3 + i * 0.18, -3.8 + Math.sin(i) * 0.3); g.add(lf); }
  const bed = mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.35, 20), mat('#7a5ce0')); bed.position.set(3.6, 0.18, -2.6); g.add(bed);
  const front = mesh(box(18, 9, 0.3), mat('#f4d79a')); front.position.set(0, 4.5, 5.2); front.visible = false; g.add(front);
  g.userData = { back, scr, couch, tv: tvG, lampG, front }; return g; }


// the inside of the school bus: seats on both sides of the aisle, full-width bench at the back, windows, an exit sign
export const BUSROWS = [0.6, -2.2, -5.0], BUSBACK = -7.6, BUSX = 1.75;
function busSet() { const g = new THREE.Group(); const ym = mat('#f7c31b', { roughness: 0.6 }), fm = mat('#6b7280'), sm = mat('#2f6fd6', { roughness: 0.7 }), sd = mat('#2559ad', { roughness: 0.7 });
  const fl = mesh(box(6.6, 0.2, 22), fm); fl.position.set(0, -0.1, 1); g.add(fl); const ai = mesh(box(1.0, 0.02, 22), mat('#4b5563')); ai.position.set(0, 0.01, 1); g.add(ai);
  const bk = mesh(box(6.6, 7.4, 0.3), ym); bk.position.set(0, 3.7, -9); g.add(bk); const bw = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.9), new THREE.MeshBasicMaterial({ color: '#a9dcff' })); bw.position.set(0, 4.9, -8.82); g.add(bw);
  const ce = mesh(box(6.6, 0.2, 22), mat('#fff4d0')); ce.position.set(0, 7.4, 1); g.add(ce);
  const ex = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.5), texMat(signTex('EXIT', '#e2394c', '#ffffff', 512, 150, 110, '#ffffff'))); ex.position.set(0, 6.4, -8.8); g.add(ex);
  for (const s of [-1, 1]) { const lo = mesh(box(0.2, 3.4, 22), ym); lo.position.set(s * 3.3, 1.7, 1); g.add(lo); const up = mesh(box(0.2, 1.5, 22), ym); up.position.set(s * 3.3, 6.65, 1); g.add(up);
    for (let i = 0; i < 8; i++) { const p = mesh(box(0.2, 2.6, 0.35), ym); p.position.set(s * 3.3, 4.7, -9 + i * 2.8); g.add(p); }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.6), new THREE.MeshBasicMaterial({ color: '#bfe6ff' })); gl.rotation.y = -s * Math.PI / 2; gl.position.set(s * 3.38, 4.65, 1); g.add(gl);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(22, 0.8), new THREE.MeshBasicMaterial({ color: '#8fd07a' })); gr.rotation.y = -s * Math.PI / 2; gr.position.set(s * 3.36, 3.7, 1); g.add(gr);
    for (const z of BUSROWS) { const st = mesh(rbox(2.2, 0.45, 1.5, 0.15), sm); st.position.set(s * BUSX, 1.0, z); g.add(st); const b = mesh(rbox(2.2, 1.9, 0.4, 0.15), sd); b.position.set(s * BUSX, 2.0, z - 0.85); g.add(b);
      const lg = mesh(box(1.8, 0.8, 0.9), mat('#3b3f4a')); lg.position.set(s * BUSX, 0.4, z); g.add(lg); } }
  const st = mesh(rbox(6.0, 0.45, 1.6, 0.15), sm); st.position.set(0, 1.0, BUSBACK); g.add(st); const b = mesh(rbox(6.0, 1.9, 0.4, 0.15), sd); b.position.set(0, 2.0, BUSBACK - 0.9); g.add(b); const lg = mesh(box(5.6, 0.8, 1.0), mat('#3b3f4a')); lg.position.set(0, 0.4, BUSBACK); g.add(lg);
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); return g; }

// ------------------------------------------------------------------ props
export function broccoli(s = 1) { const g = new THREE.Group(); const st = mesh(cyl(0.34, 0.24, 1.0, 10), mat('#a8d46a')); st.position.y = 0.5; g.add(st); const R = rng(8); const gm = [mat('#3f9a3c'), mat('#4fb04a'), mat('#2f7f34')];
  for (let i = 0; i < 16; i++) { const a = i * 2.39, r = Math.sqrt(i / 16) * 0.78; const b = mesh(sphere(0.34 + R() * 0.12, 9, 7), gm[i % 3]); b.position.set(Math.cos(a) * r, 1.35 - r * r * 0.5 + R() * 0.12, Math.sin(a) * r); g.add(b); }
  for (const a of [0.6, 2.7, 4.6]) { const br = mesh(cyl(0.12, 0.14, 0.6, 7), mat('#a8d46a')); br.position.set(Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3); br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(br); } g.scale.setScalar(s); return g; }
export function cloche() { const g = new THREE.Group(); const m = mat('#dfe5ee', { metalness: 0.75, roughness: 0.25 }); const d = mesh(new THREE.SphereGeometry(1.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); d.scale.y = 1.25; g.add(d); const k = mesh(sphere(0.16, 10, 8), m); k.position.y = 1.55; g.add(k);
  const r = mesh(torus(1.15, 0.07, 6, 28), m); r.rotation.x = Math.PI / 2; g.add(r); return g; }
export function dinnerTable(w = 5.4) { const g = new THREE.Group(); const ck = tex('gingham', () => canvasTex(256, 256, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(226,57,76,0.55)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 32, 256); x.fillRect(0, i * 64, 256, 32); } }, { repeat: [3, 1.4] }));
  const top = mesh(rbox(w, 0.2, 2.8, 0.06), texMat(ck)); top.position.y = 2.6; g.add(top); const fr = mesh(box(w - 0.02, 0.9, 0.06), texMat(ck)); fr.position.set(0, 2.15, 1.4); g.add(fr);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = mesh(cyl(0.12, 0.12, 2.5, 8), mat('#8a5a3c')); l.position.set(a * (w / 2 - 0.4), 1.25, b * 1.1); g.add(l); } return g; }
export function podium(text = 'MAYOR') { const g = new THREE.Group(); const b = mesh(rbox(3.0, 3.0, 1.3, 0.12), mat('#7a4a2b')); b.position.y = 1.5; g.add(b); const t = mesh(rbox(3.4, 0.25, 1.7, 0.08), mat('#5c351d')); t.position.y = 3.1; g.add(t);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.8), texMat(signTex(text, '#2f6fd6', '#ffffff', 512, 164, 100, '#ffd54a'))); s.position.set(0, 1.9, 0.67); g.add(s);
  for (const x of [-0.35, 0.35]) { const m = mesh(cyl(0.035, 0.035, 0.8, 6), mat('#2b2b33')); m.position.set(x, 3.5, 0.45); m.rotation.x = -0.3; g.add(m); const h = mesh(sphere(0.12, 8, 6), mat('#1d1d1d')); h.position.set(x, 3.9, 0.33); g.add(h); } return g; }
export function bucket(col = '#9aa6b5', s = 1) { const g = new THREE.Group(); const m = mat(col, { metalness: 0.4, roughness: 0.4, side: THREE.DoubleSide }); const b = mesh(new THREE.CylinderGeometry(0.62, 0.46, 0.95, 18, 1, true), m); b.position.y = 0.48; g.add(b); const f = mesh(new THREE.CircleGeometry(0.46, 18), m); f.rotation.x = -Math.PI / 2; f.position.y = 0.03; g.add(f);
  const r = mesh(torus(0.62, 0.05, 6, 22), m); r.rotation.x = Math.PI / 2; r.position.y = 0.95; g.add(r);
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.58, 18), new THREE.MeshStandardMaterial({ color: '#5fb8f5', roughness: 0.12 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.8; w.visible = false; g.add(w); g.userData.water = w; g.scale.setScalar(s); return g; }
export function fishPal(col = '#ff8a3d', s = 1, hat = '#7a4a2b') { const g = new THREE.Group(); const b = mesh(sphere(0.75, 18, 12), mat(col)); b.scale.set(1.15, 1, 0.62); b.position.y = 1.25; g.add(b);
  const tl = mesh(cone(0.55, 0.8, 4), mat(col)); tl.scale.z = 0.35; tl.rotation.z = -Math.PI / 2; tl.position.set(-1.15, 1.3, 0); g.add(tl); const fn = mesh(cone(0.35, 0.6, 4), mat(col)); fn.scale.z = 0.3; fn.position.set(-0.1, 2.05, 0); g.add(fn);
  const bl = mesh(sphere(0.5, 14, 10), mat('#fff3d6')); bl.scale.set(1, 0.8, 0.9); bl.position.set(0.25, 1.05, 0); bl.scale.z = 1.0; bl.position.z = 0; g.add(bl);
  for (const z of [-1, 1]) { const e = mesh(sphere(0.2, 12, 8), mat('#ffffff')); e.position.set(0.55, 1.5, z * 0.32); g.add(e); const p = mesh(sphere(0.1, 8, 6), mat('#1d1d1d')); p.position.set(0.68, 1.52, z * 0.42); g.add(p); }
  const mo = mesh(torus(0.13, 0.05, 6, 12), mat('#c4502a')); mo.rotation.y = Math.PI / 2; mo.position.set(0.88, 1.12, 0); g.add(mo);
  for (const z of [-0.25, 0.25]) { const l = mesh(cyl(0.07, 0.07, 0.6, 6), mat('#ffb347')); l.position.set(0.05, 0.35, z); g.add(l); const f = mesh(rbox(0.4, 0.12, 0.24, 0.05), mat('#ffb347')); f.position.set(0.15, 0.06, z); g.add(f); }
  if (hat) { const hb = mesh(cyl(0.55, 0.55, 0.06, 18), mat(hat)); hb.position.set(0.3, 1.98, 0); hb.rotation.z = -0.15; g.add(hb); const ht = mesh(cyl(0.3, 0.34, 0.4, 16), mat(hat)); ht.position.set(0.33, 2.18, 0); ht.rotation.z = -0.15; g.add(ht); }
  const sc = new THREE.Group(); const sb = mesh(rbox(0.85, 0.62, 0.3, 0.06), mat('#a86a3a')); sc.add(sb); const sh = mesh(torus(0.16, 0.04, 6, 12, Math.PI), mat('#5a3a22')); sh.position.y = 0.32; sc.add(sh); for (const x of [-0.25, 0.25]) { const st = mesh(box(0.08, 0.64, 0.32), mat('#5a3a22')); st.position.x = x; sc.add(st); } sc.position.set(0.35, 0.72, 0.72); g.add(sc);
  g.userData.bag = sc; g.scale.setScalar(s); return g; }
export function leafBlower() { const g = new THREE.Group(); const b = mesh(rbox(0.7, 0.75, 1.1, 0.2), mat('#e2394c')); g.add(b); const t = mesh(cyl(0.16, 0.24, 2.2, 12), mat('#2b2b33')); t.rotation.x = Math.PI / 2; t.position.set(0, -0.05, 1.5); g.add(t); const h = mesh(torus(0.28, 0.07, 6, 14, Math.PI), mat('#2b2b33')); h.rotation.y = Math.PI / 2; h.position.set(0, 0.38, -0.05); g.add(h); return g; }
// the trunk Huss tries to squeeze the cloud into (lid pivots at the back)
export function trunk() { const g = new THREE.Group(); const m = mat('#a86a3a'), d = mat('#6b3f1f'), y = mat('#ffd54a', { metalness: 0.4, roughness: 0.35 }); const b = mesh(rbox(3.4, 1.2, 2.2, 0.12), m); b.position.y = 0.6; g.add(b);
  for (const x of [-1.2, 1.2]) { const s = mesh(box(0.3, 1.24, 2.26), d); s.position.set(x, 0.6, 0); g.add(s); }
  const lid = new THREE.Group(); lid.position.set(0, 1.2, -1.1); g.add(lid); const l = mesh(rbox(3.5, 0.45, 2.3, 0.15), m); l.position.set(0, 0.22, 1.1); lid.add(l); for (const x of [-1.2, 1.2]) { const s = mesh(box(0.3, 0.49, 2.36), d); s.position.set(x, 0.22, 1.1); lid.add(s); }
  const k = mesh(box(0.5, 0.5, 0.1), y); k.position.set(0, 0.05, 2.28); lid.add(k);
  const cm = smat('#59636f', { roughness: 0.95 }); const pf = []; for (let i = 0; i < 9; i++) { const p = mesh(sphere(0.42, 12, 9), cm); const a = i / 8; p.position.set(-1.6 + a * 3.2, 1.25, 1.1); g.add(p); pf.push(p); } for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const p = mesh(sphere(0.4, 12, 9), cm); p.position.set(s * 1.75, 1.25, -0.4 + i * 0.8); g.add(p); pf.push(p); }
  g.userData = { lid, pf }; return g; }
// photo-day backdrop with a banner
export function backdrop() { const g = new THREE.Group(); const tx = tex('bdrop', () => canvasTex(256, 256, (x) => { const gr = x.createRadialGradient(128, 110, 10, 128, 128, 180); gr.addColorStop(0, '#8fb6ff'); gr.addColorStop(1, '#3a55b8'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const R = rng(3); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(255,255,255,${R() * 0.08})`; x.beginPath(); x.arc(R() * 256, R() * 256, 6 + R() * 20, 0, 7); x.fill(); } }));
  const b = mesh(new THREE.PlaneGeometry(5.6, 5.6), texMat(tx)); b.position.set(0, 2.9, 0); g.add(b); for (const s of [-1, 1]) { const p = mesh(cyl(0.08, 0.08, 7.2, 8), mat('#2b2b33')); p.position.set(s * 2.9, 3.6, 0); g.add(p); } const r = mesh(cyl(0.08, 0.08, 6, 8), mat('#2b2b33')); r.rotation.z = Math.PI / 2; r.position.y = 5.75; g.add(r);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.3), texMat(signTex('PICTURE DAY', '#ff5fa2', '#ffffff', 1024, 230, 140, '#ffffff'), { side: THREE.DoubleSide })); s.position.set(0, 6.7, 0.05); g.add(s); return g; }
export function stool(h = 1.0) { const g = new THREE.Group(); const t = mesh(cyl(0.7, 0.7, 0.18, 18), mat('#e2394c')); t.position.y = h; g.add(t); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.78; const l = mesh(cyl(0.06, 0.06, h, 6), mat('#2b2b33')); l.position.set(Math.cos(a) * 0.45, h / 2, Math.sin(a) * 0.45); g.add(l); } return g; }
// a tall flower that can wilt: userData.set(k) 0 fresh .. 1 dead
export function wiltFlower(col = '#ff5fa2', h = 1.6, s = 1) { const g = new THREE.Group(); const sm = smat('#3f9a40'), pm = smat(col), cm = smat('#ffd54a'); const c0 = new THREE.Color(col), br = new THREE.Color('#8a6a3e'), gr = new THREE.Color('#3f9a40'), ye = new THREE.Color('#ffd54a');
  const segs = []; let par = g; for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.position.y = i ? h / 4 : 0; par.add(p); const m = mesh(new THREE.CylinderGeometry(0.06, 0.07, h / 4, 6), sm); m.position.y = h / 8; p.add(m); segs.push(p); par = p; }
  const hd = new THREE.Group(); hd.position.y = h / 4; par.add(hd); hd.rotation.x = 0.9; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const pt = mesh(sphere(0.24, 10, 7), pm); pt.scale.set(1, 0.4, 0.8); pt.position.set(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32); hd.add(pt); } const ct = mesh(sphere(0.2, 10, 8), cm); ct.position.y = 0.06; hd.add(ct);
  const lf = mesh(sphere(0.3, 8, 6), sm); lf.scale.set(1.2, 0.25, 0.5); lf.position.set(0.3, h * 0.12, 0); segs[1].add(lf);
  g.scale.setScalar(s); g.userData.set = (k, sd = 1) => { k = clamp(k); segs.forEach((p, i) => { p.rotation.z = sd * k * (0.12 + i * 0.28); p.rotation.x = k * 0.1 * i; }); pm.color.copy(c0).lerp(br, k); sm.color.copy(gr).lerp(br, k); cm.color.copy(ye).lerp(br, k * 0.8); hd.scale.setScalar(1 - k * 0.3); }; g.userData.set(0); return g; }
// a big rainbow arc (faces +z)
export function rainbowArc(r = 60) { const g = new THREE.Group(); ['#ff4d4d', '#ff9f2e', '#ffe14a', '#5fd36b', '#4fa8ff', '#9b6bff'].forEach((c, i) => { const w = r * 0.035; const m = new THREE.Mesh(new THREE.RingGeometry(r - (i + 1) * w, r - i * w, 80, 1, 0, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75, depthWrite: false, fog: false, side: THREE.DoubleSide })); g.add(m); }); return g; }
export function homework() { const g = new THREE.Group(); const R = rng(14); const cs = ['#ffffff', '#fff4d6', '#e8f0ff']; for (let i = 0; i < 46; i++) { const p = mesh(box(1.5, 0.14, 1.9), mat(cs[i % 3])); p.position.set((R() - 0.5) * 0.25 + Math.sin(i * 0.25) * 0.12, 0.07 + i * 0.145, (R() - 0.5) * 0.2); p.rotation.y = (R() - 0.5) * 0.4; g.add(p); }
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), texMat(signTex('MATH', '#e2394c', '#ffffff', 256, 144, 92, '#ffffff'))); s.position.set(0, 2.6, 1.34); s.rotation.z = -0.06; g.add(s); return g; }
export function socksGift() { const g = new THREE.Group(); const b = mesh(rbox(2.6, 1.3, 2.0, 0.08), mat('#e2394c')); b.position.y = 0.65; g.add(b); const r = mesh(box(0.4, 1.34, 2.04), mat('#ffd54a')); r.position.y = 0.65; g.add(r); const ins = mesh(box(2.3, 0.05, 1.7), mat('#7a1f2b')); ins.position.y = 1.3; g.add(ins);
  const sk = new THREE.Group(); const gm = mat('#8b93a0'), g2 = mat('#6b7280'); for (const s of [-1, 1]) { const l = mesh(rbox(0.55, 1.5, 0.42, 0.18), gm); l.position.set(s * 0.42, 0.9, 0); sk.add(l); const f = mesh(rbox(0.55, 0.5, 1.05, 0.2), gm); f.position.set(s * 0.42, 0.25, 0.3); sk.add(f); const c = mesh(rbox(0.6, 0.3, 0.48, 0.12), g2); c.position.set(s * 0.42, 1.6, 0); sk.add(c); const tt = mesh(rbox(0.56, 0.52, 0.3, 0.14), g2); tt.position.set(s * 0.42, 0.25, 0.76); sk.add(tt); } sk.position.y = 1.0; g.add(sk);
  const ld = mesh(rbox(2.75, 0.4, 2.15, 0.08), mat('#e2394c')); ld.position.set(0, 1.5, 0); g.add(ld); const bw = mesh(torus(0.28, 0.1, 6, 14), mat('#ffd54a')); bw.position.y = 0.35; ld.add(bw);
  g.userData = { sk, lid: ld }; return g; }

// ------------------------------------------------------------------ the world
export function stormWorld(E) { const root = new THREE.Group(); E.scene.add(root); const st = new THREE.Group(); root.add(st); const R = rng(26);
  const gnd = mesh(new THREE.PlaneGeometry(900, 900), SEA.ground, { cast: false }); gnd.rotation.x = -Math.PI / 2; st.add(gnd);
  const plaza = mesh(new THREE.CircleGeometry(11, 48), SEA.path, { cast: false }); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; st.add(plaza);
  const ring = mesh(new THREE.RingGeometry(11, 11.5, 48), mat('#d9c9a0'), { cast: false }); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; st.add(ring);
  for (const [x, z, w, d] of [[0, -18.5, 4, 15], [-16.5, 3, 11, 3.6], [17, 4, 12, 3.6]]) { const p = mesh(new THREE.PlaneGeometry(w, d), SEA.path, { cast: false }); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.021, z); st.add(p); }
  const road = mesh(new THREE.PlaneGeometry(400, 8), SEA.road, { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.025, FW.ROAD); st.add(road);
  for (const s of [-1, 1]) { const sw = mesh(box(400, 0.22, 2.2), mat('#d9dee6'), { cast: false }); sw.position.set(0, 0.11, FW.ROAD + s * 5.1); st.add(sw); }
  for (let i = -20; i <= 20; i++) { const dl = mesh(new THREE.PlaneGeometry(2.2, 0.25), mat('#ffd54a'), { cast: false }); dl.rotation.x = -Math.PI / 2; dl.position.set(i * 5, 0.03, FW.ROAD); st.add(dl); }
  // plaza: fountain, benches, lamps, flower beds
  const fo = fountain(); root.add(fo);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.52; const bn = parkBench(3.4); bn.position.set(Math.cos(a) * 8.2, 0, Math.sin(a) * 8.2); bn.rotation.y = -a - Math.PI / 2; st.add(bn); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; const lp = lampPost(5.6); lp.position.set(Math.cos(a) * 11.8, 0, Math.sin(a) * 11.8); st.add(lp); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const fb = flowerBed(R, 14, 3.4, 1.4); fb.position.set(Math.cos(a) * 5.6, 0, Math.sin(a) * 5.6); fb.rotation.y = -a; st.add(fb); }
  // the school (north), the water tower, cottages, Huss's house, the doghouse
  const sc = school(); sc.position.copy(FW.SCHOOL); st.add(sc);
  const wt = waterTower(); wt.position.copy(FW.TOWER); st.add(wt);
  const cols = [['#ffd9e6', '#7a3b2c', '#2f6fd6'], ['#fff1c4', '#3f7d5a', '#e2394c'], ['#d4f0e0', '#7a3b2c', '#7a5ce0'], ['#ffe2c8', '#3f5a8a', '#2fb5a3'], ['#e8dcff', '#7a3b2c', '#ff8a3d']];
  [[-18, -20, 0.75], [18, -20, -0.75], [-21, -8, 1.3], [22, -9, -1.2], [-14, 17, 2.6], [14, 17, -2.6], [-34, 18, 1.6], [26, -24, -0.6]].forEach(([x, z, ry], i) => {
    const [w, r, d] = cols[i % 5]; const c = cottage({ wall: w, roof: r, door: d, w: 9.5, d: 8, h: 5.6, rise: 3, seed: 40 + i }); c.position.set(x, 0, z); c.rotation.y = ry; st.add(c); });
  const hs = cottage({ wall: '#9ad0ff', roof: '#3f5a8a', door: '#ff8a3d', w: 10.5, d: 9, h: 6.0, rise: 3.2, seed: 7 }); hs.position.copy(FW.HOUSE); hs.rotation.y = Math.PI / 2; root.add(hs);
  const pr = mesh(box(3.2, 0.4, 7.0), mat('#c99a6a')); pr.position.set(FW.HOUSE.x + 5.9, 0.2, FW.HOUSE.z - 2.1); st.add(pr);
  const mb = new THREE.Group(); const mpo = mesh(cyl(0.08, 0.08, 1.4, 6), mat('#7a5232')); mpo.position.y = 0.7; mb.add(mpo); const mbx = mesh(rbox(0.5, 0.5, 0.9, 0.2), mat('#2f6fd6')); mbx.position.y = 1.55; mb.add(mbx); mb.position.set(-17.5, 0, -1.2); st.add(mb);
  const dh = doghouse(); dh.position.copy(FW.DOGHOUSE); st.add(dh);
  // the lake: mud bed always there, water disc on top (FW handles shrink it), sandy shore, pier, boat
  const bed = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ map: mudTex(), roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.scale.set(15, 12, 1); bed.position.set(FW.LAKE.x, 0.03, FW.LAKE.z); st.add(bed);
  const shore = new THREE.Mesh(new THREE.RingGeometry(1, 1.12, 48), mat('#ecd9a6')); shore.rotation.x = -Math.PI / 2; shore.scale.set(15, 12, 1); shore.position.set(FW.LAKE.x, 0.035, FW.LAKE.z); st.add(shore);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: '#4aa6ea', roughness: 0.12, metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.scale.set(15, 12, 1); water.position.set(FW.LAKE.x, 0.06, FW.LAKE.z); root.add(water);
  const pi = pier(); pi.position.copy(FW.PIER); st.add(pi);
  const bt = boat(); bt.position.set(FW.LAKE.x + 3, 0.3, FW.LAKE.z + 4); root.add(bt);
  // trees, hills
  for (const [x, z, s] of [[-12, -14, 1.0], [12, -14, 0.95], [-8, 15, 0.9], [9, 15, 1.0], [-30, -10, 1.1], [-31, 16, 1.0], [28, -12, 1.0], [30, 26, 0.9], [52, -6, 1.2], [54, 18, 1.1], [-44, -2, 1.2], [-10, -44, 1.1], [14, -46, 1.2], [-24, -38, 1.0], [40, -30, 1.1], [-46, 30, 1.2], [8, 40, 1.1], [-8, 42, 1.0], [24, 40, 1.2], [-26, 40, 1.1]]) {
    const t = sTree(s, Math.floor(x * 7 + z), { n: 6 }); t.position.set(x, 0, z); t.rotation.y = R() * 6; st.add(t); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; st.add(hill(R, Math.cos(a) * (150 + R() * 40), Math.sin(a) * (150 + R() * 40), 40 + R() * 30, 14 + R() * 12)); }
  st.add(litter(R, 260, 70, 70, 0.04));
  bake(st);
  // the far sets (not baked: they are small)
  const studio = studioSet(); studio.position.copy(FW.STUDIO); studio.position.y = 0.06; root.add(studio);
  const room = roomSet(); room.position.copy(FW.ROOM); room.position.y = 0.06; root.add(room);
  const busIn = busSet(); busIn.position.copy(FW.BUS); busIn.position.y = 0.06; root.add(busIn);
  // sky, sun
  const dome = skyDome(); E.scene.add(dome);
  const sun = glowSpr('255,236,170', 60, 0.85); sun.position.set(-160, 140, -260); E.scene.add(sun);
  const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex(), transparent: true, depthWrite: false, fog: false })); sunCore.scale.setScalar(26); sunCore.position.copy(sun.position); E.scene.add(sunCore);
  return { root, fountain: fo, water, bed, boat: bt, house: hs, studio, room, busIn, dome, sun, sunCore, school: sc }; }
