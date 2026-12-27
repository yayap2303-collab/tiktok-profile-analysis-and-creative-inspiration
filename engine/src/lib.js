// Shared helpers: materials, geometry, canvas textures, easing, seeded RNG.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };

// ---------- deterministic random ----------
export function rng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 1e6) / 1e6; };
}
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t) => Math.pow(clamp(t), 3);
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const backOut = (t) => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const elasticOut = (t) => { t = clamp(t); if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1; };
export const pingpong = (x) => 1 - Math.abs(((x % 2) + 2) % 2 - 1);

// ---------- materials (cached) ----------
const matCache = new Map();
// soft edge light on characters (HQ picture): strength follows the lights of the scene, see Engine.draw()
export const HQ = new URLSearchParams(location.search).get('hq') !== '0';
export const rimU = { uRim: { value: new THREE.Color(0, 0, 0) } };
export function addRim(m) {
  if (!HQ) return m;
  m.onBeforeCompile = (sh) => { sh.uniforms.uRim = rimU.uRim; sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
    { float rk = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.6); float up = 0.35 + 0.65 * saturate(dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz) * 0.5 + 0.5);
      outgoingLight += (diffuseColor.rgb * 0.75 + 0.10) * uRim * rk * up; }
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'rim'; return m;
}
export function mat(color, opts = {}) {
  if (color && color.isColor) color = '#' + color.getHexString();   // a Color object needs its own cache key
  const key = color + JSON.stringify(opts);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.88, metalness: opts.metalness ?? 0,
    emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.emissiveIntensity ?? 1, transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1, flatShading: !!opts.flat, side: opts.side ?? THREE.FrontSide, depthWrite: opts.depthWrite ?? true });
  if (opts.rim) addRim(m);
  matCache.set(key, m);
  return m;
}
export function basic(color, opts = {}) {
  return new THREE.MeshBasicMaterial({ color, transparent: !!opts.transparent, opacity: opts.opacity ?? 1, side: opts.side ?? THREE.FrontSide,
    depthWrite: opts.depthWrite ?? true, blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending, map: opts.map ?? null, fog: opts.fog ?? true });
}

// ---------- geometry (cached) ----------
const geoCache = new Map();
export function rbox(w, h, d, r = 0.08, seg = 3) {
  const key = `rb${w},${h},${d},${r},${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)));
  return geoCache.get(key);
}
export function box(w, h, d) {
  const key = `b${w},${h},${d}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.BoxGeometry(w, h, d));
  return geoCache.get(key);
}
export function sphere(r, ws = 24, hs = 16) {
  const key = `s${r},${ws},${hs}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.SphereGeometry(r, ws, hs));
  return geoCache.get(key);
}
export function cyl(rt, rb, h, seg = 20) {
  const key = `c${rt},${rb},${h},${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.CylinderGeometry(rt, rb, h, seg));
  return geoCache.get(key);
}
export function cone(r, h, seg = 16) {
  const key = `k${r},${h},${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.ConeGeometry(r, h, seg));
  return geoCache.get(key);
}
export function torus(r, t, rs = 12, ts = 32, arc = Math.PI * 2) {
  const key = `t${r},${t},${rs},${ts},${arc}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.TorusGeometry(r, t, rs, ts, arc));
  return geoCache.get(key);
}
export function mesh(geo, material, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = cast; m.receiveShadow = receive;
  return m;
}
// gable roof prism (triangular cross-section along x)
export function roofGeo(w, h, d, over = 0.25) {
  const key = `roof${w},${h},${d},${over}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const W = w / 2 + over, D = d / 2 + over;
  const shape = new THREE.Shape();
  shape.moveTo(-D, 0); shape.lineTo(D, 0); shape.lineTo(0, h); shape.lineTo(-D, 0);
  const g = new THREE.ExtrudeGeometry(shape, { depth: 2 * W, bevelEnabled: false });
  g.translate(0, 0, -W); g.rotateY(Math.PI / 2);
  g.computeVertexNormals();
  geoCache.set(key, g);
  return g;
}

// ---------- canvas textures ----------
// `res`: the picture is drawn on a canvas `res` times larger (same drawing code), so it stays sharp in close-ups
export function canvasTex(w, h, draw, { srgb = true, repeat = null, filter = true, res = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = w * res; c.height = h * res;
  const ctx = c.getContext('2d'); if (res !== 1) ctx.scale(res, res); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = HQ ? 8 : 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  if (!filter) { t.magFilter = THREE.NearestFilter; }
  t.needsUpdate = true;
  return t;
}
export function texMat(tex, opts = {}) {
  return new THREE.MeshStandardMaterial({ map: tex, roughness: opts.roughness ?? 0.9, metalness: 0, transparent: !!opts.transparent,
    alphaTest: opts.alphaTest ?? 0, emissive: opts.emissive ?? 0x000000, emissiveMap: opts.emissiveMap ?? null, emissiveIntensity: opts.emissiveIntensity ?? 1,
    side: opts.side ?? THREE.FrontSide, depthWrite: opts.depthWrite ?? true, polygonOffset: !!opts.polygonOffset, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// sign/label texture
export function labelTex(text, { w = 512, h = 128, bg = '#222', fg = '#fff', font = '900 80px "TikTok Sans", "Rubik", sans-serif', glow = null, border = null, radius = 18 } = {}) {
  return canvasTex(w, h, (ctx) => {
    if (bg) { ctx.fillStyle = bg; roundRect(ctx, 0, 0, w, h, radius); ctx.fill(); }
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 10; roundRect(ctx, 8, 8, w - 16, h - 16, radius); ctx.stroke(); }
    ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 24; }
    ctx.fillStyle = fg; ctx.fillText(text, w / 2, h / 2 + 4);
    if (glow) { ctx.shadowBlur = 8; ctx.fillText(text, w / 2, h / 2 + 4); }
  });
}
export function gradientTex(stops, h = 512) {
  return canvasTex(4, h, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 4, h);
  });
}
export const hex = (c) => '#' + new THREE.Color(c).getHexString();
export function shade(c, k) { const col = new THREE.Color(c); col.multiplyScalar(k); return col; }
