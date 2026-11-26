(() => {
  "use strict";

  const products = window.SELPAK_PRODUCTS || [];
  const categories = window.SELPAK_CATEGORIES || [];
  const byId = new Map(products.map((product) => [product.id, product]));
  const pricedProducts = products.filter((product) => Number.isFinite(product.mrp));
  const maxMRP = Math.max(...pricedProducts.map((product) => product.mrp), 2650);
  const storageKeys = { cart: "selpak-cart-v1", wishlist: "selpak-wishlist-v1" };
  const featuredIds = ["toilet-plain-24", "facial-boutique-48", "kitchen-3plus1-promo"];
  const everydayIds = ["toilet-comfort-4", "facial-soft-pack-200", "wipes-classic-15x3", "hanky-flower"];
  const state = {
    search: "",
    category: "all",
    minPrice: 0,
    maxPrice: maxMRP,
    includeUnpriced: true,
    sort: "featured",
    cart: readCart(),
    wishlist: readWishlist(),
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const formatMoney = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;
  const formatMRP = (amount) => `₹ ${Number(amount).toLocaleString("en-IN")}/-`;
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
  })[character]);

  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKeys.cart) || "{}");
      return Object.fromEntries(Object.entries(saved).filter(([id, qty]) => byId.has(id) && Number.isInteger(qty) && qty > 0 && byId.get(id).mrp !== null));
    } catch {
      return {};
    }
  }

  function readWishlist() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKeys.wishlist) || "[]");
      return Array.isArray(saved) ? saved.filter((id) => byId.has(id)) : [];
    } catch {
      return [];
    }
  }

  function saveState() {
    localStorage.setItem(storageKeys.cart, JSON.stringify(state.cart));
    localStorage.setItem(storageKeys.wishlist, JSON.stringify(state.wishlist));
  }

  function iconHeart() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 8.7c0 5.2-8.5 10.1-8.5 10.1S3.5 13.9 3.5 8.7A4.2 4.2 0 0 1 12 6.8a4.2 4.2 0 0 1 8.5 1.9Z"></path></svg>';
  }

  function countCartItems() {
    return Object.values(state.cart).reduce((sum, quantity) => sum + quantity, 0);
  }

  function subtotal() {
    return Object.entries(state.cart).reduce((sum, [id, quantity]) => sum + byId.get(id).mrp * quantity, 0);
  }

  function productPrice(product) {
    return product.mrp === null ? '<span class="price-unlisted">MRP not listed</span>' : `<span>${formatMRP(product.mrp)}</span>`;
  }

  function productCard(product, variant = "") {
    const saved = state.wishlist.includes(product.id);
    const priceExists = product.mrp !== null;
    const packNote = product.caseQuantity ? `Case quantity ${product.caseQuantity}` : "2026 catalogue";
    return `
      <article class="product-card ${variant}" data-product="${escapeHTML(product.id)}">
        <div class="product-card-media">
          <button class="product-image-button" type="button" data-detail-id="${escapeHTML(product.id)}" aria-label="View details for ${escapeHTML(product.name)}">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">
          </button>
          <span class="product-card-index">SELPAK · 0${product.cataloguePage}</span>
          <button class="wishlist-toggle ${saved ? "is-saved" : ""}" type="button" data-wishlist-id="${escapeHTML(product.id)}" aria-label="${saved ? "Remove" : "Add"} ${escapeHTML(product.name)} ${saved ? "from" : "to"} saved products" aria-pressed="${saved}">${iconHeart()}</button>
          <button class="quick-view" type="button" data-detail-id="${escapeHTML(product.id)}">Quick view <span aria-hidden="true">↗</span></button>
        </div>
        <div class="product-card-info">
          <p class="eyebrow product-category">${escapeHTML(product.category)}</p>
          <button class="product-name-button" type="button" data-detail-id="${escapeHTML(product.id)}"><h3>${escapeHTML(product.name)}</h3></button>
          <p class="product-card-note">${escapeHTML(packNote)}</p>
          <div class="product-card-bottom"><div class="card-price">${productPrice(product)}</div><button class="add-button" type="button" data-add-id="${escapeHTML(product.id)}" ${priceExists ? "" : "disabled"} aria-label="${priceExists ? `Add ${escapeHTML(product.name)} to bag` : "Cannot add: price not listed in catalogue"}">${priceExists ? "Add to bag" : "Price not listed"}<span aria-hidden="true">${priceExists ? "+" : "—"}</span></button></div>
        </div>
      </article>`;
  }

  function renderCategories() {
    const grid = $("#categoryGrid");
    const filter = $("#categoryFilter");
    grid.innerHTML = categories.map((category, index) => {
      const items = products.filter((product) => product.category === category);
      const image = items[0]?.image || "";
      const displayCount = String(items.length).padStart(2, "0");
      return `<button class="category-card category-card-${index + 1}" type="button" data-category-select="${escapeHTML(category)}">
        <span class="category-card-photo"><img src="${escapeHTML(image)}" alt="" loading="lazy"></span>
        <span class="category-card-label"><span class="category-index">0${index + 1} / ${displayCount} ITEMS</span><strong>${escapeHTML(category)}</strong><span class="category-arrow" aria-hidden="true">↗</span></span>
      </button>`;
    }).join("");
    filter.insertAdjacentHTML("beforeend", categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join(""));
  }

  function getFilteredProducts() {
    let visible = products.filter((product) => {
      if (state.category !== "all" && product.category !== state.category) return false;
      if (product.mrp === null && !state.includeUnpriced) return false;
      if (product.mrp !== null && (product.mrp < state.minPrice || product.mrp > state.maxPrice)) return false;
      if (state.search) {
        const query = state.search.toLocaleLowerCase();
        const haystack = `${product.name} ${product.category} ${product.barcode || ""} ${product.id}`.toLocaleLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (state.sort === "price-asc") visible.sort((a, b) => (a.mrp ?? Infinity) - (b.mrp ?? Infinity) || a.name.localeCompare(b.name));
    if (state.sort === "price-desc") visible.sort((a, b) => (b.mrp ?? -Infinity) - (a.mrp ?? -Infinity) || a.name.localeCompare(b.name));
    if (state.sort === "name-asc") visible.sort((a, b) => a.name.localeCompare(b.name));
    if (state.sort === "name-desc") visible.sort((a, b) => b.name.localeCompare(a.name));
    return visible;
  }

  function renderCatalogue() {
    const visible = getFilteredProducts();
    $("#productGrid").innerHTML = visible.map((product) => productCard(product)).join("");
    $("#catalogueCount").textContent = `${visible.length} ${visible.length === 1 ? "product" : "products"}`;
    $("#emptyState").hidden = visible.length > 0;
    $("#productGrid").hidden = visible.length === 0;
    const active = state.category !== "all" || state.minPrice > 0 || state.maxPrice < maxMRP || !state.includeUnpriced;
    $("#filterActiveDot").classList.toggle("is-active", active);
    $("#minPriceValue").textContent = formatMoney(state.minPrice);
    $("#maxPriceValue").textContent = formatMoney(state.maxPrice);
    $("#priceRangeSummary").textContent = `${formatMoney(state.minPrice)} – ${formatMoney(state.maxPrice)}`;
  }

  function renderEditorialCards() {
    $("#featuredGrid").innerHTML = featuredIds.map((id, index) => {
      const product = byId.get(id);
      return `<div class="featured-item featured-item-${index + 1}">${productCard(product, "featured-product-card")}</div>`;
    }).join("");
    $("#everydayGrid").innerHTML = everydayIds.map((id, index) => {
      const product = byId.get(id);
      return `<div class="everyday-item everyday-item-${index + 1}">${productCard(product, "everyday-product-card")}</div>`;
    }).join("");
  }

  function updateCounts() {
    const cartCount = countCartItems();
    $("#cartCount").textContent = cartCount;
    $("#drawerCartCount").textContent = `(${cartCount})`;
    $("#wishlistCount").textContent = state.wishlist.length;
    $("#drawerWishlistCount").textContent = `(${state.wishlist.length})`;
  }

  function renderCart() {
    const entries = Object.entries(state.cart).filter(([id]) => byId.has(id));
    const empty = entries.length === 0;
    $("#cartEmpty").hidden = !empty;
    $("#cartSummary").hidden = empty;
    $("#cartItems").hidden = empty;
    $("#cartItems").innerHTML = entries.map(([id, quantity]) => {
      const product = byId.get(id);
      return `<article class="drawer-product"><button class="drawer-product-image" type="button" data-detail-id="${escapeHTML(id)}"><img src="${escapeHTML(product.image)}" alt="" loading="lazy"></button><div class="drawer-product-copy"><p class="eyebrow">${escapeHTML(product.category)}</p><h3>${escapeHTML(product.name)}</h3><span>${formatMRP(product.mrp)}</span><div class="quantity-control" aria-label="Quantity for ${escapeHTML(product.name)}"><button type="button" data-cart-action="minus" data-id="${escapeHTML(id)}" aria-label="Decrease quantity">−</button><span>${quantity}</span><button type="button" data-cart-action="plus" data-id="${escapeHTML(id)}" aria-label="Increase quantity">+</button></div></div><button class="remove-item" type="button" data-cart-action="remove" data-id="${escapeHTML(id)}" aria-label="Remove ${escapeHTML(product.name)}">×</button></article>`;
    }).join("");
    $("#cartSubtotal").textContent = formatMoney(subtotal());
    $("#checkoutSubtotal").textContent = formatMoney(subtotal());
    updateCounts();
  }

  function renderWishlist() {
    const saved = state.wishlist.map((id) => byId.get(id)).filter(Boolean);
    const empty = saved.length === 0;
    $("#wishlistEmpty").hidden = !empty;
    $("#wishlistItems").hidden = empty;
    $("#wishlistItems").innerHTML = saved.map((product) => `<article class="drawer-product wishlist-product"><button class="drawer-product-image" type="button" data-detail-id="${escapeHTML(product.id)}"><img src="${escapeHTML(product.image)}" alt="" loading="lazy"></button><div class="drawer-product-copy"><p class="eyebrow">${escapeHTML(product.category)}</p><h3>${escapeHTML(product.name)}</h3><span>${product.mrp === null ? '<span class="price-unlisted">MRP not listed</span>' : formatMRP(product.mrp)}</span><button class="text-link wishlist-remove" type="button" data-wishlist-id="${escapeHTML(product.id)}">Remove from saved <span aria-hidden="true">×</span></button></div>${product.mrp === null ? "" : `<button class="mini-add" type="button" data-add-id="${escapeHTML(product.id)}" aria-label="Add ${escapeHTML(product.name)} to bag">+</button>`}</article>`).join("");
    updateCounts();
  }

  function toggleWishlist(id) {
    if (!byId.has(id)) return;
    state.wishlist = state.wishlist.includes(id) ? state.wishlist.filter((savedId) => savedId !== id) : [...state.wishlist, id];
    saveState();
    renderCatalogue();
    renderEditorialCards();
    renderWishlist();
    showToast(state.wishlist.includes(id) ? "Saved to your edit." : "Removed from saved pieces.");
  }

  function addToCart(id) {
    const product = byId.get(id);
    if (!product || product.mrp === null) {
      showToast("This catalogue entry has no listed M.R.P. and cannot be added to the demo bag.");
      return;
    }
    state.cart[id] = (state.cart[id] || 0) + 1;
    saveState();
    renderCart();
    showToast("Added to your bag.");
  }

  function adjustCart(id, action) {
    if (!state.cart[id]) return;
    if (action === "remove" || (action === "minus" && state.cart[id] === 1)) delete state.cart[id];
    else if (action === "minus") state.cart[id] -= 1;
    else if (action === "plus") state.cart[id] += 1;
    saveState();
    renderCart();
  }

  function detailMarkup(product) {
    const specs = product.specifications.length ? product.specifications.map(([label, value]) => `<div class="spec-row"><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("") : "";
    const details = [
      product.caseQuantity ? ["Case quantity", String(product.caseQuantity)] : null,
      product.barcode ? ["Product barcode", product.barcode] : null,
      ["Catalogue page", String(product.cataloguePage)],
    ].filter(Boolean).map(([label, value]) => `<div class="spec-row"><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("");
    const saved = state.wishlist.includes(product.id);
    return `<div class="detail-layout">
      <div class="detail-gallery"><button class="dialog-close" type="button" data-close-product aria-label="Close product details">×</button><div class="detail-main-image" id="detailMainImage"><img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}"></div><div class="gallery-controls"><button type="button" class="gallery-thumb is-active" data-gallery-mode="pack"><img src="${escapeHTML(product.image)}" alt=""><span>Pack view</span></button><button type="button" class="gallery-thumb" data-gallery-mode="detail"><span class="zoom-thumb"><img src="${escapeHTML(product.image)}" alt=""></span><span>Closer look</span></button></div><p class="gallery-caption">Original catalogue image · 2026</p></div>
      <div class="detail-copy"><p class="eyebrow">${escapeHTML(product.category)} · CATALOGUE ${String(product.cataloguePage).padStart(2, "0")}</p><h2 id="productDetailTitle">${escapeHTML(product.name)}</h2><div class="detail-price">${product.mrp === null ? '<span class="price-unlisted">M.R.P. not listed in the catalogue</span>' : `<strong>${formatMRP(product.mrp)}</strong><span>Catalogue M.R.P.</span>`}</div><p class="detail-source-note">Product name and details are shown as listed in the supplied Selpak Product Catalogue 2026.</p><dl class="spec-list">${specs}${details}</dl><div class="detail-actions"><button class="button button-primary" type="button" data-add-id="${escapeHTML(product.id)}" ${product.mrp === null ? "disabled" : ""}>${product.mrp === null ? "Not available in demo bag" : "Add to bag"}<span aria-hidden="true">${product.mrp === null ? "—" : "+"}</span></button><button class="detail-save ${saved ? "is-saved" : ""}" type="button" data-wishlist-id="${escapeHTML(product.id)}" aria-pressed="${saved}">${iconHeart()}<span>${saved ? "Saved" : "Save for later"}</span></button></div><p class="detail-no-price-note" ${product.mrp === null ? "" : "hidden"}>The catalogue provides specifications for this item but does not list an M.R.P.</p></div>
    </div>`;
  }

  function openProduct(id) {
    const product = byId.get(id);
    if (!product) return;
    $("#productDialogContent").innerHTML = detailMarkup(product);
    $("#productDialog").showModal();
  }

  function openDrawer(which) {
    closeDrawer();
    const drawer = which === "cart" ? $("#cartDrawer") : $("#wishlistDrawer");
    drawer.inert = false;
    drawer.setAttribute("aria-hidden", "false");
    drawer.classList.add("is-open");
    $("#drawerBackdrop").hidden = false;
    document.body.classList.add("drawer-open");
    const closeButton = $("[data-close-drawer]", drawer);
    if (closeButton) closeButton.focus();
  }

  function closeDrawer() {
    $$(".side-drawer").forEach((drawer) => {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      drawer.inert = true;
    });
    $("#drawerBackdrop").hidden = true;
    document.body.classList.remove("drawer-open");
  }

  let toastTimer;
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function syncFilters() {
    $("#categoryFilter").value = state.category;
    $("#minPrice").value = state.minPrice;
    $("#maxPrice").value = state.maxPrice;
    $("#includeUnpriced").checked = state.includeUnpriced;
    $("#sortSelect").value = state.sort;
    $("#searchInput").value = state.search;
    renderCatalogue();
  }

  function resetFilters() {
    state.search = "";
    state.category = "all";
    state.minPrice = 0;
    state.maxPrice = maxMRP;
    state.includeUnpriced = true;
    state.sort = "featured";
    syncFilters();
  }

  function filterForCategory(category) {
    state.category = categories.includes(category) ? category : "all";
    $("#categoryFilter").value = state.category;
    renderCatalogue();
    $("#catalogue").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleClick(event) {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.matches("[data-detail-id]")) openProduct(target.dataset.detailId);
    if (target.matches("[data-add-id]")) addToCart(target.dataset.addId);
    if (target.matches("[data-wishlist-id]")) toggleWishlist(target.dataset.wishlistId);
    if (target.matches("[data-category-select]")) filterForCategory(target.dataset.categorySelect);
    if (target.matches("[data-close-drawer]")) closeDrawer();
    if (target.matches("[data-go-catalogue]")) $("#catalogue").scrollIntoView({ behavior: "smooth" });
    if (target.matches("[data-cart-action]")) adjustCart(target.dataset.id, target.dataset.cartAction);
    if (target.matches("[data-close-product]")) $("#productDialog").close();
    if (target.matches("[data-close-checkout]")) $("#checkoutDialog").close();
    if (target.matches("[data-gallery-mode]")) {
      const mode = target.dataset.galleryMode;
      $("#detailMainImage").classList.toggle("is-zoom", mode === "detail");
      $$(".gallery-thumb").forEach((button) => button.classList.toggle("is-active", button === target));
    }
  }

  function bindEvents() {
    document.addEventListener("click", handleClick);
    $("#cartOpen").addEventListener("click", () => openDrawer("cart"));
    $("#wishlistOpen").addEventListener("click", () => openDrawer("wishlist"));
    $("#drawerBackdrop").addEventListener("click", closeDrawer);
    $("#searchInput").addEventListener("input", (event) => { state.search = event.target.value.trim(); renderCatalogue(); });
    $("#categoryFilter").addEventListener("change", (event) => { state.category = event.target.value; renderCatalogue(); });
    $("#sortSelect").addEventListener("change", (event) => { state.sort = event.target.value; renderCatalogue(); });
    $("#includeUnpriced").addEventListener("change", (event) => { state.includeUnpriced = event.target.checked; renderCatalogue(); });
    $("#minPrice").addEventListener("input", (event) => {
      state.minPrice = Number(event.target.value);
      if (state.minPrice > state.maxPrice) state.maxPrice = state.minPrice;
      $("#maxPrice").value = state.maxPrice;
      renderCatalogue();
    });
    $("#maxPrice").addEventListener("input", (event) => {
      state.maxPrice = Number(event.target.value);
      if (state.maxPrice < state.minPrice) state.minPrice = state.maxPrice;
      $("#minPrice").value = state.minPrice;
      renderCatalogue();
    });
    $("#resetFilters").addEventListener("click", resetFilters);
    $("#emptyReset").addEventListener("click", resetFilters);
    $("#filterToggle").addEventListener("click", () => {
      const panel = $("#filterPanel");
      const expanded = $("#filterToggle").getAttribute("aria-expanded") === "true";
      $("#filterToggle").setAttribute("aria-expanded", String(!expanded));
      panel.classList.toggle("is-open", !expanded);
    });
    $$(".search-jump").forEach((button) => button.addEventListener("click", () => {
      $("#catalogue").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => $("#searchInput").focus(), 500);
    }));
    $("#menuToggle").addEventListener("click", () => {
      const header = $(".site-header");
      const expanded = $("#menuToggle").getAttribute("aria-expanded") === "true";
      $("#menuToggle").setAttribute("aria-expanded", String(!expanded));
      header.classList.toggle("nav-open", !expanded);
    });
    $$(".main-nav a").forEach((link) => link.addEventListener("click", () => {
      $(".site-header").classList.remove("nav-open");
      $("#menuToggle").setAttribute("aria-expanded", "false");
    }));
    $("#productDialog").addEventListener("click", (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });
    $("#checkoutDialog").addEventListener("click", (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });
    $("#checkoutOpen").addEventListener("click", () => {
      $("#checkoutSubtotal").textContent = formatMoney(subtotal());
      $("#checkoutContent").hidden = false;
      $("#checkoutDialog").showModal();
      closeDrawer();
    });
    $("#checkoutForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!countCartItems()) return;
      state.cart = {};
      saveState();
      renderCart();
      $("#checkoutContent").innerHTML = '<div class="checkout-success"><span class="success-mark">✓</span><p class="eyebrow">DEMO COMPLETE</p><h3>Consider it explored.</h3><p>No payment was processed and no order was placed. Your sample checkout details were not sent or stored.</p><button class="button button-outline" type="button" data-close-checkout>Return to the catalogue</button></div>';
    });
    $("#newsletterForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const email = $("#newsletterEmail").value.trim();
      if (!email) return;
      $("#newsletterMessage").textContent = "Thank you for your interest. This local demo does not send or store email addresses.";
      $("#newsletterMessage").classList.add("success-message");
      event.currentTarget.reset();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        $("#catalogue").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => $("#searchInput").focus(), 500);
      }
      if (event.key === "Escape") closeDrawer();
    });
  }

  function initMotion() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$(".section-heading, .category-card, .clarity-card, .story-copy, .newsletter-copy").forEach((element) => {
      element.classList.add("reveal");
      observer.observe(element);
    });
  }

  renderCategories();
  renderEditorialCards();
  renderCatalogue();
  renderCart();
  renderWishlist();
  bindEvents();
  initMotion();
})();
