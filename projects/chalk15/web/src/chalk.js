// The chalk kit. A Board is a canvas texture lying on the floor: strokes reveal by arc length, text by a left-to-right wipe,
// and one seeded grain mask (destination-in) gives every mark the broken edge of chalk on cement. chalkMat() is the felt-like
// matte surface of the drawings that rise into 3D. Particles draws seeded dust, puffs and steam as pure functions of t.
import * as THREE from 'three';
import { rng, clamp, noise1 } from './util.js';

export const PAL = { pink: '#f28cb8', yellow: '#f4d35e', sky: '#86c5f4', mint: '#8ee3c8', lilac: '#b9a3f2', white: '#f3f1ea', peach: '#f6a77f', ink: '#25282e', red: '#ef6b6b' };
export const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

let GRAIN = null;
export function grainCanvas() {
  if (GRAIN) return GRAIN;
  const S = 512, N = 32, c = mkCanvas(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), R = rng(11);
  const vn = Array.from({ length: N * N }, () => R());
  const w = (i) => ((i % N) + N) % N;
  const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = vn[w(yi) * N + w(xi)], b = vn[w(yi) * N + w(xi + 1)], cc = vn[w(yi + 1) * N + w(xi)], d = vn[w(yi + 1) * N + w(xi + 1)];
    return (a * (1 - ux) + b * ux) * (1 - uy) + (cc * (1 - ux) + d * ux) * uy; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, low = v((x / S) * N, (y / S) * N), streak = v((x / S) * N, (y / S) * N * 3);
    let a = 0.97 * (0.7 + 0.3 * low) * (0.82 + 0.18 * streak);
    const s = R(); if (s < 0.16 + 0.26 * (1 - low)) a *= s * 1.5;            // dropouts: the cement shows through the chalk
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(clamp(a) * 255);
  }
  g.putImageData(im, 0, 0); GRAIN = c; return c;
}

// ---------- polylines (board units: x right, z toward the camera) ----------
export function lengths(p) { if (p._L) return p._L; const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); p._L = L; return L; }
export const plen = (p) => { const L = lengths(p); return L[L.length - 1]; };
export function pointAt(p, u) {
  const L = lengths(p), T = L[L.length - 1] * clamp(u); let i = 1;
  while (i < L.length - 1 && L[i] < T) i++;
  const f = (T - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]);
  return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f];
}
export function partial(p, u) { if (u >= 1) return p; const L = lengths(p), T = L[L.length - 1] * u, out = [p[0]]; let i = 1; while (i < p.length && L[i] <= T) out.push(p[i++]); if (i < p.length) out.push(pointAt(p, u)); return out; }
export function resample(p, n) { return Array.from({ length: n }, (_, k) => pointAt(p, k / (n - 1))); }
export const lerpPath = (a, b, u) => a.map((q, k) => [q[0] + (b[k][0] - q[0]) * u, q[1] + (b[k][1] - q[1]) * u]);
export const S = {
  rect: (x, z, w, h) => [[x - w / 2, z - h / 2], [x + w / 2, z - h / 2], [x + w / 2, z + h / 2], [x - w / 2, z + h / 2], [x - w / 2, z - h / 2 + 1e-4]],
  rrect(x, z, w, h, r, n = 6) { const o = []; const cs = [[x + w / 2 - r, z - h / 2 + r, -Math.PI / 2], [x + w / 2 - r, z + h / 2 - r, 0], [x - w / 2 + r, z + h / 2 - r, Math.PI / 2], [x - w / 2 + r, z - h / 2 + r, Math.PI]];
    cs.forEach(([cx, cz, a0]) => { for (let k = 0; k <= n; k++) { const a = a0 + (Math.PI / 2) * (k / n); o.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } }); o.push([o[0][0] + 1e-4, o[0][1]]); return o; },
  circ: (cx, cz, r, n = 64, a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2, rz = r) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * (k / n); return [cx + r * Math.cos(a), cz + rz * Math.sin(a)]; }),
  seg: (x0, z0, x1, z1) => [[x0, z0], [x1, z1]],
  poly: (...xs) => { const o = []; for (let i = 0; i < xs.length; i += 2) o.push([xs[i], xs[i + 1]]); return o; },
  rough(p, amp = 0.012, seed = 1, step = 0.035) {
    const out = []; let s = 0;
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / step)), nx = -(bz - az) / (d || 1), nz = (bx - ax) / (d || 1);
      for (let k = i === 1 ? 0 : 1; k <= n; k++) { const f = k / n, j = noise1(s * 5 + seed * 13.1, seed) * amp; out.push([ax + (bx - ax) * f + nx * j, az + (bz - az) * f + nz * j]); s += d / n; }
    }
    return out;
  },
  arrow(x0, z0, x1, z1, h = 0.07) { const a = Math.atan2(z1 - z0, x1 - x0); return [[[x0, z0], [x1, z1]], [[x1 - h * Math.cos(a - 0.5), z1 - h * Math.sin(a - 0.5)], [x1, z1], [x1 - h * Math.cos(a + 0.5), z1 - h * Math.sin(a + 0.5)]]]; },
};

