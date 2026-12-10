// Café Mehr hero: a CC0 photograph of an Irani chai glass sampled into a Three.js point cloud.
// Skill: MengTo 3d/hover-particle-dissolve. One brush function on the rest (home) position decides how far each grain
// lifts; grains split 65 / 26 / 9 % into hug, drift and travel; every offset is multiplied by exposure so the glass
// settles back exactly. Hit-testing uses the intact photo's alpha, never the moving grains. Here the brush leaves a
// trail (48 timed samples), so steam keeps peeling off behind the cursor and settles about two seconds later.
// Also: the grains pour in bottom-first at the start, steam wisps rise from the chai, and scrolling evaporates the glass.
import * as THREE from 'three';

export type Clock = { started: boolean; t0: number };
export type Layout = { x: number; y: number; w: number; h: number };   // CSS px box of the photo in the hero

const NT = 48;          // trail samples
const PRE = 1.3;        // the pour began this long before the tour's t=0, so frame 0 already has a quarter of a glass
const IMG = '/chai/chai-cloud.png';

export function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// The glass, measured on the crop (same numbers as scripts/assets/chai_prep.py): rim ellipse and a tapered body.
const RIM = { cx: 0.505, cy: 0.17, rx: 0.41, ry: 0.088 };
const BODY = { top: 0.17, bot: 0.93, l0: 0.1, r0: 0.91, taper: 0.17 };
export function inGlass(u: number, v: number) {
  const e = ((u - RIM.cx) / RIM.rx) ** 2 + ((v - RIM.cy) / RIM.ry) ** 2 < 1;
  const t = Math.min(1, Math.max(0, (v - BODY.top) / (BODY.bot - BODY.top)));
  return e || (v > BODY.top && v < BODY.bot && u > BODY.l0 + BODY.taper * t && u < BODY.r0 - BODY.taper * t);
}

