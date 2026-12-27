(() => {
  'use strict';

  const FLIGHTS = {
    outbound: {
      leg: 'outbound',
      flightNumber: 'AI 131',
      cabin: 'Business · Priority',
      status: 'On Time · Boarding in 35m',
      originCode: 'BOM',
      originCity: 'Mumbai',
      departTime: '06:25',
      destCode: 'LHR',
      destCity: 'London Heathrow',
      arriveTime: '11:30',
      duration: '9h 35m · Nonstop',
      airspace: 'Direct Flight',
      date: '28 Dec 2026',
      passenger: 'Omkar Jadhav',
      terminal: 'T2',
      gate: '46B',
      group: 'Zone 1',
      seat: '04A · Window',
      sequence: '#028',
      pnr: '7K9M2X',
      barcodeSeed: 'M1JADHAV/OMKAR       E7K9M2X BOMLHRAI 0131 362J004A0028',
      details: {
        summary: 'AI 131 · BOM → LHR · 28 Dec 2026',
        baggage: '2×23 kg Checked · 12 kg Cabin',
        lounge: 'Maharaja Lounge · Gate 46B',
        walk: '6 min walk from Security',
        aircraft: 'Airbus A350-900',
        ticket: '098-4418920311 · Business Classic (J)',
        support: '24/7 Priority Desk · +91 11 6932 9333'
      }
    },
    return: {
      leg: 'return',
      flightNumber: 'AI 130',
      cabin: 'Business · Priority',
      status: 'On Time · Boarding in 42m',
      originCode: 'LHR',
      originCity: 'London Heathrow',
      departTime: '14:15',
      destCode: 'BOM',
      destCity: 'Mumbai',
      arriveTime: '04:20 +1',
      duration: '9h 05m · Nonstop',
      airspace: 'Direct Flight',
      date: '04 Jan 2027',
      passenger: 'Omkar Jadhav',
      terminal: 'T2',
      gate: 'B38',
      group: 'Zone 1',
      seat: '02K · Window',
      sequence: '#014',
      pnr: '7K9M2X',
      barcodeSeed: 'M1JADHAV/OMKAR       E7K9M2X LHRBOMAI 0130 004J002K0014',
      details: {
        summary: 'AI 130 · LHR → BOM · 04 Jan 2027',
        baggage: '2×23 kg Checked · 12 kg Cabin',
        lounge: 'Star Alliance Lounge · Terminal 2B',
        walk: '8 min walk from Security',
        aircraft: 'Airbus A350-900',
        ticket: '098-4418920312 · Business Classic (J)',
        support: '24/7 Priority Desk · +44 20 8759 2366'
      }
    }
  };

  const state = {
    activeLeg: 'outbound',
    isFlipped: false,
    isScannerBoosted: false,
    addedLegs: {
      outbound: false,
      return: false
    },
    toastTimer: null,
    switchTimer: null
  };

  const directionControl = document.querySelector('.direction-control');
  const tabOutbound = document.getElementById('tab-outbound');
  const tabReturn = document.getElementById('tab-return');

  const passCard3d = document.getElementById('pass-card-3d');
  const passFront = document.getElementById('pass-front');
  const passBack = document.getElementById('pass-back');

  const flightNumberEl = document.getElementById('flight-number');
  const cabinClassEl = document.getElementById('cabin-class');
  const statusTextEl = document.getElementById('status-text');

  const originCodeEl = document.getElementById('origin-code');
  const originCityEl = document.getElementById('origin-city');
  const departTimeEl = document.getElementById('depart-time');
  const destCodeEl = document.getElementById('dest-code');
  const destCityEl = document.getElementById('dest-city');
  const arriveTimeEl = document.getElementById('arrive-time');
  const flightDurationEl = document.getElementById('flight-duration');
  const routeAirspaceEl = document.getElementById('route-airspace');

  const passengerNameEl = document.getElementById('passenger-name');
  const flightDateEl = document.getElementById('flight-date');
  const terminalValEl = document.getElementById('terminal-val');
  const gateValEl = document.getElementById('gate-val');
  const groupValEl = document.getElementById('group-val');
  const seatValEl = document.getElementById('seat-val');
  const seqValEl = document.getElementById('seq-val');

  const pnrValEl = document.getElementById('pnr-val');
  const barcodeSvg = document.getElementById('boarding-barcode-svg');
  const barcodeBoostBtn = document.getElementById('barcode-boost-btn');
  const scannerLabelEl = document.getElementById('scanner-label');
  const scannerDimBackdrop = document.getElementById('scanner-dim-backdrop');

  const backFlightSummaryEl = document.getElementById('back-flight-summary');
  const backPnrChipEl = document.getElementById('back-pnr-chip');
  const detailBaggageEl = document.getElementById('detail-baggage');
  const detailLoungeEl = document.getElementById('detail-lounge');
  const detailWalkEl = document.getElementById('detail-walk');
  const detailAircraftEl = document.getElementById('detail-aircraft');
  const detailTicketEl = document.getElementById('detail-ticket');
  const detailSupportEl = document.getElementById('detail-support');

  const flipPassBtn = document.getElementById('flip-pass-btn');
  const flipBtnLabel = document.getElementById('flip-btn-label');
  const backToPassBtn = document.getElementById('back-to-pass-btn');

  const addWalletBtn = document.getElementById('add-wallet-btn');
  const walletBtnLabel = document.getElementById('wallet-btn-label');
  const walletToast = document.getElementById('wallet-toast');
  const walletToastText = document.getElementById('wallet-toast-text');

  function hashSeed(input) {
    let h = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function renderPdf417Barcode(seedString, pnr) {
    const svgNS = 'http://www.w3.org/2000/svg';
    while (barcodeSvg.firstChild) {
      barcodeSvg.removeChild(barcodeSvg.firstChild);
    }

    const totalWidth = 280;
    const totalHeight = 64;
    const padX = 4;
    const padY = 4;
    const innerHeight = totalHeight - padY * 2;
    const rows = 7;
    const rowHeight = innerHeight / rows;

    const bg = document.createElementNS(svgNS, 'rect');
    bg.setAttribute('x', '0');
    bg.setAttribute('y', '0');
    bg.setAttribute('width', String(totalWidth));
    bg.setAttribute('height', String(totalHeight));
    bg.setAttribute('fill', '#FFFFFF');
    barcodeSvg.appendChild(bg);

    function addBar(x, y, w, h) {
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', x.toFixed(2));
      rect.setAttribute('y', y.toFixed(2));
      rect.setAttribute('width', w.toFixed(2));
      rect.setAttribute('height', h.toFixed(2));
      rect.setAttribute('fill', '#111111');
      barcodeSvg.appendChild(rect);
    }

    const startPattern = [8, 1, 1, 1, 1, 1, 1, 3];
    let cursorX = padX;
    const unit = 1.65;
    startPattern.forEach((units, idx) => {
      const w = units * unit;
      if (idx % 2 === 0) {
        addBar(cursorX, padY, w, innerHeight);
      }
      cursorX += w;
    });

    const stopPattern = [7, 1, 1, 3, 1, 1, 1, 2, 1];
    const stopWidth = stopPattern.reduce((acc, u) => acc + u * unit, 0);
    const dataStartX = cursorX + 2;
    const dataEndX = totalWidth - padX - stopWidth - 2;

    let prng = hashSeed(seedString);
    for (let r = 0; r < rows; r += 1) {
      const y = padY + r * rowHeight;
      let x = dataStartX;
      prng = (Math.imul(prng ^ (r + 17), 1664525) + 1013904223) >>> 0;

      while (x < dataEndX - 3) {
        prng = (Math.imul(prng, 1664525) + 1013904223) >>> 0;
        const barUnits = 1 + (prng % 4);
        const spaceUnits = 1 + ((prng >>> 3) % 3);
        const barW = Math.min(barUnits * 1.45, dataEndX - x);
        if (barW > 0.6) {
          addBar(x, y, barW, rowHeight + 0.15);
        }
        x += barW + spaceUnits * 1.35;
      }
    }

    let stopX = totalWidth - padX - stopWidth;
    stopPattern.forEach((units, idx) => {
      const w = units * unit;
      if (idx % 2 === 0) {
        addBar(stopX, padY, w, innerHeight);
      }
      stopX += w;
    });

    barcodeSvg.setAttribute(
      'aria-label',
      `PDF417 boarding pass barcode for flight ${FLIGHTS[state.activeLeg].flightNumber}, PNR ${pnr}`
    );
  }

  function renderFlightData(legKey, animate = true) {
    const flight = FLIGHTS[legKey];
    if (!flight) return;

    const applyContent = () => {
      flightNumberEl.textContent = flight.flightNumber;
      cabinClassEl.textContent = flight.cabin;
      statusTextEl.textContent = flight.status;

      originCodeEl.textContent = flight.originCode;
      originCityEl.textContent = flight.originCity;
      departTimeEl.textContent = flight.departTime;
      destCodeEl.textContent = flight.destCode;
      destCityEl.textContent = flight.destCity;
      arriveTimeEl.textContent = flight.arriveTime;
      flightDurationEl.textContent = flight.duration;
      routeAirspaceEl.textContent = flight.airspace;

      passengerNameEl.textContent = flight.passenger;
      flightDateEl.textContent = flight.date;
      terminalValEl.textContent = flight.terminal;
      gateValEl.textContent = flight.gate;
      groupValEl.textContent = flight.group;
      seatValEl.textContent = flight.seat;
      seqValEl.textContent = flight.sequence;

      pnrValEl.textContent = `PNR: ${flight.pnr}`;
      renderPdf417Barcode(flight.barcodeSeed, flight.pnr);

      backFlightSummaryEl.textContent = flight.details.summary;
      backPnrChipEl.textContent = flight.pnr;
      detailBaggageEl.textContent = flight.details.baggage;
      detailLoungeEl.textContent = flight.details.lounge;
      detailWalkEl.textContent = flight.details.walk;
      detailAircraftEl.textContent = flight.details.aircraft;
      detailTicketEl.textContent = flight.details.ticket;
      detailSupportEl.textContent = flight.details.support;

      document.title = `Air India ${flight.flightNumber} — Boarding Pass`;
      syncWalletButtonUI();
    };

    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyContent();
      return;
    }

    if (state.switchTimer) {
      clearTimeout(state.switchTimer);
    }

    passFront.classList.add('is-switching');
    passBack.classList.add('is-switching');

    state.switchTimer = setTimeout(() => {
      applyContent();
      passFront.classList.remove('is-switching');
      passBack.classList.remove('is-switching');
    }, 140);
  }

  function setActiveLeg(legKey) {
    if (legKey === state.activeLeg) return;
    state.activeLeg = legKey;

    directionControl.setAttribute('data-active', legKey);
    const isOutbound = legKey === 'outbound';
    tabOutbound.classList.toggle('is-active', isOutbound);
    tabOutbound.setAttribute('aria-selected', String(isOutbound));
    tabReturn.classList.toggle('is-active', !isOutbound);
    tabReturn.setAttribute('aria-selected', String(!isOutbound));

    if (state.isScannerBoosted) {
      setScannerBoost(false);
    }

    renderFlightData(legKey, true);
  }

  function setScannerBoost(active) {
    state.isScannerBoosted = active;
    document.body.classList.toggle('is-scanner-boosted', active);
    barcodeBoostBtn.setAttribute('aria-pressed', String(active));
    scannerLabelEl.textContent = active
      ? 'Scanner boost active · Tap to dim'
      : 'Tap to brighten for scanner';
  }

  function setPassFlipped(flipped, restoreFocusTo = null) {
    if (flipped && state.isScannerBoosted) {
      setScannerBoost(false);
    }

    state.isFlipped = flipped;
    passCard3d.classList.toggle('is-flipped', flipped);
    passFront.setAttribute('aria-hidden', String(flipped));
    passBack.setAttribute('aria-hidden', String(!flipped));
    flipPassBtn.setAttribute('aria-expanded', String(flipped));
    flipBtnLabel.textContent = flipped ? 'Show Boarding Pass' : 'Pass Details';

    if (restoreFocusTo) {
      setTimeout(() => {
        restoreFocusTo.focus();
      }, 280);
    }
  }

  function syncWalletButtonUI() {
    const isAdded = state.addedLegs[state.activeLeg];
    addWalletBtn.classList.toggle('is-added', isAdded);
    addWalletBtn.setAttribute('aria-pressed', String(isAdded));
    walletBtnLabel.textContent = isAdded ? 'Added to Apple Wallet' : 'Add to Wallet';
  }

  function showToast(message) {
    walletToastText.textContent = message;
    walletToast.classList.add('is-visible');

    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
    }
    state.toastTimer = setTimeout(() => {
      walletToast.classList.remove('is-visible');
    }, 2800);
  }

  tabOutbound.addEventListener('click', () => setActiveLeg('outbound'));
  tabReturn.addEventListener('click', () => setActiveLeg('return'));

  directionControl.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const nextLeg = state.activeLeg === 'outbound' ? 'return' : 'outbound';
      setActiveLeg(nextLeg);
      (nextLeg === 'outbound' ? tabOutbound : tabReturn).focus();
    }
  });

  barcodeBoostBtn.addEventListener('click', () => {
    setScannerBoost(!state.isScannerBoosted);
  });

  scannerDimBackdrop.addEventListener('click', () => {
    if (state.isScannerBoosted) {
      setScannerBoost(false);
    }
  });

  flipPassBtn.addEventListener('click', () => {
    const nextFlipped = !state.isFlipped;
    setPassFlipped(nextFlipped, nextFlipped ? backToPassBtn : null);
  });

  backToPassBtn.addEventListener('click', () => {
    setPassFlipped(false, flipPassBtn);
  });

  addWalletBtn.addEventListener('click', () => {
    const leg = state.activeLeg;
    const flight = FLIGHTS[leg];
    state.addedLegs[leg] = true;
    syncWalletButtonUI();
    showToast(`Added to Apple Wallet · ${flight.flightNumber}`);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (state.isScannerBoosted) {
        setScannerBoost(false);
        barcodeBoostBtn.focus();
      } else if (state.isFlipped) {
        setPassFlipped(false, flipPassBtn);
      }
    }
  });

  renderFlightData('outbound', false);
})();
