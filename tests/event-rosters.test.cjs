const assert = require("node:assert/strict");
const { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");
const { loadCatalog } = require("../scripts/catalog.cjs");
const { locales } = require("../src/_data/site.json");

const eventId = "space-apps-bursa-2026";
const sample = {
  id: "temporary-participant", name: "Isolated event registrant", teamId: "7page",
  publication: "pending", github: "https://github.com/example",
  contributions: [{ projectId: "ares-mission-planner", source: "https://github.com/example/example/pull/1" }]
};

function isolatedDirectory(t) {
  const path = mkdtempSync(join(tmpdir(), "uhret-roster-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

test("registered participation stays separate from membership and is gated by publication", t => {
  const root = isolatedDirectory(t);
  const file = join(root, "roster.json");
  const write = (items = [sample], key = eventId) => writeFileSync(file, JSON.stringify({ [key]: items }));
  const load = options => loadCatalog("content", locales, { review: true, privateRoster: file, ...options });
  write();

  assert.throws(() => load({ review: false }), /requires separate review mode/);
  assert.throws(() => load({ privateRoster: resolve("content/members.json") }), /outside the source tree/);
  assert.throws(() => load({ organizationFixture: resolve("tests/fixtures/organization/members.json") }), /separate review mode/);
  const organization = load().organization;
  assert.deepEqual(organization.events[eventId].registrations.filter(item => item.id === sample.id), [sample]);
  assert.equal(organization.members[sample.id], undefined);
  assert.ok(!organization.teams["7page"].memberships.some(item => item.memberId === sample.id));
  assert.deepEqual(organization.projects["ares-mission-planner"].memberIds, []);
  assert.ok(!loadCatalog("content", locales).organization.events[eventId].registrations.some(item => item.id === sample.id));

  for (const [rows, error] of [
    [[{ ...sample, publication: "approved" }], /registration publication/],
    [[{ ...sample, status: "current" }], /event registration fields/],
    [[{ ...sample, github: undefined }], /event contribution account/],
    [[{ ...sample, teamId: "missing" }], /event registration team reference/],
    [[{ ...sample, teamId: "asteronix" }], /contribution project reference/],
    [[sample, sample], /duplicate event registration ids/]
  ]) {
    write(rows);
    assert.throws(() => load(), error);
  }

  const localContent = join(root, "content");
  cpSync("content", localContent, { recursive: true });
  const eventFile = join(localContent, "events", eventId + ".json");
  const event = JSON.parse(readFileSync(eventFile, "utf8"));
  writeFileSync(eventFile, JSON.stringify({ ...event, registrations: [sample] }));
  assert.throws(() => loadCatalog(localContent, locales), /event registration publication/);
  writeFileSync(eventFile, JSON.stringify({ ...event, registrations: [{ ...sample, publication: "approved" }] }));
  assert.equal(loadCatalog(localContent, locales).organization.events[eventId].registrations[0].id, sample.id);
});

test("the private preview renders event attribution with private bilingual profiles and isolated public output", t => {
  const root = isolatedDirectory(t);
  const file = join(root, "roster.json");
  writeFileSync(file, JSON.stringify({ [eventId]: [{ ...sample, organizationRole: "cso", teamRole: "captain" }] }));
  const build = spawnSync(process.execPath, ["scripts/build.mjs", "--private-review", file], { encoding: "utf8" });
  assert.ifError(build.error);
  assert.equal(build.status, 0, build.stdout + build.stderr);
  const output = build.stdout.match(/^Private review output: (.+)$/m)[1];
  const read = path => readFileSync(join(output, path, "index.html"), "utf8");
  assert.match(read("ekip"), /Etkinlik katılımcıları[\s\S]*Isolated event registrant/);
  assert.match(read("en/teams/7page"), /Team Captain/);
  assert.match(read("en/team"), /Executive Leadership[\s\S]*Chief Software Officer/);
  assert.match(read("en/projects/ares-mission-planner"), /Project contributions[\s\S]*Isolated event registrant/);
  assert.match(read("en/team"), /noindex, nofollow/);
  const slug = eventId + "-" + sample.id;
  assert.match(read("en/team/" + slug), /Team projects at the event[\s\S]*Project contributions/);
  assert.ok(read("ekip/" + slug).includes(`href="/en/team/${slug}/"`));
  assert.ok(read("en/team/" + slug).includes('href="https://github.com/example/example/commits?author=example"'));
  assert.ok(read("en/team/" + slug).includes('href="https://github.com/example/example/pulls?q=is%3Apr%20author%3Aexample"'));
  assert.ok(read("en/teams/7page").includes(`href="/en/team/${slug}/"`));
  assert.throws(() => readFileSync(join(output, "sitemap.xml")), { code: "ENOENT" });

  const publicBuild = spawnSync(process.execPath, [resolve("node_modules/@11ty/eleventy/cmd.cjs"), `--output=${join(root, "public")}`], {
    encoding: "utf8",
    env: { ...process.env, UHRET_PRIVATE_ROSTER_PATH: file, UHRET_PRIVATE_OUTPUT_PATH: output }
  });
  assert.ifError(publicBuild.error);
  assert.equal(publicBuild.status, 0, publicBuild.stdout + publicBuild.stderr);
  assert.doesNotMatch(readFileSync(join(root, "public/ekip/index.html"), "utf8"), /Isolated event registrant|example\/example/);
});
