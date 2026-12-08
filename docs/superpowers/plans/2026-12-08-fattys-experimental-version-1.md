# FATTYS-EXPERIMENTAL-VERSION-1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fresh, standalone, zero-build 13-page website for Fatty's American Diner labeled `FATTYS-EXPERIMENTAL-VERSION-1` in `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1`, preserving Fatty's retro-diner aesthetic and all customer, franchisee, and admin systems with restrained motion and zero edits to `C:\Users\J30N\School Stuff\fattys-app`.

**Architecture:** Classic multi-page HTML5 + modular CSS3 (`tokens.css`, `components.css`, `public.css`, `portal.css`) + modular deferred vanilla JS (`data.js`, `store.js`, `shell.js`, `public.js`, `portal.js`) attached to `window.Fattys`, backed by isolated `fattys_v2_*` `localStorage` keys and self-contained local images/SVGs so pages work via both `file://` (Chromium) and any local HTTP server.

**Tech Stack:** HTML5, CSS3 custom properties, Vanilla JavaScript (ES2020, classic `<script defer>`), Leaflet `1.9.4` (Carto Voyager / OSM tiles), Google Fonts (`Anton`, `Alumni Sans`, `Anybody`), Node.js `node:test` verification suite.

**Spec:** [fattys-diner-design.md](file:///C:/Users/J30N/.gemini/antigravity/brain/a0357a0c-6204-453f-9b9b-14f387000c61/fattys-diner-design.md)

## Global Constraints

- Target directory: `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1`.
- Strict isolation: NEVER modify, edit, rename, or delete any file in `C:\Users\J30N\School Stuff\fattys-app` (front-end or back-end) or in `C:\Users\J30N\Downloads\FATTYS code-20261208T063044Z-1-001`. Copy image files read-only into `assets/img/`.
- App label: Label the app `FATTYS-EXPERIMENTAL-VERSION-1` in `<meta name="application-name">`, page `<title>`, subtle footer version tag, portal sidebar label, and `README.md`.
- Storage isolation: Every `localStorage` key uses prefix `fattys_v2_`.
- Zero-build `file://` compatibility: Never use `<script type="module">`; load classic `<script defer>` scripts sharing `window.Fattys`.
- Visual tokens & hygiene: Every color and font declared in `css/tokens.css` `:root`; no literal hex/rgb colors or font-family outside `tokens.css`; never `transition: all`; never animate `width`, `height`, `top`, `left`; `overflow-x: clip` on `html` and `body`; `minmax(0, 1fr)` on image-bearing grid tracks; explicit `width`/`height` (or `aspect-ratio`) on every `<img>`; hero `<img>` has `fetchpriority="high"` and never `loading="lazy"`; inline SVG icons (no Font Awesome CDN); no em dashes (`—`), emoji, or `window.alert()` in UI code.
- Motion: Restrained GPU-only animations (`180ms-420ms`) active by default even when Windows reports `prefers-reduced-motion: reduce`, controlled by an explicit footer `Motion: On / Off` toggle (`html.motion-off`, stored in `fattys_v2_motion`).
- Accessibility & responsive reflow: WCAG AA contrast (`4.5:1` body, `3:1` large/UI boundaries), visible `:focus-visible`, `cursor: pointer` on enabled controls, 44px minimum tap targets, labeled mobile `Menu` toggle, Escape-closable drawers/modals, and 3-state responsive reflow (desktop `>960px`, tablet `641-960px`, phone `<=640px`).

## Review Focus

1. **General Trias Tuesday pickup handling (`2026-12-08` is Tuesday):** Selecting General Trias on a Tuesday pre-selects the next open day (Wednesday) with a visible amber notice and one-click switch to Arca South; choosing any Tuesday for General Trias blocks submission with inline error text. (Pinned in Task 2 & Task 4)
2. **Corrupt `localStorage` or unknown `?item=` query param:** Malformed JSON in any `fattys_v2_*` key or an unknown `product-detail.html?item=` slug falls back cleanly to seeded defaults / `Fatty's Original` with zero uncaught errors. (Pinned in Task 2)
3. **Live Admin-to-Storefront and Admin-to-Franchisee catalog sync:** Admin menu price/availability updates and newly added dishes reflect immediately on `menu.html` and `product-detail.html` (blocking unavailable adds); Admin commissary price/out-of-stock updates and new items reflect immediately on `franchisee-portal.html` (disabling out-of-stock steppers). (Pinned in Task 2, Task 4 & Task 5)
4. **Inactive franchisee lockout and dynamic branch login scope:** Deactivating a franchisee in Admin Portal blocks login on `portal-login.html` with an inline message; a newly created active franchisee logs into `franchisee-portal.html` scoped to its own branch and owner name without changing public storefront branches. (Pinned in Task 2 & Task 5)
5. **Asset integrity, isolation guard, and static/UI hygiene:** Every image and SVG referenced across HTML/JS exists locally, no file in `fattys-app` is modified, zero horizontal overflow across 1280px/820px/390px viewports, and zero console errors during interactive click-through. (Pinned in Task 1, Task 3 & Task 6)

---

### Task 1: Project Scaffold, Read-Only Asset Copy, Custom SVGs & README

**Files:**
- Create: `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1\README.md`
- Create: `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1\docs\superpowers\plans\2026-12-08-fattys-experimental-version-1.md`
- Create: `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1\assets\svg\checkered.svg`
- Create: `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1\assets\svg\ribbon-checker.svg`
- Create: `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1\assets\svg\wave-gold.svg`
- Copy (read-only from `C:\Users\J30N\School Stuff\fattys-app\frontend\img\`):
  - `assets/img/logos/`: `logo-full.webp`, `logo-nav.webp`, `logo-footer.webp`
  - `assets/img/featured/`: `hero.webp`, `featured-chicken.webp`, `featured-mozzarella.webp`, `featured-jalapeno.webp`
  - `assets/img/brand/`: `food-truck.jpg`, `hero-food.jpg`, `journey-1.jpg`, `journey-2.jpg`, `mission.jpg`, `vision.jpg`
  - `assets/img/menu/`: all 12 `.jpg` menu photos (`bacon-wrapped-hotdog.jpg`, `cheesy-jalapeno-bombs.jpg`, `chocolate-milkshake.jpg`, `fattys-bacon-original.jpg`, `fattys-fries-supreme.jpg`, `fattys-nacho-supreme.jpg`, `fattys-original.jpg`, `fattys-special.jpg`, `mozzarella-sticks.jpg`, `strawberry-milkshake.jpg`, `vanilla-milkshake.jpg`, `xl-hot-honey-chicken.jpg`)
- Test: `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1\tests\assets.test.mjs`

**Interfaces:**
- Produces: Self-contained `assets/img/` (25 real Fatty's images) and `assets/svg/` (3 bespoke SVG diner accents) consumed by `js/data.js`, CSS, and all 13 HTML pages.

- [ ] **Step 1:** Create project directory structure and copy the 25 real Fatty's image files read-only from `C:\Users\J30N\School Stuff\fattys-app\frontend\img\` into `assets/img/{logos,featured,brand,menu}/`.
- [ ] **Step 2:** Write `assets/svg/checkered.svg` (seamless deep-crimson `#760f0f` and cream `#fffaee` two-row diner checker tile), `assets/svg/ribbon-checker.svg` (gold-edged thin checker strip), and `assets/svg/wave-gold.svg` (subtle diner-gold `#f5a600` melted-cheese curve accent).
- [ ] **Step 3:** Write `README.md` documenting `FATTYS-EXPERIMENTAL-VERSION-1`, how to open directly or serve locally (`npx serve` / `python -m http.server`), demo credentials, and isolation note. Copy this plan to `docs/superpowers/plans/2026-12-08-fattys-experimental-version-1.md`.
- [ ] **Step 4:** Write and run `tests/assets.test.mjs` asserting all 28 asset files exist and are non-zero bytes, plus verify `git -C "C:\Users\J30N\School Stuff\fattys-app" status --short` shows zero changes.
  - Run: `node --test tests/assets.test.mjs`
  - Expected: All asset assertions PASS; `fattys-app` git status clean.

---

### Task 2: Canonical Data Catalog (`js/data.js`) & State Engine (`js/store.js`)

**Files:**
- Create: `js/data.js`
- Create: `js/store.js`
- Test: `tests/store.test.mjs`

**Interfaces:**
- Consumes: Asset paths from Task 1 (`assets/img/...`).
- Produces:
  - `window.Fattys.DATA`: `{ APP_LABEL: "FATTYS-EXPERIMENTAL-VERSION-1", BRAND, BRANCHES, MENU_CATEGORIES, MENU_ITEMS, FRIES_COMBO, COMMISSARY_CATEGORIES, COMMISSARY_ITEMS, FEATURED_SLUGS, REVIEWS, createSeedData(todayDate) }`
  - `window.Fattys.STORE`:
    - `init()`, `resetDemoData()`
    - `getMotion()`, `setMotion(mode)`
    - `getBranch()`, `setBranch(branchId)` (preserves cart)
    - `getCart()`, `addToCart({ slug, title, priceNum, img, note, qty })`, `updateCartQty(index, delta)`, `clearCart()`, `getCartCount()`, `getCartSubtotal()`
    - `getMenuItems()`, `findMenuItem(slugOrTitle)`, `saveMenuItem(slug, { price, available })`, `addMenuItem({ title, category, price, desc, allergens, badges, isNew })`
    - `getCommissaryItems()`, `saveCommissaryItem(id, { price, inStock })`, `addCommissaryItem({ name, category, unit, price })`
    - `getBranchSchedule(branchId, dateISO)`, `getDefaultPickupDate(branchId, todayDate)`, `validatePickupSlot(branchId, dateISO, timeHHMM)`
    - `getCustomerOrders()`, `createCustomerOrder(payload)`, `updateCustomerOrderStatus(orderId, status)`
    - `getSupplyOrders()`, `createSupplyOrder(payload)`, `updateSupplyOrderStatus(orderId, status)`, `getCommissaryPrepSummary()`
    - `getFranchisees()`, `addFranchisee({ branch, name, email, password })`, `updateFranchisee(id, { branch, name, email, status })`
    - `authenticatePortal(email, password)`, `getPortalUser()`, `logoutPortal()`
    - `getFranchiseInquiries()`, `updateFranchiseInquiryStatus(id, status)`
    - `getCustomerInquiries()`, `createCustomerInquiry({ name, email, topic, message })`, `updateCustomerInquiryStatus(id, status)`
    - `getNotifications()`, `addNotification(text)`, `clearNotifications()`

- [ ] **Step 1:** Write `tests/store.test.mjs` using `node:test` and `vm` (with an in-memory `localStorage` mock) testing:
  - Canonical counts: 12 menu items (exact prices `₱120-₱280`), 19 commissary items (`₱50-₱700`), 2 branches.
  - Corrupt JSON recovery in `fattys_v2_*` keys and fallback lookup for unknown `findMenuItem("nonexistent")` (Review Focus #2).
  - Cart add/merge-by-note, qty increment/removal, and `setBranch()` preserving existing cart items.
  - `getDefaultPickupDate("gentri", new Date("2026-12-08T12:00:00"))` returns `"2026-12-09"` (Wednesday), `validatePickupSlot("gentri", "2026-12-08", "18:00")` returns `{ ok: false, reason }` (closed Tuesday), `validatePickupSlot("gentri", "2026-12-09", "18:00")` returns `{ ok: true }`, and Arca South Mon–Thu vs Fri–Sun bounds (`21:00` vs `22:00`) (Review Focus #1).
  - Admin `saveMenuItem` / `addMenuItem` and `saveCommissaryItem` / `addCommissaryItem` persist and affect getters immediately (Review Focus #3).
  - `authenticatePortal`: `admin@fattysdiner.ph` -> admin, active franchisee -> branch-scoped franchisee, inactive franchisee -> `{ ok: false, error }`, newly created franchisee -> logs in with its branch & name (Review Focus #4).
  - `createCustomerOrder`, `createSupplyOrder`, `getCommissaryPrepSummary()`, `createCustomerInquiry`, and `resetDemoData()`.
- [ ] **Step 2:** Run `node --test tests/store.test.mjs` to verify failure before implementation.
- [ ] **Step 3:** Implement `js/data.js` with all canonical data from `FATTYS code` (exact item names, prices, descriptions, ingredients/allergens, 19 commissary supplies, 12 reviews, contact info `0954 176 4119` / `fattysamericandiner@gmail.com`, franchising Google Form URL, and relative-date demo seed factory).
- [ ] **Step 4:** Implement `js/store.js` fulfilling every method and Review Focus invariant above with safe JSON parsing and zero external dependencies.
- [ ] **Step 5:** Run `node --test tests/store.test.mjs` and confirm all tests PASS.

---

### Task 3: Design System CSS (`css/*.css`) & Shared Shell (`js/shell.js`)

**Files:**
- Create: `css/tokens.css`
- Create: `css/components.css`
- Create: `css/public.css`
- Create: `css/portal.css`
- Create: `js/shell.js`
- Test: `tests/static-audit.test.mjs`

**Interfaces:**
- Consumes: `window.Fattys.DATA`, `window.Fattys.STORE`, SVG paths from Task 1.
- Produces:
  - Complete CSS design system (tokens, layout, shared chrome, public page styles, portal styles, restrained motion classes, `html.motion-off` override, 3-state breakpoints).
  - `window.Fattys.ICONS`: crisp inline SVG icon helpers (`bag`, `menu`, `close`, `chevronDown`, `chevronLeft`, `chevronRight`, `plus`, `minus`, `check`, `search`, `pin`, `clock`, `calendar`, `star`, `user`, `bell`, `home`, `cart`, `truck`, `layers`, `inbox`, `logout`, `spark`, `burger`, `hotdog`, `fries`, `shake`, `facebook`, `instagram`, `tiktok`, `external`, `copy`, `print`).
  - `window.Fattys.SHELL`: `initPublicShell(activeNav)`, `renderHeader(activeNav)`, `renderFooter()`, `openCartDrawer()`, `closeCartDrawer()`, `syncCartUI()`, `openBranchPickerModal(onPicked)`, `showToast(message, tone)`, `openConfirmModal({ title, message, confirmLabel, onConfirm })`, `initScrollReveal()`, `formatPeso(amount)`, `escapeHtml(str)`.

- [ ] **Step 1:** Write `css/tokens.css` declaring all Fatty's colors (`#760f0f`, `#4e0808`, `#C92828`, `#fffaee`, `#f5ecc6`, `#f8f4ea`, `#ffffff`, `#29241e`, `#5c5146`, `#f5a600`, plus accessible status badge foreground/background tokens verified for >=4.5:1 AA contrast), font families (`Anton`, `Alumni Sans`, `Anybody`), fluid type scale (`clamp()`), spacing scale, radii, selective shadows, base reset (`overflow-x: clip` on `html` & `body`, `cursor: pointer` on enabled controls, `:focus-visible` ring), and restrained motion tokens + `html.motion-off` overrides. Verify color pairings with `antislop-human/contrast-check.py`!
- [ ] **Step 2:** Write `css/components.css` for sticky transparent-to-crimson navbar, labeled mobile navigation drawer (`Menu` button, 44px tap targets), right-side shopping bag drawer, Quick Branch Picker modal, confirm/CRUD/proof modals, inline toast stack, checkered diner dividers, footer (3-column Fatty's brand + Quick Links + Information + `FATTYS-EXPERIMENTAL-VERSION-1` version tag + `Motion: On / Off` toggle + portal login button), and reusable form/button/badge primitives.
- [ ] **Step 3:** Write `css/public.css` for Home (splash loader, full-bleed 1280x800-fit SAVORY hero with layered typography + burger centerpiece, interactive Featured Showcase, Partner With Us split, calm hover-pausable Customer Love marquee), Menu (promo slider, search bar, sticky category rail, responsive card grid with `minmax(0, 1fr)`), Product Detail (split layout, qty stepper, allergen accordion, burger fries combo highlight, notes), About (split hero, Who We Are, Our Journey timeline, 2x2 Mission & Vision), Order Now (Leaflet map + right pickup panel + inline branch switch confirm), Checkout (2-column contact/order + pickup date/time/payment proof upload + confirmation receipt card), and Info pages (Locations, FAQs + inquiry box, Terms, Privacy).
- [ ] **Step 4:** Write `css/portal.css` for split Portal Login (with demo credential quick-fill pills), crimson diner sidebar + warm cream workspace, KPI grid, operational split tables with responsive scroll wrappers, 70/30 Commissary Order Supplies layout, expandable receipt/packing-slip rows, status filter tabs, notification/profile popovers, and Admin CRUD + Payment Proof viewer modals.
- [ ] **Step 5:** Implement `js/shell.js` providing shared header/footer injection (so all 10 public pages stay DRY and navigation stays 100% consistent), cart drawer rendering with live qty controls & branch display, Quick Branch Picker modal, reusable confirm modal (Escape-closable), toast stack, footer Motion toggle syncing `html.motion-off`, and one-shot `IntersectionObserver` scroll-reveal (ensuring elements remain visible if JS is disabled via `html.js-ready` scoping!).
- [ ] **Step 6:** Write and run `tests/static-audit.test.mjs` verifying zero literal hex/rgb colors or font-family outside `tokens.css`, zero `transition: all`, zero `window.alert(`, zero em dashes (`—`) in UI strings, and valid JS syntax via `node --check`.
  - Run: `node --test tests/static-audit.test.mjs`
  - Expected: All static hygiene and syntax assertions PASS.

---

### Task 4: Public Storefront Pages & Controller (`js/public.js` + 10 HTML Pages)

**Files:**
- Create: `index.html`, `menu.html`, `product-detail.html`, `about.html`, `ordernow.html`, `checkout.html`, `locations.html`, `faqs.html`, `terms.html`, `privacy.html`
- Create: `js/public.js`
- Test: `tests/html-audit.test.mjs`

**Interfaces:**
- Consumes: `window.Fattys.DATA`, `window.Fattys.STORE`, `window.Fattys.ICONS`, `window.Fattys.SHELL`, Leaflet `1.9.4` (on `ordernow.html`).
- Produces: Complete customer storefront covering browsing, search, item detail & combo customization, interactive branch map, pickup checkout with Tuesday handling and payment proof upload, branch info, FAQs + inquiry submission to Admin Portal, and clean legal pages.

- [ ] **Step 1:** Implement `js/public.js` with clean page initializers gated by root page `data-page` attribute:
  - `initHome()`: once-per-session `900ms` splash loader (click/Esc skip), interactive 3-item Featured Showcase (arrow/dot/keyboard controls, `View Details`, quick `+ Add` using branch picker if needed), Customer Love marquee (duplicated seamlessly for smooth drift when motion is on; pauses on hover/focus).
  - `initMenu()`: 3-slide promo slider (auto-advance paused on hover, arrows, dots, swipe), live search input filtering items across sections with honest empty state + clear button, dynamic rendering of all 5 category groups from `STORE.getMenuItems()` (reflecting Admin price/availability overrides and newly added dishes!), sticky scroll-spy category rail, quick `+` add (opens Quick Branch Picker if no branch chosen), card click -> `product-detail.html?item=<slug>`.
  - `initProductDetail()`: loads item by `?item=` slug (or fallback to `Fatty's Original`), live price/availability check, qty stepper, `Ingredients + Allergens` accordion, conditional burger `+₱30.00` Fatty's French Fries combo toggle scaling with qty, notes textarea, Add to Bag button -> saves cart and opens Cart Drawer.
  - `initOrderNow()`: Leaflet map with Carto Voyager tiles (`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png`), custom crimson burger pins and popups, branch search filter, PICK-UP cards showing live branch schedule, inline branch-switch confirmation view, smooth map pan, sets branch preserving cart, and routes to `menu.html` (or `checkout.html` if `?return=checkout`).
  - `initCheckout()`: renders selected branch (with `Change store?` linking to `ordernow.html?return=checkout`), live cart summary + empty cart state, real-time Contact Info validation (name, 10–11 digit phone, standard email), smart `Pickup Date` + `Pickup Time` validation (auto-selects Wednesday with amber notice + 1-click `Switch to Arca South` if GenTri on Tuesday; blocks any manually selected Tuesday for GenTri; validates branch hours window), Payment Method toggle (`GCash / Maya / QRPh` ref + file upload preview vs `Credit or Debit Card` brand + optional 4 digits + checkbox), `Confirm Your Order?` modal, creates `#FAD-XXXX` in `STORE`, displays confirmation receipt card with Copy Order # and Print Receipt, and clears cart.
  - `initLocations()`: renders branch cards with 1-click `Select for Pickup` button (sets branch & goes to `menu.html`) and `View on Map` link.
  - `initFaqs()`: wires `#customer-inquiry-form` -> validates, calls `STORE.createCustomerInquiry(...)`, shows inline success confirmation banner, and resets form.
- [ ] **Step 2:** Write `index.html`, `menu.html`, `product-detail.html`, `about.html`, `ordernow.html`, `checkout.html`, `locations.html`, `faqs.html`, `terms.html`, and `privacy.html` (all with `<html lang="en">`, unique `<title>` including `FATTYS-EXPERIMENTAL-VERSION-1`, `<meta name="application-name" content="FATTYS-EXPERIMENTAL-VERSION-1">`, semantic landmarks, single `<h1>`, explicit `width`/`height` on `<img>`, `fetchpriority="high"` on Home hero `<img>`, zero bracket placeholders, zero em dashes).
- [ ] **Step 3:** Write and run `tests/html-audit.test.mjs` scanning all HTML files to verify: every local `src`/`href` target exists on disk, zero `<script type="module">`, zero Font Awesome CDN links, zero `[bracketed placeholders]`, zero em dashes (`—`), single `<h1>` per page, `lang="en"`, and `FATTYS-EXPERIMENTAL-VERSION-1` label present.
  - Run: `node --test tests/html-audit.test.mjs`
  - Expected: All public HTML audit checks PASS.

---

### Task 5: Portal Login, Franchisee Portal & Admin Portal (`js/portal.js` + 3 Portal HTML Pages)

**Files:**
- Create: `portal-login.html`, `franchisee-portal.html`, `admin-portal.html`
- Create: `js/portal.js`
- Update: `tests/html-audit.test.mjs` (extend coverage to all 13 pages)

**Interfaces:**
- Consumes: `window.Fattys.DATA`, `window.Fattys.STORE`, `window.Fattys.ICONS`, `window.Fattys.SHELL`.
- Produces: Complete portal authentication, Franchisee supply ordering and order history, and Admin operational dashboard, order management, payment proof modal, live catalog/menu editing + creation modals, and franchisee/inquiry management.

- [ ] **Step 1:** Implement `js/portal.js`:
  - `initPortalLogin()`: form validation, 1-click demo credential fill pills (`admin@fattysdiner.ph`, `taguig@fattysdiner.ph`, `gentri@fattysdiner.ph`), `STORE.authenticatePortal(email, password)` enforcing active status check for franchisees, routing Admin -> `admin-portal.html` and Franchisee -> `franchisee-portal.html`, plus inline `Forgot Password?` notice.
  - Shared portal chrome (`initPortalChrome()`): sidebar tab switcher, mobile sidebar toggle drawer, topbar notifications popover (live count + Clear All), topbar profile popover (logged-in user info + `Reset Demo Data` confirm modal + `Log Out`).
  - `initFranchiseePortal()`: scopes greeting and branch name to logged-in franchisee (`Taguig City Branch`, `General Trias, Cavite Branch`, or Admin-created branch), Dashboard 3 KPIs (`Active Orders`, `Next Delivery Date`, `Monthly Spend`), Recent Supply Orders, Quick Reorder Staples (increments item & jumps to Order Supplies), 19-item (+ Admin-added) Order Supplies catalog with search/category filters, out-of-stock lockout synced from Admin, sticky Order Summary + Preferred Delivery Date + Notes + `Confirm Supply Order` modal -> creates `#SO-XXXX` and opens Order History, and Order History status filter tabs (`All | Pending | Approved | Dispatched | Delivered`) + expandable itemized receipts.
  - `initAdminPortal()`: Dashboard 4 live KPIs (`Pending Supply Orders`, `Deliveries Due Today`, `Pending Customer Orders`, `New Inquiries`), Incoming Supply Orders Queue, live aggregated `Today's Commissary Prep Summary` computed from pending/approved orders, Supply Orders tab (status filter tabs, date filter, live status select syncing to Franchisee Portal, expandable Packing Slips), Customer Orders tab (status + date filters, in-page Payment Proof Viewer modal showing uploaded screenshot or card/ref summary, live status select), Commissary & Menu tab (inline price + in-stock/available save rows with toast feedback, working `+ Add Supply Item` modal, working `+ Add Menu Dish` modal syncing live to `menu.html`), and Franchisees & Inquiries tab (Active Franchisees with working `+ Create Franchisee Account` & `Manage` edit/activate/deactivate modals, Franchise Inquiries with 5-state dropdown including `Declined`, Customer Inquiries with expandable message accordion + live unread badges in sidebar and sub-tabs).
- [ ] **Step 2:** Write `portal-login.html`, `franchisee-portal.html`, and `admin-portal.html` with `FATTYS-EXPERIMENTAL-VERSION-1` labels, clean accessible markup, responsive table scroll wrappers, and zero placeholder brackets.
- [ ] **Step 3:** Run full automated Node test suite (`assets`, `store`, `static-audit`, `html-audit`).
  - Run: `node --test tests/*.test.mjs`
  - Expected: 100% PASS across all 13 HTML pages, stylesheets, and JS modules.

---

### Task 6: Live Local HTTP Verification & End-to-End Browser Click-Through

**Files:**
- Verification only (no product source edits unless fixing issues found during verification).

**Interfaces:**
- Verifies all 13 pages live in a real Chromium browser across desktop (`1280x800`), tablet (`820x1024`), and mobile (`390x844`).

- [ ] **Step 1:** Serve `C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1` on a temporary local HTTP port (e.g., `http://127.0.0.1:4173`).
- [ ] **Step 2:** Use the `browser` subagent to open and visually/interactively verify:
  - Desktop (`1280x800`): Home splash fade & hero fit above the fold, Featured Showcase arrows/quick-add, footer `Motion: On / Off` toggle, Menu search & scroll-spy, Product Detail `+₱30` Fries Combo + notes -> Cart Drawer, Order Now Leaflet map + branch switch confirm, Checkout Tuesday GenTri smart date handling + Arca South switch + GCash/Card order submission -> `#FAD-XXXX` receipt, FAQs inquiry submit, Portal Login demo fills, Franchisee supply order submit -> Order History receipt expand, Admin Dashboard KPIs + Proof Viewer modal + Menu price/availability edit + Add Dish modal + Manage Franchisee modal.
  - Mobile (`390x844`): Home, Menu, Checkout, and Admin Portal — confirm zero horizontal scroll (`scrollWidth <= innerWidth`), readable typography, labeled `Menu` drawer opening/closing, and 44px tap targets.
  - Console check: zero uncaught JS errors and zero failed image/SVG requests across all visited pages.
- [ ] **Step 3:** Fix any visual, responsive, contrast, or interactive issue found, re-run `node --test tests/*.test.mjs`, and re-verify in browser.
- [ ] **Step 4:** Stop the temporary local server and run `git -C "C:\Users\J30N\School Stuff\fattys-app" status --short` to prove zero files were touched in `fattys-app`.
