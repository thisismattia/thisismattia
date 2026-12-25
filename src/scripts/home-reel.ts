// Phone home: one piece of work at a time, always moving up. It comes together out of the site's pixels,
// passes whole, and comes apart into pixels again at the top. Flick to push it either way, tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['pm-range', 'pure-melt'], ['pp-site', 'precious-plastic'], ['mg-marino', 'maggese'], ['gg-site', 'genki-greens'], ['pm-bites', 'pure-melt'],
  ['pp-chair', 'precious-plastic'], ['mg-home', 'maggese'], ['pm-phone', 'pure-melt'], ['pm-hand', 'pure-melt'],
];
const SECONDS = 4.6, CELL = 7, SIDE = 28, TOP = 58, BOTTOM = 84; // per image; pixel size; room kept around the image (the button sits below)
const mod = (a: number, n: number) => ((a % n) + n) % n;

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tMap; uniform vec2 uRes, uSize; uniform float uDpr, uX, uTravel, uTop, uCell, uTime; out vec4 o;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;          // css px, from the top left
  float E = clamp((abs(uX) - .05) / .435, 0., 1.), side = sign(uX);                        // 0 whole, 1 gone; + leaving at the top, - arriving
  vec2 q = px - vec2((uRes.x - uSize.x) * .5, uTop - uX * uTravel);               // px inside the image
  // columns of pixels run ahead at the top (or trail behind at the bottom), like loose threads
  float col = floor(q.x / uCell), run = (h(vec2(col, 7.)) * .7 + n(vec2(col * .35, 3.)) * .6) * E * E * uSize.y * .5, y = q.y;
  for (int i = 0; i < 4; i++) { float v = clamp(y / uSize.y, 0., 1.), w = side > 0. ? 1. - v : v; y = q.y + side * run * w * w; }
  q.y = y;
  if (q.x < 0. || q.y < 0. || q.x >= uSize.x || q.y >= uSize.y) { o = vec4(0.); return; }
  vec2 cell = floor(q / uCell), c = (cell + .5) * uCell, uv = q / uSize, cu = min(c / uSize, 1.);
  float edge = side > 0. ? cu.y : 1. - cu.y;                                      // the front sweeps down the image both ways
  float g = clamp((E * 2.2 - edge - (h(cell) * .4 + n(cell * .16 + uTime * .25) * .3)) / .5, 0., 1.);
  float ia = 1000. / 900., ra = uSize.x / uSize.y; vec2 fit = ra > ia ? vec2(1., ia / ra) : vec2(ra / ia, 1.);
  float zoom = .94 - uX * .06; vec2 m = fit * zoom;
  vec3 full = texture(tMap, (vec2(uv.x, 1. - uv.y) - .5) * m + .5).rgb;
  vec3 tile = textureLod(tMap, (vec2(cu.x, 1. - cu.y) - .5) * m + .5, 3.).rgb;
  float l = dot(tile, vec3(.3, .59, .11));
  float s = mix(1.02, 0., smoothstep(.12, 1., g)) * mix(1., .55 + .6 * l, smoothstep(0., .4, g)); // brighter pixels stay bigger
  vec2 d = abs(q - c) / (uCell * .5); float aa = 1.2 / (uCell * .5 * uDpr);
  float on = g <= 0. ? 1. : 1. - smoothstep(s - aa, s, max(d.x, d.y));
  vec3 rgb = mix(full, tile, step(.001, g)); rgb = mix(rgb, vec3(.24 + l * .45), smoothstep(.55, 1., g) * .75);
  o = vec4(rgb * on, on);
}`;

export function initHomeReel(wall: HTMLElement, visible: () => boolean) {
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: Math.min(2.5, devicePixelRatio) }); } catch { return; }
  const gl = renderer.gl;
  if (!renderer.isWebgl2) return;
  gl.clearColor(0, 0, 0, 0);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tex = WORK.map(([name]) => {
    const t = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR }), im = new Image();
    im.onload = () => { t.image = im; }; im.src = `/images/wall/xl/${name}.webp`; return t;
  });
  const program = new Program(gl, { vertex, fragment, depthTest: false, uniforms: {
    tMap: { value: tex[0] }, uRes: { value: [1, 1] }, uSize: { value: [1, 1] }, uDpr: { value: renderer.dpr }, uX: { value: 0 }, uTravel: { value: 0 }, uTop: { value: TOP }, uCell: { value: CELL }, uTime: { value: 0 },
  } });
  const u = program.uniforms, mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  wall.classList.add('is-reel'); wall.replaceChildren(gl.canvas);

  const size = () => {
    const W = wall.clientWidth, H = wall.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H); u.uRes.value = [W, H];
    const h = Math.max(160, Math.min(H - TOP - BOTTOM, (W - 2 * SIDE) * 1.25));
    u.uSize.value = [Math.floor((W - 2 * SIDE) / CELL) * CELL, Math.floor(h / CELL) * CELL]; u.uTravel.value = h * 0.95;
    if (still) draw(0);
  };

  let p = 0.12, vel = 0, down = false, moved = 0, px = 0, py = 0, pt = 0, now = 0; // p counts images: .5 = the first one, whole
  const draw = (t: number) => { u.uTime.value = t; renderer.render({ scene: mesh }); };
  wall.addEventListener('pointerdown', (e) => { down = true; moved = 0; px = e.clientX; py = e.clientY; pt = e.timeStamp; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dy = e.clientY - py, dt = Math.max(8, e.timeStamp - pt);
    moved += Math.abs(dy) + Math.abs(e.clientX - px); px = e.clientX; py = e.clientY; pt = e.timeStamp;
    p -= dy / 420; vel += ((-dy / 420 / dt) * 1000 - vel) * 0.4;
  });
  addEventListener('pointercancel', () => { down = false; });
  addEventListener('pointerup', (e) => { if (!down) return; down = false; if (moved < 8 && wall.contains(e.target as Node)) location.href = `/work/${WORK[mod(Math.floor(p), WORK.length)][1]}`; });

  size(); new ResizeObserver(size).observe(wall);
  if (still) { p = 0.5; u.uX.value = 0; const wait = () => (tex[0].image ? draw(0) : requestAnimationFrame(wait)); wait(); return; }
  const loop = (time: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (time - (now || time)) / 1000); now = time;
    if (document.hidden || !visible()) return;
    if (!tex[mod(Math.floor(p), WORK.length)].image) return;
    if (!down) { vel *= Math.exp(-dt * 2.4); p += dt * (1 / SECONDS + Math.max(-3, Math.min(3, vel))); }
    const f = p - Math.floor(p) - 0.5; // -.5 arriving, 0 whole, .5 gone
    u.uX.value = 0.84 * (f - 0.4 * Math.sin(2 * Math.PI * f) / (2 * Math.PI)); // .84: the next one starts as the last pixels go
    // never stops, slower while it's whole
    u.tMap.value = tex[mod(Math.floor(p), WORK.length)];
    draw(time / 1000);
  };
  requestAnimationFrame(loop);
}
