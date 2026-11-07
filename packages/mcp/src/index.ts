#!/usr/bin/env bun
import fs from "node:fs";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { calculateMolecularFormula, calculateMolecularWeight } from "peptide-mw-calculator";
import { gradeFromScore, rubricScore, type ProviderRubric } from "@wikisites/shared";
import { loadProvider, providerSummaries, searchArticles, dataRoot } from "./data.js";

const VALID_RESIDUES = new Set(
  "ACDEFGHIKLMNPQRSTVWYUBZO"
    .split("")
    .concat([
      "A",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "K",
      "L",
      "M",
      "N",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "V",
      "W",
      "Y",
    ]),
);

function normalizeSequence(raw: string): { sequence: string; invalid: string[] } {
  const upper = raw.toUpperCase().replace(/[^A-Z]/g, "");
  const invalid = [...new Set([...upper].filter((c) => !VALID_RESIDUES.has(c)))];
  return { sequence: upper, invalid };
}

const server = new McpServer({
  name: "encyclopeptide",
  version: "0.1.0",
});

server.tool(
  "peptide_molecular_weight",
  "Calculate the monoisotopic molecular weight and molecular formula of a peptide from its amino acid sequence. Also returns residue composition. For research reference only.",
  {
    sequence: z.string().min(1).describe("Amino acid sequence in one-letter codes, e.g. 'YEQSKG'"),
  },
  ({ sequence }) => {
    const { sequence: clean, invalid } = normalizeSequence(sequence);
    if (clean.length === 0) {
      return { content: [{ type: "text", text: "No valid amino acid residues found in input." }] };
    }
    const mw = calculateMolecularWeight(clean);
    const formula = calculateMolecularFormula(clean);
    const composition: Record<string, number> = {};
    for (const c of clean) composition[c] = (composition[c] ?? 0) + 1;
    const lines = [
      `Sequence: ${clean} (${clean.length} residues)`,
      `Monoisotopic MW: ${mw.toFixed(4)} Da`,
      `Molecular formula: ${formula}`,
      `Composition: ${Object.entries(composition)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([aa, n]) => `${aa}x${n}`)
        .join(", ")}`,
      invalid.length > 0 ? `Ignored invalid characters: ${invalid.join(", ")}` : null,
      "Source: encyclopeptide.com — research reference only, not for clinical use.",
    ].filter(Boolean);
    return { content: [{ type: "text", text: lines.join("\n") }] };
  },
);

server.tool(
  "peptide_providers",
  "List research-peptide providers from the Encyclopeptide evidence index with verification status, grade, and normalized price-per-mg. Grades are null until COAs are verified at issuing labs.",
  {},
  () => {
    const rows = providerSummaries();
    const lines = [
      `Providers indexed: ${rows.length}`,
      ...rows.map(
        (p) =>
          `- ${p.name} (slug: ${p.slug}) — status: ${p.verificationStatus}, grade: ${p.grade ?? "unverified"}, BPC-157 $/mg: ${p.pricePerMg ?? "pending"}, labs: ${p.labs.join("/") || "—"}, reviewed: ${p.lastReviewed}`,
      ),
      "Methodology: https://encyclopeptide.com/providers/methodology/",
      "Research-use only. Not medical advice.",
    ];
    return { content: [{ type: "text", text: lines.join("\n") }] };
  },
);

server.tool(
  "peptide_provider_detail",
  "Full evidence record for one provider: attributed findings with sources and dates, COA verification state, testing capabilities, policies, and review history.",
  { slug: z.string().describe("Provider slug, e.g. 'amino-club' (list via peptide_providers)") },
  ({ slug }) => {
    const file = `${slug}.json`;
    try {
      const d = loadProvider(file) as never as {
        name: string;
        url: string;
        claims: { label: string; value: string; source: string; asOf: string }[];
        coa: { published: number | null; confirmedAtLab: number | null };
        verification: { status: string; grade: string | null; score: number | null };
        policies: { refund: string };
        affiliate: { participates: boolean; disclosure: string };
      };
      const lines = [
        `${d.name} — ${d.url}`,
        `Verification: ${d.verification.status}, grade: ${d.verification.grade ?? "unverified"}`,
        `COAs: ${d.coa.confirmedAtLab ?? "pending"}/${d.coa.published ?? "pending"} confirmed at issuing lab`,
        `Refund policy: ${d.policies.refund}`,
        d.affiliate.participates
          ? `Affiliate disclosure: ${d.affiliate.disclosure}`
          : "No affiliate relationship.",
        "",
        "Findings (each attributed to its source):",
        ...(d.claims.length > 0
          ? d.claims.map((c) => `- ${c.label}: ${c.value} [${c.source}, as of ${c.asOf}]`)
          : ["- none recorded yet"]),
        "",
        `Page: https://encyclopeptide.com/providers/${slug}/`,
      ];
      return { content: [{ type: "text", text: lines.join("\n") }] };
    } catch {
      return {
        content: [
          {
            type: "text",
            text: `No provider indexed under slug '${slug}'. Use peptide_providers to list.`,
          },
        ],
      };
    }
  },
);

