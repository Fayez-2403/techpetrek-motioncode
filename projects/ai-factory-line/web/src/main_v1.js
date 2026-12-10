// ANATOMY OF AN AI SOFTWARE FACTORY: one ticket down the real line. A paper factory (the article's own sawtooth
// building) with the 8 stations as machines, each one a plain file. ONE INPUT DRIVES EVERYTHING: the factory clock tau(t)
// (timeline.json, keyed to Liam's words) is read against the repo's real run records (runs.json), and every ticket's
// position, every gate lamp, the ledger, the airlock doors, the andon cord and the wall clock come from those events.
// seek(t) is pure: ticket motion is integrated once at load into arrays and only read back.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as U from './util.js';
const { clamp, lin, mix, eOut, eIn, eIO, ss, pulse, INK, PAPER, TERRA, AMBER, PASS, RED, ST } = U;
const V3 = THREE.Vector3;
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960);

async function main() {
  const TL = await (await fetch('timeline.json')).json(), B = TL.beats, DUR = TL.duration;
  const DATA = await (await fetch('runs.json')).json(), RUNS = DATA.runs;
  const CAP = await (await fetch('captions.json')).json();
  for (const [f, u, w] of [['Kalam', 'fonts/Kalam-Bold.ttf', '700'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Archivo', 'fonts/Archivo-VF.ttf', '100 900']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const IM = {}; await Promise.all(['slide.jpg', 'app_after.png', 'app_before.png', 'banner.png', 'cover.jpg', 'repo_page.png'].map(async (n) => { IM[n] = await U.loadImg('img/' + n); }));
  const logo = await U.loadImg('brand/techpe-trek.jpg');
  const TX = Object.fromEntries(Object.entries(IM).map(([k, v]) => [k, U.imgTex(v)]));

  // ---------- the factory clock ----------
  const TAU = TL.tau;
  const tau = (t) => { if (t <= TAU[0][0]) return TAU[0][1]; for (let i = 1; i < TAU.length; i++) if (t <= TAU[i][0]) { const [a, ua] = TAU[i - 1], [b, ub] = TAU[i]; return ua + (ub - ua) * (t - a) / (b - a); } return TAU[TAU.length - 1][1]; };
  const IDS = ['T-006', 'T-011', 'T-002'];
  const EV = Object.fromEntries(IDS.map((id) => [id, RUNS[id].events.map((e) => ({ ...e, key: e.stage === 'status' ? 'status:' + e.to : e.stage }))]));
  const lastEv = (id, u) => { let r = null; for (const e of EV[id]) if (e.u <= u) r = e; return r; };
  const first = (id, pred) => EV[id].find(pred);
  const U_T002_START = RUNS['T-002'].events[0].u, U_T002_MERGE = first('T-002', (e) => e.stage === 'merge').u;
  const U_006_ESC = first('T-006', (e) => e.stage === 'approve').u, U_006_NH = first('T-006', (e) => e.key === 'needs-human').u, U_006_HUMAN = first('T-006', (e) => e.key === 'status:approved').u;

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9dfcf'); scene.fog = new THREE.Fog('#efe4d2', 30, 78);
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 140); scene.add(camera); camera.layers.enable(1);
  const nRT = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H), type: THREE.HalfFloatType });
  const normalMat = new THREE.MeshNormalMaterial();
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const ink = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: nRT.texture }, tD: { value: nRT.depthTexture }, uRes: { value: new THREE.Vector2(W, H) }, uNear: { value: camera.near }, uFar: { value: camera.far }, uW: { value: Math.max(1, H / 1920 * 1.6) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse, tN, tD; uniform vec2 uRes; uniform float uNear, uFar, uW; varying vec2 vUv;
      float lz(vec2 uv){ float d = texture2D(tD, uv).x; float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
      vec3 nn(vec2 uv){ return texture2D(tN, uv).xyz * 2.0 - 1.0; }
      void main(){ vec2 px = uW / uRes; float c = lz(vUv);
        float l = lz(vUv - vec2(px.x, 0.0)), r = lz(vUv + vec2(px.x, 0.0)), u = lz(vUv + vec2(0.0, px.y)), d = lz(vUv - vec2(0.0, px.y));
        float de = abs(l + r + u + d - 4.0 * c) / max(c, 0.001);
        vec3 n0 = nn(vUv); float ne = (1.0 - dot(n0, nn(vUv - vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(0.0, px.y)))) + (1.0 - dot(n0, nn(vUv - vec2(0.0, px.y))));
        float e = max(smoothstep(0.035, 0.09, de), smoothstep(0.35, 0.9, ne)) * (1.0 - smoothstep(26.0, 60.0, c));
        vec3 col = texture2D(tDiffuse, vUv).rgb; gl_FragColor = vec4(mix(col, vec3(0.018, 0.017, 0.015), e * 0.86), 1.0); }` });
  composer.addPass(ink);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.22, 0.35, 0.96); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uSeed: { value: 0 }, uFlash: { value: 0 }, uRew: { value: 0 }, uFF: { value: 0 }, uBlur: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uSeed, uFlash, uRew, uFF, uBlur; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 uv = vUv; float band = floor(uv.y * 90.0);
        float jit = (hash(vec2(band, uSeed)) - 0.5) * 0.018 * uRew + (hash(vec2(band * 0.3, uSeed + 3.0)) - 0.5) * 0.006 * uFF; uv.x += jit;
        vec2 c = vec2(0.5), d = uv - c; vec3 col;
        if (uBlur < 0.002) col = vec3(texture2D(tDiffuse, uv + vec2(0.004 * uRew, 0.0)).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - vec2(0.004 * uRew, 0.0)).b);
        else { col = vec3(0.0); for (int i = 0; i < 10; i++) { float s = 1.0 - uBlur * float(i) / 9.0; col += texture2D(tDiffuse, c + d * s).rgb; } col /= 10.0; }
        float sl = 0.5 + 0.5 * sin(vUv.y * uRes.y * 1.4); col *= 1.0 - (0.18 * uRew + 0.06 * uFF) * sl;
        float g = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(col, vec3(g) * vec3(1.04, 1.0, 0.92), 0.35 * uRew);
        float tear = step(0.985, hash(vec2(floor(vUv.y * 14.0), uSeed))) * uRew; col = mix(col, vec3(1.0, 0.96, 0.9), tear * 0.35);
        float r = length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.1); col *= 1.0 - smoothstep(0.45, 1.15, r) * 0.32;
        col = mix(col, vec3(1.0, 0.98, 0.94), uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.022; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- materials + builders ----------
  const paper = U.paperTex(3, '#efe6d6');
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.84, metalness: o.m ?? 0, map: o.map || null, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.o ?? 1, side: o.side || THREE.FrontSide });
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.04) => { const m = new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
  const cyl = (r, h, mat, seg = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const fx = (m) => { m.layers.set(1); m.traverse((c) => c.layers.set(1)); m.castShadow = false; return m; };   // fx objects: not inked
  const textPlane = (tex, w, h, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.ei ?? 0.28, transparent: !!o.t, side: o.side || THREE.FrontSide })); m.receiveShadow = !o.noShadow; m.castShadow = !!o.cast; return m; };
  const mInk = M(INK, { r: 0.6 }), mBelt = M('#4b4743', { r: 0.95 }), mSteel = M('#9a8f84', { r: 0.6, m: 0.2 }), mWood = M('#c9a77a', { r: 0.8 }), mCard = M('#f4ecdd', { map: paper });
  const mTerra = M(TERRA, { r: 0.55 }), mGlass = new THREE.MeshStandardMaterial({ color: '#dff0ee', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false });
  const EVENTS = [];   // sound + cut events for the score (window.EVENTS)
  const ev = (t, k, o = {}) => EVENTS.push({ t: +t.toFixed(3), k, ...o });

  // ---------- the hall ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 72), M('#eadfcc', { map: U.paperTex(11, '#e9dfcc', 512) })); floor.material.map.repeat.set(6, 18); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -14); floor.receiveShadow = true; scene.add(floor);
  const LX = { 'T-006': -2.4, 'T-011': 0, 'T-002': 2.4 };
  for (const x of Object.values(LX)) for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 32.5), M('#e2a93a', { r: 0.7 })); st.rotation.x = -Math.PI / 2; st.position.set(x + s * 0.82, 0.004, -10); st.receiveShadow = true; scene.add(st); }
  const wallMat = M('#e6dac6', { map: U.paperTex(21, '#e6dac6') }); wallMat.map.repeat.set(8, 3);
  for (const s of [-1, 1]) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(68, 8.7), wallMat); wl.rotation.y = -s * Math.PI / 2; wl.position.set(s * 10.6, 4.35, -14); wl.receiveShadow = true; scene.add(wl);
    const base = box(0.12, 0.7, 68, M('#b9a88f'), s * 10.5, 0.35, -14, 0); scene.add(base);
    for (let z = 17; z > -47; z -= 10) { const col = box(0.42, 8.6, 0.42, mSteel, s * 9.2, 4.3, z, 0.03); scene.add(col); } }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.7), wallMat); back.position.set(0, 4.35, -47.2); back.receiveShadow = true; scene.add(back);
  // sawtooth roof: panels fall toward -z, the glazing between them faces the sun (+z), so light lands on the floor in bands
  const SUN = new V3(0.22, 1.18, 1.0).normalize();
  const roofMat = M('#dcd0bb', { side: THREE.DoubleSide });
  const shaftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0.05 } },
    vertexShader: 'varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uA; varying float vY; void main(){ float a = uA * smoothstep(0.0, 3.5, vY) * (1.0 - smoothstep(8.0, 10.4, vY)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * a, 1.0); }' });
  for (let z0 = 19; z0 > -47; z0 -= 5) {
    const pn = box(21.2, 0.14, Math.hypot(5, 1.8), roofMat, 0, 9.5, z0 - 2.5, 0); pn.rotation.x = -Math.atan2(1.8, 5); scene.add(pn);
    const truss = box(21.2, 0.22, 0.22, mSteel, 0, 8.55, z0, 0); scene.add(truss);
    for (let x = -9; x <= 9.01; x += 1.5) { const mul = box(0.07, 1.8, 0.07, mSteel, x, 9.5, z0, 0); scene.add(mul); }
    const gl = fx(new THREE.Mesh(new THREE.PlaneGeometry(21, 1.8), mGlass)); gl.position.set(0, 9.5, z0); scene.add(gl);
    // the shaft: the window extruded along the sun direction down to the floor
    const L = 9.5 / SUN.y, sh = new THREE.Mesh(new THREE.BoxGeometry(18, 1.7, L), shaftMat); const mid = new V3(0, 9.5, z0).sub(SUN.clone().multiplyScalar(L / 2));
    sh.position.copy(mid); sh.lookAt(mid.clone().add(SUN)); fx(sh); scene.add(sh);
  }
  // dust in the light
  { const N = 900, r = U.rng(8), pos = new Float32Array(N * 3), base = []; for (let i = 0; i < N; i++) base.push([(r() - 0.5) * 16, 0.4 + r() * 7, 18 - r() * 62, r() * 6.28, 0.2 + r() * 0.5]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = fx(new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff1d6', size: 0.035, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }))); scene.add(dust);
    var dustAt = (t) => { for (let i = 0; i < N; i++) { const [x, y, z, ph, sp] = base[i]; pos[i * 3] = x + Math.sin(t * sp + ph) * 0.3; pos[i * 3 + 1] = y + Math.sin(t * sp * 0.7 + ph * 2) * 0.25; pos[i * 3 + 2] = z + Math.cos(t * sp * 0.5 + ph) * 0.3; } g.attributes.position.needsUpdate = true; }; }
  // lights
  const hemi = new THREE.HemisphereLight('#fff4e2', '#b7a58d', 0.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe0b8', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 40, bottom: -40, near: 1, far: 140 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  sun.target.position.set(0, 0, -14); sun.position.copy(sun.target.position).add(SUN.clone().multiplyScalar(60)); scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#fff6ea', 0.0); fill.position.set(-6, 14, 6); scene.add(fill);
  // hanging lamp hoods (they switch on when the line powers up)
  const lampMats = [];
  for (let z = 14; z > -44; z -= 6) for (const x of [-5.5, 5.5]) { const hood = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.36, 20, 1, true), M('#5f6b66', { side: THREE.DoubleSide })); hood.position.set(x, 7.2, z); hood.castShadow = false; scene.add(hood);
    const bm = M('#fff2d0', { e: '#ffe7b0', ei: 0 }); lampMats.push({ m: bm, z }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), bm); bulb.position.set(x, 7.05, z); scene.add(bulb);
    const cable = box(0.02, 1.4, 0.02, mInk, x, 7.9, z, 0); scene.add(cable); }

  // ---------- helpers: nameplates ----------
  const plate = (title, sub, col, w = 2.6) => { const t = U.canvasTex(1024, 330, (g, cw, ch) => { g.fillStyle = col; U.rr(g, 6, 6, cw - 12, ch - 12, 30); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; U.rr(g, 8, 8, cw - 16, ch - 16, 28); g.stroke();
      g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; U.fit(g, title, cw - 90, 112, '800 {}px JB'); g.fillText(title, cw / 2, sub ? 128 : ch / 2); if (sub) { U.fit(g, sub, cw - 90, 66, '700 {}px Kalam'); g.fillText(sub, cw / 2, 246); } });
    return textPlane(t, w, w * 330 / 1024, { ei: 0.32 }); };

  // ---------- the lanes: belts, frames, carriers ----------
  const beltTex = U.canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#4b4743'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.10)'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 6); }, { repeat: [1, 22] });
  const belts = {};
  for (const [id, x] of Object.entries(LX)) {
    const len = id === 'T-006' ? 30.6 : 32.4, z0 = 6.6, zc = z0 - len / 2;
    const frame = box(1.5, 0.7, len, M('#8d8378', { r: 0.7 }), x, 0.38, zc, 0.04); scene.add(frame);
    const bm = new THREE.MeshStandardMaterial({ map: beltTex.clone(), roughness: 0.95 }); bm.map.repeat.set(1, len * 0.7); bm.map.needsUpdate = true;
    const belt = new THREE.Mesh(new THREE.PlaneGeometry(1.24, len), bm); belt.rotation.x = -Math.PI / 2; belt.position.set(x, 0.735, zc); belt.receiveShadow = true; scene.add(belt);
    for (let z = z0 - 0.4; z > z0 - len; z -= 2.2) { const leg = box(1.3, 0.05, 0.08, mInk, x, 0.06, z, 0); scene.add(leg); }
    belts[id] = { mat: bm };
  }
  // the converging run into the merge airlock and the main rail
  { const run = box(1.5, 0.7, 6.2, M('#8d8378', { r: 0.7 }), 0, 0.38, -30.2, 0.04); scene.add(run);
    for (const s of [-1, 1]) { const rail = box(0.09, 0.09, 15.5, mSteel, s * 0.36, 0.77, -40.2, 0.02); scene.add(rail); }
    for (let z = -33.2; z > -47; z -= 0.9) { const sl = box(1.2, 0.08, 0.22, mWood, 0, 0.71, z, 0.02); scene.add(sl); }
    const bed = box(1.5, 0.66, 15.5, M('#b8ab97'), 0, 0.33, -40.2, 0.03); scene.add(bed);
    for (const [x0, z0] of [[2.4, -24.9], [-0.0, -24.9]]) { const c = box(1.4, 0.7, 3.4, M('#8d8378', { r: 0.7 }), x0 * 0.5, 0.38, -26.5, 0.04); c.rotation.y = x0 > 0 ? 0.62 : 0; if (x0 > 0) scene.add(c); } }

  // a ticket carrier: a lectern block riding the belt, the ticket sheet leaning back toward -x, the work order beside it
  const SHW = 0.84, SHH = 1.12;
  const sheetPose = (sh, dz) => { sh.position.set(-0.05, 0.86 + 0.5 * Math.cos(0.5) * SHH * 0.5 + 0.1, dz); sh.rotation.set(0, Math.PI / 2, 0); sh.rotateX(-0.5); };
  const carriers = {};
  for (const id of IDS) {
    const g = new THREE.Group(); scene.add(g);
    const lect = box(0.62, 0.28, 1.86, M('#d9cdb7'), 0.0, 0.88, 0, 0.05); g.add(lect);
    const wedge = box(0.08, 0.9, 1.86, M('#cbbd a3'.replace(' ', '')), -0.22, 1.25, 0, 0.03); wedge.rotation.z = 0.5; g.add(wedge);
    const tk = U.canvasTex(id === 'T-002' ? 1024 : 640, id === 'T-002' ? 1366 : 854, null);
    const ticket = textPlane(tk, SHW, SHH, { ei: 0.36, cast: true }); ticket.material.side = THREE.DoubleSide; sheetPose(ticket, 0.46); g.add(ticket);
    const wo = U.canvasTex(id === 'T-002' ? 1024 : 640, id === 'T-002' ? 1366 : 854, null);
    const order = textPlane(wo, SHW, SHH, { ei: 0.36, cast: true }); order.material.side = THREE.DoubleSide; sheetPose(order, -0.46); g.add(order);
    const tag = textPlane(U.label(id, { w: 512, h: 160, font: '800 {}px JB', bg: id === 'T-002' ? TERRA : '#efe3cc', fg: id === 'T-002' ? '#fff' : INK }), 0.62, 0.194, { ei: 0.4 }); tag.position.set(0.32, 1.06, 0); tag.rotation.y = Math.PI / 2; tag.rotateX(-0.2); g.add(tag);
    carriers[id] = { g, ticket, tk, order, wo, last: '', lastWO: '' };
  }

  // ---------- routes (lane polylines) and the integrated motion ----------
  const ZS = { intake: 5.5, spec: 0, booth: -8, eval: -16, gate: -22.6, air: -29.5 };
  const routes = {};
  for (const id of IDS) {
    const x = LX[id], pts = [[x, ZS.intake], [x, ZS.spec], [x, ZS.booth], [x, ZS.eval], [x, ZS.gate]], stops = { intake: 0, spec: 1, booth: 2, eval: 3, gate: 4 };
    if (id === 'T-006') { pts.push([x - 1.4, ZS.gate - 0.35], [-5.5, ZS.gate - 0.6]); stops.tray = 6; }
    else { pts.push([x, -25.0], [0, -27.4], [0, ZS.air], [0, -31.8], [0, id === 'T-011' ? -39.4 : -37.0]); stops.air = 7; stops.main = 9; }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    routes[id] = { pts, cum, stops: Object.fromEntries(Object.entries(stops).map(([k, i]) => [k, cum[i]])) };
  }
  const at = (id, s) => { const { pts, cum } = routes[id]; s = clamp(s, 0, cum[cum.length - 1]); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const u = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [mix(pts[i - 1][0], pts[i][0], u), mix(pts[i - 1][1], pts[i][1], u), i, u]; };
  const stopOf = (id, u) => {
    const e = lastEv(id, u), S = routes[id].stops; if (!e) return S.intake;
    if (id === 'T-006' && u >= U_006_NH) return S.tray;
    switch (e.key) { case 'status:specced': return S.spec; case 'status:building': case 'build': return S.booth; case 'status:reviewing': return S.eval; case 'evaluate': case 'approve': return S.gate;
      case 'status:approved': return S.air ?? S.gate; case 'merge': return e.result === 'merged' ? S.main : S.air; default: return S.tray ?? S.gate; }
  };
  const HZ = 240, NS = Math.ceil((DUR + 1) * HZ) + 2, SARR = {};
  for (const id of IDS) { const a = new Float32Array(NS); let s = 0, v = 0; for (let k = 0; k < NS; k++) { const t = k / HZ, tg = stopOf(id, tau(t)), dt = 1 / HZ;
      const want = clamp((tg - s) / 0.32, -8.5, 8.5); v += (want - v) * (1 - Math.exp(-dt / 0.14)); s += v * dt; if (Math.abs(tg - s) < 0.002 && Math.abs(v) < 0.02) { s = tg; v = 0; } a[k] = s; } SARR[id] = a; }
  const sOf = (id, t) => { const f = clamp(t * HZ, 0, NS - 1.001), i = Math.floor(f), u = f - i; return SARR[id][i] * (1 - u) + SARR[id][i + 1] * u; };
  const posOf = (id, t) => { const s = sOf(id, t), [x, z] = at(id, s); let y = 0, tilt = 0; if (id === 'T-006') { const st = routes[id].stops; const u = clamp((s - st.gate) / (st.tray - st.gate)); y = -0.2 * eIn(u); tilt = 0.5 * u; } return { x, z, y, tilt, s }; };
  window.__dbg = { tau, SARR, routes, stopOf, posOf };

  // ---------- 1 · the hook: Lauren Tan's real monthly PRs as paper stacks ----------
  const LT = DATA.lauren, SX = (i) => -3.15 + i * 0.9, SZ = 14.4, HS = 2.5 / 3127;
  const edgeTex = U.canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#f3ecdf'; g.fillRect(0, 0, w, h); const r = U.rng(4); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(120,100,70,${0.12 + r() * 0.18})`; g.fillRect(0, y, w, 1); } }, { repeat: [1, 1] });
  const prTop = U.canvasTex(512, 660, (g, w, h) => { g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.fillStyle = '#8250df'; U.rr(g, 30, 34, 200, 64, 32); g.fill(); g.fillStyle = '#fff'; g.font = '700 38px Archivo'; g.textBaseline = 'middle'; g.fillText('⮂ Merged', 52, 67);
    g.fillStyle = INK; g.font = '800 40px JB'; g.fillText('pull request', 250, 67); const r = U.rng(31); for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 === 0 ? 'rgba(43,42,40,0.55)' : 'rgba(43,42,40,0.22)'; U.rr(g, 34, 140 + i * 54, 140 + r() * 300, 22, 11); g.fill(); }
    g.fillStyle = 'rgba(63,166,107,0.35)'; g.fillRect(30, 610, 220, 14); g.fillStyle = 'rgba(214,69,69,0.3)'; g.fillRect(260, 610, 90, 14); });
  const stacks = LT.prs.map((n, i) => { const g = new THREE.Group(); g.position.set(SX(i), 0, SZ); scene.add(g);
    const em = new THREE.MeshStandardMaterial({ map: edgeTex.clone(), roughness: 0.9 }); em.map.needsUpdate = true;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1, 0.8), [em, em, M('#f4ecdd'), M('#f4ecdd'), em, em]); body.castShadow = body.receiveShadow = true; g.add(body);
    const top = textPlane(prTop, 0.6, 0.78, { ei: 0.3 }); top.rotation.x = -Math.PI / 2; g.add(top);
    const tagT = U.canvasTex(512, 220, null); const tag = textPlane(tagT, 0.72, 0.31, { ei: 0.4 }); tag.position.set(0, 0.2, 0.62); tag.rotation.x = -0.35; g.add(tag);
    return { g, body, top, em, tagT, tag, n, i, last: '' }; });
  const drawTag = (s, txt, big) => U.redraw(s.tagT, (g, w, h) => { g.fillStyle = big ? '#fff3dc' : PAPER; U.rr(g, 6, 6, w - 12, h - 12, 24); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; U.rr(g, 8, 8, w - 16, h - 16, 22); g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 70px Kalam'; g.fillText(LT.months[s.i], w / 2, 64); g.font = `800 ${big ? 92 : 80}px JB`; g.fillStyle = big ? TERRA : INK; g.fillText(txt, w / 2, 152); });
  const easel = new THREE.Group(); easel.position.set(-4.9, 0, 15.7); easel.rotation.y = 0.72; scene.add(easel);
  for (const s of [-1, 1]) { const leg = box(0.07, 2.6, 0.07, mWood, s * 0.9, 1.25, 0.1, 0); leg.rotation.z = s * 0.12; easel.add(leg); }
  const slide = textPlane(TX['slide.jpg'], 2.3, 2.3 * 1182 / 2096, { ei: 0.4 }); slide.position.set(0, 1.85, 0.16); easel.add(slide);
  const slideTag = textPlane(U.label('Lauren Tan · AI Engineer Code Summit', { w: 1024, h: 130, fs: 62 }), 1.9, 0.24, { ei: 0.4 }); slideTag.position.set(0, 1.03, 0.18); easel.add(slideTag);
  const lensG = new THREE.Group(); scene.add(lensG);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 12, 48), M('#3d3a36', { r: 0.4, m: 0.5 })); ring.castShadow = true; lensG.add(ring);
    const gls = fx(new THREE.Mesh(new THREE.CircleGeometry(0.33, 40), new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.22, roughness: 0.05 }))); lensG.add(gls);
    const hd = box(0.07, 0.62, 0.07, mWood, 0, -0.66, 0, 0.02); lensG.add(hd); }

  // ---------- 2 · the shared checkout (the problem) ----------
  const bench = new THREE.Group(); bench.position.set(-7.0, 0, 9.0); scene.add(bench);
  bench.add(box(2.8, 0.12, 1.7, mWood, 0, 0.92, 0, 0.03)); for (const [x, z] of [[-1.25, -0.7], [1.25, -0.7], [-1.25, 0.7], [1.25, 0.7]]) bench.add(box(0.1, 0.9, 0.1, mWood, x, 0.45, z, 0));
  bench.add(box(1.9, 0.07, 1.15, M('#d8cbb3'), 0, 1.0, 0, 0.02));
  const benchTag = textPlane(U.label('one shared checkout', { w: 1024, h: 150, fs: 84 }), 1.5, 0.22, { ei: 0.35 }); benchTag.position.set(0, 1.08, 0.86); benchTag.rotation.x = -0.6; bench.add(benchTag);
  const cssLines = '.list {\n  display: grid;\n  gap: 12px;\n}\n.search {\n  border: 1px solid;\n}';
  const cssTex = U.canvasTex(640, 760, U.mdSheet('styles.css', cssLines, { fs: 44 })); const cssT2 = U.canvasTex(640, 760, (g, w, h) => { U.mdSheet('styles.css', cssLines, { fs: 44 })(g, w, h); const r = U.rng(9); g.strokeStyle = RED; g.lineWidth = 9; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(40 + r() * 80, 140 + r() * 520); g.bezierCurveTo(200, 120 + r() * 560, 400, 140 + r() * 520, 600, 140 + r() * 520); g.stroke(); } g.fillStyle = RED; g.font = '800 54px JB'; g.fillText('overwritten', 120, 700); });
  const cssSheet = textPlane(cssTex, 0.72, 0.86, { ei: 0.35 }); cssSheet.rotation.x = -Math.PI / 2 + 0.25; cssSheet.position.set(-0.4, 1.06, 0.02); bench.add(cssSheet);
  const jsSheet = textPlane(U.canvasTex(640, 760, U.mdSheet('app.js', 'import { list }\n  from "./list.js";\n\nlist.render();', { fs: 44 })), 0.6, 0.72, { ei: 0.35 }); jsSheet.rotation.x = -Math.PI / 2 + 0.25; jsSheet.rotation.z = 0.12; jsSheet.position.set(0.55, 1.05, 0.05); bench.add(jsSheet);
  // a jointed arm (FK): base, shoulder, upper, fore, tool. pose(yaw, a, b, c)
  const makeArm = (mat, tool, scale = 1) => { const g = new THREE.Group(); g.scale.setScalar(scale); const base = cyl(0.24, 0.2, mInk); base.position.y = 0.1; g.add(base);
    const yawG = new THREE.Group(); yawG.position.y = 0.2; g.add(yawG); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), mat); sh.castShadow = true; yawG.add(sh);
    const up = new THREE.Group(); yawG.add(up); const upM = box(0.15, 0.85, 0.15, mat, 0, 0.425, 0, 0.05); up.add(upM);
    const el = new THREE.Group(); el.position.y = 0.85; up.add(el); const elJ = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), mInk); el.add(elJ); const foM = box(0.12, 0.72, 0.12, mat, 0, 0.36, 0, 0.04); el.add(foM);
    const wr = new THREE.Group(); wr.position.y = 0.72; el.add(wr); const wj = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), mInk); wr.add(wj);
    const tl = new THREE.Group(); wr.add(tl);
    if (tool === 'grab') { for (const s of [-1, 1]) { const f = box(0.04, 0.2, 0.06, mInk, s * 0.06, 0.12, 0, 0.01); f.rotation.z = -s * 0.25; tl.add(f); } }
    if (tool === 'stamp') { tl.add(box(0.06, 0.18, 0.06, mInk, 0, 0.1, 0, 0.01)); tl.add(box(0.34, 0.12, 0.26, M('#8a4a33'), 0, 0.24, 0, 0.03)); }
    if (tool === 'poke') { const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 10), mInk); c.position.y = 0.12; tl.add(c); }
    if (tool === 'camera') { tl.add(box(0.3, 0.22, 0.24, M('#3b3835', { r: 0.5 }), 0, 0.14, 0, 0.04)); const lz = cyl(0.08, 0.14, M('#1f1d1b', { r: 0.3, m: 0.4 })); lz.rotation.x = Math.PI / 2; lz.position.set(0, 0.14, 0.17); tl.add(lz);
      const fl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.02), M('#fff', { e: '#ffffff', ei: 0 })); fl.position.set(0.09, 0.24, 0.12); tl.add(fl); g.userData.flash = fl.material; }
    g.userData.pose = (yaw, a, b, c) => { yawG.rotation.y = yaw; up.rotation.x = a; el.rotation.x = b; wr.rotation.x = c; };
    return g; };
  const sessions = [[-1.45, -0.55, 0.9], [1.5, -0.6, -0.95], [0.05, 0.95, 3.1]].map(([x, z, yaw], k) => { const a = makeArm(mTerra, 'grab', 0.95); a.position.set(x, 0.98, z); bench.add(a);
    const tg = textPlane(U.label(`session ${k + 1}`, { w: 512, h: 150, fs: 80, bg: '#fbe3d8' }), 0.62, 0.18, { ei: 0.4 }); tg.position.set(x, 1.15, z + (z < 0 ? -0.32 : 0.32)); tg.rotation.y = z < 0 ? 0 : Math.PI; bench.add(tg);
    const done = textPlane(U.label('done!', { w: 420, h: 180, fs: 110, bg: '#d5edd2', stroke: PASS }), 0.46, 0.2, { ei: 0.45, t: true }); done.visible = false; bench.add(done);
    return { a, x, z, yaw, done }; });
  const sparks = []; { const r = U.rng(17); for (let i = 0; i < 40; i++) { const m = fx(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.09), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffb347' : '#fff3c4', toneMapped: false }))); m.visible = false; bench.add(m); sparks.push({ m, v: new V3((r() - 0.5) * 3, 1 + r() * 2.5, (r() - 0.5) * 3), s: 0.5 + r() }); } }

  // ---------- 3 · the sign + the ledger ----------
  const signG = new THREE.Group(); signG.position.set(0, 6.7, -1.8); scene.add(signG);
  const signT = U.canvasTex(2048, 640, (g, w, h) => { g.fillStyle = '#f7efe0'; U.rr(g, 8, 8, w - 16, h - 16, 50); g.fill(); g.strokeStyle = INK; g.lineWidth = 14; U.rr(g, 12, 12, w - 24, h - 24, 46); g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 250px JB'; g.fillText('factory/', w / 2, 260); g.fillStyle = TERRA; g.fillRect(w / 2 - 560, 400, 1120, 18);
    g.fillStyle = INK; g.font = '700 116px Kalam'; g.fillText('AI software factory', w / 2, 520); });
  const sign = textPlane(signT, 6.4, 2.0, { ei: 0.35, cast: true }); signG.add(sign); const signBack = box(6.55, 2.12, 0.08, M('#c8b89c'), 0, 0, -0.06, 0.03); signG.add(signBack);
  for (const s of [-1, 1]) { const cb = box(0.025, 4, 0.025, mInk, s * 2.8, 3.0, -0.05, 0); signG.add(cb); }
  const ledger = new THREE.Group(); ledger.position.set(0, 4.75, 4.4); ledger.rotation.x = 0.12; scene.add(ledger);
  const COLS = ['ready', 'specced', 'building', 'reviewing', 'approved', 'merged', 'needs-human'];
  const ledT = U.canvasTex(2400, 760, (g, w, h) => { g.fillStyle = '#f4ecdd'; U.rr(g, 6, 6, w - 12, h - 12, 40); g.fill(); g.strokeStyle = INK; g.lineWidth = 12; U.rr(g, 10, 10, w - 20, h - 20, 36); g.stroke();
    g.fillStyle = INK; g.textBaseline = 'middle'; g.font = '800 70px JB'; g.fillText('factory/tickets  ·  the ledger', 60, 84);
    const cw = (w - 80) / 7; COLS.forEach((c, i) => { const x = 40 + i * cw; g.strokeStyle = 'rgba(43,42,40,0.35)'; g.lineWidth = 4; if (i) { g.beginPath(); g.moveTo(x, 170); g.lineTo(x, h - 40); g.stroke(); }
      g.fillStyle = c === 'needs-human' ? '#b9651f' : c === 'merged' ? '#2f7d50' : INK; g.font = '700 66px Kalam'; g.textAlign = 'center'; U.fit(g, c, cw - 30, 66, '700 {}px Kalam'); g.fillText(c, x + cw / 2, 212); g.textAlign = 'left'; }); });
  const LW = 8.6, LH = LW * 760 / 2400; ledger.add(textPlane(ledT, LW, LH, { ei: 0.33 })); ledger.add(box(LW + 0.16, LH + 0.16, 0.08, M('#c8b89c'), 0, 0, -0.06, 0.03));
  for (const s of [-1, 1]) ledger.add(box(0.025, 3.6, 0.025, mInk, s * 4.0, 2.4, -0.05, 0));
  const colX = (c) => -LW / 2 + (40 + (c + 0.5) * (2400 - 80) / 7) / 2400 * LW;
  const ledCards = IDS.map((id, k) => { const t = U.label(`${id}  ${RUNS[id].title.split(' ').slice(0, 2).join(' ').toLowerCase()}`, { w: 700, h: 170, fs: 64, font: '700 {}px JB', bg: id === 'T-002' ? '#fbe0d3' : '#fffaf0', stroke: id === 'T-002' ? TERRA : INK });
    const m = textPlane(t, 1.12, 0.27, { ei: 0.42 }); m.position.z = 0.03; ledger.add(m); return { id, m, k }; });
  const colOf = (id, u) => { const e = lastEv(id, u); if (!e) return 0; if (e.stage === 'merge') return e.result === 'merged' ? 5 : 4; const st = e.to || (e.stage === 'needs-human' ? 'needs-human' : null); if (st) return COLS.indexOf(st); for (let i = EV[id].indexOf(e); i >= 0; i--) if (EV[id][i].to) return COLS.indexOf(EV[id][i].to); return 0; };
  const CARR = {}; for (const id of IDS) { const a = new Float32Array(NS); let c = 0; for (let k = 0; k < NS; k++) { const tg = colOf(id, tau(k / HZ)); c += (tg - c) * (1 - Math.exp(-1 / HZ / 0.12)); a[k] = c; } CARR[id] = a; }
  const cOf = (id, t) => { const f = clamp(t * HZ, 0, NS - 1.001), i = Math.floor(f), u = f - i; return CARR[id][i] * (1 - u) + CARR[id][i + 1] * u; };
  const credit = textPlane(U.label('Akshay Pachaar  ·  open source  ·  MIT', { w: 1400, h: 160, fs: 84, bg: '#fff6e8' }), 3.6, 0.41, { ei: 0.4 }); credit.position.set(0, -1.32, 0.05); signG.add(credit);
  const hopper = new THREE.Group(); hopper.position.set(0, 3.9, 6.2); scene.add(hopper);
  { const hp = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.5, 1.1, 4, 1, true), M('#d6c8ad', { side: THREE.DoubleSide })); hp.rotation.y = Math.PI / 4; hp.castShadow = true; hopper.add(hp);
    const ht = textPlane(U.label('factory/tickets/', { w: 900, h: 160, font: '800 {}px JB', fs: 80 }), 1.6, 0.28, { ei: 0.4 }); ht.position.set(0, 0.85, 0.6); hopper.add(ht); hopper.add(box(0.04, 3.2, 0.04, mInk, 0, 2.2, 0, 0)); }

  // ---------- 5 · spec-writer gantry ----------
  const gantry = (z, col, title, sub, y = 3.3) => { const g = new THREE.Group(); g.position.z = z; scene.add(g); const mt = M(col, { r: 0.7 });
    for (const s of [-1, 1]) g.add(box(0.36, y, 0.42, mt, s * 3.75, y / 2, 0, 0.05)); g.add(box(7.86, 0.5, 0.56, mt, 0, y, 0, 0.06));
    const pl = plate(title, sub, col, 2.5); pl.position.set(3.75, y + 0.62, 0.32); pl.rotation.y = 0.55; g.add(pl);
    const bc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.22, 16), M(AMBER, { e: AMBER, ei: 0 })); bc.position.set(-3.75, y + 0.38, 0); g.add(bc);
    return { g, mt, beacon: bc.material }; };
  const SPEC = gantry(ZS.spec, ST.spec, 'spec-writer.md', 'writes the work order');
  const presses = IDS.map((id) => { const h = new THREE.Group(); h.position.set(LX[id], 2.75, 0); SPEC.g.add(h); h.add(box(0.12, 0.9, 0.12, mSteel, 0, 0.3, 0, 0.02)); const head = box(0.5, 0.26, 0.9, M('#8fb3d9'), 0, -0.2, 0, 0.05); h.add(head);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M(TERRA, { e: TERRA, ei: 0 })); lamp.position.set(0.28, 0.0, 0.3); h.add(lamp); return { h, head, lamp: lamp.material }; });
  // ---------- 6 · worktree booths ----------
  const booths = IDS.map((id) => { const g = new THREE.Group(); g.position.set(LX[id], 0, ZS.booth); scene.add(g); const fm = M(ST.build, { r: 0.7 }), bw = 2.04, bl = 3.0, bh = 2.75;
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.09, bh, 0.09, fm, x * bw / 2, bh / 2, z * bl / 2, 0.02));
    for (const z of [-1, 1]) g.add(box(bw, 0.09, 0.09, fm, 0, bh, z * bl / 2, 0.02)); for (const x of [-1, 1]) g.add(box(0.09, 0.09, bl, fm, x * bw / 2, bh, 0, 0.02));
    for (const x of [-1, 1]) { const p = fx(new THREE.Mesh(new THREE.PlaneGeometry(bl, bh), mGlass)); p.rotation.y = Math.PI / 2; p.position.set(x * bw / 2, bh / 2, 0); g.add(p); }
    const roof = fx(new THREE.Mesh(new THREE.PlaneGeometry(bw, bl), mGlass)); roof.rotation.x = -Math.PI / 2; roof.position.y = bh; g.add(roof);
    const door = new THREE.Group(); door.position.set(0, bh / 2, bl / 2); g.add(door); door.add(box(bw * 0.98, 0.06, 0.05, fm, 0, bh / 2 - 0.05, 0, 0.01)); door.add(box(bw * 0.98, 0.06, 0.05, fm, 0, -bh / 2 + 0.05, 0, 0.01));
    for (const x of [-1, 1]) door.add(box(0.06, bh, 0.05, fm, x * bw * 0.49, 0, 0, 0.01)); const dg = fx(new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.96, bh * 0.96), mGlass)); door.add(dg);
    const br = RUNS[id].branch; const fas = textPlane(U.canvasTex(1024, 300, (q, w, h) => { q.fillStyle = '#e8f4e4'; U.rr(q, 6, 6, w - 12, h - 12, 26); q.fill(); q.strokeStyle = INK; q.lineWidth = 8; U.rr(q, 8, 8, w - 16, h - 16, 24); q.stroke();
      q.fillStyle = INK; q.textBaseline = 'middle'; q.font = '800 84px JB'; q.fillText(id, 40, 82); q.font = '700 52px Kalam'; q.fillStyle = '#2f6b3f'; q.fillText('own git worktree', 360, 86); U.fit(q, br, w - 80, 46, '600 {}px JB'); q.fillStyle = INK; q.fillText(br, 40, 210); }), 1.9, 0.56, { ei: 0.4 });
    fas.position.set(0.2, bh + 0.42, bl / 2 + 0.05); fas.rotation.y = 0.35; g.add(fas);
    const mon = new THREE.Group(); mon.position.set(-0.42, 1.55, -0.55); mon.rotation.y = 0.85; g.add(mon); mon.add(box(1.16, 0.78, 0.07, M('#3b3835'), 0, 0, -0.04, 0.03)); mon.add(box(0.06, 0.5, 0.06, mInk, 0, -0.6, -0.05, 0));
    const mtex = U.canvasTex(id === 'T-002' ? 1024 : 512, id === 'T-002' ? 690 : 345, null); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.72), new THREE.MeshBasicMaterial({ map: mtex, toneMapped: false })); scr.position.z = 0.0; mon.add(scr);
    const arm = makeArm(M(ST.build, { r: 0.6 }), 'poke', 0.62); arm.position.set(-0.6, 0.73, -1.05); g.add(arm);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), M(PASS, { e: PASS, ei: 0 })); lamp.position.set(-0.7, bh + 0.12, bl / 2 - 0.2); g.add(lamp);
    const lt = textPlane(U.label('check-edit.sh', { w: 700, h: 150, font: '700 {}px JB', fs: 70 }), 0.72, 0.155, { ei: 0.4 }); lt.position.set(-0.7, bh + 0.34, bl / 2 - 0.18); lt.rotation.y = 0.3; g.add(lt);
    return { id, g, door, mtex, arm, lamp: lamp.material, last: '' }; });
  { const pl = plate('builder.md', 'isolation: worktree', ST.build, 2.4); pl.position.set(4.3, 3.35, ZS.booth + 1.4); pl.rotation.y = 0.55; scene.add(pl); }
  // ---------- 7 · evaluator gantry: camera arms with NO hand ----------
  const EVAL = gantry(ZS.eval, ST.inspect, 'evaluator.md', 'read-only inspector', 3.5);
  const cams = IDS.map((id) => { const g = new THREE.Group(); g.position.set(LX[id] + 0.55, 3.25, 0.1); EVAL.g.add(g); const rod = box(0.1, 1, 0.1, mSteel, 0, -0.5, 0, 0.02); g.add(rod);
    const head = new THREE.Group(); g.add(head); head.add(box(0.36, 0.28, 0.3, M('#3b3835', { r: 0.5 }), 0, 0, 0, 0.05)); const lz = cyl(0.1, 0.18, M('#1f1d1b', { r: 0.3, m: 0.4 })); lz.rotation.z = Math.PI / 2; lz.position.set(-0.24, 0, 0); head.add(lz);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.16), M('#fff', { e: '#ffffff', ei: 0 })); fl.position.set(-0.16, 0.19, 0); head.add(fl);
    return { id, g, rod, head, flash: fl.material }; });
  const evTag = textPlane(U.canvasTex(1024, 560, (q, w, h) => { q.fillStyle = '#fff3e6'; U.rr(q, 6, 6, w - 12, h - 12, 30); q.fill(); q.strokeStyle = INK; q.lineWidth = 9; U.rr(q, 8, 8, w - 16, h - 16, 28); q.stroke();
    q.fillStyle = INK; q.textBaseline = 'middle'; q.font = '800 70px JB'; q.fillText('evaluator.md', 44, 80); q.font = '600 50px JB'; q.fillText('tools: ' + DATA.evaluator.tools, 44, 190);
    q.fillStyle = RED; q.font = '800 50px JB'; U.fit(q, 'disallowedTools: ' + DATA.evaluator.disallowedTools, w - 88, 50, '800 {}px JB'); q.fillText('disallowedTools: ' + DATA.evaluator.disallowedTools, 44, 290);
    q.strokeStyle = RED; q.lineWidth = 10; q.save(); q.translate(760, 440); q.rotate(-0.12); U.rr(q, -230, -64, 460, 128, 20); q.stroke(); q.fillStyle = RED; q.font = '800 64px JB'; q.textAlign = 'center'; q.fillText('NO EDIT', 0, 4); q.restore(); }), 1.55, 0.85, { ei: 0.4 });
  evTag.position.set(LX['T-002'] + 1.3, 2.35, 0.36); evTag.rotation.y = 0.5; EVAL.g.add(evTag);
  const evMonT = U.canvasTex(1024, 900, null); const evMon = new THREE.Group(); evMon.position.set(4.55, 1.75, -0.3); evMon.rotation.y = 0.75; EVAL.g.add(evMon); evMon.add(box(1.34, 1.2, 0.08, M('#3b3835'), 0, 0, -0.05, 0.03)); evMon.add(box(0.08, 1.2, 0.08, mInk, 0, -1.1, -0.05, 0));
  evMon.add(new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.11), new THREE.MeshBasicMaterial({ map: evMonT, toneMapped: false })));
  // ---------- 8 · approver gates, the needs-human tray, the stop cord ----------
  const gates = IDS.map((id) => { const g = new THREE.Group(); g.position.set(LX[id], 0, ZS.gate - 0.9); scene.add(g); const pm = M(ST.approve, { r: 0.7 });
    g.add(box(0.2, 1.9, 0.2, pm, 0.86, 0.95, 0, 0.04)); const armG = new THREE.Group(); armG.position.set(0.86, 1.62, 0); g.add(armG); armG.add(box(1.75, 0.09, 0.09, M('#b9a3dd'), -0.87, 0, 0, 0.03));
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M('#ffffff', { e: '#ffffff', ei: 0 })); lamp.position.set(0.86, 2.05, 0); g.add(lamp);
    const dT = U.canvasTex(640, 360, null); const disp = textPlane(dT, 0.86, 0.48, { ei: 0.45 }); disp.position.set(1.08, 1.18, 0.16); disp.rotation.y = 0.75; g.add(disp);
    return { id, g, armG, lamp, dT, last: '' }; });
  { const pl = plate('approver.md', 'merge alone, or ask a person', ST.approve, 2.5); pl.position.set(4.3, 3.0, ZS.gate - 0.2); pl.rotation.y = 0.55; scene.add(pl); }
  const tray = new THREE.Group(); tray.position.set(-5.5, 0, ZS.gate - 0.6); scene.add(tray); tray.add(box(1.5, 0.12, 1.9, M('#e9a85a'), 0, 0.6, 0, 0.03));
  for (const [x, z] of [[-0.65, -0.8], [0.65, -0.8], [-0.65, 0.8], [0.65, 0.8]]) tray.add(box(0.08, 0.6, 0.08, mInk, x, 0.3, z, 0));
  for (const s of [-1, 1]) tray.add(box(1.5, 0.22, 0.06, M('#e9a85a'), 0, 0.72, s * 0.93, 0.02));
  const trayTag = textPlane(U.label('needs-human', { w: 900, h: 220, fs: 130, bg: '#ffe7c2', stroke: '#b9651f' }), 1.45, 0.36, { ei: 0.45 }); trayTag.position.set(0, 1.25, 0.96); trayTag.rotation.y = 0.0; tray.add(trayTag);
  const chute = box(1.25, 0.06, 2.0, M('#d9b98e'), -4.05, 0.92, ZS.gate - 0.45, 0.02); chute.rotation.z = -0.22; chute.rotation.y = Math.PI / 2; scene.add(chute);
  const noteT = U.canvasTex(640, 520, (q, w, h) => { q.fillStyle = '#fff59a'; q.fillRect(0, 0, w, h); q.fillStyle = INK; q.textBaseline = 'top'; q.font = '700 46px Kalam'; const L = ['21:09 approved by a person', '→ merge conflict', '→ round 2: PASS 28/28 · 39/39', '→ escalated again (539 lines)']; L.forEach((l, i) => q.fillText(l, 30, 40 + i * 110)); });
  const note = textPlane(noteT, 0.62, 0.5, { ei: 0.45 }); note.visible = false; scene.add(note);
  // the stop cord: a catenary along the left of the lanes, a pull handle by the gate
  const CORD_X = -3.75, cordPts = 60, cordGeo = new THREE.BufferGeometry(); const cordPos = new Float32Array(cordPts * 3); cordGeo.setAttribute('position', new THREE.BufferAttribute(cordPos, 3));
  const cord = new THREE.Line(cordGeo, new THREE.LineBasicMaterial({ color: '#e2a93a' })); scene.add(cord);
  const cordTube = { m: null };
  const handle = new THREE.Group(); scene.add(handle); handle.add(box(0.05, 0.5, 0.05, M('#e2a93a'), 0, -0.25, 0, 0)); handle.add(box(0.22, 0.14, 0.14, M(RED), 0, -0.55, 0, 0.04));
  const hTag = textPlane(U.label('stop cord', { w: 512, h: 150, fs: 86, bg: '#fff0d0' }), 0.6, 0.18, { ei: 0.45 }); hTag.position.set(0.0, -0.85, 0.02); hTag.rotation.y = Math.PI / 2; handle.add(hTag);
  for (let z = 5; z > -27; z -= 6.4) scene.add(box(0.07, 2.95, 0.07, mSteel, CORD_X, 1.47, z, 0));
  const setCord = (pull) => { const z0 = 5, z1 = -26.6; for (let i = 0; i < cordPts; i++) { const u = i / (cordPts - 1), z = mix(z0, z1, u); const segU = ((z0 - z) % 6.4) / 6.4; let y = 2.92 - 0.22 * Math.sin(Math.PI * segU);
      y -= pull * 0.55 * Math.exp(-((z - (ZS.gate + 0.4)) ** 2) / 6); cordPos.set([CORD_X, y, z], i * 3); } cordGeo.attributes.position.needsUpdate = true; handle.position.set(CORD_X, 2.92 - 0.16 - pull * 0.55, ZS.gate + 0.4); };
  if (!cordTube.m) { cordTube.m = true; }
  // ---------- 9 · the merge airlock + main ----------
  const AIR = new THREE.Group(); AIR.position.set(0, 0, ZS.air); scene.add(AIR); const am = M(ST.merge, { r: 0.7 });
  for (const x of [-1, 1]) { AIR.add(box(0.14, 2.7, 2.8, am, x * 1.12, 1.35, 0, 0.04)); }
  AIR.add(box(2.38, 0.16, 2.8, am, 0, 2.72, 0, 0.04));
  const doors = [1, -1].map((s) => { const d = box(2.1, 1.9, 0.1, M('#e7b2ad'), 0, 1.75, s * 1.42, 0.03); AIR.add(d); return d; });
  const airLamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), M(PASS, { e: PASS, ei: 0 })); airLamp.position.set(0.9, 2.95, 1.2); AIR.add(airLamp);
  { const pl = plate('merge queue', 'one branch at a time · cli.ts', ST.merge, 2.6); pl.position.set(1.8, 3.6, 1.3); pl.rotation.y = 0.5; AIR.add(pl); }
  const mainSign = textPlane(U.canvasTex(900, 420, (q, w, h) => { q.fillStyle = '#d5edd2'; U.rr(q, 6, 6, w - 12, h - 12, 60); q.fill(); q.strokeStyle = '#2f7d50'; q.lineWidth = 12; U.rr(q, 10, 10, w - 20, h - 20, 56); q.stroke();
    q.fillStyle = '#2f7d50'; q.beginPath(); q.arc(170, h / 2, 110, 0, 6.283); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 26; q.beginPath(); q.moveTo(115, h / 2); q.lineTo(158, h / 2 + 44); q.lineTo(232, h / 2 - 50); q.stroke();
    q.fillStyle = INK; q.textBaseline = 'middle'; q.font = '800 190px JB'; q.fillText('main', 330, h / 2 + 8); }), 2.6, 1.21, { ei: 0.4, cast: true });
  mainSign.position.set(0, 3.6, -42.5); scene.add(mainSign); for (const s of [-1, 1]) scene.add(box(0.025, 4.5, 0.025, mInk, s * 1.1, 6.4, -42.5, 0));
  const commitTags = { 'T-011': '76e7710', 'T-002': '90c27f9' };
  const ctags = Object.fromEntries(Object.entries(commitTags).map(([id, h]) => { const m = textPlane(U.label(`${h}  ·  ${id}`, { w: 760, h: 160, font: '800 {}px JB', fs: 76, bg: '#d5edd2', stroke: '#2f7d50' }), 0.95, 0.2, { ei: 0.45 }); m.visible = false; scene.add(m); return [id, m]; }));
  // the clock card (factory time from the run records)
  const clockT = U.canvasTex(1024, 470, null); const clock = textPlane(clockT, 1.9, 0.87, { ei: 0.45 }); clock.position.set(2.3, 4.25, -25.6); clock.rotation.y = 0.62; scene.add(clock);
  scene.add(box(0.025, 4.5, 0.025, mInk, 2.3 - 0.75, 6.6, -25.6 + 0.5, 0)); scene.add(box(0.025, 4.5, 0.025, mInk, 2.3 + 0.75, 6.6, -25.6 - 0.5, 0));
  // ---------- 10 · the record: a receipt printer + kaizen.md ----------
  const printer = new THREE.Group(); printer.position.set(-8.6, 0, -31.2); printer.rotation.y = Math.PI / 2; scene.add(printer);
  printer.add(box(1.3, 1.1, 0.9, M(ST.record), 0, 0.55, 0, 0.06)); printer.add(box(0.9, 0.06, 0.2, mInk, 0, 1.12, 0.3, 0.01));
  { const pl = plate('factory/runs/', 'every run leaves a record', ST.record, 2.0); pl.position.set(0, 1.85, 0.2); printer.add(pl); }
  const tapeLines = RUNS['T-002'].events.map((e) => `${e.clock}  ${e.stage}${e.to ? ' → ' + e.to : ''}${e.verdict ? '  ' + e.verdict : ''}${e.decision ? '  ' + e.decision : ''}${e.result ? '  ' + e.result : ''}`);
  const tapeT = U.canvasTex(700, 1600, (q, w, h) => { q.fillStyle = '#fbf8f1'; q.fillRect(0, 0, w, h); q.fillStyle = INK; q.textBaseline = 'top'; q.font = '800 44px JB'; q.fillText('factory/runs/T-002.json', 28, 30); q.font = '600 34px JB';
    tapeLines.forEach((l, i) => { U.wrap(q, l, w - 56).forEach((s, j) => q.fillText(s, 28, 120 + i * 150 + j * 44)); }); q.fillStyle = PASS; q.font = '800 46px JB'; q.fillText('outcome: merged', 28, 120 + tapeLines.length * 150); });
  const tape = textPlane(tapeT, 0.62, 1.42, { ei: 0.45, side: THREE.DoubleSide }); scene.add(tape);
  const kzT = U.canvasTex(1024, 900, U.mdSheet('factory/kaizen.md', DATA.kaizen.replace(/\n\n/g, '\n').trim(), { fs: 34 }));
  const kaizen = textPlane(kzT, 1.7, 1.5, { ei: 0.42 }); kaizen.position.set(-10.45, 2.6, -34.4); kaizen.rotation.y = Math.PI / 2; scene.add(kaizen);
  scene.add(box(0.06, 1.75, 1.95, M('#b98a5a'), -10.52, 2.6, -34.4, 0.02));
  // ---------- 12 · the CTA wall ----------
  const repoP = textPlane(TX['repo_page.png'], 2.5, 2.5 * 3000 / 2200, { ei: 0.42 }); repoP.position.set(-2.95, 3.45, -46.9); repoP.rotation.y = 0.18; scene.add(repoP);
  scene.add(box(2.62, 2.5 * 3000 / 2200 + 0.12, 0.06, M('#c8b89c'), -2.95, 3.45, -47.0, 0.02));
  const ctaT = U.canvasTex(1080, 1500, (q, w, h) => { q.fillStyle = '#f7efe0'; U.rr(q, 6, 6, w - 12, h - 12, 48); q.fill(); q.strokeStyle = INK; q.lineWidth = 12; U.rr(q, 10, 10, w - 20, h - 20, 44); q.stroke();
    q.drawImage(logo, 290, 60, 500, 500); q.fillStyle = INK; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '700 70px Kalam'; q.fillText('repo + setup prompt', w / 2, 650);
    q.fillStyle = TERRA; U.rr(q, 90, 1080, w - 180, 180, 90); q.fill(); q.fillStyle = '#fff'; U.fit(q, 'COMMENT "FACTORY"', w - 300, 96, 'italic 900 {}px Archivo'); q.fillText('COMMENT "FACTORY"', w / 2, 1172);
    q.fillStyle = INK; q.font = '700 56px Kalam'; q.fillText('DM mein aa jayega', w / 2, 1370); });
  const cta = new THREE.Group(); cta.position.set(0.6, 3.25, -46.6); scene.add(cta); const CW = 3.0, CH = CW * 1500 / 1080; cta.add(textPlane(ctaT, CW, CH, { ei: 0.45 })); cta.add(box(CW + 0.12, CH + 0.12, 0.08, M('#c8b89c'), 0, 0, -0.06, 0.03));
  const btnTex = (lbl, icon, bg, fg = INK) => U.canvasTex(640, 220, (q, w, h) => { q.fillStyle = bg; U.rr(q, 6, 6, w - 12, h - 12, 104); q.fill(); q.strokeStyle = INK; q.lineWidth = 8; U.rr(q, 8, 8, w - 16, h - 16, 100); q.stroke(); q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle'; U.fit(q, `${icon} ${lbl}`, w - 110, 84, '900 {}px Archivo'); q.fillText(`${icon} ${lbl}`, w / 2, h / 2 + 4); });
  const bx = (px) => (px - 540) / 1080 * CW, by = (py) => (750 - py) / 1500 * CH;
  const BTN = [['FOLLOW', '＋', 'FOLLOWING', '✓', 290, 820], ['LIKE', '♥', 'LIKED', '♥', 790, 820], ['SHARE', '➤', 'SHARED', '✓', 290, 965], ['SAVE', '⬇', 'SAVED', '✓', 790, 965]];
  const buttons = BTN.map(([a, ia, b2, ib, x, y], k) => { const idle = btnTex(a, ia, '#ffffff'), done = btnTex(b2, ib, k === 1 ? '#ff3b5c' : '#d5edd2', k === 1 ? '#fff' : INK);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.3 / 1080 * CW * 360, 0.454 / 1080 * CW * 360, 0.06), [0, 1, 2, 3].map(() => M('#d8d0c2')).concat([new THREE.MeshBasicMaterial({ map: idle, toneMapped: false }), M('#333')]));
    const g = new THREE.Group(); g.position.set(bx(x), by(y), 0.06); g.add(m); cta.add(g); return { g, m, idle, done }; });
  const arrow = new THREE.Shape(); [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.48], [0.23, -0.45], [0.16, -0.31], [0.29, -0.31]].forEach(([x, y], k) => (k ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  const cursor = new THREE.Group(); cta.add(cursor); { const cO = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: INK })); cO.position.set(-0.025, 0.03, 0); cO.scale.setScalar(1.18); cursor.add(cO); }
  const cI = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#fff' })); cI.position.z = 0.002; cursor.add(cI); cursor.scale.setScalar(0.62);

  // ---------- captions + credits (DOM) ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.095)}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.0385)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const captions = (t) => { let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(43,42,40,0.9)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#fff' : w.key ? '#ffd58a' : '#fff'; sp.style.background = on ? TERRA : 'rgba(43,42,40,0.9)'; }); };
  const credBox = document.createElement('div'); credBox.style.cssText = `position:absolute;left:${Math.round(W * 0.05)}px;top:${Math.round(H * 0.735)}px;max-width:${Math.round(W * 0.8)}px;pointer-events:none;font-family:Archivo,sans-serif;font-weight:600;font-size:${Math.round(H * 0.0145)}px;line-height:1.35;color:#2b2a28;background:rgba(246,240,228,0.82);padding:0.3em 0.6em;border-radius:0.5em`; stage.appendChild(credBox);
  const CREDS = [[0, B.hook_end + 0.2, 'slide: ' + LT.credit], [B.source, B.spec_end, 'source: ' + DATA.source.article + ' · repo patchy631/ai-software-factory (MIT)'],
    [B.wt, B.kaizen_end, 'run records: factory/runs/*.json · 2 Dec 2026 (UTC) · repo @ ' + DATA.source.commit], [B.cta, DUR + 1, 'github.com/patchy631/ai-software-factory · page captured 7 Dec 2026']];
  let credKey = ''; const credits = (t) => { const c = CREDS.find(([a, b]) => t >= a && t < b); const k = c ? c[2] : ''; if (k !== credKey) { credBox.textContent = k; credBox.style.display = k ? 'block' : 'none'; credKey = k; } };

  // ---------- dynamic textures ----------
  const ticketText = (id, status) => RUNS[id].ticket_ready.replace(/^status: .*$/m, 'status: ' + status);
  const STATUS_HOT = { ready: { bg: '#e9dcc4', fg: INK }, specced: { bg: '#cfe3f7', fg: INK }, building: { bg: '#d5edd2', fg: INK }, reviewing: { bg: '#f8d9b8', fg: INK }, approved: { bg: '#e3d7f3', fg: INK }, merged: { bg: '#3fa66b', fg: '#fff' }, 'needs-human': { bg: AMBER, fg: INK } };
  const statusAt = (id, u) => { const c = Math.round(colOf(id, u)); return COLS[c]; };
  const drawTicket = (C, id, status) => { if (C.last === status) return; C.last = status; U.redraw(C.tk, U.mdSheet(`factory/tickets/${id}.md`, ticketText(id, status), { fs: id === 'T-002' ? 40 : 30, hot: { status: STATUS_HOT[status] } })); };
  const specOf = (id) => id === 'T-002' ? null : RUNS[id].title;
  const drawWO = (C, id, k, verdict) => { const key = k + '|' + verdict; if (C.lastWO === key) return; C.lastWO = key;
    U.redraw(C.wo, (g, w, h) => { const fs = id === 'T-002' ? 36 : 26; U.mdSheet(`factory/specs/${id}.md`, id === 'T-002' ? '## Acceptance criteria  (abridged)' : `## ${RUNS[id].title}`, { fs, tab: '#dce9f6' })(g, w, h);
      if (id === 'T-002') { DATA.spec.abridged.forEach((line, i) => { if (i >= k) return; const y = fs * 2.1 + fs * 1.4 * 1.9 + i * fs * 4.2; g.fillStyle = INK; g.font = `800 ${fs}px JB`; g.fillText(`${i + 1}.`, 46, y);
          g.font = `500 ${fs * 0.95}px JB`; const ls = U.wrap(g, line, w - 140); ls.slice(0, 2).forEach((l, j) => g.fillText(l, 100, y + j * fs * 1.2));
          const chk = DATA.spec.checks[i]; g.font = `800 ${fs * 0.78}px JB`; const tw = g.measureText(chk).width + 30; g.fillStyle = chk === 'screenshot' ? '#f8d9b8' : '#d5edd2'; U.rr(g, w - tw - 40, y + fs * 1.55, tw, fs * 1.1, 10); g.fill(); g.fillStyle = INK; g.fillText(chk, w - tw - 25, y + fs * 2.12); }); }
      else { g.fillStyle = 'rgba(43,42,40,0.4)'; for (let i = 0; i < 6; i++) { U.rr(g, 40, 170 + i * 100, 300 + ((i * 97) % 220), 22, 11); g.fill(); } }
      if (verdict) { g.save(); g.translate(w * 0.62, h * 0.86); g.rotate(-0.16); g.strokeStyle = PASS; g.lineWidth = 12; U.rr(g, -220, -80, 440, 160, 24); g.stroke(); g.fillStyle = PASS; g.font = `900 ${Math.round(w * 0.11)}px Archivo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(verdict, 0, 6); g.restore(); } }); };
  const fileTexts = DATA.diff.files.map((f) => `${f.path.padEnd(26)} +${f.n}`);
  const drawBoothScreen = (bo, n, busy) => { const key = n + '|' + busy; if (bo.last === key) return; bo.last = key; U.redraw(bo.mtex, (g, w, h) => { const s = w / 1024; g.fillStyle = '#1e1d1b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#9fd39a'; g.font = `700 ${34 * s}px JB`; g.textBaseline = 'top'; g.fillText(bo.id === 'T-002' ? `$ git commit  ·  ${DATA.diff.commit}` : `$ builder  ·  ${bo.id}`, 30 * s, 24 * s);
      if (bo.id === 'T-002') { fileTexts.slice(0, n).forEach((l, i) => { g.fillStyle = '#efe7d8'; g.font = `500 ${33 * s}px JB`; g.fillText(l, 30 * s, (86 + i * 58) * s); g.fillStyle = '#7ed492'; g.fillText('✓', 960 * s, (86 + i * 58) * s); });
        if (n >= 8) { g.fillStyle = '#ffd58a'; g.font = `700 ${32 * s}px JB`; g.fillText(DATA.diff.summary, 30 * s, 560 * s); } }
      else { for (let i = 0; i < 6; i++) { g.fillStyle = busy ? 'rgba(239,231,216,0.7)' : 'rgba(239,231,216,0.25)'; g.fillRect(30 * s, (100 + i * 60) * s, (240 + ((i * 131) % 420)) * s, 26 * s); } } }); };
  const drawGate = (ga, state, lines) => { const key = state + lines; if (ga.last === key) return; ga.last = key; U.redraw(ga.dT, (g, w, h) => { g.fillStyle = '#f3ecff'; U.rr(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; U.rr(g, 8, 8, w - 16, h - 16, 24); g.stroke();
      g.fillStyle = INK; g.textBaseline = 'middle'; g.font = '800 54px JB'; g.fillText(ga.id, 34, 62); g.font = '700 50px JB'; g.fillText(`diff ${lines} lines`, 34, 150); g.fillStyle = 'rgba(43,42,40,0.65)'; g.font = '600 40px JB'; g.fillText(`limit ${DATA.config.maxDiffLines}`, 34, 216);
      if (state) { g.fillStyle = state === 'MERGE' ? PASS : AMBER; U.rr(g, 30, 258, w - 60, 78, 18); g.fill(); g.fillStyle = state === 'MERGE' ? '#fff' : INK; g.font = '900 52px Archivo'; g.textAlign = 'center'; g.fillText(state, w / 2, 300); } }); };
  let clockKey = '';
  const drawClock = (u, t) => { const k = Math.floor(u) + (u >= U_T002_MERGE ? 'm' : ''); if (k === clockKey) return; clockKey = k; U.redraw(clockT, (g, w, h) => { g.fillStyle = '#fbf6ec'; U.rr(g, 6, 6, w - 12, h - 12, 34); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; U.rr(g, 8, 8, w - 16, h - 16, 30); g.stroke();
      g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px JB'; g.fillText(U.fmtClock(u), w / 2, 150); g.font = '700 48px Kalam'; g.fillStyle = 'rgba(43,42,40,0.7)'; g.fillText('UTC · 2 Dec 2026 · from the run records', w / 2, 268);
      const el = Math.max(0, Math.min(u, U_T002_MERGE) - U_T002_START), mm = Math.floor(el / 60), sc = Math.floor(el % 60);
      g.fillStyle = u >= U_T002_MERGE ? PASS : TERRA; U.rr(g, 60, 320, w - 120, 110, 55); g.fill(); g.fillStyle = '#fff'; g.font = '800 60px JB'; g.fillText(u >= U_T002_MERGE ? `T-002  spec → main  ${mm} min ${sc} s` : `T-002  ${mm}:${String(sc).padStart(2, '0')}`, w / 2, 377); }); };
  const drawEvMon = (n, shot, pass) => { const key = n + '|' + shot + '|' + pass; if (drawEvMon.k === key) return; drawEvMon.k = key; U.redraw(evMonT, (g, w, h) => { g.fillStyle = '#1e1d1b'; g.fillRect(0, 0, w, h); g.textBaseline = 'top';
      g.fillStyle = '#9fd39a'; g.font = '700 40px JB'; g.fillText('$ npm run check  &&  npm run e2e', 30, 26);
      const c = Math.round(20 * n), e2 = Math.round(35 * n); g.fillStyle = '#efe7d8'; g.font = '800 62px JB'; g.fillText(`check ${c}/20`, 30, 96); g.fillText(`e2e   ${e2}/35`, 30, 172);
      if (shot > 0) { const im = shot > 1 ? IM['app_after.png'] : IM['app_before.png']; g.drawImage(im, 30, 268, w - 60, (w - 60) * im.height / im.width); g.fillStyle = '#ffd58a'; g.font = '700 34px JB'; g.fillText(shot > 1 ? 'screenshot 2: after (search box)' : 'screenshot 1', 30, 268 + (w - 60) * im.height / im.width + 12); }
      if (pass) { g.fillStyle = PASS; U.rr(g, w - 330, 96, 300, 130, 22); g.fill(); g.fillStyle = '#fff'; g.font = '900 84px Archivo'; g.textAlign = 'center'; g.fillText('PASS', w - 180, 116); g.textAlign = 'left'; } }); };

  // ---------- events for the score (cuts, impacts, stamps…) ----------
  const STAMP_T = [0, 1, 2, 3, 4, 5].map((k) => B.sp_chhe - 0.05 + k * (B.sp_saboot + 0.32 - B.sp_chhe) / 6);
  const FILE_T = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => B.w_git + 0.15 + k * (B.wt_end - 0.05 - B.w_git - 0.15) / 8);
  const SHOT_T = [B.i_shots - 0.02, B.i_shots + 0.5];
  LT.prs.forEach((n, i) => ev(B.h_month - 0.2 + i * 0.1, 'stack', { i }));
  ev(B.h_3127, 'count0'); ev(B.h_pr + 0.15, 'count1'); ev(B.h_bina, 'drop'); ev(B.h_bina + 0.62, 'clatter');
  ev(B.pain - 0.06, 'whip'); ev(B.p_three, 'servo'); ev(B.p_fight, 'clash'); [0, 1, 2].forEach((k) => ev(B.p_har + k * 0.32, 'done', { k }));
  ev(B.turn, 'whoosh_up'); [0, 1, 2, 3, 4, 5, 6].forEach((k) => ev(B.t_fark + k * (B.t_factory - B.t_fark) / 7, 'power', { k })); ev(B.t_factory, 'sign');
  [0, 1, 2].forEach((k) => ev(B.s_ticket + k * 0.17, 'paper', { k }));
  ev(B.sp_writer + 0.35, 'press'); ev(B.sp_done, 'stamp_status'); STAMP_T.forEach((t, k) => ev(t, 'stamp', { k }));
  ev(B.wt - 0.06, 'whip'); ev(B.wt + 0.25, 'door'); FILE_T.forEach((t, k) => ev(t, 'file', { k }));
  ev(B.insp - 0.04, 'whip'); ev(B.i_eval + 0.1, 'servo'); ev(B.i_edit, 'deny'); ev(B.i_tests, 'tests'); SHOT_T.forEach((t) => ev(t, 'shutter')); ev(B.insp_end - 0.05, 'pass');
  ev(B.m_q, 'gate'); ev(B.m_ekek, 'air'); ev(B.m_main - 0.05, 'land'); ev(B.m_nau, 'chime');
  ev(B.andon - 0.1, 'rewind'); ev(B.a_ruk, 'andon'); ev(B.a_539, 'count0'); ev(B.a_400, 'tick'); ev(B.a_insaan, 'chute');
  ev(B.kaizen - 0.05, 'ff'); ev(B.k_record, 'printer'); ev(B.k_behtar, 'pin'); ev(B.thesis - 0.05, 'whoosh_up'); ev(B.th_process, 'swell');
  ev(B.cta - 0.08, 'whip'); ev(B.c_factory, 'pop'); B.presses.forEach((t, k) => ev(t + 0.1, 'click', { k }));

  // ---------- the camera ----------
  const HERO = 'T-002', hp = (t) => { const p = posOf(HERO, t); return new V3(p.x, 0.86 + 0.55, p.z); };
  const K = (t, p, l, f = null) => ({ t, p: p ? new V3(...p) : null, l: l ? new V3(...l) : null, f });   // f = follow (offsets relative to the hero)
  const J = 0.001, ST4 = SX(7);
  const KEYS = [
    K(0, [ST4 + 0.42, 2.5 + 0.95, SZ + 0.62], [ST4, 2.5, SZ - 0.02]), K(B.h_month - 0.3, [ST4 + 0.75, 3.05, SZ + 1.4], [ST4 - 0.2, 2.25, SZ]),
    K(B.h_pr, [3.9, 3.35, SZ + 4.0], [0.7, 1.35, SZ]), K(B.h_bina, [3.6, 3.0, SZ + 5.8], [-0.6, 1.15, SZ - 0.2]), K(B.hook_end + 0.3, [3.4, 2.9, SZ + 6.3], [-0.9, 1.1, SZ - 0.4]),
    K(B.pain - 0.06 + J, [-4.3, 2.6, 12.5], [-7.1, 1.15, 9.0]), K(B.p_fight, [-5.0, 2.25, 11.2], [-7.2, 1.2, 9.0]), K(B.pain_end + 0.2, [-4.9, 2.4, 11.6], [-7.0, 1.3, 9.0]),
    K(B.turn + 0.25, [-4.2, 3.3, 12.8], [-6.0, 2.2, 6.0]), K(B.t_process, [-0.5, 6.4, 15.0], [0.0, 3.6, -6.0]), K(B.t_factory + 0.2, [1.0, 7.5, 13.4], [0.0, 4.6, -4.0]), K(B.turn_end + 0.3, [1.2, 7.3, 12.8], [0.0, 4.9, -2.0]),
    K(B.s_open, [2.6, 5.6, 12.0], [0.4, 4.4, 2.0]), K(B.s_ticket, [5.3, 3.3, 10.0], [1.6, 2.3, 4.6]), K(B.s_chalo + 0.2, [4.8, 2.0, 8.0], [2.4, 1.35, 5.4]),
    K(B.sp_md, [4.05, 1.72, 6.25], [2.35, 1.38, 5.75]), K(B.sp_code, [4.15, 1.78, 6.35], [2.35, 1.4, 5.6]),
    K(B.sp_writer + 0.15, null, null, { p: [1.95, 0.75, 2.4], l: [0, 0.05, -0.4] }), K(B.sp_done + 0.2, null, null, { p: [1.85, 0.7, 1.7], l: [0, 0.05, -0.5] }),
    K(B.sp_chhe - 0.25, null, null, { p: [1.62, 0.38, 0.32], l: [-0.05, -0.02, -0.46] }), K(B.spec_end + 0.1, null, null, { p: [1.55, 0.36, 0.1], l: [-0.05, -0.02, -0.46] }),
    K(B.wt - 0.06 + J, [6.1, 2.35, -3.6], [1.7, 1.45, -8.2]), K(B.w_koi, [5.6, 2.25, -4.6], [0.9, 1.45, -8.4]), K(B.wt_end + 0.1, [5.4, 2.1, -5.2], [0.2, 1.4, -8.6]),
    K(B.insp - 0.04 + J, [5.4, 2.55, -12.0], [2.4, 2.1, -16.0]), K(B.i_edit - 0.15, [4.9, 2.4, -13.3], [3.2, 2.15, -16.0]), K(B.i_tests - 0.2, [4.85, 2.3, -13.6], [3.5, 2.05, -16.0]),
    K(B.i_tests + 0.25, [6.8, 2.1, -13.4], [4.4, 1.7, -16.4]), K(B.i_shots - 0.1, [6.4, 2.0, -12.8], [3.2, 1.55, -16.2]), K(B.insp_end + 0.1, [5.2, 1.9, -13.2], [2.4, 1.45, -16.2]),
    K(B.merge, [5.4, 2.4, -19.4], [2.2, 1.4, -22.8]), K(B.m_q + 0.1, [5.0, 2.6, -21.6], [1.4, 1.4, -25.6]), K(B.m_ekek + 0.25, [3.9, 2.7, -25.2], [0.0, 1.4, -29.6]),
    K(B.m_spec, [3.7, 2.4, -28.2], [0.6, 1.6, -32.6]), K(B.m_main + 0.05, [3.6, 2.7, -30.4], [0.9, 2.9, -32.2]), K(B.merge_end + 0.2, [3.4, 2.9, -30.0], [1.2, 3.4, -30.0]),
    K(B.andon - 0.08, [3.3, 3.0, -29.7], [1.6, 3.7, -27.4]), K(B.andon + 0.9, [-6.1, 2.6, -18.4], [-2.6, 1.5, -22.9]), K(B.a_ruk + 0.2, [-6.4, 2.6, -18.8], [-2.9, 1.7, -22.6]),
    K(B.a_539 - 0.1, [-4.9, 2.25, -20.0], [-1.6, 1.3, -23.6]), K(B.a_400 + 0.2, [-4.6, 2.2, -20.2], [-1.5, 1.25, -23.7]), K(B.a_insaan - 0.25, [-7.4, 2.5, -19.6], [-5.0, 0.9, -23.2]), K(B.andon_end + 0.2, [-7.6, 2.3, -20.2], [-5.4, 0.9, -23.3]),
    K(B.kaizen - 0.05 + J, [-5.2, 1.95, -27.3], [-8.6, 1.35, -31.4]), K(B.k_line, [-6.0, 2.2, -29.0], [-9.4, 1.9, -33.2]), K(B.kaizen_end + 0.2, [-6.3, 2.35, -30.0], [-10.0, 2.3, -34.2]),
    K(B.thesis - 0.05 + J, [6.4, 8.8, 8.4], [0.0, 0.7, -16.0]), K(B.th_process, [5.6, 9.6, 3.0], [-0.4, 0.6, -21.0]), K(B.thesis_end + 0.25, [5.3, 9.9, 1.2], [-0.5, 0.6, -23.0]),
    K(B.cta - 0.08 + J, [0.5, 3.4, -38.6], [0.3, 3.2, -46.6]), K(B.c_follow - 0.2, [0.6, 3.3, -40.5], [0.55, 3.15, -46.6]), K(DUR + 1, [0.6, 3.3, -41.0], [0.55, 3.15, -46.6]),
  ];
  const resolve = (k, t) => { if (!k.f) return [k.p, k.l]; const h = hp(t); return [h.clone().add(new V3(...k.f.p)), h.clone().add(new V3(...k.f.l))]; };
  const CUTS = [B.pain - 0.06, B.wt - 0.06, B.insp - 0.04, B.kaizen - 0.05, B.thesis - 0.05, B.cta - 0.08];
  window.EVENTS = { cuts: [...CUTS, B.andon + 0.9], sfx: EVENTS };
  function camAt(t) { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++; const a = KEYS[i], b = KEYS[i + 1];
    const [pa, la] = resolve(a, t), [pb, lb] = resolve(b, t); const isCut = b.t - a.t < 0.01; const u = isCut ? 1 : eIO(lin(t, a.t, b.t));
    return { p: pa.clone().lerp(pb, u), l: la.clone().lerp(lb, u) }; }

  // ---------- seek ----------
  const shake = (t, a, d, amp) => { const u = lin(t, a, a + d); if (u <= 0 || u >= 1) return new V3(); const k = (1 - u) ** 2 * amp; return new V3(Math.sin(t * 91) * k, Math.sin(t * 77 + 1) * k, Math.cos(t * 83) * k); };
  let cur = -1;
  window.seek = async (t) => {
    t = clamp(t, 0, DUR); const u = tau(t), du = (tau(t + 1 / 120) - tau(t - 1 / 120)) * 60;
    // power: the line wakes up station by station on "fark … factory"
    const pw = (k) => eOut(lin(t, B.t_fark + k * (B.t_factory - B.t_fark) / 7, B.t_fark + k * (B.t_factory - B.t_fark) / 7 + 0.35));
    const power = pw(6);
    lampMats.forEach(({ m, z }) => { m.emissiveIntensity = 2.2 * eOut(lin(t, B.t_fark + (14 - z) / 60 * (B.t_factory - B.t_fark), B.t_fark + (14 - z) / 60 * (B.t_factory - B.t_fark) + 0.3)); });
    hemi.intensity = 0.5 + 0.28 * power; fill.intensity = 0.55 * power; renderer.toneMappingExposure = 0.94 + 0.1 * power;
    dustAt(t);
    // 1 · hook stacks
    stacks.forEach((s) => { const t0 = B.h_month - 0.2 + s.i * 0.1, grow = s.i === 7 ? 1 : eOut(lin(t, t0, t0 + 0.55)), hgt = Math.max(0.05, s.n * HS) * Math.max(grow, 0.001);
      s.g.visible = grow > 0.002; s.body.scale.y = hgt; s.body.position.y = hgt / 2; s.top.position.y = hgt + 0.003; s.em.map.repeat.set(1, Math.max(1, hgt * 4));
      const shown = s.i === 7 ? Math.round(3127 * eOut(lin(t, B.h_3127, B.h_pr + 0.15))) : s.n; const txt = shown.toLocaleString('en-US'); if (s.last !== txt) { s.last = txt; drawTag(s, txt, s.i === 7); }
      s.tag.position.y = 0.21; s.tag.visible = grow > 0.3; });
    { const drop = lin(t, B.h_bina, B.h_bina + 0.62); lensG.position.set(ST4 - 0.05 + 0.6 * drop, mix(2.5 + 0.55 + 0.04 * Math.sin(t * 2.2), 0.06, eIn(drop)), SZ + 0.25 + 0.4 * drop);
      lensG.rotation.set(-1.05 - 0.5 * eIn(drop), 0.2 * Math.sin(t * 0.9), 0.3 + 1.2 * eIn(drop)); if (t > B.h_bina + 0.62) { lensG.position.y = 0.06; lensG.rotation.set(-Math.PI / 2, 0, 1.5); } lensG.visible = t < B.turn_end; }
    // 2 · the shared checkout
    sessions.forEach((s, k) => { const reach = eIO(lin(t, B.p_three + k * 0.12, B.p_two + 0.1)), grab = k < 2 ? eOut(lin(t, B.p_two, B.p_fight)) : 0, recoil = pulse(t, B.p_fight, 0.5);
      const sw = Math.sin(t * 1.7 + k) * 0.05; s.a.userData.pose(s.yaw + sw + (k < 2 ? (k ? -0.22 : 0.22) * grab : 0), -0.25 - 0.55 * reach - 0.25 * grab + 0.35 * recoil, 1.25 + 0.4 * reach + 0.2 * grab - 0.4 * recoil, 0.4 + 0.3 * grab);
      const dt = B.p_har + k * 0.32; s.done.visible = t >= dt && t < B.turn + 1.2; const pu = eOut(lin(t, dt, dt + 0.2)); s.done.scale.setScalar(mix(1.6, 1, pu)); s.done.position.set(s.x * 0.7, 1.95 + 0.1 * k, s.z * 0.7); s.done.lookAt(camera.position); });
    cssSheet.material.map = t >= B.p_fight + 0.12 ? cssT2 : cssTex; cssSheet.material.emissiveMap = cssSheet.material.map; cssSheet.position.x = -0.4 + (t > B.p_fight ? 0.04 * Math.sin((t - B.p_fight) * 40) * Math.exp(-(t - B.p_fight) * 6) : 0);
    sparks.forEach((s, i) => { const dt = t - B.p_fight; s.m.visible = dt > 0 && dt < 0.7 * s.s; if (s.m.visible) { s.m.position.set(-0.4 + s.v.x * dt, 1.35 + s.v.y * dt - 4.9 * dt * dt, 0.02 + s.v.z * dt); s.m.lookAt(s.m.position.clone().add(new V3(s.v.x, s.v.y - 9.8 * dt, s.v.z))); } });
    // 3 · sign + ledger
    { const d = eOut(lin(t, B.t_factory - 0.32, B.t_factory + 0.08)); signG.position.y = mix(11.5, 6.7, d) + 0.03 * Math.sin(lin(t, B.t_factory, B.t_factory + 1.4) * 10) * (1 - lin(t, B.t_factory, B.t_factory + 1.4)); signG.visible = t > B.t_factory - 0.4; }
    credit.visible = t > B.s_open - 0.2; credit.scale.setScalar(mix(1.25, 1, eOut(lin(t, B.s_open - 0.2, B.s_open + 0.1))));
    ledCards.forEach((c) => { const cc = cOf(c.id, t), x = colX(cc); c.m.position.set(x, LH / 2 - 0.62 - (IDS.indexOf(c.id)) * 0.32, 0.03); c.m.visible = t > B.turn; });
    // tickets: position on their route from the integrated arrays
    IDS.forEach((id) => { const C = carriers[id], p = posOf(id, t); const drop = id === HERO ? 0 : 0;
      const hopIn = eOut(lin(t, B.s_ticket + IDS.indexOf(id) * 0.17 - 0.25, B.s_ticket + IDS.indexOf(id) * 0.17 + 0.18)); C.g.visible = t > B.s_ticket - 0.35;
      C.g.position.set(p.x, mix(3.2, 0, hopIn) + p.y + drop, p.z); C.g.rotation.set(0, 0, p.tilt); const seg = at(id, p.s); const dx = routes[id].pts[seg[2]][0] - routes[id].pts[seg[2] - 1][0], dz = routes[id].pts[seg[2]][1] - routes[id].pts[seg[2] - 1][1]; C.g.rotation.y = id !== 'T-006' && Math.abs(dx) > 0.01 ? Math.atan2(-dx, -dz) * 0.6 : 0;
      drawTicket(C, id, statusAt(id, u));
      const specced = lastEv(id, u) != null && colOf(id, u) >= 1; let k = 6; if (id === HERO) k = t < B.sp_chhe - 0.1 ? 0 : STAMP_T.filter((x) => t >= x + 0.06).length;
      const pass = EV[id].some((e) => e.stage === 'evaluate' && e.u <= u && e.verdict === 'PASS');
      drawWO(C, id, k, pass ? 'PASS' : ''); const pr = id === HERO ? eOut(lin(t, B.sp_done - 0.1, B.sp_done + 0.35)) : (specced ? 1 : 0); C.order.visible = pr > 0.01; C.order.scale.set(1, Math.max(pr, 0.01), 1); });
    // spec presses
    presses.forEach((pr, k) => { const id = IDS[k]; let down = 0; if (id === HERO) { down = pulse(t, B.sp_writer + 0.15, 0.4) + pulse(t, B.sp_done - 0.15, 0.3); STAMP_T.forEach((x) => { down = Math.max(down, pulse(x - 0.1, 0, 0.001) || pulse(t, x - 0.1, 0.22)); }); }
      const here = Math.abs(sOf(id, t) - routes[id].stops.spec) < 0.4; pr.head.position.y = -0.2 - 0.62 * down; pr.lamp.emissiveIntensity = here ? 2.5 : 0; });
    SPEC.beacon.emissiveIntensity = 0;
    // booths
    booths.forEach((bo) => { const id = bo.id, here = Math.abs(sOf(id, t) - routes[id].stops.booth) < 0.35, e = lastEv(id, u); const building = here && e && (e.key === 'status:building');
      const doorU = id === HERO ? eIO(lin(t, B.wt + 0.05, B.wt + 0.45)) * (1 - eIO(lin(t, B.wt_end + 0.05, B.wt_end + 0.4))) : (building ? 1 : 0);
      bo.door.position.x = 2.0 * (1 - doorU) * (1 - (here ? 0 : 0)); bo.door.position.x = doorU > 0.5 ? 0 : 1.95 * (1 - doorU * 2) ; bo.door.position.x = mix(1.95, 0, doorU);
      const nFiles = id === HERO ? FILE_T.filter((x) => t >= x).length : 0; drawBoothScreen(bo, id === HERO ? (t > B.insp ? 8 : nFiles) : 0, building);
      const tap = id === HERO ? Math.max(...FILE_T.map((x) => pulse(t, x - 0.12, 0.2))) : (building ? 0.5 + 0.5 * Math.sin(t * 9 + IDS.indexOf(id)) : 0);
      bo.arm.userData.pose(0.6, -0.5 - 0.2 * tap, 1.9 - 0.25 * tap, 0.5); bo.lamp.emissiveIntensity = id === HERO ? 2.2 * Math.max(...FILE_T.map((x) => pulse(t, x + 0.05, 0.25))) : (building ? 1.2 * (Math.sin(t * 5 + IDS.indexOf(id) * 2) > 0.6 ? 1 : 0) : 0); });
    // evaluator
    cams.forEach((c) => { const id = c.id, here = Math.abs(sOf(id, t) - routes[id].stops.eval) < 0.6; const dn = id === HERO ? eOut(lin(t, B.i_eval, B.i_eval + 0.7)) * (1 - eIO(lin(t, B.insp_end + 0.1, B.insp_end + 0.6))) : (here ? 1 : 0);
      c.rod.scale.y = 1 + 0.9 * dn; c.rod.position.y = -0.5 * (1 + 0.9 * dn); c.head.position.y = -1.0 - 0.9 * dn; c.head.rotation.z = -0.35 * dn; c.head.rotation.y = 0.15 * Math.sin(t * 1.3);
      c.flash.emissiveIntensity = id === HERO ? 5 * Math.max(...SHOT_T.map((x) => pulse(t, x, 0.18))) : 0; });
    drawEvMon(t < B.i_tests ? 0 : eOut(lin(t, B.i_tests, B.i_khud2 - 0.1)), t < SHOT_T[0] + 0.05 ? 0 : t < SHOT_T[1] + 0.05 ? 1 : 2, EV[HERO].some((e) => e.stage === 'evaluate' && e.u <= u));
    // gates: lamp + display + arm from the approve events at tau
    const LINES = { 'T-002': DATA.diff.lines, 'T-006': 539, 'T-011': 41 };
    gates.forEach((ga) => { const id = ga.id, ap = EV[id].filter((e) => e.stage === 'approve' && e.u <= u).pop(); let state = ap ? ap.decision : ''; const nh = id === 'T-006' && u >= U_006_NH;
      let shownLines = LINES[id]; if (id === 'T-006' && t > B.andon && t < B.kaizen) shownLines = Math.round(539 * eOut(lin(t, B.a_539, B.a_lines + 0.1)));
      if (id === 'T-006' && t > B.andon && t < B.a_ruk) state = '';
      if (id === 'T-006' && t >= B.a_ruk && t < B.kaizen) state = 'ESCALATE';
      drawGate(ga, state, shownLines);
      ga.lamp.material.color.set(state === 'MERGE' ? PASS : state === 'ESCALATE' ? AMBER : '#ffffff'); ga.lamp.material.emissive.set(state === 'MERGE' ? PASS : state === 'ESCALATE' ? AMBER : '#fff5e0'); ga.lamp.material.emissiveIntensity = state ? 2.4 : (power > 0.5 ? 0.35 : 0);
      const lift = state === 'MERGE' && !nh ? eOut(clamp((u - ap.u) / 1.2)) * (1 - clamp((u - ap.u - 400) / 10)) : 0; ga.armG.rotation.z = 1.35 * lift; });
    // the stop cord: pulled while T-006 waits for a person (approve ESCALATE … human approval), from the run record
    const pulled = (t >= B.a_ruk && t < B.kaizen + 0.3) ? eOut(lin(t, B.a_ruk - 0.05, B.a_ruk + 0.25)) : (u >= U_006_ESC && u < U_006_HUMAN && t < B.andon) ? 1 : (u >= U_006_ESC && u < U_006_HUMAN) ? 1 : 0;
    setCord(pulled); [SPEC, EVAL].forEach((G) => { G.beacon.emissiveIntensity = pulled > 0.5 ? 2.5 * (0.5 + 0.5 * Math.sin(t * 12)) : 0; });
    belts['T-006'].mat.map.offset.y = -(t < B.a_ruk ? t : B.a_ruk) * 0.6; belts['T-011'].mat.map.offset.y = -t * 0.6; belts['T-002'].mat.map.offset.y = -t * 0.6;
    note.visible = u >= U_006_HUMAN; { const p = posOf('T-006', t); note.position.set(p.x + 0.42, 1.55 + p.y, p.z + 0.62); note.rotation.set(0, 0.9, 0); }
    // airlock doors: open for whoever is entering or leaving; the lamp while a ticket is inside (checks rerun on the merged code)
    let fr = 0, bk = 0, inside = 0; for (const id of ['T-011', 'T-002']) { const s = sOf(id, t), sa = routes[id].stops.air; fr = Math.max(fr, 1 - clamp(Math.abs(s - (sa - 1.4)) / 1.0)); bk = Math.max(bk, 1 - clamp(Math.abs(s - (sa + 1.5)) / 1.0)); inside = Math.max(inside, 1 - clamp(Math.abs(s - sa) / 0.5)); }
    doors[0].position.y = 1.75 + 1.6 * eIO(fr); doors[1].position.y = 1.75 + 1.6 * eIO(bk); airLamp.material.emissiveIntensity = 2.6 * inside;
    for (const [id, m] of Object.entries(ctags)) { const me = first(id, (e) => e.stage === 'merge'); m.visible = u >= me.u; const p = posOf(id, t); m.position.set(p.x + 0.55, 2.35, p.z + 0.2); m.rotation.y = 0.7; }
    drawClock(u, t);
    // receipt tape grows while the record prints; kaizen board
    { const g = eOut(lin(t, B.k_record - 0.1, B.kaizen_end)); tape.scale.set(1, Math.max(g, 0.01), 1); tape.position.set(-8.6 + 0.0, 1.13 + 0.71 * Math.max(g, 0.01) - 0.0, -31.2 + 0.3); tape.rotation.set(0, Math.PI / 2, 0); tape.visible = g > 0.01;
      tape.material.map.offset.y = 0; tape.material.map.repeat.y = 1; }
    // CTA presses
    buttons.forEach((b, k) => { const at0 = B.presses[k]; const p = pulse(t, at0, 0.16); b.g.position.z = 0.06 - 0.03 * p; b.g.scale.setScalar(1 - 0.06 * p); const done = t >= at0 + 0.06; const mat = b.m.material[4]; if (mat.map !== (done ? b.done : b.idle)) { mat.map = done ? b.done : b.idle; mat.needsUpdate = true; } });
    { const pts = buttons.map((b) => b.g.position); const k = clamp(Math.floor((t - B.c_follow + 0.25) / 0.3), 0, 3); const a = pts[Math.max(0, k - 1)], b = pts[k]; const uu = eOut(lin(t, B.presses[k] - 0.22, B.presses[k] - 0.04));
      cursor.visible = t > B.c_follow - 0.45; const from = k === 0 ? new V3(1.4, -1.6, 0) : a; cursor.position.set(mix(from.x, b.x, uu) + 0.12, mix(from.y, b.y, uu) - 0.02, 0.12); }
    // camera
    const C = camAt(t); let p = C.p, l = C.l; const sk = shake(t, B.p_fight, 0.45, 0.06).add(shake(t, B.a_ruk, 0.35, 0.035)).add(shake(t, B.t_factory + 0.05, 0.3, 0.03));
    p = p.clone().add(sk); p.y += 0.012 * Math.sin(t * 0.9) + 0.008 * Math.sin(t * 1.7); camera.position.copy(p); camera.lookAt(l);
    const cutBlur = Math.max(...CUTS.map((c) => Math.max(pulse(t, c - 0.1, 0.1) * 0.25, Math.exp(-Math.max(0, t - c) * 18) * (t >= c ? 0.22 : 0))));
    lens.uniforms.uBlur.value = cutBlur + 0.18 * pulse(t, B.andon + 0.75, 0.25);
    lens.uniforms.uRew.value = clamp(-du / 180) * (t > B.andon - 0.2 && t < B.a_ruk ? 1 : 0); lens.uniforms.uFF.value = clamp(du / 600) * (t > B.kaizen - 0.2 && t < B.thesis ? 1 : 0);
    lens.uniforms.uFlash.value = 0.1 * Math.max(...SHOT_T.map((x) => pulse(t, x, 0.2))) + 0.07 * pulse(t, B.p_fight, 0.2) + 0.06 * pulse(t, B.t_factory, 0.22);
    lens.uniforms.uSeed.value = Math.floor(t * 60) % 97;
    captions(t); credits(t);
    // render: normals + depth for the ink, then the composer
    scene.overrideMaterial = normalMat; camera.layers.set(0); renderer.setRenderTarget(nRT); renderer.render(scene, camera); scene.overrideMaterial = null; renderer.setRenderTarget(null); camera.layers.enable(1);
    composer.render(); cur = t;
  };
  await window.seek(0); window.studioReady = true;
}
main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
