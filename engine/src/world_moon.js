// MOON TOWN: a dome-house colony on the near side of the moon (Earth in the sky), a school with a
// launch field, and the Space Zoo on the dark side. Plus props: rockets, a pogo stick, bubble helmets,
// alien antennae and a space dog. Reusable by any moon episode.
import { THREE, mesh, rbox, box, sphere, cyl, cone, torus, mat, basic, canvasTex, labelTex, roundRect, rng, clamp, lerp } from './lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const MOON = {
  KIDHOUSE: V3(-14, 0, 20),     // Huss's dome (door faces +x, the road)
  AVA: V3(14, 0, 14), LEO: V3(-14, 0, -4), DOGH: V3(14, 0, -10), MAX: V3(14, 0, 34),
  SCHOOL: V3(0, 0, -72),        // school dome centre (facade faces +z)
  FIELD: V3(0, 0, -44),         // launch field centre (five pads along x)
  PADS: [-13, -6.5, 0, 6.5, 13],
  ZOO: V3(0, 0, -620),          // Space Zoo centre (globe exhibit)
  GLOBE_R: 11.0, GLOBE_Y: 13.6, // globe radius and centre height (pedestal top at 2.6)
  ORBIT: V3(2600, 0, 0),        // empty space high above the far side
};

// ------------------------------------------------------------------ textures
const regolithTex = () => canvasTex(512, 512, (x) => {
  const R = rng(11); x.fillStyle = '#a9acb3'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const v = 120 + Math.floor(R() * 90); x.fillStyle = `rgba(${v},${v},${v + 6},${0.25 + R() * 0.35})`; const s = 1 + R() * 3; x.fillRect(R() * 512, R() * 512, s, s); }
  for (let i = 0; i < 26; i++) { const cx = R() * 512, cy = R() * 512, r = 4 + R() * 22;
    x.strokeStyle = 'rgba(70,72,80,0.35)'; x.lineWidth = 2 + r * 0.12; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = 'rgba(235,236,240,0.35)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx - 1, cy - 1, r * 1.02, Math.PI * 0.9, Math.PI * 1.7); x.stroke(); }
}, { repeat: [56, 56] });

const earthTex = () => canvasTex(512, 256, (x) => {
  const R = rng(4); x.fillStyle = '#2b66d1'; x.fillRect(0, 0, 512, 256);
  const blob = (cx, cy, r, col) => { x.fillStyle = col; x.beginPath(); for (let a = 0; a <= 24; a++) { const t = a / 24 * Math.PI * 2, rr = r * (0.7 + R() * 0.5); x.lineTo(cx + Math.cos(t) * rr * 1.4, cy + Math.sin(t) * rr); } x.fill(); };
  for (const [cx, cy, r] of [[90, 90, 34], [120, 160, 26], [260, 80, 40], [300, 150, 30], [420, 110, 36], [200, 200, 18], [470, 60, 16]]) { blob(cx, cy, r, '#4caf50'); blob(cx + 8, cy + 6, r * 0.5, '#c8b26a'); }
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 14); x.fillRect(0, 242, 512, 14);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.4})`; x.beginPath(); x.ellipse(R() * 512, 20 + R() * 216, 14 + R() * 40, 4 + R() * 7, 0, 0, Math.PI * 2); x.fill(); }
});

const glowTex = (inner, outer = 'rgba(0,0,0,0)') => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const glowSprite = (color, size = 4, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(color), transparent: true, depthWrite: false, opacity, blending: THREE.AdditiveBlending })); s.scale.set(size, size, 1); return s; };

const spaceTex = () => canvasTex(1024, 512, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#05061a'); g.addColorStop(0.5, '#160b38'); g.addColorStop(1, '#05061a'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (const [cx, cy, r, c] of [[760, 190, 190, 'rgba(170,60,230,0.34)'], [640, 290, 160, 'rgba(40,120,255,0.26)'], [250, 220, 200, 'rgba(255,60,150,0.2)'], [450, 150, 130, 'rgba(60,200,255,0.14)'], [930, 300, 140, 'rgba(255,120,60,0.12)']]) {
    const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, 1024, 512); }
  const R = rng(77); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${0.15 + R() * 0.35})`; x.fillRect(R() * 1024, R() * 512, 1, 1); }
});

// fresnel glass: nearly clear in the middle, bright at the rim
export function glassMat({ color = '#e6f6ff', base = 0.05, rim = 0.7, power = 2.4 } = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(color) }, base: { value: base }, rim: { value: rim }, pw: { value: power } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; uniform float base; uniform float rim; uniform float pw; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), pw); gl_FragColor = vec4(c, clamp(base + rim * f, 0.0, 1.0)); \n#include <colorspace_fragment>\n}' });
}
// a thin specular streak on a glass sphere (a great-circle arc)
function streak(r, op = 0.55) { const a = new THREE.Mesh(new THREE.TorusGeometry(r * 0.985, Math.max(0.025, r * 0.022), 6, 40, 0.75), basic('#ffffff', { transparent: true, opacity: op, depthWrite: false }));
  a.rotation.set(0, -0.75, 1.75); a.renderOrder = 15; return a; }

// ------------------------------------------------------------------ props
const fin = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.25, -0.35); s.lineTo(1.05, 0.4); s.lineTo(0, 2.1); s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }); g.translate(0, 0, -0.08); return g; })();

