// Neon Town: every dance battle costs a colour. A round light-up dance floor, towers with equalizer windows, a disco-ball moon,
// giant speakers, moving light beams, a crowd that dances on the beat, and the champion's throne built out of speakers.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, texMat, canvasTex, roundRect, rng, clamp, lerp } from './lib.js';
import { skyDome } from './world_sun.js';
import { glowSpr, screen } from './kit.js';
import { knitCuff } from './shapes.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, at = (m, x, y, z, p) => { m.position.set(x, y, z); p.add(m); return m; };
export const NEON = ['#ff2fa0', '#00e5ff', '#ffe600', '#39ff6a', '#ff7a1a', '#9a4dff', '#ff3b4e', '#2f7bff'];
const bm = new Map(); export const glowM = (c, o = {}) => { const k = c + JSON.stringify(o); if (!bm.has(k)) bm.set(k, new THREE.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false, fog: false }, o))); return bm.get(k); };
export const FR = 13;                                                 // radius of the dance floor

// values shared by all moving light: beat number, seconds, energy, how gray the town is, where the colours are already back, floor wave
export const U = { uBeat: { value: 0 }, uT: { value: 0 }, uE: { value: 1 }, uGray: { value: 0 }, uHeal: { value: 0 }, uWave: { value: new THREE.Vector4(0, 0, 0, 0) }, uWave2: { value: new THREE.Vector4(0, 0, 0, 0) }, uWC: { value: new THREE.Color('#ffffff') }, uParty: { value: 1 },
  fogC: { value: new THREE.Vector3(0.24, 0.07, 0.42) }, fogR: { value: new THREE.Vector2(60, 340) } };
const GL = `
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 hueC(float h){ return clamp(abs(fract(h + vec3(0.0, 0.6667, 0.3333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
vec3 neonC(float k){ k = floor(mod(k, 8.0)); return k < 1.0 ? vec3(1.0, 0.16, 0.62) : k < 2.0 ? vec3(0.0, 0.88, 1.0) : k < 3.0 ? vec3(1.0, 0.86, 0.0) : k < 4.0 ? vec3(0.20, 1.0, 0.40) : k < 5.0 ? vec3(1.0, 0.46, 0.08) : k < 6.0 ? vec3(0.62, 0.30, 1.0) : k < 7.0 ? vec3(1.0, 0.22, 0.30) : vec3(0.16, 0.46, 1.0); }
float lumi(vec3 c){ return dot(c, vec3(0.30, 0.55, 0.15)); }`;

