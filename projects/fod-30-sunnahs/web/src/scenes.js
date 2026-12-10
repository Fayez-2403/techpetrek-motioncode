// The acted scenes: a faceless boy performs the sunnah inside a round window in the middle of the dial (radius DR, origin at
// the dial centre). Each scene is a pure function of u (seconds since its slot began), D (seconds it is on screen), the sky
// at that moment and cue(i) (when word i of the line is spoken). The boy is an ordinary Muslim boy: never the Prophet ﷺ, never
// a Companion. Prayer positions follow their order: takbir, qiyam, ruku, i'tidal, (knees first) sujood, jalsa.
import {figure, track, P, ease, lerp} from './boy.js';
export const DR = 300;
const TAU = Math.PI * 2, FY = 150, BS = 2.0;                // floor line and the boy's scale inside the window
const cl = (x) => Math.max(0, Math.min(1, x));
const h1 = (i) => { let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const rgb = (a, al = 1) => `rgba(${a[0]},${a[1]},${a[2]},${al})`;
const mixc = (a, b, x) => a.map((v, i) => Math.round(v + (b[i] - v) * x));
const WALL = [74, 56, 44], WALL2 = [40, 30, 26], FLOOR = [58, 40, 30];

// ---- the set -------------------------------------------------------------------------------------------------------
function windowArch(c, x, y, w, h, s, night) {
  c.save(); c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.lineTo(x - w / 2, y - h / 2 + w / 2); c.arc(x, y - h / 2 + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y + h / 2); c.closePath();
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, rgb(s.a)); g.addColorStop(0.75, rgb(mixc(s.b, s.g, 0.4))); g.addColorStop(1, rgb(s.g));
  c.fillStyle = g; c.fill(); c.save(); c.clip();
  // a sun low or high, or the moon and a few stars
  if (night > 0.5) {
    for (let i = 0; i < 9; i++) { c.globalAlpha = 0.5 + 0.5 * h1(i + 40); c.fillStyle = '#fff6e4'; c.beginPath(); c.arc(x - w / 2 + h1(i) * w, y - h / 2 + h1(i + 9) * h * 0.5, 1.4, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.beginPath(); c.arc(x + w * 0.18, y - h * 0.22, 11, 0, TAU); c.arc(x + w * 0.18 + 5, y - h * 0.22 - 3, 9.5, 0, TAU, true); c.fillStyle = '#fff6e4'; c.fill('evenodd');
  } else {
    const sy = y + h * (0.42 - 0.6 * s.high); const rg = c.createRadialGradient(x - w * 0.12, sy, 2, x - w * 0.12, sy, 60);
    rg.addColorStop(0, 'rgba(255,240,200,1)'); rg.addColorStop(0.25, 'rgba(255,214,150,0.8)'); rg.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = rg; c.fillRect(x - w, y - h, w * 2, h * 2);
  }
  // a mosque on the horizon: a dome and a minaret
  c.fillStyle = 'rgba(20,16,30,0.9)'; const by = y + h / 2;
  c.fillRect(x - w / 2, by - 14, w, 14); c.beginPath(); c.arc(x + 4, by - 14, 20, Math.PI, 0); c.fill();
  c.beginPath(); c.moveTo(x + 4, by - 40); c.lineTo(x + 2, by - 34); c.lineTo(x + 6, by - 34); c.fill();
  c.fillRect(x - w * 0.32, by - 62, 7, 50); c.beginPath(); c.moveTo(x - w * 0.32 - 1, by - 62); c.lineTo(x - w * 0.32 + 3.5, by - 74); c.lineTo(x - w * 0.32 + 8, by - 62); c.fill();
  c.restore();
  c.lineWidth = 5; c.strokeStyle = 'rgba(214,180,120,0.75)'; c.stroke(); c.restore();
}
function lantern(c, x, y, on) {
  c.save(); c.strokeStyle = 'rgba(214,180,120,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 60); c.lineTo(x, y - 18); c.stroke();
  if (on > 0) { const rg = c.createRadialGradient(x, y, 4, x, y, 150); rg.addColorStop(0, `rgba(255,200,120,${0.42 * on})`); rg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = rg; c.fillRect(x - 150, y - 150, 300, 300); }
  c.fillStyle = '#c99a52'; c.beginPath(); c.moveTo(x - 9, y - 18); c.lineTo(x + 9, y - 18); c.lineTo(x + 13, y + 14); c.lineTo(x - 13, y + 14); c.closePath(); c.fill();
  c.fillStyle = `rgba(255,226,160,${0.35 + 0.65 * on})`; c.fillRect(x - 7, y - 12, 14, 22); c.fillStyle = '#c99a52'; c.fillRect(x - 15, y + 14, 30, 5); c.restore();
}
// the room: a wall lit by the window, a floor, the window, a lamp at night
function room(c, s, {win = -150, lamp = 0, warm = 0} = {}) {
  const night = s.night;
  const top = mixc(mixc(WALL, s.b, 0.35), WALL2, night * 0.6), bot = mixc(top, WALL2, 0.5);
  const g = c.createLinearGradient(0, -DR, 0, FY); g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(bot)); c.fillStyle = g; c.fillRect(-DR, -DR, DR * 2, FY + DR);
  if (win !== null) {
    // window light falling into the room
    const rg = c.createRadialGradient(win, -40, 10, win, 40, 320); rg.addColorStop(0, rgb(s.g, 0.28 * (1 - night * 0.7))); rg.addColorStop(1, rgb(s.g, 0)); c.fillStyle = rg; c.fillRect(-DR, -DR, DR * 2, DR * 2);
    windowArch(c, win, -70, 96, 170, s, night);
  }
  const fg = c.createLinearGradient(0, FY, 0, DR); fg.addColorStop(0, rgb(mixc(FLOOR, s.g, 0.12))); fg.addColorStop(1, rgb(mixc(FLOOR, [0, 0, 0], 0.5))); c.fillStyle = fg; c.fillRect(-DR, FY, DR * 2, DR);
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 1.2; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 50, FY); c.lineTo(i * 95, DR); c.stroke(); }
  c.fillStyle = 'rgba(235,201,144,0.18)'; c.fillRect(-DR, FY - 1, DR * 2, 2);
  if (lamp) lantern(c, 170, -150, lamp);
  if (warm) { const rg = c.createRadialGradient(0, 40, 20, 0, 40, 300); rg.addColorStop(0, `rgba(255,190,110,${0.18 * warm})`); rg.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = rg; c.fillRect(-DR, -DR, DR * 2, DR * 2); }
}
function mat(c, x0, x1) {
  c.fillStyle = '#2f5d4c'; c.fillRect(x0, FY - 5, x1 - x0, 7); c.fillStyle = '#c9a25a'; c.fillRect(x0 + 6, FY - 4, x1 - x0 - 12, 1.6);
  c.fillStyle = '#7a2f2f'; c.fillRect(x1 - 26, FY - 5, 20, 7);
  c.strokeStyle = 'rgba(235,201,144,0.7)'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x0 - 1 - i * 0, FY - 3 + i * 1.6); c.lineTo(x0 - 8, FY - 3 + i * 1.6); c.stroke(); c.beginPath(); c.moveTo(x1, FY - 3 + i * 1.6); c.lineTo(x1 + 7, FY - 3 + i * 1.6); c.stroke(); }
}
const BED = {x0: -190, x1: 175, top: FY - 58};
function bedSide(c, {x0, x1, top} = BED, {pillow = true} = {}) {
  c.fillStyle = '#5a3b28'; c.fillRect(x0 - 10, top - 4, 12, FY - top + 4); c.fillRect(x1 - 2, top + 6, 12, FY - top - 6);
  c.fillRect(x0 - 10, top - 46, 12, 50);
  c.fillStyle = '#efe6d4'; c.beginPath(); c.roundRect(x0, top, x1 - x0, 26, 8); c.fill();
  c.fillStyle = '#6d4a32'; c.fillRect(x0, top + 26, x1 - x0, 10);
  if (pillow) { c.fillStyle = '#fbf6ea'; c.beginPath(); c.ellipse(x0 + 52, top - 7, 46, 13, 0, 0, TAU); c.fill(); }
}
function stream(c, x, y0, y1, u, on) {
  if (on <= 0) return;
  c.save(); c.globalAlpha = on; c.lineCap = 'round';
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(200,232,255,0.95)'); g.addColorStop(1, 'rgba(160,210,250,0.55)');
  c.strokeStyle = g; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y0);
  for (let y = y0; y <= y1; y += 6) c.lineTo(x + Math.sin(y * 0.11 - u * 22) * 1.3 * ((y - y0) / (y1 - y0 + 1)), y); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 1.5, y0); c.lineTo(x - 1.5, y1); c.stroke();
  for (let i = 0; i < 6; i++) { const k = ((u * 3 + h1(i)) % 1), a = h1(i + 7) * TAU; c.globalAlpha = on * (1 - k);
    c.beginPath(); c.arc(x + Math.cos(a) * 18 * k, y1 - Math.abs(Math.sin(a)) * 14 * k + 30 * k * k, 2.2, 0, TAU); c.fillStyle = 'rgba(200,232,255,0.9)'; c.fill(); }
  c.restore();
}
// droplets thrown from a point while 'on' (births every 0.035 s, ballistic, deterministic)
function drops(c, u, on0, on1, at, seed = 1, n = 40) {
  for (let i = 0; i < n; i++) {
    const tb = on0 + i * 0.035; if (tb > on1) break; const k = u - tb; if (k < 0 || k > 0.7) continue;
    const vx = (h1(seed * 97 + i) - 0.35) * 160, vy = -40 - h1(seed * 31 + i) * 90;
    const x = at[0] + vx * k, y = at[1] + vy * k + 0.5 * 900 * k * k;
    c.globalAlpha = 0.9 * (1 - k / 0.7); c.fillStyle = '#cfeaff'; c.beginPath(); c.ellipse(x, y, 2.4, 3.4, 0, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
function tap(c, x, y) {
  c.fillStyle = '#8f8576'; c.fillRect(x + 6, y - 30, 26, 18); c.fillStyle = '#c9a25a';
  c.beginPath(); c.roundRect(x - 26, y - 26, 44, 12, 5); c.fill(); c.fillRect(x - 26, y - 26, 10, 26); c.beginPath(); c.arc(x - 2, y - 32, 7, 0, TAU); c.fill();
}
function basin(c, x, y) {
  c.fillStyle = '#d8d2c6'; c.beginPath(); c.moveTo(x - 60, y); c.lineTo(x + 60, y); c.lineTo(x + 46, y + 28); c.lineTo(x - 46, y + 28); c.closePath(); c.fill();
  c.fillStyle = '#9c968a'; c.fillRect(x - 12, y + 28, 24, FY - y - 28);
  c.fillStyle = 'rgba(160,210,250,0.6)'; c.fillRect(x - 48, y + 2, 96, 4);
}
const boy = (c, pose, x, g = FY, face = 1, extra = {}) => figure(c, pose, {x, g, face, scale: BS, ...extra});
const other = (c, pose, x, face, o = {}) => figure(c, pose, {x, g: FY, face, scale: 2.25, kurta: o.kurta || '#cbd8e2', kurta2: '#a9b8c4', trouser: '#9aa4ae', cap: o.cap || '#efe9dc', beard: o.beard});
const blanket = (col = '#5b7fa8') => (c, j) => {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = 30; c.beginPath();
  c.moveTo(j.H[0] - 4, j.H[1] - 6); c.lineTo(j.nK[0], j.nK[1] - 6); c.lineTo(j.nF[0] + 8, j.nF[1] - 4); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; c.stroke(); c.restore();
};
function bubble(c, x, y, txt, a, right = true) {
  if (a <= 0) return; const k = cl(a), s = 0.7 + 0.3 * (1 - Math.pow(1 - k, 4));
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = k; c.font = '30px FAr'; c.direction = 'rtl'; const w = c.measureText(txt).width + 30;
  c.fillStyle = 'rgba(251,246,234,0.96)'; c.beginPath(); c.roundRect(-w / 2, -26, w, 46, 18); c.fill();
  c.beginPath(); c.moveTo(right ? -10 : 10, 18); c.lineTo(right ? -22 : 22, 34); c.lineTo(right ? 4 : -4, 18); c.fill();
  c.fillStyle = '#5a3b28'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, -1); c.restore();
}
function mote(c, x, y, a, r = 3) { c.save(); c.globalAlpha = a; c.fillStyle = '#ebc990'; c.shadowBlur = 12; c.shadowColor = '#ebc990'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }
// a prayer sequence on the mat: keys as fractions of the scene
const pray = (keys, D) => keys.map(([f, p]) => [f * D, p]);

// ---- the scenes ----------------------------------------------------------------------------------------------------
export const SCENES = {
  s01(c, u, D, s) {                                          // waking: sit up in bed, "al-hamdu lillah", the window brightens
    room(c, s, {win: 150, lamp: 0.6 * (1 - cl(u / D))});
    bedSide(c);
    const pz = track([[0, 'lie'], [0.22 * D, 'lie'], [0.58 * D, 'sitBed'], [0.75 * D, {...P.sitBed, nh: [27, -30], fh: [24, -29], nb: 'down', fb: 'down', Hd: 14}]], u);
    boy(c, pz, -120, BED.top, 1, {mid: blanket()});
    const a = cl((u - 0.7 * D) / 0.3); for (let i = 0; i < 5; i++) mote(c, -60 + i * 14, -40 - 30 * a - i * 9 * a, a * (0.8 - i * 0.12), 2.5);
  },
  s02(c, u, D, s) {                                          // at night: the siwak
    room(c, s, {win: -150, lamp: 1});
    const brush = cl((u - 0.3) / 0.2), osc = Math.sin(u * 16) * 3 * brush;
    const pz = track([[0, 'stand'], [0.32, {...P.siwak}]], u); pz.nh = [pz.nh[0] + osc, pz.nh[1]];
    const j = boy(c, pz, 10, FY, 1);
    if (u > 0.15) { c.save(); c.translate(j.hand[0], j.hand[1]); c.rotate(-0.08); c.fillStyle = '#9a6a3c'; c.beginPath(); c.roundRect(-14, -3, 34, 6, 3); c.fill(); c.fillStyle = '#e8d9b0'; c.fillRect(18, -3, 4, 6); c.restore(); }
  },
  s03(c, u, D, s) {                                          // Fajr: qiyam, ruku, i'tidal, at dawn
    room(c, s, {win: -170, lamp: 0.5});
    mat(c, -70, 170);
    boy(c, track(pray([[0, 'qiyam'], [0.3, 'qiyam'], [0.5, 'ruku'], [0.72, 'ruku'], [0.9, 'itidal']], D), u), -10, FY, 1);
  },
  s04(c, u, D, s) {                                          // wudu: water from the tap, cupped hands, the face washed
    room(c, s, {win: -190, lamp: 0});
    basin(c, 85, 40); tap(c, 82, -86);
    const k1 = 0.28 * D, k2 = 0.5 * D, k3 = 0.8 * D;
    const j = boy(c, track([[0, 'stand'], [0.2, 'scoop'], [k1, 'scoop'], [k2, 'wash'], [k3, 'wash'], [D, {...P.wash, nh: [26, -60], fh: [24, -58]}]], u), -20, FY, 1);
    const under = cl(1 - Math.abs(j.hand[0] - 80) / 40) * cl((j.hand[1] + 40) / 30 + 1);
    stream(c, 80, -76, under > 0.5 ? j.hand[1] - 6 : 40, u, cl(u / 0.15));
    drops(c, u, k2 - 0.05, k3, [j.head[0] + 28, j.head[1] + 8], 4, 34);
    if (u > k2) drops(c, u, k2 + 0.1, D, [j.hand[0], j.hand[1] + 8], 9, 20);
  },
  s08(c, u, D, s) {                                          // Duha, the sun high: ruku, i'tidal, knees, sujood
    room(c, s, {win: -180, warm: 0.6});
    mat(c, -70, 190);
    boy(c, track(pray([[0, 'ruku'], [0.18, 'ruku'], [0.4, 'itidal'], [0.58, 'kneel'], [0.78, 'sujood']], D), u), -30, FY, 1);
  },
  s10(c, u, D, s, cue) {                                     // salam to the one you know, then to the one you don't
    room(c, s, {win: null});
    // a street wall with an arch, daylight
    c.fillStyle = 'rgba(255,236,200,0.1)'; c.beginPath(); c.arc(0, -40, 120, Math.PI, 0); c.lineTo(120, FY); c.lineTo(-120, FY); c.fill();
    const t2 = (cue(5) ?? 0.5 * D) - 0.2, turn = u > t2;
    const wv = (t0) => track([[t0, 'stand'], [t0 + 0.3, 'wave'], [t0 + 0.9, 'wave'], [t0 + 1.3, 'stand']], u);
    other(c, track([[0, 'stand'], [0.55, 'stand'], [0.85, 'wave'], [1.3, 'wave'], [1.7, 'stand']], u), -190, 1, {kurta: '#b9c9d6'});
    other(c, track([[t2 + 0.3, 'stand'], [t2 + 0.6, 'wave'], [t2 + 1.1, 'wave'], [t2 + 1.5, 'stand']], u), 190, -1, {kurta: '#d8c3a0', cap: '#f3eee4'});
    boy(c, turn ? wv(t2) : wv(0.05), 0, FY, turn ? 1 : -1);
    bubble(c, -95, -238, 'السلام عليكم', (u - 0.3) / 0.25 * cl((t2 - 0.1 - u) / 0.2), false);
    bubble(c, 95, -238, 'السلام عليكم', (u - t2 - 0.25) / 0.25, true);
  },
  s11(c, u, D, s) {                                          // feed people: a bowl handed over
    room(c, s, {win: -200, warm: 0.4});
    const k = ease(cl((u - 0.15) / (0.5 * D)));
    const j = boy(c, track([[0, 'hold'], [0.15, 'hold'], [0.15 + 0.5 * D, 'offer']], u), -70, FY, 1);
    other(c, track([[0, 'stand'], [0.25 * D, 'stand'], [0.6 * D, {...P.offer, nh: [30, -34], fh: [27, -34]}]], u), 120, -1, {kurta: '#b9c9d6'});
    const bx = j.hand[0] + 4, by = j.hand[1] - 4;
    c.fillStyle = '#c9a25a'; c.beginPath(); c.ellipse(bx, by - 4, 36, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#e8d2a2'; c.beginPath(); c.ellipse(bx, by - 8, 30, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#d07b3a'; c.beginPath(); c.arc(bx, by - 12, 18, Math.PI, 0); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const o = (u * 0.8 + i / 3) % 1; c.globalAlpha = Math.sin(o * Math.PI) * 0.8;
      c.beginPath(); c.moveTo(bx - 10 + i * 10, by - 32 - o * 40); c.quadraticCurveTo(bx - 4 + i * 10, by - 42 - o * 40, bx - 10 + i * 10, by - 52 - o * 40); c.stroke(); }
    c.globalAlpha = 1; void k;
  },
  s14(c, u, D, s) {                                          // when distressed, prayer: sujood, then jalsa; the cloud lifts
    room(c, s, {win: -190});
    mat(c, -70, 190);
    boy(c, track(pray([[0, 'sujood'], [0.45, 'sujood'], [0.75, 'jalsa']], D), u), -30, FY, 1);
    const lift = ease(cl(u / D));
    c.save(); c.globalAlpha = 0.85 * (1 - lift); c.fillStyle = '#3c3f52';
    for (const [x, y, r] of [[-40, -210, 52], [20, -225, 64], [80, -205, 48], [-90, -200, 40]]) { c.beginPath(); c.arc(x, y - 60 * lift, r, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(160,180,220,0.6)'; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x = -110 + h1(i) * 220, k = (u * 2.2 + h1(i + 30)) % 1; c.beginPath(); c.moveTo(x, -180 + k * 160); c.lineTo(x - 4, -166 + k * 160); c.stroke(); }
    c.restore();
    mote(c, 40, -40 - 80 * lift, lift * 0.9, 4);
  },
  s15(c, u, D, s) {                                          // istighfar: sitting, the tasbih beads pass, a light rises for each
    room(c, s, {win: -190, warm: 0.3});
    mat(c, -110, 120);
    const j = boy(c, {...P.jalsa, nh: [26, -16], fh: [22, -14], nb: 'down', fb: 'down', Hd: 22}, -20, FY, 1);
    const hx = j.hand[0], hy = j.hand[1];
    const step = Math.floor(u / 0.26), f = ease((u / 0.26) % 1);
    for (let i = 0; i < 11; i++) { const a = Math.PI * 0.5 + (i + f) * 0.42; c.beginPath(); c.arc(hx + Math.cos(a) * 16, hy + 28 + Math.sin(a) * 30, i === 0 ? 5 : 4.2, 0, TAU); c.fillStyle = i === 0 ? '#ebc990' : '#7a4a2c'; c.fill(); }
    for (let n = 0; n <= step; n++) { const k = u - n * 0.26; if (k > 1.6) continue; mote(c, hx + 10 + Math.sin(n * 2.3) * 30, hy - 20 - k * 110, 0.9 * (1 - k / 1.6), 3); }
  },
  s18(c, u, D, s) {                                          // the fast broken on a date, at sunset
    room(c, s, {win: -170, warm: 0.7});
    c.fillStyle = '#e8dcc2'; c.fillRect(-60, FY - 3, 220, 5);                 // the cloth
    const t0 = 0.3 * D, t1 = 0.55 * D;
    const pz = track([[0, 'jalsa'], [0.15 * D, 'reach'], [t0, 'reach'], [t1, 'eat'], [D, 'eat']], u);
    const j = boy(c, pz, -40, FY, 1);
    c.fillStyle = '#c9a25a'; c.beginPath(); c.ellipse(45, FY - 6, 34, 7, 0, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { if (i === 2 && u > t0) continue; c.fillStyle = '#5a2c1c'; c.beginPath(); c.ellipse(28 + i * 8, FY - 12 - (i % 2) * 4, 6, 9, 0.5, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(200,230,255,0.55)'; c.fillRect(95, FY - 34, 18, 30);
    if (u > t0 && u < t1 + 0.15) { c.fillStyle = '#5a2c1c'; c.beginPath(); c.ellipse(j.hand[0] + 4, j.hand[1] - 4, 6, 9, 0.5, 0, TAU); c.fill(); }
  },
  s19(c, u, D, s) {                                          // witr before sleep: takbir, qiyam, the lamp on
    room(c, s, {win: -190, lamp: 1});
    mat(c, -70, 170);
    boy(c, track(pray([[0, 'itidal'], [0.2, 'takbir'], [0.42, 'takbir'], [0.68, 'qiyam']], D), u), -10, FY, 1);
  },
  s20(c, u, D, s) {                                          // wudu again before bed: the forearm under the water
    room(c, s, {win: -190, lamp: 1});
    basin(c, 85, 40); tap(c, 82, -86);
    const sl = Math.sin(u * 7) * 6 * cl((u - 0.4) / 0.2);
    const pz = track([[0, 'stand'], [0.35, 'armwash']], u); pz.nh = [pz.nh[0] + sl, pz.nh[1]];
    const j = boy(c, pz, -20, FY, 1);
    stream(c, 80, -76, j.hand2[1] - 4, u, cl(u / 0.15));
    drops(c, u, 0.45, D, [j.hand2[0], j.hand2[1] + 6], 12, 28);
  },
  s21(c, u, D, s) {                                          // the bed dusted with the edge of a cloth before lying down
    room(c, s, {win: 160, lamp: 1});
    bedSide(c);
    const sw = Math.sin(u * 6.5) * 26 * cl((u - 0.25) / 0.2);
    const pz = track([[0, 'stand'], [0.3, 'sweep']], u); pz.nh = [pz.nh[0] + sw, pz.nh[1]];
    const j = boy(c, pz, -170, FY, 1);
    c.save(); c.translate(j.hand[0], j.hand[1]); c.rotate(Math.cos(u * 6.5) * 0.4); c.fillStyle = '#f4ecdd'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(16, 10, 34, 18); c.lineTo(26, 26); c.quadraticCurveTo(10, 18, -2, 8); c.fill(); c.restore();
    for (let i = 0; i < 26; i++) { const tb = 0.35 + i * 0.06, k = u - tb; if (k < 0 || k > 0.9) continue;
      c.globalAlpha = 0.7 * (1 - k / 0.9); c.fillStyle = '#e9dcc0'; c.beginPath(); c.arc(-60 + h1(i) * 200 + (h1(i + 5) - 0.5) * 80 * k, BED.top - 6 - k * 70 * (0.5 + h1(i + 9)), 1.8, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
  s22(c, u, D, s) {                                          // Ayat al-Kursi on the bed: sitting, hands open, a soft light
    room(c, s, {win: 160, lamp: 1});
    bedSide(c);
    const j = boy(c, track([[0, 'sitEdge'], [0.35 * D, 'duaEdge']], u), -60, BED.top + 4, 1);
    const a = ease(cl((u - 0.3 * D) / (0.5 * D)));
    const rg = c.createRadialGradient(j.head[0], j.head[1] + 30, 10, j.head[0], j.head[1] + 30, 170); rg.addColorStop(0, `rgba(255,226,170,${0.22 * a})`); rg.addColorStop(1, 'rgba(255,226,170,0)');
    c.fillStyle = rg; c.fillRect(-DR, -DR, DR * 2, DR * 2);
  },
  s23(c, u, D, s) { topBed(c, u, D, s, 0); },               // lying on the right side (seen from above)
  s24(c, u, D, s) { topBed(c, u, D, s, 1); },               // and the words before sleep; the lamp dims
};
// seen from directly above: the left side is towards the camera, so he lies on his RIGHT side, facing left
function topBed(c, u, D, s, last) {
  c.fillStyle = '#2a2026'; c.fillRect(-DR, -DR, DR * 2, DR * 2);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.2; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 52, -DR); c.lineTo(i * 52, DR); c.stroke(); }
  const dim = last ? 1 - 0.55 * ease(cl((u - 0.4 * D) / (0.5 * D))) : 1;
  const rg = c.createRadialGradient(190, -150, 5, 190, -150, 330); rg.addColorStop(0, `rgba(255,200,120,${0.5 * dim})`); rg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = rg; c.fillRect(-DR, -DR, DR * 2, DR * 2);
  c.fillStyle = '#5a3b28'; c.beginPath(); c.roundRect(-150, -250, 300, 500, 14); c.fill();
  c.fillStyle = '#efe6d4'; c.beginPath(); c.roundRect(-138, -238, 276, 476, 10); c.fill();
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(-110, -228, 220, 70, 24); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#c99a52'; c.beginPath(); c.arc(190, -150, 20, 0, TAU); c.fill(); c.fillStyle = `rgba(255,226,160,${0.4 + 0.6 * dim})`; c.beginPath(); c.arc(190, -150, 11, 0, TAU); c.fill();
  // the blanket rises over him in s23, and stays in s24
  const cover = last ? 1 : ease(cl((u - 0.15) / (0.55 * D)));
  const j = figure(c, P.sleep, {x: 24, g: -30, face: -1, scale: 2.45, mid: (cc, jj) => {
    if (cover <= 0) return; cc.save(); cc.fillStyle = '#5b7fa8'; const y0 = lerp(112, jj.H[1] - 12, cover);
    cc.beginPath(); cc.roundRect(-46, y0, 92, 112 - y0, 16); cc.fill(); cc.strokeStyle = 'rgba(255,255,255,0.22)'; cc.lineWidth = 2; cc.stroke(); cc.restore(); }});
  c.fillStyle = `rgba(10,12,30,${last ? 0.35 * (1 - dim) : 0})`; c.fillRect(-DR, -DR, DR * 2, DR * 2);
  void j; void s;
}
export const ACTED = new Set(Object.keys(SCENES));

// draw one scene into the round window, with its rim
export function vignette(c, id, u, D, s, cue, open = 1, alpha = 1) {
  c.save(); c.globalAlpha = alpha;
  c.beginPath(); c.arc(0, 0, DR * open, 0, TAU); c.save(); c.clip();
  SCENES[id](c, u, D, s, cue);
  const vg = c.createRadialGradient(0, 0, DR * 0.55, 0, 0, DR); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,6,20,0.55)'); c.fillStyle = vg; c.fillRect(-DR, -DR, DR * 2, DR * 2);
  c.restore();
  c.beginPath(); c.arc(0, 0, DR * open, 0, TAU); c.lineWidth = 3; c.strokeStyle = 'rgba(235,201,144,0.85)'; c.shadowBlur = 18; c.shadowColor = 'rgba(235,201,144,0.6)'; c.stroke();
  c.restore();
}
