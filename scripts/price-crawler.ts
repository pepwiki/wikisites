#!/usr/bin/env bun
/**
 * Vendor price crawler — Encyclopeptide price index.
 *
 * Fetches vendor product pages listed in scripts/price-sources.json, extracts
 * prices (JSON-LD first), validates against PricePointSchema, and writes one
 * dated PriceFile per vendor into packages/encp/src/content/prices/.
 *
 * Honesty rules:
 *  - respects robots.txt per host (cached per run)
 *  - every written point carries fetchedAt + source + product URL
 *  - only `high`-confidence (JSON-LD) points are kept unless --include-low
 *  - disabled vendors in the registry are skipped, never guessed
 *
 * Usage:
 *   bun scripts/price-crawler.ts --dry-run            # extract, write nothing
 *   bun scripts/price-crawler.ts --vendor=amino-club  # one vendor
 *   bun scripts/price-crawler.ts --delay=3000         # polite fetch delay
 */

import fs from "node:fs";
import path from "node:path";

import { extractPricesFromHtml, derivePeptide } from "../packages/shared/src/scraper/extract";
import {
  PricePointSchema,
  PriceFileSchema,
  pricePerMg,
  type PricePoint,
} from "../packages/shared/src/schemas/price";
import { CurrencySchema } from "../packages/shared/src/schemas/price";

const ROOT = path.resolve(import.meta.dir, "..");
const SOURCES = path.join(ROOT, "scripts/price-sources.json");
const OUT_DIR = path.join(ROOT, "packages/encp/src/content/prices");
const UA =
  "EncyclopeptidePriceBot/0.1 (+https://encyclopeptide.com/ai; research price index; obeys robots.txt)";

const args = new Set(process.argv.slice(2));
const arg = (name: string, fallback?: string) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split("=")[1] : fallback;
};
const dryRun = args.has("--dry-run");
const includeLow = args.has("--include-low");
const onlyVendor = arg("vendor");
const DELAY = Number(arg("delay", "2500"));
const PER_VENDOR_CAP = Number(arg("limit", "40"));

interface SourceEntry {
  slug: string;
  name: string;
  enabled: boolean;
  region: string;
  /** Product or category pages where prices are visible. */
  listingUrls: string[];
  notes?: string;
}

const robotsCache = new Map<string, Set<string>>();

async function disallowedFor(host: string): Promise<Set<string>> {
  if (robotsCache.has(host)) return robotsCache.get(host)!;
  const dis = new Set<string>();
  try {
    const res = await fetch(`https://${host}/robots.txt`, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const text = await res.text();
      let applies = false;
      for (const line of text.split("\n")) {
        const clean = line.split("#")[0]!.trim();
        if (/^user-agent:/i.test(clean)) applies = clean.split(":")[1]!.trim() === "*";
        if (applies && /^disallow:/i.test(clean)) {
          const p = clean.split(":").slice(1).join(":").trim();
          if (p) dis.add(p);
        }
      }
    }
  } catch {
    // robots fetch failure → default allow (RFC 9309 guidance: 2xx-only rules)
  }
  robotsCache.set(host, dis);
  return dis;
}

function robotsBlocks(dis: Set<string>, urlPath: string): boolean {
  for (const d of dis) {
    if (d === "/" || urlPath.startsWith(d)) return true;
  }
  return false;
}

function currencyFrom(
  code: string | null,
  region: string,
): (typeof CurrencySchema.Values)[number] | null {
  if (code && CurrencySchema.safeParse(code).success) return code as never;
  if (region === "uk") return "GBP";
  if (region === "us") return "USD";
  if (region === "eu") return "EUR";
  return null;
}

async function fetchText(url: string, userAgent: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": userAgent, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.log(`    http ${res.status} ${url}`);
      return null;
    }
    return await res.text();
  } catch (e) {
    console.log(`    fetch failed ${url}: ${String(e).slice(0, 80)}`);
    return null;
  }
}

async function crawlVendor(entry: SourceEntry): Promise<void> {
  console.log(`▸ ${entry.slug} (${entry.region}) — ${entry.listingUrls.length} listing URLs`);
  const points: PricePoint[] = [];
  let fetched = 0;

  const uaOverride = (entry as { userAgent?: string }).userAgent;
  const userAgent = uaOverride ?? UA;
  for (const url of entry.listingUrls.slice(0, PER_VENDOR_CAP)) {
    const u = new URL(url);
    const dis = await disallowedFor(u.host);
    if (robotsBlocks(dis, u.pathname)) {
      console.log(`    robots-disallowed, skipped: ${url}`);
      continue;
    }
    const html = await fetchText(url, userAgent);
    fetched++;
    if (html == null) continue;

    for (const cand of extractPricesFromHtml(html, url)) {
      if (cand.confidence !== "high" && !includeLow) continue;
      if (cand.price == null) continue;
      const currency = currencyFrom(cand.currency, entry.region);
      if (!currency) continue;
      const derived = derivePeptide(url, cand.name);
      const slug = derived.slug;
      const sizeMg = cand.sizeMg ?? derived.sizeMg;
      const point = PricePointSchema.safeParse({
        providerSlug: entry.slug,
        peptideSlug: slug,
        peptideName: cand.name,
        sizeMg: sizeMg ?? 0,
        price: cand.price,
        currency,
        inStock: cand.inStock,
        url,
        fetchedAt: new Date(),
        source: "crawler",
      });
      if (!point.success) {
        console.log(
          `    schema-reject: ${cand.name} -> ${JSON.stringify(point.error?.issues.map((i) => [i.path, i.message]))}`,
        );
        continue;
      }
      points.push(point.data);
      console.log(
        `    + ${slug} ${sizeMg ?? "?"}mg @ ${cand.price} ${currency} = ${pricePerMg(point.data).toFixed(2)}/mg`,
      );
    }

    await new Promise((r) => setTimeout(r, DELAY));
  }

  const file = {
    providerSlug: entry.slug,
    method: "crawler",
    fetchedAt: new Date(),
    notes: `Crawled ${fetched} listing URLs${includeLow ? ", low-confidence included" : ", JSON-LD only"}.`,
    points,
  };
  const parsed = PriceFileSchema.safeParse(file);
  if (!parsed.success) {
    console.log(`  ✗ file invalid (${points.length} points) — not written`);
    return;
  }
  if (dryRun) {
    console.log(`  = dry-run: ${points.length} valid points (nothing written)`);
    return;
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = path.join(OUT_DIR, `${entry.slug}.json`);
  fs.writeFileSync(out, JSON.stringify(parsed.data, null, 2) + "\n");
  console.log(`  ✓ wrote ${out} (${points.length} points)`);
}

const registry: SourceEntry[] = JSON.parse(fs.readFileSync(SOURCES, "utf8"));
const targets = registry.filter((s) => s.enabled && (!onlyVendor || s.slug === onlyVendor));

if (targets.length === 0) {
  console.log(
    "No enabled vendors in scripts/price-sources.json.\n" +
      "Fill in listingUrls + enabled:true for a vendor, then re-run.\n" +
      "Nothing is guessed: vendors without configured product URLs are skipped.",
  );
  process.exit(0);
}

for (const t of targets) await crawlVendor(t);
