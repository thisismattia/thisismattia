import { gsap } from 'gsap';
import { INTROS, NAMES } from '../data/cases';

// "Column takeover" case transition (on by default; desktop only). Cases with a STORY page load it
// inside the expanded column once the opening animation has finished.
// Motion follows the rest of the site: expo.inOut for column moves (like the opening accordion),
// short stepped beats for UI chrome (like the form opening).
const INTRO: Record<string, string> = Object.fromEntries(Object.entries(NAMES).map(([slug, name]) => [name, INTROS[slug]]));
const LOGO: Record<string, string> = { 'Precious Plastic': '/images/pp/logo-final.svg', 'Pure Melt': '/images/pm/logo-heart.svg' };
const STORY: Record<string, string> = { 'Precious Plastic': '/work/precious-plastic', 'Pure Melt': '/work/pure-melt', 'Genki Greens': '/work/genki-greens', Maggese: '/work/maggese' };
const TONES: Record<string, string> = {
  'Precious Plastic': '#faec7f',
  'Pure Melt': '#583522',
  'Genki Greens': '#ebfbe0',
  Maggese: '#0c2416',
};

// Project recap shown in the right column. [PLACEHOLDER] fields marked with brackets.
const RECAP: Record<string, [string, string][]> = {
  'Precious Plastic': [['Client', 'Precious Plastic'], ['Location', 'Eindhoven, Netherlands'], ['Field', 'Circular economy / Open source'], ['Role', 'Design Director'], ['Services', 'Brand, website, community platform, fundraising'], ['Years', '2015 – 2024'], ['Link', 'preciousplastic.com']],
  'Pure Melt': [['Client', 'Pure Melt'], ['Location', 'Byron Bay, Australia'], ['Field', 'Food & Bev / Chocolate'], ['Role', 'Creative director'], ['Services', 'Strategy, rebrand, packaging, subscriptions, Shopify e-commerce'], ['Years', '2024 – 2025'], ['Link', 'puremeltchocolate.com']],
  'Genki Greens': [['Client', 'Genki Greens'], ['Location', 'Alkmaar, Netherlands'], ['Field', 'Food & Bev / Microgreens'], ['Role', 'Design partner'], ['Services', 'Go-to-market, subscription model, Webflow build'], ['Year', '2025']],
  Maggese: [['Client', 'Chef Marino'], ['Location', 'San Miniato, Italy'], ['Field', 'Hospitality / Fine dining'], ['Role', 'Design partner'], ['Services', 'Brand, Strategy, Design'], ['Year', '2026'], ['Link', 'chefmarino.it, ristorantemaggese.it']],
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

  // a case URL loaded directly lands here as /?open=/work/<slug>: open that case at once
  const want = new URLSearchParams(location.search).get('open');
  if (want) {
    history.replaceState(null, '', '/');
    const card = [...document.querySelectorAll<HTMLAnchorElement>('a.card.is-work')].find((c) => STORY[c.querySelector('.card-title')?.textContent?.trim() || ''] === want);
    if (card) open(card, true);
  }

  function open(card: HTMLAnchorElement, fast = false) {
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

    const panel = document.createElement('section');
    panel.className = 'take';
    panel.setAttribute('aria-label', title);
    panel.innerHTML = `
      <div class="take-hero" style="background:${tone}"><div class="take-media"></div></div>
      <div class="take-body">
        <h2 class="take-title">${LOGO[title] ? `<img class="take-logo" src="${LOGO[title]}" alt="">` : ''}${title}</h2>
        <p class="take-desc"></p>
        ${STORY[title] ? '' : '<div class="take-grid"><div></div><div></div><div></div><div></div></div>'}
      </div>
      <button type="button" class="take-pill" aria-label="Back to Work">← Work</button>`;
    panel.querySelector('.take-desc')!.textContent = INTRO[title] || card.querySelector('.card-desc')?.textContent || '';
    const src = card.querySelector<HTMLVideoElement | HTMLImageElement>('.card-img')!;
    const clone = src.cloneNode(true) as HTMLVideoElement | HTMLImageElement;
    clone.className = 'take-img';
    panel.querySelector('.take-media')!.appendChild(clone);
    if (clone instanceof HTMLVideoElement) { clone.muted = true; clone.currentTime = (src as HTMLVideoElement).currentTime; clone.play().catch(() => {}); }
    document.body.appendChild(panel); dispatchEvent(new Event('take-open'));
    // the empty black column that sits to the right of the case
    const rest = document.createElement('aside'); rest.className = 'take-rest'; rest.setAttribute('aria-label', 'Project recap');
    const linkIcon = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.5 5H4.5a3 3 0 000 6h2M9.5 5h2a3 3 0 010 6h-2M5.5 8h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const rows = (RECAP[title] || []).map(([k, v]) => k === 'Link'
      ? `<dt>${k}</dt><dd>${v.split(', ').map((u) => `<a class="take-link" href="https://${u}" target="_blank" rel="noopener"><span>${u}</span>${linkIcon}</a>`).join('<br>')}</dd>`
      : `<dt>${k}</dt><dd>${v}</dd>`).join('');
    // a card can carry its own results for the panel (data-results); otherwise reuse the metrics on the card
    const own = card.querySelector<HTMLElement>('.impact')?.dataset.results;
    const results = own ? (JSON.parse(own) as [string, string][]).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')
      : Array.from(card.querySelectorAll('.impact > span')).map((sp) => { const b = sp.querySelector('b'); const k = sp.firstChild?.textContent || ''; return `<dt>${k}</dt><dd>${(b?.textContent || '').replace(/(up|down)\s*/i, ' ').replace(/\s+/g, ' ').trim()}</dd>`; }).join('');
    rest.innerHTML = `<div class="take-rest__in"><p class="take-k">Project</p><dl>${rows}</dl>${results ? `<p class="take-k">Results</p><dl>${results}</dl>` : ''}</div>`;
    document.body.appendChild(rest);

    const hero = panel.querySelector<HTMLElement>('.take-hero')!;
    const mediaBox = panel.querySelector<HTMLElement>('.take-media')!;
    const body = panel.querySelector<HTMLElement>('.take-body')!;
    const pill = panel.querySelector<HTMLElement>('.take-pill')!;
    const cols = Array.from(scroller.querySelectorAll<HTMLElement>(':scope > section.col'));
    const heroH = Math.round(H * 0.68);
    // the media keeps the card's 4:3 cover inside the coloured hero, like the case cover videos
    const mW = Math.min(W * 0.62, heroH * 1.2), mH = mW * (mr.height / mr.width);

    gsap.set(panel, { left: r.left, top: r.top, width: r.width, height: r.height });
    const RW = innerWidth - left - W;
    gsap.set(rest, { left: left + W, width: RW, x: -RW });
    gsap.set(rest.firstElementChild, { autoAlpha: 0 });
    gsap.set(hero, { height: mr.height, backgroundColor: 'rgba(0,0,0,0)' });
    gsap.set(mediaBox, { width: mr.width, height: mr.height, x: 0, y: 0 });
    gsap.set(body.children, { autoAlpha: 0, y: 14 });
    gsap.set(pill, { autoAlpha: 0 });

    const D = 0.65, E = 'power3.inOut';
    const tl = gsap.timeline({ defaults: { duration: D, ease: E } });
    if (fast) tl.timeScale(8);
    tl.to(cols, { x: innerWidth, stagger: { each: 0.05, from: 'end' } }, 0)
      .to(panel, { left, top: 0, width: W, height: H }, 0)
      .to(rest, { x: 0, duration: 0.5, ease: 'expo.out' }, D - 0.25)
      .to(rest.firstElementChild, { autoAlpha: 1, duration: 0.24, ease: 'steps(4)' }, D - 0.05)
      .to(hero, { height: heroH, backgroundColor: tone }, 0)
      .to(mediaBox, { width: mW, height: mH, x: (W - mW) / 2, y: (heroH - mH) / 2 }, 0)
      .to(body.children, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power3.out', stagger: 0.04 }, D - 0.3)
      .to(pill, { autoAlpha: 1, duration: 0.24, ease: 'steps(4)' }, D - 0.2);

    // the story page, embedded: its own top mirrors this hero, so the swap is invisible.
    // It starts loading on the click, at its final size, and takes over as soon as its top is ready ('take:ready' from case.ts).
    let frame: HTMLIFrameElement | null = null, settled = false, ready = false, shown = false, ahead = 0;
    // scrolling before the swap moves the opening screen; the page then continues from the same spot
    const lead = () => { hero.style.translate = body.style.translate = `0 ${-ahead}px`; };
    const onWheel = (e: WheelEvent) => { if (shown) return; e.preventDefault(); ahead = Math.max(0, Math.min(H, ahead + e.deltaY * (e.deltaMode === 1 ? 18 : 1))); if (settled) lead(); };
    const swap = () => {
      if (!frame || shown || !settled || !ready) return; shown = true;
      const win = frame.contentWindow!, v = win.document.querySelector<HTMLVideoElement>('.cs-hero video');
      if (v && clone instanceof HTMLVideoElement && Math.abs(v.currentTime - clone.currentTime) > 0.15) v.currentTime = clone.currentTime;
      win.scrollTo(0, ahead);
      gsap.set(frame, { width: '100%', height: '100%' });
      gsap.to(frame, { autoAlpha: 1, duration: 0.2, ease: 'none' }); win.focus();
    };
    if (STORY[title]) {
      panel.addEventListener('wheel', onWheel, { passive: false });
      frame = document.createElement('iframe');
      frame.className = 'take-frame'; frame.title = title + ' case study';
      gsap.set(frame, { autoAlpha: 0, width: W, height: H });
      const t = clone instanceof HTMLVideoElement ? clone.currentTime.toFixed(2) : '0';
      frame.src = `${STORY[title]}?embed&r=${(mr.height / mr.width).toFixed(4)}&t=${t}`;
      frame.addEventListener('load', () => { ready = true; swap(); }, { once: true }); // fallback
      frame.addEventListener('pointerenter', () => document.querySelector('.px-cursor-el')?.classList.remove('is-on'));
      panel.insertBefore(frame, pill);
      tl.call(() => { settled = true; if (ahead) lead(); swap(); }, undefined, D + 0.06);
    }

    // the case has its own URL: show it in the address bar while open; Back closes it
    if (STORY[title]) history.pushState({ take: STORY[title] }, '', STORY[title]);
    const onPop = () => { if (!history.state?.take) close(true); };
    addEventListener('popstate', onPop);

    const close = (fromPop = false, then?: () => void) => {
      side.removeEventListener('click', onSide, true);
      removeEventListener('popstate', onPop);
      if (!fromPop && history.state?.take) history.back();
      removeEventListener('keydown', onKey); removeEventListener('message', onMsg);
      if (frame) { frame.remove(); frame = null; }
      hero.style.translate = body.style.translate = '';
      tl.timeScale(then ? 2.2 : 1.4).reverse();
      tl.eventCallback('onReverseComplete', () => { panel.remove(); rest.remove(); gsap.set(cols, { clearProps: 'transform' }); then?.(); });
    };
    // menu links and Let's talk live on the home underneath: close the case first, then follow the link
    const onSide = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]'); if (!a) return;
      e.preventDefault(); e.stopImmediatePropagation(); close(false, () => a.click());
    };
    side.addEventListener('click', onSide, true);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onMsg = (e: MessageEvent) => { if (e.origin === location.origin && e.data === 'take:close') close(); if (e.origin === location.origin && e.data === 'take:ready' && e.source === frame?.contentWindow) { ready = true; swap(); } };
    pill.addEventListener('click', () => close());
    addEventListener('keydown', onKey);
    addEventListener('message', onMsg);
  }
}
