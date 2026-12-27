// REXFORD: a sunny jungle suburb where every kid gets a dinosaur on their tenth birthday.
// Main street along x (road z -6..6, a crosswalk at x = 12), cottages north (fronts at z = -17, facing +z) and south
// (fronts at z = 17, facing -z), the school at the east end, the pet shop stall, and up north the mountain with the
// cave where the Mega Rex has slept for a hundred years. All dinosaur / chicken rigs face +z, feet on y = 0.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, canvasTex, texMat, roundRect, rng, clamp, lerp } from './lib.js';
import { bake } from './world_whisper.js';
import { cottage, picket, mailbox } from './world_tooth.js';
import { palm } from './world_lava.js';
import { skyDome } from './world_sun.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const DX = {
  NF: -17, SF: 17,              // house fronts (north / south)
  HUSS: V3(0, 0, -21.5),        // Huss's house (centre); his lawn is around (0, 0, -13)
  PAT: V3(26, 0, -21.5), LISA: V3(-26, 0, -21.5), GRAN: V3(-26, 0, 21.5), STALL: V3(-52, 0, 13.5),
  CROSS: 12,                    // crosswalk x
  SCHOOL: V3(124, 0, -24),
  CAVE: V3(0, 0, -306),         // the cave mouth (centre, ground level) in the mountain face
  BANNER: -14,                  // Dino Day banner x
};
const _tex = {};
const tex = (k, fn) => (_tex[k] = _tex[k] || fn());
const FONT = (px) => `900 ${px}px "TikTok Sans", "Rubik", sans-serif`;

// ------------------------------------------------------------------ textures
const grassTex = () => tex('grass', () => canvasTex(256, 256, (x) => { const R = rng(9); x.fillStyle = '#86cc5c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i++) { x.fillStyle = R() < 0.5 ? `rgba(60,140,50,${0.18 + R() * 0.22})` : `rgba(190,240,130,${0.16 + R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 3 + R() * 3); }
  for (let i = 0; i < 22; i++) { x.fillStyle = ['#ffffff', '#ffd54a', '#ff6b9a', '#b58bff'][i % 4]; x.beginPath(); x.arc(R() * 256, R() * 256, 2.2, 0, 7); x.fill(); } }, { repeat: [260, 260] }));
const asphaltTex = () => tex('asph', () => canvasTex(256, 256, (x) => { const R = rng(4); x.fillStyle = '#5b5f6b'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const g = R(); x.fillStyle = g < 0.5 ? 'rgba(40,42,50,0.35)' : 'rgba(140,145,158,0.3)'; x.fillRect(R() * 256, R() * 256, 2, 2); } }, { repeat: [80, 2] }));
const walkTex = () => tex('walk', () => canvasTex(256, 64, (x) => { x.fillStyle = '#e9e3d6'; x.fillRect(0, 0, 256, 64); x.strokeStyle = 'rgba(150,140,120,0.55)'; x.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 64); x.stroke(); } }, { repeat: [130, 1] }));
export const lawnTex = () => tex('lawn', () => canvasTex(256, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#79c04f' : '#97d86a'; x.fillRect(i * 32, 0, 32, 256); } }));
export const signTex = (text, bg = '#2f6fd6', fg = '#ffffff', w = 1024, h = 256, px = 150, border = '#ffffff') => tex('sign' + text + bg + fg + w + h, () => canvasTex(w, h, (x) => {
  x.fillStyle = border; roundRect(x, 0, 0, w, h, h * 0.18); x.fill(); x.fillStyle = bg; roundRect(x, h * 0.06, h * 0.06, w - h * 0.12, h * 0.88, h * 0.14); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(px); x.fillText(text, w / 2, h / 2 + px * 0.06); }));
const mountTex = () => tex('mount', () => canvasTex(64, 512, (x) => { const g = x.createLinearGradient(0, 512, 0, 0);
  g.addColorStop(0, '#4f9a45'); g.addColorStop(0.45, '#3f8a3f'); g.addColorStop(0.62, '#6f7a55'); g.addColorStop(0.8, '#8c8170'); g.addColorStop(1, '#a39a8a'); x.fillStyle = g; x.fillRect(0, 0, 64, 512);
  const R = rng(3); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(30,60,30,${R() * 0.25})`; x.fillRect(R() * 64, 180 + R() * 332, 3, 3); } }));
const awningTex = () => tex('awning', () => canvasTex(256, 64, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff5a5a'; x.fillRect(i * 32, 0, 32, 64); } }));
const starTex = () => tex('star', () => canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,240,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
const moonTex = () => tex('moon', () => canvasTex(256, 256, (x) => { x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); const R = rng(8);
  for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(210,196,150,${0.35 + R() * 0.3})`; x.beginPath(); x.arc(50 + R() * 156, 50 + R() * 156, 8 + R() * 22, 0, 7); x.fill(); } }));
export const glowTex2 = (c = '255,220,120') => tex('g2' + c, () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${c},0.95)`); g.addColorStop(0.35, `rgba(${c},0.45)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
export const glowSpr = (c, size, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex2(c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); return s; };

// ------------------------------------------------------------------ shared rig bits
const D = (h) => mat(h);
export function eyeBall(r, glow = null) { const g = new THREE.Group();
  const wm = glow ? new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: glow, emissiveIntensity: 0, roughness: 0.3 }) : mat('#ffffff', { roughness: 0.3 });
  const w = mesh(sphere(r, 18, 14), wm, { cast: false }); g.add(w);
  const pv = new THREE.Group(); g.add(pv);
  const p = mesh(sphere(r * 0.56, 14, 10), mat('#16161e', { roughness: 0.2 }), { cast: false }); p.position.z = r * 0.6; pv.add(p);
  const hl = mesh(sphere(r * 0.17, 8, 6), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.9 }), { cast: false }); hl.position.set(r * 0.2, r * 0.24, r * 1.08); pv.add(hl);
  g.userData = { w, pv, p, wm }; return g; }
// look: pupils turn inside the eye; blink: squash the eye
const eyeSet = (eyes, { look = [0, 0], blink = 0, size = 1, pupil = 1 } = {}) => eyes.forEach((e) => { const u = e.userData;
  u.pv.rotation.set(-look[1], look[0], 0); e.scale.set(size, size * Math.max(0.08, 1 - blink), size); u.p.scale.setScalar(pupil); });
const browSet = (brows, mood = 0, lift = 0) => brows.forEach((b, i) => { const sx = i ? 1 : -1; b.rotation.z = sx * 0.42 * mood; b.position.y = b.userData.y0 + lift; });
const claws = (par, n, r, h, x0, dx, y, z, col) => { for (let i = 0; i < n; i++) { const c = mesh(cone(r, h, 6), col); c.rotation.x = Math.PI / 2; c.position.set(x0 + i * dx, y, z); par.add(c); } };

