import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hash, bendMaterial } from './util';
import { C, SKY_UNIFORMS, LIGHT_UNIFORMS, BEND } from './palette';
import { NOISE, BEND as BEND_GLSL } from './glsl';
import { heightAt } from './terrain';

// Everything beside the road is placed by station: item k of a population lives at station k*spacing + jitter(k), so
// recycling is just "which k are inside the window" for the current travel. One travel number drives it all.
const AHEAD = 900, BEHIND = 30;
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3(), tmpE = new THREE.Euler();
const toZ = (station: number, travel: number) => -(station - travel);

type Pop = {
  spacing: number; ahead: number; salt: number;
  place: (k: number, h: (n: number) => number) => null | { x: number; y?: number; s: [number, number, number]; ry: number; rx?: number; col?: THREE.Color };
};

function population(geo: THREE.BufferGeometry, mat: THREE.Material, cap: number, pop: Pop, castShadow = false) {
  const mesh = new THREE.InstancedMesh(geo, mat, cap);
  mesh.frustumCulled = false; mesh.castShadow = castShadow; mesh.receiveShadow = false;
  const col = new THREE.Color();
  mesh.setColorAt(0, col);
  return {
    mesh,
    update(travel: number) {
      let n = 0;
      const k0 = Math.floor((travel - BEHIND) / pop.spacing) - 1, k1 = Math.ceil((travel + pop.ahead) / pop.spacing) + 1;
      for (let k = k0; k <= k1 && n < cap; k++) {
        const h = (i: number) => hash(k, pop.salt * 31 + i);
        const st = (k + (h(0) - 0.5) * 0.9) * pop.spacing;
        const z = toZ(st, travel);
        if (z > BEHIND || z < -pop.ahead) continue;
        const p = pop.place(k, h); if (!p) continue;
        tmpE.set(p.rx ?? 0, p.ry, 0); tmpQ.setFromEuler(tmpE);
        tmpM.compose(tmpP.set(p.x, (p.y ?? 0) + heightAt(p.x, -st), z), tmpQ, tmpS.set(...p.s));
        mesh.setMatrixAt(n, tmpM);
        if (p.col) mesh.setColorAt(n, p.col);
        n++;
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}

function rockGeo(detail = 0) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {   // lumpy, flat-bottomed
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 0.78 + 0.44 * hash(Math.round((x * 7 + y * 13 + z * 17) * 100), 5);
    p.setXYZ(i, x * f, Math.max(y * f * 0.62, -0.18), z * f);
  }
  g.computeVertexNormals();
  return g.index ? g.toNonIndexed() : g;
}

// ---------- milestone: white body, yellow-topped, lettered both faces ----------
export function makeMilestone(font: string, deva: string) {
  const group = new THREE.Group();
  const W = 0.46, H = 0.56, D = 0.17, R = W / 2;
  const white = new THREE.MeshStandardMaterial({ color: C.stone, roughness: 0.82 });
  const yellow = new THREE.MeshStandardMaterial({ color: C.milestone, roughness: 0.6 });
  const base = new THREE.MeshStandardMaterial({ color: '#8f877a', roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), white); body.position.y = H / 2 + 0.06;
  const capGeo = new THREE.CylinderGeometry(R, R, D, 28, 1, false, -Math.PI / 2, Math.PI); capGeo.rotateX(-Math.PI / 2);
  const cap = new THREE.Mesh(capGeo, yellow); cap.position.y = H + 0.06; cap.rotation.z = 0;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.12, 0.08, D + 0.12), base); plinth.position.y = 0.04;
  // faces: one canvas for the lettering (yellow head "NH 3", white body "लेह / LEH / 150")
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, transparent: true });
  const draw = (km: number) => {
    const g = cv.getContext('2d', { willReadFrequently: true })!; g.clearRect(0, 0, 256, 512);
    // the cap arch (top 128 px tall: radius = 128 px = R)
    g.fillStyle = C.milestone; g.beginPath(); g.arc(128, 128 + 1, 128, Math.PI, 0); g.fill();
    g.fillStyle = C.stone; g.fillRect(0, 128, 256, 312);
    g.fillStyle = '#1b1a18'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = `600 52px ${font}`; g.fillText('NH 3', 128, 108);
    g.font = `600 64px ${deva}`; g.fillText('लेह', 128, 212);
    g.font = `600 66px ${font}`; g.fillText('LEH', 128, 290);
    g.font = `600 112px ${font}`; g.fillText(String(km), 128, 410);
    g.fillStyle = 'rgba(80,70,55,0.18)'; for (let i = 0; i < 400; i++) { const x = hash(i, km) * 256, y = 128 + hash(i, km + 9) * 312; g.fillRect(x, y, 2, 2); }
    tex.needsUpdate = true;
  };
  const faceH = 2 * W;   // canvas is 256 x 512: 128 px arch (= R) + 312 px body (= H) + spare
  const faceGeo = new THREE.PlaneGeometry(W, faceH);
  const front = new THREE.Mesh(faceGeo, faceMat); front.position.set(0, 0.06 + H + R - faceH / 2, D / 2 + 0.002);
  const back = front.clone(); back.rotation.y = Math.PI; back.position.z = -D / 2 - 0.002;
  group.add(plinth, body, cap, front, back);
  group.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; bendMaterial((o as THREE.Mesh).material as THREE.Material); } });
  group.scale.setScalar(1.35);
  let shown = NaN;
  return {
    group,
    update(travel: number) {
      // km stone k stands at station 1000k on the left verge and reads LEH (151 - k)
      const k = Math.floor((travel - BEHIND) / 1000) + 1;   // the next stone (kept until it is 30 m behind)
      const z = toZ(k * 1000, travel);
      group.position.set(-7.6, 0, z); group.rotation.y = 0.06;
      if (k !== shown) { draw(151 - k); shown = k; }
    },
  };
}

