import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");

function createBrowserContext(initialStorage = {}) {
  const map = new Map(Object.entries(initialStorage));
  const localStorage = {
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, val) { map.set(String(key), String(val)); },
    removeItem(key) { map.delete(key); },
    clear() { map.clear(); },
    key(i) { return Array.from(map.keys())[i] ?? null; },
    get length() { return map.size; }
  };
  const windowObj = { localStorage };
  const context = vm.createContext({
    window: windowObj,
    localStorage,
    console,
    Date,
    Math,
    JSON
  });
  for (const rel of ["js/data.js", "js/store.js"]) {
    const abs = path.join(ROOT, rel);
    const code = fs.readFileSync(abs, "utf8");
    vm.runInContext(code, context, { filename: rel });
  }
  return { Fattys: windowObj.Fattys, storageMap: map };
}

test("canonical catalog contains exact 12 dishes, 19 commissary items, 2 branches, and APP_LABEL", () => {
  const { Fattys } = createBrowserContext();
  assert.equal(Fattys.DATA.APP_LABEL, "FATTYS-EXPERIMENTAL-VERSION-1");
  assert.equal(Fattys.DATA.BRANCHES.length, 2);
  assert.equal(Fattys.DATA.MENU_ITEMS.length, 12);
  assert.equal(Fattys.DATA.COMMISSARY_ITEMS.length, 19);
  const original = Fattys.DATA.MENU_ITEMS.find((i) => i.title === "Fatty's Original");
  assert.equal(original.price, 200);
  const beef = Fattys.DATA.COMMISSARY_ITEMS.find((i) => i.name === "Ground Beef");
  assert.equal(beef.price, 450);
  const chickenPatty = Fattys.DATA.COMMISSARY_ITEMS.find((i) => i.name === "Chicken Patty");
  assert.equal(chickenPatty.price, 50);
  assert.equal(Fattys.DATA.FRIES_COMBO.price, 30);
});

test("corrupt localStorage JSON recovers cleanly and unknown item falls back to Fatty's Original", () => {
  const { Fattys } = createBrowserContext({
    fattys_v2_cart: "{bad json",
    fattys_v2_menu_items: "not-an-array",
    fattys_v2_franchisees: "<<<"
  });
  Fattys.STORE.init();
  assert.deepEqual(Fattys.STORE.getCart(), []);
  assert.equal(Fattys.STORE.getMenuItems().length, 12);
  assert.equal(Fattys.STORE.getFranchisees().length, 2);
  const fallback = Fattys.STORE.findMenuItem("nonexistent-slug");
  assert.equal(fallback.title, "Fatty's Original");
});

test("cart merges matching notes, separates distinct notes, and setBranch preserves cart items", () => {
  const { Fattys } = createBrowserContext();
  Fattys.STORE.init();
  Fattys.STORE.setBranch("gentri");
  Fattys.STORE.addToCart({ slug: "fattys-original", title: "Fatty's Original", priceNum: 200, img: "assets/img/menu/fattys-original.jpg", note: "", qty: 1 });
  Fattys.STORE.addToCart({ slug: "fattys-original", title: "Fatty's Original", priceNum: 200, img: "assets/img/menu/fattys-original.jpg", note: "", qty: 2 });
  Fattys.STORE.addToCart({ slug: "fattys-original", title: "Fatty's Original", priceNum: 200, img: "assets/img/menu/fattys-original.jpg", note: "No pickles", qty: 1 });
  assert.equal(Fattys.STORE.getCart().length, 2);
  assert.equal(Fattys.STORE.getCartCount(), 4);
  assert.equal(Fattys.STORE.getCartSubtotal(), 800);

  Fattys.STORE.setBranch("arca-south");
  assert.equal(Fattys.STORE.getBranch().id, "arca-south");
  assert.equal(Fattys.STORE.getCartCount(), 4);

  Fattys.STORE.updateCartQty(0, -3);
  assert.equal(Fattys.STORE.getCart().length, 1);
  assert.equal(Fattys.STORE.getCart()[0].note, "No pickles");
});

