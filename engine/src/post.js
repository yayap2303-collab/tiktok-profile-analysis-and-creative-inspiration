// HQ picture pipeline: scene -> supersampled + multisampled target -> contact shading (AO) -> soft far focus -> glow -> colour grade -> canvas.
import { THREE } from './lib.js';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const DEPTH = `
uniform sampler2D tD; uniform vec2 nf; uniform vec2 proj;
float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }
vec3 vp(vec2 uv){ float z = lin(texture2D(tD, uv).x); return vec3((uv * 2.0 - 1.0) * proj * z, -z); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;

const AO_FS = `precision highp float; varying vec2 vUv; uniform vec2 px; uniform float aspect; uniform vec2 fog; uniform vec3 R; ${DEPTH}
float occ(vec3 P, vec3 N, float rad, float rot){
  float ruv = rad / (-2.0 * P.z * proj.y); ruv = clamp(ruv, 0.0025, 0.13); float Rw = ruv * -2.0 * P.z * proj.y; float s = 0.0;
  for (int i = 0; i < 12; i++) {
    float a = rot + float(i) * 2.399963; float k = (float(i) + 0.6) / 12.0; float rr = ruv * k;
    vec3 Q = vp(vUv + vec2(cos(a) * rr * aspect, sin(a) * rr)) - P; float d2 = dot(Q, Q);
    float f = max(0.0, 1.0 - d2 / (Rw * Rw)); s += f * max(0.0, dot(Q, N) / sqrt(d2 + 1e-5) - 0.10);
  }
  return s / 12.0;
}
void main(){
  float d = texture2D(tD, vUv).x; float z = lin(d);
  if (d > 0.99999) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; }
  vec3 P = vp(vUv); vec3 l = P - vp(vUv - vec2(px.x, 0.0)), r = vp(vUv + vec2(px.x, 0.0)) - P, b = P - vp(vUv - vec2(0.0, px.y)), t = vp(vUv + vec2(0.0, px.y)) - P;
  vec3 dx = abs(l.z) < abs(r.z) ? l : r, dy = abs(b.z) < abs(t.z) ? b : t; vec3 N = normalize(cross(dx, dy));
  float rot = ign(gl_FragCoord.xy) * 6.2831853;
  float o = occ(P, N, R.x, rot) * R.z + occ(P, N, R.y, rot + 1.7) * 1.15;
  float fade = 1.0 - smoothstep(fog.x * 0.8, mix(fog.x, fog.y, 0.45), z);
  gl_FragColor = vec4(1.0 - clamp(o * 2.1, 0.0, 0.92) * fade, z, 0.0, 1.0);
}`;
const BLUR_FS = `precision highp float; varying vec2 vUv; uniform sampler2D tA; uniform vec2 dir;
void main(){ vec2 c = texture2D(tA, vUv).xy; float s = c.x, w = 1.0;
  for (int i = 1; i <= 3; i++) for (int k = -1; k <= 1; k += 2) { vec2 q = texture2D(tA, vUv + dir * float(i * k)).xy; float g = exp(-abs(q.y - c.y) / (0.02 * c.y + 0.05) * 1.5) * (1.0 - float(i) * 0.2); s += q.x * g; w += g; }
  gl_FragColor = vec4(s / w, c.y, 0.0, 1.0); }`;
// far-field blur: only samples that are themselves far away contribute, so nothing in front bleeds into the background
const DOF_FS = `precision highp float; varying vec2 vUv; uniform sampler2D tC; uniform vec3 dof; uniform float aspect; ${DEPTH}
float coc(float z){ return dof.z * smoothstep(dof.x, dof.y, z); }
void main(){ float z = lin(texture2D(tD, vUv).x); float c0 = coc(z); vec3 s = texture2D(tC, vUv).rgb; float w = 1.0; float rot = ign(gl_FragCoord.xy) * 6.2831853;
  if (c0 > 0.0002) for (int i = 0; i < 18; i++) { float a = rot + float(i) * 2.399963, r = sqrt((float(i) + 0.5) / 18.0) * c0; vec2 u = vUv + vec2(cos(a) * r * aspect, sin(a) * r);
    float q = coc(lin(texture2D(tD, u).x)); float k = smoothstep(0.0, 0.5, q / c0); s += texture2D(tC, u).rgb * k; w += k; }
  gl_FragColor = vec4(s / w, clamp(c0 / max(1e-5, dof.z), 0.0, 1.0)); }`;
const BRIGHT_FS = `precision highp float; varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; uniform vec2 thr; uniform float neon, useGray, gw; uniform sampler2D tG;
void main(){ vec3 c = 0.25 * (texture2D(tC, vUv + px * vec2(1.0, 1.0)).rgb + texture2D(tC, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(tC, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(tC, vUv - px).rgb);
  if (useGray > 0.5) { vec4 g = texture2D(tG, vUv); c = mix(c, vec3(dot(c, vec3(0.30, 0.55, 0.15))) * 0.8, max(g.r, gw * (1.0 - g.b))); }
  float m = max(c.r, max(c.g, c.b)), n = min(c.r, min(c.g, c.b)); float lum = mix(dot(c, vec3(0.2126, 0.7152, 0.0722)), m, 0.35); float k = smoothstep(thr.x, 1.0, lum) * mix(thr.y, 1.0, (m - n) / max(m, 1e-3)); k = max(k, neon * 0.55 * smoothstep(0.62, 0.98, m) * smoothstep(0.50, 0.90, (m - n) / max(m, 1e-3))); gl_FragColor = vec4(c * k, 1.0); }`;
const GAUSS_FS = `precision highp float; varying vec2 vUv; uniform sampler2D tC; uniform vec2 dir;
void main(){ vec3 s = texture2D(tC, vUv).rgb * 0.196; s += (texture2D(tC, vUv + dir * 1.41).rgb + texture2D(tC, vUv - dir * 1.41).rgb) * 0.297; s += (texture2D(tC, vUv + dir * 3.29).rgb + texture2D(tC, vUv - dir * 3.29).rgb) * 0.0945; s += (texture2D(tC, vUv + dir * 5.18).rgb + texture2D(tC, vUv - dir * 5.18).rgb) * 0.0105; gl_FragColor = vec4(s, 1.0); }`;
const FINAL_FS = `precision highp float; varying vec2 vUv; uniform sampler2D tC, tA, tB, tF; uniform vec2 pxC, pxA, outPx; uniform vec4 grade; uniform vec3 aoTint; uniform float bloom, vig, sharp, useDof, neon, useAura, time; uniform vec3 dof; uniform sampler2D tM, tS, tL, tR, tG; uniform float useRefl, useGray, gw, fy; uniform mat4 cw; ${DEPTH}
float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x), mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x), f.y); }
float far(vec2 u){ return smoothstep(0.04, 0.35, smoothstep(dof.x, dof.y, lin(texture2D(tD, u).x))); }
vec3 tap(vec2 u){ vec2 o = pxC * 0.42; return 0.25 * (texture2D(tC, u + o).rgb + texture2D(tC, u - o).rgb + texture2D(tC, u + vec2(o.x, -o.y)).rgb + texture2D(tC, u + vec2(-o.x, o.y)).rgb); }
void main(){
  vec3 c = tap(vUv); float z = lin(texture2D(tD, vUv).x);
  vec3 n4 = 0.25 * (texture2D(tC, vUv + vec2(outPx.x, 0.0)).rgb + texture2D(tC, vUv - vec2(outPx.x, 0.0)).rgb + texture2D(tC, vUv + vec2(0.0, outPx.y)).rgb + texture2D(tC, vUv - vec2(0.0, outPx.y)).rgb);
  c = clamp(c + (c - n4) * sharp, 0.0, 1.0);
  if (useDof > 0.5) { vec4 f = texture2D(tF, vUv); vec2 o = pxC * 0.6; float m = 0.25 * (far(vUv + o) + far(vUv - o) + far(vUv + vec2(o.x, -o.y)) + far(vUv + vec2(-o.x, o.y))); c = mix(c, f.rgb, m); }
  // depth-aware upsampling of the half-size contact shading
  float s = 0.0, w = 0.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -0.5 : 0.5, i < 2 ? -0.5 : 0.5) * pxA; vec2 q = texture2D(tA, vUv + o).xy; float k = 1.0 / (1e-3 + abs(q.y - z) / z * 40.0); s += q.x * k; w += k; }
  float ao = s / w; c *= mix(aoTint, vec3(1.0), ao);
  if (useRefl > 0.5) { vec3 Wp = (cw * vec4(vp(vUv), 1.0)).xyz; if (abs(Wp.y - fy) < 0.05 + 0.0015 * z) { vec4 rf = texture2D(tR, vUv); c = c * (1.0 - 0.5 * rf.a) + rf.rgb; } }
  if (useGray > 0.5) { vec4 g = max(texture2D(tG, vUv), max(texture2D(tG, vUv + vec2(outPx.x, 0.0)), texture2D(tG, vUv - vec2(outPx.x, 0.0)))); g = max(g, max(texture2D(tG, vUv + vec2(0.0, outPx.y)), texture2D(tG, vUv - vec2(0.0, outPx.y)))); float gk = max(g.r, gw * (1.0 - g.b)), l0 = dot(c, vec3(0.30, 0.55, 0.15)); c = mix(c, vec3(l0) * vec3(0.90, 0.92, 0.98) + 0.02, gk); c += vec3(1.0, 0.94, 0.80) * g.g * 1.1; }
  c += texture2D(tB, vUv).rgb * bloom * (1.0 - 0.6 * c);
  // glowing outline around chosen characters: bright thin line, soft halo with small flames, coloured light on the inner edge
  if (useAura > 0.5) {
    vec4 m = texture2D(tM, vUv), e = texture2D(tS, vUv); float fy = vns(vec2(vUv.x * 26.0, vUv.y * 20.0 - time * 3.4)) * 0.65 + vns(vec2(vUv.x * 60.0 + 7.0, vUv.y * 44.0 - time * 6.0)) * 0.35;
    vec4 h = texture2D(tL, vUv - vec2((fy - 0.5) * 0.012, 0.004 + 0.030 * fy)); float outM = 1.0 - m.a; vec3 hc = h.rgb / max(h.a, 1e-3), ec = e.rgb / max(e.a, 1e-3);
    float ln = smoothstep(0.10, 0.46, e.a) * outM; float hl = pow(clamp(h.a, 0.0, 1.0), 0.80) * outM * (0.55 + 0.85 * fy);
    c = mix(c, c * (1.0 - 0.35 * hl) + hc * hl * 1.25, clamp(hl * 1.5, 0.0, 1.0)); c = mix(c, mix(ec, vec3(1.0), 0.42), ln * 0.92);
    c += ec * (1.0 - e.a) * m.a * 0.75;
  }
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); float sat = (mx - mn) / max(mx, 1e-3);
  c = mix(vec3(L), c, 1.0 + grade.x * (1.0 - 0.6 * sat));                       // vibrance: weak colours gain most
  if (neon > 0.001) {                                                               // neon colours: purer hues, brighter mid-tones; skin stays natural
    c = clamp(c, 0.0, 1.0); mx = max(c.r, max(c.g, c.b)); mn = min(c.r, min(c.g, c.b)); sat = (mx - mn) / max(mx, 1e-3);
    float hu = (c.g - c.b) / max(c.r - c.b, 1e-3); float skin = step(c.g, c.r) * step(c.b, c.g) * smoothstep(0.24, 0.34, hu) * (1.0 - smoothstep(0.62, 0.74, hu)) * (1.0 - smoothstep(0.52, 0.66, sat));
    float k = neon * smoothstep(0.10, 0.46, sat) * (1.0 - 0.85 * skin); vec3 pure = (c - mn * 0.62) * (mx / max(mx - mn * 0.62, 1e-3));
    c = mix(c, pure, k); c *= 1.0 + 0.34 * k * (1.0 - mx) * smoothstep(0.08, 0.35, mx);
  }
  c = clamp(c, 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), grade.y);          // contrast curve
  c += mix(vec3(-0.010, -0.004, 0.020), vec3(0.014, 0.005, -0.012), smoothstep(0.1, 0.9, L)) * grade.z;
  c *= grade.w;
  vec2 v = (vUv - 0.5) * vec2(0.85, 1.0); c *= 1.0 - vig * smoothstep(0.18, 0.62, length(v));
  c += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// glossy floor: rays bounce off the plane y = fy and are followed through the picture (screen space), the sky is the fallback
