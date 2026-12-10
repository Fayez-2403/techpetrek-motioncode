// The 24 objects, one per sunnah: original line-and-light drawings in a 200 x 200 box centred on (0, 0), each with a small
// action driven by u (seconds since its slot began) and cue(i) (when word i of its line is spoken, slot-relative).
// Pure functions of their inputs (no clock, no unseeded random). Objects only: no people, faces of people or figures.
export const GOLD = '#ebc990', CREAM = '#fff6e4', WATER = '#9cc9f2', INK = '#0a1028';
const cl = (x) => Math.max(0, Math.min(1, x));
const out5 = (x) => 1 - Math.pow(1 - cl(x), 5);
const out3 = (x) => 1 - Math.pow(1 - cl(x), 3);
const io3 = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const TAU = Math.PI * 2;

function goldFill(c, y0 = -90, y1 = 90) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#fcebc0'); g.addColorStop(0.5, '#e4bb78'); g.addColorStop(1, '#a9793a');
  return g;
}
function glow(c, b = 16, col = 'rgba(235,201,144,0.55)') { c.shadowBlur = b * (c._s || 1); c.shadowColor = col; }
function noGlow(c) { c.shadowBlur = 0; }
function stroke(c, w = 5, col = GOLD) { c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function star4(c, x, y, r, a) {
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.beginPath();
  for (let i = 0; i < 8; i++) { const rr_ = i % 2 ? r * 0.28 : r; const an = i * Math.PI / 4; c.lineTo(Math.cos(an) * rr_, Math.sin(an) * rr_); }
  c.closePath(); c.fillStyle = CREAM; glow(c, 10, 'rgba(255,246,228,0.8)'); c.fill(); c.restore();
}
function hash(n) { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function crescent(c, x, y, r, fill = CREAM) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x + r * 0.42, y - r * 0.22, r * 0.86, 0, TAU, true);
  c.fillStyle = fill; glow(c, 14, 'rgba(255,246,228,0.6)'); c.fill('evenodd'); c.restore();
}
function mat(c, y = 52, w = 150, h = 40, phase = 0) {               // a prayer mat in light perspective
  c.save(); c.beginPath(); c.moveTo(-w / 2 + 14, y); c.lineTo(w / 2 - 14, y); c.lineTo(w / 2, y + h); c.lineTo(-w / 2, y + h); c.closePath();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1f6b55'); g.addColorStop(1, '#134537');
  c.fillStyle = g; c.fill(); stroke(c, 3, GOLD);
  c.beginPath(); c.moveTo(-14, y + 6); c.quadraticCurveTo(0, y - 2 - phase, 14, y + 6); stroke(c, 2.5, GOLD);
  c.restore();
}
function lantern(c, x, y, s, flame = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-22, -34); c.lineTo(22, -34); c.lineTo(30, 28); c.lineTo(-30, 28); c.closePath();
  c.fillStyle = 'rgba(255,214,140,' + (0.15 + 0.4 * flame) + ')'; glow(c, 30 * flame, 'rgba(255,200,110,0.9)'); c.fill(); noGlow(c);
  c.fillStyle = goldFill(c, -60, 40);
  c.beginPath(); c.moveTo(-28, -34); c.lineTo(0, -58); c.lineTo(28, -34); c.closePath(); c.fill();
  rr(c, -32, 28, 64, 9, 3); c.fill();
  c.beginPath(); c.arc(0, -64, 7, 0, TAU); c.lineWidth = 3; c.strokeStyle = GOLD; c.stroke();
  c.beginPath(); c.moveTo(-22, -34); c.lineTo(-30, 28); c.moveTo(22, -34); c.lineTo(30, 28); c.moveTo(0, -34); c.lineTo(0, 28); stroke(c, 2.5, GOLD);
  if (flame > 0.02) {
    const f = flame * (1 + 0.06 * Math.sin(t * 13) + 0.04 * Math.sin(t * 29));
    c.beginPath(); c.moveTo(0, 14 - 30 * f); c.quadraticCurveTo(10 * f, 6, 0, 16); c.quadraticCurveTo(-10 * f, 6, 0, 14 - 30 * f);
    c.fillStyle = '#fff3cf'; glow(c, 24, 'rgba(255,220,140,1)'); c.fill();
  }
  c.restore();
}

