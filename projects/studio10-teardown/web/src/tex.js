// Canvas textures for the teardown bench. Light studio, ink lines, one accent (signal orange = the paid engine / the part
// doing the work). Everything seeded: seek(t) stays a pure function of t.
import * as THREE from 'three';

export const C = { ink: '#16161c', paper: '#f3f1ec', mat: '#e9e6df', grid: '#c9c4b9', accent: '#ff5a3c', lime: '#bbdd52', glow: '#e4fd83', card: '#c8a678', steel: '#cfd3d7' };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function canvasTex(w, h, draw, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); draw(g, w, h);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  if (opts.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...opts.repeat); }
  tex.userData = { cv, g };
  return tex;
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export function wrap(g, s, x, y, maxW, lh, maxLines = 9) {
  const words = s.split(' '); let line = '', n = 0;
  for (const wd of words) {
    const t = line ? line + ' ' + wd : wd;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y + n * lh); line = wd; n++; if (n >= maxLines) return n; }
    else line = t;
  }
  if (line) { g.fillText(line, x, y + n * lh); n++; }
  return n;
}

export function fit(g, s, maxW, size, fmt) {
  let z = size; g.font = fmt.replace('{}', z);
  while (g.measureText(s).width > maxW && z > 18) { z -= 2; g.font = fmt.replace('{}', z); }
  return z;
}

// the cutting mat on the bench: fine grid, cm ticks, a few drawn dimensions
export function benchMat() {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = C.mat; g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(0,0,0,${0.012 + r() * 0.018})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.strokeStyle = 'rgba(80,72,60,0.16)'; g.lineWidth = 1;
    for (let k = 0; k <= w; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
    g.strokeStyle = 'rgba(80,72,60,0.32)'; g.lineWidth = 2;
    for (let k = 0; k <= w; k += 256) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
    g.fillStyle = 'rgba(60,54,46,0.45)'; g.font = '500 18px JB';
    for (let k = 0; k < 4; k++) g.fillText(`${k * 10} cm`, k * 256 + 6, 20);
  }, { repeat: [24, 3] });
}

export function pegboard() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#e4e2dc'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,36,30,0.22)';
    for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, y, 4.2, 0, Math.PI * 2); g.fill(); }
  }, { repeat: [40, 4] });
}

