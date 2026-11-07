import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/**
 * Packages each packages/mcp/skills/<name>/ into a downloadable zip under
 * packages/encp/public/ai/skills/, plus an index.json manifest for the /ai/
 * pages. Deterministic: zips are rebuilt from source on every run.
 */

const REPO_ROOT = path.resolve(fileURLToPath(import.meta.url), "..", "..");
const SKILLS_DIR = path.join(REPO_ROOT, "packages/mcp/skills");
const OUT_DIR = path.join(REPO_ROOT, "packages/encp/public/ai/skills");

fs.mkdirSync(OUT_DIR, { recursive: true });

function readDescription(skillDir) {
  const src = fs.readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
  const m = src.match(/^description:\s*\n((?:\s+.+\n?)+)/m); // folded block
  if (m) return m[1].split("\n").map((l) => l.trim()).join(" ");
  const one = src.match(/^description:\s*(.+)$/m);
  return one ? one[1].trim() : "";
}

const entries = [];
for (const name of fs.readdirSync(SKILLS_DIR).sort()) {
  const dir = path.join(SKILLS_DIR, name);
  if (!fs.statSync(dir).isDirectory()) continue;
  if (!fs.existsSync(path.join(dir, "SKILL.md"))) continue;
  const out = path.join(OUT_DIR, `${name}.zip`);
  // -X strips extra file attributes for reproducible-ish archives
  execFileSync("zip", ["-r", "-q", "-X", path.resolve(out), "."], { cwd: dir });
  const size = fs.statSync(out).size;
  entries.push({
    name,
    description: readDescription(dir),
    download: `/ai/skills/${name}.zip`,
    sizeBytes: size,
  });
  console.log(`packaged ${name}.zip (${(size / 1024).toFixed(1)} KiB)`);
}

fs.writeFileSync(
  path.join(OUT_DIR, "index.json"),
  JSON.stringify({ generated: new Date().toISOString().slice(0, 10), skills: entries }, null, 2) + "\n",
);
console.log(`wrote index.json with ${entries.length} skills`);
