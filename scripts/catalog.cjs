const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const { slugPattern, assetPattern, rasterExtension, requireField, isText, isObject, isDate,
  isHttps, readRecord, validateIdentity, referenceIds } = require("./content-validation.cjs");
const { loadOrganization, validateTeamDetails, isActiveMember } = require("./organization.cjs");

const { archiveDefinitions, archiveFiles, loadAlbums, routeSlug, validateEvent, eventTimeline, eventMilestones, isInstant } = require("./archive-content.cjs");

const { loadLocations } = require("./locations.cjs");

const fixtureSlug = "w2-fixture-project";
const statuses = ["documented", "ongoing", "planned"];
const maturities = ["prototype", "released"];
const developmentStates = ["active", "maintenance", "paused", "archived"];
const linkTypes = ["repository", "fork", "demo", "source", "documentation"];
const publicationStates = ["approved", "pending"];

function recordsAt(directory) {
  return readdirSync(directory).filter(name => name.endsWith(".json"))
    .sort().map(name => join(directory, name));
}

function validateTranslation(entry, lang) {
  requireField(isObject(entry), lang);
  requireField(entry.summaryOnly === undefined || (lang === "en" && entry.summaryOnly === true),
    `${lang}.summaryOnly`);
  for (const field of ["title", "summary"]) requireField(isText(entry[field]), `${lang}.${field}`);
  if (entry.summaryOnly) {
    requireField(entry.description === undefined && entry.limitations === undefined && entry.sections === undefined, `${lang} summary fields`);
    return;
  }
  if (entry.sections === undefined) {
    requireField(isText(entry.description), `${lang}.description`);
    requireField(entry.limitations === undefined || isText(entry.limitations), `${lang}.limitations`);
    return;
  }
  requireField(entry.description === undefined && entry.limitations === undefined
    && Array.isArray(entry.sections) && entry.sections.length > 0 && entry.sections.every(section =>
      isText(section?.heading) && Array.isArray(section.paragraphs) && section.paragraphs.length > 0
      && section.paragraphs.every(isText)), `${lang}.sections`);
}

function validateMedia(media, hasEnglishDetail) {
  requireField(isObject(media) && typeof media.src === "string" && assetPattern.test(media.src), "media.src");
  requireField(isObject(media.alt) && typeof media.alt.tr === "string", "media.alt.tr");
  if (hasEnglishDetail) requireField(typeof media.alt.en === "string", "media.alt.en");
  requireField(isText(media.credit) && isHttps(media.source), "media credit and HTTPS source");
  for (const dimension of ["width", "height"]) {
    requireField(Number.isSafeInteger(media[dimension]) && media[dimension] > 0, `media.${dimension}`);
  }
  if (media.variants === undefined) return;
  requireField(Array.isArray(media.variants), "media.variants");
  const widths = new Set([media.width]);
  const sources = new Set([media.src]);
  for (const variant of media.variants) {
    requireField(isObject(variant) && typeof variant.src === "string" && assetPattern.test(variant.src)
      && !sources.has(variant.src), "media variant src");
    requireField(Number.isSafeInteger(variant.width) && variant.width > 0 && variant.width < media.width
      && !widths.has(variant.width), "media variant width");
    sources.add(variant.src);
    widths.add(variant.width);
  }
}

function groupProjects(entries) {
  const groups = new Map();
  for (const entry of entries) {
    for (const event of entry.events.length ? entry.events : [undefined]) {
      const id = event?.id ?? "independent";
      if (!groups.has(id)) groups.set(id, { id, event, entries: [] });
      groups.get(id).entries.push(entry);
    }
  }
  return [...groups.values()].sort((a, b) => {
    if (!a.event || !b.event) return Number(Boolean(a.event)) - Number(Boolean(b.event));
    if (a.event.startOn !== b.event.startOn) return a.event.startOn < b.event.startOn ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  });
}

