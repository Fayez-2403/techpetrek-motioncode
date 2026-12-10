// The director: Liam's word times (beats.json) -> machine sections (what the model simulates), the camera, and the
// scripted props (test instruments, damage, zones). Every time here is a spoken word.
export function direct(M, TL) {
  const B = TL.beats, E = B.end;
  const S = M.stations, C = M.cabinets, D = M.dial;
  const P3 = (x, y, z) => [x, y, z];
  // ---- machine sections (each simulated on its own; a section boundary is always a cut) ----
  const sections = [
    { id: 'hook', t0: 0, t1: B.meal - 0.05, n0: 13, mode: 'healthy', meals: [] },
    { id: 'meal', t0: B.meal - 0.05, t1: B.t1 - 0.05, n0: 10, mode: 'healthy', meals: [{ t: B.food + 0.05, n: 7, span: 0.13 }], pressFrom: B.release - 0.15 },
    { id: 't1', t0: B.t1 - 0.05, t1: B.t2 - 0.05, n0: 13, mode: 't1', meals: [{ t: B.t1 + 0.2, n: 7, span: 0.13 }], inject: [{ t: B.outside + 0.15, n: 3, gap: 0.3 }] },
    { id: 't2', t0: B.t2 - 0.05, t1: B.tests - 0.05, n0: 12, mode: 't2', meals: [{ t: B.t2 + 0.2, n: 7, span: 0.13 }], tiredAt: B.tired },
    { id: 'tests', t0: B.tests - 0.05, t1: B.harm - 0.05, n0: 10, mode: 'healthy', meals: [], keysOn: false },
    { id: 'harm', t0: B.harm - 0.05, t1: B.cta - 0.05, n0: 22, mode: 't1', meals: [], stored: { muscle: 2, fat: 2, liver: 2 } },
    { id: 'cta', t0: B.cta - 0.05, t1: E + 0.5, n0: 10, mode: 'healthy', meals: [], stored: { muscle: 6, liver: 7, fat: 5 } },
  ];
  // ---- the camera: world point to centre + zoom (1 = the whole machine) ----
  const press = P3(116, -14, 400), punch = P3(M.press.punch, -14, M.press.dieTop + 6), hop = P3(M.hopper.x + 6, -20, 430);
  const lockOf = (n, dz = 6) => P3(C[n].lock[0] + (C[n].side < 0 ? -6 : 6), -6, C[n].lock[2] + dz);
  const cab = (n) => P3((C[n].side < 0 ? -104 : 104), -10, (C[n].lock[2] + 34));
  const dial = P3(D.x, -20, D.z + 4), base = (x, z = 14) => P3(x, 34, z);
  const K = [];
  const key = (t, at, zoom, cut = false) => K.push({ t, at, zoom, cut });
  const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  // the evidence clipboard: where each captured page sits, and the camera that reads a mark on it
  const CL = S.clip, EV = M.evidence || {};
  const kx = M.P.scale * Math.sqrt(1.6) * Math.sin((M.P.azimuth ?? 45) * Math.PI / 180);
  const eviH = (id) => CL.w * EV[id].h / EV[id].w;
  const onPage = (id, mx, my) => P3(CL.x0 + mx / EV[id].w * CL.w, CL.y, CL.top - my / EV[id].h * eviH(id));
  const page = (id, f = 1) => ({ at: onPage(id, EV[id].w / 2, EV[id].h / 2), zoom: 1040 / (CL.w * kx) * f });
  const mark = (id, i, f = 1.6) => { const m = EV[id].marks[i], cx = f > 1.6 ? Math.min(Math.max(m.x + m.w / 2, EV[id].w / (2 * f)), EV[id].w - EV[id].w / (2 * f)) : EV[id].w / 2; return { at: onPage(id, cx, m.y + m.h / 2), zoom: 1040 / (CL.w * kx) * f }; };
  const shot = (t, s, cut = false) => key(t, s.at, s.zoom, cut);
  // hook: the real ICMR-INDIAB table (101 million lit on "das"), then the press stamping a key, then the machine
  const icm = EV.icmr_table, r0 = icm.marks[0]; shot(0, { at: onPage('icmr_table', icm.w * 0.31, r0.y + r0.h / 2 - 8), zoom: 1040 / (CL.w * kx) * 1.6 }); shot(B.story - 0.16, { at: onPage('icmr_table', icm.w * 0.33, r0.y + r0.h / 2 - 4), zoom: 1040 / (CL.w * kx) * 1.78 });
  key(B.story - 0.15, P3(104, -14, 392), 4.4, true); key(B.chaabi - 0.1, P3(96, -16, 382), 3.9); key(B.chaabi + 0.6, P3(84, -16, 372), 3.4);
  key(B.insulin + 0.05, P3(10, -18, 300), 1.35); key(B.meal - 0.06, P3(0, -18, 296), 1.28);
  // meal: the hopper pours, the press senses and stamps, the first key docks in the muscle lock, the cabinets, the liver, the dial
  key(B.meal - 0.05, hop, 3.2, true); key(B.glucose, P3(-40, -20, 414), 2.8); key(B.pancreas, press, 3.0); key(B.release, P3(98, -16, 386), 3.8);
  key(B.k_key - 0.35, P3(-60, -12, 338), 3.0); key(B.k_key + 0.1, lockOf('muscle', 4), 5.0); key(B.muscle + 0.2, lockOf('muscle', 10), 4.6);
  key(B.fat, cab('fat'), 3.0); key(B.doors, lockOf('muscle', 22), 3.4);
  key(B.energy, P3(-100, -12, 240), 2.2); key(B.l_liver, cab('liver'), 3.1); key(B.store, P3(117, -12, 238), 3.6); key(B.normal - 0.2, dial, 2.7); key(B.t1 - 0.06, dial, 2.6);
  // type 1: immune cells hit the press and crack it, no keys, the dial climbs; the pen puts insulin in from outside
  key(B.t1 - 0.05, press, 2.7, true); key(B.immune, P3(104, -10, 388), 3.4); key(B.destroy + 0.3, P3(110, -10, 386), 4.0); key(B.nokey, P3(60, -16, 250), 1.6);
  key(B.outside - 0.25, P3(96, -12, 404), 4.0); key(B.outside + 0.9, P3(90, -12, 396), 3.8); key(B.t2 - 0.06, P3(40, -16, 330), 2.2);
  // type 2: rusted locks, a key half-turned, the press steaming then tiring, the dial stays high
  key(B.t2 - 0.05, P3(0, -18, 290), 1.5, true); key(B.locks, lockOf('muscle'), 4.4); key(B.resist, lockOf('fat'), 4.2);
  key(B.work, press, 3.0); key(B.tired, P3(108, -12, 414), 3.2); key(B.tests - 0.06, dial, 2.4);
  // the tests: ADA's own table first (three rows lit), then each instrument on its word, the dials with the clinical zones
  shot(B.tests - 0.05, page('ada_table', 1.0), true); shot(B.first - 0.12, page('ada_table', 1.08));
  key(B.first - 0.1, P3(S.fasting[0] + 6, 34, 18), 4.0, true); key(B.eight, P3(S.fasting[0], 34, 16), 5.4); key(B.f_100 - 0.25, dial, 2.7); key(B.f_dia, dial, 2.8);
  key(B.ogtt - 0.05, P3(-112, 34, 16), 4.6, true); key(B.two_h, P3(-96, 34, 14), 4.9); key(B.g_140 - 0.25, dial, 2.7); key(B.g_dia, dial, 2.8);
  key(B.a1c - 0.05, P3(S.a1c[0] + 2, 34, 15), 5.0, true); shot(B.months - 0.05, mark('medline_a1c', 0, 2.3), true); shot(B.rbc - 0.12, mark('medline_a1c', 0, 2.45));
  key(B.rbc - 0.1, P3(S.a1c[0] + 2, 34, 15), 5.4, true); key(B.stick + 0.3, P3(S.a1c[0] + 6, 34, 15), 5.8); key(B.a_65 - 0.25, P3(S.a1cDial.at[0], 34, 15), 6.8); key(B.a_dia + 0.3, P3(S.a1cDial.at[0], 34, 15), 6.6);
  key(B.pre - 0.05, dial, 2.4, true); key(B.confirm - 0.06, dial, 2.6);
  shot(B.confirm - 0.05, mark('ada_table', 0, 2.4), true); shot(B.harm - 0.06, mark('ada_table', 0, 2.55));
  // complications: along the organ row as each is named, then WHO's own line
  key(B.harm - 0.05, P3(-40, 30, 14), 2.6, true); key(B.eyes, P3(S.organs.eye[0], 34, 13), 5.0); key(B.kidney, P3(S.organs.kidney[0], 34, 12), 5.0);
  key(B.nerves, P3(S.organs.nerve[0], 34, 12), 5.0); key(B.heart, P3(S.organs.heart[0], 34, 12), 5.0); key(B.damage - 0.06, P3(S.organs.heart[0] - 10, 34, 12), 4.4);
  shot(B.damage - 0.05, mark('who_vessels', 0, 2.3), true); shot(B.cta - 0.06, mark('who_vessels', 0, 2.42));
  // the CTA: the whole machine, still running
  key(B.cta - 0.05, P3(0, -18, 250), 1.08, true); key(E + 0.5, P3(0, -18, 248), 1.02);
  // which page is on the clipboard, and which marks are lit
  const eviAt = (t) => {
    if (t < B.story) return { id: 'icmr_table', on: 1, lit: [lin(t, B.num - 0.1, B.num + 0.3), 0] };
    if (t >= B.tests - 0.05 && t < B.first) { const s0 = B.tests + 0.1; return { id: 'ada_table', on: 1, lit: [0, lin(t, s0 + 0.35, s0 + 0.6), lin(t, s0 + 0.65, s0 + 0.9), lin(t, s0, s0 + 0.25)] }; }
    if (t >= B.months - 0.05 && t < B.rbc - 0.1) return { id: 'medline_a1c', on: 1, lit: [lin(t, B.months + 0.1, B.months + 0.6)] };
    if (t >= B.confirm - 0.05 && t < B.harm - 0.05) return { id: 'ada_table', on: 1, lit: [lin(t, B.confirm + 0.2, B.again)] };
    if (t >= B.damage - 0.05 && t < B.cta - 0.05) return { id: 'who_vessels', on: 1, lit: [lin(t, B.damage + 0.05, B.damage + 0.7)] };
    return { id: 'ada_table', lit: [] };
  };
  // the immune cells (type 1): four fly in on "immune system", bite the press, the crack spreads on "khatam"
  const immuneAt = (t) => { if (t < B.immune - 0.4 || t >= B.t2 - 0.05) return [];
    return [0, 1, 2, 3].map((i) => { const u = lin(t, B.immune - 0.4 + i * 0.12, B.immune + 0.35 + i * 0.12), e = 1 - Math.pow(1 - u, 3);
      const from = [20 - i * 18, -4, 330 + i * 22], to = [100 + i * 5.5, -3, 372 + (i % 2) * 9 + i * 2];
      const bob = Math.sin(t * 9 + i) * 0.8 * u; return { p: [from[0] + (to[0] - from[0]) * e, to[1], from[2] + (to[2] - from[2]) * e + bob], s: 0.9 + 0.15 * Math.sin(t * 7 + i * 2) }; }); };
  // steam puffs off the overworked press (type 2), stopping when it tires
  const puffAt = (t) => { if (t < B.work - 0.2 || t >= B.tests - 0.05) return []; const out = [];
    for (let j = 0; j < 14; j++) { const t0 = B.work - 0.2 + j * 0.24; if (t0 > B.tired + 0.2) break; const age = t - t0; if (age < 0 || age > 1.3) continue;
      out.push({ p: [128 + (j % 3) * 3, -10, 466 + age * 22], r: 3 + age * 7, o: 0.85 * (1 - age / 1.3) }); } return out; };
  // ---- scripted props ----
  const props = (t) => ({
    crack: t >= B.t1 - 0.05 && t < B.t2 - 0.05 ? lin(t, B.immune, B.destroy + 0.2) : (t >= B.harm - 0.05 && t < B.cta - 0.05 ? 1 : 0),
    rust: t >= B.t2 - 0.05 && t < B.tests - 0.05 ? lin(t, B.locks - 0.1, B.jam + 0.2) : 0,
    zones: t >= B.tests - 0.05 && t < B.ogtt - 0.05 ? 'fasting' : t >= B.ogtt - 0.05 && t < B.a1c - 0.05 ? 'ogtt' : t >= B.pre - 0.05 && t < B.harm - 0.05 ? 'fasting' : '',
    zonePulse: t >= B.zone - 0.1 && t < B.harm - 0.05 ? 0.5 + 0.5 * Math.sin((t - B.zone) * 6) : 0,
    dial: t >= B.tests - 0.05 && t < B.ogtt - 0.05 ? seq(t, [[B.tests, 90], [B.f_100, 94], [B.f_126 - 0.1, 94], [B.f_126 + 0.35, 131], [B.ogtt, 131]])
      : t >= B.ogtt - 0.05 && t < B.a1c - 0.05 ? seq(t, [[B.ogtt, 92], [B.g_140 - 0.3, 92], [B.g_140, 124], [B.g_200 - 0.1, 124], [B.g_200 + 0.35, 214], [B.a1c, 214]])
      : t >= B.pre - 0.05 && t < B.harm - 0.05 ? seq(t, [[B.pre, 131], [B.prediab, 112], [B.harm, 112]]) : null,
    clock: t < B.tests ? 0 : 8 * lin(t, B.first, B.eight + 0.5),
    drink: t < B.ogtt ? 1 : 1 - 0.92 * lin(t, B.g75, B.g75 + 0.9),
    sand: t < B.ogtt ? 0 : lin(t, B.two_h - 0.2, B.g_200 + 0.4),
    glyc: t < B.a1c ? 0 : Math.round(9 * lin(t, B.rbc - 0.1, B.stick + 0.5)),
    a1c: t < B.a1c ? 5.0 : seq(t, [[B.a1c, 5.0], [B.a_65 - 0.2, 5.3], [B.a_65 + 0.5, 6.8], [B.pre, 6.8]]),
    damage: t >= B.harm - 0.05 && t < B.cta - 0.05 ? { eye: lin(t, B.eyes - 0.1, B.eyes + 0.5), kidney: lin(t, B.kidney - 0.1, B.kidney + 0.5), nerve: lin(t, B.nerves - 0.1, B.nerves + 0.5), heart: lin(t, B.heart - 0.1, B.heart + 0.5) } : null,
    pen: t >= B.outside - 0.1 && t < B.t2 - 0.05 ? lin(t, B.outside - 0.1, B.outside + 1.1) : 0,
    label: t >= B.meal + 1.2 && t < B.liver - 0.05 ? 1 : 0,
    evi: eviAt(t), immune: immuneAt(t), puffs: puffAt(t), cta: lin(t, B.comment - 0.3, B.comment + 0.2),
  });
  return { sections, camera: K, props, duration: E };
}
function seq(t, pts) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1] = pts[i], u = (t - t0) / Math.max(1e-6, t1 - t0), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; return v0 + (v1 - v0) * e; }
  return pts[pts.length - 1][1];
}
