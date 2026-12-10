// The 17 stations, in pipeline order (sketch → scan → style → animate → premiere). Each builder makes a small diorama from
// Three.js primitives: `parts` go through the sketch → clay → colour transformation (main.js), `screens` light up when the
// station comes alive and show the repo's REAL output (captured by scripts/capture/*), `update(t, a)` animates it
// (a = seconds since the station came alive). Everything is a pure function of t.
import * as THREE from 'three';

export const ORDER = [
  { key: 'tldraw', repo: 'tldraw/tldraw', title: 'tldraw', line: 'An infinite canvas to plan every shot' },
  { key: 'rough', repo: 'rough-stuff/rough', title: 'Rough.js', line: 'A hand-drawn sketch look, from code' },
  { key: 'anatomy', repo: 'wheresryan22/anatomy', title: 'anatomy', line: 'Real machines, drawn part by part' },
  { key: '3dma', repo: 'wesbos/3d-model-anything', title: '3d-model-anything', line: 'Walk around a room, get it in 3D' },
  { key: 'blender', repo: 'ahujasid/mcp-for-blender', title: 'Blender MCP', line: 'Claude drives Blender for you' },
  { key: 'three', repo: 'mrdoob/three.js', title: 'Three.js', line: 'Real 3D in any browser (this whole studio)' },
  { key: 'vork', repo: 'voyager-so/vork', title: 'vork', line: 'A 3D + VFX engine built for agents' },
  { key: 'designmd', repo: 'google-labs-code/design.md', title: 'DESIGN.md', line: 'Your visual identity, in one file' },
  { key: 'hallmark', repo: 'Nutlope/hallmark', title: 'Hallmark', line: 'Design that refuses the AI look' },
  { key: 'impeccable', repo: 'pbakaus/impeccable', title: 'Impeccable', line: 'A senior designer\'s critique, on tap' },
  { key: 'lemo', repo: 'lemomo-ai/lemo-opuscar', title: 'Lemo-Opuscar', line: '99 film styles, one for every mood' },
  { key: 'comfy', repo: 'Comfy-Org/ComfyUI', title: 'ComfyUI', line: 'Node graphs that make AI images' },
  { key: 'tweak', repo: 'cocopon/tweakpane', title: 'Tweakpane', line: 'Live sliders to tune every value' },
  { key: 'remotion', repo: 'remotion-dev/remotion', title: 'Remotion', line: 'Videos written as React code' },
  { key: 'hyperframes', repo: 'heygen-com/hyperframes', title: 'HyperFrames', line: 'Make and remake video with Claude' },
  { key: 'videouse', repo: 'browser-use/video-use', title: 'video-use', line: 'A coding agent that edits your video' },
  { key: 'cinetic', repo: 'Leonxlnx/cinetic', title: 'cinetic', line: 'Launch films, directed by your coding agent' },
];

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.55, metalness: o.m ?? 0.05, ...(o.e ? { emissive: o.e, emissiveIntensity: o.ei ?? 1 } : {}) });

function kit(parts) {
  const add = (geo, mat, x, y, z, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (o.rx || o.ry || o.rz) m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
    if (o.s) m.scale.set(...o.s);
    m.castShadow = true; m.receiveShadow = true;
    (o.into || parts.root).add(m);
    if (!o.skip) parts.list.push(m);
    return m;
  };
  const box = (w, h, d, c, x, y, z, o) => add(new THREE.BoxGeometry(w, h, d), c instanceof THREE.Material ? c : M(c, o), x, y, z, o);
  const cyl = (r1, r2, h, c, x, y, z, o = {}) => add(new THREE.CylinderGeometry(r1, r2, h, o.seg || 28), c instanceof THREE.Material ? c : M(c, o), x, y, z, o);
  const sph = (r, c, x, y, z, o = {}) => add(new THREE.SphereGeometry(r, 28, 18), c instanceof THREE.Material ? c : M(c, o), x, y, z, o);
  return { add, box, cyl, sph };
}

