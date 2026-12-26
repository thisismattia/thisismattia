// Phone home: one piece of work at a time fills the screen behind the intro, standing still.
// Seen through a fine, even halftone screen (like garcy.studio): every other 1.5px cell is darkened, the rest
// shows the image slightly pixelated and dimmed, so the work stays readable. Darker behind the text.
// To change, the whole screen dims and coarsens for a moment and opens on the next image. Tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['pm-boxes', 'pure-melt'], ['gg-phone', 'genki-greens'], ['pp-patch', 'precious-plastic'], ['mg-chef', 'maggese'], ['pm-pure', 'pure-melt'],
  ['pp-bazar', 'precious-plastic'], ['pm-range', 'pure-melt'], ['pp-mould', 'precious-plastic'], ['pm-almond', 'pure-melt'], ['pp-fund', 'precious-plastic'], ['gg-greens', 'genki-greens'], ['mg-dish', 'maggese'],
]; // vertical, 1000x1600
const SECONDS = 5, CLOSE = 0.7, CELL = 1.5; // per image; time to close (and to open again); css px per halftone cell
const mod = (a: number, n: number) => ((a % n) + n) % n;
const f1 = (v: number) => v.toFixed(4);

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tMap; uniform vec2 uRes; uniform float uDpr, uF, uText, uTime; out vec4 o;
vec2 cover(vec2 px){ float ra = uRes.x / uRes.y; vec2 fit = ra > .625 ? vec2(1., .625 / ra) : vec2(ra / .625, 1.), uv = px / uRes; return (vec2(uv.x, 1. - uv.y) - .5) * fit + .5; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float shut = clamp((abs(uF) - ${f1(0.5 - CLOSE / SECONDS)}) / ${f1(CLOSE / SECONDS)}, 0., 1.); // 0 open, 1 closed: the image changes there
  float k = ${f1(CELL)} * mix(1., 3., smoothstep(.2, 1., shut));       // cell size, coarser while changing
  vec2 cell = floor(px / k), block = floor(px / (2. * k));
  float on = mod(cell.x + cell.y, 2.);                                    // checker: every other cell darkened
  vec3 col = texture(tMap, cover((block + .5) * 2. * k)).rgb;              // the image, pixelated to the 2x2 block
  float top = 1. - smoothstep(uText + 6., uText + 160., px.y);            // the part behind the text
  float lift = mix(1., .42, top) * mix(1., .12, shut) + uTime * 0.;
  o = vec4(max(col * mix(.2, .78, on) * lift, vec3(.055)), 1.);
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
