// The reel page: the anatomy drawing (index.html, built by anatomy/build.mjs), the model (model.js), and the director
// (direction.js) fed by Liam's word times (beats.json, captions.json). seek(t) is pure: every machine section is simulated
// once at load and read back.
import { buildCircuit, simulate } from './model.js';
import { direct } from './direction.js';

const M = await (await fetch('machine.json')).json();
const BT = await (await fetch('beats.json')).json();
const CAP = await (await fetch('captions.json')).json();
M.evidence = await (await fetch('evidence/boxes.json')).json();
const EVI_IMG = {}; await Promise.all(Object.keys(M.evidence).map((id) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = () => res(); im.src = `evidence/${id}.png`; EVI_IMG[id] = im; })));
const TL = direct(M, BT);
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 540), H = +(Q.get('h') || 960);
const stage = document.getElementById('stage'); stage.style.setProperty('--w', W + 'px'); stage.style.setProperty('--h', H + 'px');
document.body.style.setProperty('--lw', (1.1 * W / 1080).toFixed(2) + 'px');
try { const ff = new FontFace('Archivo', 'url(fonts/Archivo-VF.ttf)', { weight: '100 900' }); await ff.load(); document.fonts.add(ff); } catch (e) { /* renders without */ }
const P = M.P, rad = Math.PI / 180, NS = 'http://www.w3.org/2000/svg';
const cam = (() => { const a = (P.azimuth ?? 45) * rad, e = (P.elevation ?? 30) * rad; return { sA: Math.sin(a), cA: Math.cos(a), sE: Math.sin(e), cE: Math.cos(e), k: P.scale * Math.sqrt(1.6) }; })();
const iso = ([x, y, z]) => [P.origin[0] + (x * cam.sA - y * cam.cA) * cam.k, P.origin[1] + ((x * cam.cA + y * cam.sA) * cam.sE - z * cam.cE) * cam.k];
const O = iso([0, 0, 0]);
const off = (p) => { const s = iso(p); return `translate(${(s[0] - O[0]).toFixed(2)} ${(s[1] - O[1]).toFixed(2)})`; };
const faceMat = (p) => { const s = iso(p), ax = iso([p[0] + 1, p[1], p[2]]), az = iso([p[0], p[1], p[2] + 1]); return `matrix(${(ax[0] - s[0]).toFixed(4)} ${(ax[1] - s[1]).toFixed(4)} ${(s[0] - az[0]).toFixed(4)} ${(s[1] - az[1]).toFixed(4)} ${s[0].toFixed(2)} ${s[1].toFixed(2)})`; };
const lift = (dz, dx = 0) => { const a = iso([dx, 0, dz]); return `translate(${(a[0] - O[0]).toFixed(2)} ${(a[1] - O[1]).toFixed(2)})`; };
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (parent) parent.appendChild(e); return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const eIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// ---- the model, once per section ----
const C = buildCircuit(M);
const SIMS = TL.sections.map((sec) => {
  const s = simulate(M, C, sec);
  const g = new Float32Array(s.frames); let y = s.glucose[0];
  for (let i = 0; i < s.frames; i++) { y += (s.glucose[i] - y) * (1 - Math.exp(-1 / 60 / 0.22)); g[i] = y; }
  s.dial = g; s.sec = sec; return s;
});
window.SIMS = SIMS; window.EVENTS = SIMS.flatMap((s) => s.events.filter((e) => e[0] >= s.sec.t0 && e[0] < s.sec.t1)); window.CUTS = TL.camera.filter((k) => k.cut).map((k) => k.t);

