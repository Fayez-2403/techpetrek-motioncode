import * as THREE from 'three';
import { NOISE, BEND as BEND_GLSL, SKY } from './glsl';
import { SKY_UNIFORMS, LIGHT_UNIFORMS, C, BEND } from './palette';

// The moving land is one heightfield, h(x, station). Heights are baked once on the CPU into a half-float heightmap that
// repeats every 5.12 km of road (a short cross-fade makes the period seamless). The mesh grid is snapped to whole 5 m
// rows: the GPU gets the remainder (mesh.position.z) and the integer cycle stays in JS (uSnap), so every vertex stays on
// the same terrain point while it travels; ridges at 150-650 m beside the road move with true perspective (near fast,
// far slow). Beyond the grid, a finite vista of snow peaks gets the skill's small closed camera-relative loop.
export const ROW = 5;
const Z_NEAR = 60, Z_FAR = -2560, X_MAX = 2600, PERIOD = 5120, BLEND = 640;
const NU = 384, NV = PERIOD / ROW;

// ---------- CPU noise (the same hash/value noise as the GLSL) ----------
const fract = (x: number) => x - Math.floor(x);
function hash12(px: number, py: number) {
  let x = fract(px * 0.1031), y = fract(py * 0.1031), z = fract(px * 0.1031);
  const d = x * (y + 33.33) + y * (z + 33.33) + z * (x + 33.33);
  x += d; y += d; z += d;
  return fract((x + y) * z);
}
function vnoise(px: number, py: number) {
  const ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash12(ix, iy), b = hash12(ix + 1, iy), c = hash12(ix, iy + 1), d = hash12(ix + 1, iy + 1);
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
}
function ridged(px: number, py: number) {
  let s = 0, a = 0.55, w = 1, x = px, y = py;
  for (let i = 0; i < 5; i++) {
    let n = 1 - Math.abs(vnoise(x, y) * 2 - 1); n *= n; s += a * n * w; w = Math.min(1, Math.max(0, n * 1.6));
    const nx = 1.6 * x - 1.2 * y, ny = 1.2 * x + 1.6 * y; x = nx; y = ny; a *= 0.5;
  }
  return s;
}
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function rawHeight(x: number, zt: number) {
  const ax = Math.abs(x), side = x < 0 ? -1 : 1;
  const plain = (vnoise(x * 0.03, zt * 0.026) - 0.5) * 3.0 + (vnoise(x * 0.12 + 7, zt * 0.12 + 7) - 0.5) * 0.6;
  let h = plain * ss(9, 50, ax);
  const r0 = (side > 0 ? 150 : 215) + 85 * (vnoise(zt * 0.0032, side * 7.3) - 0.5) * 2;
  let hn = 0;
  if (ax > r0 - 80) {
    hn = (side > 0 ? 150 : 105) * ridged(x * 0.0072 + side * 13.1, zt * 0.0058) * ss(r0, r0 + 120, ax);
    hn += 14 * ss(r0 - 70, r0 + 50, ax) * (0.55 + 0.45 * vnoise(zt * 0.018, side * 2.0));
  }
  const r1 = (side > 0 ? 560 : 700) + 170 * (vnoise(zt * 0.0016, side * 3.1) - 0.5) * 2;
  const hm = ax > r1 ? (side > 0 ? 470 : 400) * ridged(x * 0.0026 + side * 5.7, zt * 0.0022) * ss(r1, r1 + 420, ax) : 0;
  h += Math.max(hn, hm) + Math.min(hn, hm) * 0.3;
  return h;
}
function periodicHeight(x: number, zt: number) {
  const zm = ((zt % PERIOD) + PERIOD) % PERIOD;
  const h = rawHeight(x, zm);
  if (zm < PERIOD - BLEND) return h;
  const t = ss(0, 1, (zm - (PERIOD - BLEND)) / BLEND);
  return h * (1 - t) + rawHeight(x, zm - PERIOD) * t;
}
const xOfU = (u: number) => { const a = Math.abs(u); return Math.sign(u) * (64 * a + (X_MAX - 64) * a * a * a); };
function uOfX(x: number) {   // invert x = 64a + 2536a^3 (Newton)
  const ax = Math.min(X_MAX, Math.abs(x)); let a = Math.cbrt(ax / X_MAX);
  for (let i = 0; i < 4; i++) a -= (64 * a + (X_MAX - 64) * a * a * a - ax) / (64 + 3 * (X_MAX - 64) * a * a);
  return Math.sign(x) * Math.min(1, Math.max(0, a));
}

// the heightmap: NU columns across (in u, dense by the road), NV rows of 5 m along the road
const HEIGHTS = new Float32Array(NU * NV);
let baked = false;
function bake() {
  if (baked) return; baked = true;
  for (let j = 0; j < NV; j++) {
    const zt = j * ROW;
    for (let i = 0; i < NU; i++) HEIGHTS[j * NU + i] = periodicHeight(xOfU(-1 + ((i + 0.5) / NU) * 2), zt);
  }
}

