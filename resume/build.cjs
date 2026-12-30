// Builds the resume PDFs (A4, real text, live links) from the Figma layout "Mattia_Bernini_Resume_White / _Black".
// Run: node resume/build.cjs   →  public/Mattia-Bernini-Resume.pdf (black, the one on the site) and resume/Mattia-Bernini-Resume-White.pdf
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/npm-tools/node_modules/playwright'); }
const root = path.join(__dirname, '..'), b64 = (f, m) => `data:${m};base64,${fs.readFileSync(path.join(root, f)).toString('base64')}`;
const font = (n, f, w, x = '') => `@font-face{font-family:'${n}';font-weight:${w};src:url(${b64('public/fonts/' + f, 'font/woff2')}) format('woff2');${x}}`;
const THEMES = {
  white: { bg: '#ffffff', dots: '#ececea', line: '#e4e4e2', text: '#141414', text2: '#4a4a4a', muted: '#6f6f6f', accent: '#d9420b' },
  black: { bg: '#0e0e0e', dots: '#1b1b1b', line: '#262626', text: '#e2e2e2', text2: '#b0b0b0', muted: '#8a8a8a', accent: '#ff5b1f' },
};
// ASCII pattern of the site background (see dither.ts), one cloud in the top right corner
const ascii = () => {
  const G = [0, 16, 325, 170, 341, 471], bay = (x, y) => { let v = 0, s = 16; for (let i = 0; i < 3; i++) { const a = x & 1, b = y & 1; v += (a === b ? a : 3 - a) * s; x >>= 1; y >>= 1; s /= 4; } return v / 64; };
  const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; };
  const W = 360, H = 162; let d = '';
  for (let y = 0; y < H / 6; y++) for (let x = 0; x < W / 6; x++) { const n = .65 * nz(x / 11 + 9, y / 11) + .35 * nz(x / 5 + 9, y / 5), v = x * 6 / W * 1.15 - y * 6 / H * .75 + (n - .5) * 1.3 - .25, g = G[Math.max(0, Math.min(5, Math.floor(v * 5 + bay(x, y))))]; for (let k = 0; k < 9; k++) if (g >> k & 1) d += `M${(x * 3 + k % 3) * 2} ${(y * 3 + Math.floor(k / 3)) * 2}h2v2h-2z`; }
  return `<svg class="dots" width="${W}" height="${H}" aria-hidden="true"><path d="${d}"/></svg>`;
};
const link = (t, u) => `<a href="${u}">${t}</a>`, dot = '<i> · </i>';
const strip = (items) => `<div class="strip" style="--n:${items.length}">${items.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>`;
const html = (c) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Mattia Bernini, Resume</title><style>
${font('Ink', 'Bernini-Ink.woff2', 400)}${font('Geist', 'geist-sans-latin-400-normal.woff2', 400)}${font('Geist', 'geist-sans-latin-500-normal.woff2', 500)}
@page{size:794px 1123px;margin:0}*{box-sizing:border-box;margin:0;padding:0}html{background:${c.bg};-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{width:794px;height:1123px;position:relative;overflow:hidden;background:${c.bg};color:${c.text2};font:400 13.5px/21px Inter;padding:56px}
.dots{position:absolute;right:0;top:0}.dots path{fill:${c.dots}}a{color:inherit;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:.7px}i{font-style:normal;white-space:pre}
header{display:flex;align-items:center;gap:20px;height:97px;margin-bottom:24px;position:relative}header img{width:76px;height:76px;border-radius:3px;display:block}
h1{font:400 31.6px/36px Ink;color:${c.text}}h2{font:400 22.6px/26px Ink;color:${c.text}}.role{font-weight:600}.sm{font:400 12px/18px Geist;color:${c.muted}}.st{padding-top:4px;height:22px;color:${c.text};display:flex;align-items:center;gap:8px}.st::before{content:'';width:7px;height:7px;background:${c.accent}}
section{border-top:1px solid ${c.line};padding:16px 0 18px;display:grid;grid-template-columns:112px 1fr;column-gap:20px}h3{font:500 13.5px/21px Geist;color:${c.text}}
strong{font:500 13.5px/21px Geist;color:${c.text}}.p>p+p,.p>.strip+p{margin-top:8px}.job{margin-bottom:24px}.row{display:flex;justify-content:space-between;align-items:baseline}.yr{font:400 12px/18px Geist;color:${c.accent};white-space:nowrap}
.sub{color:${c.muted}}.strip{display:grid;grid-template-columns:repeat(var(--n),1fr);column-gap:16px;padding:4px 0 6px;margin-top:8px}.strip b{display:block;font:500 20px/26px Geist;color:${c.accent};margin-bottom:1px}.strip span{display:block;font:400 12px/18px Geist;color:${c.muted}}.links{margin-top:10px}
</style></head><body>${ascii()}
<header><img src="${b64('resume/portrait.jpg', 'image/jpeg')}" alt="Mattia Bernini"><div><h1>Mattia Bernini</h1><p class="role">Design Partner</p><p class="sm">${link('hi@thisismattia.com', 'mailto:hi@thisismattia.com')}${dot}+39 328 7365 069${dot}${link('thisismattia.com', 'https://thisismattia.com/?utm_source=resume&amp;utm_medium=pdf')}</p><p class="sm st">Available · Barichara, Colombia</p></div></header>
<section><h3>Hello</h3><div class="p">
<p>I’m a <strong>Product Designer</strong> and <strong>Creative Strategist</strong> with 10+ years of experience helping 20+ founders sharpen their positioning, branding, and digital products.</p>
<p>For nine years I helped grow <strong>Precious Plastic</strong> from 3 organisations to <strong>1,200+ across 120+ countries</strong>. I joined as the first designer and left as Director.</p>
<p>Now I bring that mix of leadership and hands-on execution to new ventures.</p></div></section>
<section><h3>Experience</h3><div>
<div class="job"><div class="row"><h2>Design Director</h2><span class="yr">2015 – 2024</span></div><p class="sub"><strong>Precious Plastic</strong>, the go-to place for small scale plastic recycling</p><div class="p">
${strip([['100M+', 'people reached in V2’s first month'], ['1,200+', 'organisations recycling'], ['120+', 'countries'], ['€470k', 'raised in one round, 2023']])}
<p>Led design and direction through <strong>three versions</strong> of the project: brand, websites, campaigns and the Community Platform, now at around <strong>10,000 users</strong>.</p>
<p>Grew the Version 4 team from <strong>3 to 40 people</strong> in a few weeks, and to <strong>112 over 15 months</strong>, backed by a <strong>€300,000 Famae award</strong>.</p>
<p>Launched collabs with <strong>UNHCR, UN-Habitat, Moët Hennessy and Parley</strong>. By 2024 the community recycled an estimated <strong>8.4M kg of plastic</strong> and earned around <strong>€20M a year</strong>.</p></div>
<p class="sm links">${link('preciousplastic.com', 'https://preciousplastic.com')}${dot}${link('community.preciousplastic.com', 'https://community.preciousplastic.com')}</p></div>
<div class="job"><div class="row"><h2>Design Partner</h2><span class="yr">2024 – Present</span></div><p class="sub"><strong>Freelance</strong>, design and consulting projects worldwide</p><div class="p">
${strip([['8%', 'Pure Melt’s conversion rate, after the full rebrand'], ['8.6%', 'Genki Greens’ conversion, on the winning A/B test page'], ['25%', 'of Maggese’s website visitors click to book a table']])}
<p>I work side by side with founders as their creative right hand: clarifying vision, shaping strategy, and turning ideas into brands and products that perform.</p></div>
<p class="sm links">${link('puremeltchocolate.com', 'https://puremeltchocolate.com')}${dot}${link('genkigreens.nl', 'https://genkigreens.nl')}${dot}${link('maggese.com', 'https://ristorantemaggese.it')}</p></div>
<div><div class="row"><h2>Designer</h2><span class="yr">2016</span></div><p class="sub"><strong>SPACE10</strong>, IKEA’s research and design lab</p></div></div></section>
<section><h3>Education</h3><div><div class="row"><p style="color:${c.text}">BA (Hons) Interaction and Moving Image, graduated with an A</p><span class="yr">2011 – 2014</span></div><p class="sub">London College of Communication, University of the Arts London</p></div></section>
<section><h3>Skills</h3><p>Strategy  ·  UI  ·  UX  ·  Webflow  ·  Project management</p></section></body></html>`;
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  for (const [k, out] of [['black', 'public/Mattia-Bernini-Resume.pdf'], ['white', 'resume/Mattia-Bernini-Resume-White.pdf']]) {
    await p.setContent(html(THEMES[k])); await p.evaluate(() => document.fonts.ready);
    const last = await p.evaluate(() => Math.round([...document.querySelectorAll('section')].pop().getBoundingClientRect().bottom));
    await p.pdf({ path: path.join(root, out), width: '794px', height: '1123px', printBackground: true, tagged: true });
    // Chromium rounds the page up by half a point, which leaves a white hairline: trim the page box to the artwork (same length, so offsets stay valid)
    const f = path.join(root, out), raw = fs.readFileSync(f).toString('latin1');
    fs.writeFileSync(f, raw.replace(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/, (m, w, h) => { const box = `/MediaBox [0 ${(h - 841.5).toFixed(1)} 595 ${(h - 0.9).toFixed(1)}]`; return box.slice(0, -1).padEnd(m.length - 1) + ']'; }), 'latin1');
    console.log(k, out, 'content ends at', last, 'of 1123');
  }
  await b.close();
})();
