// Detailed, reusable set pieces for the sharper look: rounded lofts, key caps and key-cap words, cottages, pines, screens, soft bokeh lights.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, texMat, canvasTex, roundRect, rng, clamp, lerp, easeOut, easeInOut, backOut } from './lib.js';
import { bake } from './world_whisper.js';
import { glowSpr } from './world_dino.js';

const PI = Math.PI, _g = new Map(), memo = (k, f) => { if (!_g.has(k)) _g.set(k, f()); return _g.get(k); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const FT = (px, w = 900) => `${w} ${px}px "TikTok Sans", "Rubik", sans-serif`;
export const at = (m, x, y, z, p) => { m.position.set(x, y, z); p.add(m); return m; };
export const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.7 }, o));

// ------------------------------------------------------------------ loft: stacked rounded rectangles, rings = [[inset, y], ...]
export function loft(w, d, rings, r, seg = 5) {
  const pos = [], uv = [], idx = [], n = 4 * (seg + 1);
  const put = (x, y, z) => { pos.push(x, y, z); uv.push(x / w + 0.5, 0.5 - z / d); };
  for (const [ins, y] of rings) { const hw = w / 2 - ins, hd = d / 2 - ins, rr = Math.max(0.004, Math.min(r - ins * 0.35, hw, hd));
    for (let c = 0; c < 4; c++) { const cx = (c === 0 || c === 3 ? 1 : -1) * (hw - rr), cz = (c < 2 ? 1 : -1) * (hd - rr); for (let i = 0; i <= seg; i++) { const a = (c + i / seg) * PI / 2; put(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr); } } }
  for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j < n; j++) { const j1 = (j + 1) % n, a = k * n + j, b = k * n + j1, c = a + n, e = b + n; idx.push(a, c, b, b, c, e); }
  const top = rings.length - 1; put(0, rings[top][1], 0); const m = pos.length / 3 - 1; for (let j = 0; j < n; j++) idx.push(m, top * n + (j + 1) % n, top * n + j);
  const b0 = pos.length / 3; for (let j = 0; j < n; j++) { pos.push(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]); uv.push(0.02, 0.02); } pos.push(0, rings[0][1], 0); uv.push(0.02, 0.02); for (let j = 0; j < n; j++) idx.push(b0 + n, b0 + j, b0 + (j + 1) % n);   // underside
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// key cap, bottom at y = 0: leaning sides, soft edge, slightly hollow top
export const capGeo = (w, d, h, { r = 0.11 * Math.min(w, d), taper = 0.085 * Math.min(w, d), round = 0.07 * Math.min(w, d), dish = 0.022 * Math.min(w, d), seg = 5 } = {}) => memo(`cap${w},${d},${h},${r},${taper},${round},${seg}`, () => {
  const R = [[0, 0], [taper * 0.06, h * 0.05], [taper * 0.5, h * 0.5], [taper * 0.94, h - round]]; for (let i = 1; i <= 5; i++) { const a = i / 5 * PI / 2; R.push([taper * 0.94 + round * (1 - Math.cos(a)), h - round + round * Math.sin(a)]); }
  const e = taper * 0.94 + round, q = Math.min(w, d) / 2 - e; R.push([e + q * 0.18, h - dish * 0.35], [e + q * 0.5, h - dish * 0.85], [e + q * 0.86, h - dish]); return loft(w, d, R, r, seg); });

// block digits that mirror each other: a 3 turned upside down is exactly this E
const glyph3E = (x, ch, cx, cy, h) => { const w = h * 0.66, t = h * 0.235, s = ch === 'E' ? 1 : -1, X = cx - w / 2, Y = cy - h / 2, r = h * 0.05; const bar = (a, b, c, d) => { roundRect(x, a, b, c, d, r); x.fill(); };
  bar(s > 0 ? X : X + w - t * 1.12, Y, t * 1.12, h); bar(X, Y, w, t); bar(X, Y + h - t, w, t); bar(s > 0 ? X : X + w * 0.12, cy - t / 2, w * 0.88, t); };
export const legend = (x, text, cx, cy, size, color = '#ffffff') => { x.fillStyle = color; if (text === 'E' || text === '3') { glyph3E(x, text, cx, cy, size * 0.74); return; } x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = FT(size); x.fillText(text, cx, cy + size * 0.365); };
// materials: the picture covers the whole cap, so the sides take the edge colour; the legend also glows
export const capMat = (text, color, { w = 1, d = 1, size = 0.62, ink = '#ffffff', glow = 0.55, px = 256, rough = 0.42 } = {}) => memo(`cm${text},${color},${w},${d},${size},${ink},${glow},${px}`, () => {
  const W = Math.round(px * w), H = Math.round(px * d); const draw = (bg, fg) => canvasTex(W, H, (x) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); legend(x, text, W / 2, H / 2, H * size, fg); });
  return std({ map: draw(color, ink), roughness: rough, emissive: '#ffffff', emissiveMap: draw('#000000', ink), emissiveIntensity: glow }); });

