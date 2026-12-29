/* Day 36 — Special Offer. All prices derived by construction: sale = round(orig * (1 - off/100)), save = orig - sale. */
(function () {
  "use strict";

  var PROMO = "SOLSTICE40";
  var STOCK_LEFT = 14;
  var STOCK_TOTAL = 80;
  var DURATION_MS = 48 * 60 * 60 * 1000;

  /* orig is MRP for the bundle as configured; sale/save are computed, never hardcoded as logic. */
  var BUNDLES = {
    solo:   { id: "solo",   name: "Solo Drop",    detail: "1× AirStudio Pro",            off: 40, orig: 24990 },
    duo:    { id: "duo",    name: "Creator Duo",  detail: "Headphones + Hard Case",      off: 45, orig: 28990 },
    studio: { id: "studio", name: "Studio Pack",  detail: "2× AirStudio Pro",            off: 50, orig: 49980 }
  };
  Object.keys(BUNDLES).forEach(function (k) {
    var b = BUNDLES[k];
    b.sale = Math.round(b.orig * (1 - b.off / 100));
    b.save = b.orig - b.sale; /* guaranteed: orig - sale === save */
  });

  var K_BUNDLE = "day36:bundle";
  var K_CLAIMED = "day36:claimed";
  var K_ENDS = "day36:endsAt";
  var K_COPIED = "day36:promoCopied";

  function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: state still works in-memory */ } }
  function storeRemove(k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } }
  function inr(n) { return "₹" + n.toLocaleString("en-IN"); }
  function $(id) { return document.getElementById(id); }

  var state = {
    bundle: "solo",
    claimed: null /* bundle id when claimed, else null */
  };

  /* ---------- restore ---------- */
  var savedBundle = storeGet(K_BUNDLE);
  if (savedBundle && BUNDLES[savedBundle]) state.bundle = savedBundle;
  var savedClaimed = storeGet(K_CLAIMED);
  if (savedClaimed && BUNDLES[savedClaimed]) state.claimed = savedClaimed;

  /* ---------- countdown (persisted end time) ---------- */
  var endsAt = parseInt(storeGet(K_ENDS) || "", 10);
  if (!isFinite(endsAt) || endsAt <= Date.now()) {
    endsAt = Date.now() + DURATION_MS;
    storeSet(K_ENDS, String(endsAt));
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function tickCountdown() {
    var left = endsAt - Date.now();
    if (left <= 0) { /* roll into a fresh 48h drop */
      endsAt = Date.now() + DURATION_MS;
      storeSet(K_ENDS, String(endsAt));
      left = endsAt - Date.now();
    }
    var s = Math.floor(left / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    $("cdH").textContent = pad(h);
    $("cdM").textContent = pad(m);
    $("cdS").textContent = pad(sec);
  }

  /* ---------- rendering ---------- */
  var srStatus = $("srStatus");
  function announce(msg) { srStatus.textContent = ""; window.setTimeout(function () { srStatus.textContent = msg; }, 30); }

  function renderBundleCards() {
    document.querySelectorAll("[data-bundle-card]").forEach(function (card) {
      var b = BUNDLES[card.getAttribute("data-bundle-card")];
      if (!b) return;
      var origEl = card.querySelector(".bundle-orig");
      var saleEl = card.querySelector(".bundle-sale");
      var saveEl = card.querySelector(".bundle-save");
      var offEl = card.querySelector(".bundle-off");
      if (origEl) origEl.textContent = inr(b.orig);
      if (saleEl) saleEl.textContent = inr(b.sale);
      if (saveEl) saveEl.textContent = "Save " + inr(b.save);
      if (offEl) offEl.textContent = b.off + "% OFF";
      /* sanity by construction */
      if (b.orig - b.sale !== b.save) console.error("Day36 math mismatch", b);
    });
  }

  function renderSelection() {
    var b = BUNDLES[state.bundle];
    document.querySelectorAll('input[name="bundle"]').forEach(function (r) {
      r.checked = (r.value === state.bundle);
      var card = r.closest(".bundle-card");
      if (card) card.classList.toggle("is-selected", r.value === state.bundle);
    });
    $("priceOrig").textContent = inr(b.orig);
    $("priceSale").textContent = inr(b.sale);
    $("priceSaveText").textContent = "Save " + inr(b.save);
    $("discountTag").textContent = b.off + "% OFF";
  }

  function renderClaimed() {
    var isClaimed = !!state.claimed;
    var claimedBundle = isClaimed ? BUNDLES[state.claimed] : null;
    var claimBtn = $("claimBtn");

    claimBtn.classList.toggle("is-claimed", isClaimed);
    $("claimLabel").textContent = isClaimed ? "Offer Claimed ✓" : "Claim Offer";
    claimBtn.querySelector(".claim-icon-bag").hidden = isClaimed;
    claimBtn.querySelector(".claim-icon-check").hidden = !isClaimed;
    claimBtn.querySelector(".claim-arrow").hidden = isClaimed;
    claimBtn.setAttribute("aria-label", isClaimed
      ? "Offer claimed for " + claimedBundle.name + ". Activate to review your reservation or reset."
      : "Claim this offer");

    var row = $("claimedRow");
    row.hidden = !isClaimed;
    if (isClaimed) {
      $("claimedText").textContent = "Offer claimed — " + claimedBundle.name + " (" + claimedBundle.detail + ") reserved at " + inr(claimedBundle.sale) + ".";
    }

    /* dialog reflects the same state whenever it is (re)opened */
    $("claimDialog").classList.toggle("is-claimed", isClaimed);
    var confirmBtn = $("confirmClaimBtn");
    confirmBtn.classList.toggle("is-claimed", isClaimed);
    if (isClaimed) {
      confirmBtn.disabled = true;
      $("confirmLabel").textContent = "Offer Claimed ✓";
      $("dialogTitle").textContent = "Offer claimed — reserved for you";
      $("dialogSub").textContent = "Your bundle is held at the sale price. Use Reset below any time to choose a different bundle.";
    } else {
      confirmBtn.disabled = false;
      $("confirmLabel").textContent = "Claim & Reserve";
      $("dialogTitle").textContent = "Confirm your solstice offer";
      $("dialogSub").textContent = "Review the details, then reserve at the sale price. No payment is taken yet.";
    }
  }

  function renderDialogSummary() {
    var b = BUNDLES[state.bundle];
    /* if claimed and dialog is showing the claimed bundle, summarise that bundle */
    var shown = state.claimed ? BUNDLES[state.claimed] : b;
    $("dBundle").textContent = shown.name + " — " + shown.detail;
    $("dOrig").textContent = inr(shown.orig);
    $("dDiscount").textContent = shown.off + "% OFF";
    $("dSave").textContent = inr(shown.save);
    $("dSale").textContent = inr(shown.sale);
    $("dPromo").textContent = PROMO;
  }

  function renderStock() {
    $("stockCount").textContent = String(STOCK_LEFT);
    $("stockFill").style.width = Math.round((STOCK_LEFT / STOCK_TOTAL) * 100) + "%";
  }

  /* ---------- claim / reset ---------- */
  function setClaimed(bundleId) {
    state.claimed = bundleId;
    if (bundleId) storeSet(K_CLAIMED, bundleId); else storeRemove(K_CLAIMED);
    renderClaimed();
  }

  function resetOffer(focusBundle) {
    var wasClaimed = !!state.claimed;
    setClaimed(null);
    storeRemove(K_CLAIMED);
    renderDialogSummary();
    announce(wasClaimed ? "Offer reset. You can now select any bundle." : "Bundle selection cleared to choose again.");
    if (focusBundle) {
      var radio = document.querySelector('input[name="bundle"][value="' + state.bundle + '"]');
      if (radio) { radio.focus(); radio.closest(".bundle-card").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    }
  }

  function claimCurrent() {
    setClaimed(state.bundle);
    renderDialogSummary();
    announce("Offer claimed for " + BUNDLES[state.bundle].name + " at " + inr(BUNDLES[state.bundle].sale) + ". Reset is available below.");
  }

  /* ---------- dialog ---------- */
  var dialog = $("claimDialog");
  function openDialog() {
    renderDialogSummary();
    renderClaimed();
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    var target = state.claimed ? $("dialogResetBtn") : $("confirmClaimBtn");
    window.setTimeout(function () { target.focus(); }, 30);
  }
  function closeDialog() {
    if (dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    $("claimBtn").focus();
  }
  $("claimBtn").addEventListener("click", openDialog);
  $("dialogClose").addEventListener("click", closeDialog);
  $("confirmClaimBtn").addEventListener("click", function () {
    if (state.claimed) return; /* already claimed — Reset stays available */
    claimCurrent();
    window.setTimeout(closeDialog, 1500); /* show success briefly then close confirmation sheet */
  });
  $("dialogResetBtn").addEventListener("click", function () {
    closeDialog();
    resetOffer(true);
  });
  $("resetClaimedBtn").addEventListener("click", function () { resetOffer(true); });
  dialog.addEventListener("cancel", function () { /* Esc: just close; claimed state + Reset remain valid */ });

  /* ---------- bundles ---------- */
  document.querySelectorAll('input[name="bundle"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      if (!radio.checked) return;
      state.bundle = radio.value;
      storeSet(K_BUNDLE, state.bundle);
      /* claiming a different bundle than the reserved one releases the reservation */
      if (state.claimed && state.claimed !== state.bundle) setClaimed(null);
      renderSelection();
      renderClaimed();
      renderDialogSummary();
      var b = BUNDLES[state.bundle];
      announce(b.name + " selected. " + b.off + "% off, sale price " + inr(b.sale) + ", you save " + inr(b.save) + ".");
    });
  });

  /* ---------- copy promo ---------- */
  var copyTimer = null;
  function setCopiedUI(on) {
    var btn = $("copyBtn");
    btn.classList.toggle("copied", on);
    $("copyLabel").textContent = on ? "Copied!" : "Copy";
    btn.querySelector(".copy-icon-copy").hidden = on;
    btn.querySelector(".copy-icon-check").hidden = !on;
    btn.setAttribute("aria-label", on ? "Copied, code SOLSTICE40" : "Copy promo code SOLSTICE40");
  }
  function copyPromo() {
    function done() {
      setCopiedUI(true);
      storeSet(K_COPIED, "1");
      announce("Promo code SOLSTICE40 copied.");
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(function () { setCopiedUI(false); }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PROMO).then(done, function () { fallbackCopy(done); });
    } else { fallbackCopy(done); }
  }
  function fallbackCopy(done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = PROMO; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      done();
    } catch (e) { done(); }
  }
  $("copyBtn").addEventListener("click", copyPromo);

  /* ---------- init ---------- */
  renderBundleCards();
  renderSelection();
  renderClaimed();
  renderDialogSummary();
  renderStock();
  tickCountdown();
  window.setInterval(tickCountdown, 1000);
  if (state.claimed) announce("Your claimed bundle is restored. Reset is available below the claim button.");
})();
