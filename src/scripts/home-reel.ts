// Phone home: one piece of work at a time fills the screen behind the intro, standing still, in full quality
// under a dark overlay (darker behind the text). To change, a fine halftone (every other 1.5px cell darkened,
// image pixelated) fades in and coarsens, the next image comes in under it, and it fades out completely. Tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['gg-phone', 'genki-greens'], ['pm-pure', 'pure-melt'], ['pp-fund', 'precious-plastic'], ['mg-chef', 'maggese'], ['pp-patch', 'precious-plastic'], ['pm-range', 'pure-melt'],
  ['gg-greens', 'genki-greens'], ['pm-almond', 'pure-melt'], ['pp-map', 'precious-plastic'], ['mg-dish', 'maggese'], ['pm-boxes', 'pure-melt'],
]; // vertical, 1000x1600
const SECONDS = 5, CLOSE = 0.7, CELL = 1.5; // per image; time to close (and to open again); css px per halftone cell
const mod = (a: number, n: number) => ((a % n) + n) % n;
const f1 = (v: number) => v.toFixed(4);

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tMap; uniform vec2 uRes; uniform float uDpr, uF, uText, uTime, uOut; out vec4 o;
vec2 cover(vec2 px){ float ra = uRes.x / uRes.y; vec2 fit = ra > .625 ? vec2(1., .625 / ra) : vec2(ra / .625, 1.), uv = px / uRes; return (vec2(uv.x, 1. - uv.y) - .5) * fit + .5; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float shut = max(clamp((abs(uF) - ${f1(0.5 - CLOSE / SECONDS)}) / ${f1(CLOSE / SECONDS)}, 0., 1.), uOut); // 0 open, 1 closed: the image changes there; uOut closes it on the way to Contact
  float k = ${f1(CELL)} * mix(1., 3., smoothstep(.3, 1., shut));       // cell size, coarser while changing
  vec2 cell = floor(px / k), block = floor(px / (2. * k));
  float on = mod(cell.x + cell.y, 2.);                                    // checker: every other cell darkened
  vec3 full = texture(tMap, cover(px)).rgb;                               // the image, full quality
  vec3 ht = texture(tMap, cover((block + .5) * 2. * k)).rgb * mix(.25, 1., on); // the halftone, only while changing
  float top = 1. - smoothstep(uText + 6., uText + 180., px.y);            // the part behind the text
  float lift = mix(.62, .3, top) * mix(1., .15, smoothstep(.5, 1., shut)) + uTime * 0.;
  float grad = 1. - smoothstep(uText, uText + .45 * uRes.y, px.y);     // halftone strongest just under the intro, easing to 20% lower down
  float amt = max(mix(.2, 1., grad), smoothstep(0., .45, shut));
  o = vec4(max(mix(full, ht, amt) * lift, vec3(.055)), 1.);
}`;

export function initHomeReel(wall: HTMLElement, visible: () => boolean): boolean {
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: false, dpr: Math.min(2.5, devicePixelRatio) }); } catch { return false; }
  const gl = renderer.gl;
  if (!renderer.isWebgl2) return false;
  gl.clearColor(0.055, 0.055, 0.055, 1);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tex = WORK.map(([name]) => {
    const t = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR }), im = new Image();
    im.onload = () => { t.image = im; }; im.src = `/images/wall/xl/${name}.webp`; return t;
  });
  const program = new Program(gl, { vertex, fragment, depthTest: false, uniforms: {
    tMap: { value: tex[0] }, uRes: { value: [1, 1] }, uDpr: { value: renderer.dpr }, uF: { value: 0 }, uText: { value: 0 }, uTime: { value: 0 }, uOut: { value: 0 },
  } });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) return false; // keep the image wall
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
  // Let's talk: the page closes the reel through the halftone (0 open → 1 shut, near black) before going to Contact.
  (wall as HTMLElement & { reelOut?: (v: number) => void }).reelOut = (v) => { u.uOut.value = v; draw(clock); };
  wall.addEventListener('click', () => { location.href = `/work/${WORK[mod(Math.floor(p), WORK.length)][1]}`; });

  size(); new ResizeObserver(size).observe(wall); document.fonts?.ready.then(size);
  if (still) { const wait = () => (tex[0].image ? draw(0) : requestAnimationFrame(wait)); wait(); return true; }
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
  return true;
}
