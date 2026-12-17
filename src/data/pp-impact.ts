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
