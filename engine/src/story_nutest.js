import { stage, TP } from './stage.js';
import { FACE } from './chars.js';
import { mesh, rbox, mat, clamp } from './lib.js';
FACE.hd = true;
import { nutWorld, walnut, hazelnut, peanut, squirrel, wagon, lens, giftBox, tub, duck, brush, spade, posterMesh, heli, N, nutHouse } from './world_nuts.js';
export const captionStyle = { mode: 'chunk', y: 0.7, size: 60, max: 2 };
const LOOK = { day: { top: '#1f7be8', mid: '#5cc0ff', bot: '#ffe0f0', fog: '#c8e4ff', fogN: 120, fogF: 520, hemi: ['#ffffff', '#b8a8e8', 1.4], sun: ['#fff0d0', 2.5], amb: 0.32, dir: [26, 40, 46] }, night: { top: '#0b0634', mid: '#3a1a8a', bot: '#a03ab8', fog: '#2a1668', fogN: 60, fogF: 340, hemi: ['#a8a0ff', '#4a2a90', 0.9], sun: ['#b8c4ff', 1.2], amb: 0.22, dir: [-20, 40, 34] } };
export function buildShots(E) {
  const C = nutWorld(E), ST = stage(E, C, LOOK), { P, look, V, put } = ST;
  const GARY = { name: 'gary', skin: '#f2c7a5', shirt: '#2fd07a', style: 'cardigan', tie: '#ff4f8f', pants: '#5a3fa8', hair: 'short', hairColor: '#6a3a1a', shoes: '#3a2448', scale: 0.98, hi: true, face: { eye: '#3f8fe0', beard: '#6a3a1a', beardA: 0.30 } };
  const CHAD = { name: 'chad', skin: '#dd9a68', shirt: '#ffffff', sleeves: '#dd9a68', style: 'plain', pants: '#2a2a6a', hair: 'short', hairColor: '#ffcf4a', shoes: '#ff3b5c', scale: 1.24, hi: true, face: { eye: '#1fa7b8', beard: '#c98a2a' } };
  const JESS = { name: 'jess', skin: '#f7cfb4', shirt: '#ff2f7a', style: 'plain', pants: '#ff2f7a', hair: 'long', hairColor: '#b8321e', shoes: '#ffffff', scale: 0.98, hi: true, face: { eye: '#2fa35a', lash: true, blush: true, lips: '#e0203f' } };
  const mk = (n, lk, f, cam) => ({ at: n * 10, name: 's' + n, noCaption: true, enter(E, s) { E.setEnv('keytown'); f(s); }, update(E, lt, t, s) { E.now = t; look(lk); for (const p of E.points) p.intensity = 0; s.up && s.up(t); cam(s); C.dome.position.copy(E.camera.position); } });
  const cam = (p, l, fov = 50) => () => { E.focus(...l); E.cam(p, l, { fov }); };
  return [
    mk(0, 'day', (s) => { C.show('street'); put(wagon(), 0, 0, 0); for (const q of [-1, 1]) put(walnut(4.25, { gold: true, seed: q }), q * 4.25, 6.9, 0, 0.1 * q); P(CHAD, 0, 9, 0, 60); for (let i = 0; i < 6; i++) P(TP(i), i % 2 ? 9.5 : -9.5, 4 - i * 3, 0, 8); }, cam([0, 5.2, 43], [0, 6.6, 4])),
    mk(1, 'day', (s) => { C.show('park'); for (const q of [-1, 1]) put(hazelnut(5.4), N.PARK + q * 5.7, 5.4, -4); }, cam([N.PARK - 6, 6, 34], [N.PARK, 7, -6])),
    mk(2, 'day', (s) => { C.show('stage'); const g = giftBox(4); put(g, N.STAGE + 2.4, 2.3, -4); g.userData.open(1); P(GARY, N.STAGE - 2.4, -2, N.STAGE - 2, 40, 2.35); P(JESS, N.STAGE - 5, 6, N.STAGE, -4); }, cam([N.STAGE, 7.5, 30], [N.STAGE, 7.2, -4])),
    mk(3, 'night', (s) => { C.show('room').userData.win.map = C.S.room.userData.tn; for (const q of [-1, 1]) { const p = peanut(0.5, { eye: q < 0 ? '#2fa35a' : '#2f86e0', seed: q }); put(p, N.ROOM + 2.2 + q * 0.46, 4.4, -5.2); p.rotation.x = -0.5; } P(GARY, N.ROOM - 1, 1, N.ROOM + 2, 30); }, cam([N.ROOM + 1, 7, 13], [N.ROOM + 0.5, 5.2, -5])),
    mk(4, 'day', (s) => { C.show('street'); const a = squirrel(); put(a, -2.4, 0, 6, 0.3); const b = squirrel({ mom: true, fur: '#e0702a' }); put(b, 1.8, 0, 6, -0.2); b.userData.lids(0.3, 0.3); for (const q of [-1, 1]) { const p = peanut(0.8, { eye: q < 0 ? '#2fa35a' : '#2f86e0', seed: q }); put(p, q * 1.0, 1.2, 9.4); } }, cam([0, 3.4, 17], [0, 2.4, 6], 40)),
    mk(5, 'day', (s) => { C.show('cut'); for (const q of [-1, 1]) { const p = peanut(2.4, { seed: q }); put(p, N.CUT + q * 2, -14, 2); } }, cam([N.CUT, -4, 44], [N.CUT, -5, 0])),
    mk(6, 'day', (s) => { C.show('isle'); }, cam([N.ISLE + 20, -20, 250], [N.ISLE, -40, 0], 50)),
    mk(7, 'day', (s) => { C.show('edge'); P(GARY, N.EDGE - 1.6, 2, N.EDGE + 2, 6, 0.1); P(JESS, N.EDGE + 1.8, 2, N.EDGE - 2, 6, 0.1); }, cam([N.EDGE, 5.4, 17], [N.EDGE, 3.8, 0], 46)),
  ];
}
