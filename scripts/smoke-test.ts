import { existsSync, readFileSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PROJECTS } from "../src/data/projects";

const distDir = join(process.cwd(), "dist");
const indexPath = join(distDir, "index.html");

if (!existsSync(indexPath)) {
  console.error("ERROR: dist/index.html not found. Run `bun run build` first.");
  process.exit(1);
}

const html = readFileSync(indexPath, "utf8");
const errors: string[] = [];

// 1. Verify all 10 GitHub repository URLs appear in built HTML
for (const project of PROJECTS) {
  if (!html.includes(project.githubUrl)) {
    errors.push(`Missing GitHub URL in dist/index.html: ${project.githubUrl}`);
  }
}

// 2. Verify all local asset references resolve inside dist/
const assetRegex = /(?:href|src)="(\/(?!\/)[^"#?]+)"/g;
const checkedAssets = new Set<string>();
for (const match of html.matchAll(assetRegex)) {
  const assetPath = match[1];
  if (checkedAssets.has(assetPath)) continue;
  checkedAssets.add(assetPath);
  const resolved = join(distDir, assetPath.replace(/^\//, ""));
  if (!existsSync(resolved)) {
    errors.push(`Broken local asset reference: ${assetPath}`);
  }
}

// 3. Verify essential accessibility & semantic invariants
if (!html.includes('lang="en"')) errors.push("Missing lang attribute on <html>");
if (!html.includes("<main")) errors.push("Missing <main> landmark");
if (!html.includes("skip-link")) errors.push("Missing skip-to-content link");
if (!html.includes("data-scene-3d")) errors.push("Missing 3D canvas element");
if (!html.includes("data-terminal-input")) errors.push("Missing interactive terminal input");

// 4. Compute built asset sizes
function walk(dir: string): { path: string; size: number }[] {
  const out: { path: string; size: number }[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walk(full));
    else out.push({ path: full.slice(distDir.length + 1), size: st.size });
  }
  return out;
}

const files = walk(distDir);
const jsTotal = files.filter((f) => f.path.endsWith(".js")).reduce((s, f) => s + f.size, 0);
const cssTotal = files.filter((f) => f.path.endsWith(".css")).reduce((s, f) => s + f.size, 0);
const htmlSize = statSync(indexPath).size;

console.log(`Checked ${PROJECTS.length} repo URLs and ${checkedAssets.size} local asset references.`);
console.log(
  `Bundle sizes -> HTML: ${(htmlSize / 1024).toFixed(2)} KB | JS: ${(jsTotal / 1024).toFixed(2)} KB | CSS: ${(cssTotal / 1024).toFixed(2)} KB`,
);

if (jsTotal > 80 * 1024) {
  errors.push(`JS payload unexpectedly large: ${(jsTotal / 1024).toFixed(2)} KB`);
}

if (errors.length > 0) {
  for (const err of errors) console.error(`FAIL: ${err}`);
  process.exit(1);
}

console.log("PASS: Static build smoke test succeeded.");
