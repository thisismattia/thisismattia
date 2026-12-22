// Pure Melt hearts: each one sprouts from 0 to 100% and pushes the others aside, all fighting for room in the frame.
// Shapes come from the brand's Figma file (mark without outline). Eyes follow the pointer, or whoever is growing; a click makes a heart swell.
import Matter from 'matter-js';
const { Engine, Bodies, Body, Composite, Vertices } = Matter;

const W = 1600, H = 1000, HEART = 372; // logical canvas, width of the heart path
const BODY = 'M328.124 452.786C278.272 443.243 239.185 455.397 221.647 462.694C215.34 465.323 207.947 465.314 201.648 462.657C162.653 446.209 100.905 439.631 70.4965 464.267C41.7558 487.557 20.9272 521.8 36.0952 583.198C57.4798 669.724 160.802 709.908 200.791 721.543C208.831 723.882 215.495 722.944 220.481 721.907C289.292 707.561 342.234 684.781 377.876 633.844C422.459 570.135 396.535 465.896 328.124 452.796V452.786Z';
const EYE = 'M209 538.88C209 571.627 189.811 588 165.324 588C140.836 588 119 563.115 119 538.88C119 514.646 138.851 495 163.338 495C187.826 495 209 514.646 209 538.88Z';
const EYES = [[164, 541.5], [268, 541.5]];
const COLORS = ['#E23A39', '#FCC12E', '#02B57F', '#F47820', '#6CA6B9', '#FEF6E8', '#B45214', '#8C75B8', '#F26D78'];
type Heart = { b: Matter.Body; s: number; v: number; base: number; boost: number; until: number; dying: boolean; c: string; gx: number; gy: number; tx: number; ty: number; next: number; blink: number };

