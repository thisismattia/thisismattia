// Phone home: one piece of work at a time fills the screen behind the intro, standing still, in full quality
// under a dark overlay (darker behind the text). Every image sits in an endless grid of all the work: to change,
// the camera pulls back through the halftone until the grid shows, slides one tile to the right and dives into
// the next image. The same grid is the loader: it appears far out, tile by tile, and the camera dives into the first.
// Tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['gg-phone', 'genki-greens'], ['pm-pure', 'pure-melt'], ['pp-fund', 'precious-plastic'], ['mg-chef', 'maggese'], ['pp-patch', 'precious-plastic'], ['pm-range', 'pure-melt'],
  ['gg-greens', 'genki-greens'], ['pm-almond', 'pure-melt'], ['pp-map', 'precious-plastic'], ['mg-dish', 'maggese'], ['pm-boxes', 'pure-melt'],
]; // vertical, 1000x1600
const N = WORK.length, AC = 4, AR = Math.ceil(N / AC), AW = 320, AH = 512; // atlas of small copies for the grid
const SECONDS = 5, TRANS = 1.9, Z_OUT = 0.3, CELL = 1.5; // per image; of which the change; how far it pulls back; css px per halftone cell
const mod = (a: number, n: number) => ((a % n) + n) % n;
const f1 = (v: number) => v.toFixed(4);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const band = (a: number, b: number, t: number) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tA, tB, tAtlas; uniform vec2 uRes; uniform float uDpr, uText, uOut, uCam, uKa, uZoom, uShut, uReveal, uAtlas; out vec4 o;
const float N = ${f1(N)}, AC = ${f1(AC)}, AR = ${f1(AR)};
const vec3 BG = vec3(.055);
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// the colour of the grid at a point on screen (css px)
vec3 grid(vec2 px){
  float ra = uRes.x / uRes.y;
  vec2 S = ra > .625 ? vec2(uRes.x, uRes.x / .625) : vec2(uRes.y * .625, uRes.y); // a tile covers the screen at zoom 1
  vec2 P = S + S.x * .08;                                                          // pitch: tile + gap
  vec2 w = (px - uRes * .5) / uZoom + vec2(uCam * P.x, 0.);
  vec2 t = floor((w + P * .5) / P), l = w - t * P;
  if (any(greaterThan(abs(l), S * .5))) return BG;
  vec2 lt = l / S + .5;                                                            // 0..1, top-down
  vec3 c;
  if (t.y == 0. && t.x == uKa) c = texture(tA, vec2(lt.x, 1. - lt.y)).rgb;
  else if (t.y == 0. && t.x == uKa + 1.) c = texture(tB, vec2(lt.x, 1. - lt.y)).rgb;
  else if (uAtlas > .5) {
    float i = mod(t.x + 5. * t.y, N), col = mod(i, AC), row = floor(i / AC);
    vec2 q = clamp(lt, .004, .996);
    c = texture(tAtlas, vec2((col + q.x) / AC, 1. - (row + q.y) / AR)).rgb;
  } else c = vec3(.09);
  // loader: tiles appear from the middle out, each at its own moment
  float d = length((t - vec2(floor(uCam + .5), 0.)) * vec2(1., 1.6));
  float a = clamp(uReveal * 3.2 - d * .38 - hash(t) * .7, 0., 1.);
  return mix(BG, c, a);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float shut = max(uShut, uOut);
  float k = ${f1(CELL)} * mix(1., 3., smoothstep(.25, 1., shut));       // cell size, coarser while the camera is out
  vec2 cell = floor(px / k), block = floor(px / (2. * k));
  float on = mod(cell.x + cell.y, 2.);                                    // checker: every other cell darkened
  vec3 full = grid(px);
  vec3 ht = grid((block + .5) * 2. * k) * mix(mix(.25, .5, smoothstep(.3, 1., uShut)), 1., on);
  float top = 1. - smoothstep(uText + 6., uText + 180., px.y);            // the part behind the text
  float lift = mix(.62, .3, top) * mix(1., 1.25, smoothstep(.2, 1., uShut)) * mix(1., .15, smoothstep(.5, 1., uOut));
  float grad = 1. - smoothstep(uText, uText + .45 * uRes.y, px.y);     // halftone strongest just under the intro, easing to 20% lower down
  float amt = max(mix(.2, 1., grad), smoothstep(0., .45, shut));
  o = vec4(max(mix(full, ht, amt) * lift, BG), 1.);
}`;

type ReelWall = HTMLElement & { reelOut?: (v: number) => void; reelIntro?: (reveal: number, zoom: number) => void; reelPlay?: () => void; reelReady?: Promise<void> };

export function initHomeReel(wall: HTMLElement, visible: () => boolean, opts: { intro?: boolean } = {}): boolean {
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: false, dpr: Math.min(2.5, devicePixelRatio) }); } catch { return false; }
  const gl = renderer.gl;
  if (!renderer.isWebgl2) return false;
  gl.clearColor(0.055, 0.055, 0.055, 1);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ims: HTMLImageElement[] = [];
  const tex = WORK.map(([name], i) => {
    const t = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR }), im = new Image();
    ims[i] = im; im.onload = () => { t.image = im; }; im.src = `/images/wall/xl/${name}.webp`; return t;
  });
  // the grid uses small copies of every image, packed into one texture once they have all loaded
  const atlas = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR });
  const ready = Promise.all(ims.map((im) => (im.complete && im.naturalWidth ? Promise.resolve() : new Promise<void>((r) => { im.addEventListener('load', () => r(), { once: true }); im.addEventListener('error', () => r(), { once: true }); }))))
    .then(() => {
      const cv = document.createElement('canvas'); cv.width = AC * AW; cv.height = AR * AH;
      const cx = cv.getContext('2d')!;
      ims.forEach((im, i) => { if (im.naturalWidth) cx.drawImage(im, (i % AC) * AW, Math.floor(i / AC) * AH, AW, AH); });
      atlas.image = cv; u.uAtlas.value = 1;
    });
  const program = new Program(gl, { vertex, fragment, depthTest: false, uniforms: {
    tA: { value: tex[0] }, tB: { value: tex[1] }, tAtlas: { value: atlas }, uRes: { value: [1, 1] }, uDpr: { value: renderer.dpr }, uText: { value: 0 }, uOut: { value: 0 },
    uCam: { value: 0 }, uKa: { value: 0 }, uZoom: { value: 1 }, uShut: { value: 0 }, uReveal: { value: 1 }, uAtlas: { value: 0 },
  } });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) return false; // keep the image wall
  const u = program.uniforms, mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  wall.classList.add('is-reel'); wall.replaceChildren(gl.canvas);

  const draw = () => renderer.render({ scene: mesh });
  const intro = wall.parentElement!.querySelector<HTMLElement>('.intro-phone')!;
  const size = () => {
    const W = wall.clientWidth, H = wall.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H); u.uRes.value = [W, H];
    u.uText.value = intro.getBoundingClientRect().bottom - wall.getBoundingClientRect().top;
    draw();
  };
  const shutOf = (z: number) => Math.max(0, Math.min(1, (1 - z) / (1 - Z_OUT)));

  let p = 0, now = 0, playing = !opts.intro; // p counts images: image i holds from i, the change to i+1 runs over its last TRANS seconds
  const w = wall as ReelWall;
  w.reelReady = ready;
  // Let's talk: the page closes the reel through the halftone (0 open → 1 shut, near black) before going to Contact.
  w.reelOut = (v) => { u.uOut.value = v; draw(); };
  // The loader: the page drives how much of the grid has appeared and how far in the camera is, then hands over.
  if (opts.intro) { u.uReveal.value = 0; u.uZoom.value = 0.16; u.uShut.value = 1; }
  w.reelIntro = (reveal, zoom) => { u.uReveal.value = reveal; u.uZoom.value = zoom; u.uShut.value = shutOf(zoom); draw(); };
  w.reelPlay = () => { u.uReveal.value = 1; u.uZoom.value = 1; u.uShut.value = 0; playing = true; };
  wall.addEventListener('click', () => { location.href = `/work/${WORK[mod(Math.floor(p), N)][1]}`; });

  size(); new ResizeObserver(size).observe(wall); document.fonts?.ready.then(size);
  if (still) { const wait = () => (tex[0].image ? draw() : requestAnimationFrame(wait)); wait(); return true; }
  const loop = (time: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (time - (now || time)) / 1000); now = time;
    if (document.hidden || !visible()) return;
    const i = Math.floor(p);
    u.tA.value = tex[mod(i, N)]; u.tB.value = tex[mod(i + 1, N)]; u.uKa.value = i;
    if (!playing) { u.uCam.value = i; draw(); return; }
    if (!tex[mod(i, N)].image) { draw(); return; }
    p += dt / SECONDS;
    const f = p - Math.floor(p), s = Math.max(0, (f - (1 - TRANS / SECONDS)) / (TRANS / SECONDS)); // 0 holding, 0..1 changing
    const out = band(0, 0.42, s) * (1 - band(0.58, 1, s));
    const z = Math.exp(Math.log(Z_OUT) * out);
    u.uZoom.value = z; u.uShut.value = shutOf(z);
    u.uCam.value = Math.floor(p) + ease(band(0.28, 0.72, s));
    draw();
  };
  requestAnimationFrame(loop);
  return true;
}
