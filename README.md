# Forma Studio — Cinematic Architectural Visualization

> **Cinematic imagery for architects and developers — precise in form, quiet in tone.**

An interactive, high-fidelity 3D architectural visualization web experience built with **Three.js**, **GLSL Shaders**, **GSAP**, and the **Web Audio API**. The project showcases a traditional timber pavilion resting across still water at winter blue hour with dynamic camera choreography, localized wireframe hover analysis, progressive drawing assembly, and a procedural winter soundscape.

**🗓️ Project created on:** October 31, 2026

---

## 📸 Visual Showcase

|                     Finished Architectural Render                     |                     Blueprint CAD Structural Study                      |
| :-------------------------------------------------------------------: | :---------------------------------------------------------------------: |
| ![Finished Architectural Render](./public/images/render_finished.jpg) | ![Blueprint CAD Structural Study](./public/images/render_blueprint.jpg) |

<p align="center">
  <img src="./public/images/axonometric_drawing.jpg" alt="Axonometric Exploded Structural Study" width="85%" />
  <br>
  <em>Exploded Axonometric Structural Study & Progressive Floor Plan Assembly</em>
</p>

---

## 🛠️ Technology Stack

| Technology           | Purpose                                                                                                                                        |
| :------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| **Three.js (r187)**  | 3D WebGL scene graph, GLTF 2.0 asset loader, perspective camera, tone mapping                                                                  |
| **GLSL Shaders**     | Custom vertex-displaced animated ripple water shader, multi-depth snowfall particle system, localized wireframe shader                         |
| **GSAP (GreenSock)** | Cinematic camera interpolation, easing curve transitions (`power3.inOut`), UI animations                                                       |
| **Web Audio API**    | Pure procedural winter atmospheric sound generator (pink noise arctic wind, sub-bass drone, water laps, transition whoosh, harmonic chime SFX) |
| **Vite 8**           | Modern lightning-fast build tooling and local development server                                                                               |
| **HTML5 & CSS3**     | Editorial glassmorphism typography (Cinzel & Plus Jakarta Sans), responsive layouts, custom architectural crosshair cursor                     |

---

## ✨ Key Features & Architectural Capabilities

### 1. Cinematic 3D Winter Pavilion Hero

- **Preserved Model Integrity**: Preserves building architecture, materials, timber joinery, and snow-covered gables from `3d model.glb`.
- **Animated Water Plane**: Custom vertex-displaced GLSL water shader with multi-frequency ripples, deep midnight blue absorption, specular highlights, and warm lantern reflection bounce.
- **1,600-Flake Snowfall Particle System**: Multi-tier depth particle system with randomized fall speeds, wind gusts, and soft circular alpha falloff that keeps falling continuously even when the camera rests.
- **Atmospheric Lighting**: Slate-blue ambient lighting, directional overcast key light with soft PCF shadows, icy-cyan rim highlights on roof ridges, and 2800K warm interior lantern glows.

### 2. Five Scroll-Triggered Camera Transitions

A deliberate scroll gesture smoothly drives the camera between 5 tailored architectural perspectives over 1.35s with GSAP `power3.inOut`:

1. **01 Approach**: Classic three-quarter elevated approach across the frozen lake.
2. **02 Reflection**: Low waterline perspective (`y = 0.12m`) capturing specular symmetry.
3. **03 Roof Layers**: Diagonal rise examining the interlocking timber bracket joinery and curved snow eaves.
4. **04 Elevated**: High top-down vantage point (`y = 2.35m`, ~65°) revealing geometric roof rhythm.
5. **05 Composition**: Frames the building within the right 60% of the viewport, leaving the left open for editorial text before scrolling into extended sections.

- **Momentum Protection**: Wheel gesture debouncing and cooldown prevent trackpad momentum from accidentally skipping stages.
- **Multi-Input Support**: Clickable Views HUD panel, bottom gesture pill (`< >`), touch swipe gestures, and keyboard arrow keys (`↑` / `↓`).

### 3. Interactive Tectonic Wireframe & Headline Scanning