function loadCatalog(content, locales, { review = false, fixture, organizationFixture, privateRoster, archiveFixture, referenceAt } = {}) {
  requireField(!organizationFixture || review, "organization fixtures require review mode");
  requireField(!privateRoster || (review && !organizationFixture && !fixture),
    "private roster requires separate review mode");
  const teams = readRecord(join(content, "teams.json"), value => {
    requireField(isObject(value), "team map");
    for (const [id, team] of Object.entries(value)) {
      requireField(slugPattern.test(id) && isObject(team) && isText(team.name), `team ${id}`);
      validateTeamDetails(team, id);
    }
    return value;
  });

  requireField(!archiveFixture || (review && !organizationFixture && !fixture && !privateRoster),
    "archive fixtures require an isolated review build");
  const includePending = review && !archiveFixture;
  const definitions = archiveDefinitions(content);
  referenceAt ??= definitions.referenceAt;
  requireField(isInstant(referenceAt), "archive reference instant");
  const locations = loadLocations(content);
  const eventIds = new Set();
  const eventSlugs = new Set();
  const fixtureEvents = archiveFixture ? archiveFiles(join(archiveFixture, "events")) : [];
  const events = new Map([...recordsAt(join(content, "events")), ...fixtureEvents].map(path => readRecord(path, (event, id) => {
    requireField(isObject(event), "event object");
    validateIdentity(event.id, id, eventIds, "event id");
    const synthetic = fixtureEvents.includes(path);
    requireField(event.id !== "independent" && event.id.startsWith("fixture-") === synthetic, "reserved event id or fixture prefix");
    routeSlug(event, eventSlugs, "event");
    requireField(event.slug.startsWith("fixture-") === synthetic, "event fixture slug prefix");
    validateEvent(event, definitions, synthetic, referenceAt);
    requireField(event.locationId === undefined || typeof event.locationId === "string"
      && Object.hasOwn(locations, event.locationId), "public event location reference");
    requireField(event.registrations === undefined || event.publication === "approved", "event registrations require approved event");
    referenceIds(event.teamIds ?? [], teamId => Object.hasOwn(teams, teamId), "event.teamIds");
    for (const item of event.milestones ?? []) {
      requireField(item.locationId === undefined || typeof item.locationId === "string"
        && Object.hasOwn(locations, item.locationId), "public milestone location reference");
    }
    const participation = event.participation ?? (event.status === "documented" ? "participated" : undefined);
    return [id, { ...event, participation, temporal: eventTimeline(event, referenceAt),
      milestones: eventMilestones(event, referenceAt), synthetic, publicLocation: event.locationId === undefined ? undefined : locations[event.locationId] }];
  })));

  const archiveProjectEvents = archiveFixture
    ? JSON.parse(readFileSync(join(archiveFixture, "project-events.json"), "utf8")) : {};
  const slugs = new Set();
  const projectRelations = new Map();
  const lists = { tr: [], en: [] };
  const details = [];
  const projectTeams = new Set();
  let documentedProjects = 0;
  const paths = recordsAt(join(content, "projects"));
  if (fixture) paths.push(fixture);

  for (const path of paths) {
    readRecord(path, (record, fileId) => {
      requireField(isObject(record), "project object");
      const isFixture = path === fixture;
      requireField(isFixture
        ? record.fixture === true && record.slug === fixtureSlug
        : !Object.hasOwn(record, "fixture") && record.slug !== fixtureSlug, "production fixture boundary");
      validateIdentity(record.slug, fileId, slugs, "project slug");
      requireField(isText(record.team) && (isFixture || Object.hasOwn(teams, record.team)), "team reference");
      requireField(record.event === undefined || (isText(record.event) && events.has(record.event)), "event reference");
      requireField(statuses.includes(record.status), "status");
      requireField(isFixture || publicationStates.includes(record.publication), "project publication");
      requireField(record.maturity === undefined || maturities.includes(record.maturity), "project maturity");
      requireField(record.development === undefined || developmentStates.includes(record.development),
        "project development status");
      requireField(record.publishedOn === undefined || isDate(record.publishedOn), "publishedOn");
      validateTranslation(record.tr, "tr");
      if (record.en !== undefined) validateTranslation(record.en, "en");
      requireField(Array.isArray(record.links) && record.links.every(link => isObject(link)
        && linkTypes.includes(link.type) && isHttps(link.url)
        && (link.primary === undefined || (link.primary === true && link.type !== "fork"))
        && (isText(link.label) || (isText(link.label?.tr)
          && (!record.en || isText(link.label.en))))), "HTTPS project links and localized labels");
      requireField(record.links.filter(link => link.primary).length <= 1, "one primary project link");
      requireField(record.category === undefined || ["research", "educational", "visualNovel"].includes(record.category),
        "category");
      requireField(record.technologies === undefined || (Array.isArray(record.technologies)
        && record.technologies.length > 0 && record.technologies.every(isText)), "technologies");
      requireField(record.codeLicense === undefined || isText(record.codeLicense), "code license");
      const hasEnglishDetail = Boolean(record.en && !record.en.summaryOnly);
      if (record.media !== undefined) {
        validateMedia(record.media, hasEnglishDetail);
        if (!isFixture) {
          requireField(record.media.publication === "approved", "media publication");
          requireField([record.media.src, ...(record.media.variants ?? []).map(variant => variant.src)]
            .every(src => src.startsWith("/assets/projects/") && rasterExtension.test(src)),
          "project media must be raster images under /assets/projects/");
        }
      }

      const additionalTeams = record.additionalTeamIds === undefined ? [] : record.additionalTeamIds;
      const additionalEvents = record.additionalEventIds ?? [];
      const previewEvents = Object.hasOwn(archiveProjectEvents, record.slug) ? archiveProjectEvents[record.slug] : [];
      referenceIds(previewEvents, id => events.get(id)?.synthetic, "synthetic project events");
      referenceIds(additionalTeams, id => Object.hasOwn(teams, id), "project.additionalTeamIds");
      referenceIds(additionalEvents, id => events.has(id), "project.additionalEventIds");
      const teamIds = [record.team, ...additionalTeams];
      const eventIds = [...(record.event ? [record.event] : []), ...additionalEvents, ...previewEvents];
      requireField(new Set(teamIds).size === teamIds.length, "duplicate project team");
      requireField(new Set(eventIds).size === eventIds.length, "duplicate project event");
      if (!isFixture) {
        requireField(includePending || record.publication !== "approved"
          || eventIds.every(id => events.get(id).publication === "approved"), "approved project event publication");
        requireField(eventIds.every(id => [undefined, "confirmed", "participated"].includes(events.get(id).participation)),
          "project relationships require confirmed event participation");
        projectRelations.set(record.slug, { teamIds, eventIds, publication: record.publication });
      }

      const event = events.get(record.event);
      const projectEvents = eventIds.map(id => events.get(id));
      const eventVersions = record.eventVersions === undefined ? {} : record.eventVersions;
      requireField(isObject(eventVersions) && Object.entries(eventVersions).every(([id, version]) =>
        eventIds.includes(id) && isText(version)), "project event versions");
      if (!includePending && record.publication !== "approved") return;

      if (!isFixture) {
        projectTeams.add(record.team);
        if (record.status === "documented") documentedProjects++;
      }

      const trUrl = `${locales.tr.projects}${record.slug}/`;
      const enUrl = `${locales.en.projects}${record.slug}/`;
      const primary = record.links.find(link => link.primary) ?? record.links.find(link => link.type === "demo");
      const thumbnail = (record.media?.variants ?? []).filter(variant => variant.width <= 360)
        .sort((a, b) => b.width - a.width)[0];
      for (const lang of ["tr", "en"]) {
        const translation = record[lang];
        if (!translation) continue;
        const url = lang === "tr" || !hasEnglishDetail ? trUrl : enUrl;
        const detailLang = url === trUrl ? "tr" : "en";
        const entry = {
          ...translation, slug: record.slug, lang, url, detailLang, maturity: record.maturity, development: record.development,
          teamId: record.team,
          team: isFixture ? record.team : teams[record.team].name,
          event, events: projectEvents, eventVersions, teamIds, publishedOn: record.publishedOn,
          category: record.category, technologies: record.technologies, codeLicense: record.codeLicense,
          primary: primary && { url: primary.url, label: primary.label[lang] ?? primary.label },
          links: record.links.filter(link => link !== primary)
            .map(link => ({ ...link, label: link.label[lang] ?? link.label })),
          media: record.media && {
            ...record.media,
            thumbnail: thumbnail && {
              ...thumbnail,
              height: Math.round(thumbnail.width * record.media.height / record.media.width)
            }
          },
          alternate: hasEnglishDetail ? (lang === "tr" ? enUrl : trUrl) : undefined
        };
        lists[lang].push(entry);
        if (!translation.summaryOnly) details.push(entry);
      }
    });
  }

  const visibleEvents = Object.fromEntries([...events].filter(([, event]) => includePending || event.publication === "approved"));
  const organization = loadOrganization(content, teams, projectRelations, events, organizationFixture, privateRoster);
  const counts = {
    activeMembers: Object.values(organization.members).filter(isActiveMember).length,
    projects: documentedProjects,
    teams: projectTeams.size,
    events: Object.values(visibleEvents).filter(event => event.temporal === "completed" && event.participation === "participated"
      && event.publication === "approved" && !event.synthetic).length
  };
  const directories = Object.fromEntries(Object.entries(lists).map(([lang, entries]) => {
    const teams = [...new Map(entries.map(entry => [entry.teamId, entry.team]))]
      .sort((a, b) => a[1].localeCompare(b[1], lang));
    const groups = groupProjects(entries);
    const visibleMaturities = new Set(entries.map(entry => entry.maturity));
    return [lang, { groups, ids: groups.map(group => group.id), teams,
      maturities: maturities.filter(maturity => visibleMaturities.has(maturity)) }];
  }));
  const albums = loadAlbums(content, archiveFixture, definitions, events, teams, projectRelations);
  return { lists, details, directories, events: visibleEvents, counts, organization, locations, archive: { definitions, albums } };
}

