const { lstatSync, readFileSync, realpathSync } = require("node:fs");
const { extname, resolve } = require("node:path");
const { loadCatalog, loadStatistics, validateChannels } = require("./scripts/catalog.cjs");
const { projectBreadcrumbs, structuredData, jsonForHtml } = require("./scripts/seo.cjs");
const { organizationPages } = require("./scripts/organization-pages.cjs");
const { archivePages, eventName, eventUrl } = require("./scripts/archive-pages.cjs");
const { validateGalleryWebp } = require("./scripts/archive-content.cjs");
const { eventLocation } = require("./scripts/locations.cjs");
const archiveCopy = require("./src/_data/archiveCopy.json");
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
  const referenceAt = process.env.UHRET_REFERENCE_AT ?? new Date().toISOString().slice(0, 19) + "Z";
  const catalog = () => loadCatalog("content", readSite().locales, { ...options, referenceAt });
  config.on("eleventy.after", ({ results }) => {
    const home = results.find(page => page.url === "/");
    if (!home?.outputPath) return;
    const output = require("node:path").dirname(home.outputPath);
    const { writeFileSync } = require("node:fs");
    const { calendar, lifecycle } = require("./scripts/calendar.cjs");
    const { calendarPath } = require("./scripts/archive-pages.cjs");
    const site = readSite();
    const { events } = catalog();
    writeFileSync(resolve(output, "calendar.sha256"), lifecycle(events) + "\n");
    for (const event of Object.values(events)) {
      for (const [lang, locale] of Object.entries(site.locales)) {
        const path = calendarPath(event, locale);
        if (path) writeFileSync(resolve(output, path.slice(1)), calendar(event, site, lang));
      }
    }
  });
  config.setNunjucksEnvironmentOptions({ autoescape: true });
  config.addGlobalData("catalog", () => {
    const data = catalog();
    const { locales } = readSite();
    const organization = Object.fromEntries(organizationPages(data, locales, directoryCopy, Boolean(options.privateRoster)));
    return { ...data, organizationPages: organization, archivePages: archivePages(data, locales, archiveCopy, organization),
      statistics: loadStatistics("content/statistics.json", data.counts, options) };
  });
  config.addGlobalData("contentReview", Boolean(options.review && !options.archiveFixture));
  config.addGlobalData("privateReview", Boolean(options.privateRoster));
  config.addGlobalData("archiveReview", Boolean(options.archiveFixture));
  config.addGlobalData("syntheticReview", Boolean(options.organizationFixture || options.archiveFixture));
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
  config.addFilter("eventLocation", eventLocation);
  config.addFilter("eventName", eventName);
  config.addFilter("eventUrl", eventUrl);
  config.addFilter("eventDates", (event, lang) => event.period?.[lang] ?? new Intl.DateTimeFormat(lang, {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
  }).formatRange(new Date(event.startOn), new Date(event.endOn ?? event.startOn)).replace(/\s*[–—]\s*/g, " - "));
  config.addWatchTarget("./content/", { resetConfig: true });
  const data = catalog();
  const schoolLocationId = readSite().schoolLocationId;
  if (schoolLocationId !== undefined && !Object.hasOwn(data.locations, schoolLocationId)) {
    throw new Error("Unknown institutional schoolLocationId: " + schoolLocationId);
  }
  const mediaPaths = new Set(data.details.flatMap(({ media }) => media
    ? [media.src, ...(media.variants ?? []).map(variant => variant.src)] : []));
  const projectImages = [...mediaPaths].filter(path => path.startsWith("/assets/projects/"));
  const organizationImages = [
    ...Object.values(data.organization.members).map(member => member.portrait),
    ...Object.values(data.organization.teams).map(team => team.logo)
  ].filter(Boolean).flatMap(image => image.thumbnail ? [image, image.thumbnail] : [image]);
  const organizationAssets = new Map(organizationImages.map(image => [image.src, image]));
  const galleryAssets = new Map(data.archive.albums.flatMap(album => album.photos.flatMap(photo => [
    [photo.display.src, { image: photo.display, album, thumbnail: false }],
    ...photo.thumbnails.map(image => [image.src, { image, album, thumbnail: true }])
  ])));
  const eventAssets = new Map(Object.values(data.events).filter(event =>
    event.publication === "approved" && event.cover?.publication === "approved"
  ).flatMap(event => [
    [event.cover.display.src, { image: event.cover.display, event, thumbnail: false }],
    ...event.cover.thumbnails.map(image => [image.src, { image, event, thumbnail: true }])
  ]));
  const root = realpathSync(".");
  for (const url of [...publicAssets.map(path => `/${path}`), ...projectImages, ...organizationAssets.keys(), ...galleryAssets.keys(), ...eventAssets.keys()]) {
    const fixtureImage = options.organizationFixture && url.startsWith("/assets/fixture-members/");
    const media = galleryAssets.get(url) ?? eventAssets.get(url);
    const record = media?.album ?? media?.event;
    const fixtureArchive = record?.synthetic;
    const input = fixtureArchive
      ? resolve(options.archiveFixture, "images", record.id, url.split("/").at(-1))
      : fixtureImage
      ? resolve(options.organizationFixture, "../images", url.split("/").at(-1))
      : `src${url}`;
    const source = resolve(root, input);
    const asset = lstatSync(source, { throwIfNoEntry: false });
    if (!asset?.isFile() || realpathSync(source) !== source) {
      throw new Error(`Public asset must be an ordinary file: ${input}`);
    }
    if (organizationAssets.has(url)) validateOrganizationImage(source, organizationAssets.get(url));
    if (media) validateGalleryWebp(source, media.image, media.thumbnail, Boolean(media.album));
    config.addPassthroughCopy(fixtureImage || fixtureArchive ? { [input]: url.slice(1) } : input);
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
