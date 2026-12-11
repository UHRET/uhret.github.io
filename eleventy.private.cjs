const { configure } = require("./eleventy.config.cjs");

module.exports = config => {
  const privateRoster = process.env.UHRET_PRIVATE_ROSTER_PATH;
  const privateOutput = process.env.UHRET_PRIVATE_OUTPUT_PATH;
  if (!privateRoster || !privateOutput) {
    throw new Error("Build private review with npm run build:private -- /absolute/roster.json");
  }
  return configure(config, { review: true, privateRoster, privateOutput });
};
