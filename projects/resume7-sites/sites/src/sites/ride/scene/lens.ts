import * as THREE from 'three';

// Rider-locked fisheye dolly zoom (MengTo/Skills 3d/scroll-fisheye-dolly-zoom):
//   spread = 1 + 0.72 w  -> the subject-to-camera vector is divided by spread, tan(fov/2) multiplied by spread,
//                           so the visible height at the subject (their product) is unchanged;
//   curve  = 0.30 w^2    -> tan is multiplied again by (1 + curve) for overscan, the projection window is offset so the
//                           saved subject position stays put, and the final pass samples
//                           center + delta * (1 + curve*r2) / (1 + curve), r2 normalised by the furthest corner.
// The pose is rebuilt from the saved one every frame, so nothing accumulates.
export class FisheyeRig {
  camera: THREE.PerspectiveCamera;
  fov0: number;
  offset: THREE.Vector3;       // saved camera position relative to the anchor
  look: THREE.Vector3;         // saved look target relative to the anchor
  quat = new THREE.Quaternion();
  ndc0 = new THREE.Vector2();  // the anchor's saved screen position (NDC)
  w = 0; spread = 1; curve = 0;
  private v = new THREE.Vector3();
  private m = new THREE.Matrix4();

  constructor(fovDeg: number, offset: THREE.Vector3, look: THREE.Vector3, aspect: number) {
    this.fov0 = THREE.MathUtils.degToRad(fovDeg);
    this.offset = offset.clone(); this.look = look.clone();
    this.camera = new THREE.PerspectiveCamera(fovDeg, aspect, 0.25, 14000);
    this.save(aspect);
  }

  /** Save the normal pose: orientation and the anchor's projected position at width 0. */
  save(aspect: number) {
    const cam = this.camera;
    cam.aspect = aspect; cam.fov = THREE.MathUtils.radToDeg(this.fov0); cam.updateProjectionMatrix();
    cam.position.copy(this.offset); cam.lookAt(this.look); cam.updateMatrixWorld();
    this.quat.copy(cam.quaternion);
    this.v.set(0, 0, 0).project(cam); this.ndc0.set(this.v.x, this.v.y);
  }

  /** Rebuild the camera for width w around the anchor (world). groundAt(x, z) gives the terrain height for the clamp. */
  apply(anchor: THREE.Vector3, w: number, aspect: number, sway: THREE.Vector3) {
    const cam = this.camera;
    this.w = w; this.spread = 1 + 0.72 * w; this.curve = 0.3 * w * w;
    cam.quaternion.copy(this.quat);
    cam.position.copy(anchor).addScaledVector(this.offset, 1 / this.spread).add(sway);
    cam.position.y = Math.max(cam.position.y, 0.45);            // clamp above the ground before reprojecting
    cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    // anchor in camera space -> tangent-plane coordinates
    this.v.copy(anchor).applyMatrix4(cam.matrixWorldInverse);
    const u = this.v.x / -this.v.z, vv = this.v.y / -this.v.z;
    const T = Math.tan(this.fov0 / 2) * this.spread * (1 + this.curve);
    const cx = u - this.ndc0.x * T * aspect, cy = vv - this.ndc0.y * T;   // window centre that keeps the anchor at ndc0
    const n = cam.near;
    cam.projectionMatrix.makePerspective(n * (cx - T * aspect), n * (cx + T * aspect), n * (cy + T), n * (cy - T), n, cam.far);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    void this.m;
  }

  /** Effective focal length at the anchor (35 mm full-frame equivalent, 24 mm gate height), without the overscan. */
  focalMM() { return 12 / (Math.tan(this.fov0 / 2) * this.spread); }
  anchorUV() { return new THREE.Vector2(this.ndc0.x * 0.5 + 0.5, this.ndc0.y * 0.5 + 0.5); }
}

// Final pass: barrel around the anchor, a touch of lateral colour at the rim, ACES tone map, sRGB, vignette and grain.
export function makeFinalPass() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: null }, uAnchor: { value: new THREE.Vector2(0.6, 0.4) }, uCurve: { value: 0 }, uAspect: { value: 1.6 },
      uExposure: { value: 1.0 }, uFrame: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tScene; uniform vec2 uAnchor, uRes; uniform float uCurve, uAspect, uExposure, uFrame;
      varying vec2 vUv;
      vec3 aces(vec3 x){ const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14; return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0); }
      vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
      float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      vec2 warp(vec2 uv, float k){
        vec2 d = uv - uAnchor; vec2 da = d * vec2(uAspect, 1.0);
        vec2 c0 = (vec2(0.0) - uAnchor) * vec2(uAspect, 1.0), c1 = (vec2(1.0, 0.0) - uAnchor) * vec2(uAspect, 1.0);
        vec2 c2 = (vec2(0.0, 1.0) - uAnchor) * vec2(uAspect, 1.0), c3 = (vec2(1.0) - uAnchor) * vec2(uAspect, 1.0);
        float far2 = max(max(dot(c0, c0), dot(c1, c1)), max(dot(c2, c2), dot(c3, c3)));
        float r2 = dot(da, da) / far2;
        return uAnchor + d * (1.0 + k * r2) / (1.0 + k);
      }
      void main(){
        vec3 col;
        if (uCurve > 0.0001) {
          vec2 uvG = warp(vUv, uCurve);
          float ca = 0.0045 * uCurve;   // lateral colour grows toward the rim
          vec2 d = uvG - uAnchor;
          col = vec3(texture2D(tScene, uAnchor + d * (1.0 + ca)).r, texture2D(tScene, uvG).g, texture2D(tScene, uAnchor + d * (1.0 - ca)).b);
        } else col = texture2D(tScene, vUv).rgb;
        col = aces(col * uExposure);
        // vignette, a little stronger as the lens widens
        vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
        col *= 1.0 - (0.16 + 0.14 * uCurve / 0.3) * smoothstep(0.35, 1.05, length(q));
        col = toSRGB(col);
        col += (h12(gl_FragCoord.xy + uFrame * 17.0) - 0.5) * 0.018;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return { mat, scene, cam };
}