const rng = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function hearts(el: HTMLElement) {
  const cv = el.querySelector('canvas')!, g = cv.getContext('2d')!, body = new Path2D(BODY), eye = new Path2D(EYE);
  // collision shape: convex outline of the heart
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', BODY);
  const len = p.getTotalLength(), pts = Array.from({ length: 28 }, (_, i) => { const q = p.getPointAtLength((i / 28) * len); return { x: q.x, y: q.y }; });
  const hull = Vertices.hull(pts as Matter.Vector[]), mid = Vertices.centre(hull);

  const area = Math.abs(Vertices.area(hull, false)), N = 27, PAD = 60, COVER = 1.0, MAX = 660;
  const rand = rng(11), engine = Engine.create({ gravity: { x: 0, y: 0 }, positionIterations: 12, velocityIterations: 8 });
  // the walls sit just outside the frame, so the crowd bleeds over its edges
  const wall = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0 });
  Composite.add(engine.world, [wall(W / 2, -PAD - 200, W * 2, 400), wall(W / 2, H + PAD + 200, W * 2, 400), wall(-PAD - 200, H / 2, 400, H * 2), wall(W + PAD + 200, H / 2, 400, H * 2)]);
  const list: Heart[] = []; let t = 0, made = 0, nextBorn = 0, nextFight = 0, fights = 0, bag: string[] = [], star: Heart | null = null, ptr: { x: number; y: number } | null = null;

  // the emptiest spot: far from every heart, measured from its edge
  const gap = () => { let best = { x: W / 2, y: H / 2 }, top = -1e9;
    for (let i = 0; i < 90; i++) { const q = { x: 60 + rand() * (W - 120), y: 60 + rand() * (H - 120) }; let d = 1e9; for (const h of list) d = Math.min(d, Math.hypot(h.b.position.x - q.x, (h.b.position.y - q.y) * 1.25) - h.s * HEART * .45); if (d > top) { top = d; best = q; } }
    return best; };
  const born = () => {
    const first = !list.length, s = .02; if (!bag.length) bag = [...COLORS].sort(() => rand() - .5);
    const q = first ? { x: W / 2, y: H / 2 } : gap(), b = Bodies.fromVertices(0, 0, [hull.map((v) => ({ x: v.x * s, y: v.y * s }))], { restitution: .1, friction: .02, frictionStatic: .05, frictionAir: .07, density: .001, slop: .5 });
    Body.setPosition(b, q); Body.setAngle(b, (rand() - .5) * .7); Composite.add(engine.world, b);
    const n = rand(), base = first ? 1.5 : .55 + n * n * 1.35; // a few big ones, many small ones
    const h: Heart = { b, s, v: 0, base, boost: 1, until: 0, dying: false, c: bag.pop()!, gx: 0, gy: 0, tx: 0, ty: 0, next: 0, blink: 0 };
    list.push(h); star = h; made++; return h;
  };
  const swell = (h: Heart, by: number, ms: number) => { h.boost = by; h.until = t + ms; star = h; };
  const step = () => {
    t += 1000 / 60;
    // one, then another, then faster and faster
    if (made < N && t > nextBorn) { born(); nextBorn = t + 40 + 210 * Math.pow(1 - made / N, 2); if (made === N) nextFight = t + 700; }
    if (nextFight && t > nextFight) {
      const alive = list.filter((h) => !h.dying && h.boost === 1), h = alive[Math.floor(rand() * alive.length)]; fights++;
      if (h) { if (fights % 3 === 0) { h.dying = true; h.boost = 0; } else swell(h, h.base > 1.1 ? 1.7 : 2.5, 1500); }
      nextFight = t + 800 + rand() * 500;
    }
    // everybody shares the same room: when one swells, the rest have to give
    let sum = 0; for (const h of list) { if (h.until && t > h.until) { h.until = 0; h.boost = 1; h.base = .55 + rand() * rand() * 1.35; } const w = h.base * h.boost; sum += w * w; }
    const k = Math.sqrt((COVER * (W + PAD * 2) * (H + PAD * 2)) / (area * Math.max(sum, .01)));
    for (let i = list.length - 1; i >= 0; i--) {
      const h = list[i], goal = Math.min(h.base * h.boost * k, MAX / HEART);
      h.v += (goal - h.s) * (nextFight ? .017 : .04); h.v *= nextFight ? .84 : .79; // springy growth
      const s = Math.max(.015, h.s + h.v), q = s / h.s; Body.scale(h.b, q, q); h.s = s;
      if (h.dying && s < .05) { Composite.remove(engine.world, h.b); list.splice(i, 1); if (star === h) star = null; made--; nextBorn = t; continue; }
      const a = h.b.angle; Body.setAngularVelocity(h.b, h.b.angularVelocity * .94 - Math.sin(a) * .004);
    }
    Engine.update(engine, 1000 / 60);
    for (const h of list) {
      const see = ptr || (star && star !== h && t > h.next - 900 ? star.b.position : null);
      if (see) { const dx = see.x - h.b.position.x, dy = see.y - h.b.position.y, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 90); h.tx = (dx / d) * m; h.ty = (dy / d) * m; }
      if (t > h.next) { if (!see) { const a = rand() * 6.283; h.tx = Math.cos(a); h.ty = Math.sin(a); } h.next = t + 900 + rand() * 1700; if (rand() < .3) h.blink = t; }
      h.gx += (h.tx - h.gx) * .16; h.gy += (h.ty - h.gy) * .16;
    }
  };
  const draw = () => {
    const k = cv.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (const h of [...list].sort((a, b) => b.s - a.s)) { // small ones in front
      const { x, y } = h.b.position, a = h.b.angle, c = Math.cos(a) * h.s * k, s = Math.sin(a) * h.s * k;
      g.setTransform(c, s, -s, c, x * k, y * k); g.translate(-mid.x, -mid.y);
      g.fillStyle = h.c; g.fill(body);
      // the gaze is in screen space, so turn it back by the heart's own angle
      const gx = Math.cos(a) * h.gx + Math.sin(a) * h.gy, gy = -Math.sin(a) * h.gx + Math.cos(a) * h.gy, bl = t - h.blink, open = h.blink && bl < 170 ? Math.max(.12, Math.abs(bl / 85 - 1)) : 1;
      EYES.forEach(([ex, ey], i) => {
        g.save(); g.translate(ex, ey); g.scale(1, open); g.translate(-ex, -ey); // a blink squashes the whole eye
        g.save(); g.translate(i * 104, 0); g.fillStyle = '#000'; g.fill(eye); g.restore();
        g.save(); g.translate(ex, ey); g.scale(.68, .68); g.translate(-164, -541.5); g.fillStyle = '#fff'; g.fill(eye); g.restore();
        g.fillStyle = '#000'; g.beginPath(); g.arc(ex + gx * 17.5, ey + gy * 17.5, 20.5, 0, 6.2832); g.fill(); g.restore();
      });
    }
  };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(el.clientWidth * d); cv.height = Math.round((el.clientWidth * H) / W * d); draw(); };
  new ResizeObserver(size).observe(el);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { while (t < 9000) step(); draw(); return; }

  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') ptr = at(e); });
  el.addEventListener('pointerleave', () => { ptr = null; });
  el.addEventListener('pointerdown', (e) => { const q = at(e), h = list.find((o) => !o.dying && Vertices.contains(o.b.vertices, q)); if (h) swell(h, 3, 1600); });

  let raf = 0, last = 0, acc = 0;
  const loop = (now: number) => { acc += Math.min(now - last, 60); last = now; while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; } draw(); raf = requestAnimationFrame(loop); };
  new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting;
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .3 }).observe(el);
}