function screen(parent, tex, w, h, x, y, z, o = {}) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  if (o.rx || o.ry) m.rotation.set(o.rx || 0, o.ry || 0, 0);
  parent.add(m);
  return m;
}

export function build(key, ctx) {
  const root = new THREE.Group();
  const parts = { root, list: [] };
  const screens = [];
  const k = kit(parts);
  let update = () => {};
  const S = (tex, w, h, x, y, z, o) => { const s = screen(root, tex, w, h, x, y, z, o); screens.push(s); return s; };

  if (key === 'tldraw') {                         // an easel tablet with the real tldraw board being drawn
    k.box(1.9, 1.25, 0.08, '#2b2b33', 0, 1.25, 0, { m: 0.3 });
    k.box(0.08, 1.2, 0.08, '#6b4a2a', -0.55, 0.6, 0.25, { rx: -0.25 });
    k.box(0.08, 1.2, 0.08, '#6b4a2a', 0.55, 0.6, 0.25, { rx: -0.25 });
    k.box(0.08, 1.2, 0.08, '#6b4a2a', 0, 0.6, -0.35, { rx: 0.35 });
    ['#ffd86b', '#ff9a6b', '#9be27a'].forEach((c, i) => k.box(0.34, 0.34, 0.03, c, -1.25 + i * 0.12, 0.55 + i * 0.42, 0.25, { rz: 0.2 - i * 0.15 }));
    const sq = ctx.seq('tldraw');
    S(sq.tex, 1.8, 1.15, 0, 1.25, 0.045);
    update = (t, a) => sq.set(Math.min(sq.n - 1, Math.floor(a / 0.16)));
  }
  if (key === 'rough') {                          // a sketchbook on an easel: Rough.js draws the chart live
    k.box(1.7, 1.3, 0.06, '#e9e1cf', 0, 1.3, 0, { r: 0.9 });
    k.box(0.07, 1.6, 0.07, '#8a5a32', -0.6, 0.75, 0.2, { rx: -0.2 });
    k.box(0.07, 1.6, 0.07, '#8a5a32', 0.6, 0.75, 0.2, { rx: -0.2 });
    k.box(1.8, 0.07, 0.2, '#8a5a32', 0, 0.62, 0.12);
    k.cyl(0.03, 0.03, 0.8, '#ffb000', 0.95, 0.75, 0.25, { rz: 0.6 });
    const tex = ctx.rough();
    S(tex, 1.6, 1.22, 0, 1.3, 0.035);
    update = (t, a) => tex.userData.reveal(Math.min(1, a / 1.1));
  }
  if (key === 'anatomy') {                        // a technical drawing frame (the real Raptor figure) + a 3D nozzle that comes apart
    k.box(1.5, 1.5, 0.06, '#1b1b1d', -0.45, 1.25, -0.1, { m: 0.2 });
    const rings = [];
    for (let i = 0; i < 6; i++) rings.push(k.cyl(0.16 + i * 0.045, 0.2 + i * 0.045, 0.14, i % 2 ? '#9aa3ad' : '#c9cfd6', 0.95, 0.35 + i * 0.16, 0.25, { m: 0.85, r: 0.3 }));
    k.cyl(0.08, 0.1, 0.5, '#d07a2a', 0.95, 1.4, 0.25, { m: 0.7, r: 0.35 });
    const sq = ctx.seq('anatomy');
    S(sq.tex, 1.42, 1.42, -0.45, 1.25, -0.065);
    update = (t, a) => {
      sq.set(Math.min(sq.n - 1, Math.floor(a * 24)));
      const e = Math.min(1, Math.max(0, (a - 0.2) / 0.8));
      rings.forEach((r, i) => { r.position.y = 0.35 + i * 0.16 + e * i * 0.09; r.position.x = 0.95 + e * Math.sin(i * 2.1) * 0.08; });
    };
  }
  if (key === '3dma') {                           // a phone scanning a mini room + a monitor with Wes Bos's real viewer
    const room = new THREE.Group(); room.position.set(0.85, 0.15, 0.3); root.add(room);
    k.box(1.0, 0.05, 0.9, '#c49a6c', 0, 0, 0, { into: room });
    k.box(1.0, 0.7, 0.05, '#7b8ea8', 0, 0.35, -0.43, { into: room });
    k.box(0.05, 0.7, 0.9, '#8ea0b8', -0.48, 0.35, 0, { into: room });
    k.box(0.45, 0.04, 0.25, '#5a3a22', 0.05, 0.3, -0.2, { into: room });
    k.box(0.18, 0.3, 0.18, '#2a2a30', 0.05, 0.15, 0.12, { into: room });
    k.sph(0.12, '#3c9a4a', -0.32, 0.18, 0.25, { into: room });
    k.box(0.26, 0.5, 0.03, '#111', -0.35, 0.85, 0.75, { rx: -0.4, ry: 0.4 });
    k.box(1.3, 0.85, 0.05, '#222', -0.55, 1.35, -0.25, { m: 0.3 });
    k.cyl(0.04, 0.06, 0.6, '#333', -0.55, 0.65, -0.25);
    const sq = ctx.seq('3dma');
    S(sq.tex, 1.22, 0.79, -0.55, 1.35, -0.22);
    update = (t, a) => { sq.set(Math.min(sq.n - 1, Math.floor(a * 26))); room.rotation.y = 0.4 + a * 0.25; };
  }
  if (key === 'blender') {                        // the lighthouse island Claude built in Blender (OBJ), its lamp sweeping
    const g = ctx.obj('lighthouse');
    if (g) {
      g.traverse((m) => { if (m.isMesh) { m.castShadow = true; parts.list.push(m); } });
      root.add(g);
    }
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe6a0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.rotation.z = Math.PI / 2; beam.position.set(1.2, (g ? g.userData.h : 1.6) * 0.8, 0);
    const pivot = new THREE.Group(); pivot.position.set(0, 0, 0); pivot.add(beam); root.add(pivot);
    S(ctx.label('Claude wrote it, Blender built it', '#ffffff', '#e87d0d', false, 1.9 / 0.3), 1.9, 0.3, 0, (g ? g.userData.h : 1.6) + 0.35, 0);
    update = (t, a) => { pivot.rotation.y = a * 2.4; beam.material.opacity = Math.min(0.32, a * 0.6); };
  }
  if (key === 'three') {                          // a torus knot in a physical material, spinning on a stand
    k.cyl(0.42, 0.5, 0.18, '#202028', 0, 0.09, 0, { m: 0.6 });
    k.cyl(0.04, 0.04, 0.6, '#c9a14a', 0, 0.45, 0, { m: 0.9, r: 0.25 });
    const mat = new THREE.MeshPhysicalMaterial({ color: '#1fbf6b', roughness: 0.18, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.6 });
    const knot = k.add(new THREE.TorusKnotGeometry(0.42, 0.14, 200, 28), mat, 0, 1.25, 0);
    update = (t, a) => { knot.rotation.y = t * 1.1; knot.rotation.x = 0.4 + Math.sin(t * 0.8) * 0.2; };
  }
  if (key === 'vork') {                           // a render window cycling vork's own renders (its README gallery) + a glass dome of sparks
    k.box(1.8, 1.06, 0.06, '#151518', -0.1, 1.3, -0.25, { m: 0.3 });
    k.cyl(0.05, 0.07, 0.78, '#333', -0.1, 0.39, -0.25);
    const shots = ['vork/black-hole', 'vork/birds-lagoon'];
    const win = S(ctx.img(shots[0]), 1.7, 0.96, -0.1, 1.3, -0.215);
    k.cyl(0.36, 0.4, 0.14, '#2a2622', 0.72, 0.07, 0.5, { m: 0.5 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#dfefff', roughness: 0.05, transmission: 0.9, thickness: 0.2, transparent: true, opacity: 0.4 }));
    dome.position.set(0.72, 0.14, 0.5); root.add(dome);
    const pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(240 * 3), 3)), new THREE.PointsMaterial({ color: '#ffcf7a', size: 0.03, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    pts.position.set(0.72, 0.14, 0.5); root.add(pts);
    update = (t, a) => {
      const p = pts.geometry.attributes.position.array;
      for (let i = 0; i < 240; i++) { const ang = i * 2.39996 + t * (0.6 + (i % 7) * 0.12), rr = 0.06 + (i % 40) / 40 * 0.25; p[i * 3] = Math.cos(ang) * rr; p[i * 3 + 1] = 0.03 + (i % 23) / 23 * 0.28; p[i * 3 + 2] = Math.sin(ang) * rr; }
      pts.geometry.attributes.position.needsUpdate = true; pts.material.opacity = Math.min(0.9, a * 1.5);
      win.material.map = ctx.imgTex(shots[a < 0.6 ? 0 : 1]);
    };
  }
  if (key === 'designmd') {                       // the real DESIGN.md on a document stand + the brand's swatch chips fanning out
    k.box(1.1, 1.45, 0.05, '#f7f3ea', -0.3, 1.0, 0, { rx: -0.18, r: 0.9 });
    k.box(1.2, 0.08, 0.35, '#5a3a22', -0.3, 0.2, 0.12);
    const doc = ctx.doc();
    S(doc, 1.02, 1.36, -0.3, 1.0, 0.035, { rx: -0.18 });
    const chips = ['#05040a', '#bbdd52', '#e4fd83', '#532c74', '#14295a', '#f4efe4', '#ff5a3c'].map((c, i) => k.box(0.16, 0.5, 0.02, c, 0.75, 0.45, 0.25 + i * 0.001, { r: 0.4 }));
    update = (t, a) => {
      doc.userData.reveal(Math.min(1, a / 1.2));
      chips.forEach((c, i) => { const f = Math.min(1, a / 0.8); c.rotation.z = -0.9 + f * i * 0.3; c.position.x = 0.75 + Math.sin(c.rotation.z) * -0.22; c.position.y = 0.45 + Math.cos(c.rotation.z) * 0.22; });
    };
  }
  if (key === 'hallmark') {                       // a laptop: a generic AI-look card wipes into a real Hallmark theme
    k.box(1.5, 0.05, 1.0, '#c0c4cc', 0, 0.3, 0.2, { m: 0.8, r: 0.3 });
    k.box(1.5, 0.95, 0.05, '#c0c4cc', 0, 0.8, -0.3, { rx: -0.15, m: 0.8, r: 0.3 });
    const slop = S(ctx.label('✨ Revolutionize your workflow ✨', '#ffffff', '#8b5cf6', true, 1.4 / 0.85), 1.4, 0.85, 0, 0.8, -0.27, { rx: -0.15 });
    const real = S(ctx.img('hallmark/dusk'), 1.4, 0.85, 0, 0.8, -0.265, { rx: -0.15 });
    update = (t, a) => { real.material.opacity = Math.min(1, Math.max(0, (a - 0.5) / 0.35)); slop.material.opacity = 1 - real.material.opacity * 0.999; };
  }
  if (key === 'impeccable') {                     // a review board: "without" → "with", red critique marks, the command chips
    k.box(1.6, 1.1, 0.06, '#1d1d22', 0, 1.15, 0, { m: 0.2 });
    k.cyl(0.05, 0.07, 0.6, '#444', 0, 0.3, 0);
    const before = S(ctx.img('impeccable/readme-without'), 1.5, 1.0, 0, 1.15, 0.035);
    const after = S(ctx.img('impeccable/readme-with'), 1.5, 1.0, 0, 1.15, 0.04);
    const chip = S(ctx.label('/critique   /bolder   /polish', '#05040a', '#ff5a3c', false, 1.6 / 0.26), 1.6, 0.26, 0, 0.5, 0.3);
    update = (t, a) => { after.material.opacity = Math.min(1, Math.max(0, (a - 0.55) / 0.3)); };
  }
  if (key === 'lemo') {                           // a film strip on a stand, flicking through real Lemo-Opuscar style posters
    k.box(2.1, 0.5, 0.03, '#141414', 0, 1.2, -0.01, { m: 0.2 });
    k.box(2.0, 0.08, 0.3, '#3a2a1a', 0, 0.2, 0);
    k.box(0.08, 1.1, 0.08, '#3a2a1a', 0, 0.75, 0);
    const looks = ['art-deco', 'blueprint', 'cel-anime-80s', 'ink-wash', 'hologram-hud', 'colored-pencil', 'engraving', 'impasto', 'halftone-dossier'];
    const frames = [-0.68, 0, 0.68].map((x) => S(ctx.img('lemo/' + looks[0]), 0.64, 0.36, x, 1.2, 0.02));
    update = (t, a) => frames.forEach((f, i) => { f.material.map = ctx.imgTex('lemo/' + looks[(Math.floor(a * 7) + i * 3) % looks.length]); });
  }
  if (key === 'comfy') {                          // two monitors with ComfyUI's real node graph, the cables glowing between them
    k.box(1.2, 0.75, 0.05, '#18181c', -0.6, 1.1, 0, { ry: 0.25, m: 0.3 });
    k.box(1.2, 0.75, 0.05, '#18181c', 0.65, 1.1, -0.1, { ry: -0.25, m: 0.3 });
    k.cyl(0.04, 0.05, 0.7, '#333', -0.6, 0.4, 0); k.cyl(0.04, 0.05, 0.7, '#333', 0.65, 0.4, -0.1);
    const im = ctx.img('comfy/graph');
    S(im, 1.12, 0.69, -0.6, 1.1, 0.03, { ry: 0.25 });
    S(ctx.img('comfy/graph2'), 1.12, 0.69, 0.65, 1.1, -0.07, { ry: -0.25 });
    const cables = ['#7bd6ff', '#ffcf5a', '#b07bff'].map((c, i) => {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1, 0.9 + i * 0.12, 0.1), new THREE.Vector3(0.02, 0.5 + i * 0.1, 0.4), new THREE.Vector3(0.15, 0.95 + i * 0.1, 0)]);
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.018, 8), new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0 }));
      root.add(m); screens.push(m); return m;
    });
    update = () => {};
  }
  if (key === 'tweak') {                          // a control desk: the live Tweakpane panel (CSS3D) drives this orb's light
    k.box(1.6, 0.12, 0.8, '#26262c', 0, 0.55, 0.1, { m: 0.4 });
    k.box(0.12, 0.5, 0.12, '#26262c', -0.65, 0.25, 0.1); k.box(0.12, 0.5, 0.12, '#26262c', 0.65, 0.25, 0.1);
    const orbMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#bbdd52', emissiveIntensity: 1.5, roughness: 0.3 });
    const orb = k.add(new THREE.SphereGeometry(0.28, 32, 20), orbMat, 0.55, 1.05, 0.1);
    const light = new THREE.PointLight('#bbdd52', 0, 4); light.position.set(0.55, 1.05, 0.4); root.add(light);
    ctx.tweak.attach(root, -0.25, 1.25, 0.15);
    update = (t, a) => {
      const v = ctx.tweak.values(t, a);
      orbMat.emissive.setHSL(v.hue, 0.85, 0.55); light.color.setHSL(v.hue, 0.85, 0.55); light.intensity = v.glow * 6;
      orb.scale.setScalar(v.size); orbMat.emissiveIntensity = 0.4 + v.glow * 2;
    };
  }
  if (key === 'remotion') {                       // a film projector with two reels, throwing the real Remotion render on a screen
    k.box(0.8, 0.5, 0.5, '#d8cfc0', -0.6, 0.55, 0.3, { r: 0.6 });
    const r1 = k.cyl(0.17, 0.17, 0.05, '#9aa0a8', -0.78, 0.98, 0.3, { rx: Math.PI / 2, m: 0.8, r: 0.3 });
    const r2 = k.cyl(0.17, 0.17, 0.05, '#9aa0a8', -0.42, 0.98, 0.3, { rx: Math.PI / 2, m: 0.8, r: 0.3 });
    k.cyl(0.08, 0.1, 0.2, '#333', -0.6, 0.55, 0.62, { rx: Math.PI / 2 });
    k.box(1.3, 0.78, 0.04, '#f5f5f0', 0.55, 1.15, -0.25, { ry: -0.35, r: 0.9 });
    k.box(0.04, 0.8, 0.04, '#444', 0.55, 0.38, -0.25);
    const sq = ctx.seq('remotion');
    S(sq.tex, 1.22, 0.69, 0.55, 1.15, -0.22, { ry: -0.35 });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c8', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.set(-0.05, 0.85, 0.15); beam.rotation.set(0, -0.6, Math.PI / 2 + 0.25); root.add(beam);
    update = (t, a) => { r1.rotation.y = t * 4; r2.rotation.y = t * 4; sq.set(Math.min(sq.n - 1, Math.floor(a * 22))); beam.material.opacity = Math.min(0.18, a * 0.4); };
  }
  if (key === 'hyperframes') {                    // a red retro TV playing the real HyperFrames render
    k.box(1.4, 1.0, 0.7, '#d62f2f', 0, 0.85, 0, { r: 0.45 });
    k.box(0.5, 0.3, 0.4, '#2a2a2a', 0, 0.2, 0);
    k.cyl(0.04, 0.04, 0.5, '#999', -0.3, 1.55, -0.1, { rz: 0.5 }); k.cyl(0.04, 0.04, 0.5, '#999', 0.3, 1.55, -0.1, { rz: -0.5 });
    const sq = ctx.seq('hyperframes');
    S(sq.tex, 1.16, 0.65, 0, 0.88, 0.36);
    update = (t, a) => sq.set(Math.min(sq.n - 1, Math.floor(a * 22)));
  }
  if (key === 'videouse') {                       // an edit monitor with video-use's real timeline of our own reel + a clapper
    k.box(1.8, 0.75, 0.05, '#161618', 0, 1.15, 0, { m: 0.3 });
    k.cyl(0.04, 0.06, 0.7, '#333', 0, 0.45, 0);
    S(ctx.img('videouse/timeline'), 1.7, 0.66, 0, 1.15, 0.03);
    const clapTop = k.box(0.6, 0.08, 0.04, '#111', 0.95, 0.68, 0.3);
    k.box(0.6, 0.4, 0.04, '#222', 0.95, 0.42, 0.3);
    update = (t, a) => { clapTop.rotation.z = a < 0.35 ? -0.6 * (1 - a / 0.35) : 0; clapTop.position.y = 0.68; };
  }
  if (key === 'cinetic') {                        // a premiere stage: curtains part on the TECH PE TREK marquee, spotlights sweep
    k.box(2.2, 0.2, 1.2, '#3a1a1a', 0, 0.1, 0);
    k.box(2.3, 0.18, 0.1, '#c9a14a', 0, 1.9, -0.45, { m: 0.8, r: 0.3 });
    const cl = k.box(1.0, 1.7, 0.06, '#9b1b2a', -0.52, 1.05, -0.38);
    const cr = k.box(1.0, 1.7, 0.06, '#9b1b2a', 0.52, 1.05, -0.38);
    S(ctx.label('TECH PE TREK · PREMIERE', '#e4fd83', '#05040a', false, 1.9 / 0.5), 1.9, 0.5, 0, 1.15, -0.44);
    const lamps = [-1, 1].map((sx) => k.cyl(0.08, 0.12, 0.22, '#222', sx * 1.0, 2.05, -0.3, { m: 0.8 }));
    update = (t, a) => {
      const f = 1 - Math.pow(1 - Math.min(1, a / 0.5), 4);
      cl.position.x = -0.52 - f * 0.85; cr.position.x = 0.52 + f * 0.85;
    };
  }
  return { root, parts: parts.list, screens, update };
}
