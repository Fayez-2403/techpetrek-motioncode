// Paper things on the drafting table, drawn on canvases: resumes, the drafting index sheet, printed code / terminal sheets,
// callout tags and highlighter strokes. Everything is deterministic (seeded) and redrawn only when its state changes.
import * as THREE from 'three';
import { rng } from './util.js';

export const PAL = { paper: '#FBFAF6', table: '#5d6b73', ink: '#1E2430', grid: '#9FB3C8', hi: '#FFD43B', grey: '#9A9DA3', bar: '#D3D5D9' };
export const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

function paperNoise(g, w, h, seed, a = 0.035) {
  const R = rng(seed), id = g.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 255 * a; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
}

// ---------- the drafting table: cartridge paper with a 1 cm / 5 cm grid (one tile = 20 cm) ----------
export function tableTexture() {
  const c = mkCanvas(1024, 1024), g = c.getContext('2d');
  g.fillStyle = PAL.table; g.fillRect(0, 0, 1024, 1024); paperNoise(g, 1024, 1024, 3, 0.05);
  for (let i = 0; i <= 20; i++) { const p = (i / 20) * 1024; g.strokeStyle = i % 5 === 0 ? 'rgba(220,230,236,0.30)' : 'rgba(220,230,236,0.12)'; g.lineWidth = i % 5 === 0 ? 2 : 1;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(1024, p); g.stroke(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- resumes (A4 840 x 1188). No names: the name is a grey bar. Same skill line on every one. ----------
export const RES = { W: 840, H: 1188, skillY: 590, newY: 668 };
export function resumeCanvas(kind, seed, extra = 0) {
  const c = mkCanvas(RES.W, RES.H), g = c.getContext('2d'), R = rng(seed);
  g.fillStyle = PAL.paper; g.fillRect(0, 0, RES.W, RES.H); paperNoise(g, RES.W, RES.H, seed);
  g.fillStyle = PAL.bar; rr(g, 70, 78, 300 + R() * 120, 44, 10); g.fill();
  g.fillStyle = PAL.ink; g.font = '700 38px Archivo'; g.fillText(kind === 'civil' ? 'Civil Engineer' : 'Mechanical Engineer', 70, 176);
  g.fillStyle = '#6B7079'; g.font = '500 25px Archivo'; g.fillText('B.Tech · 2025 · fresher · open to work', 70, 214);
  g.fillStyle = '#C8CBD0'; g.fillRect(70, 244, 700, 3);
  const section = (y, title, n) => { g.fillStyle = PAL.ink; g.font = '800 24px Archivo'; g.fillText(title, 70, y);
    for (let k = 0; k < n; k++) { g.fillStyle = PAL.bar; rr(g, 70, y + 22 + k * 30, 420 + R() * 260, 13, 6); g.fill(); } };
  section(300, 'OBJECTIVE', 3); section(470, 'EDUCATION', 2);
  g.fillStyle = PAL.ink; g.font = '800 24px Archivo'; g.fillText('SKILLS', 70, 548);
  g.font = '700 40px Archivo'; const words = ['AutoCAD', 'SolidWorks', 'Revit'], sep = '  ·  ', spans = []; let x = 70;
  words.forEach((w, i) => { const wd = g.measureText(w).width; g.fillStyle = PAL.ink; g.fillText(w, x, RES.skillY); spans.push({ x0: x - 8, x1: x + wd + 8, y: RES.skillY - 14 }); x += wd; if (i < 2) { g.fillStyle = '#8A8F98'; g.fillText(sep, x, RES.skillY); x += g.measureText(sep).width; } });
  let newSpan = null;
  if (extra > 0) {
    const line = 'Parametric CAD + AI · 3 projects, checked by code';
    g.font = '700 33px Archivo'; const wd = g.measureText(line).width; newSpan = { x0: 62, x1: 70 + wd + 10, y: RES.newY - 12 };
    g.save(); g.beginPath(); g.rect(0, RES.newY - 50, 70 + wd * extra + 2, 70); g.clip(); g.fillStyle = PAL.ink; g.fillText(line, 70, RES.newY); g.restore();
  }
  section(kind === 'civil' ? 760 : 760, 'PROJECTS', 4); section(940, 'INTERNSHIP', 2); section(1060, 'HOBBIES', 1);
  return { c, spans, newSpan };
}

// ---------- the drafting index sheet (back of the hero resume) ----------
export const IDX = { rows: [430, 640, 850], boxX: 690 };
export function indexCanvas() {
  const c = mkCanvas(RES.W, RES.H), g = c.getContext('2d');
  g.fillStyle = '#F7F5EE'; g.fillRect(0, 0, RES.W, RES.H); paperNoise(g, RES.W, RES.H, 21, 0.03);
  g.strokeStyle = 'rgba(110,135,160,0.18)'; g.lineWidth = 1;
  for (let x = 40; x < RES.W - 40; x += 20) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, RES.H - 40); g.stroke(); }
  for (let y = 40; y < RES.H - 40; y += 20) { g.beginPath(); g.moveTo(40, y); g.lineTo(RES.W - 40, y); g.stroke(); }
  g.strokeStyle = PAL.ink; g.lineWidth = 4; g.strokeRect(40, 40, RES.W - 80, RES.H - 80);
  g.fillStyle = PAL.ink; g.font = '900 92px Archivo'; g.fillText('CAD.EXE', 80, 190);
  g.font = '600 30px Archivo'; g.fillStyle = '#4A5260'; g.fillText('3 real projects · free tools + AI · every file checked', 82, 248);
  const rows = [['A', 'Shaft coupling', 'Ø20 → Ø30 · ISO 286 H7 · DIN 6885-1'], ['B', 'DXF plan → IFC BIM', 'one parameter file · DXF ⇄ IFC check'], ['C', 'Electronics enclosure', 'v1 → v2 · clearances · lid fit']];
  rows.forEach(([k, a, b], i) => { const y = IDX.rows[i];
    g.strokeStyle = PAL.ink; g.lineWidth = 3; g.strokeRect(80, y - 70, 92, 92); g.font = '900 64px Archivo'; g.fillStyle = PAL.ink; g.fillText(k, 104, y + 2);
    g.font = '800 40px Archivo'; g.fillText(a, 200, y - 18); g.font = '500 25px JB'; g.fillStyle = '#4A5260'; g.fillText(b, 200, y + 20);
    g.strokeStyle = PAL.ink; g.lineWidth = 3; g.strokeRect(IDX.boxX, y - 58, 70, 70); });
  // title block
  const ty = RES.H - 250; g.lineWidth = 3; g.strokeStyle = PAL.ink; g.strokeRect(40, ty, RES.W - 80, 210);
  g.beginPath(); g.moveTo(40, ty + 70); g.lineTo(RES.W - 40, ty + 70); g.moveTo(460, ty); g.lineTo(460, ty + 70); g.stroke();
  g.fillStyle = PAL.ink; g.font = '800 30px Archivo'; g.fillText('Team Techpe Trek', 64, ty + 46); g.font = '600 24px JB'; g.fillText('drawn: 8 Dec 2026', 484, ty + 46);
  g.font = '700 25px Archivo'; g.fillStyle = '#3A4250';
  ['EDUCATIONAL PROTOTYPES · no strength / FEA check', 'engineering review needed before any manufacture', 'kernel: Manifold (mesh) · formats: STL 3MF GLB DXF IFC'].forEach((l, i) => g.fillText(l, 64, ty + 112 + i * 34));
  return c;
}

// ---------- a printed sheet: a file name on top, mono lines, highlighted lines, lines typed in one by one ----------
export function sheetCanvas(title, lines, { n = lines.length, hl = [], w = 1200, fs = 30, lh = 1.5, pad = 44, sub = '' } = {}) {
  const h = Math.round(pad * 2 + 70 + lines.length * fs * lh + (sub ? 40 : 0)), c = mkCanvas(w, h), g = c.getContext('2d');
  g.fillStyle = '#FDFCF8'; g.fillRect(0, 0, w, h); paperNoise(g, w, h, title.length * 7, 0.025);
  g.fillStyle = PAL.ink; g.font = `800 ${Math.round(fs * 1.05)}px JB`; g.fillText(title, pad, pad + fs);
  g.fillStyle = '#C9CCD1'; g.fillRect(pad, pad + fs + 18, w - pad * 2, 3);
  lines.forEach((l, i) => { if (i >= n) return; const y = pad + 70 + (i + 1) * fs * lh - fs * 0.35;
    const k = hl.find((q) => q[0] === i); if (k) { g.globalAlpha = 0.8 * k[1]; g.fillStyle = PAL.hi; g.fillRect(pad - 8, y - fs * 1.02, Math.min(w - pad * 2 + 16, 18 + g.measureText(l).width * 1.0 + 0), fs * 1.36); g.globalAlpha = 1; }
    g.fillStyle = l.startsWith('$') ? '#3A6EA5' : PAL.ink; g.font = `${l.startsWith('$') ? 700 : 500} ${fs}px JB`; g.fillText(l, pad, y); });
  if (sub) { g.fillStyle = '#6B7079'; g.font = `600 ${Math.round(fs * 0.8)}px Archivo`; g.fillText(sub, pad, h - pad * 0.7); }
  return c;
}

// ---------- a callout tag (sprite): ink on white, a yellow bar on the left ----------
export function tagCanvas(lines, { fs = 54, w = 0, hiBar = true } = {}) {
  const t = mkCanvas(8, 8).getContext('2d'); t.font = `800 ${fs}px Archivo`;
  const ww = w || Math.ceil(Math.max(...lines.map((l, i) => { t.font = `${i ? 600 : 800} ${i ? fs * 0.7 : fs}px ${i ? 'JB' : 'Archivo'}`; return t.measureText(l).width; })) + fs * 1.3);
  const h = Math.ceil(fs * 1.5 + (lines.length - 1) * fs * 0.95), c = mkCanvas(ww, h), g = c.getContext('2d');
  g.fillStyle = 'rgba(253,252,248,0.97)'; rr(g, 0, 0, ww, h, fs * 0.22); g.fill(); g.strokeStyle = 'rgba(30,36,48,0.85)'; g.lineWidth = 3; rr(g, 1.5, 1.5, ww - 3, h - 3, fs * 0.22); g.stroke();
  if (hiBar) { g.fillStyle = PAL.hi; g.fillRect(0, 0, fs * 0.28, h); }
  lines.forEach((l, i) => { g.fillStyle = PAL.ink; g.font = `${i ? 600 : 800} ${i ? fs * 0.7 : fs}px ${i ? 'JB' : 'Archivo'}`; g.fillText(l, fs * 0.62, fs * 1.08 + i * fs * 0.95); });
  return c;
}

// ---------- the highlighter: a ragged yellow stroke (alpha in the canvas) ----------
export function strokeCanvas(seed = 1) {
  const c = mkCanvas(512, 96), g = c.getContext('2d'), R = rng(seed);
  g.fillStyle = '#fff';
  for (let k = 0; k < 7; k++) { g.globalAlpha = 0.16; g.beginPath(); g.moveTo(6 + R() * 8, 14 + R() * 8); g.lineTo(506 - R() * 10, 12 + R() * 10); g.lineTo(504 - R() * 8, 84 - R() * 10); g.lineTo(4 + R() * 10, 82 - R() * 8); g.closePath(); g.fill(); }
  g.globalAlpha = 1; return c;
}
export function tickCanvas() {
  const c = mkCanvas(256, 256), g = c.getContext('2d');
  g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 38; g.beginPath(); g.moveTo(40, 140); g.lineTo(104, 206); g.lineTo(222, 46); g.stroke();
  return c;
}
// the rubber stamp at the end: "CAD" in a box
export function stampCanvas(word) {
  const c = mkCanvas(640, 300), g = c.getContext('2d');
  g.strokeStyle = '#fff'; g.lineWidth = 22; rr(g, 16, 16, 608, 268, 28); g.stroke();
  g.fillStyle = '#fff'; g.font = '900 190px Archivo'; g.textAlign = 'center'; g.fillText(word, 320, 222);
  const id = g.getImageData(0, 0, 640, 300), R = rng(5); for (let i = 3; i < id.data.length; i += 4) if (R() < 0.18) id.data[i] *= 0.35; g.putImageData(id, 0, 0);
  return c;
}
