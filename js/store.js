(function (global) {
  "use strict";

  const Fattys = (global.Fattys = global.Fattys || {});

  const KEYS = {
    seeded: "fattys_v2_seeded",
    motion: "fattys_v2_motion",
    branch: "fattys_v2_branch",
    cart: "fattys_v2_cart",
    menuItems: "fattys_v2_menu_items",
    commissary: "fattys_v2_commissary",
    customerOrders: "fattys_v2_customer_orders",
    supplyOrders: "fattys_v2_supply_orders",
    franchisees: "fattys_v2_franchisees",
    franchiseInquiries: "fattys_v2_franchise_inquiries",
    customerInquiries: "fattys_v2_customer_inquiries",
    notifications: "fattys_v2_notifications",
    portalUser: "fattys_v2_portal_user"
  };

  function getStorage() {
    return global.localStorage;
  }

  function readJSON(key, fallback, validator) {
    try {
      const raw = getStorage().getItem(key);
      if (raw === null || raw === "") return fallback;
      const parsed = JSON.parse(raw);
      if (validator && !validator(parsed)) return fallback;
      return parsed;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      getStorage().setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  function formatPeso(amount) {
    const num = Number(amount || 0);
    return `₱ ${num.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeProofImageUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(raw) ? raw : "";
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
  }

  function ensureSeeded() {
    const storage = getStorage();
    const seed = Fattys.DATA.createSeedData(new Date());
    const pairs = [
      [KEYS.menuItems, seed.menuItems, (v) => Array.isArray(v) && v.length > 0],
      [KEYS.commissary, seed.commissaryItems, (v) => Array.isArray(v) && v.length > 0],
      [KEYS.franchisees, seed.franchisees, (v) => Array.isArray(v) && v.length > 0],
      [KEYS.customerOrders, seed.customerOrders, Array.isArray],
      [KEYS.supplyOrders, seed.supplyOrders, Array.isArray],
      [KEYS.franchiseInquiries, seed.franchiseInquiries, Array.isArray],
      [KEYS.customerInquiries, seed.customerInquiries, Array.isArray],
      [KEYS.notifications, seed.notifications, Array.isArray]
    ];

    for (const [key, defaultVal, valid] of pairs) {
      const existing = readJSON(key, null, valid);
      if (existing === null) {
        writeJSON(key, defaultVal);
      }
    }

    if (readJSON(KEYS.cart, null, Array.isArray) === null) {
      writeJSON(KEYS.cart, []);
    }

    if (!storage.getItem(KEYS.motion)) {
      storage.setItem(KEYS.motion, "on");
    }

    storage.setItem(KEYS.seeded, "1");
  }

  function init() {
    ensureSeeded();
  }

  function resetDemoData() {
    const storage = getStorage();
    const keepMotion = storage.getItem(KEYS.motion) || "on";
    const keepUser = readJSON(KEYS.portalUser, null, (v) => v && typeof v === "object");
    Object.values(KEYS).forEach((k) => storage.removeItem(k));
    storage.setItem(KEYS.motion, keepMotion);
    if (keepUser) writeJSON(KEYS.portalUser, keepUser);
    ensureSeeded();
  }

  // ---- Motion preference ----
  function getMotion() {
    const val = getStorage().getItem(KEYS.motion);
    return val === "off" ? "off" : "on";
  }

  function setMotion(mode) {
    const clean = mode === "off" ? "off" : "on";
    getStorage().setItem(KEYS.motion, clean);
    return clean;
  }

  // ---- Branch (preserves cart) ----
  function getBranch() {
    const stored = readJSON(KEYS.branch, null, (v) => v && typeof v.id === "string");
    if (!stored) return null;
    return Fattys.DATA.BRANCHES.find((b) => b.id === stored.id) || null;
  }

  function setBranch(branchId) {
    const found = Fattys.DATA.BRANCHES.find((b) => b.id === branchId || b.name === branchId);
    if (!found) return null;
    writeJSON(KEYS.branch, { id: found.id, name: found.name });
    return found;
  }

  // ---- Cart ----
  function getCart() {
    return readJSON(KEYS.cart, [], Array.isArray);
  }

  function addToCart({ slug, title, priceNum, img, note = "", qty = 1 }) {
    const cart = getCart();
    const cleanNote = String(note || "").trim();
    const cleanQty = Math.max(1, parseInt(qty, 10) || 1);
    const cleanPrice = Number(priceNum) || 0;
    const existing = cart.find((item) => item.title === title && String(item.note || "") === cleanNote);
    if (existing) {
      existing.qty = (existing.qty || 1) + cleanQty;
      existing.priceNum = cleanPrice || existing.priceNum;
      if (img) existing.img = img;
    } else {
      cart.push({
        slug: slug || slugify(title),
        title,
        priceNum: cleanPrice,
        img: img || "assets/img/menu/fattys-original.jpg",
        note: cleanNote,
        qty: cleanQty
      });
    }
    writeJSON(KEYS.cart, cart);
    return cart;
  }

  function updateCartQty(index, delta) {
    const cart = getCart();
    const idx = Number(index);
    if (idx < 0 || idx >= cart.length) return cart;
    const nextQty = (cart[idx].qty || 1) + Number(delta || 0);
    if (nextQty <= 0) {
      cart.splice(idx, 1);
    } else {
      cart[idx].qty = nextQty;
    }
    writeJSON(KEYS.cart, cart);
    return cart;
  }

  function clearCart() {
    writeJSON(KEYS.cart, []);
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + (item.qty || 1), 0);
  }

  function getCartSubtotal() {
    return getCart().reduce((sum, item) => sum + (Number(item.priceNum) || 0) * (item.qty || 1), 0);
  }

  // ---- Public Menu Items ----
  function getMenuItems() {
    ensureSeeded();
    return readJSON(KEYS.menuItems, Fattys.DATA.MENU_ITEMS, (v) => Array.isArray(v) && v.length > 0);
  }

  function findMenuItem(slugOrTitle) {
    const items = getMenuItems();
    const needle = String(slugOrTitle || "").trim().toLowerCase();
    if (needle) {
      const exact = items.find(
        (i) => i.slug.toLowerCase() === needle || i.title.toLowerCase() === needle
      );
      if (exact) return exact;
    }
    return items.find((i) => i.slug === "fattys-original") || items[0];
  }

  function saveMenuItem(slug, patch) {
    const items = getMenuItems();
    const match = items.find((i) => i.slug === slug || i.title === slug);
    if (!match) return null;
    if (typeof patch.price === "number" && patch.price > 0) {
      match.price = Math.round(patch.price * 100) / 100;
    }
    if (typeof patch.available === "boolean") {
      match.available = patch.available;
    }
    writeJSON(KEYS.menuItems, items);
    return match;
  }

  function addMenuItem({ title, category, price, desc, allergens, isNew = true }) {
    const items = getMenuItems();
    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) return null;
    let slug = slugify(cleanTitle);
    if (items.some((i) => i.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }
    const defaultImgs = {
      burger: "assets/img/menu/fattys-original.jpg",
      hotdog: "assets/img/menu/bacon-wrapped-hotdog.jpg",
      sides: "assets/img/menu/fattys-fries-supreme.jpg",
      milkshake: "assets/img/menu/vanilla-milkshake.jpg"
    };
    const cat = ["burger", "hotdog", "sides", "milkshake"].includes(category) ? category : "burger";
    const entry = {
      slug,
      title: cleanTitle,
      category: cat,
      price: Math.max(1, Number(price) || 150),
      desc: String(desc || "Freshly prepared Fatty's diner specialty.").trim(),
      img: defaultImgs[cat],
      isNew: Boolean(isNew),
      badges: isNew ? [{ text: "NEW", tone: "new" }] : [],
      allergens: String(allergens || "Ask our branch crew for full ingredient and allergen details.").trim(),
      available: true
    };
    items.push(entry);
    writeJSON(KEYS.menuItems, items);
    return entry;
  }

  // ---- Commissary Items ----
  function getCommissaryItems() {
    ensureSeeded();
    return readJSON(KEYS.commissary, Fattys.DATA.COMMISSARY_ITEMS, (v) => Array.isArray(v) && v.length > 0);
  }

  function saveCommissaryItem(id, patch) {
    const items = getCommissaryItems();
    const match = items.find((i) => i.id === id || i.name === id);
    if (!match) return null;
    if (typeof patch.price === "number" && patch.price > 0) {
      match.price = Math.round(patch.price * 100) / 100;
    }
    if (typeof patch.inStock === "boolean") {
      match.inStock = patch.inStock;
    }
    writeJSON(KEYS.commissary, items);
    return match;
  }

  function addCommissaryItem({ name, category, unit, price }) {
    const items = getCommissaryItems();
    const cleanName = String(name || "").trim();
    if (!cleanName) return null;
    let id = slugify(cleanName);
    if (items.some((i) => i.id === id)) {
      id = `${id}-${Date.now().toString().slice(-4)}`;
    }
    const validCats = Fattys.DATA.COMMISSARY_CATEGORIES.map((c) => c.id);
    const entry = {
      id,
      name: cleanName,
      category: validCats.includes(category) ? category : "sides",
      unit: String(unit || "Per Pack").trim(),
      price: Math.max(1, Number(price) || 100),
      inStock: true
    };
    items.push(entry);
    writeJSON(KEYS.commissary, items);
    return entry;
  }

  // ---- Pickup Date & Branch Hours Validation ----
  function parseLocalDate(dateISO) {
    const parts = String(dateISO || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function getBranchSchedule(branchId, dateISO) {
    const dt = parseLocalDate(dateISO) || new Date();
    const day = dt.getDay(); // 0=Sun, 1=Mon, 2=Tue ... 6=Sat
    const isGenTri = branchId === "gentri" || String(branchId || "").toLowerCase().includes("general trias");
    if (isGenTri) {
      if (day === 2) {
        return {
          closed: true,
          min: "",
          max: "",
          label: "Closed on Tuesdays (Open Mon to Sun, 4:00 PM to 11:00 PM except Tuesdays)"
        };
      }
      return {
        closed: false,
        min: "16:00",
        max: "23:00",
        label: "Open 4:00 PM to 11:00 PM (Closed Tuesdays)"
      };
    }
    if (day >= 1 && day <= 4) {
      return {
        closed: false,
        min: "10:00",
        max: "21:00",
        label: "Mon to Thu: 10:00 AM to 9:00 PM"
      };
    }
    return {
      closed: false,
      min: "10:00",
      max: "22:00",
      label: "Fri to Sun: 10:00 AM to 10:00 PM"
    };
  }

  function getDefaultPickupDate(branchId, todayDate) {
    const base = todayDate instanceof Date ? todayDate : new Date();
    const todayISO = Fattys.DATA.toISODate(base);
    const sched = getBranchSchedule(branchId, todayISO);
    if (sched.closed) {
      const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1);
      return Fattys.DATA.toISODate(next);
    }
    return todayISO;
  }

  function validatePickupSlot(branchId, dateISO, timeHHMM) {
    const dt = parseLocalDate(dateISO);
    if (!dt) {
      return { ok: false, reason: "Please choose a valid pickup date." };
    }
    const sched = getBranchSchedule(branchId, dateISO);
    if (sched.closed) {
      return {
        ok: false,
        reason: "General Trias (Maple Grove) is closed on Tuesdays. Choose another day or switch to Arca South."
      };
    }
    const val = String(timeHHMM || "").trim();
    if (!/^\d{2}:\d{2}$/.test(val)) {
      return { ok: false, reason: "Please select a pickup time within store hours." };
    }
    if (val < sched.min || val > sched.max) {
      return { ok: false, reason: `Selected time is outside branch hours (${sched.label}).` };
    }
    return { ok: true, reason: "", schedule: sched };
  }

  // ---- Customer Orders ----
  function getCustomerOrders() {
    ensureSeeded();
    return readJSON(KEYS.customerOrders, [], Array.isArray);
  }

  function createCustomerOrder(payload) {
    const orders = getCustomerOrders();
    const num = Math.floor(1000 + Math.random() * 9000);
    const id = `#FAD-${num}`;
    const todayISO = Fattys.DATA.toISODate(new Date());
    const totalNum = Number(payload.totalNum) || 0;
    const entry = {
      id,
      customer: String(payload.customer || "Guest Customer").trim(),
      phone: String(payload.phone || "").trim(),
      email: String(payload.email || "").trim(),
      branch: String(payload.branch || "General Trias, Cavite").trim(),
      fulfillment: "Pickup",
      pickupDate: payload.pickupDate || todayISO,
      pickupTime: payload.pickupTime || "",
      payment: payload.payment || "GCash / Maya / QRPh",
      proofSummary: payload.proofSummary || "",
      proofImg: sanitizeProofImageUrl(payload.proofImg),
      items: Array.isArray(payload.items) ? payload.items : [],
      totalNum,
      total: formatPeso(totalNum),
      status: "pending",
      dateISO: todayISO
    };
    orders.unshift(entry);
    writeJSON(KEYS.customerOrders, orders);
    addNotification(
      `<strong>${escapeHtml(id)}</strong> pickup order placed by ${escapeHtml(entry.customer)} (${escapeHtml(entry.branch)}).`
    );
    return entry;
  }

  function updateCustomerOrderStatus(orderId, status) {
    const valid = ["pending", "preparing", "ready", "completed"];
    if (!valid.includes(status)) return null;
    const orders = getCustomerOrders();
    const match = orders.find((o) => o.id === orderId);
    if (!match) return null;
    match.status = status;
    writeJSON(KEYS.customerOrders, orders);
    return match;
  }

  // ---- Supply Orders & Prep Summary ----
  function getSupplyOrders() {
    ensureSeeded();
    return readJSON(KEYS.supplyOrders, [], Array.isArray);
  }

  function getSupplyOrdersByBranch(branchName) {
    const target = String(branchName || "").trim().toLowerCase();
    if (!target) return [];
    return getSupplyOrders().filter((o) => String(o.branch || "").trim().toLowerCase() === target);
  }

  function createSupplyOrder(payload) {
    const orders = getSupplyOrders();
    const num = Math.floor(1000 + Math.random() * 9000);
    const id = `#SO-${num}`;
    const todayISO = Fattys.DATA.toISODate(new Date());
    const totalNum = Number(payload.totalNum) || 0;
    const entry = {
      id,
      branch: String(payload.branch || "Taguig City Branch").trim(),
      orderDate: Fattys.DATA.formatDisplayDate(todayISO),
      deliveryDate: payload.deliveryDate || todayISO,
      totalNum,
      totalText: formatPeso(totalNum),
      status: "pending",
      notes: String(payload.notes || "").trim(),
      items: Array.isArray(payload.items) ? payload.items : []
    };
    orders.unshift(entry);
    writeJSON(KEYS.supplyOrders, orders);
    addNotification(
      `<strong>${escapeHtml(id)}</strong> supply order submitted by ${escapeHtml(entry.branch)} for ${escapeHtml(entry.deliveryDate)}.`
    );
    return entry;
  }

  function updateSupplyOrderStatus(orderId, status) {
    const valid = ["pending", "approved", "dispatched", "delivered"];
    if (!valid.includes(status)) return null;
    const orders = getSupplyOrders();
    const match = orders.find((o) => o.id === orderId);
    if (!match) return null;
    match.status = status;
    writeJSON(KEYS.supplyOrders, orders);
    return match;
  }

  function getCommissaryPrepSummary() {
    const activeOrders = getSupplyOrders().filter(
      (o) => o.status === "pending" || o.status === "approved"
    );
    const totals = new Map();
    for (const order of activeOrders) {
      for (const item of order.items || []) {
        const key = item.name;
        const current = totals.get(key) || { name: item.name, unit: item.unit || "", qty: 0 };
        current.qty += Number(item.qty) || 0;
        totals.set(key, current);
      }
    }
    return Array.from(totals.values()).sort((a, b) => b.qty - a.qty);
  }

  // ---- Franchisees & Portal Auth ----
  function getFranchisees() {
    ensureSeeded();
    return readJSON(KEYS.franchisees, [], Array.isArray);
  }

  function addFranchisee({ branch, name, email, password = "" }) {
    const list = getFranchisees();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !branch || !name) return null;
    const entry = {
      id: `fr-${slugify(branch)}-${Date.now().toString().slice(-3)}`,
      branch: String(branch).trim(),
      name: String(name).trim(),
      email: cleanEmail,
      password: String(password || "").trim(),
      status: "active"
    };
    list.push(entry);
    writeJSON(KEYS.franchisees, list);
    return entry;
  }

  function updateFranchisee(id, patch) {
    const list = getFranchisees();
    const match = list.find((f) => f.id === id);
    if (!match) return null;
    if (patch.branch) match.branch = String(patch.branch).trim();
    if (patch.name) match.name = String(patch.name).trim();
    if (patch.email) match.email = String(patch.email).trim().toLowerCase();
    if (patch.status === "active" || patch.status === "inactive") match.status = patch.status;
    writeJSON(KEYS.franchisees, list);
    return match;
  }

  function authenticatePortal(email, password) {
    ensureSeeded();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    if (cleanPass.length < 4) {
      return { ok: false, error: "Password must be at least 4 characters." };
    }

    if (cleanEmail.includes("admin")) {
      const user = {
        email: cleanEmail,
        name: "Juan",
        role: "admin",
        branch: "Head Office"
      };
      writeJSON(KEYS.portalUser, user);
      return { ok: true, user };
    }

    const franchisees = getFranchisees();
    const match = franchisees.find((f) => f.email.toLowerCase() === cleanEmail);
    if (match) {
      if (match.status === "inactive") {
        return {
          ok: false,
          error: "This franchisee account is inactive. Contact Fatty's Head Office."
        };
      }
      if (match.password && match.password !== cleanPass) {
        return { ok: false, error: "Incorrect password for this franchisee account." };
      }
      const user = {
        email: match.email,
        name: match.name,
        role: "franchisee",
        branch: match.branch
      };
      writeJSON(KEYS.portalUser, user);
      return { ok: true, user };
    }

    // Fallback demo franchisee sign-in for unlisted emails
    const inferredBranch = cleanEmail.includes("gentri")
      ? "General Trias, Cavite Branch"
      : "Taguig City Branch";
    const user = {
      email: cleanEmail,
      name: cleanEmail.split("@")[0].replace(/[._-]/g, " "),
      role: "franchisee",
      branch: inferredBranch
    };
    writeJSON(KEYS.portalUser, user);
    return { ok: true, user };
  }

  function getPortalUser() {
    return readJSON(KEYS.portalUser, null, (v) => v && typeof v.role === "string");
  }

  function logoutPortal() {
    getStorage().removeItem(KEYS.portalUser);
  }

  // ---- Inquiries ----
  function getFranchiseInquiries() {
    ensureSeeded();
    return readJSON(KEYS.franchiseInquiries, [], Array.isArray);
  }

  function updateFranchiseInquiryStatus(id, status) {
    const valid = ["new", "contacted", "reviewing", "approved", "declined"];
    if (!valid.includes(status)) return null;
    const list = getFranchiseInquiries();
    const match = list.find((i) => i.id === id);
    if (!match) return null;
    match.status = status;
    writeJSON(KEYS.franchiseInquiries, list);
    return match;
  }

  function getCustomerInquiries() {
    ensureSeeded();
    return readJSON(KEYS.customerInquiries, [], Array.isArray);
  }

  function createCustomerInquiry({ name, email, topic, message }) {
    const list = getCustomerInquiries();
    const id = `#CI-${Math.floor(100 + Math.random() * 900)}`;
    const todayISO = Fattys.DATA.toISODate(new Date());
    const entry = {
      id,
      name: String(name || "").trim(),
      email: String(email || "").trim(),
      topic: String(topic || "General Question").trim(),
      message: String(message || "").trim(),
      date: Fattys.DATA.formatDisplayDate(todayISO),
      status: "new"
    };
    list.unshift(entry);
    writeJSON(KEYS.customerInquiries, list);
    addNotification(
      `New <strong>${escapeHtml(entry.topic)}</strong> inquiry (${escapeHtml(id)}) from ${escapeHtml(entry.name)}.`
    );
    return entry;
  }

  function updateCustomerInquiryStatus(id, status) {
    const valid = ["new", "replied", "resolved"];
    if (!valid.includes(status)) return null;
    const list = getCustomerInquiries();
    const match = list.find((i) => i.id === id);
    if (!match) return null;
    match.status = status;
    writeJSON(KEYS.customerInquiries, list);
    return match;
  }

  // ---- Notifications ----
  function getNotifications() {
    ensureSeeded();
    return readJSON(KEYS.notifications, [], Array.isArray);
  }

  function addNotification(text) {
    const list = getNotifications();
    list.unshift({ id: `n-${Date.now()}-${Math.floor(Math.random() * 999)}`, text });
    writeJSON(KEYS.notifications, list.slice(0, 20));
  }

  function clearNotifications() {
    writeJSON(KEYS.notifications, []);
  }

  Fattys.STORE = {
    KEYS,
    init,
    resetDemoData,
    formatPeso,
    sanitizeProofImageUrl,
    getMotion,
    setMotion,
    getBranch,
    setBranch,
    getCart,
    addToCart,
    updateCartQty,
    clearCart,
    getCartCount,
    getCartSubtotal,
    getMenuItems,
    findMenuItem,
    saveMenuItem,
    addMenuItem,
    getCommissaryItems,
    saveCommissaryItem,
    addCommissaryItem,
    getBranchSchedule,
    getDefaultPickupDate,
    validatePickupSlot,
    getCustomerOrders,
    createCustomerOrder,
    updateCustomerOrderStatus,
    getSupplyOrders,
    getSupplyOrdersByBranch,
    createSupplyOrder,
    updateSupplyOrderStatus,
    getCommissaryPrepSummary,
    getFranchisees,
    addFranchisee,
    updateFranchisee,
    authenticatePortal,
    getPortalUser,
    logoutPortal,
    getFranchiseInquiries,
    updateFranchiseInquiryStatus,
    getCustomerInquiries,
    createCustomerInquiry,
    updateCustomerInquiryStatus,
    getNotifications,
    addNotification,
    clearNotifications
  };
})(window);
