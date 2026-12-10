// Canvas helpers for the Amazon Ergo reel + carousel (seeded, so every seek draws the same pixels).
import * as THREE from 'three';

// the launch page's own grammar: black ground, white bold grotesk, one orange accent; olive + blue are the stepped tiles
export const C = { ink: '#07080b', orange: '#ff6a13', olive: '#5c6337', blue: '#5f8fe8', paper: '#f5f3ee', muted: 'rgba(235,238,245,0.72)' };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); if (draw) draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { cv, g }; return t;
}
export function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function fit(g, s, maxW, size, fmt) { let z = size; g.font = fmt.replace('{}', z); while (g.measureText(s).width > maxW && z > 14) { z -= 2; g.font = fmt.replace('{}', z); } return z; }
export function wrap(g, text, maxW) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }

// the prompt face: the article's exact prompt, typed word by word (the product's own input), a live word counter
export function drawPrompt(tex, text, n, total, tag, caret, accent = C.orange) {
  const { g, cv } = tex.userData, w = cv.width, h = cv.height, words = text.split(' ');
  g.fillStyle = '#0c0d11'; g.fillRect(0, 0, w, h);
  g.fillStyle = accent; g.fillRect(0, 0, w, 14);
  g.fillStyle = 'rgba(235,238,245,0.6)'; g.font = '700 34px JB'; g.textBaseline = 'alphabetic'; g.fillText('PROMPT', 64, 104);
  g.fillStyle = '#fff'; g.font = '600 50px JB'; const lines = wrap(g, words.slice(0, n).join(' '), w - 128); let y = 196;
  lines.forEach((l, k) => { g.fillText(l, 64, y + k * 70); });
  if (caret) { const last = lines.at(-1) || ''; g.fillStyle = accent; g.fillRect(64 + g.measureText(last).width + 8, y + Math.max(0, lines.length - 1) * 70 - 44, 24, 54); }
  // the counter
  g.fillStyle = accent; g.font = 'italic 900 150px Archivo'; g.textAlign = 'left'; g.fillText(String(n), 64, h - 92);
  const nw = g.measureText(String(n)).width; g.fillStyle = '#fff'; g.font = 'italic 900 64px Archivo'; g.fillText(n === 1 ? ' word' : ' words', 64 + nw, h - 96);
  if (tag) { g.font = '800 40px Archivo'; const tw = g.measureText(tag).width + 56; g.fillStyle = '#fff'; roundRect(g, w - tw - 64, h - 168, tw, 76, 38); g.fill(); g.fillStyle = C.ink; g.fillText(tag, w - tw - 36, h - 116); }
  g.textAlign = 'left'; tex.needsUpdate = true; void total;
}
// a highlight overlay for a page capture: dim everything but the box, an orange ring that draws itself on
export function drawSpot(tex, box, u, dim) {
  const { g, cv } = tex.userData, w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); if (!box || u <= 0) { tex.needsUpdate = true; return; }
  const pad = 18, [x, y, bw, bh] = [box[0] - pad, box[1] - pad, box[2] + pad * 2, box[3] + pad * 2];
  g.fillStyle = `rgba(7,8,11,${0.5 * dim})`; g.beginPath(); g.rect(0, 0, w, h); roundRect(g, x, y, bw, bh, 22); g.fill('evenodd');
  g.strokeStyle = C.orange; g.lineWidth = 10; g.lineCap = 'round'; const per = 2 * (bw + bh); g.setLineDash([per * u, per]); roundRect(g, x, y, bw, bh, 22); g.stroke(); g.setLineDash([]);
  tex.needsUpdate = true;
}
export function pillTex(text, bg, fg, w = 900, h = 160, font = '800 {}px Archivo') {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; roundRect(g, 0, 0, w, h, h / 2); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, text, w - 70, h * 0.5, font); g.fillText(text, w / 2, h / 2 + 3); });
}
export function textTex(lines, w, h, opts = {}) {   // lines: [[text, font, color]], top-aligned block
  return canvasTex(w, h, (g) => { g.textBaseline = 'alphabetic'; g.textAlign = opts.align || 'left'; let y = 0;
    for (const [t, f, c, gap = 1.25] of lines) { const size = +f.match(/(\d+)px/)[1]; y += size; g.font = f; g.fillStyle = c; fit(g, t, w - 20, size, f.replace(/\d+px/, '{}px')); g.fillText(t, opts.align === 'center' ? w / 2 : 10, y); y += size * (gap - 1); } });
}
// a CTA way card: the way, what it's for, and the page's own line as the receipt
export function wayTex(n, title, sub, accent, receipt) {
  return canvasTex(900, 900, (g, w, h) => {
    g.fillStyle = '#0d0e12'; g.fillRect(0, 0, w, h); g.fillStyle = accent; g.fillRect(0, 0, w, 18);
    g.fillStyle = accent; g.font = 'italic 900 150px Archivo'; g.textBaseline = 'alphabetic'; g.fillText(String(n), 56, 190);
    g.fillStyle = '#fff'; fit(g, title, w - 112, 92, 'italic 900 {}px Archivo'); g.fillText(title, 56, 330);
    g.fillStyle = 'rgba(235,238,245,0.8)'; g.font = '650 46px Archivo'; wrap(g, sub, w - 112).forEach((l, k) => g.fillText(l, 56, 420 + k * 60));
    if (receipt) { const rw = w - 112, rh = Math.min(300, receipt.height * rw / receipt.width); g.fillStyle = '#fff'; roundRect(g, 46, h - rh - 76, rw + 20, rh + 20, 14); g.fill(); g.drawImage(receipt, 56, h - rh - 66, rw, rh); }
  });
}
