const { lstatSync, readFileSync, realpathSync } = require("node:fs");
const { extname, resolve } = require("node:path");
const { loadCatalog, loadStatistics, validateChannels } = require("./scripts/catalog.cjs");
const { projectBreadcrumbs, structuredData, jsonForHtml } = require("./scripts/seo.cjs");
const { organizationPages } = require("./scripts/organization-pages.cjs");
const directoryCopy = require("./src/_data/organizationCopy.json");
const publicAssets = require("./scripts/public-assets.json");
const readSite = () => JSON.parse(readFileSync("src/_data/site.json", "utf8"));

function validateOrganizationImage(file, image) {
  const bytes = readFileSync(file);
  const tag = (start, end) => bytes.toString("ascii", start, end);
  const type = extname(file).toLowerCase();
  const valid = {
    ".png": () => bytes.length >= 24 && bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      && tag(12, 16) === "IHDR" && bytes.readUInt32BE(16) === image.width && bytes.readUInt32BE(20) === image.height,
    ".gif": () => bytes.length >= 10 && ["GIF87a", "GIF89a"].includes(tag(0, 6))
      && bytes.readUInt16LE(6) === image.width && bytes.readUInt16LE(8) === image.height,
    ".webp": () => tag(0, 4) === "RIFF" && tag(8, 12) === "WEBP",
    ".avif": () => tag(4, 8) === "ftyp" && /avi[fs]/.test(tag(8, 60)),
    ".jpg": () => bytes.subarray(0, 3).toString("hex") === "ffd8ff"
  };
  if (!valid[type === ".jpeg" ? ".jpg" : type]?.()) {
    throw new Error(`Invalid organization image type or dimensions: ${image.src}`);
  }
}

function configure(config, options = {}) {
  const catalog = () => loadCatalog("content", readSite().locales, options);
  config.setNunjucksEnvironmentOptions({ autoescape: true });
  config.addGlobalData("catalog", () => {
    const data = catalog();
    return { ...data, organizationPages: Object.fromEntries(organizationPages(data, readSite().locales, directoryCopy, Boolean(options.privateRoster))), statistics: loadStatistics("content/statistics.json", data.counts, options) };
  });
  config.addGlobalData("contentReview", Boolean(options.review));
  config.addGlobalData("privateReview", Boolean(options.privateRoster));
  config.addGlobalData("syntheticReview", Boolean(options.organizationFixture));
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
  const data = catalog();
  const mediaPaths = new Set(data.details.flatMap(({ media }) => media
    ? [media.src, ...(media.variants ?? []).map(variant => variant.src)] : []));
  const projectImages = [...mediaPaths].filter(path => path.startsWith("/assets/projects/"));
  const organizationImages = [
    ...Object.values(data.organization.members).map(member => member.portrait),
    ...Object.values(data.organization.teams).map(team => team.logo)
  ].filter(Boolean).flatMap(image => image.thumbnail ? [image, image.thumbnail] : [image]);
  const organizationAssets = new Map(organizationImages.map(image => [image.src, image]));
  const root = realpathSync(".");
  for (const url of [...publicAssets.map(path => `/${path}`), ...projectImages, ...organizationAssets.keys()]) {
    const fixtureImage = options.organizationFixture && url.startsWith("/assets/fixture-members/");
    const input = fixtureImage
      ? resolve(options.organizationFixture, "../images", url.split("/").at(-1))
      : `src${url}`;
    const source = resolve(root, input);
    const asset = lstatSync(source, { throwIfNoEntry: false });
    if (!asset?.isFile() || realpathSync(source) !== source) {
      throw new Error(`Public asset must be an ordinary file: ${input}`);
    }
    if (organizationAssets.has(url)) validateOrganizationImage(source, organizationAssets.get(url));
    config.addPassthroughCopy(fixtureImage ? { [input]: url.slice(1) } : input);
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

  return { dir: { input: "src", output: options.privateOutput ?? (options.organizationFixture ? "_synthetic" : options.review ? "_review" : "_site") } };
}

module.exports = config => configure(config);
module.exports.configure = configure;
