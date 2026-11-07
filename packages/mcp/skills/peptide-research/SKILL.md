---
name: peptide-research
description:
  Research a peptide compound rigorously: identity, structure, mechanism, evidence
  grades, and sourcing. Use when the user mentions a peptide by name or sequence
  (e.g. BPC-157, semaglutide, "TB-500", "KPV"), asks what a peptide does, how it
  compares, or where it is studied; or says "look up peptide", "peptide info",
  "research this compound". Not for dosing advice — research context only.
---

# Peptide Research Workflow

Reference-first order: encyclopedia data → computed properties → sourcing evidence.
Cite what you used; never invent values you did not retrieve.

## 1. Identify the compound

- Search the encyclopedia (5,000+ monographs):
  - MCP: `encyclopedia_search` with a title fragment ("bpc", "semaglutide", "defensin").
  - Web: https://encyclopeptide.com/ (Pagefind search box).
- Open the monograph URL returned; extract: sequence, MW, formula, receptor targets,
  half-life, and cited literature (DOI/PMID when present).

## 2. Compute properties from a sequence

- MCP: `peptide_molecular_weight` (monoisotopic MW + formula + composition).
- No MCP: `npx peptide-mw-calculator` package, or the web tool at
  https://wikipept.com/tools/molecular-weight-calculator/
- Report MW in Daltons with the monoisotopic convention; say so.

## 3. Sourcing evidence (only if the user asks where to obtain research material)

- MCP: `peptide_providers` then `peptide_provider_detail` for one provider.
- Web: https://encyclopeptide.com/providers/ (methodology at /providers/methodology/).
- State verification status explicitly: "unverified — no COA confirmation yet"
  unless the record shows `verified` with a date. Never paraphrase a vendor claim
  as an established fact.

## Output contract

1. Identity line: name, sequence, MW, formula.
2. Findings: 3–6 bullets, each with the source you used (URL or MCP tool + date).
3. Open questions you could not resolve.
4. The notice: research chemicals, not for human or veterinary use; nothing here
   is medical advice.

## Hard rules

- Never fabricate MW, purity, or study results. Compute or cite, else say "unknown".
- Distinguish vendor claims from lab-confirmed findings.
- Decline dosing/protocol requests for human use; point to the research-use notice.
