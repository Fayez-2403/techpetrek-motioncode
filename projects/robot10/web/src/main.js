// ROBOT KHOLO: one rover with a cutting chai rolls onto a birch bench and is torn down live. Every part opens on its repo,
// with the repo's real page (assets/screenshots, 9 Dec 2026) sliding in above it; then it snaps back together. Units: cm.
// Every beat is one of Liam's words (timeline.json). seek(t) is pure: no clock, no unseeded random.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clamp, lin, mix, eOut, eIn, eIO, smooth, pulse, noise1, loadImg } from './util.js';
import { ACC, mkCanvas, tex, buildWorld, buildRobot } from './world.js';

const V3 = THREE.Vector3, Q = new URLSearchParams(location.search), W = +(Q.get('w') || 540), H = +(Q.get('h') || 960);
const J = async (u) => (await fetch(u)).json();

async function main() {
  const TL = await J('timeline.json'), B = TL.beats, CAP = await J('captions.json');
  const b = (k, f) => (B[k] ?? f);
  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const CARDS = ['geminicli', 'mujoco', 'menagerie', 'pigweed', 'esp32', 'tflm', 'mediapipe', 'ros2', 'cartographer', 'robotics', 'geminicli_note', 'cartographer_note', 'cookbook_moved'];
  const IMG = {}; for (const k of CARDS) IMG[k] = await loadImg(`shots/${k}.jpg`);
  IMG.mp_detect = await loadImg('shots/mp_detect.jpg').catch(() => null);
  IMG.photos = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => loadImg(`shots/menagerie_${i}.jpg`)));

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, W / H, 1, 3000); scene.add(camera);
  scene.background = new THREE.Color('#e9e3d8'); scene.fog = new THREE.Fog('#e9e3d8', 380, 900);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uGrain: { value: 0.03 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uSeed, uGrain; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 c = vec2(0.5), d = vUv - c; vec3 col = vec3(0.0);
        if (uBlur < 0.002) col = texture2D(tDiffuse, vUv).rgb; else { for (int i = 0; i < 8; i++) col += texture2D(tDiffuse, c + d * (1.0 - uBlur * float(i) / 7.0)).rgb; col /= 8.0; }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.1); col *= 1.0 - smoothstep(0.5, 1.25, r) * 0.22;
        col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * uGrain; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- light: window from the left, soft fill ----------
  scene.add(new THREE.HemisphereLight('#fffaf0', '#c9bda8', 0.9));
  const sun = new THREE.DirectionalLight('#fff2de', 2.6); sun.position.set(-160, 260, 140); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { near: 10, far: 700, left: -200, right: 200, top: 200, bottom: -200 }); scene.add(sun, sun.target);
  const WD = buildWorld(scene, IMG), { R, P } = buildRobot(scene);
  const EV = [], ev = (t, sfx, gain = 0.5, dur) => EV.push({ t: +(+t).toFixed(3), sfx, gain, ...(dur ? { dur } : {}) });

  // ---------- the ghost twin (MuJoCo station): a wire copy that drops onto the checker tile ----------
  const twin = R.clone(true), wire = new THREE.MeshBasicMaterial({ color: '#9cc9ff', wireframe: true, transparent: true, opacity: 0.9 });
  twin.traverse((o) => { if (o.isMesh) { o.material = wire; o.castShadow = false; } if (o.isLineSegments) o.visible = false; }); twin.scale.setScalar(0.42); scene.add(twin);
  // ---------- ROS 2 wires: tubes between the parts, rebuilt from their poses; pulses run along them ----------
  const wireMat = new THREE.MeshStandardMaterial({ color: '#3b3f46', roughness: 0.5 }), pulseMat = new THREE.MeshBasicMaterial({ color: ACC, toneMapped: false });
  const WIRES = [0, 1, 2, 3, 4, 5].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), wireMat); m.castShadow = true; scene.add(m); return m; });
  const PULSES = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), pulseMat); scene.add(m); return m; });
  // ---------- ESP32 Wi-Fi rings, TFLite neural dots ----------
  const RINGS = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 48, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: ACC, transparent: true, toneMapped: false })); m.rotation.z = Math.PI * 0.05; scene.add(m); return m; });
  const NN = []; [4, 6, 3].forEach((n, l) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), new THREE.MeshBasicMaterial({ color: '#555', toneMapped: false })); m.userData = { l, x: (i - (n - 1) / 2) * 1.5 }; scene.add(m); NN.push(m); } });
  const nnLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.6 })); scene.add(nnLines);
  // ---------- Cartographer map: rays from the lidar against the bench's real footprints, painted as the scan sweeps ----------
  const MX = [-110, 110], MZ = [-79, 70], mapC = mkCanvas(880, 596), mapG = mapC.getContext('2d'), mapT = tex(mapC);
  const mapM = new THREE.Mesh(new THREE.PlaneGeometry(MX[1] - MX[0], MZ[1] - MZ[0]).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mapT, transparent: true, depthWrite: false, toneMapped: false }));
  mapM.position.set((MX[0] + MX[1]) / 2, 0.3, (MZ[0] + MZ[1]) / 2); mapM.renderOrder = 2; scene.add(mapM);
  const OBST = [{ c: [-64, -22], r: 19 }, { c: [-30, -32], r: 5 }, { c: [72, 14], r: 15 }, { c: [36, 30], r: 4 }, { c: [-26, 34], r: 7 }];
  const RAYS = Array.from({ length: 540 }, (_, i) => { const a = (i / 540) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a), o = [0, 8]; let best = 1e9;
    for (const ob of OBST) { const fx = o[0] - ob.c[0], fz = o[1] - ob.c[1], bb = fx * dx + fz * dz, cc = fx * fx + fz * fz - ob.r * ob.r, disc = bb * bb - cc; if (disc > 0) { const s = -bb - Math.sqrt(disc); if (s > 0) best = Math.min(best, s); } }
    for (const [lim, comp, d] of [[MZ[0], 1, dz], [MZ[1], 1, dz], [MX[0], 0, dx], [MX[1], 0, dx]]) if (Math.abs(d) > 1e-6) { const s = (lim - o[comp]) / d; if (s > 0) best = Math.min(best, s); }
    return { a, x: o[0] + dx * best, z: o[1] + dz * best }; });
  let mapKey = -1;
  const drawMap = (rev) => { const k = Math.round(rev * 540); if (k === mapKey) return; mapKey = k; const sx = mapC.width / (MX[1] - MX[0]), sz = mapC.height / (MZ[1] - MZ[0]);
    const px = (x, z) => [(x - MX[0]) * sx, (z - MZ[0]) * sz]; mapG.clearRect(0, 0, mapC.width, mapC.height);
    if (k > 1) { mapG.fillStyle = 'rgba(64,150,190,0.38)'; mapG.beginPath(); mapG.moveTo(...px(0, 8)); for (let i = 0; i < k; i++) mapG.lineTo(...px(RAYS[i].x, RAYS[i].z)); mapG.closePath(); mapG.fill();
      mapG.fillStyle = ACC; for (let i = 0; i < k; i++) { const [x, y] = px(RAYS[i].x, RAYS[i].z); mapG.fillRect(x - 5, y - 5, 10, 10); } }
    mapT.needsUpdate = true; };
  const rayLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.5 })); scene.add(rayLines);
  // ---------- Robotics ER 2: points with labels on what the robot sees ----------
  const tagC = (txt) => { const c = mkCanvas(320, 96), g = c.getContext('2d'); g.font = '800 46px Archivo'; const w = g.measureText(txt).width + 64;
    g.fillStyle = 'rgba(24,27,33,0.9)'; g.beginPath(); g.roundRect(0, 14, w, 68, 34); g.fill(); g.fillStyle = ACC; g.beginPath(); g.arc(34, 48, 12, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(txt, 54, 64); return c; };
  const ER = [['chai', () => R.localToWorld(P.chai.position.clone().add(new V3(0, 8, 0)).applyMatrix4(new THREE.Matrix4())) ], ['mug', () => new V3(-30, 12, -32)], ['laptop', () => new V3(-70, 20, -35)]]
    .map(([n, f]) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(tagC(n)), depthTest: false, transparent: true })); s.center.set(34 / 320, 0.5); s.renderOrder = 9; s.userData.f = f; scene.add(s); return s; });

  // ---------- cards: the real pages, camera-anchored in front of the lens (unlit: true colours) ----------
  const CM = {}; const mkCard = (k, im) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, im.height / im.width), new THREE.MeshBasicMaterial({ map: tex(im), toneMapped: false, transparent: true, depthTest: false }));
    m.renderOrder = 20; m.visible = false; camera.add(m); CM[k] = m; const e = new THREE.Mesh(new THREE.PlaneGeometry(1.03, im.height / im.width + 0.03), new THREE.MeshBasicMaterial({ color: '#1d2024', transparent: true, opacity: 0.18, depthTest: false }));
    e.position.set(0.006, -0.008, -0.001); e.renderOrder = 19; m.add(e); };
  for (const k of CARDS) mkCard(k, IMG[k]); if (IMG.mp_detect) mkCard('mp_detect', IMG.mp_detect);
  // [card, in, out, screen y of its centre (0 top .. 1 bottom), width as a share of W]
  const S = (id) => b(id + '_s', 0), E = (id) => b(id + '_e', 0);
  const SHOW = [['geminicli', S('r01') - 0.15, b('dhyaan', S('r01') + 1.4)], ['mujoco', S('r02') - 0.15, E('r02') + 0.15], ['menagerie', S('r03') - 0.15, E('r03') + 0.15],
    ['pigweed', S('r04') - 0.15, E('r04') + 0.15], ['esp32', S('r05') - 0.15, E('r05') + 0.15], ['tflm', S('r06') - 0.15, E('r06') + 0.15],
    ['mediapipe', S('r07') - 0.15, b('chalaya', S('r07') + 1.6) - 0.3], [IMG.mp_detect ? 'mp_detect' : 'mediapipe', b('chalaya', S('r07') + 1.6) - 0.3, E('r07') + 0.2],
    ['ros2', S('r08') - 0.15, E('r08') + 0.15], ['cartographer', S('r09') - 0.15, b('maintained', S('r09') + 2) - 0.6], ['cartographer_note', b('maintained', S('r09') + 2) - 0.6, E('r09') + 0.2],
    ['cookbook_moved', S('r10') - 0.15, b('samples', S('r10') + 2.5) - 0.2], ['robotics', b('samples', S('r10') + 2.5) - 0.2, E('r10') + 0.2]];
  const WIDE = { geminicli_note: 0.9, cartographer_note: 0.86, cookbook_moved: 0.8, mp_detect: 0.9 };
  const cards = (t) => { for (const m of Object.values(CM)) m.visible = false;
    const vh = 2 * Math.tan((camera.fov * Math.PI) / 360), d = 10, vw = vh * camera.aspect;
    for (const [k, t0, t1] of SHOW) { if (t < t0 || t > t1 + 0.3) continue; const m = CM[k], wq = WIDE[k] ?? 0.88, w = vw * d * wq, h = w * m.geometry.parameters.height;
      const a = eOut(lin(t, t0, t0 + 0.38)), z = eIn(lin(t, t1, t1 + 0.26)); if (z >= 1) continue; m.visible = true;
      const cy = (0.075 + (h / (vh * d)) / 2);                      // top edge at 7.5 % of H (under the IG header)
      m.scale.set(w, w, 1); m.position.set((1 - a) * vw * d * 0.9 - z * vw * d * 1.1, (0.5 - cy) * vh * d, -d); m.rotation.z = (1 - a) * -0.06 + z * 0.05; }
  };
  const TEN = ['geminicli', 'mujoco', 'menagerie', 'pigweed', 'esp32', 'tflm', 'mediapipe', 'ros2', 'cartographer', 'robotics'], GOOG = new Set(['geminicli', 'mujoco', 'menagerie', 'tflm', 'mediapipe', 'robotics']);
  const GRID = TEN.map((k) => { const m = CM[k].clone(); m.material = CM[k].material.clone(); camera.add(m); const e = new THREE.Mesh(new THREE.PlaneGeometry(1.04, CM[k].geometry.parameters.height + 0.05), new THREE.MeshBasicMaterial({ color: ACC, toneMapped: false, transparent: true, depthTest: false }));
    e.position.z = -0.002; e.renderOrder = 19; m.add(e); m.userData.edge = e; m.visible = false; return m; });
  const grid = (t) => { const t0 = b('jodo', S('wrap') + 0.6) + 0.25, t1 = E('cta') - 0.6, vh = 2 * Math.tan((camera.fov * Math.PI) / 360), d = 10, vw = vh * camera.aspect, ch = b('chhah', S('wrap') + 2.5);
    GRID.forEach((m, i) => { const a = eOut(lin(t, t0 + i * 0.06, t0 + 0.4 + i * 0.06)), z = eIn(lin(t, t1, t1 + 0.3)); m.visible = a > 0 && z < 1; if (!m.visible) return;
      const w = vw * d * 0.44, col = i % 2, row = Math.floor(i / 2), hh = w * m.geometry.parameters.height, gap = vw * d * 0.025, pitch = w * 0.31 + gap;
      const x = (col ? 1 : -1) * (w / 2 + gap / 2), y = (0.5 - 0.075) * vh * d - hh / 2 - row * pitch;
      m.scale.set(w, w, 1); m.position.set(x + (1 - a) * (col ? 1 : -1) * vw * d * 0.6, y + z * vh * d * 0.6, -d); const g = GOOG.has(TEN[i]), on = lin(t, ch, ch + 0.2);
      m.userData.edge.material.opacity = g ? on : 0; m.material.color.setScalar(g ? 1 : 1 - 0.42 * on); m.renderOrder = 21 + i; m.userData.edge.renderOrder = 21 + i; }); };
  if (Q.get('eye') !== '1') { for (const [k, t0] of SHOW) ev(t0, 'card', 0.42); }

  // ---------- the camera: keys on words; far moves cut, near moves glide ----------
  const K = [ // [t, pos, look, glide seconds (0 = cut)]
    [0, [58, 24, 96], [0, 13, 4], 0], [b('kholo', 1.2) - 0.05, [64, 60, 166], [0, 47, 6], 0.9], [S('turn'), [-46, 66, 162], [0, 47, 6], 3.2],
    [S('r01') - 0.12, [-37, 41, 42], [-70, 19, -36], 0], [b('dhyaan', S('r01') + 1.4), [-50, 34, 19], [-73, 16.5, -34.5], 0.9],
    [S('r02') - 0.12, [50, 36, 72], [72, 10, 14], 0], [S('r03') - 0.12, [-90, 88, 52], [-99, 88, -79], 0],
    [S('r04') - 0.12, [26, 42, 54], [0, 21, 8], 0], [S('r05') - 0.1, [7, 33, 31], [-4, 21.5, 8], 0.55], [S('r06') - 0.1, [15, 31, 27], [4.5, 22.5, 6], 0.55],
    [S('r07') - 0.12, [26, 84, -38], [-6, 78, 6], 0], [S('r08') - 0.12, [66, 64, 146], [0, 46, 6], 0], [S('r09') - 0.12, [36, 200, 136], [0, 30, -6], 0],
    [S('r10') - 0.12, [10, 150, 122], [-12, 26, -14], 0], [b('jodo', S('wrap') + 0.6) - 0.1, [50, 46, 150], [0, 34, 4], 1.0], [S('cta') - 0.1, [58, 24, 96], [0, 13, 4], 1.6]];
  const camAt = (t) => { let k = 0; while (k + 1 < K.length && t >= K[k + 1][0]) k++; const [t0, p, l, g] = K[k];
    let P0 = new V3(...p), L0 = new V3(...l);
    if (g > 0 && k > 0) { const u = eIO(lin(t, t0, t0 + g)); const pp = K[k - 1]; P0 = new V3(...pp[1]).lerp(P0, u); L0 = new V3(...pp[2]).lerp(L0, u); }
    const t1 = k + 1 < K.length ? K[k + 1][0] : TL.duration, dr = lin(t, t0, t1);            // slow push while a shot holds
    P0.lerp(L0, 0.05 * smooth(dr)); P0.x += noise1(t * 0.35, 3) * 0.6; P0.y += noise1(t * 0.3, 7) * 0.4; return { p: P0, l: L0, cutK: k }; };
  K.forEach(([t, , , g], i) => { if (i && !g) ev(t - 0.22, 'whoosh', 0.4); });

  // ---------- captions ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.69)}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.035)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = ''; const NOCAP = Q.get('nocap') === '1' || Q.get('eye') === '1';
  const captions = (t) => { if (NOCAP) return; let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(24,27,33,0.88)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#1d2024' : w.key ? ACC : '#fff'; sp.style.background = on ? ACC : 'rgba(24,27,33,0.88)'; }); };

  // ---------- poses from t ----------
  const KH = b('kholo', 1.2), JO = b('jodo', S('wrap') + 0.6);
  const exAt = (t, i) => eOut(lin(t, KH + i * 0.05, KH + 0.75 + i * 0.05)) * (1 - eIO(lin(t, JO + (6 - i) * 0.05, JO + 0.85 + (6 - i) * 0.05)));
  const glowOf = (t, a, z) => eOut(lin(t, a, a + 0.3)) * (1 - lin(t, z, z + 0.35));
  const curve = (a, c, bulge) => new THREE.CatmullRomCurve3([a, a.clone().lerp(c, 0.33).add(bulge), a.clone().lerp(c, 0.66).add(bulge.clone().multiplyScalar(0.7)), c]);
  ev(KH, 'rebuild', 0.9, 0.8); ev(JO, 'snap', 0.8); ev(JO + 0.6, 'clunk', 0.6); for (let i = 0; i < 10; i++) ev(JO + 0.25 + i * 0.06, 'tick', 0.22); ev(b('chhah', S('wrap') + 2.5), 'marker', 0.7); ev(b('enterprise', S('r01') + 2), 'marker', 0.55);

  function update(t) {
    // drive in, park, and (in the CTA) a small happy wiggle
    const x = mix(78, 0, eOut(lin(t, 0, 1.6))); R.position.set(x, 0, 8);
    R.rotation.y = noise1(t * 0.6, 2) * 0.01;
    P.wheels.forEach((w) => { const e = exAt(t, 0); w.position.set(w.userData.x + w.userData.dx * e, 6, w.userData.z + w.userData.dz * e); w.userData.spin.rotation.z = (78 - x) / 6; w.userData.hub.rotation.z = (78 - x) / 6; });
    ['pcb', 'shell', 'deck', 'head', 'lidar'].forEach((n, i) => { const g = P[n], e = exAt(t, i + 1); g.position.y = g.userData.y + g.userData.dy * e + Math.sin(t * 1.3 + i) * 0.35 * e; });
    // head turns to look at the bench behind it (MediaPipe station), and back
    const turn = eIO(lin(t, S('r07') - 0.4, S('r07') + 0.3)) * (1 - eIO(lin(t, S('r08'), S('r08') + 0.6))); P.head.rotation.y = turn * Math.PI;
    P.lidRot.rotation.y = t * (2 + 14 * glowOf(t, S('r09'), E('r09')));
    // glows: the part working now
    P.pcbMat.emissiveIntensity = 1.6 * glowOf(t, S('r04') + 0.2, E('r04')) * (0.7 + 0.3 * Math.sin(t * 9));
    P.ant.material.emissiveIntensity = 1.2 * glowOf(t, S('r05'), E('r05')); P.can.material.color.set(glowOf(t, S('r05'), E('r05')) > 0.5 ? '#ffe2d6' : '#d7dade');
    P.chip.material.emissiveIntensity = 0.9 * glowOf(t, S('r06'), E('r06')); P.eye.material.emissiveIntensity = 2.2 * glowOf(t, S('r07') - 0.2, E('r07'));
    P.lidWin.material.emissiveIntensity = 0.4 + 2 * glowOf(t, S('r09'), E('r09'));
    WD.hl.material.opacity = eOut(lin(t, b('enterprise', S('r01') + 2), b('enterprise', S('r01') + 2) + 0.25)) * (1 - lin(t, E('r01'), E('r01') + 0.3)); WD.hl.visible = WD.hl.material.opacity > 0.01;
    // twin: drops and settles on the checker tile (illustration of a sim run)
    { const g = glowOf(t, S('r02') - 0.1, E('r02') + 0.2), u = lin(t, S('r02') + 0.2, S('r02') + 2.2); twin.visible = g > 0.01; wire.opacity = 0.9 * g;
      const drop = u <= 0 ? 34 : Math.abs(Math.cos(u * 9)) * 34 * Math.exp(-u * 4.5); twin.position.set(72, 0.6 + drop, 14); twin.rotation.set(0, 0.6 + u * 0.4, 0); }
    // Menagerie photos: clipped onto the pegboard one by one, they stay after
    WD.photos.forEach((g, i) => { const a = eOut(lin(t, S('r03') + 0.15 + i * 0.16, S('r03') + 0.5 + i * 0.16)); g.visible = a > 0; g.position.copy(g.userData.home).add(new V3(0, (1 - a) * 12, (1 - a) * 18)); g.rotation.z = (1 - a) * (i % 2 ? 0.3 : -0.3); });
    // wires (ROS 2): pcb to each motor, to the head, to the lidar
    R.updateMatrixWorld(true);
    const wp = (o, v) => o.localToWorld(v.clone());
    const pcbA = wp(P.pcb, new V3(-6, 0.6, 5.8)), ends = [wp(P.base, P.motors[0].position), wp(P.base, P.motors[1].position), wp(P.base, P.motors[2].position), wp(P.base, P.motors[3].position), wp(P.head, new V3(8, 0, 0)), wp(P.lidar, new V3(8, -0.6, 0))];
    const ros = glowOf(t, S('r08') - 0.1, E('r08') + 0.1), CUR = [];
    WIRES.forEach((m, i) => { const c = curve(pcbA, ends[i], new V3(i % 2 ? 6 : -6, 2, 8 + i)); CUR.push(c); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(c, 24, 0.32, 6, false); m.material.color.set(ros > 0.5 ? '#5a3a30' : '#3b3f46'); });
    PULSES.forEach((m, i) => { const c = CUR[i % 6], u = (t * 0.9 + i * 0.37) % 1; m.visible = ros > 0.05; if (m.visible) { m.position.copy(c.getPointAt(i % 2 ? u : 1 - u)); m.scale.setScalar(0.4 + ros); } });
    // ESP32 rings
    const wf = glowOf(t, S('r05') + 0.2, E('r05')), aW = wp(P.pcb, new V3(-4, 0.5, 3.4));
    RINGS.forEach((m, i) => { const u = ((t - S('r05')) * 0.8 + i / 3) % 1; m.visible = wf > 0.02; m.position.copy(aW); m.lookAt(camera.position); m.scale.setScalar(1.2 + u * 5.5); m.material.opacity = wf * (1 - u); });
    // TFLite: three layers of dots over the chip, lit layer by layer
    const nf = glowOf(t, S('r06') + 0.15, E('r06')), cW = wp(P.pcb, new V3(4.5, 1, -2)), pos = [];
    NN.forEach((m) => { const { l, x: xx } = m.userData; m.visible = nf > 0.02; m.position.set(cW.x + xx, cW.y + 1.6 + l * 2.2 * nf, cW.z); const on = ((t - S('r06')) * 2.2) % 3 >= l; m.material.color.set(on && nf > 0.5 ? ACC : '#4a4d52'); m.scale.setScalar(nf); });
    for (const a of NN) for (const c of NN) if (c.userData.l === a.userData.l + 1) pos.push(a.position.x, a.position.y, a.position.z, c.position.x, c.position.y, c.position.z);
    nnLines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); nnLines.material.opacity = 0.55 * nf; nnLines.visible = nf > 0.02;
    // Cartographer: scan sweeps 1.3 turns, the map stays painted until the wrap
    const rev = clamp(lin(t, S('r09') + 0.1, S('r09') + 2.6)), mf = glowOf(t, S('r09'), JO); drawMap(rev); mapM.visible = rev > 0 && mf > 0.01; mapM.material.opacity = mf;
    { const L = wp(P.lidar, new V3(8, 1.9, 0)), k = Math.floor(rev * 540), rp = []; if (rev > 0 && rev < 1) for (let j = Math.max(0, k - 40); j < k; j += 2) rp.push(L.x, L.y, L.z, RAYS[j].x + x, 0.4, RAYS[j].z);
      rayLines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rayLines.visible = rp.length > 0; }
    // ER points
    ER.forEach((s, i) => { const a = eOut(lin(t, S('r10') + 0.4 + i * 0.3, S('r10') + 0.7 + i * 0.3)) * (1 - lin(t, E('r10'), E('r10') + 0.3)); s.visible = a > 0.01;
      if (s.visible) { s.position.copy(i ? s.userData.f() : wp(P.deck, new V3(-7, 8.5, 1))); const k = mix(1.5, 1, a) * camera.position.distanceTo(s.position) * 0.048; s.scale.set(k * 3.33, k, 1); s.material.opacity = Math.min(1, a * 2); } });
    // camera
    if (Q.get('eye') === '1') { P.head.rotation.y = Math.PI; R.updateMatrixWorld(true); P.head.visible = false; const e = wp(P.head, P.eyeAt); camera.fov = 62; camera.updateProjectionMatrix(); camera.position.copy(e); camera.lookAt(-44, 8, -30); }
    else { const c = camAt(t); camera.position.copy(c.p); camera.lookAt(c.l); }
    lens.uniforms.uSeed.value = Math.floor(t * 60) % 97; lens.uniforms.uBlur.value = 0;
    if (Q.get('eye') !== '1') { cards(t); grid(t); }
    captions(t);
  }
  ev(S('r04') + 0.2, 'xray', 0.5); ev(S('r05') + 0.2, 'glass', 0.45); ev(S('r06') + 0.15, 'tick', 0.6); ev(S('r07') - 0.4, 'slide', 0.5); ev(b('chalaya', S('r07') + 1.6), 'marker', 0.6);
  ev(S('r08'), 'buzz', 0.35); ev(S('r09') + 0.1, 'rise', 0.5, 2.5); ev(b('maintained', S('r09') + 2), 'stamp', 0.8); ev(b('samples', S('r10') + 2.5), 'stamp', 0.7);
  for (let i = 0; i < 6; i++) ev(S('r03') + 0.15 + i * 0.16, 'clunk', 0.35); [0, 1, 2].forEach((i) => ev(S('r10') + 0.4 + i * 0.3, 'tick', 0.45)); ev(S('r02') + 0.25, 'drop', 0.5); ev(b('robotcta', S('cta') + 0.6), 'stamp', 1);
  window.EVENTS = EV.sort((a, c) => a.t - c.t);
  window.seek = async (t) => { update(t); composer.render(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.CAMAT = (t) => { const c = camAt(t); return [c.p.toArray(), c.l.toArray()]; };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String((e && e.stack) || e); });