// ------------------------------------------------------------------ T-Rex (also the Mega Rex): biped, tiny arms
export function rex({ body = '#5cbf4a', belly = '#e6efb0', back = '#3d8f3a', brow = '#24331f', spike = null, glowEyes = null, s = 1 } = {}) {
  const g = new THREE.Group(); const B = D(body), Bl = D(belly), Bk = D(back), W = mat('#fffbe8', { roughness: 0.4 }), Mo = D('#6a1a26'), To = D('#ff7a8a');
  const Sp = spike ? new THREE.MeshStandardMaterial({ color: spike, emissive: spike, emissiveIntensity: 0, roughness: 0.6 }) : Bk;
  const H = 3.0; const hips = new THREE.Group(); hips.position.y = H; g.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  const b = mesh(rbox(2.5, 2.6, 4.8, 0.7), B); b.position.set(0, 0.55, 0.5); b.rotation.x = -0.22; torso.add(b);
  const bel = mesh(rbox(1.9, 1.7, 3.5, 0.6), Bl); bel.position.set(0, 0.05, 0.95); bel.rotation.x = -0.22; torso.add(bel);
  const neck = new THREE.Group(); neck.position.set(0, 1.45, 2.5); torso.add(neck);
  const nm = mesh(rbox(1.75, 2.0, 1.9, 0.6), B); nm.position.set(0, 0.45, 0.35); neck.add(nm);
  const nb = mesh(rbox(1.3, 1.5, 1.1, 0.5), Bl); nb.position.set(0, 0.05, 0.9); neck.add(nb);
  const head = new THREE.Group(); head.position.set(0, 1.25, 0.75); neck.add(head);
  const skull = mesh(rbox(2.1, 1.5, 3.0, 0.5), B); skull.position.set(0, 0.4, 1.15); head.add(skull);
  const ridge = mesh(rbox(2.15, 0.36, 1.1, 0.15), Bk); ridge.position.set(0, 1.1, 0.55); head.add(ridge);
  const eyes = []; for (const sx of [-1, 1]) { const e = eyeBall(0.44, glowEyes); e.position.set(sx * 0.86, 0.98, 1.05); e.rotation.y = sx * 0.5; head.add(e); eyes.push(e); }
  const brows = []; for (const sx of [-1, 1]) { const bw = mesh(rbox(0.8, 0.17, 0.24, 0.06), D(brow)); bw.position.set(sx * 0.82, 1.52, 1.22); bw.userData.y0 = 1.52; head.add(bw); brows.push(bw); }
  for (const sx of [-1, 1]) { const n = mesh(sphere(0.1, 8, 6), D(brow)); n.position.set(sx * 0.36, 0.98, 2.62); head.add(n); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const tz = 2.45 - i * 0.36; if (tz < 1.0) continue; const tt = mesh(cone(0.09, 0.3, 5), W, { cast: false }); tt.rotation.x = Math.PI; tt.position.set(sx * (0.78 - (i === 0 ? 0.25 : 0)), -0.42, tz); head.add(tt); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.3, 0.15); head.add(jaw);
  const jm = mesh(rbox(1.85, 0.5, 2.6, 0.2), B); jm.position.set(0, -0.22, 1.2); jaw.add(jm);
  const mo = mesh(rbox(1.45, 0.1, 2.2, 0.04), Mo, { cast: false }); mo.position.set(0, 0.04, 1.25); jaw.add(mo);
  const tg = mesh(rbox(0.8, 0.14, 1.3, 0.06), To, { cast: false }); tg.position.set(0, 0.1, 1.05); jaw.add(tg);
  for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { const tt = mesh(cone(0.08, 0.26, 5), W, { cast: false }); tt.position.set(sx * 0.7, 0.12, 2.2 - i * 0.38); jaw.add(tt); }
  const arms = []; for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(sx * 1.1, 0.25, 2.35); torso.add(a);
    const ua = mesh(rbox(0.38, 0.95, 0.38, 0.12), B); ua.position.set(0, -0.3, 0.18); ua.rotation.x = -0.6; a.add(ua);
    const fa = mesh(rbox(0.32, 0.7, 0.32, 0.1), B); fa.position.set(0, -0.62, 0.62); fa.rotation.x = -1.35; a.add(fa);
    claws(a, 2, 0.06, 0.22, -0.08, 0.16, -0.66, 0.98, W); arms.push(a); }
  const legs = []; for (const sx of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(sx * 1.22, 0.1, 0.0); hips.add(hip);
    const th = mesh(rbox(1.25, 2.1, 1.75, 0.5), B); th.position.set(0, -0.62, 0.1); hip.add(th);
    const knee = new THREE.Group(); knee.position.set(0, -1.55, -0.15); hip.add(knee);
    const sh = mesh(rbox(0.75, 1.5, 0.8, 0.3), B); sh.position.set(0, -0.55, -0.15); sh.rotation.x = 0.25; knee.add(sh);
    const ankle = new THREE.Group(); ankle.position.set(0, -1.36, -0.35); knee.add(ankle);
    const ft = mesh(rbox(1.05, 0.4, 1.6, 0.15), B); ft.position.set(0, 0.0, 0.45); ankle.add(ft);
    claws(ankle, 3, 0.13, 0.4, -0.32, 0.32, -0.04, 1.35, W); legs.push({ hip, knee, ankle }); }
  const tail = []; let par = torso;
  for (let i = 0; i < 6; i++) { const k = i / 6; const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 0.6 : 0, i === 0 ? -1.6 : -1.15); par.add(seg);
    const w = lerp(1.95, 0.45, k), h = lerp(1.9, 0.4, k); const m = mesh(rbox(w, h, 1.45, Math.min(w, h) * 0.3), B); m.position.z = -0.6; seg.add(m);
    const sp = mesh(cone(0.22 * (1 - k * 0.6), 0.6 * (1 - k * 0.5), 4), Sp); sp.position.set(0, h / 2 + 0.15, -0.55); seg.add(sp);
    tail.push(seg); par = seg; }
  for (let i = 0; i < 5; i++) { const sp = mesh(cone(0.3 - i * 0.02, 0.8, 4), Sp); sp.position.set(0, 1.85 - i * 0.18 + (i < 2 ? 0.1 : 0), 1.6 - i * 0.85); torso.add(sp); }
  for (let i = 0; i < 2; i++) { const sp = mesh(cone(0.26, 0.6, 4), Sp); sp.position.set(0, 1.35, 0.2 - i * 0.55); neck.add(sp); }
  const u = g.userData = { kind: 'rex', hips, torso, neck, head, jaw, eyes, brows, arms, legs, tail, H, spikeMat: Sp, eyeMats: eyes.map((e) => e.userData.wm) };
  // pose: ph walk phase (rad), walk 0..1 amplitude (1.3 = run), sit 0..1, lean (+ = nose down), neckX/headX (- = up), headY, jaw 0..1,
  // armX, tailY (swing), mood (-1 sad .. +1 angry), lift (brows), look [x, y], blink, eye (size), pupil, t (for idle sway)
  u.pose = (p = {}) => { const ph = p.ph || 0, A = p.walk || 0, sit = clamp(p.sit || 0), t = p.t || 0;
    hips.position.y = lerp(H + A * 0.16 * Math.abs(Math.cos(ph)) - A * 0.12, H * 0.42, sit) + (p.bob || 0);
    hips.rotation.set(0, p.turn || 0, A * 0.05 * Math.sin(ph) + (p.roll || 0));
    torso.rotation.set((p.lean || 0) - 0.42 * sit + A * 0.03 * Math.sin(ph * 2), 0, 0);
    legs.forEach((l, i) => { const f = ph + i * Math.PI; const th = -A * 0.5 * Math.sin(f), kn = A * 0.75 * Math.max(0, Math.cos(f));
      l.hip.rotation.x = lerp(th, -1.25, sit); l.knee.rotation.x = lerp(kn, 2.2, sit); l.ankle.rotation.x = lerp(-(th + kn), -0.95, sit); });
    neck.rotation.set((p.neckX || 0) + 0.25 * sit, (p.headY || 0) * 0.4, 0); head.rotation.set(p.headX || 0, (p.headY || 0) * 0.6, p.headZ || 0);
    jaw.rotation.x = clamp(p.jaw || 0) * 0.78;
    arms.forEach((a, i) => { a.rotation.x = (p.armX || 0) + Math.sin(t * 6 + i) * 0.08 * (p.flail || 0); });
    tail.forEach((sg, i) => { sg.rotation.y = (p.tailY || 0) * 0.25 + Math.sin(ph - i * 0.7) * 0.07 * A + Math.sin(t * 1.6 - i * 0.6) * 0.04;
      sg.rotation.x = (i === 0 ? 0.12 : 0.03) - sit * (i === 0 ? -0.1 : 0.12) + (p.tailX || 0); });
    browSet(brows, p.mood || 0, p.lift || 0); eyeSet(eyes, { look: p.look || [0, 0], blink: p.blink || 0, size: p.eye || 1, pupil: p.pupil || 1 }); };
  u.glow = (k) => { u.eyeMats.forEach((m) => { m.emissiveIntensity = k; }); if (spike) Sp.emissiveIntensity = k * 0.8; };
  u.pose({}); g.scale.setScalar(s); return g; }

