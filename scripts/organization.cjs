const positions = require("../content/positions.json");
const { existsSync } = require("node:fs");
const { join } = require("node:path");
const { slugPattern, assetPattern, rasterExtension, requireField, isText, isObject,
  isHttps, isGithubProfile, readRecord, referenceIds } = require("./content-validation.cjs");

const { loadEventRosters } = require("./event-rosters.cjs");
const isActiveMember = member => ["active", "current"].includes(member.status);
const boardRoleIds = positions.filter(group => ["executive", "board"].includes(group.id))
  .flatMap(group => group.roles.map(role => role.id));

requireField(boardRoleIds.length <= 5 && new Set(boardRoleIds).size === boardRoleIds.length, "up to five unique board positions");

function loadDepartments(content) {
  const path = join(content, "departments.json");
  if (!existsSync(path)) return [];
  return readRecord(path, departments => {
    requireField(Array.isArray(departments), "department list");
    referenceIds(departments.map(item => item.id), id => slugPattern.test(id), "department ids");
    const displayOrders = departments.map(item => item.displayOrder);
    requireField(displayOrders.every(order => Number.isSafeInteger(order) && order > 0), "department display order");
    requireField(new Set(displayOrders).size === displayOrders.length, "duplicate department display order");
    const mediaRoleIds = positions.find(group => group.id === "media").roles.map(role => role.id);
    const assignments = [];
    for (const department of departments) {
      checkFields(department, ["id", "label", "headRole", "responsibilities", "coordinators", "displayOrder"], "department");
      requireField(boardRoleIds.includes(department.headRole), "department head role");
      validateBilingual(department.label, "department label");
      validateBilingual(department.responsibilities, "department responsibilities");
      requireField(isObject(department.coordinators), "department coordinators");
      const roles = Object.keys(department.coordinators);
      referenceIds(roles, id => mediaRoleIds.includes(id), "department coordinator roles");
      for (const text of Object.values(department.coordinators)) validateBilingual(text, "coordinator responsibilities");
      assignments.push(department.headRole, ...roles);
    }
    referenceIds(assignments, () => true, "department positions");
    return departments.sort((a, b) => a.displayOrder - b.displayOrder);
  });
}

function checkFields(record, fields, context) {
  requireField(isObject(record) && Object.keys(record).every(key => fields.includes(key)), `${context} fields`);
}

function validateBilingual(value, field) {
  checkFields(value, ["tr", "en"], field);
  requireField(isText(value.tr) && isText(value.en), `${field}.tr and ${field}.en`);
}

function loadAdvisors(content) {
  const path = join(content, "advisors.json");
  if (!existsSync(path)) return [];
  return readRecord(path, advisors => {
    requireField(Array.isArray(advisors), "faculty advisor list");
    for (const advisor of advisors) {
      checkFields(advisor, ["id", "name", "publication"], "faculty advisor");
      requireField(isText(advisor.name) && advisor.publication === "approved", "approved faculty advisor name");
    }
    referenceIds(advisors.map(advisor => advisor.id), id => slugPattern.test(id), "faculty advisor ids");
    return advisors;
  });
}

function validateImage(image, directory, field) {
  checkFields(image, ["src", "width", "height", "alt", "thumbnail"], field);
  requireField(isText(image.src) && image.src.startsWith(`/assets/${directory}/`)
    && assetPattern.test(image.src) && rasterExtension.test(image.src), `${field}.src`);
  requireField([image.width, image.height].every(value => Number.isSafeInteger(value) && value > 0),
    `${field} dimensions`);
  if (image.thumbnail !== undefined) {
    const thumb = image.thumbnail;
    checkFields(thumb, ["src", "width", "height"], `${field}.thumbnail`);
    requireField(isText(thumb.src) && thumb.src.startsWith(`/assets/${directory}/`)
      && assetPattern.test(thumb.src) && rasterExtension.test(thumb.src) && thumb.src !== image.src,
    `${field}.thumbnail.src`);
    requireField([thumb.width, thumb.height].every(value => Number.isSafeInteger(value) && value > 0 && value <= 320)
      && thumb.width < image.width && thumb.height < image.height
      && Math.abs(thumb.height - thumb.width * image.height / image.width) <= 1, `${field}.thumbnail dimensions`);
  }
  requireField(Math.max(image.width, image.height) <= 800
    && (Math.max(image.width, image.height) <= 320 || image.thumbnail), `${field} optimized sizes`);
  checkFields(image.alt, ["tr", "en"], `${field}.alt`);
  requireField((image.alt.tr === "" && image.alt.en === "") || (isText(image.alt.tr) && isText(image.alt.en)),
    `${field}.alt.tr and ${field}.alt.en`);
}

