import { describe, it, expect } from "vitest";
import { providerSummaries, searchArticles, loadProvider, listProviderFiles } from "../data.js";
import { ProviderSchema } from "@wikisites/shared";

describe("data providers", () => {
  it("finds the seeded provider files", () => {
    const files = listProviderFiles();
    expect(files.length).toBeGreaterThanOrEqual(7);
  });

  it("every provider file validates against ProviderSchema", () => {
    for (const file of listProviderFiles()) {
      const data = loadProvider(file);
      const parsed = ProviderSchema.safeParse(data);
      expect(parsed.success, `${file} must parse`).toBe(true);
    }
  });

  it("unverified providers carry no grade (evidence honesty)", () => {
    for (const p of providerSummaries()) {
      if (p.verificationStatus === "unverified") {
        expect(p.grade).toBeNull();
        expect(p.score).toBeNull();
      }
    }
  });

  it("summaries include expected fields", () => {
    const summaries = providerSummaries();
    const aminoClub = summaries.find((s) => s.slug === "amino-club");
    expect(aminoClub).toBeDefined();
    expect(aminoClub!.lastReviewed).toBeTruthy();
    expect(aminoClub!.verificationStatus).toBe("unverified");
  });
});

describe("article search", () => {
  it("finds articles by title fragment", () => {
    const hits = searchArticles("oxytocin", 5);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]!.url).toContain("encyclopeptide.com/articles/");
  });

  it("returns empty for gibberish", () => {
    expect(searchArticles("zzqqxx", 5)).toEqual([]);
  });
});
