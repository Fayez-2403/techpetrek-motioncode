// ANATOMY OF AN AI SOFTWARE FACTORY, built in 3D in the repo's own drawing grammar (its README banner: warm ink and
// watercolour, wooden roller lines, folder-tab station plates, a robot-arm builder, a magnifier evaluator, a rubber-stamp
// approver, a needs-human crate). ONE INPUT DRIVES EVERYTHING: the factory clock tau(t) (timeline.json, keyed to Liam's
// words) is read against the repo's real run records (runs.json); every ticket's position, status chip, stamp, lamp,
// door, cord and clock comes from those events. seek(t) is pure: ticket motion is integrated once at load into arrays.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as U from './util.js';
const { clamp, lin, mix, eOut, eIn, eIO, ss, pulse, INK, TERRA, AMBER, PASS, RED, ST } = U;
const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), ASP = W / H;
const WOOD = '#d8a463', WOOD2 = '#b47a3e', STEEL = '#93a0b0', STEEL2 = '#6f7b8b', TAB = '#f2c886', CORK = '#c9925a', IVORY = '#f4ead7';
const VF = Math.tan(25 * Math.PI / 180);

async function main() {
  const TL = await (await fetch('timeline.json')).json(), B = TL.beats, DUR = TL.duration;
  const DATA = await (await fetch('runs.json')).json(), RUNS = DATA.runs;
  const CAP = await (await fetch('captions.json')).json();
  for (const [f, u, w] of [['Kalam', 'fonts/Kalam-Bold.ttf', '700'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Archivo', 'fonts/Archivo-VF.ttf', '100 900']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const IM = {}; await Promise.all(['slide.jpg', 'app_after.png', 'banner.png', 'repo_page.png'].map(async (n) => { IM[n] = await U.loadImg('img/' + n); }));
  const logo = await U.loadImg('brand/techpe-trek.jpg');
  const TX = Object.fromEntries(Object.entries(IM).map(([k, v]) => [k, U.imgTex(v)]));

  // ---------- the factory clock + the run records ----------
  const TAU = TL.tau;
  const tau = (t) => { if (t <= TAU[0][0]) return TAU[0][1]; for (let i = 1; i < TAU.length; i++) if (t <= TAU[i][0]) { const [a, ua] = TAU[i - 1], [b, ub] = TAU[i]; return ua + (ub - ua) * (t - a) / (b - a); } return TAU[TAU.length - 1][1]; };
  const IDS = ['T-006', 'T-011', 'T-002'], HERO = 'T-002';
  const EV = Object.fromEntries(IDS.map((id) => [id, RUNS[id].events.map((e) => ({ ...e, key: e.stage === 'status' ? 'status:' + e.to : e.stage }))]));
  const firstU = (id, pred) => { const e = EV[id].find(pred); return e ? e.u : Infinity; };
  const UE = {}; for (const id of IDS) UE[id] = { spec: firstU(id, (e) => e.key === 'status:specced'), build: firstU(id, (e) => e.key === 'status:building'), rev: firstU(id, (e) => e.key === 'status:reviewing'),
    eval: firstU(id, (e) => e.stage === 'evaluate'), app: firstU(id, (e) => e.stage === 'approve'), merge: firstU(id, (e) => e.stage === 'merge'), human: firstU(id, (e) => e.key === 'status:approved' && id === 'T-006') };
  const U_START = UE[HERO].spec, U_MERGED = UE[HERO].merge;
  const statusAt = (id, u) => { let s = 'ready'; for (const e of EV[id]) { if (e.u > u) break; if (e.to) s = e.to; if (e.stage === 'merge' && e.result === 'merged') s = 'merged'; } return s; };
  const lastOf = (id, stage, u) => { let r = null; for (const e of EV[id]) { if (e.u > u) break; if (e.stage === stage) r = e; } return r; };

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#efe4cf'); scene.fog = new THREE.Fog('#f1e6d2', 34, 92);
  const camera = new THREE.PerspectiveCamera(50, ASP, 0.05, 160); scene.add(camera); camera.layers.enable(1);
  const nRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }); nRT.depthTexture = new THREE.DepthTexture(W, H);
  const normalMat = new THREE.MeshNormalMaterial();
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const ink = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uNear: { value: camera.near }, uFar: { value: camera.far }, uW: { value: Math.max(1, H / 1920 * 2.0) } },
    vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse, tN, tD; uniform vec2 uRes; uniform float uNear, uFar, uW; varying vec2 vUv;
      float lz(vec2 uv){ float d = texture2D(tD, uv).x; float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
      vec3 nn(vec2 uv){ return normalize(texture2D(tN, uv).xyz * 2.0 - 1.0 + 1e-5); }
      void main(){ vec2 px = uW / uRes; float c = lz(vUv);
        float l = lz(vUv - vec2(px.x, 0.0)), r = lz(vUv + vec2(px.x, 0.0)), u = lz(vUv + vec2(0.0, px.y)), d = lz(vUv - vec2(0.0, px.y));
        float de = abs(l + r + u + d - 4.0 * c) / max(c, 0.001);
        vec3 n0 = nn(vUv); float ne = (1.0 - dot(n0, nn(vUv - vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(0.0, px.y)))) + (1.0 - dot(n0, nn(vUv - vec2(0.0, px.y))));
        float e = max(smoothstep(0.02, 0.06, de), smoothstep(0.2, 0.6, ne)) * (1.0 - smoothstep(30.0, 70.0, c));
        vec3 col = texture2D(tDiffuse, vUv).rgb; gl_FragColor = vec4(mix(col, vec3(0.10, 0.085, 0.07), clamp(e, 0.0, 1.0) * 0.86), 1.0); }` });
  ink.uniforms.tN.value = nRT.texture; ink.uniforms.tD.value = nRT.depthTexture;   // ShaderPass clones uniforms and drops render-target textures: bind after
  composer.addPass(ink);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.45, 0.92); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uSeed: { value: 0 }, uFlash: { value: 0 }, uRew: { value: 0 }, uFF: { value: 0 }, uBlur: { value: 0 } },
    vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uSeed, uFlash, uRew, uFF, uBlur; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 uv = vUv; float band = floor(uv.y * 90.0);
        uv.x += (hash(vec2(band, uSeed)) - 0.5) * 0.018 * uRew + (hash(vec2(band * 0.3, uSeed + 3.0)) - 0.5) * 0.006 * uFF;
        vec2 c = vec2(0.5), d = uv - c; vec3 col;
        if (uBlur < 0.002) col = vec3(texture2D(tDiffuse, uv + vec2(0.004 * uRew, 0.0)).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - vec2(0.004 * uRew, 0.0)).b);
        else { col = vec3(0.0); for (int i = 0; i < 10; i++) { float s = 1.0 - uBlur * float(i) / 9.0; col += texture2D(tDiffuse, c + d * s).rgb; } col /= 10.0; }
        float sl = 0.5 + 0.5 * sin(vUv.y * uRes.y * 1.4); col *= 1.0 - (0.18 * uRew + 0.06 * uFF) * sl;
        float g = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(col, vec3(g) * vec3(1.04, 1.0, 0.92), 0.35 * uRew);
        float tear = step(0.985, hash(vec2(floor(vUv.y * 14.0), uSeed))) * uRew; col = mix(col, vec3(1.0, 0.96, 0.9), tear * 0.35);
        float r = length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.1); col *= 1.0 - smoothstep(0.5, 1.2, r) * 0.26;
        col = mix(col, vec3(1.0, 0.98, 0.94), uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.02; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- materials + builders ----------
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.82, metalness: o.m ?? 0, map: o.map || null, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.o ?? 1, side: o.side || THREE.FrontSide });
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.04) => { const m = new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
  const cyl = (r, h, mat, seg = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const fx = (m) => { m.traverse((c) => { c.layers.set(1); c.castShadow = false; }); return m; };   // fx objects: drawn, never inked
  const textPlane = (tex, w, h, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.ei ?? 0.3, side: o.side || THREE.FrontSide })); m.receiveShadow = !o.noShadow; m.castShadow = !!o.cast; return m; };
  const screenPlane = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  const mInk = M(INK, { r: 0.6 }), mSteel = M(STEEL, { r: 0.55, m: 0.15 }), mSteel2 = M(STEEL2, { r: 0.5, m: 0.2 }), mWood = M(WOOD, { r: 0.78 }), mWood2 = M(WOOD2, { r: 0.8 });
  const mTerra = M(TERRA, { r: 0.55 }), mGlass = new THREE.MeshStandardMaterial({ color: '#e4f2f0', roughness: 0.08, transparent: true, opacity: 0.14, depthWrite: false });
  const woodTex = (seed, base = WOOD) => U.canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = U.rng(seed); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(120,70,30,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 12, w * 0.7, y + (r() - 0.5) * 12, w, y + (r() - 0.5) * 8); g.stroke(); } }, { repeat: [1, 1] });
  const tabTex = (title, sub, col = TAB) => U.canvasTex(1024, 380, (g, w, h) => {
    g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(14, 70); g.lineTo(14, h - 30); g.arcTo(14, h - 12, 40, h - 12, 26); g.lineTo(w - 40, h - 12); g.arcTo(w - 14, h - 12, w - 14, h - 40, 26); g.lineTo(w - 14, 96); g.arcTo(w - 14, 70, w - 40, 70, 26); g.lineTo(400, 70); g.lineTo(360, 16); g.lineTo(40, 16); g.arcTo(14, 16, 14, 44, 24); g.closePath(); g.fill(); g.stroke();
    const r = U.rng(title.length); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,90,30,${0.03 + r() * 0.05})`; g.fillRect(20 + r() * (w - 40), 80 + r() * (h - 100), 3, 3); }
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; U.fit(g, title, w - 110, 124, '800 {}px JB'); g.fillText(title, w / 2, sub ? 178 : 220); if (sub) { U.fit(g, sub, w - 120, 64, '700 {}px Kalam'); g.fillStyle = '#5a4630'; g.fillText(sub, w / 2, 292); } });
  const hang = (obj, x, y, z, top = 8.5, spread = 1.2) => { const ry = obj.rotation.y; for (const s of [-1, 1]) { const c = box(0.02, top - y, 0.02, mInk, x + s * spread * Math.cos(ry), (top + y) / 2, z - s * spread * Math.sin(ry), 0); c.castShadow = false; scene.add(c); } obj.position.set(x, y, z); scene.add(obj); return obj; };
  const SFX = [];
  const sfx = (t, k, o = {}) => SFX.push({ t: +t.toFixed(3), k, i: o.i ?? o.k ?? 0 });   // k = the sound's name, i = its index in a run

  // ---------- the hall ----------
  const floorT = U.paperTex(11, '#efe5d2', 512); floorT.repeat.set(7, 20);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 74), M('#efe5d2', { map: floorT })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -13); floor.receiveShadow = true; scene.add(floor);
  const LX = { 'T-006': -2.4, 'T-011': 0, 'T-002': 2.4 };
  for (const x of Object.values(LX)) for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 30.6), M('#e3ad48', { r: 0.7 })); st.rotation.x = -Math.PI / 2; st.position.set(x + s * 0.95, 0.004, -9.0); st.receiveShadow = true; scene.add(st); }
  const wallT = U.paperTex(21, '#eadcc2'); wallT.repeat.set(9, 3); const wallMat = M('#eadcc2', { map: wallT });
  for (const s of [-1, 1]) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(74, 8.7), wallMat); wl.rotation.y = -s * Math.PI / 2; wl.position.set(s * 10.6, 4.35, -13); wl.receiveShadow = true; scene.add(wl);
    scene.add(box(0.1, 1.0, 74, M(WOOD2, { map: woodTex(5, WOOD2) }), s * 10.52, 0.5, -13, 0));
    for (let z = 19; z > -47; z -= 10) scene.add(box(0.44, 8.6, 0.44, mSteel, s * 9.25, 4.3, z, 0.04)); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.7), wallMat); back.position.set(0, 4.35, -47.3); back.receiveShadow = true; scene.add(back);
  const SUN = new V3(0.22, 1.15, 1.0).normalize();
  const roofMat = M('#e2d4bb', { side: THREE.DoubleSide }), winMat = new THREE.MeshStandardMaterial({ color: '#fff1c8', emissive: '#ffe1a0', emissiveIntensity: 0.9, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const shaftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0.018 } },
    vertexShader: 'varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uA; varying float vY; void main(){ float a = uA * smoothstep(0.0, 3.5, vY) * (1.0 - smoothstep(8.0, 10.4, vY)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * a, 1.0); }' });
  const roofSteel = M(STEEL2, { r: 0.5, m: 0.2 }), roofMeshes = [], roofFx = [];   // the roof is a set piece: the god's-eye thesis shot cuts it away (it still casts its shadows)
  for (let z0 = 21; z0 > -47; z0 -= 5) {
    const pn = box(21.2, 0.14, Math.hypot(5, 1.8), roofMat, 0, 9.5, z0 - 2.5, 0); pn.rotation.x = -Math.atan2(1.8, 5); scene.add(pn); roofMeshes.push(pn);
    { const rb = box(21.2, 0.22, 0.22, roofSteel, 0, 8.55, z0, 0); scene.add(rb); roofMeshes.push(rb); }
    for (let x = -9; x <= 9.01; x += 1.5) { const up = box(0.07, 1.8, 0.07, roofSteel, x, 9.5, z0, 0); scene.add(up); roofMeshes.push(up); }
    const gl = fx(new THREE.Mesh(new THREE.PlaneGeometry(21, 1.8), winMat)); gl.position.set(0, 9.5, z0); scene.add(gl); roofFx.push(gl);
    const L = 9.5 / SUN.y, sh = new THREE.Mesh(new THREE.BoxGeometry(18, 1.7, L), shaftMat), mid = new V3(0, 9.5, z0).sub(SUN.clone().multiplyScalar(L / 2));
    sh.position.copy(mid); sh.lookAt(mid.clone().add(SUN)); fx(sh); scene.add(sh); roofFx.push(sh);
  }
  const dustU = { uT: { value: 0 }, uH: { value: H } };
  { const N = 700, r = U.rng(8), pos = new Float32Array(N * 3), ph = new Float32Array(N * 2); for (let i = 0; i < N; i++) { pos.set([(r() - 0.5) * 17, 0.4 + r() * 7.5, 19 - r() * 64], i * 3); ph.set([r() * 6.28, 0.2 + r() * 0.5], i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 2));
    const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: dustU,
      vertexShader: 'attribute vec2 ph; uniform float uT, uH; varying float vA; void main(){ vec3 p = position; p.x += sin(uT * ph.y + ph.x) * 0.3; p.y += sin(uT * ph.y * 0.7 + ph.x * 2.0) * 0.25; p.z += cos(uT * ph.y * 0.5 + ph.x) * 0.3; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float s = 0.03 * uH / -mv.z; gl_PointSize = clamp(s, 1.0, 3.2); vA = 0.55 * smoothstep(0.6, 2.5, -mv.z); }',
      fragmentShader: 'varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float a = (1.0 - smoothstep(0.15, 0.5, length(q))) * vA; gl_FragColor = vec4(vec3(1.0, 0.95, 0.84) * a, 1.0); }' });
    scene.add(fx(new THREE.Points(g, dm))); }
  const hemi = new THREE.HemisphereLight('#fff6e8', '#c8b49a', 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe9c9', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 42, bottom: -42, near: 1, far: 150 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  sun.target.position.set(0, 0, -13); sun.position.copy(sun.target.position).add(SUN.clone().multiplyScalar(62)); scene.add(sun, sun.target);
  const poolTex = U.canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,214,140,0.9)'); gr.addColorStop(0.45, 'rgba(255,200,120,0.35)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const lamps = [];
  const addLamp = (x, z, y = 5.4, pool = 4.2) => { const hood = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.34, 22, 1, true), M('#4f5d63', { side: THREE.DoubleSide, r: 0.5 })); hood.position.set(x, y + 0.16, z); scene.add(hood);
    const bm = M('#fff2d0', { e: '#ffd890', ei: 0 }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), bm); bulb.position.set(x, y + 0.02, z); scene.add(bulb);
    const cb = box(0.02, 8.5 - y, 0.02, mInk, x, (8.5 + y) / 2 + 0.2, z, 0); cb.castShadow = false; scene.add(cb);
    const pm = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); const pl = fx(new THREE.Mesh(new THREE.PlaneGeometry(pool, pool), pm)); pl.rotation.x = -Math.PI / 2; pl.position.set(x, 0.012, z); scene.add(pl);
    const L = { bm, pm, z }; lamps.push(L); return L; };
  const ZS = { intake: 5.2, spec: 0, booth: -8, eval: -16, gate: -22.6, air: -29.5 }, CRATE = { x: -6.6, z: ZS.gate - 1.6 };
  for (const [z, dz] of [[ZS.spec, 0.9], [ZS.booth, 2.4], [ZS.eval, 0.9], [ZS.gate, 0.9]]) for (const x of [-2.4, 0, 2.4]) addLamp(x, z + dz, 5.3, 3.6);   // booth lamps hang in front of the doors: the top-down shot stays clear
  for (const z of [ZS.air + 1.2, -36.5, -42]) addLamp(0, z, 5.3, 4.0);
  const ptL = [ZS.spec, ZS.booth, ZS.eval, ZS.gate, -33].map((z) => { const p = new THREE.PointLight('#ffcf8a', 0, 13, 1.6); p.position.set(1.0, 4.6, z + 0.8); scene.add(p); return p; });
  const spotHook = new THREE.SpotLight('#fff0d8', 30, 16, 0.55, 0.6, 1.4); spotHook.position.set(2.6, 7.5, 13.4); spotHook.target.position.set(1.4, 0.5, 12.4); scene.add(spotHook, spotHook.target);
  const spotBench = new THREE.SpotLight('#ffe2b0', 26, 10, 0.5, 0.65, 1.4); spotBench.position.set(-6.4, 5.4, 10.4); spotBench.target.position.set(-7.0, 0.9, 9.4); scene.add(spotBench, spotBench.target);
  const benchLamp = addLamp(-7.0, 9.4, 4.6, 3.4);

  // ---------- the lines: wooden roller conveyors ----------
  const slatTex = U.canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#c99556'; g.fillRect(0, 0, w, h); const r = U.rng(3); for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(90,50,20,0.55)'; g.fillRect(0, y, w, 5); g.fillStyle = `rgba(255,230,190,${0.1 + r() * 0.1})`; g.fillRect(0, y + 6, w, 3); } }, { repeat: [1, 1] });
  const belts = {};
  const conveyor = (x0, z0, x1, z1, key) => { const len = Math.hypot(x1 - x0, z1 - z0), g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.rotation.y = Math.atan2(x1 - x0, z1 - z0); scene.add(g);
    g.add(box(1.5, 0.46, len, mSteel2, 0, 0.36, 0, 0.03)); for (const s of [-1, 1]) g.add(box(0.1, 0.16, len, mSteel, s * 0.73, 0.68, 0, 0.03));
    const bm = new THREE.MeshStandardMaterial({ map: slatTex.clone(), roughness: 0.85 }); bm.map.repeat.set(1, len * 1.25); bm.map.needsUpdate = true;
    const belt = new THREE.Mesh(new THREE.PlaneGeometry(1.36, len), bm); belt.rotation.x = -Math.PI / 2; belt.position.y = 0.735; belt.receiveShadow = true; g.add(belt);
    for (let z = -len / 2 + 0.3; z < len / 2; z += 2.4) for (const s of [-1, 1]) g.add(box(0.1, 0.14, 0.1, mInk, s * 0.62, 0.07, z, 0));
    for (const zz of [-len / 2, len / 2]) { const ro = cyl(0.12, 1.42, mSteel, 18); ro.rotation.z = Math.PI / 2; ro.position.set(0, 0.62, zz); g.add(ro); }
    if (key) belts[key] = bm; return g; };
  conveyor(-2.4, 6.6, -2.4, -23.4, 'T-006'); conveyor(0, 6.6, 0, -28.1, 'T-011'); conveyor(2.4, 6.6, 2.4, -24.4, 'T-002'); conveyor(2.4, -24.4, 0.25, -27.3, 'T-002b');
  { scene.add(box(1.5, 0.66, 15.0, M('#b9a385', { map: woodTex(9, '#b9a385') }), 0, 0.33, -38.9, 0.03)); for (const s of [-1, 1]) scene.add(box(0.09, 0.09, 15.0, mSteel, s * 0.36, 0.71, -38.9, 0.02));
    for (let z = -31.6; z > -46.3; z -= 0.75) scene.add(box(1.24, 0.06, 0.2, mWood2, 0, 0.67, z, 0.02)); }

  // ---------- tickets: a lectern carrier per ticket; the ticket sheet + the work order lean back facing the camera side ----------
  const LEAN = 0.42, FLIP = (id) => (id === 'T-006' ? Math.PI : 0);   // T-006 faces -x: its shots are taken from the left
  const SH = (id) => id === HERO ? { w: 0.9, h: 1.4, cw: 1024, ch: 1593, fs: 60, dz: 0.52, L: 2.3 } : { w: 0.74, h: 1.0, cw: 640, ch: 865, fs: 38, dz: 0.42, L: 1.9 };
  const restPose = (id, dz) => { const s = SH(id), o = new THREE.Object3D(); o.position.set(-0.04 - (s.h / 2) * Math.sin(LEAN), 1.035 + (s.h / 2) * Math.cos(LEAN), dz); o.rotation.set(0, Math.PI / 2, 0); o.rotateX(-LEAN); o.updateMatrix(); return o; };
  const carriers = {};
  for (const id of IDS) {
    const s = SH(id), g = new THREE.Group(); scene.add(g);
    g.add(box(0.72, 0.3, s.L, M('#ecdcc0', { map: woodTex(id.length * 3 + IDS.indexOf(id), '#ecdcc0') }), 0, 0.885, 0, 0.05));
    const rest = { t: restPose(id, s.dz), o: restPose(id, -s.dz) };
    const brd = box(0.05, s.h * 1.02, s.L * 0.98, mWood2, 0, 0, 0, 0.02); brd.position.copy(rest.t.position); brd.position.z = 0; brd.position.x -= 0.035 * Math.cos(LEAN); brd.position.y -= 0.035 * Math.sin(LEAN); brd.rotation.z = LEAN; g.add(brd);
    const tk = U.canvasTex(s.cw, s.ch, null), wo = U.canvasTex(s.cw, s.ch, null);
    const ticket = textPlane(tk, s.w, s.h, { ei: 0.34 }); g.add(ticket); ticket.position.copy(rest.t.position); ticket.quaternion.copy(rest.t.quaternion);
    const order = textPlane(wo, s.w, s.h, { ei: 0.34 }); g.add(order); order.position.copy(rest.o.position); order.quaternion.copy(rest.o.quaternion);
    const tag = textPlane(U.label(id, { w: 512, h: 160, font: '800 {}px JB', bg: id === HERO ? TERRA : '#f1e2c6', fg: id === HERO ? '#fff' : INK }), 0.62, 0.194, { ei: 0.4 }); tag.position.set(0.362, 0.885, 0); tag.rotation.y = Math.PI / 2; g.add(tag);
    carriers[id] = { g, ticket, order, tk, wo, rest, s, last: '', lastWO: '' };
  }
  // where a ticket's sheet sits (world) when its carrier is parked at z
  const parked = (id, z, which = 'o') => { const R = new THREE.Matrix4().makeRotationY(FLIP(id)), m = R.clone().setPosition(LX[id], 0, z); return { p: carriers[id].rest[which].position.clone().applyMatrix4(m), n: new V3(Math.cos(LEAN), Math.sin(LEAN), 0).applyMatrix4(R) }; };

  // ---------- routes + integrated motion ----------
  const routes = {};
  for (const id of IDS) {
    const x = LX[id], pts = [[x, ZS.intake], [x, ZS.spec], [x, ZS.booth], [x, ZS.eval], [x, ZS.gate]], st = { intake: 0, spec: 1, booth: 2, eval: 3, gate: 4 };
    if (id === 'T-006') { pts.push([x - 1.3, ZS.gate - 0.3], [CRATE.x, CRATE.z]); st.tray = 6; }
    else { pts.push([x, -24.6], [0.12, -27.4], [0, ZS.air], [0, -31.8], [0, id === 'T-011' ? -39.2 : -36.8]); st.air = 7; st.main = 9; }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    routes[id] = { pts, cum, stops: Object.fromEntries(Object.entries(st).map(([k, i]) => [k, cum[i]])) };
  }
  const at = (id, s) => { const { pts, cum } = routes[id]; s = clamp(s, 0, cum[cum.length - 1]); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const u = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [mix(pts[i - 1][0], pts[i][0], u), mix(pts[i - 1][1], pts[i][1], u), i]; };
  const stopOf = (id, u, t) => { const S = routes[id].stops, E = UE[id];
    if (id === 'T-006' && u >= E.app) return t >= B.andon && t < B.a_insaan - 0.1 ? S.gate : S.tray;   // escalated: waits at the gate until "insaan", then the crate
    if (u >= E.merge) return S.main; if (u >= E.app) return S.air; if (u >= E.eval) return S.gate; if (u >= E.rev) return S.eval; if (u >= E.build) return S.booth;
    if (id === HERO) return t >= B.sp_md - 0.4 ? S.spec : S.intake; return u >= E.spec ? S.spec : S.intake; };
  const HZ = 240, NS = Math.ceil((DUR + 1) * HZ) + 2, SARR = {};
  for (const id of IDS) { const a = new Float32Array(NS); let s = 0, v = 0; for (let k = 0; k < NS; k++) { const t = k / HZ, tg = stopOf(id, tau(t), t), dt = 1 / HZ, vmax = t > B.andon - 0.2 && t < B.andon + 2.4 ? 26 : (id === HERO && t > B.merge && t < B.merge_end ? 12 : 8.5);
      const want = clamp((tg - s) / 0.3, -vmax, vmax); v += (want - v) * (1 - Math.exp(-dt / 0.13)); s += v * dt; if (Math.abs(tg - s) < 0.002 && Math.abs(v) < 0.02) { s = tg; v = 0; } a[k] = s; } SARR[id] = a; }
  const sOf = (id, t) => { const f = clamp(t * HZ, 0, NS - 1.001), i = Math.floor(f), u = f - i; return SARR[id][i] * (1 - u) + SARR[id][i + 1] * u; };
  const posOf = (id, t) => { const s = sOf(id, t), [x, z, seg] = at(id, s); let y = 0, tilt = 0; if (id === 'T-006') { const st = routes[id].stops, u = clamp((s - st.gate) / (st.tray - st.gate)); y = -0.36 * eIn(u); tilt = -0.3 * eIn(u); } return { x, z, y, tilt, s, seg }; };
  const nearStop = (id, t, stop, w = 0.35) => Math.abs(sOf(id, t) - routes[id].stops[stop]) < w;
  window.__dbg = { tau, SARR, routes, stopOf, posOf, UE };

  // ---------- 1 · hook: Lauren Tan's real monthly PRs as a staircase of paper stacks ----------
  const LT = DATA.lauren, HS = 2.5 / 3127;
  const SP = (i) => new V3(1.3 + i * 0.06, 0, 15.0 - i * 0.72);
  const edgeTex = U.canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#f6efe2'; g.fillRect(0, 0, w, h); const r = U.rng(4); for (let y = 0; y < h; y += 8) { g.fillStyle = `rgba(120,95,60,${0.16 + r() * 0.2})`; g.fillRect(0, y, w, 2); if (r() < 0.25) { g.fillStyle = 'rgba(217,119,87,0.35)'; g.fillRect(0, y + 3, w, 2); } } }, { repeat: [1, 1] });
  const prTop = U.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#8250df'; U.rr(g, 28, 30, 210, 70, 35); g.fill(); g.fillStyle = '#fff'; g.font = '800 40px Archivo'; g.textBaseline = 'middle'; g.fillText('Merged', 70, 66);
    g.fillStyle = INK; g.font = '800 40px JB'; g.fillText('PR', 262, 66); const r = U.rng(31); for (let i = 0; i < 6; i++) { g.fillStyle = i % 3 === 0 ? 'rgba(43,42,40,0.55)' : 'rgba(43,42,40,0.22)'; U.rr(g, 30, 140 + i * 52, 140 + r() * 300, 22, 11); g.fill(); }
    g.fillStyle = 'rgba(63,166,107,0.45)'; g.fillRect(28, 450, 230, 16); g.fillStyle = 'rgba(214,69,69,0.38)'; g.fillRect(268, 450, 90, 16); });
  const stacks = LT.prs.map((n, i) => { const g = new THREE.Group(); g.position.copy(SP(i)); g.rotation.y = 0.4636; scene.add(g);
    const em = new THREE.MeshStandardMaterial({ map: edgeTex.clone(), roughness: 0.9 }); em.map.needsUpdate = true; const tm = M('#fbf6ec');
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.6), [em, em, tm, tm, em, em]); body.castShadow = body.receiveShadow = true; g.add(body);
    const top = textPlane(prTop, 0.58, 0.58, { ei: 0.28 }); top.rotation.x = -Math.PI / 2; g.add(top);
    const big = i === 7, tagT = U.canvasTex(512, 230, null), tag = textPlane(tagT, big ? 1.0 : 0.66, big ? 0.45 : 0.3, { ei: 0.42, cast: true }); g.add(tag);
    return { g, body, top, em, tagT, tag, n, i, big, last: '' }; });
  const drawTag = (s, txt) => U.redraw(s.tagT, (g, w, h) => { g.fillStyle = s.big ? '#fff3dc' : IVORY; U.rr(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.strokeStyle = s.big ? TERRA : INK; g.lineWidth = s.big ? 12 : 8; U.rr(g, 9, 9, w - 18, h - 18, 22); g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 66px Kalam'; g.fillText(LT.months[s.i], w / 2, 62); g.font = `800 ${s.big ? 104 : 92}px JB`; g.fillStyle = s.big ? TERRA : INK; g.fillText(txt, w / 2, 160); });
  const easel = new THREE.Group(); easel.position.set(-0.5, 0, 8.7); easel.rotation.y = 0.4636; scene.add(easel);
  for (const s of [-1, 1]) { const leg = box(0.08, 3.4, 0.08, mWood2, s * 1.1, 1.6, 0.12, 0); leg.rotation.z = s * 0.1; easel.add(leg); }
  easel.add(box(3.25, 0.08, 0.2, mWood2, 0, 1.36, 0.2, 0.02)); easel.add(box(3.2, 1.82, 0.05, mWood, 0, 2.38, 0.08, 0.02));
  const slide = textPlane(TX['slide.jpg'], 3.0, 3.0 * 1182 / 2096, { ei: 0.42 }); slide.position.set(0, 2.38, 0.115); easel.add(slide);
  const magnifier = (r) => { const g = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 12, 48), M('#3d3a36', { r: 0.4, m: 0.5 })); ring.castShadow = true; g.add(ring);
    g.add(fx(new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 40), new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }))));
    const hd = box(r * 0.22, r * 1.9, r * 0.22, mWood2, 0, -r * 2.0, 0, 0.02); g.add(hd); g.userData.handle = hd; return g; };
  const lensG = magnifier(0.34); scene.add(lensG);

  // ---------- 2 · the shared checkout ----------
  const bench = new THREE.Group(); bench.position.set(-7.0, 0, 9.4); bench.rotation.y = 0.35; scene.add(bench);
  bench.add(box(1.7, 0.1, 1.3, M(WOOD, { map: woodTex(12) }), 0, 0.95, 0, 0.03)); for (const [x, z] of [[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.55], [0.75, 0.55]]) bench.add(box(0.09, 0.92, 0.09, mWood2, x, 0.46, z, 0));
  const cssLines = '.list {\n  display: grid;\n  gap: 12px;\n}\n.search {\n  border: 1px;\n}';
  const cssA = U.canvasTex(512, 640, U.mdSheet('styles.css', cssLines, { fs: 46 })); const cssB = U.canvasTex(512, 640, (g, w, h) => { U.mdSheet('styles.css', cssLines, { fs: 46 })(g, w, h); const r = U.rng(9); g.strokeStyle = RED; g.lineWidth = 10; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(30 + r() * 60, 120 + r() * 440); g.bezierCurveTo(160, 100 + r() * 480, 330, 120 + r() * 440, 490, 120 + r() * 440); g.stroke(); } g.fillStyle = RED; g.font = '800 58px JB'; g.textAlign = 'center'; g.fillText('conflict!', w / 2, 600); });
  const cssSheet = textPlane(cssA, 0.56, 0.7, { ei: 0.38 }); cssSheet.rotation.x = -Math.PI / 2; cssSheet.position.set(-0.22, 1.006, 0.05); bench.add(cssSheet);
  const jsSheet = textPlane(U.canvasTex(512, 640, U.mdSheet('app.js', 'import { list }\n from "./list.js"\n\nlist.render()', { fs: 46 })), 0.5, 0.62, { ei: 0.38 }); jsSheet.rotation.x = -Math.PI / 2; jsSheet.rotation.z = 0.16; jsSheet.position.set(0.48, 1.004, 0.22); bench.add(jsSheet);
  const makeArm = (mat, tool, scale = 1) => { const g = new THREE.Group(); g.scale.setScalar(scale); const base = cyl(0.22, 0.18, mInk); base.position.y = 0.09; g.add(base);
    const yawG = new THREE.Group(); yawG.position.y = 0.18; g.add(yawG); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), mat); sh.castShadow = true; yawG.add(sh);
    const up = new THREE.Group(); yawG.add(up); up.add(box(0.14, 0.85, 0.14, mat, 0, 0.425, 0, 0.05));
    const el = new THREE.Group(); el.position.y = 0.85; up.add(el); el.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), mInk)); el.add(box(0.11, 0.72, 0.11, mat, 0, 0.36, 0, 0.04));
    const wr = new THREE.Group(); wr.position.y = 0.72; el.add(wr); wr.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), mInk));
    if (tool === 'grab') for (const s of [-1, 1]) { const f = box(0.04, 0.2, 0.06, mInk, s * 0.06, 0.12, 0, 0.01); f.rotation.z = -s * 0.25; wr.add(f); }
    if (tool === 'poke') { const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 10), mInk); c.position.y = 0.12; wr.add(c); }
    g.userData.pose = (yaw, a, b, c) => { yawG.rotation.y = yaw; up.rotation.x = a; el.rotation.x = b; wr.rotation.x = c; };
    g.userData.ik = (yaw, D, dy, c = 0.4) => { const L1 = 0.85, L2 = 0.8, r = clamp(Math.hypot(D, dy), 0.25, L1 + L2 - 0.01); const phi = Math.atan2(D, dy), al = Math.acos(clamp((L1 * L1 + r * r - L2 * L2) / (2 * L1 * r), -1, 1)), be = Math.acos(clamp((L1 * L1 + L2 * L2 - r * r) / (2 * L1 * L2), -1, 1));
      yawG.rotation.y = yaw; up.rotation.x = phi - al; el.rotation.x = Math.PI - be; wr.rotation.x = c; };
    g.userData.tip = wr; return g; };
  const SESS = [[-0.62, -0.5], [0.66, -0.46], [0.05, 0.58]].map(([x, z], k) => { const a = makeArm(mTerra, 'grab', 0.62); a.position.set(x, 1.0, z); bench.add(a);
    const tg = textPlane(U.label(`session ${k + 1}`, { w: 512, h: 160, fs: 92, bg: '#fbe3d8', stroke: TERRA }), 0.5, 0.156, { ei: 0.45 }); if (k < 2) tg.position.set(x * 1.18, 1.012, z - 0.2); else tg.position.set(-0.42, 1.012, 0.53); tg.rotation.set(-Math.PI / 2, 0, 0); bench.add(tg);
    const done = textPlane(U.label('done!', { w: 420, h: 180, fs: 120, bg: '#d5edd2', stroke: PASS }), 0.42, 0.18, { ei: 0.5 }); done.visible = false; scene.add(done);
    return { a, x, z, done, target: k < 2 ? new V3(-0.22, 1.02, 0.05) : new V3(0.48, 1.02, 0.22) }; });
  const sparks = []; { const r = U.rng(17); for (let i = 0; i < 36; i++) { const m = fx(new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.08), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffb347' : '#fff3c4', toneMapped: false }))); m.visible = false; bench.add(m); sparks.push({ m, v: new V3((r() - 0.5) * 2.6, 0.8 + r() * 2.2, (r() - 0.5) * 2.6), s: 0.5 + r() }); } }

  // ---------- 3 · the sign, the README banner, the ticket board ----------
  const SIGNZ = 2.8, signPivot = new THREE.Group(); signPivot.position.set(0, 7.75, SIGNZ); scene.add(signPivot);
  const signT = U.canvasTex(2048, 800, (g, w, h) => { g.fillStyle = WOOD; U.rr(g, 10, 10, w - 20, h - 20, 50); g.fill(); const r = U.rng(5); for (let i = 0; i < 120; i++) { g.strokeStyle = `rgba(120,70,30,${0.06 + r() * 0.08})`; g.lineWidth = 2 + r() * 3; g.beginPath(); const y = 30 + r() * (h - 60); g.moveTo(30, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 20, w * 0.7, y + (r() - 0.5) * 20, w - 30, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 18; U.rr(g, 14, 14, w - 28, h - 28, 46); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 330px JB'; g.fillText('factory/', w / 2, h / 2 + 10); });
  const sign = textPlane(signT, 5.2, 2.03, { ei: 0.32, cast: true }); sign.position.y = -1.015; signPivot.add(sign); signPivot.add(box(5.2, 2.0, 0.07, mWood2, 0, -1.015, -0.05, 0.02));
  for (const s of [-1, 1]) { const c = box(0.025, 0.8, 0.025, mInk, s * 2.3, 0.4, 0, 0); c.castShadow = false; signPivot.add(c); }
  const bannerPivot = new THREE.Group(); bannerPivot.position.set(0, 5.62, SIGNZ + 0.06); scene.add(bannerPivot);
  const banner = textPlane(TX['banner.png'], 3.7, 3.7 * 793 / 1983, { ei: 0.38 }); banner.position.y = -0.74; bannerPivot.add(banner);
  const credit = textPlane(U.canvasTex(1400, 300, (g, w, h) => { g.fillStyle = IVORY; U.rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; U.rr(g, 8, 8, w - 16, h - 16, 28); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; U.fit(g, 'Akshay Pachaar', w - 120, 124, '700 {}px Kalam'); g.fillText('Akshay Pachaar', w / 2, 112); g.fillStyle = '#5a4630'; U.fit(g, 'open source · MIT · README banner', w - 120, 62, '700 {}px JB'); g.fillText('open source · MIT · README banner', w / 2, 226); }), 3.7, 0.79, { ei: 0.4 });
  credit.position.y = -1.9; bannerPivot.add(credit); bannerPivot.add(box(3.84, 2.42, 0.06, mWood2, 0, -1.2, -0.05, 0.02));
  const board = new THREE.Group(); board.position.set(5.45, 0, 6.7); board.rotation.y = -0.35; scene.add(board);
  for (const s of [-1, 1]) { const leg = box(0.09, 3.2, 0.09, mWood2, s * 1.05, 1.5, -0.05, 0); leg.rotation.z = s * 0.06; board.add(leg); }
  board.add(box(2.4, 1.9, 0.1, M(CORK, { map: woodTex(33, CORK) }), 0, 2.15, 0, 0.03)); board.add(box(2.5, 2.0, 0.06, mWood, 0, 2.15, -0.04, 0.02));
  const boardHead = textPlane(U.label('factory/tickets/', { w: 1024, h: 180, font: '800 {}px JB', fs: 92, bg: TAB }), 2.0, 0.35, { ei: 0.4 }); boardHead.position.set(0, 3.35, 0.06); board.add(boardHead);
  const CARD = { w: 0.6, h: 0.8 }, cards = {};
  IDS.forEach((id, k) => { const m = textPlane(carriers[id].tk, CARD.w, CARD.h, { ei: 0.36 }); m.position.set(-0.72 + k * 0.72, 2.08 + (k === 1 ? 0.08 : -0.02), 0.07); m.rotation.z = [-0.06, 0.04, -0.03][k]; board.add(m);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), M(RED, { r: 0.4 })); pin.position.set(m.position.x, m.position.y + 0.33, 0.12); board.add(pin); cards[id] = m; });
  const FLY = { 'T-002': B.s_ticket - 0.05, 'T-011': B.s_ticket + 0.12, 'T-006': B.s_ticket + 0.29 };

  // ---------- stations: gantries carry their folder-tab plate on the beam ----------
  const gantry = (z, col, y = 3.4, title, sub) => { const g = new THREE.Group(); g.position.z = z; scene.add(g); const mt = M(col, { r: 0.7 });
    for (const s of [-1, 1]) g.add(box(0.36, y, 0.42, mt, s * 4.95, y / 2, 0, 0.05)); g.add(box(10.26, 0.48, 0.56, mt, 0, y, 0, 0.06));
    if (title) { const p = textPlane(tabTex(title, sub), 2.9, 1.076, { ei: 0.34, cast: true }); p.position.set(1.6, y + 0.1, 0.3); g.add(p); } return g; };
  // 5 · spec-writer: a press over each lane's work order
  const SPEC = gantry(ZS.spec, ST.spec, 3.4, 'spec-writer.md', 'writes the work order');
  const presses = IDS.map((id) => { const P = parked(id, 0), h = new THREE.Group(); h.position.set(P.p.x, 2.95, P.p.z); scene.add(h); h.add(box(0.12, 0.9, 0.12, mSteel, 0, 0.2, 0, 0.02)); const head = box(0.5, 0.24, 1.05, M('#8fb3d9'), 0, -0.3, 0, 0.05); h.add(head);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M(TERRA, { e: TERRA, ei: 0 })); lamp.position.set(0.27, -0.2, 0.42); h.add(lamp); return { h, head, lamp: lamp.material }; });
  // 6 · worktree booths
  const FILES = DATA.diff.files.map((f) => [f.path.split('/').pop(), f.n]);
  { const bm = box(9.0, 0.36, 0.36, M('#a9c9a2', { r: 0.7 }), 0, 0, 0, 0.04); hang(bm, 0, 3.72, ZS.booth + 1.95, 8.5, 3.8); const p = textPlane(tabTex('builder.md', 'isolation: worktree'), 2.9, 1.076, { ei: 0.34, cast: true }); p.position.set(1.6, 3.95, ZS.booth + 2.15); scene.add(p); }
  const booths = IDS.map((id) => { const g = new THREE.Group(); g.position.set(LX[id], 0, ZS.booth); scene.add(g); const fm = M('#a9c9a2', { r: 0.7 }), bw = 2.04, bl = 3.4, bh = 2.75;
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.09, bh, 0.09, fm, x * bw / 2, bh / 2, z * bl / 2, 0.02));
    for (const z of [-1, 1]) g.add(box(bw, 0.09, 0.09, fm, 0, bh, z * bl / 2, 0.02)); for (const x of [-1, 1]) g.add(box(0.09, 0.09, bl, fm, x * bw / 2, bh, 0, 0.02));
    for (const x of [-1, 1]) { const p = fx(new THREE.Mesh(new THREE.PlaneGeometry(bl, bh), mGlass)); p.rotation.y = Math.PI / 2; p.position.set(x * bw / 2, bh / 2, 0); g.add(p); }
    const roof = fx(new THREE.Mesh(new THREE.PlaneGeometry(bw, bl), mGlass)); roof.rotation.x = -Math.PI / 2; roof.position.y = bh; g.add(roof);
    const mkDoor = (zz) => { const d = new THREE.Group(); d.position.set(0, bh / 2, zz); g.add(d); for (const yy of [1, -1]) d.add(box(bw * 0.98, 0.06, 0.05, fm, 0, yy * (bh / 2 - 0.05), 0, 0.01)); for (const x of [-1, 1]) d.add(box(0.06, bh, 0.05, fm, x * bw * 0.49, 0, 0, 0.01)); d.add(fx(new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.96, bh * 0.96), mGlass))); return d; };
    const doorF = mkDoor(bl / 2), doorB = mkDoor(-bl / 2);
    const fas = textPlane(U.canvasTex(1024, 380, (q, w, h) => { q.fillStyle = '#e4f1df'; U.rr(q, 6, 6, w - 12, h - 12, 28); q.fill(); q.strokeStyle = INK; q.lineWidth = 10; U.rr(q, 9, 9, w - 18, h - 18, 24); q.stroke();
      q.fillStyle = INK; q.textBaseline = 'middle'; q.font = '800 96px JB'; q.fillText(id, 44, 94); q.font = '700 66px Kalam'; q.fillStyle = '#2f6b3f'; q.textAlign = 'right'; q.fillText('own git worktree', w - 44, 100); q.textAlign = 'left';
      q.fillStyle = INK; U.fit(q, RUNS[id].branch, w - 88, 58, '700 {}px JB'); q.fillText(RUNS[id].branch, 44, 270); }), 2.04, 0.757, { ei: 0.42 });
    fas.position.set(0, bh + 0.42, bl / 2 + 0.02); g.add(fas);
    const big = id === HERO, MW = big ? 0.9 : 0.66, MH = big ? 1.2 : 0.88, mon = new THREE.Group(); g.add(mon);
    if (big) { mon.position.set(1.48, 1.78, -0.62); mon.rotation.y = Math.PI / 2 - 0.35; } else { mon.position.set(-0.68, 1.7, -1.3); mon.rotation.y = 0.55; }   // the hero's diff screen stands outside the glass, on the camera side
    mon.add(box(MW + 0.06, MH + 0.08, 0.06, M('#3b3835'), 0, 0, -0.04, 0.03)); mon.add(box(0.06, 1.78 - MH / 2, 0.06, mInk, 0, -(MH / 2 + (1.78 - MH / 2) / 2), -0.05, 0));
    const mtex = U.canvasTex(big ? 768 : 384, big ? 1024 : 512, null), scr = screenPlane(mtex, MW, MH); mon.add(scr);
    { const side = id === 'T-006' ? -1 : 1, rt = U.canvasTex(1024, 300, (q, w, h) => { q.fillStyle = '#e4f1df'; U.rr(q, 6, 6, w - 12, h - 12, 30); q.fill(); q.strokeStyle = '#2f6b3f'; q.lineWidth = 12; U.rr(q, 9, 9, w - 18, h - 18, 26); q.stroke(); q.fillStyle = INK; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 210px JB'; q.fillText(id, w / 2, h / 2 + 8); });
      const roofTag = textPlane(rt, 1.7, 0.5, { ei: 0.45 }); roofTag.rotation.set(-Math.PI / 2, 0, Math.PI / 2); roofTag.position.set(side * 0.74, bh + 0.03, -0.75); g.add(roofTag); }   // reads upright in the top-down shot (screen-up = -x)
    const arm = makeArm(M('#8fbf86', { r: 0.6 }), 'poke', 0.55); arm.position.set(0.72, 0.74, 1.3); g.add(arm);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), M(PASS, { e: PASS, ei: 0 })); lamp.position.set(0.82, bh + 0.12, bl / 2 - 0.1); g.add(lamp);
    return { id, g, doorF, doorB, mtex, scr, arm, lamp: lamp.material, last: '' }; });
  // 7 · evaluator: a magnifier per lane in front of the work order, no hands
  const EVAL = gantry(ZS.eval, ST.inspect, 3.6, 'evaluator.md', 'read-only inspector');
  const mags = IDS.map((id) => { const P = parked(id, ZS.eval), g = new THREE.Group(); scene.add(g); const rod = box(0.08, 1, 0.08, mSteel, 0, 0, 0, 0.02); scene.add(rod);
    const mg = magnifier(0.33); mg.userData.handle.visible = false; g.add(mg); g.quaternion.setFromUnitVectors(new V3(0, 0, 1), P.n);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M('#fff', { e: '#ffffff', ei: 0 })); fl.position.set(0, 0.38, 0); g.add(fl); return { id, g, rod, P, flash: fl.material }; });
  const evTag = textPlane(U.canvasTex(768, 1024, (q, w, h) => { q.fillStyle = '#fff3e6'; U.rr(q, 6, 6, w - 12, h - 12, 34); q.fill(); q.strokeStyle = INK; q.lineWidth = 10; U.rr(q, 9, 9, w - 18, h - 18, 30); q.stroke();
    q.fillStyle = INK; q.textBaseline = 'middle'; q.font = '800 84px JB'; q.fillText('evaluator.md', 44, 96); q.fillStyle = 'rgba(43,42,40,0.6)'; q.font = '700 54px JB'; q.fillText('tools:', 44, 210);
    q.fillStyle = INK; q.font = '800 70px JB'; const tl = DATA.evaluator.tools.split(', '); q.fillText(tl.slice(0, 2).join(', ') + ',', 44, 300); q.fillText(tl.slice(2).join(', '), 44, 384);
    q.fillStyle = RED; q.font = '700 54px JB'; q.fillText('disallowedTools:', 44, 506); q.font = '800 70px JB'; const dl = DATA.evaluator.disallowedTools.split(', '); q.fillText(dl.slice(0, 2).join(', ') + ',', 44, 596); q.fillText(dl.slice(2).join(', '), 44, 680);
    q.save(); q.translate(w / 2, 862); q.rotate(-0.1); q.strokeStyle = RED; q.lineWidth = 14; U.rr(q, -250, -78, 500, 156, 22); q.stroke(); q.fillStyle = RED; q.font = '900 96px Archivo'; q.textAlign = 'center'; q.fillText('NO EDIT', 0, 8); q.restore(); }), 0.96, 1.28, { ei: 0.42 });
  evTag.position.set(4.0, 1.95, ZS.eval - 2.9); evTag.rotation.y = 0.9; scene.add(evTag); scene.add(box(0.06, 1.35, 0.06, mInk, 4.0 - 0.04 * Math.sin(0.9), 0.66, ZS.eval - 2.9 - 0.04 * Math.cos(0.9), 0));
  { const tb = box(1.02, 1.34, 0.04, mWood2, 4.0 - 0.03 * Math.sin(0.9), 1.95, ZS.eval - 2.9 - 0.03 * Math.cos(0.9), 0.01); tb.rotation.y = 0.9; scene.add(tb); }
  const evMonT = U.canvasTex(768, 1024, null), evMon = new THREE.Group(); evMon.position.set(4.35, 1.95, ZS.eval - 1.3); evMon.rotation.y = 0.82; scene.add(evMon);
  evMon.add(box(1.08, 1.42, 0.08, M('#3b3835'), 0, 0, -0.05, 0.03)); evMon.add(box(0.08, 1.3, 0.08, mInk, 0, -1.3, -0.05, 0)); const evScr = screenPlane(evMonT, 1.0, 1.333); evMon.add(evScr);
  // 8 · approver: a rubber stamp per lane aimed at the work order, the rule, the needs-human crate, the cord
  gantry(ZS.gate - 0.2, ST.approve, 3.5, 'approver.md', 'merge alone, or ask a person');
  const LINES = { 'T-002': DATA.diff.lines, 'T-006': 539, 'T-011': 41 };
  const gates = IDS.map((id) => { const side = id === 'T-006' ? -1 : 1, P = parked(id, ZS.gate), g = new THREE.Group(); g.position.set(LX[id], 0, ZS.gate); scene.add(g);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M('#ffffff', { e: '#ffffff', ei: 0 })); lamp.position.set(LX[id], 2.86, ZS.gate + 0.12); scene.add(lamp); scene.add(box(0.02, 0.38, 0.02, mInk, LX[id], 3.08, ZS.gate + 0.12, 0));   // status lamp under the approver beam
    const stamp = new THREE.Group(); scene.add(stamp); stamp.quaternion.setFromUnitVectors(UP, P.n); const hd = cyl(0.09, 0.3, mWood2, 16); hd.position.y = 0.22; stamp.add(hd);
    const rod = box(0.05, 1, 0.05, mSteel, 0, 0, 0, 0); scene.add(rod);   // the stamp hangs from the beam: nothing stands between the camera and the sheet stamp.add(box(0.5, 0.12, 0.7, M('#c4473a', { r: 0.6 }), 0, 0.02, 0, 0.03));
    const dT = U.canvasTex(640, 820, null), disp = textPlane(dT, 0.72, 0.92, { ei: 0.45 }), dz = side < 0 ? -0.85 : 0.75, dx = side < 0 ? -1.3 : 1.38; disp.position.set(dx, 1.5, dz); disp.rotation.y = side < 0 ? -0.6 : 0.72; g.add(disp); g.add(box(0.05, 1.05, 0.05, mInk, dx, 0.52, dz - 0.02, 0));   // T-006's sits behind its ticket, facing the andon camera
    return { id, g, P, stamp, rod, lamp, dT, disp, last: '' }; });
  const ruleT = U.canvasTex(768, 1024, (q, w, h) => { q.fillStyle = '#fbf6ec'; U.rr(q, 6, 6, w - 12, h - 12, 30); q.fill(); q.strokeStyle = INK; q.lineWidth = 10; U.rr(q, 9, 9, w - 18, h - 18, 26); q.stroke();
    q.fillStyle = '#e9dcc4'; q.fillRect(9, 9, w - 18, 110); q.fillStyle = INK; q.textBaseline = 'middle'; q.font = '800 54px JB'; q.fillText('factory/config.json', 40, 66);
    q.font = '800 66px JB'; q.fillStyle = TERRA; q.fillText('"maxDiffLines":', 40, 220); q.fillStyle = INK; q.font = '900 150px JB'; q.fillText(String(DATA.config.maxDiffLines), 40, 360);
    q.fillStyle = 'rgba(43,42,40,0.6)'; q.font = '700 50px JB'; q.fillText('scripts/cli.ts : 303', 40, 520); q.fillStyle = '#1e1d1b'; U.rr(q, 30, 570, w - 60, 400, 20); q.fill();
    q.font = '700 52px JB'; ['if (lines >', '  config', '  .maxDiffLines)', '  reasons.push(…)'].forEach((l, i) => { q.fillStyle = i === 0 ? '#ffd58a' : '#efe7d8'; q.fillText(l, 60, 640 + i * 86); }); });
  const rule = textPlane(ruleT, 0.9, 1.2, { ei: 0.42 }); rule.position.set(-4.6, 1.95, ZS.gate - 2.0); rule.rotation.y = -0.55; scene.add(rule); scene.add(box(0.06, 1.35, 0.06, mInk, -4.6, 0.67, ZS.gate - 2.05, 0));
  { const rb = box(0.96, 1.26, 0.04, mWood2, -4.6 - 0.03 * Math.sin(-0.55), 1.95, ZS.gate - 2.0 - 0.03 * Math.cos(-0.55), 0.01); rb.rotation.y = -0.55; scene.add(rb); }
  const crate = new THREE.Group(); crate.position.set(CRATE.x, 0, CRATE.z); scene.add(crate); const cm = M(WOOD, { map: woodTex(41) });
  crate.add(box(1.7, 0.1, 2.3, cm, 0, 0.2, 0, 0.02)); for (const s of [-1, 1]) { crate.add(box(1.7, 0.62, 0.1, cm, 0, 0.5, s * 1.1, 0.02)); crate.add(box(0.1, 0.62, 2.3, cm, s * 0.8, 0.5, 0, 0.02)); }
  const crateTag = textPlane(U.canvasTex(1024, 260, (q, w, h) => { q.fillStyle = WOOD; U.rr(q, 6, 6, w - 12, h - 12, 26); q.fill(); q.strokeStyle = INK; q.lineWidth = 12; U.rr(q, 9, 9, w - 18, h - 18, 22); q.stroke(); q.fillStyle = INK; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 140px JB'; q.fillText('needs-human', w / 2, h / 2 + 6); }), 1.6, 0.406, { ei: 0.42 });
  crateTag.position.set(0, 0.95, 1.17); crate.add(crateTag);
  const chute = box(3.2, 0.06, 1.1, M('#d9b98e', { map: woodTex(44, '#d9b98e') }), -5.15, 0.62, ZS.gate - 0.95, 0.02); chute.rotation.set(0, -0.42, 0.14); scene.add(chute);   // gate → crate ramp
  const noteT = U.canvasTex(640, 560, (q, w, h) => { q.fillStyle = '#fff59a'; q.fillRect(0, 0, w, h); q.fillStyle = INK; q.textBaseline = 'top'; q.font = '700 50px Kalam'; ['21:09 a person approved', '→ merge conflict', '→ round 2 PASS', '   28/28 · 39/39', '→ escalated again'].forEach((l, i) => q.fillText(l, 30, 30 + i * 100)); });
  const note = textPlane(noteT, 0.6, 0.525, { ei: 0.45 }); note.visible = false; scene.add(note);
  const CORD_X = -3.75, cordPts = 70, cordGeo = new THREE.BufferGeometry(), cordPos = new Float32Array(cordPts * 3); cordGeo.setAttribute('position', new THREE.BufferAttribute(cordPos, 3));
  scene.add(fx(new THREE.Line(cordGeo, new THREE.LineBasicMaterial({ color: '#d99a2b' }))));
  const handle = new THREE.Group(); scene.add(handle); handle.add(box(0.04, 0.5, 0.04, M('#d99a2b'), 0, -0.25, 0, 0)); handle.add(box(0.2, 0.16, 0.16, M(RED), 0, -0.56, 0, 0.05));
  for (let z = 5; z > -27; z -= 6.4) scene.add(box(0.07, 2.95, 0.07, mSteel, CORD_X, 1.47, z, 0));
  const setCord = (pull) => { for (let i = 0; i < cordPts; i++) { const u = i / (cordPts - 1), z = mix(5, -26.6, u), segU = ((5 - z) % 6.4) / 6.4; let y = 2.92 - 0.2 * Math.sin(Math.PI * segU); y -= pull * 0.5 * Math.exp(-((z - (ZS.gate + 0.4)) ** 2) / 5); cordPos.set([CORD_X, y, z], i * 3); }
    cordGeo.attributes.position.needsUpdate = true; handle.position.set(CORD_X, 2.74 - pull * 0.5, ZS.gate + 0.4); };
  // 9 · merge airlock, main, the clock
  const AIR = new THREE.Group(); AIR.position.set(0, 0, ZS.air); scene.add(AIR); const am = M(ST.merge, { r: 0.7 });
  for (const x of [-1, 1]) { for (const z of [-1, 1]) AIR.add(box(0.14, 2.7, 0.14, am, x * 1.12, 1.35, z * 1.33, 0.03)); AIR.add(box(0.14, 0.5, 2.8, am, x * 1.12, 0.25, 0, 0.03));
    const gp = fx(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), mGlass)); gp.rotation.y = Math.PI / 2; gp.position.set(x * 1.12, 1.6, 0); AIR.add(gp); }   // glass sides: the merge is seen, not hidden
  AIR.add(box(2.38, 0.16, 2.8, am, 0, 2.72, 0, 0.04));
  const doors = [1, -1].map((s) => { const d = box(2.1, 1.9, 0.1, M('#e9b9b2'), 0, 1.75, s * 1.42, 0.03); AIR.add(d); return d; });
  const airLamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), M(PASS, { e: PASS, ei: 0 })); airLamp.position.set(0.9, 2.95, 1.2); AIR.add(airLamp);
  { const p = textPlane(tabTex('merge queue', 'cli.ts · one branch at a time'), 2.6, 0.965, { ei: 0.34, cast: true }); p.position.set(0.9, 3.45, 1.46); p.rotation.y = 0.2; AIR.add(p); }
  const graphG = new THREE.Group(); scene.add(graphG); graphG.add(box(0.07, 0.02, 15.2, mInk, 1.2, 0.012, -38.9, 0));
  const nodes = []; for (let z = -31.6; z > -46.3; z -= 1.2) { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 20), M('#f4ead7')); n.position.set(1.2, 0.03, z); graphG.add(n); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 24), mInk); ring.rotation.x = Math.PI / 2; ring.position.set(1.2, 0.05, z); graphG.add(ring); nodes.push(n); }
  const nearestNode = (z) => nodes.reduce((a, n) => (Math.abs(n.position.z - z) < Math.abs(a.position.z - z) ? n : a));
  const mergeNode = { 'T-011': nearestNode(-39.2), 'T-002': nearestNode(-36.8) };
  const mainSign = textPlane(U.canvasTex(900, 420, (q, w, h) => { q.fillStyle = '#d5edd2'; U.rr(q, 6, 6, w - 12, h - 12, 60); q.fill(); q.strokeStyle = '#2f7d50'; q.lineWidth = 14; U.rr(q, 10, 10, w - 20, h - 20, 56); q.stroke();
    q.fillStyle = '#2f7d50'; q.beginPath(); q.arc(170, h / 2, 110, 0, 6.283); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 26; q.beginPath(); q.moveTo(115, h / 2); q.lineTo(158, h / 2 + 44); q.lineTo(232, h / 2 - 50); q.stroke();
    q.fillStyle = INK; q.textBaseline = 'middle'; q.font = '800 190px JB'; q.fillText('main', 330, h / 2 + 8); }), 2.4, 1.12, { ei: 0.4, cast: true });
  mainSign.rotation.y = 0.25; hang(mainSign, 0.2, 4.6, -40.4, 8.5, 0.9);
  const ctags = Object.fromEntries(['T-011', 'T-002'].map((id) => { const h = (EV[id].find((e) => e.stage === 'merge') || {}).commit; const m = textPlane(U.label(`${h} · ${id}`, { w: 760, h: 170, font: '800 {}px JB', fs: 80, bg: '#d5edd2', stroke: '#2f7d50' }), 0.95, 0.212, { ei: 0.48 }); m.visible = false; scene.add(m); return [id, m]; }));
  const clockT = U.canvasTex(1024, 640, null), clock = textPlane(clockT, 1.9, 1.19, { ei: 0.45, cast: true }); clock.rotation.y = 0.75; hang(clock, -0.2, 3.75, -37.9, 8.5, 0.6);   // above the main rail, just behind where T-002 lands
  // 10 · the record + kaizen.md
  const printer = new THREE.Group(); printer.position.set(-8.3, 0, -30.6); printer.rotation.y = Math.PI / 2; scene.add(printer);
  printer.add(box(1.3, 1.1, 0.9, M(ST.record), 0, 0.55, 0, 0.06)); printer.add(box(0.9, 0.06, 0.2, mInk, 0, 1.12, 0.15, 0.01));
  { const p = textPlane(tabTex('factory/runs/', 'every run leaves a record'), 2.2, 0.816, { ei: 0.34, cast: true }); p.rotation.y = Math.PI / 2; hang(p, -8.6, 3.3, -31.7, 8.5, 0.8); }
  const tapeLines = RUNS[HERO].events.map((e) => [e.clock, e.stage === 'status' ? '→ ' + e.to : e.stage + (e.verdict ? ' ' + e.verdict : e.decision ? ' ' + e.decision : e.result ? ' ' + e.result : '')]);
  const tapeT = U.canvasTex(720, 1745, (q, w, h) => { q.fillStyle = '#fdfaf3'; q.fillRect(0, 0, w, h); q.fillStyle = INK; q.textBaseline = 'top'; q.font = '800 50px JB'; q.fillText('runs/T-002.json', 34, 34); q.fillStyle = 'rgba(43,42,40,0.3)'; q.fillRect(34, 104, w - 68, 4);
    tapeLines.forEach(([c, s], i) => { q.fillStyle = 'rgba(43,42,40,0.6)'; q.font = '700 44px JB'; q.fillText(c, 34, 140 + i * 172); q.fillStyle = /PASS|MERGE|merged/.test(s) ? '#2f7d50' : INK; q.font = '800 54px JB'; q.fillText(s, 34, 192 + i * 172); });
    q.fillStyle = PASS; q.font = '900 60px JB'; q.fillText('outcome: merged', 34, 160 + tapeLines.length * 172); });
  const tapeG = new THREE.Group(); tapeG.position.set(-8.3 + 0.16, 1.13, -30.6); tapeG.rotation.y = Math.PI / 2; scene.add(tapeG);
  const tape = textPlane(tapeT, 0.66, 1.6, { ei: 0.45, side: THREE.DoubleSide }); tape.geometry.translate(0, 0.8, 0); tapeG.add(tape);
  const kzT = U.canvasTex(1024, 1100, U.mdSheet('factory/kaizen.md', DATA.kaizen.replace(/\n\n/g, '\n').trim(), { fs: 46 }));
  const kaizen = textPlane(kzT, 1.7, 1.83, { ei: 0.42 }); kaizen.position.set(-10.42, 2.55, -33.7); kaizen.rotation.y = Math.PI / 2; scene.add(kaizen); scene.add(box(0.06, 1.98, 1.85, M(CORK, { map: woodTex(51, CORK) }), -10.5, 2.55, -33.7, 0.02));
  // the process line (thesis): a ribbon along the hero's route, lit on "process"
  const procU = { uP: { value: 0 }, uT: { value: 0 } };
  { const pts = [[3.45, 6.6], [3.45, -24.6], [1.35, -27.4], [1.35, -46]], cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const pos = [], sv = [], idx = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], r0 = pts[Math.max(i - 1, 0)], dx = q[0] - r0[0], dz = q[1] - r0[1], L = Math.hypot(dx, dz), nx = -dz / L * 0.15, nz = dx / L * 0.15;
      pos.push(p[0] + nx, 0.02, p[1] + nz, p[0] - nx, 0.02, p[1] - nz); sv.push(cum[i], cum[i]); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('sv', new THREE.Float32BufferAttribute(sv, 1)); g.setIndex(idx);
    const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...procU, uL: { value: cum[cum.length - 1] } }, side: THREE.DoubleSide,
      vertexShader: 'attribute float sv; varying float vS; void main(){ vS = sv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uP, uT, uL; varying float vS; void main(){ float lit = 1.0 - smoothstep(uP * uL - 1.5, uP * uL, vS); float dash = 0.75 + 0.25 * step(0.5, fract(vS * 0.8 - uT * 1.6)); gl_FragColor = vec4(vec3(0.69, 0.18, 0.10) * 1.25 * dash, lit * 0.95); }' });
    scene.add(fx(new THREE.Mesh(g, pm))); }
  // 12 · the CTA wall
  const repoP = textPlane(TX['repo_page.png'], 2.4, 2.4 * 3000 / 2200, { ei: 0.42 }); repoP.position.set(-1.75, 3.5, -47.1); scene.add(repoP); scene.add(box(2.52, 2.4 * 3000 / 2200 + 0.12, 0.06, mWood2, -1.75, 3.5, -47.2, 0.02));
  const CW = 2.2, CH = CW * 1200 / 1080;
  const ctaT = U.canvasTex(1080, 1200, (q, w, h) => { q.fillStyle = IVORY; U.rr(q, 6, 6, w - 12, h - 12, 48); q.fill(); q.strokeStyle = INK; q.lineWidth = 12; U.rr(q, 10, 10, w - 20, h - 20, 44); q.stroke();
    q.drawImage(logo, 380, 36, 320, 320); q.fillStyle = INK; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '700 82px Kalam'; q.fillText('repo + setup prompt', w / 2, 412);
    q.fillStyle = TERRA; U.rr(q, 70, 470, w - 140, 160, 80); q.fill(); q.fillStyle = '#fff'; U.fit(q, 'COMMENT "FACTORY"', w - 240, 104, 'italic 900 {}px Archivo'); q.fillText('COMMENT "FACTORY"', w / 2, 554);
    q.fillStyle = INK; q.font = '700 70px Kalam'; q.fillText('DM mein aa jayega', w / 2, 702); });
  const cta = new THREE.Group(); cta.position.set(1.55, 3.3, -47.05); scene.add(cta); const ctaBoard = textPlane(ctaT, CW, CH, { ei: 0.45 }); cta.add(ctaBoard); cta.add(box(CW + 0.12, CH + 0.12, 0.08, mWood2, 0, 0, -0.06, 0.03));
  const btnTex = (lbl, icon, bg, fg = INK) => U.canvasTex(640, 200, (q, w, h) => { q.fillStyle = bg; U.rr(q, 6, 6, w - 12, h - 12, 94); q.fill(); q.strokeStyle = INK; q.lineWidth = 9; U.rr(q, 9, 9, w - 18, h - 18, 90); q.stroke(); q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle'; U.fit(q, `${icon} ${lbl}`, w - 100, 92, '900 {}px Archivo'); q.fillText(`${icon} ${lbl}`, w / 2, h / 2 + 4); });
  const bx = (px) => (px - 540) / 1080 * CW, by = (py) => (600 - py) / 1200 * CH, BWW = 450 / 1080 * CW, BHH = 140 / 1200 * CH;
  const BTN = [['FOLLOW', '＋', 'FOLLOWING', '✓', 295, 858], ['LIKE', '♥', 'LIKED', '♥', 785, 858], ['SHARE', '➤', 'SHARED', '✓', 295, 1028], ['SAVE', '⬇', 'SAVED', '✓', 785, 1028]];
  const buttons = BTN.map(([a, ia, b2, ib, x, y], k) => { const idle = btnTex(a, ia, '#ffffff'), done = btnTex(b2, ib, k === 1 ? '#ff3b5c' : '#d5edd2', k === 1 ? '#fff' : INK);
    const face = new THREE.MeshBasicMaterial({ map: idle, toneMapped: false }), side = M('#d8d0c2'), m = new THREE.Mesh(new THREE.BoxGeometry(BWW, BHH, 0.06), [side, side, side, side, face, M('#333')]);
    const g = new THREE.Group(); g.position.set(bx(x), by(y), 0.06); g.add(m); cta.add(g); return { g, face, idle, done }; });
  const arrow = new THREE.Shape(); [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.48], [0.23, -0.45], [0.16, -0.31], [0.29, -0.31]].forEach(([x, y], k) => (k ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  const cursor = new THREE.Group(); cta.add(cursor); { const cO = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: INK })); cO.position.set(-0.025, 0.03, 0); cO.scale.setScalar(1.18); cursor.add(cO); const cI = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#fff' })); cI.position.z = 0.002; cursor.add(cI); } cursor.scale.setScalar(0.5);

  // ---------- captions + credits (DOM) ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.095)}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.037)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const captions = (t) => { let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(43,42,40,0.92)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#fff' : w.key ? '#ffd58a' : '#fff'; sp.style.background = on ? TERRA : 'rgba(43,42,40,0.92)'; }); };
  const credBox = document.createElement('div'); credBox.style.cssText = `position:absolute;left:${Math.round(W * 0.05)}px;top:${Math.round(H * 0.752)}px;max-width:${Math.round(W * 0.7)}px;pointer-events:none;font-family:Archivo,sans-serif;font-weight:600;font-size:${Math.round(H * 0.0132)}px;line-height:1.35;color:#2b2a28;background:rgba(246,240,228,0.78);padding:0.28em 0.6em;border-radius:0.5em`; stage.appendChild(credBox);
  const CREDS = [[0, B.hook_end + 0.2, 'slide: ' + LT.credit], [B.source, B.spec + 0.4, 'source: ' + DATA.source.article + ' · repo patchy631/ai-software-factory (MIT)'],
    [B.wt, B.w_koi + 0.4, 'diff: commit ' + DATA.diff.commit + ' · repo patchy631/ai-software-factory (MIT)'], [B.insp, B.kaizen_end, 'run records: factory/runs/*.json · 2 Dec 2026 (UTC) · repo @ ' + DATA.source.commit], [B.i_shots - 0.2, B.insp_end + 0.3, 'app screenshot: from Akshay Pachaar\'s article'], [B.cta, B.c_comment - 0.2, 'github.com/patchy631/ai-software-factory · page captured 7 Dec 2026']];
  let credKey = ''; const credits = (t) => { let c = null; for (const x of CREDS) if (t >= x[0] && t < x[1]) c = x; const k = c ? c[2] : ''; if (k !== credKey) { credBox.textContent = k; credBox.style.display = k ? 'block' : 'none'; credKey = k; } };

  // ---------- dynamic textures ----------
  const HOT = { ready: { bg: '#e9dcc4', fg: INK }, specced: { bg: '#cfe3f7', fg: INK }, building: { bg: '#d5edd2', fg: INK }, reviewing: { bg: '#f8d9b8', fg: INK }, approved: { bg: '#e3d7f3', fg: INK }, merged: { bg: PASS, fg: '#fff' }, 'needs-human': { bg: AMBER, fg: INK } };
  const drawTicket = (C, id, status) => { if (C.last === status) return; C.last = status; U.redraw(C.tk, U.mdSheet(`factory/tickets/${id}.md`, RUNS[id].ticket_ready.replace(/^status: .*$/m, 'status: ' + status), { fs: C.s.fs, pad: 50, hot: { status: HOT[status] || HOT.ready } })); };
  const stampOn = (g, w, h, txt, col, cx, cy, rot, big) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.strokeStyle = col; g.lineWidth = big ? 16 : 10; const bw = big ? 560 : 360, bh = big ? 180 : 116; U.rr(g, -bw / 2, -bh / 2, bw, bh, 26); g.stroke();
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; U.fit(g, txt, bw - 50, big ? 128 : 76, '900 {}px Archivo'); g.fillText(txt, 0, 8); g.restore(); };
  const drawWO = (C, id, k, pass, dec) => { const key = k + '|' + pass + '|' + dec; if (C.lastWO === key) return; C.lastWO = key;
    U.redraw(C.wo, (g, w, h) => { const big = id === HERO, fs = 60; U.mdSheet(`factory/specs/${id}.md`, '', { fs: big ? 46 : 30, tab: '#dce9f6', pad: 50 })(g, w, h);
      g.fillStyle = INK; g.textBaseline = 'middle'; g.font = `800 ${big ? 60 : 34}px JB`; g.fillText(big ? '## Acceptance criteria' : '## ' + RUNS[id].title.split(' ').slice(0, 3).join(' '), big ? 40 : 30, big ? 172 : 100);
      if (big) { g.fillStyle = 'rgba(43,42,40,0.6)'; g.font = '700 44px JB'; g.fillText('(abridged)', 40, 236);
        DATA.spec.abridged.forEach((line, i) => { if (i >= k) return; const y = 326 + i * 208; g.fillStyle = TERRA; g.font = `800 ${fs}px JB`; g.fillText(`${i + 1}.`, 36, y); g.fillStyle = INK; g.font = `600 ${fs}px JB`;
          U.wrap(g, line, w - 286).slice(0, 2).forEach((l, j) => g.fillText(l, 112, y + j * 68)); const chk = DATA.spec.checks[i]; g.font = '800 42px JB'; const tw = g.measureText(chk).width + 34;
          g.fillStyle = chk === 'screenshot' ? '#f8d9b8' : '#d5edd2'; U.rr(g, 112, y + 106, tw, 54, 12); g.fill(); g.fillStyle = INK; g.fillText(chk, 129, y + 134); }); }
      else { g.fillStyle = 'rgba(43,42,40,0.4)'; for (let i = 0; i < 6; i++) { U.rr(g, 30, 170 + i * 100, 220 + ((i * 97) % 220), 22, 11); g.fill(); } }
      if (pass) stampOn(g, w, h, 'PASS', PASS, w * (big ? 0.5 : 0.6), h * (big ? 0.44 : 0.5), -0.16, big);
      if (dec) stampOn(g, w, h, dec, dec === 'MERGE' ? '#2f7d50' : '#c98a12', w * (big ? 0.42 : 0.45), h * (big ? 0.72 : 0.78), 0.1, big); }); };
  const drawBooth = (bo, n, busy) => { const key = n + '|' + busy; if (bo.last === key) return; bo.last = key; U.redraw(bo.mtex, (g, w, h) => { const s = w / 768; g.fillStyle = '#1e1d1b'; g.fillRect(0, 0, w, h); g.textBaseline = 'top';
      g.fillStyle = '#9fd39a'; g.font = `800 ${50 * s}px JB`; g.fillText(bo.id === HERO ? '$ git diff --stat' : `$ builder ${bo.id}`, 30 * s, 26 * s);
      if (bo.id === HERO) { FILES.slice(0, n).forEach(([f, c], i) => { const y = (112 + i * 94) * s; g.fillStyle = '#efe7d8'; U.fit(g, f, 540 * s, 58 * s, '600 {}px JB'); g.fillText(f, 30 * s, y); g.fillStyle = '#7ed492'; g.font = `800 ${60 * s}px JB`; g.textAlign = 'right'; g.fillText('+' + c, w - 26 * s, y); g.textAlign = 'left'; });
        if (n >= 8) { g.fillStyle = '#ffd58a'; U.fit(g, '8 files · +163 −8', w - 60 * s, 62 * s, '800 {}px JB'); g.fillText('8 files · +163 −8', 30 * s, 890 * s); } }
      else { for (let i = 0; i < 7; i++) { g.fillStyle = busy ? 'rgba(239,231,216,0.75)' : 'rgba(239,231,216,0.22)'; g.fillRect(34 * s, (120 + i * 100) * s, (200 + ((i * 131) % 420)) * s, 32 * s); } } }); };
  const drawGate = (ga, state, lines) => { const key = state + '|' + lines; if (ga.last === key) return; ga.last = key; U.redraw(ga.dT, (g, w, h) => { g.fillStyle = '#f3ecff'; U.rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; U.rr(g, 9, 9, w - 18, h - 18, 26); g.stroke();
      g.fillStyle = INK; g.textBaseline = 'middle'; g.font = '800 76px JB'; g.fillText(ga.id, 40, 84); g.fillStyle = 'rgba(43,42,40,0.62)'; g.font = '700 54px JB'; g.fillText('diff', 40, 200);
      g.fillStyle = lines > DATA.config.maxDiffLines ? '#b4541f' : INK; g.font = '900 150px JB'; g.fillText(String(lines), 40, 320); g.fillStyle = INK; g.font = '700 56px JB'; g.fillText('lines', 40, 432);
      g.fillStyle = 'rgba(43,42,40,0.65)'; g.font = '700 50px JB'; g.fillText(`limit ${DATA.config.maxDiffLines}`, 40, 528);
      if (state) { g.fillStyle = state === 'MERGE' ? PASS : AMBER; U.rr(g, 30, 610, w - 60, 150, 26); g.fill(); g.fillStyle = state === 'MERGE' ? '#fff' : INK; g.textAlign = 'center'; U.fit(g, state, w - 110, 96, '900 {}px Archivo'); g.fillText(state, w / 2, 690); } }); };
  let clockKey = '';
  const drawClock = (u) => { const done = u >= U_MERGED, k = Math.floor(u) + (done ? 'm' : ''); if (k === clockKey) return; clockKey = k; U.redraw(clockT, (g, w, h) => { g.fillStyle = '#fbf6ec'; U.rr(g, 6, 6, w - 12, h - 12, 36); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; U.rr(g, 9, 9, w - 18, h - 18, 32); g.stroke();
      g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 168px JB'; g.fillText(U.fmtClock(u), w / 2, 140); g.fillStyle = 'rgba(43,42,40,0.65)'; g.font = '700 46px JB'; g.fillText('UTC · 2 Dec 2026 · run records', w / 2, 262);
      const el = clamp(Math.min(u, U_MERGED) - U_START, 0, 1e9), mm = Math.floor(el / 60), sc = Math.floor(el % 60);
      g.fillStyle = done ? PASS : TERRA; U.rr(g, 50, 320, w - 100, 270, 40); g.fill(); g.fillStyle = '#fff'; g.font = '800 60px JB'; g.fillText(done ? 'T-002  spec → main' : 'T-002  in the line', w / 2, 390); g.font = '900 120px JB'; g.fillText(done ? `${mm} min ${sc} s` : `${mm}:${String(sc).padStart(2, '0')}`, w / 2, 510); }); };
  const drawEvMon = (n, shot, pass) => { const key = n.toFixed(2) + '|' + shot + '|' + pass; if (drawEvMon.k === key) return; drawEvMon.k = key; U.redraw(evMonT, (g, w, h) => { g.fillStyle = '#1e1d1b'; g.fillRect(0, 0, w, h); g.textBaseline = 'top';
      g.fillStyle = '#9fd39a'; g.font = '700 54px JB'; g.fillText('$ npm run check', 36, 30); const c = Math.round(20 * n), e2 = Math.round(35 * n); g.fillStyle = n >= 1 ? '#7ed492' : '#efe7d8'; g.font = '900 112px JB'; g.fillText(`${c}/20`, 36, 96);
      g.fillStyle = '#9fd39a'; g.font = '700 54px JB'; g.fillText('$ npm run e2e', 36, 236); g.fillStyle = n >= 1 ? '#7ed492' : '#efe7d8'; g.font = '900 112px JB'; g.fillText(`${e2}/35`, 36, 302);
      if (shot > 0) { const im = IM['app_after.png'], ih = Math.min((w - 72) * im.height / im.width, 420); g.drawImage(im, 36, 452, w - 72, ih); g.strokeStyle = '#ffd58a'; g.lineWidth = 6; g.strokeRect(36, 452, w - 72, ih); g.fillStyle = '#ffd58a'; g.font = '700 48px JB'; g.fillText(shot > 1 ? 'light + dark · focus ring' : 'checks at 1280 + 390 px', 36, 452 + ih + 18); }   // spec criterion 6 + the evaluator's feedback; the picture is the article's
      if (pass) { g.fillStyle = PASS; U.rr(g, w - 300, 100, 264, 130, 22); g.fill(); g.fillStyle = '#fff'; g.font = '900 86px Archivo'; g.textAlign = 'center'; g.fillText('PASS', w - 168, 118); g.textAlign = 'left'; } }); };

  // ---------- beat-tied times + the sound events ----------
  const STAMP_T = [0, 1, 2, 3, 4, 5].map((k) => B.sp_chhe - 0.02 + k * (B.sp_saboot + 0.3 - B.sp_chhe) / 6);
  const FILE_T = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => B.w_wt + 0.25 + k * (B.w_koi - 0.15 - B.w_wt - 0.25) / 8);
  const SHOT_T = [B.i_shots - 0.02, B.i_shots + 0.48], OCT_LAND = 3.35;
  for (let i = 0; i < 7; i++) sfx(B.h_pr + i * 0.08, 'stack', { i }); sfx(OCT_LAND, 'count_land'); sfx(B.h_bina + 0.02, 'drop'); sfx(B.h_bina + 0.55, 'clatter');
  sfx(B.pain - 0.06, 'whip'); [0, 1, 2].forEach((k) => sfx(B.p_three + k * 0.14, 'servo', { k })); sfx(B.p_fight, 'clash'); [0, 1, 2].forEach((k) => sfx(B.p_har + k * 0.32, 'done', { k }));
  sfx(B.turn, 'whoosh_up'); [0, 1, 2, 3, 4, 5, 6].forEach((k) => sfx(B.t_fark + k * (B.t_factory - B.t_fark) / 7, 'power', { k })); sfx(B.t_factory, 'sign');
  sfx(B.s_open - 0.25, 'unroll'); ['T-002', 'T-011', 'T-006'].forEach((id, k) => sfx(FLY[id], 'paper', { k }));
  sfx(B.sp_writer + 0.15, 'press'); sfx(B.sp_done - 0.05, 'print'); STAMP_T.forEach((t, k) => sfx(t, 'stamp', { k })); sfx(B.spec_end, 'status');
  sfx(B.wt - 0.06, 'whip'); sfx(B.wt + 1.0, 'door'); FILE_T.forEach((t, k) => sfx(t, 'file', { k })); sfx(B.w_koi + 0.1, 'whoosh_up');
  sfx(B.insp - 0.04, 'whip'); sfx(B.i_eval + 0.4, 'servo'); sfx(B.i_edit - 0.25, 'whip'); sfx(B.i_edit, 'deny'); sfx(B.i_tests, 'tests'); SHOT_T.forEach((t) => sfx(t, 'shutter')); sfx(B.insp_end - 0.05, 'pass');
  sfx(B.m_ekek - 0.02, 'stamp_merge'); sfx(B.m_merge2, 'air'); { let k = Math.floor(B.m_spec * HZ); const goal = routes[HERO].stops.main - 0.03; while (k < NS - 1 && SARR[HERO][k] < goal) k++; sfx(k / HZ, 'land'); }   // the hero's real arrival on main sfx(B.m_nau, 'chime');
  sfx(B.andon - 0.1, 'rewind'); sfx(B.a_ruk, 'andon'); sfx(B.a_539, 'count0'); sfx(B.a_400, 'tick'); sfx(B.a_insaan, 'chute');
  sfx(B.kaizen - 0.05, 'ff'); sfx(B.k_record, 'printer'); sfx(B.k_behtar, 'pin'); sfx(B.thesis - 0.05, 'whoosh_up'); sfx(B.th_process, 'swell');
  sfx(B.cta - 0.08, 'whip'); sfx(B.c_factory, 'pop'); B.presses.forEach((t, k) => sfx(t + 0.06, 'click', { k }));

  // ---------- camera: keys are functions of t, so they can frame moving sheets ----------
  const onPlane = (m, u = 0, v = 0) => { m.updateWorldMatrix(true, false); const g = m.geometry.parameters; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
    const p = new V3((bb.min.x + bb.max.x) / 2 + u * g.width, (bb.min.y + bb.max.y) / 2 + v * g.height, 0).applyMatrix4(m.matrixWorld); return [p, new V3(0, 0, 1).transformDirection(m.matrixWorld)]; };
  const frame = (p, n, h, o = {}) => { const d = h / 2 / VF, dir = n.clone().normalize(); if (o.yaw) dir.applyAxisAngle(UP, o.yaw); if (o.pitch) dir.applyAxisAngle(new V3().crossVectors(dir, UP).normalize(), o.pitch);
    return { p: p.clone().add(dir.multiplyScalar(d)), l: p.clone(), up: UP, fov: 50 }; };
  const look = (c, n, h, o) => () => frame(typeof c === 'function' ? c() : new V3(...c), new V3(...n), h, o);
  const onP = (mesh, u, v, h, o) => () => { const [p, n] = onPlane(mesh, u, v); return frame(p, n, h, o); };
  const fixed = (p, l, up, fov = 50) => () => ({ p: new V3(...p), l: new V3(...l), up: up ? new V3(...up) : UP, fov });
  const heroAt = (dx, dy, dz) => () => { const C = carriers[HERO].g; return new V3(C.position.x + dx, 1.4 + dy, C.position.z + dz); };
  const J = 0.001, HC = carriers[HERO];
  const KEYS = [
    [0, look([1.72, 1.45, 9.96], [0.47, 0.15, 0.87], 3.3)], [B.h_3127, look([1.72, 1.6, 9.96], [0.47, 0.16, 0.87], 3.15)], [B.h_pr, look([1.72, 1.92, 9.96], [0.47, 0.2, 0.87], 3.4)],
    [B.h_bina, look([1.35, 1.15, 12.4], [0.447, 0.36, 0.894], 6.2)], [B.pain - 0.06, look([1.3, 1.1, 12.6], [0.447, 0.36, 0.894], 6.6)],
    [B.pain - 0.06 + J, look([-7.05, 1.0, 9.4], [0.55, 0.95, 0.75], 3.0)], [B.p_two, look([-7.15, 1.05, 9.42], [0.5, 0.85, 0.8], 2.6)], [B.p_fight, look([-7.3, 1.05, 9.45], [0.45, 0.7, 0.85], 2.0)],
    [B.p_har - 0.2, look([-7.1, 1.15, 9.4], [0.5, 0.75, 0.85], 2.8)], [B.pain_end + 0.2, look([-7.0, 1.2, 9.4], [0.5, 0.85, 0.85], 3.1)],
    [B.turn + 0.3, look([-6.4, 1.6, 8.6], [0.55, 0.75, 0.9], 4.8)], [B.t_process, look([-0.5, 2.2, -6.0], [0.2, 0.33, 1], 13)], [B.t_factory - 0.1, look([0, 4.4, SIGNZ - 0.4], [0.09, 0.26, 1], 11.5)], [B.turn_end + 0.25, look([0, 4.6, SIGNZ], [0.09, 0.25, 1], 11)],
    [B.source + 0.3, look([0, 5.25, SIGNZ], [0.1, 0.06, 1], 9.8)], [B.s_open, look([0, 5.0, SIGNZ + 0.05], [0.08, 0.05, 1], 6.9)], [B.s_open + 0.75, look([0, 5.0, SIGNZ + 0.05], [0.08, 0.05, 1], 6.8)], [B.s_ticket - 0.2, look([4.1, 1.9, 6.0], [0.6, 0.3, 1], 4.4)],
    [B.s_chalo + 0.1, look(heroAt(0, 0.1, 0.3), [0.8, 0.35, 0.55], 3.2)],
    [B.sp_md - 0.15, onP(HC.ticket, -0.06, 0.22, 1.35)], [B.sp_code - 0.1, onP(HC.ticket, -0.06, 0.14, 1.55)],
    [B.sp_writer - 0.05, look(heroAt(0, 0.75, 0), [0.9, 0.42, 0.45], 3.5)], [B.sp_done + 0.25, look(heroAt(-0.1, 0.5, -0.4), [0.9, 0.35, 0.35], 2.8)],
    [B.sp_chhe - 0.2, onP(HC.order, -0.061, 0.175, 1.3)], [B.sp_saboot + 0.3, onP(HC.order, -0.061, -0.04, 1.3)], [B.spec_end + 0.2, onP(HC.order, -0.061, -0.05, 1.36)],
    [B.wt - 0.06, onP(HC.order, -0.061, -0.05, 1.36)], [B.wt - 0.06 + J, look([2.4, 1.7, -6.4], [0.62, 0.22, 1], 3.7)], [B.w_git - 0.1, look([2.5, 2.35, -6.2], [0.55, 0.16, 1], 3.0)],
    [B.w_wt + 0.35, onP(booths[2].scr, 0, 0.07, 1.7)], [B.w_koi - 0.25, onP(booths[2].scr, 0, 0.05, 1.74)],
    [B.w_koi + 0.45, fixed([0.0, 8.3, -8.0], [0.0, 0.8, -8.0], [-1, 0, 0], 66)], [B.wt_end + 0.2, fixed([0.0, 8.1, -8.1], [0.0, 0.8, -8.1], [-1, 0, 0], 64)],
    [B.insp - 0.04, fixed([0.0, 8.1, -8.1], [0.0, 0.8, -8.1], [-1, 0, 0], 64)], [B.insp - 0.04 + J, look([2.2, 2.4, -15.8], [0.75, 0.3, 0.75], 4.6)], [B.i_eval + 0.5, look(heroAt(0, 0.35, -0.3), [0.8, 0.4, 0.55], 3.2)],
    [B.i_edit - 0.25, look(heroAt(0, 0.35, -0.35), [0.8, 0.4, 0.55], 3.1)], [B.i_edit - 0.25 + J, onP(evTag, 0, 0.0, 1.85)], [B.i_edit + 0.3, onP(evTag, 0, 0.0, 1.78)], [B.i_nahi + 0.3, onP(evTag, 0, -0.03, 1.74)], [B.i_khud - 0.05, onP(evScr, 0, 0.12, 1.95)], [B.i_khud2 - 0.1, onP(evScr, 0, 0.06, 1.95)],
    [B.i_shots + 0.05, onP(evScr, 0, -0.08, 1.95)], [B.insp_end - 0.15, onP(HC.order, 0.0, 0.0, 1.9)], [B.insp_end + 0.15, onP(HC.order, 0.0, 0.02, 1.8)],
    [B.merge + 0.15, look(heroAt(0.2, 0.3, 0), [0.85, 0.35, 0.55], 3.5)], [B.m_q - 0.1, look([2.7, 1.55, -22.4], [0.85, 0.3, 0.6], 3.5)], [B.m_ekek + 0.2, look([2.7, 1.55, -22.6], [0.85, 0.32, 0.58], 3.2)],
    [B.m_merge2, look(heroAt(0, 0.1, 0), [0.92, 0.3, 0.25], 4.0)], [B.m_spec, look(heroAt(0, 0.1, 0), [0.85, 0.35, 0.55], 4.0)], [B.m_main + 0.2, look([0.0, 2.6, -37.0], [0.78, 0.3, 0.6], 4.4)],
    [B.m_nau - 0.12, onP(clock, 0, -0.08, 3.5)], [B.merge_end + 0.3, onP(clock, 0, -0.04, 3.35)],
    [B.andon + 0.85, look([-2.6, 1.55, -22.5], [-0.8, 0.32, 0.62], 3.7)], [B.a_ruk + 0.3, look([-2.6, 1.6, -22.6], [-0.78, 0.32, 0.62], 3.3)],
    [B.a_539 - 0.15, onP(gates[0].disp, 0, 0, 1.65)], [B.a_lines + 0.4, onP(gates[0].disp, 0, -0.04, 1.6)], [B.a_rule - 0.1, onP(rule, 0, -0.06, 2.0)], [B.a_upar, onP(rule, 0, -0.1, 1.95)],
    [B.a_insaan - 0.15, look([CRATE.x + 0.05, 0.9, CRATE.z + 0.2], [-0.1, 0.55, 0.85], 3.7)], [B.andon_end + 0.2, look([CRATE.x, 0.85, CRATE.z + 0.1], [-0.15, 0.6, 0.8], 3.5)],
    [B.kaizen - 0.05, look([CRATE.x, 0.85, CRATE.z + 0.1], [-0.15, 0.6, 0.8], 3.5)], [B.kaizen - 0.05 + J, onP(tape, 0, 0.36, 1.15)], [B.k_record + 0.4, onP(tape, 0, 0.3, 1.2)], [B.k_line - 0.5, onP(tape, 0, 0.24, 1.22)], [B.k_line - 0.15, onP(kaizen, -0.26, 0.28, 1.6)], [B.kaizen_end + 0.2, onP(kaizen, -0.26, 0.16, 1.65)],
    [B.thesis - 0.05, onP(kaizen, -0.26, 0.16, 1.65)], [B.thesis - 0.05 + J, fixed([2.0, 13, 6], [0.4, 0, -15])], [B.thesis_end + 0.25, fixed([1.2, 21, 13], [0.2, 0, -19])],
    [B.cta - 0.08, fixed([1.2, 21, 13], [0.2, 0, -19])], [B.cta - 0.08 + J, onP(repoP, -0.27, 0.33, 1.5)], [B.cta + 0.45, onP(repoP, -0.27, 0.32, 1.48)], [B.c_prompt + 0.25, onP(repoP, 0.32, 0.17, 1.55)], [B.c_comment - 0.1, onP(ctaBoard, 0, 0.02, 3.6)], [DUR + 1, onP(ctaBoard, 0, 0.0, 3.45)],
  ].map(([t, f]) => ({ t, f }));
  const CUTS = [B.pain - 0.06, B.wt - 0.06, B.insp - 0.04, B.i_edit - 0.25, B.kaizen - 0.05, B.thesis - 0.05, B.cta - 0.08];
  window.EVENTS = { cuts: CUTS, sfx: SFX, beats: B };
  const camAt = (t) => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++; const a = KEYS[i], b = KEYS[i + 1], A = a.f(t), Bk = b.f(t), u = b.t - a.t < 0.01 ? 1 : eIO(lin(t, a.t, b.t));
    return { p: A.p.clone().lerp(Bk.p, u), l: A.l.clone().lerp(Bk.l, u), up: A.up.clone().lerp(Bk.up, u).normalize(), fov: mix(A.fov, Bk.fov, u) }; };

  // ---------- seek ----------
  const shake = (t, a, d, amp) => { const u = lin(t, a, a + d); if (u <= 0 || u >= 1) return new V3(); const k = (1 - u) ** 2 * amp; return new V3(Math.sin(t * 91) * k, Math.sin(t * 77 + 1) * k, Math.cos(t * 83) * k); };
  const k3 = (id) => IDS.indexOf(id) * 2.1;
  const mtx = new THREE.Matrix4(), tq = new THREE.Quaternion(), tp = new V3(), ts = new V3();
  window.seek = async (t) => {
    t = clamp(t, 0, DUR); const u = tau(t), du = (tau(t + 1 / 120) - tau(t - 1 / 120)) * 60;
    // power: the hall wakes up station by station on "fark … factory"
    const PW0 = B.t_fark, PW1 = B.t_factory, power = eOut(lin(t, PW0, PW1 + 0.2));
    lamps.forEach((L) => { if (L === benchLamp) { L.bm.emissiveIntensity = 2.4; L.pm.opacity = 0.55; return; } const a = mix(PW0, PW1, clamp((6 - L.z) / 50)), k = eOut(lin(t, a, a + 0.25)); L.bm.emissiveIntensity = 2.6 * k; L.pm.opacity = 0.42 * k; });
    ptL.forEach((p, k) => { const a = mix(PW0, PW1, k / 5); p.intensity = 16 * eOut(lin(t, a, a + 0.3)); });
    hemi.intensity = 0.55 + 0.5 * power; sun.intensity = 0.9 + 1.1 * power; spotHook.intensity = 30 * (1 - lin(t, B.turn + 1, B.turn + 3));
    dustU.uT.value = t; procU.uT.value = t; procU.uP.value = eIO(lin(t, B.th_agents, B.thesis_end));
    // 1 · hook stacks
    const octC = 3127 * (0.3 + 0.7 * ss(lin(t, 0, OCT_LAND)));
    stacks.forEach((s) => { const grow = s.big ? 1 : eOut(lin(t, B.h_pr + s.i * 0.08, B.h_pr + s.i * 0.08 + 0.5)), n = s.big ? octC : s.n, hgt = Math.max(0.03, n * HS * grow);
      s.g.visible = s.big || grow > 0.002; s.body.scale.y = hgt; s.body.position.y = hgt / 2; s.top.position.y = hgt + 0.003; s.em.map.repeat.set(1, Math.max(0.3, hgt * 1.4));
      const txt = Math.round(n).toLocaleString('en-US'); if (s.last !== txt) { s.last = txt; drawTag(s, txt); } s.tag.position.set(0, hgt + (s.big ? 0.42 : 0.3), 0.0); s.tag.visible = grow > 0.25; s.tag.scale.setScalar(mix(0.6, 1, eOut(lin(grow, 0.25, 0.7)))); });
    { const top = octC * HS, sp = SP(7), dr = lin(t, B.h_bina, B.h_bina + 0.55), bob = 0.04 * Math.sin(t * 2.3);
      const lx = sp.x - 0.56, lz = sp.z + 0.3, ly = Math.max(top - 0.12, 0.75);   // beside the stack (screen-left), never over its counter
      if (dr <= 0) { lensG.position.set(lx, ly + bob, lz); lensG.rotation.set(-0.25, 0.5, 0.4); }
      else { const e = eIn(dr), b = dr >= 1 ? Math.abs(Math.sin((t - B.h_bina - 0.55) * 14)) * 0.06 * Math.exp(-(t - B.h_bina - 0.55) * 7) : 0; lensG.position.set(lx - 0.35 * dr, mix(ly, 0.06, e) + b, lz + 0.5 * dr); lensG.rotation.set(mix(-0.25, -Math.PI / 2, e), 0.5 + 0.8 * e, 0.4 + 1.2 * e); }
      lensG.visible = t < B.turn_end; }
    // 2 · the shared checkout
    SESS.forEach((s, k) => { const wake = eOut(lin(t, B.p_three + k * 0.14, B.p_three + k * 0.14 + 0.45)), reach = k < 2 ? eIO(lin(t, B.p_two - 0.1, B.p_fight)) : eIO(lin(t, B.p_file, B.p_fight + 0.2)), rec = pulse(t, B.p_fight, 0.42);
      const d = s.target.clone().sub(new V3(s.x, 1.0, s.z)), D = Math.hypot(d.x, d.z) / 0.62, dy = (d.y - 0.18 * 0.62) / 0.62, yaw = Math.atan2(d.x, d.z);
      const jit = k < 2 && t > B.p_fight && t < B.p_har ? 0.06 * Math.sin((t - B.p_fight) * 36 + k * 2) * Math.exp(-(t - B.p_fight) * 2.5) : 0;
      s.a.userData.ik(yaw + jit + Math.sin(t * 1.6 + k) * 0.04 * (1 - reach), mix(0.35, D * (1 - 0.18 * rec), reach * wake), mix(1.25, dy + 0.12 * rec, reach * wake), mix(0.2, 0.9, reach));
      s.a.scale.setScalar(0.62 * mix(0.85, 1, wake));
      const dt0 = B.p_har + k * 0.32; s.done.visible = t >= dt0 && t < B.turn + 1.4; if (s.done.visible) { const pu = eOut(lin(t, dt0, dt0 + 0.18)); s.done.scale.setScalar(mix(1.7, 1, pu)); s.a.userData.tip.updateWorldMatrix(true, false); const w = new V3().setFromMatrixPosition(s.a.userData.tip.matrixWorld); s.done.position.set(w.x, w.y + 0.34 + 0.05 * k, w.z); s.done.quaternion.copy(camera.quaternion); } });
    cssSheet.material.map = t >= B.p_fight + 0.1 ? cssB : cssA; cssSheet.material.emissiveMap = cssSheet.material.map;
    sparks.forEach((s) => { const dt = t - B.p_fight; s.m.visible = dt > 0 && dt < 0.6 * s.s; if (s.m.visible) { s.m.position.set(-0.22 + s.v.x * dt, 1.12 + s.v.y * dt - 4.9 * dt * dt, 0.05 + s.v.z * dt); s.m.lookAt(s.m.position.clone().add(new V3(s.v.x, s.v.y - 9.8 * dt, s.v.z))); } });
    // 3 · sign + banner
    { const d = lin(t, B.t_factory - 0.3, B.t_factory + 0.12); signPivot.visible = t > B.t_factory - 0.32; const sw = t > B.t_factory + 0.12 ? 0.16 * Math.sin((t - B.t_factory - 0.12) * 9) * Math.exp(-(t - B.t_factory - 0.12) * 3.2) : 0; signPivot.rotation.x = -Math.PI / 2 * (1 - eIn(d)) + sw; }
    { const d = eOut(lin(t, B.s_open - 0.3, B.s_open + 0.25)); bannerPivot.visible = d > 0.005; bannerPivot.scale.set(1, Math.max(d, 0.005), 1); }
    // tickets on the line
    IDS.forEach((id) => { const C = carriers[id], p = posOf(id, t); C.g.position.set(p.x, p.y, p.z); let ry = FLIP(id); if (id !== 'T-006') { const R = routes[id], i = p.seg, dx = R.pts[i][0] - R.pts[i - 1][0], dz = R.pts[i][1] - R.pts[i - 1][1]; if (Math.abs(dx) > 0.01) ry = Math.atan2(-dx, -dz); }
      C.g.rotation.set(0, ry, p.tilt); C.g.updateMatrixWorld(true); drawTicket(C, id, statusAt(id, u));
      const fu = eIO(lin(t, FLY[id], FLY[id] + 0.62)); cards[id].visible = fu <= 0; C.ticket.visible = fu > 0;   // the ticket flies from the board to its carrier on "ticket"
      if (fu > 0 && fu < 1) { cards[id].updateWorldMatrix(true, false); mtx.copy(C.g.matrixWorld).invert().multiply(cards[id].matrixWorld); mtx.decompose(tp, tq, ts);
        C.ticket.position.copy(tp).lerp(C.rest.t.position, fu); C.ticket.position.y += Math.sin(Math.PI * fu) * 0.7; C.ticket.quaternion.copy(tq).slerp(C.rest.t.quaternion, fu); C.ticket.scale.setScalar(mix(CARD.w / C.s.w, 1, fu)); }
      else if (fu >= 1) { C.ticket.position.copy(C.rest.t.position); C.ticket.quaternion.copy(C.rest.t.quaternion); C.ticket.scale.setScalar(1); }
      const wu = id === HERO ? eOut(lin(t, B.sp_done - 0.1, B.sp_done + 0.3)) : (u >= UE[id].spec ? eOut(clamp((u - UE[id].spec) / 1.2)) : 0);   // the work order drops out of the spec-writer
      C.order.visible = wu > 0.01; C.order.position.copy(C.rest.o.position); C.order.position.y += (1 - wu) * 1.3;
      const k6 = id === HERO ? STAMP_T.filter((x) => t >= x + 0.05).length : 6, ev = lastOf(id, 'evaluate', u), ap = lastOf(id, 'approve', u);
      drawWO(C, id, k6, ev ? ev.verdict : '', ap ? ap.decision : ''); });
    // spec presses
    presses.forEach((pr, k) => { const id = IDS[k]; let down = 0; if (id === HERO) down = Math.max(pulse(t, B.sp_writer + 0.05, 0.36), pulse(t, B.sp_done - 0.3, 0.3), ...STAMP_T.map((x) => pulse(t, x - 0.1, 0.2) * 0.5)); else if (u >= UE[id].spec - 3 && u < UE[id].spec + 1) down = pulse((u - UE[id].spec + 3) / 4, 0, 1);
      pr.head.position.y = -0.3 - 0.55 * down; pr.lamp.emissiveIntensity = nearStop(id, t, 'spec', 0.4) ? 2.5 : 0; });
    // booths
    booths.forEach((bo) => { const id = bo.id, s = sOf(id, t), st = routes[id].stops.booth, building = statusAt(id, u) === 'building' && nearStop(id, t, 'booth', 0.2);
      bo.doorF.position.x = 1.95 * eIO(1 - clamp(Math.abs(s - (st - 1.7)) / 1.5)); bo.doorB.position.x = 1.95 * eIO(1 - clamp(Math.abs(s - (st + 1.7)) / 1.5));
      drawBooth(bo, id === HERO ? (t > B.insp ? 8 : FILE_T.filter((x) => t >= x).length) : 0, building);
      const tap = id === HERO ? Math.max(0, ...FILE_T.map((x) => pulse(t, x - 0.12, 0.2))) : (building ? 0.5 + 0.5 * Math.sin(t * 9 + k3(id)) : 0);
      bo.arm.userData.pose(-2.4, 0.6 + 0.25 * tap, 1.45 - 0.3 * tap, 0.5); bo.lamp.emissiveIntensity = building || (id === HERO && t > B.wt && t < B.insp) ? 1.6 + 0.8 * Math.sin(t * 6 + k3(id)) : 0; });
    // evaluator magnifiers lower in front of the work order while it is reviewed; flash on screenshots
    mags.forEach((c) => { const id = c.id, here = nearStop(id, t, 'eval', 0.5) && statusAt(id, u) === 'reviewing'; const dn = id === HERO ? eOut(lin(t, B.i_eval + 0.4, B.i_eval + 1.1)) * (1 - eIO(lin(t, B.i_shots + 0.55, B.i_shots + 0.95))) : (here ? 1 : 0);   // lifts before the PASS stamp lands
      const hp = c.P.p.clone().add(c.P.n.clone().multiplyScalar(0.42)); hp.y += (1 - dn) * 1.3; hp.z += 0.05 * Math.sin(t * 1.1 + k3(id)) * dn; c.g.position.copy(hp);
      const len = 3.36 - hp.y - 0.33; c.rod.scale.y = Math.max(len, 0.05); c.rod.position.set(hp.x, hp.y + 0.33 + len / 2, hp.z);
      c.flash.emissiveIntensity = id === HERO ? 6 * Math.max(...SHOT_T.map((x) => pulse(t, x, 0.18))) : 0; });
    drawEvMon(t < B.i_tests ? 0 : eOut(lin(t, B.i_tests, B.i_khud2 - 0.1)), t < SHOT_T[0] + 0.05 ? 0 : t < SHOT_T[1] + 0.05 ? 1 : 2, !!lastOf(HERO, 'evaluate', u));
    // approver stamps + lamps + displays, from the approve events at tau
    gates.forEach((ga) => { const id = ga.id, ap = lastOf(id, 'approve', u), state = ap ? ap.decision : '';
      let lines = LINES[id]; if (id === 'T-006' && t > B.andon && t < B.kaizen) lines = Math.round(539 * eOut(lin(t, B.a_539, B.a_lines + 0.05)));
      drawGate(ga, state, lines);
      const col = state === 'MERGE' ? PASS : state === 'ESCALATE' ? AMBER : '#ffffff'; ga.lamp.material.color.set(col); ga.lamp.material.emissive.set(state ? col : '#fff5e0'); ga.lamp.material.emissiveIntensity = state ? 2.6 : (power > 0.5 ? 0.3 : 0);
      const hit = id === HERO ? pulse(t, B.m_ekek - 0.14, 0.3) : id === 'T-006' ? pulse(t, B.a_ruk - 0.12, 0.3) : 0, here = nearStop(id, t, 'gate', 1.0);
      ga.stamp.position.copy(ga.P.p).add(ga.P.n.clone().multiplyScalar(0.06 + 0.62 * (1 - hit) + (here ? 0 : 0.3)));
      const top = ga.stamp.position.clone().add(ga.P.n.clone().multiplyScalar(0.36)), L = Math.max(3.27 - top.y, 0.05); ga.rod.position.set(top.x, top.y + L / 2, top.z); ga.rod.scale.y = L; });
    const esc = u >= UE['T-006'].app && u < UE['T-006'].human; setCord(esc ? eOut(clamp((u - UE['T-006'].app) / 0.3)) : 0);
    for (const id of IDS) belts[id].map.offset.y = -(id === 'T-006' && esc ? Math.min(t, B.a_ruk) : t) * 0.75; belts['T-002b'].map.offset.y = -t * 0.75;
    note.visible = u >= UE['T-006'].human; { const p = posOf('T-006', t); note.position.set(p.x - 0.55, 1.55 + p.y, p.z + 0.75); note.rotation.set(0, -0.7, -0.05); }
    // airlock doors open for whoever is entering or leaving; lamp while a ticket is inside
    let fr = 0, bk = 0, inside = 0; for (const id of ['T-011', 'T-002']) { const s = sOf(id, t), sa = routes[id].stops.air; fr = Math.max(fr, 1 - clamp(Math.abs(s - (sa - 1.5)) / 1.1)); bk = Math.max(bk, 1 - clamp(Math.abs(s - (sa + 1.5)) / 1.1)); inside = Math.max(inside, 1 - clamp(Math.abs(s - sa) / 0.5)); }
    doors[0].position.y = 1.75 + 1.6 * eIO(fr); doors[1].position.y = 1.75 + 1.6 * eIO(bk); airLamp.material.emissiveIntensity = 2.6 * inside;
    for (const [id, m] of Object.entries(ctags)) { const mu = UE[id].merge, on = u >= mu && nearStop(id, t, 'main', 0.6); m.visible = on; const p = posOf(id, t); m.position.set(p.x + 0.62, 2.2, p.z + 0.25); m.rotation.y = 0.75; m.scale.setScalar(on ? mix(1.4, 1, eOut(clamp((u - mu) / 0.4))) : 1);
      const nd = mergeNode[id]; nd.material.color.set(on ? PASS : '#f4ead7'); nd.material.emissive.set(on ? PASS : '#000'); nd.material.emissiveIntensity = on ? 0.5 : 0; }
    drawClock(u);
    { const g = Math.max(eOut(lin(t, B.kaizen - 0.2, B.kaizen_end - 0.3)), 0.01); tape.scale.set(1, g, 1); tape.visible = g > 0.011; tapeT.repeat.set(1, g); tapeT.offset.set(0, 1 - g); }
    // CTA presses
    buttons.forEach((b, k) => { const t0 = B.presses[k], p = pulse(t, t0, 0.16); b.g.position.z = 0.06 - 0.03 * p; b.g.scale.setScalar(1 - 0.06 * p); const done = t >= t0 + 0.06; if (b.face.map !== (done ? b.done : b.idle)) { b.face.map = done ? b.done : b.idle; b.face.needsUpdate = true; } });
    { const pts = buttons.map((b) => b.g.position), k = clamp(Math.floor((t - B.c_follow + 0.25) / 0.3), 0, 3), a = k ? pts[k - 1] : new V3(1.1, -1.2, 0), b = pts[k], uu = eOut(lin(t, B.presses[k] - 0.22, B.presses[k] - 0.03));
      cursor.visible = t > B.c_follow - 0.5; cursor.position.set(mix(a.x, b.x, uu) + 0.1, mix(a.y, b.y, uu) - 0.02, 0.12); }
    // camera
    const C = camAt(t), p = C.p.clone().add(shake(t, B.p_fight, 0.45, 0.05)).add(shake(t, B.a_ruk, 0.35, 0.03)).add(shake(t, B.t_factory + 0.1, 0.35, 0.03)).add(shake(t, B.m_ekek - 0.02, 0.25, 0.02));
    p.y += 0.008 * Math.sin(t * 0.9) + 0.006 * Math.sin(t * 1.7); p.x += 0.006 * Math.sin(t * 0.7 + 1); camera.position.copy(p); camera.up.copy(C.up); camera.lookAt(C.l); if (camera.fov !== C.fov) { camera.fov = C.fov; camera.updateProjectionMatrix(); }
    const roofOn = p.y < 8.45, high = clamp((p.y - 8.45) / 10); for (const m of [roofMat, roofSteel]) { m.colorWrite = roofOn; m.depthWrite = roofOn; } roofFx.forEach((m) => { m.visible = roofOn; });
    scene.fog.near = mix(34, 80, high); scene.fog.far = mix(92, 150, high);
    const cutBlur = Math.max(...CUTS.map((c) => Math.max(pulse(t, c - 0.1, 0.1) * 0.22, t >= c ? Math.exp(-(t - c) * 18) * 0.2 : 0)));
    lens.uniforms.uBlur.value = cutBlur + 0.15 * pulse(t, B.andon + 0.7, 0.3) + 0.2 * pulse(t, B.k_line - 0.5, 0.35) + 0.2 * pulse(t, B.c_prompt + 0.25, 0.35);   // whip smears
    lens.uniforms.uRew.value = clamp(-du / 180) * (t > B.andon - 0.2 && t < B.a_ruk ? 1 : 0); lens.uniforms.uFF.value = clamp(du / 600) * (t > B.kaizen - 0.2 && t < B.thesis ? 1 : 0);
    lens.uniforms.uFlash.value = 0.1 * Math.max(...SHOT_T.map((x) => pulse(t, x, 0.2))) + 0.06 * pulse(t, B.p_fight, 0.2) + 0.05 * pulse(t, B.t_factory + 0.1, 0.22);
    lens.uniforms.uSeed.value = Math.floor(t * 60) % 97;
    if (Q.get('nocap')) { capBox.style.display = 'none'; credBox.style.display = 'none'; } else { captions(t); credits(t); }   // ?nocap=1: clean stills for the cover
    if (!roofOn) roofMeshes.forEach((m) => { m.visible = false; });
    scene.overrideMaterial = normalMat; camera.layers.set(0); renderer.setRenderTarget(nRT); renderer.render(scene, camera); scene.overrideMaterial = null; renderer.setRenderTarget(null); camera.layers.enable(1);
    roofMeshes.forEach((m) => { m.visible = true; });
    composer.render();
  };
  await window.seek(0); window.studioReady = true;
}
main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