// ------------------------------------------------------------------ towers with equalizer windows
function towers() {
  const R = rng(77), L = [];
  for (let i = 0; i < 62; i++) { const a = (i / 62) * PI * 2 + (R() - 0.5) * 0.07, ring = i % 3, r = [58, 92, 138][ring] + R() * 16, w = 9 + R() * 9, h = [20, 42, 70][ring] * (0.7 + R() * 0.75); if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.20 && ring < 2) continue; L.push([Math.sin(a) * r, -Math.cos(a) * r, w, h, 9 + R() * 8, a, R(), i]); }
  const g = new THREE.BoxGeometry(1, 1, 1), n = L.length, aS = new Float32Array(n), aA = new Float32Array(n * 3), aB = new Float32Array(n * 3), C = new THREE.Color();
  const m = new THREE.ShaderMaterial({ uniforms: U, fog: false, toneMapped: false,
    vertexShader: `attribute float aS; attribute vec3 aA, aB; varying vec3 vP, vN, vSz, vA, vB; varying float vS, vZ;
      void main(){ vSz = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vP = position * vSz; vN = normal; vS = aS; vA = aA; vB = aB; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uBeat, uE, uGray, uT; uniform vec3 fogC; uniform vec2 fogR; varying vec3 vP, vN, vSz, vA, vB; varying float vS, vZ; ${GL}
      float bx(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
      void main(){ vec3 c = vec3(0.060, 0.028, 0.150);
        if (abs(vN.y) < 0.5) { bool sd = abs(vN.x) > 0.5; float u = sd ? vP.z : vP.x, hw = 0.5 * (sd ? vSz.z : vSz.x), v = vP.y + 0.5 * vSz.y; if (sd) c *= 0.72;
          float n = max(2.0, floor(2.0 * hw / 2.7)), cu = (u + hw) / (2.0 * hw) * n, rows = floor(vSz.y / 2.9), cv = v / vSz.y * rows, col = floor(cu), row = floor(cv);
          float wx = clamp(fwidth(cu) * 0.7, 0.01, 0.5), wy = clamp(fwidth(cv) * 0.7, 0.01, 0.5), w = bx(fract(cu), 0.18, 0.82, wx) * bx(fract(cv), 0.24, 0.80, wy) * (1.0 - smoothstep(0.35, 0.8, max(wx, wy))) + 0.33 * smoothstep(0.35, 0.8, max(wx, wy));
          float k = floor(uBeat * 2.0), q = fract(uBeat * 2.0), s = col * 7.3 + vS * 91.0 + (sd ? 40.0 : 0.0), lv = mix(h1(s + k * 3.1), h1(s + (k + 1.0) * 3.1), smoothstep(0.35, 1.0, q)); lv = (0.12 + 0.80 * lv) * (0.35 + 0.65 * uE);
          float on = step((row + 0.5) / rows, lv); vec3 lc = mix(vA, vB, clamp((row + 0.5) / rows * 1.2, 0.0, 1.0)); float st = step(0.80, h2(vec2(col + vS * 57.0, row)));
          c += w * mix(vec3(0.05, 0.035, 0.13) + st * vec3(0.34, 0.22, 0.40), lc * 1.05, on);
          float e = min(hw - abs(u), vSz.y - v), ew = max(fwidth(u), 0.02); c = mix(c, vB * 1.2, (1.0 - smoothstep(0.20, 0.20 + ew * 1.6 + 0.10, e)) * 0.95); }
        else { float e = min(0.5 * vSz.x - abs(vP.x), 0.5 * vSz.z - abs(vP.z)); c = mix(c, vB, 1.0 - smoothstep(0.3, 0.6, e)); }
        c = mix(c, vec3(lumi(c)) * 0.75 + 0.03, uGray); vec3 fc = mix(fogC, vec3(lumi(fogC)) + 0.10, uGray); c = mix(c, fc, 0.82 * smoothstep(fogR.x, fogR.y, vZ)); gl_FragColor = vec4(c, 1.0); }` });
  const im = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  L.forEach(([x, z, w, h, d, a, s, i], j) => { M.compose(V3(x, h / 2 - 1, z), q.setFromAxisAngle(V3(0, 1, 0), -a), V3(w, h, d)); im.setMatrixAt(j, M); aS[j] = s; const p = [[0, 5], [1, 7], [0, 4], [3, 1], [5, 0], [7, 1], [2, 4], [5, 1]][i % 8]; C.set(NEON[p[0]]).convertLinearToSRGB().toArray(aA, j * 3); C.set(NEON[p[1]]).convertLinearToSRGB().toArray(aB, j * 3); });
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 1)); g.setAttribute('aA', new THREE.InstancedBufferAttribute(aA, 3)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(aB, 3)); im.frustumCulled = false; im.castShadow = im.receiveShadow = false; return im;
}

// ------------------------------------------------------------------ floors: light tiles (inside) and dark glass with a glowing grid (outside)
function lightFloor(geo, inside) {
  const m = new THREE.MeshStandardMaterial({ color: inside ? '#150a30' : '#0d0624', roughness: 0.92, metalness: 0.0 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vWp; uniform float uBeat, uE, uGray, uHeal, uT, uParty; uniform vec4 uWave, uWave2; uniform vec3 uWC;\n${GL}\n` + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
      { float r = length(vWp.xz), b = fract(uBeat), k = floor(uBeat), g = uGray * (1.0 - step(r, uHeal)); vec3 e = vec3(0.0);
        ${inside ? `vec2 q = vWp.xz / 2.0, id = floor(q), f = abs(fract(q) - 0.5); float aa = clamp(fwidth(q.x) + fwidth(q.y), 0.004, 0.3), tl = 1.0 - smoothstep(0.445 - aa, 0.445 + aa, max(f.x, f.y));
        float hs = h2(id + k * vec2(3.7, 1.9)), on = step(0.42, hs), dk = exp(-b * 2.6); vec3 tc = neonC(floor(h2(id * 1.7 + k * vec2(5.1, 9.2)) * 8.0));
        float rg = exp(-pow((r - b * 17.0) / 1.7, 2.0)) * (1.0 - b);
        e = tl * (tc * on * (0.30 + 0.62 * dk) * uParty + mix(vec3(0.10, 0.03, 0.26), vec3(0.34, 0.10, 0.62), 0.5 * uE) * 0.32 + neonC(k) * rg * 0.55 * uParty * uE);
        e += (1.0 - tl) * mix(vec3(0.55, 0.25, 1.0), neonC(k + 1.0), 0.5 * uParty) * (0.40 + 0.30 * dk * uE);`
      : `vec2 q = vWp.xz / 7.0; vec2 f = abs(fract(q) - 0.5), w = fwidth(q) * 1.1 + 0.010; float ln = max(smoothstep(0.5 - w.x, 0.5, f.x), smoothstep(0.5 - w.y, 0.5, f.y)); e = mix(vec3(0.85, 0.12, 0.85), vec3(0.10, 0.65, 1.0), 0.5 + 0.5 * sin(r * 0.05 - uT)) * ln * 0.55 * exp(-r * 0.010) * smoothstep(${(FR + 1).toFixed(1)}, 34.0, r);`}
        e = mix(e, vec3(lumi(e)) * 0.55, g);
        for (int i = 0; i < 2; i++) { vec4 W = i == 0 ? uWave : uWave2; if (W.w > 0.001) { float d = length(vWp.xz - W.xy) - W.z; e += uWC * W.w * (exp(-d * d * 3.2) + 0.35 * exp(-max(0.0, -d) * 0.9) * step(d, 0.0)); } }
        totalEmissiveRadiance += e * e * 1.15; }`); };
  m.customProgramCacheKey = () => 'neonfloor' + inside; const s = new THREE.Mesh(geo, m); s.rotation.x = -PI / 2; s.receiveShadow = true; return s;
}

