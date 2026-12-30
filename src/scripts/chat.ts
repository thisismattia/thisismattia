// Conversational contact: a multistep form that reads like a chat with Mattia.
// One question at a time: Mattia "types", the line streams in, then the field arrives.
// Adapted from the Chef Marino form (form-v5). Sends to data-endpoint (workers/contact in this repo).
// Only ?demo=1 runs it without sending. If sending fails, the visitor can email the same answers instead.
import { casesRead, send } from './track';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

type Answers = Record<string, string>;
type Opt = { v: string; label: string; sub?: string };
type Step = {
  type: 'text' | 'area' | 'choice' | 'review' | 'thanks';
  key?: string;
  lead?: (a: Answers) => string;
  q: (a: Answers) => string;
  ph?: string;
  input?: string;
  ac?: string;
  options?: Opt[];
  grid?: boolean;
  multi?: boolean;
  none?: string;
  optional?: boolean;
  check?: (v: string) => string;
  label?: string;
};

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const first = (s: string) => String(s || '').trim().split(/\s+/)[0];
const ARROW = '<svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 11L11 3M11 3H5M11 3V9" stroke="#ff5b1f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const opts = (list: string[]): Opt[] => list.map((v) => ({ v, label: v }));

const solo = (a: Answers) => a.role === 'Just a guy/gal'; // no company to ask about, so it's a project

const STEPS: Record<string, Step> = {
  name: { type: 'text', key: 'name', label: 'Name', ac: 'given-name', ph: 'Your name',
    lead: () => "Hey, I'm Mattia.", q: () => 'Who am I talking to?' },
  role: { type: 'choice', key: 'role', label: 'You are',
    lead: (a) => `Nice to meet you, ${esc(first(a.name))}.`, q: () => 'Which one sounds most like you?',
    options: [
      { v: 'Founder', label: 'Founder', sub: 'Building or growing a brand' },
      { v: 'Agency / studio', label: 'Agency / studio', sub: 'Looking for a senior hand' },
      { v: 'Just a guy/gal', label: 'Just a guy/gal', sub: 'With an idea or a side project' },
      { v: 'Something else', label: 'Something else' },
    ] },
  company: { type: 'text', key: 'company', label: 'Company', ph: 'Brand name, and website if there is one',
    q: (a) => (solo(a) ? "What's the project?" : a.role === 'Agency / studio' ? "What's the studio called?" : "What's the company called?") },
  why: { type: 'choice', key: 'why', label: 'Why now',
    lead: () => 'Good.', q: () => 'What brings you here?',
    options: opts(["My site isn't converting", 'Launching a new brand', 'Redesigning my site', 'I need a senior design partner', 'Something else']) },
  help: { type: 'choice', key: 'help', grid: true, multi: true, none: 'Not sure yet', label: 'Looking for',
    q: () => 'Where can I help most?',
    options: opts(['Strategy & positioning', 'Brand identity', 'Website & development', 'Not sure yet']) },
  stage: { type: 'choice', key: 'stage', grid: true, label: 'Stage',
    q: () => 'Where are you at right now?',
    options: opts(['Just an idea', 'About to launch', 'Live and growing', 'Time for a rebrand']) },
  when: { type: 'choice', key: 'when', grid: true, label: 'Start',
    q: () => 'When would you like to start?',
    options: opts(['As soon as possible', 'In the next month', 'This quarter', 'Just exploring']) },
  email: { type: 'text', key: 'email', input: 'email', ac: 'email', label: 'Email', ph: 'you@company.com',
    lead: () => 'Two more and we\'re done.', q: () => 'Where should I reply?',
    check: (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : 'That email looks incomplete.') },
  note: { type: 'area', key: 'note', optional: true, label: 'Details', ph: 'Goals, links, budget, anything that helps me prepare.',
    q: () => 'Can you give me more details about the project?' },
  review: { type: 'review', lead: (a) => `Thanks, ${esc(first(a.name))}. Here's what I've got.`, q: () => 'All good?' },
  thanks: { type: 'thanks', q: (a) => `Talk soon, ${esc(first(a.name))}.` },
};
const FLOW = ['name', 'role', 'company', 'why', 'help', 'stage', 'when', 'email', 'note', 'review'];