/** Terrain height at lateral x and terrain station zt (= -station of the point): the baked map, bilinear. */
export function heightAt(x: number, zt: number) {
  bake();
  const s = (uOfX(x) * 0.5 + 0.5) * NU - 0.5, t = (((zt % PERIOD) + PERIOD) % PERIOD) / ROW;
  const i0 = Math.max(0, Math.min(NU - 1, Math.floor(s))), i1 = Math.min(NU - 1, i0 + 1), fs = Math.min(1, Math.max(0, s - i0));
  const j0 = Math.floor(t) % NV, j1 = (j0 + 1) % NV, ft = t - Math.floor(t);
  const a = HEIGHTS[j0 * NU + i0] * (1 - fs) + HEIGHTS[j0 * NU + i1] * fs, b = HEIGHTS[j1 * NU + i0] * (1 - fs) + HEIGHTS[j1 * NU + i1] * fs;
  return a * (1 - ft) + b * ft;
}

const SHADE = /* glsl */ `
uniform vec3 uSunColor, uHemiSky, uHemiGround;
uniform vec3 uSand, uSandDark, uScree, uStrata, uMauve, uSnow, uGravel;
uniform float uHaze;
vec3 groundAlbedo(vec2 tp, float h, float slope, float aa, float snowLine){
  float n1 = vnoise(tp * 0.045), n2 = vnoise(tp * 0.37 + 11.0), n3 = vnoise(tp * 0.009 + 4.0);
  vec3 sand = mix(uSandDark, uSand, 0.45 + 0.55 * n1) * (1.0 + (n2 - 0.5) * 0.34 * aa);
  float band = sin(h * 0.105 + n3 * 7.0) * 0.5 + 0.5;
  vec3 rock = mix(uScree, uStrata, smoothstep(0.2, 0.8, band));
  rock = mix(rock, uMauve, smoothstep(0.5, 0.95, vnoise(tp * 0.0032 + 3.0)) * 0.75);
  float rocky = smoothstep(0.10, 0.34, slope + smoothstep(25.0, 90.0, h) * 0.18);
  vec3 alb = mix(sand, rock, rocky);
  float snow = smoothstep(snowLine, snowLine + 70.0, h + 60.0 * (n3 - 0.5)) * (1.0 - smoothstep(0.42, 0.78, slope));
  return mix(alb, uSnow, snow);
}
vec3 litGround(vec3 alb, vec3 n){
  float ndl = max(dot(n, uSunDir), 0.0);
  vec3 amb = mix(uHemiGround, uHemiSky, n.y * 0.5 + 0.5);
  return alb * (uSunColor * ndl + amb) * 0.3183;
}
vec3 hazed(vec3 col, vec3 wpos){
  vec3 v = wpos - cameraPosition; float dist = length(v);
  float f = 1.0 - exp(-dist * uHaze);
  return mix(col, hazeColor(v / dist), f);
}
`;

function groundUniforms() {
  return {
    ...SKY_UNIFORMS, ...LIGHT_UNIFORMS, uBend: BEND,
    uSand: { value: new THREE.Color(C.sand) }, uSandDark: { value: new THREE.Color(C.sandDark) },
    uScree: { value: new THREE.Color(C.scree) }, uStrata: { value: new THREE.Color(C.strata) },
    uMauve: { value: new THREE.Color(C.mauve) }, uSnow: { value: new THREE.Color(C.snow) },
    uGravel: { value: new THREE.Color(C.gravel) }, uHaze: { value: 1.9e-4 },
  };
}

const FRAG_GROUND = /* glsl */ `
  varying vec3 vWorld; varying vec3 vNormal; varying vec2 vTerr; varying float vH;
  ${NOISE}
  ${SKY}
  ${SHADE}
`;

