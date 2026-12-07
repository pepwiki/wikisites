# Provider assessment workflow — the ops spec

What running the assessment funnel actually requires per batch, and the
one decision the founder owes before the first vendor email is answered.

## Per-provider assessment (batch #1: 7 providers, ~30–45 min each)

1. **Inventory** (10 min): list every certificate the provider publishes
   (compound, lot, lab, report ID, verify URL). The scraped listing pages
   give the starting set; the provider's own certificates page completes it.
2. **Confirm** (15 min): open each report on the issuing lab's own site
   (Janoshik verify pages for the COA-bearing providers). Vendor-hosted
   PDFs alone never count. Record: does the report exist, does the lot
   match a shipped batch, does the client name match the vendor.
3. **Score** (10 min): apply the 10-point rubric
   (`/providers/methodology/`): COA breadth, lab independence, own-name
   client, testing depth (MS identity, heavy metals, endotoxin, sterility),
   price transparency, RUO clarity. Publish score, grade, and per-criterion
   evidence together in the provider JSON.
4. **Log**: append the dated entry to the provider's review history.

## The founder decision (before batch #1 runs)

The `Confirm` step needs **Janoshik verify-page access** — an hour of
browser work per batch, or API access if Janoshik offers one. Options:

- **(a) Founder runs batch #1 personally** — highest fidelity, ~3–4 hours
  for the 7 onboarded providers, and it seeds the workflow with real
  examples.
- **(b) Delegate to the SEO session with a shared Janoshik login** — the
  session does the mechanical checks and the founder spot-audits 20%.
  Requires the founder's comfort with credential sharing (the key-file
  pattern applies).
- **(c) Delay grades, publish "verification in progress"** — the current
  state. The index still ranks on observable evidence (published COAs,
  testing breadth, price transparency), just without the confirmed grade.

## The sponsor rule (already published on the methodology page)

Kingston Peptides enters every batch **last**, its certificates require
the same external confirmation, and the correction rule holds: if the
sponsor gets unearned treatment, re-grade the sponsor — never adjust
the rubric.

## Cadence

- Batch #1: the 7 onboarded providers (the queue order is published)
- Re-checks: verified providers on a fixed cadence (quarterly suggested;
  recency is the audit sites' ranking currency)
- New providers: on intake (the assessment-request inbox)
