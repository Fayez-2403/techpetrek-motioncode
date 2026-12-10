// Canvas textures for the studio: the blueprint mat, the repo plaques, the DESIGN.md page, a Rough.js sketchbook, the
// window's night city, the neon sign and the CTA board. All drawing is deterministic (seeded), so seek(t) is a pure function.
import * as THREE from 'three';
import rough from 'roughjs';

export const C = { ink: '#05040a', lime: '#bbdd52', glow: '#e4fd83', violet: '#532c74', blueprint: '#14295a', paper: '#f4efe4', signal: '#ff5a3c' };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function canvasTex(w, h, draw, opts = {}) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (opts.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...opts.repeat); }
  tex.userData = { cv, g, draw };
  return tex;
}

export function blueprint() {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#132a5c'; g.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,255,255,${0.012 + r() * 0.02})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.strokeStyle = 'rgba(190,215,255,0.16)'; g.lineWidth = 1;
    for (let k = 0; k <= w; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
    g.strokeStyle = 'rgba(210,230,255,0.32)'; g.lineWidth = 2;
    for (let k = 0; k <= w; k += 256) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
    g.strokeStyle = 'rgba(220,235,255,0.22)'; g.lineWidth = 2.5;            // faint technical drawings (circles, a gear, a dimension line)
    for (let i = 0; i < 9; i++) {
      const x = r() * w, y = r() * h, s = 30 + r() * 70;
      g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(x - s * 1.4, y); g.lineTo(x + s * 1.4, y); g.moveTo(x, y - s * 1.4); g.lineTo(x, y + s * 1.4); g.stroke();
    }
  }, { repeat: [3, 16] });
}

export function plaque(repo, info) {
  return canvasTex(1024, 480, (g, w, h) => {
    g.fillStyle = 'rgba(18,40,92,0.94)'; roundRect(g, 6, 6, w - 12, h - 12, 26); g.fill();
    g.strokeStyle = 'rgba(230,240,255,0.85)'; g.lineWidth = 5; roundRect(g, 18, 18, w - 36, h - 36, 20); g.stroke();
    g.fillStyle = '#ffffff'; g.font = 'italic 900 112px Archivo'; g.textBaseline = 'alphabetic';
    fitText(g, repo.title.toUpperCase(), 56, 150, w - 112, 112, 'italic 900 {}px Archivo');
    g.fillStyle = 'rgba(235,242,255,0.92)'; g.font = '600 44px Archivo';
    wrap(g, repo.line, 56, 230, w - 112, 54, 2);
    g.fillStyle = '#9fc3ff'; g.font = '500 34px JB';
    g.fillText(repo.repo, 56, 396);
    g.fillStyle = C.glow; g.font = '800 46px Archivo'; g.textAlign = 'right';
    g.fillText(`★ ${info ? info.stars.toLocaleString('en-US') : ''}`, w - 56, 396);
    g.textAlign = 'left';
  });
}