export function cardboard(seed = 1) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = C.card; g.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(90,60,30,${0.04 + r() * 0.06})`; g.lineWidth = 1 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 6); g.stroke(); }
    g.fillStyle = 'rgba(225,205,160,0.55)'; g.fillRect(w * 0.42, 0, w * 0.16, h);                       // packing tape
    g.strokeStyle = 'rgba(120,90,50,0.35)'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
  });
}

// the shipping label: the post's own claim, quoted and attributed
export function claimLabel(post) {
  const tex = canvasTex(900, 1100, () => {});
  tex.userData.draw = (mark) => {
    const { g, cv } = tex.userData, w = cv.width, h = cv.height;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#fbfaf6'; roundRect(g, 6, 6, w - 12, h - 12, 22); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 6; roundRect(g, 24, 24, w - 48, h - 48, 14); g.stroke();
    g.fillStyle = C.ink; g.fillRect(24, 24, w - 48, 120);
    g.fillStyle = '#fbfaf6'; g.font = 'italic 900 78px Archivo'; g.textBaseline = 'middle'; g.fillText('CLAIM', 60, 86);
    g.font = '600 30px JB'; g.textAlign = 'right'; g.fillText('X · 29 NOV 2026', w - 60, 88); g.textAlign = 'left';
    g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.font = '800 70px Archivo';
    const lines = ['"These 10', 'open-source', 'tools turn', 'Fable 5.2 into', 'a whole creative', 'studio"'];
    lines.forEach((ln, i) => g.fillText(ln, 60, 250 + i * 92));
    if (mark > 0) {                                                       // a marker ring around "open-source"
      g.strokeStyle = C.accent; g.lineWidth = 9; g.lineCap = 'round';
      const cx = 268, cy = 318, rx = 245, ry = 58, n = Math.max(2, Math.floor(64 * mark));
      g.beginPath();
      for (let k = 0; k <= n; k++) { const a = -2.6 + (k / 64) * Math.PI * 2.15; const x = cx + Math.cos(a) * rx * (1 + 0.03 * Math.sin(k)), y = cy + Math.sin(a) * ry; k ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      if (mark > 0.9) { g.fillStyle = C.accent; g.font = '900 64px Archivo'; g.fillText('?', 560, 300); }
    }
    g.fillStyle = 'rgba(22,22,28,0.7)'; g.font = '600 34px JB'; g.fillText(post, 60, h - 70);
    tex.needsUpdate = true;
  };
  tex.userData.draw(0);
  return tex;
}

// the circuit board inside every unit; the chip says what really runs it
export function board(seed) {
  return canvasTex(512, 700, (g, w, h) => {
    g.fillStyle = '#dfe5dc'; g.fillRect(0, 0, w, h);
    const r = rng(seed);
    g.strokeStyle = 'rgba(30,60,45,0.45)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { if (r() < 0.5) x += (r() - 0.5) * 220; else y += (r() - 0.5) * 220; g.lineTo(x, y); }
      g.stroke(); g.fillStyle = 'rgba(30,60,45,0.55)'; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(22,22,28,0.6)'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
  });
}

export function chipLabel(top, bottom, accent) {
  return canvasTex(640, 420, (g, w, h) => {
    g.fillStyle = accent ? C.accent : '#2a2a31'; roundRect(g, 0, 0, w, h, 26); g.fill();
    g.fillStyle = accent ? '#fff4ef' : '#f3f1ec'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, top, w - 60, 92, '900 {}px Archivo'); g.fillText(top, w / 2, h * 0.4);
    fit(g, bottom, w - 60, 50, '700 {}px JB'); g.fillText(bottom, w / 2, h * 0.74);
  });
}

// the receipt card for a repo or dataset (numbers from the GitHub / Hugging Face APIs)
export function repoCard(d) {
  return canvasTex(900, 1200, (g, w, h) => {
    g.fillStyle = '#ffffff'; roundRect(g, 0, 0, w, h, 30); g.fill();
    g.strokeStyle = '#d0d7de'; g.lineWidth = 4; roundRect(g, 4, 4, w - 8, h - 8, 28); g.stroke();
    g.fillStyle = '#57606a'; g.font = '600 40px JB'; g.fillText(d.host, 56, 96);
    g.fillStyle = '#0969da'; fit(g, d.name, w - 110, 72, '800 {}px Archivo'); g.fillText(d.name, 56, 190);
    g.fillStyle = '#24292f'; g.font = '500 40px Archivo'; wrap(g, d.desc, 56, 280, w - 112, 54, 6);
    let y = 700;
    for (const [k, v] of d.rows) {
      g.fillStyle = '#57606a'; g.font = '600 36px JB'; g.fillText(k, 56, y);
      g.fillStyle = '#24292f'; g.font = '800 52px Archivo'; g.textAlign = 'right'; g.fillText(v, w - 56, y + 2); g.textAlign = 'left';
      g.strokeStyle = '#eaeef2'; g.lineWidth = 3; g.beginPath(); g.moveTo(56, y + 30); g.lineTo(w - 56, y + 30); g.stroke();
      y += 104;
    }
  });
}

export function stampTex(text, accent) {
  return canvasTex(1100, 300, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const col = accent ? C.accent : C.ink;
    g.strokeStyle = col; g.lineWidth = 16; roundRect(g, 14, 14, w - 28, h - 28, 30); g.stroke();
    g.lineWidth = 5; roundRect(g, 40, 40, w - 80, h - 80, 18); g.stroke();
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, text, w - 140, 118, 'italic 900 {}px Archivo'); g.fillText(text, w / 2, h / 2 + 6);
    const r = rng(text.length * 7);                                        // ink wear
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.5})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
    g.globalCompositeOperation = 'source-over';
  });
}

export function callout(text, sub, bad) {
  return canvasTex(980, 250, (g, w, h) => {
    g.fillStyle = 'rgba(22,22,28,0.94)'; roundRect(g, 0, 0, w, h, 40); g.fill();
    g.fillStyle = bad ? C.accent : C.lime; g.beginPath(); g.arc(70, h / 2, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = C.ink; g.font = '900 52px Archivo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bad ? '✗' : '✓', 70, h / 2 + 3);
    g.textAlign = 'left'; g.fillStyle = '#ffffff';
    fit(g, text, w - 170, 76, '800 {}px Archivo'); g.fillText(text, 130, sub ? h * 0.38 : h / 2 + 2);
    if (sub) { g.fillStyle = 'rgba(255,255,255,0.72)'; fit(g, sub, w - 170, 44, '600 {}px JB'); g.fillText(sub, 130, h * 0.74); }
  });
}

export function benchLabel(num, title, src) {
  return canvasTex(1100, 360, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; roundRect(g, 0, 0, w, h, 26); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 6; roundRect(g, 14, 14, w - 28, h - 28, 18); g.stroke();
    g.fillStyle = C.accent; g.font = 'italic 900 110px Archivo'; g.textBaseline = 'alphabetic'; g.fillText(num, 50, 150);
    g.fillStyle = C.ink; fit(g, title.toUpperCase(), w - 300, 100, 'italic 900 {}px Archivo'); g.fillText(title.toUpperCase(), 230, 150);
    g.fillStyle = 'rgba(22,22,28,0.62)'; fit(g, src, w - 100, 40, '600 {}px JB'); g.fillText(src, 52, 280);
  });
}

// GameDev OS: the real skill names scrolling (86 directories in skills/)
export function skillList(names) {
  const tex = canvasTex(720, 1024, () => {});
  tex.userData.draw = (u, count) => {
    const { g, cv } = tex.userData, w = cv.width, h = cv.height;
    g.fillStyle = '#0d1117'; g.fillRect(0, 0, w, h);
    g.font = '500 30px JB'; const lh = 40, off = u * (names.length * lh - h + 220);
    names.forEach((n, i) => { const y = 200 + i * lh - off; if (y < 170 || y > h + 30) return; g.fillStyle = i % 9 === 0 ? '#7ee787' : '#c9d1d9'; g.fillText('• ' + n, 36, y); });
    g.fillStyle = '#0d1117'; g.fillRect(0, 0, w, 160);
    g.fillStyle = '#f0f6fc'; g.font = '900 96px Archivo'; g.fillText(String(count), 36, 112);
    g.fillStyle = '#8b949e'; g.font = '600 32px JB'; g.fillText('skills/  ·  scenario-labs/skills', 36 + g.measureText(String(count)).width + 260, 100);
    tex.needsUpdate = true;
  };
  return tex;
}

export function counterTex() {
  const tex = canvasTex(760, 260, () => {});
  tex.userData.draw = (big, small) => {
    const { g, cv } = tex.userData, w = cv.width, h = cv.height;
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(22,22,28,0.92)'; roundRect(g, 0, 0, w, h, 34); g.fill();
    g.fillStyle = C.glow; g.font = '900 150px Archivo'; g.textBaseline = 'middle'; g.fillText(big, 40, h / 2 + 8);
    g.fillStyle = '#fff'; g.font = '700 46px Archivo'; g.fillText(small, 60 + g.measureText(big).width * (150 / 150), h / 2 + 10);
    tex.needsUpdate = true;
  };
  return tex;
}

export function tally(rows) {
  return canvasTex(1000, 1180, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; roundRect(g, 0, 0, w, h, 36); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 8; roundRect(g, 20, 20, w - 40, h - 40, 24); g.stroke();
    g.fillStyle = C.ink; g.font = 'italic 900 96px Archivo'; g.fillText('VERDICT', 60, 150);
    let y = 270;
    for (const [n, label, kind] of rows) {
      g.fillStyle = kind === 'engine' ? C.accent : C.ink; g.font = '900 88px Archivo'; g.fillText(n, 60, y);
      g.fillStyle = C.ink; fit(g, label, w - 260, 46, '700 {}px Archivo'); g.fillText(label, 200, y - 14);
      y += 190;
    }
  });
}

export function ctaBoard(logo) {
  return canvasTex(1080, 1500, (g, w, h) => {
    let bg = '#05040a';
    if (logo) { const c = document.createElement('canvas'); c.width = c.height = 8; const cg = c.getContext('2d'); cg.drawImage(logo, 0, 0, 8, 8); const d = cg.getImageData(0, 0, 1, 1).data; bg = `rgb(${d[0]},${d[1]},${d[2]})`; }
    g.fillStyle = bg; roundRect(g, 0, 0, w, h, 48); g.fill();
    g.strokeStyle = C.lime; g.lineWidth = 10; roundRect(g, 22, 22, w - 44, h - 44, 36); g.stroke();
    if (logo) g.drawImage(logo, 250, 40, 580, 580);
    g.fillStyle = C.lime; roundRect(g, 90, 1085, w - 180, 180, 90); g.fill();
    g.fillStyle = '#05040a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, 'COMMENT "STUDIO"', w - 300, 92, 'italic 900 {}px Archivo'); g.fillText('COMMENT "STUDIO"', w / 2, 1180);
    g.textBaseline = 'alphabetic'; g.fillStyle = '#ffffff'; g.font = '700 56px Fredoka'; g.fillText('free vs paid: poori list DM mein', w / 2, 1372);
  });
}

export function buttonTex(label, icon, bg, fg = '#05040a') {
  return canvasTex(640, 220, (g, w, h) => {
    g.fillStyle = bg; roundRect(g, 6, 6, w - 12, h - 12, 104); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, `${icon} ${label}`, w - 110, 84, '900 {}px Archivo'); g.fillText(`${icon} ${label}`, w / 2, h / 2 + 4);
  });
}
