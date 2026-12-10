// INSULIN: SUGAR KI CHAABI. One crafted isometric machine (the anatomy skill's kit, MIT, tools/repos17/anatomy) whose
// working is the biology: glucose marbles circulate on a marble-run (the blood), a key-stamping press (the pancreas'
// beta cells) senses them and stamps insulin keys, the keys ride the rails to three cell cabinets (muscle, liver, fat)
// whose gates open only when a key turns their lock, and a bucket elevator carries whatever is left back to the top.
// The dial reads the circulating marbles, i.e. blood sugar. This script writes the static drawing + the anchors the
// page's model and seek(t) use:  node anatomy/build.mjs   ->  web/index.html, web/machine.json
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../tools/repos17/anatomy/kit/iso-kit.mjs";
import * as G from "../../../tools/repos17/anatomy/kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../../tools/repos17/anatomy/kit/tube.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WEB = join(HERE, "..", "web");
const W = 1080, H = 1920;

// ---------------- the world (units ~ px of the real thing; x along the board, y toward the viewer, z up) ----------------
const BASE = { x: -200, y: -70, w: 380, d: 150, r: 10 };
const BOARD = { x: -146, y: -34, w: 292, d: 8, r: 2 }, BOARD_TOP = 470, FACE_Y = -26;
const MY = -20, MR = 4.2;                          // the marbles' plane and radius
const RAIL = { u0: 0, u1: 12, th: 2.6, lip: 4.6 }; // ledge from the face out 12, lip at the front
const RAILS = [                                    // [xLeft, xRight, zTop at left, zTop at right, flow]: 13° slopes read downhill both ways at azimuth 78°
  [-80, 80, 422, 385, +1],
  [-80, 80, 328, 365, -1],
  [-80, 80, 308, 271, +1],
  [-80, 80, 214, 251, -1],
  [-80, 80, 194, 157, +1],
];
const zAt = (r, x) => r[2] + (r[3] - r[2]) * (x - r[0]) / (r[1] - r[0]);
const CAB = {
  muscle: { side: -1, x0: -140, x1: -94, z0: 268, z1: 322, rail: 1 },
  liver: { side: +1, x0: 94, x1: 140, z0: 212, z1: 266, rail: 2 },
  fat: { side: -1, x0: -140, x1: -94, z0: 154, z1: 208, rail: 3 },
};
const TUBE = { x: 116, y: -14, r: 9.5, z0: 14, z1: 146 };
const DIAL = { x: 0, z: 92, R: 50 };
const ELEV = { x: -174, up: -180, down: -168, zb: 22, zt: 452, sr: 6 };
const HOP = { x: -88, y: MY, z0: 424, z1: 448, rTop: 15, rBot: 5 };
const PRESS = { x0: 94, x1: 140, shelf: 368, top: 462, punch: 110, dieTop: 383 };

const P = k.fitProjection([...k.boxCorners(BASE, -26, 0), ...k.boxCorners(BOARD, 0, BOARD_TOP + 34), [ELEV.x - 14, MY, ELEV.zt + 24], [TUBE.x + 14, 0, 0]], W, H, { pad: 70, azimuth: 78, elevation: 24 });
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const box = (x0, x1, y0, y1, z0, z1, style = {}, steps = 3, bevel = 0.5) => S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: style.r ?? 1 }, z0, z1 - z0, P, steps, bevel), style);
const faceM = (x, y, z) => k.sideMatrix([x, y], z, P, "left");           // local (u, w) -> world (x + u, y, z - w)
const screw = (x, y, z) => at([x, y, z]);
const disc = (x, y, z, s0, s1, r, style) => S(G.disc(s0, s1, r, G.frameAlong([x, y, z], [0, 1, 0]), P), style);   // a round part facing the viewer
const ringFace = (x, y, z, r) => G.circleOf(G.frameAlong([x, y, z], [0, 1, 0]), 0, r, P);

// a rail ledge or lip as a prism along the rail (always built left -> right so the frame is right-handed)
function railPrism(r, uv) {
  const a0 = [r[0], FACE_Y, zAt(r, r[0])], a1 = [r[1], FACE_Y, zAt(r, r[1])];
  const len = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]), a = [(a1[0] - a0[0]) / len, 0, (a1[2] - a0[2]) / len];
  const F = G.frameOf(a0, a, [0, 1, 0], [-a[2], 0, a[0]]);
  return G.prismOf(F, uv, 0, len, P);
}

// an engraved nameplate on a vertical face at y (the machine's own label, like a press's maker plate)
const plateSvg = (x0, x1, y, z0, z1, text) => box(x0, x1, y - 1, y, z0, z1, { tone: "hi", crease: "lo", r: 0.6 }, 2, 0.3) +
  `<text class="plate-text" transform="${k.sideMatrix([(x0 + x1) / 2, y + 0.05], (z0 + z1) / 2 - 1.5, P, "left")}">${text}</text>` +
  D([at([x0 + 2, y + 0.02, (z0 + z1) / 2]), at([x1 - 2, y + 0.02, (z0 + z1) / 2])], { size: 0.45 });
// ---------------- layers ----------------
const back = [], mid = [], front = [], fore = [];

