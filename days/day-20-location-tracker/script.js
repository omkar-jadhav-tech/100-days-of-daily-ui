(() => {
    'use strict';

    const TARGETS = {
        adam: {
            id: 'adam',
            name: 'Alison Mcferry',
            street: '4103 Adam Street',
            originField: '4103 Adam Street',
            destField: '4245 Balfe Street',
            fromShort: 'Adam Street',
            destShort: 'Balfe Street',
            distance: '1.2 km',
            eta: '6 min',
            battery: '86%',
            signal: '5G · Good',
            coords: '53.3418° N, 6.2603° W',
            routePath: 'M 83 56 L 67 52 L 69 78 L 62 75 L 37 80 L 30 52',
            pan: { x: 0, y: 0, scale: 1 }
        },
        balfe: {
            id: 'balfe',
            name: 'Balfe Street Drop-off',
            street: '4245 Balfe Street',
            originField: '4103 Adam Street',
            destField: '4245 Balfe Street',
            fromShort: 'Adam Street',
            destShort: 'Balfe Street',
            distance: '0.0 km',
            eta: 'Arriving',
            battery: '94%',
            signal: '5G · Strong',
            coords: '53.3404° N, 6.2621° W',
            routePath: 'M 83 56 L 67 52 L 69 78 L 62 75 L 37 80 L 30 52',
            pan: { x: 6, y: 2, scale: 1.03 }
        },
        grafton: {
            id: 'grafton',
            name: 'Grafton Plaza Hub',
            street: '118 Grafton Quarter',
            originField: '4103 Adam Street',
            destField: '118 Grafton Plaza',
            fromShort: 'Adam Street',
            destShort: 'Grafton Plaza',
            distance: '0.8 km',
            eta: '4 min',
            battery: '79%',
            signal: 'LTE · Good',
            coords: '53.3426° N, 6.2591° W',
            routePath: 'M 83 56 L 69 36 L 50 24',
            pan: { x: 0, y: 5, scale: 1.03 }
        },
        camden: {
            id: 'camden',
            name: 'Camden Hub Courier',
            street: '74 Camden Row',
            originField: '4103 Adam Street',
            destField: '74 Camden Hub',
            fromShort: 'Adam Street',
            destShort: 'Camden Hub',
            distance: '0.5 km',
            eta: '3 min',
            battery: '91%',
            signal: '5G · Strong',
            coords: '53.3395° N, 6.2634° W',
            routePath: 'M 83 56 L 67 52 L 69 78',
            pan: { x: -4, y: -4, scale: 1.03 }
        }
    };

    const state = {
        activeTarget: 'adam',
        pingTimer: null
    };

    const mapCanvas = document.getElementById('mapCanvas');
    const activeRouteShadow = document.getElementById('activeRouteShadow');
    const activeRoutePath = document.getElementById('activeRoutePath');
    const mapPins = Array.from(document.querySelectorAll('.map-pin'));
    const beaconChips = Array.from(document.querySelectorAll('.beacon-chip'));
    const navButtons = Array.from(document.querySelectorAll('.nav-btn'));

    const backBtn = document.getElementById('backBtn');
    const searchBtn = document.getElementById('searchBtn');
    const pingBtn = document.getElementById('pingBtn');
    const pingStatus = document.getElementById('pingStatus');
    const navContextPill = document.getElementById('navContextPill');

    const fromInput = document.getElementById('fromInput');
    const destInput = document.getElementById('destInput');
    const cardOriginInput = document.getElementById('cardOriginInput');
    const cardDestInput = document.getElementById('cardDestInput');

    const personName = document.getElementById('personName');
    const personStreet = document.getElementById('personStreet');
    const metricDistance = document.getElementById('metricDistance');
    const metricEta = document.getElementById('metricEta');
    const metricBattery = document.getElementById('metricBattery');
    const metricSignal = document.getElementById('metricSignal');
    const metricCoords = document.getElementById('metricCoords');

    function animateRouteRedraw(pathData) {
        if (!activeRoutePath || !activeRouteShadow) return;
        activeRouteShadow.setAttribute('d', pathData);
        activeRoutePath.setAttribute('d', pathData);
        activeRoutePath.classList.add('is-animating');
        window.requestAnimationFrame(() => {
            window.setTimeout(() => {
                activeRoutePath.classList.remove('is-animating');
            }, 90);
        });
    }

    function showPingFeedback(message) {
        if (!pingStatus) return;
        pingStatus.textContent = message;
        pingStatus.classList.add('is-visible');

        const activePin = mapPins.find((pin) => pin.dataset.target === state.activeTarget);
        if (activePin) {
            activePin.classList.remove('is-pinging');
            void activePin.offsetWidth;
            activePin.classList.add('is-pinging');
        }

        if (state.pingTimer) {
            window.clearTimeout(state.pingTimer);
        }
        state.pingTimer = window.setTimeout(() => {
            pingStatus.classList.remove('is-visible');
            if (activePin) {
                activePin.classList.remove('is-pinging');
            }
        }, 3000);
    }

    function selectTarget(targetKey, options = {}) {
        const target = TARGETS[targetKey];
        if (!target) return;

        state.activeTarget = targetKey;

        mapPins.forEach((pin) => {
            const isMatch = pin.dataset.target === targetKey;
            pin.classList.toggle('is-active', isMatch);
            pin.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });

        beaconChips.forEach((chip) => {
            const isMatch = chip.dataset.target === targetKey;
            chip.classList.toggle('is-active', isMatch);
            chip.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });

        if (personName) personName.textContent = target.name;
        if (personStreet) personStreet.textContent = target.street;
        if (metricDistance) metricDistance.textContent = target.distance;
        if (metricEta) metricEta.textContent = target.eta;
        if (metricBattery) metricBattery.textContent = target.battery;
        if (metricSignal) metricSignal.textContent = target.signal;
        if (metricCoords) metricCoords.textContent = target.coords;

        if (!options.keepInputs) {
            if (fromInput) fromInput.value = target.fromShort;
            if (destInput) destInput.value = target.destShort;
            if (cardOriginInput) cardOriginInput.value = target.originField;
            if (cardDestInput) cardDestInput.value = target.destField;
        }

        animateRouteRedraw(target.routePath);

        if (mapCanvas && target.pan) {
            mapCanvas.style.transform = `translate3d(${target.pan.x}px, ${target.pan.y}px, 0) scale(${target.pan.scale})`;
        }

        if (options.feedback) {
            showPingFeedback(options.feedback);
        }
    }

    function handleCustomRouteUpdate() {
        const customFrom = (fromInput?.value || cardOriginInput?.value || 'Adam Street').trim();
        const customDest = (destInput?.value || cardDestInput?.value || 'Balfe Street').trim();

        if (fromInput && customFrom) fromInput.value = customFrom;
        if (destInput && customDest) destInput.value = customDest;
        if (cardOriginInput && customFrom) cardOriginInput.value = customFrom;
        if (cardDestInput && customDest) cardDestInput.value = customDest;

        const lowerDest = customDest.toLowerCase();
        if (lowerDest.includes('grafton')) {
            selectTarget('grafton', { keepInputs: true, feedback: `Route updated · ${customFrom} → ${customDest}` });
        } else if (lowerDest.includes('camden')) {
            selectTarget('camden', { keepInputs: true, feedback: `Route updated · ${customFrom} → ${customDest}` });
        } else if (lowerDest.includes('adam')) {
            selectTarget('adam', { keepInputs: true, feedback: `Centered on ${customFrom}` });
        } else {
            const wordWeight = Math.max(0.6, Math.min(4.8, ((customFrom.length + customDest.length) % 19) * 0.22 + 0.9));
            const etaMins = Math.max(3, Math.round(wordWeight * 4.5));
            if (metricDistance) metricDistance.textContent = `${wordWeight.toFixed(1)} km`;
            if (metricEta) metricEta.textContent = `${etaMins} min`;
            if (personStreet) personStreet.textContent = customFrom;
            animateRouteRedraw(TARGETS.adam.routePath);
            showPingFeedback(`Route updated · ${customFrom} → ${customDest}`);
        }
    }

    mapPins.forEach((pin) => {
        pin.addEventListener('click', () => {
            const key = pin.dataset.target;
            const target = TARGETS[key];
            selectTarget(key, {
                feedback: target ? `Focused · ${target.name}` : 'Target focused'
            });
        });
    });

    beaconChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const key = chip.dataset.target;
            const target = TARGETS[key];
            selectTarget(key, {
                feedback: target ? `Focused · ${target.name}` : 'Target focused'
            });
        });
    });

    if (pingBtn) {
        pingBtn.addEventListener('click', () => {
            if (mapCanvas) {
                mapCanvas.style.transform = 'translate3d(0, 0, 0) scale(1)';
            }
            showPingFeedback('Pinged · Last seen just now');
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', handleCustomRouteUpdate);
    }

    [fromInput, destInput, cardOriginInput, cardDestInput].forEach((inputEl) => {
        if (!inputEl) return;
        inputEl.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                handleCustomRouteUpdate();
            }
        });
    });

    if (cardOriginInput && fromInput) {
        cardOriginInput.addEventListener('input', () => {
            fromInput.value = cardOriginInput.value;
        });
        fromInput.addEventListener('input', () => {
            cardOriginInput.value = fromInput.value;
        });
    }

    if (cardDestInput && destInput) {
        cardDestInput.addEventListener('input', () => {
            destInput.value = cardDestInput.value;
        });
        destInput.addEventListener('input', () => {
            cardDestInput.value = destInput.value;
        });
    }

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            selectTarget('adam', { feedback: 'Reset to Alison Mcferry · Adam Street' });
        });
    }

    navButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            navButtons.forEach((b) => {
                b.classList.remove('is-active');
                b.removeAttribute('aria-current');
            });
            btn.classList.add('is-active');
            btn.setAttribute('aria-current', 'page');

            const context = btn.getAttribute('data-context');
            if (navContextPill && context) {
                navContextPill.textContent = context;
            }
        });
    });

    selectTarget('adam');
})();
