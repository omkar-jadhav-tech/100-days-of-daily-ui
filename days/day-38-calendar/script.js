(() => {
  "use strict";

  const STORAGE_KEY = "dailyui_day38_calendar_v2";
  const MONTHS_FULL = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const MONTHS_SHORT = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  const WEEKDAYS_FULL = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
  ];

  const CATEGORIES = {
    work: { id: "work", label: "Work", color: "#0071E3", soft: "rgba(0, 113, 227, 0.12)" },
    personal: { id: "personal", label: "Personal", color: "#10B981", soft: "rgba(16, 185, 129, 0.13)" },
    design: { id: "design", label: "Design", color: "#5E5CE6", soft: "rgba(94, 92, 230, 0.12)" },
    deadline: { id: "deadline", label: "Deadline", color: "#F43F5E", soft: "rgba(244, 63, 94, 0.12)" }
  };

  // --- LOCAL-TIMEZONE DATE HELPERS (ZERO UTC SHIFT) ---
  function formatLocalDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseLocalDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function addDaysLocal(date, delta) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
  }

  function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
  }

  function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  function formatTimeRange(start, end) {
    return `${start} – ${end}`;
  }

  function formatDuration(start, end) {
    const diff = Math.max(15, timeToMinutes(end) - timeToMinutes(start));
    const hrs = Math.floor(diff / 60);
    const mins = diff % 60;
    if (hrs && mins) return `${hrs}h ${mins}m`;
    if (hrs) return `${hrs}h`;
    return `${mins}m`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function createSeedEvents(baseToday) {
    const k = (offset) => formatLocalDateKey(addDaysLocal(baseToday, offset));
    return [
      {
        id: "evt-1",
        title: "Product Architecture Sync",
        date: k(0),
        startTime: "09:30",
        endTime: "10:30",
        category: "work",
        location: "FaceTime Video · Studio A",
        reminder: true,
        completed: false
      },
      {
        id: "evt-2",
        title: "Design System Crit & Tokens",
        date: k(0),
        startTime: "13:00",
        endTime: "14:15",
        category: "design",
        location: "Figma Live · Design Pod",
        reminder: true,
        completed: false
      },
      {
        id: "evt-3",
        title: "Evening Reformer Pilates",
        date: k(0),
        startTime: "17:30",
        endTime: "18:30",
        category: "personal",
        location: "Movement Lab, 4th Floor",
        reminder: false,
        completed: false
      },
      {
        id: "evt-4",
        title: "Q1 Prototype Freeze",
        date: k(1),
        startTime: "11:00",
        endTime: "12:00",
        category: "deadline",
        location: "Release Board",
        reminder: true,
        completed: false
      },
      {
        id: "evt-5",
        title: "Weekly Stakeholder Review",
        date: k(1),
        startTime: "15:00",
        endTime: "16:00",
        category: "work",
        location: "Boardroom East",
        reminder: true,
        completed: false
      },
      {
        id: "evt-6",
        title: "Motion Curve Polish",
        date: k(2),
        startTime: "10:00",
        endTime: "11:30",
        category: "design",
        location: "Prototyping Desk",
        reminder: false,
        completed: false
      },
      {
        id: "evt-7",
        title: "Coffee with Ananya",
        date: k(2),
        startTime: "16:30",
        endTime: "17:30",
        category: "personal",
        location: "Blue Tokai Roasters",
        reminder: true,
        completed: false
      },
      {
        id: "evt-8",
        title: "Accessibility Audit Sign-off",
        date: k(4),
        startTime: "14:00",
        endTime: "15:00",
        category: "deadline",
        location: "QA Checklist",
        reminder: true,
        completed: false
      },
      {
        id: "evt-9",
        title: "Sprint Kickoff Planning",
        date: k(-1),
        startTime: "10:00",
        endTime: "11:00",
        category: "work",
        location: "Main Hub",
        reminder: false,
        completed: true
      }
    ];
  }

  function loadEvents(baseToday) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Fallback to seed events when storage is unavailable
    }
    const seeded = createSeedEvents(baseToday);
    saveEvents(seeded);
    return seeded;
  }

  function saveEvents(events) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  // --- APPLICATION STATE ---
  const now = new Date();
  const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = formatLocalDateKey(todayLocal);

  const state = {
    viewYear: todayLocal.getFullYear(),
    viewMonth: todayLocal.getMonth(),
    popoverYear: todayLocal.getFullYear(),
    selectedDateKey: todayKey,
    viewMode: "list",
    activeCategories: new Set(Object.keys(CATEGORIES)),
    modalCategory: "work",
    events: loadEvents(todayLocal)
  };

  // --- DOM REFERENCES ---
  const els = {
    monthYearTrigger: document.getElementById("monthYearTrigger"),
    monthYearLabel: document.getElementById("monthYearLabel"),
    monthYearPopover: document.getElementById("monthYearPopover"),
    popoverPrevYear: document.getElementById("popoverPrevYear"),
    popoverNextYear: document.getElementById("popoverNextYear"),
    popoverYearInput: document.getElementById("popoverYearInput"),
    popoverMonthGrid: document.getElementById("popoverMonthGrid"),
    todayBtn: document.getElementById("todayBtn"),
    prevMonthBtn: document.getElementById("prevMonthBtn"),
    nextMonthBtn: document.getElementById("nextMonthBtn"),
    mobileNewEventBtn: document.getElementById("mobileNewEventBtn"),
    newEventBtn: document.getElementById("newEventBtn"),
    calendarGrid: document.getElementById("calendarGrid"),
    mobileFilterPills: document.getElementById("mobileFilterPills"),
    calendarToggleList: document.getElementById("calendarToggleList"),
    resetCalendarsBtn: document.getElementById("resetCalendarsBtn"),
    nextUpWhen: document.getElementById("nextUpWhen"),
    nextUpBody: document.getElementById("nextUpBody"),
    selectedDateTitle: document.getElementById("selectedDateTitle"),
    todayStatusBadge: document.getElementById("todayStatusBadge"),
    selectedDateSummary: document.getElementById("selectedDateSummary"),
    activeCategorySummary: document.getElementById("activeCategorySummary"),
    viewSwitcher: document.getElementById("viewSwitcher"),
    listTabBtn: document.getElementById("listTabBtn"),
    dayTabBtn: document.getElementById("dayTabBtn"),
    listView: document.getElementById("listView"),
    dayView: document.getElementById("dayView"),
    eventModalBackdrop: document.getElementById("eventModalBackdrop"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    cancelModalBtn: document.getElementById("cancelModalBtn"),
    eventForm: document.getElementById("eventForm"),
    eventTitleInput: document.getElementById("eventTitleInput"),
    eventDateInput: document.getElementById("eventDateInput"),
    eventStartInput: document.getElementById("eventStartInput"),
    eventEndInput: document.getElementById("eventEndInput"),
    eventLocationInput: document.getElementById("eventLocationInput"),
    eventReminderInput: document.getElementById("eventReminderInput"),
    modalCategoryPills: document.getElementById("modalCategoryPills"),
    titleError: document.getElementById("titleError"),
    timeError: document.getElementById("timeError"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  function getFilteredEvents() {
    return state.events.filter((evt) => state.activeCategories.has(evt.category));
  }

  function getEventsForDate(dateKey, includeAllCategories = false) {
    const source = includeAllCategories ? state.events : getFilteredEvents();
    return source
      .filter((evt) => evt.date === dateKey)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }

  // --- MONTH / YEAR POPOVER PICKER ---
  function openPopover() {
    state.popoverYear = state.viewYear;
    renderPopover();
    els.monthYearPopover.hidden = false;
    els.monthYearTrigger.setAttribute("aria-expanded", "true");
  }

  function closePopover() {
    els.monthYearPopover.hidden = true;
    els.monthYearTrigger.setAttribute("aria-expanded", "false");
  }

  function renderPopover() {
    els.popoverYearInput.value = String(state.popoverYear);
    els.popoverMonthGrid.innerHTML = MONTHS_SHORT.map((name, idx) => {
      const isCurrent = state.popoverYear === state.viewYear && idx === state.viewMonth;
      return `<button type="button" class="popover-month-btn ${isCurrent ? "is-active" : ""}" data-month="${idx}">${name}</button>`;
    }).join("");
  }

  // --- RENDER MONTHLY CALENDAR GRID ---
  function renderCalendarGrid() {
    els.monthYearLabel.textContent = `${MONTHS_FULL[state.viewMonth]} ${state.viewYear}`;

    const firstWeekday = new Date(state.viewYear, state.viewMonth, 1).getDay();
    const totalDays = daysInMonth(state.viewYear, state.viewMonth);
    const prevMonthYear = state.viewMonth === 0 ? state.viewYear - 1 : state.viewYear;
    const prevMonthIdx = state.viewMonth === 0 ? 11 : state.viewMonth - 1;
    const prevMonthDays = daysInMonth(prevMonthYear, prevMonthIdx);

    const nextMonthYear = state.viewMonth === 11 ? state.viewYear + 1 : state.viewYear;
    const nextMonthIdx = state.viewMonth === 11 ? 0 : state.viewMonth + 1;

    // Group visible category dots per dateKey
    const dotsByDate = new Map();
    for (const evt of getFilteredEvents()) {
      if (!dotsByDate.has(evt.date)) dotsByDate.set(evt.date, []);
      const arr = dotsByDate.get(evt.date);
      if (arr.length < 3 && !arr.includes(evt.category)) {
        arr.push(evt.category);
      }
    }

    const totalCells = firstWeekday + totalDays > 35 ? 42 : 35;
    const cells = [];

    for (let i = 0; i < totalCells; i++) {
      let cellDate;
      let isOutside = false;

      if (i < firstWeekday) {
        const dayNum = prevMonthDays - firstWeekday + i + 1;
        cellDate = new Date(prevMonthYear, prevMonthIdx, dayNum);
        isOutside = true;
      } else if (i >= firstWeekday + totalDays) {
        const dayNum = i - (firstWeekday + totalDays) + 1;
        cellDate = new Date(nextMonthYear, nextMonthIdx, dayNum);
        isOutside = true;
      } else {
        const dayNum = i - firstWeekday + 1;
        cellDate = new Date(state.viewYear, state.viewMonth, dayNum);
      }

      const key = formatLocalDateKey(cellDate);
      const isToday = key === todayKey;
      const isSelected = key === state.selectedDateKey;
      const cats = dotsByDate.get(key) || [];

      const classes = [
        "day-cell",
        isOutside ? "is-outside" : "",
        isToday ? "is-today" : "",
        isSelected ? "is-selected" : ""
      ].filter(Boolean).join(" ");

      const dotsHtml = cats
        .map((cat) => `<span class="day-dot" style="background:${CATEGORIES[cat].color}"></span>`)
        .join("");

      const fullLabel = `${WEEKDAYS_FULL[cellDate.getDay()]}, ${MONTHS_FULL[cellDate.getMonth()]} ${cellDate.getDate()}, ${cellDate.getFullYear()}${cats.length ? `, ${cats.length} category indicators` : ""}`;

      cells.push(`
        <button
          type="button"
          class="${classes}"
          data-date="${key}"
          role="gridcell"
          aria-label="${fullLabel}"
          aria-selected="${isSelected ? "true" : "false"}"
        >
          <span class="day-num">${cellDate.getDate()}</span>
          <span class="day-dots" aria-hidden="true">${dotsHtml}</span>
        </button>
      `);
    }

    els.calendarGrid.innerHTML = cells.join("");
  }

  // --- RENDER CATEGORY FILTERS (MOBILE PILLS + DESKTOP ALIGNED ROWS) ---
  function renderCategoryFilters() {
    const counts = { work: 0, personal: 0, design: 0, deadline: 0 };
    for (const evt of state.events) {
      if (counts[evt.category] !== undefined) counts[evt.category] += 1;
    }

    const allActive = state.activeCategories.size === Object.keys(CATEGORIES).length;

    // Mobile filter pills
    const pills = [
      `<button type="button" class="filter-pill ${allActive ? "is-active" : ""}" data-filter="all">All</button>`
    ];
    for (const cat of Object.values(CATEGORIES)) {
      const isolated = !allActive && state.activeCategories.size === 1 && state.activeCategories.has(cat.id);
      pills.push(`
        <button type="button" class="filter-pill ${isolated ? "is-active" : ""}" data-filter="${cat.id}">
          <span class="pill-dot" style="background:${cat.color}"></span>
          <span>${cat.label}</span>
        </button>
      `);
    }
    els.mobileFilterPills.innerHTML = pills.join("");

    // Desktop neatly left-aligned custom toggle rows
    els.calendarToggleList.innerHTML = Object.values(CATEGORIES).map((cat) => {
      const checked = state.activeCategories.has(cat.id);
      return `
        <button
          type="button"
          class="calendar-toggle-row ${checked ? "is-checked" : "is-muted"}"
          data-category="${cat.id}"
          aria-pressed="${checked ? "true" : "false"}"
        >
          <span class="toggle-left">
            <span
              class="custom-check"
              style="color:${cat.color}; background:${checked ? cat.color : "transparent"}; border-color:${cat.color}"
              aria-hidden="true"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span class="toggle-name">${cat.label}</span>
          </span>
          <span class="toggle-count">${counts[cat.id]}</span>
        </button>
      `;
    }).join("");
  }

  // --- RENDER NEXT UP CARD ---
  function renderNextUp() {
    const filtered = getFilteredEvents()
      .filter((evt) => !evt.completed && evt.date >= todayKey)
      .sort((a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    const next = filtered[0];
    if (!next) {
      els.nextUpWhen.textContent = "Clear";
      els.nextUpBody.innerHTML = `<p class="next-up-empty">No upcoming events matching active calendars.</p>`;
      return;
    }

    const cat = CATEGORIES[next.category];
    const d = parseLocalDateKey(next.date);
    els.nextUpWhen.textContent = next.date === todayKey ? "Today" : `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
    els.nextUpBody.innerHTML = `
      <div class="next-up-item">
        <span class="next-up-bar" style="background:${cat.color}"></span>
        <div>
          <p class="next-up-title">${escapeHtml(next.title)}</p>
          <div class="next-up-meta">${next.startTime} – ${next.endTime}${next.location ? ` · ${escapeHtml(next.location)}` : ""}</div>
        </div>
      </div>
    `;
  }

  // --- RENDER AGENDA HEADER & LIST / DAY VIEWS ---
  function renderAgendaHeader(dayEvents) {
    const d = parseLocalDateKey(state.selectedDateKey);
    els.selectedDateTitle.textContent = `${WEEKDAYS_FULL[d.getDay()]}, ${MONTHS_FULL[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    els.todayStatusBadge.hidden = state.selectedDateKey !== todayKey;

    const count = dayEvents.length;
    els.selectedDateSummary.textContent = `${count} ${count === 1 ? "event" : "events"} scheduled`;

    const totalCats = Object.keys(CATEGORIES).length;
    if (state.activeCategories.size === totalCats) {
      els.activeCategorySummary.textContent = "All calendars";
    } else if (state.activeCategories.size === 0) {
      els.activeCategorySummary.textContent = "No calendars selected";
    } else {
      els.activeCategorySummary.textContent = Array.from(state.activeCategories)
        .map((id) => CATEGORIES[id].label)
        .join(", ");
    }
  }

  function renderListView(dayEvents) {
    if (!dayEvents.length) {
      els.listView.innerHTML = `
        <div class="empty-agenda">
          <div class="empty-icon-wrap" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <h3>Nothing on the calendar</h3>
          <p>Your schedule is open for this day. Add an event or adjust calendar filters to view more items.</p>
          <button type="button" id="emptyAddBtn" class="primary-cta-btn">Add Event</button>
        </div>
      `;
      return;
    }

    const cardsHtml = dayEvents.map((evt) => {
      const cat = CATEGORIES[evt.category];
      const dur = formatDuration(evt.startTime, evt.endTime);
      return `
        <article class="event-card ${evt.completed ? "is-completed" : ""}" data-id="${evt.id}">
          <span class="event-accent-bar" style="background:${cat.color}" aria-hidden="true"></span>
          <div class="event-card-main">
            <div class="event-top-meta">
              <span class="event-time">${formatTimeRange(evt.startTime, evt.endTime)}</span>
              <span class="duration-badge">${dur}</span>
              <span class="cat-badge" style="color:${cat.color}; background:${cat.soft}">${cat.label}</span>
            </div>
            <h3 class="event-title">${escapeHtml(evt.title)}</h3>
            <div class="event-bottom-meta">
              ${evt.location ? `
                <span class="meta-chip">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>${escapeHtml(evt.location)}</span>
                </span>
              ` : ""}
              ${evt.reminder ? `
                <span class="meta-chip">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                  </svg>
                  <span>15m alert</span>
                </span>
              ` : ""}
            </div>
          </div>
          <div class="event-actions">
            <button
              type="button"
              class="card-action-btn complete-btn ${evt.completed ? "is-done" : ""}"
              data-action="toggle"
              data-id="${evt.id}"
              aria-label="${evt.completed ? "Mark incomplete" : "Mark complete"}"
              title="${evt.completed ? "Mark incomplete" : "Mark complete"}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
            <button
              type="button"
              class="card-action-btn delete-btn"
              data-action="delete"
              data-id="${evt.id}"
              aria-label="Delete event"
              title="Delete event"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          </div>
        </article>
      `;
    }).join("");

    const totalMinutes = dayEvents.reduce((sum, evt) => {
      return sum + Math.max(15, timeToMinutes(evt.endTime) - timeToMinutes(evt.startTime));
    }, 0);
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const totalLabel = hrs && mins ? `${hrs}h ${mins}m` : hrs ? `${hrs}h` : `${mins}m`;
    const completedCount = dayEvents.filter((e) => e.completed).length;
    const usedCats = Array.from(new Set(dayEvents.map((e) => e.category)));
    const catSummaryHtml = usedCats.map((id) => {
      const cat = CATEGORIES[id];
      return `<span class="summary-cat-item"><span class="summary-cat-dot" style="background:${cat.color}"></span>${cat.label}</span>`;
    }).join("");

    els.listView.innerHTML = `
      ${cardsHtml}
      <div class="agenda-summary-strip">
        <div class="summary-metrics">
          <span>${totalLabel} scheduled</span>
          <span aria-hidden="true">·</span>
          <span>${completedCount} of ${dayEvents.length} completed</span>
        </div>
        <div class="summary-cat-dots">${catSummaryHtml}</div>
      </div>
    `;
  }

  function renderDayTimeline(dayEvents) {
    const startHour = 7;
    const endHour = 21; // inclusive last label 21:00 -> 15 hour rows (07:00 to 22:00)
    const hourHeight = 52;
    const minMinute = startHour * 60;
    const maxMinute = (endHour + 1) * 60;

    const hourLabels = [];
    const slotLines = [];
    for (let h = startHour; h <= endHour; h++) {
      const label = `${String(h).padStart(2, "0")}:00`;
      hourLabels.push(`<div class="timeline-hour-label">${label}</div>`);
      slotLines.push(`<div class="timeline-slot-line"></div>`);
    }

    // Simple overlap column assignment
    const blocks = dayEvents.map((evt) => {
      const s = Math.max(minMinute, timeToMinutes(evt.startTime));
      const e = Math.min(maxMinute, Math.max(s + 30, timeToMinutes(evt.endTime)));
      return { evt, s, e, col: 0, totalCols: 1 };
    });

    for (let i = 0; i < blocks.length; i++) {
      const overlapping = [blocks[i]];
      for (let j = 0; j < blocks.length; j++) {
        if (i !== j && blocks[j].s < blocks[i].e && blocks[j].e > blocks[i].s) {
          overlapping.push(blocks[j]);
        }
      }
      overlapping.sort((a, b) => a.s - b.s || a.evt.id.localeCompare(b.evt.id));
      blocks[i].col = overlapping.indexOf(blocks[i]);
      blocks[i].totalCols = overlapping.length;
    }

    const blocksHtml = blocks.map(({ evt, s, e, col, totalCols }) => {
      const top = ((s - minMinute) / 60) * hourHeight;
      const height = Math.max(32, ((e - s) / 60) * hourHeight - 3);
      const widthPct = 100 / totalCols;
      const leftPct = col * widthPct;
      const cat = CATEGORIES[evt.category];
      return `
        <div
          class="timeline-event-block"
          style="top:${top}px; height:${height}px; left:calc(${leftPct}% + 6px); width:calc(${widthPct}% - 12px); color:${cat.color}; background:${cat.soft};"
        >
          <span class="timeline-block-title">${escapeHtml(evt.title)}</span>
          <span class="timeline-block-time">${evt.startTime} – ${evt.endTime}${evt.location ? ` · ${escapeHtml(evt.location)}` : ""}</span>
        </div>
      `;
    }).join("");

    let nowLineHtml = "";
    if (state.selectedDateKey === todayKey) {
      const currentNow = new Date();
      const nowMinutes = currentNow.getHours() * 60 + currentNow.getMinutes();
      const clamped = Math.max(minMinute + 15, Math.min(maxMinute - 15, nowMinutes));
      const nowTop = ((clamped - minMinute) / 60) * hourHeight;
      nowLineHtml = `
        <div class="now-indicator" style="top:${nowTop}px" aria-hidden="true">
          <span class="now-dot"></span>
          <span class="now-line"></span>
        </div>
      `;
    }

    els.dayView.innerHTML = `
      <div class="timeline-wrap">
        <div class="timeline-hours">${hourLabels.join("")}</div>
        <div class="timeline-canvas">
          ${slotLines.join("")}
          ${blocksHtml}
          ${nowLineHtml}
        </div>
      </div>
    `;
  }

  function renderAgenda() {
    const dayEvents = getEventsForDate(state.selectedDateKey);
    renderAgendaHeader(dayEvents);
    renderListView(dayEvents);
    renderDayTimeline(dayEvents);

    const isDay = state.viewMode === "day";
    els.viewSwitcher.classList.toggle("is-day", isDay);
    els.listTabBtn.classList.toggle("is-active", !isDay);
    els.dayTabBtn.classList.toggle("is-active", isDay);
    els.listTabBtn.setAttribute("aria-selected", String(!isDay));
    els.dayTabBtn.setAttribute("aria-selected", String(isDay));
    els.listView.hidden = isDay;
    els.dayView.hidden = !isDay;
  }

  function renderModalCategoryPills() {
    els.modalCategoryPills.innerHTML = Object.values(CATEGORIES).map((cat) => {
      const selected = state.modalCategory === cat.id;
      return `
        <button
          type="button"
          class="cat-choice-btn ${selected ? "is-selected" : ""}"
          data-modal-cat="${cat.id}"
          role="radio"
          aria-checked="${selected ? "true" : "false"}"
        >
          <span class="cat-choice-dot" style="background:${cat.color}"></span>
          <span>${cat.label}</span>
        </button>
      `;
    }).join("");
  }

  function renderAll() {
    renderCalendarGrid();
    renderCategoryFilters();
    renderNextUp();
    renderAgenda();
  }

  // --- MODAL CONTROLS ---
  function openNewEventModal() {
    els.titleError.hidden = true;
    els.timeError.hidden = true;
    els.eventForm.reset();
    els.eventDateInput.value = state.selectedDateKey;
    els.eventStartInput.value = "10:00";
    els.eventEndInput.value = "11:00";
    els.eventReminderInput.checked = true;
    state.modalCategory = "work";
    renderModalCategoryPills();
    els.eventModalBackdrop.hidden = false;
    setTimeout(() => els.eventTitleInput.focus(), 20);
  }

  function closeNewEventModal() {
    els.eventModalBackdrop.hidden = true;
  }

  // --- EVENT LISTENERS ---
  els.monthYearTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    if (els.monthYearPopover.hidden) {
      openPopover();
    } else {
      closePopover();
    }
  });

  els.popoverPrevYear.addEventListener("click", () => {
    state.popoverYear = Math.max(1970, state.popoverYear - 1);
    renderPopover();
  });

  els.popoverNextYear.addEventListener("click", () => {
    state.popoverYear = Math.min(2099, state.popoverYear + 1);
    renderPopover();
  });

  els.popoverYearInput.addEventListener("input", () => {
    const val = parseInt(els.popoverYearInput.value, 10);
    if (!Number.isNaN(val) && val >= 1970 && val <= 2099) {
      state.popoverYear = val;
      Array.from(els.popoverMonthGrid.children).forEach((btn, idx) => {
        btn.classList.toggle("is-active", state.popoverYear === state.viewYear && idx === state.viewMonth);
      });
    }
  });

  els.popoverYearInput.addEventListener("change", () => {
    const val = parseInt(els.popoverYearInput.value, 10);
    if (!Number.isNaN(val)) {
      state.popoverYear = Math.max(1970, Math.min(2099, val));
      els.popoverYearInput.value = String(state.popoverYear);
      Array.from(els.popoverMonthGrid.children).forEach((btn, idx) => {
        btn.classList.toggle("is-active", state.popoverYear === state.viewYear && idx === state.viewMonth);
      });
    }
  });

  els.popoverMonthGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-month]");
    if (!btn) return;
    const val = parseInt(els.popoverYearInput.value, 10);
    if (!Number.isNaN(val)) {
      state.popoverYear = Math.max(1970, Math.min(2099, val));
    }
    state.viewYear = state.popoverYear;
    state.viewMonth = parseInt(btn.dataset.month, 10);
    // Keep selected date inside newly selected month cleanly
    const currentDay = parseLocalDateKey(state.selectedDateKey).getDate();
    const clampedDay = Math.min(currentDay, daysInMonth(state.viewYear, state.viewMonth));
    state.selectedDateKey = formatLocalDateKey(new Date(state.viewYear, state.viewMonth, clampedDay));
    closePopover();
    renderAll();
  });

  els.prevMonthBtn.addEventListener("click", () => {
    if (state.viewMonth === 0) {
      state.viewMonth = 11;
      state.viewYear = Math.max(1970, state.viewYear - 1);
    } else {
      state.viewMonth -= 1;
    }
    renderCalendarGrid();
  });

  els.nextMonthBtn.addEventListener("click", () => {
    if (state.viewMonth === 11) {
      state.viewMonth = 0;
      state.viewYear = Math.min(2099, state.viewYear + 1);
    } else {
      state.viewMonth += 1;
    }
    renderCalendarGrid();
  });

  els.todayBtn.addEventListener("click", () => {
    const freshNow = new Date();
    state.viewYear = freshNow.getFullYear();
    state.viewMonth = freshNow.getMonth();
    state.selectedDateKey = formatLocalDateKey(freshNow);
    closePopover();
    renderAll();
  });

  els.calendarGrid.addEventListener("click", (e) => {
    const cell = e.target.closest("[data-date]");
    if (!cell) return;
    const key = cell.dataset.date;
    const d = parseLocalDateKey(key);
    state.selectedDateKey = key;
    state.viewYear = d.getFullYear();
    state.viewMonth = d.getMonth();
    renderAll();
  });

  els.mobileFilterPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    const filter = btn.dataset.filter;
    if (filter === "all") {
      state.activeCategories = new Set(Object.keys(CATEGORIES));
    } else if (state.activeCategories.size === 1 && state.activeCategories.has(filter)) {
      state.activeCategories = new Set(Object.keys(CATEGORIES));
    } else {
      state.activeCategories = new Set([filter]);
    }
    renderAll();
  });

  els.calendarToggleList.addEventListener("click", (e) => {
    const row = e.target.closest("[data-category]");
    if (!row) return;
    const cat = row.dataset.category;
    if (state.activeCategories.has(cat)) {
      state.activeCategories.delete(cat);
    } else {
      state.activeCategories.add(cat);
    }
    renderAll();
  });

  els.resetCalendarsBtn.addEventListener("click", () => {
    state.activeCategories = new Set(Object.keys(CATEGORIES));
    renderAll();
  });

  els.listTabBtn.addEventListener("click", () => {
    state.viewMode = "list";
    renderAgenda();
  });

  els.dayTabBtn.addEventListener("click", () => {
    state.viewMode = "day";
    renderAgenda();
  });

  els.listView.addEventListener("click", (e) => {
    const emptyBtn = e.target.closest("#emptyAddBtn");
    if (emptyBtn) {
      openNewEventModal();
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const id = actionBtn.dataset.id;
    const action = actionBtn.dataset.action;

    if (action === "toggle") {
      state.events = state.events.map((evt) =>
        evt.id === id ? { ...evt, completed: !evt.completed } : evt
      );
      saveEvents(state.events);
      renderAll();
    } else if (action === "delete") {
      state.events = state.events.filter((evt) => evt.id !== id);
      saveEvents(state.events);
      renderAll();
      showToast("Event removed");
    }
  });

  els.newEventBtn.addEventListener("click", openNewEventModal);
  els.mobileNewEventBtn.addEventListener("click", openNewEventModal);
  els.closeModalBtn.addEventListener("click", closeNewEventModal);
  els.cancelModalBtn.addEventListener("click", closeNewEventModal);

  els.eventModalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.eventModalBackdrop) closeNewEventModal();
  });

  els.modalCategoryPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modal-cat]");
    if (!btn) return;
    state.modalCategory = btn.dataset.modalCat;
    renderModalCategoryPills();
  });

  els.eventForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = els.eventTitleInput.value.trim();
    const date = els.eventDateInput.value || state.selectedDateKey;
    const startTime = els.eventStartInput.value || "10:00";
    const endTime = els.eventEndInput.value || "11:00";
    const location = els.eventLocationInput.value.trim();
    const reminder = els.eventReminderInput.checked;

    let valid = true;
    if (!title) {
      els.titleError.hidden = false;
      valid = false;
    } else {
      els.titleError.hidden = true;
    }

    if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      els.timeError.hidden = false;
      valid = false;
    } else {
      els.timeError.hidden = true;
    }

    if (!valid) return;

    const newEvent = {
      id: `evt-${Date.now()}`,
      title,
      date,
      startTime,
      endTime,
      category: state.modalCategory,
      location,
      reminder,
      completed: false
    };

    state.events.push(newEvent);
    saveEvents(state.events);

    const targetDate = parseLocalDateKey(date);
    state.selectedDateKey = date;
    state.viewYear = targetDate.getFullYear();
    state.viewMonth = targetDate.getMonth();
    state.activeCategories.add(state.modalCategory);

    closeNewEventModal();
    renderAll();
    showToast(`Added "${title}"`);
  });

  document.addEventListener("click", (e) => {
    if (!els.monthYearPopover.hidden && !e.target.closest(".picker-anchor")) {
      closePopover();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.eventModalBackdrop.hidden) closeNewEventModal();
      if (!els.monthYearPopover.hidden) closePopover();
    }
  });

  renderAll();
})();
