// Pure Melt hearts: they drop in, bump, pile up until the frame is full, look around, then fall out and start again.
// Shapes come from the brand's Figma file (mark without outline). Eyes follow the pointer; a click makes a heart hop.
import Matter from 'matter-js';
const { Engine, Bodies, Body, Composite, Vertices } = Matter;

const W = 1600, H = 1000, HEART = 372; // logical canvas, width of the heart path
const BODY = 'M328.124 452.786C278.272 443.243 239.185 455.397 221.647 462.694C215.34 465.323 207.947 465.314 201.648 462.657C162.653 446.209 100.905 439.631 70.4965 464.267C41.7558 487.557 20.9272 521.8 36.0952 583.198C57.4798 669.724 160.802 709.908 200.791 721.543C208.831 723.882 215.495 722.944 220.481 721.907C289.292 707.561 342.234 684.781 377.876 633.844C422.459 570.135 396.535 465.896 328.124 452.796V452.786Z';
const EYE = 'M209 538.88C209 571.627 189.811 588 165.324 588C140.836 588 119 563.115 119 538.88C119 514.646 138.851 495 163.338 495C187.826 495 209 514.646 209 538.88Z';
const EYES = [[164, 541.5], [268, 541.5]];
const COLORS = ['#E23A39', '#FCC12E', '#02B57F', '#F47820', '#6CA6B9', '#FEF6E8', '#B45214', '#8C75B8', '#F26D78'];
type Heart = { b: Matter.Body; s: number; c: string; gx: number; gy: number; tx: number; ty: number; next: number; blink: number };

const rng = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function hearts(el: HTMLElement) {
  const cv = el.querySelector('canvas')!, g = cv.getContext('2d')!, body = new Path2D(BODY), eye = new Path2D(EYE);
  // collision shape: convex outline of the heart
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', BODY);
  const len = p.getTotalLength(), pts = Array.from({ length: 28 }, (_, i) => { const q = p.getPointAtLength((i / 28) * len); return { x: q.x, y: q.y }; });
  const hull = Vertices.hull(pts as Matter.Vector[]), mid = Vertices.centre(hull);

  const N = 46, HOLD = 4200, OUT = 1700;
  let seed = 7, rand = rng(seed), engine: Matter.Engine, floor: Matter.Body, list: Heart[] = [], t = 0, made = 0, nextDrop = 0, full = 0, bag: string[] = [];
  const reset = () => {
    rand = rng(seed++); engine = Engine.create({ gravity: { x: 0, y: 1.5 } }); list = []; t = made = full = 0; nextDrop = 250; bag = [];
    const wall = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .2 });
    floor = wall(W / 2, H + 95, W * 2, 200); Composite.add(engine.world, [floor, wall(-95, -1000, 200, 5000), wall(W + 95, -1000, 200, 5000)]);
  };
  const drop = () => {
    const w = 215 + rand() * rand() * 175, s = w / HEART;
    if (!bag.length) bag = [...COLORS].sort(() => rand() - .5);
    const b = Bodies.fromVertices(0, 0, [hull.map((v) => ({ x: v.x * s, y: v.y * s }))], { restitution: .42, friction: .25, frictionAir: .008, density: .001 });
    Body.setPosition(b, { x: 170 + rand() * (W - 340), y: -170 - rand() * 60 }); Body.setAngle(b, (rand() - .5) * .9); Body.setAngularVelocity(b, (rand() - .5) * .09); Body.setVelocity(b, { x: (rand() - .5) * 5, y: 8 });
    Composite.add(engine.world, b); list.push({ b, s, c: bag.pop()!, gx: 0, gy: 1, tx: 0, ty: 1, next: 0, blink: 0 }); made++;
  };
  let ptr: { x: number; y: number } | null = null;
  const step = () => {
    t += 1000 / 60;
    // one by one at first, then faster and faster
    if (made < N && t > nextDrop) { drop(); nextDrop = t + 70 + 430 * Math.pow(1 - made / N, 3); if (made === N) full = t + 1100; }
    if (full && t > full + HOLD && floor.position.y < H * 3) { Body.setPosition(floor, { x: W / 2, y: H * 4 }); }
    if (full && t > full + HOLD + OUT) reset();
    Engine.update(engine, 1000 / 60);
    for (const h of list) {
      // weighted like a tumbler toy, so they tend to end up the right way round
      const a = h.b.angle; Body.setAngularVelocity(h.b, h.b.angularVelocity * .985 - Math.sin(a) * .0075 - (Math.cos(a) < -.6 ? Math.sign(Math.sin(a) || 1) * .006 : 0));
      const v = h.b.velocity, sp = Math.hypot(v.x, v.y);
      if (ptr) { const dx = ptr.x - h.b.position.x, dy = ptr.y - h.b.position.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90); h.tx = (dx / d) * k; h.ty = (dy / d) * k; }
      else if (sp > 5) { h.tx = v.x / sp; h.ty = v.y / sp; }
      else if (t > h.next) { const a = rand() * 6.283, k = rand() < .2 ? .2 : 1; h.tx = Math.cos(a) * k; h.ty = Math.sin(a) * k; h.next = t + 600 + rand() * 1500; if (rand() < .3) h.blink = t; }
      h.gx += (h.tx - h.gx) * .22; h.gy += (h.ty - h.gy) * .22;
    }
  };
  const draw = () => {
    const k = cv.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (const h of list) {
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
  reset(); new ResizeObserver(size).observe(el);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { while (!full || t < full + 1500) step(); draw(); return; }

  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') ptr = at(e); });
  el.addEventListener('pointerleave', () => { ptr = null; });
  el.addEventListener('pointerdown', (e) => { const q = at(e), h = list.find((o) => Vertices.contains(o.b.vertices, q)); if (h) { Body.setVelocity(h.b, { x: (Math.random() - .5) * 14, y: -24 }); Body.setAngularVelocity(h.b, (Math.random() - .5) * .3); } });

  let raf = 0, last = 0, acc = 0;
  const loop = (now: number) => { acc += Math.min(now - last, 60); last = now; while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; } draw(); raf = requestAnimationFrame(loop); };
  new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting;
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .3 }).observe(el);
}
