// A faceless boy (no eyes, nose or mouth: an ordinary Muslim boy, never the Prophet ﷺ or a Companion), drawn as a jointed
// 2D puppet in side view. Poses are hip position + torso/head angles + leg angles + hand TARGETS solved with two-joint IK,
// so a hand lands exactly on the knee in ruku, on the ground beside the head in sujood, on the face in wudu.
// Angles: torso/head measured from straight up, limbs from straight down; positive = towards the way he faces (+x).
const L = {torso: 46, neck: 8, head: 15, ua: 26, fa: 24, th: 32, sh: 32};
const rad = (d) => d * Math.PI / 180;
const up = (a) => [Math.sin(rad(a)), -Math.cos(rad(a))];
const dn = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
const add = (p, v, s) => [p[0] + v[0] * s, p[1] + v[1] * s];
export const lerp = (a, b, x) => a + (b - a) * x;
const cl = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

// two-joint IK: from shoulder s to target t with segments a, b; 'pick' chooses which of the two elbows
function ik(s, t, a, b, pick) {
  let dx = t[0] - s[0], dy = t[1] - s[1], d = Math.hypot(dx, dy);
  const dm = Math.min(d, a + b - 0.01); if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; }
  const base = Math.atan2(dx, dy), A = Math.acos(cl((a * a + d * d - b * b) / (2 * a * d)));
  const sols = [base + A, base - A].map((q) => { const e = [s[0] + Math.sin(q) * a, s[1] + Math.cos(q) * a]; return {e, h: [s[0] + dx, s[1] + dy]}; });
  const key = {up: (o) => o.e[1], down: (o) => -o.e[1], front: (o) => -o.e[0], back: (o) => o.e[0]}[pick || 'down'];
  return sols.sort((p, q) => key(p) - key(q))[0];
}

