import * as THREE from 'three';
import { SKY } from './glsl';
import { SKY_UNIFORMS } from './palette';

// Inward-facing dome that follows the camera's position (keeps world orientation), depth writes off, drawn first.
export function makeSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...SKY_UNIFORMS },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * 0.99999; }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      ${SKY}
      void main(){ gl_FragColor = vec4(skyColor(normalize(vDir)), 1.0); }
    `,
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), mat);
  mesh.renderOrder = -10; mesh.frustumCulled = false;
  return mesh;
}
