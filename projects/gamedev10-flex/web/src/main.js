// THE LEVEL THAT BUILDS ITSELF. A floating game island at dusk, four engine screens around it, and one layer per repo:
// real 3AGameFactory gameplay on the screens, the engine bridges' own demos, Scenario's models, terrain + grass, REAL
// Jolt physics (crates rain on the terrain), ozz-animation's live samples, a REAL Recast navmesh with a DetourCrowd,
// and the models re-packed by the real gltfpack. Every beat is one of Liam's words (timeline.json). seek(t) is pure:
// physics and crowd are simulated once at load and read back; video frames load lazily and are awaited per seek.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './tex.js';
import { simulate } from './physics.js';
import { buildNav } from './nav.js';

const V3 = THREE.Vector3;
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const eOut = (x) => 1 - Math.pow(1 - x, 4);
const eIn = (x) => x * x * x;
const eIO = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
const backOut = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });

async function main() {
  const TL = await (await fetch('timeline.json')).json(), B = TL.beats;
  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Fredoka', 'fonts/Fredoka-VF.ttf', '300 700']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const R = TX.rng(42);
  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#3a3650', 0.008);
  const camera = new THREE.PerspectiveCamera(55, W / H, 0.05, 600); scene.add(camera);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.45, 0.92); composer.addPass(bloom); composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uCA: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uFlash: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uCA, uSeed, uFlash; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 c = vec2(0.5), d = vUv - c; vec3 col;
        if (uBlur < 0.002 && uCA < 0.0005) col = texture2D(tDiffuse, vUv).rgb;
        else { col = vec3(0.0); for (int i = 0; i < 10; i++) { float s = 1.0 - uBlur * float(i) / 9.0; col.r += texture2D(tDiffuse, c + d * s * (1.0 + uCA)).r; col.g += texture2D(tDiffuse, c + d * s).g; col.b += texture2D(tDiffuse, c + d * s * (1.0 - uCA)).b; } col /= 10.0; }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.15); col *= 1.0 - smoothstep(0.4, 1.1, r) * 0.45;
        col = mix(col, vec3(1.0), uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.03; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- lazy frame sequences (awaited per seek) ----------
  const counts = await (await fetch('seq/counts.json')).json();
  class Seq {
    constructor(name, m) { Object.assign(this, { name, ...m }); this.cache = new Map(); this.tex = TX.canvasTex(m.w, m.h, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, m.w, m.h); }); this.cur = -1; }
    idx(t0, t) { return ((Math.floor(Math.max(0, t - t0) * this.fps) % this.n) + this.n) % this.n; }
    load(i) { if (this.cache.has(i)) return this.cache.get(i); const p = loadImg(`seq/${this.name}/${String(i).padStart(4, '0')}.jpg`).then((im) => (this.cache.set(i, im), im)); this.cache.set(i, p); if (this.cache.size > 40) { const k = this.cache.keys().next().value; if (k !== i) this.cache.delete(k); } return p; }
    draw(i) { const im = this.cache.get(i); if (!im || im instanceof Promise || i === this.cur) return; this.cur = i; this.tex.userData.g.drawImage(im, 0, 0, this.w, this.h); this.tex.needsUpdate = true; }
  }
  const seqs = Object.fromEntries(Object.entries(counts).map(([k, m]) => [k, new Seq(k, m)]));
  const still = {};
  await Promise.all(['jolt/horizon', 'jolt/ds2', 'terrain3d', 'unreal_caps'].map(async (p) => { const t = new THREE.Texture(await loadImg(`img/${p}.jpg`)); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; still[p] = t; }));
  const logo = await loadImg('brand/techpe-trek.jpg');
  const repos = Object.fromEntries((await (await fetch('repos.json')).json()).repos.map((r) => [r.repo, r]));
  const packInfo = await (await fetch('gltfpack.json')).json();

  // ---------- sky (flat grey "editor" void → dusk skybox on "skyboxes") ----------
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSky: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uSky; varying vec3 vP;
      void main(){ float y = vP.y; vec3 ed = mix(vec3(0.04,0.045,0.065), vec3(0.11,0.12,0.16), smoothstep(-0.15, 0.55, y)) + vec3(0.05,0.06,0.08) * exp(-abs(y) * 14.0);
        vec3 top = vec3(0.06,0.08,0.24), hor = vec3(0.80,0.40,0.24), low = vec3(0.20,0.13,0.28);
        vec3 dusk = y > 0.0 ? mix(hor, top, pow(clamp(y * 2.2, 0.0, 1.0), 0.55)) : mix(hor * 0.8, low, clamp(-y * 3.0, 0.0, 1.0));
        float sun = pow(max(0.0, dot(vP, normalize(vec3(-0.6, 0.12, -0.78)))), 900.0) * 5.0 + pow(max(0.0, dot(vP, normalize(vec3(-0.6, 0.12, -0.78)))), 14.0) * 0.25;
        dusk += vec3(1.0, 0.75, 0.45) * sun;
        gl_FragColor = vec4(mix(ed, dusk, uSky), 1.0); }` });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyMat));
  const gridMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uA; varying vec3 vW;
      float line(float x, float w){ float d = abs(fract(x - 0.5) - 0.5) / fwidth(x); return 1.0 - clamp(d - w, 0.0, 1.0); }
      void main(){ float g1 = max(line(vW.x / 2.0, 0.0), line(vW.z / 2.0, 0.0)) * 0.35, g2 = max(line(vW.x / 10.0, 0.4), line(vW.z / 10.0, 0.4));
        float ax = 1.0 - clamp(abs(vW.z) / fwidth(vW.z) - 1.2, 0.0, 1.0), az = 1.0 - clamp(abs(vW.x) / fwidth(vW.x) - 1.2, 0.0, 1.0);
        vec3 c = mix(vec3(0.42,0.46,0.56), vec3(0.73,0.87,0.32), g2); c = mix(c, vec3(1.0,0.32,0.28), ax); c = mix(c, vec3(0.3,0.55,1.0), az);
        float f = exp(-length(vW.xz) / 80.0); gl_FragColor = vec4(c, max(max(g1, g2), max(ax, az)) * f * uA * 0.6); }` });
  const gridFloor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), gridMat); gridFloor.rotation.x = -Math.PI / 2; gridFloor.position.y = -9; gridFloor.renderOrder = -1; scene.add(gridFloor);
  const cloudTex = TX.canvasTex(512, 256, (g, w, h) => { const r = TX.rng(9); for (let i = 0; i < 46; i++) { const x = r() * w, y = h * 0.4 + r() * h * 0.35, s = 30 + r() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, 'rgba(255,240,235,0.55)'); gr.addColorStop(1, 'rgba(255,240,235,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); } });
  const clouds = [];
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, color: new THREE.Color('#ffd9c9'), opacity: 0 })); const a = R() * Math.PI * 2, rr = 20 + R() * 90; m.position.set(Math.cos(a) * rr, -10 - R() * 14, Math.sin(a) * rr); m.rotation.x = -Math.PI / 2 + (R() - 0.5) * 0.3; m.rotation.z = R() * 6; scene.add(m); clouds.push(m); }
  // ---------- the island: a polar grid that becomes terrain ----------
  const RAD = 12.5, RINGS = 60, SEGS = 192;
  const bump = (x, z, cx, cz, s, h) => h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / s);
  const HGT = (x, z) => {
    const r = Math.hypot(x, z), rim = clamp((RAD - 0.6 - r) / 2.4);
    const hills = bump(x, z, 5.5, -4.5, 9, 2.6) + bump(x, z, -6, -3.5, 7, 2.1) + bump(x, z, 1.5, -8.5, 5, 1.7) + bump(x, z, 7.5, 4.5, 5, 1.2) + bump(x, z, -7.5, 5.5, 6, 1.4);
    return (hills + 0.16 * Math.sin(x * 0.9) * Math.cos(z * 0.7)) * rim - (1 - rim) * 0.35;
  };
  const tg = new THREE.BufferGeometry(); const tpos = [], tuv = [], tidx = [], base = [];
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j < SEGS; j++) { const r = RAD * i / RINGS, a = (j / SEGS) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; tpos.push(x, 0, z); base.push(HGT(x, z)); tuv.push(x / RAD * 0.5 + 0.5, z / RAD * 0.5 + 0.5); }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEGS; j++) { const a = i * SEGS + j, b = i * SEGS + (j + 1) % SEGS, c = (i + 1) * SEGS + j, d = (i + 1) * SEGS + (j + 1) % SEGS; tidx.push(a, b, c, b, d, c); }
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tpos, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tuv, 2)); tg.setIndex(tidx);
  tg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(tpos.length).fill(1), 3));
  const groundTex = TX.canvasTex(1024, 1024, () => {});
  const drawGround = (u) => {
    const { g, cv } = groundTex.userData, w = cv.width, r = TX.rng(77);
    g.fillStyle = '#141a26'; g.fillRect(0, 0, w, w);
    if (u > 0) { g.globalAlpha = u; g.fillStyle = '#5f8a3a'; g.fillRect(0, 0, w, w); const GC = ['rgba(58,98,34,0.38)', 'rgba(140,172,72,0.3)', 'rgba(96,140,50,0.36)', 'rgba(44,80,30,0.3)']; for (let i = 0; i < 9000; i++) { const sz = 2 + r() * 5; g.fillStyle = GC[Math.floor(r() * 4)]; g.beginPath(); g.ellipse(r() * w, r() * w, sz, sz * 0.6, r() * 3.14, 0, 6.283); g.fill(); }
      for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,226,120,0.85)' : 'rgba(255,150,170,0.8)'; g.beginPath(); g.arc(r() * w, r() * w, 1.6 + r() * 1.4, 0, 6.283); g.fill(); }
      g.strokeStyle = 'rgba(190,160,110,0.85)'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 560); g.bezierCurveTo(330, 470, 640, 620, 990, 470); g.stroke(); g.globalAlpha = 1; }
    g.globalAlpha = 1 - u * 0.85; g.strokeStyle = 'rgba(187,221,82,0.85)'; g.lineWidth = 2; for (let k = 0; k <= w; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, w); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); } g.globalAlpha = 1;
    groundTex.needsUpdate = true;
  };
  drawGround(0);
  const ground = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: groundTex, vertexColors: true, roughness: 0.92, emissive: '#bbdd52', emissiveMap: groundTex, emissiveIntensity: 0.25 }));
  ground.receiveShadow = true; scene.add(ground);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD * 0.35, 7, 96, 6, true), new THREE.MeshStandardMaterial({ color: '#4a3a3e', roughness: 0.95, side: THREE.DoubleSide }));
  { const p = skirt.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); if (y < 3.4) { const s = 1 + (R() - 0.5) * 0.18; p.setX(k, p.getX(k) * s); p.setZ(k, p.getZ(k) * s); } } skirt.geometry.computeVertexNormals(); }
  skirt.position.y = -3.85; scene.add(skirt);
  const setTerrain = (u) => {
    const p = tg.attributes.position, col = tg.attributes.color;
    for (let k = 0; k < p.count; k++) { const h = base[k] * u; p.setY(k, h); const hh = base[k]; const rock = clamp((hh - 1.5) / 1.0), lo = clamp(hh / 0.4);
      col.setXYZ(k, mix(1, mix(0.85, 0.62, rock) + 0.15 * lo, u), mix(1, mix(1.0, 0.58, rock), u), mix(1, mix(0.72, 0.6, rock), u)); }
    p.needsUpdate = true; col.needsUpdate = true; tg.computeVertexNormals();
  };
  setTerrain(0);
  // grass
  const blade = new THREE.ConeGeometry(0.05, 0.42, 3); blade.translate(0, 0.21, 0);
  const NG = 2600, grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: '#7fb547', roughness: 0.8 }), NG); grass.castShadow = false;
  const gpts = []; for (let k = 0; gpts.length < NG && k < 40000; k++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * (RAD - 1.2), x = Math.cos(a) * r, z = Math.sin(a) * r, h = HGT(x, z); if (h > 0.02 && h < 1.7) gpts.push([x, h, z, R() * 6.28, 0.6 + R() * 0.9, Math.hypot(x, z)]); }
  scene.add(grass);
  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#c9d4ff', '#3a2a35', 0.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffc89a', 2.4); sun.position.set(-18, 22, -14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun);
  const rimL = new THREE.DirectionalLight('#7c9bff', 0.8); rimL.position.set(14, 10, 18); scene.add(rimL);

  // ---------- the four engine screens ----------
  const ENG = [{ key: 'unity', label: 'UNITY', bridge: 'UNITY · Unity MCP', color: '#cfd8e3' }, { key: 'ue5', label: 'UNREAL ENGINE 5', bridge: 'UNREAL · Unreal MCP', color: '#c9a2ff' },
    { key: 'godot', label: 'GODOT 4', bridge: 'GODOT · Godot AI', color: '#5aa9e6' }, { key: 'threejs', label: 'THREE.JS', bridge: 'THREE.JS', color: '#4cd3ff' }];
  // the studio wall: four engine screens in a 2 x 2 grid behind the island (a ring of screens can't be framed in 9:16)
  const SW = 10.6, SH = SW * 9 / 16, WZ = -20, WY = 11.2, GX = 5.75, GY = 3.9;
  const screens = ENG.map((e, i) => {
    const col = i % 2 ? 1 : -1, row = i < 2 ? 1 : -1, g = new THREE.Group(); g.position.set(col * GX, WY + row * GY, WZ); g.rotation.y = -col * 0.12; scene.add(g);
    const frame = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.5, SH + 0.5, 0.35, 3, 0.12), new THREE.MeshStandardMaterial({ color: '#15161d', roughness: 0.35, metalness: 0.6 })); frame.position.z = -0.2; g.add(frame);
    const edgeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(e.color).multiplyScalar(2.2), toneMapped: false });
    const edge = new THREE.Mesh(new THREE.BoxGeometry(SW + 0.6, 0.08, 0.1), edgeMat); edge.position.set(0, -SH / 2 - 0.32, 0); g.add(edge);
    const mat = new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), mat); g.add(scr);
    const idle = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ toneMapped: false, map: TX.canvasTex(512, 288, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d111b'); gr.addColorStop(1, '#151b2a'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
      q.fillStyle = 'rgba(255,255,255,0.03)'; for (let y = 0; y < h; y += 4) q.fillRect(0, y, w, 1); q.globalAlpha = 0.22; q.fillStyle = e.color; q.textAlign = 'center'; q.textBaseline = 'middle'; TX.fit(q, e.label, w - 120, 44, '900 {}px Archivo'); q.fillText(e.label, w / 2, h / 2); }) })); idle.position.z = -0.01; g.add(idle);
    const head = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.66), new THREE.MeshBasicMaterial({ map: TX.label(e.label, e.color), transparent: true, toneMapped: false })); head.position.set(-SW / 2 + 2.1, SH / 2 + 0.6, 0.05); g.add(head);
    const head2 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.66), new THREE.MeshBasicMaterial({ map: TX.label(e.bridge, TX.C.glow), transparent: true, toneMapped: false, opacity: 0 })); head2.position.set(-SW / 2 + 2.6, SH / 2 + 0.6, 0.06); g.add(head2);
    const glow = new THREE.PointLight(e.color, 0, 26, 2); glow.position.set(0, 0, 3); g.add(glow);
    return { ...e, i, g, scr, mat, head, head2, glow, n: new V3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), right: new V3(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y)) };
  });
  const coverUV = (mesh, w, h) => { const ia = w / h, pa = SW / SH, uv = mesh.geometry.attributes.uv; let sx = 1, sy = 1; if (ia > pa) sx = pa / ia; else sy = ia / pa; const base = [[0, 1], [1, 1], [0, 0], [1, 0]]; base.forEach(([u, v], k) => uv.setXY(k, 0.5 + (u - 0.5) * sx, 0.5 + (v - 0.5) * sy)); uv.needsUpdate = true; };
  // ---------- the agent core + beams (engine bridges) ----------
  const core = new THREE.Group(); core.position.set(0, 10.4, -8); scene.add(core);
  const coreIn = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.3, 0.42), toneMapped: false })); core.add(coreIn);
  const coreWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 1), new THREE.MeshBasicMaterial({ color: '#bbdd52', wireframe: true, transparent: true, opacity: 0.45 })); core.add(coreWire);
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.25, 0.4), toneMapped: false })); coreRing.rotation.x = Math.PI / 2; core.add(coreRing);
  const coreTag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.42), new THREE.MeshBasicMaterial({ map: TX.label('CODING AGENT', TX.C.glow), transparent: true, toneMapped: false })); coreTag.position.y = -1.45; core.add(coreTag);
  const beams = [0, 2, 1].map((si) => { const s = screens[si], c = core.position.clone(), end = s.g.position.clone().add(new V3(0, -SH / 2 - 0.32, 0)).add(s.n.clone().multiplyScalar(0.15)); const curve = new THREE.CatmullRomCurve3([c, c.clone().lerp(end, 0.5).add(new V3(0, 1.1, 0.9)), end]);
    const geo = new THREE.TubeGeometry(curve, 80, 0.045, 6); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 1.45, 0.42), toneMapped: false, transparent: true, opacity: 0.95 })); m.geometry.setDrawRange(0, 0); scene.add(m); return { m, n: geo.index.count, si }; });
  // ---------- Scenario's models (CC BY 4.0) + their gltfpack'd twins ----------
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
  const MP = [[-1.25, 5.7], [1.95, 3.3], [-1.85, 3.4], [1.15, 5.9]];   // chest, biplane, rover, dragon: a line-up at the front
  const models = await Promise.all(['chest', 'biplane', 'rover', 'dragon'].map(async (n, k) => {
    const norm = (sc) => { const bb = new THREE.Box3().setFromObject(sc), sz = bb.getSize(new V3()), s = 1.7 / Math.max(sz.x, sz.y, sz.z), g = new THREE.Group(); sc.scale.setScalar(s); sc.position.set(-(bb.min.x + sz.x / 2) * s, -bb.min.y * s, -(bb.min.z + sz.z / 2) * s); sc.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); g.add(sc); return { g, s: sz.clone().multiplyScalar(s) }; };
    const a = norm((await gl.loadAsync(`models/${n}.glb`)).scene), b = norm((await gl.loadAsync(`models/${n}.packed.glb`)).scene);
    const [x, z] = MP[k], y = HGT(x, z); const holder = new THREE.Group(); holder.position.set(x, y, z); holder.add(a.g, b.g); scene.add(holder);
    const wire = [], meshes = []; b.g.traverse((m) => { if (m.isMesh) meshes.push(m); }); meshes.forEach((m) => { { const w = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 0.6), wireframe: true, transparent: true, opacity: 0, toneMapped: false })); m.add(w); wire.push(w); } });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.max(a.s.x, a.s.z) * 0.62, 0.018, 6, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.8, 0.5), toneMapped: false, transparent: true }));
    ring.rotation.x = Math.PI / 2; ring.visible = false; holder.add(ring);
    return { n, holder, orig: a.g, packed: b.g, size: a.s, wire, ring, ground: y };
  }));
  // ---------- REAL Jolt: crates, barrels and orbs rain on the terrain ----------
  const PT = []; { const PR = 34, PS = 96; for (let i = 0; i < PR; i++) for (let j = 0; j < PS; j++) { const q = (ii, jj) => { const r = RAD * Math.min(ii, PR) / PR, a = (jj % PS) / PS * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, HGT(x, z), z]; }; const A = q(i, j), Bq = q(i, j + 1), Cq = q(i + 1, j), D = q(i + 1, j + 1); PT.push(...A, ...Bq, ...Cq, ...Bq, ...D, ...Cq); } }   // wound to face up (Jolt ignores back faces)
  const statics = models.map((m) => ({ hx: m.size.x / 2 * 0.85, hy: m.size.y / 2, hz: m.size.z / 2 * 0.85, x: m.holder.position.x, y: m.ground + m.size.y / 2, z: m.holder.position.z, ry: 0.6 * models.indexOf(m) + 0.3 }));   // the models are static boxes in Jolt
  const NB = 84, bodies = [];
  for (let k = 0; k < NB; k++) { const a = k % 7 === 0 ? R() * Math.PI * 2 : Math.PI + 0.25 + R() * (Math.PI - 0.5), r = 1.2 + Math.sqrt(R()) * 5.8, x = Math.cos(a) * r, z = Math.sin(a) * r, tp = k < 52 ? 'box' : k < 72 ? 'barrel' : 'sphere';
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6));
    bodies.push({ type: tp, hx: 0.28 + R() * 0.22, hy: 0.28 + R() * 0.22, hz: 0.28 + R() * 0.22, hh: 0.42, r: tp === 'barrel' ? 0.3 : 0.32 + R() * 0.12, x, y: 7 + k * 0.17 + R() * 2, z, q: [q.x, q.y, q.z, q.w] }); }
  const STEPS = 480, sim = await simulate({ triangles: new Float32Array(PT), statics, bodies, steps: STEPS, dt: 1 / 60 }); window.__dbg = { sim, bodies };
  const crateTex = TX.crateTex();
  const bodyMeshes = bodies.map((b) => { const geo = b.type === 'box' ? new THREE.BoxGeometry(b.hx * 2, b.hy * 2, b.hz * 2) : b.type === 'barrel' ? new THREE.CylinderGeometry(b.r, b.r, b.hh * 2, 20) : new THREE.SphereGeometry(b.r, 24, 16);
    const mat = b.type === 'box' ? new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.8 }) : b.type === 'barrel' ? new THREE.MeshStandardMaterial({ color: '#d6402b', roughness: 0.45, metalness: 0.3 }) : new THREE.MeshStandardMaterial({ color: '#bbdd52', emissive: '#bbdd52', emissiveIntensity: 0.55, roughness: 0.3 });
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.visible = false; scene.add(m); return m; });
  const poseBodies = (f) => { for (let i = 0; i < sim.n; i++) { const o = (f * sim.n + i) * 7, m = bodyMeshes[i]; m.position.set(sim.frames[o], sim.frames[o + 1], sim.frames[o + 2]); m.quaternion.set(sim.frames[o + 3], sim.frames[o + 4], sim.frames[o + 5], sim.frames[o + 6]); } };
  // ---------- REAL Recast/Detour: navmesh from the level, a crowd crosses it ----------
  setTerrain(1); poseBodies(STEPS); scene.updateMatrixWorld(true);
  const navInputs = [new THREE.Mesh(tg.clone(), new THREE.MeshBasicMaterial())];
  bodyMeshes.forEach((m) => { const c = m.clone(); c.updateMatrixWorld(true); navInputs.push(c); });
  models.forEach((m) => { const s = m.size; const box = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z)); box.position.set(m.holder.position.x, m.ground + s.y / 2, m.holder.position.z); box.updateMatrixWorld(true); navInputs.push(box); });
  const NA = 26, CROWD0 = B.path + 0.45, CSTEPS = Math.ceil((TL.duration - CROWD0) * 60) + 4;
  const nav = await buildNav({ meshes: navInputs, agents: NA, steps: CSTEPS, dt: 1 / 60, rng: TX.rng(5) }); window.__dbg.nav = nav;
  setTerrain(0);
  const teamCol = ['#ff5a3c', '#4cd3ff', '#ffd24a', '#c9a2ff'];
  const navObj = nav.helper; navObj.navMeshMaterial = undefined;
  navObj.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: '#7fb02c', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); });
  // Recast's own computed paths (NavMeshQuery.computePath), drawn on 'raasta', one line per agent
  const pathLines = nav.paths.map((pts, i) => { const cp = new THREE.CurvePath(); for (let k = 1; k < pts.length; k++) cp.add(new THREE.LineCurve3(new V3(pts[k - 1].x, pts[k - 1].y + 0.22, pts[k - 1].z), new V3(pts[k].x, pts[k].y + 0.22, pts[k].z)));
    const g = new THREE.TubeGeometry(cp, 96, 0.055, 5); const ln = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(teamCol[i % 4]).multiplyScalar(1.35), toneMapped: false, transparent: true }));
    ln.userData.n = g.index.count; ln.visible = false; scene.add(ln); return ln; });
  navObj.position.y = 0.05; scene.add(navObj);
  const agentGeo = new THREE.CapsuleGeometry(0.3, 0.72, 4, 10); agentGeo.translate(0, 0.66, 0);
  const agentsIM = new THREE.InstancedMesh(agentGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.06 }), NA); agentsIM.castShadow = true; scene.add(agentsIM);
  for (let i = 0; i < NA; i++) agentsIM.setColorAt(i, new THREE.Color(teamCol[i % 4]));
  const ringsIM = new THREE.InstancedMesh(new THREE.RingGeometry(0.34, 0.44, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.8, 0.5), toneMapped: false, transparent: true, opacity: 0.9 }), NA); scene.add(ringsIM);
  // ---------- floating panels: Terrain3D, ozz (live samples), Jolt's games ----------
  const panel = (tex, w, h, col) => { const g = new THREE.Group(); const f = new THREE.Mesh(new RoundedBoxGeometry(w + 0.16, h + 0.16, 0.08, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#111219', metalness: 0.5, roughness: 0.4 })); f.position.z = -0.05; g.add(f);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true })); g.add(m); const e = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.035, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2), toneMapped: false })); e.position.y = -h / 2 - 0.1; g.add(e); g.visible = false; return { g, m }; };
  const t3d = panel(still.terrain3d, 0.84, 0.473, '#bbdd52'); camera.add(t3d.g);   // Terrain3D's README art, in front of the lens so it reads
  const t3dTag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.094), new THREE.MeshBasicMaterial({ map: TX.label('up to 65.5 × 65.5 km', TX.C.glow), transparent: true, toneMapped: false })); t3dTag.position.set(0, -0.3, 0.02); t3d.g.add(t3dTag);
  const OZZ = ['ozz_skin', 'ozz_blend', 'ozz_ik'], ozzP = OZZ.map((k) => { const p = panel(seqs[k].tex, 1.0, 0.8, '#ffd24a'); camera.add(p.g); return p; });
  const ozzTags = ['skinning · live sample', 'blending · live sample', 'foot IK · live sample'].map((s, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.1), new THREE.MeshBasicMaterial({ map: TX.label(s, '#ffd24a', 900, 140), transparent: true, toneMapped: false })); m.position.set(0, -0.48, 0.02); ozzP[k].g.add(m); return m; });
  const jcard = ['jolt/horizon', 'jolt/ds2'].map((k) => { const p = panel(still[k], 0.72, 0.4, '#4cd3ff'); camera.add(p.g); return p; });
  // ---------- repo cards (lower third, in front of the lens) ----------
  const CARDS = [
    { n: 1, name: 'GameFactory-3A', repo: 'OpenDCAI/GameFactory-3A', line: 'Requirement → game, with a coding agent', t: [B.gf, B.br] },
    { n: 2, name: 'Unity MCP', repo: 'IvanMurzak/Unity-MCP', line: 'Scenes, C# code and tests in the Unity Editor', t: [B.br_unity, B.br_godot] },
    { n: 3, name: 'Godot AI', repo: 'hi-godot/godot-ai', line: 'A live Godot editor · 46 tools, 120+ operations', t: [B.br_godot, B.br_unreal] },
    { n: 4, name: 'Unreal MCP', repo: 'chongdashu/unreal-mcp', line: 'Actors, Blueprints, the viewport · Experimental', t: [B.br_unreal, B.sc] },
    { n: 5, name: 'Scenario Agent Skills', repo: 'scenario-labs/skills', line: 'Textures, skyboxes and 3D models via Scenario', t: [B.sc, B.tr] },
    { n: 6, name: 'Terrain3D', repo: 'TokisanGames/Terrain3D', line: 'Godot terrains up to 65.5 × 65.5 km', t: [B.tr, B.jolt - 0.3] },
    { n: 7, name: 'Jolt Physics', repo: 'jrouwe/JoltPhysics', line: 'Horizon Forbidden West · Death Stranding 2', live: '● LIVE: Jolt WASM', t: [B.jolt - 0.3, B.ozz] },
    { n: 8, name: 'ozz-animation', repo: 'guillaumeblanc/ozz-animation', line: 'Skeletal playback, blending, IK (its live samples)', t: [B.ozz, B.nav] },
    { n: 9, name: 'Recast Navigation', repo: 'recastnavigation/recastnavigation', line: 'A navmesh + a DetourCrowd, running right here', live: '● LIVE: Recast WASM port', t: [B.nav, B.mo] },
    { n: 10, name: 'meshoptimizer', repo: 'zeux/meshoptimizer', line: `gltfpack: our models ${(packInfo.total[0] / 1e6).toFixed(2)} → ${(packInfo.total[1] / 1e6).toFixed(2)} MB`, live: '● REAL RUN: gltfpack', t: [B.mo, B.flex] },
  ].map((c) => { const r = repos[c.repo]; c.meta = `${r.license && r.license !== 'NOASSERTION' ? r.license + ' · ' : ''}★ ${r.stars.toLocaleString('en-US')}`;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.06 * 380 / 1200), new THREE.MeshBasicMaterial({ map: TX.repoCard(c), transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 10; camera.add(m); return { ...c, m }; });
  // the recap: all ten names, two columns, on "10 repos"
  const recap = CARDS.slice().sort((x, y) => x.n - y.n).map((c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.078), new THREE.MeshBasicMaterial({ map: TX.label(`${String(c.n).padStart(2, '0')}  ${c.name}`, TX.C.glow, 1024, 160), transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 12; m.visible = false; camera.add(m); return m; });
  // meshoptimizer counter
  const cntTex = TX.canvasTex(1000, 300, () => {}); const cnt = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.3), new THREE.MeshBasicMaterial({ map: cntTex, transparent: true, depthTest: false, toneMapped: false })); cnt.renderOrder = 11; camera.add(cnt);
  const drawCnt = (u) => { const { g, cv } = cntTex.userData, w = cv.width, h = cv.height, a = packInfo.total[0] / 1e6, b = packInfo.total[1] / 1e6, v = mix(a, b, u);
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,9,16,0.9)'; TX.roundRect(g, 0, 0, w, h, 40); g.fill(); g.fillStyle = '#fff'; g.font = '900 120px Archivo'; g.textBaseline = 'middle'; g.fillText(`${v.toFixed(2)} MB`, 40, h / 2 + 6);
    g.fillStyle = TX.C.glow; g.font = 'italic 900 110px Archivo'; g.textAlign = 'right'; g.fillText(`−${Math.round((1 - v / a) * 100)}%`, w - 40, h / 2 + 6); g.textAlign = 'left'; cntTex.needsUpdate = true; };
  // ---------- CTA board ----------
  const board = new THREE.Group(); board.position.set(0, 9.4, 6); scene.add(board);
  const BW2 = 3.0, BH2 = BW2 * 1500 / 1080;
  board.add(new THREE.Mesh(new THREE.PlaneGeometry(BW2, BH2), new THREE.MeshBasicMaterial({ map: TX.ctaBoard(logo, 'GAME'), toneMapped: false })));
  const bback = new THREE.Mesh(new RoundedBoxGeometry(BW2 + 0.12, BH2 + 0.12, 0.1, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#16161c', metalness: 0.4 })); bback.position.z = -0.07; board.add(bback);
  const bx = (px) => (px - 540) / 360, by = (py) => (750 - py) / 360;
  const BTN = [['FOLLOW', '＋', 'FOLLOWING', '✓', 290, 790], ['LIKE', '♥', 'LIKED', '♥', 790, 790], ['SHARE', '➤', 'SHARED', '✓', 290, 975], ['SAVE', '⬇', 'SAVED', '✓', 790, 975]];
  const buttons = BTN.map(([a, ia, b, ib, x, y], k) => { const idle = TX.buttonTex(a, ia, '#ffffff'), done = k === 1 ? TX.buttonTex(b, ib, '#ff3b5c', '#ffffff') : TX.buttonTex(b, ib, TX.C.lime);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.454, 0.08), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#d8d8d8' })).concat([new THREE.MeshBasicMaterial({ map: idle, toneMapped: false }), new THREE.MeshStandardMaterial({ color: '#333' })]));
    const g = new THREE.Group(); g.position.set(bx(x), by(y), 0.08); g.add(m); board.add(g); return { g, m, idle, done }; });
  const sent = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.5), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: TX.canvasTex(900, 180, (g, w, h) => { g.fillStyle = '#fff'; TX.roundRect(g, 0, 0, w, h, 90); g.fill(); g.fillStyle = '#05040a'; g.textAlign = 'center'; g.textBaseline = 'middle'; TX.fit(g, '✓ "GAME" COMMENTED', w - 120, 76, 'italic 900 {}px Archivo'); g.fillText('✓ "GAME" COMMENTED', w / 2, h / 2 + 4); }) }));
  sent.position.set(0, by(1180), 0.035); board.add(sent);
  const arrow = new THREE.Shape(); [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.48], [0.23, -0.45], [0.16, -0.31], [0.29, -0.31]].forEach(([x, y], k) => (k ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  const cursor = new THREE.Group(); board.add(cursor);
  const cO = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#05040a' })); cO.scale.setScalar(1.18); cO.position.set(-0.025, 0.03, 0); cursor.add(cO);
  const cI = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#fff' })); cI.position.z = 0.002; cursor.add(cI);

  // ---------- captions ----------
  const CAP = await (await fetch('captions.json')).json();
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:0;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.041)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const captions = (t) => {
    let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(8,9,16,0.88)">${w.w}</span>`).join(' '); capKey = cid; }
    capBox.style.top = `${Math.round(H * 0.11)}px`;
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#07070c' : w.key ? TX.C.glow : '#fff'; sp.style.background = on ? TX.C.glow : 'rgba(8,9,16,0.88)'; });
  };

  // ---------- camera ----------
  const sp = (i) => screens[i].g.position.clone();
  const face = (i, back = 18) => ({ p: sp(i).add(screens[i].n.clone().multiplyScalar(back)).add(new V3(0, -0.8, 0)), l: sp(i) });
  const HOOK = (d, side = 0) => ({ p: sp(0).add(screens[0].n.clone().multiplyScalar(d)).add(screens[0].right.clone().multiplyScalar(side)), l: sp(0).add(screens[0].right.clone().multiplyScalar(side * 0.6)) });
  const WALL = (z = 19, y = 12) => ({ p: new V3(0, y, z), l: new V3(0, 7.5, -6) });
  const CORE = (i) => { const c = core.position, d = sp(i).sub(c).normalize(), side = new V3(-d.z, 0, d.x).normalize(); return { p: c.clone().sub(d.clone().multiplyScalar(3.4)).add(side.multiplyScalar(i === 1 ? -1.9 : 1.9)).add(new V3(0, 1.1, 0)), l: c.clone().lerp(sp(i), 0.62) }; };   // over the core's shoulder, the beam flies to the screen
  const ISL = (a, r = 15, y = 7.5, ly = 1) => ({ p: new V3(Math.sin(a) * r, y, Math.cos(a) * r), l: new V3(0, ly, 0) });
  const LS = Object.fromEntries(CAP.lines.map((l) => [l.id, l.chunks[0][0].t0]));
  // hard cuts on the line starts: each repo's layer opens on a new framing (the lens blur skips them)
  const CUT = { sc: LS.r05 - 0.05, tr: LS.r06 - 0.05, jo: LS.r07 - 0.05, nav: LS.r09 - 0.05, mo: LS.r10 - 0.05, cta: LS.cta - 0.08 };
  const CUTS = Object.values(CUT), J = 0.001, ENDK = B.presses[3] + 0.08;
  window.EVENTS = { cuts: [B.cut2, B.cut3, B.cut4, ...CUTS] };
  // the cards hand over exactly on the cuts
  CARDS[3].t[1] = CUT.sc; CARDS[4].t = [CUT.sc, CUT.tr]; CARDS[5].t = [CUT.tr, CUT.jo]; CARDS[6].t[0] = CUT.jo; CARDS[7].t[1] = CUT.nav; CARDS[8].t = [CUT.nav, CUT.mo]; CARDS[9].t[0] = CUT.mo;
  const KEYS = [
    [0, HOOK(5.5)], [B.pull, HOOK(4.9)], [B.hook_end + 0.2, WALL(21, 12.5)], [B.unity - 0.35, WALL(17, 11.5)],
    [B.unity, face(0)], [B.unreal - 0.12, face(0)], [B.unreal + 0.12, face(1)], [B.godot - 0.12, face(1)], [B.godot + 0.12, face(2)], [B.threejs - 0.12, face(2)], [B.threejs + 0.12, face(3)], [B.br - 0.2, face(3)],
    [B.br_unity, CORE(0)], [B.br_godot - 0.1, CORE(0)], [B.br_godot + 0.15, CORE(2)], [B.br_unreal - 0.1, CORE(2)], [B.br_unreal + 0.15, CORE(1)], [B.codex + 0.4, CORE(1)], [B.live + 0.3, WALL(15, 13)], [CUT.sc, WALL(14, 12)],
    [CUT.sc + J, ISL(0.42, 18, 10.5, 0.6)], [B.textures + 0.3, ISL(0.5, 16, 8)], [B.models + 0.6, { p: new V3(1.6, 4.6, 13.2), l: new V3(0, 1.0, 4.4) }], [CUT.tr, { p: new V3(1.3, 4.4, 12.6), l: new V3(0, 1.0, 4.4) }],
    [CUT.tr + J, ISL(1.15, 11.5, 3.8, 1.4)], [B.km, ISL(0.8, 14, 3.2, 2.6)], [CUT.jo, ISL(0.72, 14.3, 3.0, 2.7)],
    [CUT.jo + J, ISL(0.3, 10, 1.5, 3.2)], [B.jolt + 0.6, ISL(0.35, 10, 1.6, 3.0)], [B.death + 0.6, ISL(-0.3, 12, 4.2, 1.2)], [B.ozz, ISL(-0.6, 13, 5, 1.5)], [CUT.nav, ISL(-0.72, 12.2, 5.4, 1.4)],
    [CUT.nav + J, { p: new V3(-18.5, 16, -0.6), l: new V3(-3.6, 0, -3.2) }], [B.path, { p: new V3(-17, 14, 0.4), l: new V3(-3.0, 0, -3.4) }], [CUT.mo, { p: new V3(-15, 12.5, 1.4), l: new V3(-0.4, 0, -3.3) }],
    [CUT.mo + J, { p: new V3(0.6, 3.5, 16.4), l: new V3(0, 1.0, 4.6) }], [B.gltfpack, { p: new V3(0, 3.0, 14.6), l: new V3(0, 1.0, 4.6) }], [B.flex - 0.1, { p: new V3(0.5, 2.7, 13.8), l: new V3(0, 1.0, 4.6) }], [B.studio + 0.2, WALL(24, 14)], [CUT.cta, WALL(22.5, 13.2)],
    [CUT.cta + J, { p: new V3(0, 9.75, 13.8), l: new V3(0, 9.4, 6) }], [B.cta + 0.6, { p: new V3(0, 9.55, 12.4), l: new V3(0, 9.4, 6) }], [ENDK, { p: new V3(0, 9.55, 11.9), l: new V3(0, 9.4, 6) }], [TL.duration + 1, { p: new V3(0, 9.55, 11.9), l: new V3(0, 9.4, 6) }],
  ];

  function camAt(t) {
    let q;
    if (t < B.pull) {   // hook: a punch-in on every montage cut, alternating sides
      const cs = [B.cut1, B.cut2, B.cut3, B.cut4, B.pull]; let c = 0; while (c < 3 && t >= cs[c + 1]) c++;
      const u = eOut(lin(t, c ? cs[c] : 0, cs[c + 1])); q = HOOK(mix(5.5, 4.9, u), (c % 2 ? 1 : -1) * mix(0.3, 0, u));
    } else { let k = 0; while (k < KEYS.length - 2 && t > KEYS[k + 1][0]) k++;
      const [t0, a] = KEYS[k], [t1, b] = KEYS[k + 1], u = eIO(lin(t, t0, t1)); q = { p: a.p.clone().lerp(b.p, u), l: a.l.clone().lerp(b.l, u) }; }
    const dm = (1 - 0.7 * lin(t, B.cta, B.cta + 0.6)) * (1 - lin(t, B.presses[3] - 0.35, ENDK)), d = Math.sin(t * 0.7) * 0.25 * dm; q.p.x += d; q.p.y += Math.cos(t * 0.5) * 0.12 * dm;   // never dead-still
    return q;
  }
  const speedAt = (t) => CUTS.some((c) => Math.abs(c - t) < 0.02) ? 0 : camAt(t + 1 / 120).p.distanceTo(camAt(t - 1 / 120).p) * 60;

  // ---------- what each screen shows ----------
  function screenSrc(i, t) {
    if (i === 0) { if (t < B.cut2) return ['hk_unity', B.cut1]; if (t < B.cut3) return ['hk_ue5b', B.cut2]; if (t < B.cut4) return ['hk_godot', B.cut3]; if (t < B.pull) return ['hk_three', B.cut4];
      if (t >= B.br_unity && t < B.flex) return ['unitymcp', B.br_unity]; return ['unity', B.pull]; }
    if (i === 1) { if (t >= B.br_unreal && t < B.flex) return ['still:unreal_caps', 0]; return ['ue5', B.unreal]; }
    if (i === 2) { if (t >= B.br_godot && t < B.flex) return ['godotai', B.br_godot]; return ['godot', B.godot]; }
    return ['threejs', B.threejs];
  }
  const onAt = [0, B.unreal, B.godot, B.threejs];
  function plan(t) { const need = []; screens.forEach((s, i) => { const [k, t0] = screenSrc(i, t); if (!k.startsWith('still:') && t >= onAt[i] - 0.05) need.push([seqs[k], seqs[k].idx(t0, t)]); });
    if (t >= B.ozz - 0.2 && t < B.nav + 0.3) OZZ.forEach((k, j) => need.push([seqs[k], seqs[k].idx(B.ozz + j * 0.3, t)])); return need; }

  // ---------- seek ----------
  function update(t) {
    const fr = Math.round(t * TL.fps), cp = camAt(t); camera.position.copy(cp.p); camera.lookAt(cp.l); camera.updateMatrixWorld(true);
    const spd = speedAt(t); lens.uniforms.uBlur.value = clamp((spd - 6) / 18, 0, 1) * 0.06; lens.uniforms.uCA.value = clamp((spd - 6) / 18, 0, 1) * 0.01; lens.uniforms.uSeed.value = (t > ENDK ? 0 : fr % 97) * 13.7;   // the grain holds still in the resolved end hold
    lens.uniforms.uFlash.value = [B.cut2, B.cut3, B.cut4].some((c) => t >= c && t < c + 0.05) ? 0.35 : t >= B.jolt && t < B.jolt + 0.06 ? 0.2 : 0;
    // sky + fog: editor void → dusk on "skyboxes"
    const sky = eIO(lin(t, B.skyboxes, B.skyboxes + 0.7)); skyMat.uniforms.uSky.value = Math.max(sky, t < B.textures ? 0 : 0); scene.fog.color.setRGB(mix(0.05, 0.30, sky), mix(0.055, 0.21, sky), mix(0.075, 0.30, sky)); gridMat.uniforms.uA.value = 1 - sky;
    hemi.intensity = mix(0.45, 0.7, sky); sun.intensity = mix(1.2, 2.6, sky); clouds.forEach((c) => (c.material.opacity = 0.6 * sky));
    // ground: grid → painted on "textures"; terrain on "pahaad"; grass on "ghaas"
    const tex = lin(t, B.textures, B.textures + 0.6); if (groundTex.userData.last !== Math.round(tex * 30)) { drawGround(tex); groundTex.userData.last = Math.round(tex * 30); }
    ground.material.emissiveIntensity = mix(0.45, 0.0, tex);
    const tu = eIO(lin(t, B.hills - 0.1, B.hills + 0.9)); if (ground.userData.tu !== tu) { setTerrain(tu); ground.userData.tu = tu; }
    const dummy = new THREE.Object3D();
    gpts.forEach(([x, h, z, rot, s, r], k) => { const g = eOut(lin(t, B.grass + r * 0.05, B.grass + 0.35 + r * 0.05)); dummy.position.set(x, h * tu, z); dummy.rotation.set(Math.sin(t * 1.3 + rot) * 0.12, rot, 0); dummy.scale.set(1, Math.max(0.001, s * g), 1); dummy.updateMatrix(); grass.setMatrixAt(k, dummy.matrix); });
    grass.instanceMatrix.needsUpdate = true; grass.visible = t >= B.grass;
    // screens: power on with their engine's name, bridges swap the feed, headers swap
    screens.forEach((s, i) => {
      const on = i === 0 ? 1 : eOut(lin(t, onAt[i], onAt[i] + 0.25)); s.scr.scale.y = Math.max(0.02, on); s.scr.visible = on > 0.01; s.glow.intensity = on * 5;
      const [k] = screenSrc(i, t);
      if (k.startsWith('still:')) { const st = still[k.slice(6)]; if (s.mat.map !== st) { s.mat.map = st; s.mat.color.set('#fff'); s.mat.needsUpdate = true; coverUV(s.scr, st.image.width, st.image.height); } }
      else { const q = seqs[k]; if (s.mat.map !== q.tex) { s.mat.map = q.tex; s.mat.color.set('#fff'); s.mat.needsUpdate = true; coverUV(s.scr, q.w, q.h); } }
      s.mat.color.setScalar((k === 'still:unreal_caps' ? 0.7 : 1) + 0.6 * (1 - lin(t, onAt[i] + 0.05, onAt[i] + 0.4)) * (i ? 1 : 0));
      const br = [B.br_unity, B.br_unreal, B.br_godot, 1e9][i]; const hv = lin(t, br, br + 0.25) * (1 - lin(t, B.flex, B.flex + 0.3)); s.head2.material.opacity = hv; s.head.material.opacity = 1 - hv;
    });
    // agent core + beams
    const coreOn = eOut(lin(t, B.br - 0.2, B.br + 0.3)); core.visible = coreOn > 0.01 && t < B.flex + 0.5; core.scale.setScalar(Math.max(0.01, coreOn) * (1 + 0.04 * Math.sin(t * 6)));
    coreIn.rotation.set(t * 0.8, t * 1.1, 0); coreWire.rotation.set(-t * 0.5, t * 0.3, 0); coreRing.rotation.z = t * 1.5;
    beams.forEach((b, k) => { const t0 = [B.br_unity, B.br_godot, B.br_unreal][k], g = eOut(lin(t, t0 - 0.05, t0 + 0.35)); b.m.geometry.setDrawRange(0, Math.floor(b.n * g / 3) * 3); b.m.visible = g > 0 && t < B.sc + 0.4; b.m.material.opacity = 0.95 * (1 - lin(t, B.sc, B.sc + 0.4)); });
    // models drop in on "models"; meshoptimizer swaps them for the gltfpack'd twins with a scan
    models.forEach((m, k) => { const d = lin(t, B.models + k * 0.12, B.models + 0.55 + k * 0.12); m.holder.visible = d > 0; m.holder.position.y = m.ground * tu + (1 - backOut(clamp(d))) * 9;
      m.holder.rotation.y = 0.6 * k + 0.3 + (1 - eOut(clamp(d))) * 2.2; const sc = lin(t, B.gltfpack + k * 0.15, B.gltfpack + 0.55 + k * 0.15); m.orig.visible = sc < 0.5; m.packed.visible = sc >= 0.5;
      m.wire.forEach((w) => (w.material.opacity = Math.sin(Math.PI * sc) * 0.9)); m.ring.visible = sc > 0 && sc < 1; m.ring.position.y = m.size.y * eIO(sc); m.ring.material.opacity = Math.sin(Math.PI * sc); });
    // Jolt: the crates exist from "Jolt" on, posed by the real simulation
    const jf = Math.min(STEPS, Math.max(0, Math.floor((t - B.jolt) * 60))); const jon = t >= B.jolt; bodyMeshes.forEach((m) => (m.visible = jon)); if (jon) poseBodies(jf);
    // Recast: navmesh fades in on "raasta", crowd walks on "crowd"
    const nv = lin(t, B.path - 0.1, B.path + 0.5) * (1 - lin(t, B.mo + 0.4, B.mo + 1.0)); navObj.traverse((m) => { if (m.isMesh) m.material.opacity = 0.3 * nv; }); navObj.visible = nv > 0;
    pathLines.forEach((ln, i) => { const g = eOut(lin(t, B.path + i * 0.025, B.path + 0.55 + i * 0.025)) ; ln.visible = g > 0 && nv > 0; ln.geometry.setDrawRange(0, Math.floor(ln.userData.n * g / 3) * 3); ln.material.opacity = nv; });
    const cf = Math.min(nav.steps, Math.max(0, Math.floor((t - CROWD0) * 60))), con = t >= B.path;
    for (let i = 0; i < NA; i++) { const o = (cf * NA + i) * 3, o2 = (Math.max(0, cf - 6) * NA + i) * 3; const x = nav.frames[o], y = nav.frames[o + 1], z = nav.frames[o + 2], dx = x - nav.frames[o2], dz = z - nav.frames[o2 + 2];
      const pop = eOut(lin(t, B.path + i * 0.02, B.path + 0.3 + i * 0.02)); dummy.position.set(x, y, z); dummy.rotation.set(0, Math.atan2(dx, dz), 0); dummy.scale.setScalar(Math.max(0.001, pop)); dummy.updateMatrix(); agentsIM.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y + 0.04; dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); ringsIM.setMatrixAt(i, dummy.matrix); }
    agentsIM.instanceMatrix.needsUpdate = true; ringsIM.instanceMatrix.needsUpdate = true; agentsIM.visible = ringsIM.visible = con; if (agentsIM.instanceColor) agentsIM.instanceColor.needsUpdate = true;
    // Terrain3D panel over the hills
    const tp = eOut(lin(t, B.hills + 0.2, B.hills + 0.6)) * (1 - lin(t, CUT.jo - 0.3, CUT.jo)); t3d.g.visible = tp > 0.01; t3d.g.scale.setScalar(Math.max(0.01, tp));
    t3d.g.position.set(mix(0.5, 0.14, tp), 0.33, -2.2); t3d.g.rotation.set(0, -0.16, 0.02); t3dTag.visible = t >= B.km - 0.05;
    // ozz panels (live samples), stacked in front of the lens
    ozzP.forEach((p, j) => { const on = eOut(lin(t, [B.skeleton, B.blending, B.ik][j] - 0.15, [B.skeleton, B.blending, B.ik][j] + 0.2)) * (1 - lin(t, CUT.nav - 0.3, CUT.nav)); p.g.visible = on > 0.01;
      p.g.position.set((j - 1) * 0.36, 0.22 + (j === 1 ? 0.06 : 0) - (1 - on) * 0.5, -3.0 + j * 0.03); p.g.scale.setScalar(Math.max(0.01, on) * mix(1.25, 0.74, on)); p.g.rotation.set(0, 0, (1 - j) * 0.07); });   // a fan of the three live samples, newest on top
    // Jolt's games: Horizon Forbidden West + Death Stranding 2 (its README art)
    jcard.forEach((p, j) => { const tj = [B.horizon, B.death][j], on = eOut(lin(t, tj - 0.1, tj + 0.25)) * (1 - lin(t, B.ozz - 0.3, B.ozz)); p.g.visible = on > 0.01;
      p.g.position.set(j ? 0.28 : -0.28, 0.42 - j * 0.0, -2.3 + j * 0.05); p.g.scale.setScalar(Math.max(0.01, on)); p.g.rotation.set(0, j ? -0.2 : 0.2, j ? -0.04 : 0.04); });
    // repo cards
    CARDS.forEach((c) => { const on = eOut(lin(t, c.t[0] - 0.05, c.t[0] + 0.25)) * (1 - eIn(lin(t, c.t[1] - 0.25, c.t[1]))); c.m.visible = on > 0.01; c.m.position.set(mix(-0.4, 0, on), -0.64, -2.0); c.m.material.opacity = on; });
    // meshoptimizer counter
    const cu = eIO(lin(t, B.pct - 0.2, B.pct + 0.5)), cvis = lin(t, B.gltfpack, B.gltfpack + 0.2) * (1 - lin(t, B.flex, B.flex + 0.3)); cnt.visible = cvis > 0.01; cnt.position.set(0, 0.36, -2.0); cnt.material.opacity = cvis;
    if (cnt.userData.last !== Math.round(cu * 200)) { drawCnt(cu); cnt.userData.last = Math.round(cu * 200); }
    // CTA board
    const bi = eOut(lin(t, B.cta - 0.1, B.cta + 0.5)); board.visible = bi > 0.01; board.position.y = mix(2, 9.4, bi);
    const order = [B.comment, ...B.presses]; const tg = [[0, by(1180)], ...BTN.map(([, , , , x, y]) => [bx(x), by(y)])];
    buttons.forEach((b, k) => { const ui = eOut(lin(t, B.cta + 0.3 + k * 0.1, B.cta + 0.55 + k * 0.1)); const pt = B.presses[k], sq = t >= pt && t < pt + 0.1 ? 0.55 : 1;
      b.g.visible = ui > 0.01; b.g.scale.set(mix(2.0, 1, ui), mix(2.0, 1, ui), mix(2.0, 1, ui) * sq); b.m.material[4].map = t >= pt + 0.05 ? b.done : b.idle; });
    let cx = 1.9, cy = by(1350), cs = 2.4; const ent = eOut(lin(t, order[0] - 0.5, order[0] - 0.08));
    cx = mix(1.9, tg[0][0] + 0.12, ent); cy = mix(by(1420), tg[0][1] - 0.1, ent); cs = mix(2.4, 1, ent);
    for (let k = 1; k < order.length; k++) { const u2 = eIO(lin(t, order[k - 1] + 0.05, order[k] - 0.05)); if (u2 > 0) { cx = mix(tg[k - 1][0] + 0.12, tg[k][0] + 0.12, u2); cy = mix(tg[k - 1][1] - 0.1, tg[k][1] - 0.1, u2); } }
    const pressing = order.some((p) => t >= p && t < p + 0.08); cursor.visible = t > order[0] - 0.5; cursor.position.set(cx, cy, 0.3); cursor.scale.setScalar(cs * (pressing ? 0.86 : 1));
    const su = eOut(lin(t, B.comment + 0.05, B.comment + 0.25)); sent.visible = su > 0.01; sent.material.opacity = su;
    bloom.strength = mix(0.55, 0.22, lin(t, B.cta - 0.1, B.cta + 0.4));
    recap.forEach((m, k) => { const t0 = B.flex + k * 0.07, on = eOut(lin(t, t0, t0 + 0.22)) * (1 - eIn(lin(t, B.studio + 0.3, B.studio + 0.7))); m.visible = on > 0.01; m.material.opacity = on;
      m.position.set((k % 2 ? 0.27 : -0.27) + (1 - on) * (k % 2 ? 0.12 : -0.12), -0.06 - Math.floor(k / 2) * 0.1, -2.0); m.scale.setScalar(mix(1.6, 1, on)); });
    captions(t);
  }
  function draw() { composer.render(); }
  window.seek = async (t) => { const need = plan(t); await Promise.all(need.map(([s, i]) => s.load(i))); need.forEach(([s, i]) => s.draw(i)); update(t); draw(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