// base plate on feet, with a ruler strip and a label plate
{
  back.push(`<path class="iso-halo" d="${k.haloOf(BASE, -26, 26, P)}"/>`);
  const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of byDepth(k.corners(BASE, 24))) {
    back.push(S(k.cylinder(x, y, 8, -26, 2, P, 28), { tone: "lo" }), S(k.cylinder(x, y, 6.2, -24, 10, P, 28), { tone: "mid" }));
  }
  back.push(S(k.slabOf(BASE, -14, 14, P, 8, 1.6), { tone: "mid" }));
  back.push(L(k.planOutline(k.insetPlan(BASE, 6), 0, P), { tone: "lo" }));
  const sc = k.corners(BASE, 12);
  back.push(L(sc.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(""), { tone: "lo" }), D(sc.map(([x, y]) => at([x, y, 0])), { size: 0.6 }));
  const strip = { x: -150, y: BASE.y + BASE.d - 16, w: 300, d: 8, r: 1 };
  back.push(S(k.slabOf(strip, 0, 0.7, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, 0.7, [2.2, 4], P);
  back.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
}

// the board: posts, panel, top beam, panel seams, screws
{
  for (const x0 of [BOARD.x - 8, BOARD.x + BOARD.w - 2]) back.push(box(x0, x0 + 10, -38, -22, 0, BOARD_TOP + 14, { tone: "mid" }, 3, 0.6));
  back.push(S(k.slabOf(BOARD, 0, BOARD_TOP, P, 3, 0.8), { tone: "mid", inner: [120, 250, 390].map((z) => L(k.segment([BOARD.x, FACE_Y, z], [BOARD.x + BOARD.w, FACE_Y, z], P), { tone: "faint" })).join("") }));
  back.push(box(BOARD.x - 10, BOARD.x + BOARD.w + 10, -40, -20, BOARD_TOP, BOARD_TOP + 10, { tone: "mid" }, 3, 0.6));
  const peg = []; for (let z = 24; z < BOARD_TOP - 14; z += 14) for (let x = BOARD.x + 18; x < BOARD.x + BOARD.w - 12; x += 14) peg.push(at([x, FACE_Y + 0.02, z]));
  back.push(`<g class="peg">${D(peg, { size: 0.55, tone: "lo" })}</g>`);
  const sw = []; for (const z of [12, 120, 250, 390, BOARD_TOP - 10]) for (const x of [BOARD.x + 6, BOARD.x + BOARD.w - 6]) sw.push(screw(x, FACE_Y, z));
  back.push(D(sw, { size: 0.7 }));
}

// rails: support brackets, ledges (back layer), lips (front layer), end posts
const routes = {};
RAILS.forEach((r, i) => {
  for (const x of [-60, 0, 60]) { const z = zAt(r, x) - RAIL.th; back.push(box(x - 3, x + 3, FACE_Y, FACE_Y + 9, z - 7, z, { tone: "mid" }, 2, 0.3)); back.push(D([screw(x, FACE_Y + 0.1, z - 4)], { size: 0.45 })); }
  mid.push(S(railPrism(r, [[0, -RAIL.th], [RAIL.u1, -RAIL.th], [RAIL.u1, 0], [0, 0]]), { tone: "mid" }));
  front.push(S(railPrism(r, [[RAIL.u1 - 2, 0], [RAIL.u1, 0], [RAIL.u1, RAIL.lip], [RAIL.u1 - 2, RAIL.lip]]), { tone: "hi", crease: "lo" }));
  const xEnd = r[4] > 0 ? r[1] + 7 : r[0] - 7, zE = (r[4] > 0 ? r[3] : r[2]);
  front.push(S(k.cylinder(xEnd, MY, 2.2, zE - 6, 18, P, 16), { tone: "mid" }), S(k.cylinder(xEnd, MY, 3.2, zE + 12, 2, P, 16), { tone: "mid" }));
  const xs = r[4] > 0 ? [r[0], r[1]] : [r[1], r[0]];
  routes[`r${i + 1}`] = [[xs[0], MY, zAt(r, xs[0]) + MR], [xs[1], MY, zAt(r, xs[1]) + MR]];
});

// the three cell cabinets: interior (back), stub + gate + lock (front), window frame (front)
const cabinets = {};
for (const [name, c] of Object.entries(CAB)) {
  const r = RAILS[c.rail], xIn = c.side < 0 ? c.x1 : c.x0, endX = c.side < 0 ? r[0] : r[1], zR = zAt(r, endX);
  back.push(box(c.x0, c.x1, FACE_Y, -4, c.z0 - 4, c.z0, { tone: "mid" }, 3, 0.5));                         // floor
  back.push(S(k.slabOf({ x: c.x0 + 2, y: FACE_Y, w: c.x1 - c.x0 - 4, d: 1, r: 0.5 }, c.z0, c.z1 - c.z0, P, 2), { tone: "lo", flat: true }));   // back wall liner
  for (const x0 of [c.x0, c.x1 - 3]) mid.push(box(x0, x0 + 3, FACE_Y, -4, c.z0, c.z1, { tone: "mid" }, 2, 0.3));   // side walls
  // the feed stub from the rail end into the cabinet top, and its gate
  const s0 = c.side < 0 ? Math.min(endX, xIn) - 0 : endX, s1 = c.side < 0 ? endX : Math.max(endX, xIn);
  mid.push(box(c.side < 0 ? xIn - 6 : endX - 2, c.side < 0 ? endX + 2 : xIn + 6, FACE_Y, FACE_Y + 12, zR - RAIL.th, zR, { tone: "mid" }, 2, 0.3));
  // the front: window frame (four bars), faint glass, a label plate, and a lock boss with a keyhole
  const fy0 = -6, fy1 = -3;
  front.push(box(c.x0, c.x1, fy0, fy1, c.z0 - 4, c.z0 + 4, { tone: "mid" }, 2, 0.4), box(c.x0, c.x1, fy0, fy1, c.z1 - 8, c.z1 - 2, { tone: "mid" }, 2, 0.4));
  front.push(box(c.x0, c.x0 + 5, fy0, fy1, c.z0 + 4, c.z1 - 8, { tone: "mid" }, 2, 0.3), box(c.x1 - 5, c.x1, fy0, fy1, c.z0 + 4, c.z1 - 8, { tone: "mid" }, 2, 0.3));
  const g0 = at([c.x0 + 5, fy1, c.z1 - 8]), g1 = at([c.x1 - 5, fy1, c.z1 - 8]), g2 = at([c.x1 - 5, fy1, c.z0 + 4]), g3 = at([c.x0 + 5, fy1, c.z0 + 4]);
  front.push(`<path class="glass" d="M${g0}L${g1}L${g2}L${g3}Z"/>`);
  front.push(L(k.segment([c.x0 + 9, fy1, c.z1 - 12], [c.x0 + 9, fy1, c.z0 + 12], P), { tone: "faint" }));
  const lock = { x: c.side < 0 ? c.x1 - 10 : c.x0 + 10, z: c.z0 - 14 };
  front.push(plateSvg(c.side < 0 ? c.x0 + 2 : c.x0 + 20, c.side < 0 ? c.x1 - 20 : c.x1 - 2, -2.5, c.z0 - 19, c.z0 - 9, name.toUpperCase()));
  front.push(box(lock.x - 7, lock.x + 7, fy0 - 1, fy1, lock.z - 7, lock.z + 7, { tone: "mid", r: 2 }, 3, 0.5));
  front.push(disc(lock.x, fy1, lock.z, 0, 2.4, 4.6, { tone: "hi", crease: "lo" }), `<g data-rust="${name}" opacity="0">${S(G.disc(0, 2.4, 4.6, G.frameAlong([lock.x, fy1, lock.z], [0, 1, 0]), P), { tone: "lo", className: "rust" })}</g>`);
  front.push(`<path class="keyhole" transform="${faceM(lock.x, fy1 + 2.5, lock.z)}" d="M-0.9 -2.2 A1.3 1.3 0 1 1 0.9 -2.2 L1.2 2.2 L-1.2 2.2 Z"/>`);
  front.push(D([screw(lock.x - 5, fy0 - 1, lock.z + 5), screw(lock.x + 5, fy0 - 1, lock.z - 5)], { size: 0.45 }));
  // the gate: a plate that closes the stub (slides up when the key has turned)
  const gx = c.side < 0 ? endX - 3 : endX + 1;
  front.push(`<g data-gate="${name}">${box(gx, gx + 2, FACE_Y, FACE_Y + 12, zR, zR + 13, { tone: "hi", crease: "lo" }, 2, 0.3)}${D([screw(gx + 1, FACE_Y + 12, zR + 10)], { size: 0.45, tone: "lo" })}</g>`);
  // slots where taken marbles rest (4 x 5 inside the window)
  const slots = [];
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) slots.push([c.x0 + 9 + col * 9.2 + (row % 2) * 2, -15, c.z0 + MR + row * 8.2]);
  cabinets[name] = { lock: [lock.x, fy1 + 2.6, lock.z], entry: [endX, MY, zR + MR], drop: [xIn + c.side * -12, MY, zR + MR], top: [(c.x0 + c.x1) / 2, MY, c.z1], slots, gateRise: 13, side: c.side };
}

