// @ts-nocheck
// The opener (0 to 4.50 s): one continuous shot, like the reference's single opening shot. Four generations stand on
// one paper-and-ink ground, each worried for a different reason. The camera lands on each in turn on the music
// (onsets 0.07 / 1.09, beats 2.35 / 3.07), its worry pops up, then on the 3.81 beat it pulls back to all four, and they
// look up together. Pure function of t.
import { easeOut, inv, kf, lerp, shake, drawStick, sweat, thought, scribble, rrect, fillStroke, line, ellipse, cloudShape } from './rig';

export const G = 1360;                          // ground line (world px)
export const X = [400, 1220, 2040, 2860];       // the four figures
const BUBBLE = ['what if\nI fail?', 'will I ever\nget a job?', 'how will I\npay it all?', 'what if my\nhealth fails?'];
const S = [600, 720, 700, 680];
const FONT = '600 italic 66px "Cormorant Garamond"';

export function camera(t, O) {
  const [, a1, a2, a3] = O.arrive, P = O.pullout;
  const lead = 0.26;                            // each move lands on its beat, so the cut-free pan reads as "on the music"
  const cx = kf(t, [[0, X[0]], [a1 - lead, X[0] + 24], [a1, X[1]], [a2 - lead, X[1] + 24], [a2, X[2]], [a3 - lead, X[2] + 24], [a3, X[3]],
    [P - 0.12, X[3] + 20], [P + 0.3, (X[0] + X[3]) / 2], [O.end, (X[0] + X[3]) / 2 + 10]]);
  const z = kf(t, [[0, 1.0], [a1 - lead, 1.035], [a1, 1.0], [a2 - lead, 1.035], [a2, 1.0], [a3 - lead, 1.035], [a3, 1.0], [P - 0.12, 1.03], [P + 0.3, 0.335], [O.end, 0.35]]);
  const cy = kf(t, [[0, 800], [P - 0.12, 800], [P + 0.3, 400], [O.end, 410]]);   // holds: feet at ~y 1520; pull-out: the four below the question
  return { cx, cy, z };
}

function paperWorld(ctx, t, cam) {
  // sky: warm paper
  const g = ctx.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#f3ead9'); g.addColorStop(0.55, '#f6efe3'); g.addColorStop(1, '#eadcc4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.save();
  ctx.translate(540, 960); ctx.scale(cam.z, cam.z); ctx.translate(-cam.cx, -cam.cy);
  // far ink-wash hills (parallax)
  ctx.save(); ctx.translate(cam.cx * 0.45, 0);
  for (const [off, col, amp, y0] of [[0, 'rgba(120,128,118,.16)', 70, G - 250], [600, 'rgba(110,120,112,.22)', 50, G - 190]]) {
    ctx.beginPath(); ctx.moveTo(-1400, G);
    for (let x = -1400; x <= 3600; x += 40) ctx.lineTo(x, y0 - amp * (0.6 * Math.sin((x + off) / 260) + 0.4 * Math.sin((x + off) / 97)));
    ctx.lineTo(3600, G); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  // a few soft ink clouds
  for (const [cx0, cy0, s, seed] of [[-200, 520, 70, 2], [700, 430, 90, 4], [1500, 560, 60, 6], [2300, 470, 85, 8], [3000, 540, 70, 3]]) {
    const dx = (t * 6) % 3000;
    ctx.save(); cloudShape(ctx, cx0 + dx * 0.2, cy0, s, seed); ctx.fillStyle = 'rgba(255,253,248,.7)'; ctx.fill(); ctx.restore();
  }
  ctx.restore();
  // ground: a hand-drawn horizon and a sand floor
  ctx.beginPath(); ctx.moveTo(-1400, G - 150);
  for (let x = -1400; x <= 4000; x += 30) ctx.lineTo(x, G - 150 + 6 * Math.sin(x / 140) + 3 * Math.sin(x / 41));
  ctx.lineTo(4000, 3600); ctx.lineTo(-1400, 3600); ctx.closePath(); ctx.fillStyle = '#e7d7bb'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-1400, G - 150);
  for (let x = -1400; x <= 4000; x += 30) ctx.lineTo(x, G - 150 + 6 * Math.sin(x / 140) + 3 * Math.sin(x / 41));
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(34,28,34,.55)'; ctx.stroke();
  // pebbles / grass ticks
  for (let i = 0; i < 70; i++) { const x = -600 + i * 61 + (i * 37 % 23), y = G - 90 + (i * 53 % 170); line(ctx, x, y, x + 8, y - 12, 3, 'rgba(34,28,34,.25)'); line(ctx, x + 10, y, x + 14, y - 9, 3, 'rgba(34,28,34,.2)'); }
  return () => ctx.restore();
}