// ------------------------------------------------------------------ Triceratops: quadruped with frill + horns
export function trike({ body = '#f39a3c', belly = '#ffe0b0', frill = '#2fb5a3', rim = '#fff1c8', s = 1 } = {}) {
  const g = new THREE.Group(); const B = D(body), Bl = D(belly), F = D(frill), Rm = D(rim), Hn = mat('#fff6dc', { roughness: 0.4 });
  const H = 2.3; const hips = new THREE.Group(); hips.position.y = H; g.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  const b = mesh(rbox(2.9, 2.5, 4.9, 0.85), B); b.position.set(0, 0.25, 0); torso.add(b);
  const bel = mesh(rbox(2.3, 1.2, 3.9, 0.5), Bl); bel.position.set(0, -0.55, 0.1); torso.add(bel);
  for (let i = 0; i < 4; i++) { const sp = mesh(sphere(0.38, 10, 8), D('#d9782a')); sp.scale.set(1, 0.35, 1); sp.position.set((i % 2 ? 0.6 : -0.6), 1.45, 1.4 - i * 0.9); torso.add(sp); }
  const head = new THREE.Group(); head.position.set(0, 0.3, 2.45); torso.add(head);
  const sk = mesh(rbox(1.75, 1.45, 2.0, 0.45), B); sk.position.set(0, 0, 0.75); head.add(sk);
  const beak = mesh(rbox(0.9, 0.8, 0.9, 0.3), D('#c9762d')); beak.position.set(0, -0.15, 1.85); beak.rotation.x = 0.35; head.add(beak);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.5, 0.6); head.add(jaw);
  const jm = mesh(rbox(1.3, 0.4, 1.6, 0.15), B); jm.position.set(0, -0.15, 0.75); jaw.add(jm);
  const fr = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.25, 28, 1, false, -Math.PI / 2, Math.PI), F); fr.castShadow = true; fr.rotation.set(Math.PI / 2, 0, 0); fr.position.set(0, 0.55, 0.0);
  const frg = new THREE.Group(); frg.rotation.x = -0.45; frg.add(fr); head.add(frg);
  const rmm = mesh(torus(1.95, 0.14, 8, 28, Math.PI), Rm); rmm.position.set(0, 0.55, 0.0); frg.add(rmm);
  for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI; const c = mesh(cone(0.16, 0.45, 5), Rm); c.position.set(Math.cos(a) * 2.15, 0.55 + Math.sin(a) * 2.15, 0); c.rotation.z = a - Math.PI / 2; frg.add(c); }
  for (const sx of [-1, 1]) { const hn = mesh(cone(0.19, 1.6, 8), Hn); hn.position.set(sx * 0.48, 0.8, 1.05); hn.rotation.set(1.05, 0, -sx * 0.18); head.add(hn); }
  const nh = mesh(cone(0.16, 0.6, 8), Hn); nh.position.set(0, 0.45, 1.75); nh.rotation.x = 0.55; head.add(nh);
  const eyes = []; for (const sx of [-1, 1]) { const e = eyeBall(0.32); e.position.set(sx * 0.78, 0.38, 1.05); e.rotation.y = sx * 0.6; head.add(e); eyes.push(e); }
  const brows = []; for (const sx of [-1, 1]) { const bw = mesh(rbox(0.6, 0.13, 0.2, 0.05), D('#5a3a1a')); bw.position.set(sx * 0.74, 0.78, 1.18); bw.userData.y0 = 0.78; head.add(bw); brows.push(bw); }
  const legs = []; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = new THREE.Group(); l.position.set(sx * 1.12, -0.35, sz * 1.65); hips.add(l);
    const lm = mesh(rbox(0.9, 2.15, 0.9, 0.3), B); lm.position.y = -0.85; l.add(lm); const ft = mesh(rbox(1.05, 0.3, 1.15, 0.12), B); ft.position.set(0, -1.82, 0.08); l.add(ft);
    claws(l, 3, 0.1, 0.25, -0.3, 0.3, -1.85, 0.7, Hn); legs.push(l); }
  const tail = []; let par = torso;
  for (let i = 0; i < 3; i++) { const k = i / 3; const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 0.3 : 0, i === 0 ? -2.3 : -1.0); par.add(seg);
    const m = mesh(rbox(lerp(1.4, 0.4, k), lerp(1.3, 0.4, k), 1.2, 0.3), B); m.position.z = -0.5; seg.add(m); tail.push(seg); par = seg; }
  const u = g.userData = { kind: 'trike', hips, torso, head, jaw, eyes, brows, legs, tail, H };
  u.pose = (p = {}) => { const ph = p.ph || 0, A = p.walk || 0, t = p.t || 0;
    hips.position.y = H + A * 0.1 * Math.abs(Math.sin(ph * 2)) + (p.bob || 0); hips.rotation.set(0, p.turn || 0, A * 0.03 * Math.sin(ph));
    torso.rotation.x = p.lean || 0;
    legs.forEach((l, i) => { const f = ph + ((i === 0 || i === 3) ? 0 : Math.PI); l.rotation.x = -A * 0.45 * Math.sin(f); });
    head.rotation.set(p.headX || 0, p.headY || 0, 0); jaw.rotation.x = clamp(p.jaw || 0) * 0.5;
    tail.forEach((sg, i) => { sg.rotation.y = Math.sin(ph - i * 0.8) * 0.1 * A + Math.sin(t * 1.8 - i * 0.6) * 0.05 + (p.tailY || 0) * 0.3; sg.rotation.x = 0.12; });
    browSet(brows, p.mood || 0, p.lift || 0); eyeSet(eyes, { look: p.look || [0, 0], blink: p.blink || 0, size: p.eye || 1, pupil: p.pupil || 1 }); };
  u.pose({}); g.scale.setScalar(s); return g; }

