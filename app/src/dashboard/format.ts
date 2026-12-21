const n = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2 });
export const num = (v: number) => n.format(v);
export const kes = (v: number) => `KES ${n.format(v)}`;
