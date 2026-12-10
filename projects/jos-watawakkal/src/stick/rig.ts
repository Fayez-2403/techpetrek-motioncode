// @ts-nocheck
// Stick-figure rig, ported from claude-animation-skills/stick-figure (web/lib.js + web/chars.js)
// MIT License, Copyright (c) 2026 Artem Novitckii (github.com/artemnovitckii/claude-animation-skills).
// Ported to TypeScript for Remotion. Every draw is a pure function of its arguments: no clock, no unseeded random.
// Added for this reel: hijab + abaya, kufi + beard, mortarboard, backpack, hair tuft, worried brows, thought bubble, scribble.

export const INK = '#221c22';
export const HEAD = '#f6f2ea', HEAD_SH = '#dcd5ca';
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t) => t * t * t;
export const backOut = (t) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export function kf(t, keys, fn = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const e = (keys[i + 1][2] || fn)(inv(t0, t1, t));
      if (Array.isArray(v0)) return v0.map((x, j) => lerp(x, v1[j], e));
      return lerp(v0, v1, e);
    }
  }
  return keys[keys.length - 1][1];
}
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
export function shake(t, amp, freq = 1, seed = 0) {
  return [amp * (Math.sin(t * 13.1 * freq + seed) * 0.6 + Math.sin(t * 7.3 * freq + 1.3 + seed) * 0.4),
          amp * (Math.sin(t * 11.7 * freq + 2.1 + seed) * 0.6 + Math.sin(t * 5.9 * freq + 0.4 + seed) * 0.4)];
}

// ---------- primitives ----------
export function path(ctx, pts, close = true) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
export function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function fillStroke(ctx, fill, lw = 6, stroke = INK) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
export function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, r), 0, TAU); }
export function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
export function line(ctx, x1, y1, x2, y2, lw, col = INK) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }
export function shadeShape(ctx, drawPath, side = 1, amt = 0.16, w = 0.45, bbox) {
  ctx.save(); drawPath(); ctx.clip();
  const [x, y, bw, bh] = bbox; ctx.fillStyle = `rgba(30,10,40,${amt})`;
  if (side > 0) ctx.fillRect(x + bw * (1 - w), y, bw * w + 2, bh); else ctx.fillRect(x - 2, y, bw * w, bh);
  ctx.restore();
}
export function cloudShape(ctx, x, y, s, seed = 1) {
  const r = rng(seed); ctx.beginPath();
  const bumps = [[-1.1, 0.15, 0.45], [-0.55, -0.2, 0.62], [0.1, -0.38, 0.72], [0.75, -0.12, 0.55], [1.2, 0.18, 0.4]];
  bumps.forEach(([bx, by, br]) => { const k = 0.85 + r() * 0.3; ctx.moveTo(x + (bx + br * k) * s, y + by * s); ctx.arc(x + bx * s, y + by * s, br * k * s, 0, TAU); });
  ctx.rect(x - 1.3 * s, y + 0.05 * s, 2.6 * s, 0.4 * s);
}
export function sweat(ctx, x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * 0.7, y, x, y + s * 0.55); ctx.quadraticCurveTo(x - s * 0.7, y, x, y - s);
  fillStroke(ctx, '#9fd6ef', s * 0.16); circle(ctx, x - s * 0.12, y + s * 0.05, s * 0.14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}

// ---------- the character ----------
function limbPts(ox, oy, side, a1, a2, l1, l2) {
  const ex = ox + side * Math.sin(a1) * l1, ey = oy + Math.cos(a1) * l1;
  const b = a1 + a2; const hx = ex + side * Math.sin(b) * l2, hy = ey + Math.cos(b) * l2;
  return [[ox, oy], [ex, ey], [hx, hy], b];
}
export function ik(side, sx, sy, tx, ty, l1, l2, bend = 1) {
  let vx = tx - sx, vy = ty - sy; let d = Math.hypot(vx, vy);
  const md = (l1 + l2) * 0.999; if (d > md) d = md; d = Math.max(d, Math.abs(l1 - l2) + 1e-4);
  const at = Math.atan2(side * vx, vy);
  const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const be = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  return [at + bend * al, -bend * (Math.PI - be)];
}