// A cartoon rocket standing on its legs. kind: 'nose' (pointy), 'canopy' (glass bubble for a pilot), 'tub' (open hot tub on top)
export function rocket({ body = '#f4f4f4', accent = '#e23b3b', kind = 'nose', s = 1 } = {}) {
  const g = new THREE.Group(), R = kind === 'canopy' ? 1.32 : 1.05, base = 1.0, hullH = 4.6, top = base + hullH;
  const hull = mesh(cyl(R, R * 1.08, hullH, 32), mat(body, { roughness: 0.5 })); hull.position.y = base + hullH / 2; g.add(hull);
  for (const y of [base + 0.55, top - 0.5]) { const st = mesh(cyl(R * 1.025, R * 1.07, 0.34, 32), mat(accent, { roughness: 0.5 })); st.position.y = y; g.add(st); }
  const noz = mesh(cyl(0.55, 0.85, 0.8, 24), mat('#3b3f48', { roughness: 0.4, metalness: 0.4 })); noz.position.y = base - 0.3; g.add(noz);
  for (let i = 0; i < 3; i++) { const f = mesh(fin, mat(accent, { roughness: 0.5 })); const a = i * Math.PI * 2 / 3; const piv = new THREE.Group(); piv.rotation.y = a; f.position.set(R * 0.95, base - 0.85, 0); piv.add(f); g.add(piv); }
  const win = new THREE.Group(); win.position.set(0, base + hullH * 0.62, R * 1.0); g.add(win);
  const ring = mesh(torus(0.5, 0.11, 10, 28), mat('#c9ced8', { metalness: 0.5, roughness: 0.35 })); win.add(ring);
  const glass = mesh(new THREE.CircleGeometry(0.5, 28), mat('#6fc8ff', { emissive: '#2a7fd0', emissiveIntensity: 0.35, roughness: 0.15 })); glass.position.z = 0.01; win.add(glass);
  let canopy = null, tub = null, water = null;
  if (kind === 'nose') { const n = mesh(cone(R, 2.5, 32), mat(accent, { roughness: 0.5 })); n.position.y = top + 1.25; g.add(n);
    const tip = mesh(sphere(0.14, 12, 8), mat('#ffd54a', { emissive: '#ffb300', emissiveIntensity: 0.6 })); tip.position.y = top + 2.5; g.add(tip); }
  else if (kind === 'canopy') { const rim = mesh(torus(R * 0.98, 0.14, 10, 32), mat(accent)); rim.rotation.x = Math.PI / 2; rim.position.y = top; g.add(rim);
    canopy = new THREE.Mesh(new THREE.SphereGeometry(R * 0.98, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glassMat({ base: 0.05, rim: 0.65 }));
    canopy.position.y = top; canopy.renderOrder = 12; g.add(canopy); }
  else if (kind === 'tub') { tub = mesh(new THREE.CylinderGeometry(R * 1.45, R * 1.25, 0.9, 36, 1, true), mat(accent, { side: THREE.DoubleSide, roughness: 0.5 })); tub.position.y = top + 0.45; g.add(tub);
    const lip = mesh(torus(R * 1.45, 0.12, 8, 36), mat('#ffffff')); lip.rotation.x = Math.PI / 2; lip.position.y = top + 0.9; g.add(lip);
    water = mesh(new THREE.CircleGeometry(R * 1.38, 36), mat('#6fe0ff', { emissive: '#2bb6e6', emissiveIntensity: 0.45, roughness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.y = top + 0.72; g.add(water); }
  // exhaust
  const flame = new THREE.Group(); flame.position.y = base - 0.7; g.add(flame);
  const outer = new THREE.Mesh(cone(0.8, 3.4, 20), basic('#ff7a1a', { transparent: true, opacity: 0.85, additive: true, depthWrite: false })); outer.rotation.x = Math.PI; outer.position.y = -1.7; flame.add(outer);
  const inner = new THREE.Mesh(cone(0.45, 2.1, 16), basic('#fff1a0', { transparent: true, opacity: 0.95, additive: true, depthWrite: false })); inner.rotation.x = Math.PI; inner.position.y = -1.05; flame.add(inner);
  const fg = glowSprite('rgba(255,170,60,0.9)', 5); fg.position.y = -1.2; flame.add(fg);
  flame.visible = false;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 3; const leg = mesh(box(0.16, 1.5, 0.16), mat('#9aa0ab', { metalness: 0.4, roughness: 0.4 }));
    leg.position.set(Math.sin(a) * (R + 0.35), 0.62, Math.cos(a) * (R + 0.35)); leg.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); g.add(leg);
    const foot = mesh(cyl(0.28, 0.32, 0.12, 12), mat('#7b818c')); foot.position.set(Math.sin(a) * (R + 0.62), 0.06, Math.cos(a) * (R + 0.62)); g.add(foot); }
  g.scale.setScalar(s);
  g.userData = { flame, outer, inner, fg, canopy, tub, water, top, seatY: top - 1.55, win };
  return g;
}
export function setFlame(r, k, t = 0) { const u = r.userData; u.flame.visible = k > 0.01; if (!u.flame.visible) return;
  const f = 1 + 0.18 * Math.sin(t * 47) + 0.1 * Math.sin(t * 31 + 1); u.flame.scale.set(0.7 + 0.3 * k, k * f, 0.7 + 0.3 * k); u.fg.material.opacity = 0.9 * k; }

// pogo stick; origin at the rubber tip. Foot pegs at y=PEG, handlebar at y=HANDLE
export const POGO = { PEG: 1.45, HANDLE: 4.0 };
export function pogo() {
  const g = new THREE.Group(), lower = new THREE.Group(); g.add(lower);
  const low = mesh(cyl(0.075, 0.075, 1.5, 12), mat('#cfd4dc', { metalness: 0.7, roughness: 0.3 })); low.position.y = 0.75; lower.add(low);
  const tip = mesh(cyl(0.16, 0.2, 0.26, 14), mat('#1d1d22')); tip.position.y = 0.13; lower.add(tip);
  const up = mesh(cyl(0.1, 0.1, 2.7, 14), mat('#e2262b', { roughness: 0.45 })); up.position.y = 1.5 + 1.35; g.add(up);
  const pts = []; for (let i = 0; i <= 160; i++) { const k = i / 160, a = k * Math.PI * 2 * 7; pts.push(V3(Math.cos(a) * 0.24, 0.32 + k * 1.05, Math.sin(a) * 0.24)); }
  const spring = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.045, 6, false), mat('#e8ecf2', { metalness: 0.8, roughness: 0.25 })); g.add(spring);
  // foot plate: a bar behind the shaft where the rider's feet stand, joined to the shaft
  const peg = mesh(rbox(1.9, 0.14, 0.5, 0.05), mat('#1d1d22')); peg.position.set(0, POGO.PEG - 0.08, -0.95); g.add(peg);
  const arm = mesh(rbox(0.16, 0.14, 1.0, 0.04), mat('#1d1d22')); arm.position.set(0, POGO.PEG - 0.08, -0.48); g.add(arm);
  for (const s of [-1, 1]) { const pd = mesh(rbox(0.62, 0.06, 0.56, 0.02), mat('#ffd54a')); pd.position.set(s * 0.55, POGO.PEG, -0.95); g.add(pd); }
  const bar = mesh(cyl(0.085, 0.085, 3.3, 12), mat('#cfd4dc', { metalness: 0.7, roughness: 0.3 })); bar.rotation.z = Math.PI / 2; bar.position.y = POGO.HANDLE; g.add(bar);
  for (const s of [-1, 1]) { const gr = mesh(cyl(0.14, 0.14, 0.7, 12), mat('#1d1d22')); gr.rotation.z = Math.PI / 2; gr.position.set(s * 1.35, POGO.HANDLE, 0); g.add(gr); }
  g.userData = { spring, lower };
  return g;
}
// spring compression (0..0.5): the tip stays put, the rider comes down
export function setComp(p, c) { const u = p.userData, k = (1.05 - c) / 1.05; u.lower.position.y = c; u.spring.scale.y = k; u.spring.position.y = 0.32 + c - 0.32 * k; }
// put a kid on a pogo stick (feet on the pegs, hands on the bar)
export function mountPogo(ch) { const p = pogo(); p.position.set(0, -POGO.PEG, 0.95); ch.root.add(p); ch.pogo = p; return p; }
export const pogoPose = (squash = 1, wobble = 0) => ({ armLx: -42, armRx: -42, armLz: 3, armRz: -3, legLx: -2, legRx: -2, squash, roll: wobble, headX: -3 });