const REFL_FS = `precision highp float; varying vec2 vUv; uniform sampler2D tC; uniform mat4 cw, vm; uniform float fy; uniform vec3 rp; ${DEPTH}
vec2 pr(vec3 Q){ return Q.xy / (-Q.z * proj) * 0.5 + 0.5; }
void main(){ gl_FragColor = vec4(0.0); float d = texture2D(tD, vUv).x; if (d > 0.99999) return; vec3 P = vp(vUv), W = (cw * vec4(P, 1.0)).xyz; if (abs(W.y - fy) > 0.05 + 0.0015 * -P.z) return;
  vec3 N = normalize((vm * vec4(0.0, 1.0, 0.0, 0.0)).xyz), I = normalize(P), R = reflect(I, N); float s = 0.10 + 0.08 * ign(gl_FragCoord.xy), ps = 0.0; bool hit = false; vec3 Q = P; vec2 u = vUv;
  for (int i = 0; i < 27; i++) { Q = P + R * s; if (Q.z > -0.1) break; u = pr(Q); if (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) break; float dz = -Q.z - lin(texture2D(tD, u).x); if (dz > 0.0 && dz < max(0.8, (s - ps) * 1.8)) { hit = true; break; } ps = s; s *= 1.27; }
  if (hit) { float a = ps, b = s; for (int i = 0; i < 4; i++) { float m = 0.5 * (a + b); Q = P + R * m; u = pr(Q); if (-Q.z - lin(texture2D(tD, u).x) > 0.0) b = m; else a = m; } }
  else { Q = P + R * 900.0; if (Q.z > -0.1) return; u = pr(Q); if (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) return; }
  float f = mix(rp.x, rp.y, pow(1.0 - clamp(dot(N, -I), 0.0, 1.0), 2.5)); f *= hit ? exp(-length(Q - P) * rp.z) : 0.45; vec2 e = min(u, 1.0 - u); f *= smoothstep(0.0, 0.05, min(e.x, e.y)); gl_FragColor = vec4(texture2D(tC, u).rgb * f, f); }`;
