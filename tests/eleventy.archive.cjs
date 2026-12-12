const { isAbsolute } = require("node:path");
const { configure } = require("../eleventy.config.cjs");

module.exports = config => {
  const { UHRET_ARCHIVE_FIXTURE, UHRET_ARCHIVE_OUTPUT } = process.env;
  if (!UHRET_ARCHIVE_FIXTURE || !isAbsolute(UHRET_ARCHIVE_FIXTURE)
      || !UHRET_ARCHIVE_OUTPUT || !isAbsolute(UHRET_ARCHIVE_OUTPUT)) {
    throw new Error("Archive review requires absolute fixture and output paths");
  }
  return configure(config, { review: true, archiveFixture: UHRET_ARCHIVE_FIXTURE, privateOutput: UHRET_ARCHIVE_OUTPUT });
};