const VERT = /* glsl */ `
  uniform float uTime, uScroll, uPx, uDist, uSize, uR;
  uniform vec3 uTrail[${NT}];
  attribute vec4 aColor;
  attribute vec4 aSeed;      // x: travel class, y: phase, z: jitter, w: height in the glass (0 bottom, 1 top)
  varying vec4 vColor;
  varying float vSoft;
  float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    vec3 p = position;
    float r1 = aSeed.x, r2 = aSeed.y, r3 = aSeed.z, b = aSeed.w;
    float n = vnoise(p.xy * 0.018);
    // hug 65 %, drift 26 %, travel 9 % (photo px)
    float hug = step(r1, 0.65), far = step(0.91, r1), mid = 1.0 - hug - far;
    float travel = hug * mix(2.0, 7.0, r2) + mid * mix(22.0, 70.0, r2) + far * mix(120.0, 290.0, r2);

    // 1. the pour: grains condense out of the air above and settle bottom-first, like a glass being filled
    float delay = 0.1 + b * 1.55 + r3 * 0.32 + n * 0.18;
    float a = clamp((uTime - delay) / (0.72 + r2 * 0.3), 0.0, 1.0);
    float ea = 1.0 - pow(1.0 - a, 3.0);
    float fly = 1.0 - ea;

    // 2. the brush trail: exposure = strongest (falloff x envelope) over the recent samples
    float e = 0.0; vec2 from = p.xy;
    for (int k = 0; k < ${NT}; k++) {
      vec3 s = uTrail[k];
      float age = uTime - s.z;
      if (age < 0.0 || age > 3.0) continue;
      float d = length(p.xy - s.xy) / uR + (n - 0.5) * 0.34;
      float f = 1.0 - smoothstep(0.3, 1.0, d);
      float env = smoothstep(0.0, 0.34, age) * exp(-max(age - 0.34, 0.0) * 1.75);
      float x = f * env;
      if (x > e) { e = x; from = s.xy; }
    }

    // 3. scroll: the glass evaporates from the rim down as the hero leaves
    float es = clamp(uScroll * 1.7 - (1.0 - b) * 0.7 - n * 0.12, 0.0, 1.0);
    es = es * es * (3.0 - 2.0 * es);

#ifdef GHOST
    // the photo held in place under the lifting grains, dimmed where they left: the surface thins, it never holes
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPx * 1.05 * (uDist / -mv.z);
    vColor = vec4(aColor.rgb * 0.92, aColor.a * smoothstep(0.02, 0.3, e) * 0.62 * step(0.999, a) * (1.0 - es));
    vSoft = 0.0;
#else
    vec3 start = vec3((r2 - 0.5) * 560.0 + sin(r1 * 41.0) * 110.0, 140.0 + r3 * 640.0, (r1 - 0.5) * 760.0);
    vec3 off = start * fly;
    off.x += sin(uTime * 2.1 + r2 * 6.283) * 70.0 * fly;

    vec2 away = p.xy - from; float al = length(away); away = al > 0.01 ? away / al : vec2(0.0, 1.0);
    float rise = travel * e;
    vec3 steam = vec3(0.0);
    steam.y += rise;
    // vapour curls more the higher it gets
    steam.x += (sin(uTime * 1.5 + r2 * 6.283 + p.y * 0.025) * (2.0 + rise * 0.22) + sin(uTime * 0.7 + r3 * 6.283) * rise * 0.12) * e + away.x * 6.0 * e * (1.0 - hug);
    steam.z += (r3 - 0.5) * travel * 0.8 * e;

    vec3 evap = vec3(sin(uTime * 1.3 + r2 * 6.283) * (14.0 + travel * 0.3), travel * 1.4 + 110.0 + r3 * 240.0, (r1 - 0.5) * 300.0) * es;

    vec4 mv = modelViewMatrix * vec4(p + off + steam + evap, 1.0);
    gl_Position = projectionMatrix * mv;
    float grow = 1.0 + hug * 0.3 * e + mid * 0.5 * e + far * 11.0 * e + es * (1.5 + 7.0 * far) + fly * (0.4 + 1.2 * far);
    gl_PointSize = uSize * uPx * (0.86 + 0.34 * r2) * grow * (uDist / -mv.z);

    vec3 cream = vec3(0.95, 0.9, 0.82);
    float m = clamp(max(max(e * (hug * 0.16 + mid * 0.5 + far), fly * 0.85), es * (0.6 + 0.4 * far)), 0.0, 1.0);
    vColor.rgb = mix(aColor.rgb, cream, m);
    float alpha = aColor.a;
    alpha *= 1.0 - e * (mid * 0.35 + far * 0.9);
    alpha *= mix(1.0, 0.3 + 0.45 * (1.0 - far), fly);
    alpha *= 1.0 - es * (0.75 + 0.2 * far);
    vColor.a = alpha;
    vSoft = clamp(e * far * 1.6 + es * (0.5 + 0.5 * far) * 1.3 + fly * 0.5, 0.0, 1.0);
#endif
  }`;

const FRAG = /* glsl */ `
  varying vec4 vColor;
  varying float vSoft;
  void main() {
    // a grain is a small disc with a soft rim; vapour is a gaussian puff, so many of them merge into haze
    vec2 c = gl_PointCoord - 0.5; float d = length(c);
    float disc = 1.0 - smoothstep(0.3, 0.5, d);
    float puff = exp(-dot(c, c) * 16.0);
    float a = vColor.a * mix(disc, puff, vSoft);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor.rgb, a);
  }`;

// Steam wisps: a pure function of time. Each particle belongs to one of seven columns that sway together.
const SVERT = /* glsl */ `
  uniform float uTime, uPx, uDist, uFade;
  uniform vec2 uRim, uRimR, uPtr;
  attribute vec4 aSeed;
  varying float vA;
  void main() {
    float col = floor(aSeed.x * 7.0);
    float T = 3.6 + fract(col * 0.37) * 1.8 + aSeed.y * 1.1;
    float k = fract(uTime / T + aSeed.z);
    // seven columns leave the liquid surface, rise past the rim and thin out above it
    float cx = (fract(col * 0.618 + 0.13) - 0.5) * 1.6;
    vec2 base = uRim + vec2(cx * uRimR.x + (aSeed.w - 0.5) * 22.0, (aSeed.y - 0.5) * uRimR.y);
    float rise = k * (150.0 + fract(col * 0.71) * 90.0);
    float sway = sin(uTime * (0.8 + fract(col * 0.29) * 0.5) + col * 1.9 + k * 4.6) * (4.0 + k * 30.0)
               + sin(uTime * 2.1 + aSeed.w * 6.283 + k * 8.0) * k * 9.0;
    vec3 p = vec3(base.x + sway, base.y + rise, (aSeed.w - 0.5) * 50.0);
    vec2 dp = p.xy - uPtr; float dl = length(dp);
    p.xy += dl > 1.0 ? dp / dl * 40.0 * exp(-dl * dl / 7000.0) * k : vec2(0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (10.0 + 46.0 * k) * (0.7 + 0.6 * aSeed.y) * uPx * (uDist / -mv.z);
    vA = smoothstep(0.0, 0.2, k) * (1.0 - smoothstep(0.42, 1.0, k)) * (0.05 + 0.06 * aSeed.w) * uFade;
  }`;
