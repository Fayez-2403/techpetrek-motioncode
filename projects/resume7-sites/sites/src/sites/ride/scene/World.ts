import * as THREE from 'three';
import { makeSky } from './sky';
import { makeTerrain, makeVista } from './terrain';
import { makeRoad } from './road';
import { makeProps } from './props';
import { makeBike, REAR } from './bike';
import { makeMotes, makeTrail, makeClouds } from './fx';
import { FisheyeRig, makeFinalPass } from './lens';
import { SUN_DIR, LIGHT } from './palette';

// The High Pass ride. One cumulative distance, `travel` (metres), drives the road, the wheels, everything at the
// roadside, the terrain and the odometer; the lens width w comes from the scroll position.
export const SPEED = 17;            // m/s, about 61 km/h across the plain
export const TRAVEL0 = 975;         // the first km stone (LEH 150) stands 25 m ahead of the opening frame
export const lehKm = (travel: number) => 151 - travel / 1000;

export class RideWorld {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  rig: FisheyeRig;
  private rt: THREE.WebGLRenderTarget;
  private final = makeFinalPass();
  private sky = makeSky();
  private terrain = makeTerrain();
  private vista = makeVista();
  private road;
  private props;
  private bike;
  private motes = makeMotes();
  private trail = makeTrail();
  private clouds = makeClouds();
  private sun: THREE.DirectionalLight;
  private anchor = new THREE.Vector3();
  private sway = new THREE.Vector3();
  private trailOrigin = new THREE.Vector3();
  private w = 0; private h = 0; private pr = 1;
  travel = TRAVEL0;
  frameNo = 0;

  constructor(canvas: HTMLCanvasElement, fonts: { latin: string; deva: string }) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false });
    r.toneMapping = THREE.NoToneMapping;   // tone mapping happens once, in the final pass
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.renderer = r;
    this.pr = Math.min(window.devicePixelRatio || 1, 1.5);
    r.setPixelRatio(this.pr);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true });

    const s = this.scene;
    s.add(this.sky, this.terrain.mesh, this.vista.mesh, this.clouds.group);
    this.road = makeRoad(r.capabilities.getMaxAnisotropy());
    s.add(this.road.mesh);
    this.props = makeProps(fonts.latin, fonts.deva);
    s.add(this.props.group);
    s.add(this.motes.mesh, this.trail.mesh);

    // no PMREM: on the capture GPU its blur shaders take over a minute to compile. Metals read from sun + sky fill.
    this.bike = makeBike(null);
    s.add(this.bike.root);

    // light: one low sun (casts the long shadow) + sky/ground fill
    const sun = new THREE.DirectionalLight(LIGHT.sunColor, LIGHT.sunIntensity);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -13; sc.right = 13; sc.top = 13; sc.bottom = -13; sc.near = 30; sc.far = 150;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025;
    s.add(sun, sun.target);
    this.sun = sun;
    s.add(new THREE.HemisphereLight(LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemiIntensity));

    this.rig = new FisheyeRig(35, new THREE.Vector3(-2.45, 0.5, 5.6), new THREE.Vector3(0.6, 0.62, -6.0), 1.6);
  }

  /** Upload and compile everything before the first frame, so markReady() follows a real render. */
  async init() {
    this.frame(0, 0, false);
    await this.renderer.compileAsync(this.scene, this.rig.camera);
  }

  resize(w: number, h: number) {
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.renderer.setSize(w, h, false);
    this.rt.setSize(Math.round(w * this.pr), Math.round(h * this.pr));
    // landscape: the rider sits right of centre, the title on the left; portrait (phones): centred, a little further back
    const portrait = w / h < 0.9;
    this.rig.offset.set(portrait ? -1.0 : -2.45, portrait ? 0.75 : 0.5, portrait ? 6.6 : 5.6);
    this.rig.look.set(portrait ? 0.1 : 0.6, portrait ? 0.95 : 0.62, -6.0);
    this.rig.save(w / h);
    this.final.mat.uniforms.uAspect.value = w / h;
    this.final.mat.uniforms.uRes.value.set(w * this.pr, h * this.pr);
  }

  /** time: seconds since the tour started (the ride clock); lens: 0..1 width from scroll. */
  frame(time: number, lens: number, draw = true) {
    const travel = TRAVEL0 + time * SPEED;
    this.travel = travel;
    const aspect = this.w / Math.max(1, this.h);

    // the rider weaves a little inside the left lane (India rides on the left)
    const lane = -1.8 + 0.2 * Math.sin(travel / 63);
    const b = this.bike.root;
    b.position.set(lane, 0, 0);
    b.rotation.set(0, -0.2 * Math.cos(travel / 63) / 63, -0.035 * Math.cos(travel / 63));
    this.bike.update(travel, time);
    b.updateMatrixWorld(true);
    this.anchor.copy(this.bike.anchorLocal).applyMatrix4(b.matrixWorld);

    this.road.update(travel);
    this.terrain.update(travel);
    this.vista.update(time);
    this.props.update(travel, time);
    this.clouds.update(time);

    // chase-vehicle sway: a few centimetres, deterministic, so the lock to the rider reads as a real camera
    this.sway.set(0.03 * Math.sin(time * 0.83), 0.02 * Math.sin(time * 1.37 + 0.7), 0);
    this.rig.apply(this.anchor, lens, aspect, this.sway);
    const cam = this.rig.camera;
    this.sky.position.copy(cam.position);

    const pxScale = (this.h * this.pr) / (2 * Math.tan(this.rig.fov0 / 2) * this.rig.spread * (1 + this.rig.curve));
    this.motes.update(travel, time, pxScale);
    this.trailOrigin.set(lane + 0.02, 0, REAR.z + 0.25);
    this.trail.update(time, this.trailOrigin, SPEED, pxScale);

    // the sun's shadow box rides with the bike
    this.sun.target.position.set(lane + 3.5, 0, -4);
    this.sun.position.copy(this.sun.target.position).addScaledVector(SUN_DIR, 90);
    this.sun.target.updateMatrixWorld();

    if (!draw) return;
    const r = this.renderer;
    r.setRenderTarget(this.rt);
    r.render(this.scene, cam);
    r.setRenderTarget(null);
    const u = this.final.mat.uniforms;
    u.tScene.value = this.rt.texture;
    u.uAnchor.value.copy(this.rig.anchorUV());
    u.uCurve.value = this.rig.curve;
    u.uFrame.value = this.frameNo++;
    r.render(this.final.scene, this.final.cam);
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.rt.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mats = (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) as THREE.Material[];
      for (const mm of mats) { for (const v of Object.values(mm)) if (v instanceof THREE.Texture) v.dispose(); mm.dispose(); }
    });
    this.renderer.dispose();
  }
}
