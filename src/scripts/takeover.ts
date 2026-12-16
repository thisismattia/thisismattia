import { gsap } from 'gsap';

// Lab: "column takeover" case transition. Enabled with ?takeover in the URL.
// Motion follows the rest of the site: expo.inOut for column moves (like the opening accordion),
// short stepped beats for UI chrome (like the form opening).
const TONES: Record<string, string> = {
  'Precious Plastic': '#faec7f',
  'Pure Melt': '#583522',
  'Genki Greens': '#ebfbe0',
  Maggese: '#0c2416',
};

export function initTakeover() {
  if (!/[?&]takeover/.test(location.search) || matchMedia('(max-width: 760px)').matches) return;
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
    // leave one empty black column on the right, so the case reads as a wide column, not a full page
    const colW = (cols0[0]?.offsetWidth) || 497;
    const W = Math.max(720, innerWidth - left - colW), H = innerHeight;

    const panel = document.createElement('section');
    panel.className = 'take';
    panel.setAttribute('aria-label', title);
    panel.innerHTML = `
      <div class="take-hero" style="background:${tone}"><div class="take-media"></div></div>
      <div class="take-body">
        <h2 class="take-title">${title}</h2>
        <p class="take-desc"></p>
        <div class="take-impact impact"></div>
        <div class="take-grid"><div></div><div></div><div></div><div></div></div>
      </div>
      <button type="button" class="take-pill" aria-label="Back to Work">← Work</button>`;
    panel.querySelector('.take-desc')!.textContent = card.querySelector('.card-desc')?.textContent || '';
    panel.querySelector('.take-impact')!.innerHTML = card.querySelector('.impact')?.innerHTML || '';
    const src = card.querySelector<HTMLVideoElement | HTMLImageElement>('.card-img')!;
    const clone = src.cloneNode(true) as HTMLVideoElement | HTMLImageElement;
    clone.className = 'take-img';
    panel.querySelector('.take-media')!.appendChild(clone);
    if (clone instanceof HTMLVideoElement) { clone.muted = true; clone.currentTime = (src as HTMLVideoElement).currentTime; clone.play().catch(() => {}); }
    document.body.appendChild(panel);
    // the empty black column that sits to the right of the case
    const rest = document.createElement('div'); rest.className = 'take-rest'; rest.setAttribute('aria-hidden', 'true');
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
    gsap.set(rest, { left: left + W, width: innerWidth - left - W, x: innerWidth - left - W + 40 });
    gsap.set(hero, { height: mr.height, backgroundColor: 'rgba(0,0,0,0)' });
    gsap.set(mediaBox, { width: mr.width, height: mr.height, x: 0, y: 0 });
    gsap.set(body.children, { autoAlpha: 0, y: 14 });
    gsap.set(pill, { autoAlpha: 0 });

    const D = 0.9, E = 'expo.inOut';
    const tl = gsap.timeline({ defaults: { duration: D, ease: E } });
    tl.to(cols, { x: innerWidth, stagger: { each: 0.05, from: 'end' } }, 0)
      .to(panel, { left, top: 0, width: W, height: H }, 0)
      .to(rest, { x: 0 }, 0.05)
      .to(hero, { height: heroH, backgroundColor: tone }, 0)
      .to(mediaBox, { width: mW, height: mH, x: (W - mW) / 2, y: (heroH - mH) / 2 }, 0)
      .to(body.children, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06 }, D - 0.15)
      .to(pill, { autoAlpha: 1, duration: 0.24, ease: 'steps(4)' }, D - 0.1);

    const close = () => {
      removeEventListener('keydown', onKey);
      tl.timeScale(1.4).reverse();
      tl.eventCallback('onReverseComplete', () => { panel.remove(); rest.remove(); gsap.set(cols, { clearProps: 'transform' }); });
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    pill.addEventListener('click', close);
    addEventListener('keydown', onKey);
  }
}
