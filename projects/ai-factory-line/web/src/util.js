// Helpers for the factory reel: seeded random, eases, canvas textures, Markdown sheets. Everything is a pure function of
// its inputs, so any seek(t) redraws the same pixels.
import * as THREE from 'three';

export const INK = '#2b2a28', PAPER = '#f6f0e4', TERRA = '#d97757', AMBER = '#f2b33d', PASS = '#3fa66b', RED = '#d64545';
export const ST = { spec: '#cfe3f7', build: '#d5edd2', inspect: '#f8d9b8', approve: '#e3d7f3', merge: '#f6cfcb', record: '#f3e7b3' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const mix = (a, b, u) => a + (b - a) * u;
export const eOut = (x) => 1 - Math.pow(1 - clamp(x), 4);          // land: most travel early, long tail
export const eIn = (x) => Math.pow(clamp(x), 3);                    // leave: accelerate out
export const eIO = (x) => { x = clamp(x); return x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };
export const ss = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const pulse = (t, a, d) => { const u = (t - a) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function canvasTex(w, h, draw, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); if (draw) draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); }
  t.userData = { cv, g, w, h }; return t;
}
export function redraw(tex, draw) { const { g, w, h } = tex.userData; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; draw(g, w, h); tex.needsUpdate = true; }   // reset text state: a redraw never inherits the last draw's alignment
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function fit(g, s, maxW, size, fmt) { let z = size; g.font = fmt.replace('{}', z); while (g.measureText(s).width > maxW && z > 10) { z -= 2; g.font = fmt.replace('{}', z); } return z; }
export function wrap(g, text, maxW) { const out = []; for (const para of text.split('\n')) { let line = ''; for (const wd of para.split(' ')) { const tr = line ? line + ' ' + wd : wd; if (g.measureText(tr).width > maxW && line) { out.push(line); line = wd; } else line = tr; } out.push(line); } return out; }

// paper: warm fibre noise + a faint tooth, tileable
export function paperTex(seed = 3, base = '#efe7d8', n = 512) {
  return canvasTex(n, n, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, l = 2 + r() * 9, a = r() * Math.PI; g.strokeStyle = `rgba(${120 + r() * 60},${100 + r() * 50},${70 + r() * 40},${0.035 + r() * 0.05})`; g.lineWidth = 0.6 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
  }, { repeat: [1, 1] });
}

// a Markdown file as a sheet: header tab with the path, mono body with frontmatter colouring; returns draw(g,w,h)
export function mdSheet(path, text, opts = {}) {
  const fs = opts.fs || 40, lh = fs * 1.42, pad = opts.pad || 56;
  return (g, w, h) => {
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
    const r = rng(path.length * 7 + 1); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(150,120,80,${0.02 + r() * 0.03})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.fillStyle = opts.tab || '#e9dcc4'; g.fillRect(0, 0, w, fs * 2.1); g.fillStyle = INK; g.textBaseline = 'middle';
    fit(g, path, w - pad * 2, fs * 0.92, '700 {}px JB'); g.fillText(path, pad, fs * 1.05);
    g.strokeStyle = 'rgba(43,42,40,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, fs * 2.1); g.lineTo(w, fs * 2.1); g.stroke();
    g.font = `500 ${fs}px JB`; let y = fs * 2.1 + lh * 0.9; let inFM = false;
    for (const raw of text.split('\n')) {
      const lines = raw.length ? wrap(g, raw, w - pad * 2) : [''];
      for (const ln of lines) {
        if (y > h - lh * 0.4) break;
        if (ln === '---') { inFM = !inFM; g.fillStyle = 'rgba(43,42,40,0.45)'; g.font = `500 ${fs}px JB`; g.fillText(ln, pad, y); }
        else if (inFM && /^[a-z_]+:/.test(ln)) { const k = ln.split(':')[0] + ':'; g.font = `700 ${fs}px JB`; g.fillStyle = TERRA; g.fillText(k, pad, y); const kw = g.measureText(k + ' ').width;
          const v = ln.slice(k.length).trim(); const hot = opts.hot && opts.hot[k.slice(0, -1)];
          if (hot) { g.font = `800 ${fs}px JB`; const vw = g.measureText(v).width; g.fillStyle = hot.bg; rr(g, pad + kw - 8, y - fs * 0.66, vw + 16, fs * 1.32, 8); g.fill(); g.fillStyle = hot.fg; g.fillText(v, pad + kw, y); }
          else { g.font = `500 ${fs}px JB`; g.fillStyle = INK; g.fillText(v, pad + kw, y); } }
        else if (/^#+ /.test(ln)) { g.font = `800 ${fs * 1.06}px JB`; g.fillStyle = INK; g.fillText(ln, pad, y); }
        else { g.font = `500 ${fs}px JB`; g.fillStyle = INK; g.fillText(ln, pad, y); }
        y += lh;
      }
    }
    if (opts.after) opts.after(g, w, h, y);
  };
}

export function label(text, o = {}) {
  const w = o.w || 1024, h = o.h || 200;
  return canvasTex(w, h, (g) => {
    g.fillStyle = o.bg || PAPER; rr(g, 4, 4, w - 8, h - 8, o.r ?? 24); g.fill(); g.strokeStyle = o.stroke || INK; g.lineWidth = o.lw || 7; rr(g, 6, 6, w - 12, h - 12, o.r ?? 22); g.stroke();
    g.fillStyle = o.fg || INK; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    fit(g, text, w - 70, o.fs || h * 0.5, o.font || '700 {}px Kalam'); g.fillText(text, o.align === 'left' ? 40 : w / 2, h / 2 + (o.dy || 4));
  });
}
export function planeTex(tex, w, h, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, toneMapped: false, side: o.side || THREE.FrontSide })
    : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, transparent: !!o.transparent, side: o.side || THREE.FrontSide }));
  return m;
}
export const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });
export function imgTex(im) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }
export const fmtClock = (u) => { const s = Math.floor(20 * 3600 + 48 * 60 + u); const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), sc = s % 60; return `${hh}:${String(mm).padStart(2, '0')}:${String(sc).padStart(2, '0')}`; };
