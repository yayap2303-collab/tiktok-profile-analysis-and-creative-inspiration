// "In this town, every snowman comes alive at night. Except mine."
import * as P from './props.js';
import { clamp, lerp, smooth, easeOut, easeIn, easeInOut, backOut, rng } from './lib.js';

const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62' };
const KID_SUMMER = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'plain', text: 'HUSS?', textSize: 56, shortSleeves: true, pants: '#d9c38f', shoes: '#ffffff', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff' };
const OURS = { sweatband: true, name: 'ours' };
const BAKER = { skin: '#e8b48c', shirt: '#ffffff', style: 'chef', pants: '#3d3d3d', hat: 'chef', face: { mustache: true }, hairColor: '#3b2a1e' };
const GRANDMA = { skin: '#f5d0b5', shirt: '#f2a7c3', style: 'cardigan', pants: '#a8708f', hair: 'bun', hairColor: '#ececec', face: { glasses: true }, shoes: '#6b4a3a' };
const MAYOR = { skin: '#f2c7a5', shirt: '#1f2a44', style: 'suit', tie: '#c0392b', sash: '#c0392b', pants: '#1f2a44', hat: 'tophat', face: { mustache: true }, hairColor: '#5a4632' };
const BULLY = { skin: '#c98d62', shirt: '#7d3cff', style: 'hoodie', pants: '#2b2b33', hat: 'cap', capColor: '#1d1d24', scarf: '#ffffff' };
const DJ = { skin: '#9c6a45', shirt: '#1d1d24', style: 'dj', pants: '#222', hat: 'cap', capColor: '#ff3d9a', headphones: true, face: { shades: true } };
const SM_ACC = [{ scarf: '#e23b3b' }, { scarf: '#3b7be2', hat: 'beanie', hatColor: '#f1c40f' }, { scarf: '#2fae62' }, { hat: 'beanie', hatColor: '#8e44ad' }, { scarf: '#f1c40f' }, { hat: 'tophat' }, { scarf: '#ff6bd6', hat: 'beanie', hatColor: '#3b7be2' }, { headphones: true }];
const TOWNFOLK = (i) => ({ skin: ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'][i % 6], shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c', '#e67e22', '#2ecc71', '#ff6b9a'][i % 8],
  pants: ['#34495e', '#2c3e50', '#5d4037', '#37474f'][i % 4], hair: ['short', 'bun', 'spiky', 'long', 'curly'][i % 5], hairColor: ['#3b2a1e', '#1d1d1d', '#a0522d', '#e2b04a', '#5a3a22'][i % 5], scarf: i % 3 === 0 ? ['#ffffff', '#e23b3b', '#3b7be2'][i % 3] : null, style: i % 4 === 1 ? 'stripes' : i % 4 === 2 ? 'hoodie' : 'plain', stripe: '#ffffff' });

