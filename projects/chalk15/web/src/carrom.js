// The carrom break, simulated once by the real matter-js (top-down, no gravity in the board's plane) and read back by
// frame: seek(t) only samples these arrays. Units: board units (1 = 400 px in the solver). Contacts feed the clack SFX.
import Matter from 'matter-js';

export function simulateCarrom({ steps = 150 } = {}) {
  const { Engine, Bodies, Composite, Body, Events } = Matter, K = 400, half = 0.78 * K, wall = 80;
  const eng = Engine.create({ gravity: { x: 0, y: 0 } });
  const wallOpt = { isStatic: true, restitution: 0.75, friction: 0 };
  Composite.add(eng.world, [Bodies.rectangle(0, -half - wall / 2, 2 * half + 2 * wall, wall, wallOpt), Bodies.rectangle(0, half + wall / 2, 2 * half + 2 * wall, wall, wallOpt),
    Bodies.rectangle(-half - wall / 2, 0, wall, 2 * half, wallOpt), Bodies.rectangle(half + wall / 2, 0, wall, 2 * half, wallOpt)]);
  const r = 0.045 * K, opt = { restitution: 0.9, friction: 0.01, frictionAir: 0.028, density: 0.002 };
  const list = [{ x: 0, y: 0, kind: 'queen' }];
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; list.push({ x: Math.cos(a) * 2.02 * r, y: Math.sin(a) * 2.02 * r, kind: k % 2 ? 'black' : 'white' }); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + (k % 2 ? 0 : 0), d = k % 2 ? 3.5 * r : 4.04 * r; list.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, kind: k % 2 ? 'white' : 'black' }); }
  const bodies = list.map((c) => ({ ...c, r: r / K, b: Bodies.circle(c.x, c.y, r, opt) }));
  const striker = { x: 0.06 * K, y: 0.56 * K, kind: 'striker', r: 0.062, b: Bodies.circle(0.06 * K, 0.56 * K, 0.062 * K, { ...opt, density: 0.0045, frictionAir: 0.02 }) };
  bodies.push(striker); Composite.add(eng.world, bodies.map((o) => o.b));
  Body.setVelocity(striker.b, { x: -1.3, y: -46 });
  const pockets = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => [sx * (half - 0.05 * K), sy * (half - 0.05 * K)]), pr = 0.075 * K;
  const contacts = []; let step = 0;
  Events.on(eng, 'collisionStart', (e) => e.pairs.forEach((p) => { const a = p.bodyA, b = p.bodyB, v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y); if (v > 2) contacts.push({ step, v: +v.toFixed(2) }); }));
  bodies.forEach((o) => { o.frames = new Float32Array(steps * 3); o.pocket = -1; });
  for (step = 0; step < steps; step++) {
    bodies.forEach((o) => { const p = o.b.position; o.frames.set([p.x / K, p.y / K, o.b.angle], step * 3);
      if (o.pocket < 0 && pockets.some(([px, py]) => Math.hypot(p.x - px, p.y - py) < pr)) { o.pocket = step; Composite.remove(eng.world, o.b); } });
    Engine.update(eng, 1000 / 60);
  }
  return { steps, bodies: bodies.map(({ kind, r: rr, frames, pocket }) => ({ kind, r: rr, frames, pocket })), contacts, half: half / K, pockets: pockets.map(([x, y]) => [x / K, y / K]) };
}