export const ICONS = {
  // 01 the sun rises over the pillow's edge: "wake up with Alhamdulillah"
  wake(c, u) {
    const rise = out3(u / 1.3);
    c.save(); c.beginPath(); c.rect(-100, -100, 200, 140); c.clip();
    const sy = 40 - 52 * rise;
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + (i + 0.5) * Math.PI / 11, l = 26 + 30 * rise + 6 * Math.sin(u * 3 + i);
      c.beginPath(); c.moveTo(Math.cos(a) * 46, sy + Math.sin(a) * 46); c.lineTo(Math.cos(a) * (46 + l), sy + Math.sin(a) * (46 + l));
      c.globalAlpha = 0.35 + 0.6 * rise; stroke(c, 4, GOLD);
    }
    c.globalAlpha = 1; c.beginPath(); c.arc(0, sy, 36, 0, TAU); c.fillStyle = goldFill(c, sy - 36, sy + 36); glow(c, 30); c.fill();
    c.restore(); noGlow(c);
    c.beginPath(); c.moveTo(-88, 40); c.lineTo(88, 40); stroke(c, 4, GOLD);
    rr(c, -62, 50, 124, 30, 15); c.fillStyle = 'rgba(255,246,228,0.16)'; c.fill(); stroke(c, 3, 'rgba(235,201,144,0.7)');
  },
  // 02 a siwak stick, its fibres brushing, then a clean glint
  siwak(c, u) {
    const br = u < 1.6 ? Math.sin(u * 15) * 7 * (1 - u / 1.6) : 0;
    c.save(); c.rotate(-0.55); c.translate(br, 0);
    rr(c, -78, -9, 140, 18, 9); const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#d9ab6a'); g.addColorStop(1, '#8c5f2c');
    c.fillStyle = g; glow(c, 14); c.fill(); noGlow(c);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-60 + i * 30, -6); c.lineTo(-50 + i * 30, 6); c.globalAlpha = 0.35; stroke(c, 2, '#5a3a18'); }
    c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const y = -8 + i * 2; c.beginPath(); c.moveTo(62, y); c.lineTo(84 + 4 * Math.sin(i * 2 + u * 9), y + (i - 4) * 1.6); stroke(c, 2.2, CREAM); }
    c.restore();
    const sp = cl((u - 0.9) / 0.6);
    star4(c, 58, -64, 13 * out3(sp), sp * (0.6 + 0.4 * Math.sin(u * 6)));
    star4(c, 78, -30, 8 * out3(sp - 0.2), sp);
  },
  // 03 a mihrab at first light; two lamps for the two rak'ahs
  fajr(c, u) {
    c.save(); c.beginPath(); c.moveTo(-58, 70); c.lineTo(-58, -20); c.quadraticCurveTo(-58, -70, 0, -92); c.quadraticCurveTo(58, -70, 58, -20); c.lineTo(58, 70); c.closePath();
    const g = c.createLinearGradient(0, -90, 0, 70); g.addColorStop(0, 'rgba(232,150,96,0.55)'); g.addColorStop(0.7, 'rgba(120,90,140,0.25)'); g.addColorStop(1, 'rgba(10,16,40,0.2)');
    c.fillStyle = g; c.fill(); glow(c, 12); stroke(c, 5, GOLD); c.restore(); noGlow(c);
    c.beginPath(); c.moveTo(-90, 70); c.lineTo(90, 70); stroke(c, 4, GOLD);
    [0.25, 0.75].forEach((t0, i) => {
      const a = out3((u - t0) / 0.4), x = i ? 22 : -22;
      c.beginPath(); c.moveTo(x, -42); c.lineTo(x, -22); c.globalAlpha = 0.7; stroke(c, 2, GOLD); c.globalAlpha = 1;
      c.beginPath(); c.arc(x, -10, 10, 0, TAU); c.fillStyle = `rgba(255,236,190,${0.15 + 0.85 * a})`; glow(c, 26 * a, 'rgba(255,210,130,1)'); c.fill(); noGlow(c);
      stroke(c, 2.5, GOLD);
    });
  },
  // 04 an ewer pours into a basin
  wudu(c, u) {
    const pour = out3(u / 0.5);
    c.save(); c.translate(-30, -40); c.rotate(-0.5 * pour);
    c.beginPath(); c.ellipse(0, 0, 30, 34, 0, 0, TAU); c.fillStyle = goldFill(c, -34, 34); glow(c, 16); c.fill(); noGlow(c);
    rr(c, -9, -52, 18, 22, 4); c.fill();
    c.beginPath(); c.moveTo(24, -6); c.quadraticCurveTo(52, -14, 60, -38); stroke(c, 7, '#d8ad6c');
    c.beginPath(); c.moveTo(-26, -20); c.quadraticCurveTo(-56, -4, -26, 18); stroke(c, 5, '#c79a58');
    c.restore();
    const sx = -30 + Math.cos(-0.5 * pour) * 60 - Math.sin(-0.5 * pour) * -38, sy = -40 + Math.sin(-0.5 * pour) * 60 + Math.cos(-0.5 * pour) * -38;
    if (pour > 0.6) {
      const len = cl((u - 0.35) / 0.4);
      c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + 22, sy + 30, 34, sy + (62 - sy) * len); c.globalAlpha = 0.9; stroke(c, 5, WATER); c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const p = ((u * 1.6 + i / 3) % 1); c.beginPath(); c.arc(34 + (i - 1) * 8, sy + 10 + p * (62 - sy - 10), 3, 0, TAU); c.fillStyle = WATER; c.globalAlpha = len * (1 - p); c.fill(); }
      c.globalAlpha = 1;
    }
    c.beginPath(); c.ellipse(34, 64, 58, 12, 0, 0, Math.PI); c.lineTo(-24, 64); c.fillStyle = goldFill(c, 50, 90); c.fill();
    c.beginPath(); c.ellipse(34, 64, 58, 12, 0, 0, TAU); c.fillStyle = 'rgba(156,201,242,0.5)'; c.fill(); stroke(c, 3, GOLD);
    for (let i = 0; i < 2; i++) { const p = ((u - 0.9) * 0.8 + i * 0.5) % 1; if (u < 0.9) break;
      c.beginPath(); c.ellipse(34, 64, 8 + 44 * p, 2 + 9 * p, 0, 0, TAU); c.globalAlpha = 0.7 * (1 - p); stroke(c, 2, CREAM); c.globalAlpha = 1; }
  },
  // 05 the clock hand reaches the hour, and the dome lights
  clock(c, u) {
    c.beginPath(); c.arc(0, 8, 64, 0, TAU); c.fillStyle = 'rgba(255,246,228,0.1)'; c.fill(); glow(c, 14); stroke(c, 5, GOLD); noGlow(c);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.moveTo(Math.cos(a) * 52, 8 + Math.sin(a) * 52); c.lineTo(Math.cos(a) * 58, 8 + Math.sin(a) * 58); stroke(c, i % 3 ? 2 : 4, GOLD); }
    const m = -Math.PI / 2 - 2.2 * (1 - out5(u / 0.95));
    c.beginPath(); c.moveTo(0, 8); c.lineTo(Math.cos(m) * 46, 8 + Math.sin(m) * 46); stroke(c, 4, CREAM);
    c.beginPath(); c.moveTo(0, 8); c.lineTo(Math.cos(-2.6) * 30, 8 + Math.sin(-2.6) * 30); stroke(c, 5, CREAM);
    c.beginPath(); c.arc(0, 8, 5, 0, TAU); c.fillStyle = GOLD; c.fill();
    const hit = cl((u - 0.95) / 0.25) * (1 - cl((u - 1.3) / 0.8));
    c.beginPath(); c.arc(0, 8, 64 + 18 * cl((u - 0.95) / 0.6), 0, TAU); c.globalAlpha = hit; stroke(c, 3, GOLD); c.globalAlpha = 1;
    c.beginPath(); c.moveTo(-14, -56); c.quadraticCurveTo(0, -84, 14, -56); c.closePath(); c.fillStyle = goldFill(c, -84, -56); c.fill();
    crescent(c, 0, -92, 6, GOLD);
  },
  // 06 a mirror and a comb that starts on the right
  comb(c, u) {
    c.beginPath(); c.ellipse(-14, -6, 50, 66, 0, 0, TAU); const g = c.createLinearGradient(-60, -70, 40, 60); g.addColorStop(0, 'rgba(200,220,245,0.32)'); g.addColorStop(1, 'rgba(60,80,120,0.2)');
    c.fillStyle = g; c.fill(); glow(c, 14); stroke(c, 6, GOLD); noGlow(c);
    c.beginPath(); c.moveTo(-14, 60); c.lineTo(-14, 86); stroke(c, 6, GOLD); c.beginPath(); c.moveTo(-40, 88); c.lineTo(12, 88); stroke(c, 6, GOLD);
    c.beginPath(); c.moveTo(-40, -40); c.lineTo(-20, -56); c.globalAlpha = 0.5; stroke(c, 3, CREAM); c.globalAlpha = 1;
    const y = -40 + 70 * io3((u % 1.4) / 1.1) * (u < 2.8 ? 1 : 0) + (u >= 2.8 ? 30 : 0);
    c.save(); c.translate(50, y); c.rotate(0.15);
    rr(c, -6, -34, 14, 68, 4); c.fillStyle = goldFill(c, -34, 34); glow(c, 12); c.fill(); noGlow(c);
    for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(8, -30 + i * 6); c.lineTo(26, -30 + i * 6); stroke(c, 2.5, GOLD); }
    c.restore();
    const a = 0.5 + 0.5 * Math.sin(u * 4);
    c.beginPath(); c.moveTo(78, -64); c.lineTo(92, -50); c.lineTo(78, -36); c.globalAlpha = 0.4 + 0.5 * a; stroke(c, 4, GOLD); c.globalAlpha = 1;
  },
  // 07 the right slipper lands first; the left lifts off on "Left"
  shoes(c, u, cue) {
    const land = out5(u / 0.42), off = out3((u - (cue(4) ?? 1.4)) / 0.5);
    const shoe = (x, y, a, alpha) => {
      c.save(); c.translate(x, y); c.globalAlpha = alpha;
      c.beginPath(); c.moveTo(0, -56); c.bezierCurveTo(30, -56, 30, 20, 20, 50); c.quadraticCurveTo(0, 64, -20, 50); c.bezierCurveTo(-30, 20, -30, -56, 0, -56);
      c.fillStyle = goldFill(c, -56, 60); glow(c, 16 * a); c.fill(); noGlow(c);
      c.beginPath(); c.moveTo(-20, -18); c.quadraticCurveTo(0, -36, 20, -18); stroke(c, 5, '#8a5f2c');
      c.restore();
    };
    shoe(-38, 6 - 40 * off, 0.4, 1 - 0.85 * off);
    shoe(38, 6 - 90 * (1 - land), 1, cl(u / 0.15));
    if (u > 0.4 && u < 1.1) { const p = (u - 0.4) / 0.7; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(38 + (i - 2) * 14 * (1 + p), 64 - 10 * p, 3, 0, TAU); c.fillStyle = CREAM; c.globalAlpha = 0.6 * (1 - p); c.fill(); } c.globalAlpha = 1; }
  },
  // 08 the forenoon sun over the prayer mat, a beam between them
  duha(c, u) {
    const s = out3(u / 0.8);
    c.beginPath(); c.moveTo(-18, -38); c.lineTo(18, -38); c.lineTo(62, 56); c.lineTo(-62, 56); c.closePath();
    const g = c.createLinearGradient(0, -40, 0, 60); g.addColorStop(0, `rgba(255,232,170,${0.35 * s})`); g.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = g; c.fill();
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + u * 0.25; c.beginPath(); c.moveTo(Math.cos(a) * 36, -58 + Math.sin(a) * 36); c.lineTo(Math.cos(a) * (46 + 8 * s), -58 + Math.sin(a) * (46 + 8 * s)); stroke(c, 4, GOLD); }
    c.beginPath(); c.arc(0, -58, 28, 0, TAU); c.fillStyle = goldFill(c, -86, -30); glow(c, 30); c.fill(); noGlow(c);
    mat(c, 50, 160, 40, 2 * Math.sin(u * 2));
  },
  // 09 a smile drawn in light, then a small heart rises: "it is charity"
  smile(c, u, cue) {
    c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fillStyle = 'rgba(255,246,228,0.08)'; c.fill(); glow(c, 14); stroke(c, 5, GOLD); noGlow(c);
    [-1, 1].forEach((s) => { c.beginPath(); c.arc(s * 22, -16, 6, 0, TAU); c.fillStyle = GOLD; c.fill(); });
    const p = out3((u - 0.15) / 0.55);
    c.beginPath(); c.arc(0, 2, 36, Math.PI * (0.5 - 0.42 * p), Math.PI * (0.5 + 0.42 * p)); stroke(c, 6, CREAM);
    const h = out3((u - (cue(6) ?? 1.6)) / 0.6);
    if (h > 0) { c.save(); c.translate(52, -54 - 26 * h); c.scale(0.5 + 0.5 * h, 0.5 + 0.5 * h); c.globalAlpha = h;
      c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-26, -4, -12, -26, 0, -12); c.bezierCurveTo(12, -26, 26, -4, 0, 14);
      c.fillStyle = '#f2a0a0'; glow(c, 16, 'rgba(242,160,160,0.8)'); c.fill(); c.restore(); }
  },
  // 10 a greeting, then its answer: to people you know and people you don't
  salam(c, u, cue) {
    const bub = (x, y, w, txt, p, flip) => {
      if (p <= 0) return;
      c.save(); c.translate(x, y); const s = 0.6 + 0.4 * out5(p); c.scale(s, s); c.globalAlpha = cl(p * 3);
      rr(c, -w / 2, -26, w, 52, 26); c.fillStyle = flip ? 'rgba(255,246,228,0.14)' : goldFill(c, -26, 26); glow(c, 14); c.fill(); noGlow(c);
      c.beginPath(); c.moveTo(flip ? w / 2 - 30 : -w / 2 + 30, 22); c.lineTo(flip ? w / 2 - 18 : -w / 2 + 18, 42); c.lineTo(flip ? w / 2 - 50 : -w / 2 + 50, 24); c.fill();
      if (flip) stroke(c, 2.5, GOLD);
      c.font = '30px FAr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = flip ? CREAM : INK; c.direction = 'rtl'; c.fillText(txt, 0, 2);
      c.restore();
    };
    bub(-18, -36, 170, 'السلام عليكم', u / 0.35, false);
    bub(18, 44, 170, 'وعليكم السلام', (u - (cue(5) ?? 1.4)) / 0.35, true);
  },
  // 11 a bowl of food with rising steam, and a round of bread
  bowl(c, u) {
    for (let i = 0; i < 3; i++) {
      c.beginPath(); const x0 = -24 + i * 24;
      for (let k = 0; k <= 20; k++) { const y = -10 - k * 3.4, x = x0 + 7 * Math.sin(k * 0.45 - u * 3.2 + i); k ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.globalAlpha = 0.55 * out3(u / 0.6); stroke(c, 3.5, CREAM); c.globalAlpha = 1;
    }
    c.beginPath(); c.ellipse(0, 0, 70, 14, 0, 0, TAU); c.fillStyle = '#7a4a26'; c.fill();
    c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-64, 60, 0, 62); c.quadraticCurveTo(64, 60, 70, 0); c.closePath(); c.fillStyle = goldFill(c, 0, 62); glow(c, 18); c.fill(); noGlow(c);
    c.beginPath(); c.ellipse(0, 0, 70, 14, 0, 0, TAU); stroke(c, 3, GOLD);
    c.save(); c.translate(70, 50); c.rotate(0.2); c.beginPath(); c.ellipse(0, 0, 30, 12, 0, 0, TAU); c.fillStyle = '#d6a466'; c.fill(); stroke(c, 2.5, GOLD);
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 10, -2, 2, 0, TAU); c.fillStyle = '#8a5a2a'; c.fill(); } c.restore();
  },
  // 12 a word of good (a heart in the bubble), then the bubble folds into a quiet dot
  speech(c, u, cue) {
    const q = out3((u - (cue(4) ?? 1.0) - 0.2) / 0.5);
    const w = 150 - 120 * q, h = 92 - 62 * q;
    rr(c, -w / 2, -h / 2 - 10, w, h, Math.min(w, h) / 2); c.fillStyle = 'rgba(255,246,228,0.1)'; c.fill(); glow(c, 14); stroke(c, 5, GOLD); noGlow(c);
    if (q < 0.9) { c.beginPath(); c.moveTo(-30 * (1 - q), h / 2 - 12); c.lineTo(-44 * (1 - q), h / 2 + 18 * (1 - q)); c.lineTo(-6 * (1 - q), h / 2 - 12); stroke(c, 5, GOLD); }
    const hp = out5((u - 0.2) / 0.4) * (1 - q);
    if (hp > 0) { c.save(); c.translate(0, -12); c.scale(hp * 1.3, hp * 1.3); c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-26, -4, -12, -26, 0, -12); c.bezierCurveTo(12, -26, 26, -4, 0, 14);
      c.fillStyle = goldFill(c, -20, 14); glow(c, 16); c.fill(); c.restore(); }
    if (q > 0.6) for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 9, -10, 3, 0, TAU); c.fillStyle = CREAM; c.globalAlpha = (q - 0.6) / 0.4; c.fill(); c.globalAlpha = 1; }
  },
  // 13 an angry flame that cools to a calm candle on "angry"
  flame(c, u, cue) {
    const k = out3((u - (cue(3) ?? 0.9) - 0.15) / 0.7), f = 1 - 0.62 * k;
    rr(c, -16, 22, 32, 62, 6); c.fillStyle = 'rgba(255,246,228,0.85)'; c.fill(); stroke(c, 3, GOLD);
    c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 12); stroke(c, 3, '#3a2a18');
    const fl = (1 - k) * (Math.sin(u * 17) * 6 + Math.sin(u * 31) * 4);
    const top = 14 - 96 * f, wd = 34 * f + 8;
    c.beginPath(); c.moveTo(fl * 0.6, top); c.bezierCurveTo(wd, top + 40 * f, wd * 0.9, 14, 0, 18); c.bezierCurveTo(-wd * 0.9, 14, -wd, top + 40 * f, fl * 0.6, top);
    const g = c.createLinearGradient(0, top, 0, 18);
    g.addColorStop(0, k < 0.5 ? '#ff7a3a' : '#fff3cf'); g.addColorStop(1, k < 0.5 ? '#c8331c' : '#e9b766');
    c.fillStyle = g; glow(c, 30, k < 0.5 ? 'rgba(255,110,60,0.9)' : 'rgba(255,220,140,0.9)'); c.fill(); noGlow(c);
  },
  // 14 a rain cloud over the prayer mat parts on "pray"; light falls on the mat
  cloud(c, u, cue) {
    const p = out3((u - (cue(4) ?? 1.4)) / 0.7);
    if (p > 0) { c.beginPath(); c.moveTo(-14, -40); c.lineTo(14, -40); c.lineTo(70, 56); c.lineTo(-70, 56); c.closePath();
      const g = c.createLinearGradient(0, -40, 0, 60); g.addColorStop(0, `rgba(255,232,170,${0.45 * p})`); g.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = g; c.fill(); }
    mat(c, 50, 160, 40);
    for (let i = 0; i < 9; i++) { const ph = (u * 1.8 + hash(i)) % 1, x = -50 + i * 12; c.beginPath(); c.moveTo(x - 4 * ph, -34 + ph * 60); c.lineTo(x - 4 * ph - 3, -24 + ph * 60);
      c.globalAlpha = (1 - p) * 0.8 * (1 - ph); stroke(c, 2.5, WATER); }
    c.globalAlpha = 1;
    [-1, 1].forEach((s) => {
      c.save(); c.translate(s * 70 * p, -60 - 10 * p); c.globalAlpha = 1 - 0.5 * p;
      c.beginPath(); c.arc(s * 0 - 30, 0, 26, 0, TAU); c.arc(4, -12, 32, 0, TAU); c.arc(38, 2, 24, 0, TAU); c.rect(-40, 0, 76, 24);
      c.fillStyle = '#4b5577'; c.fill(); c.restore();
    });
    c.globalAlpha = 1;
  },
  // 15 tasbih beads light round, and "70+" settles in the middle on "seventy"
  tasbih(c, u, cue) {
    const n = 33, lit = Math.floor(cl(u / 2.2) * n * 2.2);
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * TAU / n; const on = i < (lit % (n + 1)) || lit > n;
      c.beginPath(); c.arc(Math.cos(a) * 70, Math.sin(a) * 70, 7, 0, TAU); c.fillStyle = on ? goldFill(c, -80, 80) : 'rgba(235,201,144,0.25)'; if (on) glow(c, 10); c.fill(); noGlow(c); }
    c.beginPath(); c.moveTo(0, 70); c.lineTo(0, 92); stroke(c, 3, GOLD); c.beginPath(); c.arc(0, 98, 6, 0, TAU); c.fillStyle = GOLD; c.fill();
    const s = out5((u - (cue(4) ?? 1.2)) / 0.45);
    if (s > 0) { c.save(); c.scale(0.6 + 0.4 * s, 0.6 + 0.4 * s); c.globalAlpha = s; c.font = 'italic 64px FItalic'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = goldFill(c, -30, 30); glow(c, 16); c.fillText('70+', 0, 4); c.restore(); }
  },
  // 16 a medallion with the salawat glyph; ten lights answer the one on "ten"
  salawat(c, u, cue) {
    c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fillStyle = 'rgba(255,246,228,0.08)'; c.fill(); glow(c, 18); stroke(c, 5, GOLD); noGlow(c);
    c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.globalAlpha = 0.5; stroke(c, 1.5, GOLD); c.globalAlpha = 1;
    c.font = '66px FAr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = goldFill(c, -30, 30); c.fillText('ﷺ', 0, 6);
    const one = out3((u - 0.2) / 0.4), ten = out5((u - (cue(7) ?? 1.6)) / 0.7);
    if (ten <= 0) star4(c, 0, -86, 10 * one, one);
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10; star4(c, Math.cos(a) * (62 + 26 * ten), Math.sin(a) * (62 + 26 * ten), 9, ten); }
  },
  // 17 a month's card: three days light up (the narration names no particular days, so neither does the card)
  calendar(c, u) {
    rr(c, -74, -66, 148, 140, 14); c.fillStyle = 'rgba(255,246,228,0.1)'; c.fill(); glow(c, 14); stroke(c, 4, GOLD); noGlow(c);
    rr(c, -74, -66, 148, 30, [14, 14, 0, 0]); c.fillStyle = goldFill(c, -66, -36); c.fill();
    crescent(c, 0, -51, 8, INK);
    const on = [[1, 1], [3, 2], [5, 3]];
    for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) {
      const x = -60 + k * 20, y = -16 + r * 20, j = on.findIndex(([a, b]) => a === k && b === r);
      const lit = j >= 0 ? out5((u - 0.25 - j * 0.35) / 0.3) : 0;
      c.beginPath(); c.arc(x, y, 4 + 5 * lit, 0, TAU); c.fillStyle = lit ? goldFill(c, y - 9, y + 9) : 'rgba(235,201,144,0.3)'; if (lit) glow(c, 12 * lit); c.fill(); noGlow(c);
    }
  },
  // 18 dates in a bowl at sunset; one lifts; a glass of water beside it
  dates(c, u) {
    crescent(c, -64, -66, 14);
    rr(c, 50, -16, 34, 70, 6); c.fillStyle = 'rgba(156,201,242,0.35)'; c.fill(); stroke(c, 3, CREAM);
    c.beginPath(); c.rect(52, 6, 30, 46); c.fillStyle = 'rgba(156,201,242,0.45)'; c.fill();
    const lift = out3((u - 0.5) / 0.6) * (1 - out3((u - 1.8) / 0.5));
    const D = [[-46, 10, -0.5], [-20, 4, 0.2], [6, 10, -0.2], [-34, 22, 0.4], [-6, 24, -0.6]];
    D.forEach(([x, y, a], i) => { c.save(); c.translate(x, y - (i === 1 ? 46 * lift : 0)); c.rotate(a);
      c.beginPath(); c.ellipse(0, 0, 16, 9, 0, 0, TAU); const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#a35a2a'); g.addColorStop(1, '#4e2410');
      c.fillStyle = g; glow(c, 6, 'rgba(255,190,120,0.5)'); c.fill(); noGlow(c); c.beginPath(); c.ellipse(-4, -3, 6, 2, 0, 0, TAU); c.fillStyle = 'rgba(255,220,180,0.5)'; c.fill(); c.restore(); });
    c.beginPath(); c.moveTo(-74, 22); c.quadraticCurveTo(-66, 70, -20, 72); c.quadraticCurveTo(26, 70, 34, 22); c.closePath(); c.fillStyle = goldFill(c, 22, 72); glow(c, 16); c.fill(); noGlow(c);
  },
  // 19 witr: one lantern lit under the moon
  witr(c, u) {
    crescent(c, 44, -70, 20);
    lantern(c, -6, 30, 1.25, out3((u - 0.2) / 0.5), u);
  },
  // 20 a drop falls into a small basin holding the moon
  drop(c, u) {
    c.beginPath(); c.ellipse(0, 60, 74, 16, 0, 0, Math.PI); c.lineTo(-74, 60); c.fillStyle = goldFill(c, 44, 80); c.fill();
    c.beginPath(); c.ellipse(0, 60, 74, 16, 0, 0, TAU); c.fillStyle = 'rgba(40,60,110,0.8)'; c.fill(); stroke(c, 3, GOLD);
    crescent(c, 16, 58, 7);
    const ph = (u % 1.15) / 1.15;
    if (ph < 0.55) { const y = -80 + 140 * (ph / 0.55) ** 2;
      c.beginPath(); c.moveTo(0, y - 16); c.quadraticCurveTo(10, y, 0, y + 8); c.quadraticCurveTo(-10, y, 0, y - 16); c.fillStyle = WATER; glow(c, 12, 'rgba(156,201,242,0.9)'); c.fill(); noGlow(c);
    } else { const p = (ph - 0.55) / 0.45; c.beginPath(); c.ellipse(0, 60, 8 + 50 * p, 2 + 10 * p, 0, 0, TAU); c.globalAlpha = 1 - p; stroke(c, 2.5, CREAM); c.globalAlpha = 1; }
  },
  // 21 a sheet shaken out: its edge waves and the dust flies off
  sheet(c, u) {
    const amp = 18 * Math.exp(-u * 1.1) + 2;
    c.beginPath();
    for (let k = 0; k <= 30; k++) { const x = -80 + k * 160 / 30; const y = -40 + amp * Math.sin(k * 0.5 - u * 9) * (k / 30); k ? c.lineTo(x, y) : c.moveTo(x, y); }
    for (let k = 30; k >= 0; k--) { const x = -80 + k * 160 / 30; const y = 50 + amp * Math.sin(k * 0.5 - u * 9 + 0.8) * (k / 30); c.lineTo(x, y); }
    c.closePath(); const g = c.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, 'rgba(255,246,228,0.9)'); g.addColorStop(1, 'rgba(229,207,170,0.75)');
    c.fillStyle = g; glow(c, 16); c.fill(); noGlow(c); stroke(c, 3, GOLD);
    for (let i = 0; i < 14; i++) { const p = cl((u - hash(i) * 0.8) / 1.2); if (p <= 0 || p >= 1) continue;
      c.beginPath(); c.arc(80 + 70 * p * (0.6 + hash(i + 9)), -40 + (hash(i + 3) - 0.5) * 100 - 30 * p, 2.5, 0, TAU); c.fillStyle = GOLD; c.globalAlpha = 1 - p; c.fill(); }
    c.globalAlpha = 1;
  },
  // 22 Ayat al-Kursi: the book on its stand, and a guard of light closes over it
  kursi(c, u) {
    const g = out3((u - 0.5) / 0.9);
    if (g > 0) { c.beginPath(); c.arc(0, 40, 92 * (0.85 + 0.15 * g), Math.PI, 0); c.globalAlpha = 0.7 * g; glow(c, 26); stroke(c, 4, GOLD); noGlow(c);
      c.beginPath(); c.arc(0, 40, 92, Math.PI, 0); c.fillStyle = `rgba(255,232,170,${0.08 * g})`; c.fill(); c.globalAlpha = 1; }
    c.beginPath(); c.moveTo(-50, 70); c.lineTo(50, 36); c.moveTo(50, 70); c.lineTo(-50, 36); stroke(c, 6, '#a4733a');
    [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(0, 36); c.quadraticCurveTo(s * 34, 18, s * 72, 26); c.lineTo(s * 72, -22); c.quadraticCurveTo(s * 34, -32, 0, -14); c.closePath();
      c.fillStyle = '#fff6e4'; glow(c, 18); c.fill(); noGlow(c); stroke(c, 3, GOLD);
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(s * 12, -6 + i * 10); c.quadraticCurveTo(s * 36, -18 + i * 10, s * 60, -12 + i * 10); c.globalAlpha = 0.45; stroke(c, 2, '#8a6a3a'); c.globalAlpha = 1; } });
    c.font = '26px FAr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = GOLD; c.direction = 'rtl'; c.globalAlpha = out3((u - 0.3) / 0.5);
    c.fillText('آية الكرسي', 0, -62); c.globalAlpha = 1;
  },
  // 23 a bed with the pillow on the right; the moon through the window
  bed(c, u) {
    rr(c, -64, -84, 46, 52, 6); c.fillStyle = 'rgba(30,45,90,0.8)'; c.fill(); stroke(c, 3, GOLD); crescent(c, -40, -58, 10);
    c.beginPath(); c.moveTo(-86, 70); c.lineTo(-86, 20); c.moveTo(86, 70); c.lineTo(86, -14); stroke(c, 6, GOLD);
    rr(c, -86, 24, 172, 22, 6); c.fillStyle = goldFill(c, 20, 50); glow(c, 14); c.fill(); noGlow(c);
    const pz = out5(u / 0.5);
    rr(c, 36, 8 - 30 * (1 - pz), 46, 20, 10); c.fillStyle = CREAM; c.fill();
    c.beginPath(); c.moveTo(-80, 24); c.quadraticCurveTo(-20, 6 + 2 * Math.sin(u * 1.5), 30, 18); c.lineTo(30, 24); c.closePath(); c.fillStyle = 'rgba(120,150,210,0.85)'; c.fill(); stroke(c, 2.5, GOLD);
    const a = 0.5 + 0.5 * Math.sin(u * 4);
    c.beginPath(); c.moveTo(70, -40); c.lineTo(86, -26); c.lineTo(70, -12); c.globalAlpha = 0.35 + 0.55 * a; stroke(c, 4, GOLD); c.globalAlpha = 1;
  },
  // 24 sleep in His name: the lantern lowers to an ember and the stars come out
  lamp(c, u) {
    const d = out3((u - 1.2) / 2.2);
    for (let i = 0; i < 9; i++) star4(c, -86 + hash(i) * 172, -90 + hash(i + 20) * 70, 5 + 5 * hash(i + 40), d * (0.5 + 0.5 * Math.sin(u * 2 + i)));
    crescent(c, 56, -66, 16);
    lantern(c, 0, 34, 1.2, 1 - 0.7 * d, u);
  },
};