const SFRAG = /* glsl */ `
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float g = exp(-dot(c, c) * 14.0);
    gl_FragColor = vec4(vec3(0.95, 0.9, 0.82) * g * vA, g * vA);
  }`;

export async function createCloud(canvas: HTMLCanvasElement, clock: Clock, layout: () => Layout) {
  const img = new Image(); img.src = IMG; await img.decode();
  const IW = img.naturalWidth, IH = img.naturalHeight;
  const c2 = document.createElement('canvas'); c2.width = IW; c2.height = IH;
  const g2 = c2.getContext('2d', { willReadFrequently: true })!; g2.drawImage(img, 0, 0);
  const px = g2.getImageData(0, 0, IW, IH).data;
  const alphaAt = (u: number, v: number) => {
    const x = Math.floor(u * IW), y = Math.floor(v * IH);
    return x < 0 || y < 0 || x >= IW || y >= IH ? 0 : px[(y * IW + x) * 4 + 3] / 255;
  };

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(DPR);
  const scene = new THREE.Scene();
  const FOV = 22;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);

  // grains: one per kept pixel, homes in "photo px" (1 unit = 1 CSS px after the group scale), y up, origin at centre
  const rng = mulberry32(0x5ca1ab1e);
  const pos: number[] = [], col: number[] = [], seed: number[] = [];
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
    const i = (y * IW + x) * 4; const a = px[i + 3] / 255;
    if (a < 0.05) { rng(); rng(); rng(); continue; }
    const u = (x + 0.5) / IW, v = (y + 0.5) / IH;
    const g = inGlass(u, v);
    // a shallow cylinder for the glass, so the pointer parallax turns it like an object, not a flat photo
    const t = Math.min(1, Math.max(0, (v - BODY.top) / (BODY.bot - BODY.top)));
    const hw = (BODY.r0 - BODY.l0) / 2 - BODY.taper * t;
    const uu = (u - RIM.cx) / hw;
    const z = g ? Math.sqrt(Math.max(0, 1 - uu * uu)) * hw * IW * 0.22 : -26;
    pos.push(x + 0.5 - IW / 2, IH / 2 - (y + 0.5), z);
    col.push(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255, a);
    const b = 1 - Math.min(1, Math.max(0, (v - 0.08) / 0.86));
    seed.push(rng(), rng(), rng(), b);
  }
  const N = pos.length / 3;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 4));
  geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const trail = Array.from({ length: NT }, () => new THREE.Vector3(0, 0, -100));
  const U = {
    uTime: { value: PRE }, uScroll: { value: 0 }, uPx: { value: DPR }, uDist: { value: 1000 }, uSize: { value: 1.6 },
    uR: { value: 40 }, uTrail: { value: trail },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, transparent: true, depthTest: false, depthWrite: false });
  const ghostMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, defines: { GHOST: '' }, transparent: true, depthTest: false, depthWrite: false });
  const group = new THREE.Group();
  const ghost = new THREE.Points(geo, ghostMat); ghost.frustumCulled = false; ghost.renderOrder = 0;
  const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.renderOrder = 1;
  group.add(ghost, points);
  scene.add(group);

  // steam above the rim
  const NS = 900; const srng = mulberry32(0xc0ffee);
  const sseed = new Float32Array(NS * 4); for (let i = 0; i < NS * 4; i++) sseed[i] = srng();
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NS * 3), 3));
  sgeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(sseed, 4));
  const SU = { uTime: { value: PRE }, uPx: { value: DPR }, uDist: { value: 1000 }, uFade: { value: 0 },
    uRim: { value: new THREE.Vector2(0, (0.5 - 0.3) * IH) }, uRimR: { value: new THREE.Vector2(0.27 * IW, 0.05 * IH) },   // the liquid surface
    uPtr: { value: new THREE.Vector2(1e4, 1e4) } };
  const smat = new THREE.ShaderMaterial({ vertexShader: SVERT, fragmentShader: SFRAG, uniforms: SU, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const steam = new THREE.Points(sgeo, smat); steam.frustumCulled = false; steam.renderOrder = 2;
  group.add(steam);

  // pointer: the harness moves the real mouse; the first sighting snaps, then the lean is damped
  const ptr = { x: -1, y: -1, seen: false };
  const sm = { x: 0.5, y: 0.5 };
  const onMove = (e: MouseEvent) => {
    ptr.x = e.clientX; ptr.y = e.clientY;
    if (!ptr.seen) { ptr.seen = true; sm.x = e.clientX / innerWidth; sm.y = e.clientY / innerHeight; }
  };
  const onLeave = () => { ptr.x = -1; ptr.y = -1; };
  window.addEventListener('mousemove', onMove);
  document.addEventListener('mouseleave', onLeave);

  let W = 0, H = 0;
  const resize = () => {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.set(0, 0, (H / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    camera.updateProjectionMatrix();
    U.uDist.value = SU.uDist.value = camera.position.z;
  };
  resize();
  window.addEventListener('resize', resize);

  let head = 0, last = { x: 1e9, y: 1e9, t: -1 };
  let firstDone: () => void = () => {};
  const firstFrame = new Promise<void>((r) => { firstDone = r; });
  let frames = 0;

  const frame = () => {
    const now = clock.started ? (performance.now() - clock.t0) / 1000 : 0;
    const t = now + PRE;
    const L = layout();
    const s = L.h / IH;                                          // photo px -> CSS px
    const cx = L.x + L.w / 2, cy = L.y + L.h / 2 - scrollY;      // the hero scrolls, the canvas is fixed
    group.scale.setScalar(s);
    group.position.set(cx - W / 2, H / 2 - cy, 0);

    // damped lean toward the pointer (about 0.06 per 60 Hz frame)
    const tx = ptr.x < 0 ? 0.5 : ptr.x / W, ty = ptr.y < 0 ? 0.5 : ptr.y / H;
    sm.x += (tx - sm.x) * 0.06; sm.y += (ty - sm.y) * 0.06;
    group.rotation.set((sm.y - 0.5) * 0.09, (sm.x - 0.5) * 0.16, 0);

    // brush: hit-test the intact photo under the pointer, then lay a timed sample every 16 photo-px (or 0.1 s)
    if (ptr.x >= 0) {
      const u = (ptr.x - L.x) / L.w, v = (ptr.y + scrollY - L.y) / L.h;
      const hx = (u - 0.5) * IW, hy = (0.5 - v) * IH;
      SU.uPtr.value.set(hx, hy);
      if (alphaAt(u, v) > 0.3 && scrollY < H * 0.4 && clock.started) {
        const dx = hx - last.x, dy = hy - last.y;
        if (dx * dx + dy * dy > 16 * 16 || t - last.t > 0.1) {
          trail[head].set(hx, hy, t); head = (head + 1) % NT; last = { x: hx, y: hy, t };
        }
      }
    } else SU.uPtr.value.set(1e4, 1e4);

    U.uTime.value = SU.uTime.value = t;
    U.uScroll.value = Math.min(1, Math.max(0, scrollY / (H * 0.85)));
    U.uSize.value = s * 1.7;                                     // grain size in CSS px: a touch over the grain spacing
    SU.uFade.value = Math.min(1, Math.max(0, (t - 1.2) / 1.4)) * (1 - U.uScroll.value);
    const hidden = scrollY > H * 1.15;
    canvas.style.visibility = hidden ? 'hidden' : 'visible';
    if (!hidden) renderer.render(scene, camera);
    if (++frames === 2) firstDone();
  };
  renderer.setAnimationLoop(frame);

  return {
    firstFrame, grains: N,
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('mousemove', onMove); document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
      geo.dispose(); mat.dispose(); ghostMat.dispose(); sgeo.dispose(); smat.dispose(); renderer.dispose();
    },
  };
}
