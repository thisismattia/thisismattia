// Case studies: order and names. Each one is a full page at src/pages/work/<slug>.astro and opens
// inside the column takeover on the homepage.
export const ORDER = ['precious-plastic', 'pure-melt', 'genki-greens', 'maggese'];
export const NAMES: Record<string, string> = { 'precious-plastic': 'Precious Plastic', 'pure-melt': 'Pure Melt', 'genki-greens': 'Genki Greens', maggese: 'Maggese' };
// Intro under the title. The opening animation and the case page must show the same text, or it flickers when one replaces the other.
export const INTROS: Record<string, string> = {
  'precious-plastic': `Nine years building a global open-source recycling movement.
I joined as the first designer and left as Director, helping turn an idea into a new recycling economy.`,
  'pure-melt': `Taking a Byron Bay chocolate brand nationwide.
As Creative Director, I guided the founders from idea to launch.
The full rebrand included strategy, identity, packaging, subscriptions and a new Shopify store.`,
  'genki-greens': `I guided Genki Greens in their transition from B2B to DTC, selling microgreens as a subscription.
I helped shape the offer, the subscription and the landing page that launched it.`,
  'maggese': `Chef Marino came to me with a vague brief. Together we understood his needs and rebuilt his brand from the ground up, splitting his personal chef work from the restaurant itself.`,
};
export const next = (slug: string): [string, string] => { const s = ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length]; return [NAMES[s], `/work/${s}`]; };
