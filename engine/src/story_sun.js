// "In this town, the sun takes one day off every year, and somebody has to replace it." (Sunnyside)
// Last year it was Lisa (she still glows a little when she's happy). This year the sun picks Huss ("Not smart bright.
// Light bright!"), puts on sunglasses, grabs a beach chair and leaves. Huss floats up: he only glows when he's happy.
// Pizza, puppies, no school: the whole town gets a tan (even Grandma). Then he remembers the math test: the town goes
// dark. He strains (almost, almost, almost), nothing; then Mom yells "I'm so proud of you!" and he glows so bright he
// melts Patrick's ice-cream truck. The tanned sun comes back at sunset, the town votes, Huss is the sun full time and
// the real sun sells ice cream for Patrick. Ending: if it's cloudy tomorrow, comment something happy.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { sunWorld, SS, setNight, sunGuy, beachChair, truck, thought, pizza, miniSchool, paper, testPaperTex, dPaperTex, placard, v3hex } from './world_sun.js';
import { dog, glowSprite } from './world_moon.js';
import { hold, iceCream } from './props.js';
import { parasol } from './world_lava.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62', scale: 0.56 };
const MOM = { name: 'mom', skin: '#f2c7a5', shirt: '#7d5ce0', style: 'apron', pants: '#2c3e50', hair: 'bun', hairColor: '#2b1a12', shoes: '#1d1d1d', scale: 1.0 };
const LISA = { name: 'lisa', skin: '#e8b48c', shirt: '#ff9ec8', style: 'plain', pants: '#ffffff', hair: 'curly', hairColor: '#e2b04a', shoes: '#ffffff', scale: 0.64 };
const PAT = { name: 'patrick', skin: '#f5d0b5', shirt: '#ffffff', style: 'apron', pants: '#3a4a6b', hat: 'cap', capColor: '#ff6fa8', hair: 'short', hairColor: '#8a5a3c', face: { mustache: true }, shoes: '#1d1d1d', scale: 0.95 };
// beach people: skin tones that exist only on them, so the "tan" can recolour exactly these materials
const BS = ['#f6d2b8', '#f0c4a0', '#e9b893', '#f3cdb0', '#d9a07a', '#c98d63'], BT = ['#c9773f', '#c06f3a', '#b86934', '#c47640', '#a65a2c', '#8f4a26'];
const GSK = '#f5d0b6', GTAN = '#b5612c';
const GRAN = { name: 'gran', skin: GSK, shirt: '#ff6b9a', style: 'plain', pants: GSK, hair: 'bun', hairColor: '#e8e8e8', face: { glasses: true }, shoes: GSK, scale: 0.9 };
const SW = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const BEACH = (i, o = {}) => { const sk = BS[i % BS.length], guy = i % 2 === 0;
  return Object.assign({ name: 'b' + i, skin: sk, shirt: guy ? sk : SW[(i * 3) % 8], style: 'plain', pants: sk, hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: sk,
    scale: [0.98, 1.04, 1.0, 1.08, 0.95][i % 5], trunks: guy ? SW[(i * 5 + 1) % 8] : SW[(i * 3) % 8] }, o); };
const FOLK = (i, o = {}) => Object.assign({ name: 'f' + i, skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: SW[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'plain'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.96, 1.04, 1.0, 1.08, 0.94][i % 5] }, o);
const KID = (i, o = {}) => FOLK(i + 20, Object.assign({ scale: [0.62, 0.66, 0.6, 0.7, 0.64][i % 5] }, o));

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { S: '#FFB020', A: '#ff8fb8' }, y: 0.63, size: 92, max: 3, maxChars: 16 };
const GOLD = '#ffd54a', RED = '#ff4d5e', GREEN = '#7CFF6B', CY = '#5ff3ff', GREY = '#c9ced8';

