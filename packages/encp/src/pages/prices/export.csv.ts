import { getCollection } from "astro:content";
import { pricePerMg, type PriceFile } from "@wikisites/shared";
import type { APIRoute } from "astro";

// CSV export of every observed price point — the raw dataset behind the
// per-compound rankings. Researchers get the tabular truth without writing
// a parser; the observations grow as the crawler re-syncs. Prerendered at
// build from the content collections: single source, no drift.
export const prerender = true;

export const GET: APIRoute = async () => {
  const files = (await getCollection("prices")) as { data: PriceFile }[];
  const points = files.flatMap((f) => f.data.points);

  const esc = (v: string | number | boolean | null) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows: string[][] = [
    [
      "provider",
      "peptide_slug",
      "peptide_name",
      "form",
      "size_mg",
      "price",
      "currency",
      "price_per_mg",
      "in_stock",
      "fetched_at",
      "source_url",
    ],
  ];
  for (const p of points) {
    rows.push([
      p.providerSlug,
      p.peptideSlug,
      p.peptideName,
      p.form,
      String(p.sizeMg),
      p.price.toFixed(2),
      p.currency,
      pricePerMg(p).toFixed(2),
      p.inStock === null ? "unknown" : p.inStock ? "yes" : "no",
      p.fetchedAt.toISOString().slice(0, 10),
      p.url,
    ]);
  }
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");

  return new Response(csv + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
};
