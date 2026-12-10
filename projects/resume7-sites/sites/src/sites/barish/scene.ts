// Barish K1 hero scene. Skills: MengTo webgl-3d-object (PBR object, perspective, key + rim light), 3d-metal-material
// (conductor F0, dark PMREM studio of bright cards aimed at the object, envMap set per material, chamfer that catches
// light), add-mouse-driven-orbit (one damped pointer target split across camera, look-at carry and board lean),
// light-threejs-backgrounds (canvas behind live type, quiet motion), rain-on-controls / refract-rain-glass (rain.ts).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries as mergeRaw } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const mergeGeometries = (list: THREE.BufferGeometry[]) => mergeRaw(list.map((g) => (g.index ? g.toNonIndexed() : g)));
import { U, CAP, CASE, WELL, RIM_ABOVE_PLATE, TILT, buildLayout, keycapGeometry, caseGeometry, knobGeometry, legendTexture, radialTexture, roundedRectShape, springGeometry, type KeyDef } from './geometry';
import { RainSim, M, type Surface } from './rain';

export const TYPED = ['B', 'A', 'R', 'I', 'S', 'H'];
export const TYPE_AT = [2.72, 3.08, 3.42, 3.76, 4.1, 4.46];
export const EXPLODE_PX = 940;
const WARM = new THREE.Color().setRGB(1.0, 0.42, 0.12, THREE.LinearSRGBColorSpace);
const HOVER = 2.4;
const DT = 1 / 60;

export function pressCurve(tau: number) {
  if (tau < 0) return 0;
  if (tau < 0.045) return (tau / 0.045) ** 2;
  if (tau < 0.13) return 1;
  if (tau < 0.32) { const u = (tau - 0.13) / 0.19; const c = 1.9; return 1 - (1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2); }
  return 0;
}
export function litCurve(tau: number) {
  if (tau < 0) return 0;
  if (tau < 0.05) return tau / 0.05;
  return 0.3 + 0.7 * Math.exp(-(tau - 0.05) * 1.9);
}
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export type FrameState = {
  t: number; explode: number;
  letters: { press: number; lit: number }[];
  labels: { x: number; y: number; on: number }[];
};

export type Clock = { started: boolean; t0: number };

// Dark studio of bright cards (3d-metal-material): reflections need hard-edged sources, not a grey sky.
function buildEnv(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color().setRGB(0.009, 0.011, 0.015, THREE.LinearSRGBColorSpace);
  const card = (w: number, h: number, x: number, y: number, z: number, r: number, g: number, b: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }));
    m.material.color.setRGB(r, g, b, THREE.LinearSRGBColorSpace); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  // main softbox behind and above the board: the mirror direction of the camera off the cap tops
  card(13, 2.6, 0, 5.4, -6.2, 3.4, 3.6, 3.9);
  card(4.5, 1.2, -4.5, 6.8, -2.0, 1.4, 1.5, 1.7);
  // cold strips left and right shape the case flanks
  card(1.1, 7.5, -7.2, 2.0, 1.5, 0.9, 1.15, 1.6);
  card(0.9, 6.5, 7.4, 1.6, -0.8, 0.55, 0.7, 0.95);
  // a low city-haze band at the horizon and a faint front bounce
  card(16, 1.4, 0, 1.0, -8.5, 0.16, 0.19, 0.24);
  card(10, 2.5, 0, 1.2, 8.5, 0.05, 0.06, 0.075);
  card(14, 3.5, 0, -2.6, 7.5, 0.22, 0.25, 0.3);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.012, 0.1, 50);
  pm.dispose();
  return rt.texture;
}

function linear(r: number, g: number, b: number) { return new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace); }

