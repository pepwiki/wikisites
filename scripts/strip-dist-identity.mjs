import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Strips machine-local absolute paths (and any identity they carry) from the
 * packages/&#42;/dist build output. Astro's server manifest embeds hrefRoot as a
 * file:// URL pointing at the build machine; on static hosting it is dead
 * weight, but it must never ship. Rewrites file:///…/<repo>/ prefixes to
 * file:///app/ and bare /home/.../<repo> paths to /app.
 */

const REPO_ROOT = path.resolve(fileURLToPath(import.meta.url), "..", "..");
const MARKER = "wikisites";

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else yield p;
  }
}

let files = 0;
let hits = 0;
for (const pkg of ["encp", "wiki"]) {
  const dist = path.join(REPO_ROOT, "packages", pkg, "dist");
  if (!fs.existsSync(dist)) continue;
  for (const file of walk(dist)) {
    const rel = path.extname(file).toLowerCase();
    if (![".mjs", ".js", ".json", ".html", ".ts", ".map"].includes(rel)) continue;
    let src = fs.readFileSync(file, "utf8");
    if (!src.includes(MARKER) && !src.includes("/home/")) continue;
    const before = src;
    src = src.replace(/file:\/\/\/home\/[^"'`\s)]*wikisites\//g, "file:///app/");
    src = src.replace(/(?:file:\/\/)?\/home\/[^"'`\s)]*wikisites/g, "/app");
    if (src !== before) {
      fs.writeFileSync(file, src);
      hits++;
      console.log(`sanitized: ${path.relative(REPO_ROOT, file)}`);
    }
    files++;
  }
}
console.log(`scanned ${files} files, sanitized ${hits}`);
