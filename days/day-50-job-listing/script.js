"use strict";

/* Solis Labs — Careers. Pure vanilla, safe DOM (textContent only), defensive storage. */
var STORAGE_KEY = "dailyui_day50_careers_v1";

var BENEFITS_COMMON = [
  "₹1.5L desk & learning budget — Mac, monitors, books, courses",
  "Zero-Meeting Fridays and async-first, sane hours",
  "Annual Goa & Himachal workcation — laptops optional after 4 PM"
];

var ROLES = [
  {
    id: "senior-product-designer",
    title: "Senior Product Designer",
    department: "Design",
    location: "Mumbai / Hybrid",
    remote: false,
    ctc: "₹24L – ₹32L",
    overview: "Lead design for Solis Calendar and Inbox: from weekly crits in the Mumbai studio to the shipped details people feel every morning. You will own a surface end-to-end with two designers and a design engineer.",
    responsibilities: [
      "Own discovery-to-ship design for one core surface (Calendar or Inbox), including empty states and the moments most teams skip",
      "Run Tuesday design crits and turn feedback into clear, written design decisions within 24 hours",
      "Partner with engineering on a calm design system — fewer tokens, better defaults, zero decoration for its own sake"
    ],
    benefits: BENEFITS_COMMON
  },
  {
    id: "design-engineer",
    title: "Design Engineer",
    department: "Design",
    location: "Remote · India",
    remote: true,
    ctc: "₹20L – ₹28L",
    overview: "Bridge design and code in our fully remote-friendly setup: prototype interactions in the browser, then ship them production-ready with the engineering team. Portfolio craft matters more than stack pedigree.",
    responsibilities: [
      "Prototype motion and interaction ideas in real code, and bring the best ones to production within a sprint",
      "Build and document accessible components (keyboard, focus, reduced-motion) for the Solis design system",
      "Pair async-first with designers across time zones — Loom demos and written notes over meeting invites"
    ],
    benefits: BENEFITS_COMMON
  },
  {
    id: "frontend-engineer",
    title: "Frontend Engineer",
    department: "Engineering",
    location: "Mumbai / Hybrid",
    remote: false,
    ctc: "₹22L – ₹30L",
    overview: "Build the fast, quiet web app our users open 40 times a day. Performance budgets are sacred here: if a page feels instant in Mumbai on hotel Wi-Fi, it ships.",
    responsibilities: [
      "Own frontend features end-to-end in TypeScript/React — routing, state, and the 60fps details nobody notices until they're gone",
      "Guard Core Web Vitals and bundle budgets in CI; faster shipping (our 40% this year) without burning out the team",
      "Review peers' code async with kind, specific comments — and demo every Friday in a short written update"
    ],
    benefits: BENEFITS_COMMON
  },
  {
    id: "backend-engineer-platform",
    title: "Backend Engineer, Platform",
    department: "Engineering",
    location: "Remote · India",
    remote: true,
    ctc: "₹24L – ₹32L",
    overview: "Keep Solis calm under the hood: sync, notifications and billing for teams who trust us with their day. Small team, real ownership, no on-call theatre — sane hours are policy, not a poster.",
    responsibilities: [
      "Design and run the sync and notification platform (queues, idempotency, observability) used by every Solis product",
      "Make reliability boring: SLOs, runbooks in plain language, and blameless post-incident notes shared async",
      "Chop scope ruthlessly — ship the smallest reliable version this week over the perfect platform next quarter"
    ],
    benefits: BENEFITS_COMMON
  },
  {
    id: "product-manager-growth",
    title: "Product Manager, Growth",
    department: "Product",
    location: "Mumbai / Hybrid",
    remote: false,
    ctc: "₹26L – ₹34L",
    overview: "Grow Solis without dark patterns. You will run discovery with designers and engineers, set the growth roadmap, and protect the product principle: respect people's attention, even when a trick would convert.",
    responsibilities: [
      "Own the growth roadmap — onboarding, activation and referral — measured on retained teams, not vanity clicks",
      "Run weekly discovery with support transcripts and data, then write the decision memo before anything is built",
      "Say no, in writing and kindly, to manipulative growth ideas; propose the honest version instead"
    ],
    benefits: BENEFITS_COMMON
  },
  {
    id: "associate-product-manager",
    title: "Associate Product Manager",
    department: "Product",
    location: "Remote · India",
    remote: true,
    ctc: "₹18L – ₹24L",
    overview: "A first product role with real mentorship: shadow a senior PM, own a small surface, and learn to write specs people actually enjoy reading. Remote-friendly from day one, with quarterly Mumbai weeks.",
    responsibilities: [
      "Own one small surface end-to-end — backlog, spec, launch notes — with weekly 1:1 coaching from the senior PM",
      "Turn support tickets and user calls into sharp, written problem statements (no copy-paste feature requests)",
      "Measure your launch honestly: publish what worked, what didn't, and what you would try next"
    ],
    benefits: BENEFITS_COMMON
  }
];

