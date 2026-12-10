// The bench and the robot. Units: cm, bench top at y = 0. Everything here is built once; main.js poses it from t.
import * as THREE from 'three';
import { rng } from './util.js';

export const ACC = '#FF5A1F';                       // the one accent: the part working right now
export const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const tex = (c, { srgb = true, rep } = {}) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };

function birch() {          // pale birch ply, fine grain
  const c = mkCanvas(1024, 1024), g = c.getContext('2d'), r = rng(11); g.fillStyle = '#e6d6bb'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const y = r() * 1024, a = 0.03 + r() * 0.06; g.strokeStyle = `rgba(${150 + r() * 40},${110 + r() * 30},${70 + r() * 20},${a})`; g.lineWidth = 1 + r() * 3;
    g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * 0.006 + i) * 6 + (r() - 0.5) * 2); g.stroke(); }
  return c; }
function pegboard() {
  const c = mkCanvas(1024, 1024), g = c.getContext('2d'); g.fillStyle = '#efe9df'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 16; y < 1024; y += 32) for (let x = 16; x < 1024; x += 32) { g.fillStyle = '#b9b1a4'; g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); g.fillStyle = '#d9d2c6'; g.beginPath(); g.arc(x + 1, y + 1.4, 3, 0, 7); g.fill(); }
  return c; }
function mat() {            // self-healing cutting mat, 1 cm grid
  const c = mkCanvas(1400, 1000), g = c.getContext('2d'); g.fillStyle = '#2f5d50'; g.fillRect(0, 0, 1400, 1000);
  for (let i = 0; i <= 70; i++) { g.strokeStyle = i % 10 ? 'rgba(220,240,230,0.18)' : 'rgba(230,250,240,0.42)'; g.lineWidth = i % 10 ? 1 : 2; g.beginPath(); g.moveTo(i * 20, 0); g.lineTo(i * 20, 1000); g.stroke(); }
  for (let i = 0; i <= 50; i++) { g.strokeStyle = i % 10 ? 'rgba(220,240,230,0.18)' : 'rgba(230,250,240,0.42)'; g.lineWidth = i % 10 ? 1 : 2; g.beginPath(); g.moveTo(0, i * 20); g.lineTo(1400, i * 20); g.stroke(); }
  return c; }
function checker() {        // MuJoCo-style blue-grey checker ground
  const c = mkCanvas(512, 512), g = c.getContext('2d');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#3d5a80' : '#2b4162'; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  return c; }
export function traces() {   // PCB copper traces; the same canvas is the firmware glow (emissive map)
  const c = mkCanvas(720, 480), g = c.getContext('2d'), r = rng(5); g.fillStyle = '#000'; g.fillRect(0, 0, 720, 480); g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { let x = r() * 720, y = r() * 480; g.strokeStyle = '#fff'; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { if (r() < 0.5) x += (r() - 0.5) * 300; else y += (r() - 0.5) * 220; g.lineTo(x, y); } g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  return c; }

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };

export function buildWorld(scene, IMG) {
  const W = {};
  const top = mesh(new THREE.BoxGeometry(340, 4, 150), M('#fff', { map: tex(birch()), roughness: 0.8 }), false); top.position.set(0, -2, -5); scene.add(top);
  const peg = mesh(new THREE.PlaneGeometry(340, 190), M('#fff', { map: tex(pegboard(), { rep: [4, 2.2] }), roughness: 0.9 }), false); peg.position.set(0, 95, -80); scene.add(peg);
  const matM = mesh(new THREE.PlaneGeometry(70, 50).rotateX(-Math.PI / 2), M('#fff', { map: tex(mat()), roughness: 0.85 }), false); matM.position.set(0, 0.05, 6); scene.add(matM);
  // laptop: the real Gemini CLI README on its screen (unlit: true colours)
  const lap = new THREE.Group(); lap.position.set(-64, 0, -22); lap.rotation.y = 0.42; scene.add(lap);
  lap.add(at(mesh(new THREE.BoxGeometry(34, 1.6, 23), M('#8d939b', { metalness: 0.6, roughness: 0.4 })), 0, 0.8, 0));
  const lid = new THREE.Group(); lid.position.set(0, 1.6, -11.5); lid.rotation.x = -0.32; lap.add(lid);
  lid.add(at(mesh(new THREE.BoxGeometry(34, 23, 0.8), M('#7f858d', { metalness: 0.6, roughness: 0.4 })), 0, 11.5, -0.4));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(32, 21.8), new THREE.MeshBasicMaterial({ map: tex(IMG.geminicli_note), toneMapped: false })); scr.position.set(0, 11.6, 0.02); lid.add(scr);
  const hl = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(31, 10.6)), new THREE.LineBasicMaterial({ color: ACC, transparent: true, toneMapped: false }));
  hl.position.set(0, 16.9, 0.06); lid.add(hl); W.laptop = lap; W.screen = scr; W.hl = hl;
  // mug
  const mug = new THREE.Group(); mug.position.set(-30, 0, -32); scene.add(mug);
  const pts = []; for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector2(4.6 + (i === 0 ? -0.6 : 0), i)); pts.push(new THREE.Vector2(4.1, 10), new THREE.Vector2(4.1, 1.2), new THREE.Vector2(0, 1.2));
  mug.add(mesh(new THREE.LatheGeometry(pts, 40), M('#f4f1ea', { roughness: 0.35 })));
  const tea = mesh(new THREE.CircleGeometry(4.1, 32).rotateX(-Math.PI / 2), M('#5a3218', { roughness: 0.2 })); tea.position.y = 8.6; mug.add(tea);
  const hnd = mesh(new THREE.TorusGeometry(2.6, 0.7, 12, 24, Math.PI * 1.2), M('#f4f1ea', { roughness: 0.35 })); hnd.position.set(4.8, 5, 0); hnd.rotation.z = -Math.PI * 0.6; mug.add(hnd);
  W.mug = mug;
  // a screwdriver and a solder spool for a lived-in bench
  const sd = new THREE.Group(); sd.position.set(-26, 1.2, 34); sd.rotation.y = 0.5; scene.add(sd);
  sd.add(at(mesh(new THREE.CylinderGeometry(1.2, 1.4, 10, 16).rotateZ(Math.PI / 2), M('#2f6fb5', { roughness: 0.4 })), -5, 0, 0));
  sd.add(at(mesh(new THREE.CylinderGeometry(0.35, 0.35, 12, 8).rotateZ(Math.PI / 2), M('#c8ccd2', { metalness: 0.8, roughness: 0.3 })), 6, 0, 0));
  const sp = mesh(new THREE.CylinderGeometry(4, 4, 3.2, 28), M('#c9c2b4', { roughness: 0.4, metalness: 0.5 })); sp.position.set(36, 1.6, 30); scene.add(sp);
  // MuJoCo checker tile (the ghost twin lands here)
  const tile = mesh(new THREE.BoxGeometry(30, 0.6, 30), M('#fff', { map: tex(checker()), roughness: 0.6 }), false); tile.position.set(72, 0.3, 14); scene.add(tile); W.tile = tile;
  // Menagerie: six real preview images clipped to the pegboard
  W.photos = IMG.photos.map((im, i) => { const g = new THREE.Group(), w = 15, h = w * im.height / im.width;
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(im), toneMapped: false })));
    const clip = mesh(new THREE.BoxGeometry(4, 1.4, 1), M('#2b2d31', { metalness: 0.5 })); clip.position.set(0, h / 2 + 0.2, 0.3); g.add(clip);
    g.userData.home = new THREE.Vector3(-118 + (i % 3) * 19, 102 - Math.floor(i / 3) * 21, -79.3); g.position.copy(g.userData.home); scene.add(g); return g; });
  return W;
}

