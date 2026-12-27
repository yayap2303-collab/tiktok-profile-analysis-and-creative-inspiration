// "In this town, the LOUDER you yell, the STRONGER you are... I can only whisper." (Loudville, an alpine valley)
// Lessons applied from the references: game-UI windows for powers and stats, a live meter that climbs the tension
// (SNEEZE METER), one-word captions, a nickname from the bully (Mouse) that pays off, the 'weakness' that saves the
// town, and a callback ending (Tank's whisper lesson wakes the Giant again) instead of a big finish.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, labelTex, canvasTex, texMat, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { loudWorld, LV, chalet, car, bus, pine, bake, featherTex, glowTex, mtnY } from './world_whisper.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const LILY = { name: 'lily', skin: '#c98d62', shirt: '#ffd23f', style: 'hoodie', pants: '#3a4a6b', hair: 'bun', hairColor: '#2b1a12', shoes: '#ff3b5c', scale: 0.9 };
const TANK = { name: 'tank', skin: '#e8b48c', shirt: '#3b3f4a', style: 'plain', text: 'LOUD', textColor: '#ffd54a', pants: '#1d1d24', hair: 'spiky', hairColor: '#1d1d1d', shoes: '#ffffff', scale: 1.3 };
const MOM = { name: 'mom', skin: '#f2c7a5', shirt: '#e2394c', style: 'apron', pants: '#3a4a6b', hair: 'long', hairColor: '#7a4a2a', shoes: '#ffffff', scale: 1.1 };
const GPA = { name: 'gpa', skin: '#f5d0b5', shirt: '#8fb3d9', style: 'cardigan', pants: '#6b5a4a', hair: 'short', hairColor: '#ececec', face: { glasses: true, mustache: true }, shoes: '#4a3a2a', scale: 1.02 };
const DAD = { name: 'dad', skin: '#e8b48c', shirt: '#c0392b', style: 'stripes', stripe: '#1d1d1d', pants: '#2c3e66', hair: 'short', hairColor: '#5a3a22', face: { mustache: true }, shoes: '#3b2a1e', scale: 1.22 };
const GIRL = { name: 'girl', skin: '#f5d0b5', shirt: '#ff5fa2', style: 'plain', pants: '#2c3e50', hair: 'long', hairColor: '#e2b04a', shoes: '#ffffff', scale: 0.85 };
const SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'], SH = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const TOWN = (i, o = {}) => Object.assign({ name: 'town' + i, skin: SK[i % 6], shirt: SH[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'cardigan'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.9, 1.0, 0.96, 1.08, 0.86][i % 5] }, o);
const KIDC = (i) => TOWN(i + 3, { scale: [0.78, 0.82, 0.86, 0.8, 0.84][i % 5] });

