// Live ASCII-style texture on a canvas: a grid of small cells, each one a tiny 3x3 'glyph' picked by density
// from the same checker family as the halftone over the phone home: a dot, sparse corners, the two halves of a checker, a dense checker, like ASCII art without the characters. Drifts on its own, speeds up and
// gathers around the cursor while `hover` is hovered. Pauses off screen / in background tabs.

type Opts = {
  /** css px per dither pixel */
  pixel?: number;
  /** element the canvas fills (sized from it) */
  host: HTMLElement;
  /** element whose hover triggers the extra animation (defaults to host) */
  hover?: HTMLElement | Window;
  /** shape of the density field: 'sidebar' (dense top + bottom) or 'field' (open clouds) */
  shape?: 'sidebar' | 'field';
  on?: [number, number, number];
  off?: [number, number, number];
};

const B = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map((v) => v / 64);
const hash = (x: number, y: number) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
const sm = (t: number) => t * t * (3 - 2 * t);
const noise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
// the ramp, lightest to densest: 3x3 masks, row by row
const GLYPHS = ['000000000', '000010000', '101000101', '010101010', '101010101', '111010111', '111111111'].map((g) => [...g].map(Number));

export function initDither(cv: HTMLCanvasElement, opts: Opts) {
  const { host, pixel: P = 3, shape = 'sidebar', on: ON = [0x1b, 0x1b, 0x1b], off: OFF = [0x0e, 0x0e, 0x0e] } = opts;
  const hoverEl = opts.hover ?? host;
  const ctx = cv.getContext('2d')!;
  const C = P * 2; // css px per glyph cell (3x3 sub-pixels)
  let cols = 0, rows = 0, img: ImageData | undefined;
  let t = 0, mx = -1e3, my = -1e3, pull = 0, target = 0, raf = 0, last = 0, frameN = 0, running = false;

  const draw = () => {
    if (!img) return;
    const d = img.data, s2 = 2 * 19 * 19;
    for (let r = 0; r < rows; r++) {
      const y = r / rows;
      const base = shape === 'sidebar'
        ? 0.9 * Math.pow(clamp((y - 0.6) / 0.4), 1.3) + 0.55 * clamp((0.14 - y) / 0.14)
        : 0.25;
      for (let c = 0; c < cols; c++) {
        const n = 0.65 * noise(c / 60 + t * 0.5, r / 60 - t * 0.15) + 0.35 * noise(c / 25 - t * 0.3, r / 25 - t * 0.6);
        let v = shape === 'sidebar' ? (n - 0.55) * 1.1 + base + 0.2 * (1 - c / cols) : (n - 0.45) * 1.6 + base;
        if (pull > 0.001) { const dx = c - mx, dy = r - my; v += 0.55 * pull * Math.exp(-(dx * dx + dy * dy) / s2); }
        // density to a glyph, dithered between neighbouring steps so the ramp has no bands
        const lv = Math.max(0, Math.min(5, Math.floor(Math.min(v, 0.85) * 6.2 + B[(r & 7) * 8 + (c & 7)] - 0.35)));
        const g = GLYPHS[lv], W = cols * 3;
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
          const k = ((r * 3 + j) * W + c * 3 + i) * 4, col = g[j * 3 + i] ? ON : OFF;
          d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  };
  const size = () => {
    cols = Math.ceil(host.clientWidth / C); rows = Math.ceil(host.clientHeight / C);
    if (!cols || !rows) return;
    cv.width = cols * 3; cv.height = rows * 3; img = ctx.createImageData(cols * 3, rows * 3); draw();
  };
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    pull += (target - pull) * Math.min(1, dt * 4);
    t += dt * (0.6 + 1.4 * pull); // slow drift on its own, faster while hovered
    if (pull > 0.05 || (frameN++ & 1) === 0) draw(); // idle drift redraws at ~30fps
    raf = running ? requestAnimationFrame(loop) : 0;
    if (!raf) last = 0;
  };
  const start = () => { if (!raf && running) raf = requestAnimationFrame(loop); };

  size();
  new ResizeObserver(size).observe(host);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let onScreen = true;
  const sync = () => { running = !document.hidden && onScreen; if (running) start(); };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(host);
  document.addEventListener('visibilitychange', sync);
  sync();
  hoverEl.addEventListener('pointerenter', () => { target = 1; start(); });
  hoverEl.addEventListener('pointerleave', () => { target = 0; start(); });
  (hoverEl as HTMLElement).addEventListener('pointermove', ((e: PointerEvent) => {
    const b = host.getBoundingClientRect();
    mx = (e.clientX - b.left) / C; my = (e.clientY - b.top + host.scrollTop) / C;
  }) as EventListener);
}
