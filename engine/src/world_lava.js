// JUMPTON: a tropical volcano island where the floor turns into lava every day at three o'clock.
// Pastel houses on stilts with flat roof decks and ladders, palms, lamp posts (one of them is a home), trampolines,
// the Mayor's tall lifeguard chair, a clock tower with a 'DAYS WITHOUT TOUCHING LAVA' counter, the RULE sign, the
// school, a beach, and up the road the volcano with its channel and, by the crater rim, a tiny door.
// The lava is one shader plane: its front edge (world z), level, jelly-ness and wobble are set per shot.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, canvasTex, texMat, labelTex, roundRect, rng, clamp, lerp } from './lib.js';
import { bake, bus as busW, glowTex } from './world_whisper.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const JT = {
  HUSS: V3(-20, 0, 24),        // Huss's house (door faces +x, the street)
  GRAN: V3(20, 0, 2),          // Grandma's house (door faces -x)
  SCHOOL: V3(24, 0, 54),       // the school (door faces -x)
  POST: V3(-8.6, 0, 42),       // the lamp post where the 2:59 guy lives
  MAYOR: V3(12, 0, -40),       // the Mayor's chair (faces +z)
  SQUARE: V3(0, 0, -44), CLOCK: V3(0, 0, -66), RULE: V3(-14, 0, -50),
  VOLC: V3(0, 0, -390), VH: 130, VR0: 30, VR: 260,
  ROOF: 10.7,                  // roof-deck height of every house
  SEAT: 12.4,                  // the Mayor's seat height
  TRAMPS: [[8.4, 12], [8.4, 30], [8.4, 48], [-8.4, 56]],
  DOOR: { x: 13, r: 36 },      // the tiny door: on the rim, a little to the right of the channel
};
export const HOUSES = [ // key, x, z, palette
  ['w0', -20, -16, 0], ['w1', -20, 4, 1], ['huss', -20, 24, 4], ['w3', -20, 64, 2], ['w4', -20, 84, 5], ['w5', -20, 104, 3],
  ['e0', 20, -18, 2], ['gran', 20, 2, 5], ['e2', 20, 22, 0], ['e4', 20, 80, 1], ['e5', 20, 100, 4],
];
export const roofPos = (key, dx = 0, dz = 0) => { const h = HOUSES.find((r) => r[0] === key); return V3(h[1] + dx, JT.ROOF, h[2] + dz); };

const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const smooth01 = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ textures
const groundTex = () => tex('ground', () => canvasTex(256, 256, (x) => { const R = rng(7); x.fillStyle = '#9fd36a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(236,214,150,${0.18 + R() * 0.2})`; x.beginPath(); x.ellipse(R() * 256, R() * 256, 10 + R() * 22, 6 + R() * 12, R() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 1500; i++) { x.fillStyle = R() < 0.5 ? `rgba(70,150,60,${0.18 + R() * 0.2})` : `rgba(200,240,140,${0.15 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); }
  for (let i = 0; i < 26; i++) { x.fillStyle = ['#ffffff', '#ff6b9a', '#ffd54a', '#ff8a3d'][i % 4]; x.beginPath(); x.arc(R() * 256, R() * 256, 2.0, 0, 7); x.fill(); } }, { repeat: [190, 190] }));
const paveTex = (rx, ry) => canvasTex(256, 256, (x) => { const R = rng(12); x.fillStyle = '#c98a62'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const g = R(); x.fillStyle = `rgb(${226 + g * 22},${178 + g * 26},${132 + g * 26})`; roundRect(x, c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26, 6); x.fill(); } }, { repeat: [rx, ry] });
const sandTex = () => tex('sand', () => canvasTex(256, 256, (x) => { const R = rng(3); x.fillStyle = '#f3dca0'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) { const g = R(); x.fillStyle = g < 0.5 ? 'rgba(210,180,120,0.35)' : 'rgba(255,248,220,0.5)'; x.fillRect(R() * 256, R() * 256, 2, 2); } }, { repeat: [40, 200] }));
const seaTex = () => tex('sea', () => canvasTex(256, 256, (x) => { x.fillStyle = '#1fb7d6'; x.fillRect(0, 0, 256, 256); const R = rng(2);
  x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const cx = R() * 256, cy = R() * 256; x.beginPath(); x.moveTo(cx - 18, cy); x.bezierCurveTo(cx - 6, cy - 8, cx + 6, cy + 8, cx + 18, cy); x.stroke(); } }, { repeat: [120, 260] }));