function validateTeamDetails(team, id) {
  checkFields(team, ["name", "description", "logo", "status", "links"], `team ${id}`);
  if (team.description !== undefined) validateBilingual(team.description, "team.description");
  if (team.logo !== undefined) validateImage(team.logo, "teams", "team.logo");
  if (team.links !== undefined) {
    requireField(Array.isArray(team.links), "team.links");
    for (const link of team.links) {
      checkFields(link, ["url", "label"], "team link");
      requireField(isHttps(link.url), "team link HTTPS URL");
      validateBilingual(link.label, "team link label");
    }
    requireField(new Set(team.links.map(link => link.url)).size === team.links.length, "duplicate team link");
  }
  requireField(team.status === undefined || ["active", "inactive"].includes(team.status), "team status");
}

function loadRoles(content) {
  return readRecord(join(content, "roles.json"), roles => {
    checkFields(roles, ["organization", "team"], "roles");
    requireField(Array.isArray(roles.organization) && Array.isArray(roles.team), "role lists");
    for (const role of roles.organization) {
      checkFields(role, ["id", "label", "section"], "organization role");
      requireField(["leadership", "advisors", "general"].includes(role.section), "organization role section");
      validateBilingual(role.label, "role label");
    }
    referenceIds(roles.organization.map(role => role.id), id => slugPattern.test(id), "organization role ids");
    for (const role of roles.team) {
      checkFields(role, ["id", "label"], "team role");
      validateBilingual(role.label, "team role label");
    }
    referenceIds(roles.team.map(role => role.id), id => ["captain", "member"].includes(id), "team role ids");
    requireField(roles.team.length === 2, "captain and member team roles");
    const publishedPositions = positions.flatMap(group => group.roles.map(role => ({ ...role, section: group.id })));
    return { ...roles, organization: [...roles.organization, ...publishedPositions] };
  });
}

function validateMember(member, roles, teams, projects, events, departments, appointedRoles, synthetic) {
  checkFields(member, ["id", "slug", "name", "publication", "status", "profile", "bio", "portrait",
    "links", "roleIds", "teamMemberships", "departmentMemberships", "publishMembershipStatus", "projectIds", "eventIds"], "member");
  for (const field of ["id", "slug"]) {
    const value = member[field];
    requireField(isText(value) && slugPattern.test(value) && value.startsWith("fixture-") === synthetic,
      `member ${field} (fixture- is reserved)`);
  }
  requireField(isText(member.name), "member display name");
  requireField(member.publication === "approved", "member publication (approved public records only)");
  requireField(["current", "active", "inactive", "former", "alumni"].includes(member.status), "member status");
  requireField(member.profile === undefined || typeof member.profile === "boolean", "member profile");
  requireField(member.publishMembershipStatus === undefined || typeof member.publishMembershipStatus === "boolean",
    "public membership status eligibility");
  if (member.departmentMemberships !== undefined) {
    requireField(Array.isArray(member.departmentMemberships), "department memberships");
    for (const assignment of member.departmentMemberships) {
      checkFields(assignment, ["departmentId", "status"], "department membership");
      requireField(["active", "former"].includes(assignment.status)
        && (assignment.status === "former" || isActiveMember(member)), "department membership status");
    }
    referenceIds(member.departmentMemberships.map(item => item.departmentId),
      id => departments.some(department => department.id === id), "member department ids");
  }
  requireField(isActiveMember(member) || !(member.roleIds ?? []).some(id => appointedRoles.has(id) || id === "leadership"),
    "current leadership or department position requires an active member");
  if (member.bio !== undefined) validateBilingual(member.bio, "member.bio");
  if (member.portrait !== undefined) validateImage(member.portrait, synthetic ? "fixture-members" : "members", "member.portrait");
  if (member.links !== undefined) {
    checkFields(member.links, ["github", "portfolio"], "member.links");
    for (const [kind, url] of Object.entries(member.links)) {
      requireField(isHttps(url), `member.links.${kind} HTTPS URL`);
      if (kind === "github") {
        requireField(isGithubProfile(url), "member.links.github profile URL");
      }
    }
  }
  if (member.roleIds !== undefined) {
    referenceIds(member.roleIds, id => roles.organization.some(role => role.id === id), "member.roleIds");
    requireField(member.roleIds.filter(id => boardRoleIds.includes(id)).length <= 1, "one board position per member");
  }
  if (member.teamMemberships !== undefined) {
    requireField(Array.isArray(member.teamMemberships), "member.teamMemberships");
    for (const membership of member.teamMemberships) {
      checkFields(membership, ["teamId", "role", "status"], "team membership");
      requireField(roles.team.some(role => role.id === membership.role), "team membership role");
      requireField(["current", "former"].includes(membership.status), "team membership status");
      requireField(isActiveMember(member) || membership.status === "former", "former member team membership status");
    }
    referenceIds(member.teamMemberships.map(item => item.teamId), id => Object.hasOwn(teams, id), "member team ids");
  }
  if (member.projectIds !== undefined) referenceIds(member.projectIds, id => Object.hasOwn(projects, id), "member.projectIds");
  if (member.eventIds !== undefined) referenceIds(member.eventIds, id => Object.hasOwn(events, id)
    && [undefined, "confirmed", "participating", "participated"].includes(events[id].participation), "member.eventIds");
}

