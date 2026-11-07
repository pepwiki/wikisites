import { z } from "zod";

/**
 * Listing-level price observation. Evidence-honesty rules:
 *  - Every point carries `fetchedAt` and `source`; nothing pretends to be
 *    real-time. Pages must render the observation date next to each price.
 *  - `pricePerMg` is derived (price / sizeMg), never hand-written.
 *  - No point exists without a source URL where the price was observed.
 */

export const CurrencySchema = z.enum(["GBP", "USD", "EUR"]);
export type Currency = z.infer<typeof CurrencySchema>;

export const PriceSourceSchema = z.enum(["crawler", "manual", "vendor-feed"]);
export type PriceSource = z.infer<typeof PriceSourceSchema>;

export const PricePointSchema = z.object({
  providerSlug: z.string().min(1),
  peptideSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "kebab-case peptide slug"),
  peptideName: z.string().min(1),
  /** Physical form as sold. */
  form: z.enum(["vial", "capsule", "nasal", "cream", "liquid"]).default("vial"),
  /** Net content in mg of peptide per unit sold. */
  sizeMg: z.number().positive(),
  /** Observed unit price in `currency`. */
  price: z.number().nonnegative(),
  currency: CurrencySchema,
  inStock: z.boolean().nullable().default(null),
  /** Product page where the price was observed. */
  url: z.string().url(),
  fetchedAt: z.coerce.date(),
  source: PriceSourceSchema,
  /** e.g. "free UK delivery over £50" */
  shippingNote: z.string().default(""),
});
export type PricePoint = z.infer<typeof PricePointSchema>;

/** One provider's harvested price file: content/prices/{providerSlug}.json */
export const PriceFileSchema = z.object({
  providerSlug: z.string().min(1),
  method: PriceSourceSchema,
  fetchedAt: z.coerce.date(),
  notes: z.string().default(""),
  points: z.array(PricePointSchema).min(1),
});
export type PriceFile = z.infer<typeof PriceFileSchema>;

/** Derived £/mg (or $/mg). Pure. */
export function pricePerMg(p: PricePoint): number {
  return p.price / p.sizeMg;
}

/** Lowest / median / highest per-mg across points of one currency. */
export function priceSpread(points: PricePoint[], currency: Currency) {
  const rows = points
    .filter((p) => p.currency === currency)
    .map((p) => ({ point: p, perMg: pricePerMg(p) }))
    .sort((a, b) => a.perMg - b.perMg);
  if (rows.length === 0) return null;
  const mid = Math.floor(rows.length / 2);
  const median =
    rows.length % 2 === 0 ? (rows[mid - 1]!.perMg + rows[mid]!.perMg) / 2 : rows[mid]!.perMg;
  return {
    currency,
    count: rows.length,
    lowest: rows[0]!,
    median,
    highest: rows[rows.length - 1]!,
  };
}

export type Spread = NonNullable<ReturnType<typeof priceSpread>>;

/**
 * Vial-size honesty: per-mg prices only compare within the same size tier.
 * Returns points grouped by sizeMg so pages never mix a 5mg and a 60mg vial
 * in one "cheapest" ranking.
 */
export function groupBySize(points: PricePoint[]): Map<number, PricePoint[]> {
  const map = new Map<number, PricePoint[]>();
  for (const p of points) {
    const list = map.get(p.sizeMg) ?? [];
    list.push(p);
    map.set(p.sizeMg, list);
  }
  for (const list of map.values()) {
    list.sort(
      (a, b) => pricePerMg(a) - pricePerMg(b) || a.fetchedAt.valueOf() - b.fetchedAt.valueOf(),
    );
  }
  return map;
}

/** Distinct observation dates present, newest first (page freshness line). */
export function observationDates(points: PricePoint[]): string[] {
  return [...new Set(points.map((p) => p.fetchedAt.toISOString().slice(0, 10)))].sort().reverse();
}
