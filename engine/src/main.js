// Engine core: renderer, environments, shot scheduling, compositing.
import { THREE, gradientTex, rng, clamp, lerp, basic, HQ, rimU } from './lib.js';
import { Post } from './post.js';
import { Human, Snowman, A, SA, mix, SKINS } from './chars.js';
import { Town, PartyRoom, cocoaStand, townHall, bingoHall } from './sets.js';
import { Snowfall, Puffs, Overlay, Captions } from './fx.js';

const W = 1080, H = 1920;
const params = new URLSearchParams(location.search);
// Hebrew text anywhere (captions, signs, labels) is drawn right-to-left so punctuation lands on the correct side
for (const fn of ['fillText', 'strokeText']) {
  const orig = CanvasRenderingContext2D.prototype[fn];
  CanvasRenderingContext2D.prototype[fn] = function (txt, ...a) {
    if (!/[\u0590-\u05FF]/.test(txt)) return orig.call(this, txt, ...a);
    const d = this.direction; this.direction = 'rtl'; const r = orig.call(this, txt, ...a); this.direction = d; return r;
  };
}
const FPS = Number(params.get('fps') || 24);

const ENVS = {
  'winter-day':   { sky: [[0, '#4da6f2'], [0.55, '#9fd0fb'], [1, '#e6f3ff']], fog: ['#dcecfb', 140, 520], hemi: ['#e8f4ff', '#9fb4cc', 1.55], sun: ['#fff4e2', 2.5, [40, 60, 30]], amb: 0.25 },
  'winter-dusk':  { sky: [[0, '#3a3c8c'], [0.5, '#b0679a'], [1, '#ffb27a']], fog: ['#c98f9a', 120, 480], hemi: ['#ffd1b8', '#5f6a96', 1.15], sun: ['#ffae6e', 1.7, [-50, 22, -40]], amb: 0.2 },
  'winter-night': { sky: [[0, '#070d24'], [0.6, '#16265a'], [1, '#2f4785']], fog: ['#16224a', 70, 360], hemi: ['#7b93d6', '#1f2944', 0.85], sun: ['#a9c0ff', 0.95, [35, 60, 20]], amb: 0.18 },
  'party':        { sky: [[0, '#120a22'], [1, '#2a1546']], fog: ['#1a0f2e', 40, 140], hemi: ['#a07bff', '#ff5aa8', 0.75], sun: ['#ffd6f5', 0.75, [8, 30, 18]], amb: 0.25 },
  'summer-day':   { sky: [[0, '#2b95f2'], [0.55, '#7cc4fb'], [1, '#d8efff']], fog: ['#cfe8ff', 160, 560], hemi: ['#eef8ff', '#7cc35b', 1.55], sun: ['#fffaf0', 2.8, [40, 70, 30]], amb: 0.25 },
  // worlds that bring their own set (the snowy town is hidden)
  'moon':         { sky: [[0, '#02030a'], [0.6, '#070b1f'], [1, '#141b3a']], fog: ['#141a2e', 160, 760], hemi: ['#d6deff', '#5a5d66', 1.05], sun: ['#ffffff', 2.9, [55, 48, 25]], amb: 0.22, noTown: true },
  'moon-dark':    { sky: [[0, '#030108'], [0.6, '#0d0620'], [1, '#1e0f3a']], fog: ['#120c22', 70, 420], hemi: ['#a493ff', '#2b2440', 0.8], sun: ['#c4b5ff', 1.0, [-30, 55, 40]], amb: 0.28, noTown: true },
  'candy':        { sky: [[0, '#5fc2ff'], [0.55, '#a9dcff'], [1, '#ffd6ee']], fog: ['#ffe3f3', 150, 620], hemi: ['#fff6fb', '#a8e6c2', 1.5], sun: ['#fff6ea', 2.6, [40, 62, 30]], amb: 0.28, noTown: true },
  'candy-rain':   { sky: [[0, '#4a5573'], [0.6, '#7a8399'], [1, '#a9a7b8']], fog: ['#8f96aa', 60, 300], hemi: ['#c9d3ee', '#56606f', 1.15], sun: ['#dfe6ff', 0.9, [-30, 60, 20]], amb: 0.32, noTown: true },
  'candy-night':  { sky: [[0, '#070a1f'], [1, '#18204a']], fog: ['#10142e', 40, 220], hemi: ['#8a9bff', '#2a2440', 0.55], sun: ['#b8c4ff', 0.35, [20, 60, 10]], amb: 0.22, noTown: true },
  'candy-morning':{ sky: [[0, '#7cc8ff'], [0.6, '#cfe9ff'], [1, '#ffe2bd']], fog: ['#fff0dc', 130, 520], hemi: ['#fff1e0', '#9cc7a6', 1.45], sun: ['#ffe2b0', 2.5, [-45, 34, 40]], amb: 0.26, noTown: true },
  'sunny':        { sky: [[0, '#1d8cff'], [0.55, '#76c3ff'], [1, '#e4f5ff']], fog: ['#d6eeff', 170, 640], hemi: ['#fffaf0', '#d9c48f', 1.5], sun: ['#fff6e0', 2.7, [40, 64, 30]], amb: 0.27, noTown: true },
  'sunny-heat':   { sky: [[0, '#ff7a1a'], [0.5, '#ffb347'], [1, '#ffe9a8']], fog: ['#ffd49a', 110, 460], hemi: ['#fff0d0', '#d89a5a', 1.55], sun: ['#fff0c8', 3.0, [30, 72, 20]], amb: 0.3, noTown: true },
  'sunny-night':  { sky: [[0, '#050920'], [0.6, '#121b4a'], [1, '#24316b']], fog: ['#101838', 60, 320], hemi: ['#8fa2ff', '#2a2a44', 0.62], sun: ['#b8c4ff', 0.55, [20, 60, 10]], amb: 0.24, noTown: true },
  'sunny-morning':{ sky: [[0, '#5fb8ff'], [0.6, '#c9e8ff'], [1, '#ffe2bd']], fog: ['#fff0dc', 150, 560], hemi: ['#fff1e0', '#cdb98a', 1.45], sun: ['#ffe2b0', 2.5, [-45, 36, 40]], amb: 0.26, noTown: true },
  'blossom':      { sky: [[0, '#4fb0ff'], [0.55, '#a8dcff'], [1, '#ffe0ef']], fog: ['#ffe6f2', 150, 620], hemi: ['#fff8fb', '#9fd27e', 1.5], sun: ['#fff4e6', 2.6, [40, 62, 30]], amb: 0.27, noTown: true },
  'blossom-red':  { sky: [[0, '#2a0610'], [0.45, '#9c1f1c'], [1, '#ff8a3d']], fog: ['#b8442a', 90, 430], hemi: ['#ffb08a', '#5a2a2a', 1.35], sun: ['#ffa060', 2.3, [-30, 52, 24]], amb: 0.3, noTown: true },
  'blossom-night':{ sky: [[0, '#070b24'], [0.6, '#162259'], [1, '#2c3c7c']], fog: ['#121a3c', 60, 320], hemi: ['#8fa2ff', '#2a2a44', 0.7], sun: ['#b8c4ff', 0.6, [20, 60, 30]], amb: 0.24, noTown: true },
  'blossom-in':   { sky: [[0, '#f6efe6'], [1, '#f6efe6']], fog: ['#f6efe6', 300, 900], hemi: ['#ffffff', '#d8c8b8', 1.6], sun: ['#fff6ea', 1.9, [12, 40, 34]], amb: 0.36, noTown: true },
  'blossom-morning':{ sky: [[0, '#7cc8ff'], [0.6, '#cfe9ff'], [1, '#ffe2bd']], fog: ['#fff0dc', 140, 560], hemi: ['#fff1e0', '#a8d68a', 1.5], sun: ['#ffe2b0', 2.5, [-45, 36, 40]], amb: 0.27, noTown: true },
  'alpine':       { sky: [[0, '#2f8fe8'], [0.55, '#86c6f6'], [1, '#e4f3ff']], fog: ['#d3e9f8', 240, 1000], hemi: ['#fff8ec', '#86b86a', 1.45], sun: ['#fff1d6', 2.7, [45, 62, 38]], amb: 0.27, noTown: true },
  'alpine-morning':{ sky: [[0, '#5fb0ff'], [0.6, '#cfe7ff'], [1, '#ffe0b8']], fog: ['#fbe9d6', 220, 950], hemi: ['#fff1e0', '#9cc78a', 1.45], sun: ['#ffe0ac', 2.5, [-48, 34, 40]], amb: 0.26, noTown: true },
  'alpine-gold':  { sky: [[0, '#3f6fc4'], [0.55, '#f0b27a'], [1, '#ffd9a0']], fog: ['#f2c69a', 220, 900], hemi: ['#ffe2c0', '#7f8f5c', 1.35], sun: ['#ffc27a', 2.6, [-55, 30, 36]], amb: 0.28, noTown: true },
  'alpine-in':    { sky: [[0, '#f3e6cf'], [1, '#f3e6cf']], fog: ['#f3e6cf', 300, 900], hemi: ['#ffffff', '#d8c8b8', 1.55], sun: ['#fff4e0', 1.9, [12, 40, 34]], amb: 0.36, noTown: true },
  'tropic':       { sky: [[0, '#1b8fff'], [0.55, '#7fd0ff'], [1, '#eafcff']], fog: ['#d2f0ff', 300, 1300], hemi: ['#fffaf0', '#cdb27a', 1.5], sun: ['#fff3d6', 2.8, [40, 66, 34]], amb: 0.27, noTown: true },
  'tropic-lava':  { sky: [[0, '#b8361a'], [0.5, '#ff8a3d'], [1, '#ffd492']], fog: ['#ffb27a', 260, 1100], hemi: ['#ffd8b0', '#a0603a', 1.45], sun: ['#ffd9a8', 2.6, [34, 60, 30]], amb: 0.3, noTown: true },
  'tropic-night': { sky: [[0, '#040822'], [0.6, '#122058'], [1, '#2a3a7c']], fog: ['#111a40', 160, 900], hemi: ['#8fa2ff', '#2a2a44', 0.72], sun: ['#b8c4ff', 0.6, [20, 60, 30]], amb: 0.24, noTown: true },
  'big':          { sky: [[0, '#2b95f2'], [0.55, '#86cdfb'], [1, '#e6f6ff']], fog: ['#d4ecff', 200, 760], hemi: ['#f4fbff', '#8cc06a', 1.5], sun: ['#fff6e6', 2.7, [36, 66, 40]], amb: 0.27, noTown: true },
  'big-dawn':     { sky: [[0, '#3d5aa8'], [0.5, '#e89ab0'], [1, '#ffd3a1']], fog: ['#f0b9a8', 140, 560], hemi: ['#ffd9c8', '#6f6a8a', 1.25], sun: ['#ffb38a', 2.0, [-60, 24, 20]], amb: 0.3, noTown: true },
  'big-dusk':     { sky: [[0, '#3a3c8c'], [0.5, '#e0708a'], [1, '#ffb36b']], fog: ['#e89a7a', 140, 600], hemi: ['#ffd0b0', '#6a5a7a', 1.25], sun: ['#ffa868', 2.2, [-55, 20, 25]], amb: 0.28, noTown: true },
  'big-night':    { sky: [[0, '#060a22'], [0.6, '#141f52'], [1, '#26357a']], fog: ['#0f1838', 90, 460], hemi: ['#8fa2ff', '#252a44', 0.62], sun: ['#b8c4ff', 0.5, [20, 60, 30]], amb: 0.22, noTown: true },
  'big-in':       { sky: [[0, '#e9eef5'], [1, '#e9eef5']], fog: ['#e9eef5', 300, 900], hemi: ['#ffffff', '#c8ccd8', 1.55], sun: ['#fff6ea', 1.5, [10, 40, 30]], amb: 0.4, noTown: true },
  'tall':         { sky: [[0, '#2f8ff0'], [0.55, '#8fd0ff'], [1, '#eaf7ff']], fog: ['#d8eeff', 220, 820], hemi: ['#f6fbff', '#93c46c', 1.5], sun: ['#fff4e0', 2.7, [44, 70, 28]], amb: 0.27, noTown: true },
  'tall-dusk':    { sky: [[0, '#3b4fa8'], [0.45, '#f08a7e'], [1, '#ffc97a']], fog: ['#f2b08a', 160, 700], hemi: ['#ffd8b8', '#6f6a8a', 1.3], sun: ['#ffb070', 2.3, [-50, 22, 30]], amb: 0.3, noTown: true },
  'tall-in':      { sky: [[0, '#f3ead8'], [1, '#f3ead8']], fog: ['#f3ead8', 300, 900], hemi: ['#ffffff', '#d8c8b8', 1.6], sun: ['#fff6ea', 1.5, [16, 40, 30]], amb: 0.42, noTown: true },
  'tall-sky':     { sky: [[0, '#1560d8'], [0.6, '#6fb8ff'], [1, '#e8f6ff']], fog: ['#e8f4ff', 500, 1600], hemi: ['#ffffff', '#cfe2ff', 1.55], sun: ['#fff8e8', 2.6, [40, 60, 50]], amb: 0.32, noTown: true },
  'big-in-night': { sky: [[0, '#1a1626'], [1, '#1a1626']], fog: ['#1a1626', 300, 900], hemi: ['#ffd9a8', '#3a2a2a', 0.75], sun: ['#ffcf8a', 0.35, [10, 40, 30]], amb: 0.26, noTown: true },
  'studio':       { sky: [[0, '#0c1020'], [1, '#1a2140']], fog: ['#0c1020', 200, 900], hemi: ['#ffffff', '#3a4466', 1.25], sun: ['#ffffff', 2.0, [10, 30, 40]], amb: 0.3, noTown: true },
  'space':        { sky: [[0, '#000000'], [1, '#05040f']], fog: ['#000000', 900, 2000], hemi: ['#e6ecff', '#3a3550', 1.1], sun: ['#ffffff', 2.6, [50, 40, 30]], amb: 0.25, noTown: true },
  // Sunnyside: the story drives sky dome, fog and lights every frame (see story_sun.js)
  'sunside':      { sky: [[0, '#1f86ec'], [0.55, '#72c0ff'], [1, '#dff3ff']], fog: ['#d6eeff', 170, 640], hemi: ['#fffaf0', '#d9c48f', 1.5], sun: ['#fff6e0', 2.7, [40, 64, -30]], amb: 0.27, noTown: true },
  // Rexford: the story drives sky dome, fog and lights every frame (see story_dino.js)
  'rexford':      { sky: [[0, '#1f86ec'], [0.55, '#72c0ff'], [1, '#e2f6ff']], fog: ['#d6eeff', 190, 760], hemi: ['#fffaf0', '#a8c87a', 1.5], sun: ['#fff6e0', 2.7, [40, 64, 30]], amb: 0.27, noTown: true },
  // Snowbury on Christmas Eve: the story drives sky dome, fog and lights every frame (see story_float.js)
  // Fairweather: the story drives sky dome, fog, lights and seasons every frame (see story_storm.js)
  'fairweather':  { sky: [[0, '#2f93f2'], [0.6, '#8fd2ff'], [1, '#fff3d6']], fog: ['#dff0ff', 170, 720], hemi: ['#fffaf0', '#9ed08a', 1.5], sun: ['#fff2d6', 2.6, [40, 62, 30]], amb: 0.27, noTown: true },
  // Jingle Hill on Christmas Eve: the story drives sky dome, fog and lights every frame (see story_santa.js)
  'gulch':        { sky: [[0, '#18a8dc'], [0.55, '#7fd6ea'], [1, '#ffe6b8']], fog: ['#ffdfb4', 190, 820], hemi: ['#fff8ec', '#e8a868', 1.4], sun: ['#fff0d2', 2.7, [34, 54, 40]], amb: 0.27, noTown: true },
  // Honkville: the story drives sky dome, fog and lights every frame (see story_button.js)
  'honkville':    { sky: [[0, '#1f8ff0'], [0.55, '#86cffb'], [1, '#eaf8ff']], fog: ['#d8efff', 220, 900], hemi: ['#fbfdff', '#9ed07a', 1.45], sun: ['#fff3dc', 2.8, [38, 58, 40]], amb: 0.27, noTown: true },
  'keytown':      { sky: [[0, '#1f8ff0'], [0.55, '#86cffb'], [1, '#eaf8ff']], fog: ['#d8efff', 220, 900], hemi: ['#fbfdff', '#9ed07a', 1.45], sun: ['#fff3dc', 2.8, [38, 58, 40]], amb: 0.27, noTown: true },
  'reelwood':     { sky: [[0, '#1d8cff'], [0.55, '#7cc8ff'], [1, '#fff0d8']], fog: ['#d8eeff', 190, 800], hemi: ['#fffaf0', '#a8c890', 1.45], sun: ['#fff4dc', 2.6, [30, 56, 44]], amb: 0.27, noTown: true },
  'jinglehill':   { sky: [[0, '#070d30'], [0.55, '#1f2f78'], [1, '#5a5fae']], fog: ['#2c3672', 170, 760], hemi: ['#c2ccff', '#3c4270', 1.25], sun: ['#e0e8ff', 1.5, [-30, 52, 40]], amb: 0.3, noTown: true },
  'dozebury':     { sky: [[0, '#4f86d6'], [0.6, '#f2b880'], [1, '#ffd9a8']], fog: ['#f3c99a', 150, 650], hemi: ['#fff1dc', '#b8945a', 1.4], sun: ['#ffd8a0', 2.4, [-40, 30, 40]], amb: 0.27, noTown: true },
  'snowbury':     { sky: [[0, '#0b1033'], [0.55, '#2b3478'], [1, '#7a6ab0']], fog: ['#3a3f78', 160, 700], hemi: ['#c8d0ff', '#4a4a70', 1.25], sun: ['#dfe6ff', 1.6, [-30, 50, 40]], amb: 0.3, noTown: true },
};