export function designDoc(text) {
  const lines = text.split('\n').slice(0, 34);
  const tex = canvasTex(768, 1024, () => {});
  tex.userData.reveal = (u) => {
    const { g, cv } = tex.userData;
    g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#e7dfcf'; g.fillRect(0, 0, cv.width, 64);
    g.fillStyle = '#222'; g.font = '700 30px JB'; g.fillText('DESIGN.md', 28, 44);
    const n = Math.floor(lines.length * u);
    g.font = '500 22px JB';
    lines.slice(0, n).forEach((ln, i) => {
      const y = 104 + i * 26.5;
      g.fillStyle = ln.startsWith('#') ? '#532c74' : ln.match(/^\s*[a-z-]+:/) ? '#14295a' : '#333';
      const hex = ln.match(/#[0-9A-Fa-f]{6}/);
      if (hex) { g.fillStyle = hex[0]; g.fillRect(28, y - 18, 22, 22); g.fillStyle = '#14295a'; g.fillText(ln.trim().slice(0, 44), 60, y); }
      else g.fillText(ln.slice(0, 50), 28, y);
    });
    tex.needsUpdate = true;
  };
  return tex;
}

// Rough.js, the real library: a sketchbook page drawn progressively (u 0..1), seeded so every seek draws the same strokes
export function roughSketch() {
  const tex = canvasTex(900, 700, () => {});
  tex.userData.reveal = (u) => {
    const { g, cv } = tex.userData;
    g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, cv.width, cv.height);
    const rc = rough.canvas(cv);
    const items = [
      () => rc.rectangle(60, 470, 120, 170, { seed: 3, fill: '#ff5a3c', fillStyle: 'hachure', roughness: 1.6, strokeWidth: 3 }),
      () => rc.rectangle(220, 330, 120, 310, { seed: 4, fill: '#5b8cff', fillStyle: 'cross-hatch', roughness: 1.6, strokeWidth: 3 }),
      () => rc.rectangle(380, 400, 120, 240, { seed: 5, fill: '#bbdd52', fillStyle: 'zigzag', roughness: 1.6, strokeWidth: 3 }),
      () => rc.rectangle(540, 210, 120, 430, { seed: 6, fill: '#ffb000', fillStyle: 'solid', roughness: 1.6, strokeWidth: 3 }),
      () => rc.circle(760, 150, 140, { seed: 7, fill: '#ffd84a', fillStyle: 'hachure', roughness: 2, strokeWidth: 3 }),
      () => rc.line(40, 645, 860, 645, { seed: 8, roughness: 2.2, strokeWidth: 4 }),
      () => rc.linearPath([[120, 440], [280, 300], [440, 360], [600, 180], [700, 110]], { seed: 9, stroke: '#532c74', strokeWidth: 5, roughness: 1.4 }),
    ];
    const n = Math.floor(items.length * Math.min(1, u * 1.05));
    for (let i = 0; i < n; i++) items[i]();
    g.fillStyle = '#222'; g.font = '700 40px Fredoka';
    if (u > 0.85) g.fillText('hand-drawn, by code', 60, 70);
    tex.needsUpdate = true;
  };
  return tex;
}

export function cityWindow() {
  return canvasTex(1024, 640, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0a1030'); sky.addColorStop(0.6, '#2a1d4a'); sky.addColorStop(1, '#5a2e3e');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 70; i++) {
      const bw = 30 + r() * 70, bh = 120 + r() * 360, x = r() * w, y = h - bh;
      g.fillStyle = `rgba(${10 + r() * 20},${12 + r() * 20},${30 + r() * 30},1)`; g.fillRect(x, y, bw, bh);
      for (let k = 0; k < bh / 14; k++) for (let j = 0; j < bw / 12; j++) if (r() < 0.32) {
        g.fillStyle = r() < 0.7 ? 'rgba(255,214,140,0.85)' : 'rgba(170,210,255,0.8)'; g.fillRect(x + 3 + j * 12, y + 6 + k * 14, 5, 7);
      }
    }
  });
}

export function neon(text, color = C.lime) {
  return canvasTex(2048, 420, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = 'italic 900 260px Archivo'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = color; g.shadowBlur = 40; g.fillStyle = color;
    g.fillText(text, w / 2, h / 2 + 10);
    g.shadowBlur = 0; g.fillStyle = '#fbffe8'; g.globalAlpha = 0.55; g.fillText(text, w / 2, h / 2 + 10); g.globalAlpha = 1;
  });
}

// The hook card: "17 GITHUB REPOS" + the Hinglish promise + a star counter that steps per frame (setCount)
export function titleCard() {
  const tex = canvasTex(1400, 820, () => {});
  tex.userData.setCount = (n, show) => {
    const { g, cv } = tex.userData;
    const w = cv.width;
    g.clearRect(0, 0, w, cv.height);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 24;
    g.fillStyle = '#ffffff'; g.font = 'italic 900 300px Archivo'; g.fillText('17', w / 2, 300);
    g.fillStyle = C.glow; g.font = 'italic 900 150px Archivo'; g.fillText('GITHUB REPOS', w / 2, 470);
    g.fillStyle = '#ffffff'; g.font = '700 74px Fredoka'; g.fillText('= ek poora motion studio', w / 2, 590);
    g.fillStyle = 'rgba(228,253,131,0.95)'; g.font = '800 64px Archivo';
    if (show) g.fillText(`★ ${Math.round(n).toLocaleString('en-US')} stars milake`, w / 2, 730);
    g.shadowBlur = 0;
    tex.needsUpdate = true;
  };
  return tex;
}

