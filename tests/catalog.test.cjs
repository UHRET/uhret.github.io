const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { loadCatalog, loadStatistics, validateChannels } = require("../scripts/catalog.cjs");
const site = require("../src/_data/site.json");
const fixture = require("./fixtures/w2-fixture-project.json");
const fixtureFile = path.resolve("tests/fixtures/w2-fixture-project.json");

function tempDir(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "uhret-w2-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

function temporaryCatalog(t) {
  const root = tempDir(t);
  fs.mkdirSync(path.join(root, "projects"));
  fs.mkdirSync(path.join(root, "events"));
  fs.copyFileSync("content/roles.json", path.join(root, "roles.json"));
  fs.writeFileSync(path.join(root, "members.json"), "[]");
  fs.writeFileSync(path.join(root, "teams.json"), JSON.stringify({ team: { name: "Team" } }));
  return root;
}

function writeProject(root, record, name = record.slug) {
  fs.writeFileSync(path.join(root, "projects", `${name}.json`), JSON.stringify(record));
}

function checkCommand(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout;
}

test("an isolated additional project builds TR/EN entries and details with matching slugs", t => {
  const output = tempDir(t);
  checkCommand(process.execPath, ["node_modules/@11ty/eleventy/cmd.cjs",
    "--config=tests/eleventy.fixture.cjs", `--output=${output}`]);
  const report = checkCommand("python3", ["scripts/check.py", output, "--fixture"]);
  t.diagnostic(report.trim());

  const read = route => fs.readFileSync(path.join(output, route, "index.html"), "utf8");
  for (const [lang, locale] of Object.entries(site.locales)) {
    const detail = locale.projects + fixture.slug + "/";
    const list = read(locale.projects);
    const page = read(detail);
    assert.ok(list.includes(fixture[lang].title) && list.includes(fixture[lang].summary));
    assert.ok(list.includes(`href="${detail}"`));
    assert.match(list, /class="record directory-record"/);
    assert.match(list, /class="record-thumb record-placeholder"/);
    assert.ok(page.includes(`<h1>${fixture[lang].title}</h1>`));
    assert.ok(page.includes(fixture[lang].description.replace("<", "&lt;").replace(">", "&gt;")));
    assert.ok(page.includes(`href="${locale.projects}"`));
    assert.ok(page.includes(`alt="${fixture.media.alt[lang]}"`));
    assert.ok(page.includes(fixture.media.credit) && page.includes(fixture.media.source));
    assert.ok(page.includes(`srcset="${fixture.media.variants[0].src} 480w, ${fixture.media.src} 960w"`));
    assert.ok(page.includes(fixture.links[0].url));
  }
  assert.ok(read("/").includes(`href="/projeler/${fixture.slug}/"`));
  assert.doesNotMatch(read("/"), /class="record-thumb/);
  const baseline = loadCatalog("content", site.locales, { review: true }).counts;
  const withFixture = loadCatalog("content", site.locales, { review: true, fixture: fixtureFile }).counts;
  assert.deepEqual(withFixture, baseline);
  const productionCheck = spawnSync("python3", ["scripts/check.py", output], { encoding: "utf8" });
  assert.equal(productionCheck.status, 1);
  assert.match(productionCheck.stderr, /fixture leaked/);
});

test("publication approval controls project sitemap, social metadata and JSON-LD", t => {
  const root = tempDir(t);
  for (const name of ["src", "scripts", "content", "tests/fixtures", "eleventy.config.cjs", "CNAME"]) {
    fs.cpSync(name, path.join(root, name), { recursive: true });
  }
  fs.symlinkSync(path.resolve("node_modules"), path.join(root, "node_modules"), "dir");
  const team = "synthetic-team";
  const teamsFile = path.join(root, "content/teams.json");
  const teams = JSON.parse(fs.readFileSync(teamsFile, "utf8"));
  fs.writeFileSync(teamsFile, JSON.stringify({ ...teams, [team]: { name: "Synthetic Team" } }));
  const slug = "isolated-approval-check";
  const record = {
    slug, team, status: "documented", publication: "approved", links: [],
    tr: { ...fixture.tr, title: "TR </script><b> sınama", summary: "TR SEO onay sınaması." },
    en: { ...fixture.en, title: "EN </script><b> test", summary: "EN SEO approval test." }
  };
  const content = path.join(root, "content");
  const output = path.join(root, "_site");
  const unrelatedAsset = "assets/brand/unlisted.txt";
  fs.writeFileSync(path.join(root, "src", unrelatedAsset), "Unlisted test asset.");
  const sitemap = () => fs.readFileSync(path.join(output, "sitemap.xml"), "utf8");
  const buildAndCheck = () => {
    checkCommand(process.execPath, ["scripts/build.mjs"], root);
    checkCommand("python3", ["scripts/check.py"], root);
  };

  const event = {
    id: "synthetic-event", slug: "synthetic-event", kind: "hackathon", roles: ["participant"],
    summary: { tr: "Örnek etkinlik.", en: "Example event." }, name: "Synthetic Event", location: "Example City",
    startOn: "2026-01-01", endOn: "2026-01-02", statusOn: "2026-01-02",
    source: "https://example.com/event", status: "documented", publication: "approved"
  };
  fs.writeFileSync(path.join(content, "events", event.id + ".json"), JSON.stringify(event));
  const eventProject = {
    ...record, slug: "synthetic-event-project", event: event.id,
    tr: { ...fixture.tr, title: "Örnek Etkinlik Projesi", summary: "Sentetik etkinlik kaydı." },
    en: { ...fixture.en, title: "Example Event Project", summary: "Synthetic event record." }
  };
  const siteFile = path.join(root, "src/_data/site.json");
  const withImage = JSON.parse(fs.readFileSync(siteFile, "utf8"));
  const socialImage = "/assets/brand/synthetic-card.png";
  withImage.sharingImage = { path: socialImage, width: 1, height: 1 };
  for (const locale of Object.values(withImage.locales)) locale.sharingImageAlt = "Synthetic card";
  fs.writeFileSync(siteFile, JSON.stringify(withImage));
  fs.writeFileSync(path.join(root, "src", socialImage), Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a/qkAAAAASUVORK5CYII=", "base64"));
  const assetsFile = path.join(root, "scripts/public-assets.json");
  const assets = JSON.parse(fs.readFileSync(assetsFile, "utf8"));
  fs.writeFileSync(assetsFile, JSON.stringify([...assets, socialImage.slice(1)]));
  writeProject(content, record);
  writeProject(content, eventProject);
  buildAndCheck();
  assert.equal(fs.existsSync(path.join(output, unrelatedAsset)), false);
  for (const [lang, locale] of Object.entries(site.locales)) {
    const route = locale.projects + slug + "/";
    const detail = fs.readFileSync(path.join(output, route, "index.html"), "utf8");
    assert.ok(sitemap().includes(site.origin + route));
    assert.ok(detail.includes('property="og:image"'));
    assert.ok(detail.includes('"@type":"BreadcrumbList"'));
    assert.ok(detail.includes(String.raw`\u003c/script>\u003cb>`));
    const eventRoute = fs.readFileSync(path.join(output, locale.projects, eventProject.slug, "index.html"), "utf8");
    assert.ok(eventRoute.includes(`property="og:title" content="${eventProject[lang].title} |`));
    assert.ok(eventRoute.includes(`"name":"${eventProject[lang].title}"`));
    assert.match(eventRoute, /Synthetic Team/);
    assert.ok(!eventRoute.includes(`Synthetic Team — ${eventProject[lang].title}`));
  }

  writeProject(content, { ...record, publication: "pending" });
  writeProject(content, { ...eventProject, publication: "pending" });
  buildAndCheck();
  assert.equal(sitemap().includes(slug), false);
  for (const locale of Object.values(site.locales)) {
    assert.equal(fs.existsSync(path.join(output, locale.projects, slug)), false);
  }

  const image = "assets/projects/link.webp";
  fs.mkdirSync(path.join(root, "src/assets/projects"), { recursive: true });
  fs.symlinkSync("../brand/synthetic-card.png", path.join(root, "src", image));
  writeProject(content, { ...record, media: {
    ...fixture.media, variants: [], publication: "approved", src: `/${image}`
  } });
  const linkedAsset = spawnSync(process.execPath, ["scripts/build.mjs"], { cwd: root, encoding: "utf8" });
  assert.equal(linkedAsset.status, 1);
  assert.match(linkedAsset.stderr + linkedAsset.stdout, /Public asset must be an ordinary file/);
});

test("production rejects a fixture even if placed in the project directory", t => {
  const root = temporaryCatalog(t);
  writeProject(root, fixture);
  assert.throws(() => loadCatalog(root, site.locales), /fixture boundary/);
  const { fixture: _, ...unmarked } = fixture;
  writeProject(root, unmarked);
  assert.throws(() => loadCatalog(root, site.locales), /fixture boundary/);
  assert.equal(loadCatalog("content", site.locales).details.some(entry => entry.url.includes(fixture.slug)), false);
});

test("English summaries point to Turkish without an English detail or alternate", t => {
  const root = temporaryCatalog(t);
  writeProject(root, {
    slug: "local-check", team: "team", status: "documented", publication: "approved", links: [],
    tr: fixture.tr, en: { title: fixture.en.title, summary: fixture.en.summary, summaryOnly: true }
  });
  const { lists, details } = loadCatalog(root, site.locales);
  assert.deepEqual(details.map(entry => entry.url), ["/projeler/local-check/"]);
  assert.equal(lists.en[0].url, details[0].url);
  assert.equal(lists.en[0].detailLang, "tr");
  assert.equal(details[0].alternate, undefined);
});

test("publication gates apply to lists, details, related events and project media", t => {
  const root = temporaryCatalog(t);
  const project = {
    slug: "local-check", team: "team", status: "documented", publication: "pending",
    tr: fixture.tr, en: fixture.en, links: []
  };
  writeProject(root, project);
  assert.deepEqual(loadCatalog(root, site.locales).lists, { tr: [], en: [] });
  assert.equal(loadCatalog(root, site.locales, { review: true }).details.length, 2);
  writeProject(root, { ...project, publication: "approved" });
  assert.equal(loadCatalog(root, site.locales).details.length, 2);

  const event = {
    id: "test-event", slug: "test-event", kind: "hackathon", roles: ["participant"],
    summary: { tr: "Etkinlik özeti.", en: "Event summary." }, name: "Event", location: "Bursa", publication: "pending",
    startOn: "2026-11-14", endOn: "2026-11-15", status: "documented", statusOn: "2026-12-01",
    source: "https://example.invalid/event"
  };
  fs.writeFileSync(path.join(root, "events/test-event.json"), JSON.stringify(event));
  assert.deepEqual(loadCatalog(root, site.locales).events, {});
  writeProject(root, { ...project, publication: "approved", event: event.id });
  assert.throws(() => loadCatalog(root, site.locales), /approved project event publication/);
  assert.equal(loadCatalog(root, site.locales, { review: true }).details[0].event.id, event.id);
  writeProject(root, { ...project, media: fixture.media });
  assert.throws(() => loadCatalog(root, site.locales, { review: true }), /media publication/);
});

test("invalid publication records fail before rendering", async t => {
  const good = { slug: "local-check", team: "team", status: "ongoing", publication: "approved", links: [], tr: fixture.tr };
  for (const [fields, error] of [
    [{ tr: undefined }, /missing tr/],
    [{ en: { title: "Title", summary: "Summary" } }, /en.description/],
    [{ team: "absent" }, /team reference/],
    [{ event: "absent" }, /event reference/],
    [{ publishedOn: "2026-02-30" }, /publishedOn/],
    [{ status: "winner" }, /status/],
    [{ publication: undefined }, /project publication/],
    [{ links: [{ url: "http://example.invalid/", label: "Source", type: "source" }] }, /HTTPS project links/],
    [{ slug: "../escape" }, /project slug/],
    [{ media: { ...fixture.media, variants: [{ ...fixture.media.variants[0], width: 960 }] } }, /variant width/],
    [{ media: { ...fixture.media, variants: [{ src: "/assets/bad asset.webp", width: 480 }] } }, /variant src/],
  ]) {
    await t.test(String(error), sub => {
      const root = temporaryCatalog(sub);
      writeProject(root, { ...good, ...fields }, good.slug);
      assert.throws(() => loadCatalog(root, site.locales), error);
    });
  }
  const root = temporaryCatalog(t);
  writeProject(root, good, "another-slug");
  assert.throws(() => loadCatalog(root, site.locales), /match the filename/);
  fs.rmSync(path.join(root, "projects/another-slug.json"));
  writeProject(root, good);
  writeProject(root, good, "second-record");
  assert.throws(() => loadCatalog(root, site.locales), /duplicate project slug/);
});

test("community statistics count only eligible records, independently of translations and team names", t => {
  const root = temporaryCatalog(t);
  fs.writeFileSync(path.join(root, "teams.json"), JSON.stringify({
    team: { name: "Same name" }, another: { name: "Same name" }
  }));
  const project = {
    team: "team", status: "documented", publication: "approved",
    tr: fixture.tr, en: fixture.en, links: []
  };
  for (const record of [
    { slug: "first", ...project },
    { slug: "second", ...project },
    { slug: "third", ...project, team: "another", status: "ongoing" },
    { slug: "fourth", ...project, publication: "pending" }
  ]) writeProject(root, record);

  const event = {
    roles: ["participant"], summary: { tr: "Etkinlik özeti.", en: "Event summary." }, name: "Bursa", location: "Bursa", startOn: "2026-11-14", endOn: "2026-11-15",
    status: "documented", statusOn: "2026-12-01", source: "https://example.invalid/event"
  };
  for (const [id, kind, publication, status] of [
    ["first", "hackathon", "approved", "documented"],
    ["second", "workshop", "pending", "documented"],
    ["third", "conference", "approved", "documented"],
    ["fourth", "competition", "approved", "planned"],
    ["fifth", "training", "approved", "ongoing"],
    ["sixth", "meeting", "approved", "documented"]
  ]) fs.writeFileSync(path.join(root, "events", `${id}.json`), JSON.stringify({ ...event, id, slug: id, kind, publication, status }));

  const metrics = [
    { source: "manual", value: 7, verifiedOn: "2026-01-01", publication: "pending",
      label: { tr: "Üye", en: "Members" } },
    ...structuredClone(require("../content/statistics.json")).filter(metric => !["manual", "activeMembers"].includes(metric.source))
  ];
  const file = path.join(root, "statistics.json");
  const read = options => loadStatistics(file, loadCatalog(root, site.locales, options).counts, options)
    .map(metric => metric.value);
  fs.writeFileSync(file, JSON.stringify(metrics));
  assert.deepEqual(read(), [2, 2, 3]);
  assert.deepEqual(read({ review: true }), [7, 3, 2, 3]);
  assert.deepEqual(metrics.map(metric => metric.label.tr), ["Üye", "Proje", "Takım", "Etkinlikler"]);
  assert.deepEqual(metrics.map(metric => metric.label.en), ["Members", "Projects", "Teams", "Events"]);
  metrics[0].publication = "approved";
  fs.writeFileSync(file, JSON.stringify(metrics));
  assert.deepEqual(read(), [7, 2, 2, 3]);
  metrics[0].verifiedOn = "2026-02-30";
  fs.writeFileSync(file, JSON.stringify(metrics));
  assert.throws(() => read(), /manual statistic value, verification and publication/);
  const invalidEvent = path.join(root, "events", "too-early.json");
  fs.writeFileSync(invalidEvent, JSON.stringify({ ...event, id: "too-early", slug: "too-early", kind: "hackathon", publication: "approved", statusOn: event.startOn }));
  assert.throws(() => loadCatalog(root, site.locales), /documented event verification date/);
  fs.writeFileSync(invalidEvent, JSON.stringify({
    ...event, id: "too-early", slug: "too-early", kind: "hackathon", publication: "approved", statusOn: "2099-01-01"
  }));
  assert.throws(() => loadCatalog(root, site.locales), /documented event verification date/);
});

test("communication records validate unique destinations, placement and publication", () => {
  assert.doesNotThrow(() => validateChannels(site));
  const candidate = {
    id: "mastodon", kind: "social", url: "https://example.invalid/@uhret",
    label: { tr: "Mastodon", en: "Mastodon" }, contact: "social", footer: "contact", publication: "pending"
  };
  const withChannel = channel => validateChannels({ ...site, channels: [...site.channels, channel] });
  assert.doesNotThrow(() => withChannel(candidate));
  assert.throws(() => withChannel({ ...candidate, id: "github" }), /unique channel id/);
  assert.throws(() => withChannel({ ...candidate, url: "https://github.com/UHRET" }), /channel destination/);
  assert.throws(() => withChannel({ ...candidate, url: "javascript:alert(1)" }), /channel destination/);
  assert.throws(() => withChannel({ ...candidate, footer: "future-page" }), /channel placement/);
  assert.throws(() => withChannel({ ...candidate, publication: "baseline" }), /channel publication/);
});

test("output validation rejects unapproved scripts and executable inline content", t => {
  const output = tempDir(t);
  checkCommand(process.execPath, ["node_modules/@11ty/eleventy/cmd.cjs", `--output=${output}`]);
  const file = path.join(output, "index.html");
  const html = fs.readFileSync(file, "utf8");
  const script = '<script src="/assets/js/theme.js"></script>';
  for (const [replacement, message] of [
    ['<script src="/assets/js/theme.js">void 0</script>', /inline executable script content/],
    ['<script src="https://example.invalid/theme.js"></script>', /unexpected executable script/],
    ['<script type="application/ld+json">null</script>', /unexpected or missing JSON-LD/]
  ]) {
    fs.writeFileSync(file, html.replace(script, replacement));
    const result = spawnSync("python3", ["scripts/check.py", output], { encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
  }
});

test("directory groups eligible projects independently of catalogue order and locale", t => {
  const root = temporaryCatalog(t);
  const events = [
    { id: "z-early", startOn: "2026-10-01", kind: "training" },
    { id: "a-later", startOn: "2026-10-17", kind: "hackathon" },
    { id: "unused-event", startOn: "2026-10-01", kind: "workshop" }
  ];
  for (const event of events) {
    fs.writeFileSync(path.join(root, "events", event.id + ".json"), JSON.stringify({
      ...event, slug: event.id, roles: ["participant"],
      summary: { tr: "Etkinlik özeti.", en: "Event summary." }, name: event.id, location: "Bursa", endOn: event.startOn, statusOn: event.startOn,
      status: "documented", publication: "approved", source: "https://example.invalid/event"
    }));
  }
  const translations = [fixture.tr, fixture.en].map(({ title, summary }) => ({
    title, summary, sections: [{ heading: "Test", paragraphs: ["Text"] }]
  }));
  for (const [slug, event, maturity, publication = "approved"] of [
    ["alpha", "a-later", "prototype"], ["beta", "z-early"], ["gamma"], ["delta", "z-early"],
    ["epsilon", undefined, "released", "pending"]
  ]) {
    writeProject(root, { slug, event, maturity, publication, team: "team", status: "documented",
      tr: translations[0], en: translations[1], links: [] });
  }
  const { directories, lists } = loadCatalog(root, site.locales);
  for (const [lang, directory] of Object.entries(directories)) {
    const slugOf = entry => entry.url.split("/").at(-2);
    assert.deepEqual(directory.groups.map(group => [group.id, group.entries.map(slugOf)]),
      [["independent", ["gamma"]], ["z-early", ["beta", "delta"]], ["a-later", ["alpha"]]]);
    assert.deepEqual(lists[lang].map(slugOf), ["alpha", "beta", "delta", "gamma"]);
    assert.deepEqual(directory.teams, [["team", "Team"]]);
    assert.deepEqual(directory.maturities, ["prototype"]);
  }
  const review = loadCatalog(root, site.locales, { review: true });
  assert.deepEqual(review.directories.tr.maturities, ["prototype", "released"]);
  assert.deepEqual(review.directories.en.maturities, ["prototype", "released"]);
  writeProject(root, { slug: "broken", team: "team", status: "documented", publication: "pending",
    tr: translations[0], en: { ...translations[1], sections: [{ heading: "Empty", paragraphs: [] }] }, links: [] });
  assert.throws(() => loadCatalog(root, site.locales), /en.sections/);
});

test("first release checks full details in both languages separately from approval", t => {
  const root = tempDir(t);
  for (const name of ["src/_data", "scripts", "content"]) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.cpSync(name, path.join(root, name), { recursive: true });
  }
  const change = (name, edit) => {
    const file = path.join(root, name);
    const data = JSON.parse(fs.readFileSync(file));
    edit(data);
    fs.writeFileSync(file, JSON.stringify(data));
  };
  for (const [slug, publication] of [["ares-mission-planner", "approved"], ["earthsona", "pending"]]) {
    writeProject(path.join(root, "content"), { slug, publication, tr: fixture.tr, en: fixture.en });
  }
  change("content/projects/ares-mission-planner.json", record => {
    record.publication = "approved";
    record.en = { title: record.en.title, summary: record.en.summary, summaryOnly: true };
  });
  change("content/projects/earthsona.json", record => { delete record.tr.sections; });
  change("src/_data/site.json", data => { data.parentClub = { publication: "pending" }; });
  const result = spawnSync("python3", ["scripts/check.py", "_site", "--first-release"],
    { cwd: root, encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /ares-mission-planner: full EN detail required/);
  assert.match(result.stderr, /earthsona: full TR detail required/);
  assert.match(result.stderr, /earthsona: project approval required/);
  assert.match(result.stderr, /parentClub: approved institutional wording or explicit omission required/);
  change("src/_data/site.json", data => { data.parentClub = { publication: "omitted", name: "Example" }; });
  const omittedWithName = spawnSync("python3", ["scripts/check.py", "_site", "--first-release"],
    { cwd: root, encoding: "utf8" });
  assert.ifError(omittedWithName.error);
  assert.equal(omittedWithName.status, 1);
  assert.match(omittedWithName.stderr, /parentClub: approved institutional wording or explicit omission required/);
  change("src/_data/site.json", data => { delete data.parentClub.name; });
  const omittedWithoutName = spawnSync("python3", ["scripts/check.py", "_site", "--first-release"],
    { cwd: root, encoding: "utf8" });
  assert.ifError(omittedWithoutName.error);
  assert.equal(omittedWithoutName.status, 1);
  assert.doesNotMatch(omittedWithoutName.stderr, /parentClub:/);
});

test("primary links and independent lifecycle facts are shared by both languages", t => {
  const root = temporaryCatalog(t);
  const primary = {
    type: "documentation",
    primary: true,
    url: "https://example.com/documentation",
    label: { tr: "Belgeyi oku", en: "Read the documentation" }
  };
  const project = {
    slug: "local-check", team: "team", status: "documented", publication: "approved",
    maturity: "prototype", development: "active",
    links: [fixture.links[0], primary], tr: fixture.tr, en: fixture.en
  };
  writeProject(root, project);
  const { details } = loadCatalog(root, site.locales);
  for (const { lang, maturity, development, links, primary: action } of details) {
    assert.equal(maturity, "prototype");
    assert.equal(development, "active");
    assert.deepEqual(action, { label: primary.label[lang], url: primary.url });
    assert.deepEqual(links, [fixture.links[0]]);
  }
  for (const [patch, message] of [
    [{ maturity: "active" }, /project maturity/],
    [{ development: "prototype" }, /project development status/],
    [{ links: [primary, { ...fixture.links[0], primary: true }] }, /one primary project link/]
  ]) {
    writeProject(root, { ...project, ...patch });
    assert.throws(() => loadCatalog(root, site.locales), message);
  }
});

test("institutional JSON-LD uses eligible channels and safely round-trips localized data", () => {
  const { structuredData, jsonForHtml } = require("../scripts/seo.cjs");
  const description = 'Türkçe “örnek” & "alıntı" <metin> </script>';
  const graph = structuredData(site, "/", undefined, description)["@graph"];
  const [organization, website] = graph;
  assert.equal(organization["@id"], site.origin + "/#organization");
  assert.equal(website["@id"], site.origin + "/#website");
  assert.deepEqual(website.publisher, { "@id": organization["@id"] });
  assert.equal(organization.description, description);
  assert.equal(organization.email, "oztimurlarmtaluhret@gmail.com");
  assert.deepEqual(organization.sameAs, [
    "https://github.com/UHRET", "https://www.instagram.com/oztimurlaruhret/", "https://x.com/oztimurlaruhret"
  ]);
  assert.equal(structuredData(site, "/en/", undefined, description), null);

  const channels = site.channels.map(channel => ["uhret-email", "instagram"].includes(channel.id)
    ? { ...channel, publication: "pending" }
    : channel);
  const [pendingOrganization] = structuredData({ ...site, channels }, "/", undefined, description)["@graph"];
  assert.equal(pendingOrganization.email, undefined);
  assert.deepEqual(pendingOrganization.sameAs, organization.sameAs.filter(url => !url.includes("instagram")));
  assert.throws(() => validateChannels({ ...site, channels }), /identity channel publication/);

  for (const [id, update] of [
    ["x", { sameAs: "true" }],
    ["x", { url: "https://localhost/name" }],
    ["x", { url: site.origin + "/name" }],
    ["github", { url: "https://github.com/UHRET/project" }],
    ["website-source", { sameAs: true }],
    ["school", { sameAs: true }],
    ["uhret-email", { sameAs: true }]
  ]) {
    const invalid = site.channels.map(channel => channel.id === id ? { ...channel, ...update } : channel);
    assert.throws(() => validateChannels({ ...site, channels: invalid }), /identity channel selection|institutional identity URL/);
  }

  const instagram = site.channels.find(channel => channel.id === "instagram");
  assert.throws(() => validateChannels({ ...site, channels: [...site.channels, {
    ...instagram, id: "instagram-duplicate", url: instagram.url.slice(0, -1)
  }] }), /unique institutional identity URL/);

  const serialized = jsonForHtml(graph);
  assert.ok(!serialized.includes("<"));
  assert.deepEqual(JSON.parse(serialized), graph);
});

test("homepage statistics show localized links and the catalogue's participation count", () => {
  const { readFileSync } = require("node:fs");
  const catalogue = loadCatalog("content", site.locales);
  assert.equal(Object.keys(catalogue.events).length, 7);
  for (const [language, labels] of [
    ["tr", ["Üye", "Proje", "Takım", "Etkinlikler"]],
    ["en", ["Members", "Projects", "Teams", "Events"]]
  ]) {
    const home = readFileSync(language === "tr" ? "_site/index.html" : "_site/en/index.html", "utf8");
    const statistics = home.match(/<section class="statistics"[\s\S]*?<\/section>/)[0];
    const entries = Array.from(statistics.matchAll(/<dt><a href="([^"]+)">([^<]+)<\/a><\/dt>\s*<dd>(\d+)<\/dd>/g),
      ([, url, label, value]) => [url, label, Number(value)]);
    const destinations = ["members", "projects", "teams", "events"];
    const values = ["activeMembers", "projects", "teams", "events"];
    assert.deepEqual(entries, labels.map((label, index) =>
      [site.locales[language][destinations[index]], label, catalogue.counts[values[index]]]));
  }
});
