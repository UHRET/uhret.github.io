const archive = document.querySelector("[data-archive]");
const controls = archive.querySelector("[data-archive-filters]");
const search = controls.querySelector("[data-archive-search]");
const selects = [...controls.querySelectorAll("[data-archive-filter]")];
const items = [...archive.querySelectorAll("[data-archive-item]")];
const sections = [...archive.querySelectorAll("[data-archive-group]")];
const status = controls.querySelector("[data-archive-results]");
const normalize = value => value.toLocaleLowerCase(document.documentElement.lang)
  .normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i").trim();

function applyFilters() {
  const query = normalize(search.value);
  for (const item of items) {
    item.hidden = !normalize(item.dataset.name).includes(query) || selects.some(select => {
      const values = item.getAttribute("data-" + select.dataset.archiveFilter).split(" ");
      return select.value && !values.includes(select.value);
    });
  }
  for (const section of sections) section.hidden = !section.querySelector("[data-archive-item]:not([hidden])");
  status.textContent = items.some(item => !item.hidden) ? "" : status.dataset.empty;
}

controls.addEventListener("input", applyFilters);
applyFilters();
controls.hidden = false;
