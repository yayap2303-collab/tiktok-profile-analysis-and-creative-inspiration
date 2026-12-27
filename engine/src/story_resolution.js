// "In this town, every New Year's resolution comes true at midnight. Except mine."  (the stuck countdown ball)
import * as P from './props.js';
import { mesh, rbox, box, sphere, cyl, cone, torus, mat, labelTex, canvasTex, texMat, clamp, lerp, smooth, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const PATRICK = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const BAKER = { skin: '#f2c7a5', shirt: '#ffffff', style: 'chef', pants: '#e9e9ef', hat: 'chef', shoes: '#2b2b2b', face: { mustache: true }, hairColor: '#3b2a1e' };
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });
const SUMMER = (i) => Object.assign(TOWNFOLK(i), { scarf: null, style: i % 2 ? 'plain' : 'stripes', shortSleeves: true, pants: ['#e8c07a', '#5b8fd6', '#f0f0f0', '#7a9a5a'][i % 4] });

const H = Math.PI / 2, YEL = '#ffe14a', GOLD = '#ffc93c';
const D2R = Math.PI / 180;

export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const L = (id) => E.line(id), W = (id, i) => L(id).words[i].s;
  const TR = [-9.5, 61.5];                  // town Christmas tree, in front of the hall (hall at z=75)
  E.scene.updateMatrixWorld(true);

  // ---------------- persistent set dressing ----------------
  const tree = P.bigTree(0.85); tree.position.set(TR[0], 0, TR[1]); E.town.root.add(tree);
  const nyTex = labelTex('HAPPY NEW YEAR', { w: 1024, h: 170, bg: '#16123a', fg: '#ffd54a', font: '900 116px "TikTok Sans", sans-serif', glow: '#ffb300', border: '#ffd54a', radius: 18 });
  const clock = E.hall.userData.clock;
  const setClock = (h, m) => { clock.minP.rotation.z = -m / 60 * Math.PI * 2; clock.hourP.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };

  // ---------------- lighting ----------------
  const wm = E.town.windowMats, lamps = E.town.lampBulbs;
  const tb = tree.userData.bulbs, tstar = tree.userData.star;
  const town = (E, k = 1, sky = 1) => {
    wm.forEach(m => { m.emissiveIntensity = k; }); lamps.forEach(b => { b.material.emissiveIntensity = 0.05 + 2.45 * k; });
    E.town.xmas.forEach(im => { im.material.emissiveIntensity = 0.08 + 2.12 * k; });
    E.town.partySignMat.emissiveIntensity = 0.03 + 1.57 * k; E.town.partyWinMat.emissiveIntensity = 1.4 * k;
    tb.forEach((b, i) => { b.material.emissiveIntensity = k > 0.5 ? 1.4 : 0; }); tstar.material.emissiveIntensity = k > 0.5 ? 2.1 : 0;
    E.hemi.intensity = lerp(0.4, 0.85, sky); E.sun.intensity = lerp(0.45, 0.95, sky); E.amb.intensity = lerp(0.07, 0.18, sky);
  };
  const night = (E, k = 1, sky = 1) => { E.setEnv('winter-night'); town(E, k, sky); };
  const warm = (E, i, pos, k = 18, d = 14, c = '#ffcf7a') => { E.points[i].position.copy(pos); E.points[i].color.set(c); E.points[i].intensity = k; E.points[i].distance = d; };
  const square = (E, k = 1) => { night(E, k); warm(E, 0, V(1, 9, 62), 60, 40, '#ffd9a0'); warm(E, 1, V(TR[0] + 2, 6, TR[1] - 4), 30, 18, '#ffcf7a'); E.focus(1, 0, 64); };
  const day = (E) => { E.setEnv('winter-day'); town(E, 0, 1); E.hemi.intensity = 1.35; E.sun.intensity = 2.9; E.amb.intensity = 0.22; };
  const summer = (E) => { E.setEnv('summer-day'); town(E, 0, 1); E.hemi.intensity = 1.6; E.sun.intensity = 3.0; E.amb.intensity = 0.26; tree.visible = false; };

  // ---------------- fx helpers ----------------
  const puff = (E, ch, t0, o = {}) => E.breath(t0, E.mouthPos(ch), E.facing(ch).applyAxisAngle(V(0, 1, 0), o.turn || 0).add(V(0, o.up ?? 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, o));
  const sparks = (E, t0, pos, n = 7, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t0; E.breath(t0 + (i % 3) * 0.025, pos, V(Math.cos(a), 0.55 + Math.sin(a * 1.7) * 0.5, Math.sin(a)), Object.assign({ size: 0.15, life: 0.5, spread: 1.5, rise: 0.4, color: YEL, opacity: 0.95, glow: 1.6, n: 1 }, o)); } };
  const glowTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  const glowSp = (s, c, o) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return sp; };
  const glow = (E, s = 4, c = '#fff3c0', o = 1) => E.add(glowSp(s, c, o));
  const sprite = (E, tex, w, h) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); sp.scale.set(w, h, 1); sp.renderOrder = 11; return E.add(sp); };
  const btex = {}, bw = (txt) => Math.max(256, 70 + txt.length * 60);
  const bubTex = (txt, fg = '#16161d') => btex[txt + fg] || (btex[txt + fg] = labelTex(txt, { w: bw(txt), h: 128, bg: '#ffffff', fg, font: '900 84px "TikTok Sans", sans-serif', border: fg, radius: 44 }));
  const bubble = (E, txt, h = 0.6, fg) => { const sp = sprite(E, bubTex(txt, fg), h * bw(txt) / 128, h); sp.userData.h = h; sp.userData.txt = txt; sp.visible = false; return sp; };
  const popBub = (sp, t, t0, pos, t1 = 1e9) => { const k = clamp((t - t0) / 0.16); sp.visible = k > 0 && t < t1; if (!sp.visible) return; const s = 0.4 + 0.6 * backOut(k), h = sp.userData.h;
    sp.scale.set(h * bw(sp.userData.txt) / 128 * s, h * s, 1); if (pos) sp.position.copy(pos); };
  const popSp = (sp, t, t0, w, h, t1 = 1e9) => { const k = clamp((t - t0) / 0.18); sp.visible = k > 0 && t < t1; const s = 0.3 + 0.7 * backOut(k); sp.scale.set(w * s, h * s, 1); return k; };
  const whiteM = mat('#ffffff');
  const noCast = (h) => { (h.root || h).traverse(c => { if (c.isMesh) c.castShadow = false; }); return h; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const hussPuffs = (E, ch, id, o = {}, a = 0, b = 99) => E.hussTimes(id).slice(a, b).forEach((t0, i) => puff(E, ch, t0, Object.assign({ turn: (i % 3 - 1) * 0.45 }, o)));
  const inflate = (h, k) => h.body.scale.set(1 + 0.55 * k, 1 + 0.25 * k, 1 + 0.55 * k);
  // golden "wish granted" swirl around a character
  const granted = (E, h, t0, n = 10) => { const p = h.root.position; for (let i = 0; i < n; i++) { const a = i * 2.39996;
    E.breath(t0 + i * 0.04, V(p.x + Math.cos(a) * 1.6, 0.4 + i * 0.45, p.z + Math.sin(a) * 1.6), V(-Math.sin(a), 0.5, Math.cos(a)), { size: 0.2, life: 0.8, spread: 1.4, rise: 0.8, color: GOLD, opacity: 0.95, glow: 1.8, n: 1 }); } };
  const poof = (E, pos, t0, n = 8, s = 1) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; E.breath(t0, V(pos.x, pos.y + (i % 3) * 0.6 * s, pos.z), V(Math.cos(a), 0.25, Math.sin(a)), { size: 1.1 * s, life: 0.6, spread: 2.0 * s, rise: 0.4, color: '#ffffff', opacity: 0.9, glow: 0.3, n: 1 }); } };

  // ---------------- confetti / fireworks ----------------
  const CONF = ['#ff4fa3', '#3fd2ff', '#ffd23f', '#7a5cff', '#4cff8a', '#ff7a3f', '#ffffff'];
  const confM = CONF.map(c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
  const confetti = (E, c, n = 60, spread = 10, top = 12, seed = 3) => { const R = rng(seed), g = new T.Group(); E.add(g);
    const list = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.22, 0.32), confM[i % confM.length]); g.add(m);
      list.push({ m, x: c.x + (R() - 0.5) * spread, z: c.z + (R() - 0.5) * spread, y0: top + R() * 6, v: 1.6 + R() * 1.4, w: R() * 6, ph: R() * 6 }); }
    return { g, list, update(t) { for (const p of list) { const y = p.y0 - ((t * p.v + p.ph) % (p.y0 + 1)); p.m.position.set(p.x + Math.sin(t * 2 + p.ph) * 0.4, y, p.z + Math.cos(t * 1.7 + p.ph) * 0.4); p.m.rotation.set(t * p.w, t * p.w * 0.7, p.ph); } } }; };
  const spark = (E, c, s = 0.7) => glow(E, s, c, 1);
  const rocket = (E, t0, p0, p1, c, o = {}) => { const dur = o.dur ?? 0.9, n = o.n ?? 26, r = o.r ?? 7, head = spark(E, '#fff2c8', 0.9), trail = [0, 1, 2, 3].map(() => spark(E, '#ffd27a', 0.55));
    const parts = []; const R = rng(o.seed ?? Math.floor(t0 * 100));
    for (let i = 0; i < n; i++) { const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u); parts.push({ sp: spark(E, i % 3 === 0 ? '#ffffff' : c, o.size ?? 1.1), d: V(s * Math.cos(th), u, s * Math.sin(th)), k: 0.75 + R() * 0.25 }); }
    const flash = glow(E, r * 2.6, c, 0.9);
    return { t0, update(t) { const a = (t - t0) / dur; const up = a >= 0 && a < 1; head.visible = up; trail.forEach((tr, i) => { const b = a - (i + 1) * 0.06; tr.visible = up && b > 0; if (tr.visible) tr.position.lerpVectors(p0, p1, easeOut(b)); tr.material.opacity = 0.7 - i * 0.15; });
      if (up) head.position.lerpVectors(p0, p1, easeOut(a));
      const b = (t - t0 - dur) / (o.life ?? 1.5); const on = b >= 0 && b < 1;
      flash.visible = on && b < 0.25; flash.position.copy(p1); flash.material.opacity = 0.9 * (1 - b / 0.25);
      parts.forEach(p => { p.sp.visible = on; if (!on) return; const e = easeOut(Math.min(1, b * 1.6)); p.sp.position.copy(p1).addScaledVector(p.d, r * p.k * e); p.sp.position.y -= b * b * 3.0; p.sp.material.opacity = (1 - b) * (0.6 + 0.4 * Math.sin(t * 40 + p.k * 20)); }); } }; };
  const show = (E, rs, t) => rs.forEach(r => r.update(t));
  const salvo = (E, t0, n = 4, o = {}) => Array.from({ length: n }, (_, i) => rocket(E, t0 + i * (o.gap ?? 0.22), V((i % 2 ? 1 : -1) * (2 + i * 1.7), 2, 66 + (i % 3) * 3), V((i % 2 ? 1 : -1) * (3 + i * 2.6), 19 + (i % 3) * 3.5, 72 + (i % 2) * 4), CONF[i % 6], Object.assign({ r: 6.5, seed: 7 + i }, o)));

  // ---------------- the square ----------------
  const SPOT = V(1.5, 0, 56.5);                      // where the kid stands
  const crowdSpots = [[-5.2, 58.5], [-3.0, 56.6], [6.6, 58.0], [8.6, 56.2], [-7.6, 55.4], [4.4, 55.0], [10.4, 59.6], [-9.6, 58.8]];
  const partyHat = (h, c) => { const ht = mesh(cone(0.42, 1.1, 14), mat(c)); ht.position.set(0.15, 1.75, 0); ht.rotation.z = -0.18; h.head.add(ht); return ht; };
  const crowdTo = (E, n, look, o = {}) => crowdSpots.slice(0, n).map(([x, z], i) => { const h = E.human(TOWNFOLK(i + (o.off || 0)), x, z, faceTo(x, z, look.x, look.z)); h.ph = i * 0.37; if (o.noCast !== false) noCast(h); if (o.hats !== false) partyHat(h, CONF[i % 6]); return h; });
  // the countdown ball on a pole on the town hall roof (ridge at y 16.2, z 80)
  const BTOP = 25.2, BMID = 21.6, BBOT = 17.7;
  const ballM = new T.MeshStandardMaterial({ color: '#fff1c2', emissive: '#ffc94a', emissiveIntensity: 1.0, metalness: 0.25, roughness: 0.35 });
  const facetM = CONF.map(c => new T.MeshBasicMaterial({ color: c }));
  const ballRig = (() => { const g = new T.Group(); g.position.set(0, 0, 80); const nc = { cast: false };
    const pole = mesh(cyl(0.2, 0.26, 11.4, 10), mat('#c9ccd6'), nc); pole.position.y = 21.6; g.add(pole);
    const cap = mesh(sphere(0.42, 12, 10), mat('#ffd54a'), nc); cap.position.y = 27.4; g.add(cap);
    const ball = new T.Group(); g.add(ball); ball.add(mesh(sphere(1.45, 26, 18), ballM, nc));
    for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46 * 2 - 1, th = i * 2.39996, s = Math.sqrt(1 - u * u); const f = mesh(box(0.36, 0.36, 0.06), facetM[i % facetM.length], nc);
      f.position.set(s * Math.cos(th) * 1.47, u * 1.47, s * Math.sin(th) * 1.47); f.lookAt(f.position.clone().multiplyScalar(2)); ball.add(f); }
    const gs = glowSp(7.5, '#ffe6a0', 0.75); ball.add(gs); ball.position.y = BTOP; E.town.root.add(g); return { g, ball, gs }; })();
  const setBall = (y, t = 0, wob = 0) => { const b = ballRig.ball; b.position.y = y; b.rotation.y = t * 0.9; b.position.x = Math.sin(t * 55) * wob; };
  const BALL = (y = BMID) => V(0, y, 80);
  // the countdown board under the clock
  const cdT = {}, cdTex = (s) => cdT[s] || (cdT[s] = labelTex(s, { w: 768, h: 200, bg: '#120d1f', fg: '#ff4d4d', font: '900 150px "TikTok Sans", sans-serif', glow: '#ff2a2a', border: '#3a2f52', radius: 16 }));
  const board = new T.Mesh(new T.PlaneGeometry(6.0, 1.56), texMat(cdTex('00:10'), { emissive: '#ffffff', emissiveMap: cdTex('00:10'), emissiveIntensity: 0.75 }));
  board.rotation.y = Math.PI; board.position.set(0, 8.3, 73.5); E.town.root.add(board);
  const setBoard = (s) => { const tx = s === 'NY' ? nyTex : cdTex(s); if (board.material.map !== tx) { board.material.map = tx; board.material.emissiveMap = tx; board.material.needsUpdate = true; } board.scale.x = s === 'NY' ? 1.56 : 1; board.visible = true; };
  const secs = (n) => '00:' + String(Math.max(0, n)).padStart(2, '0');

  // ---------------- grandma: living room, then a triangle, then a circle ----------------
  const GR = V(60, 0, 150);
  const paperTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#f7e3c8'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#efcfa8'; for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 26, 256);
    ctx.fillStyle = '#e9a8b8'; for (let y = 16; y < 256; y += 64) for (let x = 45; x < 256; x += 64) { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); } }, { repeat: [5, 3] });
  const woodTex = canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#a0683a'; ctx.fillRect(0, 0, 256, 256); ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 3; for (let y = 0; y < 256; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); } }, { repeat: [4, 4] });
  const room = (E, c) => { const g = new T.Group(); g.position.copy(c); const nc = { cast: false };
    const fl = mesh(box(24, 0.2, 18), texMat(woodTex), nc); fl.position.set(0, -0.08, 3); g.add(fl);
    const bk = mesh(box(24, 12, 0.4), texMat(paperTex), nc); bk.position.set(0, 6, -4.2); g.add(bk);
    for (const sx of [-1, 1]) { const sw = mesh(box(0.4, 12, 18), texMat(paperTex), nc); sw.position.set(sx * 12, 6, 3); g.add(sw); }
    const base = mesh(box(24, 0.5, 0.2), mat('#7a4a2b'), nc); base.position.set(0, 0.25, -3.95); g.add(base);
    const mat2 = mesh(rbox(4.4, 0.12, 2.2, 0.05), mat('#3fb37f'), nc); mat2.position.set(0, 0.06, 1.2); g.add(mat2);      // yoga mat
    const db = (x) => { const d = new T.Group(); d.position.set(x, 0.25, 2.9); d.add(mesh(cyl(0.08, 0.08, 0.8, 8), mat('#555'), nc)); d.children[0].rotation.z = H; for (const s of [-1, 1]) { const w = mesh(cyl(0.25, 0.25, 0.16, 12), mat('#2b2b33'), nc); w.rotation.z = H; w.position.x = s * 0.4; d.add(w); } g.add(d); };
    db(-2.6); db(2.8); E.add(g); return g; };
  const shapeM = mat('#f2a7c3');
  const grandmaShape = (E, x, z, rot, kind) => { const h = E.human(GRANDMA, x, z, rot); h.torso.visible = false;
    h.body.children.forEach(c => { if (c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry') c.visible = false; });
    const s = kind === 'tri' ? mesh(cone(2.5, 3.3, 4), shapeM) : mesh(sphere(1.6, 28, 20), shapeM);
    if (kind === 'tri') { s.rotation.y = Math.PI / 4; s.position.y = 0.95; } else s.position.y = 0.75;
    h.body.add(s); h.shape = s; [h.armL, h.armR].forEach((a, i) => { a.position.y = kind === 'tri' ? 0.75 : 1.1; a.position.x = (i ? 1 : -1) * (kind === 'tri' ? 1.35 : 1.75); });
    return h; };
  const headband = (h) => { const b = mesh(torus(0.66, 0.1, 8, 24), mat('#ff3d6e')); b.rotation.x = H; b.position.y = 0.98; b.scale.set(1, 1.0, 0.95); h.head.add(b); return b; };

  // ---------------- the bakery (dawn) ----------------
  const BK = V(-60, 0, 95);
  const bakeryTex = labelTex('BAKERY', { w: 768, h: 170, bg: '#7a3e1d', fg: '#ffe9c2', font: '900 120px "TikTok Sans", sans-serif', border: '#ffe9c2', radius: 26 });
  const awningTex = canvasTex(256, 64, (ctx) => { for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#e23b3b'; ctx.fillRect(i * 32, 0, 32, 64); } });
  const breadM = mat('#d9a35b');
  const bakery = (E) => { const g = new T.Group(); g.position.copy(BK); const nc = { cast: false };
    const wall = mesh(box(18, 11, 1), mat('#f0d9b5'), nc); wall.position.set(0, 5.5, -0.5); g.add(wall);
    const trim = mesh(box(18.4, 0.6, 1.4), mat('#8a5a2b'), nc); trim.position.set(0, 11.1, -0.4); g.add(trim);
    const win = mesh(box(6.4, 3.4, 0.2), new T.MeshStandardMaterial({ color: '#3a2a10', emissive: '#ffcf7a', emissiveIntensity: 0.9 }), nc); win.position.set(-3.8, 3.6, 0.05); g.add(win);
    const door = mesh(box(2.4, 4.4, 0.2), mat('#8a5a2b'), nc); door.position.set(3.8, 2.2, 0.05); g.add(door);
    const aw = mesh(box(8.6, 0.25, 2.2), texMat(awningTex), nc); aw.position.set(-3.8, 5.9, 1.0); aw.rotation.x = 0.35; g.add(aw);
    const sg = new T.Mesh(new T.PlaneGeometry(6.4, 1.42), texMat(bakeryTex)); sg.position.set(0, 8.4, 0.05); g.add(sg);
    for (let i = 0; i < 5; i++) { const b = mesh(cyl(0.32, 0.32, 1.4, 10), breadM, nc); b.rotation.z = H; b.position.set(-5.8 + i * 1.0, 2.25, 0.4); g.add(b); }
    E.add(g); return g; };
  const loaf = () => { const b = mesh(cyl(0.22, 0.26, 1.7, 10), breadM); b.rotation.z = H; return b; };

  // ---------------- the mayor's followers / porta-potty ----------------
  const wcTex = labelTex('WC', { w: 256, h: 160, bg: '#ffffff', fg: '#1f5fbf', font: '900 120px "TikTok Sans", sans-serif', radius: 20 });
  const potty = (E, x, z, rot) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
    const b = mesh(rbox(2.6, 4.6, 2.6, 0.12), mat('#2f80ed')); b.position.y = 2.3; g.add(b);
    const roof = mesh(rbox(2.9, 0.3, 2.9, 0.12), mat('#e9eef5')); roof.position.y = 4.72; g.add(roof);
    const door = new T.Group(); door.position.set(-1.0, 0, 1.33); g.add(door);
    const dm = mesh(rbox(2.0, 4.0, 0.1, 0.05), mat('#2569cf')); dm.position.set(1.0, 2.2, 0); door.add(dm);
    const sg = new T.Mesh(new T.PlaneGeometry(0.9, 0.56), texMat(wcTex)); sg.position.set(1.0, 3.5, 0.07); door.add(sg);
    const hd = mesh(box(0.12, 0.5, 0.16), mat('#cfd6df')); hd.position.set(1.75, 2.1, 0.1); door.add(hd);
    E.add(g); g.userData.door = door; return g; };
  const folTex = (n) => labelTex(n + ' FOLLOWERS', { w: 1024, h: 170, bg: n > 9 ? '#2fae62' : '#c0392b', fg: '#ffffff', font: '900 104px "TikTok Sans", sans-serif', border: '#ffffff', radius: 40 });
  const fol0 = folTex(3), fol400 = folTex(400);

  // ---------------- Patrick ----------------
  const patTex = labelTex('PATRICK', { w: 640, h: 170, bg: '#7d3cff', fg: '#ffffff', font: '900 120px "TikTok Sans", sans-serif', border: '#ffffff', radius: 40 });
  const capOf = (h) => { const out = []; h.head.traverse(c => { if (c.isMesh && c.material && c.material.color && c.material.color.getHexString() === '1d1d24') out.push(c); }); return out; };
  const capM = mat('#1d1d24');
  const flyingCap = (E) => { const g = new T.Group(); const d = mesh(sphere(0.72, 16, 10), capM); d.scale.set(1, 0.55, 1); g.add(d); const b = mesh(box(1.2, 0.08, 0.8), capM); b.position.set(0, -0.05, 0.75); g.add(b); g.visible = false; return E.add(g); };

  // ---------------- the kid's resolution / training ----------------
  const noteTex = canvasTex(512, 600, (ctx) => { ctx.fillStyle = '#fffdf3'; ctx.fillRect(0, 0, 512, 600); ctx.strokeStyle = '#b9cdf0'; ctx.lineWidth = 3; for (let y = 150; y < 600; y += 70) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(492, y); ctx.stroke(); }
    ctx.strokeStyle = '#ff8a8a'; ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 600); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#e23b3b'; ctx.font = '900 58px "TikTok Sans", sans-serif'; ctx.fillText('MY RESOLUTION', 280, 92);
    ctx.fillStyle = '#16161d'; ctx.font = '800 56px "TikTok Sans", sans-serif'; ['HUSS SO LOUD', 'IT CHANGES', 'THE WEATHER'].forEach((s, i) => ctx.fillText(s, 280, 206 + i * 70));
    ctx.fillStyle = '#9fb4d6'; [[230, 470, 44], [290, 452, 54], [352, 474, 40]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }); ctx.fillRect(230, 470, 122, 44);
    ctx.strokeStyle = '#3b7be2'; ctx.lineWidth = 6; [[250, 556], [300, 572], [350, 554]].forEach(([x, y]) => { for (let a = 0; a < 3; a++) { const r = a * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(r) * 15, y - Math.sin(r) * 15); ctx.lineTo(x + Math.cos(r) * 15, y + Math.sin(r) * 15); ctx.stroke(); } }); });
  const dayT = {}, dayTex = (n) => dayT[n] || (dayT[n] = labelTex('DAY ' + n, { w: 640, h: 170, bg: YEL, fg: '#16161d', font: '900 120px "TikTok Sans", sans-serif', border: '#16161d', radius: 36 }));
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const calT = {}, calTex = (m) => calT[m] || (calT[m] = canvasTex(256, 280, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 280); ctx.fillStyle = '#e23b3b'; ctx.fillRect(0, 0, 256, 84);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 64px "TikTok Sans", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(m, 128, 66); ctx.fillStyle = '#16161d'; ctx.font = '900 120px "TikTok Sans", sans-serif'; ctx.fillText(String(1 + (m.length * 7 + m.charCodeAt(0)) % 28), 128, 230); }));
  const FD = V(40, 0, 12);                            // the field behind the houses where he trains
  const pinwheel = (E, x, z, rot = 0) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; const st = mesh(cyl(0.07, 0.07, 3.4, 8), mat('#d9d2c3')); st.position.y = 1.7; g.add(st);
    const hub = new T.Group(); hub.position.set(0, 3.4, 0.14); g.add(hub);
    ['#ff4fa3', '#3fd2ff', '#ffd23f', '#4cff8a'].forEach((c, i) => { const b = mesh(cone(0.55, 1.2, 3), mat(c)); b.scale.z = 0.15; b.position.set(Math.cos(i * H) * 0.55, Math.sin(i * H) * 0.55, 0); b.rotation.z = i * H - H; hub.add(b); });
    hub.add(mesh(sphere(0.13, 8, 6), whiteM)); E.add(g); g.userData.hub = hub; return g; };
  const fieldSet = (E) => { const nc = { cast: false }; [[-9, -8, 0.55], [-12, 6, 0.6], [-6, 14, 0.45], [6, -12, 0.5], [9, 9, 0.55]].forEach(([dx, dz, s]) => { const tr = P.bigTree(s); tr.position.set(FD.x + dx, 0, FD.z + dz); (tr.userData.bulbs || []).forEach(b => { b.visible = false; }); if (tr.userData.star) tr.userData.star.visible = false; E.add(tr); });
    for (let i = 0; i < 9; i++) { const p = mesh(box(0.22, 1.5, 0.22), mat('#8a5a2b'), nc); p.position.set(FD.x - 9 + i * 2.2, 0.75, FD.z - 9); E.add(p); }
    const rail = mesh(box(18, 0.18, 0.12), mat('#8a5a2b'), nc); rail.position.set(FD.x - 0.2, 1.15, FD.z - 9); E.add(rail); };

  // ---------------- July ----------------
  const shades = (h) => { const g = new T.Group(); const m = mat('#111111'); for (const s of [-1, 1]) { const a = mesh(rbox(0.46, 0.26, 0.08, 0.05), m); a.position.x = s * 0.27; g.add(a); } g.add(mesh(box(0.2, 0.05, 0.06), m)); g.position.set(0, 0.74, 0.63); h.head.add(g); return g; };
  const sweat = (E, h, n = 2) => Array.from({ length: n }, (_, i) => { const d = P.sweatDrop(); d.scale.setScalar(2.2); d.position.set((i ? -1 : 1) * 0.62, 1.0, 0.45); h.head.add(d); d.userData.ph = i * 0.5 + h.ph; return d; });
  const drip = (ds, t) => ds.forEach(d => { const k = ((t + d.userData.ph) * 1.3) % 1; d.position.y = 1.0 - k * 0.9; d.visible = k < 0.85; });
  const cloudM = mat('#dfe6f2');
  const snowCloud = (E, x, y, z, s = 1) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); const nc = { cast: false };
    [[0, 0, 0, 2.6], [2.6, -0.3, 0.4, 2.0], [-2.7, -0.2, 0.2, 2.1], [1.2, 0.9, -0.6, 2.0], [-1.3, 0.8, 0.5, 1.8], [4.3, -0.6, -0.3, 1.4], [-4.4, -0.5, -0.2, 1.4]].forEach(([a, b, c, r]) => { const m = mesh(sphere(r, 18, 12), cloudM, nc); m.position.set(a, b, c); g.add(m); });
    E.add(g); return g; };
  const snowCover = (E, x, z, w, d) => { const m = mesh(rbox(w, 0.32, d, 0.15), mat('#f6f9ff'), { cast: false }); m.position.set(x, 0.12, z); E.add(m); return m; };
  const KH = V(-7.4, 0, -2);                          // the kid in front of his house (left side)

  // ---------------- poses ----------------
  const hussAt = (ts, t) => { let k = 0; for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.3) k = Math.max(k, Math.sin(d / 0.3 * Math.PI)); } return k; };
  const hussPose = (k) => ({ lean: 8 * k, armLx: -30 - 50 * k, armRx: -30 - 50 * k, armLz: 20, armRz: -20, headX: -6 * k, bob: -0.1 * k });
  const punchAt = (E, t, ts, a = 0.05) => { for (const h of ts) { const d = t - h; if (d >= 0 && d < 0.18) E.overlay.zoomPunch = Math.max(E.overlay.zoomPunch || 0, a * (1 - d / 0.18)); } };
  const crossed = { armLx: -80, armRx: -80, armLz: 32, armRz: -32 };
  const lookUp = (t, ph = 0) => ({ headX: -28 + Math.sin((t + ph) * 2) * 3, armLz: -6, armRz: 6, bob: Math.sin((t + ph) * 2.2) * 0.02 });
  const heldPhone = { armRx: -72, armRz: -12, headX: 22 };
  const floatUp = (t, ph = 0) => ({ armLz: -70 + Math.sin((t + ph) * 3) * 12, armRz: 70 - Math.sin((t + ph) * 3) * 12, legLx: 18, legRx: -12, headX: -8 });
  // everyone whose resolution already came true, as they stand in the square a year later
  const regulars = (E, o = {}) => { const r = {};
    r.b = noCast(E.human(BAKER, o.bx ?? -6.2, o.bz ?? 61.2, faceTo(-6.2, 61.2, 1, 70))); r.by = o.by ?? 4.6; partyHat(r.b, CONF[2]); r.lf = loaf(); P.hold(r.b, r.lf, 1);
    r.g = noCast(grandmaShape(E, o.gx ?? 4.4, o.gz ?? 58.6, faceTo(4.4, 58.6, 1, 70), 'tri'));
    r.m = noCast(E.human(MAYOR, o.mx ?? -1.8, o.mz ?? 62.4, faceTo(-1.8, 62.4, 1, 70)));
    r.f = [0, 1, 2, 3].map(i => { const x = (o.mx ?? -1.8) - 1.2 + (i % 2) * 2.4, z = (o.mz ?? 62.4) - 2.3 - Math.floor(i / 2) * 2.2; const h = noCast(E.human(TOWNFOLK(i + 9), x, z, faceTo(x, z, 1, 70))); h.ph = i * 0.4; return h; });
    r.pose = (t, look = true) => { r.b.root.position.y = r.by + Math.sin(t * 1.6) * 0.25; r.b.setExpr('happy').apply(floatUp(t)); r.g.setExpr('happy').apply(look ? lookUp(t, 0.3) : E.A.idle(t, 0.3));
      r.m.setExpr('neutral').apply(look ? lookUp(t, 0.6) : E.A.idle(t, 0.6)); r.f.forEach(h => h.apply(look ? lookUp(t, h.ph) : E.A.idle(t, h.ph))); };
    return r; };

  const shots = [
    // ================= HOOK: last year, midnight =================
    { at: 'hook', name: 'hook', snow: 0.3,
      enter(E) { square(E); setBoard('NY'); this.c = crowdTo(E, 8, V(0.5, 0, 72)); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, 0));
        this.cf = confetti(E, V(0, 0, 60), 70, 22, 11, 3); this.rs = salvo(E, -0.55, 5, { gap: 0.3 }); },
      update(E, lt, t) { setClock(12, 0); setBall(lerp(BMID + 1.5, BBOT, easeIn(clamp(lt / 0.45))), t); this.c.forEach((h, i) => h.setExpr(i % 2 ? 'joy' : 'happy').apply(E.A.cheer(t, h.ph))); this.k.apply(E.A.cheer(t, 0.2));
        this.cf.update(t); show(E, this.rs, t);
        E.camMove({ pos: [0.6, 2.4, 40.5], look: [0.3, 11.5, 76], fov: 54 }, { pos: [0.6, 3.8, 43.2], look: [0.3, 12.5, 76], fov: 54 }, lt / 1.84); } },
    { at: 'hook@7', name: 'granted', snow: 0.3,
      enter(E) { square(E); setBoard('NY'); setBall(BBOT); this.c = [[-3.4, 57.9], [-0.4, 57.0], [2.6, 57.6]].map(([x, z], i) => { const h = noCast(E.human(TOWNFOLK(i + 1), x, z, faceTo(x, z, -0.4, 44))); h.ph = i * 0.5; partyHat(h, CONF[i + 1]);
          granted(E, h, W('hook', 7) + 0.05 + i * 0.18, 12); const g = glow(E, 5.2, GOLD, 0.0); g.position.set(x, 3.2, z - 0.6); h.halo = g; h.t0 = W('hook', 7) + 0.05 + i * 0.18; return h; });
        this.cf = confetti(E, V(0, 0, 60), 50, 16, 10, 5); },
      update(E, lt, t) { setClock(12, 0); this.c.forEach(h => { const k = clamp((t - h.t0) / 0.3); h.halo.material.opacity = 0.55 * k; h.setExpr(k > 0.2 ? 'joy' : 'wow').apply(k > 0.2 ? E.A.cheer(t, h.ph) : E.A.idle(t, h.ph)); }); this.cf.update(t);
        E.camMove({ pos: [-0.4, 4.4, 44.4], look: [-0.4, 3.9, 57.6], fov: 50 }, { pos: [-0.4, 4.3, 45.4], look: [-0.4, 3.9, 57.6], fov: 50 }, lt / 1.21); } },
    { at: 'except1', name: 'except', snow: 0.3,
      enter(E) { square(E); setBoard('NY'); setBall(BBOT); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, Math.PI));
        this.c = [[-0.8, 61.6], [3.9, 62.2], [6.2, 60.4], [-3.0, 60.2]].map(([x, z], i) => { const h = noCast(E.human(TOWNFOLK(i + 3), x, z, faceTo(x, z, 1.5, 44))); h.ph = i * 0.4; partyHat(h, CONF[i]); const g = glow(E, 5.5, GOLD, 0.5); g.position.set(x, 3.3, z - 0.5); return h; });
        this.cf = confetti(E, V(1.5, 0, 57), 6, 3, 6, 11); },
      update(E, lt, t) { setClock(12, 1); this.k.setExpr('unimpressed').apply(E.A.idle(t)); this.c.forEach(h => h.setExpr('joy').apply(E.A.cheer(t, h.ph))); this.cf.update(t);
        E.camMove({ pos: [1.5, 3.9, 47.2], look: [1.5, 3.4, 56.5], fov: 44 }, { pos: [1.5, 3.9, 47.9], look: [1.5, 3.4, 56.5], fov: 44 }, lt / 0.87); } },
    { at: 'huss1', name: 'kid-huss', snow: 0.3,
      enter(E) { square(E); setBoard('NY'); setBall(BBOT); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, Math.PI)); hussPuffs(E, this.k, 'huss1'); this.ts = E.hussTimes('huss1'); },
      update(E, lt, t) { setClock(12, 1); this.k.setExpr('huss').apply(hussPose(hussAt(this.ts, t))); punchAt(E, t, this.ts);
        E.cam([1.5, 4.5, lerp(50.6, 50.0, lt / 1.15)], [1.5, 4.25, 56.5], { fov: 42 }); } },
    // ================= THE GAGS =================
    { at: 'baker', name: 'baker', snow: 0,
      enter(E) { E.setEnv('winter-dusk'); town(E, 0.35, 0.55); bakery(E); E.focus(BK.x, 0, BK.z + 2); warm(E, 0, V(BK.x - 3.8, 3.4, BK.z + 3.5), 45, 16, '#ffcf7a');
        const sun = glow(E, 26, '#ffb070', 0.75); sun.position.set(BK.x + 14, 7, BK.z - 40);
        this.b = E.human(BAKER, BK.x + 0.4, BK.z + 3.4, 0); this.lf = loaf(); P.hold(this.b, this.lf, 1); this.bub = bubble(E, '5:00 AM', 0.75, '#c0392b'); },
      update(E, lt, t) { const yawn = clamp((t - W('baker', 6)) / 0.5); this.b.setExpr(yawn > 0 && yawn < 1 ? 'sleep' : 'squint').apply(Object.assign(E.A.idle(t), { armLx: -150 * Math.sin(yawn * Math.PI) * 0.0, headX: -14 * Math.sin(yawn * Math.PI), armLz: -10 - 40 * Math.sin(yawn * Math.PI), armRx: -40 }));
        popBub(this.bub, t, W('baker', 4), V(BK.x + 0.8, 7.5, BK.z + 3.4));
        E.camMove({ pos: [BK.x + 0.8, 3.9, BK.z + 14.2], look: [BK.x + 0.2, 4.0, BK.z + 1.0], fov: 46 }, { pos: [BK.x + 0.6, 3.8, BK.z + 13.0], look: [BK.x + 0.2, 4.0, BK.z + 1.0], fov: 46 }, lt / 1.68); } },
    { at: 'baker@8', name: 'floats', snow: 0,
      enter(E) { E.setEnv('winter-dusk'); town(E, 0.35, 0.55); bakery(E); E.focus(BK.x, 0, BK.z + 2); warm(E, 0, V(BK.x - 3.8, 3.4, BK.z + 3.5), 45, 16, '#ffcf7a');
        const sun = glow(E, 26, '#ffb070', 0.75); sun.position.set(BK.x + 14, 7, BK.z - 40);
        this.b = E.human(BAKER, BK.x + 0.4, BK.z + 3.4, 0); this.lf = loaf(); P.hold(this.b, this.lf, 1);
        this.ls = [0, 1, 2, 3].map(i => { const l = loaf(); E.add(l); l.ph = i * 1.7; return l; }); sparks(E, W('baker', 8), V(BK.x + 0.4, 1.2, BK.z + 3.4), 9, { color: GOLD, spread: 2.2 }); },
      update(E, lt, t) { const k = easeOut(clamp(lt / 0.7)); this.b.root.position.y = 4.4 * k + Math.sin(t * 2.2) * 0.12 * k; this.b.root.rotation.y = Math.sin(t * 1.3) * 0.25 * k;
        this.b.setExpr('wow').apply(floatUp(t)); this.ls.forEach((l, i) => { const a = t * 1.2 + l.ph; l.position.set(BK.x + 0.4 + Math.cos(a) * 2.6, 1.5 + 5.6 * k + Math.sin(a * 1.4) * 0.8, BK.z + 3.6 + Math.sin(a) * 1.2); l.rotation.set(a, a * 0.7, H); });
        E.camMove({ pos: [BK.x + 1.0, 1.5, BK.z + 13.5], look: [BK.x + 0.2, 6.4, BK.z + 2.0], fov: 52 }, { pos: [BK.x + 1.0, 1.4, BK.z + 12.8], look: [BK.x + 0.2, 7.0, BK.z + 2.0], fov: 52 }, lt / 0.89); } },
    { at: 'grandma', name: 'workout', snow: 0,
      enter(E) { day(E); room(E, GR); E.focus(GR.x, 0, GR.z); warm(E, 0, V(GR.x + 3, 7, GR.z + 7), 30, 30, '#fff1d6');
        this.g = E.human(GRANDMA, GR.x, GR.z + 1.2, 0); headband(this.g); this.g.ph = 0; this.sw = sweat(E, this.g, 2); },
      update(E, lt, t) { this.g.setExpr('strain').apply(E.A.jumpjack(t * 1.1)); drip(this.sw, t);
        E.camMove({ pos: [GR.x, 4.4, GR.z + 13.6], look: [GR.x, 3.5, GR.z + 1.0], fov: 46 }, { pos: [GR.x, 4.3, GR.z + 12.6], look: [GR.x, 3.5, GR.z + 1.0], fov: 46 }, lt / 1.28); } },
    { at: 'grandma@6', name: 'triangle', snow: 0,
      enter(E) { day(E); room(E, GR); E.focus(GR.x, 0, GR.z); warm(E, 0, V(GR.x + 3, 7, GR.z + 7), 30, 30, '#fff1d6');
        this.g = grandmaShape(E, GR.x, GR.z + 1.2, 0, 'tri'); headband(this.g); poof(E, V(GR.x, 0.8, GR.z + 1.6), W('grandma', 6) - 0.02, 10, 1.3); this.st = W('grandma', 6); },
      update(E, lt, t) { const k = clamp((t - this.st) / 0.25); this.g.root.scale.setScalar(0.6 + 0.4 * backOut(k));
        this.g.setExpr('joy').apply(Object.assign(E.A.cheer(t), { armLz: -40, armRz: 40 }));
        E.camMove({ pos: [GR.x, 4.3, GR.z + 12.0], look: [GR.x, 3.5, GR.z + 1.0], fov: 46 }, { pos: [GR.x, 4.2, GR.z + 11.0], look: [GR.x, 3.5, GR.z + 1.0], fov: 46 }, lt / 1.12); } },
    { at: 'mayor', name: 'mayor', snow: 0.1,
      enter(E) { day(E); E.focus(2, 0, 30); this.m = E.human(MAYOR, 2.0, 30.0, 0); this.ph = P.phone(100); P.hold(this.m, this.ph, 1); this.ph.rotation.x = -0.6;
        this.lb = sprite(E, fol0, 4.4, 0.73); this.lb.visible = false; },
      update(E, lt, t) { this.m.setExpr('sad').apply(Object.assign(E.A.idle(t), heldPhone)); popSp(this.lb, t, W('mayor', 3), 4.4, 0.73); this.lb.position.set(2.0, 7.3, 30.0);
        E.camMove({ pos: [2.6, 4.0, 40.2], look: [2.0, 4.0, 30.0], fov: 46 }, { pos: [2.5, 4.0, 39.2], look: [2.0, 4.0, 30.0], fov: 46 }, lt / 1.52); } },
    { at: 'mayor@5', name: 'followers', snow: 0.1,
      enter(E) { day(E); E.focus(0.5, 0, 30); this.m = E.human(MAYOR, 0.5, 34, 0); this.f = [];
        for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { const h = noCast(E.human(TOWNFOLK(r * 2 + c), 0, 0, 0)); h.ph = (r * 2 + c) * 0.31; h.r = r; h.c = c; this.f.push(h); }
        this.lb = sprite(E, fol400, 5.4, 0.9); this.lb.visible = false; },
      update(E, lt, t) { const mz = 34 + lt * 1.9; this.m.place(0.5, 0, mz, 0); this.m.setExpr('happy').apply(E.A.walk(t, 0, 1));
        this.f.forEach(h => { h.place(0.5 + (h.c ? 1.35 : -1.35), 0, mz - 2.7 - h.r * 2.3, 0); h.setExpr(h.r % 2 ? 'happy' : 'joy').apply(E.A.walk(t, h.ph, 1)); });
        popSp(this.lb, t, W('mayor', 6), 5.4, 0.9); this.lb.position.set(0.5, 8.4, mz - 2.5);
        E.cam([1.6, 3.9, mz + 10.8], [0.4, 3.3, mz - 5], { fov: 50 }); } },
    { at: 'mayor2', name: 'bathroom', snow: 0.1,
      enter(E) { day(E); E.focus(7, 0, 12); this.p = potty(E, 10.6, 16.0, -H); this.m = E.human(MAYOR, 8.6, 16.0, H);
        this.f = [0, 1, 2, 3, 4, 5, 6].map(i => { const z = 13.8 - i * 2.1, x = 8.6 + (i % 2 ? 0.45 : -0.45); const h = noCast(E.human(TOWNFOLK(i + 2), x, z, faceTo(x, z, 8.6, 16.0))); h.ph = i * 0.3; return h; }); },
      update(E, lt, t) { const o = clamp(lt / 0.3); this.p.userData.door.rotation.y = -1.25 * easeOut(o); const turn = clamp((lt - 0.25) / 0.25);
        this.m.root.rotation.y = lerp(H, -0.15, easeInOut(turn)); this.m.setExpr(turn > 0.5 ? 'unimpressed' : 'neutral').apply(Object.assign(E.A.idle(t), { armLz: turn > 0.5 ? -24 : -4, armRz: turn > 0.5 ? 24 : 4 }));
        this.f.forEach(h => h.setExpr('happy').apply(E.A.idle(t, h.ph)));
        E.camMove({ pos: [6.6, 6.4, 28.2], look: [8.6, 3.6, 10.5], fov: 48 }, { pos: [6.7, 6.3, 27.2], look: [8.6, 3.6, 10.5], fov: 48 }, lt / 1.14); } },
    { at: 'patrick', name: 'patrick', snow: 0.15,
      enter(E) { day(E); E.focus(11, 0, 9.6); this.p = E.human(PATRICK, 11.5, 9.0, -H); this.s = E.snowman({ scarf: '#3b7be2' }, 11.8, 11.2, -H); this.lb = sprite(E, patTex, 3.2, 0.85); this.lb.visible = false; },
      update(E, lt, t) { this.p.setExpr('smirk').apply(Object.assign(E.A.idle(t), crossed)); popSp(this.lb, t, W('patrick', 3), 3.2, 0.85); this.lb.position.set(11.5, 7.2, 9.0);
        E.camMove({ pos: [0.6, 4.0, 10.2], look: [11.8, 3.6, 10.2], fov: 48 }, { pos: [1.4, 3.9, 10.2], look: [11.8, 3.6, 10.2], fov: 48 }, lt / 1.65); } },
    { at: 'patrick@4', name: 'meaner', snow: 0.15,
      enter(E) { day(E); E.focus(11, 0, 9.6); this.p = E.human(PATRICK, 11.5, 9.0, 0); this.s = E.snowman({ scarf: '#3b7be2' }, 11.8, 11.2, -H); this.tk = W('patrick', 4) + 0.3;
        poof(E, V(11.8, 3.4, 11.2), this.tk + 0.08, 6, 0.6); },
      update(E, lt, t) { const k = clamp((t - this.tk) / 0.28), sk = Math.sin(k * Math.PI), turn = clamp((t - W('patrick', 8) + 0.2) / 0.3);
        this.p.root.rotation.y = lerp(0, -H, easeInOut(turn));
        this.p.setExpr(turn > 0 ? 'laugh' : 'smirk').apply(turn > 0 ? E.A.laughPoint(t) : Object.assign(E.A.idle(t), { legRx: -85 * sk, lean: -10 * sk, armLz: -35 * sk, armRz: 35 * sk }));
        const u = clamp((t - this.tk - 0.1) / 0.7); this.s.head.position.set(u * 3.0, 1.9 * Math.sin(u * Math.PI) - 2.89 * easeIn(u), 0); this.s.head.rotation.z = -u * 7;
        E.camMove({ pos: [0.6, 3.9, 11.0], look: [11.8, 3.4, 11.0], fov: 50 }, { pos: [1.6, 3.6, 11.0], look: [11.8, 3.2, 11.0], fov: 50 }, lt / 1.77); } },
    // ================= HIS RESOLUTION =================
    { at: 'mine', name: 'mine', snow: 0.3,
      enter(E) { night(E, 1); E.focus(KH.x, 0, KH.z); warm(E, 0, V(KH.x + 2.2, 6.4, KH.z - 3.6), 40, 16, '#ffd9a0'); this.k = E.human(KID, KH.x, KH.z, H);
        this.n = sprite(E, noteTex, 2.3, 2.7); this.n.visible = false; },
      update(E, lt, t) { const pt = clamp((t - W('mine', 1)) / 0.3); this.k.setExpr(t > W('mine', 3) ? 'determined' : 'smirk').apply(Object.assign(E.A.idle(t), { armRz: 80 * easeOut(pt), armRx: -10 * pt }));
        popSp(this.n, t, W('mine', 1), 2.3, 2.7); this.n.position.set(KH.x + 0.4, 4.7, KH.z - 2.2);
        E.camMove({ pos: [KH.x + 12.6, 4.3, KH.z - 1.0], look: [KH.x, 4.0, KH.z - 1.0], fov: 46 }, { pos: [KH.x + 11.8, 4.3, KH.z - 1.0], look: [KH.x, 4.0, KH.z - 1.0], fov: 46 }, lt / 2.66); } },
    { at: 'midnight', name: 'midnight', snow: 0.3,
      enter(E) { square(E); setBoard('NY'); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, 0)); this.c = crowdTo(E, 6, V(0.5, 0, 72)); this.c.forEach(h => { if (h.root.position.x > 0) h.root.visible = false; }); this.c = this.c.filter(h => h.root.visible);
        this.b = noCast(E.human(BAKER, -5.4, 61.0, faceTo(-5.4, 61, 0, 44))); this.lf = loaf(); P.hold(this.b, this.lf, 1);
        this.g0 = noCast(E.human(GRANDMA, 4.6, 59.4, faceTo(4.6, 59.4, 0, 44))); this.g1 = noCast(grandmaShape(E, 4.6, 59.4, faceTo(4.6, 59.4, 0, 44), 'tri')); this.g1.root.visible = false;
        this.m = noCast(E.human(MAYOR, -1.2, 63.0, faceTo(-1.2, 63, 0, 44))); this.f = [0, 1, 2].map(i => { const h = noCast(E.human(TOWNFOLK(i + 9), -2.4 + i * 1.3, 65.4 + (i % 2) * 0.8, faceTo(-2, 65, 0, 44))); h.root.visible = false; h.ph = i * 0.4; return h; });
        const t0 = W('midnight', 0); this.tb = t0 + 0.25; this.tg = t0 + 0.55; this.tm = t0 + 0.85;
        granted(E, this.b, this.tb, 10); poof(E, V(4.6, 0.8, 59.4), this.tg, 8, 1.1); granted(E, this.g1, this.tg, 8); this.f.forEach((h, i) => poof(E, h.root.position.clone().setY(0.6), this.tm + i * 0.08, 5, 0.8));
        this.rs = salvo(E, t0 - 0.7, 5, { gap: 0.26 }); this.cf = confetti(E, V(0, 0, 60), 60, 22, 11, 4); },
      update(E, lt, t) { setClock(12, 0); setBall(BBOT, t); this.k.setExpr('happy').apply(E.A.idle(t)); this.c.forEach((h, i) => h.setExpr('joy').apply(E.A.cheer(t, h.ph)));
        const bk = easeOut(clamp((t - this.tb) / 0.9)); this.b.root.position.y = 4.2 * bk; this.b.setExpr(bk > 0 ? 'wow' : 'happy').apply(bk > 0 ? floatUp(t) : E.A.idle(t));
        const g = t > this.tg + 0.05; this.g0.root.visible = !g; this.g1.root.visible = g; (g ? this.g1 : this.g0).setExpr(g ? 'joy' : 'happy').apply(g ? E.A.cheer(t) : E.A.idle(t, 0.3));
        this.m.setExpr(t > this.tm ? 'joy' : 'neutral').apply(E.A.idle(t, 0.5)); this.f.forEach((h, i) => { h.root.visible = t > this.tm + i * 0.08 + 0.05; h.setExpr('happy').apply(E.A.idle(t, h.ph)); });
        show(E, this.rs, t); this.cf.update(t);
        E.camMove({ pos: [0.6, 5.4, 42.0], look: [0.2, 6.2, 63], fov: 54 }, { pos: [0.6, 5.0, 43.4], look: [0.2, 6.2, 63], fov: 54 }, lt / 2.08); } },
    { at: 'midnight@6', name: 'mine-didnt', snow: 0.3,
      enter(E) { square(E); setBoard('NY'); setBall(BBOT); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, Math.PI)); this.th = W('midnight', 6) + 0.12; puff(E, this.k, this.th, { size: 0.3, spread: 0.7 }); },
      update(E, lt, t) { setClock(12, 0); const k = hussAt([this.th], t); this.k.setExpr(t < this.th + 0.35 ? 'huss' : 'unimpressed').apply(hussPose(k));
        E.cam([1.5, 4.5, lerp(50.4, 50.0, lt / 0.83)], [1.5, 4.2, 56.5], { fov: 42 }); } },
    { at: 'nothing', name: 'nothing', snow: 0,
      enter(E) { square(E, 0.9); setBoard('NY'); setBall(BBOT); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, Math.PI)); this.fl = mesh(sphere(0.09, 8, 6), whiteM); E.add(this.fl); },
      update(E, lt, t) { setClock(12, 1); const up = clamp((lt - 0.15) / 0.3); this.k.setExpr('unimpressed').apply(Object.assign(E.A.idle(t), { armRx: -165 * easeOut(up), armRz: 8, headX: -6 * up }));
        this.fl.position.set(0.6 + Math.sin(t * 1.5) * 0.3, 6.6 - lt * 1.2, 55.0);
        E.camMove({ pos: [1.5, 4.8, 48.8], look: [1.5, 4.6, 56.5], fov: 46 }, { pos: [1.5, 4.8, 49.6], look: [1.5, 4.6, 56.5], fov: 46 }, lt / 1.28); } },
    { at: 'bully', name: 'bully', snow: 0.3,
      enter(E) { square(E); setBoard('NY'); setBall(BBOT); this.p = noCast(E.human(PATRICK, 4.8, 52.6, faceTo(4.8, 52.6, 0.2, 58.4))); },
      update(E, lt, t) { setClock(12, 1); E.talk(this.p, 'bully', t, 'laugh'); this.p.apply(E.A.laughPoint(t));
        E.camMove({ pos: [-0.4, 4.3, 58.6], look: [4.6, 3.8, 52.9], fov: 46 }, { pos: [0.2, 4.2, 57.9], look: [4.6, 3.8, 52.9], fov: 46 }, lt / 1.34); } },
    // ================= TRAINING =================
    { at: 'train', name: 'train', snow: 0.15,
      enter(E) { day(E); fieldSet(E); E.focus(FD.x, 0, FD.z); this.k = E.human(KID, FD.x, FD.z + 1.8, Math.PI); this.pw = pinwheel(E, FD.x, FD.z - 1.8, 0);
        this.ts = [0.15, 0.55, 0.95, 1.35].map(d => L('train').start + d); this.ts.forEach(t0 => puff(E, this.k, t0, { size: 0.32, spread: 1.0 }));
        this.cal = sprite(E, calTex('JAN'), 1.6, 1.75); this.cal.position.set(FD.x, 7.6, FD.z); },
      update(E, lt, t) { this.k.setExpr('huss').apply(hussPose(hussAt(this.ts, t))); this.pw.userData.hub.rotation.z = Math.sin(t * 3) * 0.05;
        const m = Math.min(11, Math.floor(clamp((t - W('train', 3)) / 0.85) * 12)); this.cal.material.map = calTex(MONTHS[m]);
        E.camMove({ pos: [FD.x + 11.4, 4.2, FD.z - 7.2], look: [FD.x, 3.6, FD.z], fov: 48 }, { pos: [FD.x + 10.6, 4.1, FD.z - 6.7], look: [FD.x, 3.6, FD.z], fov: 48 }, lt / 1.69); } },
    { at: 'huss2', name: 'huss2', snow: 0.15,
      enter(E) { day(E); fieldSet(E); E.focus(FD.x, 0, FD.z); this.k = E.human(KID, FD.x, FD.z + 1.8, Math.PI); this.pw = pinwheel(E, FD.x, FD.z - 1.8, 0); hussPuffs(E, this.k, 'huss2'); this.ts = E.hussTimes('huss2'); },
      update(E, lt, t) { this.k.setExpr('huss').apply(hussPose(hussAt(this.ts, t))); punchAt(E, t, this.ts); this.pw.userData.hub.rotation.z = Math.sin(t * 3) * 0.05;
        E.cam([FD.x + 3.6, 4.4, FD.z - 4.6], [FD.x + 0.2, 4.1, FD.z + 1.8], { fov: 46 }); } },
    { at: 'montage', name: 'day1', snow: 0.15,
      enter(E) { day(E); fieldSet(E); E.focus(FD.x, 0, FD.z); this.k = E.human(KID, FD.x, FD.z + 1.8, Math.PI); this.pw = pinwheel(E, FD.x, FD.z - 1.8, 0);
        this.th = W('montage', 0) + 0.12; puff(E, this.k, this.th, { size: 0.25, spread: 0.6 }); this.n = sprite(E, dayTex(1), 3.0, 0.8); this.n.visible = false; },
      update(E, lt, t) { const no = t > W('montage', 2); this.k.setExpr(no ? 'sad' : 'huss').apply(no ? E.A.shrug(t) : hussPose(hussAt([this.th], t))); popSp(this.n, t, W('montage', 0) - 0.05, 3.0, 0.8); this.n.position.set(FD.x, 7.4, FD.z);
        E.camMove({ pos: [FD.x + 10.6, 4.1, FD.z - 6.8], look: [FD.x, 3.6, FD.z], fov: 48 }, { pos: [FD.x + 10.1, 4.1, FD.z - 6.4], look: [FD.x, 3.6, FD.z], fov: 48 }, lt / 0.88); } },
    { at: 'montage@3', name: 'day100', snow: 0.15,
      enter(E) { day(E); fieldSet(E); E.focus(FD.x, 0, FD.z); this.k = E.human(KID, FD.x, FD.z + 1.8, Math.PI); this.pw = pinwheel(E, FD.x, FD.z - 1.8, 0);
        this.th = W('montage', 3) + 0.2; for (let i = 0; i < 5; i++) puff(E, this.k, this.th + i * 0.05, { size: 0.45, spread: 3.4, turn: (i - 2) * 0.12 }); this.n = sprite(E, dayTex(100), 3.0, 0.8); this.n.visible = false; },
      update(E, lt, t) { this.k.setExpr(t > W('montage', 6) ? 'joy' : 'huss').apply(t > W('montage', 6) ? E.A.cheer(t) : hussPose(hussAt([this.th], t)));
        const w = clamp((t - this.th - 0.15) / 0.4); this.spin = (this.spin || 0); this.pw.userData.hub.rotation.z = -w * (t - this.th) * 14;
        popSp(this.n, t, W('montage', 3) - 0.05, 3.0, 0.8); this.n.position.set(FD.x, 7.4, FD.z);
        E.camMove({ pos: [FD.x + 10.4, 4.1, FD.z - 6.6], look: [FD.x, 3.6, FD.z], fov: 48 }, { pos: [FD.x + 9.9, 4.1, FD.z - 6.3], look: [FD.x, 3.6, FD.z], fov: 48 }, lt / 1.36); } },
    { at: 'montage@8', name: 'day300', snow: 0.15,
      enter(E) { day(E); fieldSet(E); E.focus(FD.x, 0, FD.z); this.k = E.human(KID, FD.x, FD.z + 1.8, Math.PI); this.pw = pinwheel(E, FD.x, FD.z - 1.8, 0);
        this.th = W('montage', 8) + 0.35; for (let i = 0; i < 8; i++) puff(E, this.k, this.th + i * 0.03, { size: 0.6, spread: 6, turn: (i - 3.5) * 0.08 }); this.n = sprite(E, dayTex(300), 3.0, 0.8); this.n.visible = false; },
      update(E, lt, t) { const ih = clamp((t - W('montage', 8)) / 0.35); this.k.setExpr(t < this.th ? 'strain' : 'huss').apply(t < this.th ? Object.assign(E.A.idle(t), { headX: -18 * ih, lean: -8 * ih }) : hussPose(hussAt([this.th], t)));
        if (t < this.th) inflate(this.k, 0.3 * ih); else inflate(this.k, 0);
        const f = clamp((t - this.th - 0.1) / 0.6); const hub = this.pw.userData.hub; hub.rotation.z = -(t - this.th) * 30 * (t > this.th ? 1 : 0); hub.position.set(0, 3.4 + f * 2.4, 0.14 - f * 9);
        popSp(this.n, t, W('montage', 8) - 0.05, 3.0, 0.8); this.n.position.set(FD.x, 7.4, FD.z);
        E.camMove({ pos: [FD.x + 10.4, 4.1, FD.z - 7.2], look: [FD.x, 3.6, FD.z - 0.6], fov: 50 }, { pos: [FD.x + 9.9, 4.1, FD.z - 6.9], look: [FD.x, 3.6, FD.z - 0.6], fov: 50 }, lt / 0.94); } },
    { at: 'montage@11', name: 'hat', snow: 0.15,
      enter(E) { day(E); fieldSet(E); E.focus(FD.x, 0, FD.z - 8); this.p = E.human(PATRICK, FD.x, FD.z - 8, 0); this.cap = capOf(this.p); this.fc = flyingCap(E);
        this.lb = sprite(E, patTex, 3.2, 0.85); this.lb.visible = false; this.tg = W('montage', 11) - 0.05;
        for (let i = 0; i < 10; i++) E.breath(this.tg - 0.25 + i * 0.03, V(FD.x + (i % 3 - 1) * 0.8, 3.2 + (i % 4) * 0.8, FD.z - 1.5), V(0, 0.08, -1), { size: 0.55, life: 0.7, spread: 9, rise: 0, color: '#ffffff', opacity: 0.75, glow: 0.3, n: 1 }); },
      update(E, lt, t) { const off = t > this.tg; this.cap.forEach(c => { c.visible = !off; });
        const u = clamp((t - this.tg) / 1.1); this.fc.visible = off && u < 1; this.fc.position.set(FD.x + Math.sin(u * 9) * 0.3, 6.0 + 3.6 * Math.sin(u * Math.PI * 0.8), FD.z - 8.4 - u * 9); this.fc.rotation.set(u * 9, u * 5, u * 3);
        const sh = t > W('montage', 12) - 0.1; this.p.root.rotation.y = sh ? lerp(0, H, easeOut(clamp((t - W('montage', 12) + 0.1) / 0.25))) : 0;
        this.p.setExpr(off ? 'shocked' : 'smirk').apply(sh ? { armLx: -160, armRx: -160, armLz: 28, armRz: -28, headX: -8 } : Object.assign(E.A.idle(t), { lean: off ? -10 : 0 }));
        popSp(this.lb, t, W('montage', 11), 3.2, 0.85); this.lb.position.set(FD.x, 7.6, FD.z - 8);
        E.camMove({ pos: [FD.x + 10.6, 4.0, FD.z - 8.6], look: [FD.x, 3.9, FD.z - 8.6], fov: 48 }, { pos: [FD.x + 9.8, 4.0, FD.z - 8.6], look: [FD.x, 3.9, FD.z - 8.6], fov: 48 }, lt / 1.82); } },
    // ================= NEXT NEW YEAR'S EVE =================
    { at: 'nextyear', name: 'nextyear', snow: 0.35,
      enter(E) { square(E); this.c = crowdTo(E, 8, V(0.5, 0, 72)); this.r = regulars(E); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, 0)); this.cf = confetti(E, V(0, 0, 60), 40, 22, 11, 6); },
      update(E, lt, t) { setClock(11, 59.6); setBall(BTOP, t); setBoard(secs(10 - Math.floor(lt / 0.27))); this.c.forEach((h, i) => h.setExpr(i % 2 ? 'joy' : 'happy').apply(i % 3 ? E.A.idle(t, h.ph) : E.A.cheer(t, h.ph)));
        this.r.pose(t, false); this.k.apply(E.A.idle(t)); this.cf.update(t);
        E.camMove({ pos: [0.6, 3.0, 40.5], look: [0.3, 14.6, 76], fov: 54 }, { pos: [0.6, 6.0, 43.4], look: [0.3, 15.2, 76], fov: 54 }, lt / 1.42); } },
    { at: 'stuck', name: 'stuck', snow: 0.35,
      enter(E) { square(E); this.ts = W('stuck', 4) - 0.1; sparks(E, this.ts, BALL(BMID - 1.2), 12, { color: '#fff2b0', spread: 1.8 }); },
      update(E, lt, t) { setClock(11, 59.95); const u = clamp((t - L('stuck').start - 0.05) / (this.ts - L('stuck').start - 0.05)); const j = t > this.ts ? Math.sin((t - this.ts) * 38) * 0.3 * Math.exp(-(t - this.ts) * 6) : 0;
        setBall(lerp(BTOP, BMID, easeIn(u)) + j, t, t > this.ts ? 0.05 * Math.exp(-(t - this.ts) * 3) : 0); if (t > this.ts && t < this.ts + 0.12) E.overlay.zoomPunch = 0.05;
        E.camMove({ pos: [-4.6, 15.4, 66.4], look: [0, 21.6, 80], fov: 42 }, { pos: [-4.3, 15.7, 67.0], look: [0, 21.4, 80], fov: 42 }, lt / 1.36); } },
    { at: 'stuck@5', name: 'two-seconds', snow: 0.35,
      enter(E) { square(E); setBall(BMID); },
      update(E, lt, t) { setClock(11, 59.97); setBoard('00:02'); board.visible = Math.floor(lt * 4) % 2 === 0; E.overlay.vignette = 0.35;
        E.camMove({ pos: [0.8, 8.6, 62.0], look: [0, 10.6, 74.5], fov: 40 }, { pos: [0.6, 8.9, 63.4], look: [0, 10.7, 74.5], fov: 40 }, lt / 1.23); } },
    { at: 'frozen', name: 'frozen', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); setBoard('00:02'); this.c = crowdTo(E, 8, V(0.5, 0, 72)); this.r = regulars(E); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, 0)); },
      update(E, lt, t) { setClock(11, 59.97); this.c.forEach((h, i) => h.setExpr(i % 2 ? 'scared' : 'shocked').apply(lookUp(t, h.ph))); this.r.pose(t, true); this.r.m.root.visible = false; this.r.f.forEach(h => { h.root.visible = false; }); this.r.g.setExpr('sad'); this.r.m.setExpr('scared'); this.k.setExpr('wow').apply(lookUp(t));
        E.camMove({ pos: [0.8, 7.4, 70.4], look: [0.8, 3.4, 56.5], fov: 52 }, { pos: [0.8, 7.1, 69.4], look: [0.8, 3.4, 56.5], fov: 52 }, lt / 2.72); } },
    { at: 'triangle', name: 'tri-sad', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.c = crowdTo(E, 8, V(0.5, 0, 72)); this.r = regulars(E); this.td = P.sweatDrop(); this.td.scale.setScalar(2.6); this.r.g.head.add(this.td); },
      update(E, lt, t) { setClock(11, 59.97); this.c.forEach(h => h.setExpr('sad').apply(lookUp(t, h.ph))); this.r.pose(t, false); this.r.g.setExpr('cry').apply(Object.assign(E.A.idle(t), { headX: 10, armLz: 10, armRz: -10 }));
        const k = (lt * 0.9) % 1; this.td.position.set(-0.38, 0.75 - k * 0.7, 0.62); this.td.visible = k < 0.9;
        E.camMove({ pos: [4.5, 5.0, 70.4], look: [4.4, 3.4, 58.6], fov: 44 }, { pos: [4.5, 4.9, 69.6], look: [4.4, 3.4, 58.6], fov: 44 }, lt / 1.81); } },
    { at: 'mayorq', name: 'mayorq', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.r = regulars(E, { mz: 60.2 }); this.r.b.root.visible = false; this.r.f.forEach(h => { h.root.rotation.y = Math.PI; h.z0 = h.root.position.z; }); },
      update(E, lt, t) { setClock(11, 59.97); this.r.pose(t, false); E.talk(this.r.m, 'mayorq', t, 'scared'); this.r.m.apply(E.A.panic(t));
        this.r.f.forEach((h, i) => { const p = h.root.position; p.z = h.z0 - lt * 1.7; h.setExpr('unimpressed').apply(E.A.walk(t, h.ph, 1)); });
        E.camMove({ pos: [-1.6, 5.0, 70.4], look: [-1.8, 4.0, 59.2], fov: 48 }, { pos: [-1.7, 4.9, 69.6], look: [-1.8, 4.0, 59.2], fov: 48 }, lt / 1.43); } },
    { at: 'looked', name: 'looked', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); setBoard('00:02'); this.c = crowdTo(E, 8, V(0.5, 0, 72)); this.r = regulars(E); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, 0)); },
      update(E, lt, t) { setClock(11, 59.97); setBall(BMID, t, 0); this.c.forEach(h => h.setExpr('wow').apply(lookUp(t, h.ph))); this.r.pose(t, true); this.k.apply(lookUp(t));
        E.camMove({ pos: [0.8, 3.0, 45.5], look: [0.4, 15.5, 78], fov: 56 }, { pos: [0.8, 3.2, 46.1], look: [0.4, 15.8, 78], fov: 56 }, lt / 1.2); } },
    { at: 'looked@5', name: 'at-me', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.c = crowdTo(E, 8, V(1.5, 0, 50)); this.c.forEach(h => { h.root.visible = h.root.position.z > 56.8; }); this.r = regulars(E, { by: 5.0 });
        [this.r.b, this.r.g, this.r.m, ...this.r.f].forEach(h => { h.root.rotation.y = faceTo(h.root.position.x, h.root.position.z, 1.5, 50); });
        this.c.push(...[[-2.6, 65.0], [3.6, 63.8], [0.6, 66.6], [6.0, 62.0]].map(([x, z], i) => { const h = noCast(E.human(TOWNFOLK(i + 3), x, z, faceTo(x, z, 1.5, 50))); h.ph = i * 0.3; partyHat(h, CONF[(i + 2) % 6]); return h; })); },
      update(E, lt, t) { setClock(11, 59.97); this.c.forEach((h, i) => h.setExpr(i % 2 ? 'wow' : 'shocked').apply(E.A.idle(t, h.ph))); this.r.pose(t, false); E.overlay.whip = clamp(1 - lt / 0.2) * 0.8;
        E.camMove({ pos: [1.5, 5.2, 48.6], look: [-3.5, 4.8, 60], fov: 60 }, { pos: [1.5, 5.2, 48.6], look: [0.8, 4.8, 60], fov: 60 }, lt / 0.69, easeOut); } },
    { at: 'stepped', name: 'stepped', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.k = noCast(E.human(KID, SPOT.x, SPOT.z, 0));
        this.c = [[-2.4, 57.4], [5.4, 57.0], [-3.6, 60.2], [6.2, 60.6]].map(([x, z], i) => { const h = noCast(E.human(TOWNFOLK(i), x, z, faceTo(x, z, 1.5, 57.5))); h.ph = i * 0.4; partyHat(h, CONF[i]); return h; }); },
      update(E, lt, t) { setClock(11, 59.97); const u = clamp(lt / 0.62); this.k.place(SPOT.x, 0, SPOT.z + 1.5 * u, 0); this.k.setExpr('determined').apply(u < 1 ? E.A.walk(t, 0, 1.2) : E.A.idle(t));
        this.c.forEach(h => h.setExpr('wow').apply(E.A.idle(t, h.ph)));
        E.camMove({ pos: [1.6, 3.9, 66.8], look: [1.5, 3.6, 57.4], fov: 46 }, { pos: [1.6, 3.9, 66.2], look: [1.5, 3.6, 57.6], fov: 46 }, lt / 0.72); } },
    { at: 'stepped@3', name: 'breath', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.k = noCast(E.human(KID, 1.5, 58.0, 0)); this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k), t0 = W('stepped', 3);
        for (let i = 0; i < 14; i++) { const a = i * 2.4, p = V(m.x + Math.sin(a) * 3.0, m.y + 0.8 + Math.cos(a * 1.3) * 1.3, m.z + 2.8 + Math.cos(a) * 1.1);
          E.breath(t0 + 0.2 + i * 0.1, p, m.clone().sub(p), { color: '#ffffff', size: 0.45, life: 0.5, spread: 1, rise: 0, opacity: 0.6, glow: 0.4, n: 2 }); } },
      update(E, lt, t) { setClock(11, 59.97); const k = clamp((lt - 0.15) / 1.6); this.k.setExpr('strain').apply(Object.assign(E.A.idle(t), { headX: -16 * k, lean: -6 * k, armLz: -14 * k, armRz: 14 * k })); inflate(this.k, 0.35 * k);
        E.camMove({ pos: [4.0, 4.6, 66.6], look: [1.5, 4.3, 58.0], fov: 44 }, { pos: [3.6, 4.5, 65.4], look: [1.5, 4.4, 58.0], fov: 44 }, lt / 1.77); } },
    { at: 'almost', name: 'inhale', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.k = noCast(E.human(KID, 1.5, 58.0, 0)); this.c = crowdTo(E, 8, V(1.5, 0, 58)); this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k), t0 = L('almost').start;
        this.hats = this.c.slice(0, 5).map((h, i) => { const ht = mesh(cone(0.42, 1.1, 14), mat(CONF[i])); E.add(ht); ht.p0 = h.root.position.clone().setY(6.6); ht.t0 = t0 + 0.3 + i * 0.3; h.head.children[h.head.children.length - 1].visible = false; return ht; });
        for (let i = 0; i < 18; i++) { const a = i * 2.4, p = V(m.x + Math.sin(a) * 3.4, m.y + 0.6 + Math.cos(a * 1.3) * 1.6, m.z + 3.0 + Math.cos(a) * 1.4);
          E.breath(t0 + i * 0.11, p, m.clone().sub(p), { color: '#ffffff', size: 0.5, life: 0.5, spread: 1, rise: 0, opacity: 0.6, glow: 0.4, n: 2 }); } this.m = m; },
      update(E, lt, t) { setClock(11, 59.97); const k = clamp(lt / 2.1); this.k.setExpr('strain').apply(Object.assign(E.A.idle(t), { headX: -16, lean: -6, armLz: -16, armRz: 16 })); inflate(this.k, 0.35 + 0.3 * k);
        this.c.forEach((h, i) => h.setExpr('wow').apply(Object.assign(E.A.idle(t, h.ph), { lean: 12, armLx: -60, armRx: -60 })));
        this.hats.forEach(ht => { const u = clamp((t - ht.t0) / 0.55); ht.visible = u < 1; ht.position.lerpVectors(ht.p0, this.m, easeIn(u)); ht.scale.setScalar(1 - 0.7 * u); ht.rotation.set(u * 8, u * 3, u * 5); });
        E.orbit(V(1.5, 4.4, 58.0), lerp(-38, 26, lt / 2.1), 5, 12.5, { fov: 50 }); } },
    { at: 'almost@0', name: 'almost1', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.k = noCast(E.human(KID, 1.5, 58.0, 0)); this.c = crowdTo(E, 8, V(1.5, 0, 58)); },
      update(E, lt, t) { setClock(11, 59.97); this.k.setExpr('strain').apply(Object.assign(E.A.idle(t), { headX: -16, lean: -6, armLz: -16, armRz: 16 })); inflate(this.k, 0.68 + 0.1 * clamp(lt / 0.78));
        this.c.forEach((h, i) => h.setExpr(i % 2 ? 'shocked' : 'wow').apply(Object.assign(E.A.idle(t, h.ph), { lean: -12 }))); 
        E.camMove({ pos: [6.5, 4.6, 66.5], look: [1.5, 4.4, 57.6], fov: 50 }, { pos: [6.0, 4.6, 66.0], look: [1.5, 4.4, 57.6], fov: 50 }, lt / 0.78); } },
    { at: 'almost@1', name: 'almost2', snow: 0.35,
      enter(E) { square(E); },
      update(E, lt, t) { setClock(11, 59.97); setBall(BMID, t, 0.06 + 0.08 * clamp(lt / 0.72)); E.camMove({ pos: [-3.4, 17.0, 70.4], look: [0, 21.4, 80], fov: 44 }, { pos: [-3.2, 17.2, 71.0], look: [0, 21.4, 80], fov: 44 }, lt / 0.72); E.cam(E.camera.position.toArray(), [0, 21.4, 80], { fov: 44, shake: 0.06, t }); } },
    { at: 'almost@2', name: 'almost3', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.k = noCast(E.human(KID, 1.5, 58.0, 0)); },
      update(E, lt, t) { const u = clamp(lt / 1.17); this.k.setExpr('strain').apply(Object.assign(E.A.idle(t), { headX: -8, lean: -4, armLz: -16, armRz: 16 })); inflate(this.k, 0.8 + 0.2 * u);
        const hp = E.headPos(this.k); E.cam([hp.x + 0.3, hp.y + 0.1, hp.z + lerp(6.4, 4.6, u)], [hp.x, hp.y, hp.z], { fov: 40, shake: lerp(0.03, 0.22, u), t }); } },
    // ================= HUSS =================
    { at: 'bighuss', name: 'big-huss', snow: 0.35,
      enter(E) { square(E); setBall(BMID); setBoard('00:02'); this.k = noCast(E.human(KID, 1.5, 58.0, 0)); this.c = crowdTo(E, 8, V(1.5, 0, 58)); this.c.forEach(h => { h.root.visible = h.root.position.z > 57.2; }); board.visible = false; this.k.apply(E.A.idle(0)); const m = E.mouthPos(this.k), to = BALL(BMID), t0 = W('bighuss', 0);
        const d = to.clone().sub(m), len = d.length(); d.normalize();
        for (let i = 0; i < 28; i++) { const a = i * 2.39996, r = 0.06 + (i % 5) * 0.035; const dir = d.clone().add(V(Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 1.3) * r)).normalize();
          E.breath(t0 + i * 0.012, m, dir, { size: 0.9 + (i % 4) * 0.3, life: 0.85, spread: len * (0.7 + (i % 7) * 0.05), rise: 0, color: '#ffffff', opacity: 0.85, glow: 0.6, n: 1 }); }
        this.beam = new T.Mesh(new T.ConeGeometry(2.8, 1, 24, 1, true), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
        this.beam.position.copy(m).addScaledVector(d, len / 2); this.beam.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().negate()); this.beam.scale.set(1, len, 1); E.add(this.beam); },
      update(E, lt, t) { setClock(11, 59.97); const k = clamp(lt / 0.25); this.k.setExpr('huss').apply({ lean: 14, armLx: 35, armRx: 35, armLz: -30, armRz: 30, headX: -10, legLx: 10, legRx: -14 }); inflate(this.k, 1 - easeOut(k));
        this.c.forEach((h, i) => h.setExpr('shocked').apply(Object.assign(E.A.idle(t, h.ph), { lean: -16, armLx: -150, armRx: -150 })));
        this.beam.material.opacity = 0.55 * clamp(1 - lt / 0.55); this.beam.visible = lt < 0.55;
        E.overlay.flash = clamp(0.7 - lt * 2.4); E.overlay.zoomPunch = 0.07 * clamp(1 - lt / 0.3);
        E.cam([3.6, 2.6, 50.0], [0.6, 13.0, 76], { fov: 60, shake: lerp(0.35, 0.05, clamp(lt / 1.0)), t }); } },
    { at: 'bighuss', offset: 1.2, name: 'ball-loose', snow: 0.35,
      enter(E) { square(E); this.t0 = W('bighuss', 0) + 1.25; sparks(E, this.t0, BALL(BMID - 1.0), 14, { color: '#fff2b0', spread: 2.2 });
        for (let i = 0; i < 12; i++) E.breath(this.t0 - 0.4 + i * 0.03, V(-1.5 + (i % 4) * 1.0, 15 + (i % 3) * 1.0, 73), V(0.02, 0.58, 0.81), { size: 0.8, life: 0.55, spread: 9, rise: 0, color: '#ffffff', opacity: 0.7, glow: 0.4, n: 1 }); },
      update(E, lt, t) { setClock(11, 59.97); const j = t > this.t0 ? Math.sin((t - this.t0) * 40) * 0.35 * Math.exp(-(t - this.t0) * 5) : 0; const s = clamp((t - this.t0 - 0.5) / 0.8);
        setBall(BMID + j - 0.9 * easeIn(s), t * 3, t > this.t0 ? 0.08 * Math.exp(-(t - this.t0) * 4) : 0);
        E.camMove({ pos: [-4.2, 16.4, 68.6], look: [0, 20.8, 80], fov: 44 }, { pos: [-4.0, 16.0, 69.0], look: [0, 20.4, 80], fov: 44 }, lt / 1.32); } },
    { at: 'dropped', name: 'dropped', snow: 0.35,
      enter(E) { square(E); this.c = crowdTo(E, 8, V(0.5, 0, 72)); this.tl = W('dropped', 3) + 0.02; sparks(E, this.tl, BALL(BBOT - 0.6), 16, { color: GOLD, spread: 3 }); },
      update(E, lt, t) { const s = clamp((t - L('dropped').start) / (this.tl - L('dropped').start)); setBall(lerp(BMID - 0.9, BBOT, easeIn(s)), t * 3);
        setClock(t > this.tl ? 12 : 11, t > this.tl ? 0 : 59.99); setBoard(t < this.tl - 0.25 ? '00:01' : t < this.tl + 0.06 ? '00:00' : 'NY');
        if (t > this.tl && t < this.tl + 0.3) E.overlay.flash = 0.5 * (1 - (t - this.tl) / 0.3);
        this.c.forEach(h => h.setExpr(t > this.tl ? 'joy' : 'wow').apply(t > this.tl ? E.A.cheer(t, h.ph) : lookUp(t, h.ph)));
        E.camMove({ pos: [0.6, 9.4, 52.4], look: [0, 15.2, 77], fov: 50 }, { pos: [0.6, 9.8, 53.6], look: [0, 15.4, 77], fov: 50 }, lt / 0.96); } },
    { at: 'dropped@4', name: 'fireworks', snow: 0.35,
      enter(E) { square(E); setBall(BBOT); setBoard('NY'); this.c = crowdTo(E, 8, V(0.5, 0, 72)); this.r = regulars(E); this.rs = salvo(E, W('dropped', 4) - 0.75, 7, { gap: 0.13 }); this.cf = confetti(E, V(0, 0, 60), 80, 24, 12, 8); },
      update(E, lt, t) { setClock(12, 0); this.c.forEach((h, i) => h.setExpr(i % 2 ? 'joy' : 'laugh').apply(E.A.cheer(t, h.ph))); this.r.pose(t, false); show(E, this.rs, t); this.cf.update(t);
        E.camMove({ pos: [0.5, 6.5, 44.0], look: [0.3, 15.5, 76], fov: 56 }, { pos: [0.5, 6.8, 45.0], look: [0.3, 16.0, 76], fov: 56 }, lt / 1.04); } },
    { at: 'dropped@8', name: 'snowing', snow: 0.4,
      enter(E) { square(E); setBall(BBOT); setBoard('NY'); this.k = noCast(E.human(KID, 1.5, 58.0, 0)); this.c = crowdTo(E, 8, V(1.5, 0, 66)); },
      update(E, lt, t) { setClock(12, 0); E.snowIntensity = lerp(0.4, 1.6, clamp(lt / 0.9)); const j = lt > 0.5; this.k.setExpr(j ? 'joy' : 'wow').apply(Object.assign(lookUp(t), { armLz: -48, armRz: 48, armLx: -30, armRx: -30 }));
        this.c.forEach((h, i) => h.setExpr(i % 2 ? 'wow' : 'joy').apply(lookUp(t, h.ph)));
        E.camMove({ pos: [1.6, 3.0, 64.8], look: [1.5, 5.6, 58.0], fov: 50 }, { pos: [1.6, 3.2, 64.0], look: [1.5, 5.8, 58.0], fov: 50 }, lt / 1.32); } },
    { at: 'needed', name: 'needed', snow: 1.3,
      enter(E) { square(E); setBall(BBOT); setBoard('NY'); this.k = noCast(E.human(KID, 1.5, 58.0, 0)); this.c = crowdTo(E, 8, V(1.5, 0, 66)); granted(E, this.k, W('needed', 0) + 0.1, 14);
        this.cf = confetti(E, V(1, 0, 58), 50, 18, 10, 12); this.h = glow(E, 6, GOLD, 0); this.h.position.set(1.5, 3.4, 57.4); },
      update(E, lt, t) { setClock(12, 0); this.k.setExpr('joy').apply(E.A.cheer(t)); this.h.material.opacity = 0.5 * clamp(lt / 0.4); this.c.forEach((h, i) => h.setExpr('joy').apply(E.A.cheer(t, h.ph))); this.cf.update(t);
        E.camMove({ pos: [1.5, 4.5, 66.2], look: [1.5, 4.1, 58.0], fov: 46 }, { pos: [1.5, 4.4, 65.2], look: [1.5, 4.1, 58.0], fov: 46 }, lt / 1.6); } },
    { at: 'needed@6', name: 'circle', snow: 1.2,
      enter(E) { square(E); setBall(BBOT); setBoard('NY'); this.c = crowdTo(E, 8, V(4.4, 0, 66)); this.g = noCast(grandmaShape(E, 4.4, 58.6, 0, 'ball')); poof(E, V(4.4, 0.8, 58.6), W('needed', 6) - 0.02, 10, 1.2);
        sparks(E, W('needed', 6) + 0.1, V(4.4, 3.4, 58.6), 12, { color: GOLD, spread: 2.4 }); this.st = W('needed', 6); },
      update(E, lt, t) { setClock(12, 0); const k = clamp((t - this.st) / 0.25); this.g.root.scale.setScalar(0.6 + 0.4 * backOut(k)); this.g.setExpr('joy').apply(Object.assign(E.A.cheer(t), { bob: Math.abs(Math.sin(t * 7)) * 0.35 }));
        this.c.forEach((h, i) => h.setExpr(i % 2 ? 'laugh' : 'joy').apply(E.A.cheer(t, h.ph)));
        E.camMove({ pos: [4.5, 5.0, 70.4], look: [4.4, 3.4, 58.6], fov: 44 }, { pos: [4.5, 4.9, 69.6], look: [4.4, 3.4, 58.6], fov: 44 }, lt / 1.34); } },
    // ================= JULY =================
    { at: 'july', name: 'july', snow: 0,
      enter(E) { summer(E); E.focus(0, 0, 10); this.p = [[-3.4, 12.0], [2.8, 10.2], [-1.0, 6.6], [4.6, 14.6]].map(([x, z], i) => { const h = E.human(SUMMER(i), x, z, faceTo(x, z, -1, 24)); h.ph = i * 0.6; shades(h); h.sw = sweat(E, h, 2); return h; });
        this.cal = sprite(E, calTex('JUL'), 1.7, 1.86); this.cal.visible = false; },
      update(E, lt, t) { E.overlay.heat = 0.7; this.p.forEach((h, i) => { h.setExpr('squint').apply(i % 2 ? E.A.wave(t, h.ph) : Object.assign(E.A.idle(t, h.ph), { headX: 8 })); drip(h.sw, t); });
        popSp(this.cal, t, W('july', 2) - 0.05, 1.7, 1.86); this.cal.position.set(-0.4, 8.8, 9.0);
        E.camMove({ pos: [-1.0, 4.4, 24.0], look: [0, 3.8, 6], fov: 54 }, { pos: [-0.8, 4.3, 22.8], look: [0, 3.8, 6], fov: 54 }, lt / 0.8); } },
    { at: 'july@3', name: 'melting', snow: 0,
      enter(E) { summer(E); E.focus(2, 0, 10); this.a = E.human(SUMMER(1), 1.2, 11.0, 0.2); this.a.ph = 0; shades(this.a); this.a.sw = sweat(E, this.a, 2); this.ic = P.iceCream(); P.hold(this.a, this.ic, 1); this.ic.rotation.x = 70 * D2R; this.ic.scale.setScalar(2.2);
        this.sc = this.ic.children[1]; this.b = E.human(SUMMER(4), -1.6, 7.4, 0.3); this.b.ph = 0.7; this.b.sw = sweat(E, this.b, 2);
        this.a.apply(Object.assign(E.A.idle(0), { armRx: -70, armRz: -8, headX: 18 })); E.scene.updateMatrixWorld(true); const ip = new T.Vector3(); this.ic.children[0].getWorldPosition(ip);
        for (let i = 0; i < 4; i++) E.breath(W('july', 3) + 0.5 + i * 0.3, V(ip.x + (i % 2 ? 0.25 : -0.2), ip.y - 0.4, ip.z), V(0, -1, 0), { size: 0.22, life: 0.5, spread: ip.y - 0.5, rise: 0, color: '#ff9ec4', opacity: 1, glow: 0, n: 1 });
        const pud = mesh(cyl(1.7, 1.8, 0.08, 28), mat('#e9f2ff', { roughness: 0.2 })); pud.scale.z = 0.7; pud.position.set(3.7, 0.04, 12.4); E.add(pud); const cr = P.carrot(); cr.position.set(3.5, 0.18, 12.2); cr.rotation.y = 0.6; E.add(cr);
        for (const dx of [-0.5, 0.3]) { const c = mesh(sphere(0.12, 8, 6), mat('#1e1e22')); c.position.set(4.0 + dx, 0.1, 12.7); E.add(c); } const sc = mesh(rbox(1.6, 0.12, 0.5, 0.05), mat('#3b7be2')); sc.position.set(4.3, 0.1, 11.8); sc.rotation.y = 0.4; E.add(sc); },
      update(E, lt, t) { E.overlay.heat = 0.7; const m = clamp(lt / 1.4); this.sc.position.y = 0.38 - 0.13 * m; this.sc.scale.set(1 + 0.45 * m, 1 - 0.55 * m, 1 + 0.45 * m);
        this.a.setExpr(m > 0.6 ? 'sad' : 'squint').apply(Object.assign(E.A.idle(t), { armRx: -70, armRz: -8, headX: 18 })); drip(this.a.sw, t);
        this.b.setExpr('squint').apply(E.A.wave(t, 0.7)); drip(this.b.sw, t);
        E.camMove({ pos: [2.0, 4.2, 20.4], look: [2.0, 2.8, 11.6], fov: 50 }, { pos: [2.0, 4.1, 19.6], look: [2.0, 2.8, 11.6], fov: 50 }, lt / 1.56); } },
    { at: 'except3', name: 'except3', snow: 1.0,
      enter(E) { summer(E); E.focus(KH.x, 0, KH.z); snowCover(E, -10.6, -2.0, 13.2, 16); this.k = E.human(KID, KH.x, KH.z, 0.75); E.snowman({ scarf: '#e23b3b', hat: 'tophat' }, KH.x - 2.2, KH.z - 3.4, 0.6);
        this.n = E.human(SUMMER(2), -5.4, -4.4, faceTo(-5.4, -4.4, KH.x, KH.z)); this.n.ph = 0.4; shades(this.n); },
      update(E, lt, t) { E.overlay.frost = 0.25; this.k.setExpr('smirk').apply(E.A.idle(t)); this.n.setExpr('shocked').apply(Object.assign(E.A.idle(t, 0.4), { armLz: -30, armRz: 30 }));
        E.camMove({ pos: [0.2, 5.0, 6.6], look: [-6.6, 3.6, -2.6], fov: 50 }, { pos: [-0.2, 4.9, 6.0], look: [-6.6, 3.6, -2.6], fov: 50 }, lt / 0.87); } },
    { at: 'huss3', name: 'final-huss', snow: 1.2,
      enter(E) { summer(E); E.focus(KH.x, 0, KH.z); snowCover(E, -10.6, -2.0, 13.2, 16); snowCloud(E, KH.x - 0.6, 11.4, KH.z - 0.6, 1.1); this.k = E.human(KID, KH.x, KH.z, 0.75); E.snowman({ scarf: '#e23b3b', hat: 'tophat' }, KH.x - 2.2, KH.z - 3.4, 0.6);
        this.ts = E.hussTimes('huss3').slice(0, 3); this.ts.forEach(t0 => { for (let i = 0; i < 4; i++) puff(E, this.k, t0 + i * 0.02, { size: 0.55, spread: 2.6, turn: (i - 1.5) * 0.25, up: 0.6 }); }); },
      update(E, lt, t) { const k = hussAt(this.ts, t); this.k.setExpr('huss').apply(hussPose(k)); punchAt(E, t, this.ts); E.overlay.frost = 0.3; E.snowIntensity = 1.2 + 0.6 * clamp(lt / 1.0);
        E.cam([-3.4, 1.5, 3.6], [-7.4, 6.4, -2.0], { fov: 56 }); } },
    { at: 'huss3@3', name: 'finale', snow: 0.7,
      enter(E) { summer(E); E.focus(KH.x, 0, KH.z); snowCover(E, -10.6, -2.0, 13.2, 16); snowCloud(E, KH.x - 0.6, 11.4, KH.z - 0.6, 1.1); this.k = E.human(KID, KH.x, KH.z, 0.75);
        this.ts = E.hussTimes('huss3').slice(3); this.ts.forEach(t0 => { for (let i = 0; i < 3; i++) puff(E, this.k, t0 + i * 0.02, { size: 0.55, spread: 2.6, turn: (i - 1) * 0.3, up: 0.6 }); });
        this.n = [[-13.4, 3.4], [-11.6, -7.6], [-4.4, -6.0]].map(([x, z], i) => { const h = E.human(SUMMER(i + 5), x, z, faceTo(x, z, KH.x, KH.z)); h.ph = i * 0.5; return h; });
        this.p = E.human(Object.assign({}, PATRICK, { shortSleeves: true, scarf: null, pants: '#e8c07a' }), -10.4, 0.6, 1.1); this.p.ph = 0; E.snowman({ scarf: '#e23b3b', hat: 'tophat' }, KH.x - 2.2, KH.z - 3.4, 0.6); },
      update(E, lt, t) { const k = hussAt(this.ts, t); this.k.setExpr(k > 0.05 ? 'huss' : 'joy').apply(hussPose(k)); this.n.forEach(h => h.setExpr('joy').apply(E.A.cheer(t, h.ph))); this.p.setExpr('scared').apply(E.A.shiver(t));
        E.camMove({ pos: [-1.2, 4.2, 7.4], look: [-7.4, 4.0, -2.0], fov: 52 }, { pos: [6.0, 15.0, 22.0], look: [-7.4, 2.4, -2.0], fov: 52 }, lt / 1.54, easeInOut); } },
  ];
  // every shot starts from the same state (a worker can enter any shot first)
  const base = (E) => { E.envName = null; board.visible = false; board.scale.x = 1; setBall(BTOP); setClock(9, 5); tree.visible = true; E.sunDir = null; };
  shots.forEach(s => { const en = s.enter; s.enter = function (E2, ss) { base(E2); if (en) en.call(this, E2, ss); }; });
  return shots;
}

