// Forma Studio - Section 2: Inside the Design
// Progressive architectural drawing assembly: Boundaries -> Structure -> Partitions -> Furniture -> Hotspots

export class AxonometricStudy {
  constructor(sectionElement) {
    this.section = sectionElement;
    this.svgContainer = this.section.querySelector('.axon-svg-wrap');
    this.processSteps = this.section.querySelectorAll('.process-card');
    this.hotspots = this.section.querySelectorAll('.arch-hotspot');
    this.tooltip = this.section.querySelector('.hotspot-tooltip');

    this.layers = {
      concept: this.section.querySelector('#layer-concept'),
      material: this.section.querySelector('#layer-material'),
      light: this.section.querySelector('#layer-light'),
      experience: this.section.querySelector('#layer-experience'),
      annotations: this.section.querySelector('#layer-annotations')
    };

    this.currentStep = 0;
    this.init();
  }

  init() {
    window.addEventListener('scroll', this.onScroll.bind(this), { passive: true });

    // Setup interactive hotspots
    this.hotspots.forEach((hs) => {
      const showTooltip = () => {
        const title = hs.dataset.title;
        const desc = hs.dataset.desc;
        const coords = hs.dataset.coords || '';

        if (this.tooltip) {
          this.tooltip.innerHTML = `
            <div class="tooltip-header">
              <span class="tooltip-badge">SYSTEM NODE</span>
              <span class="tooltip-coords">${coords}</span>
            </div>
            <h4>${title}</h4>
            <p>${desc}</p>
          `;

          const rect = hs.getBoundingClientRect();
          const wrapRect = this.section.getBoundingClientRect();

          this.tooltip.style.left = `${rect.left - wrapRect.left + 24}px`;
          this.tooltip.style.top = `${rect.top - wrapRect.top - 10}px`;
          this.tooltip.classList.add('is-active');
        }
      };

      const hideTooltip = () => {
        if (this.tooltip) {
          this.tooltip.classList.remove('is-active');
        }
      };

      hs.addEventListener('mouseenter', showTooltip);
      hs.addEventListener('focus', showTooltip);
      hs.addEventListener('mouseleave', hideTooltip);
      hs.addEventListener('blur', hideTooltip);
    });

    this.onScroll();
  }

  onScroll() {
    const rect = this.section.getBoundingClientRect();
    const windowH = window.innerHeight;

    // Track scroll through section
    const startY = rect.top;
    const totalScroll = rect.height - windowH * 0.3;
    const progress = Math.max(0, Math.min(1, (-startY + windowH * 0.25) / totalScroll));

    // Determine active phase (0 to 4)
    const phase = Math.min(3, Math.floor(progress * 4));

    // Progressively reveal drawing layers
    if (this.layers.concept) {
      this.layers.concept.classList.toggle('is-visible', progress >= 0.05);
    }
    if (this.layers.material) {
      this.layers.material.classList.toggle('is-visible', progress >= 0.25);
    }
    if (this.layers.light) {
      this.layers.light.classList.toggle('is-visible', progress >= 0.50);
    }
    if (this.layers.experience) {
      this.layers.experience.classList.toggle('is-visible', progress >= 0.72);
    }
    if (this.layers.annotations) {
      this.layers.annotations.classList.toggle('is-visible', progress >= 0.82);
    }

    // Activate corresponding process step card
    this.processSteps.forEach((card, idx) => {
      if (idx === phase) {
        card.classList.add('is-active');
      } else {
        card.classList.remove('is-active');
      }
    });
  }
}
