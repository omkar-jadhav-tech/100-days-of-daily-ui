(function () {
  "use strict";

  var STORAGE_KEY = "dailyui_day44_favorites_v1";
  var VERSION = 1;

  /* ---------- Inline Lucide-style icons (built via DOM APIs only) ---------- */
  var ICON_DEFS = {
    heart: [
      ["path", { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" }]
    ],
    star: [
      ["path", { d: "m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" }]
    ],
    bookOpen: [
      ["path", { d: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" }],
      ["path", { d: "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" }]
    ],
    mic: [
      ["path", { d: "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" }],
      ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }],
      ["line", { x1: "12", y1: "19", x2: "12", y2: "23" }],
      ["line", { x1: "8", y1: "23", x2: "16", y2: "23" }]
    ],
    film: [
      ["rect", { x: "2", y: "2", width: "20", height: "20", rx: "2.18" }],
      ["path", { d: "M7 2v20" }],
      ["path", { d: "M17 2v20" }],
      ["path", { d: "M2 12h20" }],
      ["path", { d: "M2 7h5" }],
      ["path", { d: "M2 17h5" }],
      ["path", { d: "M17 17h5" }],
      ["path", { d: "M17 7h5" }]
    ],
    bookmark: [
      ["path", { d: "M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" }]
    ],
    check: [
      ["path", { d: "M20 6 9 17l-5-5" }]
    ]
  };

  var TYPE_META = {
    book: { label: "Book", plural: "Books", icon: "bookOpen" },
    podcast: { label: "Podcast", plural: "Podcasts", icon: "mic" },
    film: { label: "Film", plural: "Films", icon: "film" }
  };

  var SEED_COLLECTIONS = [
    { id: "weekend-watch", name: "Weekend Watch" },
    { id: "design-craft", name: "Design Craft" },
    { id: "deep-focus", name: "Deep Focus" }
  ];

  /* Seed catalog. Array order = most recently favorited first. */
  var SEED_ITEMS = [
    {
      id: "book-design-everyday-things", type: "book",
      title: "The Design of Everyday Things",
      creator: "Don Norman", creatorLabel: "by",
      year: 2013, duration: "368 pages", rating: 5,
      collections: ["design-craft", "deep-focus"],
      image: "book-library.jpg", imgAlt: "A grand library with tall shelves of books",
      synopsis: "Norman's classic on why good design is invisible — door handles, stovetops and interfaces that simply make sense. The rare design book I re-read every year, and the reason I now blame the object, never the user."
    },
    {
      id: "book-thinking-in-systems", type: "book",
      title: "Thinking in Systems",
      creator: "Donella H. Meadows", creatorLabel: "by",
      year: 2008, duration: "240 pages", rating: 4,
      collections: ["deep-focus"],
      image: "book-open.jpg", imgAlt: "An open book resting on a table",
      synopsis: "Stocks, flows, feedback loops and leverage points, explained with uncommon clarity and warmth. Best read slowly with a pencil — nearly every chapter ended with a margin note about work or habits."
    },
    {
      id: "book-steal-like-an-artist", type: "book",
      title: "Steal Like an Artist",
      creator: "Austin Kleon", creatorLabel: "by",
      year: 2012, duration: "160 pages", rating: 4,
      collections: ["design-craft"],
      image: "book-desk.jpg", imgAlt: "A book and notebook on a wooden desk",
      synopsis: "A short, liberating manifesto on remixing influences instead of waiting for originality to strike. Ten chapters of permission slips for learning in public — I keep it on the desk for stuck days."
    },
    {
      id: "book-the-creative-act", type: "book",
      title: "The Creative Act",
      creator: "Rick Rubin", creatorLabel: "by",
      year: 2023, duration: "432 pages", rating: 5,
      collections: ["deep-focus", "design-craft"],
      image: "workspace-books.jpg", imgAlt: "Books arranged on a calm workspace shelf",
      synopsis: "Producer Rick Rubin's meditative field guide to noticing, gathering and shaping ideas. Less a how-to than a how-to-notice — a page a morning has quietly changed how I start projects."
    },
    {
      id: "podcast-design-matters", type: "podcast",
      title: "Design Matters",
      creator: "Debbie Millman", creatorLabel: "Hosted by",
      year: 2024, duration: "62 min episode", rating: 5,
      collections: ["design-craft", "weekend-watch"],
      image: "podcast-mic.jpg", imgAlt: "A studio microphone for podcast recording",
      synopsis: "Long, generous conversations with designers, authors and makers about how creative work actually happens. The episode format feels like being lent a mentor for an hour — a Sunday-morning staple."
    },
    {
      id: "podcast-99pi", type: "podcast",
      title: "99% Invisible",
      creator: "Roman Mars", creatorLabel: "Hosted by",
      year: 2019, duration: "31 min episode", rating: 4,
      collections: ["design-craft"],
      image: "radio-mic.jpg", imgAlt: "A vintage radio microphone in a recording studio",
      synopsis: "Stories about the unnoticed architecture and design shaping everyday life, from folding chairs to flag redesigns. Compact, curious and immaculately produced — the highlight of my commute."
    },
    {
      id: "podcast-huberman-lab-focus", type: "podcast",
      title: "Huberman Lab — Focus",
      creator: "Andrew Huberman", creatorLabel: "Hosted by",
      year: 2023, duration: "2h 12m episode", rating: 4,
      collections: ["deep-focus"],
      image: "headphones.jpg", imgAlt: "Headphones resting on a desk",
      synopsis: "A deep dive into attention, dopamine and building a focus protocol that survives a noisy week. Dense but practical — I took notes, then actually ran the 90-minute focus blocks it suggests."
    },
    {
      id: "podcast-song-exploder", type: "podcast",
      title: "Song Exploder",
      creator: "Hrishikesh Hirway", creatorLabel: "Hosted by",
      year: 2022, duration: "24 min episode", rating: 5,
      collections: ["weekend-watch"],
      image: "vinyl.jpg", imgAlt: "A vinyl record spinning on a turntable",
      synopsis: "Musicians take apart their own songs stem by stem, playing the raw pieces as the story unfolds. Short enough for a coffee break, and it permanently changed how I listen to everything."
    },
    {
      id: "film-past-lives", type: "film",
      title: "Past Lives",
      creator: "Celine Song", creatorLabel: "Directed by",
      year: 2023, duration: "1h 46m", rating: 5,
      collections: ["weekend-watch"],
      image: "cinema.jpg", imgAlt: "A quiet cinema screen glowing in the dark",
      synopsis: "Two childhood sweethearts reunite in New York decades after emigrating apart, and every look asks what might have been. A gentle, devastating debut about love, chance and the lives we didn't choose."
    },
    {
      id: "film-grand-budapest", type: "film",
      title: "The Grand Budapest Hotel",
      creator: "Wes Anderson", creatorLabel: "Directed by",
      year: 2014, duration: "1h 39m", rating: 4,
      collections: ["weekend-watch", "design-craft"],
      image: "film-camera.jpg", imgAlt: "A vintage film camera ready to shoot",
      synopsis: "A legendary concierge, a stolen painting and a pastry box worth framing, told in immaculate symmetry. Every frame is a design poster — and underneath the whimsy, a sincere story about loyalty."
    },
    {
      id: "film-blade-runner-2049", type: "film",
      title: "Blade Runner 2049",
      creator: "Denis Villeneuve", creatorLabel: "Directed by",
      year: 2017, duration: "2h 44m", rating: 5,
      collections: ["deep-focus", "weekend-watch"],
      image: "city-night-film.jpg", imgAlt: "A dusk aerial skyline over a city",
      synopsis: "A young blade runner unearths a secret that could plunge what's left of society into chaos, beneath Roger Deakins' orange haze. Slow, monumental and completely immersive — best on the biggest screen you can find."
    },
    {
      id: "film-everything-everywhere", type: "film",
      title: "Everything Everywhere All at Once",
      creator: "Daniel Kwan & Daniel Scheinert", creatorLabel: "Directed by",
      year: 2022, duration: "2h 19m", rating: 4,
      collections: ["weekend-watch"],
      image: "city-night-film.jpg", imgPos: "72% 50%", imgAlt: "A dusk aerial skyline over a city",
      synopsis: "A laundromat owner must save the multiverse — and her family — by hopping through lives she could have lived. Absurd, tender and wildly inventive; the rare blockbuster that is also a philosophy seminar."
    }
  ];

  /* ---------- DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function makeIcon(name) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var defs = ICON_DEFS[name] || [];
    for (var i = 0; i < defs.length; i++) {
      var child = document.createElementNS("http://www.w3.org/2000/svg", defs[i][0]);
      var attrs = defs[i][1];
      for (var key in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, key)) {
          child.setAttribute(key, attrs[key]);
        }
      }
      svg.appendChild(child);
    }
    return svg;
  }

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- State ---------- */
  var items = [];
  var collections = [];
  var viewMode = "grid";

  var activeType = "all";
  var activeCollection = "all";
  var sortMode = "recent";
  var searchText = "";
  var openItemId = null;
  var lastOpener = null;
  var activeDialog = null;
  var pendingRemovals = {};
  var toastTimer = null;
  var toastActionFn = null;

  function clampRating(value, fallback) {
    var n = Math.round(Number(value));
    if (!isFinite(n)) return fallback;
    if (n < 0) return 0;
    if (n > 5) return 5;
    return n;
  }

  function sanitizeCollectionId(raw) {
    var id = String(raw || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
    return id;
  }

  function collectionById(id) {
    for (var i = 0; i < collections.length; i++) {
      if (collections[i].id === id) return collections[i];
    }
    return null;
  }

  function seedTimestamp(index) {
    return Date.now() - (index + 1) * 12 * 60 * 60 * 1000;
  }

  function loadState() {
    collections = SEED_COLLECTIONS.map(function (c) { return { id: c.id, name: c.name }; });
    viewMode = "grid";
    items = SEED_ITEMS.map(function (seed, index) {
      return {
        id: seed.id, type: seed.type, title: seed.title,
        creator: seed.creator, creatorLabel: seed.creatorLabel,
        year: seed.year, duration: seed.duration,
        synopsis: seed.synopsis, image: seed.image, imgAlt: seed.imgAlt,
        imgPos: seed.imgPos || "",
        seedIndex: index,
        favorited: true, rating: seed.rating,
        collections: seed.collections.slice(),
        favoritedAt: seedTimestamp(index)
      };
    });

    var raw = null;
    try { raw = window.localStorage.getItem(STORAGE_KEY); } catch (e) { raw = null; }
    if (!raw) return;
    var data = null;
    try { data = JSON.parse(raw); } catch (e) { return; }
    if (!data || typeof data !== "object") return;

    if (typeof data.viewMode === "string" && (data.viewMode === "grid" || data.viewMode === "list")) {
      viewMode = data.viewMode;
    }

    if (Array.isArray(data.collections)) {
      data.collections.forEach(function (entry) {
        if (!entry || typeof entry !== "object") return;
        var id = sanitizeCollectionId(entry.id);
        var name = String(entry.name || "").trim().slice(0, 40);
        if (!id || !name) return;
        if (collectionById(id)) return;
        for (var i = 0; i < collections.length; i++) {
          if (collections[i].name.toLowerCase() === name.toLowerCase()) return;
        }
        collections.push({ id: id, name: name });
      });
    }

    var byId = {};
    items.forEach(function (item) { byId[item.id] = item; });

    if (Array.isArray(data.items)) {
      data.items.forEach(function (entry) {
        if (!entry || typeof entry !== "object") return;
        var item = byId[String(entry.id || "")];
        if (!item) return;
        if (typeof entry.favorited === "boolean") item.favorited = entry.favorited;
        item.rating = clampRating(entry.rating, item.rating);
        if (Array.isArray(entry.collections)) {
          var assigned = [];
          entry.collections.forEach(function (cid) {
            var clean = sanitizeCollectionId(cid);
            if (clean && collectionById(clean) && assigned.indexOf(clean) === -1) {
              assigned.push(clean);
            }
          });
          item.collections = assigned;
        }
        if (isFinite(Number(entry.favoritedAt)) && Number(entry.favoritedAt) > 0) {
          item.favoritedAt = Number(entry.favoritedAt);
        } else if (!item.favorited) {
          item.favoritedAt = null;
        }
      });
    }
  }

  function saveState() {
    try {
      var payload = {
        version: VERSION,
        viewMode: viewMode,
        collections: collections.map(function (c) { return { id: c.id, name: c.name }; }),
        items: items.map(function (item) {
          return {
            id: item.id,
            favorited: item.favorited,
            rating: item.rating,
            collections: item.collections.slice(),
            favoritedAt: item.favoritedAt
          };
        })
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) { /* storage unavailable (private mode) — app keeps working in-memory */ }
  }

  function itemById(id) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function favoriteItems() {
    return items.filter(function (item) { return item.favorited; });
  }

  function byRecentlyAdded(a, b) {
    var av = a.favoritedAt || 0;
    var bv = b.favoritedAt || 0;
    if (bv !== av) return bv - av;
    return a.seedIndex - b.seedIndex;
  }

  function getFilteredItems() {
    var list = favoriteItems();
    if (activeType !== "all") {
      list = list.filter(function (item) { return item.type === activeType; });
    }
    if (activeCollection !== "all") {
      list = list.filter(function (item) { return item.collections.indexOf(activeCollection) !== -1; });
    }
    if (searchText) {
      list = list.filter(function (item) {
        return item.title.toLowerCase().indexOf(searchText) !== -1 ||
          item.creator.toLowerCase().indexOf(searchText) !== -1;
      });
    }
    list = list.slice();
    if (sortMode === "rating") {
      list.sort(function (a, b) {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return byRecentlyAdded(a, b);
      });
    } else if (sortMode === "az") {
      list.sort(function (a, b) { return a.title.localeCompare(b.title); });
    } else {
      list.sort(byRecentlyAdded);
    }
    return list;
  }

  /* ---------- Elements ---------- */
  var favSubEl = $("fav-sub");
  var searchInputEl = $("search-input");
  var viewGridBtn = $("view-grid-btn");
  var viewListBtn = $("view-list-btn");
  var spotTrackEl = $("spot-track");
  var spotDotsEl = $("spot-dots");
  var spotPrevBtn = $("spot-prev-btn");
  var spotNextBtn = $("spot-next-btn");
  var resultsEl = $("results");
  var emptyStateEl = $("empty-state");
  var emptyTitleEl = $("empty-title");
  var emptyTextEl = $("empty-text");
  var resultCountEl = $("result-count");
  var collectionPillsEl = $("collection-pills");
  var sortSelectEl = $("sort-select");

  var sheetBackdropEl = $("sheet-backdrop");
  var detailSheetEl = $("detail-sheet");
  var sheetImgEl = $("sheet-img");
  var sheetBadgeEl = $("sheet-badge");
  var sheetMetaEl = $("sheet-meta");
  var sheetTitleEl = $("sheet-title");
  var sheetCreatorEl = $("sheet-creator");
  var sheetDurationEl = $("sheet-duration");
  var sheetSynopsisEl = $("sheet-synopsis");
  var sheetStarsEl = $("sheet-stars");
  var sheetRatingTextEl = $("sheet-rating-text");
  var sheetCollectionsEl = $("sheet-collections");
  var sheetFavoriteBtn = $("sheet-favorite-btn");
  var sheetCloseBtn = $("sheet-close-btn");

  var collectionBackdropEl = $("collection-backdrop");
  var collectionFormEl = $("collection-form");
  var collectionNameEl = $("collection-name");
  var collectionErrorEl = $("collection-error");
  var collectionCancelBtn = $("collection-cancel-btn");
  var newCollectionBtn = $("new-collection-btn");

  var toastEl = $("toast");
  var toastMessageEl = $("toast-message");
  var toastActionBtn = $("toast-action-btn");

  /* ---------- Counts & tabs ---------- */
  function renderCounts() {
    var favs = favoriteItems();
    var counts = { all: favs.length, book: 0, podcast: 0, film: 0 };
    favs.forEach(function (item) { counts[item.type] = (counts[item.type] || 0) + 1; });
    document.querySelectorAll("[data-count]").forEach(function (node) {
      var key = node.getAttribute("data-count");
      node.textContent = String(counts[key] || 0);
    });
    favSubEl.textContent = counts.all + (counts.all === 1 ? " favorite" : " favorites") + " · saved on this device";
  }

  function renderTypeTabs() {
    document.querySelectorAll(".type-tab").forEach(function (btn) {
      var isActive = btn.getAttribute("data-type") === activeType;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function renderCollectionPills() {
    collectionPillsEl.replaceChildren();
    var allBtn = el("button", "collection-pill" + (activeCollection === "all" ? " is-active" : ""), "All Collections");
    allBtn.type = "button";
    allBtn.setAttribute("aria-pressed", activeCollection === "all" ? "true" : "false");
    allBtn.addEventListener("click", function () {
      activeCollection = "all";
      renderCollectionPills();
      renderResults();
    });
    collectionPillsEl.appendChild(allBtn);

    collections.forEach(function (collection) {
      var isActive = activeCollection === collection.id;
      var btn = el("button", "collection-pill" + (isActive ? " is-active" : ""), collection.name);
      btn.type = "button";
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.addEventListener("click", function () {
        activeCollection = collection.id;
        renderCollectionPills();
        renderResults();
      });
      collectionPillsEl.appendChild(btn);
    });
  }

  /* ---------- Star rating widget ---------- */
  function paintStars(container, item, displayValue, isPreview) {
    var buttons = container.children;
    for (var i = 0; i < buttons.length; i++) {
      var value = i + 1;
      buttons[i].classList.toggle("is-on", !isPreview && value <= displayValue);
      buttons[i].classList.toggle("is-preview", isPreview && value <= displayValue);
      if (!isPreview) {
        buttons[i].setAttribute("aria-checked", item.rating === value ? "true" : "false");
      }
    }
  }

  function buildStarsInto(container, item, ariaLabel) {
    container.classList.add("star-rating");
    container.setAttribute("role", "radiogroup");
    if (ariaLabel) container.setAttribute("aria-label", ariaLabel);
    container.setAttribute("data-stars-for", item.id);

    for (var value = 1; value <= 5; value++) {
      (function (v) {
        var btn = el("button", "star-btn");
        btn.type = "button";
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", item.rating === v ? "true" : "false");
        btn.setAttribute("aria-label", v + (v === 1 ? " star" : " stars"));
        btn.appendChild(makeIcon("star"));
        btn.addEventListener("click", function () {
          setRating(item, item.rating === v ? 0 : v);
        });
        btn.addEventListener("mouseenter", function () { paintStars(container, item, v, true); });
        btn.addEventListener("focus", function () { paintStars(container, item, v, true); });
        btn.addEventListener("blur", function () { paintStars(container, item, item.rating, false); });
        container.appendChild(btn);
      })(value);
    }

    container.addEventListener("mouseleave", function () {
      paintStars(container, item, item.rating, false);
    });
    container.addEventListener("focusout", function (event) {
      if (!container.contains(event.relatedTarget)) {
        paintStars(container, item, item.rating, false);
      }
    });

    paintStars(container, item, item.rating, false);
    return container;
  }

  function makeStars(item) {
    var container = el("div", "");
    container.setAttribute("role", "radiogroup");
    return buildStarsInto(container, item, "Your rating for " + item.title);
  }

  function updateSheetRatingText(item) {
    sheetRatingTextEl.textContent = item.rating > 0
      ? item.rating + " of 5"
      : "Not rated yet";
  }

  function setRating(item, value) {
    item.rating = clampRating(value, 0);
    saveState();
    document.querySelectorAll(".star-rating").forEach(function (container) {
      if (container.getAttribute("data-stars-for") === item.id) {
        paintStars(container, item, item.rating, false);
      }
    });
    if (openItemId === item.id) updateSheetRatingText(item);
    if (sortMode !== "rating") return;
    /* Re-sort the grid live so the card moves immediately. Filter/search/tab
       state lives outside the DOM and is untouched; window scroll stays put
       because the grid height does not change. Restore focus to the same
       star in the rebuilt card unless the detail sheet is open for this
       item (then focus must stay inside the sheet). */
    renderResults();
    if (openItemId !== item.id) {
      var card = resultsEl.querySelector('[data-id="' + item.id + '"]');
      if (card) {
        var stars = card.querySelectorAll(".star-btn");
        var focusIndex = item.rating > 0 ? item.rating - 1 : 0;
        if (stars[focusIndex]) stars[focusIndex].focus({ preventScroll: true });
      }
    }
  }

  /* ---------- Shared card pieces ---------- */
  function makeTypeBadge(item) {
    var meta = TYPE_META[item.type];
    var badge = el("span", "type-badge type-" + item.type);
    badge.appendChild(makeIcon(meta.icon));
    badge.appendChild(el("span", "", meta.label));
    return badge;
  }

  function makeCoverImage(item) {
    var img = document.createElement("img");
    img.src = "./images/" + item.image;
    img.alt = item.imgAlt;
    img.loading = "lazy";
    img.decoding = "async";
    if (item.imgPos) img.style.objectPosition = item.imgPos;
    return img;
  }

  function makeFavButton(item) {
    var btn = el("button", "fav-btn is-fav");
    btn.type = "button";
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("aria-label", "Remove " + item.title + " from favorites");
    btn.appendChild(makeIcon("heart"));
    btn.addEventListener("click", function (event) {
      event.stopPropagation();
      btn.classList.remove("is-popping");
      void btn.offsetWidth;
      btn.classList.add("is-popping");
      unfavoriteItem(item.id);
    });
    return btn;
  }

  function makeCollectionChip(item) {
    if (item.collections.length === 0) {
      var empty = el("span", "collection-chip is-empty", "No collection");
      return empty;
    }
    var first = collectionById(item.collections[0]);
    var label = first ? first.name : "Collection";
    if (item.collections.length > 1) label += " +" + (item.collections.length - 1) + " more";
    var chip = el("span", "collection-chip");
    chip.appendChild(makeIcon("bookmark"));
    chip.appendChild(el("span", "", label));
    return chip;
  }

  function buildMediaCard(item) {
    var card = el("article", "media-card");
    card.setAttribute("data-id", item.id);

    var cover = el("div", "media-cover");
    var openBtn = el("button", "media-open-btn");
    openBtn.type = "button";
    openBtn.setAttribute("aria-label", "View details for " + item.title);
    openBtn.appendChild(makeCoverImage(item));
    openBtn.addEventListener("click", function () { openDetail(item.id, openBtn); });
    cover.appendChild(openBtn);
    cover.appendChild(makeTypeBadge(item));
    cover.appendChild(makeFavButton(item));
    card.appendChild(cover);

    var body = el("div", "media-body");
    var titleBtn = el("button", "card-title-btn", item.title);
    titleBtn.type = "button";
    titleBtn.setAttribute("aria-label", "View details for " + item.title);
    titleBtn.addEventListener("click", function () { openDetail(item.id, titleBtn); });
    body.appendChild(titleBtn);
    body.appendChild(el("p", "card-creator", item.creator));
    body.appendChild(el("p", "card-meta tabular-nums", item.year + " · " + item.duration));
    body.appendChild(makeStars(item));
    card.appendChild(body);

    var chipRow = el("div", "card-chip-row");
    chipRow.appendChild(makeCollectionChip(item));
    card.appendChild(chipRow);

    return card;
  }

  function buildSpotCard(item) {
    var meta = TYPE_META[item.type];
    var card = el("article", "spot-card");
    card.setAttribute("data-id", item.id);

    var cover = el("div", "spot-cover");
    var openBtn = el("button", "spot-open-btn");
    openBtn.type = "button";
    openBtn.setAttribute("aria-label", "View details for " + item.title);
    openBtn.appendChild(makeCoverImage(item));
    openBtn.addEventListener("click", function () { openDetail(item.id, openBtn); });
    cover.appendChild(openBtn);
    cover.appendChild(makeTypeBadge(item));
    cover.appendChild(makeFavButton(item));
    card.appendChild(cover);

    var body = el("div", "spot-body");
    var typeLine = el("div", "spot-type-line spot-type-" + item.type);
    typeLine.appendChild(makeIcon(meta.icon));
    typeLine.appendChild(el("span", "", meta.label));
    body.appendChild(typeLine);

    var titleBtn = el("button", "spot-title-btn", item.title);
    titleBtn.type = "button";
    titleBtn.setAttribute("aria-label", "View details for " + item.title);
    titleBtn.addEventListener("click", function () { openDetail(item.id, titleBtn); });
    body.appendChild(titleBtn);
    body.appendChild(el("p", "spot-creator", item.creator));
    card.appendChild(body);

    return card;
  }

  /* ---------- Spotlight carousel ---------- */
  function spotStep() {
    var track = spotTrackEl;
    var first = track.firstElementChild;
    if (first && first.classList.contains("spot-card")) {
      return first.offsetWidth + 16;
    }
    return Math.max(240, track.clientWidth * 0.8);
  }

  function currentSpotIndex(count) {
    if (count <= 0) return 0;
    var index = Math.round(spotTrackEl.scrollLeft / spotStep());
    if (index < 0) return 0;
    if (index > count - 1) return count - 1;
    return index;
  }

  function updateSpotNav() {
    var count = spotTrackEl.querySelectorAll(".spot-card").length;
    var index = currentSpotIndex(count);
    spotDotsEl.querySelectorAll(".spot-dot-btn").forEach(function (dot, i) {
      dot.classList.toggle("is-active", i === index);
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    spotPrevBtn.disabled = count === 0 || index <= 0;
    spotNextBtn.disabled = count === 0 || index >= count - 1;
  }

  function scrollSpotTo(index) {
    var behavior = prefersReducedMotion.matches ? "auto" : "smooth";
    spotTrackEl.scrollTo({ left: index * spotStep(), behavior: behavior });
  }

  function renderSpotlight() {
    var recent = favoriteItems().slice().sort(byRecentlyAdded);
    spotTrackEl.replaceChildren();
    spotDotsEl.replaceChildren();

    if (recent.length === 0) {
      spotTrackEl.appendChild(el("p", "section-sub", "No favorites yet. Tap a heart on anything you love to save it here."));
      updateSpotNav();
      return;
    }

    recent.forEach(function (item, index) {
      spotTrackEl.appendChild(buildSpotCard(item));

      var dotBtn = el("button", "spot-dot-btn");
      dotBtn.type = "button";
      dotBtn.setAttribute("aria-label", "Go to " + item.title + " in the spotlight");
      var dot = el("span", "dot");
      dotBtn.appendChild(dot);
      if (index === 0) dotBtn.classList.add("is-active");
      dotBtn.addEventListener("click", function () { scrollSpotTo(index); });
      spotDotsEl.appendChild(dotBtn);
    });

    updateSpotNav();
  }

  /* ---------- Results grid ---------- */
  function renderResults() {
    var list = getFilteredItems();
    var totalFavs = favoriteItems().length;

    resultsEl.replaceChildren();
    list.forEach(function (item) { resultsEl.appendChild(buildMediaCard(item)); });

    resultCountEl.textContent = "Showing " + list.length + " of " + totalFavs +
      (totalFavs === 1 ? " favorite" : " favorites");

    if (list.length === 0) {
      emptyStateEl.hidden = false;
      if (totalFavs === 0) {
        emptyTitleEl.textContent = "No favorites yet";
        emptyTextEl.textContent = "Tap the heart on any book, podcast or film to save it here for later.";
      } else if (activeCollection !== "all" && collectionById(activeCollection)) {
        emptyTitleEl.textContent = "Nothing in " + collectionById(activeCollection).name + " yet";
        emptyTextEl.textContent = "Open any favorite's details and add it to this collection, or clear your filters to see everything.";
      } else {
        emptyTitleEl.textContent = "No favorites match";
        emptyTextEl.textContent = "Try a different search, or clear your filters to see everything you have saved.";
      }
    } else {
      emptyStateEl.hidden = true;
    }

    renderCounts();
  }

  /* ---------- View mode ---------- */
  function renderViewToggle() {
    var isGrid = viewMode === "grid";
    viewGridBtn.classList.toggle("is-active", isGrid);
    viewListBtn.classList.toggle("is-active", !isGrid);
    viewGridBtn.setAttribute("aria-pressed", isGrid ? "true" : "false");
    viewListBtn.setAttribute("aria-pressed", isGrid ? "false" : "true");
    resultsEl.classList.toggle("is-list", !isGrid);
  }

  function setViewMode(mode) {
    viewMode = mode;
    saveState();
    renderViewToggle();
  }

  /* ---------- Toast ---------- */
  function hideToast() {
    toastEl.hidden = true;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    toastActionFn = null;
  }

  function showToast(message, actionLabel, actionFn) {
    toastMessageEl.textContent = message;
    if (actionLabel && actionFn) {
      toastActionBtn.hidden = false;
      toastActionBtn.textContent = actionLabel;
      toastActionFn = actionFn;
    } else {
      toastActionBtn.hidden = true;
      toastActionFn = null;
    }
    toastEl.hidden = false;
    toastEl.style.animation = "none";
    void toastEl.offsetWidth;
    toastEl.style.animation = "";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  }

  toastActionBtn.addEventListener("click", function () {
    var fn = toastActionFn;
    hideToast();
    if (fn) fn();
  });

  /* ---------- Unfavorite (with Undo) ---------- */
  function unfavoriteItem(id) {
    var item = itemById(id);
    if (!item || !item.favorited || pendingRemovals[id]) return;
    pendingRemovals[id] = true;

    var previousFavoritedAt = item.favoritedAt;
    var cards = document.querySelectorAll(".media-card, .spot-card");
    cards.forEach(function (card) {
      if (card.getAttribute("data-id") === id) card.classList.add("is-leaving");
    });

    var delay = prefersReducedMotion.matches ? 0 : 260;
    setTimeout(function () {
      delete pendingRemovals[id];
      item.favorited = false;
      item.favoritedAt = null;
      saveState();
      renderCounts();
      renderSpotlight();
      renderResults();
      showToast("Removed from Favorites", "Undo", function () {
        item.favorited = true;
        item.favoritedAt = previousFavoritedAt || Date.now();
        saveState();
        renderCounts();
        renderSpotlight();
        renderResults();
      });
    }, delay);
  }

  /* ---------- Detail sheet ---------- */
  function renderSheetCollections(item, focusId) {
    sheetCollectionsEl.replaceChildren();
    collections.forEach(function (collection) {
      var assigned = item.collections.indexOf(collection.id) !== -1;
      var btn = el("button", "sheet-collection-pill" + (assigned ? " is-assigned" : ""));
      btn.type = "button";
      btn.setAttribute("data-collection-id", collection.id);
      btn.setAttribute("aria-pressed", assigned ? "true" : "false");
      btn.setAttribute("aria-label", (assigned ? "Remove from " : "Add to ") + collection.name);
      if (assigned) btn.appendChild(makeIcon("check"));
      btn.appendChild(el("span", "", collection.name));
      btn.addEventListener("click", function () {
        var idx = item.collections.indexOf(collection.id);
        if (idx === -1) item.collections.push(collection.id);
        else item.collections.splice(idx, 1);
        saveState();
        renderSheetCollections(item, collection.id);
        renderResults();
      });
      sheetCollectionsEl.appendChild(btn);
    });
    if (focusId) {
      var target = sheetCollectionsEl.querySelector('[data-collection-id="' + focusId + '"]');
      if (target) target.focus();
    }
  }

  function openDetail(id, opener) {
    var item = itemById(id);
    if (!item) return;
    openItemId = id;
    lastOpener = opener || null;

    sheetImgEl.src = "./images/" + item.image;
    sheetImgEl.alt = item.imgAlt;
    sheetImgEl.style.objectPosition = item.imgPos || "";

    sheetBadgeEl.className = "type-badge sheet-type-badge type-" + item.type;
    sheetBadgeEl.replaceChildren();
    sheetBadgeEl.appendChild(makeIcon(TYPE_META[item.type].icon));
    sheetBadgeEl.appendChild(el("span", "", TYPE_META[item.type].label));

    sheetMetaEl.textContent = TYPE_META[item.type].label + " · " + item.year;
    sheetTitleEl.textContent = item.title;
    sheetCreatorEl.textContent = item.creatorLabel + " " + item.creator;
    sheetDurationEl.textContent = item.duration;
    sheetSynopsisEl.textContent = item.synopsis;

    var freshStars = el("div", "");
    freshStars.id = "sheet-stars";
    freshStars.setAttribute("role", "radiogroup");
    freshStars.setAttribute("aria-labelledby", "sheet-rating-label");
    buildStarsInto(freshStars, item, null);
    sheetStarsEl.replaceWith(freshStars);
    sheetStarsEl = freshStars;
    updateSheetRatingText(item);

    renderSheetCollections(item, null);

    sheetFavoriteBtn.replaceChildren();
    sheetFavoriteBtn.appendChild(makeIcon("heart"));
    sheetFavoriteBtn.appendChild(el("span", "", "Favorited — tap to remove"));
    sheetFavoriteBtn.setAttribute("aria-pressed", "true");
    sheetFavoriteBtn.setAttribute("aria-label", "Remove " + item.title + " from favorites");

    sheetBackdropEl.hidden = false;
    document.body.classList.add("is-locked");
    activeDialog = detailSheetEl;
    sheetCloseBtn.focus();
  }

  function closeDetail() {
    if (sheetBackdropEl.hidden) return;
    sheetBackdropEl.hidden = true;
    document.body.classList.remove("is-locked");
    openItemId = null;
    activeDialog = null;
    if (lastOpener && lastOpener.isConnected) lastOpener.focus();
    lastOpener = null;
  }

  sheetCloseBtn.addEventListener("click", closeDetail);
  sheetBackdropEl.addEventListener("click", function (event) {
    if (event.target === sheetBackdropEl) closeDetail();
  });
  sheetFavoriteBtn.addEventListener("click", function () {
    var id = openItemId;
    if (!id) return;
    closeDetail();
    unfavoriteItem(id);
  });

  /* ---------- New collection modal ---------- */
  function openCollectionModal() {
    lastOpener = newCollectionBtn;
    collectionNameEl.value = "";
    collectionErrorEl.hidden = true;
    collectionErrorEl.textContent = "";
    collectionBackdropEl.hidden = false;
    document.body.classList.add("is-locked");
    activeDialog = collectionFormEl;
    collectionNameEl.focus();
  }

  function closeCollectionModal() {
    if (collectionBackdropEl.hidden) return;
    collectionBackdropEl.hidden = true;
    document.body.classList.remove("is-locked");
    activeDialog = null;
    if (lastOpener && lastOpener.isConnected) lastOpener.focus();
    lastOpener = null;
  }

  function showCollectionError(message) {
    collectionErrorEl.textContent = message;
    collectionErrorEl.hidden = false;
  }

  collectionCancelBtn.addEventListener("click", closeCollectionModal);
  collectionBackdropEl.addEventListener("click", function (event) {
    if (event.target === collectionBackdropEl) closeCollectionModal();
  });
  newCollectionBtn.addEventListener("click", openCollectionModal);

  collectionFormEl.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = collectionNameEl.value.trim().slice(0, 40);
    if (!name) {
      showCollectionError("Please enter a collection name.");
      collectionNameEl.focus();
      return;
    }
    for (var i = 0; i < collections.length; i++) {
      if (collections[i].name.toLowerCase() === name.toLowerCase()) {
        showCollectionError("A collection named \u201C" + name + "\u201D already exists. Try another name.");
        collectionNameEl.focus();
        return;
      }
    }
    var baseId = sanitizeCollectionId(name) || "collection";
    var id = baseId;
    var suffix = 2;
    while (collectionById(id)) {
      id = baseId + "-" + suffix;
      suffix++;
    }
    collections.push({ id: id, name: name });
    saveState();
    renderCollectionPills();
    closeCollectionModal();
    showToast("Collection \u201C" + name + "\u201D created", null, null);
  });

  /* ---------- Global keys: Esc + focus trap ---------- */
  function focusableIn(container) {
    var nodes = container.querySelectorAll(
      'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'
    );
    var visible = [];
    nodes.forEach(function (node) {
      if (node.getClientRects().length > 0) visible.push(node);
    });
    return visible;
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!collectionBackdropEl.hidden) closeCollectionModal();
      else if (!sheetBackdropEl.hidden) closeDetail();
      return;
    }
    if (event.key === "Tab" && activeDialog) {
      var focusables = focusableIn(activeDialog);
      if (focusables.length === 0) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Header & filter events ---------- */
  searchInputEl.addEventListener("input", function () {
    searchText = searchInputEl.value.trim().toLowerCase();
    renderResults();
  });

  viewGridBtn.addEventListener("click", function () { setViewMode("grid"); });
  viewListBtn.addEventListener("click", function () { setViewMode("list"); });

  document.querySelectorAll(".type-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeType = btn.getAttribute("data-type") || "all";
      renderTypeTabs();
      renderResults();
    });
  });

  sortSelectEl.addEventListener("change", function () {
    sortMode = sortSelectEl.value;
    renderResults();
  });

  $("clear-filters-btn").addEventListener("click", function () {
    searchInputEl.value = "";
    searchText = "";
    activeType = "all";
    activeCollection = "all";
    renderTypeTabs();
    renderCollectionPills();
    renderResults();
    searchInputEl.focus();
  });

  /* ---------- Spotlight events ---------- */
  var spotScrollRaf = null;
  spotTrackEl.addEventListener("scroll", function () {
    if (spotScrollRaf) return;
    spotScrollRaf = window.requestAnimationFrame(function () {
      spotScrollRaf = null;
      updateSpotNav();
    });
  }, { passive: true });

  spotPrevBtn.addEventListener("click", function () {
    var count = spotTrackEl.querySelectorAll(".spot-card").length;
    scrollSpotTo(Math.max(0, currentSpotIndex(count) - 1));
  });
  spotNextBtn.addEventListener("click", function () {
    var count = spotTrackEl.querySelectorAll(".spot-card").length;
    scrollSpotTo(Math.min(count - 1, currentSpotIndex(count) + 1));
  });

  /* ---------- Init ---------- */
  loadState();
  renderViewToggle();
  renderTypeTabs();
  renderCollectionPills();
  renderSpotlight();
  renderResults();
  saveState();
})();
