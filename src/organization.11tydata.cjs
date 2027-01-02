const site = require("./_data/site.json");
const copy = require("./_data/organizationCopy.json");

module.exports = {
  // Build route records once per language using the same catalog projection as the templates.
  eleventyComputed: {
    lang: ({ destination }) => destination.lang,
    title: ({ destination }) => destination.title,
    description: ({ destination }) => destination.description,
    alternate: ({ destination }) => destination.alternate,
    directorySection: ({ destination }) => destination.section
  },
  pagination: {
    data: "catalog.organizationPages",
    size: 1,
    alias: "destination",
    addAllPagesToCollections: true,
    before(_keys, data) {
      return Object.entries(data.catalog.organizationPages).flatMap(([lang, view]) => {
        const locale = site.locales[lang];
        const other = site.locales[lang === "tr" ? "en" : "tr"];
        const directories = ["members", "teams"].map(kind => ({
          kind, section: kind, url: locale[kind], alternate: other[kind],
          title: copy[lang][kind], description: copy[lang][kind + "Description"], lang
        }));
        return [...directories,
          ...[...view.profiles, ...view.advisors.members].map(person => ({ ...person, lang, kind: "profile", section: "members" })),
          ...view.teams.map(team => ({ ...team, lang, kind: "team", section: "teams" }))];
      });
    }
  }
};
