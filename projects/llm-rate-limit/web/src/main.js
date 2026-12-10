// LLM RATE LIMITING, performed on Akshay Shinde's own drawing. Sheet 1/3 ("System Architecture") is the floor of the world:
// its boxes rise out of the paper as blocks that wear their own crops, and ONE request card (the sheet's own illustrative
// request) walks R1 → R9 while the sheets' illustrative numbers play out on it. Sheet 2/3 lies east: its Q1 columns
// become the three limit panels, its Q5 formula the bucket's plaque, its Q7 drawing the stage of the race.
// seek(t) is pure: every pose is a function of t and of Liam's word times (timeline.json, from fit_timeline.py).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as U from './util.js';
const { clamp, lin, mix, eOut, eIn, eIO, pulse, INK } = U;
const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 540), H = +(Q.get('h') || 960), ASP = W / H;
const BLUE = '#2f5d9e', GREEN = '#2f7d3a', RED = '#c23b32', ORANGE = '#cf8a2e', PAPER = '#fbfaf6', TERRA = '#d97757', SIDE = '#ebe7de', WOOD = '#b98b5c';
const VF = Math.tan(25 * Math.PI / 180), Y0 = 0.032;   // Y0: the top of the paper
const PX = (x) => x * 0.01 - 20.48, PZ = (y) => y * 0.01 - 12.8;                       // sheet 1 pixels → world (1 px = 1 cm)
const S2 = new V3(44, 0, 3), QX = (x) => S2.x + x * 0.01 - 20.48, QZ = (y) => S2.z + y * 0.01 - 12.8;   // sheet 2 lies east
const P1 = (x, y, h = 0) => new V3(PX(x), h, PZ(y)), P2 = (x, y, h = 0) => new V3(QX(x), h, QZ(y));
const add = (a, x, y, z) => a.clone().add(new V3(x, y, z)), mid = (a, b) => a.clone().lerp(b, 0.5);

