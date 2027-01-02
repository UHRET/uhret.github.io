const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { eventTimeline } = require("../scripts/archive-content.cjs");
const { calendarPath } = require("../scripts/archive-pages.cjs");
const { calendar, lifecycle } = require("../scripts/calendar.cjs");
const { loadCatalog } = require("../scripts/catalog.cjs");
const site = require("../src/_data/site.json");
const catalog = loadCatalog("content", site.locales);

test("Istanbul dates include the last day, timed intervals end at the stated minute", () => {
  const event = { status: "scheduled", participation: "confirmed", startOn: "2027-01-16", endOn: "2027-01-17" };
  for (const [time, state] of [
    ["2027-01-15T20:59:59Z", "upcoming"], ["2027-01-15T21:00:00Z", "ongoing"],
    ["2027-01-17T20:59:59Z", "ongoing"], ["2027-01-17T21:00:00Z", "completed"]
  ]) assert.equal(eventTimeline(event, time), state);
  for (const status of ["postponed", "cancelled", "ongoing", "completed"]) {
    assert.equal(eventTimeline({ ...event, status }, "2027-05-01T00:00:00Z"), status);
  }
  const local = { ...event, endOn: undefined, startTime: "09:30", endTime: "17:30", timeZone: "Europe/Istanbul" };
  assert.equal(eventTimeline(local, "2027-01-16T06:29:59Z"), "upcoming");
  assert.equal(eventTimeline(local, "2027-01-16T06:30:00Z"), "ongoing");
  assert.equal(eventTimeline(local, "2027-01-16T14:30:00Z"), "completed");
  assert.equal(event.participation, "confirmed");
  const future = loadCatalog("content", site.locales, { referenceAt: "2027-01-18T22:00:00Z" });
  assert.equal(future.events["cosmo-hacks-2026"].temporal, "completed");
  assert.equal(future.events["cosmo-hacks-2026"].participation, "participating");
  assert.equal(future.counts.events, 4);
  const warnings = [];
  assert.notEqual(lifecycle(catalog.events), lifecycle(future.events, message => warnings.push(message)));
  assert.equal(warnings.length, 2);
});

test("calendars use stable UIDs, exact UTC or inclusive civil days, CRLF and UTF-8 folding", () => {
  const eligible = Object.values(catalog.events).filter(e => calendarPath(e, site.locales.tr));
  assert.deepEqual(eligible.map(e => e.id), ["cosmo-hacks-2026", "demirtaspasa-calistayi-2027", "harvard-hsil-hackathon-2027"]);
  const [cosmo, workshop] = eligible;
  assert.match(calendar(cosmo, site, "en"), /DTSTART:20261219T160000Z\r\nDTEND:20270118T220000Z/);
  assert.match(calendar(workshop, site, "tr"), /DTSTART;VALUE=DATE:20270116\r\nDTEND;VALUE=DATE:20270118/);
  const sample = calendar({ ...workshop, title: { tr: "Ç".repeat(60) + ",;\n\\" } }, site, "tr");
  assert(sample.split("\r\n").every(line => Buffer.byteLength(line) <= 75));
  assert(sample.replaceAll("\r\n ", "").includes("Ç".repeat(60) + "\\,\\;\\n\\\\"));
  for (const e of eligible) {
    assert.equal(calendar(e, site, "tr").match(/UID:.+/)[0], calendar(e, site, "en").match(/UID:.+/)[0]);
    assert.equal(calendarPath({ ...e, temporal: "completed" }, site.locales.tr), undefined);
  }
});

test("MTKB separates student, guest and faculty attendance and bounds the entire grid", () => {
  const e = catalog.organization.events["mtkb-bursa-2026"];
  assert.deepEqual(e.guests, ["Berat AKIN", "Melih ÇELİM"]);
  assert.deepEqual(e.advisorIds, ["nesibe-cay"]);
  assert.equal(e.memberIds.length, 8);
  assert.deepEqual(e.memberIds.map(id => catalog.organization.members[id].name).sort(),
    ["Halil İbrahim YÜZÜGÜLEÇ", "Efe Ata GÜL", "Bora ARCA", "Efe AYDIN", "Ali Eren YILMAZ", "Hakan Efe AYDIN", "Ömer KULA", "Yasin OĞUZ"].sort());
  const album = catalog.archive.albums.find(a => a.eventId === e.id);
  assert.equal(album.cover.id, "photo-01");
  assert.equal(album.photos.length, 21);
  assert(album.photos.every((p, i) => p.credit === "UHRET" && p.id === "photo-" + String(i + 1).padStart(2, "0")));
  const bytes = src => readFileSync("src" + src).length;
  assert(album.photos.reduce((n, p) => n + bytes(p.thumbnails[0].src), bytes(site.logo)) <= 120 * 1024);
  assert.deepEqual(album.photos.filter(p => bytes(p.display.src) > 409600).map(p => p.id), ["photo-02", "photo-14", "photo-17"]);
});
