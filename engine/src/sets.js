// Sets: the town (winter/summer, day/dusk/night), party house interior, props.
import { THREE, rbox, box, sphere, cyl, cone, torus, mesh, mat, basic, canvasTex, texMat, roundRect, labelTex, rng, roofGeo, gradientTex } from './lib.js';

// ---------------- facades ----------------
const facadeCache = new Map();
function facadeTex(color, variant, lit) {
  const key = color + variant + lit;
  if (facadeCache.has(key)) return facadeCache.get(key);
  const t = canvasTex(512, 384, (ctx, W, H) => {
    if (lit === 'emissive') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    else {
      ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
      // siding lines
      ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 3;
      if (variant % 3 !== 2) for (let y = 10; y < H; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      else { ctx.strokeStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < H; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (y / 16) % 2 ? 0 : 20; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16); ctx.stroke(); } } }
    }
    const win = (x, y, w, h) => {
      if (lit === 'emissive') { ctx.fillStyle = '#ffcf6a'; ctx.fillRect(x + 8, y + 8, w - 16, h - 16); return; }
      ctx.fillStyle = '#ffffff'; roundRect(ctx, x, y, w, h, 6); ctx.fill();
      ctx.fillStyle = '#8ec9f0'; ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(x + 12, y + h - 14); ctx.lineTo(x + w * 0.55, y + 10); ctx.lineTo(x + w * 0.7, y + 10); ctx.lineTo(x + 26, y + h - 14); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x + w / 2 - 3, y, 6, h); ctx.fillRect(x, y + h / 2 - 3, w, 6);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x - 6, y + h, w + 12, 8);
    };
    win(48, 60, 110, 96); win(354, 60, 110, 96); win(48, 230, 110, 96);
    // door
    if (lit !== 'emissive') {
      ctx.fillStyle = ['#7a3b2e', '#2e5e7a', '#2f6b3f', '#8e2b3a'][variant % 4]; roundRect(ctx, 296, 214, 92, 170, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(310, 232, 64, 40); ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.arc(370, 300, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(288, 206, 108, 10);
    } else { ctx.fillStyle = '#ffcf6a'; ctx.fillRect(310, 232, 64, 40); }
  });
  facadeCache.set(key, t);
  return t;
}
function towerTex(color, band) {
  return canvasTex(128, 512, (ctx, W, H) => {
    ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = band; for (let y = 14; y < H; y += 34) ctx.fillRect(0, y, W, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, 0, 10, H);
  });
}
function towerLitTex() {
  return canvasTex(128, 512, (ctx, W, H) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const r = rng(7);
    for (let y = 14; y < H; y += 34) for (let x = 6; x < W; x += 20) if (r() > 0.45) { ctx.fillStyle = '#ffd98a'; ctx.fillRect(x, y + 2, 12, 10); } });
}

// ---------------- Town ----------------
const HOUSE_COLORS = ['#f2a7b8', '#f7d774', '#8ec5ec', '#a8e0b8', '#e9e2d0', '#f4b183', '#b9a7f0', '#f08a7e'];
const ROOF_COLORS = ['#3f7d5a', '#a8453b', '#4a5d7a', '#7a4a3b', '#3f7d5a', '#5a4a7a'];

