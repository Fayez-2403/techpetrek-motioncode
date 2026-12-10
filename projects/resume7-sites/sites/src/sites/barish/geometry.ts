// Barish K1: every part is built here in code (no downloaded models). Units are centimetres.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const U = 1.905;                 // one key unit, 19.05 mm
export const CAP = { gap: 0.07, h: 0.78, baseY: 0.45, inset: 0.27, travel: 0.36, rTop: 0.12, rcBase: 0.13, rcTop: 0.2, dish: 0.045 };
export const CASE = { W: 32.6, D: 13.9, Hf: 2.1, Hb: 3.4, R: 0.75 };
export const WELL = { W: 30.98, D: 12.42, R: 0.32 };
export const RIM_ABOVE_PLATE = 0.6;
export const TILT = Math.atan((CASE.Hb - CASE.Hf) / CASE.D);

export type KeyDef = { label: string; w: number; x: number; z: number; row: number; kind: 'alpha' | 'mod' | 'fn' | 'arrow' | 'knob' | 'space' };

// A real 75 % layout (16 u wide, function row lifted 0.25 u): 82 keys and a rotary knob.
export function buildLayout(): KeyDef[] {
  const A = (s: string) => s.split('').map((c) => [c, 1] as [string, number]);
  const rows: (number | [string, number])[][] = [
    [['esc', 1], 0.25, ['F1', 1], ['F2', 1], ['F3', 1], ['F4', 1], 0.25, ['F5', 1], ['F6', 1], ['F7', 1], ['F8', 1], 0.25, ['F9', 1], ['F10', 1], ['F11', 1], ['F12', 1], 0.25, ['del', 1], ['KNOB', 1]],
    [...A('`1234567890-='), ['backspace', 2], ['home', 1]],
    [['tab', 1.5], ...A('QWERTYUIOP[]'), ['\\', 1.5], ['pg up', 1]],
    [['caps', 1.75], ...A("ASDFGHJKL;'"), ['enter', 2.25], ['pg dn', 1]],
    [['shift', 2.25], ...A('ZXCVBNM,./'), ['shift', 1.75], ['UP', 1], ['end', 1]],
    [['ctrl', 1.25], ['opt', 1.25], ['cmd', 1.25], ['SPACE', 6.25], ['cmd', 1], ['fn', 1], ['ctrl', 1], ['LEFT', 1], ['DOWN', 1], ['RIGHT', 1]],
  ];
  const keys: KeyDef[] = [];
  const total = 6.25 * U;
  rows.forEach((row, r) => {
    let x = -8 * U;
    const z = -total / 2 + (r === 0 ? 0.5 : r + 0.75) * U;
    for (const item of row) {
      if (typeof item === 'number') { x += item * U; continue; }
      const [label, w] = item;
      const kind: KeyDef['kind'] = label === 'KNOB' ? 'knob' : label === 'SPACE' ? 'space'
        : ['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(label) ? 'arrow' : /^F\d+$/.test(label) ? 'fn' : label.length === 1 ? 'alpha' : 'mod';
      keys.push({ label, w, x: x + (w * U) / 2, z, row: r, kind });
      x += w * U;
    }
  });
  return keys;
}

// A rounded-rectangle loop with a fixed point count, so lofted rings connect one to one.
const NC = 7, NS = 3, LOOP = 4 * (NC + NS);
function loop(a: number, b: number, rc: number, y: number, out: number[]) {
  rc = Math.min(rc, a * 0.98, b * 0.98);
  const cx = [a - rc, -(a - rc), -(a - rc), a - rc], cz = [b - rc, b - rc, -(b - rc), -(b - rc)];
  for (let c = 0; c < 4; c++) {
    for (let i = 0; i < NC; i++) {
      const ang = (c * Math.PI) / 2 + (i / (NC - 1)) * (Math.PI / 2) * (NC - 1) / NC;
      out.push(cx[c] + rc * Math.cos(ang), y, cz[c] + rc * Math.sin(ang));
    }
    // straight run from this corner's end to the next corner's start
    const ang1 = ((c + 1) * Math.PI) / 2;
    const ex = cx[c] + rc * Math.cos(ang1), ez = cz[c] + rc * Math.sin(ang1);
    const n = (c + 1) % 4, sx = cx[n] + rc * Math.cos(ang1), sz = cz[n] + rc * Math.sin(ang1);
    for (let i = 0; i < NS; i++) { const u = (i + 0.5) / NS; out.push(ex + (sx - ex) * u, y, ez + (sz - ez) * u); }
  }
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Uniform-profile glass keycap: tapered skirt, rounded top edge, spherical dish. Base at y=0, open underneath.
export function keycapGeometry(wu: number) {
  const W = wu * U - CAP.gap, D = U - CAP.gap, { h, inset, rTop, dish } = CAP;
  const A = W / 2, B = D / 2, a = A - inset, b = B - inset;
  const pos: number[] = [];
  const rings: number[] = [];
  const ring = (ha: number, hb: number, rc: number, y: number) => { rings.push(pos.length / 3); loop(ha, hb, rc, y, pos); };
  // skirt
  const wallTop = h - rTop;
  for (let i = 0; i <= 2; i++) {
    const s = (i / 2) * (wallTop / h);
    ring(A - (A - a - rTop) * (s * h / wallTop), B - (B - b - rTop) * (s * h / wallTop), CAP.rcBase + (CAP.rcTop - CAP.rcBase) * s, s * h);
  }
  // rounded top edge
  for (let i = 1; i <= 5; i++) {
    const phi = (i / 5) * (Math.PI / 2);
    ring(a + rTop * Math.cos(phi), b + rTop * Math.cos(phi), CAP.rcTop + rTop * Math.cos(phi) * 0.5, wallTop + rTop * Math.sin(phi));
  }
  // dished top: concentric rings to the centre
  const K = 7;
  for (let j = 1; j <= K; j++) {
    const f = 1 - j / (K + 0.6);
    ring(a * f, b * f, CAP.rcTop * f, h - dish * (1 - f * f));
  }
  const centre = pos.length / 3; pos.push(0, h - dish, 0);
  const idx: number[] = [];
  for (let r = 0; r < rings.length - 1; r++) {
    const s0 = rings[r], s1 = rings[r + 1];
    for (let i = 0; i < LOOP; i++) { const j = (i + 1) % LOOP; idx.push(s0 + i, s1 + i, s0 + j, s0 + j, s1 + i, s1 + j); }
  }
  const last = rings[rings.length - 1];
  for (let i = 0; i < LOOP; i++) idx.push(last + i, centre, last + ((i + 1) % LOOP));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the winding must face out: the dish centre has to point up
  if (g.attributes.normal.getY(centre) < 0) {
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    g.setIndex(idx); g.computeVertexNormals();
  }
  // legend UVs: a top-down projection where [0,1] covers the flat top
  const uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = pos[i * 3] / (2 * a) + 0.5; uv[i * 2 + 1] = 0.5 - pos[i * 3 + 2] / (2 * b); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.userData = { a, b, A, B };
  return g;
}

export function roundedRectShape(w: number, d: number, r: number, s = new THREE.Shape()) {
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Wedge case: an extruded frame with a machined chamfer, flat bottom, top sloping up to the back.
export function caseGeometry() {
  const bevel = 0.14;
  const outer = roundedRectShape(CASE.W - 2 * bevel, CASE.D - 2 * bevel, CASE.R);
  const hole = new THREE.Path();
  const inner = roundedRectShape(WELL.W + 2 * bevel, WELL.D + 2 * bevel, WELL.R + bevel);
  hole.setFromPoints(inner.getPoints(12)); outer.holes.push(hole);
  const g0 = new THREE.ExtrudeGeometry(outer, { depth: CASE.Hf - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 12 });
  let g: THREE.BufferGeometry = g0;
  g.rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox!.min.y, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), z = p.getZ(i);
    if (y > CASE.Hf * 0.5) p.setY(i, y + (CASE.Hb - CASE.Hf) * (CASE.D / 2 - z) / CASE.D);
  }
  g = toCreasedNormals(g, 0.62);   // smooth the plan curves, keep the 45-degree chamfer crisp
  return g;
}

// The knurled aluminium knob.
export function knobGeometry() {
  const g = new THREE.CylinderGeometry(0.72, 0.74, 0.95, 96, 1, false);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
    if (Math.abs(p.getY(i)) < 0.47 && r > 0.6) {
      const ang = Math.atan2(z, x), k = 1 + 0.022 * Math.sign(Math.sin(ang * 48));
      p.setX(i, x * k); p.setZ(i, z * k);
    }
  }
  g.computeVertexNormals();
  g.translate(0, 0.475, 0);
  return g;
}