// the reservoir tube (glass, in front of the board), its ruler and the outlet chute to the elevator
{
  const F = G.frameAlong([TUBE.x, TUBE.y, TUBE.z0], [0, 0, 1]);
  back.push(box(TUBE.x - 14, TUBE.x + 14, FACE_Y, TUBE.y + 12, TUBE.z0 - 8, TUBE.z0, { tone: "mid", r: 3 }, 3, 0.6));          // foot block
  back.push(S(G.disc(TUBE.z1 - TUBE.z0, TUBE.z1 - TUBE.z0 + 4, TUBE.r + 2.2, F, P), { tone: "mid" }));                    // top collar
  mid.push(`<path class="glass-back" d="${G.disc(0, TUBE.z1 - TUBE.z0, TUBE.r, F, P).fill}"/>`);
  front.push(`<path class="glass" d="${G.disc(0, TUBE.z1 - TUBE.z0, TUBE.r, F, P).fill}"/>`);
  front.push(L(G.arcOf(F, 0, TUBE.r, P) + G.arcOf(F, TUBE.z1 - TUBE.z0, TUBE.r, P), { tone: "mid" }));
  const sil = G.disc(0, TUBE.z1 - TUBE.z0, TUBE.r, F, P).outline; front.push(`<path class="iso-line" data-tone="mid" d="${sil}"/>`);
  front.push(L(k.segment([TUBE.x - 4.5, TUBE.y + 8, TUBE.z0 + 6], [TUBE.x - 4.5, TUBE.y + 8, TUBE.z1 - 6], P), { tone: "faint" }));
  front.push(S(G.disc(-3, 0, TUBE.r + 2.2, F, P), { tone: "mid" }));
  // the outlet chute along the base, in front of the board, sloping down to the elevator boot
  const c0 = [TUBE.x - 10, FACE_Y, 9], c1 = [ELEV.x + 8, FACE_Y, 3];
  const len = Math.hypot(c1[0] - c0[0], c1[2] - c0[2]), a = [(c0[0] - c1[0]) / len, 0, (c0[2] - c1[2]) / len];
  const F2 = G.frameOf(c1, a, [0, 1, 0], [-a[2], 0, a[0]]);
  mid.push(S(G.prismOf(F2, [[0, -2.4], [12, -2.4], [12, 0], [0, 0]], 0, len, P), { tone: "mid" }));
  front.push(S(G.prismOf(F2, [[10, 0], [12, 0], [12, 4.4], [10, 4.4]], 0, len, P), { tone: "hi", crease: "lo" }));
  routes.chute = [[TUBE.x - 10, MY, 9 + MR], [ELEV.x + 8, MY, 3 + MR]];
}

// the bucket elevator: casing rails, head + boot boxes, sprockets; the chain and cups move (live layer)
{
  for (const x0 of [ELEV.x - 16, ELEV.x + 12]) back.push(box(x0, x0 + 4, -32, -6, 0, ELEV.zt + 16, { tone: "mid" }, 2, 0.4));
  back.push(box(ELEV.x - 18, ELEV.x + 18, -34, -6, ELEV.zt + 8, ELEV.zt + 26, { tone: "mid", r: 2 }, 3, 0.6));
  back.push(box(ELEV.x - 18, ELEV.x + 18, -34, -6, -2, 10, { tone: "mid", r: 2 }, 3, 0.6));
  { const r = (ELEV.down - ELEV.up) / 2, cx = ELEV.x, a0 = at([ELEV.up, -21, ELEV.zb]), a1 = at([ELEV.up, -21, ELEV.zt]), b0 = at([ELEV.down, -21, ELEV.zt]), b1 = at([ELEV.down, -21, ELEV.zb]);
    mid.push(`<path class="iso-line chain" data-tone="mid" d="M${a0}L${a1}M${b0}L${b1}"/>`); }
  for (const z of [ELEV.zb, ELEV.zt]) { mid.push(disc(ELEV.x, -24, z, 0, 3, ELEV.sr + 1.5, { tone: "mid" })); mid.push(L(ringFace(ELEV.x, -20.9, z, 1.6), { tone: "lo" })); }
  // discharge chute from the head into the hopper
  const c0 = [ELEV.x + 6, FACE_Y, ELEV.zt + 2], c1 = [HOP.x - 6, FACE_Y, HOP.z1 + 2];
  const len = Math.hypot(c1[0] - c0[0], c1[2] - c0[2]), a = [(c1[0] - c0[0]) / len, 0, (c1[2] - c0[2]) / len];
  const F = G.frameOf(c0, a, [0, 1, 0], [-a[2], 0, a[0]]);
  mid.push(S(G.prismOf(F, [[0, -2.4], [12, -2.4], [12, 0], [0, 0]], 0, len, P), { tone: "mid" }));
  front.push(S(G.prismOf(F, [[10, 0], [12, 0], [12, 4.4], [10, 4.4]], 0, len, P), { tone: "hi", crease: "lo" }));
  routes.head = [[ELEV.x + 6, MY, ELEV.zt + 2 + MR], [HOP.x - 6, MY, HOP.z1 + 2 + MR]];
  // a label plate on the head box: the one engraved word is on the dial, so this plate has rule lines only
  front.push(D([screw(ELEV.x - 14, -6, ELEV.zt + 22), screw(ELEV.x + 14, -6, ELEV.zt + 22), screw(ELEV.x - 14, -6, 6), screw(ELEV.x + 14, -6, 6)], { size: 0.5 }));
}

