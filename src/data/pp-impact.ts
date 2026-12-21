// Precious Plastic then / now. Same rows on both sides so the change reads line by line.
// 2015 = when Mattia joined (V1 → V2 work); 2024 = when he left (2023 impact report, latest data).
export type Row = { label: string; a: number; b: number; pre?: string; suf?: string; dec?: number; note?: string; plus?: boolean };
export const PP_THEN_NOW: Row[] = [
  { label: 'Organisations recycling', a: 3, b: 1200, plus: true, note: '2015: three people had replicated the V1 machines' },
  { label: 'Countries', a: 1, b: 120, plus: true },
  { label: 'Team building it', a: 3, b: 112, note: '3 in-house on V2 → 112 people on V4' },
  { label: 'Biggest raise', a: 10, b: 470, pre: '€', suf: 'k' },
  { label: 'Plastic recycled a year', a: 0, b: 1.4, dec: 1, suf: 'M kg' },
  { label: 'Revenue for micro recyclers', a: 0, b: 3.7, dec: 1, pre: '$', suf: 'M' },
  { label: 'People employed', a: 0, b: 530 },
  { label: 'Machines built', a: 3, b: 1175, note: '2024 side: built in 2023 alone' },
];
export const fmt = (r: Row, v: number, end = false) => `${v === 0 ? '' : r.pre ?? ''}${v.toLocaleString('en-US', { minimumFractionDigits: v === 0 ? 0 : r.dec ?? 0, maximumFractionDigits: r.dec ?? 0 })}${v === 0 ? '' : r.suf ?? ''}${end && r.plus ? '+' : ''}`;

// Three points per row: 2015 (joined), 2019 (2020 Global Impact Survey, which reflects PP up to 2019), 2024 (left; 2023 impact report).
// null = no published figure for that year. `s` = value used for bar height when units differ (revenue: USD → EUR at ~0.92).
export type Row3 = { label: string; v: (number | null)[]; t: string[]; s?: (number | null)[]; src: string[] };
export const YEARS = ['2015', '2017', '2019', '2024'];
export const YEAR_LBL = ['When I joined', 'Version 3', 'Version 4', 'When I left'];
export const PP_3: Row3[] = [
  { label: 'Team', v: [3, 12, 112, 8], t: ['3', '12', '112', '8'], src: ['V2 in-house team', 'Version 3 team', 'people on Version 4', 'core team when I left'] },
  { label: 'Raised (€)', v: [10, 20, 300, 470], t: ['10k', '20k', '300k', '470k'], src: ['award that funded V2', 'banana crowdfunding campaign (Feb 2017)', 'Famae award (May 2018)', 'raised in 2023'] },
  { label: 'Plastic recycled (kg / year)', v: [0.00005, null, 0.54, 8.4], t: ['50', 'n/a', '540k', '~8.4M'], src: ['first experiments', 'no published figure', '2020 Global Impact Survey', 'estimate, whole community (2023)'] },
  { label: 'Ecosystem revenue (€ / year)', v: [0, null, 2, 20], t: ['0', 'n/a', '2M', '~20M'], src: ['no workspaces yet', 'no published figure', '2020 Global Impact Survey, per year', 'estimate, whole community (2023): ~$22M ≈ €20M at 2023 rates'] },
  { label: 'Organisations recycling', v: [3, null, 350, 1200], t: ['3', 'n/a', '350', '1,200+'], src: ['V1 replicated by 3 people (2014)', 'no published figure', '350 registered workspaces (MIT Solve entry, early 2020)', 'registered on the community map'] },
  { label: 'Countries', v: [3, null, 102, 120], t: ['3', 'n/a', '102', '120+'], src: ['Mattia', 'no published figure', '2020 Global Impact Survey', 'community map'] },
  { label: 'People employed', v: [0, null, 500, 3150], t: ['0', 'n/a', '500', '~3,150'], src: ['no workspaces yet', 'no published figure', 'about one paid person per workspace', 'estimate, whole community (2023)'] },
  { label: 'Machines built', v: [3, null, 750, 7000], t: ['3', 'n/a', '~750', '~7,000'], src: ['3 V1 replicas', 'no published figure', 'est.: a few thousand people recycling ÷ 5 per workspace × ~1.9 machines each', 'estimate, built in 2023 (whole community)'] },
];