// the pose library (facing right, hip relative to the ground line y = 0 unless noted)
export const P = {
  stand: {y: -68, T: 0, Hd: 2, nl: [2, 0], fl: [-3, 0], nh: [4, 2], fh: [-3, 2], nb: 'back', fb: 'back'},
  qiyam: {y: -68, T: 0, Hd: 14, nl: [1, 0], fl: [-2, 0], nh: [15, -31], fh: [13, -32], nb: 'down', fb: 'down'},
  ruku: {y: -66, T: 88, Hd: 94, nl: [7, -7], fl: [5, -5], nh: [6, -36 + 66], fh: [4, -36 + 66], nb: 'back', fb: 'back'},
  sujood: {y: -36, T: 104, Hd: 116, nl: [15, -90], fl: [13, -90], nh: [62, 33], fh: [58, 33], nb: 'up', fb: 'up'},
  jalsa: {y: -13, T: 0, Hd: 10, nl: [82, -92], fl: [80, -92], nh: [22, 1], fh: [19, 1], nb: 'back', fb: 'back'},
  sad: {y: -13, T: 14, Hd: 40, nl: [82, -92], fl: [80, -92], nh: [24, 2], fh: [21, 2], nb: 'back', fb: 'back'},
  duaSit: {y: -13, T: 0, Hd: 12, nl: [82, -92], fl: [80, -92], nh: [25, -30], fh: [22, -29], nb: 'down', fb: 'down'},
  scoop: {y: -68, T: 14, Hd: 24, nl: [1, 0], fl: [-3, 0], nh: [40, -30], fh: [37, -30], nb: 'down', fb: 'down'},
  siwak: {y: -68, T: 2, Hd: 4, nl: [1, 0], fl: [-3, 0], nh: [17, -64], fh: [-3, 2], nb: 'down', fb: 'back'},
  wave: {y: -68, T: 0, Hd: 4, nl: [2, 0], fl: [-3, 0], nh: [22, -78], fh: [-3, 2], nb: 'down', fb: 'back'},
  wash: {y: -68, T: 6, Hd: 8, nl: [1, 0], fl: [-3, 0], nh: [24, -70], fh: [22, -68], nb: 'down', fb: 'down'},
  offer: {y: -68, T: 8, Hd: 14, nl: [4, 0], fl: [-4, 0], nh: [40, -36], fh: [36, -36], nb: 'down', fb: 'down'},
  hold: {y: -68, T: 4, Hd: 10, nl: [6, 0], fl: [-6, 0], nh: [36, -44], fh: [32, -44], nb: 'down', fb: 'down'},
  // on a bed: y is relative to the mattress top
  lie: {y: -7, T: -90, Hd: -92, nl: [80, 100], fl: [74, 106], nh: [-26, 9], fh: [-32, 7], nb: 'down', fb: 'down'},
  takbir: {y: -68, T: 0, Hd: 4, nl: [1, 0], fl: [-2, 0], nh: [11, -70], fh: [9, -71], nb: 'down', fb: 'down'},
  itidal: {y: -68, T: 0, Hd: 10, nl: [1, 0], fl: [-2, 0], nh: [3, 2], fh: [-1, 2], nb: 'back', fb: 'back'},
  kneel: {y: -38, T: 16, Hd: 34, nl: [6, -90], fl: [4, -90], nh: [16, -8], fh: [13, -8], nb: 'back', fb: 'back'},
  eat: {y: -13, T: 4, Hd: 6, nl: [82, -92], fl: [80, -92], nh: [19, -66], fh: [19, 1], nb: 'down', fb: 'back'},
  reach: {y: -13, T: 25, Hd: 34, nl: [82, -92], fl: [80, -92], nh: [38, 4], fh: [19, 1], nb: 'back', fb: 'back'},
  sweep: {y: -60, T: 65, Hd: 70, nl: [20, -15], fl: [14, -10], nh: [62, 26], fh: [30, 12], nb: 'up', fb: 'back'},
  armwash: {y: -68, T: 10, Hd: 18, nl: [1, 0], fl: [-3, 0], nh: [30, -34], fh: [40, -33], nb: 'down', fb: 'down'},
  sitEdge: {y: -34, T: -2, Hd: 10, nl: [88, 0], fl: [86, 0], nh: [22, -4], fh: [19, -4], nb: 'back', fb: 'back'},
  duaEdge: {y: -34, T: -2, Hd: 16, nl: [88, 0], fl: [86, 0], nh: [27, -30], fh: [24, -29], nb: 'down', fb: 'down'},
  sleep: {y: 0, T: 12, Hd: 24, nl: [48, -34], fl: [40, -40], nh: [26, -52], fh: [30, -46], nb: 'down', fb: 'down'},
  sitBed: {y: -9, T: -6, Hd: 6, nl: [88, 90], fl: [86, 92], nh: [24, -24], fh: [21, -23], nb: 'down', fb: 'down'},
};
// blend two poses (angles and targets interpolate; the hip moves on a straight line)
export function mixPose(a, b, x) {
  const o = {}; for (const k of Object.keys(a)) {
    const va = a[k], vb = b[k];
    o[k] = typeof va === 'number' ? lerp(va, vb, x) : Array.isArray(va) ? va.map((v, i) => lerp(v, vb[i], x)) : (x < 0.5 ? va : vb);
  }
  return o;
}
// a timeline of poses: keys [[t, poseName or pose], ...], eased between keys
export function track(keys, u) {
  if (u <= keys[0][0]) return {...(typeof keys[0][1] === 'string' ? P[keys[0][1]] : keys[0][1])};
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (u < t1) return mixPose(typeof a === 'string' ? P[a] : a, typeof b === 'string' ? P[b] : b, ease((u - t0) / (t1 - t0)));
  }
  const last = keys.at(-1)[1]; return {...(typeof last === 'string' ? P[last] : last)};
}

const SKIN = '#d6a47a', SKIN2 = '#b98760', RIM = 'rgba(235,201,144,0.95)';
function cap(c, a, b, w, col, rim = true) {
  c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineCap = 'round';
  if (rim) { c.lineWidth = w + 3; c.strokeStyle = RIM; c.stroke(); }
  c.lineWidth = w; c.strokeStyle = col; c.stroke();
}

