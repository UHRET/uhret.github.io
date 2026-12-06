(() => {
  const area = document.querySelector("[data-fenix]");
  const launch = area.querySelector("[data-game-launch]");
  const mount = area.querySelector("[data-game-mount]");
  const error = area.querySelector("[data-game-error]");
  let loading = false;

  launch.hidden = false;
  launch.addEventListener("click", async event => {
    const button = event.target.closest("[data-play]");
    if (!button || loading) return;
    loading = true;
    const lang = button.dataset.play;
    error.lang = lang;
    error.textContent = lang === "tr" ? "Oyun yükleniyor…" : "Loading game…";

    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = "/assets/css/fenix-game.css";
    const styled = new Promise((resolve, reject) => {
      style.onload = resolve;
      style.onerror = reject;
    });
    document.head.append(style);

    try {
      const [{ play }] = await Promise.all([import("/assets/js/fenix-game.mjs"), styled]);
      error.textContent = "";
      launch.hidden = true;
      play(mount, lang, () => {
        style.remove();
        launch.hidden = false;
        button.focus();
      });
    } catch {
      style.remove();
      mount.replaceChildren();
      launch.hidden = false;
      error.textContent = lang === "tr" ? "Oyun yüklenemedi." : "The game could not load.";
    } finally {
      loading = false;
    }
  });
})();
