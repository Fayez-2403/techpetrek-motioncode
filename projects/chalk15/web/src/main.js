// MERA AI, EK CHALK: one Mumbai rooftop from golden hour into night. Nobody is there; a piece of chalk draws fifteen stations
// by itself, one per repo, along one carrier line, and every drawing rises into 3D. Every beat is one of Liam's words
// (timeline.json). seek(t) is pure: the chalk's path, the carrom (matter-js) and the rangoli (p5.js) are functions of t.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { buildWorld, ROOF } from './world.js';
import { buildStations, stationXZ, CARRIER_Z, rowChange } from './stations.js';
import { PAL, Particles, chalkMat, grainCanvas, mkCanvas } from './chalk.js';
import { makeRangoli } from './rangoli.js';
import { simulateCarrom } from './carrom.js';
import { buildEndCard } from './endcard.js';
import { clamp, lin, mix, eOut, eIn, eIO, smooth, rng, loadImg } from './util.js';

const V3 = THREE.Vector3, Q = new URLSearchParams(location.search), W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), FOV = 46;
const hexRGB = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

async function main() {
  const TL = await (await fetch('timeline.json')).json(), B = TL.beats, CAP = await (await fetch('captions.json')).json(), REPOS = (await (await fetch('repos.json')).json()).repos;
  for (const [f, u, w] of [['Archivo', 'fonts/Archivo-VF.ttf', '100 900'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Kalam', 'fonts/Kalam-Bold.ttf', '700']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const shots = await Promise.all(REPOS.map((r) => loadImg('shots/' + r.shot))), logo = await loadImg('brand/techpe-trek.jpg');
  const font3d = new FontLoader().parse(await (await fetch('fonts/droid_sans_bold.typeface.json')).json());
  const rangoli = await makeRangoli(720), carrom = simulateCarrom();

  // ---------- renderer + post ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 1200); scene.add(camera);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  const rp = new RenderPass(scene, camera); composer.addPass(rp); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uBlur: { value: 0 }, uCA: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uFlash: { value: 0 }, uGrain: { value: 0.045 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uBlur, uCA, uSeed, uFlash, uGrain; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 c = vec2(0.5, 0.48), d = vUv - c; vec3 col;
        if (uBlur < 0.002 && uCA < 0.0005) col = texture2D(tDiffuse, vUv).rgb;
        else { col = vec3(0.0); for (int i = 0; i < 10; i++) { float s = 1.0 - uBlur * float(i) / 9.0; col.r += texture2D(tDiffuse, c + d * s * (1.0 + uCA)).r; col.g += texture2D(tDiffuse, c + d * s).g; col.b += texture2D(tDiffuse, c + d * s * (1.0 - uCA)).b; } col /= 10.0; }
        float r = length(d * vec2(uRes.x / uRes.y, 1.0) * 1.1); col *= 1.0 - smoothstep(0.42, 1.15, r) * 0.42;
        col = mix(col, vec3(1.0), uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * uGrain; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- the set and the stations ----------
  const world = buildWorld(scene);
  const ctx = { scene, B, repos: REPOS, shots, font3d, rangoli, carrom };
  const ST = buildStations(ctx);
  const particles = new Particles(4000, H, FOV); scene.add(particles.points);
  const end = buildEndCard({ W, H, B, repos: REPOS, logo, cut: B.wrap_end + 0.08 }), CUT = B.wrap_end + 0.08;

  // ---------- the carrier: one chalk line under all fifteen ----------
  const A = (i) => { const [x, z] = stationXZ(i); return new V3(x, 0, z + CARRIER_Z); };
  const segCtl = [null, [new V3(-4.18, 0, 4.8), new V3(-5.2, 0, 3.9), new V3(-5.3, 0, 1.6), new V3(-4.5, 0, 0.62), A(1)]];
  for (let i = 2; i <= 15; i++) { const p = A(i - 1), q = A(i);
    if (rowChange(i)) { const sd = p.x > 0 ? 1 : -1, ex = sd * 5.35; segCtl[i] = [p, new V3(p.x + sd * 1.0, 0, p.z), new V3(ex, 0, p.z - 0.8), new V3(ex, 0, q.z + 0.8), new V3(q.x + sd * 1.0, 0, q.z), q]; }
    else segCtl[i] = [p, q]; }
  const CP = [], segRange = [];
  for (let i = 1; i <= 15; i++) { const ctl = segCtl[i], curve = ctl.length > 2 ? new THREE.CatmullRomCurve3(ctl, false, 'centripetal') : new THREE.LineCurve3(ctl[0], ctl[1]);
    const n = Math.max(2, Math.ceil(curve.getLength() / 0.035)), pts = curve.getSpacedPoints(n); const s0 = CP.length; (s0 ? pts.slice(1) : pts).forEach((p) => CP.push(p)); segRange[i] = [Math.max(0, s0 - 1), CP.length - 1]; }
  const CL = [0]; for (let k = 1; k < CP.length; k++) CL.push(CL[k - 1] + CP[k].distanceTo(CP[k - 1]));
  const cpAt = (s) => { let lo = 0, hi = CL.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CL[m] < s) lo = m; else hi = m; } const f = (s - CL[lo]) / Math.max(1e-9, CL[hi] - CL[lo]); return CP[lo].clone().lerp(CP[hi], clamp(f)); };
  {
    const pos = [], uv = [], idx = [], R = rng(8);
    for (let k = 0; k < CP.length; k++) { const a = CP[Math.max(0, k - 1)], b = CP[Math.min(CP.length - 1, k + 1)], d = b.clone().sub(a).normalize(), n = new V3(-d.z, 0, d.x), w = 0.022 * (1 + 0.2 * (R() - 0.5));
      pos.push(CP[k].x + n.x * w, 0.007, CP[k].z + n.z * w, CP[k].x - n.x * w, 0.007, CP[k].z - n.z * w); uv.push(CL[k] / 0.7, 0, CL[k] / 0.7, 1);
      if (k) { const o = (k - 1) * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const gc = grainCanvas(), am = mkCanvas(gc.width, gc.height), ag = am.getContext('2d'), id = gc.getContext('2d').getImageData(0, 0, gc.width, gc.height); for (let i = 0; i < id.data.length; i += 4) id.data[i] = id.data[i + 1] = id.data[i + 2] = id.data[i + 3]; for (let i = 3; i < id.data.length; i += 4) id.data[i] = 255; ag.putImageData(id, 0, 0);
    const alpha = new THREE.CanvasTexture(am); alpha.wrapS = alpha.wrapT = THREE.RepeatWrapping; alpha.repeat.set(1, 0.08);
    var carrier = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: PAL.white, roughness: 1, transparent: true, alphaMap: alpha, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, emissive: PAL.white, emissiveIntensity: 0.06 }));
    carrier.receiveShadow = true; carrier.renderOrder = 2; scene.add(carrier);
  }
  const lastTip = (st) => st.tips.reduce((m, tp) => Math.max(m, tp.t1), 0);
  const travel = []; for (let i = 1; i <= 15; i++) { const t1 = ST[i].S - 0.06; let t0 = Math.max(ST[i].S - 0.5, lastTip(ST[i - 1]) + 0.05); if (t1 - t0 < 0.22) t0 = t1 - 0.22; travel[i] = [t0, t1]; }

  // ---------- the chalk's whole path: every stroke, every carrier run, the flight home ----------
  const SEG = [];
  ST.forEach((st) => st.tips.forEach((tp) => SEG.push({ t0: tp.t0, t1: tp.t1, lift: tp.lift || 0, c: tp.c, at: (u) => { const [x, z] = tp.at(u); return new V3(x + st.cx, 0, z + st.cz); } })));
  for (let i = 1; i <= 15; i++) { const [a, b] = segRange[i], s0 = CL[a], s1 = CL[b]; SEG.push({ t0: travel[i][0], t1: travel[i][1], lift: 0, c: PAL.white, carrier: [s0, s1], at: (u) => cpAt(mix(s0, s1, u)) }); }
  const PARA = new V3(ROOF.x0 - 0.125, 1.071, 5.25), flyFrom = A(15).clone().add(new V3(0.6, 0, 0));
  SEG.push({ t0: B.sab - 0.3, t1: B.kiya + 0.02, lift: 0, fly: 2.4, c: PAL.white, at: (u) => flyFrom.clone().lerp(PARA, u) });
  SEG.sort((a, b) => a.t0 - b.t0);
  const overlaps = []; for (let k = 1; k < SEG.length; k++) if (SEG[k].t0 < SEG[k - 1].t1 - 0.005) overlaps.push([SEG[k - 1].t0, SEG[k - 1].t1, SEG[k].t0]);
  window.OVERLAPS = overlaps;
  const REST0 = PARA.clone(), LIE = -1.35, STAND = [B.stand - 0.02, B.stand + 0.3], CHALK_L = 0.3, CHALK_R = 0.034, LAND = B.kiya + 0.02;
  const lean = (s, u) => { const a = s.at(clamp(u - 0.03)), b = s.at(clamp(u + 0.03)), v = b.sub(a); v.y = 0; if (v.lengthSq() > 1e-8) v.normalize(); return new V3(-v.x * 0.45 - 0.2, 1, -v.z * 0.45 - 0.34).normalize(); };
  function chalkState(t) {
    if (t < STAND[0]) { const wob = Math.sin(t * 9) * 0.04 * lin(t, 0.15, STAND[0]); return { tip: REST0.clone().add(new V3(0, CHALK_R, 0)), dir: new V3(Math.cos(LIE + wob), 0, Math.sin(LIE + wob)), drawing: false, lying: 1 }; }
    if (t < STAND[1]) { const u = eOut(lin(t, STAND[0], STAND[1])), d = new V3(Math.cos(LIE), 0, Math.sin(LIE)).lerp(new V3(0, 1, 0), u).normalize(); return { tip: REST0.clone().add(new V3(0, CHALK_R * (1 - u) + Math.sin(Math.PI * u) * 0.14, 0)), dir: d, drawing: false }; }
    let k = -1, lo = 0, hi = SEG.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (SEG[m].t0 <= t) { k = m; lo = m + 1; } else hi = m - 1; }
    if (k < 0) { const n = SEG[0], p0 = REST0, gap = n.t0 - STAND[1], hs = n.t0 - Math.min(gap, 0.42); if (t < hs) return { tip: p0.clone().add(new V3(0, 0.03 + 0.03 * Math.sin(t * 5), 0)), dir: new V3(Math.sin(t * 2) * 0.12, 1, 0.1).normalize(), drawing: false };
      const u = eIO(lin(t, hs, n.t0)), p1 = n.at(0); return { tip: p0.clone().lerp(p1, u).add(new V3(0, Math.sin(Math.PI * u) * (0.14 + 0.12 * Math.min(2, p0.distanceTo(p1))), 0)), dir: new V3(0, 1, 0), drawing: false }; }
    const s = SEG[k];
    if (t <= s.t1) { const u = lin(t, s.t0, s.t1), p = s.at(u);
      if (s.fly) { p.y = mix(0, PARA.y, u) + Math.sin(Math.PI * u) * s.fly; const d = s.at(Math.min(1, u + 0.02)).sub(s.at(Math.max(0, u - 0.02))).normalize(); return { tip: p, dir: new V3(d.x * 0.6, 1, d.z * 0.6).normalize(), drawing: false }; }
      if (s.lift) { p.y = s.lift * smooth(Math.min(1, u / 0.15, (1 - u) / 0.15)); return { tip: p, dir: new V3(Math.sin(t * 3) * 0.15, 1, 0.12).normalize(), drawing: false }; }
      return { tip: p, dir: lean(s, u), drawing: true, c: s.c }; }
    const n = SEG[k + 1];
    if (!n) { const u = eOut(lin(t, LAND, LAND + 0.3)), p = PARA.clone(); p.y += CHALK_R * u; const d = new V3(0, 1, 0).lerp(new V3(Math.cos(LIE), 0, Math.sin(LIE)), u).normalize(); return { tip: p, dir: d, drawing: false }; }
    const p0 = s.at(1); if (s.lift) p0.y = 0; const p1 = n.at(0), gap = n.t0 - s.t1, hs = n.t0 - Math.min(gap, 0.42);
    if (t < hs) return { tip: p0.clone().add(new V3(0, 0.035 + 0.025 * Math.sin((t - s.t1) * 6), 0)), dir: new V3(Math.sin(t * 2.2) * 0.12, 1, 0.12).normalize(), drawing: false };
    const u = eIO(lin(t, hs, n.t0)), dist = p0.distanceTo(p1);
    return { tip: p0.clone().lerp(p1, u).add(new V3(0, Math.sin(Math.PI * u) * Math.min(0.45, 0.08 + 0.12 * dist), 0)), dir: new V3(0, 1, 0).lerp(new V3((p1.x - p0.x) * 0.3, 1, (p1.z - p0.z) * 0.3).normalize(), 0.5).normalize(), drawing: false };
  }
  ctx.chalk = (t) => chalkState(t).tip;
  // the stick: white chalk, worn at the drawing end
  const stick = new THREE.Group(), cmw = chalkMat('#f6f4ee');
  const body = new THREE.Mesh(new THREE.CylinderGeometry(CHALK_R, CHALK_R, CHALK_L - 0.03, 20), cmw); body.position.y = 0.03 + (CHALK_L - 0.03) / 2;
  const tipM = new THREE.Mesh(new THREE.CylinderGeometry(CHALK_R, CHALK_R * 0.62, 0.03, 20), cmw); tipM.position.y = 0.015; stick.add(body, tipM); stick.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(stick);
  const placeStick = (s) => { stick.position.copy(s.tip); stick.quaternion.setFromUnitVectors(new V3(0, 1, 0), s.dir); };

  // ---------- camera ----------
  const LZ0 = 0.65, D0 = 4.85;
  const camFor = (i, h) => { const st = ST[i], c = st.cam || {}, look = new V3(st.cx + (c.lx || 0), 0.1, st.cz + (c.lz ?? -0.3) + LZ0);
    const pitch = 0.86 + (c.pitch || 0), dist = D0 * (c.dist || 1) * (1 - 0.04 * h), yaw = (c.yaw || 0) + 0.025 * Math.sin(i * 1.7 + h * 2);
    return { p: look.clone().add(new V3(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist)), l: look }; };
  // hook: low on the floor, the chalk big in front, the empty chair and the chai behind it; then up over the hook board
  const KEYS = [[0, { p: new V3(-4.35, 1.42, 6.5), l: new V3(-6.25, 0.95, 5.3) }, 'h'], [1.7, { p: new V3(-3.35, 1.62, 7.0), l: new V3(-5.9, 0.75, 5.4) }, 't'],
    [3.3, { p: new V3(-3.4, 3.73, 7.88), l: new V3(-3.4, 0.1, 4.75) }, 'h'], [4.92, { p: new V3(-3.4, 3.55, 7.62), l: new V3(-3.4, 0.1, 4.72) }, 't']];
  // each board is left only after its payoff word; every glide between boards is at least 0.45 s
  const PAY = [0, B.snap + 0.35, B.turn + 0.15, B.rangoli + 0.15, B.engine + 0.12, B.cut + 0.12, B.hatch + 0.3, B.khol + 0.3, B.designer + 0.2, B.jaisa + 0.12, B.dikhata + 0.15, B.dhamaka + 0.3, B.physics + 0.12, B.editor + 0.12, B.pao + 0.15, B.videos + 0.15];
  const depart = [], arrive = []; let prevDep = 4.92;
  for (let i = 1; i <= 15; i++) { const st = ST[i], arr = Math.max(st.S - 0.1, prevDep + 0.45), dep = clamp(Math.max(PAY[i], st.N - 0.5, st.cam.depart ?? 0), arr + 0.6, st.N - 0.1);
    arrive[i] = arr; depart[i] = dep; prevDep = dep; KEYS.push([arr, camFor(i, 0), 'h'], [dep, camFor(i, 1), 't']); }
  // the wrap: up to the overview of all fifteen, then down to the parapet where the chai went cold
  const P1 = { p: new V3(4.2, 15.5, 3.2), l: new V3(0.2, 0, -9.8) }, P2 = { p: new V3(-6.55, 1.75, 7.35), l: new V3(-4.66, 0.09, -0.24) };
  KEYS.push([CUT, P2, 'h'], [CUT + 1, P2, 'h']);
  const WRAP_END = B.kiya - 0.1, P2b = P2.p.clone().lerp(new V3(-6.325, 1.12, 5.55), 0.07);
  // up to the overview by "draw", drift across all fifteen through "post", then down to the chai by "kiya"
  const P1b = { p: new V3(0.6, 13.2, 6.6), l: new V3(-1.6, 0, -8.2) };
  const C15 = camFor(15, 1), WRAP_P = new THREE.CatmullRomCurve3([C15.p, P1.p, P1b.p, P2.p], false, 'centripetal'), WRAP_L = new THREE.CatmullRomCurve3([C15.l, P1.l, P1b.l, P2.l], false, 'centripetal');
  const wrapW = (() => { const xs = [depart[15], B.draw + 0.3, B.post + 0.12, WRAP_END], ys = [0, 1 / 3, 2 / 3, 1], d = [], m = [0];
    for (let k = 0; k < 3; k++) d.push((ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]));
    for (let k = 1; k < 3; k++) m.push((2 * d[k - 1] * d[k]) / (d[k - 1] + d[k])); m.push(0);
    return (t) => { let k = 0; while (k < 2 && t > xs[k + 1]) k++; const h = xs[k + 1] - xs[k], u = clamp((t - xs[k]) / h), u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * ys[k] + (u3 - 2 * u2 + u) * h * m[k] + (-2 * u3 + 3 * u2) * ys[k + 1] + (u3 - u2) * h * m[k + 1]; }; })();
  const shakes = ST.flatMap((s) => s.shake || []);
  function camAt(t) {
    let k = 0; while (k < KEYS.length - 2 && t > KEYS[k + 1][0]) k++;
    const [t0, a, mode] = KEYS[k], [t1, b] = KEYS[k + 1]; let u = lin(t, t0, t1);
    u = mode === 'h' ? u : mode === 'c' ? Math.sin((u * Math.PI) / 2) : eIO(u);
    const q = { p: a.p.clone().lerp(b.p, u), l: a.l.clone().lerp(b.l, u) };
    if (t > depart[15]) { if (t < WRAP_END) { const w = wrapW(t); q.p = WRAP_P.getPoint(w); q.l = WRAP_L.getPoint(w); }
      else { const d = lin(t, WRAP_END, CUT + 0.2); q.p = P2.p.clone().lerp(P2b, d); q.l = P2.l.clone(); } }
    const sh = shakes.reduce((acc, ts) => acc + (t >= ts ? Math.exp(-(t - ts) / 0.07) : 0), 0) * 0.025; q.p.x += Math.sin(t * 93) * sh; q.p.y += Math.cos(t * 71) * sh;
    q.p.y += Math.sin(t * 0.9) * 0.02; q.p.x += Math.sin(t * 0.6) * 0.025;   // never dead-still
    return q;
  }
  const speedAt = (t) => camAt(t + 1 / 120).p.distanceTo(camAt(t - 1 / 120).p) * 60;

  // ---------- captions ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.1)}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.038)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const NOCAP = Q.get('nocap') === '1';   // cover stills only; the film always has captions
  const captions = (t) => {
    if (NOCAP) return;
    let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(22,24,28,0.86)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#1d2024' : w.key ? PAL.yellow : '#fff'; sp.style.background = on ? PAL.yellow : 'rgba(22,24,28,0.86)'; });
  };

  // ---------- events for the score ----------
  const EV = [...ST.flatMap((s) => s.events)];
  SEG.forEach((s) => { if (!s.lift && !s.fly) EV.push({ t: +s.t0.toFixed(3), sfx: 'scratch', gain: s.carrier ? 0.35 : 0.5, dur: +(s.t1 - s.t0).toFixed(3) }); });
  EV.push({ t: STAND[0], sfx: 'pop', gain: 0.6 }); EV.push({ t: B.sab - 0.3, sfx: 'whoosh', gain: 0.5 }); EV.push({ t: LAND, sfx: 'tick', gain: 0.5 }); EV.push({ t: CUT, sfx: 'cut', gain: 0.8 });
  for (let i = 1; i <= 15; i++) EV.push({ t: +depart[i].toFixed(3), sfx: 'glide', gain: 0.3, dur: +((i < 15 ? arrive[i + 1] : CUT) - depart[i]).toFixed(3) });
  const GROUPS = [['draw', [1, 2, 3, 4]], ['build', [5, 6, 7, 8, 9, 10]], ['animate', [11, 12]], ['wcut', [13]], ['post', [14, 15]]];
  GROUPS.forEach(([w]) => EV.push({ t: B[w], sfx: 'chime', gain: 0.6 }));
  REPOS.forEach((_, i) => EV.push({ t: +(B.cta + 0.02 + i * 0.065).toFixed(3), sfx: 'tap', gain: 0.25 }));
  window.EVENTS = EV.sort((a, b) => a.t - b.t);

  // ---------- seek ----------
  const chaiStrength = (tk) => 1 - smooth(lin(tk, 20, 50));
  function update(t) {
    const cp = camAt(t); camera.position.copy(cp.p); camera.lookAt(cp.l); camera.updateMatrixWorld(true);
    const u = world.setTime(t, cp.l, renderer), night = smooth(lin(u, 0.55, 1));
    const sc = world.sun.shadow.camera, big = t > depart[15]; const half = big ? mix(6, 17, eIO(lin(t, depart[15], CUT))) : 4.5; if (sc.right !== half) { sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.updateProjectionMatrix(); }
    ST.forEach((s) => s.update(t));
    // chalk glows at night; the wrap lights each group on its word
    ST.forEach((s) => { let g = mix(0.1, 0.45, night); GROUPS.forEach(([w, ids]) => { if (ids.includes(s.i)) g += 0.75 * Math.exp(-Math.max(0, t - B[w]) / 0.35) * (t >= B[w] ? 1 : 0); }); s.board.mat.emissiveIntensity = g; });
    carrier.material.emissiveIntensity = mix(0.06, 0.32, night);
    // carrier reveal
    let rev = 0; for (let i = 1; i <= 15; i++) { const [a, b] = segRange[i], v = lin(t, travel[i][0], travel[i][1]); if (v > 0) rev = mix(a, b, v); }
    carrier.geometry.setDrawRange(0, Math.max(0, Math.floor(rev)) * 6);
    // chalk
    const cs = chalkState(t); placeStick(cs);
    // particles: dust trail, puffs, steam
    particles.begin();
    const f0 = Math.floor(t * 30); for (let j = 0; j < 15; j++) { const ts = (f0 - j) / 30; if (ts < 0) continue; const s = chalkState(ts); if (!s.drawing) continue; const age = t - ts, R = rng(f0 - j + 99), col = hexRGB(s.c || PAL.white);
      for (let q = 0; q < 2; q++) particles.add(s.tip.x + (R() - 0.5) * 0.06, 0.012 + age * 0.14 * R(), s.tip.z + (R() - 0.5) * 0.06, col, 0.018 + 0.02 * R(), 0.42 * (1 - age / 0.5)); }
    ST.forEach((s) => s.puffs.forEach((p) => particles.puff(t, p)));
    particles.steam(t, { x: world.chaiPos.x, y: world.chaiPos.y, z: world.chaiPos.z, rate: 14, life: 2.2, rise: 0.22, sway: 0.03, size: 0.035, a: 0.32, strength: chaiStrength, seed: 7 });
    ST.forEach((s) => (s.steamJets || []).forEach((j) => { if (t > j.t0 && t < j.t1 + 1.2) particles.steam(t, { x: j.x, y: j.y, z: j.z, rate: 110, life: 0.9, rise: 0.9, sway: 0.07, size: 0.032, a: 0.24, t0: j.t0, strength: (tk) => (tk < j.t1 ? 1 : 0), seed: 11 }); }));
    particles.end();
    // lens: blur with camera speed; bloom up at night
    const spd = speedAt(t), m = clamp((spd - 4) / 14, 0, 1) * (t > depart[15] ? 0.45 : 1); lens.uniforms.uBlur.value = m * 0.028; lens.uniforms.uCA.value = m * 0.004;
    const fr = Math.round(t * TL.fps); lens.uniforms.uSeed.value = (t > TL.duration - 0.85 ? 0 : fr % 97) * 13.7;
    lens.uniforms.uFlash.value = t >= B.fifteen && t < B.fifteen + 0.05 ? 0.12 : 0;
    bloom.strength = mix(0.28, 0.6, night);
    captions(t);
  }
  function draw(t) {
    if (t >= CUT) { end.draw(t); lens.uniforms.uBlur.value = 0; lens.uniforms.uCA.value = 0; rp.scene = end.scene; rp.camera = end.camera; bloom.strength = 0.0; }
    else { rp.scene = scene; rp.camera = camera; }
    composer.render();
  }
  window.seek = async (t) => { update(t); draw(t); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
  window.META = { duration: TL.duration, fps: TL.fps, W, H };
  window.CAMAT = (t) => { const q = camAt(t); return [q.p.toArray(), q.l.toArray(), depart[15], CUT]; };
  await window.seek(Q.has('t') ? +Q.get('t') : 0);
  window.studioReady = true;
}
window.ready = main().catch((e) => { console.error(e); window.studioError = String((e && e.stack) || e); });
