import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");

const CSS_FILES = [
  "css/tokens.css",
  "css/components.css",
  "css/public.css",
  "css/portal.css"
];

test("all 4 modular CSS files and js/shell.js exist", () => {
  for (const rel of [...CSS_FILES, "js/shell.js"]) {
    const abs = path.join(ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Missing file: ${rel}`);
    assert.ok(fs.statSync(abs).size > 200, `File unexpectedly small: ${rel}`);
  }
});

test("tokens.css declares core accessibility, overflow, cursor, [hidden], and motion-off rules", () => {
  const tokens = fs.readFileSync(path.join(ROOT, "css/tokens.css"), "utf8");
  assert.match(tokens, /overflow-x:\s*clip/);
  assert.match(tokens, /:focus-visible/);
  assert.match(tokens, /cursor:\s*pointer/);
  assert.match(tokens, /\[hidden\]\s*\{[^}]*display:\s*none\s*!important/i, "F1: Missing [hidden] display:none !important reset");
  assert.match(tokens, /html\.motion-off/);
  assert.match(tokens, /--red-deep:\s*#760f0f/i);
  assert.match(tokens, /--cream:\s*#fffaee/i);
  assert.match(tokens, /--diner-gold:\s*#f5a600/i);
});

test("portal.js scopes franchisee supply orders by branch, validates proof images, and shell.js closes portal modals on Escape", () => {
  const portalSrc = fs.readFileSync(path.join(ROOT, "js/portal.js"), "utf8");
  const shellSrc = fs.readFileSync(path.join(ROOT, "js/shell.js"), "utf8");
  const publicSrc = fs.readFileSync(path.join(ROOT, "js/public.js"), "utf8");
  const adminHtml = fs.readFileSync(path.join(ROOT, "admin-portal.html"), "utf8");
  const franchiseeHtml = fs.readFileSync(path.join(ROOT, "franchisee-portal.html"), "utf8");
  assert.match(portalSrc, /getSupplyOrdersByBranch\s*\(\s*branchName\s*\)/, "F2: Franchisee portal must filter supply orders by branchName");
  assert.match(portalSrc, /sanitizeProofImageUrl/, "F3: Admin proof modal must sanitize proofImg URL");
  assert.match(shellSrc, /initGlobalKeys\s*\(\s*\)\s*;[\s\S]*Fattys\.SHELL|openModal[\s\S]*ensureGlobalKeys/, "F4: Escape key handler must be active for portal modals without initPublicShell");
  assert.match(publicSrc, /tile\.openstreetmap\.org/, "ordernow.html map must use OpenStreetMap tiles without API key watermark");
  assert.doesNotMatch(publicSrc, /basemaps\.cartocdn\.com/, "Remove API-key-gated Carto basemap");
  assert.match(adminHtml, /portal-sidebar-close/);
  assert.match(adminHtml, /portal-sidebar-backdrop/);
  assert.match(franchiseeHtml, /portal-sidebar-close/);
  assert.match(franchiseeHtml, /portal-sidebar-backdrop/);
});

test("no literal colors or font-family outside tokens.css, no transition: all, and no 100vw", () => {
  for (const rel of CSS_FILES) {
    const css = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(stripped, /transition\s*:\s*[^;]*\ball\b/i, `Found transition: all in ${rel}`);
    assert.doesNotMatch(stripped, /\b100vw\b/i, `Found 100vw in ${rel}`);
    if (rel !== "css/tokens.css") {
      assert.doesNotMatch(stripped, /#[0-9a-fA-F]{3,8}\b/, `Found literal hex color outside tokens.css in ${rel}`);
      assert.doesNotMatch(stripped, /\brgba?\s*\(/i, `Found literal rgb/rgba outside tokens.css in ${rel}`);
      for (const m of stripped.matchAll(/font-family\s*:\s*([^;]+)/gi)) {
        const val = m[1].trim();
        assert.match(val, /^(var\(--|inherit\b)/i, `Found literal font-family "${val}" outside tokens.css in ${rel}`);
      }
    }
  }
});

test("all JS files pass node --check, contain zero alert() calls, and zero em dashes", () => {
  const jsDir = path.join(ROOT, "js");
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js"));
  assert.ok(files.includes("shell.js"), "js/shell.js missing");
  for (const f of files) {
    const abs = path.join(jsDir, f);
    execFileSync(process.execPath, ["--check", abs], { stdio: "pipe" });
    const src = fs.readFileSync(abs, "utf8");
    assert.doesNotMatch(src, /\balert\s*\(/, `Found alert() in js/${f}`);
    assert.doesNotMatch(src, /—/, `Found em dash in js/${f}`);
  }
});
