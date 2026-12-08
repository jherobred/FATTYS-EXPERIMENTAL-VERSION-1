(function (global) {
  "use strict";

  const Fattys = (global.Fattys = global.Fattys || {});

  function requireBranchThen(fn) {
    const branch = Fattys.STORE.getBranch();
    if (branch) {
      fn(branch);
    } else {
      Fattys.SHELL.openBranchPickerModal((picked) => fn(picked));
    }
  }

  /* ========================================================================
     1. HOME PAGE (Splash Loader, 3-Tile Gold Featured Showcase, Marquee)
     ======================================================================== */
  function initHome() {
    // 900ms once-per-session splash loader (click or Escape skips immediately)
    const loader = document.getElementById("page-loader");
    if (loader) {
      const seen = sessionStorage.getItem("fattys_v2_splash");
      if (seen || Fattys.STORE.getMotion() === "off") {
        loader.remove();
      } else {
        sessionStorage.setItem("fattys_v2_splash", "1");
        const dismiss = () => {
          loader.classList.add("hidden");
          setTimeout(() => loader.remove(), 320);
        };
        const timer = setTimeout(dismiss, 900);
        loader.addEventListener("click", () => {
          clearTimeout(timer);
          dismiss();
        });
        document.addEventListener(
          "keydown",
          (e) => {
            if (e.key === "Escape") {
              clearTimeout(timer);
              dismiss();
            }
          },
          { once: true }
        );
      }
    }

    // 3-Tile Gold Featured Carousel (Figma 226:425)
    const featuredRoot = document.getElementById("featured-showcase");
    if (featuredRoot) {
      const allMenu = Fattys.STORE.getMenuItems();
      const items = Fattys.DATA.FEATURED_SLUGS.map(
        (slug) => allMenu.find((m) => m.slug === slug)
      ).filter(Boolean);

      if (items.length > 0) {
        let activeIdx = 0;
        const leftBtn = document.getElementById("featured-side-left");
        const rightBtn = document.getElementById("featured-side-right");
        const leftImg = document.getElementById("featured-left-img");
        const centerImg = document.getElementById("featured-center-img");
        const rightImg = document.getElementById("featured-right-img");
        const badgesEl = document.getElementById("featured-badges");
        const titleEl = document.getElementById("featured-dish-title");
        const priceEl = document.getElementById("featured-dish-price");
        const descEl = document.getElementById("featured-dish-desc");
        const detailLink = document.getElementById("featured-detail-link");
        const addBtn = document.getElementById("featured-add-btn");
        const dotsWrap = document.getElementById("featured-dots");

        const renderDots = () => {
          if (!dotsWrap) return;
          dotsWrap.innerHTML = items
            .map(
              (item, idx) => `
              <button type="button" class="featured-dot${idx === activeIdx ? " active" : ""}" data-feat-idx="${idx}" aria-label="Show ${Fattys.SHELL.escapeHtml(item.title)}"></button>
            `
            )
            .join("");
          dotsWrap.querySelectorAll("[data-feat-idx]").forEach((dot) => {
            dot.addEventListener("click", () => {
              activeIdx = Number(dot.dataset.featIdx);
              renderFeatured(true);
            });
          });
        };

        const renderFeatured = (animate) => {
          const total = items.length;
          const prevItem = items[(activeIdx - 1 + total) % total];
          const currItem = items[activeIdx];
          const nextItem = items[(activeIdx + 1) % total];

          const swap = () => {
            if (leftImg) {
              leftImg.src = prevItem.featuredImg || prevItem.img;
              leftImg.alt = prevItem.title;
            }
            if (centerImg) {
              centerImg.src = currItem.featuredImg || currItem.img;
              centerImg.alt = currItem.title;
            }
            if (rightImg) {
              rightImg.src = nextItem.featuredImg || nextItem.img;
              rightImg.alt = nextItem.title;
            }
            if (badgesEl) {
              badgesEl.innerHTML = (currItem.badges || [])
                .map((b) => `<span class="item-badge ${b.tone}">${Fattys.SHELL.escapeHtml(b.text)}</span>`)
                .join("");
            }
            if (titleEl) titleEl.textContent = currItem.title;
            if (priceEl) priceEl.textContent = Fattys.SHELL.formatPeso(currItem.price);
            if (descEl) descEl.textContent = currItem.featuredDesc || currItem.desc;
            if (detailLink) detailLink.href = `product-detail.html?item=${encodeURIComponent(currItem.slug)}`;
            if (addBtn) {
              addBtn.disabled = !currItem.available;
              addBtn.textContent = currItem.available ? "Add to Bag" : "Currently Unavailable";
            }
            renderDots();
          };

          if (animate && centerImg && Fattys.STORE.getMotion() === "on") {
            centerImg.classList.add("is-swapping");
            setTimeout(() => {
              swap();
              centerImg.classList.remove("is-swapping");
            }, 130);
          } else {
            swap();
          }
        };

        document.getElementById("featured-prev")?.addEventListener("click", () => {
          activeIdx = (activeIdx - 1 + items.length) % items.length;
          renderFeatured(true);
        });
        document.getElementById("featured-next")?.addEventListener("click", () => {
          activeIdx = (activeIdx + 1) % items.length;
          renderFeatured(true);
        });
        leftBtn?.addEventListener("click", () => {
          activeIdx = (activeIdx - 1 + items.length) % items.length;
          renderFeatured(true);
        });
        rightBtn?.addEventListener("click", () => {
          activeIdx = (activeIdx + 1) % items.length;
          renderFeatured(true);
        });

        addBtn?.addEventListener("click", () => {
          const item = items[activeIdx];
          if (!item || !item.available) return;
          requireBranchThen(() => {
            Fattys.STORE.addToCart({
              slug: item.slug,
              title: item.title,
              priceNum: item.price,
              img: item.img,
              qty: 1
            });
            Fattys.SHELL.syncCartUI();
            Fattys.SHELL.openCartDrawer();
          });
        });

        renderFeatured(false);
      }
    }

    // Customer Love Marquee
    const track = document.getElementById("feedback-track");
    if (track) {
      const starsHtml = Array(5).fill(Fattys.ICONS.star("icon-sm")).join("");
      const cardsHtml = Fattys.DATA.REVIEWS.map(
        (r) => `
          <article class="feedback-card">
            <div class="feedback-stars" aria-label="5 out of 5 stars">${starsHtml}</div>
            <p class="feedback-comment">${Fattys.SHELL.escapeHtml(r.comment)}</p>
            <span class="feedback-author">${Fattys.SHELL.escapeHtml(r.author)}</span>
          </article>
        `
      ).join("");
      // Duplicate cards for seamless marquee loop
      track.innerHTML = cardsHtml + cardsHtml;
    }
  }

  /* ========================================================================
     2. MENU PAGE (Promo Slider, Live Search, Scroll-Spy Rail, Dynamic Cards)
     ======================================================================== */
  function initMenu() {
    const promoTrack = document.getElementById("promo-track");
    const promoDots = document.getElementById("promo-dots");
    const allItems = Fattys.STORE.getMenuItems();

    if (promoTrack && promoDots) {
      const promoItems = Fattys.DATA.FEATURED_SLUGS.map(
        (slug) => allItems.find((i) => i.slug === slug)
      ).filter(Boolean);
      let slideIdx = 0;

      promoTrack.innerHTML = promoItems
        .map(
          (item) => `
          <div class="promo-slide">
            <div class="promo-slide-copy">
              <div class="featured-badges">
                ${(item.badges || []).map((b) => `<span class="item-badge ${b.tone}">${Fattys.SHELL.escapeHtml(b.text)}</span>`).join("")}
              </div>
              <h2 class="promo-slide-title">${Fattys.SHELL.escapeHtml(item.title)}</h2>
              <p class="promo-slide-desc">${Fattys.SHELL.escapeHtml(item.featuredDesc || item.desc)}</p>
              <div class="featured-cta-row">
                <a class="btn btn-gold" href="product-detail.html?item=${encodeURIComponent(item.slug)}">Order ${Fattys.SHELL.formatPeso(item.price)}</a>
              </div>
            </div>
            <div class="promo-slide-media">
              <img src="${Fattys.SHELL.escapeHtml(item.featuredImg || item.img)}" alt="${Fattys.SHELL.escapeHtml(item.title)}" width="320" height="230">
            </div>
          </div>
        `
        )
        .join("");

      promoDots.innerHTML = promoItems
        .map(
          (item, i) => `
          <button type="button" class="promo-dot${i === 0 ? " active" : ""}" data-slide-idx="${i}" aria-label="Slide ${i + 1}: ${Fattys.SHELL.escapeHtml(item.title)}"></button>
        `
        )
        .join("");

      const syncPromo = () => {
        promoTrack.style.transform = `translateX(-${slideIdx * 100}%)`;
        promoDots.querySelectorAll(".promo-dot").forEach((d, i) => {
          d.classList.toggle("active", i === slideIdx);
        });
      };

      document.getElementById("promo-prev")?.addEventListener("click", () => {
        slideIdx = (slideIdx - 1 + promoItems.length) % promoItems.length;
        syncPromo();
      });
      document.getElementById("promo-next")?.addEventListener("click", () => {
        slideIdx = (slideIdx + 1) % promoItems.length;
        syncPromo();
      });
      promoDots.querySelectorAll("[data-slide-idx]").forEach((dot) => {
        dot.addEventListener("click", () => {
          slideIdx = Number(dot.dataset.slideIdx);
          syncPromo();
        });
      });

      let timer = setInterval(() => {
        if (Fattys.STORE.getMotion() === "on") {
          slideIdx = (slideIdx + 1) % promoItems.length;
          syncPromo();
        }
      }, 7500);

      const shellEl = promoTrack.closest(".promo-slider-shell");
      shellEl?.addEventListener("mouseenter", () => clearInterval(timer));
      shellEl?.addEventListener("mouseleave", () => {
        timer = setInterval(() => {
          if (Fattys.STORE.getMotion() === "on") {
            slideIdx = (slideIdx + 1) % promoItems.length;
            syncPromo();
          }
        }, 7500);
      });
    }

    // Category Rail + Dynamic Menu Groups + Search
    const railEl = document.getElementById("category-rail");
    const groupsWrap = document.getElementById("menu-groups-wrap");
    const searchInput = document.getElementById("menu-search-input");

    if (railEl) {
      railEl.innerHTML = Fattys.DATA.MENU_CATEGORIES.map(
        (cat, idx) => `
          <button type="button" class="category-btn${idx === 0 ? " active" : ""}" data-cat-target="${cat.id}">
            ${(Fattys.ICONS[cat.icon] || Fattys.ICONS.burger)("icon")}
            <span>${Fattys.SHELL.escapeHtml(cat.label)}</span>
          </button>
        `
      ).join("");
    }

    function renderMenuGroups(queryText) {
      if (!groupsWrap) return;
      const items = Fattys.STORE.getMenuItems();
      const q = String(queryText || "").trim().toLowerCase();
      const filtered = q
        ? items.filter(
            (i) =>
              i.title.toLowerCase().includes(q) ||
              i.desc.toLowerCase().includes(q) ||
              i.category.toLowerCase().includes(q)
          )
        : items;

      if (filtered.length === 0) {
        groupsWrap.innerHTML = `
          <div class="menu-empty-state">
            <h2>No menu items matched "${Fattys.SHELL.escapeHtml(q)}"</h2>
            <p>Try searching for burger, hotdog, fries, mozzarella, or milkshake.</p>
            <button type="button" class="btn btn-primary btn-sm" id="clear-menu-search">Clear Search</button>
          </div>
        `;
        document.getElementById("clear-menu-search")?.addEventListener("click", () => {
          if (searchInput) searchInput.value = "";
          renderMenuGroups("");
        });
        return;
      }

      const sectionsHtml = Fattys.DATA.MENU_CATEGORIES.map((cat) => {
        const list =
          cat.id === "whats-new"
            ? filtered.filter((i) => i.isNew)
            : filtered.filter((i) => i.category === cat.id);
        if (list.length === 0) return "";
        const cardsHtml = list
          .map((item) => {
            const badges = [...(item.badges || [])];
            if (!item.available) badges.unshift({ text: "UNAVAILABLE", tone: "unavailable" });
            return `
              <article class="menu-card${item.available ? "" : " is-unavailable"}" data-dish-slug="${Fattys.SHELL.escapeHtml(item.slug)}">
                <a class="menu-card-link" href="product-detail.html?item=${encodeURIComponent(item.slug)}">
                  <div class="menu-card-media">
                    <img src="${Fattys.SHELL.escapeHtml(item.img)}" alt="${Fattys.SHELL.escapeHtml(item.title)}" width="400" height="300" loading="lazy">
                    <div class="menu-card-badges">
                      ${badges.map((b) => `<span class="item-badge ${b.tone}">${Fattys.SHELL.escapeHtml(b.text)}</span>`).join("")}
                    </div>
                  </div>
                  <div class="menu-card-body">
                    <h3 class="menu-card-title">${Fattys.SHELL.escapeHtml(item.title)}</h3>
                    <p class="menu-card-desc">${Fattys.SHELL.escapeHtml(item.desc)}</p>
                  </div>
                </a>
                <div class="menu-card-footer">
                  <span class="menu-card-price">${Fattys.SHELL.formatPeso(item.price)}</span>
                  <button type="button" class="menu-quick-add" data-quick-add="${Fattys.SHELL.escapeHtml(item.slug)}" ${item.available ? "" : "disabled"} aria-label="Add ${Fattys.SHELL.escapeHtml(item.title)} to bag">
                    ${Fattys.ICONS.plus("icon")}
                  </button>
                </div>
              </article>
            `;
          })
          .join("");
        return `
          <section class="menu-category-group" id="cat-${cat.id}" data-cat-group="${cat.id}">
            <h2 class="menu-group-heading">${Fattys.SHELL.escapeHtml(cat.label)}</h2>
            <div class="menu-cards-grid">${cardsHtml}</div>
          </section>
        `;
      }).join("");

      groupsWrap.innerHTML = sectionsHtml;

      groupsWrap.querySelectorAll("[data-quick-add]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = Fattys.STORE.findMenuItem(btn.dataset.quickAdd);
          if (!item || !item.available) return;
          requireBranchThen(() => {
            Fattys.STORE.addToCart({
              slug: item.slug,
              title: item.title,
              priceNum: item.price,
              img: item.img,
              qty: 1
            });
            Fattys.SHELL.syncCartUI();
            Fattys.SHELL.openCartDrawer();
          });
        });
      });
    }

    renderMenuGroups("");

    searchInput?.addEventListener("input", () => {
      renderMenuGroups(searchInput.value);
    });

    // Scroll-spy + click scroll
    const setActiveCat = (catId) => {
      railEl?.querySelectorAll(".category-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.catTarget === catId);
      });
    };

    railEl?.querySelectorAll(".category-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(`cat-${btn.dataset.catTarget}`);
        if (target) {
          setActiveCat(btn.dataset.catTarget);
          target.scrollIntoView({ behavior: Fattys.STORE.getMotion() === "on" ? "smooth" : "auto", block: "start" });
        }
      });
    });

    window.addEventListener(
      "scroll",
      () => {
        const groups = Array.from(document.querySelectorAll("[data-cat-group]"));
        if (groups.length === 0) return;
        let current = groups[0].dataset.catGroup;
        for (const grp of groups) {
          if (grp.getBoundingClientRect().top <= 200) {
            current = grp.dataset.catGroup;
          }
        }
        setActiveCat(current);
      },
      { passive: true }
    );
  }

  /* ========================================================================
     3. PRODUCT DETAIL PAGE (Item Lookup, Qty, Allergens, +₱30 Fries Combo)
     ======================================================================== */
  function initProductDetail() {
    const param = new URLSearchParams(window.location.search).get("item");
    const item = Fattys.STORE.findMenuItem(param);
    if (!item) return;

    document.title = `${item.title} | Fatty's American Diner (${Fattys.DATA.APP_LABEL})`;

    const imgEl = document.getElementById("detail-img");
    const badgesEl = document.getElementById("detail-badges");
    const titleEl = document.getElementById("detail-title");
    const priceEl = document.getElementById("detail-price");
    const descEl = document.getElementById("detail-desc");
    const allergensEl = document.getElementById("detail-allergens");
    const comboBox = document.getElementById("detail-combo-box");
    const comboBtn = document.getElementById("combo-toggle-btn");
    const qtyValEl = document.getElementById("detail-qty-value");
    const totalEl = document.getElementById("detail-total-price");
    const addBtn = document.getElementById("detail-add-btn");
    const notesEl = document.getElementById("detail-notes");

    if (imgEl) {
      imgEl.src = item.img;
      imgEl.alt = item.title;
    }
    if (titleEl) titleEl.textContent = item.title;
    if (priceEl) priceEl.textContent = Fattys.SHELL.formatPeso(item.price);
    if (descEl) descEl.textContent = item.desc;
    if (allergensEl) allergensEl.textContent = item.allergens;
    if (badgesEl) {
      const badges = [...(item.badges || [])];
      if (!item.available) badges.unshift({ text: "UNAVAILABLE", tone: "unavailable" });
      badgesEl.innerHTML = badges
        .map((b) => `<span class="item-badge ${b.tone}">${Fattys.SHELL.escapeHtml(b.text)}</span>`)
        .join("");
    }

    let qty = 1;
    let includeFries = false;
    const isBurger = item.category === "burger";
    if (comboBox) comboBox.hidden = !isBurger;

    const syncTotal = () => {
      const comboAdd = includeFries ? Fattys.DATA.FRIES_COMBO.price * qty : 0;
      if (qtyValEl) qtyValEl.textContent = String(qty);
      if (totalEl) totalEl.textContent = Fattys.SHELL.formatPeso(item.price * qty + comboAdd);
    };

    if (!item.available && addBtn) {
      addBtn.disabled = true;
      addBtn.textContent = "Currently Unavailable";
    }
    syncTotal();

    comboBtn?.addEventListener("click", () => {
      includeFries = !includeFries;
      comboBtn.classList.toggle("added", includeFries);
      comboBtn.setAttribute("aria-pressed", String(includeFries));
      comboBtn.innerHTML = includeFries
        ? `${Fattys.ICONS.check("icon-sm")} Added`
        : `${Fattys.ICONS.plus("icon-sm")} Add`;
      syncTotal();
    });

    document.getElementById("detail-qty-minus")?.addEventListener("click", () => {
      if (qty > 1) {
        qty -= 1;
        syncTotal();
      }
    });
    document.getElementById("detail-qty-plus")?.addEventListener("click", () => {
      qty += 1;
      syncTotal();
    });

    addBtn?.addEventListener("click", () => {
      if (!item.available) return;
      requireBranchThen(() => {
        Fattys.STORE.addToCart({
          slug: item.slug,
          title: item.title,
          priceNum: item.price,
          img: item.img,
          note: notesEl ? notesEl.value.trim() : "",
          qty
        });
        if (includeFries) {
          Fattys.STORE.addToCart({
            slug: Fattys.DATA.FRIES_COMBO.slug,
            title: Fattys.DATA.FRIES_COMBO.title,
            priceNum: Fattys.DATA.FRIES_COMBO.price,
            img: Fattys.DATA.FRIES_COMBO.img,
            qty
          });
        }
        Fattys.SHELL.syncCartUI();
        Fattys.SHELL.openCartDrawer();
      });
    });
  }

  /* ========================================================================
     4. ORDER NOW PAGE (Leaflet Map + Branch Cards + Switch Confirmation)
     ======================================================================== */
  function initOrderNow() {
    const listEl = document.getElementById("branch-cards-list");
    const selectorView = document.getElementById("branch-selector-view");
    const confirmView = document.getElementById("branch-confirm-view");
    const confirmTargetName = document.getElementById("confirm-branch-target");
    const searchEl = document.getElementById("branch-search");
    const bannerEl = document.getElementById("branch-redirect-banner");
    const returnTarget = new URLSearchParams(window.location.search).get("return") === "checkout"
      ? "checkout.html"
      : "menu.html";

    let map = null;
    const markers = {};
    let pendingBranchId = null;

    if (document.getElementById("leaflet-map") && typeof global.L !== "undefined") {
      map = global.L.map("leaflet-map", { zoomControl: true }).setView([14.445, 120.96], 11);
      global.L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors &copy; CARTO"
      }).addTo(map);

      const pinIcon = global.L.divIcon({
        className: "burger-map-marker",
        html: `<div class="burger-pin-badge">${Fattys.ICONS.burger("icon")}</div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40]
      });

      Fattys.DATA.BRANCHES.forEach((b) => {
        const marker = global.L.marker([b.lat, b.lng], { icon: pinIcon })
          .addTo(map)
          .bindPopup(`<strong>Fatty's, ${Fattys.SHELL.escapeHtml(b.name)}</strong><br>${Fattys.SHELL.escapeHtml(b.shortAddress)}`);
        markers[b.id] = marker;
      });
    }

    function renderBranchCards(filterTerm) {
      if (!listEl) return;
      const current = Fattys.STORE.getBranch();
      const q = String(filterTerm || "").trim().toLowerCase();
      const list = q
        ? Fattys.DATA.BRANCHES.filter(
            (b) => b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q)
          )
        : Fattys.DATA.BRANCHES;

      if (list.length === 0) {
        listEl.innerHTML = `<p class="field-hint">No branches matched "${Fattys.SHELL.escapeHtml(q)}".</p>`;
        return;
      }

      listEl.innerHTML = list
        .map((b) => {
          const isCurrent = current && current.id === b.id;
          return `
            <article class="branch-card${isCurrent ? " active" : ""}" data-branch-id="${b.id}">
              <h2>${Fattys.SHELL.escapeHtml(b.name)}</h2>
              <p>${Fattys.SHELL.escapeHtml(b.shortAddress)} (${Fattys.SHELL.escapeHtml(b.type)})</p>
              <p>${Fattys.SHELL.escapeHtml(b.hoursText)}</p>
              <div>
                <button type="button" class="btn ${isCurrent ? "btn-primary" : "btn-gold"} btn-sm" data-select-branch="${b.id}">
                  ${isCurrent ? "Selected Branch" : "Select Branch"}
                </button>
              </div>
            </article>
          `;
        })
        .join("");

      listEl.querySelectorAll("[data-select-branch]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.selectBranch;
          const target = Fattys.DATA.BRANCHES.find((b) => b.id === id);
          if (!target) return;
          if (map) {
            map.panTo([target.lat, target.lng], { animate: Fattys.STORE.getMotion() === "on", duration: 0.45 });
            markers[id]?.openPopup();
          }
          const currentBranch = Fattys.STORE.getBranch();
          if (currentBranch && currentBranch.id === id) {
            window.location.href = returnTarget;
            return;
          }
          if (currentBranch) {
            pendingBranchId = id;
            if (confirmTargetName) confirmTargetName.textContent = target.name;
            if (selectorView && confirmView) {
              selectorView.hidden = true;
              confirmView.hidden = false;
            }
          } else {
            commitBranchSelection(id);
          }
        });
      });
    }

    function commitBranchSelection(id) {
      const picked = Fattys.STORE.setBranch(id);
      if (!picked) return;
      Fattys.SHELL.syncCartUI();
      if (selectorView && confirmView) {
        confirmView.hidden = true;
        selectorView.hidden = false;
      }
      renderBranchCards(searchEl ? searchEl.value : "");
      if (bannerEl) {
        bannerEl.hidden = false;
        bannerEl.textContent = `Pickup branch set to Fatty's, ${picked.name}. Opening ${returnTarget === "checkout.html" ? "checkout" : "menu"}...`;
      }
      setTimeout(() => {
        window.location.href = returnTarget;
      }, 650);
    }

    document.getElementById("confirm-branch-yes")?.addEventListener("click", () => {
      if (pendingBranchId) {
        const id = pendingBranchId;
        pendingBranchId = null;
        commitBranchSelection(id);
      }
    });

    document.getElementById("confirm-branch-cancel")?.addEventListener("click", () => {
      pendingBranchId = null;
      if (selectorView && confirmView) {
        confirmView.hidden = true;
        selectorView.hidden = false;
      }
    });

    searchEl?.addEventListener("input", () => renderBranchCards(searchEl.value));
    renderBranchCards("");
  }

  /* ========================================================================
     5. CHECKOUT PAGE (Validation, Tuesday Smart Date, Payment Proof, Confirm)
     ======================================================================== */
  function initCheckout() {
    let branch = Fattys.STORE.getBranch() || Fattys.STORE.setBranch("arca-south");

    const branchNameEl = document.getElementById("checkout-branch-name");
    const tuesdayAlert = document.getElementById("tuesday-alert");
    const switchArcaBtn = document.getElementById("switch-arca-btn");
    const pickupDateInput = document.getElementById("pickup-date");
    const pickupTimeInput = document.getElementById("pickup-time");
    const hoursHintEl = document.getElementById("pickup-hours-hint");
    const itemsListEl = document.getElementById("checkout-items-list");
    const subtotalEl = document.getElementById("checkout-subtotal");
    const totalEl = document.getElementById("checkout-total");
    const form = document.getElementById("checkout-form");
    const confirmCard = document.getElementById("order-confirmation-box");

    const nameInput = document.getElementById("customer-name");
    const phoneInput = document.getElementById("customer-phone");
    const emailInput = document.getElementById("customer-email");
    const refInput = document.getElementById("payment-ref-number");
    const proofInput = document.getElementById("payment-proof-file");
    const proofFilename = document.getElementById("payment-proof-filename");
    const proofPreview = document.getElementById("payment-proof-preview");
    const cardBrandEl = document.getElementById("card-brand");
    const cardLast4El = document.getElementById("card-last4");
    const cardCheckEl = document.getElementById("card-confirm-check");
    const ewalletBox = document.getElementById("ewallet-proof-box");
    const cardBox = document.getElementById("card-confirm-box");
    let uploadedProofDataUrl = "";

    function setErr(input, errId, msg) {
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = msg;
      if (input) input.classList.toggle("is-invalid", Boolean(msg));
      return !msg;
    }

    function renderSummary() {
      const cart = Fattys.STORE.getCart();
      if (!itemsListEl || !subtotalEl || !totalEl) return;
      if (cart.length === 0) {
        itemsListEl.innerHTML = `<p class="field-hint">Your bag is currently empty. <a class="inline-link" href="menu.html">Browse the menu</a> to add items.</p>`;
        subtotalEl.textContent = Fattys.SHELL.formatPeso(0);
        totalEl.textContent = Fattys.SHELL.formatPeso(0);
        return;
      }
      itemsListEl.innerHTML = cart
        .map((item) => {
          const line = (Number(item.priceNum) || 0) * (item.qty || 1);
          const note = item.note ? ` (${Fattys.SHELL.escapeHtml(item.note)})` : "";
          return `
            <div class="order-line-row">
              <span>${Fattys.SHELL.escapeHtml(item.title)}${note} × ${item.qty || 1}</span>
              <strong class="tabular-num">${Fattys.SHELL.formatPeso(line)}</strong>
            </div>
          `;
        })
        .join("");
      const sub = Fattys.STORE.getCartSubtotal();
      subtotalEl.textContent = Fattys.SHELL.formatPeso(sub);
      totalEl.textContent = Fattys.SHELL.formatPeso(sub);
    }

    function syncBranchHoursUI(resetDate) {
      branch = Fattys.STORE.getBranch() || Fattys.STORE.setBranch("arca-south");
      if (branchNameEl) branchNameEl.textContent = `Fatty's, ${branch.name}`;

      const today = new Date();
      const todayISO = Fattys.DATA.toISODate(today);
      const todaySched = Fattys.STORE.getBranchSchedule(branch.id, todayISO);
      if (pickupDateInput) {
        pickupDateInput.min = todayISO;
        if (resetDate || !pickupDateInput.value) {
          pickupDateInput.value = Fattys.STORE.getDefaultPickupDate(branch.id, today);
        }
      }

      if (tuesdayAlert) {
        tuesdayAlert.hidden = !(branch.id === "gentri" && todaySched.closed);
      }

      const chosenDate = pickupDateInput?.value || todayISO;
      const sched = Fattys.STORE.getBranchSchedule(branch.id, chosenDate);
      if (hoursHintEl) hoursHintEl.textContent = sched.label;
      if (pickupTimeInput && !sched.closed) {
        pickupTimeInput.min = sched.min;
        pickupTimeInput.max = sched.max;
      }
    }

    switchArcaBtn?.addEventListener("click", () => {
      Fattys.STORE.setBranch("arca-south");
      Fattys.SHELL.syncCartUI();
      syncBranchHoursUI(true);
      setErr(pickupTimeInput, "error-pickup-time", "");
      Fattys.SHELL.showToast("Switched pickup store to Ayala Malls Arca South, Taguig.");
    });

    pickupDateInput?.addEventListener("change", () => {
      syncBranchHoursUI(false);
      validateSlot();
    });

    const validateName = () => {
      const val = (nameInput?.value || "").trim();
      if (!val) return setErr(nameInput, "error-customer-name", "Full name is required.");
      if (/\d/.test(val)) return setErr(nameInput, "error-customer-name", "Full name must contain letters only.");
      if (val.length < 5 || !/^[A-Za-z]+(?:[ '-][A-Za-z]+)+$/.test(val)) {
        return setErr(nameInput, "error-customer-name", "Enter your first and last name (min. 5 letters).");
      }
      return setErr(nameInput, "error-customer-name", "");
    };

    const validatePhone = () => {
      const val = (phoneInput?.value || "").trim();
      if (!val) return setErr(phoneInput, "error-customer-phone", "Contact number is required.");
      if (!/^\d{10,11}$/.test(val)) {
        return setErr(phoneInput, "error-customer-phone", "Enter a 10- to 11-digit mobile number.");
      }
      return setErr(phoneInput, "error-customer-phone", "");
    };

    const validateEmail = () => {
      const val = (emailInput?.value || "").trim();
      if (!val) return setErr(emailInput, "error-customer-email", "Email address is required.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        return setErr(emailInput, "error-customer-email", "Enter a valid email address (for example, name@example.ph).");
      }
      return setErr(emailInput, "error-customer-email", "");
    };

    const validateSlot = () => {
      const res = Fattys.STORE.validatePickupSlot(
        branch.id,
        pickupDateInput?.value || "",
        pickupTimeInput?.value || ""
      );
      return setErr(pickupTimeInput, "error-pickup-time", res.ok ? "" : res.reason);
    };

    const getMethod = () =>
      form?.querySelector('input[name="paymentMethod"]:checked')?.value || "GCash / Maya / QRPh";

    const syncPaymentPanels = () => {
      const isCard = getMethod().toLowerCase().includes("card");
      if (ewalletBox) ewalletBox.hidden = isCard;
      if (cardBox) cardBox.hidden = !isCard;
      setErr(refInput, "error-payment-proof", "");
      setErr(cardLast4El, "error-card-confirm", "");
    };

    const validatePayment = () => {
      const isCard = getMethod().toLowerCase().includes("card");
      if (isCard) {
        const last4 = (cardLast4El?.value || "").trim();
        if (last4 && !/^\d{4}$/.test(last4)) {
          return setErr(cardLast4El, "error-card-confirm", "Last 4 digits must be 4 numbers.");
        }
        if (!cardCheckEl?.checked) {
          return setErr(cardLast4El, "error-card-confirm", "Confirm card payment or terminal payment upon pickup.");
        }
        return setErr(cardLast4El, "error-card-confirm", "");
      }
      const ref = (refInput?.value || "").trim();
      if (!ref) {
        return setErr(refInput, "error-payment-proof", "Enter your GCash, Maya, or QRPh reference number.");
      }
      if (!uploadedProofDataUrl && (!proofInput?.files || proofInput.files.length === 0)) {
        return setErr(refInput, "error-payment-proof", "Upload a screenshot of your payment confirmation.");
      }
      return setErr(refInput, "error-payment-proof", "");
    };

    nameInput?.addEventListener("input", validateName);
    phoneInput?.addEventListener("input", validatePhone);
    emailInput?.addEventListener("input", validateEmail);
    pickupTimeInput?.addEventListener("input", validateSlot);
    form?.querySelectorAll('input[name="paymentMethod"]').forEach((r) =>
      r.addEventListener("change", syncPaymentPanels)
    );

    proofInput?.addEventListener("change", () => {
      const file = proofInput.files?.[0];
      if (!file) return;
      if (proofFilename) proofFilename.textContent = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedProofDataUrl = typeof reader.result === "string" ? reader.result : "";
        if (proofPreview && uploadedProofDataUrl) {
          proofPreview.src = uploadedProofDataUrl;
          proofPreview.hidden = false;
        }
        setErr(refInput, "error-payment-proof", "");
      };
      reader.readAsDataURL(file);
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (Fattys.STORE.getCartCount() === 0) {
        Fattys.SHELL.showToast("Add at least one menu item before placing an order.", "error");
        return;
      }
      const ok =
        validateName() &
        validatePhone() &
        validateEmail() &
        validateSlot() &
        validatePayment();
      if (!ok) return;

      Fattys.SHELL.openConfirmModal({
        title: "Confirm Your Order",
        message: "Once placed, pickup orders move straight to our kitchen queue and cannot be cancelled online. Ready to submit?",
        confirmLabel: "Yes, Place Order",
        onConfirm() {
          const cart = Fattys.STORE.getCart();
          const payment = getMethod();
          const isCard = payment.toLowerCase().includes("card");
          const proofSummary = isCard
            ? `${cardBrandEl?.value || "Card"}${cardLast4El?.value.trim() ? ` (${cardLast4El.value.trim()})` : ""}`
            : `Ref: ${(refInput?.value || "").trim()}`;

          const created = Fattys.STORE.createCustomerOrder({
            customer: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim(),
            branch: branch.name,
            pickupDate: pickupDateInput.value,
            pickupTime: pickupTimeInput.value,
            payment,
            proofSummary,
            proofImg: isCard ? "" : uploadedProofDataUrl,
            items: cart.map((c) => ({
              title: c.title,
              qty: c.qty || 1,
              note: c.note || "",
              lineTotal: (Number(c.priceNum) || 0) * (c.qty || 1)
            })),
            totalNum: Fattys.STORE.getCartSubtotal()
          });

          const numEl = document.getElementById("generated-order-number");
          const detailsEl = document.getElementById("order-confirm-details");
          if (numEl) numEl.textContent = created.id.replace(/^#/, "");
          if (detailsEl) {
            detailsEl.innerHTML = `
              <span><strong>Branch:</strong> Fatty's, ${Fattys.SHELL.escapeHtml(created.branch)}</span>
              <span><strong>Pickup Slot:</strong> ${Fattys.SHELL.escapeHtml(created.pickupDate)} at ${Fattys.SHELL.escapeHtml(created.pickupTime)}</span>
              <span><strong>Payment:</strong> ${Fattys.SHELL.escapeHtml(created.payment)} (${Fattys.SHELL.escapeHtml(created.proofSummary)})</span>
              <span><strong>Total Paid:</strong> ${Fattys.SHELL.escapeHtml(created.total)}</span>
            `;
          }

          form.hidden = true;
          if (confirmCard) confirmCard.hidden = false;
          Fattys.STORE.clearCart();
          Fattys.SHELL.syncCartUI();
          Fattys.SHELL.showToast(`Order ${created.id} submitted.`);
        }
      });
    });

    document.getElementById("copy-order-btn")?.addEventListener("click", () => {
      const code = document.getElementById("generated-order-number")?.textContent || "";
      if (navigator.clipboard && code) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      Fattys.SHELL.showToast(`Copied ${code} to clipboard.`);
    });

    document.getElementById("print-order-btn")?.addEventListener("click", () => {
      window.print();
    });

    document.addEventListener("fattys:cart-updated", renderSummary);
    renderSummary();
    syncBranchHoursUI(true);
    syncPaymentPanels();
  }

  /* ========================================================================
     6. LOCATIONS & FAQS PAGES
     ======================================================================== */
  function initLocations() {
    document.querySelectorAll("[data-pick-branch-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = Fattys.STORE.setBranch(btn.dataset.pickBranchGo);
        if (picked) {
          window.location.href = "menu.html";
        }
      });
    });
  }

  function initFaqs() {
    const form = document.getElementById("customer-inquiry-form");
    const successEl = document.getElementById("inquiry-success-msg");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("inq-name")?.value.trim() || "";
      const email = document.getElementById("inq-email")?.value.trim() || "";
      const topic = document.getElementById("inq-topic")?.value || "General Question";
      const message = document.getElementById("inq-message")?.value.trim() || "";
      if (!name || !email || !message) {
        Fattys.SHELL.showToast("Fill in your name, email, and question before sending.", "error");
        return;
      }
      const created = Fattys.STORE.createCustomerInquiry({ name, email, topic, message });
      form.reset();
      if (successEl) {
        successEl.hidden = false;
        successEl.textContent = `Inquiry ${created.id} received. Our team can now view it in the Admin Portal.`;
      }
      Fattys.SHELL.showToast(`Inquiry ${created.id} sent.`);
    });
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page || "home";
    Fattys.SHELL.initPublicShell(page);

    if (page === "home") initHome();
    if (page === "menu") initMenu();
    if (page === "product-detail") initProductDetail();
    if (page === "ordernow") initOrderNow();
    if (page === "checkout") initCheckout();
    if (page === "locations") initLocations();
    if (page === "faqs") initFaqs();
  });
})(window);