// ---------- the floor board ----------
export class Board {
  constructor(wu, hu, ppu = 330) {
    Object.assign(this, { wu, hu, ppu }); this.W = Math.round(wu * ppu); this.H = Math.round(hu * ppu);
    this.cv = mkCanvas(this.W, this.H); this.g = this.cv.getContext('2d');
    this.ink = mkCanvas(this.W, this.H); this.k = this.ink.getContext('2d');
    this.pat = this.k.createPattern(grainCanvas(), 'repeat');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, transparent: true, roughness: 1, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
      emissive: '#ffffff', emissiveMap: this.tex, emissiveIntensity: 0.05 });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(wu, hu), this.mat); this.mesh.rotation.x = -Math.PI / 2; this.mesh.position.y = 0.004; this.mesh.receiveShadow = true; this.mesh.renderOrder = 1;
    this.key = null;
  }
  X(x) { return (x + this.wu / 2) * this.ppu; }
  Z(z) { return (z + this.hu / 2) * this.ppu; }
  begin() { const k = this.k; k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.shadowBlur = 0; k.setLineDash([]); k.clearRect(0, 0, this.W, this.H); }
  end() {
    const k = this.k; k.shadowBlur = 0; k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.fillStyle = this.pat; k.fillRect(0, 0, this.W, this.H); k.globalCompositeOperation = 'source-over';
    this.g.clearRect(0, 0, this.W, this.H); this.g.drawImage(this.ink, 0, 0); this.tex.needsUpdate = true;
  }
  path(P) { const k = this.k; k.beginPath(); P.forEach(([x, z], i) => (i ? k.lineTo(this.X(x), this.Z(z)) : k.moveTo(this.X(x), this.Z(z)))); }
  line(pts, { c = PAL.white, w = 0.028, u = 1, a = 1, halo = true, dash = null } = {}) {
    if (u <= 0 || !pts || pts.length < 2) return; const k = this.k, P = partial(pts, u);
    k.lineCap = 'round'; k.lineJoin = 'round'; k.strokeStyle = c; k.setLineDash(dash ? dash.map((d) => d * this.ppu) : []);
    if (halo) { k.globalAlpha = 0.2 * a; k.lineWidth = w * 2.4 * this.ppu; this.path(P); k.stroke(); }
    k.globalAlpha = a; k.lineWidth = w * this.ppu; this.path(P); k.stroke(); k.globalAlpha = 1; k.setLineDash([]);
  }
  fill(pts, { c = PAL.white, a = 0.5 } = {}) { if (a <= 0) return; const k = this.k; k.globalAlpha = a; k.fillStyle = c; this.path(pts); k.closePath(); k.fill(); k.globalAlpha = 1; }
  measure(s, size, font = '800 {}px Archivo') { this.k.font = font.replace('{}', (size * this.ppu).toFixed(1)); return this.k.measureText(s).width / this.ppu; }
  text(s, x, z, { size = 0.2, font = '800 {}px Archivo', c = PAL.white, u = 1, align = 'left', a = 1, maxW = 0, rot = 0, soft = 0.05 } = {}) {
    if (u <= 0) return 0; const k = this.k; let px = size * this.ppu; k.font = font.replace('{}', px.toFixed(1));
    let tw = k.measureText(s).width; if (maxW && tw > maxW * this.ppu) { px *= (maxW * this.ppu) / tw; k.font = font.replace('{}', px.toFixed(1)); tw = k.measureText(s).width; }
    const X = this.X(x), Y = this.Z(z), x0 = align === 'center' ? X - tw / 2 : align === 'right' ? X - tw : X;
    k.save(); if (rot) { k.translate(X, Y); k.rotate(rot); k.translate(-X, -Y); }
    if (u < 1) { k.beginPath(); k.rect(x0 - px * 0.3, Y - px * 1.25, (tw + px * 0.6) * u, px * 1.7); k.clip(); }
    k.globalAlpha = a; k.fillStyle = c; k.shadowColor = c; k.shadowBlur = px * soft; k.textBaseline = 'alphabetic'; k.fillText(s, x0, Y); k.restore(); k.globalAlpha = 1; k.shadowBlur = 0;
    return tw / this.ppu;
  }
  image(src, x, z, w, h, { a = 1, rot = 0 } = {}) { const k = this.k; k.save(); k.globalAlpha = a; k.translate(this.X(x), this.Z(z)); k.rotate(rot); k.drawImage(src, (-w / 2) * this.ppu, (-h / 2) * this.ppu, w * this.ppu, h * this.ppu); k.restore(); k.globalAlpha = 1; }
}

