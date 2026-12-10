import * as THREE from 'three';
import { mulberry32 } from './util';
import { NOISE, SKY } from './glsl';
import { SKY_UNIFORMS, LIGHT_UNIFORMS } from './palette';

// Windborne grit: a fixed pool seeded once, advanced through a bounded 80 m corridor by the road station
// (z = mod(seedZ + travel + flutter, 80) - 70, positive modulo), both ends faded. Depth-tested, no depth writes.
export function makeMotes(count = 900) {
  const rnd = mulberry32(4242);
  const seed = new Float32Array(count * 4), pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const big = rnd() < 0.07;
    seed[i * 4] = (rnd() * 2 - 1) * 26;           // x
    seed[i * 4 + 1] = 0.15 + Math.pow(rnd(), 1.8) * 5.5;   // altitude
    seed[i * 4 + 2] = rnd() * 80;                 // field station
    seed[i * 4 + 3] = big ? 0.05 + rnd() * 0.04 : 0.012 + rnd() * 0.02;   // size (m): mostly grains, a few seeds/flakes
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTravel: { value: 0 }, uTime: { value: 0 }, uPx: { value: 900 }, uSunDir: SKY_UNIFORMS.uSunDir, uSunColor: LIGHT_UNIFORMS.uSunColor },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; uniform float uTravel, uTime, uPx;
      varying float vA;
      void main(){
        float fl = sin(uTime * 0.9 + aSeed.x * 3.1) * 0.6;
        float z = mod(aSeed.z + uTravel + fl, 80.0) - 70.0;
        float x = aSeed.x + sin(uTime * 0.5 + aSeed.z) * 0.5 + mod(uTime * 1.4 + aSeed.z * 3.0, 6.0) - 3.0;
        float y = aSeed.y + sin(uTime * 1.3 + aSeed.x * 2.0) * 0.15;
        vec4 mv = viewMatrix * vec4(x, y, z, 1.0);
        float edge = smoothstep(-70.0, -52.0, z) * (1.0 - smoothstep(-2.0, 9.0, z));
        float near = smoothstep(0.6, 2.5, -mv.z);
        vA = edge * near * (aSeed.w > 0.045 ? 0.55 : 0.9);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSeed.w * uPx / -mv.z, 0.0, 14.0) + 1.0;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunColor; varying float vA;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d); if (r > 0.25) discard;
        float a = (1.0 - r * 4.0) * vA; gl_FragColor = vec4(uSunColor * 0.22 * a, a); }
    `,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  return { mesh: pts, update(travel: number, time: number, pxScale: number) { mat.uniforms.uTravel.value = travel; mat.uniforms.uTime.value = time; mat.uniforms.uPx.value = pxScale; } };
}

// Dust kicked up by the rear tyre: each grain has a phase in a 1.8 s life, born at the contact patch and left behind at
// the road speed (it is still in world space while the bike moves on), spreading and rising with a crosswind.
export function makeTrail(count = 260) {
  const rnd = mulberry32(777);
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { seed[i * 4] = i / count; seed[i * 4 + 1] = rnd() * 2 - 1; seed[i * 4 + 2] = rnd(); seed[i * 4 + 3] = rnd(); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSpeed: { value: 17 }, uOrigin: { value: new THREE.Vector3() }, uPx: { value: 900 }, uSunColor: LIGHT_UNIFORMS.uSunColor, uHemi: LIGHT_UNIFORMS.uHemiGround },
    transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; uniform float uTime, uSpeed, uPx; uniform vec3 uOrigin;
      varying float vA;
      void main(){
        float life = 1.8;
        float ph = fract(uTime / life + aSeed.x);
        float age = ph * life;
        vec3 p = uOrigin + vec3(aSeed.y * (0.12 + age * 0.55) + age * 0.9, 0.05 + pow(age, 0.7) * (0.35 + aSeed.z * 0.5), age * uSpeed * 0.92 + aSeed.w * 0.6);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        vA = smoothstep(0.0, 0.08, ph) * (1.0 - ph) * 0.11;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((0.25 + age * 1.6) * uPx / -mv.z, 1.0, 160.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunColor, uHemi; varying float vA;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d); if (r > 0.25) discard;
        float a = (1.0 - r * 4.0); a *= a * vA; gl_FragColor = vec4((uSunColor * 0.55 + uHemi) * vec3(0.62, 0.5, 0.38) * 0.32, a); }
    `,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 3;
  return { mesh: pts, update(time: number, origin: THREE.Vector3, speed: number, pxScale: number) { const u = mat.uniforms; u.uTime.value = time; u.uOrigin.value.copy(origin); u.uSpeed.value = speed; u.uPx.value = pxScale; } };
}

// A few cloud banks far out, lit from below by the low sun. Their noise moves with the wind, not with the road.
export function makeClouds() {
  const g = new THREE.Group();
  const defs = [
    { x: -2600, y: 1900, z: -5200, w: 4200, h: 760, s: 1.3 },
    { x: 1900, y: 1450, z: -6400, w: 5200, h: 820, s: 2.7 },
    { x: 4300, y: 1500, z: -3900, w: 2600, h: 540, s: 4.1 },
    { x: -400, y: 1750, z: -7600, w: 6200, h: 1000, s: 5.9 },
    { x: -5200, y: 2300, z: -4600, w: 3000, h: 620, s: 7.3 },
  ];
  const mats: THREE.ShaderMaterial[] = [];
  for (const d of defs) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...SKY_UNIFORMS, uTime: { value: 0 }, uSeed: { value: d.s }, uSunColor: LIGHT_UNIFORMS.uSunColor },
      transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uSeed; uniform vec3 uSunColor;
        varying vec2 vUv; varying vec3 vW;
        ${NOISE}
        ${SKY}
        void main(){
          vec2 p = vUv * vec2(5.0, 1.4) + vec2(uTime * 0.012 + uSeed * 3.0, uSeed);
          float n = fbm4(p) * 0.7 + fbm4(p * 2.7 + 9.0) * 0.3;
          float shape = smoothstep(0.0, 0.32, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y)) * smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
          float dens = smoothstep(0.48, 0.74, n * (0.55 + shape * 0.7)) * shape;
          if (dens < 0.004) discard;
          vec3 dir = normalize(vW - cameraPosition);
          vec3 sky = skyColor(dir);
          float under = 1.0 - smoothstep(0.1, 0.7, vUv.y);
          vec3 lit = uSunColor * vec3(0.32, 0.24, 0.2) * (0.6 + under * 0.9);
          vec3 col = mix(sky * 1.05, lit + sky * 0.35, 0.55 + 0.25 * n);
          gl_FragColor = vec4(col, dens * 0.82);
        }
      `,
    });
    mats.push(mat);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat);
    m.position.set(d.x, d.y, d.z); m.lookAt(0, d.y * 0.35, 0); m.renderOrder = -5; m.frustumCulled = false;
    g.add(m);
  }
  return { group: g, update(time: number) { for (const m of mats) m.uniforms.uTime.value = time; } };
}
