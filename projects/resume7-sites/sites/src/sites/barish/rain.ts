// Barish rain: beads on glass, after MengTo/Skills rain-on-controls + refract-rain-glass. Every streak brings the water
// that appears on a cap: an impact either feeds a bead or seeds a new one plus a few spray beads. Beads are pinned by
// surface tension (force ~ r) against gravity along the cap (force ~ r^3), so small ones sit and large ones slide.
// Sliding beads sweep up the beads in their path, leave a trail of micro-beads, run over the edge, hang and drop.
// Fixed 1/60 s steps from a seeded rng: the same frames on every capture.
import * as THREE from 'three';

export type Surface = {
  kind: 'key' | 'rim';
  key: number;
  hw: number; hd: number;           // half extents of the wettable top
  area: number;
  dish: number;                      // dish depth (keys)
  run: number; out: number;          // how far a run-off bead descends / moves outward
  pin: number;                       // pinning constant (glass vs bead-blasted aluminium)
  frame: THREE.Matrix4;              // surface-local -> world (origin at the top centre, +y the normal); set by the scene
};

export const M = { Sit: 0, Slide: 1, Run: 2, Hang: 3, Fall: 4, Fly: 5 } as const;
export type Mode = 0 | 1 | 2 | 3 | 4 | 5;
export type Drop = {
  s: number; x: number; y: number; z: number; r: number; vx: number; vy: number; vz: number;
  mode: Mode; t0: number; dur: number; nx: number; nz: number; kick: number; merged: number; trail: number;
  wx: number; wy: number; wz: number; floor: number;
};
export type Splash = { s: number; x: number; z: number; r: number; t: number };
export type Impact = { t: number; s: number; x: number; z: number; r: number };

export function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const G = 980;
const V = new THREE.Vector3();

export class RainSim {
  surfaces: Surface[];
  drops: Drop[] = [];
  splashes: Splash[] = [];
  impacts: Impact[] = [];
  ripples: { x: number; z: number; t: number }[] = [];
  t = 0;
  rate = 24;
  max = 1700;
  private rng: () => number;
  private nextT = 0;
  private cum: number[] = [];
  private gl = [0, -G, 0];              // gravity in the deck frame (all surfaces share its rotation)

  constructor(surfaces: Surface[], seed = 7) {
    this.surfaces = surfaces;
    this.rng = mulberry32(seed);
    let acc = 0; for (const s of surfaces) { acc += s.area; this.cum.push(acc); }
  }

  setGravityFrom(frame: THREE.Matrix4) {
    const e = frame.elements;   // local gravity = R^T (0,-G,0) = -G * (second row of R)
    this.gl = [-G * e[1], -G * e[5], -G * e[9]];
  }

  dishY(s: Surface, x: number, z: number) {
    if (s.kind !== 'key') return 0;
    const f2 = Math.sqrt(Math.sqrt((x / s.hw) ** 4 + (z / s.hd) ** 4));
    return -s.dish * Math.max(0, 1 - f2 * f2);
  }

  private pick() {
    const u = this.rng() * this.cum[this.cum.length - 1];
    let i = 0; while (this.cum[i] < u) i++;
    return i;
  }

  // keep the impact queue filled a little ahead, so the incoming streak can be drawn before contact
  schedule(until: number) {
    while (this.nextT < until) {
      this.nextT += -Math.log(1 - this.rng() * 0.999) / this.rate;
      const s = this.pick(), S = this.surfaces[s];
      const r = 0.04 + 0.1 * this.rng() ** 2;
      this.impacts.push({ t: this.nextT, s, x: (this.rng() * 2 - 1) * (S.hw - r), z: (this.rng() * 2 - 1) * (S.hd - r), r });
    }
  }

  private add(d: Partial<Drop> & { s: number; x: number; z: number; r: number }) {
    if (this.drops.length >= this.max) return null;
    const drop: Drop = { y: 0, vx: 0, vy: 0, vz: 0, mode: M.Sit as Mode, t0: this.t, dur: 0, nx: 0, nz: 0, kick: 0, merged: -9, trail: 0, wx: 0, wy: 0, wz: 0, floor: 0, ...d };
    this.drops.push(drop); return drop;
  }