const H = Math.PI / 2;
export function buildShots(E) {
  const T = E.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const hz = E.town.homeZ, pz = E.town.partyZ, bz = E.town.bingoZ, PR = E.party.root.position;
  const YK = [-12.6, hz + 1.7], YS = [-12.6, hz - 1.7]; // kid / snowman in the yard (facing +x)
  const L = (id) => E.line(id);
  const yard = (E, { kid = KID, sm = OURS, night = true } = {}) => {
    const kidC = E.human(kid, YK[0], YK[1], H); const s = E.snowman(sm, YS[0], YS[1], H);
    s.setMouth('flat');
    if (night) { E.points[0].position.set(-14.8, 6.2, hz + 0.4); E.points[0].color.set('#ffd9a0'); E.points[0].intensity = 26; E.points[0].distance = 22; }
    E.focus(-12, 0, hz); return { kid: kidC, sm: s };
  };
  const hussPuffs = (E, ch, id, opts = {}) => { for (const t0 of E.hussTimes(id)) E.breath(t0, E.mouthPos(ch), E.facing(ch).add(V(0, 0.15, 0)), Object.assign({ size: 0.42, life: 0.75, spread: 1.6 }, opts)); };
  const partyLights = (E) => { const c = ['#ff4fa3', '#3fd2ff', '#ffd23f'];
    [[-8, 11, 0], [8, 11, 4], [0, 11, -8]].forEach((p, i) => { E.points[i].position.set(PR.x + p[0], p[1], PR.z + p[2]); E.points[i].color.set(c[i]); E.points[i].intensity = 140; E.points[i].distance = 45; }); };
  const floorCrowd = (E, n = 22, seed = 3) => { const R = rng(seed), arr = [];
    for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, r = 2 + R() * 9.5; arr.push(E.snowman(SM_ACC[i % SM_ACC.length], PR.x + Math.cos(a) * r, PR.z + Math.sin(a) * r * 0.9, R() * 6.28)); }
    return arr; };
  const clearAround = (list, x, z, rad = 3.2) => list.forEach(s => { const p = s.root.position; if (Math.hypot(p.x - x, p.z - z) < rad) s.root.visible = false; });
  const clearLine = (list, cx, cz, tx, tz, half = 1.8, maxD = 9) => { const dx = tx - cx, dz = tz - cz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    list.forEach(s => { const p = s.root.position, rx = p.x - cx, rz = p.z - cz, along = rx * ux + rz * uz, perp = Math.abs(rx * uz - rz * ux); if (along > -1 && along < maxD && perp < half + (along < 3 ? 1 : 0)) s.root.visible = false; }); };
  const partyPeople = (E) => { const g = E.human(GRANDMA, PR.x - 9, PR.z + 3, 0.6), m = E.human(MAYOR, PR.x + 9.5, PR.z + 2, -0.7), b = E.human(BULLY, PR.x - 8, PR.z - 6, 0.9), k = E.human(BAKER, PR.x + 8.5, PR.z - 7, -0.8);
    const gs = E.snowman({ bowtie: '#d6336c' }, PR.x - 6.5, PR.z + 4.5, 0.4), ms = E.snowman({ hat: 'tophat', sash: '#c0392b' }, PR.x + 6.8, PR.z + 4, -0.3), bs = E.snowman({ chef: true, hat: 'chef' }, PR.x + 6, PR.z - 5, -0.5);
    return { g, m, b, k, gs, ms, bs }; };
  const dj = (E) => E.human(DJ, PR.x, PR.z - 13.9, 0);

  const shots = [
    // ---------------- HOOK ----------------
    { at: 'hook', name: 'open', snow: 0.7,
      enter(E) { E.setEnv('winter-night'); const R = rng(11); this.sms = [];
        for (let i = 0; i < 18; i++) this.sms.push(E.snowman(SM_ACC[i % SM_ACC.length], (R() - 0.5) * 15, 4 - i * 2.6 - R() * 2, (R() - 0.5) * 2.5));
        E.focus(0, 0, -12); },
      update(E, lt, t) { this.sms.forEach((s, i) => { if (i % 3 === 0) s.apply(E.SA.dance(t, i * 0.2, i % 2)); else s.apply(E.SA.hop(t, i * 0.17, 0.55)); });
        E.camMove({ pos: [1.2, 3.2, 15], look: [-0.5, 3.6, -20], fov: 56 }, { pos: [0.8, 3.4, 12.5], look: [-0.5, 3.8, -20], fov: 54 }, lt / 1.3); } },
    { at: 'hook@5', name: 'alive', snow: 0.7,
      enter(E) { E.setEnv('winter-night'); this.s = E.snowman({ scarf: '#e23b3b', hat: 'beanie', hatColor: '#3b7be2' }, 2, -6, 0.15); E.focus(2, 0, -6);
        E.points[1].position.set(4, 6, -1); E.points[1].color.set('#bfd8ff'); E.points[1].intensity = 40; },
      update(E, lt, t) { this.s.setEyes(lt < 0.28 ? 'blink' : lt < 0.45 ? 'wide' : 'open').setMouth(lt < 0.3 ? 'flat' : 'grin');
        this.s.apply(Object.assign(E.SA.wave(t), { hop: lt > 0.3 ? Math.abs(Math.sin((lt - 0.3) * 7)) * 0.25 : 0 }));
        E.orbit(E.headPos(this.s, -0.15), 8, 4, lerp(4.6, 4.0, lt)); } },
    { at: 'except1', name: 'ours-deadpan', snow: 0.8,
      enter(E) { this.y = yard(E); },
      update(E, lt, t) { this.y.sm.apply({}); this.y.kid.apply(E.A.idle(t)).setExpr('neutral');
        const k = clamp((lt - 0.35) / 0.12); E.orbit(E.headPos(this.y.sm, -0.25), 90, 3, lerp(6.2, 3.4, smooth(k)), { fov: 45 }); E.overlay.zoomPunch = k > 0 && k < 1 ? 0.03 : 0; } },
    { at: 'huss1', name: 'kid-huss', snow: 0.8,
      enter(E) { this.y = yard(E); hussPuffs(E, this.y.kid, 'huss1'); },
      update(E, lt, t) { this.y.kid.setExpr('huss').apply(E.A.punch(t)); this.y.sm.apply({});
        E.orbit(V(-12.6, 3.1, hz + 1.0), 50, 4, 8.8, { fov: 46 }); } },
    // ---------------- TOWN INTRO ----------------
    { at: 'baker', name: 'cocoa-wide', snow: 0.25,
      enter(E) { E.setEnv('winter-day'); this.s = E.snowman({ hat: 'chef' }, 11.7, -78, -H); this.b = E.human(BAKER, 9.6, -82.6, -H + 0.5);
        this.kids = [0, 1, 2].map(i => E.human(Object.assign(TOWNFOLK(i + 2), { scale: 0.8 }), 8.2 + (i ? 0.2 : 0), -78 + i * 2.6, i ? Math.PI : H));
        this.mug = P.hold(this.s, P.mug('#3b7be2'), 1); E.focus(9, 0, -78); },
      update(E, lt, t) { this.s.setMouth('grin').apply(E.SA.serve(t)); this.b.setExpr('happy').apply(E.A.talk(t)); this.kids.forEach((k, i) => k.setExpr(i ? 'happy' : 'joy').apply(E.A.idle(t, i)));
        E.camMove({ pos: [-3.0, 9.4, -65.0], look: [10.4, 3.0, -78.2], fov: 44 }, { pos: [-2.0, 8.8, -66.2], look: [10.4, 3.0, -78.2], fov: 42 }, lt / 0.9); } },
    { at: 'baker@4', name: 'cocoa-serve', snow: 0.25,
      enter(E) { E.setEnv('winter-day'); this.s = E.snowman({ hat: 'chef' }, 11.7, -78, -H); this.k = E.human(Object.assign(TOWNFOLK(2), { scale: 0.8 }), 8.4, -78.9, 1.30);
        this.mug = P.hold(this.s, P.mug('#e23b3b'), 1); E.focus(10, 0, -78);
        for (let i = 0; i < 6; i++) E.breath(E.line('baker').words[4].s + i * 0.3, V(9.6, 3.6, -77.2), V(0, 1, 0), { size: 0.22, life: 1.0, spread: 0.6, rise: 0.8, opacity: 0.5 }); },
      update(E, lt, t) { this.s.setMouth('grin').apply({ armR: 40 + smooth(lt / 0.5) * 35, armRx: -80, headZ: Math.sin(t * 2) * 4 });
        this.k.setExpr(lt > 0.6 ? 'joy' : 'happy').apply({ armRx: -70 * smooth(lt / 0.6), armLz: -4 });
        E.orbit(V(10.6, 3.1, -78.4), -68, 9, lerp(10.6, 10.0, lt / 1.4), { fov: 44 }); } },
    { at: 'baker2', name: 'never-tried', snow: 0.2,
      enter(E) { E.setEnv('winter-day'); this.s = E.snowman({ hat: 'chef' }, 11.7, -78, -H); this.mug = E.add(P.mug('#e23b3b')); this.mug.position.set(10.6, 3.2, -77.9);
        this.drops = [0, 1].map(() => E.add(P.sweatDrop())); E.focus(11, 0, -78);
        for (let i = 0; i < 6; i++) E.breath(E.line('baker2').start + i * 0.18, V(10.6, 3.5, -77.9), V(0, 1, 0), { size: 0.2, life: 0.9, spread: 0.5, rise: 0.7, opacity: 0.55 }); },
      update(E, lt, t) { this.s.setEyes('wide').setMouth('frown').apply({ armR: 70, armRx: -90, lean: -4, headX: 8 });
        const hp = E.headPos(this.s); this.drops.forEach((d, i) => { const k = ((lt * 0.9 + i * 0.5) % 1); d.position.set(hp.x - 0.45, hp.y + 0.3 - k * 0.5, hp.z + (i ? 0.45 : -0.45)); d.scale.setScalar(1.6); });
        E.orbit(E.headPos(this.s, -0.3), -90, 2, lerp(3.6, 3.1, lt), { fov: 42 }); } },
    { at: 'grandma', name: 'grandma-walk', snow: 0.2,
      enter(E) { E.setEnv('winter-day'); this.z0 = bz + 14; this.g = E.human(GRANDMA, -8.8, this.z0, Math.PI); this.s = E.snowman({ bowtie: '#d6336c' }, -6.1, this.z0 + 0.3, Math.PI); E.focus(-8, 0, this.z0 - 3); },
      update(E, lt, t) { const z = this.z0 - lt * 1.6; this.g.root.position.z = z; this.s.root.position.z = z + 0.3;
        this.g.setExpr(lt > 0.5 ? 'joy' : 'happy').apply(Object.assign(E.A.walk(t, 0, 0.7), { armRz: 38, armRx: -10 })); this.s.setMouth('smile').apply(Object.assign(E.SA.hop(t, 0, 0.22, 2.2), { armL: 62 }));
        E.cam([-3.4, 3.3, z - 9.4], [-7.5, 3.3, z], { fov: 46 }); } },
    { at: 'grandma@4', name: 'bingo-door', snow: 0.2,
      enter(E) { E.setEnv('winter-day'); this.g = E.human(GRANDMA, -14.4, bz + 1.4, -H); this.s = E.snowman({ bowtie: '#d6336c' }, -14.8, bz - 1.6, -H); E.focus(-16, 0, bz); },
      update(E, lt, t) { const x = -14.4 - lt * 1.9; this.g.root.position.x = x; this.s.root.position.x = x - 0.4;
        this.g.setExpr('happy').apply(Object.assign(E.A.walk(t, 0, 0.7), { armLz: -30 })); this.s.setMouth('smile').apply(Object.assign(E.SA.hop(t, 0, 0.22, 2.2), { armR: 62 }));
        E.camMove({ pos: [-0.5, 7.6, bz + 3.6], look: [-20, 4.1, bz], fov: 44 }, { pos: [-1.8, 7.4, bz + 3.2], look: [-20, 4.2, bz], fov: 43 }, lt / 0.9); } },
    { at: 'mayor', name: 'mayor-speech', snow: 0.15,
      enter(E) { E.setEnv('winter-day'); this.s = E.snowman({ hat: 'tophat', sash: '#c0392b' }, 0, 73.0, Math.PI); this.s.root.position.y = 0.8; this.m = E.human(MAYOR, 2.9, 73.6, Math.PI - 0.25); this.m.root.position.y = 0.8;
        const R = rng(8); this.crowd = []; for (let i = 0; i < 9; i++) this.crowd.push(E.human(TOWNFOLK(i), (i % 5 - 2) * 2.6 + R(), 61 - Math.floor(i / 5) * 3, 0));
        E.focus(0, 0, 68); },
      update(E, lt, t) { this.s.setMouth(Math.floor(t * 9) % 2 ? 'o' : 'smile').apply(E.SA.speech(t)); this.m.setExpr('unimpressed').apply(E.A.idle(t));
        this.crowd.forEach((c, i) => c.setExpr('happy').apply(E.A.idle(t, i)));
        E.camMove({ pos: [-1.0, 7.4, 51.5], look: [0.9, 4.0, 73], fov: 34 }, { pos: [-0.8, 7.1, 53.0], look: [0.9, 4.0, 73], fov: 32 }, lt / 1.0); } },
    { at: 'mayor@3', name: 'mayor-crowd', snow: 0.15,
      enter(E) { E.setEnv('winter-day'); this.s = E.snowman({ hat: 'tophat', sash: '#c0392b' }, 0, 73.0, Math.PI); this.s.root.position.y = 0.8;
        const R = rng(8); this.crowd = []; for (let i = 0; i < 14; i++) this.crowd.push(E.human(TOWNFOLK(i), (i % 5 - 2) * 2.6 + R(), 61 - Math.floor(i / 5) * 3, 0)); E.focus(0, 0, 64); },
      update(E, lt, t) { this.s.setMouth('smile').apply(E.SA.speech(t)); this.crowd.forEach((c, i) => c.setExpr(i % 3 ? 'happy' : 'wow').apply({ headX: Math.sin(t * 6 + i) * 6 }));
        E.camMove({ pos: [-3.2, 5.6, 72.2], look: [1.0, 3.2, 58.5], fov: 50 }, { pos: [-3.0, 5.4, 71.6], look: [1.0, 3.2, 58.5], fov: 48 }, lt / 1.0); } },
    { at: 'mayor2', name: 'crowd-cheer', snow: 0.15,
      enter(E) { E.setEnv('winter-day'); this.s = E.snowman({ hat: 'tophat', sash: '#c0392b' }, 0, 73.0, Math.PI); this.s.root.position.y = 0.8;
        const R = rng(8); this.crowd = []; for (let i = 0; i < 14; i++) this.crowd.push(E.human(TOWNFOLK(i), (i % 5 - 2) * 2.6 + R(), 61 - Math.floor(i / 5) * 3, 0)); E.focus(0, 0, 60); },
      update(E, lt, t) { this.s.setMouth('grin').apply(E.SA.wave(t)); this.crowd.forEach((c, i) => c.setExpr('joy').apply(E.A.cheer(t, i * 0.1)));
        E.cam([6.4, 3.0, 69.5], [-0.8, 4.0, 57.0], { fov: 50, shake: 0.05, t }); } },
    { at: 'mayor2@1', name: 'mayor-sulk', snow: 0.15,
      enter(E) { E.setEnv('winter-day'); this.m = E.human(MAYOR, 2.9, 73.6, Math.PI - 0.25); this.m.root.position.y = 0.8; this.s = E.snowman({ hat: 'tophat', sash: '#c0392b' }, 0, 73.0, Math.PI); this.s.root.position.y = 0.8; E.focus(2, 0, 72); },
      update(E, lt, t) { this.m.setExpr(lt < 0.5 ? 'unimpressed' : 'sad').apply({ headZ: -6, armLz: -3, armRz: 3 }); this.s.setMouth('grin').apply(E.SA.wave(t));
        E.orbit(E.headPos(this.m, -0.1), 180 + 12, 3, lerp(4.4, 3.8, lt), { fov: 42 }); } },
    // ---------------- MIDNIGHT ----------------
    { at: 'midnight', name: 'clock', snow: 0.5,
      enter(E) { E.setEnv('winter-night'); E.focus(0, 0, 70); this.c = E.hall.userData.clock; },
      update(E, lt, t) { const k = smooth((lt - 0.2) / 0.6); this.c.minP.rotation.z = lerp(0.52, 0, k); this.c.hourP.rotation.z = lerp(0.04, 0, k);
        E.camMove({ pos: [1.5, 11.5, 64], look: [0, 13.3, 75] , fov: 40 }, { pos: [0.6, 12.4, 67], look: [0, 13.4, 75], fov: 36 }, lt / 1.2, easeInOut); } },
    { at: 'midnight@5', name: 'conga', snow: 0.6,
      enter(E) { E.setEnv('winter-night'); this.sms = []; this.path = [[0.5, 15], [3, -12], [13.8, -24.5], [17, -25]];
        const segs = []; let tot = 0; for (let i = 0; i + 1 < this.path.length; i++) { const [a, b] = [this.path[i], this.path[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a, b, l, s0: tot }); tot += l; } this.segs = segs; this.tot = tot;
        for (let i = 0; i < 17; i++) { const s = E.snowman(SM_ACC[i % SM_ACC.length], 0, 0, 0); s.k = i; this.sms.push(s); }
        E.town.partyDoorL.rotation.y = -1.2; E.town.partyDoorR.rotation.y = 1.2; E.focus(5, 0, -6); },
      update(E, lt, t) { const at = (d) => { for (const g of this.segs) if (d <= g.s0 + g.l || g === this.segs[this.segs.length - 1]) { const u = clamp((d - g.s0) / g.l); return [lerp(g.a[0], g.b[0], u), lerp(g.a[1], g.b[1], u), Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1])]; } };
        this.sms.forEach((s, i) => { const d = 41 + lt * 3.2 - i * 2.45; if (d > this.tot - 0.5 || d < 0) { s.root.visible = false; return; } s.root.visible = true;
          const [x, z, ry] = at(d); s.root.position.set(x, 0, z); s.root.rotation.y = ry; s.setMouth('grin').apply(Object.assign(E.SA.hop(t, i * 0.5, 0.5, 2.6), { armL: 95, armR: 95, armLx: -55, armRx: -55, roll: Math.sin((t + i * 0.25) * 2.6 * Math.PI) * 6 })); });
        E.camMove({ pos: [-3.2, 3.4, 20.5], look: [12, 4, -22], fov: 50 }, { pos: [-2.6, 3.9, 17.5], look: [12, 4.2, -22], fov: 48 }, lt / 2.1); },
      leave(E) { E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; } },
    { at: 'except2', name: 'lonely', snow: 0.8,
      enter(E) { this.y = yard(E); E.town.partyDoorL.rotation.y = -1.2; E.town.partyDoorR.rotation.y = 1.2; },
      update(E, lt, t) { this.y.kid.apply({ headY: -12 }); this.y.sm.apply({});
        E.camMove({ pos: [-15.6, 4.6, hz + 1.2], look: [6, 3.6, pz + 8], fov: 50 }, { pos: [-15.4, 4.4, hz + 0.8], look: [6, 3.6, pz + 8], fov: 47 }, lt / 0.9); },
      leave(E) { E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; } },
    { at: 'stare', name: 'eyes', snow: 0.8,
      enter(E) { this.y = yard(E); },
      update(E, lt, t) { this.y.sm.apply({}); E.orbit(E.headPos(this.y.sm, 0.08), 90, 0, lerp(3.4, 2.95, lt), { fov: 34 }); } },
    { at: 'stare@3', name: 'snowball', snow: 0.8,
      enter(E) { this.y = yard(E); this.ball = E.add(P.snowball()); this.blob = E.add(P.snowball()); this.blob.scale.set(1.3, 0.6, 1.3); this.blob.visible = false;
        this.hit = E.line('stare').words[3].s + 0.32; },
      update(E, lt, t) { this.y.sm.apply({}); const hp = E.headPos(this.y.sm); const k = clamp((t - (this.hit - 0.3)) / 0.3);
        this.ball.visible = k > 0 && k < 1; this.ball.position.set(lerp(-4, hp.x + 0.5, k), lerp(4.5, hp.y + 0.1, k) + Math.sin(k * Math.PI) * 1.2, lerp(-9, hp.z, k));
        if (t >= this.hit && !this.splat) { this.splat = true; for (let i = 0; i < 5; i++) E.breath(this.hit, V(hp.x + 0.5, hp.y + 0.2, hp.z), V(Math.cos(i * 1.3), Math.sin(i * 1.3) * 0.6 + 0.3, Math.sin(i * 2.1)), { size: 0.22, life: 0.5, spread: 0.9, rise: -0.2, opacity: 0.9, glow: 0.4 }); }
        this.blob.visible = t >= this.hit; this.blob.position.set(hp.x + 0.38, hp.y + 0.28, hp.z - 0.1);
        E.orbit(E.headPos(this.y.sm, -0.6), 64, 6, 6.4, { fov: 44, shake: t > this.hit && t < this.hit + 0.15 ? 0.15 : 0, t }); } },
    { at: 'stare@6', name: 'stares', snow: 0.8,
      enter(E) { this.y = yard(E); this.blob = E.add(P.snowball()); this.blob.scale.set(1.3, 0.6, 1.3); },
      update(E, lt, t) { this.y.sm.apply({}); const hp = E.headPos(this.y.sm); this.blob.position.set(hp.x + 0.38, hp.y + 0.28, hp.z - 0.1);
        E.orbit(E.headPos(this.y.sm, -0.1), 90, -2, lerp(4.4, 3.2, easeInOut(lt / 1.0)), { fov: 42, roll: -4 }); E.overlay.vignette = 0.35; } },
    { at: 'bully', name: 'bully', snow: 0.8,
      enter(E) { this.y = yard(E); this.y.sm.root.visible = false; this.b = E.human(BULLY, -7.6, hz + 0.6, -1.98); this.bs = E.snowman({ headphones: true, scarf: '#7d3cff' }, -5.0, hz + 3.7, -2.2); E.focus(-9, 0, hz); },
      update(E, lt, t) { this.y.sm.apply({}); this.y.kid.setExpr('unimpressed').apply(E.A.idle(t)); E.talk(this.b, 'bully', t, 'laugh'); this.b.apply(E.A.laughPoint(t));
        this.bs.setMouth('grin').apply(E.SA.dance(t, 0, 0));
        E.camMove({ pos: [-12.5, 3.6, hz - 1.5], look: [-7.6, 3.7, hz + 0.6], fov: 50 }, { pos: [-12.2, 3.6, hz - 1.35], look: [-7.6, 3.8, hz + 0.6], fov: 48 }, lt / 1.3); } },
    { at: 'cold', name: 'cold-wide', snow: 1.0,
      enter(E) { this.y = yard(E); for (let i = 0; i < 3; i++) E.breath(E.line('cold').start + 0.3 + i * 0.6, E.mouthPos(this.y.kid), E.facing(this.y.kid), { size: 0.35, life: 0.9 }); },
      update(E, lt, t) { this.y.sm.apply({}); this.y.kid.setExpr('determined').apply(E.A.shiver(t));
        E.orbit(V(-12.6, 3.0, hz + 0.3), lerp(36, 30, lt / 1.7), 10, lerp(14.8, 13.2, lt / 1.7), { fov: 48 }); } },
    { at: 'cold@8', name: 'cold-close', snow: 1.0,
      enter(E) { this.y = yard(E); for (let i = 0; i < 2; i++) E.breath(E.line('cold').words[8].s + 0.1 + i * 0.4, E.mouthPos(this.y.kid), E.facing(this.y.kid), { size: 0.34, life: 0.8 }); },
      update(E, lt, t) { this.y.sm.apply({}); this.y.kid.setExpr('strain').apply(E.A.shiver(t)); E.orbit(E.headPos(this.y.kid, -0.2), 70, 3, 3.8, { fov: 42 }); } },
    { at: 'huss2', name: 'jumpjacks', snow: 1.0,
      enter(E) { this.y = yard(E); hussPuffs(E, this.y.kid, 'huss2'); },
      update(E, lt, t) { this.y.sm.apply({}); this.y.kid.setExpr('huss').apply(E.A.jumpjack(t)); E.orbit(V(-12.6, 3.4, hz + 0.6), 135, 8, 11, { fov: 48 }); } },
    { at: 'training', name: 'party-outside', snow: 0.6,
      enter(E) { E.setEnv('winter-night'); E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25; this.sms = [];
        for (let i = 0; i < 6; i++) this.sms.push(E.snowman(SM_ACC[i], 13 - (i % 3) * 1.8, pz - 4 + i * 1.6, -H)); E.focus(12, 0, pz); },
      update(E, lt, t) { E.town.partyWinMat.emissive.setHSL((t * 0.8) % 1, 0.9, 0.6); this.sms.forEach((s, i) => s.setMouth('grin').apply(E.SA.dance(t, i * 0.2, i % 3)));
        E.cam([1.5, 3.8, pz + 15], [15, 5, pz - 1], { fov: 52, shake: 0.06, t }); },
      leave(E) { E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; E.town.partyWinMat.emissive.set('#ff5ad1'); } },
    { at: 'training@4', name: 'training', snow: 0.9,
      enter(E) { this.y = yard(E); for (let i = 0; i < 4; i++) E.breath(E.line('training').words[4].s + i * 0.32, E.mouthPos(this.y.kid), E.facing(this.y.kid), { size: 0.36, life: 0.7 }); },
      update(E, lt, t) { this.y.sm.apply({}); this.y.kid.setExpr('determined').apply(E.A.punch(t * 1.2)); E.orbit(V(-12.6, 3.4, hz + 0.9), 36, -8, 9, { fov: 50 }); } },
    { at: 'pushups', name: 'pushups', snow: 0.9,
      enter(E) { this.y = yard(E); this.y.kid.place(-15.2, 0, hz + 3.8, H);
        for (let i = 0; i < 3; i++) E.breath(E.line('pushups').start + 0.25 + i * 0.36, V(-10.9, 2.2, hz + 3.8), V(1, 0.1, 0), { size: 0.3, life: 0.6 }); },
      update(E, lt, t) { this.y.sm.apply({}); this.y.kid.setExpr('strain').apply(E.A.pushup(t * 1.45)); E.orbit(V(-13.0, 2.0, hz + 2.6), 22, 13, 13.5, { fov: 46 }); } },
    { at: 'pushups@4', name: 'standing', snow: 0.9,
      enter(E) { this.y = yard(E); this.blob = E.add(P.snowball()); this.blob.scale.set(1.5, 0.7, 1.5); },
      update(E, lt, t) { this.y.sm.apply({}); const hp = E.headPos(this.y.sm); this.blob.position.set(hp.x, hp.y + 0.62, hp.z); const k = clamp((lt - 0.3) / 0.1);
        E.orbit(E.headPos(this.y.sm, -0.5), 90, 4, lerp(6.5, 4.0, smooth(k)), { fov: 46 }); } },
    // ---------------- CHRISTMAS EVE ----------------
    { at: 'party', name: 'xmas-exterior', snow: 0.8,
      enter(E) { E.setEnv('winter-night'); E.town.banner.visible = true; E.town['bannerPole-1'].visible = true; E.town.bannerPole1.visible = true; E.town.partyDoorL.rotation.y = -1.25; E.town.partyDoorR.rotation.y = 1.25;
        const R = rng(31); this.sms = []; for (let i = 0; i < 22; i++) { const s = E.snowman(SM_ACC[i % SM_ACC.length], 4 + R() * 8, pz + 12 - i * 1.3 + R(), -H + (R() - 0.5)); s.sx = s.root.position.x; this.sms.push(s); }
        E.focus(10, 0, pz); },
      update(E, lt, t) { this.sms.forEach((s, i) => { s.root.position.x = s.sx + lt * 1.2; s.setMouth('grin').apply(E.SA.hop(t, i * 0.11, 0.45)); });
        E.camMove({ pos: [-2, 2.2, pz + 16], look: [16, 4.5, pz - 2], fov: 54 }, { pos: [-2.5, 9.5, pz + 17], look: [16, 5.5, pz - 2], fov: 54 }, lt / 1.75, easeInOut); },
      leave(E) { E.town.banner.visible = false; E.town['bannerPole-1'].visible = false; E.town.bannerPole1.visible = false; E.town.partyDoorL.rotation.y = 0; E.town.partyDoorR.rotation.y = 0; } },
    { at: 'xmas', name: 'xmas-tree', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); const cols = [['#e23b3b', '#ffd54a'], ['#3b7be2', '#ffffff'], ['#2fae62', '#e23b3b'], ['#ff6bd6', '#ffffff'], ['#ffd54a', '#e23b3b']];
        cols.forEach(([c, r], i) => { const p = E.add(P.present(c, r, 0.9 + (i % 2) * 0.3)); p.position.set(PR.x - 13.5 + Math.cos(i * 1.3) * 3.2, 0, PR.z - 11.5 + Math.sin(i * 1.3) * 3.2 + 1); p.rotation.y = i; });
        this.sms = floorCrowd(E, 12, 4); E.focus(PR.x - 6, 0, PR.z - 6); },
      update(E, lt, t) { E.party.update(t); this.sms.forEach((s, i) => s.apply(E.SA.dance(t, i * 0.21, i % 3)));
        E.camMove({ pos: [PR.x - 7.5, 5.2, PR.z - 3.5], look: [PR.x - 13.5, 5, PR.z - 11.5], fov: 50 }, { pos: [PR.x - 5.5, 5.6, PR.z - 1.5], look: [PR.x - 12, 4.5, PR.z - 11.5], fov: 52 }, lt / 0.9); } },
    { at: 'dance', name: 'dancefloor', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.sms = floorCrowd(E, 24, 5); this.pp = partyPeople(E); this.dj = dj(E); E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(t); this.sms.forEach((s, i) => s.setMouth('grin').apply(E.SA.dance(t, i * 0.13, i % 3)));
        const p = this.pp; [p.g, p.m, p.b, p.k].forEach((h, i) => h.setExpr('joy').apply(E.A.dance(t, i * 0.3, i % 4))); [p.gs, p.ms, p.bs].forEach((s, i) => s.setMouth('grin').apply(E.SA.dance(t, i * 0.4, i % 2)));
        this.dj.setExpr('joy').apply(E.A.dance(t, 0, 1));
        E.orbit(V(PR.x, 2.0, PR.z - 1), 12 + lt * 9, 30, 15, { fov: 52 }); } },
    { at: 'hotter', name: 'dj-knob', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.dj = dj(E); this.sms = floorCrowd(E, 10, 6); E.focus(PR.x, 0, PR.z - 10); },
      update(E, lt, t) { E.party.update(t, { heat: lt }); this.dj.setExpr(lt > 0.4 ? 'joy' : 'smirk').apply({ armRx: -62, armLx: -40 + Math.sin(t * 8) * 10, bob: Math.abs(Math.sin(t * 6.6)) * 0.1, headX: 8 });
        E.party.knob.rotation.y = lt * 5; this.sms.forEach((s, i) => s.apply(E.SA.dance(t, i * 0.2, i % 3)));
        E.orbit(E.headPos(this.dj, -0.8), 12, 4, 6.2, { fov: 46 }); E.overlay.heat = lerp(0.1, 0.45, lt / 1.0); } },
    { at: 'hotter@4', name: 'louder', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.sms = floorCrowd(E, 26, 7); clearLine(this.sms, PR.x + 3, PR.z + 9, PR.x - 0.4, PR.z - 12, 1.6, 8); this.dj = dj(E); E.focus(PR.x, 0, PR.z - 4); },
      update(E, lt, t) { E.party.update(t * 1.5, { heat: 1 }); this.sms.forEach((s, i) => s.setMouth('grin').apply(E.SA.dance(t * 1.4, i * 0.13, i % 3)));
        this.dj.setExpr('joy').apply(E.A.dance(t, 0, 3));
        E.cam([PR.x + 3, 4.6, PR.z + 9], [PR.x - 0.4, 4.4, PR.z - 12], { fov: 50, shake: 0.18, t }); E.overlay.heat = lerp(0.45, 0.75, lt / 1.4); } },
    { at: 'wet', name: 'floor-wet', snow: 0, offset: -0.12,
      enter(E) { E.setEnv('party'); partyLights(E); this.dj = dj(E); this.sms = floorCrowd(E, 16, 8);
        clearAround(this.sms, PR.x + 1.0, PR.z - 4.5, 3.4); clearAround(this.sms, PR.x, PR.z - 8, 2.6);
        this.puds = []; for (let i = 0; i < 5; i++) { const s = E.snowman({}, PR.x - 3.2 + i * 1.6, PR.z - 7.2 - (i % 2) * 1.2, 0); s.apply({ melt: 0.45 }); s.body.visible = false; this.puds.push(s); }
        E.points[2].position.set(PR.x, 7, PR.z - 8.5); E.points[2].color.set('#ffe2c4'); E.points[2].intensity = 70; E.points[2].distance = 18; E.focus(PR.x, 0, PR.z - 8); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.6, intensity: 0.8, beams: 0 }); E.talk(this.dj, 'wet', t, 'shocked'); this.dj.apply({ headX: 22, armLz: -10, armRz: 10 });
        this.sms.forEach((s, i) => s.setEyes('wide').setMouth('o').apply({ melt: 0.15 + lt * 0.06 }));
        const k = easeInOut(clamp((lt - 0.95) / 0.45)); E.cam([PR.x + 1.0, 4.0, PR.z - 4.5], [PR.x - 0.2 * k, lerp(4.6, 0.2, k), lerp(PR.z - 13.9, PR.z - 7.6, k)], { fov: 50 }); E.overlay.heat = 0.4; } },
    { at: 'melting', name: 'melting', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.sms = floorCrowd(E, 22, 5); E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.7, intensity: 0.7 }); this.sms.forEach((s, i) => s.setEyes('wide').setMouth('O').apply({ melt: 0.25 + easeIn(lt / 0.9) * 0.4 + (i % 3) * 0.04, headZ: Math.sin(t * 20 + i) * 3 }));
        E.orbit(V(PR.x, 1.5, PR.z), 0, 18, 19, { fov: 52, shake: 0.06, t }); E.overlay.heat = 0.6; } },
    { at: 'carrots', name: 'carrots', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.cs = []; const R = rng(77);
        for (let i = 0; i < 12; i++) { const c = E.add(P.carrot()); c.x0 = PR.x + (R() - 0.5) * 5; c.z0 = PR.z + (R() - 0.5) * 4; c.t0 = i * 0.045 - 0.1; c.y0 = 2.4 + R() * 1.6; c.spin = R() * 6; this.cs.push(c); }
        this.puds = []; for (let i = 0; i < 4; i++) { const s = E.snowman({}, PR.x - 2.4 + i * 1.7, PR.z - 0.8 + (i % 2) * 1.2, 0); s.apply({ melt: 0.7 }); s.root.visible = true; s.body.visible = false; }
        E.focus(PR.x, 0, PR.z); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.6, intensity: 0.6 });
        this.cs.forEach(c => { const a = Math.max(0, lt - c.t0); const fall = c.y0 - 9.8 * a * a * 0.5; const ta = Math.sqrt(2 * (c.y0 - 0.1) / 9.8);
          const y = fall > 0.1 ? fall : 0.1 + Math.abs(Math.sin((a - ta) * 9)) * Math.max(0, 0.45 - (a - ta) * 0.7);
          c.position.set(c.x0, y, c.z0); c.rotation.set(fall > 0.1 ? a * 6 : 0, c.spin, fall > 0.1 ? a * 4 : Math.PI / 2 - 1.5); });
        E.cam([PR.x + 1.6, 2.0, PR.z + 5.4], [PR.x, 0.9, PR.z], { fov: 48, shake: 0.05, t }); E.overlay.heat = 0.45; } },
    { at: 'carrots@2', name: 'bowtie', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.g = E.human(GRANDMA, PR.x + 2, PR.z + 1.2, 0); this.pud = E.snowman({}, PR.x + 2, PR.z + 5.2, 0); this.pud.apply({ melt: 1 }); this.pud.body.visible = false;
        this.bow = E.add(P.bowtie('#d6336c')); this.bow.scale.setScalar(1.6); E.focus(PR.x + 2, 0, PR.z + 3); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.5, intensity: 0.6 }); this.g.setExpr('cry').apply({ armLx: -128, armRx: -128, armLz: 22, armRz: -22, headZ: Math.sin(t * 10) * 3 });
        this.bow.position.set(PR.x + 2, 0.12 + Math.sin(t * 3) * 0.03, PR.z + 5.2); this.bow.rotation.set(-H, 0, Math.sin(t * 1.5) * 0.4);
        E.cam([PR.x + 2.6, 1.5, PR.z + 9.6], [PR.x + 2, 2.9, PR.z + 1.5], { fov: 50 }); E.overlay.heat = 0.45; } },
    { at: 'somebody', name: 'mayor-panic', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.m = E.human(MAYOR, PR.x - 3, PR.z + 6, 0.2); this.cr = [0, 1, 2, 3].map(i => E.human(TOWNFOLK(i + 4), PR.x - 7 + i * 3.4, PR.z - 1 - (i % 2) * 2, 0.3 - i * 0.2));
        this.sms = floorCrowd(E, 8, 9); E.focus(PR.x - 3, 0, PR.z + 3); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.6, intensity: 0.6 }); E.talk(this.m, 'somebody', t, 'scared'); this.m.apply(E.A.panic(t));
        this.cr.forEach((c, i) => c.setExpr(i % 2 ? 'scared' : 'shocked').apply(E.A.panic(t, i * 0.3))); this.sms.forEach((s, i) => s.setEyes('wide').setMouth('O').apply({ melt: 0.7 }));
        E.orbit(E.headPos(this.m, -0.9), 8, 2, 7.2, { fov: 48, shake: 0.08, t }); E.overlay.heat = 0.55; } },
    // ---------------- HE MOVES ----------------
    { at: 'moved', name: 'ours-moves', snow: 0.6, offset: -0.4,
      enter(E) { this.y = yard(E); this.y.kid.root.visible = false; },
      update(E, lt, t) { const k = smooth((lt - 0.75) / 0.4), k2 = smooth((lt - 1.25) / 0.5);
        this.y.sm.eyes.forEach((e, i) => { e.position.x = (i ? 0.21 : -0.21) - 0.06 * k; }); this.y.sm.apply({ headY: -28 * k2 });
        E.orbit(E.headPos(this.y.sm, 0.05), 90, 0, lerp(2.9, 2.3, lt / 1.6), { fov: 38 }); E.overlay.vignette = 0.4; } },
    { at: 'moved@5', name: 'kid-shock', snow: 0.6,
      enter(E) { this.y = yard(E); },
      update(E, lt, t) { this.y.kid.setExpr('shocked').apply({ headY: -35 * smooth(lt / 0.4), armLz: -20, armRz: 20, bob: Math.max(0, Math.sin(lt * 9)) * 0.15 * (lt < 0.35 ? 1 : 0) });
        const k = clamp(lt / 1.1); this.y.sm.root.position.set(YS[0] + k * 4.5, 0, YS[1] - k * 2.5); this.y.sm.root.rotation.y = H - 0.5; this.y.sm.apply(E.SA.hop(t, 0, 0.6, 2.6));
        E.orbit(E.headPos(this.y.kid, -0.4), 82, 3, 4.6, { fov: 44, lookOff: [0, 0, -0.5] }); } },
    { at: 'walked', name: 'door-burst', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.s = E.snowman(OURS, PR.x, PR.z + 17.6, Math.PI); this.s.setMouth('flat'); this.sms = floorCrowd(E, 10, 10);
        this.bt = E.line('walked').start + 0.15;
        for (let i = 0; i < 10; i++) { const sd = i % 2 ? 1 : -1; E.breath(this.bt + i * 0.04, V(PR.x + sd * (1.6 + (i % 3) * 0.5), 0.6 + (i % 4) * 1.1, PR.z + 17.4), V(sd * 0.8, -0.1, -0.6), { size: 0.55, life: 0.8, spread: 6, rise: -0.2, color: '#dff3ff', opacity: 0.38, glow: 0.6 }); }
        E.focus(PR.x, 0, PR.z + 10); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.5, intensity: 0.6 }); const k = easeOut(clamp((t - this.bt) / 0.18));
        E.party.setDoor(k);
        const w = clamp((lt - 0.5) / 0.9); this.s.root.position.z = PR.z + 17.6 - w * 3.2; this.s.apply(lt > 0.5 ? E.SA.hop(t, 0, 0.3, 2.2) : {});
        this.sms.forEach(s => s.setEyes('wide').setMouth('O').apply({ melt: 0.6 }));
        E.cam([PR.x - 1.2, 2.6, PR.z + 5], [PR.x, 3.8, PR.z + 17.5], { fov: 50, shake: lt < 0.45 ? 0.2 * (1 - lt / 0.45) : 0, t }); E.overlay.flash = k > 0 && k < 1 ? 0.25 * (1 - k) : 0; E.overlay.flashColor = '#e6f6ff'; } },
    { at: 'walked@6', name: 'everyone-quiet', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.s = E.snowman(OURS, PR.x, PR.z + 14.6, Math.PI); this.s.setMouth('flat'); this.sms = floorCrowd(E, 20, 5); clearLine(this.sms, PR.x + 0.7, PR.z + 17.2, PR.x - 0.6, PR.z + 3, 1.4, 6); this.pp = partyPeople(E); this.dj = dj(E); E.focus(PR.x, 0, PR.z + 6); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.5, intensity: 0.55 }); E.party.setDoor(1); this.s.apply({});
        this.sms.forEach(s => { s.root.lookAt(PR.x, 0, PR.z + 14.6); s.setEyes('wide').setMouth('o').apply({ melt: 0.62 }); });
        const p = this.pp; [p.g, p.m, p.b, p.k].forEach(h => { h.root.lookAt(PR.x, 0, PR.z + 14.6); h.setExpr('shocked').apply({}); }); this.dj.setExpr('shocked').apply({});
        E.cam([PR.x + 1.0, 4.8, PR.z + 17.2], [PR.x - 0.7, 3.5, PR.z + 3], { fov: 52 }); } },
    { at: 'breath', name: 'inhale', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.s = E.snowman(OURS, PR.x, PR.z + 13.6, Math.PI); this.sms = floorCrowd(E, 12, 5);
        const st = E.line('breath').start; for (let i = 0; i < 22; i++) { const a = i * 2.4; E.breath(st + i * 0.08, V(PR.x + Math.cos(a) * 4, 3.4 + Math.sin(a * 1.7) * 1.2, PR.z + 13.6 - 3.2 - Math.abs(Math.sin(a)) * 2), V(-Math.cos(a), 0, 1), { size: 0.3, life: 0.7, spread: 3.6, rise: 0, color: '#dff3ff', opacity: 0.45, glow: 0.4 }); }
        E.focus(PR.x, 0, PR.z + 10); },
      update(E, lt, t) { E.party.update(0.5, { heat: 0.5, intensity: 0.5 }); E.party.setDoor(1); const k = easeIn(clamp(lt / 1.6));
        this.s.setMouth('o').setEyes(lt > 1.0 ? 'blink' : 'open').apply({ headX: -16 * k, squash: 1 + k * 0.14, lean: -6 * k }); this.s.mid.scale.set(1 + k * 0.22, 0.94 + k * 0.2, 1 + k * 0.22);
        this.sms.forEach(s => s.setEyes('wide').setMouth('o').apply({ melt: 0.62 }));
        E.orbit(E.headPos(this.s, -0.4), 180, 6, lerp(8.5, 4.2, easeInOut(lt / 1.9)), { fov: 46, shake: k * 0.12, t }); E.overlay.speed = k * 0.9; E.overlay.vignette = 0.3 + k * 0.2; } },
    { at: 'bighuss', name: 'HUSS', snow: 0, noCaption: false,
      enter(E) { E.setEnv('party'); partyLights(E); this.s = E.snowman(OURS, PR.x, PR.z + 13.6, Math.PI); this.sms = floorCrowd(E, 12, 5);
        const st = E.line('bighuss').start; const mp = E.mouthPos(this.s);
        for (let i = 0; i < 28; i++) { const a = i * 2.39996; E.breath(st + i * 0.022, mp.clone().add(V(0, 0.1, -0.4)), V(Math.cos(a) * 0.35, Math.sin(a) * 0.3, -1), { size: 1.0 + (i % 4) * 0.3, life: 1.1, spread: 14, rise: 0, color: '#eaf7ff', opacity: 0.8, glow: 0.6 }); }
        this.st = st; E.focus(PR.x, 0, PR.z + 8); },
      update(E, lt, t) { const k = clamp(lt / 0.12); E.party.update(0.5, { heat: 0.5 * (1 - k), freeze: easeOut(clamp(lt / 0.7)), intensity: 0.5 }); E.party.setDoor(1);
        this.s.setMouth('O').setEyes('angry').apply({ headX: 10, lean: 8 });
        this.sms.forEach((s, i) => s.setEyes('wide').setMouth('O').apply({ melt: 0.62, lean: -12 * (1 - clamp(lt / 1.2)) }));
        E.orbit(E.headPos(this.s, -0.3), 180, 3, 6.0 + lt * 1.2, { fov: 52, shake: 0.45 * (1 - clamp(lt / 0.9)), t });
        E.overlay.flash = lt < 0.25 ? 0.9 * (1 - lt / 0.25) : 0; E.overlay.flashColor = '#ffffff'; E.overlay.frost = easeOut(clamp(lt / 0.6)); E.overlay.speed = 1 - clamp(lt / 0.8); E.overlay.zoomPunch = lt < 0.2 ? 0.06 * (1 - lt / 0.2) : 0;
        E.overlay.tint = '#9fdcff'; E.overlay.tintA = 0.18 * clamp(lt / 0.5); } },
    { at: 'bighuss', offset: 1.0, name: 'frozen-room', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); E.points.forEach(p => p.color.set('#bfe8ff')); this.s = E.snowman(OURS, PR.x, PR.z + 13.6, Math.PI); this.sms = floorCrowd(E, 22, 5); this.pp = partyPeople(E); this.dj = dj(E); E.focus(PR.x, 0, PR.z + 4); },
      update(E, lt, t) { E.party.update(0.5, { freeze: 1, intensity: 0.5 }); E.party.setDoor(1); this.s.setMouth('flat').setEyes('open').apply({});
        this.sms.forEach(s => s.setEyes('wide').setMouth('o').apply({ melt: 0.6 })); const p = this.pp; [p.g, p.m, p.b, p.k].forEach(h => h.setExpr('shocked').apply({ armLx: -20, armRx: -20 })); this.dj.setExpr('shocked').apply({});
        E.orbit(V(PR.x, 3, PR.z + 2), -28 + lt * 6, 24, 14, { fov: 52 }); E.overlay.frost = 0.7; E.overlay.tint = '#9fdcff'; E.overlay.tintA = 0.16; } },
    { at: 'froze', name: 'reform', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.sms = floorCrowd(E, 22, 5); this.pp = partyPeople(E); this.s = E.snowman(OURS, PR.x, PR.z + 13.6, Math.PI); E.focus(PR.x, 0, PR.z + 2); },
      update(E, lt, t) { E.party.update(t, { freeze: 1 - clamp(lt / 1.6), intensity: 0.4 + clamp(lt / 1.2) * 0.6 });
        this.sms.forEach((s, i) => { const k = clamp((lt - 0.08 * (i % 8)) / 0.55); const m = 0.6 * (1 - backOut(k)); s.setEyes(k > 0.7 ? 'open' : 'wide').setMouth(k > 0.7 ? 'grin' : 'o'); s.apply(Object.assign(k >= 1 ? E.SA.hop(t, i * 0.1, 0.4) : {}, { melt: Math.max(0, m) })); });
        const p = this.pp; [p.g, p.m, p.b, p.k].forEach((h, i) => h.setExpr(lt > 0.5 ? 'joy' : 'wow').apply(lt > 0.5 ? E.A.cheer(t, i * 0.2) : {})); this.s.setMouth('smile').apply({});
        E.orbit(V(PR.x, 2.6, PR.z + 1), 4 + lt * 8, 12, 17, { fov: 52 }); E.overlay.frost = 0.6 * (1 - clamp(lt / 1.0)); E.overlay.tint = '#9fdcff'; E.overlay.tintA = 0.14 * (1 - clamp(lt / 1.0)); } },
    { at: 'watching', name: 'flashback', snow: 0.8,
      enter(E) { this.y = yard(E); this.y.kid.place(-15.2, 0, hz + 3.8, H); },
      update(E, lt, t) { this.y.kid.setExpr('strain').apply(E.A.pushup(t * 1.45)); const look = Math.sin(t * 9.1) * 0.5 + 0.5;
        const kk = smooth(clamp((lt - 0.15) / 0.3)); this.y.sm.eyes.forEach((e, i) => { e.position.x = (i ? 0.21 : -0.21) - 0.075 * kk + 0.01 * look; e.position.y = 0.6; }); this.y.sm.apply({ headX: 6, headY: -12 * kk });
        E.orbit(E.headPos(this.y.sm, -0.3), 132, 6, 6.4, { fov: 46 }); E.overlay.tint = '#ffcf8a'; E.overlay.tintA = 0.16; E.overlay.vignette = 0.45; } },
    { at: 'watching@4', name: 'fistbump', snow: 0,
      enter(E) { E.setEnv('party'); partyLights(E); this.k = E.human(KID, PR.x - 1.3, PR.z + 5, H); this.s = E.snowman(OURS, PR.x + 1.5, PR.z + 5, -H); this.sms = floorCrowd(E, 16, 12); clearLine(this.sms, PR.x, PR.z + 15.5, PR.x, PR.z + 5, 2.6, 12); clearAround(this.sms, PR.x, PR.z + 5, 3.2); this.pp = partyPeople(E); this.dj = dj(E); E.focus(PR.x, 0, PR.z + 4); },
      update(E, lt, t) { E.party.update(t); const k = smooth(clamp((lt - 0.25) / 0.35));
        this.k.setExpr(lt > 0.6 ? 'joy' : 'happy').apply({ armRx: -85 * k, lean: 4 * k }); this.s.setMouth(lt > 0.55 ? 'grin' : 'smile').apply({ armL: 10 + 60 * k, armLx: 0, headZ: 4 });
        this.sms.forEach((s, i) => s.setMouth('grin').apply(E.SA.hop(t, i * 0.12, 0.4))); const p = this.pp; [p.g, p.m, p.b, p.k].forEach((h, i) => h.setExpr('joy').apply(E.A.cheer(t, i * 0.2))); this.dj.setExpr('joy').apply(E.A.cheer(t));
        E.cam([PR.x + 0.3, 4.6, PR.z + 15.5], [PR.x + 0.1, 3.3, PR.z + 5], { fov: 46 }); E.overlay.flash = lt > 0.58 && lt < 0.72 ? 0.25 : 0; } },
    // ---------------- JULY ----------------
    { at: 'july', name: 'summer', snow: 0, offset: -0.12,
      enter(E) { E.setEnv('summer-day'); const R = rng(51); this.pp = []; for (let i = 0; i < 6; i++) this.pp.push(E.human(Object.assign(TOWNFOLK(i), { shortSleeves: true, scarf: null, style: 'plain' }), (i % 2 ? 7.8 : -8) , -6 - i * 6, i % 2 ? Math.PI : 0));
        this.ic = P.hold(this.pp[0], P.iceCream(), 1); E.focus(0, 0, -15); },
      update(E, lt, t) { this.pp.forEach((p, i) => { p.root.position.z += (i % 2 ? -1 : 1) * 0.01; p.setExpr(i % 2 ? 'happy' : 'smirk').apply(E.A.walk(t, i * 0.3, 0.8)); });
        E.camMove({ pos: [0.5, 3.0, 14], look: [0, 6, -30], fov: 56 }, { pos: [0.5, 3.6, 11], look: [0, 6.4, -30], fov: 54 }, lt / 1.0);
        E.overlay.whip = lt < 0.16 ? 1 - lt / 0.16 : 0; E.overlay.heat = 0.25; } },
    { at: 'melted', name: 'puddles', snow: 0,
      enter(E) { E.setEnv('summer-day'); const acc = [{ hat: 'chef' }, { bowtie: '#d6336c' }, { hat: 'tophat', sash: '#c0392b' }, { scarf: '#3b7be2' }, { hat: 'beanie', hatColor: '#8e44ad' }, { headphones: true, scarf: '#7d3cff' }];
        this.m = acc.map((a, i) => { const s = E.snowman(a, -13 + (i % 2) * 0.8, -20 - i * 7.5, H + (i % 3) * 0.3); s.apply({ melt: 1, noNose: true }); const c = E.add(P.carrot()); c.position.set(s.root.position.x + 1.2, 0.1, s.root.position.z + 0.6); c.rotation.y = i; return s; });
        E.focus(-10, 0, -35); },
      update(E, lt, t) { E.camMove({ pos: [-4.5, 3.4, -14], look: [-13, 0.6, -24], fov: 48 }, { pos: [-4.5, 3.4, -24], look: [-13, 0.6, -34], fov: 48 }, lt / 1.6); E.overlay.heat = 0.3; } },
    { at: 'melted@5', name: 'ours-summer', snow: 0,
      enter(E) { E.setEnv('summer-day'); this.s = E.snowman(Object.assign({}, OURS, { shades: true }), YS[0], YS[1], H); E.focus(-12, 0, hz); },
      update(E, lt, t) { this.s.setMouth('smile').apply({ headZ: 6 }); const k = smooth(clamp((lt - 0.2) / 0.15));
        E.orbit(E.headPos(this.s, -1.2), 90, -10, lerp(7.5, 5.2, k), { fov: 46 }); E.overlay.heat = 0.2; } },
    { at: 'huss3', name: 'end-huss', snow: 0,
      enter(E) { E.setEnv('summer-day'); this.k = E.human(KID_SUMMER, YK[0], YK[1], H); this.s = E.snowman(Object.assign({}, OURS, { shades: true }), YS[0], YS[1], H);
        hussPuffs(E, this.s, 'huss3', { color: '#dff3ff', glow: 0.5, size: 0.5 }); E.focus(-12, 0, hz); },
      update(E, lt, t) { this.k.setExpr('huss').apply(E.A.punch(t)); const s = Math.sin(t * 13.2);
        this.s.setMouth('o').apply({ armL: 60 + s * 30, armR: 60 - s * 30, armLx: -40, armRx: -40, hop: Math.abs(s) * 0.12 });
        E.orbit(V(-12.6, 3.2, hz + 0.5), lerp(44, 36, lt / 2.4), 6, lerp(9.5, 13, easeInOut(lt / 2.4)), { fov: 50 }); } },
  ];
  return shots;
}

