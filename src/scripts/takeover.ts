import { gsap } from 'gsap';

// "Column takeover" case transition (on by default; desktop only). Cases with a STORY page load it
// inside the expanded column once the opening animation has finished.
// Motion follows the rest of the site: expo.inOut for column moves (like the opening accordion),
// short stepped beats for UI chrome (like the form opening).
const INTRO: Record<string, string> = {
  'Precious Plastic': 'Nine years building an open-source global recycling movement. I joined as the first designer and left as Director - running strategy, design and the team.',
};
// Landing layout of an opened case (also used by the embedded story page, keep in sync).
export function landing(W: number, H: number, headH: number, ratio: number) {
  const padX = 48, boxTop = headH + 72, boxW = W - padX * 2, boxH = Math.round(H * 0.56);
  const mW = Math.round(Math.min(boxW * 0.4, boxH * 0.62 / ratio)), mH = Math.round(mW * ratio);
  return { padX, boxTop, boxW, boxH, mW, mH };
}
const STORY: Record<string, string> = { 'Precious Plastic': '/work/precious-plastic' };
const TONES: Record<string, string> = {
  'Precious Plastic': '#faec7f',
  'Pure Melt': '#583522',
  'Genki Greens': '#ebfbe0',
  Maggese: '#0c2416',
};

// Project recap shown in the right column. [PLACEHOLDER] fields marked with brackets.
const RECAP: Record<string, [string, string][]> = {
  'Precious Plastic': [['Client', 'Precious Plastic'], ['Location', 'Eindhoven, Netherlands'], ['Field', 'Circular economy / Open source'], ['Role', 'Design Director'], ['Services', 'Brand, website, community platform, fundraising'], ['Years', '2015 – 2024'], ['Link', 'preciousplastic.com']],
  'Pure Melt': [['Client', 'Pure Melt'], ['Location', 'Byron Bay, Australia'], ['Field', 'Food & Bev / Chocolate'], ['Role', 'Design lead'], ['Services', 'Rebrand, packaging, subscriptions, Shopify e-commerce'], ['Year', '2025'], ['Link', 'puremeltchocolate.com']],
  'Genki Greens': [['Client', 'Genki Greens'], ['Location', 'Alkmaar, Netherlands'], ['Field', 'Food & Bev / Microgreens'], ['Role', 'Design partner'], ['Services', 'Go-to-market, subscription model, Webflow build'], ['Year', '2025'], ['Link', 'getyourdailygreens.com']],
  Maggese: [['Client', 'Ristorante Maggese'], ['Location', 'San Miniato, Italy'], ['Field', 'Hospitality / Fine dining'], ['Role', 'Design partner'], ['Services', 'Positioning, digital strategy, brand, website'], ['Year', '2026'], ['Link', 'ristorantemaggese.it']],
};

