// The machine's model: one deterministic simulation per section, stepped at 120 Hz and stored at 60 fps, so seek(t)
// only reads arrays. Blood sugar = 9 mg/dL per circulating marble (marbles not stored in a cabinet). The press stamps a
// key at a rate set by blood sugar (none at or below fasting level, none when broken); a key docks in the first free lock
// it passes, turns, and holds that cabinet's gate open for ACT seconds; a marble reaching an open gate goes in.
export const MG_PER_MARBLE = 9;
const hash = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const lerp3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

export function buildCircuit(M) {
  // the circuit as segments: each {from, to, speed, kind}; marbles walk them in order (with branch points at the gates)
  const R = M.routes, MR = M.MR, MY = M.MY;
  const segs = [];
  const roll = (a, b, v = 150) => segs.push({ a, b, v, kind: 'roll' });
  const drop = (a, b) => segs.push({ a, b, v: 0, dur: Math.max(0.12, Math.sqrt(Math.max(1, a[2] - b[2]) / 900) * 1.4), kind: 'drop' });
  const hop = M.hopper, spout = [hop.x, MY, hop.z0 - 6];
  drop([hop.x, MY, hop.z1 + 4], spout);                 // 0: into the funnel
  roll(spout, R.r1[0], 110);                             // 1
  roll(R.r1[0], R.r1[1]);                                // 2  rail 1 (the sensor lever is at its end)
  drop(R.r1[1], R.r2[0]);                                // 3
  roll(R.r2[0], R.r2[1]);                                // 4  rail 2 -> muscle gate at its end
  drop(R.r2[1], R.r3[0]);                                // 5
  roll(R.r3[0], R.r3[1]);                                // 6  rail 3 -> liver gate
  drop(R.r3[1], R.r4[0]);                                // 7
  roll(R.r4[0], R.r4[1]);                                // 8  rail 4 -> fat gate
  drop(R.r4[1], R.r5[0]);                                // 9
  roll(R.r5[0], R.r5[1]);                                // 10 rail 5 -> the reservoir
  const tube = M.tube;
  segs.push({ kind: 'tube' });                           // 11 queue in the tube
  roll([tube.x - 10, MY, 9 + MR], R.chute[1], 130);     // 12 the outlet chute
  segs.push({ kind: 'lift' });                           // 13 the bucket elevator
  roll(R.head[0], R.head[1], 130);                       // 14 the head chute -> back to 0
  for (const s of segs) if (s.kind === 'roll') s.dur = dist(s.a, s.b) / s.v;
  const gateAt = { 4: 'muscle', 6: 'liver', 8: 'fat' };
  return { segs, gateAt };
}

