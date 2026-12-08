(function (global) {
  "use strict";

  const Fattys = (global.Fattys = global.Fattys || {});

  function svg(paths, cls = "icon") {
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  const ICONS = {
    bag: (c) => svg('<path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>', c),
    menu: (c) => svg('<path d="M4 7h16M4 12h16M4 17h16"/>', c),
    close: (c) => svg('<path d="M18 6 6 18M6 6l12 12"/>', c),
    chevronDown: (c) => svg('<path d="m6 9 6 6 6-6"/>', c),
    chevronLeft: (c) => svg('<path d="m15 18-6-6 6-6"/>', c),
    chevronRight: (c) => svg('<path d="m9 18 6-6-6-6"/>', c),
    arrowLeft: (c) => svg('<path d="M19 12H5m7-7-7 7 7 7"/>', c),
    plus: (c) => svg('<path d="M12 5v14M5 12h14"/>', c),
    minus: (c) => svg('<path d="M5 12h14"/>', c),
    check: (c) => svg('<path d="M20 6 9 17l-5-5"/>', c),
    search: (c) => svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', c),
    pin: (c) => svg('<path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>', c),
    clock: (c) => svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', c),
    calendar: (c) => svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>', c),
    star: (c) => `<svg class="${c || "icon"}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5-4.7-4.6 6.5-.9L12 2.5z"/></svg>`,
    user: (c) => svg('<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>', c),
    bell: (c) => svg('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>', c),
    home: (c) => svg('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/>', c),
    cart: (c) => svg('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.5h10.8L20 7H6"/>', c),
    truck: (c) => svg('<rect x="2" y="6" width="13" height="11" rx="1"/><path d="M15 9h4l3 3v5h-7V9z"/><circle cx="6.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>', c),
    layers: (c) => svg('<path d="m12 3 9 4.5-9 4.5-9-4.5L12 3z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>', c),
    inbox: (c) => svg('<path d="M3 12h5l2 3h4l2-3h5"/><path d="M5 5h14l2 7v7H3v-7l2-7z"/>', c),
    logout: (c) => svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>', c),
    upload: (c) => svg('<path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 20h16"/>', c),
    copy: (c) => svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', c),
    print: (c) => svg('<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M6 14h12v7H6z"/>', c),
    spark: (c) => svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>', c),
    burger: (c) => svg('<path d="M4 11h16a8 8 0 0 0-16 0z"/><path d="M3 14.5h18"/><path d="M5 18h14a2 2 0 0 0 2-2v-.5H3v.5a2 2 0 0 0 2 2z"/>', c),
    hotdog: (c) => svg('<rect x="4" y="8" width="16" height="8" rx="4"/><path d="M7 12c1.5-1.5 3 1.5 4.5 0s3 1.5 4.5 0"/>', c),
    fries: (c) => svg('<path d="M6 10h12l-1.5 10h-9L6 10z"/><path d="M8.5 10V4M12 10V3M15.5 10V5"/>', c),
    shake: (c) => svg('<path d="M7 10h10l-1.2 10H8.2L7 10z"/><path d="M6 10a6 6 0 0 1 12 0"/><path d="M13 4 15 2"/>', c),
    facebook: (c) => svg('<path d="M14 9h3V6h-3c-2.2 0-3 1.3-3 3v2H8v3h3v7h3v-7h3l1-3h-4V9z"/>', c),
    instagram: (c) => svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/>', c),
    tiktok: (c) => svg('<path d="M14 4v10a4 4 0 1 1-3-3.9V13"/><path d="M14 4c.8 2.4 2.5 4 5 4.2"/>', c)
  };

  Fattys.ICONS = ICONS;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPeso(amount) {
    return Fattys.STORE.formatPeso(amount);
  }

  function applyMotionPreference() {
    const mode = Fattys.STORE.getMotion();
    document.documentElement.classList.toggle("motion-off", mode === "off");
    document.querySelectorAll("[data-motion-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(mode === "on"));
      btn.textContent = mode === "on" ? "Motion: On" : "Motion: Off";
    });
  }

  function initToastContainer() {
    let stack = document.getElementById("fattys-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "fattys-toast-stack";
      stack.className = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(message, tone = "info") {
    const stack = initToastContainer();
    const item = document.createElement("div");
    item.className = `toast-item${tone === "error" ? " error" : ""}`;
    item.innerHTML = `<span>${escapeHtml(message)}</span>`;
    stack.appendChild(item);
    requestAnimationFrame(() => item.classList.add("visible"));
    setTimeout(() => {
      item.classList.remove("visible");
      setTimeout(() => item.remove(), 260);
    }, 3000);
  }

  function renderHeader(activeNav) {
    const host = document.getElementById("site-header");
    if (!host) return;
    const isActive = (key) => (activeNav === key ? " active" : "");
    host.className = "site-header";
    host.innerHTML = `
      <a class="skip-link" href="#main-content">Skip to content</a>
      <nav class="container navbar-inner" aria-label="Main navigation">
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-expanded="false" aria-controls="mobile-nav-panel">
            ${ICONS.menu("icon")}
            <span>Menu</span>
          </button>
          <ul class="nav-links-left">
            <li><a class="nav-link${isActive("home")}" href="index.html">Home</a></li>
            <li><a class="nav-link${isActive("menu")}" href="menu.html">Menu</a></li>
            <li><a class="nav-link${isActive("about")}" href="about.html">About</a></li>
            <li><a class="nav-link${isActive("locations")}" href="locations.html">Locations</a></li>
          </ul>
        </div>
        <a class="nav-brand" href="index.html" aria-label="Fatty's American Diner Home">
          <img src="assets/img/logos/logo-nav.webp" alt="Fatty's American Diner" width="160" height="52">
        </a>
        <div class="nav-links-right">
          <a class="nav-link nav-cta${isActive("ordernow")}" href="ordernow.html">Order Now</a>
          <button type="button" class="cart-trigger" id="open-cart-btn" aria-label="Open shopping bag">
            ${ICONS.bag("icon")}
            <span class="cart-badge" data-cart-badge>0</span>
          </button>
        </div>
      </nav>
      <div class="mobile-nav-panel" id="mobile-nav-panel" hidden>
        <ul class="mobile-nav-list">
          <li><a class="${isActive("home")}" href="index.html">Home</a></li>
          <li><a class="${isActive("menu")}" href="menu.html">Menu</a></li>
          <li><a class="${isActive("about")}" href="about.html">About Us</a></li>
          <li><a class="${isActive("locations")}" href="locations.html">Locations &amp; Hours</a></li>
          <li><a class="${isActive("ordernow")}" href="ordernow.html">Order Pickup</a></li>
          <li><a class="${isActive("faqs")}" href="faqs.html">FAQs &amp; Inquiries</a></li>
        </ul>
      </div>
    `;

    const mobileBtn = document.getElementById("mobile-menu-toggle");
    const mobilePanel = document.getElementById("mobile-nav-panel");
    if (mobileBtn && mobilePanel) {
      mobileBtn.addEventListener("click", () => {
        const isOpen = mobilePanel.classList.toggle("open");
        mobilePanel.hidden = !isOpen;
        mobileBtn.setAttribute("aria-expanded", String(isOpen));
      });
      window.addEventListener("resize", () => {
        if (window.innerWidth > 780 && mobilePanel.classList.contains("open")) {
          mobilePanel.classList.remove("open");
          mobilePanel.hidden = true;
          mobileBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    const updateScroll = () => {
      host.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    const { BRAND, APP_LABEL } = Fattys.DATA;
    host.className = "site-footer";
    host.innerHTML = `
      <div class="container footer-top">
        <div class="footer-brand">
          <a href="index.html" aria-label="Fatty's American Diner Home">
            <img src="assets/img/logos/logo-footer.webp" alt="Fatty's American Diner" width="196" height="105" loading="lazy">
          </a>
          <p class="footer-tagline">${escapeHtml(BRAND.tagline)}</p>
          <div class="footer-socials">
            <a href="${BRAND.socials.facebook}" target="_blank" rel="noopener noreferrer" aria-label="Facebook">${ICONS.facebook("icon")}</a>
            <a href="${BRAND.socials.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${ICONS.instagram("icon")}</a>
            <a href="${BRAND.socials.tiktok}" target="_blank" rel="noopener noreferrer" aria-label="TikTok">${ICONS.tiktok("icon")}</a>
          </div>
        </div>
        <div class="footer-col">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="index.html">Home</a></li>
            <li><a href="menu.html">Menu</a></li>
            <li><a href="about.html">About Us</a></li>
            <li><a href="ordernow.html">Order Now</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Information</h3>
          <ul>
            <li><a href="faqs.html">FAQs &amp; Inquiries</a></li>
            <li><a href="locations.html">Locations &amp; Hours</a></li>
            <li><a href="terms.html">Terms &amp; Conditions</a></li>
            <li><a href="privacy.html">Privacy Policy</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="container footer-bottom-inner">
          <div class="footer-meta">
            <span>${escapeHtml(BRAND.copyright)}</span>
            <span class="version-pill">${escapeHtml(APP_LABEL)}</span>
          </div>
          <div class="footer-controls">
            <button type="button" class="motion-toggle-btn" data-motion-toggle aria-pressed="true">Motion: On</button>
            <a href="portal-login.html" class="portal-login-btn" aria-label="Franchisee and Admin Portal Login">
              ${ICONS.user("icon-sm")}
              <span>Portal Login</span>
            </a>
          </div>
        </div>
      </div>
    `;

    host.querySelector("[data-motion-toggle]")?.addEventListener("click", () => {
      const next = Fattys.STORE.getMotion() === "on" ? "off" : "on";
      Fattys.STORE.setMotion(next);
      applyMotionPreference();
      showToast(next === "on" ? "Animations turned on." : "Animations turned off.");
    });
  }

  let drawerEl = null;
  let backdropEl = null;
  let activeModalEl = null;
  let globalKeysBound = false;

  function ensureCartDrawer() {
    if (drawerEl) return;
    backdropEl = document.createElement("div");
    backdropEl.className = "drawer-backdrop";
    backdropEl.id = "cart-backdrop";

    drawerEl = document.createElement("aside");
    drawerEl.className = "cart-drawer";
    drawerEl.id = "cart-drawer";
    drawerEl.setAttribute("aria-label", "Shopping Bag");
    drawerEl.setAttribute("aria-hidden", "true");
    drawerEl.innerHTML = `
      <div class="cart-drawer-header">
        <h2>YOUR BAG</h2>
        <button type="button" class="icon-close-btn" id="close-cart-btn" aria-label="Close shopping bag">
          ${ICONS.close("icon")}
        </button>
      </div>
      <div class="cart-drawer-items" id="cart-drawer-items"></div>
      <div class="cart-drawer-footer">
        <div class="drawer-branch-bar">
          <span>Pickup: <strong id="drawer-branch-name">Select a branch</strong></span>
          <a href="ordernow.html">Change</a>
        </div>
        <div class="drawer-subtotal-row">
          <span>Subtotal</span>
          <strong id="drawer-subtotal">₱ 0.00</strong>
        </div>
        <div class="drawer-actions">
          <button type="button" class="btn btn-primary" id="drawer-checkout-btn">Proceed to Checkout</button>
          <a href="menu.html" class="btn btn-ghost btn-sm">Add More Items</a>
        </div>
      </div>
    `;
    document.body.appendChild(backdropEl);
    document.body.appendChild(drawerEl);

    backdropEl.addEventListener("click", closeCartDrawer);
    document.getElementById("close-cart-btn")?.addEventListener("click", closeCartDrawer);
    document.getElementById("drawer-checkout-btn")?.addEventListener("click", () => {
      if (Fattys.STORE.getCartCount() === 0) return;
      if (!Fattys.STORE.getBranch()) {
        closeCartDrawer();
        openBranchPickerModal(() => {
          window.location.href = "checkout.html";
        });
        return;
      }
      window.location.href = "checkout.html";
    });
  }

  function openCartDrawer() {
    ensureCartDrawer();
    syncCartUI();
    drawerEl.classList.add("open");
    drawerEl.setAttribute("aria-hidden", "false");
    backdropEl.classList.add("open");
    document.getElementById("close-cart-btn")?.focus();
  }

  function closeCartDrawer() {
    if (!drawerEl) return;
    drawerEl.classList.remove("open");
    drawerEl.setAttribute("aria-hidden", "true");
    backdropEl?.classList.remove("open");
  }

  function syncCartUI() {
    const count = Fattys.STORE.getCartCount();
    document.querySelectorAll("[data-cart-badge]").forEach((el) => {
      el.textContent = String(count);
    });

    const listEl = document.getElementById("cart-drawer-items");
    const subtotalEl = document.getElementById("drawer-subtotal");
    const branchEl = document.getElementById("drawer-branch-name");
    const checkoutBtn = document.getElementById("drawer-checkout-btn");
    if (!listEl || !subtotalEl) return;

    const branch = Fattys.STORE.getBranch();
    if (branchEl) {
      branchEl.textContent = branch ? `Fatty's, ${branch.shortName}` : "Not selected yet";
    }

    const cart = Fattys.STORE.getCart();
    if (cart.length === 0) {
      listEl.innerHTML = `
        <div class="drawer-empty">
          <p>Your bag is empty. Pick a smash burger or side from the menu to start your pickup order.</p>
          <a href="menu.html" class="btn btn-primary btn-sm">Browse Menu</a>
        </div>
      `;
      subtotalEl.textContent = formatPeso(0);
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    if (checkoutBtn) checkoutBtn.disabled = false;
    listEl.innerHTML = cart
      .map((item, idx) => {
        const line = (Number(item.priceNum) || 0) * (item.qty || 1);
        const noteHtml = item.note ? `<span class="drawer-item-note">Note: ${escapeHtml(item.note)}</span>` : "";
        return `
          <div class="drawer-item" data-cart-index="${idx}">
            <img class="drawer-item-thumb" src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}" width="60" height="60">
            <div class="drawer-item-info">
              <strong class="drawer-item-title">${escapeHtml(item.title)}</strong>
              ${noteHtml}
            </div>
            <div class="drawer-item-controls">
              <span class="drawer-item-price">${formatPeso(line)}</span>
              <div class="qty-mini">
                <button type="button" data-qty-delta="-1" aria-label="Decrease quantity of ${escapeHtml(item.title)}">−</button>
                <span>${item.qty || 1}</span>
                <button type="button" data-qty-delta="1" aria-label="Increase quantity of ${escapeHtml(item.title)}">+</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    subtotalEl.textContent = formatPeso(Fattys.STORE.getCartSubtotal());

    listEl.querySelectorAll(".drawer-item").forEach((row) => {
      const idx = Number(row.dataset.cartIndex);
      row.querySelectorAll("[data-qty-delta]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Fattys.STORE.updateCartQty(idx, Number(btn.dataset.qtyDelta));
          syncCartUI();
          document.dispatchEvent(new CustomEvent("fattys:cart-updated"));
        });
      });
    });
  }

  function closeModal() {
    if (!activeModalEl) return;
    activeModalEl.classList.remove("open");
    const target = activeModalEl;
    activeModalEl = null;
    setTimeout(() => target.remove(), 200);
  }

  function openModal({ title, bodyHtml, actionsHtml, onMount }) {
    ensureGlobalKeys();
    closeModal();
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <h2 class="modal-title">${escapeHtml(title)}</h2>
          <button type="button" class="icon-close-btn on-light" data-modal-close aria-label="Close dialog">
            ${ICONS.close("icon")}
          </button>
        </div>
        <div class="modal-content">${bodyHtml}</div>
        ${actionsHtml ? `<div class="modal-actions">${actionsHtml}</div>` : ""}
      </div>
    `;
    document.body.appendChild(overlay);
    activeModalEl = overlay;

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.closest("[data-modal-close]")) {
        closeModal();
      }
    });

    requestAnimationFrame(() => {
      overlay.classList.add("open");
      const firstFocus = overlay.querySelector("input, select, textarea, button:not([data-modal-close])");
      if (firstFocus) firstFocus.focus();
    });

    if (typeof onMount === "function") {
      onMount(overlay, closeModal);
    }
    return overlay;
  }

  function openConfirmModal({ title, message, confirmLabel = "Confirm", cancelLabel = "Go Back", onConfirm }) {
    return openModal({
      title,
      bodyHtml: `<p class="modal-body-text">${escapeHtml(message)}</p>`,
      actionsHtml: `
        <button type="button" class="btn btn-ghost btn-sm" data-modal-close>${escapeHtml(cancelLabel)}</button>
        <button type="button" class="btn btn-primary btn-sm" data-modal-confirm>${escapeHtml(confirmLabel)}</button>
      `,
      onMount(overlay, close) {
        overlay.querySelector("[data-modal-confirm]")?.addEventListener("click", () => {
          close();
          if (typeof onConfirm === "function") onConfirm();
        });
      }
    });
  }

  function openBranchPickerModal(onPicked) {
    const cardsHtml = Fattys.DATA.BRANCHES.map(
      (b) => `
        <button type="button" class="quick-branch-option" data-pick-branch="${b.id}">
          <strong>Fatty's, ${escapeHtml(b.name)} (${escapeHtml(b.type)})</strong>
          <span>${escapeHtml(b.shortAddress)}</span>
          <span>${escapeHtml(b.hoursText)}</span>
        </button>
      `
    ).join("");

    return openModal({
      title: "Choose Pickup Branch",
      bodyHtml: `
        <p class="modal-body-text">Select a pickup store before adding items to your bag. You can change branches anytime.</p>
        <div class="quick-branch-list">${cardsHtml}</div>
      `,
      actionsHtml: `<a href="ordernow.html" class="btn btn-ghost btn-sm">Open Interactive Map</a>`,
      onMount(overlay, close) {
        overlay.querySelectorAll("[data-pick-branch]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const branch = Fattys.STORE.setBranch(btn.dataset.pickBranch);
            close();
            syncCartUI();
            if (branch) {
              showToast(`Pickup branch set to ${branch.shortName}.`);
              if (typeof onPicked === "function") onPicked(branch);
            }
          });
        });
      }
    });
  }

  function initScrollReveal() {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (nodes.length === 0) return;
    if (typeof IntersectionObserver === "undefined" || Fattys.STORE.getMotion() === "off") {
      nodes.forEach((n) => n.classList.add("is-revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    nodes.forEach((n) => observer.observe(n));
  }

  function ensureGlobalKeys() {
    if (globalKeysBound) return;
    globalKeysBound = true;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (activeModalEl) {
          closeModal();
        } else if (drawerEl?.classList.contains("open")) {
          closeCartDrawer();
        }
      }
    });
  }

  function initPublicShell(activeNav) {
    document.documentElement.classList.add("js-ready");
    Fattys.STORE.init();
    renderHeader(activeNav);
    renderFooter();
    applyMotionPreference();
    ensureCartDrawer();
    syncCartUI();
    initScrollReveal();
    ensureGlobalKeys();

    document.getElementById("open-cart-btn")?.addEventListener("click", openCartDrawer);
  }

  Fattys.SHELL = {
    initPublicShell,
    applyMotionPreference,
    renderHeader,
    renderFooter,
    openCartDrawer,
    closeCartDrawer,
    syncCartUI,
    openModal,
    closeModal,
    openConfirmModal,
    openBranchPickerModal,
    showToast,
    initScrollReveal,
    formatPeso,
    escapeHtml
  };
})(window);
