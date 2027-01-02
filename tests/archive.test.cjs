const assert = require("node:assert/strict");
const { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { test } = require("node:test");
const { loadCatalog } = require("../scripts/catalog.cjs");
const { archivePages } = require("../scripts/archive-pages.cjs");
const { organizationPages } = require("../scripts/organization-pages.cjs");
const { validateGalleryWebp } = require("../scripts/archive-content.cjs");
const { locales } = require("../src/_data/site.json");
const organizationCopy = require("../src/_data/organizationCopy.json");
const archiveCopy = require("../src/_data/archiveCopy.json");

const translated = { tr: "Örnek", en: "Example" };
const event = {
  id: "sample-event", slug: "sample-public", name: "Sample event", summary: translated,
  kind: "workshop", roles: ["organizer"], format: "physical",
  startOn: "2027-02-12", statusOn: "2026-12-12", status: "planned", publication: "approved"
};
const album = {
  id: "sample-album", slug: "sample-photos", title: translated, startOn: "2026-12-10",
  categoryIds: ["workshops", "community"], eventId: event.id, projectIds: ["earthsona"],
  teamIds: ["asteronix"], publication: "approved", coverId: "example",
  photos: [{ id: "example", publication: "approved", alt: translated, caption: translated, credit: "Test credit",
    display: { src: "/assets/gallery/sample-album/example.webp", width: 1400, height: 700 },
    thumbnails: [{ src: "/assets/gallery/sample-album/example-320.webp", width: 320, height: 160 }] }]
};

function isolated(t) {
  const root = mkdtempSync(join(tmpdir(), "uhret-archive-test-"));
  const content = join(root, "content");
  cpSync("content", content, { recursive: true });
  // Gallery fixtures exercise an independent catalogue with no production albums.
  rmSync(join(content, "albums"), { recursive: true });
  mkdirSync(join(content, "albums"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (file, record) => writeFileSync(join(content, file), JSON.stringify(record));
  const writeEvent = (record, filename = record.id) => write("events/" + filename + ".json", record);
  const writeAlbum = record => write("albums/" + record.id + ".json", record);
  const load = options => loadCatalog(content, locales, options);
  return { root, content, writeEvent, writeAlbum, load };
}

test("event archives validate translations, IDs, slugs, roles, dates and optional schedule fields", t => {
  const { writeEvent, load } = isolated(t);
  const invalid = [
    [{ id: "another-id" }, /must match the filename/],
    [{ summary: { en: "Only English" } }, /bilingual summary/],
    [{ kind: "missing" }, /event type/],
    [{ roles: ["organizer", "co-organizer"] }, /role combination/],
    [{ roles: ["organizer", "organizer"] }, /duplicate event UHRET roles/],
    [{ startOn: "2027-02-29" }, /event dates/],
    [{ endOn: "2027-02-10" }, /event dates/],
    [{ startTime: "25:30", timeZone: "Europe/Istanbul" }, /event start time/],
    [{ startTime: "09:00", timeZone: "Europe/Unknown" }, /event timezone/],
    [{ endTime: "10:00", startTime: "13:00", timeZone: "Europe/Istanbul" }, /event end time/],
    [{ status: "documented" }, /verification date/],
    [{ status: "documented", startOn: "2026-11-10" }, /verification source/],
    [{ publication: "public" }, /event publication/],
    [{ organizerUrl: "http://example.org/" }, /event organizerUrl/],
    [{ anticipated: { students: 1 } }, /internal planning/],
    [{ eligibility: translated }, /internal planning/],
    [{ scheduleNote: translated }, /internal planning/]
  ];
  for (const [change, issue] of invalid) {
    writeEvent({ ...event, ...change }, event.id);
    assert.throws(load, issue);
  }
  writeEvent({ ...event, startTime: "09:00", timeZone: "Europe/Istanbul" });
  assert.equal(load().counts.events, 4);
  writeEvent({ ...event, endTime: "18:00", timeZone: "Etc/GMT+3" });
  assert.equal(load().events[event.id].endTime, "18:00");
  assert.deepEqual(load().organization.events[event.id].projectIds, []);
  writeEvent({ ...event, id: "duplicate" });
  assert.throws(load, /duplicate event slug/);
});

test("albums share canonical paths across categories and build explicit reverse relationships", t => {
  const { writeEvent, writeAlbum, load } = isolated(t);
  writeEvent({ ...event, startOn: "2027-01-10" });
  writeAlbum(album);
  const second = structuredClone(album);
  second.id = "second-album";
  second.slug = "second-photos";
  second.title = { tr: "İkinci", en: "Second" };
  second.photos[0].display.src = second.photos[0].display.src.replace(album.id, second.id);
  second.photos[0].thumbnails[0].src = second.photos[0].thumbnails[0].src.replace(album.id, second.id);
  writeAlbum(second);
  const independent = structuredClone(second);
  independent.id = "independent-album";
  independent.slug = independent.id;
  independent.title = { tr: "Bağımsız", en: "Independent" };
  delete independent.eventId;
  delete independent.projectIds;
  delete independent.teamIds;
  independent.photos[0].display.src = independent.photos[0].display.src.replace(second.id, independent.id);
  independent.photos[0].thumbnails[0].src = independent.photos[0].thumbnails[0].src.replace(second.id, independent.id);
  writeAlbum(independent);
  const catalog = load();
  const views = Object.fromEntries(organizationPages(catalog, locales, organizationCopy));
  for (const [lang, view] of Object.entries(archivePages(catalog, locales, archiveCopy, views))) {
    const pages = new Map(view.pages.map(page => [page.url, page]));
    const locale = locales[lang];
    assert.equal(view.highlight.id, event.id);
    assert.equal(pages.get(locale.gallery).description, archiveCopy[lang].galleryDescription);
    assert.equal(pages.get(locale.events + event.slug + "/").relatedAlbums.length, 2);
    assert.equal(pages.get(locale.gallery + independent.slug + "/").event, undefined);
    assert.equal(view.projectAlbums.earthsona.length, 2);
    assert.equal(view.teamAlbums.asteronix.length, 2);
    assert.equal(view.pages.filter(page => page.kind === "album").length, 3);
    assert.equal(view.pages.filter(page => page.kind === "category").length, 2);
    assert.equal(pages.has(locale.gallery + locale.galleryCategory + "/hackathons/"), false);
  }
});

test("album validation rejects removed links, reserved routes and ineligible media", t => {
  const { writeEvent, writeAlbum, load, content } = isolated(t);
  writeEvent(event);
  for (const [change, issue] of [
    [{ slug: "category" }, /album route slug/],
    [{ categoryIds: ["missing"] }, /categories reference/],
    [{ coverId: "missing" }, /eligible photo/],
    [{ teamIds: ["missing"] }, /album teams reference/],
    [{ projectIds: ["missing"] }, /album projects reference/],
    [{ photos: [{ ...album.photos[0], alt: { tr: "Eksik" } }] }, /bilingual alt/],
    [{ photos: [{ ...album.photos[0], publication: "pending" }] }, /eligible photo/],
    [{ photos: [{ ...album.photos[0], display: { ...album.photos[0].display, src: "/assets/gallery/../test.webp" } }] },
      /derivative path/]
  ]) {
    writeAlbum({ ...album, ...change });
    assert.throws(load, issue);
  }
  writeAlbum({ ...album, publication: "pending" });
  const pendingCatalog = load();
  assert.equal(pendingCatalog.archive.albums.length, 0);
  const views = Object.fromEntries(organizationPages(pendingCatalog, locales, organizationCopy));
  for (const [lang, view] of Object.entries(archivePages(pendingCatalog, locales, archiveCopy, views))) {
    assert.equal(view.pages.find(page => page.kind === "gallery").description, archiveCopy[lang].emptyGallery);
  }
  writeAlbum(album);
  writeEvent({ ...event, publication: "pending" });
  assert.throws(load, /approved album event publication/);
  rmSync(join(content, "events", event.id + ".json"));
  assert.throws(load, /album event reference/);
  writeAlbum({ ...album, eventId: undefined });
  assert.equal(load().archive.albums.length, 1);
  writeAlbum({ ...album, slug: album.slug, id: "z-duplicate", eventId: undefined });
  assert.throws(load, /duplicate album slug/);
});

test("production rejects synthetic records and the WebP gate rejects metadata and wrong dimensions", t => {
  const { root, writeEvent, load } = isolated(t);
  writeEvent({ ...event, id: "fixture-example", slug: "fixture-example" });
  assert.throws(load, /fixture prefix/);
  assert.throws(() => load({ archiveFixture: root }), /isolated review/);
  const file = join(root, "photo.webp");
  // Static lossless 1×1 WebP from an abstract test image.
  const webp = Buffer.from("UklGRhYAAABXRUJQVlA4TAoAAAAvAAAAAIiI/gcA", "base64");
  writeFileSync(file, webp);
  const image = { src: "photo.webp", width: 1, height: 1 };
  assert.doesNotThrow(() => validateGalleryWebp(file, image, true));
  assert.throws(() => validateGalleryWebp(file, { ...image, width: 2 }, true), /dimensions/);
  const metadata = Buffer.concat([webp, Buffer.from("45584946020000000000", "hex")]);
  metadata.writeUInt32LE(metadata.length - 8, 4);
  writeFileSync(file, metadata);
  assert.throws(() => validateGalleryWebp(file, image, true), /metadata/);
});

test("an added event type and populated category use the same projections", t => {
  const { writeEvent, writeAlbum, load, content } = isolated(t);
  const file = join(content, "archive-taxonomy.json");
  const taxonomy = JSON.parse(readFileSync(file));
  taxonomy.types["showcase"] = { tr: "Sergi", en: "Showcase" };
  taxonomy.categories["showcases"] = { slug: "showcases", label: translated, description: translated };
  writeFileSync(file, JSON.stringify(taxonomy));
  writeEvent({ ...event, kind: "showcase" });
  writeAlbum({ ...album, categoryIds: ["showcases"] });
  const catalog = load();
  const views = Object.fromEntries(organizationPages(catalog, locales, organizationCopy));
  const pages = archivePages(catalog, locales, archiveCopy, views).en.pages;
  assert(pages.some(page => page.kind === "category" && page.url === "/en/gallery/category/showcases/"));
  const typeFilter = pages.find(page => page.kind === "events").filters.find(filter => filter.key === "kind");
  assert(typeFilter.options.some(([id, label]) => id === "showcase" && label === "Showcase"));
  taxonomy.categories["showcases"].slug = taxonomy.categories.workshops.slug;
  writeFileSync(file, JSON.stringify(taxonomy));
  assert.throws(load, /duplicate slug/);
});

test("the synthetic completed event is visible in review and excluded from production counts", t => {
  const { root, load } = isolated(t);
  const fixture = join(root, "fixture");
  mkdirSync(join(fixture, "events"), { recursive: true });
  writeFileSync(join(fixture, "project-events.json"), JSON.stringify({ earthsona: ["fixture-completed"] }));
  writeFileSync(join(fixture, "events", "fixture-completed.json"), JSON.stringify({
    ...event, id: "fixture-completed", slug: "fixture-completed", status: "documented",
    startOn: "2026-12-01", roles: ["participant"], source: "https://example.org/"
  }));
  const preview = load({ review: true, archiveFixture: fixture });
  const production = load();
  assert.equal(preview.counts.events, 4);
  assert.deepEqual(preview.counts, production.counts);
  assert.deepEqual(preview.organization.events["fixture-completed"].projectIds, ["earthsona"]);
  assert.equal(preview.organization.events["fixture-completed"].registrations.length, 0);
  assert.equal(production.events["fixture-completed"], undefined);
});

test("eligible event covers support standalone artwork and reuse the album cover by reference", t => {
  const { writeEvent, writeAlbum, load } = isolated(t);
  const { eventCover } = require("../scripts/archive-content.cjs");
  for (const type of ["event-logo", "organizer-logo", "poster", "photo", "group-photo"]) {
    const cover = { ...album.photos[0], type,
      display: { ...album.photos[0].display, src: "/assets/events/sample-event/cover.webp" },
      thumbnails: [{ ...album.photos[0].thumbnails[0], src: "/assets/events/sample-event/cover-small.webp" }] };
    writeEvent({ ...event, cover });
    assert.equal(eventCover(load().events[event.id], []).type, type);
    writeEvent({ ...event, cover: { ...cover, publication: "pending" } });
    assert.equal(eventCover(load().events[event.id], []), undefined);
    writeEvent({ ...event, cover: { ...cover, thumbnails: [{ ...cover.thumbnails[0], height: 300 }] } });
    assert.throws(load, /thumbnail ordering/);
  }
  writeEvent({ ...event, cover: { albumId: album.id } });
  assert.equal(eventCover(load().events[event.id], []), undefined);
  writeAlbum(album);
  const { events, archive } = load();
  assert.deepEqual(eventCover(events[event.id], archive.albums).display, album.photos[0].thumbnails.at(-1));
});

test("event venues share a checked location and fall back to unlinked legacy text", t => {
  const { writeEvent, load, content } = isolated(t);
  const { eventLocation } = require("../scripts/locations.cjs");
  writeEvent({ ...event, locationId: "arena-nilufer" });
  const record = load().events[event.id];
  assert.equal(eventLocation(record, "tr").label, "Arena Okulları, Nilüfer, Bursa");
  assert.match(eventLocation(record, "en").url, /google\.com\/maps\?cid=\d+$/);
  writeEvent({ ...event, location: "Bursa" });
  assert.deepEqual(eventLocation(load().events[event.id], "tr"), { label: "Bursa", url: undefined });
  writeEvent({ ...event, locationId: "missing" });
  assert.throws(load, /location reference/);
  const file = join(content, "locations.json");
  const locations = JSON.parse(readFileSync(file, "utf8"));
  locations.oztimurlar.mapUrl = "https://www.openstreetmap.org/way/123";
  writeFileSync(file, JSON.stringify(locations));
  writeEvent({ ...event, locationId: "oztimurlar" });
  assert.equal(eventLocation(load().events[event.id], "en").url, locations.oztimurlar.mapUrl);
  locations.oztimurlar.mapUrl = "https://www.google.com/maps/embed/v1/place?q=school";
  writeFileSync(file, JSON.stringify(locations));
  assert.throws(load, /map link and verification source/);
});

test("challenge destinations are separate from team registrations and historical captaincy is explicit", t => {
  const { writeEvent, load } = isolated(t);
  const nasa = require("../content/events/space-apps-bursa-2026.json");
  const teams = Object.values(nasa.teamContext);
  assert.equal(teams.length, 5);
  assert.equal(new Set(teams.map(team => team.challengeUrl)).size, 5);
  assert(teams.every(team => new URL(team.challengeUrl).pathname.startsWith("/2026/challenges/")
    && new URL(team.source).pathname.startsWith("/2026/find-a-team/")));
  assert.equal(nasa.registrations.filter(person => person.confirmedCaptain).length, 5);
  const invalid = structuredClone(nasa);
  invalid.teamContext["7page"].challengeUrl = invalid.teamContext["7page"].source;
  writeEvent(invalid);
  assert.throws(load, /team context source and challenge/);
  const legacy = structuredClone(nasa);
  delete legacy.teamContext["7page"].challengeUrl;
  delete legacy.registrations.find(person => person.confirmedCaptain).confirmedCaptain;
  writeEvent(legacy);
  assert.equal(load().organization.events[nasa.id].registrations.filter(person => person.confirmedCaptain).length, 4);
  const captain = legacy.registrations.find(person => person.designation === "owner" && !person.confirmedCaptain);
  delete captain.designation;
  captain.confirmedCaptain = true;
  writeEvent(legacy);
  assert.equal(load().organization.events[nasa.id].registrations.filter(person => person.confirmedCaptain).length, 5);
});

test("the public calendar keeps temporal state, documented participation and private planning independent", () => {
  const current = loadCatalog("content", locales);
  const future = loadCatalog("content", locales, { referenceAt: "2027-05-01T00:00:00Z" });
  const events = Object.values(current.events);
  assert.equal(events.length, 8);
  assert.equal(current.counts.events, 4);
  assert.equal(future.counts.events, 4);
  assert.equal(Object.values(future.events).filter(item => item.temporal === "completed").length, 7);
  for (const event of Object.values(current.organization.events).filter(item => item.temporal === "upcoming")) {
    assert.equal(event.anticipated, undefined);
    assert.deepEqual(event.registrations, []);
    assert.deepEqual(event.teamIds, []);
    assert.deepEqual(event.memberIds, []);
    assert.deepEqual(event.projectIds, []);
  }
});

test("Cosmo's Central Time deadline is the following day in Türkiye", () => {
  const { events } = loadCatalog("content", locales, { referenceAt: "2027-01-18T21:59:59Z" });
  const event = events["cosmo-hacks-2026"];
  assert.equal(event.temporal, "ongoing");
  const submission = event.milestones.find(item => item.kind === "submission");
  assert.deepEqual([event.endOn, submission.officialDate, submission.officialTime, submission.startOn, submission.time],
    ["2027-01-18", "2027-01-18", "16:00", "2027-01-19", "01:00"]);
});

test("CYBERPEAK distinguishes doors from program and removed events stay absent", () => {
  const { events } = loadCatalog("content", locales);
  const summit = events["cyberpeak-2026"];
  assert.deepEqual([summit.startOn, summit.startTime, summit.endTime, summit.milestones[0].time],
    ["2026-12-22", "10:30", "15:30", "10:00"]);
  assert.equal(events["way-league-2026"], undefined);
});

test("Harvard’s intended local hub is ITU and participation remains planned", () => {
  const { events } = loadCatalog("content", locales);
  const event = events["harvard-hsil-hackathon-2027"];
  assert.equal(event.participation, "planned");
  assert.equal(event.publicLocation, undefined);
  assert.match(event.summary.en, /preferred local hub/);
  assert.equal(event.verificationSource, "https://harvardhsil.itu.edu.tr/");
  assert.equal(event.eligibility, undefined);
  assert.equal(event.registrationDeadline, "2027-01-30");
});

test("homepage selects up to three approved upcoming events in both languages", () => {
  for (const [referenceAt, expected] of [
    ["2027-01-02T01:45:20Z", ["cosmo-hacks-2026", "demirtaspasa-calistayi-2027", "harvard-hsil-hackathon-2027"]],
    ["2027-01-19T09:00:00Z", ["harvard-hsil-hackathon-2027"]],
    ["2027-05-01T09:00:00Z", []]
  ]) {
    const catalogue = loadCatalog("content", locales, { referenceAt });
    const views = Object.fromEntries(organizationPages(catalogue, locales, organizationCopy));
    for (const [lang, view] of Object.entries(archivePages(catalogue, locales, archiveCopy, views))) {
      assert.deepEqual(view.upcoming.map(event => event.id), expected);
      assert.ok(view.upcoming.every(event => event.url.startsWith(locales[lang].events)));
    }
  }
});

test("archive presentation keeps meaningful roles and localizes the MTKB map", () => {
  const catalogue = loadCatalog("content", locales);
  const nasa = catalogue.events["space-apps-bursa-2026"];
  nasa.roles.push("supporter", "organizer");
  const views = Object.fromEntries(organizationPages(catalogue, locales, organizationCopy));
  for (const [lang, view] of Object.entries(archivePages(catalogue, locales, archiveCopy, views))) {
    assert.deepEqual(view.pages.find(page => page.id === nasa.id).displayRoles, ["supporter", "organizer"]);
    const mtkb = view.pages.find(page => page.id === "mtkb-bursa-2026");
    assert.match(mtkb.venueLink.label, /Mete Cengiz/);
    assert.match(mtkb.venueLink.url, /Mete%20Cengiz/);
    assert.equal(mtkb.milestones[0].closed, true);
  }
  assert.equal(catalogue.counts.events, 4);
});

test("removed events are absent and non-participation remains a supported state", t => {
  const { writeEvent, load } = isolated(t);
  const id = "btu-evredot-game-jam-2026";
  const original = load();
  assert.equal(original.events[id], undefined);
  writeEvent({ ...event, status: "planned", participation: "not-participating" });
  const catalogue = load();
  const views = Object.fromEntries(organizationPages(catalogue, locales, organizationCopy));
  for (const [lang, view] of Object.entries(archivePages(catalogue, locales, archiveCopy, views))) {
    const directory = view.pages.find(page => page.kind === "events");
    assert.equal(view.pages.some(page => page.id === id), false);
    assert.equal(view.upcoming.some(item => item.id === event.id), false);
    assert.equal(directory.filters.find(filter => filter.key === "participation").options
      .find(([state]) => state === "not-participating")[1], lang === "tr" ? "Katılmıyor" : "Not participating");
    assert.deepEqual(directory.filters.find(filter => filter.key === "status").options.map(([id]) => id),
      ["upcoming", "ongoing", "completed", "postponed", "cancelled"]);
  }
});

test("an isolated cancellation keeps its archive entry and closes future registration", t => {
  const { writeEvent, load } = isolated(t);
  writeEvent({ ...event, status: "cancelled", participation: "planned",
    registrationDeadline: "2027-02-01", registrationUrl: "https://example.invalid/register" });
  const catalogue = load();
  const views = Object.fromEntries(organizationPages(catalogue, locales, organizationCopy));
  for (const view of Object.values(archivePages(catalogue, locales, archiveCopy, views))) {
    assert.equal(view.upcoming.some(item => item.id === event.id), false);
    const detail = view.pages.find(page => page.id === event.id);
    assert.equal(detail.status, "cancelled");
    assert.equal(detail.participation, "planned");
    assert.equal(detail.registrationUrl, undefined);
    assert.equal(detail.milestones.find(item => item.kind === "registration").closed, true);
    assert.equal(view.pages.find(page => page.kind === "events").groups.find(group => group.id === "cancelled").items[0].id, event.id);
  }
  assert.equal(catalogue.counts.events, 4);
});

test("v2.2.5 derives direct and event-scoped participation without adding canonical teams", () => {
  const catalogue = loadCatalog("content", locales);
  const { organization, counts, archive } = catalogue;
  const dev = organization.events["gdg-devfest-bursa-2026"];
  const cosmo = organization.events["cosmo-hacks-2026"];
  const devIds = ["sa26-01", "sa26-04", "sa26-05", "sa26-06", "sa26-07", "sa26-08", "sa26-11", "sa26-13"];
  const cosmoIds = ["sa26-01", "sa26-04", "sa26-06", "sa26-07", "sa26-08", "sa26-10", "sa26-11", "sa26-13", "sa26-14", "sa26-15"];
  assert.deepEqual(counts, { activeMembers: 15, projects: 5, teams: 5, events: 4 });
  assert.deepEqual([...dev.memberIds].sort(), devIds);
  assert.deepEqual([...cosmo.memberIds].sort(), cosmoIds);
  assert.deepEqual(cosmo.internalTeams.map(roster => [roster.memberIds.length, roster.captainId]),
    [[3, "sa26-13"], [3, "sa26-10"], [4, "sa26-04"]]);
  for (const event of [dev, cosmo]) {
    assert.deepEqual(event.teamIds, []);
    assert.deepEqual(event.projectIds, []);
    assert.deepEqual(event.registrations, []);
  }
  assert.equal(dev.temporal, "completed");
  assert.equal(cosmo.temporal, "ongoing");
  assert.equal(cosmo.participation, "participating");
  assert.equal(organization.advisors.length, 1);
  assert.equal(archive.albums.length, 3);
  const album = archive.albums.find(item => item.eventId === dev.id);
  assert.equal(album.eventId, dev.id);
  assert.equal(album.cover.id, "photo-04");
  assert.equal(album.photos[0].id, "photo-01");
  assert.deepEqual(album.photos.map(photo => photo.id), Array.from({ length: 7 }, (_, i) => `photo-0${i + 1}`));
  assert(album.photos.every(photo => photo.credit === "UHRET"));
  const views = Object.fromEntries(organizationPages(catalogue, locales, organizationCopy));
  for (const [lang, view] of Object.entries(archivePages(catalogue, locales, archiveCopy, views))) {
    const devPage = view.pages.find(page => page.kind === "event" && page.id === dev.id);
    const cosmoPage = view.pages.find(page => page.id === cosmo.id);
    assert.equal(devPage.otherMembers.length, 8);
    assert.equal(devPage.media.display.src, album.photos[3].thumbnails.at(-1).src);
    assert.deepEqual(cosmoPage.internalTeams.map(roster => roster.participants.length), [3, 3, 4]);
    assert(cosmoPage.internalTeams.every(roster => roster.participants.filter(person => person.confirmedCaptain).length === 1));
    assert.equal(cosmoPage.otherMembers.length, 0);
    assert.equal(devPage.relatedAlbums[0].url, locales[lang].gallery + album.slug + "/");
    assert.equal(views[lang].profiles.length, 15);
    for (const profile of views[lang].profiles) {
      assert.equal(profile.events.some(event => event.id === dev.id), devIds.includes(profile.id));
      assert.equal(profile.events.some(event => event.id === cosmo.id), cosmoIds.includes(profile.id));
      if (cosmoIds.includes(profile.id)) assert.equal(profile.events.find(event => event.id === cosmo.id).endOn, "2027-01-19");
    }
  }
});

test("event-scoped teams reject duplicate, missing and unauthorized participants", t => {
  const { writeEvent, load } = isolated(t);
  const cosmo = require("../content/events/cosmo-hacks-2026.json");
  for (const mutate of [
    rosters => rosters[0].memberIds.push(rosters[1].memberIds[0]),
    rosters => rosters[0].memberIds.push("missing-member"),
    rosters => rosters[0].captainId = "missing-member"
  ]) {
    const record = structuredClone(cosmo);
    mutate(record.internalTeams);
    writeEvent(record);
    assert.throws(load, /internal event/);
  }
  writeEvent({ ...cosmo, participation: "planned" });
  assert.throws(load, /prospective event|internal teams/);
});

test("full gallery WebP accepts only the approved ICC profile and scoped dimensions and size", t => {
  const { root } = isolated(t);
  const photos = require("../content/albums/gdg-devfest-bursa-2026.json").photos;
  // Native lazy loading may fetch all seven most detailed thumbnails near the viewport.
  const thumbnailBytes = photos.reduce((total, photo) => total + readFileSync("src" + photo.thumbnails.at(-1).src).length, 0);
  const logoBytes = readFileSync("src/assets/brand/uhret.webp").length;
  assert(thumbnailBytes + logoBytes <= 120 * 1024);
  for (const photo of photos) {
    assert.doesNotThrow(() => validateGalleryWebp("src" + photo.display.src, photo.display, false, true));
    for (const thumb of photo.thumbnails) {
      assert.doesNotThrow(() => validateGalleryWebp("src" + thumb.src, thumb, true, true));
    }
  }
  const { display } = photos[0];
  const original = readFileSync("src" + display.src);
  const file = join(root, "modified.webp");
  writeFileSync(file, original);
  assert.throws(() => validateGalleryWebp(file, display, false), /metadata|ICC/);
  assert.throws(() => validateGalleryWebp(file, display, true, true), /budget|metadata/);
  const changed = Buffer.from(original);
  const icc = changed.indexOf("ICCP") + 8;
  changed[icc + 100] ^= 1;
  writeFileSync(file, changed);
  assert.throws(() => validateGalleryWebp(file, display, false, true), /ICC/);
  const animated = Buffer.from(original);
  animated[20] |= 0x02;
  writeFileSync(file, animated);
  assert.throws(() => validateGalleryWebp(file, display, false, true), /ICC|canvas/);
  const metadata = Buffer.concat([original, Buffer.from("584d5020020000000000", "hex")]);
  metadata.writeUInt32LE(metadata.length - 8, 4);
  writeFileSync(file, metadata);
  assert.throws(() => validateGalleryWebp(file, display, false, true), /metadata/);
  writeFileSync(file, Buffer.from("invalid image"));
  assert.throws(() => validateGalleryWebp(file, display, false, true), /header/);
});

test("CYBERPEAK links exactly eleven students and its album in both languages", () => {
  const catalog = loadCatalog("content", locales);
  const id = "cyberpeak-2026";
  const event = catalog.organization.events[id];
  const ids = ["member-halilibrahimyaman", "sa26-04", "sa26-05", "sa26-06", "sa26-07", "sa26-08",
    "sa26-09", "sa26-10", "sa26-11", "sa26-13", "sa26-15"];
  assert.deepEqual([event.temporal, event.participation, event.roles], ["completed", "participated", ["participant"]]);
  assert.deepEqual([...event.memberIds].sort(), ids);
  assert.deepEqual([event.teamIds, event.projectIds, event.registrations, event.internalTeams ?? []], [[], [], [], []]);
  const views = Object.fromEntries(organizationPages(catalog, locales, organizationCopy));
  for (const [lang, view] of Object.entries(archivePages(catalog, locales, archiveCopy, views))) {
    const detail = view.pages.find(page => page.kind === "event" && page.id === id);
    const album = view.pages.find(page => page.kind === "album" && page.id === id);
    const groups = view.pages.find(page => page.kind === "events").groups;
    assert.deepEqual(groups.find(group => group.id === "completed").items.map(item => item.id),
      ["mtkb-bursa-2026", id, "gdg-devfest-bursa-2026", "space-apps-bursa-2026"]);
    assert(!view.upcoming.some(item => item.id === id));
    assert.deepEqual(detail.relatedAlbums.map(item => item.url), [album.url]);
    assert.equal(album.event.url, detail.url);
    assert.deepEqual(detail.media.display, album.photos[0].thumbnails.at(-1));
    assert.equal(detail.otherMembers.length, ids.length);
    for (const profile of views[lang].profiles) {
      const expected = Number(ids.includes(profile.id));
      assert.equal(profile.events.filter(item => item.url === detail.url).length, expected);
      assert.equal(detail.otherMembers.filter(item => item.url === profile.url && item.name === profile.name).length, expected);
    }
  }
});

test("CYBERPEAK keeps ordered, credited photos and bounds even eager preview downloads", () => {
  const album = require("../content/albums/cyberpeak-2026.json");
  assert.equal(album.coverId, "photo-01");
  assert.equal(album.photos.length, 12);
  let total = readFileSync("src/assets/brand/uhret.webp").length;
  for (const [index, photo] of album.photos.entries()) {
    const number = ["01", "02", "03", "04", "05", "06", "09", "10", "11", "12", "13", "14"][index];
    assert.equal(photo.id, "photo-" + number);
    assert(photo.display.src.startsWith("/assets/gallery/cyberpeak-2026/" + number + "-cyberpeak-"));
    assert.equal(photo.credit, "UHRET");
    for (const lang of ["tr", "en"]) assert(photo.caption[lang] && photo.alt[lang] !== photo.caption[lang]);
    assert.deepEqual(photo.thumbnails.map(image => Math.max(image.width, image.height)), [320, 480]);
    total += Math.max(...photo.thumbnails.map(image => readFileSync("src" + image.src).length));
  }
  assert(total <= 120 * 1024);
});

test("large WebP exceptions require both the exact bytes and the approved full-size path", t => {
  const { root } = isolated(t);
  const file = join(root, "changed.webp");
  const { photos } = require("../content/albums/cyberpeak-2026.json");
  const large = photos.filter(photo => readFileSync("src" + photo.display.src).length > 400 * 1024);
  assert.deepEqual(large.map(photo => photo.id), ["photo-01", "photo-11", "photo-13", "photo-14"]);
  for (const { display } of large) {
    const path = "src" + display.src;
    validateGalleryWebp(path, display, false, true);
    assert.throws(() => validateGalleryWebp(path, { ...display, src: "/assets/gallery/other/photo.webp" }, false, true), /budget/);
    assert.throws(() => validateGalleryWebp(path, display, true, true), /budget/);
    assert.throws(() => validateGalleryWebp(path, display, false), /budget/);
    const changed = readFileSync(path);
    changed[changed.length - 1] ^= 1;
    writeFileSync(file, changed);
    assert.throws(() => validateGalleryWebp(file, display, false, true), /budget/);
  }
});

test("only verified active events lead both lists, once per locale", () => {
  const catalogue = loadCatalog("content", locales, { referenceAt: "2027-01-16T07:00:00Z" });
  const meeting = catalogue.events["demirtaspasa-calistayi-2027"];
  assert.equal(meeting.temporal, "ongoing");
  assert.equal(meeting.participation, "planned");
  for (const participating of [false, true]) {
    if (participating) meeting.participation = "participating";
    const views = Object.fromEntries(organizationPages(catalogue, locales, organizationCopy));
    for (const view of Object.values(archivePages(catalogue, locales, archiveCopy, views))) {
      const { groups, items } = view.pages.find(page => page.kind === "events");
      assert.equal(groups[0].id, "active");
      assert.equal(groups[0].items.length, participating ? 2 : 1);
      assert.deepEqual(groups.flatMap(group => group.items.map(item => item.id)).sort(), items.map(item => item.id).sort());
      assert.equal(view.upcoming.some(item => item.id === meeting.id), participating);
      assert.equal(view.upcoming[0].id, "cosmo-hacks-2026");
      assert.equal(view.upcoming.some(item => item.period), false);
    }
  }
  const later = loadCatalog("content", locales, { referenceAt: "2027-01-18T15:00:00Z" });
  assert.equal(later.events[meeting.id].temporal, "completed");
  assert.equal(later.events[meeting.id].participation, "planned");
  assert.equal(later.counts.events, 4);
});

test("announced periods have a filter year but no synthetic date or inferred attendance", t => {
  const { load, writeEvent } = isolated(t);
  const catalogue = load();
  const training = catalogue.events["mta-ar-ge-proje-egitimi-2027"];
  assert.equal(training.startOn, undefined);
  assert.equal(training.milestones[0].time, "23:59");
  const views = Object.fromEntries(organizationPages(catalogue, locales, organizationCopy));
  for (const view of Object.values(archivePages(catalogue, locales, archiveCopy, views))) {
    assert.equal(view.pages.find(page => page.id === training.id).year, "2027");
  }
  for (const invalid of [{ startOn: "2027-01-01" }, { period: { year: 2027 } },
    { endTime: "12:30" }, { status: "scheduled" }, { participation: "participated" }]) {
    writeEvent({ ...event, startOn: undefined, participation: "under-consideration", period: training.period, ...invalid });
    assert.throws(load, /announced period/);
  }
});
