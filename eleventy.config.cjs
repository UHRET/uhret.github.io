const { lstatSync, readFileSync, realpathSync } = require("node:fs");
const { resolve } = require("node:path");
const { loadCatalog, loadStatistics, validateChannels } = require("./scripts/catalog.cjs");
const { projectBreadcrumbs, structuredData, jsonForHtml } = require("./scripts/seo.cjs");
const publicAssets = require("./scripts/public-assets.json");
const readSite = () => JSON.parse(readFileSync("src/_data/site.json", "utf8"));

function configure(config, options = {}) {
  const catalog = () => loadCatalog("content", readSite().locales, options);
  config.setNunjucksEnvironmentOptions({ autoescape: true });
  config.addGlobalData("catalog", () => {
    const data = catalog();
    return { ...data, statistics: loadStatistics("content/statistics.json", data.counts, options) };
  });
  config.addGlobalData("contentReview", Boolean(options.review));
  config.addFilter("projectBreadcrumbs", projectBreadcrumbs);
  config.addFilter("structuredData", structuredData);
  config.addFilter("jsonForHtml", jsonForHtml);
  config.addFilter("contactChannels", (channels, placement, review) => channels.filter(
    channel => channel.contact === placement && (review || channel.publication !== "pending")
  ));
  config.addFilter("footerChannels", (channels, group, review, social) => channels.filter(
    channel => (social
      ? (channel.footerIcon ?? (channel.kind === "social" ? channel.footer : undefined)) === group
      : channel.kind !== "social" && channel.footer === group)
      && (review || channel.publication !== "pending")
  ));
  config.addFilter("eventDates", (event, lang) => new Intl.DateTimeFormat(lang, {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
  }).formatRange(new Date(event.startOn), new Date(event.endOn)));
  config.addWatchTarget("./content/", { resetConfig: true });
  const mediaPaths = new Set(catalog().details.flatMap(({ media }) => media
    ? [media.src, ...(media.variants ?? []).map(variant => variant.src)] : []));
  const projectImages = [...mediaPaths].filter(path => path.startsWith("/assets/projects/"));
  const root = realpathSync(".");
  for (const url of [...publicAssets.map(path => `/${path}`), ...projectImages]) {
    const input = `src${url}`;
    const source = resolve(root, input);
    const asset = lstatSync(source, { throwIfNoEntry: false });
    if (!asset?.isFile() || realpathSync(source) !== source) {
      throw new Error(`Public asset must be an ordinary file: ${input}`);
    }
    config.addPassthroughCopy(input);
  }
  if (options.review) {
    config.ignores.add("src/sitemap.njk");
    config.ignores.add("src/robots.njk");
  } else {
    config.addPassthroughCopy("CNAME");
    config.addPassthroughCopy("src/.nojekyll");
  }

  config.on("eleventy.before", () => {
    const site = readSite();
    validateChannels(site);
    const origin = new URL(site.origin);
    if (origin.protocol !== "https:" || origin.origin !== site.origin || origin.port
        || readFileSync("CNAME", "utf8").trim() !== origin.hostname) {
      throw new Error("site.origin must be the HTTPS origin of the CNAME domain");
    }
  });

  return { dir: { input: "src", output: options.review ? "_review" : "_site" } };
}

module.exports = config => configure(config);
module.exports.configure = configure;