  private impact(im: Impact) {
    const S = this.surfaces[im.s];
    this.splashes.push({ s: im.s, x: im.x, z: im.z, r: im.r, t: this.t });
    // feed a bead it lands on, else seed a new one
    let hit: Drop | null = null;
    for (const d of this.drops) {
      if (d.s !== im.s || d.mode > M.Slide) continue;
      if (Math.hypot(d.x - im.x, d.z - im.z) < d.r + im.r * 0.8) { hit = d; break; }
    }
    if (hit) { hit.r = Math.cbrt(hit.r ** 3 + im.r ** 3); hit.merged = this.t; }
    else this.add({ s: im.s, x: im.x, z: im.z, r: im.r * 1.08 });
    // a few spray beads thrown on short ballistic arcs
    const n = 2 + Math.floor(this.rng() * 3);
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2, sp = 6 + 16 * this.rng();
      this.add({ s: im.s, x: im.x, z: im.z, y: 0.02, r: 0.011 + 0.014 * this.rng(), vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 9 + 14 * this.rng(), mode: M.Fly });
    }
    void S;
  }

  // a key bottoms out: its beads are shaken loose
  jolt(s: number) {
    for (const d of this.drops) {
      if (d.s !== s || d.mode > M.Slide) continue;
      const a = this.rng() * Math.PI * 2;
      if (d.r < 0.03) { d.mode = M.Fly; d.vy = 10 + 14 * this.rng(); d.vx = Math.cos(a) * 6; d.vz = Math.sin(a) * 6; d.y = 0.01; continue; }
      const sp = 9 + 22 * this.rng();
      d.vx += Math.cos(a) * sp; d.vz += Math.sin(a) * sp + 6; d.mode = M.Slide; d.kick = 0.22; d.merged = this.t;
    }
  }

  step(dt: number) {
    this.t += dt;
    this.schedule(this.t + 0.2);
    while (this.impacts.length && this.impacts[0].t <= this.t) this.impact(this.impacts.shift()!);
    const [gx, gy, gz] = this.gl;
    const alive: Drop[] = [];
    for (const d of this.drops) {
      const S = this.surfaces[d.s];
      if (d.mode === M.Fly) {
        d.vy += gy * 0.35 * dt; d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt;
        if (d.y <= 0) {
          if (Math.abs(d.x) > S.hw || Math.abs(d.z) > S.hd) continue;   // flew off this surface
          d.y = 0; d.vx = d.vy = d.vz = 0; d.mode = M.Sit;
        }
        alive.push(d); continue;
      }
      if (d.mode === M.Sit || d.mode === M.Slide) {
        // gravity along the surface plus the dish pulling towards its centre
        let ax = gx, az = gz;
        if (S.kind === 'key') { ax -= G * S.dish * 0.9 * d.x / (S.hw * S.hw); az -= G * S.dish * 0.9 * d.z / (S.hd * S.hd); }
        const a = Math.hypot(ax, az), drive = a * d.r * d.r;
        if (d.kick > 0) d.kick -= dt;
        if (d.mode === M.Sit) {
          if (drive > S.pin) d.mode = M.Slide;
        }
        if (d.mode === M.Slide) {
          const eff = d.kick > 0 ? 1 : Math.max(0, 1 - S.pin / Math.max(1e-6, drive));
          d.vx += (ax * eff - 13 * d.vx) * dt; d.vz += (az * eff - 13 * d.vz) * dt;
          const sp = Math.hypot(d.vx, d.vz);
          if (d.kick <= 0 && drive < S.pin * 0.75 && sp < 0.25) { d.mode = M.Sit; d.vx = d.vz = 0; }
          const dx = d.vx * dt, dz = d.vz * dt;
          d.x += dx; d.z += dz; d.trail += Math.hypot(dx, dz);
          // a sliding bead leaves a few micro-beads behind
          if (d.trail > 0.16 && d.r > 0.06) {
            d.trail = 0;
            if (this.rng() < 0.45) {
              const rm = 0.011 + 0.01 * this.rng();
              if (this.add({ s: d.s, x: d.x - dx * 3 + (this.rng() - 0.5) * 0.03, z: d.z - dz * 3, r: rm })) d.r = Math.cbrt(Math.max(1e-6, d.r ** 3 - rm ** 3));
            }
          }
          // over the edge?
          const ox = Math.abs(d.x) - (S.hw - d.r * 0.25), oz = Math.abs(d.z) - (S.hd - d.r * 0.25);
          if (ox > 0 || oz > 0) {
            if (S.kind === 'rim' && oz <= 0) continue;           // off a short end of the rim: gone round the corner
            if (S.kind === 'rim' && d.z < 0) continue;           // back edge of the front rim is the well: lost between keys
            d.mode = M.Run; d.t0 = this.t;
            if (ox > oz) { d.nx = Math.sign(d.x); d.nz = 0; d.x = d.nx * S.hw; } else { d.nz = Math.sign(d.z); d.nx = 0; d.z = d.nz * S.hd; }
            d.dur = (S.kind === 'rim' ? 0.34 : 0.16) + 0.12 * this.rng();
          }
        }
        alive.push(d); continue;
      }
      if (d.mode === M.Run) {
        if (this.t - d.t0 >= d.dur) { d.mode = M.Hang; d.t0 = this.t; d.dur = 0.14 + 0.3 * this.rng() * Math.min(1, d.r / 0.15); }
        alive.push(d); continue;
      }
      if (d.mode === M.Hang) {
        if (this.t - d.t0 >= d.dur) {
          // detach: from here on the bead is in world space
          V.set(d.x + d.nx * S.out, -S.run - d.r * 1.2, d.z + d.nz * S.out).applyMatrix4(S.frame);
          d.wx = V.x; d.wy = V.y; d.wz = V.z; d.vx = d.vz = 0; d.vy = -12;
          d.floor = S.kind === 'rim' ? 0.02 : V.y - 0.5;
          d.mode = M.Fall; d.t0 = this.t;
        }
        alive.push(d); continue;
      }
      if (d.mode === M.Fall) {
        d.vy -= G * dt; d.wy += d.vy * dt;
        if (d.wy <= d.floor) { if (S.kind === 'rim') { this.ripples.push({ x: d.wx, z: d.wz, t: this.t }); if (this.ripples.length > 8) this.ripples.shift(); } continue; }
        alive.push(d); continue;
      }
    }
    this.drops = alive;
    this.merge();
    this.splashes = this.splashes.filter((s) => this.t - s.t < 0.2);
  }

  private merge() {
    const by = new Map<number, Drop[]>();
    for (const d of this.drops) { if (d.mode > M.Slide) continue; let l = by.get(d.s); if (!l) by.set(d.s, (l = [])); l.push(d); }
    const dead = new Set<Drop>();
    for (const l of by.values()) {
      for (let i = 0; i < l.length; i++) {
        const a = l[i]; if (dead.has(a)) continue;
        for (let j = i + 1; j < l.length; j++) {
          const b = l[j]; if (dead.has(b)) continue;
          const dx = a.x - b.x, dz = a.z - b.z;
          if (dx * dx + dz * dz < (0.86 * (a.r + b.r)) ** 2) {
            const va = a.r ** 3, vb = b.r ** 3, keep = va >= vb ? a : b, gone = keep === a ? b : a;
            keep.x = (a.x * va + b.x * vb) / (va + vb); keep.z = (a.z * va + b.z * vb) / (va + vb);
            keep.vx = (a.vx * va + b.vx * vb) / (va + vb); keep.vz = (a.vz * va + b.vz * vb) / (va + vb);
            keep.r = Math.cbrt(va + vb); keep.merged = this.t;
            if (gone.mode === M.Slide || gone.kick > 0) { keep.mode = M.Slide; keep.kick = Math.max(keep.kick, gone.kick); }
            dead.add(gone);
          }
        }
      }
    }
    if (dead.size) this.drops = this.drops.filter((d) => !dead.has(d));
  }
}
