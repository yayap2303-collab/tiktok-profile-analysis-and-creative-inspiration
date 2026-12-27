// "In this town, everyone flies to school in a rocket. Except me." (Moon Town)
// New world, cold open ("you're probably wondering how I got here"), zoo-exhibit twist, instant-photo ending.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, labelTex, canvasTex, roundRect, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { moonWorld, MOON, rocket, setFlame, pogo as mkPogo, mountPogo, pogoPose, POGO, setComp, helmet, antennae, camera as aCam, dog as mkDog, glowSprite } from './world_moon.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const MOM = { name: 'mom', skin: '#f2c7a5', shirt: '#3f7bff', style: 'cardigan', pants: '#2c3e66', hair: 'bun', hairColor: '#5a3a22', shoes: '#3b2a1e', scale: 1.12 };
const RUBY = { name: 'ruby', skin: '#9c6a45', shirt: '#ff4f9a', style: 'plain', pants: '#7d3cff', hair: 'curly', hairColor: '#1d1d1d', face: { shades: true }, shoes: '#ffffff' };
const LEO = { name: 'leo', skin: '#e8b48c', shirt: '#22b573', style: 'stripes', stripe: '#ffffff', pants: '#2c3e50', hair: 'short', hairColor: '#a0522d', shoes: '#1d1d1d' };
const MAX = { name: 'max', skin: '#f5d0b5', shirt: '#7d3cff', style: 'hoodie', pants: '#1d1d24', hair: 'spiky', hairColor: '#e2b04a', face: { shades: true }, shoes: '#ffffff' };
const TEACH = { name: 'teacher', skin: '#c98d62', shirt: '#2c3e66', style: 'suit', tie: '#ffd54a', pants: '#2c3e66', hair: 'short', hairColor: '#1d1d1d', face: { glasses: true, mustache: true }, shoes: '#1d1d1d', scale: 1.12 };
const ALIEN = (i, o = {}) => Object.assign({ name: 'alien' + i, skin: ['#7CFF6B', '#5fe3c0', '#b58cff', '#9bff5a', '#ff9be0'][i % 5], shirt: ['#ff4f9a', '#ffd54a', '#3f7bff', '#ff8a1f', '#22b573'][i % 5], style: 'plain',
  pants: ['#2b2440', '#1b2440', '#3b1f4a', '#202a3a'][i % 4], hair: 'none', shoes: '#1d1d22', headScale: 1.22 }, o);
const HI = '#7CFF6B';

