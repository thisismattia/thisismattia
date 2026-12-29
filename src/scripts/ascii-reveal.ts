// Case images arrive like the loader: they resolve out of the site's ASCII pattern, in patches, instead of fading.
// The pattern is a CSS mask that steps through a few frames of one tile (glyphs of dither.ts, 2px dots, seamless; about as wide as an image, so the patches don't repeat).
export const GLYPHS = [0, 16, 325, 170, 341, 471, 511];
const CELLS = innerWidth < 761 ? 64 : 80, DOT = 2, SIZE = CELLS * 3 * DOT, FRAMES = 8, STEP = 45; // ms per frame
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const bayer = (x: number, y: number) => { let v = 0, s = 16; for (let i = 0; i < 3; i++) { const a = x & 1, b = y & 1; v += (a === b ? a : 3 - a) * s; x >>= 1; y >>= 1; s /= 4; } return v / 64; };
// value noise that wraps at the tile's edge
const lattice = (n: number) => Array.from({ length: n * n }, () => Math.random());
const noise = (g: number[], n: number, x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y); let f = x - i, h = y - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h);
  const at = (a: number, b: number) => g[(b % n) * n + (a % n)];
  return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - h) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * h;
};

let frames: Promise<string[]> | null = null; const keep: HTMLImageElement[] = [];
const build = async () => {
  const px = Math.max(1, Math.round(DOT * Math.min(2, devicePixelRatio))), a = lattice(CELLS / 8), b = lattice(CELLS / 4), out: string[] = [];
  const c = document.createElement('canvas'); c.width = c.height = CELLS * 3 * px; const x = c.getContext('2d')!;
  for (let f = 1; f <= FRAMES; f++) {
    x.clearRect(0, 0, c.width, c.height); x.beginPath();
    for (let cy = 0; cy < CELLS; cy++) for (let cx = 0; cx < CELLS; cx++) {
      const n = 0.65 * noise(a, CELLS / 8, cx / 8, cy / 8) + 0.35 * noise(b, CELLS / 4, cx / 4, cy / 4);
      const g = GLYPHS[Math.max(0, Math.min(6, Math.floor(((f / FRAMES) * 1.7 - n * 0.9) * 6 + bayer(cx, cy))))];
      for (let k = 0; k < 9; k++) if ((g >> k) & 1) x.rect((cx * 3 + (k % 3)) * px, (cy * 3 + Math.floor(k / 3)) * px, px, px);
    }
    x.fill();
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r)); if (!blob) throw new Error('no mask');
    const im = new Image(); im.src = URL.createObjectURL(blob); await im.decode(); keep.push(im); out.push(im.src); // decoded, so no frame blinks
  }
  return out;
};

const loaded = (el: HTMLElement) => new Promise<void>((r) => {
  // a video or a card is ready when its poster or picture is
  let m = (el.matches('img') ? el : el.querySelector('img')) as HTMLImageElement | null;
  const poster = el instanceof HTMLVideoElement && el.poster; if (poster) { m = new Image(); m.src = poster; }
  if (!m || m.complete) return r();
  m.addEventListener('load', () => r(), { once: true }); m.addEventListener('error', () => r(), { once: true }); setTimeout(r, 4000);
});

// always: also animate high up on the screen; step: ms per frame
export const asciiReveal = async (el: HTMLElement, { always = false, step: ms = STEP } = {}) => {
  if (still || !CSS.supports('(mask-image: none) or (-webkit-mask-image: none)')) { el.classList.add('in'); return; }
  let f: string[] = [];
  try { f = await (frames ||= build()); await loaded(el); } catch { el.classList.add('in'); return; }
  const set = (k: string, v: string) => { el.style.setProperty(`-webkit-mask-${k}`, v); el.style.setProperty(`mask-${k}`, v); };
  const r = el.getBoundingClientRect();
  // scrolled past quickly, or loaded late: a short plain fade instead of the pattern, so nothing pops in
  if (!always && r.top < innerHeight * 0.4) { el.classList.add('in'); if (r.bottom > 0) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); return; }
  // each image starts elsewhere in the tile, so neighbours don't match
  set('size', `${SIZE}px ${SIZE}px`); set('repeat', 'repeat'); set('position', `${-6 * Math.round((r.left * 7) % CELLS)}px ${-6 * Math.round(Math.random() * CELLS)}px`);
  const t0 = performance.now(); let last = -1;
  const step = (t: number) => {
    const i = Math.floor(Math.max(0, t - t0) / ms);
    if (i >= f.length) { ['image', 'size', 'repeat', 'position'].forEach((k) => { el.style.removeProperty(`-webkit-mask-${k}`); el.style.removeProperty(`mask-${k}`); }); return; }
    if (i !== last) { last = i; set('image', `url(${f[i]})`); el.classList.add('in'); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if (!still) (window.requestIdleCallback || ((f: () => void) => setTimeout(f, 300)))(() => { frames ||= build(); frames.catch(() => {}); });
