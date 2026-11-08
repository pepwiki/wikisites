/**
 * Vendor product-page price extraction. Pure functions over HTML strings so
 * they are unit-testable without network. Strategy order:
 *  1. JSON-LD `Product` / `Offer` / `ItemList` blocks (most reliable, and
 *     vendors already ship them for SEO).
 *  2. Common microdata/meta fallbacks (itemprop=price, og:price:amount).
 * Every candidate keeps a `confidence` label; the crawler writes only
 * `high` (JSON-LD) candidates by default.
 */

export interface PriceCandidate {
  name: string;
  price: number | null;
  currency: string | null;
  sizeMg: number | null;
  inStock: boolean | null;
  url: string;
  confidence: "high" | "low";
}

/** Pull all JSON-LD script bodies. */
function jsonLdBlocks(html: string): unknown[] {
  const out: unknown[] = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    try {
      out.push(JSON.parse(m[1]!.trim()));
    } catch {
      // malformed JSON-LD is common; skip block
    }
  }
  return out;
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : v == null ? [] : [v];
}

/** `bpc-157-10mg` / "BPC-157 10mg" / "10 mg" → { slug, sizeMg } */
export function derivePeptide(url: string, name: string): { slug: string; sizeMg: number | null } {
  const haystack = `${url} ${name}`.toLowerCase();
  const m = haystack.match(/([a-z0-9]+(?:-[a-z0-9]+)?)-(\d+(?:\.\d+)?)mg/);
  if (m) return { slug: m[1]!, sizeMg: Number(m[2]) };
  const slugFromUrl = url.split("?")[0]!.split("#")[0]!.split("/").filter(Boolean).pop() ?? "";
  return { slug: slugFromUrl.replace(/\.html?$/, ""), sizeMg: null };
}

function offerToCandidate(
  offer: Record<string, unknown>,
  url: string,
  name: string,
): PriceCandidate {
  const priceRaw = offer.price ?? offer.lowPrice ?? offer.highPrice;
  const price = typeof priceRaw === "string" ? Number(priceRaw) : (priceRaw as number | null);
  const avail = String(offer.availability ?? "").includes("InStock");
  const { slug, sizeMg } = derivePeptide(url, String(offer.name ?? name));
  return {
    name: String(offer.name ?? name),
    price: Number.isFinite(price) ? (price as number) : null,
    currency: (offer.priceCurrency as string) ?? null,
    sizeMg,
    inStock: offer.availability != null ? avail : null,
    url,
    confidence: "high",
    ...({ slug } as object),
  };
}

/** Strip the helper `slug` key before schema validation. */
export function toPriceCandidate(c: PriceCandidate & { slug?: string }): PriceCandidate {
  const { slug: _slug, ...rest } = c;
  return rest;
}

export { derivePeptide as derivePeptideFrom };

export function extractPricesFromHtml(html: string, url: string): PriceCandidate[] {
  const out: PriceCandidate[] = [];
  const seen = new Set<string>();

  const push = (c: PriceCandidate) => {
    const key = `${c.name}|${c.price}|${c.currency}|${c.sizeMg}`;
    if (c.price == null || seen.has(key)) return;
    seen.add(key);
    out.push(c);
  };

  // WooCommerce variable products: per-variation data embedded as JSON.
  for (const m of html.matchAll(/data-product_variations="([^"]+)"/g)) {
    try {
      const variations = JSON.parse(
        m[1]!
          .replace(/&quot;/g, '"')
          .replace(/&#039;/g, "'")
          .replace(/&amp;/g, "&"),
      ) as Record<string, unknown>[];
      for (const v of variations) {
        const price = Number(v.display_price);
        if (!Number.isFinite(price)) continue;
        const attrs = JSON.stringify(v.attributes ?? {}).toLowerCase();
        const sizeMatch =
          attrs.match(/(\d+(?:\.\d+)?)\s*-?\s*mg/i) ??
          attrs.match(/(?:size|weight)[^":]*":\s*"(\d+(?:\.\d+)?)/i);
        const base = derivePeptide(url, String(v.variation_description ?? ""));
        const vname = String(v.variation_description ?? "").trim() || base.slug.toUpperCase();
        push({
          name: vname,
          price,
          currency: null,
          sizeMg: sizeMatch ? Number(sizeMatch[1]) : null,
          inStock: v.is_purchasable === true,
          url,
          confidence: "high",
          ...({ slug: base.slug } as object),
        });
      }
    } catch {
      // malformed variation payload; JSON-LD pass may still succeed
    }
  }

  for (const block of jsonLdBlocks(html)) {
    for (const node of asArray(block)) {
      const n = node as Record<string, unknown>;
      const type = n["@type"];
      if (type === "Product" || (Array.isArray(type) && type.includes("Product"))) {
        const name = String(n.name ?? "");
        for (const offer of asArray(n.offers)) {
          const o = offer as Record<string, unknown>;
          if (o["@type"] === "AggregateOffer") {
            for (const inner of asArray(o.offers)) {
              push(offerToCandidate(inner as Record<string, unknown>, url, name));
            }
          } else {
            push(offerToCandidate(o, url, name));
          }
        }
      } else if (type === "Product" || type === "Offer") {
        push(offerToCandidate(n, url, String(n.name ?? "")));
      } else if (type === "ItemList") {
        for (const item of asArray(n.itemListElement)) {
          const it = item as Record<string, unknown>;
          const inner = (it.item ?? it) as Record<string, unknown>;
          if (inner.offers || inner.price != null) {
            push(offerToCandidate(inner, String(inner.url ?? url), String(inner.name ?? "")));
          }
        }
      }
    }
  }

  // Low-confidence fallbacks: microdata + Open Graph meta.
  if (out.length === 0) {
    const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? "";
    const priceMeta =
      html.match(/itemprop=["']price["'][^>]*content=["']([\d.]+)["']/i) ??
      html.match(/property=["']og:price:amount["'][^>]*content=["']([\d.]+)["']/i) ??
      html.match(/content=["']([\d.]+)["'][^>]*itemprop=["']price["']/i);
    const curMeta = html.match(
      /(?:priceCurrency|og:price:currency)["']?[^>]*content=["']([A-Z]{3})["']/i,
    );
    if (priceMeta) {
      const { slug, sizeMg } = derivePeptide(url, title);
      push({
        name: title,
        price: Number(priceMeta[1]),
        currency: curMeta?.[1] ?? null,
        sizeMg,
        inStock: null,
        url,
        confidence: "low",
        ...({ slug } as object),
      });
    }
  }

  return out.map(toPriceCandidate);
}
