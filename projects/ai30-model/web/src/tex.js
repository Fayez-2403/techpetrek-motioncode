// Canvas helpers for ONE MODEL, 30 LECTURES (seeded, so every seek draws the same pixels).
import * as THREE from 'three';

export const C = { ink: '#05070d', lime: '#c8f25a', warm: '#ffd9a8', amber: '#ffb35c', cool: '#7f9cff', paper: '#f3efe6', accent: '#ff7a59' };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); if (draw) draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { cv, g }; return t;
}
export function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function fit(g, s, maxW, size, fmt) { let z = size; g.font = fmt.replace('{}', z); while (g.measureText(s).width > maxW && z > 14) { z -= 2; g.font = fmt.replace('{}', z); } return z; }
export const views = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : `${n}`) + ' views';
export const dur = (s) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, '0')} m` : `${m} min`; };

// the card under a lecture's screen: the doc's number + name, YouTube's channel / length / views, and the video's own
// "Most replayed" heatmap with the clip's position on it
export function cardTex(r) {
  return canvasTex(1200, 400, (g, w, h) => {
    g.fillStyle = 'rgba(7,9,16,0.95)'; roundRect(g, 0, 0, w, h, 34); g.fill();
    g.fillStyle = C.lime; g.font = 'italic 900 104px Archivo'; g.textBaseline = 'alphabetic'; g.fillText(String(r.n).padStart(2, '0'), 40, 118);
    g.fillStyle = '#fff'; fit(g, r.name, w - 230, 66, 'italic 850 {}px Archivo'); g.fillText(r.name, 192, 104);
    const meta = r.kind === 'playlist' ? [r.channel, `${r.videos} videos`, `${r.hours} h`] : [r.channel, dur(r.duration), views(r.views)];
    g.fillStyle = 'rgba(232,238,255,0.86)'; fit(g, meta.join('  ·  '), w - 90, 40, '650 {}px Archivo'); g.fillText(meta.join('  ·  '), 42, 180);
    if (!r.clip) { g.fillStyle = C.warm; fit(g, '“' + r.description.trim() + '”', w - 90, 38, 'italic 600 {}px Archivo'); g.fillText('“' + r.description.trim() + '”', 42, 300); return; }
    const x0 = 42, x1 = w - 42, y1 = 360, hh = 92, hm = r.clip.heat, mx = Math.max(...hm);
    if (r.kind === 'playlist') { g.fillStyle = 'rgba(200,210,235,0.7)'; const s = 'clip from: ' + r.clip.title; fit(g, s, w - 90, 28, '600 {}px JB'); g.fillText(s, 42, 232); }
    g.beginPath(); g.moveTo(x0, y1); hm.forEach((v, k) => g.lineTo(x0 + (x1 - x0) * (k + 0.5) / hm.length, y1 - hh * v / mx)); g.lineTo(x1, y1); g.closePath();
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x0, y1, x1 - x0, 4);
    const at = (r.clip.t0 + 2) / r.clip.duration, xa = x0 + (x1 - x0) * at;
    g.fillStyle = C.lime; g.fillRect(x0, y1, xa - x0, 4); g.beginPath(); g.arc(xa, y1 + 2, 11, 0, Math.PI * 2); g.fill();
    if (r.clip.at_peak) { g.font = '800 26px Archivo'; const tw = g.measureText('most replayed').width; const lx = Math.min(x1 - tw, Math.max(x0, xa - tw / 2));
      g.fillText('most replayed', lx, y1 - hh - 12); g.fillRect(xa - 1.5, y1 - hh - 2, 3, hh); }
  });
}
// #01 has no unique video of its own (all three are singles on the list): its screen is the playlist itself
export function playlistTex(r, thumbs) {
  return canvasTex(1120, 630, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141a2c'); gr.addColorStop(1, '#0a0d16'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.font = 'italic 900 64px Archivo'; g.fillText(r.yt_title, 50, 96);
    g.fillStyle = 'rgba(232,238,255,0.8)'; g.font = '600 32px Archivo'; g.fillText(`${r.channel} · playlist · ${r.videos} videos`, 52, 146);
    r.thumbs.forEach((id, k) => { const im = thumbs[id], tw = 320, th = 180, x = 50 + k * 345, y = 196; g.save(); roundRect(g, x, y, tw, th, 18); g.clip(); g.drawImage(im, x, y, tw, th); g.restore(); });
    g.fillStyle = C.warm; fit(g, '“' + r.description.trim() + '”', w - 100, 40, 'italic 650 {}px Archivo'); g.fillText('“' + r.description.trim() + '”', 50, 470);
  });
}
export function signTex(text) {
  return canvasTex(1024, 190, (g, w, h) => { g.fillStyle = '#fff'; g.textBaseline = 'middle'; fit(g, text, w - 40, 150, 'italic 900 {}px Archivo'); g.fillText(text, 10, h / 2 + 6); });
}
export function tagTex(text) {
  return canvasTex(1100, 150, (g, w, h) => { g.font = '800 64px Archivo'; const tw = Math.min(w - 20, g.measureText(text).width + 80); g.fillStyle = 'rgba(7,9,16,0.92)'; roundRect(g, 0, 0, tw, h, 75); g.fill();
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; fit(g, text, w - 100, 64, '800 {}px Archivo'); g.fillText(text, 40, h / 2 + 4); });
}
export function chipTex(s) {
  return canvasTex(512, 200, (g, w, h) => { g.fillStyle = '#ffffff'; roundRect(g, 4, 4, w - 8, h - 8, 34); g.fill(); g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, s, w - 60, 120, '800 {}px JB'); g.fillText(s, w / 2, h / 2 + 6); });
}
export function idTex(id) { return canvasTex(256, 90, (g, w, h) => { g.fillStyle = 'rgba(220,228,255,0.85)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 64px JB'; g.fillText(String(id), w / 2, h / 2 + 4); }); }
export function iconTex(kind) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = 'rgba(8,10,18,0.9)'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'loop') { g.beginPath(); g.arc(128, 128, 62, -2.6, 2.2); g.stroke(); g.beginPath(); g.moveTo(195, 160); g.lineTo(178, 205); g.lineTo(140, 178); g.stroke(); }
    if (kind === 'plan') { for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(70, 82 + k * 46); g.lineTo(86, 98 + k * 46); g.lineTo(108, 70 + k * 46); g.stroke(); g.fillRect(124, 80 + k * 46, 66, 14); } }
    if (kind === 'tools') { g.font = '800 120px JB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('>_', 128, 132); }
    if (kind === 'up') { g.beginPath(); g.moveTo(128, 196); g.lineTo(128, 66); g.moveTo(80, 112); g.lineTo(128, 64); g.lineTo(176, 112); g.stroke(); }
  });
}
export function pillTex(text, bg, fg, w = 900, h = 200, font = 'italic 900 {}px Archivo') {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; roundRect(g, 0, 0, w, h, h / 2); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, text, w - 80, h * 0.58, font); g.fillText(text, w / 2, h / 2 + 4); });
}
export function textTex(text, w, h, font, color = '#fff', align = 'center') {
  return canvasTex(w, h, (g) => { g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; fit(g, text, w - 20, h * 0.8, font); g.fillText(text, align === 'center' ? w / 2 : 10, h / 2 + 4); });
}
export function cityTex() {
  return canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#070a12'; g.fillRect(0, 0, w, h); const r = rng(11);
    for (let y = 10; y < h - 6; y += 14) for (let x = 8; x < w - 6; x += 12) { if (r() < 0.62) continue; const a = 0.25 + r() * 0.6; g.fillStyle = r() < 0.8 ? `rgba(255,${190 + r() * 40 | 0},${120 + r() * 60 | 0},${a})` : `rgba(140,170,255,${a})`; g.fillRect(x, y, 6, 8); } });
}
