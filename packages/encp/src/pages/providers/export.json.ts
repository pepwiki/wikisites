import { getCollection } from "astro:content";
import { gradeFromScore, type Provider } from "@wikisites/shared";
import type { APIRoute } from "astro";

// JSON export of the provider evidence index - the dataset behind the
// comparison and the per-compound rankings, in one machine-readable file.
// Prerendered at build from the providers collection: single source.
export const prerender = true;

export const GET: APIRoute = async () => {
  const providers = (await getCollection("providers")) as unknown as {
    slug: string;
    data: Provider;
  }[];

  const rows = providers.map(({ slug, data: p }) => ({
    slug,
    name: p.name,
    url: p.url,
    country: p.country,
    verification: {
      status: p.verification.status,
      score: p.verification.score,
      grade: p.verification.grade ?? gradeFromScore(p.verification.score),
      verifiedAt: p.verification.verifiedAt,
    },
    testing: p.testing,
    pricing: p.pricing,
    reviews: p.reviews,
    policies: p.policies,
    affiliate: p.affiliate?.participates ?? false,
    lastReviewed: p.lastReviewed,
  }));

  const body = {
    publisher: "Encyclopeptide",
    publisherUrl: "https://encyclopeptide.com",
    generatedAt: new Date().toISOString().slice(0, 10),
    description:
      "Evidence-graded research-peptide provider index. Placement is earned by evidence; no rank can be purchased. Rubric: /providers/methodology/.",
    policy: {
      sponsor: "Kingston Peptides sponsors Encyclopeptide and is held to the identical bar.",
      affiliateDisclosure: true,
    },
    providers: rows,
  };

  return new Response(JSON.stringify(body, null, 1), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
