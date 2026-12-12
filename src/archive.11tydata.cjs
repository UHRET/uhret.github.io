module.exports = {
  eleventyComputed: {
    lang: ({ archivePage }) => archivePage.lang,
    title: ({ archivePage }) => archivePage.title,
    description: ({ archivePage }) => archivePage.description,
    alternate: ({ archivePage }) => archivePage.alternate,
    directorySection: ({ archivePage }) => archivePage.section
  },
  pagination: {
    data: "catalog.archivePages",
    size: 1,
    alias: "archivePage",
    addAllPagesToCollections: true,
    before(_keys, data) {
      return Object.values(data.catalog.archivePages).flatMap(view => view.pages);
    }
  }
};
