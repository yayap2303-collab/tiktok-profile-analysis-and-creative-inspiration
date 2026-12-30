// Effects: snowfall, puffs (breath/steam), 2D overlays, captions.
import { THREE, canvasTex, rng, clamp, easeOut, lerp, roundRect, backOut } from './lib.js';

// ---------------- snowfall ----------------
export class Snowfall {
  constructor(n = 2600) {
    this.n = n; const R = rng(99);
    this.base = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { this.base[i * 4] = (R() - 0.5) * 70; this.base[i * 4 + 1] = R() * 34; this.base[i * 4 + 2] = (R() - 0.5) * 70; this.base[i * 4 + 3] = R() * 100; }
    const geo = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    const sprite = canvasTex(64, 64, (ctx) => { const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); });
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.32, map: sprite, transparent: true, depthWrite: false, color: '#ffffff', opacity: 0.95 }));
    this.points.frustumCulled = false;
    this.speed = 2.2; this.center = new THREE.Vector3();
  }
  update(t, center, intensity = 1) {
    this.points.visible = intensity > 0.01; if (!this.points.visible) return;
    const H = 34, b = this.base, p = this.pos;
    const cnt = Math.floor(this.n * clamp(intensity, 0, 1));
    for (let i = 0; i < this.n; i++) {
      if (i >= cnt) { p[i * 3 + 1] = -999; continue; }
      const ph = b[i * 4 + 3];
      let y = (b[i * 4 + 1] - t * this.speed * (0.7 + (ph % 1) * 0.6)) % H; if (y < 0) y += H;
      p[i * 3] = center.x + b[i * 4] + Math.sin(t * 0.8 + ph) * 0.7;
      p[i * 3 + 1] = y - 2;
      p[i * 3 + 2] = center.z + b[i * 4 + 2] + Math.cos(t * 0.6 + ph) * 0.7;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}

// ---------------- puffs (breath clouds, steam, smoke) ----------------
export class Puffs {
  constructor(scene, pool = 90) {
    this.items = []; this.events = [];
    const geo = new THREE.SphereGeometry(1, 14, 10);
    for (let i = 0; i < pool; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.7, depthWrite: false, emissive: '#ffffff', emissiveIntensity: 0.15 }));
      m.visible = false; m.renderOrder = 5; scene.add(m); this.items.push(m);
    }
  }
  clear() { this.events = []; }
  // event: t0 (abs time), pos Vector3, dir Vector3, size, life, rise, color
  emit(e) { this.events.push(Object.assign({ size: 0.35, life: 0.9, rise: 0.4, color: '#ffffff', spread: 1.2, n: 3, opacity: 0.75, glow: 0.15 }, e)); }
  update(t) {
    let k = 0;
    for (const e of this.events) {
      const age = t - e.t0; if (age < 0 || age > e.life) continue;
      const u = age / e.life;
      for (let j = 0; j < e.n && k < this.items.length; j++, k++) {
        const m = this.items[k]; m.visible = true;
        const jit = (j - (e.n - 1) / 2);
        const d = easeOut(Math.min(1, u * 1.4)) * e.spread;
        m.position.set(e.pos.x + e.dir.x * d + jit * 0.12 * e.size, e.pos.y + e.dir.y * d + u * e.rise + Math.abs(jit) * 0.05, e.pos.z + e.dir.z * d + jit * 0.1 * e.size);
        const s = e.size * (0.35 + u * 1.3) * (1 - Math.abs(jit) * 0.2);
        m.scale.setScalar(s);
        m.material.opacity = e.opacity * (1 - u) * (u < 0.1 ? u / 0.1 : 1);
        m.material.color.set(e.color); m.material.emissive.set(e.color); m.material.emissiveIntensity = e.glow;
      }
    }
    for (; k < this.items.length; k++) this.items[k].visible = false;
  }
}

