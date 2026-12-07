# Plan: Provider Comparisons + AI Tooling + SEO Floor — wikisites

Status: ACTIVE · Started 2026-11-06 · Branch: feat/provider-index (pushed to origin)

## Goal

Encyclopeptide/Wikipept exceed vendor-review competitors (AminoReview, PepIndex,
VialVerdict, Peptide Price Lab) via: verified-evidence methodology, price-per-mg
normalization, encyclopedia↔provider cross-links, and AI-native tooling (MCP
server + downloadable agent skills) nobody in the niche ships. HARD RULE: no
identity markers ("w*yatt", "W*A\*" org, /home/<user> paths) anywhere in tracked
content, naming, or build output — CI guard enforces.

## Status

| #   | Task                                   | Status   | Evidence                                                                                                                                                | Next                    |
| --- | -------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| 0.1 | Scrub scripts identity paths           | DONE     | 8 scripts → REPO_ROOT (path.resolve), grep clean                                                                                                        | —                       |
| 0.2 | Scrub docs/specs identity refs         | DONE     | COMPARATIVE_ANALYSIS, platform-presence, alerting_rules neutralized                                                                                     | —                       |
| 0.3 | CI identity-leak guard                 | DONE     | .github/workflows/confidentiality-guard.yml (tracked files + build output)                                                                              | —                       |
| 1.1 | Provider schema (@shared)              | DONE     | packages/shared/src/schemas/provider.ts + 9 tests                                                                                                       | —                       |
| 1.2 | encp providers collection + seed       | DONE     | 7 providers, all unverified, claims source-labeled/dated                                                                                                | verification batches    |
| 1.3 | encp /providers hub + table            | DONE     | pages/providers/index.astro, sortable table, ItemList JSON-LD                                                                                           | crawlkit pass           |
| 1.4 | encp /providers/[slug]                 | DONE     | findings table, breadcrumbs, related-article cross-links                                                                                                | —                       |
| 1.5 | encp /providers/methodology            | DONE     | 10-pt rubric, FAQPage JSON-LD, contest policy                                                                                                           | —                       |
| 1.6 | Nav + homepage + sitemap wiring        | DONE     | BaseLayout nav, index card, sitemap endpoints ×2                                                                                                        | —                       |
| 1.7 | Sitemap XML fix                        | DONE     | sitemap.xml.astro emitted HTML at XML URL → endpoint emits real file both sites; trailing slashes                                                       | GSC resubmit            |
| 2.1 | MCP server package                     | DONE     | packages/mcp, 5 tools, 6 tests, JSON-RPC smoke test live                                                                                                | npm publish = user call |
| 2.2 | Downloadable AI skills (4)             | DONE     | packages/mcp/skills/_ + /ai/skills/_.zip + index.json                                                                                                   | keep current            |
| 2.3 | /ai/ pages on encp + wiki              | DONE     | encp /ai/, wiki /tools/ai/ + tools-index card                                                                                                           | —                       |
| 3.1 | PNG OG images (SVG is broken for OG)   | DONE     | scripts/generate-og-images.sh (rsvg), og-default.png ×2                                                                                                 | social card test        |
| 3.2 | llms.txt both sites                    | DONE     | public/llms.txt ×2                                                                                                                                      | keep current            |
| 3.3 | robots AI policy (recorded: allow all) | DONE     | public/robots.txt ×2                                                                                                                                    | —                       |
| 3.4 | Remove placeholder CF beacon token     | DONE     | both BaseLayouts; starlight head og svg→png                                                                                                             | —                       |
| 3.5 | IndexNow scaffold                      | DEFERRED | needs key provisioning                                                                                                                                  | later                   |
| 3.6 | dist identity sanitizer (postbuild)    | DONE     | scripts/strip-dist-identity.mjs; caught wiki manifest leak (file:///home/... hrefRoot)                                                                  | CI enforces             |
| 3.7 | rel=sponsored on affiliate links       | DONE     | encp + wiki footers (Kingston Peptides)                                                                                                                 | —                       |
| 3.8 | .prettierrc.json + untrack .astro      | DONE     | astro plugin registered; build artifacts untracked                                                                                                      | —                       |
| 4   | Design overhaul both sites             | DONE     | direction "Laboratory Instrument" (user-picked); tokens in encp global.css + wiki starlight.css; homepage rebuilt; verified 1440/1024/768/390; 9c54b515 | crawlkit pass           |
| 5   | Build + tests green                    | DONE     | encp 6534pp + wiki 1065pp build OK; 584 tests pass (full suite)                                                                                         | CI run                  |
| 6   | Commit + push origin                   | DONE     | 6f83dd80, ec81a9d3, cf194a76 on feat/provider-index                                                                                                     | merge = user call       |

## Key decisions (log-only)

- Comparisons live on encyclopeptide.com (academic authority brand) — D1.
- Evidence-honesty rule: no invented grades. Seed vendors ship with
  `verification.status: "unverified"`, grade=null, claims source-labeled.
  Third-party findings (AminoReview/PepIndex/VialVerdict/Trustpilot) are cited
  with attribution + dates, never presented as our own.
- Rubric (10pt, modeled on aminoreview/pepindex + 3 differentiators):
  price-per-mg table, encyclopedia cross-links, machine-readable data/MCP.
- Kingston Peptides listed as provider w/ visible affiliate badge + rel=sponsored;
  held to identical bar ("sponsor listed, unverified, same rubric").
- MCP: stdio npm-package-shaped workspace pkg (`peptide-mcp` bin). Skills are
  runtime-agnostic SKILL.md zips served from encp public/.

## Secrets/identity flags (user actions, not repo edits)

- KP-1: Bitbucket app-password + GitLab PAT embedded in .git/config remote URLs —
  rotate both, then `git remote set-url` credential-free + use credential helper.
- KP-2: `.env.github` marked "TEMPORAL - delete after use" — rotate token, delete file.
- KP-3: git history clean (197 commits, all pepwiki/kentresearch@proton.me) — no rewrite needed.
- KP-4: dist leak vector fixed (sanitizer + CI guard). Pre-sanitizer deploys of
  wikipept.com may have shipped manifest with /home paths — redeploy to purge.

## Resume block

Next actions: (a) fill scripts/price-sources.json listingUrls per vendor (verify UK vendor identities via Companies House first), run crawler, validate output, (b) wiki landing copy polish, (c) vendor verification batch #1, (d) merge feat/provider-index → main + deploy, (e) GSC sitemap resubmit. KP-1..4 security actions open.
Read this file first after any compaction/restart.

## Price-comparison program (vs peptidesupermarket.co.uk) — added 2026-11-07

- PSM = affiliate-funded aggregator (Estonian OÜ), 282 claimed UK suppliers,
  Confidence Score includes up to 20 affiliate points, admits no verification.
- Our lane: evidence (COA-verified grades) + dated price observations +
  encyclopedia depth + AI tooling. Never fabricate prices; crawler-only or
  attributed data.
- Status: schema+helpers+15 tests, crawler (robots-aware, JSON-LD-first),
  /prices hub+methodology live, [peptide] pages template (build on data),
  MCP peptide_prices live. Awaiting: real listingUrls → crawl → populate.

## Dogfooding audit (2026-11-08) — estate repos vs wikisites

Estate has 194 repos; ~20 candidates inspected. Consumable TS kits exist
(cf-worker-utils, starlight-kit family incl. katex/content-guard/multi-site/
interactive-islands/progress, cross-domain-sync, solid-fx) — NONE consumed
today; wikisites is 100% third-party deps + hand-rolled equivalents.

BLOCKER for package-level dogfooding: confidentiality rule. A git/npm dep on
the estate org's GitHub remote writes the org name into package.json/bun.lock = identity
leak into the pepwiki-pushed repo. Unblock options (user call):
a) publish needed kits to npm under neutral scope, consume those
b) vendor sources with NOTICE (org name inside repo, not in site output)
c) keep hand-rolled equivalents (current state)

