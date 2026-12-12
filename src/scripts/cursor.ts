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

  // Name (logo): the text is drawn from its own pixels. Geist Pixel Square is built on a square grid, so we
  // use that grid, take every inked square as a particle and render the name from them. Squares near the
  // cursor get a kick and spring home (damped spring), so the letters burst from their own pixels and reunite.
  document.querySelectorAll<HTMLElement>('[data-burst]').forEach((el) => { document.fonts.ready.then(() => crumble(el)); });

  function crumble(el: HTMLElement) {
    const R = 16, KICK = 210, K = 140, DAMP = 11, M = 24;
    type P = { hx: number; hy: number; ox: number; oy: number; vx: number; vy: number; live: boolean };
    let fx: HTMLCanvasElement | null = null, c!: CanvasRenderingContext2D, raf2 = 0, hovered = false, last = 0;
    let pts: P[] = [], box = { l: 0, t: 0, w: 0, h: 0 }, s = 2, fill = '#e2e2e2';
    const txt = el.textContent || '';

    // Geist Pixel Square draws every glyph on a 38-unit grid (1000 units per em), anchored at the pen origin
    // and the baseline. So one font pixel = 0.038em, and the grid starts exactly at the text origin.
    const grid = (_font: string, size: number) => ({ px: size * 0.038, offX: 0, offY: 0 });

    const setup = () => {
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, size = parseFloat(cs.fontSize); fill = cs.color;
      box = { l: r.left - M, t: r.top - M, w: Math.ceil(r.width) + M * 2, h: Math.ceil(r.height) + M * 2 };
      const meas = document.createElement('canvas').getContext('2d')!; meas.font = font;
      const mt = meas.measureText(txt), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent;
      const lh = parseFloat(cs.lineHeight) || r.height;
      const bx = M, by = M + (lh - (asc + desc)) / 2 + asc; // where CSS puts the baseline
      const g = grid(font, size); s = g.px;
      // sample the real-size text at 4x on the font's grid: one particle per inked square
      const Q = 4, off = document.createElement('canvas'); off.width = box.w * Q; off.height = box.h * Q;
      const o = off.getContext('2d')!; o.scale(Q, Q); o.font = font; o.fillStyle = '#fff'; o.fillText(txt, bx, by);
      const d = o.getImageData(0, 0, off.width, off.height).data;
      const x0 = bx + g.offX - Math.ceil((bx + g.offX) / s) * s, y0 = by + g.offY - Math.ceil((by + g.offY) / s) * s;
      pts = [];
      for (let y = y0; y < box.h; y += s) for (let x = x0; x < box.w; x += s) {
        const sx = Math.round((x + s / 2) * Q), sy = Math.round((y + s / 2) * Q);
        if (sx < 0 || sy < 0 || sx >= off.width || sy >= off.height) continue;
        if (d[(sy * off.width + sx) * 4 + 3] > 140) pts.push({ hx: x, hy: y, ox: 0, oy: 0, vx: 0, vy: 0, live: false });
      }
      fx = document.createElement('canvas'); fx.className = 'px-crumble'; fx.setAttribute('aria-hidden', 'true');
      Object.assign(fx.style, { position: 'fixed', left: box.l + 'px', top: box.t + 'px', width: box.w + 'px', height: box.h + 'px', pointerEvents: 'none', zIndex: '60' });
      fx.width = box.w * dpr; fx.height = box.h * dpr; document.body.appendChild(fx);
      c = fx.getContext('2d')!; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      el.style.color = 'transparent';
    };
    const teardown = () => { fx?.remove(); fx = null; el.style.color = ''; };
    let prev = 0;
    const draw = (now: number) => {
      raf2 = 0; if (!fx) return;
      const dt = Math.min(0.033, (now - (prev || now)) / 1000); prev = now;
      c.clearRect(0, 0, box.w, box.h); c.fillStyle = fill;
      let moving = 0;
      for (const p of pts) {
        if (p.live) {
          const ax = -K * p.ox - DAMP * p.vx, ay = -K * p.oy - DAMP * p.vy;
          p.vx += ax * dt; p.vy += ay * dt; p.ox += p.vx * dt; p.oy += p.vy * dt;
          if (Math.abs(p.ox) < 0.2 && Math.abs(p.oy) < 0.2 && Math.abs(p.vx) < 4 && Math.abs(p.vy) < 4) { p.ox = p.oy = p.vx = p.vy = 0; p.live = false; } else moving++;
        }
        // moving squares travel in whole font pixels, so they stay on the letter grid
        const x = p.hx + Math.round(p.ox / s) * s, y = p.hy + Math.round(p.oy / s) * s;
        c.fillRect(x, y, s + 0.04, s + 0.04);
      }
      if (moving || hovered) raf2 = requestAnimationFrame(draw); else { prev = 0; teardown(); }
    };
    const kick = () => { if (!raf2) { prev = 0; raf2 = requestAnimationFrame(draw); } };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; hovered = true; if (!fx) setup(); kick(); });
    el.addEventListener('pointerleave', () => { hovered = false; kick(); });
    el.addEventListener('pointermove', (e) => {
      if (!fx || e.pointerType !== 'mouse') return;
      const now = performance.now(); if (now - last < 40) return; last = now;
      const mx = e.clientX - box.l, my = e.clientY - box.t;
      for (const p of pts) {
        const vx = p.hx + s / 2 - mx, vy = p.hy + s / 2 - my, d = Math.hypot(vx, vy);
        if (d > R || (p.live && Math.hypot(p.ox, p.oy) > 2)) continue;
        const f = (1 - d / R) * KICK * (0.6 + Math.random() * 0.8), a = Math.atan2(vy, vx) + (Math.random() - 0.5) * 1.2;
        p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f; p.live = true;
      }
      kick();
    });
    addEventListener('resize', () => { if (fx) { teardown(); if (hovered) setup(); } });
  }
}