export const captionStyle = { mode: 'chunk', hi: '#FFE14A', hiBy: { B: '#FF6B7A', M: '#6FD3FF', A: HI }, y: 0.64, size: 80, max: 3, maxChars: 15 };

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start;
  const M = moonWorld(E);
  const GC = M.globeCenter.clone(), ZOO = MOON.ZOO;
  E.scene.updateMatrixWorld(true);

  // ---------------- environments ----------------
  const moon = (E, x = 0, z = 0) => { E.setEnv('moon'); M.dark(false); E.focus(x, 0, z); };
  const zoo = (E, x = ZOO.x, z = ZOO.z) => { E.setEnv('moon-dark'); M.dark(true); E.focus(x, 0, z); };
  const inGlobe = (E) => { zoo(E); E.hemi.intensity = 1.25; E.sun.intensity = 1.6; E.amb.intensity = 0.3;
    const [a, b] = E.points; a.position.copy(GC).add(V(-3, 3, 5)); a.color.set('#7fe6ff'); a.intensity = 60; a.distance = 30;
    b.position.copy(GC).add(V(4, 2, -4)); b.color.set('#ff6bd5'); b.intensity = 70; b.distance = 30; };

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const kid = (E, o, x, z, ry, hel = true) => { const h = E.human(o, x, z, ry); if (hel) helmet(h); return h; };
  const rider = (E, x, z, ry) => { const h = E.human(KID, x, z, ry); mountPogo(h); helmet(h); return h; };
  // place a pogo rider: ground y, air height, spring compression
  const ride = (h, x, gy, z, ry, air = 0, comp = 0, pose = {}) => { h.root.position.set(x, gy + POGO.PEG + air - comp, z); h.root.rotation.set(0, ry, 0); setComp(h.pogo, comp); h.apply(Object.assign(pogoPose(1 - comp * 0.25), pose)); };
  // one bounce cycle: period P, apex height ht; contact is the first 22% of the cycle
  const hop = (t, P, ht) => { const u = ((t / P) % 1 + 1) % 1, c = 0.22;
    if (u < c) { const k = Math.sin(u / c * Math.PI); return { air: 0, comp: 0.42 * k, k }; }
    const k = (u - c) / (1 - c); return { air: ht * 4 * k * (1 - k), comp: 0, k: 0 }; };
  const dust = (E, t0, p, n = 10, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t0; E.breath(t0 + (i % 3) * 0.02, V(p.x, p.y + 0.2, p.z), V(Math.cos(a), 0.12, Math.sin(a)),
    Object.assign({ size: 0.9, life: 0.9, spread: 3.2, rise: 0.25, color: '#b9bcc4', opacity: 0.85 }, o)); } };
  const smoke = (E, t0, p, n = 8, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + t0 * 3; E.breath(t0 + i * 0.03, V(p.x, p.y, p.z), V(Math.cos(a) * 0.9, -0.15, Math.sin(a) * 0.9),
    Object.assign({ size: 2.2, life: 1.6, spread: 4.5, rise: 0.4, color: '#d9dbe2', opacity: 0.9 }, o)); } };
  const flameAt = (r, k, t) => setFlame(r, k, t);
  const R = (o) => { const r = rocket(o); E.add(r); return r; };
  const lift = (r, x, z, t, t0, a = 9) => { const d = Math.max(0, t - t0); r.position.set(x, 0.22 + 0.5 * a * d * d, z); flameAt(r, d > 0 ? 1 : 0.45 * clamp((t - t0 + 0.4) / 0.4), t); return d; };
  const glowTex = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const glow = (E, s = 4, c = '#fff3c0', o = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return E.add(sp); };
  const spinAbout = (h, c, rx, ry, rz, off = 2.4) => { const e = new T.Euler(rx, ry, rz, 'YXZ'); h.root.rotation.copy(e); h.root.position.copy(c).sub(V(0, off, 0).applyEuler(e)); };
  // rocket passengers
  const CANOPY = { kind: 'canopy', s: 1.5 };
  const seat = (h, r, ry = 0, sc = 0.9) => { h.root.scale.setScalar(sc); const s = r.scale.x; h.root.position.set(r.position.x, r.position.y + r.userData.top * s + 0.72 - 4.62 * sc, r.position.z); h.root.rotation.set(0, ry, 0); };
  const tubSeat = (h, r, ry = 0) => { const s = r.scale.x; h.root.position.set(r.position.x, r.position.y + (r.userData.top + 0.72) * s - 3.85, r.position.z); h.root.rotation.set(0, ry, 0);
    if (!r.userData.duck) { const d = duck(); r.add(d); d.position.set(0.75, r.userData.top + 0.72, 0.55); d.scale.setScalar(0.7); r.userData.duck = d; } };
  const relax = { armLz: -12, armRz: 12, armLx: -20, armRx: -20, headX: -6 };
  const duck = () => { const g = new T.Group(); const b = mesh(sphere(0.42, 16, 12), mat('#ffd54a')); b.scale.set(1.2, 0.8, 1); b.position.y = 0.18; g.add(b);
    const h = mesh(sphere(0.27, 14, 10), mat('#ffd54a')); h.position.set(0.32, 0.55, 0); g.add(h); const bk = mesh(cone(0.11, 0.3, 10), mat('#ff8a1f')); bk.rotation.z = -Math.PI / 2; bk.position.set(0.66, 0.5, 0); g.add(bk);
    for (const sd of [-1, 1]) { const e = mesh(sphere(0.045, 8, 6), mat('#151515')); e.position.set(0.5, 0.62, sd * 0.13); g.add(e); } return g; };

  // ---------------- props ----------------
  const giftBox = () => { const g = new T.Group(); const b = mesh(rbox(1.5, 4.8, 1.5, 0.08), mat('#ff4f9a')); b.position.y = 2.4; g.add(b);
    for (const r of [0, Math.PI / 2]) { const rb = mesh(box(0.32, 4.84, 1.54), mat('#ffd54a')); rb.position.y = 2.4; rb.rotation.y = r; g.add(rb); }
    const lid = new T.Group(); lid.position.y = 4.8; g.add(lid); const lm = mesh(rbox(1.7, 0.45, 1.7, 0.08), mat('#ff4f9a')); lm.position.y = 0.22; lid.add(lm);
    for (const s of [-1, 1]) { const bw = mesh(torus(0.38, 0.13, 8, 16), mat('#ffd54a')); bw.position.set(s * 0.34, 0.75, 0); bw.rotation.y = Math.PI / 2; bw.scale.set(1, 1.2, 0.7); lid.add(bw); }
    g.userData.lid = lid; return g; };
  const bow = () => { const g = new T.Group(); for (const s of [-1, 1]) { const b = mesh(torus(0.32, 0.12, 8, 16), mat('#e23b3b')); b.position.set(s * 0.33, 0, 0); b.scale.set(1.2, 0.8, 0.6); g.add(b); }
    const k = mesh(sphere(0.17, 10, 8), mat('#e23b3b')); g.add(k); return g; };
  const posterTex = canvasTex(1024, 720, (x) => { x.fillStyle = '#fff6d6'; roundRect(x, 0, 0, 1024, 720, 40); x.fill(); x.strokeStyle = '#ff8a1f'; x.lineWidth = 22; roundRect(x, 12, 12, 1000, 696, 34); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e23b3b'; x.font = '900 120px "TikTok Sans", sans-serif'; x.fillText('FIELD TRIP!', 512, 130);
    x.fillStyle = '#1b2440'; x.font = '900 104px "TikTok Sans", sans-serif'; x.fillText('SPACE ZOO', 512, 600);
    x.fillStyle = '#7CFF6B'; x.strokeStyle = '#1b2440'; x.lineWidth = 10; x.beginPath(); x.ellipse(512, 350, 120, 105, 0, 0, Math.PI * 2); x.fill(); x.stroke();
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(512 + s * 50, 260); x.lineTo(512 + s * 95, 175); x.stroke(); x.fillStyle = '#ffd54a'; x.beginPath(); x.arc(512 + s * 95, 170, 22, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = '#7CFF6B';
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(512 + s * 45, 335, 30, 38, 0, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = '#151515'; x.beginPath(); x.arc(512 + s * 45, 342, 14, 0, Math.PI * 2); x.fill(); x.fillStyle = '#7CFF6B'; }
    x.beginPath(); x.arc(512, 395, 40, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); });
  const poster = () => { const g = new T.Group(); const p = new T.Mesh(new T.PlaneGeometry(3.6, 2.53), new T.MeshStandardMaterial({ map: posterTex, roughness: 0.7, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: posterTex, emissiveIntensity: 0.25 })); g.add(p);
    const st = mesh(cyl(0.06, 0.06, 2.2, 8), mat('#8a6a4a')); st.position.y = -2.2; g.add(st); return g; };
  const comingTex = canvasTex(1024, 512, (x) => { x.fillStyle = '#1b1430'; roundRect(x, 0, 0, 1024, 512, 40); x.fill(); x.strokeStyle = '#ffd54a'; x.lineWidth = 16; roundRect(x, 14, 14, 996, 484, 32); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.font = '900 150px "TikTok Sans", sans-serif'; x.fillText('NEW EXHIBIT', 512, 200); x.fillStyle = '#ffd54a'; x.font = '900 100px "TikTok Sans", sans-serif'; x.fillText('COMING SOON', 512, 375); });
  const gaugeTex = canvasTex(512, 512, (x) => { x.fillStyle = '#10131c'; x.beginPath(); x.arc(256, 256, 250, 0, Math.PI * 2); x.fill();
    x.lineWidth = 34; x.strokeStyle = '#2f3a52'; x.beginPath(); x.arc(256, 290, 190, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    x.strokeStyle = '#ff3b3b'; x.beginPath(); x.arc(256, 290, 190, Math.PI * 1.1, Math.PI * 1.27); x.stroke(); x.strokeStyle = '#3ddc84'; x.beginPath(); x.arc(256, 290, 190, Math.PI * 1.65, Math.PI * 1.9); x.stroke();
    x.fillStyle = '#ffffff'; x.font = '900 86px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('E', 92, 236); x.fillText('F', 420, 236);
    x.font = '800 44px "TikTok Sans", sans-serif'; x.fillStyle = '#8fa3c8'; x.fillText('FUEL', 256, 420); });
  const gauge = () => { const g = new T.Group(); const rim = mesh(torus(1.0, 0.12, 10, 40), mat('#c9ced8', { metalness: 0.6, roughness: 0.3 })); g.add(rim);
    const face = new T.Mesh(new T.CircleGeometry(1.0, 40), new T.MeshStandardMaterial({ map: gaugeTex, emissive: '#ffffff', emissiveMap: gaugeTex, emissiveIntensity: 0.5 })); face.position.z = 0.01; g.add(face);
    const nd = new T.Group(); nd.position.set(0, -0.13, 0.04); g.add(nd); const n = mesh(box(0.06, 0.78, 0.03), mat('#ff8a1f', { emissive: '#ff8a1f', emissiveIntensity: 0.6 })); n.position.y = 0.39; nd.add(n);
    const hub = mesh(cyl(0.09, 0.09, 0.06, 12), mat('#ffffff')); hub.rotation.x = Math.PI / 2; hub.position.set(0, -0.13, 0.06); g.add(hub);
    const lamp = mesh(sphere(0.16, 14, 10), mat('#ff2a2a', { emissive: '#ff2020', emissiveIntensity: 1 })); lamp.position.set(0.72, -0.72, 0.08); g.add(lamp);
    g.userData = { needle: nd, lamp }; return g; };
  const cupHolder = () => { const g = new T.Group(); const ring = mesh(torus(0.42, 0.08, 8, 24), mat('#c9ced8', { metalness: 0.6 })); ring.rotation.x = Math.PI / 2; g.add(ring);
    const arm = mesh(box(0.12, 0.12, 0.6), mat('#c9ced8', { metalness: 0.6 })); arm.position.z = -0.6; g.add(arm);
    const cup = mesh(cyl(0.4, 0.3, 1.1, 20), mat('#e23b3b')); cup.position.y = 0.25; g.add(cup);
    const band = mesh(cyl(0.405, 0.37, 0.3, 20), mat('#ffffff')); band.position.y = 0.35; g.add(band);
    const lid = mesh(cyl(0.43, 0.43, 0.1, 20), mat('#ffffff')); lid.position.y = 0.83; g.add(lid);
    const straw = mesh(cyl(0.05, 0.05, 1.0, 8), mat('#ffd54a')); straw.position.set(0.1, 1.3, 0); straw.rotation.z = -0.25; g.add(straw); return g; };
  const megaphone = () => { const g = new T.Group(); const c = mesh(cyl(0.18, 0.55, 1.2, 20, 1, true), mat('#ff8a1f', { side: T.DoubleSide })); c.rotation.x = Math.PI / 2; c.position.z = 0.6; g.add(c);
    const h = mesh(box(0.14, 0.5, 0.14), mat('#1d1d22')); h.position.set(0, -0.3, 0.2); g.add(h); return g; };
  const clipboard = () => { const g = new T.Group(); const b = mesh(rbox(1.0, 1.35, 0.06, 0.03), mat('#a57b52')); g.add(b); const pp = mesh(box(0.86, 1.1, 0.02), mat('#ffffff')); pp.position.set(0, -0.05, 0.04); g.add(pp);
    const cl = mesh(box(0.5, 0.16, 0.1), mat('#9aa0ab', { metalness: 0.6 })); cl.position.set(0, 0.62, 0.05); g.add(cl); return g; };
  // a spiral water slide around a rocket (helix ribbon + rails); path(u) gives the rider path
  const slide = (c, R0 = 3.4, y0 = 10.6, y1 = 1.0, turns = 2) => { const g = new T.Group(); g.position.copy(c);
    const P = (u) => { const a = u * turns * Math.PI * 2; return V(Math.cos(a) * R0, lerp(y0, y1, u), Math.sin(a) * R0); };
    const n = 240, pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = P(u), d = V(p.x, 0, p.z).normalize(); for (const s of [-1, 1]) { const q = p.clone().addScaledVector(d, s * 0.95); pos.push(q.x, q.y, q.z); } if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const strip = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#4fd8ff', emissive: '#1a9fd6', emissiveIntensity: 0.35, roughness: 0.2, side: T.DoubleSide })); strip.castShadow = true; g.add(strip);
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 120; i++) { const p = P(i / 120), d = V(p.x, 0, p.z).normalize(); pts.push(p.clone().addScaledVector(d, s * 0.95).add(V(0, 0.32, 0))); }
      g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 400, 0.11, 6, false), mat('#ffffff'))); }
    for (let i = 1; i < 8; i++) { const p = P(i / 8); const post = mesh(cyl(0.1, 0.1, p.y, 8), mat('#c9ced8')); post.position.set(p.x * 1.0, p.y / 2, p.z * 1.0); g.add(post); }
    const pool = mesh(cyl(2.2, 2.3, 0.5, 32), mat('#ffffff')); const pe = P(1); pool.position.set(pe.x + 1.4, 0.25, pe.z + 1.8); g.add(pool);
    const water = mesh(new T.CircleGeometry(2.0, 32), mat('#4fd8ff', { emissive: '#1a9fd6', emissiveIntensity: 0.4 })); water.rotation.x = -Math.PI / 2; water.position.set(pe.x + 1.4, 0.48, pe.z + 1.8); g.add(water);
    g.userData = { P: (u) => P(u).add(c), pool: V(pe.x + 1.4, 0.5, pe.z + 1.8).add(c) }; return g; };

  // ---------------- the cold-open globe scene (reused at the end) ----------------
  const globeKid = (E) => { const h = E.human(KID, GC.x, GC.z, 0); mountPogo(h); helmet(h); return h; };
  const floatPose = (h, t, o = {}) => { const k = o.k ?? 1;
    spinAbout(h, V(GC.x + Math.sin(t * 0.7) * 0.25 * k, GC.y + 0.2 + Math.sin(t * 1.3) * 0.22 * k, GC.z), (o.rx ?? 0) + Math.sin(t * 0.8) * 0.06 * k, (o.ry ?? 0) + Math.sin(t * 0.5) * 0.28 * k, (o.rz ?? 0) + Math.sin(t * 0.9) * 0.14 * k);
    setComp(h.pogo, 0); h.apply(Object.assign(pogoPose(1), { legLx: 6 + Math.sin(t * 2) * 8, legRx: -8 - Math.sin(t * 2) * 8, legLz: -6, legRz: 6 }, o.pose || {})); };
  const coldCam = (E, t, k) => { const a = { pos: [GC.x + 1.0, GC.y + 2.3, GC.z + 7.4], look: [GC.x, GC.y + 1.15, GC.z], fov: 50 };
    const b = { pos: [GC.x + 1.6, GC.y + 1.2, GC.z + 9.9], look: [GC.x, GC.y - 0.3, GC.z], fov: 52 }; E.camMove(a, b, k, easeInOut); };
  const coldShot = (E, s, tt, opts = {}) => { inGlobe(E); s.h = s.h || globeKid(E);
    const k = clamp((tt - 1.25) / 1.0); coldCam(E, tt, opts.k ?? k);
    floatPose(s.h, tt, { pose: opts.pose }); s.h.setExpr(opts.expr || (tt < 0.7 ? 'smirk' : tt < 1.3 ? 'unimpressed' : 'sad')); };

  // ======================= SHOTS =======================
  const shots = [
    // ---- cold open: floating in "space" ----
    { at: 0, name: 'cold', enter(E, s) { s.h = null; }, update(E, lt, t, s) { coldShot(E, s, t, { pose: t < 0.8 ? E.A.wave(t) : {} }); } },
    // record scratch, freeze frame
    { at: 'cold@end', offset: 0.08, name: 'freeze', enter(E, s) { s.h = null; }, update(E, lt, t, s) {
      const tf = L('cold').end + 0.08; coldShot(E, s, tf, { expr: 'unimpressed' });
      E.overlay.desat = 0.55; E.overlay.zoomPunch = 0.015 + lt * 0.03; E.overlay.vignette = 0.35;
      const k = clamp(lt / 0.25); E.overlay.flash = lt < 0.08 ? 0.5 : 0;
      E.overlay.arrows.push({ x1: 0.2, y1: 0.2, x2: 0.4, y2: 0.33, k: clamp((lt - 0.12) / 0.25), bend: -0.3, color: '#FFE14A' });
      E.overlay.labels.push({ text: 'ME', x: 0.16, y: 0.15, size: 130, color: '#FFE14A', rot: -8, scale: 0.6 + 0.4 * backOut(k), alpha: k }); } },
    // VHS rewind
    { at: 'wonder@end', offset: -0.12, name: 'rewind', enter(E, s) { s.h = null; }, update(E, lt, t, s) {
      const tt = Math.max(0, 2.35 - lt * 6); coldShot(E, s, tt); E.overlay.scan = 1; E.overlay.desat = 0.3; E.overlay.whip = 0.15;
      E.overlay.labels.push({ text: '◀◀ REWIND', x: 0.07, y: 0.08, size: 64, font: 'mono', align: 'left', color: '#ffffff', stroke: false, alpha: Math.floor(t * 8) % 2 ? 1 : 0.85 }); } },

    // ---- hook: Moon Town, everyone flying to school ----
    { at: 'hook', name: 'hook', enter(E, s) { moon(E, 0, 10); const R0 = rng(12);
        const kinds = [{ kind: 'tub', accent: '#ff4f9a' }, { kind: 'nose', accent: '#22b573' }, { kind: 'canopy', body: '#2b2440', accent: '#7d3cff' }, { kind: 'nose', accent: '#3f7bff' }, { kind: 'canopy', body: '#fff4d6', accent: '#ffb300' }, { kind: 'nose', accent: '#e23b3b' }, { kind: 'canopy', accent: '#16a085' }];
        s.f = kinds.map((o, i) => ({ r: R(Object.assign({ s: 1.2 }, o)), x: [-4.5, 5, -1, 7.5, -7, 2.5, -3][i], y: [13, 18, 24, 11, 21, 30, 16][i], d: i * 0.28 - 0.5, v: 24 + R0() * 6 })); s.sm = {}; },
      update(E, lt, t, s) {
        E.camMove({ pos: [1.5, 6.5, 58], look: [0, 9, 0], fov: 56 }, { pos: [1.0, 10.5, 54], look: [0, 10.5, -10], fov: 56 }, lt / 2.4, easeOut);
        s.f.forEach((q, i) => { const d = lt - q.d, z = 64 - d * q.v, y = q.y + d * 1.5, dir = V(0, 0.22, -1).normalize();
          q.r.position.set(q.x, y, z); q.r.quaternion.setFromUnitVectors(V(0, 1, 0), dir); flameAt(q.r, 1, t);
          const n = Math.floor(d * 10); if (d > 0 && (s.sm[i] ?? -1) < n) { s.sm[i] = n; E.breath(t, V(q.x, y + 0.3, z + 3.2), V(0, 0, 1), { size: 1.1, life: 0.9, spread: 0.7, rise: 0.1, color: '#cfd2da', opacity: 0.7 }); } }); } },

    // ---- except me: Huss on his pogo stick ----
    { at: 'except1', name: 'except', enter(E, s) { moon(E, -6, 20); s.h = rider(E, -4.2, 20.4, 0); s.r = R({ kind: 'nose', s: 1.5, accent: '#3f7bff' }); },
      update(E, lt, t, s) { const ry = faceTo(-4.2, 20.4, 6.8, 25.4);
        const b = hop(lt + 0.05, 0.42, 0.55); ride(s.h, -4.2, 0, 20.4, ry, b.air, b.comp * 0.6, { headY: -6 }); s.h.setExpr('unimpressed');
        E.cam([6.8, 4.7, 25.4], [-4.2, 4.3, 20.4], { fov: 46 });
        s.r.position.set(-30 + lt * 14, 15 + lt * 16, 2 + lt * 6); s.r.rotation.set(0, 0, -0.5); flameAt(s.r, 1, t); } },

    // ---- mom says rockets are too dangerous ----
    { at: 'mom', name: 'mom', enter(E, s) { moon(E, -6, 20); s.m = kid(E, MOM, -6.4, 18.0, 0); s.h = rider(E, -5.4, 22.3, 0); s.r = R({ kind: 'nose', s: 1.2, accent: '#ffb300' }); s.sm = 0; },
      update(E, lt, t, s) { s.m.root.rotation.y = faceTo(-6.4, 18.0, 4, 22);
        const wag = { armRx: -95, armRz: 8 + Math.sin(t * 16) * 14, armLx: -10, armLz: -40, headZ: Math.sin(t * 5) * 5 };
        s.m.apply(Object.assign(E.A.talk(t), wag)); E.talk(s.m, 'mom', t, 'angry');
        ride(s.h, -5.4, 0, 22.3, faceTo(-5.4, 22.3, 4, 19), 0, 0, { headY: 12 }); s.h.setExpr('sad');
        E.camMove({ pos: [7.0, 5.4, 20.6], look: [-5.8, 4.6, 20.2], fov: 50 }, { pos: [6.0, 5.4, 20.6], look: [-5.8, 4.7, 20.2], fov: 49 }, lt / 2, easeOut);
        const td = W('mom', 6) - S('mom'), u = (lt - td + 0.6) / 1.1; s.r.visible = u > 0 && u < 1;
        if (s.r.visible) { s.r.position.set(-26, 15 - u * 2, 2 + u * 36); s.r.rotation.set(t * 9, 0, 1.2); flameAt(s.r, 1, t); if (s.sm < Math.floor(u * 14)) { s.sm = Math.floor(u * 14); smoke(E, t, s.r.position, 1, { size: 1.2, life: 1.1, spread: 0.6, color: '#9aa0ab' }); } } } },

    // ---- so she got me this (gift) ----
    { at: 'gave', name: 'gave', enter(E, s) { moon(E, -6, 20); s.m = kid(E, MOM, -6.8, 18.7, 0); s.h = rider(E, -6.0, 22.3, 0); s.g = giftBox(); E.add(s.g); s.g.position.set(-4.4, 0, 20.1); },
      update(E, lt, t, s) { s.m.root.rotation.y = faceTo(-6.8, 18.7, 4, 21); s.m.apply({ armRx: -55, armLx: -55, armRz: -18, armLz: 18 }); s.m.setExpr('happy');
        const b = hop(lt, 0.36, 0.35); ride(s.h, -6.0, 0, 22.3, faceTo(-6.0, 22.3, -4.4, 20.1) + 0.7, lt > 0.25 ? b.air : 0, lt > 0.25 ? b.comp * 0.5 : 0, { headX: -4 }); s.h.setExpr(lt < 0.3 ? 'wow' : 'joy');
        const ko = clamp((t - (L('gave').end - 0.05)) / 0.3); s.g.userData.lid.position.set(-ko * 1.2, 4.8 + ko * 4.5 - ko * ko * 2, ko * 0.8); s.g.userData.lid.rotation.z = ko * 2.4;
        E.camMove({ pos: [8.6, 5.2, 20.7], look: [-5.6, 4.4, 20.5], fov: 50 }, { pos: [7.8, 5.2, 20.7], look: [-5.6, 4.5, 20.5], fov: 49 }, lt / 1.1, easeOut); } },

    // ---- a pogo stick (face drops) ----
    { at: 'pogo', name: 'pogo', enter(E, s) { moon(E, -6, 20); s.h = kid(E, KID, -6.0, 22.4, 0); s.p = mkPogo(); E.add(s.p); s.p.position.set(-2.6, 0, 20.6); s.p.rotation.y = 1.2; const b = bow(); b.position.set(0, POGO.HANDLE + 0.25, 0.12); s.p.add(b); },
      update(E, lt, t, s) { s.h.root.rotation.y = faceTo(-6.0, 22.4, 4, 21); s.h.apply(lt < 0.4 ? E.A.idle(t) : E.A.shrug(t)); s.h.setExpr(lt < 0.45 ? 'unimpressed' : 'sad');
        E.cam([4.6, 4.6, 21.6], [-4.0, 4.0, 21.4], { fov: 46 }); const pk = t - W('pogo', 2); E.overlay.zoomPunch = pk > 0 && pk < 0.3 ? 0.06 * (1 - pk / 0.3) : 0; } },

    // ---- Ruby's rocket has a hot tub ----
    { at: 'ava', name: 'ruby', enter(E, s) { moon(E, 15.5, 4.5); s.r = R({ kind: 'tub', s: 1.5, body: '#ffffff', accent: '#ff4f9a' }); s.k = E.human(RUBY, 15.5, 4.5, 0); s.b = 0; },
      update(E, lt, t, s) { const y = 2.5 + lt * 3.2 + lt * lt * 0.8; s.r.position.set(15.5, y, 4.5); flameAt(s.r, 1, t);
        tubSeat(s.k, s.r, faceTo(15.5, 4.5, 9, 13)); s.k.apply(Object.assign({}, relax, { headZ: Math.sin(t * 2) * 6 })); s.k.setExpr('happy'); s.r.userData.duck.rotation.y = t * 0.8; s.r.userData.duck.position.y = s.r.userData.top + 0.72 + Math.sin(t * 5) * 0.04;
        const top = y + (s.r.userData.top + 0.72) * 1.5;
        while (s.b < Math.floor(lt * 18)) { s.b++; const a = s.b * 2.4, rr = 0.9 + (s.b % 3) * 0.4; E.breath(t, V(15.5 + Math.cos(a) * rr, top + 0.05, 4.5 + Math.sin(a) * rr), V(0, 1, 0), { size: 0.26, life: 0.6, spread: 0.3, rise: 0.8, color: '#ffffff', opacity: 0.95 });
          if (s.b % 3 === 0) E.breath(t, V(15.5 + Math.cos(a) * 1.6, top + 0.3, 4.5 + Math.sin(a) * 1.6), V(0, 1, 0), { size: 0.9, life: 1.2, spread: 0.6, rise: 1.4, color: '#f4f8ff', opacity: 0.35 }); }
        E.cam([9.0, top + 4.8, 13.0], [15.5, top - 0.6, 4.5], { fov: 48 }); } },

    // ---- Leo's rocket has a water slide ----
    { at: 'leo', name: 'leo', enter(E, s) { moon(E, -15.5, -13.5); s.r = R({ kind: 'nose', s: 1.5, accent: '#22b573' }); s.r.position.set(-15.5, 0.22, -13.5);
        s.sl = slide(V(-15.5, 0, -13.5)); E.add(s.sl); s.k = kid(E, LEO, -15.5, -13.5, 0); s.sp = 0; },
      update(E, lt, t, s) { const dur = 1.35, u = clamp(lt / dur) * 0.62 + 0.38, P = s.sl.userData.P; const p = P(Math.min(u, 0.999)), q = P(Math.min(u + 0.01, 1));
        if (lt < dur) { s.k.root.position.set(p.x, p.y + 0.15, p.z); s.k.root.rotation.set(0, Math.atan2(q.x - p.x, q.z - p.z), 0); s.k.apply(Object.assign(E.A.sit(), E.A.cheer(t), { legLx: -80, legRx: -80, lean: -12 })); s.k.setExpr('joy');
          if (s.sp < Math.floor(lt * 18)) { s.sp = Math.floor(lt * 18); E.breath(t, p.clone().add(V(0, 0.4, 0)), V(0, 0.6, 0), { size: 0.3, life: 0.45, spread: 1.2, rise: 0.4, color: '#bff2ff', opacity: 0.85 }); } }
        else { const pl = s.sl.userData.pool; s.k.root.position.set(pl.x, -1.6, pl.z); s.k.root.rotation.set(0, 0.8, 0); s.k.apply(E.A.cheer(t)); s.k.setExpr('laugh');
          if (s.sp < 1000) { s.sp = 1000; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; E.breath(t, pl.clone().add(V(0, 0.3, 0)), V(Math.cos(a), 1.6, Math.sin(a)), { size: 0.45, life: 0.7, spread: 2.6, rise: 0, color: '#bff2ff', opacity: 0.9 }); } } }
        E.camMove({ pos: [3.5, 8.5, -16.5], look: [-15.5, 6.2, -13.5], fov: 52 }, { pos: [2.0, 6.6, -16.0], look: [-15.0, 4.2, -12.8], fov: 52 }, lt / 1.6, easeInOut); } },

    // ---- even the dog has a rocket ----
    { at: 'dog', name: 'dog', enter(E, s) { moon(E, 15.5, -19.5); s.r = R({ kind: 'canopy', s: 1.25, body: '#fff4d6', accent: '#ffb300' }); s.r.position.set(15.5, 0.22, -19.5); s.r.rotation.y = -0.9;
        s.d = mkDog('#c8894e', false); E.add(s.d); s.c = cupHolder(); s.r.add(s.c); s.c.position.set(-1.6, 4.3, 0.6); s.c.rotation.y = -0.6; },
      update(E, lt, t, s) { const top = s.r.userData.top * 1.25 + 0.22; s.d.position.set(15.5, top - 1.48, -19.5); s.d.rotation.y = faceTo(15.5, -19.5, 6, -9) + Math.sin(t * 3) * 0.1;
        s.d.userData.head.rotation.z = Math.sin(t * 7) * 0.12; s.d.userData.head.rotation.x = -0.1;
        E.camMove({ pos: [7.6, 9.4, -9.6], look: [15.5, 6.2, -19.5], fov: 44 }, { pos: [8.2, 9.0, -10.6], look: [15.5, 6.6, -19.5], fov: 42 }, lt / 1.2, easeOut); } },
    { at: 'dog@6', name: 'cup', enter(E, s) { moon(E, 15.5, -19.5); s.r = R({ kind: 'canopy', s: 1.25, body: '#fff4d6', accent: '#ffb300' }); s.r.position.set(15.5, 0.22, -19.5); s.r.rotation.y = -0.9;
        s.d = mkDog('#c8894e', false); E.add(s.d); s.c = cupHolder(); s.r.add(s.c); s.c.position.set(-1.6, 4.3, 0.6); s.c.rotation.y = -0.6; s.gl = glow(E, 2.4, '#fff3c0', 0); },
      update(E, lt, t, s) { const top = s.r.userData.top * 1.25 + 0.22; s.d.position.set(15.5, top - 1.48, -19.5); s.d.rotation.y = faceTo(15.5, -19.5, 6, -9); s.d.userData.head.rotation.x = 0.25; s.d.userData.head.rotation.z = Math.sin(t * 5) * 0.08;
        s.r.updateMatrixWorld(true); const cp = new T.Vector3(); s.c.getWorldPosition(cp);
        const od = V(cp.x - 15.5, 0, cp.z + 19.5).normalize(); E.cam([cp.x + od.x * 5.4 + 1.2, cp.y + 2.4, cp.z + od.z * 5.4 + 1.0], [cp.x - od.x * 0.6, cp.y + 1.5, cp.z - od.z * 0.6], { fov: 46 });
        const pk = t - W('dog', 8); E.overlay.zoomPunch = pk > 0 && pk < 0.3 ? 0.07 * (1 - pk / 0.3) : 0;
        s.gl.position.copy(cp).add(V(0.25, 1.25, 0.3)); s.gl.material.opacity = pk > 0 ? Math.max(0, 1 - pk * 2.2) : 0; s.gl.scale.setScalar(1.5 + pk * 4); } },

    // ---- Max: "Hey pogo boy!" then blasts off ----
    { at: 'bully', name: 'bully', enter(E, s) { moon(E, 12, 22); s.r = R({ kind: 'canopy', s: 1.5, body: '#2b2440', accent: '#7d3cff' }); s.r.position.set(15.5, 0.22, 24.5);
        s.k = E.human(MAX, 15.5, 24.5, 0); s.h = rider(E, 6.8, 15.4, 0); s.sm = 0; },
      update(E, lt, t, s) { const tb = W('bully', 7) - S('bully') + 0.05; const d = lift(s.r, 15.5, 24.5, lt, tb, 14);
        seat(s.k, s.r, faceTo(15.5, 24.5, 4, 14)); s.k.apply(lt < tb ? E.A.laughPoint(t) : E.A.wave(t)); E.talk(s.k, 'bully', t, 'laugh');
        ride(s.h, 6.8, 0, 15.4, faceTo(6.8, 15.4, 15.5, 24.5), 0, 0, { headX: -12 }); s.h.setExpr(d > 0.25 ? 'scared' : 'unimpressed');
        if (d > 0 && s.sm < 3) { s.sm++; smoke(E, t, V(15.5, 0.8, 24.5), 14, { size: 3.2, life: 2.2, spread: 9 }); }
        E.camMove({ pos: [-2.5, 4.8, 9.0], look: [15.5, 8.8, 24.5], fov: 50 }, { pos: [-2.2, 5.0, 9.4], look: [15.5, 11.0, 24.5], fov: 52 }, lt / 1.8, easeInOut, { shake: d > 0 ? 0.25 : 0, t }); } },

    // ---- every morning they blasted off ----
    { at: 'every', name: 'every1', enter(E, s) { moon(E, 6, 0);
        s.r = [[15.5, 4.5, { kind: 'tub', s: 1.5, accent: '#ff4f9a' }, 0.0], [-15.5, -13.5, { kind: 'nose', s: 1.5, accent: '#22b573' }, 0.25], [15.5, -19.5, { kind: 'canopy', s: 1.2, body: '#fff4d6', accent: '#ffb300' }, 0.45], [15.5, 24.5, { kind: 'canopy', s: 1.5, body: '#2b2440', accent: '#7d3cff' }, 0.1], [-15.5, 10.5, { kind: 'nose', s: 1.5, accent: '#3f7bff' }, 0.35]]
          .map(([x, z, o, d]) => ({ x, z, d, r: R(o) })); s.puffed = {}; },
      update(E, lt, t, s) { E.camMove({ pos: [0, 40, 30], look: [0, 0, 2], fov: 64 }, { pos: [0, 36, 27], look: [0, 2, 2], fov: 64 }, lt / 1.6, easeOut);
        s.r.forEach((q, i) => { const d = lift(q.r, q.x, q.z, lt, q.d, 10 + i * 2); if (d > 0 && !s.puffed[i]) { s.puffed[i] = 1; smoke(E, t, V(q.x, 0.6, q.z), 12, { size: 2.8 }); } }); } },
    // ---- and every morning I bounced ----
    { at: 'every@6', name: 'every2', enter(E, s) { moon(E, 0, 4); s.h = rider(E, 1, 8, Math.PI); s.lastC = -1; },
      update(E, lt, t, s) { const z = 9 - lt * 7.5, b = hop(lt + 0.06, 0.66, 3.4); ride(s.h, 1.0, 0, z, Math.PI, b.air, b.comp, { lean: 6 }); s.h.setExpr(b.air > 2 ? 'happy' : 'determined');
        const c = Math.floor((lt + 0.06) / 0.66); if (b.comp > 0.2 && c !== s.lastC) { s.lastC = c; dust(E, t, V(1, 0, z - 0.9), 8, { size: 0.6, life: 0.7 }); }
        E.cam([14.5, 5.2, z + 1.8], [1, 4.4, z - 0.5], { fov: 50 }); } },

    // ---- I was late. Every. Single. Day. ----
    { at: 'late', name: 'late', enter(E, s) { moon(E, 0, -55); M.setClock(9, 50); s.h = rider(E, 6, -44, 0); },
      update(E, lt, t, s) { const u = clamp(lt / 0.62), x = lerp(7, 2.2, u), z = lerp(-43, -51.5, u), air = 6 * 4 * u * (1 - u) * (u < 1 ? 1 : 0);
        ride(s.h, x, 0, z, faceTo(7, -43, 2.2, -51.5), air, u >= 1 ? 0.3 : 0, { lean: 8 }); s.h.setExpr('strain');
        E.cam([7.5, 2.4, -34.5], [0.5, 7.8, -58.5], { fov: 56 }); } },
    { at: 'late@3', name: 'every', enter(E, s) { moon(E, 0, -55); M.setClock(10, 20); }, update(E, lt, t, s) { E.cam([0.4, 10.4, -46.0], [0, 10.4, -58.5], { fov: 40 }); E.overlay.zoomPunch = Math.max(0, 0.07 - lt * 0.25); } },
    { at: 'late@4', name: 'single', enter(E, s) { moon(E, 0, -55); M.setClock(12, 40); s.h = rider(E, -1.5, -50, 0); },
      update(E, lt, t, s) { ride(s.h, -1.5, 0, -50.5, faceTo(-1.5, -50.5, -6, -43), 0, 0.12 + Math.sin(t * 20) * 0.04, { headX: 10, lean: 12 }); s.h.setExpr('strain');
        E.cam([-6.2, 4.6, -42.2], [0.2, 8.8, -58.5], { fov: 50 }); E.overlay.zoomPunch = Math.max(0, 0.07 - lt * 0.25); } },
    { at: 'late@5', name: 'day', enter(E, s) { moon(E, 0, -55); M.setClock(3, 0); },
      update(E, lt, t, s) { E.cam([0.2, 10.5, -50.6], [0, 10.6, -58.5], { fov: 38, shake: 0.12, t }); E.overlay.zoomPunch = Math.max(0, 0.1 - lt * 0.3); E.overlay.tint = '#ff2a2a'; E.overlay.tintA = 0.16; } },

    // ---- attendance: Ruby? Leo? Huss? ----
    { at: 'attend', name: 'attend', enter(E, s) { moon(E, 0, -50); M.setClock(9, 0);
        s.k = [[RUBY, -2.4], [LEO, 0.0], [MAX, 4.8]].map(([o, x]) => kid(E, o, x, -52, 0));
        s.tape = mesh(new T.PlaneGeometry(2.0, 0.7), new T.MeshStandardMaterial({ map: labelTex('HUSS', { w: 512, h: 180, bg: '#ffd54a', fg: '#1b2440', font: '900 120px "TikTok Sans", sans-serif', radius: 10 }) })); s.tape.rotation.x = -Math.PI / 2; s.tape.position.set(2.4, 0.03, -51.4); E.add(s.tape); },
      update(E, lt, t, s) {
        const up = [W('attend', 0), W('attend', 1)];
        s.k.forEach((k, i) => { const raised = i < 2 && t > up[i] + 0.08; k.apply(raised ? { armRx: -165, armRz: 8 } : E.A.idle(t, i)); k.setExpr(raised ? 'happy' : i === 2 ? 'smirk' : 'neutral'); });
        const hu = clamp((t - W('attend', 2) - 0.05) / 0.45);
        E.camMove({ pos: [1.6, 6.2, -33.0], look: [1.0, 3.8, -52], fov: 48 }, { pos: [2.5, 4.0, -42.5], look: [2.4, 1.6, -51.4], fov: 46 }, hu, easeInOut); } },
    // ---- "Still bouncing!" (tiny Huss far down the road) ----
    { at: 'still', name: 'still', enter(E, s) { moon(E, 2, -30); s.k = kid(E, MAX, 3.2, -45.0, 0); s.h = rider(E, 0.6, 12, Math.PI); },
      update(E, lt, t, s) { s.k.root.rotation.y = -0.1; s.k.apply({ armRx: -120, armRz: -30, armLx: -120, armLz: 30, lean: -8 }); E.talk(s.k, 'still', t, 'laugh');
        const b = hop(lt, 0.7, 9); ride(s.h, 0.6, 0, 14 - lt * 3, Math.PI, b.air, b.comp, {}); s.h.setExpr('determined');
        E.cam([4.2, 6.8, -51.5], [1.0, 5.6, 10], { fov: 42 }); } },

    // ---- the big field trip ----
    { at: 'trip', name: 'trip', enter(E, s) { moon(E, 0, -50); s.t = kid(E, TEACH, 0, -54.2, 0); s.p = poster(); E.add(s.p);
        s.k = [[RUBY, -2.5, -47.2], [LEO, 2.7, -47.6]].map(([o, x, z]) => kid(E, o, x, z, Math.PI)); },
      update(E, lt, t, s) { s.t.apply({ armLx: -170, armRx: -170, armLz: -12, armRz: 12, headX: -8 }); E.talk(s.t, 'trip', t, 'happy');
        s.p.position.set(0, 7.95 + Math.sin(t * 6) * 0.08, -53.6); s.p.rotation.z = Math.sin(t * 3) * 0.05;
        s.k.forEach((k, i) => { k.apply(E.A.cheer(t, i * 0.3)); k.root.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.6; k.setExpr('joy'); });
        E.camMove({ pos: [0.6, 8.0, -40.0], look: [0, 6.6, -54], fov: 48 }, { pos: [0.5, 8.0, -40.8], look: [0, 6.9, -54], fov: 46 }, lt / 1.3, easeOut); } },
    { at: 'trip@6', name: 'zooGate', enter(E, s) { zoo(E); M.exhibitSign.visible = false; s.cs = new T.Mesh(new T.PlaneGeometry(4.2, 2.1), new T.MeshStandardMaterial({ map: comingTex, emissive: '#ffffff', emissiveMap: comingTex, emissiveIntensity: 0.6 }));
        s.cs.position.set(ZOO.x + 5.2, 5.0, ZOO.z + 13.6); s.cs.rotation.y = -0.22; s.cs.scale.setScalar(1.33); E.add(s.cs);
        s.a = [0, 1, 2].map(i => { const a = kid(E, ALIEN(i + 2, { scale: 0.9 + i * 0.12 }), ZOO.x - 14 + i * 12, ZOO.z + 18 - i * 4, 0, false); antennae(a); return a; }); },
      update(E, lt, t, s) { E.camMove({ pos: [ZOO.x + 2, 9.0, ZOO.z + 78], look: [ZOO.x, 13.0, ZOO.z], fov: 50 }, { pos: [ZOO.x + 1, 10.5, ZOO.z + 60], look: [ZOO.x, 13.5, ZOO.z], fov: 50 }, lt / 2.4, easeInOut);
        s.a.forEach((a, i) => { a.root.position.x = ZOO.x - 14 + i * 12 + Math.sin(t * 0.7 + i) * 2; a.root.rotation.y = Math.PI / 2 * (i % 2 ? -1 : 1); a.apply(E.A.walk(t, i)); a.setExpr('neutral'); }); },
      leave(E) { M.exhibitSign.visible = true; } },

    // ---- countdown on the launch field (four rockets, and Huss on the fifth pad) ----
    ...(() => { const F = MOON.FIELD, X = MOON.PADS, HX = X[4], HZ = F.z, PADY = 0.22, TX = 16.2, TZ = -37.4;
      const field = (E, s, opts = {}) => { moon(E, 2, -42);
        s.rk = [R({ kind: 'tub', s: 1.5, accent: '#ff4f9a' }), R({ kind: 'canopy', s: 1.5, body: '#f4f4f4', accent: '#22b573' }), R({ kind: 'canopy', s: 1.5, body: '#2b2440', accent: '#7d3cff' }), R({ kind: 'canopy', s: 1.25, body: '#fff4d6', accent: '#ffb300' })];
        s.rk.forEach((r, i) => { r.position.set(X[i], PADY, F.z); r.rotation.y = 0.9; });
        s.ruby = E.human(RUBY, X[0], F.z, 0); s.leo = E.human(LEO, X[1], F.z, 0); s.max = E.human(MAX, X[2], F.z, 0); s.dog = mkDog('#c8894e', false); E.add(s.dog);
        if (!opts.noTeacher) s.t = kid(E, TEACH, TX, TZ, 0);
        if (!opts.noKid) s.h = rider(E, HX, HZ, 0); };
      const seatAll = (E, s, t, look = [30, -36], expr = 'happy') => { const ry = (x) => faceTo(x, F.z, look[0], look[1]);
        tubSeat(s.ruby, s.rk[0], ry(X[0])); s.ruby.apply(relax); seat(s.leo, s.rk[1], ry(X[1])); seat(s.max, s.rk[2], ry(X[2]));
        [s.leo, s.max].forEach((k) => k.apply({ armLz: -8, armRz: 8 })); s.dog.position.set(X[3], PADY + s.rk[3].userData.top * 1.25 - 1.48, F.z); s.dog.rotation.y = ry(X[3]);
        for (const k of [s.ruby, s.leo]) k.setExpr(expr); s.max.setExpr(expr === 'happy' ? 'smirk' : expr); };
      const huss = (s, expr, pose = {}, comp = 0, ry = faceTo(HX, HZ, 30, -36)) => { ride(s.h, HX, PADY, HZ, ry, 0, comp, pose); s.h.setExpr(expr); };
      const wide = (E, lt) => E.camMove({ pos: [31, 8.4, -35], look: [-5, 6.8, -45.5], fov: 50 }, { pos: [29.5, 8.2, -35.4], look: [-5, 7.0, -45.5], fov: 48 }, lt / 1.3, easeOut);
      return [
        { at: 'count', name: 'count', enter(E, s) { field(E, s, { noTeacher: true }); },
          update(E, lt, t, s) { seatAll(E, s, t); s.rk.forEach((r) => setFlame(r, 0, t));
            huss(s, 'sad', { headY: -20 }); wide(E, lt); } },
        { at: 'count@5', name: 'three', enter(E, s) { field(E, s, { noTeacher: true, noKid: true }); },
          update(E, lt, t, s) { seatAll(E, s, t, [-6, -30]); const top = PADY + (s.rk[0].userData.top + 0.72) * 1.5; E.cam([X[0] + 4.4, top + 2.4, F.z + 6.6], [X[0], top + 0.6, F.z], { fov: 44 }); E.overlay.zoomPunch = Math.max(0, 0.06 - lt * 0.2);
            s.ruby.apply(Object.assign({}, relax, { headZ: 10 })); s.ruby.setExpr('joy'); } },
        { at: 'count@6', name: 'two', enter(E, s) { field(E, s, { noTeacher: true, noKid: true }); },
          update(E, lt, t, s) { seatAll(E, s, t, [0, -30]); const top = PADY + s.rk[1].userData.top * 1.5; E.cam([X[1] + 3.8, top + 2.2, F.z + 6.4], [X[1], top + 1.0, F.z], { fov: 42 }); E.overlay.zoomPunch = Math.max(0, 0.06 - lt * 0.2); s.leo.setExpr('determined'); } },
        { at: 'count@7', name: 'one', enter(E, s) { field(E, s, { noTeacher: true, noKid: true }); },
          update(E, lt, t, s) { seatAll(E, s, t, [6, -30]); const top = PADY + s.rk[2].userData.top * 1.5; E.cam([X[2] + 3.6, top + 2.0, F.z + 6.0], [X[2], top + 1.0, F.z], { fov: 40 }); E.overlay.zoomPunch = Math.max(0, 0.06 - lt * 0.2); s.max.setExpr('smirk'); } },
        { at: 'nothing', name: 'nothing', enter(E, s) { field(E, s, { noTeacher: true }); s.pf = 0; },
          update(E, lt, t, s) { seatAll(E, s, t, [30, -36], 'neutral'); huss(s, 'unimpressed');
            if (s.pf < 4 && lt > 0.08 + s.pf * 0.09) { const r = s.rk[s.pf]; smoke(E, t, V(r.position.x, 0.5, F.z), 2, { size: 0.9, life: 1.0, spread: 1.0, color: '#6c6f78' }); s.pf++; }
            s.rk[3].position.y = PADY + Math.max(0, Math.sin(clamp((lt - 0.25) / 0.25) * Math.PI)) * 0.35; wide(E, 1.3); } },
        { at: 'fuel', name: 'fuel', enter(E, s) { field(E, s, { noTeacher: true, noKid: true }); s.g = gauge(); s.rk[2].add(s.g); s.g.position.set(0.6, 3.0, 1.9); s.g.rotation.y = 0.3; s.g.scale.setScalar(0.62); },
          update(E, lt, t, s) { seatAll(E, s, t, [6, -30], 'sad'); s.rk[2].updateMatrixWorld(true); const gp = new T.Vector3(); s.g.getWorldPosition(gp); const n = new T.Vector3(0, 0, 1).applyQuaternion(s.g.getWorldQuaternion(new T.Quaternion()));
            s.g.userData.needle.rotation.z = 1.02 + Math.sin(t * 23) * 0.03 + (lt < 0.25 ? (0.25 - lt) * 2 : 0);
            s.g.userData.lamp.material.emissiveIntensity = Math.floor(t * (lt > 1.1 ? 8 : 4)) % 2 ? 1.6 : 0.1;
            E.camMove({ pos: [gp.x + n.x * 6.4, gp.y + 0.25, gp.z + n.z * 6.4], look: [gp.x, gp.y, gp.z], fov: 30 }, { pos: [gp.x + n.x * 5.4, gp.y + 0.15, gp.z + n.z * 5.4], look: [gp.x, gp.y, gp.z], fov: 30 }, lt / 1.7, easeOut); } },
        { at: 'teacher', name: 'teacher', enter(E, s) { field(E, s, { noKid: true }); s.mg = megaphone(); E.add(s.mg); },
          update(E, lt, t, s) { seatAll(E, s, t, [25, -27.5], 'sad'); s.t.root.rotation.y = faceTo(TX, TZ, 25, -27.5); s.t.apply({ armRx: -95, armRz: -12, armLx: -80, armLz: 20, lean: -6 }); E.talk(s.t, 'teacher', t, 'angry');
            s.t.root.updateMatrixWorld(true); const hp = V(0, -1.45, 0.1).applyMatrix4(s.t.armR.matrixWorld); s.mg.position.copy(hp); s.mg.rotation.set(0, s.t.root.rotation.y, 0); s.mg.scale.setScalar(1.12);
            E.camMove({ pos: [25.5, 6.6, -27.0], look: [12, 6.0, -40], fov: 48 }, { pos: [24.6, 6.5, -27.8], look: [12, 6.2, -40], fov: 46 }, lt / 1.3, easeOut); } },
        { at: 'looked', name: 'looked', enter(E, s) { field(E, s, { noKid: true, noTeacher: true }); },
          update(E, lt, t, s) { const turn = (i) => clamp((t - W('looked', 2) + 0.15 - i * 0.13) / 0.25), look = [14.4, -42.0];
            seatAll(E, s, t, look, 'neutral'); [s.ruby, s.leo, s.max].forEach((k, i) => { k.root.rotation.y = lerp(faceTo(X[i], F.z, -10, -70), faceTo(X[i], F.z, look[0], look[1]), easeOut(turn(i))); k.setExpr(turn(i) > 0.5 ? 'wow' : 'sad'); });
            s.dog.rotation.y = lerp(-2.4, faceTo(X[3], F.z, look[0], look[1]), easeOut(turn(3)));
            E.camMove({ pos: [14.4, 7.6, -42.0], look: [-3, 8.4, -44.6], fov: 50 }, { pos: [13.6, 7.8, -42.3], look: [-3, 8.6, -44.6], fov: 42 }, lt / 1.45, easeInOut); } },
        { at: 'legs', name: 'legs', enter(E, s) { field(E, s, { noTeacher: true }); },
          update(E, lt, t, s) { seatAll(E, s, t, [HX, HZ], 'wow');
            const cs = clamp((t - W('legs', 4)) / 0.5); huss(s, t < W('legs', 4) ? 'smirk' : 'determined', { lean: 6 * cs, headX: -6 }, 0.46 * easeOut(cs), faceTo(HX, HZ, 17, -35));
            E.camMove({ pos: [17.2, 1.5, -35.4], look: [13, 5.2, -44], fov: 54 }, { pos: [16.8, 1.3, -36.2], look: [13, 5.0, -44], fov: 52 }, lt / 1.8, easeOut, { shake: cs > 0 && cs < 1 ? 0.04 : 0, t }); } },
        { at: 'bounce', name: 'b1', enter(E, s) { field(E, s, { noTeacher: true }); dust(E, S('bounce'), V(HX, PADY, HZ), 12); },
          update(E, lt, t, s) { seatAll(E, s, t, [HX, HZ - 10], 'wow'); const air = 26 * easeOut(clamp(lt / 0.6)); ride(s.h, HX, PADY, HZ, 2.6, air, 0, { armLx: -60, armRx: -60, legLx: 12, legRx: -8 }); s.h.setExpr('joy');
            E.cam([20.5, 1.5 + air * 0.55, -34.5], [HX, 4.5 + air, HZ], { fov: 54 }); E.overlay.speed = 0.35; } },
      ]; })(),

    // ---- one bounce, two bounces, three bounces ----
    { at: 'bounce@2', name: 'b2', enter(E, s) { moon(E, 0, -60); s.h = rider(E, 6, -60, 0); },
      update(E, lt, t, s) { const air = 34 + lt * 18; ride(s.h, 8 - lt * 4, 0, -64 + lt * 3, -2.0, air, 0, { armLx: -150, armRx: -60, legLx: 20, legRx: -20 }); s.h.setExpr('joy');
        const p = s.h.root.position; E.cam([p.x + 9, p.y + 7.5, p.z + 11], [p.x - 1, p.y - 3.5, p.z - 2], { fov: 56 }); } },
    { at: 'bounce@4', name: 'b3', enter(E, s) { moon(E, 0, -40); s.h = rider(E, 0, -40, 0); },
      update(E, lt, t, s) { const air = 150 + lt * 26; ride(s.h, -10, 0, -60, 0.6 + lt * 0.4, air, 0, { armLx: -170, armRx: -170, armLz: -25, armRz: 25, legLx: 25, legRx: -25 }); s.h.setExpr('laugh');
        const p = s.h.root.position, a = 0.5 + lt * 0.5; E.cam([p.x + Math.sin(a) * 11, p.y + 7, p.z + Math.cos(a) * 11], [p.x, p.y + 2.2, p.z], { fov: 52 });
        E.sun.shadow.camera.far = 400; E.focus(p.x, p.y - 20, p.z); } },

    // ---- and on the fourth bounce ----
    { at: 'hard', name: 'hard', enter(E, s) { moon(E, 70, -150); s.h = rider(E, 70, -150, 0); s.dd = 0; },
      update(E, lt, t, s) { const fall = clamp(lt / 0.35), air = 30 * (1 - fall * fall), cs = clamp((lt - 0.35) / 0.8);
        ride(s.h, 70, 0, -150, 0.4, air, cs > 0 ? 0.5 * easeOut(cs) : 0, { lean: 10 * cs, headX: -4 }); s.h.apply(Object.assign(pogoPose(1 - 0.22 * easeOut(cs)), { lean: 10 * cs })); s.h.setExpr(cs > 0 ? 'strain' : 'determined');
        if (cs > 0 && !s.dd) { s.dd = 1; dust(E, t, V(70, 0, -148.6), 22, { size: 1.6, life: 1.4, spread: 7 }); }
        E.cam([74.5, 1.4, -141.4], [70, 4.2 + air * 0.4, -150], { fov: 50, shake: cs > 0 ? 0.08 + cs * 0.18 : 0, t }); } },
    { at: 'hard@6', name: 'launch', enter(E, s) { moon(E, 70, -150); s.h = rider(E, 70, -150, 0); s.g = glow(E, 8, '#ffffff', 0); dust(E, W('hard', 6), V(70, 0, -148.6), 24, { size: 2.2, life: 1.8, spread: 10 }); },
      update(E, lt, t, s) { const air = 40 * lt * lt + 30 * lt; ride(s.h, 70 - lt * 5, 0, -150 - lt * 16, 0.4, air, 0, { armLx: -170, armRx: -170 }); s.h.setExpr('scared');
        const p = s.h.root.position; E.cam([74, 1.3, -137], [p.x, Math.min(p.y + 2, 60), p.z], { fov: 54, shake: Math.max(0, 0.25 - lt * 0.3), t }); E.overlay.speed = Math.max(0, 0.5 - lt * 0.5);
        const tw = t - W('hard', 9); s.g.position.copy(p).add(V(0, 3, 0)); s.g.material.opacity = tw > 0 ? Math.max(0, Math.sin(clamp(tw / 0.45) * Math.PI)) : 0; s.g.scale.setScalar(10 + 40 * clamp(tw / 0.45)); s.h.root.visible = tw < 0.12; } },

    // ---- so yeah, that's how I got here (callback) ----
    { at: 'back', name: 'back', enter(E, s) { s.h = null; }, update(E, lt, t, s) { coldShot(E, s, 1.4 + lt, { k: 1, expr: lt < 0.6 ? 'unimpressed' : 'smirk', pose: E.A.shrug(t) }); } },
    { at: 'good', name: 'good', enter(E, s) { s.h = null; }, update(E, lt, t, s) { inGlobe(E); s.h = s.h || globeKid(E);
        floatPose(s.h, t, { pose: lt > 0.3 ? { armRx: -150, armRz: 25 } : {} }); s.h.setExpr(lt < 0.25 ? 'smirk' : 'joy');
        E.camMove({ pos: [GC.x + 1.4, GC.y + 1.9, GC.z + 8.2], look: [GC.x, GC.y + 0.9, GC.z], fov: 50 }, { pos: [GC.x + 1.4, GC.y + 1.6, GC.z + 9.3], look: [GC.x, GC.y + 0.6, GC.z], fov: 52 }, lt / 1.9, easeInOut); } },
    // ---- bad news? I'm the new exhibit (pull out through the glass) ----
    { at: 'bad', name: 'reveal', enter(E, s) { inGlobe(E); s.h = globeKid(E); s.al = aliens(E); },
      update(E, lt, t, s) { inGlobe(E); floatPose(s.h, t); s.h.setExpr(lt < 0.25 ? 'joy' : lt < 0.9 ? 'shocked' : 'unimpressed');
        const k = clamp(lt / 1.15); E.camMove({ pos: [GC.x + 1.4, GC.y + 1.6, GC.z + 9.3], look: [GC.x, GC.y + 0.6, GC.z], fov: 52 }, { pos: [GC.x + 4.0, 8.4, GC.z + 27.5], look: [GC.x + 0.8, 12.0, GC.z], fov: 54 }, k, easeInOut);
        const out = E.camera.position.distanceTo(GC) > MOON.GLOBE_R; E.overlay.flash = Math.max(0, 0.35 - Math.abs(E.camera.position.distanceTo(GC) - MOON.GLOBE_R) * 0.12);
        E.points[0].intensity = out ? 0 : 60; E.points[1].intensity = out ? 0 : 70;
        animAliens(E, s.al, t, lt > 0.8 ? 1 : 0); } },
    // ---- "Mommy, look! It does tricks!" ----
    { at: 'alien', name: 'alien', enter(E, s) { inGlobe(E); s.h = globeKid(E); s.al = aliens(E);
        s.al.mom.root.position.set(ZOO.x - 0.9, 0, ZOO.z + 16.0); s.al.mom.root.rotation.y = faceTo(-0.9, 16.0, -2.3, 7.4);
        s.al.rest[2].root.position.set(ZOO.x - 5.6, 0, ZOO.z + 19.5); s.al.rest[2].root.rotation.y = faceTo(-5.6, 19.5, -2.3, 7.4); },
      update(E, lt, t, s) { inGlobe(E); E.points[1].intensity = 30; floatPose(s.h, t); s.h.setExpr('unimpressed');
        animAliens(E, s.al, t, 1, true); E.talk(s.al.kid, 'alien', t, 'joy');
        E.points[0].position.set(ZOO.x - 2, 6, ZOO.z + 10); E.points[0].color.set('#7fe6ff'); E.points[0].intensity = 40;
        E.camMove({ pos: [ZOO.x - 2.3, 4.3, ZOO.z + 7.4], look: [ZOO.x - 2.3, 3.1, ZOO.z + 15], fov: 58 }, { pos: [ZOO.x - 2.4, 4.1, ZOO.z + 8.3], look: [ZOO.x - 2.5, 3.2, ZOO.z + 15], fov: 54 }, lt / 1.5, easeOut); } },
    // ---- Huss! Huss! Huss! (a pogo flip for the crowd) ----
    { at: 'chant', name: 'trick', enter(E, s) { inGlobe(E); s.h = globeKid(E); s.al = aliens(E); },
      update(E, lt, t, s) { inGlobe(E); E.points[0].intensity = 35; E.points[1].intensity = 40;
        const f = clamp((lt - 0.02) / 0.85), rx = -Math.PI * 2 * easeInOut(f);
        spinAbout(s.h, V(GC.x, GC.y + 0.2 + Math.sin(f * Math.PI) * 1.2, GC.z), rx, 0, 0); setComp(s.h.pogo, 0);
        s.h.apply(Object.assign(pogoPose(1), f > 0.85 ? { armRx: -160, armRz: 20 } : {}, { legLx: -20, legRx: -20 })); s.h.setExpr(f < 0.85 ? 'huss' : 'joy');
        animAliens(E, s.al, t, 1); E.cam([GC.x + 2.0, 8.4, GC.z + 28.5], [GC.x + 0.4, 12.6, GC.z], { fov: 54 }); } },
    // ---- the souvenir photo ----
    { at: 'chant@end', offset: 0.02, name: 'photo', noCaption: true, enter(E, s) { inGlobe(E); s.h = globeKid(E); s.al = aliens(E); },
      update(E, lt, t, s) { inGlobe(E); E.points[0].intensity = 35; E.points[1].intensity = 40; const tf = S('chant') + 1.0;
        spinAbout(s.h, V(GC.x, GC.y + 0.2, GC.z), 0, -0.15, 0.08); setComp(s.h.pogo, 0); s.h.apply(Object.assign(pogoPose(1), { armRx: -160, armRz: 20, legLx: -20, legRx: -20 })); s.h.setExpr('joy');
        animAliens(E, s.al, tf, 1, false, true); E.cam([GC.x + 2.0, 8.4, GC.z + 28.5], [GC.x + 0.4, 12.6, GC.z], { fov: 54 });
        E.overlay.flash = Math.max(0, 1 - lt / 0.22); E.overlay.photo = clamp((lt - 0.08) / 0.55); E.overlay.photoDev = clamp((lt - 0.15) / 1.1); E.overlay.photoText = 'BEST FIELD TRIP EVER!'; E.overlay.photoCy = 0.45; } },
  ];

  // ---------------- the zoo crowd ----------------
  function aliens(E) { const Z = ZOO;
    const mk = (i, x, z, o = {}) => { const a = kid(E, ALIEN(i, o), Z.x + x, Z.z + z, faceTo(Z.x + x, Z.z + z, Z.x, Z.z), false); antennae(a, o.ant || '#ffe14a'); return a; };
    const kid1 = mk(0, -3.2, 13.6, { scale: 0.78, headScale: 1.35, shirt: '#ffd54a' }), mom = mk(2, 1.2, 15.2, { scale: 1.15, shirt: '#ff4f9a', ant: '#3dffd8' });
    const rest = [mk(1, -10, 10.5, { scale: 1.0 }), mk(3, 10.6, 9.4, { scale: 1.05, ant: '#ff6bd5' }), mk(4, -7.6, 18.4, { scale: 0.85 }), mk(1, 6.4, 19.6, { scale: 0.95, shirt: '#3f7bff' })];
    const cams = [mom, rest[1], rest[3]].map((a) => { const c = aCam(); E.add(c); return { a, c }; });
    return { kid: kid1, mom, rest, cams }; }
  function animAliens(E, al, t, on = 1, talkKid = false, still = false) {
    const k = al.kid; k.apply(talkKid ? Object.assign(E.A.point(t), { bob: Math.abs(Math.sin(t * 9)) * 0.4 }) : E.A.cheer(t)); if (!talkKid) k.setExpr('joy'); k.root.position.y = still ? 0.3 : Math.abs(Math.sin(t * 8)) * 0.5 * on;
    al.rest.forEach((a, i) => { a.apply(i % 2 ? E.A.cheer(t, i) : E.A.idle(t, i)); a.setExpr(['wow', 'joy', 'happy', 'laugh'][i % 4]); });
    al.cams.forEach(({ a, c }, i) => { a.apply({ armRx: -100, armLx: -100, armRz: -12, armLz: 12, headX: -4 }); a.setExpr('happy');
      a.root.updateMatrixWorld(true); const hp = V(0.0, 0.9 * a.root.scale.y, 0).add(E.headPos(a, -1.25)); const fw = E.facing(a); c.position.copy(hp).addScaledVector(fw, 1.1 * a.root.scale.x); c.rotation.set(0, a.root.rotation.y, 0);
      const ph = (t * 1.3 + i * 0.37) % 1; c.userData.flash.material.opacity = on && ph < 0.07 ? 1 : 0; });
  }

  // world tick after every shot update (sky follows the camera)
  shots.forEach((s) => { const u = s.update; s.update = (E, lt, t, sh) => { u(E, lt, t, sh); M.tick(E, t); }; });
  return shots;
}

