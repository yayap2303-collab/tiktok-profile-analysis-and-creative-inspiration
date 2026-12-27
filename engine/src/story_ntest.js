import { stage, HUSS, TP, KID } from './stage.js';
import { neonWorld, trim, dressPrism, PRISM, grayOf, ribbon, FR } from './world_neon.js';
import { D } from './dances.js';
export const captionStyle = { mode: 'chunk', y: 0.7, size: 60, max: 2 };
export const LOOKN = { party: { top: '#12063c', mid: '#5a1ab0', bot: '#ff4ac0', fog: '#3c1478', fogN: 90, fogF: 420, hemi: ['#cdb8ff', '#6a34b8', 1.25], sun: ['#fff4ff', 2.1], amb: 0.42, dir: [14, 34, 40] } };
export function buildShots(E) {
  const C = neonWorld(E), ST = stage(E, C, LOOKN), { V, look, P, T } = ST;
  const mk = (o, c, x, z, tx, tz) => { const h = P(o, x, z, tx, tz); if (c) trim(h, c); return h; };
  const FL = { name: 'flash', skin: '#e8b48c', shirt: '#0ad0ff', style: 'plain', pants: '#4a16d8', hair: 'spiky', hairColor: '#ffe600', shoes: '#ff2fa0', scale: 1.0, hi: true, face: {} };
  const cams = [[[0, 3.0, 15.5], [0, 5.0, 0], 56], [[0, 13, 34], [0, 9, -10], 60], [[-6, 1.2, 9], [0.6, 3.6, -3], 54], [[5, 11.5, -13], [0, 11.2, -26], 50], [[0, 24, 12], [0, 0, -1], 50], [[1.5, 2.4, -7.5], [1.8, 2.5, 3], 46]];
  return cams.map((cm, n) => ({ at: n * 4, name: 'n' + n, noCaption: true, look: { refl: 1.0, grayWorld: n === 5 ? 1 : 0 }, enter(E, s) { E.setEnv('keytown'); look('party');
      s.fl = mk(FL, '#ffe600', -2.6, 0, -2.6, 40); s.hu = mk(HUSS, null, 2.2, 1.6, 2.2, 40); s.pr = P(PRISM, 0, -27.8, 0, 40, 7.5); dressPrism(s.pr); E.focus(0, 3, 0); C.scr.userData.show('vs', (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a0a78'); g.addColorStop(1, '#0a1a6a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 190px "TikTok Sans"'; x.fillStyle = '#ffe600'; x.fillText('FLASH', w / 2, h * 0.27); x.fillStyle = '#ffffff'; x.font = '900 110px "TikTok Sans"'; x.fillText('VS', w / 2, h * 0.53); x.font = '900 190px "TikTok Sans"'; x.fillStyle = '#ff7a1a'; x.fillText('HUSS', w / 2, h * 0.79); }); s.rb = ribbon('#ff7a1a'); E.add(s.rb); },
    update(E, lt, t, s) { const b = t * 126 / 60; C.play(b, t, { e: 1, crowd: { front: n === 5 } }); s.fl.apply(D.floss(b)); s.hu.apply(D.huss(b)); s.pr.apply({ legLx: -86, legRx: -86, knL: 86, knR: 86, legLz: -8, legRz: 8, bob: -0.35, armLx: -38, armRx: -38, elL: 62, elR: 62, armLz: -16, armRz: 16, headX: 6 }); if (n === 0) E.grays.push({ obj: s.hu, level: 1.6, line: 1 }); if (n === 5) E.grays.push({ obj: s.hu, keep: true }); if (n === 2) E.grays.push({ obj: s.fl, level: 3.4, line: 1, up: true }); s.fl.setExpr('smirk'); s.hu.setExpr('happy'); s.pr.setExpr('smirk');
      E.auras.push({ obj: s.fl, color: '#ffe600', k: 0.8 }); E.cam(cm[0], cm[1], { fov: cm[2] }); C.dome.position.copy(E.camera.position); s.rb.userData.set(V(2.2, 1.8, 1.6), V(-2.6, 3.4, 0), 0, n === 2 ? 1 : 0, t, E.camera); } }));
}
