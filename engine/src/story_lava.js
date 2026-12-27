// "In this town, the floor turns into LAVA every day at 3 PM... and I can't jump." (Jumpton, a volcano island)
// Lessons applied from the references: a cold open that shows the rule happening, a fast list of absurd locals (the
// lamp-post guy, the Mayor in his chair, the 91-year-old trampoline grandma, the piano mailman), a 'days without'
// counter that resets, game-UI cards and meters, a bully nickname (Floor Boy) that flips, the weakness that saves
// the town, and a Part 2 cliffhanger at a tiny door on the volcano instead of a big finish.
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, labelTex, canvasTex, texMat, clamp, lerp, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';
import { lavaWorld, JT, HOUSES, roofPos, doorBase, volY, bus, piano, trampoline } from './world_lava.js';
import { glowTex } from './world_whisper.js';

const HUSS = { name: 'huss', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const SIS = { name: 'sis', skin: '#f2c7a5', shirt: '#ff5fa2', style: 'plain', pants: '#3a4a6b', hair: 'bun', hairColor: '#7a4a2a', shoes: '#ffffff', scale: 0.72 };
const BOUNCE = { name: 'bounce', skin: '#c98d62', shirt: '#2f6fd6', style: 'plain', text: 'JUMP', textColor: '#ffd54a', pants: '#1d1d24', hair: 'spiky', hairColor: '#1d1d1d', shoes: '#ff3b5c', hat: 'cap', capColor: '#ff3b5c', scale: 1.0 };
const GRAN = { name: 'gran', skin: '#f5d0b5', shirt: '#ff6b9a', style: 'hoodie', pants: '#7d5ce0', hair: 'bun', hairColor: '#e8e8e8', face: { glasses: true }, shoes: '#ffffff', scale: 0.95 };
const MAYOR = { name: 'mayor', skin: '#e8b48c', shirt: '#2c3e66', style: 'suit', pants: '#2c3e66', hair: 'short', hairColor: '#d8d8d8', hat: 'tophat', face: { mustache: true }, shoes: '#1d1d1d', scale: 1.08 };
const MAIL = { name: 'mail', skin: '#9c6a45', shirt: '#3b7dd8', style: 'plain', text: 'MAIL', textColor: '#ffffff', pants: '#2c3e50', hat: 'cap', capColor: '#3b7dd8', hair: 'short', hairColor: '#1d1d1d', shoes: '#1d1d1d', scale: 1.05 };
const GUY = { name: 'guy', skin: '#f2c7a5', shirt: '#7ee081', style: 'stripes', stripe: '#ffffff', pants: '#5b3a29', hair: 'curly', hairColor: '#a0522d', face: { mustache: true }, shoes: '#ff8a3d', scale: 1.0 };
const SK = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'], SH = ['#ff5fa2', '#4fd1c5', '#ffd54a', '#a66bff', '#ff8a3d', '#6fb6ff', '#7ee081', '#ff6b6b'];
const HAIR = ['short', 'bun', 'curly', 'spiky', 'long', 'short'], HC = ['#2b1a12', '#5a3a22', '#a0522d', '#e2b04a', '#1d1d1d', '#d8d8d8'];
const TOWN = (i, o = {}) => Object.assign({ name: 'town' + i, skin: SK[i % 6], shirt: SH[(i * 3) % 8], style: ['plain', 'stripes', 'hoodie', 'cardigan'][i % 4], stripe: '#ffffff',
  pants: ['#2c3e50', '#3a4a6b', '#5b3a29', '#1d1d24'][i % 4], hair: HAIR[(i * 5) % 6], hairColor: HC[(i * 7) % 6], shoes: ['#ffffff', '#1d1d1d', '#ff5fa2'][i % 3], scale: [0.9, 1.0, 0.96, 1.08, 0.86][i % 5] }, o);
const KID = (i) => TOWN(i + 3, { scale: [0.78, 0.82, 0.86, 0.8, 0.84][i % 5] });

export const captionStyle = { mode: 'chunk', hi: '#ffffff', hiBy: { B: '#FFB020', L: '#ff8fb8', D: '#ff6a3d' }, y: 0.63, size: 94, max: 1, maxChars: 14 };
const CY = '#5ff3ff', GOLD = '#ffd54a', RED = '#ff4d5e', GREEN = '#7CFF6B', ORANGE = '#ff8a1a';

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[Math.min(i, L(id).words.length - 1)].s, S = (id) => L(id).start, EN = (id) => L(id).end;
  const C = lavaWorld(E);
  E.scene.updateMatrixWorld(true);
  const HP = V(-6, 0, 30), BUSP = V(2.5, 0, 34), CLK = V(0, 25, -62.45);
  const DB = doorBase(), DD = V(DB.x - JT.VOLC.x, 0, DB.z - JT.VOLC.z).normalize(), DR = V(DD.z, 0, -DD.x);   // the door, its outward direction and (for a viewer facing it) screen-right

  // ---------------- world state (every shot sets all of it: render workers start mid-film) ----------------
  const reset = () => { C.freeze(null); C.lava({}); C.clock.setTime(2, 30); C.clock.setCount(false); C.door.hinge.rotation.y = 0; C.door.inside.material.color.set('#0b0503'); C.door.leak.forEach((l) => { l.visible = true; }); };
  const env = (name, x, y, z) => { E.setEnv(name); reset(); C.night(name === 'tropic-night'); E.focus(x, y, z); };
  const day = (x = 0, z = 0, y = 0) => env('tropic', x, y, z);
  const hot = (x = 0, z = 0, y = 0) => env('tropic-lava', x, y, z);
  const nite = (x = 0, z = 0, y = 0) => env('tropic-night', x, y, z);

  // ---------------- helpers ----------------
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const P = (o, x, z, tx, tz, y = 0) => { const h = E.human(o, x, z, faceTo(x, z, tx, tz)); h.root.position.y = y; return h; };
  const lbl = (text, x, y, o = {}) => E.overlay.labels.push(Object.assign({ text, x, y, size: 96, color: '#ffffff', bg: null, rot: 0, scale: 1, alpha: 1, align: 'center', stroke: 10, strokeColor: '#1b1b2a' }, o));
  const pop = (t, t0, d = 0.22) => backOut(clamp((t - t0) / d));
  const tag = (t, t0, text, o = {}) => { if (t < t0) return; lbl(text, o.x ?? 0.5, o.y ?? 0.16, Object.assign({ size: 118, scale: pop(t, t0) }, o)); };
  const sys = (t, t0, title, lines, o = {}) => { if (t < t0) return; const ls = lines.filter((l) => t >= l[0]).map((l) => ({ text: l[1], color: l[2] || '#ffffff', glow: !!l[3], scale: 0.85 + 0.15 * pop(t, l[0], 0.16), a: clamp((t - l[0]) / 0.08) }));
    E.overlay.cards.push(Object.assign({ title, lines: ls, x: 0.5, y: 0.19, size: 64, accent: CY, scale: pop(t, t0, 0.24) }, o)); };
  const stamp = (t, t0, text, o = {}) => { if (t < t0) return; const k = clamp((t - t0) / 0.16); lbl(text, o.x ?? 0.5, o.y ?? 0.32, Object.assign({ size: 120, color: '#ffffff', bg: RED, stroke: false, rot: -12, scale: lerp(2.2, 1, easeIn(k)), alpha: k }, o)); };
  const scr = (v) => { E.camera.updateMatrixWorld(); const p = v.clone().project(E.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const arrow = (t, t0, a, b, o = {}) => { if (t < t0) return; const [x1, y1] = scr(a), [x2, y2] = scr(b); const k = clamp((t - t0) / 0.3);
    E.overlay.arrows.push({ x1, y1, x2, y2, k: easeOut(k), color: o.color || GOLD, bend: o.bend ?? 0.18 }); if (k > 0.6 && o.text) lbl(o.text, o.tx ?? (x1 + x2) / 2, o.ty ?? (Math.min(y1, y2) - 0.05), { size: o.size || 84, color: o.color || GOLD, scale: pop(t, t0 + 0.2) }); };
  const meter = (t, k, o = {}) => { const v = clamp(k); E.overlay.meters.push(Object.assign({ x: 0.5, y: 0.1, w: 0.62, h: 40, k: v, title: 'JUMP POWER', value: Math.round(v * 100) + '%', color: v > 0.75 ? GREEN : v > 0.4 ? GOLD : RED, alpha: 1, scale: o.t0 !== undefined ? pop(t, o.t0) : 1 }, o)); };
  const sparkle = (E, t0, p, n = 8, col = '#fff6a8', sz = 0.35) => { for (let i = 0; i < n; i++) E.breath(t0 + i * 0.03, V(p.x, p.y, p.z), V(Math.cos(i * 2.4), 0.6, Math.sin(i * 2.4)), { size: sz, life: 0.7, spread: 2.2, rise: 0.4, color: col, opacity: 0.95, glow: 0.9 }); };
  const splash = (E, t0, p, s = 1, col = '#ff9a26') => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + (i % 3) * 0.3;
      E.breath(t0 + (i % 4) * 0.02, V(p.x, p.y + 0.4, p.z), V(Math.cos(a) * 0.7, 1.5 + (i % 3) * 0.3, Math.sin(a) * 0.7), { size: 0.55 * s, life: 0.85, spread: 3.2 * s, rise: -4.5 * s, color: col, opacity: 0.95, glow: 0.4, n: 1 }); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; E.breath(t0, V(p.x, 0.75, p.z), V(Math.cos(a), 0.05, Math.sin(a)), { size: 0.9 * s, life: 0.7, spread: 2.6 * s, rise: 0, color: '#ffb347', opacity: 0.8, glow: 0.3, n: 1 }); } };
  const dust = (E, t0, p, n = 8, s = 1) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0 + (i % 3) * 0.04, V(p.x, p.y + 0.3, p.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 0.9 * s, life: 1.0, spread: 2.6 * s, rise: 0.5, color: '#e8dcc0', opacity: 0.7, glow: 0, n: 2 }); } };
  const steam = (E, t0, t1, fz, xs) => { for (let tt = t0; tt < t1; tt += 0.14) for (const x of xs) E.breath(tt, V(x, 0.9, fz(tt) - 0.6), V(0, 1, 0), { size: 1.5, life: 1.3, spread: 0.6, rise: 3.2, color: '#a08f88', opacity: 0.4, glow: 0, n: 1 }); };
  const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + h * 4 * u * (1 - u), lerp(a.z, b.z, u));
  const light = (i, p, col, k, dist = 24) => { const pl = E.points[i]; pl.color.set(col); pl.position.copy(p); pl.intensity = k; pl.distance = dist; };
  // reparent a human into a pivot group at its middle so it can flip / lie down; returns the group
  const pivot = (h, cy = 2.6) => { const g = new T.Group(); E.add(g); g.add(h.root); h.root.position.set(0, -cy * h.root.scale.x, 0); h.root.rotation.set(0, 0, 0); g.rotation.order = 'YXZ'; return g; };
  const headband = (h) => { const g = new T.Group(); const b = mesh(rbox(1.52, 0.26, 1.44, 0.1), mat('#e2394c')); g.add(b); for (const s of [-1, 1]) { const tl = mesh(box(0.14, 0.5, 0.06), mat('#e2394c')); tl.position.set(s * 0.18, -0.2, -0.74); tl.rotation.z = s * 0.3; g.add(tl); } g.position.y = 0.9; h.head.add(g); return g; };

  // ---------------- poses ----------------
  const kneel = (t) => ({ legLx: -95, legRx: 10, bob: -0.9, lean: 30, armLx: -80 + Math.sin(t * 12) * 10, armRx: -80 - Math.sin(t * 12) * 10, armLz: 12, armRz: -12, headX: 26 });
  const cannon = { legLx: -135, legRx: -135, armLx: -115, armRx: -115, armLz: 32, armRz: -32, headX: 18, lean: 20 };
  const cross = { armLx: -72, armRx: -72, armLz: 46, armRz: -46, headX: 2 };
  const climbP = (t) => { const s = Math.sin(t * 9); return { armLx: -165 + s * 28, armRx: -165 - s * 28, armLz: -10, armRz: 10, legLx: -30 + s * 30, legRx: -30 - s * 30, lean: 10 }; };
  const hoistP = (t) => { const s = Math.sin(t * 8); return { armLx: -174, armRx: -174, armLz: -14, armRz: 14, legLx: -35 + s * 35, legRx: -35 - s * 35 }; };
  const crouch = { legLx: -62, legRx: -62, bob: -0.62, lean: 18, armLx: -20, armRx: -20, armLz: -24, armRz: 24 };
  const eatP = (t) => { const s = Math.sin(t * 9); return Object.assign(E.A.sit(), { armLx: -120 + s * 45, armRx: -120 - s * 45, armLz: 12, armRz: -12, headX: Math.sin(t * 9) * 6 }); };
  const flail = (t, ph = 0) => { const s = Math.sin((t + ph) * 16); return { armLx: -150 + s * 40, armRx: -150 - s * 40, armLz: -40, armRz: 40, legLx: s * 40, legRx: -s * 40 }; };
  const hop = (h, t, t0, H = 0.17, d = 0.34) => { const u = clamp((t - t0) / d); const pre = t < t0 && t > t0 - 0.3; h.root.position.y = Math.sin(u * Math.PI) * H;
    h.apply(Object.assign(E.A.idle(t), pre ? crouch : u > 0 && u < 1 ? { armLx: -150, armRx: -150, armLz: -20, armRz: 20 } : {})); return u; };
  // the townsfolk on the rooftops (after the bus): who stands where
  const ROOFERS = [[SIS, -15.6, 27], [KID(0), -15.8, 22.5], [KID(1), -15.7, 19.5], [BOUNCE, 15.8, 26], [KID(2), 15.7, 22.5], [TOWN(1), 15.8, 19], [TOWN(2), 15.6, 6], [GRAN, 15.8, 2.5], [TOWN(3), 15.7, -1],
    [TOWN(4), -15.7, 8], [TOWN(5), -15.8, 4], [KID(3), -15.6, 0.5]];
  const roofers = (skip = []) => ROOFERS.filter((r) => !skip.includes(r[0].name)).map(([o, x, z]) => { const h = P(o, x, z, 0, z + (x < 0 ? 2 : -2), JT.ROOF); h.__x = x; h.__z = z; return h; });

  const shots = [
    // ================= COLD OPEN: the clock hits three =================
    { at: 'hook', name: 'hook', enter(E, s) { day(0, -60, 20); },
      update(E, lt, t, s) { const t3 = W('hook', 6) - 0.05; const k = clamp((t - t3) / 0.16); C.clock.setTime(2, 59 + backOut(k));
        if (t >= t3) E.setEnv('tropic-lava');
        const z = easeOut(clamp(lt / 1.6)); E.cam([0, lerp(22.6, 23.4, z), lerp(-36, -40, z)], [0, 25, -62.45], { fov: 40, shake: t > t3 && t < t3 + 0.5 ? 0.35 : 0, t });
        if (t > t3) { E.overlay.zoomPunch = 0.07 * Math.max(0, 1 - (t - t3) / 0.3); tag(t, t3, '3:00 PM', { y: 0.14, color: GOLD, size: 130 }); } } },
    { at: 'hook@7', name: 'flood', enter(E, s) { hot(0, 30); s.t0 = W('hook', 7) - 0.1; s.fz = (tt) => -14 + Math.max(0, tt - s.t0) * 52;
        s.p = [[TOWN(1), V(-3, 0, 22), V(-16, JT.ROOF, 24)], [TOWN(2), V(3, 0, 28), V(16, JT.ROOF, 23)], [KID(0), V(-2, 0, 46), V(-9, 13.85, 42)], [TOWN(3), V(2.5, 0, 52), V(18.5, JT.ROOF, 50)], [KID(1), V(-1, 0, 12), V(-16, JT.ROOF, 7)], [TOWN(4), V(1.5, 0, 6), V(16, JT.ROOF, 4)]]
          .map(([o, a, b]) => { const h = P(o, a.x, a.z, a.x, a.z + 5); return { h, a, b, tj: s.t0 + (a.z + 14) / 52 - 0.5 }; });
        s.g = P(GUY, -7.4, 42, 6, 46, 13.85 - 0.75); steam(E, s.t0, s.t0 + 2.2, s.fz, [-9, -4, 0, 4, 9]); },
      update(E, lt, t, s) { C.lava({ front: s.fz(t) });
        s.p.forEach(({ h, a, b, tj }, i) => { const u = clamp((t - tj) / 0.75); h.root.position.copy(u > 0 ? arc(a, b, 5, easeOut(u)) : a); h.root.rotation.y = u > 0 ? faceTo(a.x, a.z, b.x, b.z) : Math.PI * 0.95;
          h.apply(u > 0 && u < 1 ? flail(t, i) : u >= 1 ? E.A.cheer(t, i) : E.A.idle(t, i)); h.setExpr(u > 0 && u < 1 ? 'shocked' : u >= 1 ? 'happy' : 'neutral'); });
        s.g.apply(Object.assign(E.A.sit(), { legLx: -20, legRx: -30, armRz: 150 + Math.sin(t * 10) * 18 })); s.g.setExpr('happy');
        E.cam([2, 9.5, 64], [0, 5, 18], { fov: 58 }); E.overlay.heat = 0.25; } },
    // ================= See that guy? (yesterday, 2:59) =================
    { at: 'guy', name: 'guy', enter(E, s) { day(0, 10); C.clock.setTime(2, 59); s.g = P(GUY, -0.5, 12, 6, 30); s.tl = W('guy', 9) - 0.1; },
      update(E, lt, t, s) { const l = t > s.tl; s.g.apply(l ? Object.assign(E.A.idle(t), { headX: -18, armLz: -30, armRz: 30 }) : kneel(t)); s.g.setExpr(l ? 'shocked' : 'happy');
        if (l) C.lava({ front: -40 + (t - s.tl) * 30 });
        E.cam([2.6, 2.4, 25], [-0.3, 3.0, 10], { fov: 46 }); E.overlay.desat = 0.3; E.overlay.vignette = 0.42;
        tag(t, S('guy') + 0.1, 'YESTERDAY', { y: 0.1, size: 74, color: '#ffffff' }); arrow(t, W('guy', 1), V(4, 9, 14), V(0.2, 5.6, 12.2), { text: 'THAT GUY', ty: 0.27, color: GOLD });
        tag(t, W('guy', 9), '2:59 PM', { y: 0.36, color: RED, size: 120 }); } },
    // ================= Now he lives on a lamp post =================
    { at: 'post', name: 'post', enter(E, s) { hot(-8.6, 42, 12); s.g = P(GUY, -7.2, 42.6, 6, 47, 13.85 - 0.75); },
      update(E, lt, t, s) { C.lava({ front: 400 }); s.g.apply(Object.assign(E.A.sit(), { legLx: -20, legRx: -30, armRz: 150 + Math.sin(t * 10) * 18 })); s.g.setExpr('happy');
        E.camMove({ pos: [1, 11.0, 57], look: [-8.4, 13.2, 42], fov: 44 }, { pos: [0, 11.6, 55], look: [-8.4, 13.4, 42], fov: 40 }, lt / 1.3, easeOut); E.overlay.heat = 0.2;
        stamp(t, W('post', 5), 'DAY 1,284', { y: 0.2, size: 100 }); } },
    // ================= Our mayor hasn't touched the ground in eleven years =================
    { at: 'mayor', name: 'mayor', enter(E, s) { day(12, -40, 8); s.m = P(MAYOR, 12, -40.3, 12, -20, JT.SEAT - 0.55); },
      update(E, lt, t, s) { const late = t > W('mayor', 6); s.m.apply(Object.assign(E.A.sit(), late ? { armRx: -40, armRz: 150, armLx: -60 } : { armRx: -70 + Math.sin(t * 9) * 10, armLx: -55, headX: 16 })); E.talk(s.m, 'zzz', t, late ? 'smirk' : 'neutral');
        E.camMove({ pos: [4, 7.5, -19], look: [12, 12.6, -40], fov: 50 }, { pos: [6, 9.5, -23], look: [12, 13.4, -40], fov: 44 }, lt / 2.1, easeInOut);
        sys(t, W('mayor', 1), 'THE MAYOR', [[W('mayor', 3), 'GROUND TOUCHED:', '#ffffff'], [W('mayor', 7), '11 YEARS AGO', GOLD, true]], { y: 0.16 }); } },
    // ================= Grandma: five hundred jumps every morning =================
    { at: 'grandma', name: 'grandma', enter(E, s) { day(8, 12, 4); s.g = P(GRAN, 8.4, 12, -4, 30, 1.14); s.t0 = S('grandma') - 0.4; },
      update(E, lt, t, s) { const ph = (t - s.t0) / 0.78, u = ph % 1, n = Math.min(500, 496 + Math.floor(ph)); const y = Math.sin(u * Math.PI);
        s.g.root.position.y = 1.14 + y * 9.5; s.g.apply(Object.assign(E.A.jumpjack(t * 0.75), { bob: 0 })); s.g.setExpr(y > 0.3 ? 'joy' : 'determined');
        E.cam([-4.5, 6.5, 31], [8.4, 7.4, 12], { fov: 52 });
        lbl('JUMPS', 0.5, 0.1, { size: 64, color: '#ffffff' }); lbl(String(n), 0.5, 0.17, { size: 150, color: n >= 500 ? GREEN : GOLD, scale: 1 + 0.12 * Math.max(0, 1 - (ph % 1) / 0.2) }); } },
    // ================= She's ninety-one =================
    { at: 'ninety', name: 'ninety', enter(E, s) { day(8, 12, 8); s.g = P(GRAN, 0, 0, -4, 30); s.pv = pivot(s.g, 2.5); },
      update(E, lt, t, s) { const u = clamp(lt / 0.75); s.pv.position.set(8.4, 12.6 + Math.sin(u * Math.PI) * 0.4, 12); s.pv.rotation.set(-easeInOut(u) * Math.PI * 2, faceTo(8.4, 12, -4, 30), 0);
        s.g.apply(u < 1 ? cannon : Object.assign(E.A.cheer(t), { bob: 0 })); s.g.setExpr(u < 1 ? 'smirk' : 'wink' in {} ? 'smirk' : 'joy');
        E.cam([2.6, 13.4, 21.5], [8.4, 12.8, 12], { fov: 40 });
        stamp(t, W('ninety', 1), 'AGE: 91', { y: 0.24, size: 128, bg: '#7d5ce0' }); } },
    // ================= The mailman delivers everything by trampoline =================
    { at: 'mail', name: 'mail', enter(E, s) { day(8, 30, 4); s.m = P(MAIL, 8.4, 48, 8.4, 20, 1.14); s.t0 = S('mail') - 0.2;
        s.lt = [0, 1, 2].map(() => { const e = mesh(box(0.9, 0.06, 0.6), mat('#ffffff')); E.add(e); return e; }); },
      update(E, lt, t, s) { const hops = [V(8.4, 1.14, 48), V(8.4, 1.14, 30), V(8.4, 1.14, 12)], d = 0.72; const k = (t - s.t0) / d, i = Math.min(1, Math.max(0, Math.floor(k))), u = clamp(k - i);
        if (k < 2) s.m.root.position.copy(arc(hops[i], hops[i + 1], 9, u)); else { const v = ((t - s.t0 - 2 * d) / 0.6) % 1; s.m.root.position.set(8.4, 1.14 + Math.sin(v * Math.PI) * 5, 12); }
        s.m.root.rotation.y = Math.PI; s.m.apply(Object.assign({ armLx: -40, armRx: -150 + Math.sin(t * 8) * 20, armRz: 30, legLx: -20, legRx: 10 })); s.m.setExpr('happy');
        s.lt.forEach((e, j) => { const tj = s.t0 + (j + 0.5) * d, w = clamp((t - tj) / 0.55); const a = arc(hops[Math.min(j, 1)], hops[Math.min(j + 1, 2)], 9, 0.5).add(V(0, 2, 0)), b = V(15.2, 4.2, [22, 2, -14][j]);
          e.visible = w > 0 && w < 1; e.position.copy(arc(a, b, 2, w)); e.rotation.set(w * 8, w * 5, 0); });
        E.cam([-4.5, 7.5, -2], [8.4, 7, 30], { fov: 50 });
        tag(t, W('mail', 1), 'MAILMAN', { y: 0.14, color: CY, size: 96 }); } },
    // ================= Even pianos =================
    { at: 'piano', name: 'piano', enter(E, s) { day(8, 30, 4); s.m = P(MAIL, 8.4, 30, 8.4, 20, 1.14); s.p = piano(); s.p.scale.setScalar(0.9); s.p.position.set(0, 1.5, -1.75); s.p.rotation.y = Math.PI; s.m.body.add(s.p); s.t0 = S('piano') + 0.12; },
      update(E, lt, t, s) { const u = clamp((t - s.t0 + 0.25) / 0.9); const y = u < 0.28 ? lerp(4, 0, u / 0.28) - 0.0 : Math.sin(((u - 0.28) / 0.72) * Math.PI) * 6.5;
        s.m.root.position.set(8.4, 1.14 + Math.max(-0.5, y), 30); s.m.root.rotation.y = -0.15; s.m.apply({ armLx: -30, armRx: -30, armLz: -20, armRz: 20, squash: u > 0.2 && u < 0.36 ? 0.82 : 1 }); s.m.setExpr(u < 0.36 ? 'strain' : 'joy');
        E.cam([-0.5, 6.0, 42], [8.4, 5.8, 30], { fov: 50, shake: u > 0.24 && u < 0.4 ? 0.3 : 0, t });
        tag(t, s.t0 + 0.05, 'BOING!', { y: 0.2, color: GOLD, size: 130, rot: -8 }); } },
    // ================= The only rule =================
    { at: 'rule', name: 'rule', enter(E, s) { day(-14, -50, 6); s.c = V(-14, 9.5, -50); s.d = V(Math.sin(0.55), 0, Math.cos(0.55)); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 2.2)), d = lerp(33, 26.5, k); const p = s.c.clone().addScaledVector(s.d, d);
        E.cam([p.x, p.y + 0.6, p.z], [s.c.x, s.c.y, s.c.z], { fov: 48, shake: t > W('rule', 9) && t < W('rule', 9) + 0.3 ? 0.25 : 0, t });
        if (t > W('rule', 9)) E.overlay.zoomPunch = 0.06 * Math.max(0, 1 - (t - W('rule', 9)) / 0.3); } },
    // ================= Nobody has ever touched the lava (the counter) =================
    { at: 'never', name: 'never', enter(E, s) { day(0, -60, 4); },
      update(E, lt, t, s) { const k = easeOut(clamp(lt / 2.8)); E.cam([0, lerp(6.0, 5.6, k), lerp(-37, -43.5, k)], [0, 5.3, -61.4], { fov: 46 });
        for (const w of [6, 7, 8]) if (t > W('never', w) && t < W('never', w) + 0.25) E.overlay.zoomPunch = 0.05 * (1 - (t - W('never', w)) / 0.25);
        tag(t, W('never', 11), '= 100 YEARS', { y: 0.18, color: GOLD, size: 110 }); } },
    // ================= My name is Huss =================
    { at: 'name', name: 'name', enter(E, s) { day(-10, 27); s.h = P(HUSS, -9, 27, -1, 37); },
      update(E, lt, t, s) { s.h.apply(E.A.wave(t)); s.h.setExpr('happy');
        E.camMove({ pos: [-1.5, 4.8, 37.5], look: [-9.4, 3.9, 26.5], fov: 46 }, { pos: [-2.4, 4.6, 35.8], look: [-9.4, 4.0, 26.5], fov: 44 }, lt / 0.9, easeOut);
        tag(t, W('name', 3), 'HUSS', { y: 0.16, color: ORANGE, size: 150 }); } },
    // ================= The worst jumper in town =================
    { at: 'worst', name: 'worst', enter(E, s) { day(-10, 27); s.h = P(HUSS, -9, 27, -1, 37); s.tj = W('worst', 4); },
      update(E, lt, t, s) { const u = hop(s.h, t, s.tj); s.h.setExpr(t < s.tj - 0.3 ? 'determined' : u > 0 && u < 1 ? 'strain' : t > s.tj ? 'sad' : 'strain');
        E.cam([-2.8, 4.2, 34.6], [-9.2, 3.4, 26.8], { fov: 46 });
        if (t > s.tj - 0.3) meter(t, lerp(0, 0.02, clamp((t - s.tj + 0.3) / 0.4)), { t0: s.tj - 0.3, value: '2%', y: 0.12 }); } },
    // ================= Two inches =================
    { at: 'record', name: 'record', enter(E, s) { day(-9, 27); s.h = P(HUSS, -9, 27, -1, 37); s.tj = W('record', 3) - 0.1; },
      update(E, lt, t, s) { const fr = W('record', 4) - 0.05; const tt = Math.min(t, fr); const u = hop(s.h, tt, s.tj, 0.17, 0.36); s.h.setExpr(t > fr ? 'strain' : u > 0 ? 'strain' : 'determined');
        if (t > fr) { E.overlay.desat = 0.35; s.h.root.position.y = 0.17; }
        E.camMove({ pos: [-3.4, 2.4, 36.3], look: [-8.9, 2.5, 27.2], fov: 42 }, { pos: [-5.2, 0.45, 32.4], look: [-8.9, 0.05, 27.2], fov: 34 }, (t - fr + 0.05) / 0.3, easeInOut);
        if (t > fr) { arrow(t, fr, V(-8.6, 0.02, 27.6), V(-8.6, 0.2, 27.6), { color: GOLD, bend: 0, text: '' }); tag(t, fr, '2 INCHES', { y: 0.22, color: GOLD, size: 140 }); stamp(t, fr + 0.35, 'PERSONAL BEST', { y: 0.33, size: 70, bg: '#3b7dd8' }); } } },
    // ================= My little sister carries me up to the roof =================
    { at: 'carry', name: 'carry', enter(E, s) { day(-14, 20, 5); s.s = P(SIS, -13.9, 19.25, -20, 19.25); s.h = P(HUSS, 0, 0, 0, 1); s.g = pivot(s.h, 2.6); },
      update(E, lt, t, s) { const u = clamp((t - S('carry') - 0.2) / (EN('carry') - S('carry') + 0.1)); const y = easeInOut(u) * (JT.ROOF - 0.4);
        s.s.root.position.set(-13.9, y, 19.25); s.s.apply(hoistP(t)); s.s.setExpr('determined');
        s.g.position.set(-13.9, y + 4.85, 19.25); s.g.rotation.set(-Math.PI / 2, Math.PI, 0); s.h.root.rotation.y = -0.75; s.h.apply(cross); s.h.setExpr('unimpressed');
        E.cam([-2.5, y + 4.2, 31.5], [-14.2, y + 4.4, 19.5], { fov: 50 });
        tag(t, W('carry', 5), 'LITTLE SISTER', { y: 0.14, color: '#ff8fb8', size: 96 }); sys(t, W('carry', 9), 'SISTER', [[W('carry', 9), 'STRENGTH: 9999', GOLD, true]], { y: 0.24, size: 56 }); } },
    // ================= Bounce, the best jumper in school =================
    { at: 'bounce', name: 'bounce', enter(E, s) { day(12, 50, 5); s.b = P(BOUNCE, 8.4, 48, 0, 48, 1.14); s.pv = null; s.t0 = W('bounce', 1) - 0.15; },
      update(E, lt, t, s) { const u = clamp((t - s.t0) / 1.0), a = V(8.4, 1.14, 48), b = V(18.2, JT.ROOF, 50);
        if (u <= 0) { s.b.root.position.y = 1.14 + Math.abs(Math.sin((t - S('bounce')) * 5)) * 2.2; s.b.root.position.x = 8.4; s.b.root.position.z = 48; s.b.root.rotation.set(0, -Math.PI / 2, 0); s.b.apply(E.A.idle(t)); }
        else { s.b.root.position.copy(arc(a, b, 8, u)); s.b.root.rotation.set(0, -Math.PI / 2, u < 1 ? -easeInOut(u) * Math.PI * 2 : 0); s.b.apply(u < 1 ? cannon : cross); }
        s.b.setExpr(u >= 1 ? 'smirk' : 'joy');
        E.cam([-8, 7.4, 73], [12.5, 9.2, 50], { fov: 52 });
        tag(t, W('bounce', 1), 'BOUNCE', { y: 0.14, color: '#ff3b5c', size: 130 }); sys(t, W('bounce', 3), 'BEST JUMPER IN SCHOOL', [[W('bounce', 4), 'JUMP: 50 FT', GREEN, true]], { y: 0.24, size: 54 }); } },
    // ================= Floor Boy! =================
    { at: 'floorboy', name: 'floorboy', enter(E, s) { day(10, 50, 5); s.b = P(BOUNCE, 18.0, 50, 6, 52, JT.ROOF); s.h = P(HUSS, 6, 52.5, 18, 50); },
      update(E, lt, t, s) { s.b.apply(E.A.laughPoint(t)); E.talk(s.b, 'floorboy', t, 'laugh'); s.h.apply(Object.assign(E.A.idle(t), { headX: -22 })); s.h.setExpr('sad');
        E.cam([3.26, 3.6, 54.09], [15, 11.5, 50.5], { fov: 52 }); } },
    // ================= Everyone laughed =================
    { at: 'laughed', name: 'laughed', enter(E, s) { day(14, 50, 8); s.k = [[BOUNCE, 50], [KID(0), 46.5], [KID(1), 53.5], [KID(2), 43.5], [KID(3), 56.5]].map(([o, z], i) => P(o, 18.2 - (i % 2) * 0.6, z, 4, 52, JT.ROOF)); },
      update(E, lt, t, s) { s.k.forEach((h, i) => { h.apply(E.A.laughPoint(t, i * 0.21)); h.setExpr('laugh'); }); E.cam([5.5, 10.5, 66], [18, 13.2, 50.2], { fov: 54 });
        tag(t, S('laughed') + 0.15, 'HA HA HA', { y: 0.16, color: GOLD, size: 110, rot: -6 }); } },
    // ================= So I trained (TRAINING ARC) =================
    { at: 'trained', name: 'trained', enter(E, s) { day(-31, 24); s.h = P(HUSS, -31, 24, -24, 32); headband(s.h); },
      update(E, lt, t, s) { s.h.apply(E.A.pushup(t)); s.h.root.position.y = 0; s.h.setExpr('determined');
        E.cam([-34.3, 2.6, 35.4], [-28.8, 1.5, 26.6], { fov: 44 }); E.overlay.vignette = 0.3;
        stamp(t, S('trained') + 0.05, 'TRAINING ARC', { y: 0.2, size: 110, bg: '#ff8a1a', rot: -6 }); } },
    // ================= Day one: trampoline =================
    { at: 'day1', name: 'day1', enter(E, s) { day(-31, 24); s.h = P(HUSS, -31, 24, -24, 32, 1.14); headband(s.h); s.t = E.add(trampoline()); s.t.position.set(-31, 0, 24); s.tb = W('day1', 2); s.tf = W('day1', 4); dust(E, s.tf + 0.75, V(-40, 0, 32), 8, 1.2); },
      update(E, lt, t, s) { const b = clamp((t - s.tb) / 0.9), f = clamp((t - s.tf) / 0.75);
        if (f > 0) { s.h.root.position.copy(arc(V(-31, 1.14, 24), V(-40.5, 0, 32.5), 6, f)); s.h.root.rotation.set(f * 5, 0.8, f * 3); s.h.apply(flail(t)); s.h.setExpr('shocked'); }
        else { s.h.root.position.set(-31, 1.14 + Math.sin(b * Math.PI) * 4, 24); s.h.root.rotation.set(0, 0.8, 0); s.h.apply(b > 0 && b < 1 ? { armLx: -150, armRx: -150, armLz: -25, armRz: 25 } : E.A.idle(t)); s.h.setExpr(b > 0 ? 'joy' : 'determined'); }
        E.cam([-23.5, 4.6, 33.5], [-32.5, 3.4, 26], { fov: 52, shake: t > s.tf + 0.72 && t < s.tf + 1.0 ? 0.3 : 0, t });
        tag(t, S('day1'), 'DAY 1', { x: 0.28, y: 0.1, size: 96, color: '#ffffff', bg: '#1b1b2a', stroke: false }); } },
    // ================= Day nine: pogo stick =================
    { at: 'day9', name: 'day9', enter(E, s) { day(-31, 24); s.h = P(HUSS, -31, 24, -24, 32); headband(s.h);
        s.p = new T.Group(); const pm = mat('#ff3b5c'); const pole = mesh(cyl(0.12, 0.12, 4.6, 8), pm); pole.position.y = 2.3; s.p.add(pole); const hb = mesh(box(1.8, 0.16, 0.16), mat('#1d1d24')); hb.position.y = 4.5; s.p.add(hb);
        for (let i = 0; i < 6; i++) { const r = mesh(torus(0.26, 0.05, 6, 12), mat('#cfcfcf')); r.rotation.x = Math.PI / 2; r.position.y = 0.4 + i * 0.13; s.p.add(r); } const pg = mesh(box(1.4, 0.12, 0.4), mat('#1d1d24')); pg.position.y = 1.3; s.p.add(pg); E.add(s.p);
        s.tp = W('day9', 4) - 0.05; },
      update(E, lt, t, s) { const u = clamp((t - s.tp) / 1.6);
        if (u <= 0) { s.p.position.set(-31, 0, 24.3); s.p.rotation.set(0, 0.8, 0); s.h.root.position.set(-31, 1.2 + Math.abs(Math.sin(t * 5)) * 0.15, 24); s.h.apply({ armLx: -60, armRx: -60, armLz: 10, armRz: -10 }); s.h.setExpr('determined'); }
        else { const p0 = V(-31, 0, 24.3), k = u * 3, j = Math.floor(k), f = k - j; s.p.position.set(lerp(-31, -36, u), Math.sin(f * Math.PI) * (4.5 - j), lerp(24.3, 28, u)); s.p.rotation.set(Math.sin(t * 9) * 0.5, 0.8, u * 6);
          const fall = clamp((t - s.tp) / 0.35); s.h.root.position.set(-31, lerp(1.2, 0, easeIn(fall)), 24); s.h.apply(fall < 1 ? flail(t) : E.A.sit()); s.h.setExpr(t > W('day9', 7) ? 'cry' : 'shocked'); }
        E.cam([-24, 3.6, 33], [-32, 2.6, 25.5], { fov: 50 });
        tag(t, S('day9'), 'DAY 9', { x: 0.28, y: 0.1, size: 96, color: '#ffffff', bg: '#1b1b2a', stroke: false });
        if (t > W('day9', 6)) tag(t, W('day9', 6), 'BONK', { y: 0.28, color: GOLD, size: 120, rot: 8 }); } },
    // ================= Day twenty: rocket shoes =================
    { at: 'day20', name: 'day20', enter(E, s) { day(-31, 24); s.h = P(HUSS, -31, 24, -24, 32); headband(s.h); s.tl = W('day20', 4) - 0.1;
        s.r = [-1, 1].map((sd) => { const g = new T.Group(); const bt = mesh(rbox(1.25, 1.3, 1.5, 0.2), mat('#e2394c', { metalness: 0.3, roughness: 0.4 })); bt.position.y = 0.6; g.add(bt);
          const nz = mesh(cyl(0.32, 0.45, 0.4, 10), mat('#5a5a66', { metalness: 0.6 })); nz.position.set(0, 0.6, -0.9); nz.rotation.x = Math.PI / 2; g.add(nz); g.userData.sd = sd; return E.add(g); });
        for (const sd of [-1, 1]) for (let tt = s.tl; tt < s.tl + 2.2; tt += 0.05) { const y = Math.max(0, tt - s.tl) ** 2 * 14; E.breath(tt, V(-31 + sd * 0.4, y + 0.1, 24), V(0, -1, 0), { size: 0.7, life: 0.5, spread: 1.4, rise: -0.5, color: tt < s.tl + 0.02 ? '#ffffff' : '#ffb347', opacity: 0.9, glow: 0.8, n: 1 }); }
        dust(E, s.tl, V(-31, 0, 24), 10, 1.3); },
      update(E, lt, t, s) { const l = Math.max(0, t - s.tl); s.r.forEach((g) => { g.position.set(-31 + g.userData.sd * 0.5 * Math.cos(0.8), (l > 0 ? l * l * 14 : 0) + (t > s.tl - 0.6 && t < s.tl ? Math.abs(Math.sin(t * 60)) * 0.06 : 0), 24 - g.userData.sd * 0.5 * Math.sin(0.8)); g.rotation.y = 0.8; });
        s.h.apply(l > 0 ? Object.assign(E.A.idle(t), { headX: -30, armLz: -30, armRz: 30 }) : { armLx: -40, armRx: -40, armLz: -30, armRz: 30 }); s.h.setExpr(l > 0.3 ? 'sad' : l > 0 ? 'shocked' : 'determined');
        E.cam([-25, 2.2, 31.5], [-31, 4.0 + Math.min(4, l * 3), 24], { fov: 52, shake: l > 0 && l < 0.6 ? 0.3 : 0, t });
        tag(t, S('day20'), 'DAY 20', { x: 0.29, y: 0.1, size: 96, color: '#ffffff', bg: '#1b1b2a', stroke: false }); } },
    // ================= The bus breaks down at 2:58 =================
    { at: 'bus', name: 'bus', enter(E, s) { day(2, 40); s.b = E.add(bus()); s.tb = W('bus', 6); C.clock.setTime(2, 58);
        for (let tt = s.tb; tt < s.tb + 2.8; tt += 0.09) E.breath(tt, V(BUSP.x, 5.0, BUSP.z - 6.8), V(0.2, 1, 0.1), { size: 1.2, life: 1.4, spread: 1.0, rise: 3.5, color: '#3a3a40', opacity: 0.75, n: 1 }); },
      update(E, lt, t, s) { const u = clamp((t - S('bus')) / (s.tb - S('bus') + 0.1)); const z = lerp(92, BUSP.z, easeOut(u)); const j = t > s.tb && t < s.tb + 0.4 ? Math.sin(t * 50) * 0.08 : 0;
        s.b.position.set(BUSP.x, j * 0.5, z); s.b.rotation.set(0, Math.PI / 2, j);
        E.cam([10.5, 6.4, 76], [1, 5.2, 34], { fov: 44 });
        tag(t, W('bus', 9), '2:58 PM', { y: 0.16, color: RED, size: 130 }); } },
    // ================= Everyone jumped onto the roofs =================
    { at: 'jumped', name: 'jumped', enter(E, s) { day(-4, 28, 6); s.b = E.add(bus()); s.b.position.copy(BUSP); s.b.rotation.y = Math.PI / 2; C.clock.setTime(2, 58);
        s.k = [[SIS, V(1.5, 6.1, 30), V(-15.6, JT.ROOF, 27)], [KID(0), V(2, 6.1, 34), V(-15.8, JT.ROOF, 22.5)], [KID(1), V(3, 6.1, 38), V(-15.7, JT.ROOF, 19.5)], [BOUNCE, V(3.2, 6.1, 32), V(15.8, JT.ROOF, 26)],
          [KID(2), V(2.5, 6.1, 28), V(-15.7, JT.ROOF, 8)], [KID(3), V(2.2, 6.1, 40), V(15.7, JT.ROOF, 22.5)]].map(([o, a, b], i) => ({ h: P(o, a.x, a.z, b.x, b.z, a.y), a, b, t0: S('jumped') + 0.15 + i * 0.22 })); },
      update(E, lt, t, s) { s.k.forEach(({ h, a, b, t0 }, i) => { const u = clamp((t - t0) / 0.8); h.root.position.copy(arc(a, b, 5, u)); h.root.rotation.set(0, faceTo(a.x, a.z, b.x, b.z), 0);
          h.apply(u > 0 && u < 1 ? { armLx: -160, armRx: -160, armLz: -20, armRz: 20, legLx: -40, legRx: 20 } : u >= 1 ? E.A.cheer(t, i) : E.A.idle(t)); h.setExpr(u > 0 ? 'joy' : 'happy'); });
        E.cam([13, 10.5, 45], [-7, 8.5, 25], { fov: 54 }); } },
    // ================= Everyone except me =================
    { at: 'except', name: 'except', enter(E, s) { day(-6, 30); s.b = E.add(bus()); s.b.position.copy(BUSP); s.b.rotation.y = Math.PI / 2; s.h = P(HUSS, HP.x, HP.z, -15, 27); },
      update(E, lt, t, s) { s.h.apply(Object.assign(E.A.idle(t), { headX: -32, armLz: -8, armRz: 8 })); s.h.setExpr('sad');
        E.camMove({ pos: [-15.5, 15.5, 31.5], look: [HP.x, 1.5, HP.z] , fov: 50 }, { pos: [-15, 16.5, 31.5], look: [HP.x, 1.0, HP.z], fov: 44 }, lt / 1.0, easeOut); E.overlay.vignette = 0.4; } },
    // ================= Jump, Huss! Jump! =================
    { at: 'sister', name: 'sister', enter(E, s) { day(-15, 26, 8); s.s = P(SIS, -15.6, 27, HP.x, HP.z, JT.ROOF); s.k = [P(KID(0), -15.8, 22.5, HP.x, HP.z, JT.ROOF), P(KID(1), -15.7, 19.5, HP.x, HP.z, JT.ROOF)]; },
      update(E, lt, t, s) { s.s.apply(E.A.panic(t)); E.talk(s.s, 'sister', t, 'shocked'); s.k.forEach((h, i) => { h.apply(E.A.cheer(t, i)); h.setExpr('scared'); });
        E.cam([-5.2, 3.4, 33], [-15.2, 12.6, 25.0], { fov: 46 }); } },
    // ================= I jumped. Two inches =================
    { at: 'jump', name: 'jump', enter(E, s) { day(-6, 30); s.b = E.add(bus()); s.b.position.copy(BUSP); s.b.rotation.y = Math.PI / 2; s.h = P(HUSS, HP.x, HP.z, -12, 36); s.tj = W('jump', 1) - 0.05; },
      update(E, lt, t, s) { const u = hop(s.h, t, s.tj, 0.17, 0.4); s.h.setExpr(u > 0 && u < 1 ? 'strain' : t > s.tj ? 'sad' : 'determined');
        E.cam([-14.2, 2.3, 32.4], [-5.6, 2.5, 30.2], { fov: 46 });
        tag(t, W('jump', 2), '2 INCHES', { y: 0.16, color: GOLD, size: 130 }); } },
    // ================= And then the clock hit three =================
    { at: 'clock', name: 'clock', enter(E, s) { day(0, -60, 20); },
      update(E, lt, t, s) { const t3 = W('clock', 5) - 0.05; const k = clamp((t - t3) / 0.16); C.clock.setTime(2, 59 + backOut(k)); if (t >= t3) E.setEnv('tropic-lava');
        E.cam([0, 23.2, lerp(-37.5, -41, easeOut(clamp(lt / 1.2)))], [0, 25, -62.45], { fov: 40, shake: t > t3 && t < t3 + 0.6 ? 0.45 : 0, t });
        if (t > t3) { E.overlay.zoomPunch = 0.08 * Math.max(0, 1 - (t - t3) / 0.3); E.overlay.flash = 0.35 * Math.max(0, 1 - (t - t3) / 0.25); E.overlay.flashColor = '#ff8a3d'; } } },
    // ================= The lava came pouring down the street =================
    { at: 'came', name: 'came', enter(E, s) { hot(-5, 20); s.b = E.add(bus()); s.b.position.copy(BUSP); s.b.rotation.y = Math.PI / 2; s.h = P(HUSS, HP.x, HP.z, HP.x, -100);
        s.t0 = S('came') - 0.1; s.t1 = EN('came') + 0.05; s.fz = (tt) => lerp(-45, HP.z - 2.6, 1 - Math.pow(1 - clamp((tt - s.t0) / (s.t1 - s.t0)), 1.6)); steam(E, s.t0, s.t1 + 0.3, s.fz, [-16, -10, -5, 0, 5, 11]); },
      update(E, lt, t, s) { const fz = s.fz(t); C.lava({ front: fz }); s.h.apply(E.A.panic(t)); s.h.setExpr('scared'); light(0, V(HP.x, 2, fz + 1), '#ff7a2a', 3.5 * clamp(1 - (HP.z - fz) / 30), 22);
        E.cam([-7.4, 5.6, 38.5], [-4.2, 4.2, 8], { fov: 52, shake: 0.12, t }); E.overlay.heat = 0.35; } },
    // ================= I closed my eyes =================
    { at: 'closed', name: 'closed', enter(E, s) { hot(-6, 28); s.h = P(HUSS, HP.x, HP.z, HP.x, -100); },
      update(E, lt, t, s) { C.lava({ front: HP.z - 2.6 }); s.h.apply({ armLx: -150, armRx: -150, armLz: 18, armRz: -18, headX: 10, roll: Math.sin(t * 40) * 1.2 }); s.h.setExpr('strain'); light(0, V(HP.x + 0.5, 1.6, HP.z - 3.5), '#ff7a2a', 3.2, 14);
        E.camMove({ pos: [HP.x + 0.9, 4.8, HP.z - 6.0], look: [HP.x, 4.4, HP.z], fov: 42 }, { pos: [HP.x + 0.7, 4.75, HP.z - 5.0], look: [HP.x, 4.45, HP.z], fov: 40 }, lt / 1.6, easeOut); E.overlay.vignette = 0.5; E.overlay.heat = 0.2; } },
    // ================= It touched my feet =================
    { at: 'feet', name: 'feet', enter(E, s) { hot(-6, 30); s.h = P(HUSS, HP.x, HP.z, HP.x, -100); },
      update(E, lt, t, s) { const u = clamp(lt / Math.max(0.6, EN('feet') - S('feet'))); C.lava({ front: lerp(HP.z - 3.6, HP.z + 1.5, easeOut(u)), level: lerp(0.22, 0.38, u) }); s.h.apply({ armLx: -150, armRx: -150, armLz: 18, armRz: -18, headX: 10 }); s.h.setExpr('strain');
        light(0, V(HP.x + 1, 1.5, HP.z - 2), '#ff7a2a', 3, 12); E.cam([HP.x + 5.0, 2.2, HP.z + 3.5], [HP.x, 0.3, HP.z - 0.3], { fov: 40 }); E.overlay.vignette = 0.45; } },
    // ================= It was... warm =================
    { at: 'warm', name: 'warm', enter(E, s) { hot(-6, 28); s.h = P(HUSS, HP.x, HP.z, HP.x, -100); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6 }); s.h.apply({ armLx: -110, armRx: -110, armLz: 18, armRz: -18, headZ: 10 * clamp(lt / 0.6) }); s.h.setExpr(t > W('warm', 2) ? 'squint' : 'strain'); light(0, V(HP.x + 0.5, 1.6, HP.z - 3.5), '#ff7a2a', 3.0, 14);
        E.cam([HP.x + 0.7, 4.75, HP.z - 5.0], [HP.x, 4.45, HP.z], { fov: 40 }); E.overlay.vignette = 0.4; } },
    // ================= And soft =================
    { at: 'soft', name: 'soft', enter(E, s) { hot(-6, 30); s.h = P(HUSS, HP.x, HP.z, HP.x, -100); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.45, wobble: 0.5, jelly: 0.1 }); s.h.apply(Object.assign({ armLx: -60, armRx: -60, armLz: 18, armRz: -18 }, { bob: Math.abs(Math.sin(t * 9)) * 0.12, legLx: Math.sin(t * 9) * 10, legRx: -Math.sin(t * 9) * 10 })); s.h.setExpr('squint');
        E.cam([HP.x + 5.0, 2.2, HP.z + 3.5], [HP.x, 0.3, HP.z - 0.3], { fov: 40 }); tag(t, S('soft') + 0.1, 'SQUISH', { y: 0.22, color: ORANGE, size: 110, rot: -8 }); } },
    // ================= It smelled like... oranges? =================
    { at: 'smelled', name: 'smelled', enter(E, s) { hot(-6, 30); s.h = P(HUSS, HP.x, HP.z, HP.x + 1, HP.z - 10);
        for (let i = 0; i < 9; i++) E.breath(S('smelled') + i * 0.16, V(HP.x - 1 + (i % 3), 0.8, HP.z - 2 - (i % 2)), V(0.1, 1, 0.3), { size: 0.5, life: 1.4, spread: 1.0, rise: 3.6, color: '#ffb347', opacity: 0.65, glow: 0.5, n: 1 }); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6 }); s.h.apply(Object.assign(E.A.idle(t), { headX: 8 + Math.sin(t * 14) * 7, armLz: -10, armRz: 10 })); s.h.setExpr(t > W('smelled', 4) ? 'wow' : 'squint');
        E.cam([HP.x + 1.2, 4.6, HP.z - 7.2], [HP.x, 3.8, HP.z], { fov: 48 }); tag(t, W('smelled', 4), 'ORANGES?', { y: 0.2, color: ORANGE, size: 120 }); } },
    // ================= So I tasted it =================
    { at: 'tasted', name: 'tasted', enter(E, s) { hot(-6, 30); s.h = P(HUSS, HP.x, HP.z, HP.x + 1, HP.z - 10); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6 }); const u = clamp(lt / 0.8); const dip = u < 0.5;
        s.h.apply(Object.assign({}, crouch, dip ? { armRx: -40, armRz: 8 } : { armRx: -150, armRz: -25, headX: 8 })); s.h.setExpr(dip ? 'squint' : 'talk1');
        E.cam([HP.x + 2.8, 3.4, HP.z - 5.6], [HP.x, 2.4, HP.z], { fov: 46 }); } },
    // ================= JELLY! Orange jelly! =================
    { at: 'jelly', name: 'jelly', enter(E, s) { hot(-6, 30); s.h = P(HUSS, HP.x, HP.z, HP.x + 2, HP.z - 10); s.tj = W('jelly', 2) - 0.08; sparkle(E, s.tj, V(HP.x, 4, HP.z), 12, '#fff2a8', 0.45); sparkle(E, s.tj + 0.35, V(HP.x, 2, HP.z), 10, '#ffd27a', 0.4); },
      update(E, lt, t, s) { const k = clamp((t - s.tj) / 0.35); if (t > s.tj) E.setEnv('tropic'); C.lava({ front: 400, level: 0.6, jelly: k, wobble: 0.6 * k });
        s.h.apply(t > s.tj ? Object.assign(E.A.cheer(t), { bob: Math.abs(Math.sin(t * 14)) * 0.2 }) : Object.assign({}, crouch, { armRx: -150, armRz: -25 })); s.h.setExpr(t > s.tj ? 'joy' : 'wow');
        if (t > s.tj && t < s.tj + 0.25) E.overlay.flash = 0.7 * (1 - (t - s.tj) / 0.25);
        E.cam([HP.x + 3.4, 5.4, HP.z - 9.4], [HP.x, 3.2, HP.z], { fov: 50 });
        sys(t, W('jelly', 2), 'SCAN COMPLETE', [[W('jelly', 2) + 0.15, 'LAVA: 0%', RED], [W('jelly', 3), 'ORANGE JELLY: 100%', GOLD, true]], { y: 0.17 }); } },
    // ================= The whole town went quiet =================
    { at: 'quiet', name: 'quiet', enter(E, s) { day(12, 22, 8); s.r = roofers(['sis', 'k0', 'k1']).filter((h) => h.__x > 0); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.25 }); s.r.forEach((h, i) => { h.apply({ armLz: -6, armRz: 6, headX: 18 }); h.setExpr(i % 2 ? 'shocked' : 'wow'); });
        E.cam([-3.5, 2.6, 34], [15.8, 12.6, 14.5], { fov: 52 }); } },
    // ================= A hundred years of jumping (the counter resets) =================
    { at: 'years', name: 'years', enter(E, s) { day(0, -60, 4); s.tz = W('years', 4) - 0.1; },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.2 }); C.clock.setCount(t > s.tz); E.cam([0, 5.6, -44.5], [0, 5.3, -61.4], { fov: 46, shake: t > s.tz && t < s.tz + 0.3 ? 0.2 : 0, t });
        if (t > s.tz) { E.overlay.zoomPunch = 0.06 * Math.max(0, 1 - (t - s.tz) / 0.3); stamp(t, s.tz + 0.1, 'RESET', { y: 0.2, size: 110 }); } } },
    { at: 'years@5', name: 'facepalm', enter(E, s) { day(12, -40, 8); s.m = P(MAYOR, 12, -40.3, 12, -20, JT.SEAT - 0.55); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.2 }); s.m.apply(Object.assign(E.A.sit(), E.A.facepalm())); s.m.setExpr('sad');
        E.cam([7.5, 11.5, -29.5], [12, 13.6, -40], { fov: 44 }); } },
    // ================= Floor Boy is eating the lava! =================
    { at: 'eating', name: 'eating', enter(E, s) { day(4, 28, 4); s.b = P(BOUNCE, 15.8, 26, HP.x, HP.z, JT.ROOF); s.h = P(HUSS, HP.x, HP.z, -12.5, 33.2, -1.0); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.3 }); s.b.apply(E.A.point(t)); E.talk(s.b, 'eating', t, 'shocked'); s.h.apply(eatP(t)); s.h.setExpr(Math.floor(t * 9) % 2 ? 'joy' : 'talk1');
        E.cam([-12.5, 4.6, 33.2], [-1, 4.43, 29], { fov: 58 }); } },
    // ================= Grandma jumped in first =================
    { at: 'first', name: 'first', enter(E, s) { day(10, 6, 4); s.g = P(GRAN, 15.8, 3, 0, 6, JT.ROOF); s.t0 = S('first') + 0.15; s.a = V(15.8, JT.ROOF, 3); s.b = V(5, -1.4, 7); splash(E, s.t0 + 0.75, V(5, 0.6, 7), 1.4); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.3 + (t > s.t0 + 0.75 ? 0.4 * Math.max(0, 1 - (t - s.t0 - 0.75) / 1.0) : 0) }); const u = clamp((t - s.t0) / 0.75);
        s.g.root.position.copy(arc(s.a, s.b, 5, u)); s.g.root.rotation.set(u > 0 && u < 1 ? -u * 1.2 : 0, faceTo(15.8, 3, 0, 6), 0); s.g.apply(u <= 0 ? E.A.cheer(t) : u < 1 ? cannon : E.A.cheer(t)); s.g.setExpr('joy');
        E.cam([-5.5, 5.4, 22], [10, 6.0, 4.5], { fov: 52 }); tag(t, S('first') + 0.1, 'CANNONBALL!', { y: 0.16, color: GOLD, size: 110, rot: -6 }); } },
    // ================= Then the mayor. Then the mailman. Then the whole town =================
    { at: 'then', name: 'then-mayor', enter(E, s) { day(10, -36, 6); s.m = P(MAYOR, 12, -40.3, 12, -20, JT.SEAT - 0.55); s.t0 = S('then') + 0.1; s.a = V(12, JT.SEAT - 0.55, -40.3); s.b = V(8, -1.4, -30); splash(E, s.t0 + 0.7, V(8, 0.6, -30), 1.3);
        s.hat = mesh(cyl(0.6, 0.62, 1.2, 16), mat('#151515')); E.add(s.hat); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.35 }); const u = clamp((t - s.t0) / 0.7); s.m.root.position.copy(arc(s.a, s.b, 3, u)); s.m.apply(u <= 0 ? Object.assign(E.A.sit(), { armLx: -160, armRx: -160 }) : u < 1 ? cannon : E.A.cheer(t)); s.m.setExpr('joy');
        s.hat.visible = u > 0.1; s.hat.position.copy(arc(V(12, JT.SEAT + 4.5, -40), V(9, -0.3, -33), 7, clamp(u * 0.8))); s.hat.rotation.set(u * 9, 0, u * 4);
        E.cam([-1.5, 6.5, -15], [10, 7.5, -35], { fov: 50 }); } },
    { at: 'then@3', name: 'then-mail', enter(E, s) { day(6, 28, 4); s.m = P(MAIL, 8.4, 30, 3, 22, 1.14); s.p = piano(); s.p.scale.setScalar(0.9); s.p.position.set(0, 1.5, -1.75); s.p.rotation.y = Math.PI; s.m.body.add(s.p); s.t0 = W('then', 3) + 0.05; s.b = V(3, -1.4, 22); splash(E, s.t0 + 0.75, V(3, 0.6, 22), 1.6); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.35 }); const u = clamp((t - s.t0) / 0.75); s.m.root.position.copy(arc(V(8.4, 1.14, 30), s.b, 7, u)); s.m.root.rotation.set(u * 0.8, faceTo(8.4, 30, 3, 22), 0); s.m.apply(u < 1 ? cannon : E.A.cheer(t)); s.m.setExpr('joy');
        E.cam([-6.5, 5.5, 40], [5.5, 5.2, 25], { fov: 50 }); } },
    { at: 'then@6', name: 'then-town', enter(E, s) { day(0, 14, 4); s.j = ROOFERS.filter((r) => !['sis', 'bounce', 'gran'].includes(r[0].name)).map(([o, x, z], i) => { const h = P(o, x, z, 0, z, JT.ROOF); const t0 = W('then', 6) + i * 0.1; const b = V(x * 0.35, -1.4, z + 1.5); splash(E, t0 + 0.65, V(b.x, 0.6, b.z), 1.1); return { h, a: V(x, JT.ROOF, z), b, t0 }; }); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.5 }); s.j.forEach(({ h, a, b, t0 }, i) => { const u = clamp((t - t0) / 0.65); h.root.position.copy(arc(a, b, 4, u)); h.apply(u <= 0 ? E.A.cheer(t, i) : u < 1 ? cannon : E.A.cheer(t, i)); h.setExpr('joy'); });
        E.cam([0, 17, 58], [0, 4, 12], { fov: 56 }); } },
    // ================= Huss! Huss! Huss! =================
    { at: 'chant', name: 'chant', enter(E, s) { day(-6, 30); s.h = P(HUSS, HP.x, HP.z, HP.x, HP.z + 10, 3.4);
        s.c = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * Math.PI * 2 + 0.3, r = i % 2 ? 2.4 : 3.8; const o = [MAIL, GRAN, TOWN(1), KID(0), MAYOR, TOWN(2), SIS, TOWN(3)][i]; return P(o, HP.x + Math.cos(a) * r, HP.z + Math.sin(a) * r * 0.8, HP.x, HP.z + 8, -1.3); });
        for (let i = 0; i < 4; i++) sparkle(E, S('chant') + i * 0.25, V(HP.x, 8, HP.z), 8, ['#ff5fa2', '#ffd54a', '#5ff3ff', '#7ee081'][i], 0.4); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.45 }); s.h.root.position.y = 3.4 + Math.abs(Math.sin(t * 6.3)) * 0.6; s.h.apply(E.A.cheer(t)); s.h.setExpr('joy');
        s.c.forEach((h, i) => { h.apply(E.A.cheer(t, i * 0.1)); h.setExpr('joy'); });
        E.cam([HP.x + 1.5, 5.0, HP.z + 13.5], [HP.x, 6.6, HP.z], { fov: 50 }); } },
    // ================= Bounce is still on the roof =================
    { at: 'roof', name: 'roof', enter(E, s) { day(14, 24, 8); s.b = P(BOUNCE, 15.9, 26, 0, 26, JT.ROOF); },
      update(E, lt, t, s) { C.lava({ front: 400, level: 0.6, jelly: 1, wobble: 0.4 }); s.b.apply(E.A.shiver(t)); s.b.setExpr('scared');
        E.camMove({ pos: [6, 3.0, 36], look: [15.9, 12.8, 25.5], fov: 46 }, { pos: [7.5, 4.0, 33], look: [15.9, 13.2, 25.8], fov: 40 }, lt / 2.0, easeOut, { roll: 6 });
        stamp(t, W('roof', 7), 'SCARED OF JELLY', { y: 0.2, size: 92, bg: '#3b7dd8' }); } },
    // ================= That night, I couldn't sleep =================
    { at: 'night', name: 'night', enter(E, s) { nite(-20, 24, 10); s.h = P(HUSS, 0, 0, 0, 1); s.g = pivot(s.h, 2.6); },
      update(E, lt, t, s) { s.g.position.set(-21.25, 12.75, 23.8); s.g.rotation.set(-Math.PI / 2, Math.PI, 0); s.h.root.rotation.y = 0; s.h.apply({ armLx: -10, armRx: -10, armLz: 12, armRz: -12 });
        s.h.setExpr(Math.floor(t * 2.2) % 5 === 0 ? 'blink' : 'neutral');
        light(1, V(-21.0, 16.5, 24.8), '#b8c4ff', 1.6, 10); E.camMove({ pos: [-21.1, 18.9, 18.6], look: [-21.25, 12.9, 25.5], fov: 46 }, { pos: [-21.15, 17.8, 20.0], look: [-21.25, 12.9, 25.5], fov: 40 }, lt / 1.4, easeOut); E.overlay.vignette = 0.45; } },
    // ================= Then who's making it? =================
    { at: 'who', name: 'who', enter(E, s) { nite(-20, 24, 10); s.h = P(HUSS, -21.25, 25.6, -21.25, -100, 11.0); },
      update(E, lt, t, s) { s.h.apply(Object.assign(E.A.sit(), { headX: -10 })); s.h.setExpr('wow'); const k = easeInOut(clamp(lt / 2.0));
        E.cam([-21.0 + k * 0.6, 16.2, 31.5], [lerp(-14, -4, k), lerp(40, 90, k), -390], { fov: lerp(46, 34, k) });
        tag(t, W('who', 6), '?', { y: 0.2, color: GOLD, size: 260 }); } },
    // ================= So I climbed the volcano =================
    { at: 'climbed', name: 'climbed', enter(E, s) { const z = JT.VOLC.z + 62; nite(13, z, volY(13, z)); s.h = P(HUSS, 13, z, 13, JT.VOLC.z); s.fl = new T.Group(); const fb = mesh(cyl(0.18, 0.18, 0.8, 8), mat('#2b2b3a')); fb.rotation.x = Math.PI / 2; s.fl.add(fb); E.add(s.fl); },
      update(E, lt, t, s) { const u = clamp(lt / 1.4); const r = lerp(68, 58, u), z = JT.VOLC.z + Math.sqrt(r * r - 169), y = volY(13, z); s.h.root.position.set(13, y, z); s.h.root.rotation.y = Math.PI; s.h.apply(climbP(t)); s.h.setExpr('determined');
        const hp = E.headPos(s.h); light(1, V(13, y + 3, z - 2.5), '#fff2c0', 2.5, 18); light(0, V(4, volY(4, JT.VOLC.z + 34) + 6, JT.VOLC.z + 34), '#ff7a2a', 3, 60);
        const cz = JT.VOLC.z + Math.sqrt((r + 11) ** 2 - 169); E.cam([14.5, volY(14.5, cz) + 4.5, cz], [13, y + 6, z - 8], { fov: 50 }); E.overlay.vignette = 0.45; } },
    // ================= A tiny door at the very top =================
    { at: 'door', name: 'door', enter(E, s) { nite(DB.x, DB.z, DB.y); const p = DB.clone().addScaledVector(DD, 5.0).addScaledVector(DR, -3.2); s.h = P(HUSS, p.x, p.z, DB.x, DB.z, DB.y); },
      update(E, lt, t, s) { s.h.apply(Object.assign(E.A.idle(t), t > W('door', 7) ? { lean: 14, headX: 14 } : {})); s.h.setExpr('wow'); light(0, DB.clone().addScaledVector(DD, 3.2).addScaledVector(DR, -1.0).add(V(0, 2.6, 0)), '#ffa04a', 1.4, 10);
        const k = easeOut(clamp(lt / 1.6)); const c = DB.clone().addScaledVector(DD, lerp(7.5, 5.5, k)).addScaledVector(DR, lerp(1.2, 0.8, k)).add(V(0, lerp(2.4, 2.0, k), 0)); const lk = DB.clone().addScaledVector(DD, 0.5);
        E.cam([c.x, c.y, c.z], [lk.x, DB.y + 1.45, lk.z], { fov: 44 }); E.overlay.vignette = 0.45;
        if (t > W('door', 7)) arrow(t, W('door', 7), DB.clone().addScaledVector(DR, 1.2).add(V(0, 3.6, 0)).addScaledVector(DD, 1.0), DB.clone().add(V(0, 2.2, 0)).addScaledVector(DD, 1.3), { text: 'TINY DOOR', color: GOLD, ty: 0.22 }); } },
    // ================= I opened it =================
    { at: 'opened', name: 'opened', enter(E, s) { nite(DB.x, DB.z, DB.y); const p = DB.clone().addScaledVector(DD, 3.0); s.h = P(HUSS, p.x, p.z, DB.x, DB.z, DB.y); s.to = S('opened') + 0.2; },
      update(E, lt, t, s) { const k = clamp((t - s.to) / 0.5); C.door.hinge.rotation.y = -1.9 * easeOut(k); C.door.inside.material.color.set(k > 0 ? '#ffb04a' : '#0b0503'); C.door.leak.forEach((l) => { l.visible = k <= 0; });
        s.h.apply(Object.assign(E.A.idle(t), k > 0 ? { lean: 6, headX: 30, armLx: -60, armRx: -60, armLz: 30, armRz: -30 } : { armRx: -70, lean: 10, headX: 16 })); s.h.setExpr(k > 0 ? 'shocked' : 'wow');
        light(0, DB.clone().addScaledVector(DD, 1.6).add(V(0, 1.6, 0)), '#ffa04a', lerp(1.5, 6, k), 12);
        const hp = E.headPos(s.h); const c = DB.clone().addScaledVector(DD, 1.0).add(V(0, 1.25, 0)); E.cam([c.x, c.y, c.z], [hp.x, hp.y - 0.1, hp.z], { fov: 46 }); E.overlay.vignette = 0.5;
        if (k > 0 && k < 0.5) E.overlay.flash = 0.4 * (1 - k * 2); E.overlay.flashColor = '#ffb04a'; } },
    // ================= You weren't supposed to find this =================
    { at: 'voice', name: 'voice', enter(E, s) { nite(DB.x, DB.z, DB.y); const p = DB.clone().addScaledVector(DD, 3.0); s.h = P(HUSS, p.x, p.z, DB.x, DB.z, DB.y);
        s.eyes = [-1, 1].map((sd) => { const g = new T.Group(); const w = mesh(sphere(0.24, 16, 12), mat('#fff6d8', { emissive: '#ffe9a0', emissiveIntensity: 0.9 })); g.add(w); const p2 = mesh(sphere(0.12, 12, 10), basic('#120804')); p2.position.z = 0.17; g.add(p2);
          const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex('#ffcf6a'), transparent: true, depthWrite: false, opacity: 0.7, blending: T.AdditiveBlending })); gl.scale.setScalar(1.6); g.add(gl); g.userData.sd = sd; C.door.g.add(g); return g; }); },
      leave(E, s) { s.eyes.forEach((g) => C.door.g.remove(g)); },
      update(E, lt, t, s) { C.door.hinge.rotation.y = -1.9; C.door.inside.material.color.set('#140904'); C.door.leak.forEach((l) => { l.visible = false; });
        const op = clamp((t - S('voice')) / 0.18), sq = t > W('voice', 4) ? 0.55 : 1; s.eyes.forEach((g) => { g.position.set(g.userData.sd * 0.42, 1.75, 1.28); g.scale.set(1, Math.max(0.05, op * sq), 1); g.visible = t > S('voice') - 0.05; });
        s.h.apply(Object.assign(E.A.idle(t), { lean: -12, armLx: -30, armRx: -30, armLz: 18, armRz: -18 })); s.h.setExpr('scared'); light(0, DB.clone().addScaledVector(DD, 1.5).add(V(0, 1.6, 0)), '#ff8a3d', 1.2, 8);
        const k = easeInOut(clamp(lt / 2.4)); const c = DB.clone().addScaledVector(DD, lerp(6.6, 4.6, k)).addScaledVector(DR, lerp(5.5, 4.0, k)).add(V(0, lerp(2.2, 1.5, k), 0)); const lk = DB.clone().addScaledVector(DD, 1.28); E.cam([c.x, c.y, c.z], [lk.x, DB.y + 1.75, lk.z], { fov: lerp(42, 30, k) });
        E.overlay.vignette = 0.6; } },
    // ================= PART 2 =================
    { at: EN('voice') + 0.3, name: 'part2', enter(E, s) { nite(DB.x, DB.z, DB.y); },
      update(E, lt, t, s) { E.cam([DB.x, DB.y + 30, DB.z + 40], [DB.x, DB.y, DB.z], { fov: 40 }); E.overlay.tint = '#000000'; E.overlay.tintA = 1;
        tag(t, EN('voice') + 0.35, 'PART 2', { y: 0.4, color: GOLD, size: 170 }); tag(t, EN('voice') + 0.8, 'WHO IS IT?', { y: 0.52, color: '#ffffff', size: 90 }); } },
  ];

  // every shot ticks the world (lava, sea, sky, smoke) unless it already did
  for (const s of shots) { const u = s.update; s.update = (E, lt, t, st) => { E.overlay.meters = E.overlay.meters || []; u(E, lt, t, st); if (!st.__ticked) C.tick(E, t); }; }
  return shots;
}