export class Town {
  constructor() {
    this.root = new THREE.Group(); this.root.name = 'town';
    this.winterOnly = []; this.summerOnly = []; this.nightLit = []; this.windowMats = []; this.lampBulbs = [];
    const R = rng(42);
    // ground
    this.groundMat = new THREE.MeshStandardMaterial({ color: '#eef4fb', roughness: 1 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), this.groundMat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; this.root.add(ground);
    // road
    const road = mesh(box(11, 0.04, 420), mat('#4a4f57', { roughness: 0.95 }), { cast: false }); road.position.set(0, 0.02, -120); this.root.add(road);
    const dashM = mat('#f5f5f5');
    for (let z = 40; z > -300; z -= 7) { const d = mesh(box(0.35, 0.05, 3.2), dashM, { cast: false }); d.position.set(0, 0.04, z); this.root.add(d); }
    for (const s of [-1, 1]) { const l = mesh(box(0.25, 0.05, 420), dashM, { cast: false }); l.position.set(s * 5.0, 0.04, -120); this.root.add(l); }
    // snow banks along road edges (winter)
    for (const s of [-1, 1]) { const bank = mesh(rbox(1.2, 0.45, 420, 0.2), mat('#ffffff'), { cast: false }); bank.position.set(s * 5.9, 0.12, -120); this.root.add(bank); this.winterOnly.push(bank); }
    // sidewalks
    for (const s of [-1, 1]) { const sw = mesh(box(3.2, 0.25, 420), mat('#c9ced6'), { cast: false }); sw.position.set(s * 8.1, 0.12, -120); this.root.add(sw); }
    // houses both sides
    this.houses = [];
    let ci = 0;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 18; i++) {
        const z = 28 - i * 15 + (s > 0 ? 7 : 0);
        if (s > 0 && i === 4) { this.partyZ = z; continue; } // gap for the party house
        if (s < 0 && i === 2) { this.homeZ = z; }
        if (s < 0 && i === 10) { this.bingoZ = z; continue; }
        const color = HOUSE_COLORS[(ci + (s > 0 ? 3 : 0)) % HOUSE_COLORS.length]; ci++;
        const h = this._house(color, ROOF_COLORS[(i * 2 + (s > 0 ? 1 : 0)) % ROOF_COLORS.length], i + (s > 0 ? 5 : 0), R);
        h.position.set(s * 21, 0, z); h.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; this.root.add(h); this.houses.push(h);
        // trees + lamp between houses
        const tr = this._pine(R); tr.position.set(s * (13 + R() * 3), 0, z - 7.5); this.root.add(tr);
        const rt = this._roundTree(R); rt.position.copy(tr.position); this.root.add(rt);
        if (i % 2 === 0) { const lamp = this._lamp(); lamp.position.set(s * 6.8, 0, z - 4); lamp.rotation.y = s < 0 ? 0 : Math.PI; this.root.add(lamp); }
      }
    }
    // home yard fence (kid's house is left side at homeZ)
    this.home = new THREE.Vector3(-21, 0, this.homeZ);
    const fenceM = mat('#ffffff');
    for (let k = -6; k <= 6; k++) { const p = mesh(rbox(0.22, 1.2, 0.22, 0.05), fenceM); p.position.set(-10.2, 0.6, this.homeZ + k * 1.0); this.root.add(p); }
    for (const y of [0.45, 0.95]) { const rail = mesh(box(0.12, 0.14, 12.4), fenceM); rail.position.set(-10.2, y, this.homeZ); this.root.add(rail); }
    // party house
    this.party = this._partyHouse(); this.party.position.set(22, 0, this.partyZ); this.party.rotation.y = -Math.PI / 2; this.root.add(this.party);
    this.partyDoor = new THREE.Vector3(13.8, 0, this.partyZ);
    // town hall + bingo + cocoa landmarks (placed further down the street)
    // backdrop: hills, skyline, water tower — distributed around
    const hillWinter = mat('#f4f8fd'), hillSummer = mat('#7cc35b');
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2, r = 280 + R() * 60;
      const hs = 40 + R() * 40;
      for (const [m, arr] of [[hillWinter, this.winterOnly], [hillSummer, this.summerOnly]]) {
        const h = mesh(sphere(1, 24, 12), m, { cast: false }); h.scale.set(hs * 1.6, hs * 0.5, hs); h.position.set(Math.cos(a) * r, -4, Math.sin(a) * r - 40); this.root.add(h); arr.push(h);
      }
    }
    const towers = [['#f6b8c8', '#e8909f'], ['#fde39a', '#f0c55a'], ['#b8dcf6', '#8bbfe6'], ['#c4f0d2', '#93d6aa'], ['#ffffff', '#c7d8ec'], ['#f9c9a6', '#eea47a']];
    this.towerLit = towerLitTex();
    for (let i = 0; i < 22; i++) {
      const [c, b] = towers[i % towers.length];
      const w = 9 + R() * 8, hgt = 35 + R() * 55, d = 9 + R() * 6;
      const m = new THREE.MeshStandardMaterial({ map: towerTex(c, b), roughness: 0.9, emissiveMap: this.towerLit, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
      this.windowMats.push(m);
      const tw = mesh(box(w, hgt, d), m, { cast: false });
      const a = -Math.PI / 2 + (R() - 0.5) * 1.3; const r = 230 + R() * 50;
      tw.position.set(Math.cos(a) * r * 0.9, hgt / 2 - 2, Math.sin(a) * r - 30); this.root.add(tw);
    }
    // water tower
    const wt = new THREE.Group(); const tank = mesh(cyl(6, 6, 7, 24), mat('#8fd0e6')); tank.position.y = 22; wt.add(tank);
    const capT = mesh(cone(6.6, 3.5, 24), mat('#7fb8cc')); capT.position.y = 27.2; wt.add(capT);
    for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { const leg = mesh(cyl(0.4, 0.4, 19, 6), mat('#e0e0e0')); leg.position.set(x, 9.5, z); wt.add(leg); }
    wt.position.set(-40, 0, -235); this.root.add(wt);
    // christmas lights on houses (winter)
    this._xmasLights(R);
    // cloud groups (day)
    this.clouds = new THREE.Group(); const cm = mat('#ffffff', { roughness: 1 });
    for (let i = 0; i < 14; i++) { const c = new THREE.Group(); const n = 4 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) { const p = mesh(sphere(1, 16, 10), cm, { cast: false }); const s = 4 + R() * 4; p.scale.set(s * 1.3, s, s); p.position.set(k * 6 - n * 3, R() * 3, R() * 3); c.add(p); }
      const a = -Math.PI / 2 + (R() - 0.5) * 2.6, r = 160 + R() * 80; c.position.set(Math.cos(a) * r, 55 + R() * 40, Math.sin(a) * r); c.lookAt(0, c.position.y, 0); this.clouds.add(c); }
    this.root.add(this.clouds);
    // moon + stars (night)
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 20), basic('#fff8dc', { fog: false })); this.moon.position.set(60, 95, -230); this.root.add(this.moon);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,220,0.9)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false }));
    glow.scale.set(60, 60, 1); this.moon.add(glow);
    const starGeo = new THREE.BufferGeometry(); const sp = [];
    for (let i = 0; i < 600; i++) { const a = R() * Math.PI * 2, e = 0.15 + R() * 1.2, r = 350; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false })); this.root.add(this.stars);
    this.setSeason('winter'); this.setTime('day');
  }
  _house(color, roofColor, variant, R) {
    const g = new THREE.Group();
    const W = 11, D = 9, H = 6.5; // W along local x (street-facing width), D depth
    const bodyM = mat(color);
    const body = mesh(box(W, H, D), bodyM); body.position.y = H / 2; g.add(body);
    const fm = new THREE.MeshStandardMaterial({ map: facadeTex(color, variant, 'day'), emissiveMap: facadeTex(color, variant, 'emissive'), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, roughness: 0.9 });
    this.windowMats.push(fm);
    const fac = new THREE.Mesh(new THREE.PlaneGeometry(W, H), fm); fac.position.set(0, H / 2, D / 2 + 0.01); fac.receiveShadow = true; g.add(fac);
    const roof = mesh(roofGeo(D, 3.6, W, 0.6), mat(roofColor)); roof.position.y = H; roof.rotation.y = Math.PI / 2; g.add(roof);
    // snow cap
    const cap = mesh(roofGeo(D, 3.6, W, 0.75), mat('#ffffff')); cap.position.y = H + 0.18; cap.rotation.y = Math.PI / 2; cap.scale.set(1.0, 1.0, 1.0); g.add(cap); this.winterOnly.push(cap);
    const ch = mesh(box(1.2, 3, 1.2), mat('#9a5a45')); ch.position.set(W * 0.28, H + 2.4, -1.2); g.add(ch);
    const chs = mesh(rbox(1.4, 0.4, 1.4, 0.15), mat('#ffffff')); chs.position.set(W * 0.28, H + 4.0, -1.2); g.add(chs); this.winterOnly.push(chs);
    // porch step
    const step = mesh(box(3, 0.4, 1.4), mat('#d8d8d8')); step.position.set(1.7, 0.2, D / 2 + 0.7); g.add(step);
    // wreath on door (winter)
    const wr = mesh(torus(0.45, 0.16, 8, 16), mat('#2f7a3f')); wr.position.set(1.65, 3.6, D / 2 + 0.1); g.add(wr); this.winterOnly.push(wr);
    const bow = mesh(sphere(0.14, 8, 6), mat('#d62b2b')); bow.position.set(1.65, 3.15, D / 2 + 0.2); g.add(bow); this.winterOnly.push(bow);
    g.userData.roofY = H; g.userData.W = W; g.userData.D = D;
    return g;
  }
  _pine(R) {
    const g = new THREE.Group(); const s = 0.9 + R() * 0.5;
    const trunk = mesh(cyl(0.35, 0.45, 2, 8), mat('#7a5232')); trunk.position.y = 1; g.add(trunk);
    for (let k = 0; k < 3; k++) {
      const c = mesh(cone(2.6 - k * 0.6, 3 - k * 0.4, 9), mat('#2f6b48', { flat: true })); c.position.y = 2.6 + k * 1.7; g.add(c);
      const sn = mesh(cone(1.5 - k * 0.35, 1.4, 9), mat('#ffffff', { flat: true })); sn.position.y = 3.5 + k * 1.7 + 0.25; g.add(sn); this.winterOnly.push(sn);
    }
    g.scale.setScalar(s); this.winterOnly.push(g);
    return g;
  }
  _roundTree(R) {
    const g = new THREE.Group(); const s = 0.9 + R() * 0.5;
    const trunk = mesh(cyl(0.35, 0.45, 2.6, 8), mat('#7a5232')); trunk.position.y = 1.3; g.add(trunk);
    const c = mesh(new THREE.IcosahedronGeometry(2.6, 1), mat('#5fb64a', { flat: true })); c.position.y = 4.4; g.add(c);
    const c2 = mesh(new THREE.IcosahedronGeometry(1.7, 1), mat('#6cc455', { flat: true })); c2.position.set(1.2, 5.4, 0.4); g.add(c2);
    g.scale.setScalar(s); this.summerOnly.push(g);
    return g;
  }
  _lamp() {
    const g = new THREE.Group(); const m = mat('#3b3f46');
    const pole = mesh(cyl(0.12, 0.16, 7, 8), m); pole.position.y = 3.5; g.add(pole);
    const arm = mesh(box(1.6, 0.14, 0.14), m); arm.position.set(0.7, 7, 0); g.add(arm);
    const head = mesh(rbox(0.9, 0.35, 0.6, 0.1), m); head.position.set(1.4, 6.85, 0); g.add(head);
    const bulb = new THREE.Mesh(sphere(0.28, 12, 8), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 0.2 })); bulb.position.set(1.4, 6.6, 0); g.add(bulb);
    this.lampBulbs.push(bulb);
    return g;
  }
  _xmasLights(R) {
    const cols = ['#ff3b3b', '#3bff6e', '#3b8bff', '#ffd23b', '#ff6bd6'];
    const geo = sphere(0.16, 8, 6);
    this.xmas = [];
    for (const c of cols) { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6 }); const im = new THREE.InstancedMesh(geo, m, 900); im.count = 0; this.xmas.push(im); this.root.add(im); this.winterOnly.push(im); }
    const dummy = new THREE.Object3D(); let k = 0;
    for (const h of this.houses) {
      h.updateMatrixWorld(true);
      const W = h.userData.W, D = h.userData.D, H = h.userData.roofY;
      for (let i = 0; i <= 18; i++) {
        const x = -W / 2 - 0.4 + (W + 0.8) * i / 18;
        const sag = Math.sin((i % 3) / 3 * Math.PI) * 0.25;
        dummy.position.set(x, H - 0.1 - sag, D / 2 + 0.75); dummy.updateMatrix();
        const m4 = dummy.matrix.clone().premultiply(h.matrixWorld);
        const im = this.xmas[k % cols.length]; im.setMatrixAt(im.count++, m4); k++;
      }
    }
    this.xmas.forEach(im => { im.instanceMatrix.needsUpdate = true; });
  }
  _partyHouse() {
    const g = new THREE.Group();
    const W = 16, D = 12, H = 9;
    const body = mesh(box(W, H, D), mat('#6c4bd6')); body.position.y = H / 2; g.add(body);
    const trim = mesh(box(W + 0.6, 0.8, D + 0.6), mat('#4a2fa8')); trim.position.y = H + 0.4; g.add(trim);
    const snowTop = mesh(rbox(W + 0.4, 0.5, D + 0.4, 0.2), mat('#ffffff')); snowTop.position.y = H + 0.95; g.add(snowTop); this.winterOnly.push(snowTop);
    // neon sign
    this.partySignMat = texMat(labelTex('PARTY HOUSE', { w: 1024, h: 200, bg: '#2a1650', fg: '#ff7ae0', font: '900 120px "TikTok Sans", "Rubik", sans-serif', glow: '#ff3dc8', border: '#ffd1f4', radius: 30 }),
      { emissive: '#ffffff', emissiveIntensity: 0.25 });
    this.partySignMat.emissiveMap = this.partySignMat.map;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.35), this.partySignMat); sign.position.set(0, H - 1.6, D / 2 + 0.05); g.add(sign);
    // door (two leaves) — door pivot so it can swing open
    this.partyDoorL = new THREE.Group(); this.partyDoorR = new THREE.Group();
    const doorM = mat('#d8344a');
    for (const [piv, s] of [[this.partyDoorL, -1], [this.partyDoorR, 1]]) {
      piv.position.set(s * 2.0, 0, D / 2 + 0.05); g.add(piv);
      const leaf = mesh(rbox(2.0, 4.6, 0.25, 0.06), doorM); leaf.position.set(-s * 1.0, 2.3, 0); piv.add(leaf);
      const knob = mesh(sphere(0.12, 8, 6), mat('#f5c542')); knob.position.set(-s * 1.7, 2.3, 0.18); piv.add(knob);
    }
    // door light spill (visible when open)
    this.doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.6), new THREE.MeshBasicMaterial({ color: '#ff8af0' })); this.doorGlow.position.set(0, 2.3, D / 2 - 0.05); g.add(this.doorGlow);
    // windows with party light
    this.partyWinMat = new THREE.MeshStandardMaterial({ color: '#2b1b4a', emissive: '#ff5ad1', emissiveIntensity: 0.0 });
    for (const x of [-5.5, 5.5]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.4), this.partyWinMat); w.position.set(x, 3.4, D / 2 + 0.04); g.add(w);
      const f = mesh(box(3.4, 0.25, 0.3), mat('#ffffff')); f.position.set(x, 2.1, D / 2 + 0.1); g.add(f); }
    this.banner = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.8), texMat(labelTex('CHRISTMAS EVE PARTY', { w: 1024, h: 140, bg: '#c8102e', fg: '#ffffff', font: '900 92px "TikTok Sans", "Rubik", sans-serif', border: '#ffd54a', radius: 16 }), { side: THREE.DoubleSide }));
    this.banner.position.set(0, H + 2.2, D / 2 + 0.3); this.banner.visible = false; g.add(this.banner);
    for (const s2 of [-1, 1]) { const pole = mesh(cyl(0.1, 0.1, 3.2, 6), mat('#ddd')); pole.position.set(s2 * 6.7, H + 1.2, D / 2 + 0.3); pole.visible = false; g.add(pole); this['bannerPole' + s2] = pole; }
    // closed sign (optional)
    this.closedSign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.8), texMat(labelTex('CLOSED', { w: 256, h: 96, bg: '#ffffff', fg: '#c0392b', font: '900 60px "TikTok Sans", "Rubik", sans-serif', border: '#c0392b' })));
    this.closedSign.position.set(0, 5.2, D / 2 + 0.2); this.closedSign.visible = false; g.add(this.closedSign);
    // string lights across facade
    const cols = ['#ff3b3b', '#3bff6e', '#3b8bff', '#ffd23b', '#ff6bd6'];
    for (let i = 0; i < 30; i++) { const c = cols[i % 5]; const b = new THREE.Mesh(sphere(0.18, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 }));
      const x = -W / 2 + 0.3 + i * (W - 0.6) / 29; b.position.set(x, H - 0.1 - Math.sin((i % 6) / 6 * Math.PI) * 0.5, D / 2 + 0.3); g.add(b); }
    // speakers by door
    for (const s of [-1, 1]) { const sp = mesh(rbox(1.2, 2.2, 1, 0.1), mat('#1e1e24')); sp.position.set(s * 3.6, 1.1, D / 2 + 0.8); g.add(sp);
      for (const y of [0.6, 1.6]) { const c = mesh(cyl(0.38, 0.38, 0.1, 16), mat('#444')); c.rotation.x = Math.PI / 2; c.position.set(s * 3.6, y, D / 2 + 1.32); g.add(c); } }
    return g;
  }
  setSeason(s) {
    this.season = s;
    this.winterOnly.forEach(o => o.visible = s === 'winter');
    this.summerOnly.forEach(o => o.visible = s === 'summer');
    this.groundMat.color.set(s === 'winter' ? '#eef4fb' : '#79c257');
  }
  setTime(tod) {
    this.tod = tod;
    const night = tod === 'night', dusk = tod === 'dusk';
    this.windowMats.forEach(m => m.emissiveIntensity = night ? 1.0 : dusk ? 0.55 : 0);
    this.lampBulbs.forEach(b => b.material.emissiveIntensity = night ? 2.5 : dusk ? 1.2 : 0.1);
    this.xmas.forEach(im => im.material.emissiveIntensity = night ? 2.2 : dusk ? 1.5 : 0.5);
    this.clouds.visible = !night;
    this.moon.visible = night || dusk; this.stars.visible = night;
    this.partySignMat.emissiveIntensity = night ? 1.6 : dusk ? 1.0 : 0.3;
    this.partyWinMat.emissiveIntensity = night ? 1.4 : 0;
  }
}

