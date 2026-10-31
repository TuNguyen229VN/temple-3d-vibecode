// Forma Studio - Custom Architectural Inspection Cursor

export class ArchitecturalCursor {
  constructor() {
    this.cursorEl = null;
    this.dotEl = null;
    this.ringEl = null;
    this.labelEl = null;
    this.coordsEl = null;
    this.bracketEls = [];

    this.pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.isActive = true;
    this.state = 'default'; // default | hover | inspect | link

    this.init();
  }

  init() {
    // Check if touch device
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.isActive = false;
      return;
    }

    const container = document.createElement('div');
    container.id = 'arch-cursor';
    container.innerHTML = `
      <div class="cursor-crosshair"></div>
      <div class="cursor-ring"></div>
      <div class="cursor-dot"></div>
      <div class="cursor-hud">
        <span class="cursor-tag">NAV</span>
        <span class="cursor-coords">00.00 / 00.00</span>
      </div>
      <div class="cursor-bracket bracket-tl"></div>
      <div class="cursor-bracket bracket-tr"></div>
      <div class="cursor-bracket bracket-bl"></div>
      <div class="cursor-bracket bracket-br"></div>
    `;

    document.body.appendChild(container);

    this.cursorEl = container;
    this.ringEl = container.querySelector('.cursor-ring');
    this.labelEl = container.querySelector('.cursor-tag');
    this.coordsEl = container.querySelector('.cursor-coords');

    window.addEventListener('pointermove', this.onPointerMove.bind(this));
    window.addEventListener('pointerdown', () => this.setState('active'));
    window.addEventListener('pointerup', () => this.setState('default'));

    this.render();
  }

  onPointerMove(e) {
    this.target.x = e.clientX;
    this.target.y = e.clientY;

    if (this.coordsEl) {
      const normX = ((e.clientX / window.innerWidth) * 100).toFixed(1);
      const normY = ((e.clientY / window.innerHeight) * 100).toFixed(1);
      this.coordsEl.textContent = `X:${normX} Y:${normY}`;
    }
  }

  setState(state, customLabel = null) {
    if (!this.cursorEl) return;
    this.state = state;
    this.cursorEl.className = `cursor-state-${state}`;

    if (customLabel && this.labelEl) {
      this.labelEl.textContent = customLabel;
    } else if (this.labelEl) {
      switch (state) {
        case 'inspect':
          this.labelEl.textContent = 'INSPECT';
          break;
        case 'action':
          this.labelEl.textContent = 'VIEW';
          break;
        case 'scroll':
          this.labelEl.textContent = 'STAGE';
          break;
        case 'sound':
          this.labelEl.textContent = 'AUDIO';
          break;
        default:
          this.labelEl.textContent = 'ARCH';
      }
    }
  }

  setInspectMode(active, data = null) {
    if (!this.cursorEl) return;
    if (active) {
      this.setState('inspect');
      if (data && data.distance) {
        this.coordsEl.textContent = `DIST ${data.distance}m`;
      }
    } else if (this.state === 'inspect') {
      this.setState('default');
    }
  }

  render() {
    if (!this.isActive || !this.cursorEl) return;

    // Smooth lerp
    this.pos.x += (this.target.x - this.pos.x) * 0.22;
    this.pos.y += (this.target.y - this.pos.y) * 0.22;

    this.cursorEl.style.transform = `translate3d(${this.pos.x}px, ${this.pos.y}px, 0)`;

    requestAnimationFrame(this.render.bind(this));
  }
}