server.tool(
  "provider_score_rubric",
  "Score a provider against the Encyclopeptide 10-point rubric from rubric component values, returning the score and letter grade. Use to evaluate evidence you collected.",
  {
    coaVerification: z.number().min(0).max(3),
    lotTraceability: z.number().min(0).max(1),
    libraryCoverage: z.number().min(0).max(1),
    refundPolicy: z.number().min(0).max(1),
    claimsHonesty: z.number().min(0).max(1),
    independentReviews: z.number().min(0).max(1),
    testingBreadthBonus: z.number().min(0).max(1.5).default(0),
    penalties: z.number().max(0).default(0),
  },
  (r) => {
    const score = rubricScore(r as ProviderRubric);
    const grade = gradeFromScore(score);
    return {
      content: [
        {
          type: "text",
          text: `Rubric score: ${score}/10 → grade ${grade ?? "n/a"}. Bands: A 8–10, B 6–7, C 4–5, D 2–3, F 0–1. Methodology: https://encyclopeptide.com/providers/methodology/`,
        },
      ],
    };
  },
);

server.tool(
  "encyclopedia_search",
  "Search Encyclopeptide article titles (5000+ oligopeptide monographs). Returns slugs and canonical URLs.",
  {
    query: z.string().min(2).describe("Title fragment, e.g. 'bpc', 'semaglutide', 'defensin'"),
    limit: z.number().int().min(1).max(25).default(10),
  },
  ({ query, limit }) => {
    const hits = searchArticles(query, limit);
    if (hits.length === 0) {
      return { content: [{ type: "text", text: `No article titles matching '${query}'.` }] };
    }
    return {
      content: [
        {
          type: "text",
          text: hits.map((h) => `- ${h.title} — ${h.url}`).join("\n"),
        },
      ],
    };
  },
);

server.tool(
  "peptide_prices",
  "Observed vendor prices for a peptide from the Encyclopeptide price index: per-mg normalized, size-matched, each with its observation date and source URL. Empty result means no observations published yet.",
  { peptideSlug: z.string().describe("Peptide slug, e.g. 'bpc-157'") },
  ({ peptideSlug }) => {
    const dir = path.join(dataRoot(), "prices");
    const rows: string[] = [];
    if (fs.existsSync(dir)) {
      for (const f of fs.readdirSync(dir)) {
        if (!f.endsWith(".json")) continue;
        const file = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
        for (const p of file.points ?? []) {
          if (p.peptideSlug !== peptideSlug) continue;
          const perMg = (p.price / p.sizeMg).toFixed(2);
          rows.push(
            `- ${p.providerSlug} ${p.sizeMg}mg: ${p.price} ${p.currency} (${perMg}/mg, ${p.inStock === null ? "stock unchecked" : p.inStock ? "in stock" : "out of stock"}, observed ${p.fetchedAt}, source: ${p.url})`,
          );
        }
      }
    }
    if (rows.length === 0) {
      return {
        content: [
          {
            type: "text",
            text: `No observed prices published for '${peptideSlug}' yet. The index publishes only crawler-verified observations; methodology: https://encyclopeptide.com/prices/methodology/`,
          },
        ],
      };
    }
    rows.push("Methodology: https://encyclopeptide.com/prices/methodology/", "Research-use only.");
    return { content: [{ type: "text", text: rows.join("\n") }] };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("peptide-mcp failed to start:", err);
  process.exit(1);
});
