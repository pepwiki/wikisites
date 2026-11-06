# Plan: Provider Comparisons + AI Tooling + SEO Floor — wikisites

Status: ACTIVE · Started 2026-11-06 · Branch: (work on feature branches, push immediately)

## Goal

Encyclopeptide/Wikipept exceed vendor-review competitors (AminoReview, PepIndex,
VialVerdict, Peptide Price Lab) via: verified-evidence methodology, price-per-mg
normalization, encyclopedia↔provider cross-links, and AI-native tooling (MCP
server + downloadable agent skills) nobody in the niche ships. HARD RULE: no
identity markers ("w*yatt", "W*A\*" org, /home/<user> paths) anywhere in tracked
content, naming, or build output — CI guard enforces.

## Status

| #   | Task                                         | Status   | Evidence                                                            | Next                    |
| --- | -------------------------------------------- | -------- | ------------------------------------------------------------------- | ----------------------- |
| 0.1 | Scrub scripts identity paths                 | DONE     | 8 scripts → REPO_ROOT (path.resolve), grep clean                    | —                       |
| 0.2 | Scrub docs/specs identity refs               | DONE     | COMPARATIVE_ANALYSIS, platform-presence, alerting_rules neutralized | —                       |
| 0.3 | CI identity-leak guard                       | DONE     | .github/workflows/confidentiality-guard.yml                         | —                       |
| 1.1 | Provider schema (@shared)                    | PENDING  | —                                                                   | Zod schema + tests      |
| 1.2 | encp providers collection + seed             | PENDING  | —                                                                   | honest unverified data  |
| 1.3 | encp /providers hub + table                  | PENDING  | —                                                                   | answer-first copy       |
| 1.4 | encp /providers/[slug]                       | PENDING  | —                                                                   | ItemList/Review JSON-LD |
| 1.5 | encp /providers/methodology                  | PENDING  | —                                                                   | FAQPage schema          |
| 1.6 | Nav + homepage + sitemap wiring              | PENDING  | —                                                                   | —                       |
| 2.1 | MCP server package                           | PENDING  | —                                                                   | stdio + tools           |
| 2.2 | Downloadable AI skills                       | PENDING  | —                                                                   | SKILL.md + zips         |
| 2.3 | /ai/ pages                                   | PENDING  | —                                                                   | encp + wiki             |
| 3.1 | PNG OG images (SVG breaks OG)                | PENDING  | BaseLayout.astro:28 og-default.svg                                  | generate PNGs           |
| 3.2 | llms.txt both sites                          | PENDING  | missing                                                             | —                       |
| 3.3 | robots AI policy (decision: allow, recorded) | PENDING  | public/robots.txt                                                   | —                       |
| 3.4 | Remove placeholder CF beacon token           | PENDING  | BaseLayout.astro:58                                                 | —                       |
| 3.5 | IndexNow scaffold                            | DEFERRED | needs key provisioning                                              | later                   |
| 4   | Design overhaul both sites                   | PENDING  | estate-design pass + screenshots                                    | next session            |
| 5   | Build + tests green                          | PENDING  | bun run check                                                       | —                       |
| 6   | Commit + push origin                         | PENDING  | after user reviews                                                  | —                       |

## Key decisions (log-only)

- Comparisons live on encyclopeptide.com (academic authority brand) — D1.
- Evidence-honesty rule: no invented grades. Seed vendors ship with
  `verification.status: "unverified"`, grade=null, claims source-labeled.
- Rubric (10pt, modeled on aminoreview/pepindex + 3 differentiators):
  price-per-mg table, encyclopedia cross-links, machine-readable data/MCP.
- Kingston Peptides listed as provider w/ affiliate disclosure (authority-flow doc).
- MCP: stdio npm package + HTTP endpoint on existing workers pkg. Neutral naming
  (`@wikisites/*`, `pepwiki` identity only).

## Secrets/identity flags (user actions, not repo edits)

- KP-1: Bitbucket app-password + GitLab PAT embedded in .git/config remote URLs —
  rotate both, then `git remote set-url` credential-free + use credential helper.
- KP-2: `.env.github` marked "TEMPORAL - delete after use" — rotate token, delete file.
- KP-3: git history clean (197 commits, all pepwiki/kentresearch@proton.me) — no rewrite needed.
- KP-4: dist/ currently clean of `home/<user>` paths; CI guard now enforces on every push.

## Resume block

Next actions: (a) crawlkit audit of new /providers pages, (b) design overhaul
pass (estate-design), (c) vendor verification batch #1 workflow doc, (d) push.
Read this file first after any compaction/restart.
