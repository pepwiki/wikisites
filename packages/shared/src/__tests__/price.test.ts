import { describe, it, expect } from "vitest";
import {
  PricePointSchema,
  PriceFileSchema,
  pricePerMg,
  priceSpread,
  groupBySize,
  observationDates,
  type PricePoint,
} from "../schemas/price";

const base = {
  providerSlug: "origin-labs",
  peptideSlug: "bpc-157",
  peptideName: "BPC-157",
  sizeMg: 5,
  price: 12.5,
  currency: "USD",
  url: "https://example.com/bpc-157-5mg",
  fetchedAt: "2026-11-07",
  source: "manual",
} as const;

describe("PricePointSchema", () => {
  it("accepts a minimal point with defaults", () => {
    const p = PricePointSchema.parse(base);
    expect(p.form).toBe("vial");
    expect(p.inStock).toBeNull();
    expect(p.shippingNote).toBe("");
  });

  it("derives price per mg", () => {
    expect(pricePerMg(PricePointSchema.parse(base))).toBe(2.5);
  });

  it("rejects non-kebab-case peptide slug and bad url", () => {
    expect(() => PricePointSchema.parse({ ...base, peptideSlug: "BPC 157" })).toThrow();
    expect(() => PricePointSchema.parse({ ...base, url: "not-a-url" })).toThrow();
  });

  it("rejects zero/negative size", () => {
    expect(() => PricePointSchema.parse({ ...base, sizeMg: 0 })).toThrow();
  });
});

describe("PriceFileSchema", () => {
  it("requires at least one point", () => {
    expect(() =>
      PriceFileSchema.parse({
        providerSlug: "x",
        method: "manual",
        fetchedAt: "2026-11-07",
        points: [],
      }),
    ).toThrow();
  });
});

const mk = (over: Partial<PricePoint>): PricePoint => PricePointSchema.parse({ ...base, ...over });

describe("priceSpread", () => {
  const pts = [
    mk({ providerSlug: "a", price: 10 }), // 2.00/mg
    mk({ providerSlug: "b", price: 15 }), // 3.00/mg
    mk({ providerSlug: "c", price: 20 }), // 4.00/mg
    mk({ providerSlug: "d", price: 25, currency: "GBP" }), // excluded
  ];

  it("computes lowest/median/highest per currency", () => {
    const s = priceSpread(pts, "USD")!;
    expect(s.count).toBe(3);
    expect(s.lowest.perMg).toBe(2);
    expect(s.median).toBe(3);
    expect(s.highest.perMg).toBe(4);
  });

  it("returns null when currency absent", () => {
    expect(priceSpread(pts, "EUR")).toBeNull();
  });
});

describe("groupBySize", () => {
  it("never mixes size tiers in one ranking", () => {
    const map = groupBySize([
      mk({ providerSlug: "a", sizeMg: 5, price: 10 }),
      mk({ providerSlug: "b", sizeMg: 60, price: 60 }),
      mk({ providerSlug: "c", sizeMg: 5, price: 12.5 }),
    ]);
    expect(map.get(5)!.map((p) => p.providerSlug)).toEqual(["a", "c"]);
    expect(map.get(60)!.length).toBe(1);
  });
});

describe("observationDates", () => {
  it("returns distinct ISO dates, newest first", () => {
    expect(
      observationDates([
        mk({ fetchedAt: "2026-11-05" }),
        mk({ fetchedAt: "2026-11-07" }),
        mk({ fetchedAt: "2026-11-07" }),
      ]),
    ).toEqual(["2026-11-07", "2026-11-05"]);
  });
});
