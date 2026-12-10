import * as THREE from 'three';
import { mulberry32, hash, bendMaterial } from './util';

// The road is a finite set of 27 m segments recycled ahead of the camera. Each segment's look (patches, cracks) is
// seeded by its integer cycle, kept in JS; the GPU only gets the remainder through the instance matrices.
export const SEG = 27;          // three 9 m dash periods per segment
export const ROAD_W = 13.2;     // 7.2 m of tarmac + 3 m gravel shoulder each side
const N = 92, Z0 = 58;

function drawRoadAtlas() {
  const PW = 512, PH = 1024, V = 4;
  const cv = document.createElement('canvas'); cv.width = PW * V; cv.height = PH;
  const g = cv.getContext('2d', { willReadFrequently: true })!;   // CPU canvas: 300k stipple rects would otherwise queue in the GPU process and stall the first GL call
  const pxm = PW / ROAD_W, pzm = PH / SEG;                  // px per metre across / along
  // ragged tarmac edge, periodic over the segment so every variant joins every other
  const edge = (zPx: number, side: number) => { const z = (zPx / PH) * Math.PI * 2; return 0.11 * Math.sin(z * 3 + side) + 0.06 * Math.sin(z * 7 + 2 * side) + 0.04 * Math.sin(z * 13 + side * 4); };
  for (let v = 0; v < V; v++) {
    const ox = v * PW, rnd = mulberry32(9001 + v * 77);
    // gravel shoulders
    g.fillStyle = '#a2835e'; g.fillRect(ox, 0, PW, PH);
    for (let i = 0; i < 26000; i++) {
      const x = rnd() * PW, y = rnd() * PH, r = 0.6 + rnd() * 1.9, t = rnd();
      g.fillStyle = t < 0.33 ? 'rgba(84,62,42,0.55)' : t < 0.66 ? 'rgba(214,190,150,0.5)' : 'rgba(150,112,76,0.6)';
      g.fillRect(ox + x, y, r, r);
    }
    // tarmac
    const t0 = 3 * pxm, t1 = 10.2 * pxm;
    g.beginPath();
    for (let y = 0; y <= PH; y += 4) g.lineTo(ox + t0 + edge(y, 0) * pxm, y);
    for (let y = PH; y >= 0; y -= 4) g.lineTo(ox + t1 + edge(y, 3) * pxm, y);
    g.closePath(); g.fillStyle = '#3d3935'; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 52000; i++) {
      const x = t0 + rnd() * (t1 - t0), y = rnd() * PH, r = 0.6 + rnd() * 1.3, t = rnd();
      g.fillStyle = t < 0.5 ? 'rgba(20,18,17,0.5)' : t < 0.85 ? 'rgba(112,104,96,0.45)' : 'rgba(170,150,124,0.4)';
      g.fillRect(ox + x, y, r, r);
    }
    // polished wheel tracks, one pair per lane
    for (const lane of [4.85, 8.35]) for (const off of [-0.55, 0.55]) {
      const gr = g.createLinearGradient(ox + (lane + off - 0.35) * pxm, 0, ox + (lane + off + 0.35) * pxm, 0);
      gr.addColorStop(0, 'rgba(120,112,104,0)'); gr.addColorStop(0.5, 'rgba(120,112,104,0.16)'); gr.addColorStop(1, 'rgba(120,112,104,0)');
      g.fillStyle = gr; g.fillRect(ox + (lane + off - 0.35) * pxm, 0, 0.7 * pxm, PH);
    }
    // fresh-tar patches and cracks, kept away from the segment's ends
    const patches = 1 + Math.floor(rnd() * 3);
    for (let p = 0; p < patches; p++) {
      const w = (0.8 + rnd() * 2.4) * pxm, h = (1.2 + rnd() * 4) * pzm, x = t0 + rnd() * (t1 - t0 - w), y = 2 * pzm + rnd() * (PH - h - 4 * pzm);
      g.fillStyle = 'rgba(22,20,19,0.3)'; g.fillRect(ox + x, y, w, h);
    }
    g.strokeStyle = 'rgba(16,14,13,0.7)'; g.lineWidth = 1.4;
    for (let c = 0; c < 5; c++) {
      let x = t0 + rnd() * (t1 - t0), y = 2 * pzm + rnd() * (PH - 6 * pzm);
      g.beginPath(); g.moveTo(ox + x, y);
      for (let s = 0; s < 9; s++) { x += (rnd() - 0.5) * 18; y += 6 + rnd() * 16; g.lineTo(ox + x, y); }
      g.stroke();
    }
    // dust blown onto the tarmac edges
    for (const [a, b] of [[t0, t0 + 1.1 * pxm], [t1, t1 - 1.1 * pxm]]) {
      const gr = g.createLinearGradient(ox + a, 0, ox + b, 0);
      gr.addColorStop(0, 'rgba(176,140,98,0.55)'); gr.addColorStop(1, 'rgba(176,140,98,0)');
      g.fillStyle = gr; g.fillRect(ox + Math.min(a, b), 0, Math.abs(b - a), PH);
    }
    // paint: worn edge lines and a dashed centre line (3 m dash, 6 m gap)
    const paint = (x: number, y: number, w: number, h: number) => {
      for (let yy = y; yy < y + h; yy += 2) { const a = 0.55 + 0.4 * rnd(); g.fillStyle = `rgba(233,228,214,${a})`; g.fillRect(ox + x + (rnd() - 0.5) * 0.8, yy, w, 2); }
    };
    paint(3.28 * pxm, 0, 0.12 * pxm, PH); paint(9.8 * pxm, 0, 0.12 * pxm, PH);
    for (let d = 0; d < 3; d++) paint(6.54 * pxm, (d * 9 + 1.5) * pzm, 0.12 * pxm, 3 * pzm);
    g.restore();
  }
  return cv;
}

export function makeRoad(maxAniso: number) {
  const tex = new THREE.CanvasTexture(drawRoadAtlas());
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso; tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const geo = new THREE.PlaneGeometry(ROAD_W, SEG, 6, 10);
  geo.rotateX(-Math.PI / 2);   // lies flat; local -z is the segment's far end
  const variant = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  geo.setAttribute('aVariant', variant);
  const mat = bendMaterial(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.93, metalness: 0 }), (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aVariant;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv.x = (clamp(vMapUv.x, 0.002, 0.998) + aVariant) * 0.25;\n#endif');
  });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.receiveShadow = true; mesh.frustumCulled = false;
  const m = new THREE.Matrix4();
  let lastCycle = NaN;
  return {
    mesh,
    update(travel: number) {
      const cycle = Math.floor(travel / SEG), frac = travel - cycle * SEG;
      for (let i = 0; i < N; i++) {
        m.makeTranslation(0, 0, Z0 + frac - (i + 0.5) * SEG);
        mesh.setMatrixAt(i, m);
        if (cycle !== lastCycle) variant.setX(i, Math.floor(hash(cycle + i, 3) * 4));
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (cycle !== lastCycle) { variant.needsUpdate = true; lastCycle = cycle; }
    },
  };
}
