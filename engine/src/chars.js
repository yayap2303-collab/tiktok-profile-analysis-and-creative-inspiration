// Blocky avatar humans + snowmen, with face expressions and procedural poses.
import { THREE, rbox, box, sphere, cyl, cone, torus, mesh, mat as plainMat, basic, canvasTex, texMat, roundRect, clamp, lerp, smooth, HQ } from './lib.js';
const mat = (c, o = {}) => HQ ? plainMat(c, Object.assign({ roughness: 0.68, rim: 1 }, o)) : plainMat(c, o);   // characters: slightly glossier plastic with an edge light

import { applyRig, wantsRig } from './rig.js';
import { squircle, facePatch, hairCap, ring, padded, knitCuff, knitDome, pompom } from './shapes.js';
const D2R = Math.PI / 180;

// ======================= FACES =======================
import { drawFaceHD } from './faces_hd.js';
export const FACE = { hd: false };        // big shiny eyes; a story switches them on before it builds its characters
const faceCache = new Map();
// `m`: lip shape while speaking (M closed, S small, E wide, A open, O round, F teeth on lip); the eyes stay those of `expr`
function drawFace(ctx, expr, st, m = '') {
  if (FACE.hd && !st.classic) return drawFaceHD(ctx, expr, st, m);
  const W = 256, cx = 128;
  ctx.clearRect(0, 0, W, W); ctx.save(); if (HQ) { const k = 1.24; ctx.translate(128, 134); ctx.scale(k, k); ctx.translate(-128, -134); }
  const ink = st.ink || '#262626';
  const eyeY = 116, eyeDX = 44;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const brow = (dx, y, ang, len = 30, th = 9) => {
    ctx.save(); ctx.translate(cx + dx, y); ctx.rotate(ang); ctx.fillStyle = ink;
    roundRect(ctx, -len / 2, -th / 2, len, th, th / 2); ctx.fill(); ctx.restore();
  };
  const eye = (dx, rx = 11, ry = 16, y = eyeY) => { ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(cx + dx, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(cx + dx + rx * 0.35, y - ry * 0.4, Math.max(2, rx * 0.3), 0, Math.PI * 2); ctx.fill(); };
  const closedHappy = (dx, y = eyeY) => { ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx + dx, y + 8, 13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); };
  const closedLine = (dx, y = eyeY) => { ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx + dx - 13, y + 2); ctx.lineTo(cx + dx + 13, y + 2); ctx.stroke(); };
  const halfLid = (dx) => { ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(cx + dx, eyeY + 4, 11, 10, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(cx + dx - 14, eyeY + 1, 28, 5); };
  const mouthLine = (w = 26, y = 172, th = 7) => { ctx.strokeStyle = ink; ctx.lineWidth = th; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx + w / 2, y); ctx.stroke(); };
  const smile = (w = 44, y = 162, depth = 16, th = 7) => { ctx.strokeStyle = ink; ctx.lineWidth = th; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx, y + depth * 2, cx + w / 2, y); ctx.stroke(); };
  const frown = (w = 32, y = 182, depth = 10) => { ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx, y - depth * 2, cx + w / 2, y); ctx.stroke(); };
  const openMouth = (w = 46, h = 34, y = 160, tongue = true) => {
    ctx.fillStyle = '#3a1414'; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx + w / 2, y); ctx.quadraticCurveTo(cx + w / 2, y + h, cx, y + h); ctx.quadraticCurveTo(cx - w / 2, y + h, cx - w / 2, y); ctx.fill();
    if (tongue) { ctx.fillStyle = '#e0626b'; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.78, w * 0.26, h * 0.2, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.fillRect(cx - w / 2 + 6, y + 1, w - 12, 6);
  };
  const oMouth = (r = 12, y = 172) => { ctx.fillStyle = '#3a1414'; ctx.beginPath(); ctx.ellipse(cx, y, r * 0.85, r, 0, 0, Math.PI * 2); ctx.fill(); };
  const smirk = () => { ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - 18, 170); ctx.quadraticCurveTo(cx + 6, 178, cx + 22, 160); ctx.stroke(); };
  const tears = () => { ctx.fillStyle = 'rgba(90,170,255,0.95)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * eyeDX - 6, eyeY + 14); ctx.lineTo(cx + s * eyeDX + 6, eyeY + 14); ctx.lineTo(cx + s * eyeDX + 9, 230); ctx.lineTo(cx + s * eyeDX - 9, 230); ctx.fill(); } };
  const blush = () => { ctx.fillStyle = 'rgba(255,120,140,0.35)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 70, 150, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); } };
  const sweat = () => { if (HQ) ctx.translate(-20, 14); ctx.fillStyle = 'rgba(120,200,255,0.95)'; ctx.beginPath(); ctx.moveTo(cx + 92, 52); ctx.quadraticCurveTo(cx + 106, 80, cx + 92, 86); ctx.quadraticCurveTo(cx + 78, 80, cx + 92, 52); ctx.fill(); };
  const breathPuff = () => { ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(cx, 172, 9, 7, 0, 0, Math.PI * 2); ctx.fill(); };

  const e = expr;
  // ----- eyes & brows -----
  if (e === 'joy' || e === 'laugh') { closedHappy(-eyeDX); closedHappy(eyeDX); brow(-eyeDX, 78, -0.15); brow(eyeDX, 78, 0.15); }
  else if (e === 'yawn' || e === 'sneeze') { closedLine(-eyeDX); closedLine(eyeDX); brow(-eyeDX, e === 'yawn' ? 74 : 90, e === 'yawn' ? -0.25 : 0.42); brow(eyeDX, e === 'yawn' ? 74 : 90, e === 'yawn' ? 0.25 : -0.42); }
  else if (e === 'oneeye') { closedLine(-eyeDX); eye(eyeDX, 13, 19); brow(-eyeDX, 86, 0.05); brow(eyeDX, 66, 0.25); }
  else if (e === 'sleep' || e === 'blink') { closedLine(-eyeDX); closedLine(eyeDX); if (e === 'sleep') { brow(-eyeDX, 86, 0.05); brow(eyeDX, 86, -0.05); } else { brow(-eyeDX, 84, 0); brow(eyeDX, 84, 0); } }
  else if (e === 'squint' || e === 'huss' || e === 'strain') { closedLine(-eyeDX); closedLine(eyeDX); brow(-eyeDX, 90, 0.42); brow(eyeDX, 90, -0.42); }
  else if (e === 'smirk' || e === 'unimpressed') { halfLid(-eyeDX); halfLid(eyeDX); brow(-eyeDX, 92, 0.12); brow(eyeDX, 86, -0.05); }
  else if (e === 'shocked' || e === 'scared' || e === 'wow') { eye(-eyeDX, 13, 19); eye(eyeDX, 13, 19); brow(-eyeDX, 68, -0.2); brow(eyeDX, 68, 0.2); }
  else if (e === 'angry' || e === 'determined' || e === 'yell') { eye(-eyeDX, 10, 14, eyeY + 4); eye(eyeDX, 10, 14, eyeY + 4); brow(-eyeDX + 4, 88, e !== 'determined' ? 0.5 : 0.32, 34, 10); brow(eyeDX - 4, 88, e !== 'determined' ? -0.5 : -0.32, 34, 10); }
  else if (e === 'rage') { eye(-eyeDX, 13, 13, 132); eye(eyeDX, 13, 13, 132); brow(-eyeDX + 4, 112, 0.52, 56, 15); brow(eyeDX - 4, 112, -0.52, 56, 15); }
  else if (e === 'sad' || e === 'cry') { eye(-eyeDX, 10, 15, eyeY + 4); eye(eyeDX, 10, 15, eyeY + 4); brow(-eyeDX + 4, 86, -0.42); brow(eyeDX - 4, 86, 0.42); }
  else { eye(-eyeDX); eye(eyeDX); brow(-eyeDX, 80, -0.05); brow(eyeDX, 80, 0.05); }
  // ----- mouth -----
  const glad = e === 'happy' || e === 'joy' || e === 'laugh' || e === 'smirk';
  if (m === 'M') { if (glad) smile(34, 168, 6); else mouthLine(24, 172); }
  else if (m === 'S') openMouth(glad ? 36 : 30, 13, 165, false);
  else if (m === 'E') openMouth(glad ? 54 : 47, 20, 162, false);
  else if (m === 'A') openMouth(glad ? 52 : 45, 35, 158);
  else if (m === 'O') { ctx.fillStyle = '#3a1414'; ctx.beginPath(); ctx.ellipse(cx, 173, 13, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e0626b'; ctx.beginPath(); ctx.ellipse(cx, 182, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (m === 'F') { ctx.fillStyle = '#3a1414'; roundRect(ctx, cx - 17, 164, 34, 15, 7); ctx.fill(); ctx.fillStyle = '#fff'; roundRect(ctx, cx - 13, 165, 26, 8, 3); ctx.fill(); }
  else if (e === 'happy') smile();
  else if (e === 'joy') openMouth(52, 38);
  else if (e === 'laugh' || e === 'talk2') openMouth(44, 30);
  else if (e === 'talk1') openMouth(32, 16, 164, false);
  else if (e === 'shocked' || e === 'wow') oMouth(14, 176);
  else if (e === 'scared') { ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 22, 176); for (let i = 0; i <= 4; i++) ctx.lineTo(cx - 22 + i * 11, 176 + (i % 2 ? -6 : 6)); ctx.stroke(); }
  else if (e === 'sad') frown();
  else if (e === 'cry') { openMouth(40, 26, 168, false); tears(); }
  else if (e === 'angry') frown(28, 180, 6);
  else if (e === 'yell') openMouth(46, 36, 160);
  else if (e === 'rage') { const y = 158, h = 58, a = 26, b = 46; ctx.fillStyle = '#3a1414'; ctx.beginPath(); ctx.moveTo(cx - a, y); ctx.lineTo(cx + a, y); ctx.quadraticCurveTo(cx + b + 6, y + h, cx + b - 10, y + h); ctx.lineTo(cx - b + 10, y + h); ctx.quadraticCurveTo(cx - b - 6, y + h, cx - a, y); ctx.fill(); ctx.fillStyle = '#e0626b'; ctx.beginPath(); ctx.ellipse(cx, y + h - 13, 24, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - a + 3, y + 2, a * 2 - 6, 9); ctx.fillStyle = 'rgba(255,60,50,0.28)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 78, 156, 26, 17, 0, 0, Math.PI * 2); ctx.fill(); } }
  else if (e === 'smirk') smirk();
  else if (e === 'huss') breathPuff();
  else if (e === 'strain') { ctx.fillStyle = '#fff'; roundRect(ctx, cx - 24, 160, 48, 20, 6); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; roundRect(ctx, cx - 24, 160, 48, 20, 6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 24, 170); ctx.lineTo(cx + 24, 170); ctx.stroke(); }
  else if (e === 'sleep') { oMouth(6, 176); }
  else if (e === 'yawn') { ctx.fillStyle = '#3a1414'; ctx.beginPath(); ctx.ellipse(cx, 168, 24, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e0626b'; ctx.beginPath(); ctx.ellipse(cx, 188, 13, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (e === 'sneeze') openMouth(56, 40, 156);
  else if (e === 'oneeye') mouthLine(20, 176);
  else mouthLine();
  if (st.blush || e === 'joy' || e === 'laugh') blush();
  if (e === 'scared' || e === 'strain') sweat();
  // ----- glasses / sunglasses -----
  if (st.glasses) { ctx.strokeStyle = '#1c1c1c'; ctx.lineWidth = 6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * eyeDX, eyeY, 24, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(cx - eyeDX + 24, eyeY); ctx.lineTo(cx + eyeDX - 24, eyeY); ctx.stroke(); }
  if (st.shades) { ctx.fillStyle = '#111'; for (const s of [-1, 1]) { roundRect(ctx, cx + s * eyeDX - 30, eyeY - 18, 60, 36, 12); ctx.fill(); } ctx.fillRect(cx - 20, eyeY - 12, 40, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (const s of [-1, 1]) { ctx.fillRect(cx + s * eyeDX - 20, eyeY - 12, 12, 5); } }
  if (st.mustache) { ctx.fillStyle = st.hairColor || '#3b2a1e'; ctx.beginPath(); ctx.ellipse(cx - 16, 154, 20, 8, -0.2, 0, Math.PI * 2); ctx.ellipse(cx + 16, 154, 20, 8, 0.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
export function faceTexture(expr, st, m = '', res = 2) {
  const key = expr + '|' + m + '|' + res + (FACE.hd ? 'hd' : '') + JSON.stringify(st);
  if (!faceCache.has(key)) faceCache.set(key, canvasTex(256, 256, (ctx) => drawFace(ctx, expr, st, m), { res: HQ ? (FACE.hd ? Math.max(res, 3) : res) : 1 }));
  return faceCache.get(key);
}

// ======================= TORSO DESIGNS =======================
const torsoCache = new Map();
function torsoTexture(d) {
  const key = JSON.stringify(d);
  if (torsoCache.has(key)) return torsoCache.get(key);
  const t = canvasTex(256, 256, (ctx) => {
    const W = 256;
    ctx.fillStyle = d.color; ctx.fillRect(0, 0, W, W);
    if (d.style === 'puffer') {
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 6;
      for (let y = 44; y < W; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; for (let y = 8; y < W; y += 50) ctx.fillRect(0, y, W, 14);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(W / 2 - 4, 0, 8, W); // zipper
      ctx.fillStyle = '#d9d9d9'; ctx.fillRect(W / 2 - 7, 18, 14, 22);
    } else if (d.style === 'hoodie') {
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.moveTo(60, 0); ctx.quadraticCurveTo(128, 70, 196, 0); ctx.fill();
      ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(108, 30); ctx.lineTo(104, 96); ctx.moveTo(148, 30); ctx.lineTo(152, 96); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; roundRect(ctx, 64, 170, 128, 62, 12); ctx.fill();
    } else if (d.style === 'suit') {
      ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.moveTo(88, 0); ctx.lineTo(128, 120); ctx.lineTo(168, 0); ctx.fill();
      ctx.fillStyle = d.tie || '#c0392b'; ctx.beginPath(); ctx.moveTo(120, 10); ctx.lineTo(136, 10); ctx.lineTo(142, 96); ctx.lineTo(128, 116); ctx.lineTo(114, 96); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(88, 0); ctx.lineTo(128, 130); ctx.lineTo(168, 0); ctx.stroke();
      ctx.fillStyle = '#222'; for (const y of [150, 196]) { ctx.beginPath(); ctx.arc(128, y, 7, 0, Math.PI * 2); ctx.fill(); }
    } else if (d.style === 'chef') {
      ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(0, 0, W, 24);
      ctx.fillStyle = '#9aa0a6'; for (const x of [96, 160]) for (const y of [70, 130, 190]) { ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); }
    } else if (d.style === 'cardigan') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (const y of [50, 105, 160, 215]) { ctx.beginPath(); ctx.arc(128, y, 9, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, W); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(70, 0, 116, 10);
    } else if (d.style === 'stripes') {
      ctx.fillStyle = d.stripe || '#fff'; for (let y = 20; y < W; y += 56) ctx.fillRect(0, y, W, 24);
    } else if (d.style === 'dj') {
      ctx.fillStyle = '#ff3d9a'; ctx.font = '900 92px "TikTok Sans", "Rubik", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ff3d9a'; ctx.shadowBlur = 18; ctx.fillText('DJ', 128, 132);
    }
    if (d.text) { ctx.fillStyle = d.textColor || '#fff'; ctx.font = `900 ${d.textSize || 64}px "TikTok Sans", "Rubik", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.text, 128, 140); }
    if (d.sash) { ctx.save(); ctx.translate(128, 128); ctx.rotate(-0.75); ctx.fillStyle = d.sash; ctx.fillRect(-200, -22, 400, 44); ctx.fillStyle = '#ffd54a'; ctx.fillRect(-200, -22, 400, 5); ctx.fillRect(-200, 17, 400, 5); ctx.restore(); }
  }, { res: HQ ? 3 : 1 });
  torsoCache.set(key, t);
  return t;
}

// ======================= HUMAN =======================
export const SKINS = ['#f2c7a5', '#e8b48c', '#c98d62', '#9c6a45', '#6e4a32', '#f5d0b5'];
export class Human {
  constructor(o = {}) {
    this.o = o = Object.assign({ skin: '#f2c7a5', shirt: '#e74c3c', sleeves: null, pants: '#2f4a7a', shoes: '#2b2b2b', style: 'plain', hat: null, hair: 'short', hairColor: '#3b2a1e',
      face: {}, scale: 1, beanie: '#27ae60', pompom: '#ffffff', scarf: null, headphones: false, text: null }, o);
    this.root = new THREE.Group(); this.root.name = o.name || 'human';
    const skinM = mat(o.skin), shirtM = mat(o.shirt), sleeveM = mat(o.sleeves || o.shirt), pantsM = mat(o.pants), shoeM = mat(o.shoes);
    const puffer = o.style === 'puffer', HI = puffer || !!o.hi;   // main characters get the finest geometry, crowds a lighter one
    this.hi = HI;
    // hips/body pivot
    this.body = new THREE.Group(); this.body.position.y = 2.0; this.root.add(this.body);
    // torso
    const tw = puffer ? 2.18 : 2.0, td = puffer ? 1.16 : 1.0;
    if (HQ && puffer) { // padded jacket: four pillows, zip, elastic hem
      this.torso = mesh(padded(tw / 2 + 0.02, td / 2 + 0.03, 1.94, 4, -0.94), shirtM); this.torso.position.y = 1.0; this.body.add(this.torso);
      const core = mesh(rbox(tw - 0.14, 1.96, td - 0.14, 0.2, 4), shirtM); core.position.y = 1.0; this.body.add(core);
      const hem = mesh(knitCuff(tw / 2 - 0.05, td / 2 - 0.03, 0.17, 0.05, 44), mat(new THREE.Color(o.shirt).multiplyScalar(0.72))); hem.position.y = 0.05; this.body.add(hem);
      const zip = mesh(rbox(0.085, 1.84, 0.07, 0.03), mat(new THREE.Color(o.shirt).multiplyScalar(0.55))); zip.position.set(0, 1.0, td / 2 + 0.035); this.body.add(zip);
      const pull = mesh(rbox(0.10, 0.20, 0.06, 0.03), mat('#e8e8ec', { roughness: 0.3, metalness: 0.4 })); pull.position.set(0, 1.62, td / 2 + 0.09); this.body.add(pull);
    } else { this.torso = mesh(rbox(tw, 2.0, td, puffer ? 0.22 : HQ ? 0.17 : 0.12, HQ && HI ? 5 : 3), shirtM); this.torso.position.y = 1.0; this.body.add(this.torso); }
    const design = { color: o.shirt, style: o.style, text: o.text, textColor: o.textColor, textSize: o.textSize, sash: o.sash, tie: o.tie, stripe: o.stripe };
    if ((o.style !== 'plain' || o.text || o.sash) && !(HQ && puffer && !o.text && !o.sash)) {
      const front = new THREE.Mesh(new THREE.PlaneGeometry(tw - 0.16, 1.86), texMat(torsoTexture(design), { polygonOffset: true }));
      front.position.set(0, 1.0, td / 2 + (HQ && puffer ? 0.075 : 0.005)); front.receiveShadow = true; this.body.add(front);
    }
    if (o.style === 'apron') { const ap = mesh(rbox(1.5, 1.5, 0.06, 0.03), mat('#fafafa')); ap.position.set(0, 0.8, 0.53); this.body.add(ap); }
    // neck + head
    this.neck = new THREE.Group(); this.neck.position.y = 2.0; this.body.add(this.neck);
    this.head = new THREE.Group(); this.neck.add(this.head);
    const hs = o.headScale || 1;
    const HA = 0.645 * hs, HB = 0.595 * hs, HC = 0.595 * hs, HP = 4.3;
    this.headMesh = mesh(HQ ? squircle(HA, HB, HC, HP, HI ? 44 : 28, HI ? 26 : 16) : rbox(1.28 * hs, 1.18 * hs, 1.18 * hs, 0.36 * hs, 4), skinM); this.headMesh.position.y = 0.62 * hs; this.head.add(this.headMesh);
    this.faceStyle = Object.assign({ hairColor: o.hairColor }, FACE.hd ? { dy: o.hat === 'beanie' || o.hat === 'cap' ? 9 : o.hat ? 5 : 2, seed: o.name || '' } : {}, o.face); if (FACE.hd && o.name === 'huss') this.faceStyle.eye = '#9a5416';
    this.faceMat = new THREE.MeshStandardMaterial({ map: faceTexture('neutral', this.faceStyle, '', o.faceRes || 2), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    if (HQ) { this.facePlane = new THREE.Mesh(facePatch(1.12 * hs, 1.04 * hs, 0, HA, HB, HC, HP), this.faceMat); this.facePlane.position.set(0, 0.62 * hs, 0); this.facePlane.receiveShadow = true; }
    else { this.facePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.12 * hs, 1.04 * hs), this.faceMat); this.facePlane.position.set(0, 0.6 * hs, 0.592 * hs); }
    this.head.add(this.facePlane);
    this.expr = 'neutral';
    this._buildHair(o, hs);
    // arms
    const mkArm = (side) => {
      const piv = new THREE.Group(); piv.position.set(side * (tw / 2 + 0.5), 1.62, 0); this.body.add(piv);
      const sleeveLen = (o.shortSleeves ? 0.7 : 1.45);
      const up = HQ && puffer ? mesh(padded(0.53, 0.53, sleeveLen, 3, -sleeveLen / 2, { p: 4.6, off: 0.10 }), sleeveM) : mesh(rbox(puffer ? 1.06 : 0.98, sleeveLen, puffer ? 1.06 : 0.98, puffer ? 0.2 : HQ ? 0.15 : 0.1, HQ && HI ? 5 : 3), sleeveM); up.position.y = 0.38 - sleeveLen / 2; piv.add(up);
      if (HQ && puffer) { const core = mesh(rbox(0.92, sleeveLen - 0.04, 0.92, 0.18, 4), sleeveM); core.position.y = up.position.y; piv.add(core); }
      else if (HQ) { const hem = mesh(ring('hem', 0.49, 0.49, 5, [[-0.03, -0.05], [0.012, -0.045], [0.02, 0], [0.012, 0.045], [-0.03, 0.05]]), mat(new THREE.Color(o.sleeves || o.shirt).multiplyScalar(0.78))); hem.position.y = 0.38 - sleeveLen + 0.05; piv.add(hem); }
      const handLen = 2.0 - sleeveLen;
      const hand = mesh(rbox(0.9, handLen, 0.9, HQ ? 0.24 : 0.12, HQ && HI ? 6 : 3), o.mittens ? mat(o.mittens) : skinM);
      if (HQ && o.mittens) { const cuff = mesh(knitCuff(0.45, 0.45, 0.20, 0.045, 28), mat(new THREE.Color(o.mittens).multiplyScalar(0.80))); cuff.position.y = 0.38 - sleeveLen - 0.03; piv.add(cuff); } hand.position.y = 0.38 - sleeveLen - handLen / 2 + 0.02; piv.add(hand);
      piv.userData.hand = hand;
      return piv;
    };
    this.armL = mkArm(-1); this.armR = mkArm(1);
    // legs
    const mkLeg = (side) => {
      const piv = new THREE.Group(); piv.position.set(side * 0.5, 0, 0); this.body.add(piv);
      const leg = mesh(rbox(0.98, 1.72, 0.98, HQ ? 0.15 : 0.1, HQ && HI ? 5 : 3), pantsM); leg.position.y = -0.86; piv.add(leg);
      if (HQ) { const shoe = mesh(rbox(1.03, 0.44, 1.16, 0.15, HI ? 5 : 3), shoeM); shoe.position.set(0, -1.72, 0.07); piv.add(shoe);
        const sole = mesh(rbox(1.02, 0.16, 1.15, 0.05, HI ? 3 : 2), mat(o.sole || new THREE.Color(o.shoes).multiplyScalar(0.55))); sole.position.set(0, -1.92, 0.07); piv.add(sole); }
      else { const shoe = mesh(rbox(1.0, 0.34, 1.08, 0.1), shoeM); shoe.position.set(0, -1.83, 0.04); piv.add(shoe); }
      return piv;
    };
    this.legL = mkLeg(-1); this.legR = mkLeg(1);
    if (o.scarf && HQ) {
      const sm = mat(o.scarf), sc = mesh(knitCuff(tw / 2 - 0.20, td / 2 - 0.02, 0.44, 0.17, 0), sm); sc.position.y = 1.90; sc.rotation.z = 0.03; this.body.add(sc);
      const wrap = mesh(knitCuff(tw / 2 - 0.34, td / 2 - 0.10, 0.22, 0.14, 0), mat(new THREE.Color(o.scarf).multiplyScalar(0.88))); wrap.position.y = 2.04; wrap.rotation.z = -0.05; this.body.add(wrap);
      const tail = new THREE.Group(); tail.position.set(0.46, 1.90, td / 2 + 0.17); tail.rotation.z = 0.08; tail.rotation.x = 0.03; this.body.add(tail);
      const cloth = mesh(rbox(0.50, 1.02, 0.15, 0.07, 4), sm); cloth.position.y = -0.46; tail.add(cloth);
      const band = mesh(rbox(0.52, 0.12, 0.17, 0.05, 3), mat(new THREE.Color(o.scarf).multiplyScalar(0.72))); band.position.y = -0.76; tail.add(band);
      for (let i = 0; i < 5; i++) { const fr = mesh(rbox(0.07, 0.17, 0.10, 0.03), sm); fr.position.set(-0.19 + i * 0.095, -1.03, 0); tail.add(fr); }
    } else if (o.scarf) {
      const sc = mesh(rbox(tw + 0.1, 0.42, td + 0.14, 0.16), mat(o.scarf)); sc.position.y = 2.02; this.body.add(sc);
      const tail = mesh(rbox(0.5, 1.1, 0.16, 0.06), mat(o.scarf)); tail.position.set(0.5, 1.5, td / 2 + 0.1); tail.rotation.z = 0.08; this.body.add(tail);
    }
    if (o.headphones) {
      const band = mesh(torus(0.74 * hs, 0.08, 8, 24, Math.PI), mat('#1d1d1d')); band.position.y = 0.66 * hs; this.head.add(band);
      for (const s of [-1, 1]) { const cup = mesh(cyl(0.32, 0.32, 0.26, 16), mat(o.headphones === true ? '#ff3d9a' : o.headphones)); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.74 * hs, 0.6 * hs, 0); this.head.add(cup); }
    }
    this.root.scale.setScalar(o.scale);
    this.pose = {}; this.root.userData.char = this;
  }
  _buildHair(o, hs) {
    const hairM = mat(o.hairColor);
    const H = this.head;
    if (HQ && o.hat === 'beanie') { // knitted hat that leaves the eyebrows free
      const b = mesh(knitDome(0.715 * hs, 0.60 * hs, 0.675 * hs), mat(o.beanie)); b.position.y = 1.01 * hs; H.add(b);
      const cuff = mesh(knitCuff(0.665 * hs, 0.625 * hs, 0.30 * hs, 0.10 * hs, 42), mat(new THREE.Color(o.beanie).multiplyScalar(0.84))); cuff.position.y = 1.03 * hs; H.add(cuff);
      if (o.pompom) { const p = mesh(pompom(0.27 * hs), mat(o.pompom)); p.position.y = 1.74 * hs; H.add(p); }
    } else if (o.hat === 'beanie') {
      const b = mesh(rbox(1.42 * hs, 0.72 * hs, 1.34 * hs, 0.3 * hs, 4), mat(o.beanie)); b.position.y = 1.12 * hs; H.add(b);
      const cuff = mesh(rbox(1.46 * hs, 0.28 * hs, 1.38 * hs, 0.12 * hs), mat(new THREE.Color(o.beanie).multiplyScalar(0.82))); cuff.position.y = 0.86 * hs; H.add(cuff);
      if (o.pompom) { const p = mesh(sphere(0.26 * hs, 14, 10), mat(o.pompom)); p.position.y = 1.56 * hs; H.add(p); }
    } else if (o.hat === 'cap') {
      const c = HQ ? mesh(knitDome(0.71 * hs, 0.44 * hs, 0.68 * hs, 2.8, 6), mat(o.capColor || '#2c3e50')) : mesh(rbox(1.36 * hs, 0.42 * hs, 1.3 * hs, 0.2 * hs), mat(o.capColor || '#2c3e50')); c.position.y = (HQ ? 0.99 : 1.18) * hs; H.add(c);
      if (HQ) { const btn = mesh(sphere(0.07 * hs, 12, 8), mat(o.capColor || '#2c3e50')); btn.position.y = 1.44 * hs; H.add(btn); }
      const brim = mesh(rbox(1.1 * hs, 0.08, 0.7 * hs, 0.04), mat(o.capColor || '#2c3e50')); brim.position.set(0, 1.0 * hs, 0.82 * hs); H.add(brim);
    } else if (o.hat === 'chef') {
      const band = mesh(cyl(0.6 * hs, 0.6 * hs, 0.45 * hs, 20), mat('#ffffff')); band.position.y = 1.32 * hs; H.add(band);
      for (const [x, z] of [[-0.3, 0], [0.3, 0], [0, 0.3], [0, -0.3], [0, 0]]) { const p = mesh(sphere(0.45 * hs, 14, 10), mat('#ffffff')); p.position.set(x * hs, 1.72 * hs, z * hs); H.add(p); }
    } else if (o.hat === 'tophat') {
      const brim = mesh(cyl(0.95 * hs, 0.95 * hs, 0.08, 24), mat('#151515')); brim.position.y = 1.22 * hs; H.add(brim);
      const top = mesh(cyl(0.58 * hs, 0.6 * hs, 1.1 * hs, 24), mat('#151515')); top.position.y = 1.78 * hs; H.add(top);
      const ribbon = mesh(cyl(0.61 * hs, 0.61 * hs, 0.18 * hs, 24), mat('#c0392b')); ribbon.position.y = 1.36 * hs; H.add(ribbon);
    }
    const low = (front, side, back, sc = 0.028, n = 9) => (t) => { const c = Math.cos(t), f = c > 0 ? Math.pow(c, 0.55) : 0, b = c < 0 ? Math.pow(-c, 0.8) : 0; return (side + (front - side) * f + (back - side) * b + sc * Math.abs(Math.sin(t * n)) * (0.4 + 0.6 * Math.abs(c))) * hs; };
    const cap = (key, fr, sd, bk, ext = 1) => { const h = mesh(hairCap(`${key}${hs}`, 0.715 * hs * ext, 0.665 * hs * ext, 0.665 * hs * ext, 3.6, low(fr, sd, bk), this.hi ? 84 : 54, this.hi ? 14 : 8), hairM); h.position.y = 0.62 * hs; H.add(h); return h; };
    if (HQ && ['short', 'bun', 'long', 'spiky', 'curly'].includes(o.hair) && !(o.hair === 'short' && (o.hat === 'beanie' || o.hat === 'chef' || o.hat === 'tophat')) && !(o.hair !== 'short' && o.hat === 'beanie')) {
      if (o.hair === 'short') { if (o.hat === 'cap') cap('sc', 0.44, 0.02, -0.28); else { cap('s', 0.34, 0.02, -0.28); const q = mesh(squircle(0.40 * hs, 0.13 * hs, 0.26 * hs, 2.6, 28, 16), hairM); q.position.set(-0.10 * hs, 1.27 * hs, 0.30 * hs); q.rotation.z = 0.16; H.add(q); } }
      else if (o.hair === 'bun') { cap('b', 0.36, 0.04, -0.24); const bun = mesh(squircle(0.36 * hs, 0.33 * hs, 0.36 * hs, 2.3, 30, 18), hairM); bun.position.set(0, 1.50 * hs, -0.16 * hs); H.add(bun); const band = mesh(torus(0.23 * hs, 0.055 * hs, 10, 28), mat(new THREE.Color(o.hairColor).multiplyScalar(0.7))); band.rotation.x = Math.PI / 2; band.position.set(0, 1.27 * hs, -0.16 * hs); H.add(band); }
      else if (o.hair === 'long') { cap('l', 0.35, -0.42, -0.62, 1.02); const back = mesh(squircle(0.70 * hs, 0.66 * hs, 0.24 * hs, 4, 32, 18), hairM); back.position.set(0, 0.18 * hs, -0.50 * hs); H.add(back); for (const sd of [-1, 1]) { const lock = mesh(squircle(0.13 * hs, 0.52 * hs, 0.24 * hs, 3, 20, 14), hairM); lock.position.set(sd * 0.68 * hs, 0.24 * hs, -0.10 * hs); H.add(lock); } }
      else if (o.hair === 'spiky') { cap('p', 0.38, 0.06, -0.22); for (let i = 0; i < 7; i++) { const a = (i - 3) / 3, sp = mesh(cone(0.20 * hs, 0.58 * hs, 12), hairM); sp.position.set(a * 0.52 * hs, (1.40 - 0.10 * a * a) * hs, (i % 2 ? 0.16 : -0.10) * hs); sp.rotation.set(i % 2 ? 0.22 : -0.12, 0, -a * 0.62); H.add(sp); } }
      else { cap('c', 0.40, 0.10, -0.16, 0.99); for (let i = 0; i < 22; i++) { const y = 0.12 + 0.86 * ((i * 0.618) % 1), t = i * 2.399963, q = Math.sqrt(Math.max(0, 1 - y * y)); const x = Math.sin(t) * q, z = Math.cos(t) * q; if (z > 0.55 && y < 0.5) continue; const p = mesh(sphere(0.25 * hs, 14, 9), hairM); p.position.set(x * 0.66 * hs, (0.70 + y * 0.62) * hs, z * 0.62 * hs); H.add(p); } }
    } else if (o.hair === 'short' && o.hat !== 'beanie' && o.hat !== 'chef' && o.hat !== 'tophat') {
      const h = mesh(rbox(1.36 * hs, 0.36 * hs, 1.3 * hs, 0.16 * hs), hairM); h.position.y = 1.18 * hs; H.add(h);
      const back = mesh(rbox(1.36 * hs, 0.6 * hs, 0.3 * hs, 0.12 * hs), hairM); back.position.set(0, 0.92 * hs, -0.5 * hs); H.add(back);
    } else if (o.hair === 'bun') {
      const h = mesh(rbox(1.36 * hs, 0.36 * hs, 1.3 * hs, 0.16 * hs), hairM); h.position.y = 1.18 * hs; H.add(h);
      const bun = mesh(sphere(0.38 * hs, 14, 10), hairM); bun.position.set(0, 1.5 * hs, -0.18 * hs); H.add(bun);
    } else if (o.hair === 'spiky') {
      for (let i = 0; i < 5; i++) { const s = mesh(cone(0.24 * hs, 0.6 * hs, 6), hairM); s.position.set((-0.5 + i * 0.25) * hs, 1.38 * hs, 0); s.rotation.z = (i - 2) * -0.2; H.add(s); }
      const h = mesh(rbox(1.36 * hs, 0.3 * hs, 1.3 * hs, 0.14 * hs), hairM); h.position.y = 1.16 * hs; H.add(h);
    } else if (o.hair === 'long') {
      const h = mesh(rbox(1.4 * hs, 0.36 * hs, 1.34 * hs, 0.16 * hs), hairM); h.position.y = 1.18 * hs; H.add(h);
      const back = mesh(rbox(1.42 * hs, 1.4 * hs, 0.4 * hs, 0.16 * hs), hairM); back.position.set(0, 0.5 * hs, -0.48 * hs); H.add(back);
    } else if (o.hair === 'curly') {
      for (const [x, y, z] of [[-0.45, 1.2, 0.2], [0, 1.28, 0.25], [0.45, 1.2, 0.2], [-0.5, 1.15, -0.3], [0, 1.25, -0.3], [0.5, 1.15, -0.3]]) { const p = mesh(sphere(0.34 * hs, 12, 8), hairM); p.position.set(x * hs, y * hs, z * hs); H.add(p); }
    }
  }
  setExpr(e, m = '') { const k = m ? e + ':' + m : e; if (k !== this.expr) { this.expr = k; this.faceMat.map = faceTexture(e, this.faceStyle, m, this.o.faceRes || 2); this.faceMat.needsUpdate = true; } return this; }
  place(x, y, z, rotY = 0) { this.root.position.set(x, y, z); this.root.rotation.y = rotY; return this; }
  // pose: angles in degrees
  apply(p = {}) {
    const g = (k, d = 0) => (p[k] ?? d) * D2R;
    this.body.position.y = 2.0 + (p.bob ?? 0);
    this.body.rotation.set(g('lean'), g('turn'), g('roll'));
    if (p.bodyX !== undefined) this.body.position.x = p.bodyX; else this.body.position.x = 0;
    if (p.bodyZ !== undefined) this.body.position.z = p.bodyZ; else this.body.position.z = 0;
    this.neck.rotation.set(g('headX'), g('headY'), g('headZ'));
    this.armL.rotation.set(g('armLx'), g('armLy'), g('armLz'));
    this.armR.rotation.set(g('armRx'), g('armRy'), g('armRz'));
    this.legL.rotation.set(g('legLx'), 0, g('legLz'));
    this.legR.rotation.set(g('legRx'), 0, g('legRz'));
    const sq = p.squash ?? 1; this.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    if (this.rig || wantsRig(p)) applyRig(this, p);   // elbows, knees, planted feet (dances)
    return this;
  }
}

// ======================= POSES / ANIMATIONS =======================
// each returns a pose object for time t (seconds); `ph` = phase offset
export const A = {
  idle: (t, ph = 0) => ({ bob: Math.sin((t + ph) * 2.2) * 0.02, armLz: -4 - Math.sin((t + ph) * 2.2) * 2, armRz: 4 + Math.sin((t + ph) * 2.2) * 2, headZ: Math.sin((t + ph) * 1.1) * 2 }),
  stand: () => ({}),
  walk: (t, ph = 0, speed = 1) => { const s = Math.sin((t + ph) * 7 * speed); return { legLx: s * 30, legRx: -s * 30, armLx: -s * 26, armRx: s * 26, bob: Math.abs(Math.cos((t + ph) * 7 * speed)) * 0.12, headZ: s * 2 }; },
  run: (t, ph = 0) => { const s = Math.sin((t + ph) * 12); return { legLx: s * 55, legRx: -s * 55, armLx: -s * 60, armRx: s * 60, bob: Math.abs(Math.cos((t + ph) * 12)) * 0.3, lean: 10 }; },
  dance: (t, ph = 0, style = 0) => {
    const b = (t + ph) * 2 * Math.PI * 2.1; // ~126 bpm bounce
    if (style === 0) return { bob: Math.abs(Math.sin(b / 2)) * 0.35, armLx: -150 + Math.sin(b) * 25, armRx: -150 - Math.sin(b) * 25, armLz: -10, armRz: 10, headZ: Math.sin(b / 2) * 8, roll: Math.sin(b / 2) * 6 };
    if (style === 1) return { bob: Math.abs(Math.sin(b / 2)) * 0.25, armLx: -80 + Math.sin(b) * 40, armRx: -80 - Math.sin(b) * 40, turn: Math.sin(b / 4) * 25, legLx: Math.max(0, Math.sin(b / 2)) * 25, legRx: Math.max(0, -Math.sin(b / 2)) * 25 };
    if (style === 2) return { bob: Math.abs(Math.sin(b / 2)) * 0.3, armLz: -60 - Math.sin(b / 2) * 50, armRz: 60 - Math.sin(b / 2) * 50, roll: Math.sin(b / 2) * 10, headY: Math.sin(b / 2) * 15 };
    return { bob: Math.abs(Math.sin(b / 2)) * 0.4, armLx: -170, armRx: -170, armLz: -15 + Math.sin(b) * 15, armRz: 15 + Math.sin(b) * 15, turn: ((t + ph) * 200) % 360 };
  },
  cheer: (t, ph = 0) => { const s = Math.sin((t + ph) * 14); return { armLx: -160, armRx: -160, armLz: -20 + s * 10, armRz: 20 - s * 10, bob: Math.abs(s) * 0.25 }; },
  point: (t, ph = 0, side = 1) => side > 0 ? { armRx: -88, armRz: 4, armLz: -4, headY: 0, bob: Math.sin((t + ph) * 2) * 0.02 } : { armLx: -88, armLz: -4, armRz: 4 },
  wave: (t, ph = 0) => ({ armRx: -10, armRz: 150 + Math.sin((t + ph) * 12) * 18, armLz: -4, headZ: Math.sin((t + ph) * 6) * 4 }),
  shrug: (t) => ({ armLz: -35, armRz: 35, armLx: -25, armRx: -25, headZ: 8 }),
  panic: (t, ph = 0) => { const s = Math.sin((t + ph) * 18); return { armLx: -150 + s * 30, armRx: -150 - s * 30, armLz: -25, armRz: 25, bob: Math.abs(s) * 0.2, headY: Math.sin((t + ph) * 9) * 20 }; },
  talk: (t, ph = 0) => ({ armRx: -30 + Math.sin((t + ph) * 5) * 18, armRz: 10, armLz: -5, headX: Math.sin((t + ph) * 7) * 4, headZ: Math.sin((t + ph) * 3) * 3, bob: Math.sin((t + ph) * 7) * 0.03 }),
  laughPoint: (t, ph = 0) => { const s = Math.sin((t + ph) * 16); return { armRx: -85, armLx: -20, armLz: -20, lean: -8 + s * 4, headX: -10 + s * 5, bob: Math.abs(s) * 0.1 }; },
  punch: (t, ph = 0) => { const k = ((t + ph) * 4.2) % 2; const l = k < 1 ? Math.sin(k * Math.PI) : 0, r = k >= 1 ? Math.sin((k - 1) * Math.PI) : 0;
    return { armLx: -80 - l * 15, armRx: -80 - r * 15, armLz: 15, armRz: -15, turn: (l - r) * 22, bob: -0.12, legLx: -12, legRx: 14, lean: 6 }; },
  jumpjack: (t, ph = 0) => { const s = (Math.sin((t + ph) * 9) + 1) / 2; return { armLz: -20 - s * 150, armRz: 20 + s * 150, legLz: -s * 18, legRz: s * 18, bob: s * 0.45 }; },
  pushup: (t, ph = 0) => { const s = (Math.sin((t + ph) * 6) + 1) / 2; const th = 55 + s * 10, r = th * D2R;
    return { lean: th, bob: 2 * Math.cos(r) - 2, bodyZ: 2 * Math.sin(r), armLx: -th, armRx: -th, armLz: -6, armRz: 6, headX: -th * 0.5 }; },
  facepalm: () => ({ armRx: -140, armRz: -30, headX: 15 }),
  sit: () => ({ legLx: -90, legRx: -90, bob: -0.95, armLx: -40, armRx: -40 }),
  float: (t, ph = 0) => ({ armLz: -60 + Math.sin((t + ph) * 3) * 15, armRz: 60 - Math.sin((t + ph) * 3) * 15, legLx: 15, legRx: -10, bob: Math.sin((t + ph) * 2) * 0.2 }),
  shiver: (t, ph = 0) => ({ armLx: -60, armRx: -60, armLz: 38, armRz: -38, roll: Math.sin((t + ph) * 60) * 2, bob: -0.05 }),
  fistbump: (t) => ({ armRx: -85, armRz: -5, lean: 6 }),
};
export function mix(a, b, k) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = lerp(a[key] ?? 0, b[key] ?? 0, k); return o; }

// ======================= SNOWMAN =======================
export class Snowman {
  constructor(o = {}) {
    this.o = o = Object.assign({ scale: 1, hat: null, scarf: null, bowtie: null, sweatband: false, shades: false, headphones: false, chef: false, sash: null, buttons: true, apron: false }, o);
    const snow = mat('#f3f7ff', { roughness: 0.95 }), coal = mat('#1e1e22', { roughness: 0.7 });
    this.root = new THREE.Group(); this.root.name = o.name || 'snowman';
    this.body = new THREE.Group(); this.root.add(this.body);
    this.bottom = mesh(sphere(1.18, 28, 20), snow); this.bottom.position.y = 1.05; this.bottom.scale.y = 0.9; this.body.add(this.bottom);
    this.mid = mesh(sphere(0.86, 28, 20), snow); this.mid.position.y = 2.45; this.mid.scale.y = 0.94; this.body.add(this.mid);
    this.neck = new THREE.Group(); this.neck.position.y = 3.05; this.body.add(this.neck);
    this.head = new THREE.Group(); this.neck.add(this.head);
    this.headBall = mesh(sphere(0.64, 28, 20), snow); this.headBall.position.y = 0.48; this.head.add(this.headBall);
    // eyes
    this.eyes = [];
    for (const s of [-1, 1]) { const e = mesh(sphere(0.085, 12, 8), coal); e.position.set(s * 0.21, 0.62, 0.56); e.scale.set(1, 1.15, 0.6); this.head.add(e); this.eyes.push(e); }
    // brows (hidden by default)
    this.brows = [];
    for (const s of [-1, 1]) { const b = mesh(rbox(0.26, 0.06, 0.06, 0.02), coal); b.position.set(s * 0.21, 0.79, 0.56); b.visible = false; this.head.add(b); this.brows.push(b); }
    // nose
    this.nose = mesh(cone(0.085, 0.55, 12), mat('#ff8a1f')); this.nose.rotation.x = Math.PI / 2; this.nose.position.set(0, 0.5, 0.86); this.head.add(this.nose);
    // mouth coals
    this.mouth = [];
    for (let i = 0; i < 5; i++) { const m = mesh(sphere(0.05, 8, 6), coal); this.head.add(m); this.mouth.push(m); }
    this.setMouth('smile');
    // buttons
    if (o.buttons) for (let i = 0; i < 3; i++) { const b = mesh(sphere(0.075, 10, 8), coal); const a = (i - 1) * 0.32; b.position.set(0, 2.45 + a * 1.4, 0.8 * Math.cos(a * 0.9) + 0.02); this.body.add(b); }
    // stick arms
    const stickM = mat('#6b4423');
    const mkArm = (side) => {
      const piv = new THREE.Group(); piv.position.set(side * 0.72, 2.62, 0); this.body.add(piv);
      const st = mesh(cyl(0.045, 0.055, 1.35, 6), stickM); st.rotation.z = side * Math.PI / 2; st.position.x = side * 0.67; piv.add(st);
      for (const a of [0.5, -0.5]) { const f = mesh(cyl(0.03, 0.035, 0.36, 5), stickM); f.position.set(side * 1.32, 0.1 * Math.sign(a), 0); f.rotation.z = side * Math.PI / 2 + a * side * -1.6; piv.add(f); }
      piv.rotation.z = side * 0.35;
      return piv;
    };
    this.armL = mkArm(-1); this.armR = mkArm(1);
    // accessories
    if (o.hat === 'tophat') { const brim = mesh(cyl(0.7, 0.7, 0.06, 24), mat('#151515')); brim.position.y = 0.98; this.head.add(brim);
      const top = mesh(cyl(0.44, 0.46, 0.8, 24), mat('#151515')); top.position.y = 1.4; this.head.add(top); const rib = mesh(cyl(0.465, 0.465, 0.14, 24), mat('#c0392b')); rib.position.y = 1.08; this.head.add(rib); this.head.children.slice(-3).forEach(m => m.rotation.z = -0.12); }
    if (o.hat === 'chef') { const band = mesh(cyl(0.48, 0.48, 0.34, 20), mat('#ffffff')); band.position.y = 1.02; this.head.add(band); for (const [x, z] of [[-0.24, 0], [0.24, 0], [0, 0.22], [0, -0.22], [0, 0]]) { const p = mesh(sphere(0.34, 12, 8), mat('#ffffff')); p.position.set(x, 1.32, z); this.head.add(p); } }
    if (o.hat === 'beanie') { const b = mesh(sphere(0.62, 20, 12, ), mat(o.hatColor || '#c0392b')); b.scale.set(1.02, 0.7, 1.02); b.position.y = 0.82; this.head.add(b); const p = mesh(sphere(0.18, 10, 8), mat('#fff')); p.position.y = 1.28; this.head.add(p); }
    if (o.sweatband) { this.band = mesh(torus(0.548, 0.105, 10, 32), mat('#e8333a')); this.band.rotation.x = Math.PI / 2 - 0.12; this.band.position.set(0, 0.79, -0.02); this.head.add(this.band);
      const stripe = mesh(torus(0.56, 0.03, 6, 32), mat('#ffffff')); stripe.rotation.x = Math.PI / 2 - 0.12; stripe.position.set(0, 0.79, -0.02); stripe.scale.setScalar(1.08); this.head.add(stripe); }
    if (o.scarf) { const sc = mesh(torus(0.62, 0.17, 10, 26), mat(o.scarf)); sc.rotation.x = Math.PI / 2; sc.position.y = 3.06; this.body.add(sc);
      const tail = mesh(rbox(0.32, 0.9, 0.12, 0.05), mat(o.scarf)); tail.position.set(0.35, 2.7, 0.72); tail.rotation.set(-0.2, 0, 0.15); this.body.add(tail); }
    if (o.bowtie) { this.bow = new THREE.Group(); for (const s of [-1, 1]) { const w = mesh(cone(0.2, 0.36, 4), mat(o.bowtie)); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.17; this.bow.add(w); } const k = mesh(sphere(0.08, 8, 6), mat(o.bowtie)); this.bow.add(k); this.bow.position.set(0, 3.0, 0.62); this.body.add(this.bow); }
    if (o.sash) { const s = mesh(rbox(0.26, 2.0, 0.08, 0.03), mat(o.sash)); s.position.set(0, 2.5, 0.84); s.rotation.z = 0.7; this.body.add(s); }
    if (o.headphones) { const band = mesh(torus(0.66, 0.06, 8, 24, Math.PI), mat('#1d1d1d')); band.position.y = 0.55; this.head.add(band); for (const s of [-1, 1]) { const cup = mesh(cyl(0.22, 0.22, 0.2, 14), mat('#ff3d9a')); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.64, 0.5, 0); this.head.add(cup); } }
    this.shades = new THREE.Group();
    for (const s of [-1, 1]) { const l = mesh(rbox(0.34, 0.2, 0.05, 0.05), mat('#111', { roughness: 0.3 })); l.position.set(s * 0.21, 0.63, 0.61); this.shades.add(l); }
    const br = mesh(box(0.2, 0.04, 0.04), mat('#111')); br.position.set(0, 0.66, 0.62); this.shades.add(br);
    this.shades.visible = !!o.shades; this.head.add(this.shades);
    this.puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#9fd3ff', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 }));
    this.puddle.rotation.x = -Math.PI / 2; this.puddle.position.y = 0.03; this.puddle.visible = false; this.puddle.receiveShadow = true; this.root.add(this.puddle);
    this.root.scale.setScalar(o.scale);
    this.root.userData.char = this;
    this.melt = 0; this.armAngles = [0, 0];
  }
  setMouth(kind) {
    if (this._mouthKind === kind) return this; this._mouthKind = kind;
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) / 2; // -1..1
      if (kind === 'smile') pts.push([u * 0.24, 0.32 - (1 - u * u) * 0.08]);
      else if (kind === 'grin') pts.push([u * 0.3, 0.33 - (1 - u * u) * 0.12]);
      else if (kind === 'frown') pts.push([u * 0.22, 0.26 + (1 - u * u) * 0.07]);
      else if (kind === 'flat') pts.push([u * 0.22, 0.3]);
      else if (kind === 'o') { const a = (i / 5) * Math.PI * 2; pts.push([Math.cos(a) * 0.09, 0.27 + Math.sin(a) * 0.09]); }
      else if (kind === 'O') { const a = (i / 5) * Math.PI * 2; pts.push([Math.cos(a) * 0.15, 0.24 + Math.sin(a) * 0.15]); }
    }
    this.mouth.forEach((m, i) => { const [x, y] = pts[i]; m.position.set(x, y, Math.sqrt(Math.max(0, 0.64 * 0.64 - x * x - (y - 0.48) ** 2)) - 0.02); });
    return this;
  }
  setEyes(kind = 'open') { // open | blink | wide | angry | sad
    const sy = kind === 'blink' ? 0.12 : kind === 'wide' ? 1.6 : 1.15, sx = kind === 'wide' ? 1.35 : 1;
    this.eyes.forEach(e => e.scale.set(sx, sy, 0.6));
    this.brows.forEach((b, i) => { b.visible = kind === 'angry' || kind === 'sad'; const s = i ? 1 : -1; b.rotation.z = kind === 'angry' ? s * -0.45 : s * 0.45; });
    return this;
  }
  place(x, y, z, rotY = 0) { this.root.position.set(x, y, z); this.root.rotation.y = rotY; return this; }
  // pose: hop (0..1 height), squash, lean, turn, headX/Y/Z, armL/armR raise angles (deg), melt 0..1
  apply(p = {}) {
    const melt = clamp(p.melt ?? 0);
    const hop = p.hop ?? 0, sq = (p.squash ?? 1);
    this.body.position.y = hop - melt * 0.9;
    const mY = lerp(1, 0.3, melt), mX = lerp(1, 1.5, melt);
    this.body.scale.set(mX / Math.sqrt(sq), mY * sq, mX / Math.sqrt(sq));
    this.body.rotation.set((p.lean ?? 0) * D2R, (p.turn ?? 0) * D2R, (p.roll ?? 0) * D2R + melt * 0.25);
    this.neck.rotation.set((p.headX ?? 0) * D2R + melt * 0.5, (p.headY ?? 0) * D2R, (p.headZ ?? 0) * D2R + melt * 0.4);
    this.armL.rotation.set((p.armLx ?? 0) * D2R, 0, (-0.35 - (p.armL ?? 0) * D2R) + melt * 0.9);
    this.armR.rotation.set((p.armRx ?? 0) * D2R, 0, (0.35 + (p.armR ?? 0) * D2R) - melt * 0.9);
    this.puddle.visible = melt > 0.02;
    this.puddle.scale.setScalar(0.4 + melt * 1.9);
    this.nose.visible = !(p.noNose);
    return this;
  }
}
export const SA = { // snowman animations
  idle: (t, ph = 0) => ({ squash: 1 + Math.sin((t + ph) * 2.5) * 0.015 }),
  hop: (t, ph = 0, h = 0.5, f = 2.4) => { const k = ((t + ph) * f) % 1; const y = Math.sin(k * Math.PI); return { hop: y * h, squash: k < 0.12 || k > 0.88 ? 0.86 : 1 + y * 0.06, armL: 20 + y * 30, armR: 20 + y * 30 }; },
  dance: (t, ph = 0, style = 0) => { const b = (t + ph) * Math.PI * 2 * 2.1; const y = Math.abs(Math.sin(b / 2));
    if (style === 0) return { hop: y * 0.35, armL: 60 + Math.sin(b) * 40, armR: 60 - Math.sin(b) * 40, roll: Math.sin(b / 2) * 8, headZ: Math.sin(b / 2) * 10 };
    if (style === 1) return { hop: y * 0.25, turn: Math.sin(b / 4) * 35, armL: 100, armR: 100, armLx: Math.sin(b) * 30, armRx: -Math.sin(b) * 30 };
    return { hop: y * 0.4, turn: ((t + ph) * 220) % 360, armL: 80, armR: 80 }; },
  wave: (t, ph = 0) => ({ armR: 110 + Math.sin((t + ph) * 12) * 25, armL: 10 }),
  serve: (t, ph = 0) => ({ armR: 40, armRx: -60, armL: 10, headZ: Math.sin((t + ph) * 2) * 4 }),
  speech: (t, ph = 0) => ({ armR: 70 + Math.sin((t + ph) * 5) * 25, armL: 30 + Math.sin((t + ph) * 3) * 10, headY: Math.sin((t + ph) * 1.5) * 12 }),
};