test("Tuesday pickup on General Trias defaults to Wednesday and rejects Tuesday submissions", () => {
  const { Fattys } = createBrowserContext();
  Fattys.STORE.init();
  const tuesday = new Date("2026-12-08T12:00:00");
  assert.equal(Fattys.STORE.getDefaultPickupDate("gentri", tuesday), "2026-12-09");
  assert.equal(Fattys.STORE.getDefaultPickupDate("arca-south", tuesday), "2026-12-08");

  const tuesCheck = Fattys.STORE.validatePickupSlot("gentri", "2026-12-08", "18:00");
  assert.equal(tuesCheck.ok, false);
  assert.match(tuesCheck.reason, /Tuesday/i);

  const wedCheck = Fattys.STORE.validatePickupSlot("gentri", "2026-12-09", "18:00");
  assert.equal(wedCheck.ok, true);

  const earlyGenTri = Fattys.STORE.validatePickupSlot("gentri", "2026-12-09", "15:30");
  assert.equal(earlyGenTri.ok, false);

  const arcaThuLate = Fattys.STORE.validatePickupSlot("arca-south", "2026-12-10", "21:30");
  assert.equal(arcaThuLate.ok, false);

  const arcaFriLate = Fattys.STORE.validatePickupSlot("arca-south", "2026-12-11", "21:30");
  assert.equal(arcaFriLate.ok, true);
});

test("Admin menu and commissary mutations persist and reflect immediately", () => {
  const { Fattys } = createBrowserContext();
  Fattys.STORE.init();

  Fattys.STORE.saveMenuItem("fattys-original", { price: 215, available: false });
  const updated = Fattys.STORE.findMenuItem("fattys-original");
  assert.equal(updated.price, 215);
  assert.equal(updated.available, false);

  const createdDish = Fattys.STORE.addMenuItem({
    title: "Truffle Smash Burger",
    category: "burger",
    price: 310,
    desc: "Smashed beef patty with truffle aioli and melted cheddar.",
    allergens: "Wheat, dairy, egg.",
    isNew: true
  });
  assert.equal(Fattys.STORE.getMenuItems().length, 13);
  assert.equal(Fattys.STORE.findMenuItem(createdDish.slug).price, 310);

  Fattys.STORE.saveCommissaryItem("ground-beef", { price: 480, inStock: false });
  const beef = Fattys.STORE.getCommissaryItems().find((c) => c.id === "ground-beef");
  assert.equal(beef.price, 480);
  assert.equal(beef.inStock, false);

  Fattys.STORE.addCommissaryItem({ name: "Truffle Oil", category: "dairy-sauces", unit: "Per 250 ml", price: 390 });
  assert.equal(Fattys.STORE.getCommissaryItems().length, 20);
});

test("portal authentication enforces active franchisee status and scopes newly created franchisees", () => {
  const { Fattys } = createBrowserContext();
  Fattys.STORE.init();

  const adminRes = Fattys.STORE.authenticatePortal("admin@fattysdiner.ph", "Fattys2026");
  assert.equal(adminRes.ok, true);
  assert.equal(adminRes.user.role, "admin");

  const fr = Fattys.STORE.addFranchisee({
    branch: "Alabang Town Center Branch",
    name: "Paolo Reyes",
    email: "alabang@fattysdiner.ph",
    password: "pass1234"
  });
  const loginNew = Fattys.STORE.authenticatePortal("alabang@fattysdiner.ph", "pass1234");
  assert.equal(loginNew.ok, true);
  assert.equal(loginNew.user.role, "franchisee");
  assert.equal(loginNew.user.branch, "Alabang Town Center Branch");
  assert.equal(loginNew.user.name, "Paolo Reyes");

  Fattys.STORE.updateFranchisee(fr.id, { status: "inactive" });
  const loginBlocked = Fattys.STORE.authenticatePortal("alabang@fattysdiner.ph", "pass1234");
  assert.equal(loginBlocked.ok, false);
  assert.match(loginBlocked.error, /inactive/i);
});

