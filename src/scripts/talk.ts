// "Let's ---- talk": on hover the dashed line carries a conversation. "Let's" says something and the wave
// travels right, a beat of silence, "talk" answers and it travels back.
const TRAVEL = 0.42, PITCH = 2.9, HEIGHT = 5, DRIFT = 16; // seconds to cross, waves per second, px, px per second the dashes move
// [who starts, when, how long, how loud]: syllables, uneven like speech
const SAID: [number, number, number, number][] = [
  [0, 0.0, 0.34, 0.75], [0, 0.3, 0.3, 1], [0, 0.62, 0.46, 0.65],
  [1, 1.62, 0.3, 1], [1, 1.9, 0.5, 0.7],
  [0, 2.95, 0.42, 0.9],
  [1, 3.8, 0.28, 0.65], [1, 4.06, 0.28, 1], [1, 4.34, 0.5, 0.8],
];
const LOOP = 5.4;

// how loud each side is at time t
const voice = (who: number, t: number) => {
  let v = 0;
  for (const [w, at, len, loud] of SAID) { const p = (t - at) / len; if (w === who && p > 0 && p < 1) v += loud * Math.sin(Math.PI * p) ** 2; }
  return v;
};

const running = new WeakSet<Element>();
function talk(cta: Element) {
  const gap = cta.querySelector<HTMLElement>('.cta-gap'), path = gap?.querySelector('path');
  if (!gap || !path || running.has(cta) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  running.add(cta);
  let t0 = 0, last = 0, amt = 0, drift = 0;
  const frame = (now: number) => {
    t0 ||= now; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const on = cta.matches(':hover, :focus-visible');
    amt += ((on ? 1 : 0) - amt) * (1 - Math.exp(-dt / (on ? 0.12 : 0.07)));
    const t = Math.max(0, (now - t0) / 1000 - 0.28) % LOOP; // let the line open first
    const w = Math.max(0, gap.offsetWidth - 15), n = 24;
    let d = '';
    for (let i = 0; i <= n; i++) {
      const x = i / n, ta = t - x * TRAVEL, tb = t - (1 - x) * TRAVEL;
      const y = voice(0, ta) * Math.sin(2 * Math.PI * PITCH * ta) + voice(1, tb) * Math.sin(2 * Math.PI * PITCH * tb);
      d += `${i ? 'L' : 'M'}${(x * w).toFixed(2)} ${(8.5 - y * HEIGHT * amt * Math.sin(Math.PI * (0.12 + 0.76 * x))).toFixed(2)}`;
    }
    path.setAttribute('d', d);
    const a = voice(0, t - TRAVEL / 2), b = voice(1, t - TRAVEL / 2);
    drift += (a - b) * DRIFT * dt * amt;
    // -((w+3)/2 % 7) keeps the dashes centred between the words
    path.setAttribute('stroke-dashoffset', (-(((w + 3) / 2) % 7) - drift).toFixed(2));
    if (on || gap.offsetWidth > 9) requestAnimationFrame(frame);
    else { running.delete(cta); path.setAttribute('d', ''); }
  };
  requestAnimationFrame(frame);
}

for (const ev of ['pointerover', 'focusin']) document.addEventListener(ev, (e) => { const c = (e.target as Element).closest?.('.cta--main'); if (c) talk(c); });
