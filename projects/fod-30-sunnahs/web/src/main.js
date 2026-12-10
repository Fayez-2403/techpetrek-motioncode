// 24 Sunnahs, One Day (Journals of Sunnah): one canvas, every frame a pure function of t (window.seek). The world is a day dial:
// a ring with 24 places and a sun that travels round it while the sky moves from before Fajr to night. Each sunnah is one
// lit object in the middle that performs its action, then flies into its place on the ring; the finished ring is the poster.
// Captions are the narrator's words as spoken; under them, the verbatim sunnah.com line and its reference.
import {ICONS, GOLD, CREAM} from './icons.js';
import {vignette, ACTED} from './scenes.js';

const q = new URLSearchParams(location.search);
// the variant: ?v=en_m | en_nm | ur_m | ur_nm (language x with or without the nasheed)
const V = q.get('v') || 'en_m', [LANG, MUS] = V.split('_'), UR = LANG === 'ur';
// where an object's action is cued to a word, the Urdu line puts that word at another index
const CUE_UR = {shoes: {4: 5}, smile: {6: 6}, salam: {5: 8}, speech: {4: 4}, flame: {3: 1}, cloud: {4: 5}, tasbih: {4: 2}, salawat: {7: 14}};
const W = +(q.get('w') || 1080), H = +(q.get('h') || 1920), K = W / 1080;
const cv = document.querySelector('canvas'); cv.width = W; cv.height = H;
const c = cv.getContext('2d');
const cl = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, x) => a + (b - a) * x;
const out5 = (x) => 1 - Math.pow(1 - cl(x), 5), out3 = (x) => 1 - Math.pow(1 - cl(x), 3), in3 = (x) => cl(x) ** 3;
const io3 = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const TAU = Math.PI * 2;

const CX = 540, CY = 900, R = 372, TRACK = R + 50, HERO = 1.85, MINI = 0.33;
// the pose each object keeps once it sits in its place (its most readable moment, not always its last)
const POSE = {speech: 0.8, shoes: 1.0, drop: 0.3, salam: 3.0, wudu: 1.4};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, x) => a.map((v, i) => Math.round(v + (b[i] - v) * x));
const rgb = (a, al = 1) => `rgba(${a[0]},${a[1]},${a[2]},${al})`;
// the sky through the day, keyed by day position p (0 = the first sunnah, 24 = the last place on the ring)
const SKY = [
  [-3, '#03050e', '#090f26', '#20264e', 0.0, 1.0],
  [0, '#0a1331', '#2c2a52', '#d48a5c', 0.55, 0.75],
  [4.5, '#12285a', '#45588a', '#f0b878', 0.5, 0.35],
  [7, '#18376a', '#55739f', '#f6dca6', 0.35, 0.12],
  [12, '#1a3a6e', '#6182ae', '#fff0c8', 0.32, 0.08],
  [16, '#192f60', '#5b6892', '#f2c27a', 0.42, 0.18],
  [17.6, '#1a1a46', '#7a4250', '#ec8a4c', 0.62, 0.45],
  [18.8, '#070b20', '#141a3c', '#3a3c78', 0.3, 0.95],
  [30, '#03050e', '#0a1028', '#26306a', 0.22, 1.0],
].map(([p, a, b, g, ga, st]) => ({p, a: hex(a), b: hex(b), g: hex(g), ga, st}));
function sky(p) {
  let i = 0; while (i < SKY.length - 2 && SKY[i + 1].p < p) i++;
  const A = SKY[i], B = SKY[i + 1], x = io3((p - A.p) / (B.p - A.p));
  return {a: mix(A.a, B.a, x), b: mix(A.b, B.b, x), g: mix(A.g, B.g, x), ga: lerp(A.ga, B.ga, x), st: lerp(A.st, B.st, x)};
}

let TL, S, LINE = {}, stars = [], motes = [], LOGO;
let ROT = 0;                                               // the finished dial turns slowly after the closing line
const beadA = (k) => -Math.PI / 2 + k * TAU / 24 + ROT;
const bead = (k, r = R) => [CX + Math.cos(beadA(k)) * r, CY + Math.sin(beadA(k)) * r];

