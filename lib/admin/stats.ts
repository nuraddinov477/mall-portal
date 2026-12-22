// The report on the anonymous counters (F31-F33). Pure functions; the page reads the rows.
import type { Metric } from "@/lib/track";

export const PERIODS = ["day", "week", "month"] as const;
export type Period = (typeof PERIODS)[number];
export type StatRow = { metric: Metric; key: string; hits: number };

const DAYS: Record<Period, number> = { day: 1, week: 7, month: 30 };

export function parsePeriod(value: unknown): Period {
  return PERIODS.find((p) => p === value) ?? "day";
}

// First day of the report, today included: today, the last 7 days or the last 30 days.
export function periodStart(period: Period, today: string): string {
  return new Date(Date.parse(`${today}T00:00:00Z`) - (DAYS[period] - 1) * 86400000).toISOString().slice(0, 10);
}

export type Summary = {
  totals: Record<Metric, number>;
  // Hits per key over the whole period, biggest first.
  byKey: Record<Metric, { key: string; hits: number }[]>;
};

export function summarize(rows: StatRow[]): Summary {
  const metrics: Metric[] = ["visit", "qr", "search", "shop", "contact", "promotion"];
  const totals = {} as Summary["totals"];
  const byKey = {} as Summary["byKey"];
  for (const metric of metrics) {
    const sums = new Map<string, number>();
    for (const row of rows) if (row.metric === metric) sums.set(row.key, (sums.get(row.key) ?? 0) + row.hits);
    byKey[metric] = [...sums].map(([key, hits]) => ({ key, hits })).sort((a, b) => b.hits - a.hits || a.key.localeCompare(b.key));
    totals[metric] = byKey[metric].reduce((sum, item) => sum + item.hits, 0);
  }
  return { totals, byKey };
}
