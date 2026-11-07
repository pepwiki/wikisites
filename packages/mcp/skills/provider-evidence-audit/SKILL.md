---
name: provider-evidence-audit
description:
  Audit a research-peptide vendor against the Encyclopeptide 10-point evidence
  rubric: verify COAs at issuing labs, score, and draft a dated finding record.
  Use when the user asks to "audit a vendor", "verify COAs", "check if this
  peptide supplier is legit", "grade a provider", or wants a supplier vetted
  before purchase; or references the Encyclopeptide provider index.
---

# Provider Evidence Audit

Produce a reproducible, source-labeled finding record. If you cannot check a
criterion, score it 0 and write why — never assume good faith or bad faith.

## Inputs to collect

1. Vendor URL and storefront catalog (count sellable research products).
2. COA library: every published certificate — compound, lot, lab, report ID, URL.
3. Issuing lab portals (ILS, Freedom Diagnostics, Janoshik, Kovera, Vanguard…):
   confirm each COA against the lab's own record.

## Rubric (score with MCP `provider_score_rubric`, or by hand)

| Criterion                       | Pts      | Rule                                                                                 |
| ------------------------------- | -------- | ------------------------------------------------------------------------------------ |
| COA verification at issuing lab | 0–3      | ≥90% confirmed=3 · 50–89%=2 · sample=1 · none=0                                      |
| Lot traceability                | 0–1      | Lots match lab record and vial                                                       |
| Library coverage                | 0–1      | Share of sellable products with current COA                                          |
| Refund policy                   | 0–1      | Real cash refund, quoted from terms                                                  |
| Claims honesty                  | 0–1      | Claims match own reports + named legal entity                                        |
| Independent reviews             | 0–1      | 4.0+ from 50+ reviews, checked and dated                                             |
| Testing breadth bonus           | 0–1.5    | +0.5 each: MS identity · endotoxin/sterility · heavy metals                          |
| Penalties                       | −2 to −4 | Altered COA −4 · wrong-product COA −2 · <90% of label −2 · removed review profile −2 |

Bands: A 8–10 · B 6–7 · C 4–5 · D 2–3 · F 0–1. Uncheckable ⇒ 0.

## Output contract (finding record)

1. Header: vendor, URL, audit date, auditor = you + human reviewer name.
2. Per-criterion: score + one-line evidence with source URL and access date.
3. Total score, grade, and the three most decision-relevant findings.
4. Verdict: verified / partially verified / unverified — exactly as the evidence
   supports. Submit to https://encyclopeptide.com/providers/methodology/ for
   inclusion; corrections are logged publicly, never silently removed.

## Hard rules

- Vendor-hosted copies alone never count as confirmed COAs.
- Label every claim: vendor-claimed / third-party-published / lab-confirmed.
- Do not copy another index's grade as your own finding — attribute it.
