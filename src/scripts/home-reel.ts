// Phone home: one piece of work at a time fills the screen behind the intro, dark and dithered in colour.
// While it holds, the part below the text clears up into the real image, then it sinks back and the next one
// comes through the pixels. It always drifts up. Flick to push it either way, tap to open the case.
import { Renderer, Program, Mesh, Texture, Triangle } from 'ogl';

const WORK: [string, string][] = [
  ['pm-range', 'pure-melt'], ['pp-tiles', 'precious-plastic'], ['mg-marino', 'maggese'], ['gg-box', 'genki-greens'],
  ['pm-boxes', 'pure-melt'], ['pp-chair', 'precious-plastic'], ['gg-tray', 'genki-greens'], ['pm-phone', 'pure-melt'],
];
const SECONDS = 5, SWAP = 0.7, CLEAR = 0.8; // per image; changing image; clearing up / sinking back
const DRIFT = 56, CELL = 4; // css px it climbs; pixel size
const mod = (a: number, n: number) => ((a % n) + n) % n;
const f1 = (v: number) => v.toFixed(4);

const vertex = `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position, 0., 1.); }`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tMap, tNext; uniform vec2 uRes; uniform float uDpr, uF, uText, uTime; out vec4 o;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float bayer(vec2 c){ float s = 0.; for (int i = 0; i < 3; i++) { vec2 b = mod(floor(c / pow(2., float(2 - i))), 2.); s += (2. * b.x + 3. * b.y - 4. * b.x * b.y) * pow(4., float(i)); } return (s + .5) / 64.; }
vec2 cover(vec2 px, float f){ // fills the screen, with room to drift
  vec2 box = vec2(uRes.x, uRes.y + ${f1(DRIFT)}); px.y += (f + .5) * ${f1(DRIFT)};
  float ra = box.x / box.y; vec2 fit = ra > .75 ? vec2(1., .75 / ra) : vec2(ra / .75, 1.);
  vec2 uv = px / box; return (vec2(uv.x, 1. - uv.y) - .5) * fit + .5;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr, cell = floor(px / ${f1(CELL)}), c = (cell + .5) * ${f1(CELL)};
  float d = bayer(cell), af = abs(uF);
  float cloud = .65 * n(cell / 30. + vec2(uTime * .4, -uTime * .15)) + .35 * n(cell / 12. - uTime * .3);
  float turn = smoothstep(${f1(0.5 - SWAP / SECONDS / 2)}, ${f1(0.5 + SWAP / SECONDS / 2)}, af); // .5 exactly between two images
  bool other = clamp(turn * 1.7 - .7 * cloud, 0., 1.) > d;
  // the image as pixels: few colours, ordered dither, dark enough to read on
  vec3 low = other ? textureLod(tNext, cover(c, uF - sign(uF)), 2.5).rgb : textureLod(tMap, cover(c, uF), 2.5).rgb;
  float below = smoothstep(uText - 10., uText + 150., px.y);
  vec3 dith = mix(vec3(.055), floor(low * 3. + d) / 3., mix(.24, .36, below));
  // clearing up, below the text only
  float r = below * (1. - smoothstep(${f1(0.5 - (SWAP / 2 + CLEAR) / SECONDS)}, ${f1(0.5 - SWAP / 2 / SECONDS)}, af));
  r = clamp(r * 1.35 - .35 * cloud, 0., 1.);
  vec3 full = texture(tMap, cover(px, uF)).rgb;
  o = vec4(r > d ? mix(dith, full, smoothstep(0., .9, r)) : dith, 1.);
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
    tMap: { value: tex[0] }, tNext: { value: tex[1] }, uRes: { value: [1, 1] }, uDpr: { value: renderer.dpr }, uF: { value: 0 }, uText: { value: 0 }, uTime: { value: 0 },
  } });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) return; // keep the image wall
  const u = program.uniforms, mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  wall.classList.add('is-reel'); wall.replaceChildren(gl.canvas);

  const draw = (t: number) => { u.uTime.value = t; renderer.render({ scene: mesh }); };
  const intro = [...wall.parentElement!.querySelectorAll<HTMLElement>(':scope > p:not(.clock)')].pop()!;
  const size = () => {
    const W = wall.clientWidth, H = wall.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H); u.uRes.value = [W, H];
    u.uText.value = intro.getBoundingClientRect().bottom - wall.getBoundingClientRect().top;
    if (still) draw(0);
  };

  let p = 0.2, vel = 0, down = false, moved = 0, px = 0, py = 0, pt = 0, now = 0, clock = 0; // p counts images: .5 = the first one, clear
  wall.addEventListener('pointerdown', (e) => { down = true; moved = 0; px = e.clientX; py = e.clientY; pt = e.timeStamp; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dy = e.clientY - py, dt = Math.max(8, e.timeStamp - pt);
    moved += Math.abs(dy) + Math.abs(e.clientX - px); px = e.clientX; py = e.clientY; pt = e.timeStamp;
    p -= dy / 420; vel += ((-dy / 420 / dt) * 1000 - vel) * 0.4;
  });
  addEventListener('pointercancel', () => { down = false; });
  addEventListener('pointerup', (e) => { if (!down) return; down = false; if (moved < 8 && wall.contains(e.target as Node)) location.href = `/work/${WORK[mod(Math.floor(p), WORK.length)][1]}`; });

  size(); new ResizeObserver(size).observe(wall); document.fonts?.ready.then(size);
  if (still) { const wait = () => (tex[0].image ? draw(0) : requestAnimationFrame(wait)); wait(); return; }
  const loop = (time: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (time - (now || time)) / 1000); now = time;
    if (document.hidden || !visible()) return;
    const at = tex[mod(Math.floor(p), WORK.length)];
    if (!at.image) return;
    if (!down) { vel *= Math.exp(-dt * 2.4); p += dt * (1 / SECONDS + Math.max(-3, Math.min(3, vel))); }
    const i = Math.floor(p), f = p - i - 0.5, next = tex[mod(i + (f < 0 ? -1 : 1), WORK.length)]; // f: -.5 arriving, 0 clear, .5 leaving
    u.uF.value = f; u.tMap.value = tex[mod(i, WORK.length)]; u.tNext.value = next.image ? next : u.tMap.value;
    clock = (clock + dt) % 600; draw(clock);
  };
  requestAnimationFrame(loop);
}
