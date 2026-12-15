const { existsSync, readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const { isDate, isHttps, isObject, isText, readRecord, referenceIds, requireField, slugPattern,
  validateIdentity } = require("./content-validation.cjs");

const lifecycle = ["planned", "ongoing", "documented", "completed", "postponed", "cancelled", "scheduled"];
const temporalStates = ["upcoming", "ongoing", "completed", "postponed", "cancelled"];
const participationStates = ["under-consideration", "planned", "applied", "confirmed", "participated", "not-participating"];
const milestoneKinds = ["registration", "submission", "results", "final", "development", "doors", "start"];
const archiveTimeZone = "Europe/Istanbul";
const isInstant = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value.replace("Z", ".000Z");
const bilingual = value => isObject(value) && isText(value.tr) && isText(value.en);
const isSlug = value => typeof value === "string" && slugPattern.test(value);
const isTime = value => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const ordered = (start, end) => end === undefined || isDate(end) && start <= end;

function dates(record, context) {
  requireField(isDate(record.startOn) && ordered(record.startOn, record.endOn), context + " dates");
}

function timezone(value) {
  if (!isText(value) || !/^(UTC|GMT|[a-z_+-]+(?:\/[a-z0-9_+-]+)+)$/i.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

// Compare the reference instant in the event's own calendar, including across midnight and year boundaries.
function localClock(instant, zone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en", {
    timeZone: zone, calendar: "iso8601", numberingSystem: "latn", year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date(instant)).map(({ type, value }) => [type, value]));
  return parts.year + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute + ":" + parts.second;
}

function eventTimeline(event, referenceAt) {
  if (event.status !== "scheduled") return { planned: "upcoming", documented: "completed" }[event.status] ?? event.status;
  const now = localClock(referenceAt, event.timeZone ?? archiveTimeZone);
  const start = event.startOn + "T" + (event.startTime ?? "00:00") + ":00";
  const end = (event.endOn ?? event.startOn) + "T" + (event.endTime ? event.endTime + ":00" : "23:59:59");
  return now < start ? "upcoming" : now > end ? "completed" : "ongoing";
}

function validateParticipation(event, referenceAt) {
  const state = event.participation;
  requireField(state === undefined || participationStates.includes(state), "UHRET participation state");
  requireField(event.status !== "scheduled" && event.status !== "completed" || state !== undefined, "explicit UHRET participation state");
  if (event.anticipated !== undefined) {
    requireField(isObject(event.anticipated) && Object.keys(event.anticipated).length
      && Object.entries(event.anticipated).every(([key, count]) => ["students", "advisors", "teams"].includes(key)
        && Number.isSafeInteger(count) && count > 0)
      && ["under-consideration", "planned", "applied", "confirmed"].includes(state), "prospective participation counts");
  }
  if (state === "participated") {
    requireField(event.verificationSource && isDate(event.statusOn) && event.statusOn <= referenceAt.slice(0, 10)
      && event.statusOn >= (event.endOn ?? event.startOn), "UHRET participation verification");
  }
  if (state && !["confirmed", "participated"].includes(state)) {
    requireField(!event.registrations?.length && !event.teamIds?.length && event.teamContext === undefined,
      "prospective event uses aggregate counts only");
  }
}

function validateMilestones(event) {
  if (event.milestones === undefined) return;
  requireField(Array.isArray(event.milestones) && event.milestones.length, "event milestones");
  referenceIds(event.milestones.map(item => item?.kind), kind => milestoneKinds.includes(kind), "event milestone kinds");
  for (const item of event.milestones) {
    requireField(isObject(item) && Object.keys(item).every(key =>
      ["kind", "startOn", "endOn", "at", "timeZone", "location", "conditional"].includes(key)), "event milestone fields");
    requireField(item.at === undefined || isInstant(item.at) && timezone(item.timeZone)
      && item.startOn === undefined && item.endOn === undefined, "event milestone instant and timezone");
    if (item.at === undefined) {
      dates(item, "event milestone");
      requireField(item.timeZone === undefined, "event milestone timezone requires an instant");
    }
    requireField((item.conditional === undefined || typeof item.conditional === "boolean")
      && (item.location === undefined || bilingual(item.location)), "event milestone location and condition");
  }
}

function eventMilestones(event, referenceAt) {
  const items = [...(event.milestones ?? [])];
  if (event.registrationDeadline) items.unshift({ kind: "registration", startOn: event.registrationDeadline });
  return items.map(item => {
    const display = item.at ? localClock(item.at, archiveTimeZone) : undefined;
    const past = item.at ? item.at < referenceAt
      : (item.endOn ?? item.startOn) < localClock(referenceAt, archiveTimeZone).slice(0, 10);
    const official = item.at ? localClock(item.at, item.timeZone) : undefined;
    return { ...item, startOn: item.startOn ?? display?.slice(0, 10), time: display?.slice(11, 16),
      officialDate: official?.slice(0, 10), officialTime: official?.slice(11, 16),
      displayZone: display ? archiveTimeZone : undefined, closed: item.kind === "registration" && past };
  });
}

function validateEvent(event, definitions, synthetic, referenceAt = definitions.referenceAt) {
  if (event.cover !== undefined) validateEventCover(event.cover, event.id, synthetic);
  requireField(isText(event.name) && (event.title === undefined || bilingual(event.title)), "event name and translated title");
  dates(event, "event");
  requireField(lifecycle.includes(event.status)
    && isDate(event.statusOn), "event status and status date");
  if (event.status === "documented") {
    const today = referenceAt.slice(0, 10);
    requireField((event.endOn ?? event.startOn) <= event.statusOn && event.statusOn <= today,
      "documented event verification date");
  }
  validateParticipation(event, referenceAt);
  validateMilestones(event);
  requireField(["approved", "pending"].includes(event.publication), "event publication");
  requireField(bilingual(event.summary), "event bilingual summary");
  for (const field of ["description", "eligibility", "fees", "results", "organizer", "venue", "city", "scheduleNote"]) {
    requireField(event[field] === undefined || bilingual(event[field]), "event bilingual " + field);
  }
  requireField(event.location === undefined || isText(event.location) || bilingual(event.location), "event location");
  for (const field of ["source", "registrationUrl", "verificationSource"]) {
    requireField(event[field] === undefined || isHttps(event[field]), "event " + field);
  }
  requireField(event.status !== "documented" || event.source || event.verificationSource, "documented event verification source");
  requireField(event.registrationDeadline === undefined || isDate(event.registrationDeadline)
    && !event.milestones?.some(item => item.kind === "registration"), "event registration deadline");
  requireField(event.program === undefined || Array.isArray(event.program) && event.program.length > 0
    && event.program.every(bilingual), "event bilingual program");
  requireField(Object.hasOwn(definitions.types, event.kind), "event type");
  requireField(event.format === undefined || Object.hasOwn(definitions.formats, event.format), "event format");
  referenceIds(event.roles, role => Object.hasOwn(definitions.roles, role), "event UHRET roles");
  requireField((event.roles.length > 0 || event.participation !== undefined) && !(event.roles.includes("organizer") && event.roles.includes("co-organizer")),
    "event UHRET role combination");
  requireField(event.timeZone === undefined || timezone(event.timeZone), "event timezone");
  requireField(event.startTime === undefined || isTime(event.startTime) && event.timeZone, "event start time and timezone");
  requireField(event.endTime === undefined || isTime(event.endTime) && event.timeZone
    && (!event.startTime || (event.endOn ?? event.startOn) > event.startOn || event.startTime <= event.endTime), "event end time");
}

function archiveDefinitions(content) {
  // Small isolated legacy catalogue tests can omit the standalone taxonomy.
  const path = join(content, "archive-taxonomy.json");
  const definitions = readRecord(existsSync(path) ? path : join(__dirname, "../content/archive-taxonomy.json"), value => value);
  for (const field of ["types", "roles", "statuses", "formats", "participation", "milestones"]) {
    requireField(isObject(definitions[field]) && Object.entries(definitions[field]).every(([id, label]) =>
      isSlug(id) && bilingual(label)), "archive taxonomy " + field);
  }
  const slugs = new Set();
  requireField(isObject(definitions.categories), "gallery categories object");
  requireField(isInstant(definitions.referenceAt), "archive reference instant");
  for (const [field, ids] of [["statuses", temporalStates], ["participation", participationStates], ["milestones", milestoneKinds]]) {
    for (const id of ids) requireField(Object.hasOwn(definitions[field], id), "archive taxonomy " + field + " " + id);
  }
  for (const [id, category] of Object.entries(definitions.categories)) {
    requireField(isSlug(id) && isObject(category) && isSlug(category.slug) && !slugs.has(category.slug)
      && bilingual(category.label) && bilingual(category.description), "gallery category " + id + " fields or duplicate slug");
    slugs.add(category.slug);
  }
  return definitions;
}

function archiveFiles(directory) {
  return existsSync(directory) ? readdirSync(directory).filter(file => file.endsWith(".json"))
    .sort().map(file => join(directory, file)) : [];
}

function routeSlug(record, slugs, context, reserved = []) {
  requireField(isSlug(record.slug) && !reserved.includes(record.slug), context + " route slug");
  requireField(!slugs.has(record.slug), "duplicate " + context + " slug: " + record.slug);
  slugs.add(record.slug);
}

function validateImage(image, folder, id, max) {
  requireField(isObject(image) && typeof image.src === "string"
    && new RegExp("^/assets/" + folder + "/" + id + "/[a-z0-9]+(?:-[a-z0-9]+)*\\.webp$").test(image.src)
    && [image.width, image.height].every(size => Number.isInteger(size) && size > 0 && size <= max),
    id + " WebP derivative path and dimensions");
}

function validateDerivatives(media, folder, id) {
  validateImage(media.display, folder, id, 1600);
  requireField(Array.isArray(media.thumbnails) && media.thumbnails.length > 0, "media thumbnails");
  let lastWidth = 0;
  for (const image of media.thumbnails) {
    validateImage(image, folder, id, 800);
    requireField(image.width > lastWidth && image.width < media.display.width
      && Math.abs(image.height - image.width * media.display.height / media.display.width) <= 1,
    "thumbnail ordering, size or aspect ratio");
    lastWidth = image.width;
  }
}

function validateEventCover(cover, id, synthetic) {
  requireField(isObject(cover), "event cover");
  if (cover.albumId !== undefined) {
    requireField(isSlug(cover.albumId) && (synthetic || !cover.albumId.startsWith("fixture-"))
      && Object.keys(cover).length === 1, "event cover album reference");
    return;
  }
  requireField(["event-logo", "poster", "organizer-logo", "photo", "group-photo"].includes(cover.type), "event cover type");
  requireField(["approved", "pending"].includes(cover.publication), "event cover publication");
  requireField(bilingual(cover.alt) && (cover.caption === undefined || bilingual(cover.caption)), "event cover bilingual alt and caption");
  requireField(cover.credit === undefined || isText(cover.credit), "event cover credit");
  requireField(cover.source === undefined || isHttps(cover.source), "event cover source");
  validateDerivatives(cover, synthetic ? "fixture-events" : "events", id);
  const assets = [cover.display, ...cover.thumbnails];
  requireField(new Set(assets.map(image => image.src)).size === assets.length, "duplicate event cover derivative");
}

function eventCover(event, albums) {
  if (event.cover?.albumId) {
    const album = albums.find(item => item.id === event.cover.albumId);
    return album && { ...album.cover, type: "photo" };
  }
  if (event.cover?.publication === "approved") return event.cover;
}

function loadAlbums(content, fixture, definitions, events, teams, projects) {
  const ids = new Set();
  const slugs = new Set();
  const albums = archiveFiles(join(content, "albums")).concat(fixture ? archiveFiles(join(fixture, "albums")) : []);
  return albums.map(path => readRecord(path, (album, id) => {
    const synthetic = Boolean(fixture && path.startsWith(join(fixture, "albums") + "/"));
    requireField(isObject(album), "album object");
    validateIdentity(album.id, id, ids, "album id");
    requireField(id.startsWith("fixture-") === synthetic, "album fixture prefix");
    routeSlug(album, slugs, "album", ["kategori", "category"]);
    requireField(album.slug.startsWith("fixture-") === synthetic, "album fixture slug prefix");
    requireField(bilingual(album.title), "album bilingual title");
    for (const field of ["summary", "description"]) {
      requireField(album[field] === undefined || bilingual(album[field]), "album bilingual " + field);
    }
    dates(album, "album");
    requireField(["approved", "pending"].includes(album.publication), "album publication");
    referenceIds(album.categoryIds, key => Object.hasOwn(definitions.categories, key), "album categories");
    requireField(album.categoryIds.length > 0, "album categories");
    requireField(album.eventId === undefined || events.has(album.eventId), "album event reference");
    requireField(album.eventId === undefined || album.publication !== "approved"
      || events.get(album.eventId).publication === "approved", "approved album event publication");
    referenceIds(album.teamIds ?? [], key => Object.hasOwn(teams, key), "album teams");
    referenceIds(album.projectIds ?? [], key => projects.has(key), "album projects");
    requireField(album.publication !== "approved" || (album.projectIds ?? []).every(key =>
      projects.get(key).publication === "approved"), "approved album project publication");
    requireField(Array.isArray(album.photos), "album photos");
    const files = new Set();
    for (const photo of album.photos) {
      requireField(isObject(photo) && isSlug(photo.id) && ["approved", "pending"].includes(photo.publication), "album photo identity and publication");
      requireField(bilingual(photo.alt) && (photo.caption === undefined || bilingual(photo.caption)), "photo bilingual alt and caption");
      requireField(isText(photo.credit) && (photo.source === undefined || isHttps(photo.source)), "photo credit and public source");
      validateDerivatives(photo, synthetic ? "fixture-gallery" : "gallery", id);
      for (const image of [photo.display, ...photo.thumbnails]) {
        requireField(!files.has(image.src), "duplicate album image path: " + image.src);
        files.add(image.src);
      }
    }
    referenceIds(album.photos.map(photo => photo.id), () => true, "album photos");
    const photos = album.photos.filter(photo => photo.publication === "approved");
    const cover = photos.find(photo => photo.id === album.coverId);
    requireField(album.publication !== "approved" || cover, "approved album cover must reference an eligible photo");
    return { ...album, photos, cover, synthetic };
  })).filter(album => album.publication === "approved");
}

// Accept only a single still-image payload with no EXIF, XMP, ICC, animation or trailing data.
function validateGalleryWebp(file, image, isThumbnail) {
  const bytes = readFileSync(file);
  const tag = (offset, length) => bytes.toString("ascii", offset, offset + length);
  const validHeader = bytes.length >= 26 && tag(0, 4) === "RIFF" && tag(8, 4) === "WEBP"
    && bytes.readUInt32LE(4) + 8 === bytes.length;
  requireField(validHeader, "gallery WebP header: " + image.src);
  const length = bytes.readUInt32LE(16);
  requireField(20 + length + length % 2 === bytes.length && bytes.length <= (isThumbnail ? 64 : 320) * 1024,
    "gallery WebP metadata, chunks or byte budget: " + image.src);
  let dimensions;
  if (tag(12, 4) === "VP8 " && length >= 10 && !(bytes[20] & 1)
      && bytes.subarray(23, 26).toString("hex") === "9d012a") {
    dimensions = [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  }
  if (tag(12, 4) === "VP8L" && length >= 5 && bytes[20] === 0x2f) {
    const bits = bytes.readUInt32LE(21);
    dimensions = [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
  }
  requireField(dimensions?.[0] === image.width && dimensions[1] === image.height, "gallery WebP dimensions: " + image.src);
}

module.exports = { eventTimeline, eventMilestones, isInstant, archiveDefinitions, archiveFiles, eventCover, loadAlbums, routeSlug, validateEvent, validateGalleryWebp };