class Engine {
  constructor(timeline, story = {}) {
    this.tl = timeline; this.W = W; this.H = H; this.FPS = FPS;
    this.glCanvas = document.createElement('canvas'); this.glCanvas.width = W; this.glCanvas.height = H;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.glCanvas, antialias: !HQ, preserveDrawingBuffer: true });
    if (HQ) { // softer, cleaner shadow edges: 9 samples instead of 5
      const C = THREE.ShaderChunk, a = C.shadowmap_pars_fragment, i = a.indexOf('shadow = (\n'), j = a.indexOf(') * 0.2;', i);
      if (i > 0 && j > i) C.shadowmap_pars_fragment = a.slice(0, i) + 'shadow = 0.0; for ( int si = 0; si < NPCF; si ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( si, NPCF, phi ) * radius, shadowCoord.z ) ); shadow /= float( NPCF );'.replace(/NPCF/g, params.get('pcf') || '9') + a.slice(j + 8); else console.log('shadow patch not applied');
      this.post = new Post(this.renderer, W, H, { ss: Number(params.get('ss') || 1.25), samples: Number(params.get('msaa') || 4) });
    }
    this.renderer.setSize(W, H, false); this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.NoToneMapping;
    this.out = document.getElementById('out'); this.ctx = this.out.getContext('2d');
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1200);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1.4); this.scene.add(this.hemi);
    this.amb = new THREE.AmbientLight('#ffffff', 0.2); this.scene.add(this.amb);
    this.sun = new THREE.DirectionalLight('#ffffff', 2.4); this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(HQ ? Number(params.get('sm') || 4096) : 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02; this.sun.shadow.radius = HQ ? 5 : 3;
    Object.assign(this.sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 260 });
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.points = []; for (let i = 0; i < 3; i++) { const p = new THREE.PointLight('#ffffff', 0, 40, 1.6); this.scene.add(p); this.points.push(p); }
    this.skyTex = {}; this.fog = new THREE.Fog('#ffffff', 100, 500); this.scene.fog = this.fog;
    // sets
    this.town = new Town(); this.scene.add(this.town.root);
    this.party = new PartyRoom(); this.party.root.position.set(0, 0, 600); this.scene.add(this.party.root);
    this.cocoa = cocoaStand(); this.cocoa.position.set(10.5, 0, -78); this.cocoa.rotation.y = -Math.PI / 2; this.town.root.add(this.cocoa);
    this.hall = townHall(); this.hall.position.set(0, 0, 75); this.hall.rotation.y = Math.PI; this.town.root.add(this.hall);
    this.bingo = bingoHall(); this.bingo.position.set(-21, 0, this.town.bingoZ); this.bingo.rotation.y = Math.PI / 2; this.town.root.add(this.bingo);
    // summer sun
    this.sunDisc = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), basic('#fff6c8', { fog: false })); this.sunDisc.position.set(120, 160, -320);
    const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(255,245,200,0.95)'); g.addColorStop(1, 'rgba(255,245,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), transparent: true, depthWrite: false, fog: false }));
    sg.scale.set(110, 110, 1); this.sunDisc.add(sg); this.scene.add(this.sunDisc); this.sunDisc.visible = false;
    // fx
    this.snow = new Snowfall(); this.scene.add(this.snow.points);
    this.puffs = new Puffs(this.scene);
    this.overlay = new Overlay(W, H);
    this.captions = new Captions(W, H, timeline.lines, story.captionStyle);
    this.dynamic = new THREE.Group(); this.scene.add(this.dynamic);
    this.Human = Human; this.Snowman = Snowman; this.A = A; this.SA = SA; this.mix = mix; this.SKINS = SKINS; this.THREE = THREE; this.rng = rng;
    this.lines = {}; for (const l of timeline.lines) this.lines[l.id] = l;
  }
  setEnv(name) {
    if (this.envName === name) return; this.envName = name;
    const e = ENVS[name];
    if (!this.skyTex[name]) this.skyTex[name] = gradientTex(e.sky);
    this.scene.background = this.skyTex[name];
    this.fog.color.set(e.fog[0]); this.fog.near = e.fog[1]; this.fog.far = e.fog[2];
    this.hemi.color.set(e.hemi[0]); this.hemi.groundColor.set(e.hemi[1]); this.hemi.intensity = e.hemi[2];
    this.sun.color.set(e.sun[0]); this.sun.intensity = e.sun[1]; this.sunDir = new THREE.Vector3(...e.sun[2]).normalize();
    this.amb.intensity = e.amb;
    const isTown = !e.noTown && name !== 'party';
    this.town.root.visible = isTown; this.party.root.visible = name === 'party';
    this.sunDisc.visible = name === 'summer-day';
    if (isTown) { this.town.setSeason(name.startsWith('summer') ? 'summer' : 'winter'); this.town.setTime(name.endsWith('night') ? 'night' : name.endsWith('dusk') ? 'dusk' : 'day'); }
  }
  focus(x, y, z) { // centre the shadow frustum near the action
    const c = new THREE.Vector3(x, y, z); this.sun.target.position.copy(c); this.sun.position.copy(c).addScaledVector(this.sunDir || new THREE.Vector3(0.5, 1, 0.3), 90);
    this.snowCenter = c;
  }
  // camera: pos/look arrays; optional fov, roll(deg), shake amount
  cam(pos, look, { fov = 50, roll = 0, shake = 0, t = 0 } = {}) {
    const c = this.camera; c.fov = fov; c.updateProjectionMatrix(); this.focusDist = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
    c.position.set(pos[0], pos[1], pos[2]);
    if (shake > 0) { const R = rng(Math.floor(t * 60) + 3); c.position.x += (R() - 0.5) * shake; c.position.y += (R() - 0.5) * shake; }
    c.up.set(0, 1, 0); c.lookAt(look[0], look[1], look[2]);
    if (roll) c.rotateZ(roll * Math.PI / 180);
  }
  // linear camera move between two keyframes with easing
  camMove(a, b, k, ease = (x) => x, opts = {}) {
    const e = ease(clamp(k));
    const p = a.pos.map((v, i) => lerp(v, b.pos[i], e)), l = a.look.map((v, i) => lerp(v, b.look[i], e));
    this.cam(p, l, Object.assign({ fov: lerp(a.fov ?? 50, b.fov ?? 50, e), roll: lerp(a.roll ?? 0, b.roll ?? 0, e) }, opts));
  }
  // orbit camera around a target: yaw deg (0 = camera on +z side looking -z), pitch deg (positive = above), dist
  orbit(target, yaw, pitch, dist, opts = {}) {
    const T = Array.isArray(target) ? new THREE.Vector3(...target) : target;
    const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    const pos = [T.x + Math.sin(y) * Math.cos(p) * dist, T.y + Math.sin(p) * dist, T.z + Math.cos(y) * Math.cos(p) * dist];
    const look = [T.x + (opts.lookOff?.[0] || 0), T.y + (opts.lookOff?.[1] || 0), T.z + (opts.lookOff?.[2] || 0)];
    this.cam(pos, look, opts);
  }
  headPos(ch, dy = 0) { ch.root.updateMatrixWorld(true); const v = new THREE.Vector3(); (ch.headMesh || ch.headBall).getWorldPosition(v); v.y += dy; return v; }
  mouthPos(ch, fwd = 0.7) { ch.root.updateMatrixWorld(true); const v = new THREE.Vector3(); const m = ch.headMesh || ch.headBall; m.getWorldPosition(v);
    const d = new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())); v.addScaledVector(d, fwd * ch.root.scale.x); v.y -= 0.12 * ch.root.scale.x; return v; }
  facing(ch) { ch.root.updateMatrixWorld(true); const m = ch.headMesh || ch.headBall; return new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())); }
  // lip flap while a line is being spoken
  talk(ch, id, t, base = 'neutral') { const l = this.lines[id];
    if (HQ && l && l.mouth && t >= l.start && t <= l.end) { // lip shapes come from the letters and the loudness of the voice (audio/fish.py), two frames each
      const k = 2 * Math.floor((t - l.start) * 12), a = l.mouth[k] || 'X', b = l.mouth[k + 1] || 'X', P = 'XSFEAOM'; const m = P.indexOf(a) > P.indexOf(b) ? a : b; ch.setExpr(base, m === 'X' ? '' : m); return; }
    if (l && t >= l.start && t <= l.end) { const k = Math.floor(t * 11) % 4; ch.setExpr(k === 1 || k === 3 ? 'talk2' : k === 2 ? 'talk1' : base); } else ch.setExpr(base); }
  // HQ look: less flat fill light, stronger sun, contact shading, soft far focus; a shot can tune it through E.look (ao, bloom, dof, sat, contrast, vig, exposure, hemi, sun, fog)
  draw() {
    if (!this.post) { this.renderer.render(this.scene, this.camera); return; }
    const o = this.look || {}, h = this.hemi.intensity, a = this.amb.intensity, s = this.sun.intensity, fn = this.fog.near, ff = this.fog.far;
    this.hemi.intensity = h * (o.hemi ?? 0.76); this.amb.intensity = a * (o.amb ?? 0.75); this.sun.intensity = s * (o.sun ?? 1.13); this.fog.near = fn * (o.fog ?? 1.2); this.fog.far = ff * (o.fog ?? 1.2);
    rimU.uRim.value.copy(this.hemi.color).multiplyScalar(0.34 * h).add(new THREE.Color().copy(this.sun.color).multiplyScalar(0.10 * s)).multiplyScalar(o.rim ?? 1);
    const D = this.focusDist || 20, q = Object.assign({}, o);
    if (q.dof === undefined) q.dof = { near: D * 1.7 + 2, far: D * 5 + 12, size: 0.0042 * clamp(15 / D, 0, 1) * clamp(this.camera.fov / 40, 0.4, 1.2) };
    q.time = this.now || 0; if (this.auras && this.auras.length) q.auras = this.auras; if (this.grays && this.grays.length) q.grays = this.grays;
    this.post.render(this.scene, this.camera, this.fog, q);
    this.hemi.intensity = h; this.amb.intensity = a; this.sun.intensity = s; this.fog.near = fn; this.fog.far = ff;
  }
  add(o) { this.dynamic.add(o.root || o); return o; }
  human(o, x = 0, z = 0, rotY = 0) { const h = new Human(o); h.place(x, 0, z, rotY); this.add(h); return h; }
  snowman(o, x = 0, z = 0, rotY = 0) { const s = new Snowman(o); s.place(x, 0, z, rotY); this.add(s);
    if (this.envName === 'party') { s.puddle.position.y = 0.235; s.puddle.material.color.set('#7cc4ff'); s.puddle.material.opacity = 0.72; s.puddle.material.emissive.set('#2f86d6'); s.puddle.material.emissiveIntensity = 0.22; } return s; }
  clearDynamic() { for (const c of [...this.dynamic.children]) this.dynamic.remove(c); this.puffs.clear(); this.points.forEach(p => p.intensity = 0); }
  line(id) { return this.lines[id]; }
  // breath puff helper: from a character's mouth, in facing dir
  breath(t0, pos, dir, opts = {}) { this.puffs.emit(Object.assign({ t0, pos: pos.clone ? pos.clone() : new THREE.Vector3(...pos), dir: dir.clone ? dir.clone() : new THREE.Vector3(...dir) }, opts)); }
  // husses: list of absolute times of 'huss' words in a line
  hussTimes(id) { const l = this.lines[id]; return l ? l.words.map(w => w.s) : []; }
}

