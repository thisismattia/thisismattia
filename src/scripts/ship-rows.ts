// Shipped on phones: the rows open one after the other, like an accordion, as they scroll into view.
// In each row: the picture resolves out of the ASCII pattern, then the services line fades in, then the paragraph.
import { asciiReveal } from './ascii-reveal';

const OPEN = 380, EVERY = 130; // ms for a row to open; between rows that open together
const ease = 'cubic-bezier(.2, .7, .2, 1)';

export function initShipRows() {
  const sec = document.querySelector<HTMLElement>('#shipped'); if (!sec) return;
  const rows = [...sec.querySelectorAll<HTMLElement>('.ship')].filter((r) => r.querySelector('.ship-m'));
  const card = (r: HTMLElement) => r.querySelector<HTMLElement>('.ship-m')!;
  if (!rows.length || getComputedStyle(card(rows[0])).display === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  sec.classList.add('ship-anim');
  let next = 0, free = 0, raf = 0, live = false; const growing = new Map<HTMLElement, number>(); // cards still opening, and their full height

  const show = (r: HTMLElement) => { r.classList.add('is-open', 'is-done'); card(r).querySelector('.ship-m > img, .ship-m__ph')?.classList.add('in'); };
  const open = (r: HTMLElement, delay: number) => {
    const c = card(r), h = c.scrollHeight, pic = c.querySelector<HTMLElement>('img, .ship-m__ph');
    growing.set(c, h);
    setTimeout(() => {
      const a = c.animate([{ height: '0px' }, { height: `${h}px` }], { duration: OPEN, easing: ease });
      r.classList.add('is-open'); // full height underneath; its texts start their delayed fades (css)
      a.onfinish = a.oncancel = () => { growing.delete(c); check(); };
      if (pic) setTimeout(() => asciiReveal(pic, { always: true, step: 60 }), 90);
    }, delay);
  };
  const check = () => {
    raf = 0; if (!live) return;
    // where a closed row will sit once the rows above it have finished opening
    let extra = 0; growing.forEach((h, c) => { extra += h - c.getBoundingClientRect().height; });
    const now = performance.now(), H = innerHeight;
    while (next < rows.length) {
      const r = rows[next], b = r.getBoundingClientRect(), top = b.top + extra;
      if (top > H - 48) break;
      next++;
      if (b.bottom < 0) { const y = sec.scrollTop, h0 = sec.scrollHeight; show(r); const d = sec.scrollHeight - h0; if (sec.scrollTop === y) sec.scrollTop = y + d; continue; } // flung past: open it without moving what's on screen
      if (b.top < H * 0.2 && growing.size > 3) { show(r); extra += card(r).scrollHeight; continue; } // scrolling faster than the rows can open
      const at = Math.max(now, free); free = at + EVERY; extra += card(r).scrollHeight; open(r, at - now);
    }
  };
  sec.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
  addEventListener('resize', check);
  // starts once the section has slid in and is the one on top (the next section slides over it, so being "in view" isn't enough)
  const cols = document.querySelector<HTMLElement>('.cols')!; let wait = 0;
  const here = () => sec.getBoundingClientRect().left < innerWidth * 0.3 && !!document.elementFromPoint(innerWidth * 0.5, innerHeight * 0.6)?.closest('#shipped');
  const start = () => {
    if (live || wait || !here()) return;
    wait = window.setTimeout(() => { wait = 0; if (!here()) return; live = true; cols.removeEventListener('scroll', start); clearInterval(poll); check(); }, 90);
  };
  cols.addEventListener('scroll', start, { passive: true });
  const poll = window.setInterval(start, 400); // opened straight on Shipped, or revealed by the loader
}
