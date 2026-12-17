// Precious Plastic then / now. Same rows on both sides so the change reads line by line.
// 2015 = when Mattia joined (V1 → V2 work); 2024 = when he left (2023 impact report, latest data).
export type Row = { label: string; a: number; b: number; pre?: string; suf?: string; dec?: number; note?: string; plus?: boolean };
export const PP_THEN_NOW: Row[] = [
  { label: 'Organisations recycling', a: 3, b: 1200, plus: true, note: '2015: three people had replicated the V1 machines' },
  { label: 'Countries', a: 1, b: 120, plus: true },
  { label: 'Team building it', a: 3, b: 112, note: '3 in-house on V2 → 112 people on V4' },
  { label: 'Biggest raise', a: 10, b: 470, pre: '€', suf: 'k' },
  { label: 'Plastic recycled, total', v: [0.00005, 1, 16.8], t: ['50 kg', '~1M kg', '~17M kg'], src: ['first experiments', 'est. total 2016–2019: slow growth to 540k kg a year (2020 survey)', 'est. total to 2023: yearly volume roughly doubling after V4, to ~8.4M kg in 2023'] },
  { label: 'Revenue for micro recyclers', a: 0, b: 3.7, dec: 1, pre: '$', suf: 'M' },
  { label: 'People employed', a: 0, b: 530 },
  { label: 'Machines built', a: 3, b: 1175, note: '2024 side: built in 2023 alone' },
];
export const fmt = (r: Row, v: number, end = false) => `${v === 0 ? '' : r.pre ?? ''}${v.toLocaleString('en-US', { minimumFractionDigits: v === 0 ? 0 : r.dec ?? 0, maximumFractionDigits: r.dec ?? 0 })}${v === 0 ? '' : r.suf ?? ''}${end && r.plus ? '+' : ''}`;

// Three points per row: 2015 (joined), 2019 (2020 Global Impact Survey, which reflects PP up to 2019), 2024 (left; 2023 impact report).
// null = no published figure for that year. `s` = value used for bar height when units differ (revenue: USD → EUR at ~0.92).
export type Row3 = { label: string; v: (number | null)[]; t: string[]; s?: (number | null)[]; src: string[] };
export const YEARS = ['2015', '2019', '2024'];
export const PP_3: Row3[] = [
  { label: 'Team', v: [3, 112, 8], t: ['3', '112', '8'], src: ['V2 in-house team', 'people on Version 4', 'core team when I left'] },
  { label: 'Raised', v: [10, 300, 470], t: ['€10k', '€300k', '€470k'], src: ['award that funded V2', 'Famae award (May 2018)', 'raised in 2023'] },
  { label: 'Plastic recycled a year', v: [0.00005, 0.54, 8.4], t: ['50 kg', '540k kg', '~8.4M kg'], src: ['first experiments', '2020 Global Impact Survey', 'estimate, whole community (2023)'] },
  { label: 'Ecosystem revenue', v: [0, 2, 22], s: [0, 2, 20.2], t: ['0', '€2M', '~$22M'], src: ['no workspaces yet', '2020 Global Impact Survey, per year', 'estimate, whole community (2023)'] },
  { label: 'Organisations recycling', v: [3, 350, 1200], t: ['3', '350', '1,200+'], src: ['V1 replicated by 3 people (2014)', '350 registered workspaces (MIT Solve entry, early 2020)', 'registered on the community map'] },
  { label: 'Countries', v: [3, 102, 120], t: ['3', '102', '120+'], src: ['Mattia', '2020 Global Impact Survey', 'community map'] },
  { label: 'People employed', v: [0, 500, 3150], t: ['0', '500', '~3,150'], src: ['no workspaces yet', 'about one paid person per workspace', 'estimate, whole community (2023)'] },
  { label: 'Machines built', v: [3, 650, 7000], t: ['3', '650+', '~7,000/yr'], src: ['3 V1 replicas', 'in workspaces by 2019 (floor, from the 2020 survey)', 'estimate, built in 2023 alone'] },
];
