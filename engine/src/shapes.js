// Smooth building blocks for the HQ characters: boxy spheres, hair caps, knitted rings, padded jacket rows.
import { THREE } from './lib.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cache = new Map();
const C = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const PI = Math.PI;

function grid(nu, nv, fn, { flip = false, normals = null } = {}) { // fn(j/nu, i/nv) -> [x,y,z]; j runs around, i runs up
  const pos = [], uv = [], idx = [], nor = [];
  for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) { const p = fn(j / nu, i / nv); pos.push(p[0], p[1], p[2]); uv.push(j / nu, i / nv); if (normals) nor.push(...normals(p)); }
  const w = nu + 1; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  if (normals) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  else { g.computeVertexNormals(); const n = g.attributes.normal; // close the seam
    for (let i = 0; i <= nv; i++) { const a = i * w, b = a + nu; const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
const seScale = (x, y, z, a, b, c, p) => Math.pow(Math.pow(Math.abs(x / a), p) + Math.pow(Math.abs(y / b), p) + Math.pow(Math.abs(z / c), p), -1 / p);
const seNormal = (a, b, c, p) => ([x, y, z]) => { const f = (v, h) => Math.sign(v) * Math.pow(Math.abs(v) / h, p - 1) / h; const n = [f(x, a), f(y, b), f(z, c)], l = Math.hypot(...n) || 1; return n.map((v) => v / l); };

// boxy sphere with half sizes a,b,c; p = 2 is a ball, 6 is nearly a box
export const squircle = (a, b, c, p = 4.2, nu = 44, nv = 26) => C(`sq${a},${b},${c},${p},${nu},${nv}`, () => grid(nu, nv, (u, v) => {
  const t = u * 2 * PI, f = (v - 0.5) * PI, d = [Math.cos(f) * Math.sin(t), Math.sin(f), Math.cos(f) * Math.cos(t)], s = seScale(...d, a, b, c, p); return d.map((q) => q * s); }, { normals: seNormal(a, b, c, p) }));

// the face picture, bent over the front of such a head
export const facePatch = (w, h, cy, a, b, c, p, lift = 0.008) => C(`fp${w},${h},${cy},${a},${b},${c},${p}`, () => {
  const g = new THREE.PlaneGeometry(w, h, 22, 22), P = g.attributes.position, N = g.attributes.normal, nf = seNormal(a, b, c, p);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + cy; const k = Math.max(0.03, 1 - Math.pow(Math.abs(x / a), p) - Math.pow(Math.abs(y / b), p)); const z = c * Math.pow(k, 1 / p); const n = nf([x, y, z]); P.setZ(i, z + lift); N.setXYZ(i, ...n); }
  return g; });

// hair: the part of an inflated head above a hairline; low(t) = height of the hairline at angle t (0 = front)
export const hairCap = (key, a, b, c, p, low, nu = 84, nv = 14) => C(`hc${key},${a},${b},${c},${p},${nu},${nv}`, () => {
  const lat = []; for (let j = 0; j <= nu; j++) { const t = j / nu * 2 * PI, y = low(t); let lo = -PI / 2, hi = PI / 2; for (let k = 0; k < 22; k++) { const f = (lo + hi) / 2, d = [Math.cos(f) * Math.sin(t), Math.sin(f), Math.cos(f) * Math.cos(t)]; if (d[1] * seScale(...d, a, b, c, p) < y) lo = f; else hi = f; } lat.push(lo); }
  const outer = grid(nu, nv, (u, v) => { const j = Math.round(u * nu), f = lat[j] + (PI / 2 - lat[j]) * v, t = u * 2 * PI, d = [Math.cos(f) * Math.sin(t), Math.sin(f), Math.cos(f) * Math.cos(t)], s = seScale(...d, a, b, c, p); return d.map((q) => q * s); }, { normals: seNormal(a, b, c, p) });
  // a rounded lip that closes the gap to the head
  const lip = grid(nu, 4, (u, v) => { const j = Math.round(u * nu), f = lat[j], t = u * 2 * PI, d = [Math.cos(f) * Math.sin(t), Math.sin(f), Math.cos(f) * Math.cos(t)], k = seScale(...d, a, b, c, p) * (1 - 0.14 * Math.pow(1 - v, 1.4)); return [d[0] * k, d[1] * k - 0.035 * Math.sin(v * PI), d[2] * k]; });
  return mergeGeometries([outer, lip]); });

// ring around a rounded rectangle: prof = [[outward, up], ...]; optional knit ribs
const evenAngles = (a, c, p, n = 1440) => { const L = [0]; let px = null, pz = null; for (let i = 0; i <= n; i++) { const t = i / n * 2 * PI, sx = Math.sin(t), cz = Math.cos(t), s = Math.pow(Math.pow(Math.abs(sx / a), p) + Math.pow(Math.abs(cz / c), p), -1 / p), x = sx * s, z = cz * s; if (px !== null) L.push(L[L.length - 1] + Math.hypot(x - px, z - pz)); px = x; pz = z; }
  return (u) => { const w = u * L[n]; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= w) lo = m; else hi = m; } return (lo + (w - L[lo]) / Math.max(1e-9, L[hi] - L[lo])) / n * 2 * PI; }; };