// ------------------------------------------------------------------ the moon is a disco ball
function moon() {
  const m = new THREE.ShaderMaterial({ uniforms: U, fog: false, toneMapped: false, vertexShader: 'varying vec3 vP, vN; void main(){ vP = normalize(position); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uBeat, uGray, uT; varying vec3 vP, vN; ${GL}
      void main(){ float la = asin(clamp(vP.y, -1.0, 1.0)), n = 22.0, row = floor((la / 3.14159 + 0.5) * n), cl = max(4.0, floor(cos((row + 0.5) / n * 3.14159 - 1.5708) * 44.0)), lo = (atan(vP.z, vP.x) / 6.28318 + 0.5 + uT * 0.012) * cl, f = max(abs(fract(lo) - 0.5), abs(fract((la / 3.14159 + 0.5) * n) - 0.5));
        float h = h2(vec2(floor(lo), row)), tw = 0.5 + 0.5 * sin(uT * 2.2 + h * 40.0), fa = clamp(vN.z, 0.0, 1.0); vec3 a = mix(vec3(0.62, 0.42, 1.0), vec3(1.0, 0.62, 0.92), h), c = a * (0.34 + 0.62 * fa * (0.45 + 0.55 * h)) + step(0.80, h) * pow(tw, 5.0) * mix(vec3(1.0), neonC(floor(h * 80.0)), 0.45) * 0.9; c *= 1.0 - 0.62 * smoothstep(0.42, 0.49, f); c = mix(c, vec3(lumi(c)), uGray); gl_FragColor = vec4(c, 1.0); }` });
  const g = new THREE.Group(); at(glowSpr('214,120,255', 150, 0.62), 0, 0, -8, g); g.add(new THREE.Mesh(new THREE.SphereGeometry(27, 48, 32), m)); at(mesh(cyl(1.6, 1.6, 7, 10), glowM('#c9b8ff'), { cast: false }), 0, 29, 0, g); return g;
}

// ------------------------------------------------------------------ box with glowing edges, loudspeaker, light beam
export function edged(w, h, d, body, edge, t = 0.16, r = 0.12) { const g = new THREE.Group(); at(mesh(rbox(w, h, d, r), mat(body, { roughness: 0.5 })), 0, h / 2, 0, g); const E = glowM(edge), e = 0.02;
  for (const s of [-1, 1]) { at(mesh(box(t, h - 0.1, t), E, { cast: false }), s * (w / 2 - t * 0.35 + e), h / 2, d / 2 - t * 0.35 + e, g); at(mesh(box(t, t, d - 0.1), E, { cast: false }), s * (w / 2 - t * 0.35 + e), h - t * 0.35 + e, 0, g); }
  at(mesh(box(w - 0.1, t, t), E, { cast: false }), 0, h - t * 0.35 + e, d / 2 - t * 0.35 + e, g); return g; }
export function speaker(w = 5, h = 8, d = 4, edge = '#ff2fa0') { const g = edged(w, h, d, '#1b1034', edge); g.userData.cones = []; const add = (y, r) => { const q = new THREE.Group(); at(q, 0, y, d / 2 + 0.05, g); const rim = at(mesh(torus(r, r * 0.09, 10, 40), glowM(edge), { cast: false }), 0, 0, 0, q); rim.receiveShadow = false; const c = at(mesh(cyl(r * 0.94, r * 0.40, r * 0.42, 40), mat('#2c1a50', { roughness: 0.6 }), { cast: false }), 0, 0, -r * 0.14, q); c.rotation.x = PI / 2; const dome = at(mesh(sphere(r * 0.36, 24, 14), mat('#6a48c0', { roughness: 0.35 }), { cast: false }), 0, 0, 0.0, q); dome.scale.z = 0.7; const k = new THREE.Group(); k.add(c, dome); q.add(k); g.userData.cones.push(k); };
  add(h * 0.34, Math.min(w * 0.40, h * 0.29)); add(h * 0.78, Math.min(w * 0.24, h * 0.17)); g.userData.pulse = (b, e = 1) => { const k = Math.exp(-(((b % 1) + 1) % 1) * 5) * e; for (const c of g.userData.cones) { c.position.z = 0.30 * k; c.scale.set(1 + 0.05 * k, 1 + 0.05 * k, 1 + 0.6 * k); } }; return g; }
const beamGeo = (() => { const g = new THREE.CylinderGeometry(0.05, 1, 1, 28, 1, true); g.translate(0, -0.5, 0); return g; })();
export function beam(color, r = 3.4, L = 46) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false, uniforms: { col: { value: new THREE.Color(color).convertLinearToSRGB() }, k: { value: 0.3 }, uGray: U.uGray },
  vertexShader: 'varying float vV; varying vec3 vN, vE; void main(){ vV = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vE = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 col; uniform float k, uGray; varying float vV; varying vec3 vN, vE; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vE))), 2.2); vec3 c = mix(col, vec3(dot(col, vec3(0.33))), uGray); gl_FragColor = vec4(c * k * f * (0.10 + 0.90 * vV * vV), 1.0); }' });
  const b = new THREE.Mesh(beamGeo, m); b.scale.set(r, L, r); b.castShadow = b.receiveShadow = false; b.renderOrder = 6; b.frustumCulled = false; b.userData.noAura = true; b.userData.aim = (from, to) => { b.position.copy(from); b.quaternion.setFromUnitVectors(V3(0, -1, 0), to.clone().sub(from).normalize()); }; b.userData.k = (v) => { m.uniforms.k.value = v; b.visible = v > 0.004; }; return b; }

// ------------------------------------------------------------------ hundreds of dancing spectators
const faceT = (mood) => canvasTex(128, 128, (x) => { x.fillStyle = '#14101f'; x.beginPath(); x.ellipse(44, 52, 8, 12, 0, 0, 7); x.ellipse(84, 52, 8, 12, 0, 0, 7); x.fill(); x.strokeStyle = '#14101f'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); if (mood === 'joy') { x.arc(64, 74, 19, 0, PI); x.closePath(); x.fillStyle = '#5a1430'; x.fill(); } else if (mood === 'flat') { x.moveTo(50, 86); x.lineTo(78, 86); } else x.arc(64, 98, 15, PI * 1.15, PI * 1.85); x.stroke(); });
export function crowd() {
  const R = rng(5), P = [], root = new THREE.Group();
  for (let row = 0; row < 4; row++) { const r = 19.4 + row * 3.4, y = 0.9 + row * 2.1, n = 44 + row * 6; for (let i = 0; i < n; i++) { const a = ((i + (row % 2) * 0.5) / n) * PI * 2 - PI, da = Math.abs(a); if (da < 0.52 + 0.02 * row) continue; const q = R(), c = Math.floor(R() * 8); P.push({ x: Math.sin(a) * r + (R() - 0.5) * 0.5, z: -Math.cos(a) * r + (R() - 0.5) * 0.4, y, ry: Math.PI - a + PI, r, a: da, front: da > 2.05, ph: R(), s: 1.15 + 0.35 * R(), c, hair: Math.floor(R() * 8), skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][Math.floor(R() * 6)], stick: q < 0.55 }); } }
  const n = P.length, mk = (g, m) => { const im = new THREE.InstancedMesh(g, m, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, new THREE.Color('#fff')); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; root.add(im); return im; }, W = () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
  const body = mk(rbox(1.24, 1.5, 0.74, 0.12, 1), W()), head = mk(rbox(0.98, 0.92, 0.92, 0.26, 2), W()), hair = mk(rbox(1.04, 0.42, 0.98, 0.16, 1), W()), aL = mk(rbox(0.42, 1.2, 0.42, 0.10, 1), W()), aR = mk(rbox(0.42, 1.2, 0.42, 0.10, 1), W()), st = mk(box(0.16, 1.25, 0.16), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
  const faces = {}; for (const k of ['joy', 'flat', 'sad']) { const f = mk(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: faceT(k), transparent: true, alphaTest: 0.4, fog: true })); faces[k] = f; }
  const M = new THREE.Matrix4(), RT = new THREE.Matrix4(), LM = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), C = new THREE.Color(), O = V3(1, 1, 1), HID = new THREE.Matrix4().makeScale(0, 0, 0);
  const set = (im, i, x, y, z, rx = 0, ry = 0, rz = 0, s = O) => { LM.compose(V3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s); M.multiplyMatrices(RT, LM); im.setMatrixAt(i, M); };
  // mode: hype | calm | still | stomp | huss;  gray: 0..1;  heal: radius inside which the colours are back
  const update = (b, { mode = 'hype', gray = 0, heal = -1, front = true, back = true, face = mode === 'still' ? 'flat' : 'joy', stamp = 0 } = {}) => {
    for (const k in faces) faces[k].visible = k === face;
    P.forEach((p, i) => { if ((p.front && !front) || (!p.front && !back)) { for (const im of root.children) im.setMatrixAt(i, HID); return; }
      const g = gray > 0.5 && p.r > heal, f = ((b % 1) + 1) % 1, sy = mode === 'stomp' || mode === 'huss'; let up = 0, l = 0.15, r = 0.15, lz = -0.10, rz = 0.10, rl = 0;
      if (mode === 'hype') { const w = (b + p.ph * 0.18) * PI; up = 0.42 * Math.abs(Math.sin(w)); l = 2.75 + 0.35 * Math.sin(w * 2 + p.ph * 6); r = 2.75 - 0.35 * Math.sin(w * 2 + p.ph * 6); if (p.ph < 0.25) l = 0.3; lz = -0.25 + 0.25 * Math.sin(w); rz = 0.25 + 0.25 * Math.sin(w); rl = 0.10 * Math.sin(w); }
      else if (mode === 'calm') { const w = (b * 0.5 + p.ph) * PI; up = 0.06 * Math.abs(Math.sin(w)); rl = 0.04 * Math.sin(w); if (p.stick) r = 2.4 + 0.2 * Math.sin(w); }
      else if (mode === 'stomp') { const on = p.ph <= stamp; up = on && f > 0.55 ? 0.42 * Math.sin((f - 0.55) / 0.45 * PI) : 0; l = r = on ? 0.2 + 0.9 * (f > 0.55 ? 1 : Math.exp(-f * 6)) : 0.1; }
      else if (mode === 'huss') { const m = ((b % 4) + 4) % 4, h = (t0) => { const a = m - t0; return a > -0.12 && a < 0.5 ? (a < 0 ? 1 + a / 0.12 : a < 0.28 ? 1 : 1 - (a - 0.28) / 0.22) : 0; }, j = m > 2.4 && m < 3.8 ? Math.sin((m - 2.4) / 1.4 * PI) : 0; r = 0.2 + 1.4 * Math.max(h(0), h(1)) + 2.6 * j; l = 0.2 + 1.4 * h(0.5) + 2.6 * j; up = 0.7 * j; }
      RT.compose(V3(p.x, p.y + up * p.s, p.z), q.setFromEuler(e.set(0, p.ry, rl)), V3(p.s, p.s, p.s));
      set(body, i, 0, 0.95, 0); set(head, i, 0, 2.16, 0.02); set(hair, i, 0, 2.56, -0.05); for (const k in faces) if (faces[k].visible) set(faces[k], i, 0, 2.14, 0.50);
      const arm = (im, s, a, z) => { const c = Math.cos(a), n = Math.sin(a); LM.compose(V3(s * 0.84, 1.52 - 0.5 * c * Math.cos(z), 0.5 * n), q.setFromEuler(e.set(-a, 0, z)), O); M.multiplyMatrices(RT, LM); im.setMatrixAt(i, M); return M; };
      arm(aL, -1, l, lz); arm(aR, 1, r, rz); if (p.stick && !g && mode !== 'still') { LM.compose(V3(0, -1.0, 0), q.setFromEuler(e.set(0.5, 0, 0)), O); M.multiply(LM); st.setMatrixAt(i, M); } else st.setMatrixAt(i, HID);
      const col = (im, h, d = 1) => { C.set(h); if (g) { const y = 0.30 * C.r + 0.55 * C.g + 0.15 * C.b; C.setRGB(y * 0.55 + 0.06, y * 0.57 + 0.065, y * 0.62 + 0.075); } im.setColorAt(i, C); };
      col(body, NEON[p.c]); col(aL, NEON[p.c]); col(aR, NEON[p.c]); col(head, p.skin); col(hair, ['#ffe600', '#1a1024', '#00e5ff', '#ff2fa0', '#5a2a18', '#f4f0ff', '#1a1024', '#ff7a1a'][p.hair]); col(st, NEON[(p.c + 2) % 8]); for (const k in faces) faces[k].setColorAt(i, C.set('#ffffff')); });
    for (const im of root.children) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } };
  root.userData = { update, list: P }; return root;
}
function stands() { const g = new THREE.Group(), E = ['#ff2fa0', '#00e5ff', '#9a4dff', '#ffe600'].map((c) => glowM(c)); for (let row = 0; row < 4; row++) { const r = 17.6 + row * 3.4, h = 0.9 + row * 2.1, len = PI * 2 - 1.0; const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true, PI - len / 2 + PI, len), mat('#1c0f3c', { side: THREE.DoubleSide, roughness: 0.6 })); q.receiveShadow = true; at(q, 0, h / 2, 0, g);
    const top = new THREE.Mesh(new THREE.RingGeometry(r, r + 3.5, 72, 1, -PI / 2 + 0.5, len), mat('#241350', { side: THREE.DoubleSide, roughness: 0.6 })); top.rotation.x = -PI / 2; top.rotation.z = PI; top.position.y = h; g.add(top); const e = new THREE.Mesh(new THREE.TorusGeometry(r, 0.13, 6, 90, len), E[row]); e.rotation.x = PI / 2; e.rotation.z = -PI / 2 + 0.5 ; e.position.y = h; g.add(e); } return g; }

// ------------------------------------------------------------------ the throne
function throne() { const g = new THREE.Group(), cones = []; const sp = (x, y, z, w, h, d, c) => { const s = speaker(w, h, d, c); at(s, x, y, z, g); cones.push(s); return s; };
  at(edged(17, 2.0, 9, '#1a0e36', '#ff2fa0'), 0, 0, 0, g); at(edged(12.5, 2.0, 7.4, '#22124a', '#00e5ff'), 0, 2.0, -0.6, g); at(edged(8.6, 2.0, 6.0, '#2a1758', '#ffe600'), 0, 4.0, -1.0, g);
  sp(-7.4, 2.0, -1.4, 4.4, 8.4, 4.4, '#9a4dff'); sp(7.4, 2.0, -1.4, 4.4, 8.4, 4.4, '#9a4dff'); sp(-11.4, 0, -2.4, 4.6, 6.4, 4.4, '#00e5ff'); sp(11.4, 0, -2.4, 4.6, 6.4, 4.4, '#00e5ff');
  const seat = new THREE.Group(); at(seat, 0, 6.0, -1.4, g); const v = mat('#3a1a78', { roughness: 0.55 }); at(mesh(rbox(5.4, 1.5, 3.8, 0.4, 5), v), 0, 0.75, 0.3, seat); at(mesh(rbox(5.4, 7.6, 1.2, 0.5, 5), v), 0, 4.6, -1.7, seat); for (const s of [-1, 1]) at(mesh(rbox(1.0, 3.0, 4.0, 0.4, 5), v), s * 2.9, 1.5, 0.3, seat);
  const tri = new THREE.Group(); at(tri, 0, 9.0, -1.7, seat); const bar = (a) => { const m = at(mesh(rbox(5.4, 0.42, 0.42, 0.18), glowM('#ffffff'), { cast: false }), Math.sin(a) * -1.5, Math.cos(a) * 1.5, 0, tri); m.rotation.z = a; return m; }; bar(PI); bar(PI / 3); bar(-PI / 3); g.userData.tri = tri;
  g.userData.pulse = (b, e) => cones.forEach((c) => c.userData.pulse(b, e)); g.userData.seat = seat; return g; }

// ------------------------------------------------------------------ colour ribbon that flows from one point to another
export function ribbon(color, n = 46, wd = 0.62) { const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 6), UV = new Float32Array((n + 1) * 4), I = []; for (let i = 0; i <= n; i++) { UV.set([i / n, 0, i / n, 1], i * 4); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setIndex(I);
  const cols = (Array.isArray(color) ? color : [color]).map((c) => new THREE.Color(c).convertLinearToSRGB()), rb = Array.isArray(color);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false, uniforms: { col: { value: cols[0] }, a: { value: 0 }, b: { value: 1 }, t: { value: 0 }, rb: { value: rb ? 1 : 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 col; uniform float a, b, t, rb; varying vec2 vU; ${GL} void main(){ float s = vU.x, e = abs(vU.y - 0.5) * 2.0; float k = smoothstep(a, a + 0.05, s) * (1.0 - smoothstep(b - 0.05, b, s)); vec3 c = rb > 0.5 ? hueC(vU.y * 0.8 + s * 0.5 - t * 0.6) : col; float f = 0.90 + 0.10 * sin(s * 46.0 - t * 26.0); c = mix(c * f, vec3(1.0), 0.70 * pow(1.0 - e, 2.2)); gl_FragColor = vec4(c, k * (1.0 - smoothstep(0.72, 1.0, e))); }` });
  const r = new THREE.Mesh(g, m); r.frustumCulled = false; r.castShadow = false; r.renderOrder = 7; const p = V3(0, 0, 0), q = V3(0, 0, 0), d = V3(0, 0, 0), s = V3(0, 0, 0);
  // from, to: points; lift: height of the arc; tail/head: visible part 0..1
  r.userData.set = (from, to, tail, head, t, cam, { lift = 2.4, amp = 0.55, w = wd } = {}) => { const pt = (k, o) => { o.lerpVectors(from, to, k); o.y += lift * 4 * k * (1 - k) * 0.5 + Math.sin(k * 11 - t * 9) * amp * Math.sin(k * PI); o.x += Math.cos(k * 8 - t * 7) * amp * 0.6 * Math.sin(k * PI); return o; };
    for (let i = 0; i <= n; i++) { const k = i / n; pt(k, p); pt(Math.min(1, k + 0.01), q); if (k === 1) { pt(0.99, d); d.subVectors(p, d); } else d.subVectors(q, p); s.subVectors(cam.position, p).cross(d).normalize().multiplyScalar(w * (0.35 + 0.65 * Math.sin(Math.max(0.05, k) * PI))); P.set([p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z], i * 6); }
    g.attributes.position.needsUpdate = true; m.uniforms.a.value = tail; m.uniforms.b.value = head; m.uniforms.t.value = t; r.visible = head > tail + 0.02; }; return r; }

