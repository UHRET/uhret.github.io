const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { resolve, join } = require("node:path");
const { test } = require("node:test");
const { loadCatalog } = require("../scripts/catalog.cjs");
const { locales } = require("../src/_data/site.json");
const synthetic = require("./fixtures/organization/members.json");

const eleventy = resolve("node_modules/@11ty/eleventy/cmd.cjs");
const fixtureConfig = resolve("tests/eleventy.organization.cjs");
const fixturePortrait = "tests/fixtures/organization/images/portrait-small.png";

function temporaryOutput(t) {
  const dir = mkdtempSync(join(tmpdir(), "uhret-org-pages-"));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  return dir;
}

function build(cwd, output, config) {
  const args = [eleventy, `--output=${output}`, ...(config ? [`--config=${config}`] : [])];
  const result = spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  assert.ifError(result.error);
  return result;
}

function html(root, url) {
  return readFileSync(join(root, url, "index.html"), "utf8");
}

test("the isolated review renders bilingual profiles, team pages and contributor links", t => {
  const output = temporaryOutput(t);
  const result = build(".", output, fixtureConfig);
  assert.equal(result.status, 0, result.stdout + result.stderr);

  const report = spawnSync("python3", ["scripts/check.py", output, "--synthetic"], { encoding: "utf8" });
  assert.ifError(report.error);
  assert.equal(report.status, 0, report.stdout + report.stderr);
  const directory = html(output, "/en/team/");
  assert.equal((directory.match(/data-member-card /g) ?? []).length, synthetic.length + 1);
  assert.equal((directory.match(/data-name="Deniz Örnek"/g) ?? []).length, 1);
  assert.match(directory, /data-member-filters hidden/);
  assert.match(directory, /data-member-role/);
  assert.doesNotMatch(directory, /data-member-team|data-teams=|team-captain/);
  assert.match(directory, /portrait-small\.png/);
  assert.doesNotMatch(directory, /portrait-full\.png|href="[^"]*fixture-umut/);

  for (const [lang, prefix] of [["en", "/en/team/"], ["tr", "/ekip/"]]) {
    const profile = html(output, prefix + "fixture-deniz/");
    assert.match(profile, /portrait-full\.png/);
    assert.match(profile, /space-apps-challenge-bursa/);
    assert.match(profile, /earthsona\//);
    assert.match(profile, /https:\/\/github\.com\/example/);
    assert.match(profile, /noindex, nofollow/);
    assert.doesNotMatch(profile, /rel="canonical"/);
    assert.throws(() => html(output, prefix + "fixture-umut/"), { code: "ENOENT" });
    const project = html(output, locales[lang].projects + "earthsona/");
    assert.match(project, /asteronix\//);
    assert.match(project, /fixture-deniz\//);
    assert.match(project, /Umut Örnek/);
  }
  assert.doesNotMatch(html(output, "/en/teams/qk-norm/"), /<h2>(?:Captains|Team members)<\/h2>/);
  assert.match(html(output, "/en/teams/calys-check-engine-club/"), /Former members[\s\S]*Derya Örnek/);
  assert.throws(() => loadCatalog("content", locales, { organizationFixture: fixtureConfig }),
    /fixtures require review mode/);
});

test("production renders eligible public routes and rejects invalid image files", t => {
  const root = temporaryOutput(t);
  for (const item of ["content", "src", "scripts", "eleventy.config.cjs", "CNAME"]) {
    cpSync(item, join(root, item), { recursive: true });
  }
  const output = join(root, "build");
  const teams = require("../content/teams.json");
  teams.asteronix = { ...teams.asteronix, status: "inactive",
    logo: { src: "/assets/teams/isolated-logo.png", width: 192, height: 192, alt: { tr: "", en: "" } },
    links: [{ url: "https://example.invalid/team", label: { tr: "Takım kaynağı", en: "Team resource" } }] };
  const member = { id: "isolated-person", slug: "isolated-person", name: "Isolated test record", publication: "approved",
    status: "current", profile: true };
  writeFileSync(join(root, "content/members.json"), JSON.stringify([member]));
  const { internalTeams, ...cosmo } = require("../content/events/cosmo-hacks-2026.json");
  writeFileSync(join(root, "content/events", cosmo.id + ".json"), JSON.stringify(cosmo));
  const eventPath = join(root, "content/events/space-apps-bursa-2026.json");
  const event = JSON.parse(readFileSync(eventPath, "utf8"));
  delete event.registrations;
  writeFileSync(eventPath, JSON.stringify(event));
  writeFileSync(join(root, "content/teams.json"), JSON.stringify(teams));
  const project = require("../content/projects/earthsona.json");
  writeFileSync(join(root, "content/projects/earthsona.json"), JSON.stringify({ ...project, additionalTeamIds: ["7page"] }));

  const assetDir = join(root, "src/assets/teams");
  mkdirSync(assetDir, { recursive: true });
  const logo = join(assetDir, "isolated-logo.png");
  let result = build(root, output);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Public asset must be an ordinary file/);
  writeFileSync(logo, "<svg />");
  result = build(root, output);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid organization image type or dimensions/);
  cpSync(fixturePortrait, logo);
  result = build(root, output);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const profile = html(output, "/en/team/isolated-person/");
  assert.match(profile, /rel="canonical" href="https:\/\/oztimurlarmtaluhret.tech\/en\/team\/isolated-person\//);
  assert.match(profile, /hreflang="tr" href="https:\/\/oztimurlarmtaluhret.tech\/ekip\/isolated-person\//);
  assert.match(html(output, "/en/teams/asteronix/"), /Past activity[\s\S]*Team resource/);
  assert.match(html(output, "/en/projects/earthsona/"), /href="\/en\/teams\/asteronix\/"[\s\S]*href="\/en\/teams\/7page\/"/);
  assert.throws(() => html(output, "/en/team/fixture-deniz/"), { code: "ENOENT" });
  assert.throws(() => readFileSync(join(output, "assets/fixture-members/portrait-full.png")), { code: "ENOENT" });
});

test("multiple events share a canonical project and registrations name the exact project", t => {
  const root = temporaryOutput(t);
  for (const item of ["content", "src", "scripts", "eleventy.config.cjs", "CNAME"]) {
    cpSync(item, join(root, item), { recursive: true });
  }
  const eventPath = join(root, "content/events/space-apps-bursa-2026.json");
  const primary = JSON.parse(readFileSync(eventPath, "utf8"));
  const second = { ...primary, id: "isolated-second-event", slug: "isolated-second-event", name: "Isolated second event",
    teamContext: undefined, registrations: [{ id: "isolated-entrant", name: "Isolated entrant",
      teamId: "asteronix", publication: "approved", projectIds: ["isolated-other-project"] }] };
  const secondPath = join(root, "content/events", second.id + ".json");
  writeFileSync(secondPath, JSON.stringify(second));
  const project = require("../content/projects/earthsona.json");
  const dir = join(root, "content/projects");
  writeFileSync(join(dir, "earthsona.json"), JSON.stringify({ ...project,
    additionalEventIds: [second.id], eventVersions: { [second.id]: "Isolated candidate" } }));
  writeFileSync(join(dir, "isolated-other-project.json"), JSON.stringify({ ...project, media: undefined,
    slug: "isolated-other-project", event: second.id,
    tr: { ...project.tr, title: "İzole proje" }, en: { ...project.en, title: "Isolated other project" } }));
  const out = join(root, "build");
  let result = build(root, out);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const data = loadCatalog(join(root, "content"), locales);
  assert.equal(data.counts.projects, 6);
  assert.equal(data.counts.events, 4);
  for (const locale of Object.values(locales)) {
    const route = locale.projects + "earthsona/";
    const catalogue = html(out, locale.projects);
    const detail = html(out, route);
    assert.equal(catalogue.split(`href="${route}"`).length - 1, 2);
    assert.match(catalogue, /value="isolated-second-event"/);
    assert.ok(detail.includes(`href="${locale.events}${second.slug}/"`));
    assert.match(detail, /Isolated candidate/);
    assert.doesNotMatch(detail, /Isolated entrant/);
    assert.match(html(out, locale.projects + "isolated-other-project/"), /Isolated entrant/);
  }
  const vm = require("node:vm");
  const controls = Object.fromEntries(["search", "context", "team-filter", "maturity-filter", "count", "clear"]
    .map(key => [`[data-${key}]`, { value: "", addEventListener(_, callback) { this.change = callback; } }]));
  const count = controls["[data-count]"];
  count.dataset = { none: "0", one: "1", many: "{count}" };
  const groups = [primary.id, second.id].map(id => {
    const card = { dataset: { project: "earthsona" }, textContent: "EarthSona" };
    return { id, card, querySelector: () => ({ textContent: id }), querySelectorAll: () => [card] };
  });
  const directory = {
    querySelector: selector => selector === "[data-project-filter]" ? {
      querySelector: key => controls[key]
    } : {},
    querySelectorAll: () => groups
  };
  vm.runInNewContext(readFileSync(join(out, "assets/js/projects.js"), "utf8"), { document: {
    documentElement: { lang: "en", classList: { add() {}, remove() {} } },
    querySelector: () => directory, addEventListener: (_, callback) => callback()
  } });
  assert.equal(count.textContent, "1");
  controls["[data-context]"].value = second.id;
  controls["[data-context]"].change();
  assert.equal(groups[0].card.hidden, true);
  assert.equal(groups[1].card.hidden, false);
  assert.equal(count.textContent, "1");

  writeFileSync(secondPath, JSON.stringify({ ...second, registrations: undefined, publication: "pending" }));
  result = build(root, out);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /approved project event publication/);
});
