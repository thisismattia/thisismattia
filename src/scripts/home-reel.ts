// Phone home: one piece of work at a time fills the screen behind the intro, standing still, always seen
// through a drifting dither: thin over the image, dark and thick behind the text. To change, the dither gets denser until it's almost closed, and opens on the next image.
// Tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['pm-boxes', 'pure-melt'], ['gg-phone', 'genki-greens'], ['pp-patch', 'precious-plastic'], ['mg-chef', 'maggese'], ['pm-pure', 'pure-melt'],
  ['pp-bazar', 'precious-plastic'], ['pm-range', 'pure-melt'], ['pp-mould', 'precious-plastic'], ['pm-almond', 'pure-melt'], ['pp-fund', 'precious-plastic'], ['gg-greens', 'genki-greens'], ['mg-dish', 'maggese'],
]; // vertical, 1000x1600
const SECONDS = 5, CLOSE = 0.8, CELL = 4; // per image; time to close (and to open again); css px per pixel
const mod = (a: number, n: number) => ((a % n) + n) % n;
const f1 = (v: number) => v.toFixed(4);

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tMap; uniform vec2 uRes; uniform float uDpr, uF, uText, uTime; out vec4 o;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float bayer(vec2 c){ float s = 0.; for (int i = 0; i < 3; i++) { vec2 b = mod(floor(c / pow(2., float(2 - i))), 2.); s += (2. * b.x + 3. * b.y - 4. * b.x * b.y) * pow(4., float(i)); } return (s + .5) / 64.; }
vec2 cover(vec2 px){ float ra = uRes.x / uRes.y; vec2 fit = ra > .625 ? vec2(1., .625 / ra) : vec2(ra / .625, 1.), uv = px / uRes; return (vec2(uv.x, 1. - uv.y) - .5) * fit + .5; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr, cell = floor(px / ${f1(CELL)}), c = (cell + .5) * ${f1(CELL)};
  float d = bayer(cell);
  float cloud = .65 * n(cell / 30. + vec2(uTime * .4, -uTime * .15)) + .35 * n(cell / 12. - uTime * .3);
  float shut = clamp((abs(uF) - ${f1(0.5 - CLOSE / SECONDS)}) / ${f1(CLOSE / SECONDS)}, 0., 1.); // 0 open, 1 closed: the image changes there
  float top = 1. - smoothstep(uText + 6., uText + 130., px.y);             // the part behind the text
  // how many pixels are black
  // always some: thin and drifting over the image, thicker behind the text, almost closed at the change
  float rest = mix(max(.05, -.03 + .36 * cloud), .4 + .3 * cloud, top);
  float dense = mix(rest, .95 - .12 * cloud, shut);
  // what shows between them: the image, in pixels where it's dense
  vec3 full = texture(tMap, cover(px)).rgb, low = textureLod(tMap, cover(c), 2.5).rgb;
  vec3 img = mix(full, floor(low * 4. + d) / 4., smoothstep(0., .4, max(shut, top)));
  img *= mix(1., .2, top) * mix(1., .75, shut);
  o = vec4(d < dense ? mix(vec3(.055), max(low * .42, vec3(.055)), (1. - top) * (1. - smoothstep(0., .5, shut))) : max(img, vec3(.055)), 1.);
}`;

export function initHomeReel(wall: HTMLElement, visible: () => boolean) {
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: false, dpr: Math.min(2.5, devicePixelRatio) }); } catch { return; }
  const gl = renderer.gl;
  if (!renderer.isWebgl2) return;
  gl.clearColor(0.055, 0.055, 0.055, 1);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tex = WORK.map(([name]) => {
    const t = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR }), im = new Image();
    im.onload = () => { t.image = im; }; im.src = `/images/wall/xl/${name}.webp`; return t;
  });
  const program = new Program(gl, { vertex, fragment, depthTest: false, uniforms: {
    tMap: { value: tex[0] }, uRes: { value: [1, 1] }, uDpr: { value: renderer.dpr }, uF: { value: 0 }, uText: { value: 0 }, uTime: { value: 0 },
  } });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) return; // keep the image wall
  const u = program.uniforms, mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  wall.classList.add('is-reel'); wall.replaceChildren(gl.canvas);

  const draw = (t: number) => { u.uTime.value = t; renderer.render({ scene: mesh }); };
  const intro = wall.parentElement!.querySelector<HTMLElement>('.intro-phone')!;
  const size = () => {
    const W = wall.clientWidth, H = wall.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H); u.uRes.value = [W, H];
    u.uText.value = intro.getBoundingClientRect().bottom - wall.getBoundingClientRect().top;
    if (still) draw(0);
  };

  let p = 0.2, now = 0, clock = 0; // p counts images: .5 = the first one, open
  wall.addEventListener('click', () => { location.href = `/work/${WORK[mod(Math.floor(p), WORK.length)][1]}`; });

  size(); new ResizeObserver(size).observe(wall); document.fonts?.ready.then(size);
  if (still) { const wait = () => (tex[0].image ? draw(0) : requestAnimationFrame(wait)); wait(); return; }
  const loop = (time: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (time - (now || time)) / 1000); now = time;
    if (document.hidden || !visible()) return;
    const at = tex[mod(Math.floor(p), WORK.length)];
    if (!at.image) return;
    p += dt / SECONDS;
    const i = Math.floor(p);
    u.uF.value = p - i - 0.5; u.tMap.value = tex[mod(i, WORK.length)];
    clock = (clock + dt) % 600; draw(clock);
  };
  requestAnimationFrame(loop);
}