// ------------------------------------------------------------------ words made of key caps; the E is always green
export const ECOL = '#19c45a', WCOL = ['#5a6cff', '#ff5f9a', '#ff9f1f', '#8a5cff', '#12b5a6', '#ff6a45'];
export const letterCap = (ch, s = 2, color = null, i = 0, glow = 0.4) => mesh(capGeo(s, s, s * 0.42, { taper: s * 0.07, round: s * 0.09, r: s * 0.17 }), capMat(ch, color || (ch === 'E' ? ECOL : WCOL[i % WCOL.length]), { glow, size: 0.74 }));
// faces +z, centred at the origin. set(t): t < 0 complete; t >= 0 seconds since the E left. back(t): the E returns.
export function capWord(word, { s = 2, gap = 0.1, only = null, gone = 'E', color = null, ecol = null } = {}) {
  const g = new THREE.Group(), L = [...word].map((ch, i) => { if (ch === ' ') return { ch, w: s * 0.55 }; const p = new THREE.Group(), m = letterCap(ch, s, ch === 'E' && ecol ? ecol : color, i); m.rotation.x = PI / 2; m.position.z = -s * 0.2; p.add(m); g.add(p); return { ch, w: s * (1 + gap), p, e: ch === gone && (!only || only.includes(i)) }; });
  const lay = (open, fly) => { let W = 0; for (const l of L) W += l.e ? l.w * open : l.w; let x = -W / 2; L.forEach((l, i) => { const w = l.e ? l.w * open : l.w; if (l.p) { l.p.position.x = x + w / 2; if (!l.e) { l.p.position.y = 0; l.p.rotation.z = 0; } else fly(l, i); } x += w; }); g.userData.W = W; };
  g.userData.L = L;
  g.userData.set = (t) => { const open = 1 - backOut(clamp((t - 0.20) / 0.26)); lay(t < 0 ? 1 : Math.max(-0.12, open), (l) => { const a = Math.max(0, t), k = clamp(a / 0.11); l.p.visible = a < 0.5; l.p.scale.setScalar(t < 0 ? 1 : a < 0.11 ? 1 + 0.35 * k : 1.35 * (1 - clamp((a - 0.24) / 0.24))); l.p.position.y = t < 0 ? 0 : s * (0.25 * k + 5.2 * a * a); l.p.position.z = t < 0 ? 0 : s * 0.5 * k; l.p.rotation.z = a * 5; }); };
  g.userData.back = (t) => { const open = backOut(clamp(t / 0.2)); lay(t < 0 ? 0 : open, (l) => { const a = clamp((t - 0.08) / 0.2); l.p.visible = t > 0.08; l.p.scale.setScalar(1); l.p.rotation.z = (1 - a) * 0.6; l.p.position.z = 0; l.p.position.y = s * 3.4 * (1 - a * a) + (t > 0.28 ? s * 0.18 * Math.abs(Math.sin((t - 0.28) * 16)) * Math.exp(-(t - 0.28) * 9) : 0); }); };
  g.userData.set(-1); return g;
}