// the hopper (a turned funnel) the meal and the elevator pour into
{
  const F = G.frameAlong([HOP.x, HOP.y, HOP.z0], [0, 0, 1]);
  const prof = [[0, HOP.rBot], [4, HOP.rBot, 1], [HOP.z1 - HOP.z0 - 3, HOP.rTop], [HOP.z1 - HOP.z0, HOP.rTop]];
  mid.push(S(G.solidOf([[-6, 3.4], [0, 3.4], ...prof, [HOP.z1 - HOP.z0 + 2.2, HOP.rTop + 1.4]], F, P), { tone: "hi", crease: "lo" }));
  mid.push(L(G.arcOf(F, HOP.z1 - HOP.z0 + 2.2, HOP.rTop + 1.4, P, { least: -1 }), { tone: "mid" }));
  back.push(box(HOP.x - 3, HOP.x + 3, FACE_Y, HOP.y - 2, HOP.z0 + 4, HOP.z0 + 12, { tone: "mid" }, 2, 0.3));
  routes.hopper = { top: [HOP.x, MY, HOP.z1 + 4], spout: [HOP.x, MY, HOP.z0 - 6] };
}

// the pancreas press: shelf, C-frame, head, die; the punch, the sensor lever and the key chute move
{
  const { x0, x1, shelf, top, punch, dieTop } = PRESS;
  back.push(box(x0, x1, FACE_Y, -2, shelf - 6, shelf, { tone: "mid" }, 3, 0.6));
  mid.push(box(x1 - 12, x1, -24, -4, shelf, top, { tone: "mid", r: 2 }, 3, 0.6));                 // column
  mid.push(box(punch - 12, x1, -24, -4, top - 16, top, { tone: "mid", r: 2 }, 3, 0.6));          // head arm
  mid.push(box(punch - 12, punch + 12, -24, -4, shelf, dieTop - 6, { tone: "mid", r: 2 }, 3, 0.6)); // die block
  mid.push(box(punch - 9, punch + 9, -22, -6, dieTop - 6, dieTop, { tone: "hi", crease: "lo", r: 1.5 }, 3, 0.4));
  mid.push(S(k.cylinder(punch, -14, 6, top - 22, 6, P, 28), { tone: "mid" }));                     // gland
  mid.push(L(k.knurl(punch, -14, 6, top - 22, top - 16, 30, P), { tone: "lo" }));
  front.push(D([screw(x1 - 6, -4, shelf + 8), screw(x1 - 6, -4, top - 8), screw(punch - 8, -4, top - 4)], { size: 0.5 }));
  // gussets under the shelf, column ribs, a flywheel on the column (its spokes turn while it stamps), the key cavity
  for (const x of [x0 + 8, x1 - 8]) back.push(box(x - 2, x + 2, FACE_Y, -8, shelf - 22, shelf - 6, { tone: "mid" }, 2, 0.3));
  front.push(L([x1 - 9, x1 - 3].map((x) => k.segment([x, -3.95, shelf], [x, -3.95, top - 16], P)).join(""), { tone: "faint" }));
  mid.push(disc(x1 - 6, -4, top - 40, 0, 4, 15, { tone: "mid" }), disc(x1 - 6, -4, top - 40, 4, 6, 11, { tone: "hi", crease: "lo" }));
  front.push(`<g transform="${faceM(x1 - 6, 2.05, top - 40)}"><g data-fly><path class="iso-line" data-tone="mid" d="M-10 0H10M0 -10V10M-7 -7L7 7M-7 7L7 -7"/></g><circle r="2.2" class="needle-hub"/></g>`);
  front.push(`<path class="iso-line" data-tone="lo" transform="${faceM(punch, -5.95, dieTop)}" d="M-7 -0.8h3.6m3.4 0h7.6v1.6h-14.6z" style="display:none"/>`);
  front.push(plateSvg(x0 + 2, x1 - 16, -3.4, shelf - 4, shelf + 6, "PANCREAS"));
  // the glucose sensor: a pendulum lever hanging over the end of rail 1, linked to the press by a rod
  const lv = [RAILS[0][1] - 8, -17, zAt(RAILS[0], RAILS[0][1] - 8) + 20];
  back.push(box(lv[0] - 3, lv[0] + 3, FACE_Y, -20, lv[2] - 3, lv[2] + 3, { tone: "mid", r: 1 }, 2, 0.3));
  mid.push(box(lv[0] - 1, x1 - 12, -21, -19, lv[2] + 6, lv[2] + 8, { tone: "mid", r: 0.6 }, 2, 0.2));
  mid.push(box(lv[0] - 1.2, lv[0] + 1.2, -21, -19, lv[2] + 2, lv[2] + 8, { tone: "mid", r: 0.5 }, 2, 0.2));
  // the key chute from the die down to the start of rail 2
  const c0 = [punch - 12, FACE_Y, dieTop - 1], c1 = [RAILS[1][1] - 2, FACE_Y, zAt(RAILS[1], RAILS[1][1])];
  const len = Math.hypot(c1[0] - c0[0], c1[2] - c0[2]), a = [(c0[0] - c1[0]) / len, 0, (c0[2] - c1[2]) / len];
  const F = G.frameOf(c1, a, [0, 1, 0], [-a[2], 0, a[0]]);
  mid.push(S(G.prismOf(F, [[0, -2.4], [12, -2.4], [12, 0], [0, 0]], 0, len, P), { tone: "mid" }));
  routes.keyChute = [[punch - 10, MY, dieTop + 3], [RAILS[1][1] - 2, MY, zAt(RAILS[1], RAILS[1][1]) + 3]];
  // the cracks (type 1) and the heat glow (type 2, overworked) live on the press
  const crk = [[punch - 10, -3.9, shelf + 22], [punch - 4, -3.9, shelf + 14], [punch - 6, -3.9, shelf + 8], [punch + 2, -3.9, shelf + 2]];
  front.push(`<g data-crack class="crack" opacity="0">${L(k.pathOf(k.pointsAt(crk, P)), { tone: "red" })}${L(k.pathOf(k.pointsAt([[x1 - 10, -3.9, top - 30], [x1 - 6, -3.9, top - 44], [x1 - 9, -3.9, top - 56]], P)), { tone: "red" })}</g>`);
}

// the insulin pen (insulin from outside, type 1): a turned body over the key chute, its plunger moves (live)
{
  const px = 94, F = G.frameAlong([px, -12, 392], [0, 0, 1]);
  const body = S(G.solidOf([[0, 0.8], [1.6, 1.6, 1], [3, 2.6], [22, 2.6], [22, 3.1], [30, 3.1], [30, 2.4], [33, 2.4]], F, P), { tone: "hi", crease: "lo" });
  const win = `<path class="pen-window" d="${G.disc(6, 18, 2.62, F, P).fill}"/>`;
  const plunger = S(G.disc(33, 38, 1.6, F, P), { tone: "hi", lit: true }) + S(G.disc(38, 40, 2.6, F, P), { tone: "mid" });
  front.push(`<g data-pen opacity="0">${body}${win}<g data-plunger>${plunger}</g></g>`);
}

