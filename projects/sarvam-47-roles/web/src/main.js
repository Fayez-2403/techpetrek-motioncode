// SARVAM AI · 47 ROLES. A sunlit station concourse. Its split-flap departure board lists every open role (titles verbatim
// from sarvam.ai/careers, 7 Dec 2026), a real-3D flap counter hanging beside it lands the numbers (47, 22, 14 …), and the
// station's enquiry kiosk shows the real careers page and the real Motion Designer posting as the receipts.
// seek(t) is pure: every flap, lamp, ring and camera pose is a function of t and of Liam's word times (timeline.json).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as U from './util.js';
const { clamp, lin, mix, eOut, eIn, eIO, pulse } = U;
const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), ASP = W / H;
const VF = Math.tan(25 * Math.PI / 180), J = 0.001;
const AMBER = '#f2a93b', FLAP = '#f4f1e8', CITYC = '#b9c4d2', INK = '#2b2a28', STONE = '#efe6d6', PAPER = '#fbf7ee';

// ---------- the roles (verbatim titles, main city; careers page + Ashby, 7 Dec 2026: docs/factcheck.md F2, F4, F11-F14) ----------
const ENG_A = [['Backend Engineer - API Team', 'BLR'], ['Frontend Engineer, Chanakya', 'DEL'], ['SDE2 - API Platform', 'BLR'], ['Software Engineer - Model API Platform', 'BLR'],
  ['Staff Engineer, API Platform', 'BLR'], ['ML Ops Engineer, Chanakya', 'DEL'], ['Embedded Infrastructure Engineer, Chanakya', 'DEL'], ['Software Development Engineer 3, Samvaad', 'BLR']];
const ENG_B = [['Data Scientist - Evaluations, Chanakya', 'BLR'], ['Embedded Data Scientist, Chanakya', 'DEL'], ['Software Development Engineer 3 - Data Infrastructure', 'BLR'],
  ['Staff Engineer - Systems Engineering', 'BLR'], ['Staff Engineer - Telephony', 'BLR'], ['Staff Engineer, Product Infrastructure', 'BLR']];
const INFRA = [['Deployment Engineer', 'BLR'], ['Infrastructure SRE - HPC', 'BLR'], ['Performance Engineer, Inference', 'BLR'], ['Performance Engineer, Kernels', 'BLR'], ['Platform Engineer - AI Infrastructure', 'BLR']];
const SEC = [['SDE2, IT Security', 'BLR'], ['SDE3 - AI & Application Security', 'BLR'], ['SDE3, GRC', 'BLR'], ['SDE3, Infrastructure Security Engineer (DevSecOps)', 'BLR'], ['Staff Engineer, Security Architecture', 'BLR']];
const MKT = [['Field Marketing Manager', 'BLR'], ['Marketing Operations Manager', 'BLR'], ['Motion Designer', 'BLR'], ['Product Marketing Manager', 'BLR'],
  ['Product Marketing Manager - Health & Education', 'BLR'], ['Senior Manager - Growth Marketing', 'BLR'], ['Technical Writer', 'BLR']];
const SALES = [['Agent Solutions Lead', 'BLR'], ['Client Representative - BFSI', 'BOM'], ['Engagement Principal - Chanakya', 'DEL'], ['GTM Strategy - Chanakya', 'DEL'],
  ['Sales Specialist, Samvaad Self-Serve', 'BLR'], ['Solution Architect', 'DEL']];
const PART = [['ISV Partner Lead', 'BLR'], ['Partner Enablement Lead', 'BLR'], ['Partnership Manager, Samvaad Self-Serve', 'BLR']];
const PROD = [['Product Designer', 'BLR'], ['Product Manager', 'BLR']];
const BIZHR = [['Deployment Strategist I', 'BOM'], ['Deployment Strategist II', 'BOM'], ['Engagement Manager, Chanakya', 'DEL'], ['People Partner', 'BLR']];
const DEPLOY = [['Strategic Deployment Engineer, Chanakya', 'DEL']];
const HOOK_A = [['Backend Engineer - API Team', 'BLR'], ['Frontend Engineer, Chanakya', 'DEL'], ['ML Ops Engineer, Chanakya', 'DEL'], ['SDE2 - API Platform', 'BLR'], ['Staff Engineer - Telephony', 'BLR'],
  ['Staff Engineer, API Platform', 'BLR'], ['SDE3, GRC', 'BLR'], ['SDE2, IT Security', 'BLR'], ['Deployment Engineer', 'BLR'], ['Infrastructure SRE - HPC', 'BLR'], ['Performance Engineer, Kernels', 'BLR']];
const HOOK_B = [['Technical Writer', 'BLR'], ['Product Designer', 'BLR'], ['People Partner', 'BLR'], ['Field Marketing Manager', 'BLR'], ['Solution Architect', 'DEL'], ['ISV Partner Lead', 'BLR'],
  ['Agent Solutions Lead', 'BLR'], ['Client Representative - BFSI', 'BOM'], ['Deployment Strategist I', 'BOM'], ['Partner Enablement Lead', 'BLR'], ['GTM Strategy - Chanakya', 'DEL']];
const DEPTS = [['Engineering', '14'], ['Marketing', '7'], ['Sales/GTM', '6'], ['Infrastructure', '5'], ['Security Engineering', '5'], ['Partnership', '3'], ['Product', '2'],
  ['Business & Strategy', '2'], ['Business Development', '1'], ['HR', '1'], ['Deployment Engineering', '1']];
const ALL = [ENG_A, ENG_B, INFRA, SEC, MKT, SALES, PART, PROD, BIZHR, DEPLOY].flat();
if (ALL.length !== 47 || DEPTS.reduce((a, d) => a + +d[1], 0) !== 47) console.error('role data does not add up to 47', ALL.length);

