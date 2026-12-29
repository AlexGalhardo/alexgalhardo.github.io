import { readFileSync } from "node:fs";
import { join } from "node:path";

const filesToCheck = [
  "src/pages/index.astro",
  "src/layouts/Layout.astro",
  "src/styles/global.css",
  "src/scripts/terminal-app.ts",
];

const errors: string[] = [];

for (const rel of filesToCheck) {
  const full = join(process.cwd(), rel);
  const content = readFileSync(full, "utf8");
  if (/bg-gradient-to-.*from-(?:purple|violet|indigo)/.test(content)) {
    errors.push(`${rel}: disallowed purple/indigo gradient detected`);
  }
  if (/bg-clip-text/.test(content)) {
    errors.push(`${rel}: disallowed gradient text (bg-clip-text) detected`);
  }
  if (/feTurbulence/.test(content)) {
    errors.push(`${rel}: disallowed SVG feTurbulence noise detected`);
  }
}

if (errors.length > 0) {
  for (const e of errors) console.error(`LINT FAIL: ${e}`);
  process.exit(1);
}

console.log("LINT PASS: Source templates adhere to Phosphor Terminal & Impeccable craft rules.");