export const cues = [
  { at: 'hook', music: 'intro' }, { at: 'hook', sfx: 'boom', offset: 0.35 }, { at: 'hook', sfx: 'cheer', offset: 0.3 }, { at: 'hook@7', sfx: 'sparkle' },
  { at: 'except1', music: 'duck' }, { at: 'except1', sfx: 'crickets', offset: 0.05 }, { at: 'huss1', music: 'intro' },
  { at: 'baker@4', sfx: 'bell' }, { at: 'baker@8', sfx: 'whoosh' }, { at: 'baker@8', sfx: 'sparkle', offset: 0.05 },
  { at: 'grandma@6', sfx: 'boom_soft', offset: -0.04 }, { at: 'grandma@6', sfx: 'sparkle', offset: 0.05 },
  { at: 'mayor@3', sfx: 'plops' }, { at: 'mayor@6', sfx: 'cheer' }, { at: 'mayor2', sfx: 'door', offset: 0.02 },
  { at: 'patrick@3', sfx: 'whoosh', offset: -0.05 }, { at: 'patrick@4', sfx: 'punch', offset: 0.32 }, { at: 'patrick@4', sfx: 'splat', offset: 1.05 },
  { at: 'mine', music: 'night' }, { at: 'mine@1', sfx: 'plops' },
  { at: 'midnight', music: 'party' }, { at: 'midnight', sfx: 'boom', offset: 0.2 }, { at: 'midnight', sfx: 'sparkle', offset: 0.25 }, { at: 'midnight', sfx: 'boom_soft', offset: 0.55 }, { at: 'midnight', sfx: 'cheer', offset: 0.6 },
  { at: 'midnight@6', music: 'duck' }, { at: 'nothing', sfx: 'crickets' }, { at: 'bully', sfx: 'scratch', offset: -0.05 },
  { at: 'train', music: 'intro' }, { at: 'train@3', sfx: 'whoosh' },
  { at: 'montage', sfx: 'plops', offset: -0.05 }, { at: 'montage@3', sfx: 'plops', offset: -0.05 }, { at: 'montage@6', sfx: 'wind', offset: -0.1 },
  { at: 'montage@8', sfx: 'plops', offset: -0.05 }, { at: 'montage@8', sfx: 'whoosh', offset: 0.35 }, { at: 'montage@11', sfx: 'wind', offset: -0.3 }, { at: 'montage@12', sfx: 'gasp', offset: -0.1 },
  { at: 'nextyear', music: 'musicbox' }, { at: 'nextyear', sfx: 'jingle', offset: 0.1 },
  { at: 'stuck', music: 'stop' }, { at: 'stuck@4', sfx: 'scratch', offset: -0.12 }, { at: 'stuck@5', music: 'tension' }, { at: 'stuck@5', sfx: 'freeze' },
  { at: 'frozen@5', sfx: 'gasp', offset: 0.05 }, { at: 'mayorq', sfx: 'panic', offset: 0.1 }, { at: 'looked@5', sfx: 'whoosh', offset: -0.05 },
  { at: 'stepped@3', music: 'riser' }, { at: 'stepped@3', sfx: 'inhale', offset: 0.15 },
  { at: 'almost', music: 'duck' }, { at: 'almost@0', sfx: 'gasp', offset: 0.05 },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', music: 'stop' }, { at: 'bighuss', sfx: 'whoosh', offset: 0.05 }, { at: 'bighuss', sfx: 'wind', offset: 0.1 },
  { at: 'bighuss', sfx: 'zap', offset: 1.25 }, { at: 'dropped@3', sfx: 'boom' }, { at: 'dropped@3', music: 'triumph' },
  { at: 'dropped@4', sfx: 'whistle', offset: -0.7 }, { at: 'dropped@4', sfx: 'crackle', offset: 0.15 }, { at: 'dropped@4', sfx: 'cheer', offset: 0.1 },
  { at: 'dropped@8', sfx: 'sparkle' }, { at: 'needed', sfx: 'sparkle', offset: 0.1 }, { at: 'needed@6', sfx: 'boom_soft', offset: -0.04 }, { at: 'needed@6', sfx: 'cheer', offset: 0.1 },
  { at: 'july', music: 'summer' }, { at: 'july', sfx: 'sizzle', offset: 0.1 }, { at: 'july@3', sfx: 'drip', offset: 0.4 },
  { at: 'except3', music: 'duck' }, { at: 'except3', sfx: 'crickets', offset: 0.05 },
  { at: 'huss3', music: 'finale' }, { at: 'huss3@3', sfx: 'wind', offset: 0.05 },
];
