const assert = require("node:assert/strict");
const { cpSync, mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { test } = require("node:test");
const { loadCatalog } = require("../scripts/catalog.cjs");
const { locales } = require("../src/_data/site.json");
const roles = require("../content/roles.json");
const earthsona = require("../content/projects/earthsona.json");
const { registrations: _published, ...spaceApps } = require("../content/events/space-apps-bursa-2026.json");

const synthetic = {
  id: "test-person-id",
  slug: "test-person",
  name: "UHRET W1 synthetic person",
  publication: "approved",
  status: "current"
};

function setup(t) {
  const root = mkdtempSync(join(tmpdir(), "uhret-organization-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync("content", root, { recursive: true });
  writeFileSync(join(root, "events", spaceApps.id + ".json"), JSON.stringify(spaceApps));
  writeFileSync(join(root, "members.json"), "[]");
  // Isolated member fixtures lack the production roster identities.
  const { internalTeams, ...cosmo } = require("../content/events/cosmo-hacks-2026.json");
  writeFileSync(join(root, "events", cosmo.id + ".json"), JSON.stringify(cosmo));
  writeFileSync(join(root, "advisors.json"), "[]");
  const { advisorIds, ...meeting } = require("../content/events/mtkb-bursa-2026.json");
  writeFileSync(join(root, "events", meeting.id + ".json"), JSON.stringify(meeting));
  return {
    write: (file, value) => writeFileSync(join(root, file), JSON.stringify(value)),
    load: options => loadCatalog(root, locales, options)
  };
}

test("the existing portfolio derives team, project and event relationships without member records", () => {
  const { organization, counts, details } = loadCatalog("content", locales);
  assert.deepEqual(counts, { activeMembers: 15, projects: 5, teams: 5, events: 4 });
  assert.equal(details.length, 10);
  assert.deepEqual(Object.keys(organization.teams),
    ["7page", "asteronix", "calys-check-engine-club", "qk-norm", "solar-pulse"]);
  assert.deepEqual(organization.teams.asteronix.projectIds, ["earthsona"]);
  assert.deepEqual(organization.projects.earthsona.eventIds, [spaceApps.id]);
  const historicEvent = organization.events[spaceApps.id];
  assert.equal(historicEvent.projectIds.length, 5);
  assert.equal(historicEvent.teamIds.length, 5);
  assert.equal(historicEvent.registrations.length, 14);
  assert.match(historicEvent.summary.tr, /15 katılımcıyla/);
  assert.match(historicEvent.summary.en, /15 participants/);
  assert.equal(historicEvent.registrations.filter(person => person.confirmedCaptain).length, 5);
  // The tracked roster may grow, but the isolated test record must never come from it.
  assert.equal(Object.values(organization.members).some(member => member.name === synthetic.name), false);
});

test("canonical relationships support multiple roles, teams, projects and events", t => {
  const { write, load } = setup(t);
  const event = { ...spaceApps, teamContext: undefined, id: "local-test-event", slug: "local-test-event", teamIds: ["asteronix", "7page"] };
  write(`events/${event.id}.json`, event);
  write("projects/earthsona.json", { ...earthsona, additionalTeamIds: ["qk-norm"], additionalEventIds: [event.id] });
  const teamMemberships = [
    { teamId: "asteronix", role: "captain", status: "current" },
    { teamId: "7page", role: "member", status: "former" }
  ];
  const member = { ...synthetic, profile: true, roleIds: ["leadership", "advisor"], teamMemberships,
    projectIds: ["earthsona", "solar-pulse"], eventIds: [event.id, spaceApps.id],
    bio: { tr: "Sentetik test", en: "Synthetic test" },
    portrait: { src: "/assets/members/synthetic.webp", width: 120, height: 120, alt: { tr: "", en: "" } },
    links: { github: "https://github.com/example", portfolio: "https://example.invalid/work" } };
  const former = { ...synthetic, id: "other-test-id", slug: "other-test", status: "former",
    teamMemberships: [{ teamId: "7page", role: "captain", status: "former" }] };
  write("members.json", [member, former]);

  const { organization, details } = load();
  assert.deepEqual(organization.roles.organization.slice(0, roles.organization.length), roles.organization);
  assert.deepEqual(organization.roles.team, roles.team);
  assert.deepEqual(organization.members[member.id], member);
  assert.equal(organization.members[former.id].profile, false);
  assert.deepEqual(organization.members[former.id].roleIds, []);
  assert.equal(organization.members[former.id].portrait, undefined);
  assert.equal(organization.members[former.id].links, undefined);
  assert.deepEqual(organization.projects.earthsona.teamIds, ["asteronix", "qk-norm"]);
  assert.deepEqual(organization.projects.earthsona.eventIds, [spaceApps.id, event.id]);
  assert.deepEqual(organization.teams.asteronix.eventIds, [event.id, spaceApps.id]);
  assert.deepEqual(organization.teams["7page"].memberships.map(item => item.role), ["member", "captain"]);
  assert.deepEqual(organization.teams.asteronix.memberships, [
    { memberId: member.id, role: "captain", status: "current" }
  ]);
  assert.deepEqual(organization.projects["solar-pulse"].memberIds, [member.id]);
  assert.deepEqual(organization.events[event.id].memberIds, [member.id]);
  assert.deepEqual(organization.events[event.id].projectIds, ["earthsona"]);
  assert.deepEqual(organization.events[event.id].teamIds, ["asteronix", "7page", "qk-norm"]);
  assert.equal(details.find(page => page.url === "/projeler/earthsona/").event.id, spaceApps.id);
});

test("invalid member data and unpublished or misplaced fixture records fail in either build mode", t => {
  const { write, load } = setup(t);
  for (const [changes, error] of [
    [{ slug: "../name" }, /member slug/],
    [{ id: "fixture-test" }, /fixture- is reserved/],
    [{ slug: "fixture-test" }, /fixture- is reserved/],
    [{ fixture: true }, /member fields/],
    [{ email: "synthetic@example.invalid" }, /member fields/],
    [{ publication: undefined }, /member publication/],
    [{ publication: "pending", profile: false }, /member publication/],
    [{ profile: "yes" }, /member profile/],
    [{ bio: { tr: "Test" } }, /member.bio.tr and member.bio.en/],
    [{ roleIds: ["captain"] }, /member.roleIds reference/],
    [{ roleIds: ["advisor", "advisor"] }, /duplicate member.roleIds/],
    [{ links: { github: "https://github.com.example.invalid/test" } }, /github profile URL/],
    [{ links: { portfolio: "https://user@example.invalid/" } }, /portfolio HTTPS URL/],
    [{ portrait: { src: "/assets/members/test.svg", width: 10, height: 10 } }, /member.portrait.src/],
    [{ projectIds: ["earthsona", "earthsona"] }, /duplicate member.projectIds/],
    [{ projectIds: ["missing"] }, /member.projectIds reference/],
    [{ eventIds: ["missing"] }, /member.eventIds reference/],
    [{ teamMemberships: [{ teamId: "missing", role: "member", status: "current" }] }, /member team ids reference/],
    [{ teamMemberships: ["member", "captain"].map(role => ({ teamId: "7page", role, status: "current" })) },
      /duplicate member team ids/]
  ]) {
    write("members.json", [{ ...synthetic, ...changes }]);
    assert.throws(() => load(), error);
    assert.throws(() => load({ review: true }), error);
  }
  write("members.json", [synthetic, { ...synthetic, slug: "unique-slug" }]);
  assert.throws(() => load(), /duplicate member ids/);
  write("members.json", [synthetic, { ...synthetic, id: "unique-id" }]);
  assert.throws(() => load(), /duplicate member slugs/);
});

test("validate bilingual team and role data and additional references", t => {
  const { write, load } = setup(t);
  write("roles.json", { ...roles, organization: [roles.organization[0], roles.organization[0]] });
  assert.throws(() => load(), /duplicate organization role ids/);
  write("roles.json", { ...roles, organization: [{ ...roles.organization[0], label: { en: "Test" } }] });
  assert.throws(() => load(), /role label.tr and role label.en/);
  write("roles.json", roles);

  for (const [changes, error] of [
    [{ additionalTeamIds: ["missing"] }, /additionalTeamIds reference/],
    [{ additionalTeamIds: ["asteronix"] }, /duplicate project team/],
    [{ additionalEventIds: ["missing"] }, /additionalEventIds reference/],
    [{ additionalEventIds: [spaceApps.id] }, /duplicate project event/]
  ]) {
    write("projects/earthsona.json", { ...earthsona, ...changes });
    assert.throws(() => load(), error);
  }
  write("projects/earthsona.json", earthsona);
  write(`events/${spaceApps.id}.json`, { ...spaceApps, teamIds: ["7page", "7page"] });
  assert.throws(() => load(), /duplicate event.teamIds/);
  write(`events/${spaceApps.id}.json`, spaceApps);

  const teams = require("../content/teams.json");
  write("teams.json", { ...teams, asteronix: { ...teams.asteronix, description: { tr: "Test" } } });
  assert.throws(() => load(), /team.description.tr and team.description.en/);
  const logo = { src: "/assets/teams/test.webp", width: 10, height: 10, alt: { tr: "Simge", en: "Mark" } };
  const team = { ...teams.asteronix, logo, status: "inactive", description: { tr: "Örnek", en: "Example" } };
  write("teams.json", { ...teams, asteronix: team });
  assert.deepEqual(load().organization.teams.asteronix.logo, logo);
});

test("the organization projection excludes pending projects, events and the existing review fixture", t => {
  const { write, load } = setup(t);
  const pendingEvent = { ...spaceApps, teamContext: undefined, id: "test-pending-event", slug: "test-pending-event", publication: "pending" };
  write(`events/${pendingEvent.id}.json`, pendingEvent);
  write("projects/earthsona.json", { ...earthsona, additionalEventIds: [pendingEvent.id] });
  assert.throws(() => load(), /approved project event publication/);
  const review = { review: true, fixture: "tests/fixtures/w2-fixture-project.json" };
  const { organization, details } = load(review);
  assert.ok(details.some(page => page.url.includes("w2-fixture-project")));
  assert.equal(organization.projects.earthsona, undefined);
  assert.equal(organization.projects["w2-fixture-project"], undefined);
  assert.equal(organization.events[pendingEvent.id], undefined);
  write("members.json", [{ ...synthetic, projectIds: ["earthsona"] }]);
  assert.throws(() => load(review), /member.projectIds reference/);
  write("members.json", [{ ...synthetic, eventIds: [pendingEvent.id] }]);
  assert.throws(() => load(review), /member.eventIds reference/);
});

test("membership lifecycle preserves stable identities, historical credits and independent visibility", t => {
  const { write, load } = setup(t);
  const records = ["active", "current", "inactive", "former", "alumni"].map(status => ({
    ...synthetic, id: "lifecycle-" + status, slug: "lifecycle-" + status, status,
    profile: status === "alumni",
    projectIds: ["earthsona"]
  }));
  write("members.json", records);
  const catalogue = load();
  const { organizationPages } = require("../scripts/organization-pages.cjs");
  const copy = require("../src/_data/organizationCopy.json");
  const view = organizationPages(catalogue, locales, copy).find(([lang]) => lang === "en")[1];
  assert.equal(catalogue.counts.activeMembers, 2);
  assert.deepEqual(catalogue.organization.projects.earthsona.memberIds, records.map(person => person.id));
  assert.equal(view.sections.flatMap(section => section.members).length, 2);
  assert.deepEqual(view.profiles.map(person => person.id), ["lifecycle-alumni"]);

  const returning = { ...records[3], status: "active", profile: true, roleIds: ["cho"] };
  records[3] = returning;
  write("members.json", records);
  assert.equal(load().organization.appointments.cho, returning.id);
  assert.equal(load().counts.activeMembers, 3);
  assert.ok(load().organization.projects.earthsona.memberIds.includes(returning.id));

  for (const status of ["inactive", "former", "alumni"]) {
    write("members.json", [{ ...returning, status }]);
    assert.throws(() => load(), /position requires an active member/);
    write("members.json", [{ ...returning, status, roleIds: [],
      departmentMemberships: [{ departmentId: "hardware", status: "active" }] }]);
    assert.throws(() => load(), /department membership status/);
  }
  write("members.json", [returning, { ...returning, id: synthetic.id, slug: synthetic.slug }]);
  assert.throws(() => load(), /duplicate current appointed positions/);
});

test("approved board and department appointments refer to existing people", () => {
  const catalogue = loadCatalog("content", locales);
  const { organization } = catalogue;
  const { organizationPages } = require("../scripts/organization-pages.cjs");
  const copy = require("../src/_data/organizationCopy.json");
  for (const [, view] of organizationPages(catalogue, locales, copy)) {
    assert.equal(view.profiles.length, 15);
    const cards = [...[view.executive, view.mentors, ...view.sections].flatMap(section => section.members),
      ...view.boardMembers, ...view.departments.flatMap(item => item.members)]
      .map(person => person.id);
    assert.deepEqual(cards.sort(), Object.keys(organization.members).sort());
    assert.deepEqual(view.departments.map(item => [item.id, item.head.person?.slug, item.members.map(person => person.slug).sort()]), [
      ["communications", "hakanefeaydin", ["erenyilmaz", "yusufalidoner"]],
      ["software", "mustafagoksal", ["efeaydin"]],
      ["hardware", undefined, ["boraarca", "omerkula"]]
    ]);
    assert.deepEqual(view.sections.flatMap(section => section.members.map(person => person.slug)).sort(),
      ["abdulkadircicek", "burakyilmazturk", "halilibrahimyaman", "osmanabaygenc", "yasinoguz"]);
    assert.equal(new Set(view.board.flatMap(seat => seat.person ? [seat.person.id] : [])).size, 4);
    assert.ok(view.executive.members.every(person => view.board.some(seat => seat.person?.id === person.id)));
  }
  const { members, appointments, departments, boardRoleIds } = organization;
  assert.deepEqual(boardRoleIds, ["ceo", "evp", "cso", "cho", "cero"]);
  assert.equal(boardRoleIds.filter(id => appointments[id]).length, 4);
  assert.equal(appointments.cho, undefined);
  assert.equal(members[appointments.cso].name, "Mustafa GÖKSAL");
  assert.equal(members[appointments.cero].name, "Hakan Efe AYDIN");
  assert.deepEqual(members["sa26-06"].roleIds, ["member"]);
  assert.equal(members["sa26-06"].status, "current");
  assert.equal(members[appointments.social].slug, "erenyilmaz");
  assert.equal(members[appointments.social].name, "Ali Eren YILMAZ");
  assert.equal(members[appointments["content-coordinator"]].name, "Yusuf Ali DÖNER");
  assert.deepEqual(departments.map(item => item.headRole), ["cero", "cso", "cho"]);
  assert.deepEqual(Object.keys(departments[0].coordinators), ["social", "content-coordinator"]);
  const mentor = members["sa26-13"];
  assert.ok(mentor.roleIds.includes("senior-mentor"));
  assert.equal(mentor.slug, "ilyascinarcaliova");
  assert.deepEqual(organization.roles.organization.find(role => role.id === "senior-mentor").label,
    { tr: "Mentör", en: "Mentor" });
  assert.equal(Object.values(members).some(person => person.roleIds.includes("advisor")), false);
});

test("board seats and department display order require unique assignments", t => {
  const { write, load } = setup(t);
  write("members.json", [{ ...synthetic, roleIds: ["ceo", "cso"] }]);
  assert.throws(() => load(), /one board position per member/);
  write("members.json", []);
  const departments = require("../content/departments.json");
  write("departments.json", departments.map(department => ({ ...department, displayOrder: 1 })));
  assert.throws(() => load(), /duplicate department display order/);
  write("departments.json", departments.map(department => ({ ...department, displayOrder: 0 })));
  assert.throws(() => load(), /department display order/);
});

test("the first assigned department gets the primary card and the profile keeps both assignments", t => {
  const { write, load } = setup(t);
  write("members.json", [{ ...synthetic, profile: true, departmentMemberships: [
    { departmentId: "hardware", status: "active" }, { departmentId: "software", status: "active" }
  ] }]);
  const { organizationPages } = require("../scripts/organization-pages.cjs");
  const copy = require("../src/_data/organizationCopy.json");
  for (const [, view] of organizationPages(load(), locales, copy)) {
    assert.deepEqual(view.departments.filter(department => department.members.length).map(department => department.id), ["software"]);
    assert.deepEqual(view.profiles[0].departments.map(department => department.id), ["software", "hardware"]);
    assert.equal(view.sections.length, 0);
  }
});

test("Halil İbrahim YAMAN has a general role and only the summit in both profiles", () => {
  const { organization } = loadCatalog("content", locales);
  const { organizationPages } = require("../scripts/organization-pages.cjs");
  const copy = require("../src/_data/organizationCopy.json");
  const member = organization.members["member-halilibrahimyaman"];
  assert.equal(member.name, "Halil İbrahim YAMAN");
  assert.equal(member.status, "active");
  assert.deepEqual(member.roleIds, ["member"]);
  for (const field of ["bio", "links", "portrait", "departmentMemberships", "publishMembershipStatus"]) {
    assert.equal(member[field], undefined);
  }
  for (const [lang, view] of organizationPages(loadCatalog("content", locales), locales, copy)) {
    const profile = view.profiles.find(person => person.id === member.id);
    assert.equal(profile.url, locales[lang].members + "halilibrahimyaman/");
    assert.equal(profile.alternate, locales[lang === "tr" ? "en" : "tr"].members + "halilibrahimyaman/");
    assert.equal(profile.position, lang === "tr" ? "Üye" : "Member");
    assert.deepEqual(profile.events.map(item => item.id), ["cyberpeak-2026"]);
    for (const field of ["projects", "memberships", "credits", "associatedProjects", "departments"]) {
      assert.deepEqual(profile[field], []);
    }
  }
});

test("faculty advisors integrate into the directory without student relationships or profiles", t => {
  const { write, load } = setup(t);
  const advisor = { id: "sample-advisor", name: "Sample Faculty Advisor", publication: "approved" };
  write("advisors.json", [advisor]);
  const catalogue = load();
  const { organizationPages } = require("../scripts/organization-pages.cjs");
  const copy = require("../src/_data/organizationCopy.json");
  assert.equal(catalogue.counts.activeMembers, 0);
  assert.deepEqual(Object.keys(catalogue.organization.appointments), []);
  for (const [lang, view] of organizationPages(catalogue, locales, copy)) {
    const [card] = view.advisors.members;
    assert.equal(card.name, advisor.name);
    assert.equal(card.url, locales[lang].members + advisor.id + "/");
    assert.deepEqual(card.events, []);
    assert.deepEqual(card.roles, [copy[lang].facultyAdvisor]);
    assert.deepEqual(card.filterRoleIds, ["faculty-advisor"]);
    assert.deepEqual(card.memberships, []);
    assert.deepEqual(view.profiles, []);
    assert.equal(view.filterTeams, undefined);
  }
  write("advisors.json", [{ ...advisor, publication: "pending" }]);
  assert.throws(() => load(), /approved faculty advisor name/);
  write("advisors.json", [{ ...advisor, portrait: "/example.webp" }]);
  assert.throws(() => load(), /faculty advisor fields/);
});
