// Seeded canvas textures for the Hadith Chronicles set (every seek draws the same pixels).
import * as THREE from 'three';

export const BR = { emerald: '#0B2925', gold: '#D5B77D', ivory: '#F4EBDD', charcoal: '#101513' };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function tex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
function speckle(g, w, h, r, n, cols, smin, smax, a) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = a * (0.4 + r() * 0.6); const s = smin + r() * (smax - smin); g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.8), r() * 3, 0, 6.29); g.fill(); } g.globalAlpha = 1; }
// mud plaster: warm earth, hand-smoothed blotches, fine cracks, straw flecks
export function mud(seed = 1, base = '#9b7a55', rep = [2, 2]) {
  return tex(512, 512, (g, w, h) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 260, ['#8a6a48', '#a8875f', '#7d6042', '#b09068'], 10, 60, 0.35);
    speckle(g, w, h, r, 1800, ['#6f5439', '#c2a37a', '#5e4630'], 0.6, 2.2, 0.5);
    g.strokeStyle = 'rgba(70,50,32,0.35)'; g.lineWidth = 1.2; for (let i = 0; i < 26; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(214,190,130,0.35)'; g.lineWidth = 1; for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, l = 4 + r() * 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }, rep);
}
export function earth(seed = 3) {
  return tex(512, 512, (g, w, h) => { const r = rng(seed); g.fillStyle = '#6e5841'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 300, ['#5f4b37', '#7b6449', '#665039'], 14, 70, 0.4); speckle(g, w, h, r, 3000, ['#4d3c2b', '#8d755a', '#a08868'], 0.5, 1.8, 0.55); }, [4, 4]);
}
export function sand(seed = 5) {
  return tex(512, 512, (g, w, h) => { const r = rng(seed); g.fillStyle = '#a88c66'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 260, ['#9a7f5b', '#b6996f', '#8e7553'], 20, 90, 0.35); speckle(g, w, h, r, 4000, ['#7e6748', '#c8ad84'], 0.5, 1.5, 0.5); }, [30, 30]);
}
export function burlap(seed = 7, base = '#b39a6e') {
  return tex(256, 256, (g, w, h) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g.fillStyle = `rgba(60,44,24,${0.18 + r() * 0.12})`; g.fillRect(0, y, w, 1.5); }
    for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(60,44,24,${0.14 + r() * 0.12})`; g.fillRect(x, 0, 1.5, h); }
    speckle(g, w, h, r, 90, ['#8c7650', '#c9b085', '#7a6545'], 6, 26, 0.3); }, [3, 3]);
}
export function planks(seed = 9) {
  return tex(512, 512, (g, w, h) => { const r = rng(seed); const n = 6, pw = w / n;
    for (let i = 0; i < n; i++) { const c = 70 + r() * 25; g.fillStyle = `rgb(${c + 30},${c + 8},${c - 18})`; g.fillRect(i * pw, 0, pw, h);
      for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(40,24,12,${0.15 + r() * 0.25})`; g.lineWidth = 0.6 + r() * 1.4; const x = i * pw + r() * pw; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 12, h * 0.3, x + (r() - 0.5) * 12, h * 0.7, x + (r() - 0.5) * 8, h); g.stroke(); }
      g.fillStyle = 'rgba(20,12,6,0.7)'; g.fillRect(i * pw, 0, 3, h); }
    g.fillStyle = 'rgba(30,22,14,0.85)'; for (const y of [0.18, 0.82]) g.fillRect(0, y * h - 10, w, 20);
    g.fillStyle = '#2b2118'; for (const y of [0.18, 0.82]) for (let i = 0; i < n; i++) { g.beginPath(); g.arc(i * pw + pw / 2, y * h, 5, 0, 6.29); g.fill(); } });
}
export function mat(seed = 11) {
  return tex(256, 256, (g, w, h) => { const r = rng(seed); g.fillStyle = '#a58a58'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const o = ((x + y) / 8) % 2; g.fillStyle = o ? `rgba(120,92,52,${0.5 + r() * 0.2})` : `rgba(200,170,115,${0.4 + r() * 0.2})`; g.fillRect(x, y, 8, 8); g.strokeStyle = 'rgba(60,44,22,0.35)'; g.strokeRect(x + 0.5, y + 0.5, 7, 7); } }, [3, 3]);
}
export function frond() {
  return tex(256, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#2f3a1c'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke();
    for (let k = 0; k < 70; k++) { const y = h - (k / 70) * h, l = (1 - k / 70) * 0.85 * w / 2 + 14; g.strokeStyle = k % 2 ? '#34431f' : '#2a3618'; g.lineWidth = 5;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * l * 0.6, y - 22, w / 2 + s * l, y - 60); g.stroke(); } } });
}
export function textTex(w, h, draw) { return tex(w, h, draw); }
