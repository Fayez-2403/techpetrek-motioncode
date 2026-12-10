// The set: a Mumbai rooftop terrace on the west side of the city (the sea is to the west, so the sun sets over it).
// Cement floor with expansion joints, cream parapets, an empty white monobloc chair and a cutting-chai glass on the parapet,
// the black water tank, a clothesline, string lights on bamboo poles, the skyline with lit windows, the sea and a sky dome.
// setTime(t) moves the whole set from golden hour through sunset into night: every value is a function of t.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, clamp, lin, mix, smooth } from './util.js';
import { mkCanvas } from './chalk.js';

export const ROOF = { x0: -6.2, x1: 6.2, z0: -21.4, z1: 7.2 };
const C = (h) => new THREE.Color(h);
const lerpC = (keys, u) => { let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const [a, ca] = keys[i], [b, cb] = keys[i + 1]; return C(ca).lerp(C(cb), clamp((u - a) / (b - a))); };
const lerpN = (keys, u) => { let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const [a, va] = keys[i], [b, vb] = keys[i + 1]; return mix(va, vb, clamp((u - a) / (b - a))); };

function cementTex() {
  const S = 2048, c = mkCanvas(S, S), g = c.getContext('2d'), R = rng(21), ppu = S / 8;
  g.fillStyle = '#6a6863'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { const x = R() * S, y = R() * S, r = 40 + R() * 260, d = R() < 0.5; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, d ? `rgba(70,64,58,${0.05 + R() * 0.08})` : `rgba(190,184,172,${0.04 + R() * 0.07})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.save(); g.translate(ox, oy); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); } }
  const im = g.getImageData(0, 0, S, S); for (let i = 0; i < S * S; i++) { const n = (R() - 0.5) * 26 + (R() < 0.02 ? -40 * R() : 0); im.data[i * 4] += n; im.data[i * 4 + 1] += n; im.data[i * 4 + 2] += n * 0.95; } g.putImageData(im, 0, 0);
  g.strokeStyle = 'rgba(48,44,40,0.55)'; g.lineWidth = 5; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 2 * ppu, 0); g.lineTo(k * 2 * ppu, S); g.stroke(); g.beginPath(); g.moveTo(0, k * 2 * ppu); g.lineTo(S, k * 2 * ppu); g.stroke(); }
  g.strokeStyle = 'rgba(200,195,185,0.25)'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 2 * ppu + 4, 0); g.lineTo(k * 2 * ppu + 4, S); g.stroke(); g.beginPath(); g.moveTo(0, k * 2 * ppu + 4); g.lineTo(S, k * 2 * ppu + 4); g.stroke(); }
  g.strokeStyle = 'rgba(40,36,33,0.35)'; g.lineWidth = 1.5; for (let i = 0; i < 18; i++) { let x = R() * S, y = R() * S; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (R() - 0.5) * 70; y += (R() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
function plasterTex() {
  const W = 1024, H = 256, c = mkCanvas(W, H), g = c.getContext('2d'), R = rng(31);
  g.fillStyle = '#d6cab2'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const x = R() * W, w = 4 + R() * 26, h = 30 + R() * 200; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(90,80,62,${0.1 + R() * 0.18})`); gr.addColorStop(1, 'rgba(90,80,62,0)'); g.fillStyle = gr; g.fillRect(x, 0, w, h); }
  const gb = g.createLinearGradient(0, H * 0.7, 0, H); gb.addColorStop(0, 'rgba(60,70,40,0)'); gb.addColorStop(1, 'rgba(60,64,40,0.35)'); g.fillStyle = gb; g.fillRect(0, 0, W, H);
  const im = g.getImageData(0, 0, W, H); for (let i = 0; i < W * H; i++) { const n = (R() - 0.5) * 18; im.data[i * 4] += n; im.data[i * 4 + 1] += n; im.data[i * 4 + 2] += n; } g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function windowTex(emissive) {
  const S = 256, c = mkCanvas(S, S), g = c.getContext('2d'), R = rng(emissive ? 41 : 41);
  g.fillStyle = emissive ? '#000' : '#3a3d45'; g.fillRect(0, 0, S, S);
  const cols = 8, rows = 8, cw = S / cols, ch = S / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const r = R(), lit = r < 0.38;
    if (emissive) { if (lit) { g.fillStyle = r < 0.12 ? '#cfe3ff' : '#ffcf8a'; g.globalAlpha = 0.5 + r; g.fillRect(x * cw + 6, y * ch + 7, cw - 12, ch - 13); g.globalAlpha = 1; } }
    else { g.fillStyle = r < 0.5 ? '#5b6274' : '#474c58'; g.fillRect(x * cw + 6, y * ch + 7, cw - 12, ch - 13); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const catenary = (a, b, sag, n = 40) => Array.from({ length: n + 1 }, (_, k) => { const f = k / n; return new THREE.Vector3(mix(a.x, b.x, f), mix(a.y, b.y, f) - sag * 4 * f * (1 - f), mix(a.z, b.z, f)); });

export function buildWorld(scene) {
  const W = {};
  // ---------- sky ----------
  const skyU = { uTop: { value: C('#5e93d6') }, uHor: { value: C('#ffd7a3') }, uSun: { value: new THREE.Vector3(-1, 0.3, 0.1).normalize() }, uSunCol: { value: C('#ffc483') }, uNight: { value: 0 }, uCloud: { value: C('#ffb38a') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol, uCloud; uniform float uNight; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n2(p); p *= 2.03; a *= 0.5; } return s; }
      void main(){ vec3 d = normalize(vP); float y = d.y;
        vec3 col = mix(uHor, uTop, pow(smoothstep(-0.02, 0.62, y), 0.55));
        if (y < 0.0) col = mix(uHor, uHor * 0.55, smoothstep(0.0, -0.25, y));
        float sd = max(0.0, dot(d, normalize(uSun)));
        col += uSunCol * (pow(sd, 9.0) * 0.55 + pow(sd, 90.0) * 0.6) * (1.0 - uNight);
        col += vec3(1.0, 0.92, 0.78) * smoothstep(0.99955, 0.99985, sd) * 6.0 * (1.0 - uNight) * step(-0.01, uSun.y);
        vec2 cp = d.xz / (y + 0.18) * 1.6; float cl = smoothstep(0.52, 0.78, fbm(cp + vec2(3.1, 1.7))) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.25, 0.5, y));
        col = mix(col, uCloud * (0.55 + 0.6 * pow(sd, 3.0)), cl * 0.75);
        vec2 sp = floor(d.xz / (y + 0.05) * 220.0); float st = step(0.9965, h(sp)) * smoothstep(0.08, 0.4, y) * uNight;
        col += vec3(st);
        gl_FragColor = vec4(col, 1.0); }` }));
  sky.frustumCulled = false; scene.add(sky); W.skyU = skyU;

  // ---------- sea (west) ----------
  const seaU = { uSun: skyU.uSun, uSunCol: skyU.uSunCol, uHor: skyU.uHor, uTop: skyU.uTop, uT: { value: 0 }, uNight: skyU.uNight };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 1, 1), new THREE.ShaderMaterial({ uniforms: seaU, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uSun, uSunCol, uHor, uTop; uniform float uT, uNight; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec3 v = normalize(vW - cameraPosition); vec2 p = vW.xz * 0.35;
        vec3 n = normalize(vec3((n2(p + uT * 0.3) - 0.5) * 0.5 + (n2(p * 3.1 - uT * 0.5) - 0.5) * 0.25, 1.0, (n2(p.yx * 1.3 + uT * 0.2) - 0.5) * 0.5));
        vec3 r = reflect(v, n); float fres = pow(1.0 - max(0.0, -v.y), 4.0);
        vec3 col = mix(uTop * 0.35 + vec3(0.02, 0.04, 0.06), uHor * 0.85, fres);
        float g = pow(max(0.0, dot(r, normalize(uSun))), 60.0) * (1.0 - uNight); col += uSunCol * g * 2.2;
        float sh = n2(vW.xz * 0.9 + vec2(uT * 0.4, -uT * 0.25)); col += uNight * (vec3(0.05, 0.06, 0.12) + vec3(1.0, 0.72, 0.42) * pow(sh, 7.0) * 0.55 * (0.4 + fres));
        float dist = length(vW.xz - cameraPosition.xz); col = mix(col, uHor, smoothstep(120.0, 430.0, dist));
        gl_FragColor = vec4(col, 1.0); }` }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(-480, -46, -40); scene.add(sea); W.seaU = seaU;

  // ---------- city ----------
  const R = rng(77), boxes = [];
  for (let i = 0; i < 230; i++) {
    const a = R() * Math.PI * 2, dir = new THREE.Vector2(Math.cos(a), Math.sin(a)); if (dir.x < -0.55) continue;   // the sea is to the west
    const r = 22 + Math.pow(R(), 0.8) * 120, x = dir.x * r, z = dir.y * r - 7; if (x < -26) continue;
    const w = 6 + R() * 12, d = 6 + R() * 12, tall = R() < 0.16, top = tall ? 8 + R() * 48 : -32 + R() * 26 + r * 0.06, h = top + 46;
    const g = new THREE.BoxGeometry(w, h, d); g.translate(x, top - h / 2, z);
    const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) { const face = Math.floor(k / 4), sx = face < 2 ? d : face < 4 ? w : w; uv.setXY(k, uv.getX(k) * (face === 2 || face === 3 ? 0.01 : sx / 22), uv.getY(k) * (face === 2 || face === 3 ? 0.01 : h / 22)); }
    boxes.push(g);
  }
  W.winMat = new THREE.MeshStandardMaterial({ map: windowTex(false), emissiveMap: windowTex(true), emissive: '#ffffff', emissiveIntensity: 0.1, roughness: 0.85, metalness: 0.1, color: '#8d8a88' });
  const city = new THREE.Mesh(mergeGeometries(boxes), W.winMat); scene.add(city);
  // a hazy ground plane under the city so the street level never shows a void
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: '#3b3a3f', roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set(200, -46.2, 0); scene.add(ground);

  // ---------- our building's roof ----------
  const fl = cementTex(); const fw = ROOF.x1 - ROOF.x0 + 0.6, fd = ROOF.z1 - ROOF.z0 + 0.6; fl.repeat.set(fw / 8, fd / 8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.96, metalness: 0, bumpMap: fl, bumpScale: 0.5 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set((ROOF.x0 + ROOF.x1) / 2, 0, (ROOF.z0 + ROOF.z1) / 2); floor.receiveShadow = true; scene.add(floor);
  const pl = plasterTex(), wallMat = (len) => { const m = new THREE.MeshStandardMaterial({ map: pl.clone(), roughness: 0.95 }); m.map.repeat.set(len / 4, 1); m.map.needsUpdate = true; return m; };
  const copeMat = new THREE.MeshStandardMaterial({ color: '#c9bea8', roughness: 0.9, map: pl });
  const wall = (x, z, lx, lz) => { const len = Math.max(lx, lz), m = new THREE.Mesh(new THREE.BoxGeometry(lx, 1.0, lz), wallMat(len)); m.position.set(x, 0.5, z); m.castShadow = false; m.receiveShadow = true; scene.add(m);
    const c = new THREE.Mesh(new THREE.BoxGeometry(lx + (lx > lz ? 0 : 0.08), 0.07, lz + (lz > lx ? 0 : 0.08)), copeMat); c.position.set(x, 1.035, z); c.castShadow = false; c.receiveShadow = true; scene.add(c); };
  const T = 0.25, L = ROOF.z1 - ROOF.z0 + 2 * T, Wd = ROOF.x1 - ROOF.x0 + 2 * T;
  wall(ROOF.x0 - T / 2, (ROOF.z0 + ROOF.z1) / 2, T, L); wall(ROOF.x1 + T / 2, (ROOF.z0 + ROOF.z1) / 2, T, L);
  wall(0, ROOF.z1 + T / 2, Wd, T); wall(0, ROOF.z0 - T / 2, Wd, T);
  // building facade below the parapet (seen in the pull-back)
  const facade = new THREE.Mesh(new THREE.BoxGeometry(Wd + 0.4, 46, L + 0.4), new THREE.MeshStandardMaterial({ color: '#a59d8f', roughness: 0.95, map: windowTex(false) }));
  facade.position.set(0, -23.05, (ROOF.z0 + ROOF.z1) / 2); facade.material.map.repeat.set(3, 6); scene.add(facade);

  // ---------- props ----------
  const props = new THREE.Group(); scene.add(props);
  // the empty chair, facing the sunset: nobody there
  // a white monobloc: one moulded piece, rounded seat, curved slotted back, tube arms, flared legs
  const plast = new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.38, metalness: 0, emissive: '#2a2622', emissiveIntensity: 0.12 });
  const slots = mkCanvas(256, 256), sg = slots.getContext('2d'); sg.fillStyle = '#fff'; sg.fillRect(0, 0, 256, 256); sg.fillStyle = '#000';
  for (const x of [70, 128, 186]) { sg.beginPath(); sg.roundRect(x - 9, 46, 18, 120, 9); sg.fill(); }
  const slotTex = new THREE.CanvasTexture(slots);
  const backMat = plast.clone(); backMat.alphaMap = slotTex; backMat.alphaTest = 0.5; backMat.side = THREE.DoubleSide;
  const chair = new THREE.Group();
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.47, 0.04, 0.45, 3, 0.018), plast); seat.position.y = 0.44; chair.add(seat);
  const backG = new THREE.Group(); backG.position.set(0, 0.46, 0.21); backG.rotation.x = 0.2; chair.add(backG);   // pivots at the seat's rear edge, reclines back
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.44, 32, 1, true, -0.62, 1.24), backMat); shell.position.set(0, 0.22, -0.42); backG.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.014, 6, 40, 1.24), plast); rim.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.62); rim.position.set(0, 0.44, -0.42); backG.add(rim);
  for (const sx of [-1, 1]) {
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(sx * 0.235, 0.8, 0.17), new THREE.Vector3(sx * 0.25, 0.64, 0.06), new THREE.Vector3(sx * 0.25, 0.62, -0.12), new THREE.Vector3(sx * 0.235, 0.47, -0.21)]);
    chair.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 24, 0.017, 8), plast));
    for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.038, 0.45, 12), plast); l.position.set(sx * 0.225, 0.215, sz * 0.2); l.rotation.set(sz * 0.12, 0, -sx * 0.1); chair.add(l); }
  }
  chair.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  chair.position.set(-5.35, 0, 5.72); chair.rotation.y = Math.PI / 2 + 0.22; props.add(chair); W.chair = chair;
  // cutting chai on the parapet
  const glassPts = [[0.0, 0], [0.027, 0], [0.029, 0.006], [0.037, 0.085], [0.035, 0.086]].map(([r, y]) => new THREE.Vector2(r, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(glassPts, 28), new THREE.MeshStandardMaterial({ color: '#f4f6f7', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.0335, 0.0275, 0.064, 28), new THREE.MeshStandardMaterial({ color: '#a9643a', roughness: 0.35, emissive: '#3a1a08', emissiveIntensity: 0.2 })); tea.position.y = 0.036;
  const chai = new THREE.Group(); chai.add(tea, glass); chai.position.set(ROOF.x0 - T / 2, 1.07, 5.55); chai.traverse((m) => { if (m.isMesh) m.castShadow = true; }); props.add(chai); W.chaiPos = chai.position.clone().add(new THREE.Vector3(0, 0.09, 0));
  // tulsi pots by the parapet
  const pot = new THREE.MeshStandardMaterial({ color: '#b5603a', roughness: 0.9 }), leaf = new THREE.MeshStandardMaterial({ color: '#4f7a3a', roughness: 0.8 });
  for (const [x, z, s] of [[-5.75, 6.75, 1], [-5.8, -2.6, 0.8], [5.75, 6.7, 0.9]]) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.32, 18), pot); p.position.y = 0.16; g.add(p);
    const Rl = rng(Math.round(x * 100 + z)); for (let i = 0; i < 26; i++) { const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + Rl() * 0.04, 0), leaf); lf.position.set((Rl() - 0.5) * 0.3, 0.38 + Rl() * 0.4, (Rl() - 0.5) * 0.3); g.add(lf); }
    g.scale.setScalar(s); g.position.set(x, 0, z); g.traverse((m) => { if (m.isMesh) { m.castShadow = true; } }); props.add(g); }
  // the black water tank on a brick stand
  const tankPts = []; for (let k = 0; k <= 12; k++) { const y = 0.6 + k * 0.11; tankPts.push(new THREE.Vector2(0.72 + (k % 2 ? 0.025 : 0), y)); }
  tankPts.unshift(new THREE.Vector2(0, 0.6)); tankPts.push(new THREE.Vector2(0.55, 2.0), new THREE.Vector2(0.22, 2.06), new THREE.Vector2(0.22, 2.14), new THREE.Vector2(0, 2.14));
  const tank = new THREE.Mesh(new THREE.LatheGeometry(tankPts, 40), new THREE.MeshStandardMaterial({ color: '#1c1d20', roughness: 0.55, metalness: 0.05 }));
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.6, 1.7), new THREE.MeshStandardMaterial({ color: '#9c5b3e', roughness: 0.95 })); stand.position.y = 0.3;
  const tg = new THREE.Group(); tg.add(tank, stand); tg.position.set(5.3, 0, -20.65); tg.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); props.add(tg);
  // clothesline along the east parapet
  const poleMat = new THREE.MeshStandardMaterial({ color: '#7d7f83', roughness: 0.5, metalness: 0.6 });
  const pa = new THREE.Vector3(5.6, 1.95, -1.5), pb = new THREE.Vector3(5.6, 1.95, -9.5);
  for (const p of [pa, pb]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.95, 10), poleMat); m.position.set(p.x, 0.975, p.z); m.castShadow = true; props.add(m); }
  const rope = catenary(pa, pb, 0.16, 30); props.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rope), 60, 0.006, 5), new THREE.MeshStandardMaterial({ color: '#d8d2c4' })));
  W.clothes = [];
  [['#f28cb8', 0.9, 1.3, 0.18], ['#86c5f4', 0.55, 0.7, 0.38], ['#f4d35e', 0.5, 0.75, 0.55], ['#f3f1ea', 0.6, 0.95, 0.72]].forEach(([c, w, h, f], k) => {
    const g = new THREE.PlaneGeometry(w, h, 6, 8); g.translate(0, -h / 2, 0); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: THREE.DoubleSide }));
    const p = rope[Math.round(f * 30)]; m.position.set(p.x, p.y, p.z); m.rotation.y = Math.PI / 2; m.castShadow = true; m.receiveShadow = true; props.add(m);
    W.clothes.push({ m, base: g.attributes.position.array.slice(), h, k });
  });
  // string lights: five zig-zag strings on bamboo, high above the floor
  const bamboo = new THREE.MeshStandardMaterial({ color: '#b39a62', roughness: 0.8 });
  const pts = [[2.0, 7.05], [6.0, 1.2],   // string 0 starts on the front parapet, clear of the hook and the final descent
                [-6.0, -4.6], [6.0, -10.4], [-6.0, -16.0], [6.0, -21.1]];
  pts.forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 5.1, 8), bamboo); m.position.set(x, 2.55, z); m.castShadow = true; props.add(m); });
  W.strings = []; const wireMat = new THREE.MeshStandardMaterial({ color: '#22201d', roughness: 0.8 });
  for (let j = 0; j < 5; j++) {
    // 5.0 m: every frame keeps >= 1.5 m between the lens and any wire, bulb or pole in view (checked per frame)
    const a = new THREE.Vector3(pts[j][0], 5.0, pts[j][1]), b = new THREE.Vector3(pts[j + 1][0], 5.0, pts[j + 1][1]), wire = catenary(a, b, 0.55, 48);
    props.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire), 96, 0.008, 4), wireMat));
    const n = 30, bulbMat = new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffc977', emissiveIntensity: 0, roughness: 0.3 });
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), bulbMat, n), d = new THREE.Object3D(), curve = new THREE.CatmullRomCurve3(wire);
    for (let k = 0; k < n; k++) { const p = curve.getPoint((k + 0.5) / n); d.position.set(p.x, p.y - 0.06, p.z); d.updateMatrix(); im.setMatrixAt(k, d.matrix); }
    props.add(im); const light = new THREE.PointLight('#ffc27a', 0, 12, 1.4); const mid = curve.getPoint(0.5); light.position.set(mid.x, mid.y - 0.3, mid.z); scene.add(light);
    W.strings.push({ mat: bulbMat, light });
  }
  // a warm practical over the chai: at night it lights the parapet coping, the glass and the chalk
  W.chaiLamp = new THREE.PointLight('#ffc27a', 0, 5, 1.6); W.chaiLamp.position.set(-5.75, 3.55, 6.55); scene.add(W.chaiLamp);

  // ---------- lights ----------
  W.hemi = new THREE.HemisphereLight('#ffe0b8', '#5a4636', 1.1); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#ffc483', 3.2); W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.02;
  const sc = W.sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 0.5; sc.far = 60; scene.add(W.sun, W.sun.target);
  W.moon = new THREE.DirectionalLight('#8ea2ff', 0); W.moon.position.set(8, 20, 10); scene.add(W.moon);
  scene.fog = new THREE.Fog('#ffd7a3', 70, 460);

  // ---------- time of day ----------
  W.tod = (t) => smooth(lerpN([[0, 0], [30, 0.33], [46, 0.6], [52.6, 0.8], [55.4, 1.0], [99, 1.0]], t));
  W.setTime = (t, focus, renderer) => {
    const u = W.tod(t), el = (lerpN([[0, 19], [0.33, 12.5], [0.6, 4.5], [0.8, -1.5], [1, -7]], u) * Math.PI) / 180;
    const sd = new THREE.Vector3(-Math.cos(el) * 0.985, Math.sin(el), Math.cos(el) * 0.17).normalize(); skyU.uSun.value.copy(sd);
    const sunCol = lerpC([[0, '#ffc483'], [0.33, '#ffab68'], [0.6, '#ff8456'], [0.8, '#d0596a'], [1, '#4b3e6a']], u);
    skyU.uSunCol.value.copy(sunCol); W.sun.color.copy(sunCol); W.sun.intensity = lerpN([[0, 3.3], [0.33, 3.1], [0.6, 2.3], [0.8, 0.55], [1, 0.0]], u);
    skyU.uTop.value.copy(lerpC([[0, '#6c98d4'], [0.33, '#5781c8'], [0.6, '#3f5598'], [0.8, '#23306a'], [1, '#0b1230']], u));
    skyU.uHor.value.copy(lerpC([[0, '#ffbe7a'], [0.33, '#ffb07a'], [0.6, '#ff8a6b'], [0.8, '#b05f7f'], [1, '#2c2b55']], u));
    skyU.uCloud.value.copy(lerpC([[0, '#ffe3c4'], [0.33, '#ffbe94'], [0.6, '#ff8f84'], [0.8, '#8c5a82'], [1, '#1d2142']], u));
    skyU.uNight.value = smooth(lin(u, 0.78, 1.0));
    W.hemi.color.copy(lerpC([[0, '#cbd9f4'], [0.33, '#d3d1ea'], [0.6, '#c7a6c2'], [0.8, '#7878b8'], [1, '#4c5c9e']], u)); W.hemi.groundColor.set('#3e3c3a');
    W.hemi.intensity = lerpN([[0, 1.3], [0.6, 1.1], [0.8, 0.8], [1, 0.66]], u);
    W.moon.intensity = lerpN([[0, 0], [0.75, 0], [1, 0.55]], u);
    scene.fog.color.copy(skyU.uHor.value); W.winMat.emissiveIntensity = mix(0.06, 1.5, smooth(lin(u, 0.45, 0.95)));
    W.sun.position.copy(focus).addScaledVector(sd, 24); W.sun.target.position.copy(focus); W.sun.target.updateMatrixWorld();
    // the strings come on one by one through sunset (t 44-47), then glow into the night
    const night = smooth(lin(u, 0.5, 1.0));
    W.strings.forEach((s, j) => { const on = lin(t, 44.2 + j * 0.55, 44.32 + j * 0.55), fl = on > 0 && on < 1 ? 0.5 : 1; s.mat.emissiveIntensity = on * fl * mix(1.2, 3.4, night); s.light.intensity = on * mix(0.6, 7, night); });
    W.chaiLamp.intensity = lin(t, 44.2, 44.32) * mix(0.4, 5, night);
    // laundry in the evening breeze
    W.clothes.forEach(({ m, base, h, k }) => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = base[i * 3 + 1], f = -y / h; p.setZ(i, base[i * 3 + 2] + Math.sin(t * 1.6 + k * 1.3 + y * 2.1) * 0.06 * f + Math.sin(t * 3.1 + k + base[i * 3] * 4) * 0.012 * f); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
    seaU.uT.value = t; if (renderer) renderer.toneMappingExposure = mix(1.1, 1.32, night);
    return u;
  };
  return W;
}