function examSheet(ctx, k, p, ang, side) {
  if (k !== 'R') return;
  ctx.save(); ctx.translate(p[0] + 0.03, p[1] - 0.05); ctx.rotate(-0.18);
  rrect(ctx, -0.07, -0.1, 0.15, 0.2, 0.008); fillStroke(ctx, '#fffdf8', 0.01);
  for (let i = 0; i < 5; i++) line(ctx, -0.05, -0.07 + i * 0.03, 0.03 - (i % 2) * 0.03, -0.07 + i * 0.03, 0.006, 'rgba(34,28,34,.45)');
  ctx.font = '700 0.085px "Cormorant Garamond"'; ctx.fillStyle = '#c4362c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('F', 0.045, 0.055);
  ellipse(ctx, 0.045, 0.052, 0.04, 0.036); ctx.lineWidth = 0.008; ctx.strokeStyle = '#c4362c'; ctx.stroke();
  ctx.restore();
}
function phone(ctx, k, p) {
  if (k !== 'R') return;
  ctx.save(); ctx.translate(p[0] - 0.01, p[1] - 0.045); ctx.rotate(0.12);
  rrect(ctx, -0.04, -0.07, 0.08, 0.14, 0.014); fillStroke(ctx, '#2b2a33', 0.01);
  rrect(ctx, -0.031, -0.058, 0.062, 0.112, 0.008); ctx.fillStyle = '#e9eef2'; ctx.fill();
  line(ctx, -0.016, -0.016, 0.016, 0.016, 0.012, '#c4362c'); line(ctx, 0.016, -0.016, -0.016, 0.016, 0.012, '#c4362c');
  ctx.restore();
}
function bill(ctx, k, p, ang, side, t) {
  if (k !== 'R') return;
  // a long receipt, curling down to the floor
  const x0 = p[0] + 0.01, y0 = p[1] - 0.01, sw = Math.sin(t * 2.6) * 0.012;
  ctx.beginPath(); ctx.moveTo(x0 - 0.035, y0);
  ctx.bezierCurveTo(x0 - 0.02, y0 + 0.12, x0 + 0.12 + sw, y0 + 0.2, x0 + 0.1 + sw, -0.03);
  ctx.lineTo(x0 + 0.17 + sw, -0.02); ctx.bezierCurveTo(x0 + 0.19 + sw, y0 + 0.2, x0 + 0.05, y0 + 0.12, x0 + 0.035, y0); ctx.closePath();
  fillStroke(ctx, '#fffdf8', 0.009);
  for (let i = 1; i < 7; i++) { const u = i / 7; const yy = lerp(y0 + 0.02, -0.05, u), xx = lerp(x0, x0 + 0.13 + sw, u * u); line(ctx, xx - 0.012, yy, xx + 0.03, yy, 0.005, 'rgba(34,28,34,.4)'); }
  ctx.font = '700 0.034px "Cormorant Garamond"'; ctx.fillStyle = '#c4362c'; ctx.textAlign = 'center'; ctx.fillText('due', x0 + 0.135 + sw, -0.055);
}
function cane(ctx, k, p) {
  if (k !== 'L') return;
  ctx.beginPath(); ctx.moveTo(p[0], p[1] - 0.02); ctx.quadraticCurveTo(p[0] - 0.05, p[1] - 0.07, p[0] - 0.06, p[1] - 0.01);
  ctx.lineWidth = 0.022; ctx.strokeStyle = '#7a4e2c'; ctx.lineCap = 'round'; ctx.stroke();
  line(ctx, p[0], p[1] - 0.02, p[0] + 0.02, -0.005, 0.022, '#7a4e2c');
}
function backpack(ctx) { rrect(ctx, -0.2, -0.6, 0.15, 0.27, 0.04); fillStroke(ctx, '#9c4a3c', 0.016); line(ctx, -0.19, -0.5, -0.06, -0.5, 0.01, 'rgba(34,28,34,.5)'); }

