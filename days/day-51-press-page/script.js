(function () {
  "use strict";

  var STORAGE_KEY = "dailyui_day51_press_v1";
  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) { reducedMotion = false; }

  /* ---------- Safe persistent state ---------- */
  var state = { lastReleaseId: null, downloaded: [], copied: {} };
  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.lastReleaseId === "string") state.lastReleaseId = parsed.lastReleaseId;
        if (Array.isArray(parsed.downloaded)) {
          state.downloaded = parsed.downloaded.filter(function (v) { return typeof v === "string"; });
        }
        if (parsed.copied && typeof parsed.copied === "object") state.copied = parsed.copied;
      }
    } catch (e) { /* storage unavailable: run without persistence */ }
  }
  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  loadState();

  /* ---------- Helpers (textContent only, never markup injection) ---------- */
  function byId(id) { return document.getElementById(id); }

  var toastEl = byId("toast");
  var toastText = byId("toast-text");
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl || !toastText) return;
    toastText.textContent = message;
    toastEl.hidden = false;
    // force reflow so the transition runs from the resting state
    void toastEl.offsetWidth;
    toastEl.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("show");
      window.setTimeout(function () { if (!toastEl.classList.contains("show")) toastEl.hidden = true; }, reducedMotion ? 30 : 350);
    }, 2600);
  }

  function copyText(text, onDone) {
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(function () { onDone(true); }, function () { onDone(fallback()); });
    } else {
      onDone(fallback());
    }
  }

  // SVG elements do not reflect the hidden IDL property, so toggle the attribute.
  function setIconHidden(el, hidden) {
    if (!el) return;
    if (hidden) el.setAttribute("hidden", "");
    else el.removeAttribute("hidden");
  }

  // Briefly swaps a copy button to its "Copied!" state, then restores it.
  function flashCopied(btn, labelEl, defaultLabel) {
    if (!btn || !labelEl) return;
    var copyIcon = btn.querySelector(".icon-copy");
    var checkIcon = btn.querySelector(".icon-check");
    labelEl.textContent = "Copied!";
    setIconHidden(copyIcon, true);
    setIconHidden(checkIcon, false);
    window.setTimeout(function () {
      labelEl.textContent = defaultLabel;
      setIconHidden(copyIcon, false);
      setIconHidden(checkIcon, true);
    }, 2100);
  }

  function wireCopyButton(btnId, labelId, textProvider, copiedKey) {
    var btn = byId(btnId);
    var label = byId(labelId);
    if (!btn || !label) return;
    var defaultLabel = label.textContent;
    btn.addEventListener("click", function () {
      var text = textProvider();
      if (!text) return;
      copyText(text, function (ok) {
        if (ok) {
          state.copied[copiedKey] = true;
          saveState();
          flashCopied(btn, label, defaultLabel);
          showToast("Copied to clipboard");
        } else {
          showToast("Copy failed — select the text manually");
        }
      });
    });
  }

  /* ---------- Copy Bio ---------- */
  wireCopyButton("copy-bio-btn", "copy-bio-label", function () {
    var bio = byId("company-bio");
    return bio ? bio.textContent.trim() : "";
  }, "bio");

  /* ---------- Copy Email ---------- */
  wireCopyButton("copy-email-btn", "copy-email-label", function () {
    var email = byId("press-email");
    return email ? email.textContent.trim() : "press@auraaudio.in";
  }, "email");

  /* ---------- Press release data + modal ---------- */
  var RELEASES = {
    launch: {
      tag: "Product Launch",
      tagClass: "tag tag-product",
      date: "December 18, 2026",
      place: "Bengaluru",
      title: "Aura One Debuts: Reference Sound for Everyday Listening",
      img: "images/design-lab.jpg",
      alt: "Engineer tuning audio hardware in the Aura Audio lab",
      paragraphs: [
        "Aura Audio today announced Aura One, its flagship over-ear headphone, available for pre-order starting today at auraaudio.in and through select retail partners across India. Aura One introduces Adaptive Acoustic Tuning, a system that measures the listening environment and adjusts playback in real time, so the same track sounds natural at home, in the studio and on the move.",
        "Inside Aura One, a newly developed 42 mm bio-cellulose driver is paired with computational modelling to extend low-frequency response while keeping distortion below 0.08 percent at typical listening levels. A 40-hour battery, multipoint Bluetooth 5.4 and wired USB-C audio with 24-bit/96 kHz support round out the specifications.",
        "Aura One is priced at \\u20B924,999 and ships in Charcoal and Sandstone finishes. Every pair includes a two-year warranty, replaceable ear cushions and access to the Aura Audio repair programme, keeping the product in service for years rather than seasons.",
        "Media assets, including studio photography and executive portraits, are available in the Media & Brand Assets Kit above."
      ],
      quote: "\\u201CAura One is the headphone we always wanted to build: honest sound, thoughtfully made, and priced for the listeners who will actually use it every day.\\u201D",
      cite: "Ananya Deshpande, Co-founder and CEO, Aura Audio"
    },
    funding: {
      tag: "Funding",
      tagClass: "tag tag-funding",
      date: "November 12, 2026",
      place: "Mumbai",
      title: "Aura Audio Raises $18M Series A to Scale Its Listening Platform",
      img: "images/founder-portrait.jpg",
      alt: "Portrait of Aura Audio co-founder and CEO Ananya Deshpande",
      paragraphs: [
        "Aura Audio has closed an $18 million Series A funding round led by Vertex Ventures India, with participation from existing investors and angel investors from the audio industry. The round values Aura Audio at more than $70 million and positions the two-year-old company for its next phase of growth.",
        "The new capital will primarily fund three priorities: a second-generation Aura One platform, expansion of the Bengaluru engineering and acoustic-testing teams, and entry into Southeast Asian markets beginning with Singapore and Malaysia in 2027.",
        "Since launching its first products in 2025, Aura Audio has reached more than 120,000 listeners across India and reported sell-through above 90 percent in its first retail quarter. The company expects to double headcount to 140 people by the end of 2027, with hiring concentrated in acoustics, software and customer experience roles.",
        "Founded in Mumbai in 2024, Aura Audio operates studios in Mumbai and Bengaluru and designs all of its products in India."
      ],
      quote: "\\u201CThis round is about doing one thing exceptionally well: making listening feel personal again. We will reinvest in acoustics, service and the people who build Aura Audio.\\u201D",
      cite: "Ananya Deshpande, Co-founder and CEO, Aura Audio"
    },
    award: {
      tag: "Design Award",
      tagClass: "tag tag-award",
      date: "October 28, 2026",
      place: "Mumbai",
      title: "Aura One Wins the 2026 India Design Excellence Award for Audio",
      img: "images/press-hero-mic.jpg",
      alt: "Studio microphone used during Aura One sound tuning sessions",
      paragraphs: [
        "Aura One has been named the winner of the 2026 India Design Excellence Award in the Audio category, recognising the headphone\\u2019s combination of acoustic performance, repairable construction and restrained industrial design.",
        "The jury cited Aura One\\u2019s recycled aluminium yokes, user-replaceable cushions and battery, and its array of tactile physical controls as a notable counterpoint to touch-only interfaces. \\u201CIt is designed to be opened, repaired and kept \\u2014 not replaced,\\u201D the jury statement read.",
        "Every Aura One is tuned by ear in the company\\u2019s Bengaluru studio before final assembly, a process the jury described as \\u201ca compelling meeting of measurement and musical judgement.\\u201D Aura Audio publishes spare parts and repair guides for the headphone at launch.",
        "The award will be presented in Mumbai on November 21, 2026. Aura Audio previously received a Red Dot Design Concept mention for Aura One prototypes in 2025."
      ],
      quote: "\\u201CGood design should disappear into the music. This award belongs to the engineers and tuners who refused to compromise on either.\\u201D",
      cite: "Kabir Rao, Co-founder and Head of Design, Aura Audio"
    }
  };

  var backdrop = byId("release-modal-backdrop");
  var modalTag = byId("modal-tag");
  var modalImg = byId("modal-img");
  var modalDateline = byId("modal-dateline");
  var modalTitle = byId("modal-title");
  var modalParagraphs = byId("modal-paragraphs");
  var modalQuoteText = byId("modal-quote-text");
  var modalQuoteCite = byId("modal-quote-cite");
  var modalCloseBtn = byId("modal-close-btn");
  var modalDoneBtn = byId("modal-done-btn");
  var copyQuoteBtn = byId("copy-quote-btn");
  var copyQuoteLabel = byId("copy-quote-label");
  var currentReleaseId = null;
  var lastTrigger = null;

  function markLastRead(id) {
    var badges = document.querySelectorAll("[data-last-read]");
    Array.prototype.forEach.call(badges, function (badge) {
      badge.hidden = badge.getAttribute("data-last-read") !== id;
    });
  }

  function openRelease(id, trigger) {
    var release = RELEASES[id];
    if (!release || !backdrop) return;
    currentReleaseId = id;
    lastTrigger = trigger || null;

    modalTag.textContent = release.tag;
    modalTag.className = release.tagClass;
    modalImg.setAttribute("src", release.img);
    modalImg.setAttribute("alt", release.alt);
    modalDateline.textContent = release.date + " \\u00B7 " + release.place;
    modalTitle.textContent = release.title;

    while (modalParagraphs.firstChild) modalParagraphs.removeChild(modalParagraphs.firstChild);
    release.paragraphs.forEach(function (text) {
      var p = document.createElement("p");
      p.textContent = text;
      modalParagraphs.appendChild(p);
    });

    modalQuoteText.textContent = release.quote;
    modalQuoteCite.textContent = release.cite;
    if (copyQuoteLabel) copyQuoteLabel.textContent = "Copy Quote";

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";

    state.lastReleaseId = id;
    saveState();
    markLastRead(id);

    var panel = byId("release-modal");
    if (panel) panel.scrollTop = 0;
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeRelease() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    currentReleaseId = null;
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    lastTrigger = null;
  }

  var readButtons = document.querySelectorAll(".read-release-btn");
  Array.prototype.forEach.call(readButtons, function (btn) {
    btn.addEventListener("click", function () {
      openRelease(btn.getAttribute("data-release-id"), btn);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeRelease);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeRelease);
  if (backdrop) {
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) closeRelease();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!backdrop || backdrop.hidden) return;
    if (event.key === "Escape") { closeRelease(); return; }
    if (event.key === "Tab") {
      var focusables = [modalCloseBtn, copyQuoteBtn, modalDoneBtn].filter(Boolean);
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  if (copyQuoteBtn) {
    copyQuoteBtn.addEventListener("click", function () {
      if (!currentReleaseId) return;
      var release = RELEASES[currentReleaseId];
      if (!release) return;
      var text = release.quote + " \\u2014 " + release.cite;
      copyText(text, function (ok) {
        if (ok) {
          state.copied["quote"] = true;
          saveState();
          flashCopied(copyQuoteBtn, copyQuoteLabel, "Copy Quote");
          showToast("Quote copied to clipboard");
        } else {
          showToast("Copy failed — select the quote manually");
        }
      });
    });
  }

  if (state.lastReleaseId && RELEASES[state.lastReleaseId]) markLastRead(state.lastReleaseId);

  /* ---------- Simulated asset downloads ---------- */
  function setDownloadButtonDone(btn, done) {
    if (!btn) return;
    var label = btn.querySelector(".download-label");
    var dlIcon = btn.querySelector(".icon-download");
    var checkIcon = btn.querySelector(".icon-check");
    if (done) {
      if (label) label.textContent = "Downloaded";
      setIconHidden(dlIcon, true);
      setIconHidden(checkIcon, false);
      btn.classList.add("is-done");
    } else {
      if (label) label.textContent = "Download";
      setIconHidden(dlIcon, false);
      setIconHidden(checkIcon, true);
      btn.classList.remove("is-done");
    }
  }

  var downloadButtons = document.querySelectorAll(".download-btn");
  Array.prototype.forEach.call(downloadButtons, function (btn) {
    var assetId = btn.getAttribute("data-asset-id");
    var assetName = btn.getAttribute("data-asset-name") || "Asset kit";
    if (state.downloaded.indexOf(assetId) !== -1) setDownloadButtonDone(btn, true);

    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      var card = btn.closest ? btn.closest(".asset-card") : null;
      if (!card) return;
      var wrap = card.querySelector(".progress-wrap");
      var track = card.querySelector(".progress-track");
      var bar = card.querySelector(".progress-bar");
      var pct = card.querySelector(".progress-text");
      if (!wrap || !track || !bar || !pct) return;

      btn.disabled = true;
      var label = btn.querySelector(".download-label");
      var dlIcon = btn.querySelector(".icon-download");
      var checkIcon = btn.querySelector(".icon-check");
      setIconHidden(dlIcon, false);
      setIconHidden(checkIcon, true);
      btn.classList.remove("is-done");
      if (label) label.textContent = "Downloading\\u2026";

      wrap.hidden = false;
      bar.classList.remove("is-full");
      track.setAttribute("aria-valuenow", "0");
      pct.textContent = "0%";
      bar.style.transform = "scaleX(0)";

      var duration = reducedMotion ? 60 : 1200;
      var start = null;
      function finish() {
        bar.style.transform = "scaleX(1)";
        bar.classList.add("is-full");
        track.setAttribute("aria-valuenow", "100");
        pct.textContent = "100%";
        btn.disabled = false;
        setDownloadButtonDone(btn, true);
        if (state.downloaded.indexOf(assetId) === -1) state.downloaded.push(assetId);
        saveState();
        showToast(assetName + " download complete");
        window.setTimeout(function () {
          wrap.hidden = true;
          bar.classList.remove("is-full");
          bar.style.transform = "scaleX(0)";
        }, reducedMotion ? 400 : 1400);
      }
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        var value = Math.round(eased * 100);
        bar.style.transform = "scaleX(" + eased + ")";
        track.setAttribute("aria-valuenow", String(value));
        pct.textContent = value + "%";
        if (t < 1) window.requestAnimationFrame(step);
        else finish();
      }
      window.requestAnimationFrame(step);
    });
  });
})();
