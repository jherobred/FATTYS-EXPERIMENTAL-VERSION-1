(function (global) {
  "use strict";

  const Fattys = (global.Fattys = global.Fattys || {});

  const APP_LABEL = "FATTYS-EXPERIMENTAL-VERSION-1";

  const BRAND = {
    name: "Fatty's American Diner",
    shortName: "Fatty's",
    tagline: "Crispy-edged smash burgers, loaded sides, and hand-spun shakes made fresh to order.",
    phone: "0954 176 4119",
    email: "fattysamericandiner@gmail.com",
    copyright: "© 2026 Fatty's American Diner. All rights reserved.",
    socials: {
      facebook: "https://www.facebook.com/fattysamericandiner/photos",
      instagram: "https://www.instagram.com/fattysamericandiner",
      tiktok: "https://www.tiktok.com/@fattysamericandiner"
    },
    franchiseFormUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSd7Q-jfGZuS0AFnHw1dzUR5p-AO2Qs05j0RhaEbeGUK1_c0dw/viewform"
  };

  const BRANCHES = [
    {
      id: "gentri",
      name: "General Trias, Cavite",
      shortName: "General Trias",
      portalLabel: "General Trias, Cavite Branch",
      type: "Food Truck",
      address: "Maple Grove, General Trias, Cavite (near La Cassia Residences Condo)",
      shortAddress: "Maple Grove, General Trias, Cavite",
      hoursText: "Mon to Sun: 4:00 PM to 11:00 PM (Closed Tuesdays)",
      services: "Walk-in orders, online pickup",
      lat: 14.386,
      lng: 120.8805,
      foodpanda: false
    },
    {
      id: "arca-south",
      name: "Ayala Malls Arca South, Taguig",
      shortName: "Arca South, Taguig",
      portalLabel: "Taguig City Branch",
      type: "Store",
      address: "Ayala Malls Arca South, Taguig City",
      shortAddress: "Ayala Malls Arca South, Taguig City",
      hoursText: "Mon to Thu: 10:00 AM to 9:00 PM | Fri to Sun: 10:00 AM to 10:00 PM",
      services: "Dine-in or take-out, online pickup, delivery via Foodpanda",
      lat: 14.5046,
      lng: 121.0369,
      foodpanda: true
    }
  ];

  const MENU_CATEGORIES = [
    { id: "whats-new", label: "What's New", icon: "spark" },
    { id: "burger", label: "Burgers", icon: "burger" },
    { id: "hotdog", label: "Hotdogs", icon: "hotdog" },
    { id: "sides", label: "Sides", icon: "fries" },
    { id: "milkshake", label: "Milkshakes", icon: "shake" }
  ];

  const MENU_ITEMS = [
    {
      slug: "xl-hot-honey-chicken-sandwich",
      title: "XL Hot Honey Chicken Sandwich",
      category: "burger",
      price: 250,
      desc: "XL crispy chicken, pickles, and hot honey glaze on a toasted brioche bun.",
      featuredDesc:
        "Crunchy buttermilk-fried chicken fillet glazed in sweet-heat hot honey with tangy dill pickles on a toasted brioche bun.",
      img: "assets/img/menu/xl-hot-honey-chicken.jpg",
      featuredImg: "assets/img/featured/featured-chicken.webp",
      isNew: true,
      badges: [{ text: "NEW", tone: "new" }],
      allergens:
        "Ingredients: Buttermilk-fried chicken fillet, brioche bun, dill pickles, sweet-heat hot honey glaze. Allergens: Wheat, dairy, egg, honey.",
      available: true
    },
    {
      slug: "fattys-original",
      title: "Fatty's Original",
      category: "burger",
      price: 200,
      desc: "Single smashed beef patty, melted cheese, onions, pickles, and Fatty's signature Love Sauce.",
      img: "assets/img/menu/fattys-original.jpg",
      isNew: false,
      badges: [],
      allergens:
        "Ingredients: Smashed beef patty, American cheddar cheese, onions, dill pickles, Fatty's Love Sauce, brioche bun. Allergens: Wheat, dairy, egg, soy.",
      available: true
    },
    {
      slug: "fattys-bacon-original",
      title: "Fatty's Bacon Original",
      category: "burger",
      price: 260,
      desc: "Single smashed patty, smoky bacon, cheese, pickles, onions, and Fatty's signature Love Sauce.",
      img: "assets/img/menu/fattys-bacon-original.jpg",
      isNew: false,
      badges: [{ text: "BEST SELLER", tone: "gold" }],
      allergens:
        "Ingredients: Smashed beef patty, smoked bacon strips, American cheddar cheese, onions, dill pickles, Fatty's Love Sauce, brioche bun. Allergens: Wheat, dairy, egg, soy.",
      available: true
    },
    {
      slug: "fattys-special",
      title: "Fatty's Special",
      category: "burger",
      price: 280,
      desc: "Double smashed patty, double cheese, bacon, onion, pickle, and Fatty's signature Love Sauce.",
      img: "assets/img/menu/fattys-special.jpg",
      isNew: false,
      badges: [],
      allergens:
        "Ingredients: Double smashed beef patties, double American cheddar, smoked bacon, onions, dill pickles, Fatty's Love Sauce, brioche bun. Allergens: Wheat, dairy, egg, soy.",
      available: true
    },
    {
      slug: "bacon-wrapped-hotdog",
      title: "Bacon Wrapped Hotdog",
      category: "hotdog",
      price: 200,
      desc: "All-beef bacon wrapped hotdog topped with onions, pickles, and Fatty's signature Love Sauce.",
      img: "assets/img/menu/bacon-wrapped-hotdog.jpg",
      isNew: false,
      badges: [],
      allergens:
        "Ingredients: All-beef frankfurter, smoked bacon wrap, onions, dill pickles, Fatty's Love Sauce, split-top bun. Allergens: Wheat, egg, soy, dairy.",
      available: true
    },
    {
      slug: "fattys-nacho-supreme",
      title: "Fatty's Nacho Supreme",
      category: "sides",
      price: 190,
      desc: "Crispy nachos loaded with burger bits, bacon bits, warm cheese sauce, and Fatty's Love Sauce.",
      img: "assets/img/menu/fattys-nacho-supreme.jpg",
      isNew: false,
      badges: [],
      allergens:
        "Ingredients: Corn tortilla chips, seasoned beef burger bits, crispy bacon bits, nacho cheese sauce, Fatty's Love Sauce. Allergens: Dairy, egg, soy.",
      available: true
    },
    {
      slug: "fattys-fries-supreme",
      title: "Fatty's Fries Supreme",
      category: "sides",
      price: 190,
      desc: "Golden fries topped with smashed burger bits, bacon bits, cheese sauce, and Fatty's Love Sauce.",
      img: "assets/img/menu/fattys-fries-supreme.jpg",
      isNew: false,
      badges: [],
      allergens:
        "Ingredients: Crispy shoestring fries, seasoned beef burger bits, crispy bacon bits, nacho cheese sauce, Fatty's Love Sauce. Allergens: Dairy, egg, soy.",
      available: true
    },
    {
      slug: "cheesy-jalapeno-bombs",
      title: "Cheesy Jalapeno Bombs",
      category: "sides",
      price: 120,
      desc: "Crispy golden bites filled with creamy cheese and a balanced kick of jalapeno heat.",
      featuredDesc:
        "Crispy breaded cheese bites loaded with creamy cheddar and diced jalapenos for a warm, savory kick.",
      img: "assets/img/menu/cheesy-jalapeno-bombs.jpg",
      featuredImg: "assets/img/featured/featured-jalapeno.webp",
      isNew: true,
      badges: [
        { text: "NEW", tone: "new" },
        { text: "BEST SELLER", tone: "gold" }
      ],
      allergens:
        "Ingredients: Cheddar and cream cheese blend, diced jalapenos, seasoned crispy breading. Allergens: Dairy, wheat, egg.",
      available: true
    },
    {
      slug: "mozzarella-sticks",
      title: "Mozzarella Sticks",
      category: "sides",
      price: 150,
      desc: "Golden, crunchy mozzarella sticks with a stretchy cheese center, served with rich marinara dip.",
      featuredDesc:
        "Golden breaded mozzarella sticks fried crisp outside with a stretchy cheese center and house marinara dip.",
      img: "assets/img/menu/mozzarella-sticks.jpg",
      featuredImg: "assets/img/featured/featured-mozzarella.webp",
      isNew: true,
      badges: [
        { text: "NEW", tone: "new" },
        { text: "BEST SELLER", tone: "gold" }
      ],
      allergens:
        "Ingredients: Mozzarella cheese, seasoned Italian breadcrumbs, house marinara sauce. Allergens: Dairy, wheat, egg.",
      available: true
    },
    {
      slug: "vanilla-milkshake",
      title: "Vanilla Milkshake",
      category: "milkshake",
      price: 120,
      desc: "Thick, creamy classic vanilla bean milkshake spun smooth to order.",
      img: "assets/img/menu/vanilla-milkshake.jpg",
      isNew: true,
      badges: [{ text: "NEW", tone: "new" }],
      allergens: "Ingredients: Vanilla ice cream base, fresh milk, whipped cream. Allergens: Dairy.",
      available: true
    },
    {
      slug: "chocolate-milkshake",
      title: "Chocolate Milkshake",
      category: "milkshake",
      price: 120,
      desc: "Rich, velvety chocolate milkshake spun with cocoa and creamy soft-serve.",
      img: "assets/img/menu/chocolate-milkshake.jpg",
      isNew: true,
      badges: [{ text: "NEW", tone: "new" }],
      allergens: "Ingredients: Chocolate syrup, vanilla ice cream base, fresh milk, whipped cream. Allergens: Dairy, soy.",
      available: true
    },
    {
      slug: "strawberry-milkshake",
      title: "Strawberry Milkshake",
      category: "milkshake",
      price: 120,
      desc: "Sweet, refreshing strawberry milkshake blended with berry puree and creamy vanilla base.",
      img: "assets/img/menu/strawberry-milkshake.jpg",
      isNew: true,
      badges: [{ text: "NEW", tone: "new" }],
      allergens: "Ingredients: Strawberry puree, vanilla ice cream base, fresh milk, whipped cream. Allergens: Dairy.",
      available: true
    }
  ];

  const FRIES_COMBO = {
    slug: "fattys-french-fries-combo",
    title: "Fatty's French Fries (Combo)",
    price: 30,
    img: "assets/img/menu/fattys-fries-supreme.jpg"
  };

  const FEATURED_SLUGS = [
    "xl-hot-honey-chicken-sandwich",
    "mozzarella-sticks",
    "cheesy-jalapeno-bombs"
  ];

  const COMMISSARY_CATEGORIES = [
    { id: "meats", label: "Meats & Patties" },
    { id: "bakery", label: "Buns & Bread" },
    { id: "dairy-sauces", label: "Dairy, Sauces & Seasonings" },
    { id: "sides", label: "Sides & Toppings" },
    { id: "packaging", label: "Packaging & Liners" }
  ];

  const COMMISSARY_ITEMS = [
    { id: "ground-beef", name: "Ground Beef", category: "meats", unit: "Per kg", price: 450, inStock: true },
    { id: "bacon", name: "Bacon", category: "meats", unit: "Per kg", price: 700, inStock: true },
    { id: "fries", name: "Fries", category: "sides", unit: "Per kg", price: 130, inStock: true },
    { id: "burger-buns", name: "Burger Buns", category: "bakery", unit: "Pack (6 pcs)", price: 115, inStock: true },
    { id: "hotdog-buns", name: "Hotdog Buns", category: "bakery", unit: "Pack (6 pcs)", price: 100, inStock: true },
    { id: "cheese-slices", name: "Cheese Slices", category: "dairy-sauces", unit: "Pack (30 pcs)", price: 330, inStock: true },
    { id: "cheese-sauce", name: "Cheese Sauce", category: "dairy-sauces", unit: "Per Liter", price: 180, inStock: true },
    { id: "love-sauce", name: "Love Sauce", category: "dairy-sauces", unit: "Per Liter", price: 500, inStock: true },
    { id: "hotdogs", name: "Hotdogs", category: "meats", unit: "Pack (1.5 kg)", price: 450, inStock: true },
    { id: "seasoning", name: "Seasoning", category: "dairy-sauces", unit: "Pack (200 g)", price: 220, inStock: true },
    { id: "pickles", name: "Pickles", category: "sides", unit: "Per Jar", price: 500, inStock: true },
    { id: "nachos", name: "Nachos", category: "sides", unit: "Pack (500 g)", price: 120, inStock: true },
    { id: "nacho-boxes", name: "Nacho Boxes/Plates", category: "packaging", unit: "Pack (25 pcs)", price: 125, inStock: true },
    { id: "hotdog-boxes", name: "Hotdog Boxes", category: "packaging", unit: "Pack (25 pcs)", price: 100, inStock: true },
    { id: "lining-liner", name: "Lining/Liner", category: "packaging", unit: "Pack (100 pcs)", price: 300, inStock: true },
    { id: "hot-sauce", name: "Hot Sauce", category: "dairy-sauces", unit: "Per Box", price: 400, inStock: true },
    { id: "mozzarella-sticks-pack", name: "Mozzarella Sticks", category: "sides", unit: "Per Pack", price: 400, inStock: true },
    { id: "chicken-patty", name: "Chicken Patty", category: "meats", unit: "Per Unit", price: 50, inStock: true },
    { id: "hot-honey-sauce", name: "Hot Honey Sauce", category: "dairy-sauces", unit: "Per Liter", price: 300, inStock: true }
  ];

  const QUICK_REORDER_STAPLES = [
    { id: "ground-beef", name: "Ground Beef", unit: "Per kg", qty: 5 },
    { id: "burger-buns", name: "Burger Buns", unit: "Pack (6 pcs)", qty: 8 },
    { id: "love-sauce", name: "Love Sauce", unit: "Per Liter", qty: 2 },
    { id: "cheese-slices", name: "Cheese Slices", unit: "Pack (30 pcs)", qty: 4 },
    { id: "fries", name: "Fries", unit: "Per kg", qty: 6 }
  ];

  const REVIEWS = [
    {
      comment: "Crispy edges on the smash patty and the Love Sauce hits every time. Easily our go-to burger spot in Cavite.",
      author: "Guest Diner, General Trias"
    },
    {
      comment: "The XL Hot Honey Chicken Sandwich is huge, crunchy, and balanced with sweet heat. Pair it with the Vanilla Milkshake.",
      author: "Guest Diner, Taguig"
    },
    {
      comment: "Super stretchy mozzarella sticks and loaded Fries Supreme. Solid portions and friendly counter crew.",
      author: "Burger Enthusiast"
    },
    {
      comment: "Ordered pickup online and the bag was hot and ready right on time. The Bacon Original never misses.",
      author: "Diner Regular"
    },
    {
      comment: "Thick Chocolate Milkshake and crispy Cheesy Jalapeno Bombs. Classic American diner comfort without leaving the city.",
      author: "Weekend Foodie"
    },
    {
      comment: "The double patty on Fatty's Special is juicy and charred on the edges. Worth every peso.",
      author: "Guest Diner, Maple Grove"
    },
    {
      comment: "Easy to add no-pickle instructions on the item page. Accurate order every single pickup.",
      author: "Regular Pickup Guest"
    },
    {
      comment: "Nacho Supreme is loaded with real beef bits, bacon, and warm cheese sauce. Great side to share.",
      author: "Taguig Foodie"
    },
    {
      comment: "Followed them since their food truck days and the quality at Ayala Malls Arca South stayed consistent.",
      author: "Day One Fan"
    },
    {
      comment: "Fast counter pickup. Just showed my FAD order number and grabbed my order hot off the griddle.",
      author: "Guest Diner, Taguig"
    },
    {
      comment: "Added the ₱30 fries combo to my Bacon Original and it made the most filling lunch all week.",
      author: "Office Diner"
    },
    {
      comment: "Simple menu done right. Every burger and shake tastes freshly made.",
      author: "First-Time Visitor"
    }
  ];

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function shiftDate(baseDate, deltaDays) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + deltaDays);
    return toISODate(d);
  }

  function formatDisplayDate(iso) {
    const parts = String(iso || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return iso || "TBD";
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  }

  function createSeedData(todayDate) {
    const now = todayDate instanceof Date ? todayDate : new Date();
    const todayISO = toISODate(now);
    const yesterdayISO = shiftDate(now, -1);
    const threeDaysAgoISO = shiftDate(now, -3);
    const tomorrowISO = shiftDate(now, 1);

    return {
      menuItems: MENU_ITEMS.map((item) => ({
        ...item,
        badges: item.badges.map((b) => ({ ...b }))
      })),
      commissaryItems: COMMISSARY_ITEMS.map((item) => ({ ...item })),
      franchisees: [
        {
          id: "fr-taguig",
          branch: "Taguig City Branch",
          name: "Juan Dela Cruz",
          email: "taguig@fattysdiner.ph",
          password: "",
          status: "active"
        },
        {
          id: "fr-gentri",
          branch: "General Trias, Cavite Branch",
          name: "Maria Santos",
          email: "gentri@fattysdiner.ph",
          password: "",
          status: "active"
        }
      ],
      customerOrders: [
        {
          id: "#FAD-4821",
          customer: "Miguel Navarro",
          phone: "09174458821",
          email: "miguel.navarro@example.com",
          branch: "Ayala Malls Arca South, Taguig",
          fulfillment: "Pickup",
          pickupDate: todayISO,
          pickupTime: "18:30",
          payment: "GCash / Maya / QRPh",
          proofSummary: "Ref: 9044182736",
          proofImg: "",
          items: [
            { title: "Fatty's Bacon Original", qty: 2, lineTotal: 520 },
            { title: "Fatty's French Fries (Combo)", qty: 2, lineTotal: 60 }
          ],
          totalNum: 580,
          total: "₱ 580.00",
          status: "pending",
          dateISO: todayISO
        },
        {
          id: "#FAD-4819",
          customer: "Clarisse Lim",
          phone: "09182239910",
          email: "clarisse.lim@example.com",
          branch: "Ayala Malls Arca South, Taguig",
          fulfillment: "Pickup",
          pickupDate: todayISO,
          pickupTime: "17:15",
          payment: "Credit or Debit Card",
          proofSummary: "Visa (4412)",
          proofImg: "",
          items: [
            { title: "XL Hot Honey Chicken Sandwich", qty: 1, lineTotal: 250 },
            { title: "Vanilla Milkshake", qty: 1, lineTotal: 120 }
          ],
          totalNum: 370,
          total: "₱ 370.00",
          status: "preparing",
          dateISO: todayISO
        },
        {
          id: "#FAD-4812",
          customer: "Paolo Bautista",
          phone: "09275561042",
          email: "paolo.bautista@example.com",
          branch: "General Trias, Cavite",
          fulfillment: "Pickup",
          pickupDate: yesterdayISO,
          pickupTime: "19:45",
          payment: "GCash / Maya / QRPh",
          proofSummary: "Ref: 8832109441",
          proofImg: "",
          items: [
            { title: "Fatty's Special", qty: 1, lineTotal: 280 },
            { title: "Mozzarella Sticks", qty: 1, lineTotal: 150 }
          ],
          totalNum: 430,
          total: "₱ 430.00",
          status: "completed",
          dateISO: yesterdayISO
        }
      ],
      supplyOrders: [
        {
          id: "#SO-2408",
          branch: "Taguig City Branch",
          orderDate: formatDisplayDate(todayISO),
          deliveryDate: todayISO,
          totalNum: 5990,
          totalText: "₱ 5,990.00",
          status: "pending",
          notes: "Deliver before 9:00 AM receiving cutoff.",
          items: [
            { id: "ground-beef", name: "Ground Beef", unit: "Per kg", qty: 8, lineTotal: 3600 },
            { id: "burger-buns", name: "Burger Buns", unit: "Pack (6 pcs)", qty: 10, lineTotal: 1150 },
            { id: "love-sauce", name: "Love Sauce", unit: "Per Liter", qty: 2, lineTotal: 1000 },
            { id: "nachos", name: "Nachos", unit: "Pack (500 g)", qty: 2, lineTotal: 240 }
          ]
        },
        {
          id: "#SO-2405",
          branch: "General Trias, Cavite Branch",
          orderDate: formatDisplayDate(yesterdayISO),
          deliveryDate: tomorrowISO,
          totalNum: 4440,
          totalText: "₱ 4,440.00",
          status: "approved",
          notes: "Pack cheese slices separately in chilled crate.",
          items: [
            { id: "bacon", name: "Bacon", unit: "Per kg", qty: 4, lineTotal: 2800 },
            { id: "cheese-slices", name: "Cheese Slices", unit: "Pack (30 pcs)", qty: 4, lineTotal: 1320 },
            { id: "fries", name: "Fries", unit: "Per kg", qty: 2, lineTotal: 260 },
            { id: "chicken-patty", name: "Chicken Patty", unit: "Per Unit", qty: 1, lineTotal: 50 }
          ]
        },
        {
          id: "#SO-2399",
          branch: "Taguig City Branch",
          orderDate: formatDisplayDate(threeDaysAgoISO),
          deliveryDate: yesterdayISO,
          totalNum: 3250,
          totalText: "₱ 3,250.00",
          status: "delivered",
          notes: "",
          items: [
            { id: "ground-beef", name: "Ground Beef", unit: "Per kg", qty: 5, lineTotal: 2250 },
            { id: "love-sauce", name: "Love Sauce", unit: "Per Liter", qty: 2, lineTotal: 1000 }
          ]
        }
      ],
      franchiseInquiries: [
        {
          id: "#FI-104",
          name: "Marco Reyes",
          contact: "marco.reyes@example.com, 0917 884 2201",
          location: "Makati City (Food Truck)",
          date: formatDisplayDate(todayISO),
          status: "new"
        },
        {
          id: "#FI-102",
          name: "Carla Mendoza",
          contact: "carla.mendoza@example.com, 0928 401 7734",
          location: "Alabang, Muntinlupa (Store)",
          date: formatDisplayDate(threeDaysAgoISO),
          status: "reviewing"
        }
      ],
      customerInquiries: [
        {
          id: "#CI-201",
          name: "Paolo Lim",
          email: "paolo.lim@example.com",
          topic: "Catering / Events",
          message: "Hi Fatty's team, can we book the Maple Grove food truck for a 120-guest evening event next month?",
          date: formatDisplayDate(todayISO),
          status: "new"
        }
      ],
      notifications: [
        { id: "seed-n1", text: "<strong>#SO-2408</strong> pending approval from Taguig City Branch." },
        { id: "seed-n2", text: "<strong>#FAD-4821</strong> pickup order received for Arca South." },
        { id: "seed-n3", text: "New <strong>Catering / Events</strong> inquiry (#CI-201) from Paolo Lim." }
      ]
    };
  }

  Fattys.DATA = {
    APP_LABEL,
    BRAND,
    BRANCHES,
    MENU_CATEGORIES,
    MENU_ITEMS,
    FRIES_COMBO,
    FEATURED_SLUGS,
    COMMISSARY_CATEGORIES,
    COMMISSARY_ITEMS,
    QUICK_REORDER_STAPLES,
    REVIEWS,
    toISODate,
    formatDisplayDate,
    createSeedData
  };
})(window);