const stripeTex = (a, b, n = 8) => tex('stripe' + a + b + n, () => canvasTex(256, 64, (x) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 256 / n, 0, 256 / n + 1, 64); } }));
const cloudTex = () => tex('cloudpuff', () => canvasTex(512, 256, (x, w, h) => { const bl = [[150, 160, 78], [250, 118, 100], [356, 148, 84], [208, 176, 70], [306, 180, 72], [96, 192, 50], [420, 190, 54]];
  x.fillStyle = '#dbe6f7'; for (const [cx, cy, r] of bl) { x.beginPath(); x.arc(cx, cy + 9, r, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = '#ffffff'; for (const [cx, cy, r] of bl) { x.beginPath(); x.arc(cx, cy - 5, r * 0.93, 0, Math.PI * 2); x.fill(); } x.clearRect(0, 222, w, h - 222); }));
export const smokeTex = () => tex('smoke', () => canvasTex(256, 256, (x) => { const R = rng(5);
  for (let i = 0; i < 9; i++) { const cx = 70 + R() * 116, cy = 70 + R() * 116, r = 40 + R() * 40; const g = x.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } }));
// the lava: molten orange with dark crust plates (Voronoi cells) and glowing cracks, tileable, raw sRGB
const lavaTex = () => tex('lava', () => canvasTex(512, 512, (x, w, h) => {
  const R = rng(31), N = 46, P = []; for (let i = 0; i < N; i++) P.push([R() * w, R() * h, R() < 0.62, 0.7 + R() * 0.5]);
  const img = x.createImageData(w, h), d = img.data;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    let d1 = 1e9, d2 = 1e9, k1 = 0;
    for (let i = 0; i < N; i++) { let dx = Math.abs(px - P[i][0]), dy = Math.abs(py - P[i][1]); if (dx > w / 2) dx = w - dx; if (dy > h / 2) dy = h - dy; const dd = dx * dx + dy * dy;
      if (dd < d1) { d2 = d1; d1 = dd; k1 = i; } else if (dd < d2) d2 = dd; }
    const e = Math.sqrt(d2) - Math.sqrt(d1);   // distance to the cell border
    const hot = 0.5 + 0.5 * Math.sin(px * 0.031 + py * 0.017) * Math.cos(py * 0.027 - px * 0.011);
    let r = 255, g = 92 + 110 * hot, b = 10 + 40 * hot;                         // molten
    if (P[k1][2]) { const c = clamp((e - 3) / 6); const pl = P[k1][3];                // a crust plate with a glowing rim
      r = lerp(255, 70 * pl, c); g = lerp(200, 20 * pl, c); b = lerp(70, 8, c); }
    else if (e < 2.5) { r = 255; g = 220; b = 110; }
    const o = (py * w + px) * 4; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; }
  x.putImageData(img, 0, 0); }, { srgb: false, repeat: [1, 1] }));

// ------------------------------------------------------------------ the lava material (unlit shader with fog)
function lavaMaterial(edge = true) {
  const t = lavaTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTex: { value: null }, uTime: { value: 0 }, uFront: { value: -1e5 }, uJelly: { value: 0 }, uWobble: { value: 0 }, uGlow: { value: 1 } }]),
    defines: edge ? { EDGE: 1 } : {},
    vertexShader: `
      #include <common>
      #include <fog_pars_vertex>
      uniform float uTime; uniform float uWobble;
      varying vec3 vW; varying vec3 vN;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float A = uWobble * 0.22, q = (wp.x + wp.z) * 0.9 + uTime * 7.0;
        wp.y += A * (sin(wp.x * 0.5 + uTime * 5.0) + sin(wp.z * 0.41 - uTime * 4.3) + 0.6 * sin(q));
        float hx = A * (0.5 * cos(wp.x * 0.5 + uTime * 5.0) + 0.54 * cos(q)), hz = A * (0.41 * cos(wp.z * 0.41 - uTime * 4.3) + 0.54 * cos(q));
        vW = wp.xyz; vN = normalize(normalize(mat3(modelMatrix) * normal) + vec3(-hx, 0.0, -hz) * 2.5);
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <common>
      #include <fog_pars_fragment>
      uniform sampler2D uTex; uniform float uTime; uniform float uFront; uniform float uJelly; uniform float uGlow;
      varying vec3 vW; varying vec3 vN;
      void main() {
        float edge = uFront + sin(vW.x * 0.45 + uTime * 2.0) * 0.9 + sin(vW.x * 1.3) * 0.4;
        #ifdef EDGE
        if (vW.z > edge) discard;
        #endif
        vec3 a = texture2D(uTex, vW.xz * 0.032 + vec2(0.0, -uTime * 0.045)).rgb;
        vec3 b = texture2D(uTex, vW.xz * 0.013 + vec2(0.37, -uTime * 0.02)).rgb;
        vec3 c = texture2D(uTex, vW.xz * 0.11 + vec2(0.53, -uTime * 0.08)).rgb;
        vec3 lava = a * (0.82 + 0.4 * b.g) * (0.82 + 0.3 * c.g);
        #ifdef EDGE
        lava = mix(lava, vec3(1.0, 0.86, 0.45), (1.0 - smoothstep(0.0, 2.5, edge - vW.z)) * 0.55);
        #endif
        lava *= uGlow;
        vec3 V = normalize(cameraPosition - vW), N = normalize(vN);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 Rf = reflect(-normalize(vec3(0.35, 0.85, 0.4)), N);
        float spec = pow(max(dot(Rf, V), 0.0), 50.0);
        vec3 ab = texture2D(uTex, vW.xz * 0.012 + vec2(0.0, -uTime * 0.008), 4.5).rgb;
        float lum = dot(ab, vec3(0.3, 0.6, 0.1));
        vec3 jelly = mix(vec3(0.97, 0.38, 0.03), vec3(1.0, 0.64, 0.2), smoothstep(0.35, 0.8, lum));
        float band = sin(vW.x * 0.33 + uTime * 1.3) * sin(vW.z * 0.29 - uTime * 1.1);
        jelly += vec3(1.0, 0.82, 0.55) * smoothstep(0.7, 0.95, band) * 0.22;
        jelly *= 0.88 + 0.12 * N.y;
        jelly += vec3(1.0, 0.93, 0.78) * (fres * 0.55 + spec * 0.9);
        vec3 col = mix(lava, jelly, uJelly);
        #ifdef USE_FOG
          float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
          col = mix(col, pow(fogColor, vec3(0.4545)), fogFactor);
        #endif
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// ------------------------------------------------------------------ props
const PAL = [ // wall, roof, door, shutter, parasol
  ['#ff9e8a', '#e2574c', '#3d8bd9', '#3fb5a3', ['#ffffff', '#ff5a5a']],
  ['#8fe3cf', '#2f9e8f', '#ff6b6b', '#ffd54a', ['#ffffff', '#2f9e8f']],
  ['#ffe17a', '#ff8a3d', '#4a7fd6', '#4fc3f7', ['#ffffff', '#ff8a3d']],
  ['#c3b2ff', '#7d5ce0', '#ffd54a', '#ff8fb8', ['#ffffff', '#7d5ce0']],
  ['#8fd0ff', '#3b7dd8', '#ff8a3d', '#ffe17a', ['#ffffff', '#3b7dd8']],
  ['#ffb3d1', '#e0508a', '#2fae62', '#7ee0d0', ['#ffffff', '#e0508a']],
];
const glassM = new THREE.MeshStandardMaterial({ color: '#a9dcff', emissive: '#ffcf7a', emissiveIntensity: 0, roughness: 0.25 });
const lampM = new THREE.MeshStandardMaterial({ color: '#fff4c8', emissive: '#ffe08a', emissiveIntensity: 0.35, roughness: 0.4 });
export function parasol(a = '#ffffff', b = '#ff5a5a', h = 3.6, r = 2.6) { const g = new THREE.Group();
  const p = mesh(cyl(0.1, 0.1, h, 6), mat('#eeeeee')); p.position.y = h / 2; g.add(p);
  const c = mesh(new THREE.ConeGeometry(r, 1.1, 16, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex(a, b, 16), side: THREE.DoubleSide, roughness: 0.8 })); c.position.y = h; g.add(c);
  return g; }
export function stiltHouse({ wall = '#ff9e8a', roof = '#e2574c', door = '#3d8bd9', shutter = '#3fb5a3', para = null, w = 12, d = 10, stilt = 3.2, h = 7.0, hammock = false } = {}) {
  const g = new THREE.Group(), F = d / 2, Y0 = stilt, RY = stilt + h, RT = RY + 0.5;
  const wood = mat('#b07a4a'), dark = mat('#80573a'), wm = mat(wall), tm = mat('#ffffff'), rm = mat(roof);
  for (const x of [-w / 2 + 0.7, 0, w / 2 - 0.7]) for (const z of [-F + 0.7, F - 0.7]) { const s = mesh(cyl(0.42, 0.5, stilt + 0.2, 8), wood); s.position.set(x, stilt / 2, z); g.add(s); }
  const fl = mesh(box(w + 0.6, 0.5, d + 0.6), dark); fl.position.y = Y0 - 0.05; g.add(fl);
  const body = mesh(box(w, h, d), wm); body.position.y = Y0 + h / 2; g.add(body);
  const band = mesh(box(w + 0.3, 0.45, d + 0.3), tm); band.position.y = RY - 0.2; g.add(band);
  const slab = mesh(box(w + 0.9, 0.5, d + 0.9), rm); slab.position.y = RY + 0.25; g.add(slab);
  // roof rail (gap at the ladder corner: front-right)
  const railY = RT + 0.75, ex = w / 2 + 0.35, ez = F + 0.35;
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); const r = mesh(box(L, 0.2, 0.2), tm); r.position.set((x0 + x1) / 2, railY, (z0 + z1) / 2); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(r);
    const n = Math.max(1, Math.round(L / 1.6)); for (let i = 0; i <= n; i++) { const p = mesh(box(0.18, 0.75, 0.18), tm); p.position.set(lerp(x0, x1, i / n), RT + 0.37, lerp(z0, z1, i / n)); g.add(p); } };
  rail(-ex, -ez, ex, -ez); rail(-ex, -ez, -ex, ez); rail(ex, -ez, ex, ez - 2.6); rail(-ex, ez, ex - 2.6, ez);
  // door + porch
  const dx = -w * 0.22;
  const porch = mesh(box(4.6, 0.35, 2.4), wood); porch.position.set(dx, Y0 - 0.02, F + 1.2); g.add(porch);
  const dfr = mesh(box(2.9, 5.4, 0.22), tm); dfr.position.set(dx, Y0 + 2.7, F + 0.06); g.add(dfr);
  const dr = mesh(rbox(2.4, 5.0, 0.3, 0.1), mat(door)); dr.position.set(dx, Y0 + 2.5, F + 0.14); g.add(dr);
  const kn = mesh(sphere(0.14, 8, 6), mat('#ffd54a', { metalness: 0.4, roughness: 0.3 })); kn.position.set(dx + 0.8, Y0 + 2.5, F + 0.34); g.add(kn);
  // windows with shutters
  const win = (x, y, z, ry) => { const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; g.add(wg);
    const fr = mesh(box(2.5, 2.3, 0.16), tm); fr.position.z = 0.06; wg.add(fr); const gs = mesh(box(2.1, 1.9, 0.1), glassM); gs.position.z = 0.12; wg.add(gs);
    const mu = mesh(box(0.12, 1.9, 0.12), tm); mu.position.z = 0.16; wg.add(mu);
    for (const s of [-1, 1]) { const st = mesh(box(0.95, 2.3, 0.12), mat(shutter)); st.position.set(s * 1.75, 0, 0.08); wg.add(st); } };
  win(w * 0.16, Y0 + 3.6, F, 0); win(0, Y0 + 3.6, -F, Math.PI);
  for (const s of [-1, 1]) { win(s * w / 2, Y0 + 3.6, -d * 0.18, s * Math.PI / 2); }
  // ladder to the roof (front-right corner)
  const lx = w / 2 - 1.25, lz = F + 0.5, LT = RT + 1.4;
  for (const s of [-1, 1]) { const r = mesh(box(0.2, LT, 0.2), wood); r.position.set(lx + s * 0.75, LT / 2, lz); g.add(r); }
  for (let y = 0.8; y < LT - 0.2; y += 0.9) { const r = mesh(box(1.5, 0.14, 0.14), wood); r.position.set(lx, y, lz); g.add(r); }
  if (para) { const p = parasol(para[0], para[1]); p.position.set(-w * 0.2, RT, -F * 0.3); g.add(p);
    for (const s of [-1, 1]) { const ch = mesh(rbox(1.2, 0.3, 2.4, 0.1), mat('#ffffff')); ch.position.set(-w * 0.2 + s * 1.8, RT + 0.6, -F * 0.3 + 0.4); ch.rotation.x = -0.15; g.add(ch); } }
  if (hammock) { for (const s of [-1, 1]) { const p = mesh(cyl(0.16, 0.18, 3.0, 8), wood); p.position.set(s * 3.6, RT + 1.5, -F * 0.25); g.add(p); }
    const hm = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ map: stripeTex('#ff8a3d', '#ffe17a', 10), side: THREE.DoubleSide, roughness: 0.9 }));
    hm.scale.set(3.2, 1.0, 1.25); hm.position.set(0, RT + 2.2, -F * 0.25); hm.castShadow = true; g.add(hm);
    for (const s of [-1, 1]) { const rp = mesh(box(0.42, 0.06, 0.06), mat('#f6ead0')); rp.position.set(s * 3.35, RT + 2.55, -F * 0.25); g.add(rp); } }
  g.userData.size = { w, d, RT }; g.userData.ladder = V3(lx, 0, lz + 0.6);
  return g;
}
export function lamp(h = 11) { const g = new THREE.Group(); const gm = mat('#2f5d50');
  const b = mesh(cyl(0.6, 0.75, 0.7, 10), gm); b.position.y = 0.35; g.add(b);
  const p = mesh(cyl(0.2, 0.28, h, 8), gm); p.position.y = h / 2; g.add(p);
  const l = mesh(rbox(1.0, 1.3, 1.0, 0.12), lampM); l.position.y = h + 0.6; g.add(l);
  const c = mesh(cone(0.85, 0.7, 4), gm); c.position.y = h + 1.6; c.rotation.y = Math.PI / 4; g.add(c);
  return g; }
// the lamp post somebody lives on
function lampHome() { const g = lamp(12.4); const Y = 13.85;
  const pl = mesh(cyl(2.6, 2.6, 0.35, 20), mat('#a8774a')); pl.position.y = Y - 0.2; g.add(pl);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; if (Math.abs(Math.sin(a - 0.3)) < 0.2 && Math.cos(a - 0.3) > 0) continue; const p = mesh(box(0.14, 0.8, 0.14), mat('#ffffff')); p.position.set(Math.cos(a) * 2.45, Y + 0.4, Math.sin(a) * 2.45); g.add(p); }
  const rr = mesh(torus(2.45, 0.08, 6, 28), mat('#ffffff')); rr.rotation.x = Math.PI / 2; rr.position.y = Y + 0.8; g.add(rr);
  const tent = mesh(cone(1.5, 2.3, 4), mat('#ff8a3d')); tent.position.set(-0.9, Y + 1.15, -0.6); tent.rotation.y = Math.PI / 4; g.add(tent);
  const door = mesh(box(0.8, 1.1, 0.05), mat('#7a3d10')); door.position.set(-0.9, Y + 0.55, 0.47); door.rotation.x = -0.12; g.add(door);
  const fp = mesh(cyl(0.05, 0.05, 2.6, 6), mat('#eeeeee')); fp.position.set(1.4, Y + 1.3, -1.2); g.add(fp);
  const fl = mesh(box(1.0, 0.6, 0.04), mat('#ff5a5a')); fl.position.set(1.9, Y + 2.3, -1.2); g.add(fl);
  const mb = mesh(rbox(0.6, 0.45, 0.8, 0.1), mat('#3b7dd8')); mb.position.set(1.9, Y + 0.9, 0.9); g.add(mb);
  const mp = mesh(box(0.1, 0.7, 0.1), mat('#666666')); mp.position.set(1.9, Y + 0.35, 0.9); g.add(mp);
  const pot = mesh(cyl(0.35, 0.28, 0.5, 10), mat('#d9603b')); pot.position.set(0.2, Y + 0.25, -1.9); g.add(pot);
  const pt = mesh(sphere(0.5, 10, 8), mat('#3fae4f')); pt.position.set(0.2, Y + 0.8, -1.9); g.add(pt);
  const ln = mesh(box(0.04, 0.04, 2.6), mat('#ffffff')); ln.position.set(1.45, Y + 1.9, -0.0); g.add(ln);
  for (const [z, c] of [[-0.6, '#ff5fa2'], [0.4, '#ffd54a']]) { const s = mesh(box(0.08, 0.6, 0.35), mat(c)); s.position.set(1.45, Y + 1.55, z); g.add(s); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.8), texMat(labelTex('HOME SWEET POST', { w: 512, h: 160, bg: '#f6ead0', fg: '#5a3a22', border: '#7a4a2a', font: '900 64px "TikTok Sans", sans-serif' }))); sg.position.set(0, 9.0, 0.35); g.add(sg);
  return g; }
export function trampoline(r = 2.0) { const g = new THREE.Group(); const fm = mat('#2f6fd6');
  const ring = mesh(torus(r, 0.16, 8, 32), fm); ring.rotation.x = Math.PI / 2; ring.position.y = 1.2; g.add(ring);
  const pad = mesh(torus(r - 0.18, 0.2, 6, 32), mat('#ff5a5a')); pad.rotation.x = Math.PI / 2; pad.position.y = 1.26; pad.scale.z = 0.5; g.add(pad);
  const m = mesh(cyl(r - 0.3, r - 0.3, 0.06, 28), mat('#1d1d24')); m.position.y = 1.14; m.name = 'mat'; g.add(m);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const l = mesh(cyl(0.1, 0.1, 1.25, 6), fm); l.position.set(Math.cos(a) * (r - 0.1), 0.6, Math.sin(a) * (r - 0.1)); g.add(l); }
  return g; }
function mayorChair() { const g = new THREE.Group(); const wm = mat('#ffffff'), rm = mat('#e2394c'), S = JT.SEAT;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const top = V3(sx * 1.4, S, sz * 1.3), bot = V3(sx * 2.6, 0, sz * 2.5); const L = top.distanceTo(bot);
    const l = mesh(box(0.34, L, 0.34), wm); l.position.copy(top).add(bot).multiplyScalar(0.5); l.lookAt(top); l.rotateX(Math.PI / 2); g.add(l); }
  for (const y of [4, 8]) { const k = y / S; for (const sz of [-1, 1]) { const w = lerp(2.6, 1.4, k) * 2; const b = mesh(box(w, 0.22, 0.22), rm); b.position.set(0, y, sz * lerp(2.5, 1.3, k)); g.add(b); } }
  const seat = mesh(box(3.4, 0.4, 3.2), wm); seat.position.y = S; g.add(seat);
  const back = mesh(box(3.4, 2.8, 0.3), wm); back.position.set(0, S + 1.5, -1.5); g.add(back);
  for (const s of [-1, 1]) { const a = mesh(box(0.3, 0.3, 2.8), rm); a.position.set(s * 1.6, S + 1.3, 0); g.add(a); const ap = mesh(box(0.25, 1.2, 0.25), wm); ap.position.set(s * 1.6, S + 0.7, 1.2); g.add(ap); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), texMat(labelTex('MAYOR', { w: 512, h: 160, bg: '#e2394c', fg: '#ffffff', border: '#ffffff', font: '900 110px "TikTok Sans", sans-serif' }))); sg.position.set(0, S - 1.0, 1.62); g.add(sg);
  const p = parasol('#ffffff', '#e2394c', 5.4, 3.0); p.position.set(0.4, S, -1.4); g.add(p);
  const desk = mesh(box(1.6, 0.16, 0.9), mat('#a8774a')); desk.position.set(1.3, S + 1.5, 1.0); g.add(desk);
  const ppr = mesh(box(0.9, 0.04, 0.6), mat('#ffffff')); ppr.position.set(1.3, S + 1.6, 1.0); g.add(ppr);
  const rope = mesh(cyl(0.03, 0.03, S - 1.2, 4), mat('#c9ad7f')); rope.position.set(-2.4, S / 2 + 0.6, 1.0); g.add(rope);
  const arm = mesh(box(1.2, 0.12, 0.12), wm); arm.position.set(-1.9, S + 0.6, 1.0); g.add(arm);
  const bk = mesh(cyl(0.5, 0.4, 0.6, 10), mat('#c9a06a')); bk.position.set(-2.4, 2.2, 1.0); g.add(bk);
  return g; }
function clockTower() { const g = new THREE.Group(); const cm = mat('#fff1d6'), sm = mat('#d9c7a6'), rm = mat('#d9603b'), dk = mat('#5a3a22');
  const base = mesh(box(9, 7, 9), sm); base.position.y = 3.5; g.add(base);
  const body = mesh(box(7, 24, 7), cm); body.position.y = 7 + 12; g.add(body);
  for (const y of [7.2, 18, 31]) { const b = mesh(box(7.6, 0.6, 7.6), sm); b.position.y = y; g.add(b); }
  const bel = mesh(box(7.8, 5, 7.8), cm); bel.position.y = 33.5; g.add(bel);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const o = mesh(box(3.2, 3.4, 0.3), dk); o.position.set(Math.sin(a) * 3.85, 33.6, Math.cos(a) * 3.85); o.rotation.y = a; g.add(o); }
  const bell = mesh(cone(1.3, 1.8, 14), mat('#e0b02a', { metalness: 0.5, roughness: 0.35 })); bell.position.y = 33.4; g.add(bell);
  const rf = mesh(cone(6.4, 8, 4), rm); rf.position.y = 40; rf.rotation.y = Math.PI / 4; g.add(rf);
  const fp = mesh(cyl(0.08, 0.08, 3, 6), mat('#eeeeee')); fp.position.y = 45.4; g.add(fp);
  const fl = mesh(box(1.6, 1.0, 0.05), mat('#ff8a3d')); fl.position.set(0.8, 46.4, 0); g.add(fl);
  // dial (front, +z)
  const dial = canvasTex(512, 512, (x) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(256, 256, 252, 0, 7); x.fill(); x.lineWidth = 18; x.strokeStyle = '#2b2b3a'; x.beginPath(); x.arc(256, 256, 238, 0, 7); x.stroke();
    x.fillStyle = '#2b2b3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 64px "TikTok Sans", sans-serif';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(String(i), 256 + Math.sin(a) * 178, 256 - Math.cos(a) * 178); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 222 : 212; x.lineWidth = i % 5 ? 4 : 8; x.beginPath(); x.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); x.lineTo(256 + Math.sin(a) * 232, 256 - Math.cos(a) * 232); x.stroke(); } });
  const clock = new THREE.Group(); clock.position.set(0, 25, 3.55); g.add(clock);
  const face = new THREE.Mesh(new THREE.CircleGeometry(3.3, 48), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.6, emissive: '#ffffff', emissiveMap: dial, emissiveIntensity: 0.15 })); clock.add(face);
  const rim = mesh(torus(3.35, 0.28, 8, 48), mat('#e0b02a', { metalness: 0.4, roughness: 0.35 })); clock.add(rim);
  const hand = (len, w, col) => { const p = new THREE.Group(); p.position.z = 0.12; const m = mesh(box(w, len, 0.08), mat(col)); m.position.y = len / 2 - 0.3; p.add(m); clock.add(p); return p; };
  const hHour = hand(2.0, 0.34, '#2b2b3a'), hMin = hand(2.9, 0.22, '#2b2b3a'); hMin.position.z = 0.18;
  const pin = mesh(cyl(0.3, 0.3, 0.3, 12), mat('#e2394c')); pin.rotation.x = Math.PI / 2; pin.position.z = 0.25; clock.add(pin);
  // the counter sign on the base
  const ctr = new THREE.Group(); ctr.position.set(0, 5.2, 4.62); g.add(ctr);
  const cb = mesh(rbox(8.2, 4.4, 0.3, 0.1), mat('#2b7a3a')); ctr.add(cb);
  const head = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.5), texMat(labelTex('DAYS WITHOUT TOUCHING LAVA', { w: 1024, h: 200, bg: '#2b7a3a', fg: '#ffffff', font: '900 56px "TikTok Sans", sans-serif' }))); head.position.set(0, 1.2, 0.17); ctr.add(head);
  const numTex = (n, col) => labelTex(n, { w: 1024, h: 300, bg: '#141418', fg: col, radius: 30, font: '900 230px "TikTok Sans", sans-serif' });
  const T1 = numTex('36,524', '#ffd54a'), T0 = numTex('0', '#ff3b3b');
  const num = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.05), texMat(T1)); num.position.set(0, -0.75, 0.17); ctr.add(num);
  [clock, hMin, hHour, num, face].forEach((o) => o.traverse((c) => { c.userData.keep = true; }));
  const setTime = (h, m) => { hMin.rotation.z = -m / 60 * Math.PI * 2; hHour.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };
  const setCount = (zero) => { num.material.map = zero ? T0 : T1; num.material.needsUpdate = true; };
  setTime(2, 30);
  return { g, setTime, setCount, clockPos: () => clock.getWorldPosition(new THREE.Vector3()) };
}
function ruleSign() { const g = new THREE.Group(); const W = 13, H = 7;
  const t = canvasTex(1024, 552, (x) => { x.fillStyle = '#fff6e0'; roundRect(x, 0, 0, 1024, 552, 40); x.fill(); x.strokeStyle = '#e2394c'; x.lineWidth = 26; roundRect(x, 24, 24, 976, 504, 30); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e2394c'; x.font = '900 120px "TikTok Sans", sans-serif'; x.fillText('RULE #1', 512, 130);
    x.fillStyle = '#2b2b3a'; x.font = '900 92px "TikTok Sans", sans-serif'; x.fillText('BE OFF THE GROUND', 512, 290); x.fillStyle = '#ff6a00'; x.font = '900 120px "TikTok Sans", sans-serif'; x.fillText('BY 3:00!', 512, 430); });
  const b = mesh(rbox(W + 0.4, H + 0.4, 0.4, 0.12), mat('#7a4a2a')); b.position.y = 6 + H / 2; g.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, H), texMat(t)); f.position.set(0, 6 + H / 2, 0.22); g.add(f);
  for (const s of [-1, 1]) { const p = mesh(box(0.5, 6 + H, 0.5), mat('#6b4a2f')); p.position.set(s * W * 0.36, (6 + H) / 2, -0.3); g.add(p); }
  return g; }
// palm: a curved trunk of rings, a crown of drooping leaves and coconuts
const PALM_M = () => tex('palmM', () => ({ tr: mat('#a0784a'), tr2: mat('#8a6238'), lf: mat('#3fae4f', { flat: true }), lf2: mat('#2f8f43', { flat: true }), nut: mat('#6b4a2f') }));
export function palm(s = 1, lean = 0.3, seed = 1) { const g = new THREE.Group(), M = PALM_M(), R = rng(seed);
  const n = 8, seg = 1.55; let x = 0, y = 0; const dir = R() * Math.PI * 2;
  for (let i = 0; i < n; i++) { const k = i / n; const c = mesh(cyl(0.36 - k * 0.1, 0.42 - k * 0.1, seg + 0.1, 8), i % 2 ? M.tr : M.tr2); const dx = lean * k * k * 1.6;
    c.position.set(Math.cos(dir) * (x + dx / 2), y + seg / 2, Math.sin(dir) * (x + dx / 2)); c.rotation.set(Math.sin(dir) * lean * k, 0, -Math.cos(dir) * lean * k); g.add(c); x += dx; y += seg * 0.98; }
  const top = V3(Math.cos(dir) * x, y, Math.sin(dir) * x);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + R() * 0.3; const L = 4.6 + R() * 1.4;
    const lf = mesh(cone(0.75, L, 4), i % 2 ? M.lf : M.lf2); lf.scale.set(1, 1, 0.28);
    const piv = new THREE.Group(); piv.position.copy(top); piv.rotation.set(0, -a, 0); g.add(piv); const p2 = new THREE.Group(); p2.rotation.z = -(1.05 + R() * 0.5); piv.add(p2);
    lf.position.y = L / 2; p2.add(lf); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1; const c = mesh(sphere(0.36, 8, 6), M.nut); c.position.set(top.x + Math.cos(a) * 0.45, top.y - 0.45, top.z + Math.sin(a) * 0.45); g.add(c); }
  g.scale.setScalar(s); return g; }
// big rounded jungle bushes (instanced): list of [x, y, z, s]
function jungle(list) { const g = new THREE.Group(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const geo = new THREE.IcosahedronGeometry(1, 1); const cols = ['#2f8f43', '#3fae4f', '#4fbf5a'].map((c) => mat(c, { flat: true }));
  cols.forEach((m, ci) => { const L = list.filter((_, i) => i % 3 === ci); const im = new THREE.InstancedMesh(geo, m, L.length); im.castShadow = false; im.receiveShadow = true;
    L.forEach(([x, y, z, s], i) => { Q.setFromEuler(new THREE.Euler(0, x * 0.37 + z, 0)); S.set(s, s * 0.8, s); P.set(x, y + s * 0.4, z); M4.compose(P, Q, S); im.setMatrixAt(i, M4); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); g.add(im); });
  return g; }
export function bus() { const g = busW(); g.scale.setScalar(1.55); return g; }
export function piano() { const g = new THREE.Group(); const bm = mat('#1d1d24', { roughness: 0.3 });
  const b = mesh(rbox(3.0, 2.6, 1.3, 0.1), bm); b.position.y = 1.3; g.add(b);
  const k = mesh(box(3.0, 0.2, 0.7), mat('#ffffff')); k.position.set(0, 1.5, 0.95); g.add(k);
  for (let i = 0; i < 9; i++) { const bk = mesh(box(0.12, 0.12, 0.4), bm); bk.position.set(-1.3 + i * 0.32, 1.64, 0.82); g.add(bk); }
  const kb = mesh(box(3.0, 0.5, 0.75), bm); kb.position.set(0, 1.2, 0.95); g.add(kb);
  return g; }

// ------------------------------------------------------------------ the volcano
export function volY(x, z) { const dx = x - JT.VOLC.x, dz = z - JT.VOLC.z, r = Math.hypot(dx, dz), H = JT.VH, r0 = JT.VR0, R = JT.VR;
  if (r >= R) return -0.6;
  if (r <= r0) return H - 20 * (1 - (r / r0) ** 2);
  const u = (r - r0) / (R - r0), a = Math.atan2(dz, dx);
  let y = H * Math.pow(1 - u, 1.7) + (1 - u) * u * 4 * (2.4 * Math.sin(a * 9 + 1.3) + 1.3 * Math.sin(a * 17 + 0.4));
  if (dz > 0) y -= 2.2 * (1 - smooth01(4, 9, Math.abs(dx))) * smooth01(0, 0.08, u) * (1 - smooth01(0.9, 1, u));   // the channel groove
  return y; }
function volcano() {
  const R = JT.VR + 6, seg = 170, g = new THREE.PlaneGeometry(2 * R, 2 * R, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), C = new THREE.Color();
  const green = new THREE.Color('#5fb04e'), dgreen = new THREE.Color('#3f8f43'), rock = new THREE.Color('#8a6e5e'), dark = new THREE.Color('#4a3a34'), groove = new THREE.Color('#3a2a26');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + JT.VOLC.x, z = p.getZ(i) + JT.VOLC.z, y = volY(x, z); p.setY(i, y);
    C.copy(green).lerp(dgreen, 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.07)); C.lerp(rock, smooth01(38, 62, y + 6 * Math.sin(x * 0.09 + z * 0.05))); C.lerp(dark, smooth01(95, 125, y));
    if (z > JT.VOLC.z && Math.abs(x) < 7) C.lerp(groove, 0.7 * (1 - smooth01(4, 7, Math.abs(x))));
    col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; }
  p.needsUpdate = true; g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: false })); m.position.set(JT.VOLC.x, 0, JT.VOLC.z); m.receiveShadow = true;
  return m; }
// lava channel strip down the town-facing slope (shares the street lava material: the same front edge)
function channel(m) { const z0 = JT.VOLC.z + JT.VR0 - 2, z1 = JT.VOLC.z + JT.VR + 4, nz = 120, xs = [-4.2, -2.1, 0, 2.1, 4.2];
  const pos = [], idx = []; for (let i = 0; i <= nz; i++) { const z = lerp(z0, z1, i / nz); for (const x of xs) pos.push(x, volY(x, z) + 0.45, z); }
  for (let i = 0; i < nz; i++) for (let j = 0; j < xs.length - 1; j++) { const a = i * xs.length + j, b = a + 1, c = a + xs.length, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; return me; }
// the tiny door near the crater rim (faces +z, the town)
export const doorBase = () => { const x = JT.VOLC.x + JT.DOOR.x, z = JT.VOLC.z + Math.sqrt(JT.DOOR.r ** 2 - JT.DOOR.x ** 2); return V3(x, volY(x, z) + 0.2, z); };
function tinyDoor() { const g = new THREE.Group(); const b = doorBase(); g.position.copy(b); g.rotation.y = Math.atan2(b.x - JT.VOLC.x, b.z - JT.VOLC.z);
  const ledge = mesh(box(7, 3.0, 6), mat('#5a4a42', { flat: true })); ledge.position.set(0, -1.5, 2.6); g.add(ledge);
  const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat('#5a4a42', { flat: true })); rk.scale.set(7.5, 6.5, 5.5); rk.position.set(0, 3.2, -5.4); rk.castShadow = true; rk.receiveShadow = true; g.add(rk);
  const fr = mesh(box(2.6, 3.3, 2.0), mat('#3a2a20')); fr.position.set(0, 1.6, 0.26); g.add(fr);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), new THREE.MeshBasicMaterial({ color: '#0b0503' })); inside.position.set(0, 1.35, 1.27); g.add(inside);
  const leak = [[0, 2.72, 1.9, 0.1], [-0.95, 1.35, 0.1, 2.7], [0.95, 1.35, 0.1, 2.7]].map(([x, yy, w, h]) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#ffb347' })); l.position.set(x, yy, 1.28); g.add(l); return l; });
  const hinge = new THREE.Group(); hinge.position.set(-0.9, 0, 1.37); g.add(hinge);
  const dr = mesh(rbox(1.8, 2.6, 0.18, 0.06), mat('#8a5a32')); dr.position.set(0.9, 1.35, 0); hinge.add(dr);
  for (const yy of [0.6, 2.1]) { const b = mesh(box(1.7, 0.16, 0.06), mat('#5a3a22')); b.position.set(0.9, yy, 0.12); hinge.add(b); }
  const kn = mesh(sphere(0.1, 8, 6), mat('#ffd54a', { metalness: 0.5, roughness: 0.3 })); kn.position.set(1.55, 1.3, 0.14); hinge.add(kn);
  const sp = mesh(box(0.14, 2.4, 0.14), mat('#6b4a2f')); sp.position.set(2.4, 1.2, 1.6); g.add(sp);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.9), texMat(labelTex('KEEP OUT', { w: 512, h: 200, bg: '#f6ead0', fg: '#b3261e', border: '#b3261e', font: '900 110px "TikTok Sans", sans-serif' }))); sg.position.set(2.4, 2.4, 1.7); sg.rotation.y = -0.25; g.add(sg);
  return { g, hinge, inside, leak, pos: g.position.clone() }; }

// ------------------------------------------------------------------ the world
export function lavaWorld(E) {
  const root = new THREE.Group(); root.name = 'jumpton'; E.scene.add(root);
  const R = rng(41);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), new THREE.MeshStandardMaterial({ map: groundTex(), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const st = new THREE.Group(); root.add(st);
  const road = mesh(new THREE.PlaneGeometry(12, 170), new THREE.MeshStandardMaterial({ map: paveTex(3, 42), roughness: 0.9 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 50); st.add(road);
  const sq = mesh(new THREE.CircleGeometry(19, 48), new THREE.MeshStandardMaterial({ map: paveTex(9, 9), roughness: 0.9 }), { cast: false }); sq.rotation.x = -Math.PI / 2; sq.position.set(JT.SQUARE.x, 0.04, JT.SQUARE.z); st.add(sq);
  const vroad = mesh(new THREE.PlaneGeometry(10, 120), mat('#c9a77f'), { cast: false }); vroad.rotation.x = -Math.PI / 2; vroad.position.set(0, 0.035, -128); st.add(vroad);
  // houses
  const houses = {};
  for (const [key, x, z, pi] of HOUSES) { const P = PAL[pi]; const h = stiltHouse({ wall: P[0], roof: P[1], door: P[2], shutter: P[3], para: key === 'huss' ? null : (pi % 2 ? P[4] : null), hammock: key === 'huss' });
    h.position.set(x, 0, z); h.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; houses[key] = h; if (key === 'huss') root.add(bake(h)); else st.add(h); }
  // the school (bigger, flat roof, sign)
  const sc = stiltHouse({ wall: '#ffd27a', roof: '#e2574c', door: '#3d8bd9', shutter: '#3fb5a3', w: 24, d: 13, h: 7.0 }); sc.position.copy(JT.SCHOOL); sc.rotation.y = -Math.PI / 2; st.add(sc); houses.school = sc;
  const ss = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.7), texMat(labelTex('SCHOOL', { w: 768, h: 160, bg: '#3d8bd9', fg: '#ffffff', border: '#ffffff', font: '900 120px "TikTok Sans", sans-serif' }))); ss.position.set(0, 3.2 + 7.0 - 1.25, 6.92); sc.add(ss);
  // lamps (and the lamp post somebody lives on)
  for (const s of [-1, 1]) for (let z = -24; z < 120; z += 18) { if (s < 0 && (Math.abs(z - JT.POST.z) < 8 || z === 30)) continue; const l = lamp(); l.position.set(s * 8.6, 0, z + (s > 0 ? 9 : 0)); st.add(l); }
  const lh = lampHome(); lh.position.copy(JT.POST); lh.rotation.y = Math.PI / 2; root.add(bake(lh));
  // trampolines on the sidewalks
  const tramps = JT.TRAMPS.map(([x, z]) => { const t = trampoline(); t.position.set(x, 0, z); st.add(t); return t; });
  // the square: the Mayor's chair, the RULE sign, the clock tower, planters
  const mc = mayorChair(); mc.position.copy(JT.MAYOR); st.add(mc);
  const rs = ruleSign(); rs.position.copy(JT.RULE); rs.rotation.y = 0.55; st.add(rs);
  const ct = clockTower(); ct.g.position.copy(JT.CLOCK); root.add(ct.g);
  for (const [x, z] of [[-9, -30], [9, -30], [-17, -38], [17, -52]]) { const pt = mesh(cyl(1.5, 1.3, 1.2, 14), mat('#d9c7a6')); pt.position.set(x, 0.6, z); st.add(pt);
    for (let i = 0; i < 7; i++) { const f = mesh(sphere(0.5, 8, 6), mat(i % 2 ? '#3fae4f' : ['#ff5a5a', '#ffd54a', '#ff8fb8'][i % 3])); f.position.set(x + Math.cos(i) * 0.8, 1.5 + (i % 3) * 0.15, z + Math.sin(i) * 0.8); st.add(f); } }
  // beach and sea (east)
  const sand = mesh(box(46, 1.0, 600), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 }), { cast: false }); sand.position.set(98, 0.5, 40); st.add(sand);
  const st2 = seaTex(); const sea = mesh(new THREE.PlaneGeometry(1400, 3000), new THREE.MeshStandardMaterial({ map: st2, roughness: 0.25, metalness: 0.05 }), { cast: false }); sea.rotation.x = -Math.PI / 2; sea.position.set(816, 0.35, 0); root.add(sea);
  for (const [x, z, r, h] of [[420, -300, 70, 60], [560, 120, 90, 80], [380, 380, 50, 40], [700, -40, 60, 50]]) { const is = mesh(cone(r, h, 9), mat('#3f8f6a', { flat: true }), { cast: false }); is.position.set(x, h / 2 - 2, z); root.add(is); }
  // palms: along the street, around the square, on the beach
  const busy = (x, z) => Math.abs(x) < 10.5 || HOUSES.some(([, hx, hz]) => Math.abs(x - hx) < 9 && Math.abs(z - hz) < 9) || (Math.abs(x - JT.SCHOOL.x) < 10 && Math.abs(z - JT.SCHOOL.z) < 15) || Math.hypot(x - JT.SQUARE.x, z - JT.SQUARE.z) < 22 || Math.hypot(x - JT.CLOCK.x, z - JT.CLOCK.z) < 9;
  let pn = 0;
  for (let i = 0; i < 150; i++) { const x = (R() - 0.5) * 150, z = -70 + R() * 200; if (x > 72 || busy(x, z)) continue; const p = palm(0.85 + R() * 0.45, 0.2 + R() * 0.5, 100 + i); p.position.set(x, 0, z); st.add(p); pn++; }
  for (let i = 0; i < 26; i++) { const x = 80 + R() * 22, z = -120 + i * 12 + R() * 6; const p = palm(0.9 + R() * 0.4, 0.5 + R() * 0.4, 300 + i); p.position.set(x, 1.0, z); st.add(p); }
  for (const [x, z] of [[-11.5, 12], [11.5, 34], [-11.5, 74], [11.5, 64], [-24, -38], [24, -36]]) { const p = palm(1.05, 0.35, 500 + x + z); p.position.set(x, 0, z); st.add(p); }
  // jungle around the volcano's foot and the town edge
  const bush = [];
  for (let i = 0; i < 700; i++) { const a = R() * Math.PI * 2, r = JT.VR * (0.45 + R() * 0.6); const x = JT.VOLC.x + Math.cos(a) * r, z = JT.VOLC.z + Math.sin(a) * r;
    if (z > JT.VOLC.z && Math.abs(x) < 12) continue; if (z > -80) continue; const y = volY(x, z); if (y > 52) continue; bush.push([x, Math.max(0, y) - 0.5, z, 2.2 + R() * 3]); }
  for (let i = 0; i < 160; i++) { const x = (R() < 0.5 ? -1 : 1) * (42 + R() * 70), z = -90 + R() * 240; if (x > 70) continue; bush.push([x, 0, z, 1.6 + R() * 2.2]); }
  root.add(jungle(bush));
  root.add(volcano());
  bake(st);

  // ---------------- lava (street plane + volcano channel share a material; lip blobs and crater pool use an edge-less copy)
  const lm = lavaMaterial(true), lm2 = lavaMaterial(false); lm.uniforms.uTex.value = lm2.uniforms.uTex.value = lavaTex();
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(230, 340, 92, 136), lm); plane.rotation.x = -Math.PI / 2; plane.position.set(-40, 0.55, 20); plane.frustumCulled = false; root.add(plane);
  const ch = channel(lm); root.add(ch);
  const lipG = new THREE.SphereGeometry(1, 14, 8), lips = [];
  for (let i = 0; i < 34; i++) { const b = new THREE.Mesh(lipG, lm2); b.userData.x = -66 + i * 4.0 + (R() - 0.5) * 1.2; b.userData.s = 1.6 + R() * 1.2; b.frustumCulled = false; root.add(b); lips.push(b); }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(JT.VR0 * 0.86, 40), lm2); pool.rotation.x = -Math.PI / 2; pool.position.set(JT.VOLC.x, JT.VH - 13, JT.VOLC.z); root.add(pool);
  const cglow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#ff8a3d'), transparent: true, depthWrite: false, opacity: 0.55, fog: false, blending: THREE.AdditiveBlending })); cglow.scale.set(120, 70, 1); cglow.position.set(JT.VOLC.x, JT.VH + 10, JT.VOLC.z); root.add(cglow);
  const smokeM = new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, opacity: 0.6, color: '#8a8a90' });
  const smoke = []; for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(smokeM); s.userData.ph = i / 9; s.userData.dx = (R() - 0.5) * 30; root.add(s); smoke.push(s); }
  const door = tinyDoor(); root.add(door.g);
  // sky puffs (follow the camera)
  const sky = new THREE.Group(); root.add(sky); const puffM = new THREE.SpriteMaterial({ map: cloudTex(), transparent: true, depthWrite: false, fog: false, opacity: 0.95 });
  for (let i = 0; i < 11; i++) { const p = new THREE.Sprite(puffM); const a = i / 11 * Math.PI * 2; p.position.set(Math.cos(a) * 320, 140 + R() * 70, Math.sin(a) * 320); p.scale.set(130 + R() * 70, 58 + R() * 22, 1); sky.add(p); }

  let still = null, lavaS = { front: -1e5, level: 0.55, jelly: 0, wobble: 0, glow: 1 };
  const edgeZ = (x, t) => lavaS.front + Math.sin(x * 0.45 + t * 2.0) * 0.9 + Math.sin(x * 1.3) * 0.4;
  const api = { root, houses, tramps, clock: ct, door, plane, sky, puffM, smokeM, cglow, pool,
    freeze(v) { still = v; },
    // lava state: front (world z of the leading edge), level (surface y), jelly 0..1, wobble 0..1
    lava(o = {}) { Object.assign(lavaS, { front: -1e5, level: 0.55, jelly: 0, wobble: 0, glow: 1 }, o); },
    lavaEdge: (x, t) => edgeZ(x, t),
    night(on) { glassM.emissiveIntensity = on ? 0.9 : 0; lampM.emissiveIntensity = on ? 1.4 : 0.35; puffM.opacity = on ? 0.18 : 0.95; smokeM.color.set(on ? '#4a4050' : '#8a8a90'); cglow.material.opacity = on ? 0.9 : 0.55; },
    tick(E, t) {
      const tt = still ?? t;
      st2.offset.set((tt * 0.01) % 1, (tt * 0.02) % 1);
      sky.position.set(E.camera.position.x, 0, E.camera.position.z);
      for (const m of [lm, lm2]) { m.uniforms.uTime.value = tt; m.uniforms.uJelly.value = lavaS.jelly; m.uniforms.uWobble.value = lavaS.wobble; m.uniforms.uGlow.value = lavaS.glow; }
      lm.uniforms.uFront.value = lavaS.front; lm2.uniforms.uFront.value = 1e5;
      const on = lavaS.front > -1e4; plane.visible = on && lavaS.front > -170; ch.visible = on; plane.position.y = lavaS.level;
      for (const b of lips) { const x = b.userData.x, z = edgeZ(x, tt) - 0.9, vis = on && lavaS.front > -150 && lavaS.front < 200 && lavaS.jelly < 0.5;
        b.visible = vis; if (!vis) continue; const s = b.userData.s * (1 + 0.08 * Math.sin(tt * 6 + x));
        b.position.set(x, lavaS.level - 0.15, z); b.scale.set(s * 1.4, s * 0.55, s); }
      for (const s of smoke) { const ph = (tt * 0.05 + s.userData.ph) % 1; s.position.set(JT.VOLC.x + s.userData.dx * (0.4 + ph), JT.VH + 8 + ph * 90, JT.VOLC.z - ph * 30); s.scale.setScalar(30 + ph * 70); s.material.opacity = 0.6; }
      smokeM.opacity = 0.55;
    } };
  api.night(false);
  return api;
}