// glass bubble helmet around a character's head
export function helmet(ch, { r = 1.27, y = 0.9, ring = '#c9ced8' } = {}) {
  const hs = ch.o.headScale || 1;
  const gl = new THREE.Mesh(new THREE.SphereGeometry(r * hs, 40, 28), glassMat({ base: 0.04, rim: 0.62, power: 2.6 }));
  gl.position.y = y * hs; gl.renderOrder = 12; ch.head.add(gl);
  const hl = streak(r * hs, 0.5); gl.add(hl);
  const rg = mesh(torus(0.86 * hs, 0.15, 10, 32), mat(ring, { metalness: 0.5, roughness: 0.35 })); rg.rotation.x = Math.PI / 2; rg.position.y = -0.02; ch.head.add(rg);
  ch.helmet = gl; return gl;
}
// alien antennae with glowing tips
export function antennae(ch, color = '#ffe14a') {
  const hs = ch.o.headScale || 1;
  for (const s of [-1, 1]) { const st = mesh(cyl(0.05, 0.07, 1.1 * hs, 8), mat('#1d1d22')); st.position.set(s * 0.34 * hs, 1.68 * hs, 0); st.rotation.z = -s * 0.35; ch.head.add(st);
    const b = mesh(sphere(0.18 * hs, 14, 10), mat(color, { emissive: color, emissiveIntensity: 0.9 })); b.position.set(s * 0.56 * hs, 2.2 * hs, 0); ch.head.add(b); }
}
// a tiny camera an alien can hold; flash() returns the glow sprite
export function camera() { const g = new THREE.Group(); const b = mesh(rbox(0.9, 0.6, 0.4, 0.08), mat('#2b2b33')); g.add(b);
  const l = mesh(cyl(0.2, 0.22, 0.3, 16), mat('#111')); l.rotation.x = Math.PI / 2; l.position.z = 0.32; g.add(l);
  const f = glowSprite('rgba(255,255,255,1)', 3.2, 0); f.position.set(0.25, 0.2, 0.4); g.add(f); g.userData.flash = f; return g; }

