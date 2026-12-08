# Fatty's American Diner (FATTYS-EXPERIMENTAL-VERSION-1)

Standalone experimental version 1 of the Fatty's American Diner website, built with plain HTML5, modular CSS3, and vanilla JavaScript backed by browser `localStorage` (`fattys_v2_*` keys).

This folder is completely independent of `fattys-app` and requires no build step, backend server, or database.

## Run Locally

- **Direct open (Chrome, Edge, Brave):** Open `index.html` directly from File Explorer.
- **Local HTTP server (all browsers):**

```powershell
cd C:\Users\J30N\.gemini\antigravity\scratch\FATTYS-EXPERIMENTAL-VERSION-1
python -m http.server 4173
```

Then visit `http://localhost:4173`.

## Pages Included

- Public storefront: `index.html`, `menu.html`, `product-detail.html`, `about.html`, `ordernow.html`, `checkout.html`, `locations.html`, `faqs.html`, `terms.html`, `privacy.html`
- Portals: `portal-login.html`, `franchisee-portal.html`, `admin-portal.html`

## Demo Portal Logins

- Admin: `admin@fattysdiner.ph` (any password with 4+ characters)
- Franchisee (Taguig): `taguig@fattysdiner.ph` (any password with 4+ characters)
- Franchisee (General Trias): `gentri@fattysdiner.ph` (any password with 4+ characters)

Use the profile menu inside either portal to reset seeded demo data at any time.

## Tests

```powershell
node --test tests/*.test.mjs
```
