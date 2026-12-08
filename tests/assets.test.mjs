import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

const REQUIRED_ASSETS = [
  "assets/img/logos/logo-full.webp",
  "assets/img/logos/logo-nav.webp",
  "assets/img/logos/logo-footer.webp",
  "assets/img/featured/hero.webp",
  "assets/img/featured/featured-chicken.webp",
  "assets/img/featured/featured-mozzarella.webp",
  "assets/img/featured/featured-jalapeno.webp",
  "assets/img/brand/food-truck.jpg",
  "assets/img/brand/hero-food.jpg",
  "assets/img/brand/journey-1.jpg",
  "assets/img/brand/journey-2.jpg",
  "assets/img/brand/mission.jpg",
  "assets/img/brand/vision.jpg",
  "assets/img/menu/bacon-wrapped-hotdog.jpg",
  "assets/img/menu/cheesy-jalapeno-bombs.jpg",
  "assets/img/menu/chocolate-milkshake.jpg",
  "assets/img/menu/fattys-bacon-original.jpg",
  "assets/img/menu/fattys-fries-supreme.jpg",
  "assets/img/menu/fattys-nacho-supreme.jpg",
  "assets/img/menu/fattys-original.jpg",
  "assets/img/menu/fattys-special.jpg",
  "assets/img/menu/mozzarella-sticks.jpg",
  "assets/img/menu/strawberry-milkshake.jpg",
  "assets/img/menu/vanilla-milkshake.jpg",
  "assets/img/menu/xl-hot-honey-chicken.jpg",
  "assets/svg/checkered.svg",
  "assets/svg/ribbon-checker.svg",
  "assets/svg/wave-gold.svg",
  "README.md"
];

test("all 28 required local assets and README exist and are non-empty", () => {
  for (const rel of REQUIRED_ASSETS) {
    const abs = path.join(ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Missing required asset: ${rel}`);
    const stat = fs.statSync(abs);
    assert.ok(stat.size > 0, `Asset is empty: ${rel}`);
  }
});

test("README clearly labels FATTYS-EXPERIMENTAL-VERSION-1 and isolation", () => {
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  assert.match(readme, /FATTYS-EXPERIMENTAL-VERSION-1/);
  assert.match(readme, /localStorage/);
});
