(function (global) {
  "use strict";

  const Fattys = (global.Fattys = global.Fattys || {});

  function statusLabel(s) {
    const map = {
      pending: "Pending",
      approved: "Approved",
      dispatched: "Dispatched",
      delivered: "Delivered",
      preparing: "Preparing",
      ready: "Ready",
      completed: "Completed",
      new: "New",
      contacted: "Contacted",
      reviewing: "Under Review",
      declined: "Declined",
      replied: "Replied",
      resolved: "Resolved",
      active: "Active",
      inactive: "Inactive"
    };
    return map[s] || s || "Pending";
  }

  /* ========================================================================
     1. PORTAL LOGIN (portal-login.html)
     ======================================================================== */
  function initPortalLogin() {
    const form = document.getElementById("portal-login-form");
    const emailEl = document.getElementById("login-email");
    const passEl = document.getElementById("login-password");
    const errEl = document.getElementById("portal-login-error");
    const forgotBtn = document.getElementById("forgot-password-btn");
    if (!form) return;

    document.querySelectorAll("[data-demo-email]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (emailEl) emailEl.value = btn.dataset.demoEmail || "";
        if (passEl) passEl.value = btn.dataset.demoPass || "Fattys@2026";
        if (errEl) errEl.textContent = "";
        emailEl?.focus();
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const res = Fattys.STORE.authenticatePortal(emailEl?.value || "", passEl?.value || "");
      if (!res.ok) {
        if (errEl) errEl.textContent = res.error;
        return;
      }
      if (errEl) errEl.textContent = "";
      window.location.href = res.user.role === "admin" ? "admin-portal.html" : "franchisee-portal.html";
    });

    forgotBtn?.addEventListener("click", () => {
      if (errEl) {
        errEl.textContent = "Contact Fatty's Head Office (fattysamericandiner@gmail.com) to reset portal credentials.";
      }
    });
  }

  /* ========================================================================
     2. SHARED PORTAL CHROME (Tabs, Mobile Drawer, Notifications, Profile)
     ======================================================================== */
  function initPortalChrome(portalRole, onAfterReset) {
    const sidebar = document.getElementById("portal-sidebar");
    const mobileBtn = document.getElementById("portal-mobile-nav-btn");
    const sidebarCloseBtn = document.getElementById("portal-sidebar-close");
    const sidebarBackdrop = document.getElementById("portal-sidebar-backdrop");
    const navLinks = document.querySelectorAll(".portal-nav-link[data-tab]");
    const tabPanels = document.querySelectorAll(".portal-tab-panel");

    function setSidebarOpen(open, restoreFocus) {
      if (sidebar) sidebar.classList.toggle("open", open);
      if (sidebarBackdrop) sidebarBackdrop.hidden = !open;
      if (mobileBtn) mobileBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        sidebarCloseBtn?.focus();
      } else if (restoreFocus) {
        mobileBtn?.focus();
      }
    }

    function activateTab(tabId) {
      navLinks.forEach((lnk) => {
        const active = lnk.dataset.tab === tabId;
        lnk.classList.toggle("active", active);
        lnk.setAttribute("aria-current", active ? "page" : "false");
      });
      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.tabPanel === tabId);
      });
      setSidebarOpen(false, false);
    }

    navLinks.forEach((lnk) => {
      lnk.addEventListener("click", (e) => {
        e.preventDefault();
        activateTab(lnk.dataset.tab);
      });
    });

    document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        activateTab(btn.dataset.jumpTab);
      });
    });

    mobileBtn?.addEventListener("click", () => {
      const next = !sidebar?.classList.contains("open");
      setSidebarOpen(next, !next);
    });

    sidebarCloseBtn?.addEventListener("click", () => setSidebarOpen(false, true));
    sidebarBackdrop?.addEventListener("click", () => setSidebarOpen(false, true));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && sidebar?.classList.contains("open")) {
        setSidebarOpen(false, false);
      }
    });

    // User greeting
    const user = Fattys.STORE.getPortalUser();
    const greetingEl = document.getElementById("portal-greeting");
    const roleEl = document.getElementById("portal-role-label");
    if (portalRole === "admin") {
      if (greetingEl) greetingEl.textContent = `Welcome, ${user && user.role === "admin" ? user.name : "Juan"}`;
      if (roleEl) roleEl.textContent = "COMMISSARY ADMIN";
    } else {
      const activeUser = user && user.role === "franchisee"
        ? user
        : { name: "Juan Dela Cruz", branch: "Taguig City Branch", email: "taguig@fattysdiner.ph" };
      if (greetingEl) greetingEl.textContent = `Welcome, ${activeUser.name}`;
      if (roleEl) roleEl.textContent = `FRANCHISEE, ${activeUser.branch.toUpperCase()}`;
    }

    // Notifications & Profile popovers
    const notifBtn = document.getElementById("notif-toggle-btn");
    const notifPop = document.getElementById("notif-popover");
    const profileBtn = document.getElementById("profile-toggle-btn");
    const profilePop = document.getElementById("profile-popover");

    function renderNotifications() {
      const list = Fattys.STORE.getNotifications();
      const badge = document.getElementById("notif-count-badge");
      const listEl = document.getElementById("notif-list");
      if (badge) {
        badge.textContent = String(list.length);
        badge.hidden = list.length === 0;
      }
      if (listEl) {
        listEl.innerHTML =
          list.length === 0
            ? `<li>No unread alerts right now.</li>`
            : list.map((n) => `<li>${n.text}</li>`).join("");
      }
    }

    function closePopovers() {
      if (notifPop) notifPop.hidden = true;
      if (profilePop) profilePop.hidden = true;
      notifBtn?.setAttribute("aria-expanded", "false");
      profileBtn?.setAttribute("aria-expanded", "false");
    }

    notifBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = notifPop?.hidden;
      closePopovers();
      if (notifPop && willOpen) {
        renderNotifications();
        notifPop.hidden = false;
        notifBtn.setAttribute("aria-expanded", "true");
      }
    });

    profileBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = profilePop?.hidden;
      closePopovers();
      if (profilePop && willOpen) {
        profilePop.hidden = false;
        profileBtn.setAttribute("aria-expanded", "true");
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".topbar-actions")) closePopovers();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closePopovers();
        if (sidebar?.classList.contains("open")) {
          setSidebarOpen(false, true);
        }
      }
    });

    document.getElementById("clear-notifs-btn")?.addEventListener("click", () => {
      Fattys.STORE.clearNotifications();
      renderNotifications();
      Fattys.SHELL.showToast("Notifications cleared.");
    });

    document.getElementById("reset-demo-btn")?.addEventListener("click", () => {
      closePopovers();
      Fattys.SHELL.openConfirmModal({
        title: "Reset Demo Data",
        message: "Restore seeded orders, menu items, commissary stock, franchisees, and inquiries to initial demo defaults?",
        confirmLabel: "Reset Demo Data",
        onConfirm() {
          Fattys.STORE.resetDemoData();
          renderNotifications();
          if (typeof onAfterReset === "function") onAfterReset();
          Fattys.SHELL.showToast("Demo data restored.");
        }
      });
    });

    document.querySelectorAll("[data-portal-logout]").forEach((lnk) => {
      lnk.addEventListener("click", () => {
        Fattys.STORE.logoutPortal();
      });
    });

    // Motion toggle inside profile popover
    const motionBtn = document.getElementById("portal-motion-btn");
    if (motionBtn) {
      Fattys.SHELL.applyMotionPreference();
      motionBtn.addEventListener("click", () => {
        const next = Fattys.STORE.getMotion() === "on" ? "off" : "on";
        Fattys.STORE.setMotion(next);
        Fattys.SHELL.applyMotionPreference();
        Fattys.SHELL.showToast(next === "on" ? "Animations turned on." : "Animations turned off.");
      });
    }

    renderNotifications();
    return { activateTab, renderNotifications };
  }

  /* ========================================================================
     3. FRANCHISEE PORTAL (franchisee-portal.html)
     ======================================================================== */
  function initFranchiseePortal() {
    const user = Fattys.STORE.getPortalUser();
    const branchName = user && user.role === "franchisee" ? user.branch : "Taguig City Branch";
    const summaryBranchEl = document.getElementById("summary-branch-name");
    if (summaryBranchEl) summaryBranchEl.textContent = branchName;

    const draftQtys = new Map();
    let historyFilter = "all";

    const chrome = initPortalChrome("franchisee", () => {
      draftQtys.clear();
      renderAll();
    });

    const catalogEl = document.getElementById("commissary-catalog");
    const searchEl = document.getElementById("supply-search");
    const catEl = document.getElementById("supply-category-filter");
    const deliveryDateEl = document.getElementById("preferred-delivery-date");
    const notesEl = document.getElementById("supply-order-notes");

    if (deliveryDateEl && !deliveryDateEl.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      deliveryDateEl.value = Fattys.DATA.toISODate(tomorrow);
      deliveryDateEl.min = Fattys.DATA.toISODate(new Date());
    }

    function renderKPIsAndRecent() {
      const allOrders = Fattys.STORE.getSupplyOrdersByBranch(branchName);
      const activeOrders = allOrders.filter((o) => o.status !== "delivered");
      const upcomingDates = activeOrders
        .map((o) => o.deliveryDate)
        .filter(Boolean)
        .sort();
      const monthlySpend = allOrders.reduce((sum, o) => sum + (Number(o.totalNum) || 0), 0);

      const kpiActive = document.getElementById("fr-kpi-active");
      const kpiDelivery = document.getElementById("fr-kpi-delivery");
      const kpiSpend = document.getElementById("fr-kpi-spend");
      if (kpiActive) kpiActive.textContent = String(activeOrders.length);
      if (kpiDelivery) kpiDelivery.textContent = upcomingDates[0] ? Fattys.DATA.formatDisplayDate(upcomingDates[0]) : "No upcoming";
      if (kpiSpend) kpiSpend.textContent = Fattys.SHELL.formatPeso(monthlySpend);

      const recentBody = document.getElementById("fr-recent-orders-body");
      if (recentBody) {
        if (allOrders.length === 0) {
          recentBody.innerHTML = `<tr><td colspan="5">No supply orders submitted yet. Use Order Supplies to create your first order.</td></tr>`;
        } else {
          recentBody.innerHTML = allOrders
            .slice(0, 5)
            .map(
              (o) => `
              <tr>
                <td><strong>${Fattys.SHELL.escapeHtml(o.id)}</strong></td>
                <td>${Fattys.SHELL.escapeHtml(o.orderDate)}</td>
                <td>${(o.items || []).length} items</td>
                <td class="tabular-num">${Fattys.SHELL.escapeHtml(o.totalText)}</td>
                <td><span class="status-badge ${o.status}">${statusLabel(o.status)}</span></td>
              </tr>
            `
            )
            .join("");
        }
      }

      // Quick Reorder Staples
      const staplesEl = document.getElementById("fr-quick-staples");
      if (staplesEl) {
        const comm = Fattys.STORE.getCommissaryItems();
        staplesEl.innerHTML = Fattys.DATA.QUICK_REORDER_STAPLES.map((st) => {
          const live = comm.find((c) => c.id === st.id);
          const inStock = live ? live.inStock : true;
          return `
            <div class="staple-row">
              <div>
                <strong>${Fattys.SHELL.escapeHtml(st.name)}</strong>
                <div class="field-hint">${Fattys.SHELL.escapeHtml(st.unit)} (Pack of ${st.qty})</div>
              </div>
              <button type="button" class="btn btn-gold btn-sm" data-quick-staple="${st.id}" data-quick-qty="${st.qty}" ${inStock ? "" : "disabled"}>
                ${inStock ? "+ Add" : "Out of Stock"}
              </button>
            </div>
          `;
        }).join("");

        staplesEl.querySelectorAll("[data-quick-staple]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.quickStaple;
            const addQty = Number(btn.dataset.quickQty) || 1;
            draftQtys.set(id, (draftQtys.get(id) || 0) + addQty);
            renderCatalog();
            renderSummary();
            chrome.activateTab("order-supplies");
            Fattys.SHELL.showToast("Added staple item to your supply order draft.");
          });
        });
      }
    }

    function renderCatalog() {
      if (!catalogEl) return;
      const items = Fattys.STORE.getCommissaryItems();
      const q = (searchEl?.value || "").trim().toLowerCase();
      const cat = catEl?.value || "all";

      const filtered = items.filter((item) => {
        const matchQ = !q || item.name.toLowerCase().includes(q) || item.unit.toLowerCase().includes(q);
        const matchC = cat === "all" || item.category === cat;
        return matchQ && matchC;
      });

      if (filtered.length === 0) {
        catalogEl.innerHTML = `<div class="panel-card"><p class="field-hint">No commissary items match your filter.</p></div>`;
        return;
      }

      catalogEl.innerHTML = filtered
        .map((item) => {
          const qty = item.inStock ? draftQtys.get(item.id) || 0 : 0;
          if (!item.inStock) draftQtys.delete(item.id);
          return `
            <article class="supply-card${item.inStock ? "" : " is-out-of-stock"}" data-supply-id="${Fattys.SHELL.escapeHtml(item.id)}">
              <div class="supply-info">
                <h3>${Fattys.SHELL.escapeHtml(item.name)}</h3>
                <span class="supply-unit">${Fattys.SHELL.escapeHtml(item.unit)}</span>
                <span class="supply-price">${Fattys.SHELL.formatPeso(item.price)}</span>
                ${item.inStock ? "" : `<span class="status-badge declined">Out of Stock</span>`}
              </div>
              <div class="supply-stepper">
                <button type="button" data-step="-1" ${item.inStock ? "" : "disabled"} aria-label="Decrease ${Fattys.SHELL.escapeHtml(item.name)}">−</button>
                <input type="number" min="0" value="${qty}" ${item.inStock ? "" : "disabled"} aria-label="Quantity for ${Fattys.SHELL.escapeHtml(item.name)}">
                <button type="button" data-step="1" ${item.inStock ? "" : "disabled"} aria-label="Increase ${Fattys.SHELL.escapeHtml(item.name)}">+</button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    function collectSelectedSupplies() {
      const items = Fattys.STORE.getCommissaryItems();
      const selected = [];
      let total = 0;
      for (const item of items) {
        if (!item.inStock) continue;
        const qty = draftQtys.get(item.id) || 0;
        if (qty > 0) {
          const lineTotal = item.price * qty;
          total += lineTotal;
          selected.push({ id: item.id, name: item.name, unit: item.unit, qty, lineTotal });
        }
      }
      return { selected, total };
    }

    function renderSummary() {
      const listEl = document.getElementById("supply-summary-items");
      const totalEl = document.getElementById("supply-order-total");
      const { selected, total } = collectSelectedSupplies();
      if (listEl) {
        if (selected.length === 0) {
          listEl.innerHTML = `<p class="field-hint">No supplies selected yet. Increase quantities on the left.</p>`;
        } else {
          listEl.innerHTML = selected
            .map(
              (it) => `
              <div class="order-line-row">
                <span>${Fattys.SHELL.escapeHtml(it.name)} × ${it.qty}</span>
                <strong class="tabular-num">${Fattys.SHELL.formatPeso(it.lineTotal)}</strong>
              </div>
            `
            )
            .join("");
        }
      }
      if (totalEl) totalEl.textContent = Fattys.SHELL.formatPeso(total);
    }

    function renderHistory() {
      const tbody = document.getElementById("fr-history-body");
      if (!tbody) return;
      const all = Fattys.STORE.getSupplyOrdersByBranch(branchName);
      const filtered = historyFilter === "all" ? all : all.filter((o) => o.status === historyFilter);

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">No supply orders match this status filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map(
          (o) => `
          <tr>
            <td><strong>${Fattys.SHELL.escapeHtml(o.id)}</strong></td>
            <td>${Fattys.SHELL.escapeHtml(o.orderDate)}</td>
            <td>${Fattys.SHELL.escapeHtml(Fattys.DATA.formatDisplayDate(o.deliveryDate))}</td>
            <td class="tabular-num">${Fattys.SHELL.escapeHtml(o.totalText)}</td>
            <td><span class="status-badge ${o.status}">${statusLabel(o.status)}</span></td>
            <td>
              <button type="button" class="expand-btn" data-toggle-receipt="${Fattys.SHELL.escapeHtml(o.id)}" aria-expanded="false" aria-label="Toggle itemized receipt for ${Fattys.SHELL.escapeHtml(o.id)}">
                ${Fattys.ICONS.chevronDown("icon-sm")}
              </button>
            </td>
          </tr>
          <tr class="detail-expand-row" data-receipt-row="${Fattys.SHELL.escapeHtml(o.id)}">
            <td colspan="6">
              <div class="receipt-box">
                <strong>Itemized Receipt: ${Fattys.SHELL.escapeHtml(o.id)} (${Fattys.SHELL.escapeHtml(o.branch)})</strong>
                <ul>
                  ${(o.items || []).map((it) => `<li>${Fattys.SHELL.escapeHtml(it.name)} × ${it.qty} (${Fattys.SHELL.formatPeso(it.lineTotal)})</li>`).join("")}
                </ul>
                ${o.notes ? `<p class="field-hint"><strong>Delivery Note:</strong> ${Fattys.SHELL.escapeHtml(o.notes)}</p>` : ""}
              </div>
            </td>
          </tr>
        `
        )
        .join("");

      tbody.querySelectorAll("[data-toggle-receipt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const row = tbody.querySelector(`[data-receipt-row="${btn.dataset.toggleReceipt}"]`);
          const open = row?.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(Boolean(open)));
        });
      });
    }

    catalogEl?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-step]");
      if (!btn || btn.disabled) return;
      const card = btn.closest("[data-supply-id]");
      const id = card?.dataset.supplyId;
      const input = card?.querySelector("input[type='number']");
      if (!id || !input) return;
      const next = Math.max(0, (parseInt(input.value, 10) || 0) + Number(btn.dataset.step));
      input.value = String(next);
      if (next > 0) draftQtys.set(id, next);
      else draftQtys.delete(id);
      renderSummary();
    });

    catalogEl?.addEventListener("input", (e) => {
      if (!e.target.matches("input[type='number']")) return;
      const card = e.target.closest("[data-supply-id]");
      const id = card?.dataset.supplyId;
      if (!id) return;
      const next = Math.max(0, parseInt(e.target.value, 10) || 0);
      e.target.value = String(next);
      if (next > 0) draftQtys.set(id, next);
      else draftQtys.delete(id);
      renderSummary();
    });

    searchEl?.addEventListener("input", renderCatalog);
    catEl?.addEventListener("change", renderCatalog);

    document.getElementById("supply-order-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const { selected, total } = collectSelectedSupplies();
      if (selected.length === 0 || total <= 0) {
        Fattys.SHELL.showToast("Select at least one supply item before submitting.", "error");
        return;
      }
      const deliveryDate = deliveryDateEl?.value || Fattys.DATA.toISODate(new Date());
      Fattys.SHELL.openConfirmModal({
        title: "Submit Supply Order",
        message: `Submit ${selected.length} commissary item(s) totaling ${Fattys.SHELL.formatPeso(total)} for delivery on ${deliveryDate}?`,
        confirmLabel: "Submit Order",
        onConfirm() {
          const created = Fattys.STORE.createSupplyOrder({
            branch: branchName,
            deliveryDate,
            notes: notesEl?.value.trim() || "",
            items: selected,
            totalNum: total
          });
          draftQtys.clear();
          if (notesEl) notesEl.value = "";
          renderAll();
          chrome.renderNotifications();
          chrome.activateTab("order-history");
          Fattys.SHELL.showToast(`Supply order ${created.id} submitted.`);
        }
      });
    });

    document.querySelectorAll("[data-history-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        historyFilter = btn.dataset.historyFilter;
        document.querySelectorAll("[data-history-filter]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        renderHistory();
      });
    });

    function renderAll() {
      renderKPIsAndRecent();
      renderCatalog();
      renderSummary();
      renderHistory();
    }

    renderAll();
  }

  /* ========================================================================
     4. ADMIN PORTAL (admin-portal.html)
     ======================================================================== */
  function initAdminPortal() {
    let supplyFilter = "all";

    const chrome = initPortalChrome("admin", () => renderAll());

    // Sub-tab switcher
    document.querySelectorAll("[data-subtab-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.closest(".portal-tab-panel");
        const target = btn.dataset.subtabBtn;
        group?.querySelectorAll("[data-subtab-btn]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        group?.querySelectorAll(".subtab-panel").forEach((p) => {
          p.classList.toggle("active", p.id === `subtab-${target}`);
        });
      });
    });

    function renderDashboardAndKPIs() {
      const supplyOrders = Fattys.STORE.getSupplyOrders();
      const custOrders = Fattys.STORE.getCustomerOrders();
      const frInq = Fattys.STORE.getFranchiseInquiries();
      const custInq = Fattys.STORE.getCustomerInquiries();
      const todayISO = Fattys.DATA.toISODate(new Date());

      const pendingSupply = supplyOrders.filter((o) => o.status === "pending").length;
      const dueToday = supplyOrders.filter((o) => o.deliveryDate === todayISO && o.status !== "delivered").length;
      const pendingCust = custOrders.filter((o) => o.status === "pending").length;
      const newFrInq = frInq.filter((i) => i.status === "new").length;
      const newCustInq = custInq.filter((i) => i.status === "new").length;
      const totalNewInq = newFrInq + newCustInq;

      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      };
      setTxt("admin-kpi-supply", pendingSupply);
      setTxt("admin-kpi-due", dueToday);
      setTxt("admin-kpi-cust", pendingCust);
      setTxt("admin-kpi-inq", totalNewInq);

      const navBadge = document.getElementById("nav-inquiries-badge");
      if (navBadge) {
        navBadge.textContent = String(totalNewInq);
        navBadge.hidden = totalNewInq === 0;
      }
      const frBadge = document.getElementById("subtab-fr-badge");
      if (frBadge) {
        frBadge.textContent = String(newFrInq);
        frBadge.hidden = newFrInq === 0;
      }
      const ciBadge = document.getElementById("subtab-ci-badge");
      if (ciBadge) {
        ciBadge.textContent = String(newCustInq);
        ciBadge.hidden = newCustInq === 0;
      }

      // Incoming Supply Orders Queue
      const queueBody = document.getElementById("admin-queue-body");
      if (queueBody) {
        queueBody.innerHTML =
          supplyOrders.length === 0
            ? `<tr><td colspan="5">No supply orders in queue.</td></tr>`
            : supplyOrders
                .slice(0, 6)
                .map(
                  (o) => `
                  <tr>
                    <td><strong>${Fattys.SHELL.escapeHtml(o.id)}</strong></td>
                    <td>${Fattys.SHELL.escapeHtml(o.branch)}</td>
                    <td>${Fattys.SHELL.escapeHtml(Fattys.DATA.formatDisplayDate(o.deliveryDate))}</td>
                    <td class="tabular-num">${Fattys.SHELL.escapeHtml(o.totalText)}</td>
                    <td><span class="status-badge ${o.status}">${statusLabel(o.status)}</span></td>
                  </tr>
                `
                )
                .join("");
      }

      // Aggregated Commissary Prep Summary
      const prepList = document.getElementById("admin-prep-list");
      if (prepList) {
        const summary = Fattys.STORE.getCommissaryPrepSummary();
        prepList.innerHTML =
          summary.length === 0
            ? `<li><span>No pending or approved supply items to prep.</span></li>`
            : summary
                .map(
                  (item) => `
                  <li>
                    <span>${Fattys.SHELL.escapeHtml(item.name)}</span>
                    <strong class="tabular-num">${item.qty} ${Fattys.SHELL.escapeHtml(item.unit)}</strong>
                  </li>
                `
                )
                .join("");
      }
    }

    function renderSupplyOrdersTable() {
      const tbody = document.getElementById("admin-supply-body");
      const dateVal = document.getElementById("admin-supply-date")?.value || "";
      if (!tbody) return;

      const list = Fattys.STORE.getSupplyOrders().filter((o) => {
        const matchS = supplyFilter === "all" || o.status === supplyFilter;
        const matchD = !dateVal || o.deliveryDate === dateVal;
        return matchS && matchD;
      });

      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">No supply orders match the selected filters.</td></tr>`;
        return;
      }

      tbody.innerHTML = list
        .map(
          (o) => `
          <tr>
            <td><strong>${Fattys.SHELL.escapeHtml(o.id)}</strong></td>
            <td>${Fattys.SHELL.escapeHtml(o.branch)}</td>
            <td>${Fattys.SHELL.escapeHtml(Fattys.DATA.formatDisplayDate(o.deliveryDate))}</td>
            <td class="tabular-num">${Fattys.SHELL.escapeHtml(o.totalText)}</td>
            <td>
              <select data-supply-status="${Fattys.SHELL.escapeHtml(o.id)}" aria-label="Status for ${Fattys.SHELL.escapeHtml(o.id)}">
                ${["pending", "approved", "dispatched", "delivered"]
                  .map((s) => `<option value="${s}"${o.status === s ? " selected" : ""}>${statusLabel(s)}</option>`)
                  .join("")}
              </select>
            </td>
            <td>
              <button type="button" class="expand-btn" data-toggle-slip="${Fattys.SHELL.escapeHtml(o.id)}" aria-expanded="false" aria-label="Toggle packing slip for ${Fattys.SHELL.escapeHtml(o.id)}">
                ${Fattys.ICONS.chevronDown("icon-sm")}
              </button>
            </td>
          </tr>
          <tr class="detail-expand-row" data-slip-row="${Fattys.SHELL.escapeHtml(o.id)}">
            <td colspan="6">
              <div class="receipt-box">
                <strong>Itemized Packing Slip: ${Fattys.SHELL.escapeHtml(o.id)} (${Fattys.SHELL.escapeHtml(o.branch)})</strong>
                <ul>
                  ${(o.items || []).map((it) => `<li>${Fattys.SHELL.escapeHtml(it.name)} × ${it.qty} (${Fattys.SHELL.escapeHtml(it.unit || "")})</li>`).join("")}
                </ul>
                ${o.notes ? `<p class="field-hint"><strong>Franchisee Note:</strong> ${Fattys.SHELL.escapeHtml(o.notes)}</p>` : ""}
              </div>
            </td>
          </tr>
        `
        )
        .join("");

      tbody.querySelectorAll("[data-supply-status]").forEach((sel) => {
        sel.addEventListener("change", () => {
          Fattys.STORE.updateSupplyOrderStatus(sel.dataset.supplyStatus, sel.value);
          renderDashboardAndKPIs();
          Fattys.SHELL.showToast(`${sel.dataset.supplyStatus} updated to ${statusLabel(sel.value)}.`);
        });
      });

      tbody.querySelectorAll("[data-toggle-slip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const row = tbody.querySelector(`[data-slip-row="${btn.dataset.toggleSlip}"]`);
          const open = row?.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(Boolean(open)));
        });
      });
    }

    function renderCustomerOrdersTable() {
      const tbody = document.getElementById("admin-customer-body");
      const statusVal = document.getElementById("admin-cust-status")?.value || "all";
      const dateVal = document.getElementById("admin-cust-date")?.value || "";
      if (!tbody) return;

      const list = Fattys.STORE.getCustomerOrders().filter((o) => {
        const matchS = statusVal === "all" || o.status === statusVal;
        const matchD = !dateVal || o.dateISO === dateVal || o.pickupDate === dateVal;
        return matchS && matchD;
      });

      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7">No customer orders match the selected filters.</td></tr>`;
        return;
      }

      tbody.innerHTML = list
        .map(
          (co) => `
          <tr>
            <td><strong>${Fattys.SHELL.escapeHtml(co.id)}</strong></td>
            <td>${Fattys.SHELL.escapeHtml(co.customer)}</td>
            <td>${Fattys.SHELL.escapeHtml(co.branch)}</td>
            <td>${Fattys.SHELL.escapeHtml(co.pickupDate || co.dateISO)} ${Fattys.SHELL.escapeHtml(co.pickupTime || "")}</td>
            <td>
              <button type="button" class="proof-link-btn" data-view-proof="${Fattys.SHELL.escapeHtml(co.id)}">
                ${Fattys.STORE.sanitizeProofImageUrl(co.proofImg) ? "View Screenshot" : Fattys.SHELL.escapeHtml(co.proofSummary || co.payment)}
              </button>
            </td>
            <td class="tabular-num">${Fattys.SHELL.escapeHtml(co.total)}</td>
            <td>
              <select data-cust-status="${Fattys.SHELL.escapeHtml(co.id)}" aria-label="Status for ${Fattys.SHELL.escapeHtml(co.id)}">
                ${["pending", "preparing", "ready", "completed"]
                  .map((s) => `<option value="${s}"${co.status === s ? " selected" : ""}>${statusLabel(s)}</option>`)
                  .join("")}
              </select>
            </td>
          </tr>
        `
        )
        .join("");

      tbody.querySelectorAll("[data-cust-status]").forEach((sel) => {
        sel.addEventListener("change", () => {
          Fattys.STORE.updateCustomerOrderStatus(sel.dataset.custStatus, sel.value);
          renderDashboardAndKPIs();
          Fattys.SHELL.showToast(`${sel.dataset.custStatus} updated to ${statusLabel(sel.value)}.`);
        });
      });

      tbody.querySelectorAll("[data-view-proof]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const order = Fattys.STORE.getCustomerOrders().find((o) => o.id === btn.dataset.viewProof);
          if (!order) return;
          const safeProofUrl = Fattys.STORE.sanitizeProofImageUrl(order.proofImg);
          const itemsList = (order.items || [])
            .map((it) => `<li>${Fattys.SHELL.escapeHtml(it.title)} × ${it.qty}</li>`)
            .join("");
          Fattys.SHELL.openModal({
            title: `Order Proof: ${order.id}`,
            bodyHtml: `
              <p class="modal-body-text">
                <strong>Customer:</strong> ${Fattys.SHELL.escapeHtml(order.customer)}<br>
                <strong>Branch:</strong> ${Fattys.SHELL.escapeHtml(order.branch)}<br>
                <strong>Payment:</strong> ${Fattys.SHELL.escapeHtml(order.payment)} (${Fattys.SHELL.escapeHtml(order.proofSummary || "Confirmed")})
              </p>
              ${safeProofUrl ? `<img class="proof-modal-img" src="${Fattys.SHELL.escapeHtml(safeProofUrl)}" alt="Uploaded payment proof for ${Fattys.SHELL.escapeHtml(order.id)}">` : `<p class="field-hint">No image attachment stored for this demo order; reference verified above.</p>`}
              ${itemsList ? `<div class="receipt-box" style="margin-top:14px;"><strong>Items</strong><ul>${itemsList}</ul></div>` : ""}
            `,
            actionsHtml: `<button type="button" class="btn btn-primary btn-sm" data-modal-close>Close</button>`
          });
        });
      });
    }

    function renderCommissaryAndMenu() {
      const commBody = document.getElementById("admin-commissary-body");
      if (commBody) {
        const catMap = Object.fromEntries(Fattys.DATA.COMMISSARY_CATEGORIES.map((c) => [c.id, c.label]));
        commBody.innerHTML = Fattys.STORE.getCommissaryItems()
          .map(
            (item) => `
            <tr data-comm-id="${Fattys.SHELL.escapeHtml(item.id)}">
              <td><strong>${Fattys.SHELL.escapeHtml(item.name)}</strong></td>
              <td>${Fattys.SHELL.escapeHtml(catMap[item.category] || item.category)}</td>
              <td>${Fattys.SHELL.escapeHtml(item.unit)}</td>
              <td><input type="number" min="1" step="1" value="${item.price}" aria-label="Price for ${Fattys.SHELL.escapeHtml(item.name)}"></td>
              <td><input type="checkbox"${item.inStock ? " checked" : ""} aria-label="In stock for ${Fattys.SHELL.escapeHtml(item.name)}"></td>
              <td><button type="button" class="btn btn-gold btn-sm" data-save-comm="${Fattys.SHELL.escapeHtml(item.id)}">Save</button></td>
            </tr>
          `
          )
          .join("");

        commBody.querySelectorAll("[data-save-comm]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const tr = btn.closest("tr");
            const price = parseFloat(tr.querySelector("input[type='number']").value) || 0;
            const inStock = tr.querySelector("input[type='checkbox']").checked;
            Fattys.STORE.saveCommissaryItem(btn.dataset.saveComm, { price, inStock });
            Fattys.SHELL.showToast("Commissary item saved and synced to Franchisee Portal.");
          });
        });
      }

      const menuBody = document.getElementById("admin-menu-body");
      if (menuBody) {
        menuBody.innerHTML = Fattys.STORE.getMenuItems()
          .map(
            (dish) => `
            <tr data-dish-slug="${Fattys.SHELL.escapeHtml(dish.slug)}">
              <td><strong>${Fattys.SHELL.escapeHtml(dish.title)}</strong></td>
              <td style="text-transform:capitalize;">${Fattys.SHELL.escapeHtml(dish.category)}</td>
              <td><input type="number" min="1" step="1" value="${dish.price}" aria-label="Price for ${Fattys.SHELL.escapeHtml(dish.title)}"></td>
              <td><input type="checkbox"${dish.available ? " checked" : ""} aria-label="Availability for ${Fattys.SHELL.escapeHtml(dish.title)}"></td>
              <td><button type="button" class="btn btn-gold btn-sm" data-save-dish="${Fattys.SHELL.escapeHtml(dish.slug)}">Save</button></td>
            </tr>
          `
          )
          .join("");

        menuBody.querySelectorAll("[data-save-dish]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const tr = btn.closest("tr");
            const price = parseFloat(tr.querySelector("input[type='number']").value) || 0;
            const available = tr.querySelector("input[type='checkbox']").checked;
            Fattys.STORE.saveMenuItem(btn.dataset.saveDish, { price, available });
            Fattys.SHELL.showToast("Menu dish saved and synced to public Menu.");
          });
        });
      }
    }

    function renderFranchiseesAndInquiries() {
      const frBody = document.getElementById("admin-franchisees-body");
      if (frBody) {
        frBody.innerHTML = Fattys.STORE.getFranchisees()
          .map(
            (f) => `
            <tr>
              <td><strong>${Fattys.SHELL.escapeHtml(f.branch)}</strong></td>
              <td>${Fattys.SHELL.escapeHtml(f.name)}</td>
              <td>${Fattys.SHELL.escapeHtml(f.email)}</td>
              <td><span class="status-badge ${f.status}">${statusLabel(f.status)}</span></td>
              <td><button type="button" class="btn btn-ghost btn-sm" data-manage-fr="${Fattys.SHELL.escapeHtml(f.id)}">Manage</button></td>
            </tr>
          `
          )
          .join("");

        frBody.querySelectorAll("[data-manage-fr]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const fr = Fattys.STORE.getFranchisees().find((f) => f.id === btn.dataset.manageFr);
            if (!fr) return;
            Fattys.SHELL.openModal({
              title: `Manage Franchisee`,
              bodyHtml: `
                <form id="manage-fr-form">
                  <div class="form-group">
                    <label for="mf-branch">Branch Name</label>
                    <input type="text" id="mf-branch" class="form-input" value="${Fattys.SHELL.escapeHtml(fr.branch)}" required>
                  </div>
                  <div class="form-group">
                    <label for="mf-name">Franchisee Name</label>
                    <input type="text" id="mf-name" class="form-input" value="${Fattys.SHELL.escapeHtml(fr.name)}" required>
                  </div>
                  <div class="form-group">
                    <label for="mf-email">Portal Login Email</label>
                    <input type="email" id="mf-email" class="form-input" value="${Fattys.SHELL.escapeHtml(fr.email)}" required>
                  </div>
                  <div class="form-group">
                    <label for="mf-status">Portal Access Status</label>
                    <select id="mf-status" class="form-select">
                      <option value="active"${fr.status === "active" ? " selected" : ""}>Active</option>
                      <option value="inactive"${fr.status === "inactive" ? " selected" : ""}>Inactive (Blocks Portal Login)</option>
                    </select>
                  </div>
                </form>
              `,
              actionsHtml: `
                <button type="button" class="btn btn-ghost btn-sm" data-modal-close>Cancel</button>
                <button type="submit" form="manage-fr-form" class="btn btn-primary btn-sm">Save Changes</button>
              `,
              onMount(overlay, close) {
                overlay.querySelector("#manage-fr-form")?.addEventListener("submit", (e) => {
                  e.preventDefault();
                  Fattys.STORE.updateFranchisee(fr.id, {
                    branch: overlay.querySelector("#mf-branch").value,
                    name: overlay.querySelector("#mf-name").value,
                    email: overlay.querySelector("#mf-email").value,
                    status: overlay.querySelector("#mf-status").value
                  });
                  close();
                  renderFranchiseesAndInquiries();
                  Fattys.SHELL.showToast("Franchisee account updated.");
                });
              }
            });
          });
        });
      }

      const frInqBody = document.getElementById("admin-fr-inquiries-body");
      if (frInqBody) {
        frInqBody.innerHTML = Fattys.STORE.getFranchiseInquiries()
          .map(
            (inq) => `
            <tr>
              <td><strong>${Fattys.SHELL.escapeHtml(inq.id)}</strong></td>
              <td>${Fattys.SHELL.escapeHtml(inq.name)}</td>
              <td>${Fattys.SHELL.escapeHtml(inq.contact)}</td>
              <td>${Fattys.SHELL.escapeHtml(inq.location)}</td>
              <td>${Fattys.SHELL.escapeHtml(inq.date)}</td>
              <td>
                <select data-fr-inq-status="${Fattys.SHELL.escapeHtml(inq.id)}" aria-label="Status for ${Fattys.SHELL.escapeHtml(inq.id)}">
                  ${["new", "contacted", "reviewing", "approved", "declined"]
                    .map((s) => `<option value="${s}"${inq.status === s ? " selected" : ""}>${statusLabel(s)}</option>`)
                    .join("")}
                </select>
              </td>
            </tr>
          `
          )
          .join("");

        frInqBody.querySelectorAll("[data-fr-inq-status]").forEach((sel) => {
          sel.addEventListener("change", () => {
            Fattys.STORE.updateFranchiseInquiryStatus(sel.dataset.frInqStatus, sel.value);
            renderDashboardAndKPIs();
            Fattys.SHELL.showToast(`Inquiry ${sel.dataset.frInqStatus} marked ${statusLabel(sel.value)}.`);
          });
        });
      }

      const custInqBody = document.getElementById("admin-cust-inquiries-body");
      if (custInqBody) {
        const list = Fattys.STORE.getCustomerInquiries();
        if (list.length === 0) {
          custInqBody.innerHTML = `<tr><td colspan="7">No customer inquiries submitted yet.</td></tr>`;
        } else {
          custInqBody.innerHTML = list
            .map((inq) => {
              const preview = inq.message.length > 44 ? `${inq.message.slice(0, 44)}...` : inq.message;
              return `
                <tr>
                  <td><strong>${Fattys.SHELL.escapeHtml(inq.id)}</strong></td>
                  <td>${Fattys.SHELL.escapeHtml(inq.name)}</td>
                  <td>${Fattys.SHELL.escapeHtml(inq.email)}</td>
                  <td>${Fattys.SHELL.escapeHtml(inq.topic)}</td>
                  <td>
                    <details>
                      <summary>${Fattys.SHELL.escapeHtml(preview)}</summary>
                      <p style="margin-top:6px;">${Fattys.SHELL.escapeHtml(inq.message)}</p>
                    </details>
                  </td>
                  <td>${Fattys.SHELL.escapeHtml(inq.date)}</td>
                  <td>
                    <select data-ci-status="${Fattys.SHELL.escapeHtml(inq.id)}" aria-label="Status for ${Fattys.SHELL.escapeHtml(inq.id)}">
                      ${["new", "replied", "resolved"]
                        .map((s) => `<option value="${s}"${inq.status === s ? " selected" : ""}>${statusLabel(s)}</option>`)
                        .join("")}
                    </select>
                  </td>
                </tr>
              `;
            })
            .join("");

          custInqBody.querySelectorAll("[data-ci-status]").forEach((sel) => {
            sel.addEventListener("change", () => {
              Fattys.STORE.updateCustomerInquiryStatus(sel.dataset.ciStatus, sel.value);
              renderDashboardAndKPIs();
              Fattys.SHELL.showToast(`Customer inquiry ${sel.dataset.ciStatus} updated.`);
            });
          });
        }
      }
    }

    // Working Admin CRUD Modals (+ Add Supply Item, + Add Menu Dish, + Create Franchisee Account)
    document.getElementById("btn-add-supply")?.addEventListener("click", () => {
      const catOptions = Fattys.DATA.COMMISSARY_CATEGORIES.map(
        (c) => `<option value="${c.id}">${Fattys.SHELL.escapeHtml(c.label)}</option>`
      ).join("");
      Fattys.SHELL.openModal({
        title: "Add Commissary Supply Item",
        bodyHtml: `
          <form id="add-supply-form">
            <div class="form-group">
              <label for="as-name">Supply Name</label>
              <input type="text" id="as-name" class="form-input" placeholder="For example: Brioche Slider Buns" required>
            </div>
            <div class="form-group">
              <label for="as-cat">Category</label>
              <select id="as-cat" class="form-select">${catOptions}</select>
            </div>
            <div class="field-row-2">
              <div class="form-group">
                <label for="as-unit">Unit</label>
                <input type="text" id="as-unit" class="form-input" placeholder="Pack (12 pcs)" required>
              </div>
              <div class="form-group">
                <label for="as-price">Price (PHP)</label>
                <input type="number" id="as-price" class="form-input" min="1" value="250" required>
              </div>
            </div>
          </form>
        `,
        actionsHtml: `
          <button type="button" class="btn btn-ghost btn-sm" data-modal-close>Cancel</button>
          <button type="submit" form="add-supply-form" class="btn btn-primary btn-sm">Add Supply Item</button>
        `,
        onMount(overlay, close) {
          overlay.querySelector("#add-supply-form")?.addEventListener("submit", (e) => {
            e.preventDefault();
            Fattys.STORE.addCommissaryItem({
              name: overlay.querySelector("#as-name").value,
              category: overlay.querySelector("#as-cat").value,
              unit: overlay.querySelector("#as-unit").value,
              price: parseFloat(overlay.querySelector("#as-price").value) || 100
            });
            close();
            renderCommissaryAndMenu();
            Fattys.SHELL.showToast("New commissary supply added.");
          });
        }
      });
    });

    document.getElementById("btn-add-dish")?.addEventListener("click", () => {
      Fattys.SHELL.openModal({
        title: "Add Public Menu Dish",
        bodyHtml: `
          <form id="add-dish-form">
            <div class="form-group">
              <label for="ad-title">Dish Name</label>
              <input type="text" id="ad-title" class="form-input" placeholder="For example: Double Bacon Melt" required>
            </div>
            <div class="field-row-2">
              <div class="form-group">
                <label for="ad-cat">Category</label>
                <select id="ad-cat" class="form-select">
                  <option value="burger">Burgers</option>
                  <option value="hotdog">Hotdogs</option>
                  <option value="sides">Sides</option>
                  <option value="milkshake">Milkshakes</option>
                </select>
              </div>
              <div class="form-group">
                <label for="ad-price">Price (PHP)</label>
                <input type="number" id="ad-price" class="form-input" min="1" value="240" required>
              </div>
            </div>
            <div class="form-group">
              <label for="ad-desc">Short Description</label>
              <textarea id="ad-desc" class="form-textarea" rows="2" placeholder="Describe key ingredients..." required></textarea>
            </div>
            <div class="form-group">
              <label for="ad-allergens">Ingredients &amp; Allergens</label>
              <input type="text" id="ad-allergens" class="form-input" placeholder="Wheat, dairy, egg...">
            </div>
          </form>
        `,
        actionsHtml: `
          <button type="button" class="btn btn-ghost btn-sm" data-modal-close>Cancel</button>
          <button type="submit" form="add-dish-form" class="btn btn-primary btn-sm">Add Menu Dish</button>
        `,
        onMount(overlay, close) {
          overlay.querySelector("#add-dish-form")?.addEventListener("submit", (e) => {
            e.preventDefault();
            Fattys.STORE.addMenuItem({
              title: overlay.querySelector("#ad-title").value,
              category: overlay.querySelector("#ad-cat").value,
              price: parseFloat(overlay.querySelector("#ad-price").value) || 200,
              desc: overlay.querySelector("#ad-desc").value,
              allergens: overlay.querySelector("#ad-allergens").value,
              isNew: true
            });
            close();
            renderCommissaryAndMenu();
            Fattys.SHELL.showToast("New menu dish published to public Menu.");
          });
        }
      });
    });

    document.getElementById("btn-add-franchisee")?.addEventListener("click", () => {
      Fattys.SHELL.openModal({
        title: "Create Franchisee Account",
        bodyHtml: `
          <form id="add-fr-form">
            <div class="form-group">
              <label for="af-branch">Branch Name</label>
              <input type="text" id="af-branch" class="form-input" placeholder="For example: Makati Poblacion Branch" required>
            </div>
            <div class="form-group">
              <label for="af-name">Franchisee Owner Name</label>
              <input type="text" id="af-name" class="form-input" placeholder="Owner full name" required>
            </div>
            <div class="form-group">
              <label for="af-email">Portal Login Email</label>
              <input type="email" id="af-email" class="form-input" placeholder="branch@fattysdiner.ph" required>
            </div>
            <div class="form-group">
              <label for="af-pass">Initial Portal Password (optional, min 4 chars)</label>
              <input type="password" id="af-pass" class="form-input" placeholder="Leave blank to allow demo login">
            </div>
          </form>
        `,
        actionsHtml: `
          <button type="button" class="btn btn-ghost btn-sm" data-modal-close>Cancel</button>
          <button type="submit" form="add-fr-form" class="btn btn-primary btn-sm">Create Account</button>
        `,
        onMount(overlay, close) {
          overlay.querySelector("#add-fr-form")?.addEventListener("submit", (e) => {
            e.preventDefault();
            Fattys.STORE.addFranchisee({
              branch: overlay.querySelector("#af-branch").value,
              name: overlay.querySelector("#af-name").value,
              email: overlay.querySelector("#af-email").value,
              password: overlay.querySelector("#af-pass").value
            });
            close();
            renderFranchiseesAndInquiries();
            Fattys.SHELL.showToast("Franchisee portal account created.");
          });
        }
      });
    });

    document.querySelectorAll("[data-admin-supply-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        supplyFilter = btn.dataset.adminSupplyFilter;
        document.querySelectorAll("[data-admin-supply-filter]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        renderSupplyOrdersTable();
      });
    });

    document.getElementById("admin-supply-date")?.addEventListener("change", renderSupplyOrdersTable);
    document.getElementById("admin-cust-status")?.addEventListener("change", renderCustomerOrdersTable);
    document.getElementById("admin-cust-date")?.addEventListener("change", renderCustomerOrdersTable);

    function renderAll() {
      renderDashboardAndKPIs();
      renderSupplyOrdersTable();
      renderCustomerOrdersTable();
      renderCommissaryAndMenu();
      renderFranchiseesAndInquiries();
    }

    renderAll();
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.classList.add("js-ready");
    Fattys.STORE.init();
    Fattys.SHELL.applyMotionPreference();

    const page = document.body.dataset.page || "";
    if (page === "portal-login") initPortalLogin();
    if (page === "franchisee-portal") initFranchiseePortal();
    if (page === "admin-portal") initAdminPortal();
  });
})(window);
