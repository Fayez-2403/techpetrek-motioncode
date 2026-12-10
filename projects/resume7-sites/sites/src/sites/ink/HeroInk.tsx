// Ghat Notes hero: the ink proof draws itself under the headline (MengTo/Skills `animate-ink-landscapes`).
// A fixed brush-arrival map (ink_hero_arrival.png, baked in scripts/assets/ink_hero.py) records when the brush reaches
// each pixel: broad overlapping strokes whose advancing edges break into bristles. Paper is visible from the start,
// contours arrive first (dense lines lead faint ones), land wet and dry back, then the softer wash follows behind.
// Driven only by the tour clock (rAF time since `tour:start`), so a capture is frame-exact.
import { useEffect, useRef } from 'react';
import { onTourStart } from '@/lib/tour';

const VS = `attribute vec2 p; varying vec2 uv;
void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

const FS = `precision highp float; varying vec2 uv;
uniform sampler2D uLine, uSoft, uArr; uniform float uT; uniform float uAspect; uniform vec4 uBox[6]; uniform float uFloor[6];
const vec3 INK = vec3(.098, .090, .078);
const vec3 WASH = vec3(.262, .240, .212);
void main(){
  float line = texture2D(uLine, uv).r;
  vec3 soft = texture2D(uSoft, uv).rgb;      // r = wet (bled) line, g = wash density, b = low-frequency noise
  vec3 arr = texture2D(uArr, uv).rgb;        // r = line arrival, g = wash arrival, b = paper grain
  // open paper kept around the live type: signed distance to each measured text box, edge broken by the noise.
  // uFloor is how much drawing survives inside a box: a faint haze behind the headline, clean paper behind small text
  float reserve = 1.;
  for (int i = 0; i < 6; i++) {
    vec4 b = uBox[i];
    vec2 q = max(b.xy - uv, uv - b.zw) * vec2(uAspect, 1.);
    float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
    float m = 1. - smoothstep(.03, .13, sd + (soft.b - .5) * .08);   // fully reserved inside, ragged band 26-115 px out
    reserve = min(reserve, mix(1., uFloor[i], m * step(.0001, b.z - b.x)));
  }
  // line clock: 0.10 s .. 1.95 s; dense contours lead faint hatching
  float tl = .10 + arr.r * 1.85 + .16 * exp(-4. * line);
  float age = uT - tl;
  float cov = smoothstep(0., .08, age);
  float wet = exp(-max(age, 0.) / .24) * cov;
  float lineA = max(line, soft.r * .55 * wet) * cov * (1. + .18 * wet);
  lineA = clamp(lineA, 0., 1.) * reserve;
  // wash clock: 0.80 s .. 2.75 s, pooling a little darker at its advancing edge, granulating with the paper
  float tw = .80 + arr.g * 1.95;
  float wage = uT - tw;
  float wcov = smoothstep(0., .5, wage);
  float rim = exp(-max(wage, 0.) / .30) * smoothstep(0., .06, wage);
  float wash = soft.g * (.80 + .45 * (arr.b - .5));
  float washA = clamp(wash * wcov * (.56 + .30 * rim), 0., 1.) * reserve * reserve;
  // the sheet's top and bottom dissolve into the page paper along a ragged brush edge
  float edge = smoothstep(.0, .07, uv.y + (soft.b - .5) * .05) * (1. - smoothstep(.90, .995, uv.y + (soft.b - .5) * .06));
  lineA *= edge; washA *= edge;
  float a = 1. - (1. - washA) * (1. - lineA);
  vec3 col = INK * lineA + WASH * washA * (1. - lineA);
  gl_FragColor = vec4(col, a);
}`;

const LEAD = 0.42;   // the brush is already moving on the tour's first frame (t = 0 is the reel thumbnail)

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image(); im.decoding = 'async'; im.src = src;
    im.decode().then(() => res(im), rej);
  });
}

export default function HeroInk({ onReady, boxes }: { onReady: () => void; boxes: () => [DOMRect, number][] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false, alpha: true })!;
    let t0 = -1, raf = 0, alive = true, tNow = -1;
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uT = gl.getUniformLocation(prog, 'uT'), uAspect = gl.getUniformLocation(prog, 'uAspect'), uBox = gl.getUniformLocation(prog, 'uBox'), uFloor = gl.getUniformLocation(prog, 'uFloor');
    const measure = () => {   // live text boxes -> artboard uv, so the reserve always matches the type
      const r = cv.getBoundingClientRect(), v = new Float32Array(24), f = new Float32Array(6).fill(1);
      boxes().slice(0, 6).forEach(([b, k], i) => { v.set([(b.left - r.left) / r.width, (b.top - r.top) / r.height, (b.right - r.left) / r.width, (b.bottom - r.top) / r.height], i * 4); f[i] = k; });
      gl.uniform4fv(uBox, v); gl.uniform1fv(uFloor, f); gl.uniform1f(uAspect, r.width / r.height);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      gl.viewport(0, 0, cv.width, cv.height); measure();
    };
    const draw = (t: number) => { tNow = t; measure(); gl.uniform1f(uT, t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const loop = (now: number) => {
      if (!alive) return;
      if (t0 === -2) t0 = now;                      // the tour clock starts on the first frame after tour:start
      const t = t0 < 0 ? -1 : (now - t0) / 1000 + LEAD;
      draw(t);
      if (t < 3.4) raf = requestAnimationFrame(loop);   // the last wash lands by 2.8 s; then the drawing rests
    };

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    Promise.all(['/ink/hero/ink_hero_line.png', '/ink/hero/ink_hero_soft.png', '/ink/hero/ink_hero_arrival.png'].map(loadImage)).then((ims) => {
      if (!alive) return;
      ims.forEach((im, i) => {
        const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.uniform1i(gl.getUniformLocation(prog, ['uLine', 'uSoft', 'uArr'][i]), i);
      });
      resize(); document.fonts.ready.then(() => { if (!alive) return; draw(reduce ? 9 : LEAD); onReady(); });
    });
    const off = onTourStart(() => { if (reduce) return; t0 = -2; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); });
    const onResize = () => { resize(); draw(tNow); };
    window.addEventListener('resize', onResize);
    return () => { alive = false; off(); cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, [onReady, boxes]);
  return <canvas ref={ref} aria-hidden="true" />;
}
