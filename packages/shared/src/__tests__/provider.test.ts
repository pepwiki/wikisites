import { describe, it, expect } from "vitest";
import {
  ProviderSchema,
  rubricScore,
  gradeFromScore,
  type ProviderRubric,
} from "../schemas/provider";

const validProvider = {
  name: "Example Research Co",
  slug: "example-research-co",
  url: "https://example.com",
  country: "United States",
  lastReviewed: "2026-11-06",
  affiliate: { participates: false, disclosure: "" },
};

describe("ProviderSchema", () => {
  it("accepts a minimal provider with defaults", () => {
    const p = ProviderSchema.parse(validProvider);
    expect(p.verification.status).toBe("unverified");
    expect(p.verification.grade).toBeNull();
    expect(p.researchOnly).toBe(true);
    expect(p.claims).toEqual([]);
  });

  it("rejects a non-kebab-case slug", () => {
    expect(() => ProviderSchema.parse({ ...validProvider, slug: "Example Co" })).toThrow();
  });

  it("rejects a non-URL site", () => {
    expect(() => ProviderSchema.parse({ ...validProvider, url: "not-a-url" })).toThrow();
  });

  it("rejects invalid refund policy", () => {
    expect(() =>
      ProviderSchema.parse({
        ...validProvider,
        policies: { refund: "money-double-back", notes: "" },
      }),
    ).toThrow();
  });
});

describe("rubricScore", () => {
  const base: ProviderRubric = {
    coaVerification: 0,
    lotTraceability: 0,
    libraryCoverage: 0,
    refundPolicy: 0,
    claimsHonesty: 0,
    independentReviews: 0,
    testingBreadthBonus: 0,
    penalties: 0,
  };

  it("sums parts", () => {
    expect(rubricScore({ ...base, coaVerification: 3, refundPolicy: 1 })).toBe(4);
  });

  it("allows half-point bonuses", () => {
    expect(rubricScore({ ...base, testingBreadthBonus: 0.5 })).toBe(0.5);
    expect(rubricScore({ ...base, testingBreadthBonus: 1.5 })).toBe(1.5);
  });

  it("floors at zero with penalties", () => {
    expect(rubricScore({ ...base, penalties: -4, independentReviews: 1 })).toBe(0);
  });
});

describe("gradeFromScore", () => {
  it("maps bands correctly", () => {
    expect(gradeFromScore(10)).toBe("A");
    expect(gradeFromScore(8)).toBe("A");
    expect(gradeFromScore(7.5)).toBe("B");
    expect(gradeFromScore(6)).toBe("B");
    expect(gradeFromScore(5)).toBe("C");
    expect(gradeFromScore(3)).toBe("D");
    expect(gradeFromScore(1)).toBe("F");
    expect(gradeFromScore(0)).toBe("F");
  });

  it("returns null without a score (unverified)", () => {
    expect(gradeFromScore(null)).toBeNull();
  });
});
