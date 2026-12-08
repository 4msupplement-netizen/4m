/**
 * 4M SUPPLEMENT — Interactive E-Commerce (INR ₹), Real Protein Stock, Orders & Contact
 */

(function () {
  const DATA = window.FOUR_M_DATA;
  const STORAGE_CART = "4m_supplement_inr_cart_v2";
  const STORAGE_ORDERS = "4m_supplement_inr_orders_v2";

  const state = {
    category: "all",
    search: "",
    sort: "featured",
    gainerCategory: "all",
    gainerSearch: "",
    gainerSort: "featured",
    preSearch: "",
    preSort: "featured",
    creatineCategory: "all",
    creatineSearch: "",
    creatineSort: "featured",
    goal: "lean-muscle",
    stim: "2kg",
    cart: loadJSON(STORAGE_CART, []),
    orders: loadJSON(STORAGE_ORDERS, DATA.seedOrders),
    selectedFlavors: {} // productId -> flavorIndex
  };

  function buildWhatsAppUrl(text) {
    return `https://wa.me/917558190490?text=${encodeURIComponent(text)}`;
  }

  function getAllItems() {
    return [
      ...DATA.products,
      ...(DATA.massGainers || []),
      ...(DATA.oats || []),
      ...(DATA.preWorkouts || []),
      ...(DATA.creatines || []),
      ...(DATA.fatBurners || []),
      ...(DATA.fishOils || []),
      ...(DATA.multivitamins || [])
    ];
  }

  function findItemById(id) {
    return getAllItems().find((item) => item.id === id);
  }

  getAllItems().forEach((p) => {
    state.selectedFlavors[p.id] = 0;
  });

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatMoney(n) {
    return "₹" + Math.round(Number(n)).toLocaleString("en-IN");
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(20px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  /* =========================================================================
     SCROLL EFFECTS, HERO COUNTERS, 3D TILT & EMBER PARTICLES
     ========================================================================= */
  function initScrollProgress() {
    const bar = document.getElementById("scrollProgress");
    const header = document.getElementById("siteHeader");
    window.addEventListener(
      "scroll",
      () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
        bar.style.width = pct + "%";
        header.classList.toggle("scrolled", window.scrollY > 36);
      },
      { passive: true }
    );
  }

  function initRevealObserver() {
    const items = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));

    const labSection = document.getElementById("calculator");
    if (labSection) {
      const barObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            document.querySelectorAll(".purity-fill").forEach((bar) => {
              bar.style.width = bar.dataset.width;
            });
            barObserver.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      barObserver.observe(labSection);
    }
  }

  function animateHeroCounters() {
    const nums = document.querySelectorAll(".stat-num");
    nums.forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const decimals = parseInt(el.dataset.decimal || "0", 10);
      const start = performance.now();
      const duration = 1200;

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = val.toFixed(decimals) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function initHeroTilt() {
    const card = document.getElementById("heroTiltCard");
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
    });
  }

  function initEmberCanvas() {
    const canvas = document.getElementById("emberCanvas");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let w, h;
    const particles = [];

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 42; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.6,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(Math.random() * 0.75 + 0.25),
        alpha: Math.random() * 0.65 + 0.2
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 36, 50, ${p.alpha})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* =========================================================================
     CATALOG RENDERING & FILTERING (PROTEINS + MASS GAINERS)
     ========================================================================= */
  function buildCardMarkup(p) {
    const flavIdx = state.selectedFlavors[p.id] || 0;
    const stockText = p.stock <= 1 ? "Only 1 Left" : `${p.stock} In Stock`;
    return `
    <article class="product-card" data-id="${p.id}">
      <div class="product-media">
        <span class="product-badge">${p.badge}</span>
        <span class="stock-badge ${p.stock <= 1 ? "low" : ""}">${stockText}</span>
        <img src="${p.image}" alt="${p.name} ${p.weight}" loading="lazy" />
        <button type="button" class="quick-view-pill" data-qv="${p.id}">Nutrition Facts</button>
      </div>
      <div class="product-body">
        <div class="product-rating">★★★★★ <span>${p.rating.toFixed(1)} (${p.reviewsCount})</span></div>
        <h3 class="product-title">${p.name}</h3>
        <p class="product-sub">${p.subtitle}</p>
        <div class="product-highlights">
          ${p.highlights.map((h) => `<span class="hl-tag">${h}</span>`).join("")}
        </div>
        <div class="variant-selectors">
          <select class="variant-select flavor-sel" data-pid="${p.id}" aria-label="Select flavor">
            ${p.flavors.map((fl, i) => `<option value="${i}" ${i === flavIdx ? "selected" : ""}>${fl}</option>`).join("")}
          </select>
          <div class="variant-select" style="display:flex; align-items:center; justify-content:center; font-weight:700; color:var(--white);">${p.weight}</div>
        </div>
        <div class="product-footer">
          <div class="price-block">
            <span class="price-now">${formatMoney(p.price)}</span>
            <span class="price-old">${formatMoney(p.compareAt)}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm add-cart-btn" data-pid="${p.id}">
            + Add to Cart
          </button>
        </div>
      </div>
    </article>`;
  }

  function filterAndSortItems(source, cat, search, sort) {
    const q = search.trim().toLowerCase();
    const list = source.filter((p) => {
      let catMatch = true;
      if (cat === "imported") catMatch = p.imported === true;
      else if (cat !== "all") catMatch = p.category === cat;

      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.weight.toLowerCase().includes(q) ||
        p.highlights.some((h) => h.toLowerCase().includes(q));
      return catMatch && searchMatch;
    });

    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }

  function renderCatalog() {
    const grid = document.getElementById("productGrid");
    const list = filterAndSortItems(DATA.products, state.category, state.search, state.sort);
    if (!list.length) {
      grid.innerHTML = `<div class="cart-empty" style="grid-column:1/-1">No proteins matched your filter. Try clearing your search.</div>`;
      return;
    }
    grid.innerHTML = list.map(buildCardMarkup).join("");
  }

  function renderMassGainers() {
    const grid = document.getElementById("massGainerGrid");
    if (!grid) return;
    const list = filterAndSortItems(DATA.massGainers || [], state.gainerCategory, state.gainerSearch, state.gainerSort);
    if (!list.length) {
      grid.innerHTML = `<div class="cart-empty" style="grid-column:1/-1">No mass gainers matched your filter. Try clearing your search.</div>`;
      return;
    }
    grid.innerHTML = list.map(buildCardMarkup).join("");
  }

  function renderOats() {
    const grid = document.getElementById("oatsGrid");
    if (!grid) return;
    grid.innerHTML = (DATA.oats || []).map(buildCardMarkup).join("");
  }

  function renderPreWorkouts() {
    const grid = document.getElementById("preWorkoutGrid");
    if (!grid) return;
    const list = filterAndSortItems(DATA.preWorkouts || [], "all", state.preSearch, state.preSort);
    if (!list.length) {
      grid.innerHTML = `<div class="cart-empty" style="grid-column:1/-1">No pre-workouts matched your search.</div>`;
      return;
    }
    grid.innerHTML = list.map(buildCardMarkup).join("");
  }

  function renderCreatines() {
    const grid = document.getElementById("creatineGrid");
    if (!grid) return;
    const list = filterAndSortItems(DATA.creatines || [], state.creatineCategory, state.creatineSearch, state.creatineSort);
    if (!list.length) {
      grid.innerHTML = `<div class="cart-empty" style="grid-column:1/-1">No creatine products matched your filter.</div>`;
      return;
    }
    grid.innerHTML = list.map(buildCardMarkup).join("");
  }

  function renderFatBurners() {
    const grid = document.getElementById("fatBurnerGrid");
    if (!grid) return;
    grid.innerHTML = (DATA.fatBurners || []).map(buildCardMarkup).join("");
  }

  function renderFishOils() {
    const grid = document.getElementById("fishOilGrid");
    if (!grid) return;
    grid.innerHTML = (DATA.fishOils || []).map(buildCardMarkup).join("");
  }

  function renderMultivitamins() {
    const grid = document.getElementById("multivitaminGrid");
    if (!grid) return;
    grid.innerHTML = (DATA.multivitamins || []).map(buildCardMarkup).join("");
  }

  function wireGridEvents(gridId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    grid.addEventListener("change", (e) => {
      const pid = e.target.dataset.pid;
      if (pid && e.target.classList.contains("flavor-sel")) {
        state.selectedFlavors[pid] = parseInt(e.target.value, 10);
      }
    });
    grid.addEventListener("click", (e) => {
      const qvBtn = e.target.closest("[data-qv]");
      if (qvBtn) {
        openQuickView(qvBtn.dataset.qv);
        return;
      }
      const addBtn = e.target.closest(".add-cart-btn");
      if (addBtn) {
        const pid = addBtn.dataset.pid;
        addToCart(pid, state.selectedFlavors[pid] || 0);
      }
    });
  }

  function initCatalogEvents() {
    document.getElementById("categoryTabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      document.querySelectorAll("#categoryTabs .tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.category = btn.dataset.category;
      renderCatalog();
    });

    document.getElementById("productSearch").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderCatalog();
    });

    document.getElementById("productSort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });

    const gainerTabs = document.getElementById("gainerTabs");
    if (gainerTabs) {
      gainerTabs.addEventListener("click", (e) => {
        const btn = e.target.closest(".tab-btn");
        if (!btn) return;
        document.querySelectorAll("#gainerTabs .tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.gainerCategory = btn.dataset.category;
        renderMassGainers();
      });
      document.getElementById("gainerSearch").addEventListener("input", (e) => {
        state.gainerSearch = e.target.value;
        renderMassGainers();
      });
      document.getElementById("gainerSort").addEventListener("change", (e) => {
        state.gainerSort = e.target.value;
        renderMassGainers();
      });
    }

    const preSearch = document.getElementById("preSearch");
    if (preSearch) {
      preSearch.addEventListener("input", (e) => {
        state.preSearch = e.target.value;
        renderPreWorkouts();
      });
      document.getElementById("preSort").addEventListener("change", (e) => {
        state.preSort = e.target.value;
        renderPreWorkouts();
      });
    }

    const creatineTabs = document.getElementById("creatineTabs");
    if (creatineTabs) {
      creatineTabs.addEventListener("click", (e) => {
        const btn = e.target.closest(".tab-btn");
        if (!btn) return;
        document.querySelectorAll("#creatineTabs .tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.creatineCategory = btn.dataset.category;
        renderCreatines();
      });
      document.getElementById("creatineSearch").addEventListener("input", (e) => {
        state.creatineSearch = e.target.value;
        renderCreatines();
      });
      document.getElementById("creatineSort").addEventListener("change", (e) => {
        state.creatineSort = e.target.value;
        renderCreatines();
      });
    }

    wireGridEvents("productGrid");
    wireGridEvents("massGainerGrid");
    wireGridEvents("oatsGrid");
    wireGridEvents("preWorkoutGrid");
    wireGridEvents("creatineGrid");
    wireGridEvents("fatBurnerGrid");
    wireGridEvents("fishOilGrid");
    wireGridEvents("multivitaminGrid");

    document.querySelector(".quick-add-hero").addEventListener("click", () => {
      addToCart("on-whey-2kg", 0);
      openCart();
    });
  }

  /* =========================================================================
     QUICK VIEW MODAL (SUPPLEMENT FACTS)
     ========================================================================= */
  function openQuickView(pid) {
    const p = findItemById(pid);
    if (!p) return;
    const flavIdx = state.selectedFlavors[pid] || 0;
    const body = document.getElementById("quickViewBody");
    body.innerHTML = `
      <div class="qv-grid">
        <img src="${p.image}" alt="${p.name}" />
        <div>
          <span class="eyebrow">${p.badge} • ${p.stock} IN STOCK</span>
          <h3 class="section-title" style="font-size:1.75rem; margin-bottom:0.35rem;">${p.name}</h3>
          <p style="color:var(--text-muted); margin-bottom:0.8rem;">${p.description}</p>
          <div class="nutrition-panel">
            <h4>SUPPLEMENT FACTS — ${p.nutrition.servingSize}</h4>
            <div class="nut-row"><span>Calories</span><strong>${p.nutrition.calories}</strong></div>
            <div class="nut-row"><span>Protein</span><strong>${p.nutrition.protein}</strong></div>
            <div class="nut-row"><span>Total Carbs / Sugar</span><strong>${p.nutrition.carbs} / ${p.nutrition.sugar}</strong></div>
            <div class="nut-row"><span>Total Fat</span><strong>${p.nutrition.fat}</strong></div>
            ${p.nutrition.extras.map((ex) => `<div class="nut-row"><span>${ex.split(":")[0]}</span><strong>${ex.split(":")[1] || "Verified"}</strong></div>`).join("")}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem;">
            <span class="price-now">${formatMoney(p.price)}</span>
            <button type="button" class="btn btn-primary" id="qvAddBtn">Add ${p.weight} to Cart</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById("qvAddBtn").onclick = () => {
      addToCart(p.id, flavIdx);
      closeModal("quickViewModal");
      openCart();
    };
    openModal("quickViewModal");
  }

  /* =========================================================================
     INTERACTIVE PROTEIN STACK BUILDER (INR)
     ========================================================================= */
  function renderStackBuilder() {
    const pickIds = [];
    if (state.stim === "1kg") {
      if (state.goal === "lean-muscle") pickIds.push("avvatar-per-whey-1kg", "american-muscle-1kg");
      else if (state.goal === "value-budget") pickIds.push("av-1-whey-imp-1kg", "american-muscle-1kg");
      else if (state.goal === "imported-pro") pickIds.push("av-1-whey-imp-1kg", "maxon-1kg");
      else pickIds.push("maxon-1kg", "applied-oats-imp-3kg");
    } else {
      if (state.goal === "lean-muscle") pickIds.push("on-whey-2kg", "muscletech-gold-2kg");
      else if (state.goal === "value-budget") pickIds.push("my-whey-2kg", "pro-whey-2kg");
      else if (state.goal === "imported-pro") pickIds.push("rule-1-imp-2kg", "one-science-2kg");
      else pickIds.push("applied-oats-imp-3kg", "syntha-6-2kg");
    }

    const picks = pickIds.map((id) => findItemById(id)).filter(Boolean);
    const rawTotal = picks.reduce((sum, p) => sum + p.price, 0);
    const mrpTotal = picks.reduce((sum, p) => sum + (p.compareAt || p.price), 0);

    const goalLabels = {
      "lean-muscle": "Lean Muscle Recovery",
      "value-budget": "High-Value Daily Protein",
      "imported-pro": "Imported Pro Athlete",
      "mass-oats": "Clean Mass & Whole Oats"
    };

    const box = document.getElementById("stackResult");
    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
        <span class="eyebrow" style="margin:0;">RECOMMENDED: ${goalLabels[state.goal]}</span>
        <span class="hl-tag" style="border-color:var(--red); color:var(--white);">DIRECT STORE RATE</span>
      </div>
      <div class="stack-items-row" style="grid-template-columns: repeat(2, 1fr);">
        ${picks
          .map(
            (p) => `
          <div class="stack-mini-item">
            <img src="${p.image}" alt="${p.name}" />
            <h5>${p.name} (${p.weight})</h5>
            <span>${formatMoney(p.price)}</span>
          </div>`
          )
          .join("")}
      </div>
      <div class="stack-bottom-bar">
        <div>
          <span style="font-size:0.8rem; color:var(--text-muted); display:block;">2-Pack Store Total</span>
          <strong style="font-family:var(--font-display); font-size:1.55rem;">${formatMoney(rawTotal)}</strong>
          ${mrpTotal > rawTotal ? `<span class="price-old" style="margin-left:0.5rem;">${formatMoney(mrpTotal)}</span>` : ""}
        </div>
        <button type="button" class="btn btn-primary" id="addFullStackBtn">Add Combo to Cart</button>
      </div>
    `;

    document.getElementById("addFullStackBtn").onclick = () => {
      picks.forEach((p) => addToCart(p.id, 0, true));
      renderCart();
      openCart();
      showToast("2-Pack combo added to your 4M cart!");
    };
  }

  function initStackBuilder() {
    document.getElementById("goalOptions").addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-opt");
      if (!btn) return;
      document.querySelectorAll("#goalOptions .pill-opt").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.goal = btn.dataset.goal;
      renderStackBuilder();
    });

    document.getElementById("stimOptions").addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-opt");
      if (!btn) return;
      document.querySelectorAll("#stimOptions .pill-opt").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.stim = btn.dataset.stim;
      renderStackBuilder();
    });

    renderStackBuilder();
  }

  /* =========================================================================
     MACRO CALCULATOR & REVIEWS
     ========================================================================= */
  function renderCalcRecommendations(proteinGrams, creatineDose) {
    const recsBox = document.getElementById("calcRecs");
    if (!recsBox) return;
    const proteinPick = findItemById(proteinGrams >= 190 ? "on-whey-2kg" : "avvatar-2kg") || DATA.products[0];
    const creatinePick = findItemById(creatineDose === "6g" ? "creatine-on-250g" : "creatine-mb-250g") || (DATA.creatines && DATA.creatines[0]);
    const recItems = [proteinPick, creatinePick].filter(Boolean);

    recsBox.innerHTML = `
      <span class="calc-recs-title">Recommended Daily 4M Stack</span>
      ${recItems
        .map(
          (item) => `
        <div class="calc-rec-row">
          <div>
            <strong>${item.name}</strong>
            <span>${item.weight} • ${formatMoney(item.price)}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-calc-add="${item.id}">+ Add</button>
        </div>`
        )
        .join("")}
    `;
  }

  function initCalculator() {
    const form = document.getElementById("macroForm");
    const recsBox = document.getElementById("calcRecs");
    if (recsBox) {
      recsBox.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-calc-add]");
        if (!btn) return;
        addToCart(btn.dataset.calcAdd, 0);
        openCart();
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const weight = parseFloat(document.getElementById("calcWeight").value) || 180;
      const days = parseInt(document.getElementById("calcDays").value, 10) || 5;
      const mult = days >= 6 ? 1.1 : days >= 5 ? 1.0 : 0.88;
      const protein = Math.round(weight * mult);
      const creatine = weight >= 200 ? "6g" : "5g";
      const water = (weight * 0.021).toFixed(1) + "L";

      document.getElementById("resProtein").textContent = protein + "g";
      document.getElementById("resCreatine").textContent = creatine;
      document.getElementById("resWater").textContent = water;
      renderCalcRecommendations(protein, creatine);
      showToast(`Targets updated: ${protein}g protein & ${creatine} creatine daily.`);
    });

    renderCalcRecommendations(180, "5g");
  }

  function renderReviews() {
    const grid = document.getElementById("reviewsGrid");
    grid.innerHTML = DATA.reviews
      .map(
        (r) => `
      <article class="review-card">
        <div>
          <div class="review-stars">★★★★★ <span style="color:var(--text-muted); font-size:0.75rem;">Verified Buyer</span></div>
          <p class="review-quote">“${r.quote}”</p>
        </div>
        <div class="review-author">
          <strong>${r.name}</strong>
          <span>${r.role} • ${r.product}</span>
        </div>
      </article>`
      )
      .join("");
  }

  /* =========================================================================
     SHOPPING CART & CHECKOUT ENGINE (INR + STOCK LIMITS)
     ========================================================================= */
  function addToCart(pid, flavorIdx = 0, silent = false) {
    const p = findItemById(pid);
    if (!p) return;
    const flavor = p.flavors[flavorIdx] || p.flavors[0];
    const key = `${p.id}__${flavor}`;

    // Check total qty in cart across flavors for this SKU against available stock
    const totalInCartForSku = state.cart
      .filter((i) => i.id === p.id)
      .reduce((sum, i) => sum + i.qty, 0);

    if (totalInCartForSku >= p.stock) {
      showToast(`Only ${p.stock} unit(s) of ${p.name} (${p.weight}) available in stock.`);
      return;
    }

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        id: p.id,
        name: p.name,
        image: p.image,
        flavor,
        size: p.weight,
        price: p.price,
        stock: p.stock,
        qty: 1
      });
    }

    saveJSON(STORAGE_CART, state.cart);
    renderCart();
    if (!silent) showToast(`Added ${p.name} (${p.weight}) to cart`);

    const badge = document.getElementById("cartCount");
    badge.classList.remove("bump");
    void badge.offsetWidth;
    badge.classList.add("bump");
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((s, item) => s + item.price * item.qty, 0);
    return {
      subtotal,
      shipping: 0,
      total: subtotal,
      count: state.cart.reduce((s, i) => s + i.qty, 0)
    };
  }

  function renderCart() {
    const itemsEl = document.getElementById("cartItems");
    const totals = getCartTotals();
    document.getElementById("cartCount").textContent = totals.count;

    document.getElementById("shippingMeterFill").style.width = totals.count > 0 ? "100%" : "0%";
    document.getElementById("shippingMeterText").innerHTML =
      `Delivery charges <strong>depend on distance</strong> (confirmed on dispatch)`;

    if (!state.cart.length) {
      itemsEl.innerHTML = `<div class="cart-empty"><p>Your 4M gym bag is currently empty.</p><p style="font-size:0.85rem; margin-top:0.4rem;">Pick a supplement pack or combo to begin.</p></div>`;
    } else {
      itemsEl.innerHTML = state.cart
        .map(
          (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <h5>${item.name}</h5>
            <div class="cart-item-meta">${item.flavor} • ${item.size}</div>
            <div class="qty-controls">
              <button type="button" data-qty="-1" data-key="${item.key}">-</button>
              <span>${item.qty}</span>
              <button type="button" data-qty="1" data-key="${item.key}">+</button>
            </div>
          </div>
          <div class="cart-item-right">
            <strong>${formatMoney(item.price * item.qty)}</strong>
            <button type="button" class="remove-item-btn" data-remove="${item.key}">Remove</button>
          </div>
        </div>`
        )
        .join("");
    }

    document.getElementById("cartSubtotal").textContent = formatMoney(totals.subtotal);
    document.getElementById("cartShipping").textContent =
      totals.count === 0 ? "₹0" : "Depends on distance";
    document.getElementById("cartTotal").textContent = formatMoney(totals.total);
  }

  function openCart() {
    document.getElementById("cartDrawer").classList.add("open");
    document.getElementById("cartBackdrop").classList.add("open");
  }

  function closeCart() {
    document.getElementById("cartDrawer").classList.remove("open");
    document.getElementById("cartBackdrop").classList.remove("open");
  }

  function initCartEvents() {
    document.getElementById("openCartBtn").addEventListener("click", openCart);
    document.getElementById("closeCartBtn").addEventListener("click", closeCart);
    document.getElementById("cartBackdrop").addEventListener("click", closeCart);

    document.getElementById("cartItems").addEventListener("click", (e) => {
      const qtyBtn = e.target.closest("[data-qty]");
      if (qtyBtn) {
        const delta = parseInt(qtyBtn.dataset.qty, 10);
        const item = state.cart.find((i) => i.key === qtyBtn.dataset.key);
        if (item) {
          if (delta > 0) {
            const skuTotal = state.cart
              .filter((i) => i.id === item.id)
              .reduce((s, i) => s + i.qty, 0);
            if (skuTotal >= item.stock) {
              showToast(`Max available stock (${item.stock}) reached for ${item.name}.`);
              return;
            }
          }
          item.qty += delta;
          if (item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== item.key);
          saveJSON(STORAGE_CART, state.cart);
          renderCart();
        }
        return;
      }
      const remBtn = e.target.closest("[data-remove]");
      if (remBtn) {
        state.cart = state.cart.filter((i) => i.key !== remBtn.dataset.remove);
        saveJSON(STORAGE_CART, state.cart);
        renderCart();
      }
    });

    document.getElementById("whatsappCartBtn").addEventListener("click", () => {
      if (!state.cart.length) {
        showToast("Add at least one item before ordering via WhatsApp.");
        return;
      }
      closeCart();
      openModal("waLocationModal");
    });

    const waDetectBtn = document.getElementById("waDetectLocBtn");
    if (waDetectBtn) {
      waDetectBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
          showToast("GPS location not supported on this browser.");
          return;
        }
        waDetectBtn.disabled = true;
        waDetectBtn.textContent = "Getting GPS...";
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(6);
            const lng = pos.coords.longitude.toFixed(6);
            const addrEl = document.getElementById("waCustAddress");
            const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
            if (addrEl) {
              addrEl.value = addrEl.value.trim() ? `${addrEl.value.trim()}\nGPS: ${mapsLink}` : `GPS: ${mapsLink}`;
            }
            waDetectBtn.disabled = false;
            waDetectBtn.textContent = "📍 GPS Location Added";
            showToast("GPS location link added!");
          },
          () => {
            waDetectBtn.disabled = false;
            waDetectBtn.textContent = "📍 Add Current GPS Location";
            showToast("Location permission denied. Please type your address.");
          },
          { timeout: 8000 }
        );
      });
    }

    const waLocForm = document.getElementById("waLocationForm");
    if (waLocForm) {
      waLocForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!state.cart.length) return;
        const name = document.getElementById("waCustName").value.trim();
        const phone = document.getElementById("waCustPhone").value.trim();
        const address = document.getElementById("waCustAddress").value.trim();
        if (!name || !phone || !address) {
          showToast("Please enter your name, phone, and delivery address.");
          return;
        }
        const totals = getCartTotals();
        const lines = state.cart.map(
          (item, idx) =>
            `${idx + 1}. ${item.name} (${item.flavor} • ${item.size}) × ${item.qty} = ${formatMoney(item.price * item.qty)}`
        );
        const msg = [
          "*4M SUPPLEMENT — NEW WHATSAPP ORDER*",
          `Customer: ${name}`,
          `Phone: ${phone}`,
          `Delivery Location: ${address}`,
          "",
          ...lines,
          `Subtotal: ${formatMoney(totals.subtotal)}`,
          `Shipping: Depends on distance (confirmed on dispatch)`,
          `*Total (excl. distance delivery): ${formatMoney(totals.total)}*`
        ].join("\n");
        closeModal("waLocationModal");
        window.open(buildWhatsAppUrl(msg), "_blank", "noopener");
      });
    }

    document.getElementById("checkoutBtn").addEventListener("click", () => {
      if (!state.cart.length) {
        showToast("Add at least one supplement pack before checking out.");
        return;
      }
      closeCart();
      setCheckoutStep(1);
      openModal("checkoutModal");
    });
  }

  /* =========================================================================
     MULTI-STEP ONLINE CHECKOUT & ORDER TRACKING
     ========================================================================= */
  function openModal(id) {
    document.getElementById(id).classList.add("open");
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove("open");
  }

  function setCheckoutStep(step) {
    document.querySelectorAll(".checkout-pane").forEach((p) => {
      p.classList.toggle("active", parseInt(p.dataset.pane, 10) === step);
    });
    document.querySelectorAll(".c-step").forEach((s) => {
      const n = parseInt(s.dataset.step, 10);
      s.classList.toggle("active", n === step);
      s.classList.toggle("done", n < step);
    });
    if (step === 2) updateMiniCheckoutSummary();
  }

  function updateUpiQr(totalAmount) {
    const upiId = DATA.brand.upiId || "Vyapar.178760148393@hdfcbank";
    const amountEl = document.getElementById("upiPayAmount");
    const upiIdText = document.getElementById("upiIdText");

    if (upiIdText) upiIdText.textContent = upiId;
    if (amountEl) amountEl.textContent = formatMoney(totalAmount);
  }

  function updateMiniCheckoutSummary() {
    const speed = document.querySelector('input[name="deliverySpeed"]:checked')?.value || "standard";
    const totals = getCartTotals(speed);
    const speedLabel = speed === "express" ? "Express Priority" : speed === "pickup" ? "Selaiyur Store Pickup" : "Standard";
    const shipText = speed === "pickup" ? "FREE (Store Pickup)" : "Depends on distance";
    document.getElementById("checkoutSummaryMini").innerHTML = `
      <div style="display:flex; justify-content:space-between;"><span>Items (${totals.count})</span><strong>${formatMoney(totals.subtotal)}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span>Shipping (${speedLabel})</span><strong>${shipText}</strong></div>
      <div style="display:flex; justify-content:space-between; font-size:1.15rem; margin-top:0.45rem; border-top:1px solid var(--border-subtle); padding-top:0.45rem;"><span>Order Total</span><strong class="text-red">${formatMoney(totals.total)}</strong></div>
    `;
    updateUpiQr(totals.total);
  }

  async function postJsonApi(url, payload) {
    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) return { ok: false, offline: resp.status === 404 };
      return await resp.json();
    } catch {
      return { ok: false, offline: true };
    }
  }

  function initCheckout() {
    document.getElementById("toStep2Btn").addEventListener("click", () => {
      const reqIds = ["ordName", "ordPhone", "ordEmail", "ordAddress", "ordCity", "ordZip"];
      for (const id of reqIds) {
        const inp = document.getElementById(id);
        if (!inp.value.trim()) {
          inp.focus();
          showToast("Please complete all shipping fields.");
          return;
        }
      }
      setCheckoutStep(2);
    });

    document.getElementById("backToStep1Btn").addEventListener("click", () => setCheckoutStep(1));

    const copyUpiBtn = document.getElementById("copyUpiBtn");
    if (copyUpiBtn) {
      copyUpiBtn.addEventListener("click", () => {
        const upiId = DATA.brand.upiId || "Vyapar.178760148393@hdfcbank";
        if (navigator.clipboard) navigator.clipboard.writeText(upiId);
        showToast("Store UPI ID copied: " + upiId);
      });
    }

    document.querySelectorAll('input[name="deliverySpeed"]').forEach((r) => {
      r.addEventListener("change", updateMiniCheckoutSummary);
    });

    document.querySelectorAll('input[name="paymentType"]').forEach((r) => {
      r.addEventListener("change", (e) => {
        const upiBox = document.getElementById("upiInfoBox");
        if (upiBox) upiBox.classList.toggle("hidden", e.target.value !== "instant");
      });
    });

    document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("placeOrderBtn");
      const speed = document.querySelector('input[name="deliverySpeed"]:checked').value;
      const payType = document.querySelector('input[name="paymentType"]:checked').value;
      const utrInput = document.getElementById("upiUtrInput");
      const utr = utrInput ? utrInput.value.trim() : "";

      if (payType === "instant" && !/^[A-Za-z0-9]{6,30}$/.test(utr)) {
        if (utrInput) utrInput.focus();
        showToast("Please scan the QR and enter your 12-digit UPI UTR / Ref number.");
        return;
      }

      const totals = getCartTotals(speed);
      const orderId = "4M-2026-" + Math.floor(1000 + Math.random() * 9000);
      const deliveryMethod =
        speed === "express" ? "Express 24h Air" : speed === "pickup" ? "Store Pickup (Selaiyur)" : "Standard Dispatch";
      const paymentMethod =
        payType === "instant"
          ? `Prepaid UPI QR (UTR: ${utr})`
          : payType === "store"
          ? "Pay at Store (Selaiyur)"
          : "Cash on Delivery";

      const newOrder = {
        id: orderId,
        date: new Date().toISOString(),
        customer: {
          name: document.getElementById("ordName").value.trim(),
          email: document.getElementById("ordEmail").value.trim(),
          phone: document.getElementById("ordPhone").value.trim(),
          address: `${document.getElementById("ordAddress").value.trim()}, ${document.getElementById("ordCity").value.trim()} ${document.getElementById("ordZip").value.trim()}`
        },
        items: state.cart.map((i) => ({ ...i })),
        subtotal: totals.subtotal,
        shipping: totals.shipping,
        total: totals.total,
        utr: payType === "instant" ? utr : "",
        paymentMethod,
        deliverySpeed: speed,
        deliveryMethod,
        stage: 1
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Confirming Order...";
      }

      const apiResult = await postJsonApi("/api/order", {
        orderId: newOrder.id,
        customer: newOrder.customer,
        items: newOrder.items,
        deliverySpeed: speed,
        paymentMethod: newOrder.paymentMethod,
        utr: newOrder.utr,
        upiId: payType === "instant" ? DATA.brand.upiId : ""
      });

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Place Online Order";
      }

      state.orders.unshift(newOrder);
      saveJSON(STORAGE_ORDERS, state.orders);

      state.cart = [];
      saveJSON(STORAGE_CART, state.cart);
      renderCart();
      if (utrInput) utrInput.value = "";

      let deliveryStatusNote = "Saved on this device. Tap Send on WhatsApp below to dispatch immediately.";
      if (apiResult.ok && apiResult.customerEmailSent && apiResult.storeEmailSent) {
        deliveryStatusNote = `Receipt emailed to <strong>${newOrder.customer.email}</strong> &amp; store alert sent to <strong>4msupplement@gmail.com</strong>.`;
      } else if (apiResult.ok && apiResult.storeEmailSent) {
        deliveryStatusNote = `Order alert emailed to <strong>4msupplement@gmail.com</strong>.`;
      } else if (apiResult.ok && !apiResult.storeEmailSent && !apiResult.customerEmailSent) {
        deliveryStatusNote = `Order recorded on server (set Gmail App Password in Vercel env vars to auto-email receipts).`;
      }

      const waOrderMsg = [
        `*4M SUPPLEMENT — ORDER ${newOrder.id}*`,
        `Customer: ${newOrder.customer.name} (${newOrder.customer.phone})`,
        `Email: ${newOrder.customer.email}`,
        `Ship To: ${newOrder.customer.address}`,
        ...newOrder.items.map((i, idx) => `${idx + 1}. ${i.name} (${i.flavor} • ${i.size}) × ${i.qty} = ${formatMoney(i.price * i.qty)}`),
        `Method: ${newOrder.deliveryMethod} | ${newOrder.paymentMethod}`,
        newOrder.utr ? `UPI UTR Ref: ${newOrder.utr}` : null,
        `*Total Payable: ${formatMoney(newOrder.total)}*`
      ]
        .filter(Boolean)
        .join("\n");

      document.getElementById("orderConfirmPane").innerHTML = `
        <div class="order-receipt">
          <div class="receipt-check">✓</div>
          <h3 style="font-family:var(--font-display); font-size:1.85rem;">ORDER CONFIRMED!</h3>
          <p style="color:var(--text-muted);">${deliveryStatusNote}</p>
          <div class="order-id-pill">ORDER ID: <strong>${newOrder.id}</strong></div>
          <div class="checkout-order-mini" style="text-align:left;">
            <div><strong>Ship To:</strong> ${newOrder.customer.address}</div>
            <div><strong>Method:</strong> ${newOrder.deliveryMethod} • ${newOrder.paymentMethod}</div>
            <div><strong>Total Payable:</strong> <span class="text-red">${formatMoney(newOrder.total)}</span></div>
          </div>
          <div style="display:flex; gap:0.65rem; justify-content:center; flex-wrap:wrap; margin-top:1rem;">
            <button type="button" class="btn btn-primary" id="receiptTrackBtn">Track This Order</button>
            <a href="${buildWhatsAppUrl(waOrderMsg)}" target="_blank" rel="noopener" class="btn btn-whatsapp">Send on WhatsApp</a>
            <button type="button" class="btn btn-ghost" id="receiptPrintBtn">Print Receipt</button>
            <button type="button" class="btn btn-ghost" id="receiptDoneBtn">Continue Shopping</button>
          </div>
        </div>
      `;

      setCheckoutStep(3);
      showToast(`Order ${orderId} placed successfully!`);

      document.getElementById("receiptTrackBtn").onclick = () => {
        closeModal("checkoutModal");
        openTrackerWithId(orderId);
      };
      document.getElementById("receiptPrintBtn").onclick = () => window.print();
      document.getElementById("receiptDoneBtn").onclick = () => closeModal("checkoutModal");
    });
  }

  /* =========================================================================
     ORDER TRACKER
     ========================================================================= */
  function renderTrackedOrder(order) {
    const res = document.getElementById("trackerResult");
    if (!order) {
      res.innerHTML = `<div class="tracker-card" style="border-color:var(--red);">No order found with that ID. Try <strong>4M-2026-1001</strong> or place a new order.</div>`;
      return;
    }
    const stages = ["Order Confirmed", "Packed & Sealed", "In Transit", "Delivered"];
    res.innerHTML = `
      <div class="tracker-card">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
          <div>
            <strong style="font-family:var(--font-mono); font-size:1.05rem;">${order.id}</strong>
            <div style="font-size:0.82rem; color:var(--text-muted);">${new Date(order.date).toLocaleString()} • ${order.deliveryMethod}</div>
          </div>
          <strong class="text-red" style="font-size:1.15rem;">${formatMoney(order.total)}</strong>
        </div>
        <div class="tracker-stepper">
          ${stages
            .map((label, idx) => `<div class="t-stage ${idx + 1 <= order.stage ? "reached" : ""}">${idx + 1}. ${label}</div>`)
            .join("")}
        </div>
        <div style="font-size:0.86rem; color:var(--text-muted);">
          <strong>Items:</strong> ${order.items.map((i) => `${i.qty}× ${i.name} (${i.size})`).join(", ")}<br/>
          <strong>Destination:</strong> ${order.customer.address}
        </div>
      </div>
    `;
  }

  function renderSavedOrdersList() {
    const box = document.getElementById("savedOrdersList");
    box.innerHTML = `
      <h4 style="font-family:var(--font-display); font-size:1rem; letter-spacing:0.06em; color:var(--text-muted); margin-bottom:0.4rem;">RECENT ORDERS ON THIS DEVICE</h4>
      ${state.orders
        .slice(0, 5)
        .map(
          (o) => `
        <div class="saved-order-chip" data-track-id="${o.id}">
          <div>
            <strong style="font-family:var(--font-mono);">${o.id}</strong>
            <span style="font-size:0.8rem; color:var(--text-muted); margin-left:0.6rem;">${o.items.length} item(s)</span>
          </div>
          <span>${formatMoney(o.total)} →</span>
        </div>`
        )
        .join("")}
    `;
  }

  function openTrackerWithId(orderId) {
    document.getElementById("trackOrderIdInput").value = orderId || "";
    const found = orderId
      ? state.orders.find((o) => o.id.toUpperCase() === orderId.toUpperCase())
      : state.orders[0];
    renderTrackedOrder(found);
    renderSavedOrdersList();
    openModal("trackerModal");
  }

  function initTrackerAndModals() {
    document.getElementById("openTrackerBtn").addEventListener("click", () => openTrackerWithId(""));
    document.getElementById("footerTrackBtn").addEventListener("click", () => openTrackerWithId(""));

    document.getElementById("trackSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("trackOrderIdInput").value.trim();
      const found = state.orders.find((o) => o.id.toUpperCase() === id.toUpperCase());
      renderTrackedOrder(found);
    });

    document.getElementById("savedOrdersList").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-track-id]");
      if (!chip) return;
      const found = state.orders.find((o) => o.id === chip.dataset.trackId);
      document.getElementById("trackOrderIdInput").value = chip.dataset.trackId;
      renderTrackedOrder(found);
    });

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
    });
  }

  /* =========================================================================
     CONTACT FORM & MOBILE MENU
     ========================================================================= */
  function initContactAndNav() {
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const nav = document.getElementById("mainNav");
    const navLinks = Array.from(nav.querySelectorAll(".nav-link"));

    mobileBtn.addEventListener("click", () => nav.classList.toggle("open"));
    navLinks.forEach((a) => {
      a.addEventListener("click", () => nav.classList.remove("open"));
    });

    // Live active section highlight in navigation
    const sections = navLinks
      .map((a) => {
        const href = a.getAttribute("href");
        return href && href.startsWith("#") ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    function updateActiveNav() {
      const scrollY = window.scrollY + 140;
      let activeId = sections[0]?.id || "";
      for (const sec of sections) {
        if (sec.offsetTop <= scrollY) activeId = sec.id;
      }
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
      });
    }
    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCart();
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
        nav.classList.remove("open");
      }
    });

    document.getElementById("copyAddressBtn").addEventListener("click", () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(DATA.brand.address);
      }
      showToast("4M Supplement address copied!");
    });

    document.getElementById("contactForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("contactSubmitBtn");
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const phone = document.getElementById("contactPhone").value.trim();
      const topic = document.getElementById("contactTopic").value;
      const message = document.getElementById("contactMessage").value.trim();
      const ticketId = "4M-IN-" + Math.floor(10000 + Math.random() * 89999);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending Inquiry...";
      }
      const apiResult = await postJsonApi("/api/contact", {
        ticketId,
        name,
        email,
        phone,
        topic,
        message
      });
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Inquiry";
      }

      const waText = [
        `*4M SUPPLEMENT INQUIRY (${ticketId})*`,
        `Name: ${name}`,
        phone ? `Phone: ${phone}` : null,
        `Email: ${email}`,
        `Topic: ${topic}`,
        `Message: ${message}`
      ]
        .filter(Boolean)
        .join("\n");

      const emailNote =
        apiResult.ok && apiResult.storeEmailSent
          ? `Emailed to <strong>4msupplement@gmail.com</strong>${apiResult.customerEmailSent ? " &amp; confirmation sent to your inbox." : "."}`
          : `Saved locally. Tap WhatsApp below for immediate support.`;

      const box = document.getElementById("contactTicketBox");
      box.classList.remove("hidden");
      box.innerHTML = `
        <div><strong>Ticket ${ticketId} Received!</strong> Thanks, ${name}. ${emailNote}</div>
        <div style="margin-top:0.55rem;">
          <a href="${buildWhatsAppUrl(waText)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">Send Now via WhatsApp →</a>
        </div>
      `;
      e.target.reset();
      showToast(`Inquiry logged (${ticketId})`);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initScrollProgress();
    initRevealObserver();
    animateHeroCounters();
    initHeroTilt();
    initEmberCanvas();
    renderCatalog();
    renderMassGainers();
    renderOats();
    renderPreWorkouts();
    renderCreatines();
    renderFatBurners();
    renderFishOils();
    renderMultivitamins();
    initCatalogEvents();
    initStackBuilder();
    initCalculator();
    renderReviews();
    renderCart();
    initCartEvents();
    initCheckout();
    initTrackerAndModals();
    initContactAndNav();
  });
})();
