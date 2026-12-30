"use strict";

var STORAGE_KEY = "dailyui_day45_info_v1";

var HOMES = {
  malabar: {
    title: "Malabar Glass Villa",
    address: "14 Ridge Road, Malabar Hill, Mumbai 400006",
    price: "₹6.40 Cr",
    priceSub: "₹25,806 per sq ft",
    area: "2,480",
    beds: "4 Beds",
    baths: "3 Baths",
    built: "Built 2024",
    walkScore: "Walk 92",
    walkLabel: "Excellent walkability",
    transitScore: "Transit 88",
    transitLabel: "Great transit",
    photos: [
      { src: "images/home-1-exterior.jpg", alt: "Malabar Glass Villa exterior at dusk with warm light behind floor-to-ceiling glass", caption: "Front elevation" },
      { src: "images/home-1-interior.jpg", alt: "Double-height living room with marble floor and a harbour-facing glass wall", caption: "Living room" }
    ],
    highlights: [
      "Floor-to-ceiling glass facing the harbour skyline",
      "Italian marble and smoked oak throughout",
      "Terrace plunge pool with a private lift lobby",
      "Two-car garage and full-height storage wall"
    ]
  },
  alibaug: {
    title: "Alibaug Courtyard",
    address: "Plot 7, Nagaon Beach Road, Alibaug, Maharashtra 402201",
    price: "₹3.85 Cr",
    priceSub: "₹12,340 per sq ft",
    area: "3,120",
    beds: "3 Beds",
    baths: "2 Baths",
    built: "Built 2022",
    walkScore: "Walk 74",
    walkLabel: "Quiet, leafy streets",
    transitScore: "Transit 61",
    transitLabel: "Car-friendly area",
    photos: [
      { src: "images/home-2-exterior.jpg", alt: "Alibaug Courtyard exterior with stone walls, terracotta roof and shaded courtyard trees", caption: "Courtyard façade" },
      { src: "images/home-2-interior.jpg", alt: "Warm living space with terracotta tones, wooden beams and garden views", caption: "Terracotta living" }
    ],
    highlights: [
      "Central courtyard shaded by rain trees",
      "Hand-cut Kadappa stone and terracotta roof",
      "Outdoor kitchen, plunge pool and deck",
      "Solar roof with rainwater harvesting"
    ]
  },
  bandra: {
    title: "Bandra Penthouse",
    address: "Level 18, Silver Arc, Linking Road, Bandra West, Mumbai 400050",
    price: "₹9.75 Cr",
    priceSub: "₹45,349 per sq ft",
    area: "2,150",
    beds: "3 Beds",
    baths: "3 Baths",
    built: "Built 2023",
    walkScore: "Walk 96",
    walkLabel: "A walker’s paradise",
    transitScore: "Transit 94",
    transitLabel: "Excellent transit",
    photos: [
      { src: "images/home-3-exterior.jpg", alt: "Bandra Penthouse tower exterior above the Linking Road skyline", caption: "Penthouse exterior" },
      { src: "images/home-3-interior.jpg", alt: "Penthouse living room with double-height windows and wraparound terrace views", caption: "Penthouse living" }
    ],
    highlights: [
      "Wraparound terrace over the Bandra skyline",
      "Double-height living room with city views",
      "Chef’s kitchen with island and butler pantry",
      "Three-car stack parking and concierge"
    ]
  }
};

var HOME_IDS = ["malabar", "alibaug", "bandra"];
var TIME_SLOTS = ["10:00 AM", "12:30 PM", "4:00 PM", "6:30 PM"];
var WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var SVG_NS = "http://www.w3.org/2000/svg";

/* ---------- Persistent state (defensive) ---------- */
function freshState() {
  return { saved: {}, bookings: {} };
}

function loadState() {
  var state = freshState();
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return state;
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return state;
    if (parsed.saved && typeof parsed.saved === "object") {
      HOME_IDS.forEach(function (id) {
        if (parsed.saved[id]) state.saved[id] = true;
      });
    }
    if (parsed.bookings && typeof parsed.bookings === "object") {
      HOME_IDS.forEach(function (id) {
        var b = parsed.bookings[id];
        if (b && typeof b === "object" && typeof b.date === "string" && typeof b.slot === "string") {
          state.bookings[id] = { date: b.date, slot: b.slot };
        }
      });
    }
  } catch (err) {
    return freshState();
  }
  return state;
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* Storage unavailable (private mode, quota) — keep the session working. */
  }
}

var state = loadState();
var currentHome = "malabar";
var slideIndex = 0;
var selectedDateISO = null;
var selectedSlot = null;
var lastFocusedElement = null;

/* ---------- Element refs ---------- */
function el(id) { return document.getElementById(id); }

