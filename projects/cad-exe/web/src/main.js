// CAD.EXE: one drafting table. A pile of identical resumes; one sheet slides out, flips into a drawing index, and three real
// builds (engineering/*/exports GLBs) play out beside it, each changed by one number and checked; the sheet flips back with
// one new line. Units: cm. Every beat is one of Liam's words (timeline.json). seek(t) is pure.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clamp, lin, mix, eOut, eIO, smooth, rng, loadImg } from './util.js';
import { PAL, tex, tableTexture, resumeCanvas, RES, indexCanvas, IDX, sheetCanvas, tagCanvas, strokeCanvas, tickCanvas, stampCanvas, mkCanvas } from './paper.js';

const V3 = THREE.Vector3, Q = new URLSearchParams(location.search), W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), D2R = Math.PI / 180;
const J = async (u) => (await fetch(u)).json();

async function main() {
  const TL = await J('timeline.json'), B = TL.beats, CAP = await J('captions.json'), TXT = await J('sheets/text.json'), PM = await J('sheets/plan_map.json');
  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Kalam', 'fonts/Kalam-Bold.ttf', '700']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const gl = new GLTFLoader(), glb = async (n) => (await gl.loadAsync('models/' + n)).scene;
  const [CPL20, CPL30, HOUSE, ENC1, ENC2] = await Promise.all(['coupling_d20.glb', 'coupling_d30.glb', 'house.glb', 'enclosure_v1.glb', 'enclosure_v2.glb'].map(glb));
  const IMG = {}; for (const k of ['plan', 'freecad', 'build123d', 'openscad', 'ifcopenshell', 'bonsai', 'arxiv']) IMG[k] = await loadImg(k === 'plan' ? 'sheets/plan.png' : `shots/${k}.jpg`);
  const logo = await loadImg('brand/techpe-trek.jpg');

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  renderer.localClippingEnabled = true; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, W / H, 1, 3000); scene.add(camera);
  scene.background = new THREE.Color('#4c5961'); scene.fog = new THREE.Fog('#4c5961', 260, 900);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uGrain: { value: 0.035 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uSeed, uGrain; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 c = vec2(0.5), d = vUv - c; vec3 col = vec3(0.0);
        if (uBlur < 0.002) col = texture2D(tDiffuse, vUv).rgb; else { for (int i = 0; i < 8; i++) col += texture2D(tDiffuse, c + d * (1.0 - uBlur * float(i) / 7.0)).rgb; col /= 8.0; }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.1); col *= 1.0 - smoothstep(0.45, 1.2, r) * 0.32;
        col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * uGrain; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- light + table ----------
  scene.add(new THREE.HemisphereLight('#fff6e8', '#b9ae98', 0.75));
  const sun = new THREE.DirectionalLight('#fff1dc', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { near: 1, far: 600 }); scene.add(sun, sun.target);
  const tt = tableTexture(); tt.repeat.set(30, 30);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.95 })); table.receiveShadow = true; scene.add(table);
  const EV = [];   // sound events

  // ---------- helpers ----------
  const flatTex = (c) => { const t = tex(c); return t; };
  const sheetMesh = (c, w, h, { rough = 0.9, side = THREE.FrontSide } = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: flatTex(c), roughness: rough, side }));
    m.receiveShadow = true; m.castShadow = true; return m; };
  const hiMat = (c, color = '#FFC20E', op = 0.9) => new THREE.MeshStandardMaterial({ map: tex(c), color, transparent: true, opacity: op, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const STROKE = strokeCanvas(3), TICK = tickCanvas();
  // a strip of highlighter on a sheet: local coords on the sheet plane (cm), grows from x0 to x1
  const strokeOn = (parent, x0, x1, z, hgt, color = PAL.hi) => { const g = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, hiMat(STROKE, color));
    m.position.set(x0, 0.03, z); m.scale.set(1e-3, 1, hgt); m.userData.len = x1 - x0; m.renderOrder = 3; parent.add(m); return m; };
  const tickOn = (parent, x, z, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), hiMat(TICK, '#E8B800', 0.95)); m.position.set(x, 0.04, z); m.scale.setScalar(1e-3); m.renderOrder = 4; parent.add(m); return m; };
  const tag = (lines, wcm, opt) => { const c = tagCanvas(lines, opt), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), depthTest: false, transparent: true }));
    s.scale.set(wcm, wcm * c.height / c.width, 1); s.renderOrder = 10; s.userData.w = wcm; s.visible = false; scene.add(s); return s; };
  const showTag = (s, t, t0, t1 = 1e9, pos) => { const on = t >= t0 && t < t1; s.visible = on; if (!on) return; const u = eOut(lin(t, t0, t0 + 0.22)), k = mix(1.6, 1, u), w = s.userData.w;
    s.scale.set(w * k, w * k * s.material.map.image.height / s.material.map.image.width, 1); s.material.opacity = Math.min(1, u * 2) * (1 - lin(t, t1 - 0.12, t1)); if (pos) { const up = new V3(0, 1, 0).applyQuaternion(camera.quaternion); s.position.copy(pos).addScaledVector(up, s.userData.lift ?? 0); } };
  // printed sheet with typed / highlighted state: redrawn when the state key changes
  function printed(title, lines, wcm, opts = {}) {
    const c0 = sheetCanvas(title, lines, opts), m = sheetMesh(c0, wcm, wcm * c0.height / c0.width); let key = '';
    m.userData.set = (n, hl) => { const k = n + '|' + hl.map((q) => q[0] + ':' + q[1].toFixed(2)).join(','); if (k === key) return; key = k; const c = sheetCanvas(title, lines, { ...opts, n, hl }); m.material.map.image = c; m.material.map.needsUpdate = true; };
    scene.add(m); return m;
  }
  // a sheet that slides in (from offset), lands decelerating; returns placement at t
  const slideIn = (m, t, t0, home, from, rotY = 0, dur = 0.55) => { home = m.userData.home || (m.userData.home = home.clone()); const u = eOut(lin(t, t0, t0 + dur)); m.visible = t >= t0 - 0.01; m.position.copy(from).lerp(home, u); m.position.y = home.y + Math.sin(Math.PI * u) * 2.0 * (1 - u); m.rotation.y = rotY * (1 - u) + (m.userData.rot || 0); };
  const typed = (t, t0, n, rate = 0.07) => Math.min(n, Math.max(0, Math.floor((t - t0) / rate) + 1));

  // ---------- the resume pile ----------
  const P_IDX = new V3(0, 0, 30), N = 13, R = rng(11), pile = [];
  for (let i = 0; i < N; i++) {
    const hero = i === N - 1, kind = i % 3 === 1 ? 'civil' : 'mech', r = resumeCanvas(kind, 100 + i);
    const g = new THREE.Group(), front = sheetMesh(r.c, 21, 29.7); g.add(front);
    const home = hero ? new V3(0.4, 0.05 + i * 0.045, 1.2) : new V3((R() - 0.5) * 34, 0.05 + i * 0.045, (R() - 0.5) * 24 - 2), rot = hero ? 0.03 : (R() - 0.5) * 0.7;
    g.position.copy(home); g.rotation.y = rot; scene.add(g);
    const sx = (u) => (u / RES.W - 0.5) * 21, sz = (v) => (v / RES.H - 0.5) * 29.7;
    const strokes = r.spans.map((s) => strokeOn(g, sx(s.x0), sx(s.x1), sz(s.y), 1.7));
    pile.push({ g, front, home, rot, strokes, kind, hero, sx, sz });
  }
  const heroS = pile[N - 1];
  const back = sheetMesh(indexCanvas(), 21, 29.7); back.rotation.z = Math.PI; back.position.y = -0.02; heroS.g.add(back);   // faces down until the flip
  const heroNewLine = { k: -1 };
  const ticks = IDX.rows.map((y) => tickOn(back, heroS.sx(IDX.boxX + 35), heroS.sz(y - 23), 3.4));
  const newStroke = strokeOn(heroS.g, heroS.sx(62), heroS.sx(800), heroS.sz(RES.newY - 12), 1.6);

  // ---------- A: the coupling (GLB mm, axis = z) on two V-blocks ----------
  const ZA = new V3(56, 0, 22), steel = (c, r) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.9, roughness: r, envMapIntensity: 0.9, flatShading: true });
  const MAT = { hub: steel('#c3c8ce', 0.33), shaft: steel('#d9dde1', 0.2), key: steel('#e3c15a', 0.35), bolt: steel('#55595f', 0.42), nut: steel('#6b7077', 0.4) };
  const prepCoupling = (root, d) => { const g = new THREE.Group(); g.add(root); g.rotation.y = Math.PI / 2; g.scale.setScalar(0.1); g.position.set(ZA.x, 6.6, ZA.z);
    const parts = {}; root.traverse((o) => { if (!o.isMesh) return; const n = o.name; parts[n] = o; o.castShadow = o.receiveShadow = true;
      o.material = (MAT[n.split('_')[0]] || MAT.hub).clone(); o.userData.home = o.position.clone(); });
    scene.add(g); return { g, parts, d }; };
  const C20 = prepCoupling(CPL20, 20), C30 = prepCoupling(CPL30, 30);
  const vb = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1, 4.6), new THREE.MeshStandardMaterial({ color: '#3d4148', metalness: 0.6, roughness: 0.5 })); m.castShadow = m.receiveShadow = true; m.userData.x = ZA.x + s * 4.9; scene.add(m); return m; });
  const clipA = [new THREE.Plane(new V3(1, 0, 0), 0), new THREE.Plane(new V3(-1, 0, 0), 0)];
  Object.values(C20.parts).forEach((o) => (o.material.clippingPlanes = [clipA[0]])); Object.values(C30.parts).forEach((o) => (o.material.clippingPlanes = [clipA[1]]));
  const front = (r, c = '#ffd43b') => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 5; scene.add(m); return m; };
  const frontA = front(6.6); frontA.rotation.y = Math.PI / 2;
  const shA = { code: printed('engineering/A_coupling/build.py', TXT.A_code, 30, { fs: 19, w: 1500 }), params: printed('params_d20.json', TXT.A_params.map((l) => l), 13, { fs: 30, w: 700 }),
    run20: printed('terminal', TXT.A_run_d20, 17, { fs: 28, w: 900 }), run30: printed('terminal', TXT.A_run_d30, 17, { fs: 28, w: 900 }) };
  shA.code.position.set(ZA.x + 4, 0.06, ZA.z + 21); shA.params.position.set(ZA.x - 16, 0.08, ZA.z + 14); shA.params.userData.rot = 0.08;
  shA.run20.position.set(ZA.x + 13, 0.07, ZA.z + 12.5); shA.run20.userData.rot = -0.05; shA.run30.position.copy(shA.run20.position).add(new V3(0, 0.03, 0)); shA.run30.userData.rot = -0.05;
  const paramsIdx = TXT.A_params.findIndex((l) => l.includes('shaft_d'));
  const tA = { d20: tag(['Ø20 shaft', '20 mm · shaft_d'], 9), h7: tag(['Ø20 H7 bore', '20.000 – 20.021 mm'], 11), din: tag(['key 6 × 6', 'DIN 6885-1'], 9), bolts: tag(['4 × M6', 'holes 6.6 · ISO 273'], 9.5),
    clash: tag(['interference: 0', 'all parts manifold'], 11), hub: tag(['hub Ø60 · flange Ø120'], 12), key: tag(['key 8 × 7', 'DIN 6885-1'], 9), b8: tag(['4 × M8', 'holes 9.0'], 8.5),
    t30: tag(['Ø30', '30.000 – 30.021'], 8.5) };

  // ---------- B: plan.png on the table + the IFC model (1:50, metres x 2 = cm) ----------
  const ZB = new V3(-4, 0, -60), S50 = 2;
  const kpx = (PM.px[2] - PM.px[0]) / 9230, Wmm = PM.img_w / kpx, Hmm = PM.img_h / kpx, left = -115 - PM.px[0] / kpx, top = 7115 + PM.px[1] / kpx;
  const toB = (xm, ym) => new V3(ZB.x + S50 * (xm - 4.5), 0, ZB.z - S50 * (ym - 3.5));
  const planC = mkCanvas(PM.img_w, PM.img_h + 70); { const g = planC.getContext('2d'); g.fillStyle = '#F4F1E8'; g.fillRect(0, 0, planC.width, planC.height); g.drawImage(IMG.plan, 0, 0);
    g.fillStyle = '#4A5260'; g.font = '600 26px Archivo'; g.fillText('plan.dxf (ezdxf render) · fictional demo 1BHK · not for construction', 30, PM.img_h + 44); }
  const planW = S50 * Wmm / 1000, planH = S50 * Hmm / 1000 * (planC.height / PM.img_h), plan = sheetMesh(planC, planW, planH);
  const pc = toB((left + Wmm / 2) / 1000, (top - (Hmm * planC.height / PM.img_h) / 2) / 1000); plan.position.set(pc.x, 0.05, pc.z); scene.add(plan);
  const houseG = new THREE.Group(); houseG.add(HOUSE); HOUSE.rotation.x = -Math.PI / 2; houseG.scale.setScalar(S50); const h0 = toB(0, 0); houseG.position.set(h0.x, 0.07, h0.z); scene.add(houseG);
  const HP = { walls: [], doors: [], windows: [] }, plaster = new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.85, flatShading: true }), wood = new THREE.MeshStandardMaterial({ color: '#9a6a3c', roughness: 0.6, flatShading: true }), glass = new THREE.MeshPhysicalMaterial({ color: '#bfe3f2', roughness: 0.08, transmission: 0.0, transparent: true, opacity: 0.5, flatShading: true });
  HOUSE.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const n = o.name;
    if (n.startsWith('Slab')) o.visible = false;
    else if (n.startsWith('Wall')) { o.material = plaster; HP.walls.push(o); }
    else { o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new V3()); o.geometry.translate(-c.x, -c.y, -c.z); o.position.add(c); o.userData.home = o.position.clone();
      if (n.startsWith('Door')) { o.material = wood; HP.doors.push(o); } else { o.material = glass; HP.windows.push(o); } } });
  const mainDoor = HP.doors.find((o) => o.name.includes('Main')) || HP.doors[0];
  const rooms = [['Living + Dining', '32.68 m²', 2.53, 3.5], ['Bedroom', '14.65 m²', 6.97, 2.03], ['Kitchen', '5.90 m²', 6.1, 5.47], ['Bath', '4.60 m²', 8.07, 5.47]].map(([a, b, x, y]) => ({ s: tag([a, b], 6.2, { fs: 48 }), p: toB(x, y).add(new V3(0, 8.4, 0)) }));
  const shB = { files: printed('house.json → plan.dxf + house.ifc', ['one parameter file, two exports:', '  build_dxf.py  -> plan.dxf  (ezdxf)', '  build_ifc.py  -> house.ifc (IfcOpenShell)'], 20, { fs: 30, w: 1000 }),
    run: printed('terminal', TXT.B_run, 20, { fs: 28, w: 1000 }), bug: printed('validate_b.py · first run', TXT.B_bug, 15, { fs: 30, w: 850 }) };
  shB.files.position.set(ZB.x + 22, 0.07, ZB.z - 6); shB.files.userData.rot = -0.06; shB.run.position.set(ZB.x + 2, 0.08, ZB.z + 18); shB.run.userData.rot = 0.03; shB.bug.position.set(ZB.x - 18, 0.09, ZB.z + 16); shB.bug.userData.rot = 0.07;
  const tB = { bug: tag(['body 99 mm', 'OverallWidth 1000 mm'], 7.5), ten: tag(['10× small'], 6.5, { fs: 70 }), fix: tag(['fixed: 1000 mm'], 6.5) };

  // ---------- C: the enclosure (mm), v1 → v2 ----------
  const ZC = new V3(-56, 0, 22), pla = new THREE.MeshStandardMaterial({ color: '#2d3138', roughness: 0.62 }), lidM = new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 0.5 }),
    pcb = new THREE.MeshStandardMaterial({ color: '#1f6b46', roughness: 0.5 }), comp = new THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: 0.8, roughness: 0.3 });
  const clipC = [new THREE.Plane(new V3(1, 0, 0), 0), new THREE.Plane(new V3(-1, 0, 0), 0)];
  const prepEnc = (root, k) => { const g = new THREE.Group(); g.add(root); root.rotation.x = -Math.PI / 2; g.scale.setScalar(0.18); g.position.set(ZC.x - 0.18 * 43.4, 0.05, ZC.z + 0.18 * 30.9); const parts = {};
    root.traverse((o) => { if (!o.isMesh) return; parts[o.name] = o; o.castShadow = o.receiveShadow = true; o.material = (o.name === 'base' ? pla : o.name === 'lid' ? lidM : o.name === 'board' ? pcb : comp).clone(); o.material.flatShading = true; o.material.clippingPlanes = [clipC[k]]; o.userData.home = o.position.clone(); });
    scene.add(g); return { g, parts }; };
  const E1 = prepEnc(ENC1, 0), E2 = prepEnc(ENC2, 1), frontC = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  frontC.rotation.y = Math.PI / 2; frontC.scale.set(14, 6.5, 1); frontC.renderOrder = 5; scene.add(frontC);
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1, 16).rotateZ(Math.PI / 2).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffcf1f' })); ray.renderOrder = 6; scene.add(ray);
  const shC = { diff: printed('params_v1.json → params_v2.json', TXT.C_diff.slice(1), 19, { fs: 30, w: 1000 }), run: printed('terminal', TXT.C_run_v2, 17, { fs: 28, w: 900 }) };
  shC.diff.position.set(ZC.x - 2, 0.07, ZC.z + 19); shC.diff.userData.rot = 0.05; shC.run.position.set(ZC.x + 17, 0.08, ZC.z + 12); shC.run.userData.rot = -0.06;
  const tC = { v2: tag(['v2 · 80 × 55 board', 'wall 2.0 → 2.4 mm'], 9), usb: tag(['USB-C path: clear'], 8), lid: tag(['lid fit · 0.2 mm lip gap'], 9), cl: tag(['interference: 0'], 8) };

  // ---------- reality + tools + CTA ----------
  const arxC = mkCanvas(IMG.arxiv.width, IMG.arxiv.height + 60); { const g = arxC.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, arxC.width, arxC.height); g.drawImage(IMG.arxiv, 0, 0); g.fillStyle = '#5a6070'; g.font = '600 22px Archivo'; g.fillText('arxiv.org/abs/2612.06015 · captured 8 Dec 2026', 20, IMG.arxiv.height + 38); }
  const arx = sheetMesh(arxC, 34, 34 * arxC.height / arxC.width); arx.position.set(0, 0.3, 64); scene.add(arx);
  const arxStroke = strokeOn(arx, (36 / arxC.width - 0.5) * 34, (300 / arxC.width - 0.5) * 34, ((297) / arxC.height - 0.5) * 34 * arxC.height / arxC.width, 0.9);
  arxStroke.material.opacity = 1;
  const neg = printed('VALIDATION.json', TXT.neg, 19, { fs: 28, w: 1000 }); neg.position.set(25, 0.1, 44); neg.userData.rot = -0.08;
  const TOOLS = [['freecad', 'github.com/FreeCAD/FreeCAD'], ['build123d', 'github.com/gumyr/build123d'], ['openscad', 'github.com/openscad/openscad'], ['ifcopenshell', 'github.com/IfcOpenShell/IfcOpenShell'], ['bonsai', 'extensions.blender.org/add-ons/bonsai']];
  const cards = TOOLS.map(([k, url], i) => { const im = IMG[k], c = mkCanvas(im.width, im.height + 56), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0);
    g.fillStyle = '#5a6070'; g.font = '600 24px Archivo'; g.fillText(`${url} · captured 8 Dec 2026`, 22, im.height + 38); const m = sheetMesh(c, 16, 16 * c.height / c.width); m.material = new THREE.MeshBasicMaterial({ map: m.material.map, toneMapped: false }); m.visible = false; scene.add(m); return m; });   // real page, unlit: true colours
  const CARD_HOME = [[-0.8, 30.5, 0.05], [0.8, 31, -0.04], [-0.5, 32, 0.03], [0.6, 31.5, -0.03], [0, 31, 0.015]];   // one stack: the newest real page is the hero
  const slip = printed('the AI assistant: a paid plan', ['Claude Opus 5.5 API: $4 in / $20 out', 'per 1M tokens (anthropic.com, 8 Dec 2026)', 'all CAD tools above: open source, free'], 19, { fs: 30, w: 1000 }); slip.position.set(0, 0.5, 52);
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.2).rotateX(-Math.PI / 2), hiMat(stampCanvas('CAD'), '#d23b2a', 0.9)); stamp.renderOrder = 6; scene.add(stamp);
  const logoC = mkCanvas(logo.width, logo.height); logoC.getContext('2d').drawImage(logo, 0, 0); const logoM = sheetMesh(logoC, 4.2, 4.2 * logo.height / logo.width, { rough: 0.5 }); scene.add(logoM);

  // ---------- camera: shots (target, dist, pitch°, yaw°) on words; glides between them ----------
  const sh = (x, y, z, d, p, yw = 0) => ({ l: new V3(x, y, z), d, p, y: yw });
  const at = (s) => { const p = s.p * D2R, y = s.y * D2R; return { l: s.l.clone(), p: s.l.clone().add(new V3(Math.sin(y) * Math.cos(p) * s.d, Math.sin(p) * s.d, Math.cos(y) * Math.cos(p) * s.d)) }; };
  const K = [
    [0, sh(-2.2, 0, 0.6, 54, 76, 3)], [B.resume - 0.05, sh(-2.2, 0, 0.8, 44, 74, 2)], [B.line + 0.2, sh(0, 0, 0, 70, 66, 2)], [B.same, sh(0, 0, 0, 84, 70, -2)], [B.baari - 0.25, sh(0, 0, 6, 80, 68, 0)], [B.promise, sh(0, 0, 28, 62, 66, 0)], [B.pcheck + 0.3, sh(0, 0, 30, 58, 68, 0)],
    [B.a1_s + 0.2, sh(ZA.x, 5, ZA.z, 42, 30, -22)], [B.bolts1 + 0.4, sh(ZA.x, 5, ZA.z + 1, 38, 28, -8)], [B.chali, sh(ZA.x + 4, 2, ZA.z + 9, 46, 46, -6)], [B.ghusa + 0.3, sh(ZA.x + 4, 2, ZA.z + 9, 44, 48, 4)],
    [B.number - 0.1, sh(ZA.x - 16, 0, ZA.z + 14, 26, 72, 0)], [B.tees + 0.05, sh(ZA.x - 15, 0, ZA.z + 13, 24, 74, 0)], [B.tees + 0.6, sh(ZA.x, 6, ZA.z, 44, 26, 18)], [B.standard, sh(ZA.x + 4, 0, ZA.z + 20, 34, 70, 0)], [B.a3_e + 0.1, sh(ZA.x + 4, 0, ZA.z + 20, 32, 72, 0)],
    [B.b1_s + 0.65, sh(ZB.x, 0, ZB.z, 56, 74, 0)], [B.ifc, sh(ZB.x, 0, ZB.z, 52, 62, 10)], [B.rooms + 0.3, sh(ZB.x, 2, ZB.z, 46, 50, 22)], [B.files, sh(ZB.x + 6, 0, ZB.z + 8, 50, 66, 6)], [B.match + 0.3, sh(ZB.x - 2, 0, ZB.z + 20, 42, 74, 0)],
    [B.galti, sh(mainDoorW().x, 2, mainDoorW().z, 32, 28, 0)], [B.chhote + 0.4, sh(mainDoorW().x, 2, mainDoorW().z, 27, 26, -6)], [B.fix + 0.1, sh(mainDoorW().x, 2, mainDoorW().z, 30, 30, 0)], [B.pass, sh(ZB.x - 2, 0, ZB.z + 20, 40, 75, 0)],
    [B.enclosure - 0.12, sh(ZC.x, 3, ZC.z + 2, 56, 42, 26)], [B.version, sh(ZC.x, 3, ZC.z + 2, 54, 38, 16)], [B.cfile + 0.3, sh(ZC.x, 0, ZC.z + 12, 58, 58, 6)], [B.usb - 0.1, sh(ZC.x - 4, 3, ZC.z, 46, 24, -58)], [B.dhakkan, sh(ZC.x, 3, ZC.z + 2, 54, 40, -18)], [B.takraav + 0.2, sh(ZC.x + 6, 0, ZC.z + 10, 58, 56, 0)],
    [B.r1_s + 0.6, sh(0, 0, 64, 44, 74, 0)], [B.p75 - 0.05, sh(-5, 0, 66, 31, 78, 0)], [B.pahuncha + 0.4, sh(-5, 0, 66, 30, 79, 0)],
    [B.draft, sh(0, 0, 4, 190, 64, 0)], [B.eng2, sh(4, 0, 36, 92, 66, 0)], [B.resume2, sh(0, 0, 30, 58, 70, 0)], [B.tools_s + 0.1, sh(0, 0, 31, 50, 78, 0)], [B.bonsai + 0.4, sh(0, 0, 32, 54, 76, 0)], [B.paid + 0.2, sh(0, 0, 46, 60, 72, 0)],
    [B.cta_s, sh(0.5, 0, 36, 66, 72, 0)], [B.end, sh(0.5, 0, 35, 61, 74, 0)],
  ];
  function mainDoorW() { const p = new V3(); mainDoor.updateWorldMatrix(true, false); mainDoor.getWorldPosition(p); return p; }
  const GLIDE = 0.62;
  function camAt(t) {
    let k = 0; while (k < K.length - 1 && t >= K[k + 1][0]) k++;
    const a = at(K[k][1]); if (k === K.length - 1) return a;
    const [t1, s1] = K[k + 1], b = at(s1), far = a.l.distanceTo(b.l) > 20, g0 = far ? t1 - GLIDE : K[k][0];
    // far moves are hard cuts on the word (the held shot pushes in 6 % so it is never still); near moves glide
    const u = far ? 0 : smooth(lin(t, K[k][0], t1));
    const q = { p: a.p.clone().lerp(b.p, u), l: a.l.clone().lerp(b.l, u) };
    if (far) q.p.lerp(q.l, 0.06 * smooth(lin(t, K[k][0], t1)));
    q.p.x += Math.sin(t * 0.7) * 0.35; q.p.y += Math.sin(t * 0.9 + 1) * 0.25; return q;   // never dead-still
  }
  const speedAt = (t) => camAt(t + 1 / 120).p.distanceTo(camAt(t - 1 / 120).p) * 60;

  // ---------- captions ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.655)}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.036)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = ''; const NOCAP = Q.get('nocap') === '1';
  const captions = (t) => { if (NOCAP) return; let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(24,27,33,0.88)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#1d2024' : w.key ? PAL.hi : '#fff'; sp.style.background = on ? PAL.hi : 'rgba(24,27,33,0.88)'; }); };

  // ---------- sound events from the picture ----------
  const ev = (t, sfx, gain = 0.5, dur) => EV.push({ t: +(+t).toFixed(3), sfx, gain, ...(dur ? { dur } : {}) });
  ['autocad', 'solidworks', 'revit'].forEach((k) => ev(B[k], 'marker', 0.55)); ev(B.ekjaise, 'dim', 0.5); ev(B.baari - 0.2, 'slide', 0.7); ev(B.teen, 'flip', 0.7);
  ev(B.shaft, 'slide', 0.4); ev(B.h7, 'clunk', 0.6); ev(B.din, 'xray', 0.4); for (let i = 0; i < 4; i++) ev(B.bolts1 + i * 0.09, 'bolt', 0.45); ev(B.ghusa, 'tick', 0.7);
  ev(B.tees - 0.14, 'stop', 1); ev(B.tees, 'rebuild', 0.9, 0.9); ev(B.ifc, 'rise', 0.6, 1.0); ev(B.doors, 'drop', 0.45); ev(B.windows, 'glass', 0.4); ev(B.match, 'tick', 0.7);
  ev(B.das, 'buzz', 0.7); ev(B.fix, 'snap', 0.7); ev(B.pass, 'tick', 0.8); ev(B.board, 'drop', 0.4); ev(B.version, 'rebuild', 0.8, 0.8); ev(B.dhakkan, 'clunk', 0.6); ev(B.takraav, 'tick', 0.7);
  ev(B.p75 - 0.12, 'stop', 1); ev(B.p75, 'marker', 0.7); ev(B.alag, 'marker', 0.7); TOOLS.forEach((_, i) => ev(B[['freecad', 'b123d', 'openscad', 'ifcos', 'bonsai'][i]], 'card', 0.45)); ev(B.cad, 'stamp', 1);
  [B.a1_s + 0.2, B.b1_s + 0.65, B.enclosure - 0.12, B.r1_s + 0.6, B.draft].forEach((x) => ev(x - 0.28, 'whoosh', 0.45));   // peaks on each hard cut
  window.EVENTS = EV.sort((a, b) => a.t - b.t);

  // ---------- update(t) ----------
  const dimC = new THREE.Color('#b9b6ae'), wht = new THREE.Color('#ffffff'), greyHi = new THREE.Color('#c9c7c0'), yel = new THREE.Color('#FFC20E');
  function update(t) {
    const cp = camAt(t); camera.position.copy(cp.p); camera.lookAt(cp.l); camera.updateMatrixWorld(true);
    sun.target.position.copy(cp.l); sun.position.copy(cp.l).add(new V3(-60, 120, 70)); const half = clamp(cp.p.distanceTo(cp.l) * 0.75, 25, 140), sc = sun.shadow.camera;
    if (sc.right !== half) { sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.updateProjectionMatrix(); }
    // --- resumes: strokes on the three words, dim on "एक जैसे", the hero slides out on "बारी", flips on "तीन"
    const dim = smooth(lin(t, B.ekjaise - 0.1, B.ekjaise + 0.5)), out = eIO(lin(t, B.baari - 0.25, B.baari + 0.45)), flip = eIO(lin(t, B.teen - 0.05, B.teen + 0.5));
    const flipBack = eIO(lin(t, B.resume2 - 0.05, B.resume2 + 0.5));
    pile.forEach((s, i) => { const lit = s.hero ? 1 - dim * (1 - out) : 1 - dim; s.front.material.color.copy(dimC).lerp(wht, lit);
      s.strokes.forEach((m, k) => { const w0 = B[['autocad', 'solidworks', 'revit'][k]] + (s.hero ? 0 : (i % 5) * 0.02); m.scale.x = Math.max(1e-3, m.userData.len * eOut(lin(t, w0 - 0.05, w0 + 0.3)));
        m.material.color.copy(greyHi).lerp(yel, s.hero ? Math.max(1 - dim, out) : 1 - dim); });
      if (!s.hero) { const push = smooth(lin(t, B.promise, B.a1_s)); s.g.position.copy(s.home).add(new V3(0, 0, -push * 8)); } });
    { const g = heroS.g, from = heroS.home, to = P_IDX.clone().setY(0.6); g.position.copy(from).lerp(to, out); g.position.y += Math.sin(Math.PI * out) * 5;
      g.rotation.y = mix(heroS.rot, 0, out); g.rotation.z = Math.PI * (flip - flipBack) + Math.sin(Math.PI * flip) * 0 ; g.position.y += Math.sin(Math.PI * flip) * 9 + Math.sin(Math.PI * flipBack) * 9;
      // new line on the resume side after it flips back
      const nl = eOut(lin(t, B.alag - 0.4, B.alag + 0.5)), kk = Math.round(nl * 40);
      if (kk !== heroNewLine.k) { heroNewLine.k = kk; const r = resumeCanvas(heroS.kind, 100 + N - 1, kk / 40); heroS.front.material.map.image = r.c; heroS.front.material.map.needsUpdate = true; }
      newStroke.scale.x = Math.max(1e-3, newStroke.userData.len * eOut(lin(t, B.alag + 0.15, B.alag + 0.55)));
      [B.ghusa, B.pass, B.takraav].forEach((tk, i) => ticks[i].scale.setScalar(Math.max(1e-3, eOut(lin(t, tk, tk + 0.25)) * mix(1.5, 1, eOut(lin(t, tk, tk + 0.3)))))); }
    // --- A
    const rb = lin(t, B.tees, B.tees + 0.9), xw = mix(ZA.x - 7.5, ZA.x + 7.5, eIO(rb));
    clipA[0].constant = -xw; clipA[1].constant = xw; frontA.visible = rb > 0 && rb < 1; frontA.position.set(xw, 6.6, ZA.z); frontA.scale.setScalar(mix(0.7, 1, eIO(rb)));
    const showA = t > B.a1_s - 1.2 && t < B.c1_s;
    for (const C of [C20, C30]) { C.g.visible = showA && (C === C20 ? rb < 1 : rb > 0);
      for (const [n, o] of Object.entries(C.parts)) { const h = o.userData.home, side = n.endsWith('left') ? -1 : 1; let dz = 0;
        if (n.startsWith('shaft') || n.startsWith('key')) dz = side * 110 * (1 - eOut(lin(t, B.shaft - 0.1, B.shaft + 0.6)));
        if (n.startsWith('hub')) dz = side * 26 * (1 - eOut(lin(t, B.h7 - 0.05, B.h7 + 0.45)));
        if (n.startsWith('bolt')) { const i = +n.split('_')[1] - 1; dz = -70 * (1 - eOut(lin(t, B.bolts1 + i * 0.09 - 0.2, B.bolts1 + i * 0.09 + 0.25))); }
        if (n.startsWith('nut')) { const i = +n.split('_')[1] - 1; dz = 60 * (1 - eOut(lin(t, B.bolts1 + 0.35 + i * 0.09, B.bolts1 + 0.7 + i * 0.09))); o.rotation.z = (1 - eOut(lin(t, B.bolts1 + 0.35 + i * 0.09, B.bolts1 + 0.7 + i * 0.09))) * 6; }
        o.position.set(h.x, h.y, h.z + dz);
        const xr = n.startsWith('hub') ? lin(t, B.din - 0.1, B.din + 0.1) * (1 - lin(t, B.chaar - 0.2, B.chaar + 0.1)) : 0;
        o.material.transparent = xr > 0.01; o.material.opacity = 1 - 0.72 * xr; o.material.depthWrite = xr < 0.5;
        if (n.startsWith('key')) o.material.emissive.set('#ffb800').multiplyScalar(0.6 * lin(t, B.din - 0.1, B.din + 0.1) * (1 - lin(t, B.chaar - 0.2, B.chaar + 0.1))); } }
    vb.forEach((m) => { const hh = mix(5.6, 5.1, eIO(rb)); m.scale.y = hh; m.position.set(m.userData.x, hh / 2, ZA.z); m.visible = showA; });
    slideIn(shA.code, t, B.python, new V3(ZA.x + 4, 0.06, ZA.z + 21), new V3(ZA.x + 4, 0.06, ZA.z + 60), 0.3);
    const pHL = t < B.tees ? lin(t, B.number, B.number + 0.2) : 1; shA.params.userData.set(TXT.A_params.length, pHL > 0 ? [[paramsIdx, pHL]] : []);
    slideIn(shA.params, t, B.a2_e - 0.4, shA.params.position.clone().setY(0.08), new V3(ZA.x - 40, 0.08, ZA.z + 14), 0.4);
    if (t >= B.tees && !shA.params.userData.swapped) { const c = sheetCanvas('params_d30.json', TXT.A_params.map((l) => l.replace('20.0', '30.0')), { fs: 30, w: 700, hl: [[paramsIdx, 1]] }); shA.params.material.map.image = c; shA.params.material.map.needsUpdate = true; shA.params.userData.swapped = true; shA.params.userData.set = () => {}; }
    if (t < B.tees && shA.params.userData.swapped) { shA.params.userData.swapped = false; const c0 = sheetCanvas('params_d20.json', TXT.A_params, { fs: 30, w: 700 }); shA.params.material.map.image = c0; shA.params.material.map.needsUpdate = true;
      shA.params.userData.set = (() => { let key = ''; return (n, hl) => { const k = n + '|' + hl.map((q) => q[0] + ':' + q[1].toFixed(2)).join(','); if (k === key) return; key = k; const c = sheetCanvas('params_d20.json', TXT.A_params, { fs: 30, w: 700, n, hl }); shA.params.material.map.image = c; shA.params.material.map.needsUpdate = true; }; })(); }
    slideIn(shA.run20, t, B.chali, shA.run20.position.clone().setY(0.07), new V3(ZA.x + 40, 0.07, ZA.z + 12.5), -0.3); shA.run20.userData.set(typed(t, B.chali, TXT.A_run_d20.length, 0.12), t > B.ghusa ? [[6, 1], [7, 1]] : []);
    shA.run30.visible = t > B.hub; slideIn(shA.run30, t, B.hub, shA.run20.position.clone().setY(0.1), new V3(ZA.x + 40, 0.1, ZA.z + 12.5), -0.3); shA.run30.userData.set(typed(t, B.hub, TXT.A_run_d30.length, 0.1), t > B.standard ? [[3, 1], [4, 1], [2, 1]] : []);
    shA.code.userData.set(TXT.A_code.length, t > B.standard ? [[0, 1], [1, 1], [2, 1]] : []);
    const pa = (x, y, z) => new V3(ZA.x + x, y, ZA.z + z);
    showTag(tA.d20, t, B.d20, B.h7, pa(0, 9, 2)); showTag(tA.h7, t, B.h7, B.din, pa(0, 12.8, 0)); showTag(tA.din, t, B.din, B.chaar, pa(0, 11.5, 0)); showTag(tA.bolts, t, B.chaar, B.chali, pa(0, 12.4, 0));
    showTag(tA.clash, t, B.ghusa, B.number - 0.3, pa(0, 13, 0)); showTag(tA.t30, t, B.tees + 0.5, B.hub, pa(0, 13.5, 0)); showTag(tA.hub, t, B.hub, B.keyway, pa(0, 15, 0)); showTag(tA.key, t, B.keyway, B.bolts2, pa(0, 15, 0)); showTag(tA.b8, t, B.bolts2, B.standard, pa(0, 15, 0));
    // --- B
    const showB = t > B.b1_s - 1.5 && t < B.enclosure; houseG.visible = showB;
    HP.walls.forEach((o, i) => { const u = eOut(lin(t, B.ifc + i * 0.06, B.ifc + 0.55 + i * 0.06)); o.scale.z = Math.max(1e-3, u); o.visible = u > 0.002; });
    HP.doors.forEach((o, i) => { const u = eOut(lin(t, B.doors + i * 0.07, B.doors + 0.35 + i * 0.07)); o.position.copy(o.userData.home).add(new V3(0, 0, (1 - u) * 2.2)); o.visible = u > 0.002;
      if (o === mainDoor) { const bug = lin(t, B.das - 0.05, B.das + 0.25) * (1 - eOut(lin(t, B.fix, B.fix + 0.3))); o.scale.setScalar(mix(1, 0.099, bug)); } });
    HP.windows.forEach((o, i) => { const u = eOut(lin(t, B.windows + i * 0.06, B.windows + 0.35 + i * 0.06)); o.position.copy(o.userData.home).add(new V3(0, 0, (1 - u) * 2.2)); o.visible = u > 0.002; });
    rooms.forEach((r, i) => showTag(r.s, t, B.rooms + i * 0.12, B.files, r.p));
    slideIn(shB.files, t, B.pfile - 0.2, shB.files.position.clone().setY(0.07), new V3(ZB.x + 60, 0.07, ZB.z - 6), -0.3);
    slideIn(shB.run, t, B.files, shB.run.position.clone().setY(0.08), new V3(ZB.x + 2, 0.08, ZB.z + 60), 0.25); shB.run.userData.set(typed(t, B.files, TXT.B_run.length, 0.1), t > B.match ? [[3, 1], [4, 1], [5, 1], [6, 1]] : t > B.pass ? [[8, 1]] : []);
    slideIn(shB.bug, t, B.galti, shB.bug.position.clone().setY(0.12), new V3(ZB.x - 50, 0.12, ZB.z + 16), 0.3); shB.bug.userData.set(TXT.B_bug.length, t > B.das ? [[2, 1]] : []);
    const md = mainDoorW(); showTag(tB.bug, t, B.das, B.fix, md.clone().add(new V3(-3.6, 7, 2))); showTag(tB.ten, t, B.chhote, B.fix, md.clone().add(new V3(3.8, 6.2, 2))); showTag(tB.fix, t, B.fix + 0.15, B.pass, md.clone().add(new V3(0, 7, 2)));
    // --- C
    const showC = t > B.c1_s - 1.5 && t < B.r1_s + 0.5; const cb = lin(t, B.version, B.version + 0.8), xc = mix(ZC.x - 11, ZC.x + 11, eIO(cb));
    clipC[0].constant = -xc; clipC[1].constant = xc; frontC.visible = cb > 0 && cb < 1; frontC.position.set(xc, 4.2, ZC.z);
    for (const [E, k] of [[E1, 0], [E2, 1]]) { E.g.visible = showC && (k ? cb > 0 : cb < 1);
      for (const [n, o] of Object.entries(E.parts)) { const h = o.userData.home; let dz = 0;
        if (n === 'base') dz = 40 * (1 - eOut(lin(t, B.enclosure - 0.1, B.enclosure + 0.4)));
        else if (n === 'lid') dz = 22 * (1 - eOut(lin(t, B.dhakkan - 0.1, B.dhakkan + 0.3))) + 60 * (1 - eOut(lin(t, B.enclosure, B.enclosure + 0.5)));
        else dz = 30 * (1 - eOut(lin(t, B.board - 0.05, B.board + 0.35)));
        o.position.set(h.x, h.y, h.z + dz); o.visible = n === 'base' ? t > B.enclosure - 0.1 : n === 'lid' ? t > B.enclosure : t > B.board - 0.05; } }
    { const u = eOut(lin(t, B.usb - 0.05, B.usb + 0.35)), on = t > B.usb - 0.05 && t < B.dhakkan + 0.4; ray.visible = on && showC;
      ray.position.copy(E2.g.position).add(new V3(-60 * 0.18, 11.25 * 0.18, -27.5 * 0.18)); ray.scale.set(Math.max(1e-3, u * 58 * 0.18), 0.8, 0.8); }
    slideIn(shC.diff, t, B.board, shC.diff.position.clone().setY(0.07), new V3(ZC.x - 2, 0.07, ZC.z + 60), 0.25);
    const dl = [[0, B.board], [3, B.jack], [4, B.vents], [1, B.version]].filter(([, tk]) => t > tk).map(([i, tk]) => [i, lin(t, tk, tk + 0.2)]); shC.diff.userData.set(TXT.C_diff.length - 1, dl);
    slideIn(shC.run, t, B.usb, shC.run.position.clone().setY(0.08), new V3(ZC.x + 50, 0.08, ZC.z + 12), -0.3); shC.run.userData.set(typed(t, B.usb, TXT.C_run_v2.length, 0.1), t > B.takraav ? [[7, 1], [8, 1]] : []);
    const pcw = (x, y, z) => new V3(ZC.x + x, y, ZC.z + z);
    showTag(tC.v2, t, B.version + 0.6, B.usb, pcw(0, 12, 0)); showTag(tC.usb, t, B.usb + 0.2, B.dhakkan, pcw(0, 9, 0)); showTag(tC.lid, t, B.dhakkan + 0.25, B.takraav, pcw(0, 11.5, 0)); showTag(tC.cl, t, B.takraav, B.r1_s, pcw(0, 11.5, 0));
    // --- reality
    slideIn(arx, t, B.sach - 0.2, new V3(0, 0.3, 64), new V3(0, 0.3, 120), 0.2); arx.visible = t > B.sach - 0.25;
    arxStroke.scale.x = Math.max(1e-3, arxStroke.userData.len * eOut(lin(t, B.p75 - 0.05, B.p75 + 0.45)));
    slideIn(neg, t, B.eng2 - 0.3, new V3(25, 0.1, 44), new V3(90, 0.1, 44), -0.3); neg.visible = t > B.eng2 - 0.35;
    // --- tools: the five pages are dealt around the sheet, one per name
    const tk = ['freecad', 'b123d', 'openscad', 'ifcos', 'bonsai'];
    cards.forEach((m, i) => { const t0 = B[tk[i]] - 0.12, [x, z, r] = CARD_HOME[i]; m.visible = t > t0 - 0.01; if (!m.visible) return; const u = eOut(lin(t, t0, t0 + 0.4));
      const v = Math.pow(lin(t, B.cta_s - 0.25, B.cta_s + 0.2), 3);   // leave accelerating so the new resume line is clear for the CTA
      m.position.set(mix(0, x, u) + v * (i % 2 ? 40 : -40), 4 + i * 0.2 + Math.sin(Math.PI * u) * 3, mix(70, z, u) - v * 10); m.rotation.y = mix(-0.4, r, u) + v * 0.5; m.visible = v < 1; });
    slip.visible = t > B.paid - 0.2; slideIn(slip, t, B.paid - 0.2, new V3(0, 1.4, 52), new V3(0, 1.4, 100), 0.1);
    const st = lin(t, B.cad - 0.12, B.cad + 0.1); stamp.visible = t > B.cad - 0.12; stamp.position.set(4.5, 0.7 + (1 - eOut(st)) * 8, 30 + 4.5); stamp.scale.setScalar(mix(2.6, 1, eOut(st))); stamp.rotation.y = -0.12;
    logoM.visible = t > B.cta_s; logoM.position.set(5.6, 0.68, 30 + 10.2); logoM.rotation.y = 0;
    // lens
    const spd = speedAt(t); lens.uniforms.uBlur.value = clamp((spd - 40) / 260, 0, 1) * 0.03; lens.uniforms.uSeed.value = (t > TL.duration - 0.85 ? 0 : Math.round(t * 60) % 97) * 13.7;
    captions(t);
  }
  window.seek = async (t) => { update(t); composer.render(); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String((e && e.stack) || e); });
