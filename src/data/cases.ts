// Case studies. Each one gets its own URL at /work/<slug> and opens inside the column takeover
// on the homepage. Precious Plastic has a full story (src/pages/work/precious-plastic.astro);
// the others use the short template in src/pages/work/[slug].astro until their stories are written.
export type Case = {
  slug: string; title: string; tone: string; video: string; poster: string; intro: string;
  year: number; position: string; role: string[]; stats: [string, string][]; link: [string, string];
};
export const ORDER = ['precious-plastic', 'pure-melt', 'genki-greens', 'maggese'];
export const NAMES: Record<string, string> = { 'precious-plastic': 'Precious Plastic', 'pure-melt': 'Pure Melt', 'genki-greens': 'Genki Greens', maggese: 'Maggese' };
export const next = (slug: string): [string, string] => { const s = ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length]; return [NAMES[s], `/work/${s}`]; };

export const CASES: Case[] = [
  {
    slug: 'pure-melt', title: 'Pure Melt', tone: '#583522', video: '/videos/puremelt-cover.mp4', poster: '/images/puremelt-cover-poster.jpg',
    intro: 'Led the rebrand of Australian chocolate brand Pure Melt: logo, packaging, subscriptions and the full e-commerce on Shopify.',
    year: 2025, position: 'Design Lead', role: ['Rebrand and logo', 'Packaging', 'Subscriptions', 'Shopify e-commerce'],
    stats: [['↑ 8%', 'conversion rate'], ['Byron Bay', 'Australia'], ['2025', 'year']], link: ['puremeltchocolate.com', 'https://puremeltchocolate.com/'],
  },
  {
    slug: 'genki-greens', title: 'Genki Greens', tone: '#ebfbe0', video: '/videos/genki-cover.mp4', poster: '/images/genki-cover-poster.jpg',
    intro: 'Subscription model and launch strategy for a new DTC microgreens offer, with a landing page built around one idea: eat more greens.',
    year: 2025, position: 'Design Partner', role: ['Go-to-market', 'Subscription model', 'Webflow build'],
    stats: [['↑ 6%', 'conversion rate'], ['Alkmaar', 'Netherlands'], ['2025', 'year']], link: ['getyourdailygreens.com', 'https://www.getyourdailygreens.com/en'],
  },
  {
    slug: 'maggese', title: 'Maggese', tone: '#0c2416', video: '/videos/maggese-cover.mp4', poster: '/images/maggese-cover-poster.jpg',
    intro: "Positioning, digital strategy and design for Chef Marino's fine-dining: a calm, avant-garde website to fill slow nights.",
    year: 2026, position: 'Design Partner', role: ['Positioning', 'Digital strategy', 'Brand', 'Website'],
    stats: [['↑ 26%', 'conversion rate'], ['San Miniato', 'Italy'], ['2026', 'year']], link: ['ristorantemaggese.it', 'https://www.ristorantemaggese.it/'],
  },
];
