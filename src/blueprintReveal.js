// Forma Studio - Section 1: From Structure to Atmosphere
// Top-to-bottom scroll-driven progressive reveal: Outlines -> Materials -> Finished Visualization

export class BlueprintReveal {
  constructor(sectionElement) {
    this.section = sectionElement;
    this.visualContainer = this.section.querySelector('.reveal-stage');
    this.finishedLayer = this.section.querySelector('.layer-finished');
    this.laserLine = this.section.querySelector('.reveal-laser-line');
    this.telemetryReadout = this.section.querySelector('.laser-telemetry');
    this.annotations = this.section.querySelectorAll('.arch-pin');

    this.revealProgress = 0;
    this.targetProgress = 0;
    this.isTicking = false;

    this.init();
  }

  init() {
    window.addEventListener('scroll', this.onScroll.bind(this), { passive: true });
    
    // Pointer parallax on the visualization frame
    if (this.visualContainer) {
      this.visualContainer.addEventListener('pointermove', (e) => {
        const rect = this.visualContainer.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        this.visualContainer.style.setProperty('--parallax-x', `${px * 16}px`);
        this.visualContainer.style.setProperty('--parallax-y', `${py * 12}px`);
      });

      this.visualContainer.addEventListener('pointerleave', () => {
        this.visualContainer.style.setProperty('--parallax-x', '0px');
        this.visualContainer.style.setProperty('--parallax-y', '0px');
      });
    }

    this.update();
  }

  onScroll() {
    const rect = this.section.getBoundingClientRect();
    const windowH = window.innerHeight;

    // Calculate progression through the section
    // Starts when section top reaches 70% of viewport, finishes when section bottom is near center
    const totalDist = rect.height - windowH * 0.4;
    const currentDist = -rect.top + windowH * 0.35;
    const progress = Math.max(0, Math.min(1, currentDist / totalDist));

    this.targetProgress = progress;

    if (!this.isTicking) {
      requestAnimationFrame(this.render.bind(this));
      this.isTicking = true;
    }
  }

  render() {
    this.revealProgress += (this.targetProgress - this.revealProgress) * 0.15;

    const p = this.revealProgress;
    const percent = (p * 100).toFixed(2);

    if (this.finishedLayer) {
      this.finishedLayer.style.clipPath = `polygon(0 0, 100% 0, 100% ${percent}%, 0 ${percent}%)`;
    }

    if (this.laserLine) {
      this.laserLine.style.top = `${percent}%`;
      this.laserLine.style.opacity = p > 0.01 && p < 0.99 ? '1' : '0.2';
    }

    if (this.telemetryReadout) {
      const elevation = (12.4 * (1 - p)).toFixed(1);
      this.telemetryReadout.textContent = `Y: +${elevation}m / ${Math.round(p * 100)}% REVEAL`;
    }

    // Toggle active annotations based on reveal height
    this.annotations.forEach((pin) => {
      const pinY = parseFloat(pin.dataset.pinY || 50);
      if (pinY <= p * 100 + 5) {
        pin.classList.add('is-revealed');
      } else {
        pin.classList.remove('is-revealed');
      }
    });

    if (Math.abs(this.targetProgress - this.revealProgress) > 0.001) {
      requestAnimationFrame(this.render.bind(this));
    } else {
      this.isTicking = false;
    }
  }

  update() {
    this.onScroll();
  }
}
