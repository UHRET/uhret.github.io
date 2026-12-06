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
