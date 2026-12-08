export const DAY = 86_400_000;

export interface DateRange { from: number; to: number }

/** Preset range ending now. */
export const presetRange = (days: number): DateRange => ({ from: Date.now() - days * DAY, to: Date.now() });

/** Custom range from YYYY-MM-DD inputs, inclusive of the whole end day. */
export function customRange(from: string, to: string): DateRange | null {
  if (!from || !to) return null;
  const f = new Date(`${from}T00:00:00`).getTime();
  const t = new Date(`${to}T23:59:59.999`).getTime();
  if (Number.isNaN(f) || Number.isNaN(t) || f > t) return null;
  return { from: f, to: t };
}

export const inRange = (iso: string | null | undefined, r: DateRange) => {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= r.from && t <= r.to;
};

/** Days needed for reader stats to cover the range start. */
export const daysSince = (r: DateRange) => Math.max(1, Math.ceil((Date.now() - r.from) / DAY));