// ------------------------------------------------------------------ glowing clothes
const lum = (h) => { const c = new THREE.Color(h).convertLinearToSRGB(); return 0.30 * c.r + 0.55 * c.g + 0.15 * c.b; }, hex = (v) => '#' + [v, v * 1.01, v * 1.05].map((x) => Math.round(clamp(x) * 255).toString(16).padStart(2, '0')).join('');
export const gray = (h, k = 0.78, o = 0.06) => hex(lum(h) * k + o);
export const grayOf = (o) => { const q = Object.assign({}, o); for (const k of ['skin', 'shirt', 'sleeves', 'stripe', 'pants', 'shoes', 'sole', 'hairColor', 'beanie', 'pompom', 'scarf', 'mittens', 'tie', 'sash', 'capColor']) if (typeof q[k] === 'string') q[k] = gray(q[k]); q.face = Object.assign({}, o.face, { blush: false }); q.face = Object.assign({}, q.face, { gray: true }); return q; };
export function trim(h, c, { arms = [-0.30, -0.98], legs = [-0.80], belt = true, chest = false, sole = true } = {}) { const m = glowM(c), add = (g, p, y, z = 0) => at(mesh(g, m, { cast: false }), 0, y, z, p); for (const a of [h.armL, h.armR]) arms.forEach((y) => add(rbox(1.05, 0.13, 1.05, 0.06, 2), a, y)); for (const l of [h.legL, h.legR]) { legs.forEach((y) => add(rbox(1.05, 0.12, 1.05, 0.05, 2), l, y)); if (sole) add(rbox(1.09, 0.13, 1.22, 0.05, 2), l, -1.90, 0.07); } if (belt) add(rbox(2.07, 0.13, 1.07, 0.05, 2), h.body, 0.07); if (chest) add(rbox(2.07, 0.16, 1.07, 0.05, 2), h.body, 1.18); return h; }
// moving rainbow cloth
export function rainbowMat(k = 0.55) { const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }); m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.uT; sh.vertexShader = 'varying vec3 vLp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLp = position;'); sh.fragmentShader = `varying vec3 vLp; uniform float uT;\n${GL}\n` + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n vec3 rbw = hueC(vLp.y * 0.36 + vLp.x * 0.10 - uT * 0.35); rbw *= rbw; diffuseColor.rgb = rbw * 0.9;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += rbw * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'rainbow' + k; return m; }
export const PRISM = { name: 'prism', skin: '#c98d62', shirt: '#ffffff', style: 'plain', pants: '#170c30', shoes: '#f4f0ff', hair: 'none', hairColor: '#ffffff', face: {}, scale: 1.42, hi: true };
export function dressPrism(h) { const R = rainbowMat(), w = new THREE.Color('#ffffff'); h.torso.material = R; for (const a of [h.armL, h.armR]) a.children[0].material = R; trim(h, '#ffffff', { arms: [-1.02], legs: [-0.55, -1.2], belt: true });
  const col = mesh(knitCuff(0.96, 0.56, 0.62, 0.30, 0), mat('#ffffff', { roughness: 0.95 })); col.position.y = 1.98; h.body.add(col); const vis = new THREE.Group(); at(vis, 0, 0.76, 0.50, h.head); at(mesh(rbox(1.42, 0.40, 0.40, 0.16, 5), mat('#0c0618', { roughness: 0.15, metalness: 0.2 })), 0, 0, 0, vis); const band = at(mesh(rbox(1.26, 0.13, 0.06, 0.03), rainbowMat(1.6), { cast: false }), 0, 0, 0.20, vis); band.rotation.z = 0; h.visor = vis;
  const pyr = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.35, 4), new THREE.MeshStandardMaterial({ color: '#eafcff', roughness: 0.08, transparent: true, opacity: 0.62, emissive: '#9fe8ff', emissiveIntensity: 0.45 })); pyr.rotation.y = PI / 4; at(pyr, 0, 1.98, 0, h.head); const ed = new THREE.LineSegments(new THREE.EdgesGeometry(pyr.geometry), new THREE.LineBasicMaterial({ color: '#ffffff' })); pyr.add(ed); h.pyr = pyr; const gl = glowSpr('190,240,255', 3.6, 0.45); at(gl, 0, 2.0, 0, h.head); return h; }

