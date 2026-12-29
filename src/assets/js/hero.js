// Pointer events drive only the markers; the shared frame keeps the mascot stationary.
(() => {
  const frame = document.querySelector(".hero-frame");
  const markers = frame.querySelector(".orbit-markers");
  const motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let pending = 0;
  let x, y;

  function reset() {
    cancelAnimationFrame(pending);
    pending = 0;
    markers.style.removeProperty("--angle");
  }

  frame.addEventListener("pointermove", event => {
    if (!motion.matches || event.pointerType !== "mouse" || document.hidden) return;
    x = event.clientX;
    y = event.clientY;
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      const { left, top, width, height } = frame.getBoundingClientRect();
      const dx = x - (left + width / 2);
      const dy = y - (top + height / 2);
      if (Math.hypot(dx, dy) < 12) return;
      // A direct transform turns equivalent angles into the same visual position at ±π.
      markers.style.setProperty("--angle", Math.atan2(dx, -dy) + "rad");
    });
  }, { passive: true });
  motion.addEventListener("change", reset);
  document.addEventListener("visibilitychange", reset);
})();