/** o: {x, y, s, cols:[fill, stripe], arms:{L,R}, legs, lean, headTilt, face:{...}, hat, hijab, dress, beard, hair, back, prop, t} */
export function drawStick(ctx, o) {
  const s = o.s || 400, flip = o.flip || 1;
  const lw = 0.017, limbW = 0.028, ink = INK;
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); ellipse(ctx, 0, 0, 0.2 * (o.shadowScale || 1), 0.035 * (o.shadowScale || 1)); ctx.fillStyle = 'rgba(60,40,30,.18)'; ctx.fill(); ctx.restore(); }
  ctx.scale(s * flip, s * (o.squash || 1));
  ctx.rotate(o.lean || 0);
  ctx.translate(0, o.bob || 0);
  const legs = o.legs || { L: [0.12, -0.05], R: [0.12, -0.05] };
  const arms = o.arms || { L: [0.35, -0.15], R: [0.35, -0.15] };
  const hipY = -0.3, shY = -0.535;
  if (o.back) o.back(ctx);
  for (const [k, side] of [['L', -1], ['R', 1]]) {
    const [a1, a2] = legs[k];
    const p = limbPts(side * 0.055, hipY, side, a1, a2, 0.155, 0.155);
    ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]);
    ctx.lineWidth = limbW; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ellipse(ctx, p[2][0] + side * 0.022, p[2][1] + 0.004, 0.042, 0.022, 0); ctx.fillStyle = ink; ctx.fill();
  }
  const tw = 0.25, tTop = -0.62, tBot = -0.27;
  const cols = o.cols || ['#c0563f', '#c0563f'];
  if (o.dress) { // abaya: one long robe from the shoulders to just above the feet
    const dress = () => { ctx.beginPath(); ctx.moveTo(-tw / 2 + 0.01, tTop + 0.04); ctx.quadraticCurveTo(0, tTop - 0.03, tw / 2 - 0.01, tTop + 0.04); ctx.lineTo(0.2, -0.035); ctx.quadraticCurveTo(0, -0.012, -0.2, -0.035); ctx.closePath(); };
    dress(); ctx.fillStyle = o.dress; ctx.fill(); shadeShape(ctx, dress, 1, 0.16, 0.4, [-0.2, tTop, 0.4, 0.6]); dress(); fillStroke(ctx, null, lw);
  } else {
    const torso = () => { ctx.beginPath(); ctx.roundRect(-tw / 2, tTop, tw, tBot - tTop, [0.1, 0.1, 0.12, 0.12]); };
    torso(); ctx.fillStyle = cols[0]; ctx.fill();
    if (cols[1] !== cols[0]) { ctx.save(); torso(); ctx.clip(); ctx.fillStyle = cols[1]; for (let i = 0; i < 6; i++) ctx.fillRect(-tw, tTop + 0.035 + i * 0.07, tw * 2, 0.035); ctx.restore(); }
    shadeShape(ctx, torso, 1, 0.16, 0.38, [-tw / 2, tTop, tw, tBot - tTop]);
    torso(); fillStroke(ctx, null, lw);
  }
  for (const [k, side] of [['L', -1], ['R', 1]]) {
    const al = o.armLen || 1;
    let a1, a2;
    if (arms[k].ik) [a1, a2] = ik(side, side * 0.1, shY, arms[k].ik[0], arms[k].ik[1], 0.14 * al, 0.13 * al, arms[k].bend || 1);
    else [a1, a2] = arms[k];
    const p = limbPts(side * 0.1, shY, side, a1, a2, 0.14 * al, 0.13 * al);
    if (o.propBehind) o.propBehind(ctx, k, p[2], p[3], side);
    ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]);
    ctx.lineWidth = limbW; ctx.strokeStyle = o.sleeve || ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    if (o.prop) o.prop(ctx, k, p[2], p[3], side);
    circle(ctx, p[2][0], p[2][1], 0.03); ctx.fillStyle = ink; ctx.fill();
  }
  const hr = 0.19, hx = 0, hy = -0.765;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0); ctx.translate(-hx, -hy);
  if (o.hijab) {
    // the scarf: a soft hood around the head that falls onto the shoulders, the face an oval inside it
    const hood = () => { ctx.beginPath(); ctx.moveTo(-hr * 1.22, hy + 0.02); ctx.bezierCurveTo(-hr * 1.32, hy - hr * 1.5, hr * 1.32, hy - hr * 1.5, hr * 1.22, hy + 0.02); ctx.bezierCurveTo(hr * 1.28, hy + hr * 0.9, hr * 0.9, hy + hr * 1.45, 0.16, -0.57); ctx.lineTo(-0.16, -0.57); ctx.bezierCurveTo(-hr * 0.9, hy + hr * 1.45, -hr * 1.28, hy + hr * 0.9, -hr * 1.22, hy + 0.02); ctx.closePath(); };
    hood(); ctx.fillStyle = o.hijab; ctx.fill(); shadeShape(ctx, hood, 1, 0.16, 0.4, [-hr * 1.4, hy - hr * 1.4, hr * 2.8, hr * 3]); hood(); fillStroke(ctx, null, lw);
    ellipse(ctx, hx, hy + 0.01, hr * 0.8, hr * 0.92); ctx.fillStyle = HEAD; ctx.fill(); fillStroke(ctx, null, lw);
  } else {
    circle(ctx, hx, hy, hr); ctx.fillStyle = HEAD; ctx.fill();
    ctx.save(); circle(ctx, hx, hy, hr); ctx.clip();
    ctx.beginPath(); ctx.arc(hx, hy, hr + 0.01, 0, TAU); ctx.arc(hx - 0.045, hy - 0.04, hr, 0, TAU, true); ctx.fillStyle = HEAD_SH; ctx.fill(); ctx.restore();
    if (o.beard) { // a grey beard along the jaw, below the mouth
      ctx.beginPath(); ctx.moveTo(-hr * 0.8, hy + hr * 0.38); ctx.quadraticCurveTo(-hr * 0.78, hy + hr * 1.3, 0, hy + hr * 1.5); ctx.quadraticCurveTo(hr * 0.78, hy + hr * 1.3, hr * 0.8, hy + hr * 0.38);
      ctx.quadraticCurveTo(hr * 0.5, hy + hr * 0.78, 0, hy + hr * 0.74); ctx.quadraticCurveTo(-hr * 0.5, hy + hr * 0.78, -hr * 0.8, hy + hr * 0.38); ctx.closePath(); fillStroke(ctx, o.beard, lw * 0.8);
      ctx.beginPath(); ctx.moveTo(-0.05, hy + 0.075); ctx.quadraticCurveTo(0, hy + 0.055, 0.05, hy + 0.075); ctx.lineWidth = 0.02; ctx.strokeStyle = o.beard; ctx.lineCap = 'round'; ctx.stroke();
    }
    circle(ctx, hx, hy, hr); fillStroke(ctx, null, lw);
    if (o.hair === 'tuft') { ctx.lineWidth = 0.016; ctx.strokeStyle = INK; ctx.lineCap = 'round'; for (const [a, l] of [[-0.35, 0.07], [-0.1, 0.09], [0.18, 0.075]]) { ctx.beginPath(); ctx.moveTo(hx + Math.sin(a) * hr, hy - Math.cos(a) * hr); ctx.quadraticCurveTo(hx + Math.sin(a) * (hr + l * 0.6) + 0.03, hy - Math.cos(a) * (hr + l * 0.7), hx + Math.sin(a + 0.25) * (hr + l), hy - Math.cos(a + 0.25) * (hr + l)); ctx.stroke(); } }
    if (o.hat === 'kufi') { ctx.beginPath(); ctx.moveTo(-hr * 0.93, hy - hr * 0.36); ctx.quadraticCurveTo(0, hy - hr * 1.62, hr * 0.93, hy - hr * 0.36); ctx.quadraticCurveTo(0, hy - hr * 0.5, -hr * 0.93, hy - hr * 0.36); ctx.closePath(); fillStroke(ctx, '#efe7d6', lw); for (let i = -2; i <= 2; i++) line(ctx, i * hr * 0.3, hy - hr * 0.62 - (2 - Math.abs(i)) * 0.012, i * hr * 0.3, hy - hr * 0.5, 0.006, 'rgba(34,28,34,.35)'); }
    if (o.hat === 'grad') { // mortarboard
      const top = hy - hr * 0.86;
      ctx.beginPath(); ctx.moveTo(-hr * 0.7, top + 0.04); ctx.lineTo(-hr * 0.66, top - 0.03); ctx.lineTo(hr * 0.66, top - 0.03); ctx.lineTo(hr * 0.7, top + 0.04); ctx.closePath(); fillStroke(ctx, '#2b2a33', lw);
      path(ctx, [[-hr * 1.45, top - 0.03], [0, top - 0.12], [hr * 1.45, top - 0.03], [0, top + 0.06]]); fillStroke(ctx, '#2b2a33', lw);
      const sw = Math.sin((o.t || 0) * 3) * 0.01;
      line(ctx, 0, top - 0.03, hr * 1.2, top + 0.005, 0.008, '#d5b77d'); line(ctx, hr * 1.2, top + 0.005, hr * 1.22 + sw, top + 0.12, 0.01, '#d5b77d');
    }
  }
  drawFace(ctx, hx, hy, hr, o.face || {}, o);
  ctx.restore();
  ctx.restore();
}

