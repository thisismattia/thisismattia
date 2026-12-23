// Homepage "Shipped" column. 2016–2024 comes from the "Drops" tab of the old Webflow site (read on 23 Dec 2026).
// Links that are dead or pointed to an unrelated page were left out: the row then shows without a link.
export interface Shipped { name: string; url?: string; what?: string; info?: string; img?: string }
const yt = 'https://www.youtube.com/watch?v=', oa = 'https://www.onearmy.earth/news/';

export const shipped: [string, Shipped[]][] = [
  ['2026', [
    { name: 'Ristorante Maggese', url: 'https://www.ristorantemaggese.it/', what: 'Strategy · Brand · Website', info: 'Vegetarian fine dining in San Miniato. A site that leads with the food and fills slow nights.', img: '/images/maggese_design-2.jpg' },
    { name: 'Marino' }, { name: 'Galigai' }, { name: 'Table Grooves' },
  ]],
  ['2025', [
    { name: 'Genki Greens', url: 'https://www.getyourdailygreens.com/en', what: 'Go-to-market · Website', info: 'Subscription launch for a microgreens start-up, built in Webflow.', img: '/images/client_2.webp' },
    { name: 'Pure Melt', url: 'https://puremeltchocolate.com/', what: 'Brand · Packaging · Website', info: 'Full rebrand for a small chocolate maker: logo, packaging and site.', img: '/images/pm_design_2.webp' },
    { name: 'Zeoform' }, { name: 'Sweep' },
  ]],
  ['2024', [
    { name: 'SoR' }, { name: 'CGS' }, { name: 'Motion' },
    { name: 'Precious Plastic Open Source Fund', url: 'https://pposf.preciousplastic.com/', what: 'Strategy · Fundraising · Campaign · UX/UI · Webflow', info: 'Worldwide' },
  ]],
  ['2023', [
    { name: 'Precious Plastic YouTube channel', what: 'Filmmaking · Storytelling', info: 'Worldwide' },
    { name: 'Forden Studio', url: 'https://www.fordenstudio.com/', what: 'UX/UI · Webflow', info: 'Los Angeles, USA' },
    { name: 'My Pod Journey', what: 'Webflow', info: 'Australia' },
  ]],
  ['2022', [
    { name: 'Lighea', url: 'https://www.ligheamiele.com/', what: 'UX/UI · Webflow', info: 'Bologna, Italy' },
    { name: 'Ultimo Mercante', url: 'https://ultimomercante.com/', what: 'UX/UI · Webflow', info: 'Florence, Italy' },
    { name: 'Precious Plastic Collabs', url: 'https://preciousplastic.com/collabs.html', what: 'Strategy · UX/UI · Webflow', info: 'Worldwide' },
    { name: 'Keep Company', url: 'https://keepcompany.fr/', what: 'Branding · UX/UI · Webflow', info: 'Florence, Italy' },
  ]],
  ['2021', [
    { name: 'Sera Thomsen', what: 'UX/UI · Webflow', info: 'Florence, Italy' },
    { name: 'Francesca Ferraiolo', what: 'UX/UI · Webflow', info: 'Florence, Italy' },
    { name: 'Fixing Fashion', url: 'https://fixing.fashion/', what: 'UX/UI · Webflow', info: 'Porto, Portugal' },
    { name: 'Life as a Krishna monk', url: yt + 'UaI1vAgV6bU', what: 'Filmmaking', info: 'Porto, Portugal' },
  ]],
  ['2020', [
    { name: 'One Army', url: 'https://www.onearmy.earth/', what: 'Strategy · Branding · UX/UI · Webflow', info: 'Porto, Portugal' },
    { name: 'Amazon Shave Club charity', url: 'https://www.instagram.com/amazonshaveclub/', what: 'Branding · UX/UI · Webflow', info: 'Florence, Italy' },
    { name: 'Precious Plastic V4', url: 'https://preciousplastic.com/', what: 'Vision · Strategy · PM · UX/UI · Webflow', info: 'Kep, Cambodia' },
  ]],
  ['2019', [
    { name: 'Dutch Design Week 2019', url: oa + 'v4-offline-exhibition-online-7th-january', what: 'Curation · Design', info: 'Eindhoven, Netherlands' },
    { name: 'Plastic for Good challenge', url: yt + 'mKn8MLvuNaA', what: 'Direction · PM', info: 'Eindhoven, Netherlands' },
  ]],
  ['2018', [
    { name: 'Precious Plastic consultancy, Morocco', url: oa + 'beam-production-at-koun', what: 'Consultancy', info: 'Casablanca, Morocco' },
    { name: 'Dutch Design Week 2018', url: oa + 'ddw-expanding-precious-plastic-family', what: 'Design · Curation', info: 'Eindhoven, Netherlands' },
    { name: 'Start of Precious Plastic V4', url: oa + 'times-40', what: 'Strategy · Filmmaking · PM', info: 'Eindhoven, Netherlands' },
    { name: 'V4 call to arms', url: yt + 'XCZm2-Qurw8', what: 'Strategy · Filmmaking · UX/UI', info: 'Portugal' },
    { name: 'Precious Plastic wins €300,000', url: oa + 'won-300-000-euro-and-bought-something-incredible', what: 'Project lead', info: 'Paris, France' },
    { name: 'Precious Plastic pilot, Patagonia', url: oa + 'precious-plastic-pilot-2-patagonia-f0-9f-87-a8-f0-9f-87-b1', what: 'Strategy · PM', info: 'Puerto Varas, Chile' },
    { name: 'Fablab Berlin', what: 'UX/UI · Webflow', info: 'Berlin, Germany' },
  ]],
  ['2017', [
    { name: 'Precious Plastic pilot, Kenya (2)', url: yt + '4aPR45Dju-w', what: 'Strategy · Filmmaking · PM', info: 'Kisii, Kenya' },
    { name: 'Precious Plastic V3', url: oa + 'precious-plastic-3', what: 'Strategy · UX/UI · Webflow · PM', info: 'Eindhoven, Netherlands' },
    { name: 'Making Plastic Precious installation', url: oa + 'making-plastic-precious', what: 'Design · Curation', info: 'Amsterdam, Netherlands' },
    { name: 'Dutch Design Week 2017', url: oa + 'v3-exhibition-sharing-a-ton-of-possibilities-for-plastic-recycling', what: 'Design · Curation', info: 'Eindhoven, Netherlands' },
    { name: 'Precious Plastic pilot, Kenya (1)', url: oa + 'behind-the-scenes-of-the-first-precious-plastic-pilot', what: 'PM', info: 'Kisii, Kenya' },
    { name: 'Precious Plastic consultancy, NYU', what: 'Consultancy', info: 'Abu Dhabi, Emirates' },
    { name: 'Precious Plastic banana campaign', url: yt + '-TWO9gSM30Y', what: 'Concept', info: 'Eindhoven, Netherlands' },
  ]],
  ['2016', [
    { name: 'SPACE10', url: 'https://space10.com/', what: 'Research', info: 'Copenhagen, Denmark' },
    { name: 'Made @ EU, Precious Plastic', url: 'https://madeat.eu/mattia-bernini', what: 'Research · Design', info: 'Paris, France' },
    { name: 'Made Again Challenge with SPACE10', what: 'Design · Concept', info: 'Barcelona, Spain' },
    { name: '1000 days without flying', what: 'Sustainability', info: 'Europe' },
    { name: 'Precious Plastic at OSCEdays', url: 'https://oscedays.org/', what: 'Exhibition', info: 'Berlin, Germany' },
    { name: 'Precious Plastic at Fab City', url: 'https://fab.city/', what: 'Exhibition', info: 'Amsterdam, Netherlands' },
    { name: 'Precious Plastic at OuiShare', url: 'https://www.ouishare.net/', what: 'Exhibition', info: 'Paris, France' },
    { name: 'Precious Plastic at re:publica', url: 'https://re-publica.com/en', what: 'Exhibition', info: 'Berlin, Germany' },
    { name: 'Dandy Diner', what: 'Identity · UX/UI · Webflow', info: 'Berlin, Germany' },
    { name: 'Precious Plastic V2', url: 'https://preciousplastic.com/', what: 'Strategy · Identity · UX/UI', info: 'Berlin, Germany' },
    { name: 'Captn Crop', what: 'UX/UI · Webflow', info: 'Berlin, Germany' },
    { name: 'Dandy Diary', what: 'UX/UI · Mobile', info: 'Berlin, Germany' },
  ]],
  ['2015', [
    { name: 'Anekdot', url: 'https://anekdotboutique.com/', what: 'Branding · UX/UI · Webflow', info: 'Berlin, Germany' },
  ]],
];
