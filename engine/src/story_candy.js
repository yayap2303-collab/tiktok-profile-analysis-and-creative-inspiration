// "In this town, every house is made of candy. Except mine." (Candy Town)
// New world, no hero ending: the rain melts the candy town, the broccoli house survives, everyone moves in...
// and by morning they have eaten it. Ends on a deadpan meme zoom, not a puff.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, labelTex, canvasTex, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { candyWorld, CANDY, cookieTex, stinkTex, lollipopTree, toothbrush, headMirror } from './world_candy.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const DAD = { name: 'dad', skin: '#f2c7a5', shirt: '#ffffff', sleeves: '#ffffff', style: 'chef', pants: '#3a4a6b', shoes: '#222222', hair: 'short', hairColor: '#5a3a22', face: { glasses: true, mustache: true }, scale: 1.14 };
const ZOE = { name: 'zoe', skin: '#c98d62', shirt: '#ff5fa2', style: 'plain', pants: '#7d3cff', hair: 'bun', hairColor: '#2b1a12', shoes: '#ffffff' };
const LIAM = { name: 'liam', skin: '#e8b48c', shirt: '#4fd1c5', style: 'stripes', stripe: '#ffffff', pants: '#2c3e50', hair: 'short', hairColor: '#a0522d', shoes: '#1d1d1d' };
const BULLY = { name: 'bully', skin: '#f5d0b5', shirt: '#7d3cff', style: 'hoodie', pants: '#1d1d24', hair: 'spiky', hairColor: '#e2b04a', face: { shades: true }, shoes: '#ffffff' };
const WEATHER = { name: 'weather', skin: '#e8b48c', shirt: '#2c3e66', style: 'suit', tie: '#ff3b5c', pants: '#2c3e66', hair: 'short', hairColor: '#d8d8d8', face: { mustache: true }, shoes: '#1d1d1d', scale: 1.12 };
const SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'], SH = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const TOWN = (i, o = {}) => Object.assign({ name: 'town' + i, skin: SK[i % 6], shirt: SH[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'cardigan'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [1, 0.86, 1.08, 0.92, 1.12][i % 5] }, o);

