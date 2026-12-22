// Case studies: order and names. Each one is a full page at src/pages/work/<slug>.astro and opens
// inside the column takeover on the homepage.
export const ORDER = ['precious-plastic', 'pure-melt', 'genki-greens', 'maggese'];
export const NAMES: Record<string, string> = { 'precious-plastic': 'Precious Plastic', 'pure-melt': 'Pure Melt', 'genki-greens': 'Genki Greens', maggese: 'Maggese' };
export const next = (slug: string): [string, string] => { const s = ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length]; return [NAMES[s], `/work/${s}`]; };
