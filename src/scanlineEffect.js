// Forma Studio - Headline Scanline Effect
// Runs a 1.4s luminous band scan across letterforms with outlines and scan lines, debounced against restarts

export function setupHeadlineScan(headlineElement) {
  if (!headlineElement) return;

  let isScanning = false;
  let cooldown = false;

  headlineElement.classList.add('scan-ready');

  const triggerScan = () => {
    if (isScanning || cooldown) return;
    isScanning = true;
    cooldown = true;

    headlineElement.classList.add('is-scanning');

    setTimeout(() => {
      headlineElement.classList.remove('is-scanning');
      isScanning = false;
    }, 1450); // 1.45s scan duration

    // Cooldown prevents repeated restarts between individual letters
    setTimeout(() => {
      cooldown = false;
    }, 2000);
  };

  headlineElement.addEventListener('mouseenter', triggerScan);
  headlineElement.addEventListener('pointerenter', triggerScan);
}
