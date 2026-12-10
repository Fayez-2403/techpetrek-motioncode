// The 10 tools as devices on the teardown bench. Each one is built from five layers that separate along +z (exploded
// view): back shell, circuit board + chip (what really runs it), receipt plate (repo card or the real page), screen (the
// tool's real output), front cover (the post's own claim). The cover comes off and lies on the bench; the verdict stamp
// lands on it. Every number here is from docs/factcheck.md.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './tex.js';

export const UNITS = [
  { n: '01', title: 'Content Engine', claim: 'give it a viral video and get the same format rebuilt around your idea', src: 'scenario.com/explorations/content-engine',
    page: '01-content-engine', core: 'engine', stamp: 'SHOWCASE + MIT SKILL', screen: { kind: 'imgs', list: [0, 1, 2, 3, 4].map((k) => `content/f${k}`), w: 0.92, h: 1.64, every: 0.55 },
    calls: [['15 formats', 'scenario-remake skill · Scenario MCP']] },
  { n: '02', title: 'Blender AI plugin', claim: '500 AI models inside one Blender tab, for you or your agent', src: 'github.com/scenario-labs/blender-plugin',
    repo: { host: 'github.com', name: 'scenario-labs/blender-plugin', desc: 'AI images, video, 3D and PBR materials in the viewport, plus a local MCP server for agents.', rows: [['licence', 'GPL-3.0'], ['stars', '1,093'], ['needs', 'Scenario API'], ['cost', 'credits (CU)']] },
    core: 'engine', stamp: 'OPEN · GPL-3.0', screen: { kind: 'imgs', list: ['blender/model-picker', 'blender/panel-3d'], w: 1.2, h: 1.71, every: 1.5 },
    calls: [['GPL-3.0 · ★ 1,093', 'needs a Scenario API account'], ["'500 AI models'", 'README mein nahi', true]] },
  { n: '03', title: 'ALTER', claim: 'change the actor, outfit, product or location and keep the performance', src: 'scenario.com/explorations/alter',
    page: '03-alter', core: 'engine', stamp: 'SHOWCASE + FREE SKILL', screen: { kind: 'seq', seq: 'alter', w: 1.86, h: 1.05 },
    calls: [['1 take → 12 versions', 'free skill + Scenario MCP']] },
  { n: '04', title: 'Kinetic Film', claim: 'a brief goes in, a 4K launch film comes out, every frame written in code', src: 'scenario.com/explorations/kinetic-film',
    page: '04-kinetic-film', core: 'engine', stamp: 'SHOWCASE + MIT SKILL', screen: { kind: 'seq', seq: 'kinetic', w: 1.86, h: 1.05 },
    calls: [['52 s · 4K · 3,108 frames', 'music + sound by Scenario']] },
  { n: '05', title: 'Re-shoot', claim: 'one take becomes 13 camera angles in a single generation', src: 'scenario.com/explorations/one-take-many-angles',
    page: '05-reshoot', core: 'engine', stamp: 'SHOWCASE + MIT SKILL', screen: { kind: 'imgs', list: Array.from({ length: 13 }, (_, k) => `reshoot/s${String(k + 1).padStart(2, '0')}`), w: 1.86, h: 1.05, every: 0.16, count: 13 },
    calls: [['13 angles', '1 Seedance 2.5 generation']] },
  { n: '06', title: 'GameDev OS', claim: '9 game-studio specialists and 86 skills inside your coding agent', src: 'github.com/scenario-labs/skills',
    repo: { host: 'github.com', name: 'scenario-labs/skills', desc: 'Skills that pick the right model, price before spending, and drive Blender, Maya, ZBrush, Unreal and Unity.', rows: [['licence', 'MIT'], ['stars', '4,272'], ['skills/', '86'], ['roles', '10']] },
    core: 'engine', stamp: 'OPEN · MIT', screen: { kind: 'skills', w: 1.24, h: 1.76 },
    calls: [['86 skills · MIT', 'post ke video mein: 64']] },
  { n: '07', title: 'Motion Loops', claim: '80 seamless loops your agent recolours to match your brand', src: 'scenario.com/explorations/motion-loops',
    page: '07-motion-loops', core: 'loops', stamp: 'FREE LOOPS + MIT SKILL', screen: { kind: 'seq', seq: 'loops', w: 1.86, h: 0.715 },
    calls: [['80 loops · Canvas code', 'copy one as a single HTML file']] },
  { n: '08', title: 'Photoshop AI plugin', claim: '20+ AI edits in one panel, each priced before you click', src: 'github.com/scenario-labs/photoshop-plugin',
    repo: { host: 'github.com', name: 'scenario-labs/photoshop-plugin', desc: "Scenario's image models in a Photoshop panel, priced before you spend.", rows: [['licence', 'MIT'], ['stars', '6'], ['actions', '19 (guide)'], ['needs', 'Starter plan+']] },
    core: 'engine', stamp: 'OPEN · MIT', screen: { kind: 'wipe', a: 'ps/remove-harbor-stairs-before', b: 'ps/remove-harbor-stairs-after', w: 1.86, h: 1.24 },
    calls: [['19 actions · price on each', 'credits (CU), shown before the click']] },
  { n: '09', title: '3D Collection', claim: '1,300+ 3D models, 39 GB, free to download', src: 'huggingface.co/datasets/scenario-labs/3d-collection',
    repo: { host: 'huggingface.co', name: 'scenario-labs/3d-collection', desc: '1,342 selected AI-generated 3D examples. About 39 GB including previews and source inputs.', rows: [['licence', 'CC BY 4.0'], ['models', '1,342'], ['size', '~39 GB'], ['downloads', '35,205']] },
    core: 'data', stamp: 'FREE · CC BY 4.0', screen: { kind: 'models', w: 1.86, h: 1.4 },
    calls: [['1,342 models · ~39 GB', 'AI-generated · CC BY 4.0 · credit Scenario']] },
  { n: '10', title: 'Academy', claim: '17 courses and 90 free lessons, from your first prompt to expert', src: 'learn.scenario.com',
    page: '10-academy', core: 'course', stamp: '17 COURSES · 90 LESSONS', screen: { kind: 'imgs', list: [0, 1, 2, 3, 4, 5].map((k) => `academy/c${k}`), w: 1.86, h: 1.05, every: 0.45 },
    calls: [['17 courses · 90 lessons', '"free" page pe nahi likha']] },
];

