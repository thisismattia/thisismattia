// Pixel cursor: a 1-bit arrow that turns into corner brackets over anything clickable,
// plus an orange pixel ripple on click. Mouse/trackpad only; touch keeps the native behaviour.

const ARROW = 'M0 0h1v1H0zM0 1h2v1H0zM0 2h1v1H0zM2 2h1v1H2zM0 3h1v1H0zM3 3h1v1H3zM0 4h1v1H0zM4 4h1v1H4zM0 5h1v1H0zM5 5h1v1H5zM0 6h1v1H0zM6 6h1v1H6zM0 7h1v1H0zM7 7h1v1H7zM0 8h1v1H0zM8 8h1v1H8zM0 9h1v1H0zM5 9h5v1H5zM0 10h1v1H0zM3 10h1v1H3zM6 10h1v1H6zM0 11h1v1H0zM2 11h1v1H2zM4 11h1v1H4zM7 11h1v1H7zM0 12h2v1H0zM5 12h1v1H5zM8 12h1v1H8zM6 13h1v1H6zM9 13h1v1H9zM7 14h2v1H7z';
const ARROW_FILL = 'M1 2h1v1H1zM1 3h2v1H1zM1 4h3v1H1zM1 5h4v1H1zM1 6h5v1H1zM1 7h6v1H1zM1 8h7v1H1zM1 9h4v1H1zM1 10h2v1H1zM4 10h2v1H4zM1 11h1v1H1zM5 11h2v1H5zM6 12h2v1H6zM7 13h2v1H7z';
const BRACKETS = 'M0 0h4v1H0zM0 1h1v3H0zM12 0h4v1h-4zM15 1h1v3h-1zM0 12h1v3H0zM0 15h4v1H0zM15 12h1v3h-1zM12 15h4v1h-4zM7 7h2v2H7z';

const CLICKABLE = 'a, button, [role="button"], label, summary';

export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff5b1f';

  document.documentElement.classList.add('px-cursor');
  const el = document.createElement('div');
  el.className = 'px-cursor-el';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    `<svg class="px-arrow" viewBox="0 0 16 16" width="24" height="24"><path d="${ARROW_FILL}" fill="#0e0e0e"/><path d="${ARROW}" fill="#fff"/></svg>` +
    `<svg class="px-brackets" viewBox="0 0 16 16" width="28" height="28"><path d="${BRACKETS}" fill="#fff"/></svg>`;
  document.body.appendChild(el);

  let x = -100, y = -100, shown = false;
  const move = (e: PointerEvent) => {
    x = e.clientX; y = e.clientY;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (!shown) { shown = true; el.classList.add('is-on'); }
    const t = e.target as Element | null;
    el.classList.toggle('is-hover', !!t?.closest?.(CLICKABLE));
  };
  addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerleave', () => { shown = false; el.classList.remove('is-on'); });
  addEventListener('pointerdown', () => el.classList.add('is-down'));
  addEventListener('pointerup', () => el.classList.remove('is-down'));

  if (reduced) return;

  // Click ripple: an expanding, dithered ring of square pixels that fades out.
  const cv = document.createElement('canvas');
  cv.className = 'px-ripple';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d')!;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const P = 4, DUR = 700, MAXR = 120, RING = 18;
  const ripples: { x: number; y: number; t: number }[] = [];
  let raf = 0;
  const frame = (now: number) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = accent;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i], p = (now - r.t) / DUR;
      if (p >= 1) { ripples.splice(i, 1); continue; }
      const e = 1 - Math.pow(1 - p, 3), rad = 6 + MAXR * e, fade = 1 - p;
      const x0 = Math.floor((r.x - rad - RING) / P), x1 = Math.ceil((r.x + rad + RING) / P);
      const y0 = Math.floor((r.y - rad - RING) / P), y1 = Math.ceil((r.y + rad + RING) / P);
      for (let gy = y0; gy <= y1; gy++) {
        for (let gx = x0; gx <= x1; gx++) {
          const cx = gx * P + P / 2, cy = gy * P + P / 2;
          const d = Math.abs(Math.hypot(cx - r.x, cy - r.y) - rad);
          if (d > RING) continue;
          const v = (1 - d / RING) * fade;
          if (v > BAYER[(gy & 3) * 4 + (gx & 3)]) ctx.fillRect(gx * P, gy * P, P - 1, P - 1);
        }
      }
    }
    raf = ripples.length ? requestAnimationFrame(frame) : 0;
  };
  addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!raf) raf = requestAnimationFrame(frame);
  });
}
