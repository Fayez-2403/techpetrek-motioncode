// The end: a hard cut to a dark chalkboard (the reference's list card, in our own grammar). The list chalks itself in on
// "Links chahiye?", the keyword on "Comment karo chalk", the handle on "follow"; the chalk then rolls onto the tray.
import * as THREE from 'three';
import { PAL, mkCanvas, grainCanvas } from './chalk.js';
import { clamp, lin, mix, eOut, eIO, rng } from './util.js';

export function buildEndCard({ W, H, B, repos, logo, cut }) {
  const s = W / 1080, cv = mkCanvas(W, H), g = cv.getContext('2d'), ink = mkCanvas(W, H), k = ink.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, W, H, 0, -1, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); quad.position.set(W / 2, H / 2, 0); scene.add(quad);
  const pat = k.createPattern(grainCanvas(), 'repeat');
  // the slate: dark green-black with old erased chalk clouds, in a wooden frame
  const bg = mkCanvas(W, H), b = bg.getContext('2d'), R = rng(91);
  b.fillStyle = '#1d2521'; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H, r = (80 + R() * 320) * s, gr = b.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(210,220,212,${0.025 + R() * 0.04})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = gr; b.fillRect(x - r, y - r, 2 * r, 2 * r); }
  b.strokeStyle = 'rgba(220,226,220,0.05)'; b.lineWidth = 26 * s; for (let i = 0; i < 9; i++) { b.beginPath(); const y = R() * H; b.moveTo(-50, y); b.bezierCurveTo(W * 0.3, y + (R() - 0.5) * 300 * s, W * 0.7, y + (R() - 0.5) * 300 * s, W + 50, y + (R() - 0.5) * 200 * s); b.stroke(); }
  const fw = 30 * s; b.fillStyle = '#7a5232'; b.fillRect(0, 0, W, fw); b.fillRect(0, H - fw * 2.2, W, fw * 2.2); b.fillRect(0, 0, fw, H); b.fillRect(W - fw, 0, fw, H);
  b.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 160; i++) b.fillRect(R() * W, H - fw * 2.2 + R() * fw * 2.2, (20 + R() * 120) * s, 2 * s);
  b.fillStyle = '#5c3d24'; b.fillRect(fw, H - fw * 2.2 - 10 * s, W - 2 * fw, 14 * s);            // the tray
  const X = (x) => x * s, Y = (y) => y * s;
  const text = (str, x, y, size, font, color, u, align = 'left', a = 1) => { if (u <= 0) return [x, y]; k.font = font.replace('{}', (size * s).toFixed(1)); const tw = k.measureText(str).width, x0 = align === 'right' ? X(x) - tw : X(x);
    k.save(); k.beginPath(); k.rect(x0 - 10 * s, Y(y) - size * s * 1.2, (tw + 20 * s) * u, size * s * 1.6); k.clip(); k.globalAlpha = a; k.fillStyle = color; k.shadowColor = color; k.shadowBlur = size * s * 0.05; k.fillText(str, x0, Y(y)); k.restore(); k.globalAlpha = 1;
    return [(x0 + tw * u) / s, y]; };
  const rows = repos.map((r, i) => ({ r, t0: B.cta + 0.02 + i * 0.065 }));
  const writes = [];
  function draw(t) {
    k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, H); writes.length = 0;
    const tU = eIO(lin(t, cut - 0.12, cut + 0.28)); writes.push([tU, text('15 repos', 92, 420, 118, '800 {}px Archivo', PAL.white, tU)]);
    k.strokeStyle = PAL.yellow; k.lineWidth = 9 * s; k.lineCap = 'round'; const uL = lin(t, cut + 0.22, cut + 0.4); if (uL > 0) { k.beginPath(); k.moveTo(X(96), Y(448)); k.lineTo(X(96 + 500 * uL), Y(444)); k.stroke(); }
    const sU = lin(t, cut + 0.3, cut + 0.55); writes.push([sU, text('★ on GitHub, 8 Dec 2026', 98, 504, 38, '700 {}px Kalam', PAL.white, sU, 'left', 0.78)]);
    rows.forEach(({ r, t0 }, i) => { const u = lin(t, t0, t0 + 0.16), y = 574 + i * 50; if (u <= 0) return;
      text(String(r.n).padStart(2, '0'), 96, y, 34, '800 {}px Archivo', PAL.yellow, Math.min(1, u * 3));
      const e = text(r.name, 166, y, 40, '800 {}px Archivo', PAL[r.color] || PAL.white, u); writes.push([u, e]);
      text('★ ' + r.starsText, 984, y, 33, '700 {}px Archivo', PAL.mint, lin(t, t0 + 0.08, t0 + 0.2), 'right', 0.9); });
    const cU = lin(t, B.comment - 0.05, B.comment + 0.3), kU = lin(t, B.chalk - 0.05, B.chalk + 0.28);
    writes.push([cU, text('comment', 112, 1392, 60, '700 {}px Kalam', PAL.white, cU)]); writes.push([kU, text('CHALK', 410, 1400, 100, '900 {}px Archivo', PAL.yellow, kU)]);
    const bx = lin(t, B.chalk + 0.2, B.chalk + 0.5); if (bx > 0) { k.strokeStyle = PAL.pink; k.lineWidth = 7 * s; k.beginPath(); const x0 = X(392), y0 = Y(1300), w = X(380), h = Y(128); const per = 2 * (w + h), L = per * bx;
      const pts = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0]]; let acc = 0; k.moveTo(x0, y0); for (let i = 1; i < 5; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= L) { const f = (L - acc) / d; k.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); break; } k.lineTo(pts[i][0], pts[i][1]); acc += d; } k.stroke(); }
    const fU = lin(t, B.follow - 0.05, B.follow + 0.42); writes.push([fU, text('follow @techpetrek', 214, 1512, 48, '800 {}px Archivo', PAL.white, fU)]);
    k.shadowBlur = 0; k.globalCompositeOperation = 'destination-in'; k.fillStyle = pat; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over';
    g.drawImage(bg, 0, 0); g.drawImage(ink, 0, 0);
    const lU = eOut(lin(t, B.follow - 0.15, B.follow + 0.2)); if (lU > 0) { g.save(); g.globalAlpha = lU; g.beginPath(); g.arc(X(150), Y(1496), X(46), 0, 7); g.clip(); g.drawImage(logo, X(104), Y(1450), X(92), X(92)); g.restore(); g.globalAlpha = 1; }
    // the chalk: at the newest writing head, then it rolls onto the tray
    let head = null; for (const [u, e] of writes) if (u > 0 && u < 1) head = e; if (!head) { const done = writes.filter(([u]) => u >= 1); head = done.length ? done[done.length - 1][1] : [92, 420]; }
    const rest = eIO(lin(t, B.cta_end + 0.02, B.cta_end + 0.4)), tray = [700, (H / s) - 30 * 2.2 - 24];
    const cx = mix(head[0] + 14, tray[0], rest), cy = mix(head[1] - 10, tray[1], rest) - Math.sin(Math.PI * rest) * 60, ang = mix(-0.9, 0.02, rest);
    g.save(); g.translate(X(cx), Y(cy)); g.rotate(ang); const L = X(150), r = X(17); const gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#e9e6de'); gr.addColorStop(1, '#bdb8ad');
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(4 * s, r * 0.9, L, r * 0.6); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -r * 0.7); g.lineTo(X(14), -r); g.lineTo(L, -r); g.lineTo(L, r); g.lineTo(X(14), r); g.lineTo(0, r * 0.7); g.closePath(); g.fill(); g.restore();
    // a breath of chalk dust under the head, settling
    const Rd = rng(5); for (let i = 0; i < 18; i++) { const t0 = cut + Rd() * (B.follow + 0.45 - cut), age = t - t0; if (age < 0 || age > 1.2) { Rd(); Rd(); continue; } const x = X(cx + (Rd() - 0.5) * 60), y = Y(cy + 10 + age * 70 * (0.5 + Rd())); g.fillStyle = `rgba(240,238,230,${0.25 * (1 - age / 1.2)})`; g.beginPath(); g.arc(x, y, X(3 + 3 * (1 - age)), 0, 7); g.fill(); }
    tex.needsUpdate = true;
  }
  return { scene, camera, draw };
}
