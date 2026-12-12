// Pixel cursor: a 1-bit arrow that turns into corner brackets over anything clickable,
// plus an orange pixel ripple on click. Mouse/trackpad only; touch keeps the native behaviour.

const ARROW = 'M0 0h1v1H0zM0 1h2v1H0zM0 2h1v1H0zM2 2h1v1H2zM0 3h1v1H0zM3 3h1v1H3zM0 4h1v1H0zM4 4h1v1H4zM0 5h1v1H0zM5 5h1v1H5zM0 6h1v1H0zM6 6h1v1H6zM0 7h1v1H0zM7 7h1v1H7zM0 8h1v1H0zM8 8h1v1H8zM0 9h1v1H0zM9 9h1v1H9zM0 10h1v1H0zM6 10h5v1H6zM0 11h1v1H0zM3 11h1v1H3zM6 11h1v1H6zM0 12h1v1H0zM2 12h1v1H2zM4 12h1v1H4zM7 12h1v1H7zM0 13h2v1H0zM4 13h1v1H4zM7 13h1v1H7zM5 14h1v1H5zM8 14h1v1H8zM5 15h1v1H5zM8 15h1v1H8zM6 16h2v1H6z';
const ARROW_FILL = 'M1 2h1v1H1zM1 3h2v1H1zM1 4h3v1H1zM1 5h4v1H1zM1 6h5v1H1zM1 7h6v1H1zM1 8h7v1H1zM1 9h8v1H1zM1 10h5v1H1zM1 11h2v1H1zM4 11h2v1H4zM1 12h1v1H1zM5 12h2v1H5zM5 13h2v1H5zM6 14h2v1H6zM6 15h2v1H6z';
const BRACKETS = 'M0 0h4v1H0zM0 1h1v3H0zM12 0h4v1h-4zM15 1h1v3h-1zM0 12h1v3H0zM0 15h4v1H0zM15 12h1v3h-1zM12 15h4v1h-4zM7 7h2v2H7z';

// Pointing hand for links, cards, rows, tabs: everything clickable that isn't a button.
const HAND = 'M4 0h2v1H4zM3 1h1v1H3zM6 1h1v1H6zM3 2h1v1H3zM6 2h1v1H6zM3 3h1v1H3zM6 3h1v1H6zM3 4h1v1H3zM6 4h3v1H6zM3 5h1v1H3zM6 5h1v1H6zM9 5h3v1H9zM3 6h1v1H3zM6 6h1v1H6zM9 6h1v1H9zM12 6h2v1H12zM1 7h3v1H1zM6 7h1v1H6zM9 7h1v1H9zM12 7h1v1H12zM14 7h1v1H14zM0 8h1v1H0zM14 8h1v1H14zM0 9h1v1H0zM14 9h1v1H14zM0 10h1v1H0zM14 10h1v1H14zM1 11h1v1H1zM13 11h1v1H13zM1 12h1v1H1zM13 12h1v1H13zM2 13h1v1H2zM13 13h1v1H13zM3 14h1v1H3zM13 14h1v1H13zM3 15h1v1H3zM13 15h1v1H13zM3 16h10v1H3z';
const HAND_FILL = 'M4 1h2v1H4zM4 2h2v1H4zM4 3h2v1H4zM4 4h2v1H4zM4 5h2v1H4zM7 5h2v1H7zM4 6h2v1H4zM7 6h2v1H7zM10 6h2v1H10zM4 7h2v1H4zM7 7h2v1H7zM10 7h2v1H10zM13 7h1v1H13zM1 8h13v1H1zM1 9h13v1H1zM1 10h13v1H1zM2 11h11v1H2zM2 12h11v1H2zM3 13h10v1H3zM4 14h9v1H4zM4 15h9v1H4z';

const CLICKABLE = 'a, button, [role="button"], label, summary';
// Buttons get the brackets; every other clickable gets the hand.
const BUTTON = '.cta, .chat-btn, .chat-opt, .chat-send, .col-pin, [data-chat-skip], [data-chat-back]';