export function neonWorld(E) {
  const root = new THREE.Group(); E.scene.add(root); const dome = skyDome(); root.add(dome);
  root.add(towers()); const inner = lightFloor(new THREE.CircleGeometry(FR, 96), true); inner.position.y = 0.0; root.add(inner); const outer = lightFloor(new THREE.RingGeometry(FR, 420, 96, 4), false); outer.position.y = -0.02; root.add(outer);
  const rim = []; [[FR + 0.18, 0.16], [FR + 1.05, 0.09]].forEach(([r, t]) => { const m = new THREE.MeshBasicMaterial({ color: '#ff2fa0', toneMapped: false, fog: false }), q = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 128), m); q.rotation.x = PI / 2; q.position.y = 0.06; root.add(q); rim.push(m); });
  const mo = moon(); mo.position.set(34, 104, -240); root.add(mo); const th = throne(); th.position.set(0, 0, -27); root.add(th);
  const scr = screen(30, 17, { px: 1024, frame: '#140a2c', bezel: 0.5, glow: 1.0 }); scr.position.set(0, 27.5, -38); scr.rotation.x = 0.10; root.add(scr); const fr = new THREE.Group(); at(fr, 0, 0, 0.1, scr); const fm = new THREE.MeshBasicMaterial({ color: '#00e5ff', toneMapped: false, fog: false }); for (const s of [-1, 1]) { at(mesh(box(0.35, 17.8, 0.35), fm, { cast: false }), s * 15.3, 0, 0, fr); at(mesh(box(30.9, 0.35, 0.35), fm, { cast: false }), 0, s * 8.8, 0, fr); } for (const s of [-1, 1]) at(mesh(cyl(0.7, 0.9, 24, 12), mat('#1c0f3c')), s * 11, 9, -40, root);
  const sp = []; for (const s of [-1, 1]) for (const [x, z, h, c] of [[15.6, -17.5, 11, '#ff2fa0'], [16.8, -12.5, 8, '#00e5ff']]) { const q = speaker(5.4, h, 4.6, c); q.position.set(s * x, 0, z); q.rotation.y = -s * 0.62; root.add(q); sp.push(q); }
  const std = stands(); root.add(std); const cr = crowd(); root.add(cr);
  const beams = []; for (let i = 0; i < 10; i++) { const b = beam(NEON[i % 8], 3.2, 50); root.add(b); const a = (i / 10) * PI * 2 + 0.3; b.userData.from = V3(Math.sin(a) * 31, 27 + (i % 3) * 5, -Math.cos(a) * 31); beams.push(b); }
  const dust = []; const R = rng(9); for (let i = 0; i < 46; i++) { const s = glowSpr(['255,90,190', '60,230,255', '255,235,90', '150,110,255'][i % 4], 0.34 + R() * 0.5, 0.75); s.userData.o = [(R() - 0.5) * 34, 1 + R() * 15, (R() - 0.5) * 34, R() * 6, 0.3 + R() * 0.6]; root.add(s); dust.push(s); }
  const C = { root, dome, moon: mo, throne: th, scr, crowd: cr, stands: std, beams, inner, outer, speakers: sp, dust, towers: root.children[1] };
  const K = NEON.map((c) => new THREE.Color(c)), gy = new THREE.Color('#8a8c96');
  // everything that moves with the music; o: {e: energy, gray, heal, party, beams, crowd: {...}, sweep}
  C.play = (b, t, o = {}) => { const e = o.e ?? 1, g = o.gray ?? 0; U.uBeat.value = b; U.uT.value = t; U.uE.value = e; U.uGray.value = o.town ?? g; U.uHeal.value = o.heal ?? -1; U.uParty.value = o.party ?? 1; const k = Math.floor(b), kk = ((k % 8) + 8) % 8, f = b - k, on = Math.exp(-f * 3.2);
    rim.forEach((m, i) => { m.color.copy(K[(kk + i * 3) % 8]).multiplyScalar(0.55 + 0.45 * on * e + 0.1); if (g > 0.5 && (o.heal ?? -1) < FR) m.color.copy(gy).multiplyScalar(0.6); }); fm.color.copy(K[(kk + 1) % 8]); if (g > 0.5) fm.color.copy(gy);
    th.userData.pulse(b, e); th.userData.tri.children.forEach((c) => {}); sp.forEach((s) => s.userData.pulse(b, e));
    beams.forEach((q, i) => { const a = t * (0.5 + 0.07 * i) * (i % 2 ? 1 : -1) + i * 1.9, r = 5 + 4 * Math.sin(t * 0.7 + i); q.userData.aim(q.userData.from, V3(Math.cos(a) * r, 0, Math.sin(a) * r)); q.userData.k((o.beams ?? 0.34) * (0.45 + 0.55 * (((i + kk) % 3 === 0 ? 1 : 0.35) * on + 0.25))); });
    dust.forEach((s) => { const q = s.userData.o; s.position.set(q[0] + Math.sin(t * q[4] + q[3]) * 1.2, ((q[1] + t * q[4] * 0.9) % 16) + 0.5, q[2] + Math.cos(t * q[4] * 0.8 + q[3]) * 1.2); s.visible = g < 0.5; });
    cr.userData.update(b, Object.assign({ gray: g, heal: o.heal ?? -1 }, o.crowd || {})); };
  C.wave = (i, x, z, r, k, c) => { (i ? U.uWave2 : U.uWave).value.set(x, z, r, k); if (c) U.uWC.value.set(c).convertLinearToSRGB(); };
  return C;
}