// the dial gauge on the board face (the readout: blood sugar in mg/dL); numbers + the one engraved label live on it
const dialAt = faceM(DIAL.x, FACE_Y + 7, DIAL.z);
{
  back.push(disc(DIAL.x, FACE_Y, DIAL.z, 0, 4, DIAL.R + 6, { tone: "mid" }));
  back.push(disc(DIAL.x, FACE_Y, DIAL.z, 4, 7, DIAL.R + 2, { tone: "hi", crease: "lo" }));
  back.push(L(ringFace(DIAL.x, FACE_Y + 7.02, DIAL.z, DIAL.R - 1.5), { tone: "lo" }));
  back.push(D(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + 0.2; return at([DIAL.x + Math.cos(a) * (DIAL.R + 3.6), FACE_Y + 4.02, DIAL.z + Math.sin(a) * (DIAL.R + 3.6)]); }), { size: 0.6 }));
}
const dial = { A0: -225, A1: 45, V0: 40, V1: 320 };     // face degrees for 40 and 320 mg/dL (270° sweep)
const angOf = (v) => dial.A0 + (v - dial.V0) / (dial.V1 - dial.V0) * (dial.A1 - dial.A0);
{
  const R = DIAL.R - 4, ticks = [], major = [], nums = [];
  for (let v = 40; v <= 320; v += 10) {
    const a = angOf(v) * Math.PI / 180, big = v % 50 === 0;
    const r0 = R - (big ? 7 : 4), p0 = [Math.cos(a) * r0, Math.sin(a) * r0], p1 = [Math.cos(a) * R, Math.sin(a) * R];
    (big ? major : ticks).push(`M${p0[0].toFixed(2)} ${p0[1].toFixed(2)}L${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`);
    if (big) nums.push(`<text x="${(Math.cos(a) * (R - 13)).toFixed(2)}" y="${(Math.sin(a) * (R - 13) + 2).toFixed(2)}" class="dial-num">${v}</text>`);
  }
  const band = (v0, v1, cls) => { const a0 = angOf(v0) * Math.PI / 180, a1 = angOf(v1) * Math.PI / 180, r = R + 1.6, large = a1 - a0 > Math.PI ? 1 : 0;
    return `<path class="${cls}" d="M${(Math.cos(a0) * r).toFixed(2)} ${(Math.sin(a0) * r).toFixed(2)} A${r} ${r} 0 ${large} 1 ${(Math.cos(a1) * r).toFixed(2)} ${(Math.sin(a1) * r).toFixed(2)}"/>`; };
  const cut = (v) => { const a = angOf(v) * Math.PI / 180, r0 = R + 0.2, r1 = R + 6.4, rt = R + 10.6;
    return `<path class="zone-cut" d="M${(Math.cos(a) * r0).toFixed(2)} ${(Math.sin(a) * r0).toFixed(2)}L${(Math.cos(a) * r1).toFixed(2)} ${(Math.sin(a) * r1).toFixed(2)}"/><text class="zone-num" x="${(Math.cos(a) * rt).toFixed(2)}" y="${(Math.sin(a) * rt + 2).toFixed(2)}">${v}</text>`; };
  back.push(`<g transform="${dialAt}"><g data-zones="fasting" opacity="0">${band(70, 100, "zone-ok")}${band(100, 126, "zone-pre")}${band(126, 320, "zone-hi")}${cut(100)}${cut(126)}</g><g data-zones="ogtt" opacity="0">${band(70, 140, "zone-ok")}${band(140, 200, "zone-pre")}${band(200, 320, "zone-hi")}${cut(140)}${cut(200)}</g><path class="iso-line" data-tone="lo" d="${ticks.join("")}"/><path class="iso-line" data-tone="mid" d="${major.join("")}"/>${nums.join("")}<text x="0" y="22" class="dial-unit">mg/dL</text><text x="0" y="12" class="dial-read" data-read>90</text></g>`);
}

