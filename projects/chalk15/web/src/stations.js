// Fifteen chalk stations on the roof, one per repo, plus the hook board. Each station owns a floor Board (chalk ops with
// time windows), the chalk stick's path while it draws there (tips), a 3D build that rises out of the drawing (update(t)),
// a polaroid of the repo's real GitHub page, and the SFX events its picture makes. Every time comes from timeline.json.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { PAL, Board, S, pointAt, plen, resample, lerpPath, chalkMat, mkCanvas, feltTex } from './chalk.js';
import { clamp, lin, mix, eOut, eOut3, eIn, eIO, smooth, rng, noise1, pulse } from './util.js';

export const COLS = [-3.4, 0, 3.4], ROWZ = [0, -4.6, -9.2, -13.8, -18.4], HOOK = [-3.4, 4.2];
export const BW = 3.0, BH = 3.8, CARRIER_Z = 0.62;
export function stationXZ(i) { if (i === 0) return HOOK; const r = Math.floor((i - 1) / 3), k = (i - 1) % 3, c = r % 2 === 0 ? k : 2 - k; return [COLS[c], ROWZ[r]]; }
export const rowChange = (i) => i > 1 && (i - 1) % 3 === 0;
const V3 = THREE.Vector3;
const MATS = {}; const cm = (c, o) => { const k = c + JSON.stringify(o || {}); return (MATS[k] ||= chalkMat(c, o)); };
const shadowy = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const tubeOf = (pts3, r = 0.012, seg = 160) => { const path = new THREE.CurvePath(); for (let i = 1; i < pts3.length; i++) path.add(new THREE.LineCurve3(pts3[i - 1], pts3[i])); return new THREE.TubeGeometry(path, seg, r, 6, false); };
const canvasTex = (w, h, draw) => { const c = mkCanvas(w, h), g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g }; return t; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

class Station {
  constructor(i, info, ctx) {
    this.i = i; this.info = info; this.ctx = ctx; [this.cx, this.cz] = stationXZ(i);
    const B = ctx.B, p = String(i).padStart(2, '0');
    this.S = i ? B[`s${p}`] : 0; this.E = i ? B[`e${p}`] : B.hook_end; this.N = i < 15 ? B[`s${String(i + 1).padStart(2, '0')}`] : B.wrap;
    this.board = new Board(BW, BH, 330); this.group = new THREE.Group(); this.group.position.set(this.cx, 0, this.cz); this.group.add(this.board.mesh); ctx.scene.add(this.group);
    this.ops = []; this.tips = []; this.events = []; this.puffs = []; this.cam = {}; this.updates = [];
  }
  line(pts, t0, t1, o = {}) { this.ops.push({ type: 'line', pts, t0, t1, ...o }); if (o.tip !== false) this.tips.push({ t0, t1, at: (u) => pointAt(pts, o.ease ? o.ease(u) : u), c: o.c || PAL.white, lift: 0 }); return this; }
  lines(list, t0, t1, o = {}) { const L = list.map(plen), T = L.reduce((a, b) => a + b, 0); let acc = 0; list.forEach((p, k) => { const a = t0 + ((t1 - t0) * acc) / T; acc += L[k]; this.line(p, a, t0 + ((t1 - t0) * acc) / T, o); }); return this; }
  self(pts, t0, t1, o = {}) { return this.line(pts, t0, t1, { ...o, tip: false }); }
  write(s, x, z, t0, t1, o = {}) {
    const size = o.size ?? 0.1, font = o.font ?? '700 {}px Kalam'; let w = this.board.measure(s, size, font); if (o.maxW && w > o.maxW) w = o.maxW;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    this.ops.push({ type: 'text', s, x, z, t0, t1, ...o, size, font });
    if (o.tip !== false) this.tips.push({ t0, t1, at: (u) => [x0 + w * u, z - size * 0.3 + Math.sin(u * (w / size) * 8) * size * 0.2], c: o.c || PAL.white, lift: 0 });
    return w;
  }
  fill(pts, t0, t1, o = {}) { this.ops.push({ type: 'fill', pts, t0, t1, ...o }); return this; }
  fn(f, t0, t1, key) { this.ops.push({ type: 'fn', f, t0, t1, key }); return this; }
  move(pts, t0, t1, lift = 0.25) { this.tips.push({ t0, t1, at: (u) => pointAt(pts, eIO(u)), lift, c: PAL.white }); return this; }
  ev(t, sfx, gain = 1, extra = {}) { this.events.push({ t: +t.toFixed(3), sfx, gain, station: this.i, ...extra }); }
  puff(t0, x, z, o = {}) { this.puffs.push({ t0, x: this.cx + x, z: this.cz + z, seed: this.i * 100 + this.puffs.length, ...o }); this.ev(t0, 'puff', o.gain ?? 0.6); }
  draw(t) {
    const us = this.ops.map((o) => { let u = lin(t, o.t0, o.t1); if (o.ease) u = o.ease(u); if (o.vis) u *= o.vis(t); return Math.round(u * 500) / 500; });
    const key = us.join(',') + '|' + this.ops.map((o) => (o.key ? o.key(t) : '')).join('');
    if (key === this.board.key) return; this.board.key = key;
    const b = this.board; b.begin();
    this.ops.forEach((o, k) => { const u = us[k]; if (u <= 0) return;
      if (o.type === 'line') b.line(o.dyn ? o.dyn(t) : o.pts, { c: o.c, w: o.w, a: o.a ?? 1, u: o.dyn ? 1 : u, dash: o.dash, halo: o.halo ?? true });
      else if (o.type === 'text') b.text(o.s, o.x, o.z, { ...o, u });
      else if (o.type === 'fill') b.fill(o.pts, { c: o.c, a: (o.a ?? 0.5) * u });
      else o.f(b, u, t); });
    b.end();
  }
  update(t) { this.draw(t); this.updates.forEach((f) => f(t)); }
}

// ---------- the standard label: name (station colour), owner/repo, stars as GitHub shows them ----------
function label(st) {
  const r = st.info, s = st.S, b = st.board;
  st.ops.push({ type: 'text', s: r.name, x: -0.9, z: 1.04, t0: s - 0.14, t1: s + 0.3, size: 0.2, font: '800 {}px Archivo', c: PAL[r.color], maxW: 1.8 });
  // v4: owner/repo 0.066 -> 0.086 (the 360 px phone test read it at ~8 px), capped at 1.32 so the star keeps a 0.15 gap
  const pw = Math.min(1.32, b.measure(r.repo, 0.086, '600 {}px JB'));
  st.ops.push({ type: 'text', s: r.repo, x: -0.9, z: 1.26, t0: s + 0.05, t1: s + 0.45, size: 0.086, font: '600 {}px JB', c: PAL.white, a: 0.94, maxW: 1.32 });
  st.ops.push({ type: 'text', s: '★ ' + r.starsText, x: Math.max(-0.9 + pw + 0.42, 0.9), z: 1.265, t0: s + 0.25, t1: s + 0.5, size: 0.092, font: '800 {}px Archivo', c: PAL.yellow, align: 'right' });
}
// ---------- the polaroid: the repo's real GitHub page (captured 2026-12-08), dropped beside the drawing ----------
function polaroid(st, img) {
  const tex = canvasTex(768, 512, (g, w, h) => {
    g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 85, 1280, 640, 22, 22, w - 44, (w - 44) / 2);
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.strokeRect(22, 22, w - 44, (w - 44) / 2);
    g.fillStyle = '#33343a'; g.font = '700 40px Kalam'; g.textBaseline = 'alphabetic'; g.fillText('github.com/' + st.info.repo, 30, h - 40);
    g.fillStyle = 'rgba(51,52,58,0.6)'; g.font = '700 26px Kalam'; g.textAlign = 'right'; g.fillText('8 Dec 2026', w - 30, h - 44);
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.006, 0.5), [0, 1, 2, 3, 4, 5].map((k) => (k === 2 ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }) : new THREE.MeshStandardMaterial({ color: '#efece4', roughness: 0.6 }))));
  m.castShadow = true; m.receiveShadow = true; st.group.add(m);
  const [px, pz, rot] = st.polar || [-1.02, -1.72, -0.12], R = rng(st.i * 17);
  const land = st.S + 0.32, from = st.S - 0.25, side = R() < 0.5 ? -1 : 1;
  st.updates.push((t) => { const u = lin(t, from, land), e = eOut3(u); m.visible = u > 0; if (!m.visible) return;
    m.position.set(px + side * (1 - e) * 0.35, 0.006 + (1 - e) * 1.3 + Math.sin(u * 7) * 0.04 * (1 - e), pz - (1 - e) * 0.25);
    m.rotation.set((1 - e) * 0.9 * Math.sin(u * 5 + 1), rot + (1 - e) * 1.6 * side, (1 - e) * 0.6 * Math.cos(u * 4)); });
  st.ev(land, 'paper', 0.5);
}
const riseY = (t, t0, d = 0.32) => eOut3(lin(t, t0, t0 + d));

