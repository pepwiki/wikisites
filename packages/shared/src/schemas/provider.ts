import { z } from "zod";

/**
 * Provider (research-peptide supplier) evidence schema.
 *
 * Evidence-honesty rules encoded here:
 *  - A provider starts `unverified` with `grade: null`. No grade may exist
 *    without a completed rubric and a `verifiedAt` date.
 *  - Every vendor claim carries a `source` and `asOf` date; unverified claims
 *    are rendered as "vendor-claimed" in the UI.
 *  - Rubric totals are computed, never hand-written: use gradeFromScore().
 */

export const VerificationStatusSchema = z.enum(["unverified", "in-progress", "verified"]);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const GradeSchema = z.enum(["A", "B", "C", "D", "F"]);
export type Grade = z.infer<typeof GradeSchema>;

export const RefundPolicySchema = z.enum([
  "cash",
  "store-credit",
  "reship-only",
  "none",
  "unknown",
]);

/** One source-labeled vendor claim. Never presented as our finding. */
export const ProviderClaimSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  source: z.string().min(1), // e.g. "vendor website", "vendor COA library"
  asOf: z.coerce.date(),
});
export type ProviderClaim = z.infer<typeof ProviderClaimSchema>;

/** Third-party testing capabilities, each null until checked. */
export const ProviderTestingSchema = z.object({
  labs: z.array(z.string()).default([]), // third-party lab names, e.g. "ILS Laboratories"
  coaPortal: z.string().url().optional(), // lab-verifiable portal URL
  msIdentity: z.boolean().nullable().default(null), // mass-spec identity on reports
  endotoxin: z.boolean().nullable().default(null),
  sterility: z.boolean().nullable().default(null),
  heavyMetals: z.boolean().nullable().default(null),
});
export type ProviderTesting = z.infer<typeof ProviderTestingSchema>;

/** COA verification state against issuing-lab records. */
export const ProviderCoaSchema = z.object({
  published: z.number().int().nonnegative().nullable().default(null),
  confirmedAtLab: z.number().int().nonnegative().nullable().default(null),
  notes: z.string().default(""),
});
export type ProviderCoa = z.infer<typeof ProviderCoaSchema>;

/** Normalized price-per-mg against the reference peptide (BPC-157 acetate). */
export const ProviderPricingSchema = z.object({
  referencePeptide: z.string().default("BPC-157"),
  pricePerMg: z.number().nonnegative().nullable().default(null),
  currency: z.string().length(3).default("USD"),
  asOf: z.coerce.date().nullable().default(null),
  source: z.string().default(""),
});
export type ProviderPricing = z.infer<typeof ProviderPricingSchema>;

export const ProviderReviewsSchema = z.object({
  platform: z.string().default("trustpilot"),
  score: z.number().min(0).max(5).nullable().default(null),
  count: z.number().int().nonnegative().nullable().default(null),
  asOf: z.coerce.date().nullable().default(null),
});
export type ProviderReviews = z.infer<typeof ProviderReviewsSchema>;

/**
 * 10-point rubric. Mirrors the strongest public methodology in the niche
 * (lab-confirmed COA verification dominates), plus three differentiators:
 * price-per-mg normalization, encyclopedia cross-links, machine-readable data.
 */
export const ProviderRubricSchema = z.object({
  coaVerification: z.number().min(0).max(3), // 3: >=90% confirmed at lab, 2: 50-89%, 1: sample, 0: none
  lotTraceability: z.number().min(0).max(1),
  libraryCoverage: z.number().min(0).max(1),
  refundPolicy: z.number().min(0).max(1),
  claimsHonesty: z.number().min(0).max(1), // consistent claims + named legal entity
  independentReviews: z.number().min(0).max(1),
  testingBreadthBonus: z.number().min(0).max(1.5).default(0), // +0.5 per: MS identity, endotoxin/sterility, metals
  penalties: z.number().max(0).default(0), // -4 altered COA, -2 wrong product, -2 underfill, -2 removed profile
});
export type ProviderRubric = z.infer<typeof ProviderRubricSchema>;

export const ProviderVerificationSchema = z.object({
  status: VerificationStatusSchema.default("unverified"),
  rubric: ProviderRubricSchema.nullable().default(null),
  score: z.number().min(0).max(10).nullable().default(null),
  grade: GradeSchema.nullable().default(null),
  verifiedAt: z.coerce.date().nullable().default(null),
  changelog: z
    .array(
      z.object({
        date: z.coerce.date(),
        note: z.string().min(1),
      }),
    )
    .default([]),
});
export type ProviderVerification = z.infer<typeof ProviderVerificationSchema>;

export const ProviderSchema = z.object({
  name: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "kebab-case slug"),
  url: z.string().url(),
  country: z.string().min(1),
  founded: z.number().int().nullable().default(null),
  shipping: z
    .object({
      regions: z.array(z.string()).default([]),
      usDomestic: z.boolean().nullable().default(null),
    })
    .default({ regions: [], usDomestic: null }),
  catalogSize: z.number().int().nonnegative().nullable().default(null),
  claims: z.array(ProviderClaimSchema).default([]),
  testing: ProviderTestingSchema.default({
    labs: [],
    msIdentity: null,
    endotoxin: null,
    sterility: null,
    heavyMetals: null,
  }),
  coa: ProviderCoaSchema.default({
    published: null,
    confirmedAtLab: null,
    notes: "",
  }),
  pricing: ProviderPricingSchema.default({}),
  reviews: ProviderReviewsSchema.default({}),
  policies: z
    .object({
      refund: RefundPolicySchema.default("unknown"),
      notes: z.string().default(""),
    })
    .default({ refund: "unknown", notes: "" }),
  legalEntity: z.string().nullable().default(null), // named company behind the storefront
  verification: ProviderVerificationSchema.default({}),
  affiliate: z.object({
    participates: z.boolean().default(false),
    disclosure: z.string().default(""),
  }),
  /** Slugs of related encyclopedia articles (cross-link hub ↔ spoke). */
  relatedPeptides: z.array(z.string()).default([]),
  /** Fixed framing: research-use-only notice is rendered on every provider page. */
  researchOnly: z.literal(true).default(true),
  lastReviewed: z.coerce.date(),
});
export type Provider = z.infer<typeof ProviderSchema>;

/** Rubric score from parts. Pure; used by pages, MCP tools, and tests. */
export function rubricScore(r: ProviderRubric): number {
  const raw =
    r.coaVerification +
    r.lotTraceability +
    r.libraryCoverage +
    r.refundPolicy +
    r.claimsHonesty +
    r.independentReviews +
    r.testingBreadthBonus +
    r.penalties;
  return Math.max(0, Math.round(raw * 2) / 2); // floor at 0, half-point steps
}

/** Grade bands: A 8-10, B 6-7, C 4-5, D 2-3, F 0-1. */
export function gradeFromScore(score: number | null): Grade | null {
  if (score === null) return null;
  if (score >= 8) return "A";
  if (score >= 6) return "B";
  if (score >= 4) return "C";
  if (score >= 2) return "D";
  return "F";
}