Dogfooded already: crawlkit (audits; rebuilt v6-alpha binary, audited new
sections 2026-11-08 -> fixes in 3a351657), starlight-sites lineage (wiki
template), skill-forge conventions (downloadable skills), llms.txt as
SPEC-CORE projection. Rust kits (validkit/ratelimit/i18n-kit/etc.) NOT
consumable by a TS stack — correctly not dogfooded.

CrawlKit audit findings fixed: article JSON-LD og svg->png, CSP object-src,
dead CF beacon directives. Accepted: no twitter:site, SRI exceptions.

## npm publish attempt (2026-11-08) — BLOCKED on dead token

- cf-worker-utils fixed (cache stale bug, workers-types, renamed
  @pepwiki/cf-worker-utils) + committed to estate repo (c81e023, pushed).
- .env.github NPM_TOKEN returns 401 from registry = expired (KP-2 confirmed).
  No npm key in opencode keys store.
- Unscoped cf-worker-utils is TAKEN on npm; @pepwiki scope (npm handle=pepwiki,
  guard-safe) publishes directly under the user account once a fresh
  automation/granular token exists: bun publish --access public
- Wikisites NOT wired to the unpublished package (broken install otherwise).
- After token: publish -> add dep to packages/workers -> swap rate-limiter +
  security-headers + SWR cache -> guard check -> 599 tests -> ship.

## Vendor onboarding (2026-11-09)

- Onboarded via listing bar (Companies House verified): PS Labs (17327405),
  SPT Peptide (17328366), Zentra Peptides (17212121). Holds documented:
  CRC Research (peptide-watch listed), UK Chems (mail-drop), Red Panda (anon).
- Crawls: zenta→2 pts (BPC-157 5mg £15.95/3.19, 10mg £26.49/2.65); ps-labs 403
  WAF (manual path); spt custom shop 0 high-conf (needs selectors).
- /prices/bpc-157/: 3 vendors, 6 observations live. main @ 6bb76105.