// ======================= SOUND CUES =======================
export const cues = [
  { at: 0, music: 'space' }, { at: 0, sfx: 'whoosh', db: -4 }, { at: 'cold@end', offset: 0.06, sfx: 'scratch' }, { at: 'cold@end', offset: 0.06, music: 'stop' },
  { at: 'wonder@end', offset: -0.14, sfx: 'rewind' },
  { at: 'hook', music: 'main' }, { at: 'hook', sfx: 'rocket', offset: 0.05 }, { at: 'hook@6', sfx: 'rocket', db: -4 },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'boing', offset: 0.1 }, { at: 'except1', sfx: 'boing', offset: 0.52, db: -3 },
  { at: 'mom', music: 'main' }, { at: 'mom@6', sfx: 'whoosh', offset: -0.25 }, { at: 'mom@6', sfx: 'sputter', offset: 0.15, db: -6 },
  { at: 'gave@4', sfx: 'pop', offset: 0.12 }, { at: 'gave@4', sfx: 'sparkle', offset: 0.15 },
  { at: 'pogo', music: 'stop' }, { at: 'pogo@2', sfx: 'trombone', offset: 0.05 },
  { at: 'ava', music: 'main' }, { at: 'ava', sfx: 'rocket', db: -6 }, { at: 'ava@4', sfx: 'plops' },
  { at: 'leo', sfx: 'whoosh' }, { at: 'leo@4', sfx: 'splash', offset: 0.3 },
  { at: 'dog@2', sfx: 'woof', offset: 0.05 }, { at: 'dog@8', sfx: 'ding' },
  { at: 'bully', sfx: 'chatter_s', db: -6 }, { at: 'bully@7', sfx: 'rocket', offset: 0.05 },
  { at: 'every', sfx: 'rocket' }, { at: 'every@6', music: 'bouncy' },
  { at: 'every@6', sfx: 'boing', offset: 0.1 }, { at: 'every@6', sfx: 'boing', offset: 0.76 },
  { at: 'late@2', sfx: 'boing', offset: 0.25 }, { at: 'late@3', sfx: 'impact', db: -6 }, { at: 'late@4', sfx: 'impact', db: -6 }, { at: 'late@5', sfx: 'impact', db: -3 }, { at: 'late@5', sfx: 'bell', offset: 0.1 },
  { at: 'attend', music: 'duck' }, { at: 'attend@2', sfx: 'crickets', offset: 0.35 },
  { at: 'still', sfx: 'boing', offset: 0.2, db: -8 }, { at: 'still@1', sfx: 'laugh', offset: 0.1 },
  { at: 'trip', music: 'main' }, { at: 'trip@4', sfx: 'cheer' },
  { at: 'trip@6', music: 'zoo' }, { at: 'trip@6', sfx: 'whoosh' },
  { at: 'count', music: 'tension' }, { at: 'count@5', sfx: 'beep' }, { at: 'count@6', sfx: 'beep' }, { at: 'count@7', sfx: 'beep_hi' },
  { at: 'nothing', music: 'stop' }, { at: 'nothing', sfx: 'sputter' }, { at: 'nothing', sfx: 'crickets', offset: 0.35 },
  { at: 'fuel', music: 'duck' }, { at: 'fuel@6', sfx: 'lowbatt' },
  { at: 'teacher', sfx: 'trombone', offset: 0.75, db: -3 }, { at: 'teacher@2', sfx: 'aww', offset: 0.15 },
  { at: 'looked', music: 'stop' }, { at: 'looked@3', sfx: 'whoosh', offset: -0.05, db: -6 }, { at: 'looked@5', sfx: 'boom_soft' },
  { at: 'legs', music: 'hero' }, { at: 'legs@4', sfx: 'charge' },
  { at: 'bounce', sfx: 'boing' }, { at: 'bounce', sfx: 'whoosh', offset: 0.05 }, { at: 'bounce@2', sfx: 'boing2' }, { at: 'bounce@2', sfx: 'whoosh' }, { at: 'bounce@4', sfx: 'boing3' }, { at: 'bounce@4', sfx: 'whoosh' },
  { at: 'hard', sfx: 'whoosh', offset: -0.05 }, { at: 'hard', sfx: 'impact', offset: 0.33, db: -4 }, { at: 'hard', sfx: 'charge', offset: 0.4 },
  { at: 'hard@6', sfx: 'boing_big' }, { at: 'hard@6', sfx: 'boom_soft' }, { at: 'hard@9', sfx: 'ding', offset: 0.05 },
  { at: 'back', music: 'space' },
  { at: 'bad', music: 'stop' }, { at: 'bad', sfx: 'whoosh', offset: 0.3 }, { at: 'exhibit', music: 'zoo' }, { at: 'exhibit', sfx: 'shutter', offset: 0.15, db: -4 }, { at: 'exhibit@3', sfx: 'shutter', offset: 0.1, db: -6 },
  { at: 'alien@4', sfx: 'shutter', offset: 0.2, db: -6 },
  { at: 'chant', music: 'end' }, { at: 'chant', sfx: 'boing', offset: 0.02, db: -6 }, { at: 'chant@2', sfx: 'cheer', offset: 0.15, db: -3 },
  { at: 'chant@end', offset: 0.02, sfx: 'shutter' },
];