// ------------------------------------------------------------------ cottages: siding, framed windows, shingles, chimney, string lights
const sidingTex = (c) => memo('sd' + c, () => canvasTex(256, 256, (x) => { x.fillStyle = c; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(0, i * 32 + 28, 256, 4); x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(0, i * 32, 256, 4); } }));
const shingleTex = (c) => memo('sh' + c, () => canvasTex(512, 256, (x) => { x.fillStyle = c; x.fillRect(0, 0, 512, 256); for (let r = 0; r < 6; r++) for (let i = -1; i < 12; i++) { const X = i * 46 + (r % 2 ? 23 : 0), Y = r * 43; x.fillStyle = (i * 7 + r * 3) % 4 === 0 ? 'rgba(255,255,255,0.13)' : (i + r) % 3 ? 'rgba(0,0,0,0.0)' : 'rgba(0,0,0,0.08)'; roundRect(x, X + 1, Y - 6, 44, 48, 12); x.fill(); x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X + 1, Y); x.lineTo(X + 1, Y + 32); x.quadraticCurveTo(X + 1, Y + 42, X + 12, Y + 42); x.lineTo(X + 34, Y + 42); x.quadraticCurveTo(X + 45, Y + 42, X + 45, Y + 32); x.lineTo(X + 45, Y); x.stroke(); } }));
export const GLOWGLASS = std({ color: '#ffe9a8', emissive: '#ffc35a', emissiveIntensity: 1.05, roughness: 0.3 });
export const LITE = ['#ff5a6e', '#ffd24a', '#4fe08a', '#4fb8ff', '#ff8af0'].map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.15), toneMapped: false }));
const gableGeo = (w, h, d) => memo(`gb${w},${h},${d}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; });
export function cottage({ wall = '#ffe2b0', roof = '#e8505b', door = '#3f8fd0', trim = '#ffffff', w = 7.4, d = 6.2, h = 4.3, rh = 3.1, lights = true, chimney = 1, snow = true } = {}) {
  const g = new THREE.Group(), W = texMat(sidingTex(wall), { roughness: 0.8 }), R = texMat(shingleTex(roof), { roughness: 0.75 }), T = mat(trim), D = mat(door, { roughness: 0.5 }), S = mat('#f4f8ff', { roughness: 0.9 });
  at(mesh(rbox(w + 0.5, 0.5, d + 0.5, 0.12), mat('#b9aebf')), 0, 0.25, 0, g); at(mesh(box(w, h, d), W), 0, 0.5 + h / 2, 0, g); for (const s of [-1, 1]) for (const z of [-1, 1]) at(mesh(box(0.34, h, 0.34), T), s * w / 2, 0.5 + h / 2, z * d / 2, g);
  // gable runs along z: the front (+z) shows the triangle
  at(mesh(gableGeo(w, rh, d - 0.1), W), 0, 0.5 + h, 0, g); const L = Math.hypot(w / 2 + 0.7, rh + 0.35), a = Math.atan2(rh + 0.35, w / 2 + 0.7);
  for (const s of [-1, 1]) { const p = new THREE.Group(); at(p, s * (w / 4 + 0.32), 0.5 + h + rh / 2 + 0.02, 0, g); p.rotation.z = -s * a; const m = at(mesh(box(L, 0.36, d + 1.5), R), 0, 0.12, 0, p); at(mesh(rbox(L, 0.42, 0.26, 0.08), T), 0, 0.1, d / 2 + 0.78, p); at(mesh(rbox(L, 0.42, 0.26, 0.08), T), 0, 0.1, -d / 2 - 0.78, p);
    if (snow) at(mesh(rbox(L * 0.62, 0.34, d + 1.3, 0.16), S), -s * L * 0.17, 0.40, 0, p); }
  if (snow) at(mesh(rbox(0.9, 0.5, d + 1.34, 0.22), S), 0, 0.5 + h + rh + 0.42, 0, g);
  const win = (x, y, z, ww, hh, ry = 0) => { const q = new THREE.Group(); at(q, x, y, z, g); q.rotation.y = ry; at(mesh(rbox(ww + 0.5, hh + 0.5, 0.2, 0.07), T), 0, 0, 0, q); at(mesh(box(ww, hh, 0.1), GLOWGLASS, { cast: false }), 0, 0, 0.1, q); at(mesh(box(0.12, hh, 0.16), T, { cast: false }), 0, 0, 0.12, q); at(mesh(box(ww, 0.12, 0.16), T, { cast: false }), 0, 0, 0.12, q); at(mesh(rbox(ww + 0.8, 0.24, 0.5, 0.08), T), 0, -hh / 2 - 0.3, 0.16, q); };
  win(w * 0.24, 0.5 + h * 0.56, d / 2 + 0.08, 1.7, 1.8); for (const s of [-1, 1]) win(s * (w / 2 + 0.08), 0.5 + h * 0.56, 0, 2.0, 1.8, s * PI / 2);
  const o = at(mesh(cyl(0.72, 0.72, 0.2, 20), T), 0, 0.5 + h + rh * 0.36, d / 2 + 0.02, g); o.rotation.x = PI / 2; const oo = at(mesh(cyl(0.52, 0.52, 0.24, 20), GLOWGLASS, { cast: false }), 0, 0.5 + h + rh * 0.36, d / 2 + 0.03, g); oo.rotation.x = PI / 2;
  at(mesh(rbox(1.95, 3.25, 0.22, 0.08), T), -w * 0.22, 0.5 + 1.62, d / 2 + 0.05, g); at(mesh(rbox(1.5, 2.9, 0.26, 0.08), D), -w * 0.22, 0.5 + 1.5, d / 2 + 0.1, g); at(mesh(sphere(0.13, 10, 8), mat('#ffd54a', { metalness: 0.5, roughness: 0.3 })), -w * 0.22 + 0.5, 0.5 + 1.4, d / 2 + 0.3, g);
  at(mesh(rbox(2.4, 0.26, 1.2, 0.08), T), -w * 0.22, 0.5 + 3.5, d / 2 + 0.55, g); at(mesh(rbox(2.2, 0.4, 1.1, 0.1), mat('#b9aebf')), -w * 0.22, 0.24, d / 2 + 0.7, g);
  if (chimney) { at(mesh(rbox(1.0, 2.6, 1.0, 0.08), mat('#b5564a')), w * 0.27, 0.5 + h + rh * 0.82, -d * 0.18, g); at(mesh(rbox(1.3, 0.36, 1.3, 0.1), snow ? S : T), w * 0.27, 0.5 + h + rh * 0.82 + 1.4, -d * 0.18, g); }
  if (lights) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6, x = s * (w / 2 + 0.55) * (1 - k), y = 0.5 + h - 0.2 + (rh + 0.3) * k; at(mesh(sphere(0.17, 8, 6), LITE[(i + (s > 0 ? 2 : 0)) % 5], { cast: false }), x, y, d / 2 + 0.98, g); }
  return bake(g);
}
// snowy pine with lights
export function pine({ h = 6, col = '#2f9a5a', lights = true, snow = true } = {}) { const g = new THREE.Group(), c = mat(col), S = mat('#f4f8ff'); at(mesh(cyl(0.28, 0.36, 1.2, 8), mat('#8a5a3a')), 0, 0.6, 0, g);
  for (let i = 0; i < 4; i++) { const y = 0.9 + i * h * 0.2, r = h * (0.32 - i * 0.065), hh = h * 0.34; at(mesh(cone(r, hh, 14), c), 0, y + hh / 2, 0, g); if (snow) at(mesh(cone(r * 0.62, hh * 0.62, 14), S), 0, y + hh * 0.72, 0, g).scale.set(1, 1, 1); if (lights) for (let k = 0; k < 6; k++) { const a = k * PI / 3 + i * 0.6; at(mesh(sphere(h * 0.024 + 0.03, 8, 6), LITE[(k + i) % 5], { cast: false }), Math.cos(a) * r * 0.93, y + hh * 0.08, Math.sin(a) * r * 0.93, g); } }
  return bake(g); }
// many copies of a baked model: list = [x, y, z, turn, size]
export function scatter(proto, list, parent) { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0); return proto.children.map((c) => { const im = new THREE.InstancedMesh(c.geometry, c.material, list.length); im.castShadow = c.castShadow; im.receiveShadow = c.receiveShadow; im.frustumCulled = false;
  list.forEach((p, i) => { M.compose(V3(p[0], p[1], p[2]), q.setFromAxisAngle(up, p[3] || 0), V3(p[4] || 1, p[4] || 1, p[4] || 1)); im.setMatrixAt(i, M); }); parent.add(im); return im; }); }

// ------------------------------------------------------------------ a big flat screen; show(key, draw) paints a picture once and keeps it
export function screen(w, h, { px = 1024, frame = '#2a2348', bezel = 1.6, glow = 1 } = {}) {
  const g = new THREE.Group(), T = new Map(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(glow, glow, glow), fog: false, toneMapped: false }), H = Math.round(px * h / w);
  at(mesh(rbox(w + bezel * 2, h + bezel * 2, 2.4, 1.0, 5), mat(frame, { roughness: 0.4 })), 0, 0, -1.3, g); const s = at(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), 0, 0, 0.04, g);
  g.userData = { mat: m, show: (key, draw) => { if (!T.has(key)) T.set(key, canvasTex(px, H, (x) => draw(x, px, H))); const t = T.get(key); if (m.map !== t) { m.map = t; m.needsUpdate = true; } } }; return g;
}
// ------------------------------------------------------------------ soft out-of-focus lights
const discTex = () => memo('disc', () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.82, 'rgba(255,255,255,0.62)'); g.addColorStop(0.93, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
export function bokeh(list) { const g = new THREE.Group(); list.forEach(([x, y, z, s, c, o]) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: c, transparent: true, opacity: o ?? 0.5, depthWrite: false, fog: false })); p.position.set(x, y, z); p.scale.setScalar(s); g.add(p); }); return g; }
export { bake, glowSpr };
