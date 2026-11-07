import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Resolves content directories. In-repo defaults keep zero config for
 * development; external installs point WIKISITES_DATA_DIR at an exported
 * copy of the content (see /ai/ page for the download).
 */

const CONTENT_REL = path.join("packages", "encp", "src", "content");

/**
 * Runtime-agnostic repo root: URL resolution works under bun/node; when the
 * bundler rewrites import.meta.url (vitest/vite), fall back to walking up
 * from the working directory until the content tree appears.
 */
function findRepoRoot(): string {
  let fromUrl: string | null = null;
  try {
    fromUrl = fileURLToPath(new URL("../../../..", import.meta.url));
    if (fs.existsSync(path.join(fromUrl, CONTENT_REL))) return fromUrl;
  } catch {
    // fall through to cwd walk
  }
  let dir = process.cwd();
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(dir, CONTENT_REL))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return fromUrl ?? process.cwd();
}

const REPO_ROOT = findRepoRoot();

export function dataRoot(): string {
  return process.env.WIKISITES_DATA_DIR ?? path.join(REPO_ROOT, CONTENT_REL);
}

export function providersDir(): string {
  return path.join(dataRoot(), "providers");
}

export function articlesDir(): string {
  return path.join(dataRoot(), "articles");
}

export function listProviderFiles(): string[] {
  const dir = providersDir();
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
}

export interface ProviderSummary {
  slug: string;
  name: string;
  url: string;
  country: string;
  verificationStatus: string;
  grade: string | null;
  score: number | null;
  pricePerMg: number | null;
  labs: string[];
  lastReviewed: string;
}

export function loadProvider(file: string): Record<string, unknown> {
  const raw = fs.readFileSync(path.join(providersDir(), file), "utf8");
  return JSON.parse(raw) as Record<string, unknown>;
}

export function providerSummaries(): ProviderSummary[] {
  return listProviderFiles().map((file) => {
    const d = loadProvider(file) as never as {
      name: string;
      slug: string;
      url: string;
      country: string;
      verification: { status: string; score: number | null; grade: string | null };
      pricing: { pricePerMg: number | null };
      testing: { labs: string[] };
      lastReviewed: string;
    };
    return {
      slug: d.slug,
      name: d.name,
      url: d.url,
      country: d.country,
      verificationStatus: d.verification.status,
      grade: d.verification.grade,
      score: d.verification.score,
      pricePerMg: d.pricing.pricePerMg,
      labs: d.testing.labs,
      lastReviewed: d.lastReviewed,
    };
  });
}

export interface ArticleHit {
  slug: string;
  title: string;
  url: string;
}

/** Minimal frontmatter title scan — no YAML dependency. */
export function searchArticles(query: string, limit = 10): ArticleHit[] {
  const dir = articlesDir();
  if (!fs.existsSync(dir)) return [];
  const q = query.toLowerCase();
  const hits: ArticleHit[] = [];
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".md")) continue;
    if (hits.length >= limit) break;
    const head = fs.readFileSync(path.join(dir, file), "utf8").slice(0, 600);
    const titleMatch = head.match(/^title:\s*"([^"]+)"/m);
    const title = titleMatch?.[1] ?? file.replace(/\.md$/, "");
    if (title.toLowerCase().includes(q) || file.includes(q.replace(/\s+/g, "-"))) {
      hits.push({
        slug: file.replace(/\.md$/, ""),
        title,
        url: `https://encyclopeptide.com/articles/${file.replace(/\.md$/, "")}/`,
      });
    }
    if (hits.length >= limit) break;
  }
  return hits;
}