// The CTA board: the real Tech pe Trek logo on top, a row for the 3D buttons, the comment pill and one Hinglish line
export function ctaBoard(logo) {
  return canvasTex(1080, 1500, (g, w, h) => {
    let bg = '#05040a';
    if (logo) { const c = document.createElement('canvas'); c.width = c.height = 8; const cg = c.getContext('2d'); cg.drawImage(logo, 0, 0, 8, 8); const d = cg.getImageData(0, 0, 1, 1).data; bg = `rgb(${d[0]},${d[1]},${d[2]})`; }
    g.fillStyle = bg; roundRect(g, 0, 0, w, h, 48); g.fill();                 // the board takes the logo's own black, so no square shows
    g.strokeStyle = C.lime; g.lineWidth = 10; roundRect(g, 22, 22, w - 44, h - 44, 36); g.stroke();
    if (logo) g.drawImage(logo, 250, 40, 580, 580);
    g.textAlign = 'center';
    g.fillStyle = C.lime; roundRect(g, 90, 1085, w - 180, 180, 90); g.fill();
    g.fillStyle = '#05040a'; g.textBaseline = 'middle';
    let fz = 92; g.font = `italic 900 ${fz}px Archivo`;
    while (g.measureText('COMMENT "REPOS"').width > w - 300 && fz > 50) { fz -= 2; g.font = `italic 900 ${fz}px Archivo`; }
    g.fillText('COMMENT "REPOS"', w / 2, 1180);
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#ffffff'; g.font = '700 60px Fredoka'; g.fillText('saare 17 links DM mein', w / 2, 1372);
  });
}

// A flat label/screen card. slop=true draws the generic "AI look" landing card that Hallmark replaces.
export function label(text, fg, bg, slop = false, aspect = 5.5) {
  const W = 1200, H = Math.round(W / aspect);
  return canvasTex(W, H, (g, w, h) => {
    if (slop) {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#7c3aed'); gr.addColorStop(1, '#ec4899');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(g, w * 0.08, h * 0.1, w * 0.84, h * 0.8, 40); g.fill();
      g.fillStyle = fg; g.textAlign = 'center'; g.font = '800 72px Arial'; g.textBaseline = 'middle';
      g.fillText(text, w / 2, h * 0.4);
      g.fillStyle = '#ffffff'; roundRect(g, w / 2 - 190, h * 0.6, 380, 96, 48); g.fill();
      g.fillStyle = '#7c3aed'; g.font = '800 44px Arial'; g.fillText('Get started →', w / 2, h * 0.6 + 50);
      return;
    }
    g.fillStyle = bg; roundRect(g, 4, 4, w - 8, h - 8, Math.min(60, h / 2.4)); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let sz = Math.round(h * 0.5);
    g.font = `800 ${sz}px Archivo`;
    while (g.measureText(text).width > w * 0.9 && sz > 20) { sz -= 2; g.font = `800 ${sz}px Archivo`; }
    g.fillText(text, w / 2, h / 2 + 2);
  });
}

// The CTA buttons, idle and pressed
export function buttonTex(label, icon, bg, fg = '#05040a') {
  return canvasTex(640, 220, (g, w, h) => {
    g.fillStyle = bg; roundRect(g, 6, 6, w - 12, h - 12, 104); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fz = 84; g.font = `900 ${fz}px Archivo`;
    while (g.measureText(`${icon} ${label}`).width > w - 110 && fz > 40) { fz -= 2; g.font = `900 ${fz}px Archivo`; }
    g.fillText(`${icon} ${label}`, w / 2, h / 2 + 4);
  });
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function fitText(g, s, x, y, maxW, size, fmt) {
  let sz = size;
  g.font = fmt.replace('{}', sz);
  while (g.measureText(s).width > maxW && sz > 40) { sz -= 4; g.font = fmt.replace('{}', sz); }
  g.fillText(s, x, y);
}

function wrap(g, s, x, y, maxW, lh, maxLines) {
  const words = s.split(' ');
  let line = '', n = 0;
  for (const wd of words) {
    const t = line ? line + ' ' + wd : wd;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y + n * lh); line = wd; n++; if (n >= maxLines) return; }
    else line = t;
  }
  if (line && n < maxLines) g.fillText(line, x, y + n * lh);
}
