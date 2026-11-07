import { describe, it, expect } from "vitest";
import { extractPricesFromHtml, derivePeptide } from "../scraper/extract";

const jsonLdPage = (offer: string) => `<!doctype html><html><head>
<title>BPC-157 10mg — Example Vendor</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"BPC-157 10mg","offers":${offer}}</script>
</head><body></body></html>`;

describe("extractPricesFromHtml", () => {
  it("parses a JSON-LD Product offer (high confidence)", () => {
    const html = jsonLdPage(
      `{"@type":"Offer","price":"24.99","priceCurrency":"GBP","availability":"https://schema.org/InStock"}`,
    );
    const got = extractPricesFromHtml(html, "https://vendor.example/bpc-157-10mg");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({
      price: 24.99,
      currency: "GBP",
      inStock: true,
      confidence: "high",
    });
    expect(got[0]!.name).toContain("BPC-157");
  });

  it("parses AggregateOffer inner offers", () => {
    const html = jsonLdPage(
      `{"@type":"AggregateOffer","lowPrice":"19.99","priceCurrency":"USD","offers":[{"@type":"Offer","price":"19.99","priceCurrency":"USD"},{"@type":"Offer","price":"34.99","priceCurrency":"USD"}]}`,
    );
    const got = extractPricesFromHtml(html, "https://vendor.example/bpc-157-5mg");
    expect(got.map((g) => g.price).sort()).toEqual([19.99, 34.99]);
  });

  it("falls back to itemprop price with low confidence", () => {
    const html = `<html><head><title>Semaglutide 5mg</title>
      <meta property="og:price:amount" content="89.00">
      <meta property="og:price:currency" content="GBP"></head>
      <body><span itemprop="price" content="89.00">£89</span></body></html>`;
    const got = extractPricesFromHtml(html, "https://vendor.example/semaglutide-5mg");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ price: 89, currency: "GBP", confidence: "low" });
  });

  it("returns empty for pages without extractable prices", () => {
    expect(
      extractPricesFromHtml("<html><body>closed</body></html>", "https://x.example/a"),
    ).toEqual([]);
  });
});

describe("derivePeptide", () => {
  it("reads slug + size from URL", () => {
    expect(derivePeptide("https://v.example/products/bpc-157-10mg", "x")).toEqual({
      slug: "bpc-157",
      sizeMg: 10,
    });
  });

  it("reads fractional sizes", () => {
    expect(derivePeptide("https://v.example/p/tb-500-2.5mg", "TB-500 2.5mg").sizeMg).toBe(2.5);
  });
});
