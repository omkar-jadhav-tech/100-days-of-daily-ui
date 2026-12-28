(function () {
  'use strict';

  var LS_KEY = 'dailyui_day31_completed';
  var BASE_STORAGE_MB = 13.5 * 1024;
  var TOTAL_STORAGE_GB = 50;
  var RING_C = 2 * Math.PI * 19; // r=19 in the 46x46 ring viewBox
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var SEED_COMPLETED = [
    { name: 'Brand-Guidelines.pdf', sizeMB: 18.4 },
    { name: 'Hero-Render.png', sizeMB: 6.2 }
  ];

  var BATCH = [
    { name: 'Onboarding-Flow.fig', sizeMB: 96 },
    { name: 'Packaging-Artwork.zip', sizeMB: 142 },
    { name: 'Launch-Teaser.pdf', sizeMB: 24 },
    { name: 'Studio-Render.png', sizeMB: 11 }
  ];

  var vaultPanel = document.getElementById('vaultPanel');
  var mascotWrap = document.getElementById('mascotWrap');
  var mascotStatus = document.getElementById('mascotStatus');
  var dropzone = document.getElementById('dropzone');
  var fileInput = document.getElementById('fileInput');
  var btnSimulate = document.getElementById('btnSimulate');
  var queueList = document.getElementById('queueList');
  var queueEmpty = document.getElementById('queueEmpty');
  var queueCount = document.getElementById('queueCount');
  var queueSummary = document.getElementById('queueSummary');
  var storageText = document.getElementById('storageText');
  var storageFill = document.getElementById('storageFill');
  var storageTrack = document.getElementById('storageTrack');

  var files = [];
  var nextId = 1;
  var burstTimer = null;
  var dragDepth = 0;

  /* ---------- helpers ---------- */

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function formatSize(mb) {
    if (mb < 1) {
      var kb = mb * 1024;
      return (kb < 10 ? kb.toFixed(1) : Math.round(kb)) + ' KB';
    }
    if (mb < 1024) return mb.toFixed(1) + ' MB';
    return (mb / 1024).toFixed(2) + ' GB';
  }

  function extOf(name) {
    var dot = name.lastIndexOf('.');
    return dot > -1 ? name.slice(dot + 1).toLowerCase() : '';
  }

  function chipFor(name) {
    var ext = extOf(name);
    if (ext === 'fig') return { label: 'FIG', cls: 'chip--fig' };
    if (ext === 'pdf') return { label: 'PDF', cls: 'chip--pdf' };
    if (ext === 'zip' || ext === 'rar' || ext === '7z') return { label: ext.toUpperCase(), cls: 'chip--zip' };
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'heic', 'avif'].indexOf(ext) !== -1) {
      return { label: ext.toUpperCase(), cls: 'chip--png' };
    }
    return { label: ext ? ext.toUpperCase().slice(0, 4) : 'FILE', cls: 'chip--other' };
  }

  /* ---------- persistence ---------- */

  function loadPersisted() {
    try {
      var raw = window.localStorage.getItem(LS_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (e) {
        return e && typeof e.name === 'string' && typeof e.size === 'number';
      });
    } catch (err) {
      return [];
    }
  }

  function savePersisted(list) {
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(list));
    } catch (err) { /* storage unavailable — session still works */ }
  }

  function persistCompletion(file) {
    var list = loadPersisted();
    var exists = list.some(function (e) { return e.name === file.name; });
    if (!exists) {
      list.push({ name: file.name, type: chipFor(file.name).label, size: Math.round(file.totalMB * 1048576) });
    }
    savePersisted(list);
  }

  function unpersistCompletion(name) {
    var list = loadPersisted().filter(function (e) { return e.name !== name; });
    savePersisted(list);
  }

  /* ---------- row DOM ---------- */

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function buildRow(file) {
    var chip = chipFor(file.name);

    var row = document.createElement('li');
    row.className = 'file-row';
    row.setAttribute('data-file-id', String(file.id));

    var main = document.createElement('div');
    main.className = 'file-row-main';

    /* progress ring + checkmark */
    var ringWrap = document.createElement('div');
    ringWrap.className = 'ring-wrap';
    ringWrap.setAttribute('aria-hidden', 'true');

    var ringSvg = svgEl('svg', { 'class': 'ring-svg', width: 46, height: 46, viewBox: '0 0 46 46' });
    ringSvg.appendChild(svgEl('circle', { 'class': 'ring-track', cx: 23, cy: 23, r: 19, fill: 'none', 'stroke-width': 4.5 }));
    var fg = svgEl('circle', { 'class': 'ring-fg', cx: 23, cy: 23, r: 19, fill: 'none', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-dasharray': RING_C.toFixed(2), 'stroke-dashoffset': RING_C.toFixed(2) });
    ringSvg.appendChild(fg);
    ringWrap.appendChild(ringSvg);

    var checkSvg = svgEl('svg', { 'class': 'check-svg', width: 46, height: 46, viewBox: '0 0 46 46' });
    checkSvg.style.position = 'absolute';
    checkSvg.style.inset = '0';
    checkSvg.appendChild(svgEl('path', { 'class': 'checkmark', d: 'M15 23.5L21 29.5L31.5 17.5' }));
    ringWrap.appendChild(checkSvg);

    var ringCenter = document.createElement('span');
    ringCenter.className = 'ring-center';
    ringCenter.textContent = '0%';
    ringWrap.appendChild(ringCenter);
    main.appendChild(ringWrap);

    /* meta */
    var meta = document.createElement('div');
    meta.className = 'file-meta';

    var top = document.createElement('div');
    top.className = 'file-top';

    var chipEl = document.createElement('span');
    chipEl.className = 'type-chip ' + chip.cls;
    chipEl.textContent = chip.label;

    var nameEl = document.createElement('span');
    nameEl.className = 'file-name';
    nameEl.textContent = file.name;
    nameEl.title = file.name;

    top.appendChild(chipEl);
    top.appendChild(nameEl);
    meta.appendChild(top);

    var sub = document.createElement('div');
    sub.className = 'file-sub';

    var sizeEl = document.createElement('span');
    sizeEl.className = 'file-size';
    sizeEl.textContent = formatSize(file.totalMB);

    var speedEl = document.createElement('span');
    speedEl.className = 'file-speed';
    speedEl.textContent = '0.0 MB/s';

    var pctEl = document.createElement('span');
    pctEl.className = 'file-percent';
    pctEl.textContent = '0%';

    sub.appendChild(sizeEl);
    sub.appendChild(speedEl);
    sub.appendChild(pctEl);
    meta.appendChild(sub);
    main.appendChild(meta);

    /* actions */
    var actions = document.createElement('div');
    actions.className = 'file-actions';

    var pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.className = 'row-btn row-btn--pause';
    pauseBtn.textContent = 'Pause';
    pauseBtn.setAttribute('aria-label', 'Pause upload of ' + file.name);
    pauseBtn.addEventListener('click', function () { togglePause(file); });

    var cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'row-btn row-btn--cancel';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.setAttribute('aria-label', 'Cancel upload of ' + file.name);
    cancelBtn.addEventListener('click', function () { removeFile(file); });

    actions.appendChild(pauseBtn);
    actions.appendChild(cancelBtn);
    main.appendChild(actions);
    row.appendChild(main);

    /* linear progress */
    var track = document.createElement('div');
    track.className = 'progress-track';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', 'Upload progress of ' + file.name);
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', '0');
    var fill = document.createElement('div');
    fill.className = 'progress-fill';
    track.appendChild(fill);
    row.appendChild(track);

    queueList.appendChild(row);

    file.el = row;
    file.ringFg = fg;
    file.ringCenter = ringCenter;
    file.speedEl = speedEl;
    file.pctEl = pctEl;
    file.fillEl = fill;
    file.trackEl = track;
    file.pauseBtn = pauseBtn;
    file.cancelBtn = cancelBtn;
  }

  function renderFile(file) {
    var p = clamp(file.progress, 0, 100);
    file.ringFg.setAttribute('stroke-dashoffset', (RING_C * (1 - p / 100)).toFixed(2));
    file.fillEl.style.transform = 'scaleX(' + (p / 100) + ')';
    file.trackEl.setAttribute('aria-valuenow', String(Math.round(p)));
    file.pctEl.textContent = Math.round(p) + '%';
    file.ringCenter.textContent = Math.round(p) + '%';

    if (file.status === 'complete') {
      file.speedEl.textContent = 'Done';
    } else if (file.status === 'paused') {
      file.speedEl.textContent = '0.0 MB/s · Paused';
    } else if (file.status === 'queued') {
      file.speedEl.textContent = 'Queued…';
    } else {
      file.speedEl.textContent = file.speed.toFixed(1) + ' MB/s';
    }
  }

  /* ---------- file lifecycle ---------- */

  function addFile(name, totalMB, progress, status, startDelayMs) {
    var file = {
      id: nextId++,
      name: name,
      totalMB: Math.max(totalMB, 0.01),
      progress: clamp(progress || 0, 0, 100),
      status: status || 'active',
      speed: 0.8 + Math.random() * 1.6,
      startAt: Date.now() + (startDelayMs || 0),
      removing: false
    };
    if (file.status === 'queued' && !startDelayMs) file.status = 'active';
    files.push(file);
    buildRow(file);
    renderFile(file);
    refreshUI();
    return file;
  }

  function completeFile(file) {
    file.status = 'complete';
    file.progress = 100;
    file.speed = 0;
    file.el.classList.add('is-complete');
    file.el.classList.remove('is-paused');
    file.pauseBtn.hidden = true;
    file.cancelBtn.textContent = 'Remove';
    file.cancelBtn.setAttribute('aria-label', 'Remove ' + file.name + ' from the queue');
    persistCompletion(file);
    renderFile(file);
    refreshUI();
    maybeCelebrate();
  }

  function togglePause(file) {
    if (file.status === 'active') {
      file.status = 'paused';
      file.el.classList.add('is-paused');
      file.pauseBtn.textContent = 'Resume';
      file.pauseBtn.setAttribute('aria-label', 'Resume upload of ' + file.name);
    } else if (file.status === 'paused') {
      file.status = 'active';
      file.el.classList.remove('is-paused');
      file.pauseBtn.textContent = 'Pause';
      file.pauseBtn.setAttribute('aria-label', 'Pause upload of ' + file.name);
    } else {
      return;
    }
    renderFile(file);
    refreshUI();
  }

  function removeFile(file) {
    if (file.removing) return;
    file.removing = true;
    file.status = 'removed';
    if (file.el.classList.contains('is-complete')) unpersistCompletion(file.name);
    file.el.classList.add('is-removing');
    window.setTimeout(function () {
      if (file.el.parentNode) file.el.parentNode.removeChild(file.el);
      files = files.filter(function (f) { return f.id !== file.id; });
      refreshUI();
      maybeCelebrate(true);
    }, 280);
  }

  function maybeCelebrate(afterRemoval) {
    if (!files.length) return;
    var remaining = files.filter(function (f) { return f.status !== 'removed'; });
    if (!remaining.length) return;
    var allDone = remaining.every(function (f) { return f.status === 'complete'; });
    if (!allDone) return;
    if (mascotWrap.classList.contains('is-complete') && !afterRemoval) return;
    mascotWrap.classList.add('is-complete');
    if (burstTimer) window.clearTimeout(burstTimer);
    burstTimer = window.setTimeout(function () {
      mascotWrap.classList.remove('is-complete');
    }, 2000);
  }

  /* ---------- engine ---------- */

  function tick(dt) {
    var now = Date.now();
    files.forEach(function (file) {
      if (file.status === 'queued') {
        if (now >= file.startAt) {
          file.status = 'active';
          renderFile(file);
          refreshUI();
        }
        return;
      }
      if (file.status !== 'active') return;

      /* random-walk the displayed speed inside 0.4–2.8 MB/s */
      file.speed = clamp(file.speed + (Math.random() - 0.46) * 0.5, 0.4, 2.8);

      /* percent rate derived from speed, floored/capped so every
         transfer visibly finishes in a reasonable demo window */
      var ratePerSec = clamp((file.speed / file.totalMB) * 100, 2.2, 16);
      var next = clamp(file.progress + ratePerSec * dt, 0, 100); // monotonic
      file.progress = next;
      renderFile(file);

      if (next >= 100) completeFile(file);
    });
  }

  var lastTs = 0;
  function loop(ts) {
    var dt = lastTs ? clamp((ts - lastTs) / 1000, 0, 0.1) : 0;
    lastTs = ts;
    tick(dt);
    window.requestAnimationFrame(loop);
  }

  /* ---------- shared UI state ---------- */

  function refreshUI() {
    var active = files.filter(function (f) { return f.status === 'active'; }).length;
    var queued = files.filter(function (f) { return f.status === 'queued'; }).length;
    var paused = files.filter(function (f) { return f.status === 'paused'; }).length;
    var done = files.filter(function (f) { return f.status === 'complete'; }).length;
    var live = files.filter(function (f) { return f.status !== 'removed'; });

    queueCount.textContent = live.length + (live.length === 1 ? ' file' : ' files');

    var parts = [];
    if (active) parts.push(active + ' uploading');
    if (queued) parts.push(queued + ' queued');
    if (paused) parts.push(paused + ' paused');
    if (done) parts.push(done + ' done');
    queueSummary.textContent = parts.length ? parts.join(' · ') : 'Nothing here yet';
    queueEmpty.hidden = live.length !== 0;

    document.body.classList.toggle('uploading', active > 0 || queued > 0);

    if (dragDepth > 0) {
      mascotStatus.textContent = 'Almost there — drop to upload';
    } else if (active > 0) {
      mascotStatus.textContent = 'Receiving your files…';
    } else if (queued > 0) {
      mascotStatus.textContent = 'Getting the next batch ready…';
    } else if (paused > 0) {
      mascotStatus.textContent = 'Paused — resume whenever you like';
    } else if (live.length && done === live.length) {
      mascotStatus.textContent = 'All done — safely tucked away';
    } else {
      mascotStatus.textContent = 'Ready when you are';
    }

    /* storage = seeded base + everything completed */
    var completedMB = 0;
    files.forEach(function (f) { if (f.status === 'complete') completedMB += f.totalMB; });
    var usedGB = (BASE_STORAGE_MB + completedMB) / 1024;
    storageText.textContent = usedGB.toFixed(1) + ' GB';
    storageTrack.setAttribute('aria-valuenow', usedGB.toFixed(1));
    storageFill.style.transform = 'scaleX(' + clamp(usedGB / TOTAL_STORAGE_GB, 0, 1) + ')';
  }

  /* ---------- seeds ---------- */

  function seed() {
    var persisted = loadPersisted();
    var seen = {};

    SEED_COMPLETED.forEach(function (s) {
      seen[s.name] = true;
      addFile(s.name, s.sizeMB, 100, 'complete');
    });

    persisted.forEach(function (e) {
      if (seen[e.name]) return;
      seen[e.name] = true;
      addFile(e.name, Math.max(e.size / 1048576, 0.01), 100, 'complete');
    });

    var aurora = addFile('Aurora-Rebrand-Fig.fig', 248, 62, 'active');
    renderFile(aurora);

    /* persist the seeded completions so the meter survives reloads */
    var list = loadPersisted();
    SEED_COMPLETED.forEach(function (s) {
      var exists = list.some(function (e) { return e.name === s.name; });
      if (!exists) {
        list.push({ name: s.name, type: chipFor(s.name).label, size: Math.round(s.sizeMB * 1048576) });
      }
    });
    savePersisted(list);

    /* completed seeds need their finished styling */
    files.forEach(function (f) {
      if (f.status === 'complete') {
        f.el.classList.add('is-complete');
        f.pauseBtn.hidden = true;
        f.cancelBtn.textContent = 'Remove';
        f.cancelBtn.setAttribute('aria-label', 'Remove ' + f.name + ' from the queue');
        renderFile(f);
      }
    });

    /* animate the storage meter in from empty */
    storageFill.style.transform = 'scaleX(0)';
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(refreshUI);
    });
    refreshUI();
  }

  /* ---------- simulated batch + real files ---------- */

  btnSimulate.addEventListener('click', function () {
    BATCH.forEach(function (item, i) {
      addFile(item.name, item.sizeMB, 0, i === 0 ? 'active' : 'queued', i * 600);
    });
  });

  function addRealFiles(fileList) {
    if (!fileList || !fileList.length) return;
    Array.prototype.forEach.call(fileList, function (f, i) {
      addFile(f.name, Math.max(f.size / 1048576, 0.01), 0, i === 0 ? 'active' : 'queued', i * 350);
    });
  }

  fileInput.addEventListener('change', function () {
    addRealFiles(fileInput.files);
    fileInput.value = '';
  });

  /* ---------- drag & drop ---------- */

  function setDragging(on) {
    vaultPanel.classList.toggle('is-dragging', on);
    dropzone.classList.toggle('is-dragging', on);
    refreshUI();
  }

  ['dragenter', 'dragover'].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (evt === 'dragenter') dragDepth++;
      setDragging(true);
    });
  });

  dropzone.addEventListener('dragleave', function (e) {
    if (dropzone.contains(e.relatedTarget)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) setDragging(false);
  });

  dropzone.addEventListener('drop', function (e) {
    e.preventDefault();
    dragDepth = 0;
    setDragging(false);
    if (e.dataTransfer) addRealFiles(e.dataTransfer.files);
  });

  /* keep the browser from navigating away on a stray drop */
  ['dragover', 'drop'].forEach(function (evt) {
    window.addEventListener(evt, function (e) { e.preventDefault(); });
  });

  /* ---------- go ---------- */

  seed();
  window.requestAnimationFrame(function (ts) {
    lastTs = ts;
    window.requestAnimationFrame(loop);
  });
})();