// ---- live elements ----
const marbleLayer = $('#marbles'), keyLayer = $('#keys'), chainLayer = $('#L-chain');
const pool = [], keyPool = [], cupPool = [];
const marbleAt = (i) => pool[i] ?? (pool[i] = el('use', { href: '#marble' }, marbleLayer));
const keyAt = (i) => { if (!keyPool[i]) { const g = el('g', {}, keyLayer); el('use', { href: '#keyface' }, g); keyPool[i] = g; } return keyPool[i]; };
const dockLayer = $('#L-keys-docked');
const cupAt = (i) => cupPool[i] ?? (cupPool[i] = el('use', { href: '#cup' }, chainLayer));
const gates = Object.fromEntries(['muscle', 'liver', 'fat'].map((n) => [n, $(`[data-gate="${n}"]`)]));
const rusts = Object.fromEntries(['muscle', 'liver', 'fat'].map((n) => [n, $(`[data-rust="${n}"]`)]));
const punch = $('[data-punch]'), fly = $('[data-fly]'), needle = $('[data-needle]'), readEl = $('[data-read]'), crack = $('[data-crack]');
const zones = Object.fromEntries($$('[data-zones]').map((z) => [z.dataset.zones, z]));
const clock = $('[data-clock]'), drink = $('[data-drink]'), sandTop = $('[data-sand-top]'), sandBot = $('[data-sand-bot]'), glyc = $$('[data-glyc]'), a1cN = $('[data-a1c]');
const damage = $('[data-damage]'), dmg = damage ? [...damage.children] : [], pen = $('[data-pen]'), plunger = $('[data-plunger]');
const lv = M.lever, leverG = el('g', { transform: faceMat(lv.pivot) }, $('#L-front'));
const leverArm = el('g', {}, leverG); el('rect', { x: -1.2, y: 0, width: 2.4, height: lv.len, rx: 1.2, class: 'lever-arm' }, leverArm); el('circle', { r: 1.9, class: 'needle-hub' }, leverG);
const camG = $('#cam');
const evi = $('[data-evi]'), eviImg = $('[data-evi-img]'), eviMarks = $('[data-evi-marks]'), eviPaper = evi?.querySelector('.evi-paper'); let eviId = '';
const spriteL = $('#L-sprites'), immunePool = [], puffPool = [];
const immuneAt = (i) => immunePool[i] ?? (immunePool[i] = el('use', { href: '#immune' }, spriteL));
const puffAt = (i) => puffPool[i] ?? (puffPool[i] = el('circle', { fill: 'url(#puffG)' }, spriteL));
const cta = document.createElement('div'); cta.id = 'cta'; stage.appendChild(cta);
cta.innerHTML = `<img src="brand/techpe-trek.jpg" alt=""><div><b>COMMENT "SUGAR"</b><span>teeno tests ke numbers + sources DM mein</span></div>`;
cta.style.cssText = `position:absolute;left:50%;bottom:${Math.round(H * 0.075)}px;transform:translateX(-50%);display:flex;align-items:center;gap:${Math.round(W * 0.025)}px;padding:${Math.round(H * 0.011)}px ${Math.round(W * 0.04)}px ${Math.round(H * 0.011)}px ${Math.round(H * 0.011)}px;border-radius:${Math.round(H * 0.05)}px;background:#18181a;color:#fff;font:800 ${Math.round(H * 0.022)}px Archivo,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.18);opacity:0;white-space:nowrap`;
cta.querySelector('img').style.cssText = `width:${Math.round(H * 0.05)}px;height:${Math.round(H * 0.05)}px;border-radius:50%`;
cta.querySelector('span').style.cssText = `display:block;font:600 ${Math.round(H * 0.0125)}px Archivo,sans-serif;color:#c9c9cc;margin-top:2px`;
cta.querySelector('b').style.color = '#f0b429';
const angOf = (v) => M.dial.A0 + (v - M.dial.V0) / (M.dial.V1 - M.dial.V0) * (M.dial.A1 - M.dial.A0);
const a1cD = M.stations.a1cDial, a1cAng = (v) => a1cD.A0 + (v - a1cD.V0) / (a1cD.V1 - a1cD.V0) * (a1cD.A1 - a1cD.A0);
// the illustration label + the source credit (quiet, bottom)
const note = document.createElement('div'); note.id = 'note'; stage.appendChild(note);
note.style.cssText = `position:absolute;left:0;right:0;bottom:${Math.round(H * 0.035)}px;text-align:center;font:700 ${Math.round(H * 0.0135)}px Archivo,sans-serif;color:#8c8c90;letter-spacing:.02em;pointer-events:none`;

// ---- captions ----
const capBox = document.createElement('div'); capBox.id = 'capbox'; stage.appendChild(capBox);
capBox.style.cssText = `position:absolute;left:${Math.round(W * 0.06)}px;width:${Math.round(W * 0.88)}px;top:${Math.round(H * 0.08)}px;text-align:center;pointer-events:none;font:800 ${Math.round(H * 0.034)}px/1.45 Archivo,sans-serif;color:#18181a`;
let capKey = '';
function captions(t) {
  let ch = null, cid = '';
  for (const l of CAP.lines) { if (t < l.chunks[0][0].t0 - 0.05 || t > l.end) continue; l.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.05) { ch = c; cid = l.id + k; } }); }
  if (!ch) { if (capKey) { capBox.innerHTML = ''; capKey = ''; } return; }
  if (capKey !== cid) { capBox.innerHTML = ch.map((w) => `<span style="display:inline-block;margin:0 .06em;padding:.02em .22em;border-radius:.24em;background:rgba(255,255,255,.94);box-shadow:0 1px 0 rgba(0,0,0,.08)">${w.w}</span>`).join(' '); capKey = cid; }
  [...capBox.children].forEach((sp, k) => { const w = ch[k], u = 1 - Math.pow(1 - lin(t, w.t0 - 0.03, w.t0 + 0.09), 4); sp.style.opacity = t >= w.t0 - 0.03 ? '1' : '0';
    sp.style.transform = `translateY(${((1 - u) * H * 0.008).toFixed(1)}px) scale(${(1.12 - 0.12 * u).toFixed(3)})`; const on = t >= w.t0 - 0.03 && t < w.t1 + 0.05;
    sp.style.background = on ? '#e0a526' : 'rgba(255,255,255,.94)'; sp.style.color = on ? '#18181a' : w.key ? '#8a5d08' : '#18181a'; });
}

