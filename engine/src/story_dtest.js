import { mesh, rbox, box, mat, THREE as T0 } from './lib.js';
import { stage, HUSS, TP, KID } from './stage.js';
import { skyDome } from './world_sun.js';
import { D } from './dances.js';
export const captionStyle = { mode: 'chunk', y: 0.7, size: 60, max: 2 };
const LOOK = { a: { top: '#241a5a', mid: '#5a3a9a', bot: '#a05ab0', fog: '#4a3a88', fogN: 80, fogF: 380, hemi: ['#d8d8ff', '#6a5aa6', 1.5], sun: ['#ffffff', 2.0], amb: 0.4, dir: [20, 40, 60] } };
export function buildShots(E) {
  const C = { dome: skyDome() }; E.scene.add(C.dome); const ST = stage(E, C, LOOK), { V, look, P, put, T } = ST;
  const G = new T.Group(); E.scene.add(G); const f = mesh(box(80, 1, 80), mat('#3a2f6a')); f.position.y = -0.5; G.add(f); f.receiveShadow = true;
  const SETS = ['floss,robot,griddy,run', 'squat,twist,disco,wave', 'headspin,huss,hop,wiggle', 'clap,glide,stomp,worm'];
  return SETS.map((q, n) => { const N = q.split(','); return { at: n * 10, name: 't' + n, noCaption: true, enter(E, s) { E.setEnv('keytown'); look('a'); s.h = N.map((n, i) => { const h = P(i % 2 ? TP(i * 3 + 1) : HUSS, (i % 2 - 0.5) * 6.4, 0, (i % 2 - 0.5) * 6.4, 60, i < 2 ? 0 : 7.8); h.root.scale.setScalar(1); if (n === 'worm') { h.root.rotation.y = 1.2; } return h; });
      for (let i = 0; i < 2; i++) { const p = put(mesh(box(17, 0.3, 5), mat('#5a4aa0')), 0, 7.65, 0); p.visible = N.length > 3 && i === 0; } E.focus(0, 6, 0); },
    update(E, lt, t, s) { const b = lt; s.h.forEach((h, i) => { h.apply(D[N[i]](b)); h.setExpr('happy'); }); if (n === 0) { E.auras.push({ obj: s.h[0], color: '#ff7a1a' }, { obj: s.h[1], color: '#00e5ff' }, { obj: s.h[2], color: '#ff2fd0' }, { obj: s.h[3], color: '#7dff3a' }); } E.cam([5, 9.5, 27], [0, 7.4, 0], { fov: 36 }); C.dome.position.copy(E.camera.position); } }; });
}