export const captionStyle = { mode: 'chunk', hi: '#ffffff', hiBy: { B: '#FFB020', W: '#ff8fb8' }, y: 0.63, size: 94, max: 1, maxChars: 14 };
const CY = '#5ff3ff', GOLD = '#ffd54a', RED = '#ff4d5e', GREEN = '#7CFF6B', WHISP = '#bfe8ff';

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = loudWorld(E); const G = C.giant, GU = G.userData;
  E.scene.updateMatrixWorld(true);
  const HU = LV.HUSS, KI = LV.KITCHEN, SQ = LV.SQUARE, YD = LV.YARD, LK = LV.LAKE;

  // ---------------- the Giant's face, in world space ----------------
  const GW = (lx, ly, lz) => GU.head.localToWorld(V(lx, ly, lz));
  const FACE = GW(0, 0, 7.5), NOSE = GW(0, -0.6, 13.5), NOSEC = GW(0, -0.6, 9.8), EYER = GW(-3.5, 1.7, 7.6), MUSR = GW(-3.2, -4.6, 9.2), MOUTH = GW(0, -6.6, 8.4), NOSTR = GW(-1.15, -3.5, 10.3);
  const GX = (x, y, z) => G.localToWorld(V(x, y, z));   // giant-local -> world
  const TOP = LV.MTNH;
  // camera looking straight down at the face (crown at the top of the frame)
  const faceCam = (E, d = 56, o = {}) => { const c = o.at || FACE; E.cam([c.x + d * 0.2 + (o.dx || 0), c.y + d, c.z + (o.dz || 0)], [c.x - 0.5 + (o.lx || 0), c.y, c.z + (o.dz || 0) + (o.lz || 0)], { fov: o.fov || 50, shake: o.shake || 0, t: o.t || 0, roll: o.roll || 0 }); };
  const gface = (t, o = {}) => { const k = o.twitch || 0, fl = o.flare || 0;
    GU.nose.rotation.set(Math.sin(t * 23 + 1) * 0.035 * k, 0, Math.sin(t * 31) * 0.06 * k); GU.nose.scale.set(1 + 0.04 * k * Math.sin(t * 40), 1 + 0.03 * k * Math.sin(t * 37 + 2), 1);
    GU.nostrils.forEach((n) => n.scale.set(1.15 * (1 + fl * 0.7), 0.5 * (1 + fl * 1.4), 1 + fl * 0.4));
    GU.brows.forEach((b, i) => { b.position.y = 4.1 + (o.browUp || 0); b.rotation.z = (i ? 1 : -1) * (o.browAng || 0); });
    GU.mouth.scale.set(1.25, 0.3 + (o.mouth || 0) * 1.0, 0.35); GU.mus.position.set(0, -4.4 + (o.musDn || 0), 8.0 + (o.musUp || 0));
    GU.musL.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * (o.musCurl || 0); });
    GU.cheeks.forEach((c) => c.scale.set(1, 0.72, 0.28 * (1 + (o.puff || 0) * 2.5))); };
  const giantReset = () => { G.setEye(-1, 0); G.setEye(1, 0); gface(0); };

  // ---------------- world state (every shot sets all of it: render workers start mid-film) ----------------
  const reset = () => { C.houses.huss.visible = true; giantReset(); C.freeze(null); };
  const env = (name, x, y, z) => { E.setEnv(name); reset(); E.focus(x, y, z); };
  const day = (x = 0, z = 0, y = 0) => env('alpine', x, y, z);
  const morn = (x = 0, z = 0, y = 0) => env('alpine-morning', x, y, z);
  const gold = (x = 0, z = 0, y = 0) => env('alpine-gold', x, y, z);
  const inside = (lx = 0, lz = 0) => env('alpine-in', KI.x + lx, 0, KI.z + lz);

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; return h; };
  const prop = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o; };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const sys = (t, t0, title, lines, o = {}) => { if (t < t0) return; const ls = lines.filter((l) => t >= l[0]).map((l) => ({ text: l[1], color: l[2] || '#ffffff', glow: !!l[3], scale: 0.85 + 0.15 * pop(t, l[0], 0.16), a: clamp((t - l[0]) / 0.08) }));
    E.overlay.cards.push(Object.assign({ title, lines: ls, x: 0.5, y: 0.19, size: 64, accent: CY, scale: pop(t, t0, 0.24) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const arrow = (t, t0, a, b, o = {}) => { if (t < t0) return; const [x1, y1] = scr(a), [x2, y2] = scr(b); const k = clamp((t - t0) / 0.3);
    E.overlay.arrows.push({ x1, y1, x2, y2, k: easeOut(k), color: o.color || GOLD, bend: o.bend ?? 0.18 }); if (k > 0.6 && o.text) lbl(o.text, (x1 + x2) / 2 + (o.dx || 0), Math.min(y1, y2) - (o.dy ?? 0.05), { size: o.size || 84, color: o.color || GOLD, scale: pop(t, t0 + 0.2) }); };
  const sparkle = (E, t0, p, n = 8, col = '#fff6a8', sz = 0.35) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.03, V(p.x, p.y, p.z), V(Math.cos(i * 2.4), 0.6, Math.sin(i * 2.4)), { size: sz, life: 0.7, spread: 2.2, rise: 0.4, color: col, opacity: 0.95, glow: 0.9 }); };
  const dust = (E, t0, p, n = 8, s = 1) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0 + (i % 3) * 0.04, V(p.x, p.y + 0.3, p.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 0.9 * s, life: 1.0, spread: 2.6 * s, rise: 0.5, color: '#d9cdb4', opacity: 0.7, glow: 0, n: 2 }); } };
  const meter = (t, k, o = {}) => { const v = clamp(k); const hot = v > 0.9; const blink = hot ? 0.75 + 0.25 * Math.sin(t * 22) : 1;
    E.overlay.meters.push(Object.assign({ x: 0.5, y: 0.1, w: 0.62, h: 40, k: v, title: 'SNEEZE METER', value: Math.round(v * 100) + '%', color: v > 0.75 ? RED : v > 0.4 ? GOLD : GREEN, alpha: blink, scale: o.t0 !== undefined ? pop(t, o.t0) : 1 }, o)); };
  const zzz = (t, p, o = {}) => { const [sx, sy] = scr(p); for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1;
    lbl('Z', sx + (o.dx ?? 0.05) + ph * 0.1, sy - 0.03 - ph * (o.rise ?? 0.14), { size: (o.size || 72) * (0.55 + ph * 0.75), color: '#ffffff', alpha: Math.sin(ph * Math.PI) * (o.a ?? 1), strokeColor: '#3b5bdb', stroke: 9, rot: -10 }); } };
  const kidH = (h) => h.root.scale.x * 4.6;
  // sound-wave rings (the yelling): a fixed pool per shot, driven analytically
  const ringG = new T.TorusGeometry(1, 0.075, 6, 44);
  const rings = (n = 7, col = '#ffffff') => { const arr = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 7; m.visible = false; E.add(m); arr.push(m); } return arr; };
  const waves = (arr, t, t0, p, dir, o = {}) => { const gap = o.gap ?? 0.08, life = o.life ?? 0.7, sp = o.speed ?? 16, s0 = o.s0 ?? 0.5, gr = o.grow ?? 4, a0 = o.a ?? 0.9, n = Math.min(arr.length, Math.ceil((o.dur ?? 0.6) / gap));
    arr.forEach((m, i) => { const st = t0 + i * gap, age = t - st; if (i >= n || age < 0 || age > life) { m.visible = false; return; }
      m.visible = true; m.position.copy(p).addScaledVector(dir, age * sp); m.scale.setScalar(s0 + age * gr); m.lookAt(m.position.clone().add(dir)); m.material.opacity = a0 * (1 - age / life) * Math.min(1, age / 0.05); }); };
  const yellPose = (k = 1) => ({ armLx: -25 * k, armRx: -25 * k, armLz: -35 * k, armRz: 35 * k, lean: -8 * k, headX: -12 * k });
  const shhPose = { armRx: -142, armRz: -22, armLz: -6 };
  const coverPose = { armLx: -142, armRx: -142, armLz: 22, armRz: -22, headX: 6 };
  const climbPose = (t) => { const s = Math.sin(t * 9); return { armLx: -165 + s * 28, armRx: -165 - s * 28, armLz: -10, armRz: 10, legLx: -30 + s * 30, legRx: -30 - s * 30, lean: 28 }; };
  const tiptoe = (t) => { const s = Math.sin(t * 5); return { legLx: s * 22, legRx: -s * 22, armLx: -70, armRx: -70, armLz: -30, armRz: 30, bob: 0.22 + Math.abs(Math.cos(t * 5)) * 0.08, lean: 12, headY: Math.sin(t * 1.7) * 25 }; };
  const flail = (t, ph = 0) => { const s = Math.sin((t + ph) * 16); return { armLx: -150 + s * 40, armRx: -150 - s * 40, armLz: -40, armRz: 40, legLx: s * 40, legRx: -s * 40 }; };
  const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + h * 4 * u * (1 - u), lerp(a.z, b.z, u));
  const ball = () => { const g = new T.Group(); const m = mesh(sphere(0.55, 18, 14), new T.MeshStandardMaterial({ map: canvasTex(256, 128, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#1d1d1d';
    for (const [cx, cy] of [[30, 64], [94, 30], [94, 98], [158, 64], [222, 30], [222, 98]]) { x.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; x.lineTo(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15); } x.fill(); } }), roughness: 0.5 })); g.add(m); return E.add(g); };
  const ears = (h) => { const g = new T.Group(); for (const s of [-1, 1]) { const e = mesh(cyl(0.55, 0.55, 0.14, 20), mat('#a7a9b4')); e.rotation.x = Math.PI / 2; e.position.set(s * 0.62, 1.86, 0.05); g.add(e);
    const ein = mesh(cyl(0.34, 0.34, 0.16, 18), mat('#ff9fb6')); ein.rotation.x = Math.PI / 2; ein.position.set(s * 0.62, 1.86, 0.08); g.add(ein); } h.head.add(g); return g; };
  const medal = (h) => { const g = new T.Group(); const rib = mesh(torus(0.62, 0.09, 6, 20, Math.PI), mat('#2f6fd6')); rib.rotation.z = Math.PI; g.add(rib);
    const d = mesh(cyl(0.38, 0.38, 0.1, 20), mat(GOLD, { metalness: 0.6, roughness: 0.3, emissive: '#7a5a00', emissiveIntensity: 0.3 })); d.rotation.x = Math.PI / 2; d.position.set(0, -0.72, 0.05); g.add(d);
    g.position.set(0, 1.9, 0.64); h.body.add(g); return g; };
  const sweat = (h, n = 2) => { const arr = []; for (let i = 0; i < n; i++) { const d = new T.Group(); const s = mesh(sphere(0.16, 10, 8), mat('#8fd3ff', { roughness: 0.2 })); d.add(s); const c = mesh(cone(0.15, 0.26, 8), mat('#8fd3ff', { roughness: 0.2 })); c.position.y = 0.2; d.add(c); h.head.add(d); arr.push(d); } return arr; };
  const sweatTick = (arr, t) => arr.forEach((d, i) => { const ph = (t * 1.4 + i * 0.5) % 1; d.position.set((i ? -1 : 1) * 0.72, 1.0 - ph * 0.7, 0.3); d.visible = ph < 0.85; });
  // bird
  const bird = (col = '#4a7fd6') => { const g = new T.Group(); const bm = mat(col), wm = mat('#ffffff');
    const b = mesh(sphere(0.55, 14, 10), bm); b.scale.set(1, 0.85, 1.4); g.add(b); const bel = mesh(sphere(0.45, 12, 9), wm); bel.scale.set(0.9, 0.7, 1.2); bel.position.set(0, -0.15, 0.1); g.add(bel);
    const hd = mesh(sphere(0.38, 12, 10), bm); hd.position.set(0, 0.35, 0.72); g.add(hd); const bk = mesh(cone(0.12, 0.36, 8), mat('#ffb020')); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.3, 1.12); g.add(bk);
    for (const s of [-1, 1]) { const e = mesh(sphere(0.07, 8, 6), mat('#111111')); e.position.set(s * 0.2, 0.45, 0.98); g.add(e); }
    const tl = mesh(box(0.5, 0.06, 0.6), bm); tl.position.set(0, 0.05, -0.85); tl.rotation.x = -0.25; g.add(tl);
    const wings = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * 0.4, 0.2, 0); g.add(p); const w = mesh(box(1.4, 0.06, 0.7), bm); w.position.x = s * 0.7; p.add(w); return p; });
    g.userData.wings = wings; return E.add(g); };
  const flap = (b, t, k = 1) => b.userData.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * 18) * 0.8 * k; });
  // the feather: a double-sided textured card; rests tilted on the nose so the top cam and the town-side cam both read it
  const FQ = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, -0.174, 0.985), V(1, 0, 0), V(0, 0.985, 0.174)));
  const feather = (s = 1.15) => { const g = new T.Group(); const ft = featherTex(); const m = new T.Mesh(new T.PlaneGeometry(1.0 * s, 3.0 * s), new T.MeshStandardMaterial({ map: ft, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: 0.3, transparent: true, alphaTest: 0.08, side: T.DoubleSide, roughness: 0.8 }));
    m.castShadow = true; g.add(m); const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex('#fff6c8'), transparent: true, depthWrite: false, opacity: 0, fog: false })); gl.scale.setScalar(6 * s); gl.renderOrder = 6; g.add(gl); g.userData.glow = gl; return E.add(g); };
  // feather timeline (absolute t): falls onto the nose, nudged twice by the whispers, then floats away
  const FREST = NOSE.clone().add(V(0.6, 0.35, 0)), INCH = 1.1;
  const fPose = (f, t) => { const t0 = W('morning', 5) - 0.05, t1 = W('landed', 7) + 0.1;
    const m1 = W('moved', 1) - 0.1, m2 = W('meter', 0) - 0.3, a0 = W('away', 2) - 0.1;
    f.quaternion.copy(FQ); const gl = f.userData && f.userData.glow;
    if (gl) gl.material.opacity = t < t1 ? 0.55 : t < a0 ? 0.55 * Math.max(0, 1 - (t - t1) / 0.6) : 0.45 * clamp((t - a0) / 0.3);
    if (t < t0) { f.visible = false; return; }
    f.visible = true;
    if (t < t1) { const u = (t - t0) / (t1 - t0), e = 1 - Math.pow(1 - u, 1.6); const sw = Math.sin(u * Math.PI * 5) * (1 - u);
      f.position.set(FREST.x + sw * 4.5 + (1 - e) * 3, lerp(FREST.y + 26, FREST.y, e), FREST.z + Math.cos(u * Math.PI * 5) * (1 - u) * 1.5);
      f.rotateOnWorldAxis(V(0, 0, 1), sw * 0.6); f.rotateOnWorldAxis(V(0, 1, 0), Math.sin(u * 6) * 0.45); return; }
    let x = FREST.x; if (t > m1) x += INCH * easeOut((t - m1) / 0.35); if (t > m2) x += INCH * 0.8 * easeOut((t - m2) / 0.35);
    if (t < a0) { f.position.set(x, FREST.y, FREST.z); if (t > W('meter', 3) && t < a0) f.position.y += Math.abs(Math.sin(t * 30)) * 0.08; return; }
    const u = (t - a0) / 2.4; f.position.set(x + u * 4 + Math.sin(u * 9) * 1.5, FREST.y + easeIn(clamp(u * 1.5)) * 2 + u * 9, FREST.z + u * 8); f.rotateOnWorldAxis(V(0, 0, 1), Math.sin(u * 8) * 0.6); };

  // ---------------- the crowd at the summit (in front of the Giant's head, town side) ----------------
  const CROWD = [[TANK, -27, -255], [LILY, -31.5, -257.5], [MOM, -36, -255.5], [GPA, -40.5, -257.5], [DAD, -45, -255], [TOWN(1), -24, -250.5], [TOWN(2), -29, -251],
    [TOWN(3), -34, -251], [TOWN(4), -39, -250.5], [TOWN(5), -44, -251], [TOWN(6), -48.5, -253], [TOWN(7), -50, -258]];
  const HUSSUM = V(-19.5, TOP, -252.5);   // Huss stands at the right edge of the crowd, by the foot of the beard
  const TOWNV = V(-33, 0, -180);
  const smooth01 = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
  const WHPOSE = { armLx: -90, armRx: -90, armLz: 30, armRz: -30, lean: 0, headX: -14 };
  // reverse angle: from beyond the feather (on the nose) looking down at Huss on the mustache
  const revCam = (E, s, back = 4.2, up = 4.2, fov = 44, k = 0.2) => { const hp = E.headPos(s.h); const d = FREST.clone().sub(hp).setY(0).normalize();
    const tg = hp.clone().lerp(FREST, k); E.cam([FREST.x + d.x * back, FREST.y + up, FREST.z + d.z * back], [tg.x, tg.y - 0.4 * k / 0.2, tg.z], { fov }); };
  // in front of Huss (between him and the nose), a little to his right
  const closeCam = (E, s, dist = 2.2, side = 4.0, up = 0.8, fov = 50) => { const hp = E.headPos(s.h); const f = E.facing(s.h).setY(0).normalize(), r = V(-f.z, 0, f.x);
    E.cam([hp.x + f.x * dist + r.x * side, hp.y + up, hp.z + f.z * dist + r.z * side], [hp.x, hp.y - 0.2, hp.z], { fov }); };
  // camera target for the falling feather: the bird first, then the feather
  const fTmp = new T.Object3D();
  const fTrack = (t, birdP) => { fPose(fTmp, t); const t0 = W('morning', 5) - 0.05; const fp = t < t0 ? V(FREST.x + 3, FREST.y + 26, FREST.z) : fTmp.position.clone();
    if (!birdP) return fp; return birdP.clone().lerp(fp, smooth01((t - t0 + 0.35) / 0.6)); };
  const crowd = (look = FACE) => CROWD.map(([o, x, z], i) => { const h = P(o, x, z, look.x, look.z, TOP); h.i = i; return h; });
  const crowdLook = (cr, tx, tz, k = 1, from = FACE) => cr.forEach((h) => { const a0 = faceTo(h.root.position.x, h.root.position.z, from.x, from.z), a1 = faceTo(h.root.position.x, h.root.position.z, tx, tz); let d = a1 - a0; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; h.root.rotation.y = a0 + d * k; });

  // ---------------- the shots ----------------
  const shots = [
    // ================= HOOK: a girl yells at a ball; it rockets toward the mountain (the Giant on top) =================
    { at: 0, name: 'hook', enter(E, s) { day(0, 30); s.g = P(GIRL, -1.2, 40, 0, -100); s.b = ball(); s.r = rings(8); s.ty = 0.55;
        s.bp = (t) => { const u = clamp((t - s.ty - 0.12) / 1.8); return arc(V(-1.2, 0.55, 37.5), V(-4, 70, -170), 30, u); };
        for (let tt = s.ty + 0.15; tt < s.ty + 1.6; tt += 0.05) E.breath(tt, s.bp(tt), V(0, 0, 1), { size: 0.35, life: 0.4, spread: 0.6, rise: 0.1, color: '#ffffff', opacity: 0.5, n: 1 }); },
      update(E, lt, t, s) { const ty = s.ty; const yk = clamp((t - ty) / 0.15) * (t < ty + 1.0 ? 1 : 0.4);
        s.g.apply(Object.assign(E.A.idle(t), yellPose(yk))); s.g.setExpr(t < ty ? 'determined' : t < ty + 1.0 ? 'joy' : 'happy');
        const m = E.mouthPos(s.g, 0.7); waves(s.r, t, ty, m, V(0, 0.05, -1), { dur: 0.7, speed: 18 });
        const u = clamp((t - ty - 0.12) / 1.8); s.b.position.copy(s.bp(t)); s.b.rotation.x = -u * 30;
        const k = easeInOut(clamp((t - 0.3) / 2.0)); E.cam([lerp(2.8, 1.5, k), lerp(4.2, 9, k), lerp(47, 52, k)], [lerp(-1.2, -2, k), lerp(4.2, 40, k), lerp(38, -150, k)], { fov: lerp(46, 34, k) });
        sys(t, W('hook', 7), 'LOUDVILLE RULE', [[W('hook', 7), 'VOLUME = POWER', GOLD, true]], { y: 0.2 }); } },
    // ================= Yell at any car, and it flies =================
    { at: 'car', name: 'car', enter(E, s) { day(0, 20); s.d = P(DAD, -2.2, 22, 3.0, 14.5); s.c = E.add(car('#e2394c')); s.r = rings(8); s.ty = S('car') + 0.12; },
      update(E, lt, t, s) { const ty = s.ty, yk = clamp((t - ty) / 0.12) * (t < ty + 0.9 ? 1 : 0.3); s.d.apply(Object.assign(E.A.idle(t), yellPose(yk))); s.d.setExpr(t < ty ? 'angry' : 'joy');
        waves(s.r, t, ty, E.mouthPos(s.d, 0.7), E.facing(s.d), { dur: 0.6 });
        const c0 = V(3.2, 0, 14.0), u = clamp((t - W('car', 4)) / 1.1); s.c.rotation.set(0, Math.PI / 2 + 0.25, 0);
        if (u <= 0) { s.c.position.copy(c0); s.c.position.y = t > ty + 0.15 ? Math.abs(Math.sin(t * 40)) * 0.12 : 0; } else { s.c.position.copy(arc(c0, V(30, 6, -40), 26, u)); s.c.rotation.set(u * 6, Math.PI / 2 + 0.25 + u * 3, u * 4); }
        E.cam([-7.5, 3.6, 30.5], [1.5, 3.4 + clamp((t - W('car', 4)) / 1.0) * 6, 15], { fov: 50 });
        tag(t, W('car', 6), 'WHOOSH', { y: 0.3, color: GOLD, size: 100, rot: -8 }); } },
    // ================= Lily yells at a school bus; it lands in the next town =================
    { at: 'lily', name: 'lily', enter(E, s) { day(4, 26); s.l = P(LILY, -1.8, 34, 10, 30); s.b = E.add(bus()); s.r = rings(9, '#fff3b0'); s.ty = W('lily', 3); },
      update(E, lt, t, s) { const ty = s.ty, yk = clamp((t - ty) / 0.12) * (t < ty + 0.8 ? 1 : 0.25); s.l.apply(Object.assign(E.A.idle(t), yellPose(yk))); s.l.setExpr(t < ty ? 'smirk' : t < ty + 0.9 ? 'joy' : 'happy');
        waves(s.r, t, ty, E.mouthPos(s.l, 0.6), E.facing(s.l), { dur: 0.6 });
        const b0 = V(5.5, 0, 30.5), u = clamp((t - ty - 0.15) / 1.7); s.b.rotation.set(0, 0, 0);
        if (u <= 0) s.b.position.copy(b0); else { s.b.position.copy(arc(b0, V(400, 10, -20), 50, easeOut(u))); s.b.rotation.set(u * 2, u * 0.4, -u * 5); }
        const k = easeInOut(clamp((t - ty - 0.1) / 1.1)); E.cam([lerp(-8.5, -10, k), lerp(3.8, 6, k), lerp(37.5, 40, k)], [lerp(3, 300, k), lerp(3.4, 14, k), lerp(30, -10, k)], { fov: lerp(52, 40, k) });
        const land = W('lily', 9); if (t > land) { const [sx, sy] = scr(V(400, 10, -20)); lbl('*', sx, sy, { size: 150, color: '#ffffff', scale: pop(t, land) * (1 + 0.2 * Math.sin(t * 20)), stroke: 8, strokeColor: GOLD });
          tag(t, W('lily', 12), 'NEXT TOWN', { x: clamp(sx, 0.25, 0.75), y: clamp(sy - 0.07, 0.1, 0.5), size: 86, color: GOLD }); } } },
    // ================= When my mom yells... =================
    { at: 'mom', name: 'mom', enter(E, s) { day(-8, 16); s.m = P(MOM, -7.2, 16.4, 2, 16.4); },
      update(E, lt, t, s) { const k = clamp(lt / 0.9); s.m.apply({ armLz: -10 - k * 10, armRz: 10 + k * 10, squash: 1 + 0.08 * easeOut(k), lean: -6 * k, headX: -10 * k }); s.m.setExpr(k < 0.95 ? 'determined' : 'angry');
        E.camMove({ pos: [1.4, 5.0, 21.0], look: [-7.2, 4.8, 16.4], fov: 46 }, { pos: [-0.8, 5.4, 18.8], look: [-7.2, 5.3, 16.4], fov: 40 }, lt / 1.1, easeInOut); } },
    // ================= DINNER! =================
    { at: 'dinner', name: 'dinner', enter(E, s) { day(-8, 16); s.m = P(MOM, -7.2, 16.4, 2, 16.4); s.r = rings(9, '#ffe3f0'); s.ty = S('dinner'); },
      update(E, lt, t, s) { s.m.apply(Object.assign(yellPose(1), { armLx: -100, armRx: -100, armLz: -30, armRz: 30, headX: -14 })); s.m.setExpr('joy');
        waves(s.r, t, s.ty, E.mouthPos(s.m, 0.7), E.facing(s.m), { dur: 0.7, gap: 0.07, speed: 20, grow: 6 });
        E.overlay.zoomPunch = 0.06 * Math.max(0, 1 - lt / 0.3); E.cam([0.6, 5.6, 17.9], [-7.2, 5.4, 16.4], { fov: 40, shake: 0.25 * Math.max(0, 1 - lt / 0.5), t }); } },
    // ================= Every kid on the street flies home =================
    { at: 'kids', name: 'kids', enter(E, s) { day(0, 30); s.k = [0, 1, 2, 3, 4].map((i) => E.human(KIDC(i), 0, 0, 0));
        s.path = [[V(1.5, 0, 34), V(-11, 1, 36), 7], [V(-2, 0, 44), V(11, 1, 56), 9], [V(2.5, 0, 26), V(11, 1, -8), 12], [V(-1, 0, 52), V(-11, 1, 54), 8], [V(3, 0, 40), V(-11, 1, 74), 13]]; },
      update(E, lt, t, s) { s.k.forEach((h, i) => { const [a, b, hh] = s.path[i]; const t0 = S('kids') + 0.05 + i * 0.12, u = clamp((t - t0) / 1.0);
          h.root.position.copy(arc(a, b, hh, easeInOut(u))); h.root.rotation.set(u * (i % 2 ? 5 : -5), faceTo(a.x, a.z, b.x, b.z), u * 2); h.apply(u > 0 && u < 1 ? flail(t, i) : E.A.idle(t, i)); h.setExpr(u > 0 ? 'shocked' : 'happy'); h.root.visible = u < 0.99; });
        E.cam([0, 13 + lt * 1.2, 16 - lt * 1.0], [0, 3, 46], { fov: 56 });
        tag(t, W('kids', 5), 'HOME!', { y: 0.22, size: 120, color: GOLD }); } },
    // ================= Grandpa sneezes: the house moves two streets over =================
    { at: 'gpa', name: 'gpa', enter(E, s) { day(-16, 14); C.houses.huss.visible = false; s.h = bake(chalet({ wood: '#a86a3c', roof: '#7a2e1f', shutter: '#2f8f5b', flowers: '#e2394c' })); E.add(s.h);
        s.g = P(GPA, -8.6, 12.0, 10, 12.0); s.ch = E.add(rockChair()); s.ts = W('gpa', 2) + 0.15; dust(E, s.ts + 0.05, V(-16, 0, 14), 10, 2.2);
        E.breath(s.ts, V(-7.6, 4.3, 12.0), V(1, 0.1, 0), { size: 0.6, life: 0.6, spread: 2.0, rise: 0.2, color: '#ffffff', opacity: 0.8, n: 4 }); },
      update(E, lt, t, s) { const ts = s.ts, u = clamp((t - ts - 0.05) / 0.5); s.h.position.set(-16 - 62 * easeIn(u), 0, 14); s.h.rotation.y = Math.PI / 2; s.h.visible = u < 1;
        const rock = Math.sin(t * 2.4) * 0.12; s.ch.position.set(-8.6, 0, 12.0); s.ch.rotation.set(0, Math.PI / 2, rock); s.g.root.position.set(-8.4, 0.55, 12.0); s.g.root.rotation.set(0, Math.PI / 2, rock);
        const pre = t < ts ? clamp((t - S('gpa') - 0.25) / (ts - S('gpa') - 0.25)) : 0; s.g.apply(Object.assign(E.A.sit(), { headX: t < ts ? -22 * pre : 18 * Math.max(0, 1 - (t - ts) / 0.4), armLx: -40, armRx: -40 }));
        s.g.setExpr(t < ts ? (pre > 0.4 ? 'squint' : 'neutral') : t < ts + 0.6 ? 'shocked' : 'blink');
        E.cam([7.5, 6.2, 31], [-15, 3.6, 12.5], { fov: 50, shake: t > ts && t < ts + 0.4 ? 0.3 : 0, t });
        if (t > W('gpa', 7)) arrow(t, W('gpa', 7), V(-14, 4, 12), V(-34, 4, 12), { text: '2 STREETS', color: GOLD, bend: 0.25 }); } },
    // ================= Tank, the loudest kid in school =================
    { at: 'tank', name: 'tank', enter(E, s) { day(YD.x, YD.z); s.k = P(TANK, YD.x - 2, YD.z + 2, YD.x - 14, YD.z + 10); s.f = [P(KIDC(0), YD.x - 6.5, YD.z - 2.5, YD.x - 2, YD.z + 2), P(KIDC(1), YD.x + 3.4, YD.z - 2, YD.x - 2, YD.z + 2)]; },
      update(E, lt, t, s) { s.k.apply({ armLx: -60, armRx: -60, armLz: 38, armRz: -38, headX: -8, lean: -4 }); s.k.setExpr('smirk'); s.f.forEach((h, i) => { h.apply(E.A.idle(t, i)); h.setExpr('scared'); });
        E.camMove({ pos: [YD.x - 12, 3.4, YD.z + 15], look: [YD.x - 2, 5.0, YD.z + 2], fov: 44 }, { pos: [YD.x - 11, 3.2, YD.z + 13], look: [YD.x - 2, 5.4, YD.z + 2], fov: 40 }, lt / 1.5, easeOut);
        tag(t, W('tank', 1), 'TANK', { y: 0.15, color: '#ff8a3d' });
        sys(t, W('tank', 3) - 0.05, 'LOUDEST KID', [[W('tank', 3), 'VOLUME: 140 dB', RED, true]], { y: 0.28, size: 58 }); } },
    { at: 'tank@7', name: 'tank-tree', enter(E, s) { day(YD.x, YD.z); s.k = P(TANK, YD.x - 3, YD.z + 3, YD.x + 6, YD.z + 3); s.p = E.add(pine(1.0)); s.r = rings(10); s.ty = W('tank', 8);
        s.roots = new T.Group(); for (let i = 0; i < 6; i++) { const r = mesh(cyl(0.12, 0.28, 1.6, 6), mat('#6b4a2f')); const a = i / 6 * Math.PI * 2; r.position.set(Math.cos(a) * 0.5, -0.4, Math.sin(a) * 0.5); r.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); s.roots.add(r); } s.p.add(s.roots); dust(E, W('tank', 12), V(YD.x + 6, 0, YD.z + 3), 10, 1.4); },
      update(E, lt, t, s) { const ty = s.ty, yk = clamp((t - ty) / 0.12); s.k.apply(Object.assign(E.A.idle(t), yellPose(yk))); s.k.setExpr(t < ty ? 'angry' : 'joy');
        waves(s.r, t, ty, E.mouthPos(s.k, 0.7), E.facing(s.k), { dur: 1.2, gap: 0.09, speed: 14, grow: 5 });
        const tp = V(YD.x + 6, 0, YD.z + 3), out = W('tank', 12), u = clamp((t - out) / 1.0);
        const shake = t > ty + 0.1 && t < out ? Math.sin(t * 50) * 0.06 * clamp((t - ty) / 0.5) : 0;
        if (u <= 0) { s.p.position.set(tp.x, 0, tp.z); s.p.rotation.set(0, 0, shake); s.roots.visible = false; }
        else { s.roots.visible = true; s.p.position.copy(arc(tp, V(tp.x + 40, 8, tp.z - 30), 18, u)); s.p.rotation.set(-u * 2, u * 2, -u * 4); }
        E.cam([YD.x + 1.5, 4.2, YD.z + 15], [YD.x + 2.5, 4.4 + u * 5, YD.z + 2], { fov: 52, shake: t > ty && t < ty + 1.2 ? 0.12 : 0, t });
        if (t > out + 0.1) tag(t, out + 0.1, 'OUT!', { y: 0.27, color: RED, size: 130, rot: -10 }); } },
    // ================= My name is Huss =================
    { at: 'name', name: 'name', enter(E, s) { day(-10, 14); s.h = P(HUSS, -7.6, 14.5, 4, 18); },
      update(E, lt, t, s) { s.h.apply(lt < 0.25 ? E.A.idle(t) : E.A.wave(t)); s.h.setExpr('happy');
        E.camMove({ pos: [-1.5, 4.4, 22.5], look: [-7.6, 4.0, 14.5], fov: 40 }, { pos: [-2.2, 4.4, 21.2], look: [-7.6, 4.1, 14.5], fov: 38 }, lt / 0.9, easeOut);
        tag(t, W('name', 3), 'HUSS', { y: 0.16, color: '#ff8a1f' }); } },
    // ================= ...my power only works when I whisper =================
    { at: 'mine', name: 'mine', enter(E, s) { day(-8, 15); s.h = P(HUSS, -7.6, 14.5, 4, 18); },
      update(E, lt, t, s) { const w = W('mine', 5), k = clamp((t - w) / 0.25); s.h.apply(Object.assign(E.A.idle(t), { armRx: lerp(0, shhPose.armRx, k), armRz: lerp(4, shhPose.armRz, k) })); s.h.setExpr(t < w ? 'neutral' : 'smirk');
        E.camMove({ pos: [-3.0, 4.6, 19.6], look: [-7.6, 4.3, 14.5], fov: 36 }, { pos: [-3.6, 4.7, 18.6], look: [-7.6, 4.5, 14.5], fov: 32 }, lt / 2.0, easeInOut);
        sys(t, W('mine', 2), 'POWER TYPE', [[W('mine', 2), '???', '#9aa0a8'], [W('mine', 7), 'WHISPER', WHISP, true]], { y: 0.2 }); } },
    // ================= Twenty minutes whispering at a cookie =================
    { at: 'cookie', name: 'cookie', enter(E, s) { inside(0, 0); s.h = P(HUSS, KI.x - 2.4, KI.z + 1.2, KI.x + 0.4, KI.z + 0.2); s.c = E.add(cookie()); s.r = rings(8, WHISP); s.h.root.position.y = 1.02; s.ch = E.add(kchair()); s.ch.position.set(KI.x - 2.6, 0, KI.z + 1.2); s.ch.rotation.y = Math.PI / 2; },
      update(E, lt, t, s) { s.h.apply(Object.assign(E.A.sit(), { lean: 26, armLx: -70, armRx: -70, armLz: 10, armRz: -10, headX: 6 })); E.talk(s.h, 'cookie', t, 'squint');
        s.c.position.set(KI.x + 0.4, 3.05, KI.z + 0.2);
        waves(s.r, t, S('cookie') + 0.4, E.mouthPos(s.h, 0.5), V(1, -0.25, -0.18).normalize(), { dur: 1.6, gap: 0.3, life: 1.3, speed: 1.6, s0: 0.12, grow: 0.5, a: 0.55 });
        const sp = clamp((t - W('cookie', 6)) / 0.9); C.clock.hMin.rotation.z = -(t * 0.6 + sp * 40); C.clock.hHour.rotation.z = -(t * 0.05 + sp * 3.3);
        E.cam([KI.x + 5.8, 4.5, KI.z + 0.4], [KI.x - 1.2, 3.3, KI.z + 1.0], { fov: 42 });
        tag(t, W('cookie', 7), '20 MIN', { y: 0.2, color: GOLD, font: 'mono', size: 110 }); } },
    { at: 'inch', name: 'inch', enter(E, s) { inside(0, 0); s.h = P(HUSS, KI.x - 2.4, KI.z + 1.2, KI.x + 0.4, KI.z + 0.2); s.c = E.add(cookie()); s.h.root.position.y = 1.02; s.ch = E.add(kchair()); s.ch.position.set(KI.x - 2.6, 0, KI.z + 1.2); s.ch.rotation.y = Math.PI / 2; s.c0 = V(KI.x + 0.4, 3.05, KI.z + 0.2); },
      update(E, lt, t, s) { const mv = W('inch', 1), u = easeOut(clamp((t - mv) / 0.3)); s.c.position.copy(s.c0).add(V(0.42 * u, 0, 0));
        s.h.apply(Object.assign(E.A.sit(), t > mv + 0.3 ? { armLx: -150, armRx: -150, armLz: -15, armRz: 15 } : { lean: 26, armLx: -70, armRx: -70 })); s.h.setExpr(t > mv + 0.3 ? 'joy' : 'squint');
        E.cam([KI.x + 1.6, 4.1, KI.z + 3.2], [KI.x + 0.4, 3.1, KI.z + 0.2], { fov: 42 });
        if (t > mv + 0.15) arrow(t, mv + 0.15, s.c0.clone().add(V(0, 0.4, 0)), s.c0.clone().add(V(0.6, 0.4, 0)), { text: '1 INCH', color: GOLD, bend: 0.4, dy: 0.06 }); } },
    // ================= When I yell, my voice cracks and nothing moves =================
    { at: 'yell', name: 'yell', enter(E, s) { day(0, 18); s.h = P(HUSS, -2.6, 22, 3.2, 14); s.c = E.add(car('#e2394c')); s.c.position.set(3.2, 0, 14.0); s.c.rotation.y = Math.PI / 2 + 0.25; s.r = rings(4); s.ty = W('yell', 2); },
      update(E, lt, t, s) { const ty = s.ty, yk = clamp((t - ty) / 0.12) * (t < ty + 0.7 ? 1 : 0); s.h.apply(Object.assign(E.A.idle(t), yellPose(yk))); s.h.setExpr(t < ty ? 'determined' : t < ty + 0.7 ? 'joy' : t < W('yell', 6) ? 'shocked' : 'unimpressed');
        waves(s.r, t, ty + 0.05, E.mouthPos(s.h, 0.6), E.facing(s.h), { dur: 0.3, gap: 0.1, life: 0.35, speed: 5, s0: 0.25, grow: 0.8, a: 0.6 });
        E.cam([5.2, 3.3, 11.6], [-2.2, 3.5, 21.5], { fov: 34 });
        if (t > W('yell', 4)) lbl('*crack*', 0.36, 0.36, { size: 70, color: '#ffffff', rot: -8, scale: pop(t, W('yell', 4)) });
        sys(t, W('yell', 6), 'YELL CHECK', [[W('yell', 6), 'VOLUME: 12 dB', '#ffffff'], [W('yell', 7), 'POWER: 0%', RED, true]], { y: 0.2, accent: RED }); } },
    // ================= Training: every morning, yelling at a tiny tree =================
    { at: 'train', name: 'train', enter(E, s) { morn(-27, 10); s.h = P(HUSS, -27.9, 10, -22, 13); s.p = E.add(pine(0.16)); s.p.position.set(-25.4, 0, 10); s.r = rings(5);
        s.band = mesh(rbox(1.5, 0.28, 1.42, 0.1), mat('#e2394c')); s.band.position.y = 0.95; s.h.head.add(s.band); },
      update(E, lt, t, s) { const ph = (t * 1.6) % 1, yk = ph < 0.55 ? 1 : 0; s.h.apply(Object.assign(E.A.idle(t), yellPose(yk), { squash: yk ? 0.96 : 1 })); s.h.setExpr(yk ? 'joy' : 'strain');
        waves(s.r, t, t - ph / 1.6, E.mouthPos(s.h, 0.6), E.facing(s.h), { dur: 0.3, gap: 0.1, life: 0.3, speed: 4, s0: 0.2, grow: 0.8, a: 0.5 });
        E.cam([-24.4, 2.8, 20.5], [-26.5, 2.1, 10], { fov: 46 });
        const d0 = W('train', 3), day_ = t < d0 ? 0 : Math.min(47, 1 + Math.floor(Math.pow((t - d0) / (EN('train') - d0), 2.2) * 46)); if (t >= d0) lbl('DAY ' + day_, 0.5, 0.16, { size: 110, color: GOLD, font: 'mono', scale: 1 }); } },
    { at: 'rock', name: 'rock', enter(E, s) { morn(-25, 10); s.p = E.add(pine(0.16)); s.p.position.set(-25.4, 0, 10); s.b = bird('#e2574c'); s.b.scale.setScalar(0.32); },
      update(E, lt, t, s) { const lnd = W('rock', 2), u = clamp((t - (lnd - 0.45)) / 0.45); s.b.position.copy(arc(V(-21.9, 3.5, 12), V(-25.4, 1.5, 10), 0.8, easeOut(u))); s.b.rotation.y = -Math.PI / 2 - 0.4; flap(s.b, t, u < 1 ? 1 : 0); s.b.visible = u > 0;
        E.cam([-25.5, 1.4, 13.4], [-25.4, 0.8, 10], { fov: 40 }); } },
    // ================= At school everyone calls me Mouse =================
    { at: 'mouse', name: 'mouse', enter(E, s) { day(YD.x, YD.z); s.h = P(HUSS, YD.x, YD.z, YD.x + 8, YD.z + 6); s.k = [P(TANK, YD.x - 5, YD.z + 3.5, YD.x, YD.z), P(KIDC(0), YD.x - 3.5, YD.z - 4.5, YD.x, YD.z), P(KIDC(1), YD.x + 4, YD.z - 4, YD.x, YD.z), P(KIDC(2), YD.x + 5, YD.z + 2.5, YD.x, YD.z)];
        s.e = ears(s.h); },
      update(E, lt, t, s) { s.h.apply(E.A.idle(t)); s.h.setExpr('sad'); s.k.forEach((h, i) => { h.apply(E.A.laughPoint(t, i * 0.3)); h.setExpr('laugh'); });
        const me = W('mouse', 6); s.e.visible = t > me; s.e.scale.setScalar(pop(t, me));
        E.camMove({ pos: [YD.x + 9, 5.2, YD.z + 9.5], look: [YD.x, 3.4, YD.z], fov: 50 }, { pos: [YD.x + 8, 5.0, YD.z + 8.5], look: [YD.x, 3.6, YD.z], fov: 46 }, lt / 1.6, easeOut);
        tag(t, me, 'MOUSE', { y: 0.18, color: '#c9ccd6', size: 130, rot: -6 }); } },
    { at: 'speak', name: 'speak', enter(E, s) { day(YD.x, YD.z); s.h = P(HUSS, YD.x + 1.4, YD.z, YD.x - 5, YD.z); s.k = P(TANK, YD.x - 2.6, YD.z, YD.x + 5, YD.z); s.r = rings(9); },
      update(E, lt, t, s) { const ty = S('speak'); s.k.apply(Object.assign(yellPose(1), { lean: 14, headX: 8 })); E.talk(s.k, 'speak', t, 'angry');
        waves(s.r, t, ty, E.mouthPos(s.k, 0.7), E.facing(s.k), { dur: 0.8, gap: 0.09, speed: 10, grow: 3 });
        s.h.apply({ lean: -14 - Math.sin(t * 30) * 2, armLx: -40, armRx: -40, armLz: -50, armRz: 50, headX: -10 }); s.h.setExpr('squint'); E.overlay.speed = 0.5;
        E.cam([YD.x + 6.6, 5.1, YD.z + 3.0], [YD.x - 2.6, 5.5, YD.z], { fov: 42, shake: 0.14, t }); } },
    // ================= But there's something bigger than all of us =================
    { at: 'but', name: 'but', enter(E, s) { day(0, -40); s.p = [P(TOWN(1), -3, -36, 0, -45), P(TOWN(2), 2.5, -35, 0, -45), P(TOWN(4), 0, -38, 0, -45)]; },
      update(E, lt, t, s) { s.p.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { headX: -18 })); h.setExpr('wow'); });
        const k = easeInOut(clamp((lt - 0.3) / 1.9)); E.cam([0, lerp(3.4, 58, k), lerp(-26, -40, k)], [lerp(0, -8, k), lerp(4.2, 80, k), lerp(-45, -292, k)], { fov: lerp(46, 34, k) }); } },
    // ================= Up on the mountain sleeps the Giant =================
    { at: 'giant', name: 'giant', enter(E, s) { day(-10, -292, TOP); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 1.6)); E.cam([lerp(44, 26, k), lerp(176, 152, k), lerp(-272, -280, k)], [-35, 88, -291], { fov: 48 });
        zzz(t, GW(-2, 4, 14), { size: 80 }); } },
    { at: 'years', name: 'years', enter(E, s) { day(FACE.x, FACE.z, TOP); s.b = [bird('#4a7fd6'), bird('#ffb020')]; s.b.forEach((b, i) => { b.scale.setScalar(1.6); b.position.copy(GW(i ? 3.4 : -3.6, 5.6, 8.3)); b.rotation.y = Math.PI / 2 + (i ? 0.5 : -0.5); }); },
      update(E, lt, t, s) { faceCam(E, lerp(66, 58, easeOut(clamp(lt / 1.6)))); zzz(t, GW(-6, 2, 10), { size: 84 });
        sys(t, W('years', 2), 'STATUS: ASLEEP', [[W('years', 4), '300 YEARS', GOLD, true]], { y: 0.16, size: 60 }); } },
    // ================= And we have one rule =================
    { at: 'rule', name: 'rule', enter(E, s) { day(0, -42); s.p = [P(TOWN(5), 6, -37, -6, -40), P(TOWN(6), 9, -35, -6, -40)]; },
      update(E, lt, t, s) { s.p.forEach((h, i) => { const x = lerp(6 + i * 3, -2 + i * 3, lt / 1.2); h.root.position.x = x; h.apply(Object.assign(tiptoe(t + i), shhPose)); h.setExpr('scared'); });
        E.cam([0.5, 5.0, -24], [0, 5.2, -45], { fov: 44 }); } },
    { at: 'never', name: 'never', enter(E, s) { day(0, -44); },
      update(E, lt, t, s) { E.cam([0, 4.9, -33.5 + lt * 1.6], [0, 4.9, -45], { fov: 40 }); const ws = [W('never', 0), W('never', 1), W('never', 2)];
        E.overlay.zoomPunch = ws.reduce((a, w) => a + (t > w ? 0.05 * Math.max(0, 1 - (t - w) / 0.2) : 0), 0);
        stamp(t, ws[0], 'NEVER', { y: 0.22, rot: -8 }); stamp(t, ws[1], 'WAKE', { y: 0.33, rot: 6, bg: '#1b1b2a' }); stamp(t, ws[2], 'THE GIANT', { y: 0.44, rot: -5 }); } },
    // ================= The last time he woke up, he sneezed (300 years ago) =================
    { at: 'last', name: 'last', enter(E, s) { day(FACE.x, FACE.z, TOP); s.sn = W('last', 7) + 0.05; const p = NOSE.clone();
        for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; E.breath(s.sn + (i % 4) * 0.03, p.clone().add(V(4, 1, 0)), V(Math.cos(a) * 0.6 + 0.9, 0.7 + (i % 3) * 0.2, Math.sin(a) * 0.8), { size: 6, life: 1.0, spread: 26, rise: 2, color: '#ffffff', opacity: 0.92, glow: 0.2, n: 2 }); } },
      update(E, lt, t, s) { const sn = s.sn, pre = clamp((t - W('last', 4)) / (sn - W('last', 4)));
        const op = t < W('last', 4) ? 1 : t < sn + 0.3 ? 0.06 : 1; G.setEye(-1, op); G.setEye(1, op); gface(t, { flare: pre, browAng: t < sn ? 0.25 * pre : 0, puff: t < sn ? pre : 0, mouth: t > sn && t < sn + 0.6 ? 1 : 0, twitch: pre * 1.5 });
        faceCam(E, 62 - pre * 8, { shake: t > sn && t < sn + 0.5 ? 1.6 : pre * 0.25, t }); s.__ticked = 1; C.tick(E, t, { breath: 1 + pre * 6 });
        E.overlay.desat = 0.8; E.overlay.tint = '#b07a3a'; E.overlay.tintA = 0.28; E.overlay.vignette = 0.5; if (t > sn && t < sn + 0.25) E.overlay.flash = 0.6 * (1 - (t - sn) / 0.25);
        lbl('300 YEARS AGO', 0.5, 0.1, { size: 72, color: '#f3dfb8', font: 'mono', stroke: 8 }); if (t > sn) stamp(t, sn, 'ACHOO!', { y: 0.3, rot: -6, bg: null, color: '#ffffff', stroke: 12, size: 150 }); } },
    { at: 'lake', name: 'lake', enter(E, s) { day(LK.x, LK.z); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 1.1)); E.cam([LK.x + 30 - k * 4, 30 - k * 5, LK.z + 44 - k * 6], [LK.x + 4, 0, LK.z], { fov: 48 }); } },
    // ================= One morning a bird dropped a feather =================
    { at: 'morning', name: 'morning', enter(E, s) { morn(FACE.x, FACE.z, TOP); s.b = bird('#4a7fd6'); s.b.scale.setScalar(1.6); s.f = feather(); },
      update(E, lt, t, s) { const u = clamp(lt / 2.48); s.b.position.set(lerp(-80, 10, u), FREST.y + 27 + Math.sin(t * 3) * 0.5, FREST.z + 1.5); s.b.rotation.y = Math.PI / 2; flap(s.b, t); fPose(s.f, t);
        const tg = fTrack(t, s.b.position); E.cam([tg.x + 5, tg.y + 1, tg.z + 22], [tg.x - 1, tg.y - 2.5, tg.z], { fov: 48 }); } },
    { at: 'landed', name: 'landed', enter(E, s) { morn(FACE.x, FACE.z, TOP); s.f = feather(); },
      update(E, lt, t, s) { fPose(s.f, t); const tg = fTrack(t), k = easeInOut(clamp((t - W('landed', 6)) / 0.9));
        E.cam([tg.x + lerp(5, 6, k), tg.y + lerp(1, 4.5, k), tg.z + lerp(22, 15, k)], [tg.x - 1, tg.y - lerp(2.5, 1.5, k), tg.z], { fov: 48 });
        if (t > W('landed', 9)) tag(t, W('landed', 9), 'BOOP', { y: 0.3, color: '#ffffff', size: 100, rot: -8 }); } },
    // ================= His nose started twitching =================
    { at: 'twitch', name: 'twitch', enter(E, s) { morn(FACE.x, FACE.z, TOP); s.f = feather(); },
      update(E, lt, t, s) { fPose(s.f, t); const k = clamp(lt / 0.6); gface(t, { twitch: 1.2 * k, flare: 0.2 * k });
        s.f.position.y += Math.abs(Math.sin(t * 31)) * 0.15 * k;
        faceCam(E, 34, { at: NOSEC, lx: 0, dx: 4 }); meter(t, 0.12 * clamp((t - W('twitch', 1)) / 0.3), { t0: W('twitch', 1) }); } },
    // ================= If he sneezed, the whole town would fly into the ocean (imagined) =================
    { at: 'ocean', name: 'ocean', enter(E, s) { day(0, 30); s.hs = [0, 1, 2].map((i) => E.add(bake(chalet({ wood: ['#a86a3c', '#9a5b32', '#b5743f'][i], roof: ['#7a2e1f', '#2f5d8a', '#4a3a32'][i], flowers: '#e2394c' }))));
        s.ppl = [0, 1, 2, 3, 4].map((i) => E.human(TOWN(i + 2), 0, 0, 0)); s.c = E.add(car('#2f6fd6')); },
      update(E, lt, t, s) { const u0 = S('ocean') + 0.25;
        s.hs.forEach((h, i) => { const u = clamp((t - S('ocean') + 0.4 - i * 0.25) / 2.8); const a = V([-7, 8, -3][i], [7, 10, 16][i], [4, 12, 22][i]); h.position.copy(arc(a, V(a.x * 3, 40, a.z + 160), 30, easeIn(u))); h.rotation.set(u * 1.4 * (i % 2 ? 1 : -1) + 0.3, (i % 2 ? -1 : 1) * Math.PI / 2 + u, u * 2 + 0.2); });
        s.ppl.forEach((h, i) => { const u = clamp((t - u0 - 0.1 - i * 0.12) / 2.0); const a = V([-5, 4, -2, 6, 1][i], 0, [10, 18, 26, 4, 34][i]); h.root.position.copy(arc(a, V(a.x * 3, 20, a.z + 120), 24, easeIn(u))); h.root.rotation.set(u * 6, 0, u * 3); h.apply(flail(t, i)); h.setExpr('scared'); });
        { const u = clamp((t - u0 - 0.3) / 2.2); s.c.position.copy(arc(V(3.2, 0, 24), V(12, 10, 170), 30, easeIn(u))); s.c.rotation.set(u * 4, Math.PI / 2, u * 6); }
        E.cam([0, 7, -14], [0, 7, 40], { fov: 56, shake: 0.35, t }); E.overlay.speed = 0.8; E.overlay.desat = 0.55; E.overlay.tint = '#6fb8ff'; E.overlay.tintA = 0.16;
        tag(t, S('ocean'), 'IMAGINE...', { y: 0.12, size: 80, color: '#dff3ff', font: 'mono' }); if (t > W('ocean', 9)) tag(t, W('ocean', 9), 'OCEAN', { y: 0.3, size: 120, color: '#7fd7ff' }); } },
    // ================= Everyone wanted to yell the feather away =================
    { at: 'yellaway', name: 'yellaway', enter(E, s) { day(-34, -258, TOP); s.cr = crowd(); s.f = feather(); },
      update(E, lt, t, s) { fPose(s.f, t); gface(t, { twitch: 0.8 }); const k = clamp((t - W('yellaway', 1)) / 1.0);
        s.cr.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { squash: 1 + 0.12 * easeOut(k), lean: -10 * k, headX: -16 * k, armLz: -10 - 20 * k, armRz: 10 + 20 * k })); h.setExpr(k > 0.3 ? 'determined' : 'scared'); });
        E.camMove({ pos: [-37, TOP + 5.6, -269], look: [-36, TOP + 3.8, -253], fov: 52 }, { pos: [-36, TOP + 4.8, -266.5], look: [-36, TOP + 4.0, -253], fov: 50 }, lt / 1.6, easeOut);
        meter(t, 0.16); } },
    { at: 'wake', name: 'wake', enter(E, s) { day(-34, -258, TOP); s.cr = crowd(); s.f = feather(); },
      update(E, lt, t, s) { fPose(s.f, t); gface(t, { twitch: 0.8 }); const k = clamp((t - W('wake', 1)) / 0.15);
        s.cr.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { armLx: lerp(-10, coverPose.armLx, k), armRx: lerp(-10, coverPose.armRx, k), armLz: lerp(-10, coverPose.armLz, k), armRz: lerp(10, coverPose.armRz, k), squash: 1 + 0.12 * (1 - k) })); h.setExpr(k > 0.5 ? 'scared' : 'determined'); });
        E.cam([-31, TOP + 4.6, -265.5], [-32.5, TOP + 4.0, -253], { fov: 46 }); meter(t, 0.16);
        sys(t, W('wake', 3), 'WARNING', [[W('wake', 3), 'YELL = GIANT WAKES UP', RED, true]], { y: 0.26, accent: RED, size: 54 }); } },
    // ================= Even Tank was shaking =================
    { at: 'shaking', name: 'shaking', enter(E, s) { day(-27, -255, TOP); s.k = P(TANK, -27, -255, FACE.x, FACE.z, TOP); s.sw = sweat(s.k, 2); },
      update(E, lt, t, s) { s.k.apply(Object.assign(E.A.shiver(t), { legLz: Math.sin(t * 50) * 6, legRz: -Math.sin(t * 50) * 6 })); s.k.setExpr('scared'); sweatTick(s.sw, t);
        E.cam([-23.5, TOP + 5.8, -247.5], [-27, TOP + 5.6, -255], { fov: 40 }); meter(t, 0.16); } },
    // ================= Lily sneaks up; her shoes squeak =================
    { at: 'lily2', name: 'lily2', enter(E, s) { day(-17, -262, TOP); s.l = E.human(LILY, 0, 0, 0); s.f = feather(); s.sq = W('lily2', 8); },
      update(E, lt, t, s) { fPose(s.f, t); const sq = s.sq, back = t > sq + 0.25; const u = clamp(lt / 1.7) * (back ? 1 : 1);
        const a = V(-16.5, TOP, -256), b = GX(-14.0, GU.surf(-14.0, 13) + 2.6, 13), p = back ? b.clone().lerp(a, easeInOut(clamp((t - sq - 0.25) / 0.9))) : a.clone().lerp(b, u);
        s.l.root.position.copy(p); s.l.root.rotation.set(0, back ? 0 : Math.PI, 0); s.l.root.rotation.x = back ? 0 : -0.35; s.l.apply(back ? E.A.run(t) : Object.assign(tiptoe(t), { armLx: -40, armRx: -40 })); s.l.setExpr(t > sq ? 'scared' : 'determined');
        gface(t, { twitch: t > sq ? 2.0 : 0.8, flare: t > sq ? 0.5 : 0 });
        E.cam([-6, TOP + 9, -238], [-17, TOP + 7, -266], { fov: 48 });
        meter(t, t < sq ? 0.16 : lerp(0.16, 0.64, easeOut(clamp((t - sq) / 0.35)))); if (t > sq) tag(t, sq, 'SQUEAK', { y: 0.3, x: 0.62, size: 90, rot: 8, color: '#ffffff' }); } },
    // ================= We needed someone quiet. Really quiet. =================
    { at: 'quiet', name: 'quiet', enter(E, s) { day(-34, -255, TOP); s.cr = crowd(); s.h = P(HUSS, HUSSUM.x, HUSSUM.z, FACE.x, FACE.z, TOP); },
      update(E, lt, t, s) { s.cr.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), i % 2 ? { armRx: -120, armRz: -30, headZ: 10 } : E.A.shrug(t))); h.setExpr(i % 3 ? 'neutral' : 'unimpressed'); }); s.h.apply(E.A.idle(t)); s.h.setExpr('neutral');
        E.camMove({ pos: [-33, TOP + 6, -268], look: [-33, TOP + 4, -252], fov: 52 }, { pos: [-33, TOP + 5.8, -266.5], look: [-33, TOP + 4, -252], fov: 50 }, lt / 1.2, easeOut); meter(t, 0.64); } },
    { at: 'really', name: 'really', enter(E, s) { day(-34, -255, TOP); s.cr = crowd(); s.h = P(HUSS, HUSSUM.x, HUSSUM.z, FACE.x, FACE.z, TOP); },
      update(E, lt, t, s) { s.cr.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { armRx: -120, armRz: -30, headZ: 10 })); h.setExpr('unimpressed'); }); s.h.apply(E.A.idle(t)); s.h.setExpr('neutral');
        E.cam([-33, TOP + 5.6 - lt * 0.6, -266 + lt * 3.5], [-33, TOP + 4.2, -252], { fov: 46 }); meter(t, 0.64); } },
    // ================= And everyone looked at me =================
    { at: 'looked', name: 'looked', enter(E, s) { day(-30, -254, TOP); s.cr = crowd(); s.h = P(HUSS, HUSSUM.x, HUSSUM.z, -40, -253, TOP); },
      update(E, lt, t, s) { const k = easeOut(clamp((t - W('looked', 2)) / 0.22)); crowdLook(s.cr, HUSSUM.x, HUSSUM.z, k); s.cr.forEach((h, i) => { h.apply(E.A.idle(t, i)); h.setExpr(k > 0.5 ? 'wow' : 'neutral'); });
        s.h.apply(E.A.idle(t)); s.h.setExpr(k > 0.5 ? 'shocked' : 'neutral');
        E.cam([-11.5, TOP + 6.2, -249.5], [-33, TOP + 4.2, -255], { fov: 46 }); meter(t, 0.64);
        sys(t, W('looked', 4), 'NEW QUEST', [[W('looked', 4), 'MOVE THE FEATHER', GOLD, true]], { y: 0.27, size: 56 }); } },
    // ================= So I climbed all the way up his beard =================
    { at: 'climb', name: 'climb', enter(E, s) { day(-17, -272, TOP); s.h = E.human(HUSS, 0, 0, 0); },
      update(E, lt, t, s) { const u = clamp(lt / 1.75); const zl = lerp(19.5, 7.5, u), xl = -14.0 + 0.4 * u; const p = GX(xl, GU.surf(xl, zl) + 3.4, zl);
        s.h.root.position.copy(p); s.h.root.rotation.set(-0.5, Math.PI, 0); s.h.apply(climbPose(t)); s.h.setExpr('strain');
        E.cam([p.x + 8, p.y + 2.5, p.z + 10], [p.x - 1, p.y + 2.2, p.z - 2], { fov: 50 }); meter(t, 0.66); } },
    // ================= I've never been so nervous =================
    { at: 'nervous', name: 'nervous', enter(E, s) { day(MUSR.x, MUSR.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, NOSE.x, NOSE.z, MUSR.y - 0.3); s.f = feather(); s.sw = sweat(s.h, 2); },
      update(E, lt, t, s) { fPose(s.f, t); gface(t, { twitch: 0.9 }); s.h.apply(Object.assign(E.A.shiver(t), { headX: -6 })); s.h.setExpr('scared'); sweatTick(s.sw, t);
        const k = easeInOut(clamp(lt / 1.2)); E.cam([lerp(-12, -18, k), lerp(MUSR.y + 18, MUSR.y + 10, k), lerp(-238, -262, k)], [MUSR.x - 2, MUSR.y + 2, MUSR.z - 2], { fov: 50 }); meter(t, 0.72); } },
    // ================= The whispers =================
    { at: 'w1', name: 'w1', enter(E, s) { day(MUSR.x, MUSR.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, NOSE.x, NOSE.z, MUSR.y - 0.3); s.f = feather(); s.r = rings(8, WHISP); },
      update(E, lt, t, s) { fPose(s.f, t); gface(t, { twitch: 0.9 }); s.h.apply(WHPOSE); E.talk(s.h, 'w1', t, 'neutral');
        const m = E.mouthPos(s.h, 0.5); waves(s.r, t, S('w1') + 0.05, m, s.f.position.clone().sub(m).normalize(), { dur: 1.4, gap: 0.24, life: 1.6, speed: 2.4, s0: 0.12, grow: 0.5, a: 0.6 });
        revCam(E, s); meter(t, 0.72); E.overlay.vignette = 0.35; } },
    { at: 'moved', name: 'moved', enter(E, s) { day(MUSR.x, MUSR.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, NOSE.x, NOSE.z, MUSR.y - 0.3); s.f = feather(); },
      update(E, lt, t, s) { fPose(s.f, t); gface(t, { twitch: 0.9 }); s.h.apply({ armLx: -90, armRx: -90, armLz: 30, armRz: -30, lean: 14, headX: 6 }); s.h.setExpr(t > W('moved', 2) ? 'happy' : 'neutral');
        const fp = s.f.position; E.cam([fp.x + 2.0, fp.y + 7.5, fp.z + 6.0], [fp.x - 0.3, fp.y, fp.z], { fov: 40 }); meter(t, lerp(0.72, 0.76, clamp((t - W('moved', 1)) / 0.3)));
        const m1 = W('moved', 1) - 0.1; if (t > m1 + 0.2) arrow(t, m1 + 0.2, FREST.clone().add(V(-1.0, 1.0, 0)), FREST.clone().add(V(INCH - 1.0, 1.0, 0)), { text: '1 INCH', color: GOLD, bend: 0.5, dy: 0.06 }); } },
    { at: 'w2', name: 'w2', enter(E, s) { day(MUSR.x, MUSR.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, NOSE.x, NOSE.z, MUSR.y - 0.3); s.f = feather(); s.r = rings(8, WHISP); },
      update(E, lt, t, s) { fPose(s.f, t); gface(t, { twitch: 1.4, flare: 0.3 }); s.h.apply(WHPOSE); E.talk(s.h, 'w2', t, 'neutral');
        const m = E.mouthPos(s.h, 0.5); waves(s.r, t, S('w2') + 0.05, m, s.f.position.clone().sub(m).normalize(), { dur: 1.3, gap: 0.24, life: 1.6, speed: 2.4, s0: 0.12, grow: 0.5, a: 0.6 });
        closeCam(E, s, 2.6, 5.0, 0.3, 50 - 5 * clamp(lt / 1.4));
        meter(t, lerp(0.76, 0.85, clamp((t - W('w2', 3)) / 0.3))); E.overlay.vignette = 0.35; } },
    // ================= The sneeze meter hit 99% =================
    { at: 'meter', name: 'meter', enter(E, s) { day(FACE.x, FACE.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, NOSE.x, NOSE.z, MUSR.y - 0.3); s.f = feather(); s.sw = sweat(s.h, 2); },
      update(E, lt, t, s) { fPose(s.f, t); const k = clamp((t - W('meter', 1)) / 1.4); gface(t, { twitch: 1.4 + 1.2 * k, flare: 0.3 + 0.7 * k, browAng: 0.25 * k, puff: k * 0.8 }); G.setEye(-1, 0); G.setEye(1, 0);
        s.h.apply(Object.assign(E.A.shiver(t), { lean: -12 * k })); s.h.setExpr('scared'); sweatTick(s.sw, t); s.__ticked = 1; C.tick(E, t, { breath: 1 + k * 5 });
        faceCam(E, 46 - 8 * k, { shake: 0.2 + 0.6 * k, t, dx: 2 }); meter(t, lerp(0.85, 0.99, easeOut(clamp((t - W('meter', 3)) / 0.5))));
        if (t > W('meter', 4)) { E.overlay.tint = RED; E.overlay.tintA = 0.1 + 0.08 * Math.sin(t * 22); } } },
    // ================= Please. =================
    { at: 'w3', name: 'w3', enter(E, s) { day(MUSR.x, MUSR.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, NOSE.x, NOSE.z, MUSR.y - 0.3); s.f = feather(); s.r = rings(6, WHISP); },
      update(E, lt, t, s) { fPose(s.f, t); gface(t, { twitch: 2.4, flare: 1.0 }); s.h.apply({ armLx: -70, armRx: -70, armLz: 32, armRz: -32, lean: -2, headX: -12 }); s.h.setExpr(t < W('w3', 0) + 0.2 ? 'squint' : 'sleep');
        const m = E.mouthPos(s.h, 0.5); waves(s.r, t, S('w3'), m, s.f.position.clone().sub(m).normalize(), { dur: 0.5, gap: 0.2, life: 1.2, speed: 2.4, s0: 0.12, grow: 0.5, a: 0.6 });
        revCam(E, s, 4.2, 4.2, lerp(24, 20, clamp(lt / 1.0)), 0);
        meter(t, 0.99); E.overlay.vignette = 0.45; } },
    // ================= And the feather floated away =================
    { at: 'away', name: 'away', enter(E, s) { day(FACE.x, FACE.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, NOSE.x, NOSE.z, MUSR.y - 0.3); s.f = feather(); s.a0 = W('away', 2) - 0.1;
        const tmp = new T.Object3D(); for (let tt = s.a0; tt < s.a0 + 1.6; tt += 1 / 12) { fPose(tmp, tt); E.breath(tt, tmp.position.clone(), V(0, -0.4, 0), { size: 0.35, life: 0.7, spread: 0.5, rise: -0.3, color: '#fff6a8', opacity: 0.95, glow: 1, n: 1 }); } },
      update(E, lt, t, s) { fPose(s.f, t); const k = clamp((t - s.a0) / 0.8); gface(t, { twitch: 2.4 * (1 - k), flare: 1 - k }); s.h.apply(Object.assign(E.A.idle(t), { headX: -20 * k })); s.h.setExpr(k > 0.3 ? 'wow' : 'squint');
        const fp = s.f.position; E.cam([MUSR.x + 14, MUSR.y + 6 + k * 4, MUSR.z + 16], [lerp(MUSR.x - 2, fp.x, 0.6), lerp(MUSR.y + 2, fp.y, 0.6), lerp(MUSR.z, fp.z, 0.6)], { fov: 50 });
        meter(t, lerp(0.99, 0.35, easeOut(k))); } },
    // ================= The Giant didn't sneeze =================
    { at: 'didnt', name: 'didnt', enter(E, s) { day(FACE.x, FACE.z, TOP); s.h = P(HUSS, MUSR.x + 0.6, MUSR.z + 0.6, -40, -240, MUSR.y - 0.3); },
      update(E, lt, t, s) { const k = clamp(lt / 0.5); gface(t, { musCurl: 0.18 * k, musUp: 0.2 * k }); s.h.apply(E.A.cheer(t)); s.h.setExpr('joy');
        faceCam(E, 50, { dx: 3 }); meter(t, lerp(0.35, 0, easeOut(clamp(lt / 0.4))));
        sys(t, W('didnt', 2), 'SNEEZE AVOIDED', [[W('didnt', 2), 'TOWN SAVED', GREEN, true]], { y: 0.25, accent: GREEN, size: 60 }); zzz(t, GW(-6, 2, 10), { size: 64 }); } },
    // ================= They cheered (loud!) =================
    { at: 'cheer', name: 'cheer', enter(E, s) { gold(-34, -254, TOP); s.cr = crowd(TOWNV); s.h = P(HUSS, -33, -247.5, -33, -200, TOP); s.r = rings(10); },
      update(E, lt, t, s) { s.cr.forEach((h, i) => { h.apply(E.A.cheer(t, i * 0.2)); h.setExpr('joy'); }); s.h.apply(E.A.cheer(t)); s.h.setExpr('joy');
        waves(s.r, t, S('cheer') + 0.2, V(-34, TOP + 6, -254), V(0, 0.15, -1).normalize(), { dur: 1.4, gap: 0.14, life: 1.0, speed: 22, s0: 3, grow: 10, a: 0.7 });
        E.cam([-33, TOP + 4, -233], [-33, TOP + 8, -262], { fov: 52, shake: 0.18, t }); } },
    { at: 'chant', name: 'chant', enter(E, s) { gold(-34, -254, TOP); s.cr = crowd(TOWNV); s.h = P(HUSS, -33, -253, -33, -238, TOP + 5.2); s.r = rings(10); s.hs = E.hussTimes('chant'); },
      update(E, lt, t, s) { s.cr.forEach((h, i) => { h.apply(Object.assign(E.A.cheer(t, i * 0.2), { armLz: -10, armRz: 10 })); h.setExpr('joy'); }); s.h.root.position.y = TOP + 5.4 + Math.abs(Math.sin(t * 7)) * 0.6; s.h.apply(E.A.cheer(t)); s.h.setExpr('joy');
        const hi = s.hs.filter((x) => x <= t).length - 1; if (hi >= 0) waves(s.r, t, s.hs[hi], V(-34, TOP + 7, -253), V(0, 0.2, -1).normalize(), { dur: 0.3, gap: 0.1, life: 0.9, speed: 24, s0: 3, grow: 12, a: 0.75 });
        E.cam([-33, TOP + 4, -236], [-33, TOP + 8.6, -253], { fov: 50, shake: 0.12, t }); } },
    // ================= Which woke up the Giant =================
    { at: 'woke', name: 'woke', enter(E, s) { gold(-34, -254, TOP); s.cr = crowd(TOWNV); s.h = P(HUSS, -33, -253, -33, -238, TOP + 5.4); C.freeze(S('woke')); },
      update(E, lt, t, s) { const ft = S('woke') + 0.07; s.cr.forEach((h, i) => { h.apply(E.A.cheer(ft, i * 0.2)); h.setExpr('scared'); }); s.h.apply(E.A.cheer(ft)); s.h.setExpr('scared');
        const k = easeOut(clamp(lt / 0.9)); E.cam([-33, lerp(TOP + 4, TOP + 8.6, k), lerp(-236, -244.5, k)], [-33, lerp(TOP + 8.6, TOP + 9.2, k), -253], { fov: lerp(50, 44, k) }); E.overlay.desat = 0.35; E.overlay.zoomPunch = 0.05 * Math.max(0, 1 - lt / 0.25); } },
    // ================= He opened one eye =================
    { at: 'eye', name: 'eye', enter(E, s) { gold(FACE.x, FACE.z, TOP); },
      update(E, lt, t, s) { const op = easeOut(clamp((t - W('eye', 1)) / 0.55)); G.setEye(-1, op, [-0.55 * op, -0.1]); gface(t, { browUp: 0.6 * op });
        faceCam(E, lerp(40, 30, easeOut(clamp(lt / 0.9))), { at: EYER, dx: 1, dz: 0, lx: 0 }); s.__ticked = 1; C.tick(E, t, { breath: 0.3 }); } },
    // ================= And he whispered... huss... huss... huss... =================
    { at: 'gw', name: 'gw', enter(E, s) { gold(-34, -258, TOP); s.cr = crowd(); s.h = P(HUSS, -27.5, -252, FACE.x, FACE.z, TOP); },
      update(E, lt, t, s) { G.setEye(-1, 1, [-0.55, -0.1]); gface(t, { browUp: 0.6, mouth: 0.25 + 0.25 * Math.sin(t * 6) * clamp(lt / 0.5), musUp: 0.15 });
        s.cr.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { lean: 8 })); h.setExpr('shocked'); }); s.h.apply(E.A.idle(t)); s.h.setExpr('shocked');
        faceCam(E, lerp(46, 40, clamp(lt / 1.0)), { at: FACE.clone().lerp(MOUTH, 0.35), dx: 2 }); s.__ticked = 1; C.tick(E, t, { breath: 0.2 }); } },
    { at: 'ghuss', name: 'ghuss', enter(E, s) { gold(-32, -258, TOP); s.cr = crowd(); s.h = P(HUSS, -30.2, -260.4, FACE.x, FACE.z, TOP); s.hs = E.hussTimes('ghuss');
        for (const h0 of s.hs) for (let i = 0; i < 20; i++) E.breath(h0 + i * 0.02, V(-36 + (i % 5) * 1.6, TOP + 1.8 + (i % 4) * 1.3, -266), V(0.04 * ((i % 3) - 1), 0.02, 1), { size: 0.8, life: 0.8, spread: 12, rise: 0, color: '#ffffff', opacity: 0.22, glow: 0.05, n: 2 }); },
      update(E, lt, t, s) { G.setEye(-1, 1, [-0.55, -0.1]); const hi = s.hs.filter((x) => x <= t).length - 1, g = hi >= 0 ? Math.max(0, 1 - (t - s.hs[hi]) / 0.45) : 0;
        gface(t, { browUp: 0.6, mouth: 0.2 + 0.8 * g, musUp: 0.15 + 0.4 * g });
        s.cr.forEach((h, i) => { h.apply(Object.assign(E.A.idle(t, i), { lean: -20 * g, armLz: -30 * g, armRz: 30 * g, headX: -10 * g })); h.setExpr(g > 0.2 ? 'squint' : 'wow'); });
        s.h.apply(Object.assign(E.A.idle(t), { lean: -10 * g })); s.h.setExpr('joy');
        E.overlay.speed = 0.6 * g; E.cam([-30.6, TOP + 5.0, -268.5], [-31.2, TOP + 4.0, -253], { fov: 50, shake: 0.2 * g, t }); } },
    // ================= Then he went back to sleep =================
    { at: 'sleep', name: 'sleep', enter(E, s) { gold(FACE.x, FACE.z, TOP); },
      update(E, lt, t, s) { const k = 1 - easeInOut(clamp((t - W('sleep', 2)) / 0.6)); G.setEye(-1, k, [-0.55 * k, -0.1]); gface(t, { browUp: 0.6 * k, musCurl: 0.16 * (1 - k), musUp: 0.15 * (1 - k) });
        faceCam(E, lerp(44, 54, easeOut(clamp(lt / 1.1)))); if (k < 0.3) zzz(t, GW(-6, 2, 10), { size: 80 }); s.__ticked = 1; C.tick(E, t, { breath: 1.2 }); } },
    // ================= Official Giant Whisperer =================
    { at: 'title', name: 'title', enter(E, s) { gold(0, -36); s.h = P(HUSS, 0, -38, 0, -20); s.m = medal(s.h); s.p = [P(MOM, -4.5, -34, 0, -38), P(GPA, 4.5, -34.5, 0, -38), P(TOWN(2), -7, -31, 0, -38), P(TOWN(3), 7, -31, 0, -38)]; },
      update(E, lt, t, s) { s.h.apply(Object.assign(E.A.idle(t), { lean: -4, armLz: -20, armRz: 20 })); s.h.setExpr('happy'); s.m.rotation.z = Math.sin(t * 2) * 0.05;
        s.p.forEach((h, i) => { const c = Math.sin((t + i * 0.13) * 14) * 0.5 + 0.5; h.apply({ armLx: -75, armRx: -75, armLz: 28 - c * 22, armRz: -28 + c * 22 }); h.setExpr('happy'); });
        E.camMove({ pos: [0, 4.6, -27.5], look: [0, 4.2, -38], fov: 40 }, { pos: [0, 4.5, -29.5], look: [0, 4.4, -38], fov: 38 }, lt / 1.4, easeOut);
        sys(t, W('title', 3), 'TITLE UNLOCKED', [[W('title', 4), 'GIANT WHISPERER', GOLD, true]], { y: 0.2, accent: GOLD, size: 60 }); } },
    // ================= Tank wants a whisper lesson =================
    { at: 'teach', name: 'teach', enter(E, s) { gold(YD.x, YD.z); s.b = E.add(bench()); s.b.position.set(YD.x, 0, YD.z); s.h = P(HUSS, YD.x - 1.6, YD.z, YD.x - 1.6, YD.z + 10); s.k = P(TANK, YD.x + 1.9, YD.z, YD.x + 1.9, YD.z + 10); },
      update(E, lt, t, s) { [s.h, s.k].forEach((h) => { h.root.position.y = 0.58; }); s.h.apply(Object.assign(E.A.sit(), t > W('teach', 5) ? shhPose : {})); s.h.setExpr('smirk');
        s.k.apply(Object.assign(E.A.sit(), { lean: 10, turn: -20, headY: -25, armLx: -50, armRx: -50 })); s.k.setExpr('happy');
        E.camMove({ pos: [YD.x, 4.2, YD.z + 13], look: [YD.x, 3.4, YD.z], fov: 42 }, { pos: [YD.x, 4.0, YD.z + 11.5], look: [YD.x, 3.4, YD.z], fov: 40 }, lt / 1.8, easeOut); } },
    { at: 'likethis', name: 'likethis', enter(E, s) { gold(YD.x, YD.z); s.b = E.add(bench()); s.b.position.set(YD.x, 0, YD.z); s.h = P(HUSS, YD.x - 1.6, YD.z, YD.x - 1.6, YD.z + 10); s.k = P(TANK, YD.x + 1.9, YD.z, YD.x + 1.9, YD.z + 10); s.r = rings(9); },
      update(E, lt, t, s) { const ty = S('likethis'), k = clamp((t - ty) / 0.15); s.k.root.position.y = 0.58; s.k.apply(Object.assign(E.A.sit(), { lean: 14, turn: -30, headY: -35, armLx: -40, armRx: -40, armLz: -30, armRz: 30 })); s.k.setExpr('joy');
        waves(s.r, t, ty, E.mouthPos(s.k, 0.7), V(-1, 0.05, 0.4).normalize(), { dur: 0.8, gap: 0.09, speed: 12, grow: 3.5 });
        const fall = clamp((t - ty - 0.1) / 0.4); s.h.root.position.set(YD.x - 1.6 - 2.2 * easeOut(fall), 0.58 * (1 - fall), YD.z); s.h.root.rotation.set(0, 0, fall * 1.25); s.h.apply(Object.assign(E.A.sit(), { armLz: -60 * fall, armRz: 60 * fall })); s.h.setExpr(fall > 0.2 ? 'shocked' : 'smirk');
        E.cam([YD.x - 3.4, 4.1, YD.z + 11.0], [YD.x - 0.2, 3.4, YD.z], { fov: 44, shake: 0.2 * k, t }); E.overlay.speed = 0.6 * k; } },
    // ================= ...the Giant's eye snaps open =================
    { at: 'likethis', offset: 0.85, name: 'snap', enter(E, s) { gold(FACE.x, FACE.z, TOP); s.t0 = S('likethis') + 0.95; },
      update(E, lt, t, s) { const op = easeOut(clamp((t - s.t0) / 0.12)); G.setEye(-1, op, [-0.55, -0.1]); gface(t, { browAng: 0.3 * op, browUp: -0.3 * op });
        faceCam(E, 30, { at: EYER, dx: 1, shake: op > 0.5 && lt < 0.5 ? 0.6 : 0, t }); s.__ticked = 1; C.tick(E, t, { breath: 0.2 }); } },
    // ================= We're still working on it =================
    { at: 'working', name: 'working', enter(E, s) { gold(YD.x, YD.z); s.b = E.add(bench()); s.b.position.set(YD.x, 0, YD.z); s.h = P(HUSS, YD.x - 1.0, YD.z + 2.4, YD.x - 1.0, YD.z + 20); s.k = P(TANK, YD.x + 1.9, YD.z, YD.x + 1.9, YD.z + 10); },
      update(E, lt, t, s) { s.k.root.position.y = 0.58; s.k.apply(Object.assign(E.A.sit(), { armRx: -150, armRz: -20, headZ: 8 })); s.k.setExpr('happy');
        s.h.apply(lt < 1.2 ? E.A.idle(t) : E.A.facepalm()); s.h.setExpr('unimpressed');
        E.camMove({ pos: [YD.x - 0.6, 4.6, YD.z + 10.5], look: [YD.x - 0.2, 4.0, YD.z + 1], fov: 40 }, { pos: [YD.x - 0.8, 4.6, YD.z + 9.0], look: [YD.x - 0.4, 4.2, YD.z + 1.4], fov: 38 }, lt / 2.4, easeInOut); } },
  ];

  // small props used above (defined after the list: hoisted function declarations)
  function cookie() { const g = new T.Group(); const c = mesh(cyl(0.42, 0.44, 0.12, 20), mat('#d9a066')); g.add(c); for (let i = 0; i < 6; i++) { const ch = mesh(sphere(0.06, 6, 5), mat('#4a2b1a')); ch.position.set(Math.cos(i * 2.1) * 0.24, 0.06, Math.sin(i * 2.1) * 0.24); g.add(ch); } return g; }
  function rockChair() { const g = new T.Group(); const wm = mat('#8a5030'); const st = mesh(box(1.7, 0.2, 1.6), wm); st.position.y = 1.5; g.add(st); const bk = mesh(box(1.7, 2.2, 0.18), wm); bk.position.set(0, 2.6, -0.75); g.add(bk);
    for (const x of [-0.75, 0.75]) { const rk = mesh(torus(1.6, 0.07, 6, 20, Math.PI * 0.5), wm); rk.rotation.y = Math.PI / 2; rk.position.set(x, 1.65, 0); rk.rotation.z = -Math.PI * 0.75; g.add(rk);
      for (const z of [-0.6, 0.6]) { const l = mesh(cyl(0.06, 0.06, 1.4, 6), wm); l.position.set(x, 0.75, z); g.add(l); } } return g; }
  function kchair() { const g = new T.Group(); const wm = mat('#8a5030'); const st = mesh(box(1.7, 0.18, 1.6), wm); st.position.y = 1.98; g.add(st); const bk = mesh(box(1.7, 2.0, 0.16), wm); bk.position.set(0, 3.0, -0.75); g.add(bk);
    for (const [x, z] of [[-0.7, -0.65], [0.7, -0.65], [-0.7, 0.65], [0.7, 0.65]]) { const l = mesh(box(0.14, 1.95, 0.14), wm); l.position.set(x, 0.98, z); g.add(l); } return g; }
  function bench() { const g = new T.Group(); const wm = mat('#9a5b32'); const s1 = mesh(box(6.6, 0.24, 1.4), wm); s1.position.y = 1.45; g.add(s1); const bk = mesh(box(6.6, 1.1, 0.2), wm); bk.position.set(0, 2.3, -0.65); g.add(bk);
    for (const x of [-2.8, 2.8]) { const l = mesh(box(0.24, 1.45, 1.2), mat('#3b3f4a')); l.position.set(x, 0.72, 0); g.add(l); } return g; }

  // every shot ticks the world (water, sky, the Giant breathing) unless it already did
  for (const s of shots) { const u = s.update; s.update = (E, lt, t, st) => { E.overlay.meters = E.overlay.meters || []; u(E, lt, t, st); if (!st.__ticked) C.tick(E, t); }; }
  return shots;
}

