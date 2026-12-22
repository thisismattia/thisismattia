// Case studies. Each one gets its own URL at /work/<slug> and opens inside the column takeover
// on the homepage. Precious Plastic, Pure Melt and Genki Greens have full stories (src/pages/work/<slug>.astro);
// Maggese uses the short template in src/pages/work/[slug].astro until its story is written.
export type Case = {
  slug: string; title: string; tone: string; video: string; poster: string; intro: string;
  year: number; position: string; role: string[]; stats: [string, string][]; link: [string, string];
};
export const ORDER = ['precious-plastic', 'pure-melt', 'genki-greens', 'maggese'];
export const NAMES: Record<string, string> = { 'precious-plastic': 'Precious Plastic', 'pure-melt': 'Pure Melt', 'genki-greens': 'Genki Greens', maggese: 'Maggese' };
export const next = (slug: string): [string, string] => { const s = ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length]; return [NAMES[s], `/work/${s}`]; };

export const CASES: Case[] = [
  {
    slug: 'maggese', title: 'Maggese', tone: '#0c2416', video: '/videos/maggese-cover.mp4', poster: '/images/maggese-cover-poster.jpg',
    intro: "Positioning, digital strategy and design for Chef Marino's fine-dining: a calm, avant-garde website to fill slow nights.",
    year: 2026, position: 'Design Partner', role: ['Positioning', 'Digital strategy', 'Brand', 'Website'],
    stats: [['↑ 26%', 'conversion rate'], ['San Miniato', 'Italy'], ['2026', 'year']], link: ['ristorantemaggese.it', 'https://www.ristorantemaggese.it/'],
  },
];