// ---------- the robot: every part is a group with an assembled pose and an exploded offset ----------
export function buildRobot(scene) {
  const R = new THREE.Group(); scene.add(R); const P = {};
  const alu = M('#c3c7cd', { metalness: 0.55, roughness: 0.42 }), dark = M('#2a2c30', { roughness: 0.7 }), ply = M('#fff', { map: tex(birch()), roughness: 0.75 });
  const part = (name, y, dy, dx = 0, dz = 0) => { const g = new THREE.Group(); g.userData = { y, dy, dx, dz }; g.position.y = y; R.add(g); P[name] = g; return g; };
  // wheels + motors
  P.wheels = [[-15, 10], [15, 10], [-15, -10], [15, -10]].map(([x, z], i) => { const g = new THREE.Group(); g.userData = { x, z, dx: Math.sign(x) * 12, dz: Math.sign(z) * 6 }; g.position.set(x, 6, z); R.add(g);
    const tyre = mesh(new THREE.CylinderGeometry(6, 6, 4, 32).rotateX(Math.PI / 2), dark); g.add(tyre);
    const hub = mesh(new THREE.CylinderGeometry(3, 3, 4.3, 6).rotateX(Math.PI / 2), alu); g.add(hub); g.userData.spin = tyre; g.userData.hub = hub; return g; });
  const base = part('base', 6, 0); base.add(mesh(new THREE.BoxGeometry(30, 1, 22), alu));
  P.motors = [[-9, 10], [9, 10], [-9, -10], [9, -10]].map(([x, z]) => { const m = mesh(new THREE.CylinderGeometry(2.2, 2.2, 7, 16).rotateZ(Math.PI / 2), M('#d0a64a', { metalness: 0.7, roughness: 0.35 })); m.position.set(x, 2.6, z * 0.75); base.add(m); return m; });
  // PCB: ESP32 module (can + antenna), the small AI chip, copper traces (firmware glow)
  const pcb = part('pcb', 9, 12); const trC = traces();
  P.pcbMat = M('#1f6b45', { roughness: 0.5, emissive: ACC, emissiveMap: tex(trC), emissiveIntensity: 0 });
  pcb.add(mesh(new THREE.BoxGeometry(20, 0.5, 13), [M('#1a5a3a'), M('#1a5a3a'), P.pcbMat, M('#1a5a3a'), M('#1a5a3a'), M('#1a5a3a')]));
  const can = mesh(new THREE.BoxGeometry(5.4, 0.9, 4.2), M('#d7dade', { metalness: 0.9, roughness: 0.25 })); can.position.set(-4, 0.7, -0.6); pcb.add(can); P.can = can;
  const ant = mesh(new THREE.BoxGeometry(5.4, 0.12, 1.6), M('#c9a24a', { metalness: 0.8, roughness: 0.3, emissive: ACC, emissiveIntensity: 0 })); ant.position.set(-4, 0.32, 2.4); pcb.add(ant); P.ant = ant;
  const chip = mesh(new THREE.BoxGeometry(2.2, 0.4, 2.2), M('#1b1c1f', { roughness: 0.35, emissive: ACC, emissiveIntensity: 0 })); chip.position.set(4.5, 0.45, -2); pcb.add(chip); P.chip = chip;
  for (let i = 0; i < 6; i++) { const h = mesh(new THREE.BoxGeometry(0.8, 1.4, 0.8), dark); h.position.set(-8 + i * 1.1, 0.95, 5.6); pcb.add(h); }
  // acrylic shell
  const shell = part('shell', 11, 22); const acr = new THREE.MeshPhysicalMaterial({ color: '#e8f2f6', roughness: 0.08, transparent: true, opacity: 0.28, metalness: 0, clearcoat: 1, depthWrite: false });
  const sm = new THREE.Mesh(new THREE.BoxGeometry(30, 9, 22), acr); sm.position.y = 4.5; shell.add(sm);
  const se = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(30, 9, 22)), new THREE.LineBasicMaterial({ color: '#8fa6ae' })); se.position.y = 4.5; shell.add(se);
  // top deck + the cutting chai
  const deck = part('deck', 20.4, 32); deck.add(mesh(new THREE.BoxGeometry(31, 0.9, 23), ply));
  const chai = new THREE.Group(); chai.position.set(-7, 0.45, 1); deck.add(chai); P.chai = chai;
  const gl = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.32, depthWrite: false });
  chai.add(new THREE.Mesh(new THREE.CylinderGeometry(3, 2.3, 7.5, 24, 1, true).translate(0, 3.75, 0), gl));
  chai.add(mesh(new THREE.CylinderGeometry(2.85, 2.35, 5.6, 24).translate(0, 2.9, 0), M('#a87a52', { roughness: 0.3 })));
  // mast, head with the camera eye, lidar on top
  const head = part('head', 21, 42); head.add(at(mesh(new THREE.CylinderGeometry(1, 1, 13, 12), alu), 8, 6.5, 0));
  const hb = mesh(new THREE.BoxGeometry(10, 6.4, 7.5), M('#f1efe9', { roughness: 0.45 })); hb.position.set(8, 16, 0); head.add(hb);
  const lens = mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.2, 28).rotateX(Math.PI / 2), M('#121418', { roughness: 0.1, metalness: 0.4 })); lens.position.set(8, 16, 4.2); head.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.28, 10, 40), new THREE.MeshStandardMaterial({ color: '#333', emissive: ACC, emissiveIntensity: 0 })); ring.position.set(8, 16, 4.85); head.add(ring); P.eye = ring;
  P.eyeAt = new THREE.Vector3(8, 16, 4.8);
  const lid = part('lidar', 40.6, 52); lid.position.x = 0; const lb = mesh(new THREE.CylinderGeometry(3.6, 3.8, 1.2, 32), dark); lb.position.set(8, 0, 0); lid.add(lb);
  const rot = new THREE.Group(); rot.position.set(8, 1.9, 0); lid.add(rot); rot.add(mesh(new THREE.CylinderGeometry(3.2, 3.2, 2.6, 32), M('#3a3d43', { roughness: 0.3, metalness: 0.4 })));
  const win = mesh(new THREE.BoxGeometry(1.6, 1.2, 0.4), M('#111', { emissive: ACC, emissiveIntensity: 0.4 })); win.position.set(0, 0, 3.2); rot.add(win); P.lidRot = rot; P.lidWin = win;
  return { R, P };
}
