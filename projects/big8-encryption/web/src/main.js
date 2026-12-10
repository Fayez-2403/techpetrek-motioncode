// 8 COMPANIES, 1 WARNING (Tech pe Trek). A steel vault door with eight sockets. The eight signatories named by the BBC
// (OpenAI, Anthropic, Microsoft, Google, Cloudflare, Amazon, Oracle, Apple) dock into it on Liam's words. Each claim then
// appears as the BBC's own paragraph (real page crops, web/public/page), and the marked phrase is the one Liam says.
// Amber means "alert" (the cracks, the markers). The post-quantum lattice is drawn white. The lattice and the cracks are
// illustrations: nobody has published what was found.
// seek(t) is pure: no clocks, no unseeded random. Every beat comes from timeline.json (scripts/audio/fit_timeline.py).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), S = H / 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const e5 = (x) => 1 - Math.pow(1 - clamp(x), 5);          // land: most travel in the first frames, long tail
const eIn = (x) => Math.pow(clamp(x), 3);                   // leave: accelerate
const eIO = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const AMBER = new THREE.Color('#ffb020');
function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const img = (u) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('image ' + u)); i.src = u; });
const ctex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

async function main() {
  const TL = await (await fetch('timeline.json')).json(), B = TL.beats;
  const BOX = (await (await fetch('page/boxes.json')).json()).boxes;
  for (const [f, u] of [['Archivo', 'fonts/Archivo-VF.ttf'], ['Inter', 'fonts/InterVariable.woff2'], ['Mono', 'fonts/JetBrainsMono-VF.ttf']]) {
    const ff = new FontFace(f, `url(${u})`, { weight: '100 900' }); await ff.load(); document.fonts.add(ff);
  }
  const R = rng(808);

  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  document.body.style.cssText = 'margin:0;background:#07090c;overflow:hidden';
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#07090c');
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 200); scene.add(camera);

  const key = new THREE.SpotLight('#fff1dc', 260, 40, 0.55, 0.6, 1.6); key.position.set(-4.5, 6.5, 7); scene.add(key, key.target);
  const rim = new THREE.PointLight('#9fc4ff', 30, 20, 1.8); rim.position.set(4.5, -2.5, 3); scene.add(rim);
  const amb = new THREE.AmbientLight('#1a2230', 0.6); scene.add(amb);

  // ---------- textures (seeded) ----------
  function brushed(w, h, base, lines, radial) {
    const [c, g] = canvas(w, h); g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (radial) {
      const cx = w / 2, cy = h / 2;
      for (let r = 6; r < w / 2; r += 1.5 + R() * 2.5) { g.strokeStyle = `rgba(255,255,255,${0.015 + R() * 0.05})`; g.lineWidth = 0.6 + R(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
      for (const [r0, wd, a] of [[0.30, 10, 0.55], [0.47, 6, 0.5], [0.62, 14, 0.6], [0.88, 8, 0.55], [0.97, 18, 0.7]]) {
        g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = wd; g.beginPath(); g.arc(cx, cy, r0 * w / 2, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r0 * w / 2 + wd / 2 + 1, 0, Math.PI * 2); g.stroke();
      }
    } else {
      for (let i = 0; i < lines; i++) { g.strokeStyle = `rgba(255,255,255,${R() * 0.04})`; g.lineWidth = 1; const y = R() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (R() - 0.5) * 6); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,0.55)';
      for (let x = 0; x < w; x += w / 6) g.fillRect(x, 0, 3, h);
      for (let y = 0; y < h; y += h / 10) g.fillRect(0, y, w, 3);
      for (let x = w / 12; x < w; x += w / 6) for (let y = h / 20; y < h; y += h / 10) { g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(x - w / 14, y - h / 24, 5, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(x - w / 14 + 1.5, y - h / 24 + 1.5, 4, 0, 7); g.fill(); }
    }
    return ctex(c);
  }

  // ---------- the wall and the door ----------
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: brushed(2048, 2048, '#20262e', 3000, false), metalness: 0.55, roughness: 0.55, color: '#9aa3ae' }));
  wall.position.z = -0.6; scene.add(wall);
  const DR = 2.3;                                                           // door radius
  const door = new THREE.Group(); scene.add(door);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(DR + 0.14, 0.2, 32, 160), new THREE.MeshStandardMaterial({ color: '#5c6672', metalness: 0.95, roughness: 0.28 }));
  frame.position.z = 0.05; door.add(frame);
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(DR, DR, 0.5, 160), new THREE.MeshStandardMaterial({ color: '#3b434d', metalness: 0.9, roughness: 0.35 }));
  slab.rotation.x = Math.PI / 2; slab.position.z = -0.1; door.add(slab);
  const faceMat = new THREE.MeshStandardMaterial({ map: brushed(2048, 2048, '#4a535e', 0, true), metalness: 0.92, roughness: 0.3, color: '#c9d0d8' });
  const face = new THREE.Mesh(new THREE.CircleGeometry(DR, 160), faceMat); face.position.z = 0.152; door.add(face);
  const turn = new THREE.Group(); door.add(turn);                           // the socket ring turns when it locks

  // cracks: a seeded branching map. R = the order the crack is drawn in (0..1), G = line mask
  const crackMat = (() => {
    const N = 2048, [c, g] = canvas(N, N); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
    const cr = rng(31);
    const seg = (x, y, a, len, w, o0, depth) => {
      let px = x, py = y; const steps = 14;
      for (let i = 0; i < steps; i++) {
        a += (cr() - 0.5) * 0.7; const nx = px + Math.cos(a) * len / steps, ny = py + Math.sin(a) * len / steps;
        const o = o0 + (i / steps) * (0.55 / (depth + 1));
        g.strokeStyle = `rgb(${Math.round(clamp(o) * 255)},255,0)`; g.lineWidth = Math.max(1.2, w * (1 - i / steps * 0.6)); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
        if (depth < 3 && cr() < 0.16) seg(nx, ny, a + (cr() < 0.5 ? -1 : 1) * (0.5 + cr() * 0.6), len * 0.55, w * 0.6, o, depth + 1);
        px = nx; py = ny;
      }
    };
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + cr() * 0.5; const r0 = N * 0.2; seg(N / 2 + Math.cos(a) * r0, N / 2 + Math.sin(a) * r0, a, N * (0.25 + cr() * 0.12), 7, cr() * 0.2, 0); }
    const t = ctex(c, false); t.colorSpace = THREE.NoColorSpace;
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      uniforms: { map: { value: t }, prog: { value: 0 }, heat: { value: 0 }, col: { value: AMBER.clone().multiplyScalar(2.2) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform sampler2D map; uniform float prog, heat; uniform vec3 col; varying vec2 vUv;
        void main(){ vec4 m = texture2D(map, vUv); float on = smoothstep(m.r - 0.03, m.r, prog) * m.g;
          float d = length(vUv - .5) * 2.; on *= smoothstep(1.0, 0.94, d);
          gl_FragColor = vec4(col * heat * on, 1.); }` });
  })();
  const cracks = new THREE.Mesh(new THREE.PlaneGeometry(DR * 2, DR * 2), crackMat); cracks.position.z = 0.156; door.add(cracks);

  // the centre 8
  const eightMat = (() => {
    const [c, g] = canvas(1024, 1024); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '900 1000px Archivo'; const y = 860;
    g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 40; g.shadowOffsetY = 18; g.fillStyle = '#20252c'; g.fillText('8', 512, y); g.shadowColor = 'transparent';
    const gr = g.createLinearGradient(0, 80, 0, 900); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.42, '#cfd6de'); gr.addColorStop(0.5, '#7d8794'); gr.addColorStop(0.62, '#e8edf2'); gr.addColorStop(1, '#9aa4b0');
    g.fillStyle = gr; g.fillText('8', 512, y);
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.strokeText('8', 512, y);
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { map: { value: ctex(c) }, sweep: { value: -1 }, k: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform sampler2D map; uniform float sweep, k; varying vec2 vUv;
        void main(){ vec4 c = texture2D(map, vUv); float b = exp(-pow((vUv.x + vUv.y * .6 - sweep) * 7., 2.));
          gl_FragColor = vec4(c.rgb * k * (0.78 + 0.9 * b), c.a); }` });
  })();
  const eight = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.15), eightMat); eight.position.set(0, 0.02, 0.2); door.add(eight);

  // ---------- the eight sockets and caps ----------
  const NAMES = ['openai', 'anthropic', 'microsoft', 'google', 'cloudflare', 'amazon', 'oracle', 'apple'];
  const COLOUR = { microsoft: 1, google: 1, cloudflare: 1 };
  const SR = 1.68, CR = 0.37;
  const slots = [];
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 2 - i / 8 * Math.PI * 2, x = Math.cos(a) * SR, y = Math.sin(a) * SR;
    const g = new THREE.Group(); g.position.set(x, y, 0.16); turn.add(g);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(CR + 0.03, 64), new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.9 })); hole.position.z = 0.002; g.add(hole);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(CR + 0.06, 0.028, 16, 96), new THREE.MeshStandardMaterial({ color: '#6b7682', metalness: 0.95, roughness: 0.25, emissive: AMBER, emissiveIntensity: 0 }));
    ring.position.z = 0.01; g.add(ring);
    // the cap: a steel puck with the company's official mark on its face
    const im = await img(`logos/${NAMES[i]}.svg`);
    const [c, cg] = canvas(512, 512);
    const rg = cg.createRadialGradient(200, 170, 20, 256, 256, 256); rg.addColorStop(0, '#3a424c'); rg.addColorStop(1, '#14181d');
    cg.fillStyle = rg; cg.beginPath(); cg.arc(256, 256, 256, 0, 7); cg.fill();
    cg.strokeStyle = 'rgba(255,255,255,0.18)'; cg.lineWidth = 8; cg.beginPath(); cg.arc(256, 256, 244, 0, 7); cg.stroke();
    const box = 270, sc = Math.min(box / im.width, box / im.height), iw = im.width * sc, ih = im.height * sc;
    cg.drawImage(im, 256 - iw / 2, 256 - ih / 2, iw, ih);
    const ft = ctex(c);
    const cap = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, 0.14, 64), new THREE.MeshStandardMaterial({ color: '#59636e', metalness: 0.95, roughness: 0.3 }));
    body.rotation.x = Math.PI / 2; cap.add(body);
    const top = new THREE.Mesh(new THREE.CircleGeometry(CR, 64), new THREE.MeshStandardMaterial({ map: ft, emissiveMap: ft, emissive: '#ffffff', emissiveIntensity: COLOUR[NAMES[i]] ? 0.55 : 0.42, metalness: 0.2, roughness: 0.55 }));
    top.position.z = 0.071; cap.add(top);
    g.add(cap);
    slots.push({ g, ring, cap, name: NAMES[i], t: B[NAMES[i]] });
  }

  // ---------- the post-quantum lattice (illustration) ----------
  const LAT = [];
  for (let ix = -3; ix <= 3; ix++) for (let iy = -5; iy <= 5; iy++) for (let iz = 0; iz <= 2; iz++) LAT.push(new THREE.Vector3(ix * 0.95, iy * 0.95 + 0.0, 0.7 + iz * 0.9));
  const nodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#dff1ff').multiplyScalar(1.6), toneMapped: false, transparent: true });
  const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 12, 8), nodeMat, LAT.length); scene.add(nodes);
  const edges = []; for (let i = 0; i < LAT.length; i++) for (let j = i + 1; j < LAT.length; j++) if (Math.abs(LAT[i].distanceTo(LAT[j]) - 0.95) < 0.01) edges.push([i, j]);
  const lgeo = new THREE.BufferGeometry(); const lpos = new Float32Array(edges.length * 6); lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  const lmat = new THREE.LineBasicMaterial({ color: '#bfe3ff', transparent: true, opacity: 0, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const lattice = new THREE.LineSegments(lgeo, lmat); scene.add(lattice);
  const DUM = new THREE.Object3D();
  const latDelay = LAT.map((p) => Math.hypot(p.x, p.y * 0.8) / 5.2 + (p.z - 0.7) * 0.08);
  function placeLattice(t) {
    const p = (t - B.pq) / 1.6;                                             // the cage closes in 1.6 s from "post-quantum"
    let k = 0;
    for (let i = 0; i < LAT.length; i++) {
      const u = e5(lin(p, latDelay[i], latDelay[i] + 0.25));
      DUM.position.copy(LAT[i]); DUM.position.z += (1 - u) * 1.5; DUM.scale.setScalar(u < 0.001 ? 0.0001 : mix(2.2, 1, u)); DUM.updateMatrix(); nodes.setMatrixAt(i, DUM.matrix);
    }
    nodes.instanceMatrix.needsUpdate = true;
    for (const [i, j] of edges) {
      const u = e5(lin(p, Math.max(latDelay[i], latDelay[j]) + 0.15, Math.max(latDelay[i], latDelay[j]) + 0.55));
      const a = LAT[i], b = LAT[j];
      lpos.set([a.x, a.y, a.z, mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.z, b.z, u)], k); k += 6;
    }
    lgeo.attributes.position.needsUpdate = true;
    const on = t >= B.pq;
    nodes.visible = lattice.visible = on;
    lmat.opacity = 0.28; nodeMat.opacity = 0.9;
  }

  // ---------- BBC page cards (camera space) ----------
  const cardScene = new THREE.Scene(), cardCam = new THREE.PerspectiveCamera(40, W / H, 0.05, 50); cardScene.add(cardCam);
  const PAGE_W = 0.92 * 2 * 2 * Math.tan(THREE.MathUtils.degToRad(20)) * (W / H);   // 92 % of the frame width at distance 2
  async function card(keys, marks) {
    const ims = await Promise.all(keys.map((k) => img(`page/${k}.png`)));
    const pad = 54, foot = 96, cw = ims[0].width + pad * 2;
    const ch = ims.reduce((s, i) => s + i.height, 0) + pad * 2 + foot;
    const [c, g] = canvas(cw, ch); g.fillStyle = '#ffffff'; g.fillRect(0, 0, cw, ch);
    let y = pad; const rects = [], sx = ims[0].width / BOX[keys[0]].w;
    keys.forEach((k, n) => {
      g.drawImage(ims[n], pad, y);
      if (marks[k]) for (const m of BOX[k].marks) rects.push({ x0: (pad + m.x * sx - 6) / cw, x1: (pad + (m.x + m.w) * sx + 6) / cw, y0: 1 - (y + (m.y + m.h) * sx + 4) / ch, y1: 1 - (y + m.y * sx - 4) / ch, at: marks[k] });
      y += ims[n].height;
    });
    g.fillStyle = '#e4e4e4'; g.fillRect(pad, ch - foot, cw - pad * 2, 3);
    g.fillStyle = '#6b6b6b'; g.font = '500 34px Mono'; g.textBaseline = 'middle'; g.fillText('BBC News · 3 Dec 2026 · bbc.com/news', pad, ch - foot / 2 + 4);
    const h = PAGE_W * ch / cw;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { map: { value: ctex(c) }, rects: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, prog: { value: new Array(6).fill(0) }, amber: { value: new THREE.Color('#ffc94a') }, alpha: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform sampler2D map; uniform vec4 rects[6]; uniform float prog[6]; uniform vec3 amber; uniform float alpha; varying vec2 vUv;
        void main(){ vec4 c = texture2D(map, vUv); vec3 m = vec3(1.);
          for (int i = 0; i < 6; i++) { vec4 r = rects[i]; float px = mix(r.x, r.z, prog[i]);
            float inside = step(r.x, vUv.x) * step(vUv.x, px) * step(r.y, vUv.y) * step(vUv.y, r.w) * step(0.0001, prog[i]);
            m = mix(m, amber, inside); }
          gl_FragColor = vec4(c.rgb * m, alpha); }` });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, h), mat); mesh.renderOrder = 10;
    const [sc2, sg] = canvas(256, 256); const sgr = sg.createRadialGradient(128, 128, 40, 128, 128, 128); sgr.addColorStop(0, 'rgba(0,0,0,0.75)'); sgr.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = sgr; sg.fillRect(0, 0, 256, 256);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W * 1.25, h * 1.6), new THREE.MeshBasicMaterial({ map: ctex(sc2), transparent: true, depthTest: false, depthWrite: false, opacity: 0.9 }));
    shadow.position.set(0.01, -0.03, -0.01); shadow.renderOrder = 9;
    const grp = new THREE.Group(); grp.add(shadow, mesh); cardCam.add(grp); grp.visible = false;
    return { grp, mat, rects, h };
  }
  const CARDS = [
    { c: await card(['headline', 'lede', 'eight'], { eight: B.ask + 0.15, lede: B.asap }), t0: B.ask, t1: B.nsa, y: 0.16 },
    { c: await card(['nsa'], { nsa: B.threat }), t0: B.nsa_word - 0.1, t1: B.anthropic_line, y: 0.2 },
    { c: await card(['anthropic', 'anthropic2'], { anthropic: B.flaws }), t0: B.anthropic_line + 0.9, t1: B.prince, y: 0.12 },
    { c: await card(['princeIntro', 'prince'], { princeIntro: B.prince + 0.45, prince: B.yes }), t0: B.prince + 0.25, t1: B.calm, y: 0.14 },
    { c: await card(['notimm'], { notimm: B.immediate }), t0: B.calm_nsa - 0.1, t1: B.cta, y: 0.16 },
  ];
  function placeCards(t) {
    let vis = 0;
    for (const K of CARDS) {
      const { grp, mat, rects, h } = K.c;
      const on = t >= K.t0 && t < K.t1; grp.visible = on; if (!on) continue;
      const u = e5(lin(t, K.t0, K.t0 + 0.42)), out = eIn(lin(t, K.t1 - 0.22, K.t1));
      vis = Math.max(vis, u * (1 - out));
      // push in on the phrase being marked: the marked line moves toward the frame centre, the page edge may crop
      let zoom = 1.0, fx = 0, fy = 0;
      const groups = [...new Set(rects.map((r) => r.at))].sort((a, b) => a - b);
      for (const at of groups) {
        const rs = rects.filter((r) => r.at === at);
        const cx = (rs[0].x0 + rs[0].x1) / 2 - 0.5, cy = (Math.min(...rs.map((r) => r.y0)) + Math.max(...rs.map((r) => r.y1))) / 2 - 0.5;
        const k = eIO(lin(t, at - 0.35, at + 0.35));
        zoom = mix(zoom, 1.12, k); fx = mix(fx, cx, k); fy = mix(fy, cy, k);
        // the marker sweeps each line of the phrase in turn
        const total = rs.reduce((s, r) => s + (r.x1 - r.x0), 0); let acc = 0;
        for (const r of rs) {
          const i = rects.indexOf(r), w = (r.x1 - r.x0) / total;
          const p = lin(t, at + acc * 0.45, at + (acc + w) * 0.45); acc += w;
          mat.uniforms.rects.value[i].set(r.x0, r.y0, r.x1, r.y1); mat.uniforms.prog.value[i] = e5(p) * 0.999 + (p > 0 ? 0.001 : 0);
        }
      }
      const drift = (t - K.t0) * 0.006;
      const FW = PAGE_W / 0.92, maxS = Math.max(0, (PAGE_W * zoom - FW) / 2) + 0.05 * FW;
      const half = h * zoom / 2, lo = -0.25 + half, hi = 0.70 - half;           // the card's bottom stays above the captions
      const cy = lo <= hi ? clamp(K.y - fy * h * zoom * 0.9, lo, hi) : lo;
      grp.position.set(0 * maxS * fx, mix(-1.05, cy, u) + out * 1.2 + drift, -2);
      grp.scale.setScalar(zoom * mix(1.06, 1, u));
      grp.rotation.set(mix(-0.35, -0.04, u), mix(0.06, 0.015, u), mix(0.05, -0.012, u));
      mat.uniforms.alpha.value = 1;
    }
    return vis;
  }

  // ---------- shots: each cut lands on a spoken word, mid-move ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const SH = [
    [0, 'wide'], [B.google - 0.02, 'orbit'], [B.ask, 'low'], [B.nsa, 'face'], [B.anthropic_line, 'anth'],
    [B.prince, 'cf'], [B.calm, 'calm'], [B.cta, 'cage'], [B.follow, 'out'],
  ];
  const slotPos = (i) => { const a = Math.PI / 2 - i / 8 * Math.PI * 2; return V(Math.cos(a) * SR, Math.sin(a) * SR, 0.2); };
  function cam(t) {
    let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) k = i;
    const [t0, name] = SH[k], t1 = (SH[k + 1] || [TL.duration])[0], u = lin(t, t0, t1), l = t - t0;
    let p, q;
    switch (name) {
      case 'wide': p = V(mix(-0.35, 0.2, u), mix(-0.8, -0.6, u), mix(14.2, 12.6, eIO(u))); q = V(0, -0.55, 0); break;
      case 'orbit': { const a = mix(-0.32, -0.2, u); p = V(Math.sin(a) * 11.2, mix(-1.3, -1.0, u), Math.cos(a) * 11.2); q = V(0.15, -0.5, 0); break; }
      case 'low': p = V(mix(2.2, 1.7, u), mix(-4.4, -4.0, u), mix(8.8, 8.2, u)); q = V(0, -0.9, 0); break;
      case 'face': { const a = mix(0.42, 0.3, u); p = V(Math.sin(a) * 9.0, mix(0.8, 0.3, u), Math.cos(a) * 9.0); q = V(0, -1.0, 0); break; }
      case 'anth': { const s = slotPos(1); p = V(s.x + mix(0.9, 0.6, u), s.y - 2.4, mix(4.4, 4.0, u)); q = V(s.x, s.y - 1.25, 0); break; }
      case 'cf': { const s = slotPos(4); p = V(s.x - mix(0.8, 0.5, u), s.y - 1.2, mix(4.2, 3.8, u)); q = V(s.x, s.y - 0.6, 0); break; }
      case 'calm': p = V(mix(-0.8, -0.4, u), -0.8, mix(12.6, 13.0, u)); q = V(0, -0.8, 0); break;
      case 'cage': { const a = mix(0.5, 0.18, eIO(u)); p = V(Math.sin(a) * 15.0, mix(-2.0, -1.1, u), Math.cos(a) * 15.0); q = V(0, -0.8, 0.8); break; }
      case 'out': { const a = mix(0.18, 0.1, e5(lin(t, t0, t0 + 1.6))); p = V(Math.sin(a) * 16.5, -0.8, Math.cos(a) * 16.5); q = V(0, -0.4, 0.8); break; }
    }
    // a two-frame kick when a cap docks
    for (const s of slots) { const d = t - (s.t + 0.2); if (d >= 0 && d < 0.08) p.y += 0.035 * (1 - d / 0.08); }
    camera.position.copy(p); camera.lookAt(q);
    return name;
  }

  function placeDoor(t) {
    // the 8 crashes in from 3.2x at frame 0, the sheen runs on "आठ"
    const u = e5(lin(t, 0, 0.32));
    eight.scale.setScalar(mix(3.2, 1, u)); eight.position.z = mix(1.6, 0.2, u);
    eightMat.uniforms.sweep.value = mix(-0.6, 2.2, lin(t, B.eight - 0.05, B.eight + 0.55));
    // caps arrive from 3.5x, 12 frames, on their names; the socket rim flashes when each one seats
    for (const s of slots) {
      const a = lin(t, s.t, s.t + 0.2), on = t >= s.t;
      s.cap.visible = on;
      s.cap.scale.setScalar(mix(3.5, 1, e5(a))); s.cap.position.z = mix(2.6, 0.08, e5(a));
      s.cap.rotation.z = mix(-0.6, 0, e5(a));
      const flash = on ? Math.exp(-Math.max(0, t - s.t - 0.2) * 5) : 0;
      const wait = t < s.t ? 0.35 + 0.25 * Math.sin(t * 5 + s.g.position.x) : 0;
      const chase = Math.exp(-Math.abs(t - (B.together + slots.indexOf(s) * 0.055)) * 14) * (t < B.openai ? 1 : 0);
      s.ring.material.emissiveIntensity = (t < B.ask ? wait : 0) + flash * 3 + chase * 3.5;
    }
    // Anthropic and Cloudflare caps rise out of their sockets in their shots
    for (const [n, t0, t1] of [['anthropic', B.anthropic_line, B.prince], ['cloudflare', B.prince, B.calm]]) {
      const s = slots.find((x) => x.name === n);
      const up = e5(lin(t, t0, t0 + 0.4)) * (1 - eIO(lin(t, t1 - 0.4, t1)));
      if (t >= t0 && t < t1) { s.cap.position.z = 0.08 + up * 0.55; s.cap.rotation.x = up * 0.18; }
      else s.cap.rotation.x = 0;
    }
    // the ring locks: a 1/16 turn after the last cap seats (the handoff to the page)
    turn.rotation.z = -Math.PI / 8 * e5(lin(t, B.apple + 0.3, B.apple + 0.75));
    // cracks: spread from "discoveries" to "significant threat", stay amber, cool on "panic mat karo"
    crackMat.uniforms.prog.value = mix(0, 1.02, e5(lin(t, B.discoveries, B.threat + 0.6)));
    crackMat.uniforms.heat.value = t < B.discoveries ? 0 : (1 - 0.92 * eIO(lin(t, B.calm, B.immediate + 0.8))) * (t < B.pq ? 1 : 1 - eIO(lin(t, B.pq, B.pq + 1.0)));
  }

  // ---------- overlay: captions + outro (DOM, Inter) ----------
  const css = document.createElement('style');
  css.textContent = `
    #cap{position:absolute;left:${70 * S}px;right:${70 * S}px;top:${1330 * S}px;text-align:center;font:800 ${66 * S}px/1.12 Inter;letter-spacing:${-0.5 * S}px;color:#fff;text-shadow:0 ${3 * S}px ${18 * S}px rgba(0,0,0,.85),0 0 ${4 * S}px rgba(0,0,0,.9)}
    #cap span{display:inline-block;margin:0 ${9 * S}px;transition:none}
    #out{position:absolute;left:0;right:0;top:${560 * S}px;display:flex;flex-direction:column;align-items:center;gap:${30 * S}px;opacity:0}
    #out img{width:${330 * S}px;height:${330 * S}px;border-radius:50%;box-shadow:0 ${10 * S}px ${50 * S}px rgba(0,0,0,.7),0 0 0 ${5 * S}px rgba(255,255,255,.85)}
    #out .h{font:700 ${58 * S}px Inter;color:#fff;letter-spacing:${-0.5 * S}px;text-shadow:0 ${3 * S}px ${16 * S}px rgba(0,0,0,.8)}
    #src{position:absolute;left:50%;top:${1490 * S}px;transform:translateX(-50%);white-space:nowrap;padding:${10 * S}px ${22 * S}px;border-radius:${30 * S}px;background:rgba(0,0,0,.62);font:500 ${25 * S}px Mono;color:rgba(255,255,255,.8);opacity:0}`;
  document.head.appendChild(css);
  const capEl = document.createElement('div'); capEl.id = 'cap'; document.body.appendChild(capEl);
  const outEl = document.createElement('div'); outEl.id = 'out'; outEl.innerHTML = `<img src="brand/techpe-trek.jpg"><div class="h">@techpetrek</div>`; document.body.appendChild(outEl);
  const srcEl = document.createElement('div'); srcEl.id = 'src'; srcEl.textContent = 'Source: BBC News, 3 Dec 2026 · lattice and cracks are illustrations'; document.body.appendChild(srcEl);
  for (const el of [capEl, outEl, srcEl]) el.style.position = 'absolute';
  // caption groups: up to 4 words, broken after punctuation
  const GROUPS = [];
  for (const L of TL.caps) {
    let g = [];
    L.words.forEach((w, i) => {
      g.push(w);
      if (g.length >= 4 || /[.,:?!]$/.test(w.w) || i === L.words.length - 1) { GROUPS.push(g); g = []; }
    });
  }
  GROUPS.forEach((g, i) => { g.t0 = g[0].t0 - 0.06; g.t1 = i + 1 < GROUPS.length ? Math.min(GROUPS[i + 1][0].t0 - 0.06, g[g.length - 1].t1 + 0.6) : TL.duration; });
  let lastG = -1;
  function overlays(t) {
    const gi = GROUPS.findIndex((g) => t >= g.t0 && t < g.t1);
    if (gi !== lastG) { capEl.innerHTML = gi < 0 ? '' : GROUPS[gi].map((w) => `<span>${w.w.replace(/[.,:!]$/, '')}</span>`).join(''); lastG = gi; }
    if (gi >= 0) {
      const g = GROUPS[gi], spans = capEl.children, u = e5(lin(t, g.t0, g.t0 + 0.12));
      capEl.style.transform = `translateY(${(1 - u) * 22 * S}px)`;
      g.forEach((w, i) => { const said = t >= w.t0 - 0.03; spans[i].style.opacity = said ? 1 : 0.42; spans[i].style.transform = `scale(${t >= w.t0 - 0.03 && t < w.t1 ? 1.06 : 1})`; });
    }
    const o = e5(lin(t, B.follow, B.follow + 0.3));
    outEl.style.opacity = o; outEl.style.transform = `scale(${mix(1.8, 1, o)})`;
    srcEl.style.opacity = 0.9 * e5(lin(t, B.follow + 0.3, B.follow + 0.7));
  }

  // ---------- post: bloom, grade, grain ----------
  const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.5, 0.82));
  const cardPass = new RenderPass(cardScene, cardCam); cardPass.clear = false; cardPass.clearDepth = true; composer.addPass(cardPass);
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, dim: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, dim; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
      void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - .5; float v = 1. - dot(d * vec2(1.25, 0.95), d * vec2(1.25, 0.95)) * 1.35;
        c.rgb *= v; c.rgb = mix(c.rgb, c.rgb * vec3(0.92, 0.98, 1.06), 0.5); c.rgb += (h(vUv * 999.) - .5) * 0.028; gl_FragColor = c; }` });
  composer.addPass(grade); composer.addPass(new OutputPass());

  function update(t) {
    const shot = cam(t);
    placeDoor(t); placeLattice(t);
    const vis = placeCards(t);
    const dimK = 1 - 0.5 * vis - 0.35 * e5(lin(t, B.follow, B.follow + 0.4));
    key.intensity = 260 * dimK; rim.intensity = 30 * dimK; scene.environmentIntensity = 0.55 * dimK;
    eightMat.uniforms.k.value = mix(1, 0.55, vis);
    grade.uniforms.seed.value = (Math.round(t * 60) % 97) * 0.37;
    overlays(t);
    return shot;
  }
  window.seek = async (t) => { update(t); composer.render(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.EVENTS = { cuts: SH.slice(1).map((s) => s[0]), beats: B };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