function drawSky(t, p) {
  const s = sky(p);
  const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, rgb(s.a)); g.addColorStop(1, rgb(s.b));
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  const rg = c.createRadialGradient(540, 2100, 100, 540, 2100, 1350); rg.addColorStop(0, rgb(s.g, s.ga)); rg.addColorStop(1, rgb(s.g, 0));
  c.fillStyle = rg; c.fillRect(0, 0, 1080, 1920);
  for (const st of stars) {
    const a = s.st * st.a * (0.55 + 0.45 * Math.sin(t * st.w + st.ph));
    if (a < 0.02) continue;
    c.globalAlpha = a; c.fillStyle = CREAM; c.beginPath(); c.arc(st.x, st.y + Math.sin(t * 0.05 + st.ph) * 3, st.r, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  for (const m of motes) {                                   // slow gold dust drifting up through the frame
    const y = ((m.y - t * m.v) % 1920 + 1920) % 1920, x = m.x + Math.sin(t * 0.4 + m.ph) * 18;
    c.globalAlpha = 0.18 + 0.22 * Math.sin(t * 0.9 + m.ph) ** 2; c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, m.r, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  return s;
}

function icon(name, x, y, sc, u, cue = () => null, alpha = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha = alpha; c._s = sc * K;
  ICONS[name](c, u, cue); c.restore(); c._s = 1;
}

function ring(t, p, collected, drawn = 1, pulse = null) {
  c.save();
  c.beginPath(); c.arc(CX, CY, R, -Math.PI / 2, -Math.PI / 2 + TAU * drawn); c.strokeStyle = 'rgba(235,201,144,0.32)'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.arc(CX, CY, TRACK, -Math.PI / 2, -Math.PI / 2 + TAU * drawn); c.strokeStyle = 'rgba(235,201,144,0.12)'; c.lineWidth = 1.5; c.stroke();
  for (let k = 0; k < 24; k++) {
    if (k / 24 > drawn) break;
    const [x, y] = bead(k);
    if (collected[k] === undefined) {
      const lit = pulse ? pulse(k) : 0;
      c.beginPath(); c.arc(x, y, 4.5 + 3 * lit, 0, TAU); c.fillStyle = `rgba(235,201,144,${0.35 + 0.65 * lit})`;
      if (lit) { c.shadowBlur = 16 * K * lit; c.shadowColor = GOLD; } c.fill(); c.shadowBlur = 0;
    }
  }
  // the day so far: a gold arc on the outer track up to the sun
  if (p > -2.5) {
    const a0 = -Math.PI / 2 - TAU / 48, a1 = beadA(Math.max(-0.5, p));
    if (p > -0.5) { c.beginPath(); c.arc(CX, CY, TRACK, a0, a1); c.strokeStyle = 'rgba(235,201,144,0.55)'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); }
    const sx = CX + Math.cos(a1) * TRACK, sy = CY + Math.sin(a1) * TRACK, night = cl((p - 17.8) / 0.8), rise = cl((p + 2.5) / 1.2);
    c.globalAlpha = rise;
    if (night < 1) { c.globalAlpha = rise * (1 - night); c.beginPath(); c.arc(sx, sy, 13, 0, TAU); const g = c.createRadialGradient(sx, sy, 2, sx, sy, 13); g.addColorStop(0, '#fff6d8'); g.addColorStop(1, '#f0b860');
      c.fillStyle = g; c.shadowBlur = 28 * K; c.shadowColor = 'rgba(255,210,130,0.95)'; c.fill(); c.shadowBlur = 0; }
    if (night > 0) { c.globalAlpha = rise * night; c.beginPath(); c.arc(sx, sy, 12, 0, TAU); c.arc(sx + 5, sy - 3, 10.5, 0, TAU, true); c.fillStyle = CREAM; c.shadowBlur = 20 * K; c.shadowColor = 'rgba(255,246,228,0.8)'; c.fill('evenodd'); c.shadowBlur = 0; }
    c.globalAlpha = 1;
  }
  c.restore();
}

// ---- type ---------------------------------------------------------------------------------------------------------
const F = {sans: (px, w = 600) => `${w} ${px}px FSans`, ser: (px) => `500 ${px}px FSerif`, ita: (px) => `italic 500 ${px}px FItalic`, ar: (px) => `${px}px FAr`, ur: (px) => `${px}px FUr, FAr`};
function layoutWords(words, accent, maxW, px) {
  const isAcc = (w) => accent.some((a) => w.replace(/[.,:;!?]/g, '') === a);
  const toks = words.map((w) => ({...w, acc: isAcc(w.w)}));
  toks.forEach((tk) => { c.font = tk.acc ? F.ita(px * 1.16) : F.sans(px); tk.wd = c.measureText(tk.w).width; });
  c.font = F.sans(px); const sp = c.measureText(' ').width;
  const lines = [[]]; let lw = 0;
  for (const tk of toks) { if (lw + tk.wd > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(tk); lw += tk.wd + sp; }
  return {lines, sp};
}
function caption(line, t, y0, accent = [], px = 58, alphaAll = 1, lh = 1.3) {
  const {lines, sp} = layoutWords(line.words, accent, 900, px);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  lines.forEach((ln, i) => {
    const tot = ln.reduce((s, tk) => s + tk.wd, 0) + sp * (ln.length - 1); let x = 540 - tot / 2; const y = y0 + i * px * lh;
    for (const tk of ln) {
      const a = cl((t - tk.s + 0.06) / 0.14), dy = 12 * (1 - out3((t - tk.s + 0.06) / 0.3));
      c.globalAlpha = alphaAll * (0.2 + 0.8 * a); c.font = tk.acc ? F.ita(px * 1.16) : F.sans(px); c.fillStyle = tk.acc ? GOLD : CREAM;
      if (tk.acc && a > 0) { c.shadowBlur = 18 * K * a; c.shadowColor = 'rgba(235,201,144,0.5)'; }
      c.fillText(tk.w, x, y + dy * (a > 0 ? 1 : 0)); c.shadowBlur = 0; x += tk.wd + sp;
    }
  });
  c.globalAlpha = 1;
  return lines.length;
}
// Urdu: Nastaliq, laid out right to left, each word lit as it is spoken
const stripUr = (w) => w.replace(/[۔،:!؟,.]/g, '');
function captionUr(line, t, y0, accent = [], px = 52, alphaAll = 1, lh = 1.72) {
  const toks = line.words.map((w) => ({...w, acc: accent.includes(stripUr(w.w))}));
  c.font = F.ur(px); c.direction = 'rtl'; toks.forEach((tk) => { tk.wd = c.measureText(tk.w).width; }); const sp = c.measureText(' ').width * 1.2;
  const lines = [[]]; let lw = 0;
  for (const tk of toks) { if (lw + tk.wd > 900 && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(tk); lw += tk.wd + sp; }
  c.textBaseline = 'alphabetic'; c.textAlign = 'right';
  lines.forEach((ln, i) => {
    const tot = ln.reduce((s, tk) => s + tk.wd, 0) + sp * (ln.length - 1); let x = 540 + tot / 2; const y = y0 + i * px * lh;
    for (const tk of ln) {
      const a = cl((t - tk.s + 0.06) / 0.14), dy = 12 * (1 - out3((t - tk.s + 0.06) / 0.3));
      c.globalAlpha = alphaAll * (0.2 + 0.8 * a); c.fillStyle = tk.acc ? GOLD : CREAM;
      if (tk.acc && a > 0) { c.shadowBlur = 18 * K * a; c.shadowColor = 'rgba(235,201,144,0.5)'; }
      c.fillText(tk.w, x, y + dy * (a > 0 ? 1 : 0)); c.shadowBlur = 0; x -= tk.wd + sp;
    }
  });
  c.globalAlpha = 1; c.direction = 'ltr'; c.textAlign = 'left';
  return lines.length;
}
function wrap(txt, font, maxW) {
  c.font = font; const ws = txt.split(' '); const out = [''];
  for (const w of ws) { const tryL = out.at(-1) ? out.at(-1) + ' ' + w : w; if (c.measureText(tryL).width > maxW && out.at(-1)) out.push(w); else out[out.length - 1] = tryL; }
  return out;
}
function centred(txt, font, y, col, a = 1, glowA = 0, rtl = false) {
  c.font = font; c.textAlign = 'center'; c.fillStyle = col; c.globalAlpha = a; c.direction = rtl ? 'rtl' : 'ltr';
  if (glowA) { c.shadowBlur = 26 * K * glowA; c.shadowColor = 'rgba(235,201,144,0.6)'; }
  c.fillText(txt, 540, y); c.shadowBlur = 0; c.globalAlpha = 1; c.textAlign = 'left'; c.direction = 'ltr';
}
function source(e, t, a0, a1) {
  const a = cl((t - a0) / 0.35) * (1 - cl((t - (a1 - 0.32)) / 0.28)), dy = 10 * (1 - out3((t - a0) / 0.45));
  if (a <= 0) return;
  // the Arabic exactly as on the sunnah.com page (cut by word index, never retyped), then the page's English (English
  // version only), then the reference
  c.direction = 'rtl'; const al = wrap(e.ar, F.ar(46), 900); c.direction = 'ltr';
  al.forEach((l, i) => centred(l, F.ar(46), 1384 + i * 68 + dy, '#f6e6c4', 0.95 * a, 0.25, true));
  let y = 1384 + (al.length - 1) * 68;
  if (!UR) { const ql = wrap(e.quote, F.ita(34), 900); ql.forEach((l, i) => centred(l, F.ita(34), y + 64 + i * 43 + dy, CREAM, 0.78 * a)); y += 64 + (ql.length - 1) * 43; }
  centred(e.ref, F.sans(26, 600), y + 44 + dy, GOLD, 0.92 * a);
}

// ---- the frame ----------------------------------------------------------------------------------------------------
function frame(t) {
  c.setTransform(K, 0, 0, K, 0, 0);
  const B = TL.beats, sl = TL.slots;
  let k = -1; for (let i = sl.length - 1; i >= 0; i--) if (t >= sl[i].in) { k = i; break; }
  // the sun walks from place k-1 to place k as sunnah k arrives; before the first it rises from below the dial
  const p = k < 0 ? lerp(-3, -1, io3((t - B.day) / (sl[0].in - B.day))) : k - 1 + io3((t - sl[k].in) / 0.7) + (t >= B.salawat ? 0.6 * io3((t - B.salawat) / 2) : 0);
  const s = drawSky(t, p);
  const ET = LINE.end.start; ROT = t > ET ? 0.07 * (t - ET) * cl((t - ET) / 1.5) : 0;

  // which places are filled: slot j is collected once its hero has flown in (at its out time)
  const coll = {}; for (let j = 0; j < 24; j++) if (t >= sl[j].out) coll[j] = true;
  const ringIn = 0.3 + 0.7 * out3(t / 2.6);
  const chase = (j) => { const tt = t - (B.day + 0.15) - j * 0.045; return tt > 0 ? Math.exp(-tt * 2.6) * cl(tt / 0.05) : 0; };
  ring(t, p, coll, ringIn, chase);

  // minis in their places (a soft breath; a wave of light on the salawat; the pick at the end)
  const TN = LINE.end.words[UR ? 10 : 9].s;                           // "tonight": one last sweep of light round all 24 places
  const wave = (j) => { const w1 = (tt) => (tt > 0 ? Math.exp(-tt * 1.8) * cl(tt / 0.1) : 0);
    return Math.min(1, w1(t - B.salawat - 0.4 - j * 0.11) + 1.4 * w1(t - TN - j * 0.042)); };
  const EW = UR ? {pick: 6, start: 9, tonight: 10} : {pick: 5, start: 8, tonight: 9};
  const pickJ = 21, pick = cl((t - LINE.end.words[EW.pick].s) / 0.01);
  for (let j = 0; j < 24; j++) if (coll[j]) {
    const [x, y] = bead(j), w = wave(j), pk = j === pickJ ? pick : 0;
    if (w > 0.02 || pk) { c.save(); c.beginPath(); c.arc(x, y, 40 + 8 * w, 0, TAU); c.fillStyle = `rgba(235,201,144,${0.14 * w + 0.16 * pk})`; c.shadowBlur = 30 * K * Math.max(w, pk); c.shadowColor = GOLD; c.fill(); c.restore(); }
    if (pk) { c.beginPath(); c.arc(x, y, 46, 0, TAU); c.strokeStyle = GOLD; c.lineWidth = 3; c.globalAlpha = pk; c.stroke(); c.globalAlpha = 1; }
    icon(S[j].icon, x, y, MINI * (1 + 0.18 * w + 0.15 * pk), POSE[S[j].icon] ?? 99, () => null, 1);
  }

  // ---- hook: the 24, the sung line, the narrator's hook --------------------------------------------------------
  if (t < sl[0].in + 0.2) {
    const out = in3((t - (B.day + 0.35)) / 0.55), sc = (1.06 - 0.06 * out3(t / 3)) * (1 - 0.75 * out);
    c.save(); c.translate(CX, CY); c.scale(sc, sc); c.globalAlpha = 1 - out;
    c.font = F.ser(330); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const g = c.createLinearGradient(0, -200, 0, 60); g.addColorStop(0, '#fcebc0'); g.addColorStop(1, '#c9974e');
    c.fillStyle = g; c.shadowBlur = 40 * K; c.shadowColor = 'rgba(235,201,144,0.45)'; c.fillText('24', 0, 40); c.shadowBlur = 0;
    const hk = LINE.hook, pw = UR ? hk.words[2] : hk.words.find((w) => w.w.startsWith('Prophet'));
    const pa = cl((t - pw.s) / 0.3);
    if (UR) {
      c.direction = 'rtl'; c.font = F.ur(70); c.fillStyle = CREAM; c.fillText('ایک دن کی سنتیں', 0, 160);
      c.font = F.ur(38); c.globalAlpha = (1 - out) * pa; c.fillStyle = GOLD; c.fillText('نبی کریم صلی اللہ علیہ وسلم', 0, 250); c.direction = 'ltr';
    } else {
      c.font = F.ita(84); c.fillStyle = CREAM; c.fillText('sunnahs, one day', 0, 140);
      c.font = F.sans(34, 500); c.globalAlpha = (1 - out) * pa; c.fillStyle = GOLD; c.fillText('of the Prophet ﷺ', 0, 205);
    }
    c.restore();
  }
  // the sung opening line, as a lyric
  const lyric = (a0, a1) => {
    if (MUS !== 'm') return;                                 // the version without music has no song, so no lyric
    const a = cl((t - a0) / 0.35) * (1 - cl((t - a1) / 0.35));
    if (a <= 0) return;
    centred('صلى الله على محمد', F.ar(76), 330, GOLD, a, 0.8);
    if (UR) centred('ترجمہ: اللہ محمد پر رحمتیں نازل فرمائے', F.ur(30), 404, CREAM, 0.6 * a, 0, true);
    else centred('sung: may Allah send blessings upon Muhammad', F.sans(26, 500), 392, CREAM, 0.6 * a);
  };
  lyric(0.0, B.hook - 0.25);

  // ---- captions: the narrator's line for whatever is on ---------------------------------------------------------
  for (const ln of TL.lines) {
    const nxt = TL.lines[TL.lines.indexOf(ln) + 1];
    const end = ln.id === 's24' && !B.sal ? B.salawat : nxt ? nxt.start - 0.3 : TL.duration + 1;   // gone before the next line starts
    const a0 = ln.start - 0.26;
    if (t < a0 || t > end) continue;
    const e = S.find((x) => x.id === ln.id);
    const fade = cl((t - a0) / 0.25) * (1 - cl((t - (end - 0.22)) / 0.22));
    if (UR) captionUr(ln, t, 300, e ? e.accent_ur : ln.id === 'hook' ? ['چوبیس'] : ln.id === 'end' ? ['آج', 'رات'] : [], 52, fade);
    else caption(ln, t, 300, e ? e.accent : ln.id === 'hook' ? ['Twenty-four'] : ln.id === 'end' ? ['tonight'] : [], 58, fade);
  }

  // ---- the hero objects ------------------------------------------------------------------------------------------
  for (let j = 0; j < 24; j++) {
    const a = sl[j].in, b = sl[j].out;
    if (t < a || t >= b) continue;
    const ln = LINE[S[j].id], u = t - a;
    const cm = UR && CUE_UR[S[j].icon];
    const cue = (i) => { const ii = cm && cm[i] !== undefined ? cm[i] : i; return ln.words[ii] ? ln.words[ii].s - a : null; };
    const ent = out5(u / 0.45), ex = in3((t - (b - 0.36)) / 0.36);
    const [bx, by] = bead(j);
    let x = lerp(CX, bx, ex), y = lerp(CY, by, ex), sc = lerp(HERO * (1.28 - 0.28 * ent), MINI, ex), ia = cl(u / 0.16);
    if (ACTED.has(S[j].id)) {
      // the acted scene opens in the middle of the dial, plays, and closes into its object, which then flies to its place
      const open = out5(u / 0.5), shut = in3((t - (b - 0.62)) / 0.3), D = b - a - 0.5;
      if (shut < 1) {
        const night = cl((p - 17.6) / 1.2), high = p < 12 ? cl(p / 9) : cl((17.6 - p) / 5.6);
        c.save(); c.translate(CX, CY); const vs = (1.05 - 0.05 * open) * (1 - 0.72 * shut); c.scale(vs, vs);
        vignette(c, S[j].id, u, D, {...s, night, high}, cue, lerp(0.2, 1, open), 1 - shut); c.restore();
      }
      const pop = out5((t - (b - 0.62)) / 0.4);
      ia = cl((t - (b - 0.6)) / 0.12); sc = lerp(HERO * 0.62 * (1.35 - 0.35 * pop), MINI, ex);
      if (ia > 0) icon(S[j].icon, x, y, sc, POSE[S[j].icon] ?? 99, () => null, ia);
      source(S[j], t, a + 0.42, b);
      continue;
    }
    // a pool of light under the hero
    c.save(); const rg = c.createRadialGradient(x, y, 10, x, y, 300 * (1 - ex) + 40); rg.addColorStop(0, `rgba(235,201,144,${0.16 * (1 - ex)})`); rg.addColorStop(1, 'rgba(235,201,144,0)');
    c.fillStyle = rg; c.fillRect(x - 340, y - 340, 680, 680); c.restore();
    icon(S[j].icon, x, y, sc, u, cue, ia);
    source(S[j], t, a + 0.42, b);
  }

  // ---- the salawat: the finished dial, the glyph in the middle, the lyric ------------------------------------------
  if (t >= B.salawat - 0.1) {
    const a = out5((t - B.salawat) / 0.6), gone = in3((t - (B.end - 0.1)) / 0.4);
    if (gone < 1) {
      c.save(); c.translate(CX, CY); const sc = (1.3 - 0.3 * a) * (1 - 0.4 * gone); c.scale(sc, sc); c.globalAlpha = a * (1 - gone);
      c.font = F.ar(280); c.textAlign = 'center'; c.textBaseline = 'middle';
      const g = c.createLinearGradient(0, -140, 0, 140); g.addColorStop(0, '#fcebc0'); g.addColorStop(1, '#c9974e');
      c.fillStyle = g; c.shadowBlur = 50 * K; c.shadowColor = 'rgba(235,201,144,0.6)'; c.fillText('ﷺ', 0, 20); c.restore();
    }
    lyric(B.salawat + 0.1, B.end - 0.3);
  }
  // ---- the close: pick one, start tonight; then the name and the sources -----------------------------------------
  const E = LINE.end;
  if (t >= E.start - 0.1) {
    const w = (i) => E.words[i].s;
    const p1 = out5((t - w(EW.pick)) / 0.5), p2 = out5((t - w(EW.start)) / 0.5);
    c.save(); c.translate(CX, CY - 30); c.globalAlpha = p1; c.scale(1.25 - 0.25 * p1, 1.25 - 0.25 * p1); c.direction = UR ? 'rtl' : 'ltr';
    c.font = UR ? F.ur(104) : F.ita(118); c.textAlign = 'center'; c.fillStyle = GOLD; c.shadowBlur = 30 * K; c.shadowColor = 'rgba(235,201,144,0.5)'; c.fillText(UR ? 'ایک چنیں۔' : 'Pick one.', 0, 0); c.restore();
    c.save(); c.translate(CX, CY + (UR ? 100 : 70)); c.globalAlpha = p2; c.font = UR ? F.ur(50) : F.sans(52, 600); c.textAlign = 'center'; c.direction = UR ? 'rtl' : 'ltr'; c.fillStyle = CREAM; c.fillText(UR ? 'آج رات سے شروع کریں۔' : 'Start tonight.', 0, 12 * (1 - p2)); c.restore();
    const br = out3((t - (B.tail - 0.4)) / 0.6);
    if (br > 0) {
      // the brand: the Journals of Sunnah mark, the name, the handle; then the sources
      const ly = 1394 + 10 * (1 - br); c.save(); c.globalAlpha = br; c.beginPath(); c.arc(540, ly, 46, 0, TAU); c.save(); c.clip();
      c.drawImage(LOGO, 494, ly - 46, 92, 92); c.restore(); c.lineWidth = 2; c.strokeStyle = 'rgba(213,183,125,0.8)'; c.stroke(); c.restore();
      centred('Journals of Sunnah', F.ser(50), 1482 + 10 * (1 - br), CREAM, br);
      centred('@journals_of_sunnah', F.sans(25, 600), 1517 + 10 * (1 - br), GOLD, 0.9 * br);
      centred('All 24 from sunnah.com: the Arabic and references on screen. The order through the day is ours.', F.sans(22, 500), 1556 + 10 * (1 - br), CREAM, 0.62 * br);
      if (UR) centred('Urdu narration: our translation of the Arabic.', F.sans(22, 500), 1584 + 10 * (1 - br), CREAM, 0.62 * br);
    }
  }

  // vignette
  const vg = c.createRadialGradient(540, 900, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,8,0.55)');
  c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
}

window.seek = (t) => { frame(t); return true; };
(async () => {
  try {
    const fonts = [['FSans', 'fonts/sans.ttf', {}], ['FSerif', 'fonts/serif.ttf', {}], ['FItalic', 'fonts/italic.ttf', {style: 'italic'}], ['FAr', 'fonts/Amiri-Bold.ttf', {}], ['FUr', 'fonts/NotoNastaliqUrdu.ttf', {}]];
    for (const [n, u, d] of fonts) { const f = new FontFace(n, `url(${u})`, d); await f.load(); document.fonts.add(f); }
    LOGO = new Image(); LOGO.src = 'brand/journals-of-sunnah.svg'; await LOGO.decode();
    TL = await (await fetch(`timeline_${V}.json`)).json(); S = await (await fetch('sunnahs.json')).json();
    TL.lines.forEach((l) => { LINE[l.id] = l; });
    const r = rng(2427);
    stars = Array.from({length: 190}, () => ({x: r() * 1080, y: r() * 1500, r: 0.6 + r() * 1.8, a: 0.35 + r() * 0.65, w: 0.6 + r() * 2.2, ph: r() * TAU}));
    motes = Array.from({length: 34}, () => ({x: r() * 1080, y: r() * 1920, r: 1 + r() * 2.2, v: 8 + r() * 18, ph: r() * TAU}));
    window.EVENTS = {slots: TL.slots, beats: TL.beats};
    frame(+(q.get('t') || 0));
    window.studioReady = true;
  } catch (e) { window.studioError = String(e && e.stack || e); }
})();