var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
var homePanel = el("homePanel");
var cardBody = el("cardBody");
var track = el("carouselTrack");
var viewport = el("carouselViewport");
var dotsWrap = el("carouselDots");
var captionEl = el("carouselCaption");
var counterEl = el("carouselCounter");
var saveBtn = el("saveBtn");
var bookBtn = el("bookBtn");
var bookBtnText = el("bookBtnText");
var ctaNote = el("ctaNote");
var liveStatus = el("liveStatus");

var overlay = el("sheetOverlay");
var sheetTitle = el("sheetTitle");
var sheetSub = el("sheetSub");
var pickerView = el("pickerView");
var doneView = el("doneView");
var checkWrap = el("checkWrap");
var dateGrid = el("dateGrid");
var slotGrid = el("slotGrid");
var summaryText = el("bookingSummaryText");
var confirmBtn = el("confirmBtn");
var doneSummaryText = el("doneSummaryText");

/* ---------- Small helpers ---------- */
function announce(message) {
  liveStatus.textContent = "";
  window.setTimeout(function () { liveStatus.textContent = message; }, 30);
}

function pad2(n) { return n < 10 ? "0" + n : String(n); }

/* Local calendar date as YYYY-MM-DD (never UTC-sliced). */
function localISODate(d) {
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}

function parseLocalISO(iso) {
  var parts = String(iso).split("-");
  var y = parseInt(parts[0], 10);
  var m = parseInt(parts[1], 10);
  var day = parseInt(parts[2], 10);
  if (!y || !m || !day) return null;
  return new Date(y, m - 1, day);
}

function formatShort(d) {
  return WEEKDAYS_SHORT[d.getDay()] + ", " + d.getDate() + " " + MONTHS_SHORT[d.getMonth()];
}

function formatLong(d) {
  return WEEKDAYS_LONG[d.getDay()] + ", " + d.getDate() + " " + MONTHS_LONG[d.getMonth()] + " " + d.getFullYear();
}

