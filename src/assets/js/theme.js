// Run before the stylesheet so saved preferences apply at first paint.
(() => {
  const root = document.documentElement;
  const key = "uhret-theme";
  const apply = value => {
    if (value === "light" || value === "dark") root.dataset.theme = value;
    else delete root.dataset.theme;
  };

  let storage;
  try {
    storage = window.localStorage;
    apply(storage.getItem(key));
  } catch {
    // The selector can still change the current page.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const picker = document.querySelector(".theme-picker");
    const choices = [...picker.querySelectorAll("input")];
    const sync = () => {
      const selected = root.dataset.theme || "system";
      for (const choice of choices) choice.checked = choice.value === selected;
    };
    sync();
    picker.addEventListener("change", event => {
      apply(event.target.value);
      try {
        if (root.dataset.theme) storage?.setItem(key, root.dataset.theme);
        else storage?.removeItem(key);
      } catch {
        // Keep the current page usable without storage.
      }
    });
    window.addEventListener("storage", event => {
      if (event.storageArea !== storage || (event.key !== key && event.key !== null)) return;
      apply(event.newValue);
      sync();
    });
    picker.removeAttribute("inert");
  }, { once: true });
})();

// Istanbul midnight boundaries, inclusive start and exclusive end.
(() => {
  const snow = { from: "2026-12-30", until: "2027-01-08", preference: "uhret-snow", enabled: true };
  const midnight = day => Date.parse(day + "T00:00:00+03:00");
  const start = midnight(snow.from);
  const end = midnight(snow.until);
  if (Date.now() >= end) return;
  const key = snow.preference;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let timer, button, layer, choice, manual;
  try { choice = localStorage.getItem(key); } catch {}

  function update() {
    clearTimeout(timer);
    const now = Date.now();
    const season = now >= start && now < end;
    root.toggleAttribute("data-winter", season);
    if (now < end) timer = setTimeout(update, Math.min((season ? end : start) - now, 2147483647));
    if (!button) return;
    const on = season && (manual ?? (!reduced.matches && (choice ? choice === "on" : snow.enabled)));
    button.setAttribute("aria-pressed", on);
    button.title = on ? button.dataset.off : button.dataset.on;
    button.setAttribute("aria-label", button.title);
    if (on && !layer) {
      layer = document.createElement("div");
      layer.className = "snow";
      layer.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 18; i++) {
        const flake = document.createElement("i");
        flake.style.cssText = `left:${(i * 37 + 3) % 100}%;animation-duration:${12 + i % 7}s;animation-delay:-${i * 3.7}s`;
        layer.append(flake);
      }
      document.body.append(layer);
    }
    if (layer) {
      layer.hidden = !on;
      layer.classList.toggle("paused", document.hidden);
    }
  }
  update();
  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector(".snow-toggle");
    button.onclick = () => {
      manual = button.getAttribute("aria-pressed") !== "true";
      choice = manual ? "on" : "off";
      try { localStorage.setItem(key, choice); } catch {}
      update();
    };
    reduced.onchange = () => { manual = undefined; update(); };
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    window.addEventListener("storage", event => {
      if (event.key === key || event.key === null) {
        choice = event.newValue;
        manual = undefined;
        update();
      }
    });
    update();
  }, { once: true });
})();