// ---------- 3D chalk surfaces ----------
let FELT = null;
export function feltTex() {
  if (FELT) return FELT;
  const Sz = 256, c = mkCanvas(Sz, Sz), g = c.getContext('2d'), im = g.createImageData(Sz, Sz), R = rng(3);
  for (let i = 0; i < Sz * Sz; i++) { const v = 206 + R() * 49 - (R() < 0.09 ? 70 * R() : 0); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); FELT = new THREE.CanvasTexture(c); FELT.wrapS = FELT.wrapT = THREE.RepeatWrapping; FELT.repeat.set(2, 2); FELT.colorSpace = THREE.SRGBColorSpace; FELT.anisotropy = 4; return FELT;
}
export const RIM = { value: 0.24 };
export function chalkMat(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, map: feltTex(), bumpMap: feltTex(), bumpScale: 1.4, ...o });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = RIM;
    sh.fragmentShader = 'uniform float uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      'float frR = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.2);\n outgoingLight += vec3(1.0, 0.97, 0.92) * frR * uRim * (0.35 + 0.65 * diffuseColor.rgb);\n#include <opaque_fragment>');
  };
  return m;
}

// ---------- particles: dust, puffs, steam (all recomputed from t) ----------
export class Particles {
  constructor(max, H, fovDeg) {
    this.max = max; this.n = 0; const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.size = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uScale: { value: H / (2 * Math.tan((fovDeg * Math.PI) / 360)) } },
      vertexShader: 'attribute float size; attribute vec4 color; varying vec4 vC; uniform float uScale; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = max(1.0, size * uScale / -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec4 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard; float a = exp(-r * r * 3.2) * (1.0 - smoothstep(0.75, 1.0, r)); gl_FragColor = vec4(vC.rgb, vC.a * a); }' });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5; this.g = g;
  }
  setFov(H, fovDeg) { this.mat.uniforms.uScale.value = H / (2 * Math.tan((fovDeg * Math.PI) / 360)); }
  begin() { this.n = 0; }
  add(x, y, z, c, size, a) { if (this.n >= this.max || a <= 0.003) return; const i = this.n++; this.pos.set([x, y, z], i * 3); this.col.set([c[0], c[1], c[2], a], i * 4); this.size[i] = size; }
  end() { this.g.setDrawRange(0, this.n); this.g.attributes.position.needsUpdate = true; this.g.attributes.color.needsUpdate = true; this.g.attributes.size.needsUpdate = true; }
  // a burst of chalk dust: origin, count, radius, lift, colour (0-1 rgb), life
  puff(t, { t0, x, y = 0.02, z, n = 36, r = 0.45, up = 0.22, c = [0.95, 0.93, 0.9], size = 0.07, life = 1.2, seed = 1, flat = 0.35, a = 0.5 }) {
    const age = t - t0; if (age < 0 || age > life) return; const R = rng(seed * 7919 + 13), f = 1 - Math.exp(-age * 6.5), fade = Math.pow(1 - age / life, 1.6);
    // fine specks: many, small, they fly out and settle
    const ns = Math.round(n * 2.2), sp = size * 0.34;
    for (let k = 0; k < ns; k++) { const th = R() * Math.PI * 2, ph = R() * 0.9, s = 0.25 + 0.75 * Math.sqrt(R()), d = f * r * s;
      this.add(x + Math.cos(th) * Math.cos(ph) * d, y + Math.sin(ph) * d * flat * (1 - 0.5 * f) + up * age * (0.3 + 0.8 * R()), z + Math.sin(th) * Math.cos(ph) * d, c, sp * (0.6 + 0.8 * R()), a * 0.9 * fade); }
    // a faint haze that blooms and thins
    const nh = Math.max(4, Math.round(n / 4));
    for (let k = 0; k < nh; k++) { const th = R() * Math.PI * 2, s = R(), d = f * r * 0.55 * s;
      this.add(x + Math.cos(th) * d, y + 0.03 + up * age * 0.5 * R(), z + Math.sin(th) * d, c, size * (1.4 + 2.2 * f) * (0.7 + 0.5 * R()), a * 0.16 * fade); }
  }
  // steam rising from a point; strength(tk) scales each particle by its birth time (chai cooling)
  steam(t, { x, y, z, rate = 16, life = 2.0, rise = 0.32, sway = 0.06, size = 0.05, a = 0.3, c = [1, 1, 1], strength = () => 1, seed = 3, t0 = -10 }) {
    const k0 = Math.floor((t - life) * rate), k1 = Math.floor(t * rate);
    for (let k = k0; k <= k1; k++) { const tk = k / rate; if (tk < t0) continue; const age = t - tk; if (age < 0 || age > life) continue; const s = strength(tk); if (s <= 0) continue;
      const R = rng(k * 131 + seed), ph = R() * 6.28, u = age / life;
      this.add(x + Math.sin(age * 2.1 + ph) * sway * (0.3 + u * 2) + (R() - 0.5) * 0.02, y + rise * age * (0.75 + 0.5 * R()), z + Math.cos(age * 1.7 + ph) * sway * (0.3 + u * 2) + (R() - 0.5) * 0.02, c, size * (1 + u * 2.4), a * s * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.6 + 0.4 * R())); }
  }
}
