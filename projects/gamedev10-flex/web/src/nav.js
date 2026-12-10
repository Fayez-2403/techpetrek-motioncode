// REAL Recast/Detour (recast-navigation 0.44.0, a WASM port of recastnavigation). A navmesh is generated from the level's
// own geometry (terrain + the settled Jolt crates + the models), then a DetourCrowd of NPC agents crosses it. The crowd
// is stepped once at load and every agent's position is stored per frame.
import { init, Crowd, NavMeshQuery } from 'recast-navigation';
import { threeToSoloNavMesh, NavMeshHelper } from '@recast-navigation/three';

export async function buildNav({ meshes, agents, steps, dt, rng }) {
  await init();
  const { success, navMesh } = threeToSoloNavMesh(meshes, { cs: 0.18, ch: 0.12, walkableSlopeAngle: 38, walkableHeight: 8, walkableClimb: 3, walkableRadius: 2, maxEdgeLen: 24, maxSimplificationError: 1.2, minRegionArea: 8, mergeRegionArea: 20, detailSampleDist: 3, detailSampleMaxError: 0.5 });
  if (!success) throw new Error('navmesh generation failed');
  const query = new NavMeshQuery(navMesh);
  const crowd = new Crowd(navMesh, { maxAgents: agents, maxAgentRadius: 0.6 });
  const list = [], paths = [];
  for (let i = 0; i < agents; i++) {
    const a = Math.PI + 0.75 + (i / (agents - 1) - 0.5) * 0.4, rr = 6.0 + rng() * 2.6;              // start on the west rim (behind Scenario's line-up)
    const from = query.findClosestPoint({ x: Math.cos(a) * rr, y: 1, z: Math.sin(a) * rr }).point;
    const b = -0.75 + (rng() - 0.5) * 0.4, r2 = 6.5 + rng() * 3.0;                                   // walk to the east rim
    const to = query.findClosestPoint({ x: Math.cos(b) * r2, y: 1, z: Math.sin(b) * r2 }).point;
    const ag = crowd.addAgent(from, { radius: 0.32, height: 1.2, maxAcceleration: 10 + rng() * 4, maxSpeed: 3.4 + rng() * 1.4, separationWeight: 1.2, collisionQueryRange: 2.5, pathOptimizationRange: 6 });
    const cp = query.computePath(from, to); paths.push(cp.success ? cp.path.map((v) => ({ x: v.x, y: v.y, z: v.z })) : [from, to]);   // Recast's own path for this agent
    ag.requestMoveTarget(to); list.push(ag);
  }
  const frames = new Float32Array((steps + 1) * agents * 3);
  const write = (f) => list.forEach((ag, i) => { const p = ag.position(), o = (f * agents + i) * 3; frames[o] = p.x; frames[o + 1] = p.y; frames[o + 2] = p.z; });
  write(0);
  for (let f = 1; f <= steps; f++) { crowd.update(dt); write(f); }
  const helper = new NavMeshHelper(navMesh);
  return { frames, agents, steps, dt, helper, paths };
}