// ---------------- the base-front stations ----------------
const benchPlate = (x, y, w, text) => S(k.slabOf({ x: x - w / 2, y: y - 4, w, d: 8, r: 1 }, 0, 0.8, P, 3, 0.3), { tone: "hi", crease: "lo" }) + `<text class="base-text" transform="${k.topMatrix([x, y + 1.6], 0.82, P, "x")}">${text}</text>`;
const stations = {};
{
  const BY = 34;               // the row's centre line on the base plate
  const items = [];
  // FASTING: a desk clock whose hands read 8 hours
  { const cx = -150, cz = 16, F = G.frameAlong([cx, BY, cz], [0, 1, 0]);
    items.push(box(cx - 9, cx + 9, BY - 5, BY + 3, 0, 3, { tone: "mid" }, 2, 0.4));
    items.push(S(G.disc(-4, 4, 12, F, P), { tone: "mid" }) + S(G.disc(4, 5.2, 10.4, F, P), { tone: "hi", crease: "lo" }));
    const ticks = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `M${(Math.sin(a) * 8.2).toFixed(2)} ${(-Math.cos(a) * 8.2).toFixed(2)}L${(Math.sin(a) * 9.6).toFixed(2)} ${(-Math.cos(a) * 9.6).toFixed(2)}`; }).join("");
    items.push(`<g transform="${faceM(cx, BY + 5.25, cz)}"><path class="iso-line" data-tone="mid" d="${ticks}"/><g data-clock><path class="needle" d="M0 0L0 -7.4"/><path class="needle" style="stroke-width:2" d="M0 0L-4.3 2.5"/></g><circle r="1.2" class="needle-hub"/><text class="clock-text" y="5.4">8 h</text></g>`);
    items.push(benchPlate(cx, BY + 16, 26, "FASTING"));
    stations.fasting = [cx, BY, cz]; }
  // OGTT: a beaker of 75 g glucose drink and a two-hour sand glass
  { const bx = -116, F = G.frameAlong([bx, BY, 0], [0, 0, 1]);
    const cup = G.disc(0, 26, 9, F, P);
    items.push(`<path class="glass-back" d="${cup.fill}"/>`);
    items.push(`<g data-drink>${S(G.disc(0.8, 15, 8.2, F, P), { tone: "hi", className: "drink" })}</g>`);
    items.push(`<path class="glass" d="${cup.fill}"/><path class="iso-line" data-tone="mid" d="${cup.outline}"/>` + L(G.arcOf(F, 26, 9, P, { least: -1 }), { tone: "mid" }));
    items.push(`<text class="beaker-text" transform="${faceM(bx, BY + 9.2, 20)}">75 g</text>`);
    const hx = -92, F2 = G.frameAlong([hx, BY, 0], [0, 0, 1]);
    const glass = G.solidOf([[2, 6.5], [11, 1.2, 1], [13, 1.2, 1], [22, 6.5]], F2, P);
    items.push(S(G.disc(0, 2, 8, F2, P), { tone: "mid" }));
    items.push(`<path class="glass" d="${glass.fill}"/>`);
    items.push(`<g data-sand-top>${S(G.solidOf([[13, 1.2], [15.5, 3], [17, 4.2]], F2, P), { tone: "hi", className: "sand" })}</g><g data-sand-bot>${S(G.solidOf([[2.2, 5.6], [4.5, 4.6], [6, 2.6]], F2, P), { tone: "hi", className: "sand" })}</g>`);
    items.push(`<path class="iso-line" data-tone="mid" d="${glass.outline}"/>`);
    items.push(S(G.disc(22, 24, 8, F2, P), { tone: "mid" }));
    for (const dx of [-6, 6]) items.push(S(k.cylinder(hx + dx, BY, 0.9, 2, 20, P, 10), { tone: "mid", crease: "none" }));
    items.push(benchPlate(-104, BY + 16, 40, "2-HOUR OGTT"));
    stations.ogtt = [bx, BY, 14]; stations.glass = [hx, BY, 12]; }
  // HbA1c: a red blood cell (a biconcave disc) on a stand, glucose stuck to its rim
  { const rx = -60, rz = 18, F = G.frameAlong([rx, BY, rz], [0, 1, 0]);
    items.push(box(rx - 8, rx + 8, BY - 5, BY + 5, 0, 3, { tone: "mid" }, 2, 0.4), S(k.cylinder(rx, BY, 1.4, 3, 6, P, 12), { tone: "mid", crease: "none" }));
    items.push(S(G.solidOf([[-3.2, 0], [-3.2, 8, 1], [-2.4, 11, 1], [-0.6, 12.4, 1], [0.6, 12.4, 1], [2.4, 11, 1], [3.2, 8, 1], [3.2, 0]], F, P), { tone: "hi", className: "rbc" }));
    items.push(`<path class="rbc-dimple" transform="${faceM(rx, BY + 3.3, rz)}" d="M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"/>`);
    const stuck = Array.from({ length: 9 }, (_, i) => { const a = -0.6 + i * 0.5; return `<circle data-glyc="${i}" class="glyc" cx="${(Math.cos(a) * 11.6).toFixed(2)}" cy="${(-Math.sin(a) * 11.6).toFixed(2)}" r="1.5" opacity="0"/>`; }).join("");
    items.push(`<g transform="${faceM(rx, BY + 3.4, rz)}">${stuck}</g>`);
    items.push(benchPlate(rx, BY + 16, 24, "HbA1c"));
    { const gx = -36, gz = 17, R = 9.5, F = G.frameAlong([gx, BY, gz], [0, 1, 0]);
      const A0 = -210, A1 = 30, V0 = 4, V1 = 10, ang = (v) => (A0 + (v - V0) / (V1 - V0) * (A1 - A0)) * Math.PI / 180;
      const arc = (v0, v1, cls) => { const a0 = ang(v0), a1 = ang(v1), r = R - 1.2; return `<path class="${cls} mini" d="M${(Math.cos(a0) * r).toFixed(2)} ${(Math.sin(a0) * r).toFixed(2)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${(Math.cos(a1) * r).toFixed(2)} ${(Math.sin(a1) * r).toFixed(2)}"/>`; };
      const nums = [4, 5, 6, 7, 8, 9, 10].map((v) => `<text class="mini-num" x="${(Math.cos(ang(v)) * (R - 4.6)).toFixed(2)}" y="${(Math.sin(ang(v)) * (R - 4.6) + 0.9).toFixed(2)}">${v}</text>`).join("");
      items.push(box(gx - 4, gx + 4, BY - 4, BY + 2, 0, 3, { tone: "mid" }, 2, 0.3), S(k.cylinder(gx, BY - 1, 1.2, 3, gz - R - 3, P, 10), { tone: "mid", crease: "none" }));
      items.push(S(G.disc(-2, 1.6, R + 1.6, F, P), { tone: "mid" }), S(G.disc(1.6, 2.6, R, F, P), { tone: "hi", crease: "lo" }));
      items.push(`<g transform="${faceM(gx, BY + 2.62, gz)}">${arc(4, 5.7, "zone-ok")}${arc(5.7, 6.5, "zone-pre")}${arc(6.5, 10, "zone-hi")}${nums}<text class="mini-unit" y="5.2">%</text><g data-a1c><path class="needle mini-needle" d="M-1.4 0L${R - 2.6} 0"/></g><circle r="0.9" class="needle-hub"/></g>`);
      stations.a1cDial = { at: [gx, BY, gz], A0, A1, V0, V1 }; }
    stations.a1c = [rx, BY, rz]; }
  // COMPLICATIONS: four small organs fed by capillaries from the reservoir's foot; they darken when sugar stays high
  { const org = [["eye", -6], ["kidney", 34], ["nerve", 74], ["heart", 114]];
    const man = [TUBE.x, 2, 3];
    items.push(box(man[0] - 8, man[0] + 8, -4, 8, 0, 6, { tone: "mid", r: 1.5 }, 2, 0.4));
    org.forEach(([n, x], i) => {
      const route = G.fillet([[man[0] - 4 + i * 2.4, 8, 3], [man[0] - 4 + i * 2.4, 16 + i * 2.5, 3], [x, 16 + i * 2.5, 3], [x, BY - 6, 3]], 3);
      for (const piece of tubePieces(route, 1.2, P, { maxLength: 400 })) items.push(`<g data-cap="${n}">${tubeSvg(piece, { tone: "mid" })}</g>`);
    });
    { const F = G.frameAlong([-6, BY, 14], [0, 1, 0]); items.push(box(-14, 2, BY - 5, BY + 3, 0, 3, { tone: "mid" }, 2, 0.4), S(G.disc(-3, 3, 10, F, P), { tone: "hi", crease: "lo" }), `<g transform="${faceM(-6, BY + 3.1, 14)}"><circle r="6.2" class="iris"/><circle r="2.8" class="pupil"/><circle cx="-2" cy="-2" r="1" class="glint"/></g>`); }
    items.push(box(26, 42, BY - 5, BY + 5, 0, 3, { tone: "mid" }, 2, 0.4), S(G.sphereOf([30, BY, 13], 7, P), { tone: "hi", className: "kidney" }), S(G.sphereOf([38, BY, 11], 6.2, P), { tone: "hi", className: "kidney" }));
    { items.push(box(62, 86, BY - 4, BY + 4, 0, 3, { tone: "mid" }, 2, 0.4)); for (const x of [64, 84]) items.push(S(k.cylinder(x, BY, 1.6, 3, 16, P, 12), { tone: "mid" }));
      const c = k.coil(65, 83, [BY, 14], 3.2, 6, "x", P); items.push(L(c.back, { tone: "lo" }), `<path class="iso-line nerve" data-tone="mid" d="${k.segment([65, BY, 14], [83, BY, 14], P)}"/>`, L(c.front, { tone: "hi" })); }
    { const F = G.frameAlong([114, BY, 3], [0, 0, 1]); items.push(box(106, 122, BY - 5, BY + 5, 0, 3, { tone: "mid" }, 2, 0.4), S(G.solidOf([[0, 4], [3, 8, 1], [8, 9.4, 1], [13, 7, 1], [16, 3]], F, P), { tone: "hi", className: "heart" }), S(G.disc(16, 19, 3.4, F, P), { tone: "mid" })); }
    org.forEach(([n, x]) => items.push(benchPlate(x, BY + 16, 24, n.toUpperCase())));
    const silh = {
      eye: G.disc(-3, 3, 10, G.frameAlong([-6, BY, 14], [0, 1, 0]), P).fill,
      kidney: G.sphereOf([30, BY, 13], 7, P).fill + G.sphereOf([38, BY, 11], 6.2, P).fill,
      nerve: k.slabOf({ x: 64, y: BY - 3.4, w: 20, d: 6.8, r: 3 }, 10.6, 6.8, P, 3).fill,
      heart: G.solidOf([[0, 4], [3, 8, 1], [8, 9.4, 1], [13, 7, 1], [16, 3]], G.frameAlong([114, BY, 3], [0, 0, 1]), P).fill };
    const scars = { eye: [[-10, BY + 3.2, 18], [-4, BY + 3.2, 13], [-1, BY + 3.2, 16]], kidney: [[26, BY + 7, 16], [31, BY + 7, 11], [36, BY + 6.5, 14], [41, BY + 6, 9]], nerve: [[66, BY + 3.6, 16], [72, BY + 3.6, 12], [78, BY + 3.6, 16], [82, BY + 3.6, 12]], heart: [[108, BY + 9, 12], [113, BY + 9.4, 8], [118, BY + 9, 13]] };
    items.push(`<g data-damage opacity="0">${org.map(([n]) => `<g data-dmg="${n}" opacity="0"><path class="damage" d="${silh[n]}"/>${L(k.pathOf(k.pointsAt(scars[n], P)), { tone: "red" })}</g>`).join("")}</g>`);
    stations.organs = Object.fromEntries(org.map(([n, x]) => [n, [x, BY, 12]]));
  }
  // the evidence clipboard: a board on a stand; the live layer puts the captured page in its face plane
  { const x0 = 128, x1 = 176, y = 58, z0 = 6, z1 = 66;
    items.push(box(x0 + 4, x1 - 4, y - 10, y - 2, 0, 3, { tone: "mid" }, 2, 0.4));
    items.push(S(G.prismOf(G.frameOf([x0 + 20, y - 6, 3], [0.0, 0.42, 0.91].map((v, i, A) => v / Math.hypot(...A)), [1, 0, 0], [0, 0.91, -0.42]), [[-2, -1], [2, -1], [2, 1], [-2, 1]], 0, 44, P), { tone: "mid" }));
    items.push(box(x0, x1, y - 1.6, y, z0, z1, { tone: "hi", crease: "lo", r: 1.5 }, 3, 0.6));
    items.push(`<g data-evi transform="${faceM(x0 + 2, y + 0.05, z1 - 6)}"><rect class="evi-paper" x="-0.6" y="-0.6" width="45.2" height="10" rx="0.6"/><image data-evi-img x="0" y="0" width="44" height="8" preserveAspectRatio="none" href=""/><g data-evi-marks></g></g>`);
    items.push(box(x0 + 16, x1 - 16, y - 2.4, y + 1.4, z1 - 4, z1 + 2, { tone: "mid", r: 1 }, 2, 0.4), S(k.cylinder((x0 + x1) / 2, y + 1.4, 1.6, z1 - 3, 4, P, 12), { tone: "mid" }));
    stations.clip = { x0: x0 + 2, y: y + 0.05, top: z1 - 6, w: 44 }; }
  fore.push(...items);
}

