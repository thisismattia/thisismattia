// Pure Melt: every heart we drew, all on one board. A lens walks from heart to heart (or follows the mouse)
// and the one in focus grows and tries on other faces.
// Sprites: public/images/pm/hearts-atlas.webp, 13 per row, 250 px cells, body centred at (125, 101), 236 px wide.
const N = 101, COLS = 13, CELL = 250, AX = 125, AY = 101, HEART = 236;
const PUSH = .17, SOFT = .078, REST = 1.35, SWAP = .42; // how far the lens pushes the others out, how wide it is (frame widths); seconds per stop; seconds per face

export function heartLens(el: HTMLElement) {
  const cv = el.querySelector('canvas')!, g = cv.getContext('2d')!, atlas = new Image();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // honeycomb, in units of the frame width; it runs past the edges
  const DX = 1 / 13, DY = DX * .84, H = 10 / 16, hearts: { x: number; y: number; f: number; pop: number }[] = [];
  const rows = Math.ceil(H / DY) + 5, cols = 18;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    hearts.push({ x: .5 + (c - (cols - 1) / 2 + (r % 2 ? .25 : -.25)) * DX, y: H / 2 + (r - (rows - 1) / 2) * DY, f: 0, pop: 9 });
  // the 101 drawings go to the hearts nearest to the centre, so nothing visible repeats before it has to
  [...hearts].sort((a, b) => Math.hypot(a.x - .5, (a.y - H / 2) * 1.3) - Math.hypot(b.x - .5, (b.y - H / 2) * 1.3)).forEach((h, i) => { h.f = (i * 37) % N; });

  let fx = .5, fy = H / 2, vx = 0, vy = 0, tx = fx, ty = fy, k = 0, t = 0, next = 0, hot = -1, swap = 0, mouse = false, stops = 0;
  const wander = () => { // next stop: inside the frame, not too close, not too far
    for (let i = 0; i < 40; i++) { const h = hearts[Math.floor(Math.random() * hearts.length)], d = Math.hypot(h.x - tx, h.y - ty);
      if (h.x > .16 && h.x < .84 && h.y > .15 && h.y < H - .15 && d > .2 && d < .46) { tx = h.x; ty = h.y; return; } } };
  const step = (dt: number) => {
    t += dt; k += (1 - k) * (1 - Math.exp(-dt * 2.6));
    if (!mouse && t > next) { if (stops++) wander(); next = t + REST + .75; }
    const w = mouse ? 13 : 6.2; // critically damped spring: soft start, soft landing
    vx += (w * w * (tx - fx) - 2 * w * vx) * dt; vy += (w * w * (ty - fy) - 2 * w * vy) * dt; fx += vx * dt; fy += vy * dt;
    let best = -1, bd = 1; hearts.forEach((h, i) => { h.pop += dt; const d = Math.hypot(h.x - fx, h.y - fy); if (d < bd) { bd = d; best = i; } });
    if (best !== hot) { hot = best; swap = t + SWAP * .9; }
    else if (hot >= 0 && t > swap && Math.hypot(vx, vy) < .12) { const h = hearts[hot]; h.f = (h.f + 1 + Math.floor(Math.random() * (N - 1))) % N; h.pop = 0; swap = t + SWAP; }
  };
  const draw = () => {
    const W = cv.width; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, cv.height); g.imageSmoothingQuality = 'high';
    const out: [number, number, number, number][] = [];
    for (const h of hearts) {
      const dx = h.x - fx, dy = h.y - fy, d = Math.hypot(dx, dy); let m = 1, s = 1;
      // only ever pushes outwards, so hearts never get squeezed against each other
      const e = Math.exp(-d / SOFT), rad = 1 + (PUSH / SOFT) * e * k, tan = d < 1e-4 ? rad : 1 + (PUSH * (1 - e) * k) / d;
      m = tan; s = Math.pow(rad, .5) * Math.pow(tan, .5);
      if (h.pop < .5) s *= 1 + .09 * Math.exp(-9 * h.pop) * Math.cos(20 * h.pop);
      out.push([fx + dx * m, fy + dy * m, s, h.f]);
    }
    out.sort((a, b) => a[2] - b[2]);
    const u = (DX * .8 * W) / HEART;
    for (const [x, y, s, f] of out) { const z = u * s, px = x * W, py = y * W; if (px < -W * .15 || px > W * 1.15 || py < -W * .15 || py > cv.height + W * .15) continue;
      g.drawImage(atlas, (f % COLS) * CELL, Math.floor(f / COLS) * CELL, CELL, CELL, px - AX * z, py - AY * z, CELL * z, CELL * z); }
  };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(el.clientWidth * d); cv.height = Math.round(el.clientWidth * H * d); if (atlas.complete) draw(); };

  atlas.onload = () => {
    new ResizeObserver(size).observe(el);
    if (still) { k = 1; draw(); return; }
    el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); mouse = true; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.width; });
    el.addEventListener('pointerleave', () => { mouse = false; next = t + .5; });
    let raf = 0, last = 0;
    const loop = (now: number) => { let dt = Math.min((now - last) / 1000, .05); last = now; while (dt > 0) { step(Math.min(dt, 1 / 60)); dt -= 1 / 60; } draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting;
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .25 }).observe(el);
  };
  atlas.src = '/images/pm/hearts-atlas.webp';
}
