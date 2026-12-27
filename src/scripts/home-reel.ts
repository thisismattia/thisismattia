// Phone home: one piece of work at a time fills the screen behind the intro, standing still, in full quality,
// under the site's ASCII pattern, which keeps drifting (dense at the top and bottom, light over the middle). Every image sits in an endless grid of all the work: to change,
// the camera pulls back through the halftone until the grid shows, slides one tile to the right and dives into
// the next image. The same grid is the loader: it appears far out, tile by tile, and the camera dives into the first.
// Tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['gg-phone', 'genki-greens'], ['pm-pure', 'pure-melt'], ['pp-fund', 'precious-plastic'], ['mg-chef', 'maggese'], ['pp-patch', 'precious-plastic'], ['pm-range', 'pure-melt'],
  ['gg-greens', 'genki-greens'], ['pm-almond', 'pure-melt'], ['pp-map', 'precious-plastic'], ['mg-dish', 'maggese'], ['pm-boxes', 'pure-melt'],
]; // vertical, 1000x1600
const N = WORK.length, AC = 4, AR = Math.ceil(N / AC), AW = 320, AH = 512; // atlas of small copies for the grid
const SECONDS = 4.5, TRANS = 1.71, Z_OUT = 0.3, CELL = 1.5; // per image; of which the change; how far it pulls back; css px per dot of the pattern (rounded to whole device pixels)
const mod = (a: number, n: number) => ((a % n) + n) % n;
const f1 = (v: number) => v.toFixed(4);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const band = (a: number, b: number, t: number) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tA, tB, tAtlas; uniform vec2 uRes; uniform vec2 uCam, uKa, uKb; uniform float uClear, uDpr, uText, uOut, uZoom, uShut, uReveal, uAtlas, uDot, uTime; out vec4 o;
const float N = ${f1(N)}, AC = ${f1(AC)}, AR = ${f1(AR)};
const vec3 BG = vec3(.055);
#define DOT uDot
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// the colour of the grid at a point on screen (css px)
// foot: css px averaged into one sample (0 = sharp)
vec4 grid(vec2 px, float foot){
  float ra = uRes.x / uRes.y;
  vec2 S = ra > .625 ? vec2(uRes.x, uRes.x / .625) : vec2(uRes.y * .625, uRes.y); // a tile covers the screen at zoom 1
  vec2 P = S + S.x * .08;                                                          // pitch: tile + gap
  vec2 w = (px - uRes * .5) / uZoom + uCam * P;
  vec2 t = floor((w + P * .5) / P), l = w - t * P;
  if (any(greaterThan(abs(l), S * .5))) return vec4(BG, 0.);
  vec2 lt = l / S + .5;                                                            // 0..1, top-down
  vec3 c;
  vec2 fl = vec2(lt.x, 1. - lt.y);
  float lod = foot > 0. ? log2(max(1., foot * 1000. / (S.x * uZoom))) : 0.;
  if (t == uKa) c = foot > 0. ? textureLod(tA, fl, lod).rgb : texture(tA, fl).rgb;
  else if (t == uKb) c = foot > 0. ? textureLod(tB, fl, lod).rgb : texture(tB, fl).rgb;
  else if (uAtlas > .5) {
    float i = mod(t.x + 5. * t.y, N), col = mod(i, AC), row = floor(i / AC);
    vec2 q = clamp(lt, .004, .996);
    vec2 at = vec2((col + q.x) / AC, 1. - (row + q.y) / AR);
    c = foot > 0. ? textureLod(tAtlas, at, max(0., lod - 1.64)).rgb : texture(tAtlas, at).rgb; // 1.64 = log2(1000 / 320)
  } else c = vec3(.09);
  // loader: tiles appear from the middle out, each at its own moment
  float d = length((t - floor(uCam + .5)) * vec2(1., 1.6));
  float a = clamp(uReveal * 3.2 - d * .38 - hash(t) * .7, 0., 1.);
  return vec4(mix(BG, c, a), a);
}
// 8x8 Bayer threshold, 0..1
float bayer(vec2 p){
  float v = 0., s = 1.;
  for (int i = 0; i < 3; i++) { vec2 b = mod(floor(p), 2.); v += (b.x == b.y ? b.x : 3. - b.x) * s * 16.; p /= 2.; s /= 4.; }
  return v / 64.;
}
// the glyphs of the site's background texture (scripts/dither.ts), lightest to densest, one bit per dot, row by row
const int GLYPHS[7] = int[7](0, 16, 325, 170, 341, 471, 511);
float lit(int lv, vec2 sub){ return float((GLYPHS[lv] >> int(sub.y * 3. + sub.x)) & 1); }
float noise(vec2 p){
  vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// ASCII: every 3x3-dot cell takes one colour from the image and draws the glyph for its brightness
vec4 ascii(vec2 px){
  vec2 dot3 = floor(px / DOT), cell = floor(dot3 / 3.), sub = dot3 - cell * 3.;
  vec4 g = grid((cell + .5) * 3. * DOT, 2.5 * DOT);
  float l = dot(g.rgb, vec3(.299, .587, .114));
  float v = smoothstep(.02, .95, pow(l, .9));
  int lv = int(clamp(floor(v * 4.7 + bayer(cell)), 0., 5.));             // never solid, like the background
  float on = lit(lv, sub);
  vec3 c = g.rgb * min(2.6, mix(1., .8 / max(l, .05), .6));               // the glyph carries the light, the dot the colour
  return vec4(mix(BG, c, on), g.a);
}
// the image at rest: full quality, with the background's glyphs drawn over it in dark ink. Clouds of the pattern gather and thin
// out like the background's, dense at the top and bottom edges, light over the middle.
vec3 rest(vec2 px, vec3 full){
  vec2 dot3 = floor(px / DOT), cell = floor(dot3 / 3.), sub = dot3 - cell * 3.;
  vec2 seed = floor(uCam + .5) * vec2(17.3, 31.7) + 40.;                  // other clouds for every image
  // two layers of cloud drifting against each other, so the dots keep forming and dissolving
  float n = .6 * noise(cell / 24. + seed + uTime * vec2(.3, -.14)) + .4 * noise(cell / 10. + seed * 1.7 + uTime * vec2(-.26, -.5));
  float l = dot(grid((cell + .5) * 3. * DOT, 2.5 * DOT).rgb, vec3(.299, .587, .114));
  // how much ink: never none, so the photo always carries the pattern
  float y = px.y / uRes.y, edge = max(1. - smoothstep(.05, .46, y), smoothstep(.62, .98, y)); // 1 at the top and bottom, 0 in the middle
  float ink = max(.03, .07 + .39 * edge + (n - .5) * mix(.6, 1.3, edge) - (l - .35) * mix(.06, .22, edge)) + 1.6 * uOut;
  int lv = int(clamp(floor(ink * 5. + bayer(cell)), 0., uOut > 0. ? 6. : 5.));
  return full * mix(1., .3, lit(lv, sub));                                // the background's glyphs, drawn dark on the photo
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec4 g = grid(px, 0.);
  float top = 1. - smoothstep(uText + 6., uText + 180., px.y);            // the part behind the text
  float lift = mix(.62, .3, top) * mix(1., 1.25, smoothstep(.2, 1., uShut)) * mix(1., .15, smoothstep(.5, 1., uOut));
  vec3 col; float a = g.a;
  // the change: cell by cell, in dither order, the image turns into glyphs as the camera leaves and back as it lands
  float th = bayer(floor(px / (3. * DOT))) * .8 + .1;
  if (uShut > 0. && smoothstep(.04, .5, uShut) > th) { vec4 m = ascii(px); col = m.rgb; a = m.a; }
  else col = rest(px, g.rgb);
  // during the loader the gaps are see-through, so the name behind the grid shows until the tiles cover it
  float al = mix(1., a, uClear);
  o = vec4(max(col * lift, BG) * al, al);
}`;

type ReelWall = HTMLElement & { reelPause?: (b: boolean) => void; reelOut?: (v: number) => void; reelIntro?: (reveal: number, zoom: number) => void; reelPlay?: () => void; reelReady?: Promise<void> };

export function initHomeReel(wall: HTMLElement, visible: () => boolean, opts: { intro?: boolean } = {}): boolean {
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: Math.min(3, devicePixelRatio) }); } catch { return false; }
  const gl = renderer.gl;
  if (!renderer.isWebgl2) return false;
  gl.clearColor(0, 0, 0, 0);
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
    tA: { value: tex[0] }, tB: { value: tex[1] }, tAtlas: { value: atlas }, uRes: { value: [1, 1] }, uDpr: { value: renderer.dpr }, uTime: { value: 0 }, uDot: { value: Math.round(CELL * renderer.dpr) / renderer.dpr }, uText: { value: 0 }, uOut: { value: 0 },
    uCam: { value: [0, 0] }, uKa: { value: [0, 0] }, uKb: { value: [1, 0] }, uZoom: { value: 1 }, uShut: { value: 0 }, uReveal: { value: 1 }, uAtlas: { value: 0 }, uClear: { value: 0 },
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

  let p = 0, now = 0, playing = !opts.intro; // p counts images: image i holds from i, the change to the next runs over its last TRANS seconds
  // the walk through the grid: each change goes to a random neighbouring tile (any of the eight around it, now and
  // then two away), never straight back and never to an image seen in the last few changes
  const img = (t: number[]) => mod(t[0] + 5 * t[1], N);
  let cur = [0, 0], nxt = [1, 0], zOut = Z_OUT, step = 0;
  const seen: number[] = [0];
  const pick = () => {
    const opts: number[][] = [];
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
      const far = Math.max(Math.abs(dx), Math.abs(dy)); if (!far) continue;
      const t = [cur[0] + dx, cur[1] + dy];
      if (seen.includes(img(t))) continue;
      for (let k = 0; k < (far === 1 ? 3 : 1); k++) opts.push(t); // neighbours more often than two away
    }
    nxt = opts.length ? opts[(Math.random() * opts.length) | 0] : [cur[0] + 1, cur[1]];
    zOut = Z_OUT * (0.85 + Math.random() * 0.3) / Math.max(1, Math.hypot(nxt[0] - cur[0], nxt[1] - cur[1]) * 0.75); // pulls back further for a longer trip
  };
  const setTiles = () => { u.uKa.value = cur; u.uKb.value = nxt; tex[img(cur)] && (u.tA.value = tex[img(cur)]); u.tB.value = tex[img(nxt)]; };
  pick(); setTiles();
  const w = wall as ReelWall;
  w.reelReady = ready;
  let paused = false; w.reelPause = (b) => { paused = b; }; // the page holds the image still while its swipe hint plays
  // Let's talk: the page closes the reel through the halftone (0 open → 1 shut, near black) before going to Contact.
  w.reelOut = (v) => { u.uOut.value = v; draw(); };
  // The loader: the page drives how much of the grid has appeared and how far in the camera is, then hands over.
  if (opts.intro) { u.uClear.value = 1; u.uReveal.value = 0; u.uZoom.value = 0.16; u.uShut.value = 1; }
  w.reelIntro = (reveal, zoom) => { u.uReveal.value = reveal; u.uZoom.value = zoom; u.uShut.value = shutOf(zoom); draw(); };
  w.reelPlay = () => { u.uClear.value = 0; u.uReveal.value = 1; u.uZoom.value = 1; u.uShut.value = 0; playing = true; };
  wall.addEventListener('click', () => { location.href = `/work/${WORK[img(cur)][1]}`; });

  size(); new ResizeObserver(size).observe(wall); document.fonts?.ready.then(size);
  if (still) { const wait = () => (tex[0].image ? draw() : requestAnimationFrame(wait)); wait(); return true; }
  const loop = (time: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (time - (now || time)) / 1000); now = time;
    if (document.hidden || !visible()) return;
    u.uTime.value += dt;
    if (!playing) { u.uCam.value = cur; draw(); return; }
    if (!tex[img(cur)].image || paused) { draw(); return; }
    p += dt / SECONDS;
    if (Math.floor(p) > step) { // arrived: the next tile is home now, choose where to go after it
      step = Math.floor(p); cur = nxt; seen.push(img(cur)); if (seen.length > 5) seen.shift(); pick(); setTiles();
      wall.dispatchEvent(new CustomEvent('reel-swap', { detail: step }));
    }
    const f = p - step, s = Math.max(0, (f - (1 - TRANS / SECONDS)) / (TRANS / SECONDS)); // 0 holding, 0..1 changing
    const out = band(0, 0.42, s) * (1 - band(0.58, 1, s));
    const z = Math.exp(Math.log(zOut) * out);
    u.uZoom.value = z; u.uShut.value = shutOf(z);
    const m = ease(band(0.28, 0.72, s));
    u.uCam.value = [cur[0] + (nxt[0] - cur[0]) * m, cur[1] + (nxt[1] - cur[1]) * m];
    draw();
  };
  requestAnimationFrame(loop);
  return true;
}