// ------------------------------------------------------------------ Brontosaurus with the Mayor's house on its back
export function bronto({ body = '#8cc4ee', belly = '#e4f2ff', spots = '#5f97c8', house = true, s = 1 } = {}) {
  const g = new THREE.Group(); const B = D(body), Bl = D(belly), Sp = D(spots), Hn = mat('#fff6dc', { roughness: 0.4 });
  const H = 4.6; const hips = new THREE.Group(); hips.position.y = H; g.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  const b = mesh(rbox(4.4, 3.9, 8.6, 1.5), B); b.position.set(0, 0.95, 0); torso.add(b);
  const bel = mesh(rbox(3.4, 1.4, 6.6, 0.6), Bl); bel.position.set(0, -0.45, 0.2); torso.add(bel);
  for (let i = 0; i < 6; i++) { const sp = mesh(sphere(0.6, 10, 8), Sp); sp.scale.set(1, 0.3, 1.3); sp.position.set((i % 2 ? 1.4 : -1.4), 2.35, 2.6 - i * 1.0); sp.rotation.z = (i % 2 ? -0.5 : 0.5); torso.add(sp); }
  const neck = []; let par = torso;
  for (let i = 0; i < 9; i++) { const k = i / 9; const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 1.5 : 0, i === 0 ? 3.7 : 1.15); par.add(seg);
    const w = lerp(1.9, 0.95, k); const m = mesh(rbox(w, w, 1.45, w * 0.35), B); m.position.z = 0.55; seg.add(m); neck.push(seg); par = seg; }
  const head = new THREE.Group(); head.position.set(0, 0.1, 1.3); par.add(head);
  const hm = mesh(rbox(1.3, 1.1, 1.9, 0.45), B); hm.position.set(0, 0.15, 0.6); head.add(hm);
  const sm = mesh(torus(0.38, 0.06, 6, 16, Math.PI), D('#2b3d55')); sm.position.set(0, -0.12, 1.56); sm.rotation.set(0, 0, Math.PI); head.add(sm);
  const eyes = []; for (const sx of [-1, 1]) { const e = eyeBall(0.26); e.position.set(sx * 0.55, 0.45, 0.85); e.rotation.y = sx * 0.6; head.add(e); eyes.push(e); }
  const legs = []; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = new THREE.Group(); l.position.set(sx * 1.55, 0.2, sz * 2.8); hips.add(l);
    const lm = mesh(rbox(1.4, 4.7, 1.4, 0.45), B); lm.position.y = -2.3; l.add(lm); claws(l, 3, 0.12, 0.3, -0.38, 0.38, -4.6, 0.75, Hn); legs.push(l); }
  const tail = []; par = torso;
  for (let i = 0; i < 10; i++) { const k = i / 10; const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 1.0 : 0, i === 0 ? -4.2 : -1.25); par.add(seg);
    const w = lerp(2.2, 0.35, k); const m = mesh(rbox(w, w, 1.5, w * 0.35), B); m.position.z = -0.6; seg.add(m); tail.push(seg); par = seg; }
  let seat = null;
  if (house) { const hs = new THREE.Group(); hs.position.set(0, 2.95, -0.6); torso.add(hs); seat = hs;
    const wl = D('#fff1b8'), tr = D('#ffffff'), rf = D('#e2394c');
    const plat = mesh(rbox(4.8, 0.3, 5.6, 0.1), D('#b07a48')); plat.position.y = 0.0; hs.add(plat);
    const W = 4.2, Dd = 4.4, Hh = 3.3;
    const back = mesh(box(W, Hh, 0.25), wl); back.position.set(0, Hh / 2 + 0.15, -Dd / 2); hs.add(back);
    const front = mesh(box(W, Hh, 0.25), wl); front.position.set(0, Hh / 2 + 0.15, Dd / 2); hs.add(front);
    const door = mesh(rbox(1.1, 2.0, 0.12, 0.05), D('#2f6fd6')); door.position.set(0.9, 1.15, Dd / 2 + 0.12); hs.add(door);
    for (const sx of [-1, 1]) { // side walls with a window hole (z -0.8..0.8, y 1.1..2.5 above the floor)
      const parts = [[0.25, 1.1, Dd, 0.55 + 0.15, 0], [0.25, Hh - 2.5, Dd, 2.5 + (Hh - 2.5) / 2 + 0.15, 0], [0.25, 1.4, (Dd - 1.6) / 2, 1.8 + 0.15, -(Dd / 2 - (Dd - 1.6) / 4)], [0.25, 1.4, (Dd - 1.6) / 2, 1.8 + 0.15, (Dd / 2 - (Dd - 1.6) / 4)]];
      for (const [w, h, d, y, z] of parts) { const m = mesh(box(w, h, d), wl); m.position.set(sx * W / 2, y, z); hs.add(m); }
      for (const [w, h, y, z] of [[0.3, 0.16, 2.6 + 0.15, 0], [0.3, 0.16, 1.0 + 0.15, 0]]) { const m = mesh(box(w, h, 1.9), tr); m.position.set(sx * (W / 2 + 0.02), y, z); hs.add(m); }
      for (const z of [-0.88, 0.88]) { const m = mesh(box(0.3, 1.6, 0.16), tr); m.position.set(sx * (W / 2 + 0.02), 1.8 + 0.15, z); hs.add(m); }
      const fb = mesh(box(0.5, 0.35, 1.8), D('#8a5a3c')); fb.position.set(sx * (W / 2 + 0.3), 0.95 + 0.15, 0); hs.add(fb);
      for (let i = 0; i < 3; i++) { const fl = mesh(sphere(0.18, 8, 6), D(['#ff6fa8', '#ffd54a', '#ffffff'][i])); fl.position.set(sx * (W / 2 + 0.35), 1.2 + 0.15, -0.55 + i * 0.55); hs.add(fl); } }
    const roof = mesh(cone(3.75, 2.3, 4), rf); roof.rotation.y = Math.PI / 4; roof.position.y = Hh + 0.15 + 1.15; hs.add(roof);
    const ch = mesh(box(0.7, 1.6, 0.7), D('#b86a5a')); ch.position.set(1.1, Hh + 1.6, -0.9); hs.add(ch);
    const flr = mesh(box(W - 0.3, 0.1, Dd - 0.3), D('#c8a274')); flr.position.y = 0.2; hs.add(flr);
    const mb = mailbox('#2f6fd6'); mb.scale.setScalar(0.6); mb.position.set(-1.9, 0.15, 2.6); hs.add(mb); }
  const u = g.userData = { kind: 'bronto', hips, torso, neck, head, eyes, legs, tail, seat, H };
  u.pose = (p = {}) => { const ph = p.ph || 0, A = p.walk || 0, t = p.t || 0;
    hips.position.y = H + A * 0.12 * Math.abs(Math.sin(ph * 2)) + (p.bob || 0); hips.rotation.set(0, p.turn || 0, A * 0.04 * Math.sin(ph) + (p.roll || 0));
    torso.rotation.x = (p.lean || 0) + A * 0.02 * Math.sin(ph * 2);
    legs.forEach((l, i) => { const f = ph + ((i === 0 || i === 3) ? 0 : Math.PI); l.rotation.x = -A * 0.38 * Math.sin(f); });
    const nb = p.neckX ?? 0; neck.forEach((sg, i) => { sg.rotation.x = (i === 0 ? -0.95 : (i < 5 ? -0.06 : 0.07)) + nb * (i < 4 ? 0.25 : 0.05) + Math.sin(t * 1.3 - i * 0.4) * 0.012; sg.rotation.y = (p.headY || 0) * 0.08 + Math.sin(ph * 0.5 - i * 0.5) * 0.02 * A; });
    head.rotation.set(0.75 + (p.headX || 0), 0, 0);
    tail.forEach((sg, i) => { sg.rotation.y = Math.sin(ph - i * 0.6) * 0.08 * A + Math.sin(t * 1.4 - i * 0.5) * 0.03; sg.rotation.x = i === 0 ? 0.35 : (i < 5 ? 0.02 : -0.06); });
    eyeSet(eyes, { look: p.look || [0, 0], blink: p.blink || 0, size: p.eye || 1, pupil: p.pupil || 1 }); };
  u.pose({}); g.scale.setScalar(s); return g; }

