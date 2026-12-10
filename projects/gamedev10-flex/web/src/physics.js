// REAL Jolt Physics (jolt-physics 1.1.2, the official WASM build of jrouwe/JoltPhysics). The crates and barrels are
// simulated once at load on the level's own terrain mesh (Jolt runs deterministically), and every step's transform is
// stored, so window.seek(t) only reads arrays.
import initJolt from 'jolt-physics';

export async function simulate({ triangles, statics = [], bodies, steps, dt }) {
  const Jolt = await initJolt();
  const settings = new Jolt.JoltSettings();
  const pairs = new Jolt.ObjectLayerPairFilterTable(2);
  pairs.EnableCollision(0, 1); pairs.EnableCollision(1, 1);
  const bpi = new Jolt.BroadPhaseLayerInterfaceTable(2, 2);
  bpi.MapObjectToBroadPhaseLayer(0, new Jolt.BroadPhaseLayer(0));
  bpi.MapObjectToBroadPhaseLayer(1, new Jolt.BroadPhaseLayer(1));
  settings.mObjectLayerPairFilter = pairs;
  settings.mBroadPhaseLayerInterface = bpi;
  settings.mObjectVsBroadPhaseLayerFilter = new Jolt.ObjectVsBroadPhaseLayerFilterTable(settings.mBroadPhaseLayerInterface, 2, settings.mObjectLayerPairFilter, 2);
  const jolt = new Jolt.JoltInterface(settings);
  const bi = jolt.GetPhysicsSystem().GetBodyInterface();
  // the terrain as a static mesh shape
  const tl = new Jolt.TriangleList();
  for (let k = 0; k < triangles.length; k += 9) {
    tl.push_back(new Jolt.Triangle(new Jolt.Vec3(triangles[k], triangles[k + 1], triangles[k + 2]), new Jolt.Vec3(triangles[k + 3], triangles[k + 4], triangles[k + 5]), new Jolt.Vec3(triangles[k + 6], triangles[k + 7], triangles[k + 8])));
  }
  const ground = new Jolt.MeshShapeSettings(tl).Create().Get();
  const gs = new Jolt.BodyCreationSettings(ground, new Jolt.RVec3(0, 0, 0), new Jolt.Quat(0, 0, 0, 1), Jolt.EMotionType_Static, 0); gs.mFriction = 0.9;
  bi.CreateAndAddBody(gs, Jolt.EActivation_DontActivate);
  for (const s of statics) {   // static boxes (the models standing on the island)
    const q = new Jolt.Quat(0, Math.sin(s.ry / 2), 0, Math.cos(s.ry / 2));
    bi.CreateAndAddBody(new Jolt.BodyCreationSettings(new Jolt.BoxShapeSettings(new Jolt.Vec3(s.hx, s.hy, s.hz), 0.02).Create().Get(), new Jolt.RVec3(s.x, s.y, s.z), q, Jolt.EMotionType_Static, 0), Jolt.EActivation_DontActivate);
  }
  // jolt.js returns a BodyID by value in one reused temporary, so keep the Body pointers (stable) instead of the ids
  const list = bodies.map((b) => {
    const shape = b.type === 'box' ? new Jolt.BoxShapeSettings(new Jolt.Vec3(b.hx, b.hy, b.hz), 0.02).Create().Get()
      : b.type === 'barrel' ? new Jolt.CylinderShapeSettings(b.hh, b.r, 0.02).Create().Get()
      : new Jolt.SphereShapeSettings(b.r).Create().Get();
    const s = new Jolt.BodyCreationSettings(shape, new Jolt.RVec3(b.x, b.y, b.z), new Jolt.Quat(b.q[0], b.q[1], b.q[2], b.q[3]), Jolt.EMotionType_Dynamic, 1);
    s.mFriction = b.type === 'sphere' ? 0.5 : 0.8; s.mRestitution = 0.18; s.mAngularDamping = b.type === 'sphere' ? 0.6 : 0.1;
    const body = bi.CreateBody(s); bi.AddBody(body.GetID(), Jolt.EActivation_Activate); return body;
  });
  const n = bodies.length, frames = new Float32Array((steps + 1) * n * 7);
  const write = (f) => list.forEach((body, i) => {
    const p = body.GetPosition(), q = body.GetRotation(), o = (f * n + i) * 7;
    frames[o] = p.GetX(); frames[o + 1] = p.GetY(); frames[o + 2] = p.GetZ();
    frames[o + 3] = q.GetX(); frames[o + 4] = q.GetY(); frames[o + 5] = q.GetZ(); frames[o + 6] = q.GetW();
  });
  write(0);
  for (let f = 1; f <= steps; f++) { jolt.Step(dt, 1); write(f); }
  return { frames, n, steps, dt };
}
