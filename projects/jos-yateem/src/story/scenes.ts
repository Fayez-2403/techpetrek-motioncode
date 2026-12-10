// @ts-nocheck
// "Late": six faceless ink-illustration scenes for the Journals of Sunnah orphan reel, on one 1080x1920 canvas.
// Nobody has eyes, a nose, lips or a mouth (the user's rule, 8 Dec 2026): the boy and his Dadi are seen from behind,
// as a backlit silhouette, or as hands. Every frame is a pure function of t; the one random thing (the crack network)
// is seeded. All times come from src/config/yateem.json (scripts/data.py): the reference's cut frames and the
// recitation's Scribe word times.
//   form_father  0.00- 3.93  top-down: a small hand writes "Late" before the father's name, then the name
//   form_mother  3.93- 7.63  "Late" again for the mother; the pencil stops; a drop lands; pull back: he sits alone;
//                             red cracks spread across his back on «لَنَا بِهِۦ»
//   night_dua    7.63-11.77  night, prayer mat, hands raised, cracks pulsing; the door opens on «وَٱرْحَمْنَآ»
//   dadi_hand   11.77-14.63  macro: her old hand settles on his back; the cracks turn gold from her palm on «أَنتَ»,
//                             jasmine opens along them on «مَوْلَىٰنَا»
//   gate        14.63-18.27  morning: Dadi writes her name as Guardian; his small hand settles on hers
//   walk        18.27-20.32  they walk to the school gate, his back lit gold, she carries his bag

const TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => cl((v - a) / (b - a));
const io = (t) => { t = cl(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const out3 = (t) => 1 - Math.pow(1 - cl(t), 3);
const out5 = (t) => 1 - Math.pow(1 - cl(t), 5);
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const P = {
  ink: '#2a211c', print: '#2f3a48', pencil: '#45444c', pen: '#1d3c8c',
  paper: '#f6efdf', wood: '#6e4327', woodL: '#8d5a34', woodD: '#4a2b17',
  navy: '#2c3960', navyL: '#3d4c7a', navyD: '#1a2240', shirt: '#efe9dd',
  skinB: '#c08558', skinBL: '#d79d70', skinBD: '#93603d',
  skinO: '#a9734f', skinOL: '#c08a63', skinOD: '#7f5236',
  hair: '#1a1411', hairL: '#4a382c',
  dup: '#ece5d6', dupSh: '#c9bea8', kam: '#8a809e', kamD: '#665d7c', shalwar: '#e3dccb',
  trou: '#5b5f67', trouD: '#3f4248', shoe: '#1d1a19',
};
const RED = [200, 52, 40], RED_HOT = [255, 128, 88], GOLD = [236, 196, 104], GOLD_HOT = [255, 244, 206];
const mixc = (a, b, m) => a.map((v, i) => Math.round(lerp(v, b[i], m)));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${cl(a)})`;

// ---------- primitives ----------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
function fs(ctx, fill, lw = 0, stroke = P.ink) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function ln(ctx, x1, y1, x2, y2, lw, col) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }
function smooth(ctx, pts, closed = true) {
  const n = pts.length; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  const N = closed ? n : n - 1;
  for (let i = 0; i < N; i++) {
    const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) ctx.closePath();
}
function glow(ctx, x, y, r, c, a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
const font = (w, px, fam, it = false) => `${it ? 'italic ' : ''}${w} ${px}px ${fam}`;
const SERIF = '"Cormorant Garamond", serif', HAND = 'Kalam, cursive';

// ---------- the burden: one seeded crack network in "back units" (collar centre = 0,0; half shoulder = 1) ----------
const inBack = (x, y) => y > 0.05 && y < 1.44 && Math.abs(x) < 0.9 - 0.06 * y;
const CR = (() => {
  const R = mulberry32(2286), segs = [], nodes = [];
  function grow(x, y, ang, len, gen, d) {
    let px = x, py = y;
    for (let i = 0; i < len; i++) {
      ang += (R() - 0.5) * 0.75;
      const step = 0.06 * (1 - gen * 0.16) * (0.7 + R() * 0.6);
      const nx = px + Math.cos(ang) * step, ny = py + Math.sin(ang) * step;
      if (!inBack(nx, ny)) break;
      segs.push({ x0: px, y0: py, x1: nx, y1: ny, d0: d, len: step, gen });
      d += step; px = nx; py = ny;
      if (gen <= 1 && i % 3 === 2) nodes.push({ x: px, y: py, d, s: 0.75 + R() * 0.5, rot: R() * TAU });
      if (gen < 3 && R() < 0.3) grow(px, py, ang + (R() < 0.5 ? -1 : 1) * (0.55 + R() * 0.6), Math.max(2, Math.floor(len * 0.55)), gen + 1, d);
    }
  }
  const O = [0.06, 0.52];
  [-2.55, -1.7, -0.62, 0.3, 1.2, 1.95, 2.75].forEach((a) => grow(O[0], O[1], a + (R() - 0.5) * 0.25, 9 + Math.floor(R() * 6), 0, 0));
  return { segs, nodes, O, maxD: Math.max(...segs.map((s) => s.d0 + s.len)) };
})();

/** o: grow 0..1, heat 0..1+, gold {x,y,r} in back units, wScale, clip(ctx) in back units */
function drawCracks(ctx, cx, cy, s, o) {
  const G = (o.grow ?? 1) * CR.maxD + 1e-6, heat = o.heat ?? 1, gold = o.gold, ws = o.wScale ?? 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  if (o.clip) { o.clip(ctx); ctx.clip(); }
  const NB = 6, paths = [];
  for (let b = 0; b < NB; b++) paths.push([new Path2D(), new Path2D(), new Path2D(), new Path2D()]);
  for (const g of CR.segs) {
    if (g.d0 >= G) continue;
    const f = cl((G - g.d0) / g.len), x1 = lerp(g.x0, g.x1, f), y1 = lerp(g.y0, g.y1, f);
    let m = 0;
    if (gold) m = cl((gold.r - Math.hypot((g.x0 + x1) / 2 - gold.x, (g.y0 + y1) / 2 - gold.y)) / 0.2);
    const p = paths[Math.round(m * (NB - 1))][Math.min(3, g.gen)];
    p.moveTo(g.x0, g.y0); p.lineTo(x1, y1);
  }
  const W = [0.026, 0.017, 0.011, 0.0075].map((w) => Math.max(w * ws, 1.2 / s));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let b = 0; b < NB; b++) for (let k = 0; k < 4; k++) { ctx.lineWidth = W[k] * 1.9; ctx.strokeStyle = 'rgba(12,7,5,.8)'; ctx.stroke(paths[b][k]); }
  ctx.globalCompositeOperation = 'lighter';
  for (let b = 0; b < NB; b++) {
    const m = b / (NB - 1), col = mixc(RED, GOLD, m), hot = mixc(RED_HOT, GOLD_HOT, m), h = heat * (1 + 0.08 * m);
    for (let k = 0; k < 4; k++) {
      ctx.lineWidth = W[k] * 7; ctx.strokeStyle = rgba(col, 0.09 * h); ctx.stroke(paths[b][k]);
      ctx.lineWidth = W[k] * 2.8; ctx.strokeStyle = rgba(col, 0.28 * h); ctx.stroke(paths[b][k]);
      ctx.lineWidth = W[k] * 1.1; ctx.strokeStyle = rgba(col, 0.95 * Math.min(1, h)); ctx.stroke(paths[b][k]);
      ctx.lineWidth = W[k] * 0.42; ctx.strokeStyle = rgba(hot, (0.9 - 0.2 * m) * Math.min(1, h)); ctx.stroke(paths[b][k]);
    }
  }
  ctx.restore();
}
/** jasmine on the crack nodes; open(node) -> 0..1 */
function drawJasmine(ctx, cx, cy, s, open, size = 0.085) {
  for (const n of CR.nodes) {
    const k = open(n); if (k <= 0) continue;
    const x = cx + n.x * s, y = cy + n.y * s, r = size * s * n.s;
    glow(ctx, x, y, r * 2.4, GOLD, 0.25 * out3(k));
    ctx.save(); ctx.translate(x, y); ctx.rotate(n.rot);
    const e = out3(k), sc = r * (0.3 + 0.7 * e), lw = Math.max(1, sc * 0.07);
    for (const a of [0.5, 2.5]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(sc * 0.2, 0); ctx.quadraticCurveTo(sc * 0.95, -sc * 0.42 * e, sc * (0.4 + 1.25 * e), 0); ctx.quadraticCurveTo(sc * 0.95, sc * 0.42 * e, sc * 0.2, 0); fs(ctx, '#5e8a48', lw, 'rgba(28,40,18,.85)'); ctx.restore(); }
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.rotate(i * TAU / 5 + (1 - e) * 0.9);
      ell(ctx, 0, -sc * (0.12 + 0.48 * e), sc * (0.17 + 0.1 * e), sc * (0.2 + 0.36 * e)); fs(ctx, '#fffaf0', lw, 'rgba(110,92,64,.75)');
      ctx.restore();
    }
    ell(ctx, 0, 0, sc * 0.14, sc * 0.14); fs(ctx, '#efcf73', 0);
    ctx.restore();
  }
}

// ---------- the boy, from behind (local units: collar centre 0,0; 1 = half shoulder width) ----------
function torsoPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-0.27, -0.03);
  ctx.bezierCurveTo(-0.52, -0.02, -0.83, 0.03, -0.94, 0.17);
  ctx.bezierCurveTo(-1.02, 0.3, -1.0, 0.62, -0.96, 0.92);
  ctx.bezierCurveTo(-0.93, 1.16, -0.9, 1.4, -0.87, 1.56);
  ctx.quadraticCurveTo(0, 1.65, 0.87, 1.56);
  ctx.bezierCurveTo(0.9, 1.4, 0.93, 1.16, 0.96, 0.92);
  ctx.bezierCurveTo(1.0, 0.62, 1.02, 0.3, 0.94, 0.17);
  ctx.bezierCurveTo(0.83, 0.03, 0.52, -0.02, 0.27, -0.03);
  ctx.closePath();
}
function sweater(ctx, lw, warm = 0, moon = 0) {
  torsoPath(ctx); ctx.fillStyle = vgrad(ctx, -0.05, 1.6, [[0, P.navyL], [0.55, P.navy], [1, P.navyD]]); ctx.fill();
  ctx.save(); torsoPath(ctx); ctx.clip();
  for (let x = -0.95; x <= 0.95; x += 0.065) ln(ctx, x, 0.08, x * 0.93, 1.6, lw * 0.5, 'rgba(10,14,30,.22)');
  ctx.fillStyle = 'rgba(12,16,34,.35)'; ctx.fillRect(-1.1, 1.42, 2.2, 0.3);
  for (let x = -0.95; x <= 0.95; x += 0.035) ln(ctx, x, 1.43, x, 1.62, lw * 0.45, 'rgba(120,135,180,.16)');
  ln(ctx, -1, 1.42, 1, 1.42, lw * 0.7, 'rgba(8,10,24,.45)');
  if (warm > 0) { const g = ctx.createLinearGradient(1.1, 0, 0.1, 0.6); g.addColorStop(0, `rgba(255,190,120,${0.32 * warm})`); g.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = g; ctx.fillRect(-1.2, -0.2, 2.4, 2); }
  if (moon > 0) { const g = ctx.createLinearGradient(-1.1, 0, -0.2, 0.4); g.addColorStop(0, `rgba(150,185,235,${0.28 * moon})`); g.addColorStop(1, 'rgba(150,185,235,0)'); ctx.fillStyle = g; ctx.fillRect(-1.2, -0.2, 2.4, 2); }
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0, 0.0, 0.55, 0.1, 0, 0, TAU); ctx.fill();
  ctx.restore();
  torsoPath(ctx); fs(ctx, null, lw);
}
function collarNeck(ctx, lw, skin, skinD) {
  rr(ctx, -0.17, -0.34, 0.34, 0.36, 0.08); ctx.fillStyle = vgrad(ctx, -0.34, 0.02, [[0, skinD], [1, skin]]); ctx.fill(); fs(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(-0.33, -0.02); ctx.quadraticCurveTo(0, -0.13, 0.33, -0.02); ctx.lineTo(0.3, 0.06); ctx.quadraticCurveTo(0, -0.03, -0.3, 0.06); ctx.closePath(); fs(ctx, P.shirt, lw);
  ctx.beginPath(); ctx.moveTo(-0.37, 0.03); ctx.quadraticCurveTo(0, -0.06, 0.37, 0.03); ctx.lineTo(0.36, 0.1); ctx.quadraticCurveTo(0, 0.02, -0.36, 0.1); ctx.closePath(); fs(ctx, P.navyD, lw);
}
function headBack(ctx, cx, cy, rx, ry, lw, skin, rim = null) {
  for (const sd of [-1, 1]) {
    ell(ctx, cx + sd * rx * 0.95, cy + ry * 0.14, rx * 0.17, ry * 0.25, sd * 0.2); fs(ctx, skin, lw);
    ctx.beginPath(); ctx.ellipse(cx + sd * rx * 0.98, cy + ry * 0.14, rx * 0.08, ry * 0.15, sd * 0.2, sd > 0 ? -1.3 : TAU / 2 - 1.3, sd > 0 ? 1.3 : TAU / 2 + 1.3); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = 'rgba(60,30,20,.5)'; ctx.stroke();
  }
  const pts = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU, b = Math.max(0, Math.sin(a));
    const jag = b > 0.75 ? (i % 2 ? -0.07 : 0.0) : 0;
    pts.push([cx + Math.cos(a) * rx * (1 - 0.06 * b), cy + Math.sin(a) * ry * (1 - 0.06 * b) + jag * ry]);
  }
  smooth(ctx, pts);
  const g = ctx.createRadialGradient(cx - rx * 0.35, cy - ry * 0.5, rx * 0.05, cx, cy, rx * 1.15);
  g.addColorStop(0, P.hairL); g.addColorStop(0.55, P.hair); g.addColorStop(1, '#0f0b09'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); smooth(ctx, pts); ctx.clip();
  const wx = cx + rx * 0.1, wy = cy - ry * 0.32;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    ctx.beginPath(); ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + Math.cos(a + 0.9) * rx * 0.45, wy + Math.sin(a + 0.9) * ry * 0.45, wx + Math.cos(a + 0.35) * rx * 1.25, wy + Math.sin(a + 0.35) * ry * 1.3);
    ctx.lineWidth = lw * 0.55; ctx.strokeStyle = 'rgba(150,120,100,.2)'; ctx.stroke();
  }
  ell(ctx, cx - rx * 0.28, cy - ry * 0.45, rx * 0.5, ry * 0.2, -0.55); ctx.fillStyle = 'rgba(255,236,214,.08)'; ctx.fill();
  if (rim) { ctx.lineWidth = rx * 0.12; ctx.strokeStyle = rim; smooth(ctx, pts); ctx.stroke(); }
  ctx.restore();
  smooth(ctx, pts); fs(ctx, null, lw);
}
/** the seated boy, hands in his lap, head a little bowed. (x,y) collar centre in px, s px per unit */
function boySeated(ctx, x, y, s, o) {
  const lw = 3.2 / s;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) { // sleeves down his sides
    ctx.beginPath(); ctx.moveTo(sd * 0.8, 0.12); ctx.quadraticCurveTo(sd * 1.13, 0.4, sd * 1.08, 1.1); ctx.lineTo(sd * 0.86, 1.16); ctx.quadraticCurveTo(sd * 0.9, 0.5, sd * 0.7, 0.2); ctx.closePath(); fs(ctx, P.navy, lw);
  }
  sweater(ctx, lw, o.warm ?? 0.7, 0);
  ctx.restore();
  if (o.grow > 0) drawCracks(ctx, x, y, s, { grow: o.grow, heat: o.heat, clip: torsoPath });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  collarNeck(ctx, lw, P.skinB, P.skinBD);
  headBack(ctx, 0, -0.5 + 0.04 * (o.bow ?? 0), 0.47, 0.53, lw, P.skinB, 'rgba(255,200,140,.18)');
  ctx.restore();
}
function cuppedHand(ctx, x, y, sd, lw) { // the back of a small hand raised in dua, fingers up, thumb toward his face
  ctx.save(); ctx.translate(x, y); ctx.rotate(sd * 0.3); ctx.scale(sd * 1.25, 1.25);
  smooth(ctx, [[0.12, 0.2], [0.16, 0.0], [0.15, -0.2], [0.11, -0.33], [0.04, -0.37], [-0.03, -0.35], [-0.09, -0.27], [-0.12, -0.13], [-0.19, -0.1], [-0.22, -0.01], [-0.15, 0.09], [-0.11, 0.2]]);
  ctx.fillStyle = vgrad(ctx, -0.37, 0.2, [[0, P.skinBL], [1, P.skinBD]]); ctx.fill(); fs(ctx, null, lw / 1.25);
  for (const fx of [-0.05, 0.02, 0.09]) ln(ctx, fx, -0.34, fx * 0.9, -0.17, lw * 0.6, 'rgba(90,50,30,.5)');
  ctx.restore();
}
/** the boy kneeling on the mat, hands raised in dua (from behind) */
function boyKneel(ctx, x, y, s, o) {
  const lw = 3.2 / s;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // folded legs and the soles of his feet
  ctx.beginPath(); ctx.moveTo(-0.98, 1.28); ctx.quadraticCurveTo(-1.08, 1.9, -0.4, 1.98); ctx.lineTo(0.4, 1.98); ctx.quadraticCurveTo(1.08, 1.9, 0.98, 1.28); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, 1.3, 2, [[0, P.trou], [1, P.trouD]]); ctx.fill(); fs(ctx, null, lw);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * 0.36, 1.98); ctx.rotate(sd * 0.25);
    ell(ctx, 0, 0, 0.2, 0.12); fs(ctx, P.skinBL, lw);
    for (let i = 0; i < 4; i++) { ell(ctx, -0.12 + i * 0.07, 0.1, 0.035, 0.03); fs(ctx, P.skinBL, lw * 0.7); }
    ln(ctx, -0.1, -0.02, 0.1, -0.03, lw * 0.6, 'rgba(120,70,40,.4)');
    ctx.restore();
  }
  const lift = o.lift ?? 1, trem = o.trem ?? 0;
  for (const sd of [-1, 1]) { // forearms + hands (in front of him, so behind his body in this view); they rise into the dua
    const hy = lerp(0.42, -0.3, lift) + trem * Math.sin(o.t * 7.3 + sd), hx = sd * lerp(0.98, 0.8, lift);
    ctx.beginPath(); ctx.moveTo(sd * 1.12, 0.62); ctx.quadraticCurveTo(sd * 1.04, lerp(0.5, 0.18, lift), sd * lerp(1.0, 0.84, lift), hy + 0.18); ctx.lineWidth = 0.24; ctx.strokeStyle = P.ink; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 0.24 - lw * 2; ctx.strokeStyle = P.navy; ctx.stroke();
    if (hy < 0.36) cuppedHand(ctx, hx, hy, sd, lw);
  }
  for (const sd of [-1, 1]) { // upper arms (sleeves) out to the elbows
    ctx.beginPath(); ctx.moveTo(sd * 0.78, 0.1); ctx.quadraticCurveTo(sd * 1.12, 0.22, sd * 1.22, 0.62); ctx.lineTo(sd * 1.0, 0.7); ctx.quadraticCurveTo(sd * 0.92, 0.42, sd * 0.7, 0.3); ctx.closePath(); fs(ctx, P.navy, lw);
  }
  sweater(ctx, lw, o.warm ?? 0, o.moon ?? 0.8);
  ctx.restore();
  drawCracks(ctx, x, y, s, { grow: 1, heat: o.heat, clip: torsoPath, gold: o.gold });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  collarNeck(ctx, lw, P.skinB, P.skinBD);
  headBack(ctx, 0, -0.44, 0.47, 0.5, lw, P.skinB, o.rim);
  ctx.restore();
}

// ---------- hands ----------
// a right hand, palm down, traced as one outline (wrist at 0,0; fingers along +y; thumb on the +x side; 1 = hand width)
const HAND_OUT = [[-0.40, -0.05], [-0.46, 0.30], [-0.50, 0.68], [-0.53, 0.98], [-0.56, 1.22], [-0.55, 1.40], [-0.50, 1.50], [-0.42, 1.50], [-0.37, 1.40],
  [-0.33, 1.18], [-0.33, 1.45], [-0.31, 1.64], [-0.25, 1.72], [-0.17, 1.71], [-0.13, 1.62], [-0.10, 1.24], [-0.09, 1.55], [-0.07, 1.76], [-0.01, 1.84],
  [0.07, 1.83], [0.11, 1.74], [0.13, 1.25], [0.15, 1.55], [0.18, 1.70], [0.24, 1.75], [0.31, 1.72], [0.34, 1.60], [0.37, 1.35], [0.40, 1.10], [0.43, 0.92],
  [0.53, 1.00], [0.64, 1.10], [0.73, 1.22], [0.80, 1.27], [0.86, 1.22], [0.84, 1.12], [0.76, 0.95], [0.66, 0.70], [0.55, 0.40], [0.47, 0.10], [0.42, -0.05]];
const FINGERS = [[-0.46, 1.50], [-0.22, 1.72], [0.03, 1.84], [0.25, 1.75]];   // centre x, tip y (little .. index)
/** a flat hand, palm down, seen from above. Wrist at (x,y); the fingers point along rot (0 = +y). s = hand width px */
function flatHand(ctx, x, y, s, rot, o) {
  const old = o.old, skin = old ? P.skinO : P.skinB, skinL = old ? P.skinOL : P.skinBL, skinD = old ? P.skinOD : P.skinBD;
  const lw = 3.2 / s, fl = old ? 1 : 0.8;
  const tr = ([px, py]) => [px * (old ? 1 : 1.05), py > 0.9 ? 0.9 + (py - 0.9) * fl : py];
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (old) { // her kameez sleeve back up the arm, and a thin gold bangle
    ctx.beginPath(); ctx.moveTo(-0.54, 0.06); ctx.lineTo(-0.7, -3.4); ctx.lineTo(0.74, -3.4); ctx.lineTo(0.58, 0.06); ctx.quadraticCurveTo(0, 0.16, -0.54, 0.06); ctx.closePath();
    ctx.fillStyle = vgrad(ctx, -1, 0.1, [[0, P.kamD], [1, P.kam]]); ctx.fill(); fs(ctx, null, lw);
    ctx.save(); ctx.clip(); for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-0.6 + i * 0.17, 0.1); ctx.quadraticCurveTo(-0.55 + i * 0.17, -1.4, -0.7 + i * 0.2, -3.4); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = 'rgba(40,32,60,.22)'; ctx.stroke(); } ctx.restore();
  } else {
    ctx.beginPath(); ctx.moveTo(-0.5, 0.02); ctx.lineTo(-0.62, -3.4); ctx.lineTo(0.66, -3.4); ctx.lineTo(0.52, 0.02); ctx.closePath(); fs(ctx, P.navy, lw);
    rr(ctx, -0.52, -0.1, 1.06, 0.15, 0.06); fs(ctx, P.shirt, lw);
  }
  const pts = HAND_OUT.map(tr);
  smooth(ctx, pts);
  const g = ctx.createLinearGradient(-0.6, 0, 0.7, 1.6); g.addColorStop(0, skinD); g.addColorStop(0.45, skin); g.addColorStop(1, skinL); ctx.fillStyle = g; ctx.fill();
  ctx.save(); smooth(ctx, pts); ctx.clip();
  { const hl = ctx.createRadialGradient(0.2, 0.5, 0.02, 0.2, 0.5, 0.6); hl.addColorStop(0, 'rgba(255,232,205,.10)'); hl.addColorStop(1, 'rgba(255,232,205,0)'); ctx.fillStyle = hl; ctx.fillRect(-0.7, -0.2, 1.6, 1.6); }  // light on the back of the hand
  const crease = (cx, cy, w, n, a) => { for (let c = 0; c < n; c++) { ctx.beginPath(); ctx.arc(cx, cy + c * 0.022 - (n - 1) * 0.011, w, 0.55, Math.PI - 0.55); ctx.lineWidth = lw * 0.55; ctx.strokeStyle = `rgba(70,35,20,${a})`; ctx.stroke(); } };
  for (const [fx, ty] of FINGERS) {
    const [, t2] = tr([fx, ty]), L = t2 - 0.98;
    crease(fx, 0.98 + L * 0.42, 0.06, old ? 3 : 1, old ? 0.42 : 0.3);
    crease(fx, 0.98 + L * 0.74, 0.05, old ? 2 : 1, old ? 0.38 : 0.25);
    rr(ctx, fx - 0.055, t2 - 0.13, 0.11, 0.105, 0.05); ctx.fillStyle = old ? '#dcc0a6' : '#efcdb2'; ctx.fill(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = 'rgba(90,50,30,.45)'; ctx.stroke();
    ell(ctx, fx, 0.97, 0.07, 0.045); ctx.fillStyle = 'rgba(255,230,205,.07)'; ctx.fill();
    if (old) crease(fx, 1.02, 0.045, 3, 0.35);
  }
  ctx.save(); ctx.translate(0.8, 1.18); ctx.rotate(-0.62); rr(ctx, -0.05, -0.04, 0.1, 0.09, 0.04); ctx.fillStyle = old ? '#dcc0a6' : '#efcdb2'; ctx.fill(); ctx.restore();
  if (old) {
    for (const [fx] of FINGERS) { ctx.beginPath(); ctx.moveTo(fx * 0.35, 0.12); ctx.quadraticCurveTo(fx * 0.75, 0.5, fx, 0.9); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = 'rgba(80,45,28,.22)'; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-0.12, 0.02); ctx.bezierCurveTo(-0.02, 0.28, -0.2, 0.44, -0.07, 0.7); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = 'rgba(95,105,140,.28)'; ctx.stroke();
    for (const [sx, sy, r] of [[0.2, 0.52, 0.03], [-0.26, 0.62, 0.022], [0.06, 0.3, 0.018]]) { ell(ctx, sx, sy, r, r * 0.8); ctx.fillStyle = 'rgba(95,55,32,.3)'; ctx.fill(); }
  }
  ctx.restore();
  smooth(ctx, pts); fs(ctx, null, lw);
  ctx.restore();
}
// a writing hand from above, traced as one outline: the pencil tip at 0,0, the pencil runs up-right between the thumb
// and the index finger, the curled fingers and the wrist to the lower right
const WH = [[0.10, -0.17], [0.22, -0.34], [0.38, -0.52], [0.56, -0.66], [0.78, -0.67], [1.0, -0.53], [1.18, -0.31], [1.30, -0.05], [1.33, 0.18],
  [1.22, 0.44], [1.02, 0.62], [0.80, 0.70], [0.58, 0.64], [0.42, 0.50], [0.30, 0.34], [0.16, 0.18], [0.04, 0.04], [-0.05, -0.05], [-0.05, -0.14], [0.03, -0.16]];
function writingHand(ctx, x, y, s, o) {
  const old = o.old, skin = old ? P.skinO : P.skinB, skinL = old ? P.skinOL : P.skinBL, skinD = old ? P.skinOD : P.skinBD, lw = 3.2 / s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(s, s);
  if (o.lift) ctx.translate(0, -o.lift);
  // the pencil (or her pen), under the hand
  ctx.save(); ctx.rotate(Math.atan2(-0.8, 0.6));
  if (old) {
    rr(ctx, 0.12, -0.055, 2.0, 0.11, 0.05); fs(ctx, '#f1f3f6', lw); ln(ctx, 0.2, -0.02, 2.0, -0.02, lw * 0.8, 'rgba(255,255,255,.8)');
    rr(ctx, 1.78, -0.068, 0.4, 0.136, 0.05); fs(ctx, '#2747a8', lw);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.14, -0.045); ctx.lineTo(0.14, 0.045); ctx.closePath(); fs(ctx, '#9aa3ad', lw * 0.7);
  } else {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.2, -0.062); ctx.lineTo(0.2, 0.062); ctx.closePath(); fs(ctx, '#e7c9a0', lw * 0.8);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.065, -0.02); ctx.lineTo(0.065, 0.02); ctx.closePath(); fs(ctx, '#3b3a40', 0);
    rr(ctx, 0.2, -0.062, 1.95, 0.124, 0.02); fs(ctx, '#e5b43a', lw); ln(ctx, 0.22, 0.0, 2.13, 0.0, lw * 0.7, 'rgba(120,80,10,.45)');
    rr(ctx, 2.15, -0.068, 0.12, 0.136, 0.02); fs(ctx, '#b9b9b4', lw); rr(ctx, 2.27, -0.062, 0.17, 0.124, 0.05); fs(ctx, '#e58f8f', lw);
  }
  ctx.restore();
  // forearm and sleeve, off to the lower right
  smooth(ctx, [[1.05, -0.2], [1.9, 0.6], [3.3, 1.75], [2.6, 2.6], [1.5, 1.2], [0.85, 0.62]]); ctx.fillStyle = skinD; ctx.fill(); fs(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(1.72, 0.42); ctx.lineTo(3.6, 1.95); ctx.lineTo(2.7, 3.0); ctx.lineTo(1.18, 1.0); ctx.quadraticCurveTo(1.42, 0.66, 1.72, 0.42); ctx.closePath();
  ctx.fillStyle = old ? P.kam : P.navy; ctx.fill(); fs(ctx, null, lw);
  ctx.save(); ctx.clip(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(1.5 + i * 0.25, 0.75 - i * 0.05); ctx.quadraticCurveTo(2.0 + i * 0.25, 1.4, 2.4 + i * 0.3, 2.2); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = old ? 'rgba(40,32,60,.3)' : 'rgba(10,14,30,.4)'; ctx.stroke(); } ctx.restore();
  if (!old) { ctx.beginPath(); ctx.moveTo(1.68, 0.38); ctx.quadraticCurveTo(1.4, 0.62, 1.14, 0.96); ctx.lineTo(1.24, 1.06); ctx.quadraticCurveTo(1.5, 0.72, 1.8, 0.5); ctx.closePath(); fs(ctx, P.shirt, lw); }
  else { ctx.beginPath(); ctx.moveTo(1.62, 0.36); ctx.quadraticCurveTo(1.36, 0.6, 1.1, 0.92); ctx.lineWidth = 0.05; ctx.strokeStyle = '#d9b45e'; ctx.stroke(); }
  // the hand
  smooth(ctx, WH);
  const g = ctx.createLinearGradient(0.1, -0.6, 1.2, 0.7); g.addColorStop(0, skinL); g.addColorStop(0.55, skin); g.addColorStop(1, skinD); ctx.fillStyle = g; ctx.fill();
  ctx.save(); smooth(ctx, WH); ctx.clip();
  ctx.beginPath(); ctx.moveTo(0.12, -0.1); ctx.quadraticCurveTo(0.4, -0.26, 0.74, -0.36); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = 'rgba(70,35,20,.55)'; ctx.stroke();      // under the index finger
  ctx.beginPath(); ctx.moveTo(0.04, -0.04); ctx.quadraticCurveTo(0.22, 0.12, 0.5, 0.3); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = 'rgba(70,35,20,.45)'; ctx.stroke();     // the thumb's edge
  ctx.beginPath(); ctx.moveTo(0.5, 0.3); ctx.quadraticCurveTo(0.7, 0.36, 0.9, 0.5); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = 'rgba(70,35,20,.35)'; ctx.stroke();       // the curled fingers
  for (const [kx, ky] of [[0.76, -0.56], [0.98, -0.42], [1.15, -0.2]]) { ell(ctx, kx, ky, 0.07, 0.045, 0.6); ctx.fillStyle = 'rgba(255,230,205,.2)'; ctx.fill(); }
  ctx.save(); ctx.translate(0.15, -0.2); ctx.rotate(-0.93); rr(ctx, -0.05, -0.04, 0.11, 0.08, 0.04); ctx.fillStyle = old ? '#dcc0a6' : '#efcdb2'; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(0.0, -0.08); ctx.rotate(-0.5); rr(ctx, -0.045, -0.035, 0.09, 0.07, 0.035); ctx.fillStyle = old ? '#dcc0a6' : '#efcdb2'; ctx.fill(); ctx.restore();
  if (old) { for (let c = 0; c < 5; c++) { ctx.beginPath(); ctx.moveTo(0.62 + c * 0.1, -0.25 + c * 0.06); ctx.quadraticCurveTo(0.8 + c * 0.1, -0.1 + c * 0.06, 0.78 + c * 0.12, 0.12 + c * 0.05); ctx.lineWidth = lw * 0.45; ctx.strokeStyle = 'rgba(70,35,20,.25)'; ctx.stroke(); }
    for (const [sx, sy] of [[0.9, 0.1], [0.62, 0.2]]) { ell(ctx, sx, sy, 0.025, 0.02); ctx.fillStyle = 'rgba(95,55,32,.3)'; ctx.fill(); } }
  ctx.restore();
  smooth(ctx, WH); fs(ctx, null, lw);
  ctx.restore();
}

// ---------- the form ----------
const FORM_W = 1000, FORM_H = 860, ANS_X = 400;
const ROWS = { student: 300, father: 440, mother: 580, guardian: 720 };
function deskPlanks(ctx, light) { // form space: the whole desk under a top-down form
  ctx.fillStyle = light ? '#7a4b2b' : P.wood; ctx.fillRect(-1400, -1600, 3800, 4200);
  const R = mulberry32(77);
  for (let i = 0; i < 26; i++) {
    const x = -1400 + i * 150;
    ln(ctx, x, -1600, x, 2600, 3, 'rgba(25,12,5,.5)');
    for (let k = 0; k < 6; k++) { const gx = x + 15 + R() * 120; ctx.beginPath(); ctx.moveTo(gx, -1600); for (let y = -1600; y < 2600; y += 120) ctx.lineTo(gx + 6 * Math.sin(y / 260 + k), y); ctx.lineWidth = 1.5 + R() * 2; ctx.strokeStyle = `rgba(30,14,6,${0.08 + R() * 0.1})`; ctx.stroke(); }
  }
}
function formPaper(ctx, st) {
  ctx.save(); ctx.shadowColor = 'rgba(15,7,3,.55)'; ctx.shadowBlur = 46; ctx.shadowOffsetY = 20;
  rr(ctx, 0, 0, FORM_W, FORM_H, 8); ctx.fillStyle = P.paper; ctx.fill(); ctx.restore();
  const g = ctx.createLinearGradient(0, 0, FORM_W, FORM_H); g.addColorStop(0, 'rgba(255,252,240,.55)'); g.addColorStop(1, 'rgba(190,165,120,.22)');
  rr(ctx, 0, 0, FORM_W, FORM_H, 8); ctx.fillStyle = g; ctx.fill();
  ln(ctx, 4, 431, FORM_W - 4, 431, 2, 'rgba(90,70,40,.12)'); ln(ctx, 4, 434, FORM_W - 4, 434, 2, 'rgba(255,255,255,.45)');
  ctx.fillStyle = P.print; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = font(700, 60, SERIF); ctx.fillText('Noor Public School', 500, 98);
  ln(ctx, 160, 122, 840, 122, 2.5, P.print); ln(ctx, 160, 129, 840, 129, 1.2, P.print);
  ctx.font = font(600, 38, SERIF, true); ctx.fillText('Admission Form  ·  Class 3', 500, 174);
  ctx.globalAlpha = 0.78; ctx.font = font(500, 28, SERIF, true); ctx.fillText('(to be filled in by the parent or guardian)', 500, 212); ctx.globalAlpha = 1;
  ctx.textAlign = 'left'; ctx.font = font(700, 42, SERIF);
  const L = [['1.  Student’s name', ROWS.student], ['2.  Father’s name', ROWS.father], ['3.  Mother’s name', ROWS.mother], ['4.  Guardian', ROWS.guardian]];
  for (const [s, y] of L) { ctx.fillText(s, 56, y); ctx.setLineDash([3, 9]); ln(ctx, ANS_X - 6, y + 12, 950, y + 12, 3, 'rgba(47,58,72,.55)'); ctx.setLineDash([]); }
  // a paper clip
  ctx.save(); ctx.translate(70, -26); ctx.rotate(0.06);
  rr(ctx, 0, 0, 44, 120, 22); ctx.lineWidth = 7; ctx.strokeStyle = '#8d949b'; ctx.stroke(); rr(ctx, 10, 14, 24, 84, 12); ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}
/** handwriting revealed left to right up to fraction `p` of its width; returns the tip position */
function written(ctx, text, row, p, o = {}) {
  const px = o.px ?? 56, col = o.col ?? P.pencil, x0 = ANS_X + (o.dx ?? 0), y = ROWS[row] + 2;
  ctx.font = font(700, px, HAND); const Wd = ctx.measureText(text).width;
  const w = Wd * cl(p);
  if (w > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 20, y - px * 1.2, w + 20, px * 1.6); ctx.clip();
    ctx.fillStyle = col; ctx.globalAlpha = o.alpha ?? 0.9; ctx.textAlign = 'left'; ctx.fillText(text, x0, y);
    ctx.globalAlpha = 0.22; ctx.fillText(text, x0 + 0.8, y + 0.6);
    ctx.restore();
  }
  return [x0 + w, y - px * (0.28 + 0.22 * Math.sin(p * 61))];
}
const widthOf = (ctx, s, px = 56) => { ctx.font = font(700, px, HAND); return ctx.measureText(s).width; };
/** the drop on the mother's line: falls, lands, spreads; later it is a dry ring */
function drop(ctx, x, y, t, t0, dry = false) {
  if (dry) { ell(ctx, x, y, 30, 26, 0.2); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(140,110,70,.35)'; ctx.stroke(); ctx.fillStyle = 'rgba(150,120,80,.07)'; ctx.fill(); return; }
  const u = t - t0;
  if (u < -0.2) return;
  if (u < 0) { // the bead falls toward the paper (it shrinks a little as it falls away from the lens)
    const k = 1 + u / 0.2, r = 30 - 12 * k;
    ell(ctx, x + 6, y + 10, r * 0.9, r * 0.8); ctx.fillStyle = `rgba(40,30,20,${0.12 * k})`; ctx.fill();
    ell(ctx, x, y, r * 0.86, r); ctx.fillStyle = 'rgba(215,232,242,.6)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(70,95,120,.55)'; ctx.stroke();
    ell(ctx, x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.16, -0.6); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); return;
  }
  const r = 14 + 30 * out3(u / 0.4);
  ell(ctx, x, y, r * 1.1, r * 0.96, 0.2); ctx.fillStyle = 'rgba(95,80,62,.24)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,70,45,.5)'; ctx.stroke();
  ell(ctx, x - r * 0.35, y - r * 0.32, r * 0.34, r * 0.16, -0.6); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
  if (u < 0.28) for (let i = 0; i < 8; i++) { const a = i * 0.8 + 0.3, d = r * (1.05 + 0.9 * (u / 0.28)); ell(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, 4, 4); ctx.fillStyle = `rgba(190,208,222,${0.75 * (1 - u / 0.28)})`; ctx.fill(); }
}
/** the graphite under the wet patch runs a little */
function bleed(ctx, x, y, r) {
  ctx.save(); ell(ctx, x, y, r * 1.1, r * 0.96, 0.2); ctx.clip();
  ctx.filter = 'blur(2.5px)'; ctx.font = font(700, 56, HAND); ctx.fillStyle = 'rgba(60,60,72,.55)'; ctx.textAlign = 'left'; ctx.fillText('Late', ANS_X + 1, ROWS.mother + 4); ctx.filter = 'none';
  ctx.restore();
}
/** the form with everything written up to time t (scene decides which lines are visible) */
function formAt(ctx, t, E, st) {
  formPaper(ctx, st);
  written(ctx, 'Ayaan Shaikh', 'student', 1);
  const LF = 'Late Imran Shaikh', LM = st.motherFull ? 'Late Nazia Shaikh' : 'Late';
  const wLate = widthOf(ctx, 'Late'), wF = widthOf(ctx, LF), wM = widthOf(ctx, 'Late Nazia Shaikh');
  // father: "Late" over late1, the name over name1
  const pf = st.fatherDone ? 1 : (inv(E.late1[0], E.late1[1], t) * wLate + inv(E.name1[0], E.name1[1], t) * (wF - wLate)) / wF;
  const tipF = written(ctx, LF, 'father', pf);
  const pm = st.motherFull ? 1 : inv(E.late2[0], E.late2[1], t);
  const tipM = st.motherOn ? written(ctx, LM, 'mother', pm) : null;
  if (st.motherOn) { const dx = ANS_X + wLate * 0.55, dy = ROWS.mother - 22; if (!st.dry && t > E.drop) bleed(ctx, dx, dy, 14 + 30 * out3((t - E.drop) / 0.4)); drop(ctx, dx, dy, t, E.drop, !!st.dry); }
  const pg = st.guardianOn ? inv(E.sign[0], E.sign[1], t) : 0;
  const tipG = st.guardianOn ? written(ctx, 'Rukhsana Bi (Dadi)', 'guardian', pg, { col: P.pen, alpha: 0.95 }) : null;
  return { tipF, tipM, tipG, pf, pm, pg };
}

// ---------- shared: scrims so the words always sit on calm ground ----------
function scrims(ctx, top = 0.55, bottom = 0.7) {
  let g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, `rgba(8,10,9,${top})`); g.addColorStop(0.62, `rgba(8,10,9,${top * 0.55})`); g.addColorStop(1, 'rgba(8,10,9,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 600);
  g = ctx.createLinearGradient(0, 1150, 0, 1920); g.addColorStop(0, 'rgba(8,10,9,0)'); g.addColorStop(0.3, `rgba(8,10,9,${bottom * 0.7})`); g.addColorStop(1, `rgba(8,10,9,${bottom})`);
  ctx.fillStyle = g; ctx.fillRect(0, 1150, 1080, 770);
}
/** dust in a light shaft: seeded motes drifting up and sideways, twinkling (a pure function of t) */
function motes(ctx, t, o) {
  const R = mulberry32(o.seed), n = o.n ?? 40;
  for (let i = 0; i < n; i++) {
    const bx = R(), by = R(), sp = 0.5 + R(), r = (o.r ?? 2.4) * (0.5 + R()), ph = R() * TAU;
    const x = o.x + ((bx * o.w + (o.vx ?? 9) * sp * t + 14 * Math.sin(t * 0.7 * sp + ph)) % o.w + o.w) % o.w;
    const y = o.y + ((by * o.h + (o.vy ?? -16) * sp * t) % o.h + o.h) % o.h;
    const a = (o.a ?? 0.5) * (0.45 + 0.55 * Math.sin(t * 2.1 * sp + ph) ** 2);
    glow(ctx, x, y, r * 3, o.col ?? [255, 226, 170], a * 0.35); ell(ctx, x, y, r * 0.55, r * 0.55); ctx.fillStyle = rgba(o.col ?? [255, 226, 170], a); ctx.fill();
  }
}
/** jasmine petals lifting off his back into the morning air */
function petals(ctx, t, t0, x, y, s) {
  const R = mulberry32(53), u = t - t0;
  for (let i = 0; i < 14; i++) {
    const d = R() * 0.9, sp = 0.6 + R() * 0.8, ang = -1.9 + R() * 1.2, k = u - d;
    if (k <= 0) continue;
    const px = x + (R() - 0.5) * s * 0.8 + Math.cos(ang) * 120 * sp * k + 18 * Math.sin(k * 3 + i), py = y + (R() - 0.2) * s + Math.sin(ang) * 120 * sp * k - 30 * k * k;
    ctx.save(); ctx.translate(px, py); ctx.rotate(k * 3 * (R() - 0.5) + i); ctx.globalAlpha = Math.min(1, k * 4) * (1 - inv(1.6, 2.4, k));
    ell(ctx, 0, 0, 7, 4.2); fs(ctx, '#fffaf0', 1.2, 'rgba(120,100,70,.6)'); ctx.restore();
  }
}
let BUF = null;
/** tilt-shift for the paper close-ups: the top and bottom of the frame go soft, so the words there sit on calm ground */
function tiltShift(ctx, amt, y0 = 500, y1 = 1180) {
  if (amt <= 0.01 || typeof document === 'undefined') return;
  if (!BUF) { BUF = document.createElement('canvas'); BUF.width = 1080; BUF.height = 1920; }
  const b = BUF.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, 1080, 1920);
  b.filter = `blur(${(11 * amt).toFixed(2)}px)`; b.drawImage(ctx.canvas, 0, 0); b.filter = 'none';
  b.globalCompositeOperation = 'destination-in';
  const g = b.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop((y0 - 140) / 1920, 'rgba(0,0,0,1)'); g.addColorStop(y0 / 1920, 'rgba(0,0,0,0)');
  g.addColorStop(y1 / 1920, 'rgba(0,0,0,0)'); g.addColorStop((y1 + 120) / 1920, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  b.fillStyle = g; b.fillRect(0, 0, 1080, 1920); b.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BUF, 0, 0);
}
function vignette(ctx, a = 0.45) { const g = ctx.createRadialGradient(540, 860, 300, 540, 900, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
const mtx = (m) => [m.a, m.b, m.c, m.d, m.e, m.f];
function lerpM(A, B, u) { return new DOMMatrix([lerp(A.a, B.a, u), lerp(A.b, B.b, u), lerp(A.c, B.c, u), lerp(A.d, B.d, u), lerp(A.e, B.e, u), lerp(A.f, B.f, u)]); }
const formCam = (cx, cy, z, sy = 860, rot = 0) => new DOMMatrix().translate(540, sy).rotate(rot).scale(z).translate(-cx, -cy);

// ---------- 1. the father's name ----------
function sFather(ctx, t, D) {
  const E = D.ev, S = D.scenes[0], T1 = S.f1 / D.fps;
  const k = io(inv(0, T1, t));
  const M = formCam(lerp(470, 520, k), lerp(470, 452, k), lerp(1.02, 1.2, k), 860, -2.2 + 0.6 * k);
  ctx.setTransform(...mtx(M)); deskPlanks(ctx, false);
  const tips = formAt(ctx, t, E, { motherOn: false });
  // the pencil hovers, then writes, pausing between "Late" and the name
  const hover = t < E.late1[0] ? 1 - inv(0, E.late1[0], t) : t > E.late1[1] && t < E.name1[0] ? 0.5 : 0;
  const [tx, ty] = tips.tipF;
  writingHand(ctx, tx, ty - 18 * hover + 2 * Math.sin(t * 9) * hover, 120, { old: false, rot: 0.04 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // warm lamp from the upper left
  const g = ctx.createRadialGradient(200, 300, 100, 300, 600, 1400); g.addColorStop(0, 'rgba(255,214,150,.16)'); g.addColorStop(1, 'rgba(40,20,10,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  tiltShift(ctx, 0.7, 560, 1180); scrims(ctx, 0.5, 0.72);
}

// ---------- 2. the mother's name, the drop, the pull back ----------
const WIDE_FORM = new DOMMatrix().translate(392, 690).rotate(-4).scale(0.36, 0.22).translate(-FORM_W / 2, -FORM_H / 2);
function office(ctx, t) {
  ctx.fillStyle = vgrad(ctx, -1400, 600, [[0, '#2b2924'], [0.75, '#57503f'], [1, '#6a604c']]); ctx.fillRect(-2000, -2400, 5080, 3000);
  ctx.beginPath(); ctx.moveTo(640, 90); ctx.lineTo(930, 130); ctx.lineTo(905, 560); ctx.lineTo(615, 540); ctx.closePath(); ctx.fillStyle = 'rgba(255,215,150,.10)'; ctx.fill();
  ln(ctx, -2000, 548, 3080, 548, 5, 'rgba(30,24,16,.5)');
  // low furniture only (tops at y 480), so nothing on the wall sits behind the story line: a filing cabinet on the right,
  // a shelf of binders on the left
  rr(ctx, 900, 480, 210, 300, 8); fs(ctx, '#6d7470', 4); ln(ctx, 905, 600, 1105, 600, 3, 'rgba(20,24,22,.6)'); for (const y of [540, 660]) { rr(ctx, 975, y, 60, 12, 5); fs(ctx, '#2a2a2a', 0); }
  rr(ctx, -40, 480, 232, 330, 6); fs(ctx, '#5a4632', 4);
  for (let i = 0; i < 7; i++) { rr(ctx, -28 + i * 30, 492, 24, 62, 3); fs(ctx, ['#9a3b2e', '#2f4f6e', '#c9a35a', '#3f6b4f', '#7a5a8a', '#b8654a', '#2f4f6e'][i], 2); }
  // the floor
  ctx.fillStyle = vgrad(ctx, 548, 1920, [[0, '#57503f'], [0.4, '#3b352b'], [1, '#17140f']]); ctx.fillRect(-2000, 548, 5080, 3400);
  for (let i = -10; i <= 10; i++) ln(ctx, 540 + i * 70, 560, 540 + i * 300, 2400, 2, 'rgba(15,12,8,.28)');
  for (const y of [640, 760, 930, 1170, 1500]) ln(ctx, -2000, y, 3080, y, 2, 'rgba(15,12,8,.22)');
  // the desk, seen from behind and above
  ctx.beginPath(); ctx.moveTo(120, 560); ctx.lineTo(960, 560); ctx.lineTo(1150, 880); ctx.lineTo(-70, 880); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, 560, 880, [[0, '#6b4126'], [1, '#86542f']]); ctx.fill(); fs(ctx, null, 4);
  ctx.save(); ctx.clip(); const R = mulberry32(31);
  for (let i = 0; i < 22; i++) { const y = 570 + R() * 300; ctx.beginPath(); ctx.moveTo(-100, y); for (let x = -100; x < 1200; x += 80) ctx.lineTo(x, y + 4 * Math.sin(x / 150 + i)); ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(35,16,6,${0.12 + R() * 0.1})`; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(700, 560); ctx.lineTo(960, 560); ctx.lineTo(1150, 880); ctx.lineTo(820, 880); ctx.closePath(); ctx.fillStyle = 'rgba(255,215,150,.12)'; ctx.fill();
  ctx.restore();
  rr(ctx, -70, 878, 1220, 40, 4); fs(ctx, P.woodD, 4);
  // desk things: a pen stand, a file stack, a stamp pad
  rr(ctx, 822, 548, 70, 92, 10); fs(ctx, '#3d4d4a', 4); for (const [dx, c] of [[12, '#1f3c8c'], [30, '#b33'], [48, '#222']]) ln(ctx, 822 + dx, 550, 822 + dx - 6 + dx * 0.2, 486, 7, c);
  for (let i = 0; i < 4; i++) { rr(ctx, 150 + i * 3, 600 - i * 14, 170, 52, 4); fs(ctx, ['#c9b48a', '#9fb0a0', '#d8c9a5', '#b89c74'][i], 3); }
  rr(ctx, 700, 700, 96, 54, 8); fs(ctx, '#2b2b33', 4); rr(ctx, 708, 708, 80, 38, 5); fs(ctx, '#4a2f7a', 0);
}
function sMother(ctx, t, D) {
  const E = D.ev, S = D.scenes[1], T0 = S.f0 / D.fps, T1 = S.f1 / D.fps;
  const push = io(inv(T0, E.pullback[0], t));
  const FC = formCam(330, 580, lerp(1.42, 1.52, push), 860, 0);
  const C0 = FC.multiply(WIDE_FORM.inverse());
  const u = io(inv(E.pullback[0], E.pullback[1], t));
  const after = io(inv(E.pullback[1], T1 + 0.3, t));
  const PUSH = new DOMMatrix().translate(585, 960).scale(1 + 0.16 * after).translate(-585, -960).translate(-14 * after, 0);
  const CAM = PUSH.multiply(lerpM(C0, new DOMMatrix(), u));
  ctx.setTransform(...mtx(CAM)); office(ctx, t); if (u > 0.3) motes(ctx, t, { seed: 4, n: 34, x: 600, y: 120, w: 420, h: 760, a: 0.45 * u, vx: -6, vy: -10 });
  ctx.setTransform(...mtx(CAM.multiply(WIDE_FORM)));
  const tips = formAt(ctx, t, E, { motherOn: true, fatherDone: true });
  // the hand writes "Late", stops, trembles, then lifts away and lays the pencil down
  const away = io(inv(E.drop - 0.32, E.drop + 0.1, t));
  if (away < 1) {
    const [tx, ty] = tips.tipM, trem = t > E.late2[1] ? 1.6 * Math.sin(t * 47) : 0;
    writingHand(ctx, tx + 260 * away + trem, ty + 220 * away, 120, { old: false, rot: 0.04 + 0.3 * away });
  }
  if (away > 0.5) { ctx.save(); ctx.translate(ANS_X + 330, ROWS.mother + 95); ctx.rotate(-0.35); rr(ctx, 0, -8, 250, 16, 3); fs(ctx, '#e5b43a', 3); rr(ctx, 250, -8, 26, 16, 4); fs(ctx, '#e58f8f', 3); ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-28, 0); ctx.lineTo(0, 8); ctx.closePath(); fs(ctx, '#e7c9a0', 3); ctx.restore(); }
  // the boy rises into frame as the camera pulls back (he is nearer the lens: parallax)
  const up = u;
  if (up > 0.02) {
    ctx.setTransform(...mtx(PUSH.multiply(new DOMMatrix().translate(0, (1 - up) * 1500).translate(540, 1920).scale(1 + (1 - up) * 0.9).translate(-540, -1920))));
    // the stool under him
    for (const lx of [420, 740]) { // the legs fade into the floor's shadow by y 1215, above the Arabic band at full push
      const gf = ctx.createLinearGradient(0, 1130, 0, 1215); gf.addColorStop(0, P.woodD); gf.addColorStop(1, 'rgba(20,14,8,0)');
      const gs = ctx.createLinearGradient(0, 1130, 0, 1215); gs.addColorStop(0, P.ink); gs.addColorStop(1, 'rgba(20,14,8,0)');
      ctx.beginPath(); ctx.rect(lx, 1120, 26, 95); ctx.fillStyle = gf; ctx.fill();
      ctx.beginPath(); ctx.moveTo(lx, 1120); ctx.lineTo(lx, 1215); ctx.moveTo(lx + 26, 1120); ctx.lineTo(lx + 26, 1215); ctx.lineWidth = 4; ctx.strokeStyle = gs; ctx.stroke();
    }
    rr(ctx, 380, 1090, 410, 50, 22); fs(ctx, P.woodL, 4);
    const crack = out3(inv(E.cracks[0], E.cracks[1], t));
    const heat = 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
    boySeated(ctx, 585, 830, 172, { grow: crack, heat, bow: 1, warm: 0.6 });
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(780, 300, 80, 600, 700, 1500); g.addColorStop(0, 'rgba(255,214,150,.12)'); g.addColorStop(1, 'rgba(30,16,8,.4)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  tiltShift(ctx, 1 - u, 600, 1150); scrims(ctx, 0.55, 0.72);
}

// ---------- 3. night: the dua, and the door opens ----------
function dadiSilhouette(ctx, x, y, h, rimA, t) { // feet at (x,y), height h; backlit: one dark shape, a warm rim, a lantern
  const s = h / 2.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const body = () => smooth(ctx, [[0, -2.22], [0.12, -2.19], [0.19, -2.08], [0.21, -1.94], [0.2, -1.84], [0.3, -1.76], [0.38, -1.64], [0.41, -1.46],
    [0.52, -1.4], [0.66, -1.35], [0.68, -1.27], [0.5, -1.24], [0.41, -1.2], [0.4, -0.95], [0.43, -0.62], [0.27, -0.58], [0.23, -0.3], [0.21, -0.05],
    [0.27, 0.0], [-0.27, 0.0], [-0.21, -0.05], [-0.23, -0.3], [-0.27, -0.58], [-0.43, -0.62], [-0.4, -0.95], [-0.42, -1.04], [-0.45, -0.9], [-0.39, -0.86],
    [-0.38, -1.15], [-0.41, -1.46], [-0.38, -1.64], [-0.3, -1.76], [-0.2, -1.84], [-0.21, -1.94], [-0.19, -2.08], [-0.12, -2.19]]);
  ctx.save(); ctx.shadowColor = `rgba(255,196,120,${rimA})`; ctx.shadowBlur = 30; body(); ctx.lineWidth = 0.045; ctx.strokeStyle = `rgba(255,214,160,${rimA})`; ctx.stroke(); ctx.restore();
  body(); ctx.fillStyle = '#120b08'; ctx.fill();
  // the dupatta's edge falling over the shoulders, caught by the light
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 0.2, -1.84); ctx.quadraticCurveTo(sd * 0.34, -1.62, sd * 0.33, -1.2); ctx.lineWidth = 0.025; ctx.strokeStyle = `rgba(255,205,150,${0.32 * rimA})`; ctx.stroke(); }
  // the lantern in her left hand
  const sw = 0.03 * Math.sin(t * 2.1);
  ctx.save(); ctx.translate(-0.42, -0.88); ctx.rotate(sw);
  ln(ctx, 0, 0, 0, 0.1, 0.02, '#2a1d12');
  glow(ctx, 0, 0.3, 0.9, [255, 196, 110], 0.55 * rimA);
  rr(ctx, -0.1, 0.1, 0.2, 0.06, 0.02); fs(ctx, '#2a1d12', 0);
  rr(ctx, -0.085, 0.16, 0.17, 0.24, 0.05); fs(ctx, `rgba(255,214,140,${0.9 * rimA})`, 0.02, '#2a1d12');
  ell(ctx, 0, 0.3, 0.035, 0.06); fs(ctx, '#fff3d0', 0);
  rr(ctx, -0.11, 0.4, 0.22, 0.05, 0.02); fs(ctx, '#2a1d12', 0);
  ctx.restore();
  ctx.restore();
}
/** the near cloud's veil over the moon, 0..1 (it crosses the moon about 9-11 s, just before the door opens) */
function moonVeil(t, E) { const cx = 230 + 34 * (t - E.dua); return Math.exp(-(((cx - 330) / 110) ** 2)); }
/** the cracks' heartbeat: lub-dub at 80 bpm, 0..1 */
function heartbeat(t) {
  const ph = (t * 80 / 60) % 1, bump = (c) => { const d = Math.min(Math.abs(ph - c), 1 - Math.abs(ph - c)); return Math.exp(-((d / 0.06) ** 2)); };
  return Math.min(1, bump(0) + 0.65 * bump(0.24));
}
function nightRoom(ctx, t, E, open) {
  const veil = moonVeil(t, E);
  ctx.fillStyle = vgrad(ctx, 0, 1100, [[0, '#0b1517'], [1, '#17292c']]); ctx.fillRect(-300, -300, 1680, 1420);
  // the window: night sky, a crescent moon, stars
  rr(ctx, 96, 456, 350, 400, 10); fs(ctx, '#2c2119', 5);
  rr(ctx, 118, 478, 306, 356, 4); ctx.fillStyle = vgrad(ctx, 478, 834, [[0, '#0a1630'], [1, '#1b2c4a']]); ctx.fill();
  ctx.save(); rr(ctx, 118, 478, 306, 356, 4); ctx.clip();
  const R = mulberry32(9); for (let i = 0; i < 36; i++) { const sx = 120 + R() * 300, sy = 480 + R() * 350, tw = 0.5 + 0.5 * Math.sin(t * (1.5 + R() * 2) + i); ell(ctx, sx, sy, 1.6 + R() * 1.4, 1.6 + R() * 1.4); ctx.fillStyle = `rgba(235,240,255,${0.35 + 0.5 * tw})`; ctx.fill(); }
  glow(ctx, 330, 560, 120, [200, 220, 255], 0.25 * (1 - 0.6 * veil));
  ctx.beginPath(); ctx.arc(330, 560, 44, 0, TAU); ctx.arc(348, 548, 40, 0, TAU, true); ctx.fillStyle = '#f2ecd6'; ctx.fill('evenodd');
  const T0n = E.dua; // clouds drift left to right (two depths), the near one veils the moon as she comes
  for (const [cx0, cy, v, a, sc] of [[230, 582, 34, 0.5, 1], [400, 760, 22, 0.3, 0.8]]) {
    const cx = cx0 + v * (t - T0n); ctx.save(); ctx.filter = 'blur(7px)'; ctx.fillStyle = `rgba(196,208,232,${a})`;
    for (const [ox, oy, rx, ry] of [[-70, 8, 60, 20], [-10, -6, 70, 28], [60, 6, 58, 20], [10, 16, 96, 16]]) { ell(ctx, cx + ox * sc, cy + oy * sc, rx * sc, ry * sc); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
  // a curtain at the window's left edge, its hem swaying in the night air
  const sw = 12 * Math.sin(t * 1.15) + 5 * Math.sin(t * 2.3 + 1);
  ctx.beginPath(); ctx.moveTo(60, 440); ctx.lineTo(176, 440); ctx.bezierCurveTo(168, 600, 178 + sw * 0.4, 780, 190 + sw, 940); ctx.lineTo(60, 952); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, 440, 952, [[0, '#1a3530'], [1, '#10221f']]); fs(ctx, null, 4);
  for (const f of [0.3, 0.55, 0.8]) { ctx.beginPath(); ctx.moveTo(60 + f * 116, 444); ctx.bezierCurveTo(60 + f * 112, 610, 64 + f * (118 + sw * 0.4), 780, 62 + f * (130 + sw), 946); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke(); }
  ln(ctx, 271, 478, 271, 834, 9, '#2c2119'); ln(ctx, 118, 656, 424, 656, 9, '#2c2119');
  // the floor
  ctx.fillStyle = vgrad(ctx, 1040, 1920, [[0, '#251c17'], [1, '#0d0907']]); ctx.fillRect(-300, 1040, 1680, 1000);
  for (let i = -12; i <= 12; i++) ln(ctx, 540 + i * 60, 1040, 540 + i * 210, 1950, 2, 'rgba(0,0,0,.35)');
  ln(ctx, -300, 1040, 1380, 1040, 4, 'rgba(0,0,0,.5)');
  // moonlight on the floor
  ctx.beginPath(); ctx.moveTo(140, 1040); ctx.lineTo(420, 1040); ctx.lineTo(640, 1500); ctx.lineTo(200, 1500); ctx.closePath(); ctx.fillStyle = `rgba(150,185,235,${0.07 * (1 - 0.6 * veil)})`; ctx.fill();
  // the door (hinged on its right side) and the lamplight behind it
  const dx0 = 712, dx1 = 968, dy0 = 470, dy1 = 1042;
  rr(ctx, dx0 - 16, dy0 - 16, dx1 - dx0 + 32, dy1 - dy0 + 16, 6); fs(ctx, '#2c2119', 5);
  if (open > 0) {
    ctx.fillStyle = vgrad(ctx, dy0, dy1, [[0, '#ffd99e'], [1, '#e2913f']]); ctx.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    glow(ctx, 840, 720, 420, [255, 200, 130], 0.35 * open);
  }
  const pw = (dx1 - dx0) * (1 - 0.82 * open);
  ctx.beginPath(); ctx.moveTo(dx1 - pw, dy0 - 10 * open); ctx.lineTo(dx1, dy0); ctx.lineTo(dx1, dy1); ctx.lineTo(dx1 - pw, dy1 + 14 * open); ctx.closePath(); fs(ctx, '#3a2a1f', 4);
  for (const [a, b] of [[0.08, 0.45], [0.55, 0.92]]) { ctx.beginPath(); ctx.moveTo(dx1 - pw * 0.86, lerp(dy0, dy1, a)); ctx.lineTo(dx1 - pw * 0.14, lerp(dy0, dy1, a)); ctx.lineTo(dx1 - pw * 0.14, lerp(dy0, dy1, b)); ctx.lineTo(dx1 - pw * 0.86, lerp(dy0, dy1, b)); ctx.closePath(); fs(ctx, null, 3, 'rgba(10,6,4,.6)'); }
  ell(ctx, dx1 - pw * 0.88, 770, 7, 7); fs(ctx, '#c9a35a', 0);
  if (open > 0) { // the warm wedge of light across the floor toward the boy
    ctx.beginPath(); ctx.moveTo(dx0, dy1); ctx.lineTo(dx1 - pw, dy1); ctx.lineTo(760, 1920); ctx.lineTo(-100, 1920); ctx.closePath();
    const g = ctx.createLinearGradient(840, 1040, 300, 1700); g.addColorStop(0, `rgba(255,196,120,${0.42 * open})`); g.addColorStop(1, 'rgba(255,196,120,0)'); ctx.fillStyle = g; ctx.fill();
  }
}
function prayerMat(ctx) {
  ctx.beginPath(); ctx.moveTo(330, 1000); ctx.lineTo(750, 1000); ctx.lineTo(825, 1235); ctx.lineTo(255, 1235); ctx.closePath(); fs(ctx, '#6e2424', 4);
  ctx.beginPath(); ctx.moveTo(352, 1014); ctx.lineTo(728, 1014); ctx.lineTo(796, 1220); ctx.lineTo(284, 1220); ctx.closePath(); fs(ctx, '#1d4a3a', 0);
  ctx.beginPath(); ctx.moveTo(430, 1070); ctx.quadraticCurveTo(540, 995, 650, 1070); ctx.lineTo(680, 1195); ctx.lineTo(400, 1195); ctx.closePath(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(213,183,125,.55)'; ctx.stroke();
  for (let i = 0; i < 9; i++) ell(ctx, 300 + i * 60, 1229, 5, 4), fs(ctx, 'rgba(213,183,125,.6)', 0);
}
function sNight(ctx, t, D) {
  const E = D.ev, S = D.scenes[2], T0 = S.f0 / D.fps, T1 = S.f1 / D.fps;
  const kk = io(inv(T0 - 0.6, T1 + 0.4, t)), z = lerp(1.0, 1.16, kk), cxn = lerp(640, 540, kk);
  ctx.setTransform(z, 0, 0, z, 540 - cxn * z, 1250 - 1250 * z);
  const open = out3(inv(E.door, E.door + 0.55, t));
  nightRoom(ctx, t, E, open);
  if (open > 0) {
    const k = io(inv(E.dadi_in[0], E.dadi_in[1] + 0.2, t));
    dadiSilhouette(ctx, lerp(842, 800, k), lerp(1040, 1086, k), lerp(520, 590, k), 0.9 * open, t);
  }
  motes(ctx, t, { seed: 8, n: 30, x: 140, y: 560, w: 460, h: 820, col: [190, 215, 250], a: 0.4, vx: 5, vy: -9 });
  prayerMat(ctx);
  const pulse = 0.35 + 0.65 * heartbeat(t), br = 5 * Math.sin(t * 1.7), veil = moonVeil(t, E);
  const lift = out3(inv(T0 - 0.3, T0 + 0.75, t));
  boyKneel(ctx, 540, 862 + br, 150 + br * 0.4, { t, lift, trem: 0.012 * lift * (1 - open), heat: pulse, moon: (0.9 - 0.5 * open) * (1 - 0.5 * veil), warm: 0.8 * open, rim: open > 0 ? `rgba(255,190,120,${0.35 * open})` : 'rgba(160,190,235,.18)' });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  vignette(ctx, 0.5); scrims(ctx, 0.45, 0.7);
}

// ---------- 4. her hand on his back ----------
function sHand(ctx, t, D) {
  const E = D.ev, S = D.scenes[3], T0 = S.f0 / D.fps, T1 = S.f1 / D.fps;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#1a120d'], [0.5, '#24170f'], [1, '#0b0806']]); ctx.fillRect(0, 0, 1080, 1920);
  glow(ctx, 900, 160, 520, [255, 190, 120], 0.3); glow(ctx, 240, 260, 200, [255, 200, 140], 0.08);
  const kk = io(inv(T0 - 0.4, T1 + 0.4, t)), z = lerp(1.0, 1.1, kk);
  ctx.setTransform(z, 0, 0, z, 540 - 600 * z, 900 - 880 * z);
  const X = 540, Y = 600, s = 640;
  ctx.save(); ctx.translate(X, Y); ctx.scale(s, s); sweater(ctx, 3.2 / s, 0.9, 0); collarNeck(ctx, 3.2 / s, P.skinB, P.skinBD); ctx.restore();
  // the bowed head, out of focus above the collar (it hides most of the nape)
  ctx.save(); ctx.filter = 'blur(9px)'; headBack(ctx, X, Y - 150, 250, 190, 4, P.skinB, 'rgba(255,190,120,.25)'); ctx.restore();
  // knit stitches, close up
  ctx.save(); ctx.translate(X, Y); ctx.scale(s, s); torsoPath(ctx); ctx.restore(); ctx.save(); ctx.clip();
  for (let r = 0; r < 34; r++) for (let c = 0; c < 26; c++) { const x = -40 + c * 44 + (r % 2) * 22, y = Y + 40 + r * 40; ctx.beginPath(); ctx.moveTo(x - 9, y - 7); ctx.lineTo(x, y + 6); ctx.lineTo(x + 9, y - 7); ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(150,165,215,.10)'; ctx.stroke(); }
  ctx.restore();
  // her hand arrives from the upper right and settles; gold spreads from her palm
  const k = out5(inv(T0 - 0.05, E.touch, t));
  const HS = 360, wx = lerp(1420, 780, k), wy = lerp(430, 690, k), rot = lerp(1.25, 1.05, k);
  const palm = [(wx - Math.sin(rot) * 0.55 * HS - X) / s, (wy + Math.cos(rot) * 0.55 * HS - Y) / s];
  const gr = io(inv(E.gold[0], E.gold[1], t)) * 1.7;
  const heat = t < E.gold[0] ? 0.7 + 0.3 * Math.abs(Math.sin(t * 3.4)) : 1.0;
  drawCracks(ctx, X, Y, s, { grow: 1, heat, clip: torsoPath, gold: gr > 0 ? { x: palm[0], y: palm[1], r: gr } : null, wScale: 0.62 });
  drawJasmine(ctx, X, Y, s, (n) => {
    const d = Math.hypot(n.x - palm[0], n.y - palm[1]);
    return inv(E.bloom[0] + d * 0.55, E.bloom[0] + d * 0.55 + 0.45, t) * (gr > d ? 1 : 0);
  }, 0.07);
  // the lower back falls into shadow, so the ayah below sits on dark ground
  // (in screen space: clear at y 1110, near-black from 1255, so no crack or flower sits under the Arabic band at 1262)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = vgrad(ctx, 1110, 1255, [[0, 'rgba(8,6,5,0)'], [1, 'rgba(8,6,5,.97)']]); ctx.fillRect(0, 1110, 1080, 146);
  ctx.fillStyle = 'rgba(8,6,5,.97)'; ctx.fillRect(0, 1255, 1080, 700);
  // and the crown of his out-of-focus head falls into the dark above, so the story line (318-390) sits on dark ground
  ctx.fillStyle = vgrad(ctx, 0, 490, [[0, 'rgba(10,7,5,.82)'], [0.82, 'rgba(10,7,5,.72)'], [1, 'rgba(10,7,5,0)']]); ctx.fillRect(0, 0, 1080, 490); ctx.restore();
  // her warmth under the palm
  glow(ctx, X + palm[0] * s, Y + palm[1] * s, 300, GOLD, 0.22 * out3(inv(E.touch, E.gold[0] + 0.3, t)));
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetX = -18; ctx.shadowOffsetY = 26;
  flatHand(ctx, wx, wy, HS, rot, { old: true });
  ctx.restore();
  motes(ctx, t, { seed: 12, n: 26, x: 560, y: 120, w: 520, h: 900, a: 0.42, vx: -8, vy: -12 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  vignette(ctx, 0.55); scrims(ctx, 0.5, 0.75);
}

// ---------- 5. morning: Dadi signs as Guardian; his hand on hers ----------
function sGate(ctx, t, D) {
  const E = D.ev, S = D.scenes[4], T0 = S.f0 / D.fps, T1 = S.f1 / D.fps;
  const back = io(inv(E.sign[1] - 0.15, E.sign[1] + 0.85, t));
  const creep = inv(E.sign[1] + 0.85, T1 + 0.3, t); // after the pull-back the camera keeps drifting out to the cut
  const M = formCam(lerp(610, 840, back), lerp(705, 610, back), lerp(1.38, 1.05, back) - 0.03 * creep, 900, lerp(-1.0, -2.4, back) - 0.6 * creep);
  ctx.setTransform(...mtx(M)); deskPlanks(ctx, true);
  const tips = formAt(ctx, t, E, { motherOn: true, motherFull: true, fatherDone: true, dry: true, guardianOn: true });
  // morning window light across the desk
  ctx.save(); ctx.beginPath(); ctx.moveTo(-600, -200); ctx.lineTo(300, -400); ctx.lineTo(1500, 900); ctx.lineTo(600, 1100); ctx.closePath(); ctx.fillStyle = 'rgba(255,226,170,.12)'; ctx.fill(); ctx.restore();
  const [tx, ty] = tips.tipG, rest = io(inv(E.sign[1], E.sign[1] + 0.35, t));
  writingHand(ctx, tx + 30 * rest, ty + 40 * rest, 128, { old: true, rot: 0.05, lift: 0.12 * rest });
  // his small hand comes in from below and settles on the back of hers
  const hk = out5(inv(E.sign[1] + 0.45, E.sign[1] + 1.25, t));
  if (hk > 0) { const hx = tx + 30 + 92 + 62, hy = ty + 40 + 4; flatHand(ctx, lerp(hx + 520, hx, hk), lerp(hy + 60, hy, hk), 112, lerp(1.72, 1.55, hk), { old: false }); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(150, 250, 100, 400, 700, 1500); g.addColorStop(0, 'rgba(255,226,170,.18)'); g.addColorStop(1, 'rgba(40,22,10,.3)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  motes(ctx, t, { seed: 17, n: 30, x: 120, y: 560, w: 840, h: 640, a: 0.45, vx: 8, vy: -10 });
  tiltShift(ctx, 0.85, 600, 1220); scrims(ctx, 0.5, 0.72);
}

// ---------- 6. they walk to the school gate ----------
function boyWalk(ctx, x, y, h, ph, o) { // feet at (x,y); h = height px; from behind
  const s = h / 3.3; // body units: collar at -2.25 (head above), feet at 0
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const lw = 3 / s, bob = Math.abs(Math.sin(ph)) * 0.04;
  for (const sd of [-1, 1]) { // legs: the lifted foot shows its sole
    const lift = Math.max(0, Math.sin(ph + (sd > 0 ? 0 : Math.PI)));
    rr(ctx, sd * 0.3 - 0.16, -1.05, 0.32, 1.0 - lift * 0.2, 0.1); fs(ctx, P.trou, lw);
    ell(ctx, sd * 0.3, -0.05 - lift * 0.12, 0.2, 0.1 + lift * 0.04); fs(ctx, lift > 0.3 ? '#3a3433' : P.shoe, lw);
  }
  ctx.translate(0, -bob);
  ctx.save(); ctx.translate(0, -2.25); ctx.scale(0.62, 0.72);
  for (const sd of [-1]) { ctx.beginPath(); ctx.moveTo(sd * 0.82, 0.15); ctx.quadraticCurveTo(sd * 1.15, 0.6 + 0.1 * Math.sin(ph), sd * 1.02, 1.25); ctx.lineTo(sd * 0.82, 1.2); ctx.closePath(); fs(ctx, P.navy, lw / 0.62); }
  ctx.beginPath(); ctx.moveTo(0.82, 0.15); ctx.quadraticCurveTo(1.25, 0.3, 1.55, 0.72); ctx.lineTo(1.4, 0.86); ctx.quadraticCurveTo(1.1, 0.6, 0.82, 0.55); ctx.closePath(); fs(ctx, P.navy, lw / 0.62);
  sweater(ctx, lw / 0.62, 0.3, 0);
  ctx.restore();
  ctx.restore();
  drawCracks(ctx, x, y - (2.25 + bob) * s, s * 0.62, { grow: 1, heat: 1.1, gold: { x: 0, y: 0.5, r: 9 }, clip: torsoPath, wScale: 1.1 });
  drawJasmine(ctx, x, y - (2.25 + bob) * s, s * 0.62, () => 1, 0.1);
  ctx.save(); ctx.translate(x, y - bob * s); ctx.scale(s, s);
  ctx.save(); ctx.translate(0, -2.25); ctx.scale(0.62, 0.72); collarNeck(ctx, lw / 0.62, P.skinB, P.skinBD); ctx.restore();
  headBack(ctx, 0, -2.62, 0.36, 0.4, lw, P.skinB, 'rgba(255,214,150,.35)');
  ctx.restore();
  return [x + 0.98 * s, y - (2.25 - 0.62) * s - bob * s];
}
function dadiWalk(ctx, x, y, h, ph, handTo) { // feet at (x,y); white dupatta over head and back
  const s = h / 2.2, lw = 3 / s;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.abs(Math.sin(ph)) * 0.015;
  for (const sd of [-1, 1]) { const lift = Math.max(0, Math.sin(ph + (sd > 0 ? 0 : Math.PI))); rr(ctx, sd * 0.13 - 0.09, -0.5, 0.18, 0.48 - lift * 0.05, 0.06); fs(ctx, P.shalwar, lw); ell(ctx, sd * 0.13, -0.02 - lift * 0.05, 0.1, 0.045); fs(ctx, '#5a3a26', lw); }
  ctx.translate(0, -bob);
  ctx.beginPath(); ctx.moveTo(-0.42, -1.55); ctx.lineTo(-0.5, -0.42); ctx.quadraticCurveTo(0, -0.36, 0.5, -0.42); ctx.lineTo(0.42, -1.55); ctx.closePath(); fs(ctx, P.kam, lw); // kameez
  ctx.save(); ctx.clip(); for (let i = 0; i < 6; i++) ln(ctx, -0.4 + i * 0.16, -1.5, -0.45 + i * 0.18, -0.4, lw * 0.6, 'rgba(50,40,70,.25)'); ctx.restore();
  // arms: left (screen left) down to the boy's hand, right holding his school bag
  const [hx, hy] = [(handTo[0] - x) / s, (handTo[1] - y) / s + bob];
  ctx.beginPath(); ctx.moveTo(-0.42, -1.5); ctx.quadraticCurveTo(-0.62, -1.15, hx + 0.04, hy - 0.04); ctx.lineWidth = 0.13; ctx.strokeStyle = P.ink; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 0.13 - lw * 2; ctx.strokeStyle = P.kam; ctx.stroke();
  ell(ctx, hx + 0.02, hy, 0.07, 0.06); fs(ctx, P.skinO, lw);
  ctx.beginPath(); ctx.moveTo(0.42, -1.5); ctx.quadraticCurveTo(0.62, -1.15, 0.6, -0.95); ctx.lineWidth = 0.13; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.lineWidth = 0.13 - lw * 2; ctx.strokeStyle = P.kam; ctx.stroke();
  ctx.save(); ctx.translate(0.6, -0.95); ctx.rotate(0.06 * Math.sin(ph)); ln(ctx, 0, 0, 0, 0.12, 0.03, '#1a2240'); rr(ctx, -0.17, 0.1, 0.34, 0.42, 0.08); fs(ctx, '#2c3960', lw); rr(ctx, -0.12, 0.3, 0.24, 0.16, 0.05); fs(ctx, '#3d4c7a', lw); ctx.restore();
  ell(ctx, 0.6, -0.95, 0.065, 0.06); fs(ctx, P.skinO, lw);
  // the dupatta: over her head, down her back
  smooth(ctx, [[0, -2.2], [0.24, -2.12], [0.32, -1.92], [0.36, -1.75], [0.55, -1.55], [0.56, -1.2], [0.5, -0.95], [0, -0.9], [-0.5, -0.95], [-0.56, -1.2], [-0.55, -1.55], [-0.36, -1.75], [-0.32, -1.92], [-0.24, -2.12]]);
  ctx.fillStyle = vgrad(ctx, -2.2, -0.9, [[0, '#f6f0e4'], [1, P.dupSh]]); ctx.fill(); fs(ctx, null, lw);
  for (const [a, b] of [[-0.25, -0.3], [0.05, 0.02], [0.3, 0.33]]) { ctx.beginPath(); ctx.moveTo(a * 0.6, -1.8); ctx.quadraticCurveTo(a, -1.4, b, -0.95); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = 'rgba(120,105,80,.35)'; ctx.stroke(); }
  ctx.restore();
}
function street(ctx, t) {
  ctx.fillStyle = vgrad(ctx, 0, 900, [[0, '#cfe0e2'], [1, '#f4dcae']]); ctx.fillRect(-200, -200, 1480, 1200);
  glow(ctx, 560, 560, 520, [255, 230, 170], 0.55);
  // the school beyond the gate
  rr(ctx, 160, 560, 760, 360, 6); fs(ctx, '#e2c690', 4);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { rr(ctx, 200 + c * 120, 600 + r * 150, 70, 96, 6); fs(ctx, '#5c6a6c', 3); ln(ctx, 235 + c * 120, 600 + r * 150, 235 + c * 120, 696 + r * 150, 3, '#e2c690'); }
  ln(ctx, 160, 742, 920, 742, 5, 'rgba(120,90,50,.4)');
  // a neem tree on the left
  for (const [x, y, r] of [[120, 640, 130], [230, 560, 110], [60, 520, 120], [190, 700, 100], [300, 640, 80]]) { ell(ctx, x, y, r, r * 0.82); fs(ctx, '#557a3f', 0); }
  for (const [x, y, r] of [[150, 590, 70], [250, 520, 60], [80, 480, 60]]) { ell(ctx, x, y, r, r * 0.8); fs(ctx, 'rgba(140,180,90,.5)', 0); }
  rr(ctx, 150, 700, 34, 240, 10); fs(ctx, '#5a3f2a', 3);
  // the ground and the road
  ctx.fillStyle = vgrad(ctx, 920, 1920, [[0, '#cbb48d'], [1, '#6c5a43']]); ctx.fillRect(-200, 920, 1480, 1100);
  ctx.beginPath(); ctx.moveTo(380, 920); ctx.lineTo(700, 920); ctx.lineTo(1250, 1920); ctx.lineTo(-170, 1920); ctx.closePath(); ctx.fillStyle = vgrad(ctx, 920, 1920, [[0, '#b7a283'], [1, '#5d5040']]); ctx.fill();
  // boundary walls and the gate
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + sd * 300, 900); ctx.lineTo(540 + sd * 760, 1040); ctx.lineTo(540 + sd * 760, 870); ctx.lineTo(540 + sd * 300, 800); ctx.closePath(); fs(ctx, '#efe3c8', 4); }
  for (const x of [230, 790]) { rr(ctx, x, 700, 64, 240, 4); fs(ctx, '#f3ead6', 4); rr(ctx, x - 8, 690, 80, 24, 4); fs(ctx, '#e1d3b2', 4); }
  ctx.beginPath(); ctx.moveTo(262, 712); ctx.quadraticCurveTo(540, 600, 822, 712); ctx.lineWidth = 22; ctx.strokeStyle = '#f3ead6'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = P.ink; ctx.stroke();
  rr(ctx, 330, 638, 420, 66, 8); fs(ctx, '#1e4d3d', 4);
  ctx.fillStyle = '#f4ebdd'; ctx.textAlign = 'center'; ctx.font = font(700, 32, SERIF); ctx.fillText('NOOR PUBLIC SCHOOL', 540, 683);
  // the open gate leaves
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + sd * 250, 940); ctx.lineTo(540 + sd * 345, 980); ctx.lineTo(540 + sd * 345, 800); ctx.lineTo(540 + sd * 250, 790); ctx.closePath(); fs(ctx, 'rgba(40,60,52,.0)', 4, '#2b3b35'); for (let i = 1; i < 6; i++) ln(ctx, 540 + sd * (250 + i * 16), 790 + i * 2, 540 + sd * (250 + i * 16), 940 + i * 7, 4, '#2b3b35'); }
}
function sWalk(ctx, t, D) {
  const S = D.scenes[5], T0 = S.f0 / D.fps;
  const u = t - T0, k = io(inv(T0 - 0.5, T0 + 2.4, t)), lin = inv(T0, T0 + 2.05, t);
  const z = lerp(1.0, 1.12, k);
  ctx.setTransform(z, 0, 0, z, 540 - 540 * z, 900 - lerp(900, 920, lin) * z);
  street(ctx, t);
  const sc = lerp(1, 0.8, lin), fy = lerp(1272, 1150, lin);
  // long morning shadows toward us
  for (const [sx, w] of [[430, 70], [612, 80]]) { ctx.beginPath(); ctx.ellipse(sx + (sx - 540) * 0.2, fy + 120 * sc, w * sc, 150 * sc, 0.08, 0, TAU); ctx.fillStyle = 'rgba(40,28,18,.28)'; ctx.fill(); }
  const hand = boyWalk(ctx, 446, fy, 400 * sc, u * 2.3 * TAU / 2 + 0.6, {});
  dadiWalk(ctx, 632, fy + 4, 540 * sc, u * 1.6 * TAU / 2, hand);
  petals(ctx, t, T0 - 0.3, 446, fy - 260 * sc, 120 * sc);
  motes(ctx, t, { seed: 21, n: 30, x: 140, y: 520, w: 800, h: 640, a: 0.5, vx: 7, vy: -11 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  vignette(ctx, 0.3); scrims(ctx, 0.45, 0.72);
}

const SCENES = { form_father: sFather, form_mother: sMother, night_dua: sNight, dadi_hand: sHand, gate: sGate, walk: sWalk };
export function drawScene(ctx, t, D) {
  const f = Math.round(t * D.fps), sc = D.scenes.find((s) => f >= s.f0 && f < s.f1) ?? D.scenes[D.scenes.length - 1];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1080, 1920); ctx.globalAlpha = 1; ctx.filter = 'none';
  SCENES[sc.id](ctx, t, D);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return sc.id;
}