// looks: sky dome (top/mid/bottom), fog, hemisphere, key light, ambient, key direction, cloud glow
const LOOK = {
  day:  { top: '#1f86ec', mid: '#72c0ff', bot: '#dff3ff', fog: '#d6eeff', fogN: 170, fogF: 640, hemi: ['#fffaf0', '#d9c48f', 1.5], sun: ['#fff6e0', 2.7], amb: 0.27, dir: [40, 64, -30], cl: 0.25, clc: '#ffffff' },
  dim:  { top: '#56647e', mid: '#8b95ab', bot: '#c4cad6', fog: '#b7bfcd', fogN: 150, fogF: 560, hemi: ['#d4dbea', '#747474', 0.95], sun: ['#c9d4ee', 0.55], amb: 0.26, dir: [30, 60, -20], cl: 0.1, clc: '#d9dde6' },
  glow: { top: '#ff8c1a', mid: '#ffc251', bot: '#fff0c0', fog: '#ffe2a2', fogN: 170, fogF: 640, hemi: ['#fff2d0', '#e0a060', 1.8], sun: ['#fff0c8', 3.1], amb: 0.33, dir: [10, 70, -40], cl: 0.45, clc: '#fff1c8' },
  dark: { top: '#02030c', mid: '#060c26', bot: '#121a3e', fog: '#0b1230', fogN: 70, fogF: 380, hemi: ['#5868a6', '#121218', 0.42], sun: ['#8a9cf0', 0.18], amb: 0.13, dir: [20, 60, 10], cl: 0.0, clc: '#5a6080' },
  dusk: { top: '#3b3d8e', mid: '#e0708a', bot: '#ffb36b', fog: '#ec9e7c', fogN: 160, fogF: 620, hemi: ['#ffd0b0', '#6a5a7a', 1.25], sun: ['#ffa868', 2.2], amb: 0.28, dir: [-20, 22, -60], cl: 0.5, clc: '#ffb49a' },
};

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = sunWorld(E);
  // persistent actors (every shot sets their whole state)
  const SUN = sunGuy(); SUN.visible = false; E.scene.add(SUN); const SU = SUN.userData;
  const TR = truck(); TR.position.copy(SS.TRUCK); C.root.add(TR);
  const CLM = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 1 });
  const puff = (R, s) => { const g = new T.Group(); const n = 5 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) { const r = (4 + R() * 4) * s; const sp = mesh(sphere(r, 16, 12), CLM, { cast: false, receive: false }); sp.position.set((i - n / 2) * 5.2 * s + R() * 2 * s, R() * 2.5 * s, (R() - 0.5) * 6 * s); g.add(sp); } return g; };
  const clouds = new T.Group(); E.scene.add(clouds); { const R = rng(17);
    for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, r = 40 + R() * 230; const c = puff(R, 0.8 + R() * 0.6); c.position.set(Math.cos(a) * r, 28 + R() * 22, Math.sin(a) * r - 60); c.rotation.y = R() * 3;
      if (Math.hypot(c.position.x, c.position.z + 40) < 95) continue; clouds.add(c); } }
  E.scene.updateMatrixWorld(true);

  // ---------------- story clock: Huss's glow G(t), happy meter M(t), world look, night lights, truck melt ----------------
  const ramp = (t, t0, d) => easeOut(clamp((t - t0) / d));
  const AL = [W('almost', 0), W('almost', 1), W('almost', 2)];
  const M = (t) => { // happy meter (only shown in the straining shots)
    if (t < S('almost')) return 0.03 + 0.02 * Math.sin(t * 23);
    if (t < AL[0]) return lerp(0.05, 0.6, easeIn(clamp((t - S('almost') - 0.4) / (AL[0] - S('almost') - 0.4)))) + 0.02 * Math.sin(t * 31);
    if (t < AL[1]) return lerp(0.6, 0.86, ramp(t, AL[0], 0.16)) - 0.1 * clamp((t - AL[0] - 0.35) / 0.4);
    if (t < AL[2]) return lerp(0.76, 0.94, ramp(t, AL[1], 0.16)) - 0.08 * clamp((t - AL[1] - 0.35) / 0.35);
    if (t < AL[2] + 0.55) return lerp(0.86, 0.99, ramp(t, AL[2], 0.14));
    return lerp(0.99, 0, easeIn(clamp((t - AL[2] - 0.55) / 0.45)));
  };
  const G = (t) => {
    if (t < W('pizza', 4)) return 0;
    if (t < S('puppies')) return 0.4 * ramp(t, W('pizza', 4), 0.4);
    if (t < S('noschool')) return lerp(0.4, 0.7, ramp(t, S('puppies'), 0.35));
    if (t < W('then', 2)) return lerp(0.7, 1.0, ramp(t, S('noschool') + 0.1, 0.5)) + 0.18 * Math.max(0, 1 - Math.abs(t - W('noschool', 2) - 0.1) / 0.35);
    if (t < S('test')) return 1 - 0.12 * ramp(t, W('then', 2), 0.3);
    if (t < S('dark')) { const k = lerp(0.88, 0.3, ramp(t, W('test', 3), 0.9)); return k * (0.85 + 0.15 * Math.sin(t * 40)); }
    if (t < S('tried')) return lerp(0.3, 0, ramp(t, W('dark', 3), 0.35)) * (Math.sin(t * 57) > 0 ? 1 : 0.4);
    if (t < S('nothing')) return 0.38 * M(t) * (0.8 + 0.2 * Math.sin(t * 47));
    if (t < W('proud', 7)) return 0;
    if (t < W('bright', 1)) return 0.15 * ramp(t, W('proud', 7), 0.2) * (0.6 + 0.4 * Math.sin(t * 50));
    if (t < S('sunset')) return lerp(2.0, 1.4, ramp(t, W('bright', 1), 1.4));
    if (t < S('final')) return 1.0;
    return t < 61.3 ? 0.12 : lerp(0.12, 0.55, ramp(t, 61.3, 0.5));
  };
  const LOOKAT = (t) => {
    if (t < W('left', 10)) return ['day', 'day', 0];
    if (t < W('pizza', 4)) return ['day', 'dim', ramp(t, W('left', 10) + 0.1, 0.9)];
    if (t < S('dark')) return ['dim', 'glow', clamp(G(t))];
    if (t < S('bright')) { const k = ramp(t, W('dark', 4), 0.45); return k < 1 ? ['dim', 'dark', k] : ['dark', 'dim', 0.08 * G(t)]; }
    if (t < S('sunset')) return ['dark', 'glow', ramp(t, W('bright', 1), 0.25)];
    if (t < S('job')) return ['dusk', 'dusk', 0];
    if (t < S('final')) return ['day', 'glow', t < S('sunjob') ? 0.55 : 0.2];
    return ['dim', 'day', clamp(G(t) - 0.12)];
  };
  const NIGHTK = (t) => { if (t >= W('dark', 4) && t < W('bright', 1)) return ramp(t, W('dark', 4) + 0.3, 0.3); if (t >= S('sunset') && t < S('job')) return 0.45; return 0; };
  const meltK = (t) => (t >= W('bright', 5) && t < S('sunjob')) ? clamp((t - W('bright', 5)) / 1.1) : 0;

  // ---------------- look (sky dome, fog, lights) ----------------
  const CC = {}, col = (h) => (CC[h] = CC[h] || new T.Color(h)), SV = {}, sv = (h) => (SV[h] = SV[h] || v3hex(h));
  const _v1 = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3();
  const look = (a, b = a, k = 0) => { const A = LOOK[a], B = LOOK[b]; k = clamp(k);
    C.dome.userData.set(_v1.copy(sv(A.top)).lerp(sv(B.top), k), _v2.copy(sv(A.mid)).lerp(sv(B.mid), k), _v3.copy(sv(A.bot)).lerp(sv(B.bot), k));
    E.fog.color.copy(col(A.fog)).lerp(col(B.fog), k); E.fog.near = lerp(A.fogN, B.fogN, k); E.fog.far = lerp(A.fogF, B.fogF, k);
    E.hemi.color.copy(col(A.hemi[0])).lerp(col(B.hemi[0]), k); E.hemi.groundColor.copy(col(A.hemi[1])).lerp(col(B.hemi[1]), k); E.hemi.intensity = lerp(A.hemi[2], B.hemi[2], k);
    E.sun.color.copy(col(A.sun[0])).lerp(col(B.sun[0]), k); E.sun.intensity = lerp(A.sun[1], B.sun[1], k); E.amb.intensity = lerp(A.amb, B.amb, k);
    E.sunDir = new T.Vector3(lerp(A.dir[0], B.dir[0], k), lerp(A.dir[1], B.dir[1], k), lerp(A.dir[2], B.dir[2], k)).normalize();
    CLM.emissiveIntensity = lerp(A.cl, B.cl, k); CLM.color.copy(col(A.clc)).lerp(col(B.clc), k); CLM.emissive.copy(CLM.color);
    E.scene.background = null; };

  // ---------------- camera keyframes ----------------
  const K = (tx, ty, tz, yaw, pitch, dist, fov = 46) => { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    return { pos: [tx + Math.sin(y) * Math.cos(p) * dist, ty + Math.sin(p) * dist, tz + Math.cos(y) * Math.cos(p) * dist], look: [tx, ty, tz], fov }; };
  const mv = (a, b, k, e = easeInOut, o = {}) => E.camMove(a, b, clamp(k), e, o);

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const tanMats = () => BS.map((c) => mat(c));
  const setTan = (k) => { k = clamp(k); BS.forEach((c, i) => mat(c).color.copy(col(c)).lerp(col(BT[i]), k)); mat(GSK).color.copy(col(GSK)).lerp(col(GTAN), k); };
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; h.base = o.scale ?? 1;
    if (o.trunks) { const m = mesh(rbox(2.08, 0.95, 1.08, 0.12), mat(o.trunks)); m.position.y = -0.3; h.body.add(m); } return h; };
  const huss = (x, z, tx, tz, y = 0, s = 0.56) => P(Object.assign({}, HUSS, { scale: s }), x, z, tx, tz, y);
  const hp = (h, dy = 0) => E.headPos(h, dy);
  const shades = (h, on) => { if (!!h.faceStyle.shades !== on) { h.faceStyle.shades = on; if (on) h.faceStyle.glasses = false; const e = h.expr; h.expr = null; h.setExpr(e); } };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const sys = (t, t0, title, lines, o = {}) => { if (t < t0) return; const ls = lines.filter((l) => t >= l[0]).map((l) => ({ text: l[1], color: l[2] || '#ffffff', glow: !!l[3], scale: 0.85 + 0.15 * pop(t, l[0], 0.16), a: clamp((t - l[0]) / 0.08) }));
    E.overlay.cards.push(Object.assign({ title, lines: ls, x: 0.5, y: 0.19, size: 64, accent: GOLD, scale: pop(t, t0, 0.24) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const arrow = (t, t0, a, b, o = {}) => { if (t < t0) return; const [x1, y1] = Array.isArray(a) ? a : scr(a), [x2, y2] = Array.isArray(b) ? b : scr(b); const k = clamp((t - t0) / 0.3);
    E.overlay.arrows.push({ x1, y1, x2, y2, k: easeOut(k), color: o.color || GOLD, bend: o.bend ?? 0.18 }); if (k > 0.6 && o.text) lbl(o.text, o.tx ?? (x1 + x2) / 2, o.ty ?? (Math.min(y1, y2) - 0.05), { size: o.size || 84, color: o.color || GOLD, scale: pop(t, t0 + 0.2) }); };
  const bubble = (t, t0, t1, text, p, o = {}) => { if (t < t0 || t > t1) return; const [x, y] = Array.isArray(p) ? p : scr(p);
    lbl(text, clamp(x + (o.dx || 0), 0.16, 0.84), clamp(y + (o.dy ?? -0.06), 0.06, 0.52), { size: o.size || 74, color: '#1d1d24', bg: '#ffffff', stroke: false, rot: o.rot ?? -4, scale: pop(t, t0, 0.18) }); };
  const meter = (t, k, o = {}) => { const v = clamp(k); E.overlay.meters.push(Object.assign({ x: 0.5, y: 0.1, w: 0.62, h: 40, k: v, title: 'HAPPY METER', value: Math.round(v * 100) + '%',
    color: v > 0.75 ? GREEN : v > 0.4 ? GOLD : RED, alpha: 1, scale: o.t0 !== undefined ? pop(t, o.t0) : 1 }, o)); };
  const once = (s, key, fn) => { s.f = s.f || {}; if (!s.f[key]) { s.f[key] = true; fn(); } };
  const sparkles = (t0, p, n = 18, spread = 3, sz = 0.3, cols = ['#fff6c0', '#ffd54a', '#ffffff']) => { for (let i = 0; i < n; i++) { const a = i * 2.39;
    E.breath(t0 + (i % 6) * 0.03, V(p.x + Math.cos(a) * 0.4, p.y, p.z + Math.sin(a) * 0.4), V(Math.cos(a) * 0.8, 0.6 + (i % 4) * 0.3, Math.sin(a) * 0.6), { size: sz, life: 1.0, spread, rise: 0.4, color: cols[i % cols.length], opacity: 1, glow: 0.8, n: 1 }); } };
  // ---- glow rig: two additive halos behind the character + a ring of rays; level k (0..2) ----
  const glowRig = (h, big = 1) => { const g = { h, big, a: glowSprite('rgba(255,236,160,0.95)', 4, 1), b: glowSprite('rgba(255,170,40,0.75)', 8, 0.8), ring: new T.Group() };
    E.add(g.a); E.add(g.b); E.add(g.ring); g.rm = new T.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new T.Mesh(cone(0.2, 1.0, 4), g.rm); r.position.set(Math.cos(a) * 2.0, Math.sin(a) * 2.0, 0); r.rotation.z = a - Math.PI / 2; g.ring.add(r); }
    return g; };
  const glowSet = (g, k, t, light = 0) => { const h = g.h, s = h.root.scale.x, sz = g.big; h.root.updateMatrixWorld(true);
    const ctr = V(0, 0, 0); h.torso.getWorldPosition(ctr); ctr.lerp(hp(h), 0.45);
    const away = ctr.clone().sub(E.camera.position).normalize(); const kk = Math.max(0, k);
    g.a.position.copy(ctr).addScaledVector(away, 1.6 * s); g.b.position.copy(ctr).addScaledVector(away, 2.2 * s);
    g.a.scale.setScalar(s * sz * (3 + 9 * kk)); g.b.scale.setScalar(s * sz * (5 + 22 * kk)); g.a.material.opacity = clamp(kk * 1.4); g.b.material.opacity = clamp(kk * 0.9);
    g.ring.visible = kk > 0.25; g.ring.position.copy(ctr).addScaledVector(away, 1.4 * s); g.ring.quaternion.copy(E.camera.quaternion); g.ring.rotateZ(t * 0.6);
    g.ring.scale.setScalar(s * sz * (1.1 + 1.6 * clamp(kk - 0.25, 0, 1.5))); g.rm.opacity = clamp((kk - 0.25) * 2);
    if (light) { const p = E.points[0]; p.color.set('#ffd27a'); p.intensity = light * kk; p.distance = 60; p.position.copy(ctr).addScaledVector(away, -3.5 * s); } };
  // a thought bubble beside a head (camera-right, up), facing the camera
  const bubbleAt = (b, h, t, t0, o = {}) => { const sc = (o.s ?? 1) * pop(t, t0, 0.25); b.visible = t >= t0; if (!b.visible) return; const hd = hp(h); E.camera.updateMatrixWorld();
    const right = V(1, 0, 0).applyQuaternion(E.camera.quaternion), up = V(0, 1, 0).applyQuaternion(E.camera.quaternion);
    b.position.copy(hd).addScaledVector(right, o.dx ?? 2.3).addScaledVector(up, o.dy ?? 1.3); b.quaternion.copy(E.camera.quaternion); b.scale.setScalar(Math.max(0.001, sc)); };
  const slotShow = (b, items, which) => items.forEach((it, i) => { it.visible = i === which; });
  // spotlight beam straight down onto a point
  const beamTex = (() => { let t = null; return () => t || (t = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(0.55, 'rgba(255,240,180,0.25)'); g.addColorStop(1, 'rgba(255,248,210,0.8)'); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })()); })();
  const poolTex = (() => { let t = null; return () => t || (t = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,246,200,0.95)'); g.addColorStop(0.5, 'rgba(255,236,160,0.5)'); g.addColorStop(1, 'rgba(255,230,150,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })()); })();
  const beam = (p, r = 1.4, H = 70) => { const g = new T.Group(); const m = new T.MeshBasicMaterial({ map: beamTex(), transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, side: T.FrontSide, fog: false });
    const c = new T.Mesh(new T.CylinderGeometry(r * 0.8, r, H, 32, 1, true), m); c.position.y = H / 2; g.add(c);
    const pool = new T.Mesh(new T.CircleGeometry(r * 2.4, 40), new T.MeshBasicMaterial({ map: poolTex(), transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = 0.1; g.add(pool);
    g.position.copy(p); g.userData = { m, pool }; E.add(g); return g; };
  const sunAt = (p, s, o = {}) => { SUN.visible = true; SUN.position.copy(p); SUN.scale.setScalar(s); SUN.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); };
  // aim one of the sun's arms (side -1 = left, 1 = right) at a world point; returns pose fields for SU.pose
  const aimArm = (side, target) => { SUN.updateMatrixWorld(true); const d = SUN.worldToLocal(target.clone()).sub(V(side * 0.9, -0.28, 0.12)).normalize();
    const a = Math.asin(clamp(side * d.x, -1, 1)), phi = Math.atan2(-d.z, -d.y), D = 180 / Math.PI;
    return side < 0 ? { L: a * D, Lx: phi * D } : { R: a * D, Rx: phi * D }; };
  const sunTalk = (id, t, base = 'smile') => { const l = L(id); if (t >= l.start && t <= l.end) { const k = Math.floor(t * 11) % 4; SU.setFace(k === 1 || k === 3 ? 'talk2' : k === 2 ? 'talk1' : base); } else SU.setFace(base); };
  const crowd = (list) => list.map(([o, x, z, tx, tz, y]) => P(o, x, z, tx, tz, y || 0));
  const lookUp = (a = -30) => ({ headX: a });
  const seatY = (s, seat = 1.0) => seat - 1.05 * s;

  const shots = [];
  const add = (at, name, enter, update, extra = {}) => shots.push(Object.assign({ at, name,
    enter: (E, s) => { E.setEnv('sunside'); s.f = {}; s.fp = s.fp || [0, 0, 0]; enter && enter(E, s); },
    update: (E, lt, t, s) => { SUN.visible = false; clouds.visible = true; for (const c of clouds.children) c.visible = true; SU.shades.visible = false; SU.shades.position.set(0, 0.17, 0.93); SU.shades.rotation.set(0, 0, 0); SU.chair.visible = false; SU.hat.visible = false;
      SU.tan(0); SU.setFace('smile'); SU.pose({}); SU.spin(t); SU.rays.scale.setScalar(1); SU.halo.scale.setScalar(4.4); SU.halo.material.opacity = 1;
      TR.userData.melt(meltK(t)); setTan(t < S('tan') ? 0 : ramp(t, S('tan') + 0.1, 0.9)); setNight(NIGHTK(t));
      const [a, b, k] = LOOKAT(t); look(a, b, k); for (const p of E.points) p.intensity = 0;
      E.focus(...s.fp); update(E, lt, t, s);
      C.dome.position.copy(E.camera.position); C.wheel.userData.spin(t); } }, extra));

  // fixed spots
  const HB = V(2, 0, -20);               // Huss on the sand
  const SKYH = V(0, 46, -40);            // Huss in the sky
  const SUNP = V(0, 64, -150);           // the sun in the south sky

  // ===================================================================== 1. the job (cold open on the sun)
  add('hook', 'hook', (E, s) => { s.fp = [0, 0, 10];
    s.w = [[BEACH(0), -6, -22, -6, -40], [BEACH(1), 4, -25, 4, -40], [BEACH(2), 9, -20, 9, -40], [BEACH(3), -2, -28, -2, -40], [KID(0), 1, -16, 1, -40], [BEACH(4), -10, -14, -10, -40]].map(([o, x, z, tx, tz]) => P(o, x, z, tx, tz));
    s.sign = placard('SUN WANTED', '#ff3b4a', '#ffffff'); s.sign.children[0].visible = false; SUN.add(s.sign); },
    (E, lt, t, s) => { const sp = V(-4, 86, 80); sunAt(sp, 12, { ry: Math.PI }); const t0 = W('hook', 12);
      SU.setFace(t < t0 ? 'smile' : 'grin'); const up = Math.max(0.001, t >= t0 ? pop(t, t0, 0.3) : 0); s.sign.visible = t >= t0; s.sign.scale.setScalar(0.6 * up); s.sign.position.set(0, -1.5 - 1.8 * up, 0.45);
      SU.pose(t >= t0 ? { L: -4, R: -4 } : { L: 10 + Math.sin(t * 5) * 8, R: 10 - Math.sin(t * 5) * 8 });
      const k = easeInOut(clamp(lt / 3.3)); E.cam([lerp(-2, 2, k), lerp(14, 4.5, k), lerp(-20, -46, k)], [lerp(-4, -1, k), lerp(86, 26, k), lerp(80, 30, k)], { fov: lerp(30, 58, k) });
      s.w.forEach((h, i) => { h.apply(E.A.idle(t, i)); h.setExpr('happy'); }); },
    { leave: (E, s) => { if (s.sign) SUN.remove(s.sign); } });

  // ===================================================================== 2. Lisa (last year's sun)
  const LISAP = V(-19.0, SS.DECK, 0.6);
  add('lisa', 'lisa', (E, s) => { s.fp = [-19, 0, 4];
    s.l = P(LISA, LISAP.x, LISAP.z, LISAP.x + 0.5, LISAP.z - 10, LISAP.y); s.ic = hold(s.l, iceCream(), 1, [0, 0.2, 0.1]); s.g = glowRig(s.l, 0.7);
    s.p = P(PAT, SS.TRUCK.x - 1.2, SS.TRUCK.z - 2.9, SS.TRUCK.x - 1.2, SS.TRUCK.z - 20, 0.7);
    s.w = crowd([[BEACH(5), -24, 3.2, -24, -10], [KID(1), -13, -1.0, -13, -10, SS.DECK], [BEACH(7), -9, -3, -30, -3, SS.DECK]]); },
    (E, lt, t, s) => { mv(K(-18.8, LISAP.y + 3.1, 0.4, 172, 6, 10.4, 46), K(-18.9, LISAP.y + 3.0, 0.4, 175, 5, 9.2, 46), lt / 1.2);
      s.l.root.position.z = LISAP.z - 0.9 * lt; s.l.apply(Object.assign(E.A.walk(t, 0.2, 0.7), { armRx: -60, armRz: 4 })); s.l.setExpr('happy'); glowSet(s.g, 0.12, t);
      s.p.apply(Object.assign(E.A.wave(t), {})); s.p.setExpr('happy'); s.w.forEach((h, i) => { h.apply(E.A.idle(t, i)); h.setExpr('neutral'); });
      tag(t, W('lisa', 4), 'LISA', { y: 0.2, size: 120, color: '#ff9ec8' }); lbl("(LAST YEAR'S SUN)", 0.5, 0.265, { size: 56, color: GOLD, alpha: clamp((t - W('lisa', 4) - 0.15) / 0.15), scale: pop(t, W('lisa', 4) + 0.15) }); });
  add('glow', 'glow', (E, s) => { s.fp = [-19, 0, 0];
    s.l = P(LISA, LISAP.x, LISAP.z - 1.2, LISAP.x + 0.5, LISAP.z - 10, LISAP.y); s.ic = hold(s.l, iceCream(), 1, [0, 0.2, 0.1]); s.g = glowRig(s.l, 0.7);
    s.b = P(BEACH(2), LISAP.x - 2.6, LISAP.z - 2.0, LISAP.x + 2, LISAP.z - 1.2, LISAP.y); },
    (E, lt, t, s) => { const hd0 = V(LISAP.x, LISAP.y + 2.9, LISAP.z - 1.2); mv(K(hd0.x, hd0.y - 0.3, hd0.z, 198, 3, 8.4, 44), K(hd0.x, hd0.y - 0.3, hd0.z, 194, 3, 7.2, 44), lt / 1.9);
      const lick = t > W('glow', 0) && t < W('glow', 2); s.l.apply(Object.assign(E.A.idle(t), { armRx: lick ? -112 : -75, armRz: lick ? 22 : 6, headX: lick ? 8 : -6, headY: lick ? 10 : 0 }));
      s.l.setExpr(t < W('glow', 2) ? (lick ? 'happy' : 'neutral') : 'joy');
      const gk = t < W('glow', 2) ? 0 : 0.55 * ramp(t, W('glow', 2), 0.3) * (0.85 + 0.15 * Math.sin(t * 9)); glowSet(s.g, gk, t, 20);
      once(s, 'sp', () => sparkles(W('glow', 2), hp(s.l, 0.2), 16, 2.2, 0.22));
      const sh = t > W('glow', 5); shades(s.b, sh); s.b.apply(sh ? Object.assign(E.A.idle(t), { armLx: -20 }) : Object.assign(E.A.idle(t), { armLx: -150, armLz: -30, headY: 10 })); s.b.setExpr(sh ? 'smirk' : 'squint'); });

  // ===================================================================== 3. the sun picks Huss
  add('picked', 'picked', (E, s) => { s.fp = [HB.x, 0, HB.z];
    s.h = huss(HB.x, HB.z, HB.x + 4, HB.z - 10);
    s.w = [[BEACH(0), -2.4], [BEACH(1), 0.3], [BEACH(2), 1.1], [KID(2), 1.9], [BEACH(3), 2.7], [BEACH(4), -0.1]].map(([o, a], i) => { const r = 3.6 + (i % 2) * 1.2; const x = HB.x + Math.cos(a) * r, z = HB.z + Math.sin(a) * r;
      const h = P(o, x, z, HB.x, HB.z); h.a = a; h.r = r; return h; });
    s.bm = beam(V(HB.x, 0, HB.z), 1.5, 70); },
    (E, lt, t, s) => { const t0 = W('picked', 4); const k = ramp(t, t0 - 0.12, 0.25);
      mv(K(HB.x, 1.8, HB.z, 150, 26, 15, 48), K(HB.x, 1.9, HB.z, 156, 30, 12.5, 48), lt / 1.3);
      s.bm.visible = t > t0 - 0.12; s.bm.userData.m.opacity = 0.6 * k; s.bm.userData.pool.material.opacity = 0.8 * k; s.bm.scale.set(k > 0 ? 0.2 + 0.8 * k : 0.01, 1, k > 0 ? 0.2 + 0.8 * k : 0.01);
      if (k > 0) { const p = E.points[1]; p.color.set('#fff3c0'); p.intensity = 22 * k; p.distance = 30; p.position.set(HB.x + 1, 6, HB.z - 2); }
      s.h.apply(t < t0 ? E.A.idle(t) : Object.assign(E.A.idle(t), { headX: -30, armLz: -25, armRz: 25 })); s.h.setExpr(t < t0 ? 'happy' : 'shocked');
      s.w.forEach((h, i) => { const back = ramp(t, t0 + 0.05 + i * 0.03, 0.4) * 1.8; h.root.position.set(HB.x + Math.cos(h.a) * (h.r + back), 0, HB.z + Math.sin(h.a) * (h.r + back));
        h.apply(Object.assign(E.A.idle(t, i), t > t0 ? { headX: -10, lean: -6 } : {})); h.setExpr(t > t0 ? 'wow' : 'happy'); });
      if (t > t0) E.overlay.flash = 0.3 * (1 - clamp((t - t0) / 0.25)); });
  add('sun1', 'sun1', (E, s) => { s.fp = [0, 0, -40]; },
    (E, lt, t, s) => { sunAt(SUNP, 13); sunTalk('sun1', t, 'grin');
      const pt = t < W('sun1', 3); SU.pose(pt ? { R: 55, Rx: -40, L: 10 } : { L: 30, R: 30, Lx: -20, Rx: -20 });
      mv(K(SUNP.x, SUNP.y - 1, SUNP.z, 6, -8, 84, 50), K(SUNP.x, SUNP.y - 1, SUNP.z, 2, -8, 72, 50), lt / 1.9);
      if (!pt) SUN.rotation.z = Math.sin(t * 6) * 0.05; });
  // Huss holds up his D
  add('dee', 'dee', (E, s) => { s.fp = [HB.x, 0, HB.z]; s.h = huss(HB.x, HB.z, HB.x, HB.z - 10); s.pp = paper(dPaperTex); E.add(s.pp); s.bm = beam(V(HB.x, 0, HB.z), 1.5, 70); s.bm.userData.m.opacity = 0.3; s.bm.userData.pool.material.opacity = 0.3; },
    (E, lt, t, s) => { const hd0 = V(HB.x, 2.7, HB.z); mv(K(hd0.x, hd0.y, hd0.z, 182, 34, 6.6, 46), K(hd0.x, hd0.y, hd0.z, 180, 36, 5.6, 46), lt / 1.5);
      const up = t > W('dee', 5) - 0.15; s.h.apply(Object.assign(E.A.idle(t), { headX: up ? -12 : -30, armRx: up ? -168 : -40, armRz: up ? -14 : 6, armLx: up ? -168 : 0, armLz: up ? 14 : -4 })); s.h.setExpr(t < W('dee', 2) ? 'sad' : up ? 'unimpressed' : 'sad');
      const hand = hp(s.h).add(V(0, 1.25, -0.25)); s.pp.visible = up; s.pp.position.copy(hand); s.pp.lookAt(E.camera.position); s.pp.scale.setScalar(Math.max(0.001, 0.55 * pop(t, W('dee', 5) - 0.15, 0.2)));
      const p = E.points[1]; p.color.set('#fff3c0'); p.intensity = 8; p.distance = 30; p.position.set(HB.x + 1, 6, HB.z - 2); });
  add('sun2', 'sun2', (E, s) => { s.fp = [0, 0, -40]; },
    (E, lt, t, s) => { sunAt(SUNP, 13); sunTalk('sun2', t, t < W('sun2', 3) ? 'smile' : 'grin');
      const fl = t > W('sun2', 3) ? Math.max(0, 1 - (t - W('sun2', 3)) / 0.9) : 0; SU.rays.scale.setScalar(1 + 0.45 * fl); SU.halo.scale.setScalar(4.4 * (1 + 0.5 * fl));
      SU.pose(t < W('sun2', 3) ? { L: 15, R: 15, Lx: -10, Rx: -10 } : { L: 70, R: 70 }); SUN.rotation.z = t < W('sun2', 3) ? Math.sin(t * 3) * 0.04 : 0;
      mv(K(SUNP.x, SUNP.y, SUNP.z, -8, -4, 82, 50), K(SUNP.x, SUNP.y, SUNP.z, -4, -4, 70, 50), lt / 2.0);
      if (t > W('sun2', 3)) { E.overlay.flash = 0.5 * fl * fl; E.overlay.flashColor = '#fff6c8'; once(s, 'sp', () => sparkles(W('sun2', 3), V(SUNP.x, SUNP.y + 4, SUNP.z + 14), 24, 14, 1.4)); } });
  // sunglasses, beach chair, bye
  add('left', 'left', (E, s) => { s.fp = [0, 0, -40]; },
    (E, lt, t, s) => { sunAt(SUNP, 13); const t1 = W('left', 4), t2 = W('left', 5);
      SU.shades.visible = t > t1 - 0.12; SU.shades.position.y = 0.17 + 1.4 * (1 - easeOut(clamp((t - t1 + 0.12) / 0.2)));
      SU.setFace(t > t1 + 0.1 ? 'grin' : 'smile'); SU.chair.visible = t > t2; SU.chair.scale.setScalar(0.5 * Math.max(0.001, pop(t, t2, 0.25)));
      SU.pose(t > t2 ? { L: 20, R: 8, Rx: -10 } : { L: 20, R: 20 }); if (t > t1 && t < t1 + 0.6) SUN.rotation.z = Math.sin((t - t1) * 20) * 0.04 * (1 - (t - t1) / 0.6);
      mv(K(SUNP.x, SUNP.y + 1, SUNP.z, 10, -6, 98, 50), K(SUNP.x, SUNP.y + 1, SUNP.z, 4, -6, 86, 50), lt / 2.2); });
  add('left@10', 'gone', (E, s) => { s.fp = [0, 0, -20]; s.h = huss(HB.x, HB.z, HB.x, HB.z - 10); s.tr = glowSprite('rgba(255,220,120,0.9)', 30, 1); E.add(s.tr);
    s.w = crowd([[BEACH(1), HB.x - 4.2, HB.z - 2.5, HB.x - 4.2, HB.z - 20], [BEACH(4), HB.x + 4.6, HB.z - 3.5, HB.x + 4.6, HB.z - 20]]); },
    (E, lt, t, s) => { const k = easeIn(clamp((lt - 0.12) / 0.4)); const p = V(lerp(SUNP.x, 260, k), lerp(SUNP.y, 28, k), lerp(SUNP.z, -700, k)); sunAt(p, 13, { ry: -0.6 * k });
      SU.shades.visible = true; SU.chair.visible = true; SU.chair.scale.setScalar(0.5); SU.setFace('grin'); SU.pose({ L: 40, R: 8, Rx: -10 });
      s.tr.visible = k > 0.02 && k < 0.98; s.tr.position.copy(p).lerp(SUNP, 0.35); s.tr.scale.set(60 + 200 * k, 18, 1); s.tr.material.opacity = 0.7 * (1 - k);
      E.cam([HB.x - 0.9, 2.5, HB.z + 4.4], [HB.x + 1, 19, HB.z - 60], { fov: 58 });
      s.h.apply(Object.assign(E.A.idle(t), { headX: -30, headY: -18 * k, armRx: -150, armRz: 10 * Math.sin(t * 14) })); s.h.setExpr('wow');
      s.w.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { headX: -35, headY: -18 * k })); h.setExpr('wow'); }); });

  // ===================================================================== 4. up into the sky; the rules
  add('float', 'float', (E, s) => { s.fp = [HB.x, 0, HB.z]; s.h = huss(HB.x, HB.z, HB.x, HB.z - 10);
    s.w = crowd([[BEACH(1), HB.x - 3.5, HB.z - 1.5, HB.x, HB.z], [BEACH(2), HB.x + 3.6, HB.z - 0.5, HB.x, HB.z], [KID(3), HB.x - 1.6, HB.z + 3.0, HB.x, HB.z], [BEACH(4), HB.x + 2.4, HB.z + 3.6, HB.x, HB.z]]); },
    (E, lt, t, s) => { const y = 14 * easeIn(clamp((lt - 0.15) / 1.4)); s.h.root.position.y = y; s.h.apply(E.A.float(t)); s.h.setExpr(y > 1 ? 'scared' : 'shocked');
      const hd = hp(s.h); E.cam([HB.x - 2.5, 1.4, HB.z - 9], [hd.x, lerp(hd.y, hd.y + 1.5, clamp(y / 14)), hd.z], { fov: 56 });
      s.w.forEach((h, i) => { const hh = hp(h); const a = Math.atan2(hd.y - hh.y, Math.hypot(hd.x - hh.x, hd.z - hh.z)) * 180 / Math.PI; h.apply(Object.assign(E.A.idle(t, i), { headX: -clamp(a, 0, 50) })); h.setExpr('wow'); }); });
  add('rule', 'rule', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); },
    (E, lt, t, s) => { s.h.apply(Object.assign(E.A.float(t), t > W('rule2', 3) ? { headX: 10 + Math.sin(t * 12) * 6 } : {})); s.h.setExpr(t < W('rule', 5) ? 'scared' : t < S('rule2') ? 'squint' : 'determined');
      const hd = hp(s.h); mv(K(hd.x, hd.y - 0.4, hd.z, 188, 0, 9.5, 42), K(hd.x, hd.y - 0.3, hd.z, 184, 0, 8.0, 42), lt / 3.7);
      sys(t, S('rule') + 0.05, 'SUN RULES', [[W('rule', 3), '1. ONLY GLOW WHEN HAPPY', '#ffffff'], [W('rule2', 3), "2. DON'T LOOK DOWN", '#ffffff']], { y: 0.17, size: 58 }); });
  add('looked', 'looked', (E, s) => { s.fp = [SKYH.x, 0, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x, SKYH.z - 10, SKYH.y); },
    (E, lt, t, s) => { const k = easeInOut(clamp(lt / 0.85)); const dy = -5 * k; s.h.root.position.y = SKYH.y + dy; s.h.apply(Object.assign(E.A.float(t), { headX: 40 })); s.h.setExpr('scared');
      const hd = hp(s.h); E.cam([hd.x, hd.y + 0.2, hd.z - 0.75], [hd.x, 0, hd.z - 3.5], { fov: lerp(34, 74, k), roll: 8 * k });
      E.overlay.vignette = 0.45; });

  // ===================================================================== 5. happy thoughts -> the whole town gets a tan
  const thinkShot = (s, which) => { s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); s.g = glowRig(s.h, 1);
    s.b = thought(); E.add(s.b); const it = [pizza(), dog('#c8894e', false), miniSchool(), paper(testPaperTex)];
    it[1].scale.setScalar(0.42); it[1].rotation.y = 0.5; it[1].position.y = -0.55; it[3].scale.setScalar(1.0); it.forEach((o) => s.b.userData.slot.add(o)); s.items = it; };
  add('pizza', 'pizza', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; thinkShot(s); },
    (E, lt, t, s) => { const gk = G(t); s.h.apply(Object.assign(E.A.float(t), t > W('pizza', 4) ? { headX: -8 } : {})); s.h.setExpr(t < W('pizza', 4) ? 'squint' : t < S('puppies') ? 'happy' : 'joy');
      const hd = hp(s.h); mv(K(hd.x + 0.3, hd.y + 0.25, hd.z, 172, 2, 9.0, 42), K(hd.x + 0.2, hd.y + 0.25, hd.z, 176, 2, 8.0, 42), lt / 1.9);
      glowSet(s.g, gk, t, 26); bubbleAt(s.b, s.h, t, W('pizza', 2), { dx: 0.5, dy: 1.6, s: 0.58 });
      slotShow(s.b, s.items, t < S('puppies') ? (t > W('pizza', 4) - 0.05 ? 0 : -1) : 1);
      const it = s.items[t < S('puppies') ? 0 : 1]; it.scale.setScalar((t < S('puppies') ? 0.9 : 0.42) * Math.max(0.001, pop(t, t < S('puppies') ? W('pizza', 4) - 0.05 : S('puppies'), 0.22)));
      if (t > S('puppies')) { it.rotation.y = 0.5 + Math.sin(t * 7) * 0.25; } });
  add('noschool', 'noschool', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; thinkShot(s); },
    (E, lt, t, s) => { const gk = G(t); s.h.apply(t > W('noschool', 2) ? E.A.cheer(t) : Object.assign(E.A.float(t), { headX: -10 })); s.h.setExpr(t > W('noschool', 2) ? 'laugh' : 'joy');
      const hd = hp(s.h); mv(K(hd.x, hd.y + 0.3, hd.z, 194, -14, 11, 48), K(hd.x, hd.y + 0.4, hd.z, 190, -16, 10, 48), lt / 1.0);
      glowSet(s.g, gk, t, 30); bubbleAt(s.b, s.h, t, S('noschool') - 0.3, { dx: 0.6, dy: 1.9, s: 0.7 }); slotShow(s.b, s.items, 2);
      s.items[2].scale.setScalar(0.62 * Math.max(0.001, pop(t, S('noschool') - 0.05, 0.22)));
      if (t > W('noschool', 2)) E.overlay.flash = 0.25 * Math.max(0, 1 - (t - W('noschool', 2)) / 0.4); });
  // the beach crowd tans; sunglasses pop on
  const TANP = V(-6, 0, -26);
  add('tan', 'tan', (E, s) => { s.fp = [TANP.x, 0, TANP.z];
    s.w = [[BEACH(0), -3.2, 0.6], [BEACH(1), -1.0, -0.4], [BEACH(2), 1.3, 0.4], [BEACH(3), 3.4, -0.5], [BEACH(5), -5.2, -1.2], [BEACH(4), 5.4, -1.5]].map(([o, dx, dz]) => P(o, TANP.x + dx, TANP.z + dz, TANP.x + dx * 0.5, TANP.z - 10));
    s.h = huss(TANP.x + 2, 60, TANP.x + 2, 0, 30, 0.56); s.g = glowRig(s.h, 1.6); },
    (E, lt, t, s) => { const t0 = W('tan', 5); mv(K(TANP.x, 3.4, TANP.z, 180, 9, 18.5, 50), K(TANP.x, 3.4, TANP.z, 180, 10, 16.5, 50), lt / 1.2);
      s.h.apply(E.A.cheer(t)); s.h.setExpr('laugh'); glowSet(s.g, 1.2, t, 0);
      s.w.forEach((h, i) => { const sh = t > t0 + i * 0.035; shades(h, sh); h.setExpr(sh ? (i % 2 ? 'smirk' : 'joy') : 'happy');
        const flex = i === 0 && sh ? { armLx: -10, armLz: -95, armRz: 95, armRx: -10 } : i === 3 && sh ? { armRx: -150, armRz: 20 } : {}; h.apply(Object.assign(E.A.idle(t, i), { headX: -8 }, flex)); });
      if (t > t0) once(s, 'sp', () => s.w.forEach((h, i) => sparkles(t0 + i * 0.035, hp(h, 0.15), 6, 1.2, 0.18, ['#ffffff']))); });
  add('grandma', 'grandma', (E, s) => { const gp = V(-16, 0, -28); s.fp = [gp.x, 0, gp.z];
    s.ch = beachChair('#ff5fa2', '#ffffff'); s.ch.scale.setScalar(1.15); s.ch.position.copy(gp); s.ch.rotation.y = Math.PI; E.add(s.ch);
    const ps = parasol('#ffffff', '#ff5fa2', 5.0, 3.0); ps.position.set(gp.x + 2.6, 0, gp.z + 1.6); E.add(ps);
    s.g = P(GRAN, gp.x, gp.z - 0.1, gp.x, gp.z - 10, seatY(0.9, 1.15)); shades(s.g, true); s.gp = gp; },
    (E, lt, t, s) => { const gp = s.gp; mv(K(gp.x, 2.4, gp.z - 0.3, 198, 8, 10.0, 46), K(gp.x, 2.4, gp.z - 0.3, 194, 7, 8.8, 46), lt / 1.1);
      const up = t > W('grandma', 1) - 0.1; s.g.apply(Object.assign(E.A.sit(), { armLx: -40, armLz: 6, armRx: up ? -120 : -40, armRz: up ? -12 : -6, headX: -4 })); s.g.setExpr(up ? 'smirk' : 'happy');
      if (up) { once(s, 'sp', () => sparkles(W('grandma', 1), hp(s.g, 0.25).add(V(0.25, 0, -0.5)), 10, 0.8, 0.22, ['#ffffff', '#fff6c0'])); tag(t, W('grandma', 1) + 0.1, 'GRANDMA', { y: 0.12, size: 110, color: '#ff9ec8' }); } });

  // ===================================================================== 6. the math test; the town goes dark
  add('then', 'then', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; thinkShot(s); },
    (E, lt, t, s) => { const gk = G(t), rem = t > W('then', 2) + 0.05; s.h.apply(Object.assign(E.A.float(t), rem ? { headX: 4, armLz: -30, armRz: 30 } : {})); s.h.setExpr(rem ? 'shocked' : 'joy');
      const hd = hp(s.h); E.cam(K(hd.x, hd.y - 0.1, hd.z, 164, 2, rem ? 5.6 : 7.2, 40).pos, [hd.x, hd.y - 0.1, hd.z], { fov: 40 });
      glowSet(s.g, gk, t, 26); s.b.visible = false; if (rem) E.overlay.zoomPunch = 0.06 * Math.max(0, 1 - (t - W('then', 2)) / 0.3); });
  add('test', 'test', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; thinkShot(s); },
    (E, lt, t, s) => { const gk = G(t); s.h.apply(Object.assign(E.A.float(t), { armLx: -150, armRx: -150, armLz: 40, armRz: -40, headX: 6 })); s.h.setExpr('scared');
      const hd = hp(s.h); mv(K(hd.x, hd.y + 0.5, hd.z, 188, 4, 8.6, 44), K(hd.x, hd.y + 0.5, hd.z, 186, 4, 9.4, 44), lt / 1.5);
      glowSet(s.g, gk, t, 22); bubbleAt(s.b, s.h, t, S('test') + 0.02, { dx: 0.6, dy: 1.85, s: 0.66 }); slotShow(s.b, s.items, 3);
      s.items[3].scale.setScalar(Math.max(0.001, pop(t, W('test', 3) - 0.15, 0.22))); });
  add('dark', 'dark', (E, s) => { s.fp = [6, 0, -6];
    s.w = crowd([[FOLK(1), -8.6, -3.8, -12, 8], [FOLK(2), -6.3, -2.6, -10, 8], [KID(1), -4.4, -4.0, -8, 8], [FOLK(4), -2.4, -3.0, -6, 8]]);
    s.w.forEach((h) => { h.root.position.y = 0.6; }); },
    (E, lt, t, s) => { mv({ pos: [-14, 8.5, 8.5], look: [16, 8, -55], fov: 54 }, { pos: [-14, 8.0, 7.6], look: [17, 7.5, -55], fov: 54 }, lt / 1.4);
      const d = t > W('dark', 5); s.w.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { headX: -25, headY: d ? (i - 1.5) * 18 : 0 }, d ? { armLx: -40, armRx: -40, armLz: 30, armRz: -30 } : {})); h.setExpr(d ? 'scared' : 'wow'); }); });
  add('scream', 'scream', (E, s) => { const c = V(-10, 0.6, -1.5); s.fp = [c.x, 0, c.z]; s.c = c;
    s.w = crowd([[FOLK(1), c.x - 1.8, c.z, c.x - 1.8, c.z - 10, 0.6], [FOLK(3), c.x + 0.4, c.z - 0.6, c.x + 0.4, c.z - 10, 0.6], [KID(4), c.x + 2.4, c.z, c.x + 2.4, c.z - 10, 0.6]]); },
    (E, lt, t, s) => { const c = s.c; E.cam([c.x + 0.4, 4.2, c.z - 13.5], [c.x + 0.3, 4.4, c.z], { fov: 46, shake: t > W('scream', 1) ? 0.04 : 0, t });
      const p = E.points[1]; p.color.set('#ffd49a'); p.intensity = 30; p.distance = 24; p.position.set(c.x + 1, 9.5, c.z - 2.5);
      const up = t > W('scream', 1); s.w.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), up ? { headX: -35, headY: (i - 1) * 10, armLx: -30, armRx: -30, armLz: 20, armRz: -20 } : { headY: (1 - i) * 30 * Math.sin(t * 5 + i) })); h.setExpr('shocked'); });
      lbl('AAAAAAH!', 0.5, 0.1, { size: 104, color: '#ffffff', rot: -4, scale: 0.8 + 0.2 * pop(t, S('scream') - 0.2, 0.2), alpha: 0.85 }); });
  add('me', 'me', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); },
    (E, lt, t, s) => { s.h.apply(E.A.panic(t)); s.h.setExpr('scared'); const hd = hp(s.h);
      E.cam(K(hd.x, hd.y - 0.3, hd.z, 186, 0, lerp(6.4, 5.6, clamp(lt / 1.1)), 42).pos, [hd.x, hd.y - 0.3, hd.z], { fov: 42, shake: 0.06, t });
      const p = E.points[0]; p.color.set('#9fb4ff'); p.intensity = 14; p.distance = 20; p.position.set(hd.x + 1, hd.y + 1, hd.z - 5);
      bubble(t, S('me') - 0.05, 99, 'AAAAAAH!', [0.5, 0.17], { size: 100, rot: 5, dy: 0 }); });
  // straining: almost, almost, almost ... nothing
  add('tried', 'tried', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); s.g = glowRig(s.h, 1); },
    (E, lt, t, s) => { const sh = Math.sin(t * 46) * 2; s.h.apply({ armLx: -55, armRx: -55, armLz: 22, armRz: -22, headX: 4, roll: sh, bob: Math.sin(t * 3) * 0.05 }); s.h.setExpr('strain');
      const hd = hp(s.h); mv(K(hd.x, hd.y - 0.5, hd.z, 172, 0, 7.6, 42), K(hd.x, hd.y - 0.5, hd.z, 174, 0, 6.8, 42), lt / 1.3);
      glowSet(s.g, G(t), t, 20); const p = E.points[1]; p.color.set('#9fb4ff'); p.intensity = 10; p.distance = 20; p.position.set(hd.x - 1, hd.y + 2, hd.z - 5);
      meter(t, M(t), { t0: S('tried') + 0.2 }); });
  add('almost', 'almost', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); s.g = glowRig(s.h, 1); },
    (E, lt, t, s) => { const sh = Math.sin(t * 52) * (2 + 3 * M(t)); s.h.apply({ armLx: -60, armRx: -60, armLz: 24, armRz: -24, headX: 2, roll: sh, bob: Math.sin(t * 3) * 0.05 }); s.h.setExpr('strain');
      const hd = hp(s.h); mv(K(hd.x, hd.y - 0.4, hd.z, 186, 2, 8.4, 42), K(hd.x, hd.y - 0.3, hd.z, 182, 2, 5.6, 42), lt / 4.6, easeIn);
      glowSet(s.g, G(t), t, 24); const p = E.points[1]; p.color.set('#9fb4ff'); p.intensity = 10; p.distance = 20; p.position.set(hd.x - 1, hd.y + 2, hd.z - 5);
      meter(t, M(t)); for (const a of AL) if (t > a && t < a + 0.25) E.overlay.zoomPunch = 0.05 * (1 - (t - a) / 0.25); });
  add('nothing', 'nothing', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); },
    (E, lt, t, s) => { s.h.apply(Object.assign(E.A.float(t * 0.4), { headX: 22, armLz: -8, armRz: 8, armLx: 0, armRx: 0 })); s.h.setExpr('sad');
      const hd = hp(s.h); E.cam(K(hd.x, hd.y - 2, hd.z, 200, 8, 17, 46).pos, [hd.x, hd.y - 2.5, hd.z], { fov: 46 });
      meter(t, M(t)); });

  // ===================================================================== 7. Mom; too bright; the truck
  const MOMP = V(SS.HUSS.x - 1.2, 0.24, 14.2);
  add('mom', 'mom', (E, s) => { s.fp = [MOMP.x, 0, MOMP.z]; s.m = P(MOM, MOMP.x, MOMP.z, MOMP.x - 2, MOMP.z - 10, MOMP.y); },
    (E, lt, t, s) => { mv({ pos: [MOMP.x + 2.4, 1.6, MOMP.z - 12.5], look: [MOMP.x, 5.4, MOMP.z], fov: 50 }, { pos: [MOMP.x + 2.0, 1.7, MOMP.z - 11.2], look: [MOMP.x, 5.4, MOMP.z], fov: 50 }, lt / 1.5);
      const y = t > W('mom', 3); s.m.apply(Object.assign(E.A.idle(t), { headX: -30, armLx: y ? -165 : -10, armLz: y ? -12 + Math.sin(t * 12) * 14 : -4, armRx: y ? -118 : -10, armRz: y ? -32 : 4, lean: y ? -6 : 0 })); s.m.setExpr(y ? 'talk2' : 'neutral');
      const p = E.points[1]; p.color.set('#ffd49a'); p.intensity = 26; p.distance = 22; p.position.set(MOMP.x + 3, 9, MOMP.z - 4); });
  add('proud', 'proud', (E, s) => { s.fp = [MOMP.x, 0, MOMP.z]; s.m = P(MOM, MOMP.x, MOMP.z, MOMP.x - 2, MOMP.z - 10, MOMP.y); },
    (E, lt, t, s) => { s.m.apply(Object.assign(E.A.talk(t), { headX: -24, armLx: -165, armLz: -12 + Math.sin(t * 12) * 14, armRx: -118, armRz: -32 })); const hd = hp(s.m);
      mv(K(hd.x, hd.y - 0.6, hd.z, 200, -12, 7.0, 44), K(hd.x, hd.y - 0.6, hd.z, 196, -12, 6.0, 44), lt / 1.6); E.talk(s.m, 'proud', t, 'joy');
      const p = E.points[1]; p.color.set('#ffd49a'); p.intensity = 24; p.distance = 22; p.position.set(MOMP.x + 3, 9, MOMP.z - 4);
      if (t > W('proud', 7)) { const k = ramp(t, W('proud', 7), 0.25); E.overlay.tint = '#fff2c0'; E.overlay.tintA = 0.12 * k; } });
  add('bright', 'bright', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); s.g = glowRig(s.h, 1.3); },
    (E, lt, t, s) => { const t0 = W('bright', 1); const b = t > t0; s.h.apply(b ? E.A.cheer(t) : Object.assign(E.A.float(t), { headX: 20 })); s.h.setExpr(b ? 'laugh' : 'wow');
      const hd = hp(s.h); E.cam(K(hd.x, hd.y - 0.6, hd.z, 180, -6, b ? lerp(7, 12, ramp(t, t0, 0.6)) : 7, 46).pos, [hd.x, hd.y - 0.6, hd.z], { fov: 46, shake: b ? 0.25 * Math.max(0, 1 - (t - t0) / 0.8) : 0, t });
      glowSet(s.g, G(t), t, 40); if (b) { E.overlay.flash = Math.max(0, 1 - (t - t0) / 0.55); E.overlay.flashColor = '#fffbe8'; E.overlay.zoomPunch = 0.06 * Math.max(0, 1 - (t - t0) / 0.3); } });
  add('bright@5', 'melt', (E, s) => { s.fp = [SS.TRUCK.x, 0, SS.TRUCK.z]; },
    (E, lt, t, s) => { mv({ pos: [SS.TRUCK.x + 10, 6.5, -5], look: [SS.TRUCK.x - 0.5, 2.6, SS.TRUCK.z], fov: 50 }, { pos: [SS.TRUCK.x + 9, 6.0, -4], look: [SS.TRUCK.x - 0.5, 2.2, SS.TRUCK.z], fov: 50 }, lt / 1.3);
      E.overlay.heat = 0.5;
      once(s, 'st', () => { for (let i = 0; i < 6; i++) E.breath(W('bright', 5) + 0.15 * i, V(SS.TRUCK.x - 3 + i * 1.3, 5, SS.TRUCK.z - 2), V(0, 1, 0), { size: 1.2, life: 1.2, spread: 1, rise: 2.5, color: '#ffffff', opacity: 0.6, n: 2 }); }); });
  add('patrick', 'patrick', (E, s) => { const pp = V(SS.TRUCK.x + 0.5, 0, SS.TRUCK.z - 3.2); s.fp = [pp.x, 0, pp.z]; s.pp = pp;
    s.p = P(PAT, pp.x, pp.z, pp.x - 1, pp.z - 10); s.wh = mesh(torus(0.62, 0.09, 8, 24), mat('#1d1d24')); E.add(s.wh); },
    (E, lt, t, s) => { const pp = s.pp; mv(K(pp.x, 2.6, pp.z, 188, 14, 10.5, 46), K(pp.x, 2.6, pp.z, 185, 13, 9.2, 46), lt / 1.7);
      s.p.apply(Object.assign(E.A.idle(t), { armLx: -62, armRx: -62, armLz: 22, armRz: -22 })); s.p.setExpr('unimpressed');
      const hl = V(0, 0, 0), hr = V(0, 0, 0); s.p.armL.userData.hand.getWorldPosition(hl); s.p.armR.userData.hand.getWorldPosition(hr); s.wh.position.copy(hl).lerp(hr, 0.5).add(V(0, 0.1, 0)); s.wh.lookAt(E.camera.position);
      E.overlay.heat = 0.3; once(s, 'dr', () => { for (let i = 0; i < 3; i++) E.breath(S('patrick') + 0.4 + i * 0.4, V(pp.x - 0.9 + i * 0.9, 1.8, pp.z - 0.3), V(0, -1, 0), { size: 0.14, life: 0.6, spread: 0.1, rise: -6, color: '#9fe3d0', opacity: 1, n: 1 }); }); });

  // ===================================================================== 8. sunset: the real sun comes back; the vote
  add('sunset', 'sunset', (E, s) => { s.fp = [0, 0, -30]; },
    (E, lt, t, s) => { const k = easeOut(clamp(lt / 1.4)); const p = V(lerp(240, 2, k), lerp(16, 30, k), lerp(-520, -150, k)); sunAt(p, 13, { ry: lerp(-0.7, -0.05, k) });
      SU.tan(1); SU.setFace('chill'); SU.shades.visible = true; SU.shades.position.set(0, 0.78, 0.66); SU.shades.rotation.x = -0.5; SU.chair.visible = true; SU.chair.scale.setScalar(0.5); SU.pose({ L: 24, R: 8, Rx: -10 });
      E.cam([-2, 3.5, -28], [0, 21, -150], { fov: 54 });
      const cp = E.camera.position, sd = p.clone().sub(cp); const sl = sd.length(); sd.normalize();
      for (const c of clouds.children) { const cd = c.position.clone().sub(cp); const cl = cd.length(); if (cl < sl + 30 && cd.normalize().angleTo(sd) < 0.26) c.visible = false; }
      tag(t, W('sunset', 4) + 0.1, 'TANNED!', { y: 0.2, size: 110, color: GOLD, rot: -6 }); });
  add('sun3', 'sun3', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x + 1.4, SKYH.z, SKYH.x + 1.4, SKYH.z - 10, SKYH.y); s.g = glowRig(s.h, 1); },
    (E, lt, t, s) => { const sp = V(SKYH.x - 2.4, SKYH.y + 4.0, SKYH.z + 1.2); sunAt(sp, 3.2, { ry: Math.PI - 0.35 }); SU.tan(1); sunTalk('sun3', t, 'chill');
      SU.shades.visible = true; SU.shades.position.set(0, 0.78, 0.66); SU.shades.rotation.x = -0.5;
      s.h.apply(Object.assign(E.A.float(t), { headX: -12 })); s.h.setExpr(t > W('sun3', 2) ? 'joy' : 'happy'); glowSet(s.g, 0.9, t, 18); const hd = hp(s.h);
      const pat = hd.clone().add(V(0, 0.8 + 0.18 * Math.max(0, Math.sin(t * 9)), 0)); SU.pose(Object.assign({ R: 22 }, aimArm(-1, pat)));
      const mid = hd.clone().lerp(sp, 0.42); mv({ pos: [mid.x - 1.2, mid.y - 1.0, mid.z - 23], look: [mid.x - 0.4, mid.y - 1.4, mid.z], fov: 44 }, { pos: [mid.x - 1.0, mid.y - 1.0, mid.z - 21], look: [mid.x - 0.4, mid.y - 1.4, mid.z], fov: 44 }, lt / 1.6); });
  const SIGNS = ['HUSS 4 SUN', 'WE LOVE HUSS', 'KEEP HUSS!', 'SUN GO HOME', 'HUSS!!!'];
  const SIGC = ['#ff3b4a', '#2f6fd6', '#2fae62', '#ff8a1f', '#a66bff'];
  const crowdSigns = (s, cx, cz, face) => { s.w = []; s.sg = []; for (let i = 0; i < 9; i++) { const r = i % 3, c = Math.floor(i / 3); const x = cx - 6 + r * 4.2 + (c % 2) * 1.6, z = cz + c * 3.2;
      const h = P(i % 3 === 1 ? KID(i) : BEACH(i), x, z, x, z + face * 10); s.w.push(h);
      if (i < SIGNS.length) { const p = placard(SIGNS[i], SIGC[i], '#ffffff'); p.scale.setScalar(1.1); E.add(p); s.sg.push([p, h]); } } };
  add('much', 'much', (E, s) => { s.fp = [0, 0, -26]; crowdSigns(s, 0, -26, -1); },
    (E, lt, t, s) => { mv({ pos: [0.5, 3.2, -43], look: [0, 4.8, -24], fov: 52 }, { pos: [0.4, 3.2, -41.5], look: [0, 4.8, -24], fov: 52 }, lt / 1.0);
      s.w.forEach((h, i) => { h.apply(Object.assign(E.A.cheer(t, i * 0.13), { headX: -25 })); h.setExpr(i % 2 ? 'joy' : 'laugh'); });
      s.sg.forEach(([p, h], i) => { const hd = hp(h); p.position.set(hd.x + 0.4, hd.y - 2.2 + 0.25 * Math.sin(t * 10 + i), hd.z - 0.4); p.rotation.set(0, Math.PI, Math.sin(t * 6 + i) * 0.12); }); });
  add('vote', 'vote', (E, s) => { s.fp = [0, 0, -26]; crowdSigns(s, 0, -26, -1); s.h = huss(5, -80, 5, -60, 24, 0.56); s.g = glowRig(s.h, 2.4); },
    (E, lt, t, s) => { clouds.visible = false; E.cam([0.5, 7.0, -12.5], [-2, 18, -85], { fov: 56 });
      s.w.forEach((h, i) => { const up = t > S('vote') + 0.15 + i * 0.04; h.apply(Object.assign(E.A.idle(t, i), up ? { armRx: -170, armRz: 6 } : {}, { headX: -15 })); h.setExpr('joy'); });
      s.sg.forEach(([p, h]) => { p.visible = false; });
      s.h.apply(E.A.float(t)); s.h.setExpr('joy'); glowSet(s.g, 1, t, 0);
      sunAt(V(-12, 27, -88), 5.5, { ry: 0.2 }); SU.tan(1); SU.setFace(t > W('vote', 2) ? 'wow' : 'chill'); SU.pose(t > S('vote') + 0.5 ? { L: 0, R: 160 } : { L: 20, R: 20 });
      sys(t, S('vote') + 0.1, 'TOWN VOTE', [[S('vote') + 0.35, 'HUSS: 1,203', GREEN, true], [W('vote', 2) + 0.05, 'SUN: 1', GREY]], { y: 0.17, size: 62, accent: GOLD }); });
  add('job', 'job', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); shades(s.h, true); s.g = glowRig(s.h, 1.2); },
    (E, lt, t, s) => { s.h.apply({ armLz: 48, armRz: -48, armLx: -18, armRx: -18, headX: -6, bob: Math.sin(t * 2) * 0.05 }); s.h.setExpr('smirk'); const hd = hp(s.h);
      mv(K(hd.x, hd.y - 0.8, hd.z, 192, -10, 9, 44), K(hd.x, hd.y - 0.8, hd.z, 186, -10, 8, 44), lt / 1.5); glowSet(s.g, 1.1, t, 26);
      stamp(t, W('job', 4), 'FULL TIME', { y: 0.27, size: 112, rot: -10 }); });
  // the real sun sells ice cream for Patrick now
  add('sunjob', 'sunjob', (E, s) => { s.fp = [SS.TRUCK.x, 0, SS.TRUCK.z];
    s.p = P(PAT, SS.TRUCK.x + 3.6, SS.TRUCK.z - 4.8, SS.TRUCK.x + 3, SS.TRUCK.z - 16);
    s.k = P(KID(1), SS.TRUCK.x - 0.6, SS.TRUCK.z - 5.4, SS.TRUCK.x + 1.5, SS.TRUCK.z - 16); s.ic = hold(s.k, iceCream(), 1, [0, 0.2, 0.1]);
    s.q = crowd([[KID(3), SS.TRUCK.x - 4.0, SS.TRUCK.z - 5.0, SS.TRUCK.x - 1.2, SS.TRUCK.z], [BEACH(2), SS.TRUCK.x - 6.6, SS.TRUCK.z - 5.8, SS.TRUCK.x - 1.2, SS.TRUCK.z]]); },
    (E, lt, t, s) => { mv({ pos: [SS.TRUCK.x + 4.6, 4.6, SS.TRUCK.z - 20], look: [SS.TRUCK.x + 0.6, 3.8, SS.TRUCK.z - 3], fov: 48 }, { pos: [SS.TRUCK.x + 4.2, 4.6, SS.TRUCK.z - 18.4], look: [SS.TRUCK.x + 0.6, 3.8, SS.TRUCK.z - 3], fov: 48 }, lt / 3.6);
      const wp = V(SS.TRUCK.x - 1.2, 4.9, SS.TRUCK.z - 2.9); sunAt(wp, 1.15, { ry: Math.PI + 0.2 }); SU.tan(1); SU.hat.visible = true; sunTalk('sunjob', -1, 'grin');
      const give = W('sunjob', 5), melt = ramp(t, give + 0.45, 0.9);
      SU.pose(t < give ? { L: 30, R: 30, Lx: -50, Rx: -50 } : { L: 20, R: 100 + Math.sin(t * 12) * 18 });
      s.k.apply(Object.assign(E.A.idle(t), { armRx: -95, armRz: 4, headX: 6 })); s.k.setExpr(melt > 0.5 ? 'sad' : t > give ? 'happy' : 'wow');
      s.ic.children[1].scale.set(1 + 0.7 * melt, Math.max(0.05, 1 - 0.95 * melt), 1 + 0.7 * melt); s.ic.children[1].position.y = 0.38 - 0.27 * melt;
      once(s, 'dr', () => { for (let i = 0; i < 4; i++) E.breath(give + 0.6 + i * 0.3, hp(s.k).add(V(0.5, -1.1, -0.7)), V(0, -1, 0), { size: 0.12, life: 0.5, spread: 0.1, rise: -6, color: '#ff9ec4', opacity: 1, n: 1 }); });
      const pw = t > W('sunjob', 9) - 0.1; s.p.apply(pw ? E.A.wave(t) : Object.assign(E.A.idle(t), { armRx: -60, armRz: 20 })); s.p.setExpr(pw ? 'joy' : 'happy');
      s.q.forEach((h, i) => { h.apply(E.A.idle(t, i)); h.setExpr('happy'); });
      arrow(t, W('sunjob', 3) + 0.05, [0.18, 0.14], wp.clone().add(V(0, 1.9, 0)), { color: GOLD, bend: 0.25 }); });

  // ===================================================================== 9. ending: cloudy tomorrow -> comment something happy
  add('final', 'final', (E, s) => { s.fp = [SKYH.x, SKYH.y, SKYH.z]; s.h = huss(SKYH.x, SKYH.z, SKYH.x - 1, SKYH.z - 10, SKYH.y); s.g = glowRig(s.h, 1);
    const R = rng(3); const gm = mat('#9aa3b5', { roughness: 1, emissive: '#9aa3b5', emissiveIntensity: 0.18 });
    s.cl = [[-1.55, -0.7, 0.55], [1.6, -0.15, 0.5], [0.1, -1.95, 0.6], [-1.3, 1.6, 0.4]].map(([x, y, sz]) => { const g = new E.THREE.Group(); for (let i = 0; i < 5; i++) { const r = (0.7 + R() * 0.5) * sz; const sp = mesh(sphere(r, 14, 10), gm, { cast: false }); sp.position.set((i - 2) * 0.75 * sz, R() * 0.4 * sz, (R() - 0.5) * 0.6 * sz); g.add(sp); }
      g.base = V(x, y, 0); E.add(g); return g; }); },
    (E, lt, t, s) => { clouds.visible = false; const hap = t > 61.3; s.h.apply(Object.assign(E.A.float(t * 0.5), { headX: hap ? -4 : 8, armLz: hap ? -70 : -10, armRz: hap ? 70 : 10 })); s.h.setExpr(hap ? 'joy' : 'sad'); const hd = hp(s.h);
      E.cam(K(hd.x, hd.y - 0.5, hd.z, 182, 0, lerp(8.6, 7.6, clamp(lt / 4)), 42).pos, [hd.x, hd.y - 0.5, hd.z], { fov: 42 });
      E.camera.updateMatrixWorld(); const right = V(1, 0, 0).applyQuaternion(E.camera.quaternion), up = V(0, 1, 0).applyQuaternion(E.camera.quaternion), fwd = V(0, 0, -1).applyQuaternion(E.camera.quaternion);
      const part = ramp(t, 61.3, 0.8);
      s.cl.forEach((c, i) => { c.position.copy(hd).addScaledVector(right, c.base.x * (1 + 0.9 * part) + Math.sin(t * 0.5 + i) * 0.15).addScaledVector(up, c.base.y - 0.5).addScaledVector(fwd, -1.2); c.quaternion.copy(E.camera.quaternion); });
      glowSet(s.g, G(t), t, 18);
      const typed = 'PUPPIES!!', n = Math.floor(clamp((t - 60.95) / 0.35) * typed.length), txt = n > 0 ? typed.slice(0, n) : 'Add a happy comment...';
      if (t > W('final', 6) - 0.1) { const a = pop(t, W('final', 6) - 0.1, 0.2); lbl(txt + (Math.floor(t * 3) % 2 && n < typed.length ? ' |' : ''), 0.5, 0.8, { size: 64, color: n > 0 ? '#1d1d24' : '#8a8fa0', bg: '#ffffff', stroke: false, scale: a });
        arrow(t, W('final', 6), [0.86, 0.66], [0.8, 0.765], { color: GOLD, bend: -0.3 }); } });

  return shots;
}

