'use strict';

(function () {
  const STORAGE_KEY = 'day37_weather_prefs';
  const ALLOWED_UNITS = new Set(['C', 'F']);

  const LUCIDE_ICONS = {
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    'cloud': '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    'cloud-sun': '<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6"/>',
    'cloud-rain': '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
    'cloud-drizzle': '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 19v1"/><path d="M8 14v1"/><path d="M16 19v1"/><path d="M16 14v1"/><path d="M12 21v1"/><path d="M12 16v1"/>',
    'cloud-snow': '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 15h.01"/><path d="M8 19h.01"/><path d="M12 17h.01"/><path d="M12 21h.01"/><path d="M16 15h.01"/><path d="M16 19h.01"/>',
    'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'
  };

  function createLucideSvg(name, size) {
    const inner = LUCIDE_ICONS[name] || LUCIDE_ICONS['sun'];
    return '<svg class="lucide" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  const CITIES = {
    mumbai: {
      name: 'Mumbai',
      region: 'Maharashtra, IN',
      updated: '14:30 IST',
      subtitle: 'Coastal India · Updated 14:30 IST',
      conditionType: 'rain',
      conditionChip: 'Coastal Showers',
      heroIcon: 'cloud-rain',
      tempC: 29,
      feelsLikeC: 33,
      highC: 31,
      lowC: 26,
      dewPointC: 26,
      precipPct: 65,
      cloudPct: 78,
      description: 'Warm onshore breezes bring passing coastal showers through late afternoon with humid evening air.',
      aqi: 58,
      aqiStatus: 'Moderate',
      aqiDetail: 'PM2.5: 14 µg/m³ · Clean sea breeze',
      uv: 4,
      uvLevel: 'Moderate',
      uvDetail: 'SPF 30+ advised until 16:30',
      humidity: 84,
      humidityDetail: 'Humid coastal atmosphere',
      windKmh: 22,
      windGustKmh: 34,
      windDirLabel: 'SW (225°)',
      windDeg: 225,
      visibilityKm: 7,
      visibilityNote: 'Light coastal haze',
      pressureHpa: 1006,
      pressureTrend: 'Steady barometer',
      sunrise: '06:14',
      sunset: '19:11',
      sunProgress: 0.64,
      hourly: [
        { time: 'Now', tempC: 29, icon: 'cloud-rain', cond: 'Showers', rainPct: 65 },
        { time: '17:00', tempC: 28, icon: 'cloud-rain', cond: 'Rain', rainPct: 70 },
        { time: '20:00', tempC: 27, icon: 'cloud-drizzle', cond: 'Drizzle', rainPct: 50 },
        { time: '23:00', tempC: 26, icon: 'cloud', cond: 'Cloudy', rainPct: 30 },
        { time: '02:00', tempC: 26, icon: 'cloud', cond: 'Humid', rainPct: 25 },
        { time: '05:00', tempC: 25, icon: 'cloud-drizzle', cond: 'Light Rain', rainPct: 40 },
        { time: '08:00', tempC: 27, icon: 'cloud-sun', cond: 'Partly Sunny', rainPct: 20 },
        { time: '11:00', tempC: 30, icon: 'cloud-sun', cond: 'Warm', rainPct: 15 }
      ],
      weekly: [
        { day: 'Today', icon: 'cloud-rain', rainPct: 65, lowC: 26, highC: 31 },
        { day: 'Wed', icon: 'cloud-rain', rainPct: 75, lowC: 25, highC: 30 },
        { day: 'Thu', icon: 'cloud-drizzle', rainPct: 55, lowC: 26, highC: 31 },
        { day: 'Fri', icon: 'cloud-sun', rainPct: 30, lowC: 26, highC: 32 },
        { day: 'Sat', icon: 'cloud-sun', rainPct: 20, lowC: 27, highC: 32 },
        { day: 'Sun', icon: 'sun', rainPct: 10, lowC: 27, highC: 33 },
        { day: 'Mon', icon: 'cloud-drizzle', rainPct: 45, lowC: 26, highC: 31 }
      ]
    },
    pune: {
      name: 'Pune',
      region: 'Deccan Plateau, IN',
      updated: '14:30 IST',
      subtitle: 'Deccan Plateau · Updated 14:30 IST',
      conditionType: 'sunny',
      conditionChip: 'Clear & Bright',
      heroIcon: 'sun',
      tempC: 27,
      feelsLikeC: 28,
      highC: 30,
      lowC: 18,
      dewPointC: 14,
      precipPct: 5,
      cloudPct: 12,
      description: 'Crisp high-plateau sunshine with low afternoon humidity and gentle westerly breezes after sunset.',
      aqi: 42,
      aqiStatus: 'Good',
      aqiDetail: 'PM2.5: 9 µg/m³ · Fresh plateau air',
      uv: 8,
      uvLevel: 'Very High',
      uvDetail: 'Peak UV until 15:45 · Seek shade',
      humidity: 42,
      humidityDetail: 'Dry & comfortable breeze',
      windKmh: 14,
      windGustKmh: 21,
      windDirLabel: 'WNW (295°)',
      windDeg: 295,
      visibilityKm: 16,
      visibilityNote: 'Crystal clear horizon',
      pressureHpa: 1014,
      pressureTrend: 'Rising slowly',
      sunrise: '06:10',
      sunset: '19:06',
      sunProgress: 0.65,
      hourly: [
        { time: 'Now', tempC: 27, icon: 'sun', cond: 'Sunny', rainPct: 5 },
        { time: '17:00', tempC: 29, icon: 'sun', cond: 'Clear', rainPct: 5 },
        { time: '20:00', tempC: 24, icon: 'moon', cond: 'Clear Eve', rainPct: 0 },
        { time: '23:00', tempC: 21, icon: 'moon', cond: 'Cool', rainPct: 0 },
        { time: '02:00', tempC: 19, icon: 'moon', cond: 'Calm', rainPct: 0 },
        { time: '05:00', tempC: 18, icon: 'moon', cond: 'Crisp', rainPct: 5 },
        { time: '08:00', tempC: 22, icon: 'sun', cond: 'Bright', rainPct: 5 },
        { time: '11:00', tempC: 26, icon: 'sun', cond: 'Warm', rainPct: 5 }
      ],
      weekly: [
        { day: 'Today', icon: 'sun', rainPct: 5, lowC: 18, highC: 30 },
        { day: 'Wed', icon: 'sun', rainPct: 0, lowC: 17, highC: 31 },
        { day: 'Thu', icon: 'cloud-sun', rainPct: 10, lowC: 18, highC: 29 },
        { day: 'Fri', icon: 'sun', rainPct: 5, lowC: 19, highC: 31 },
        { day: 'Sat', icon: 'sun', rainPct: 0, lowC: 18, highC: 32 },
        { day: 'Sun', icon: 'cloud-sun', rainPct: 15, lowC: 19, highC: 30 },
        { day: 'Mon', icon: 'sun', rainPct: 5, lowC: 18, highC: 30 }
      ]
    },
    manali: {
      name: 'Manali',
      region: 'Himachal, IN',
      updated: '14:30 IST',
      subtitle: 'Himalayan Valley · Updated 14:30 IST',
      conditionType: 'snow',
      conditionChip: 'Alpine Snow',
      heroIcon: 'cloud-snow',
      tempC: -2,
      feelsLikeC: -6,
      highC: 1,
      lowC: -7,
      dewPointC: -5,
      precipPct: 70,
      cloudPct: 86,
      description: 'Light powder snow continues across upper ridges with sub-zero valley gusts and brisk mountain air.',
      aqi: 18,
      aqiStatus: 'Good',
      aqiDetail: 'PM2.5: 3 µg/m³ · Pristine alpine air',
      uv: 3,
      uvLevel: 'Moderate',
      uvDetail: 'Snow glare · UV eyewear advised',
      humidity: 76,
      humidityDetail: 'Crisp wintry saturation',
      windKmh: 18,
      windGustKmh: 29,
      windDirLabel: 'NNE (25°)',
      windDeg: 25,
      visibilityKm: 4,
      visibilityNote: 'Snow flurries in valley',
      pressureHpa: 1021,
      pressureTrend: 'High mountain ridge',
      sunrise: '06:52',
      sunset: '17:48',
      sunProgress: 0.70,
      hourly: [
        { time: 'Now', tempC: -2, icon: 'cloud-snow', cond: 'Snow', rainPct: 70 },
        { time: '17:00', tempC: -3, icon: 'cloud-snow', cond: 'Flurries', rainPct: 65 },
        { time: '20:00', tempC: -5, icon: 'cloud-snow', cond: 'Snow', rainPct: 60 },
        { time: '23:00', tempC: -6, icon: 'cloud', cond: 'Freezing', rainPct: 35 },
        { time: '02:00', tempC: -7, icon: 'cloud', cond: 'Frost', rainPct: 20 },
        { time: '05:00', tempC: -7, icon: 'cloud-snow', cond: 'Light Snow', rainPct: 45 },
        { time: '08:00', tempC: -4, icon: 'cloud-sun', cond: 'Clearing', rainPct: 25 },
        { time: '11:00', tempC: 0, icon: 'cloud-sun', cond: 'Crisp Sun', rainPct: 15 }
      ],
      weekly: [
        { day: 'Today', icon: 'cloud-snow', rainPct: 70, lowC: -7, highC: 1 },
        { day: 'Wed', icon: 'cloud-snow', rainPct: 60, lowC: -8, highC: 0 },
        { day: 'Thu', icon: 'cloud-sun', rainPct: 20, lowC: -6, highC: 3 },
        { day: 'Fri', icon: 'sun', rainPct: 10, lowC: -5, highC: 5 },
        { day: 'Sat', icon: 'cloud-sun', rainPct: 25, lowC: -4, highC: 4 },
        { day: 'Sun', icon: 'cloud-snow', rainPct: 65, lowC: -6, highC: 1 },
        { day: 'Mon', icon: 'cloud-snow', rainPct: 50, lowC: -7, highC: 2 }
      ]
    },
    london: {
      name: 'London',
      region: 'Greater London, UK',
      updated: '09:00 GMT',
      subtitle: 'Thames Basin · Updated 09:00 GMT',
      conditionType: 'cloudy',
      conditionChip: 'Cool Overcast',
      heroIcon: 'cloud-sun',
      tempC: 13,
      feelsLikeC: 11,
      highC: 15,
      lowC: 8,
      dewPointC: 9,
      precipPct: 35,
      cloudPct: 68,
      description: 'Broken Atlantic cloud deck filters morning light with mild southerly gusts and dry breaks midday.',
      aqi: 29,
      aqiStatus: 'Good',
      aqiDetail: 'PM2.5: 7 µg/m³ · Clean Atlantic flow',
      uv: 2,
      uvLevel: 'Low',
      uvDetail: 'Low UV index through afternoon',
      humidity: 72,
      humidityDetail: 'Cool temperate moisture',
      windKmh: 26,
      windGustKmh: 39,
      windDirLabel: 'SSE (155°)',
      windDeg: 155,
      visibilityKm: 11,
      visibilityNote: 'Clear across Thames',
      pressureHpa: 1009,
      pressureTrend: 'Dipping gently',
      sunrise: '07:42',
      sunset: '16:18',
      sunProgress: 0.22,
      hourly: [
        { time: 'Now', tempC: 13, icon: 'cloud-sun', cond: 'Cloudy', rainPct: 35 },
        { time: '12:00', tempC: 15, icon: 'cloud-sun', cond: 'Mild Breaks', rainPct: 20 },
        { time: '15:00', tempC: 14, icon: 'cloud', cond: 'Overcast', rainPct: 30 },
        { time: '18:00', tempC: 12, icon: 'cloud-drizzle', cond: 'Light Mist', rainPct: 45 },
        { time: '21:00', tempC: 10, icon: 'cloud', cond: 'Breezy', rainPct: 25 },
        { time: '00:00', tempC: 9, icon: 'cloud', cond: 'Cool', rainPct: 20 },
        { time: '03:00', tempC: 8, icon: 'cloud-drizzle', cond: 'Drizzle', rainPct: 40 },
        { time: '06:00', tempC: 9, icon: 'cloud', cond: 'Damp Dawn', rainPct: 30 }
      ],
      weekly: [
        { day: 'Today', icon: 'cloud-sun', rainPct: 35, lowC: 8, highC: 15 },
        { day: 'Wed', icon: 'cloud-drizzle', rainPct: 55, lowC: 7, highC: 13 },
        { day: 'Thu', icon: 'cloud-rain', rainPct: 70, lowC: 8, highC: 12 },
        { day: 'Fri', icon: 'cloud', rainPct: 30, lowC: 7, highC: 14 },
        { day: 'Sat', icon: 'cloud-sun', rainPct: 15, lowC: 6, highC: 15 },
        { day: 'Sun', icon: 'sun', rainPct: 10, lowC: 7, highC: 16 },
        { day: 'Mon', icon: 'cloud-drizzle', rainPct: 45, lowC: 8, highC: 13 }
      ]
    }
  };

  const state = {
    city: 'mumbai',
    unit: 'C',
    activeHourIndex: 0,
    hourlyPoints: []
  };

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function convertTemp(tempC, unit) {
    if (unit === 'F') {
      return Math.round((tempC * 9) / 5 + 32);
    }
    return Math.round(tempC);
  }

  function formatTemp(tempC, unit) {
    return convertTemp(tempC, unit) + '°';
  }

  function formatSpeed(kmh, unit) {
    if (unit === 'F') {
      return { value: Math.round(kmh * 0.621371), label: 'mph' };
    }
    return { value: Math.round(kmh), label: 'km/h' };
  }

  function formatDistance(km, unit) {
    if (unit === 'F') {
      return { value: Math.max(1, Math.round(km * 0.621371)), label: 'mi' };
    }
    return { value: Math.round(km), label: 'km' };
  }

  function loadPreferences() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.city === 'string' && Object.prototype.hasOwnProperty.call(CITIES, parsed.city)) {
          state.city = parsed.city;
        }
        if (typeof parsed.unit === 'string' && ALLOWED_UNITS.has(parsed.unit)) {
          state.unit = parsed.unit;
        }
      }
    } catch (err) {
      // Safe fallback when storage is unavailable or malformed
    }
  }

  function savePreferences() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ city: state.city, unit: state.unit })
      );
    } catch (err) {
      // Ignore storage quota or privacy mode errors cleanly
    }
  }

  // Smooth Catmull-Rom to Cubic Bezier conversion
  function buildSmoothSplinePath(points) {
    if (!points.length) return '';
    if (points.length === 1) return 'M ' + points[0].x + ' ' + points[0].y;

    let d = 'M ' + points[0].x.toFixed(2) + ' ' + points[0].y.toFixed(2);
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(i - 1, 0)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(i + 2, points.length - 1)];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d +=
        ' C ' +
        cp1x.toFixed(2) +
        ' ' +
        cp1y.toFixed(2) +
        ', ' +
        cp2x.toFixed(2) +
        ' ' +
        cp2y.toFixed(2) +
        ', ' +
        p2.x.toFixed(2) +
        ' ' +
        p2.y.toFixed(2);
    }
    return d;
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function updateCitySwitcher() {
    const buttons = document.querySelectorAll('#citySwitcher .city-pill');
    buttons.forEach(function (btn) {
      const key = btn.getAttribute('data-city');
      const isSelected = key === state.city;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      const cityObj = CITIES[key];
      const tempSpan = btn.querySelector('[data-city-temp]');
      if (cityObj && tempSpan) {
        tempSpan.textContent = formatTemp(cityObj.tempC, state.unit);
      }
    });
  }

  function updateUnitToggle() {
    const buttons = document.querySelectorAll('#unitToggle .unit-btn');
    buttons.forEach(function (btn) {
      const unit = btn.getAttribute('data-unit');
      const isSelected = unit === state.unit;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
  }

  function renderHero(city) {
    document.body.setAttribute('data-condition', city.conditionType);
    setText('locationMetaText', city.region + ' · ' + city.updated);
    setText('heroCityName', city.name);
    setText('heroSubtitle', city.subtitle);
    setText('heroConditionChip', city.conditionChip);
    setHtml('heroIconWrap', createLucideSvg(city.heroIcon, 56));
    setText('heroTemp', formatTemp(city.tempC, state.unit));
    setText('heroFeelsLike', 'Feels like ' + formatTemp(city.feelsLikeC, state.unit));
    setText(
      'heroHighLow',
      'H: ' + formatTemp(city.highC, state.unit) + '   L: ' + formatTemp(city.lowC, state.unit)
    );
    setText('heroDescription', city.description);
    setText('heroPrecip', city.precipPct + '%');
    setText('heroDewPoint', formatTemp(city.dewPointC, state.unit));
    setText('heroCloudCover', city.cloudPct + '%');
  }

  function setActiveHourlySlot(index) {
    const city = CITIES[state.city];
    if (!city || !city.hourly.length) return;
    const safeIdx = clamp(index, 0, city.hourly.length - 1);
    state.activeHourIndex = safeIdx;
    const slot = city.hourly[safeIdx];

    setText(
      'hourlyFocusBadge',
      slot.time + ' · ' + formatTemp(slot.tempC, state.unit) + ' · ' + slot.rainPct + '% rain'
    );

    const point = state.hourlyPoints[safeIdx];
    const cursorLine = document.getElementById('splineCursorLine');
    if (cursorLine && point) {
      cursorLine.setAttribute('x1', point.x.toFixed(2));
      cursorLine.setAttribute('x2', point.x.toFixed(2));
    }

    const pointEls = document.querySelectorAll('#splinePointsGroup .spline-point');
    pointEls.forEach(function (circle, idx) {
      const active = idx === safeIdx;
      circle.classList.toggle('is-active', active);
      circle.setAttribute('r', active ? '6' : '4.2');
    });

    const haloEls = document.querySelectorAll('#splinePointsGroup .spline-point-halo');
    haloEls.forEach(function (halo, idx) {
      halo.style.opacity = idx === safeIdx ? '1' : '0';
    });

    const labelEls = document.querySelectorAll('#splinePointsGroup .spline-temp-label');
    labelEls.forEach(function (lbl, idx) {
      lbl.classList.toggle('is-active', idx === safeIdx);
    });

    const slotBtns = document.querySelectorAll('#hourlySlots .hourly-slot-btn');
    slotBtns.forEach(function (btn, idx) {
      const active = idx === safeIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function renderHourlySpline(city) {
    const hourly = city.hourly;
    const svgNs = 'http://www.w3.org/2000/svg';
    const width = 640;
    const padX = 40;
    const padTop = 32;
    const baseLineY = 136;
    const usableW = width - padX * 2;
    const usableH = baseLineY - padTop - 18;

    const converted = hourly.map(function (item) {
      return convertTemp(item.tempC, state.unit);
    });
    const minT = Math.min.apply(null, converted);
    const maxT = Math.max.apply(null, converted);
    const span = Math.max(maxT - minT, 1);

    const points = hourly.map(function (item, idx) {
      const ratioX = hourly.length > 1 ? idx / (hourly.length - 1) : 0.5;
      const x = padX + ratioX * usableW;
      const normY = (converted[idx] - minT) / span;
      const y = baseLineY - 18 - normY * usableH;
      return { x: x, y: y, temp: converted[idx], item: item };
    });
    state.hourlyPoints = points;

    const gridGroup = document.getElementById('splineGridGroup');
    if (gridGroup) {
      gridGroup.innerHTML = '';
      [padTop + 6, (padTop + baseLineY) / 2, baseLineY - 8].forEach(function (yPos) {
        const line = document.createElementNS(svgNs, 'line');
        line.setAttribute('x1', String(padX - 16));
        line.setAttribute('x2', String(width - padX + 16));
        line.setAttribute('y1', yPos.toFixed(1));
        line.setAttribute('y2', yPos.toFixed(1));
        line.setAttribute('class', 'spline-grid-line');
        gridGroup.appendChild(line);
      });
    }

    const linePath = buildSmoothSplinePath(points);
    const splinePathEl = document.getElementById('splinePath');
    const splineAreaEl = document.getElementById('splineArea');

    if (splinePathEl) {
      splinePathEl.setAttribute('d', linePath);
    }
    if (splineAreaEl && points.length) {
      const areaPath =
        linePath +
        ' L ' +
        points[points.length - 1].x.toFixed(2) +
        ' ' +
        baseLineY +
        ' L ' +
        points[0].x.toFixed(2) +
        ' ' +
        baseLineY +
        ' Z';
      splineAreaEl.setAttribute('d', areaPath);
    }

    const pointsGroup = document.getElementById('splinePointsGroup');
    if (pointsGroup) {
      pointsGroup.innerHTML = '';
      points.forEach(function (pt, idx) {
        const halo = document.createElementNS(svgNs, 'circle');
        halo.setAttribute('cx', pt.x.toFixed(2));
        halo.setAttribute('cy', pt.y.toFixed(2));
        halo.setAttribute('r', '12');
        halo.setAttribute('class', 'spline-point-halo');
        halo.style.opacity = '0';

        const dot = document.createElementNS(svgNs, 'circle');
        dot.setAttribute('cx', pt.x.toFixed(2));
        dot.setAttribute('cy', pt.y.toFixed(2));
        dot.setAttribute('r', '4.2');
        dot.setAttribute('class', 'spline-point');
        dot.setAttribute('data-index', String(idx));

        dot.addEventListener('mouseenter', function () {
          setActiveHourlySlot(idx);
        });
        dot.addEventListener('click', function () {
          setActiveHourlySlot(idx);
        });

        const label = document.createElementNS(svgNs, 'text');
        label.setAttribute('x', pt.x.toFixed(2));
        label.setAttribute('y', (pt.y - 13).toFixed(2));
        label.setAttribute('class', 'spline-temp-label');
        label.textContent = pt.temp + '°';

        pointsGroup.appendChild(halo);
        pointsGroup.appendChild(label);
        pointsGroup.appendChild(dot);
      });
    }

    const slotsEl = document.getElementById('hourlySlots');
    if (slotsEl) {
      slotsEl.innerHTML = '';
      hourly.forEach(function (item, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hourly-slot-btn';
        btn.setAttribute('role', 'option');
        btn.setAttribute('data-hour-index', String(idx));
        btn.setAttribute('aria-label', item.time + ', ' + formatTemp(item.tempC, state.unit) + ', ' + item.cond + ', ' + item.rainPct + '% rain');
        btn.innerHTML =
          '<span class="slot-time tnum">' +
          item.time +
          '</span>' +
          '<span class="slot-icon">' +
          createLucideSvg(item.icon, 18) +
          '</span>' +
          '<span class="slot-temp tnum">' +
          formatTemp(item.tempC, state.unit) +
          '</span>';

        btn.addEventListener('mouseenter', function () {
          setActiveHourlySlot(idx);
        });
        btn.addEventListener('click', function () {
          setActiveHourlySlot(idx);
        });
        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            const next = clamp(idx + 1, 0, hourly.length - 1);
            setActiveHourlySlot(next);
            const nextBtn = slotsEl.querySelector('[data-hour-index="' + next + '"]');
            if (nextBtn) nextBtn.focus();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            const prev = clamp(idx - 1, 0, hourly.length - 1);
            setActiveHourlySlot(prev);
            const prevBtn = slotsEl.querySelector('[data-hour-index="' + prev + '"]');
            if (prevBtn) prevBtn.focus();
          }
        });

        slotsEl.appendChild(btn);
      });
    }

    setActiveHourlySlot(state.activeHourIndex);
  }

  function renderWeekly(city) {
    const list = document.getElementById('weeklyList');
    if (!list) return;

    const lows = city.weekly.map(function (d) { return d.lowC; });
    const highs = city.weekly.map(function (d) { return d.highC; });
    const minC = Math.min.apply(null, lows);
    const maxC = Math.max.apply(null, highs);
    const span = Math.max(maxC - minC, 1);

    setText('weeklyRangeNote', formatTemp(minC, state.unit) + ' – ' + formatTemp(maxC, state.unit));

    list.innerHTML = '';
    city.weekly.forEach(function (day) {
      const leftPct = clamp(((day.lowC - minC) / span) * 100, 0, 96);
      const widthPct = clamp(((day.highC - day.lowC) / span) * 100, 8, 100 - leftPct);

      const li = document.createElement('li');
      li.className = 'weekly-row';
      li.innerHTML =
        '<span class="weekly-day">' +
        day.day +
        '</span>' +
        '<span class="weekly-icon">' +
        createLucideSvg(day.icon, 18) +
        '</span>' +
        '<span class="weekly-rain tnum">' +
        (day.rainPct >= 15 ? day.rainPct + '%' : '') +
        '</span>' +
        '<span class="weekly-low tnum">' +
        formatTemp(day.lowC, state.unit) +
        '</span>' +
        '<div class="weekly-bar-track" aria-hidden="true">' +
        '<span class="weekly-bar-fill" style="left:' +
        leftPct.toFixed(1) +
        '%;width:' +
        widthPct.toFixed(1) +
        '%;"></span>' +
        '</div>' +
        '<span class="weekly-high tnum">' +
        formatTemp(day.highC, state.unit) +
        '</span>';
      list.appendChild(li);
    });
  }

  function renderMetrics(city) {
    setText('aqiValue', String(city.aqi));
    setText('aqiStatus', city.aqiStatus);
    setText('aqiDetail', city.aqiDetail);
    const aqiMarker = document.getElementById('aqiMarker');
    if (aqiMarker) {
      aqiMarker.style.left = clamp((city.aqi / 150) * 100, 5, 95).toFixed(1) + '%';
    }

    setText('uvValue', String(city.uv));
    setText('uvLevel', city.uvLevel);
    setText('uvDetail', city.uvDetail);
    const uvMarker = document.getElementById('uvMarker');
    if (uvMarker) {
      uvMarker.style.left = clamp((city.uv / 11) * 100, 5, 95).toFixed(1) + '%';
    }

    setText('humidityValue', city.humidity + '%');
    setText('dewPointBadge', 'Dew ' + formatTemp(city.dewPointC, state.unit));
    setText('humidityDetail', city.humidityDetail);
    const humidityFill = document.getElementById('humidityFill');
    if (humidityFill) {
      humidityFill.style.width = clamp(city.humidity, 0, 100) + '%';
    }

    const windSpeed = formatSpeed(city.windKmh, state.unit);
    const windGust = formatSpeed(city.windGustKmh, state.unit);
    setHtml('windSpeedValue', windSpeed.value + ' <span class="metric-unit">' + windSpeed.label + '</span>');
    setText(
      'windDirectionLabel',
      city.windDirLabel + ' · Gusts ' + windGust.value + ' ' + windGust.label
    );
    const needle = document.getElementById('windCompassNeedle');
    if (needle) {
      needle.style.transform = 'rotate(' + city.windDeg + 'deg)';
    }

    const vis = formatDistance(city.visibilityKm, state.unit);
    setHtml('visibilityValue', vis.value + ' <span class="metric-unit">' + vis.label + '</span>');
    setText('visibilityNote', city.visibilityNote);
    setHtml('pressureValue', city.pressureHpa + ' <span class="metric-unit">hPa</span>');
    setText('pressureTrend', city.pressureTrend);

    setText('sunriseTime', city.sunrise);
    setText('sunsetTime', city.sunset);
    const t = clamp(city.sunProgress, 0.06, 0.94);
    const mt = 1 - t;
    const dotX = mt * mt * 18 + 2 * mt * t * 90 + t * t * 162;
    const dotY = mt * mt * 44 + 2 * mt * t * -6 + t * t * 44;

    const sunDot = document.getElementById('sunArcDot');
    if (sunDot) {
      sunDot.setAttribute('cx', dotX.toFixed(1));
      sunDot.setAttribute('cy', dotY.toFixed(1));
    }

    const sunProgressPath = document.getElementById('sunArcProgress');
    if (sunProgressPath && typeof sunProgressPath.getTotalLength === 'function') {
      try {
        const len = sunProgressPath.getTotalLength();
        sunProgressPath.style.strokeDasharray = len.toFixed(1);
        sunProgressPath.style.strokeDashoffset = (len * (1 - t)).toFixed(1);
      } catch (err) {
        // Ignore SVG path length fallback in non-layout environments
      }
    }
  }

  function announceStatus(city) {
    const sr = document.getElementById('srStatus');
    if (sr) {
      sr.textContent =
        city.name +
        ' weather loaded: ' +
        formatTemp(city.tempC, state.unit) +
        ', ' +
        city.conditionChip +
        '.';
    }
  }

  function renderDashboard() {
    const city = CITIES[state.city] || CITIES.mumbai;
    updateCitySwitcher();
    updateUnitToggle();
    renderHero(city);
    renderHourlySpline(city);
    renderWeekly(city);
    renderMetrics(city);
    announceStatus(city);
    if (ambientEngine) {
      ambientEngine.setCondition(city.conditionType);
    }
  }

  function bindSplineScrubbing() {
    const svg = document.getElementById('hourlySplineSvg');
    if (!svg) return;

    function selectNearestFromEvent(evt) {
      if (!state.hourlyPoints.length) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const relX = ((evt.clientX - rect.left) / rect.width) * 640;

      let bestIdx = 0;
      let bestDist = Infinity;
      state.hourlyPoints.forEach(function (pt, idx) {
        const dist = Math.abs(pt.x - relX);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActiveHourlySlot(bestIdx);
    }

    svg.addEventListener('pointermove', selectNearestFromEvent);
    svg.addEventListener('click', selectNearestFromEvent);
  }

  function bindControls() {
    const cityNav = document.getElementById('citySwitcher');
    if (cityNav) {
      cityNav.addEventListener('click', function (evt) {
        const btn = evt.target.closest('.city-pill');
        if (!btn) return;
        const nextCity = btn.getAttribute('data-city');
        if (!nextCity || !Object.prototype.hasOwnProperty.call(CITIES, nextCity)) return;
        if (nextCity === state.city) return;
        state.city = nextCity;
        state.activeHourIndex = 0;
        savePreferences();
        renderDashboard();
      });
    }

    const unitGroup = document.getElementById('unitToggle');
    if (unitGroup) {
      unitGroup.addEventListener('click', function (evt) {
        const btn = evt.target.closest('.unit-btn');
        if (!btn) return;
        const nextUnit = btn.getAttribute('data-unit');
        if (!nextUnit || !ALLOWED_UNITS.has(nextUnit)) return;
        if (nextUnit === state.unit) return;
        state.unit = nextUnit;
        savePreferences();
        renderDashboard();
      });
    }

    bindSplineScrubbing();
  }

  function createAmbientEngine() {
    const canvas = document.getElementById('ambientCanvas');
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const THEMES = {
      rain: {
        orbs: ['rgba(14, 165, 233, 0.14)', 'rgba(56, 189, 248, 0.10)', 'rgba(99, 102, 241, 0.08)'],
        particleColor: 'rgba(2, 132, 199, 0.18)',
        mode: 'rain'
      },
      sunny: {
        orbs: ['rgba(251, 191, 36, 0.16)', 'rgba(56, 189, 248, 0.12)', 'rgba(245, 158, 11, 0.09)'],
        particleColor: 'rgba(245, 158, 11, 0.16)',
        mode: 'sun'
      },
      snow: {
        orbs: ['rgba(125, 211, 252, 0.16)', 'rgba(186, 230, 253, 0.18)', 'rgba(148, 163, 184, 0.10)'],
        particleColor: 'rgba(14, 116, 144, 0.16)',
        mode: 'snow'
      },
      cloudy: {
        orbs: ['rgba(148, 163, 184, 0.14)', 'rgba(100, 116, 139, 0.10)', 'rgba(56, 189, 248, 0.08)'],
        particleColor: 'rgba(100, 116, 139, 0.14)',
        mode: 'mist'
      }
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let currentCondition = 'rain';
    let tick = 0;

    const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let reducedMotion = motionQuery ? motionQuery.matches : false;

    const particles = Array.from({ length: 34 }, function (_, i) {
      return {
        x: ((i * 73) % 100) / 100,
        y: ((i * 41) % 100) / 100,
        speed: 0.0005 + (i % 5) * 0.00025,
        size: 1.5 + (i % 4) * 0.7,
        drift: ((i % 7) - 3) * 0.00012
      };
    });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth || 1280;
      height = window.innerHeight || 720;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) {
        drawFrame();
      }
    }

    function drawFrame() {
      const theme = THEMES[currentCondition] || THEMES.rain;
      ctx.fillStyle = '#F5F5F7';
      ctx.fillRect(0, 0, width, height);

      const orbSpecs = [
        { cx: width * (0.18 + Math.sin(tick * 0.004) * 0.04), cy: height * 0.16, r: Math.max(width, height) * 0.42, color: theme.orbs[0] },
        { cx: width * (0.82 + Math.cos(tick * 0.003) * 0.04), cy: height * 0.24, r: Math.max(width, height) * 0.38, color: theme.orbs[1] },
        { cx: width * 0.52, cy: height * (0.86 + Math.sin(tick * 0.0035) * 0.03), r: Math.max(width, height) * 0.45, color: theme.orbs[2] }
      ];

      orbSpecs.forEach(function (orb) {
        const grad = ctx.createRadialGradient(orb.cx, orb.cy, 0, orb.cx, orb.cy, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, 'rgba(245, 245, 247, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      });

      ctx.strokeStyle = theme.particleColor;
      ctx.fillStyle = theme.particleColor;

      particles.forEach(function (p) {
        if (!reducedMotion) {
          if (theme.mode === 'rain') {
            p.y += p.speed * 4.2;
            p.x -= p.speed * 0.7;
          } else if (theme.mode === 'snow') {
            p.y += p.speed * 1.1;
            p.x += Math.sin(tick * 0.015 + p.y * 8) * 0.0004;
          } else {
            p.y -= p.speed * 0.35;
            p.x += p.drift;
          }
          if (p.y > 1.05) p.y = -0.05;
          if (p.y < -0.05) p.y = 1.05;
          if (p.x > 1.05) p.x = -0.05;
          if (p.x < -0.05) p.x = 1.05;
        }

        const px = p.x * width;
        const py = p.y * height;

        if (theme.mode === 'rain') {
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 3, py + 12);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    function loop() {
      tick += 1;
      drawFrame();
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function start() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (reducedMotion) {
        drawFrame();
      } else {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    if (motionQuery && typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', function (e) {
        reducedMotion = e.matches;
        start();
      });
    }

    window.addEventListener('resize', resize);
    resize();
    start();

    return {
      setCondition: function (cond) {
        currentCondition = THEMES[cond] ? cond : 'rain';
        if (reducedMotion) {
          drawFrame();
        }
      }
    };
  }

  let ambientEngine = null;

  function init() {
    loadPreferences();
    ambientEngine = createAmbientEngine();
    bindControls();
    renderDashboard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
