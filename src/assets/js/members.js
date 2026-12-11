(() => {
  const filters = document.querySelector("[data-member-filters]");
  if (!filters) return;
  const lang = document.documentElement.lang;
  const search = filters.querySelector("[data-member-search]");
  const role = filters.querySelector("[data-member-role]");
  const team = filters.querySelector("[data-member-team]");
  const status = filters.querySelector("[data-member-empty]");
  const emptyText = filters.querySelector("[data-member-empty-text]").content.textContent;
  const fold = text => text.toLocaleLowerCase(lang).normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i");
  const sections = Array.from(document.querySelectorAll("[data-member-section]"), section => ({
    section,
    cards: Array.from(section.querySelectorAll("[data-member-card]"), card => ({
      card, name: fold(card.dataset.name), roles: card.dataset.roles.split(/\s+/),
      teams: card.dataset.teams.split(/\s+/)
    }))
  }));

  function update() {
    const terms = fold(search.value.trim()).split(/\s+/);
    let any = false;
    for (const { section, cards } of sections) {
      let visible = false;
      for (const { card, name, roles, teams } of cards) {
        const match = terms.every(term => name.includes(term))
          && (!role?.value || roles.includes(role.value))
          && (!team?.value || teams.includes(team.value));
        card.hidden = !match;
        visible ||= match;
      }
      section.hidden = !visible;
      any ||= visible;
    }
    status.textContent = any ? "" : emptyText;
  }

  filters.addEventListener("input", update);
  filters.addEventListener("change", update);
  filters.hidden = false;
  update();
})();
