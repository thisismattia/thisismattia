// Light version of the redesign. The source styles stay the dark ones; this plugin flips the greys at build time,
// so changes made on `redesign` can be merged here without touching colours twice.
// Anything the flip can't know about lives in src/styles/light.css.
const CURVE = [[0, 255], [14, 250], [21, 243], [27, 238], [34, 231], [42, 222], [58, 206], [79, 186], [92, 142], [111, 118], [138, 98], [154, 86], [176, 64], [226, 20], [255, 0]];
const flip = (v) => { for (let i = 1; i < CURVE.length; i++) { const [a, A] = CURVE[i - 1], [b, B] = CURVE[i]; if (v <= b) return Math.round(A + ((B - A) * (v - a)) / (b - a)); } return 0; };
const hex = (v) => '#' + v.toString(16).padStart(2, '0').repeat(3);
const SKIP = /v2site|cs-light|cs-press|blob/;

function decl(prop, value) {
  if (/mask|filter/.test(prop) || value.includes('url(')) return value;
  const isText = prop === 'color', isBg = prop.startsWith('background');
  value = value.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (m, h) => {
    const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
    if (Math.max(r, g, b) - Math.min(r, g, b) > 6) return m; // a real colour
    if (isText && (g < 0x22 || g > 0xf0)) return m; // text on orange or on a case tone
    if (isBg && g > 0xd0) return m; // light mats behind images
    if (!prop.startsWith('--') && !isBg && !isText && g > 0xf0) return m;
    return hex(flip(g));
  });
  return value
    .replace(/rgba\(\s*0,\s*0,\s*0,\s*([\d.]+)\s*\)/g, (_, a) => `rgba(0, 0, 0, ${+(a * 0.22).toFixed(3)})`)
    .replace(/rgba\(\s*255,\s*255,\s*255,\s*([\d.]+)\s*\)/g, (_, a) => `rgba(0,  0, 0, ${+Math.min(1, a * 1.15).toFixed(3)})`)
    .replace(/rgba\(\s*(?:14,\s*14,\s*14|28,\s*28,\s*28),\s*([\d.]+)\s*\)/g, (_, a) => `rgba(250, 250, 250, ${a})`);
}
const flipCss = (css) => css.replace(/([^{}]*)\{([^{}]*)\}/g, (m, sel, body) => SKIP.test(sel) ? m
  : `${sel}{${body.replace(/([\w-]+)(\s*:\s*)([^;]+)/g, (_, p, c, v) => p + c + decl(p, v))}}`);

export default function lightTheme() {
  return {
    name: 'light-theme', enforce: 'pre',
    transform(code, id) {
      const css = /src\/styles\/(redesign|case)\.css/.test(id) || (/type=style/.test(id) && /work\/(genki-greens|pure-melt)\.astro/.test(id));
      if (css) return { code: flipCss(code), map: null };
      if (/scripts\/cursor\.ts/.test(id)) return { code: code.replace('fill="#0e0e0e"/>', 'fill="#@"/>').replace('fill="#fff"/>', 'fill="#0e0e0e"/>').replace('fill="#@"/>', 'fill="#fff"/>'), map: null };
      if (/scripts\/dither\.ts/.test(id)) return { code: code.replace('[0x1b, 0x1b, 0x1b]', '[0xee, 0xee, 0xee]').replace('[0x0e, 0x0e, 0x0e]', '[0xfa, 0xfa, 0xfa]').replace('col = lit ? ON : OFF', 'col = lit ? (ON[0] < 128 ? [0xec, 0xec, 0xec] : ON) : OFF'), map: null };
      if (/scripts\/takeover\.ts/.test(id)) return { code: code.replace("'#161616'", "'#f2f2f2'"), map: null };
    },
  };
}