// the live layers: marbles, keys, chain dots, cups, punch, lever, needle
const marble = S(G.sphereOf([0, 0, 0], MR, P), { tone: "hi", crease: "none" });
const immune = `<g class="immune"><circle r="3.4"/>${Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return `<path d="M${(Math.cos(a) * 3.2).toFixed(2)} ${(Math.sin(a) * 3.2).toFixed(2)}L${(Math.cos(a) * 5).toFixed(2)} ${(Math.sin(a) * 5).toFixed(2)}"/><circle cx="${(Math.cos(a) * 5.3).toFixed(2)}" cy="${(Math.sin(a) * 5.3).toFixed(2)}" r="0.7"/>`; }).join("")}<circle class="immune-core" cx="-0.8" cy="-0.6" r="1.4"/></g>`;
const keyFace = `<g class="key"><circle class="key-bow" cx="-6.2" cy="0" r="3.6"/><circle class="key-eye" cx="-6.2" cy="0" r="1.4"/><path class="key-blade" d="M-2.8 -1.3H6.8V1.3H5.6V2.9H4.2V1.3H2.9V3.4H1.5V1.3H-2.8Z"/></g>`;
const cup = box(-5.5, 5.5, -27, -12, -2, 0, { tone: "hi", crease: "lo" }, 2, 0.2) + box(-5.5, -4, -27, -12, 0, 5, { tone: "mid" }, 2, 0.2) + box(4, 5.5, -27, -12, 0, 5, { tone: "mid" }, 2, 0.2);
const punchSvg = S(k.cylinder(PRESS.punch, -14, 3.4, PRESS.dieTop + 2, PRESS.top - 22 - PRESS.dieTop - 2, P, 24), { tone: "hi", lit: true, crease: "none" }) + S(k.cylinder(PRESS.punch, -14, 5, PRESS.dieTop + 2, 4, P, 24), { tone: "hi", lit: true });
const lever = { pivot: [RAILS[0][1] - 8, -16.5, zAt(RAILS[0], RAILS[0][1] - 8) + 20], len: 13 };

