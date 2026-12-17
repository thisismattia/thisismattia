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
export const YEARS = ['2015', '2019', '2024'];
export const PP_3: Row3[] = [
  { label: 'Organisations recycling', v: [3, 350, 1200], t: ['3', '350', '1,200+'], src: ['V1 replicated by 3 people', '350 registered workspaces (MIT Solve entry)', 'registered on the community map'] },
  { label: 'Countries', v: [1, 102, 120], t: ['1', '102', '120+'], src: ['placeholder: check', '2020 Global Impact Survey', 'community map'] },
  { label: 'Team building it', v: [3, 112, null], t: ['3', '112', '—'], src: ['V2 in-house team', 'people on Version 4', 'no figure yet'] },
  { label: 'Biggest raise', v: [10, 300, 470], t: ['€10k', '€300k', '€470k'], src: ['Stimuleringsfonds, V2', 'Famae award (May 2018)', 'raised in 2023'] },
  { label: 'Plastic recycled a year', v: [0, 0.38, 1.4], t: ['0', '376k kg', '1.4M kg'], src: ['no workspaces yet', '2020 Global Impact Survey', '2023 impact report'] },
  { label: 'Revenue for micro recyclers', v: [0, 2.1, 3.7], s: [0, 2.13, 3.4], t: ['0', '€2.1M', '$3.7M'], src: ['no workspaces yet', '2020 Global Impact Survey, per year', '2023 impact report (≈ €3.4M)'] },
  { label: 'People employed', v: [0, null, 530], t: ['0', '—', '530'], src: ['no workspaces yet', 'not reported', '2023 impact report'] },
  { label: 'Machines built', v: [3, null, 1175], t: ['3', '—', '1,175'], src: ['3 V1 replicas', 'not reported', 'built in 2023 alone'] },
];