// =========================================================================================================
export function buildStations(ctx) {
  const { B, repos, shots } = ctx, out = [];
  // ---------- 0. the hook: the chalk writes "15" by itself ----------
  {
    const st = new Station(0, { name: 'hook', color: 'white' }, ctx); out.push(st);
    const one = S.rough([[-0.66, -0.36], [-0.44, -0.6], [-0.44, 0.38]], 0.008, 2), base = S.rough([[-0.64, 0.38], [-0.22, 0.39]], 0.006, 3);
    const fiveTop = S.rough([[0.5, -0.6], [0.04, -0.6], [-0.01, -0.12]], 0.008, 4), bowl = S.rough(S.circ(0.16, 0.08, 0.3, 40, -2.3, 2.55), 0.008, 5);
    st.line(one, 2.12, 2.52, { w: 0.08, ease: eIO }).line(base, 2.56, 2.74, { w: 0.08 }).line(fiveTop, 2.84, 3.12, { w: 0.08 }).line(bowl, 3.16, 3.78, { w: 0.08, ease: eIO });
    st.line(S.rough([[-0.78, 0.6], [0.62, 0.58]], 0.01, 6), 3.82, 4.02, { w: 0.045, c: PAL.yellow });
    st.write('GitHub repos', -0.08, 0.95, 4.06, 4.5, { size: 0.19, align: 'center', c: PAL.white });
    st.puff(3.8, 0.0, 0.0, { n: 30, r: 0.7, up: 0.15, size: 0.07, life: 1.0, a: 0.35 });
    st.ev(B.fifteen, 'hit', 0.9);
  }
  repos.forEach((info, k) => { const st = new Station(k + 1, info, ctx); out.push(st); });
  const st = (i) => out[i];
  const T = (i) => out[i];

  // ---------- 1. tldraw: the plan on an infinite canvas; rough boxes snap clean ----------
  {
    const s = T(1), names = ['draw', 'build', 'animate', 'cut', 'post'], C = [[-0.6, -1.18], [0.6, -1.18], [0, -0.55], [-0.6, 0.08], [0.6, 0.08]], bw = 0.92, bh = 0.4;
    const clean = C.map(([x, z]) => resample(S.rrect(x, z, bw, bh, 0.06), 90)), rough = C.map(([x, z], k) => resample(S.rough(S.rect(x + (k % 2 ? 0.03 : -0.04), z + (k % 3) * 0.02 - 0.02, bw * (0.94 + k * 0.02), bh * (1.04 - k * 0.03)), 0.025, 20 + k), 90));
    const ar = [[0, 1], [1, 2], [2, 3], [3, 4]].map(([a, b]) => { const [ax, az] = C[a], [bx, bz] = C[b]; const p0 = a === 0 ? [ax + bw / 2, az] : [ax, az + bh / 2], p1 = b === 1 ? [bx - bw / 2, bz] : [bx, bz - bh / 2]; return [p0, p1]; });
    const snapU = (t) => eOut(lin(t, B.snap, B.snap + 0.14));
    let tt = s.S + 0.12;
    C.forEach(([x, z], k) => { const d = 0.22, o = { type: 'line', pts: rough[k], t0: tt, t1: tt + d, c: PAL.white, w: 0.026, dyn: null };
      o.dyn = (t) => (lin(t, o.t0, o.t1) >= 1 ? lerpPath(rough[k], clean[k], snapU(t)) : rough[k].slice(0, Math.max(2, Math.ceil(90 * lin(t, o.t0, o.t1)))));
      o.key = (t) => (t >= B.snap ? Math.round(snapU(t) * 40) : ''); s.ops.push(o); s.tips.push({ t0: tt, t1: tt + d, at: (u) => pointAt(rough[k], u), lift: 0, c: PAL.white });
      s.write(names[k], x, z + 0.045, tt + d + 0.01, tt + d + 0.11, { size: 0.13, align: 'center', c: [PAL.pink, PAL.yellow, PAL.mint, PAL.sky, PAL.lilac][k], tip: false }); tt += d + 0.12; });
    ar.forEach(([p0, p1], k) => { const ro = S.rough([p0, p1], 0.02, 40 + k), o = { type: 'line', pts: ro, t0: tt, t1: tt + 0.08, c: PAL.yellow, w: 0.022 };
      const cl = [p0, p1], hd = (u) => { const [a, b] = S.arrow(p0[0], p0[1], p1[0], p1[1], 0.07); return b; };
      o.dyn = (t) => (t < B.snap ? partialRough(ro, lin(t, o.t0, o.t1)) : lerpPath(resample(ro, 12), resample(cl, 12), snapU(t))); o.key = (t) => (t >= B.snap ? Math.round(snapU(t) * 40) : Math.round(lin(t, o.t0, o.t1) * 40));
      s.ops.push(o); s.ops.push({ type: 'line', pts: hd(), t0: B.snap, t1: B.snap + 0.08, c: PAL.yellow, w: 0.022 }); s.tips.push({ t0: tt, t1: tt + 0.08, at: (u) => pointAt(ro, u), lift: 0, c: PAL.yellow }); tt += 0.1; });
    // snapping guides flash on the snap
    const g1 = [[-1.15, -1.18], [1.15, -1.18]], g2 = [[0, -1.5], [0, 0.35]], g3 = [[-1.15, 0.08], [1.15, 0.08]];
    [g1, g2, g3].forEach((g) => s.ops.push({ type: 'line', pts: g, t0: B.snap, t1: B.snap + 0.06, c: PAL.pink, w: 0.012, dash: [0.05, 0.04], halo: false, vis: (t) => 1 - lin(t, B.snap + 0.25, B.snap + 0.5) }));
    s.ev(B.snap, 'snap', 1);
    // the five boxes rise as chalk tiles after the snap
    const tiles = C.map(([x, z], k) => { const tex = canvasTex(384, 168, (g, w, h) => { g.fillStyle = '#f3efe6'; rr(g, 0, 0, w, h, 26); g.fill(); g.fillStyle = [PAL.pink, PAL.yellow, PAL.mint, PAL.sky, PAL.lilac][k]; g.font = '700 82px Kalam'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(names[k], w / 2, h / 2 + 6); });
      const m = new THREE.Mesh(new RoundedBoxGeometry(bw, 0.07, bh, 3, 0.03), [cm('#efe9de'), cm('#efe9de'), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), cm('#efe9de'), cm('#efe9de'), cm('#efe9de')]);
      m.position.set(x, 0.035, z); shadowy(m); s.group.add(m); return m; });
    s.updates.push((t) => tiles.forEach((m, k) => { const u = riseY(t, B.snap + 0.1 + k * 0.05, 0.3); m.visible = u > 0; m.scale.y = Math.max(0.01, u); m.position.y = 0.035 * u + (u < 1 ? 0.1 * Math.sin(Math.PI * u) : 0); }));
    s.puff(B.snap + 0.12, 0, -0.55, { n: 40, r: 0.9, up: 0.12, a: 0.35 });
    s.cam = { lz: -0.2 };
  }

  // ---------- 2. hairline: line figures on a gully-cricket pitch stand up and turn to follow the pointer ----------
  {
    const s = T(2);
    s.lines([S.rough(S.rect(0, -0.55, 0.46, 1.62), 0.01, 7)], s.S + 0.1, s.S + 0.45, { w: 0.022, c: PAL.white });
    s.lines([S.seg(-0.32, -1.18, 0.32, -1.18), S.seg(-0.32, 0.08, 0.32, 0.08), S.seg(-0.06, -1.3, -0.06, -1.24), S.seg(0, -1.3, 0, -1.24), S.seg(0.06, -1.3, 0.06, -1.24), S.seg(-0.06, 0.2, -0.06, 0.14), S.seg(0, 0.2, 0, 0.14), S.seg(0.06, 0.2, 0.06, 0.14)], s.S + 0.46, s.S + 0.78, { w: 0.016, c: PAL.yellow });
    const figs = [[0.0, 0.05, 'bat'], [0.05, -1.25, 'bowl'], [-0.78, -0.75, 'field'], [0.8, -0.35, 'field'], [-0.55, 0.1, 'keep']];
    const mat = cm('#f6f3ec'), figures = figs.map(([x, z, pose], k) => {
      const P = (a) => a.map(([px, py]) => new V3(px, py, 0)), arm = pose === 'bowl' ? [[-0.13, 0.5], [0.12, 0.25]] : pose === 'bat' ? [[-0.06, 0.24], [0.1, 0.25]] : [[-0.14, 0.3], [0.14, 0.3]];
      const legs = pose === 'bowl' ? [[-0.1, 0], [0.09, 0.02]] : [[-0.08, 0], [0.08, 0]];
      const head = Array.from({ length: 17 }, (_, j) => { const a = -Math.PI / 2 + (j / 16) * Math.PI * 2; return [0.055 * Math.cos(a), 0.475 + 0.055 * Math.sin(a) + 0.055]; });
      const path = P([legs[0], [0, 0.22], legs[1], [0, 0.22], [0, 0.42], arm[0], [0, 0.42], arm[1], [0, 0.42], ...head]);
      const g = new THREE.Group(), tube = new THREE.Mesh(tubeOf(path, 0.012, 220), mat); g.add(tube);
      if (pose === 'bat') { const bat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.012), cm(PAL.peach)); bat.position.set(0.12, 0.17, 0); bat.rotation.z = 0.35; g.add(bat); }
      shadowy(g); g.position.set(x, 0.012, z); s.group.add(g); return { g, tube, x, z, k, n: tube.geometry.index.count };
    });
    const t0 = s.S + 0.8;
    figures.forEach((f, k) => { const a = t0 + k * 0.15, b = a + 0.22; f.draw = [a, b]; f.up = [s.S + 1.75 + k * 0.06, s.S + 2.05 + k * 0.06];
      // the stick draws each figure lying flat on the floor: head toward the far side
      s.tips.push({ t0: a, t1: b, at: (u) => { const L = f.tube.geometry.parameters.path, p = L.getPointAt(Math.min(0.999, u)); return [f.x + p.x, f.z - p.y]; }, lift: 0, c: PAL.white }); });
    const ptr = S.rough([[-0.9, 0.35], [-0.2, -0.3], [0.7, -0.9], [0.95, 0.1], [0.2, 0.3], [-0.9, -0.5]], 0.05, 9);
    s.move(ptr, B.pointer - 0.08, s.N - 0.56, 0.28);
    s.updates.push((t) => { const cp = ctx.chalk ? ctx.chalk(t - 0.06) : null;
      figures.forEach((f) => { const d = lin(t, f.draw[0], f.draw[1]); f.g.visible = d > 0; if (!f.g.visible) return;
        f.tube.geometry.setDrawRange(0, Math.floor((f.n * d) / 3) * 3);
        const up = eOut3(lin(t, f.up[0], f.up[1])); f.g.rotation.x = -Math.PI / 2 * (1 - up);
        let yaw = 0; if (cp && t > B.pointer - 0.2) { const wx = cp.x - (s.cx + f.x), wz = cp.z - (s.cz + f.z); yaw = Math.atan2(wx, wz) * smooth(lin(t, B.pointer - 0.2, B.pointer + 0.15)); }
        f.g.rotation.y = yaw * up; }); });
    figures.forEach((f) => s.ev(f.up[0], 'tick', 0.4));
    s.cam = { lz: -0.25 };
  }

  // ---------- 3. p5.js: chalk code, and real p5.js paints a rangoli; a diya lights at its centre ----------
  {
    const s = T(3), code = ['for (let i = 0; i < 12; i++) {', '  rotate(TWO_PI / 12);', '  ellipse(0, -158, 46, 92);', '}'];
    let tt = s.S + 0.25; code.forEach((ln, k) => { const d = 0.18 + ln.length * 0.012; s.write(ln, -1.0, 0.1 + k * 0.105, tt, tt + d, { size: 0.074, font: '600 {}px JB', c: k === 0 || k === 3 ? PAL.pink : PAL.white }); tt += d + 0.03; });
    const R0 = ctx.rangoli; let last = -1;
    s.fn((b, u) => { if (u !== last) { R0.draw(u); last = u; } b.image(R0.canvas, 0, -0.78, 1.3, 1.3); }, B.code - 0.25, B.rangoli + 0.15, () => '');
    const diya = new THREE.Group(), clay = cm('#c8693e');
    const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.07, 0.005], [0.11, 0.04], [0.115, 0.05], [0.1, 0.045], [0.0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y)), 24), clay);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 12), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); flame.position.set(0.06, 0.09, 0);
    const glow = new THREE.PointLight('#ffb35a', 0, 2.2, 1.6); glow.position.set(0.06, 0.16, 0); diya.add(bowl, flame, glow); shadowy(bowl); diya.position.set(0, 0, -0.78); s.group.add(diya);
    s.updates.push((t) => { const u = riseY(t, B.rangoli - 0.05, 0.35); diya.visible = u > 0; diya.scale.setScalar(Math.max(0.01, u)); diya.position.y = (1 - u) * 0.2;
      const f = lin(t, B.rangoli + 0.2, B.rangoli + 0.45); flame.visible = f > 0; flame.scale.set(1 + 0.12 * noise1(t * 9, 3), (0.6 + 0.4 * f) * (1 + 0.18 * noise1(t * 11, 4)), 1); glow.intensity = f * (1.1 + 0.25 * noise1(t * 7, 5)); });
    s.puff(B.rangoli - 0.02, 0, -0.78, { n: 30, r: 0.5, up: 0.2, a: 0.35, c: [1, 0.85, 0.75] }); s.ev(B.rangoli + 0.2, 'diya', 0.6);
    s.cam = { lz: -0.3 };
  }

  // ---------- 4. Manim: a wheel rolls one turn and unrolls its circumference: pi ----------
  {
    const s = T(4), x0 = -0.95, zL = -0.35, D = 0.6, R = D / 2, tub = 0.022, roll = [B.math - 0.55, B.engine - 0.12];
    s.line(S.seg(x0 - 0.1, zL, 1.12, zL), s.S + 0.12, s.S + 0.4, { w: 0.02 });
    [0, 1, 2, 3].forEach((k) => s.line(S.seg(x0 + k * D, zL - 0.05, x0 + k * D, zL + 0.05), s.S + 0.42 + k * 0.07, s.S + 0.48 + k * 0.07, { w: 0.016 }));
    [0, 1, 2, 3].forEach((k) => s.write(String(k), x0 + k * D, zL + 0.17, s.S + 0.45 + k * 0.07, s.S + 0.52 + k * 0.07, { size: 0.08, font: '700 {}px Archivo', align: 'center', tip: false, a: 0.85 }));
    s.write('d = 1', -1.0, -1.15, s.S + 0.8, s.S + 1.1, { size: 0.1, font: 'italic 700 {}px Archivo', c: PAL.sky });
    const unroll = { type: 'line', pts: S.seg(x0, zL, x0 + Math.PI * D, zL), t0: roll[0], t1: roll[1], c: PAL.yellow, w: 0.04, ease: smooth }; s.ops.push(unroll);
    s.ops.push({ type: 'line', pts: S.seg(x0 + Math.PI * D, zL - 0.09, x0 + Math.PI * D, zL + 0.09), t0: roll[1], t1: roll[1] + 0.06, c: PAL.pink, w: 0.022 });
    s.write('π', x0 + Math.PI * D, zL + 0.26, roll[1] + 0.02, roll[1] + 0.12, { size: 0.2, font: 'italic 800 {}px Archivo', align: 'center', c: PAL.pink, tip: false });
    s.write('C = π d', 0.05, -1.15, B.engine - 0.05, B.engine + 0.25, { size: 0.15, font: 'italic 800 {}px Archivo', c: PAL.yellow });
    const wheel = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(R, tub, 12, 64), cm(PAL.yellow)), spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, R, 8), cm(PAL.white));
    spoke.position.y = -R / 2; const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), cm(PAL.pink)); dot.position.y = -R; wheel.add(ring, spoke, dot); shadowy(wheel); s.group.add(wheel);
    const cyc = Array.from({ length: 121 }, (_, k) => { const th = (k / 120) * Math.PI * 2; return new V3(x0 + R * th - R * Math.sin(th), R + tub - R * Math.cos(th), zL); });
    const trail = new THREE.Mesh(tubeOf(cyc, 0.008, 240), new THREE.MeshStandardMaterial({ color: PAL.pink, emissive: PAL.pink, emissiveIntensity: 0.25, roughness: 1 })); s.group.add(trail); const tn = trail.geometry.index.count;
    s.updates.push((t) => { const up = riseY(t, roll[0] - 0.35, 0.3), u = smooth(lin(t, roll[0], roll[1])), th = u * Math.PI * 2;
      wheel.visible = up > 0; wheel.position.set(x0 + R * th, (R + tub) * up, zL); wheel.rotation.set(0, 0, -th); wheel.scale.setScalar(Math.max(0.01, up));
      trail.visible = u > 0; trail.geometry.setDrawRange(0, Math.floor((tn * u) / 3) * 3); });
    s.ev(roll[0], 'roll', 0.5, { dur: roll[1] - roll[0] }); s.ev(roll[1], 'ding', 0.7);
    s.cam = { lz: -0.35, lx: 0.05, dist: 1.06 };
  }

  // ---------- 5. sculta: box | bevel | shell | cut → a gullak, and a coin drops in ----------
  {
    const s = T(5), W = 0.8, H = 0.5, D = 0.52, cz = -0.62;
    // the agent's prompt, then an isometric box sketch
    s.write('> make a gullak', -1.0, 0.18, s.S + 0.2, s.S + 0.85, { size: 0.085, font: '600 {}px JB', c: PAL.mint });
    const iso = [[[-0.42, -0.4], [0.18, -0.4], [0.18, -0.4 + 0.42], [-0.42, 0.02], [-0.42, -0.4]], [[-0.42, -0.4], [-0.22, -0.62], [0.38, -0.62], [0.18, -0.4]], [[0.38, -0.62], [0.38, -0.2], [0.18, 0.02]]].map((p, k) => S.rough(p.map(([x, z]) => [x, z + cz + 0.18]), 0.008, 60 + k));
    s.lines(iso, s.S + 1.0, s.S + 2.2, { w: 0.022, c: PAL.peach });
    const words = [['box', B.box], [' | bevel', B.bevel], [' | shell', B.shell], [' | cut', B.cut]]; let x = -1.0;
    words.forEach(([w, t], k) => { const ww = s.write(w, x, 0.4, t - 0.02, t + 0.18, { size: 0.1, font: '700 {}px JB', c: k % 2 ? PAL.yellow : PAL.white, tip: k === 0 }); x += ww; });
    const body = new THREE.Group(); body.position.set(-0.02, 0, cz); s.group.add(body);
    const clipTop = new THREE.Plane(new V3(0, -1, 0), H - 0.06);
    const peach = cm(PAL.peach), peachClip = chalkMat(PAL.peach, { clippingPlanes: [clipTop], clipShadows: true, side: THREE.DoubleSide });
    const boxM = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), peach), bev = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.1), peachClip);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, H - 0.08, D - 0.1), new THREE.MeshStandardMaterial({ color: '#8b4a35', roughness: 1, side: THREE.BackSide })); 
    const lid = new THREE.Mesh(new RoundedBoxGeometry(W, 0.1, D, 4, 0.045), peach), slot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.05), new THREE.MeshStandardMaterial({ color: '#3a2420', roughness: 1 }));
    slot.position.y = 0.051; lid.add(slot); [boxM, bev, inner, lid].forEach((m) => { m.position.y += H / 2; body.add(m); }); lid.position.y = H - 0.05; inner.scale.y = (H - 0.12) / (H - 0.08); inner.position.y = 0.06 + (H - 0.12) / 2; shadowy(body); inner.castShadow = false;
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.014, 28), new THREE.MeshStandardMaterial({ color: '#f2c94c', roughness: 0.35, metalness: 0.8 })); coin.castShadow = true; s.group.add(coin);
    s.updates.push((t) => {
      const u0 = riseY(t, B.box, 0.3), bevU = t >= B.bevel, shellU = lin(t, B.shell, B.shell + 0.22) * (1 - lin(t, B.shell + 0.45, B.shell + 0.62));
      body.visible = u0 > 0; body.scale.set(1, Math.max(0.01, u0), 1);
      const pop = bevU ? 1 + 0.06 * Math.exp(-(((t - B.bevel) / 0.07) ** 2)) : 1; body.scale.x = pop; body.scale.z = pop;
      boxM.visible = !bevU; bev.visible = bevU; inner.visible = bevU && t >= B.shell; lid.visible = bevU && t >= B.shell;
      clipTop.constant = t >= B.shell ? H - 0.06 : 9;
      lid.position.y = H - 0.05 + eOut(shellU) * 0.34; lid.rotation.x = -eOut(shellU) * 0.45; lid.position.z = -eOut(shellU) * 0.08;
      slot.visible = t >= B.cut; slot.scale.x = eOut(lin(t, B.cut, B.cut + 0.12));
      const cu = lin(t, B.cut + 0.04, B.cut + 0.28); coin.visible = cu > 0 && cu < 1; coin.position.set(-0.02, H + 0.95 * (1 - eIn(cu)), cz); coin.rotation.set(Math.PI / 2, 0, cu * 6);
    });
    s.puff(B.box + 0.05, -0.02, cz, { n: 36, r: 0.65, up: 0.15, a: 0.4, c: [1, 0.84, 0.72] }); s.puff(B.bevel, -0.02, cz, { n: 20, r: 0.5, up: 0.25, a: 0.3 });
    s.puff(B.cut, -0.02, cz, { y: H + 0.05, n: 18, r: 0.25, up: 0.2, a: 0.4 }); s.ev(B.shell, 'lid', 0.6); s.ev(B.cut + 0.28, 'coin', 0.9);
    s.cam = { lz: -0.3, depart: B.cut + 0.08 };
  }

  // ---------- 6. CADCraft: a 1BHK plan, auto dimensions and hatch, walls extrude ----------
  {
    const s = T(6), X0 = -1.0, X1 = 1.0, Z0 = -1.38, Z1 = 0.16, xi = -0.04, zk = -0.72, xb = 0.5;
    const walls = [[X0, Z0, X1, Z0], [X1, Z0, X1, Z1], [X1, Z1, 0.78, Z1], [0.36, Z1, X0, Z1], [X0, Z1, X0, Z0], [xi, Z0, xi, -0.42], [xi, -0.18, xi, Z1], [xi, zk, 0.2, zk], [0.42, zk, X1, zk], [xb, Z0, xb, zk]];
    s.lines(walls.slice(0, 5).map(([a, b, c, d], k) => S.rough(S.seg(a, b, c, d), 0.006, 80 + k)), s.S + 0.12, s.S + 1.05, { w: 0.03 });
    s.lines(walls.slice(5).map(([a, b, c, d], k) => S.rough(S.seg(a, b, c, d), 0.006, 90 + k)), s.S + 1.08, s.S + 1.6, { w: 0.026 });
    const doors = [S.circ(0.78, Z1, 0.42, 16, Math.PI, Math.PI * 1.5), S.circ(xi, -0.18, 0.24, 12, Math.PI * 1.5, Math.PI * 2), S.circ(0.42, zk, 0.22, 10, Math.PI, Math.PI * 1.5)];
    s.lines(doors, s.S + 1.62, s.S + 1.95, { w: 0.014, c: PAL.sky });
    [['BED', -0.52, -0.6], ['HALL', 0.48, -0.22], ['KITCHEN', 0.22, -1.02], ['BATH', 0.75, -1.02]].forEach(([w, x, z], k) => s.write(w, x, z, s.S + 1.98 + k * 0.1, s.S + 2.06 + k * 0.1, { size: 0.075, font: '700 {}px Archivo', align: 'center', c: PAL.sky, tip: false }));
    // CAD draws its own dimensions and hatch (no hand): the chalk is already on its way
    const dim = (x0, z0, x1, z1, txt, side) => { const l = [S.seg(x0, z0, x1, z1), ...S.arrow((x0 + x1) / 2, (z0 + z1) / 2, x0, z0, 0.05).slice(1), ...S.arrow((x0 + x1) / 2, (z0 + z1) / 2, x1, z1, 0.05).slice(1)]; return { l, txt, x: (x0 + x1) / 2 + side[0], z: (z0 + z1) / 2 + side[1] }; };
    const D1 = dim(X0, Z0 - 0.14, X1, Z0 - 0.14, '7500', [0, -0.04]), D2 = dim(X0 - 0.12, Z0, X0 - 0.12, Z1, '5600', [-0.02, 0]);
    [D1, D2].forEach((d, k) => { d.l.forEach((p) => s.self(p, B.dims + k * 0.12, B.dims + 0.25 + k * 0.12, { w: 0.012, c: PAL.yellow, halo: false })); });
    s.write('7500', D1.x, D1.z, B.dims + 0.2, B.dims + 0.32, { size: 0.072, font: '700 {}px JB', align: 'center', c: PAL.yellow, tip: false });
    s.ops.push({ type: 'text', s: '5600', x: D2.x - 0.04, z: D2.z, t0: B.dims + 0.3, t1: B.dims + 0.42, size: 0.072, font: '700 {}px JB', align: 'center', c: PAL.yellow, rot: -Math.PI / 2 });
    const hatch = (x0, z0, x1, z1, step = 0.07) => { const out = []; for (let k = -Math.ceil((z1 - z0) / step); k * step < x1 - x0; k++) { const a = [x0 + k * step, z1], b = [x0 + k * step + (z1 - z0), z0];
      const clip = (p, q) => { let [ax, az] = p, [bx, bz] = q; if (ax < x0) { az += (x0 - ax) * (bz - az) / (bx - ax); ax = x0; } if (bx > x1) { bz -= (bx - x1) * (bz - az) / (bx - ax); bx = x1; } return ax < bx ? [[ax, az], [bx, bz]] : null; };
      const c = clip(a, b); if (c) out.push(c); } return out; };
    [...hatch(xi + 0.03, Z0 + 0.03, xb - 0.03, zk - 0.03), ...hatch(xb + 0.03, Z0 + 0.03, X1 - 0.03, zk - 0.03, 0.05)].forEach((p, k) => s.self(p, B.hatch + k * 0.006, B.hatch + 0.06 + k * 0.006, { w: 0.009, c: PAL.pink, halo: false }));
    // the walls extrude
    const wallG = new THREE.Group(); s.group.add(wallG); const wm = cm('#f1ede4');
    walls.forEach(([a, b, c, d]) => { const len = Math.hypot(c - a, d - b), m = new THREE.Mesh(new THREE.BoxGeometry(len + 0.03, 0.24, 0.04), wm); m.position.set((a + c) / 2, 0.12, (b + d) / 2); m.rotation.y = -Math.atan2(d - b, c - a); wallG.add(m); }); shadowy(wallG);
    const ex = B.hatch + 0.12;
    s.updates.push((t) => { const u = eOut3(lin(t, ex, ex + 0.35)); wallG.visible = u > 0; wallG.scale.y = Math.max(0.01, u); });
    s.ev(B.dims, 'tick', 0.5); s.ev(B.hatch, 'scratch2', 0.4, { dur: 0.3 }); s.puff(ex, 0, -0.6, { n: 40, r: 1.0, up: 0.1, a: 0.3 }); s.ev(ex, 'rise', 0.7);
    s.cam = { lz: -0.35, depart: ex + 0.18 };
  }

  // ---------- 7. anatomy: a pressure cooker rises and opens in a quarter cutaway; the whistle blows ----------
  {
    const s = T(7), cz = -0.55;
    s.line(S.rough(S.circ(0, cz, 0.48, 48), 0.01, 70), s.S + 0.1, s.S + 0.42, { w: 0.024, c: PAL.lilac });
    const M = (c, o = {}) => chalkMat(c, { side: THREE.DoubleSide, ...o });
    const cooker = new THREE.Group(); cooker.position.set(0, 0, cz); s.group.add(cooker);
    const bodyPts = [[0, 0], [0.3, 0], [0.36, 0.04], [0.38, 0.1], [0.38, 0.4], [0.395, 0.42], [0.39, 0.43]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 48), M(PAL.lilac)); cooker.add(body);
    const lidPts = [[0, 0.5], [0.12, 0.495], [0.3, 0.465], [0.37, 0.44], [0.375, 0.425], [0.33, 0.42]].map(([x, y]) => new THREE.Vector2(x, y));
    const lid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 48), M('#d9ccf7')); cooker.add(lid);
    const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.016, 10, 48), M(PAL.pink)); gasket.rotation.x = Math.PI / 2; gasket.position.y = 0.425; cooker.add(gasket);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.12, 48), M(PAL.mint, { transparent: true, opacity: 0.85 })); water.position.y = 0.08; cooker.add(water);
    const vessel = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.14], [0.22, 0.14], [0.24, 0.16], [0.24, 0.33], [0.25, 0.34]].map(([x, y]) => new THREE.Vector2(x, y)), 36), M(PAL.yellow)); cooker.add(vessel);
    const ink = cm('#3b3d44'); const hb = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.05, 0.08, 3, 0.02), ink); hb.position.set(0.58, 0.37, 0); cooker.add(hb);
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.045, 0.07, 3, 0.02), ink); hl.position.set(0.56, 0.47, 0); cooker.add(hl);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 12), cm('#d0d0d8')); pipe.position.set(-0.02, 0.53, -0.04); cooker.add(pipe);
    const whistle = new THREE.Group(); const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.07, 18), cm(PAL.yellow)), wt = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), cm(PAL.yellow));
    wt.position.y = 0.05; whistle.add(wb, wt); whistle.position.set(-0.02, 0.585, -0.04); cooker.add(whistle);
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 14), cm(PAL.peach)); valve.position.set(-0.18, 0.495, -0.1); cooker.add(valve);
    shadowy(cooker);
    // the README's own move: the machine comes apart into its assemblies (an exploded view), each part labelled
    const parts = [[lid, 0.42, 0], [hl, 0.42, 0.2], [pipe, 0.42, 0], [valve, 0.42, 0], [gasket, 0.24, 0], [vessel, 0.26, 0], [hb, 0, 0.2], [whistle, 0.62, 0]];
    parts.forEach((p) => { p.push(p[0].position.clone()); });
    const callouts = [['lid', -0.98, -0.9, -0.34, cz - 0.16], ['gasket', 0.62, -1.18, 0.33, cz - 0.14], ['whistle', -0.92, -1.38, -0.08, cz - 0.1], ['vessel', 0.5, 0.26, 0.22, cz + 0.2]];
    const cs = B.parts + 0.25; callouts.forEach(([w, x, z, ax, az], k) => { const a = cs + k * 0.08; s.line(S.seg(x + (k % 2 ? -0.04 : 0.32), z - 0.03, ax, az), a, a + 0.07, { w: 0.012, c: PAL.white, halo: false });
      s.write(w, x, z, a + 0.07, a + 0.19, { size: 0.105, font: '700 {}px Kalam', c: [PAL.lilac, PAL.pink, PAL.yellow, PAL.peach][k], tip: false }); s.ev(a + 0.07, 'tick', 0.4); });
    s.updates.push((t) => { const u = riseY(t, s.S + 0.45, 0.4); cooker.visible = u > 0; cooker.scale.setScalar(Math.max(0.01, u)); cooker.rotation.y = (1 - u) * 1.2 - 0.2;
      const ex = eIO(lin(t, B.parts - 0.05, B.khol + 0.1));
      const blow = lin(t, B.machines, B.machines + 0.05) * (1 - lin(t, B.machines + 0.38, B.machines + 0.5));
      parts.forEach(([m, dy, dx, base]) => { m.position.set(base.x + dx * ex, base.y + dy * ex, base.z); });
      whistle.position.y += blow * (0.035 + 0.01 * Math.sin(t * 80)); });
    s.steamJets = [{ t0: B.machines, t1: B.machines + 0.42, x: s.cx - 0.02, y: 0.66, z: s.cz + cz - 0.04 }];
    s.ev(B.machines, 'whistle', 0.85, { dur: 0.45 }); s.ev(B.parts - 0.05, 'whoosh', 0.55); s.puff(s.S + 0.48, 0, cz, { n: 36, r: 0.7, up: 0.16, a: 0.4 });
    s.cam = { lz: -0.3, yaw: -0.12, dist: 0.98, lx: 0.06 };   // dist > 1 puts string 2's wire in front of the lens
  }

  // ---------- 8. logo-design-skill: a word map around "chai" → three marks → one clean badge ----------
  {
    const s = T(8), c0 = [0.25, -1.08];
    s.line(S.rough(S.circ(c0[0], c0[1], 0.17, 30), 0.008, 81), s.S + 0.1, s.S + 0.3, { w: 0.02, c: PAL.yellow });
    s.write('chai', c0[0], c0[1] + 0.05, s.S + 0.3, s.S + 0.45, { size: 0.13, align: 'center', c: PAL.yellow, tip: false });
    const words = [['garam', 0.98, -1.4], ['kulhad', -0.4, -1.38], ['subah', 1.0, -0.78], ['adda', -0.45, -0.82], ['steam', 0.3, -0.62]];
    words.forEach(([w, x, z], k) => { const a = s.S + 0.4 + k * 0.15; const dx = x - c0[0], dz = z - c0[1], L = Math.hypot(dx, dz);
      s.line(S.seg(c0[0] + (dx / L) * 0.19, c0[1] + (dz / L) * 0.19, x - (dx / L) * 0.2, z - (dz / L) * 0.06), a, a + 0.07, { w: 0.012, c: PAL.white, halo: false });
      s.write(w, x, z + 0.03, a + 0.07, a + 0.16, { size: 0.085, align: 'center', c: PAL.white, tip: false, a: 0.9 }); });
    const m1 = [S.rough(S.poly(-0.86, -0.16, -0.54, -0.16, -0.6, 0.16, -0.8, 0.16, -0.86, -0.16), 0.008, 82), S.rough(S.circ(-0.7, -0.16, 0.16, 20, Math.PI, Math.PI * 2, 0.04), 0.004, 83)];
    const m2 = [S.rough(S.circ(0, 0, 0.17, 30), 0.006, 84), S.rough([[-0.06, 0.1], [0.05, 0.02], [-0.05, -0.04], [0.06, -0.12]], 0.004, 85)];
    s.lines(m1, B.logo_ai - 0.05, B.logo_ai + 0.25, { w: 0.02, c: PAL.peach }); s.lines(m2, B.logo_ai + 0.27, B.logo_ai + 0.55, { w: 0.02, c: PAL.pink });
    s.write('C', 0.7, 0.08, B.logo_ai + 0.57, B.logo_ai + 0.72, { size: 0.32, font: '800 {}px Archivo', align: 'center', c: PAL.mint });
    s.line(S.rough(S.circ(0, 0, 0.25, 34, -2.6, 3.6), 0.012, 86), B.designer - 0.02, B.designer + 0.16, { w: 0.022, c: PAL.yellow });
    s.line(S.rough([[-0.1, 0.33], [-0.03, 0.4], [0.12, 0.28]], 0.004, 87), B.designer + 0.18, B.designer + 0.26, { w: 0.026, c: PAL.yellow });
    const face = canvasTex(512, 512, (g, w) => { g.fillStyle = PAL.pink; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.stroke();
      g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(206, 300); g.bezierCurveTo(330, 250, 170, 200, 296, 140); g.stroke(); g.beginPath(); g.moveTo(170, 330); g.lineTo(342, 330); g.stroke();
      g.fillStyle = '#fff'; g.font = '800 56px Archivo'; g.textAlign = 'center'; g.fillText('CHAI ADDA', 256, 412); });
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.045, 48), [cm('#f7f2ea'), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), cm('#f7f2ea')]); shadowy(badge); s.group.add(badge);
    const sw = [PAL.pink, PAL.yellow, PAL.ink].map((c, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24), cm(c)); shadowy(m); s.group.add(m); return m; });
    const bt = B.designer + 0.28;
    s.updates.push((t) => { const u = eOut3(lin(t, bt, bt + 0.4)); badge.visible = u > 0; badge.position.set(mix(0, 0.05, u), 0.03 + u * 0.32, mix(0, -0.1, u)); badge.rotation.set(mix(0, 1.25, u), 0, 0); badge.scale.setScalar(Math.max(0.01, mix(0.6, 1, u)));
      sw.forEach((m, k) => { const v = eOut3(lin(t, bt + 0.2 + k * 0.07, bt + 0.45 + k * 0.07)); m.visible = v > 0; m.position.set(0.5 + k * 0.15, 0.015, 0.25); m.scale.setScalar(Math.max(0.01, v)); }); });
    s.puff(bt, 0, 0, { n: 30, r: 0.5, up: 0.25, a: 0.35, c: [1, 0.85, 0.92] }); s.ev(bt, 'rise', 0.7);
    s.cam = { lz: -0.35 };
  }

  // ---------- 9. awesome-design-md: one DESIGN.md restyles three mismatched shop signs ----------
  {
    const s = T(9), xs = [-0.68, 0, 0.68], zs = -0.05;
    const looks = [['KIRANA', '#f4d35e', '#c0392b', '700 74px Georgia', 0], ['PAAN', '#5aa469', '#ffffff', '700 96px Kalam', 30], ['SALON', '#5b8def', '#ffffff', 'italic 800 80px Archivo', 70]];
    xs.forEach((x, k) => s.line(S.rough(S.rect(x, zs + 0.05, 0.6, 0.12), 0.01, 90 + k), s.S + 0.12 + k * 0.18, s.S + 0.28 + k * 0.18, { w: 0.02, c: PAL.white }));
    const signs = looks.map(([w, bg, fg, font, rad], k) => {
      const front = canvasTex(512, 280, (g, W, H) => { g.fillStyle = bg; rr(g, 0, 0, W, H, rad); g.fill(); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, W / 2, H / 2 + 6); });
      const back = canvasTex(512, 280, (g, W, H) => { g.fillStyle = PAL.pink; rr(g, 8, 8, W - 16, H - 16, 44); g.fill(); g.fillStyle = '#ffffff'; g.font = '800 92px Archivo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, W / 2, H / 2 + 4); });
      const g = new THREE.Group(), panel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.03), [cm('#e8e2d6'), cm('#e8e2d6'), cm('#e8e2d6'), cm('#e8e2d6'), new THREE.MeshStandardMaterial({ map: front, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: back, roughness: 0.9 })]);
      panel.position.y = 0.36; g.add(panel); [-0.22, 0.22].forEach((lx) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), cm('#d8d2c4')); l.position.set(lx, 0.1, 0); g.add(l); });
      shadowy(g); g.position.set(xs[k], 0, zs); s.group.add(g); return { g, panel }; });
    const sheet = canvasTex(512, 640, (g, W, H) => { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H); g.fillStyle = '#25282e'; g.font = '800 54px JB'; g.fillText('# DESIGN.md', 34, 84);
      g.font = '600 32px JB'; [['color:', PAL.pink, 'pink'], ['text:', '#ffffff', 'white'], ['font:', null, 'Archivo 800'], ['radius:', null, '16px']].forEach(([k, c, v], i) => { const y = 180 + i * 96; g.fillStyle = '#5b5e66'; g.fillText(k, 34, y); if (c) { g.fillStyle = c; g.strokeStyle = '#25282e'; g.lineWidth = 3; g.beginPath(); g.arc(214, y - 11, 18, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#25282e'; g.fillText(v, c ? 248 : 200, y); });
      g.fillStyle = '#9aa0aa'; g.font = '600 26px JB'; g.fillText('one file, every screen', 34, 590); });
    const doc = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.78), [0, 1, 2, 3, 4, 5].map((k) => (k === 2 ? new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.7 }) : cm('#efece4')))); shadowy(doc); s.group.add(doc);
    const arrows = xs.map((x, k) => S.rough([[0, -0.55], [x * 0.85, zs - 0.12]], 0.01, 95 + k)); s.lines(arrows, B.file + 0.3, B.ui - 0.08, { w: 0.016, c: PAL.pink });
    s.updates.push((t) => {
      signs.forEach(({ g, panel }, k) => { const u = riseY(t, s.S + 0.4 + k * 0.18, 0.32); g.visible = u > 0; g.scale.set(1, Math.max(0.01, u), 1);
        const f = eIO(lin(t, B.ui + k * 0.12, B.ui + 0.32 + k * 0.12)); panel.rotation.y = Math.PI * f; panel.position.y = 0.36 + Math.sin(Math.PI * f) * 0.06;
        const hop = Math.max(0, Math.sin(Math.PI * lin(t, B.jaisa, B.jaisa + 0.3))); g.position.y = hop * 0.08; });
      const d = lin(t, B.file - 0.3, B.file); doc.visible = d > 0; doc.position.set(0, 0.37 * eOut3(d) + (1 - eOut3(d)) * 1.6, -0.98); doc.rotation.set(1.15 * eOut3(d) - 0.3 * (1 - d), (1 - d) * 0.8, 0); });
    s.ev(B.file, 'paper', 0.8); signs.forEach((_, k) => s.ev(B.ui + k * 0.12, 'flip', 0.6));
    s.cam = { lz: -0.4, pitch: -0.08 };
  }

  // ---------- 10. oil-ui: three directions of one screen, side by side; one gets the tick ----------
  {
    const s = T(10), xs = [-0.66, 0, 0.66];
    s.lines([S.rough(S.rrect(0, -0.62, 0.42, 0.78, 0.07), 0.008, 100), S.seg(-0.12, -0.82, 0.12, -0.82), S.seg(-0.14, -0.62, 0.14, -0.62), S.rough(S.rrect(0, -0.38, 0.26, 0.08, 0.04), 0.005, 101)], s.S + 0.12, s.S + 0.85, { w: 0.02 });
    const dirs = [(g, W, H) => { g.fillStyle = '#f6f5f1'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1f24'; g.font = '300 64px Archivo'; g.fillText('Chai', 40, 150); g.fillStyle = '#9a9ca3'; g.font = '400 26px Archivo'; g.fillText('masala · 120 ml', 42, 196); g.strokeStyle = '#1e1f24'; g.lineWidth = 3; rr(g, 40, H - 150, W - 80, 70, 35); g.stroke(); g.fillStyle = '#1e1f24'; g.font = '500 30px Archivo'; g.textAlign = 'center'; g.fillText('Order', W / 2, H - 104); },
      (g, W, H) => { g.fillStyle = '#16171b'; g.fillRect(0, 0, W, H); g.fillStyle = PAL.yellow; g.font = '900 120px Archivo'; g.fillText('CHAI', 28, 210); g.fillStyle = '#ffffff'; g.font = '800 34px Archivo'; g.fillText('masala, kadak', 32, 262); g.fillStyle = PAL.yellow; rr(g, 30, H - 170, W - 60, 96, 48); g.fill(); g.fillStyle = '#16171b'; g.font = '900 40px Archivo'; g.textAlign = 'center'; g.fillText('ORDER ₹20', W / 2, H - 108); },
      (g, W, H) => { g.fillStyle = PAL.pink; g.fillRect(0, 0, W, H); g.fillStyle = '#fff6fa'; rr(g, 36, 60, W - 72, 300, 40); g.fill(); g.strokeStyle = '#25282e'; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2 - 60, 150); g.lineTo(W / 2 - 44, 290); g.lineTo(W / 2 + 44, 290); g.lineTo(W / 2 + 60, 150); g.stroke(); g.fillStyle = '#25282e'; g.font = '700 46px Kalam'; g.textAlign = 'center'; g.fillText('chai time!', W / 2, 440); g.fillStyle = PAL.mint; rr(g, 50, H - 160, W - 100, 86, 43); g.fill(); g.fillStyle = '#25282e'; g.font = '800 34px Archivo'; g.fillText('order', W / 2, H - 104); }];
    const phones = dirs.map((d, k) => { const tex = canvasTex(360, 720, d), g = new THREE.Group();
      const body = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.9, 0.05, 4, 0.05), cm('#2b2d33')), scr = new THREE.Mesh(new THREE.PlaneGeometry(0.41, 0.82), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 }));
      scr.position.z = 0.026; body.add(scr); body.position.y = 0.47; g.add(body); shadowy(g); g.position.set(xs[k], 0, -0.62); g.rotation.x = -0.28; s.group.add(g); return { g, body, scr }; });
    ['A', 'B', 'C'].forEach((w, k) => s.write(w, xs[k], 0.12, B.teen + 0.05 + k * 0.1, B.teen + 0.13 + k * 0.1, { size: 0.12, font: '800 {}px Archivo', align: 'center', c: PAL.white, tip: false, a: 0.85 }));
    s.line(S.rough([[-0.12, 0.3], [-0.03, 0.4], [0.16, 0.2]], 0.004, 102), B.dikhata - 0.02, B.dikhata + 0.12, { w: 0.034, c: PAL.yellow });
    s.updates.push((t) => phones.forEach(({ g, body, scr }, k) => { const t0 = B.teen - 0.05 + k * 0.12, u = eOut3(lin(t, t0, t0 + 0.32)); g.visible = u > 0; g.scale.setScalar(Math.max(0.01, u)); g.position.x = mix(0, xs[k], u);
      const pick = eOut3(lin(t, B.dikhata + 0.1, B.dikhata + 0.4)); if (k === 1) { body.position.y = 0.47 + pick * 0.12; body.position.z = pick * 0.12; } else { scr.material.emissiveIntensity = 0.25 * (1 - 0.6 * pick); g.scale.multiplyScalar(1 - 0.06 * pick); } }));
    s.ev(B.teen - 0.05, 'pop', 0.5); s.ev(B.teen + 0.07, 'pop', 0.5); s.ev(B.teen + 0.19, 'pop', 0.5); s.ev(B.dikhata + 0.1, 'ding', 0.6);
    s.cam = { lz: -0.4, pitch: -0.1 };
  }

  // ---------- 11. bang-motion: plain "text", then DHAMAKA punches in letter by letter ----------
  {
    const s = T(11), word = 'DHAMAKA!', font = ctx.font3d, cols = [PAL.pink, PAL.yellow, PAL.sky, PAL.mint, PAL.pink, PAL.yellow, PAL.lilac, PAL.white];
    s.write('text', -0.15, -0.5, s.S + 0.2, s.S + 0.55, { size: 0.12, c: PAL.white });
    s.ops[s.ops.length - 1].vis = (t) => 1 - lin(t, B.dhamaka - 0.14, B.dhamaka - 0.02);
    const letters = []; let x = 0; const geos = [...word].map((ch) => { const g = new TextGeometry(ch, { font, size: 0.21, depth: 0.085, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 2 }); g.computeBoundingBox(); return g; });
    const widths = geos.map((g) => g.boundingBox.max.x - g.boundingBox.min.x + 0.03), total = widths.reduce((a, b) => a + b, 0);
    x = -total / 2; geos.forEach((g, k) => { const m = new THREE.Mesh(g, cm(cols[k])); shadowy(m); const holder = new THREE.Group(); holder.add(m); m.position.x = -g.boundingBox.min.x; holder.position.set(x, 0, -0.55); x += widths[k]; s.group.add(holder);
      letters.push({ holder, t0: B.dhamaka - 0.12 + k * 0.044 + (k === 7 ? 0.03 : 0), x: holder.position.x }); });
    letters.forEach((l, k) => { s.ev(l.t0 + 0.1, 'thump', k === 7 ? 1 : 0.75); s.puff(l.t0 + 0.1, l.x + widths[k] / 2, -0.5, { n: 14, r: 0.3, up: 0.12, a: 0.45, size: 0.05, life: 0.8, gain: 0 }); });
    const burst = Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * Math.PI * 2, r0 = 0.62 + (k % 2) * 0.08; return S.seg(Math.cos(a) * r0 * 1.5, -0.5 + Math.sin(a) * r0 * 0.75, Math.cos(a) * (r0 + 0.2) * 1.5, -0.5 + Math.sin(a) * (r0 + 0.2) * 0.75); });
    burst.forEach((p, k) => s.self(p, B.dhamaka + 0.3 + k * 0.012, B.dhamaka + 0.38 + k * 0.012, { w: 0.022, c: k % 2 ? PAL.yellow : PAL.pink }));
    s.updates.push((t) => letters.forEach((l) => { const u = lin(t, l.t0, l.t0 + 0.12), e = eOut(u); l.holder.visible = u > 0; const sc = mix(3.4, 1, e); l.holder.scale.setScalar(sc); l.holder.position.y = (1 - e) * 1.4; l.holder.rotation.set(-0.12, 0, (1 - e) * 0.3);
      const sq = Math.exp(-(((t - l.t0 - 0.12) / 0.035) ** 2)); l.holder.scale.y = sc * (1 - 0.22 * sq); }));
    s.shake = letters.map((l) => l.t0 + 0.12);
    s.cam = { lz: -0.35, pitch: -0.12, dist: 0.98 };
  }

  // ---------- 12. matter-js: a carrom break, simulated by the real matter-js ----------
  {
    const s = T(12), sim = ctx.carrom, bz = -0.5, side = 1.74, shoot = B.physics - 0.32;
    const surf = canvasTex(1024, 1024, (g, W) => { g.fillStyle = '#efe0bd'; g.fillRect(0, 0, W, W); const k = W / side; g.strokeStyle = '#7a4b3a'; g.lineWidth = 5;
      const P = (x) => W / 2 + x * k; g.beginPath(); g.arc(W / 2, W / 2, 0.17 * k, 0, 7); g.stroke(); g.beginPath(); g.arc(W / 2, W / 2, 0.04 * k, 0, 7); g.stroke();
      [[0, 0.56], [0, -0.56], [0.56, 0], [-0.56, 0]].forEach(([x, y]) => { const hor = Math.abs(y) > 0; g.strokeRect(P(hor ? -0.47 : x - 0.035), P(hor ? y - 0.035 : -0.47), hor ? 0.94 * k : 0.07 * k, hor ? 0.07 * k : 0.94 * k); });
      g.fillStyle = '#2a2225'; sim.pockets.forEach(([x, y]) => { g.beginPath(); g.arc(P(x), P(y), 0.075 * k, 0, 7); g.fill(); });
      g.strokeStyle = '#c0392b'; g.lineWidth = 4; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { g.beginPath(); g.moveTo(P(sx * 0.3), P(sy * 0.3)); g.lineTo(P(sx * 0.6), P(sy * 0.6)); g.stroke(); }); });
    const board = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(side, 0.04, side), [cm('#d9c49a'), cm('#d9c49a'), new THREE.MeshStandardMaterial({ map: surf, roughness: 0.75 }), cm('#d9c49a'), cm('#d9c49a'), cm('#d9c49a')]); slab.position.y = 0.02; board.add(slab);
    const rim = cm(PAL.mint); [[0, -side / 2 - 0.04, side + 0.16, 0.08], [0, side / 2 + 0.04, side + 0.16, 0.08], [-side / 2 - 0.04, 0, 0.08, side], [side / 2 + 0.04, 0, 0.08, side]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), rim); m.position.set(x, 0.035, z); board.add(m); });
    board.position.set(0, 0, bz); shadowy(board); s.group.add(board);
    const mats = { white: cm('#f6f3ec'), black: cm('#2c2a2f'), queen: cm(PAL.red), striker: cm(PAL.sky) };
    const coins = sim.bodies.map((o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r, o.r, o.kind === 'striker' ? 0.022 : 0.018, 28), mats[o.kind]); m.castShadow = true; board.add(m); return { m, o }; });
    s.lines([S.rough(S.rect(0, bz, side + 0.1, side + 0.1), 0.01, 110)], s.S + 0.08, s.S + 0.45, { w: 0.02, c: PAL.mint });
    s.updates.push((t) => { const u = riseY(t, s.S + 0.45, 0.3); board.visible = u > 0; board.scale.set(1, Math.max(0.01, u), 1);
      const f = Math.floor((t - shoot) * 60);
      coins.forEach(({ m, o }, k) => { const drop = eOut3(lin(t, s.S + 0.7 + k * 0.012, s.S + 0.85 + k * 0.012)); m.visible = drop > 0; const st = clamp(f, 0, sim.steps - 1), fr = o.frames;
        let x = fr[st * 3], y = fr[st * 3 + 1]; if (t < shoot) { x = fr[0]; y = fr[1]; }
        const gone = o.pocket >= 0 && f >= o.pocket; const sink = gone ? lin(f, o.pocket, o.pocket + 8) : 0;
        m.position.set(x, 0.05 + (1 - drop) * 0.4 - sink * 0.05, y); m.scale.setScalar(1 - sink * 0.7); m.visible = drop > 0 && sink < 1; m.rotation.y = fr[st * 3 + 2]; }); });
    const seen = new Set(); sim.contacts.forEach((c) => { const t = shoot + c.step / 60; const key = Math.round(t * 30); if (seen.has(key)) return; seen.add(key); s.ev(t, 'clack', clamp(c.v / 30, 0.25, 1)); });
    s.move([[0.35, 0.3], [0.06, bz + 0.56 + 0.1]], shoot - 0.36, shoot - 0.02, 0.06); s.ev(shoot, 'flick', 0.7); sim.bodies.forEach((o) => { if (o.pocket >= 0) s.ev(shoot + o.pocket / 60, 'pocket', 0.6); });
    s.polar = [-1.05, -1.78, -0.1];
    s.cam = { lz: -0.3, pitch: 0.12, dist: 1.02, depart: s.N - 0.45 };
  }

  // ---------- 13. FilmCraft: a chalk timeline; clips of earlier stations snap in; a razor cut ----------
  {
    const s = T(13), lanes = [['V2', -1.28], ['V1', -0.9], ['A1', -0.52]], x0 = -0.8, x1 = 1.12;
    s.line(S.seg(x0, -1.58, x1, -1.58), s.S + 0.1, s.S + 0.3, { w: 0.014 });
    for (let k = 0; k <= 8; k++) s.line(S.seg(x0 + (k * (x1 - x0)) / 8, -1.58, x0 + (k * (x1 - x0)) / 8, -1.53 + (k % 2 ? 0.02 : -0.02)), s.S + 0.3 + k * 0.02, s.S + 0.32 + k * 0.02, { w: 0.01, tip: false, halo: false });
    ['0:00', '0:15', '0:30', '0:45'].forEach((w, k) => s.write(w, x0 + (k * (x1 - x0)) / 3.6, -1.64, s.S + 0.35 + k * 0.05, s.S + 0.42 + k * 0.05, { size: 0.05, font: '600 {}px JB', c: PAL.white, tip: false, a: 0.8 }));
    lanes.forEach(([w, z], k) => { s.line(S.rough(S.rect((x0 + x1) / 2, z, x1 - x0, 0.26), 0.006, 120 + k), s.S + 0.45 + k * 0.22, s.S + 0.65 + k * 0.22, { w: 0.016, c: PAL.lilac }); s.write(w, -1.08, z + 0.03, s.S + 0.62 + k * 0.22, s.S + 0.68 + k * 0.22, { size: 0.07, font: '700 {}px JB', c: PAL.lilac, tip: false }); });
    const thumb = (src, u0, v0, u1, v1) => { const t = src.board.tex.clone(); t.userData = { thumb: true }; t.needsUpdate = true; t.offset.set(u0, v0); t.repeat.set(u1 - u0, v1 - v0); return t; };
    const vMap = (z) => 1 - (z + BH / 2) / BH;
    const clips = [[0, -0.9, 0.5, T(1), PAL.pink], [1, -0.9, 0.52, T(3), PAL.mint], [2, -0.9, 0.5, T(11), PAL.yellow], [3, -1.28, 0.55, null, PAL.yellow], [4, -0.52, 1.6, null, PAL.mint]];
    const meshes = clips.map(([k, z, w, src, c]) => { let top;
      if (src) top = new THREE.MeshStandardMaterial({ map: thumb(src, 0.13, vMap(0.35), 0.87, vMap(-1.6)), roughness: 1 });
      else if (k === 3) top = new THREE.MeshStandardMaterial({ map: canvasTex(256, 96, (g, W, H) => { g.fillStyle = PAL.yellow; g.fillRect(0, 0, W, H); g.fillStyle = '#25282e'; g.font = '800 60px Archivo'; g.textAlign = 'center'; g.fillText('15', W / 2, 70); }), roughness: 1 });
      else top = new THREE.MeshStandardMaterial({ map: canvasTex(640, 96, (g, W, H) => { g.fillStyle = '#5fbf9f'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1d4e40'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < W; x += 4) { const a = (Math.abs(Math.sin(x * 0.05) * Math.sin(x * 0.013)) * 0.8 + 0.1) * H * 0.42; g.moveTo(x, H / 2 - a); g.lineTo(x, H / 2 + a); } g.stroke(); }), roughness: 1 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.035, 0.2), [cm(c), cm(c), top, cm(c), cm(c), cm(c)]); shadowy(m); s.group.add(m); return { m, z, w }; });
    const slots = [x0 + 0.27, x0 + 0.79, x0 + 1.31, x0 + 0.32, x0 + 0.85];
    const razorX = x0 + 0.95;
    s.updates.push((t) => { meshes.forEach(({ m, z, w }, k) => { const t0 = B.rust2 - 0.25 + k * 0.13, u = eOut(lin(t, t0, t0 + 0.28)); m.visible = u > 0; if (u > 0 && m.material[2].map.userData.thumb) m.material[2].map.needsUpdate = true; m.position.set(mix(1.9, slots[k], u), 0.02 + (1 - u) * 0.15, z);
      if (k === 1) { const c = lin(t, B.editor, B.editor + 0.12); m.scale.x = 1; m.position.x += c * 0.05; } }); });
    const cutHalf = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.05, 0.24), new THREE.MeshBasicMaterial({ color: PAL.pink })); s.group.add(cutHalf);
    s.ops.push({ type: 'line', pts: S.seg(x0, -1.62, x0, -0.36), t0: B.rust2 + 0.4, t1: B.rust2 + 0.5, c: PAL.pink, w: 0.016, dyn: null, halo: false });
    const ph = s.ops[s.ops.length - 1]; const phX = (t) => mix(x0, razorX, smooth(lin(t, B.rust2 + 0.5, B.editor))); ph.dyn = (t) => [[phX(t), -1.62], [phX(t), -0.36]]; ph.key = (t) => Math.round(phX(t) * 200);
    s.ops.push({ type: 'line', pts: S.poly(-0.05, -1.72, 0.05, -1.72, 0, -1.64, -0.05, -1.72), t0: B.rust2 + 0.4, t1: B.rust2 + 0.5, c: PAL.pink, w: 0.02, dyn: (t) => S.poly(phX(t) - 0.05, -1.72, phX(t) + 0.05, -1.72, phX(t), -1.64, phX(t) - 0.05, -1.72), key: (t) => Math.round(phX(t) * 200) });
    s.updates.push((t) => { const c = lin(t, B.editor - 0.02, B.editor + 0.05) * (1 - lin(t, B.editor + 0.4, B.editor + 0.6)); cutHalf.visible = c > 0; cutHalf.position.set(razorX, 0.04, -0.9); cutHalf.scale.y = c; });
    s.move([[1.05, 0.2], [razorX + 0.02, -0.98]], B.editor - 0.35, B.editor - 0.02, 0.18);
    s.line(S.seg(razorX, -1.06, razorX, -0.74), B.editor - 0.02, B.editor + 0.06, { w: 0.02, c: PAL.pink });
    meshes.forEach((_, k) => s.ev(B.rust2 + 0.03 + k * 0.13, 'snap', 0.45)); s.ev(B.editor, 'snip', 1);
    s.cam = { lz: -0.55 };
  }

  // ---------- 14. HyperFrames: write HTML on a card, it becomes frames, then a playing MP4 tile ----------
  {
    const s = T(14), code = ['<div class="trek">', '  <h1>15</h1>', '</div>'];
    const card = canvasTex(640, 400, () => {}), cg = card.userData.g;
    const drawCard = (u) => { const g = cg, W = 640, H = 400; g.fillStyle = '#23262c'; g.fillRect(0, 0, W, H); g.font = '600 50px JB'; let acc = 0; const tot = code.join('').length;
      let cx = 70, cy = 120; code.forEach((ln, k) => { const n = clamp(Math.floor(u * tot - acc), 0, ln.length); acc += ln.length; g.fillStyle = '#5b606b'; g.fillText(String(k + 1), 18, 120 + k * 95);
        g.fillStyle = k === 1 ? PAL.yellow : PAL.sky; g.fillText(ln.slice(0, n), 70, 120 + k * 95); if (n > 0) { cx = 70 + g.measureText(ln.slice(0, n)).width; cy = 120 + k * 95; } });
      if (u < 1) { g.fillStyle = PAL.white; g.fillRect(cx + 3, cy - 42, 5, 52); } card.needsUpdate = true; };
    let lastU = -1;
    const cardM = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.56, 0.03, 3, 0.02), [cm('#e8e2d6'), cm('#e8e2d6'), cm('#e8e2d6'), cm('#e8e2d6'), new THREE.MeshStandardMaterial({ map: card, roughness: 0.6, emissive: '#ffffff', emissiveMap: card, emissiveIntensity: 0.2 }), cm('#e8e2d6')]);
    const cardG = new THREE.Group(); cardM.position.y = 0.34; cardG.add(cardM); cardG.position.set(0, 0, -0.75); cardG.rotation.x = -0.35; shadowy(cardG); s.group.add(cardG);
    const frameTex = (k) => canvasTex(256, 160, (g, W, H) => { g.fillStyle = '#1b1d22'; g.fillRect(0, 0, W, H); g.fillStyle = PAL.yellow; const sc = 0.4 + 0.6 * (k / 5); g.font = `800 ${Math.round(90 * sc)}px Archivo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.3 + 0.7 * (k / 5); g.fillText('15', W / 2, H / 2); g.globalAlpha = 1; g.fillStyle = '#7f8590'; g.font = '600 16px JB'; g.textAlign = 'left'; g.fillText('f' + (k * 12), 10, 22); });
    const frames = Array.from({ length: 6 }, (_, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.19, 0.012), [cm('#ddd'), cm('#ddd'), cm('#ddd'), cm('#ddd'), new THREE.MeshStandardMaterial({ map: frameTex(k), roughness: 0.6 }), cm('#ddd')]); shadowy(m); s.group.add(m); return m; });
    const vid = canvasTex(360, 640, () => {}), vg = vid.userData.g;
    const drawVid = (t) => { const g = vg, W = 360, H = 640; g.fillStyle = '#1b1d22'; g.fillRect(0, 0, W, H); const p = (t * 1.6) % 1, b = Math.abs(Math.sin(p * Math.PI)); g.fillStyle = PAL.yellow; g.font = `800 ${Math.round(150 + 30 * b)}px Archivo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('15', W / 2, H * 0.42 - b * 30);
      g.fillStyle = PAL.white; g.font = '700 34px Kalam'; g.fillText('GitHub repos', W / 2, H * 0.62); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo(W / 2 - 26, H * 0.8 - 30); g.lineTo(W / 2 + 32, H * 0.8); g.lineTo(W / 2 - 26, H * 0.8 + 30); g.closePath(); g.fill(); vid.needsUpdate = true; };
    const tile = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.71, 0.03, 3, 0.03), [cm('#2b2d33'), cm('#2b2d33'), cm('#2b2d33'), cm('#2b2d33'), new THREE.MeshStandardMaterial({ map: vid, roughness: 0.4, emissive: '#ffffff', emissiveMap: vid, emissiveIntensity: 0.45 }), cm('#2b2d33')]); shadowy(tile); s.group.add(tile);
    s.write('MP4', 0.55, 0.22, B.mp4 + 0.02, B.mp4 + 0.2, { size: 0.14, font: '800 {}px Archivo', c: PAL.sky, tip: true });
    s.write('HTML', -0.95, 0.22, B.html - 0.1, B.html + 0.12, { size: 0.12, font: '800 {}px Archivo', c: PAL.yellow, tip: true });
    s.move([[-0.4, 0.15], [0.2, -0.55], [0.35, -0.3]], B.html + 0.14, B.likho + 0.35, 0.3);
    s.updates.push((t) => {
      const u0 = riseY(t, s.S + 0.2, 0.35), split = eIO(lin(t, B.mp4 - 0.05, B.mp4 + 0.35)), merge = eIO(lin(t, B.pao - 0.1, B.pao + 0.22));
      cardG.visible = u0 > 0 && split < 0.5; cardG.scale.setScalar(1.45 * Math.max(0.01, u0) * (1 - split * 0.5));
      const cu = Math.round(lin(t, s.S + 0.5, B.likho + 0.3) * 120) / 120; if (cu !== lastU) { drawCard(cu); lastU = cu; }
      frames.forEach((m, k) => { const v = split * (1 - merge); m.visible = v > 0.01; const fx = mix(0, -0.925 + k * 0.37, v), fy = 0.46 + Math.sin(k * 0.9) * 0.02 * v; m.position.set(fx, mix(0.46, fy, v) * (1 - merge) + 0.5 * merge, -0.75 + 0.1 * v); m.rotation.set(-0.35, (k - 2.5) * 0.12 * v, 0); m.scale.setScalar(1.3 * Math.max(0.01, 1 - merge * 0.6)); });
      tile.visible = merge > 0; tile.position.set(0, 0.54 + 0.04 * merge, -0.55); tile.rotation.set(-0.3, 0, 0); tile.scale.setScalar(1.3 * Math.max(0.01, merge)); if (merge > 0) drawVid(t - B.pao); });
    s.ev(B.mp4, 'shutter', 0.8); s.ev(B.pao, 'whoosh', 0.5);
    s.cam = { lz: -0.4, pitch: -0.08 };
  }

  // ---------- 15. Remotion: <Ball x={frame}/> in chalk, a flipbook of frames flips into motion ----------
  {
    const s = T(15), n = 16;
    s.write('<Ball x={frame * 8} />', -1.0, 0.22, s.S + 0.2, B.react + 0.3, { size: 0.085, font: '600 {}px JB', c: PAL.sky });
    const pageTex = (k) => canvasTex(384, 256, (g, W, H) => { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(0,0,0,0.08)'; g.strokeRect(1, 1, W - 2, H - 2); const x = 60 + (k / (n - 1)) * (W - 120), y = H * 0.62 - Math.abs(Math.sin((k / (n - 1)) * Math.PI * 2)) * 90;
      g.fillStyle = PAL.pink; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.strokeStyle = '#25282e'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, H * 0.62 + 28); g.lineTo(W - 20, H * 0.62 + 28); g.stroke(); g.fillStyle = '#5b5e66'; g.font = '600 22px JB'; g.fillText('frame ' + k * 8, 16, 30); });
    const book = new THREE.Group(); book.position.set(-0.36, 0.04, -0.72); s.group.add(book);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.03, 0.52), cm(PAL.yellow)); cover.position.set(0.36, -0.015, 0); book.add(cover);
    const pages = Array.from({ length: n }, (_, k) => { const piv = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.48), new THREE.MeshStandardMaterial({ map: pageTex(n - 1 - k), roughness: 0.8, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.x = 0.36; piv.add(m); piv.position.y = 0.002 + k * 0.0025; book.add(piv); return piv; });
    shadowy(book);
    const flip0 = B.videos - 0.15;
    s.updates.push((t) => { const u = riseY(t, B.react - 0.1, 0.32); book.visible = u > 0; book.scale.setScalar(Math.max(0.01, u)); book.rotation.y = 0.0;
      pages.forEach((p, k) => { const idx = n - 1 - k, a = flip0 + idx * 0.033, f = eIO(lin(t, a, a + 0.12)); p.rotation.z = Math.PI * f * 0.985; p.position.y = 0.002 + k * 0.0025 + Math.sin(Math.PI * f) * 0.12; }); });
    s.ev(flip0, 'flip', 0.9, { dur: n * 0.033 + 0.12 }); s.puff(B.react, 0, -0.72, { n: 24, r: 0.5, up: 0.15, a: 0.3 });
    s.cam = { lz: -0.35, yaw: 0.12, lx: -0.1 };   // swings the water tank (back-east corner) out of frame
  }

  // labels + polaroids for the fifteen
  for (let i = 1; i <= 15; i++) { label(T(i)); polaroid(T(i), shots[i - 1]); }
  return out;
}
// a rough line drawn up to u, keeping its jitter (resampled from the head)
function partialRough(p, u) { const L = plen(p) * u, out = [p[0]]; let acc = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d > L) { const f = (L - acc) / d; out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]); break; } acc += d; out.push(p[i]); } return out.length < 2 ? [p[0], p[0]] : out; }
