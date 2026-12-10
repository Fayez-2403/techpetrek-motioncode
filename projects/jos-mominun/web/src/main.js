// "To whom belongs the earth?" Al-Mu'minun 23:89, 84-87 (Journals of Sunnah).
// One page, one timeline (public/timeline.json from scripts/data.py). The recitation is the reference reel's own audio,
// added in Instagram; this page is silent. seek(t) is a pure function of t: no clocks, no unseeded random.
//
// 0.00-4.32  3D: the night side of the Earth from orbit (NASA Blue Marble + Black Marble), the real Milky Way and star map
//            (NASA SVS Deep Star Maps), the December sun rising over the limb
// 4.32-10.24 3D: pull back through the flare to the whole Earth; the night half lights up on "wa man fiha"
// 10.24-23.02 real photos: Apollo 8 Earthrise (match dissolve), Cassini Saturn, Webb Pillars, Hubble M51, Webb Deep Field
// 23.02-25.40 3D: back to the Earth, arriving at the opening orbit (the reel loops)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), PX = H / 1920;
const COVER = Q.has('cover');
const D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const e5 = (x) => 1 - Math.pow(1 - clamp(x), 5);                 // land: most travel early, long tail
const e3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
const eIn = (x) => Math.pow(clamp(x), 3);                        // leave: accelerate
const eIO = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eIO5 = (x) => { x = clamp(x); return x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2; };
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

function dirLL(lon, lat) {                                       // matches SphereGeometry's uv: lon -180 at u = 0
  const phi = (lon + 180) * D2R, la = lat * D2R;
  return new THREE.Vector3(-Math.cos(phi) * Math.cos(la), Math.sin(la), Math.sin(phi) * Math.cos(la));
}
const SUN = dirLL(-25, -23.44);                                  // December sun (declination -23.4)
const SKY_RA0 = 295;                                             // world lon = RA - 295: the sun sits at RA 18h