// draw the figure. o: {x, g (ground y), face (+1 right / -1 left), kurta, trouser, beard, scale}
export function figure(c, pose, o = {}) {
  const face = o.face || 1, kurta = o.kurta || '#f4ecdd', kurta2 = o.kurta2 || '#d9cfbd', trou = o.trouser || '#cfc3ad', trou2 = '#a99d88';
  c.save(); c.translate(o.x || 0, o.g || 0); c.scale(face * (o.scale || 1), o.scale || 1);
  const H = [0, pose.y], S = add(H, up(pose.T), L.torso), N = add(H, up(pose.T), L.torso + L.neck), Hc = add(N, up(pose.Hd), L.head + 2);
  const leg = (l) => { const K = add(H, dn(l[0]), L.th), F = add(K, dn(l[1]), L.sh); return {K, F, l}; };
  const nL = leg(pose.nl), fL = leg(pose.fl);
  const arm = (h, b) => ik(S, [H[0] + h[0], H[1] + h[1]], L.ua, L.fa, b);
  const nA = arm(pose.nh, pose.nb), fA = arm(pose.fh, pose.fb);
  const foot = (lg, col) => { const dir = dn(lg.l[1] + 90); const tip = add(lg.F, [Math.cos(rad(-lg.l[1])) * 1, 0], 0);
    c.beginPath(); c.ellipse(lg.F[0] + 5, lg.F[1] + 1, 8, 4.5, rad(-lg.l[1] * 0.0), 0, Math.PI * 2); c.fillStyle = col; c.fill(); void dir; void tip; };
  // far side first
  cap(c, H, fL.K, 13, trou2); cap(c, fL.K, fL.F, 11, trou2); foot(fL, SKIN2);
  cap(c, S, fA.e, 10, kurta2); cap(c, fA.e, fA.h, 8, kurta2); c.beginPath(); c.arc(fA.h[0], fA.h[1], 4.6, 0, 7); c.fillStyle = SKIN2; c.fill();
  // body: the kurta over the torso and down the thighs
  cap(c, H, add(H, [nL.K[0] - H[0], nL.K[1] - H[1]], 0.72), 26, kurta);
  cap(c, S, H, 30, kurta);
  cap(c, H, nL.K, 13, trou, false); cap(c, nL.K, nL.F, 11, trou); foot(nL, SKIN);
  cap(c, H, add(H, [nL.K[0] - H[0], nL.K[1] - H[1]], 0.62), 22, kurta, false);
  if (o.mid) o.mid(c, {H, S, nK: nL.K, nF: nL.F, fK: fL.K, fF: fL.F});   // e.g. a blanket over the legs, under the arms
  // neck, head (faceless), kufi
  cap(c, S, N, 9, SKIN, false);
  c.beginPath(); c.arc(Hc[0], Hc[1], L.head, 0, Math.PI * 2); c.fillStyle = SKIN; c.fill(); c.lineWidth = 1.6; c.strokeStyle = RIM; c.stroke();
  if (o.beard) { c.save(); c.translate(Hc[0], Hc[1]); c.rotate(rad(pose.Hd)); c.beginPath(); c.arc(0, 0, L.head + 0.5, rad(10), rad(150)); c.lineTo(-2, 6); c.closePath(); c.fillStyle = o.beard; c.fill(); c.restore(); }
  c.save(); c.translate(Hc[0], Hc[1]); c.rotate(rad(pose.Hd));
  c.beginPath(); c.arc(0, -1, L.head + 1, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fillStyle = o.cap || '#fbf7ee'; c.fill();
  c.beginPath(); c.moveTo(-L.head - 1, -2); c.lineTo(L.head + 1, -2); c.lineWidth = 2.4; c.strokeStyle = '#d7b46e'; c.stroke();
  c.restore();
  // near arm last (long sleeve to the wrist)
  cap(c, S, nA.e, 11, kurta); cap(c, nA.e, nA.h, 9, kurta);
  c.beginPath(); c.arc(nA.h[0], nA.h[1], 5, 0, 7); c.fillStyle = SKIN; c.fill();
  c.restore();
  const tx = (p) => [(o.x || 0) + face * (o.scale || 1) * p[0], (o.g || 0) + (o.scale || 1) * p[1]];
  return {hand: tx(nA.h), hand2: tx(fA.h), elbow: tx(nA.e), head: tx(Hc), hip: tx(H), shoulder: tx(S), knee: tx(nL.K), foot: tx(nL.F), Hd: pose.Hd, T: pose.T};
}