async function main() {
  const TL = await (await fetch('timeline.json')).json(), B = TL.beats, DUR = TL.duration;
  const CAP = await (await fetch('captions.json')).json(), BX = await (await fetch('boxes.json')).json();
  for (const [f, u, w] of [['Kalam', 'fonts/Kalam-Bold.ttf', '700'], ['JB', 'fonts/JetBrainsMono-VF.ttf', '100 800'], ['Archivo', 'fonts/Archivo-VF.ttf', '100 900']]) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const IM = {}, keys = [...Object.keys(BX.box), ...Object.keys(BX.box2), ...Object.keys(BX.box1x)];
  await Promise.all([...['sheet1', 'sheet2', 'sheet3'].map(async (k) => { IM[k] = await U.loadImg(`img/${k}.jpg`); }), ...keys.map(async (k) => { IM[k] = await U.loadImg(`img/box/${k}.jpg`); })]);
  const logo = await U.loadImg('brand/techpe-trek.jpg');
  const TXC = {}, TX = (k) => TXC[k] || (TXC[k] = U.imgTex(IM[k]));

  // ---------- renderer + post (the ai-factory-line engine: ink edges from depth + normals, bloom, lens) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  const stage = document.createElement('div'); stage.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden`; document.body.appendChild(stage); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#e6d9c3'); scene.fog = new THREE.Fog('#e6d9c3', 46, 130);
  const camera = new THREE.PerspectiveCamera(50, ASP, 0.05, 260); scene.add(camera); camera.layers.enable(1);
  const nRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }); nRT.depthTexture = new THREE.DepthTexture(W, H);
  const normalMat = new THREE.MeshNormalMaterial();
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const ink = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uNear: { value: camera.near }, uFar: { value: camera.far }, uW: { value: Math.max(1, H / 1920 * 2.0) } },
    vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse, tN, tD; uniform vec2 uRes; uniform float uNear, uFar, uW; varying vec2 vUv;
      float lz(vec2 uv){ float d = texture2D(tD, uv).x; float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
      vec3 nn(vec2 uv){ return normalize(texture2D(tN, uv).xyz * 2.0 - 1.0 + 1e-5); }
      void main(){ vec2 px = uW / uRes; float c = lz(vUv);
        float l = lz(vUv - vec2(px.x, 0.0)), r = lz(vUv + vec2(px.x, 0.0)), u = lz(vUv + vec2(0.0, px.y)), d = lz(vUv - vec2(0.0, px.y));
        float de = abs(l + r + u + d - 4.0 * c) / max(c, 0.001);
        vec3 n0 = nn(vUv); float ne = (1.0 - dot(n0, nn(vUv - vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(px.x, 0.0)))) + (1.0 - dot(n0, nn(vUv + vec2(0.0, px.y)))) + (1.0 - dot(n0, nn(vUv - vec2(0.0, px.y))));
        float e = max(smoothstep(0.02, 0.06, de), smoothstep(0.2, 0.6, ne)) * (1.0 - smoothstep(40.0, 90.0, c));
        vec3 col = texture2D(tDiffuse, vUv).rgb; gl_FragColor = vec4(mix(col, vec3(0.10, 0.09, 0.08), clamp(e, 0.0, 1.0) * 0.86), 1.0); }` });
  ink.uniforms.tN.value = nRT.texture; ink.uniforms.tD.value = nRT.depthTexture;   // ShaderPass clones uniforms and drops render-target textures: bind after
  composer.addPass(ink);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.28, 0.4, 0.93); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(W, H) }, uSeed: { value: 0 }, uFlash: { value: 0 }, uFC: { value: new THREE.Color('#fffaf0') }, uBlur: { value: 0 } },
    vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uSeed, uFlash, uBlur; uniform vec3 uFC; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 c = vec2(0.5), d = vUv - c; vec3 col;
        if (uBlur < 0.002) col = texture2D(tDiffuse, vUv).rgb;
        else { col = vec3(0.0); for (int i = 0; i < 10; i++) { float s = 1.0 - uBlur * float(i) / 9.0; col += texture2D(tDiffuse, c + d * s).rgb; } col /= 10.0; }
        float r = length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.1); col *= 1.0 - smoothstep(0.5, 1.2, r) * 0.24;
        col = mix(col, uFC, uFlash); col += (hash(floor(vUv * uRes) + uSeed) - 0.5) * 0.02; gl_FragColor = vec4(col, 1.0); }` });
  composer.addPass(lens);

  // ---------- materials + builders ----------
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.82, metalness: o.m ?? 0, map: o.map || null, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.o ?? 1, side: o.side || THREE.FrontSide });
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.04) => { const m = new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
  const fx = (m) => { m.traverse((c) => { c.layers.set(1); c.castShadow = false; }); return m; };   // fx objects: drawn, never inked
  const textPlane = (tex, w, h, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.ei ?? 0.3, transparent: !!o.t, depthWrite: !o.t, side: o.side || THREE.FrontSide })); m.receiveShadow = !o.noShadow; m.castShadow = !!o.cast; return m; };
  const decal = (tex, w, h) => fx(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })));
  const tag = (txt, o = {}) => textPlane(U.label(txt, { w: o.cw || 768, h: o.ch || 220, font: o.font || '800 {}px JB', bg: o.bg || PAPER, fg: o.fg || INK, r: o.r ?? 60, fs: o.fs }), o.w || 1.2, (o.w || 1.2) * (o.ch || 220) / (o.cw || 768), { ei: 0.4 });
  const woodTex = (seed, base = WOOD, n = 512) => U.canvasTex(n, n, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = U.rng(seed);
    for (let y = 0; y < h; y += 64) { g.fillStyle = `rgba(80,45,20,${0.05 + r() * 0.06})`; g.fillRect(0, y + r() * 4, w, 64); g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(0, y, w, 2); }
    for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(90,50,20,${0.05 + r() * 0.09})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 10, w * 0.7, y + (r() - 0.5) * 10, w, y + (r() - 0.5) * 6); g.stroke(); } }, { repeat: [1, 1] });
  const SFX = [], sfx = (t, k, o = {}) => SFX.push({ t: +t.toFixed(3), k, i: o.i ?? 0 });
  const popS = (t, t0, d = 0.18, from = 1.9) => mix(from, 1, eOut(lin(t, t0, t0 + d)));   // arrival from oversize, no bounce

  // ---------- the desk + the three sheets ----------
  const deskT = woodTex(4); deskT.repeat.set(9, 6);
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 130), M(WOOD, { map: deskT, r: 0.72 })); desk.rotation.x = -Math.PI / 2; desk.position.set(0, 0, 6); desk.receiveShadow = true; scene.add(desk);
  const sheet = (k, pos, ry = 0) => { const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; scene.add(g); g.add(box(40.96, 0.03, 25.6, M('#f3f0e8'), 0, 0.015, 0, 0));
    const t = TX(k); const m = new THREE.Mesh(new THREE.PlaneGeometry(40.96, 25.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = Y0 + 0.001; m.receiveShadow = true; g.add(m); return g; };
  sheet('sheet1', new V3(0, 0, 0)); sheet('sheet2', S2.clone()); sheet('sheet3', new V3(-45.5, 0, -1.6), 0.035);
  const hemi = new THREE.HemisphereLight('#fff8ec', '#bba486', 0.95); scene.add(hemi);
  const SUN = new V3(-0.35, 1.0, 0.62).normalize();
  const sun = new THREE.DirectionalLight('#fff0dc', 1.65); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 150 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);

  // ---------- the blocks: every box of sheet 1 rises out of the drawing wearing its own crop ----------
  const BLK = {};
  const mkBlock = (key, rect, toP, hgt, t0) => { const [x0, y0, x1, y1] = rect, w = (x1 - x0) * 0.01, d = (y1 - y0) * 0.01, c = toP((x0 + x1) / 2, (y0 + y1) / 2);
    const tex = TX(key), top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.1 }), sd = M(SIDE, { r: 0.85 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), [sd, sd, top, sd, sd, sd]); m.castShadow = m.receiveShadow = true; m.position.y = hgt / 2;
    const g = new THREE.Group(); g.position.set(c.x, Y0, c.z); g.add(m); scene.add(g); return (BLK[key] = { g, m, w, d, h: hgt, c, t0, top: new V3(c.x, Y0 + hgt, c.z) }); };
  const POP = ['client', 'apigw', 'identity', 'llmgw', 'policy', 'quota', 'reject', 'sched', 'conc', 'polcfg', 'usage', 'router', 'provA', 'provB', 'self', 'resp', 'metering', 'observ'];
  POP.forEach((k, i) => mkBlock(k, BX.box[k], P1, k === 'client' ? 0.55 : 0.42, B.s_diagram - 0.03 + i * 0.062));
  ['gwA', 'gwB', 'gwC', 'gwN', 'store2'].forEach((k, i) => mkBlock(k, BX.box2[k], P2, k === 'store2' ? 0.5 : 0.36, B.race - 0.04 + [0, 0.05, 0.1, 0.15, 0.12][i]));
  const POP_T = POP.map((k) => BLK[k].t0);

  // ---------- the hero: the sheet's own illustrative request, as a card ----------
  const CW = 1.5, CH = 1.5, cardT = U.canvasTex(1024, 1024, null);
  const card = new THREE.Group(); scene.add(card);
  card.add(box(CW + 0.05, CH + 0.05, 0.03, M('#e7e1d3'), 0, 0, -0.018, 0.012));
  const cardFace = textPlane(cardT, CW, CH, { ei: 0.36, cast: true }); cardFace.position.z = 0.0; card.add(cardFace);
  const stampTex = (txt, col, sub) => U.canvasTex(800, 400, (g, w, h) => { g.translate(w / 2, h / 2); g.rotate(-0.1); g.strokeStyle = col; g.lineWidth = 22; U.rr(g, -372, -172, 744, 344, 42); g.stroke();
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; U.fit(g, txt, 650, sub ? 200 : 230, '900 {}px Archivo'); g.fillText(txt, 0, sub ? -34 : 8); if (sub) { U.fit(g, sub, 640, 62, '800 {}px Archivo'); g.fillText(sub, 0, 112); } });
  const st429 = decal(stampTex('429', RED, 'Too Many Requests'), 1.36, 0.68); st429.position.set(0, -0.02, 0.012); card.add(st429);
  const stAdm = decal(stampTex('ADMIT', GREEN), 1.2, 0.6); stAdm.position.set(0.05, 0.2, 0.012); card.add(stAdm);
  const scanBar = fx(new THREE.Mesh(new THREE.PlaneGeometry(CW * 1.04, 0.05), new THREE.MeshBasicMaterial({ color: '#7fb2ff', transparent: true, opacity: 0.9, toneMapped: false }))); scanBar.position.z = 0.014; card.add(scanBar);
  let cardKey = '';
  const drawCard = (s) => { const key = JSON.stringify(s); if (key === cardKey) return; cardKey = key; U.redraw(cardT, (g, w, h) => {
    g.fillStyle = PAPER; U.rr(g, 4, 4, w - 8, h - 8, 40); g.fill(); const r = U.rng(7); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(150,120,80,${0.02 + r() * 0.03})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.save(); U.rr(g, 4, 4, w - 8, h - 8, 40); g.clip(); g.fillStyle = '#e3eaf4'; g.fillRect(0, 0, w, 132); g.restore();
    g.strokeStyle = INK; g.lineWidth = 9; U.rr(g, 8, 8, w - 16, h - 16, 36); g.stroke(); g.beginPath(); g.moveTo(8, 132); g.lineTo(w - 8, 132); g.lineWidth = 4; g.stroke();
    g.textBaseline = 'middle'; g.fillStyle = BLUE; U.fit(g, 'POST /v1/chat/completions', w - 120, 68, '800 {}px JB'); g.fillText('POST /v1/chat/completions', 60, 72);
    const J = ['{ "model": "model-a",', '  "messages": [ … ],', '  "max_tokens": 1000,', '  "stream": true }'];
    J.forEach((ln, i) => { const y = 200 + i * 74; if (i === 2 && s.max) { g.fillStyle = 'rgba(207,138,46,0.3)'; U.rr(g, 74, y - 34, 690, 68, 12); g.fill(); } g.fillStyle = INK; g.font = '600 56px JB'; g.fillText(ln, 60, y); });
    g.fillStyle = 'rgba(43,42,40,0.6)'; g.font = '700 46px Kalam'; g.fillText('server-derived identity', 60, 504);
    if (s.key) { g.fillStyle = '#d5edd2'; U.rr(g, 640, 474, 330, 62, 31); g.fill(); g.fillStyle = GREEN; g.font = '800 40px JB'; g.fillText('API key ✓', 668, 506); }
    let x = 60; ['org_id', 'project_id', 'principal'].forEach((c, k) => { g.font = '800 44px JB'; const tw = g.measureText(c).width + 44; if (k < s.chips) { g.fillStyle = '#dbe6f4'; U.rr(g, x, 552, tw, 70, 35); g.fill(); g.fillStyle = BLUE; g.fillText(c, x + 22, 588); }
      else { g.strokeStyle = 'rgba(43,42,40,0.25)'; g.lineWidth = 3; g.setLineDash([10, 8]); U.rr(g, x, 552, tw, 70, 35); g.stroke(); g.setLineDash([]); } x += tw + 18; });
    g.strokeStyle = 'rgba(43,42,40,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 660); g.lineTo(w - 60, 660); g.stroke();
    const row = (lbl, val, y, col, big) => { g.fillStyle = col; g.font = `700 ${big ? 66 : 60}px Kalam`; g.fillText(lbl, 120, y); if (val) { g.font = `900 ${big ? 84 : 74}px JB`; g.textAlign = 'right'; g.fillText(val, 905, y + 2); g.textAlign = 'left'; } };
    if (s.est > 0) row('est. input', s.est.toLocaleString('en-US'), 730, INK); else { g.fillStyle = 'rgba(43,42,40,0.35)'; g.font = '700 60px Kalam'; g.fillText('tokens: ?', 120, 730); }
    if (s.max) row('+ max output', '1,000', 822, INK);
    if (s.res) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(520, 872); g.lineTo(915, 872); g.stroke(); row('= reserve', '3,000', 930, ORANGE, true); if (s.held) { g.fillStyle = GREEN; g.font = '900 70px Archivo'; g.fillText('✓', 925, 930); } }
  }); };

  // where the card waits (docks: just south of each box, so the box's drawing stays visible behind it)
  const HOOK = new V3(-12, 0, 17.6);
  const DK = { hook: new V3(HOOK.x, 1.375, HOOK.z + 0.03), client: P1(252, 760, 1.4), apigw: P1(733, 742, 0.95), identity: P1(1257, 780, 0.95), llmgw: P1(1800, 745, 0.95), quota: P1(3040, 780, 0.95),
    router: P1(3083, 1680, 0.95), provB: P1(2424, 1590, 0.95), resp: P1(1077, 1740, 0.95), home: P1(252, 1290, 1.4) };
  DK.hookIn = add(DK.hook, 1.3, 0, 0);
  const MV = [[0, B.h_fit - 0.06, 'hookIn', 'hook', 0], [B.s_request - 0.12, B.source_end + 0.05, 'hook', 'client', 3.4], [B.identity - 0.05, B.identity + 0.5, 'client', 'apigw', 0.5],
    [B.i_key - 0.55, B.i_key - 0.05, 'apigw', 'identity', 0.4], [B.estimate, B.e_llm + 0.45, 'identity', 'llmgw', 0.4], [B.limits, B.limits + 0.9, 'llmgw', 'quota', 0.8],
    [B.d_admit + 0.35, B.d_admit + 1.3, 'quota', 'router', 0.3], [B.sl_conc - 0.4, B.sl_conc + 0.4, 'router', 'provB', 0.4], [B.sl_stream + 0.35, B.reconcile - 0.05, 'provB', 'resp', 0.6], [B.thesis + 0.3, B.thesis + 1.4, 'resp', 'home', 1.4]];
  const cardPos = (t) => { let p = DK[MV[0][2]].clone(), moving = false;
    for (let i = 0; i < MV.length; i++) { const [a, b, f, to, ah] = MV[i]; if (t >= b) { p = DK[to].clone(); continue; } if (t > a) { const e = i === 0 ? eOut(lin(t, a, b)) : eIO(lin(t, a, b)); p = DK[f].clone().lerp(DK[to], e); p.y += Math.sin(Math.PI * e) * ah; moving = true; } break; }
    return { p, moving }; };
  const LEAN = 0.55;

  // ---------- 1 · hook: a "context window" frame the card fits into, then a 429 ----------
  const hook = new THREE.Group(); hook.position.copy(HOOK); scene.add(hook);
  const mFrame = M('#8a5a34', { map: woodTex(9, '#8a5a34', 256) });
  hook.add(box(2.8, 0.14, 0.9, mFrame, 0, 0.07, 0, 0.03));
  { const OW = 1.8, OH = 2.15, BW = 0.16; hook.add(box(OW + 2 * BW, BW, 0.18, mFrame, 0, 0.22, 0, 0.03), box(OW + 2 * BW, BW, 0.18, mFrame, 0, 0.3 + OH + BW / 2, 0, 0.03));
    for (const s of [-1, 1]) hook.add(box(BW, OH + 2 * BW, 0.18, mFrame, s * (OW / 2 + BW / 2), 0.14 + (OH + 2 * BW) / 2, 0, 0.03));
    const back = textPlane(U.canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#dfe9f3'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(47,93,158,0.16)'; g.lineWidth = 3; for (let y = 24; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }), OW, OH, { ei: 0.25 });
    back.position.set(0, 0.3 + OH / 2, -0.07); hook.add(back); }
  const ctxLab = tag('context window', { font: '700 {}px Kalam', fg: BLUE, w: 2.1, cw: 900, ch: 200 }); ctxLab.position.set(0, 2.86, 0.02); hook.add(ctxLab);
  const fits = tag('fits ✓', { font: '800 {}px Archivo', bg: '#d5edd2', fg: GREEN, w: 0.82, cw: 512, ch: 200 }); fits.position.set(0.66, 2.3, 0.2); hook.add(fits);
  const hookSpot = new THREE.SpotLight('#fff0d8', 34, 18, 0.5, 0.6, 1.4); hookSpot.position.set(HOOK.x + 2.2, 7.4, HOOK.z + 4.2); hookSpot.target.position.set(HOOK.x, 1.2, HOOK.z - 1.2); scene.add(hookSpot, hookSpot.target);
  // the boom gate behind it: "rate limit"
  const gate = new THREE.Group(); gate.position.set(HOOK.x, 0, HOOK.z - 4.6); scene.add(gate);
  gate.add(box(0.5, 0.12, 0.5, M('#55585c'), 1.5, 0.06, 0, 0.02), box(0.2, 1.95, 0.2, M('#55585c'), 1.5, 1.02, 0, 0.03));
  const armPivot = new THREE.Group(); armPivot.position.set(1.5, 1.88, 0.16); gate.add(armPivot);
  const stripeT = U.canvasTex(512, 32, (g, w, h) => { for (let x = 0; x < w; x += 64) { g.fillStyle = (x / 64) % 2 ? '#ffffff' : RED; g.fillRect(x, 0, 64, h); } });
  armPivot.add(box(3.0, 0.13, 0.09, M('#ffffff', { map: stripeT }), -1.5, 0, 0, 0.02));
  const rlSign = tag('rate limit', { font: '700 {}px Kalam', bg: RED, fg: '#ffffff', w: 1.9, cw: 700, ch: 230 }); rlSign.position.set(-1.55, -0.42, 0.06); armPivot.add(rlSign);
  const neqT = U.canvasTex(512, 512, (g, w, h) => { g.fillStyle = RED; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 470px Kalam'; g.fillText('≠', w / 2, h / 2 + 30); });
  const neqSign = decal(neqT, 1.6, 1.6); neqSign.position.set(HOOK.x - 0.1, 3.05, HOOK.z - 2.3); scene.add(neqSign);

  // ---------- 3 · identity: the key scan, three server-derived tags, the floor note peels up ----------
  const IDT = [B.i_org, B.i_project, B.i_principal];
  const idTags = ['org_id', 'project_id', 'principal'].map((s) => { const m = tag(s, { bg: '#dbe6f4', fg: BLUE, w: 1.1, cw: 640, ch: 190 }); scene.add(m); return m; });
  const chipLocal = [new V3(-0.48, -0.36, 0.02), new V3(-0.02, -0.36, 0.02), new V3(0.46, -0.36, 0.02)];
  const NOTE = P1(908, 1167, Y0 + 0.004);
  const notePatch = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 0.5), M('#fbfbf9', { r: 0.95 })); notePatch.rotation.x = -Math.PI / 2; notePatch.position.set(NOTE.x, Y0 + 0.003, NOTE.z); notePatch.receiveShadow = true; scene.add(notePatch);
  const strips = ['never1', 'never2'].map((k) => { const [x0, y0, x1, y1] = BX.box1x[k], w = (x1 - x0) * 0.01, h = (y1 - y0) * 0.01, c = P1((x0 + x1) / 2, (y0 + y1) / 2, Y0 + 0.006);
    const m = textPlane(TX(k), w, h, { ei: 0.32, side: THREE.DoubleSide, cast: true }); scene.add(m); return { m, c, w, h }; });
  const underline = fx(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.035), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false }))); scene.add(underline);

  // ---------- 5 · limits: sheet 2/3's Q1 columns, raised as three pop-up panels behind R6 ----------
  const PANX = [7.75, 10.05, 12.35], PANZ = -9.4;
  const panels = ['q1rpm', 'q1tpm', 'q1conc'].map((k, i) => { const im = IM[k], tex = U.canvasTex(im.width, im.height, (g) => g.drawImage(im, 0, 0)), w = 2.16, h = w * im.height / im.width;
    const piv = new THREE.Group(); piv.position.set(PANX[i], Y0, PANZ); scene.add(piv); const m = textPlane(tex, w, h, { ei: 0.32 }); m.position.y = 0.95 + h / 2; piv.add(m);
    piv.add(box(w + 0.08, h + 0.08, 0.05, M(SIDE), 0, 0.95 + h / 2, -0.04, 0.012)); for (const s of [-1, 1]) piv.add(box(0.05, 0.95, 0.05, M('#6a645a'), s * (w / 2 - 0.15), 0.475, -0.05, 0));
    return { piv, m, tex, im, w, h, n: -1 }; });
  const tallyAt = [B.l_10 + 0.42, B.l_10k + 0.42];
  const drawRPM = (n) => { const P = panels[0]; if (P.n === n) return; P.n = n; U.redraw(P.tex, (g) => { g.drawImage(P.im, 0, 0); g.strokeStyle = BLUE; g.lineWidth = 10; g.lineCap = 'round';
    for (let k = 0; k < n; k++) { const x = 612 + k * 44; g.beginPath(); g.moveTo(x, 196); g.lineTo(x - 6, 332); g.stroke(); } }); };
  const callCard = (txt, w) => { const m = tag(txt, { font: '800 {}px JB', bg: '#ffffff', fg: BLUE, w, cw: 720, ch: 440, r: 40 }); scene.add(m); return m; };
  const c10 = callCard('10 tokens', 0.62), c10k = callCard('10,000 tokens', 1.35);
  const one = [0, 1].map(() => { const m = tag('1', { font: '900 {}px Archivo', bg: '#dbe6f4', fg: BLUE, w: 0.3, cw: 220, ch: 220 }); scene.add(m); return m; });
  const neqPlate = textPlane(TX('q1neq'), 4.3, 4.3 * IM.q1neq.height / IM.q1neq.width, { ei: 0.32 }); scene.add(neqPlate);

  // ---------- 6 · the token bucket: glass on the drawn quota store (sheet 2/3 Q5's numbers) ----------
  const BK = P1(2807, 936, Y0);
  const bucket = new THREE.Group(); bucket.position.copy(BK); scene.add(bucket);
  const glass = fx(new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.88, 2.2, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#dcedf3', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }))); glass.position.y = 1.1; bucket.add(glass);
  for (const [a, w] of [[0.5, 0.16], [0.78, 0.06]]) { const hl = fx(new THREE.Mesh(new THREE.PlaneGeometry(w, 2.05), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, toneMapped: false, depthWrite: false }))); hl.position.set(Math.sin(a) * 1.0, 1.1, Math.cos(a) * 1.0); hl.rotation.y = a; bucket.add(hl); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.022, 8, 48), M('#8c949a', { m: 0.3, r: 0.4 })); rim.rotation.x = Math.PI / 2; rim.position.y = 2.2; bucket.add(rim);
  bucket.add(box(1.85, 0.06, 1.85, M('#d9d3c6'), 0, 0.03, 0, 0.02));
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 1, 40), M('#e2ae63', { r: 0.4, e: '#a8641c', ei: 0.18 })); bucket.add(liquid);
  bucket.add(box(0.26, 0.16, 0.2, M('#8a8f96', { m: 0.3, r: 0.4 }), 0.97, 0.3, 0, 0.03));
  const readT = U.canvasTex(1024, 560, null), readout = textPlane(readT, 2.2, 1.2, { ei: 0.4 }); scene.add(readout);
  let readKey = '';
  const drawRead = (v, pour) => { const key = v + '|' + pour; if (key === readKey) return; readKey = key; U.redraw(readT, (g, w, h) => { g.fillStyle = PAPER; U.rr(g, 6, 6, w - 12, h - 12, 44); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; U.rr(g, 10, 10, w - 20, h - 20, 40); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(43,42,40,0.7)'; g.font = '700 70px Kalam'; g.fillText('available', w / 2, 92);
    g.fillStyle = pour ? ORANGE : INK; g.font = '900 210px JB'; g.fillText(v.toLocaleString('en-US'), w / 2, 262); g.fillStyle = 'rgba(43,42,40,0.75)'; g.font = '700 56px Kalam'; g.fillText('capacity 10,000 · refill 2,000 / s', w / 2, 430); }); };
  const formula = textPlane(TX('q5formula'), 2.6, 2.6 * IM.q5formula.height / IM.q5formula.width, { ei: 0.32 }); formula.position.set(BK.x, 0.42, BK.z + 1.75); formula.rotation.x = -0.95; scene.add(formula);
  const mCoin = M('#e3ad3c', { m: 0.35, r: 0.35, e: '#8a5a10', ei: 0.25 });
  const coins = Array.from({ length: 14 }, () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 20), mCoin); c.castShadow = true; scene.add(c); return c; });
  const drops = Array.from({ length: 16 }, () => { const d = fx(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: '#f2c27a', toneMapped: false }))); scene.add(d); return d; });
  const bal = (t) => t < B.b_3000 ? 7000 : t < B.b_4000 ? mix(7000, 4000, eIO(lin(t, B.b_3000, B.b_4000))) : t < B.b_2000 ? 4000 : Math.min(10000, 4000 + 2000 * (t - B.b_2000));

  // ---------- 7 · the race, on sheet 2/3's own Q7 drawing ----------
  const GA = add(BLK.gwA.top, 0, 0, 0), GB = add(BLK.gwB.top, 0, 0, 0), ST2 = add(BLK.store2.top, 0, 0, 0);
  const bubA = tag('reads 3,000 ✓', { bg: '#ffffff', fg: BLUE, w: 1.55, cw: 700, ch: 170 }), bubB = tag('reads 3,000 ✓', { bg: '#ffffff', fg: BLUE, w: 1.55, cw: 700, ch: 170 }); scene.add(bubA, bubB);
  const ghost = (txt, bg, fg) => { const m = tag(txt, { bg, fg, w: 0.95, cw: 600, ch: 380, r: 36 }); scene.add(m); return m; };
  const gA = ghost('A +3,000', '#ffffff', BLUE), gB = ghost('B +3,000', '#ffffff', BLUE), gA2 = ghost('A +3,000', '#ffffff', GREEN), gB2 = ghost('B +3,000', '#fdebd3', ORANGE);
  const dispT = U.canvasTex(1024, 380, null), disp = textPlane(dispT, 2.3, 0.85, { ei: 0.42 }); scene.add(disp);
  let dispKey = '';
  const drawDisp = (txt, bg, fg) => { const key = txt + bg; if (key === dispKey) return; dispKey = key; U.redraw(dispT, (g, w, h) => { g.fillStyle = bg; U.rr(g, 6, 6, w - 12, h - 12, 40); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; U.rr(g, 10, 10, w - 20, h - 20, 36); g.stroke();
    g.fillStyle = 'rgba(43,42,40,0.7)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 60px Kalam'; g.fillText('quota store', w / 2, 80); g.fillStyle = fg; U.fit(g, txt, w - 90, 120, '900 {}px JB'); g.fillText(txt, w / 2, 230); }); };
  const clampRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.09, 12, 64), M(GREEN, { r: 0.5, e: GREEN, ei: 0.25 })); clampRing.rotation.x = Math.PI / 2; scene.add(clampRing);
  const clampLab = tag('atomic check + reserve', { bg: '#d5edd2', fg: GREEN, w: 2.5, cw: 1000, ch: 170 }); scene.add(clampLab);
  const waitLab = tag('wait', { font: '900 {}px Archivo', bg: '#fdebd3', fg: ORANGE, w: 0.8, cw: 400, ch: 200 }); scene.add(waitLab);

  // ---------- 8 · decision: ticks on R5's scope words, then queue or 429 ----------
  const tickT = U.canvasTex(256, 256, (g, w, h) => { g.strokeStyle = GREEN; g.lineWidth = 34; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(40, 140); g.lineTo(104, 204); g.lineTo(220, 56); g.stroke(); });
  const SCOPE = [[2150, 600], [2235, 600], [2330, 600], [2440, 600], [2150, 640], [2245, 640], [2365, 640]];
  const ticks = SCOPE.map(([x, y]) => { const m = decal(tickT, 0.36, 0.36); m.rotation.x = -Math.PI / 2; m.position.copy(P1(x, y, Y0 + 0.42 + 0.01)); scene.add(m); return m; });
  const gQ = ghost('queued', '#fdebd3', ORANGE), gR = ghost('next one', '#f6d6d3', RED);
  const rejLab = tag('429 · Retry-After: 20', { font: '800 {}px JB', bg: RED, fg: '#ffffff', w: 2.7, cw: 1000, ch: 170 }); scene.add(rejLab);

  // ---------- 9 · the concurrency rack: 20 slots on the drawn Concurrency Manager ----------
  const RACK = P1(2386, 912, Y0);
  const rack = new THREE.Group(); rack.position.copy(RACK); scene.add(rack);
  rack.add(box(2.3, 1.9, 0.12, M('#d9d3c6'), 0, 1.45, 0, 0.03)); for (const s of [-1, 1]) rack.add(box(0.07, 0.5, 0.07, M('#6a645a'), s * 1.0, 0.25, 0, 0));
  const mBusy = M('#6aa46a', { r: 0.6 }), mFree = M('#f1ede4', { r: 0.8 }), mOurs = M('#7fa6d8', { r: 0.5, e: BLUE, ei: 0.35 });
  const cells = Array.from({ length: 20 }, (_, i) => { const c = box(0.38, 0.32, 0.08, mBusy, -0.86 + (i % 5) * 0.43, 2.12 - Math.floor(i / 5) * 0.4, 0.08, 0.02); rack.add(c); return c; });
  const rackT = U.canvasTex(800, 220, null), rackLab = textPlane(rackT, 1.9, 0.52, { ei: 0.4 }); rackLab.position.set(0, 2.78, 0.06); rack.add(rackLab);
  let rackKey = '';
  const drawRack = (n) => { if (rackKey === n) return; rackKey = n; U.redraw(rackT, (g, w, h) => { g.fillStyle = PAPER; U.rr(g, 6, 6, w - 12, h - 12, 40); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; U.rr(g, 9, 9, w - 18, h - 18, 36); g.stroke();
    g.fillStyle = n >= 20 ? GREEN : INK; g.textAlign = 'center'; g.textBaseline = 'middle'; U.fit(g, `${n} / 20 busy`, w - 80, 120, '900 {}px JB'); g.fillText(`${n} / 20 busy`, w / 2, h / 2 + 4); }); };
  const chip = box(0.3, 0.24, 0.05, mOurs, 0, 0, 0, 0.02); scene.add(chip);
  const STREAM = [P1(2424, 1560, 1.0), P1(2050, 1515, 0.75), P1(1700, 1505, 0.75), P1(1400, 1600, 0.75), P1(1077, 1700, 0.95)];
  const streamCurve = new THREE.CatmullRomCurve3(STREAM);
  const dots = Array.from({ length: 40 }, () => { const d = fx(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#86b8ff', toneMapped: false }))); scene.add(d); return d; });

  // ---------- 10 · reconcile: reserved vs actual, over R9 ----------
  const RPAN = P1(1077, 1268, Y0);
  const rpPiv = new THREE.Group(); rpPiv.position.copy(RPAN); scene.add(rpPiv);
  const rpT = U.canvasTex(1024, 1024, null), rp = textPlane(rpT, 2.6, 2.6, { ei: 0.36 }); rp.position.y = 0.9 + 1.3; rpPiv.add(rp);
  rpPiv.add(box(2.68, 2.68, 0.05, M(SIDE), 0, 2.2, -0.04, 0.012)); for (const s of [-1, 1]) rpPiv.add(box(0.05, 0.9, 0.05, M('#6a645a'), s * 1.1, 0.45, -0.05, 0));
  let rpKey = '';
  const drawRP = (a, b, c, d, e) => { const key = [a, b, c, d, e].map((x) => x.toFixed(2)).join('|'); if (key === rpKey) return; rpKey = key; U.redraw(rpT, (g, w, h) => {
    g.fillStyle = PAPER; U.rr(g, 4, 4, w - 8, h - 8, 40); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; U.rr(g, 8, 8, w - 16, h - 16, 36); g.stroke(); g.textBaseline = 'middle';
    g.fillStyle = INK; g.font = '700 72px Kalam'; g.fillText('reserved vs actual', 60, 90);
    const X0 = 60, X1 = 964, L = X1 - X0; g.fillStyle = 'rgba(43,42,40,0.7)'; g.font = '700 58px Kalam'; g.fillText('reserved', X0, 200);
    g.fillStyle = '#f8e1c2'; g.fillRect(X0, 240, L, 96); g.strokeStyle = ORANGE; g.lineWidth = 7; g.strokeRect(X0, 240, L, 96); g.fillStyle = ORANGE; g.font = '900 64px JB'; g.textAlign = 'right'; g.fillText('3,000', X1 - 24, 290); g.textAlign = 'left';
    g.fillStyle = 'rgba(43,42,40,0.7)'; g.font = '700 58px Kalam'; g.fillText('actual', X0, 420);
    const xi = X0 + L * 2 / 3 * a; g.fillStyle = '#dbe6f4'; g.fillRect(X0, 460, xi - X0, 96); g.strokeStyle = BLUE; g.lineWidth = 6; if (a > 0) g.strokeRect(X0, 460, xi - X0, 96);
    if (a > 0.6) { g.fillStyle = BLUE; g.font = '800 50px JB'; g.fillText('input 2,000', X0 + 22, 510); }
    const xo = xi + L * 0.2 * b; if (b > 0) { g.fillStyle = '#f8e1c2'; g.fillRect(xi, 460, xo - xi, 96); g.strokeStyle = ORANGE; g.strokeRect(xi, 460, xo - xi, 96); } if (b > 0.6) { g.fillStyle = ORANGE; g.font = '800 44px JB'; g.fillText('600', xi + 14, 510); }
    if (c > 0) { g.globalAlpha = c; g.setLineDash([18, 12]); g.strokeStyle = GREEN; g.lineWidth = 6; g.strokeRect(X0 + L * 13 / 15, 460, L * 2 / 15, 96); g.setLineDash([]); g.globalAlpha = 1; }
    if (d > 0) { g.globalAlpha = d; g.fillStyle = GREEN; g.font = '700 70px Kalam'; g.fillText('release 400 unused', X0, 660); g.globalAlpha = 1; }
    if (e > 0) { g.globalAlpha = e; g.fillStyle = INK; g.font = '700 58px Kalam'; g.fillText('final', X0, 820); g.font = '900 120px JB'; g.fillText('2,600', X0 + 190, 830); g.fillStyle = GREEN; g.font = '900 66px Archivo'; g.fillText('✓', X0 + 590, 830); g.globalAlpha = 1; }
  }); };
  const back4 = Array.from({ length: 4 }, () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 20), mCoin); c.castShadow = true; scene.add(c); return c; });
  const plus400 = tag('+400', { font: '900 {}px Archivo', bg: '#d5edd2', fg: GREEN, w: 1.6, cw: 600, ch: 260 }); scene.add(plus400);
  const Q6 = P1(3040, 560, Y0 + 0.42);

  // ---------- 11 · thesis: the route, four stamps (god's-eye; screen-up is world -x) ----------
  const ROUTE = [[252, 1000], [252, 700], [733, 545], [1257, 560], [1800, 554], [2363, 560], [3040, 563], [3075, 950], [3083, 1442], [2424, 1413], [1077, 1465], [252, 1400]].map(([x, y]) => P1(x, y, 0.62));
  const routeCurve = new THREE.CatmullRomCurve3(ROUTE, false, 'catmullrom', 0.2), routeGeo = new THREE.TubeGeometry(routeCurve, 600, 0.13, 8, false);
  const route = fx(new THREE.Mesh(routeGeo, new THREE.MeshBasicMaterial({ color: '#4f86d6', toneMapped: false }))); scene.add(route);
  const ROUTE_N = routeGeo.index.count;
  const stampN = (n, word, col) => U.canvasTex(1024, 420, (g, w, h) => { g.fillStyle = 'rgba(251,250,246,0.94)'; U.rr(g, 8, 8, w - 16, h - 16, 60); g.fill(); g.strokeStyle = col; g.lineWidth = 18; U.rr(g, 12, 12, w - 24, h - 24, 56); g.stroke();
    g.beginPath(); g.arc(200, h / 2, 140, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.fillStyle = '#fff'; g.font = '900 210px Archivo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 200, h / 2 + 12);
    g.fillStyle = col; g.textAlign = 'left'; U.fit(g, word, w - 420, 150, '900 {}px Archivo'); g.fillText(word, 380, h / 2 + 8); });
  const STAMPS = [[1, 'estimate', BLUE, P1(1800, 700, 1.3), B.th_est], [2, 'reserve', ORANGE, P1(2560, 1150, 2.6), B.th_res], [3, 'admit', GREEN, P1(3000, 640, 1.35), B.th_adm], [4, 'reconcile', INK, P1(1300, 1470, 1.3), B.th_rec]];
  const stamps = STAMPS.map(([n, wd, col, p, t0]) => { const m = decal(stampN(n, wd, col), 7.6, 3.1); m.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ'); m.position.copy(p); scene.add(m); return { m, t0 }; });

  // ---------- 12 · CTA board on the desk, beside the hook frame ----------
  const BW2 = 2.2, BH2 = BW2 * 1290 / 1080;
  const ctaT = U.canvasTex(1080, 1290, (q, w, h) => { q.fillStyle = PAPER; U.rr(q, 6, 6, w - 12, h - 12, 48); q.fill(); q.strokeStyle = INK; q.lineWidth = 12; U.rr(q, 10, 10, w - 20, h - 20, 44); q.stroke();
    q.drawImage(logo, 420, 30, 240, 240); q.fillStyle = INK; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '700 78px Kalam'; q.fillText('3 diagrams ka link', w / 2, 320);
    ['sheet1', 'sheet2', 'sheet3'].forEach((k, i) => { const x = 50 + i * 335, y = 380; q.save(); q.translate(x + 150, y + 95); q.rotate((i - 1) * 0.05); q.drawImage(IM[k], -150, -94, 300, 188); q.strokeStyle = INK; q.lineWidth = 6; q.strokeRect(-150, -94, 300, 188); q.restore(); });
    q.fillStyle = INK; q.font = '700 64px Kalam'; q.fillText('DM mein aa jayega', w / 2, 822); q.fillStyle = 'rgba(43,42,40,0.65)'; U.fit(q, 'x.com/ConsciousRide/status/2129593479244460303', w - 120, 34, '700 {}px JB'); q.fillText('x.com/ConsciousRide/status/2129593479244460303', w / 2, 1222); });
  const cta = new THREE.Group(); cta.position.set(HOOK.x + 3.3, 1.95, HOOK.z + 0.8); cta.rotation.y = -0.12; scene.add(cta);
  const ctaBoard = textPlane(ctaT, BW2, BH2, { ei: 0.45 }); cta.add(ctaBoard); cta.add(box(BW2 + 0.12, BH2 + 0.12, 0.08, mFrame, 0, 0, -0.06, 0.03));
  for (const s of [-1, 1]) cta.add(box(0.07, 2.0, 0.07, mFrame, s * 0.85, -1.0 - BH2 / 2 + 0.95, -0.12, 0));
  const pillT = U.canvasTex(1000, 170, (q, w, h) => { q.fillStyle = TERRA; U.rr(q, 4, 4, w - 8, h - 8, 80); q.fill(); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; U.fit(q, 'COMMENT "LIMIT"', w - 120, 108, 'italic 900 {}px Archivo'); q.fillText('COMMENT "LIMIT"', w / 2, h / 2 + 6); });
  const bx = (px) => (px - 540) / 1080 * BW2, by = (py) => (645 - py) / 1290 * BH2;
  const pill = textPlane(pillT, 1000 / 1080 * BW2, 170 / 1290 * BH2, { ei: 0.5 }); pill.position.set(0, by(690), 0.05); cta.add(pill);
  const btnTex = (lbl, icon, bg, fg = INK) => U.canvasTex(640, 190, (q, w, h) => { q.fillStyle = bg; U.rr(q, 6, 6, w - 12, h - 12, 90); q.fill(); q.strokeStyle = INK; q.lineWidth = 9; U.rr(q, 9, 9, w - 18, h - 18, 86); q.stroke(); q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle'; U.fit(q, `${icon} ${lbl}`, w - 100, 88, '900 {}px Archivo'); q.fillText(`${icon} ${lbl}`, w / 2, h / 2 + 4); });
  const BWW = 450 / 1080 * BW2, BHH = 128 / 1290 * BH2;
  const BTN = [['FOLLOW', '＋', 'FOLLOWING', '✓', 295, 950], ['LIKE', '♥', 'LIKED', '♥', 785, 950], ['SHARE', '➤', 'SHARED', '✓', 295, 1098], ['SAVE', '⬇', 'SAVED', '✓', 785, 1098]];
  const buttons = BTN.map(([a, ia, b2, ib, x, y], k) => { const idle = btnTex(a, ia, '#ffffff'), done = btnTex(b2, ib, k === 1 ? '#ff3b5c' : '#d5edd2', k === 1 ? '#fff' : INK);
    const face = new THREE.MeshBasicMaterial({ map: idle, toneMapped: false }), side = M('#d8d0c2'), m = new THREE.Mesh(new THREE.BoxGeometry(BWW, BHH, 0.06), [side, side, side, side, face, M('#333')]);
    const g = new THREE.Group(); g.position.set(bx(x), by(y), 0.06); g.add(m); cta.add(g); return { g, face, idle, done }; });
  const arrow = new THREE.Shape(); [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.48], [0.23, -0.45], [0.16, -0.31], [0.29, -0.31]].forEach(([x, y], k) => (k ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  const cursor = new THREE.Group(); cta.add(cursor); { const cO = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: INK })); cO.position.set(-0.025, 0.03, 0); cO.scale.setScalar(1.18); cursor.add(cO); const cI = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#fff' })); cI.position.z = 0.002; cursor.add(cI); } cursor.scale.setScalar(0.45);

  // ---------- captions + credits (DOM) ----------
  const capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.095)}px;text-align:center;pointer-events:none;font-family:Archivo,sans-serif;font-weight:800;font-size:${Math.round(H * 0.037)}px;line-height:1.5;color:#fff`;
  stage.appendChild(capBox); let capKey = '';
  const captions = (t) => { let ch = null, cid = '';
    for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
    if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
    if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 0.06em;padding:0.03em 0.2em;border-radius:0.28em;background:rgba(43,42,40,0.92)">${w.w}</span>`).join(' '); capKey = cid; }
    [...capBox.children].forEach((sp, k) => { const w = ch[k], u = eOut(lin(t, w.t0 - 0.03, w.t0 + 0.09)); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
      sp.style.transform = `translateY(${((1 - u) * H * 0.01).toFixed(1)}px) scale(${mix(1.14, 1, u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
      sp.style.color = on ? '#fff' : w.key ? '#ffd58a' : '#fff'; sp.style.background = on ? BLUE : 'rgba(43,42,40,0.92)'; }); };
  const credBox = document.createElement('div'); credBox.style.cssText = `position:absolute;left:${Math.round(W * 0.05)}px;top:${Math.round(H * 0.752)}px;max-width:${Math.round(W * 0.72)}px;pointer-events:none;font-family:Archivo,sans-serif;font-weight:600;font-size:${Math.round(H * 0.0132)}px;line-height:1.35;color:#2b2a28;background:rgba(246,240,228,0.82);padding:0.28em 0.6em;border-radius:0.5em`; stage.appendChild(credBox);
  const CRED = 'diagram: Akshay Shinde (@ConsciousRide), "LLM Rate Limiting - System Design Architecture", X, 6 Dec 2026';
  const CREDS = [[B.h_429, B.turn_end + 0.2, '429 = "Too Many Requests" (RFC 6585, section 4)'], [B.source, B.race - 0.04, CRED + ' · sheet 1/3 · illustrative, not any provider\'s internals'],
    [B.limits + 0.6, B.bucket_end + 0.2, CRED + ' · sheet 2/3, Q1 + Q5 · all numbers illustrative'], [B.race - 0.04, B.race_end + 0.2, 'sheet 2/3, Q7 "Distributed quota accounting" · Akshay Shinde (@ConsciousRide) · illustrative'],
    [B.decision - 0.04, B.thesis, CRED + ' · sheets 1/3 + 2/3 · all numbers illustrative']];
  let credKey = ''; const credits = (t) => { let c = null; for (const x of CREDS) if (t >= x[0] && t < x[1]) c = x; const k = c ? c[2] : ''; if (k !== credKey) { credBox.textContent = k; credBox.style.display = k ? 'block' : 'none'; credKey = k; } };

  // ---------- the sound events (the score reads these: scripts/audio/score_limit.py) ----------
  const COIN_T = coins.map((_, k) => B.b_3000 + 0.05 + k * (B.b_4000 - B.b_3000 - 0.45) / 13);
  sfx(0, 'slide'); sfx(B.h_fit - 0.06, 'fit'); sfx(B.h_fit + 0.05, 'pop'); sfx(B.h_429, 'stamp429'); sfx(B.t_rate - 0.08, 'gate'); sfx(B.t_alag, 'draw');
  POP_T.forEach((t, i) => sfx(t, 'pop', { i })); sfx(B.s_request - 0.1, 'whoosh'); sfx(B.source_end, 'land');
  sfx(B.identity, 'slide'); sfx(B.i_key - 0.7, 'slide'); sfx(B.i_key, 'scan'); IDT.forEach((t, i) => { sfx(t, 'chip', { i }); sfx(t + 0.5, 'tick', { i }); }); sfx(B.i_client - 0.1, 'peel'); sfx(B.i_bharosa, 'draw');
  sfx(B.estimate, 'slide'); sfx(B.e_input, 'count'); sfx(B.e_max, 'pen'); sfx(B.e_3000, 'stamp');
  sfx(B.limits + 0.05, 'whoosh'); [B.l_rpm, B.l_tpm, B.l_conc].forEach((t, i) => sfx(t - 0.3, 'panel', { i })); sfx(B.l_conc + 0.55, 'draw'); tallyAt.forEach((t, i) => { sfx(t - 0.5, 'whoosh', { i }); sfx(t, 'tally', { i }); }); sfx(B.l_ek, 'pop', { i: 3 });
  sfx(B.bucket + 0.1, 'whoosh'); sfx(B.b_token - 0.25, 'rise'); sfx(B.b_3000, 'pour'); COIN_T.forEach((t, i) => sfx(t + 0.5, 'coin', { i })); sfx(B.b_2000 - 0.05, 'drip');
  sfx(B.race - 0.04, 'whip'); sfx(B.r_dekha - 0.15, 'ding', { i: 0 }); sfx(B.r_dekha, 'ding', { i: 1 }); sfx(B.r_admit, 'whoosh'); sfx(B.r_admit + 0.45, 'thud'); sfx(B.r_6000, 'alarm'); sfx(B.r_isliye, 'clamp'); sfx(B.r_isliye + 0.95, 'ding', { i: 2 }); sfx(B.r_atomic, 'buzz');
  sfx(B.decision - 0.04, 'whip'); SCOPE.forEach((_, i) => sfx(B.d_scopes + i * 0.07, 'tick', { i })); sfx(B.d_admit, 'stamp'); sfx(B.d_admit + 0.35, 'slide'); sfx(B.d_queue, 'queue'); sfx(B.d_429, 'buzz'); sfx(B.d_retry, 'pop', { i: 2 });
  sfx(B.slot - 0.1, 'panel'); sfx(B.sl_20th - 0.05, 'slot'); sfx(B.sl_conc, 'whoosh'); sfx(B.sl_stream, 'stream');
  sfx(B.reconcile - 0.2, 'panel'); sfx(B.c_input, 'count'); sfx(B.c_output, 'count'); sfx(B.c_400, 'coin', { i: 20 }); sfx(B.c_quota + 0.3, 'pop', { i: 4 });
  sfx(B.reconcile_end, 'rise'); STAMPS.forEach((s, i) => sfx(s[4], 'stampN', { i })); sfx(B.cta - 0.08, 'whip'); sfx(B.c_comment - 0.05, 'pop', { i: 5 }); B.presses.forEach((t, i) => sfx(t + 0.06, 'click', { i }));

  // ---------- camera: keys are functions of t ----------
  const onPlane = (m, u = 0, v = 0) => { m.updateWorldMatrix(true, false); const g = m.geometry.parameters; const p = new V3(u * g.width, v * g.height, 0).applyMatrix4(m.matrixWorld); return [p, new V3(0, 0, 1).transformDirection(m.matrixWorld)]; };
  const frame = (p, n, h, o = {}) => { const d = h / 2 / VF, dir = n.clone().normalize(); return { p: p.clone().add(dir.multiplyScalar(d)), l: p.clone(), up: o.up || UP, fov: 50 }; };
  const look = (c, n, h, o) => () => frame(typeof c === 'function' ? c() : c instanceof V3 ? c : new V3(...c), new V3(...n), h, o);
  const onP = (mesh, u, v, h) => () => { const [p, n] = onPlane(mesh, u, v); return frame(p, n, h); };
  const fixed = (p, l, up, fov = 50) => () => ({ p: p instanceof V3 ? p : new V3(...p), l: l instanceof V3 ? l : new V3(...l), up: up ? new V3(...up) : UP, fov });
  const cardF = (u, v, h) => onP(cardFace, u, v, h);
  const J = 0.001, NT = add(NOTE, 0, 1.05, 0.45), RPC = add(RPAN, 0, 2.1, 0), GODC = new V3(0.9, 0, -1.6), GOD = (hh) => fixed(new V3(GODC.x, hh / 2 / VF, GODC.z + 0.01), GODC, [-1, 0, 0]);
  const RACEC = new V3(29.4, 0.6, 11.5);
  const dockCam = (k, h, dz = -0.8) => look(add(DK[k], 0, -0.25, dz), [0.1, 0.9, 1], h);
  const KEYS = [
    [0, look([HOOK.x, 1.65, HOOK.z], [0.16, 0.12, 1], 4.9)], [B.h_429 - 0.05, look([HOOK.x, 1.62, HOOK.z], [0.1, 0.1, 1], 4.4)], [B.hook_end + 0.05, look([HOOK.x, 1.6, HOOK.z], [0.05, 0.07, 1], 3.9)],
    [B.turn + 0.15, look([HOOK.x, 1.6, HOOK.z], [0.05, 0.07, 1], 3.95)], [B.t_rate + 0.3, look([HOOK.x + 0.1, 1.75, HOOK.z - 2.3], [0.18, 0.6, 1], 8.2)], [B.turn_end + 0.15, look([HOOK.x + 0.1, 1.75, HOOK.z - 2.4], [0.22, 0.63, 1], 7.9)],
    [B.s_diagram - 0.05, fixed([-9.5, 17.5, 21.5], [-8.5, 0, 0.5], null, 52)], [B.s_request - 0.05, fixed([-11.0, 15.5, 18.5], [-11.5, 0, -1.0], null, 52)],
    [B.source_end + 0.12, look(add(DK.client, 0.7, -0.3, -0.9), [0.3, 0.9, 1], 5.6)],
    [B.identity + 0.1, look(add(mid(DK.client, DK.apigw), 0, -0.25, -0.8), [0.2, 0.9, 1], 5.8)], [B.identity + 0.5, dockCam('apigw', 4.6)], [B.i_key + 0.02, dockCam('identity', 4.5)],
    [B.i_org - 0.15, look(P1(1257, 690, 0.95), [0.05, 0.6, 1], 4.7)], [B.i_principal + 0.35, look(P1(1257, 695, 0.95), [0.05, 0.6, 1], 4.45)],
    [B.i_client - 0.05, look(NT, [0, 0.42, 1], 3.7)], [B.identity_end + 0.05, look(NT, [0, 0.4, 1], 3.5)],
    [B.estimate + 0.2, look(add(mid(DK.identity, DK.llmgw), 0, -0.25, -0.8), [0.1, 0.9, 1], 4.9)], [B.e_llm + 0.5, dockCam('llmgw', 4.4)],
    [B.e_input - 0.2, cardF(0, -0.1, 2.6)], [B.e_max + 0.1, cardF(0, -0.12, 2.5)], [B.e_3000 - 0.05, cardF(0.02, -0.26, 2.1)], [B.estimate_end + 0.1, cardF(0.02, -0.27, 2.0)],
    [B.limits + 0.05, cardF(0.02, -0.27, 2.05)], [B.limits + 0.8, look([10.05, 2.3, PANZ], [0.0, 0.3, 1], 11.5)],
    [B.l_rpm + 0.05, look([PANX[0], 1.85, PANZ], [0.0, 0.22, 1], 4.4)], [B.l_tpm + 0.05, look([PANX[1], 1.85, PANZ], [0.0, 0.22, 1], 4.4)], [B.l_conc + 0.05, look([PANX[2], 1.85, PANZ], [0.0, 0.22, 1], 4.4)],
    [B.l_conc + 0.7, look([10.05, 2.5, PANZ], [0.0, 0.3, 1], 10.8)], [B.l_10 - 0.25, look([PANX[0] + 0.4, 2.25, PANZ], [0.05, 0.25, 1], 4.6)], [B.limits_end + 0.05, look([PANX[0] + 0.3, 2.35, PANZ], [0.05, 0.25, 1], 4.2)],
    [B.bucket + 0.05, look([PANX[0] + 0.3, 2.35, PANZ], [0.05, 0.25, 1], 4.15)], [B.b_token - 0.03, look([PANX[0] + 0.3, 2.35, PANZ], [0.05, 0.25, 1], 4.1)],
    [B.b_token - 0.03 + J, look(add(BK, 0.25, 1.75, 0), [0.2, 0.36, 1], 6.4)], [B.b_token + 0.6, look(add(BK, 0.25, 1.75, 0), [0.2, 0.36, 1], 6.0)],   // hard cut on "token": the old fly passed through the readout
    [B.b_3000 - 0.1, look(add(BK, 0.8, 1.65, -0.5), [0.26, 0.42, 1], 6.6)], [B.b_4000 + 0.2, look(add(BK, 0.6, 1.7, -0.3), [0.24, 0.4, 1], 6.3)], [B.b_2000 - 0.1, look(add(BK, 0.25, 1.8, 0), [0.2, 0.36, 1], 5.9)],
    [B.race - 0.04, look(add(BK, 0.25, 1.8, 0), [0.2, 0.36, 1], 5.85)],
    [B.race - 0.04 + J, look(add(mid(GA, GB), 0.35, 0.25, 0.5), [0.04, 0.95, 1], 6.5)], [B.r_admit - 0.1, look(add(mid(GA, GB), 0.45, 0.25, 0.5), [0.04, 0.95, 1], 6.2)],
    [B.r_admit + 0.5, look(add(ST2, -0.55, 0.3, 0.35), [0.04, 0.95, 1], 5.6)], [B.r_isliye - 0.15, look(add(ST2, -0.6, 0.3, 0.35), [0.04, 0.95, 1], 5.5)], [B.r_isliye + 0.35, look(add(ST2, -0.45, 0.3, 0.6), [0.04, 1.0, 1], 7.4)], [B.race_end + 0.05, look(add(ST2, -0.5, 0.3, 0.6), [0.04, 1.0, 1], 7.2)],
    [B.decision - 0.04, look(add(ST2, -0.5, 0.3, 0.6), [0.04, 1.0, 1], 7.2)],
    [B.decision - 0.04 + J, look(P1(2300, 640, 0.45), [0.06, 1.0, 0.6], 5.4)], [B.d_scopes + 0.6, look(P1(2300, 645, 0.45), [0.06, 1.0, 0.6], 5.2)],
    [B.d_admit - 0.05, dockCam('quota', 4.7)], [B.d_admit + 0.4, dockCam('quota', 4.6)],
    [B.d_queue - 0.15, look(P1(3760, 1010, 0.4), [-0.1, 0.95, 0.8], 8.6)], [B.d_429 - 0.1, look(P1(3760, 700, 0.4), [-0.1, 0.95, 0.8], 8.4)], [B.decision_end + 0.15, look(P1(3760, 690, 0.4), [-0.1, 0.95, 0.8], 8.1)],
    [B.slot + 0.15, look(add(RACK, 0, 1.45, 0.5), [0.06, 0.42, 1], 5.6)], [B.sl_20th + 0.3, look(add(RACK, 0, 1.45, 0.5), [0.06, 0.4, 1], 5.2)],
    [B.sl_conc + 0.45, dockCam('provB', 4.6)], [B.sl_stream + 0.15, look(P1(1850, 1560, 0.6), [0.0, 1.0, 0.75], 9.6)], [B.slot_end + 0.2, look(P1(1500, 1580, 0.6), [0.0, 1.0, 0.75], 9.2)],
    [B.reconcile - 0.05, look(RPC, [0.0, 0.3, 1], 5.0)], [B.c_400 + 0.1, look(RPC, [0.0, 0.3, 1], 4.8)], [B.reconcile_end + 0.05, look(add(RPC, 0, 0.1, 0), [0.0, 0.36, 1], 5.1)],
    [B.thesis + 0.95, GOD(33)], [B.thesis_end + 0.12, GOD(31.8)],
    [B.cta - 0.08, GOD(31.7)], [B.cta - 0.08 + J, onP(ctaBoard, 0, 0.04, 3.95)], [B.c_comment - 0.1, onP(ctaBoard, 0, 0.03, 3.8)], [DUR + 1, onP(ctaBoard, 0, 0.03, 3.7)],
  ].map(([t, f]) => ({ t, f }));
  KEYS.forEach((k, i) => { if (i && k.t < KEYS[i - 1].t) console.error('camera key out of order', i, KEYS[i - 1].t, k.t); });
  KEYS.sort((a, b) => a.t - b.t);
  const CUTS = [B.b_token - 0.03, B.race - 0.04, B.decision - 0.04, B.cta - 0.08];
  window.EVENTS = { cuts: CUTS, sfx: SFX, beats: B };
  const camAt = (t) => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++; const a = KEYS[i], b = KEYS[i + 1], A = a.f(t), Bk = b.f(t), u = b.t - a.t < 0.01 ? 1 : eIO(lin(t, a.t, b.t));
    return { p: A.p.clone().lerp(Bk.p, u), l: A.l.clone().lerp(Bk.l, u), up: A.up.clone().lerp(Bk.up, u).normalize(), fov: mix(A.fov, Bk.fov, u) }; };

  // ---------- seek ----------
  const shake = (t, a, d, amp) => { const u = lin(t, a, a + d); if (u <= 0 || u >= 1) return new V3(); const k = (1 - u) ** 2 * amp; return new V3(Math.sin(t * 91) * k, Math.sin(t * 77 + 1) * k, Math.cos(t * 83) * k); };
  const bill = (m) => m.quaternion.copy(camera.quaternion);
  const show = (m, on, s = 1) => { m.visible = on; if (on) m.scale.setScalar(s); };
  const arc = (a, b, u, hgt) => { const p = a.clone().lerp(b, u); p.y += Math.sin(Math.PI * u) * hgt; return p; };
  const tq = new THREE.Quaternion(), qUp = new THREE.Quaternion(), qLean = new THREE.Quaternion().setFromEuler(new THREE.Euler(-LEAN, 0, 0));
  window.seek = async (t) => {
    t = clamp(t, 0, DUR);
    // blocks
    for (const b of Object.values(BLK)) { const u = eOut(lin(t, b.t0, b.t0 + 0.34)); b.g.visible = u > 0.002; b.g.scale.set(1, Math.max(u, 0.002), 1); }
    // the card
    { const { p, moving } = cardPos(t); if (!moving) p.y += 0.035 * Math.sin(t * 1.7); p.add(shake(t, B.h_429, 0.4, 0.06)); card.position.copy(p);
      const lu = eIO(lin(t, B.s_request - 0.12, B.source_end + 0.05)); card.quaternion.copy(qUp).slerp(qLean, lu); card.updateMatrixWorld(true);
      drawCard({ key: t >= B.i_key + 0.3, chips: IDT.filter((x) => t >= x + 0.55).length, est: t < B.e_input ? 0 : Math.round(2000 * eOut(lin(t, B.e_input, B.e_max - 0.15)) / 50) * 50,
        max: t >= B.e_max, res: t >= B.e_3000, held: t >= B.b_4000 });
      const s4 = t >= B.h_429 && t < B.s_request - 0.1; show(st429, s4, popS(t, B.h_429, 0.14, 3.2)); show(stAdm, t >= B.d_admit, popS(t, B.d_admit, 0.14, 3.0));
      const sc = lin(t, B.i_key, B.i_key + 0.5); scanBar.visible = sc > 0 && sc < 1; scanBar.position.y = mix(CH / 2, -CH / 2, sc); }
    // camera (before anything that faces it)
    const C = camAt(t), cp = C.p.clone().add(shake(t, B.h_429, 0.35, 0.04)).add(shake(t, B.s_diagram, 0.5, 0.05)).add(shake(t, B.r_isliye + 0.05, 0.3, 0.04)).add(shake(t, B.d_admit, 0.25, 0.02));
    cp.y += 0.008 * Math.sin(t * 0.9) + 0.006 * Math.sin(t * 1.7); cp.x += 0.006 * Math.sin(t * 0.7 + 1); camera.position.copy(cp); camera.up.copy(C.up); camera.lookAt(C.l); if (camera.fov !== C.fov) { camera.fov = C.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld(true);
    sun.target.position.copy(C.l).setY(0); sun.position.copy(sun.target.position).add(SUN.clone().multiplyScalar(60));
    // 1 · hook
    show(fits, t >= B.h_fit - 0.04 && t < B.source, popS(t, B.h_fit - 0.04, 0.16, 2.2));
    hookSpot.intensity = 34 * (1 - lin(t, B.source, B.s_diagram));
    { const d = lin(t, B.t_rate - 0.3, B.t_rate - 0.06), bo = t > B.t_rate - 0.06 ? 0.08 * Math.sin((t - B.t_rate + 0.06) * 22) * Math.exp(-(t - B.t_rate + 0.06) * 6) : 0; armPivot.rotation.z = -Math.PI / 2 * (1 - eIn(d)) + bo; gate.visible = t > B.turn - 0.2; }
    show(neqSign, t >= B.t_alag - 0.04 && t < B.s_request, popS(t, B.t_alag - 0.04, 0.18, 2.4)); if (neqSign.visible) bill(neqSign);
    // 3 · identity tags fly into the card's chip row
    idTags.forEach((m, k) => { const t0 = IDT[k], a = P1(1257 + (k - 1) * 112, 560, 0), from = new V3(BLK.identity.c.x + (k - 1) * 1.2, 1.4, BLK.identity.c.z + 0.35);
      const fly = eIO(lin(t, t0 + 0.28, t0 + 0.55)), to = cardFace.localToWorld(chipLocal[k].clone()); m.visible = t >= t0 - 0.02 && fly < 1;
      if (m.visible) { m.position.copy(from.lerp(to, fly)); m.scale.setScalar(popS(t, t0 - 0.02, 0.16, 2.0) * mix(1, 0.4, fly)); bill(m); } void a; });
    { const up = eOut(lin(t, B.i_client - 0.15, B.i_client + 0.4)) * (1 - eIO(lin(t, B.identity_end + 0.2, B.identity_end + 0.7)));
      strips.forEach((s, k) => { const tp = new V3(NOTE.x, k ? 0.96 : 1.24, NOTE.z + 0.45), fq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), uq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.36, 0, 0));
        const st = clamp(up * 1.25 - k * 0.25); s.m.position.copy(s.c).lerp(tp, eOut(st)); s.m.quaternion.copy(fq).slerp(uq, eOut(st)); s.m.scale.setScalar(mix(1, 0.44, eOut(st))); });
      notePatch.visible = up > 0.01; const ul = eOut(lin(t, B.i_bharosa - 0.05, B.i_bharosa + 0.35)) * (up > 0.98 ? 1 : 0); underline.visible = ul > 0.01;
      underline.scale.set(1.75 * ul, 1, 1); underline.position.set(NOTE.x - 0.875 * (1 - ul) * 0 , 0.82, NOTE.z + 0.5); underline.quaternion.copy(strips[1].m.quaternion); }
    // 5 · limits
    panels.forEach((P, i) => { const t0 = [B.l_rpm, B.l_tpm, B.l_conc][i] - 0.32, u = eOut(lin(t, t0, t0 + 0.4)) * (1 - eIO(lin(t, B.bucket + 0.1, B.bucket + 0.55))); P.piv.visible = u > 0.003; P.piv.rotation.x = -Math.PI / 2 * (1 - u); });
    drawRPM(tallyAt.filter((x) => t >= x).length);
    const markW = (k, dv = 0) => panels[0].m.localToWorld(new V3((612 + k * 44) / 880 * panels[0].w - panels[0].w / 2, (0.5 - (264 - dv) / 870) * panels[0].h, 0.04));
    [[c10, B.l_10], [c10k, B.l_10k]].forEach(([m, t0], k) => { const u = lin(t, t0 - 0.1, tallyAt[k]); m.visible = u > 0 && u < 1; if (!m.visible) return;
      const hover = new V3(PANX[0] + 0.65 + k * 0.25, 1.55 - k * 0.1, PANZ + 0.9), a = eOut(lin(u, 0, 0.62)), b = eIn(lin(u, 0.62, 1));
      m.position.copy(arc(new V3(PANX[0] + 3.0, 0.9, PANZ + 2.2), hover, a, 0.4).lerp(markW(k), b)); m.scale.setScalar(mix(1, 0.12, b)); bill(m); });
    one.forEach((m, k) => { show(m, t >= B.l_ek - 0.03 + k * 0.08 && t < B.bucket + 0.2, popS(t, B.l_ek - 0.03 + k * 0.08, 0.15, 2.0)); m.position.copy(markW(k, 150)).add(new V3((k - 0.5) * 0.34, 0, 0.06)); m.quaternion.copy(panels[0].m.getWorldQuaternion(tq)); });
    { const u = eOut(lin(t, B.l_conc + 0.5, B.l_conc + 0.85)); neqPlate.visible = u > 0.01 && t < B.bucket + 0.3; neqPlate.position.set(10.05, 3.72, PANZ + 0.05); neqPlate.scale.setScalar(mix(1.8, 1, u)); }
    // 6 · bucket
    { const u = eOut(lin(t, B.b_token - 0.25, B.b_token + 0.2)), on = t < B.decision + 0.3; bucket.visible = u > 0.003 && on; bucket.scale.set(1, Math.max(u, 0.003), 1);
      const v = bal(t), lv = v / 10000 * 2.08; liquid.scale.y = Math.max(lv, 0.001); liquid.position.y = 0.06 + lv / 2;
      readout.visible = bucket.visible && t < B.race; readout.position.set(BK.x, 3.22, BK.z); readout.scale.setScalar(popS(t, B.b_token, 0.18, 1.6)); readout.quaternion.setFromEuler(new THREE.Euler(-0.22, 0, 0));
      drawRead(Math.round(v / 10) * 10, t >= B.b_3000 && t < B.b_4000 + 0.1); formula.visible = bucket.visible && u > 0.6;
      const tap = add(BK, 1.12, 0.32, 0); coins.forEach((c, k) => { const t0 = COIN_T[k], uu = lin(t, t0, t0 + 0.5); c.visible = uu > 0 && uu < 1 && t < B.race; if (c.visible) { c.position.copy(arc(tap, add(DK.quota, (k % 3 - 1) * 0.15, -0.4, 0.25), eIO(uu), 0.9)); c.rotation.set(t * 9 + k, t * 7, 0); } });
      drops.forEach((d, k) => { const ph = ((t - B.b_2000) * 2.2 + k / drops.length) % 1, on2 = t > B.b_2000 - 0.05 && t < B.race; d.visible = on2 && ph >= 0; if (d.visible) d.position.set(BK.x + Math.sin(k * 2.3) * 0.35, mix(4.6, 0.1 + lv, ph * ph), BK.z + Math.cos(k * 1.7) * 0.35); }); }
    // 7 · race
    { const on = t > B.race - 0.05 && t < B.decision;
      [[bubA, GA, B.r_dekha - 0.15], [bubB, GB, B.r_dekha]].forEach(([m, g, t0], k) => { show(m, on && t >= t0 && t < B.r_isliye, popS(t, t0, 0.16, 1.9)); if (m.visible) { m.position.set(g.x + 1.05, 0.8, g.z + 0.05); bill(m); } });
      const fly = (m, a, b, t0, d, back) => { const u = lin(t, t0, t0 + d); m.visible = on && u > 0 && (back ? true : u < 1); if (!m.visible) return; let e = eIO(u); if (back) e = Math.sin(Math.PI * Math.min(u, 1)) * 0.62; m.position.copy(arc(add(a, 0, 0.45, 0), add(b, 0, 0.55, 0), e, 0.6)); m.scale.setScalar(1); bill(m); if (back && u >= 1) m.visible = t < B.race_end + 0.1; };
      fly(gA, GA, ST2, B.r_admit - 0.1, 0.5); fly(gB, GB, ST2, B.r_admit + 0.02, 0.5); fly(gA2, GA, ST2, B.r_isliye + 0.45, 0.5); fly(gB2, GB, ST2, B.r_atomic - 0.35, 0.7, true);
      let txt = 'remaining 3,000', bg = '#ffffff', fg = BLUE;
      if (t >= B.r_admit + 0.42) { txt = 'remaining 0'; } if (t >= B.r_admit + 0.55) { txt = 'used 6,000 / had 3,000'; bg = '#fbe3e0'; fg = RED; } if (t >= B.r_6000) { txt = '6,000 used · over-admit'; bg = '#f6d6d3'; fg = RED; }
      if (t >= B.r_isliye + 0.25) { txt = 'remaining 3,000'; bg = '#ffffff'; fg = BLUE; } if (t >= B.r_isliye + 0.95) { txt = 'A reserved · 0 left'; bg = '#d5edd2'; fg = GREEN; }
      drawDisp(txt, bg, fg); disp.visible = on && t > B.race + 0.15; disp.position.set(ST2.x, 1.7, ST2.z - 1.0); bill(disp); disp.scale.setScalar(popS(t, B.race + 0.15, 0.16, 1.6) * (t >= B.r_6000 && t < B.r_6000 + 0.2 ? 1.06 : 1));
      const cl = lin(t, B.r_isliye - 0.12, B.r_isliye + 0.02); clampRing.visible = on && cl > 0; clampRing.position.set(ST2.x, mix(3.4, 0.62, eIn(cl)), ST2.z);
      show(clampLab, on && t >= B.r_isliye + 0.05, popS(t, B.r_isliye + 0.05, 0.16, 1.8)); if (clampLab.visible) { clampLab.position.set(ST2.x, 0.95, ST2.z + 1.75); bill(clampLab); }
      show(waitLab, on && t >= B.r_atomic, popS(t, B.r_atomic, 0.15, 2.0)); if (waitLab.visible) { waitLab.position.set(30.4, 1.7, GB.z + 0.3); bill(waitLab); } }
    // 8 · decision
    ticks.forEach((m, k) => { const t0 = B.d_scopes + k * 0.07; show(m, t >= t0 && t < B.slot, popS(t, t0, 0.14, 2.2)); });
    { const on = t < B.slot + 0.2, fly = (m, b, t0) => { const u = lin(t, t0, t0 + 0.55); m.visible = on && u > 0; if (!m.visible) return; m.position.copy(arc(add(DK.quota, 0.6, 0.2, 0), b, eIO(u), 1.4)); m.scale.setScalar(0.9); bill(m); };
      fly(gQ, P1(3610, 1060, 0.95), B.d_queue - 0.12); fly(gR, P1(3900, 640, 0.95), B.d_429 - 0.15);
      show(rejLab, on && t >= B.d_retry - 0.05, popS(t, B.d_retry - 0.05, 0.16, 1.9)); if (rejLab.visible) { rejLab.position.copy(P1(3720, 760, 1.25)); bill(rejLab); } }
    // 9 · slot
    { const u = eOut(lin(t, B.slot - 0.2, B.slot + 0.2)) * (1 - eIO(lin(t, B.reconcile_end, B.reconcile_end + 0.4))); rack.visible = u > 0.003; rack.scale.set(1, Math.max(u, 0.003), 1);
      const ours = t >= B.sl_20th + 0.05 && t < B.reconcile + 0.3; cells.forEach((c, i) => { c.material = i < 19 ? mBusy : ours ? mOurs : mFree; }); drawRack(ours ? 20 : 19);
      const cu = lin(t, B.sl_20th - 0.3, B.sl_20th + 0.05); chip.visible = cu > 0 && cu < 1; if (chip.visible) { const cell = cells[19].getWorldPosition(new V3()); chip.position.copy(arc(add(cell, 0.9, 0.9, 0.5), add(cell, 0, 0, 0.06), eIn(cu), 0.3)); }
      dots.forEach((d, k) => { const on = t > B.sl_stream - 0.05 && t < B.reconcile + 0.6, s = ((t - B.sl_stream) * 0.55 + k / dots.length) % 1; d.visible = on && s >= 0 && (t - B.sl_stream) * 0.55 + k / dots.length < 2.2; if (d.visible) d.position.copy(streamCurve.getPoint(s)); }); }
    // 10 · reconcile
    { const u = eOut(lin(t, B.reconcile - 0.3, B.reconcile + 0.1)) * (1 - eIO(lin(t, B.thesis + 0.2, B.thesis + 0.6))); rpPiv.visible = u > 0.003; rpPiv.rotation.x = -Math.PI / 2 * (1 - u);
      drawRP(eOut(lin(t, B.c_input - 0.05, B.c_input + 0.45)), eOut(lin(t, B.c_output - 0.05, B.c_output + 0.35)), eOut(lin(t, B.c_bache - 0.05, B.c_bache + 0.2)), eOut(lin(t, B.c_400 - 0.05, B.c_400 + 0.2)), eOut(lin(t, B.c_quota - 0.1, B.c_quota + 0.2)));
      const from = rp.localToWorld(new V3(1.1, -0.0, 0.05)); back4.forEach((c, k) => { const t0 = B.c_400 + k * 0.1, uu = lin(t, t0, t0 + 1.15); c.visible = uu > 0 && uu < 1; if (c.visible) { c.position.copy(arc(from, add(Q6, (k - 1.5) * 0.3, 0.05, 0), eIO(uu), 5.5)); c.rotation.set(t * 8 + k, t * 6, 0); } });
      show(plus400, t >= B.c_quota + 0.3 && t < B.cta - 0.08, popS(t, B.c_quota + 0.3, 0.16, 2.2)); if (plus400.visible) { plus400.position.copy(add(Q6, -1.9, 1.2, 0.2)); plus400.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, Math.PI / 2, 0, 'YXZ')); plus400.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ'); } }
    // 11 · thesis
    { const r = eIO(lin(t, B.th_counter, B.th_rec + 0.3)); route.visible = t > B.th_counter && t < B.cta - 0.08; routeGeo.setDrawRange(0, Math.floor(ROUTE_N * r / 6) * 6);
      stamps.forEach((s) => { show(s.m, t >= s.t0 - 0.04 && t < B.cta - 0.08, popS(t, s.t0 - 0.04, 0.16, 2.4)); }); }
    // 12 · CTA
    show(pill, t >= B.c_comment - 0.05, popS(t, B.c_comment - 0.05, 0.16, 1.7)); pill.visible = pill.visible || t < B.cta - 0.2;   // the pill is part of the board until its pop
    if (t >= B.cta - 0.2 && t < B.c_comment - 0.05) pill.visible = false;
    buttons.forEach((b, k) => { const t0 = B.presses[k], p = pulse(t, t0, 0.16); b.g.position.z = 0.06 - 0.03 * p; b.g.scale.setScalar(1 - 0.06 * p); const done = t >= t0 + 0.06; if (b.face.map !== (done ? b.done : b.idle)) { b.face.map = done ? b.done : b.idle; b.face.needsUpdate = true; } });
    { const pts = buttons.map((b) => b.g.position), k = clamp(Math.floor((t - B.c_follow + 0.25) / 0.3), 0, 3), a = k ? pts[k - 1] : new V3(1.1, -1.2, 0), b = pts[k], uu = eOut(lin(t, B.presses[k] - 0.22, B.presses[k] - 0.03));
      cursor.visible = t > B.c_follow - 0.5; cursor.position.set(mix(a.x, b.x, uu) + 0.1, mix(a.y, b.y, uu) - 0.02, 0.12); }
    // lens
    const cutBlur = Math.max(...CUTS.map((c) => Math.max(pulse(t, c - 0.1, 0.1) * 0.2, t >= c ? Math.exp(-(t - c) * 18) * 0.2 : 0)));
    lens.uniforms.uBlur.value = cutBlur + 0.2 * pulse(t, B.limits + 0.15, 0.55) + 0.16 * pulse(t, B.bucket + 0.0, 0.45) + 0.14 * pulse(t, B.sl_20th + 0.3, 0.35) + 0.12 * pulse(t, B.s_request - 0.05, 0.6);
    const fR = 0.16 * pulse(t, B.h_429, 0.2) + 0.12 * pulse(t, B.r_6000, 0.22), fW = 0.07 * pulse(t, B.s_diagram, 0.22) + 0.07 * pulse(t, B.r_isliye + 0.02, 0.2);
    lens.uniforms.uFlash.value = fR + fW; lens.uniforms.uFC.value.set(fR > fW ? '#f2b2a8' : '#fffaf0'); lens.uniforms.uSeed.value = Math.floor(t * 60) % 97;
    if (Q.get('nocap')) { capBox.style.display = 'none'; credBox.style.display = 'none'; } else { captions(t); credits(t); }
    scene.overrideMaterial = normalMat; camera.layers.set(0); renderer.setRenderTarget(nRT); renderer.render(scene, camera); scene.overrideMaterial = null; renderer.setRenderTarget(null); camera.layers.enable(1);
    composer.render();
  };
  await window.seek(0); window.studioReady = true;
}
main().catch((e) => { console.error(e); window.studioError = String(e && e.stack || e); });