export function initTakeover() {
  if (/[?&]notakeover/.test(location.search) || matchMedia('(max-width: 760px)').matches) return;
  const side = document.querySelector<HTMLElement>('.side');
  const scroller = document.querySelector<HTMLElement>('.cols');
  if (!side || !scroller) return;

  document.querySelectorAll<HTMLAnchorElement>('a.card.is-work').forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      open(card);
    });
  });

  function open(card: HTMLAnchorElement) {
    if (document.querySelector('.take')) return;
    const cols0 = Array.from(scroller.querySelectorAll<HTMLElement>(':scope > section.col'));
    const r = card.getBoundingClientRect();
    const media = card.querySelector<HTMLElement>('.card-media')!;
    const mr = media.getBoundingClientRect();
    const title = card.querySelector('.card-title')?.textContent?.trim() || '';
    const tone = TONES[title] || '#161616';
    const left = side.getBoundingClientRect().right;
    // symmetric: the column on the right matches the sidebar, so the case sits centred in the window
    const W = Math.max(560, innerWidth - left * 2), H = innerHeight;

    const RECAPROWS = RECAP[title] || [];
    const years = (RECAPROWS.find(([k]) => k === 'Years' || k === 'Year') || ['', ''])[1];
    const intro = INTRO[title] || card.querySelector('.card-desc')?.textContent || '';

    const panel = document.createElement('section');
    panel.className = 'take';
    panel.setAttribute('aria-label', title);
    panel.innerHTML = `
      <div class="take-head"><p class="take-yrs"></p><h2 class="take-title"></h2><p class="take-desc"></p></div>
      <div class="take-hero"><div class="take-media"></div></div>
      <div class="take-grid"><div></div><div></div><div></div><div></div></div>
      <button type="button" class="take-pill" aria-label="Back to Work">← Work</button>`;
    panel.querySelector('.take-yrs')!.textContent = years;
    panel.querySelector('.take-title')!.textContent = title;
    panel.querySelector('.take-desc')!.textContent = intro;
    const src = card.querySelector<HTMLVideoElement | HTMLImageElement>('.card-img')!;
    const clone = src.cloneNode(true) as HTMLVideoElement | HTMLImageElement;
    clone.className = 'take-img';
    panel.querySelector('.take-media')!.appendChild(clone);
    if (clone instanceof HTMLVideoElement) { clone.muted = true; clone.currentTime = (src as HTMLVideoElement).currentTime; clone.play().catch(() => {}); }
    document.body.appendChild(panel);
    const rest = document.createElement('aside'); rest.className = 'take-rest'; rest.setAttribute('aria-label', 'Project recap');
    const linkIcon = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.5 5H4.5a3 3 0 000 6h2M9.5 5h2a3 3 0 010 6h-2M5.5 8h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const rows = RECAPROWS.map(([k, v]) => k === 'Link'
      ? `<dt>${k}</dt><dd><a class="take-link" href="https://${v}" target="_blank" rel="noopener"><span>${v}</span>${linkIcon}</a></dd>`
      : `<dt>${k}</dt><dd>${v}</dd>`).join('');
    const results = Array.from(card.querySelectorAll('.impact > span')).map((sp) => { const b = sp.querySelector('b'); const k = sp.firstChild?.textContent || ''; return `<dt>${k}</dt><dd>${b?.textContent || ''}</dd>`; }).join('');
    rest.innerHTML = `<div class="take-rest__in"><p class="take-k">Project</p><dl>${rows}</dl>${results ? `<p class="take-k">Results</p><dl>${results}</dl>` : ''}</div>`;
    document.body.appendChild(rest);

    const head = panel.querySelector<HTMLElement>('.take-head')!;
    const hero = panel.querySelector<HTMLElement>('.take-hero')!;
    const mediaBox = panel.querySelector<HTMLElement>('.take-media')!;
    const grid = panel.querySelector<HTMLElement>('.take-grid')!;
    const pill = panel.querySelector<HTMLElement>('.take-pill')!;
    const cols = Array.from(scroller.querySelectorAll<HTMLElement>(':scope > section.col'));
    // landing geometry, shared with the embedded story page (see STORY pages: same numbers)
    const IW = W - 2; // inside the 1px borders
    head.style.width = IW + 'px';
    const g = landing(IW, H, head.offsetHeight, mr.height / mr.width);

    gsap.set(panel, { left: r.left, top: r.top, width: r.width, height: r.height });
    const RW = innerWidth - left - W;
    gsap.set(rest, { left: left + W, width: RW, x: -RW });
    gsap.set(rest.firstElementChild, { autoAlpha: 0 });
    gsap.set(hero, { left: mr.left - r.left, top: mr.top - r.top, width: mr.width, height: mr.height, backgroundColor: 'rgba(0,0,0,0)' });
    gsap.set(mediaBox, { left: 0, top: 0, width: mr.width, height: mr.height, borderRadius: 0, boxShadow: '0 30px 60px rgba(0,0,0,0)' });
    gsap.set(head.children, { autoAlpha: 0, y: 14 });
    gsap.set(grid, { top: g.boxTop + g.boxH + 40, autoAlpha: 0 });
    gsap.set(pill, { left: g.padX + 33, top: g.boxTop + 33, autoAlpha: 0 });

    const D = 0.9, E = 'expo.inOut';
    const tl = gsap.timeline({ defaults: { duration: D, ease: E } });
    tl.to(cols, { x: innerWidth, stagger: { each: 0.05, from: 'end' } }, 0)
      .to(panel, { left, top: 0, width: W, height: H }, 0)
      .to(rest, { x: 0, duration: 0.7, ease: 'expo.out' }, D - 0.1)
      .to(rest.firstElementChild, { autoAlpha: 1, duration: 0.3, ease: 'steps(4)' }, D + 0.25)
      .to(hero, { left: g.padX, top: g.boxTop, width: g.boxW, height: g.boxH, backgroundColor: tone }, 0)
      .to(mediaBox, { left: (g.boxW - g.mW) / 2, top: (g.boxH - g.mH) / 2, width: g.mW, height: g.mH, borderRadius: 8, boxShadow: '0 30px 60px rgba(0,0,0,.25)' }, 0)
      .to(head.children, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06 }, D - 0.2)
      .to(grid, { autoAlpha: 1, duration: 0.4 }, D)
      .to(pill, { autoAlpha: 1, duration: 0.24, ease: 'steps(4)' }, D - 0.1);

    // the story page, embedded: its own top mirrors this hero, so the swap is invisible
    let frame: HTMLIFrameElement | null = null;
    if (STORY[title]) {
      tl.call(() => {
        frame = document.createElement('iframe');
        frame.className = 'take-frame'; frame.title = title + ' case study';
        const t = clone instanceof HTMLVideoElement ? clone.currentTime.toFixed(2) : '0';
        frame.src = `${STORY[title]}?embed&r=${(mr.height / mr.width).toFixed(4)}&t=${t}`;
        frame.addEventListener('load', () => { gsap.to(frame, { autoAlpha: 1, duration: 0.2, ease: 'steps(2)', onComplete: () => gsap.set(pill, { autoAlpha: 0 }) }); frame!.contentWindow?.focus(); }, { once: true });
        gsap.set(frame, { autoAlpha: 0 });
        panel.insertBefore(frame, pill);
      }, undefined, D + 0.1);
    }

    const close = () => {
      removeEventListener('keydown', onKey); removeEventListener('message', onMsg);
      if (frame) { frame.remove(); frame = null; gsap.set(pill, { autoAlpha: 1 }); }
      tl.timeScale(1.4).reverse();
      tl.eventCallback('onReverseComplete', () => { panel.remove(); rest.remove(); gsap.set(cols, { clearProps: 'transform' }); });
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onMsg = (e: MessageEvent) => { if (e.origin === location.origin && e.data === 'take:close') close(); };
    pill.addEventListener('click', close);
    addEventListener('keydown', onKey);
    addEventListener('message', onMsg);
  }
}