function loadOrganization(content, teams, projects, events, fixturePath, privateRoster) {
  const roles = loadRoles(content);
  const departments = loadDepartments(content);
  const advisors = loadAdvisors(content);
  for (const event of events.values()) {
    referenceIds(event.advisorIds ?? [], id => advisors.some(person => person.id === id), "event advisors");
    referenceIds(event.guests ?? [], isText, "event guests");
    requireField(!(event.guests?.length || event.advisorIds?.length) ||
      (event.publication === "approved" && event.participation === "participated"), "verified guest and advisor attendance");
  }
  const appointedRoles = new Set([...boardRoleIds, ...departments.flatMap(item => Object.keys(item.coordinators))]);
  const publicTeams = Object.fromEntries(Object.entries(teams).map(([id, team]) =>
    [id, { ...team, id, memberships: [], projectIds: [], eventIds: [] }]));
  const publicEvents = Object.fromEntries([...events]
    .filter(([, event]) => event.publication === "approved")
    .map(([id, event]) => [id, { ...event, projectIds: [], memberIds: [], teamIds: [...(event.teamIds ?? [])] }]));
  const publicProjects = Object.fromEntries([...projects]
    .filter(([, project]) => project.publication === "approved"
      && project.eventIds.every(id => Object.hasOwn(publicEvents, id)))
    .map(([slug, project]) => [slug, { ...project, slug, memberIds: [] }]));

  const readMembers = (path, synthetic) => readRecord(path, members => {
    requireField(Array.isArray(members), "member list");
    for (const member of members) {
      validateMember(member, roles, teams, publicProjects, publicEvents, departments, appointedRoles, synthetic);
    }
    referenceIds(members.flatMap(member => (member.roleIds ?? []).filter(id => appointedRoles.has(id))),
      () => true, "current appointed positions");
    referenceIds(members.map(member => member.id), () => true, "member ids");
    referenceIds(members.map(member => member.slug), () => true, "member slugs");
    return members;
  });

  const published = readMembers(join(content, "members.json"), false);
  const records = fixturePath ? readMembers(fixturePath, true) : published;
  const publishedMembers = new Set(published.map(member => member.id));
  for (const event of Object.values(publicEvents)) {
    const rosters = event.internalTeams === undefined ? [] : event.internalTeams;
    requireField(Array.isArray(rosters) && (event.internalTeams === undefined || rosters.length > 0), "internal event teams list");
    for (const roster of rosters) {
      checkFields(roster, ["id", "name", "memberIds", "captainId"], "internal event team");
      validateBilingual(roster.name, "internal event team name");
      requireField(Array.isArray(roster.memberIds) && roster.memberIds.includes(roster.captainId), "internal event team captain");
    }
    referenceIds(rosters.map(roster => roster.id), id => slugPattern.test(id), "internal event team ids");
    referenceIds(rosters.flatMap(roster => roster.memberIds), id => publishedMembers.has(id), "internal event participants");
  }
  for (const project of Object.values(publicProjects)) {
    for (const teamId of project.teamIds) publicTeams[teamId].projectIds.push(project.slug);
    for (const eventId of project.eventIds) {
      const event = publicEvents[eventId];
      event.projectIds.push(project.slug);
      event.teamIds = [...new Set([...event.teamIds, ...project.teamIds])];
    }
  }
  loadEventRosters(publicEvents, publicTeams, publicProjects, privateRoster, published, Boolean(fixturePath));
  for (const event of Object.values(publicEvents)) {
    for (const teamId of event.teamIds) publicTeams[teamId].eventIds.push(event.id);
  }

  const members = Object.fromEntries(records.map(member => {
    const projectIds = member.projectIds ?? [];
    const internalEventIds = Object.values(publicEvents).filter(event => event.internalTeams?.some(roster =>
      roster.memberIds.includes(member.id))).map(event => event.id);
    const eventIds = [...new Set([...(member.eventIds ?? []), ...internalEventIds])];
    const teamMemberships = member.teamMemberships ?? [];
    for (const { teamId, role, status } of teamMemberships) {
      publicTeams[teamId].memberships.push({ memberId: member.id, role, status });
    }
    for (const id of projectIds) publicProjects[id].memberIds.push(member.id);
    for (const id of eventIds) publicEvents[id].memberIds.push(member.id);
    return [member.id, { ...member, profile: member.profile ?? false, roleIds: member.roleIds ?? [],
      teamMemberships, projectIds, eventIds }];
  }));
  const appointments = Object.fromEntries(Object.values(members).flatMap(member =>
    member.roleIds.filter(id => appointedRoles.has(id)).map(id => [id, member.id])));
  return { roles, members, advisors, departments, appointments, boardRoleIds, teams: publicTeams, projects: publicProjects, events: publicEvents };
}

module.exports = { loadOrganization, validateTeamDetails, isActiveMember };
