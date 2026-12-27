(() => {
  'use strict';

  const TOTAL_STEPS = 3;

  const onboardingFlow = document.getElementById('onboardingFlow');
  const completionView = document.getElementById('completionView');
  const slidesViewport = document.getElementById('slidesViewport');
  const slidesTrack = document.getElementById('slidesTrack');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const paginationInner = document.getElementById('paginationInner');
  const stepNumber = document.getElementById('stepNumber');
  const dotButtons = Array.from(document.querySelectorAll('.dot-btn'));

  const backBtn = document.getElementById('backBtn');
  const skipBtn = document.getElementById('skipBtn');
  const nextBtn = document.getElementById('nextBtn');
  const splitControls = document.getElementById('splitControls');
  const getStartedBtn = document.getElementById('getStartedBtn');
  const replayBtn = document.getElementById('replayBtn');

  const completionTitle = document.getElementById('completionTitle');
  const completionCopy = document.getElementById('completionCopy');
  const liveAnnouncer = document.getElementById('liveAnnouncer');

  let currentStep = 1;
  let isComplete = false;

  // Touch / pointer swipe tracking
  let pointerStartX = null;
  let pointerStartY = null;
  let activePointerId = null;

  function formatStep(step) {
    return step < 10 ? `0${step}` : String(step);
  }

  function announce(message) {
    if (!liveAnnouncer) return;
    liveAnnouncer.textContent = '';
    requestAnimationFrame(() => {
      liveAnnouncer.textContent = message;
    });
  }

  function renderStep(step, shouldAnnounce = true) {
    currentStep = Math.max(1, Math.min(TOTAL_STEPS, step));

    // GPU-accelerated track shift
    slidesTrack.style.setProperty('--step-index', String(currentStep - 1));

    // Update slides
    slides.forEach((slide, index) => {
      const slideStep = index + 1;
      const active = slideStep === currentStep;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    // Update pagination badge & dots
    paginationInner.dataset.activeStep = String(currentStep);
    stepNumber.textContent = formatStep(currentStep);

    dotButtons.forEach((dot, index) => {
      const dotStep = index + 1;
      const active = dotStep === currentStep;
      dot.classList.toggle('is-active', active);
      if (active) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    // Back button visible on steps 2 and 3
    backBtn.hidden = currentStep === 1 || isComplete;

    // Bottom action hierarchy: Skip/Next on steps 1–2, GET STARTED on step 3
    const isFinalStep = currentStep === TOTAL_STEPS;
    splitControls.hidden = isFinalStep;
    getStartedBtn.hidden = !isFinalStep;

    if (shouldAnnounce) {
      const activeCopy = slides[currentStep - 1]?.querySelector('.slide-copy')?.textContent || '';
      announce(`Step ${currentStep} of ${TOTAL_STEPS}: ${activeCopy}`);
    }
  }

  function showCompletion(skipped = false) {
    isComplete = true;
    onboardingFlow.hidden = true;
    backBtn.hidden = true;
    completionView.hidden = false;

    if (skipped) {
      completionTitle.textContent = 'Welcome home';
      completionCopy.textContent =
        'You skipped the walkthrough. Everything is ready whenever you want to connect your devices.';
    } else {
      completionTitle.textContent = 'Your home is ready';
      completionCopy.textContent =
        'Devices are synced and instant incident alerts are enabled across your home.';
    }

    announce(`${completionTitle.textContent}. ${completionCopy.textContent}`);
    replayBtn.focus({ preventScroll: true });
  }

  function replayOnboarding() {
    isComplete = false;
    completionView.hidden = true;
    onboardingFlow.hidden = false;
    renderStep(1, true);
    nextBtn.focus({ preventScroll: true });
  }

  function goNext() {
    if (isComplete) return;
    if (currentStep < TOTAL_STEPS) {
      renderStep(currentStep + 1);
    }
  }

  function goBack() {
    if (isComplete) return;
    if (currentStep > 1) {
      renderStep(currentStep - 1);
    }
  }

  // Button listeners
  nextBtn.addEventListener('click', goNext);
  backBtn.addEventListener('click', goBack);
  skipBtn.addEventListener('click', () => showCompletion(true));
  getStartedBtn.addEventListener('click', () => showCompletion(false));
  replayBtn.addEventListener('click', replayOnboarding);

  dotButtons.forEach((dot) => {
    dot.addEventListener('click', () => {
      if (isComplete) return;
      const targetStep = Number(dot.dataset.stepTarget);
      if (Number.isInteger(targetStep) && targetStep >= 1 && targetStep <= TOTAL_STEPS) {
        renderStep(targetStep);
      }
    });
  });

  // Keyboard navigation
  document.addEventListener('keydown', (event) => {
    if (isComplete) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goBack();
    } else if (event.key === 'Home') {
      event.preventDefault();
      renderStep(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      renderStep(TOTAL_STEPS);
    }
  });

  // Swipe gestures via Pointer Events (works for touch & pen)
  slidesViewport.addEventListener('pointerdown', (event) => {
    if (isComplete || event.button !== 0) return;
    activePointerId = event.pointerId;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
  });

  slidesViewport.addEventListener('pointerup', (event) => {
    if (
      isComplete ||
      activePointerId !== event.pointerId ||
      pointerStartX === null ||
      pointerStartY === null
    ) {
      return;
    }

    const dx = event.clientX - pointerStartX;
    const dy = event.clientY - pointerStartY;
    activePointerId = null;
    pointerStartX = null;
    pointerStartY = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        goNext();
      } else {
        goBack();
      }
    }
  });

  slidesViewport.addEventListener('pointercancel', () => {
    activePointerId = null;
    pointerStartX = null;
    pointerStartY = null;
  });

  // Initialize Step 1 without intrusive announcement on initial load
  renderStep(1, false);
})();
