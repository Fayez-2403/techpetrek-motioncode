import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// A low-poly adventure tourer and its rider, built in code on one measured chassis (metres, +y up, -z forward).
// Hard points: rear axle z +0.72 (r 0.34, a 17" wheel), front axle z -0.76 (r 0.37, a 21" wheel), steering head
// (0, 1.02, -0.52), swingarm pivot (0, 0.48, 0.12). One travel number spins both wheels: angle = travel / r.
export const REAR = { z: 0.72, r: 0.34 }, FRONT = { z: -0.76, r: 0.37 };

const UP = new THREE.Vector3(0, 1, 0);

export function makeBike(env: THREE.Texture | null) {
  const root = new THREE.Group();      // follows the lane
  const sprung = new THREE.Group();    // frame + rider, moves on the suspension
  root.add(sprung);

  const M = (color: string, rough = 0.7, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: env ? metal : Math.min(metal, 0.22), envMap: metal > 0.3 ? env : null, envMapIntensity: 0.9, ...extra });   // no env map: a true metal would render black, so it stays mostly diffuse
  const mat = {
    frame: M('#2a2b2e', 0.5, 0.4), tank: M('#6f6a5c', 0.42, 0.15), tankBand: M('#e4dccb', 0.5), seat: M('#1d1c1c', 0.9),
    alu: M('#8a8d8e', 0.34, 0.92), aluDark: M('#55585b', 0.4, 0.8), rubber: M('#191817', 0.92), engine: M('#3a3b3d', 0.45, 0.6),
    fin: M('#77797b', 0.38, 0.85), chrome: M('#9da1a4', 0.2, 1.0), duffel: M('#5d6a4a', 0.95), strap: M('#141414', 0.8),
    jacket: M('#34507e', 0.86), jacketDark: M('#22375a', 0.88), pants: M('#323238', 0.9), boot: M('#2a2420', 0.7), glove: M('#1b1b1d', 0.75),
    helmet: M('#e8e2d5', 0.38, 0.05), visor: M('#16191f', 0.12, 0.6), pack: M('#2b2c2f', 0.85), reflect: M('#9da3a6', 0.3, 0.6),
    lamp: M('#fff1cf', 0.3, 0, { emissive: new THREE.Color('#ffd590'), emissiveIntensity: 2.0 }),
    tail: M('#ff3b2e', 0.3, 0, { emissive: new THREE.Color('#ff2a1c'), emissiveIntensity: 2.2 }),
    screen: M('#1b1f25', 0.38, 0.1, { transparent: true, opacity: 0.55 }),
    blur: M('#2c2c2e', 0.6, 0.5, { transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
    khata: M('#f3efe6', 0.85, 0, { side: THREE.DoubleSide }),
  };

  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
    const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const rbox = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, r);
  // a capsule (or rod) between two points
  const limb = (parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, sx = 1, sz = 1, seg = 7) => {
    const d = b.clone().sub(a), L = d.length();
    const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, L), 3, seg), m);
    o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.scale.set(sx, 1, sz);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const rod = (parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
    const d = b.clone().sub(a), L = d.length();
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 8), m);
    o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.castShadow = true; parent.add(o); return o;
  };
  const tube = (parent: THREE.Object3D, pts: [number, number, number][], r: number, m: THREE.Material) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const o = new THREE.Mesh(new THREE.TubeGeometry(c, 24, r, 7, false), m); o.castShadow = true; parent.add(o); return o;
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ---------- wheels (unsprung) ----------
  function wheel(r: number, front: boolean) {
    const g = new THREE.Group();
    const tyre = new THREE.TorusGeometry(r - 0.062, 0.062, 10, 40); tyre.rotateY(Math.PI / 2);
    add(g, tyre, mat.rubber, [0, 0, 0], [0, 0, 0], [1.15, 1, 1]);
    // knobs: small blocks round the tread so the spin has something to show
    const knob = new THREE.BoxGeometry(0.12, 0.022, 0.035);
    const knobs = new THREE.InstancedMesh(knob, mat.rubber, 40); knobs.castShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2; q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);
      m4.compose(new THREE.Vector3(i % 2 ? 0.02 : -0.02, Math.cos(a) * (r - 0.004), Math.sin(a) * (r - 0.004)), q, new THREE.Vector3(1, 1, 1));
      knobs.setMatrixAt(i, m4);
    }
    g.add(knobs);
    const rim = new THREE.TorusGeometry(r - 0.118, 0.016, 6, 40); rim.rotateY(Math.PI / 2);
    add(g, rim, mat.aluDark);
    const disc = new THREE.CircleGeometry(r - 0.125, 36); disc.rotateY(Math.PI / 2);
    const blur = add(g, disc, mat.blur); blur.castShadow = false; blur.renderOrder = 2;
    const hub = new THREE.CylinderGeometry(0.055, 0.055, 0.17, 14); hub.rotateZ(Math.PI / 2);
    add(g, hub, mat.alu);
    // a few spokes, visible through the blur
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      rod(g, V(i % 2 ? 0.05 : -0.05, 0, 0), V(0, Math.cos(a) * (r - 0.12), Math.sin(a) * (r - 0.12)), 0.004, mat.chrome);
    }
    const bd = new THREE.CylinderGeometry(front ? 0.15 : 0.12, front ? 0.15 : 0.12, 0.008, 28); bd.rotateZ(Math.PI / 2);
    add(g, bd, mat.chrome, [-0.075, 0, 0]);
    return g;
  }
  const rearW = wheel(REAR.r, false); rearW.position.set(0, REAR.r, REAR.z); root.add(rearW);
  const frontW = wheel(FRONT.r, true); frontW.position.set(0, FRONT.r, FRONT.z); root.add(frontW);
  // swingarm + fork tubes follow the axles; they are attached to the root so the wheels stay planted
  for (const sx of [-0.1, 0.1]) {
    rod(root, V(sx, 0.48, 0.12), V(sx, REAR.r, REAR.z), 0.028, mat.frame);
    rod(root, V(sx * 0.95, FRONT.r, FRONT.z), V(sx * 0.95, 1.02, -0.52), 0.026, mat.chrome);
  }
  add(root, rbox(0.14, 0.03, 0.62, 0.012), mat.frame, [0, 0.86, -0.84], [0.38, 0, 0]);    // high front fender (beak)
  add(root, rbox(0.15, 0.025, 0.42, 0.01), mat.frame, [0, 0.74, 0.96], [-0.5, 0, 0]);     // rear hugger

  // ---------- sprung: frame, engine, tank, luggage ----------
  const S = sprung;
  rod(S, V(0, 1.02, -0.52), V(0, 0.86, 0.15), 0.035, mat.frame);       // spine
  rod(S, V(0, 1.0, -0.5), V(0, 0.38, -0.32), 0.03, mat.frame);         // down tube
  add(S, rbox(0.3, 0.33, 0.46, 0.05), mat.engine, [0, 0.52, -0.14]);     // crankcase
  add(S, new THREE.CylinderGeometry(0.15, 0.15, 0.025, 24), mat.alu, [-0.16, 0.5, -0.12], [0, 0, Math.PI / 2]);   // clutch cover
  for (let i = 0; i < 6; i++) add(S, rbox(0.26, 0.022, 0.24, 0.008), mat.fin, [0, 0.69 + i * 0.034, -0.3 - i * 0.012], [0.25, 0, 0]);   // cylinder fins
  add(S, rbox(0.2, 0.08, 0.18, 0.02), mat.engine, [0, 0.9, -0.36], [0.25, 0, 0]);
  tube(S, [[0.05, 0.72, -0.44], [0.12, 0.42, -0.42], [0.18, 0.3, -0.05], [0.2, 0.42, 0.35], [0.24, 0.62, 0.58]], 0.022, mat.chrome);   // exhaust (right)
  add(S, new THREE.CylinderGeometry(0.06, 0.05, 0.42, 14), mat.aluDark, [0.24, 0.66, 0.66], [Math.PI / 2 - 0.3, 0, 0]);
  for (const sx of [-1, 1]) tube(S, [[sx * 0.12, 1.0, -0.42], [sx * 0.27, 0.86, -0.4], [sx * 0.29, 0.6, -0.36], [sx * 0.24, 0.36, -0.22], [sx * 0.12, 0.3, -0.05]], 0.016, mat.frame);   // crash bars
  const tank = add(S, rbox(0.44, 0.26, 0.56, 0.1), mat.tank, [0, 1.0, -0.22], [0.12, 0, 0]);
  add(tank, rbox(0.452, 0.06, 0.4, 0.03), mat.tankBand, [0, 0.02, 0.02]);
  add(S, rbox(0.3, 0.1, 0.62, 0.045), mat.seat, [0, 0.95, 0.3], [-0.04, 0, 0]);
  add(S, rbox(0.27, 0.2, 0.42, 0.03), mat.frame, [0, 0.8, 0.38]);
  add(S, rbox(0.34, 0.03, 0.38, 0.01), mat.frame, [0, 1.02, 0.72]);       // rack
  for (const sx of [-1, 1]) {
    const p = add(S, rbox(0.17, 0.39, 0.5, 0.03), mat.alu, [sx * 0.31, 0.68, 0.66]);
    add(p, rbox(0.176, 0.025, 0.506, 0.01), mat.aluDark, [0, 0.12, 0]);
    add(S, rbox(0.03, 0.42, 0.4, 0.01), mat.frame, [sx * 0.21, 0.72, 0.66]);
  }
  const duffel = add(S, new THREE.CylinderGeometry(0.135, 0.135, 0.58, 16), mat.duffel, [0, 1.17, 0.7], [0, 0, Math.PI / 2]);
  for (const zz of [-0.08, 0.08]) add(S, new THREE.TorusGeometry(0.14, 0.008, 4, 20), mat.strap, [0, 1.17, 0.7 + zz], [0, Math.PI / 2, 0]);
  void duffel;
  add(S, rbox(0.11, 0.05, 0.04, 0.01), mat.tail, [0, 0.98, 1.08]);
  add(S, new THREE.CylinderGeometry(0.09, 0.08, 0.08, 18), mat.frame, [0, 1.08, -0.74], [Math.PI / 2, 0, 0]);
  add(S, new THREE.CircleGeometry(0.075, 18), mat.lamp, [0, 1.08, -0.782], [0, Math.PI, 0]);
  add(S, new THREE.PlaneGeometry(0.36, 0.34), mat.screen, [0, 1.3, -0.68], [-0.38, 0, 0]);
  rod(S, V(-0.39, 1.15, -0.45), V(0.39, 1.15, -0.45), 0.014, mat.chrome);       // handlebar
  for (const sx of [-1, 1]) {
    add(S, rbox(0.06, 0.09, 0.15, 0.02), mat.frame, [sx * 0.41, 1.16, -0.5]);   // hand guard
    rod(S, V(sx * 0.27, 1.17, -0.46), V(sx * 0.31, 1.38, -0.44), 0.006, mat.frame);
    add(S, new THREE.CylinderGeometry(0.045, 0.045, 0.015, 14), mat.frame, [sx * 0.31, 1.4, -0.44], [Math.PI / 2, 0, 0]);
  }

  // ---------- rider ----------
  const R = new THREE.Group(); S.add(R);
  const pelvis = V(0, 1.03, 0.26), neck = V(0, 1.49, 0.03);
  const torso = limb(R, pelvis, neck, 0.155, mat.jacket, 1.32, 0.88, 9);
  void torso;
  // backpack strapped on the back, following the torso lean
  const pack = add(R, rbox(0.31, 0.38, 0.13, 0.04), mat.pack, [0, 1.3, 0.25], [-0.42, 0, 0]);
  add(pack, rbox(0.315, 0.03, 0.135, 0.01), mat.reflect, [0, -0.06, 0]);
  for (const sx of [-1, 1]) {
    const sh = V(sx * 0.2, 1.43, 0.08), el = V(sx * 0.31, 1.24, -0.14), hd = V(sx * 0.37, 1.15, -0.43);
    limb(R, sh, el, 0.06, mat.jacket);
    limb(R, el, hd, 0.052, mat.jacketDark);
    add(R, rbox(0.07, 0.07, 0.11, 0.025), mat.glove, [hd.x, hd.y, hd.z + 0.01]);
    const hip = V(sx * 0.13, 1.0, 0.26), kn = V(sx * 0.22, 0.97, -0.16), an = V(sx * 0.21, 0.52, 0.04);
    limb(R, hip, kn, 0.085, mat.pants);
    limb(R, kn, an, 0.064, mat.pants);
    add(R, rbox(0.11, 0.2, 0.27, 0.03), mat.boot, [sx * 0.21, 0.47, 0.0], [0.1, 0, 0]);
  }
  limb(R, V(0, 1.47, 0.04), V(0, 1.58, -0.01), 0.06, mat.jacketDark);
  const head = new THREE.Group(); head.position.set(0, 1.66, -0.03); R.add(head);
  add(head, new THREE.SphereGeometry(0.148, 22, 16), mat.helmet, [0, 0, 0], [0, 0, 0], [1, 1.03, 1.14]);
  add(head, new THREE.SphereGeometry(0.12, 16, 10), mat.visor, [0, -0.01, -0.07], [0, 0, 0], [1.02, 0.55, 0.85]);
  add(head, rbox(0.17, 0.014, 0.12, 0.006), mat.pack, [0, 0.118, -0.15], [0.3, 0, 0]);      // dual-sport peak, dark so it reads as a peak from behind

  // a white khata tied to the left mirror stalk, and a short string of prayer flags across the rack
  const khataGeo = new THREE.PlaneGeometry(0.07, 0.5, 1, 8); khataGeo.translate(0, -0.25, 0);
  const khata = add(S, khataGeo, mat.khata, [-0.3, 1.33, -0.44]); khata.castShadow = false;
  const kBase = (khataGeo.attributes.position.array as Float32Array).slice();
  const flagCols = ['#2f62b0', '#eee9dd', '#c23a2e', '#2e8a57', '#e8b923'];
  const mini: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const f = add(S, new THREE.PlaneGeometry(0.08, 0.1), new THREE.MeshStandardMaterial({ color: flagCols[i], roughness: 0.9, side: THREE.DoubleSide }), [-0.16 + i * 0.08, 1.3, 0.97]);
    f.castShadow = false; mini.push(f);
  }
  rod(S, V(-0.2, 1.36, 0.97), V(0.2, 1.36, 0.97), 0.003, mat.strap);

  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.castShadow && true; } });

  return {
    root, head,
    /** chest point in bike space: the lens anchor */
    anchorLocal: new THREE.Vector3(0, 1.3, 0.12),
    update(travel: number, time: number) {
      rearW.rotation.x = -travel / REAR.r;
      frontW.rotation.x = -travel / FRONT.r;
      // suspension and the rider's small corrections, from the same station
      S.position.y = 0.007 * Math.sin(travel * 1.73) + 0.004 * Math.sin(travel * 4.1 + 1.3);
      S.rotation.x = 0.0025 * Math.sin(travel * 2.3);
      head.rotation.y = 0.04 * Math.sin(time * 0.7) + 0.02 * Math.sin(time * 1.9);
      head.rotation.x = 0.015 * Math.sin(time * 1.1);
      // the khata streams back in the wind
      const p = khataGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const y0 = kBase[i * 3 + 1], u = -y0 / 0.5;
        p.setXYZ(i, kBase[i * 3] + Math.sin(time * 11 + u * 6) * 0.025 * u, -u * 0.12 + Math.sin(time * 8 + u * 5) * 0.02 * u, u * 0.48);
      }
      p.needsUpdate = true; khataGeo.computeVertexNormals();
      mini.forEach((f, i) => { f.rotation.y = Math.PI / 2 + 0.6 * Math.sin(time * 9 + i * 1.3); f.rotation.x = 0.3 + 0.15 * Math.sin(time * 6 + i); });
    },
  };
}
