/* KINT — Shopping Bag */
(function () {
  "use strict";

  var STORE_KEY = "kint_day58_v1";
  var FREE_THRESHOLD = 5000;
  var SHIPPING_FEE = 249;
  var GST_RATE = 0.12;

  var CATALOG = {
    sneakers: { id: "sneakers", name: "Court Low Sneaker", meta1: "UK 9", meta2: "Chalk White", price: 4995, photo: "images/sneakers.jpg" },
    crew: { id: "crew", name: "Heavyweight Crew Sweatshirt", meta1: "M", meta2: "Slate", price: 2495, photo: "images/crew.jpg" },
    cap: { id: "cap", name: "Studio Cap", meta1: "One size", meta2: "Chalk White", price: 1295, photo: "images/cap.jpg" }
  };

  function initialItems() {
    return [
      { id: "sneakers", qty: 1 },
      { id: "crew", qty: 1 },
      { id: "cap", qty: 1 }
    ];
  }

  function formatINR(amount) {
    if (amount == null) return "";
    return "\u20B9" + String(Math.round(amount)).replace(/\d(?=(\d{3})+(?!\d))/g, "$&,");
  }

  var itemsList = document.getElementById("itemsList");
  var emptyState = document.getElementById("emptyState");
  var restoreBtn = document.getElementById("restoreBtn");
  var headerCount = document.getElementById("headerCount");
  var pageSub = document.getElementById("pageSub");
  var shipText = document.getElementById("shipText");
  var shipFill = document.getElementById("shipFill");
  var shipTrack = document.getElementById("shipTrack");
  var promoInput = document.getElementById("promoInput");
  var promoApply = document.getElementById("promoApply");
  var promoApplied = document.getElementById("promoApplied");
  var promoRemove = document.getElementById("promoRemove");
  var promoError = document.getElementById("promoError");
  var guestBtn = document.getElementById("guestBtn");
  var signinBtn = document.getElementById("signinBtn");
  var rowSubtotal = document.getElementById("rowSubtotal");
  var rowDiscountWrap = document.getElementById("rowDiscountWrap");
  var rowDiscount = document.getElementById("rowDiscount");
  var rowShipping = document.getElementById("rowShipping");
  var rowGst = document.getElementById("rowGst");
  var rowTotal = document.getElementById("rowTotal");
  var checkoutBtn = document.getElementById("checkoutBtn");
  var toast = document.getElementById("toast");
  var toastText = document.getElementById("toastText");
  var toastUndo = document.getElementById("toastUndo");
  var sheetBackdrop = document.getElementById("sheetBackdrop");
  var sheetMeta = document.getElementById("sheetMeta");
  var sheetReset = document.getElementById("sheetReset");
  var sheetClose = document.getElementById("sheetClose");

  var items = initialItems();
  var promoOn = false;
  var mode = "guest";
  var lastRemoved = null;
  var toastTimer = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (Array.isArray(s.items)) {
        items = s.items.filter(function (it) { return CATALOG[it.id] && it.qty > 0; })
          .map(function (it) { return { id: it.id, qty: Math.min(9, Math.max(1, it.qty | 0)) }; });
      }
      promoOn = !!s.promoOn;
      if (s.mode === "signin" || s.mode === "guest") mode = s.mode;
    } catch (e) { /* ignore */ }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ items: items, promoOn: promoOn, mode: mode })); } catch (e) { /* ignore */ }
  }

  function totals() {
    var subtotal = 0, count = 0;
    items.forEach(function (it) {
      subtotal += CATALOG[it.id].price * it.qty;
      count += it.qty;
    });
    var discount = promoOn ? Math.round(subtotal * 0.10) : 0;
    var taxable = subtotal - discount;
    var shipping = 0;
    if (count > 0 && taxable < FREE_THRESHOLD) shipping = SHIPPING_FEE;
    var gst = Math.round(taxable * GST_RATE);
    var total = taxable + gst + shipping;
    return { subtotal: subtotal, discount: discount, taxable: taxable, shipping: shipping, gst: gst, total: total, count: count };
  }

  function renderItems() {
    itemsList.innerHTML = "";
    itemsList.classList.toggle("hidden", items.length === 0);
    emptyState.classList.toggle("hidden", items.length > 0);

    items.forEach(function (it, idx) {
      var p = CATALOG[it.id];
      var card = document.createElement("article");
      card.className = "item-card";
      card.setAttribute("data-item", it.id);

      var photo = document.createElement("div");
      photo.className = "item-photo";
      var img = document.createElement("img");
      img.src = p.photo;
      img.alt = p.name;
      photo.appendChild(img);
      card.appendChild(photo);

      var info = document.createElement("div");
      info.className = "item-info";
      var name = document.createElement("h4");
      name.className = "item-name";
      name.textContent = p.name;
      info.appendChild(name);
      var pills = document.createElement("div");
      pills.className = "variant-pills";
      [p.meta1, p.meta2].forEach(function (m) {
        var pill = document.createElement("span");
        pill.className = "variant-pill";
        pill.textContent = m;
        pills.appendChild(pill);
      });
      info.appendChild(pills);
      var price = document.createElement("div");
      price.className = "item-price num";
      price.textContent = formatINR(p.price * it.qty);
      info.appendChild(price);
      card.appendChild(info);

      var actions = document.createElement("div");
      actions.className = "item-actions";

      var stepper = document.createElement("div");
      stepper.className = "stepper";
      var minus = document.createElement("button");
      minus.type = "button";
      minus.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
      minus.setAttribute("aria-label", "Decrease quantity of " + p.name);
      minus.disabled = it.qty <= 1;
      minus.addEventListener("click", function () { changeQty(idx, -1); });
      stepper.appendChild(minus);

      var qty = document.createElement("span");
      qty.className = "qty num";
      qty.textContent = String(it.qty);
      stepper.appendChild(qty);

      var plus = document.createElement("button");
      plus.type = "button";
      plus.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>';
      plus.setAttribute("aria-label", "Increase quantity of " + p.name);
      plus.addEventListener("click", function () { changeQty(idx, 1); });
      stepper.appendChild(plus);
      actions.appendChild(stepper);

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-btn";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + p.name + " from bag");
      remove.addEventListener("click", function () { removeItem(idx); });
      actions.appendChild(remove);

      card.appendChild(actions);
      itemsList.appendChild(card);
    });
  }

  function renderSummary() {
    var t = totals();

    headerCount.textContent = t.count + (t.count === 1 ? " item" : " items");
    pageSub.textContent = t.count + (t.count === 1 ? " item" : " items") + " \u00b7 Free express shipping over \u20B95,000";

    if (t.count === 0) {
      shipText.textContent = "Add \u20B95,000 more for Free Express Shipping";
    } else if (t.taxable >= FREE_THRESHOLD) {
      shipText.textContent = "You\u2019ve unlocked Free Express Shipping \u2713";
    } else {
      shipText.textContent = "Add " + formatINR(FREE_THRESHOLD - t.taxable) + " more for Free Express Shipping";
    }
    var pct = t.count === 0 ? 0 : Math.min(100, (t.taxable / FREE_THRESHOLD) * 100);
    shipFill.style.width = pct + "%";
    shipTrack.setAttribute("aria-valuenow", String(Math.min(t.taxable, FREE_THRESHOLD)));

    rowSubtotal.textContent = formatINR(t.subtotal);
    rowDiscountWrap.classList.toggle("hidden", !(promoOn && t.discount > 0));
    rowDiscount.textContent = "\u2212" + formatINR(t.discount);
    rowShipping.textContent = t.count > 0 && t.shipping === 0 ? "Free" : formatINR(t.shipping);
    rowGst.textContent = formatINR(t.gst);
    rowTotal.textContent = formatINR(t.total);

    promoApplied.classList.toggle("hidden", !promoOn);
    document.getElementById("promoRow").classList.toggle("hidden", promoOn);

    guestBtn.classList.toggle("active", mode === "guest");
    guestBtn.setAttribute("aria-pressed", mode === "guest" ? "true" : "false");
    signinBtn.classList.toggle("active", mode === "signin");
    signinBtn.setAttribute("aria-pressed", mode === "signin" ? "true" : "false");

    checkoutBtn.disabled = t.count === 0;
    checkoutBtn.textContent = (mode === "guest" ? "Continue as Guest" : "Sign In & Checkout") + " \u2014 " + formatINR(t.total);
  }

  function render() { renderItems(); renderSummary(); }

  function changeQty(idx, delta) {
    if (!items[idx]) return;
    items[idx].qty = Math.min(9, Math.max(1, items[idx].qty + delta));
    saveState();
    render();
  }

  function showToast(msg) {
    toastText.textContent = msg;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 4200);
  }

  function removeItem(idx) {
    var removed = items[idx];
    if (!removed) return;
    lastRemoved = { item: { id: removed.id, qty: removed.qty }, index: idx };
    items.splice(idx, 1);
    saveState();
    render();
    showToast("Item removed");
  }

  toastUndo.addEventListener("click", function () {
    if (!lastRemoved) return;
    var at = Math.min(lastRemoved.index, items.length);
    items.splice(at, 0, lastRemoved.item);
    lastRemoved = null;
    toast.hidden = true;
    saveState();
    render();
  });

  restoreBtn.addEventListener("click", function () {
    items = initialItems();
    saveState();
    render();
  });

  function applyPromo() {
    var code = (promoInput.value || "").trim().toUpperCase();
    if (code === "SAVE10") {
      promoOn = true;
      promoError.classList.add("hidden");
      promoInput.classList.remove("shake");
    } else {
      promoOn = false;
      promoError.classList.remove("hidden");
      promoInput.classList.add("shake");
      setTimeout(function () { promoInput.classList.remove("shake"); }, 350);
    }
    saveState();
    render();
  }
  promoApply.addEventListener("click", applyPromo);
  promoInput.addEventListener("keydown", function (e) { if (e.key === "Enter") applyPromo(); });
  promoRemove.addEventListener("click", function () {
    promoOn = false;
    promoInput.value = "";
    saveState();
    render();
  });

  guestBtn.addEventListener("click", function () { mode = "guest"; saveState(); renderSummary(); });
  signinBtn.addEventListener("click", function () { mode = "signin"; saveState(); renderSummary(); });

  checkoutBtn.addEventListener("click", function () {
    var t = totals();
    if (t.count === 0) return;
    var num = 1000 + Math.floor(Math.random() * 9000);
    sheetMeta.textContent = "Order KINT-" + num + " \u00b7 " + t.count + (t.count === 1 ? " item" : " items") + " \u00b7 " + formatINR(t.total);
    sheetBackdrop.classList.remove("hidden");
    sheetReset.focus();
  });
  sheetClose.addEventListener("click", function () { sheetBackdrop.classList.add("hidden"); });
  sheetBackdrop.addEventListener("click", function (e) {
    if (e.target === sheetBackdrop) sheetBackdrop.classList.add("hidden");
  });
  sheetReset.addEventListener("click", function () {
    sheetBackdrop.classList.add("hidden");
    items = initialItems();
    promoOn = false;
    promoInput.value = "";
    promoError.classList.add("hidden");
    mode = "guest";
    saveState();
    render();
  });

  loadState();
  saveState();
  render();
})();
