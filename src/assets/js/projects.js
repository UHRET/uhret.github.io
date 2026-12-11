(() => {
  const root = document.documentElement;
  // Reserve the controls before CSS can paint. A blocked script leaves the static list intact.
  root.classList.add("project-filter-loading");
  document.addEventListener("DOMContentLoaded", () => {
    try {
      const directory = document.querySelector("[data-directory]");
      const controls = directory.querySelector("[data-project-filter]");
      if (!controls) return;
      const search = controls.querySelector("[data-search]");
      const context = controls.querySelector("[data-context]");
      const team = controls.querySelector("[data-team-filter]");
      const maturity = controls.querySelector("[data-maturity-filter]");
      const count = controls.querySelector("[data-count]");
      const empty = directory.querySelector("[data-no-results]");
      const language = document.documentElement.lang;

      function searchable(text) {
        // Fold accents after locale-aware casing and accept keyboard equivalents for ı and i.
        return text.toLocaleLowerCase(language).normalize("NFD").replace(/\p{M}/gu, "")
          .replaceAll("ı", "i");
      }

      const groups = Array.from(directory.querySelectorAll("[data-context-group]"), element => ({
        element,
        projects: Array.from(element.querySelectorAll("[data-project]"), project => ({
          element: project,
          text: searchable(`${project.textContent} ${element.querySelector("h2").textContent}`)
        }))
      }));
      const numbers = new Intl.NumberFormat(language);

      function filter() {
        const terms = searchable(search.value).trim().split(/\s+/).filter(Boolean);
        const matchedIds = new Set();
        for (const { element, projects } of groups) {
          const contextMatches = !context.value || context.value === element.id;
          let visible = 0;
          for (const project of projects) {
            const teamMatches = !team.value || team.value === project.element.dataset.team;
            const maturityMatches = !maturity?.value || maturity.value === project.element.dataset.maturity;
            const show = contextMatches && teamMatches && maturityMatches
              && terms.every(term => project.text.includes(term));
            project.element.hidden = !show;
            visible += Number(show);
            if (show) matchedIds.add(project.element.dataset.project);
          }
          element.hidden = visible === 0;
        }
        const matches = matchedIds.size;
        const message = matches === 0 ? count.dataset.none : matches === 1 ? count.dataset.one : count.dataset.many;
        const announcement = message.replace("{count}", numbers.format(matches));
        if (count.textContent !== announcement) count.textContent = announcement;
        empty.hidden = matches !== 0;
      }

      search.addEventListener("input", filter);
      context.addEventListener("change", filter);
      team.addEventListener("change", filter);
      maturity?.addEventListener("change", filter);
      controls.querySelector("[data-clear]").addEventListener("click", () => {
        search.value = context.value = team.value = "";
        if (maturity) maturity.value = "";
        filter();
        search.focus();
      });
      filter();
      controls.hidden = false;
    } finally {
      root.classList.remove("project-filter-loading");
    }
  }, { once: true });
})();