export const cues = [
  { at: 0, music: 'island' }, { at: 'hook@6', sfx: 'bell', db: -2 }, { at: 'hook@6', offset: 0.1, sfx: 'boom_soft' },
  { at: 'hook@7', sfx: 'whoosh' }, { at: 'hook@8', sfx: 'sizzle', db: -6 }, { at: 'hook@10', sfx: 'boing', db: -8 }, { at: 'hook@11', sfx: 'boing2', db: -8 },
  { at: 'guy', sfx: 'rewind', db: -6 }, { at: 'guy@9', sfx: 'gasp', db: -6 },
  { at: 'post@5', sfx: 'pop' },
  { at: 'mayor@7', sfx: 'ding', db: -8 },
  { at: 'grandma', sfx: 'boing', db: -9 }, { at: 'grandma', offset: 0.78, sfx: 'boing2', db: -9 }, { at: 'grandma', offset: 1.56, sfx: 'boing3', db: -9 }, { at: 'grandma@7', sfx: 'ding' },
  { at: 'ninety', sfx: 'whoosh' }, { at: 'ninety@1', sfx: 'punch', db: -4 },
  { at: 'mail', sfx: 'boing', db: -8 }, { at: 'mail', offset: 0.72, sfx: 'boing2', db: -8 }, { at: 'mail', offset: 1.44, sfx: 'boing3', db: -8 },
  { at: 'piano', offset: 0.12, sfx: 'boing_big' }, { at: 'piano', offset: 0.14, sfx: 'impact', db: -10 },
  { at: 'rule', sfx: 'whoosh' }, { at: 'rule@9', sfx: 'punch' },
  { at: 'never@6', sfx: 'punch' }, { at: 'never@7', sfx: 'punch' }, { at: 'never@11', sfx: 'ding', db: -6 },
  { at: 'name', music: 'oops' }, { at: 'name@3', sfx: 'pop' },
  { at: 'worst@4', sfx: 'boing3', db: -10 }, { at: 'worst@6', sfx: 'trombone', db: -8 },
  { at: 'record@4', sfx: 'scratch', db: -6 }, { at: 'record@5', sfx: 'kazoo', db: -6 },
  { at: 'carry@9', sfx: 'whoosh', db: -10 }, { at: 'carry@9', offset: 0.1, sfx: 'ding', db: -8 },
  { at: 'bounce@1', sfx: 'boing_big' }, { at: 'bounce@1', offset: 0.3, sfx: 'whoosh' }, { at: 'bounce@4', sfx: 'impact', db: -8 },
  { at: 'floorboy', sfx: 'laugh', db: -8 }, { at: 'laughed', sfx: 'laugh' },
  { at: 'trained', music: 'montage' }, { at: 'trained', sfx: 'punch', db: -6 },
  { at: 'day1@2', sfx: 'boing' }, { at: 'day1@4', sfx: 'boing_big' }, { at: 'day1@4', offset: 0.2, sfx: 'whoosh' }, { at: 'day1@6', offset: 0.3, sfx: 'impact', db: -6 },
  { at: 'day9@2', sfx: 'boing2' }, { at: 'day9@4', sfx: 'boing' }, { at: 'day9@6', sfx: 'punch' }, { at: 'day9@7', sfx: 'boing3', db: -6 },
  { at: 'day20@2', sfx: 'charge' }, { at: 'day20@4', sfx: 'rocket' }, { at: 'day20@8', sfx: 'trombone', db: -8 },
  { at: 'bus', music: 'tension' }, { at: 'bus@6', sfx: 'sputter' }, { at: 'bus@7', sfx: 'boom_soft', db: -6 }, { at: 'bus@9', sfx: 'beep_hi' },
  { at: 'jumped@1', sfx: 'whoosh' }, { at: 'jumped@3', sfx: 'whoosh', db: -4 }, { at: 'jumped@5', sfx: 'pop', db: -6 },
  { at: 'except', sfx: 'wind', db: -4 },
  { at: 'jump@1', sfx: 'boing3', db: -10 }, { at: 'jump@3', sfx: 'kazoo', db: -6 },
  { at: 'clock@5', sfx: 'bell', db: 0 }, { at: 'clock@5', offset: 0.05, sfx: 'boom' },
  { at: 'came', sfx: 'thunder', db: -6 }, { at: 'came@2', sfx: 'sizzle', db: -4 }, { at: 'came@7', sfx: 'panic' },
  { at: 'closed', music: 'hush' }, { at: 'closed', sfx: 'gasp', db: -4 },
  { at: 'feet@2', sfx: 'splat', db: -8 },
  { at: 'soft', sfx: 'plops', db: -8 },
  { at: 'smelled@4', sfx: 'sparkle', db: -6 },
  { at: 'tasted@2', sfx: 'slurp' },
  { at: 'jelly@2', music: 'jelly' }, { at: 'jelly@2', sfx: 'sparkle' }, { at: 'jelly@2', offset: 0.05, sfx: 'ding' }, { at: 'jelly@3', sfx: 'yay', db: -6 },
  { at: 'quiet', music: 'stop' }, { at: 'quiet', sfx: 'crickets' },
  { at: 'years@4', sfx: 'beep_hi' }, { at: 'years@4', offset: 0.12, sfx: 'scratch', db: -6 }, { at: 'years@5', sfx: 'trombone', db: -6 },
  { at: 'eating', music: 'island' },
  { at: 'first@1', sfx: 'whoosh' }, { at: 'first', offset: 0.9, sfx: 'splash' },
  { at: 'then', offset: 0.8, sfx: 'splash' }, { at: 'then@3', offset: 0.8, sfx: 'splash' }, { at: 'then@3', offset: 0.2, sfx: 'boing_big', db: -8 },
  { at: 'then@6', offset: 0.7, sfx: 'splash' }, { at: 'then@7', offset: 0.7, sfx: 'splash', db: -4 }, { at: 'then@8', offset: 0.7, sfx: 'cheer' },
  { at: 'chant', music: 'jelly' }, { at: 'chant', sfx: 'cheer', db: -4 },
  { at: 'roof', music: 'oops' }, { at: 'roof@7', sfx: 'squeak' },
  { at: 'night', music: 'night' }, { at: 'night', sfx: 'crickets', db: -4 },
  { at: 'who@6', sfx: 'dundun', db: -6 },
  { at: 'climbed', sfx: 'wind', db: -4 },
  { at: 'door@7', sfx: 'bell', db: -10 },
  { at: 'opened', music: 'stop' }, { at: 'opened', offset: 0.2, sfx: 'door', db: -10 }, { at: 'opened', offset: 0.25, sfx: 'whoosh' },
  { at: 'voice', sfx: 'growl', db: -10 },
  { at: 'voice@5', offset: 0.6, music: 'end' },
];
