import { mesh, rbox, box, mat, THREE as T0 } from './lib.js';
import { stage, HUSS, TP, KID } from './stage.js';
import { FACE } from './chars.js';
import { skyDome } from './world_sun.js';
FACE.hd = true;
export const captionStyle = { mode: 'chunk', y: 0.7, size: 60, max: 2 };
const LOOK = { a: { top: '#2a7ad8', mid: '#58b4f0', bot: '#bfe6ff', fog: '#9fd4f6', fogN: 80, fogF: 380, hemi: ['#ffffff', '#a8b8d6', 1.5], sun: ['#fff2d8', 2.0], amb: 0.4, dir: [20, 40, 60] } };
export function buildShots(E) {
  const C = { dome: skyDome() }; E.scene.add(C.dome); const ST = stage(E, C, LOOK), { V, look, P, put, T } = ST;
  const EX = ['neutral', 'happy', 'joy', 'talk2', 'shocked', 'scared', 'wow', 'determined', 'angry', 'sad', 'cry', 'strain', 'smirk', 'unimpressed', 'huss', 'oneeye', 'squint', 'blink', 'yell', 'rage'];
  const UMA = { name: 'uma', skin: '#ffd9c4', shirt: '#ff4fae', style: 'stripes', stripe: '#ffffff', pants: '#7a3fd0', hair: 'bun', hairColor: '#5a2a9a', shoes: '#3fd0d8', face: { blush: true, lash: true, eye: '#8a4bff' }, scale: 0.6 };
  const CAST = [HUSS, UMA, TP(3), TP(1), KID(2), TP(10), KID(5), TP(7), KID(8)];
  const mk = (list, n) => ({ at: n * 10, name: 't' + n, noCaption: true, enter(E, s) { E.setEnv('keytown'); look('a'); s.h = list.map(([o, e], i) => { const c = i % 4, r = Math.floor(i / 4), h = P(Object.assign({}, o, { scale: 1, face: Object.assign({}, o.face, o === HUSS ? { eye: '#9a5416' } : {}) }), (c - 1.5) * 2.5, 0, (c - 1.5) * 2.5, 60, -r * 2.75); h.root.scale.setScalar(1); h.e = e; h.body.children.forEach((q) => { }); return h; }); E.focus(0, -2, 0); },
    update(E, lt, t, s) { s.h.forEach((h, i) => { h.apply({ armLx: 0, armRx: 0 }); h.setExpr(h.e); h.root.position.z = -Math.floor(i / 4) * 0.02 + Math.floor(i / 4) * 1.6; }); E.cam([0, -0.6, 34], [0, -0.6, 0], { fov: 26 }); C.dome.position.copy(E.camera.position); } });
  return [mk(EX.map((e) => [HUSS, e]), 0), mk(CAST.flatMap((o) => [[o, 'neutral'], [o, 'talk2']]).slice(0, 20), 1)];
}
