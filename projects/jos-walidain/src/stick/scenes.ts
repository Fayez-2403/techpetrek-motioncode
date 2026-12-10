// @ts-nocheck
// Five story scenes for "Qadar" (Journals of Sunnah), drawn on the stick rig (rig.ts). Cuts sit on the track's own beats
// and the reference's one cut (6.433 s). The son wears the same navy from childhood to grown man, so one look carries
// him across the years. Every frame is a pure function of t; nothing random (the rig's rng is seeded).
import { INK, TAU, clamp, lerp, inv, easeOut, ease, kf, shake, drawStick, sweat, rrect, fillStroke, circle, ellipse, line, path, cloudShape } from './rig';

const NAVY = '#3b4f7a';
const K = { kurta: '#6b5a48', kurtaOld: '#7b5e47', beardY: '#3a302b', beardO: '#d9d3c8', hij: '#2f5d50', dress: '#3c4a47',
  hijO: '#6f8f84', dressO: '#5b6763', grey: '#9a948a', wood: '#8a5a3a', woodD: '#6a4329' };

// ---------- world pieces (screen px) ----------
function skyFill(ctx, c0, c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2280, 3120); }
function hills(ctx, G, cols, px = 0) {
  cols.forEach(([col, amp, dy, off], i) => {
    ctx.beginPath(); ctx.moveTo(-600, G);
    for (let x = -600; x <= 1700; x += 30) ctx.lineTo(x, G - dy - amp * (0.6 * Math.sin((x + off + px * (i + 1)) / 230) + 0.4 * Math.sin((x + off) / 91)));
    ctx.lineTo(1700, G); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  });
}
function ground(ctx, G, col, lineCol = 'rgba(34,28,34,.55)') {
  const edge = () => { ctx.beginPath(); ctx.moveTo(-600, G); for (let x = -600; x <= 1700; x += 30) ctx.lineTo(x, G + 5 * Math.sin(x / 130) + 2.5 * Math.sin(x / 37)); };
  edge(); ctx.lineTo(1700, 3000); ctx.lineTo(-600, 3000); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  edge(); ctx.lineWidth = 4; ctx.strokeStyle = lineCol; ctx.stroke();
  for (let i = 0; i < 46; i++) { const x = -300 + i * 41 + (i * 37 % 23), y = G + 40 + (i * 53 % 260); line(ctx, x, y, x + 8, y - 11, 3, 'rgba(34,28,34,.18)'); line(ctx, x + 10, y, x + 13, y - 8, 3, 'rgba(34,28,34,.14)'); }
}
function sun(ctx, x, y, r, col = '#f2c46a') {
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2); g.addColorStop(0, 'rgba(255,214,140,.55)'); g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  circle(ctx, x, y, r); fillStroke(ctx, col, 5, 'rgba(34,28,34,.45)');
}
function softClouds(ctx, t, list, col = 'rgba(255,253,248,.7)') { for (const [x, y, s, seed] of list) { cloudShape(ctx, x + t * 8, y, s, seed); ctx.fillStyle = col; ctx.fill(); } }
function house(ctx, x, G, lit = 0) {
  // a small mud-and-timber home: wall, flat roof beam, a door, a window
  rrect(ctx, x - 170, G - 330, 340, 330, 10); fillStroke(ctx, '#e2c49a', 6);
  for (let i = 0; i < 6; i++) line(ctx, x - 160, G - 300 + i * 52, x - 120 + (i % 2) * 40, G - 300 + i * 52, 3, 'rgba(34,28,34,.2)');
  rrect(ctx, x - 200, G - 362, 400, 40, 8); fillStroke(ctx, K.wood, 6);
  rrect(ctx, x - 58, G - 210, 116, 210, [50, 50, 0, 0]); fillStroke(ctx, '#7a4e2c', 6);
  circle(ctx, x + 34, G - 104, 7); ctx.fillStyle = '#d5b77d'; ctx.fill();
  rrect(ctx, x + 82, G - 260, 64, 70, 8); fillStroke(ctx, lit ? `rgba(255,${200 + 30 * lit},${120 + 40 * lit},1)` : '#5a4636', 5);
  line(ctx, x + 114, G - 260, x + 114, G - 190, 4); line(ctx, x + 82, G - 225, x + 146, G - 225, 4);
}
function beam(ctx) { // a long timber plank resting on the right shoulder (body units)
  ctx.save(); ctx.rotate(-0.05); rrect(ctx, -0.62, -0.66, 1.34, 0.07, 0.012); fillStroke(ctx, '#a0703f', 0.014);
  for (let i = 0; i < 5; i++) line(ctx, -0.55 + i * 0.27, -0.64, -0.42 + i * 0.27, -0.64, 0.005, 'rgba(34,28,34,.35)'); ctx.restore();
}
function backpack(ctx) { rrect(ctx, -0.2, -0.6, 0.15, 0.27, 0.04); fillStroke(ctx, '#9c4a3c', 0.016); }
function cane(ctx, k, p) { if (k !== 'L') return; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 0.02); ctx.quadraticCurveTo(p[0] - 0.05, p[1] - 0.07, p[0] - 0.06, p[1] - 0.01); ctx.lineWidth = 0.022; ctx.strokeStyle = '#7a4e2c'; ctx.lineCap = 'round'; ctx.stroke(); line(ctx, p[0], p[1] - 0.02, p[0] + 0.02, -0.005, 0.022, '#7a4e2c'); }
function charpaiBack(ctx, x0, x1, seatY) { // the woven top, seen a little from above
  path(ctx, [[x0 + 30, seatY - 34], [x1 - 30, seatY - 34], [x1, seatY], [x0, seatY]]); fillStroke(ctx, '#d9bf8f', 5);
  ctx.save(); path(ctx, [[x0 + 30, seatY - 34], [x1 - 30, seatY - 34], [x1, seatY], [x0, seatY]]); ctx.clip();
  for (let x = x0 - 40; x < x1 + 40; x += 26) { line(ctx, x, seatY, x + 34, seatY - 34, 2.5, 'rgba(106,67,41,.45)'); line(ctx, x + 34, seatY, x, seatY - 34, 2.5, 'rgba(106,67,41,.3)'); }
  ctx.restore();
}
function charpaiFront(ctx, x0, x1, seatY, G) {
  for (const x of [x0 + 10, x1 - 10]) { rrect(ctx, x - 14, seatY - 6, 28, G - seatY + 6, 6); fillStroke(ctx, K.woodD, 5); }
  rrect(ctx, x0 - 8, seatY - 8, x1 - x0 + 16, 26, 8); fillStroke(ctx, K.wood, 5);
  ellipse(ctx, (x0 + x1) / 2, G + 4, (x1 - x0) * 0.55, 16); ctx.fillStyle = 'rgba(60,40,30,.16)'; ctx.fill();
}
function heart(ctx, x, y, s, k) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y - 30 * easeOut(k)); const sc = (1.3 - 0.3 * easeOut(clamp(k * 3))) * s; ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 6) * (1 - clamp((k - 0.75) * 4));
  ctx.beginPath(); ctx.moveTo(0, 0.35); ctx.bezierCurveTo(-0.9, -0.3, -0.45, -0.95, 0, -0.45); ctx.bezierCurveTo(0.45, -0.95, 0.9, -0.3, 0, 0.35); fillStroke(ctx, '#c4473c', 0.09); ctx.restore();
}
function motes(ctx, cx, cy, t, k, n = 26, spread = 420) { // warm specks rising: barakah, in light only
  if (k <= 0) return; ctx.save();
  for (let i = 0; i < n; i++) { const x = cx + ((i * 137) % spread) - spread / 2 + 14 * Math.sin(t * 1.3 + i), life = ((t * 0.55 + i * 0.137) % 1), y = cy - life * 460;
    ctx.globalAlpha = k * Math.sin(life * Math.PI) * 0.9; circle(ctx, x, y, 4 + (i % 3) * 2); ctx.fillStyle = '#f2c46a'; ctx.fill(); }
  ctx.restore();
}
function glow(ctx, x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', String(a))); g.addColorStop(1, col.replace('A', '0')); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function walkLegs(ph, w) { const a = 0.1 - 0.34 * Math.sin(ph) * w; return { L: [a, -0.1 - 0.22 * w * Math.max(0, Math.cos(ph))], R: [a, -0.1 - 0.22 * w * Math.max(0, -Math.cos(ph))] }; }
const SIT = { L: [0.7, -1.4], R: [0.7, -1.4] };   // knees out, shins down: a seated stick figure seen from the front
const sitY = (seatY, s) => seatY + 0.3 * s;      // body origin so the hip sits on the seat
function cam(ctx, cx, cy, z) { ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function camG(ctx, cx, G, z) { ctx.translate(540, G); ctx.scale(z, z); ctx.translate(-cx, -G); }   // zoom about the ground line: heads stay clear of the subtitle

// ---------- 1. Abba carries a beam home (0.00-3.00) ----------
function abbaWork(ctx, t, S) {
  const G = 1300, z = lerp(1.0, 1.05, ease(inv(0, 3, t))), cx = kf(t, [[0, 470], [2.4, 600], [3, 610]]);
  ctx.save(); cam(ctx, cx, 960, z);
  skyFill(ctx, '#f6dfb6', '#f6ead6', '#ead9bd'); sun(ctx, 880, 690 - t * 8, 86);
  softClouds(ctx, t, [[120, 520, 60, 2], [700, 430, 74, 5], [1180, 560, 52, 7]]);
  hills(ctx, G - 140, [['rgba(120,128,118,.18)', 70, 120, 0], ['rgba(110,120,112,.25)', 46, 40, 500]]);
  ground(ctx, G - 140, '#e7d7bb'); house(ctx, 960, G, 0);
  const stop = 2.3, walking = t < stop, w = walking ? 1 : clamp(1 - (t - stop) * 6);
  const fx = kf(t, [[0, 150], [stop, 560]], (u) => u), ph = t * 8.6;
  const happy = t > S.hug - 0.05;
  drawStick(ctx, { x: fx, y: G, s: 620, t, cols: [K.kurta, K.kurta], hat: 'kufi', beard: K.beardY, back: beam, lean: 0.05 * w,
    bob: Math.abs(Math.sin(ph)) * 0.012 * w, legs: walkLegs(ph, w),
    arms: { R: { ik: [0.16, -0.68] }, L: happy ? { ik: [0.3, -0.36] } : [0.25 + 0.22 * Math.sin(ph + Math.PI) * w, -0.25] },
    face: happy ? { eyes: 'normal', look: [0.7, 0.6], mouth: 'smile', worry: 0 } : { eyes: 'half', look: [0.6, 0.1], mouth: 'flat', worry: 0.35 } });
  sweat(ctx, fx - 120, G - 560 + ((t * 60) % 40), 22, walking ? 0.9 : clamp(1 - (t - stop) * 3));
  // the little son: waits at the door, runs to him on the beat, hugs his leg on the next beat
  const run = inv(S.son_runs, S.hug - 0.05, t), sx = lerp(900, 700, ease(run)), running = run > 0 && run < 1;
  drawStick(ctx, { x: sx, y: G, s: 300, t, cols: [NAVY, NAVY], hair: 'tuft', back: backpack, flip: 1,
    bob: running ? Math.abs(Math.sin(t * 15)) * 0.03 : Math.sin(t * 3) * 0.006, legs: running ? walkLegs(t * 15 + 1, 1) : undefined,
    arms: t > S.hug - 0.2 ? { L: { ik: [-0.32, -0.62] }, R: { ik: [-0.12, -0.7], bend: -1 } } : { L: { ik: [-0.22, -0.95] }, R: [0.3, -0.2] },
    face: { eyes: 'wide', look: [-0.8, -0.3], mouth: 'smile', worry: 0 } });
  heart(ctx, 640, G - 700, 48, inv(S.hug, S.hug + 0.5, t));
  ctx.restore();
}

// ---------- 2. Years later: the son kisses old Abba's hand (3.00-6.433) ----------
function abbaHonour(ctx, t, S) {
  const G = 1300, lt = t - 3, z = lerp(1.02, 1.07, ease(inv(3, 6.43, t)));
  ctx.save(); cam(ctx, 590, 980, z);
  skyFill(ctx, '#f2dfbd', '#f3e7d2', '#e6d3b3');
  ctx.fillStyle = '#ecd4ab'; ctx.fillRect(-400, G - 560, 1900, 560); // courtyard wall
  for (let r = 0; r < 9; r++) for (let c = 0; c < 22; c++) { const x = -380 + c * 90 + (r % 2) * 45, y = G - 540 + r * 60; rrect(ctx, x, y, 84, 54, 6); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(122,78,44,.16)'; ctx.stroke(); }
  line(ctx, -400, G - 560, 1500, G - 560, 5, 'rgba(34,28,34,.45)');
  const bk = easeOut(inv(S.barakah, S.barakah + 0.5, t));
  rrect(ctx, 830, G - 470, 150, 170, 12); fillStroke(ctx, `rgb(${90 + 165 * bk},${70 + 140 * bk},${54 + 80 * bk})`, 6); line(ctx, 905, G - 470, 905, G - 300, 5); line(ctx, 830, G - 385, 980, G - 385, 5);
  ground(ctx, G, '#dcc6a0');
  glow(ctx, 560, G - 330, 560, 'rgba(255,210,130,A)', 0.55 * bk);
  const s = 560, seatY = G - 0.236 * s, fx = 430, x0 = 250, x1 = 640;
  charpaiBack(ctx, x0, x1, seatY);
  const bow = easeOut(inv(S.kiss - 0.4, S.kiss, t));
  const [jx] = shake(t, 1.2, 1.4, 4);
  drawStick(ctx, { x: fx + jx, y: sitY(seatY, s), s, t, cols: [K.kurtaOld, K.kurtaOld], hat: 'kufi', beard: K.beardO, shadow: false, legs: SIT,
    arms: { L: [0.3, -0.35], R: { ik: [lerp(0.28, 0.205, bow), lerp(-0.45, -0.77, bow)] } }, prop: cane,
    face: { eyes: bk > 0.3 ? 'shut' : 'normal', look: [0.8, -0.2], mouth: 'smile', worry: 0, browW: 0.02, browCol: K.grey } });
  charpaiFront(ctx, x0, x1, seatY, G);
  drawStick(ctx, { x: 760, y: G, s: 640, t, cols: [NAVY, NAVY], hair: 'tuft', lean: -0.3 * bow,
    arms: { L: { ik: [lerp(-0.18, -0.27, bow), lerp(-0.4, -0.62, bow)] }, R: { ik: [lerp(0.1, -0.2, bow), lerp(-0.36, -0.6, bow)], bend: -1 } },
    face: { eyes: bow > 0.6 ? 'shut' : 'normal', look: [-0.8, 0.3], mouth: 'smile', worry: 0 } });
  motes(ctx, 560, G - 180, t, bk * 0.9);
  heart(ctx, 600, G - 760, 40, inv(S.bless, S.bless + 0.55, t));
  ctx.restore();
}

// ---------- 3. Night: Ammi rocks the baby by a lantern (6.433-8.083) ----------
function baby(ctx, k, p, a, side, rock) {
  if (k !== 'R') return;
  ctx.save(); ctx.translate(-0.01, -0.45); ctx.rotate(-0.35 + rock * 0.6);
  ellipse(ctx, 0, 0, 0.14, 0.065); fillStroke(ctx, '#f4e9d8', 0.012);
  line(ctx, -0.06, -0.02, 0.06, 0.035, 0.008, 'rgba(34,28,34,.25)');
  circle(ctx, -0.12, -0.012, 0.058); fillStroke(ctx, '#f6f2ea', 0.012);
  ctx.beginPath(); ctx.arc(-0.135, -0.02, 0.012, 0.2, Math.PI - 0.2); ctx.lineWidth = 0.007; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(-0.105, -0.02, 0.012, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}
function ammiNight(ctx, t, S) {
  const G = 1150, z = lerp(1.0, 1.03, ease(inv(6.43, 8.08, t)));
  ctx.save(); camG(ctx, 540, G, z);
  skyFill(ctx, '#142133', '#203247', '#2c3c50');
  for (let i = 0; i < 40; i++) { const x = (i * 211) % 1180 - 50, y = 150 + (i * 97) % 760, tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    circle(ctx, x, y, 2 + (i % 3)); ctx.fillStyle = `rgba(244,235,221,${0.35 + 0.5 * tw})`; ctx.fill(); }
  ctx.save(); circle(ctx, 830, 640, 62); ctx.fillStyle = '#f4ebdd'; ctx.fill(); circle(ctx, 858, 622, 56); ctx.fillStyle = '#18273b'; ctx.fill(); ctx.restore();
  hills(ctx, G - 120, [['rgba(70,86,104,.5)', 60, 90, 300], ['rgba(52,64,80,.8)', 40, 20, 900]]);
  ground(ctx, G - 120, '#2f3846', 'rgba(244,235,221,.3)');
  const fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3);
  glow(ctx, 760, G - 90, 520, 'rgba(255,196,110,A)', 0.42 * fl);
  // the lantern on the ground
  rrect(ctx, 728, G - 150, 64, 92, 10); fillStroke(ctx, `rgba(255,${190 + 30 * fl},110,1)`, 6, '#1d1a1e');
  line(ctx, 728, G - 120, 792, G - 120, 4, '#1d1a1e'); ctx.beginPath(); ctx.arc(760, G - 156, 22, Math.PI, 0); ctx.lineWidth = 5; ctx.strokeStyle = '#1d1a1e'; ctx.stroke();
  rrect(ctx, 720, G - 60, 80, 14, 5); fillStroke(ctx, '#1d1a1e', 4, '#1d1a1e');
  const rock = Math.sin((t - 6.43) * 3.6);
  drawStick(ctx, { x: 450, y: G, s: 520, t, hijab: K.hij, dress: K.dress, lean: 0.045 * rock, headTilt: 0.14,
    arms: { L: { ik: [-0.04, -0.43] }, R: { ik: [0.1, -0.47] } }, prop: (c, k, p, a, sd) => baby(c, k, p, a, sd, rock * 0.15),
    face: { eyes: 'half', look: [0.1, 0.9], mouth: 'smile', worry: 0 } });
  // a dark wash at the edges, the lantern's warmth near them
  const v = ctx.createRadialGradient(600, G - 260, 160, 600, G - 260, 900); v.addColorStop(0, 'rgba(10,16,28,0)'); v.addColorStop(1, 'rgba(10,16,28,.5)');
  ctx.fillStyle = v; ctx.fillRect(-600, -600, 2280, 3120);
  ctx.font = 'italic 600 42px "Cormorant Garamond"'; ctx.fillStyle = 'rgba(244,235,221,.75)'; ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) { const u = ((t - 6.43) * 0.6 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.fillText('z', 400 + i * 16 + u * 40, G - 390 - u * 110); }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ---------- 4. Rain: the son holds the umbrella over old Ammi, and gets wet himself (8.083-9.367) ----------
function ammiRain(ctx, t, S) {
  const G = 1150, z = lerp(0.9, 0.93, ease(inv(8.08, 9.37, t)));
  ctx.save(); camG(ctx, 540, G, z);
  skyFill(ctx, '#9eb0b9', '#c3ccd0', '#cfd3cf');
  softClouds(ctx, t, [[100, 420, 90, 3], [620, 360, 110, 6], [1080, 470, 80, 9]], 'rgba(120,134,144,.55)');
  hills(ctx, G - 120, [['rgba(96,112,118,.3)', 60, 90, 100], ['rgba(86,100,104,.42)', 40, 20, 700]]);
  ground(ctx, G - 120, '#b8b9ae');
  for (const [px, py, w] of [[250, G + 60, 120], [760, G + 120, 160], [520, G + 210, 110]]) { ellipse(ctx, px, py, w, 18); ctx.fillStyle = 'rgba(120,140,150,.35)'; ctx.fill();
    const r = ((t * 1.6 + px / 300) % 1); ellipse(ctx, px, py, w * 0.3 + w * 0.6 * r, 6 + 10 * r); ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(244,247,248,${0.7 * (1 - r)})`; ctx.stroke(); }
  const sm = 500, mx = 420, sx = 660, ss = 600;
  drawStick(ctx, { x: mx, y: G, s: sm, t, hijab: K.hijO, dress: K.dressO, lean: 0.06, arms: { L: { ik: [-0.24, -0.3] }, R: [0.3, -0.3] }, prop: cane,
    face: { eyes: 'normal', look: [0.75, -0.6], mouth: 'smile', worry: 0, browW: 0.02, browCol: K.grey } });
  drawStick(ctx, { x: sx, y: G, s: ss, t, cols: [NAVY, NAVY], hair: 'tuft', lean: -0.05,
    arms: { R: { ik: [-0.2, -0.82], bend: -1 }, L: [0.3, -0.3] }, face: { eyes: 'normal', look: [-0.8, 0.4], mouth: 'smile', worry: 0 } });
  // umbrella: held from his raised hand, tipped toward her; he stands half out of it in the rain
  const hx = sx - 0.09 * ss, hy = G - 0.73 * ss, ax = 505, ay = G - 650, ang = Math.atan2(ay - hy, ax - hx) + Math.PI / 2;
  line(ctx, hx, hy, ax, ay, 9, '#2b2a33');
  const R = 220, rimY = 0.62 * R;   // canopy in its own frame: apex at (0,0), rim at y = rimY
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(-R, rimY); ctx.quadraticCurveTo(-R * 0.9, -R * 0.05, 0, 0); ctx.quadraticCurveTo(R * 0.9, -R * 0.05, R, rimY);
  for (let i = 0; i < 5; i++) { const xa = R - i * (2 * R / 5), xb = xa - 2 * R / 5; ctx.quadraticCurveTo((xa + xb) / 2, rimY - 30, xb, rimY); }
  ctx.closePath(); fillStroke(ctx, '#24504a', 6);
  for (const xx of [-R * 0.6, -R * 0.2, R * 0.2, R * 0.6]) line(ctx, 0, 4, xx, rimY - 8, 3, 'rgba(244,235,221,.28)');
  line(ctx, 0, 2, 0, -30, 7, '#2b2a33');
  ctx.restore();
  const rim = (x) => [ax + x * Math.cos(ang) - rimY * Math.sin(ang), ay + x * Math.sin(ang) + rimY * Math.cos(ang)];
  const [lx, ly] = rim(-R), [rx, ry] = rim(R);
  // rain everywhere except in the dry column under the canopy
  ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, 2280, 3120);
  ctx.moveTo(lx, ly); ctx.lineTo(ax, ay - 10); ctx.lineTo(rx, ry); ctx.lineTo(rx - 30, G + 20); ctx.lineTo(lx, G + 20); ctx.closePath(); ctx.clip('evenodd');
  for (let i = 0; i < 150; i++) { const x = ((i * 97) % 1500) - 200, y = (((i * 211) % 2200) + t * 1500) % 2200 - 300; line(ctx, x, y, x - 10, y + 46, 3, 'rgba(70,92,110,.45)'); }
  ctx.restore();
  for (const [dx, dy] of [[0.16, -0.9], [0.22, -0.72]]) { const y = G + dy * ss + ((t * 90 + dx * 400) % 40); sweat(ctx, sx + dx * ss, y, 16, 0.8); }   // rain drops on his outer side
  ctx.restore();
}

// ---------- 5. Together at sunrise (9.367-11.467) ----------
function together(ctx, t, S) {
  const G = 1150, z = kf(t, [[9.37, 1.05], [11.47, 0.97]]);
  ctx.save(); camG(ctx, 540, G, z);
  // after the hadith lands: the son kisses Ammi's head (10.15), then Abba's on the 10.75 onset
  const kiss = kf(t, [[9.37, 0], [9.9, 0], [10.15, 0.27], [10.42, 0.27], [10.6, 0], [10.75, -0.27], [11.05, -0.27], [11.3, -0.08], [11.47, -0.06]]);
  skyFill(ctx, '#f3c68c', '#f7e1ba', '#efdfc3');
  ctx.save(); ctx.translate(540, G - 200); ctx.rotate(t * 0.12);
  for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); path(ctx, [[0, 0], [-60, -1100], [60, -1100]]); ctx.fillStyle = 'rgba(255,236,190,.22)'; ctx.fill(); }
  ctx.restore(); sun(ctx, 540, G - 200, 120, '#f5c36a');
  for (let i = 0; i < 5; i++) { const bx = ((t - 9.3) * 90 + i * 130) % 1300 - 100, by = 520 + i * 34 + 10 * Math.sin(t * 4 + i), f = Math.sin(t * 11 + i) * 14;
    ctx.beginPath(); ctx.moveTo(bx - 22, by - f); ctx.quadraticCurveTo(bx - 8, by - 6, bx, by); ctx.quadraticCurveTo(bx + 8, by - 6, bx + 22, by - f); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(34,28,34,.7)'; ctx.stroke(); }
  hills(ctx, G - 120, [['rgba(150,120,90,.18)', 60, 80, 200], ['rgba(130,110,90,.26)', 40, 20, 800]]);
  ground(ctx, G - 120, '#e5d2b0');
  const s = 500, seatY = G - 0.236 * s, x0 = 280, x1 = 800, oy = sitY(seatY, s);
  // the son stands behind the charpai, his hands on their shoulders
  drawStick(ctx, { x: 540, y: G - 6, s: 600, t, cols: [NAVY, NAVY], hair: 'tuft', shadow: false, lean: kiss,
    arms: { L: { ik: [-0.14, -0.4] }, R: { ik: [0.14, -0.4] } }, face: { eyes: Math.abs(kiss) > 0.15 ? 'shut' : 'normal', look: [0, 0.5], mouth: 'smile', worry: 0 } });
  charpaiBack(ctx, x0, x1, seatY);
  drawStick(ctx, { x: 405, y: oy, s, t, cols: [K.kurtaOld, K.kurtaOld], hat: 'kufi', beard: K.beardO, shadow: false, legs: SIT, lean: -0.03,
    arms: { L: [0.3, -0.35], R: [0.35, -0.3] }, prop: cane, face: { eyes: 'shut', mouth: 'smile', worry: 0, browW: 0.02, browCol: K.grey } });
  drawStick(ctx, { x: 675, y: oy, s, t, hijab: K.hijO, dress: K.dressO, shadow: false, lean: 0.03,
    arms: { L: [0.3, -0.3], R: [0.3, -0.3] }, face: { eyes: 'shut', mouth: 'smile', worry: 0, browW: 0.02, browCol: K.grey } });
  for (const hxp of [405 + 0.1 * s, 675 - 0.1 * s]) { circle(ctx, hxp, oy - 0.53 * s, 0.03 * 600); ctx.fillStyle = INK; ctx.fill(); }
  charpaiFront(ctx, x0, x1, seatY, G);
  motes(ctx, 540, G - 120, t, easeOut(inv(9.37, 9.9, t)) * 0.8, 30, 620);
  heart(ctx, 720, G - 640, 40, inv(10.15, 10.7, t)); heart(ctx, 360, G - 640, 40, inv(10.75, 11.3, t));
  ctx.restore();
}

const SCENES = { abba_work: abbaWork, abba_honour: abbaHonour, ammi_night: ammiNight, ammi_rain: ammiRain, together };
export function drawScene(ctx, t, D) {
  const f = Math.round(t * D.fps), sc = D.scenes.find((s) => f >= s.f0 && f < s.f1) ?? D.scenes[D.scenes.length - 1];
  ctx.clearRect(0, 0, 1080, 1920);
  SCENES[sc.id](ctx, t, D.story);
  return sc.id;
}