export function drawFace(ctx, hx, hy, hr, f, o) {
  const turn = f.turn || 0;
  const ex = 0.072, ey = hy - 0.005, er = f.eyeR || 0.042;
  const look = f.look || [0, 0];
  const kind = f.eyes || 'normal';
  for (const side of [-1, 1]) {
    const x = hx + side * ex + turn * 0.06, y = ey;
    const blink = f.blink || 0;
    ctx.lineWidth = 0.015; ctx.strokeStyle = INK; ctx.lineCap = 'round';
    if (kind === 'shut') { ctx.beginPath(); ctx.arc(x, y - 0.01, 0.03, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); continue; }
    const r = kind === 'wide' ? er * 1.25 : er;
    const pr = kind === 'wide' ? r * 0.34 : (f.pupil || 0.45) * r;
    ctx.save();
    ellipse(ctx, x, y, r, r * (1 - blink * 0.92)); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 0.013; ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, x, y, r, r * (1 - blink * 0.92)); ctx.clip();
    const px = x + look[0] * r * 0.45, py = y + look[1] * r * 0.45;
    circle(ctx, px, py, pr); ctx.fillStyle = INK; ctx.fill();
    if (pr > 0.012) { circle(ctx, px - pr * 0.35, py - pr * 0.35, pr * 0.3); ctx.fillStyle = '#fff'; ctx.fill(); }
    if (kind === 'half') { ctx.fillStyle = HEAD; ctx.fillRect(x - r - 0.01, y - r - 0.01, r * 2 + 0.02, r * 0.95); line(ctx, x - r, y - r * 0.06, x + r, y - r * 0.06, 0.014); }
    ctx.restore();
  }
  if (f.brow !== false) {
    // worried brows: the inner ends lift (f.worry 0..1)
    const by = ey - 0.075 - (f.browUp || 0) * 0.03, w = f.worry || 0;
    for (const side of [-1, 1]) {
      const x = hx + side * ex + turn * 0.06;
      ctx.save(); ctx.translate(x, by); ctx.rotate(side * (0.38 * w - (f.frownBrow || 0) * 0.3));
      ctx.beginPath(); ctx.moveTo(-0.03, 0.006); ctx.quadraticCurveTo(0, -0.01, 0.03, 0.006);
      ctx.lineWidth = f.browW || 0.014; ctx.strokeStyle = f.browCol || INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
    }
  }
  const mx = hx + turn * 0.06, my = hy + 0.085; const m = f.mouth || 'flat';
  ctx.lineWidth = 0.014; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (m === 'smile') { ctx.beginPath(); ctx.arc(mx, my - 0.04, 0.045, 0.5, Math.PI - 0.5); ctx.stroke(); }
  else if (m === 'flat') line(ctx, mx - 0.03, my, mx + 0.03, my, 0.014);
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(mx, my + 0.04, 0.04, Math.PI + 0.6, -0.6); ctx.stroke(); }
  else if (m === 'wobble') { ctx.beginPath(); ctx.moveTo(mx - 0.04, my + 0.006); for (let i = 1; i <= 8; i++) ctx.lineTo(mx - 0.04 + i * 0.01, my + (i % 2 ? -0.008 : 0.006)); ctx.stroke(); }
  else if (m === 'o') { ellipse(ctx, mx, my + 0.005, 0.02, 0.026); fillStroke(ctx, '#5a1e24', 0.012); }
}