let E = null, shots = [], cur = null;
async function init() {
  await document.fonts.load('700 80px "TikTok Sans"'); await document.fonts.load('900 80px "TikTok Sans"'); await document.fonts.load('900 80px "Rubik"', 'אבג');
  const timeline = await (await fetch(params.get('timeline'))).json();
  const story = await import(`./story_${params.get('story')}.js`);
  E = new Engine(timeline, story);
  shots = story.buildShots(E, timeline);
  // resolve shot start times: `at` = line id, optional '@k' word index, or number seconds
  const resolve = (at) => { if (typeof at === 'number') return at; const [id, wi] = String(at).split('@'); const l = E.line(id); if (!l) throw new Error('no line ' + id);
    if (wi === undefined) return l.start; if (wi === 'end') return l.end; return l.words[Math.min(Number(wi), l.words.length - 1)].s; };
  shots.forEach(s => { s.t0 = resolve(s.at) + (s.offset || 0); });
  shots.sort((a, b) => a.t0 - b.t0); shots[0].t0 = 0;
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : timeline.duration; s.dur = s.t1 - s.t0; s._start = s.t0; });
  window.__cues = (story.cues || []).map(c => Object.assign({}, c, { t: +(resolve(c.at) + (c.offset || 0)).toFixed(3) }));
  window.__info = { fps: FPS, duration: timeline.duration, frames: Math.ceil(timeline.duration * FPS), shots: shots.map(s => ({ name: s.name, t0: +s.t0.toFixed(2), dur: +s.dur.toFixed(2) })) };
  window.ready = true;
}
function renderAt(t) {
  let s = shots[0]; for (const sh of shots) if (t >= sh._start) s = sh;
  if (s !== cur) { if (cur && cur.leave) cur.leave(E, cur); E.clearDynamic(); E.party.setDoor(0); E.snowIntensity = 0; s.splat = false; s.enter && s.enter(E, s); cur = s; }
  E.overlay.reset(); E.look = Object.assign({}, s.look); E.auras = []; E.grays = []; E.snowIntensity = s.snow ?? E.snowIntensity ?? 0;
  s.update(E, t - s._start, t, s);
  E.puffs.update(t);
  E.snow.update(t, E.snowCenter || E.camera.position, E.snowIntensity);
  E.draw();
  const ctx = E.ctx; ctx.save();
  if (E.overlay.zoomPunch) { const z = 1 + E.overlay.zoomPunch; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); }
  ctx.drawImage(E.glCanvas, 0, 0); ctx.restore();
  E.overlay.draw(ctx, t);
  if (!s.noCaption) E.captions.draw(ctx, t);
}
window.renderFrame = (i, q = HQ ? 0.97 : 0.93) => { renderAt(i / FPS); return E.out.toDataURL('image/jpeg', q); };
window.renderTime = (t, q = HQ ? 0.97 : 0.93) => { renderAt(t); return E.out.toDataURL('image/jpeg', q); };
init().catch(e => { console.error('INIT FAIL', e.stack || e); window.initError = String(e.stack || e); });
