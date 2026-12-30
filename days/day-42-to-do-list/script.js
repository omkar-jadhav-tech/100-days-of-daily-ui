(function () {
  "use strict";

  var STORAGE_KEY = "dailyui_day42_todo_v1";
  var VERSION = 1;
  var PROJECTS = ["Frontend", "Client Sprint", "Personal"];
  var PRIORITIES = ["P1", "P2", "P3"];
  var RING_RADIUS = 34;
  var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  /* ---------- Local date helpers (local timezone only) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function dateKeyFromDate(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  function todayKey() { return dateKeyFromDate(new Date()); }
  function offsetKey(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return dateKeyFromDate(d);
  }
  function parseKey(key) {
    var parts = String(key).split("-").map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }
  function isValidKey(key) { return /^\d{4}-\d{2}-\d{2}$/.test(String(key || "")); }
  function daysBetween(aKey, bKey) {
    var ms = parseKey(bKey).getTime() - parseKey(aKey).getTime();
    return Math.round(ms / 86400000);
  }
  function formatMonthDay(key) {
    var d = parseKey(key);
    var opts = { month: "short", day: "numeric" };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = "numeric";
    return d.toLocaleDateString("en-US", opts);
  }
  function formatTodayLong() {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long", month: "long", day: "numeric"
    });
  }

  /* ---------- Inline Lucide-style icons (built via DOM APIs only) ---------- */
  var ICON_PATHS = {
    calendar: [
      ["rect", { x: "3", y: "4", width: "18", height: "18", rx: "2" }],
      ["path", { d: "M16 2v4" }], ["path", { d: "M8 2v4" }], ["path", { d: "M3 10h18" }]
    ],
    calendarCheck: [
      ["rect", { x: "3", y: "4", width: "18", height: "18", rx: "2" }],
      ["path", { d: "M16 2v4" }], ["path", { d: "M8 2v4" }], ["path", { d: "M3 10h18" }],
      ["path", { d: "m9 16 2 2 4-4" }]
    ],
    clock: [
      ["circle", { cx: "12", cy: "12", r: "9" }],
      ["path", { d: "M12 6v6l4 2" }]
    ],
    checkCircle: [
      ["circle", { cx: "12", cy: "12", r: "9" }],
      ["path", { d: "m8.5 12.5 2.5 2.5 4.5-5.5" }]
    ],
    folder: [
      ["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }]
    ],
    check: [["path", { d: "M20 6 9 17l-5-5" }]],
    x: [["path", { d: "M18 6 6 18" }], ["path", { d: "m6 6 12 12" }]],
    chevronDown: [["path", { d: "m6 9 6 6 6-6" }]],
    chevronUp: [["path", { d: "m18 15-6-6-6 6" }]],
    arrowUp: [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]],
    arrowDown: [["path", { d: "m19 12-7 7-7-7" }], ["path", { d: "M12 5v14" }]],
    trash: [
      ["path", { d: "M3 6h18" }],
      ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
      ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }],
      ["path", { d: "M10 11v6" }], ["path", { d: "M14 11v6" }]
    ],
    listChecks: [
      ["path", { d: "m3 17 2 2 4-4" }], ["path", { d: "m3 7 2 2 4-4" }],
      ["path", { d: "M13 6h8" }], ["path", { d: "M13 12h8" }], ["path", { d: "M13 18h8" }]
    ]
  };

  function icon(name, size) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size || 20));
    svg.setAttribute("height", String(size || 20));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    (ICON_PATHS[name] || []).forEach(function (spec) {
      var el = document.createElementNS("http://www.w3.org/2000/svg", spec[0]);
      Object.keys(spec[1]).forEach(function (k) { el.setAttribute(k, spec[1][k]); });
      svg.appendChild(el);
    });
    return svg;
  }

  /* ---------- IDs ---------- */
  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  }

  /* ---------- Seed (first run only, anchored to local today) ---------- */
  function seedTasks() {
    function t(title, project, priority, offset, completed, subs) {
      return {
        id: makeId(), title: title, project: project, priority: priority,
        due: offsetKey(offset), completed: !!completed,
        subtasks: (subs || []).map(function (s) {
          return { id: makeId(), text: s[0], done: !!s[1] };
        })
      };
    }
    return [
      t("Fix navigation overflow on mobile", "Frontend", "P1", -1, false, [
        ["Reproduce the overflow on small screens", true],
        ["Tighten the sidebar breakpoints", true],
        ["Verify 44px touch targets", false]
      ]),
      t("Send revised homepage mockups", "Client Sprint", "P1", 0, false, [
        ["Export the final frames", true],
        ["Write the handover notes", false],
        ["Book the review call", false]
      ]),
      t("Polish the empty-state illustrations", "Frontend", "P2", 0, false, []),
      t("Book a dentist appointment", "Personal", "P2", 1, false, [
        ["Call the clinic and confirm a slot", false]
      ]),
      t("Plan the weekend hike route", "Personal", "P3", 2, false, [
        ["Check the weather forecast", false],
        ["Pack layers and water", false],
        ["Share the route with Sam", false]
      ]),
      t("Review brand assets with the client", "Client Sprint", "P2", 0, true, [
        ["Walk through the logo suite", true],
        ["Confirm print colour profiles", true]
      ]),
      t("Renew gym membership", "Personal", "P3", -1, true, [])
    ];
  }

  /* ---------- Defensive persistence ---------- */
  function sanitizeTask(raw) {
    if (!raw || typeof raw !== "object") return null;
    var subs = [];
    if (Array.isArray(raw.subtasks)) {
      raw.subtasks.forEach(function (s) {
        if (s && typeof s.text === "string" && s.text.trim()) {
          subs.push({ id: typeof s.id === "string" && s.id ? s.id : makeId(), text: s.text, done: !!s.done });
        }
      });
    }
    return {
      id: typeof raw.id === "string" && raw.id ? raw.id : makeId(),
      title: typeof raw.title === "string" && raw.title.trim() ? raw.title : "Untitled task",
      project: PROJECTS.indexOf(raw.project) >= 0 ? raw.project : "Frontend",
      priority: PRIORITIES.indexOf(raw.priority) >= 0 ? raw.priority : "P2",
      due: isValidKey(raw.due) ? raw.due : todayKey(),
      completed: !!raw.completed,
      subtasks: subs
    };
  }

  function loadTasks() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || data.version !== VERSION || !Array.isArray(data.tasks)) return null;
      var tasks = data.tasks.map(sanitizeTask).filter(Boolean);
      return tasks.length ? tasks : [];
    } catch (err) {
      return null;
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, tasks: tasks }));
    } catch (err) { /* storage unavailable: keep in-memory state */ }
  }

  /* ---------- State ---------- */
  var tasks = loadTasks();
  if (tasks === null) {
    tasks = seedTasks();
    saveTasks();
  }

  var state = { view: "today", priority: "all", search: "" };
  var expanded = new Set();
  var firstWithSubs = tasks.filter(function (t) { return t.subtasks.length; })[0];
  if (firstWithSubs) expanded.add(firstWithSubs.id);

  var pulseId = null;
  var toastTimer = null;
  var toastUndoFn = null;

  /* ---------- DOM refs ---------- */
  var els = {
    sidebarViews: document.getElementById("sidebar-views"),
    sidebarProjects: document.getElementById("sidebar-projects"),
    mobilePills: document.getElementById("mobile-pills"),
    priorityPills: document.getElementById("priority-pills"),
    taskList: document.getElementById("task-list"),
    emptyState: document.getElementById("empty-state"),
    emptyTitle: document.getElementById("empty-title"),
    emptyText: document.getElementById("empty-text"),
    viewHeading: document.getElementById("view-heading"),
    focusSub: document.getElementById("focus-sub"),
    focusDate: document.getElementById("focus-date"),
    ringValue: document.getElementById("ring-value"),
    ringCount: document.getElementById("ring-count"),
    ringWrap: document.getElementById("ring-wrap"),
    search: document.getElementById("search-input"),
    resultsCount: document.getElementById("results-count"),
    dialog: document.getElementById("composer"),
    form: document.getElementById("composer-form"),
    titleInput: document.getElementById("task-title"),
    projectSelect: document.getElementById("task-project"),
    dueInput: document.getElementById("task-due"),
    titleError: document.getElementById("title-error"),
    segmented: document.getElementById("priority-segmented"),
    subtaskInputs: document.getElementById("subtask-inputs"),
    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toast-message"),
    toastUndo: document.getElementById("toast-undo"),
    toastClose: document.getElementById("toast-close")
  };

  var composerPriority = "P2";

  /* ---------- Helpers ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function matchesSearch(task) {
    if (!state.search) return true;
    var hay = (task.title + " " + task.project + " " +
      task.subtasks.map(function (s) { return s.text; }).join(" ")).toLowerCase();
    return hay.indexOf(state.search) >= 0;
  }
  function matchesPriority(task) {
    return state.priority === "all" || task.priority === state.priority;
  }

  function getFiltered() {
    var today = todayKey();
    return tasks.filter(function (task) {
      var ok;
      if (state.view === "today") ok = !task.completed && task.due <= today;
      else if (state.view === "upcoming") ok = !task.completed && task.due > today;
      else if (state.view === "completed") ok = task.completed;
      else if (state.view.indexOf("project:") === 0) ok = task.project === state.view.slice(8);
      else ok = true;
      return ok && matchesPriority(task) && matchesSearch(task);
    });
  }

  function viewCounts() {
    var today = todayKey();
    return {
      today: tasks.filter(function (t) { return !t.completed && t.due <= today; }).length,
      upcoming: tasks.filter(function (t) { return !t.completed && t.due > today; }).length,
      completed: tasks.filter(function (t) { return t.completed; }).length,
      project: PROJECTS.map(function (p) {
        return tasks.filter(function (t) { return t.project === p && !t.completed; }).length;
      })
    };
  }

  function dueLabel(task) {
    var diff = daysBetween(todayKey(), task.due);
    if (diff < 0) return task.completed ? formatMonthDay(task.due) : "Overdue · " + formatMonthDay(task.due);
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    return formatMonthDay(task.due);
  }

  /* ---------- Toast ---------- */
  function showToast(message, undoFn) {
    clearTimeout(toastTimer);
    els.toastMessage.textContent = message;
    toastUndoFn = undoFn || null;
    els.toastUndo.hidden = !undoFn;
    els.toast.hidden = false;
    toastTimer = setTimeout(hideToast, 5000);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    els.toast.hidden = true;
    toastUndoFn = null;
  }
  els.toastUndo.addEventListener("click", function () {
    var fn = toastUndoFn;
    hideToast();
    if (fn) fn();
  });
  els.toastClose.addEventListener("click", hideToast);

  /* ---------- Rendering: navigation ---------- */
  var VIEW_DEFS = [
    { id: "today", label: "Today", icon: "calendarCheck" },
    { id: "upcoming", label: "Upcoming", icon: "clock" },
    { id: "completed", label: "Completed", icon: "checkCircle" }
  ];

  function buildNavItem(id, label, iconName, count, dotProject) {
    var btn = el("button", "nav-item" + (state.view === id ? " active" : ""));
    btn.type = "button";
    btn.dataset.view = id;
    if (state.view === id) btn.setAttribute("aria-current", "page");
    if (dotProject) {
      var dot = el("span", "project-dot");
      dot.dataset.project = dotProject;
      dot.setAttribute("aria-hidden", "true");
      btn.appendChild(dot);
    } else {
      btn.appendChild(icon(iconName, 20));
    }
    var labelEl = el("span", "nav-label", label);
    btn.appendChild(labelEl);
    var countEl = el("span", "nav-count tabular-nums", String(count));
    btn.appendChild(countEl);
    btn.addEventListener("click", function () {
      state.view = id;
      render();
    });
    return btn;
  }

  function buildPill(id, label, priority) {
    var btn = el("button", "pill");
    btn.type = "button";
    if (priority) {
      btn.dataset.priority = priority;
      if (priority !== "all") {
        var dot = el("span", "pill-dot");
        dot.setAttribute("aria-hidden", "true");
        btn.appendChild(dot);
      }
      btn.appendChild(el("span", null, label));
      var active = state.priority === priority;
      if (active) btn.classList.add("active");
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.addEventListener("click", function () {
        state.priority = priority;
        render();
      });
    } else {
      btn.dataset.view = id;
      btn.appendChild(el("span", null, label));
      var activeView = state.view === id;
      if (activeView) btn.classList.add("active");
      btn.setAttribute("aria-pressed", activeView ? "true" : "false");
      btn.addEventListener("click", function () {
        state.view = id;
        render();
      });
    }
    return btn;
  }

  function renderNav() {
    var counts = viewCounts();
    while (els.sidebarViews.firstChild) els.sidebarViews.removeChild(els.sidebarViews.firstChild);
    while (els.sidebarProjects.firstChild) els.sidebarProjects.removeChild(els.sidebarProjects.firstChild);
    while (els.mobilePills.firstChild) els.mobilePills.removeChild(els.mobilePills.firstChild);
    while (els.priorityPills.firstChild) els.priorityPills.removeChild(els.priorityPills.firstChild);

    VIEW_DEFS.forEach(function (v) {
      var c = v.id === "today" ? counts.today : v.id === "upcoming" ? counts.upcoming : counts.completed;
      els.sidebarViews.appendChild(buildNavItem(v.id, v.label, v.icon, c, null));
      els.mobilePills.appendChild(buildPill(v.id, v.label, null));
    });
    PROJECTS.forEach(function (p, i) {
      els.sidebarProjects.appendChild(buildNavItem("project:" + p, p, "folder", counts.project[i], p));
      els.mobilePills.appendChild(buildPill("project:" + p, p, null));
    });

    els.priorityPills.appendChild(buildPill(null, "All", "all"));
    PRIORITIES.forEach(function (p) {
      els.priorityPills.appendChild(buildPill(null, p, p));
    });
  }

  /* ---------- Rendering: header / ring ---------- */
  function renderHeader() {
    var heading, sub;
    if (state.view === "today") { heading = "Today"; sub = "Due today or overdue — your current focus."; }
    else if (state.view === "upcoming") { heading = "Upcoming"; sub = "Everything still ahead of you, in good time."; }
    else if (state.view === "completed") { heading = "Completed"; sub = "A quiet record of work finished."; }
    else {
      heading = state.view.slice(8);
      sub = "All tasks in " + heading + ", ready when you are.";
    }
    els.viewHeading.textContent = heading;
    els.focusSub.textContent = sub;
    els.focusDate.textContent = formatTodayLong();

    var today = todayKey();
    var pool = tasks.filter(function (t) {
      return t.due <= today && matchesPriority(t) && matchesSearch(t);
    });
    var done = pool.filter(function (t) { return t.completed; }).length;
    var total = pool.length;
    var ratio = total ? done / total : 0;
    els.ringValue.style.strokeDasharray = RING_CIRCUMFERENCE.toFixed(2);
    els.ringValue.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
    els.ringCount.textContent = done + "/" + total;
    els.ringWrap.setAttribute("aria-label",
      total ? done + " of " + total + " tasks due today or earlier are complete" : "No tasks due today or earlier");
  }

  /* ---------- Rendering: task cards ---------- */
  function buildTaskCard(task, visibleTasks) {
    var idx = visibleTasks.indexOf(task);
    var li = el("li", "task-card" + (task.completed ? " is-completed" : ""));

    var row = el("div", "task-row");

    var checkBtn = el("button", "check-btn" + (task.id === pulseId ? " pulse" : ""));
    checkBtn.type = "button";
    checkBtn.dataset.id = task.id;
    checkBtn.setAttribute("role", "checkbox");
    checkBtn.setAttribute("aria-checked", task.completed ? "true" : "false");
    checkBtn.setAttribute("aria-label",
      (task.completed ? "Mark as not complete: " : "Mark as complete: ") + task.title);
    var circle = el("span", "check-circle");
    circle.appendChild(icon("check", 16));
    checkBtn.appendChild(circle);
    checkBtn.addEventListener("click", function () { toggleComplete(task.id); });
    row.appendChild(checkBtn);

    var main = el("div", "task-main");
    main.appendChild(el("p", "task-title", task.title));

    var meta = el("div", "task-meta");
    var chip = el("span", "project-chip");
    var dot = el("span", "project-dot");
    dot.dataset.project = task.project;
    dot.setAttribute("aria-hidden", "true");
    chip.appendChild(dot);
    chip.appendChild(el("span", null, task.project));
    meta.appendChild(chip);

    var badge = el("span", "priority-badge", task.priority);
    badge.dataset.priority = task.priority;
    meta.appendChild(badge);

    var diff = daysBetween(todayKey(), task.due);
    var dueClass = "due-label tabular-nums";
    if (!task.completed && diff === 0) dueClass += " is-today";
    if (!task.completed && diff < 0) dueClass += " is-overdue";
    var due = el("span", dueClass);
    due.appendChild(icon("calendar", 14));
    due.appendChild(el("span", null, dueLabel(task)));
    meta.appendChild(due);

    if (task.subtasks.length) {
      var doneCount = task.subtasks.filter(function (s) { return s.done; }).length;
      var isOpen = expanded.has(task.id);
      var toggle = el("button", "subtask-toggle");
      toggle.type = "button";
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      toggle.setAttribute("aria-label",
        (isOpen ? "Hide" : "Show") + " subtasks for " + task.title);
      toggle.appendChild(icon("listChecks", 14));
      toggle.appendChild(el("span", "tabular-nums", doneCount + "/" + task.subtasks.length));
      var chev = el("span", "chevron");
      chev.appendChild(icon("chevronDown", 16));
      toggle.appendChild(chev);
      toggle.addEventListener("click", function () {
        if (expanded.has(task.id)) expanded.delete(task.id); else expanded.add(task.id);
        render();
      });
      meta.appendChild(toggle);
    }
    main.appendChild(meta);
    row.appendChild(main);

    var actions = el("div", "task-actions");

    var upBtn = el("button", "icon-btn");
    upBtn.type = "button";
    upBtn.appendChild(icon("arrowUp", 20));
    upBtn.setAttribute("aria-label", "Move up: " + task.title);
    if (idx <= 0) upBtn.disabled = true;
    upBtn.addEventListener("click", function () { reorder(task.id, -1); });
    actions.appendChild(upBtn);

    var downBtn = el("button", "icon-btn");
    downBtn.type = "button";
    downBtn.appendChild(icon("arrowDown", 20));
    downBtn.setAttribute("aria-label", "Move down: " + task.title);
    if (idx < 0 || idx >= visibleTasks.length - 1) downBtn.disabled = true;
    downBtn.addEventListener("click", function () { reorder(task.id, 1); });
    actions.appendChild(downBtn);

    var delBtn = el("button", "icon-btn delete-btn");
    delBtn.type = "button";
    delBtn.appendChild(icon("trash", 20));
    delBtn.setAttribute("aria-label", "Delete task: " + task.title);
    delBtn.addEventListener("click", function () { deleteTask(task.id); });
    actions.appendChild(delBtn);

    row.appendChild(actions);
    li.appendChild(row);

    if (task.subtasks.length && expanded.has(task.id)) {
      li.appendChild(buildSubtasks(task));
    }
    return li;
  }

  function buildSubtasks(task) {
    var section = el("div", "subtask-section");
    var doneCount = task.subtasks.filter(function (s) { return s.done; }).length;
    var total = task.subtasks.length;

    var progressRow = el("div", "subtask-progress");
    var bar = el("div", "subtask-progress-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(total));
    bar.setAttribute("aria-valuenow", String(doneCount));
    bar.setAttribute("aria-label", "Subtasks completed");
    var fill = el("div", "subtask-progress-fill");
    fill.style.width = (total ? Math.round((doneCount / total) * 100) : 0) + "%";
    bar.appendChild(fill);
    progressRow.appendChild(bar);
    progressRow.appendChild(el("span", "subtask-progress-count tabular-nums", doneCount + "/" + total));
    section.appendChild(progressRow);

    var list = el("ul", "subtask-list");
    task.subtasks.forEach(function (sub) {
      var item = el("li", "subtask-item");
      var btn = el("button", "subtask-check");
      btn.type = "button";
      btn.setAttribute("role", "checkbox");
      btn.setAttribute("aria-checked", sub.done ? "true" : "false");
      btn.setAttribute("aria-label", (sub.done ? "Mark subtask as not complete: " : "Mark subtask as complete: ") + sub.text);
      var box = el("span", "subtask-box");
      box.appendChild(icon("check", 14));
      btn.appendChild(box);
      btn.addEventListener("click", function () { toggleSubtask(task.id, sub.id); });
      item.appendChild(btn);
      item.appendChild(el("span", "subtask-text", sub.text));
      list.appendChild(item);
    });
    section.appendChild(list);
    return section;
  }

  function emptyCopy() {
    var filtering = state.priority !== "all" || state.search;
    if (filtering) return ["No matching tasks", "Try a different search, or clear the priority filter to see everything."];
    if (state.view === "today") return ["All clear for today", "Nothing is due today or overdue. Enjoy the breathing room — or add what's next."];
    if (state.view === "upcoming") return ["Nothing scheduled ahead", "Future tasks will land here as you add them."];
    if (state.view === "completed") return ["Nothing completed yet", "Finished tasks will collect here, out of the way."];
    return ["No tasks in " + state.view.slice(8) + " yet", "Add the first one and give this project a little momentum."];
  }

  function renderTasks() {
    var visible = getFiltered();
    while (els.taskList.firstChild) els.taskList.removeChild(els.taskList.firstChild);

    if (visible.length) {
      els.emptyState.hidden = true;
      visible.forEach(function (task) { els.taskList.appendChild(buildTaskCard(task, visible)); });
    } else {
      els.emptyState.hidden = false;
      var copy = emptyCopy();
      els.emptyTitle.textContent = copy[0];
      els.emptyText.textContent = copy[1];
    }

    els.resultsCount.textContent = visible.length
      ? visible.length + (visible.length === 1 ? " task" : " tasks")
      : "";
  }

  function render() {
    renderNav();
    renderHeader();
    renderTasks();
    pulseId = null;
  }

  /* ---------- Actions ---------- */
  function findTask(id) {
    for (var i = 0; i < tasks.length; i++) if (tasks[i].id === id) return tasks[i];
    return null;
  }

  function toggleComplete(id) {
    var task = findTask(id);
    if (!task) return;
    var prev = task.completed;
    task.completed = !prev;
    saveTasks();
    if (task.completed) pulseId = id;
    render();
    if (task.completed) {
      showToast("Task completed", function () {
        var t = findTask(id);
        if (t) { t.completed = prev; saveTasks(); render(); }
      });
    }
  }

  function toggleSubtask(taskId, subId) {
    var task = findTask(taskId);
    if (!task) return;
    task.subtasks.forEach(function (s) { if (s.id === subId) s.done = !s.done; });
    saveTasks();
    render();
  }

  function deleteTask(id) {
    var index = -1;
    for (var i = 0; i < tasks.length; i++) if (tasks[i].id === id) { index = i; break; }
    if (index < 0) return;
    var removed = tasks.splice(index, 1)[0];
    saveTasks();
    render();
    showToast("Task deleted", function () {
      tasks.splice(Math.min(index, tasks.length), 0, removed);
      saveTasks();
      render();
    });
  }

  function reorder(id, dir) {
    var visible = getFiltered();
    var vIdx = -1;
    visible.forEach(function (t, i) { if (t.id === id) vIdx = i; });
    var targetIdx = vIdx + dir;
    if (vIdx < 0 || targetIdx < 0 || targetIdx >= visible.length) return;
    var aId = visible[vIdx].id, bId = visible[targetIdx].id;
    var aPos = -1, bPos = -1;
    tasks.forEach(function (t, i) {
      if (t.id === aId) aPos = i;
      if (t.id === bId) bPos = i;
    });
    if (aPos < 0 || bPos < 0) return;
    var tmp = tasks[aPos];
    tasks[aPos] = tasks[bPos];
    tasks[bPos] = tmp;
    saveTasks();
    render();
  }

  /* ---------- Composer ---------- */
  function setComposerPriority(p) {
    composerPriority = PRIORITIES.indexOf(p) >= 0 ? p : "P2";
    var btns = els.segmented.querySelectorAll("button");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.priority === composerPriority ? "true" : "false");
    });
  }

  function buildSegmented() {
    PRIORITIES.forEach(function (p) {
      var btn = el("button", "segmented-btn", p);
      btn.type = "button";
      btn.dataset.priority = p;
      btn.setAttribute("aria-pressed", "false");
      var dot = el("span", "seg-dot");
      dot.setAttribute("aria-hidden", "true");
      btn.insertBefore(dot, btn.firstChild);
      btn.addEventListener("click", function () { setComposerPriority(p); });
      els.segmented.appendChild(btn);
    });
  }

  function addSubtaskRow(value) {
    var row = el("div", "subtask-input-row");
    var input = el("input");
    input.type = "text";
    input.placeholder = "Subtask";
    input.value = value || "";
    input.setAttribute("aria-label", "Subtask");
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        var next = addSubtaskRow("");
        var inputs = els.subtaskInputs.querySelectorAll("input");
        if (inputs.length) inputs[inputs.length - 1].focus();
        return next;
      }
    });
    var remove = el("button", "icon-btn");
    remove.type = "button";
    remove.appendChild(icon("x", 18));
    remove.setAttribute("aria-label", "Remove subtask");
    remove.addEventListener("click", function () { row.remove(); });
    row.appendChild(input);
    row.appendChild(remove);
    els.subtaskInputs.appendChild(row);
    return row;
  }

  function openComposer() {
    els.form.reset();
    els.titleInput.removeAttribute("aria-invalid");
    els.titleError.hidden = true;
    els.dueInput.value = todayKey();
    setComposerPriority("P2");
    while (els.subtaskInputs.firstChild) els.subtaskInputs.removeChild(els.subtaskInputs.firstChild);
    addSubtaskRow("");
    if (typeof els.dialog.showModal === "function") {
      if (!els.dialog.open) els.dialog.showModal();
    } else {
      els.dialog.setAttribute("open", "");
    }
    els.titleInput.focus();
  }

  function closeComposer() {
    if (typeof els.dialog.close === "function") {
      if (els.dialog.open) els.dialog.close();
    } else {
      els.dialog.removeAttribute("open");
    }
  }

  document.getElementById("composer-close").addEventListener("click", closeComposer);
  document.getElementById("composer-cancel").addEventListener("click", closeComposer);
  document.getElementById("add-subtask-btn").addEventListener("click", function () {
    addSubtaskRow("");
    var inputs = els.subtaskInputs.querySelectorAll("input");
    if (inputs.length) inputs[inputs.length - 1].focus();
  });
  els.dialog.addEventListener("click", function (e) {
    if (e.target === els.dialog) closeComposer();
  });

  els.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var title = els.titleInput.value.trim();
    if (!title) {
      els.titleInput.setAttribute("aria-invalid", "true");
      els.titleError.hidden = false;
      els.titleInput.focus();
      return;
    }
    var subs = [];
    els.subtaskInputs.querySelectorAll("input").forEach(function (input) {
      var text = input.value.trim();
      if (text) subs.push({ id: makeId(), text: text, done: false });
    });
    var dueVal = isValidKey(els.dueInput.value) ? els.dueInput.value : todayKey();
    var project = PROJECTS.indexOf(els.projectSelect.value) >= 0 ? els.projectSelect.value : "Frontend";
    var task = {
      id: makeId(), title: title, project: project,
      priority: composerPriority, due: dueVal, completed: false, subtasks: subs
    };
    tasks.unshift(task);
    saveTasks();
    closeComposer();
    pulseId = null;
    render();
    showToast("Task added", function () {
      tasks = tasks.filter(function (t) { return t.id !== task.id; });
      saveTasks();
      render();
    });
  });

  /* ---------- Wiring ---------- */
  ["sidebar-add-btn", "main-add-btn", "mobile-add-btn", "empty-add-btn"].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", openComposer);
  });

  els.search.addEventListener("input", function () {
    state.search = els.search.value.trim().toLowerCase();
    render();
  });

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (!els.dialog.open) openComposer();
    }
  });

  /* ---------- Init ---------- */
  buildSegmented();
  render();
})();