// ---------- scene pieces ----------
/** comic thought bubble in screen px, text inside; k = 0..1 arrival (from 1.25x, decelerating) */
export function thought(ctx, x, y, w, text, k, tailTo, font, seed = 3) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 7);   // opaque within two frames: a half-transparent cloud shows its inner arcs
  const sc = 1.25 - 0.25 * easeOut(k);
  ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
  // tail: three small circles toward the head
  if (tailTo) for (let i = 0; i < 3; i++) { const u = 0.28 + i * 0.24; circle(ctx, lerp(x, tailTo[0], u), lerp(y + w * 0.16, tailTo[1], u), w * (0.045 - i * 0.011)); fillStroke(ctx, '#fffdf8', 3.2); }
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62); cloudShape(ctx, 0, 0, w / 2.6, seed); ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62); cloudShape(ctx, 0, 0, w / 2.6, seed); ctx.restore();
  ctx.fillStyle = '#fffdf8'; ctx.fill();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font;
  const lines = text.split('\n');
  lines.forEach((l, i) => ctx.fillText(l, x, y - w * 0.02 + (i - (lines.length - 1) / 2) * w * 0.13));
  ctx.restore();
}
/** a tangled worry scribble above a head (screen px) */
export function scribble(ctx, x, y, r, t, a = 1, seed = 5) {
  if (a <= 0) return;
  const R = rng(seed); ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
  const rot = t * 2.2;
  for (let i = 0; i <= 60; i++) { const u = i / 60; const ang = u * TAU * 3 + rot; const rr = r * (0.45 + 0.55 * Math.abs(Math.sin(u * 7.3 + R() * 0.4))); const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * 0.55; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