// one section: { t0, t1, n0 (circulating at start), stored: {muscle, liver, fat}, mode: 'healthy'|'t1'|'t2', meals: [{t, n}], keysOn (bool) }
export function simulate(M, C, sec, FPS = 60) {
  const dt = 1 / 120, steps = Math.ceil((sec.t1 - sec.t0) / dt) + 2;
  const { segs, gateAt } = C, tube = M.tube, el = M.elev;
  const LIFT_V = 230, LIFT_H = el.zt - el.zb, CUP_GAP = 30, LOOP = 2 * LIFT_H + Math.PI * (el.down - el.up);
  const RELEASE = sec.release ?? 0.34;                     // the reservoir lets one marble out every RELEASE s
  const ACT = sec.act ?? (sec.mode === 't2' ? 1.4 : 2.6), TURN = sec.mode === 't2' ? 32 : 90, OPEN = sec.mode === 't2' ? 0.3 : 1, TAKE = sec.mode === 't2' ? 0.18 : 1;
  const inject = (sec.inject || []).flatMap((j) => Array.from({ length: j.n }, (_, i) => j.t + i * (j.gap ?? 0.3)));
  const marbles = [], keys = [], cab = {};
  for (const n of ['muscle', 'liver', 'fat']) cab[n] = { stored: [], key: null, open: 0, until: -1 };
  let id = 0;
  const add = (seg, u, born = 0) => marbles.push({ id: id++, seg, u, t: 0, born, store: null, q: -1, pos: [0, 0, 0] });
  // initial circulating marbles spread over the rails (segments 2..10) and a few in the tube
  const n0 = sec.n0 ?? 10, railSegs = [2, 4, 6, 8, 10];
  for (let i = 0; i < n0; i++) { const s = railSegs[i % 5], u = ((i / 5) | 0) / Math.ceil(n0 / 5) + 0.12 * hash(i); add(s, Math.min(0.95, u)); }
  for (const [n, cnt] of Object.entries(sec.stored || {})) for (let i = 0; i < cnt; i++) { marbles.push({ id: id++, seg: -1, u: 0, t: 0, born: 0, store: n, slot: i, pos: M.cabinets[n].slots[i] }); cab[n].stored.push(id - 1); }
  const meals = (sec.meals || []).map((m) => ({ ...m, done: 0 }));
  let queue = [], lastRelease = -9, lastStamp = -9, stampT = [], liftCups = [];
  const frames = Math.ceil((sec.t1 - sec.t0) * FPS) + 1;
  const out = { n: 0, pos: [], keys: [], glucose: new Float32Array(frames), gate: { muscle: new Float32Array(frames), liver: new Float32Array(frames), fat: new Float32Array(frames) }, punch: new Float32Array(frames), lever: new Float32Array(frames), fly: new Float32Array(frames), cupPhase: new Float32Array(frames), tubeN: new Float32Array(frames) };
  let flyA = 0, lever = 0, cupPhase = 0; const EV = []; out.events = EV; const ev = (T, type, x = 0) => EV.push([+T.toFixed(4), type, +x.toFixed(1)]);
  const glucoseNow = () => marbles.filter((m) => !m.store).length * MG_PER_MARBLE;
  const keySeg = [{ a: M.routes.keyChute[0], b: M.routes.keyChute[1], dur: 0.32 }];
  for (let st = 0, frame = 0; st < steps; st++) {
    const t = st * dt, T = sec.t0 + t;
    // meals: marbles fall into the hopper from above
    for (const m of meals) while (m.done < m.n && T >= m.t + m.done * (m.span ?? 0.11)) { if (!m.done) ev(T, 'meal', M.hopper.x); add(0, 0, t); marbles[marbles.length - 1].fromAbove = true; m.done++; }
    const G = glucoseNow();
    // the press: stamps while sugar is above the fasting level (and it is not broken)
    const working = sec.mode !== 't1' && sec.keysOn !== false && (!sec.pressFrom || T >= sec.pressFrom);
    const interval = (sec.mode === 't2' ? 0.42 : Math.max(0.42, 1.25 - (G - 100) / 70)) * (sec.tiredAt && T > sec.tiredAt ? 2.8 : 1);
    while (inject.length && T >= inject[0]) { inject.shift(); keys.push({ t0: t + 0.05, seg: 'chute', u: 0, rail: -1, dock: null, turn: 0, fade: 1, born: t, pen: true }); ev(T, 'pen', M.press.punch - 14); }
    if (working && G > 99 && t - lastStamp >= interval) { lastStamp = t; stampT.push(t); ev(T, 'stamp', M.press.punch); keys.push({ t0: t + 0.1, seg: 'chute', u: 0, rail: -1, dock: null, turn: 0, fade: 1, born: t }); }
    // keys: chute -> rail 2, 3, 4, 5; dock at the first free lock they pass
    for (const kk of keys) {
      if (t < kk.t0 || kk.gone) continue;
      if (kk.dock) { const c = cab[kk.dock], age = t - kk.dockT; kk.turn = Math.min(1, Math.max(0, (age - 0.18) / 0.3)) * TURN;
        if (age > 0.48 && c.until < 0) { c.until = t + ACT; ev(T, 'gate', M.cabinets[kk.dock].lock[0]); } if (c.until > 0 && t > c.until) { kk.fade = Math.max(0, 1 - (t - c.until) / 0.3); if (kk.fade <= 0) { kk.gone = true; c.key = null; c.until = -1; } } continue; }
      if (kk.seg === 'chute') { kk.u += dt / keySeg[0].dur; if (kk.u >= 1) { kk.seg = 4; kk.u = 0; } continue; }
      const s = segs[kk.seg]; kk.u += dt / (s.dur * 1.15);
      if (kk.u >= 1) { const g = gateAt[kk.seg]; if (g && !cab[g].key && cab[g].stored.length < 20) { cab[g].key = kk; kk.dock = g; kk.dockT = t; ev(T, 'dock', M.cabinets[g].lock[0]); ev(T + 0.18, 'turn', M.cabinets[g].lock[0]); continue; }
        if (kk.seg === 10) { kk.fade -= dt / 0.3; if (kk.fade <= 0) kk.gone = true; kk.u = 1; continue; } kk.seg += 2; kk.u = 0; }
    }
    for (const n in cab) { const c = cab[n], target = c.key && c.until > 0 && t <= c.until ? OPEN : 0; c.open += (target - c.open) * Math.min(1, dt / 0.08); }
    // marbles
    for (const m of marbles) {
      if (m.store) continue;
      if (m.seg === 11) {       // in the tube queue
        continue;
      }
      if (m.seg === 13) {       // on the lift
        m.lift += LIFT_V * dt; if (m.lift >= LIFT_H) { m.seg = 14; m.u = 0; m.lift = LIFT_H; }
        continue;
      }
      if (m.fall) { m.fall.u += dt / m.fall.dur; if (m.fall.u >= 1) { ev(T, 'store', m.fall.b[0]); m.store = m.fall.cab; m.pos = m.fall.b; m.fall = null; } continue; }
      const s = segs[m.seg]; m.u += dt / (m.fromAbove && m.seg === 0 ? s.dur * 2.2 : s.dur);
      if (m.u >= 1) {
        const g = gateAt[m.seg];
        if (g && cab[g].open > 0.5 * OPEN && hash(m.id * 7919 + Math.floor(T * 3)) < TAKE && cab[g].stored.length < 20 && marbles.filter((q) => !q.store && !q.fall).length * MG_PER_MARBLE > (sec.floor ?? 98)) {   // cells stop taking once sugar is back near fasting
          const c = M.cabinets[g], slot = cab[g].stored.length; cab[g].stored.push(m.id);
          m.fall = { u: 0, a: s.b, b: c.slots[slot], dur: 0.32, cab: g, via: [c.side < 0 ? s.b[0] - 14 : s.b[0] + 14, s.b[1], s.b[2]] }; m.slot = slot; continue;
        }
        m.fromAbove = false;
        if (m.seg === 10) { m.seg = 11; queue.push(m.id); m.qT = t; ev(T + 0.28, 'tube', M.tube.x); continue; }
        if (s.kind === 'drop' && m.seg > 0) ev(T, 'land', s.b[0]);
        if (m.seg === 12) { m.seg = 13; const tc = Math.ceil(LIFT_V * T / CUP_GAP) * CUP_GAP / LIFT_V; m.lift = LIFT_V * (T - tc); continue; }   // wait for the next cup
        m.seg = m.seg === 14 ? 0 : m.seg + 1; m.u = 0;
      }
    }
    // the reservoir releases from the bottom at a fixed rate
    if (queue.length && t - lastRelease >= RELEASE) { const mid = queue.shift(); const m = marbles[mid]; m.seg = 12; m.u = 0; lastRelease = t; }
    // the sensor lever swings when a marble passes the end of rail 1
    const near = marbles.some((m) => !m.store && m.seg === 2 && m.u > 0.86);
    lever += ((near ? 1 : 0) - lever) * Math.min(1, dt / (near ? 0.05 : 0.18));
    // store a frame every 1/FPS
    if (st % 2 === 0 && frame < frames) {
      const fp = [];
      for (const m of marbles) {
        let p;
        if (m.store && !m.fall) p = M.cabinets[m.store].slots[m.slot];
        else if (m.fall) { const u = m.fall.u, v = Math.min(1, u * 1.8); p = u < 0.4 ? lerp3(m.fall.a, m.fall.via, u / 0.4) : lerp3(m.fall.via, m.fall.b, (u - 0.4) / 0.6 * ((u - 0.4) / 0.6)); }
        else if (m.seg === 11) { const qi = queue.indexOf(m.id), settle = Math.min(1, (t - m.qT) / 0.28); const top = [tube.x, tube.y, tube.z1 + 4], rest = [tube.x, tube.y, tube.z0 + M.MR + qi * 8.5]; p = lerp3(top, rest, settle * settle); }
        else if (m.seg === 13) p = [el.up, -20, el.zb + 4 + Math.max(0, m.lift)];
        else { const s = segs[m.seg], u = Math.max(0, Math.min(1, m.u)); p = s.kind === 'drop' ? lerp3(s.a, s.b, u * u) : lerp3(s.a, s.b, u); if (m.fromAbove && m.seg === 0) p = lerp3([s.a[0] + 6, s.a[1], s.a[2] + 70], s.a, Math.min(1, u * 2.2)); }
        if (!isFinite(p[0]) && !out.bad) out.bad = JSON.stringify({ id: m.id, seg: m.seg, u: m.u, lift: m.lift, store: m.store, fall: !!m.fall, t });
        fp.push(m.id, p[0], p[1], p[2]);
      }
      out.pos.push(fp);
      out.keys.push(keys.filter((kk) => t >= kk.t0 && !kk.gone).map((kk) => {
        let p, rot = 0, face = 1;
        if (kk.dock) { const L = M.cabinets[kk.dock].lock, age = t - kk.dockT; const e = [L[0] + (M.cabinets[kk.dock].side < 0 ? 16 : -16), L[1], L[2]]; p = lerp3(e, L, Math.min(1, age / 0.18)); rot = kk.turn; }
        else if (kk.seg === 'chute') p = lerp3(keySeg[0].a, keySeg[0].b, kk.u);
        else { const s = segs[kk.seg]; p = lerp3(s.a, s.b, Math.min(1, kk.u)); p = [p[0], p[1], p[2] - 1.5]; }
        return [p[0], p[1], p[2], rot, kk.fade, kk.dock ? (M.cabinets[kk.dock].side) : 0];
      }));
      out.glucose[frame] = G; for (const n in cab) out.gate[n][frame] = cab[n].open;
      const ls = stampT.length ? t - stampT[stampT.length - 1] : 9; out.punch[frame] = ls < 0.1 ? ls / 0.1 : ls < 0.36 ? 1 - (ls - 0.1) / 0.26 : 0;
      out.lever[frame] = lever; flyA += (working && G > 99 ? 360 / interval : 0) / 60; out.fly[frame] = flyA % 360;
      out.cupPhase[frame] = (LIFT_V * T) % CUP_GAP; out.tubeN[frame] = queue.length;
      frame++;
    }
  }
  out.n = marbles.length; out.frames = out.pos.length; out.t0 = sec.t0; out.t1 = sec.t1;
  return out;
}
