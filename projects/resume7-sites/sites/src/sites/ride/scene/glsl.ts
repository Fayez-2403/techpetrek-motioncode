// Shared GLSL for the High Pass ride: hash/value noise, the camera-relative road bend and the sky function that the
// sky dome, the terrain haze and the clouds all read (so the haze is the sky's own horizon colour).

export const NOISE = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  float a = hash12(i), b = hash12(i + vec2(1., 0.)), c = hash12(i + vec2(0., 1.)), d = hash12(i + vec2(1., 1.));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y); }
const mat2 ROT = mat2(1.6, 1.2, -1.2, 1.6);
float fbm4(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = ROT * p; a *= .5; } return s; }
float ridged(vec2 p){ float s = 0., a = .55, w = 1.;
  for (int i = 0; i < 5; i++){ float n = 1. - abs(vnoise(p) * 2. - 1.); n *= n; s += a * n * w; w = clamp(n * 1.6, 0., 1.); p = ROT * p; a *= .5; }
  return s; }
`;

// The road ahead bends gently to the right: a camera-relative curved world. d is the distance ahead of the rider.
export const BEND = /* glsl */ `
uniform float uBend;
vec3 bendW(vec3 w){ float d = max(-w.z, 0.); w.x += uBend * d * d; return w; }
`;

export const SKY = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uZenith, uMid, uHorizon, uHorizonSun, uBelt, uGlow;
vec3 skyColor(vec3 dir){
  float y = dir.y, h = max(y, 0.);
  float mu = dot(dir, uSunDir);
  vec3 c = mix(uHorizon, uMid, smoothstep(0.0, 0.16, h));
  c = mix(c, uZenith, smoothstep(0.10, 0.62, h));
  float toward = pow(max(mu, 0.), 1.6);
  c = mix(c, uHorizonSun, toward * (1. - smoothstep(0.0, 0.42, h)) * 0.92);
  float anti = smoothstep(0.1, 1.0, -mu);
  c = mix(c, uBelt, anti * smoothstep(0.004, 0.05, h) * (1. - smoothstep(0.07, 0.24, h)) * 0.55);
  if (y < 0.) c = mix(c, uHorizon * 0.92, smoothstep(0., -0.25, y));
  c += uGlow * (pow(max(mu, 0.), 6.) * 0.35 + pow(max(mu, 0.), 90.) * 2.5);
  return c;
}
vec3 hazeColor(vec3 dir){ return skyColor(normalize(vec3(dir.x, clamp(dir.y, 0., 0.08) * 0.6 + 0.012, dir.z))); }
`;
