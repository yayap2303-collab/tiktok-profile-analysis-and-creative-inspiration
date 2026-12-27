// Elbows, knees and ankles for the block characters, plus planted feet and hand targets (used by dances.js).
// Limbs stay one soft piece: every mesh below a shoulder or hip pivot is bent along one centre line.
import * as THREE from 'three';
const D2R = Math.PI / 180, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ARM = { joints: [[0.62, 0.34]], end: 1.35 }, LEG = { joints: [[0.80, 0.32], [1.50, 0.13]], end: 1.50 };
const LEN = 2.3, N = 115;                                   // the centre line is sampled every 2 cm

// ---- geometry: vertices in pivot space, long triangles cut at the bending zones ----
const cache = new Map();
function prepare(mesh, m, cuts) {
  const key = mesh.geometry.uuid + '|' + m.elements.map((q) => q.toFixed(4)).join(',') + '|' + cuts.length;
  if (cache.has(key)) return cache.get(key);
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(m), v = V(0, 0, 0);
  let tri = [];
  for (let i = 0; i < P.count; i += 3) { const T = []; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(P, i + k).applyMatrix4(m); const a = [v.x, v.y, v.z]; v.fromBufferAttribute(Q, i + k).applyMatrix3(nm).normalize(); a.push(v.x, v.y, v.z, U ? U.getX(i + k) : 0, U ? U.getY(i + k) : 0); T.push(a); } tri.push(T); }
  const mix = (a, b, h) => { const k = (h - a[1]) / (b[1] - a[1]); return a.map((q, i) => q + (b[i] - q) * k); };
  for (const s of cuts) {
    const h = -s, out = [];
    for (const T of tri) {
      const d = T.map((a) => a[1] - h);
      if (Math.min(...d) > -1e-4 || Math.max(...d) < 1e-4) { out.push(T); continue; }
      for (let k = 0; k < 3; k++) {                          // vertex k alone on one side, or on the line
        const a = T[k], b = T[(k + 1) % 3], c = T[(k + 2) % 3], da = d[k], db = d[(k + 1) % 3], dc = d[(k + 2) % 3];
        if (Math.abs(da) < 1e-4) { if (db * dc < 0) { const p = mix(b, c, h); out.push([a, b, p], [a, p, c]); break; } continue; }
        if (Math.abs(db) >= 1e-4 && Math.abs(dc) >= 1e-4 && da * db < 0 && da * dc < 0) { const p = mix(a, b, h), q = mix(a, c, h); out.push([a, p, q], [p, b, c], [p, c, q]); break; }
      }
    }
    tri = out;
  }
  const n = tri.length * 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let j = 0;
  for (const T of tri) for (const a of T) { pos.set(a.slice(0, 3), j * 3); nor.set(a.slice(3, 6), j * 3); uv.set(a.slice(6, 8), j * 2); j++; }
  const r = { pos, nor, uv, n }; cache.set(key, r); return r;
}
function limb(piv, spec) {
  const cuts = []; for (const [s, w] of spec.joints) for (let i = -4; i <= 4; i++) cuts.push(s + w * i / 4);
  const parts = [], walk = (o, m) => { for (const c of [...o.children]) { c.updateMatrix(); const mm = m.clone().multiply(c.matrix); if (c.isMesh && !c.userData.noBend) parts.push([c, mm]); walk(c, mm); } };
  walk(piv, new THREE.Matrix4());
  const list = parts.map(([c, m]) => { const r = prepare(c, m, cuts), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(r.pos.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(r.nor.slice(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(r.uv, 2)); c.geometry = g; c.frustumCulled = false; c.removeFromParent(); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); piv.add(c); return { g, r }; });
  const fore = new THREE.Group(); fore.matrixAutoUpdate = false; piv.add(fore);       // props held in the hand: same coordinates as the straight limb
  return { piv, spec, list, fore, last: '' };
}
// centre line for joint angles `ang` (radians): phi(s), and the point reached (u = towards the bend, y = down)
function line(spec, ang) {
  const phi = new Float32Array(N + 1), cu = new Float32Array(N + 1), cy = new Float32Array(N + 1), ds = LEN / N;
  for (let i = 0; i <= N; i++) { const s = i * ds; let f = 0; spec.joints.forEach(([c, w], k) => { f += (ang[k] || 0) * sm((s - c + w) / (2 * w)); }); phi[i] = f; if (i) { const m = (f + phi[i - 1]) / 2; cu[i] = cu[i - 1] + Math.sin(m) * ds; cy[i] = cy[i - 1] + Math.cos(m) * ds; } }
  return { phi, cu, cy, at: (s) => { const q = clamp(s / ds, 0, N - 1e-4), i = Math.floor(q), k = q - i; return [cu[i] + (cu[i + 1] - cu[i]) * k, cy[i] + (cy[i + 1] - cy[i]) * k, phi[i] + (phi[i + 1] - phi[i]) * k]; } };
}
function bend(L, ang, tau = 0) {
  const key = ang.map((a) => a.toFixed(4)).join() + tau.toFixed(4); if (key === L.last) return; L.last = key;
  const C = line(L.spec, ang), su = Math.sin(tau), cu = Math.cos(tau), ds = LEN / N;
  for (const { g, r } of L.list) {
    const P = g.attributes.position.array, Q = g.attributes.normal.array, p = r.pos, q = r.nor;
    for (let i = 0; i < r.n; i++) {
      const a = i * 3, x = p[a], y = p[a + 1], z = p[a + 2], s = -y, o = x * su + z * cu, px = x - o * su, pz = z - o * cu; let f, u0, y0;
      if (s <= 0) { f = 0; u0 = 0; y0 = s; } else { const w = clamp(s / ds, 0, N - 1e-4), j = Math.floor(w), k = w - j; f = C.phi[j] + (C.phi[j + 1] - C.phi[j]) * k; u0 = C.cu[j] + (C.cu[j + 1] - C.cu[j]) * k; y0 = C.cy[j] + (C.cy[j + 1] - C.cy[j]) * k; }
      const cf = Math.cos(f), sf = Math.sin(f), uu = u0 + o * cf; P[a] = px + uu * su; P[a + 1] = -y0 + o * sf; P[a + 2] = pz + uu * cu;
      const nx = q[a], ny = q[a + 1], nz = q[a + 2], no = nx * su + nz * cu, n2 = no * cf - ny * sf; Q[a] = nx - no * su + n2 * su; Q[a + 1] = no * sf + ny * cf; Q[a + 2] = nz - no * cu + n2 * cu;
    }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  }
  const s0 = L.spec.joints[0][0] + L.spec.joints[0][1], [u0, y0, f] = C.at(s0), cf = Math.cos(f), sf = Math.sin(f);
  const R = (x, y, z) => { const o = x * su + z * cu, n = o * cf - y * sf; return V(x - o * su + n * su, o * sf + y * cf, z - o * cu + n * cu); };
  const ex = R(1, 0, 0), ey = R(0, 1, 0), ez = R(0, 0, 1), t = V(u0 * su, -y0, u0 * cu).sub(R(0, -s0, 0));
  L.fore.matrix.makeBasis(ex, ey, ez).setPosition(t); L.fore.matrixWorldNeedsUpdate = true;
}
// joint angle -> distance from the pivot to the wrist or ankle, inverted by a table
const table = (spec) => { const t = []; for (let a = 0; a <= 165; a += 1.5) { const [u, y] = line(spec, [a * D2R]).at(spec.end); t.push([a * D2R, Math.hypot(u, y), u, y]); } return t; };
const TA = table(ARM), TL = table(LEG);
const solve = (t, d) => { if (d >= t[0][1]) return t[0]; for (let i = 1; i < t.length; i++) if (d >= t[i][1]) { const a = t[i - 1], b = t[i], k = (a[1] - d) / (a[1] - b[1] || 1); return a.map((q, j) => q + (b[j] - q) * k); } return t[t.length - 1]; };
const basis = (a, b) => { const c = a.clone().cross(b); return new THREE.Matrix4().makeBasis(a, b, c); };
const perp = (v, d) => { const r = v.clone().addScaledVector(d, -v.dot(d)); return r.lengthSq() < 1e-6 ? null : r.normalize(); };
const aim = (piv, a0, b0, a1, b1) => piv.quaternion.setFromRotationMatrix(basis(a1, b1).multiply(basis(a0, b0).transpose()));

export function ensureRig(h) {
  if (h.rig) return h.rig;
  h.rig = { aL: limb(h.armL, ARM), aR: limb(h.armR, ARM), lL: limb(h.legL, LEG), lR: limb(h.legR, LEG) };
  h.foreL = h.rig.aL.fore; h.foreR = h.rig.aR.fore; return h.rig;
}
const KEYS = ['elL', 'elR', 'knL', 'knR', 'feet', 'hands'];
export const wantsRig = (p) => KEYS.some((k) => p[k] !== undefined);
// p.elL / p.elR   elbow angle in degrees (forearm towards the chest side), p.elLt / p.elRt  direction of the bend around the arm (0 = forward, 90 = to +x)
// p.knL / p.knR   knee angle in degrees
// p.feet          [[x, y, z, yaw, pitch], ...] soles of the left and right foot in the character's own space (pitch > 0 lifts the heel, < 0 lifts the toes); null = free leg
// p.hands         [[x, y, z, ex, ey, ez], ...] wrists in body space (origin between the hips), with an optional elbow direction; null = arm by angles
export function applyRig(h, p) {
  const R = ensureRig(h), B = h.body; B.updateMatrix();
  const inv = B.matrix.clone().invert(), rb = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(B.quaternion)), rbi = rb.clone().transpose();
  [[R.aL, 'L', -1], [R.aR, 'R', 1]].forEach(([L, k, side], i) => {
    const tg = p.hands && p.hands[i];
    if (!tg) return bend(L, [(p['el' + k] || 0) * D2R], (p['el' + k + 't'] || 0) * D2R);
    const d = V(tg[0], tg[1], tg[2]).sub(L.piv.position), D = Math.max(0.05, d.length()), [a, , u, y] = solve(TA, D); bend(L, [a], 0);
    const dir = d.clone().normalize(), c = V(0, -y, u).normalize(), pole = tg.length > 3 ? V(tg[3], tg[4], tg[5]) : V(side * 0.7, -0.6, -0.5);
    const m0 = perp(V(0, -1, 0), c) || V(0, 0, -1), m1 = perp(pole, dir) || perp(V(0, 0, -1), dir) || V(1, 0, 0); if (a < 0.02) { L.piv.quaternion.setFromUnitVectors(V(0, -1, 0), dir); return; }
    aim(L.piv, c, m0, dir, m1);
  });
  [[R.lL, 'L'], [R.lR, 'R']].forEach(([L, k], i) => {
    const f = p.feet && p.feet[i];
    if (!f) return bend(L, [(p['kn' + k] || 0) * D2R, (p['an' + k] || 0) * D2R], Math.PI);
    const yaw = (f[3] || 0) * D2R, pit = (f[4] || 0) * D2R, Ry = new THREE.Matrix4().makeRotationY(yaw), Rx = new THREE.Matrix4().makeRotationX(pit), toe = pit >= 0 ? 0.56 : -0.44;
    const ank = V(0, 0.5, -toe).applyMatrix4(Rx).add(V(0, 0, toe)).applyMatrix4(Ry).add(V(f[0], f[1], f[2]));
    const d = ank.applyMatrix4(inv).sub(L.piv.position), D = clamp(d.length(), 0.3, 1.5), dir = d.clone().normalize(), [a, , u, y] = solve(TL, D);
    const axis = V(1, 0, 0).applyMatrix4(Ry).applyMatrix3(rbi), c = V(0, -y, -u).normalize();
    aim(L.piv, c, V(1, 0, 0), dir, perp(axis, dir) || V(1, 0, 0));
    const down = V(0, -1, 0).applyMatrix4(Rx).applyMatrix4(Ry).applyMatrix3(rbi).applyQuaternion(L.piv.quaternion.clone().invert());
    let fa = Math.atan2(-down.z, -down.y) - a; while (fa > Math.PI) fa -= 2 * Math.PI; while (fa < -Math.PI) fa += 2 * Math.PI;
    bend(L, [a, clamp(fa, -1.5, 1.5)], Math.PI);
  });
}
