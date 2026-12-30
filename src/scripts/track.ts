// GA4 events for the questions that matter: does the site bring enquiries, which case convinced
// them, where do they give up, and which sections get seen. Plan: project doc claude/analytics-plan.md.
// One delegated listener; links are recognised by where they point, so new buttons are tracked
// without extra markup. Never send what people type (name, email, company, notes), only their choices.

type Params = Record<string, string | number | undefined>;
// inside the homepage a case runs in a frame without its own GA: its gtag is the homepage's (see Redesign.astro)
const gtag = (...args: unknown[]) => (window as any).gtag?.(...args);
export const send = (name: string, params: Params = {}) => gtag('event', name, params);

const CASE = /^\/work\/([\w-]+)/;
const slug = (s: string) => s.replace(/-/g, '_');
const caseNow = () => { const m = location.pathname.match(CASE); return m ? slug(m[1]) : undefined; };

// Cases opened in this visit, in order, so an enquiry can say what was read before it
const KEY = 'tm_cases';
const cases = (): string[] => { try { return JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch { return []; } };
const addCase = (c: string) => { try { sessionStorage.setItem(KEY, JSON.stringify([...cases().filter((x) => x !== c), c])); } catch {} };
export const casesRead = (): Params => { const c = cases(); return { last_case: c[c.length - 1] || 'none', cases_read: c.length }; };

// Where on the page a click happened
const COLS: Record<string, string> = { work: 'work', shipped: 'shipped', words: 'testimonials', resume: 'resume' };
function locationOf(el: Element): string {
  if (el.closest('.cs')) return 'case';
  if (el.closest('.take-rest')) return 'case_recap';
  if (el.closest('.side')) return 'sidebar';
  if (el.closest('[data-chat]')) return 'chat';
  const col = el.closest('section.col'); if (col && COLS[col.id]) return COLS[col.id];
  if (el.closest('.m-bar, .tabs')) return 'phone_menu';
  // the old homepage (v1) and /thanks
  if (el.closest('.nav_items, .nav_menu, [data-ix="nav-items"], [data-ix="nav-items-2"]')) return 'menu';
  if (el.closest('.n_nav')) return 'nav';
  if (el.closest('.n_footer')) return 'footer';
  if (el.closest('[data-calp]')) return 'calendar';
  const cls = el.closest('section')?.className ?? '';
  if (cls.includes('section_hero')) return 'hero';
  if (cls.includes('section_book_final_cta')) return 'final_cta';
  if (cls.includes('section_book')) return 'book_section';
  if (cls.includes('section_price')) return 'pricing';
  if (cls.includes('section_work')) return 'case_studies';
  if (cls.includes('section_toolkit')) return 'toolkit';
  return 'other';
}

function onClick(e: MouseEvent) {
  if (!e.isTrusted) return; // a link followed by code (closing a case first): already counted
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a) return;
  const href = a.href, location_ = locationOf(a);
  if (href.includes('cal.com/')) send('book_click', { location: location_, date: new URL(href).searchParams.get('date') ?? undefined, ...casesRead() });
  else if (href.includes('wa.me/')) send('whatsapp_click', { location: location_ });
  else if (href.startsWith('mailto:')) send('email_click', { location: location_, ...casesRead() });
  else if (href.includes('linkedin.com/')) send('linkedin_click', { location: location_ });
  else if (href.includes('buy.stripe.com/')) send('pricing_start_click', { location: location_ });
  else if (/Resume[^/]*\.pdf/i.test(href)) send('resume_download', casesRead());
  else if (/#(chat|contact)$/.test(href)) send('talk_click', { location: location_, case: caseNow() });
  else if (location_ === 'shipped' && a.host !== location.host) send('shipped_click', { project: a.querySelector('span')?.textContent?.trim() || a.host });
}

// Sections: once per visit to the page, after a full second mostly on screen (the opening animation doesn't count)
const SECTIONS: [string, string][] = [
  ['section#work', 'work'], ['section#shipped', 'shipped'], ['section#words', 'testimonials'], ['section#resume', 'resume'], ['[data-chat]', 'contact'],
  ['.section_price', 'pricing'], ['.section_toolkit', 'toolkit'], ['.section_book', 'book_section'], ['.section_book_final_cta', 'final_cta'],
];
function watchSections() {
  if (!('IntersectionObserver' in window)) return;
  const wait = new Map<Element, number>(), name = new Map<Element, string>();
  const big = (en: IntersectionObserverEntry) => en.intersectionRect.width >= en.boundingClientRect.width * 0.7 && en.intersectionRect.height >= Math.min(en.boundingClientRect.height, innerHeight) * 0.5;
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    const t = en.target;
    if (!en.isIntersecting || !big(en)) { clearTimeout(wait.get(t)); wait.delete(t); return; }
    if (wait.has(t)) return;
    wait.set(t, window.setTimeout(() => { if (document.querySelector('.take')) { wait.delete(t); return; } send('section_view', { section: name.get(t) }); io.unobserve(t); }, 1000));
  }), { threshold: [0, 0.25, 0.5, 0.7, 0.9, 1] });
  for (const [sel, n] of SECTIONS) { const el = document.querySelector(sel); if (el) { name.set(el, n); io.observe(el); } }
}

// A case: opened, and how far it was read (25, 50, 75, 100%)
function watchCase() {
  const c = caseNow();
  if (!c || !document.querySelector('.cs')) return;
  addCase(c); send('case_study_open', { case: c });
  const marks = [25, 50, 75, 100]; let raf = 0;
  const check = () => {
    raf = 0;
    const end = document.querySelector('.cs-end, .cs-close'), bottom = (end ? end.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight) - innerHeight;
    if (bottom <= 0) return;
    const p = (scrollY / bottom) * 100;
    while (marks.length && p >= marks[0] - 1) send('case_read', { case: c, percent: marks.shift() });
    if (!marks.length) removeEventListener('scroll', on);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', on, { passive: true });
}

export function initTracking() {
  if ((window as any).__tmSkip) return; // this page is about to be replaced (case link opened on desktop)
  // Capture phase so the event is queued before the browser leaves for a new tab or app.
  document.addEventListener('click', onClick, { capture: true });
  // Middle-click / open in new tab
  document.addEventListener('auxclick', (e) => { if (e.button === 1) onClick(e); }, { capture: true });
  watchSections(); watchCase();
}