export function initChat(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = root) => c.querySelector(s) as T | null;
  const endpoint = root.dataset.endpoint || '';
  const DEMO = /[?&]demo=1/.test(location.search);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const log = $('.chat-log')!, now = $('.chat-now')!, back = $<HTMLButtonElement>('[data-chat-back]')!;
  let st = { a: {} as Answers, hist: [] as string[], cur: 'name', sending: false };
  let tl: gsap.core.Timeline | null = null, split: SplitText | null = null, busy = false, started = false;
  let ans: HTMLElement;
  let editing = false, began = 0; // editing: one answer is being changed from the summary

  // A reload in the same tab keeps the conversation. Nothing is stored once it is sent.
  const KEY = 'chat-draft';
  const save = () => { try { st.cur === 'thanks' ? sessionStorage.removeItem(KEY) : sessionStorage.setItem(KEY, JSON.stringify({ a: st.a, hist: st.hist, cur: st.cur })); } catch {} };
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (d && FLOW.includes(d.cur) && Array.isArray(d.hist) && d.hist.every((h: string) => FLOW.includes(h))) st = { a: d.a || {}, hist: d.hist, cur: d.cur, sending: false };
  } catch {}

  const shown = (id: string) => {
    const s = STEPS[id], v = s.key ? st.a[s.key] : '';
    return v ? v : '—';
  };
  const labelOf = (id: string) => (id === 'company' && solo(st.a) ? 'Project' : STEPS[id].label || id);
  const said = (id: string) => { const s = STEPS[id]; return (s.lead ? s.lead(st.a) + ' ' : '') + s.q(st.a); };

  function renderLog(animateLast: boolean) {
    log.innerHTML = st.hist.map((id) => {
      const s = STEPS[id], skipped = s.optional && !st.a[s.key!];
      const reply = s.type === 'review' ? 'Yes, send it' : skipped ? '<i>Not yet</i>' : esc(shown(id));
      return `<p class="chat-msg">${said(id)}</p><div class="chat-reply">${reply}</div>`;
    }).join('');
    log.scrollTop = log.scrollHeight;
    if (!animateLast || REDUCED) return;
    const reply = log.lastElementChild as HTMLElement | null, msg = reply?.previousElementSibling;
    if (msg) gsap.from(msg, { autoAlpha: 0, y: 20, duration: 0.4, ease: 'power3.out' });
    if (reply) gsap.from(reply, { autoAlpha: 0, y: 30, scale: 0.94, transformOrigin: '100% 100%', duration: 0.45, ease: 'back.out(1.6)', delay: 0.06 });
  }

  function counter() {
    const el = $('.chat-count')!;
    if (st.cur === 'thanks') { el.innerHTML = '<b>Sent</b>'; return; }
    const i = FLOW.indexOf(st.cur);
    el.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${String(FLOW.length).padStart(2, '0')}`;
  }

  function answerUI(id: string) {
    const s = STEPS[id], a = st.a, v = s.key ? a[s.key] ?? '' : '';
    const ph = id === 'company' && solo(a) ? 'A name, or a few words about it' : s.ph;
    if (s.type === 'text' || s.type === 'area') {
      const area = s.type === 'area';
      const tag = area
        ? `<textarea class="chat-input" rows="1" name="${s.key}" maxlength="4000" placeholder="${esc(ph)}">${esc(v)}</textarea>`
        : `<input class="chat-input" name="${s.key}" type="${s.input || 'text'}" maxlength="200" autocomplete="${s.ac || 'off'}" placeholder="${esc(ph)}" value="${esc(v)}">`;
      return `<div class="chat-field">${tag}<button type="button" class="chat-send" data-chat-send aria-label="${editing ? 'Save' : 'Send'} answer"${v || s.optional ? '' : ' disabled'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 6v5a3 3 0 0 1-3 3H6M10 10l-4 4 4 4"/></svg></button></div>` +
        `<div class="chat-hint"><span class="chat-keys"><kbd>Enter</kbd> to send${area ? ' · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line' : ''}</span>${s.optional ? '<button type="button" data-chat-skip>Skip</button>' : ''}<span class="chat-err" role="alert"></span></div>`;
    }
    if (s.type === 'choice') {
      const picked = s.multi ? v.split(', ').filter(Boolean) : [v];
      return `<div class="chat-opts${s.grid ? ' chat-opts--grid' : ''}${s.multi ? ' chat-opts--multi' : ''}"${s.multi ? ' role="group"' : ''}>` + s.options!.map((o, i) =>
        `<button type="button" class="chat-opt${picked.includes(o.v) ? ' is-on' : ''}" data-v="${esc(o.v)}"${s.multi ? ` aria-pressed="${picked.includes(o.v)}"` : ''}><span class="chat-opt__k">${i + 1}</span><span class="chat-opt__t"><b>${esc(o.label)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span><svg class="chat-opt__a" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`).join('') + '</div>' +
        (s.multi ? `<div class="chat-multi"><span class="chat-hint__t">Pick all that apply</span><button type="button" class="cta" data-chat-next${picked[0] ? '' : ' disabled'}>Continue ${ARROW}</button></div>` : '');
    }
    if (s.type === 'review') {
      const rows = st.hist.map((h) => `<div class="chat-row"><dt>${labelOf(h)}</dt><dd>${esc(shown(h))}</dd><button type="button" data-chat-edit="${h}" aria-label="Change ${esc(labelOf(h).toLowerCase())}">Change</button></div>`).join('');
      return `<div class="chat-review"><dl>${rows}</dl></div>` +
        `<div class="chat-actions"><button type="button" class="cta" data-chat-submit>Send to Mattia ${ARROW}</button><button type="button" class="chat-btn" data-chat-restart>Start over</button><span class="chat-err" role="alert"></span></div>`;
    }
    if (s.type === 'thanks') {
      return `<div class="chat-thanks"><p>Got it. I'll reply to <b>${esc(a.email)}</b> within 1–2 days.</p>` +
        `<p>Rather talk now? <a href="https://cal.com/mattia-cs92ne/15min" target="_blank" rel="noopener">Book a 15-min call ↗</a></p><span class="chat-sign">Mattia</span></div>`;
    }
    return '';
  }

  function paint() {
    counter();
    back.hidden = (!st.hist.length && !editing) || st.cur === 'thanks';
    const line = said(st.cur);
    if (split) { split.revert(); split = null; }
    now.innerHTML = `<div class="chat-typing" aria-hidden="true"><i></i><i></i><i></i><span>Mattia is typing</span></div><h3 class="chat-q" id="chat-q">${line}</h3><div class="chat-answer">${answerUI(st.cur)}</div>`;
    ans = $('.chat-answer', now)!;
    root.classList.toggle('is-review', st.cur === 'review');
    log.scrollTop = log.scrollHeight; // the answer area just changed height
    return line;
  }

  function focusAnswer(ms = 0) {
    const i = $<HTMLInputElement>('.chat-input', ans);
    const t = (i || $('.chat-opt.is-on', ans) || $('.chat-opt', ans) || $('[data-chat-submit]', ans)) as HTMLElement | null;
    if (t) setTimeout(() => { t.focus({ preventScroll: true }); grow(i); }, ms);
  }
  const grow = (t: Element | null) => {
    if (!t || t.tagName !== 'TEXTAREA') return;
    const el = t as HTMLTextAreaElement; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 150) + 'px';
  };

  function render(dir: number) {
    tl?.kill();
    renderLog(dir > 0 && st.hist.length > 0);
    const line = paint();
    const q = $('.chat-q', now)!, typing = $('.chat-typing', now)!;
    if (REDUCED || dir < 0) { typing.remove(); busy = false; return focusAnswer(); }
    busy = true;
    gsap.set([q, ans], { autoAlpha: 0 });
    split = new SplitText(q, { type: 'words' });
    const typeMs = Math.min(1100, 420 + line.replace(/<[^>]+>/g, '').length * 5);
    tl = gsap.timeline({ onComplete: () => { busy = false; tl = null; } });
    tl.addLabel('start', dir > 0 && st.hist.length ? 0.4 : 0.1)
      .fromTo(typing, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 'start')
      .to(typing, { autoAlpha: 0, duration: 0.18, ease: 'power1.in' }, `start+=${typeMs / 1000}`)
      .set(typing, { display: 'none' })
      .set(q, { autoAlpha: 1 })
      .from(split.words, { autoAlpha: 0, yPercent: 40, filter: 'blur(6px)', duration: 0.5, ease: 'power3.out', stagger: 0.04 })
      .fromTo(ans, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', onStart: () => focusAnswer(60) }, '-=.2');
  }
  const hurry = () => { if (tl && busy) { tl.progress(1); return true; } return false; };

  // which questions get answered, once each: the last one shows where people give up. Only the question's name, never the answer.
  const counted = new Set<string>();
  const count = (id: string) => { if (id === 'review' || counted.has(id)) return; counted.add(id); send('contact_step', { step: `${String(FLOW.indexOf(id) + 1).padStart(2, '0')}_${id}` }); };

  function go(next: string) {
    count(st.cur);
    st.hist.push(st.cur); st.cur = next; save();
    if (REDUCED) return render(1);
    gsap.to(now, { autoAlpha: 0, y: -10, duration: 0.2, ease: 'power1.in', onComplete: () => { gsap.set(now, { clearProps: 'all' }); render(1); } });
  }
  const swap = () => { save(); if (REDUCED) return render(-1); gsap.to(now, { autoAlpha: 0, duration: 0.15, onComplete: () => { gsap.set(now, { clearProps: 'all' }); render(-1); } }); };
  // From the summary: change one answer, then straight back to the summary.
  function edit(id: string) { if (busy || st.sending) return; busy = true; editing = true; st.hist = FLOW.slice(0, FLOW.indexOf(id)); st.cur = id; swap(); }
  const advance = () => {
    if (!editing) return go(FLOW[FLOW.indexOf(st.cur) + 1] || 'review');
    editing = false; st.hist = FLOW.slice(0, -1); st.cur = 'review'; swap();
  };
  function answer(v: string) {
    if (busy) return;
    st.a[STEPS[st.cur].key!] = v; busy = true; advance();
  }
  function submitText() {
    hurry(); // finish the line if it's still streaming, then take the answer
    const s = STEPS[st.cur], i = $<HTMLInputElement>('.chat-input', ans)!, v = i.value.trim();
    const field = $('.chat-field', ans)!, err = $('.chat-err', ans)!;
    if (!v && !s.optional) { field.classList.add('is-err'); i.focus(); return; }
    const msg = v && s.check ? s.check(v) : '';
    if (msg) { field.classList.add('is-err'); err.textContent = msg; i.focus(); return; }
    answer(v);
  }
  // Single choice answers straight away; multi choice toggles, then Continue.
  function pick(o: HTMLButtonElement) {
    const s = STEPS[st.cur];
    if (!s.multi) { o.classList.add('is-on'); return answer(o.dataset.v!); }
    const all = Array.from(root.querySelectorAll<HTMLButtonElement>('.chat-opt'));
    const on = !o.classList.contains('is-on');
    if (on && s.none) all.forEach((b) => { if ((o.dataset.v === s.none) !== (b.dataset.v === s.none)) b.classList.remove('is-on'); });
    o.classList.toggle('is-on', on);
    all.forEach((b) => b.setAttribute('aria-pressed', String(b.classList.contains('is-on'))));
    const n = $<HTMLButtonElement>('[data-chat-next]', ans); if (n) n.disabled = !all.some((b) => b.classList.contains('is-on'));
  }
  function submitMulti() {
    hurry();
    const v = Array.from(root.querySelectorAll<HTMLButtonElement>('.chat-opt.is-on')).map((b) => b.dataset.v!).join(', ');
    if (v) answer(v);
  }
  function goBack() {
    if (st.sending) return;
    if (editing) { tl?.kill(); return advance(); }
    if (!st.hist.length) return;
    tl?.kill(); busy = false; st.cur = st.hist.pop()!; save(); render(-1);
  }
  function submit(btn: HTMLButtonElement) {
    if (st.sending) return;
    st.sending = true; btn.disabled = true; btn.innerHTML = 'Sending…';
    const done = () => { st.sending = false; busy = false; send('contact_submit', { role: st.a.role, help: st.a.help, why: st.a.why, stage: st.a.stage, start: st.a.when, ...casesRead() }); go('thanks'); };
    if (DEMO) { console.info('[chat] demo mode, nothing sent', st.a); setTimeout(done, 800); return; }
    const fd = new FormData();
    Object.entries(st.a).forEach(([k, v]) => fd.append(k, v || ''));
    fd.append('website', root.querySelector<HTMLInputElement>('[data-chat-trap]')?.value || '');
    fd.append('_ms', String(began ? Date.now() - began : 60000));
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    // No endpoint yet: fail on purpose, so nobody thinks a message was sent
    (endpoint ? fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, signal: ctl.signal }) : Promise.reject())
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); done(); })
      .catch(() => {
        st.sending = false; btn.disabled = false; btn.innerHTML = `Try again ${ARROW}`;
        const body = FLOW.slice(0, -1).filter((id) => st.a[STEPS[id].key!]).map((id) => `${labelOf(id)}: ${st.a[STEPS[id].key!]}`).join('\n');
        $('.chat-err', ans)!.innerHTML = `That didn't go through. Try again, or <a href="mailto:hi@thisismattia.com?subject=${encodeURIComponent(`New enquiry: ${st.a.name}`)}&body=${encodeURIComponent(body)}">email me your answers</a>.`;
      })
      .finally(() => clearTimeout(timer));
  }

  root.addEventListener('click', (e) => {
    const t = (e.target as Element).closest('button');
    if (!t) { hurry(); return; }
    if (t.hasAttribute('data-chat-back')) return goBack();
    if (t.hasAttribute('data-chat-send')) return submitText();
    if (t.hasAttribute('data-chat-skip')) { if (busy) return; st.a[STEPS[st.cur].key!] = ''; busy = true; return advance(); }
    if (t.hasAttribute('data-chat-submit')) return submit(t as HTMLButtonElement);
    if (t.hasAttribute('data-chat-edit')) return edit(t.dataset.chatEdit!);
    if (t.hasAttribute('data-chat-restart')) { if (st.sending) return; st = { a: {}, hist: [], cur: 'name', sending: false }; busy = false; editing = false; save(); return render(1); }
    if (t.hasAttribute('data-chat-next')) return submitMulti();
    if (t.classList.contains('chat-opt')) { hurry(); return pick(t as HTMLButtonElement); }
  });
  root.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (!el.classList.contains('chat-input')) return;
    const b = $<HTMLButtonElement>('[data-chat-send]', ans); if (b) b.disabled = !el.value.trim() && !STEPS[st.cur].optional;
    $('.chat-field', ans)?.classList.remove('is-err'); const er = $('.chat-err', ans); if (er) er.textContent = '';
    grow(el);
  });
  root.addEventListener('keydown', (e) => {
    const el = e.target as HTMLElement, inField = el.classList?.contains('chat-input');
    if (inField && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); return submitText(); }
    if (!inField && STEPS[st.cur].type === 'choice' && /^[1-9]$/.test(e.key)) {
      hurry();
      const o = root.querySelectorAll<HTMLButtonElement>('.chat-opt')[+e.key - 1];
      if (o) { e.preventDefault(); pick(o); }
    }
  });

  // Reveal: the panel lands (brackets close in, content fades up), then Mattia starts typing.
  let revealed = false;
  const reveal = () => {
    if (revealed) return; revealed = true;
    if (REDUCED) return start();
    // Mechanical: a dot opens to a line from the centre, the line opens to the box, in hard steps.
    // The dot sits at the centre of what's on screen (on a phone the panel can be taller than the screen).
    const origin = () => {
      const r = root.getBoundingClientRect();
      const y = Math.min(r.height, Math.max(0, (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight)) / 2 - r.top));
      return `50% ${y.toFixed(0)}px`;
    };
    const kids = Array.from(root.children);
    gsap.set(kids, { autoAlpha: 0 });
    gsap.timeline({ delay: 0.6, onComplete: start })
      .set(root, { autoAlpha: 1, transformOrigin: origin(), scaleX: 0.01, scaleY: 0.006, '--ret': '-4px' })
      .to(root, { scaleX: 1, duration: 0.42, ease: 'steps(7)' })
      .to(root, { scaleY: 1, duration: 0.42, ease: 'steps(7)' }, '+=.12')
      .set(root, { clearProps: 'transform' })
      .to(kids, { autoAlpha: 1, duration: 0.01 }, '+=.25')
      .fromTo(root.querySelector('.chat-top'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'steps(4)' }, '<')
      .to({}, { duration: 0.7 });
  };
  // Start the conversation once the panel is in.
  const start = () => { if (started) return; started = true; if (!st.hist.length) began ||= Date.now(); render(1); };
  if ('IntersectionObserver' in window) {
    if (!REDUCED) gsap.set(root, { autoAlpha: 0 });
    // Replays: once the form has fully left the screen it hides again, so coming back runs the opening once more.
    // Answers given so far are kept; a finished (sent) conversation stays as is.
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && en.intersectionRatio > 0.5) return reveal();
      if (!en.isIntersecting && revealed && st.cur !== 'thanks' && !st.sending) {
        tl?.kill(); tl = null; busy = false; gsap.killTweensOf(root); gsap.killTweensOf(Array.from(root.children));
        if (split) { split.revert(); split = null; }
        revealed = false; started = false;
        gsap.set(root, { autoAlpha: 0, clearProps: 'transform' });
        now.innerHTML = ''; log.innerHTML = '';
      }
    }, { threshold: [0, 0.5, 1] });
    io.observe(root);
  } else start();
  root.addEventListener('focusin', () => { reveal(); start(); });
}
