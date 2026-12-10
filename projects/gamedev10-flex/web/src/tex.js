// Canvas helpers (seeded, so every seek draws the same pixels).
import * as THREE from 'three';

export const C = { ink: '#07070c', lime: '#bbdd52', glow: '#e4fd83', violet: '#7c4dff', accent: '#ff5a3c', paper: '#f4efe4' };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function canvasTex(w, h, draw, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); }
  t.userData = { cv, g }; return t;
}
export function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function fit(g, s, maxW, size, fmt) { let z = size; g.font = fmt.replace('{}', z); while (g.measureText(s).width > maxW && z > 16) { z -= 2; g.font = fmt.replace('{}', z); } return z; }

export function repoCard(c) {
  return canvasTex(1200, 380, (g, w, h) => {
    g.fillStyle = 'rgba(8,9,16,0.92)'; roundRect(g, 0, 0, w, h, 40); g.fill();
    g.strokeStyle = c.color || C.lime; g.lineWidth = 6; roundRect(g, 3, 3, w - 6, h - 6, 38); g.stroke();
    g.fillStyle = c.color || C.lime; g.font = 'italic 900 120px Archivo'; g.textBaseline = 'alphabetic'; g.fillText(String(c.n).padStart(2, '0'), 44, 150);
    g.fillStyle = '#fff'; fit(g, c.name, w - 300, 92, 'italic 900 {}px Archivo'); g.fillText(c.name, 230, 140);
    g.fillStyle = 'rgba(255,255,255,0.88)'; fit(g, c.line, w - 90, 46, '700 {}px Archivo'); g.fillText(c.line, 46, 232);
    g.fillStyle = 'rgba(200,210,235,0.75)'; fit(g, c.repo, 640, 34, '600 {}px JB'); g.fillText(c.repo, 46, 320);
    g.fillStyle = C.glow; g.font = '800 44px Archivo'; g.textAlign = 'right'; g.fillText(c.meta, w - 46, 322); g.textAlign = 'left';
    if (c.live) { g.font = '800 30px JB'; const tw = g.measureText(c.live).width + 50; g.fillStyle = '#ff3b4f'; roundRect(g, w - tw - 40, 24, tw, 52, 26); g.fill(); g.fillStyle = '#fff'; g.fillText(c.live, w - tw - 15, 60); }
  });
}
export function label(text, color, w = 1024, h = 160) {
  return canvasTex(w, h, (g) => { g.fillStyle = 'rgba(8,9,16,0.9)'; roundRect(g, 0, 0, w, h, h / 2); g.fill(); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, text, w - 80, h * 0.5, '900 {}px Archivo'); g.fillText(text, w / 2, h / 2 + 3); });
}
export function crateTex() {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(5); g.fillStyle = '#9c6a3a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${90 + r() * 40},${55 + r() * 25},${25 + r() * 15},0.5)`; g.fillRect(0, i * 43, w, 40); }
    g.strokeStyle = '#4a2e14'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
    g.beginPath(); g.moveTo(16, 16); g.lineTo(w - 16, h - 16); g.moveTo(w - 16, 16); g.lineTo(16, h - 16); g.lineWidth = 12; g.stroke();
  });
}
export function ctaBoard(logo, word) {
  return canvasTex(1080, 1500, (g, w, h) => {
    let bg = '#05040a';
    if (logo) { const c = document.createElement('canvas'); c.width = c.height = 8; const cg = c.getContext('2d'); cg.drawImage(logo, 0, 0, 8, 8); const d = cg.getImageData(0, 0, 1, 1).data; bg = `rgb(${d[0]},${d[1]},${d[2]})`; }
    g.fillStyle = bg; roundRect(g, 0, 0, w, h, 48); g.fill(); g.strokeStyle = C.lime; g.lineWidth = 10; roundRect(g, 22, 22, w - 44, h - 44, 36); g.stroke();
    if (logo) g.drawImage(logo, 250, 40, 580, 580);
    g.fillStyle = C.lime; roundRect(g, 90, 1085, w - 180, 180, 90); g.fill();
    g.fillStyle = '#05040a'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, `COMMENT "${word}"`, w - 300, 92, 'italic 900 {}px Archivo'); g.fillText(`COMMENT "${word}"`, w / 2, 1180);
    g.textBaseline = 'alphabetic'; g.fillStyle = '#ffffff'; g.font = '700 58px Fredoka'; g.fillText('saare 10 links DM mein', w / 2, 1372);
  });
}
export function buttonTex(lbl, icon, bg, fg = '#05040a') {
  return canvasTex(640, 220, (g, w, h) => { g.fillStyle = bg; roundRect(g, 6, 6, w - 12, h - 12, 104); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, `${icon} ${lbl}`, w - 110, 84, '900 {}px Archivo'); g.fillText(`${icon} ${lbl}`, w / 2, h / 2 + 4); });
}