export function drawOpener(ctx, t, O) {
  const cam = camera(t, O);
  const done = paperWorld(ctx, t, cam);
  const P = O.pullout, up = easeOut(inv(P, P + 0.35, t));
  for (let i = 0; i < 4; i++) {
    const s = S[i], [jx, jy] = shake(t, 2.2, 2.4, i * 3.1);
    const blink = ((t * 10 + i * 7 + 16) % 31) < 1.3 ? 1 : 0;   // nobody blinks in the first half second
    const jolt = Math.exp(-(((t - O.pop[i]) * 9) ** 2)) * (t > O.pop[i] - 0.3 ? 1 : 0);   // a flinch as the worry lands
    const bob = Math.sin(t * 2.4 + i) * 0.004 + jolt * 0.012;
    const x = X[i] + jx, y = G + jy * 0.3;
    const lookUp = [0, -1];
    const common = { x, y, s, bob, t, squash: 1 - 0.05 * jolt };
    if (i === 0) drawStick(ctx, { ...common, cols: ['#3b4f7a', '#3b4f7a'], hair: 'tuft', back: backpack,
      arms: { L: { ik: [-0.13, -0.9], bend: -1 }, R: { ik: [0.2, -0.5] } }, prop: examSheet,
      face: { eyes: 'wide', look: up > 0.5 ? lookUp : [0.45, 0.35], worry: 1, mouth: 'o', blink } });
    if (i === 1) drawStick(ctx, { ...common, cols: ['#5d6675', '#5d6675'], hat: 'grad',
      arms: { L: [0.15, -0.05], R: { ik: [0.15, -0.76] } }, prop: phone,
      face: { eyes: up > 0.5 ? 'normal' : 'half', look: up > 0.5 ? lookUp : [0.45, -0.05], worry: 0.85, mouth: 'frown', blink } });
    if (i === 2) drawStick(ctx, { ...common, hijab: '#2f5d50', dress: '#3c4a47',
      arms: { L: { ik: [-0.12, -0.74], bend: -1 }, R: { ik: [0.2, -0.42] } }, prop: (c, k, p, a, sd) => bill(c, k, p, a, sd, t),
      face: { look: up > 0.5 ? lookUp : [0.35, 0.5], worry: 1, mouth: 'wobble', blink } });
    if (i === 3) drawStick(ctx, { ...common, cols: ['#7b5e47', '#7b5e47'], hat: 'kufi', beard: '#d9d3c8', lean: 0.09,
      arms: { L: { ik: [-0.24, -0.3] }, R: { ik: [0.0, -0.5], bend: -1 } }, prop: cane,
      face: { eyes: up > 0.5 ? 'normal' : 'half', look: up > 0.5 ? lookUp : [0, 0.35], worry: 0.75, mouth: 'flat', blink, browW: 0.02, browCol: '#9a948a' } });
    const headTop = G - s * 0.98;
    // worry: a scribble and a sweat drop, then the thought bubble
    const k = easeOut(inv(O.pop[i], O.pop[i] + 0.2, t));
    scribble(ctx, x - s * 0.24, headTop - s * 0.04, s * 0.09, t + i, 0.55 * k, 11 + i);
    sweat(ctx, x + s * 0.2, headTop + s * 0.16 + ((t * 40 + i * 13) % 30), s * 0.045, k * (1 - up * 0.6));
    const bx = X[i] + (i % 2 ? -40 : 50), by = headTop - (i === 1 ? 330 : 280);
    thought(ctx, bx, by, 580, BUBBLE[i], k, [x + s * 0.06, headTop - 14], FONT, 3 + i);
  }
  done();
}