// ---------------- Party interior ----------------
export class PartyRoom {
  constructor() {
    this.root = new THREE.Group(); this.root.name = 'party';
    const N = 10, S = 2.6; this.tiles = [];
    const tileGeo = rbox(S - 0.12, 0.2, S - 0.12, 0.06);
    this.tileCols = ['#ff4fa3', '#ffd23f', '#3fd2ff', '#7a5cff', '#4cff8a', '#ff7a3f'];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const m = new THREE.MeshStandardMaterial({ color: '#222', emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.4 });
      const t = mesh(tileGeo, m, { cast: false }); t.position.set((i - N / 2 + 0.5) * S, 0.1, (j - N / 2 + 0.5) * S); this.root.add(t); this.tiles.push({ m, i, j });
    }
    const base = mesh(box(N * S + 0.4, 0.15, N * S + 0.4), mat('#141018'), { cast: false }); base.position.y = 0.0; this.root.add(base);
    const floor = mesh(box(80, 0.1, 80), mat('#2a1d3a'), { cast: false }); floor.position.y = -0.04; this.root.add(floor);
    // walls
    const wallM = mat('#3b2466');
    const back = mesh(box(40, 16, 0.5), wallM); back.position.set(0, 8, -16); this.root.add(back);
    for (const s of [-1, 1]) { const w = mesh(box(0.5, 16, 40), wallM); w.position.set(s * 18, 8, 0); this.root.add(w); }
    const front = mesh(box(40, 16, 0.5), wallM); front.position.set(0, 8, 18); this.root.add(front);
    this.frontWall = front;
    const ceil = mesh(box(40, 0.5, 40), mat('#1d1230')); ceil.position.y = 16; this.root.add(ceil);
    // door in the front wall (opening + door leaves)
    this.doorGap = mesh(box(4.4, 5, 0.6), mat('#0d0a12')); this.doorGap.position.set(0, 2.5, 17.9); this.root.add(this.doorGap);
    this.doorL = new THREE.Group(); this.doorR = new THREE.Group();
    for (const [piv, s] of [[this.doorL, -1], [this.doorR, 1]]) { piv.position.set(s * 2.1, 0, 17.6); this.root.add(piv);
      const leaf = mesh(rbox(2.1, 4.8, 0.2, 0.05), mat('#d8344a')); leaf.position.set(-s * 1.05, 2.4, 0); piv.add(leaf); }
    this.outsideLight = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.8), new THREE.MeshBasicMaterial({ color: '#cfe6ff' })); this.outsideLight.position.set(0, 2.4, 17.54); this.outsideLight.rotation.y = Math.PI; this.outsideLight.visible = false; this.root.add(this.outsideLight);
    // cold light spilling onto the floor through the open door
    this.doorSpill = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 9), new THREE.MeshBasicMaterial({ map: gradientTex([[0, 'rgba(200,230,255,0)'], [1, 'rgba(200,230,255,0.85)']]), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.doorSpill.rotation.x = -Math.PI / 2; this.doorSpill.position.set(0, 0.24, 13.0); this.doorSpill.visible = false; this.root.add(this.doorSpill);
    // DJ booth
    const booth = mesh(rbox(8, 2.2, 2.4, 0.15), mat('#1b1b22')); booth.position.set(0, 1.1, -12.5); this.root.add(booth);
    const boothFront = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.8), texMat(labelTex('DJ', { w: 512, h: 128, bg: '#120c1e', fg: '#41e8ff', glow: '#41e8ff', font: '900 100px "TikTok Sans", "Rubik", sans-serif' }), { emissive: '#ffffff', emissiveIntensity: 1 }));
    boothFront.material.emissiveMap = boothFront.material.map; boothFront.position.set(0, 1.1, -11.28); this.root.add(boothFront);
    for (const x of [-2.2, 2.2]) { const deck = mesh(cyl(0.9, 0.9, 0.15, 24), mat('#333')); deck.position.set(x, 2.3, -12.5); this.root.add(deck); this['deck' + (x > 0 ? 'R' : 'L')] = deck; }
    this.knob = mesh(cyl(0.22, 0.22, 0.25, 12), mat('#ff3d6e', { emissive: '#ff3d6e', emissiveIntensity: 0.5 })); this.knob.position.set(0, 2.35, -12.1); this.root.add(this.knob);
    for (const s of [-1, 1]) for (const y of [0, 3.2]) { const sp = mesh(rbox(2.6, 3.1, 2.2, 0.12), mat('#15151b')); sp.position.set(s * 6.8, 1.55 + y, -13.4); this.root.add(sp);
      for (const yy of [0.8, 2.2]) { const c = mesh(cyl(0.85 - (yy > 1 ? 0.35 : 0), 0.85 - (yy > 1 ? 0.35 : 0), 0.1, 20), mat('#3a3a44')); c.rotation.x = Math.PI / 2; c.position.set(s * 6.8, y + yy, -12.25); this.root.add(c); } }
    // disco ball
    const facet = canvasTex(256, 128, (ctx) => { for (let y = 0; y < 128; y += 8) for (let x = 0; x < 256; x += 8) { const v = 140 + Math.floor(Math.random() * 115); ctx.fillStyle = `rgb(${v},${v},${v + 10})`; ctx.fillRect(x, y, 7, 7); } });
    this.ball = new THREE.Mesh(sphere(1.6, 32, 20), new THREE.MeshStandardMaterial({ map: facet, metalness: 0.9, roughness: 0.25, emissive: '#ffffff', emissiveMap: facet, emissiveIntensity: 0.35 }));
    this.ball.position.set(0, 12.6, 0); this.root.add(this.ball);
    const string = mesh(cyl(0.04, 0.04, 2, 4), mat('#888')); string.position.set(0, 15, 0); this.root.add(string);
    // string lights on walls
    const cols = ['#ff3b3b', '#3bff6e', '#3b8bff', '#ffd23b', '#ff6bd6'];
    this.wallLights = [];
    for (const [ax, z0, rot] of [[0, -15.6, 0], [-17.6, 0, 1], [17.6, 0, 1]]) for (let i = 0; i < 26; i++) {
      const c = cols[i % 5]; const b = new THREE.Mesh(sphere(0.2, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6 }));
      const u = -15 + i * 30 / 25; const y = 13.2 - Math.sin(((i % 5) / 5) * Math.PI) * 0.9;
      if (rot) b.position.set(ax, y, u); else b.position.set(u, y, z0); this.root.add(b); this.wallLights.push(b);
    }
    // xmas tree in corner
    const tree = new THREE.Group();
    for (let k = 0; k < 4; k++) { const c = mesh(cone(3 - k * 0.65, 3 - k * 0.3, 10), mat('#2fb35a', { flat: true, emissive: '#0d4a22', emissiveIntensity: 0.6 })); c.position.y = 2 + k * 1.8; tree.add(c); }
    const star = mesh(new THREE.OctahedronGeometry(0.6), mat('#ffd23b', { emissive: '#ffd23b', emissiveIntensity: 1.5 })); star.position.y = 9.6; tree.add(star);
    for (let k = 0; k < 24; k++) { const c = cols[k % 5]; const o = mesh(sphere(0.22, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2 })); const a = k * 2.4, y = 1.4 + (k / 24) * 7; const r = 2.6 * (1 - (y - 1) / 9); o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); tree.add(o); }
    tree.position.set(-13.5, 0, -11.5); this.root.add(tree);
    // light beams (additive cones)
    this.beams = [];
    for (let i = 0; i < 6; i++) { const c = this.tileCols[i % 6];
      const b = new THREE.Mesh(new THREE.ConeGeometry(3.2, 15, 20, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      b.position.set(-10 + i * 4, 8, -6 + (i % 2) * 6); this.root.add(b); this.beams.push(b); }
    // frost overlay meshes (for freeze): icicles along ceiling edges
    this.icicles = new THREE.Group();
    for (let i = 0; i < 60; i++) { const ic = mesh(cone(0.25, 1.5 + (i % 4) * 0.5, 6), mat('#cfefff', { roughness: 0.2, transparent: true, opacity: 0.9 })); ic.rotation.x = Math.PI; const u = -17 + (i % 30) * 34 / 29; ic.position.set(i < 30 ? u : -17.4 * (i % 2 ? 1 : -1), 15.2, i < 30 ? -15.4 : (u * 0.9)); this.icicles.add(ic); }
    this.icicles.visible = false; this.root.add(this.icicles);
    this.heat = 0; this.freeze = 0;
  }
  setDoor(k) { this.doorL.rotation.y = -1.6 * k; this.doorR.rotation.y = 1.6 * k; this.outsideLight.visible = k > 0.08; this.doorSpill.visible = k > 0.08; this.doorSpill.material.opacity = 0.55 * k; this.doorGap.visible = k < 0.08; }
  update(t, { heat = 0, freeze = 0, intensity = 1, beams = 1 } = {}) {
    const beat = Math.floor(t * 2.1 * 2);
    for (const tl of this.tiles) {
      const k = (tl.i * 3 + tl.j * 5 + beat) % this.tileCols.length;
      const c = new THREE.Color(this.tileCols[k]);
      if (freeze > 0) c.lerp(new THREE.Color('#bfe8ff'), freeze);
      tl.m.emissive.copy(c); tl.m.emissiveIntensity = (0.55 + 0.45 * (((tl.i + tl.j + beat) % 2) ? 1 : 0.4)) * intensity * (1 - freeze * 0.5);
    }
    this.ball.rotation.y = t * 0.9;
    this.beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.6 + i) * 0.5; b.rotation.x = Math.cos(t * 1.3 + i * 2) * 0.35; b.material.opacity = (0.12 + heat * 0.1) * intensity * (1 - freeze) * beams; b.visible = beams > 0; });
    this.knob.rotation.y = heat * 4;
    this.icicles.visible = freeze > 0.05; this.icicles.scale.y = freeze;
  }
}