const BW = 2.0, BH = 2.7, BY = 1.5;
export const LAYER_Z = { core: 0.42, code: 0.92, screen: 1.48 };

function coverTex(u) {
  return TX.canvasTex(800, 1080, (g, w, h) => {
    g.fillStyle = '#f7f6f2'; TX.roundRect(g, 0, 0, w, h, 40); g.fill();
    g.strokeStyle = 'rgba(22,22,28,0.85)'; g.lineWidth = 6; TX.roundRect(g, 26, 26, w - 52, h - 52, 26); g.stroke();
    g.fillStyle = TX.C.accent; g.font = 'italic 900 150px Archivo'; g.fillText(u.n, 60, 190);
    g.fillStyle = TX.C.ink; TX.fit(g, u.title.toUpperCase(), w - 120, 86, 'italic 900 {}px Archivo'); g.fillText(u.title.toUpperCase(), 60, 300);
    g.fillStyle = TX.C.ink; g.fillRect(60, 350, 190, 54); g.fillStyle = '#f7f6f2'; g.font = '800 38px JB'; g.fillText('CLAIM', 78, 390);
    g.fillStyle = TX.C.ink; g.font = '700 60px Archivo'; TX.wrap(g, `"${u.claim}"`, 60, 490, w - 120, 74, 7);
    g.fillStyle = 'rgba(22,22,28,0.6)'; TX.fit(g, u.src, w - 120, 30, '600 {}px JB'); g.fillText(u.src, 60, h - 60);
  });
}

