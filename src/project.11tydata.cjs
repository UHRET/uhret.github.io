module.exports = {
  eleventyComputed: {
    lang: ({ entry }) => entry.lang,
    title: ({ entry }) => entry.title,
    description: ({ entry }) => entry.summary,
    alternate: ({ entry }) => entry.alternate
  }
};
