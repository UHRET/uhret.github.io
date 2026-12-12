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
    [{ publication: "public" }, /event publication/]
  ];
  for (const [change, issue] of invalid) {
    writeEvent({ ...event, ...change }, event.id);
    assert.throws(load, issue);
  }
  writeEvent({ ...event, startTime: "09:00", timeZone: "Europe/Istanbul" });
  assert.equal(load().counts.events, 1);
  writeEvent({ ...event, endTime: "18:00", timeZone: "Etc/GMT+3" });
  assert.equal(load().events[event.id].endTime, "18:00");
  assert.deepEqual(load().organization.events[event.id].projectIds, []);
  writeEvent({ ...event, id: "duplicate" });
  assert.throws(load, /duplicate event slug/);
});

test("albums share canonical paths across categories and build explicit reverse relationships", t => {
  const { writeEvent, writeAlbum, load } = isolated(t);
  writeEvent(event);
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
  assert.equal(load().archive.albums.length, 0);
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
  assert.equal(preview.counts.events, 1);
  assert.deepEqual(preview.counts, production.counts);
  assert.deepEqual(preview.organization.events["fixture-completed"].projectIds, ["earthsona"]);
  assert.equal(preview.organization.events["fixture-completed"].registrations.length, 0);
  assert.equal(production.events["fixture-completed"], undefined);
});
