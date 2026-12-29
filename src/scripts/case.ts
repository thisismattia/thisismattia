import { asciiReveal, bayer, GLYPHS } from './ascii-reveal';
// Behaviours shared by every case study page (see components/case and styles/case.css).
const $ = (s: string, r: ParentNode = document) => r.querySelector(s) as HTMLElement;
const $$ = (s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as HTMLElement[];
const onView = (el: Element, fn: () => void, threshold = 0.35) =>
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold }).observe(el);

function count(b: HTMLElement, dur = 1400) {
  const to = +b.dataset.to!, dec = +(b.dataset.dec || 0), pre = b.dataset.pre || '', suf = b.dataset.suf || '', t0 = performance.now();
  const f = (n: number) => { const k = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - k, 4); b.textContent = pre + (to * e).toLocaleString('en', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

let ytReady: Promise<void> | null = null;
const ytApi = () => ytReady ??= new Promise<void>((res) => {
  // @ts-ignore
  if (window.YT?.Player) return res();
  // @ts-ignore
  window.onYouTubeIframeAPIReady = () => res();
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
});

export function initCase() {
  const html = document.documentElement;
  // embedded in the homepage column takeover
  if (html.classList.contains('embed')) {
    const q = new URLSearchParams(location.search);
    const v = $('.cs-hero video') as HTMLVideoElement | null;
    if (v && q.get('t')) v.currentTime = +q.get('t')!;
    addEventListener('keydown', (e) => { if (e.key === 'Escape') parent.postMessage('take:close', location.origin); });
    $$('a[href^="/"]').forEach((a) => a.setAttribute('target', '_top'));
  }

  // reveal
  $$('.cs-ch > *, .cs-close > *, .cs-end > *').forEach((el) => el.classList.add('cs-rv'));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -2% 0px' });
  $$('.cs-rv').forEach((el) => io.observe(el));
  // media resolves out of the ASCII pattern as it scrolls into view, cascading in reading order: left, right, then the next row
  let q: HTMLElement[] = [], qt = 0;
  const flush = () => { qt = 0; q.sort((x, y) => { const a = x.getBoundingClientRect(), b = y.getBoundingClientRect(); return Math.abs(a.top - b.top) > 40 ? a.top - b.top : a.left - b.left; }); q.forEach((el, i) => setTimeout(() => asciiReveal(el), Math.min(i, 3) * 50)); q = []; };
  const mio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { q.push(e.target as HTMLElement); mio.unobserve(e.target); if (!qt) qt = requestAnimationFrame(flush); } }), { rootMargin: '0px 0px 2% 0px' });
  $$('.cs-ch img, .cs-ch video, .cs-ch .cs-yt, .cs-close img, .cs-cards--v .cs-card').filter((el) => !el.closest('[data-car], .cs-gal, .bw, .cs-marquee, .cs-card__img, .cs-card__t, .cs-press, .cs-box, .cs-left, .cs-ba')).forEach((el) => { el.classList.add('cs-fi'); el.closest('.cs-rv')?.classList.add('in'); mio.observe(el); }); // its block doesn't fade as well

  // chapter chip + progress (standalone page)
  const chs = $$('.cs-ch'); const chip = $('#chipV'); const prog = $('#prog');
  const rail = $('.cs-rail'); const years = rail ? $$('span', rail) : []; const dated = chs.filter((c) => c.dataset.y0);
  const onScroll = () => {
    const y = scrollY + innerHeight * 0.4; let v = '';
    chs.forEach((c) => { if (c.getBoundingClientRect().top + scrollY <= y) v = c.dataset.v || ''; });
    if (chip) { chip.hidden = !v; if (v && chip.textContent !== v) chip.textContent = v; }
    if (prog) prog.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight)) * 100 + '%';
    if (rail) {
      const mid = scrollY + innerHeight * 0.5; let yr = 0;
      dated.forEach((c) => { const top = c.getBoundingClientRect().top + scrollY, h = c.offsetHeight, f = +c.dataset.y0!, t = +c.dataset.y1!;
        if (mid < top) return;
        const marks = $$('[data-year]', c);
        if (marks.length) { yr = f; marks.forEach((m) => { if (m.getBoundingClientRect().top + scrollY <= mid) yr = +m.dataset.year!; }); }
        else yr = f + Math.min(t - f, Math.floor(((mid - top) / Math.max(1, h)) * (t - f + 1))); });
      rail.classList.toggle('on', yr > 0 && scrollY > innerHeight * 0.4);
      years.forEach((s) => { const y = +s.dataset.y!; s.classList.toggle('now', y === yr); s.classList.toggle('past', y < yr); });
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // then / now graph: vertical year slider with my face. Click a year, click the rail, or drag the face;
  // the year (bars, numbers, face) follows the drag live and snaps to the nearest stop on release.
  $$('[data-tg]').forEach((g) => {
    const btns = [...g.querySelectorAll<HTMLButtonElement>('.tg__years button')];
    const rail = g.querySelector<HTMLElement>('.tg__rail')!;
    const vals = [...g.querySelectorAll<HTMLElement>('.tg__v span')];
    let cur = 0; const M = btns.length - 1;
    const show = (k: number) => {
      if (k === cur && g.dataset.k === String(k)) return; cur = k; g.dataset.k = String(k);
      btns.forEach((b, i) => b.setAttribute('aria-checked', String(i === k)));
      vals.forEach((s) => s.classList.toggle('on', s.dataset.i === String(k)));
    };
    const set = (k: number) => { g.style.setProperty('--k', String(k)); show(k); };
    btns.forEach((b, i) => b.addEventListener('click', () => set(i)));
    g.addEventListener('keydown', (e) => { if (/Arrow(Down|Right)/.test(e.key) && cur < M) { e.preventDefault(); set(cur + 1); } if (/Arrow(Up|Left)/.test(e.key) && cur > 0) { e.preventDefault(); set(cur - 1); } });
    const small = matchMedia('(max-width: 760px)'); // phones: the timeline lies down, see .tg in case.css
    const pos = (ev: PointerEvent) => { const r = rail.getBoundingClientRect(); return Math.min(M, Math.max(0, ((ev.clientY - r.top) / r.height) * M)); };
    rail.addEventListener('pointerdown', (e) => {
      e.preventDefault(); rail.setPointerCapture(e.pointerId); g.classList.add('drag');
      const mv = (ev: PointerEvent) => { const f = pos(ev); g.style.setProperty('--k', String(f)); show(Math.round(f)); };
      const up = (ev: PointerEvent) => { g.classList.remove('drag'); rail.removeEventListener('pointermove', mv); rail.removeEventListener('pointerup', up); rail.removeEventListener('pointercancel', up); set(Math.round(pos(ev))); };
      mv(e); rail.addEventListener('pointermove', mv); rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
    });
    const pin = g.closest<HTMLElement>('[data-tgpin]');
    if (small.matches) {
      // phones: taps only, nothing moves on scroll. Opens on the last year, so the full result shows without a tap.
      set(M);
    } else if (pin) {
      // scroll drives the face: hold at each year, glide between them
      const head = (pin.closest('.cs-head') as HTMLElement) || pin; const card = (head.querySelector('.cs-head__in') as HTMLElement) || pin;
      const span = () => Math.max(1, head.offsetHeight - card.offsetHeight - 80);
      const toK = (p: number) => { const h = 0.1; const q = Math.min(M, Math.max(0, (p - h) / (1 - 2 * h) * M)); const s = Math.min(M - 1, Math.floor(q)); const f = q - s; return s + Math.min(1, Math.max(0, (f - 0.15) / 0.7)); };
      const paint = () => { const p = Math.min(1, Math.max(0, -head.getBoundingClientRect().top / span())); const kk = toK(p); g.style.setProperty('--k', kk.toFixed(3)); show(Math.round(kk)); };
      let raf = 0; const onS = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
      addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS); paint();
      const goTo = (k: number) => { const p = k === 0 ? 0.05 : k === M ? 0.97 : 0.1 + 0.8 * k / M + 0.02; scrollTo({ top: head.getBoundingClientRect().top + scrollY + p * span(), behavior: 'smooth' }); };
      btns.forEach((b, i) => b.addEventListener('click', (e) => { e.stopImmediatePropagation(); goTo(i); }, true));
    }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { g.classList.add('hint'); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(g);
  });

  // then / now face switch: same rows count from 2015 to 2024 and back
  $$('[data-tn]').forEach((w) => {
    const rows = JSON.parse(w.dataset.tn!) as { a: number; b: number; pre?: string; suf?: string; dec?: number }[];
    const els = [...w.querySelectorAll<HTMLElement>('[data-n]')];
    const sw = w.querySelector<HTMLButtonElement>('.tn-switch')!;
    const f = (r: (typeof rows)[number] & { plus?: boolean }, v: number, end: boolean) => `${v === 0 ? '' : r.pre ?? ''}${v.toLocaleString('en-US', { minimumFractionDigits: v === 0 ? 0 : r.dec ?? 0, maximumFractionDigits: r.dec ?? 0 })}${v === 0 ? '' : r.suf ?? ''}${end && r.plus ? '+' : ''}`;
    let on = false, raf = 0;
    const go = () => {
      on = !on; w.classList.toggle('on', on); sw.setAttribute('aria-checked', String(on)); cancelAnimationFrame(raf);
      const t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1100;
      const step = (t: number) => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
        els.forEach((el, i) => { const r = rows[i], from = on ? r.a : r.b, to = on ? r.b : r.a; el.textContent = f(r, k === 1 ? to : from + (to - from) * e, k === 1 && on); });
        if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    sw.addEventListener('click', go);
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { w.classList.add('hint'); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(w);
  });

  // then / now flip card: click the card or a tab; a small peek on first view invites the click
  $$('[data-flip]').forEach((f) => {
    const tabs = [...f.querySelectorAll<HTMLButtonElement>('[data-side]')];
    const set = (back: boolean) => { f.classList.toggle('is-back', back); tabs.forEach((t) => t.setAttribute('aria-selected', String((t.dataset.side === '1') === back))); };
    f.querySelector('.cs-flip__card')!.addEventListener('click', () => set(!f.classList.contains('is-back')));
    tabs.forEach((t) => t.addEventListener('click', () => set(t.dataset.side === '1')));
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { f.classList.add('hint'); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(f);
  });

  // galleries: main image + clickable step thumbnails
  $$('[data-gal]').forEach((g) => {
    const imgs = [...g.querySelectorAll<HTMLElement>('.cs-gal__main > *')]; const btns = [...g.querySelectorAll<HTMLButtonElement>('.cs-gal__row button')];
    const cap = g.querySelector<HTMLElement>('[data-gal-cap]');
    btns.forEach((b, i) => b.addEventListener('click', () => {
      imgs.forEach((m, j) => { m.classList.toggle('on', j === i); if (m instanceof HTMLVideoElement) { if (j === i) { m.currentTime = 0; m.play().catch(() => {}); } else m.pause(); } }); btns.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      if (cap) cap.textContent = b.dataset.cap || '';
    }));
  });

  // looping muted clips: no captions, no YouTube chrome
  $$('[data-clip]').forEach((el) => onView(el.closest('.cs-clip') || el, async () => {
    await ytApi(); const s0 = +el.dataset.s!, e0 = +el.dataset.e!; const box = el.closest('.cs-clip'); let rt = 0 as any;
    // @ts-ignore
    new YT.Player(el, { videoId: el.dataset.clip, host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 1, mute: 1, controls: 0, start: Math.floor(s0), playsinline: 1, rel: 0, disablekb: 1, iv_load_policy: 3, cc_load_policy: 0, fs: 0 },
      events: {
        onReady: (e: any) => { const p = e.target; p.mute(); try { p.unloadModule('captions'); p.unloadModule('cc'); } catch {} p.seekTo(s0, true); p.playVideo();
          setInterval(() => { try { if (p.getCurrentTime() >= e0 - 0.15) p.seekTo(s0, true); } catch {} }, 80); },
        onStateChange: (e: any) => { clearTimeout(rt); if (e.data === 1) { rt = setTimeout(() => box?.classList.add('ready'), 1800); try { e.target.unloadModule('captions'); } catch {} } else if (e.data !== 3) box?.classList.remove('ready'); if (e.data === 0 || e.data === 2) { e.target.seekTo(s0, true); e.target.playVideo(); } },
      } });
  }, 0.15));

  // click-to-play YouTube
  $$('[data-yt]').forEach((b) => b.addEventListener('click', () => {
    b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="YouTube video"></iframe>`;
    b.style.cursor = 'default';
  }, { once: true }));

  // steppers: buttons[data-i] swap .cs-step__media children; auto-advance once in view
  $$('[data-stepper]').forEach((st) => {
    const btns = $$('ol button', st); const media = Array.from($('.cs-step__media', st).children) as HTMLElement[]; let cur = 0, touched = false;
    const go = (i: number) => { cur = i; btns.forEach((x, k) => { x.setAttribute('aria-selected', String(k === i)); x.classList.toggle('done', k < i); }); media.forEach((m, k) => m.classList.toggle('on', k === i)); };
    btns.forEach((x) => x.addEventListener('click', () => { touched = true; go(+x.dataset.i!); }));
    const wait = +(st.dataset.stepper || 2600);
    onView(st, () => { const tick = () => { if (touched) return; if (cur >= btns.length - 1) { btns[cur].classList.add('done'); return; } go(cur + 1); setTimeout(tick, wait); }; setTimeout(tick, wait + 800); }, 0.5);
  });

  // scrubbers: range input over slides; optional dots (data-dots="3,40,112") fill one by one, autoplay once in view
  $$('[data-scrub]').forEach((b) => {
    const imgs = $$('.cs-scrub__img img', b); const r = $('input', b) as HTMLInputElement;
    const labels = JSON.parse(b.dataset.scrub!) as [string, string][]; const dots = $$('.cs-dots i', b);
    const counts = (b.dataset.dots || '').split(',').filter(Boolean).map(Number); let prev = 0; let timers: number[] = []; let touched = false;
    const fill = (n: number) => {
      timers.forEach(clearTimeout); timers = [];
      const up = n >= prev; const from = up ? prev : n; const to = up ? n : prev; const step = Math.max(6, Math.min(40, 900 / Math.max(1, to - from)));
      for (let k = from; k < to; k++) { const d = dots[k]; const order = up ? k - from : to - 1 - k; timers.push(window.setTimeout(() => d.classList.toggle('on', up), order * step)); }
      dots.forEach((d, k) => { if (k < from) d.classList.add('on'); if (k >= to) d.classList.remove('on'); });
      prev = n;
    };
    const set = (i: number) => {
      r.value = String(i);
      imgs.forEach((m, k) => m.classList.toggle('on', k === i)); $('.cs-scrub__row b', b).textContent = labels[i][0]; $('.cs-scrub__cap', b).textContent = labels[i][1];
      if (counts.length) fill(counts[i]);
    };
    if (b.hasAttribute('data-pin') && counts.length > 1) {
      // scroll-driven: the box is sticky inside .cs-pin; each scroll paints dots
      const pin = b.parentElement as HTMLElement; const last = counts.length - 1;
      // keyframes: hold, grow, hold, grow, hold
      const at = (p: number) => { const seg = 1 / last; const k = Math.min(last - 1, Math.floor(p / seg)); const t0 = (p - k * seg) / seg;
        const e = Math.min(1, Math.max(0, (t0 - 0.15) / 0.7)); return { n: Math.round(counts[k] + (counts[k + 1] - counts[k]) * e), v: k + e }; };
      let shown = -1; let lastIdx = -1;
      const paint = () => {
        const rect = pin.getBoundingClientRect(); const span = pin.offsetHeight - b.offsetHeight - 120;
        const p = Math.min(1, Math.max(0, (-rect.top + 40) / Math.max(1, span)));
        const { n, v } = at(p); r.value = String(v);
        if (n !== shown) { dots.forEach((d, k) => d.classList.toggle('on', k < n)); shown = n; }
        const idx = counts.reduce((acc, c, k) => (n >= c ? k : acc), 0);
        if (idx !== lastIdx) { imgs.forEach((m, k) => m.classList.toggle('on', k === idx)); $('.cs-scrub__row b', b).textContent = labels[idx][0]; $('.cs-scrub__cap', b).textContent = labels[idx][1]; lastIdx = idx; }
      };
      let raf = 0; const onS = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
      addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS); paint();
      r.addEventListener('input', () => { const span = pin.offsetHeight - b.offsetHeight - 120; const v = +r.value / last;
        scrollTo({ top: pin.getBoundingClientRect().top + scrollY - 40 + v * span, behavior: 'auto' }); });
      return;
    }
    r.addEventListener('input', () => { touched = true; set(+r.value); }); set(0);
    if (counts.length) onView(b, () => { let i = 0; const tick = () => { if (touched || i >= imgs.length - 1) return; set(++i); setTimeout(tick, 2600); }; setTimeout(tick, 1400); }, 0.5);
  });

  // numbers count up
  $$('b[data-to]').forEach((b) => onView(b, () => count(b), 0.8));

  // upload button
  $$('.cs-up').forEach((up) => {
    const btn = $('button', up) as HTMLButtonElement, bar = $('i', btn);
    btn.addEventListener('click', () => { if (btn.disabled) return; btn.disabled = true; let p = 0; $('span', btn).textContent = 'Uploading…';
      const tick = () => { p = Math.min(100, p + 6 + Math.random() * 10); bar.style.width = Math.round(p / 10) * 10 + '%';
        if (p < 100) setTimeout(tick, 120); else { $('span', btn).textContent = btn.dataset.done || 'Done'; up.classList.add('done'); $$('li', up).forEach((li, i) => (li.style.animationDelay = i * 90 + 'ms')); } };
      tick(); });
  });

  // block bars
  $$('.cs-bar').forEach((bar) => onView(bar, () => { const is = $$('i', bar); is.forEach((i, k) => (i.style.transitionDelay = k * 18 + 'ms')); bar.classList.add('in'); setTimeout(() => bar.classList.add('in2'), is.length * 18 + 500); }, 0.5));

  // waffles
  $$('.cs-tile[data-n]').forEach((t) => onView(t, () => {
    const n = +t.dataset.n!, cells = $$('.cs-waf i', t), dur = 1400, t0 = performance.now(); let done = 0;
    const f = (now: number) => { const k = Math.min(1, (now - t0) / dur), upto = Math.round(n * (1 - Math.pow(1 - k, 3))); for (; done < upto; done++) cells[done].classList.add('on'); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }, 0.4));

  // story videos: play from the start each time they come into view
  $$('video[data-inview]').forEach((el) => {
    const v = el as unknown as HTMLVideoElement;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.controls = true; return; }
    new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting;
      if (on && v.paused) { v.currentTime = 0; v.play().catch(() => { v.controls = true; }); } else if (!on) v.pause(); }, { threshold: 0.4 }).observe(v);
  });

  // flavour carousel: the middle card at 100%, the others at 80%, one step at a time
  $$('[data-car]').forEach((el) => {
    const cards = $$('img', el), n = cards.length, HOLD = 1100, MOVE = 950, CYCLE = HOLD + MOVE;
    // slow start, speeds up, soft landing: cubic-bezier(.72, 0, .16, 1)
    const ease = (x: number) => { let a = 0, b = 1, u = .5; for (let i = 0; i < 20; i++) { u = (a + b) / 2; 3 * (1 - u) * (1 - u) * u * .72 + 3 * (1 - u) * u * u * .16 + u * u * u < x ? (a = u) : (b = u); } return 3 * (1 - u) * u * u + u * u * u; };
    const draw = (p: number) => {
      const w = cards[0].offsetWidth, gap = el.clientWidth * .026;
      cards.forEach((c, i) => {
        const d = ((((i - p + n / 2) % n) + n) % n) - n / 2, k = Math.abs(d), near = Math.min(k, 1), s = 1 - .2 * near;
        const x = Math.sign(d) * (near * (.9 * w + gap) + Math.max(k - 1, 0) * (.8 * w + gap));
        c.style.transform = `translate3d(${x}px,0,0) scale(${s})`;
        c.style.opacity = k < 2 ? String(1 - .7 * Math.min(1, k)) : '0'; // full in the middle, in shadow (30%) on the sides; the pattern does the leaving
      });
    };
    // the fade: the site's ASCII pattern lies over the stage in the page's colour. It only eats into the outer fifth of the
    // side pouches, so they dissolve as they leave and resolve as they arrive. Its clouds drift, like on the phone home.
    const cv = document.createElement('canvas'); cv.className = 'pm-car__ascii'; el.appendChild(cv);
    const cx = cv.getContext('2d')!; let W = 0, H = 0, im: ImageData, ink = 0, lastA = -1e9;
    const size = () => {
      const dot = el.clientWidth < 500 ? 4 / 3 : 2; W = Math.round(el.clientWidth / dot); H = Math.round(el.clientHeight / dot); if (!W || !H) return; // one canvas pixel = one dot
      cv.width = W; cv.height = H; im = cx.createImageData(W, H);
      let e: HTMLElement | null = el, bg = ''; while (e && /^(|transparent|rgba\(.*, 0\))$/.test(bg)) { bg = getComputedStyle(e).backgroundColor; e = e.parentElement; }
      const [r, g, b] = (bg.match(/\d+/g) || ['14', '14', '14']).map(Number); ink = (255 << 24) | (b << 16) | (g << 8) | r;
    };
    const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, h = y - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h);
      return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - h) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * h; };
    const veil = (now: number) => {
      if (!W || !H || now - lastA < 60) return; lastA = now;
      const px = new Uint32Array(im.data.buffer), s = now / 1000; px.fill(0);
      for (let cy = 0; cy * 3 < H; cy++) for (let cc = 0; cc * 3 < W; cc++) {
        const u = Math.abs(((cc + .5) * 3) / W - .5); if (u < .33) continue; // only the outer fifth of a side pouch breaks up
        // where it starts to break up wanders in and out like a coastline (big bays, then small ones), so it never reads as a line
        const sd = cc * 6 < W ? 0 : 50, y = cy * 3 / W;
        const coast = .435 + (noise(sd + 3, y * 9 + s * .16) - .5) * .13 + (noise(u * 26 + sd - s * .12, y * 26 - s * .22) - .5) * .09;
        const v = Math.max((u - coast) / .085, 1 - (.5 - u) / .035 + (noise(sd + 9, y * 30 - s * .3) - .5) * .5); // ink: how much is eaten away; all of it at the stage's edge
        const g = GLYPHS[Math.max(0, Math.min(6, Math.floor(v * 6 + bayer(cc, cy))))]; // single dots first, like the background
        for (let k = 0; k < 9; k++) if ((g >> k) & 1) { const x = cc * 3 + (k % 3), y = cy * 3 + Math.floor(k / 3); if (x < W && y < H) px[y * W + x] = ink; }
      }
      cx.putImageData(im, 0, 0);
    };
    let raf = 0, t = 0, last = 0;
    const loop = (now: number) => { t += Math.min(now - last, 50); last = now; const c = Math.floor(t / CYCLE), r = t - c * CYCLE; draw(2 + c + (r > HOLD ? ease((r - HOLD) / MOVE) : 0)); veil(now); raf = requestAnimationFrame(loop); };
    size(); draw(2); veil(0); new ResizeObserver(() => { size(); lastA = -1e9; veil(performance.now()); if (!raf) draw(2 + Math.floor(t / CYCLE)); }).observe(el);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting;
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: 0.2 }).observe(el);
  });

  // pop: one item after the other jumps to 110% and springs back, left to right; hovering one pops it too
  $$('[data-pop]').forEach((el) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const it = $$('img', el), STEP = 150, UP = 110, REST = 1100, CYCLE = it.length * STEP + REST, at = it.map(() => -1e9);
    const draw = (now: number) => it.forEach((e, i) => {
      const u = now - at[i]; if (u > 1400) { e.style.transform = ''; e.style.zIndex = ''; return; }
      const v = (u - UP) / 1000, k = u < UP ? 1 - (1 - u / UP) ** 3 : Math.exp(-7.5 * v) * Math.cos(17 * v); // fast up, springy way back
      const r = (i % 2 ? 1 : -1) * 3.2 * Math.exp(-6 * (u / 1000)) * Math.sin(20 * (u / 1000));
      e.style.zIndex = u < 300 ? '1' : ''; e.style.transform = `scale(${1 + .1 * k}) rotate(${r}deg)`;
    });
    let raf = 0, t = 0, last = 0, next = 0;
    const loop = (now: number) => { t += Math.min(now - last, 50); last = now;
      while (t >= next) { const n = Math.round((next % CYCLE) / STEP); if (n < it.length) at[n] = t; next += n < it.length - 1 ? STEP : CYCLE - (it.length - 1) * STEP; }
      draw(t); raf = requestAnimationFrame(loop); };
    it.forEach((e, i) => e.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse' && t - at[i] > 350) at[i] = t; }));
    new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting;
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .25 }).observe(el);
  });

  // logo with eyes: the pupils look at the mouse, also when it's over the homepage around the embedded page
  $$('[data-eyes]').forEach((el) => {
    const pup = $$('[data-pupil]', el), R = 16; let x = 0, y = -15.5, tx = x, ty = y, raf = 0;
    const draw = () => { x += (tx - x) * .18; y += (ty - y) * .18; pup.forEach((p) => p.setAttribute('transform', `translate(${x.toFixed(2)} ${(y + 15.5).toFixed(2)})`));
      raf = Math.hypot(tx - x, ty - y) > .05 ? requestAnimationFrame(draw) : 0; };
    const look = (px: number, py: number) => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .34), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 40) * R; tx = (dx / d) * k; ty = (dy / d) * k; if (!raf) raf = requestAnimationFrame(draw); };
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') look(e.clientX, e.clientY); }, { passive: true });
    try { const f = window.frameElement; if (f) { const up = (e: PointerEvent) => { const r = f.getBoundingClientRect(); if (e.pointerType === 'mouse') look(e.clientX - r.left, e.clientY - r.top); };
      parent.addEventListener('pointermove', up, { passive: true }); addEventListener('pagehide', () => parent.removeEventListener('pointermove', up)); } } catch { /* embedded elsewhere */ }
  });

  // steps light up one after the other when they come into view
  $$('[data-flow]').forEach((el) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.add('is-anim');
    new IntersectionObserver((es) => { const e = es[es.length - 1]; if (e.intersectionRatio >= .6) el.classList.add('is-on'); else if (!e.isIntersecting) el.classList.remove('is-on'); }, { threshold: [0, .6] }).observe(el);
  });

  // pile of hearts: the physics loads only when the block gets close
  $$('[data-hearts]').forEach((el) => {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); import('./hearts').then((m) => m.hearts(el)); } }, { rootMargin: '600px' });
    io.observe(el);
  });
}