const machine = {
  P, W, H, MY, MR, FACE_Y, routes, cabinets, rails: RAILS, tube: TUBE, stations, elev: ELEV, hopper: HOP, press: PRESS, dial: { ...DIAL, ...dial, matrix: dialAt }, lever,
  screen: { center: at([0, MY, 230]) },
};
writeFileSync(join(WEB, "machine.json"), JSON.stringify(machine));
const css = readFileSync(join(HERE, "../../../tools/repos17/anatomy/kit/iso.css"), "utf8");
const svg = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
<defs><g id="marble">${marble}</g><g id="immune">${immune}</g><radialGradient id="puffG"><stop offset="0" stop-color="#c9c9c6" stop-opacity=".9"/><stop offset=".6" stop-color="#deded9" stop-opacity=".55"/><stop offset="1" stop-color="#eeeeea" stop-opacity="0"/></radialGradient><g id="keyface">${keyFace}</g><g id="cup">${cup}</g></defs>
<g id="cam">
 <g id="L-back">${back.join("")}</g>
 <g id="L-mid">${mid.join("")}</g>
 <g id="L-chain"></g>
 <g id="L-live"><g data-punch>${punchSvg}</g><g id="marbles"></g><g id="keys"></g></g>
 <g id="L-front">${front.join("")}</g>
 <g id="L-needle"><g transform="${dialAt}"><path class="needle" data-needle d="M-6 0 L${DIAL.R - 10} 0"/><circle class="needle-hub" r="3"/></g></g>
 <g id="L-fore">${fore.join("")}</g>
 <g id="L-keys-docked"></g>
 <g id="L-sprites"></g>
</g></svg>`;
const page = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}
html,body{margin:0;background:var(--anatomy-page);overflow:hidden}
#stage{position:relative;width:var(--w);height:var(--h);overflow:hidden;background:radial-gradient(120% 80% at 50% 40%,var(--anatomy-card),var(--anatomy-page))}
#stage .iso-svg{position:absolute;inset:0;width:100%;height:100%}
.iso{--anatomy-weight:var(--lw,1.2px)}
.glass{fill:#dfe8ee;fill-opacity:.28;stroke:none}
.glass-back{fill:#cfd9e0;fill-opacity:.35;stroke:none}
.keyhole{fill:var(--anatomy-hi)}
.rust .iso-fill,.rust .iso-shade,.rust .iso-top{fill:#b0603a !important}
.dial-num{font:600 6px Archivo,sans-serif;fill:var(--anatomy-hi);text-anchor:middle}
.dial-unit{font:600 4.2px Archivo,sans-serif;fill:var(--anatomy-mid);text-anchor:middle;letter-spacing:.3px}
.dial-read{font:800 11px Archivo,sans-serif;fill:var(--anatomy-strong);text-anchor:middle}
.zone-ok,.zone-pre,.zone-hi{fill:none;stroke-width:2.6;stroke-linecap:butt}
.zone-ok{stroke:#30a46c}.zone-pre{stroke:#e2a33d}.zone-hi{stroke:#e5484d}
.plate-text{font:800 4.4px Archivo,sans-serif;fill:var(--anatomy-mid);text-anchor:middle;letter-spacing:.5px}
.chain{stroke-width:calc(var(--lw) * 1.6)}
.lever-arm{fill:#000}
.peg circle{fill:var(--anatomy-faint)}
.base-text{font:800 3.6px Archivo,sans-serif;fill:var(--anatomy-mid);text-anchor:middle;letter-spacing:.4px}
.clock-text{font:700 3px Archivo,sans-serif;fill:var(--anatomy-mid);text-anchor:middle}
.beaker-text{font:800 3.4px Archivo,sans-serif;fill:#7a5310;text-anchor:middle}
.drink .iso-fill,.drink .iso-shade,.drink .iso-top{fill:#f2d58a !important;opacity:.85}
.sand .iso-fill,.sand .iso-shade,.sand .iso-top{fill:#e0b860 !important}
.rbc .iso-fill,.rbc .iso-shade[data-shade="3"],.rbc .iso-top{fill:#d9534f !important}
.rbc .iso-shade[data-shade="0"],.rbc .iso-shade[data-shade="1"]{fill:#b63d3a !important}.rbc .iso-shade[data-shade="2"]{fill:#c94743 !important}
.rbc-dimple{fill:#c2403c;opacity:.55}
.glyc{fill:#fff;stroke:#b08a3a;stroke-width:.3}
.kidney .iso-fill,.kidney .iso-shade,.kidney .iso-top{fill:#b9675a !important}
.heart .iso-fill,.heart .iso-shade,.heart .iso-top{fill:#d65a5a !important}
.iris{fill:#6c8fb3}.pupil{fill:#1d2733}.glint{fill:#fff}
.damage{fill:#7a3b1d;opacity:.32;mix-blend-mode:multiply}
.mini{stroke-width:1.3}
.mini-num{font:700 2.1px Archivo,sans-serif;fill:var(--anatomy-hi);text-anchor:middle}
.mini-unit{font:700 2.2px Archivo,sans-serif;fill:var(--anatomy-mid);text-anchor:middle}
.mini-needle{stroke-width:.9}
.pen-window{fill:#f0c75e;opacity:.8}
.zone-ok,.zone-pre,.zone-hi{stroke-width:4.6 !important}
.crack .iso-line{stroke-width:calc(var(--lw) * 2.8) !important}
.zone-cut{stroke:#18181a;stroke-width:1.1;fill:none}
.zone-num{font:800 5.6px Archivo,sans-serif;fill:#18181a;text-anchor:middle}
.evi-paper{fill:#fff;stroke:#d4d4d6;stroke-width:.3}
.evi-mark{fill:#f0b429;opacity:.38;mix-blend-mode:multiply}
.evi-ring{fill:none;stroke:#e0a526;stroke-width:.45}
.immune circle,.immune path{fill:#b9a8f0;stroke:#5b48b8;stroke-width:.35}
.immune .immune-core{fill:#5b48b8;stroke:none}
.damage{fill:#5a1d0e !important;opacity:.42 !important;mix-blend-mode:multiply}
.needle{stroke:#000;stroke-width:1.6;stroke-linecap:round;fill:none}
.needle-hub{fill:var(--anatomy-hi)}
.key-bow,.key-blade{fill:#e0a526;stroke:#7a5310;stroke-width:.35}
.key-eye{fill:var(--anatomy-paper);stroke:#7a5310;stroke-width:.3}
</style></head><body class="iso" data-theme="light"><div id="stage">${svg}<div id="caps"></div></div>
<script type="module" src="./live.js"></script></body></html>`;
writeFileSync(join(WEB, "index.html"), page);
console.log("wrote web/index.html", (page.length / 1e6).toFixed(2), "MB; machine.json");