- **Localized Wireframe Hover**: Raycasting projects the cursor onto the 3D model, activating a custom shader with a feathered radial mask that reveals glowing icy-cyan wireframe geometry (`#38efdf`) around the cursor alongside real-time 3D-to-2D screen reticle tracking and distance telemetry.
- **Headline Scanning Beam**: Hovering over the main headline (`Architecture, held in winter light.`) executes a 1.45s luminous band scan across the letterforms with debounce cooldown.
- **Cursor Parallax**: Smooth lerp damping seamlessly blends subtle camera parallax depth based on pointer coordinates.

### 4. Section 1: "From Structure to Atmosphere"

- **Split Composition**: Technical architectural visualization on the left and studio philosophy + 3 services on the right (_01 Architectural Imagery_, _02 Cinematic Films_, _03 Interactive Experiences_).
- **Top-to-Bottom Scroll Reveal**: An aligned glowing cyan laser scanning boundary unmasks the photorealistic render over the blueprint CAD line drawing in sync with scroll position.
- **Interactive Architectural Pins**: Pins highlight technical nodes (_Tectonic Eaves_, _Shoji Glow_, _Still Waterline_) with pointer parallax.

### 5. Section 2: "Inside the Design"

- **Progressive Axonometric Assembly**: Sticky drawing frame featuring an exploded axonometric study with animated SVG layers that progressively assemble as the user scrolls:
  - _Phase 01 (Concept)_: Water foundation piles & datum grid.
  - _Phase 02 (Material)_: Hinoki cypress post-and-beam structural frame.
  - _Phase 03 (Light)_: Shoji screens & sliding apertures.
  - _Phase 04 (Experience)_: Tatami mat layout & sunken hearth (_Irori_).
- **Interactive Hotspots**: Clickable nodes revealing detailed technical notes on hover and focus.

### 6. Procedural Winter Soundscape & SFX Engine

- Zero external audio files required — fully synthesized via **Web Audio API**:
  - Filtered pink noise wind whistling through timber slats.
  - Sub-bass slate-blue resonant drone.
  - Random periodic water lapping.
  - Cinematic whoosh on camera stage changes.
  - Harmonic crystal chime on model hover.
- Sound toggle button with animated equalizer bars in the header.

### 7. Footer & Contact Integration

- _"Let’s Shape Your Next Vision"_ with working section links, studio contacts (Tokyo & Zurich), direct email (`inquiry@formastudio.arch`), interactive modal drawer, and smooth back-to-top action.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.0 or higher recommended)
- `npm` or `pnpm`

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/TuNguyen229VN/temple-3d-vibecode.git
   cd temple-3d-vibecode
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the local development server:**

   ```bash
   npm run dev
   ```

   Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/) in your browser.

4. **Build for production:**
   ```bash
   npm run build
   ```
   The compiled production assets will be generated in the `dist/` directory.

---

## 📁 Project Structure

```text
temple-threejs/
├── public/
│   ├── images/
│   │   ├── axonometric_drawing.jpg    # Axonometric drawing asset
│   │   ├── render_blueprint.jpg       # Blueprint CAD line drawing
│   │   └── render_finished.jpg        # Photorealistic finished render
│   └── models/
│       └── temple.glb                 # 3D GLTF Pavilion model
├── src/
│   ├── audio.js                       # Procedural Web Audio API sound engine & SFX
│   ├── axonometricStudy.js            # Section 2 progressive drawing & hotspot controller
│   ├── blueprintReveal.js             # Section 1 scroll-driven scanline reveal
│   ├── cursor.js                      # Architectural inspection cursor & telemetry HUD
│   ├── main.js                        # Main application orchestrator & gesture handlers
│   ├── scanlineEffect.js              # Headline luminous scanline beam effect
│   ├── scene.js                       # Three.js 3D winter hero, GLSL water & snow shaders
│   ├── stages.js                      # 5 Camera stage parameters & editorial copy
│   └── style.css                      # Design tokens, typography & responsive layouts
├── index.html                         # Semantic HTML5 entry
├── package.json                       # Dependencies & build scripts
├── vite.config.js                     # Vite build configuration
└── README.md                          # Project documentation
```

---

## 📄 License

MIT License. Created for Forma Studio architectural visualization.