// ---- the camera ----
const CK = TL.camera;
function camAt(t) {
  let k = 0; while (k < CK.length - 2 && t >= CK[k + 1].t) k++;
  const a = CK[k], b = CK[k + 1];
  const u = b.cut ? 0 : eIO(lin(t, a.t, b.t)), pa = iso(a.at), pb = iso(b.at);   // a cut holds the last pose, then the next segment starts on the new one
  return { x: pa[0] + (pb[0] - pa[0]) * u, y: pa[1] + (pb[1] - pa[1]) * u, z: a.zoom * Math.pow(b.zoom / a.zoom, u) };
}
// the frame is 9:16 of the 1080x1920 drawing: zoom 1 shows it all; the centre point goes to the frame centre
function update(t) {
  const si = TL.sections.findIndex((s) => t >= s.t0 && t < s.t1), S = SIMS[si === -1 ? SIMS.length - 1 : si];
  const f = Math.min(S.frames - 1, Math.max(0, Math.round((t - S.t0) * 60)));
  const fp = S.pos[f]; let n = 0;
  for (let i = 0; i < fp.length; i += 4) { const u = marbleAt(n++); u.setAttribute('transform', off([fp[i + 1], fp[i + 2], fp[i + 3]])); u.style.display = ''; }
  for (let i = n; i < pool.length; i++) pool[i].style.display = 'none';
  const ks = S.keys[f]; ks.forEach((kk, i) => { const g = keyAt(i); g.style.display = ''; g.setAttribute('opacity', kk[4].toFixed(2));
    const side = kk[5], turn = Math.max(0.12, Math.cos(kk[3] * Math.PI / 180));           // a key turns on its own axis: the bow narrows to an edge
    const fit = side < 0 ? `translate(5.8 0) scale(-1 ${turn.toFixed(3)})` : side > 0 ? `translate(-5.8 0) scale(1 ${turn.toFixed(3)})` : '';
    const parent = side ? dockLayer : keyLayer; if (g.parentNode !== parent) parent.appendChild(g);
    g.setAttribute('transform', `${faceMat([kk[0], kk[1] + (side ? 3.2 : 2.6), kk[2]])} ${fit}`); });
  for (let i = ks.length; i < keyPool.length; i++) keyPool[i].style.display = 'none';
  for (const nme in gates) gates[nme].setAttribute('transform', lift(13 * S.gate[nme][f]));
  punch.setAttribute('transform', lift(-9 * S.punch[f])); fly.setAttribute('transform', `rotate(${S.fly[f].toFixed(1)})`);
  leverArm.setAttribute('transform', `rotate(${(-28 * S.lever[f]).toFixed(1)})`);
  const e = M.elev, GAP = 30, ph = S.cupPhase[f]; let c = 0;
  for (let z = e.zb + 4 + ph; z <= e.zt; z += GAP) cupAt(c++).setAttribute('transform', off([e.up, 0, z]));
  for (let z = e.zt - ph; z >= e.zb + 4; z -= GAP) cupAt(c++).setAttribute('transform', off([e.down, 0, z]));
  for (let i = 0; i < cupPool.length; i++) cupPool[i].style.display = i < c ? '' : 'none';
  // props from the director
  const pr = TL.props(t);
  const g = pr.dial ?? S.dial[f]; needle.setAttribute('transform', `rotate(${angOf(clamp(g, 40, 320)).toFixed(2)})`); readEl.textContent = String(Math.round(g));
  for (const z in zones) zones[z].setAttribute('opacity', pr.zones === z ? String(0.75 + 0.25 * pr.zonePulse) : '0');
  crack.setAttribute('opacity', pr.crack.toFixed(2));
  for (const nme in rusts) rusts[nme].setAttribute('opacity', (0.92 * pr.rust).toFixed(2));
  if (clock) clock.setAttribute('transform', `rotate(${(pr.clock * 30).toFixed(1)})`);
  if (drink) drink.setAttribute('transform', `${lift(-14.2 * (1 - pr.drink))}`), drink.setAttribute('opacity', pr.drink > 0.04 ? '1' : '0');
  if (sandTop) { sandTop.setAttribute('opacity', (1 - pr.sand).toFixed(2)); sandBot.setAttribute('opacity', (0.15 + 0.85 * pr.sand).toFixed(2)); }
  glyc.forEach((d, i) => d.setAttribute('opacity', i < pr.glyc ? '1' : '0'));
  if (a1cN) a1cN.setAttribute('transform', `rotate(${a1cAng(clamp(pr.a1c, 4, 10)).toFixed(2)})`);
  if (damage) { const dm = pr.damage; damage.setAttribute('opacity', dm ? '1' : '0'); if (dm) for (const k of ['eye', 'kidney', 'nerve', 'heart']) damage.querySelector(`[data-dmg="${k}"]`)?.setAttribute('opacity', dm[k].toFixed(2)); }
  if (pen) { pen.setAttribute('opacity', pr.pen > 0 ? clamp(pr.pen * 5).toFixed(2) : '0'); pen.setAttribute('transform', lift(0, 26 * Math.pow(1 - clamp(pr.pen * 3), 3))); plunger.setAttribute('transform', lift(-5 * clamp((pr.pen - 0.25) / 0.5))); }
  const SRC = { icmr_table: 'Source: ICMR-INDIAB · Mohan, Anjana, Tandon, Natl Med J India 2023', ada_table: 'Source: ADA Standards of Care in Diabetes 2026 · Table 2.1', medline_a1c: 'Source: MedlinePlus (NIH) · Hemoglobin A1C test', who_vessels: 'Source: WHO fact sheet · Diabetes (Nov 2026)' };
  note.textContent = pr.evi.on ? SRC[pr.evi.id] : pr.label ? 'Illustration · 1 marble = 9 mg/dL' : t >= TL.duration - 6 ? 'Educational, not medical advice · ADA Standards of Care 2026 · ICMR-INDIAB 2023 · WHO' : '';
  // the clipboard page + its lit marks
  if (evi) { const E = pr.evi, B = M.evidence[E.id], wpx = M.stations.clip.w, h = wpx * B.h / B.w;
    if (eviId !== E.id) { eviImg.setAttribute('href', `evidence/${E.id}.png`); eviImg.setAttribute('height', h.toFixed(3)); eviPaper.setAttribute('height', (h + 1.2).toFixed(3)); eviId = E.id;
      eviMarks.innerHTML = B.marks.map((m) => `<rect class="evi-mark" x="${(m.x / B.w * wpx - 0.4).toFixed(3)}" y="${(m.y / B.h * h - 0.25).toFixed(3)}" width="0" height="${(m.h / B.h * h + 0.5).toFixed(3)}" rx="0.3" data-w="${(m.w / B.w * wpx + 0.8).toFixed(3)}"/>`).join(''); }
    [...eviMarks.children].forEach((r, i) => r.setAttribute('width', (+r.dataset.w * (E.lit[i] ?? 0)).toFixed(3))); }
  // immune cells, steam puffs
  pr.immune.forEach((c, i) => { const u = immuneAt(i); u.style.display = ''; u.setAttribute('transform', `${faceMat(c.p)} scale(${c.s.toFixed(3)})`); });
  for (let i = pr.immune.length; i < immunePool.length; i++) immunePool[i].style.display = 'none';
  pr.puffs.forEach((q, i) => { const c = puffAt(i), sp = iso(q.p); c.style.display = ''; c.setAttribute('cx', sp[0].toFixed(1)); c.setAttribute('cy', sp[1].toFixed(1)); c.setAttribute('r', (q.r * cam.k).toFixed(1)); c.setAttribute('opacity', q.o.toFixed(2)); });
  for (let i = pr.puffs.length; i < puffPool.length; i++) puffPool[i].style.display = 'none';
  cta.style.opacity = pr.cta.toFixed(2); cta.style.transform = `translateX(-50%) translateY(${((1 - pr.cta) * H * 0.02).toFixed(1)}px) scale(${(1.25 - 0.25 * pr.cta).toFixed(3)})`;
  const cp = camAt(t); camG.setAttribute('transform', `translate(${M.W / 2} ${M.H / 2}) scale(${cp.z.toFixed(4)}) translate(${(-cp.x).toFixed(2)} ${(-cp.y).toFixed(2)})`);
  captions(t);
}
window.seek = async (t) => { update(t); await new Promise((r) => requestAnimationFrame(() => r())); return true; };
window.META = { duration: TL.duration, fps: 60, W, H };
update(Q.has('t') ? +Q.get('t') : 0);
window.studioReady = true;