export function makeTerrain() {
  bake();
  const half = new Uint16Array(NU * NV);
  for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(HEIGHTS[i]);
  const tex = new THREE.DataTexture(half, NU, NV, THREE.RedFormat, THREE.HalfFloatType);
  tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;

  // columns dense by the road, sparse at the sides; rows every ROW metres
  const NC = 168, cols: number[] = [];
  for (let i = 0; i <= NC; i++) cols.push((i / NC) * 2 - 1);
  const rows: number[] = [];
  for (let z = Z_NEAR; z >= Z_FAR; z -= ROW) rows.push(z);
  const pos = new Float32Array(cols.length * rows.length * 3), au = new Float32Array(cols.length * rows.length);
  let k = 0, q = 0;
  for (const z of rows) for (const u of cols) { pos[k++] = xOfU(u); pos[k++] = 0; pos[k++] = z; au[q++] = u; }
  const idx: number[] = [];
  const W = cols.length;
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < W - 1; c++) {
    const a = r * W + c, b = a + 1, d = a + W, e = d + 1;
    idx.push(a, b, d, b, e, d);   // counter-clockwise from above: the ground faces up
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aU', new THREE.BufferAttribute(au, 1));
  geo.setIndex(idx);

  const uniforms = { ...groundUniforms(), uSnap: { value: 0 }, uHeight: { value: tex } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uSnap; uniform sampler2D uHeight;
      attribute float aU;
      varying vec3 vWorld; varying vec3 vNormal; varying vec2 vTerr; varying float vH;
      ${BEND_GLSL}
      float H(float u, float zt){ return texture2D(uHeight, vec2(u * 0.5 + 0.5, zt / ${PERIOD.toFixed(1)} + ${(0.5 / NV).toFixed(8)})).r; }
      float Xu(float u){ float a = abs(u); return sign(u) * (64.0 * a + ${(X_MAX - 64).toFixed(1)} * a * a * a); }
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float zt = position.z - uSnap;
        float fade = 1.0 - smoothstep(1500.0, 2450.0, -wp.z);
        float du = ${(2 / NU).toFixed(6)};
        float h0 = H(aU, zt);
        float dhx = (H(aU + du, zt) - H(aU - du, zt)) / max(0.05, Xu(aU + du) - Xu(aU - du));
        float dhz = (H(aU, zt + 5.0) - H(aU, zt - 5.0)) / 10.0;
        vNormal = normalize(vec3(-dhx * fade, 1.0, -dhz * fade));
        h0 *= fade;
        wp.y = h0 - 0.08;
        vH = h0; vTerr = vec2(position.x, zt);
        wp.xyz = bendW(wp.xyz);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      ${FRAG_GROUND}
      void main(){
        vec3 n = normalize(vNormal);
        float aa = clamp(1.0 - length(fwidth(vTerr)) * 0.9, 0.0, 1.0);
        float slope = 1.0 - n.y;
        vec3 alb = groundAlbedo(vTerr, vH, slope, aa, 330.0);
        float road = 1.0 - smoothstep(6.8, 13.0, abs(vTerr.x));
        alb = mix(alb, uGravel * (0.9 + 0.2 * vnoise(vTerr * 0.8)), road * 0.55);
        float g = vnoise(vTerr * vec2(1.7, 1.4));
        alb *= 1.0 - smoothstep(0.72, 0.9, g) * 0.35 * aa * (1.0 - slope);
        vec3 col = litGround(alb, n);
        gl_FragColor = vec4(hazed(col, vWorld), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return {
    mesh,
    update(travel: number) {   // travel = cumulative distance in metres
      const snap = Math.floor(travel / ROW) * ROW;
      mesh.position.z = travel - snap;   // the remainder
      uniforms.uSnap.value = snap;       // the integer cycle (in metres)
    },
  };
}

// Finite vista of snow peaks, 2.4-10.5 km away, baked once; it moves in a camera-relative closed loop
// (Cloud Pass: x = 1.2(1 - cos a), z = 12 sin a, a = 2 pi (t mod 140) / 140).
function vistaH(x: number, z: number) {
  const r = Math.hypot(x, z), rise = ss(2500, 4200, r);
  const massif = ridged(x * 0.00085 + 3.7, z * 0.00085 + 1.3), peaks = ridged(x * 0.0021 + 9.1, z * 0.0021 + 4.2);
  let h = (1150 * massif + 650 * peaks * massif) * rise;
  h *= 0.55 + 0.45 * ss(-0.2, 0.6, Math.sin(Math.atan2(x, -z) * 2.3 + 0.8));
  return h - 6;
}
export function makeVista() {
  const NA = 300, NR = 64;
  const pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NR; j++) {
    const v = j / NR, r = 2350 + (10500 - 2350) * Math.pow(v, 1.35);
    for (let i = 0; i <= NA; i++) {
      const a = (-125 + 250 * (i / NA)) * (Math.PI / 180), x = Math.sin(a) * r, z = -Math.cos(a) * r;
      pos.push(x, vistaH(x, z), z);
    }
  }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
    const a = j * (NA + 1) + i, b = a + 1, d = a + NA + 1, e = d + 1;
    idx.push(a, b, d, b, e, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: groundUniforms(),
    vertexShader: /* glsl */ `
      varying vec3 vWorld; varying vec3 vNormal; varying vec2 vTerr; varying float vH;
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormal = normal; vH = position.y; vTerr = position.xz; vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      ${FRAG_GROUND}
      void main(){
        vec3 n = normalize(vNormal);
        float slope = 1.0 - n.y;
        vec3 alb = groundAlbedo(vTerr, vH * 0.45, slope, 0.0, 330.0);
        float snow = smoothstep(720.0, 860.0, vH + 120.0 * (vnoise(vTerr * 0.004) - 0.5)) * (1.0 - smoothstep(0.5, 0.85, slope));
        alb = mix(alb, uSnow, snow);
        vec3 col = litGround(alb, n);
        gl_FragColor = vec4(hazed(col, vWorld), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return {
    mesh,
    update(time: number) {
      const a = (2 * Math.PI * (time % 140)) / 140;
      mesh.position.set(1.2 * (1 - Math.cos(a)), 0, 12 * Math.sin(a));
    },
  };
}