test("orders, commissary prep summary, inquiries, and resetDemoData work end to end", () => {
  const { Fattys, storageMap } = createBrowserContext();
  Fattys.STORE.init();

  const custOrder = Fattys.STORE.createCustomerOrder({
    customer: "Ana Reyes",
    phone: "09171234567",
    email: "ana@ust.edu.ph",
    branch: "Ayala Malls Arca South, Taguig",
    pickupDate: "2026-12-08",
    pickupTime: "18:30",
    payment: "GCash / Maya / QRPh",
    proofSummary: "Ref: 88291033",
    proofImg: "",
    items: [{ title: "Fatty's Original", qty: 2, lineTotal: 400 }],
    totalNum: 400
  });
  assert.match(custOrder.id, /^#FAD-\d{4}$/);
  assert.equal(Fattys.STORE.getCustomerOrders()[0].id, custOrder.id);

  const supplyOrder = Fattys.STORE.createSupplyOrder({
    branch: "Taguig City Branch",
    deliveryDate: "2026-12-10",
    notes: "Deliver before 9 AM",
    items: [{ id: "ground-beef", name: "Ground Beef", unit: "Per kg", qty: 5, lineTotal: 2250 }],
    totalNum: 2250
  });
  assert.match(supplyOrder.id, /^#SO-\d{4}$/);
  const prep = Fattys.STORE.getCommissaryPrepSummary();
  const beefPrep = prep.find((p) => p.name === "Ground Beef");
  assert.ok(beefPrep && beefPrep.qty >= 5);

  const inq = Fattys.STORE.createCustomerInquiry({
    name: "Leo Cruz",
    email: "leo@example.com",
    topic: "Catering / Events",
    message: "Do you accept food truck bookings for campus fairs?"
  });
  assert.match(inq.id, /^#CI-\d{3}$/);
  assert.equal(Fattys.STORE.getCustomerInquiries()[0].id, inq.id);

  // Every persisted key uses fattys_v2_ prefix
  for (const key of storageMap.keys()) {
    assert.ok(key.startsWith("fattys_v2_"), `Unexpected storage key prefix: ${key}`);
  }

  Fattys.STORE.resetDemoData();
  assert.equal(Fattys.STORE.getMenuItems().length, 12);
  assert.equal(Fattys.STORE.getCommissaryItems().length, 19);
});

test("F2: getSupplyOrdersByBranch isolates orders to the logged-in franchisee branch", () => {
  const { Fattys } = createBrowserContext();
  Fattys.STORE.init();
  const gentriOrders = Fattys.STORE.getSupplyOrdersByBranch("General Trias, Cavite Branch");
  assert.ok(gentriOrders.length > 0);
  assert.ok(gentriOrders.every((o) => o.branch === "General Trias, Cavite Branch"));
  assert.equal(Fattys.STORE.getSupplyOrdersByBranch("Alabang Town Center Branch").length, 0);
});

test("F3: notifications escape user-supplied HTML and sanitizeProofImageUrl rejects unsafe URLs", () => {
  const { Fattys } = createBrowserContext();
  Fattys.STORE.init();

  Fattys.STORE.createCustomerInquiry({
    name: '<img src=x onerror="alert(1)">',
    email: "x@example.com",
    topic: "<b>Topic</b>",
    message: "Test"
  });
  Fattys.STORE.createCustomerOrder({
    customer: "<script>bad()</script>",
    branch: "<i>Branch</i>",
    items: [],
    totalNum: 200
  });
  Fattys.STORE.createSupplyOrder({
    branch: "<svg onload=1>",
    deliveryDate: "2026-12-10",
    items: [],
    totalNum: 500
  });

  const texts = Fattys.STORE.getNotifications().slice(0, 3).map((n) => n.text).join("\n");
  assert.doesNotMatch(texts, /<img|<script|<svg|<i>|<b>/i);
  assert.match(texts, /&lt;img/);
  assert.match(texts, /&lt;script/);
  assert.match(texts, /&lt;svg/);

  assert.equal(
    Fattys.STORE.sanitizeProofImageUrl("data:image/png;base64,iVBORw0KGgo="),
    "data:image/png;base64,iVBORw0KGgo="
  );
  assert.equal(Fattys.STORE.sanitizeProofImageUrl('data:image/svg+xml;base64,PHN2Zz4='), "");
  assert.equal(Fattys.STORE.sanitizeProofImageUrl('javascript:alert(1)'), "");
  assert.equal(Fattys.STORE.sanitizeProofImageUrl('" onerror="alert(1)'), "");
});
