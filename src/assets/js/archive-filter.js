const archive = document.querySelector("[data-archive]");
const controls = archive.querySelector("[data-archive-filters]");
const search = controls.querySelector("[data-archive-search]");
const selects = [...controls.querySelectorAll("[data-archive-filter]")];
const options = controls.querySelector("[data-archive-options]");
const reset = controls.querySelector("[data-archive-reset]");
const items = [...archive.querySelectorAll("[data-archive-item]")];
const sections = [...archive.querySelectorAll("[data-archive-group]")];
const status = controls.querySelector("[data-archive-results]");
const normalize = value => value.toLocaleLowerCase(document.documentElement.lang)
  .normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i").trim();

function applyFilters(announce = true) {
  const query = normalize(search.value);
  const active = Boolean(search.value || selects.some(select => select.value));
  let count = 0;
  for (const item of items) {
    item.hidden = !normalize(item.dataset.name).includes(query) || selects.some(select => {
      const values = item.getAttribute("data-" + select.dataset.archiveFilter).split(" ");
      return select.value && !values.includes(select.value);
    });
    if (!item.hidden) count++;
  }
  for (const section of sections) section.hidden = !section.querySelector("[data-archive-item]:not([hidden])");
  reset.hidden = !active;
  if (announce) status.textContent = count === 0 ? status.dataset.empty
    : count === 1 ? status.dataset.one : status.dataset.many.replace("{count}", count);
}

if (options) {
  const desktop = matchMedia("(min-width: 901px)");
  const setDisclosure = () => { options.open = desktop.matches; };
  desktop.addEventListener("change", setDisclosure);
  setDisclosure();
}
controls.addEventListener("input", () => applyFilters());
controls.addEventListener("submit", event => event.preventDefault());
controls.addEventListener("reset", () => {
  search.focus();
  requestAnimationFrame(() => applyFilters());
});
applyFilters(false);
controls.hidden = false;
