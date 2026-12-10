import * as THREE from 'three';

// One light, one sky, one palette for every material in the ride. Colours are authored in sRGB; THREE.Color converts
// them to the linear working space.
export const SUN_DIR = new THREE.Vector3(-0.74, 0.155, 0.66).normalize();   // low sun behind the camera, to the left

export const SKY_UNIFORMS = {
  uSunDir: { value: SUN_DIR.clone() },
  uZenith: { value: new THREE.Color('#153a7c') },
  uMid: { value: new THREE.Color('#3f74b8') },
  uHorizon: { value: new THREE.Color('#c9c3c0') },
  uHorizonSun: { value: new THREE.Color('#f0b97c') },
  uBelt: { value: new THREE.Color('#e2ab9c') },
  uGlow: { value: new THREE.Color('#ffc98c').multiplyScalar(0.9) },
};

export const LIGHT = {
  sunColor: new THREE.Color('#ffc58a'),
  sunIntensity: 4.2,
  hemiSky: new THREE.Color('#86a6d8'),
  hemiGround: new THREE.Color('#a77a50'),
  hemiIntensity: 1.25,
};

export const LIGHT_UNIFORMS = {
  uSunColor: { value: LIGHT.sunColor.clone().multiplyScalar(LIGHT.sunIntensity) },
  uHemiSky: { value: LIGHT.hemiSky.clone().multiplyScalar(LIGHT.hemiIntensity) },
  uHemiGround: { value: LIGHT.hemiGround.clone().multiplyScalar(LIGHT.hemiIntensity) },
};

export const C = {
  sand: '#c79a62', sandDark: '#9c7148', scree: '#a9774c', strata: '#7d5643', mauve: '#6f5a63', snow: '#f4efe9',
  tarmac: '#3b3734', gravel: '#a68862', paint: '#e9e4d6', milestone: '#f2c21b', stone: '#ece6d8',
  flags: ['#2f62b0', '#eee9dd', '#c23a2e', '#2e8a57', '#e8b923'],
};

export const BEND = { value: 1.35e-5 };   // shared road-bend uniform (curved world)
