// Phone home: one portrait at a time, drifting up. It fades in and out through the grey 1-bit texture
// of the desktop sidebar (scripts/dither.ts). Flick to push it either way, tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['pm-range', 'pure-melt'], ['pp-tiles', 'precious-plastic'], ['mg-marino', 'maggese'], ['gg-box', 'genki-greens'],
  ['pm-boxes', 'pure-melt'], ['pp-chair', 'precious-plastic'], ['gg-tray', 'genki-greens'], ['pm-phone', 'pure-melt'],
];
const SECONDS = 4.6, FADE = 0.65, DRIFT = 40; // per image; fade in / out; css px it climbs while on screen
const SIDE = 28, TOP = 46, CELL = 3;
const mod = (a: number, n: number) => ((a % n) + n) % n;

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tMap; uniform vec2 uRes, uSize; uniform float uDpr, uF, uTop, uTime; out vec4 o;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float bayer(vec2 c){ float s = 0.; for (int i = 0; i < 3; i++) { vec2 b = mod(floor(c / pow(2., float(2 - i))), 2.); s += (2. * b.x + 3. * b.y - 4. * b.x * b.y) * pow(4., float(i)); } return s / 64.; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;  // css px, from the top left
  vec2 org = vec2((uRes.x - uSize.x) * .5, uTop - uF * ${DRIFT.toFixed(1)});
  vec2 cell = floor(px / ${CELL.toFixed(1)}), q = px - org, qc = (cell + .5) * ${CELL.toFixed(1)} - org;
  if (qc.x < 0. || qc.y < 0. || qc.x > uSize.x || qc.y > uSize.y) { o = vec4(0.); return; }
  vec2 uv = clamp(q / uSize, 0., 1.);
  float cloud = .65 * n(cell / 40. + vec2(uTime * .5, -uTime * .15)) + .35 * n(cell / 17. - uTime * .3);
  float E = smoothstep(${(0.5 - FADE / SECONDS).toFixed(4)}, .5, abs(uF));             // 0 whole, 1 gone
  float e = clamp(E * 1.45 - .45 * cloud, 0., 1.), k = 1. - e, d = bayer(cell);
  float ia = .75, ra = uSize.x / uSize.y; vec2 fit = ra > ia ? vec2(1., ia / ra) : vec2(ra / ia, 1.);
  vec3 img = textureLod(tMap, (vec2(uv.x, 1. - uv.y) - .5) * fit * (.95 - uF * .05) + .5, e * 4. + log2(max(1., 900. / (uSize.x * uDpr)))).rgb;
  vec3 grey = vec3(.106);                                                   // #1b1b1b, as in the sidebar
  if (k > d) o = vec4(mix(grey, img, smoothstep(.1, .95, k)), 1.);
  else o = vec4(grey, 1.) * step(d, e * clamp(cloud * 1.6 - .25, .03, .6)); // what's left behind is the texture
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
tMap: { value: tex[0] }, uRes: { value: [1, 1] }, uSize: { value: [1, 1] }, uDpr: { value: renderer.dpr }, uF: { value: 0 }, uTop: { value: TOP + DRIFT / 2 }, uTime: { value: 0 },
  } });
  const u = program.uniforms, mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) return; // keep the image wall
  wall.classList.add('is-reel'); wall.replaceChildren(gl.canvas);

  const size = () => {
    const W = wall.clientWidth, H = wall.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H); u.uRes.value = [W, H];
    // as wide as the text, tall, and off the bottom edge; the button floats over it
    const w = W - 2 * SIDE;
    u.uSize.value = [w, Math.max(H - TOP + 4, w * 1.3)];
    if (still) draw(0);
  };

  let p = 0.12, vel = 0, down = false, moved = 0, px = 0, py = 0, pt = 0, now = 0, clock = 0; // p counts images: .5 = the first one, whole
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
  if (still) { p = 0.5; u.uF.value = 0; const wait = () => (tex[0].image ? draw(0) : requestAnimationFrame(wait)); wait(); return; }
  const loop = (time: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (time - (now || time)) / 1000); now = time;
    if (document.hidden || !visible()) return;
    if (!tex[mod(Math.floor(p), WORK.length)].image) return;
    if (!down) { vel *= Math.exp(-dt * 2.4); p += dt * (1 / SECONDS + Math.max(-3, Math.min(3, vel))); }
    u.uF.value = p - Math.floor(p) - 0.5; // -.5 arriving, 0 whole, .5 gone
    u.tMap.value = tex[mod(Math.floor(p), WORK.length)];
    draw((clock = (clock + dt) % 600));
  };
  requestAnimationFrame(loop);
}