export async function createBarish(canvas: HTMLCanvasElement, clock: Clock, onFrame: (s: FrameState) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.transmissionResolutionScale = 0.6;

  const scene = new THREE.Scene();
  const env = buildEnv(renderer);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(24, 1.6, 1, 900);

  // ---------- lights
  const key = new THREE.DirectionalLight(0xe4ecf6, 2.1);
  key.position.set(-16, 46, 20);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -24, right: 24, top: 18, bottom: -18, near: 10, far: 110 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x93abc8, 1.5);
  rim.position.set(10, 16, -40);
  scene.add(rim);

  // ---------- board: board (hover + lean) > case, deck (typing angle) > plate, switches, keys
  const board = new THREE.Group(); board.position.y = HOVER; board.rotation.order = 'YXZ'; scene.add(board);
  const caseMat = new THREE.MeshPhysicalMaterial({ color: linear(0.3, 0.31, 0.33), metalness: 1, roughness: 0.36, envMap: env, envMapIntensity: 1.1, clearcoat: 0.25, clearcoatRoughness: 0.3 });
  caseMat.onBeforeCompile = (sh) => {
    // the diamond-cut chamfer: polished raw aluminium where the object-space normal sits between top and side
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObjN;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvObjN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObjN;\nfloat chamferK(){ float y = abs(normalize(vObjN).y); return smoothstep(0.42, 0.6, y) * (1.0 - smoothstep(0.84, 0.95, y)); }')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.1, chamferK());')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.87, 0.89), chamferK());');
  };
  const caseMesh = new THREE.Mesh(caseGeometry(), caseMat);
  caseMesh.castShadow = true; caseMesh.receiveShadow = true; board.add(caseMesh);

  const deck = new THREE.Group();
  deck.position.y = (CASE.Hf + CASE.Hb) / 2 - RIM_ABOVE_PLATE;
  deck.rotation.x = TILT;
  board.add(deck);
  const plate = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(WELL.W, WELL.D, WELL.R), 8), new THREE.MeshStandardMaterial({ color: 0x1a1d21, metalness: 0.7, roughness: 0.48, envMap: env, envMapIntensity: 0.7 }));
  plate.rotation.x = -Math.PI / 2; plate.receiveShadow = true; deck.add(plate);

  const layout: KeyDef[] = buildLayout();
  const keys = layout.filter((k) => k.kind !== 'knob');
  const knobDef = layout.find((k) => k.kind === 'knob')!;

  // switches (instanced): milky housing + stem, under every cap
  const swGeo = mergeGeometries([
    new RoundedBoxGeometry(1.4, 0.5, 1.4, 2, 0.08).translate(0, 0.25, 0),
    new THREE.BoxGeometry(0.42, 0.34, 0.12).translate(0, 0.62, 0),
    new THREE.BoxGeometry(0.12, 0.34, 0.42).translate(0, 0.62, 0),
  ]);
  const swMat = new THREE.MeshStandardMaterial({ color: 0x7d878f, roughness: 0.42, metalness: 0, envMap: env, envMapIntensity: 0.6 });
  const switches = new THREE.InstancedMesh(swGeo, swMat, keys.length);
  switches.castShadow = true; switches.receiveShadow = true;
  deck.add(switches);

  // keycaps
  await document.fonts.load('600 64px Archivo');
  const capGeos = new Map<number, THREE.BufferGeometry>();
  const glowTex = radialTexture('glow');
  const ledGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  type K = { def: KeyDef; group: THREE.Group; cap: THREE.Mesh; led: THREE.Mesh; ledMat: THREE.MeshBasicMaterial; surface: number; typed: number };
  const K: K[] = [];
  const m4 = new THREE.Matrix4();
  const surfaces: Surface[] = [];
  keys.forEach((def, i) => {
    let g = capGeos.get(def.w); if (!g) { g = keycapGeometry(def.w); capGeos.set(def.w, g); }
    const { a, b } = g.userData as { a: number; b: number };
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xd6e0e6, roughness: 0.32, metalness: 0, transmission: 1, thickness: 0.6, ior: 1.5,
      attenuationColor: new THREE.Color(0x86a0b2), attenuationDistance: 1.0, clearcoat: 1, clearcoatRoughness: 0.05,
      specularIntensity: 1, envMap: env, envMapIntensity: 1.0, emissive: 0xffffff, emissiveIntensity: 0.3,
    });
    // acid-etched legend: opaque in the glass, and it catches light (a faint glow so it reads at any angle)
    mat.transmissionMap = legendTexture(def, 2 * a, 2 * b, 'Archivo');
    mat.emissiveMap = legendTexture(def, 2 * a, 2 * b, 'Archivo', true);
    const group = new THREE.Group(); group.position.set(def.x, 0, def.z); deck.add(group);
    const cap = new THREE.Mesh(g, mat); cap.position.y = CAP.baseY; cap.castShadow = true; cap.receiveShadow = true; group.add(cap);
    const ledMat = new THREE.MeshBasicMaterial({ map: glowTex, color: WARM, blending: THREE.AdditiveBlending, transparent: false, depthWrite: false, toneMapped: false });
    const led = new THREE.Mesh(ledGeo, ledMat); led.scale.set(def.w * U * 1.25, 1, U * 1.25); led.position.y = 0.52; led.renderOrder = 2; led.visible = false; group.add(led);
    m4.makeTranslation(def.x, 0, def.z); switches.setMatrixAt(i, m4);
    surfaces.push({ kind: 'key', key: i, hw: a, hd: b, area: 4 * a * b, dish: CAP.dish, run: CAP.h - 0.03, out: CAP.inset, pin: 3.3, frame: new THREE.Matrix4() });
    K.push({ def, group, cap, led, ledMat, surface: surfaces.length - 1, typed: TYPED.indexOf(def.label) });
  });
  // plate-mounted stabilisers under the long keys
  const wide = keys.filter((k) => k.w >= 2);
  const stabs = new THREE.InstancedMesh(new RoundedBoxGeometry(0.75, 0.42, 1.1, 2, 0.06).translate(0, 0.21, 0), swMat, wide.length * 2);
  wide.forEach((k, i) => { const off = k.w >= 6 ? 5.0 : (k.w * U) / 2 - 1.2; [-1, 1].forEach((sg, j) => { m4.makeTranslation(k.x + sg * off, 0, k.z); stabs.setMatrixAt(i * 2 + j, m4); }); });
  stabs.castShadow = true; deck.add(stabs);
  // the front rim of the case catches rain too, and drips onto the ground
  const rimZ = (WELL.D / 2 + CASE.D / 2) / 2;
  surfaces.push({ kind: 'rim', key: -1, hw: CASE.W / 2 - CASE.R - 0.2, hd: 0.24, area: (CASE.W - 2) * 0.48 * 1.6, dish: 0, run: CASE.Hf - 0.05, out: 0.16, pin: 2.0, frame: new THREE.Matrix4() });
  const rimSurface = surfaces.length - 1;

  // the knob
  const knob = new THREE.Mesh(knobGeometry(), caseMat);   // machined from the same graphite stock
  knob.position.set(knobDef.x, 0.3, knobDef.z); knob.castShadow = true; deck.add(knob);

  // the exploded switch under H: real parts that separate on scroll
  const hKey = K.find((k) => k.def.label === 'H')!;
  switches.setMatrixAt(keys.indexOf(hKey.def), new THREE.Matrix4().makeScale(0, 0, 0));
  switches.instanceMatrix.needsUpdate = true;
  const parts = new THREE.Group(); hKey.group.add(parts);
  const smoke = new THREE.MeshPhysicalMaterial({ color: 0x2b3036, roughness: 0.28, metalness: 0, clearcoat: 0.6, envMap: env });
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xf2f6f8, roughness: 0.06, transmission: 1, thickness: 0.3, ior: 1.58, envMap: env, specularIntensity: 1 });
  const milky = new THREE.MeshStandardMaterial({ color: 0xd4dbe0, roughness: 0.38, envMap: env, envMapIntensity: 0.7 });
  const steel = new THREE.MeshPhysicalMaterial({ color: linear(0.56, 0.57, 0.58), metalness: 1, roughness: 0.22, envMap: env });
  const bottomH = new THREE.Mesh(mergeGeometries([new RoundedBoxGeometry(1.4, 0.46, 1.4, 2, 0.07).translate(0, -0.23, 0), new THREE.CylinderGeometry(0.2, 0.2, 0.34, 20).translate(0, -0.62, 0)]), smoke);
  const spring = new THREE.Mesh(springGeometry().translate(0, -0.25, 0), steel);
  const stem = new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(0.56, 0.5, 0.56).translate(0, 0.25, 0), new THREE.BoxGeometry(0.42, 0.36, 0.12).translate(0, 0.68, 0), new THREE.BoxGeometry(0.12, 0.36, 0.42).translate(0, 0.68, 0)]), milky);
  const topH = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.5, 1.4, 2, 0.08).translate(0, 0.25, 0), clear);
  for (const p of [bottomH, spring, stem, topH]) { p.castShadow = true; parts.add(p); }
  stem.position.y = 0.08; spring.position.y = 0;

  // the transmission pass clears to white where nothing opaque stands behind glass (a transparent canvas); give it a
  // dark backdrop there only, so a lifted cap reads as smoked glass, not milk
  const backdrop = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 12), new THREE.MeshBasicMaterial({ color: linear(0.004, 0.005, 0.007), side: THREE.BackSide, depthWrite: false }));
  backdrop.renderOrder = -10; backdrop.frustumCulled = false;
  backdrop.onBeforeRender = (r) => { (backdrop.material as THREE.MeshBasicMaterial).colorWrite = r.getRenderTarget() !== null; };
  scene.add(backdrop);

  // ---------- ground: wet slate with rain ripples, fading into the page behind
  const groundUniforms = { uTime: { value: 0 }, uDrips: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) } };
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.2, metalness: 0, envMap: env, envMapIntensity: 0.55, transparent: true });
  groundMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, groundUniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWPos; uniform float uTime; uniform vec4 uDrips[8];
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 ring(vec2 d, float age, float life, float speed){
  float dist = length(d), x = dist - age * speed;
  float env = exp(-x * x * 1.1) * pow(max(0.0, 1.0 - age / life), 2.0) * smoothstep(0.0, 0.06, age);
  return d / max(dist, 1e-3) * cos(x * 3.0) * env * smoothstep(0.15, 1.1, dist);   // no slope at the centre, where d has no direction
}
vec2 ripples(vec2 p){
  vec2 g = vec2(0.0); float cell = 9.0; vec2 id = floor(p / cell);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(float(i), float(j));
    vec2 ctr = (c + vec2(h21(c), h21(c + 7.1))) * cell;
    float per = 0.8 + 0.9 * h21(c + 3.3);
    float age = fract(uTime / per + h21(c + 1.7) * 5.0) * per;
    g += 0.7 * ring(p - ctr, age, per * 0.7, 6.0);
  }
  for (int k = 0; k < 8; k++) { float age = uTime - uDrips[k].z; if (age > 0.0 && age < 1.6) g += 0.85 * ring(p - uDrips[k].xy, age, 1.6, 6.0); }
  return g / max(1.0, length(g) / 1.1);   // overlapping drips must not tip the normal into the dark half of the studio
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec2 rg = ripples(vWPos.xz);
normal = normalize(normal + mat3(viewMatrix) * vec3(-rg.x * 0.07, 0.0, -rg.y * 0.07));`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
float pud = smoothstep(0.3, 0.72, 0.5 + 0.26 * sin(vWPos.x * 0.13 + sin(vWPos.z * 0.11) * 2.3) + 0.24 * sin(vWPos.z * 0.17 - vWPos.x * 0.05));
roughnessFactor = mix(0.42, 0.07, pud);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 q = vWPos.xz - vec2(0.0, -2.0);
diffuseColor.a *= 1.0 - smoothstep(16.0, 42.0, length(q * vec2(0.8, 1.0)));
diffuseColor.a *= smoothstep(-30.0, -9.0, vWPos.z);`);
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), groundMat);
  ground.receiveShadow = true; scene.add(ground);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(CASE.W * 1.3, CASE.D * 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialTexture('shadow'), color: 0x000000, transparent: true, depthWrite: false, opacity: 0.75 }));
  blob.position.y = 0.03; blob.renderOrder = 1; scene.add(blob);

  // ---------- rain: beads, splash rings, streaks
  const sim = new RainSim(surfaces, 11);
  // a bead seen small reads by its dark refracted rim, the softbox catchlight and the caustic it focuses on the far
  // side (MengTo wetPearl, in 3D). Lit keys tint the caustic warm through instanceColor.
  const dropMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uBox: { value: new THREE.Vector3(0, 0.62, -0.78).normalize() }, uKey: { value: new THREE.Vector3(-16, 46, 20).normalize() } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vWarm;
      void main(){
        mat4 m = modelMatrix * instanceMatrix;
        vec4 wp = m * vec4(position, 1.0);
        vN = normalize(transpose(inverse(mat3(m))) * normal);
        vV = cameraPosition - wp.xyz;
        #ifdef USE_INSTANCING_COLOR
        vWarm = instanceColor;
        #else
        vWarm = vec3(0.0);
        #endif
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vWarm; uniform vec3 uBox; uniform vec3 uKey;
      void main(){
        vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n);
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 1.5);
        vec3 rb = normalize(vec3(r.x * 0.35, r.y, r.z));        // the softbox is a wide strip: stretch its lobe sideways
        float box = pow(max(dot(rb, uBox), 0.0), 70.0) * 2.4 + pow(max(dot(rb, uBox), 0.0), 9.0) * 0.18;
        float key = pow(max(dot(r, uKey), 0.0), 160.0) * 2.0;
        vec3 lt = normalize(vec3(uBox.x, 0.0, uBox.z));
        float caustic = smoothstep(0.15, 0.9, dot(n, -lt)) * smoothstep(-0.1, 0.45, n.y) * (1.0 - rim);
        vec3 col = vec3(0.012, 0.018, 0.026) * rim + vec3(0.92, 0.96, 1.0) * (box + key);
        col += (vec3(0.55, 0.66, 0.78) * 0.55 + vWarm * 1.6) * caustic;
        float a = clamp(0.1 + 0.78 * rim + box + key + caustic * 0.55, 0.0, 1.0);
        gl_FragColor = vec4(col / max(a, 1e-3), a);
      }`,
  });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), dropMat, sim.max);
  drops.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(sim.max * 3), 3);
  drops.frustumCulled = false; drops.renderOrder = 3; drops.count = 0; scene.add(drops);
  const splashMat = new THREE.MeshBasicMaterial({ map: radialTexture('ring'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
  const splashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), splashMat, 80);
  splashes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(80 * 3), 3);
  splashes.frustumCulled = false; splashes.count = 0; splashes.renderOrder = 4; scene.add(splashes);

  const NAMB = 1300, NIMP = 40, NS = NAMB + NIMP;
  const sGeo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  sGeo.index = quad.index; sGeo.setAttribute('position', quad.attributes.position); sGeo.setAttribute('uv', quad.attributes.uv);
  const aHead = new THREE.InstancedBufferAttribute(new Float32Array(NS * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const aTail = new THREE.InstancedBufferAttribute(new Float32Array(NS * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const aAW = new THREE.InstancedBufferAttribute(new Float32Array(NS * 2), 2).setUsage(THREE.DynamicDrawUsage);
  sGeo.setAttribute('aHead', aHead); sGeo.setAttribute('aTail', aTail); sGeo.setAttribute('aAW', aAW);
  sGeo.instanceCount = NS;
  const streakMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aHead; attribute vec3 aTail; attribute vec2 aAW; varying float vA; varying vec2 vUv;
      void main(){ vec3 p = mix(aTail, aHead, uv.y); vec3 dir = normalize(aHead - aTail + vec3(0.0, 1e-4, 0.0));
        vec3 side = normalize(cross(dir, normalize(cameraPosition - p)));
        p += side * (uv.x - 0.5) * aAW.y; vUv = uv; vA = aAW.x; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying float vA; varying vec2 vUv;
      void main(){ float a = vA * pow(vUv.y, 1.7) * (1.0 - pow(abs(vUv.x * 2.0 - 1.0), 2.0)); gl_FragColor = vec4(vec3(0.66, 0.76, 0.88), a); }`,
  });
  const streaks = new THREE.Mesh(sGeo, streakMat); streaks.frustumCulled = false; streaks.renderOrder = 5; scene.add(streaks);
  const srng = (() => { let a = 99; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
  const amb = Array.from({ length: NAMB }, () => {
    let x = 0, z = 0;
    do { x = (srng() * 2 - 1) * 75; z = -95 + srng() * 125; } while (Math.abs(x) < 19 && Math.abs(z) < 10);
    return { x, z, sp: 620 + 240 * srng(), ph: srng(), a: 0.06 + 0.18 * srng() ** 2, w: 0.04 + 0.06 * srng() };
  });
  const WIND = 0.075, TOP = 78;

  // ---------- pointer (add-mouse-driven-orbit): record intent only, damp in the loop
  const target = { x: 0, y: 0 }, smooth = { x: 0, y: 0 };
  let pointerSeen = false;
  const onMove = (e: MouseEvent) => { target.x = (e.clientX / innerWidth) * 2 - 1; target.y = (e.clientY / innerHeight) * 2 - 1; if (!pointerSeen) { pointerSeen = true; smooth.x = target.x; smooth.y = target.y; } };
  const onLeave = () => { target.x = 0; target.y = 0; };
  window.addEventListener('mousemove', onMove);
  document.documentElement.addEventListener('mouseleave', onLeave);

  // ---------- size
  let W = 1, H = 1;
  const resize = () => {
    W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  // ---------- poses
  const heroTarget = new THREE.Vector3(0.6, 2.6, 0.6);
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const sph = (az: number, el: number, d: number, out: THREE.Vector3) => out.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
  let explode = 0;

  const pressOf = (k: K, t: number) => (k.typed < 0 ? 0 : pressCurve(t - TYPE_AT[k.typed]));
  const litOf = (k: K, t: number) => (k.typed < 0 ? 0 : litCurve(t - TYPE_AT[k.typed]));

  // board pose and every surface frame for time t
  function pose(t: number) {
    const narrow = W < 700;
    board.rotation.set(smooth.y * 0.05 * (1 - explode * 0.6), -0.17 + smooth.x * 0.07, -smooth.x * 0.2 * (1 - explode * 0.7));
    board.position.y = HOVER + Math.sin(t * 0.9) * 0.08;
    for (const k of K) k.cap.position.y = CAP.baseY - CAP.travel * pressOf(k, t);
    // explode the H stack
    const e = sstep(0.3, 1, explode);
    hKey.cap.position.y += e * 5.2;
    topH.position.y = e * 3.7; stem.position.y = 0.08 + e * 2.65; spring.position.y = e * 1.65; bottomH.position.y = e * 0.8;
    void narrow;
    board.updateMatrixWorld(true);
    for (const k of K) surfaces[k.surface].frame.copy(k.cap.matrixWorld).multiply(m4.makeTranslation(0, CAP.h, 0));
    surfaces[rimSurface].frame.copy(deck.matrixWorld).multiply(m4.makeTranslation(0, RIM_ABOVE_PLATE, rimZ));
    sim.setGravityFrom(deck.matrixWorld);
  }

  // pre-warm: the board has stood in the rain for a while before the page opens
  pose(0);
  sim.rate = 42;
  for (let i = 0; i < 60 * 16; i++) sim.step(DT);
  sim.rate = 24;
  let simT = 0;
  const jolted = new Set<number>();

  function step() {
    const a = 1 - Math.pow(1 - 0.055, DT * 60);
    smooth.x += (target.x - smooth.x) * a; smooth.y += (target.y - smooth.y) * a;
    simT += DT;
    pose(simT);
    K.forEach((k, i) => { if (k.typed >= 0 && !jolted.has(i) && simT >= TYPE_AT[k.typed] + 0.045) { jolted.add(i); sim.jolt(k.surface); } });
    sim.step(DT);
  }

  // ---------- per-frame visuals
  const dm = new THREE.Matrix4(), lm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  const YAX = new THREE.Vector3(0, 1, 0);
  const Tv = new THREE.Vector3(), Nv = new THREE.Vector3(), Bv = new THREE.Vector3();
  function drawDrops() {
    let n = 0;
    const t = sim.t;
    for (const d of sim.drops) {
      const S = surfaces[d.s];
      const wob = Math.exp(-(t - d.merged) * 13) * Math.sin((t - d.merged) * 52) * 0.2;
      const hf = d.r < 0.022 ? 0.72 : 0.64 - 0.16 * sstep(0.07, 0.26, d.r);
      if (d.mode === M.Sit || d.mode === M.Slide || d.mode === M.Fly) {
        const sp = Math.hypot(d.vx, d.vz), st = d.mode === M.Slide ? Math.min(0.55, sp / 6) : 0;
        q.setFromAxisAngle(YAX, sp > 1e-3 ? Math.atan2(-d.vz, d.vx) : 0);
        sc.set(d.r * (1 + 0.7 * st) * (1 + wob), d.r * hf * (1 - wob), d.r * (1 - 0.22 * st) * (1 + wob));
        ps.set(d.x, sim.dishY(S, d.x, d.z) + (d.mode === M.Fly ? d.y : 0), d.z);
        lm.compose(ps, q, sc); dm.multiplyMatrices(S.frame, lm);
      } else if (d.mode === M.Run) {
        const u = clamp01((t - d.t0) / d.dur);
        const out = S.out * Math.pow(u, 0.6), down = S.run * u;
        const hs = S.run, ins = S.out;
        Nv.set(d.nx * hs, ins, d.nz * hs).normalize(); Tv.set(d.nx * ins, -hs, d.nz * ins).normalize(); Bv.crossVectors(Nv, Tv);
        const el = 1.25 + 0.5 * Math.sin(Math.PI * u);
        lm.makeBasis(Tv.multiplyScalar(d.r * el), Nv.multiplyScalar(d.r * 0.5), Bv.multiplyScalar(d.r * 0.82));
        lm.setPosition(d.x + d.nx * out, -down, d.z + d.nz * out);
        dm.multiplyMatrices(S.frame, lm);
      } else if (d.mode === M.Hang) {
        const u = clamp01((t - d.t0) / d.dur), sy = d.r * (0.85 + 0.75 * u * u);
        q.identity(); sc.set(d.r * (0.9 - 0.15 * u), sy, d.r * (0.9 - 0.15 * u));
        ps.set(d.x + d.nx * S.out, -S.run - sy * 0.75, d.z + d.nz * S.out);
        lm.compose(ps, q, sc); dm.multiplyMatrices(S.frame, lm);
      } else {
        q.identity(); sc.set(d.r * 0.82, d.r * 1.45, d.r * 0.82); ps.set(d.wx, d.wy, d.wz);
        dm.compose(ps, q, sc);
      }
      const wk = S.kind === 'key' ? keyLit[S.key] : 0;
      drops.instanceColor!.setXYZ(n, wk * 1.0, wk * 0.42, wk * 0.12);
      drops.setMatrixAt(n++, dm);
    }
    drops.count = n; drops.instanceMatrix.needsUpdate = true; drops.instanceColor!.needsUpdate = true;
    // splash rings
    let m = 0;
    for (const s of sim.splashes) {
      const age = t - s.t; if (age > 0.16 || m >= 80) continue;
      const S = surfaces[s.s];
      ps.set(s.x, sim.dishY(S, s.x, s.z) + 0.004, s.z); q.identity(); const k = s.r * (1.4 + 13 * age); sc.set(k, 1, k);
      lm.compose(ps, q, sc); dm.multiplyMatrices(S.frame, lm); splashes.setMatrixAt(m, dm);
      const I = 1.3 * (1 - age / 0.16) ** 2; splashes.instanceColor!.setXYZ(m, I * 0.8, I * 0.9, I); m++;
    }
    splashes.count = m; splashes.instanceMatrix.needsUpdate = true; splashes.instanceColor!.needsUpdate = true;
  }

  function drawStreaks(t: number) {
    const H_ = aHead.array as Float32Array, T_ = aTail.array as Float32Array, A_ = aAW.array as Float32Array;
    for (let i = 0; i < NAMB; i++) {
      const s = amb[i], L = s.sp / 60 * 1.25, range = TOP + L;
      const y = TOP - ((t * s.sp + s.ph * range) % range);
      const fallen = TOP - y;
      H_[i * 3] = s.x + fallen * WIND; H_[i * 3 + 1] = Math.max(0, y); H_[i * 3 + 2] = s.z;
      T_[i * 3] = s.x + (fallen - L) * WIND; T_[i * 3 + 1] = Math.max(0, y + L); T_[i * 3 + 2] = s.z;
      A_[i * 2] = y < 0 ? 0 : s.a; A_[i * 2 + 1] = s.w;
    }
    // the streak that brings each impact, traced back from its contact point
    let j = NAMB;
    for (const im of sim.impacts) {
      const dtI = im.t - sim.t; if (dtI < 0 || dtI > 0.1) continue; if (j >= NS) break;
      const S = surfaces[im.s];
      ps.set(im.x, sim.dishY(S, im.x, im.z), im.z).applyMatrix4(S.frame);
      const sp = 720, L = 13, h = dtI * sp;
      H_[j * 3] = ps.x - h * WIND; H_[j * 3 + 1] = ps.y + h; H_[j * 3 + 2] = ps.z;
      T_[j * 3] = ps.x - (h + L) * WIND; T_[j * 3 + 1] = ps.y + h + L; T_[j * 3 + 2] = ps.z;
      A_[j * 2] = 0.42; A_[j * 2 + 1] = 0.07; j++;
    }
    for (; j < NS; j++) A_[j * 2] = 0;
    aHead.needsUpdate = aTail.needsUpdate = aAW.needsUpdate = true;
  }

  const labelAnchors = [
    () => tmp.set(CAP.inset + 0.9, CAP.h * 0.6, 0).applyMatrix4(hKey.cap.matrixWorld),
    () => tmp.set(0.75, 0.3, 0).applyMatrix4(topH.matrixWorld),
    () => tmp.set(0.34, 0.5, 0).applyMatrix4(stem.matrixWorld),
    () => tmp.set(0.26, 0.2, 0).applyMatrix4(spring.matrixWorld),
    () => tmp.set(0.75, -0.2, 0).applyMatrix4(bottomH.matrixWorld),
    () => tmp.set(0, 0, 0).applyMatrix4(stem.matrixWorld),
  ];

  const keyLit = new Float32Array(K.length);
  let first: () => void; const firstFrame = new Promise<void>((r) => (first = r));
  let frames = 0;
  renderer.setAnimationLoop(() => {
    const t = clock.started ? (performance.now() - clock.t0) / 1000 : 0;
    explode = clamp01(window.scrollY / EXPLODE_PX);
    let n = 0;
    while (simT + DT <= t + 1e-6 && n++ < 40) step();
    if (n === 0) pose(simT);
    // lights on typed keys
    for (let i = 0; i < K.length; i++) {
      const k = K[i], l = litOf(k, simT) * (k === hKey ? 1 - sstep(0.25, 0.5, explode) : 1); keyLit[i] = l;
      if (k === hKey) (k.cap.material as THREE.MeshPhysicalMaterial).transmission = 1 - 0.32 * sstep(0.3, 0.9, explode);
      k.led.visible = l > 0.005;
      k.ledMat.color.copy(WARM).multiplyScalar(l * 7.5);
    }
    // camera: intro settle, pointer orbit, scroll dolly to the exploded switch
    const intro = ease(clamp01(simT / 2.6));
    const az = 0.07 * (1 - intro), el = 0.6 + 0.045 * intro, dist = 74 - 6 * (1 - intro);
    sph(az, el, dist, camPos).add(heroTarget);
    camLook.copy(heroTarget);
    camPos.x += -smooth.x * 2.6; camPos.y += smooth.y * 1.6;
    camLook.x += -smooth.x * 2.6 * 0.42; camLook.y += smooth.y * 1.6 * 0.42;
    const ce = ease(sstep(0, 0.62, explode));
    if (ce > 0) {
      hKey.group.getWorldPosition(tmp2); tmp2.y += 3.0;
      sph(-0.62, 0.42, 27, tmp).add(tmp2);
      camPos.lerp(tmp, ce); camLook.lerp(tmp2, ce);
    }
    camera.position.copy(camPos); camera.lookAt(camLook);
    // frame the board below the headline (shift the view, not the perspective)
    const offY = (0.11 - 0.13 * ce) * H, offX = (-0.02 - 0.06 * ce) * W;
    camera.setViewOffset(W, H, offX, -offY, W, H);
    blob.material.opacity = 0.72 - 0.25 * Math.abs(smooth.x);
    groundUniforms.uTime.value = sim.t;
    sim.ripples.forEach((r, i) => groundUniforms.uDrips.value[i].set(r.x, r.z, r.t, 1));
    drawDrops();
    drawStreaks(sim.t);
    renderer.render(scene, camera);
    // DOM state for this frame
    camera.updateMatrixWorld();
    const labels = labelAnchors.map((f, i) => {
      f(); tmp.project(camera);
      return { x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * H, on: sstep(0.62 + i * 0.05, 0.86 + i * 0.03, explode) };
    });
    onFrame({ t: simT, explode, letters: TYPE_AT.map((at) => ({ press: pressCurve(simT - at), lit: litCurve(simT - at) })), labels });
    if (++frames === 2) first();
    const st = [0, 0, 0, 0, 0, 0]; let rmax = 0; for (const d of sim.drops) { st[d.mode]++; if (d.mode < 2) rmax = Math.max(rmax, d.r); }
    (window as unknown as { __bstats: unknown }).__bstats = { t: simT, modes: st, rmax, ripples: sim.ripples.length, splashes: sim.splashes.length };
  });

  return {
    firstFrame,
    dispose() {
      renderer.setAnimationLoop(null); ro.disconnect();
      window.removeEventListener('mousemove', onMove); document.documentElement.removeEventListener('mouseleave', onLeave);
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose()); });
      env.dispose(); renderer.dispose();
    },
  };
}