// sound design cue sheet (resolved against the timeline in main.js)
export const cues = [
  { at: 'hook', music: 'intro' },
  { at: 'hook@5', sfx: 'sparkle' },
  { at: 'except1', music: 'duck' }, { at: 'except1@1', sfx: 'boom' },
  { at: 'huss1', music: 'intro' },
  { at: 'baker', sfx: 'whoosh', offset: -0.08 },
  { at: 'baker2', sfx: 'drip', offset: 0.3 },
  { at: 'mayor2', sfx: 'cheer' },
  { at: 'midnight', sfx: 'whoosh', offset: -0.08 }, { at: 'midnight', music: 'night' }, { at: 'midnight@4', sfx: 'bell' },
  { at: 'midnight@5', sfx: 'whoosh', offset: -0.05 },
  { at: 'except2', music: 'duck' }, { at: 'except2@1', sfx: 'boom' }, { at: 'except2', sfx: 'wind' },
  { at: 'stare', music: 'night' },
  { at: 'stare@3', sfx: 'splat', offset: 0.32 },
  { at: 'stare@6', sfx: 'boom_soft' },
  { at: 'huss2', sfx: 'whoosh', offset: -0.05 },
  { at: 'party', sfx: 'whoosh', offset: -0.12 }, { at: 'party', music: 'party' },
  { at: 'xmas', sfx: 'sparkle' },
  { at: 'hotter@4', music: 'loud' },
  { at: 'wet', sfx: 'scratch', offset: -0.56 }, { at: 'wet', music: 'stop', offset: -0.5 },
  { at: 'melting', sfx: 'sizzle' }, { at: 'melting', music: 'tension' },
  { at: 'carrots', sfx: 'plops' },
  { at: 'carrots@2', sfx: 'gasp' },
  { at: 'somebody', sfx: 'panic' },
  { at: 'moved', music: 'stop', offset: -0.45 }, { at: 'moved@4', sfx: 'boom' }, { at: 'moved', sfx: 'wind' }, { at: 'moved@4', music: 'musicbox', offset: 0.15 }, { at: 'walked@6', music: 'stop' },
  { at: 'walked', sfx: 'door', offset: 0.15 }, { at: 'walked', sfx: 'wind', offset: 0.15 },
  { at: 'breath', sfx: 'inhale' }, { at: 'breath', music: 'riser' },
  { at: 'bighuss', sfx: 'impact' }, { at: 'bighuss', sfx: 'freeze', offset: 0.1 }, { at: 'bighuss', music: 'stop' },
  { at: 'froze', music: 'triumph' }, { at: 'froze', sfx: 'cheer', offset: 0.5 },
  { at: 'watching', sfx: 'whoosh', offset: -0.08 },
  { at: 'watching@4', sfx: 'punch', offset: 0.6 },
  { at: 'july', sfx: 'whoosh', offset: -0.2 }, { at: 'july', music: 'summer', offset: -0.12 }, { at: 'july', sfx: 'birds' },
  { at: 'melted@5', sfx: 'boom' },
  { at: 'huss3', music: 'summer' },
];
