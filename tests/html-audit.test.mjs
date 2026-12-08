import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

const ALL_PAGES = [
  "index.html",
  "menu.html",
  "product-detail.html",
  "about.html",
  "ordernow.html",
  "checkout.html",
  "locations.html",
  "faqs.html",
  "terms.html",
  "privacy.html",
  "portal-login.html",
  "franchisee-portal.html",
  "admin-portal.html"
];

test("all 13 pages, js/public.js, and js/portal.js exist", () => {
  for (const rel of [...ALL_PAGES, "js/public.js", "js/portal.js"]) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing ${rel}`);
  }
});

test("all 13 HTML pages pass semantics, asset links, isolation, and anti-slop hygiene", () => {
  const titles = new Set();
  for (const file of ALL_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, file), "utf8");
    assert.match(html, /<html\s+lang="en"/i, `Missing lang="en" in ${file}`);
    assert.match(html, /FATTYS-EXPERIMENTAL-VERSION-1/, `Missing app label in ${file}`);
    assert.match(html, /<main\b/i, `Missing <main> in ${file}`);

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(titleMatch, `Missing <title> in ${file}`);
    assert.equal(titles.has(titleMatch[1]), false, `Duplicate <title> "${titleMatch[1]}" in ${file}`);
    titles.add(titleMatch[1]);

    const h1Count = (html.match(/<h1\b/gi) || []).length;
    assert.equal(h1Count, 1, `Expected exactly 1 <h1> in ${file}, found ${h1Count}`);

    assert.doesNotMatch(html, /type\s*=\s*["']module["']/i, `Found ES module script in ${file}`);
    assert.doesNotMatch(html, /font-awesome/i, `Found Font Awesome CDN in ${file}`);
    assert.doesNotMatch(html, /—/, `Found em dash in ${file}`);
    assert.doesNotMatch(
      html,
      /\[(MMM|Applicant|Franchisee|email|closing time|mobile|provider|24 hours|5 years|1 year|X years)/i,
      `Found unresolved bracket placeholder in ${file}`
    );

    // Check every local href/src target exists on disk (allow portal-login.html in Task 5)
    for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/gi)) {
      const raw = m[1].trim();
      if (!raw || raw.startsWith("http") || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) {
        continue;
      }
      const clean = raw.split(/[?#]/)[0];
      if (!clean) continue;
      assert.equal(
        fs.existsSync(path.join(ROOT, clean)),
        true,
        `Broken local reference "${raw}" in ${file}`
      );
    }
  }
});

test("index.html hero image has fetchpriority=high and is not lazy loaded", () => {
  const home = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const heroImg = home.match(/<img[^>]*assets\/img\/featured\/hero\.webp[^>]*>/i);
  assert.ok(heroImg, "Missing hero.webp <img> in index.html");
  assert.match(heroImg[0], /fetchpriority="high"/i);
  assert.doesNotMatch(heroImg[0], /loading="lazy"/i);
});
