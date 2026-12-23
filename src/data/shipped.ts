// Homepage "Shipped" column. 2016–2024 comes from the "Drops" tab of the old Webflow site (read on 23 Dec 2026).
// Links that are dead or pointed to an unrelated page were left out: the row then shows without a link. Every row has a tooltip (what, info, place, img).
export interface Shipped { name: string; url?: string; what?: string; info: string; place?: string; img?: string }
const yt = 'https://www.youtube.com/watch?v=', oa = 'https://www.onearmy.earth/news/';

export const shipped: [string, Shipped[]][] = [
  ['2026', [
    { name: 'Maggese', url: 'https://www.ristorantemaggese.it/', what: 'Strategy · Brand · Website', info: 'Vegetarian fine dining. A site that leads with the food and fills slow nights.', place: 'Italy', img: '/images/shipped/maggese-hd.webp' },
    { name: 'Marino', url: 'https://chefmarino.it/', what: 'Strategy · Brand · Website', info: 'Chef Fabrizio Marino’s own brand for consultancy, teaching and events.', place: 'Italy', img: '/images/shipped/marino-loader.webp' },
    { name: 'Galigai', what: 'Brand', info: 'Brand identity for a new leather label: outerwear, gilets and bags, in numbered editions.', place: 'Italy', img: '/images/shipped/galigai.webp' },
    { name: 'Tea Meditations', url: 'https://teameditation.jp/', what: 'Strategy · Web design', info: 'A guided tea meditation in the browser: 20 minutes, your favourite cup and three audio steps.', place: 'Japan', img: '/images/shipped/tea.webp' },
    { name: 'SoR', url: 'https://seedsofrenaissance.org/', what: 'Strategy', info: 'Defined how Seeds of Renaissance, a cultural movement, can build a European community around its mission.', place: 'France', img: '/images/shipped/sor.webp?v=2' },
    { name: 'ASI', url: 'https://www.arcticstabilization.org/', what: 'Web design · UI/UX', info: 'Website for the Arctic Stabilization Initiative, a climate research programme. Made for Paddle Creative.', place: 'USA · UK', img: '/images/shipped/asi.webp' },
    { name: 'UEL', what: 'Web design · UI/UX', info: 'Website and product pages for a plumbing and heating distributor. Made for Paddle Creative.', place: 'Ireland · UK', img: '/images/shipped/uel.webp' },
    { name: 'Elementi Festival', url: 'https://www.elementipizza.it/', what: 'Web design · UI/UX', info: 'Website for a pizza and music festival in Milan, designed and built for Digital Paths.', place: 'Italy', img: '/images/shipped/elementi-pizza.webp' },
    { name: 'ThroughLine', url: 'https://www.throughlineapp.com/', what: 'App design · UX', info: 'App that helps people in therapy reflect between sessions and prepare for the next one.', place: 'USA', img: '/images/shipped/throughline.webp?v=2' },
    { name: 'Reframe', what: 'Strategy · Design · Development', info: 'Website for a presentation studio, designed to work like a slide deck.', place: 'Spain', img: '/images/shipped/reframe.webp' },
    { name: 'Publika', what: 'Founder', info: 'My own venture: a social sauna and ice bath club with a café, planned for Florence.', place: 'Italy', img: '/images/shipped/publika.webp' },
  ]],
  ['2025', [
    { name: 'Genki Greens', url: 'https://genkigreens.nl/', what: 'Go-to-market · Website', info: 'Subscription launch for a microgreens start-up, built in Webflow.', place: 'Netherlands', img: '/images/shipped/genki-hd.webp' },
    { name: 'Pure Melt', url: 'https://puremeltchocolate.com/', what: 'Brand · Packaging · Website', info: 'Full rebrand for a small chocolate maker: logo, packaging and site.', place: 'Australia', img: '/images/shipped/puremelt-logo.webp' },
    { name: 'Zeoform', url: 'https://zeoform.com/', what: 'Strategy', info: 'A strong new material made only from plant fibre and water.', place: 'Australia', img: '/images/shipped/zeoform-lamp.webp' },
    { name: 'Sweep', url: 'https://sweepapp.nl/', what: 'UX/UI', info: 'Platform that matches companies with candidates.', place: 'Netherlands', img: '/images/shipped/sweep.webp' },
  ]],
  ['2024', [
    { name: 'Precious Plastic Open Source Fund', url: 'https://pposf.preciousplastic.com/', what: 'Strategy · Fundraising · Campaign · UX/UI · Webflow', info: 'Over €100,000 to fund new open-source solutions to plastic waste.', place: 'Worldwide', img: '/images/shipped/pposf-hd.webp' },
    { name: 'Italven', url: 'https://www.italvenpelli.it/', what: 'Web design · UI/UX · Webflow', info: 'Website for a maker of luxury exotic leathers for fashion, est. 1987. Made for Gea Factory.', place: 'Italy', img: '/images/shipped/italven.webp' },
  ]],
  ['2023', [
    { name: 'Precious Plastic YouTube channel', url: 'https://www.youtube.com/@Precious-Plastic-Official', what: 'Filmmaking · Storytelling', info: 'Films about the people and workspaces of the Precious Plastic community.', place: 'Worldwide', img: '/images/shipped/youtube-hd.webp' },
    { name: 'Forden Studio', url: 'https://www.fordenstudio.com/', what: 'UX/UI · Webflow', info: 'Portfolio website for a design studio.', place: 'USA', img: '/images/shipped/forden-hd.webp' },
    { name: 'My Pod Journey', what: 'Webflow', info: 'Website, designed and built in Webflow.', place: 'Australia', img: '/images/shipped/mypod.webp' },
  ]],
  ['2022', [
    { name: 'Lighea', url: 'https://www.ligheamiele.com/', what: 'UX/UI · Webflow', info: 'Website for a honey maker.', place: 'Italy', img: '/images/shipped/lighea-hd.webp' },
    { name: 'Ultimo Mercante', url: 'https://ultimomercante.com/', what: 'UX/UI · Webflow', info: 'Website for a merchant of fossils and minerals from the Sahara.', place: 'Italy', img: '/images/shipped/mercante-hd.webp' },
    { name: 'Precious Plastic Collabs', what: 'Strategy · UX/UI · Webflow', info: 'Recycling projects around the world, made with partners.', place: 'Worldwide', img: '/images/shipped/collabs-hd.webp' },
    { name: 'Keep Company', url: 'https://keepcompany.fr/', what: 'Branding · UX/UI · Webflow', info: 'Brand and website for a circus and performing arts company.', place: 'France', img: '/images/shipped/keep-hd.webp' },
  ]],
  ['2021', [
    { name: 'Sera Thomsen', what: 'UX/UI · Webflow', info: 'Website, designed and built in Webflow.', place: 'Italy', img: '/images/shipped/sera.webp' },
    { name: 'Francesca Ferraiolo', what: 'UX/UI · Webflow', info: 'Website for a makeup artist.', place: 'Italy', img: '/images/shipped/ferraiolo.webp' },
    { name: 'Fixing Fashion', url: 'https://fixing.fashion/', what: 'UX/UI · Webflow', info: 'One Army project that helps people repair, care for and upgrade their clothes.', place: 'Portugal', img: '/images/shipped/fixing-hd.webp' },
    { name: 'Life as a Krishna monk', url: yt + 'UaI1vAgV6bU', what: 'Filmmaking', info: 'Short film about life inside a Krishna temple.', place: 'Portugal', img: '/images/shipped/krishna-hd.webp' },
  ]],
  ['2020', [
    { name: 'One Army', url: 'https://www.onearmy.earth/', what: 'Strategy · Branding · UX/UI · Webflow', info: 'The organisation behind Precious Plastic, Fixing Fashion and Project Kamp.', place: 'Portugal', img: '/images/shipped/onearmy-hd.webp' },
    { name: 'Amazon Shave Club charity', url: 'https://www.instagram.com/amazonshaveclub/', what: 'Branding · UX/UI · Webflow', info: 'Charity campaign for the Amazon rainforest.', place: 'Italy', img: '/images/shipped/amazon-shave.webp' },
    { name: 'Precious Plastic V4', url: 'https://preciousplastic.com/', what: 'Vision · Strategy · PM · UX/UI · Webflow', info: 'New machines, products and a year of research, all open source.', place: 'Worldwide', img: '/images/shipped/v4-machines.webp' },
  ]],
  ['2019', [
    { name: 'Dutch Design Week 2019', url: oa + 'v4-offline-exhibition-online-7th-january', what: 'Curation · Design', info: 'Our biggest exhibition: the V4 machines, the products and the research.', place: 'Netherlands', img: '/images/shipped/ddw-2019-hd.webp' },
    { name: 'Plastic for Good challenge', url: yt + 'mKn8MLvuNaA', what: 'Direction · PM', info: 'Challenge for the Precious Plastic community.', place: 'Netherlands', img: '/images/shipped/challenge-hd.webp' },
  ]],
  ['2018', [
    { name: 'Precious Plastic consultancy, Morocco', url: oa + 'beam-production-at-koun', what: 'Consultancy', info: 'Beam production with Koun, a plastic lab run by a local NGO.', place: 'Morocco', img: '/images/shipped/morocco-hd.webp' },
    { name: 'Dutch Design Week 2018', url: oa + 'ddw-expanding-precious-plastic-family', what: 'Design · Curation', info: 'Eight days of open workspace, talks and exhibitions.', place: 'Netherlands', img: '/images/shipped/ddw-2018-hd.webp' },
    { name: 'Start of Precious Plastic V4', url: oa + 'times-40', what: 'Strategy · Filmmaking · PM', info: 'From 4 to 40 people in four weeks, inside an empty warehouse.', place: 'Netherlands', img: '/images/shipped/v4-start-hd.webp' },
    { name: 'V4 call to arms', url: yt + 'XCZm2-Qurw8', what: 'Strategy · Filmmaking · UX/UI', info: 'The video that asked people to come and build Version 4 with us.', place: 'Portugal', img: '/images/shipped/v4-call-hd.webp' },
    { name: 'Precious Plastic wins €300,000', url: oa + 'won-300-000-euro-and-bought-something-incredible', what: 'Project lead', info: '€300,000 award for the project.', place: 'France', img: '/images/shipped/prize-hd.webp' },
    { name: 'Precious Plastic pilot, Patagonia', url: oa + 'precious-plastic-pilot-2-patagonia-f0-9f-87-a8-f0-9f-87-b1', what: 'Strategy · PM', info: 'Second pilot recycling workspace.', place: 'Chile', img: '/images/shipped/patagonia-hd.webp' },
    { name: 'Fablab Berlin', what: 'UX/UI · Webflow', info: 'Website for an open workshop and maker space.', place: 'Germany', img: '/images/shipped/fablab-hd.webp' },
  ]],
  ['2017', [
    { name: 'Precious Plastic pilot, Kenya (2)', url: yt + '4aPR45Dju-w', what: 'Strategy · Filmmaking · PM', info: 'The film of the first pilot: a chicken shed turned recycling workspace, with UN-Habitat.', place: 'Kenya', img: '/images/shipped/kenya-2-hd.webp' },
    { name: 'Precious Plastic V3', url: oa + 'precious-plastic-3', what: 'Strategy · UX/UI · Webflow · PM', info: 'A year of work with people from around the world, launched online.', place: 'Netherlands', img: '/images/shipped/v3-hd.webp' },
    { name: 'Making Plastic Precious installation', url: oa + 'making-plastic-precious', what: 'Design · Curation', info: 'Two shop windows at de Bijenkorf, for Room on the Roof.', place: 'Netherlands', img: '/images/shipped/making-hd.webp' },
    { name: 'Dutch Design Week 2017', url: oa + 'v3-exhibition-sharing-a-ton-of-possibilities-for-plastic-recycling', what: 'Design · Curation', info: 'The V3 experiments, objects and techniques in one exhibition.', place: 'Netherlands', img: '/images/shipped/ddw-2017-hd.webp' },
    { name: 'Precious Plastic pilot, Kenya (1)', url: oa + 'behind-the-scenes-of-the-first-precious-plastic-pilot', what: 'PM', info: 'Setting up the first pilot workspace, with UN-Habitat.', place: 'Kenya', img: '/images/shipped/kenya-1-hd.webp' },
    { name: 'Precious Plastic consultancy, NYU', what: 'Consultancy', info: 'Precious Plastic consultancy for NYU Abu Dhabi.', place: 'Emirates', img: '/images/shipped/nyu.webp' },
    { name: 'Precious Plastic banana campaign', url: yt + '-TWO9gSM30Y', what: 'Concept', info: '200 people applied and €20k was raised to fund V3.', place: 'Netherlands', img: '/images/shipped/banana-hd.webp' },
  ]],
  ['2016', [
    { name: 'SPACE10', url: 'https://space10.com/', what: 'Research', info: 'IKEA’s research and design lab.', place: 'Denmark', img: '/images/shipped/space10-hd.webp' },
    { name: 'Made @ EU, Precious Plastic', url: 'https://madeat.eu/mattia-bernini', what: 'Research · Design', info: 'Residency to develop the Precious Plastic extrusion machine.', place: 'France', img: '/images/shipped/made-hd.webp' },
    { name: 'Made Again Challenge with SPACE10', url: 'https://space10.com/projects/made-again', what: 'Design · Concept', info: 'Design challenge, together with SPACE10.', place: 'Spain', img: '/images/shipped/made-again.webp' },
    { name: '1000 days without flying', url: 'https://web.archive.org/web/20190718064541/https://www.thearthunters.com/one-year-without-flying/', what: 'Sustainability', info: 'Travelling around Europe without taking a plane.', place: 'Europe' },
    { name: 'Precious Plastic at OSCEdays', url: 'https://oscedays.org/', what: 'Exhibition', info: 'Exhibition at the Open Source Circular Economy Days.', place: 'Germany', img: '/images/shipped/osce-hd.webp' },
    { name: 'Precious Plastic at Fab City', url: 'https://fab.city/', what: 'Exhibition', info: 'Exhibition at Fab City.', place: 'Netherlands', img: '/images/shipped/fabcity-hd.webp' },
    { name: 'Precious Plastic at OuiShare', url: 'https://www.ouishare.net/', what: 'Exhibition', info: 'Exhibition at OuiShare, on the collaborative economy.', place: 'France', img: '/images/shipped/ouishare-hd.webp' },
    { name: 'Precious Plastic at re:publica', url: 'https://re-publica.com/en', what: 'Exhibition', info: 'Exhibition at the conference on digital society.', place: 'Germany', img: '/images/shipped/republica-hd.webp' },
    { name: 'Dandy Diner', what: 'Identity · UX/UI · Webflow', info: 'Identity and website for a vegan diner.', place: 'Germany', img: '/images/shipped/dandy-tattoo.webp' },
    { name: 'Precious Plastic V2', url: 'https://preciousplastic.com/', what: 'Strategy · Identity · UX/UI', info: 'New machines, logo and website.', place: 'Germany', img: '/images/shipped/v2-hd.webp' },
    { name: 'Captn Crop', url: 'https://captn-crop.com/', what: 'UX/UI · Webflow', info: 'Website for a hatmaking studio.', place: 'Germany', img: '/images/shipped/captn-crop.webp' },
    { name: 'Dandy Diary', what: 'UX/UI · Mobile', info: 'Fashion blog.', place: 'Germany' },
  ]],
  ['2015', [
    { name: 'Anekdot', url: 'https://anekdotboutique.com/', what: 'Branding · UX/UI · Webflow', info: 'Lingerie and swimwear handmade from leftover materials.', place: 'Germany', img: '/images/shipped/anekdot-hd.webp' },
  ]],
];
