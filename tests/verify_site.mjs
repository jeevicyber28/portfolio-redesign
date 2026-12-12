import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const script = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");

// 1. Validate unique HTML element IDs
const rawIds = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const uniqueIds = new Set(rawIds);
assert.equal(rawIds.length, uniqueIds.size, "Duplicate HTML IDs found in index.html");
assert.ok(uniqueIds.size >= 20, `Expected at least 20 unique IDs, got ${uniqueIds.size}`);

// 2. Validate internal anchor links point to existing IDs
const anchors = [...html.matchAll(/\bhref=["']#([^"']+)["']/g)].map((m) => m[1]);
for (const anchor of anchors) {
  assert.ok(uniqueIds.has(anchor), `Broken internal anchor #${anchor}`);
}

// 3. Validate external target="_blank" links include rel="noopener"
const blankLinks = [...html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)].map((m) => m[0]);
for (const tag of blankLinks) {
  assert.match(tag, /rel=["'][^"']*noopener/i, `External target=_blank link missing rel=noopener: ${tag}`);
}

// 4. Validate accessibility attributes on interactive modal, menu, and cert cards
assert.match(html, /id=["']lightboxModal["'][^>]*role=["']dialog["'][^>]*aria-modal=["']true["']/);
assert.match(html, /id=["']mobileToggle["'][^>]*aria-expanded=["']false["']/);
const certCount = (html.match(/class=["']cert-item["']/g) || []).length;
const keyboardCertCount = (html.match(/class=["']cert-item["'][^>]*tabindex=["']0["'][^>]*role=["']button["']/g) || []).length;
assert.ok(certCount > 0 && certCount === keyboardCertCount, "All .cert-item cards must support keyboard focus and role=button");

// 5. Validate all <img> tags have alt attributes
const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
for (const img of imgTags) {
  assert.match(img, /\balt=["'][^"']*["']/i, `Image missing alt attribute: ${img}`);
}

// 6. Validate script.js syntax with Node
execFileSync(process.execPath, ["--check", path.join(ROOT, "script.js")], { stdio: "inherit" });
assert.ok(script.includes("legacyCopyText"), "Clipboard fallback helper missing in script.js");

console.log(
  `Verified ${uniqueIds.size} unique IDs, ${anchors.length} anchors, ${blankLinks.length} external links, ${imgTags.length} images, and ${certCount} accessible credential cards.`
);