// ------------------------------------------------------------------ Pterodactyl (Grandma's ride since 1962)
export function ptero({ body = '#9b6ad8', wing = '#c99cf0', crest = '#ff8a3d', s = 1 } = {}) {
  const g = new THREE.Group(); const B = D(body), Wm = mat(wing, { roughness: 0.8 }), Cr = D(crest), Bk = D('#ffcf6a');
  const torso = new THREE.Group(); torso.position.y = 0; g.add(torso);
  const b = mesh(rbox(1.15, 1.0, 2.4, 0.42), B); torso.add(b);
  const head = new THREE.Group(); head.position.set(0, 0.45, 1.35); torso.add(head);
  const sk = mesh(rbox(0.85, 0.75, 1.0, 0.3), B); sk.position.set(0, 0.05, 0.25); head.add(sk);
  const bk = mesh(cone(0.3, 2.1, 6), Bk); bk.rotation.x = Math.PI / 2; bk.position.set(0, -0.05, 1.75); head.add(bk);
  const cr = mesh(cone(0.26, 1.7, 5), Cr); cr.rotation.x = -2.05; cr.position.set(0, 0.55, -0.55); head.add(cr);
  const eyes = []; for (const sx of [-1, 1]) { const e = eyeBall(0.2); e.position.set(sx * 0.38, 0.22, 0.45); e.rotation.y = sx * 0.7; head.add(e); eyes.push(e); }
  const wings = []; for (const sx of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(sx * 0.5, 0.25, 0.35); torso.add(sh);
    const iw = mesh(rbox(3.1, 0.14, 1.9, 0.06), Wm); iw.position.set(sx * 1.55, 0, -0.25); sh.add(iw);
    const arm = mesh(rbox(3.1, 0.24, 0.26, 0.1), B); arm.position.set(sx * 1.55, 0.05, 0.62); sh.add(arm);
    const el = new THREE.Group(); el.position.set(sx * 3.05, 0, 0.3); sh.add(el);
    const ow = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0.35), new THREE.Vector2(sx * 3.4, -0.2), new THREE.Vector2(0, -1.7)]), { depth: 0.1, bevelEnabled: false }), Wm);
    ow.rotation.x = Math.PI / 2; ow.castShadow = true; el.add(ow);
    const oa = mesh(rbox(3.3, 0.2, 0.22, 0.08), B); oa.position.set(sx * 1.65, 0.05, 0.12); oa.rotation.y = sx * 0.15; el.add(oa);
    wings.push({ sh, el }); }
  const tl = mesh(cone(0.18, 1.6, 5), B); tl.rotation.x = -Math.PI / 2; tl.position.set(0, 0, -1.9); torso.add(tl);
  for (const sx of [-1, 1]) { const lg = mesh(rbox(0.16, 0.8, 0.16, 0.05), B); lg.position.set(sx * 0.32, -0.6, -0.8); lg.rotation.x = 0.7; torso.add(lg); }
  const seat = new THREE.Group(); seat.position.set(0, 0.55, -0.25); torso.add(seat);
  const sd = mesh(rbox(0.95, 0.22, 1.1, 0.08), D('#8a4a2a')); sd.position.y = -0.04; seat.add(sd);
  const u = g.userData = { kind: 'ptero', torso, head, eyes, wings, seat };
  u.pose = (p = {}) => { const ph = p.ph || 0, A = p.flap ?? 1;
    torso.position.y = -Math.sin(ph) * 0.35 * A + (p.bob || 0); torso.rotation.set(p.lean || 0, 0, p.roll || 0);
    wings.forEach((w, i) => { const sx = i ? 1 : -1; w.sh.rotation.z = sx * (0.12 + 0.6 * A * Math.sin(ph)); w.el.rotation.z = sx * (0.25 * A * Math.sin(ph - 0.7)); });
    head.rotation.set(p.headX || 0, p.headY || 0, 0); eyeSet(eyes, { look: p.look || [0, 0], blink: p.blink || 0, size: p.eye || 1 }); };
  u.pose({}); g.scale.setScalar(s); return g; }