// colour loss: r = how gray, g = bright front line, b = keeps its colour when the whole picture turns gray
const GMASK_VS = `varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`;
const GMASK_FS = `precision highp float; varying float vY; uniform vec4 lv; uniform vec2 px; ${DEPTH}
void main(){ if (lin(gl_FragCoord.z) > lin(texture2D(tD, gl_FragCoord.xy * px).x) * 1.008 + 0.06) discard; if (lv.w > 0.5 && lv.w < 1.5) { gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0); return; } float n = 0.06 * sin(gl_FragCoord.x * 0.045) + 0.04 * sin(gl_FragCoord.x * 0.11 + 2.0), q = (lv.x - vY - n * lv.z) * lv.y; float gr = smoothstep(-0.02, 0.02, q); gl_FragColor = vec4(gr, lv.z * exp(-q * q * 90.0), lv.w > 1.5 ? 1.0 - gr : 0.0, 1.0); }`;   // w = 2: gray up to the front, the rest keeps its colour in a gray world
// flat colour of one character, hidden where something stands in front of it
const MASK_VS = `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const MASK_FS = `precision highp float; uniform vec3 col; uniform vec2 px; ${DEPTH}
void main(){ if (lin(gl_FragCoord.z) > lin(texture2D(tD, gl_FragCoord.xy * px).x) * 1.012 + 0.10) discard; gl_FragColor = vec4(col, 1.0); }`;
// same blur, keeps alpha
const GAUSSA_FS = `precision highp float; varying vec2 vUv; uniform sampler2D tC; uniform vec2 dir;
void main(){ vec4 s = texture2D(tC, vUv) * 0.196; s += (texture2D(tC, vUv + dir * 1.41) + texture2D(tC, vUv - dir * 1.41)) * 0.297; s += (texture2D(tC, vUv + dir * 3.29) + texture2D(tC, vUv - dir * 3.29)) * 0.0945; s += (texture2D(tC, vUv + dir * 5.18) + texture2D(tC, vUv - dir * 5.18)) * 0.0105; gl_FragColor = s; }`;

export class Post {
  constructor(renderer, W, H, { ss = 1.5, samples = 4 } = {}) {
    this.r = renderer; this.W = W; this.H = H; const w = this.w = Math.round(W * ss), h = this.h = Math.round(H * ss);
    const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); depth.minFilter = depth.magFilter = THREE.NearestFilter;
    this.rt = new THREE.WebGLRenderTarget(w, h, { samples, depthTexture: depth, colorSpace: THREE.SRGBColorSpace, generateMipmaps: false });
    this.rt.texture.internalFormat = 'RGBA8'; this.rt.isXRRenderTarget = true;   // the target receives display-encoded colours, exactly like the canvas, so every old blend keeps its look
    const mk = (a, b, type = THREE.UnsignedByteType, filter = THREE.LinearFilter) => new THREE.WebGLRenderTarget(a, b, { type, minFilter: filter, magFilter: filter, depthBuffer: false, generateMipmaps: false });
    const aw = this.aw = W >> 1, ah = this.ah = H >> 1, bw = W >> 2, bh = H >> 2;
    this.a0 = mk(aw, ah, THREE.HalfFloatType, THREE.NearestFilter); this.a1 = mk(aw, ah, THREE.HalfFloatType, THREE.NearestFilter); this.f0 = mk(aw, ah);
    this.b0 = mk(bw, bh); this.b1 = mk(bw, bh); this.c0 = mk(bw >> 1, bh >> 1); this.c1 = mk(bw >> 1, bh >> 1);
    this.k0 = new THREE.WebGLRenderTarget(aw, ah, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true }); this.k1 = mk(aw, ah); this.k2 = mk(aw, ah); this.h0 = mk(bw >> 1, bh >> 1); this.h1 = mk(bw >> 1, bh >> 1);
    this.r0 = mk(aw, ah); this.r1 = mk(aw, ah); this.g0 = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true });
    const D = { tD: { value: depth }, nf: { value: new THREE.Vector2(0.1, 1000) }, proj: { value: new THREE.Vector2(1, 1) } }; this.D = D;
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
    const T = (t) => ({ value: t.texture || t }), V = (x, y) => ({ value: new THREE.Vector2(x, y) });
    this.mAO = M(AO_FS, { ...D, px: V(1 / w, 1 / h), aspect: { value: H / W }, fog: V(100, 500), R: { value: new THREE.Vector3(0.7, 3.2, 1.0) } });
    this.mBl = M(BLUR_FS, { tA: T(this.a0), dir: V(1 / aw, 0) });
    this.mDof = M(DOF_FS, { ...D, tC: T(this.rt), dof: { value: new THREE.Vector3(20, 60, 0) }, aspect: { value: H / W } });
    this.mBr = M(BRIGHT_FS, { tC: T(this.rt), px: V(1.5 / w, 1.5 / h), thr: V(0.80, 0.35), neon: { value: 0 }, useGray: { value: 0 }, gw: { value: 0 }, tG: T(this.g0) });
    this.mG = M(GAUSS_FS, { tC: T(this.b0), dir: V(1 / bw, 0) });
    this.mGA = M(GAUSSA_FS, { tC: T(this.k0), dir: V(1 / aw, 0) }); this.mK = new THREE.ShaderMaterial({ vertexShader: MASK_VS, fragmentShader: MASK_FS, uniforms: { ...D, col: { value: new THREE.Color() }, px: V(1 / aw, 1 / ah) }, toneMapped: false, fog: false, side: THREE.DoubleSide });
    this.mR = M(REFL_FS, { ...D, tC: T(this.rt), cw: { value: new THREE.Matrix4() }, vm: { value: new THREE.Matrix4() }, fy: { value: 0 }, rp: { value: new THREE.Vector3(0.2, 0.8, 0.03) } });
    this.mGM = new THREE.ShaderMaterial({ vertexShader: GMASK_VS, fragmentShader: GMASK_FS, uniforms: { ...D, lv: { value: new THREE.Vector4() }, px: V(1 / W, 1 / H) }, toneMapped: false, fog: false, side: THREE.DoubleSide });
    this.mF = M(FINAL_FS, { ...D, tC: T(this.rt), tA: T(this.a1), tB: T(this.c0), tF: T(this.f0), pxC: V(1 / w * (ss > 1.01 ? 1 : 0), 1 / h * (ss > 1.01 ? 1 : 0)), pxA: V(1 / aw, 1 / ah), outPx: V(1 / W, 1 / H),
      grade: { value: new THREE.Vector4(0.16, 0.24, 1.0, 1.0) }, aoTint: { value: new THREE.Color().setRGB(0.36, 0.29, 0.44, THREE.LinearSRGBColorSpace) }, bloom: { value: 0.24 }, vig: { value: 0.13 }, sharp: { value: 0.30 }, useDof: { value: 0 }, dof: this.mDof.uniforms.dof, neon: { value: 0 }, useAura: { value: 0 }, time: { value: 0 }, tM: T(this.k0), tS: T(this.k2), tL: T(this.h1), tR: T(this.r1), tG: T(this.g0), useRefl: { value: 0 }, useGray: { value: 0 }, gw: { value: 0 }, fy: this.mR.uniforms.fy, cw: this.mR.uniforms.cw });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.tri = new THREE.Mesh(g, this.mF); this.tri.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.tri); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  pass(m, target) { this.tri.material = m; this.r.setRenderTarget(target); this.r.render(this.qs, this.qc); if (window.PROF) this.mark(m.name || 'pass'); }
  mark(n) { const g = this.r.getContext(), b = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); const t = performance.now(); (window.PROF[n] = window.PROF[n] || []).push(t - this.t0); this.t0 = t; }
  // auras: [{ obj | objs, color, k (0..1) }]
  aura(scene, camera, list) {
    const r = this.r, L = 7, on = list.filter((a) => (a.k ?? 1) > 0.01); if (!on.length) return false;
    const vis = scene.background, cc = r.getClearColor(new THREE.Color()).clone(), ca = r.getClearAlpha(), ac = r.autoClear, sm = r.shadowMap.autoUpdate, ml = camera.layers.mask;
    r.setRenderTarget(this.k0); r.setClearColor(0x000000, 0); r.clear(true, true, true); r.autoClear = false; r.shadowMap.autoUpdate = false; scene.background = null; scene.overrideMaterial = this.mK; camera.layers.set(L);
    for (const a of on) { const O = a.objs || [a.obj], set = []; for (const o of O) (o.root || o).traverse((m) => { if (m.isMesh && m.visible && !m.userData.noAura) { m.layers.enable(L); set.push(m); } }); this.mK.uniforms.col.value.set(a.color).convertLinearToSRGB().multiplyScalar(a.k ?? 1); this.mK.uniformsNeedUpdate = true; r.render(scene, camera); for (const m of set) m.layers.disable(L); }
    scene.overrideMaterial = null; scene.background = vis; camera.layers.mask = ml; r.autoClear = ac; r.shadowMap.autoUpdate = sm; r.setClearColor(cc, ca);
    const G = this.mGA.uniforms, bl = (a, b, x, y) => { G.tC.value = a.texture; G.dir.value.set(x, y); this.pass(this.mGA, b); };
    const w = this.aw, h = this.ah; bl(this.k0, this.k1, 1.5 / w, 0); bl(this.k1, this.k2, 0, 1.5 / h);
    bl(this.k0, this.h0, 4.5 / w, 0); bl(this.h0, this.h1, 0, 4.5 / h); bl(this.h1, this.h0, 9.5 / w, 0); bl(this.h0, this.h1, 0, 9.5 / h); return true;
  }
  // grays: [{ obj | objs, level (world height; below it is gray), up: true = above it is gray, line (0..1) }] or { obj, keep: true }
  gray(scene, camera, list) {
    const r = this.r, L = 7, vis = scene.background, cc = r.getClearColor(new THREE.Color()).clone(), ca = r.getClearAlpha(), ac = r.autoClear, sm = r.shadowMap.autoUpdate, ml = camera.layers.mask;
    r.setRenderTarget(this.g0); r.setClearColor(0x000000, 0); r.clear(true, true, true); r.autoClear = false; r.shadowMap.autoUpdate = false; scene.background = null; scene.overrideMaterial = this.mGM; camera.layers.set(L);
    for (const a of list) { const O = a.objs || [a.obj], set = []; for (const o of O) (o.root || o).traverse((m) => { if (m.isMesh && m.visible && !m.userData.noGray) { m.layers.enable(L); set.push(m); } }); this.mGM.uniforms.lv.value.set(a.level ?? 1e4, a.up ? -1 : 1, a.line ?? 0, a.keep ? (a.level === undefined ? 1 : 2) : 0); this.mGM.uniformsNeedUpdate = true; r.render(scene, camera); for (const m of set) m.layers.disable(L); }
    scene.overrideMaterial = null; scene.background = vis; camera.layers.mask = ml; r.autoClear = ac; r.shadowMap.autoUpdate = sm; r.setClearColor(cc, ca);
  }
  // opts: ao (0..1.5), bloom, vig, sat, contrast, tone, exposure, dof {near, far, size}
  render(scene, camera, fog, o = {}) {
    const r = this.r; if (window.PROF) this.t0 = performance.now(); r.setRenderTarget(this.rt); r.render(scene, camera); if (window.PROF) { r.setRenderTarget(this.b1); this.mark('scene'); }
    const p = camera.projectionMatrix.elements; this.D.nf.value.set(camera.near, camera.far); this.D.proj.value.set(1 / p[0], 1 / p[5]);
    const ao = o.ao ?? 1; this.mAO.uniforms.fog.value.set(fog.near, fog.far); this.mAO.uniforms.R.value.set(o.r1 ?? 0.7, o.r2 ?? 3.2, 1.0);
    this.pass(this.mAO, this.a0);
    this.mBl.uniforms.tA.value = this.a0.texture; this.mBl.uniforms.dir.value.set(1 / this.aw, 0); this.pass(this.mBl, this.a1);
    this.mBl.uniforms.tA.value = this.a1.texture; this.mBl.uniforms.dir.value.set(0, 1 / this.ah); this.pass(this.mBl, this.a0);
    this.mF.uniforms.tA.value = this.a0.texture; const t = 1 - ao; this.mF.uniforms.aoTint.value.setRGB(0.36 + 0.64 * t, 0.29 + 0.71 * t, 0.44 + 0.56 * t, THREE.LinearSRGBColorSpace);
    this.mF.uniforms.useAura.value = o.auras && o.auras.length && this.aura(scene, camera, o.auras) ? 1 : 0; this.mF.uniforms.time.value = o.time || 0; const neon = o.neon ?? 0.55; this.mF.uniforms.neon.value = neon; this.mBr.uniforms.neon.value = neon;
    const gw = o.grayWorld ?? 0, ug = (o.grays && o.grays.length) || gw > 0.001 ? 1 : 0; if (ug) this.gray(scene, camera, o.grays || []); for (const m of [this.mF, this.mBr]) { m.uniforms.useGray.value = ug; m.uniforms.gw.value = gw; }
    const rk = o.refl ?? 0; this.mF.uniforms.useRefl.value = rk > 0.001 ? 1 : 0; if (rk > 0.001) { const R = this.mR.uniforms; R.cw.value.copy(camera.matrixWorld); R.vm.value.copy(camera.matrixWorldInverse); R.fy.value = o.floorY ?? 0; R.rp.value.set(0.30 * rk, 0.95 * rk, o.reflFade ?? 0.035); this.pass(this.mR, this.r0); const G = this.mGA.uniforms; G.tC.value = this.r0.texture; G.dir.value.set(0.8 / this.aw, 0); this.pass(this.mGA, this.r1); G.tC.value = this.r1.texture; G.dir.value.set(0, 1.6 / this.ah); this.pass(this.mGA, this.r0); this.mF.uniforms.tR.value = this.r0.texture; }
    const d = o.dof; this.mF.uniforms.useDof.value = d && d.size > 0.0004 ? 1 : 0;
    if (this.mF.uniforms.useDof.value) { this.mDof.uniforms.dof.value.set(d.near, d.far, d.size); this.pass(this.mDof, this.f0); }
    this.mBr.uniforms.thr.value.set(o.bloomFrom ?? 0.84, o.bloomWhite ?? 0.28); this.pass(this.mBr, this.b0);
    const G = this.mG.uniforms, bw = this.b0.width, bh = this.b0.height;
    G.tC.value = this.b0.texture; G.dir.value.set(1 / bw, 0); this.pass(this.mG, this.b1); G.tC.value = this.b1.texture; G.dir.value.set(0, 1 / bh); this.pass(this.mG, this.c1);
    G.tC.value = this.c1.texture; G.dir.value.set(2.6 / bw, 0); this.pass(this.mG, this.c0); G.tC.value = this.c0.texture; G.dir.value.set(0, 2.6 / bh); this.pass(this.mG, this.c1);
    G.tC.value = this.c1.texture; G.dir.value.set(6 / bw, 0); this.pass(this.mG, this.c0); G.tC.value = this.c0.texture; G.dir.value.set(0, 6 / bh); this.pass(this.mG, this.c1);
    const u = this.mF.uniforms; u.tB.value = this.c1.texture; u.bloom.value = o.bloom ?? 0.24; u.vig.value = o.vig ?? 0.13; u.sharp.value = o.sharp ?? 0.30;
    u.grade.value.set(o.sat ?? 0.16, o.contrast ?? 0.24, o.tone ?? 1.0, o.exposure ?? 1.0);
    this.pass(this.mF, null);
  }
}