export const ring = (key, a, c, p, prof, { nu = 60, ribs = 0, amp = 0, wave = null } = {}) => C(`rg${key},${a},${c},${p},${ribs},${amp}`, () => { const ang = evenAngles(a, c, p); return grid(nu, prof.length - 1, (u, v) => {
  const t = ang(u), sx = Math.sin(t), cz = Math.cos(t), s = Math.pow(Math.pow(Math.abs(sx / a), p) + Math.pow(Math.abs(cz / c), p), -1 / p), x = sx * s, z = cz * s;
  const f = (q, h) => Math.sign(q) * Math.pow(Math.abs(q) / h, p - 1) / h; let nx = f(x, a), nz = f(z, c); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  const i = Math.round(v * (prof.length - 1)), o = prof[i][0] + (ribs ? amp * Math.cos(ribs * 2 * PI * u) * Math.max(0, prof[i][2] ?? 1) : 0); return [x + nx * o, prof[i][1] + (wave ? wave(t) : 0), z + nz * o]; }); });

const arc = (off, h, n = 8, pow = 0.75) => Array.from({ length: n + 1 }, (_, i) => { const q = -PI / 2 + PI * i / n; return [-off + off * Math.pow(Math.max(0, Math.cos(q)), pow), h / 2 * Math.sin(q)]; });

// padded jacket: `rows` pillows stacked over height h (bottom at y0); one merged geometry
export const padded = (a, c, h, rows, y0, { p = 5, off = 0.11, over = 1.16 } = {}) => C(`pd${a},${c},${h},${rows},${y0},${p},${off}`, () => mergeGeometries(Array.from({ length: rows }, (_, i) => {
  const rh = h / rows; return ring(`pr${rh.toFixed(4)}`, a, c, p, arc(off, rh * over, 8), { nu: 52 }).clone().translate(0, y0 + rh * (i + 0.5), 0); }).concat([squircle(a - 0.02, 0.10, c - 0.02, p, 40, 8).clone().translate(0, y0 + h - 0.05, 0)])));

export const knitCuff = (a, c, h, t, ribs = 40) => ring(`kc${h},${t}`, a, c, 4, Array.from({ length: 13 }, (_, i) => { const q = i / 12 * 2 * PI - PI / 2, sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.55); return [t * sq(Math.cos(q)), h / 2 * sq(Math.sin(q)), Math.cos(q) > 0.1 ? 1 : 0]; }), { nu: Math.max(120, ribs * 6), ribs, amp: Math.min(0.012, 0.10 * a / Math.max(8, ribs) * 2.2) });

export const knitDome = (a, b, c, p = 2.7, ribs = 30) => C(`kd${a},${b},${c},${p},${ribs}`, () => grid(ribs * 5, 16, (u, v) => {
  const t = u * 2 * PI, f = v * PI / 2, d = [Math.cos(f) * Math.sin(t), Math.sin(f), Math.cos(f) * Math.cos(t)], s = seScale(...d, a, b, c, p) * (1 + 0.014 * Math.cos(ribs * t) * Math.pow(Math.cos(f), 0.6)); return d.map((q) => q * s); }));

export const pompom = (r) => C(`pp${r}`, () => { const L = [], n = 90, g = new THREE.IcosahedronGeometry(r * 0.30, 1); g.deleteAttribute('uv');
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), t = i * 2.399963, k = r * (0.80 + 0.10 * Math.sin(i * 12.9898)); L.push(g.clone().translate(Math.cos(t) * q * k, y * k, Math.sin(t) * q * k)); }
  return mergeGeometries(L); });