// ------------------------------------------------------------------ Nugget the chicken (1.45 tall at s = 1)
export function chicken({ s = 1, bow = '#ff5fa2', body = '#fffaf0' } = {}) {
  const g = new THREE.Group(); const Wt = mat(body, { roughness: 0.85 }), Y = D('#ffb627'), R = D('#ef3b3b'), O = D('#ff9a1f');
  const rt = new THREE.Group(); g.add(rt);
  const bodyG = new THREE.Group(); bodyG.position.y = 0.58; rt.add(bodyG);
  const bm = mesh(sphere(0.42, 22, 16), Wt); bm.scale.set(1.0, 0.92, 1.12); bodyG.add(bm);
  for (let i = 0; i < 3; i++) { const f = mesh(rbox(0.1, 0.44, 0.2, 0.05), Wt); f.position.set((i - 1) * 0.11, 0.26, -0.4); f.rotation.set(-0.55, 0, (i - 1) * 0.4); bodyG.add(f); }
  const wings = []; for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * 0.37, 0.12, -0.02); bodyG.add(w);
    const wm = mesh(sphere(0.24, 12, 10), Wt); wm.scale.set(0.36, 0.78, 1.15); wm.position.set(sx * 0.03, -0.1, -0.06); w.add(wm); wings.push(w); }
  const neck = new THREE.Group(); neck.position.set(0, 0.3, 0.24); bodyG.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.22, 0.06); neck.add(head);
  const hm = mesh(sphere(0.27, 18, 14), Wt); head.add(hm);
  for (let i = 0; i < 3; i++) { const c = mesh(sphere(0.085 + (i === 1 ? 0.025 : 0), 10, 8), R); c.position.set(0, 0.27 + (i === 1 ? 0.04 : 0), 0.12 - i * 0.11); head.add(c); }
  const bw = new THREE.Group(); bw.position.set(0.17, 0.2, -0.04); bw.rotation.set(0, -0.5, 0.35); head.add(bw);
  for (const sx of [-1, 1]) { const c = mesh(cone(0.08, 0.16, 8), D(bow)); c.rotation.z = sx * Math.PI / 2; c.position.x = sx * 0.075; bw.add(c); }
  const kn = mesh(sphere(0.04, 8, 6), D(bow)); bw.add(kn);
  const beakU = mesh(cone(0.085, 0.2, 4), O); beakU.rotation.set(Math.PI / 2, Math.PI / 4, 0); beakU.position.set(0, 0.0, 0.33); beakU.scale.set(1, 1, 0.6); head.add(beakU);
  const beakL = new THREE.Group(); beakL.position.set(0, -0.04, 0.24); head.add(beakL);
  const bl = mesh(cone(0.07, 0.15, 4), O); bl.rotation.set(Math.PI / 2, Math.PI / 4, 0); bl.position.set(0, -0.0, 0.08); bl.scale.set(1, 1, 0.5); beakL.add(bl);
  const wt = mesh(sphere(0.06, 8, 6), R); wt.scale.set(0.8, 1.35, 0.8); wt.position.set(0, -0.16, 0.25); head.add(wt);
  const eyes = []; for (const sx of [-1, 1]) { const e = eyeBall(0.09); e.position.set(sx * 0.15, 0.07, 0.2); e.rotation.y = sx * 0.42; head.add(e); eyes.push(e); }
  const legs = []; for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.15, 0.26, 0.02); rt.add(l);
    const sh = mesh(cyl(0.035, 0.035, 0.28, 6), Y); sh.position.y = -0.13; l.add(sh);
    for (const a of [-0.5, 0, 0.5]) { const toe = mesh(box(0.04, 0.03, 0.17), Y); toe.position.set(Math.sin(a) * 0.07, -0.25, Math.cos(a) * 0.07); toe.rotation.y = a; l.add(toe); }
    legs.push(l); }
  const u = g.userData = { kind: 'chicken', rt, bodyG, neck, head, beakL, wings, eyes, legs };
  // pose: ph/walk (waddle), hop (height), peck 0..1, bawk 0..1, flap 0..1, puff, headX/headY, lean, look, blink, t
  u.pose = (p = {}) => { const ph = p.ph || 0, A = p.walk || 0, t = p.t || 0, fl = p.flap || 0;
    rt.position.y = (p.hop || 0) + A * 0.05 * Math.abs(Math.sin(ph)); rt.rotation.set(0, p.turn || 0, A * 0.12 * Math.sin(ph));
    bodyG.rotation.x = (p.lean || 0) + 0.5 * (p.peck || 0); const pf = 1 + (p.puff || 0) * 0.25; bodyG.scale.set(pf, pf, pf);
    legs.forEach((l, i) => { l.rotation.x = A * 0.6 * Math.sin(ph + i * Math.PI) - (p.tuck || 0) * 0.8; });
    neck.rotation.set((p.peck || 0) * 0.9 + (p.headX || 0), p.headY || 0, 0); head.rotation.set(0, 0, p.headZ || 0);
    beakL.rotation.x = clamp(p.bawk || 0) * 0.65; head.scale.setScalar(1 + clamp(p.bawk || 0) * 0.08);
    wings.forEach((w, i) => { const sx = i ? 1 : -1; w.rotation.z = sx * (fl * (0.6 + 0.6 * Math.sin(t * 38 + i))); });
    eyeSet(eyes, { look: p.look || [0, 0], blink: p.blink || 0, size: p.eye || 1, pupil: p.pupil || 1 }); };
  u.pose({}); g.scale.setScalar(s); return g; }

// ------------------------------------------------------------------ props
export function crate(size = 6, col = '#ff5fa2', rib = '#ffd54a') {
  const g = new THREE.Group(); const B = D(col), Rb = D(rib); const h = size * 0.86;
  const bx = mesh(box(size, h, size), B); bx.position.y = h / 2; g.add(bx);
  for (const [w, d] of [[size * 0.16, size * 1.012], [size * 1.012, size * 0.16]]) { const r = mesh(box(w, h * 1.003, d), Rb); r.position.y = h / 2; g.add(r); }
  const lid = new THREE.Group(); lid.position.y = h; g.add(lid);
  const lm = mesh(box(size * 1.08, size * 0.16, size * 1.08), B); lm.position.y = size * 0.08; lid.add(lm);
  for (const [w, d] of [[size * 0.16, size * 1.09], [size * 1.09, size * 0.16]]) { const r = mesh(box(w, size * 0.165, d), Rb); r.position.y = size * 0.08; lid.add(r); }
  for (const sx of [-1, 1]) { const lp = mesh(torus(size * 0.16, size * 0.05, 8, 16), Rb); lp.position.set(sx * size * 0.15, size * 0.27, 0); lp.rotation.set(0, Math.PI / 2, sx * 0.5); lp.scale.set(1, 1, 1); lid.add(lp); }
  const kn = mesh(sphere(size * 0.07, 10, 8), Rb); kn.position.y = size * 0.2; lid.add(kn);
  g.userData = { lid, h, size }; return g; }
export function saddle(col = '#8a4a2a') { const g = new THREE.Group(); const s = mesh(rbox(1.5, 0.3, 1.6, 0.12), D(col)); g.add(s);
  const hb = mesh(rbox(0.5, 0.5, 0.25, 0.1), D(col)); hb.position.set(0, 0.3, 0.65); g.add(hb); const bl = mesh(rbox(1.9, 0.08, 1.2, 0.03), D('#ffd54a')); bl.position.y = -0.18; g.add(bl); return g; }
export function sign(text, { bg = '#ffd54a', fg = '#1d1d24', w = 3.6, h = 1.2, post = 2.6, px = 150 } = {}) { const g = new THREE.Group();
  const t = signTex(text, bg, fg, 1024, Math.round(1024 * h / w), px, '#ffffff');
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), texMat(t)); f.position.set(0, post + h / 2, sx * 0.07); if (sx < 0) f.rotation.y = Math.PI; g.add(f); }
  const bd = mesh(box(w + 0.1, h + 0.1, 0.12), D('#ffffff')); bd.position.y = post + h / 2; g.add(bd);
  const p = mesh(box(0.18, post + h * 0.5, 0.18), D('#8a8f9a')); p.position.set(0, (post + h * 0.5) / 2, -0.12); g.add(p); return g; }
function roundTree(s = 1, seed = 1) { const g = new THREE.Group(); const R = rng(seed); const tr = mesh(cyl(0.3 * s, 0.45 * s, 4 * s, 8), D('#7a5136')); tr.position.y = 2 * s; g.add(tr);
  const cols = ['#3fae4f', '#4fbf5a', '#2f9a45']; for (let i = 0; i < 5; i++) { const a = i * 1.3 + R(); const r = (i ? 1.4 : 0) * s; const sp = mesh(sphere((1.7 + R() * 0.6) * s, 12, 9), mat(cols[i % 3], { flat: true })); sp.position.set(Math.cos(a) * r, (5 + R() * 1.2) * s, Math.sin(a) * r); g.add(sp); } return g; }
function fern(s = 1, seed = 1) { const g = new THREE.Group(); const R = rng(seed); const m = mat('#3c9a3f', { flat: true });
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + R() * 0.4; const L = (1.6 + R() * 0.6) * s; const lf = mesh(cone(0.32 * s, L, 4), m, { cast: false }); lf.scale.set(1, 1, 0.3);
    const pv = new THREE.Group(); pv.rotation.y = -a; g.add(pv); const p2 = new THREE.Group(); p2.rotation.z = -(0.7 + R() * 0.4); pv.add(p2); lf.position.y = L / 2; p2.add(lf); } return g; }