/* ---------- Defensive storage ---------- */
function emptyState() { return { saved: {}, applications: {} }; }

function loadState() {
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return emptyState();
    return {
      saved: parsed.saved && typeof parsed.saved === "object" ? parsed.saved : {},
      applications: parsed.applications && typeof parsed.applications === "object" ? parsed.applications : {}
    };
  } catch (err) {
    return emptyState();
  }
}

function persistState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* storage unavailable (private mode / quota) — page keeps working in-memory */
  }
}

var state = loadState();
var currentFilter = "All";
var currentRole = null;
var lastTrigger = null;
var rowStateEls = {};
var rowEls = {};

/* ---------- Safe DOM helpers (textContent only) ---------- */
function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (typeof text === "string") node.textContent = text;
  return node;
}

var ICON_PATHS = {
  "map-pin": ["M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z", "M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
  "check": ["M20 6 9 17l-5-5"],
  "bookmark": ["m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"],
  "arrow-right": ["M5 12h14", "m12 5 7 7-7 7"]
};

function makeIcon(name, extraClass) {
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "lucide" + (extraClass ? " " + extraClass : ""));
  svg.setAttribute("width", "24");
  svg.setAttribute("height", "24");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  (ICON_PATHS[name] || []).forEach(function (d) {
    var path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  });
  return svg;
}

function makePill(className, text, iconName) {
  var pill = el("span", "pill " + className);
  if (iconName) pill.appendChild(makeIcon(iconName, "icon-tiny"));
  pill.appendChild(document.createTextNode(text));
  return pill;
}

function isRemote(role) {
  return role.location.indexOf("Remote") !== -1;
}

function isApplied(roleId) { return Boolean(state.applications[roleId]); }
function isSaved(roleId) { return Boolean(state.saved[roleId]); }

/* ---------- Role rows ---------- */
function refreshRowState(role) {
  var holder = rowStateEls[role.id];
  if (!holder) return;
  while (holder.firstChild) holder.removeChild(holder.firstChild);
  if (isApplied(role.id)) holder.appendChild(makePill("pill-applied", "Applied", "check"));
  if (isSaved(role.id)) holder.appendChild(makePill("pill-saved", "Saved", "bookmark"));
}

function buildRoleRow(role) {
  var row = el("article", "role-row");
  row.dataset.dept = role.department;
  row.dataset.roleId = role.id;
  rowEls[role.id] = row;

  var main = el("div", "role-main");
  var title = el("h3", "role-title", role.title);
  main.appendChild(title);

  var meta = el("div", "role-meta");
  meta.appendChild(makePill("pill-dept", role.department));
  var loc = el("span", "role-location");
  loc.appendChild(makeIcon("map-pin", "icon-inline"));
  loc.appendChild(document.createTextNode(role.location));
  meta.appendChild(loc);
  if (isRemote(role)) meta.appendChild(makePill("pill-emerald", "Remote Friendly"));
  main.appendChild(meta);

  var stateHolder = el("div", "role-state");
  rowStateEls[role.id] = stateHolder;
  main.appendChild(stateHolder);
  row.appendChild(main);

  var ctc = el("div", "role-ctc");
  ctc.appendChild(el("span", "ctc-label", "CTC"));
  var ctcValue = el("span", "ctc-value tabular", role.ctc);
  ctc.appendChild(ctcValue);
  row.appendChild(ctc);

  var viewBtn = el("button", "btn btn-primary btn-view", "View Role");
  viewBtn.type = "button";
  viewBtn.appendChild(makeIcon("arrow-right", "icon-inline"));
  viewBtn.setAttribute("aria-label", "View role details and quick apply for " + role.title);
  viewBtn.addEventListener("click", function () { openSheet(role, viewBtn); });
  row.appendChild(viewBtn);

  refreshRowState(role);
  return row;
}

function renderRoles() {
  var list = document.getElementById("role-list");
  while (list.firstChild) list.removeChild(list.firstChild);
  ROLES.forEach(function (role) { list.appendChild(buildRoleRow(role)); });
  applyFilter(currentFilter, false);
}