export const captionStyle = { mode: 'chunk', hi: '#FF7AD9', hiBy: { B: '#FFB020', D: '#7CFF6B', W: '#6FD3FF' }, y: 0.64, size: 80, max: 3, maxChars: 15 };

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start;
  const C = candyWorld(E);
  const H = C.houses, B = C.broc, HP = CANDY.HUSS;
  E.scene.updateMatrixWorld(true);

  // ---------------- world state (every shot sets all of it: render workers start mid-film) ----------------
  const biteTex = cookieTex(1, -1), plainTex = cookieTex(0);
  const world = ({ melt = 0, zoe = 0, door = 0, bite = 0, eaten = false, lights = 0, open = 0 } = {}) => {
    for (const [k, h] of Object.entries(H)) { if (k === 'zoe') { h.userData.dissolve(zoe); h.userData.melt(melt); } else h.userData.melt(melt); }
    C.trees.forEach((t, i) => { const s = clamp(melt * 1.3 - (i % 3) * 0.1); t.rotation.z = (i % 2 ? 1 : -1) * s * 0.5; t.userData.disc.scale.setScalar(Math.max(0.05, 1 - s * 0.7)); t.scale.y = 1 - s * 0.45; });
    const ld = H.liam.userData; ld.doorPivot.rotation.x = door * Math.PI / 2; ld.door.scale.set(1 + door * 0.15, 1 - door * 0.25, 1);
    const want = bite ? biteTex : plainTex; if (ld.door.material.map !== want) { ld.door.material.map = want; ld.door.material.needsUpdate = true; }
    B.userData.eaten(eaten); B.userData.lights(lights); B.userData.door.rotation.y = -open * 1.9;
  };
  const sunny = (E, x = 0, z = 0) => { E.setEnv('candy'); C.setStorm(false); E.rainK = 0; E.focus(x, 0, z); };
  const stormy = (E, k = 1, x = 0, z = 0) => { E.setEnv('candy-rain'); C.setStorm(true); E.rainK = k; E.rainCenter = null; E.focus(x, 0, z); };
  const morning = (E, x = HP.x, z = HP.z) => { E.setEnv('candy-morning'); C.setStorm(false); E.rainK = 0; E.focus(x, 0, z); };
  const studio = (E) => { E.setEnv('studio'); C.setStorm(false); E.rainK = 0; const p = CANDY.STUDIO; E.focus(p.x, 0, p.z); };
  const night = (E) => { E.setEnv('candy-night'); C.setStorm(false); E.rainK = 0; const p = CANDY.ROOM; E.focus(p.x, 0, p.z); };

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz) => E.human(o, x, z, faceTo(x, z, tx, tz));
  const kid = (x, z, tx = 0, tz = 0) => P(KID, x, z, tx, tz);
  const prop = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o; };
  const handR = (h, o, y = -1.85) => prop(o, h.armR, 0, y, 0.1);
  const handL = (h, o, y = -1.85) => prop(o, h.armL, 0, y, 0.1);
  const dad = (x, z, tx, tz, brush = 'shoulder') => { const d = P(DAD, x, z, tx, tz); headMirror(d); if (brush) { const b = toothbrush(0.62); handR(d, b, -1.6); b.rotation.x = Math.PI; d.brush = b; } return d; };
  const glintTex = canvasTex(128, 128, (x) => { x.fillStyle = '#ffffff'; x.translate(64, 64); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(0, -60); x.lineTo(7, 0); x.lineTo(0, 60); x.lineTo(-7, 0); x.fill(); } });
  const glint = (s = 1.4) => { const g = new T.Sprite(new T.SpriteMaterial({ map: glintTex, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); g.scale.set(s, s, 1); return E.add(g); };
  const drops = (E, t0, p, n = 6, col = '#9fd3ff') => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.05, V(p.x, p.y, p.z), V(Math.cos(i * 2.4) * 0.3, -1, Math.sin(i * 2.4) * 0.3), { size: 0.12, life: 0.5, spread: 1.4, rise: -1.2, color: col, opacity: 0.9 }); };
  const steam = (E, t0, p, n = 4, o = {}) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.09, V(p.x + Math.sin(i * 3) * 0.6, p.y, p.z + Math.cos(i * 3) * 0.6), V(0, 1, 0), Object.assign({ size: 1.2, life: 1.4, spread: 1.6, rise: 1.6, color: '#ffffff', opacity: 0.55 }, o)); };
  const fork = () => { const g = new T.Group(); const h = mesh(rbox(0.16, 1.5, 0.08, 0.04), mat('#cfd6de', { roughness: 0.25, metalness: 0.7 })); h.position.y = -0.4; g.add(h);
    for (let i = 0; i < 4; i++) { const tn = mesh(box(0.05, 0.5, 0.05), mat('#cfd6de', { roughness: 0.25, metalness: 0.7 })); tn.position.set(-0.12 + i * 0.08, 0.55, 0); g.add(tn); } return g; };
  const napkin = (h) => { const n = mesh(new T.ConeGeometry(0.62, 1.0, 3), mat('#ffffff')); n.rotation.set(Math.PI, 0, 0); n.scale.z = 0.12; n.position.set(0, 1.25, 0.56); h.body.add(n); return n; };
  const miniBroc = (s = 1) => { const g = new T.Group(); const st = mesh(cyl(0.16, 0.22, 0.7, 10), mat('#a6d46c')); st.position.y = 0.35; g.add(st);
    for (const [x, y, z, r] of [[0, 0.85, 0, 0.36], [0.26, 0.75, 0.1, 0.28], [-0.24, 0.74, -0.08, 0.3], [0.05, 0.8, -0.26, 0.26]]) { const f = mesh(sphere(r, 12, 10), mat('#2f7d32')); f.position.set(x, y, z); g.add(f); }
    g.scale.setScalar(s); return g; };
  const towel = (h) => { const t = mesh(rbox(2.3, 1.1, 1.5, 0.3), mat('#ffffff', { roughness: 1 })); t.position.set(0, 1.55, 0); h.body.add(t); const hd = mesh(rbox(1.5, 0.5, 1.4, 0.2), mat('#ffffff', { roughness: 1 })); hd.position.y = 0.95; h.headMesh.add(hd); return t; };
  const pinch = { armRx: -150, armRz: -22, headX: 6 };
  const crossed = { armLx: -60, armRx: -60, armLz: 38, armRz: -38 };
  // windows of the broccoli house in world space (a = +0.62 is the z<0 one)
  const winW = (a) => ({ p: V(HP.x + Math.cos(a) * 4.45, 6.6, HP.z - Math.sin(a) * 4.45), n: V(Math.cos(a), 0, -Math.sin(a)) });
  const lean = (o, w, side = 0, dy = 0) => { const h = E.human(o, 0, 0, Math.atan2(w.n.x, w.n.z)); const s = h.root.scale.x, tan = V(-w.n.z, 0, w.n.x);
    h.root.position.copy(w.p).addScaledVector(w.n, 0.2).addScaledVector(tan, side).add(V(0, dy - 4.62 * s + 0.1, 0)); return h; };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 64, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));

  // ---------------- shots ----------------
  const shots = [
    // ---- In this town, every house is made of candy (drone down the street) ----
    { at: 0, name: 'hook', enter(E, s) { sunny(E, 0, 10); world(); s.w = [kid(-2.6, 30, -2.6, -20), E.human(TOWN(1), 2.4, 4, 2.4, 40), E.human(TOWN(2), -2.0, 12, -2, 40)]; s.w[1].root.rotation.y = 0; s.w[2].root.rotation.y = 0; },
      update(E, lt, t, s) { s.w[0].root.position.z = 30 - lt * 3.2; s.w[0].apply(E.A.walk(t)); s.w[1].root.position.z = 4 + lt * 3; s.w[1].apply(E.A.walk(t, 1)); s.w[2].root.position.z = 12 + lt * 3; s.w[2].apply(E.A.walk(t, 2));
        s.w.forEach((h, i) => h.setExpr(['neutral', 'happy', 'joy'][i]));
        E.camMove({ pos: [10, 52, 74], look: [0, 4, 2], fov: 52 }, { pos: [3.5, 15, 44], look: [-1, 6, 8], fov: 52 }, lt / 2.0, easeInOut); } },
    // ---- Gumdrop roofs (a kid bouncing on one) ----
    { at: 'roofs', name: 'roofs', enter(E, s) { sunny(E, -14, 20); world(); s.k = E.human(TOWN(3, { scale: 0.9 }), -14, 20, Math.PI / 2); s.r = H.h0.userData.roofG; },
      update(E, lt, t, s) { const ph = (lt * 1.9) % 1, air = Math.sin(ph * Math.PI) * 4.2, land = ph < 0.1 || ph > 0.92 ? 1 : 0;
        s.k.root.position.set(-14, 12.4 + air - 0.3 * land, 20); s.k.apply(Object.assign(E.A.cheer(t), { legLx: -20 * (1 - land), legRx: 20 * (1 - land) })); s.k.setExpr('joy');
        const sq = 1 - 0.16 * Math.max(0, Math.sin(clamp(((lt * 1.9 + 0.08) % 1) / 0.18) * Math.PI)); s.r.scale.set(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
        E.cam([-1.5, 11, 33], [-14, 12.5, 20], { fov: 50 }); },
      leave(E, s) { s.r.scale.set(1, 1, 1); } },
    // ---- Lollipop trees (one gets licked) ----
    { at: 'trees', name: 'trees', enter(E, s) { sunny(E, -4, 12); world(); s.tr = E.add(lollipopTree('#ff5fa2', '#ffffff', 3.0, 1.5)); s.tr.position.set(-3.2, 0, 12.6); s.tr.userData.disc.rotation.y = Math.PI / 2;
        s.k = E.human(TOWN(4, { scale: 0.85 }), -1.4, 12.6, -Math.PI / 2); },
      update(E, lt, t, s) { const lk = Math.max(0, Math.sin(t * 7)); s.k.apply({ lean: 12 + lk * 6, headX: 8, armLx: -40, armRx: -40, armLz: 20, armRz: -20 }); s.k.setExpr(lk > 0.5 ? 'joy' : 'happy');
        C.trees.forEach((tr, i) => { tr.userData.disc.rotation.z = t * (i % 2 ? 0.6 : -0.6); });
        E.camMove({ pos: [7.5, 2.0, 21], look: [-3, 5.2, 10], fov: 56 }, { pos: [6.2, 2.3, 19.4], look: [-3, 5.2, 10], fov: 56 }, lt / 1.0, easeOut); },
      leave(E, s) { C.trees.forEach((tr) => { tr.userData.disc.rotation.z = 0; }); } },
    // ---- Even the fire hydrants pour hot chocolate ----
    { at: 'hydrant', name: 'hydrant', enter(E, s) { const hp = CANDY.HYDRANT; sunny(E, hp.x, hp.z); world(); s.k = E.human(TOWN(5, { scale: 0.9 }), hp.x - 3.3, hp.z + 0.9, Math.PI / 2 - 0.55);
        const mug = new T.Group(); const cu = mesh(cyl(0.42, 0.36, 0.8, 16), mat('#ff5fa2', { roughness: 0.4 })); mug.add(cu); const hd = mesh(torus(0.26, 0.08, 8, 16), mat('#ff5fa2')); hd.position.x = 0.45; hd.rotation.y = Math.PI / 2; mug.add(hd);
        const cocoa = mesh(cyl(0.36, 0.36, 0.05, 16), mat('#6e3b22', { roughness: 0.2 })); cocoa.position.y = 0.36; mug.add(cocoa); s.mug = handL(s.k, mug, -1.75); s.mug.rotation.x = 75 * Math.PI / 180;
        s.drops = []; for (let i = 0; i < 26; i++) { const d = E.add(mesh(sphere(0.16 + (i % 3) * 0.04, 8, 6), mat('#6e3b22', { roughness: 0.15 }))); s.drops.push(d); } s.st = 0; },
      update(E, lt, t, s) { const hp = CANDY.HYDRANT, noz = V(hp.x - 1.0, 1.15, hp.z);
        s.k.apply({ armLx: -75, armLz: 6, armRx: -20, armRz: 18, headX: 8, lean: 4 }); s.k.setExpr(lt > 0.9 ? 'joy' : 'wow');
        s.k.root.updateMatrixWorld(true); const mp = s.mug.getWorldPosition(V(0, 0, 0));
        s.drops.forEach((d, i) => { const u = ((t * 1.4 + i / s.drops.length) % 1); d.position.set(lerp(noz.x, mp.x, u), noz.y + Math.sin(u * Math.PI) * 1.3 + (mp.y + 0.45 - noz.y) * u, lerp(noz.z, mp.z, u)); });
        if (lt - s.st > 0.25) { s.st = lt; steam(E, t, V(mp.x, mp.y + 0.6, mp.z), 2, { size: 0.5, rise: 1.2, spread: 0.6 }); }
        E.camMove({ pos: [hp.x - 3.4, 3.7, hp.z + 13.0], look: [hp.x - 1.8, 2.5, hp.z + 0.4], fov: 50 }, { pos: [hp.x - 3.2, 3.4, hp.z + 10.8], look: [hp.x - 1.8, 2.4, hp.z + 0.4], fov: 50 }, lt / 1.6, easeOut); } },
    // ---- Except mine (whip pan to the giant broccoli) ----
    { at: 'except', offset: -0.12, name: 'except', enter(E, s) { sunny(E, -8, 0); world(); s.h = kid(-6.9, 1.8, -1.8, 7.4); },
      update(E, lt, t, s) { s.h.apply(E.A.idle(t)); s.h.setExpr('unimpressed'); const k = easeOut(clamp(lt / 0.35));
        const look = V(14, 8, 0).lerp(V(-6.9, 4.25, 1.8), k); E.cam([-1.8, 4.6, 7.4], [look.x, look.y, look.z], { fov: 50 }); E.overlay.whip = Math.max(0, Math.sin(clamp(lt / 0.35) * Math.PI)) * 0.9; } },
    // ---- My house is made of broccoli (pull back: the whole thing) ----
    { at: 'broc', name: 'broc', enter(E, s) { sunny(E, -8, 0); world(); s.h = kid(-6.9, 1.8, -1.8, 7.4); },
      update(E, lt, t, s) { const sad = lt > 0.75; s.h.apply(sad ? { armLz: -10, armRz: 10, headX: 6, bob: -0.05 } : E.A.idle(t)); s.h.setExpr(sad ? 'sad' : 'unimpressed');
        E.camMove({ pos: [-1.8, 4.6, 7.4], look: [-6.9, 4.25, 1.8], fov: 50 }, { pos: [5.5, 6.0, 22.5], look: [-11.0, 11.0, 0.0], fov: 58 }, lt / 1.15, easeInOut); } },
    // ---- Because my dad is a dentist (door opens, toothbrush, sparkle) ----
    { at: 'dentist', name: 'dentist', enter(E, s) { sunny(E, -8, 0); world({ open: 1 }); s.h = kid(-6.4, 2.8, 4, 6); s.d = dad(-7.9, -0.6, 2, 1); s.g = glint(1.6); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 0.5)); s.d.root.position.x = lerp(-9.6, -7.9, k); s.d.apply(Object.assign(E.A.walk(t, 0, k < 1 ? 1 : 0), { armRx: -150, armRz: 8 })); s.d.setExpr(lt > 0.6 ? 'happy' : 'neutral');
        s.h.apply(E.A.idle(t)); s.h.setExpr('unimpressed'); s.h.root.rotation.y = faceTo(-6.4, 2.8, -7.9, -0.6) * 0.6 + 0.4 * Math.PI / 2;
        const tw = t - W('dentist', 4); const hp = E.headPos(s.d, -0.35).add(V(0.85, 0, 0.25)); s.g.position.copy(hp); s.g.material.opacity = tw > 0 ? Math.sin(clamp(tw / 0.45) * Math.PI) : 0; s.g.material.rotation = tw * 3;
        E.cam([0.8, 5.4, 6.8], [-7.6, 4.6, 0.8], { fov: 48 }); } },
    // ---- "Candy... is the enemy." (low angle, push-in) ----
    { at: 'enemy', name: 'enemy', enter(E, s) { sunny(E, -8, 0); world({ open: 1 }); s.d = dad(-8.0, -0.4, 2, 0.6); },
      update(E, lt, t, s) { const pt = t > W('enemy', 1) - 0.15; s.d.apply(pt ? { armRx: -95, armRz: 4, headX: -4, lean: 4 } : { armRx: -150, armRz: 8 }); E.talk(s.d, 'enemy', t, 'angry');
        E.overlay.tint = '#ff1e3c'; E.overlay.tintA = 0.1 + 0.08 * clamp((lt - 0.4) / 0.6); E.overlay.vignette = 0.55;
        E.camMove({ pos: [-3.2, 3.4, 0.6], look: [-8.0, 5.3, -0.4], fov: 44 }, { pos: [-4.4, 4.0, 0.2], look: [-8.0, 5.4, -0.4], fov: 34 }, lt / 1.8, easeIn, { shake: pt ? 0.03 : 0, t }); } },
    // ---- Zoe's roof is cotton candy ----
    { at: 'zoe', name: 'zoe', enter(E, s) { sunny(E, 12, 0); world(); s.z = E.human(ZOE, 11.2, 1.6, -Math.PI / 2 + 0.3); s.z.root.position.y = 11.4; s.c = handR(s.z, mesh(sphere(0.55, 14, 10), mat('#ffb3d9', { roughness: 1, emissive: '#ff9ccc', emissiveIntensity: 0.2 })), -2.0); },
      update(E, lt, t, s) { const bite = Math.max(0, Math.sin(t * 5)); s.z.apply(Object.assign(E.A.sit(), { armRx: -125 - bite * 20, armRz: -18, armLx: -30, headX: -4 })); s.z.setExpr(bite > 0.6 ? 'joy' : 'happy'); s.c.scale.setScalar(1 - (lt / 1.4) * 0.5);
        E.camMove({ pos: [-1.0, 7.0, 14.0], look: [12.3, 11.4, 0.6], fov: 48 }, { pos: [0.2, 7.4, 12.6], look: [12.3, 11.6, 0.6], fov: 48 }, lt / 1.4, easeOut); } },
    // ---- Liam eats his front door for breakfast ----
    { at: 'liam', name: 'liam', enter(E, s) { sunny(E, 4, 18); world(); s.l = P(LIAM, 8.1, 15.6, -8, 18.0); s.cr = []; s.done = false;
        const ch = new T.Group(); const cm = mesh(new T.CylinderGeometry(0.7, 0.7, 0.2, 18, 1, false, 0, Math.PI * 1.1), mat('#d9a35e', { roughness: 0.8 })); cm.rotation.x = Math.PI / 2; ch.add(cm);
        for (const [x, y] of [[0.25, 0.2], [-0.2, 0.35], [0.1, -0.3]]) { const c = mesh(sphere(0.09, 6, 5), mat('#3b2115')); c.position.set(x, y, 0.11); ch.add(c); }
        s.ch = handR(s.l, ch, -1.85); s.ch.visible = false; },
      update(E, lt, t, s) { const tb = W('liam', 4) + 0.08, bit = t >= tb; world({ bite: bit ? 1 : 0 }); s.ch.visible = bit;
        const reach = clamp((t - (tb - 0.45)) / 0.25);
        s.l.apply(bit ? { armRx: -135 + Math.sin(t * 9) * 8, armRz: -28, headX: 6 + Math.sin(t * 14) * 3, armLz: -6 } : { armRx: 25 * reach, armRz: 55 * reach, armLz: -6 });
        s.l.setExpr(bit ? (Math.floor(t * 8) % 2 ? 'talk1' : 'joy') : (reach > 0 ? 'smirk' : 'happy'));
        if (bit && !s.done) { s.done = true; for (let i = 0; i < 12; i++) { const c = E.add(mesh(sphere(0.1 + (i % 3) * 0.05, 6, 5), mat('#c98d4a'))); c.userData = { v: V(-1.2 - Math.random() * 2, 1 + Math.random() * 2.5, Math.random() * 2 - 1.4), t0: t }; s.cr.push(c); } }
        s.cr.forEach((c) => { const d = t - c.userData.t0; c.position.set(8.8 + c.userData.v.x * d, Math.max(0.1, 3.9 + c.userData.v.y * d - 9 * d * d), 18.3 + c.userData.v.z * d); });
        E.cam([-8.0, 4.6, 18.0], [8.2, 3.3, 18.0], { fov: 50 }); } },
    // ---- My house smells like a salad bar (stink lines, noses pinched) ----
    { at: 'smell', name: 'smell', enter(E, s) { sunny(E, -6, 0); world(); s.k = [E.human(TOWN(6), -1.6, -7, 0), E.human(TOWN(7, { scale: 0.9 }), 0.4, -9, 0)];
        s.st = []; const tx = stinkTex(); for (let i = 0; i < 5; i++) { const sp = E.add(new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false }))); sp.scale.set(3, 6, 1); s.st.push(sp); } },
      update(E, lt, t, s) { s.k.forEach((h, i) => { h.root.position.z = (i ? -9 : -7) + lt * 3.4; h.apply(Object.assign(E.A.walk(t, i), pinch)); h.setExpr('unimpressed'); h.root.rotation.y = -0.3 * Math.sin(lt * 2); });
        s.st.forEach((sp, i) => { const u = (lt * 0.55 + i / 5) % 1; sp.position.set(HP.x + 3.0 + (i % 3) * 1.4, 8 + u * 12, HP.z - 4 + i * 2.2); sp.material.opacity = Math.sin(u * Math.PI) * 0.95; sp.material.rotation = Math.sin(t * 2 + i) * 0.15; });
        E.cam([4.2, 5.0, -12.5], [-9.5, 8.5, -0.5], { fov: 54 }); } },
    // ---- "Hey Huss! Nice salad!" ----
    { at: 'bully', name: 'bully', enter(E, s) { sunny(E, -1, 5); world(); s.h = kid(-4.0, 4.0, 2.0, 5.2); s.b = P(BULLY, 2.0, 5.2, -4.0, 4.0); s.f = [P(TOWN(8), 4.2, 3.4, -4.0, 4.0), P(TOWN(9, { scale: 0.9 }), 3.9, 7.8, -4.0, 4.0)]; },
      update(E, lt, t, s) { s.h.apply(E.A.idle(t)); s.h.setExpr('unimpressed'); s.b.apply(E.A.laughPoint(t)); E.talk(s.b, 'bully', t, 'laugh');
        s.f.forEach((f, i) => { f.apply(E.A.laughPoint(t, i + 1)); f.setExpr('laugh'); });
        E.cam([-7.4, 6.3, 1.6], [2.0, 4.4, 5.6], { fov: 50 }); } },
    // ---- On my birthday, nobody came ----
    { at: 'bday', name: 'bday', enter(E, s) { sunny(E, -3, 0); world(); party(E, s); s.d = null; },
      update(E, lt, t, s) { s.h.apply(Object.assign(E.A.sit(), { armLx: -60, armRx: -60, headX: 8, bob: -0.95 })); s.h.setExpr('sad'); bob(s, t);
        E.camMove({ pos: [-2.8, 7.4, 13.5], look: [-2.8, 3.4, -2.4], fov: 50 }, { pos: [-2.8, 6.8, 11.6], look: [-2.8, 3.4, -2.6], fov: 50 }, lt / 2.0, easeOut); } },
    // ---- Dad made a broccoli cake (and blows a sad party horn) ----
    { at: 'cake', name: 'cake', enter(E, s) { sunny(E, -3, 0); world(); party(E, s); s.d = dad(-6.6, -3.0, -2.8, -3.6, null);
        s.cake = E.add(new T.Group()); const pl = mesh(cyl(0.9, 0.8, 0.12, 20), mat('#ffffff')); s.cake.add(pl); const br = miniBroc(1.3); br.position.y = 0.06; s.cake.add(br);
        const cd = mesh(cyl(0.05, 0.05, 0.6, 8), mat('#ff5fa2')); cd.position.set(0, 1.55, 0); s.cake.add(cd); s.fl = mesh(sphere(0.1, 8, 6), basic('#ffd54a')); s.fl.scale.y = 1.6; s.fl.position.set(0, 1.95, 0); s.cake.add(s.fl);
        s.horn = new T.Group(); const hn = mesh(cyl(0.05, 0.16, 1, 10), mat('#4fd1c5')); hn.rotation.x = Math.PI / 2; hn.position.z = 0.5; s.horn.add(hn); s.dhead = s.d.headMesh; prop(s.horn, s.d.headMesh, 0, -0.32, 0.6); s.horn.scale.set(1, 1, 0.01); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 0.6)); s.d.root.position.x = lerp(-6.6, -4.4, k); s.d.root.position.z = -3.0;
        s.d.apply(Object.assign(k < 1 ? E.A.walk(t) : {}, { armLx: -80 * (1 - clamp((lt - 0.7) / 0.3)), armRx: -80 * (1 - clamp((lt - 0.7) / 0.3)) })); s.d.setExpr('happy');
        const hold = lt < 0.7; s.cake.position.set(hold ? s.d.root.position.x + 1.0 : -2.8, hold ? 3.3 : 2.62, hold ? -3.0 : -2.7);
        const hb = clamp((t - W('cake', 3) - 0.2) / 0.5); s.horn.scale.set(1, 1, Math.max(0.01, Math.sin(hb * Math.PI) * 1.2)); s.horn.rotation.x = hb * 0.6; s.d.root.rotation.y = faceTo(-4.4, -3, -2.8, -3.6) * (hb > 0 ? 0.5 : 1);
        s.fl.scale.set(1 + Math.sin(t * 30) * 0.15, 1.6, 1);
        s.h.apply(Object.assign(E.A.sit(), { armLx: -60, armRx: -60, bob: -0.95 })); s.h.setExpr(lt > 0.6 ? 'unimpressed' : 'sad'); bob(s, t);
        E.cam([-1.4, 5.6, 4.4], [-3.0, 3.6, -3.4], { fov: 46 }); } },
    // ---- Then the weatherman said three words (TV studio) ----
    { at: 'then', name: 'then', enter(E, s) { studio(E); world(); C.weather('sun'); const p = CANDY.STUDIO; s.w = E.human(WEATHER, p.x - 4.6, p.z - 2.6, 0.5); },
      update(E, lt, t, s) { const p = CANDY.STUDIO; s.w.apply(Object.assign(E.A.talk(t), { armRx: -80, armRz: 30, headY: -12 })); s.w.setExpr(lt < 0.8 ? 'happy' : 'smirk');
        lbl('● LIVE', 0.17, 0.075, { size: 44, bg: '#ff3b5c', stroke: 0, align: 'center' }); lbl('CANDY NEWS 7', 0.5, 0.075, { size: 44, color: '#ff3b8a', bg: '#ffffff', stroke: 0 });
        E.camMove({ pos: [p.x - 3.0, 7.0, p.z + 16], look: [p.x - 2.0, 7.2, p.z - 5], fov: 50 }, { pos: [p.x - 3.2, 6.8, p.z + 13.5], look: [p.x - 2.2, 7.0, p.z - 5], fov: 50 }, lt / 1.6, easeInOut); } },
    // ---- "Rain. All. Week." (three snap zooms, thunder) ----
    { at: 'rain', offset: -0.05, name: 'rain', enter(E, s) { studio(E); world(); C.weather('rain'); const p = CANDY.STUDIO; s.w = E.human(WEATHER, p.x - 4.6, p.z - 2.6, 0.25); },
      update(E, lt, t, s) { const p = CANDY.STUDIO, w = [W('rain', 0), W('rain', 1), W('rain', 2)]; const step = t >= w[2] ? 3 : t >= w[1] ? 2 : t >= w[0] - 0.02 ? 1 : 0;
        s.w.apply({ armRx: -20, armLx: -20, armRz: 10, armLz: -10, headX: -3 }); E.talk(s.w, 'rain', t, step < 3 ? 'determined' : 'scared');
        const hp = E.headPos(s.w); const fov = [40, 30, 21, 13][step];
        const sinceStep = t - (step ? w[step - 1] : 0); const punch = step ? Math.max(0, 1 - sinceStep / 0.12) * 3 : 0;
        E.cam([hp.x + 1.8, hp.y + 0.2, hp.z + 13], [hp.x, hp.y - 0.1, hp.z], { fov: fov + punch, shake: step === 3 ? 0.05 : 0, t });
        if (step === 3) { const f = t - w[2]; E.overlay.flash = Math.max(0, 0.75 - f * 3) * (Math.floor(f * 20) % 2 ? 1 : 0.4); E.overlay.flashColor = '#eaf2ff'; }
        E.overlay.vignette = 0.3 + step * 0.1;
        lbl('● LIVE', 0.17, 0.075, { size: 44, bg: '#ff3b5c', stroke: 0 }); } },
    // ---- In a candy town, rain is basically lava ----
    { at: 'lava', name: 'lava', enter(E, s) { stormy(E, 1, 0, 14); world({ melt: 0.06 }); s.r = [0, 1, 2, 3, 4].map((i) => { const h = E.human(TOWN(10 + i), -3 + i * 1.5, 4 - i * 2.2, 0); const np = mesh(rbox(1.6, 0.08, 1.2, 0.03), mat('#f4f1e8')); np.position.y = 1.35; h.headMesh.add(np); return h; }); s.st = 0; },
      update(E, lt, t, s) { world({ melt: 0.06 + lt * 0.05 }); s.r.forEach((h, i) => { h.root.position.z = 4 - i * 2.2 + lt * 9; h.apply(Object.assign(E.A.run(t, i * 0.3), { armLx: -165, armRx: -165, armLz: -12, armRz: 12 })); h.setExpr(i % 2 ? 'scared' : 'shocked'); });
        if (lt - s.st > 0.15) { s.st = lt; const keys = ['h0', 'h1', 'zoe', 'liam', 'h2'], k = keys[Math.floor(lt * 20) % 5], hh = H[k]; steam(E, t, V(hh.position.x, 12, hh.position.z), 2, { size: 1.8, spread: 3, rise: 2.2, opacity: 0.6 }); }
        E.cam([2.8, 3.4, 34], [0, 5.5, 6], { fov: 52, shake: 0.02, t }); } },
    // ---- The cotton candy went first ----
    { at: 'melt1', name: 'melt1', enter(E, s) { stormy(E, 1, 10, 0); s.z = E.human(ZOE, 7.4, 2.4, -Math.PI / 2); },
      update(E, lt, t, s) { const k = clamp(lt / 1.15); world({ melt: 0.12, zoe: easeIn(k) }); s.z.apply({ armLx: -120, armRx: -120, armLz: 32, armRz: -32, headX: -6, bob: Math.sin(t * 20) * 0.03 }); s.z.setExpr(k > 0.3 ? 'shocked' : 'scared');
        E.cam([-0.8, 7.2, 9.6], [12, 7.4, 0], { fov: 54 }); } },
    // ---- Then the cookie doors got soggy ----
    { at: 'melt2', name: 'melt2', enter(E, s) { stormy(E, 1, 4, 18); s.l = P(LIAM, 7.4, 15.4, -6.2, 18.4); s.dd = 0; },
      update(E, lt, t, s) { const k = clamp((lt - 0.15) / 1.0); world({ melt: 0.2, zoe: 1, bite: 1, door: easeIn(k) }); s.l.apply(k < 0.85 ? { armLx: -150, armRx: -150, armLz: 22, armRz: -22, headX: -4 } : E.A.facepalm()); s.l.setExpr(k < 1 ? 'shocked' : 'sad');
        if (lt - s.dd > 0.14) { s.dd = lt; drops(E, t, V(8.7, 4.6 * (1 - easeIn(k)) + 0.3, 19 + Math.random() * 2), 3, '#c98d4a'); }
        E.cam([-6.2, 4.0, 18.4], [8.2, 2.6, 18.6], { fov: 48 }); } },
    // ---- By Friday, the whole town was soup (aerial) ----
    { at: 'soup', name: 'soup', enter(E, s) { stormy(E, 1, 0, 6); world({ melt: 1, zoe: 1, door: 1, bite: 1 }); E.rainCenter = V(0, 0, 6);
        s.f = [[14, -20], [-14, 20], [14, 40], [1.5, -8], [14, 20]].map(([x, z], i) => { const g = E.add(new T.Group()); g.position.set(x + 2, 0.35, z + 2); const r = mesh(torus(1.4, 0.55, 12, 24), mat(['#ff5fa2', '#ffd54a', '#4fd1c5', '#a66bff', '#ff8a3d'][i], { roughness: 0.35 })); r.rotation.x = Math.PI / 2; g.add(r);
          const h = E.human(TOWN(20 + i, { scale: 0.8 }), 0, 0, i * 1.3); g.add(h.root); h.root.position.set(0, -0.2, 0); h.apply(Object.assign(E.A.sit(), { armLz: -40, armRz: 40 })); h.setExpr(['unimpressed', 'sad', 'shocked', 'unimpressed', 'sad'][i]); return g; }); },
      update(E, lt, t, s) { s.f.forEach((g, i) => { g.position.y = 0.35 + Math.sin(t * 2 + i) * 0.08; g.rotation.y = t * 0.2 * (i % 2 ? 1 : -1); });
        E.camMove({ pos: [30, 60, 52], look: [0, 0, 4], fov: 50 }, { pos: [18, 54, 58], look: [-2, 0, 4], fov: 50 }, lt / 1.6, easeInOut); } },
    // ---- Except one house (hero shot, lightning) ----
    { at: 'except2', name: 'except2', enter(E, s) { stormy(E, 1, -8, 0); world({ melt: 1, zoe: 1, door: 1, bite: 1 }); },
      update(E, lt, t, s) { const f = lt; E.overlay.flash = f < 0.5 ? Math.max(0, 0.7 - f * 2.5) * (Math.floor(f * 22) % 2 ? 1 : 0.3) : 0; E.overlay.flashColor = '#eaf2ff';
        E.camMove({ pos: [1.5, 1.4, 13.5], look: [-13, 14, -0.5], fov: 60 }, { pos: [0.6, 1.6, 12.2], look: [-13, 14.5, -0.5], fov: 58 }, lt / 1.2, easeOut); } },
    // ---- Turns out, broccoli doesn't melt (Huss smug in the doorway) ----
    { at: 'why', name: 'why', enter(E, s) { stormy(E, 1, -8, 0); world({ melt: 1, zoe: 1, door: 1, bite: 1, open: 1 }); s.h = kid(-8.6, 0.2, 0, -2.6); s.g = glint(1.2); s.dd = 0; },
      update(E, lt, t, s) { s.h.apply(Object.assign({}, crossed, { headX: -4, lean: -3 })); s.h.setExpr(lt > 0.4 ? 'smirk' : 'unimpressed');
        if (lt - s.dd > 0.12) { s.dd = lt; drops(E, t, V(-6.4 + Math.random() * 1.5, 0.3, -2.5 + Math.random() * 3), 3); }
        const tw = t - W('why', 3); s.g.position.copy(E.headPos(s.h, 0.55)).add(V(0.7, 0, -0.6)); s.g.material.opacity = tw > 0 ? Math.sin(clamp(tw / 0.4) * Math.PI) : 0;
        E.cam([-2.8, 5.0, -4.6], [-8.6, 4.3, 0.3], { fov: 46 }); } },
    // ---- "Told you." ----
    { at: 'told', name: 'told', enter(E, s) { stormy(E, 0.9, -8, 0); world({ melt: 1, zoe: 1, door: 1, bite: 1, open: 1 }); s.h = kid(-8.3, 1.4, 2, 1); s.d = dad(-8.8, -1.3, 2, 0); s.g = glint(1.3); },
      update(E, lt, t, s) { s.h.apply(crossed); s.h.setExpr('smirk'); s.d.apply({ armRx: -150, armRz: 8, armLz: -6 }); E.talk(s.d, 'told', t, 'smirk');
        const tw = t - W('told', 1) - 0.1; s.g.position.copy(E.headPos(s.d, -0.4)).add(V(0.9, 0, 0.3)); s.g.material.opacity = tw > 0 ? Math.sin(clamp(tw / 0.4) * Math.PI) : 0;
        E.cam([-3.4, 5.8, 3.4], [-8.6, 5.6, -0.4], { fov: 44 }); } },
    // ---- Now everyone lives at my house (packed) ----
    { at: 'now', name: 'now', enter(E, s) { stormy(E, 0.35, -10, 0); world({ melt: 1, zoe: 1, door: 1, bite: 1, open: 1 }); s.c = crowd(E); },
      update(E, lt, t, s) { animCrowd(E, s.c, t); E.camMove({ pos: [15, 9.5, 19], look: [-12, 12.5, 0], fov: 54 }, { pos: [13, 9.8, 17], look: [-12, 12.5, 0], fov: 54 }, lt / 1.4, easeOut); } },
    // ---- All forty-seven of them (counter) ----
    { at: 'all', name: 'all', enter(E, s) { stormy(E, 0.35, -10, 0); world({ melt: 1, zoe: 1, door: 1, bite: 1, open: 1 }); s.c = crowd(E); },
      update(E, lt, t, s) { animCrowd(E, s.c, t); const k = easeInOut(clamp(lt / 1.2)); E.camMove({ pos: [7.0, 5.5, -15.0], look: [-11.0, 8.0, -1.0], fov: 56 }, { pos: [5.0, 21.0, -15.5], look: [-13.0, 15.0, 0.0], fov: 56 }, k, (x) => x);
        const n = Math.min(47, Math.floor(1 + 46 * easeIn(clamp(lt / 1.0)))); lbl(String(n), 0.5, 0.2, { size: 150 + (n === 47 ? 20 : 0), color: '#7CFF6B', stroke: 14 }); } },
    // ---- Even him. / "Nice house." (Huss and the bully share a window) ----
    { at: 'even', name: 'even', enter(E, s) { stormy(E, 0.35, -10, 3); world({ melt: 1, zoe: 1, door: 1, bite: 1, open: 1 }); win2(E, s); },
      update(E, lt, t, s) { s.h.apply({ armLx: -80, armRx: -80, lean: 10 }); s.h.setExpr('unimpressed'); s.b.apply({ armLx: -80, armRx: -80, lean: 10, headY: -25 }); s.b.setExpr('unimpressed');
        if (Math.floor(lt * 6) !== s.dl) { s.dl = Math.floor(lt * 6); drops(E, t, E.headPos(s.b, -0.8), 2); } camWin(E, lt); } },
    { at: 'nice', name: 'nice', enter(E, s) { stormy(E, 0.35, -10, 3); world({ melt: 1, zoe: 1, door: 1, bite: 1, open: 1 }); win2(E, s); },
      update(E, lt, t, s) { s.h.apply({ armLx: -80, armRx: -80, lean: 10, headY: 22 }); s.h.setExpr('unimpressed'); s.b.apply({ armLx: -80, armRx: -80, lean: 10, headY: 18, headZ: -6 }); E.talk(s.b, 'nice', t, 'happy'); camWin(E, 0.5 + lt * 0.4); } },
    // ---- But on the first night, everyone got hungry (inside, dark) ----
    { at: 'hungry', name: 'hungry', enter(E, s) { night(E); world({ melt: 1, zoe: 1, door: 1, bite: 1 }); room(E, s, false); },
      update(E, lt, t, s) { const wake = t > W('hungry', 6); s.sl.forEach((h, i) => { h.setExpr(wake && i % 2 === 0 ? 'wow' : 'neutral'); h.apply({ armLz: -6, armRz: 6, headY: wake ? Math.sin(i) * 25 : 0 }); });
        s.h.setExpr(wake ? 'shocked' : 'unimpressed'); s.h.apply(Object.assign(E.A.sit(), { headY: wake ? -20 : 0 }));
        const p = CANDY.ROOM; E.camMove({ pos: [p.x + 1.5, 6.2, p.z + 10.5], look: [p.x, 1.2, p.z - 2], fov: 52 }, { pos: [p.x + 1.2, 5.6, p.z + 9.0], look: [p.x, 1.4, p.z - 2], fov: 52 }, lt / 2.0, easeOut); } },
    // ---- Really hungry (they all sit up and stare at the walls) ----
    { at: 'really', name: 'really', enter(E, s) { night(E); world({ melt: 1, zoe: 1, door: 1, bite: 1 }); room(E, s, true); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 0.6)); s.sl.forEach((h, i) => { h.apply(Object.assign(E.A.sit(), { bob: -0.95, headY: (i % 2 ? 1 : -1) * 40 * k, headX: -10 * k, lean: 10 * k })); h.setExpr(k > 0.5 ? (i % 3 === 0 ? 'huss' : i % 3 === 1 ? 'smirk' : 'wow') : 'neutral'); });
        s.h.apply(Object.assign(E.A.sit(), { headY: 30 * Math.sin(t * 3) })); s.h.setExpr('scared');
        const p = CANDY.ROOM; E.cam([p.x + 2.6, 4.6, p.z + 6.4], [p.x - 1.5, 3.2, p.z - 3.5], { fov: 50 - lt * 6 }); E.overlay.vignette = 0.5; } },
    // ---- (black: crunching) ----
    { at: 'really@end', offset: 0.18, name: 'chomp', noCaption: true, enter(E, s) { night(E); }, update(E, lt, t, s) { E.overlay.tint = '#000000'; E.overlay.tintA = 1; } },
    // ---- By morning, I didn't have a house ----
    { at: 'morning', offset: -0.05, name: 'morning', enter(E, s) { morning(E); world({ melt: 1, zoe: 1, door: 1, bite: 1, eaten: true }); s.h = kid(HP.x + 1.0, HP.z + 0.6, 6, 4); s.h.root.position.y = 1.65; s.fb = handR(s.h, miniBroc(0.55), -1.95);
        s.n = full(E); },
      update(E, lt, t, s) { s.h.apply({ armRx: -60, armRz: 6 }); s.h.setExpr('unimpressed'); s.n.forEach((h, i) => h.apply({ armLz: -30, armRz: 30, bob: Math.sin(t * 2 + i) * 0.03 }));
        E.camMove({ pos: [-1.5, 7.2, 14.5], look: [-12, 2.6, 0.5], fov: 52 }, { pos: [-2.4, 6.6, 12.8], look: [-12, 2.8, 0.5], fov: 50 }, lt / 1.4, easeOut); } },
    // ---- "Don't worry, son. I'll grow a bigger one." ----
    { at: 'grow', name: 'grow', enter(E, s) { morning(E); world({ melt: 1, zoe: 1, door: 1, bite: 1, eaten: true }); s.d = dad(-8.4, 1.6, -2.0, 9.0, null); s.h = kid(HP.x + 1.0, HP.z + 0.6, -8.4, 1.6); s.h.root.position.y = 1.65; handR(s.h, miniBroc(0.55), -1.95);
        s.can = handL(s.d, (() => { const g = new T.Group(); const b = mesh(rbox(0.9, 0.7, 0.6, 0.15), mat('#4fd1c5')); g.add(b); const sp = mesh(cyl(0.06, 0.1, 0.8, 8), mat('#4fd1c5')); sp.rotation.z = 1.0; sp.position.set(0.6, 0.2, 0); g.add(sp); return g; })(), -1.9);
        s.sp = E.add(miniBroc(0.32)); s.sp.position.set(-8.2, 0, 3.9);
        const B0 = V(-19.5, 0, -4.2), RV = V(0.64, 0, -0.77);
        s.c = [-4.2, -2.6, -1.1, 1.2, 2.7, 4.2].map((k, i) => { const h = P(TOWN(30 + i), B0.x + RV.x * k, B0.z + RV.z * k, -2.0, 9.0); napkin(h); handR(h, fork(), -1.9); return h; }); },
      update(E, lt, t, s) { s.d.apply({ lean: 18, bob: -0.6, armLx: -70, armLz: -6, armRz: 6, headX: 10 }); E.talk(s.d, 'grow', t, 'happy');
        s.h.apply({ armRx: -60, armRz: 6 }); s.h.setExpr('unimpressed');
        const up = t > L('grow').end - 0.05; s.c.forEach((h, i) => { h.apply(up ? Object.assign(E.A.cheer(t, i), { armLx: -40 }) : { armRx: -120, armRz: 8, bob: Math.sin(t * 6 + i) * 0.05 }); h.setExpr(up ? 'joy' : 'smirk'); });
        s.d.root.updateMatrixWorld(true); const cp = s.can.getWorldPosition(V(0, 0, 0));
        if (Math.floor(lt * 6) !== s.dr) { s.dr = Math.floor(lt * 6); drops(E, t, V(cp.x - 0.3, cp.y, cp.z + 0.3), 2, '#7fd0ff'); }
        E.camMove({ pos: [0.5, 5.0, 12.5], look: [-10.4, 3.4, 1.8], fov: 52 }, { pos: [-0.3, 4.8, 11.3], look: [-10.4, 3.4, 1.8], fov: 50 }, lt / 2.6, easeOut); } },
    // ---- final: deadpan meme zoom on Huss ----
    { at: 'grow@end', offset: 0.62, name: 'deadpan', noCaption: true, enter(E, s) { morning(E); world({ melt: 1, zoe: 1, door: 1, bite: 1, eaten: true }); s.h = kid(HP.x + 1.0, HP.z + 0.6, 6, 4); s.h.root.position.y = 1.65; handR(s.h, miniBroc(0.55), -1.95); },
      update(E, lt, t, s) { s.h.apply({ armRx: -60, armRz: 6 }); s.h.setExpr('unimpressed'); s.h.root.rotation.y = faceTo(HP.x + 1, HP.z + 0.6, 0, 3);
        const hp = E.headPos(s.h); const z = easeOut(clamp(lt / 0.18)); E.cam([hp.x + 6.2, hp.y + 0.2, hp.z + 2.4], [hp.x, hp.y - 0.05, hp.z], { fov: lerp(40, 17, z), shake: lt < 0.2 ? 0.04 : 0, t }); E.overlay.vignette = 0.4; } },
  ];

  // ---------------- set pieces ----------------
  function party(E, s) {
    const tab = E.add(new T.Group()); tab.position.set(-2.8, 0, 0);
    const top = mesh(rbox(3.4, 0.3, 9.0, 0.1), mat('#ffffff')); top.position.y = 2.4; tab.add(top);
    const cloth = mesh(rbox(3.6, 0.9, 9.2, 0.1), mat('#ff9ccc')); cloth.position.y = 2.05; tab.add(cloth);
    for (const [x, z] of [[-1.4, -4], [1.4, -4], [-1.4, 4], [1.4, 4]]) { const l = mesh(box(0.25, 2.3, 0.25), mat('#d9d9d9')); l.position.set(x, 1.15, z); tab.add(l); }
    const ch = (x, z, ry) => { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; const seat = mesh(rbox(1.5, 0.22, 1.5, 0.08), mat('#4fd1c5')); seat.position.y = 1.05; c.add(seat);
      const back = mesh(rbox(1.5, 1.8, 0.2, 0.08), mat('#4fd1c5')); back.position.set(0, 2.0, -0.7); c.add(back); for (const [lx, lz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const l = mesh(box(0.14, 1.0, 0.14), mat('#2b8f86')); l.position.set(lx, 0.5, lz); c.add(l); } return c; };
    const B = ['#ff5fa2', '#ffd54a', '#6fb6ff', '#a66bff', '#7ee081', '#ff8a3d'];
    let bi = 0;
    for (const z of [-1.8, 0.6, 3.0]) for (const sd of [-1, 1]) { const c = ch(-2.8 + sd * 2.6, z, sd < 0 ? Math.PI / 2 : -Math.PI / 2); E.add(c);
      const bl = E.add(new T.Group()); bl.position.set(-2.8 + sd * 3.2, 0, z - 0.4); const b = mesh(sphere(0.7, 16, 12), mat(B[bi++ % 6], { roughness: 0.3 })); b.scale.y = 1.15; b.position.y = 6.2; bl.add(b);
      const str = mesh(cyl(0.02, 0.02, 4.4, 4), mat('#ffffff')); str.position.y = 3.6; bl.add(str); (s.bal = s.bal || []).push(bl); }
    const hc = ch(-2.8, -5.0, 0); E.add(hc); s.h = kid(-2.8, -4.6, -2.8, 0); s.h.root.position.z = -4.9;
    const hat = mesh(cone(0.5, 1.2, 16), mat('#ff5fa2')); hat.position.y = 1.6; s.h.headMesh.add(hat); const pp = mesh(sphere(0.16, 8, 6), mat('#ffd54a')); pp.position.y = 2.25; s.h.headMesh.add(pp);
    const ban = E.add(new T.Mesh(new T.PlaneGeometry(8, 1.5), new T.MeshBasicMaterial({ map: labelTex('HAPPY BIRTHDAY HUSS!', { w: 1024, h: 192, bg: '#ffd54a', fg: '#ff3b8a', radius: 24 }) }))); ban.position.set(-2.8, 7.0, -7.0);
    for (const sd of [-1, 1]) { const p = E.add(mesh(cyl(0.12, 0.12, 7.6, 8), mat('#ffffff'))); p.position.set(-2.8 + sd * 4.1, 3.8, -7.05); }
  }
  function bob(s, t) { (s.bal || []).forEach((b, i) => { b.rotation.z = Math.sin(t * 1.3 + i) * 0.06; b.rotation.x = Math.cos(t * 1.1 + i) * 0.05; }); }

  // the packed broccoli house
  function crowd(E) {
    const c = { win: [], door: [], roof: [], lawn: [] }; let i = 0;
    for (const a of [0.62, -0.62]) { const w = winW(a); c.win.push(lean(TOWN(i++), w, -0.55), lean(TOWN(i++, { scale: 0.85 }), w, 0.6, -0.2)); }
    for (const z of [-1.0, 0.0, 1.0]) { const h = E.human(TOWN(i++, { scale: 0.95 }), -8.7, z, Math.PI / 2); c.door.push(h); }
    const top = [[-14, -2.5], [-12.2, 1.8], [-15.8, 1.2], [-13.2, 4.2], [-11.8, -4.2], [-16.2, -3.0]];
    top.forEach(([x, z], k) => { const h = E.human(TOWN(i++, { scale: 0.9 }), x, z, Math.PI / 2 + (k - 2) * 0.3); h.root.position.y = 21.8 + (k % 2) * 0.6; c.roof.push(h); });
    for (const [x, z] of [[-5.5, -5.5], [-4.2, 5.8], [-6.2, 7.4], [-3.0, -3.2], [-6.4, -8.0]]) { const h = E.human(TOWN(i++), x, z, faceTo(x, z, 6, 0)); c.lawn.push(h); }
    const tent = E.add(mesh(cone(2.4, 3.0, 4), mat('#ff8a3d'))); tent.position.set(-4.6, 1.5, -9.5); tent.rotation.y = Math.PI / 4;
    return c;
  }
  function animCrowd(E, c, t) {
    c.win.forEach((h, k) => { h.apply(Object.assign(E.A.wave(t, k), { lean: 18 })); h.setExpr(['happy', 'joy', 'talk1', 'happy'][k % 4]); });
    c.door.forEach((h, k) => { h.apply({ armLz: -4 + Math.sin(t * 3 + k) * 6, armRz: 4, bob: Math.sin(t * 4 + k) * 0.05, turn: Math.sin(t * 2 + k) * 10 }); h.setExpr(['smirk', 'unimpressed', 'happy'][k]); });
    c.roof.forEach((h, k) => { h.apply(Object.assign(E.A.sit(), { bob: -0.95, armLz: -20, armRz: 20 })); h.setExpr(['happy', 'joy', 'neutral', 'happy', 'joy', 'wow'][k]); });
    c.lawn.forEach((h, k) => { h.apply(k % 2 ? E.A.talk(t, k) : E.A.idle(t, k)); h.setExpr(['talk2', 'happy', 'neutral', 'joy', 'smirk'][k]); });
  }
  function win2(E, s) { const w = winW(-0.62); s.h = lean(KID, w, -0.62, -0.1); s.b = lean(BULLY, w, 0.66, -0.05); towel(s.b); s.dl = -1; s.w = w; }
  function camWin(E, k) { const w = winW(-0.62); const p = w.p.clone().addScaledVector(w.n, 6.4).add(V(0, 0.5, 0)); p.z += 0.4 - k * 0.6; E.cam([p.x, p.y, p.z], [w.p.x + 0.4, w.p.y - 0.3, w.p.z], { fov: 44 }); }

  // inside, at night: sleeping bags on the floor
  function room(E, s, up) {
    const p = CANDY.ROOM; s.sl = [];
    const spots = [[-5.2, -3.8], [-1.8, -4.6], [1.8, -4.4], [5.2, -3.6], [-6.4, -0.4], [6.4, -0.2], [-3.6, 2.6], [3.8, 2.8], [-7.0, -6.8], [0, -7.6], [7.0, -6.6]];
    spots.forEach(([x, z], i) => { const h = E.human(TOWN(40 + i, { scale: 0.9 }), p.x + x, p.z + z, up ? faceTo(x, z, 0, 0) : 0);
      if (!up) { h.root.rotation.set(-Math.PI / 2, 0, 0); h.root.position.y = 0.55; } s.sl.push(h);
      if (!up) { const bag = E.add(mesh(rbox(2.0, 0.9, 4.2, 0.4), mat(SH[i % 8], { roughness: 0.9 }))); bag.position.set(p.x + x, 0.5, p.z + z - 1.7); } });
    s.h = kid(p.x, p.z + 3.4, p.x, p.z + 9); s.h.root.rotation.y = 0;
    const mL = E.points[0]; mL.position.set(p.x + 1, 9, p.z - 9); mL.color.set('#9fb4ff'); mL.intensity = 50; mL.distance = 40;
    const lamp2 = E.points[1]; lamp2.position.set(p.x - 4, 4, p.z + 6); lamp2.color.set('#ffcf8a'); lamp2.intensity = up ? 18 : 10; lamp2.distance = 22;
  }
  // morning: the neighbours, lying around full
  function full(E) {
    const out = []; const spots = [[-8.0, -4.4, 0.4], [-6.6, 5.0, 2.2], [-9.4, 8.2, -1.0], [-5.0, -1.0, 1.4], [-10.5, -8.2, 0.8], [-4.4, 9.4, -0.6], [-7.6, 11.2, 2.6]];
    spots.forEach(([x, z, ry], i) => { const h = E.human(TOWN(50 + i), x, z, ry); h.root.rotation.set(-Math.PI / 2, ry, 0, 'YXZ'); h.root.position.y = 0.55; h.body.scale.set(1.35, 1, 1.5); h.setExpr(['joy', 'laugh', 'happy', 'joy', 'smirk', 'happy', 'joy'][i]); out.push(h); });
    return out;
  }

  // world tick after every shot update (sky follows the camera, rain falls)
  shots.forEach((s) => { const u = s.update; s.update = (E, lt, t, sh) => { u(E, lt, t, sh); C.tick(E, t); }; });
  return shots;
}

