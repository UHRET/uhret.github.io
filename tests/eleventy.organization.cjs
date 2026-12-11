const { join } = require("node:path");
const { configure } = require("../eleventy.config.cjs");

module.exports = config => configure(config, {
  review: true,
  organizationFixture: join(__dirname, "fixtures/organization/members.json")
});