// ---------- chorten: whitewashed stupa with a gilt finial ----------
function makeChorten() {
  const g = new THREE.Group();
  const lime = bendMaterial(new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 0.9 }));
  const ochre = bendMaterial(new THREE.MeshStandardMaterial({ color: '#b86a2c', roughness: 0.85 }));
  const gilt = bendMaterial(new THREE.MeshStandardMaterial({ color: '#c99a3a', roughness: 0.35, metalness: 0.8 }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, y: number) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(4.2, 0.9, 4.2), lime, 0.45);
  add(new THREE.BoxGeometry(3.6, 0.7, 3.6), lime, 1.25);
  add(new THREE.BoxGeometry(3.1, 0.6, 3.1), lime, 1.9);
  add(new THREE.BoxGeometry(3.15, 0.14, 3.15), ochre, 2.27);
  add(new THREE.CylinderGeometry(1.35, 1.5, 0.5, 20), lime, 2.6);
  const dome = add(new THREE.SphereGeometry(1.45, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), lime, 2.8); dome.scale.y = 1.05;
  add(new THREE.BoxGeometry(1.0, 0.5, 1.0), lime, 4.55);
  add(new THREE.CylinderGeometry(0.12, 0.42, 1.7, 12), gilt, 5.6);
  add(new THREE.SphereGeometry(0.2, 12, 8), gilt, 6.55);
  return g;
}