function clearChildren(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function makeIcon(paths, size) {
  var svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  paths.forEach(function (d) {
    var p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  });
  return svg;
}

/* ---------- Highlights ---------- */
function renderHighlights(home) {
  var list = el("highlightsList");
  clearChildren(list);
  home.highlights.forEach(function (text) {
    var li = document.createElement("li");
    li.appendChild(makeIcon(["M20 6 9 17l-5-5"], 20));
    var span = document.createElement("span");
    span.textContent = text;
    li.appendChild(span);
    list.appendChild(li);
  });
}

/* ---------- Carousel ---------- */
function buildCarousel(home) {
  clearChildren(track);
  clearChildren(dotsWrap);
  home.photos.forEach(function (photo, i) {
    var slide = document.createElement("div");
    slide.className = "slide";
    var img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.alt;
    img.draggable = false;
    slide.appendChild(img);
    track.appendChild(slide);

    var dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot-btn";
    dot.setAttribute("aria-label", "Photo " + (i + 1) + ": " + photo.caption);
    var visual = document.createElement("span");
    visual.className = "dot-visual";
    visual.setAttribute("aria-hidden", "true");
    dot.appendChild(visual);
    dot.addEventListener("click", function () { goToSlide(i); });
    dotsWrap.appendChild(dot);
  });
  slideIndex = 0;
  updateCarousel();
}

function updateCarousel() {
  var home = HOMES[currentHome];
  track.style.transform = "translateX(-" + slideIndex * 100 + "%)";
  captionEl.textContent = home.photos[slideIndex].caption;
  counterEl.textContent = (slideIndex + 1) + " / " + home.photos.length;
  var dots = dotsWrap.children;
  for (var i = 0; i < dots.length; i++) {
    if (i === slideIndex) {
      dots[i].classList.add("is-active");
      dots[i].setAttribute("aria-current", "true");
    } else {
      dots[i].classList.remove("is-active");
      dots[i].removeAttribute("aria-current");
    }
  }
}

function goToSlide(i) {
  var count = HOMES[currentHome].photos.length;
  slideIndex = ((i % count) + count) % count;
  updateCarousel();
}

el("prevBtn").addEventListener("click", function () { goToSlide(slideIndex - 1); });
el("nextBtn").addEventListener("click", function () { goToSlide(slideIndex + 1); });

var touchStartX = null;
viewport.addEventListener("touchstart", function (e) {
  if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
}, { passive: true });
viewport.addEventListener("touchend", function (e) {
  if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
  var dx = e.changedTouches[0].clientX - touchStartX;
  touchStartX = null;
  if (dx <= -40) goToSlide(slideIndex + 1);
  else if (dx >= 40) goToSlide(slideIndex - 1);
}, { passive: true });

/* ---------- Save / heart ---------- */
function renderSaved(animate) {
  var home = HOMES[currentHome];
  var isSaved = Boolean(state.saved[currentHome]);
  saveBtn.classList.toggle("is-saved", isSaved);
  saveBtn.setAttribute("aria-pressed", isSaved ? "true" : "false");
  saveBtn.setAttribute("aria-label", (isSaved ? "Remove " : "Save ") + home.title);
  if (animate) {
    saveBtn.classList.remove("pop");
    void saveBtn.offsetWidth;
    saveBtn.classList.add("pop");
  }
}

saveBtn.addEventListener("click", function () {
  var home = HOMES[currentHome];
  if (state.saved[currentHome]) {
    delete state.saved[currentHome];
    saveState();
    renderSaved(true);
    announce(home.title + " removed from saved homes.");
  } else {
    state.saved[currentHome] = true;
    saveState();
    renderSaved(true);
    announce(home.title + " saved.");
  }
});

/* ---------- Booking CTA state ---------- */
function bookingForCurrent() {
  return state.bookings[currentHome] || null;
}

function renderBookCTA() {
  var booking = bookingForCurrent();
  if (booking) {
    var d = parseLocalISO(booking.date);
    bookBtnText.textContent = "View tour booking";
    bookBtn.classList.add("is-booked");
    ctaNote.textContent = d
      ? "Tour booked · " + formatShort(d) + " · " + booking.slot + " — tap to view"
      : "Tour booked — tap to view";
  } else {
    bookBtnText.textContent = "Book Private Tour";
    bookBtn.classList.remove("is-booked");
    ctaNote.textContent = "Free · 45 minutes · Cancel anytime";
  }
}

/* ---------- Render a home ---------- */
function renderHome(id, shouldAnnounce) {
  currentHome = id;
  var home = HOMES[id];

  tabs.forEach(function (tab) {
    var active = tab.getAttribute("data-home") === id;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
    tab.tabIndex = active ? 0 : -1;
  });
  homePanel.setAttribute("aria-labelledby", "tab-" + id);

  el("homeTitle").textContent = home.title;
  el("homeAddress").textContent = home.address;
  el("homePrice").textContent = home.price;
  el("homePriceSub").textContent = home.priceSub;
  el("walkScore").textContent = home.walkScore;
  el("walkLabel").textContent = home.walkLabel;
  el("transitScore").textContent = home.transitScore;
  el("transitLabel").textContent = home.transitLabel;
  el("statArea").textContent = home.area;
  el("statBeds").textContent = home.beds;
  el("statBaths").textContent = home.baths;
  el("statBuilt").textContent = home.built;

  renderHighlights(home);
  buildCarousel(home);
  renderSaved(false);
  renderBookCTA();

  cardBody.classList.remove("is-switching");
  void cardBody.offsetWidth;
  cardBody.classList.add("is-switching");

  if (shouldAnnounce) announce(home.title + ". " + home.price + ". " + home.address + ".");
}

tabs.forEach(function (tab, idx) {
  tab.addEventListener("click", function () {
    if (tab.getAttribute("data-home") !== currentHome) renderHome(tab.getAttribute("data-home"), true);
  });
  tab.addEventListener("keydown", function (e) {
    var next = null;
    if (e.key === "ArrowRight") next = tabs[(idx + 1) % tabs.length];
    else if (e.key === "ArrowLeft") next = tabs[(idx + tabs.length - 1) % tabs.length];
    else if (e.key === "Home") next = tabs[0];
    else if (e.key === "End") next = tabs[tabs.length - 1];
    if (next) {
      e.preventDefault();
      renderHome(next.getAttribute("data-home"), true);
      next.focus();
    }
  });
});

/* ---------- Highlights toggle ---------- */
var highlightsToggle = el("highlightsToggle");
var highlightsPanel = el("highlightsPanel");
highlightsToggle.addEventListener("click", function () {
  var expanded = highlightsToggle.getAttribute("aria-expanded") === "true";
  highlightsToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
  highlightsPanel.hidden = expanded;
  if (!expanded) {
    highlightsPanel.classList.remove("is-opening");
    void highlightsPanel.offsetWidth;
    highlightsPanel.classList.add("is-opening");
  }
});

/* ---------- Booking sheet ---------- */
function buildDateOptions() {
  clearChildren(dateGrid);
  for (var i = 1; i <= 7; i++) {
    (function (offset) {
      var d = new Date();
      d.setDate(d.getDate() + offset);
      var iso = localISODate(d);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "date-btn";
      btn.setAttribute("data-date", iso);
      btn.setAttribute("aria-pressed", iso === selectedDateISO ? "true" : "false");
      btn.setAttribute("aria-label", formatLong(d));

      var dow = document.createElement("span");
      dow.className = "dow";
      dow.textContent = WEEKDAYS_SHORT[d.getDay()];
      var num = document.createElement("span");
      num.className = "dnum";
      num.textContent = String(d.getDate());
      var mon = document.createElement("span");
      mon.className = "dmon";
      mon.textContent = MONTHS_SHORT[d.getMonth()];

      btn.appendChild(dow);
      btn.appendChild(num);
      btn.appendChild(mon);
      btn.addEventListener("click", function () {
        selectedDateISO = iso;
        refreshPickerSelection();
      });
      dateGrid.appendChild(btn);
    })(i);
  }
}

function buildSlotOptions() {
  clearChildren(slotGrid);
  TIME_SLOTS.forEach(function (slot) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot-btn";
    btn.textContent = slot;
    btn.setAttribute("aria-pressed", slot === selectedSlot ? "true" : "false");
    btn.addEventListener("click", function () {
      selectedSlot = slot;
      refreshPickerSelection();
    });
    slotGrid.appendChild(btn);
  });
}

