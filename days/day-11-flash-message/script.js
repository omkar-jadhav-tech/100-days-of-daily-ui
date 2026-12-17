(function () {
  "use strict";

  var MAX_BYTES = 25 * 1024 * 1024;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var outcomesEl = document.getElementById("outcomes");
  var queueEl = document.getElementById("queue");
  var queueListEl = document.getElementById("queueList");
  var fileInput = document.getElementById("fileInput");
  var dropzone = document.getElementById("dropzone");
  var countSuccess = document.getElementById("countSuccess");
  var countFailed = document.getElementById("countFailed");

  var island = document.getElementById("island");
  var islandBadge = document.getElementById("islandBadge");
  var islandTitle = document.getElementById("islandTitle");
  var islandSubtitle = document.getElementById("islandSubtitle");
  var islandIconSuccess = document.getElementById("islandIconSuccess");
  var islandIconError = document.getElementById("islandIconError");
  var islandCountdown = document.getElementById("islandCountdown");
  var islandClose = document.getElementById("islandClose");

  var islandTimer = null;
  var islandRemaining = 0;
  var islandStartedAt = 0;
  var islandDuration = 4200;
  var normalOutcomeCounter = 0; // real uploads alternate Success -> Failed -> Success ...

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1).replace(/\.0$/, "") + " KB";
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "") + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(1).replace(/\.0$/, "") + " GB";
  }

  function updateCounts() {
    var success = outcomesEl.querySelectorAll(".flash-card.is-success.is-settled").length;
    var failed = outcomesEl.querySelectorAll(".flash-card.is-error.is-settled").length;
    if (countSuccess) countSuccess.textContent = success + (success === 1 ? " synced" : " synced");
    if (countFailed) countFailed.textContent = failed + (failed === 1 ? " needs attention" : " need attention");
  }

  /* -------- Dynamic Island toast -------- */
  function hideIsland() {
    island.classList.remove("is-visible");
    island.classList.remove("is-paused");
    if (islandTimer) { clearTimeout(islandTimer); islandTimer = null; }
    window.setTimeout(function () { island.hidden = true; }, reducedMotion ? 0 : 380);
  }

  function scheduleIslandDismiss(ms) {
    if (islandTimer) clearTimeout(islandTimer);
    islandRemaining = ms;
    islandStartedAt = Date.now();
    islandTimer = window.setTimeout(hideIsland, ms);
  }

  function showIsland(type, title, subtitle, duration) {
    islandDuration = duration || 4200;
    islandTitle.textContent = title;
    islandSubtitle.textContent = subtitle;
    var isError = type === "error";
    islandBadge.className = "island__badge " + (isError ? "island__badge--error" : "island__badge--success");
    islandIconSuccess.hidden = isError;
    islandIconError.hidden = !isError;
    islandCountdown.style.background = isError ? "#FF6B62" : "#34C759";
    // Restart countdown animation
    islandCountdown.style.animation = "none";
    void islandCountdown.offsetWidth;
    islandCountdown.style.animation = "";
    islandCountdown.style.animationDuration = islandDuration + "ms";
    island.classList.remove("is-paused");
    island.hidden = false;
    // Next frame so the slide-down transition runs
    requestAnimationFrame(function () {
      island.classList.add("is-visible");
    });
    scheduleIslandDismiss(islandDuration);
  }

  function pauseIsland() {
    if (!island.classList.contains("is-visible")) return;
    island.classList.add("is-paused");
    if (islandTimer) clearTimeout(islandTimer);
    var elapsed = Date.now() - islandStartedAt;
    islandRemaining = Math.max(600, islandDuration - elapsed);
  }
  function resumeIsland() {
    if (!island.classList.contains("is-visible")) return;
    island.classList.remove("is-paused");
    // Restart countdown from remaining proportion for simplicity & robustness
    var pct = islandDuration > 0 ? islandRemaining / islandDuration : 1;
    islandCountdown.style.animation = "none";
    void islandCountdown.offsetWidth;
    islandCountdown.style.animation = "";
    islandCountdown.style.animationDuration = islandRemaining + "ms";
    islandCountdown.style.transformOrigin = "left center";
    islandCountdown.style.animationFillMode = "forwards";
    // Offset the filled portion by starting scale — approximate with negative delay trick:
    islandCountdown.style.animationDelay = "0ms";
    scheduleIslandDismiss(islandRemaining);
  }

  island.addEventListener("mouseenter", pauseIsland);
  island.addEventListener("mouseleave", resumeIsland);
  island.addEventListener("focusin", pauseIsland);
  island.addEventListener("focusout", resumeIsland);
  islandClose.addEventListener("click", function (e) { e.stopPropagation(); hideIsland(); });

  /* -------- Progress animation helper -------- */
  function animateProgress(card, duration, onDone) {
    var fill = card.querySelector(".progress__fill");
    var pct = card.querySelector(".progress__pct");
    if (reducedMotion || duration <= 0) {
      if (fill) fill.style.width = "100%";
      if (pct) pct.textContent = "100%";
      onDone();
      return;
    }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      // ease-out slight
      var eased = 1 - Math.pow(1 - p, 2);
      var value = Math.round(eased * 100);
      if (fill) fill.style.width = value + "%";
      if (pct) pct.textContent = value + "%";
      if (p < 1) requestAnimationFrame(step);
      else onDone();
    }
    requestAnimationFrame(step);
  }

  function setCardSuccess(card, showToast) {
    var name = card.getAttribute("data-file-name") || "File";
    var size = card.getAttribute("data-file-size") || "";
    card.classList.remove("is-uploading", "is-error");
    card.classList.add("is-success", "is-settled");
    card.setAttribute("data-state", "success");
    card.querySelector(".flash-card__title").textContent = "Upload Complete";
    card.querySelector(".flash-card__detail").textContent = name + (size ? " · " + size : "") + " synced to Cloud";
    card.querySelector(".flash-card__time").textContent = "Just now";
    var note = card.querySelector(".flash-card__note");
    if (note) { note.textContent = "Synced to Cloud"; note.classList.remove("flash-card__note--error"); }
    var dismiss = card.querySelector(".flash-card__dismiss");
    if (dismiss) dismiss.setAttribute("aria-label", "Dismiss upload complete message");
    updateCounts();
    if (showToast) showIsland("success", "Upload Complete", name + " synced to Cloud");
  }

  function setCardError(card, reason, showToast) {
    var name = card.getAttribute("data-file-name") || "File";
    card.classList.remove("is-uploading", "is-success");
    card.classList.add("is-error", "is-settled");
    card.setAttribute("data-state", "error");
    card.querySelector(".flash-card__title").textContent = "Upload Failed";
    card.querySelector(".flash-card__detail").textContent = reason || (name + " exceeds the 25 MB limit or connection dropped");
    card.querySelector(".flash-card__time").textContent = "Just now";
    var note = card.querySelector(".flash-card__note");
    if (note) { note.textContent = "Tap Retry to try again"; note.classList.add("flash-card__note--error"); }
    var dismiss = card.querySelector(".flash-card__dismiss");
    if (dismiss) dismiss.setAttribute("aria-label", "Dismiss upload failed message");
    updateCounts();
    if (showToast) showIsland("error", "Upload Failed", name + " could not be synced");
  }

  function runUpload(card, outcome, duration, withToast) {
    card.classList.remove("is-settled");
    card.classList.add("is-uploading");
    card.setAttribute("data-state", "uploading");
    var titleEl = card.querySelector(".flash-card__title");
    if (titleEl) titleEl.textContent = "Uploading…";
    animateProgress(card, duration, function () {
      if (outcome === "success") setCardSuccess(card, withToast);
      else setCardError(card, null, withToast);
    });
  }

  /* -------- Build a flash card for a real file -------- */
  var svgCheck = '<svg class="badge__check" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 12.6l5 5L19.5 7"/></svg>';
  var svgUp = '<svg class="badge__upload" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19v-8"/><path d="m8.2 14.4 3.8-3.8 3.8 3.8"/><path d="M5 5.2h14"/></svg>';
  var svgSlash = '<svg class="badge__cloud-slash" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 18.5a4.25 4.25 0 0 1-.4-8.47 6 6 0 0 1 11.63 1.36A4 4 0 0 1 17.5 18.5H7Z"/><path d="M5 5l14 14" stroke-width="2.1"/></svg>';
  var svgTri = '<svg class="badge__triangle" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 4 3.5 19h17L12 4Z"/><path d="M12 10v4.2"/><path d="M12 17h.01"/></svg>';
  var svgX = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var svgExt = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>';
  var svgRetry = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.7 3.8v4.7h-4.7"/></svg>';

  function createCard(name, sizeLabel, predicted) {
    var isSuccessBadge = predicted === "success";
    var article = document.createElement("article");
    article.className = "flash-card glass is-uploading " + (isSuccessBadge ? "is-success" : "is-error");
    article.setAttribute("data-state", "uploading");
    article.setAttribute("data-file-name", name);
    article.setAttribute("data-file-size", sizeLabel);
    article.innerHTML =
      '<button class="icon-btn flash-card__dismiss" type="button" aria-label="Dismiss message">' + svgX + '</button>' +
      '<div class="flash-card__main">' +
        '<span class="badge ' + (isSuccessBadge ? "badge--success" : "badge--error") + '" aria-hidden="true">' +
          (isSuccessBadge ? svgCheck + svgUp : svgCheck + svgSlash + svgTri) +
        '</span>' +
        '<div class="flash-card__text">' +
          '<h3 class="flash-card__title">Uploading…</h3>' +
          '<p class="flash-card__detail"></p>' +
          '<p class="flash-card__time">Just now</p>' +
        '</div>' +
      '</div>' +
      '<div class="progress" aria-hidden="true"><span class="progress__track"><span class="progress__fill"></span></span><span class="progress__pct">0%</span></div>' +
      '<div class="flash-card__actions">' +
        '<button class="pill-btn pill-btn--primary btn-view" type="button">View File ' + svgExt + '</button>' +
        '<button class="pill-btn pill-btn--danger btn-retry" type="button">' + svgRetry + ' Retry</button>' +
        '<span class="flash-card__note"></span>' +
      '</div>';
    article.querySelector(".flash-card__detail").textContent = name + " · " + sizeLabel;
    outcomesEl.appendChild(article);
    return article;
  }

  function createQueueRow(file, sizeLabel) {
    queueEl.hidden = false;
    var li = document.createElement("li");
    li.className = "queue__item";
    li.innerHTML =
      '<span class="queue__doc" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M13.5 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V8.5L13.5 3Z"/><path d="M13.5 3v5.5h5"/><path d="M9 13h6M9 16.5h6"/></svg></span>' +
      '<span class="queue__meta"><span class="queue__name"></span><span class="queue__sub">' + sizeLabel + '</span><span class="queue__bar"><i></i></span></span>' +
      '<span class="queue__status">Queued</span>';
    li.querySelector(".queue__name").textContent = file.name;
    queueListEl.appendChild(li);
    return li;
  }

  function handleFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    files.forEach(function (file, index) {
      var sizeLabel = formatSize(file.size);
      var tooLarge = file.size > MAX_BYTES;
      var outcome;
      if (tooLarge) {
        outcome = "error";
      } else {
        outcome = (normalOutcomeCounter % 2 === 0) ? "success" : "error";
        normalOutcomeCounter += 1;
      }
      var row = createQueueRow(file, sizeLabel);
      var bar = row.querySelector(".queue__bar i");
      var status = row.querySelector(".queue__status");
      var card = createCard(file.name, sizeLabel, outcome);

      var delay = reducedMotion ? 0 : index * 380;
      var duration = reducedMotion ? 0 : 1000 + index * 180;

      window.setTimeout(function () {
        status.textContent = "Uploading";
        if (reducedMotion) {
          bar.style.width = "100%";
        } else {
          var start = null;
          (function step(ts) {
            if (!start) start = ts;
            var p = Math.min(1, (ts - start) / duration);
            bar.style.width = Math.round((1 - Math.pow(1 - p, 2)) * 100) + "%";
            if (p < 1) requestAnimationFrame(step);
          })(performance.now());
        }
        runUpload(card, outcome, duration, true);
        window.setTimeout(function () {
          if (outcome === "success") {
            status.textContent = "Synced";
            status.classList.add("is-ok");
          } else {
            status.textContent = "Failed";
            status.classList.add("is-err");
            var detail = card.querySelector(".flash-card__detail");
            if (detail && tooLarge) detail.textContent = file.name + " exceeds the 25 MB limit";
          }
        }, reducedMotion ? 0 : duration + 30);
      }, delay);
    });
  }

  fileInput.addEventListener("change", function () {
    handleFiles(fileInput.files);
    fileInput.value = "";
  });

  ["dragenter", "dragover"].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) { e.preventDefault(); dropzone.classList.add("is-dragging"); });
  });
  ["dragleave", "drop"].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) { e.preventDefault(); dropzone.classList.remove("is-dragging"); });
  });
  dropzone.addEventListener("drop", function (e) {
    if (e.dataTransfer && e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  });
  // Prevent browser opening dropped files outside the zone
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("drop", function (e) { e.preventDefault(); });

  dropzone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      // Let the native label/input handle Space/Enter activation; avoid double-trigger
      if (e.target === dropzone) { e.preventDefault(); fileInput.click(); }
    }
  });

  /* -------- Card actions (delegated) -------- */
  outcomesEl.addEventListener("click", function (e) {
    var cardEl = e.target.closest ? e.target.closest(".flash-card") : null;
    if (!cardEl) return;

    var dismissBtn = e.target.closest ? e.target.closest(".flash-card__dismiss") : null;
    if (dismissBtn) {
      cardEl.classList.add("is-dismissing");
      window.setTimeout(function () {
        if (cardEl.parentNode) cardEl.parentNode.removeChild(cardEl);
        updateCounts();
      }, reducedMotion ? 0 : 320);
      return;
    }

    var retryBtn = e.target.closest ? e.target.closest(".btn-retry") : null;
    if (retryBtn) {
      var name = cardEl.getAttribute("data-file-name") || "File";
      var size = cardEl.getAttribute("data-file-size") || "";
      cardEl.classList.remove("is-settled", "is-error");
      cardEl.classList.add("is-uploading", "is-success");
      cardEl.setAttribute("data-state", "uploading");
      cardEl.querySelector(".flash-card__title").textContent = "Uploading…";
      cardEl.querySelector(".flash-card__detail").textContent = name + (size ? " · " + size : "") + " · Retrying upload";
      var fill = cardEl.querySelector(".progress__fill");
      if (fill) fill.style.width = "0%";
      animateProgress(cardEl, reducedMotion ? 0 : 1250, function () {
        setCardSuccess(cardEl, true);
      });
      return;
    }

    var viewBtn = e.target.closest ? e.target.closest(".btn-view") : null;
    if (viewBtn) {
      var fname = cardEl.getAttribute("data-file-name") || "File";
      showIsland("success", "Opening in Cloud", fname + " is ready to view");
    }
  });

  /* -------- Automatic on-load outcomes -------- */
  var initialCards = outcomesEl.querySelectorAll(".flash-card");
  var settledCount = 0;
  initialCards.forEach(function (card, idx) {
    var outcome = card.getAttribute("data-kind") === "error" ? "error" : "success";
    var duration = reducedMotion ? 0 : (idx === 0 ? 1050 : 1280);
    var delay = reducedMotion ? 0 : idx * 140;
    window.setTimeout(function () {
      // Progress only; the single on-load toast fires after both settle
      card.classList.remove("is-settled");
      card.classList.add("is-uploading");
      var titleEl = card.querySelector(".flash-card__title");
      if (titleEl) titleEl.textContent = "Uploading…";
      animateProgress(card, duration, function () {
        if (outcome === "success") setCardSuccess(card, false);
        else setCardError(card, "4K-Showreel-Export.mov exceeds the 25 MB limit or connection dropped", false);
        settledCount += 1;
        if (settledCount === initialCards.length && !reducedMotion) {
          window.setTimeout(function () {
            showIsland("success", "Upload Complete", "Portfolio-Case-Study.pdf synced to Cloud");
          }, 250);
        } else if (settledCount === initialCards.length && reducedMotion) {
          // Reduced motion: still show the island once, calmly
          showIsland("success", "Upload Complete", "Portfolio-Case-Study.pdf synced to Cloud", 4200);
        }
      });
    }, delay);
  });

  updateCounts();
})();