// blocky space dog (origin at the feet)
export function dog(color = '#c8894e', withHelmet = true) {
  const g = new THREE.Group(), c = mat(color), d = mat('#6b4426');
  const body = mesh(rbox(1.0, 0.85, 1.8, 0.25), c); body.position.y = 1.05; g.add(body);
  const head = new THREE.Group(); head.position.set(0, 1.62, 0.95); g.add(head);
  const hm = mesh(rbox(0.95, 0.85, 0.85, 0.28), c); hm.position.y = 0.1; head.add(hm);
  const sn = mesh(rbox(0.52, 0.38, 0.42, 0.12), mat('#e7c39a')); sn.position.set(0, -0.06, 0.5); head.add(sn);
  const no = mesh(sphere(0.1, 10, 8), mat('#151515')); no.position.set(0, 0.06, 0.72); head.add(no);
  for (const s of [-1, 1]) { const e = mesh(sphere(0.08, 10, 8), mat('#151515')); e.position.set(s * 0.22, 0.25, 0.43); head.add(e);
    const ear = mesh(rbox(0.26, 0.55, 0.14, 0.06), d); ear.position.set(s * 0.44, 0.38, -0.05); ear.rotation.z = s * 0.35; head.add(ear); }
  for (const [x, z] of [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]]) { const l = mesh(rbox(0.3, 0.75, 0.3, 0.08), c); l.position.set(x, 0.38, z); g.add(l); }
  const tail = mesh(cyl(0.06, 0.1, 0.8, 8), c); tail.position.set(0, 1.55, -1.05); tail.rotation.x = -0.7; g.add(tail);
  const hel = new THREE.Mesh(new THREE.SphereGeometry(0.82, 28, 20), glassMat({ base: 0.04, rim: 0.6 }));
  hel.position.y = 0.15; hel.renderOrder = 12; if (withHelmet) head.add(hel);
  g.userData = { head, tail }; return g;
}

// ------------------------------------------------------------------ set pieces
function crater(r, col = '#9a9da5') {
  const g = new THREE.Group();
  const rim = mesh(torus(r, 0.22 * r, 8, 40), mat('#b4b7be', { flat: true })); rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1, 0.38); g.add(rim);
  const pit = mesh(new THREE.CircleGeometry(r * 0.98, 40), mat(col)); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.025; g.add(pit);
  return g;
}
function rock(R, s) { const m = mesh(new THREE.IcosahedronGeometry(s, 0), mat(['#8e9199', '#a3a6ad', '#7c7f87'][Math.floor(R() * 3)], { flat: true })); m.scale.set(1, 0.55 + R() * 0.4, 0.8 + R() * 0.4); m.rotation.set(R() * 3, R() * 3, R() * 3); return m; }