// Draw one key's legend into a transmission mask: white = clear glass, black = etched legend.
export function legendTexture(k: KeyDef, topW: number, topD: number, font: string, invert = false) {
  const H = 160, Wpx = Math.round((H * topW) / topD);
  const c = document.createElement('canvas'); c.width = Wpx; c.height = H;
  const g = c.getContext('2d')!;
  const bg = invert ? '#000' : '#fff', fg = invert ? '#fff' : '#000';
  g.fillStyle = bg; g.fillRect(0, 0, Wpx, H);
  g.fillStyle = fg; g.strokeStyle = fg;
  const L = k.label;
  if (k.kind === 'alpha') {
    g.font = `600 ${L.match(/[A-Z0-9]/) ? 74 : 84}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(L, Wpx / 2, H * 0.53);
  } else if (k.kind === 'fn') {
    g.font = `500 42px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L, Wpx / 2, H * 0.53);
  } else if (k.kind === 'mod') {
    g.font = `500 ${L.length > 6 ? 31 : 36}px ${font}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(L, H * 0.16, H * 0.8);
  } else if (k.kind === 'arrow') {
    g.save(); g.translate(Wpx / 2, H / 2);
    g.rotate({ UP: 0, RIGHT: Math.PI / 2, DOWN: Math.PI, LEFT: -Math.PI / 2 }[L as 'UP'] ?? 0);
    g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, 26); g.lineTo(0, -26); g.moveTo(-17, -9); g.lineTo(0, -26); g.lineTo(17, -9); g.stroke();
    g.restore();
  } else if (k.kind === 'space') {
    g.font = `600 30px ${font}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
    g.fillText('barish', Wpx - H * 0.2, H * 0.8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// Soft radial texture (LED glow, contact shadow, splash ring).
export function radialTexture(kind: 'glow' | 'shadow' | 'ring') {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!, r = S / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  if (kind === 'glow') { grad.addColorStop(0, '#fff'); grad.addColorStop(0.25, 'rgba(255,255,255,0.75)'); grad.addColorStop(0.6, 'rgba(255,255,255,0.18)'); grad.addColorStop(1, 'rgba(255,255,255,0)'); }
  else if (kind === 'shadow') { grad.addColorStop(0, 'rgba(0,0,0,0.9)'); grad.addColorStop(0.55, 'rgba(0,0,0,0.55)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); }
  else { grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(0.62, 'rgba(255,255,255,0)'); grad.addColorStop(0.8, 'rgba(255,255,255,1)'); grad.addColorStop(0.9, 'rgba(255,255,255,0.3)'); grad.addColorStop(1, 'rgba(255,255,255,0)'); }
  g.fillStyle = grad; g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Helix spring for the exploded switch.
export function springGeometry() {
  class Helix extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, v = new THREE.Vector3()) { const a = t * Math.PI * 2 * 7.5; return v.set(Math.cos(a) * 0.2, t * 0.95, Math.sin(a) * 0.2); }
  }
  return new THREE.TubeGeometry(new Helix(), 420, 0.022, 6, false);
}