// ---------------- 2D overlays + captions ----------------
export class Overlay {
  constructor(W, H) { this.W = W; this.H = H; this.reset(); }
  reset() { this.flash = 0; this.flashColor = '#ffffff'; this.tint = null; this.tintA = 0; this.speed = 0; this.frost = 0; this.heat = 0; this.whip = 0; this.vignette = 0.18; this.zoomPunch = 0; this.bars = 0;
    this.labels = []; this.arrows = []; this.cards = []; this.scan = 0; this.desat = 0; this.photo = 0; this.photoDev = 1; this.photoText = ''; this.photoCy = 0.42; this.grain = 0; this.meters = []; this.pix = []; this.draws = []; }
  draw(ctx, t) {
    const { W, H } = this;
    if (this.whip > 0.01) { // horizontal smear of current frame
      const img = ctx.getImageData(0, 0, W, H); const tmp = this._tmp || (this._tmp = document.createElement('canvas')); tmp.width = W; tmp.height = H; tmp.getContext('2d').putImageData(img, 0, 0);
      const n = 10, amt = this.whip * 260; ctx.globalAlpha = 1 / n * 1.6;
      for (let i = 0; i < n; i++) ctx.drawImage(tmp, (i / (n - 1) - 0.5) * amt, 0);
      ctx.globalAlpha = 1;
    }
    if (this.heat > 0.01) { const g = ctx.createLinearGradient(0, H, 0, 0); g.addColorStop(0, `rgba(255,110,40,${0.45 * this.heat})`); g.addColorStop(0.6, `rgba(255,170,60,${0.18 * this.heat})`); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (this.tint && this.tintA > 0) { ctx.fillStyle = this.tint; ctx.globalAlpha = this.tintA; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (this.frost > 0.01) this._frost(ctx, this.frost);
    if (this.speed > 0.01) this._speedLines(ctx, t, this.speed);
    if (this.desat > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = clamp(this.desat); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (this.scan > 0.01) this._scan(ctx, t, this.scan);
    for (const P of this.pix) this._pix(ctx, P);
    if (this.vignette > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${this.vignette})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (this.photo > 0.001) this._photo(ctx, t);
    for (const A of this.arrows) this._arrow(ctx, A);
    for (const C of this.cards) this._card(ctx, C);
    for (const M of (this.meters || [])) this._meter(ctx, M);
    for (const L of this.labels) this._label(ctx, L);
    for (const f of this.draws) { ctx.save(); f(ctx, W, H); ctx.restore(); }
    if (this.flash > 0.01) { ctx.fillStyle = this.flashColor; ctx.globalAlpha = clamp(this.flash); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
  // censored: a part of the frame turned into big blocks {x, y (centre, 0..1), w, h (0..1), b (block size in px), rot (deg)}
  _pix(ctx, P) {
    const { W, H } = this, w = P.w * W, h = P.h * H, b = P.b || 44; if (w < 2 || h < 2) return; const nx = Math.max(1, Math.round(w / b)), ny = Math.max(1, Math.round(h / b)), x0 = P.x * W - w / 2, y0 = P.y * H - h / 2;
    const q = this._pq || (this._pq = document.createElement('canvas')); q.width = nx; q.height = ny; const c = q.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(ctx.canvas, x0, y0, w, h, 0, 0, nx, ny);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = P.alpha ?? 1; ctx.drawImage(q, 0, 0, nx, ny, x0, y0, w, h); ctx.restore();
  }
  // VHS rewind look: displaced tracking bands, scanlines, noise streaks, a rolling bright band
  _scan(ctx, t, a) {
    const { W, H } = this; const R = rng(Math.floor(t * 24) + 99); const src = ctx.canvas;
    ctx.save();
    for (let i = 0; i < 6; i++) { const y = R() * H, h = 18 + R() * 110, dx = (R() - 0.5) * 110 * a; ctx.drawImage(src, 0, y, W, h, dx, y, W, h); }
    ctx.globalAlpha = 0.2 * a; ctx.fillStyle = '#000'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
    ctx.globalAlpha = 0.55 * a; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) ctx.fillRect(R() * W, R() * H, 40 + R() * 300, 2 + R() * 3);
    const by = ((t * 1.9) % 1) * H; const g = ctx.createLinearGradient(0, by - 70, 0, by + 70); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.22 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, by - 70, W, 140);
    ctx.restore();
  }
  // game-UI 'system' window: {title, lines: [str | {text, color, a}], x, y (centre, 0..1), w (0..1, min width), size, accent, alpha, scale, rot}
  _card(ctx, C) {
    const { W, H } = this; const a = clamp(C.alpha ?? 1); if (a <= 0.003) return; const size = C.size || 62, acc = C.accent || '#5ff3ff';
    const lines = (C.lines || []).map(l => typeof l === 'string' ? { text: l } : l), ts = size * 0.6, lh = size * 1.2, pad = size * 0.55;
    ctx.save(); ctx.translate(W * (C.x ?? 0.5), H * (C.y ?? 0.2)); ctx.rotate((C.rot || 0) * Math.PI / 180); const sc = C.scale ?? 1; ctx.scale(sc, sc);
    ctx.font = `900 ${size}px "TikTok Sans", "Rubik", sans-serif`; const tw = Math.max(0, ...lines.map(l => ctx.measureText(l.text).width));
    ctx.font = `900 ${ts}px "TikTok Sans", "Rubik", sans-serif`; const ttw = C.title ? ctx.measureText(C.title).width * 1.25 : 0;
    const w = Math.max((C.w || 0) * W, tw + pad * 2, ttw + pad * 2), th = C.title ? ts * 2.0 : 0, h = th + lh * lines.length + pad * 0.9;
    ctx.globalAlpha = a; ctx.shadowColor = acc; ctx.shadowBlur = 40; ctx.fillStyle = C.bg || 'rgba(7,10,26,0.88)'; roundRect(ctx, -w / 2, -h / 2, w, h, size * 0.2); ctx.fill();
    ctx.lineWidth = size * 0.085; ctx.strokeStyle = acc; ctx.shadowBlur = 26; roundRect(ctx, -w / 2, -h / 2, w, h, size * 0.2); ctx.stroke(); ctx.shadowColor = 'transparent';
    ctx.globalAlpha = a * 0.4; ctx.lineWidth = 2.5; roundRect(ctx, -w / 2 + size * 0.17, -h / 2 + size * 0.17, w - size * 0.34, h - size * 0.34, size * 0.12); ctx.stroke(); ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let y = -h / 2 + pad * 0.45;
    if (C.title) { ctx.font = `900 ${ts}px "TikTok Sans", "Rubik", sans-serif`; ctx.fillStyle = acc; ctx.shadowColor = acc; ctx.shadowBlur = 14;
      const chars = [...C.title], sp = ts * 0.12, cw = chars.map(c => ctx.measureText(c).width), tot = cw.reduce((p, q) => p + q, 0) + sp * (chars.length - 1); let x = -tot / 2;
      chars.forEach((c, i) => { ctx.fillText(c, x + cw[i] / 2, y + ts * 0.62); x += cw[i] + sp; }); ctx.shadowColor = 'transparent';
      ctx.globalAlpha = a * 0.7; ctx.fillRect(-w * 0.34, y + ts * 1.42, w * 0.68, 3); ctx.globalAlpha = a; y += th; }
    ctx.font = `900 ${size}px "TikTok Sans", "Rubik", sans-serif`;
    lines.forEach((l, i) => { const la = clamp(l.a ?? 1); if (la <= 0.01) return; ctx.globalAlpha = a * la; const yy = y + lh * (i + 0.5), s2 = l.scale ?? 1;
      ctx.save(); ctx.translate(0, yy); ctx.scale(s2, s2); ctx.fillStyle = l.color || '#ffffff'; if (l.glow) { ctx.shadowColor = l.color || acc; ctx.shadowBlur = 18; } ctx.fillText(l.text, 0, 0); ctx.restore(); });
    ctx.restore();
  }
  // a game-UI bar meter: {x, y (centre, 0..1), w (0..1), h (px), k (0..1 fill), color, title, value, alpha, scale, shake}
  _meter(ctx, M) {
    const { W, H } = this; const a = clamp(M.alpha ?? 1); if (a <= 0.003) return; const w = (M.w || 0.7) * W, h = M.h || 54, k = clamp(M.k ?? 0), col = M.color || '#ff4d5e';
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W * (M.x ?? 0.5) + (M.shake || 0) * Math.sin(performance.now ? 0 : 0), H * (M.y ?? 0.2)); const sc = M.scale ?? 1; ctx.scale(sc, sc);
    const pad = 18, th = M.title ? 64 : 0, bw = w + pad * 2, bh = h + pad * 2 + th;
    ctx.shadowColor = col; ctx.shadowBlur = 36; ctx.fillStyle = 'rgba(7,10,26,0.88)'; roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 22); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.shadowBlur = 20; roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 22); ctx.stroke(); ctx.shadowColor = 'transparent';
    if (M.title) { ctx.font = '900 46px "TikTok Sans", "Rubik", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText(M.title, -w / 2, -bh / 2 + pad + 26);
      if (M.value) { ctx.textAlign = 'right'; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.fillText(M.value, w / 2, -bh / 2 + pad + 26); ctx.shadowColor = 'transparent'; } }
    const y0 = -bh / 2 + pad + th; ctx.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(ctx, -w / 2, y0, w, h, h / 2); ctx.fill();
    if (k > 0.002) { const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#7CFF6B'); g.addColorStop(0.55, '#ffd54a'); g.addColorStop(1, '#ff3b4a'); ctx.fillStyle = g;
      ctx.save(); roundRect(ctx, -w / 2, y0, w, h, h / 2); ctx.clip(); ctx.fillRect(-w / 2, y0, w * k, h); ctx.restore(); }
    ctx.restore();
  }
  // a sticker label: {text, x, y (0..1), size, color, bg, rot (deg), scale, alpha, align, font:'mono'}
  _label(ctx, L) {
    const { W, H } = this; const a = L.alpha ?? 1; if (a <= 0.003) return; const size = L.size || 90;
    ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(W * (L.x ?? 0.5), H * (L.y ?? 0.2)); ctx.rotate((L.rot || 0) * Math.PI / 180); const sc = L.scale ?? 1; ctx.scale(sc, sc);
    ctx.font = L.font === 'mono' ? `700 ${size}px "DejaVu Sans Mono", "Liberation Mono", monospace` : `900 ${size}px "TikTok Sans", "Rubik", sans-serif`;
    ctx.textAlign = L.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const lines = String(L.text).split('\n'), lh = size * 1.1;
    if (L.bg) { const w = Math.max(...lines.map(s => ctx.measureText(s).width)) + size * 0.8, h = lh * lines.length + size * 0.3; const x0 = L.align === 'left' ? -size * 0.4 : -w / 2;
      ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = L.bg; roundRect(ctx, x0, -h / 2, w, h, size * 0.24); ctx.fill(); ctx.shadowColor = 'transparent'; }
    lines.forEach((s, i) => { const y = (i - (lines.length - 1) / 2) * lh;
      if (L.stroke !== false) { ctx.strokeStyle = L.strokeColor || 'rgba(10,10,14,0.95)'; ctx.lineWidth = size * 0.16; if (!L.bg) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; } ctx.strokeText(s, 0, y); ctx.shadowColor = 'transparent'; }
      ctx.fillStyle = L.color || '#ffffff'; ctx.fillText(s, 0, y); });
    ctx.restore();
  }
  // hand-drawn style arrow {x1,y1,x2,y2 (0..1), k (0..1 draw progress), color, bend}
  _arrow(ctx, A) {
    const { W, H } = this; const k = clamp(A.k ?? 1); if (k <= 0) return;
    const x1 = A.x1 * W, y1 = A.y1 * H, x2 = A.x2 * W, y2 = A.y2 * H, bend = A.bend ?? 0.25;
    const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
    const P = (u) => [(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2];
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = P(i / 40 * k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
    const head = () => { const [ax, ay] = P(k), [bx, by] = P(Math.max(0, k - 0.06)); const ang = Math.atan2(ay - by, ax - bx), L = 54;
      ctx.beginPath(); ctx.moveTo(ax - Math.cos(ang - 0.5) * L, ay - Math.sin(ang - 0.5) * L); ctx.lineTo(ax, ay); ctx.lineTo(ax - Math.cos(ang + 0.5) * L, ay - Math.sin(ang + 0.5) * L); };
    ctx.strokeStyle = 'rgba(10,10,14,0.95)'; ctx.lineWidth = 30; path(); ctx.stroke(); if (k > 0.9) { head(); ctx.stroke(); }
    ctx.strokeStyle = A.color || '#ffffff'; ctx.lineWidth = 16; path(); ctx.stroke(); if (k > 0.9) { head(); ctx.stroke(); }
    ctx.restore();
  }
  // the current frame becomes an instant photo: photo (0..1) = drop-in progress, photoDev (0..1) = developed
  _photo(ctx, t) {
    const { W, H } = this; const k = clamp(this.photo), e = easeOut(k);
    const snap = this._snap || (this._snap = document.createElement('canvas')); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.fillStyle = '#0c0a16'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 0.6; ctx.filter = 'blur(24px)'; ctx.drawImage(snap, -60, -60, W + 120, H + 120); ctx.restore();
    const cw = W * 0.86, ch = cw * 1.1, cx = W / 2, cy = H * this.photoCy;
    const bw = cw * 0.055, bb = cw * 0.24, cardW = cw + bw * 2, cardH = ch + bw + bb;
    const sc = lerp(1.08, 0.88, e), rot = lerp(2, -4, e) * Math.PI / 180;
    ctx.save(); ctx.translate(W / 2, H * lerp(0.47, 0.44, e)); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22; ctx.fillStyle = '#fbf9f2'; ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH); ctx.shadowColor = 'transparent';
    ctx.drawImage(snap, cx - cw / 2, cy - ch / 2, cw, ch, -cardW / 2 + bw, -cardH / 2 + bw, cw, ch);
    const dev = clamp(this.photoDev); if (dev < 1) { ctx.fillStyle = `rgba(236,232,220,${1 - dev})`; ctx.fillRect(-cardW / 2 + bw, -cardH / 2 + bw, cw, ch); }
    ctx.fillStyle = '#2b2b3a'; ctx.font = `800 ${Math.round(cw * 0.068)}px "TikTok Sans", "Rubik", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.photoText || '', 0, cardH / 2 - bb / 2);
    ctx.restore();
  }
  _speedLines(ctx, t, a) {
    const { W, H } = this; const R = rng(Math.floor(t * 24) + 7); const cx = W / 2, cy = H * 0.45;
    ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.55 * a})`;
    for (let i = 0; i < 70; i++) { const ang = R() * Math.PI * 2, r0 = H * (0.32 + R() * 0.25), r1 = H * 1.1, w = 0.004 + R() * 0.01;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.lineTo(cx + Math.cos(ang - w) * r0, cy + Math.sin(ang - w) * r0); ctx.lineTo(cx + Math.cos(ang + w) * r1, cy + Math.sin(ang + w) * r1); ctx.fill(); }
    ctx.restore();
  }
  _frost(ctx, a) {
    const { W, H } = this; const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.72);
    g.addColorStop(0, 'rgba(200,235,255,0)'); g.addColorStop(0.7, `rgba(200,235,255,${0.35 * a})`); g.addColorStop(1, `rgba(235,250,255,${0.85 * a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const R = rng(1234); ctx.strokeStyle = `rgba(255,255,255,${0.7 * a})`; ctx.lineWidth = 3;
    for (let i = 0; i < 46; i++) { // ice crystals near edges
      const edge = R() * 4 | 0; let x = edge === 0 ? R() * W : edge === 1 ? W - R() * 160 * a : edge === 2 ? R() * W : R() * 160 * a; let y = edge === 0 ? R() * 170 * a : edge === 2 ? H - R() * 170 * a : R() * H;
      const s = 18 + R() * 40; for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3 + R() * 0.3; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * s, y - Math.sin(an) * s); ctx.lineTo(x + Math.cos(an) * s, y + Math.sin(an) * s); ctx.stroke(); }
    }
  }
}

export class Captions {
  constructor(W, H, lines, style = null) {
    this.W = W; this.H = H; this.words = [];
    for (const ln of lines) for (const w of ln.words) this.words.push({ w: w.w, s: w.s, e: w.e, who: ln.who });
    // a word stays until the next word starts (or 0.45 s after its end if a gap follows)
    for (let i = 0; i < this.words.length; i++) { const nx = this.words[i + 1]; const w = this.words[i]; w.until = nx ? Math.min(nx.s, Math.max(w.e, w.s + 0.12) + 0.45) : w.e + 0.4; }
    this.size = 82; this.y = 0.585;
    this.style = style; if (style && style.mode === 'chunk') this._chunks(style);
  }
  // group words into short chunks (TikTok 'karaoke' captions): break on punctuation, pauses, speaker change
  _chunks(st) {
    const max = st.max || 3, maxChars = st.maxChars || 15, C = []; let cur = null;
    this.words.forEach((w, i) => { const p = this.words[i - 1];
      const brk = !cur || cur.words.length >= max || /[.?!,…]$/.test(p.w) || w.s - p.e > 0.3 || p.who !== w.who || cur.chars + w.w.length > maxChars || /^huss/i.test(w.w) || /^huss/i.test(p.w);
      if (brk) { cur = { words: [], chars: 0, who: w.who }; C.push(cur); }
      cur.words.push(w); cur.chars += w.w.length + 1; });
    for (const c of C) { c.s = c.words[0].s; c.until = c.words[c.words.length - 1].until; }
    this.chunks = C;
  }
  _drawChunk(ctx, t) {
    let c = null; for (const k of this.chunks) { if (t >= k.s && t < k.until) c = k; if (k.s > t) break; }
    if (!c) return; const st = this.style;
    const fmt = (w) => { let x = w.replace(/[.,;:…]+$/g, '').replace(/^["“]|["”]$/g, ''); if (/^huss/i.test(x)) x = /\?$/.test(x) ? 'HUSS?' : 'HUSS!'; return x.toUpperCase(); };
    const gone = (st.gone || []).find((g) => c.s >= g.from && c.s < g.to);      // a letter that is missing from the world is missing here too
    const words = c.words.map(w => ({ s: w.s, txt: fmt(w.w) })); let ai = 0; words.forEach((w, i) => { if (t >= w.s) ai = i; });
    const huss = words.some(w => w.txt === 'HUSS!'), base = (st.size || 78) * (huss ? 1.45 : 1);
    ctx.save(); ctx.font = `900 ${base}px "TikTok Sans", "Rubik", sans-serif`;
    const sp = base * 0.26, widths = words.map(w => ctx.measureText(w.txt).width), total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const fit = Math.min(1, this.W * 0.88 / total), age = t - c.s, pop = age < 0.13 ? 0.8 + 0.2 * backOut(clamp(age / 0.13)) : 1;
    ctx.translate(this.W / 2, this.H * (st.y ?? 0.6)); ctx.rotate((st.tilt || 0) * Math.PI / 180 * (this.chunks.indexOf(c) % 2 ? 1 : -1)); ctx.scale(fit * pop, fit * pop);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const hi = (st.hiBy && st.hiBy[c.who]) || st.hi || '#FFE14A'; let x = -total / 2;
    const rtl = words.some(w => /[\u0590-\u05FF]/.test(w.txt)), dir = rtl ? -1 : 1; if (rtl) x = total / 2;   // Hebrew: first word on the right
    const bA = t - words[ai].s < 0.1 ? 1.1 - (t - words[ai].s) : 1, ext = widths[ai] * (bA - 1) / 2;   // the popping word pushes its neighbours aside
    words.forEach((w, i) => { const on = i === ai, bump = on ? bA : 1, nudge = i < ai ? -ext : i > ai ? ext : 0;
      ctx.save(); ctx.translate(x + dir * (widths[i] / 2 + nudge), 0); ctx.scale(bump, bump);
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; ctx.strokeStyle = 'rgba(8,8,12,0.97)'; ctx.lineWidth = base * 0.17;
      if (gone && w.txt.includes(gone.ch)) this._gapWord(ctx, w.txt, gone, base, widths[i], on ? hi : '#ffffff');
      else { ctx.strokeText(w.txt, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = on ? hi : '#ffffff'; ctx.fillText(w.txt, 0, 0); } ctx.restore(); x += dir * (widths[i] + sp); });
    ctx.restore();
  }
  // a word with holes: every missing letter is an empty slot (gone.color = the letter comes back in that colour instead)
  _gapWord(ctx, txt, gone, base, width, col) {
    const L = [...txt], W = L.map((ch) => ctx.measureText(ch).width), k = width / W.reduce((a, b) => a + b, 0); let x = -width / 2; ctx.textAlign = 'left';
    const each = (fn) => { x = -width / 2; L.forEach((ch, i) => { fn(ch, x, W[i] * k); x += W[i] * k; }); };
    const slot = (X, w) => { ctx.beginPath(); ctx.roundRect(X + base * 0.045, -base * 0.345, w - base * 0.09, base * 0.69, base * 0.09); };
    each((ch, X, w) => { if (ch !== gone.ch || gone.color) ctx.strokeText(ch, X, 0); else { slot(X, w); ctx.stroke(); } }); ctx.shadowColor = 'transparent';
    each((ch, X, w) => { if (ch !== gone.ch || gone.color) { ctx.fillStyle = ch === gone.ch ? gone.color : col; ctx.fillText(ch, X, 0); } else { slot(X, w); ctx.fillStyle = 'rgba(20,34,40,0.92)'; ctx.fill(); ctx.strokeStyle = '#35e07f'; ctx.lineWidth = base * 0.05; ctx.setLineDash([base * 0.13, base * 0.08]); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = 'rgba(8,8,12,0.97)'; ctx.lineWidth = base * 0.17; } });
  }
  draw(ctx, t) {
    if (this.chunks) return this._drawChunk(ctx, t);
    let cur = null; for (const w of this.words) { if (t >= w.s && t < w.until) cur = w; if (w.s > t) break; }
    if (!cur) return;
    let txt = cur.w.replace(/[.,?;:…]+$/g, '').replace(/^["“]|["”]$/g, '');
    if (!/[A-Z]{3,}/.test(txt) && !/^(I|I'm|I'll)$/.test(txt) && !/^huss/i.test(txt)) txt = txt.toLowerCase();
    if (/^huss/i.test(txt)) txt = txt.toUpperCase().replace(/[^A-Z!]/g, '') + (txt.endsWith('!') ? '' : '!');
    const age = t - cur.s; const pop = age < 0.09 ? 1.12 - (age / 0.09) * 0.12 : 1;
    const size = this.size * (/HUSS/.test(txt) ? 1.12 : 1) * pop;
    ctx.save(); ctx.translate(this.W / 2, this.H * this.y);
    ctx.font = `700 ${size}px "TikTok Sans", "Rubik", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.strokeStyle = 'rgba(20,20,20,0.95)'; ctx.lineWidth = size * 0.13; ctx.strokeText(txt, 0, 0);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 0, 0);
    ctx.restore();
  }
}