export const cues = [
  { at: 0, music: 'beach' }, { at: 0, sfx: 'birds', db: -16 }, { at: 0, sfx: 'waves', db: -14 },
  { at: 'hook@12', sfx: 'pop', db: -10 },
  { at: 'lisa@4', sfx: 'ding', db: -12 }, { at: 'glow@2', sfx: 'sparkle', db: -9 },
  { at: 'picked@4', offset: -0.12, sfx: 'beam', db: -8 }, { at: 'picked@4', sfx: 'gasp', db: -12 },
  { at: 'dee@3', sfx: 'trombone', db: -13 },
  { at: 'sun2@3', sfx: 'sparkle', db: -8 },
  { at: 'left@4', offset: -0.1, sfx: 'whoosh', db: -14 }, { at: 'left@4', offset: 0.08, sfx: 'pop', db: -10 }, { at: 'left@5', sfx: 'pop', db: -12 },
  { at: 'left@10', music: 'stop' }, { at: 'left@10', offset: 0.05, sfx: 'zoom', db: -7 },
  { at: 'float', music: 'sky' }, { at: 'float', sfx: 'wind', db: -12 },
  { at: 'rule@3', sfx: 'beep', db: -14 }, { at: 'rule2@3', sfx: 'beep', db: -14 },
  { at: 'looked', music: 'stop' }, { at: 'looked', sfx: 'vertigo', db: -9 },
  { at: 'pizza@4', music: 'happy' }, { at: 'pizza@4', sfx: 'ding', db: -11 }, { at: 'puppies', sfx: 'woof', db: -10 }, { at: 'noschool@2', sfx: 'charge', db: -8 }, { at: 'noschool@2', offset: 0.2, sfx: 'yay', db: -12 },
  { at: 'tan@5', sfx: 'shine', db: -9 }, { at: 'grandma@1', sfx: 'shine', db: -10 },
  { at: 'then@2', music: 'stop' }, { at: 'then@2', sfx: 'scratch', db: -8 },
  { at: 'test@3', music: 'gloom' }, { at: 'dark@4', sfx: 'powerdown', db: -6 },
  { at: 'scream', music: 'stop' }, { at: 'scream', offset: -0.28, sfx: 'scream', db: -9 }, { at: 'me', offset: 0.66, sfx: 'scream2', db: -5 },
  { at: 'tried', music: 'strain' },
  { at: 'almost', music: 'stop' }, { at: 'almost@0', sfx: 'rise', db: -13 }, { at: 'almost@1', sfx: 'rise2', db: -12 }, { at: 'almost@2', sfx: 'rise3', db: -11 },
  { at: 'nothing', sfx: 'crickets', db: -6 },
  { at: 'mom', music: 'warm' },
  { at: 'bright@1', music: 'glory' }, { at: 'bright@1', sfx: 'boom', db: -9 }, { at: 'bright@1', sfx: 'shine', db: -6 },
  { at: 'bright@5', sfx: 'sizzle', db: -8 }, { at: 'bright@5', offset: 0.6, sfx: 'drip', db: -8 },
  { at: 'patrick', music: 'stop' }, { at: 'patrick', offset: 0.45, sfx: 'drip', db: -10 }, { at: 'patrick', offset: 0.9, sfx: 'drip', db: -12 },
  { at: 'sunset', music: 'sunset' }, { at: 'sunset', sfx: 'waves', db: -14 }, { at: 'sunset@4', sfx: 'whistle', db: -14 },
  { at: 'much', sfx: 'cheer', db: -9 },
  { at: 'vote', music: 'stop' }, { at: 'vote', offset: 0.35, sfx: 'ding', db: -10 }, { at: 'vote@2', sfx: 'pop', db: -10 },
  { at: 'job', music: 'anthem' }, { at: 'job@4', sfx: 'stamp', db: -8 },
  { at: 'sunjob', music: 'beach' }, { at: 'sunjob@5', offset: 0.6, sfx: 'sizzle', db: -14 }, { at: 'sunjob@9', sfx: 'ding', db: -14 },
  { at: 'final', music: 'outro' }, { at: 'final', sfx: 'wind', db: -16 }, { at: 'final@6', sfx: 'pop', db: -12 }, { at: 'final', offset: 2.3, sfx: 'typing', db: -10 }, { at: 'final', offset: 2.75, sfx: 'shine', db: -10 },
];