export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff5b1f';

  document.documentElement.classList.add('px-cursor');
  const el = document.createElement('div');
  el.className = 'px-cursor-el';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    `<svg class="px-arrow" viewBox="0 0 17 17" width="22" height="22"><path d="${ARROW_FILL}" fill="#0e0e0e"/><path d="${ARROW}" fill="#fff"/></svg>` +
    `<svg class="px-brackets" viewBox="0 0 16 16" width="28" height="28"><path d="${BRACKETS}" fill="#fff"/></svg>` +
    `<svg class="px-hand" viewBox="0 0 16 17" width="22" height="23"><path d="${HAND_FILL}" fill="#0e0e0e"/><path d="${HAND}" fill="#fff"/></svg>`;
  document.body.appendChild(el);

  let x = -100, y = -100, shown = false;
  const move = (e: PointerEvent) => {
    x = e.clientX; y = e.clientY;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (!shown) { shown = true; el.classList.add('is-on'); }
    const t = e.target as Element | null;
    const hit = t?.closest?.(CLICKABLE);
    const btn = !!hit && !!hit.closest(BUTTON);
    el.classList.toggle('is-hover', btn);
    el.classList.toggle('is-link', !!hit && !btn);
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
  const P = 3, DUR = 520, MAXR = 34, RING = 7; // defaults for a click
  type Ripple = { x: number; y: number; t: number; a: number[]; ph: number[]; seed: number; dur: number; max: number; ring: number };
  const ripples: Ripple[] = [];
  const rnd = (i: number, s: number) => { const h = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return h - Math.floor(h); };
  let raf = 0;
  const frame = (now: number) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = accent;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i], p = (now - r.t) / r.dur;
      if (p < 0) continue;
      if (p >= 1) { ripples.splice(i, 1); continue; }
      const e = 1 - Math.pow(1 - p, 2.4), fade = 1 - p;
      const reach = 4 + r.max * e, RING = r.ring;
      const span = Math.ceil((reach * 1.5 + RING) / P);
      const gx0 = Math.floor(r.x / P), gy0 = Math.floor(r.y / P);
      for (let gy = gy0 - span; gy <= gy0 + span; gy++) {
        for (let gx = gx0 - span; gx <= gx0 + span; gx++) {
          const cx = gx * P + P / 2 - r.x, cy = gy * P + P / 2 - r.y;
          const ang = Math.atan2(cy, cx);
          // Wobbly, lopsided outline: a few random harmonics per click.
          const wob = 1 + r.a[0] * Math.sin(2 * ang + r.ph[0]) + r.a[1] * Math.sin(3 * ang + r.ph[1]) + r.a[2] * Math.sin(5 * ang + r.ph[2] + p * 4);
          const d = Math.abs(Math.hypot(cx, cy) - reach * wob);
          if (d > RING) continue;
          const grain = rnd(gx * 31 + gy, r.seed + Math.floor(p * 12)); // flicker, breaks the ring up
          const v = (1 - d / RING) * fade * (0.55 + 0.6 * grain);
          if (v > BAYER[(gy & 3) * 4 + (gx & 3)]) ctx.fillRect(gx * P, gy * P, P - 1, P - 1);
        }
      }
    }
    raf = ripples.length ? requestAnimationFrame(frame) : 0;
  };
  const burst = (x: number, y: number, max = MAXR, dur = DUR, ring = RING, delay = 0) => {
    const R = Math.random;
    ripples.push({ x, y, t: performance.now() + delay, a: [0.12 + R() * 0.16, 0.08 + R() * 0.12, 0.04 + R() * 0.08], ph: [R() * 6.28, R() * 6.28, R() * 6.28], seed: R() * 1000, dur, max, ring });
    if (!raf) raf = requestAnimationFrame(frame);
  };
  addEventListener('pointerdown', (e) => { if (e.button === 0) burst(e.clientX, e.clientY); });

  // Hovering the name (logo) sets off a bigger explosion: a wide ring plus a quick inner pop, at the cursor.
  let lastBurst = 0;
  document.querySelectorAll<HTMLElement>('[data-burst]').forEach((el) => {
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || performance.now() - lastBurst < 900) return;
      lastBurst = performance.now();
      burst(e.clientX, e.clientY, 78, 760, 10);
      burst(e.clientX, e.clientY, 30, 420, 6, 90);
      dissolve(el, e.clientX, e.clientY);
    });
  });

  // The name itself dissolves: its letters break into square pixels that blow away from the cursor,
  // turning orange as they go, then drift back and snap into place.
  function dissolve(el: HTMLElement, mx: number, my: number) {
    if (el.dataset.dissolving) return;
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const PX = 3, pad = 4;
    const off = document.createElement('canvas');
    const w = Math.ceil(rect.width) + pad * 2, h = Math.ceil(rect.height) + pad * 2;
    off.width = w; off.height = h;
    const o = off.getContext('2d')!;
    o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    o.textBaseline = 'middle'; o.fillStyle = '#fff';
    o.fillText(el.textContent || '', pad, h / 2);
    const data = o.getImageData(0, 0, w, h).data;
    type Pt = { hx: number; hy: number; dx: number; dy: number; d: number; k: number };
    const pts: Pt[] = [];
    for (let y = 0; y < h - 1; y += PX) for (let x = 0; x < w - 1; x += PX) {
      if ((data[((y + 1) * w + x + 1) * 4 + 3] ?? 0) < 110) continue;
      const hx = rect.left - pad + x, hy = rect.top - pad + y;
      let dx = hx - mx, dy = hy - my; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const a = (Math.random() - 0.5) * 1.1; const ca = Math.cos(a), sa = Math.sin(a);
      pts.push({ hx, hy, dx: dx * ca - dy * sa, dy: dx * sa + dy * ca, d: 18 + Math.random() * 70 * (1 - Math.min(1, len / 260)) + Math.random() * 22, k: Math.random() });
    }
    if (!pts.length) return;
    el.dataset.dissolving = '1';
    const color = el.style.color; el.style.color = 'transparent';
    const fx = document.createElement('canvas');
    fx.className = 'px-ripple'; fx.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fx);
    const c = fx.getContext('2d')!; fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const OUT = 420, HOLD = 120, BACK = 620, T = OUT + HOLD + BACK;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = now - t0;
      c.clearRect(0, 0, innerWidth, innerHeight);
      for (const q of pts) {
        // stagger each pixel slightly so it doesn't move as one sheet
        const tt = t - q.k * 90;
        let m: number;
        if (tt < OUT) { const p = Math.max(0, tt) / OUT; m = 1 - Math.pow(1 - p, 3); }
        else if (tt < OUT + HOLD) m = 1;
        else { const p = Math.min(1, (tt - OUT - HOLD) / BACK); m = 1 - (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2); }
        const x = Math.round((q.hx + q.dx * q.d * m) / PX) * PX, y = Math.round((q.hy + q.dy * q.d * m) / PX) * PX;
        // far out = orange and thinning (dithered drop-out); home = white
        if (m > 0.55 && q.k > 1.25 - m) continue;
        c.fillStyle = m > 0.15 + q.k * 0.25 ? accent : '#e2e2e2';
        c.fillRect(x, y, PX - 1, PX - 1);
      }
      if (t < T + 90) requestAnimationFrame(step);
      else { fx.remove(); el.style.color = color; delete el.dataset.dissolving; }
    };
    requestAnimationFrame(step);
  }
}
