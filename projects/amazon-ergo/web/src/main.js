// AMAZON ERGO: ONE PROMPT -> THE FILE RUNS. A black studio with the launch page's stepped tiles as standing slabs. Each
// demo tile carries the article's exact prompt on its front (typed, with its real word count) and the REAL file Ergo
// wrote on its back (recorded from the page's own demo carousel), and flips on Liam's word. The page's own panels are
// lit by DOM-measured highlight rings. The CTA is the page's four ways to use Ergo, each with its own receipt.
// ?mode=reel (9:16) or ?mode=car&page=1..4 (1080x1350 carousel). seek(t) is pure: no clocks, no unseeded random.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import * as TX from './tex.js';

const V3 = THREE.Vector3;
const Q = new URLSearchParams(location.search);
const MODE = Q.get('mode') || 'reel', PAGE = +(Q.get('page') || 1);
const W = +(Q.get('w') || (MODE === 'car' ? 540 : 540)), H = +(Q.get('h') || (MODE === 'car' ? 675 : 960));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const eOut = (x) => 1 - Math.pow(1 - x, 4);
const eIn = (x) => x * x * x;
const eIO = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });
const imgTex = (im) => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };

async function main() {
  const J = async (u) => (await fetch(u)).json();
  const PG = await J('page.json');
  const TL = MODE === 'reel' ? await J('timeline.json') : null, B = TL ? TL.beats : {};
  const CT = MODE === 'car' ? (await J('car_timeline.json'))['p' + PAGE] : null, b = CT ? CT.b : {};   // the carousel page fitted to its English line
  const CAP = MODE === 'reel' ? await J('captions.json') : (await J('car_captions.json'))['p' + PAGE];
  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const IM = {}; for (const k of ['architecture', 'bedrock', 'stats', 'license', 'way_hf', 'way_tools', 'way_sagemaker', 'hero']) IM[k] = await loadImg(`img/${k}.jpg`);
  const chessIm = []; for (let i = 0; i < PG.counts.chess.n; i++) chessIm.push(await loadImg(`seq/chess/${String(i).padStart(4, '0')}.jpg`));
  const logo = await loadImg('brand/techpe-trek.jpg');

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050608'); scene.fog = new THREE.Fog('#050608', 14, 34);
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 200); scene.add(camera);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.25;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.5, 0.92); composer.addPass(bloom); composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uFlash: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uSeed, uFlash; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 c = vec2(0.5), d = vUv - c; vec3 col;
        if (uBlur < 0.002) col = texture2D(tDiffuse, vUv).rgb; else { col = vec3(0.0); for (int i = 0; i < 10; i++) col += texture2D(tDiffuse, c + d * (1.0 - uBlur * float(i) / 9.0)).rgb; col /= 10.0; }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.15); col *= 1.0 - smoothstep(0.45, 1.15, r) * 0.38;
        col = mix(col, vec3(1.0), uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.022; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- the studio: a reflective black floor, warm key, cool rim ----------
  const mirror = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: W, textureHeight: Math.round(H * 0.6), color: '#2a2a2e' }); mirror.rotation.x = -Math.PI / 2; scene.add(mirror);
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#060709', roughness: 0.55, metalness: 0.2, transparent: true, opacity: 0.86 })); sheen.rotation.x = -Math.PI / 2; sheen.position.y = 0.002; scene.add(sheen);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ color: TX.C.orange, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.004, 0.4); scene.add(pool);
  scene.add(new THREE.HemisphereLight('#a8b8ff', '#050506', 0.35));
  const keyL = new THREE.SpotLight('#ffd2ad', 60, 30, 0.55, 0.6, 1.5); keyL.position.set(-3.5, 7, 7); keyL.target.position.set(0, 1.5, 0); scene.add(keyL, keyL.target);
  const rimL = new THREE.DirectionalLight('#6f8cff', 1.4); rimL.position.set(4, 6, -8); scene.add(rimL);

  // ---------- lazy frame sequences ----------
  class Seq {
    constructor(dir, m) { Object.assign(this, { dir, ...m }); this.cache = new Map(); this.tex = TX.canvasTex(m.w, m.h, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, m.w, m.h); }); this.cur = -1; }
    load(i) { if (this.cache.has(i)) return this.cache.get(i); const p = loadImg(`${this.dir}/${String(i).padStart(4, '0')}.jpg`).then((im) => (this.cache.set(i, im), im)); this.cache.set(i, p); if (this.cache.size > 30) { const k = this.cache.keys().next().value; if (k !== i) this.cache.delete(k); } return p; }
    draw(i) { const im = this.cache.get(i); if (!im || im instanceof Promise || i === this.cur) return; this.cur = i; this.tex.userData.g.drawImage(im, 0, 0, this.w, this.h); this.tex.needsUpdate = true; }
  }
  const SQ = { blackhole: new Seq('seq/blackhole', PG.counts.blackhole), fourier: new Seq('seq/fourier', PG.counts.fourier) };
  const chessTex = TX.canvasTex(PG.counts.chess.w, PG.counts.chess.h); let chessCur = -1;
  const setChess = (i) => { if (i === chessCur) return; chessCur = i; chessTex.userData.g.drawImage(chessIm[i], 0, 0, PG.counts.chess.w, PG.counts.chess.h); chessTex.needsUpdate = true; };

  // ---------- tiles ----------
  const tiles = []; let HOLDT = 1e9;
  function tile({ w, h, border = '#1a1b20', front, back, spot = false, depth = 0.07 }) {
    const g = new THREE.Group(); scene.add(g); const spin = new THREE.Group(); g.add(spin);
    const mats = [];
    const body = new THREE.Mesh(new RoundedBoxGeometry(w + 0.1, h + 0.1, depth, 3, 0.035), new THREE.MeshStandardMaterial({ color: border, roughness: 0.35, metalness: 0.3, emissive: border, emissiveIntensity: 0.18, transparent: true })); spin.add(body); mats.push(body.material);
    const face = (map, z, ry) => { const m = new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true }); m.color.setScalar(0.88); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = z; p.rotation.y = ry; spin.add(p); mats.push(m); return p; };
    const fp = front ? face(front, depth / 2 + 0.002, 0) : null, bp = back ? face(back, -depth / 2 - 0.002, Math.PI) : null;
    let ov = null; if (spot) { ov = TX.canvasTex(spot.w, spot.h); const m = new THREE.MeshBasicMaterial({ map: ov, toneMapped: false, transparent: true, depthWrite: false }); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = depth / 2 + 0.004; spin.add(p); mats.push(m); }
    const T = { g, spin, body, fp, bp, ov, w, h, mats, keys: [], flips: [[-1e9, 0]], ph: tiles.length * 1.7 }; tiles.push(T); return T;
  }
  // slots: where a tile stands; s scales the tile, o is its opacity (the stepped grammar: front, then back-right smaller)
  const SL = MODE === 'reel' ? {
    FRONT: { p: new V3(0, 2.45, 0), s: 1, o: 1 }, BELOW: { p: new V3(0, -2.4, 1.2), s: 1, o: 0 },
    STEP1: { p: new V3(-1.08, 0.5, 0.9), s: 0.28, o: 1 }, STEP2: { p: new V3(-0.2, 0.5, 0.9), s: 0.28, o: 1 }, OFFB: { p: new V3(2.6, 1.2, -12), s: 0.2, o: 0 },   // older demos stand in a row on the floor
  } : {
    FRONT: { p: new V3(0, 2.05, 0), s: 1, o: 1 }, BELOW: { p: new V3(0, -2.4, 1.2), s: 1, o: 0 }, OFFB: { p: new V3(2.6, 1.2, -12), s: 0.2, o: 0 },
  };
  const at = (T, k) => T.keys.push(k);   // [t, slot, dur]
  function placeTile(T, t) {
    const ks = T.keys; let k = -1; for (let i = 0; i < ks.length; i++) if (t >= ks[i][0]) k = i;
    if (k < 0) { T.g.visible = false; return; }
    const [t1, s1, d = 0.5] = ks[k], A = SL[k ? ks[k - 1][1] : 'BELOW'] || (k ? ks[k - 1][1] : SL.BELOW), Bs = SL[s1] || s1, u = eIO(lin(t, t1, t1 + d));
    const sa = typeof A === 'object' && A.p ? A : SL.BELOW, sb = Bs;
    const p = sa.p.clone().lerp(sb.p, u), s = mix(sa.s, sb.s, u), o = mix(k ? sa.o : 0, sb.o, u);
    T.g.visible = o > 0.003; if (!T.g.visible) return;
    p.y += Math.sin(Math.min(t, HOLDT) * 0.7 + T.ph) * 0.02 * s; T.g.position.copy(p); T.g.scale.setScalar(s);
    T.mats.forEach((m) => { if (m.userData.o === undefined) m.userData.o = m.opacity; m.opacity = m.userData.o * o; });
    let a = T.flips[0][1], lift = 0; for (let i = 1; i < T.flips.length; i++) { const [ft, fa] = T.flips[i]; if (t < ft) break; const fu = eOut(lin(t, ft, ft + 0.42)); a = mix(T.flips[i - 1][1], fa, fu); lift = Math.sin(Math.PI * lin(t, ft, ft + 0.42)); }
    T.spin.rotation.y = a; T.spin.position.z = lift * 0.35; T.spin.rotation.x = -lift * 0.06;
  }

  // ---------- content ----------
  const promptTex = (k) => TX.canvasTex(1080, 1080);
  const PT = { chess: promptTex(), blackhole: promptTex(), fourier: promptTex() };
  const lastP = {};
  const typePrompt = (k, n, tag, caret) => { const key = `${n}|${tag}|${caret}`; if (lastP[k] === key) return; lastP[k] = key; TX.drawPrompt(PT[k], PG.prompts[k].text, n, PG.prompts[k].words, tag, caret); };
  const S = 3.0;
  const tChess = tile({ w: S, h: S, border: TX.C.orange, front: PT.chess, back: chessTex });
  const tBH = tile({ w: S, h: S, border: TX.C.olive, front: PT.blackhole, back: SQ.blackhole.tex });
  const tFour = tile({ w: S, h: S, border: TX.C.blue, front: PT.fourier, back: SQ.fourier.tex });
  const capTile = (name, w) => { const c = PG.captures[name], h = w * c.h / c.w; return { T: tile({ w, h, border: '#e9e6df', front: imgTex(IM[name]), spot: { w: c.w, h: c.h } }), c, name }; };
  const cArch = capTile('architecture', 3.0), cBed = capTile('bedrock', 2.45), cLic = capTile('license', 3.0), cStats = capTile('stats', 2.25);
  const tHero = tile({ w: 3.2, h: 1.8, border: '#111', front: imgTex(IM.hero) });
  const WAYS = [['Bedrock API', 'No servers. $1 / $3 per million tokens, 400+ tokens/s.', TX.C.orange, null],
    ['Hugging Face', 'Open weights on your own hardware: SGLang or vLLM.', TX.C.olive, IM.way_hf],
    ['In your coding tool', 'Claude Code, Codex, OpenCode, Kiro.', TX.C.blue, IM.way_tools],
    ['SageMaker', 'Fine-tune and host Ergo on AWS.', '#d9d4c7', IM.way_sagemaker]];
  const bedRec = (() => { const cv = document.createElement('canvas'), im = IM.bedrock, h = Math.round(im.width * 0.42); cv.width = im.width; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, im.width, h, 0, 0, im.width, h); return cv; })();
  WAYS[0][3] = bedRec;
  const ways = WAYS.map(([ti, sub, col, rec], k) => tile({ w: 1.58, h: 1.58, border: col, front: TX.wayTex(k + 1, ti, sub, col, rec) }));
  const cmtTex = TX.canvasTex(1200, 640, (g, w, h) => { g.fillStyle = TX.C.orange; g.fillRect(0, 0, w, h); g.fillStyle = TX.C.ink; g.textBaseline = 'alphabetic'; g.font = 'italic 900 96px Archivo'; g.fillText('Comment', 70, 170);
    g.font = 'italic 900 250px Archivo'; g.fillText('ERGO', 64, 430); g.font = '800 54px Archivo'; g.fillText('setup guide + links DM mein', 72, 560); });
  const tCmt = tile({ w: 3.0, h: 1.6, border: TX.C.orange, front: cmtTex, back: TX.canvasTex(8, 8, (g) => { g.fillStyle = '#111'; g.fillRect(0, 0, 8, 8); }) });
  const brandTex = TX.canvasTex(1200, 300, (g, w, h) => { g.drawImage(logo, 0, 20, 260, 260); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.font = 'italic 900 96px Archivo'; g.fillText('Tech pe Trek', 300, 140);
    g.fillStyle = 'rgba(235,238,245,0.8)'; g.font = '700 64px Archivo'; g.fillText('@techpetrek  ·  follow for daily AI', 304, 236); });
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: brandTex, toneMapped: false, transparent: true })); brand.material.color.setScalar(0.9); scene.add(brand);
  const pillMesh = (text, w, bg = 'rgba(7,8,11,0.88)', fg = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 900), new THREE.MeshBasicMaterial({ map: TX.pillTex(text, bg, fg), toneMapped: false, transparent: true, depthTest: false })); m.renderOrder = 10; scene.add(m); return m; };
  const srcDemo = pillMesh('▶ the actual file Ergo wrote', 1.45), srcPage = pillMesh('aboutamazon.com/amazon-ergo · 1 Dec 2026', 2.0), srcRuns = pillMesh('benchmarks: Amazon’s own runs', 1.6);
  [srcDemo, srcPage, srcRuns, brand].forEach((m) => m.layers.set(1)); camera.layers.enable(1);   // overlays: not in the floor's reflection

  // ---------- schedules ----------
  let camAt, captionsOn = true, spots = [], chessAt, promptAt = [], seqAt = [], extras = () => {}, DUR = 6, pillsAt;
  const camKeys = [];
  const camPose = (dist, ly = 2.35, lx = 0, side = 0) => ({ p: new V3(lx + side, ly + 0.05, dist), l: new V3(lx, ly, 0) });
  const boxWorld = (ct, key, slot = SL.FRONT) => { const b = ct.c.boxes[key], u = (b[0] + b[2] / 2) / ct.c.w - 0.5, v = 0.5 - (b[1] + b[3] / 2) / ct.c.h; return new V3(slot.p.x + u * ct.T.w * slot.s, slot.p.y + v * ct.T.h * slot.s, 0); };
  const GR = MODE === 'reel' ? [[-0.83, 3.05], [0.83, 3.05], [-0.83, 1.39], [0.83, 1.39]] : [[-0.83, 2.85], [0.83, 2.85], [-0.83, 1.19], [0.83, 1.19]];
  if (MODE === 'reel') {
    DUR = TL.duration; HOLDT = B.kw + 0.8;
    // hook: the game first (the proof), flip to its 31-word prompt, flip back to the game
    tChess.flips[0][1] = Math.PI; tChess.flips.push([B.prompt - 0.12, 2 * Math.PI], [B.chess - 0.1, 3 * Math.PI]);
    at(tChess, [-1, 'FRONT', 0.001]); at(tChess, [B.demos - 0.08, 'STEP1', 0.55]); at(tChess, [B.arch - 0.1, 'OFFB', 0.6]);
    chessAt = (t) => { if (t < B.prompt) return Math.min(3, Math.floor(t / 0.62)); return t < B.chess ? 3 : 4 + Math.min(5, Math.floor((t - B.chess - 0.25) / 0.32)); };
    promptAt.push(['chess', (t) => [Math.round(31 * eOut(lin(t, B.prompt + 0.08, B.n31 - 0.02))), t > B.n31 + 0.3 ? 'no human input' : '', t < B.chess - 0.1 && Math.floor(t * 4) % 2 === 0]]);
    at(tBH, [B.demos - 0.12, 'FRONT', 0.5]); at(tBH, [B.fourier - 0.28, 'STEP2', 0.55]); at(tBH, [B.arch - 0.1, 'OFFB', 0.6]); tBH.flips.push([B.blackhole - 0.08, Math.PI]);
    promptAt.push(['blackhole', (t) => [Math.round(24 * eOut(lin(t, B.demos - 0.05, B.blackhole - 0.15))), '', false]]);
    seqAt.push([SQ.blackhole, (t) => (t < B.blackhole - 0.1 ? 0 : Math.min(SQ.blackhole.n - 1, Math.floor((t - B.blackhole + 0.1) * 30)))]);
    at(tFour, [B.fourier - 0.3, 'FRONT', 0.42]); at(tFour, [B.arch - 0.1, 'OFFB', 0.6]); tFour.flips.push([B.fourier + 0.06, Math.PI]);
    promptAt.push(['fourier', (t) => [Math.round(42 * eOut(lin(t, B.fourier - 0.3, B.fourier))), '', false]]);
    seqAt.push([SQ.fourier, (t) => (t < B.fourier ? 30 : Math.min(SQ.fourier.n - 1, 30 + Math.floor((t - B.fourier) * 30)))]);
    // the page's own panels
    at(cArch.T, [B.arch - 0.1, 'FRONT', 0.5]); at(cArch.T, [B.bedrock - 0.18, 'OFFB', 0.55]);
    at(cBed.T, [B.bedrock - 0.18, 'FRONT', 0.5]); at(cBed.T, [B.free - 0.18, 'OFFB', 0.55]);
    at(cLic.T, [B.free - 0.18, 'FRONT', 0.5]); at(cLic.T, [B.seven - 0.18, 'OFFB', 0.55]);
    at(cStats.T, [B.seven - 0.18, 'FRONT', 0.5]); at(cStats.T, [B.cta - 0.12, 'OFFB', 0.6]);
    spots = [[cArch, [[B.trillion - 0.06, '1.1T'], [B.n55 - 0.06, '55B']]], [cBed, [[B.n400 - 0.06, '400+'], [B.dollar - 0.06, '$1']]],
             [cLic, [[B.free - 0.02, 'free of charge'], [B.commercial - 0.04, 'build it into commercial products']]], [cStats, [[B.seven + 0.5, '74.2%'], [B.one - 0.06, '#1 U.S. open-weights']]]];
    // CTA: the four ways (2x2), each lights on its word; then the comment card + brand
    GR.forEach(([x, y], k) => { SL['G' + k] = { p: new V3(x, y, 0), s: 1, o: 1 }; SL['GB' + k] = { p: new V3(x * 1.25, y * 0.75 + 1.9, -4.5), s: 0.7, o: 0.55 }; at(ways[k], [B.four - 0.06 + k * 0.07, 'G' + k, 0.45]); at(ways[k], [B.setup - 0.1, 'GB' + k, 0.55]); });
    SL.CMT = { p: new V3(0, 2.75, 0.6), s: 1, o: 1 }; at(tCmt, [B.setup - 0.06, 'CMT', 0.45]); tCmt.flips[0][1] = Math.PI; tCmt.flips.push([B.comment - 0.14, 2 * Math.PI]);
    const WT = [B.w_bedrock, B.w_hf, B.w_tools, B.w_sage];
    extras = (t) => { ways.forEach((T, k) => { const on = t >= WT[k] - 0.06 && t < B.setup, cur = on && (k === 3 || t < WT[k + 1] - 0.06), pop = Math.sin(Math.PI * lin(t, WT[k] - 0.06, WT[k] + 0.3));
        if (t < B.setup) { T.g.scale.multiplyScalar(1 + 0.06 * pop + (cur ? 0.03 : 0)); T.body.material.emissiveIntensity = cur ? 0.9 : on ? 0.3 : 0.12; T.mats.forEach((m) => { m.opacity *= t >= WT[0] - 0.06 && !on ? 0.55 : 1; }); T.g.position.z += cur ? 0.25 : 0; } });
      const ku = Math.sin(Math.PI * lin(t, B.kw - 0.04, B.kw + 0.3)); if (t > B.kw - 0.04) tCmt.g.scale.multiplyScalar(1 + 0.05 * ku);
      const bu = eOut(lin(t, B.kw + 0.1, B.kw + 0.5)); brand.visible = bu > 0.01; brand.position.set(0, mix(0.7, 1.2, bu), 0.8); brand.material.opacity = bu; };
    pillsAt = (t) => [[srcDemo, t < B.arch - 0.15 && (t > B.chess + 0.3 || t < B.prompt - 0.15 || (t > B.blackhole && t < B.arch)), new V3(0.92, 0.5, 0.95)],
      [srcPage, t > B.arch + 0.3 && t < B.cta - 0.15, new V3(0, 0.55, 0.95)], [srcRuns, t > B.seven + 0.2 && t < B.cta - 0.15, new V3(0, 0.25, 0.95)]];
    // the shot list: every cut lands on Liam's word; inside a shot the camera drifts slowly (a hard cut = two keys 1 ms apart)
    const shot = (t0, t1, a, b) => camKeys.push([t0, a], [t1 - 0.001, b]);
    const close = (ct, key, d = 5.4) => { const p = boxWorld(ct, key); return [{ p: new V3(p.x * 0.6, p.y + 0.06, d), l: p }, { p: new V3(p.x * 0.6 + 0.1, p.y + 0.06, d - 0.35), l: p }]; };
    const C = (ct, key, t0, t1, d) => { const [a, b] = close(ct, key, d); shot(t0, t1, a, b); };
    const near = (x, y, d, dx = 0) => [{ p: new V3(x + dx, y + 0.05, d), l: new V3(x, y, 0) }, { p: new V3(x + dx * 0.4, y + 0.05, d - 0.4), l: new V3(x, y, 0) }];
    shot(0, B.n31, camPose(9.2), camPose(8.6));
    shot(B.n31, B.chess - 0.1, { p: new V3(-0.15, 1.75, 6.4), l: new V3(0.05, 1.65, 0) }, { p: new V3(0, 1.75, 6.1), l: new V3(0.05, 1.65, 0) });   // "31 words · no human input"
    shot(B.chess - 0.1, B.demos - 0.1, camPose(8.9, 2.35, 0, -0.6), camPose(8.6, 2.35, 0, -0.25));
    shot(B.demos - 0.1, B.blackhole + 0.35, camPose(8.5, 2.35, 0, 0.6), camPose(8.3, 2.35, 0, 0.35));
    shot(B.blackhole + 0.35, B.fourier - 0.3, ...near(-0.25, 2.5, 6.0, 0.3));                                                     // into the bent light
    shot(B.fourier - 0.3, B.arch - 0.1, ...near(0, 2.45, 6.6, -0.3));
    shot(B.arch - 0.1, B.trillion + 0.2, camPose(8.8), camPose(8.4));
    C(cArch, '1.1T', B.trillion + 0.2, B.n55 - 0.05); C(cArch, '55B', B.n55 - 0.05, B.bedrock - 0.18);
    shot(B.bedrock - 0.18, B.n400 - 0.04, camPose(8.7), camPose(8.3));
    C(cBed, '400+', B.n400 - 0.04, B.dollar - 0.04); C(cBed, '$1', B.dollar - 0.04, B.free - 0.18);
    shot(B.free - 0.18, B.commercial, camPose(8.0), camPose(7.6));
    C(cLic, 'build it into commercial products', B.commercial, B.seven - 0.18, 5.8);
    shot(B.seven - 0.18, B.one - 0.06, camPose(8.9), camPose(7.9));
    C(cStats, '#1 U.S. open-weights', B.one - 0.06, B.cta - 0.1, 5.0);
    shot(B.cta - 0.1, B.w_bedrock - 0.06, camPose(9.1, 2.2), camPose(8.7, 2.2));
    const WTc = [B.w_bedrock, B.w_hf, B.w_tools, B.w_sage, B.setup];
    GR.forEach(([x, y], k) => shot(WTc[k] - 0.06, WTc[k + 1] - (k < 3 ? 0.06 : 0.1), ...near(x, y, 4.5, k % 2 ? -0.25 : 0.25)));   // contiguous: no camera sweep between shots                  // each way, close enough to read its receipt
    shot(B.setup - 0.1, B.comment - 0.14, camPose(8.9, 2.3), camPose(8.6, 2.3));
    shot(B.comment - 0.14, B.kw + 0.7, { p: new V3(0, 2.15, 8.7), l: new V3(0, 2.1, 0) }, { p: new V3(0, 2.15, 8.15), l: new V3(0, 2.1, 0) }); camKeys.push([DUR + 1, { p: new V3(0, 2.15, 8.15), l: new V3(0, 2.1, 0) }]);   // then a resolved hold
  } else {
    // ---------- carousel pages (1080x1350), 6 s each ----------
    DUR = CT.dur;
    const head = (a, b) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3 * 300 / 1200), new THREE.MeshBasicMaterial({ map: TX.textTex([[a, 'italic 900 112px Archivo', '#ffffff'], [b, '700 52px Archivo', 'rgba(235,238,245,0.78)', 1.5]], 1200, 300), toneMapped: false, transparent: true, depthTest: false })); m.renderOrder = 12; m.layers.set(1); scene.add(m); m.material.color.setScalar(0.94); return m; };
    const hd = PAGE === 1 ? head('31 words → a full chess game', 'Amazon Ergo · open weights · no human input') : PAGE === 2 ? head('The numbers', 'from Amazon’s launch page, 1 Dec 2026') : PAGE === 3 ? head('4 ways to use it', 'pick the one that fits you') : head('Follow for daily AI drops', 'save · share · comment ERGO');
    const hy = 4.25; if (PAGE < 4) brand.visible = false; extras = (t) => { const u = eOut(lin(t, 0.05, 0.45)); hd.position.set(-0.05, hy + (1 - u) * 0.2, 0.3); hd.material.opacity = u; hd.scale.setScalar(mix(1.08, 1, u)); };
    SL.FRONT = { p: new V3(0, 1.95, 0), s: 1, o: 1 };
    if (PAGE === 1) {
      tChess.flips[0][1] = Math.PI; tChess.flips.push([b.prompt - 0.12, 2 * Math.PI], [b.chess - 0.1, 3 * Math.PI]); at(tChess, [-1, 'FRONT', 0.001]);
      chessAt = (t) => (t < b.prompt ? Math.min(3, Math.floor(t / 0.62)) : t < b.chess ? 3 : 4 + Math.min(5, Math.floor((t - b.chess - 0.25) / 0.38)));
      promptAt.push(['chess', (t) => [Math.round(31 * eOut(lin(t, b.prompt + 0.08, b.n31 - 0.02))), t > b.no - 0.05 ? 'no human input' : '', t < b.chess - 0.1 && Math.floor(t * 4) % 2 === 0]]);
      pillsAt = (t) => [[srcDemo, t > b.chess + 0.3 || t < b.prompt - 0.15, new V3(0, 0.3, 0.5)]];
    } else if (PAGE === 2) {
      const SEQ2 = [[cArch, '1.1T', 0.0, b.trillion], [cBed, '400+', b.over - 0.15, b.hundred], [cLic, 'free of charge', b.free - 0.15, b.free + 0.25], [cStats, '#1 U.S. open-weights', b.and - 0.15, b.number]];
      SL.FRONT2 = { p: new V3(0, 2.0, 0), s: 1, o: 1 };
      SEQ2.forEach(([ct, key, t0], k) => { at(ct.T, [t0 - 0.02, 'FRONT2', 0.35]); if (k < 3) at(ct.T, [SEQ2[k + 1][2] - 0.02, 'OFFB', 0.35]); });
      spots = SEQ2.map(([ct, key, t0, ts]) => [ct, [[ts - 0.04, key]]]);
      pillsAt = (t) => [[srcRuns, t > b.and, new V3(0, 0.12, 0.6)], [srcPage, t < b.and - 0.15, new V3(0, 0.12, 0.6)]];
    } else if (PAGE === 3) {
      GR.forEach(([x, y], k) => { SL['G' + k] = { p: new V3(x, y, 0), s: 1, o: 1 }; at(ways[k], [b.four - 0.05 + k * 0.08, 'G' + k, 0.45]); });
      const WT = [b.bedrock, b.open, b.claude, b.sage].map((x) => x - 0.05);
      const ex0 = extras; extras = (t) => { ex0(t); ways.forEach((T, k) => { const cur = t >= WT[k] && (k === 3 || t < WT[k + 1]); T.body.material.emissiveIntensity = cur ? 0.9 : 0.15; T.g.position.z += cur ? 0.22 : 0; T.g.scale.multiplyScalar(1 + 0.05 * Math.sin(Math.PI * lin(t, WT[k], WT[k] + 0.3))); }); };
      pillsAt = () => [];
    } else {
      SL.CMT = { p: new V3(0, 2.75, 0.4), s: 1, o: 1 }; at(tCmt, [b.comment - 0.32, 'CMT', 0.4]); tCmt.flips[0][1] = Math.PI; tCmt.flips.push([b.comment - 0.12, 2 * Math.PI]);
      const PR = [b.follow + 0.3, b.daily, b.ai, b.drops];
      const btns = ['＋ Follow', '♥ Like', '➤ Share', '⬇ Save'].map((s, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45 * 160 / 900), new THREE.MeshBasicMaterial({ map: TX.pillTex(s, '#ffffff', TX.C.ink), toneMapped: false, transparent: true })); scene.add(m); m.layers.set(1); return { m, on: TX.pillTex(s.replace('＋ Follow', '✓ Following').replace('♥ Like', '♥ Liked').replace('➤ Share', '✓ Shared').replace('⬇ Save', '✓ Saved'), k === 1 ? '#ff3b5c' : TX.C.orange, k === 1 ? '#fff' : TX.C.ink), off: null }; });
      btns.forEach((b) => (b.off = b.m.material.map));
      const ex0 = extras; extras = (t) => { ex0(t); const bu = eOut(lin(t, b.follow - 0.1, b.follow + 0.3)); brand.visible = bu > 0.01; brand.position.set(0, 1.5, 0.6); brand.material.opacity = bu;
        const ku = Math.sin(Math.PI * lin(t, b.ergo - 0.04, b.ergo + 0.3)); if (t > b.ergo - 0.04) tCmt.g.scale.multiplyScalar(1 + 0.05 * ku);
        btns.forEach((b, k) => { const x = (k % 2 ? 0.78 : -0.78), y = 0.55 - Math.floor(k / 2) * 0.32, u = eOut(lin(t, CT.b.follow + k * 0.08, CT.b.follow + 0.3 + k * 0.08)), pt = PR[k];   // CT.b: the loop variable b is the button
          b.m.visible = u > 0.01; b.m.position.set(x, y + 0.3, 0.6); b.m.material.opacity = u; b.m.material.map = t >= pt ? b.on : b.off; b.m.scale.setScalar(mix(1.4, 1, u) * (t >= pt && t < pt + 0.1 ? 0.9 : 1)); }); };
      pillsAt = () => [];
    }
    if (PAGE === 2) camKeys.push([0, camPose(7.3, 2.35)], [DUR + 1, camPose(7.0, 2.35)]); else camKeys.push([0, camPose(9.0, 2.3)], [DUR + 1, camPose(8.6, 2.3)]);
  }
  camAt = (t) => { let k = 0; while (k < camKeys.length - 2 && t > camKeys[k + 1][0]) k++; const [t0, a] = camKeys[k], [t1, b] = camKeys[k + 1], u = eIO(lin(t, t0, t1));
    const q = { p: a.p.clone().lerp(b.p, u), l: a.l.clone().lerp(b.l, u) }; const live = MODE === 'reel' ? 1 - lin(t, B.kw + 0.4, B.kw + 0.9) : 1 - lin(t, DUR - 0.9, DUR - 0.5);
    q.p.x += Math.sin(t * 0.5) * 0.08 * live; q.p.y += Math.cos(t * 0.4) * 0.05 * live; return q; };
  const CUTS = camKeys.filter((k, i) => i && k[0] - camKeys[i - 1][0] < 0.01).map((k) => k[0]);
  const speedAt = (t) => (CUTS.some((c) => Math.abs(c - t) < 0.02) ? 0 : camAt(t + 1 / 120).p.distanceTo(camAt(t - 1 / 120).p) * 60);
  window.EVENTS = { cuts: CUTS, flips: tiles.flatMap((T) => T.flips.slice(1).map((f) => f[0])), spots: spots.flatMap(([, s]) => s.map((x) => x[0])), beats: B, duration: DUR };

  // ---------- captions ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * (MODE === 'car' ? 0.875 : 0.085))}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * (MODE === 'car' ? 0.034 : 0.037))}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const captions = (t) => { if (!captionsOn) return; let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(7,8,11,0.9)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0'; sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`;
      const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05; sp.style.color = on ? TX.C.ink : w.key ? TX.C.orange : '#fff'; sp.style.background = on ? TX.C.orange : 'rgba(7,8,11,0.9)'; }); };

  // ---------- seek ----------
  const plan = (t) => seqAt.map(([s, f]) => [s, f(t)]).filter(([s]) => (s === SQ.blackhole ? tBH : tFour).keys.some((k) => t >= k[0]));
  function update(t) {
    const cp = camAt(t); camera.position.copy(cp.p); camera.lookAt(cp.l); camera.updateMatrixWorld(true);
    const spd = speedAt(t); lens.uniforms.uBlur.value = clamp((spd - 4) / 20, 0, 1) * 0.05; const HOLD = MODE === 'reel' ? B.kw + 0.8 : DUR - 0.9; lens.uniforms.uSeed.value = (t > HOLD ? 0 : Math.round(t * 60) % 97) * 13.7;
    lens.uniforms.uFlash.value = MODE === 'reel' && tiles.some((T) => T.flips.slice(1).some((f) => t >= f[0] + 0.12 && t < f[0] + 0.3)) ? 0.04 : 0;
    if (chessAt) setChess(chessAt(t));
    for (const [k, f] of promptAt) { const [n, tag, car] = f(t); typePrompt(k, n, tag, car); }
    tiles.forEach((T) => placeTile(T, t));
    for (const [ct, list] of spots) { let cur = null, t0 = 0; for (const [st, key] of list) if (t >= st) { cur = key; t0 = st; }
      const u = cur ? eOut(lin(t, t0, t0 + 0.4)) : 0, key = `${cur}|${Math.round(u * 60)}`; if (ct.T.ov.userData.k !== key) { TX.drawSpot(ct.T.ov, cur && ct.c.boxes[cur], u, u); ct.T.ov.userData.k = key; } }
    if (pillsAt) { [srcDemo, srcPage, srcRuns].forEach((m) => (m.visible = false)); for (const [m, on, pos] of pillsAt(t)) { m.visible = on; m.position.copy(pos); m.material.opacity = on ? 1 : 0; } }
    extras(t);
    pool.material.opacity = 0.03 + 0.015 * Math.sin(Math.min(t, HOLD) * 1.3);
    captions(t);
  }
  window.seek = async (t) => { const need = plan(t); await Promise.all(need.map(([s, i]) => s.load(i))); need.forEach(([s, i]) => s.draw(i)); update(t); composer.render(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  const up = new Set(); scene.traverse((o) => { [].concat(o.material || []).forEach((m) => m.map && up.add(m.map)); }); up.forEach((t) => renderer.initTexture(t));   // Chrome drops unused 2D canvases in long captures
  window.META = { duration: DUR, fps: 60, W, H, mode: MODE, page: PAGE };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