// ======================= SOUND CUES =======================
export const cues = [
  { at: 0, music: 'candy' }, { at: 0, sfx: 'sparkle', db: -4 },
  { at: 'roofs', sfx: 'boing', offset: 0.05, db: -7 }, { at: 'roofs@1', sfx: 'boing2', offset: 0.12, db: -7 },
  { at: 'trees', sfx: 'pop' }, { at: 'trees@1', sfx: 'slurp', offset: 0.1, db: -4 },
  { at: 'hydrant@4', sfx: 'splash', db: -6 }, { at: 'hydrant@6', sfx: 'slurp', offset: 0.1 },
  { at: 'except', music: 'stop' }, { at: 'except', sfx: 'whoosh', offset: -0.12 },
  { at: 'broc@5', sfx: 'kazoo', offset: 0.15 },
  { at: 'dentist', sfx: 'door', db: -8 }, { at: 'dentist@4', sfx: 'ding', offset: 0.05 }, { at: 'dentist@4', sfx: 'sparkle', offset: 0.05 },
  { at: 'enemy', sfx: 'dundun', offset: -0.05, db: -6 },
  { at: 'zoe', music: 'candy' }, { at: 'zoe@3', sfx: 'pop', offset: 0.1 },
  { at: 'liam@4', sfx: 'crunch', offset: 0.08 }, { at: 'liam@6', sfx: 'crunch', offset: 0.05, db: -3 },
  { at: 'smell@4', sfx: 'whoosh', db: -4 },
  { at: 'bully', music: 'duck' }, { at: 'bully@3', sfx: 'laugh', offset: 0.05 },
  { at: 'bday', music: 'sad' }, { at: 'bday@3', sfx: 'crickets', offset: 0.1 },
  { at: 'cake@3', sfx: 'horn', offset: 0.22 },
  { at: 'then', music: 'stop' }, { at: 'then', sfx: 'news', offset: -0.05 },
  { at: 'rain', sfx: 'whoosh', db: -6 }, { at: 'rain@1', sfx: 'whoosh', db: -4 }, { at: 'rain@2', sfx: 'thunder' },
  { at: 'lava', music: 'storm' }, { at: 'lava', sfx: 'rain' }, { at: 'lava', sfx: 'panic', offset: 0.25 }, { at: 'lava@6', sfx: 'sizzle', db: 6 },
  { at: 'melt1@3', sfx: 'sizzle', db: 4 }, { at: 'melt1@4', sfx: 'gasp' },
  { at: 'melt2', sfx: 'rain', db: -2 }, { at: 'melt2@5', sfx: 'splat', offset: 0.2 },
  { at: 'soup', sfx: 'plops' }, { at: 'soup@5', sfx: 'splash', offset: 0.1 },
  { at: 'except2', music: 'hero' }, { at: 'except2', sfx: 'thunder', db: -3 }, { at: 'except2', sfx: 'rain', db: -4 },
  { at: 'why@3', sfx: 'sparkle' }, { at: 'told@1', sfx: 'ding', offset: 0.15 },
  { at: 'now', music: 'cozy' }, { at: 'now', sfx: 'chatter' },
  { at: 'all', sfx: 'pop', offset: 0.2 }, { at: 'all@3', sfx: 'ding', offset: 0.1, db: -4 },
  { at: 'even', sfx: 'drip' },
  { at: 'hungry', music: 'hungry' }, { at: 'hungry@6', sfx: 'growl', offset: 0.05 }, { at: 'really', sfx: 'growl2', offset: 0.25 },
  { at: 'really@end', offset: 0.16, music: 'stop' }, { at: 'really@end', offset: 0.2, sfx: 'munch' },
  { at: 'morning', sfx: 'birds' },
  { at: 'grow@end', offset: 0.0, sfx: 'yay' }, { at: 'grow@end', offset: 0.6, music: 'end' }, { at: 'grow@end', offset: 0.62, sfx: 'impact', db: -6 },
];