function porthole(parent, center, R, az, el, glow = '#ffe9a6') {
  const n = V3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)); const p = center.clone().addScaledVector(n, R + 0.02);
  const w = new THREE.Group(); w.position.copy(p); w.lookAt(p.clone().add(n)); parent.add(w);
  const fr = mesh(torus(0.72, 0.13, 10, 28), mat('#e9ebf0', { roughness: 0.4 })); w.add(fr);
  const gl = mesh(new THREE.CircleGeometry(0.72, 28), mat('#2c3e66', { emissive: glow, emissiveIntensity: 0.25, roughness: 0.2 })); gl.position.z = -0.02; w.add(gl);
  return gl;
}
export function domeHouse(body = '#f3f0e8', accent = '#ff8a1f', R = 4.6) {
  const g = new THREE.Group(), c = V3(0, 0.7, 0);
  const base = mesh(cyl(R + 0.35, R + 0.6, 0.7, 40), mat('#d4d7de')); base.position.y = 0.35; g.add(base);
  const dome = mesh(new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(body, { roughness: 0.6 })); dome.position.copy(c); g.add(dome);
  const band = mesh(torus(R * Math.cos(0.36), 0.17, 8, 56), mat(accent)); band.rotation.x = Math.PI / 2; band.position.y = 0.7 + R * Math.sin(0.36); g.add(band);
  const wins = [porthole(g, c, R, -0.75, 0.5), porthole(g, c, R, 0.75, 0.5), porthole(g, c, R, 2.3, 0.45)];
  const tun = mesh(rbox(3.0, 3.0, 2.8, 0.9), mat(body, { roughness: 0.6 })); tun.position.set(0, 1.5 + 0.2, R - 0.2); g.add(tun);
  const door = mesh(rbox(1.7, 2.3, 0.14, 0.3), mat(accent)); door.position.set(0, 1.55, R + 1.22); g.add(door);
  const dw = mesh(new THREE.CircleGeometry(0.33, 20), mat('#2c3e66', { emissive: '#ffe9a6', emissiveIntensity: 0.3 })); dw.position.set(0, 2.05, R + 1.3); g.add(dw);
  const ant = mesh(cyl(0.06, 0.08, 2.0, 8), mat('#9aa0ab', { metalness: 0.5 })); ant.position.set(R * 0.25, 0.7 + R + 0.6, 0); g.add(ant);
  const blink = mesh(sphere(0.16, 12, 8), mat('#ff3b3b', { emissive: '#ff2020', emissiveIntensity: 1 })); blink.position.set(R * 0.25, 0.7 + R + 1.65, 0); g.add(blink);
  const dish = mesh(cone(0.85, 0.35, 20), mat('#e9ebf0', { side: THREE.DoubleSide })); dish.position.set(-R * 0.35, 0.7 + R * 0.93, -0.4); dish.rotation.set(-0.6, 0, 0.5); g.add(dish);
  g.userData = { wins, blink, door };
  return g;
}
function pad(label = 'H') {
  const g = new THREE.Group();
  const p = mesh(cyl(2.9, 3.1, 0.22, 40), mat('#5d616b', { roughness: 0.7 })); p.position.y = 0.11; g.add(p);
  const t = canvasTex(256, 256, (x) => { x.fillStyle = '#5d616b'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#ffd54a'; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 108, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#ffd54a'; x.font = '900 130px "TikTok Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 128, 136); });
  const top = new THREE.Mesh(new THREE.CircleGeometry(2.8, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.23; top.receiveShadow = true; g.add(top);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const l = mesh(sphere(0.12, 8, 6), mat('#9ff0ff', { emissive: '#4fd8ff', emissiveIntensity: 0.9 })); l.position.set(Math.cos(a) * 2.95, 0.25, Math.sin(a) * 2.95); g.add(l); }
  return g;
}
function sign(text, { w = 6, h = 1.6, bg = '#1b2440', fg = '#ffffff', glow = null, post = 2.4, font } = {}) {
  const g = new THREE.Group();
  const tex = labelTex(text, { w: 1024, h: Math.round(1024 * h / w), bg, fg, glow, font: font || `900 ${Math.round(1024 * h / w * 0.6)}px "TikTok Sans", sans-serif`, radius: 30 });
  const b = mesh(rbox(w + 0.2, h + 0.2, 0.2, 0.08), mat('#2b2f3a')); b.position.y = post + h / 2; g.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow ? 0.55 : 0.12 }));
  f.position.set(0, post + h / 2, 0.11); g.add(f);
  if (post > 0) for (const s of [-1, 1]) { const p = mesh(cyl(0.09, 0.09, post, 8), mat('#9aa0ab')); p.position.set(s * w * 0.38, post / 2, 0); g.add(p); }
  return g;
}
function plant(R, glow) {
  const g = new THREE.Group(), kind = Math.floor(R() * 3);
  if (kind === 0) { for (let i = 0; i < 5; i++) { const h = 1.2 + R() * 2.2; const c = mesh(cone(0.28, h, 6), mat('#7b3fd0', { emissive: '#4a1a99', emissiveIntensity: 0.4, flat: true })); c.position.set((R() - 0.5) * 1.2, h / 2, (R() - 0.5) * 1.2); c.rotation.set((R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5); g.add(c); } }
  else { const h = 1.6 + R() * 2.6; const st = mesh(cyl(0.1, 0.16, h, 8), mat('#2f8f6a')); st.position.y = h / 2; st.rotation.z = (R() - 0.5) * 0.3; g.add(st);
    const col = kind === 1 ? '#3dffd8' : '#ff4fd8'; const b = mesh(sphere(0.55 + R() * 0.35, 18, 12), mat(col, { emissive: col, emissiveIntensity: 0.85 })); b.position.y = h + 0.3; g.add(b); glow.push(b);
    const sp = glowSprite(kind === 1 ? 'rgba(61,255,216,0.55)' : 'rgba(255,79,216,0.55)', 4.2); sp.position.y = h + 0.3; g.add(sp); }
  return g;
}

// ------------------------------------------------------------------ the world
export function moonWorld(E) {
  const root = new THREE.Group(); root.name = 'moon'; E.scene.add(root);
  const R = rng(3);
  // ground
  const gt = regolithTex();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshStandardMaterial({ map: gt, color: '#ffffff', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const road = mesh(new THREE.PlaneGeometry(9, 118), mat('#8a8d95', { roughness: 0.95 }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.015, -6); root.add(road);
  for (let z = 50; z > -60; z -= 6) { const d = mesh(new THREE.PlaneGeometry(0.35, 2.4), mat('#e7e9ee', { emissive: '#9ff0ff', emissiveIntensity: 0.15 }), { cast: false }); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.03, z); root.add(d); }
  // houses
  const H = [[MOON.KIDHOUSE, '#f3f0e8', '#ff8a1f', Math.PI / 2], [MOON.AVA, '#ffe3f1', '#ff4f9a', -Math.PI / 2], [MOON.LEO, '#e3fff0', '#22b573', Math.PI / 2],
    [MOON.DOGH, '#fff4d6', '#ffb300', -Math.PI / 2], [MOON.MAX, '#e9e3ff', '#7d3cff', -Math.PI / 2], [V3(-14, 0, 40), '#e6f0ff', '#3f7bff', Math.PI / 2], [V3(-14, 0, -22), '#fff', '#e23b3b', Math.PI / 2]];
  const houses = H.map(([p, b, a, ry]) => { const h = domeHouse(b, a); h.position.copy(p); h.rotation.y = ry; root.add(h); return h; });
  const pads = {};
  for (const [k, p, side] of [['AVA', MOON.AVA, 1], ['LEO', MOON.LEO, -1], ['DOGH', MOON.DOGH, 1], ['MAX', MOON.MAX, 1]]) { const pd = pad(); pd.position.set(p.x + side * 1.5, 0, p.z - 9.5); root.add(pd); pads[k] = pd.position.clone(); }
  // Huss's yard: a "POGO PARKING" sign instead of a pad
  const pp = sign('POGO PARKING', { w: 3.6, h: 0.9, bg: '#ff8a1f', fg: '#ffffff', post: 1.6 }); pp.position.set(MOON.KIDHOUSE.x + 6.2, 0, MOON.KIDHOUSE.z - 4.2); pp.rotation.y = Math.PI / 2 - 0.4; root.add(pp);
  // school + clock + flag
  const S = MOON.SCHOOL;
  const sd = mesh(new THREE.SphereGeometry(13, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e9eef7', { roughness: 0.6 })); sd.position.set(S.x, 0.7, S.z); root.add(sd);
  const sb = mesh(cyl(13.4, 13.8, 0.7, 48), mat('#d4d7de')); sb.position.set(S.x, 0.35, S.z); root.add(sb);
  const fac = mesh(rbox(16, 7.5, 3, 0.5), mat('#3f7bff', { roughness: 0.6 })); fac.position.set(S.x, 3.75, S.z + 12.2); root.add(fac);
  const ssign = sign('MOON SCHOOL', { w: 11, h: 1.9, bg: '#ffffff', fg: '#1b2440', post: 0 }); ssign.position.set(S.x, 5.0, S.z + 13.8); root.add(ssign);
  const tower = mesh(rbox(6, 6.4, 3.4, 0.4), mat('#3f7bff', { roughness: 0.6 })); tower.position.set(S.x, 7.5 + 3.0, S.z + 11.6); root.add(tower);
  const tcap = mesh(cone(3.2, 2.6, 4), mat('#ff8a1f')); tcap.rotation.y = Math.PI / 4; tcap.position.set(S.x, 13.7 + 1.3, S.z + 11.6); root.add(tcap);
  const sdoor = mesh(rbox(4.4, 4.6, 0.3, 0.4), mat('#1b2440', { emissive: '#ffe9a6', emissiveIntensity: 0.12 })); sdoor.position.set(S.x, 2.3, S.z + 13.75); root.add(sdoor);
  const clock = new THREE.Group(); clock.position.set(S.x, 10.6, S.z + 13.45); root.add(clock);
  const cf = mesh(cyl(2.3, 2.3, 0.4, 40), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.15 })); cf.rotation.x = Math.PI / 2; clock.add(cf);
  const cr = mesh(torus(2.3, 0.22, 10, 40), mat('#1b2440')); clock.add(cr);
  // the tower box is 6 wide: the clock (r 2.3) sits on its front face
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const tk = mesh(box(0.14, i % 3 ? 0.3 : 0.55, 0.05), mat('#1b2440')); tk.position.set(Math.sin(a) * 1.85, Math.cos(a) * 1.85, 0.22); tk.rotation.z = -a; clock.add(tk); }
  const hand = (len, w) => { const p = new THREE.Group(); p.position.z = 0.26; const m = mesh(box(w, len, 0.05), mat('#e23b3b')); m.position.y = len / 2; p.add(m); clock.add(p); return p; };
  const minute = hand(1.75, 0.14), hour = hand(1.15, 0.2); hour.rotation.z = -Math.PI * 2 * (8.75 / 12); minute.rotation.z = -Math.PI * 2 * 0.75;
  const fp = mesh(cyl(0.1, 0.1, 9, 8), mat('#cfd4dc', { metalness: 0.6 })); fp.position.set(S.x + 10.5, 4.5, S.z + 16); root.add(fp);
  const flag = mesh(rbox(3, 1.8, 0.06, 0.03), mat('#ff8a1f')); flag.position.set(S.x + 12.05, 8.0, S.z + 16); root.add(flag);
  // launch field
  const F = MOON.FIELD; const fieldPads = MOON.PADS.map((x) => { const p = pad(); p.position.set(F.x + x, 0, F.z); root.add(p); return p.position.clone(); });
  // fuel station (closed)
  const fs = new THREE.Group(); fs.position.set(-27, 0, -40); fs.rotation.y = Math.PI / 2; root.add(fs);
  const fb = mesh(rbox(7, 4.5, 5, 0.4), mat('#e9eef7')); fb.position.y = 2.25; fs.add(fb);
  const can = mesh(rbox(10, 0.5, 7, 0.2), mat('#e23b3b')); can.position.set(0, 5.6, 4); fs.add(can);
  for (const s of [-1, 1]) { const col = mesh(cyl(0.25, 0.25, 5.4, 10), mat('#cfd4dc')); col.position.set(s * 4.4, 2.7, 6.8); fs.add(col); }
  const pump = mesh(rbox(1.2, 2.4, 0.9, 0.2), mat('#e23b3b')); pump.position.set(0, 1.2, 6.6); fs.add(pump);
  const fsign = sign('FUEL', { w: 4, h: 1.2, bg: '#e23b3b', fg: '#ffffff', post: 0 }); fsign.position.set(0, 6.6, 7.4); fs.add(fsign);
  const closed = sign('CLOSED', { w: 2.6, h: 0.9, bg: '#ffffff', fg: '#e23b3b', post: 0 }); closed.position.set(0, 2.9, 7.2); closed.rotation.z = 0.12; fs.add(closed);
  // craters + rocks (kept off the road, pads and buildings)
  const busy = [[0, -6, 6, 64], [MOON.SCHOOL.x, MOON.SCHOOL.z, 18, 18], [F.x, F.z, 20, 7], [-27, -40, 9, 9]];
  const free = (x, z, r) => !busy.some(([bx, bz, w, d]) => Math.abs(x - bx) < w + r && Math.abs(z - bz) < d + r) && !H.some(([p]) => Math.hypot(x - p.x, z - p.z) < 9 + r);
  for (let i = 0; i < 70; i++) { const r = 1.2 + R() * 5.5, x = (R() - 0.5) * 220, z = 60 - R() * 200; if (!free(x, z, r)) continue; const c = crater(r); c.position.set(x, 0, z); root.add(c); }
  for (let i = 0; i < 160; i++) { const s = 0.25 + R() * 1.1, x = (R() - 0.5) * 200, z = 60 - R() * 190; if (!free(x, z, s)) continue; const k = rock(R, s); k.position.set(x, s * 0.3, z); root.add(k); }
  // ---------------- the Space Zoo (dark side) ----------------
  const Z = MOON.ZOO, zoo = new THREE.Group(); zoo.position.copy(Z); root.add(zoo);
  const plaza = mesh(new THREE.CircleGeometry(34, 64), mat('#4b4560', { roughness: 0.9 }), { cast: false }); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; zoo.add(plaza);
  for (let i = 0; i < 3; i++) { const ring = mesh(torus(12 + i * 8, 0.12, 6, 96), mat('#b36bff', { emissive: '#9b4dff', emissiveIntensity: 0.9 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; zoo.add(ring); }
  const ped = mesh(cyl(6.2, 7.2, 2.6, 56), mat('#2e2845', { roughness: 0.5 })); ped.position.y = 1.3; zoo.add(ped);
  const pedRing = mesh(torus(6.25, 0.16, 8, 64), mat('#3dffd8', { emissive: '#3dffd8', emissiveIntensity: 1 })); pedRing.rotation.x = Math.PI / 2; pedRing.position.y = 2.55; zoo.add(pedRing);
  const pedRing2 = mesh(torus(7.0, 0.12, 8, 64), mat('#b36bff', { emissive: '#9b4dff', emissiveIntensity: 1 })); pedRing2.rotation.x = Math.PI / 2; pedRing2.position.y = 0.6; zoo.add(pedRing2);
  const GY = MOON.GLOBE_Y, GR = MOON.GLOBE_R;
  const back = new THREE.Mesh(new THREE.SphereGeometry(GR - 0.08, 64, 32), new THREE.MeshBasicMaterial({ map: spaceTex(), side: THREE.BackSide, fog: false })); back.position.y = GY; zoo.add(back);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(GR, 72, 40), glassMat({ base: 0.03, rim: 0.55, power: 2.2 }));
  glass.position.y = GY; glass.renderOrder = 14; zoo.add(glass);
  const inner = new THREE.Group(); inner.position.y = GY; zoo.add(inner);
  { const Rs = rng(5), n = 420, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = Rs() * 2 - 1, a = Rs() * Math.PI * 2, q = Math.sqrt(1 - u * u), r = GR * (0.86 + Rs() * 0.1); pos[i * 3] = Math.cos(a) * q * r; pos[i * 3 + 1] = u * r; pos[i * 3 + 2] = Math.sin(a) * q * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, color: '#ffffff', transparent: true, opacity: 0.95, fog: false, depthWrite: false })); inner.add(pts); }
  const mini = new THREE.Mesh(new THREE.SphereGeometry(1.05, 40, 28), new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.7, emissive: '#1a3d8a', emissiveIntensity: 0.35, fog: false })); mini.position.set(-5.6, 3.6, -6.8); inner.add(mini);
  const ringed = new THREE.Group(); ringed.position.set(5.8, -2.2, -6.2); ringed.rotation.set(0.5, 0, -0.35); inner.add(ringed);
  ringed.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 20), new THREE.MeshStandardMaterial({ color: '#ffb35c', emissive: '#d9733a', emissiveIntensity: 0.35, roughness: 0.6, fog: false })));
  { const rg = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.75, 48), new THREE.MeshStandardMaterial({ color: '#ffe0a8', emissive: '#a07040', emissiveIntensity: 0.3, side: THREE.DoubleSide, transparent: true, opacity: 0.85, fog: false })); rg.rotation.x = Math.PI / 2; ringed.add(rg); }
  { const Rr = rng(8); for (let i = 0; i < 7; i++) { const a = Rr() * Math.PI * 2, e = (Rr() - 0.5) * 2.2, r = 6.4 + Rr() * 2.4; const k = rock(Rr, 0.25 + Rr() * 0.4); k.position.set(Math.cos(a) * r, e, Math.sin(a) * r); inner.add(k); } }
  const ghl = streak(GR, 0.45); ghl.position.y = GY; zoo.add(ghl); const ghl2 = streak(GR * 0.97, 0.25); ghl2.rotation.set(0, -0.55, 1.95); ghl2.position.y = GY; zoo.add(ghl2);
  // exhibit sign
  const st = canvasTex(1024, 512, (x) => { x.fillStyle = '#1b1430'; roundRect(x, 0, 0, 1024, 512, 40); x.fill(); x.strokeStyle = '#3dffd8'; x.lineWidth = 16; roundRect(x, 14, 14, 996, 484, 32); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.font = '900 190px "TikTok Sans", sans-serif'; x.fillText('HUMAN KID', 512, 200);
    x.fillStyle = '#ff4f6d'; x.font = '900 96px "TikTok Sans", sans-serif'; x.fillText('DO NOT FEED', 512, 380); });
  const ex = new THREE.Group(); ex.position.set(5.2, 0, 13.6); ex.rotation.y = -0.22; zoo.add(ex);
  const exb = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshStandardMaterial({ map: st, emissive: '#ffffff', emissiveMap: st, emissiveIntensity: 0.6 })); exb.position.y = 5.0; ex.add(exb);
  const exf = mesh(rbox(5.8, 3.0, 0.15, 0.06), mat('#2b2f3a')); exf.position.set(0, 5.0, -0.09); ex.add(exf);
  const exp = mesh(cyl(0.12, 0.12, 3.6, 8), mat('#9aa0ab')); exp.position.y = 1.8; ex.add(exp);
  // gate
  const gate = new THREE.Group(); gate.position.set(0, 0, 30); zoo.add(gate);
  for (const s of [-1, 1]) { const p = mesh(cyl(0.8, 1.0, 10, 20), mat('#2e2845')); p.position.set(s * 10, 5, 0); gate.add(p); const o = mesh(sphere(1.1, 18, 12), mat('#3dffd8', { emissive: '#3dffd8', emissiveIntensity: 1 })); o.position.set(s * 10, 10.8, 0); gate.add(o); }
  const arch = mesh(torus(10, 0.45, 12, 48, Math.PI), mat('#b36bff', { emissive: '#9b4dff', emissiveIntensity: 0.6 })); arch.position.y = 6; gate.add(arch);
  const zsign = sign('SPACE ZOO', { w: 11, h: 2.6, bg: '#1b1430', fg: '#7CFF6B', glow: '#7CFF6B', post: 0 }); zsign.position.set(0, 13.4, 0); gate.add(zsign);
  // other exhibits in the background
  const enc = (x, z, label) => { const e = new THREE.Group(); e.position.set(x, 0, z); zoo.add(e);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const p = mesh(cyl(0.12, 0.12, 2.6, 8), mat('#9aa0ab')); p.position.set(Math.cos(a) * 6, 1.3, Math.sin(a) * 6); e.add(p); }
    const top = mesh(torus(6, 0.1, 6, 48), mat('#9aa0ab')); top.rotation.x = Math.PI / 2; top.position.y = 2.5; e.add(top);
    const sg = sign(label, { w: 4.2, h: 1.1, bg: '#1b1430', fg: '#ffffff', post: 2.2 }); sg.position.set(0, 0, 6.6); e.add(sg); return e; };
  const cowPen = enc(-24, -10, 'MOON COW'), slugPen = enc(24, -8, 'SPACE SLUG');
  const slug = mesh(new THREE.CapsuleGeometry(1.1, 3.2, 8, 16), mat('#9bff5a', { emissive: '#4fbf2a', emissiveIntensity: 0.3 })); slug.rotation.z = Math.PI / 2; slug.position.set(0, 1.1, 0); slugPen.add(slug);
  const cow = new THREE.Group(); cowPen.add(cow);
  { const b = mesh(rbox(3, 1.8, 1.6, 0.4), mat('#ffffff')); b.position.y = 2; cow.add(b); for (const [x, z] of [[-1, 0.5], [1, 0.5], [-1, -0.5], [1, -0.5]]) { const l = mesh(rbox(0.4, 1.3, 0.4, 0.1), mat('#ffffff')); l.position.set(x, 0.65, z); cow.add(l); }
    const h = mesh(rbox(1.1, 1.1, 1.1, 0.3), mat('#ffffff')); h.position.set(1.9, 2.6, 0); cow.add(h); for (const [x, z, r] of [[-0.6, 0.81, 0.4], [0.5, -0.81, 0.35]]) { const s = mesh(new THREE.CircleGeometry(r, 16), mat('#1d1d1d')); s.position.set(x, 2.1, z); if (z < 0) s.rotation.y = Math.PI; cow.add(s); }
    const hl = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), glassMat()); hl.position.set(1.9, 2.65, 0); hl.renderOrder = 12; cow.add(hl); }
  const zglow = [];
  for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, r = 12 + R() * 22; if (Math.abs(Math.sin(a)) * r < 4 && Math.cos(a) > 0) continue; const p = plant(R, zglow); p.position.set(Math.sin(a) * r, 0, Math.cos(a) * r - 4); zoo.add(p); }
  const lamps = []; for (const [x, z] of [[-7, 14], [7, 14], [-14, 2], [14, 2]]) { const p = mesh(cyl(0.12, 0.16, 5, 8), mat('#2e2845')); p.position.set(x, 2.5, z); zoo.add(p);
    const o = mesh(sphere(0.55, 16, 10), mat('#fff3c4', { emissive: '#ffd98a', emissiveIntensity: 1.2 })); o.position.set(x, 5.2, z); zoo.add(o); const sp = glowSprite('rgba(255,220,150,0.7)', 4); sp.position.set(x, 5.2, z); zoo.add(sp); lamps.push(o); }
  // ---------------- sky (follows the camera) ----------------
  const sky = new THREE.Group(); sky.name = 'moonSky'; E.scene.add(sky);
  const starLayer = (n, size, seed, op) => { const Rs = rng(seed), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = Rs() * 2 - 1, a = Rs() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos[i * 3] = Math.cos(a) * s * 820; pos[i * 3 + 1] = Math.abs(u) * 820 * 0.98 + 10; pos[i * 3 + 2] = Math.sin(a) * s * 820; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size, sizeAttenuation: false, color: '#ffffff', transparent: true, opacity: op, fog: false, depthWrite: false })); p.frustumCulled = false; sky.add(p); return p; };
  const stars = [starLayer(2200, 2.4, 1, 0.85), starLayer(260, 4.2, 2, 1.0), starLayer(900, 2.0, 9, 0.7)];
  const earth = new THREE.Mesh(new THREE.SphereGeometry(62, 48, 32), new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.8, emissive: '#1a3d8a', emissiveIntensity: 0.25, fog: false }));
  earth.position.set(-230, 200, -620); earth.rotation.set(0.3, 2.2, 0.1); sky.add(earth);
  const eg = glowSprite('rgba(120,180,255,0.55)', 190); eg.position.copy(earth.position); eg.material.fog = false; sky.add(eg);
  // fake earthlight on the earth sphere (sun from the right)
  const API = {
    root, sky, ground, houses, pads, fieldPads, clock: { minute, hour, group: clock }, fuelStation: fs,
    setClock(h, m) { minute.rotation.z = -Math.PI * 2 * (m / 60); hour.rotation.z = -Math.PI * 2 * (((h % 12) + m / 60) / 12); }, zoo, globe: { glass, back }, zglow, lamps, earth, stars,
    globeCenter: Z.clone().add(V3(0, GY, 0)), inner, exhibitSign: ex, gate,
    dark(on) { earth.visible = !on; eg.visible = !on; stars[2].visible = on; },
    tick(E, t) { sky.position.copy(E.camera.position); earth.rotation.y = 2.2 + t * 0.02;
      houses.forEach((h, i) => { h.userData.blink.material.emissiveIntensity = (Math.sin(t * 3 + i) > 0.6) ? 1.6 : 0.15; });
      zglow.forEach((b, i) => { b.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 2.2 + i); }); inner.rotation.y = t * 0.05; },
  };
  return API;
}