// ---------- prayer flags: instanced quads hung along sagging strings ----------
function makeFlagField(capacity: number) {
  const quad = new THREE.PlaneGeometry(1, 1, 4, 4); quad.translate(0.5, -0.5, 0);   // hangs from its top-left corner
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
  const aA = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);   // top-left corner (render space)
  const aB = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);   // top-right corner
  const aC = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);   // colour + phase
  geo.setAttribute('aA', aA); geo.setAttribute('aB', aB); geo.setAttribute('aC', aC);
  geo.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...SKY_UNIFORMS, ...LIGHT_UNIFORMS, uBend: BEND, uTime: { value: 0 }, uHang: { value: 0.34 } },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aA; attribute vec3 aB; attribute vec4 aC;
      uniform float uTime, uHang;
      varying vec3 vCol; varying vec3 vN; varying vec2 vUv; varying vec3 vW;
      ${BEND_GLSL}
      void main(){
        vec3 along = aB - aA; float w = length(along); vec3 t = along / w;
        vec3 down = vec3(0., -1., 0.);
        vec3 n = normalize(cross(t, down));
        float u = position.x, v = -position.y;                  // u along the string, v down the flag
        float ph = aC.w * 6.2831;
        float flap = sin(uTime * 7.3 + ph + u * 2.4 + v * 3.1) * 0.10 + sin(uTime * 13.1 + ph * 1.7 + v * 5.0) * 0.04;
        float lift = 0.35 + 0.25 * sin(uTime * 1.3 + ph);
        vec3 p = aA + t * (u * w) + down * (v * uHang * (1.0 - 0.35 * lift)) + n * (flap * v + lift * v * 0.22);
        vec3 wp = bendW(p);
        vW = wp; vN = n; vUv = vec2(u, v); vCol = aC.rgb;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir, uSunColor, uHemiSky, uHemiGround;
      varying vec3 vCol; varying vec3 vN; varying vec2 vUv; varying vec3 vW;
      ${NOISE}
      void main(){
        vec3 n = normalize(vN);
        float front = max(dot(n, uSunDir), 0.), back = max(dot(-n, uSunDir), 0.);
        // cloth transmits: both sides glow, printed mantra rows read as faint darker lines
        float print = smoothstep(0.55, 0.75, vnoise(vUv * vec2(26.0, 9.0) + vCol.xy * 40.0)) * step(0.12, vUv.x) * step(vUv.x, 0.88) * step(0.15, vUv.y) * step(vUv.y, 0.85);
        vec3 alb = vCol * (1.0 - print * 0.28);
        vec3 amb = mix(uHemiGround, uHemiSky, 0.6);
        vec3 col = alb * (uSunColor * (front * 0.9 + back * 0.55) + amb) * 0.3183;
        float d = length(vW - cameraPosition);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
  return { mesh, aA, aB, aC, geo, mat, capacity };
}

const FLAG_COLS = C.flags.map((c) => new THREE.Color(c));

export function makeProps(font: string, deva: string) {
  const group = new THREE.Group();
  const rockMat = bendMaterial(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }));
  const rocks1 = rockGeo(0), rocks2 = rockGeo(1);
  // a hewn, slightly tapered six-sided block: the painted kerb stones BRO sets along the verge
  const vergeGeo = new THREE.CylinderGeometry(0.4, 0.5, 1, 6, 1); vergeGeo.translate(0, 0.5, 0);
  const ochres = ['#9a6a43', '#82573a', '#b07e52', '#6e4c38', '#a88a6a'].map((c) => new THREE.Color(c));
  const pick = (h: number) => ochres[Math.floor(h * ochres.length)];
  const side = (h: number) => (h < 0.5 ? -1 : 1);

  const pops = [
    // small stones scattered near the verge
    population(rocks1, rockMat, 260, { spacing: 1.3, ahead: 240, salt: 1, place: (_k, h) => { const sd = side(h(1)), x = sd * (7.2 + Math.pow(h(2), 1.6) * 26); const s = 0.08 + Math.pow(h(3), 2.5) * 0.45; return { x, y: -0.02, s: [s * (0.8 + h(4) * 0.6), s, s * (0.8 + h(5) * 0.6)], ry: h(6) * 6.28, col: pick(h(7)) }; } }),
    // field rocks across the plain
    population(rocks2, rockMat, 300, { spacing: 2.6, ahead: 700, salt: 2, place: (_k, h) => { const sd = side(h(1)), x = sd * (16 + Math.pow(h(2), 1.3) * 170); const s = 0.3 + Math.pow(h(3), 2.2) * 2.2; return { x, y: -0.2, s: [s * (0.8 + h(4)), s * 0.85, s * (0.8 + h(5))], ry: h(6) * 6.28, col: pick(h(7)) }; } }, true),
    // big boulders
    population(rocks2, rockMat, 60, { spacing: 24, ahead: 1300, salt: 3, place: (_k, h) => { const sd = side(h(1)), x = sd * (28 + h(2) * 260); const s = 1.6 + h(3) * 4.5; return { x, y: -0.6, s: [s * (0.9 + h(4) * 0.8), s * 0.8, s * (0.9 + h(5) * 0.6)], ry: h(6) * 6.28, col: pick(h(7)) }; } }),
    // whitewashed edge stones (BRO roads mark the verge with painted stones)
    population(vergeGeo, rockMat, 120, { spacing: 4.5, ahead: 420, salt: 4, place: (k, h) => { const sd = k % 2 ? 1 : -1, x = sd * (6.95 + h(2) * 0.12); const s = 0.2 + h(3) * 0.04; return { x, y: 0.02, s: [s * 1.4, s * 1.3, s * 1.1], ry: (h(6) - 0.5) * 0.5, col: new THREE.Color('#e6e0d2') }; } }, true),   // a regular painted row, alternating sides
  ];
  // dry grass tufts
  // a clump of nine thin blades leaning outwards (not one cone), so it reads as dry grass at every size
  const blades: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) {
    const b = new THREE.ConeGeometry(0.07, 1, 3, 1); b.translate(0, 0.5, 0);
    const a = i * 2.39996, lean = 0.18 + 0.32 * hash(i, 41), len = 0.62 + 0.38 * hash(i, 42);
    b.scale(1, len, 1); b.rotateX(lean); b.rotateY(a); b.translate(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12);
    blades.push(b.index ? b.toNonIndexed() : b);
  }
  const tuftGeo = mergeGeometries(blades)!; tuftGeo.computeVertexNormals();
  const tuftMat = bendMaterial(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true }));
  const straw = ['#9c8452', '#8a7346', '#ab9460', '#7f6c48'].map((c) => new THREE.Color(c));
  pops.push(population(tuftGeo, tuftMat, 320, { spacing: 0.62, ahead: 210, salt: 5, place: (_k, h) => { const sd = side(h(1)), x = sd * (7.4 + Math.pow(h(2), 1.4) * 34); const s = 0.12 + h(3) * 0.22; return { x, y: -0.02, s: [s * 1.6, s * (1.2 + h(4)), s * 1.6], ry: h(6) * 6.28, col: straw[Math.floor(h(7) * 4)] }; } }));
  for (const p of pops) group.add(p.mesh);

  const milestone = makeMilestone(font, deva);
  group.add(milestone.group);

  // prayer-flag installations every ~150 m, plus a chorten every ~1.2 km
  const flags = makeFlagField(900);
  group.add(flags.mesh);
  const poleGeo = new THREE.CylinderGeometry(0.045, 0.06, 1, 6); poleGeo.translate(0, 0.5, 0);
  const poles = new THREE.InstancedMesh(poleGeo, bendMaterial(new THREE.MeshStandardMaterial({ color: '#6b5641', roughness: 0.9 })), 40);
  poles.castShadow = true; poles.frustumCulled = false;
  group.add(poles);
  const cairnGeo = rockGeo(0);
  const cairns = new THREE.InstancedMesh(cairnGeo, rockMat, 80); cairns.frustumCulled = false; cairns.castShadow = true;
  cairns.setColorAt(0, new THREE.Color());
  group.add(cairns);
  const chorten = makeChorten(); group.add(chorten);

  const INST = 150;
  const ANCHOR0 = 1040;   // first chorten 65 m ahead at t=0 (left of the rider); it crosses behind his helmet at about 1.2 s, between key frames
  const strings: { a: THREE.Vector3; b: THREE.Vector3; sag: number; seed: number }[] = [];
  const pa = new THREE.Vector3(), pb = new THREE.Vector3(), pt = new THREE.Vector3();

  function installation(k: number, base: number, out: typeof strings, poleList: [number, number, number, number][], cairnList: [number, number, number, number][]) {
    const h = (i: number) => hash(k, 900 + i);
    const isChorten = (k - Math.round(ANCHOR0 / INST)) % 8 === 0;
    const st = isChorten ? k * INST + (ANCHOR0 - Math.round(ANCHOR0 / INST) * INST) : k * INST + (h(0) - 0.5) * 60;
    const z = -(st - base);
    if (isChorten) {
      // chorten on the right, ~15 m off the road, flags radiating from its finial to the ground
      const cx = 17.5, top = new THREE.Vector3(cx, 7.6, z);
      chorten.position.set(cx, heightAt(cx, -st) - 0.1, z); chorten.visible = true;
      poleList.push([cx, z, 7.8, 0.07]);
      const n = 7;
      for (let i = 0; i < n; i++) {
        const a = (-0.45 + (i / (n - 1)) * 3.85) + (h(10 + i) - 0.5) * 0.15, L = 13 + h(20 + i) * 5;
        const gx = cx + Math.sin(a) * L, gz = z + Math.cos(a) * L;
        out.push({ a: top.clone(), b: new THREE.Vector3(gx, 0.5 + heightAt(gx, gz - base), gz), sag: 0.9, seed: k * 13 + i });
        cairnList.push([gx, gz, 0.42, h(30 + i)]);
      }
      return;
    }
    const type = h(1);
    if (type < 0.45) {
      // a string across the road between two tall poles
      const zA = z, zB = z - 2 - h(2) * 6, hh = 6.2 + h(3) * 1.2;
      poleList.push([-8.6, zA, hh, 0.05], [8.6, zB, hh + 0.4 * (h(4) - 0.5), 0.05]);
      out.push({ a: new THREE.Vector3(-8.6, hh, zA), b: new THREE.Vector3(8.6, hh, zB), sag: 1.4, seed: k * 13 });
      if (h(5) < 0.6) out.push({ a: new THREE.Vector3(-8.6, hh - 0.2, zA), b: new THREE.Vector3(-16 - h(6) * 4, 0.4, zA + 6), sag: 0.6, seed: k * 13 + 1 });
    } else {
      // a pole on one verge fanned to cairns on the ground
      const sd = h(2) < 0.6 ? 1 : -1, px = sd * (10 + h(3) * 8), hh = 5 + h(4) * 2.5;
      poleList.push([px, z, hh, 0.05]);
      const n = 3 + Math.floor(h(5) * 3);
      for (let i = 0; i < n; i++) {
        const a = (h(10 + i) - 0.5) * 2.8 + (sd > 0 ? 0 : Math.PI), L = 8 + h(20 + i) * 6;
        const gx = px + Math.cos(a) * L * 0.6 * sd, gz = z + Math.sin(a) * L;
        if (Math.abs(gx) < 7.5) continue;
        out.push({ a: new THREE.Vector3(px, hh, z), b: new THREE.Vector3(gx, 0.45 + heightAt(gx, gz - base), gz), sag: 0.5, seed: k * 13 + i });
        cairnList.push([gx, gz, 0.35, h(30 + i)]);
      }
    }
  }

  return {
    group,
    update(travel: number, time: number) {
      for (const p of pops) p.update(travel);
      milestone.update(travel);
      // flags
      strings.length = 0;
      const poleList: [number, number, number, number][] = [], cairnList: [number, number, number, number][] = [];
      chorten.visible = false;
      const k0 = Math.floor((travel - BEHIND - 60) / INST), k1 = Math.ceil((travel + AHEAD) / INST);
      for (let k = k0; k <= k1; k++) installation(k, travel, strings, poleList, cairnList);
      let n = 0;
      const A = flags.aA.array as Float32Array, B = flags.aB.array as Float32Array, Cc = flags.aC.array as Float32Array;
      for (const s of strings) {
        const len = s.a.distanceTo(s.b), count = Math.floor(len / 0.44);
        const pointAt = (u: number, out: THREE.Vector3) => out.lerpVectors(s.a, s.b, u).add(tmpP.set(0, -s.sag * 4 * u * (1 - u), 0));
        for (let i = 0; i < count && n < flags.capacity; i++) {
          const u0 = (i + 0.08) / count, u1 = (i + 0.86) / count;
          pointAt(u0, pa); pointAt(u1, pb);
          if (pa.z > BEHIND || pa.z < -AHEAD) continue;
          A[n * 3] = pa.x; A[n * 3 + 1] = pa.y; A[n * 3 + 2] = pa.z;
          B[n * 3] = pb.x; B[n * 3 + 1] = pb.y; B[n * 3 + 2] = pb.z;
          const c = FLAG_COLS[i % 5];
          Cc[n * 4] = c.r; Cc[n * 4 + 1] = c.g; Cc[n * 4 + 2] = c.b; Cc[n * 4 + 3] = hash(s.seed * 97 + i, 7);
          n++;
        }
      }
      void pt;
      flags.geo.instanceCount = n;
      flags.aA.needsUpdate = flags.aB.needsUpdate = flags.aC.needsUpdate = true;
      flags.mat.uniforms.uTime.value = time;
      // poles + cairns
      let pn = 0;
      for (const [x, z, hh, r] of poleList) { if (z > BEHIND || z < -AHEAD) continue; tmpM.compose(tmpP.set(x, 0, z), tmpQ.identity(), tmpS.set(r / 0.05, hh, r / 0.05)); poles.setMatrixAt(pn++, tmpM); if (pn >= 40) break; }
      poles.count = pn; poles.instanceMatrix.needsUpdate = true;
      let cn = 0; const cc = new THREE.Color('#d9d1c1');
      for (const [x, z, s, hv] of cairnList) {
        if (z > BEHIND || z < -AHEAD) continue;
        const gy = heightAt(x, z - travel);
        for (let j = 0; j < 3 && cn < 80; j++) { const ss = s * (1 - j * 0.28); tmpM.compose(tmpP.set(x + (hv - 0.5) * 0.1 * j, gy + ss * 0.5 + j * s * 0.5, z), tmpQ.setFromEuler(tmpE.set(0, hv * 6 + j, 0)), tmpS.set(ss * 1.2, ss * 0.8, ss)); cairns.setMatrixAt(cn, tmpM); cairns.setColorAt(cn, cc.set(j === 2 ? '#efe9dc' : '#cfc5b3')); cn++; }
      }
      cairns.count = cn; cairns.instanceMatrix.needsUpdate = true; if (cairns.instanceColor) cairns.instanceColor.needsUpdate = true;
    },
  };
}