function refreshPickerSelection() {
  var dateBtns = dateGrid.children;
  for (var i = 0; i < dateBtns.length; i++) {
    var active = dateBtns[i].getAttribute("data-date") === selectedDateISO;
    dateBtns[i].classList.toggle("is-selected", active);
    dateBtns[i].setAttribute("aria-pressed", active ? "true" : "false");
  }
  var slotBtns = slotGrid.children;
  for (var j = 0; j < slotBtns.length; j++) {
    var slotActive = slotBtns[j].textContent === selectedSlot;
    slotBtns[j].classList.toggle("is-selected", slotActive);
    slotBtns[j].setAttribute("aria-pressed", slotActive ? "true" : "false");
  }

  var dateObj = selectedDateISO ? parseLocalISO(selectedDateISO) : null;
  if (dateObj && selectedSlot) {
    summaryText.textContent = formatShort(dateObj) + " · " + selectedSlot;
  } else if (dateObj) {
    summaryText.textContent = formatShort(dateObj) + " selected — now pick a time";
  } else if (selectedSlot) {
    summaryText.textContent = selectedSlot + " selected — now pick a day";
  } else {
    summaryText.textContent = "Pick a day and time to continue";
  }
  confirmBtn.disabled = !(dateObj && selectedSlot);
}

function resetPicker() {
  selectedDateISO = null;
  selectedSlot = null;
  buildDateOptions();
  buildSlotOptions();
  refreshPickerSelection();
}

function showPicker() {
  var home = HOMES[currentHome];
  sheetTitle.textContent = "Book a private tour";
  sheetSub.textContent = home.title;
  pickerView.hidden = false;
  doneView.hidden = true;
}

function showDone(booking, animate) {
  var home = HOMES[currentHome];
  var d = parseLocalISO(booking.date);
  sheetTitle.textContent = "Private tour";
  sheetSub.textContent = home.title;
  el("doneTitle").textContent = "You’re booked";
  el("doneText").textContent = "We’ll have " + home.title + " ready for your visit. Confirmation is saved on this device.";
  doneSummaryText.textContent = (d ? formatLong(d) : booking.date) + " · " + booking.slot;
  pickerView.hidden = true;
  doneView.hidden = false;
  checkWrap.classList.remove("play");
  void checkWrap.offsetWidth;
  checkWrap.classList.add("play");
  void animate;
}

function openSheet() {
  lastFocusedElement = document.activeElement;
  overlay.hidden = false;
  document.body.style.overflow = "hidden";
  var booking = bookingForCurrent();
  if (booking) {
    showDone(booking, true);
  } else {
    resetPicker();
    showPicker();
  }
  el("sheetClose").focus();
}

function closeSheet() {
  overlay.hidden = true;
  document.body.style.overflow = "";
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  } else {
    bookBtn.focus();
  }
}

bookBtn.addEventListener("click", openSheet);
el("sheetClose").addEventListener("click", closeSheet);
el("doneCloseBtn").addEventListener("click", closeSheet);

overlay.addEventListener("click", function (e) {
  if (e.target === overlay) closeSheet();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && !overlay.hidden) closeSheet();
});

confirmBtn.addEventListener("click", function () {
  if (!selectedDateISO || !selectedSlot) return;
  var booking = { date: selectedDateISO, slot: selectedSlot };
  state.bookings[currentHome] = booking;
  saveState();
  renderBookCTA();
  showDone(booking, true);
  var d = parseLocalISO(booking.date);
  announce("Tour booked for " + (d ? formatShort(d) : booking.date) + " at " + booking.slot + ".");
});

el("rescheduleBtn").addEventListener("click", function () {
  resetPicker();
  showPicker();
});

el("cancelTourBtn").addEventListener("click", function () {
  delete state.bookings[currentHome];
  saveState();
  renderBookCTA();
  resetPicker();
  showPicker();
  announce("Tour cancelled for " + HOMES[currentHome].title + ".");
});

/* ---------- Init ---------- */
renderHome("malabar", false);