export const cues = [
  { at: 0, music: 'polka' }, { at: 0.55, sfx: 'yell_lily', db: -6 }, { at: 0.7, sfx: 'whoosh' }, { at: 'hook@7', sfx: 'pop' },
  { at: 'car', offset: 0.12, sfx: 'yell' }, { at: 'car@4', sfx: 'whoosh' }, { at: 'car@6', sfx: 'boing', db: -4 },
  { at: 'lily@3', sfx: 'yell_lily' }, { at: 'lily@3', offset: 0.2, sfx: 'whoosh' }, { at: 'lily@9', sfx: 'ding' },
  { at: 'mom', sfx: 'inhale' }, { at: 'kids', sfx: 'whoosh' }, { at: 'kids@3', sfx: 'whoosh', db: -4 }, { at: 'kids@6', sfx: 'door', db: -6 },
  { at: 'gpa@2', offset: 0.1, sfx: 'achoo' }, { at: 'gpa@3', sfx: 'whoosh' }, { at: 'gpa@4', sfx: 'impact', db: -8 },
  { at: 'tank@1', sfx: 'dundun', db: -6 }, { at: 'tank@8', sfx: 'yell_tank' }, { at: 'tank@12', sfx: 'crunch' }, { at: 'tank@12', offset: 0.1, sfx: 'whoosh' },
  { at: 'name', music: 'oops' }, { at: 'name@3', sfx: 'pop' },
  { at: 'mine@7', sfx: 'sparkle' }, { at: 'mine@7', offset: 0.1, sfx: 'shush', db: -8 },
  { at: 'cookie@6', sfx: 'rewind', db: -6 }, { at: 'inch@1', sfx: 'ding' }, { at: 'inch@3', sfx: 'yay', db: -6 },
  { at: 'yell@2', sfx: 'kazoo' }, { at: 'yell@6', music: 'stop' }, { at: 'yell@6', sfx: 'crickets' },
  { at: 'train', music: 'oops' }, { at: 'train@6', sfx: 'kazoo', db: -6 },
  { at: 'rock@2', sfx: 'birds', db: -6 },
  { at: 'mouse@6', sfx: 'squeak', db: -4 }, { at: 'mouse@3', sfx: 'laugh' },
  { at: 'speak', sfx: 'wind', db: -4 },
  { at: 'but', music: 'giant' }, { at: 'giant@4', sfx: 'snore' }, { at: 'years@4', sfx: 'snore', db: -4 },
  { at: 'rule', sfx: 'shush', db: -6 }, { at: 'never', sfx: 'punch' }, { at: 'never@1', sfx: 'punch' }, { at: 'never@2', sfx: 'punch' },
  { at: 'last', sfx: 'rewind', db: -6 }, { at: 'last@4', sfx: 'inhale', db: -2 }, { at: 'last@7', offset: 0.05, sfx: 'achoo_giant' }, { at: 'last@7', offset: 0.08, sfx: 'boom' },
  { at: 'lake', sfx: 'splash', db: -6 },
  { at: 'morning', music: 'stop' }, { at: 'morning', sfx: 'birds' }, { at: 'morning@5', sfx: 'whoosh', db: -10 },
  { at: 'landed@9', sfx: 'pop' },
  { at: 'twitch', music: 'danger' }, { at: 'twitch@1', sfx: 'beep' },
  { at: 'ocean', sfx: 'whoosh' }, { at: 'ocean', offset: 0.3, sfx: 'panic' }, { at: 'ocean@9', sfx: 'splash' },
  { at: 'yellaway@1', sfx: 'inhale' }, { at: 'wake@1', sfx: 'gasp' }, { at: 'wake@3', sfx: 'beep_hi', db: -6 },
  { at: 'shaking', sfx: 'freeze', db: -8 },
  { at: 'lily2@8', sfx: 'squeak' }, { at: 'lily2@8', offset: 0.2, sfx: 'beep' },
  { at: 'quiet', music: 'stop' }, { at: 'looked@2', sfx: 'dundun' }, { at: 'looked@4', sfx: 'bell', db: -8 },
  { at: 'climb', music: 'danger' },
  { at: 'w1', music: 'hush' }, { at: 'moved@1', sfx: 'ding', db: -8 },
  { at: 'meter', music: 'danger' }, { at: 'meter@3', sfx: 'beep_hi' }, { at: 'meter@4', sfx: 'beep_hi' }, { at: 'meter@1', sfx: 'inhale' },
  { at: 'w3', music: 'stop' },
  { at: 'away', music: 'hush' }, { at: 'away@2', sfx: 'sparkle' },
  { at: 'didnt', sfx: 'snore', db: -4 }, { at: 'didnt@2', sfx: 'bell', db: -6 },
  { at: 'cheer', music: 'triumph' }, { at: 'cheer', sfx: 'cheer' }, { at: 'chant', sfx: 'cheer', db: -4 },
  { at: 'woke', music: 'stop' }, { at: 'woke', sfx: 'scratch', db: -4 }, { at: 'woke', offset: 0.35, sfx: 'crickets', db: -4 },
  { at: 'eye@1', sfx: 'dundun' },
  { at: 'gw', music: 'giant' }, { at: 'ghuss', sfx: 'wind' },
  { at: 'sleep@2', sfx: 'snore' },
  { at: 'title', music: 'end' }, { at: 'title@4', sfx: 'bell', db: -6 },
  { at: 'likethis', sfx: 'wind', db: -4 }, { at: 'likethis', offset: 0.25, sfx: 'boing', db: -6 },
  { at: 'likethis', offset: 0.95, sfx: 'dundun' },
];