async function main() {
  const TL = await (await fetch('timeline.json')).json(), B = TL.beats, DUR = TL.duration;
  const CAP = await (await fetch('captions.json')).json(), SH = await (await fetch('img/shots.json')).json();
  for (const [f, u, w, s] of [['ArchivoF', 'fonts/Archivo-VF.ttf', '100 900', '62% 125%'], ['Kalam', 'fonts/Kalam-Bold.ttf', '700'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800']]) {
    const ff = new FontFace(f, `url(${u})`, s ? { weight: w, stretch: s } : { weight: w }); await ff.load(); document.fonts.add(ff); }
  const SHOT = Object.fromEntries(SH.shots.map((s) => [s.id, s]));
  const IMG = {}; await Promise.all(['hero', 'count', 'role:Motion Designer', 'posting:motion:top', 'posting:motion:req'].map(async (id) => { IMG[id] = await U.loadImg(`img/${SHOT[id].file}`); }));
  const logo = await U.loadImg('brand/techpe-trek.jpg');
  const boxOf = (id, kind, text) => SHOT[id].boxes.find((b) => b.kind === kind && (!text || b.text === text));

  // ---------- renderer + post (ink edges from depth + normals, bloom, lens) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#f1e6d3'); scene.fog = new THREE.Fog('#efe3cf', 34, 95);
  const camera = new THREE.PerspectiveCamera(50, ASP, 0.05, 220); scene.add(camera); camera.layers.enable(1);
  const nRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }); nRT.depthTexture = new THREE.DepthTexture(W, H);
  const normalMat = new THREE.MeshNormalMaterial();
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const ink = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uNear: { value: camera.near }, uFar: { value: camera.far }, uW: { value: Math.max(1, H / 1920 * 1.6) } },
    vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse, tN, tD; uniform vec2 uRes; uniform float uNear, uFar, uW; varying vec2 vUv;
      float lz(vec2 uv){ float d = texture2D(tD, uv).x; float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
      vec3 nn(vec2 uv){ return normalize(texture2D(tN, uv).xyz * 2.0 - 1.0 + 1e-5); }
      void main(){ vec2 px = uW / uRes; float c = lz(vUv);
        float l = lz(vUv - vec2(px.x, 0.0)), r = lz(vUv + vec2(px.x, 0.0)), u = lz(vUv + vec2(0.0, px.y)), d = lz(vUv - vec2(0.0, px.y));
        float de = abs(l + r + u + d - 4.0 * c) / max(c, 0.001);
        vec3 n0 = nn(vUv); float ne = (1.0 - dot(n0, nn(vUv - vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(0.0, px.y)))) + (1.0 - dot(n0, nn(vUv - vec2(0.0, px.y))));
        float e = max(smoothstep(0.02, 0.06, de), smoothstep(0.25, 0.7, ne)) * (1.0 - smoothstep(30.0, 70.0, c));
        vec3 col = texture2D(tDiffuse, vUv).rgb; gl_FragColor = vec4(mix(col, vec3(0.13, 0.11, 0.09), clamp(e, 0.0, 1.0) * 0.62), 1.0); }` });
  ink.uniforms.tN.value = nRT.texture; ink.uniforms.tD.value = nRT.depthTexture;
  composer.addPass(ink);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.45, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uSeed: { value: 0 }, uFlash: { value: 0 }, uFC: { value: new THREE.Color('#fff4dc') }, uBlur: { value: 0 }, uDir: { value: new THREE.Vector2(0, 0) } },
    vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes, uDir; uniform float uSeed, uFlash, uBlur; uniform vec3 uFC; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 c = vec2(0.5), d = vUv - c; vec3 col;
        if (uBlur < 0.002 && length(uDir) < 0.0005) col = texture2D(tDiffuse, vUv).rgb;
        else { col = vec3(0.0); for (int i = 0; i < 12; i++) { float f = float(i) / 11.0; float s = 1.0 - uBlur * f; col += texture2D(tDiffuse, c + d * s + uDir * (f - 0.5)).rgb; } col /= 12.0; }
        float r = length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.1); col *= 1.0 - smoothstep(0.55, 1.25, r) * 0.22;
        col = mix(col, uFC, uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.018; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- materials + builders ----------
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.8, metalness: o.m ?? 0, map: o.map || null, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.o ?? 1, side: o.side || THREE.FrontSide });
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.03) => { const m = new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
  const fx = (m) => { m.traverse((c) => { c.layers.set(1); c.castShadow = false; }); return m; };
  const litPlane = (tex, w, h, ei = 0.55) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: ei })); m.receiveShadow = true; return m; };
  const SFX = [], sfx = (t, k, o = {}) => SFX.push({ t: +t.toFixed(3), k, i: o.i ?? 0, d: o.d ?? 0 });
  const popS = (t, t0, d = 0.18, from = 1.8) => mix(from, 1, eOut(lin(t, t0, t0 + d)));

  // ---------- the concourse ----------
  const stoneT = U.canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = STONE; g.fillRect(0, 0, w, h); const r = U.rng(11);
    for (let y = 0, row = 0; y < h; y += 128, row++) for (let x = (row % 2) * -128; x < w; x += 256) { g.fillStyle = `rgba(${150 + r() * 40},${120 + r() * 30},${80 + r() * 30},${0.04 + r() * 0.06})`; g.fillRect(x + 3, y + 3, 250, 122); }
    g.strokeStyle = 'rgba(120,96,64,0.32)'; g.lineWidth = 3; for (let y = 0, row = 0; y <= h; y += 128, row++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (row % 2) * -128; x < w; x += 256) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); } }
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(110,90,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [1, 1] });
  // the back wall with two arches (an extruded shape), the platform and a train behind it, sky beyond
  const wallS = new THREE.Shape(); wallS.moveTo(-19, 0); wallS.lineTo(19, 0); wallS.lineTo(19, 14); wallS.lineTo(-19, 14); wallS.lineTo(-19, 0);
  const ARCH = [-8.2, 8.2], AW = 3.6, AH = 7.4;
  for (const ax of ARCH) { const hole = new THREE.Path(); hole.moveTo(ax - AW / 2, 0.0); hole.lineTo(ax + AW / 2, 0.0); hole.lineTo(ax + AW / 2, AH); hole.absarc(ax, AH, AW / 2, 0, Math.PI, false); hole.lineTo(ax - AW / 2, 0.0); wallS.holes.push(hole); }
  const wallG = new THREE.ExtrudeGeometry(wallS, { depth: 0.8, bevelEnabled: false, curveSegments: 40 });
  stoneT.repeat.set(1 / 4, 1 / 4);
  const wall = new THREE.Mesh(wallG, M(STONE, { map: stoneT, r: 0.88 })); wall.position.z = -0.8; wall.castShadow = wall.receiveShadow = true; scene.add(wall);
  for (const ax of ARCH) { const keyT = new THREE.Mesh(new THREE.TorusGeometry(AW / 2 + 0.12, 0.12, 8, 40, Math.PI), M('#e2d3b8', { r: 0.8 })); keyT.position.set(ax, AH, 0.02); keyT.castShadow = true; scene.add(keyT);
    for (const s of [-1, 1]) scene.add(box(0.36, AH, 0.24, M('#e2d3b8'), ax + s * (AW / 2 + 0.12), AH / 2, 0.02, 0.02)); }
  scene.add(box(38, 0.5, 0.5, M('#e0d0b4'), 0, 11.0, 0.15, 0.03), box(38, 0.35, 0.4, M('#e0d0b4'), 0, 0.18, 0.12, 0.02));   // cornice + skirting
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), new THREE.MeshBasicMaterial({ map: U.canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc3e6'); gr.addColorStop(0.55, '#d8e6ef'); gr.addColorStop(1, '#fbf1dc'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false }));
  sky.position.set(0, 12, -16); scene.add(sky);
  const plat = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), M('#cfc3ad', { r: 0.9 })); plat.rotation.x = -Math.PI / 2; plat.position.set(0, 0, -7.5); plat.receiveShadow = true; scene.add(plat);
  const coachT = U.canvasTex(2048, 256, (g, w, h) => { g.fillStyle = '#2d4f7c'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9dcc2'; g.fillRect(0, h * 0.62, w, h * 0.1);
    for (let x = 60; x < w - 60; x += 150) { g.fillStyle = '#1b2a3d'; U.rr(g, x, h * 0.2, 96, h * 0.32, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 8, h * 0.22, 30, h * 0.12); } });
  for (const [x0, len] of [[-21, 19.6], [-0.9, 19.6]]) { const c = box(len, 3.3, 3.0, [M('#2d4f7c'), M('#2d4f7c'), M('#9aa3ad'), M('#20252b'), new THREE.MeshStandardMaterial({ map: coachT, roughness: 0.6 }), M('#2d4f7c')], x0 + len / 2, 2.25, -6.4, 0); scene.add(c); }
  const floorT = U.canvasTex(1024, 1024, (g, w, h) => { const r = U.rng(5); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = (i + j) % 2; g.fillStyle = k ? '#e6d6bb' : '#d9c5a3'; g.fillRect(i * 256, j * 256, 256, 256);
      for (let q = 0; q < 220; q++) { g.fillStyle = `rgba(${120 + r() * 60},${95 + r() * 40},${60 + r() * 30},${r() * 0.07})`; g.fillRect(i * 256 + r() * 256, j * 256 + r() * 256, 3, 3); } }
    g.strokeStyle = 'rgba(90,70,45,0.45)'; g.lineWidth = 4; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 256); g.lineTo(w, k * 256); g.stroke(); } }, { repeat: [9, 7] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(38, 30), M('#ffffff', { map: floorT, r: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 14.2); floor.receiveShadow = true; scene.add(floor);
  // cast-iron columns, the roof truss, skylights
  const IRON = M('#36574a', { r: 0.55, m: 0.3 });
  for (const x of [-11.5, 11.5]) for (const z of [4.5, 12.5]) { scene.add(box(0.9, 0.5, 0.9, IRON, x, 0.25, z, 0.04)); const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 11.6, 24), IRON); col.position.set(x, 6.05, z); col.castShadow = col.receiveShadow = true; scene.add(col); scene.add(box(1.0, 0.4, 1.0, IRON, x, 11.9, z, 0.04)); }
  for (const z of [2.6, 8.5, 14.5]) { scene.add(box(38, 0.28, 0.22, IRON, 0, 12.4, z, 0.02)); for (let x = -18; x < 18; x += 2.4) { const d = box(2.7, 0.08, 0.08, IRON, x + 1.2, 12.9, z, 0); d.rotation.z = (Math.floor(x / 2.4) % 2 ? 1 : -1) * 0.36; scene.add(d); } scene.add(box(38, 0.18, 0.18, IRON, 0, 13.4, z, 0.02)); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), M('#e9dcc6', { r: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 13.6, 10); scene.add(ceil);
  for (const z of [5.5, 11.5]) { const sl = fx(new THREE.Mesh(new THREE.PlaneGeometry(30, 1.6), new THREE.MeshBasicMaterial({ color: '#fff8ea' }))); sl.rotation.x = Math.PI / 2; sl.position.set(0, 13.55, z); scene.add(sl); }
  // benches
  const WOODM = M('#9a6a3e', { r: 0.6 });
  for (const [x, z, ry] of [[-2.8, 7.6, 0], [2.8, 7.6, 0], [-7.2, 9.5, 0.5]]) { const bg = new THREE.Group(); bg.position.set(x, 0, z); bg.rotation.y = ry; scene.add(bg);
    for (let k = 0; k < 3; k++) bg.add(box(2.6, 0.06, 0.13, WOODM, 0, 0.46, -0.16 + k * 0.16, 0.01)); for (let k = 0; k < 2; k++) bg.add(box(2.6, 0.12, 0.05, WOODM, 0, 0.66 + k * 0.17, -0.27, 0.01));
    for (const s of [-1, 1]) { bg.add(box(0.06, 0.46, 0.5, IRON, s * 1.1, 0.23, 0, 0.01)); bg.add(box(0.06, 0.5, 0.05, IRON, s * 1.1, 0.7, -0.27, 0.01)); } }
  // the station clock above the board (10:47 and ticking: decor)
  const clock = new THREE.Group(); clock.position.set(0, 10.25, 0.1); scene.add(clock);
  const faceT = U.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill(); g.fillStyle = INK;
    for (let k = 0; k < 60; k++) { g.save(); g.translate(256, 256); g.rotate(k * Math.PI / 30); g.fillRect(-(k % 5 ? 2 : 6), -232, k % 5 ? 4 : 12, k % 5 ? 16 : 38); g.restore(); } });
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.78, 48), M('#ffffff', { map: faceT, r: 0.5, e: '#ffffff', ei: 0.15 })); face.material.emissiveMap = faceT; clock.add(face);
  const rimC = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 10, 48), IRON); clock.add(rimC); clock.add(box(0.16, 0.5, 0.16, IRON, 0, 1.0, -0.05, 0.02));
  const hand = (len, wd, col) => { const p = new THREE.Group(); const m = box(wd, len, 0.025, M(col, { r: 0.5 }), 0, len * 0.4, 0.03, 0.005); m.castShadow = false; p.add(m); clock.add(p); return p; };
  const hH = hand(0.42, 0.06, INK), hM = hand(0.62, 0.04, INK), hS = hand(0.66, 0.016, '#c23b32');
  // light: daylight from behind the wall through the arches, a soft fill from the concourse
  const hemi = new THREE.HemisphereLight('#fff4e2', '#b59c78', 0.95); scene.add(hemi);
  const SUN = new V3(-0.42, 0.72, -0.55).normalize();
  const sun = new THREE.DirectionalLight('#fff0d6', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  sun.target.position.set(0, 0, 6); sun.position.copy(sun.target.position).add(SUN.clone().multiplyScalar(60));
  const fill = new THREE.DirectionalLight('#ffe6c4', 0.75); fill.position.set(6, 9, 18); fill.target.position.set(0, 5, 0); scene.add(fill, fill.target);
  // god rays through the arches + dust in them
  const rayT = U.canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,205,0.0)'); gr.addColorStop(0.08, 'rgba(255,240,205,0.55)'); gr.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
  const RAYD = SUN.clone().negate();
  const rays = [];
  for (const ax of ARCH) for (let k = 0; k < 3; k++) { const m = fx(new THREE.Mesh(new THREE.PlaneGeometry(AW * (0.5 - k * 0.1), 15), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0.16 - k * 0.03, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })));
    const o = new V3(ax + (k - 1) * 0.9, 6.0, 0); m.position.copy(o).add(RAYD.clone().multiplyScalar(7.2)); m.quaternion.setFromUnitVectors(UP, RAYD.clone().negate()); m.rotateY(0.3 + k * 0.4); scene.add(m); rays.push(m); }
  const DUSTN = 260, dustG = new THREE.BufferGeometry(), dustP = new Float32Array(DUSTN * 3), dr = U.rng(23), dustB = [];
  for (let i = 0; i < DUSTN; i++) { const ax = ARCH[i % 2], s = 1 + dr() * 11; dustB.push([ax + (dr() - 0.5) * 2.6 + RAYD.x * s, 1.2 + dr() * 7.5 + RAYD.y * s * 0.2, Math.min(1.9, Math.max(0.5, RAYD.z * s * 0.4) + dr() * 1.0), dr() * 6.28, 0.2 + dr() * 0.5]); }
  dustG.setAttribute('position', new THREE.BufferAttribute(dustP, 3));
  const dotT = U.canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,248,230,1)'); gr.addColorStop(1, 'rgba(255,248,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const dust = fx(new THREE.Points(dustG, new THREE.PointsMaterial({ map: dotT, size: 0.032, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }))); scene.add(dust);

  // ---------- split-flap lines: one canvas per line, cells flip through a seeded drum ----------
  const KPX = 420, STEP = 0.042, STAG = 0.0105;
  const DRUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-,&/().+:';
  const steps = (a, b, seed) => { if (a === b) return [a]; const n = 2 + Math.floor(U.hash(seed) * 4), out = [a]; for (let k = 0; k < n; k++) out.push(DRUM[1 + Math.floor(U.hash(seed * 1.37 + k * 7.1) * 36)]); out.push(b); return out; };
  const capOf = (fs) => fs * 0.72;
  function half(g, ch, x, y, w, h, lower, sy, shade, fg, font) {
    const hm = y + h / 2, gap = Math.max(1.2, h * 0.022), hh = h / 2 - gap / 2, y0 = lower ? gap / 2 : -h / 2;
    g.save(); g.translate(0, hm); g.scale(1, Math.max(Math.abs(sy), 0.002));
    U.rr(g, x, -h / 2, w, h, w * 0.08); g.clip(); g.beginPath(); g.rect(x, y0, w, hh); g.clip();
    const gr = g.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, lower ? '#202126' : '#2c2d33'); gr.addColorStop(1, lower ? '#141519' : '#212227'); g.fillStyle = gr; g.fillRect(x, y0, w, hh);
    if (lower) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, y0, w, Math.max(1, h * 0.012)); }
    if (ch !== ' ') { const fs = h * 0.7; g.font = font.replace('{}', fs.toFixed(1)); g.fontStretch = 'condensed'; const tw = g.measureText(ch).width, sx = Math.min(1, w * 0.82 / Math.max(tw, 1));
      g.fillStyle = fg; g.save(); g.translate(x + w / 2, 0); g.scale(sx, 1); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(ch, 0, capOf(fs) / 2); g.restore(); }
    if (shade > 0.001) { g.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`; g.fillRect(x, y0, w, hh); }
    g.restore();
  }
  function cell(g, st, x, y, w, h, fg, font) {
    if (st.p < 0) { half(g, st.a, x, y, w, h, 0, 1, 0, fg, font); half(g, st.a, x, y, w, h, 1, 1, 0, fg, font); }
    else { half(g, st.b, x, y, w, h, 0, 1, 0, fg, font); half(g, st.a, x, y, w, h, 1, 1, 0, fg, font);
      if (st.p < 0.5) { const s = Math.cos(st.p * Math.PI); half(g, st.a, x, y, w, h, 0, s, (1 - s) * 0.6, fg, font); }
      else { const s = -Math.cos(st.p * Math.PI); half(g, st.b, x, y, w, h, 1, s, (1 - s) * 0.45, fg, font); } }
    g.fillStyle = '#0b0b0d'; for (const sx of [x + w * 0.04, x + w * 0.96]) { g.beginPath(); g.arc(sx, y + h / 2, Math.max(1, w * 0.035), 0, Math.PI * 2); g.fill(); }   // hinge pins
  }
  const LINES = [];
  // o: {n, pitch, cw, ch, lamp (m), fg(i, ch, s), font, sfxBig}
  function flapLine(id, o) {
    const lampW = o.lamp || 0, wM = lampW + o.n * o.pitch, hM = o.ch + 0.03, cw = Math.ceil(wM * KPX), chp = Math.ceil(hM * KPX);
    const tex = U.canvasTex(cw, chp, null); tex.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wM, hM), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.ei ?? 0.62 }));
    mesh.receiveShadow = true;
    const L = { id, o, mesh, tex, wM, hM, sched: [{ t: -99, s: ''.padEnd(o.n) }], hl: [], key: '' }; LINES.push(L); return L;
  }
  const norm = (s, n) => s.toUpperCase().padEnd(n).slice(0, n);
  const setLine = (L, t, s, quiet) => { s = norm(s, L.o.n); const prev = L.sched[L.sched.length - 1].s; if (prev === s) return; L.sched.push({ t, s });
    if (!quiet) { let n = 0; for (let i = 0; i < s.length; i++) if (s[i] !== prev[i]) n++; sfx(t, L.o.big ? 'clatB' : 'clat', { i: n, d: 0.12 + L.o.n * STAG + 0.18 }); } };
  const lineState = (L, t) => { let k = 0; while (k + 1 < L.sched.length && L.sched[k + 1].t <= t) k++; const cur = L.sched[k].s, prev = k ? L.sched[k - 1].s : cur, tc = L.sched[k].t, out = [];
    for (let i = 0; i < L.o.n; i++) { const a = prev[i], b = cur[i]; if (a === b || k === 0) { out.push({ a: b, p: -1 }); continue; }
      const seed = L.id.length * 31.7 + i * 3.11 + k * 17.3 + L.o.n, sq = steps(a, b, seed), st = tc + i * STAG + U.hash(seed + 0.5) * 0.03, j = Math.floor((t - st) / STEP);
      if (t < st) out.push({ a, p: -1 }); else if (j >= sq.length - 1) out.push({ a: b, p: -1 }); else out.push({ a: sq[j], b: sq[j + 1], p: (t - st - j * STEP) / STEP }); }
    return out; };
  const lampOn = (L, t) => L.hl.some(([a, b]) => t >= a && t < b);
  function drawLine(L, t) {
    const st = lineState(L, t), on = lampOn(L, t), ring = L.hl.some(([a, b]) => t >= a && t < Math.min(b, a + 1.1)), key = st.map((c) => c.p < 0 ? c.a : c.a + c.b + c.p.toFixed(2)).join('|') + on + ring;
    if (key === L.key) return; L.key = key;
    const cur = st.map((c) => (c.p < 0 ? c.a : c.b)).join('');
    U.redraw(L.tex, (g, w, h) => { g.fillStyle = '#101114'; g.fillRect(0, 0, w, h);
      const o = L.o, k = KPX, lx = (o.lamp || 0) * k, cy = 0.015 * k;
      if (o.lamp) { const r = 0.045 * k, x = lx * 0.5, y = h / 2; if (on) { const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.6); gr.addColorStop(0, 'rgba(255,196,90,0.95)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); }
        g.fillStyle = on ? '#ffc35c' : '#3b3428'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < o.n; i++) { const x = lx + i * o.pitch * k + (o.pitch - o.cw) * k / 2; cell(g, st[i], x, cy, o.cw * k, o.ch * k, o.fg ? o.fg(i, st[i].p < 0 ? st[i].a : st[i].b, cur) : FLAP, o.font || '700 {}px ArchivoF'); }
      if (ring && o.title) { g.strokeStyle = 'rgba(242,169,59,0.9)'; g.lineWidth = Math.max(2, 0.008 * k); U.rr(g, lx - 2, 1.5, o.title * o.pitch * k + 4, h - 3, 6); g.stroke(); }
    });
  }

  // ---------- the board ----------
  const BOARD = new THREE.Group(); scene.add(BOARD);
  const BW = 6.7, BH = 5.75, BCY = 6.1, BZ = 0.36;
  BOARD.add(box(BW, BH, 0.34, M('#1a1b1f', { r: 0.45, m: 0.35 }), 0, BCY, 0.17, 0.05));
  const BRASS = M('#b8924f', { r: 0.35, m: 0.75 });
  BOARD.add(box(BW + 0.12, 0.07, 0.08, BRASS, 0, BCY + BH / 2, 0.36, 0.02), box(BW + 0.12, 0.07, 0.08, BRASS, 0, BCY - BH / 2, 0.36, 0.02), box(0.07, BH, 0.08, BRASS, -BW / 2, BCY, 0.36, 0.02), box(0.07, BH, 0.08, BRASS, BW / 2, BCY, 0.36, 0.02));
  for (const s of [-1, 1]) BOARD.add(box(0.12, 1.4, 0.12, IRON, s * 2.6, BCY + BH / 2 + 0.7, 0.2, 0.02));
  const panelT = U.canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#121316'; g.fillRect(0, 0, w, h); const r = U.rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.025})`; g.fillRect(r() * w, r() * h, 2, 2); } });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.16, BH - 0.16), new THREE.MeshStandardMaterial({ map: panelT, roughness: 0.7 })); panel.position.set(0, BCY, 0.342); panel.receiveShadow = true; BOARD.add(panel);
  const TOP = BCY + BH / 2 - 0.12;                                         // inner top edge
  const headT = U.canvasTex(Math.round(6.3 * KPX), Math.round(0.42 * KPX), null), head = litPlane(headT, 6.3, 0.42, 0.7); head.position.set(0, TOP - 0.22, BZ - 0.006); BOARD.add(head);
  let headKey = '';
  const drawHead = (s) => { if (s === headKey) return; headKey = s; U.redraw(headT, (g, w, h) => { g.fillStyle = '#121316'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle';
    if (s === 'trek') { g.save(); g.beginPath(); g.arc(h * 0.5 + 10, h / 2, h * 0.4, 0, Math.PI * 2); g.clip(); g.drawImage(logo, 10 + h * 0.1, h * 0.1, h * 0.8, h * 0.8); g.restore();
      g.fillStyle = FLAP; g.font = '800 96px ArchivoF'; g.fillText('Tech pe Trek', h * 1.05 + 10, h / 2 + 4); g.fillStyle = AMBER; g.textAlign = 'right'; g.font = '800 78px ArchivoF'; g.fillText('follow for the next board', w - 30, h / 2 + 4); }
    else { g.fillStyle = FLAP; g.font = '800 100px ArchivoF'; g.fillText('OPEN ROLES', 26, h / 2 + 4); g.fillStyle = 'rgba(244,241,232,0.7)'; g.font = '700 70px ArchivoF'; g.textAlign = 'right'; g.fillText('SARVAM AI  ·  sarvam.ai/careers', w - 26, h / 2 + 4); }
    g.fillStyle = 'rgba(184,146,79,0.8)'; g.fillRect(0, h - 5, w, 5); }); };
  drawHead('open');
  const digitAmber = (i, ch) => (/[0-9]/.test(ch) ? AMBER : FLAP);
  const bigN = (n, name) => String(n).padStart(2) + ' ' + name;          // the count sits left, like a platform number
  const BIG = { n: 17, pitch: 6.0 / 17, cw: 0.33, ch: 0.54, fg: digitAmber, big: 1, ei: 0.66 };
  const big1 = flapLine('big1', BIG), big2 = flapLine('big2', BIG);
  big1.mesh.position.set(0, TOP - 0.76, BZ); big2.mesh.position.set(0, TOP - 1.38, BZ); BOARD.add(big1.mesh, big2.mesh);
  BOARD.add(box(6.2, 0.025, 0.02, BRASS, 0, TOP - 1.75, BZ, 0));
  const ROWN = 11, ROWP = 0.305, ROW = { n: 35, pitch: 0.1726, cw: 0.155, ch: 0.262, lamp: 0.2, title: 31, fg: (i, ch, s) => (i >= 32 ? (/[0-9]/.test(ch) ? AMBER : CITYC) : FLAP), ei: 0.62 };
  const rows = Array.from({ length: ROWN }, (_, k) => { const L = flapLine('row' + k, ROW); L.mesh.position.set(-0.02, TOP - 2.0 - k * ROWP, BZ); BOARD.add(L.mesh); return L; });
  const ROWX0 = -0.02 - (ROW.lamp + ROW.n * ROW.pitch) / 2, cellX = (i) => ROWX0 + ROW.lamp + (i + 0.5) * ROW.pitch, rowY = (k) => TOP - 2.0 - k * ROWP;
  const wrap = (title) => { const words = title.toUpperCase().split(' '), out = []; let cur = '';
    for (const wd of words) { const tr = cur ? cur + ' ' + wd : wd; if (tr.length > (out.length ? 29 : 31) && cur) { out.push(cur); cur = wd; } else cur = tr; }
    out.push(cur); if (out.length > 2) console.error('title needs 3 lines', title); return out.map((s, i) => (i ? '  ' + s : s)); };
  const rowStr = (title, city) => title.padEnd(31).slice(0, 31) + ' ' + city.padStart(3);
  const ROLE_ROWS = {};                                                    // page id -> title -> row indices
  function page(id, t, list, opts = {}) {                                  // fill the 11 rows from a role list (wrapped titles), cascade top to bottom
    const lines = [], idx = {};
    for (const [title, city] of list) { const w = opts.flat ? [title.toUpperCase()] : wrap(title); idx[title] = []; w.forEach((s, j) => { idx[title].push(lines.length); lines.push(rowStr(s, j === 0 ? city : '')); }); }
    if (lines.length > ROWN) console.error('page too long', id, lines.length);
    let n = 0; rows.forEach((L, k) => { const s = lines[k] || ''; const prev = L.sched[L.sched.length - 1].s; const ns = norm(s, ROW.n); for (let i = 0; i < ns.length; i++) if (ns[i] !== prev[i]) n++; setLine(L, t + k * (opts.cas ?? 0.05), s, true); });
    if (n) sfx(t, 'clatP', { i: n, d: 0.4 + ROWN * (opts.cas ?? 0.05) });
    ROLE_ROWS[id] = idx; return idx;
  }
  const lamp = (idx, title, t0, t1) => { for (const k of idx[title]) rows[k].hl.push([t0, t1]); };
  const LAMPS = [], lampAt = (idx, titles, t0, t1) => { titles.forEach((ti, j) => lamp(idx, ti, t0 + j * 0.06, t1)); LAMPS.push(t0); };

  // ---------- the counter: two real 3D flap digits + a flap label, hanging beside the board ----------
  const CNT = new THREE.Group(); CNT.position.set(-5.05, 5.55, 2.6); CNT.rotation.y = 0.38; scene.add(CNT);
  const CMAT = M('#22302a', { r: 0.5, m: 0.4 });
  CNT.add(box(2.42, 2.62, 0.42, CMAT, 0, 0, -0.08, 0.06)); CNT.add(box(2.5, 0.06, 0.06, BRASS, 0, 1.31, 0.14, 0.02), box(2.5, 0.06, 0.06, BRASS, 0, -1.31, 0.14, 0.02));
  for (const s of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5.9, 10), IRON); rod.position.set(s * 0.9, 1.31 + 2.95, -0.08); rod.castShadow = true; CNT.add(rod); }
  const DW = 0.86, DH = 1.38, DPX = 420;
  const DD = ' 0123456789';
  const halfTex = (ch, lower) => U.canvasTex(DPX, Math.round(DPX * DH / DW / 2), (g, w, h) => { g.fillStyle = '#101114'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(0, lower ? -h : 0); half(g, ch, 0, 0, w, h * 2, lower, 1, 0, AMBER, '800 {}px ArchivoF'); g.restore(); });
  const HT = {}; for (const c of DD) HT[c] = [halfTex(c, 0), halfTex(c, 1)];
  const dmat = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.55 });
  const digits = [-0.5, 0.5].map((x) => { const g = new THREE.Group(); g.position.set(x, 0.24, 0.2); CNT.add(g);
    g.add(box(DW + 0.08, DH + 0.08, 0.06, M('#0c0d0f', { r: 0.7 }), 0, 0, -0.05, 0.02));
    const top = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH / 2), dmat(HT[' '][0])); top.position.set(0, DH / 4, -0.012);
    const bot = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH / 2), dmat(HT[' '][1])); bot.position.set(0, -DH / 4, -0.012);
    const piv = new THREE.Group(); const fr = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH / 2), dmat(HT[' '][0])); fr.position.set(0, DH / 4, 0.004);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH / 2), dmat(HT[' '][1])); bk.position.set(0, DH / 4, -0.004); bk.rotation.x = Math.PI; piv.add(fr, bk);
    for (const m of [top, bot, fr, bk]) { m.castShadow = false; m.receiveShadow = true; }
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, DW + 0.06, 8), BRASS); pin.rotation.z = Math.PI / 2; g.add(top, bot, piv, pin); return { g, top, bot, piv, fr, bk }; });
  const clab = flapLine('clab', { n: 14, pitch: 0.155, cw: 0.138, ch: 0.24, ei: 0.62 }); clab.mesh.position.set(0, -0.92, 0.15); CNT.add(clab.mesh);
  const FD = 0.055;
  const CV = [];                                                           // [land time, value, label]
  const cDig = (v) => { const s = v < 10 ? ' ' + v : String(v); return [s[0], s[1]]; };
  const cPath = (a, b) => { if (a === b) return [a]; const out = [a]; let i = DD.indexOf(a); while (DD[i] !== b) { i = (i + 1) % DD.length; out.push(DD[i]); } return out; };
  const counterAt = (t) => { let k = -1; while (k + 1 < CV.length && CV[k + 1].t0 <= t) k++; return k; };
  function counter(tl, v, label) { const prev = CV.length ? CV[CV.length - 1].v : null, pd = prev === null ? [' ', ' '] : cDig(prev), nd = cDig(v);
    const paths = [0, 1].map((d) => cPath(pd[d], nd[d])), t0 = tl - (Math.max(paths[0].length, paths[1].length) - 1) * FD;
    CV.push({ tl, v, t0: Math.min(t0, tl - 0.12), paths, starts: paths.map((p) => tl - (p.length - 1) * FD) });
    paths.forEach((p, d) => { for (let j = 1; j < p.length; j++) sfx(tl - (p.length - 1) * FD + (j - 1) * FD + FD * 0.85, 'flip', { i: d }); });
    setLine(clab, Math.min(t0, tl - 0.12) - 0.05, label); }
  function drawCounter(t) {
    const k = counterAt(t);
    digits.forEach((D, d) => { let a = ' ', b = ' ', p = -1;
      if (k >= 0) { const c = CV[k], path = c.paths[d], st = c.starts[d], j = Math.floor((t - st) / FD);
        if (t < st) a = path[0]; else if (j >= path.length - 1) a = path[path.length - 1]; else { a = path[j]; b = path[j + 1]; p = (t - st - j * FD) / FD; } }
      const set = (m, tex) => { if (m.material.map !== tex) { m.material.map = tex; m.material.emissiveMap = tex; m.material.needsUpdate = true; } };
      if (p < 0) { set(D.top, HT[a][0]); set(D.bot, HT[a][1]); D.piv.visible = false; }
      else { set(D.top, HT[b][0]); set(D.bot, HT[a][1]); set(D.fr, HT[a][0]); set(D.bk, HT[b][1]); D.piv.visible = true; const e = Math.min(1, Math.pow(p / 0.88, 1.7)); D.piv.rotation.x = Math.PI * e - (p > 0.88 ? 0.05 * Math.sin((p - 0.88) / 0.12 * Math.PI) : 0); } });
  }

  // ---------- the enquiry kiosk: the real page captures on its screen ----------
  const KIO = new THREE.Group(); KIO.position.set(4.55, 0, 3.15); KIO.rotation.y = -0.42; scene.add(KIO);
  const KM = M('#e9e1d2', { r: 0.6 }), KD = M('#1d2126', { r: 0.5, m: 0.3 });
  KIO.add(box(1.0, 0.12, 0.7, KD, 0, 0.06, 0, 0.03), box(0.36, 1.0, 0.32, KM, 0, 0.6, 0, 0.04), box(1.48, 3.06, 0.22, KD, 0, 2.6, 0, 0.06));
  const SW = 1.24, SHh = SW * 932 / 430, SCY = 2.67;
  const SPX = 860, SPY = Math.round(SPX * 932 / 430), scrT = U.canvasTex(SPX, SPY, null);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: scrT, color: '#e8e8e8', toneMapped: false })); screen.position.set(0, SCY, 0.112); KIO.add(screen);
  const glass = fx(new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: U.canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false })));
  glass.position.set(0, SCY, 0.114); KIO.add(glass);
  const signT = U.canvasTex(1024, 300, (g, w, h) => { g.fillStyle = '#1f4e8c'; U.rr(g, 4, 4, w - 8, h - 8, 26); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px ArchivoF'; g.fillText('ENQUIRY', w / 2, h / 2 + 8); });
  const sign = litPlane(signT, 1.48, 0.43, 0.5); sign.position.set(0, 4.8, 0.02); KIO.add(sign); KIO.add(box(1.5, 0.45, 0.06, M('#16375f'), 0, 4.8, -0.03, 0.02), box(0.08, 0.7, 0.08, KD, 0, 4.4, 0, 0.01));
  const kdate = flapLine('kdate', { n: 16, pitch: 0.074, cw: 0.066, ch: 0.115, fg: digitAmber, ei: 0.66 }); kdate.mesh.position.set(0, 1.205, 0.112); KIO.add(kdate.mesh);
  // (v2: no post slip: the user asked that the post's owner is not named; the proof is Sarvam's own page)
  // screen content: the careers page and the posting, real viewport captures; scroll = the next capture slides in by its real scroll delta
  const HDR = { careers: 84, ashby: 130 };
  const scrPage = (id) => (id.startsWith('posting') ? 'ashby' : 'careers');
  const SCR = [];                                                          // [t, shot id]
  const scrAt = (t) => { let k = 0; while (k + 1 < SCR.length && SCR[k + 1].t <= t) k++; return k; };
  const RINGS = [];                                                        // {id, box, t0, t1, kind}
  let scrKey = '';
  function drawScreen(t) {
    const k = scrAt(t), cur = SCR[k], prev = k ? SCR[k - 1] : cur, u = k ? eIO(lin(t, cur.t, cur.t + cur.d)) : 1;
    const rs = RINGS.filter((r) => r.id === cur.id && t >= r.t0 && t < r.t1).map((r) => [r, clamp((t - r.t0) / 0.4)]);
    const tap = cur.tap && t >= cur.tap.t && t < cur.tap.t + 0.5 ? (t - cur.tap.t) / 0.5 : -1;
    const key = [k, u.toFixed(3), rs.map(([r, p]) => r.t0 + p.toFixed(2)).join(','), tap.toFixed(2)].join('|');
    if (key === scrKey) return; scrKey = key;
    U.redraw(scrT, (g, w, h) => { const S = w / 430; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      const draw = (id, yOff, xOff = 0) => { const im = IMG[id], hd = HDR[scrPage(id)]; g.save(); g.beginPath(); g.rect(0, hd * S, w, h - hd * S); g.clip();
        g.drawImage(im, 0, hd * 3, im.width, im.height - hd * 3, xOff * S, (hd + yOff) * S, w, (932 - hd) * S); g.restore(); };
      if (u < 1 && cur.mode === 'scroll') { const d0 = SHOT[cur.id].scrollY - SHOT[prev.id].scrollY, vis = 932 - HDR[scrPage(cur.id)], dy = Math.sign(d0) * Math.min(Math.abs(d0), vis); draw(prev.id, -dy * u); draw(cur.id, dy * (1 - u)); }
      else if (u < 1 && cur.mode === 'push') { draw(prev.id, 0, -430 * u * 0.3); g.fillStyle = `rgba(255,255,255,${(u * 0.9).toFixed(3)})`; g.fillRect(0, 0, w, h); g.save(); g.globalAlpha = u; draw(cur.id, 0, 430 * (1 - u) * 0.5); g.restore(); }
      else draw(cur.id, 0);
      const hid = u < 0.5 && cur.mode === 'push' ? prev.id : cur.id, im = IMG[hid], hd = HDR[scrPage(hid)]; g.drawImage(im, 0, 0, im.width, hd * 3, 0, 0, w, hd * S);
      for (const [r, p] of rs) { const b = r.box, pad = 6, x = (b.x - pad) * S, y = (b.y - pad) * S, bw = (b.w + pad * 2) * S, bh = (b.h + pad * 2) * S;
        if (r.kind === 'hl') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f7c766'; U.rr(g, (b.x - 4) * S, (b.y + 1) * S, Math.max(1, (b.w + 8) * eOut(p)) * S, (b.h - 1) * S, 5 * S); g.fill(); g.restore(); continue; }
        if (r.kind === 'under') { g.strokeStyle = AMBER; g.lineWidth = 3.5 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x * S, (b.y + b.h + 3) * S); g.lineTo((b.x + b.w * eOut(p)) * S, (b.y + b.h + 3) * S); g.stroke(); continue; }
        g.fillStyle = `rgba(242,169,59,${(0.16 * p).toFixed(3)})`; U.rr(g, x, y, bw, bh, 14); g.fill();
        const per = 2 * (bw + bh); g.setLineDash([per * eOut(p), per]); g.strokeStyle = AMBER; g.lineWidth = 6; U.rr(g, x, y, bw, bh, 14); g.stroke(); g.setLineDash([]); }
      if (tap >= 0) { const b = cur.tap.box, x = (b.x + b.w * 0.5) * S, y = (b.y + b.h * 0.5) * S; g.fillStyle = `rgba(43,42,40,${(0.25 * (1 - tap)).toFixed(3)})`; g.beginPath(); g.arc(x, y, (18 + 70 * eOut(tap)) * S / 2, 0, Math.PI * 2); g.fill(); }
    });
  }
  const scrUV = (b) => [(b.x + b.w / 2) / 430 - 0.5, 0.5 - (b.y + b.h / 2) / 932];

  // ---------- the timeline of the picture (all from Liam's word beats) ----------
  const C1 = B.h_khule - 0.1, CA = B.h_sarvam - 0.08, C2 = B.source - 0.1, CB = B.reveal - 0.1, CC = B.r_22 - 0.42, C3 = B.eng - 0.12, C4 = B.infra - 0.1, C5 = B.beyond - 0.1, C6 = B.cities - 0.15, C7 = B.c_ft - 0.4, C8 = B.cta - 0.08;
  const CUTS = [C1, CA, C2, CB, CC, C3, C4, C5, C6, C7, C8];
  const STORM = ALL.filter(([ti]) => ti.length <= 31);
  // 1 · hook (the user's intro): every role clatters on frame 0, the counter slams 47 on "saintalees", the board names Sarvam
  let ix = page('hookS', -0.3, STORM.slice(13, 24), { cas: 0.13 });
  setLine(big1, -0.18, 'NOW HIRING'); setLine(big2, B.h_ai - 0.25, 'AI COMPANY');
  counter(B.h_47, 47, 'OPEN ROLES');
  page('hookS2', CA - 0.3, STORM.slice(24, 35), { cas: 0.05 }); setLine(big1, CA - 0.2, 'SARVAM AI'); setLine(big2, B.h_apni - 0.3, 'AI FOR INDIA');
  // 2 · source: the enquiry kiosk chimes and shows the real careers page: Sarvam's own line, then "47 Open Positions"
  sfx(C2 + 0.02, 'chime');
  SCR.push({ t: -99, id: 'hero', d: 0 }, { t: B.s_careers - 0.08, id: 'count', d: 0.5, mode: 'scroll' });
  RINGS.push({ id: 'hero', box: boxOf('hero', 'hero'), t0: B.s_dekho, t1: B.s_careers, kind: 'under' }, { id: 'count', box: boxOf('count', 'count'), t0: B.s_47 - 0.05, t1: CB + 0.5 });
  sfx(B.s_dekho, 'pen'); sfx(B.s_careers - 0.08, 'scroll'); sfx(B.s_47 - 0.05, 'ring');
  setLine(kdate, B.s_7 - 0.3, 'AS OF 7 DEC 2026');
  // 3 · reveal: the coders' rows, then MOTION DESIGNER and TECHNICAL WRITER land on the big lines; the counter lands 22
  ix = page('hookA', CB - 0.25, HOOK_A, { cas: 0.05 }); setLine(big1, CB - 0.2, 'BACKEND ENGINEER'); setLine(big2, CB + 0.05, 'ML OPS ENGINEER');
  setLine(big1, B.r_motion - 0.24, 'MOTION DESIGNER'); sfx(B.r_motion, 'md');
  ix = page('hookB', B.r_motion - 0.05, HOOK_B, { cas: 0.045 });
  setLine(big2, B.r_technical - 0.2, 'TECHNICAL WRITER'); lampAt(ix, ['Technical Writer'], B.r_technical + 0.05, CC + 0.5);
  counter(B.r_22, 22, 'OUTSIDE ENG.');
  // 4 · engineering: 14, the spoken roles light their lamps
  setLine(big1, B.e_14 - 0.32, bigN(14, 'ENGINEERING')); setLine(big2, B.eng - 0.02, 'AS OF 7 DEC 2026'); counter(B.e_14, 14, 'ENGINEERING');
  ix = page('engA', B.eng - 0.17, ENG_A);
  lampAt(ix, ['Backend Engineer - API Team'], B.e_backend, B.e_data - 0.45); lampAt(ix, ['Frontend Engineer, Chanakya'], B.e_frontend, B.e_data - 0.45);
  lampAt(ix, ['SDE2 - API Platform', 'Software Engineer - Model API Platform', 'Staff Engineer, API Platform'], B.e_api, B.e_data - 0.45); lampAt(ix, ['ML Ops Engineer, Chanakya'], B.e_ml, B.e_data - 0.45);
  ix = page('engB', B.e_data - 0.45, ENG_B);
  lampAt(ix, ['Data Scientist - Evaluations, Chanakya', 'Embedded Data Scientist, Chanakya'], B.e_data, C4); lampAt(ix, ['Staff Engineer - Systems Engineering', 'Staff Engineer - Telephony', 'Staff Engineer, Product Infrastructure'], B.e_staff, C4);
  // 5 · infrastructure, then security
  ix = page('infra', C4 - 0.03, INFRA); setLine(big1, B.i_5 - 0.32, bigN(5, 'INFRASTRUCTURE')); counter(B.i_5, 5, 'INFRASTRUCTURE');
  lampAt(ix, ['Performance Engineer, Inference'], B.i_inference, B.i_security - 0.35); lampAt(ix, ['Performance Engineer, Kernels'], B.i_kernels, B.i_security - 0.35);
  ix = page('sec', B.i_security - 0.35, SEC); setLine(big1, B.i_5b - 0.32, bigN(5, 'SECURITY ENG.')); counter(B.i_5b, 5, 'SECURITY ENG.');
  lampAt(ix, ['SDE3, Infrastructure Security Engineer (DevSecOps)'], B.i_devsecops, C5 + 0.4); lampAt(ix, ['SDE3, GRC'], B.i_grc, C5 + 0.4);
  // 6 · the 22 outside engineering: the counter, then a pan to the board, department by department
  counter(B.b_22, 22, 'OUTSIDE ENG.'); setLine(big1, B.b_22 - 0.32, bigN(22, 'OUTSIDE ENG.'));
  const DPAGE = [[B.b_7, 7, 'MARKETING', MKT, ['Motion Designer', 'Technical Writer']], [B.b_6, 6, 'SALES/GTM', SALES, []], [B.b_3, 3, 'PARTNERSHIP', PART, []],
    [B.b_2, 2, 'PRODUCT', PROD, ['Product Designer']], [B.b_4, 4, 'BUSINESS + HR', BIZHR, []]];
  DPAGE.forEach(([tl, nn, name, list, hl], j) => { setLine(big1, tl - 0.32, bigN(nn, name)); const id = 'beyond' + j, ii = page(id, tl - 0.62, list, { cas: 0.035 }); const nxt = j + 1 < DPAGE.length ? DPAGE[j + 1][0] - 0.62 : C6;
    if (hl.length) lampAt(ii, hl, tl + 0.05, nxt); counter(tl, nn, name); });
  // 7 · cities on the counter, then full-time / on-site on the real page
  counter(B.c_35, 35, 'BENGALURU'); counter(B.c_9, 9, 'DELHI'); counter(B.c_3, 3, 'MUMBAI');
  const mdBox = boxOf('role:Motion Designer', 'text', 'Motion Designer'), metaBox = (txt) => SHOT['role:Motion Designer'].boxes.find((b) => b.kind === 'meta' && b.text === txt && Math.abs(b.y - (mdBox.y + 29)) < 8);
  SCR.push({ t: C7 - 0.02, id: 'role:Motion Designer', d: 0.001, mode: 'cut' });
  RINGS.push({ id: 'role:Motion Designer', box: metaBox('Full Time'), t0: B.c_ft, t1: B.tip + 0.2 }, { id: 'role:Motion Designer', box: metaBox('On-Site'), t0: B.c_os, t1: B.tip + 0.2 });
  sfx(B.c_ft, 'ring', { i: 1 }); sfx(B.c_os, 'ring', { i: 2 }); sfx(B.c_remote, 'nope');
  // 8 · tip: tap the Motion Designer row, the posting opens, scroll to what it asks for
  SCR[SCR.length - 1].tap = { t: B.tip + 0.02, box: mdBox }; sfx(B.tip + 0.02, 'tap');
  SCR.push({ t: B.tip + 0.12, id: 'posting:motion:top', d: 0.24, mode: 'push' }); sfx(B.tip + 0.12, 'page');
  SCR.push({ t: B.t_likha - 0.35, id: 'posting:motion:req', d: 0.5, mode: 'scroll' }); sfx(B.t_likha - 0.35, 'scroll', { i: 1 });
  RINGS.push({ id: 'posting:motion:req', box: boxOf('posting:motion:req', 'quote'), t0: B.t_kam - 0.05, t1: 99 }, { id: 'posting:motion:req', box: boxOf('posting:motion:req', 'reel'), t0: B.t_reel - 0.08, t1: 99, kind: 'under' },
    ...(() => { const eb = boxOf('posting:motion:req', 'easing'), L = eb.lines;   // a highlighter per wrapped line: "We will notice" on "We", "your easing curves." on "easing"
      if (!L) return [{ id: 'posting:motion:req', box: eb, t0: B.t_we - 0.05, t1: 99 }];
      sfx(B.t_we - 0.05, 'pen', { i: 1 }); sfx(B.t_easing - 0.05, 'pen', { i: 2 });
      return [{ id: 'posting:motion:req', box: L[0], t0: B.t_we - 0.05, t1: 99, kind: 'hl' }, { id: 'posting:motion:req', box: L[1], t0: B.t_easing - 0.05, t1: 99, kind: 'hl' }]; })());
  sfx(B.t_kam - 0.05, 'ring', { i: 3 }); sfx(B.t_reel - 0.08, 'pen'); sfx(B.t_we - 0.05, 'ring', { i: 4 });
  // 9 · CTA: every role storms past, then the board says what to do
  for (let r = 0; r < 4; r++) page('storm' + r, C8 - 0.05 + r * 0.62, Array.from({ length: 11 }, (_, j) => STORM[(r * 11 + j) % STORM.length]), { cas: 0.03 });
  setLine(big1, C8 - 0.05, bigN(47, 'ALL ROLES')); setLine(big2, C8 + 0.1, 'LIST + LINKS'); counter(B.k_47, 47, 'ALL ROLES');
  page('depts', B.k_comment - 0.45, DEPTS.map(([d, n]) => [d, n]), { flat: true, cas: 0.03 });
  setLine(big1, B.k_comment - 0.12, 'COMMENT SARVAM'); setLine(big2, B.k_dm - 0.25, 'LINK IN YOUR DM'); setLine(big2, B.k_tech - 0.32, 'TECH PE TREK');
  sfx(B.k_comment + 0.3, 'chime', { i: 1 });

  // ---------- captions + credits (DOM) ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.095)}px;text-align:center;pointer-events:none;font-family:ArchivoF,sans-serif;font-weight:800;font-size:${Math.round(H * 0.037)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const captions = (t) => { let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(26,27,31,0.92)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#1a1b1f' : w.key ? '#ffd58a' : '#fff'; sp.style.background = on ? AMBER : 'rgba(26,27,31,0.92)'; }); };
  const credBox = document.createElement('div'); credBox.style.cssText = `position:absolute;left:${Math.round(W * 0.05)}px;top:${Math.round(H * 0.79)}px;max-width:${Math.round(W * 0.74)}px;pointer-events:none;font-family:ArchivoF,sans-serif;font-weight:600;font-size:${Math.round(H * 0.0132)}px;line-height:1.35;color:#2b2a28;background:rgba(246,240,228,0.86);padding:0.28em 0.6em;border-radius:0.5em`; stage.appendChild(credBox);
  const NA = 'Tech pe Trek is not affiliated with Sarvam AI';
  const CREDS = [[0, C2, 'roles: sarvam.ai/careers, as of 7 Dec 2026 · ' + NA], [C2, CB, 'sarvam.ai/careers, captured 7 Dec 2026 · ' + NA],
    [CB, C6, 'titles verbatim from sarvam.ai/careers, as of 7 Dec 2026 · ' + NA], [C6, B.tip + 0.12, 'main city per role, sarvam.ai/careers, 7 Dec 2026 (7 roles also list a second city)'],
    [B.tip + 0.12, C8, 'Motion Designer posting, jobs.ashbyhq.com/sarvam, 7 Dec 2026'], [C8, B.k_comment - 0.1, 'sarvam.ai/careers · as of 7 Dec 2026 · ' + NA]];
  let credKey = ''; const credits = (t) => { let c = null; for (const x of CREDS) if (t >= x[0] && t < x[1]) c = x; const k = c ? c[2] : ''; if (k !== credKey) { credBox.textContent = k; credBox.style.display = k ? 'block' : 'none'; credKey = k; } };

  // ---------- camera ----------
  const frame = (p, n, h) => { const d = h / 2 / VF, dir = n.clone().normalize(); return { p: p.clone().add(dir.multiplyScalar(d)), l: p.clone(), fov: 50 }; };
  const bd = (x, y, h, nx = 0, ny = 0) => () => frame(new V3(x, y, BZ), new V3(nx, ny, 1), h);
  const cn = (x, y, h, side = 0, ny = 0) => () => { CNT.updateWorldMatrix(true, false); const p = CNT.localToWorld(new V3(x, y, 0.15)), n = new V3(Math.sin(0.38 + side), ny, Math.cos(0.38 + side)); return frame(p, n, h); };
  const sc = (u, v, h, side = 0) => () => { KIO.updateWorldMatrix(true, true); const p = screen.localToWorld(new V3(u * SW, v * SHh, 0)), n = new V3(Math.sin(-0.42 + side), 0.02, Math.cos(-0.42 + side)); return frame(p, n, h); };
  const uv = (id, kind) => scrUV(boxOf(id, kind));
  const [cu, cv] = uv('count', 'count'), [mu, mv] = scrUV(mdBox), [qu, qv] = uv('posting:motion:req', 'quote'), [eu, ev] = uv('posting:motion:req', 'easing'), [ru, rv] = uv('posting:motion:req', 'reel');
  const KEYS = [
    [0, bd(-1.3, TOP - 1.9, 5.8, 0.36, -0.2)], [B.h_ai, bd(-1.5, TOP - 2.1, 5.2, 0.28, -0.15)], [C1, bd(-1.55, TOP - 2.2, 5.0, 0.26, -0.14)],
    [C1 + J, cn(0, 0.05, 4.7, 0.06)], [B.h_47 + 0.3, cn(0, 0.08, 4.25, 0.03)], [CA, cn(0, 0.09, 4.1, 0.02)],
    [CA + J, bd(-0.12, TOP - 2.3, 11.0, 0.05, -0.03)], [B.h_apni, bd(-0.12, TOP - 2.35, 10.6, 0.04, -0.02)], [C2, bd(-0.12, TOP - 2.4, 10.4, 0.03, -0.02)],
    [C2 + J, sc(0, 0.18, 2.75, 0.06)], [B.s_careers, sc(0, 0.16, 2.55, 0.04)], [B.s_47 - 0.35, sc(cu * 0.6, cv * 0.8, 2.0, 0.02)], [CB, sc(cu * 0.6, cv * 0.8, 1.85, 0.02)],
    [CB + J, bd(-1.3, TOP - 1.95, 5.6, 0.3, -0.16)], [B.r_coders, bd(-1.45, TOP - 2.15, 5.2, 0.24, -0.12)],
    [B.r_motion - 0.12, bd(-0.12, TOP - 2.3, 11.0, 0.05, -0.03)], [B.r_technical, bd(-0.12, TOP - 2.35, 10.8, 0.04, -0.02)], [CC, bd(-0.12, TOP - 2.4, 10.6, 0.03, -0.02)],
    [CC + J, cn(0, 0.05, 4.6, 0.04)], [B.r_22 + 0.25, cn(0, 0.1, 4.15, 0.0)], [B.r_eng, cn(0.25, 0.2, 5.0, -0.12)], [C3, cn(0.4, 0.25, 5.8, -0.18)],
    [C3 + J, bd(-0.12, TOP - 2.4, 10.9, 0.06, -0.03)], [B.e_14 + 0.35, bd(-0.3, TOP - 2.5, 10.2, 0.06, -0.03)], [B.e_backend - 0.15, bd(-1.25, TOP - 2.9, 7.0, 0.08, -0.03)], [B.e_ml, bd(-1.2, rowY(5), 6.8, 0.06, -0.03)],
    [B.e_data - 0.45, bd(-1.25, TOP - 2.8, 7.2, 0.06, -0.03)], [B.e_staff, bd(-1.2, rowY(6), 6.9, 0.05, -0.03)], [C4, bd(-1.2, rowY(6) - 0.05, 6.8, 0.05, -0.03)],
    [C4 + J, cn(0, 0.08, 4.4, -0.03)], [B.i_5 + 0.3, cn(0, 0.1, 4.15, -0.01)], [B.i_inference - 0.45, cn(0.05, 0.1, 4.1, 0.0)], [B.i_inference + 0.1, bd(-1.1, TOP - 2.75, 7.2, -0.26, -0.08)],
    [B.i_security - 0.3, bd(-0.3, TOP - 2.5, 9.8, -0.24, -0.08)], [B.i_5b + 0.35, bd(-0.4, TOP - 2.55, 9.4, -0.22, -0.07)], [B.i_devsecops - 0.1, bd(-1.05, rowY(4), 6.9, -0.2, -0.07)],
    [B.i_grc, bd(-1.05, rowY(3), 6.8, -0.2, -0.07)], [C5, bd(-1.05, rowY(3), 6.7, -0.2, -0.07)],
    [C5 + J, cn(0, 0.08, 4.4, 0.04)], [B.b_22 + 0.25, cn(0, 0.1, 4.15, 0.02)], [Math.max(B.b_22 + 0.3, B.b_mkt - 0.5), cn(0.05, 0.1, 4.1, 0.0)],
    [B.b_mkt + 0.15, bd(-0.45, TOP - 2.6, 10.0, 0.05, -0.02)], [B.b_sales, bd(-0.45, TOP - 2.55, 9.7, 0.04, -0.02)], [B.b_prod, bd(-0.45, TOP - 2.5, 9.5, 0.03, -0.02)], [C6, bd(-0.45, TOP - 2.5, 9.4, 0.03, -0.02)],
    [C6 + J, cn(0, 0.06, 4.5, -0.04)], [B.c_35 + 0.1, cn(0, 0.08, 4.15, -0.02)], [B.c_9 + 0.1, cn(0, 0.08, 4.05, 0)], [B.c_3 + 0.1, cn(0, 0.08, 3.95, 0.02)], [C7, cn(0, 0.08, 3.9, 0.02)],
    [C7 + J, sc(mu * 0.4, mv - 0.03, 2.1, 0.05)], [B.c_os + 0.3, sc(mu * 0.4, mv - 0.03, 1.85, 0.04)], [B.tip - 0.05, sc(mu * 0.4, mv - 0.02, 1.9, 0.03)], [B.tip + 0.55, sc(0, 0.02, 3.35, 0.03)],
    [B.t_posting + 0.6, sc(0, 0.02, 3.25, 0.02)], [B.t_kam - 0.1, sc(qu * 0.5, qv, 1.75, 0.02)], [B.t_reel + 0.1, sc(ru * 0.4, (qv + rv) / 2, 1.7, 0.02)], [B.t_we - 0.2, sc(eu * 0.5, ev, 1.75, 0.01)], [C8, sc(eu * 0.5, ev, 1.65, 0.01)],
    [C8 + J, bd(0, TOP - 2.45, 11.8, 0, -0.02)], [B.k_comment - 0.1, bd(0, TOP - 2.4, 11.5, 0, -0.02)], [B.k_follow, bd(0, TOP - 2.35, 11.3, 0, -0.02)], [DUR + 1, bd(0, TOP - 2.3, 11.1, 0, -0.02)],
  ].map(([t, f]) => ({ t, f }));
  KEYS.forEach((k, i) => { if (i && k.t < KEYS[i - 1].t) console.error('camera key out of order', i, KEYS[i - 1].t, k.t); });
  KEYS.sort((a, b) => a.t - b.t);
  window.EVENTS = { cuts: CUTS, sfx: SFX.sort((a, b) => a.t - b.t), beats: B };
  const camAt = (t) => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++; const a = KEYS[i], b = KEYS[i + 1], A = a.f(t), Bk = b.f(t), u = b.t - a.t < 0.01 ? 1 : eIO(lin(t, a.t, b.t));
    return { p: A.p.clone().lerp(Bk.p, u), l: A.l.clone().lerp(Bk.l, u), fov: mix(A.fov, Bk.fov, u) }; };

  // ---------- seek ----------
  const shake = (t, a, d, amp) => { const u = lin(t, a, a + d); if (u <= 0 || u >= 1) return new V3(); const k = (1 - u) ** 2 * amp; return new V3(Math.sin(t * 91) * k, Math.sin(t * 77 + 1) * k, Math.cos(t * 83) * k); };
  let prevCam = null;
  window.seek = async (t) => {
    t = clamp(t, 0, DUR);
    // camera
    const C = camAt(t), cp = C.p.clone().add(shake(t, B.h_47, 0.3, 0.035)).add(shake(t, B.r_motion, 0.25, 0.02));
    cp.y += 0.01 * Math.sin(t * 0.9) + 0.006 * Math.sin(t * 1.7); cp.x += 0.008 * Math.sin(t * 0.7 + 1); camera.position.copy(cp); camera.up.copy(UP); camera.lookAt(C.l);
    if (camera.fov !== C.fov) { camera.fov = C.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(true);
    // the world's living things: clock, dust, rays
    const secs = 10 * 3600 + 47 * 60 + 12 + t; hS.rotation.z = -(secs % 60) / 60 * Math.PI * 2; hM.rotation.z = -((secs / 60) % 60) / 60 * Math.PI * 2; hH.rotation.z = -((secs / 3600) % 12) / 12 * Math.PI * 2;
    for (let i = 0; i < DUSTN; i++) { const [x, y, z, ph, sp] = dustB[i]; dustP[i * 3] = x + Math.sin(t * sp + ph) * 0.35; dustP[i * 3 + 1] = y + Math.sin(t * sp * 0.7 + ph * 2) * 0.25 + ((t * 0.05 * sp + ph) % 1) * 0.3; dustP[i * 3 + 2] = z + Math.cos(t * sp * 0.6 + ph) * 0.3; }
    dustG.attributes.position.needsUpdate = true;
    rays.forEach((m, k) => { m.material.opacity = (0.16 - (k % 3) * 0.03) * (0.85 + 0.15 * Math.sin(t * 0.6 + k)); });
    // the board, the counter, the kiosk
    for (const L of LINES) drawLine(L, t);
    drawHead(t >= B.k_follow - 0.1 ? 'trek' : 'open');
    drawCounter(t);
    drawScreen(t);
    // lens: cut blur, the counter→board whip pan, flashes
    const cutBlur = Math.max(...CUTS.map((c) => Math.max(pulse(t, c - 0.1, 0.1) * 0.18, t >= c ? Math.exp(-(t - c) * 18) * 0.18 : 0)));
    const pan = pulse(t, B.b_mkt - 0.5, 0.65);
    lens.uniforms.uBlur.value = cutBlur + 0.03 * pulse(t, B.r_motion - 0.12, 0.5) + 0.025 * pulse(t, B.tip + 0.12, 0.24);
    const scr = pulse(t, B.t_likha - 0.35, 0.5) * 0.012 + pulse(t, B.s_careers - 0.08, 0.5) * 0.02;
    lens.uniforms.uDir.value.set(pan * 0.06, scr);
    lens.uniforms.uFlash.value = 0.12 * pulse(t, B.h_47, 0.2) + 0.06 * pulse(t, B.r_motion, 0.18) + 0.06 * pulse(t, B.k_comment + 0.1, 0.2);
    lens.uniforms.uSeed.value = Math.floor(t * 60) % 97;
    if (Q.get('nocap')) { capBox.style.display = 'none'; credBox.style.display = 'none'; } else { captions(t); credits(t); }
    scene.overrideMaterial = normalMat; camera.layers.set(0); renderer.setRenderTarget(nRT); renderer.render(scene, camera); scene.overrideMaterial = null; renderer.setRenderTarget(null); camera.layers.enable(1);
    composer.render(); void prevCam;
  };
  await window.seek(0); window.studioReady = true;
}
main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
