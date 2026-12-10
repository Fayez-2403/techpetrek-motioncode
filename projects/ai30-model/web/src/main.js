// ONE MODEL, 30 LECTURES. A transformer tower at night, built floor by floor on Liam's words: neurons, tokens, attention,
// the GPT block, training, using LLMs, agents, the big picture. Every lecture is its own real footage (its 4 s window at
// YouTube's "Most replayed" peak, 1.0x) on a screen that flies in, holds while it is named, and docks into the floor it
// teaches, where it keeps playing. The hook is a flash-forward of the finished tower, rewound to the empty plinth.
// seek(t) is pure: no clocks, no unseeded random; JPEG sequences load lazily and are awaited per seek.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './tex.js';

const V3 = THREE.Vector3;
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const eOut = (x) => 1 - Math.pow(1 - x, 4);
const eIn = (x) => x * x * x;
const eIO = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
const backOut = (x) => { const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });
const FH = 2.5, TW = 3.4, TD = 3.4, BASE = 0.8, NF = 8, FB = FH - 0.3;   // floor pitch, tower footprint, plinth, box height
const fy = (i) => BASE + i * FH + FH / 2, TOP = BASE + NF * FH;
const HERO_D = 2.2, HERO_W = 0.94, TILE_W = 0.74;

async function main() {
  const J = async (u) => (await fetch(u)).json();
  const TL = await J('timeline.json'), B = TL.beats, DOCK = Object.fromEntries(Object.entries(TL.dock).map(([k, v]) => [+k, v]));
  const LEC = await J('lectures.json'), TOK = await J('tokens.json'), counts = await J('seq/counts.json'), CAP = await J('captions.json');
  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Fredoka', 'fonts/Fredoka-VF.ttf', '300 700']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const byN = Object.fromEntries(LEC.lectures.map((r) => [r.n, r]));
  const thumbs = {}; for (const id of byN[1].thumbs) thumbs[id] = await loadImg(`thumbs/${id}.jpg`);
  const logo = await loadImg('brand/techpe-trek.jpg');
  const R = TX.rng(42);

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#070b17', 0.012);
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 900); scene.add(camera);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.22;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.42, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uCA: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uFlash: { value: 0 }, uRew: { value: 0 }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uCA, uSeed, uFlash, uRew, uT; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 uv = vUv;
        if (uRew > 0.001) { float fr = floor(uT * 30.0); uv.x += (hash(vec2(floor(uv.y * 220.0), fr)) - 0.5) * 0.008 * uRew + step(0.86, hash(vec2(floor(uv.y * 40.0), fr + 3.0))) * 0.03 * uRew; }
        vec2 c = vec2(0.5), d = uv - c; vec3 col; float ca = uCA + uRew * 0.012;
        if (uBlur < 0.002 && ca < 0.0005) col = texture2D(tDiffuse, uv).rgb;
        else { col = vec3(0.0); for (int i = 0; i < 10; i++) { float s = 1.0 - uBlur * float(i) / 9.0; col.r += texture2D(tDiffuse, c + d * s * (1.0 + ca)).r; col.g += texture2D(tDiffuse, c + d * s).g; col.b += texture2D(tDiffuse, c + d * s * (1.0 - ca)).b; } col /= 10.0; }
        if (uRew > 0.001) { col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))) * vec3(1.05, 0.98, 1.1), 0.3 * uRew); col *= 1.0 - 0.16 * uRew * step(0.5, fract(vUv.y * uRes.y * 0.25)); }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.15); col *= 1.0 - smoothstep(0.42, 1.12, r) * 0.42;
        col = mix(col, vec3(1.0), uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.026; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- lazy frame sequences (awaited per seek) ----------
  class Seq {
    constructor(dir, m) { Object.assign(this, { dir, ...m }); this.cache = new Map(); this.tex = TX.canvasTex(m.w, m.h, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, m.w, m.h); }); this.cur = -1; }
    idx(t0, t) { return ((Math.floor(Math.max(0, t - t0) * this.fps) % this.n) + this.n) % this.n; }
    load(i) { if (this.cache.has(i)) return this.cache.get(i); const p = loadImg(`${this.dir}/${String(i).padStart(4, '0')}.jpg`).then((im) => (this.cache.set(i, im), im)); this.cache.set(i, p); if (this.cache.size > 8) { const k = this.cache.keys().next().value; if (k !== i) this.cache.delete(k); } return p; }   // cache 8, not 30: 29 clips x 30 decoded 1120-px frames grew the page file by GBs at 1080
    draw(i) { const im = this.cache.get(i); if (!im || im instanceof Promise || i === this.cur) return; this.cur = i; this.tex.userData.g.drawImage(im, 0, 0, this.w, this.h); this.tex.needsUpdate = true; }
  }
  const SB = {}, ST = {};
  for (const [k, m] of Object.entries(counts)) { SB[+k.slice(1)] = new Seq(`seq/${k}`, m.big); ST[+k.slice(1)] = new Seq(`tile/${k}`, m.tile); }
  const pl01 = TX.playlistTex(byN[1], thumbs);

  // ---------- the world: night sky, glossy ground with a faint weight grid, a distant city, dust ----------
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ float y = vP.y; vec3 top = vec3(0.012, 0.018, 0.045), hor = vec3(0.07, 0.075, 0.16), low = vec3(0.01, 0.012, 0.025);
        vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y * 1.6, 0.0, 1.0), 0.6)) : mix(hor * 0.7, low, clamp(-y * 4.0, 0.0, 1.0));
        c += vec3(0.16, 0.09, 0.22) * exp(-abs(y - 0.02) * 9.0) * 0.5;
        vec3 q = floor(vP * 420.0); float s = step(0.9975, hash(q)) * smoothstep(0.05, 0.4, y); c += vec3(0.8, 0.85, 1.0) * s * 0.7;
        gl_FragColor = vec4(c, 1.0); }` });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyMat));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ color: '#080b14', roughness: 0.32, metalness: 0.55 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const gridMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; float line(float x){ float d = abs(fract(x - 0.5) - 0.5) / fwidth(x); return 1.0 - clamp(d, 0.0, 1.0); }
      void main(){ float g = max(line(vW.x / 1.7), line(vW.z / 1.7)) * 0.5 + max(line(vW.x / 8.5), line(vW.z / 8.5)) * 0.5; float f = exp(-length(vW.xz) / 26.0);
        gl_FragColor = vec4(vec3(0.35, 0.48, 0.95), g * f * 0.32); }` });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), gridMat); grid.rotation.x = -Math.PI / 2; grid.position.y = 0.004; scene.add(grid);
  const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#0a0d16', emissive: '#ffffff', emissiveMap: TX.cityTex(), emissiveIntensity: 0.55, roughness: 0.8 }), 110);
  { const d = new THREE.Object3D(); let k = 0; while (k < 110) { const a = R() * Math.PI * 2, rr = 26 + R() * 80, x = Math.sin(a) * rr, z = Math.cos(a) * rr - 20; if (z > 8 && Math.abs(x) < 30) continue;
      const w = 2 + R() * 5, h = 5 + R() * 28; d.position.set(x, h / 2, z); d.scale.set(w, h, 2 + R() * 5); d.rotation.y = R() * 0.6; d.updateMatrix(); city.setMatrixAt(k++, d.matrix); } }
  scene.add(city);
  const DN = 700, dpos = new Float32Array(DN * 3), dph = new Float32Array(DN);
  for (let i = 0; i < DN; i++) { dpos.set([(R() - 0.5) * 22, R() * 26, (R() - 0.5) * 18], i * 3); dph[i] = R() * 6.28; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3)); dg.setAttribute('ph', new THREE.BufferAttribute(dph, 1));
  const dustMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uS: { value: H / 960 } },
    vertexShader: `attribute float ph; uniform float uT, uS; varying float vA; void main(){ vec3 p = position + vec3(sin(uT * 0.21 + ph) * 0.6, sin(uT * 0.13 + ph * 2.0) * 0.8 + uT * 0.05, cos(uT * 0.17 + ph) * 0.6);
      p.y = mod(p.y, 26.0); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uS * 34.0 / -mv.z; vA = 0.25 + 0.25 * sin(ph * 3.0 + uT); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 0.86, 0.7, vA * smoothstep(0.5, 0.0, d)); }' });
  scene.add(new THREE.Points(dg, dustMat));
  const hemi = new THREE.HemisphereLight('#8aa4ff', '#06070c', 0.5); scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffd7a8', 1.4); key.position.set(7, 16, 12); scene.add(key);
  const rim = new THREE.DirectionalLight('#5a7cff', 1.6); rim.position.set(-9, 12, -12); scene.add(rim);

  // ---------- plinth + the hours odometer ----------
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(TW + 1.4, BASE, TD + 1.4, 3, 0.08), new THREE.MeshStandardMaterial({ color: '#10141f', roughness: 0.4, metalness: 0.7 })); plinth.position.y = BASE / 2; scene.add(plinth);
  const odoTex = TX.canvasTex(1200, 300); const odo = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.675), new THREE.MeshBasicMaterial({ map: odoTex, transparent: true, toneMapped: false }));
  odo.position.set(0, BASE / 2, (TD + 1.4) / 2 + 0.012); scene.add(odo);
  const drawOdo = (v) => { const { g, cv } = odoTex.userData, w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = 'italic 900 200px Archivo';
    const s = v.toFixed(1); g.textAlign = 'right'; g.fillText(s, 760, h / 2 + 10); g.textAlign = 'left'; g.fillStyle = TX.C.lime; g.font = 'italic 900 120px Archivo'; g.fillText('h', 790, h / 2 + 24);
    g.fillStyle = 'rgba(230,236,255,0.75)'; g.font = '700 46px Archivo'; g.fillText('of lectures', 880, h / 2 + 26); odoTex.needsUpdate = true; };

  // ---------- floors ----------
  const F = ['f_neurons', 'f_tokens', 'f_attention', 'f_gpt', 'f_training', 'f_chat', 'f_agents', 'f_vision'].map((k) => B[k]);
  const T0 = F[0], T1 = B.flex;
  const floorOf = {}; LEC.floors.forEach((f, i) => f.lectures.forEach((n, j) => (floorOf[n] = [i, j])));
  const glassBase = new THREE.MeshStandardMaterial({ color: '#0e1a38', transparent: true, opacity: 0.3, roughness: 0.06, metalness: 0.2, depthWrite: false });
  const slabMat = new THREE.MeshStandardMaterial({ color: '#141927', roughness: 0.35, metalness: 0.75 });
  const floors = LEC.floors.map((f, i) => {
    const g = new THREE.Group(); scene.add(g);
    const box = new THREE.Mesh(new THREE.BoxGeometry(TW, FB, TD), glassBase.clone()); box.renderOrder = 1; g.add(box);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: TX.C.warm, transparent: true, toneMapped: false })); g.add(edges);
    const slab = new THREE.Mesh(new RoundedBoxGeometry(TW + 0.36, 0.16, TD + 0.36, 2, 0.04), slabMat.clone()); slab.material.transparent = true; slab.position.y = -FB / 2 - 0.08; g.add(slab);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(TW + 0.36, 0.035, 0.02), new THREE.MeshBasicMaterial({ color: TX.C.warm, transparent: true, toneMapped: false })); strip.position.set(0, slab.position.y, (TD + 0.36) / 2 + 0.006); g.add(strip);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05 * 190 / 1024), new THREE.MeshBasicMaterial({ map: TX.signTex(f.label), transparent: true, toneMapped: false })); sign.position.set(-TW / 2 + 0.66, FB / 2 - 0.17, TD / 2 + 0.02); sign.material.color.setScalar(0.85); g.add(sign);
    const light = new THREE.PointLight('#ffcf9a', 0, 6, 2); light.position.set(0, 0.3, 0.4); g.add(light);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 64), new THREE.MeshBasicMaterial({ color: '#ffe9cf', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -FB / 2 - 0.17; g.add(ring);
    const n = f.lectures.length, rows = n <= 4 ? [n] : n === 5 ? [3, 2] : [4, n - 4];
    const slots = []; rows.forEach((c, ri) => { for (let j = 0; j < c; j++) slots.push(new V3((j - (c - 1) / 2) * 0.82, rows.length === 1 ? -0.5 : ri === 0 ? -0.22 : -0.7, TD / 2 + 0.03)); });
    return { g, box, edges, slab, strip, sign, light, ring, slots, key: f.key, lectures: f.lectures, F: F[i], core: new THREE.Group() };
  });
  floors.forEach((fl) => fl.g.add(fl.core));

  // ---------- the floor mechanisms (each a different action) ----------
  const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, ...o });
  const docksOf = (i) => floors[i].lectures.map((n) => DOCK[n]);
  // 0 neurons: a 4-5-3 net; a forward pulse on every lecture, one backward pulse on "backpropagation"
  const NL = [4, 5, 3], NX = [-1.05, 0, 1.05], nodes = [];
  NL.forEach((c, li) => { for (let j = 0; j < c; j++) nodes.push({ li, p: new V3(NX[li], 0.6 + (j - (c - 1) / 2) * 0.19, -0.2) }); });
  const nodeIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 16, 12), basic('#ffffff'), nodes.length); floors[0].core.add(nodeIM);
  const eSeg = []; nodes.forEach((a) => nodes.forEach((b) => { if (b.li === a.li + 1) eSeg.push([a.p, b.p]); }));
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(eSeg.flatMap(([a, b]) => [a.x, a.y, a.z, b.x, b.y, b.z]), 3)); eg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(eSeg.length * 6), 3));
  const edgeLines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, toneMapped: false })); floors[0].core.add(edgeLines);
  { const d = new THREE.Object3D(); nodes.forEach((nd, k) => { d.position.copy(nd.p); d.updateMatrix(); nodeIM.setMatrixAt(k, d.matrix); }); }
  const fwdPulses = [...docksOf(0)]; for (let t = docksOf(0)[3] + 1.6; t < 80; t += 1.7) fwdPulses.push(t);
  const pulseAt = (x, t, list, dir) => { let b = 0; for (const T of list) { if (t < T || t > T + 0.7) continue; const px = dir > 0 ? mix(-1.4, 1.4, (t - T) / 0.7) : mix(1.4, -1.4, (t - T) / 0.7); b += Math.exp(-((x - px) ** 2) / 0.09); } return b; };
  // 1 tokens: GPT-2's real split of our phrase (tiktoken), one strip that breaks into its tokens on "tokens"
  const toks = TOK.tokens.map((tk) => { const s = tk.s.replace(/ /g, '·'), w = 0.16 + 0.085 * s.length;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.24), basic('#ffffff', { map: TX.chipTex(s) })); const id = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), basic('#ffffff', { map: TX.idTex(tk.id) }));
    floors[1].core.add(m); floors[1].core.add(id); return { m, id, w, s }; });
  const tokRows = [[0, 1, 2, 3], [4, 5, 6, 7, 8]];
  const TINT = ['#ffd9a8', '#a9c1ff', '#ffc2d6', '#b9f0d8'];
  // 2 attention: six tokens; the query moves right on every lecture and draws arcs back to the tokens it attends to
  const AT = [0, 1, 2, 4, 5, 6].map((k) => TOK.tokens[k].s.replace(/ /g, '·'));
  const atChips = AT.map((s, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.2), basic('#ffffff', { map: TX.chipTex(s) })); m.position.set(-1.3 + k * 0.52, 0.28, -0.1); floors[2].core.add(m); return m; });
  const arcs = []; for (let q = 1; q < AT.length; q++) for (let j = 0; j < q; j++) {
    const a = atChips[j].position, b = atChips[q].position, hgt = 0.25 + 0.16 * (q - j);
    const curve = new THREE.QuadraticBezierCurve3(new V3(a.x, 0.4, -0.1), new V3((a.x + b.x) / 2, 0.4 + hgt * 1.6, -0.1), new V3(b.x, 0.4, -0.1));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.011, 6, false), basic(TX.C.amber, { opacity: 0 })); floors[2].core.add(m); arcs.push({ m, q, j, w: Math.exp(-0.55 * (q - j)) }); }
  // 3 GPT block: the block repeats (×N); every lecture slides one more attention + MLP layer into the stack
  const blocks = []; for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.075, 1.3, 2, 0.03), new THREE.MeshStandardMaterial({ color: k % 2 ? '#5d78e8' : '#e8944a', emissive: k % 2 ? '#2a3d99' : '#8a4410', emissiveIntensity: 0.16, roughness: 0.45, metalness: 0.3, transparent: true }));
    m.position.set(0, 0.12 + k * 0.115, -0.15); floors[3].core.add(m); blocks.push(m); }
  // 4 training: a loss curve drawing itself down (illustrative shape, no numbers) + a row of accelerators ticking
  const lossTex = TX.canvasTex(1100, 300); const loss = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.736), basic('#ffffff', { map: lossTex })); loss.position.set(0, 0.62, -0.2); floors[4].core.add(loss);
  const LR = TX.rng(7), LP = Array.from({ length: 160 }, (_, k) => { const x = k / 159; return 0.08 + 0.84 * Math.exp(-4.2 * x) + (LR() - 0.5) * 0.06 * (1 - x * 0.7); });
  const drawLoss = (u) => { const { g, cv } = lossTex.userData, w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,10,20,0.75)'; TX.roundRect(g, 0, 0, w, h, 28); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 30); g.lineTo(40, h - 30); g.lineTo(w - 30, h - 30); g.stroke();
    const n = Math.max(2, Math.floor(u * 159) + 1); g.strokeStyle = TX.C.warm; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath();
    for (let k = 0; k < n; k++) { const x = 40 + (w - 80) * k / 159, y = h - 30 - (h - 60) * LP[k]; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    const k = n - 1; g.fillStyle = TX.C.lime; g.beginPath(); g.arc(40 + (w - 80) * k / 159, h - 30 - (h - 60) * LP[k], 13, 0, 6.3); g.fill(); g.fillStyle = 'rgba(230,236,255,0.7)'; g.font = '700 34px Archivo'; g.fillText('loss', 60, 64); lossTex.needsUpdate = true; };
  const gpuIM = new THREE.InstancedMesh(new RoundedBoxGeometry(0.26, 0.18, 0.4, 2, 0.03), new THREE.MeshStandardMaterial({ color: '#1c2234', emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.4, metalness: 0.6 }), 8);
  gpuIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(24).fill(0.2), 3); { const d = new THREE.Object3D(); for (let k = 0; k < 8; k++) { d.position.set(-1.12 + k * 0.32, 0.12, -0.35); d.updateMatrix(); gpuIM.setMatrixAt(k, d.matrix); } } floors[4].core.add(gpuIM);
  // 5 using LLMs: the model writes our phrase back, one token at a time (autoregressive)
  const genTex = TX.canvasTex(1150, 330); const gen = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.803), basic('#ffffff', { map: genTex })); gen.position.set(0, 0.6, -0.2); floors[5].core.add(gen);
  const drawGen = (k, caret) => { const { g, cv } = genTex.userData, w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(244,240,232,0.95)'; TX.roundRect(g, 0, 0, w, h - 40, 60); g.fill();
    g.beginPath(); g.moveTo(120, h - 42); g.lineTo(100, h - 2); g.lineTo(190, h - 42); g.fill();
    const s = TOK.tokens.slice(0, k).map((x) => x.s).join(''); g.fillStyle = TX.C.ink; g.textBaseline = 'middle'; TX.fit(g, TOK.text, w - 120, 76, '800 {}px Archivo'); g.fillText(s, 56, (h - 40) / 2 + 4);
    if (caret) { const tw = g.measureText(s).width; g.fillStyle = '#1a1f33'; g.fillRect(64 + tw, (h - 40) / 2 - 34, 10, 66); } genTex.needsUpdate = true; };
  // 6 agents: a core with a loop ring; four tools (loop, plan, tools, improve) light on their lecture
  const agCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color: '#1a2040', emissive: TX.C.amber, emissiveIntensity: 1.2, flatShading: true })); agCore.position.set(0, 0.6, -0.2); floors[6].core.add(agCore);
  const agRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.012, 8, 96), basic(TX.C.warm)); agRing.position.copy(agCore.position); agRing.rotation.x = Math.PI / 2 - 0.35; floors[6].core.add(agRing);
  const tools = ['loop', 'plan', 'tools', 'up'].map((k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), basic('#ffffff', { map: TX.iconTex(k) })); floors[6].core.add(m); return m; });
  const beams = tools.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), basic(TX.C.lime, { opacity: 0 })); floors[6].core.add(m); return m; });
  // 7 the big picture: a beacon from the roof into the sky
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.32, 60, 24, 1, true), basic('#ffe4bf', { opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(0, FB / 2 + 30, 0); floors[7].core.add(beam);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.02, 8, 96), basic(TX.C.warm)); halo.position.set(0, FB / 2 + 0.25, 0); halo.rotation.x = Math.PI / 2; floors[7].core.add(halo);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), basic('#fff3dd')); orb.position.set(0, 0.6, -0.1); floors[7].core.add(orb);

  // ---------- lectures: hero screen (video + bezel + card) and the docked tile ----------
  const L = {};
  LEC.order.forEach((n, k) => { const r = byN[n], [fi, j] = floorOf[n];
    const vt = r.clip ? SB[n].tex : pl01, tt = r.clip ? ST[n].tex : pl01;
    const hero = new THREE.Group(); scene.add(hero);
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(1, 9 / 16), new THREE.MeshBasicMaterial({ map: vt, toneMapped: false, transparent: true })); vid.renderOrder = 5; vid.material.color.setScalar(0.84); hero.add(vid);
    const bez = new THREE.Mesh(new RoundedBoxGeometry(1.035, 9 / 16 + 0.035, 0.03, 2, 0.012), new THREE.MeshStandardMaterial({ color: '#0b0d14', roughness: 0.3, metalness: 0.6, transparent: true })); bez.position.z = -0.02; bez.renderOrder = 4; hero.add(bez);
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / 3), new THREE.MeshBasicMaterial({ map: TX.cardTex(r), toneMapped: false, transparent: true, depthTest: false })); card.position.y = -9 / 32 - 0.025 - 1 / 6; card.renderOrder = 6; card.material.color.setScalar(0.9); hero.add(card);
    const tile = new THREE.Group(); floors[fi].g.add(tile); tile.position.copy(floors[fi].slots[j]);
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(TILE_W, TILE_W * 9 / 16), new THREE.MeshBasicMaterial({ map: tt, toneMapped: false, transparent: true })); tv.renderOrder = 3; tv.material.color.setScalar(0.84); tile.add(tv);
    const tb = new THREE.Mesh(new THREE.PlaneGeometry(TILE_W + 0.04, TILE_W * 9 / 16 + 0.04), new THREE.MeshBasicMaterial({ color: TX.C.lime, toneMapped: false, transparent: true })); tb.position.z = -0.004; tile.add(tb);
    L[n] = { n, r, k, fi, j, A: DOCK[n] - 0.12, hero, vid, bez, card, tile, tv, tb, clip: !!r.clip };
  });
  LEC.order.forEach((n, k) => { const me = L[n], nx = LEC.order[k + 1];
    me.D = nx === undefined ? B.flex - 0.45 : L[nx].fi === me.fi ? L[nx].A - 0.02 : F[L[nx].fi] - 0.5; me.D = Math.max(me.D, me.A + 0.35); me.E = me.D + 0.45; });
  const ord = (T) => clamp((T - T0) / (T1 - T0));

  // ---------- hook: big name screens, the title, the flex type, the output panel (CTA) ----------
  const camGroup = (z) => { const g = new THREE.Group(); camera.add(g); g.position.z = -z; return g; };
  const HK = [[25, B.stanford, 'Stanford Online'], [5, B.mit, 'MIT 6.S191 · Alexander Amini'], [16, B.karpathy, 'Andrej Karpathy · State of GPT'], [29, B.ilya, 'Ilya Sutskever · on Dwarkesh Patel']];
  const hook = new THREE.Group(); scene.add(hook);
  const hvid = new THREE.Mesh(new THREE.PlaneGeometry(1, 9 / 16), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, depthTest: false })); hvid.renderOrder = 20; hvid.material.color.setScalar(0.84); hook.add(hvid);
  const hbez = new THREE.Mesh(new THREE.PlaneGeometry(1.03, 9 / 16 + 0.03), new THREE.MeshBasicMaterial({ color: '#05060a', transparent: true, depthTest: false })); hbez.position.z = -0.001; hbez.renderOrder = 19; hook.add(hbez);
  const htags = HK.map(([, , s]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * 150 / 1100), new THREE.MeshBasicMaterial({ map: TX.tagTex(s), toneMapped: false, transparent: true, depthTest: false })); m.renderOrder = 21; m.position.set(-0.19, -9 / 32 - 0.07, 0.001); hook.add(m); return m; });
  const titleG = camGroup(HERO_D);
  const titleTex = TX.canvasTex(1200, 330); const title = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.08 * 330 / 1200), new THREE.MeshBasicMaterial({ map: titleTex, toneMapped: false, transparent: true, depthTest: false })); title.renderOrder = 30; titleG.add(title);
  const drawTitle = (v) => { const { g, cv } = titleTex.userData, w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.font = 'italic 900 250px Archivo';
    const s = v.toFixed(1), sw = g.measureText(s).width; g.font = 'italic 900 120px Archivo'; const hw = g.measureText(' hours').width, x = (w - sw - hw) / 2;
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 30; g.font = 'italic 900 250px Archivo'; g.fillText(s, x, 255); g.fillStyle = TX.C.lime; g.font = 'italic 900 120px Archivo'; g.fillText(' hours', x + sw, 255); titleTex.needsUpdate = true; };
  const free = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * 200 / 900), new THREE.MeshBasicMaterial({ map: TX.pillTex('₹0 · bilkul free', TX.C.lime, TX.C.ink), toneMapped: false, transparent: true, depthTest: false })); free.renderOrder = 31; titleG.add(free);
  const flexG = camGroup(HERO_D);
  const flexA = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98 * 220 / 1200), new THREE.MeshBasicMaterial({ map: TX.canvasTex(1200, 220, (g, w, h) => { g.textBaseline = 'middle'; g.font = 'italic 900 170px Archivo'; const a = '126', b = ' videos';
    const aw = g.measureText(a).width; g.font = 'italic 900 110px Archivo'; const bw = g.measureText(b).width, x = (w - aw - bw) / 2; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 30; g.fillStyle = TX.C.lime; g.font = 'italic 900 170px Archivo'; g.fillText(a, x, h / 2 + 8); g.fillStyle = '#fff'; g.font = 'italic 900 110px Archivo'; g.fillText(b, x + aw, h / 2 + 18); }), toneMapped: false, transparent: true, depthTest: false }));
  flexA.renderOrder = 30; flexG.add(flexA);
  const flexB = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8 * 120 / 1100), new THREE.MeshBasicMaterial({ map: TX.pillTex(`${LEC.unique_hours} hours  ·  30 lectures  ·  ₹0`, 'rgba(7,9,16,0.9)', '#ffffff', 1100, 120, '800 {}px Archivo'), toneMapped: false, transparent: true, depthTest: false })); flexB.renderOrder = 30; flexG.add(flexB);
  const flexC = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9 * 60 / 1400), new THREE.MeshBasicMaterial({ map: TX.textTex('data: YouTube, 1 Dec 2026  ·  floor map is ours  ·  clips © their channels', 1400, 60, '600 {}px Archivo', 'rgba(220,228,255,0.75)'), toneMapped: false, transparent: true, depthTest: false })); flexC.renderOrder = 30; flexG.add(flexC);
  // output panel on the roof: the finished model writes the CTA
  const PY = TOP + 1.9;
  const panel = new THREE.Group(); panel.position.set(0, PY, 0.6); scene.add(panel);
  const pglass = new THREE.Mesh(new RoundedBoxGeometry(3.0, 1.9, 0.06, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#0d1630', transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.3 })); panel.add(pglass);
  const pedge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.0, 1.9, 0.06)), new THREE.LineBasicMaterial({ color: TX.C.warm, transparent: true, toneMapped: false })); panel.add(pedge);
  const plab = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2 * 80 / 1100), basic('#ffffff', { map: TX.textTex('the model’s next tokens', 1100, 80, '700 {}px Archivo', 'rgba(230,236,255,0.75)', 'left') })); plab.position.set(-0.35, 0.72, 0.05); panel.add(plab);
  const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5 * 200 / 640), basic('#ffffff', { map: TX.pillTex('Comment', '#ffffff', TX.C.ink, 640, 200) })); cw.position.set(-0.62, 0.25, 0.06); cw.material.color.setScalar(0.86); panel.add(cw);
  const ai = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0 * 200 / 420), basic('#ffffff', { map: TX.pillTex('AI', TX.C.lime, TX.C.ink, 420, 200) })); ai.position.set(0.82, 0.25, 0.07); ai.material.color.setScalar(0.9); panel.add(ai);
  const dmL = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0 * 110 / 1100), basic('#ffffff', { map: TX.textTex('saare 30 links DM mein', 1100, 110, '800 {}px Archivo', '#ffffff', 'left') })); dmL.position.set(-0.32, -0.4, 0.06); panel.add(dmL);
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), basic('#ffffff', { map: (() => { const t = new THREE.Texture(logo); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; })() })); lg.position.set(1.12, -0.4, 0.06); panel.add(lg);
  const caret = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.36), basic('#ffffff')); caret.position.z = 0.07; panel.add(caret);

  // ---------- captions ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.1)}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.038)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const captions = (t) => {
    let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(6,8,15,0.9)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#07070c' : w.key ? TX.C.lime : '#fff'; sp.style.background = on ? TX.C.lime : 'rgba(6,8,15,0.9)'; });
  };

  // ---------- time map: flash-forward (all built) → rewind → the real build ----------
  const RW0 = B.down - 0.3, RW1 = B.up + 0.3;
  const pres = (T, t, inDur = 0.3) => {                       // presence of an element built at T: 1 in the flash-forward, out in the rewind (latest first), then built at T
    if (t < RW0) return { p: 1, rw: 0 };
    if (t < RW1) { const u = (t - RW0) / (RW1 - RW0), o = ord(T), out = clamp((u - (1 - o) * 0.8) / 0.2); return { p: 1 - out, rw: out }; }
    return { p: eOut(lin(t, T - 0.02, T - 0.02 + inDur)), rw: 0 };
  };

  // ---------- camera ----------
  const floorPose = (i, u) => { const s = i % 2 ? 1 : -1; return { p: new V3(s * mix(1.9, 0.45, u), fy(i) + 0.55, mix(7.7, 7.3, u)), l: new V3(s * mix(0.25, 0.05, u), fy(i) - 0.12, 0) }; };
  const FULL = { p: new V3(0, 10.6, 30), l: new V3(0, 10.3, 0) }, FULL2 = { p: new V3(-5.6, 11.2, 28), l: new V3(0, 10.5, 0) };
  const PAN = { p: new V3(0, PY + 0.05, 8.1), l: new V3(0, PY - 0.08, 0.6) }, PAN2 = { p: new V3(0, PY + 0.02, 7.6), l: new V3(0, PY - 0.08, 0.6) };
  const KEYS = [[0, { p: new V3(1.1, TOP - 0.3, 6.2), l: new V3(0, TOP - 1.2, 0) }], [2.95, { p: new V3(-0.9, 6.6, 7.4), l: new V3(0, 6.2, 0) }], [B.build, { p: new V3(-0.4, 5.6, 8.4), l: new V3(0, 5.3, 0) }],
    [B.model, FULL], [RW0, { p: new V3(0, 10.3, 29), l: new V3(0, 10.0, 0) }], [RW1 + 0.15, { p: new V3(0.4, 2.2, 8.4), l: new V3(0, 0.75, 0) }], [F[0] - 0.04, floorPose(0, 0)]];
  for (let i = 0; i < NF; i++) { const end = i < NF - 1 ? F[i + 1] - 0.5 : B.flex - 0.05; KEYS.push([end, floorPose(i, 1)]); if (i < NF - 1) KEYS.push([F[i + 1] - 0.04, floorPose(i + 1, 0)]); }
  KEYS.push([B.model2 + 0.1, FULL2], [B.cta - 0.05, { p: new V3(-5.0, 11.8, 26.5), l: new V3(0, 11.0, 0) }], [B.comment - 0.3, PAN], [B.dm + 0.6, PAN2], [TL.duration + 1, PAN2]);
  const SHAKE = F.map((f) => f + 0.3);
  function camAt(t) {
    let k = 0; while (k < KEYS.length - 2 && t > KEYS[k + 1][0]) k++;
    const [t0, a] = KEYS[k], [t1, b] = KEYS[k + 1], u = eIO(lin(t, t0, t1)); const q = { p: a.p.clone().lerp(b.p, u), l: a.l.clone().lerp(b.l, u) };
    const live = 1 - lin(t, B.dm + 0.3, B.dm + 0.9); q.p.x += Math.sin(t * 0.6) * 0.12 * live; q.p.y += Math.cos(t * 0.45) * 0.07 * live;   // never dead-still until the end hold
    for (const s of SHAKE) if (t > s && t < s + 0.4) { const e = Math.exp(-(t - s) / 0.09) * 0.06; q.p.y += Math.sin((t - s) * 70) * e; q.l.y += Math.sin((t - s) * 70) * e * 0.6; }
    return q;
  }
  const speedAt = (t) => camAt(t + 1 / 120).p.distanceTo(camAt(t - 1 / 120).p) * 60;
  window.__dbg = { L, floors };
  window.EVENTS = { floors: F, docks: Object.fromEntries(LEC.order.map((n) => [n, L[n].A + 0.12])), dockEnd: Object.fromEntries(LEC.order.map((n) => [n, L[n].E])), hook: HK.map((h) => h[1]), rewind: [RW0, RW1], beats: B };

  // ---------- which frames each seek needs ----------
  const hookShot = (t) => { if (t < HK[0][1] - 0.02 || t >= B.build + 0.55) return -1; let s = 0; while (s < 3 && t >= HK[s + 1][1] - 0.02) s++; return s; };
  const tileOn = (m, t) => { const P = pres(m.E, t, 0.01); return t < RW1 ? P.p > 0.001 : t >= m.E; };
  const heroOn = (m, t) => t >= m.A && t < m.E && t >= RW1;
  function plan(t) {
    const need = [];
    for (const n of LEC.order) { const m = L[n]; if (!m.clip) continue;
      if (heroOn(m, t)) need.push([SB[n], SB[n].idx(m.A, t)]);
      else if (tileOn(m, t)) need.push([ST[n], ST[n].idx(t < RW1 ? -m.k * 0.37 : m.A, t)]); }
    const s = hookShot(t); if (s >= 0) need.push([SB[HK[s][0]], SB[HK[s][0]].idx(HK[s][1], t)]);
    return need;
  }

  // ---------- seek ----------
  const tmpM = new THREE.Matrix4(), tmpP = new V3(), tmpQ = new THREE.Quaternion(), tmpS = new V3();
  const camLocal = (x, y, z, s) => { tmpM.compose(new V3(x, y, z), new THREE.Quaternion(), new V3(s, s, s)); const m = camera.matrixWorld.clone().multiply(tmpM); const P = new V3(), Qt = new THREE.Quaternion(), S = new V3(); m.decompose(P, Qt, S); return { P, Qt, S: S.x }; };
  function update(t) {
    const fr = Math.round(t * TL.fps), cp = camAt(t); camera.position.copy(cp.p); camera.lookAt(cp.l); camera.updateMatrixWorld(true);
    const spd = speedAt(t), readable = 1 - 0.85 * eOut(lin(t, B.flex - 0.04, B.flex + 0.3)) * (1 - eIn(lin(t, B.cta - 0.2, B.cta + 0.05))); lens.uniforms.uBlur.value = clamp((spd - 5) / 22, 0, 1) * 0.07 * readable;   // the flex type stays readable through the pull-back lens.uniforms.uCA.value = clamp((spd - 5) / 22, 0, 1) * 0.008;
    lens.uniforms.uSeed.value = (t > B.dm + 0.9 ? 0 : fr % 97) * 13.7; lens.uniforms.uT.value = t; dustMat.uniforms.uT.value = Math.min(t, B.dm + 0.9);
    lens.uniforms.uRew.value = Math.sin(Math.PI * lin(t, RW0 - 0.1, RW1 + 0.1));
    lens.uniforms.uFlash.value = SHAKE.some((s) => t >= s && t < s + 0.2) ? 0.07 * (1 - lin(t, SHAKE.find((s) => t >= s && t < s + 0.2), SHAKE.find((s) => t >= s && t < s + 0.2) + 0.2)) : 0;
    // floors
    floors.forEach((fl, i) => {
      const P = pres(fl.F, t, 0.34), done = fl.lectures.every((n) => t >= L[n].E && t >= RW1) || t < RW0, lime = done ? (t < RW0 ? 1 : eOut(lin(t, L[fl.lectures.at(-1)].E, L[fl.lectures.at(-1)].E + 0.3))) : 0;
      const vis = P.p > 0.001; fl.g.visible = vis; if (!vis) return;
      const drop = t >= RW1 ? (1 - P.p) * 3.4 : P.rw * 2.6; fl.g.position.set(0, fy(i) + drop, 0); fl.g.scale.setScalar(t >= RW1 ? mix(1.06, 1, P.p) : 1 + P.rw * 0.1); fl.g.updateMatrixWorld(true);
      const a = P.p; fl.box.material.opacity = 0.3 * a; fl.edges.material.opacity = 0.9 * a; fl.slab.material.opacity = a; fl.strip.material.opacity = a; fl.sign.material.opacity = a;
      fl.edges.material.color.set(TX.C.warm).lerp(new THREE.Color(TX.C.lime), lime * 0.85); fl.strip.material.color.set(TX.C.warm).lerp(new THREE.Color(TX.C.lime), lime); fl.sign.material.color.set('#ffffff').lerp(new THREE.Color(TX.C.lime), lime);
      const nd = fl.lectures.filter((n) => t >= L[n].E).length; fl.light.intensity = (t < RW0 ? 6 : 2 + nd * 1.2) * a;
      const ri = lin(t, fl.F + 0.28, fl.F + 0.8); fl.ring.visible = t >= RW1 && ri > 0 && ri < 1; fl.ring.scale.setScalar(mix(2.0, 4.2, eOut(ri))); fl.ring.material.opacity = 0.5 * (1 - ri);
    });
    const fdone = (i) => t < RW0 ? 1 : t < RW1 ? 1 - pres(floors[i].F, t).rw : 1;
    // 0 neurons
    { const ff = t < RW1; const cols = eg.attributes.color.array;
      eSeg.forEach(([a, b], k) => { const x = (a.x + b.x) / 2, f = ff ? 0.6 + 0.4 * Math.sin(t * 3 + x * 2) : pulseAt(x, t, fwdPulses, 1), bk = ff ? 0 : pulseAt(x, t, [B.backprop], -1);
        const c = new THREE.Color(0.22, 0.3, 0.55).lerp(new THREE.Color(1, 0.9, 0.75), clamp(f)).lerp(new THREE.Color(1, 0.42, 0.3), clamp(bk)); for (let v = 0; v < 2; v++) cols.set([c.r, c.g, c.b], k * 6 + v * 3); });
      eg.attributes.color.needsUpdate = true; edgeLines.material.opacity = fdone(0);
      nodes.forEach((nd, k) => { const f = ff ? 0.7 : pulseAt(nd.p.x, t, fwdPulses, 1) + pulseAt(nd.p.x, t, [B.backprop], -1); nodeIM.setColorAt(k, new THREE.Color(0.45, 0.55, 0.85).lerp(new THREE.Color(1, 0.95, 0.85), clamp(f))); });
      nodeIM.instanceColor.needsUpdate = true; }
    // 1 tokens: one strip → split on "tokens" (GPT-2's own ids appear) → " G" + "PT" light up on the tokenizer lecture
    { const sp = t < RW1 ? 1 : eOut(lin(t, B.split - 0.05, B.split + 0.4)), gpt = t < RW1 ? 1 : eOut(lin(t, DOCK[14] + 0.05, DOCK[14] + 0.35)), a = fdone(1);
      tokRows.forEach((row, ri) => { const gap = 0.075 * sp, tw = row.reduce((s, k) => s + toks[k].w, 0) + gap * (row.length - 1); let x = -tw / 2;
        row.forEach((k, j) => { const c = toks[k]; c.m.position.set(x + c.w / 2, ri ? 0.36 : 0.82, -0.1); x += c.w + gap; const hot = (k === 5 || k === 6);
          c.m.material.color.set('#ffffff').lerp(new THREE.Color(TINT[k % 4]), sp * 0.85); if (hot) c.m.material.color.lerp(new THREE.Color(TX.C.lime), gpt);
          c.m.scale.setScalar(1 + (hot ? 0.18 * Math.sin(Math.PI * lin(t, DOCK[14] + 0.05, DOCK[14] + 0.4)) : 0)); c.m.material.opacity = a;
          c.id.position.set(c.m.position.x, c.m.position.y - 0.19, -0.1); c.id.material.opacity = sp * a; }); }); }
    // 2 attention: the query walks right on each lecture; arcs back to what it attends to
    { const dk = docksOf(2), qf = t < RW1 ? 5 : clamp(dk.filter((d) => t >= d).length, 0, 5), qn = Math.max(1, qf), a = fdone(2);
      atChips.forEach((m, k) => { m.material.color.set(k === qn ? TX.C.lime : '#ffffff'); m.material.opacity = a; m.scale.setScalar(k === qn ? 1.12 : 1); });
      arcs.forEach((r) => { const T = t < RW1 ? -9 : dk[Math.max(0, r.q - 1)] ?? 1e9, g = t < RW1 ? 1 : eOut(lin(t, T, T + 0.35)); r.m.material.opacity = a * (r.q === qn ? (0.25 + 0.75 * r.w) * g : r.q < qn ? 0.1 : 0); }); }
    // 3 GPT block stack
    { const dk = docksOf(3), a = fdone(3); blocks.forEach((m, k) => { const T = k === 0 ? floors[3].F + 0.3 : dk[k - 1], u = t < RW1 ? 1 : eOut(lin(t, T, T + 0.32)); m.visible = u > 0.001; m.position.x = (1 - u) * 3.2; m.material.opacity = a * u; }); }
    // 4 training
    { const dk = docksOf(4); const u = t < RW1 ? 1 : clamp(lin(t, floors[4].F + 0.3, dk[0]) * 0.25 + lin(t, dk[0], dk[1]) * 0.25 + lin(t, dk[1], dk[2]) * 0.25 + lin(t, dk[2], dk[2] + 1.5) * 0.25);
      if (lossTex.userData.last !== Math.round(u * 300)) { drawLoss(u); lossTex.userData.last = Math.round(u * 300); } loss.material.opacity = fdone(4);
      for (let k = 0; k < 8; k++) { const on = 0.15 + 0.85 * Math.max(0, Math.sin(t * 7 - k * 0.8)) * (t > floors[4].F || t < RW1 ? 1 : 0); gpuIM.setColorAt(k, new THREE.Color(on * 1.0, on * 0.75, on * 0.45)); } gpuIM.instanceColor.needsUpdate = true; gpuIM.material.emissiveIntensity = 0.45; }
    // 5 generation
    { const k = t < RW1 ? TOK.tokens.length : clamp(Math.floor((t - floors[5].F - 0.4) / 0.5) + 1, 0, TOK.tokens.length), car = Math.floor(t * 3) % 2 === 0;
      const kk = k * 2 + (car ? 1 : 0); if (genTex.userData.last !== kk) { drawGen(k, car); genTex.userData.last = kk; } gen.material.opacity = fdone(5); }
    // 6 agents
    { const dk = docksOf(6), a = fdone(6); agCore.rotation.set(t * 0.7, t * 0.9, 0); agRing.rotation.z = t * 0.8;
      tools.forEach((m, k) => { const ang = t * 0.5 + k * Math.PI / 2, p = new V3(Math.cos(ang) * 0.95, 0, Math.sin(ang) * 0.95).applyAxisAngle(new V3(1, 0, 0), -0.35).add(agCore.position);
        m.position.copy(p); m.lookAt(camera.position); const on = t < RW1 ? 1 : eOut(lin(t, dk[k] - 0.05, dk[k] + 0.25)); m.material.color.set('#666a78').lerp(new THREE.Color('#ffffff'), on); m.scale.setScalar(1 + 0.25 * Math.sin(Math.PI * lin(t, dk[k], dk[k] + 0.4))); m.material.opacity = a;
        const bm = beams[k], fl = t < RW1 ? 0 : Math.sin(Math.PI * lin(t, dk[k] - 0.05, dk[k] + 0.5)); bm.visible = fl > 0.01; if (bm.visible) { const mid = p.clone().add(agCore.position).multiplyScalar(0.5); bm.position.copy(mid); bm.scale.set(1, p.distanceTo(agCore.position), 1); bm.quaternion.setFromUnitVectors(new V3(0, 1, 0), p.clone().sub(agCore.position).normalize()); bm.material.opacity = fl * a; } }); }
    // 7 beacon
    { const a = fdone(7), bu = t < RW1 ? 1 : eOut(lin(t, floors[7].F + 0.3, floors[7].F + 1.0)), pulse = lin(t, B.model2 - 0.1, B.model2 + 0.5);
      beam.material.opacity = a * bu * (0.32 + 0.25 * Math.sin(Math.PI * pulse)) * (1 - lin(t, B.cta - 0.2, B.cta + 0.4)); beam.scale.set(1, Math.max(0.01, bu), 1); beam.position.y = FB / 2 + 30 * bu; halo.rotation.z = t * 0.6; halo.scale.setScalar(1 + 0.06 * Math.sin(t * 2)); orb.scale.setScalar(1 + 0.15 * Math.sin(t * 3)); orb.material.opacity = a; halo.material.opacity = a; }
    // the forward pass on "model": every floor flashes bottom → top
    floors.forEach((fl, i) => { const pt = B.model2 - 0.15 + i * 0.075, f = Math.sin(Math.PI * lin(t, pt, pt + 0.3)); if (f > 0) { fl.edges.material.color.lerp(new THREE.Color('#ffffff'), f); fl.light.intensity += f * 12; } });
    // lectures
    for (const n of LEC.order) { const m = L[n];
      // tile
      const P = pres(m.E, t, 0.01), ton = tileOn(m, t); m.tile.visible = ton;
      if (ton) { const rw = t < RW1 ? P.rw : 0; m.tile.position.copy(floors[m.fi].slots[m.j]).add(new V3(0, 0, rw * 2.2)); m.tile.scale.setScalar(1 + rw * 0.7); m.tv.material.opacity = 1 - rw;
        const glow = t < RW1 ? 0.35 : Math.max(0.35, 1 - lin(t, m.E, m.E + 0.6) * 0.65); m.tb.material.opacity = glow * (1 - rw); }
      // hero
      const hon = heroOn(m, t); m.hero.visible = hon;
      if (hon) { const u = eOut(lin(t, m.A, m.A + 0.3)), v = eIO(lin(t, m.D, m.E));
        const H0 = camLocal(0, mix(-0.22, 0.12, u), -HERO_D + (1 - u) * 0.55, HERO_W * mix(1.35, 1, u));
        const fl = floors[m.fi], sw = new V3().copy(fl.slots[m.j]).applyMatrix4(fl.g.matrixWorld);
        m.hero.position.copy(H0.P).lerp(sw, v); m.hero.quaternion.copy(H0.Qt).slerp(new THREE.Quaternion(), v); m.hero.scale.setScalar(mix(H0.S, TILE_W, v));
        m.vid.material.opacity = 1; m.bez.material.opacity = 1 - v; m.card.material.opacity = lin(t, m.A + 0.1, m.A + 0.22) * (1 - lin(t, m.D, m.D + 0.1)); m.card.visible = t < m.D + 0.1; }   // cut in on the word (no half-transparent frame); the card clears in 0.1 s
    }
    // hook screens: one per name, hard cuts with a punch-in; the last flies back into its tile on the tower
    { const s = hookShot(t); hook.visible = s >= 0;
      if (s >= 0) { const [n, t0] = HK[s], pin = eOut(lin(t, t0 - 0.02, t0 + 0.22)), back = eIO(lin(t, B.build, B.build + 0.5));
        const H0 = camLocal(0, 0.04, -HERO_D, 1.06 * mix(s === 0 ? 1.4 : 1.1, 1, pin)); const fl = floors[L[29].fi], sw = new V3().copy(fl.slots[L[29].j]).applyMatrix4(fl.g.matrixWorld);
        hook.position.copy(H0.P).lerp(sw, back); hook.quaternion.copy(H0.Qt).slerp(new THREE.Quaternion(), back); hook.scale.setScalar(mix(H0.S, TILE_W, back));
        hvid.material.map = SB[n].tex; hvid.material.opacity = 1; hbez.material.opacity = 1 - back; htags.forEach((h, k) => { h.visible = k === s && back < 0.2; }); } }
    // title (hook) + flex type
    { if (titleTex.userData.last === undefined) { drawTitle(LEC.unique_hours); titleTex.userData.last = 1; }
      const tin = eOut(lin(t, -0.12, 0.4)), tout = eIn(lin(t, B.stanford - 0.16, B.stanford + 0.02)), bump = 0.07 * Math.sin(Math.PI * lin(t, B.hours - 0.02, B.hours + 0.2)); title.visible = tout < 1; title.scale.setScalar(mix(1.22, 1, tin) * (1 + bump) * (1 + tout * 0.4)); title.position.y = 0.1 + tout * 0.5; title.material.opacity = 1 - tout;
      const fi = eOut(lin(t, B.free - 0.06, B.free + 0.24)); free.visible = fi > 0.001 && tout < 1; free.scale.setScalar(mix(2.4, 1, fi)); free.position.y = -0.17 + tout * 0.5; free.material.opacity = fi * (1 - tout);
      const xi = eOut(lin(t, B.flex - 0.04, B.flex + 0.3)), xo = eIn(lin(t, B.cta - 0.2, B.cta + 0.05)), yi = eOut(lin(t, B.model2 - 0.05, B.model2 + 0.28));
      flexA.visible = xi > 0.001 && xo < 1; flexA.position.y = -0.4 - xo * 0.6; flexA.scale.setScalar(mix(2.2, 1, xi)); flexA.material.opacity = xi * (1 - xo);
      flexB.visible = yi > 0.001 && xo < 1; flexB.position.y = -0.6 - xo * 0.6; flexB.scale.setScalar(mix(1.6, 1, yi)); flexB.material.opacity = yi * (1 - xo);
      flexC.visible = flexB.visible; flexC.position.y = -0.71 - xo * 0.6; flexC.material.opacity = yi * (1 - xo); }
    // output panel
    { const pi = eOut(lin(t, B.cta - 0.1, B.cta + 0.5)); panel.visible = pi > 0.001; panel.scale.setScalar(Math.max(0.01, mix(0.6, 1, pi))); pglass.material.opacity = 0.55 * pi; pedge.material.opacity = pi; plab.material.opacity = pi;
      const c1 = eOut(lin(t, B.comment - 0.04, B.comment + 0.22)), c2 = eOut(lin(t, B.ai - 0.04, B.ai + 0.24)), c3 = eOut(lin(t, B.dm - 0.04, B.dm + 0.3));
      cw.material.opacity = c1; cw.scale.setScalar(mix(1.5, 1, c1)); ai.material.opacity = c2; ai.scale.setScalar(mix(2.2, 1, c2)); dmL.material.opacity = c3; dmL.position.x = -0.32 - (1 - c3) * 0.2; lg.material.opacity = c3; lg.scale.setScalar(mix(1.8, 1, c3));
      const cx = c2 > 0.5 ? 1.39 : c1 > 0.5 ? 0.18 : -1.32; caret.position.set(cx, 0.25, 0.07); caret.visible = pi > 0.5 && t < B.dm + 0.4 && Math.floor(t * 4) % 2 === 0; }
    // hours odometer
    { let v; if (t < RW0) v = LEC.unique_hours; else if (t < RW1) v = LEC.unique_hours * (1 - eIO(lin(t, RW0, RW1)));
      else { v = 0; for (const n of LEC.order) v += L[n].r.new_hours * eOut(lin(t, L[n].E - 0.1, L[n].E + 0.3)); }
      if (odoTex.userData.last !== v.toFixed(1)) { drawOdo(v); odoTex.userData.last = v.toFixed(1); } }
    bloom.strength = 0.5;
    captions(t);
  }
  function draw() { composer.render(); }
  window.seek = async (t) => { const need = plan(t); await Promise.all(need.map(([s, i]) => s.load(i))); need.forEach(([s, i]) => s.draw(i)); update(t); draw(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  // upload every static canvas texture now: Chrome discards 2D canvas contents under memory pressure, so a texture first
  // shown late in a long capture would come up blank (it did: cards, the flex type and the CTA chips at 53-68 s)
  const up = new Set(); [scene, camera].forEach((root) => root.traverse((o) => { const ms = o.material ? [].concat(o.material) : []; ms.forEach((m) => ['map', 'emissiveMap'].forEach((k) => m[k] && up.add(m[k]))); }));
  [pl01, ...Object.values(SB).map((q) => q.tex), ...Object.values(ST).map((q) => q.tex)].forEach((t) => up.add(t)); up.forEach((t) => renderer.initTexture(t));
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
