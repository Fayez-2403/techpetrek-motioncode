// REPO STUDIO: one continuous camera flight over a blueprint table. 17 stations, each drawn as a glowing hologram by a pen,
// 3D-printed in clay by a scan ring, painted by a lime ring, then switched on to show that repo's REAL output. Finale: the
// dashed path lights gold into the Tech pe Trek CTA board, and a cursor presses Follow, Like, Share, Save.
// Every frame is a pure function of t: window.seek(t) (async; resolves after the frame is drawn). ?t=12.3 shows one still.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { Pane } from 'tweakpane';
import { ORDER, build } from './stations.js';
import * as TX from './textures.js';

const V3 = THREE.Vector3;
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), PX = H / 960;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const eOut = (x) => 1 - Math.pow(1 - x, 5);                 // land: most travel early, long tail
const eIn = (x) => x * x * x;                                // leave: accelerate away
const eIO = (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2);
const sstep = (x) => x * x * x * (x * (x * 6 - 15) + 10);

const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });

async function main() {
  const TL = await (await fetch('timeline.json')).json();
  const ST = TL.station, FN = TL.finale;
  const Tst = (i) => ST.first + i * ST.step;
  const HK = TL.hook;
  // a station's own clock: fully alive in the flash-forward, its build played backwards in the rewind (far stations first,
  // so the wave chases the camera home), then real time
  function stTime(i, t) {
    const T = Tst(i);
    if (t >= HK.rewind[1]) return t;
    const A0 = T + 2.6 + HK.flash[1];
    if (t < HK.rewind[0]) return T + 2.6 + t;
    const k = (16 - i) / 16, span = HK.rewind[1] - HK.rewind[0] - 0.32;
    const u = eIn(clamp((t - HK.rewind[0] - k * 0.3) / span));
    return u < 0.15 ? mix(A0, T + ST.alive, u / 0.15) : mix(T + ST.alive, T + ST.sketch[0] - 0.05, (u - 0.15) / 0.85);
  }

  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Fredoka', 'fonts/Fredoka-VF.ttf', '300 700']]) {
    const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff);
  }

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`;
  document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const css = new CSS3DRenderer(); css.setSize(W, H);
  css.domElement.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none';
  stage.appendChild(css.domElement);
  // word-level captions (Roman Hinglish), timed to the voice: web/public/captions.json from scripts/audio/fit_timeline.py
  const CAP = await (await fetch('captions.json')).json();
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.07)}px;width:${Math.round(W * 0.86)}px;top:0;text-align:center;pointer-events:none;` +
    `font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.045)}px;line-height:1.14;color:#fff;letter-spacing:-0.01em`;
  stage.appendChild(capBox);
  let capKey = '';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0a10');
  scene.fog = new THREE.FogExp2('#0c0a10', 0.022);
  const camera = new THREE.PerspectiveCamera(56, W / H, 0.05, 260);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;

  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.45, 1.02);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const lens = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uCA: { value: 0 }, uGrain: { value: 0.035 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uVig: { value: 0.55 }, uRew: { value: 0 }, uRoll: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uCA, uGrain, uSeed, uVig, uRew, uRoll; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec2 uv = vUv;
        if (uRew > 0.001) { float band = floor(uv.y * 96.0); uv.x += (hash(vec2(band, uSeed)) - 0.5) * 0.04 * uRew + sin(uv.y * 40.0 + uSeed) * 0.004 * uRew; }
        vec2 c = vec2(0.5, 0.52); vec2 d = uv - c; vec3 col;
        if (uBlur < 0.002 && uCA < 0.0005) col = texture2D(tDiffuse, uv).rgb;
        else { col = vec3(0.0); for (int i = 0; i < 12; i++) { float k = float(i) / 11.0; float s = 1.0 - uBlur * k;
          col.r += texture2D(tDiffuse, c + d * s * (1.0 + uCA)).r; col.g += texture2D(tDiffuse, c + d * s).g; col.b += texture2D(tDiffuse, c + d * s * (1.0 - uCA)).b; }
          col /= 12.0; }
        if (uRew > 0.001) {
          float y = fract(vUv.y + uRoll); float roll = smoothstep(0.07, 0.0, abs(y - 0.5));
          col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))), 0.35 * uRew);
          col += roll * uRew * (0.25 + 0.5 * hash(vec2(floor(vUv.x * uRes.x * 0.5), uSeed)));
          col += (hash(floor(vUv * uRes * 0.5) + uSeed * 1.7) - 0.5) * 0.18 * uRew;
        }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.15);
        col *= mix(1.0, smoothstep(1.05, 0.28, r), uVig);
        col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * uGrain;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  composer.addPass(lens);

  // ---------- assets ----------
  const counts = await (await fetch('seq/counts.json')).json();
  const seqs = {};
  await Promise.all(Object.keys(counts).map(async (name) => {
    const n = counts[name];
    const imgs = await Promise.all([...Array(n)].map((_, i) => loadImg(`seq/${name}/${String(i).padStart(4, '0')}.jpg`)));
    const w = imgs[0].naturalWidth, h = imgs[0].naturalHeight;
    const tex = TX.canvasTex(w, h, () => {});
    let cur = -1;
    const set = (i) => { i = clamp(Math.round(i), 0, n - 1); if (i === cur) return; cur = i; tex.userData.g.drawImage(imgs[i], 0, 0, w, h); tex.needsUpdate = true; };
    set(0);
    seqs[name] = { tex, n, set };
  }));
  const stills = ['comfy/graph', 'comfy/graph2', 'hallmark/dusk', 'impeccable/readme-with', 'impeccable/readme-without', 'vork/black-hole', 'vork/birds-lagoon', 'videouse/timeline',
    ...['art-deco', 'blueprint', 'cel-anime-80s', 'ink-wash', 'hologram-hud', 'colored-pencil', 'engraving', 'impasto', 'halftone-dossier'].map((s) => 'lemo/' + s)];
  const texCache = new Map();
  await Promise.all(stills.map(async (s) => {
    const im = await loadImg(`img/${s}.jpg`);
    const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; texCache.set(s, t);
  }));
  const logo = await loadImg('brand/techpe-trek.jpg');
  const designText = await (await fetch('DESIGN.md')).text();
  const repos = (await (await fetch('repos.json')).json()).repos;
  const info = Object.fromEntries(repos.map((r) => [r.repo, r]));
  const mtl = await new MTLLoader().setPath('models/').loadAsync('lighthouse.mtl'); mtl.preload();
  const lighthouse = await new OBJLoader().setMaterials(mtl).setPath('models/').loadAsync('lighthouse.obj');
  lighthouse.traverse((m) => {
    if (!m.isMesh) return;
    const conv = (o) => new THREE.MeshStandardMaterial({ color: o.color, roughness: /glass|water/.test(o.name) ? 0.15 : 0.62, metalness: 0.04,
      emissive: o.name === 'lamp' ? new THREE.Color(1, 0.8, 0.4) : new THREE.Color(0), emissiveIntensity: o.name === 'lamp' ? 3 : 0 });
    m.material = Array.isArray(m.material) ? m.material.map(conv) : conv(m.material);
  });

  // ---------- Tweakpane, live in the scene (CSS3D) ----------
  const tweakParams = { hue: 0.22, glow: 0.3, size: 0.85, color: '#bbdd52' };
  const paneBox = document.createElement('div'); paneBox.style.cssText = 'width:300px';
  const pane = new Pane({ container: paneBox, title: 'orb (Tweakpane)' });
  pane.addBinding(tweakParams, 'hue', { min: 0, max: 1, step: 0.001 });
  pane.addBinding(tweakParams, 'glow', { min: 0, max: 1, step: 0.001 });
  pane.addBinding(tweakParams, 'size', { min: 0.5, max: 1.5, step: 0.001 });
  pane.addBinding(tweakParams, 'color', { readonly: false });
  const paneObj = new CSS3DObject(paneBox);
  const tweak = {
    obj: paneObj,
    attach(root, x, y, z) { paneObj.position.set(x, y, z); paneObj.scale.setScalar(0.0042); root.add(paneObj); },
    values(t, a) {                                         // as if a hand drags each slider in turn
      const v = { hue: mix(0.22, 0.79, eIO(lin(a, 0.1, 0.55))), glow: mix(0.3, 1.0, eIO(lin(a, 0.35, 0.8))), size: mix(0.85, 1.25, eIO(lin(a, 0.6, 1.0))) };
      Object.assign(tweakParams, v, { color: '#' + new THREE.Color().setHSL(v.hue, 0.85, 0.55).getHexString() });
      pane.refresh();
      return v;
    },
  };

  // ---------- world ----------
  const woodTex = TX.canvasTex(1024, 1024, (g, w, h) => {
    const r = TX.rng(21);
    for (let i = 0; i < 16; i++) {
      const x = (i * w) / 16, c = 70 + r() * 30;
      g.fillStyle = `rgb(${c + 40},${c * 0.62 + 10},${c * 0.36})`; g.fillRect(x, 0, w / 16, h);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(30,15,5,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const xx = x + r() * (w / 16); g.moveTo(xx, 0); g.bezierCurveTo(xx + r() * 8, h / 3, xx - r() * 8, (2 * h) / 3, xx + r() * 6, h); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, 0, 3, h);
    }
  }, { repeat: [6, 1] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 240), new THREE.MeshStandardMaterial({ color: '#3a2618', roughness: 0.8, map: woodTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -1.05, -52); floor.receiveShadow = true; scene.add(floor);

  const TABLE = { w: 7.6, z0: 4.5, z1: -112 };
  const bp = TX.blueprint(); bp.repeat.set(3, 45);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(TABLE.w, 0.2, TABLE.z0 - TABLE.z1), [
    new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ map: bp, roughness: 0.86, metalness: 0.0 }), new THREE.MeshStandardMaterial({ color: '#5a3a22' }),
    new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.6 })]);
  tableTop.position.set(0, -0.1, (TABLE.z0 + TABLE.z1) / 2); tableTop.receiveShadow = true; scene.add(tableTop);
  const rimMat = new THREE.MeshStandardMaterial({ color: '#6b4528', roughness: 0.5, metalness: 0.05, map: woodTex });
  for (const sx of [-1, 1]) { const rim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, TABLE.z0 - TABLE.z1), rimMat); rim.position.set(sx * (TABLE.w / 2 + 0.15), -0.06, (TABLE.z0 + TABLE.z1) / 2); rim.receiveShadow = true; scene.add(rim); }
  const body = new THREE.Mesh(new THREE.BoxGeometry(TABLE.w + 0.6, 0.85, TABLE.z0 - TABLE.z1), new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.7, map: woodTex }));
  body.position.set(0, -0.62, (TABLE.z0 + TABLE.z1) / 2); scene.add(body);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#7a5034', roughness: 0.75, map: woodTex });
  const cityTex = TX.cityWindow();
  for (const sx of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(240, 7.1), wallMat);
    wall.position.set(sx * 9.5, 2.5, -52); wall.rotation.y = -sx * Math.PI / 2; wall.receiveShadow = true; scene.add(wall);
    for (let k = 0; k < 10; k++) {
      const z = 2 - k * 12 - (sx > 0 ? 6 : 0);
      if (sx < 0) {                                            // windows on the night city
        const win = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.9), new THREE.MeshBasicMaterial({ map: cityTex, color: new THREE.Color(0.8, 0.8, 0.85) }));
        win.position.set(sx * 9.45, 3.6, z); win.rotation.y = Math.PI / 2; scene.add(win);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.2, 6.5), new THREE.MeshStandardMaterial({ color: '#2a1a10' })); frame.position.set(sx * 9.55, 3.6, z); scene.add(frame);
      } else {                                                 // corkboards of pinned blueprints
        const cork = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), new THREE.MeshStandardMaterial({ color: '#b98a55', roughness: 0.95 }));
        cork.position.set(sx * 9.44, 3.4, z); cork.rotation.y = -Math.PI / 2; scene.add(cork);
        const r = TX.rng(40 + k);
        for (let j = 0; j < 5; j++) { const pin = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), new THREE.MeshStandardMaterial({ map: bp, color: '#cfe0ff' })); pin.position.set(sx * 9.42, 2.6 + r() * 1.6, z - 2 + r() * 4); pin.rotation.set(0, -Math.PI / 2, (r() - 0.5) * 0.3); scene.add(pin); }
      }
      const sconce = new THREE.PointLight('#ffb36b', 9, 9, 2); sconce.position.set(sx * 8.6, 5.6, z + 3); scene.add(sconce);
    }
  }

  // hanging neon: TECH PE TREK over the start of the table
  const neonTex = TX.neon('TECH PE TREK');
  const neonMat = new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, depthWrite: false, color: new THREE.Color(1.5, 1.5, 1.5) });
  const neonSign = new THREE.Group(); neonSign.position.set(0, 4.75, -1.7); scene.add(neonSign);
  const neonBack = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.95, 0.06), new THREE.MeshStandardMaterial({ color: '#101014', roughness: 0.4, metalness: 0.3 }));
  neonBack.position.z = -0.05; neonSign.add(neonBack);
  const neonPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6 * 420 / 2048), neonMat); neonSign.add(neonPlane);
  for (const sx of [-1.5, 1.5]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 4, 6), new THREE.MeshStandardMaterial({ color: '#888', metalness: 0.9, roughness: 0.3 })); ch.position.set(sx, 2.45, -0.05); neonSign.add(ch); }
  const neonLight = new THREE.PointLight('#bbdd52', 6, 7, 2); neonLight.position.set(0, 4.3, -1.0); scene.add(neonLight);

  // lights
  const hemi = new THREE.HemisphereLight('#ffe7c8', '#1a1430', 0.55); scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffd7a6', 2.4);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#8fb2ff', 0.9); scene.add(rim, rim.target);

  // ---------- stations ----------
  const P = ORDER.map((o, i) => new V3(2.0 * Math.sin(0.9 * i), 0, -6.0 * i));
  const yawOf = (i) => -0.33 * Math.cos(0.9 * i);
  const ctx = {
    camera, tweak,
    seq: (n) => seqs[n],
    img: (p) => texCache.get(p),
    imgTex: (p) => texCache.get(p),
    rough: () => TX.roughSketch(),
    doc: () => TX.designDoc(designText),
    label: (...a) => TX.label(...a),
    obj: () => {
      const g = new THREE.Group(), inner = lighthouse.clone(true);
      const bb = new THREE.Box3().setFromObject(inner), sz = bb.getSize(new V3());
      const s = 2.1 / Math.max(sz.x, sz.z);
      inner.scale.setScalar(s); inner.position.set(-(bb.min.x + sz.x / 2) * s, -bb.min.y * s, -(bb.min.z + sz.z / 2) * s);
      g.add(inner); g.userData.h = sz.y * s; return g;
    },
  };
  const wireColor = new THREE.Color(2.0, 2.5, 3.0), clayColor = new THREE.Color('#d9ccb4');
  const stations = ORDER.map((o, i) => {
    const st = build(o.key, ctx);
    const holder = new THREE.Group(); holder.position.copy(P[i]); holder.rotation.y = yawOf(i); scene.add(holder);
    holder.add(st.root);
    // pad + ring on the mat
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.03, 72), new THREE.MeshStandardMaterial({ color: '#0f2350', roughness: 0.8 }));
    pad.position.y = 0.015; pad.receiveShadow = true; holder.add(pad);
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), transparent: true, opacity: 0.3, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.24, 1.3, 96), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.033; holder.add(ring);
    // transformation rig: colour below hB, clay between hB and hA, hologram wire above hA (world-space planes)
    const pl = { belowA: new THREE.Plane(new V3(0, -1, 0), 0), aboveA: new THREE.Plane(new V3(0, 1, 0), 0), belowB: new THREE.Plane(new V3(0, -1, 0), 0), aboveB: new THREE.Plane(new V3(0, 1, 0), 0) };
    const clay = new THREE.MeshStandardMaterial({ color: clayColor, roughness: 0.92, metalness: 0, clippingPlanes: [pl.belowA, pl.aboveB], clipShadows: true });
    const wire = new LineMaterial({ color: wireColor, linewidth: 1.7 * PX, worldUnits: false, transparent: true, depthWrite: false, clippingPlanes: [pl.aboveA] });
    wire.resolution.set(W, H);
    const segs = [];
    st.root.updateMatrixWorld(true);
    for (const m of st.parts) {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mt) => { mt.clippingPlanes = [pl.belowB]; mt.clipShadows = true; mt.needsUpdate = true; });
      const c = new THREE.Mesh(m.geometry, clay); c.castShadow = true; c.receiveShadow = true; m.add(c);
      let eg = new THREE.EdgesGeometry(m.geometry, 14), lg;
      if (eg.attributes.position.count < 40) lg = new LineSegmentsGeometry().fromWireframeGeometry(new THREE.WireframeGeometry(m.geometry));
      else lg = new LineSegmentsGeometry().fromEdgesGeometry(eg);
      const n = lg.attributes.instanceStart.count;
      const ln = new LineSegments2(lg, wire); ln.frustumCulled = false; m.add(ln);
      segs.push({ ln, lg, n });
    }
    const total = segs.reduce((s, x) => s + x.n, 0);
    const bb = new THREE.Box3().setFromObject(st.root);
    const yMin = Math.max(0, bb.min.y) - 0.02, yMax = bb.max.y + 0.04;
    // scan + style rings
    const R = 1.22;
    const mkRing = (col, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(R * 0.965, R, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; holder.add(m); return m; };
    const scanRing = mkRing(new THREE.Color(1.6, 2.4, 3.0), 1), styleRing = mkRing(new THREE.Color(2.2, 2.8, 0.9), 1);
    const sheet = new THREE.Mesh(new THREE.CircleGeometry(R * 0.965, 72), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    sheet.rotation.x = -Math.PI / 2; holder.add(sheet);
    // plaque
    const pq = new THREE.Group(); holder.add(pq);
    const pqTex = TX.plaque(o, info[o.repo]);
    const pqMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5 * 480 / 1024), new THREE.MeshBasicMaterial({ map: pqTex, color: new THREE.Color(0.93, 0.93, 0.93) }));
    pqMesh.rotation.x = -0.62; pqMesh.castShadow = true; pq.add(pqMesh);
    const pqStand = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 0.45), new THREE.MeshStandardMaterial({ color: '#0d1d40', roughness: 0.6 })); pqStand.position.set(0, -0.3, -0.1); pq.add(pqStand);
    // screens: cover-fit the image into each plane by its UVs
    for (const s of st.screens) {
      const map = s.material.map, pp = s.geometry.parameters;
      if (!map || !map.image || !pp || !pp.width) continue;
      const ia = (map.image.width || map.image.naturalWidth) / (map.image.height || map.image.naturalHeight), pa = pp.width / pp.height;
      const uv = s.geometry.attributes.uv;
      let sx = 1, sy = 1; if (ia > pa) sx = pa / ia; else sy = ia / pa;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, 0.5 + (uv.getX(k) - 0.5) * sx, 0.5 + (uv.getY(k) - 0.5) * sy);
      uv.needsUpdate = true;
    }
    st.screens.forEach((s) => { s.userData.base = s.material.color.clone(); s.userData.sy = s.scale.y; });
    return { ...st, i, T: Tst(i), holder, pad, ring, ringMat, pl, clay, wire, segs, total, yMin, yMax, scanRing, styleRing, sheet, pq, pqMesh };
  });

  // the pen that draws each hologram
  const pen = new THREE.Group(); scene.add(pen);
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 3) }));
  penTip.rotation.x = Math.PI; penTip.position.y = 0.06; pen.add(penTip);
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.9, 20), new THREE.MeshStandardMaterial({ color: '#16161c', roughness: 0.3, metalness: 0.6 }));
  penBody.position.y = 0.57; pen.add(penBody);
  const penBand = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.08, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 0.7) }));
  penBand.position.y = 0.3; pen.add(penBand);
  const penGlow = new THREE.PointLight('#cfe8ff', 0, 2.2, 2); pen.add(penGlow);

  // ---------- the dashed path ----------
  const END = new V3(0, 0, -107);
  const pathPts = [new V3(-0.6, 0, 3.6), ...P, new V3(1.0, 0, -102.0), END];
  const curve = new THREE.CatmullRomCurve3(pathPts, false, 'centripetal');
  const NS = 2400, pts = curve.getSpacedPoints(NS), L = curve.getLength();
  const pos = [], aS = [], aSide = [], aN = [], idx = [];
  for (let k = 0; k <= NS; k++) {
    const p = pts[k], tg = (pts[Math.min(NS, k + 1)].clone().sub(pts[Math.max(0, k - 1)])).normalize(), nx = new V3(-tg.z, 0, tg.x).multiplyScalar(0.075);
    pos.push(p.x + nx.x, 0.012, p.z + nx.z, p.x - nx.x, 0.012, p.z - nx.z); aS.push(k / NS, k / NS); aSide.push(1, -1); aN.push(nx.x / 0.075, nx.z / 0.075, -nx.x / 0.075, -nx.z / 0.075);
    if (k < NS) { const a = 2 * k; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1));
  pg.setAttribute('aSide', new THREE.Float32BufferAttribute(aSide, 1)); pg.setAttribute('aN', new THREE.Float32BufferAttribute(aN, 2)); pg.setIndex(idx);
  const pathMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uL: { value: L }, uVisited: { value: 0 }, uLit: { value: 0 }, uFade: { value: 1 }, uW: { value: 0 } },
    vertexShader: 'attribute float aS; attribute float aSide; attribute vec2 aN; uniform float uW, uLit; varying float vS; varying float vSide; void main(){ vS = aS; vSide = aSide; vec3 p = position; float lit = step(aS, uLit); p.xz += aN * uW * lit; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform float uL, uVisited, uLit, uFade; varying float vS; varying float vSide;
      void main(){
        float len = vS * uL; float dash = step(0.42, fract(len / 0.5));
        float edge = smoothstep(1.0, 0.55, abs(vSide));
        vec3 col = vec3(0.92, 0.95, 1.0) * 0.9; float a = dash * 0.8;
        if (vS < uVisited) { col = vec3(0.75, 0.95, 0.35) * 1.15; }
        if (vS < uLit) { float head = exp(-pow((uLit - vS) * uL / 0.9, 2.0)); col = vec3(1.0, 0.74, 0.22) * (1.6 + 2.6 * head); a = 1.0; }
        gl_FragColor = vec4(col, a * edge * uFade);
      }`,
  });
  scene.add(new THREE.Mesh(pg, pathMat));
  const sOf = (v) => { let best = 0, bd = 1e9; for (let k = 0; k <= NS; k++) { const d = pts[k].distanceToSquared(v); if (d < bd) { bd = d; best = k; } } return best / NS; };
  const sSt = P.map(sOf);
  window.EVENTS = { gold: sSt.map((x) => +(FN.gold[0] + (FN.gold[1] - FN.gold[0]) * invEIO(x)).toFixed(3)), stations: ORDER.map((o, i) => ({ key: o.key, T: Tst(i) })) };

  // ---------- hook: title hologram ----------
  const title = TX.titleCard();
  const totalStars = repos.reduce((s, r) => s + r.stars, 0);
  const titleMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 3.15 * 820 / 1400), new THREE.MeshBasicMaterial({ map: title, transparent: true, depthWrite: false, color: new THREE.Color(1.05, 1.05, 1.05) }));
  titleMesh.position.set(0, 2.85, -0.3); scene.add(titleMesh);

  // ---------- finale: CTA board, buttons, cursor ----------
  const board = new THREE.Group(); board.position.copy(END); scene.add(board);
  const boardTex = TX.ctaBoard(logo);
  const BW = 3.0, BH = BW * 1500 / 1080, BY = 2.35;
  const boardMat = new THREE.MeshBasicMaterial({ map: boardTex, color: new THREE.Color(0.35, 0.35, 0.35) });
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), boardMat); boardMesh.position.y = BY; board.add(boardMesh);
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.12, BH + 0.12, 0.1), new THREE.MeshStandardMaterial({ color: '#15151a', metalness: 0.5, roughness: 0.4 }));
  boardBack.position.set(0, BY, -0.07); board.add(boardBack);
  for (const sx of [-1.1, 1.1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, BY, 0.1), boardBack.material); leg.position.set(sx, BY / 2 - 0.3, -0.12); board.add(leg); }
  const boardLight = new THREE.PointLight('#e4fd83', 0, 8, 2); boardLight.position.set(0, 2.4, 1.6); board.add(boardLight);
  const bx = (px) => (px - 540) / 360, by = (py) => BY + (750 - py) / 360;
  const BTN = [['FOLLOW', '＋', 'FOLLOWING', '✓', 290, 790], ['LIKE', '♥', 'LIKED', '♥', 790, 790], ['SHARE', '➤', 'SHARED', '✓', 290, 975], ['SAVE', '⬇', 'SAVED', '✓', 790, 975]];
  const buttons = BTN.map(([a, ia, b, ib, x, y], k) => {
    const idle = TX.buttonTex(a, ia, '#ffffff'), done = k === 1 ? TX.buttonTex(b, ib, '#ff3b5c', '#ffffff') : TX.buttonTex(b, ib, TX.C.lime);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.454, 0.08), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#d8d8d8' })).concat([new THREE.MeshBasicMaterial({ map: idle }), new THREE.MeshStandardMaterial({ color: '#333' })]));
    const g = new THREE.Group(); g.position.set(bx(x), by(y), 0.08); g.add(m); board.add(g);
    return { g, m, idle, done };
  });
  const pillTex = TX.canvasTex(900, 180, (g, w, h) => { g.fillStyle = '#fff'; TX.roundRect(g, 0, 0, w, h, 90); g.fill(); });
  const pill = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.5), new THREE.MeshBasicMaterial({ map: pillTex, color: new THREE.Color(1.2, 1.5, 0.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  pill.position.set(0, by(1180), 0.03); board.add(pill);
  const bubbleTex = TX.label('REPOS ✓', '#05040a', '#ffffff', false, 3.2);
  const bubble = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.375), new THREE.MeshBasicMaterial({ map: bubbleTex, transparent: true }));
  bubble.position.set(0.55, by(1060), 0.2); board.add(bubble);
  const arrow = new THREE.Shape(); [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.48], [0.23, -0.45], [0.16, -0.31], [0.29, -0.31]].forEach(([x, y], k) => (k ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  const cursor = new THREE.Group(); board.add(cursor);
  const cOut = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#05040a' })); cOut.scale.setScalar(1.18); cOut.position.set(-0.025, 0.03, 0); cursor.add(cOut);
  const cIn = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#ffffff' })); cIn.position.z = 0.002; cursor.add(cIn);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.8, 0.9), transparent: true, opacity: 0, depthWrite: false })); board.add(ripple);

  // dust in the light
  const ND = 2600, dpos = new Float32Array(ND * 3), dbase = [];
  { const r = TX.rng(77); for (let k = 0; k < ND; k++) dbase.push([(r() - 0.5) * 9, 0.2 + r() * 5, 5 - r() * 112, r() * 6.28]); }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dpos, 3)), new THREE.PointsMaterial({ color: new THREE.Color(1.3, 1.15, 0.9), size: 0.017, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // ---------- camera ----------
  const camOff = new V3(0, 2.9, 5.6), lookOff = new V3(0, 0.72, 0.7);
  const rotY = (v, a) => v.clone().applyAxisAngle(new V3(0, 1, 0), a);
  const C = P.map((p, i) => p.clone().add(rotY(camOff, yawOf(i))));
  const Lk = P.map((p, i) => p.clone().add(rotY(lookOff, yawOf(i))));
  const camCurve = new THREE.CatmullRomCurve3(C, false, 'centripetal'), lookCurve = new THREE.CatmullRomCurve3(Lk, false, 'centripetal');
  const WARP = 0.78;
  const runP = (t) => { const u = clamp((t - ST.first) / ST.step, 0, ORDER.length - 1); return u - (WARP / (2 * Math.PI)) * Math.sin(2 * Math.PI * u); };
  const H0 = { p: new V3(0, 5.6, 6.6), l: new V3(0, 3.45, -1.6) }, H1 = { p: new V3(0.15, 5.0, 5.7), l: new V3(0.05, 3.15, -1.3) };
  const OV = { p: new V3(1.5, 17, 7), l: new V3(0, 0, -17) };
  const FIN = { p: new V3(0, BY + 0.08, END.z + 6.7), l: new V3(0, BY, END.z) };
  const riseCurve = new THREE.CatmullRomCurve3([C[16], new V3(2.5, 6.5, -80), new V3(4, 13, -34), OV.p], false, 'centripetal');
  const riseLook = new THREE.CatmullRomCurve3([Lk[16], new V3(1.5, 0, -97), new V3(0.5, 0, -60), OV.l], false, 'centripetal');
  const diveCurve = new THREE.CatmullRomCurve3([OV.p, new V3(1.5, 9, -30), new V3(1, 5, -74), new V3(0.2, BY + 0.6, END.z + 11.5), FIN.p], false, 'centripetal');
  const diveLook = new THREE.CatmullRomCurve3([OV.l, new V3(0.5, 0.5, -70), new V3(0, 1.6, -97), FIN.l, FIN.l.clone().add(new V3(0, 0, -0.01))], false, 'centripetal');

  function camAt(t) {
    const out = { p: new V3(), l: new V3() };
    if (t < HK.rewind[1]) {
      const f = (tt) => { const p = mix(0.4, 5.6, lin(tt, 0, HK.flash[1])); const q = { p: camCurve.getPoint(p / 16), l: lookCurve.getPoint(Math.min(16, p + 0.45) / 16) }; q.p.y += -0.2 + 0.95 * Math.sin(Math.PI * (p - Math.floor(p))); return q; };
      if (t < HK.flash[1]) { const q = f(t); out.p.copy(q.p); out.l.copy(q.l); }
      else { const u = eIO(lin(t, HK.rewind[0], HK.rewind[1])), q = f(HK.flash[1]); out.p.lerpVectors(q.p, H0.p, u); out.p.y += Math.sin(u * Math.PI) * 3.2; out.l.lerpVectors(q.l, H0.l, u); }
    } else if (t < ST.first) {
      if (t < TL.hook.dive[0]) { const u = lin(t, HK.rewind[1], TL.hook.dive[0]); out.p.lerpVectors(H0.p, H1.p, u); out.l.lerpVectors(H0.l, H1.l, u); }
      else { const u = sstep(lin(t, TL.hook.dive[0], TL.hook.dive[1])); out.p.lerpVectors(H1.p, C[0], u); out.p.y += Math.sin(u * Math.PI) * 0.35; out.l.lerpVectors(H1.l, Lk[0], u); }
    } else if (t <= FN.rise[0]) {
      const rp = runP(t), p = rp / (ORDER.length - 1); out.p.copy(camCurve.getPoint(p)); out.l.copy(lookCurve.getPoint(p));
      out.p.y += 0.85 * Math.sin(Math.PI * (rp - Math.floor(rp)));
      const drift = lin(t, Tst(16), FN.rise[0]); out.p.z += drift * 0.25;
    } else if (t <= FN.dive[0]) {
      const u = eIO(lin(t, FN.rise[0], FN.rise[1])); out.p.copy(riseCurve.getPoint(u)); out.l.copy(riseLook.getPoint(u));
      if (u === 0) out.p.z += 0.25;
      const hold = lin(t, FN.rise[1], FN.dive[0]); out.p.x -= hold * 0.8; out.p.y += hold * 0.4;
    } else if (t <= FN.dive[1]) {
      const u = sstep(lin(t, FN.dive[0], FN.dive[1])); const hold = 1 - u;
      out.p.copy(diveCurve.getPoint(u)); out.l.copy(diveLook.getPoint(u)); out.p.x -= hold * 0.8; out.p.y += hold * 0.4;
    } else {
      const u = lin(t, FN.dive[1], FN.end); out.p.copy(FIN.p); out.p.z -= u * 0.55; out.p.x += Math.sin(u * 2.2) * 0.06; out.l.copy(FIN.l);
    }
    return out;
  }
  const speedAt = (t) => camAt(t + 1 / 120).p.distanceTo(camAt(t - 1 / 120).p) * 60;

  // ---------- seek ----------
  const tmp = new V3();
  function update(t) {
    const fr = Math.round(t * TL.fps);
    // camera + lens
    const cp = camAt(t);
    camera.position.copy(cp.p); camera.lookAt(cp.l);
    const spd = speedAt(t);
    const inFlash = t < HK.flash[1], rewU = lin(t, HK.rewind[0], HK.rewind[1]), inRew = t >= HK.rewind[0] && t < HK.rewind[1];
    lens.uniforms.uBlur.value = clamp((spd - 3.2) / 9, 0, 1) * (inFlash ? 0.03 : 0.075);
    lens.uniforms.uCA.value = clamp((spd - 3.2) / 9, 0, 1) * 0.012 + (inRew ? 0.02 * (1 - rewU) : 0);
    lens.uniforms.uRew.value = inRew ? 0.55 + 0.45 * Math.sin(Math.PI * rewU) : 0;
    lens.uniforms.uRoll.value = (t * 2.7) % 1;
    lens.uniforms.uSeed.value = (fr % 97) * 13.7;
    // key light rides with the focus
    key.position.copy(cp.l).add(new V3(-4.5, 9, 5)); key.target.position.copy(cp.l);
    rim.position.copy(cp.l).add(new V3(3, 6, -9)); rim.target.position.copy(cp.l);
    key.shadow.camera.updateProjectionMatrix();
    const ovw = Math.sin(Math.PI * lin(t, FN.rise[0], FN.dive[1]));
    hemi.intensity = 0.55 + 1.1 * ovw; scene.fog.density = 0.022 - 0.014 * ovw;
    // neon power-on flicker (on at frame 0, two deterministic blinks)
    const r1 = HK.rewind[1];
    const fl = t < r1 ? 0.06 : (t < r1 + 0.05) || (t > r1 + 0.12 && t < r1 + 0.16) ? 0.3 : 1;
    neonMat.color.setScalar(1.5 * fl); neonLight.intensity = 5 * fl;
    // title: lands from 1.5x, counter steps per frame, leaves up and away in the dive
    const tl = eOut(lin(t, ...TL.hook.title_land));
    const tlv = eIn(lin(t, TL.hook.dive[0] - 0.2, TL.hook.dive[0] + 0.9));
    titleMesh.scale.setScalar(mix(1.7, 1.0, tl) * (1 + tlv * 0.4));
    titleMesh.position.set(0, 2.85 + tlv * 2.6, -0.3 - tlv * 1.5);
    titleMesh.material.opacity = 1 - tlv; titleMesh.visible = tlv < 1 && t >= TL.hook.title_land[0];
    const cnt = Math.round(totalStars * eOut(lin(t, ...TL.hook.counter)));
    const cshow = t >= TL.hook.counter[0], ckey = cshow ? cnt : -1;
    if (title.userData.last !== ckey) { title.userData.setCount(cnt, cshow); title.userData.last = ckey; }
    titleMesh.lookAt(camera.position);
    // path state
    const pr = runP(Math.max(t, ST.first));
    const pi = Math.floor(pr), pf = pr - pi;
    pathMat.uniforms.uVisited.value = t < ST.first ? 0 : mix(sSt[pi], sSt[Math.min(16, pi + 1)], pf);
    pathMat.uniforms.uLit.value = eIO(lin(t, ...FN.gold)) * 1.002;
    pathMat.uniforms.uW.value = 0.16 * Math.sin(Math.PI * lin(t, FN.gold[0], FN.dive[1] + 0.4)) + 0.04 * (t > FN.gold[0] ? 1 : 0);
    if (t < HK.rewind[1]) { const lit = 1.002 * (1 - eIn(rewU)); pathMat.uniforms.uLit.value = lit; pathMat.uniforms.uVisited.value = lit; pathMat.uniforms.uW.value = 0.1; }
    // stations
    scene.updateMatrixWorld(true);
    let penOn = false;
    for (const s of stations) {
      const T = s.T, i = s.i, te = stTime(i, t);
      // hook: rings light one per 16th note; visited ring turns lime; finale gold pop as the light passes
      const tp = TL.hook.pads.first + i * TL.hook.pads.step;
      const hookPulse = t >= tp ? Math.exp(-(t - tp) * 3) : 0;
      const visited = te >= T + ST.alive;
      let gp = 0; if (pathMat.uniforms.uLit.value >= sSt[i]) { const tg = t < HK.rewind[1] ? -1 : FN.gold[0] + (FN.gold[1] - FN.gold[0]) * invEIO(sSt[i]); gp = tg < 0 ? 1 : Math.exp(-Math.max(0, t - tg) * 2.5); }
      if (gp > 0) { s.ringMat.color.setRGB(3.2, 2.2, 0.6); s.ringMat.opacity = 0.6 + 0.4 * gp; }
      else if (visited) { s.ringMat.color.setRGB(1.3, 2.0, 0.55); s.ringMat.opacity = 0.75; }
      else { s.ringMat.color.setRGB(1.6, 1.8, 2.0); s.ringMat.opacity = t < ST.first ? 0.12 + 0.88 * hookPulse : 0.14; }
      s.ring.scale.setScalar(1 + hookPulse * 0.08 + gp * 0.1);
      // transformation
      const uS = lin(te, T + ST.sketch[0], T + ST.sketch[1]);
      const uA = eIO(lin(te, T + ST.scan[0], T + ST.scan[1]));
      const uB = eIO(lin(te, T + ST.style[0], T + ST.style[1]));
      const hA = mix(s.yMin, s.yMax, uA), hB = mix(s.yMin, s.yMax, uB);
      s.pl.belowA.constant = hA; s.pl.aboveA.constant = -hA; s.pl.belowB.constant = hB; s.pl.aboveB.constant = -hB;
      const drawn = Math.floor(s.total * eOut(uS) * 1.0001);
      let left = drawn, tipSeg = null;
      for (const g of s.segs) { const k = clamp(left, 0, g.n); g.lg.instanceCount = k; if (k > 0 && k < g.n) tipSeg = { g, k }; else if (k === g.n && left < g.n + 1) tipSeg = { g, k }; left -= g.n; }
      s.scanRing.visible = uA > 0 && uA < 1; s.scanRing.position.y = hA + 0.002; s.sheet.visible = s.scanRing.visible; s.sheet.position.y = hA;
      s.styleRing.visible = uB > 0 && uB < 1; s.styleRing.position.y = hB + 0.004;
      if (uS > 0 && uS < 1 && tipSeg && t >= HK.rewind[1]) {
        const a = tipSeg.g.lg.attributes.instanceEnd; const kk = tipSeg.k - 1;
        tmp.set(a.getX(kk), a.getY(kk), a.getZ(kk)).applyMatrix4(tipSeg.g.ln.matrixWorld);
        pen.position.copy(tmp); pen.rotation.set(0.35, yawOf(i), -0.5); penOn = true;
      }
      // plaque rises
      const up = eOut(lin(te, T + ST.plaque, T + ST.plaque + 0.38));
      s.pq.visible = up > 0; s.pq.position.set(0, mix(-0.4, 0.33, up), 2.0);
      // alive: power-on, then the station's own animation
      const a = te - (T + ST.alive);
      s.screens.forEach((sc) => { sc.material.opacity = 1; });
      s.update(t, Math.max(0, a));
      s.screens.forEach((sc, j) => {
        const on = lin(a, j * 0.05, j * 0.05 + 0.05), sy = eOut(lin(a, j * 0.05, j * 0.05 + 0.18));
        sc.material.opacity *= on; sc.visible = sc.material.opacity > 0.002;
        sc.scale.y = sc.userData.sy * mix(0.03, 1, sy);
        const flash = 1 + 0.35 * (1 - lin(a, j * 0.05 + 0.04, j * 0.05 + 0.22));
        sc.material.color.copy(sc.userData.base).multiplyScalar(a > 0 ? flash : 1);
      });
    }
    pen.visible = penOn; penGlow.intensity = penOn ? 1.4 : 0;
    // tweakpane only while its station is in view and alive
    const tst = stations[ORDER.findIndex((o) => o.key === 'tweak')];
    const ta = t - (tst.T + ST.alive);
    paneObj.element.style.display = ta > 0 && t < tst.T + 1.3 && t >= HK.rewind[1] ? '' : 'none';
    paneObj.scale.set(0.0042, 0.0042 * mix(0.03, 1, eOut(lin(ta, 0, 0.18))), 0.0042);
    // finale board
    const on = eOut(lin(t, FN.board_on, FN.board_on + 0.5));
    boardMat.color.setScalar(0.35 + on * 0.6); boardLight.intensity = on * 1.6;
    buttons.forEach((b, k) => {
      const ui = eOut(lin(t, FN.buttons_in[k], FN.buttons_in[k] + 0.3));
      const pressT = FN.presses[k];
      const sq = t >= pressT && t < pressT + 0.1 ? 0.55 : 1;
      b.g.visible = ui > 0; b.g.scale.set(mix(2.4, 1, ui), mix(2.4, 1, ui), mix(2.4, 1, ui) * sq);
      b.g.position.z = 0.08 + (1 - ui) * 0.6 - (sq < 1 ? 0.03 : 0);
      b.m.material[4].map = t >= pressT + 0.05 ? b.done : b.idle;
    });
    // cursor: enters oversize, parks on each target, presses (squash), leaves to the next
    const tg = [...BTN.map(([, , , , x, y]) => [bx(x), by(y)]), [0, by(1180)]];
    const presses = [...FN.presses, FN.comment];
    let cx = 1.9, cy = by(1300), cs = 2.6;
    const ent = eOut(lin(t, presses[0] - 0.55, presses[0] - 0.12));
    cx = mix(1.9, tg[0][0] + 0.12, ent); cy = mix(by(1350), tg[0][1] - 0.1, ent); cs = mix(2.6, 1, ent);
    for (let k = 1; k < presses.length; k++) {
      const u = eIO(lin(t, presses[k - 1] + 0.05, presses[k] - 0.05));
      if (u > 0) { cx = mix(tg[k - 1][0] + 0.12, tg[k][0] + 0.12, u); cy = mix(tg[k - 1][1] - 0.1, tg[k][1] - 0.1, u); }
    }
    const pressing = presses.some((p) => t >= p && t < p + 0.08);
    cursor.visible = t > presses[0] - 0.55; cursor.position.set(cx, cy, 0.3); cursor.scale.setScalar(cs * (pressing ? 0.86 : 1));
    const lastP = presses.filter((p) => t >= p).pop();
    if (lastP !== undefined) { const u = (t - lastP) / 0.45; ripple.visible = u < 1; ripple.material.opacity = (1 - u) * 0.9; ripple.scale.setScalar(1 + u * 3); const k = presses.indexOf(lastP); ripple.position.set(tg[k][0], tg[k][1], 0.2); } else ripple.visible = false;
    const cm = lin(t, FN.comment, FN.comment + 0.7);
    pill.material.opacity = t >= FN.comment ? 0.55 * Math.exp(-(t - FN.comment) * 2.2) : 0;
    const bu = eOut(lin(t, FN.comment + 0.08, FN.comment + 0.4));
    bubble.visible = bu > 0; bubble.scale.setScalar(mix(2.2, 1, bu)); bubble.material.opacity = bu;
    bubble.position.y = by(1060) + cm * 0.08;
    // dust drifts
    for (let k = 0; k < ND; k++) { const b = dbase[k]; dpos[k * 3] = b[0] + Math.sin(t * 0.21 + b[3]) * 0.3; dpos[k * 3 + 1] = b[1] + Math.sin(t * 0.17 + b[3] * 2) * 0.2; dpos[k * 3 + 2] = b[2] + Math.cos(t * 0.13 + b[3]) * 0.3; }
    dust.geometry.attributes.position.needsUpdate = true;
    captions(t);
  }
  function captions(t) {
    let ch = null, cid = '';
    if (!CAP.hide.some(([a, b]) => t >= a && t < b)) {
      for (const l of CAP.lines) {
        if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue;
        l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } });
      }
    }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) {
      const st = `display:inline-block;margin:0 0.12em;paint-order:stroke fill;-webkit-text-stroke:${Math.max(2, Math.round(H * 0.0065))}px #05040a;` +
        `text-shadow:0 ${Math.round(H * 0.004)}px ${Math.round(H * 0.016)}px rgba(0,0,0,.75)`;
      capBox.innerHTML = ch.map((w) => `<span style="${st}">${w.w}</span>`).join(' ');
      capKey = cid;
    }
    capBox.style.top = `${Math.round(H * (t > FN.dive[1] - 0.2 ? 0.085 : 0.16))}px`;
    [...capBox.children].forEach((sp, k) => {
      const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.1));
      sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.012).toFixed(1)}px) scale(${mix(1.12, 1, u).toFixed(3)})`;
      sp.style.color = t >= w.t0 - 0.03 && t < w.t1 + 0.05 ? '#e4fd83' : w.key ? '#bbdd52' : '#ffffff';
    });
  }
  function invEIO(y) { let a = 0, b = 1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (eIO(m) < y) a = m; else b = m; } return (a + b) / 2; }

  function draw() { composer.render(); css.render(scene, camera); }
  window.seek = async (t) => { update(t); draw(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  const t0 = Q.has('t') ? +Q.get('t') : 0;
  await window.seek(t0);
  window.studioReady = true;
}

window.ready = main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
