const path = require("node:path");
const { configure } = require("../eleventy.config.cjs");

module.exports = config => {
  config.addPassthroughCopy({ "tests/fixtures/assets": "assets/fixture" });
  return configure(config, { review: true, fixture: path.join(__dirname, "fixtures/w2-fixture-project.json") });
};