function loadStatistics(path, counts, { review = false, archiveFixture } = {}) {
  return readRecord(path, records => {
    requireField(Array.isArray(records), "statistics list");
    return records.flatMap(record => {
      requireField(isObject(record) && isText(record.label?.tr) && isText(record.label?.en), "statistic labels");
      const { source, id, publication, verifiedOn, value, label } = record;
      if (source === "manual") {
        requireField(Number.isSafeInteger(value) && value >= 0 && isDate(verifiedOn)
          && (id === undefined || (isText(id) && slugPattern.test(id)))
          && publicationStates.includes(publication), "manual statistic value, verification and publication");
        return review && !archiveFixture || publication === "approved" ? [{ value, label, id }] : [];
      }
      requireField(Object.hasOwn(counts, source) && value === undefined
        && publication === undefined && verifiedOn === undefined, "derived statistic source");
      return counts[source] > 0 ? [{ value: counts[source], label, source }] : [];
    });
  });
}

function validateChannels(site) {
  requireField(Array.isArray(site.channels), "channel list");
  const ids = new Set();
  const urls = new Set();
  const identities = new Set();
  const footerGroups = site.navigation.footerGroups.map(group => group.id);
  for (const channel of site.channels) {
    requireField(isObject(channel) && isText(channel.id) && slugPattern.test(channel.id)
      && !ids.has(channel.id), "unique channel id");
    requireField(["school", "email", "github", "repository", "social"].includes(channel.kind), "channel kind");
    requireField(!urls.has(channel.url) && (channel.kind === "email"
      ? /^mailto:[^@\s?#]+@[^@\s?#]+\.[^@\s?#]+$/.test(channel.url)
      : isHttps(channel.url)), "unique channel destination matching its kind");
    requireField(isText(channel.label?.tr) && isText(channel.label?.en), "channel labels");
    requireField(["school", "community", "projects", "social"].includes(channel.contact)
      && (channel.footer === undefined || footerGroups.includes(channel.footer))
      && (channel.footerIcon === undefined || (channel.kind === "github" && footerGroups.includes(channel.footerIcon))),
    "channel placement");
    requireField(channel.language === undefined || Object.hasOwn(site.locales, channel.language), "channel language");
    requireField(["baseline", ...publicationStates].includes(channel.publication)
      && (channel.publication !== "baseline" || ["school", "github", "website-source"].includes(channel.id)),
    "channel publication");
    if (channel.sameAs === true) {
      const identity = new URL(channel.url);
      const external = identity.hostname.includes(".") && !identity.hostname.endsWith(".localhost")
        && !/^\d[\d.]*$/.test(identity.hostname) && identity.origin !== site.origin;
      const profilePath = identity.pathname.split("/").filter(Boolean);
      requireField(external && identity.protocol === "https:" && !identity.port
        && !identity.search && !identity.hash && profilePath.length
        && ((channel.kind === "github" && channel.contact === "projects"
          && identity.hostname === "github.com" && profilePath.length === 1)
          || (channel.kind === "social" && channel.contact === "social")), "institutional identity URL");
      requireField(channel.publication === "approved" || channel.publication === "baseline", "identity channel publication");
      const identityKey = identity.origin + identity.pathname.replace(/\/+$/, "");
      requireField(!identities.has(identityKey), "unique institutional identity URL");
      identities.add(identityKey);
    } else {
      requireField(channel.sameAs === undefined || channel.sameAs === false, "identity channel selection");
    }
    ids.add(channel.id);
    urls.add(channel.url);
  }
}

module.exports = { loadCatalog, loadStatistics, validateChannels };