// ---------------- props ----------------
export function cocoaStand() {
  const g = new THREE.Group();
  const counter = mesh(rbox(5, 2.4, 2, 0.12), mat('#b8763e')); counter.position.y = 1.2; g.add(counter);
  const top = mesh(rbox(5.4, 0.25, 2.4, 0.08), mat('#8a5428')); top.position.y = 2.5; g.add(top);
  for (const s of [-1, 1]) { const p = mesh(box(0.25, 3.2, 0.25), mat('#8a5428')); p.position.set(s * 2.4, 4.1, -0.8); g.add(p); }
  const awning = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.6), texMat(canvasTex(256, 64, (ctx) => { for (let x = 0; x < 256; x += 32) { ctx.fillStyle = (x / 32) % 2 ? '#ffffff' : '#e23b3b'; ctx.fillRect(x, 0, 32, 64); } }), { side: THREE.DoubleSide }));
  awning.position.set(0, 5.6, -0.2); awning.rotation.x = -0.5; g.add(awning);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), texMat(labelTex('HOT COCOA', { w: 512, h: 128, bg: '#fff4e0', fg: '#7a3b1e', border: '#7a3b1e', font: '900 74px "TikTok Sans", "Rubik", sans-serif' })));
  sign.position.set(0, 1.35, 1.02); g.add(sign);
  g.userData.mugs = [];
  for (const x of [-1.6, -0.6, 1.3]) { const m = mesh(cyl(0.28, 0.24, 0.55, 14), mat(x < 0 ? '#e23b3b' : '#3b7be2')); m.position.set(x, 2.9, 0.4); g.add(m); g.userData.mugs.push(m.position.clone()); }
  return g;
}
export function townHall() {
  const g = new THREE.Group();
  const body = mesh(box(26, 12, 10), mat('#efe6d2')); body.position.set(0, 6, -5); g.add(body);
  const ped = mesh(roofGeo(10, 4.2, 26, 0.6), mat('#dcd1b8')); ped.position.set(0, 12, -5); ped.rotation.y = Math.PI / 2; g.add(ped);
  for (let i = 0; i < 6; i++) { const c = mesh(cyl(0.55, 0.6, 10, 16), mat('#ffffff')); c.position.set(-10 + i * 4, 5.4, 0.6); g.add(c); }
  const steps = mesh(box(24, 0.8, 5), mat('#d8d8d8')); steps.position.set(0, 0.4, 2.6); g.add(steps);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), texMat(labelTex('TOWN HALL', { w: 768, h: 128, bg: '#1f3a6b', fg: '#ffd54a', font: '900 92px "TikTok Sans", "Rubik", sans-serif', radius: 8 })));
  sign.position.set(0, 10.6, 0.05); g.add(sign);
  const podium = mesh(rbox(2.4, 2.0, 1.4, 0.12), mat('#7a4a2b')); podium.position.set(0, 0.8 + 1.0, 4.0); g.add(podium);
  const seal = mesh(cyl(0.55, 0.55, 0.06, 20), mat('#ffd54a')); seal.rotation.x = Math.PI / 2; seal.position.set(0, 1.9, 4.72); g.add(seal);
  const mic = mesh(cyl(0.05, 0.05, 1.0, 6), mat('#222')); mic.position.set(0, 3.2, 3.75); mic.rotation.x = -0.45; g.add(mic);
  const mh = mesh(sphere(0.16, 10, 8), mat('#333')); mh.position.set(0, 3.62, 3.55); g.add(mh);
  for (const s of [-1, 1]) { const fp = mesh(cyl(0.08, 0.08, 7, 6), mat('#ccc')); fp.position.set(s * 6, 4.3, 3.5); g.add(fp);
    const fl = mesh(box(2.2, 1.4, 0.05), mat(s < 0 ? '#2f6fd6' : '#d63b3b')); fl.position.set(s * 6 + 1.1, 7.0, 3.5); g.add(fl); }
  // clock in the pediment (hands animated by story)
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), texMat(canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = '#3a2a1a'; ctx.stroke(); ctx.fillStyle = '#3a2a1a'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.save(); ctx.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); ctx.rotate(a); ctx.fillRect(-4, -12, 8, i % 3 ? 16 : 26); ctx.restore(); } }), { emissive: '#fff3c0', emissiveIntensity: 0.35 }));
  face.material.emissiveMap = face.material.map; face.position.set(0, 13.4, 0.68); g.add(face);
  const handM = mat('#2a1d12');
  const hourP = new THREE.Group(); hourP.position.set(0, 13.4, 0.74); const hh = mesh(box(0.16, 0.85, 0.06), handM); hh.position.y = 0.38; hourP.add(hh); g.add(hourP);
  const minP = new THREE.Group(); minP.position.set(0, 13.4, 0.78); const mh2 = mesh(box(0.1, 1.25, 0.06), handM); mh2.position.y = 0.58; minP.add(mh2); g.add(minP);
  g.userData.clock = { hourP, minP, center: new THREE.Vector3(0, 13.4, 0) };
  g.userData.podium = new THREE.Vector3(0, 0.8, 2.0);
  return g;
}
export function bingoHall() {
  const g = new THREE.Group();
  const body = mesh(box(16, 8, 10), mat('#e8b04a')); body.position.set(0, 4, -5); g.add(body);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), texMat(labelTex('BINGO', { w: 512, h: 128, bg: '#c0392b', fg: '#ffffff', font: '900 100px "TikTok Sans", "Rubik", sans-serif', border: '#ffd54a' })));
  sign.position.set(0, 6.3, 0.06); g.add(sign);
  const door = mesh(rbox(3, 4.4, 0.3, 0.08), mat('#6b3a1e')); door.position.set(0, 2.2, 0.1); g.add(door);
  for (const x of [-5, 5]) { const w = mesh(box(3, 2.4, 0.1), mat('#9fd6ff')); w.position.set(x, 3.4, 0.06); g.add(w); }
  const snow = mesh(rbox(16.4, 0.5, 10.4, 0.2), mat('#ffffff')); snow.position.set(0, 8.2, -5); g.add(snow);
  return g;
}