function school() { const g = new THREE.Group(); const wl = D('#f4d7a8'), tr = D('#ffffff'), rf = D('#c0392b');
  const b = mesh(box(30, 10, 13), wl); b.position.y = 5; g.add(b); const band = mesh(box(30.4, 0.6, 13.4), rf); band.position.y = 10.1; g.add(band);
  const tw = mesh(box(6, 6, 6), wl); tw.position.set(0, 13, 0); g.add(tw); const tr2 = mesh(cone(4.8, 4, 4), rf); tr2.rotation.y = Math.PI / 4; tr2.position.set(0, 18, 0); g.add(tr2);
  const bell = mesh(sphere(1.0, 12, 10), mat('#ffd54a', { metalness: 0.4, roughness: 0.3 })); bell.position.set(0, 13.4, 3.05); g.add(bell);
  for (const x of [-11, -6.5, 6.5, 11]) for (const y of [3.4, 7.4]) { const f = mesh(box(3.0, 2.2, 0.2), tr); f.position.set(x, y, 6.55); g.add(f); const gl = mesh(box(2.6, 1.8, 0.1), mat('#bfe6ff', { emissive: '#7fc8ff', emissiveIntensity: 0.15, roughness: 0.2 })); gl.position.set(x, y, 6.62); g.add(gl); }
  const door = mesh(rbox(4, 4.6, 0.3, 0.1), D('#2f6fd6')); door.position.set(0, 2.3, 6.6); g.add(door);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), texMat(signTex('SCHOOL', '#2f6fd6', '#ffffff', 1024, 205, 150))); sg.position.set(0, 8.2, 6.62); g.add(sg);
  const fp = mesh(cyl(0.12, 0.12, 14, 8), D('#d8dde6')); fp.position.set(18, 7, 8); g.add(fp); const fl = mesh(box(3, 1.9, 0.06), D('#ff5a5a')); fl.position.set(19.5, 13, 8); g.add(fl);
  return g; }
function stall() { const g = new THREE.Group(); const wd = D('#c58a4e');
  const ct = mesh(box(8, 2.2, 2.4), wd); ct.position.set(0, 1.1, 0); g.add(ct); const top = mesh(box(8.4, 0.25, 2.8), D('#f4efe6')); top.position.set(0, 2.3, 0); g.add(top);
  for (const sx of [-1, 1]) { const p = mesh(box(0.3, 5.4, 0.3), wd); p.position.set(sx * 3.9, 2.7, -1.0); g.add(p); const p2 = mesh(box(0.3, 4.6, 0.3), wd); p2.position.set(sx * 3.9, 2.3, 1.1); g.add(p2); }
  const aw = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.2, 3.4), new THREE.MeshStandardMaterial({ map: awningTex(), roughness: 0.8 })); aw.position.set(0, 4.95, 0.1); aw.rotation.x = 0.28; aw.castShadow = true; g.add(aw);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.5), texMat(signTex('PET SHOP', '#ff5a5a', '#ffffff', 1024, 220, 150))); sg.position.set(0, 6.3, -1.0); g.add(sg);
  const sb = mesh(box(7.2, 1.7, 0.2), D('#ffffff')); sb.position.set(0, 6.3, -1.12); g.add(sb);
  for (let i = 0; i < 3; i++) { const c = mesh(box(1.6, 1.2, 1.4), D('#e9c58a')); c.position.set(-2.6 + i * 2.6, 0.6, 2.2); g.add(c); }
  return g; }