export function buildUnit(u, i, ctx) {
  const root = new THREE.Group();
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.55, metalness: o.m ?? 0.05 });
  const mesh = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || root).add(m); return m; };
  // stand + back shell
  mesh(new THREE.BoxGeometry(2.3, 0.12, 0.9), std('#2a2a31', { r: 0.4, m: 0.3 }), 0, 0.06, 0);
  mesh(new RoundedBoxGeometry(BW, BH, 0.16, 4, 0.08), std(TX.C.steel, { r: 0.5, m: 0.25 }), 0, BY, -0.08);
  // layer: circuit board + chip
  const core = new THREE.Group(); root.add(core);
  mesh(new THREE.BoxGeometry(1.8, 2.5, 0.03), new THREE.MeshStandardMaterial({ map: TX.board(11 + i), roughness: 0.7 }), 0, BY, 0, core);
  const chipFace = u.core === 'engine' ? TX.chipLabel('SCENARIO', 'MCP · credits (CU)', true) : u.core === 'data' ? TX.chipLabel('CC BY 4.0', 'free data · AI-made', false) : u.core === 'loops' ? TX.chipLabel('CANVAS', 'free loops · HTML', false) : TX.chipLabel('ACADEMY', 'courses · lessons', false);
  const chipMat = new THREE.MeshStandardMaterial({ map: chipFace, roughness: 0.35, emissive: new THREE.Color(u.core === 'engine' ? '#ff5a3c' : '#000000'), emissiveMap: chipFace, emissiveIntensity: 0 });
  const chip = mesh(new THREE.BoxGeometry(1.0, 0.66, 0.12), [std('#3a3a40'), std('#3a3a40'), std('#3a3a40'), std('#3a3a40'), chipMat, std('#3a3a40')], 0.2, BY + 0.55, 0.08, core);
  for (let k = 0; k < 8; k++) mesh(new THREE.BoxGeometry(0.04, 0.12, 0.02), std('#b9bec4', { m: 0.8, r: 0.3 }), 0.2 - 0.42 + k * 0.12, BY + 0.55 - 0.39, 0.06, core);
  // layer: receipt plate (repo card / the real page)
  const code = new THREE.Group(); root.add(code);
  const codeTex = u.repo ? TX.repoCard(u.repo) : ctx.img(`pages/${u.page}`);
  const plate = mesh(new THREE.PlaneGeometry(1.62, 2.16), new THREE.MeshBasicMaterial({ map: codeTex, toneMapped: false, transparent: true }), 0, BY, 0, code);
  if (!u.repo) ctx.coverFit(plate, codeTex, 'top');
  const acrylic = mesh(new RoundedBoxGeometry(1.74, 2.28, 0.03, 3, 0.04), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, roughness: 0.1 }), 0, BY, -0.02, code);
  acrylic.castShadow = false;
  // layer: the screen (the tool's real output)
  const scr = new THREE.Group(); root.add(scr);
  const sw = u.screen.w, sh = u.screen.h;
  mesh(new RoundedBoxGeometry(sw + 0.14, sh + 0.14, 0.06, 3, 0.04), std('#16161c', { r: 0.35, m: 0.4 }), 0, BY + 0.05, -0.035, scr);
  let screenMesh = null, models = [];
  if (u.screen.kind === 'models') {
    screenMesh = mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ color: '#e8ecef' }), 0, BY + 0.05, 0.002, scr);
    models = ctx.models.map((m, k) => { const g = m.clone(true); g.position.set(-0.62 + (k % 2) * 1.24, BY + 0.05 - 0.38 + Math.floor(k / 2) * 0.0, 0.25); scr.add(g); return g; });
  } else {
    screenMesh = mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ toneMapped: false }), 0, BY + 0.05, 0.002, scr);
  }
  screenMesh.castShadow = false;
  // the front cover: the post's claim; it comes off and lies on the bench
  const coverT = coverTex(u);
  const cover = new THREE.Group(); root.add(cover);
  mesh(new RoundedBoxGeometry(BW, BH, 0.08, 4, 0.06), std('#f2f1ed', { r: 0.6 }), 0, 0, 0, cover);
  const coverFace = mesh(new THREE.PlaneGeometry(BW * 0.94, BH * 0.94), new THREE.MeshStandardMaterial({ map: coverT, roughness: 0.7 }), 0, 0, 0.042, cover);
  coverFace.castShadow = false;
  const screws = [[-0.86, 1.22], [0.86, 1.22], [-0.86, -1.22], [0.86, -1.22]].map(([x, y]) => {
    const s = new THREE.Group(); s.position.set(x, y, 0.05); cover.add(s);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), std('#9aa1a8', { m: 0.9, r: 0.3 })); head.rotation.x = Math.PI / 2; s.add(head);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.01), std('#2a2a30')); slot.position.z = 0.018; s.add(slot);
    return s;
  });
  // stamp (lands on the cover once it lies on the bench)
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7 * 300 / 1100), new THREE.MeshBasicMaterial({ map: TX.stampTex(u.stamp, false), transparent: true, depthWrite: false, toneMapped: false }));
  stamp.rotation.x = -Math.PI / 2; root.add(stamp);
  // callouts with leaders
  const calls = u.calls.map(([a, b, bad]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55 * 250 / 980), new THREE.MeshBasicMaterial({ map: TX.callout(a, b, bad), transparent: true, depthWrite: false, toneMapped: false }));
    root.add(m); return m;
  });
  let counter = null;
  if (u.screen.count) { counter = TX.counterTex(); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1 * 260 / 760), new THREE.MeshBasicMaterial({ map: counter, transparent: true, depthWrite: false, toneMapped: false })); root.add(m); counter.userData.mesh = m; }
  return { u, i, root, core, chip, chipMat, code, scr, screenMesh, models, cover, screws, stamp, calls, counter, sw, sh };
}
