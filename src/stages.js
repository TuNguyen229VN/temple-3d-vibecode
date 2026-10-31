// Forma Studio - 5 Hero Camera Stages & Editorial Content

export const stages = [
  {
    id: 1,
    name: "01 APPROACH",
    title: "Three-Quarter Approach",
    badge: "WINTER EXHIBIT — 2026 / LIVE VIEW 01 / WATER",
    headlineHtml: `Architecture, <span class="italic-accent">held in winter</span> <span class="vermilion-accent">light.</span>`,
    subhead: "Cinematic imagery for architects and developers — precise in form, quiet in tone.",
    narrative: "A timber pavilion rests across still water at blue hour; the first frost of form, light and setting.",
    // Three.js Camera Parameters
    camPos: { x: 2.1, y: 0.72, z: 2.3 },
    target: { x: 0.0, y: 0.44, z: 0.0 },
    fov: 38,
    telemetry: {
      elevation: "+14.2m",
      waterLevel: "-0.40m",
      ambient: "2820K",
      reflection: "88.4%",
      grid: "GRID A-04",
      status: "STABLE",
      azimuth: "142°"
    }
  },
  {
    id: 2,
    name: "02 REFLECTION",
    title: "Low Waterline Reflection",
    badge: "WINTER EXHIBIT — 2026 / LIVE VIEW 02 / STILLNESS",
    headlineHtml: `Stillness <span class="italic-accent">upon the</span> <span class="cyan-accent">waterline.</span>`,
    subhead: "Specular blue hour reflections cast upon frozen ripples, capturing stillness in every facet.",
    narrative: "Subtle water displacement reveals the mirror symmetry of vermilion timber against slate ice.",
    // Low reflection view: camera close to water surface
    camPos: { x: 1.35, y: 0.12, z: 1.7 },
    target: { x: 0.0, y: 0.38, z: 0.0 },
    fov: 42,
    telemetry: {
      elevation: "+0.15m",
      waterLevel: "-0.40m",
      ambient: "2740K",
      reflection: "94.8%",
      grid: "GRID A-02",
      status: "SPECULAR",
      azimuth: "155°"
    }
  },
  {
    id: 3,
    name: "03 ROOF LAYERS",
    title: "Diagonal Rise Across Eaves",
    badge: "WINTER EXHIBIT — 2026 / LIVE VIEW 03 / TECTONICS",
    headlineHtml: `Crafted <span class="italic-accent">timber & frost</span> <span class="vermilion-accent">eaves.</span>`,
    subhead: "Traditional bracket joinery meets winter snow caps in pure architectural rhythm.",
    narrative: "Layered cedar shingles gather powdery snow along sweeping curved gables and cantilevered overhangs.",
    // Diagonal rise across roof layers
    camPos: { x: -1.05, y: 0.88, z: 1.15 },
    target: { x: -0.08, y: 0.58, z: 0.08 },
    fov: 36,
    telemetry: {
      elevation: "+9.6m",
      waterLevel: "-0.40m",
      ambient: "2680K",
      reflection: "42.1%",
      grid: "GRID B-07",
      status: "STRUCTURAL",
      azimuth: "218°"
    }
  },
  {
    id: 4,
    name: "04 ELEVATED",
    title: "Elevated Near-Top-Down",
    badge: "WINTER EXHIBIT — 2026 / LIVE VIEW 04 / PLANAR",
    headlineHtml: `Geometry <span class="italic-accent">from above</span> <span class="cyan-accent">the frost.</span>`,
    subhead: "Orthographic clarity reveals the rhythmic cedar shingle tiers and environmental envelope.",
    narrative: "From steep vantage, the axial discipline of the pavilion grounds itself amidst cold ripples.",
    // High angle top-down view
    camPos: { x: 0.45, y: 2.35, z: 1.15 },
    target: { x: 0.0, y: 0.40, z: 0.0 },
    fov: 34,
    telemetry: {
      elevation: "+28.0m",
      waterLevel: "-0.40m",
      ambient: "2600K",
      reflection: "68.2%",
      grid: "GRID C-01",
      status: "TOP-DOWN",
      azimuth: "310°"
    }
  },
  {
    id: 5,
    name: "05 COMPOSITION",
    title: "Final Architectural Composition",
    badge: "WINTER EXHIBIT — 2026 / LIVE VIEW 05 / COMPOSITION",
    headlineHtml: `Forma <span class="italic-accent">Studio</span> — <span class="vermilion-accent">Built for vision.</span>`,
    subhead: "Elevating unbuilt architecture into unforgettable cinematic realities for visionaries.",
    narrative: "Framed prominently to the right, balancing technical precision with editorial composure.",
    // Final composition: offset so the building is prominently in the right 60% of viewport
    camPos: { x: -1.75, y: 0.76, z: 2.45 },
    target: { x: -0.42, y: 0.46, z: 0.0 },
    fov: 37,
    telemetry: {
      elevation: "+15.8m",
      waterLevel: "-0.40m",
      ambient: "2800K",
      reflection: "86.0%",
      grid: "GRID D-05",
      status: "FRAMED",
      azimuth: "185°"
    }
  }
];