// ------------------------------------------------------------------ the world
export function dinoWorld(E) {
  const root = new THREE.Group(); root.name = 'rexford'; E.scene.add(root);
  const st = new THREE.Group(); root.add(st); const R = rng(23);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; root.add(gr);
  const road = mesh(new THREE.PlaneGeometry(560, 12), new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 0); st.add(road);
  for (let x = -276; x < 280; x += 8) { if (Math.abs(x - DX.CROSS) < 5) continue; const d = mesh(box(3.4, 0.02, 0.3), D('#ffe07a'), { cast: false }); d.position.set(x, 0.05, 0); st.add(d); }
  for (const z of [-4.4, -2.2, 0, 2.2, 4.4]) { const c = mesh(box(4.2, 0.02, 1.2), D('#f7f7f2'), { cast: false }); c.position.set(DX.CROSS, 0.055, z); st.add(c); }
  for (const sd of [-1, 1]) { const cb = mesh(box(560, 0.3, 0.32), D('#cfc8b8')); cb.position.set(0, 0.15, sd * 6.0); st.add(cb);
    const sw = mesh(new THREE.BoxGeometry(560, 0.24, 3.0), new THREE.MeshStandardMaterial({ map: walkTex(), roughness: 0.9 })); sw.position.set(0, 0.12, sd * 7.65); sw.receiveShadow = true; st.add(sw); }
  const NH = [[-78, '#ffd9a0', '#e2574c', '#2f6fd6'], [-52, '#bfe6c8', '#2f8f5b', '#ff8a1f'], [-26, '#ffc8de', '#e86a92', '#6b4fa0'], [0, '#bfe0ff', '#ff8a1f', '#e2394c'], [26, '#fff1b8', '#7a5ce0', '#2fae62'], [52, '#d9ccff', '#3d8bd9', '#ffd54a'], [78, '#ffd0b8', '#2fae62', '#2f6fd6']];
  const SHs = [[-78, '#d9f0ff', '#3d8bd9', '#ff5fa2'], [-26, '#ffe4f0', '#c44d8a', '#2f8f5b'], [26, '#e8ffd9', '#e2574c', '#6b4fa0'], [52, '#fff0d0', '#2fae62', '#e2394c'], [78, '#f0e0ff', '#ff8a1f', '#2f6fd6']];
  for (const [list, sd] of [[NH, -1], [SHs, 1]]) for (const [x, wall, roof, door] of list) {
    const h = cottage({ wall, roof, door, w: 12, d: 9, h: 6.6 }); h.position.set(x, 0, sd * (17 + 4.5)); if (sd > 0) h.rotation.y = Math.PI; st.add(h);
    const dx = -sd * 2.4; // the door is at local x -2.4
    const path = mesh(box(2.4, 0.06, 7.6), D('#e3d9c6'), { cast: false }); path.position.set(x - (sd < 0 ? 2.4 : -2.4), 0.04, sd * 12.9); st.add(path);
    for (const [a, b] of [[-12, -4.0], [-0.8, 12]]) { const lo = sd < 0 ? x + a : x - b, hi = sd < 0 ? x + b : x - a; const f = picket(hi - lo, 1.3); f.position.set((lo + hi) / 2, 0, sd * 9.6); if (sd > 0) f.rotation.y = Math.PI; st.add(f); }
    const mb = mailbox(['#e2574c', '#2f6fd6', '#2fae62', '#ff8a1f'][Math.abs(x) % 4]); mb.position.set(x + (sd < 0 ? 4.5 : -4.5), 0, sd * 10.4); mb.rotation.y = sd < 0 ? 0 : Math.PI; st.add(mb);
    for (const fx of [-5.5, 5.5]) { const f = fern(0.8, x * 3 + fx); f.position.set(x + fx, 0, sd * 15.6); st.add(f); } }
  // lamps along both sidewalks, palms and round trees between and behind the houses
  for (let x = -91; x <= 91; x += 26) for (const sd of [-1, 1]) { const lp = new THREE.Group(); const p = mesh(cyl(0.14, 0.2, 8, 8), D('#2f5d50')); p.position.y = 4; lp.add(p);
    const hd = mesh(rbox(0.9, 0.6, 0.9, 0.2), D('#2f5d50')); hd.position.y = 8.2; lp.add(hd); const gl = mesh(sphere(0.34, 10, 8), mat('#fff3c4', { emissive: '#ffd98a', emissiveIntensity: 0.3 })); gl.position.y = 7.8; lp.add(gl);
    lp.position.set(x, 0, sd * 8.7); st.add(lp); }
  for (let x = -104; x <= 104; x += 26) for (const sd of [-1, 1]) { if (Math.abs(x + 13 - DX.STALL.x) < 6 && sd > 0) continue; const p = (Math.round(x / 26) % 2) ? palm(0.95 + R() * 0.25, 0.25, Math.round(x * 7 + sd)) : roundTree(0.9 + R() * 0.2, Math.round(x * 5 + sd));
    p.position.set(x + 13 + (R() - 0.5) * 2, 0, sd * (19 + R() * 4)); st.add(p); }
  for (let i = 0; i < 70; i++) { const sd = i % 2 ? 1 : -1; const x = -260 + (i * 7.7) % 520 + R() * 6, z = sd * (36 + R() * 60); const p = R() < 0.55 ? palm(1.0 + R() * 0.5, 0.2 + R() * 0.3, i + 50) : roundTree(1.0 + R() * 0.5, i + 90); p.position.set(x, 0, z); st.add(p); }
  for (let i = 0; i < 60; i++) { const sd = i % 2 ? 1 : -1; const f = fern(1.0 + R() * 0.6, i + 400); f.position.set(-250 + (i * 9.1) % 500, 0, sd * (27 + R() * 40)); st.add(f); }
  const sc = school(); sc.position.copy(DX.SCHOOL); sc.position.z = -24.5; st.add(sc);
  const dp = sign('DINO PARKING', { bg: '#2fae62', fg: '#ffffff', w: 4.8, h: 1.2, post: 2.4, px: 120 }); dp.position.set(DX.SCHOOL.x - 20, 0, -11); st.add(dp);
  const stl = stall(); stl.position.copy(DX.STALL); stl.rotation.y = Math.PI; st.add(stl);
  // the mountain (with the cave) and two smoking volcanoes far away
  const mt = mesh(sphere(1, 48, 28), new THREE.MeshStandardMaterial({ map: mountTex(), roughness: 0.95 }), { cast: false }); mt.scale.set(330, 210, 170); mt.position.set(0, -24, -478); root.add(mt);
  for (let i = 0; i < 40; i++) { const a = -1.25 + i / 39 * 2.5; const x = Math.sin(a) * 300, z = -478 + Math.cos(a) * 150; if (Math.abs(x) < 40) continue; const p = palm(2.2 + R() * 1.2, 0.15, i + 700); p.position.set(x, 0, z + 8); st.add(p); }
  const cave = new THREE.Group(); cave.position.copy(DX.CAVE); root.add(cave);
  const cm = new THREE.Mesh(new THREE.CircleGeometry(1, 40, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#07060a', fog: false })); cm.scale.set(26, 44, 1); cave.add(cm);
  for (let i = 0; i < 15; i++) { const a = i / 14 * Math.PI; const rk = mesh(sphere(1, 9, 7), mat(i % 2 ? '#8c8170' : '#7a7062', { flat: true }), { cast: false }); const r = 6 + R() * 4;
    rk.scale.set(r, r * 0.8, r * 0.9); rk.position.set(Math.cos(a) * 29, Math.sin(a) * 47 - 2, 1.5 + R() * 2); cave.add(rk); }
  cave.rotation.x = -0.18;
  const caveEyes = new THREE.Group(); caveEyes.position.set(0, 22, 1.5); cave.add(caveEyes);
  for (const sx of [-1, 1]) { const e = glowSpr('255,214,60', 9, 1); e.position.set(sx * 6.5, 0, 0); caveEyes.add(e); const c = mesh(sphere(1.6, 12, 10), mat('#ffe14a', { emissive: '#ffd23a', emissiveIntensity: 1.2 }), { cast: false }); c.scale.set(1, 0.55, 0.3); c.position.set(sx * 6.5, 0, 0.5); caveEyes.add(c); }
  caveEyes.visible = false;
  for (const [x, z, h] of [[-470, -560, 170], [520, -620, 200]]) { const v = mesh(cone(110, h, 28), D('#8a6a52'), { cast: false }); v.position.set(x, h / 2 - 2, z); root.add(v);
    const cr = mesh(cyl(24, 30, 10, 20), D('#5a3d30'), { cast: false }); cr.position.set(x, h - 22, z); root.add(cr); }
  bake(st);
  // Dino Day decorations (shown from the parade on)
  const parade = new THREE.Group(); root.add(parade);
  { const bn = new THREE.Group(); for (const sd of [-1, 1]) { const p = mesh(cyl(0.25, 0.25, 13, 8), D('#ffffff')); p.position.set(0, 6.5, sd * 7.2); bn.add(p); }
    const bt = signTex('DINO DAY!', '#ff5a5a', '#ffffff', 1024, 205, 150, '#ffd54a');
    for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.6), texMat(bt)); f.position.set(sx * 0.1, 11, 0); f.rotation.y = sx * Math.PI / 2; bn.add(f); }
    const bb = mesh(box(0.15, 2.8, 13.4), D('#ffd54a')); bb.position.y = 11; bn.add(bb); bn.position.x = DX.BANNER; parade.add(bn);
    const FC = ['#ff5a5a', '#ffd54a', '#2fb5a3', '#7a5ce0', '#ff8a3d', '#2f6fd6'];
    for (const x of [-66, -40, 38, 64]) for (let i = 0; i < 13; i++) { const z = -6.6 + i * 1.1, y = 9.2 - 1.2 * Math.sin((i / 12) * Math.PI); const f = mesh(cone(0.4, 0.75, 3), D(FC[i % 6]), { cast: false }); f.rotation.x = Math.PI; f.position.set(x, y - 0.35, z); parade.add(f); }
    for (let x = -91; x <= 91; x += 26) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const b = mesh(sphere(0.6, 12, 10), mat(FC[(i + Math.abs(x)) % 6], { roughness: 0.3 }), { cast: false }); b.scale.set(1, 1.2, 1); b.position.set(x + (i - 1) * 0.7, 9.4 + (i % 2) * 0.7, sd * 8.7); parade.add(b); } }
  parade.visible = false;
  // night sky: moon + stars (shown only in the night shot)
  const night = new THREE.Group(); E.scene.add(night); night.visible = false;
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ map: moonTex(), transparent: true, fog: false })); night.add(moon);
  const mg = glowSpr('255,240,190', 1, 0.55); night.add(mg);
  const sg = new THREE.BufferGeometry(); const sp = []; const SR = rng(77); for (let i = 0; i < 700; i++) { const a = SR() * Math.PI * 2, e = 0.05 + SR() * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: starTex(), size: 9, sizeAttenuation: true, transparent: true, depthWrite: false, fog: false, color: '#ffffff' })); night.add(stars);
  const dome = skyDome(); E.scene.add(dome);
  return { root, dome, parade, night, moon, moonGlow: mg, stars, cave, caveEyes };
}
