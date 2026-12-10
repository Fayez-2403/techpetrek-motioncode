// Pure helpers: every value is a function of t and of seeds, never of a clock.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lin = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const mix = (a, b, u) => a + (b - a) * u;
export const eOut = (x) => 1 - Math.pow(1 - clamp(x), 4);
export const eOut3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const eIn = (x) => Math.pow(clamp(x), 3);
export const eIO = (x) => { x = clamp(x); return x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const backOut = (x, c = 1.4) => { x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const pulse = (t, a, w) => Math.exp(-(((t - a) / w) ** 2));
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise1 = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(hash(i + s * 57.3), hash(i + 1 + s * 57.3), u) * 2 - 1; };
export const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });
