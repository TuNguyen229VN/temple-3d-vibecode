// Forma Studio - Main Application Controller
import { HeroScene } from './scene.js';
import { stages } from './stages.js';
import { soundEngine } from './audio.js';
import { ArchitecturalCursor } from './cursor.js';
import { setupHeadlineScan } from './scanlineEffect.js';
import { BlueprintReveal } from './blueprintReveal.js';
import { AxonometricStudy } from './axonometricStudy.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Custom Architectural Cursor
  const cursor = new ArchitecturalCursor();

  // 2. Initialize 3D Hero Scene
  const canvasContainer = document.getElementById('canvas-container');
  const heroScene = new HeroScene(canvasContainer);

  // 3. UI References
  const loaderOverlay = document.getElementById('loader-overlay');
  const loaderStatus = document.getElementById('loader-status');
  const loaderBar = document.getElementById('loader-bar');

  const heroBadgeText = document.getElementById('badge-text');
  const stageTag = document.getElementById('stage-tag');
  const heroHeadline = document.getElementById('hero-headline');
  const heroSubhead = document.getElementById('hero-subhead');
  const secondaryNarrative = document.getElementById('secondary-narrative');

  const telElevation = document.getElementById('tel-elevation');
  const telWater = document.getElementById('tel-water');
  const telAmbient = document.getElementById('tel-ambient');
  const telReflection = document.getElementById('tel-reflection');
  const telGrid = document.getElementById('tel-grid');
  const telStatus = document.getElementById('tel-status');

  const viewBtns = document.querySelectorAll('.view-nav-btn');
  const prevBtn = document.getElementById('prev-stage-btn');
  const nextBtn = document.getElementById('next-stage-btn');
  const exploreBtn = document.getElementById('btn-explore');

  const soundToggleBtn = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-label');

  const hoverHud = document.getElementById('building-hover-hud');
  const reticleTag = document.getElementById('reticle-tag');

  // 4. Loading Progress Handler
  heroScene.onLoadProgress = (percent) => {
    if (loaderBar) loaderBar.style.width = `${percent}%`;
    if (loaderStatus) loaderStatus.textContent = `COMPUTING TECTONICS ${percent}%`;

    if (percent >= 100) {
      setTimeout(() => {
        if (loaderOverlay) {
          loaderOverlay.classList.add('is-hidden');
        }
      }, 500);
    }
  };

  // 5. Setup Headline Scan Interaction
  setupHeadlineScan(heroHeadline);

  // 6. Stage Change Handler
  const updateUIForStage = (index, stage) => {
    if (heroBadgeText) heroBadgeText.textContent = stage.badge;
    if (stageTag) stageTag.textContent = `STAGE 0${stage.id} / 05 — ${stage.title.toUpperCase()}`;

    if (heroHeadline) {
      heroHeadline.innerHTML = stage.headlineHtml;
      setupHeadlineScan(heroHeadline);
    }
    if (heroSubhead) heroSubhead.textContent = stage.subhead;
    if (secondaryNarrative) secondaryNarrative.textContent = stage.narrative;

    if (stage.telemetry) {
      if (telElevation) telElevation.textContent = stage.telemetry.elevation;
      if (telWater) telWater.textContent = stage.telemetry.waterLevel;
      if (telAmbient) telAmbient.textContent = stage.telemetry.ambient;
      if (telReflection) telReflection.textContent = stage.telemetry.reflection;
      if (telGrid) telGrid.textContent = stage.telemetry.grid;
      if (telStatus) telStatus.textContent = stage.telemetry.status;
    }

    viewBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === index);
    });
  };

  heroScene.onStageChange = (stageIndex, targetStage) => {
    updateUIForStage(stageIndex, targetStage);
  };

  // 7. Clickable Views Panel
  viewBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const stageIdx = parseInt(e.currentTarget.dataset.stage, 10);
      heroScene.goToStage(stageIdx);
    });
  });

  // Prev / Next Buttons in Nav Pill
  if (prevBtn) {
    prevBtn.addEventListener('click', () => heroScene.prevStage());
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => heroScene.nextStage());
  }

  // Explore The Structure Action
  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => {
      // Jump to Stage 2 or 3 for close-up tectonics
      if (heroScene.currentStageIndex === 2) {
        heroScene.goToStage(1);
      } else {
        heroScene.goToStage(2);
      }
    });
  }

  // 8. 3D Hover & Reticle Feedback
  heroScene.onHoverUpdate = (hoverInfo) => {
    if (hoverInfo.active) {
      cursor.setInspectMode(true, hoverInfo);
      if (hoverHud) {
        hoverHud.classList.add('is-active');
        hoverHud.style.transform = `translate3d(${hoverInfo.screenX}px, ${hoverInfo.screenY}px, 0)`;
        if (reticleTag) {
          reticleTag.textContent = `DIST: ${hoverInfo.distance}m / TECTONIC`;
        }
      }
    } else {
      cursor.setInspectMode(false);
      if (hoverHud) {
        hoverHud.classList.remove('is-active');
      }
    }
  };

  // 9. Gesture & Momentum-Protected Wheel Navigation
  let isScrollLocked = false;
  let accumulatedDelta = 0;
  const DELTA_THRESHOLD = 45;

  const handleWheel = (e) => {
    const isAtTop = window.scrollY <= 10;

    // Only intercept when in Hero section
    if (!isAtTop) {
      return;
    }

    // If locked by active transition, consume event to prevent trackpad momentum skipping stages
    if (isScrollLocked || heroScene.isTransitioning) {
      if (e.cancelable) e.preventDefault();
      return;
    }

    accumulatedDelta += e.deltaY;

    if (accumulatedDelta > DELTA_THRESHOLD) {
      // Downward gesture
      accumulatedDelta = 0;
      if (heroScene.currentStageIndex < stages.length - 1) {
        if (e.cancelable) e.preventDefault();
        isScrollLocked = true;
        heroScene.nextStage();
        setTimeout(() => {
          isScrollLocked = false;
        }, 1300);
      } else {
        // At stage 5 (index 4): allow smooth natural flow into Section 1
        // Do not prevent default so user naturally scrolls down into content!
      }
    } else if (accumulatedDelta < -DELTA_THRESHOLD) {
      // Upward gesture
      accumulatedDelta = 0;
      if (heroScene.currentStageIndex > 0) {
        if (e.cancelable) e.preventDefault();
        isScrollLocked = true;
        heroScene.prevStage();
        setTimeout(() => {
          isScrollLocked = false;
        }, 1300);
      }
    }
  };

  window.addEventListener('wheel', handleWheel, { passive: false });

  // Touch Swipe Support
  let touchStartY = 0;
  window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (window.scrollY > 15) return;
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY - touchEndY;
    if (Math.abs(diff) > 40) {
      if (diff > 0 && heroScene.currentStageIndex < stages.length - 1) {
        heroScene.nextStage();
      } else if (diff < 0 && heroScene.currentStageIndex > 0) {
        heroScene.prevStage();
      }
    }
  }, { passive: true });

  // Keyboard Stage Navigation (Arrows / PageUp / PageDown)
  window.addEventListener('keydown', (e) => {
    if (window.scrollY > 30) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (heroScene.nextStage()) {
        e.preventDefault();
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (heroScene.prevStage()) {
        e.preventDefault();
      }
    }
  });

  // 10. Sound Control Toggle
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      const isEnabled = soundEngine.toggle();
      soundToggleBtn.classList.toggle('is-active', isEnabled);
      if (soundLabel) {
        soundLabel.textContent = isEnabled ? 'SOUND [ON]' : 'SOUND [OFF]';
      }
    });
  }

  // 11. Initialize Extended Sections
  const atmosphereSection = document.getElementById('section-atmosphere');
  if (atmosphereSection) {
    new BlueprintReveal(atmosphereSection);
  }

  const designSection = document.getElementById('section-design');
  if (designSection) {
    new AxonometricStudy(designSection);
  }

  // 12. Contact Modal & Inquiries
  const contactModal = document.getElementById('contact-modal');
  const openContactHeader = document.getElementById('open-contact-header');
  const openContactFooter = document.getElementById('open-contact-footer');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const contactForm = document.getElementById('contact-form');

  const openModal = () => {
    if (contactModal) {
      contactModal.classList.add('is-active');
      contactModal.setAttribute('aria-hidden', 'false');
    }
  };

  const closeModal = () => {
    if (contactModal) {
      contactModal.classList.remove('is-active');
      contactModal.setAttribute('aria-hidden', 'true');
    }
  };

  if (openContactHeader) openContactHeader.addEventListener('click', openModal);
  if (openContactFooter) openContactFooter.addEventListener('click', openModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

  if (contactModal) {
    contactModal.addEventListener('click', (e) => {
      if (e.target === contactModal) closeModal();
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you for contacting Forma Studio. We will review your project within 24 hours.');
      closeModal();
      contactForm.reset();
    });
  }

  // 13. Back to Top Button
  const backToTopBtn = document.getElementById('btn-back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      heroScene.goToStage(0);
    });
  }
});
