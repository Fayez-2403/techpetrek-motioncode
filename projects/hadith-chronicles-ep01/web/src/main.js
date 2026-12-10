// THE HADITH CHRONICLES · EP 01 · THE VISITOR OF THREE NIGHTS (a retelling of Sahih al-Bukhari 2311).
// An original, illustrative Three.js reconstruction: a sleeping town at night, a mudbrick storeroom of Ramadan provisions,
// a sleeping room. No person is shown: not the Prophet ﷺ, not Abu Hurairah (رضي الله عنه), not the visitor. The visitor
// exists only as what he does (the door, the provisions, the lamp). Every beat is a word of the narration (timeline.json).
// seek(t) is pure: no clocks, no unseeded random. Episode data (titles, nights, sources) comes from episode.json.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './tex.js';

const V3 = THREE.Vector3;
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), S = H / 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const eOut = (x) => 1 - Math.pow(1 - x, 3);
const eIO = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2);
const win = (t, a, b, fi = 0.4, fo = 0.4) => lin(t, a, a + fi) * (1 - lin(t, b - fo, b));

async function main() {
  const J = async (u) => (await fetch(u)).json();
  const TL = await J('timeline.json'), B = TL.beats, EP = await J('episode.json');
  for (const [f, u, w] of [['Amiri', 'fonts/Amiri-Bold.ttf', '700'], ['DMSans', 'fonts/sans.ttf', '100 1000']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const R = TX.rng(77);

  // ---------- renderer, post: bloom + a grade in the brand's emerald/gold, vignette, film grain ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#000`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#0a1420', 0.018);
  const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 900); scene.add(camera);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.45, 0.6, 0.82); composer.addPass(bloom); composer.addPass(new OutputPass());
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uFade: { value: 0 }, uShake: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uSeed, uFade, uShake; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 uv = vUv; vec3 c = texture2D(tDiffuse, uv).rgb;
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        vec3 sh = vec3(0.043, 0.161, 0.145), hi = vec3(1.0, 0.93, 0.80);             // emerald shadows, warm-ivory highlights
        c = mix(c, c * mix(sh * 6.0, hi, smoothstep(0.0, 0.55, l)), 0.28);
        float r = length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.2); c *= 1.0 - smoothstep(0.35, 1.05, r) * 0.55;
        c += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.035; c *= 1.0 - uFade; gl_FragColor = vec4(c, 1.0); }` });
  composer.addPass(grade);

  // ---------- sky: night (stars, moon) ↔ dawn ----------
  const MOON = new V3(0.62, 0.42, -0.66).normalize(), SUN = new V3(-0.75, 0.06, -0.66).normalize();
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uDawn: { value: 0 }, uMoon: { value: MOON }, uSun: { value: SUN } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform float uDawn; uniform vec3 uMoon, uSun;
      float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ vec3 d = normalize(vP); float y = d.y;
        vec3 night = mix(vec3(0.035, 0.07, 0.11), vec3(0.006, 0.015, 0.035), smoothstep(-0.02, 0.6, y));
        float st = step(0.9982, hash(floor(d * 520.0))) * smoothstep(0.04, 0.35, y); night += vec3(0.85, 0.9, 1.0) * st * (0.5 + 0.5 * hash(floor(d * 77.0)));
        float m = max(0.0, dot(d, uMoon)); night += vec3(0.95, 0.96, 1.0) * smoothstep(0.99955, 0.99975, m) * 2.2 + vec3(0.55, 0.65, 0.85) * pow(m, 90.0) * 0.5 + vec3(0.2, 0.28, 0.4) * pow(m, 8.0) * 0.12;
        vec3 dawn = mix(vec3(0.98, 0.62, 0.36), vec3(0.22, 0.34, 0.52), smoothstep(-0.03, 0.55, y));
        float s = max(0.0, dot(d, uSun)); dawn += vec3(1.0, 0.72, 0.42) * (pow(s, 6.0) * 0.45 + smoothstep(0.9985, 0.9993, s) * 2.0);
        vec3 c = mix(night, dawn, uDawn); if (y < 0.0) c *= mix(1.0, 0.35, clamp(-y * 6.0, 0.0, 1.0)); gl_FragColor = vec4(c, 1.0); }` });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), skyMat));

  // ---------- materials ----------
  const mudM = (seed, base, rep) => new THREE.MeshStandardMaterial({ map: TX.mud(seed, base, rep), roughness: 0.95, metalness: 0 });
  const wallIn = mudM(1, '#9b7a55', [3, 1.5]), wallOut = mudM(2, '#a3825b', [2, 1]), floorM = new THREE.MeshStandardMaterial({ map: TX.earth(3), roughness: 1 });
  const sandM = new THREE.MeshStandardMaterial({ map: TX.sand(5), roughness: 1 });
  const woodM = new THREE.MeshStandardMaterial({ map: TX.planks(9), roughness: 0.8 }), beamM = new THREE.MeshStandardMaterial({ color: '#4a3622', roughness: 0.9 });
  const sackM = new THREE.MeshStandardMaterial({ map: TX.burlap(7), roughness: 1 }), sackM2 = new THREE.MeshStandardMaterial({ map: TX.burlap(8, '#a68d62'), roughness: 1 });
  const matM = new THREE.MeshStandardMaterial({ map: TX.mat(11), roughness: 1 }), clayM = new THREE.MeshStandardMaterial({ color: '#8c5a38', roughness: 0.85 });
  const box = (w, h, d, m, x, y, z, parent = scene, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };

  // ---------- the town (illustrative): mudbrick houses, parapets, date palms, sand ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), sandM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const houses = []; for (let k = 0, tries = 0; k < 46 && tries < 600; tries++) {
    const x = (R() - 0.5) * 90, z = (R() - 0.5) * 90 - 10, w = 4 + R() * 4, d = 4 + R() * 4, h = 2.8 + R() * 2.6;
    if (Math.abs(x) < 7.5 && Math.abs(z) < 7.5) continue; if (x > -13 && x < -4.5 && z > -26 && z < 26) continue; if (x > 30) continue;
    if (houses.some((o) => Math.abs(o[0] - x) < (o[2] + w) / 2 + 1.2 && Math.abs(o[1] - z) < (o[3] + d) / 2 + 1.2)) continue;
    houses.push([x, z, w, d, h]); k++; }
  const doorDark = new THREE.MeshStandardMaterial({ color: '#2a1d12', roughness: 1 });
  for (const [x, z, w, d, h] of houses) { box(w, h, d, wallOut, x, h / 2, z); box(w + 0.15, 0.35, d + 0.15, wallOut, x, h + 0.17, z);
    box(0.9, 1.8, 0.06, doorDark, x + (R() - 0.5) * (w - 1.5), 0.9, z + d / 2 + 0.02, scene, false); if (R() < 0.6) box(0.5, 0.4, 0.06, doorDark, x + (R() - 0.5) * (w - 1), h * 0.7, z + d / 2 + 0.02, scene, false); }
  const frondTex = TX.frond(), frondM = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9, transparent: false });
  const palm = (x, z, h, seed) => { const r = TX.rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const bend = new V3((r() - 0.5) * 1.2, 0, (r() - 0.5) * 1.2);
    const curve = new THREE.QuadraticBezierCurve3(new V3(0, 0, 0), new V3(bend.x * 0.3, h * 0.55, bend.z * 0.3), new V3(bend.x, h, bend.z));
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.16, 8), new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 1 })); trunk.castShadow = true; g.add(trunk);
    for (let k = 0; k < 11; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.4, 1, 6), frondM); const pos = f.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) { const v = (pos.getY(i) + 1.7) / 3.4; pos.setZ(i, -v * v * 1.3); } f.geometry.computeVertexNormals();
      f.geometry.translate(0, 1.7, 0); const a = k / 11 * Math.PI * 2 + r(); f.position.copy(curve.getPoint(1)); f.rotation.set(-0.9 - r() * 0.5, a, 0, 'YXZ'); f.castShadow = true; g.add(f); } };
  [[-11, 3, 7.5], [-12.5, -6, 8.2], [-10.5, 11, 6.8], [9, 8, 7.2], [11, -9, 8], [-16, 16, 7], [-2, 14, 7.6], [6, 16, 6.5], [-20, -2, 8.4], [14, 2, 7.8], [-6, -14, 7.2], [3, -16, 8]].forEach(([x, z, h], k) => palm(x, z, h, 30 + k));

  // ---------- the storeroom (origin): walls with a door + a high window, palm-trunk beams, provisions ----------
  const room = new THREE.Group(); scene.add(room);
  const WT = 0.35, RH = 4;
  box(8 + 2 * WT, RH, WT, wallIn, 0, RH / 2, -4 - WT / 2, room); box(8 + 2 * WT, RH, WT, wallIn, 0, RH / 2, 4 + WT / 2, room);
  box(WT, RH, 3.8, wallIn, -4 - WT / 2, RH / 2, -2.1, room); box(WT, RH, 2.6, wallIn, -4 - WT / 2, RH / 2, 2.7, room); box(WT, RH - 2.6, 1.6, wallIn, -4 - WT / 2, 2.6 + (RH - 2.6) / 2, 0.6, room);   // door hole z -0.2..1.4
  box(WT, RH, 1.8, wallIn, 4 + WT / 2, RH / 2, -3.1, room); box(WT, RH, 5.2, wallIn, 4 + WT / 2, RH / 2, 1.4, room); box(WT, 2.7, 1.0, wallIn, 4 + WT / 2, 1.35, -1.7, room); box(WT, 0.6, 1.0, wallIn, 4 + WT / 2, 3.7, -1.7, room);   // window z -2.2..-1.2, y 2.7..3.4
  box(8.7, 0.3, 8.7, wallOut, 0, RH + 0.15, 0, room); box(9, 0.35, 9, wallOut, 0, RH + 0.47, 0, room);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), floorM); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.01; fl.receiveShadow = true; room.add(fl);
  for (let k = 0; k < 13; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 8.4, 8), beamM); b.rotation.z = Math.PI / 2; b.position.set(0, RH - 0.12, -3.8 + k * 0.63); b.castShadow = true; room.add(b); }
  box(0.9, 0.08, 0.45, wallIn, -2.4, 1.18, -3.78, room); box(0.9, 0.9, 0.12, new THREE.MeshStandardMaterial({ color: '#7c5f40', roughness: 1 }), -2.4, 1.6, -3.93, room, false);   // the lamp niche
  const mat0 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), matM); mat0.rotation.x = -Math.PI / 2; mat0.position.set(2.0, 0.015, 1.6); mat0.receiveShadow = true; room.add(mat0);
  const sack = (x, z, s, m, seed, rot = 0, open = false) => { const r = TX.rng(seed), g = new THREE.SphereGeometry(0.5, 28, 20); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = new V3().fromBufferAttribute(p, i), yy = v.y; let sx = 1 + 0.06 * Math.sin(v.x * 9 + seed) + 0.05 * Math.sin(v.z * 7 + seed * 2);
      const top = yy > 0.25 ? (open ? 0.85 : 1 - (yy - 0.25) * 1.6) : 1; v.x *= sx * top; v.z *= sx * top; v.y = yy < -0.3 ? -0.3 - (yy + 0.3) * 0.25 : yy * 1.18; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.scale.setScalar(s); o.position.set(x, (0.3 * 0.25 + 0.3) * s * 0 + 0.37 * s, z); o.rotation.y = rot; o.castShadow = o.receiveShadow = true; room.add(o);
    if (!open) { const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.25, 10), m); tie.position.set(x, 0.37 * s + 0.62 * s, z); tie.scale.setScalar(s); tie.castShadow = true; room.add(tie); } return o; };
  [[-1.6, -3.2, 1.05, sackM, 1], [-0.45, -3.35, 1.12, sackM2, 2], [0.75, -3.25, 1.0, sackM, 3], [1.95, -3.1, 1.1, sackM2, 4], [2.95, -2.35, 0.95, sackM, 5], [-0.95, -2.35, 0.92, sackM2, 6], [-2.9, -1.2, 0.9, sackM, 7]].forEach(([x, z, s, m, k]) => sack(x, z, s, m, k, k));
  const openSack = sack(0.45, -1.85, 1.0, sackM, 9, 0.4, true);
  const basket = (x, z, seed) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.42, 20, 1, true), new THREE.MeshStandardMaterial({ map: TX.mat(seed), roughness: 1, side: THREE.DoubleSide })); b.position.set(x, 0.21, z); b.castShadow = b.receiveShadow = true; room.add(b);
    const dates = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshStandardMaterial({ color: '#3d1f10', roughness: 0.45 }), 90); const r = TX.rng(seed), d = new THREE.Object3D();
    for (let i = 0; i < 90; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 0.36; d.position.set(x + Math.cos(a) * rr, 0.4 + r() * 0.06 - rr * 0.1, z + Math.sin(a) * rr); d.scale.set(1, 0.7, 1.5); d.rotation.set(r(), r() * 6, r()); d.updateMatrix(); dates.setMatrixAt(i, d.matrix); }
    dates.castShadow = true; room.add(dates); };
  basket(2.6, -0.9, 21); basket(-2.25, -2.0, 22);
  const jar = (x, z, h) => { const pts = []; for (let i = 0; i <= 16; i++) { const v = i / 16; pts.push(new THREE.Vector2(0.06 + Math.sin(v * Math.PI) * 0.32 + (v > 0.85 ? 0.05 : 0), v * h)); } const o = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), clayM); o.position.set(x, 0, z); o.castShadow = o.receiveShadow = true; room.add(o); };
  jar(3.3, -3.4, 1.0); jar(-3.35, -3.3, 0.85); jar(3.4, -2.9, 0.7);
  // the heap of provisions (instanced grains) + the trickle from the open sack
  const GN = 2600, grainM = new THREE.MeshStandardMaterial({ color: '#c9a465', roughness: 0.7 }), grains = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 4), grainM, GN);
  const HC = new V3(0.45, 0, -1.05), gpos = [], gr = TX.rng(41);
  for (let i = 0; i < GN; i++) { const a = gr() * 6.28, rr = Math.sqrt(gr()) * 0.75, hh = 0.42 * Math.pow(1 - rr / 0.75, 1.4); gpos.push([HC.x + Math.cos(a) * rr, Math.max(0.02, hh * (0.85 + gr() * 0.15)), HC.z + Math.sin(a) * rr, gr() * 6, rr]); }
  grains.castShadow = grains.receiveShadow = true; room.add(grains); const GC = new THREE.Color();
  for (let i = 0; i < GN; i++) { GC.setHSL(0.1 + gr() * 0.03, 0.45 + gr() * 0.15, 0.48 + gr() * 0.14); grains.setColorAt(i, GC); }
  const TN = 260, trick = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 4), grainM, TN); trick.castShadow = true; room.add(trick); const tr = TX.rng(43), tseed = Array.from({ length: TN }, () => [tr(), tr(), tr()]);
  // the door: planks on a hinge at z = -0.2
  const hinge = new THREE.Group(); hinge.position.set(-4 - WT / 2 + 0.04, 0, -0.2); room.add(hinge);
  const door = new THREE.Mesh(new RoundedBoxGeometry(0.09, 2.58, 1.58, 2, 0.02), woodM); door.position.set(0, 1.29, 0.79); door.castShadow = door.receiveShadow = true; hinge.add(door);
  const lampLight = new THREE.PointLight('#ffb15c', 0, 10, 1.6); lampLight.castShadow = true; lampLight.shadow.mapSize.set(512, 512); lampLight.shadow.bias = -0.004; lampLight.position.set(-2.4, 1.42, -3.62); room.add(lampLight);
  const glowTex = TX.textTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,210,150,0.55)'); gr.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const lampBody = (() => { const pts = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push(new THREE.Vector2(0.03 + Math.sin(v * Math.PI) * 0.13, v * 0.1)); } return pts; })();
  const mkLamp = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); const b = new THREE.Mesh(new THREE.LatheGeometry(lampBody, 20), clayM); b.scale.set(1, 1, 1.5); b.castShadow = true; g.add(b);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.12, 10), clayM); spout.rotation.x = Math.PI / 2; spout.position.set(0, 0.07, 0.18); g.add(spout);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); flame.scale.set(1, 2.4, 1); flame.position.set(0, 0.17, 0.22); g.add(flame);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff9e4a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.scale.setScalar(0.32);
    halo.material.uniforms = { uA: { set value(v) { halo.material.opacity = v; } } };
    halo.position.copy(flame.position); g.add(halo); return { g, flame, halo }; };
  const lamp = mkLamp(-2.4, 1.22, -3.8); room.add(lamp.g);
  // moonlight: a key from the window side + a volumetric shaft through the window
  const moon = new THREE.DirectionalLight('#9fb8ff', 1.2); moon.position.set(14, 12.5, -2.4); moon.target.position.set(0.6, 0, -1.1); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); moon.shadow.bias = -0.0008; scene.add(moon, moon.target);
  const shaftMat = (col) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(col) } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vD; uniform float uA, uT; uniform vec3 uC;
      void main(){ float edge = pow(abs(dot(vN, vV)), 3.0) * smoothstep(1.2, 3.5, vD) * smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.85, vUv.y); float along = smoothstep(0.0, 0.25, vUv.y) * (0.35 + 0.65 * vUv.y);
        float n = 0.85 + 0.15 * sin(vUv.x * 40.0 + uT * 0.6) * sin(vUv.y * 13.0 - uT * 0.4); gl_FragColor = vec4(uC * uA * edge * along * n, 1.0); }` });
  const shaft = (from, to, r0, r1, col) => { const dir = to.clone().sub(from), L = dir.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, L, 32, 1, true), shaftMat(col));
    m.position.copy(from).add(to).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir.clone().normalize().negate()); scene.add(m); return m; };
  const winShaft = shaft(new V3(4.1, 3.05, -1.7), new V3(0.7, 0.0, -1.15), 0.3, 0.6, '#8fb0ff');
  const doorShaft = shaft(new V3(-4.6, 1.2, 0.6), new V3(-1.6, 0.0, 0.9), 0.6, 0.85, '#9fb6e8');
  const doorSpot = new THREE.SpotLight('#a9c0ff', 0, 14, 0.7, 0.6, 1.2); doorSpot.position.set(-7.5, 2.4, 0.7); doorSpot.target.position.set(-1, 0, 0.9); scene.add(doorSpot, doorSpot.target);
  const hemi = new THREE.HemisphereLight('#4a6a9a', '#1a120a', 0.35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffbf86', 0); sun.position.set(-40, 6, -32); scene.add(sun);
  const inner = new THREE.PointLight('#6f86b0', 0.25, 9, 2); inner.position.set(1, 3, 1.5); scene.add(inner);   // a little bounce in the room
  // dust motes in the air
  const DN = 900, dp = new Float32Array(DN * 3), dph = new Float32Array(DN); for (let i = 0; i < DN; i++) { dp.set([(R() - 0.5) * 7.6, R() * 3.8, (R() - 0.5) * 7.6], i * 3); dph[i] = R() * 6.28; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('ph', new THREE.BufferAttribute(dph, 1));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uS: { value: H / 960 }, uA: { value: 1 }, uOff: { value: new V3() } },
    vertexShader: `attribute float ph; uniform float uT, uS; uniform vec3 uOff; varying float vA; void main(){ vec3 p = position + vec3(sin(uT * 0.13 + ph) * 0.35, sin(uT * 0.09 + ph * 2.0) * 0.25, cos(uT * 0.11 + ph) * 0.35) + uOff;
      vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uS * 18.0 / -mv.z; vA = 0.35 + 0.35 * sin(ph * 5.0 + uT * 0.7); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; uniform float uA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.92, 0.8) * vA * uA * smoothstep(0.5, 0.0, d), 1.0); }' })); scene.add(dust);

  // ---------- the sleeping room (x = 40): a mat by a window, a lamp ----------
  const BX = 40, bed = new THREE.Group(); scene.add(bed);
  box(6.7, 3.4, WT, wallIn, BX, 1.7, -3 - WT / 2, bed); box(6.7, 3.4, WT, wallIn, BX, 1.7, 3 + WT / 2, bed); box(WT, 3.4, 6, wallIn, BX - 3 - WT / 2, 1.7, 0, bed); box(WT, 3.4, 6, wallIn, BX + 3 + WT / 2, 1.7, 0, bed);
  box(6.7, 0.3, 6.7, wallOut, BX, 3.55, 0, bed);
  scene.remove(bed.children[0]); box(2.6, 3.4, WT, wallIn, BX - 2.0, 1.7, -3 - WT / 2, bed); box(2.6, 3.4, WT, wallIn, BX + 2.0, 1.7, -3 - WT / 2, bed); box(1.4, 1.3, WT, wallIn, BX, 0.65, -3 - WT / 2, bed); box(1.4, 1.1, WT, wallIn, BX, 2.85, -3 - WT / 2, bed);   // window 1.4 x 1.0 at y 1.3..2.3
  bed.remove(bed.children[0]);
  const bfl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), floorM); bfl.rotation.x = -Math.PI / 2; bfl.position.set(BX, 0.01, 0); bfl.receiveShadow = true; bed.add(bfl);
  const sleepMat = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.07, 2.1, 2, 0.03), matM); sleepMat.position.set(BX - 0.2, 0.04, -1.2); sleepMat.receiveShadow = true; bed.add(sleepMat);
  const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.14, 0.38, 3, 0.07), new THREE.MeshStandardMaterial({ color: '#d9ccb2', roughness: 1 })); pillow.position.set(BX - 0.2, 0.14, -2.0); pillow.castShadow = true; bed.add(pillow);
  const blanket = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.1, 0.7, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#3c4f45', roughness: 1 })); blanket.position.set(BX - 0.15, 0.12, -0.55); blanket.castShadow = true; bed.add(blanket);
  const lamp2 = mkLamp(BX + 0.9, 0.02, -1.9); bed.add(lamp2.g); const lamp2Light = new THREE.PointLight('#ffb15c', 0, 7, 1.7); lamp2Light.position.set(BX + 0.9, 0.3, -1.7); lamp2Light.castShadow = true; lamp2Light.shadow.mapSize.set(512, 512); scene.add(lamp2Light);
  const bedShaft = shaft(new V3(BX, 1.8, -3.4), new V3(BX - 0.4, 0.0, -0.9), 0.45, 0.75, '#8fb0ff');
  const bedMoon = new THREE.SpotLight('#9fb8ff', 0, 12, 0.5, 0.5, 1.2); bedMoon.position.set(BX + 0.6, 3.6, -6.5); bedMoon.target.position.set(BX - 0.3, 0, -0.9); bedMoon.castShadow = true; bedMoon.shadow.mapSize.set(1024, 1024); scene.add(bedMoon, bedMoon.target);

  // ---------- shots: every cut on a word; inside a shot the camera drifts (a, b) ----------
  const P = (x, y, z) => new V3(x, y, z);
  const SH = [
    [0, B.duty, 'night', P(1.9, 1.35, 1.5), P(1.35, 1.1, 0.75), P(0.2, 0.5, -1.6), P(0.25, 0.42, -1.55), 44],
    [B.duty, B.zakat, 'night', P(30, 38, 46), P(-6.4, 2.1, 6.6), P(0, 2, 0), P(-4.6, 1.4, 0.6), 50],
    [B.zakat, B.night1, 'night', P(3.2, 2.0, 3.2), P(2.8, 1.8, 2.6), P(-0.4, 0.8, -2.2), P(-0.4, 0.8, -2.2), 50],
    [B.night1, B.handfuls - 0.1, 'night', P(2.6, 1.5, 2.2), P(2.35, 1.45, 1.9), P(-3.8, 1.2, 0.6), P(-3.8, 1.2, 0.6), 46],
    [B.handfuls - 0.1, B.seized, 'night', P(1.25, 0.8, 0.4), P(0.95, 0.7, 0.0), P(0.42, 0.3, -1.35), P(0.42, 0.28, -1.4), 40],
    [B.seized, B.seized + 4.4, 'night', P(-1.2, 1.45, 1.4), P(-1.0, 1.35, 0.8), P(-2.4, 1.3, -3.7), P(-2.4, 1.3, -3.7), 44],
    [B.seized + 4.4, B.needy, 'night', P(3.3, 1.5, 2.0), P(3.0, 1.45, 1.6), P(-0.6, 0.8, -2.6), P(-0.6, 0.8, -2.6), 50],
    [B.needy, B.released, 'night', P(1.0, 1.5, 3.0), P(0.3, 1.5, 2.3), P(-4, 1.3, 0.6), P(-4, 1.3, 0.6), 46],
    [B.released, B.morning1, 'night', P(0.5, 1.5, 2.0), P(0.4, 1.5, 1.9), P(-4, 1.3, 0.6), P(-4, 1.3, 0.6), 46],
    [B.morning1, B.morning1 + 4.4, 'dawn', P(-10, 1.8, 10), P(-8.2, 1.7, 6.4), P(-4.2, 1.6, 0.6), P(-4.2, 1.6, 0.6), 48],
    [B.morning1 + 4.4, B.lied1, 'dawn', P(-22, 12, 24), P(-18, 10, 20), P(0, 1, 0), P(0, 1, 0), 46],
    [B.lied1, B.night2, 'dawn', P(-8.4, 1.7, 3.6), P(-7.6, 1.65, 2.8), P(-4, 1.4, 0.6), P(-4, 1.4, 0.6), 48],
    [B.night2, B.morning2, 'night', P(2.0, 1.25, 1.9), P(1.7, 1.2, 1.5), P(-1.2, 0.6, -0.9), P(-1.2, 0.6, -0.9), 50],
    [B.morning2, B.night3, 'dawn', P(-12, 1.2, 2), P(-12, 1.6, 2), P(-30, 8, -20), P(-30, 8, -20), 50],
    [B.night3, B.third_time, 'night', P(-0.5, 1.6, 2.8), P(-0.6, 1.6, 2.6), P(-4, 1.3, 0.6), P(-4, 1.3, 0.6), 46],
    [B.third_time, B.virtue, 'night', P(-0.6, 1.6, 2.6), P(-2.1, 1.5, 1.5), P(-4, 1.3, 0.6), P(-4, 1.3, 0.6), 46],
    [B.virtue, B.bed, 'night', P(2.6, 1.3, 1.4), P(1.4, 1.2, 2.4), P(0.2, 0.6, -1.4), P(0.2, 0.6, -1.4), 48],
    [B.bed, B.guardian, 'night', P(BX + 2.4, 1.5, 1.6), P(BX + 1.8, 1.4, 1.0), P(BX, 0.6, -1.8), P(BX, 0.6, -1.8), 50],
    [B.guardian, B.reveal, 'night', P(BX + 1.2, 1.0, 0.4), P(BX + 0.9, 1.1, -0.2), P(BX, 1.8, -3), P(BX, 1.8, -3), 48],
    [B.reveal, B.know, 'dawn', P(-9, 1.7, -6), P(-8, 1.7, -3), P(-4.2, 1.6, 0.6), P(-4.2, 1.6, 0.6), 48],
    [B.know, B.shaytan, 'night', P(2.4, 1.4, 2.6), P(1.6, 1.4, 1.8), P(-3.5, 1.2, 0.6), P(-3.5, 1.2, 0.6), 48],
    [B.shaytan, B.sunnah, 'night', P(-0.6, 1.45, -1.3), P(-0.95, 1.42, -1.75), P(-2.4, 1.3, -3.75), P(-2.4, 1.3, -3.75), 46],
    [B.sunnah, TL.duration + 1, 'night', P(BX + 0.6, 1.3, 0.8), P(BX + 0.3, 1.4, -0.4), P(BX, 2.0, -3), P(BX, 2.0, -3), 48],
  ];
  const shotAt = (t) => { let k = 0; while (k < SH.length - 1 && t >= SH[k + 1][0]) k++; return SH[k]; };
  window.EVENTS = { cuts: SH.slice(1).map((s) => s[0]), beats: B, shots: SH.map((s) => [s[0], s[1], s[2]]) };

  // ---------- story states (all functions of t) ----------
  const doorAngle = (t) => { let a = 0;
    a = Math.max(a, 0.55 * eOut(lin(t, B.came, B.came + 1.6)) * (t < B.released ? 1 : 0));
    if (t >= B.released && t < B.morning1) a = mix(0.55, 1.35, eIO(lin(t, B.released, B.released + 0.9)));
    if (t >= B.night2 && t < B.morning2) a = 0.6 * eOut(lin(t, B.night2 + 0.6, B.night2 + 1.8));
    if (t >= B.night3 && t < B.bed) a = 1.05 * eOut(lin(t, B.third_time + 0.6, B.third_time + 2.2));
    if (t >= B.know && t < B.sunnah) a = 1.2; return -a; };
  const lampLevel = (t) => { const sh = shotAt(t); if (sh[2] === 'dawn' || t >= B.bed && t < B.reveal) return 0;
    if (t < B.duty) return 0.42; if (t < B.zakat) return 0; if (t < B.night1) return 0.8; if (t < B.morning1) return t < B.seized ? 0.35 : mix(1.7, 0.75, eOut(lin(t, B.seized, B.seized + 2.5)));
    if (t < B.morning2) return 0.35; if (t < B.virtue) return 1.0; if (t < B.bed) return 0.7; if (t < B.shaytan) return 0.45; return 0.45 * (1 - eIO(lin(t, B.shaytan, B.shaytan + 1.2))) + 0.04; };
  const TRICK = [[-0.5, B.hook_end + 0.4], [B.handfuls - 0.05, B.handfuls + 2.4], [B.night2 + 1.0, B.night2 + 3.4], [B.third_time + 1.4, B.third_time + 3.4]];
  const dent = (t) => TRICK.slice(1).reduce((s, [a, b]) => s + 0.33 * lin(t, a, b), 0);
  function placeGrains(t) {
    const d = new THREE.Object3D(), dv = dent(t), cx = 0.3, cz = -1.2;
    for (let i = 0; i < GN; i++) { const [x, y, z, rot, rr] = gpos[i]; const near = Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / 0.09); d.position.set(x, Math.max(0.02, y - dv * 0.32 * near), z); d.rotation.set(rot, rot * 1.3, 0); d.scale.set(1, 0.6, 1.5); d.updateMatrix(); grains.setMatrixAt(i, d.matrix); }
    grains.instanceMatrix.needsUpdate = true; if (grains.instanceColor) grains.instanceColor.needsUpdate = true;
    let vis = 0; const lip = new V3(0.62, 0.78, -1.62);
    for (let i = 0; i < TN; i++) { const [a, b, c] = tseed[i]; let shown = false;
      for (const [t0, t1] of TRICK) { const life = 0.9, start = t0 + a * (t1 - t0 - life); const u = (t - start) / life; if (u < 0 || u > 1) continue; shown = true;
        const fall = Math.min(u * 1.25, 1), x = lip.x + (b - 0.5) * 0.12 + fall * 0.18, z = lip.z + (c - 0.5) * 0.12 + fall * 0.32, y = Math.max(0.03, lip.y - 4.9 * (u * life) ** 2 * 1.0);
        d.position.set(x, y, z); d.rotation.set(a * 6, b * 6, 0); d.scale.set(1, 0.6, 1.5); }
      if (!shown) d.position.set(0, -5, 0); d.updateMatrix(); trick.setMatrixAt(i, d.matrix); if (shown) vis++; }
    trick.instanceMatrix.needsUpdate = true; return vis;
  }

  // ---------- overlay typography (DOM; the brand's own colours) ----------
  const css = document.createElement('style'); css.textContent = `
    .ov { position:absolute; left:0; right:0; text-align:center; pointer-events:none; color:${TX.BR.ivory}; font-family:DMSans,sans-serif; }
    .gold { color:${TX.BR.gold}; } .amiri { font-family:Amiri,serif; }
    .sub span { display:inline-block; background:rgba(16,21,19,0.8); padding:${10 * S}px ${22 * S}px ${12 * S}px; border-radius:${10 * S}px; font-weight:520; font-size:${40 * S}px; line-height:1.32; max-width:${880 * S}px; box-shadow:0 0 ${24 * S}px rgba(0,0,0,0.35); }
    .rule { display:inline-block; width:${70 * S}px; height:${2 * S}px; background:${TX.BR.gold}; vertical-align:middle; margin:0 ${20 * S}px; opacity:0.8; }`;
  document.head.appendChild(css);
  const el = (html, style) => { const d = document.createElement('div'); d.className = 'ov'; d.innerHTML = html; d.style.cssText += style; stage.appendChild(d); return d; };
  const brandBug = el(`<img src="brand/journals-of-sunnah.svg" style="width:${64 * S}px;height:${64 * S}px;border-radius:50%;vertical-align:middle;box-shadow:0 0 ${10 * S}px rgba(0,0,0,0.5)"><span style="vertical-align:middle;margin-left:${14 * S}px;font-weight:560;font-size:${27 * S}px;letter-spacing:${0.5 * S}px">${EP.brand.handle}</span>`,
    `text-align:left;left:${52 * S}px;top:${70 * S}px;`);
  const series = el(`<div class="gold" style="font-weight:700;font-size:${21 * S}px;letter-spacing:${6 * S}px">${EP.series.toUpperCase()}</div><div style="font-size:${22 * S}px;opacity:0.82;margin-top:${6 * S}px">${EP.label}</div>`, `top:${170 * S}px;`);
  const nightBig = el('', `top:${560 * S}px;`), nightSmall = el('', `text-align:right;right:${52 * S}px;left:auto;top:${84 * S}px;`);
  const title = el(`<div class="gold" style="font-weight:700;font-size:${24 * S}px;letter-spacing:${8 * S}px">${EP.series.toUpperCase()}</div>
    <div class="amiri" style="font-size:${102 * S}px;line-height:1.05;margin-top:${22 * S}px;text-shadow:0 ${4 * S}px ${30 * S}px rgba(0,0,0,0.6)">${EP.title.replace(' OF ', '<br>OF ')}</div>
    <div style="margin-top:${26 * S}px"><span class="rule"></span><span class="gold" style="font-size:${30 * S}px;font-weight:500">${EP.subtitle}</span><span class="rule"></span></div>`, `top:${640 * S}px;`);
  const sub = el('', `top:${1330 * S}px;`); sub.classList.add('sub');
  const ayah = el(`<div class="amiri gold" dir="rtl" style="font-size:${64 * S}px;line-height:1.7;padding:0 ${70 * S}px;text-shadow:0 0 ${24 * S}px rgba(213,183,125,0.45)">${EP.quran.arabic_opening}</div>
    <div style="font-size:${27 * S}px;opacity:0.92;margin-top:${14 * S}px;padding:0 ${90 * S}px;line-height:1.35">${EP.quran.english_opening}</div>
    <div class="gold" style="font-size:${22 * S}px;letter-spacing:${3 * S}px;margin-top:${16 * S}px">${EP.quran.ref}</div>`, `top:${420 * S}px;`);
  const reveal = el(`<div class="amiri gold" dir="rtl" style="font-size:${120 * S}px;text-shadow:0 0 ${30 * S}px rgba(213,183,125,0.5)">${EP.reveal.arabic}</div>
    <div class="gold" style="font-size:${22 * S}px;letter-spacing:${3 * S}px;margin-top:${10 * S}px;text-shadow:0 0 ${8 * S}px #000,0 0 ${16 * S}px #000">${EP.reveal.ref}</div>`, `top:${540 * S}px;`);
  const outro = el(`<div class="amiri" style="font-size:${70 * S}px;line-height:1.15;padding:0 ${80 * S}px">${EP.takeaway}</div>`, `top:${430 * S}px;`);
  const source = el(`<img src="brand/journals-of-sunnah.svg" style="width:${190 * S}px;height:${190 * S}px;border-radius:50%;box-shadow:0 0 ${30 * S}px rgba(0,0,0,0.6)">
    <div style="font-weight:600;font-size:${38 * S}px;margin-top:${18 * S}px">${EP.brand.handle}</div>
    <div class="gold" style="font-size:${24 * S}px;letter-spacing:${3 * S}px;margin-top:${6 * S}px">${EP.brand.tagline}</div>
    <div style="margin-top:${34 * S}px;font-size:${26 * S}px;line-height:1.55;opacity:0.92">${EP.sources.map((s) => `<div>${s}</div>`).join('')}</div>`, `top:${700 * S}px;`);
  const fadeIn = (node, o, y = 0, s = 1) => { node.style.opacity = o.toFixed(3); node.style.transform = `translateY(${(y * S).toFixed(1)}px) scale(${s.toFixed(3)})`; };
  const NIGHTS = [[B.night1, B.morning1, 'NIGHT 01'], [B.night2, B.morning2, 'NIGHT 02'], [B.night3, B.reveal, 'NIGHT 03']];
  let lastSub = '', lastNight = '';
  function overlays(t) {
    fadeIn(brandBug, (1 - lin(t, B.source - 0.4, B.source)) * 0.95);
    fadeIn(series, win(t, B.duty + 0.2, B.sunnah, 0.5, 0.5) * 0.9);
    const n = NIGHTS.find(([a, b]) => t >= a && t < b);
    if (n) { if (lastNight !== n[2]) { nightBig.innerHTML = `<span class="rule"></span><span class="amiri gold" style="font-size:${84 * S}px;letter-spacing:${6 * S}px">${n[2]}</span><span class="rule"></span>`;
        nightSmall.innerHTML = `<span class="gold" style="font-weight:700;font-size:${24 * S}px;letter-spacing:${5 * S}px">${n[2]}</span>`; lastNight = n[2]; }
      const u = lin(t, n[0], n[0] + 0.5), big = 1 - lin(t, n[0] + 2.0, n[0] + 2.5); fadeIn(nightBig, eOut(u) * big, (1 - eOut(u)) * 24, mix(1.15, 1, eOut(u))); fadeIn(nightSmall, lin(t, n[0] + 2.2, n[0] + 2.7) * lin(n[1], t, t + 0.3) * 0.95);
    } else { fadeIn(nightBig, 0); fadeIn(nightSmall, 0); }
    const tu = win(t, B.hook_end - 0.1, B.duty, 0.6, 0.35); fadeIn(title, tu, (1 - eOut(lin(t, B.hook_end - 0.1, B.hook_end + 0.6))) * 30);
    const s0 = TL.subs.find((x) => t >= x.t0 && t < x.t1); const key = s0 ? s0.en : '';
    if (key !== lastSub) { sub.innerHTML = key ? `<span>${key}</span>` : ''; lastSub = key; }
    if (s0) fadeIn(sub, lin(t, s0.t0, s0.t0 + 0.12) * (1 - lin(t, s0.t1 - 0.1, s0.t1)), (1 - eOut(lin(t, s0.t0, s0.t0 + 0.2))) * 10); else fadeIn(sub, 0);
    const au = win(t, B.kursi, B.guardian + 1.2, 0.8, 0.6); fadeIn(ayah, au, (1 - eOut(lin(t, B.kursi, B.kursi + 1))) * 20);
    fadeIn(reveal, win(t, B.shaytan + 0.05, B.sunnah, 0.5, 0.35), 0, mix(1.08, 1, eOut(lin(t, B.shaytan, B.shaytan + 1.2))));
    fadeIn(outro, win(t, B.sunnah + 0.1, TL.duration + 5, 0.6, 0.1) * (1 - 0.35 * lin(t, B.source, B.source + 0.4)), mix(0, -40, eIO(lin(t, B.source, B.source + 0.6))));
    fadeIn(source, lin(t, B.source, B.source + 0.6), (1 - eOut(lin(t, B.source, B.source + 0.6))) * 26);
  }

  // ---------- seek ----------
  function update(t) {
    const sh = shotAt(t), [t0, t1, tod, pa, pb, la, lb, fov] = sh, u = eIO(lin(t, t0, Math.min(t1, TL.duration - 0.9, t0 + Math.max(2.5, t1 - t0)))); const tf = Math.min(t, TL.duration - 0.9);
    const p = pa.clone().lerp(pb, u), l = la.clone().lerp(lb, u);
    const shake = Math.exp(-Math.max(0, t - B.seized) / 0.18) * (t >= B.seized ? 1 : 0) * 0.05; p.x += Math.sin(t * 61) * shake; p.y += Math.cos(t * 47) * shake;
    p.y += Math.sin(tf * 0.6) * 0.015; camera.position.copy(p); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(l); camera.updateMatrixWorld(true);
    const dawn = tod === 'dawn' ? 1 : 0; skyMat.uniforms.uDawn.value = dawn;
    scene.fog.color.set(dawn ? '#b99272' : '#0a1420'); scene.fog.density = dawn ? 0.012 : 0.018;
    hemi.color.set(dawn ? '#ffd7b0' : '#4a6a9a'); hemi.groundColor.set(dawn ? '#6a4a30' : '#1a120a'); hemi.intensity = dawn ? 0.9 : 0.55;
    sun.intensity = dawn ? 2.4 : 0; moon.intensity = dawn ? 0 : 2.6; inner.intensity = dawn ? 0.5 : 0.45;
    renderer.toneMappingExposure = dawn ? 1.0 : 1.35;
    const silence = 1 - win(t, B.silence - 0.3, B.reveal + 0.1, 0.3, 0.2) * 0.35;
    winShaft.material.uniforms.uA.value = dawn ? 0 : 0.16 * silence; winShaft.material.uniforms.uT.value = t;
    const da = doorAngle(t); hinge.rotation.y = da; const open = clamp(-da / 1.0);
    doorShaft.material.uniforms.uA.value = dawn ? 0 : 0.12 * open; doorShaft.material.uniforms.uT.value = t; doorSpot.intensity = dawn ? 0 : 9 * open;
    const lv = lampLevel(t), fl = 1 + 0.07 * Math.sin(tf * 13.1) + 0.05 * Math.sin(tf * 23.7 + 1.3) + 0.04 * Math.sin(tf * 7.3);
    lampLight.intensity = lv * 6.0 * fl; lamp.flame.visible = lv > 0.02; lamp.flame.scale.set(1, 2.4 * (0.6 + 0.4 * lv) * fl, 1); lamp.halo.material.uniforms.uA.value = lv * 0.9 * fl * clamp((camera.position.distanceTo(lampLight.position) - 1.2) / 1.6);   // no screen-filling glow in a close-up
    const bedOn = t >= B.bed && t < B.reveal || t >= B.sunnah; const l2 = bedOn ? (t >= B.sunnah ? 0.35 : 0.8) : 0; lamp2Light.intensity = l2 * 2.6 * fl; lamp2.flame.visible = l2 > 0; lamp2.halo.material.uniforms.uA.value = l2 * 0.9 * fl;
    const gu = 1 + 0.6 * eOut(lin(t, B.guardian, B.guardian + 1.6)) * (t < B.reveal ? 1 : 0);
    bedShaft.material.uniforms.uA.value = bedOn ? 0.14 * gu * silence : 0; bedShaft.material.uniforms.uT.value = tf; bedMoon.intensity = bedOn ? 14 * gu : 0;
    dust.material.uniforms.uT.value = tf; dust.material.uniforms.uA.value = dawn ? 0.25 : 1; dust.material.uniforms.uOff.value.set(camera.position.x > 30 ? BX : 0, 0, 0);
    placeGrains(t);
    grade.uniforms.uSeed.value = (t > B.end - 1.0 ? 0 : Math.round(t * 30) % 97) * 13.7;
    grade.uniforms.uFade.value = 0;
    overlays(t);
  }
  window.seek = async (t) => { update(t); composer.render(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  const up = new Set(); scene.traverse((o) => [].concat(o.material || []).forEach((m) => m.map && up.add(m.map))); up.forEach((tx) => renderer.initTexture(tx));
  await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => (im.onload = im.onerror = r)))));
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
