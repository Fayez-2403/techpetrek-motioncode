// TEARDOWN BENCH: the post's "10 open-source tools" claim arrives as a sealed crate. On "teardown" it bursts; an X-ray on
// "company" shows every tool comes from one maker; then each tool is unscrewed and exploded on the bench to show its real
// output, its receipt (repo card or the real page) and the chip that really runs it, and the verdict is stamped on the
// post's own claim. Every beat is a word time from the voice (web/public/timeline.json, fitted by fit_timeline.py).
// Pure function of t: window.seek(t).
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
import { UNITS, buildUnit, LAYER_Z } from './units.js';

const V3 = THREE.Vector3;
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const eOut = (x) => 1 - Math.pow(1 - x, 4);
const eIn = (x) => x * x * x;
const eIO = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
const back = (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });

async function main() {
  const TL = await (await fetch('timeline.json')).json();
  const HK = TL.hook, UT = TL.units, VD = TL.verdict, CT = TL.cta;
  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Fredoka', 'fonts/Fredoka-VF.ttf', '300 700']]) {
    const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff);
  }
  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`;
  document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e7e5df');
  scene.fog = new THREE.Fog('#e7e5df', 22, 75);
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 220);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
  composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.35, 1.35));
  composer.addPass(new OutputPass());
  const lens = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uFlash: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uSeed, uFlash; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec2 c = vec2(0.5, 0.5), d = vUv - c; vec3 col;
        if (uBlur < 0.002) col = texture2D(tDiffuse, vUv).rgb;
        else { col = vec3(0.0); for (int i = 0; i < 10; i++) { float s = 1.0 - uBlur * float(i) / 9.0; col += texture2D(tDiffuse, c + d * s).rgb; } col /= 10.0; }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.2);
        col *= mix(1.0, 1.0 - smoothstep(0.35, 1.05, r) * 0.35, 1.0);
        col = mix(col, vec3(1.0), uFlash);
        col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.028;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  composer.addPass(lens);

  // ---------- assets ----------
  const counts = await (await fetch('seq/counts.json')).json();
  const seqs = {};
  await Promise.all(Object.keys(counts).map(async (name) => {
    const { n, fps } = counts[name];
    const imgs = await Promise.all([...Array(n)].map((_, i) => loadImg(`seq/${name}/${String(i).padStart(4, '0')}.jpg`)));
    const w = imgs[0].naturalWidth, h = imgs[0].naturalHeight;
    const tex = TX.canvasTex(w, h, () => {});
    let cur = -1;
    seqs[name] = { tex, n, fps, w, h, set(i) { i = clamp(Math.floor(i), 0, n - 1); if (i === cur) return; cur = i; tex.userData.g.drawImage(imgs[i], 0, 0, w, h); tex.needsUpdate = true; } };
    seqs[name].set(0);
  }));
  const stillList = [...UNITS.flatMap((u) => (u.screen.list || []).concat(u.screen.a ? [u.screen.a, u.screen.b] : [])), ...UNITS.filter((u) => u.page).map((u) => `pages/${u.page}`),
    ...[0, 1, 2, 3].map((k) => `hf/p${k}`)];
  const stillImgs = {}, texCache = {};
  await Promise.all([...new Set(stillList)].map(async (p) => { stillImgs[p] = await loadImg(`img/${p}.jpg`); const t = new THREE.Texture(stillImgs[p]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; texCache[p] = t; }));
  const logo = await loadImg('brand/techpe-trek.jpg');
  const skillNames = await (await fetch('skills.json')).json();
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
  const models = await Promise.all(['chest', 'biplane', 'rover', 'dragon'].map(async (n) => {
    const g = (await gl.loadAsync(`models/${n}.glb`)).scene;
    const bb = new THREE.Box3().setFromObject(g), sz = bb.getSize(new V3()), s = 0.52 / Math.max(sz.x, sz.y, sz.z);
    const wrapG = new THREE.Group(); g.scale.setScalar(s); g.position.set(-(bb.min.x + sz.x / 2) * s, -bb.min.y * s, -(bb.min.z + sz.z / 2) * s);
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    wrapG.add(g); return wrapG;
  }));
  const coverFit = (mesh, tex, align = 'center') => {
    const im = tex.image, pp = mesh.geometry.parameters; if (!im || !pp) return;
    const ia = (im.width || im.naturalWidth) / (im.height || im.naturalHeight), pa = pp.width / pp.height, uv = mesh.geometry.attributes.uv;
    let sx = 1, sy = 1; if (ia > pa) sx = pa / ia; else sy = ia / pa;
    const oy = align === 'top' ? (1 - sy) / 2 : 0;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, 0.5 + (uv.getX(k) - 0.5) * sx, 0.5 + (uv.getY(k) - 0.5) * sy + oy);
    uv.needsUpdate = true;
  };
  const ctx = { img: (p) => texCache[p], coverFit, models };

  // ---------- world: a light teardown studio ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 80), new THREE.MeshStandardMaterial({ color: '#d8d5cd', roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(40, -1.1, 0); floor.receiveShadow = true; scene.add(floor);
  const matTex = TX.benchMat();
  const bench = new THREE.Mesh(new THREE.BoxGeometry(112, 0.16, 5.6), [0, 1, 2, 3, 4, 5].map((k) => k === 2 ? new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.85 }) : new THREE.MeshStandardMaterial({ color: '#3a3a40', roughness: 0.5, metalness: 0.2 })));
  bench.position.set(38, -0.08, 0.8); bench.receiveShadow = true; scene.add(bench);
  const legM = new THREE.MeshStandardMaterial({ color: '#2b2b31', roughness: 0.5, metalness: 0.4 });
  for (let x = -14; x <= 92; x += 12) for (const z of [-1.7, 3.3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), legM); l.position.set(x, -0.6, z); scene.add(l); }
  const peg = new THREE.Mesh(new THREE.PlaneGeometry(130, 9), new THREE.MeshStandardMaterial({ map: TX.pegboard(), roughness: 0.95 }));
  peg.position.set(38, 3.4, -3.2); peg.receiveShadow = true; scene.add(peg);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9b4a8', 0.55));
  const key = new THREE.DirectionalLight('#fff6ea', 1.55);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 });
  key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#dfe8ff', 0.3); scene.add(fill, fill.target);

  // ---------- the 10 units ----------
  const SX = (i) => 5.5 * i;
  const units = UNITS.map((u, i) => { const b = buildUnit(u, i, ctx); scene.add(b.root); b.root.position.set(SX(i), 0, 0); return b; });
  units.forEach((b) => {                       // the verdict tag: what really runs this tool
    const kind = b.u.core, txt = kind === 'engine' ? 'ENGINE: SCENARIO · CU' : kind === 'data' ? 'FREE · CC BY 4.0' : kind === 'loops' ? 'FREE LOOPS · CANVAS' : 'COURSES · LESSONS';
    const tt = TX.canvasTex(1000, 200, (g, w, h) => { g.fillStyle = kind === 'engine' ? TX.C.accent : '#16161c'; TX.roundRect(g, 0, 0, w, h, 100); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; TX.fit(g, txt, w - 110, 84, 'italic 900 {}px Archivo'); g.fillText(txt, w / 2, h / 2 + 4); });
    b.vtag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.38), new THREE.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false, toneMapped: false })); b.root.add(b.vtag);
  });
  units.forEach((b) => {
    const s = b.u.screen;
    if (s.kind === 'imgs') { b.screenMesh.material.map = texCache[s.list[0]]; coverFit(b.screenMesh, texCache[s.list[0]]); }
    if (s.kind === 'seq') { b.screenMesh.material.map = seqs[s.seq].tex; coverFit(b.screenMesh, seqs[s.seq].tex); }
    if (s.kind === 'skills') { b.skills = TX.skillList(skillNames); b.screenMesh.material.map = b.skills; b.skills.userData.draw(0, 0); }
    if (s.kind === 'wipe') {
      const A = stillImgs[s.a], B = stillImgs[s.b];
      b.wipe = TX.canvasTex(A.naturalWidth, A.naturalHeight, () => {});
      b.wipe.userData.draw = (p) => {
        const { g, cv } = b.wipe.userData, w = cv.width, h = cv.height, x = Math.round(w * p);
        g.drawImage(B, 0, 0, w, h); g.save(); g.beginPath(); g.rect(x, 0, w - x, h); g.clip(); g.drawImage(A, 0, 0, w, h); g.restore();
        g.fillStyle = '#ffffff'; g.fillRect(x - 3, 0, 6, h);
        g.font = '800 30px Archivo'; const tag = (s2, xx) => { g.fillStyle = 'rgba(22,22,28,0.85)'; TX.roundRect(g, xx, 18, g.measureText(s2).width + 30, 46, 23); g.fill(); g.fillStyle = '#fff'; g.fillText(s2, xx + 15, 52); };
        if (x > 120) tag('AFTER', 18); if (x < w - 160) tag('BEFORE', w - 150);
        g.fillStyle = TX.C.accent; TX.roundRect(g, w - 260, h - 76, 240, 56, 28); g.fill(); g.fillStyle = '#fff'; g.font = '800 30px Archivo'; g.fillText('Remove · CU', w - 238, h - 38);
        b.wipe.needsUpdate = true;
      };
      b.wipe.userData.draw(0); b.screenMesh.material.map = b.wipe; coverFit(b.screenMesh, b.wipe);
    }
    if (s.kind === 'models') {
      const grid = TX.canvasTex(1024, 770, (g, w, h) => { g.fillStyle = '#eef0f2'; g.fillRect(0, 0, w, h); [0, 1, 2, 3].forEach((k) => { const im = stillImgs[`hf/p${k}`]; g.globalAlpha = 0.55; g.drawImage(im, (k % 2) * w / 2, Math.floor(k / 2) * h / 2, w / 2, h / 2); }); g.globalAlpha = 1;
        g.fillStyle = 'rgba(22,22,28,0.85)'; TX.roundRect(g, 20, h - 84, 560, 62, 31); g.fill(); g.fillStyle = '#fff'; g.font = '700 32px JB'; g.fillText('huggingface.co/datasets/…', 42, h - 42); });
      b.screenMesh.material.map = grid;
    }
  });

  // ---------- the crate (hook) ----------
  const CX = -10, CZ = 0.4, CS = 2.8;
  const crate = new THREE.Group(); crate.position.set(CX, 0, CZ); scene.add(crate);
  const cardM = (k) => new THREE.MeshStandardMaterial({ map: TX.cardboard(k), roughness: 0.92 });
  const panelDefs = [['front', [0, CS / 2, CS / 2], [0, 0, 0]], ['back', [0, CS / 2, -CS / 2], [0, Math.PI, 0]], ['left', [-CS / 2, CS / 2, 0], [0, -Math.PI / 2, 0]],
    ['right', [CS / 2, CS / 2, 0], [0, Math.PI / 2, 0]], ['top', [0, CS, 0], [-Math.PI / 2, 0, 0]]];
  const panels = panelDefs.map(([name, p, r], k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(CS, CS, 0.06), cardM(k + 1)); m.castShadow = true; m.receiveShadow = true;
    const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); g.add(m); crate.add(g);
    return { g, p: new V3(...p), r: new THREE.Euler(...r), name };
  });
  const claimTex = TX.claimLabel('@anstapnever · 10 tools · 10 links');
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.95 * 1100 / 900), new THREE.MeshStandardMaterial({ map: claimTex, roughness: 0.8 }));
  label.position.set(0, 0.05, 0.035); panels[0].g.add(label);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(CS - 0.1, 0.05, CS - 0.1), new THREE.MeshStandardMaterial({ color: '#cbb48c', roughness: 0.9 })); tray.position.y = 0.03; tray.receiveShadow = true; crate.add(tray);
  const MINI = 0.24, slot = (i) => new V3(CX + (-1.04 + (i % 5) * 0.52), 0.06, CZ + (i < 5 ? -0.55 : 0.6));
  // X-ray: a scanning sheet and a domain tag above each tool
  const scanMat = new THREE.MeshBasicMaterial({ color: '#9fd3ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), scanMat); scan.rotation.y = Math.PI / 2; scene.add(scan);
  const DOM = ['scenario.com', 'github · scenario-labs', 'scenario.com', 'scenario.com', 'scenario.com', 'github · scenario-labs', 'scenario.com', 'github · scenario-labs', 'hf · scenario-labs', 'learn.scenario.com'];
  const tags = DOM.map((d) => { const t = TX.canvasTex(560, 120, (g, w, h) => { g.fillStyle = 'rgba(22,22,28,0.92)'; TX.roundRect(g, 0, 0, w, h, 60); g.fill(); g.fillStyle = TX.C.glow; g.font = '700 46px JB'; g.textAlign = 'center'; g.textBaseline = 'middle'; TX.fit(g, d, w - 50, 46, '700 {}px JB'); g.fillText(d, w / 2, h / 2 + 2); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52 * 120 / 560), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); scene.add(m); return m; });
  const bigStamp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6 * 300 / 1100), new THREE.MeshBasicMaterial({ map: TX.stampTex('10 / 10 · SCENARIO', true), transparent: true, depthWrite: false, toneMapped: false }));
  bigStamp.position.set(CX, 0.09, CZ + 0.02); bigStamp.rotation.x = -Math.PI / 2; scene.add(bigStamp);

  // ---------- CTA board ----------
  const BX = SX(9) + 8.5, BZ = 0.2, BW2 = 3.0, BH2 = BW2 * 1500 / 1080, BY2 = 2.35;
  const board = new THREE.Group(); board.position.set(BX, 0, BZ); scene.add(board);
  const boardMat = new THREE.MeshBasicMaterial({ map: TX.ctaBoard(logo), toneMapped: false });
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW2, BH2), boardMat); boardMesh.position.y = BY2; board.add(boardMesh);
  const boardBack = new THREE.Mesh(new RoundedBoxGeometry(BW2 + 0.12, BH2 + 0.12, 0.1, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#16161c', roughness: 0.4, metalness: 0.3 }));
  boardBack.position.set(0, BY2, -0.07); boardBack.castShadow = true; board.add(boardBack);
  const bx = (px) => (px - 540) / 360, by = (py) => BY2 + (750 - py) / 360;
  const BTN = [['FOLLOW', '＋', 'FOLLOWING', '✓', 290, 790], ['LIKE', '♥', 'LIKED', '♥', 790, 790], ['SHARE', '➤', 'SHARED', '✓', 290, 975], ['SAVE', '⬇', 'SAVED', '✓', 790, 975]];
  const buttons = BTN.map(([a, ia, b, ib, x, y], k) => {
    const idle = TX.buttonTex(a, ia, '#ffffff'), done = k === 1 ? TX.buttonTex(b, ib, '#ff3b5c', '#ffffff') : TX.buttonTex(b, ib, TX.C.lime);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.454, 0.08), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#d8d8d8' })).concat([new THREE.MeshBasicMaterial({ map: idle, toneMapped: false }), new THREE.MeshStandardMaterial({ color: '#333' })]));
    const g = new THREE.Group(); g.position.set(bx(x), by(y), 0.08); g.add(m); board.add(g); return { g, m, idle, done };
  });
  const pillTex = TX.canvasTex(900, 180, (g, w, h) => { g.fillStyle = '#fff'; TX.roundRect(g, 0, 0, w, h, 90); g.fill(); });
  const pill = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.5), new THREE.MeshBasicMaterial({ map: pillTex, color: new THREE.Color(1.2, 1.5, 0.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  pill.position.set(0, by(1180), 0.03); board.add(pill);
  const bubble = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.5), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: TX.canvasTex(900, 180, (g, w, h) => { g.fillStyle = '#ffffff'; TX.roundRect(g, 0, 0, w, h, 90); g.fill(); g.fillStyle = '#05040a'; g.textAlign = 'center'; g.textBaseline = 'middle'; TX.fit(g, '✓ "STUDIO" COMMENTED', w - 120, 76, 'italic 900 {}px Archivo'); g.fillText('✓ "STUDIO" COMMENTED', w / 2, h / 2 + 4); }) }));
  bubble.position.set(0, by(1180), 0.035); board.add(bubble);
  const arrow = new THREE.Shape(); [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.48], [0.23, -0.45], [0.16, -0.31], [0.29, -0.31]].forEach(([x, y], k) => (k ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  const cursor = new THREE.Group(); board.add(cursor);
  const cOut = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#05040a' })); cOut.scale.setScalar(1.18); cOut.position.set(-0.025, 0.03, 0); cursor.add(cOut);
  const cIn = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#ffffff' })); cIn.position.z = 0.002; cursor.add(cIn);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.8, 0.9), transparent: true, opacity: 0, depthWrite: false })); board.add(ripple);

  // ---------- captions (dark pill backing: this is a light world) ----------
  const CAP = await (await fetch('captions.json')).json();
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:0;text-align:center;pointer-events:none;` +
    `font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.041)}px;line-height:1.5;color:#fff;letter-spacing:-0.01em`;
  stage.appendChild(capBox);
  let capKey = '';
  function captions(t) {
    let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) {
      const st = `display:inline-block;margin:0 0.06em;padding:0.04em 0.2em;border-radius:0.28em;background:rgba(22,22,28,0.9)`;
      capBox.innerHTML = ch.map((w) => `<span style="${st}">${w.w}</span>`).join(' '); capKey = cid;
    }
    capBox.style.top = `${Math.round(H * (t > CT.board_in[0] ? 0.075 : 0.12))}px`;
    [...capBox.children].forEach((sp, k) => {
      const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.1));
      sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.1, 1, u).toFixed(3)})`;
      const active = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = active ? '#16161c' : w.key ? TX.C.glow : '#ffffff';
      sp.style.background = active ? TX.C.glow : 'rgba(22,22,28,0.9)';
    });
  }

  // ---------- camera ----------
  const T_ = (i) => new V3(SX(i), 1.5, 0.85);
  const pose = (i, phi, dist = 6.4, up = 0.7) => { const t = T_(i); return { p: new V3(t.x + Math.sin(phi) * dist, t.y + up, t.z + Math.cos(phi) * dist), l: t.clone() }; };
  const PHI = 0.42;
  const HOOK0 = { p: new V3(CX + 0.12, 1.62, CZ + CS / 2 + 4.6), l: new V3(CX, 1.42, CZ + CS / 2) };
  const HOOK1 = { p: new V3(CX + 0.12, 1.55, CZ + CS / 2 + 4.15), l: new V3(CX, 1.42, CZ + CS / 2) };
  const TRAY = { p: new V3(CX + 1.1, 4.6, CZ + 4.3), l: new V3(CX + 0.05, 0.3, CZ + 0.1) };
  const VIEW = { p: new V3(SX(9) + 2.4, 2.3, 4.6), l: new V3(SX(6), 1.35, 0.5) };
  const FIN = { p: new V3(BX, BY2 + 0.42, BZ + 6.9), l: new V3(BX, BY2 + 0.34, BZ) };
  const blend = (a, b, u) => ({ p: a.p.clone().lerp(b.p, u), l: a.l.clone().lerp(b.l, u) });
  function camAt(t) {
    if (t < HK.explode) { const u = lin(t, 0, HK.explode); const q = blend(HOOK0, HOOK1, u); if (t > HK.shake) { const s = Math.sin(t * 61) * 0.012 * lin(t, HK.shake, HK.explode); q.p.x += s; q.p.y += Math.cos(t * 47) * 0.008; } return q; }
    if (t < HK.end + 0.1) { return blend(HOOK1, TRAY, eIO(lin(t, HK.explode, HK.explode + 1.1))); }
    const u0 = UT[0];
    if (t < u0.arrive[1]) {                     // follow unit 01 out of the crate as it grows to full size
      const v = eIO(lin(t, HK.end + 0.1, u0.arrive[1])), f = flightPos(0, t);
      const look = new V3(f.x, mix(0.4, 1.5, v) * f.s + f.y, f.z + 0.4 * v);
      const off = new V3(mix(TRAY.p.x - TRAY.l.x, 0, v), mix(TRAY.p.y - TRAY.l.y, 0.7, v), mix(TRAY.p.z - TRAY.l.z, 6.4 - 0.85 + 0.85, v));
      const q = { p: look.clone().add(off), l: look }; const end = pose(0, 0);
      const w = eIO(lin(t, u0.arrive[1] - 0.25, u0.arrive[1])); q.p.lerp(end.p, w); q.l.lerp(end.l, w); return q;
    }
    for (let k = 0; k < 10; k++) {
      const u = UT[k], nx = k < 9 ? UT[k + 1] : null;
      const end = nx ? nx.arrive[1] : VD.start + 0.1;
      if (t < end) {
        const drift = 0.2 * lin(t, u.explode[1], u.collapse[1]);
        const phi = PHI * eIO(lin(t, u.explode[0] - 0.1, u.explode[1] + 0.1)) + drift - (PHI - 0.12 + drift) * eIO(lin(t, u.collapse[0], u.collapse[1]));
        const here = pose(k, phi, 5.5 - 0.3 * lin(t, u.explode[1], u.collapse[0]));
        if (!nx || t < u.leave[0]) return here;
        const nxt = pose(k + 1, 0), vl = eIO(lin(t, u.leave[0], u.leave[0] + 0.3)), vp = eIO(lin(t, u.leave[0] + 0.06, nx.arrive[1]));
        const q = { p: here.p.clone().lerp(nxt.p, vp), l: here.l.clone().lerp(nxt.l, vl) }; q.p.y += Math.sin(Math.PI * vp) * 0.35; return q;
      }
    }
    // verdict: whip back down the bench, then a parade along the front of all ten opened units into the CTA board
    const parade = (x) => ({ p: new V3(x, 2.9, 7.4), l: new V3(x + 6.8, 1.35, 0.4) });
    const P0 = SX(5) - 3.5, P1 = BX - 8.5, w0 = VD.start + 0.1, w1 = VD.start + 0.7;
    if (t < w1) return blend(pose(9, 0.12), parade(P0), eIO(lin(t, w0, w1)));
    if (t < CT.board_in[0]) return parade(mix(P0, P1, lin(t, w1, CT.board_in[0])));
    const v = eIO(lin(t, CT.board_in[0], CT.board_in[1] + 0.35));
    const q = blend(parade(P1), FIN, v);
    q.p.z -= lin(t, CT.board_in[1], CT.end) * 0.5; return q;
  }
  function flightPos(i, t) {                   // each tool flies from its crate slot to its station, unit 01 last-in-line but slowest
    const dur = i === 0 ? UT[0].arrive[1] - HK.end - 0.15 : 0.7 + Math.min(0.5, i * 0.05);
    const t0 = i === 0 ? HK.end + 0.1 : HK.end + 0.05 + i * 0.07;
    const fl = eIO(lin(t, t0, t0 + dur)), from = slot(i);
    return { x: mix(from.x, SX(i), fl), y: mix(from.y, 0, fl) + Math.sin(Math.PI * fl) * (i === 0 ? 0.6 : 1.4 + i * 0.25), z: mix(from.z, 0, fl), s: mix(MINI, 1, fl) };
  }
  const speedAt = (t) => camAt(t + 1 / 120).p.distanceTo(camAt(t - 1 / 120).p) * 60;

  // ---------- seek ----------
  const tmp = new V3();
  function unitState(b, t) {
    const u = UT[b.i];
    const vd = lin(t, VD.start + b.i * 0.06, VD.start + 0.5 + b.i * 0.06);
    const ex = Math.max(eOut(lin(t, u.explode[0], u.explode[1])) * (1 - eIn(lin(t, u.collapse[0], u.collapse[1]))), eOut(vd));
    return { u, ex, un: lin(t, u.unscrew[0], u.unscrew[1]), coverU: lin(t, u.explode[0], u.explode[1] + 0.15), a: t - u.explode[1], vd };
  }
  function update(t) {
    const fr = Math.round(t * TL.fps);
    const cp = camAt(t); camera.position.copy(cp.p); camera.lookAt(cp.l);
    const inParade = t > VD.start + 0.7 && t < CT.board_in[0];
    lens.uniforms.uBlur.value = clamp((speedAt(t) - 4) / 10, 0, 1) * (inParade ? 0.012 : 0.05);
    lens.uniforms.uSeed.value = (fr % 97) * 13.7;
    lens.uniforms.uFlash.value = t >= HK.explode && t < HK.explode + 0.1 ? 0.5 * (1 - lin(t, HK.explode, HK.explode + 0.1)) : 0;
    key.position.copy(cp.l).add(new V3(-4, 8, 6)); key.target.position.copy(cp.l); fill.position.copy(cp.l).add(new V3(5, 4, 4)); fill.target.position.copy(cp.l);
    const wide = lin(t, VD.start, VD.start + 1.2) * (1 - lin(t, CT.board_in[0], CT.board_in[1]));
    Object.assign(key.shadow.camera, { left: -6 - wide * 40, right: 6 + wide * 40, top: 6 + wide * 10, bottom: -6 - wide * 10 }); key.shadow.camera.updateProjectionMatrix();
    // crate: shake, burst on "teardown"; label ring on "open-source"
    const mk = lin(t, HK.open_word - 0.05, HK.open_word + 0.5);
    if (claimTex.userData.last !== Math.round(mk * 40)) { claimTex.userData.draw(mk); claimTex.userData.last = Math.round(mk * 40); }
    const shake = t > HK.shake && t < HK.explode ? lin(t, HK.shake, HK.explode) : 0;
    crate.rotation.set(Math.sin(t * 53) * 0.02 * shake, 0, Math.sin(t * 71) * 0.025 * shake);
    const ft = Math.max(0, t - HK.explode);
    panels.forEach((pn, k) => {
      const dir = pn.p.clone().setY(0).normalize(); if (pn.name === 'top') dir.set(0.2, 0, -0.3);
      if (pn.name === 'front') dir.set(-0.8, 0, 0.25).normalize();   // peel off up-left, never across the lens
      const v0 = 5.5 + k * 0.4, up = pn.name === 'top' ? 7.5 : pn.name === 'front' ? 5.2 : 3.6;
      const tt = Math.min(ft, 0.9);
      pn.g.position.set(pn.p.x + dir.x * v0 * tt, Math.max(pn.p.y * (pn.name === 'top' ? 1 : 0.5), pn.p.y + up * tt - 4.9 * tt * tt), pn.p.z + dir.z * v0 * tt);
      pn.g.rotation.set(pn.r.x + tt * (2.2 + k), pn.r.y + tt * (k % 2 ? 1.3 : -1.3), pn.r.z + tt * 0.8);
      pn.g.visible = ft < 0.95;
    });
    // X-ray + stamp
    const xr = lin(t, HK.xray, HK.xray + 0.75);
    scan.visible = xr > 0 && xr < 1; scan.position.set(CX - 1.45 + xr * 2.9, 0.75, CZ); scanMat.opacity = 0.35 * Math.sin(Math.PI * xr);
    tags.forEach((m, i) => {
      const s = slot(i), on = eOut(lin(t, HK.xray + 0.05 + (s.x - (CX - 1.45)) / 2.9 * 0.75, HK.xray + 0.25 + (s.x - (CX - 1.45)) / 2.9 * 0.75));
      m.visible = on > 0 && t < HK.end + 0.2; m.scale.setScalar(on); m.position.set(s.x, 0.95 + (i < 5 ? 0 : 0.0), s.z + 0.12); m.lookAt(camera.position);
    });
    const sp = lin(t, HK.stamp - 0.06, HK.stamp + 0.12);
    bigStamp.visible = sp > 0 && t < HK.end + 0.35; bigStamp.scale.setScalar(mix(2.2, 1, eOut(sp))); bigStamp.material.opacity = Math.min(1, sp * 3) * (1 - lin(t, HK.end, HK.end + 0.35));
    bigStamp.position.set(CX + 0.1, 1.25, CZ + 0.9); bigStamp.lookAt(camera.position); bigStamp.rotateZ(-0.07);
    // units
    for (const b of units) {
      const s = unitState(b, t), u = s.u, i = b.i;
      // flight from the crate to the station
      const f = flightPos(i, t);
      b.root.position.set(f.x, f.y, f.z); b.root.scale.setScalar(f.s); b.root.visible = t >= HK.explode - 0.01;
      // layers
      b.core.position.z = 0.02 + LAYER_Z.core * s.ex; b.code.position.z = 0.2 + LAYER_Z.code * s.ex; b.scr.position.z = 0.28 + LAYER_Z.screen * s.ex; b.scr.position.y = 0.12 * s.ex;
      // screws: three turns out, then they drop on the bench
      b.screws.forEach((sc, k) => {
        const off = eOut(s.un), fly = lin(t, u.unscrew[1], u.unscrew[1] + 0.3);
        const x0 = k % 2 ? 0.86 : -0.86, y0 = k < 2 ? 1.22 : -1.22;
        sc.rotation.z = -s.un * Math.PI * 6 - fly * 9;
        sc.position.set(x0 * (1 + fly * 0.7), y0 + fly * 0.5 - fly * fly * 1.6, 0.05 + off * 0.28 + fly * 0.7);
        sc.visible = fly < 1; sc.scale.setScalar(1 - fly * 0.4);
      });
      // cover: lifts off and lies on the bench in front
      const cu = s.coverU;
      const lift = eOut(lin(cu, 0, 0.4)), land = eIO(lin(cu, 0.3, 1));
      b.cover.position.set(0, mix(1.5, 0.06, land) + lift * 0.25 * (1 - land), mix(0.36 + lift * 0.7, 2.25, land));
      b.cover.rotation.set(mix(0, -Math.PI / 2, land), 0, mix(0, 0.06, land));
      // stamp on the cover
      const st = lin(t, u.stamp - 0.05, u.stamp + 0.12);
      b.stamp.visible = st > 0; b.stamp.scale.setScalar(mix(1.9, 1, eOut(st))); b.stamp.material.opacity = Math.min(1, st * 3);
      b.stamp.position.set(0.0, 0.12, 2.5); b.stamp.rotation.z = (i % 2 ? 0.07 : -0.07);
      // the engine chip lights while its unit is open, again on "credits", and for everyone on "Scenario" in the verdict
      const open = t > u.explode[1] && t < u.collapse[1];
      const k2 = u.key2 && u.id === 't02' ? Math.exp(-Math.max(0, t - u.key2) * 2.5) * (t > u.key2 ? 1 : 0) : 0;
      const vdE = t > VD.engine ? 1 : 0;
      const vdW = t > VD.engine ? Math.min(1, (t - VD.engine - (9 - i) * 0.07) / 0.2) : 0;
      b.chipMat.emissiveIntensity = UNITS[i].core === 'engine' ? (open ? 0.65 : 0) + k2 * 1.2 + clamp(vdW) * 2.2 : 0;
      const vt = (t > VD.start + 0.6 ? eOut(clamp((camera.position.x - (SX(b.i) - 7.5)) / 1.1)) : 0) * (1 - lin(t, CT.board_in[1], CT.board_in[1] + 0.3));
      b.vtag.visible = vt > 0.01; b.vtag.scale.setScalar(mix(1.6, 1, vt)); b.vtag.material.opacity = vt; b.vtag.position.set(0, 3.3, 1.0); b.vtag.lookAt(camera.position);
      // callouts with their own pop
      b.calls.forEach((m, k) => {
        const on = eOut(lin(t, u.explode[1] + 0.05 + k * 0.35, u.explode[1] + 0.3 + k * 0.35)) * (1 - lin(t, u.collapse[0] - 0.1, u.collapse[0] + 0.15));
        m.visible = on > 0.01; m.scale.setScalar(mix(0.6, 1, on)); m.material.opacity = on;
        m.position.set(k === 0 ? 0.45 : 0.3, k === 0 ? 0.98 : 0.56, k === 0 ? 2.0 : 2.18); m.lookAt(camera.position);
      });
      // the screen's real output
      const a = Math.max(0, s.a), sc = UNITS[i].screen;
      if (sc.kind === 'imgs') { const idx = Math.floor(a / sc.every) % sc.list.length; b.screenMesh.material.map = texCache[sc.list[idx]]; }
      if (sc.kind === 'seq') { const q = seqs[sc.seq]; q.set(a * q.fps); }
      if (sc.kind === 'skills') { const key2 = Math.round(a * 30); if (b.skills.userData.last !== key2) { b.skills.userData.draw(clamp(a / 2.6), Math.round(86 * eOut(lin(a, 0.1, 1.3)))); b.skills.userData.last = key2; } }
      if (sc.kind === 'wipe') { const p = 1 - eIO(lin(a, 0.6, 1.6)); const key2 = Math.round(p * 200); if (b.wipe.userData.last !== key2) { b.wipe.userData.draw(p); b.wipe.userData.last = key2; } }
      if (sc.kind === 'models') b.models.forEach((m, k) => { m.rotation.y = t * 0.9 + k; m.position.z = s.ex * (0.2 + 0.32 * eOut(lin(a, k * 0.12, 0.4 + k * 0.12))) - 0.1 * (1 - s.ex); m.position.x = -0.66 + k * 0.44; m.position.y = 1.32; m.visible = s.ex > 0.15; });
      if (b.counter) { const n = Math.min(13, 1 + Math.floor(a / sc.every)); const m = b.counter.userData.mesh; m.visible = s.ex > 0.5 && t < u.collapse[1]; m.position.set(0.55, 2.55, 1.75); m.lookAt(camera.position);
        if (b.counter.userData.last !== n) { b.counter.userData.draw(String(n), n === 13 ? 'angles · 1 take' : 'angle'); b.counter.userData.last = n; } }
    }
    // CTA board
    const bi = eOut(lin(t, CT.board_in[0], CT.board_in[1]));
    board.visible = bi > 0; board.position.y = mix(-4.5, 0, bi);
    const presses = [...CT.presses];
    const order = [CT.comment, ...presses];
    buttons.forEach((b, k) => {
      const ui = eOut(lin(t, CT.board_in[1] + k * 0.12, CT.board_in[1] + 0.3 + k * 0.12));
      const pt = presses[k], sq = t >= pt && t < pt + 0.1 ? 0.55 : 1;
      b.g.visible = ui > 0; b.g.scale.set(mix(2.2, 1, ui), mix(2.2, 1, ui), mix(2.2, 1, ui) * sq); b.g.position.z = 0.08 + (1 - ui) * 0.6;
      b.m.material[4].map = t >= pt + 0.05 ? b.done : b.idle;
    });
    const tg = [[0, by(1180)], ...BTN.map(([, , , , x, y]) => [bx(x), by(y)])];
    let cx = 1.9, cy = by(1350), cs = 2.6;
    const ent = eOut(lin(t, order[0] - 0.6, order[0] - 0.12));
    cx = mix(1.9, tg[0][0] + 0.12, ent); cy = mix(by(1400), tg[0][1] - 0.1, ent); cs = mix(2.6, 1, ent);
    for (let k = 1; k < order.length; k++) { const u2 = eIO(lin(t, order[k - 1] + 0.1, order[k] - 0.08)); if (u2 > 0) { cx = mix(tg[k - 1][0] + 0.12, tg[k][0] + 0.12, u2); cy = mix(tg[k - 1][1] - 0.1, tg[k][1] - 0.1, u2); } }
    const pressing = order.some((p) => t >= p && t < p + 0.08);
    cursor.visible = t > order[0] - 0.6; cursor.position.set(cx, cy, 0.3); cursor.scale.setScalar(cs * (pressing ? 0.86 : 1));
    const lastP = order.filter((p) => t >= p).pop();
    if (lastP !== undefined) { const u3 = (t - lastP) / 0.4; ripple.visible = u3 < 1; ripple.material.opacity = (1 - u3) * 0.9; ripple.scale.setScalar(1 + u3 * 3); const k = order.indexOf(lastP); ripple.position.set(tg[k][0], tg[k][1], 0.2); } else ripple.visible = false;
    pill.material.opacity = t >= CT.comment ? 0.55 * Math.exp(-(t - CT.comment) * 2.2) : 0;
    const bu = eOut(lin(t, CT.comment + 0.06, CT.comment + 0.26)); bubble.visible = bu > 0; bubble.scale.set(mix(1.12, 1, bu), mix(1.12, 1, bu), 1); bubble.material.opacity = bu;
    captions(t);
  }

  function draw() { composer.render(); }
  window.seek = async (t) => { update(t); draw(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  window.EVENTS = { units: UT, hook: HK, verdict: VD, cta: CT };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
