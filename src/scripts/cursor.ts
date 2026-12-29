// Pixel cursor: a 1-bit arrow that turns into a hand over anything clickable, plus an orange pixel ripple on click.
// Mouse/trackpad only; touch keeps the native behaviour.

const ARROW = 'M0 0h1v1H0zM0 1h2v1H0zM0 2h1v1H0zM2 2h1v1H2zM0 3h1v1H0zM3 3h1v1H3zM0 4h1v1H0zM4 4h1v1H4zM0 5h1v1H0zM5 5h1v1H5zM0 6h1v1H0zM6 6h1v1H6zM0 7h1v1H0zM7 7h1v1H7zM0 8h1v1H0zM8 8h1v1H8zM0 9h1v1H0zM9 9h1v1H9zM0 10h1v1H0zM6 10h5v1H6zM0 11h1v1H0zM3 11h1v1H3zM6 11h1v1H6zM0 12h1v1H0zM2 12h1v1H2zM4 12h1v1H4zM7 12h1v1H7zM0 13h2v1H0zM4 13h1v1H4zM7 13h1v1H7zM5 14h1v1H5zM8 14h1v1H8zM5 15h1v1H5zM8 15h1v1H8zM6 16h2v1H6z';
const ARROW_FILL = 'M1 2h1v1H1zM1 3h2v1H1zM1 4h3v1H1zM1 5h4v1H1zM1 6h5v1H1zM1 7h6v1H1zM1 8h7v1H1zM1 9h8v1H1zM1 10h5v1H1zM1 11h2v1H1zM4 11h2v1H4zM1 12h1v1H1zM5 12h2v1H5zM5 13h2v1H5zM6 14h2v1H6zM6 15h2v1H6z';
// Pointing hand for links, cards, rows, tabs.
const HAND = 'M4 0h2v1H4zM3 1h1v1H3zM6 1h1v1H6zM3 2h1v1H3zM6 2h1v1H6zM3 3h1v1H3zM6 3h1v1H6zM3 4h1v1H3zM6 4h3v1H6zM3 5h1v1H3zM6 5h1v1H6zM9 5h3v1H9zM3 6h1v1H3zM6 6h1v1H6zM9 6h1v1H9zM12 6h2v1H12zM1 7h3v1H1zM6 7h1v1H6zM9 7h1v1H9zM12 7h1v1H12zM14 7h1v1H14zM0 8h1v1H0zM14 8h1v1H14zM0 9h1v1H0zM14 9h1v1H14zM0 10h1v1H0zM14 10h1v1H14zM1 11h1v1H1zM13 11h1v1H13zM1 12h1v1H1zM13 12h1v1H13zM2 13h1v1H2zM13 13h1v1H13zM3 14h1v1H3zM13 14h1v1H13zM3 15h1v1H3zM13 15h1v1H13zM3 16h10v1H3z';
const HAND_FILL = 'M4 1h2v1H4zM4 2h2v1H4zM4 3h2v1H4zM4 4h2v1H4zM4 5h2v1H4zM7 5h2v1H7zM4 6h2v1H4zM7 6h2v1H7zM10 6h2v1H10zM4 7h2v1H4zM7 7h2v1H7zM10 7h2v1H10zM13 7h1v1H13zM1 8h13v1H1zM1 9h13v1H1zM1 10h13v1H1zM2 11h11v1H2zM2 12h11v1H2zM3 13h10v1H3zM4 14h9v1H4zM4 15h9v1H4z';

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
    `<svg class="px-arrow" viewBox="0 0 17 17" width="22" height="22"><path d="${ARROW_FILL}" fill="#0e0e0e"/><path d="${ARROW}" fill="#fff"/></svg>` +
    `<svg class="px-hand" viewBox="0 0 16 17" width="22" height="23"><path d="${HAND_FILL}" fill="#0e0e0e"/><path d="${HAND}" fill="#fff"/></svg>`;
  document.body.appendChild(el);

  let x = -100, y = -100;
  const move = (e: PointerEvent) => {
    x = e.clientX; y = e.clientY;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.classList.add('is-on'); // every move: an open case hides it when the mouse enters the case (takeover.ts)
    el.classList.toggle('is-link', !!(e.target as Element | null)?.closest?.(CLICKABLE));
  };
  addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('is-on'));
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
}

// Name: the letters breathe apart around the cursor, by a couple of pixels, lift a little
// and get bolder, all following it softly.
export function initSpread(el: HTMLElement) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const GAP = 2, LIFT = 1.5, WIDTH = 42, FOLLOW = 0.09, FADE = 0.16; // px each side, px up, spread of the wave, seconds to follow the mouse / to fade in and out
  document.fonts.ready.then(() => {
    const txt = el.textContent || '', node = el.firstChild!;
    // where the browser puts each letter (with kerning), so splitting them doesn't shift anything
    const range = document.createRange(), left = el.getBoundingClientRect().left, em = parseFloat(getComputedStyle(el).fontSize);
    const want = Array.from(txt, (_, i) => { range.setStart(node, i); range.setEnd(node, i + 1); return range.getBoundingClientRect().left - left; });
    el.setAttribute('aria-label', txt);
    el.textContent = '';
    const ls = Array.from(txt, (c) => { const s = document.createElement('span'); s.textContent = c; s.dataset.c = c; s.className = 'ltr'; s.setAttribute('aria-hidden', 'true'); el.append(s); return { s, c: 0 }; });
    ls.forEach((l, i) => { const off = want[i] - (l.s.getBoundingClientRect().left - left); if (Math.abs(off) > 0.01) l.s.style.marginLeft = `${off / em}em`; });
    let raf = 0, last = 0, mouse = 0, m = 0, on = 0, amt = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      m += (mouse - m) * (1 - Math.exp(-dt / FOLLOW)); amt += (on - amt) * (1 - Math.exp(-dt / FADE));
      const still = Math.abs(on - amt) < 0.002 && Math.abs(mouse - m) < 0.1;
      if (still) amt = on;
      // sideways: nothing right under the mouse, most at WIDTH either side; up and bold: most under the mouse
      for (const l of ls) {
        const d = (l.c - m) / WIDTH, near = amt * Math.exp((-d * d) / 2);
        l.s.style.transform = amt ? `translate(${(near * GAP * d * 1.65).toFixed(3)}px, ${(-near * LIFT).toFixed(3)}px)` : '';
        l.s.style.setProperty('--bold', near.toFixed(3));
      }
      raf = still ? 0 : requestAnimationFrame(frame); if (!raf) last = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    el.addEventListener('pointerenter', () => { const l0 = el.getBoundingClientRect().left; ls.forEach((l) => { l.c = l.s.offsetLeft - el.offsetLeft + l0 + l.s.offsetWidth / 2; }); });
    el.addEventListener('pointermove', (e) => { mouse = e.clientX; if (amt < 0.01) m = mouse; on = 1; go(); });
    el.addEventListener('pointerleave', () => { on = 0; go(); });
  });
}