async function main() {
  const TL = await (await fetch('timeline.json')).json();
  const STARS = (await (await fetch('tex/stars.json')).json()).stars;
  for (const [fam, url, desc] of [['AmiriQuran', 'fonts/AmiriQuran-Regular.ttf', {}], ['Cormorant', 'fonts/Cormorant-VF.ttf', { weight: '300 700' }],
    ['Cormorant', 'fonts/Cormorant-Italic-VF.ttf', { weight: '300 700', style: 'italic' }]]) {
    const ff = new FontFace(fam, `url(${url})`, desc); await ff.load(); document.fonts.add(ff);
  }

  // ---------- renderer ----------
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  const gl = renderer.getContext(); const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  window.GL_RENDERER = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?';
  const ANISO = renderer.capabilities.getMaxAnisotropy();
  const loader = new THREE.TextureLoader();
  const tex = (u, srgb) => new Promise((res, rej) => loader.load(u, (t) => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = ANISO; res(t);
  }, undefined, () => rej(new Error('texture ' + u))));
  const [tDay, tLights, tOcean, tClouds, tMW, ...tPlates] = await Promise.all([
    tex('tex/day.jpg', true), tex('tex/lights.jpg'), tex('tex/ocean.png'), tex('tex/clouds.jpg'), tex('tex/milkyway.jpg', true),
    tex('img/earthrise.jpg'), tex('img/saturn.jpg'), tex('img/pillars.jpg'), tex('img/m51.jpg'), tex('img/deepfield.jpg')]);
  // plates are raw sRGB and drawn after the OutputPass: the photos are shown as published (no tone curve, no bloom)
  tClouds.wrapS = THREE.RepeatWrapping;
  const PLATE = Object.fromEntries(['earthrise', 'saturn', 'pillars', 'm51', 'deepfield'].map((k, i) => [k, tPlates[i]]));

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000);
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.005, 400); scene.add(camera);

  // ---------- sky: NASA SVS Deep Star Maps 2020 (equatorial). RA = (0.5 - u) * 360, Dec = (0.5 - v) * 180 ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { tMW: { value: tMW }, uGain: { value: 0.3 }, uRA0: { value: SKY_RA0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tMW; uniform float uGain, uRA0; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float lat = asin(clamp(d.y, -1.0, 1.0)); float phi = atan(d.z, -d.x);
        float lon = degrees(phi) - 180.0; float ra = lon + uRA0; float u = fract(0.5 - ra / 360.0); float v = 0.5 - degrees(lat) / 180.0;
        vec3 c = texture2D(tMW, vec2(u, 1.0 - v)).rgb; c = pow(c, vec3(1.7)); c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.6) * uGain; gl_FragColor = vec4(c, 1.0); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 96, 48), skyMat); scene.add(sky);

  const sp = new Float32Array(STARS.length * 3), sm = new Float32Array(STARS.length), sc = new Float32Array(STARS.length * 3);
  STARS.forEach(([u, v, m, r, g, b], i) => {
    const ra = (0.5 - u) * 360, dec = (0.5 - v) * 180; const d = dirLL(ra - SKY_RA0, dec).multiplyScalar(190);
    sp.set([d.x, d.y, d.z], i * 3); sm[i] = m; sc.set([r, g, b], i * 3);
  });
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aMag', new THREE.BufferAttribute(sm, 1));
  sg.setAttribute('aCol', new THREE.BufferAttribute(sc, 3));
  const starMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uGain: { value: 1 }, uPx: { value: PX } },
    vertexShader: `attribute float aMag; attribute vec3 aCol; uniform float uPx; varying float vM; varying vec3 vC;
      void main(){ vM = aMag; vC = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp((2.2 + 4.2 * sqrt(aMag)) * uPx * 1.6, 1.5, 14.0); }`,
    fragmentShader: `uniform float uGain; varying float vM; varying vec3 vC;
      void main(){ vec2 q = gl_PointCoord - 0.5; float d = dot(q, q) * 4.0; float a = exp(-d * 5.5);
        vec3 c = mix(vec3(1.0), vC, 0.55) * a * (0.35 + 1.6 * vM) * uGain; gl_FragColor = vec4(c, 1.0); }`,
  });
  scene.add(new THREE.Points(sg, starMat));

  // ---------- sun ----------
  const sunMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uGain: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uGain; varying vec2 vUv; void main(){ float r = length(vUv - 0.5) * 2.0;
      float core = smoothstep(0.26, 0.2, r) * 60.0; float halo = exp(-r * r * 22.0) * 6.0 + exp(-r * 5.0) * 0.6;
      gl_FragColor = vec4(vec3(1.0, 0.93, 0.82) * (core + halo) * uGain, 1.0); }`,
  });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sunMat);
  sun.position.copy(SUN).multiplyScalar(150); sun.scale.setScalar(150 * Math.tan(0.27 * D2R) * 2 / 0.23); scene.add(sun);

  // ---------- Earth ----------
  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      tDay: { value: tDay }, tLights: { value: tLights }, tOcean: { value: tOcean }, tClouds: { value: tClouds },
      uSun: { value: SUN.clone() }, uCam: { value: new THREE.Vector3() }, uCloud: { value: 0 }, uLights: { value: 1 }, uRot: { value: 0 },
    },
    vertexShader: `varying vec3 vN; varying vec3 vP; varying vec2 vUv;
      void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D tDay, tLights, tOcean, tClouds; uniform vec3 uSun, uCam; uniform float uCloud, uLights;
      varying vec3 vN; varying vec3 vP; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
      float clouds(vec2 uv){ float c0 = texture2D(tClouds, uv).r; float d = fbm(uv * vec2(260.0, 130.0));
        return smoothstep(0.2, 0.86, c0 * (0.8 + 0.42 * d)); }
      void main(){
        vec3 N = normalize(vN), V = normalize(uCam - vP), L = normalize(uSun);
        float NL = dot(N, L), diff = max(NL, 0.0), lit = smoothstep(-0.03, 0.2, NL);
        vec3 day = texture2D(tDay, vUv).rgb; float ocean = texture2D(tOcean, vUv).r;
        vec2 cuv = vec2(vUv.x + uCloud, vUv.y);
        float cl = clouds(cuv);
        float shadow = clouds(cuv + vec2(0.0012, -0.0006)) * 0.5;   // cloud shadows on the ground
        vec3 alb = mix(day, day * vec3(0.7, 0.88, 1.12), ocean * 0.6) * (1.0 - shadow * (1.0 - cl));
        vec3 col = alb * diff * 1.55 * lit;
        vec3 Hh = normalize(L + V); float nh = max(dot(N, Hh), 0.0);
        col += vec3(1.0, 0.9, 0.75) * (pow(nh, 220.0) * 7.0 + pow(nh, 22.0) * 0.12) * ocean * (1.0 - cl) * lit;
        vec3 ccol = vec3(1.0, 0.99, 0.97) * diff * 1.7 * lit;
        col = mix(col, ccol, cl);
        float tw = smoothstep(-0.07, 0.0, NL) * (1.0 - smoothstep(0.0, 0.1, NL));
        col += vec3(1.0, 0.42, 0.14) * tw * (0.006 + 0.03 * cl);
        float li = texture2D(tLights, vUv).r; float night = 1.0 - smoothstep(-0.16, 0.05, NL);
        float lc = max(li - 0.03, 0.0) / 0.97;                                // drop the faint fill, keep bright cores
        col += vec3(1.0, 0.58, 0.25) * (pow(lc, 1.9) * 2.4 + lc * 0.05) * night * (1.0 - 0.85 * cl) * uLights;
        col += vec3(0.005, 0.007, 0.011) * (0.25 + 1.4 * cl) * (1.0 - lit);     // faint moonlit cloud tops
        float mu = max(dot(N, V), 0.0), fr = pow(1.0 - mu, 3.0);
        col = col * (1.0 - fr * 0.35) + vec3(0.1, 0.26, 0.72) * fr * smoothstep(-0.25, 0.45, NL) * 1.1;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 384, 192), earthMat); scene.add(earth);

  // Atmosphere: back faces of a shell; each ray is shaded by its tangent point (height, sunlight, forward scattering).
  const atmMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uSun: { value: SUN.clone() }, uCam: { value: new THREE.Vector3() }, uGain: { value: 1 } },
    vertexShader: `varying vec3 vP; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 uSun, uCam; uniform float uGain; varying vec3 vP;
      void main(){
        vec3 dir = normalize(vP - uCam); float tca = dot(-uCam, dir); vec3 T = uCam + dir * tca; float h = length(T);
        if (tca < 0.0 || h < 0.999) { gl_FragColor = vec4(0.0); return; }
        float dens = exp(-(h - 1.0) / 0.0068);
        vec3 L = normalize(uSun); float sl = dot(T / h, L);
        float lit = smoothstep(-0.3, 0.1, sl); float red = 1.0 - smoothstep(-0.1, 0.32, sl);
        float mu = dot(dir, L), g = 0.8; float hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5) / 12.566;
        vec3 rc = mix(vec3(0.22, 0.48, 1.0), vec3(1.0, 0.4, 0.1), red * 0.9);
        vec3 col = (rc * 0.75 * (1.0 + mu * mu) * 0.95 + vec3(1.0, 0.74, 0.5) * hg * 0.9) * lit * dens;
        gl_FragColor = vec4(col * uGain, 1.0);
      }`,
  });
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.04, 256, 128), atmMat); scene.add(atm);

  // ---------- photo plates (orthographic, 1080x1920 units) ----------
  const pscene = new THREE.Scene();
  const pcam = new THREE.OrthographicCamera(0, 1080, 0, -1920, -10, 10);
  const plateMat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { map: { value: tPlates[0] }, uOp: { value: 0 }, uFeather: { value: 0.0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform float uOp, uFeather; varying vec2 vUv;
      void main(){ vec4 c = texture2D(map, vUv); float e = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float a = uFeather > 0.0 ? smoothstep(0.0, uFeather, e) : 1.0; gl_FragColor = vec4(c.rgb, uOp * a); }`,
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), plateMat); pscene.add(plate);

  // ---------- post ----------
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); composer.setSize(W, H);
  const rp3 = new RenderPass(scene, camera);
  const rpP = new RenderPass(pscene, pcam); rpP.clear = false; rpP.clearDepth = true;
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.55, 0.92);
  const grade = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uFrame: { value: 0 }, uGrain: { value: 0.035 }, uVig: { value: 0.32 },
      uZoom: { value: 0 }, uZoomC: { value: new THREE.Vector2(0.5, 0.5) }, uSunUv: { value: new THREE.Vector2(0.5, 0.8) },
      uFlare: { value: 0 }, uFlash: { value: 0 }, uAspect: { value: W / H }, uFlashUv: { value: new THREE.Vector2(0.5, 0.8) },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes, uZoomC, uSunUv, uFlashUv; uniform float uFrame, uGrain, uVig, uZoom, uFlare, uFlash, uAspect;
      varying vec2 vUv;
      void main(){
        vec2 uv = vUv; vec3 c;
        if (uZoom > 0.001) { vec3 acc = vec3(0.0); for (int i = 0; i < 12; i++) { float k = float(i) / 11.0;
            acc += texture2D(tDiffuse, uZoomC + (uv - uZoomC) * (1.0 - uZoom * k)).rgb; } c = acc / 12.0; }
        else c = texture2D(tDiffuse, uv).rgb;
        if (uFlare > 0.001) {
          vec2 d = (uv - uSunUv) * vec2(uAspect, 1.0); float r = length(d);
          float glow = exp(-r * r * 160.0) * 0.6 + exp(-r * 10.0) * 0.12;
          float streak = exp(-abs(d.y) * 320.0) * exp(-abs(d.x) * 2.6) * 0.9;
          float ang = atan(d.y, d.x); float spikes = pow(abs(cos(ang * 3.0 + 0.4)), 140.0) * exp(-r * 7.0) * 0.6;
          float ring = exp(-pow((r - 0.2) * 30.0, 2.0)) * 0.045;
          vec3 fl = vec3(1.0, 0.86, 0.66) * (glow + spikes) + vec3(0.72, 0.82, 1.0) * streak + vec3(0.55, 0.85, 0.75) * ring;
          vec2 axis = vec2(0.5) - uSunUv;
          for (int i = 1; i < 5; i++) { vec2 gp = uSunUv + axis * (0.55 * float(i)); float gr = length((uv - gp) * vec2(uAspect, 1.0));
            fl += mix(vec3(0.45, 0.7, 1.0), vec3(1.0, 0.6, 0.35), float(i) / 4.0) * exp(-gr * gr * (700.0 / float(i))) * 0.05; }
          c += fl * uFlare;
        }
        if (uFlash > 0.001) { vec2 d = (uv - uFlashUv) * vec2(uAspect, 1.0); float r = length(d);
          c += vec3(1.0, 0.94, 0.84) * uFlash * exp(-r * r * mix(26.0, 0.9, uFlash)); }
        vec2 q = uv - 0.5; float v = smoothstep(0.32, 0.92, length(q * vec2(1.0, 0.78))); c *= 1.0 - uVig * v;
        float n = fract(sin(dot(floor(uv * uRes) + uFrame * vec2(17.13, 7.77), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        c += n * uGrain;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  composer.addPass(rp3); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(rpP); composer.addPass(grade);

  // ---------- cameras ----------
  const Pv = (() => { const s0 = dirLL(128, 26).negate(); return s0.sub(SUN.clone().multiplyScalar(s0.dot(SUN))).normalize(); })();
  const vA = (a) => SUN.clone().multiplyScalar(Math.cos(a)).add(Pv.clone().multiplyScalar(Math.sin(a)));
  const gam = (r) => Math.asin(1 / r);
  const roll1 = (t) => (6.5 - 0.9 * t) * D2R;
  function orbitPose(r, th, look, roll) {          // th: angle sun -> Earth centre; look: angle sun -> view axis
    const pos = vA(th).multiplyScalar(-r), D = vA(look), U = vA(look - Math.PI / 2);
    U.applyAxisAngle(D, roll);
    return { pos, D, U };
  }
  function camS1(t) { const r = 2.05 - 0.03 * t; return orbitPose(r, gam(r) + (-3.5 + 4.7 * t / 4.32) * D2R, 15 * D2R, roll1(t)); }
  function camS8(t) {
    const tau = t - TL.duration, u = clamp(-tau / (TL.duration - TL.scenes[7].f0 / TL.fps));
    const r = 2.05 - 0.03 * tau + 18 * u * u * u;
    const th = gam(r) - (3.5 - 2.0 * u) * D2R;
    const look = mix(15 * D2R, th + 6 * D2R, Math.pow(u, 1.5));
    return orbitPose(r, th, look, roll1(tau) + 14 * D2R * u * u);
  }
  function lookPose(pos, target, pitch, roll) {   // pitch > 0: the target sits above the frame centre
    const f = target.clone().sub(pos).normalize();
    const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
    const u = new THREE.Vector3().crossVectors(r, f).normalize();
    u.applyAxisAngle(f, roll); r.applyAxisAngle(f, roll);
    f.applyAxisAngle(r, -pitch); u.applyAxisAngle(r, -pitch);
    return { pos, D: f, U: u };
  }
  const O = new THREE.Vector3();
  const pxToAng = (py) => Math.atan((960 - py) / 960 * Math.tan(25 * D2R));     // screen y (1080x1920 units) -> pitch
  const distFor = (rpx) => 1 / Math.sin(Math.atan(rpx / 960 * Math.tan(25 * D2R)));
  function camS2(t) {
    const push = e3(lin(t, 7.74, 9.7));
    const back = eIO(lin(t, 9.62, 10.24));
    const rpx = mix(mix(403, 418, push), 226, back), cy = mix(620, 740, back);
    const d = distFor(rpx);
    const lon = mix(60, 66, lin(t, 4.3, 10.24)), lat = mix(16, 19, lin(t, 4.3, 10.24));
    const pos = dirLL(lon, lat).multiplyScalar(d);
    return lookPose(pos, O, pxToAng(cy), mix(-8, Q.has('roll') ? +Q.get('roll') : -48, back) * D2R);
  }
  const _m = new THREE.Matrix4(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
  const quatOf = (p) => { _m.lookAt(p.pos, p.pos.clone().add(p.D), p.U); return new THREE.Quaternion().setFromRotationMatrix(_m); };
  function setCam(p, q) { camera.position.copy(p.pos); if (q) camera.quaternion.copy(q); else camera.quaternion.copy(quatOf(p)); camera.updateMatrixWorld(); }

  // ---------- plates ----------
  const PL = {   // anchor (image px) placed at screen (cx, cy), scale s, rotation rot (deg); k = 0..1 through the scene
    earthrise: (k) => ({ ax: 1700, ay: 1606, s: mix(1.0, 1.06, k), cx: 540, cy: mix(740, 728, k), rot: 6.4 }),   // rot levels the lunar horizon
    saturn: (k) => ({ ax: 1750, ay: 1300, s: mix(0.37, 0.405, e3(k)), cx: 540, cy: 640, rot: mix(-2.5, 0.5, k), feather: 0.02 }),
    pillars: (k) => { const s = mix(0.585, 0.6, k), e = eIO(k); return { ax: 1154.5, ay: 2000, s, cx: 540, cy: mix(1920 - 2000 * s, 2000 * s, e), rot: 0 }; },
    m51: (k) => ({ ax: 2012, ay: 1725, s: mix(0.71, 0.8, e3(k)), cx: 540, cy: 620, rot: mix(0, 3, k) }),
    deepfield: (k, t, f1) => { const zt = lin(t, f1 - 0.2, f1); return { ax: 1861, ay: 1874, s: mix(0.66, 0.76, k) * (1 + 1.4 * eIn(zt)), cx: 540, cy: 760, rot: 0, zoom: 0.4 * eIn(zt) }; },
  };
  function placePlate(id, k, t, f1) {
    const tx = PLATE[id], p = PL[id](k, t, f1);
    plateMat.uniforms.map.value = tx; plateMat.uniforms.uFeather.value = p.feather || 0;
    const iw = tx.image.width, ih = tx.image.height;
    plate.scale.set(iw * p.s, ih * p.s, 1);
    const r = p.rot * D2R, ox = (iw / 2 - p.ax) * p.s, oy = (p.ay - ih / 2) * p.s;    // plate centre relative to the anchor
    plate.position.set(p.cx + ox * Math.cos(r) - oy * Math.sin(r), -(p.cy) + ox * Math.sin(r) + oy * Math.cos(r), 0);
    plate.rotation.z = r;
    return p;
  }

  // ---------- overlay (DOM) ----------
  const ov = document.getElementById('ov'); ov.style.transform = `scale(${PX})`;
  const stage = document.getElementById('stage'); stage.style.width = W + 'px'; stage.style.height = H + 'px'; stage.style.overflow = 'hidden';
  const el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || ov).appendChild(e); return e; };
  const scrim = el('div', 'scrim'); const scrim2 = el('div', 'scrim2'); el('div', 'topscrim');
  const SCRIM2 = { orbit: 0.9, earth: 0.3, earthrise: 0.25, saturn: 0, pillars: 1, m51: 1, deepfield: 0.55, return: 0.45 };
  const brand = el('div', 'brand', `<div class="disc"><img src="logo/journals-of-sunnah_512.png"></div><div class="handle">@journals_of_sunnah</div>`);
  const splitWords = (s) => s.match(/\S+\s*/g) || [];
  const curly = (s) => s.replace(/(^|[\s\[(])"/g, '$1“').replace(/"/g, '”');
  const BL = TL.ayahs.map((a) => {
    const blk = el('div', 'blk');
    const ar = el('div', 'ar', null, blk);
    const aw = a.words.map((w, i) => { const s = el('span', 'w', w.ar, ar); ar.appendChild(document.createTextNode(i < a.words.length - 1 ? ' ' : ' ')); return s; });
    const mk = el('span', 'mk', '۝' + a.num, ar);
    const en = el('div', 'en', null, blk);
    const ew = []; a.en.forEach((piece) => splitWords(curly(piece.text)).forEach((wd, j) => ew.push({ s: el('span', 'w', wd.replace(/ $/, '&nbsp;'), en), t: a.words[piece.w].t, j })));
    const lab = el('div', 'lab', `Tafsir Ibn Kathir · ${a.ref}`, blk);
    const tf = el('div', 'tf', null, blk);
    const tw = splitWords(a.tafsir).map((wd) => el('span', 'w', wd.replace(/ $/, '&nbsp;'), tf));
    return { a, blk, aw, mk, ew, lab, tw };
  });
  let cov = null;
  if (COVER) {
    BL.forEach((b) => (b.blk.style.display = 'none'));
    const a84 = TL.ayahs.find((a) => a.n === 84);
    cov = el('div', 'cov', `<div class="t-ar">${a84.words.map((w) => w.ar).join(' ')} <span class="mk">۝${a84.num}</span></div>
      <div class="t-en">${curly(a84.en_full)}</div><div class="t-ref">Al-Muʾminūn 23:84–89 · Tafsir Ibn Kathir</div>`);
  }

  function drawText(t) {
    for (const b of BL) {
      const { a } = b; const t0 = a.f0 / TL.fps, t1 = a.f1 / TL.fps;
      const inA = a.f0 === 0 ? 1 : e3(lin(t, t0, t0 + 0.2));
      const outA = a.f1 >= TL.frames ? 1 : 1 - eIn(lin(t, t1 - 0.17, t1));
      const vis = t >= t0 - 1e-6 && t < t1 + 1e-6 ? inA * outA : 0;
      b.blk.style.opacity = vis.toFixed(3);
      if (vis <= 0) { b.blk.style.visibility = 'hidden'; continue; }
      b.blk.style.visibility = 'visible';
      b.blk.style.transform = `translateY(${((1 - inA) * 10 - (1 - outA) * 8).toFixed(2)}px)`;
      a.words.forEach((w, i) => {
        const on = e3(lin(t, w.t - 0.033, w.t + 0.12));
        const next = i + 1 < a.words.length ? a.words[i + 1].t : w.end + 0.6;
        const gold = on * (1 - smooth(lin(t, next, next + 0.35)));
        const s = b.aw[i]; s.style.opacity = (0.34 + 0.66 * on).toFixed(3);
        const c = [mix(244, 236, gold), mix(235, 207, gold), mix(221, 146, gold)].map(Math.round);
        s.style.color = `rgb(${c.join(',')})`;
        s.style.textShadow = gold > 0.01 ? `0 0 ${(26 * gold).toFixed(1)}px rgba(233,200,130,${(0.55 * gold).toFixed(3)}), 0 3px 20px rgba(0,0,0,0.9)` : '';
        s.style.transform = `translateY(${((1 - on) * 6).toFixed(2)}px)`;
      });
      const last = a.words[a.words.length - 1];
      b.mk.style.opacity = (0.34 + 0.66 * e3(lin(t, last.t + 0.2, last.t + 0.5))).toFixed(3);
      for (const w of b.ew) {
        const k = e3(lin(t, w.t - 0.033 + w.j * 0.05, w.t + 0.13 + w.j * 0.05));
        w.s.style.opacity = k.toFixed(3); w.s.style.transform = `translateY(${((1 - k) * 10).toFixed(2)}px)`;
        w.s.style.filter = k < 0.99 ? `blur(${((1 - k) * 4).toFixed(2)}px)` : '';
      }
      const tt = a.words[0].t + 0.55;
      b.lab.style.opacity = e3(lin(t, tt - 0.1, tt + 0.15)).toFixed(3);
      b.tw.forEach((s, j) => { const k = e3(lin(t, tt + j * 0.034, tt + j * 0.034 + 0.2)); s.style.opacity = (k * 0.92).toFixed(3);
        s.style.transform = `translateY(${((1 - k) * 8).toFixed(2)}px)`; });
    }
  }

  // ---------- update ----------
  const SC = TL.scenes; const FPS = TL.fps;
  const sceneAt = (f) => SC.find((s) => f >= s.f0 && f < s.f1) || SC[SC.length - 1];
  const sunScreen = new THREE.Vector3();
  // where the sun rose: the flash stays centred there while the camera swings away under it
  setCam(camS1(3.7)); const RISE = SUN.clone().multiplyScalar(150).project(camera); const RISE_UV = new THREE.Vector2(RISE.x * 0.5 + 0.5, RISE.y * 0.5 + 0.5);
  function update(t) {
    const f = Math.round(t * FPS); const S = sceneAt(f);
    const k = (f - S.f0) / Math.max(1, S.f1 - S.f0);
    let threeOn = ['orbit', 'earth', 'return'].includes(S.id) || (S.id === 'earthrise' && t < 10.4);
    let plateOp = 0, zoom = 0, flash = 0, lightsG = 1, skyG = 0.14, starG = 1, bloomS = 0.3;

    // Earth spin and cloud drift: continuous through the loop (the return scene runs on t - duration)
    const tl = S.id === 'return' ? t - TL.duration : t;
    // the whole-Earth shot (4.2-10.4 s) turns 8 deg more, eased in and out, so the hero shot is never held (look.py v1: 4.9 s static)
    const spinX = S.id === 'return' ? 0 : 8 * smooth(lin(t, 4.2, 10.4));
    earth.rotation.y = D2R * (0.9 * tl + spinX); earthMat.uniforms.uCloud.value = 0.00045 * tl;

    if (S.id === 'return') skyG = 0.09;
    if (S.id === 'orbit' || S.id === 'earth' || (S.id === 'earthrise' && threeOn)) {
      const p1 = camS1(t), p2 = camS2(Math.max(t, 4.3));
      const b = eIO5(lin(t, 3.72, 5.06));
      if (b <= 0) setCam(p1);
      else if (b >= 1) setCam(p2);
      else {
        const rr = Math.exp(mix(Math.log(p1.pos.length()), Math.log(p2.pos.length()), b));
        const dir = p1.pos.clone().normalize().lerp(p2.pos.clone().normalize(), b).normalize();
        _q1.copy(quatOf(p1)); _q2.copy(quatOf(p2));
        setCam({ pos: dir.multiplyScalar(rr) }, _q1.slerp(_q2, b));
      }
      flash = mix(0, 0.85, eIn(lin(t, 3.55, 4.28))) * (1 - e5(lin(t, 4.36, 5.0)));
      lightsG = 1 + 0.75 * smooth(lin(t, 5.62, 6.7));
      skyG = mix(0.14, 0.05, smooth(lin(t, 4.2, 5.2))); starG = mix(1, 0.5, smooth(lin(t, 4.2, 5.2)));
      bloomS = 0.3 + 0.9 * flash;
      zoom = 0.14 * Math.sin(Math.PI * lin(t, 4.05, 4.75)) ** 2;            // motion blur at the fastest part of the swing
      if (S.id === 'earthrise') { plateOp = smooth(lin(t, 10.17, 10.37)); placePlate('earthrise', k, t); }
    } else if (S.id === 'return') {
      setCam(camS8(t));
      zoom = 0.3 * (1 - e3(lin(t, S.f0 / FPS, S.f0 / FPS + 0.16)));
    } else {
      const p = placePlate(S.id, k, t, S.f1 / FPS); plateOp = 1; zoom = p.zoom || 0;
    }
    if (S.id === 'earthrise' && !threeOn) { plateOp = 1; placePlate('earthrise', k, t); }

    for (const o of [earth, atm, sky, sun]) o.visible = threeOn;
    earthMat.uniforms.uCam.value.copy(camera.position); atmMat.uniforms.uCam.value.copy(camera.position);
    earthMat.uniforms.uLights.value = lightsG;
    sun.quaternion.copy(camera.quaternion);

    // sun visibility from the camera (analytic: the Earth is a sphere at the origin)
    const C = camera.position, r = C.length();
    const beta = Math.acos(clamp(SUN.dot(C.clone().negate().normalize()), -1, 1)), g = Math.asin(1 / r);
    const vis = threeOn ? smooth(lin(beta, g - 0.25 * D2R, g + 0.35 * D2R)) : 0;
    sunScreen.copy(SUN).multiplyScalar(150).project(camera);
    const onScreen = sunScreen.z < 1 && Math.abs(sunScreen.x) < 1.25 && Math.abs(sunScreen.y) < 1.25 ? 1 : 0;
    const flare = vis * onScreen;
    renderer.toneMappingExposure = threeOn ? mix(1.12, 0.78, flare) : 1.0;
    skyMat.uniforms.uGain.value = skyG * (1 - 0.7 * flare); starMat.uniforms.uGain.value = starG * (1 - 0.75 * flare);
    sunMat.uniforms.uGain.value = 1;
    const far = S.id === 'return' ? clamp((camera.position.length() - 2.2) / 14) : 0;    // a hairline ring when far: let it read
    atmMat.uniforms.uGain.value = 1.3 * (1 + 3.5 * far);

    plateMat.uniforms.uOp.value = plateOp; plate.visible = plateOp > 0;
    bloom.strength = threeOn ? bloomS + 0.12 * flare : 0.18;
    const gu = grade.uniforms;
    gu.uFrame.value = f % 997; gu.uZoom.value = zoom; gu.uFlare.value = flare * 0.9; gu.uFlash.value = flash;
    gu.uSunUv.value.set(sunScreen.x * 0.5 + 0.5, sunScreen.y * 0.5 + 0.5);
    gu.uFlashUv.value.copy(RISE_UV);
    scrim.style.opacity = '1'; scrim2.style.opacity = String(SCRIM2[S.id]);
    if (!COVER) drawText(t);
  }

  window.seek = async (t) => { update(t); composer.render(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.EVENTS = { cuts: TL.cuts, scenes: SC };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String((e && e.stack) || e); });
