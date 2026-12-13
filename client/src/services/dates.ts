export const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
export const lastDays = (n: number) => Array.from({ length: n }, (_, i) => daysAgo(n - 1 - i));
export const weekday = (d: string) => new Date(d + 'T00:00').toLocaleDateString(undefined, { weekday: 'short' });
export const shortDate = (d: string) => new Date(d + 'T00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