function applyFilter(dept, updateButtons) {
  currentFilter = dept;
  var visible = 0;
  ROLES.forEach(function (role) {
    var row = rowEls[role.id];
    if (!row) return;
    var show = dept === "All" || role.department === dept;
    row.hidden = !show;
    if (show) visible += 1;
  });
  document.getElementById("empty-roles").hidden = visible !== 0;
  document.getElementById("roles-count").textContent =
    "Showing " + visible + " of " + ROLES.length + (ROLES.length === 1 ? " role" : " roles");
  if (updateButtons) {
    var buttons = document.querySelectorAll("#dept-filters .filter-pill");
    buttons.forEach(function (btn) {
      var active = btn.dataset.dept === dept;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }
}

/* ---------- Sheet / modal ---------- */
var backdrop = document.getElementById("sheet-backdrop");
var saveBtn = document.getElementById("save-role-btn");
var saveLabel = document.getElementById("save-role-label");
var applyForm = document.getElementById("apply-form");
var appliedPanel = document.getElementById("applied-panel");
var appliedCopy = document.getElementById("applied-copy");

function fillList(ul, items) {
  while (ul.firstChild) ul.removeChild(ul.firstChild);
  items.forEach(function (text) {
    var li = el("li");
    li.appendChild(makeIcon("check"));
    li.appendChild(el("span", null, text));
    ul.appendChild(li);
  });
}

function refreshSaveButton(role) {
  var saved = isSaved(role.id);
  saveBtn.setAttribute("aria-pressed", saved ? "true" : "false");
  saveLabel.textContent = saved ? "Saved" : "Save Role";
}

function refreshAppliedPanel(role) {
  var app = state.applications[role.id];
  if (app) {
    appliedPanel.hidden = false;
    applyForm.hidden = true;
    var name = typeof app.name === "string" && app.name.trim() ? app.name.trim() : "there";
    appliedCopy.textContent =
      "Thanks, " + name + " — your application for " + role.title +
      " is in. We reply to every application within 5 working days.";
  } else {
    appliedPanel.hidden = true;
    applyForm.hidden = false;
  }
}

function clearErrors() {
  ["name", "email", "portfolio"].forEach(function (field) {
    var input = document.getElementById("apply-" + field);
    var err = document.getElementById("err-" + field);
    if (input) input.removeAttribute("aria-invalid");
    if (err) err.hidden = true;
  });
  document.getElementById("form-error").hidden = true;
}

function setError(field, bad) {
  var input = document.getElementById("apply-" + field);
  var err = document.getElementById("err-" + field);
  if (bad) {
    input.setAttribute("aria-invalid", "true");
    err.hidden = false;
  } else {
    input.removeAttribute("aria-invalid");
    err.hidden = true;
  }
  return bad;
}

function openSheet(role, trigger) {
  currentRole = role;
  lastTrigger = trigger || null;

  document.getElementById("sheet-title").textContent = role.title;
  document.getElementById("sheet-dept").textContent = role.department;
  document.getElementById("sheet-location").textContent = role.location;
  document.getElementById("sheet-ctc").textContent = role.ctc;
  document.getElementById("sheet-overview").textContent = role.overview;
  document.getElementById("sheet-remote-pill").hidden = !isRemote(role);

  fillList(document.getElementById("sheet-responsibilities"), role.responsibilities);
  fillList(document.getElementById("sheet-benefits"), role.benefits);

  refreshSaveButton(role);
  refreshAppliedPanel(role);

  applyForm.reset();
  clearErrors();

  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  var scroller = document.querySelector(".sheet-scroll");
  if (scroller) scroller.scrollTop = 0;
  document.getElementById("sheet-close").focus();
}

function closeSheet() {
  backdrop.hidden = true;
  document.body.style.overflow = "";
  currentRole = null;
  if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  lastTrigger = null;
}

document.getElementById("sheet-close").addEventListener("click", closeSheet);
backdrop.addEventListener("click", function (event) {
  if (event.target === backdrop) closeSheet();
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !backdrop.hidden) closeSheet();
});

saveBtn.addEventListener("click", function () {
  if (!currentRole) return;
  if (isSaved(currentRole.id)) {
    delete state.saved[currentRole.id];
  } else {
    state.saved[currentRole.id] = true;
  }
  persistState();
  refreshSaveButton(currentRole);
  refreshRowState(currentRole);
});

/* ---------- Quick Apply validation + submit ---------- */
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidUrl(value) {
  if (!value) return false;
  try {
    var url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.indexOf(".") !== -1;
  } catch (err) {
    return false;
  }
}

applyForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (!currentRole) return;

  var nameInput = document.getElementById("apply-name");
  var emailInput = document.getElementById("apply-email");
  var portfolioInput = document.getElementById("apply-portfolio");

  var name = nameInput.value.trim();
  var email = emailInput.value.trim();
  var portfolio = portfolioInput.value.trim();

  var badName = setError("name", name.length < 2);
  var badEmail = setError("email", !isValidEmail(email));
  var badPortfolio = setError("portfolio", !isValidUrl(portfolio));

  var anyBad = badName || badEmail || badPortfolio;
  document.getElementById("form-error").hidden = !anyBad;
  if (anyBad) {
    var firstBad = badName ? nameInput : badEmail ? emailInput : portfolioInput;
    firstBad.focus();
    return;
  }

  state.applications[currentRole.id] = {
    name: name,
    email: email,
    portfolio: portfolio,
    appliedAt: Date.now()
  };
  persistState();
  refreshAppliedPanel(currentRole);
  refreshRowState(currentRole);
});

/* ---------- Init ---------- */
document.getElementById("live-role-count").textContent = String(ROLES.length);

var filterButtons = document.querySelectorAll("#dept-filters .filter-pill");
filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () { applyFilter(btn.dataset.dept, true); });
});

renderRoles();
