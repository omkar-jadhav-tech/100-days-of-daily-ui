/* SOLA — Redeem Coupon checkout */
(function () {
  "use strict";

  var STORE_KEY = "sola_day61_v1";
  var SHIPPING_FEE = 199;
  var GST_RATE = 0.12;

  var ITEMS = [
    { id: "brewer", name: "Porcelain Pour-Over Brewer", meta: "Matte Ceramic · 600 ml", price: 2400, photo: "images/coffee-brewer.jpg" },
    { id: "beans", name: "Artisan Reserve Beans", meta: "250 g · Whole Bean", price: 1200, photo: "images/coffee-beans.jpg" }
  ];

  var COUPONS = [
    { code: "WELCOME20", desc: "20% off entire order", saveText: "Save ₹720", kind: "percent", value: 20, tag: "Best Value" },
    { code: "FLAT500", desc: "Flat ₹500 off", saveText: "Orders above ₹2,500", kind: "flat", value: 500 },
    { code: "FREESHIP", desc: "Free express delivery", saveText: "Saves ₹199 shipping", kind: "freeship", value: 0 }
  ];

  function formatINR(amount) {
    if (amount == null) return "";
    return "\u20B9" + String(Math.round(amount)).replace(/\d(?=(\d{3})+(?!\d))/g, "$&,");
  }

  var itemsList = document.getElementById("itemsList");
  var couponList = document.getElementById("couponList");
  var manualInput = document.getElementById("manualInput");
  var manualApply = document.getElementById("manualApply");
  var manualHint = document.getElementById("manualHint");
  var manualRow = document.getElementById("manualRow");
  var savingsBanner = document.getElementById("savingsBanner");
  var savingsText = document.getElementById("savingsText");
  var saveRemove = document.getElementById("saveRemove");
  var rowSubtotal = document.getElementById("rowSubtotal");
  var rowDiscountWrap = document.getElementById("rowDiscountWrap");
  var rowDiscount = document.getElementById("rowDiscount");
  var rowShipping = document.getElementById("rowShipping");
  var rowGst = document.getElementById("rowGst");
  var rowTotal = document.getElementById("rowTotal");
  var payBtn = document.getElementById("payBtn");
  var sheetBackdrop = document.getElementById("sheetBackdrop");
  var sheetMeta = document.getElementById("sheetMeta");
  var sheetCoupon = document.getElementById("sheetCoupon");
  var sheetReset = document.getElementById("sheetReset");
  var sheetClose = document.getElementById("sheetClose");

  var activeCoupon = null;

  function subtotal() {
    return ITEMS.reduce(function (sum, it) { return sum + it.price; }, 0);
  }

  function couponByCode(code) {
    var found = null;
    COUPONS.forEach(function (c) { if (c.code === code) found = c; });
    if (!found && code === "SOLA15") found = { code: "SOLA15", desc: "15% off entire order", saveText: "Save ₹540", kind: "percent", value: 15 };
    return found;
  }

  function couponDiscount(coupon) {
    if (!coupon) return 0;
    if (coupon.kind === "percent") return Math.round(subtotal() * coupon.value / 100);
    if (coupon.kind === "flat") return Math.min(coupon.value, subtotal());
    return 0;
  }

  function totals() {
    var sub = subtotal();
    var coupon = activeCoupon ? couponByCode(activeCoupon) : null;
    var discount = coupon ? couponDiscount(coupon) : 0;
    var shipping = coupon && coupon.kind === "freeship" ? 0 : SHIPPING_FEE;
    var gst = Math.round((sub - discount) * GST_RATE);
    var total = (sub - discount) + shipping + gst;
    var savings = discount + (coupon && coupon.kind === "freeship" ? SHIPPING_FEE : 0);
    return { sub: sub, discount: discount, shipping: shipping, gst: gst, total: total, savings: savings, coupon: coupon };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s.coupon && couponByCode(s.coupon)) activeCoupon = s.coupon;
    } catch (e) { /* ignore */ }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ coupon: activeCoupon })); } catch (e) { /* ignore */ }
  }

  function renderItems() {
    itemsList.innerHTML = "";
    ITEMS.forEach(function (it) {
      var row = document.createElement("div");
      row.className = "item-row";

      var photo = document.createElement("div");
      photo.className = "item-photo";
      var img = document.createElement("img");
      img.src = it.photo;
      img.alt = it.name;
      photo.appendChild(img);
      row.appendChild(photo);

      var info = document.createElement("div");
      var name = document.createElement("h4");
      name.className = "item-name";
      name.textContent = it.name;
      var meta = document.createElement("p");
      meta.className = "item-meta";
      meta.textContent = it.meta;
      info.appendChild(name);
      info.appendChild(meta);
      row.appendChild(info);

      var price = document.createElement("div");
      price.className = "item-price num";
      price.textContent = formatINR(it.price);
      row.appendChild(price);

      itemsList.appendChild(row);
    });
  }

  function renderCoupons() {
    couponList.innerHTML = "";
    COUPONS.forEach(function (c) {
      var applied = activeCoupon === c.code;
      var card = document.createElement("div");
      card.className = "coupon" + (applied ? " applied" : "");
      card.setAttribute("data-coupon", c.code);

      var left = document.createElement("div");
      var code = document.createElement("p");
      code.className = "coupon-code";
      code.textContent = c.code;
      if (c.tag) {
        var tag = document.createElement("span");
        tag.className = "best-tag";
        tag.textContent = c.tag;
        code.appendChild(tag);
      }
      var desc = document.createElement("p");
      desc.className = "coupon-desc";
      desc.textContent = c.desc;
      var save = document.createElement("p");
      save.className = "coupon-save num";
      save.textContent = c.saveText;
      left.appendChild(code);
      left.appendChild(desc);
      left.appendChild(save);
      card.appendChild(left);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "apply-btn" + (applied ? " applied" : "");
      btn.textContent = applied ? "Applied \u2713" : "Apply";
      btn.setAttribute("aria-pressed", applied ? "true" : "false");
      btn.setAttribute("aria-label", (applied ? "Applied coupon " : "Apply coupon ") + c.code);
      btn.disabled = applied;
      btn.addEventListener("click", function () { applyCoupon(c.code, false); });
      card.appendChild(btn);

      couponList.appendChild(card);
    });
  }

  function renderSummary() {
    var t = totals();
    rowSubtotal.textContent = formatINR(t.sub);
    rowDiscountWrap.classList.toggle("hidden", !(t.coupon && t.discount > 0));
    rowDiscount.textContent = "\u2212" + formatINR(t.discount);
    rowShipping.textContent = t.shipping === 0 ? "Free" : formatINR(t.shipping);
    rowGst.textContent = formatINR(t.gst);
    rowTotal.textContent = formatINR(t.total);
    payBtn.textContent = "Pay " + formatINR(t.total) + " Now";

    var showBanner = !!(t.coupon && t.savings > 0);
    savingsBanner.classList.toggle("hidden", !showBanner);
    if (showBanner) {
      savingsText.textContent = "You\u2019re saving " + formatINR(t.savings) + " with " + t.coupon.code;
    }
  }

  function render() {
    renderCoupons();
    renderSummary();
  }

  function applyCoupon(code, fromManual) {
    var coupon = couponByCode(code);
    if (!coupon) {
      manualHint.classList.remove("hidden");
      manualRow.classList.remove("shake");
      void manualRow.offsetWidth;
      manualRow.classList.add("shake");
      return false;
    }
    activeCoupon = coupon.code;
    manualHint.classList.add("hidden");
    manualRow.classList.remove("shake");
    if (fromManual) manualInput.value = coupon.code;
    saveState();
    render();
    return true;
  }

  function removeCoupon() {
    activeCoupon = null;
    manualInput.value = "";
    manualHint.classList.add("hidden");
    saveState();
    render();
  }

  manualApply.addEventListener("click", function () {
    var code = (manualInput.value || "").trim().toUpperCase();
    if (!code) return;
    applyCoupon(code, true);
  });
  manualInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") manualApply.click();
  });
  manualInput.addEventListener("input", function () {
    manualInput.value = (manualInput.value || "").toUpperCase();
    manualHint.classList.add("hidden");
  });
  saveRemove.addEventListener("click", removeCoupon);

  payBtn.addEventListener("click", function () {
    var t = totals();
    var num = 1000 + Math.floor(Math.random() * 9000);
    sheetMeta.textContent = "Order SOLA-" + num + " \u00b7 Total " + formatINR(t.total);
    if (t.coupon && t.savings > 0) {
      sheetCoupon.textContent = t.coupon.code + " \u00b7 You saved " + formatINR(t.savings);
      sheetCoupon.classList.remove("hidden");
    } else {
      sheetCoupon.classList.add("hidden");
    }
    sheetBackdrop.classList.remove("hidden");
    sheetReset.focus();
  });
  sheetClose.addEventListener("click", function () { sheetBackdrop.classList.add("hidden"); });
  sheetBackdrop.addEventListener("click", function (e) {
    if (e.target === sheetBackdrop) sheetBackdrop.classList.add("hidden");
  });
  sheetReset.addEventListener("click", function () {
    sheetBackdrop.classList.add("hidden");
    removeCoupon();
  });

  renderItems();
  loadState();
  saveState();
  render();
})();
