const { join } = require("node:path");
const { slugPattern, assetPattern, rasterExtension, requireField, isText, isObject,
  isHttps, readRecord, referenceIds } = require("./content-validation.cjs");

function checkFields(record, fields, context) {
  requireField(isObject(record) && Object.keys(record).every(key => fields.includes(key)), `${context} fields`);
}

function validateBilingual(value, field) {
  checkFields(value, ["tr", "en"], field);
  requireField(isText(value.tr) && isText(value.en), `${field}.tr and ${field}.en`);
}

function validateImage(image, directory, field) {
  checkFields(image, ["src", "width", "height", "alt"], field);
  requireField(isText(image.src) && image.src.startsWith(`/assets/${directory}/`)
    && assetPattern.test(image.src) && rasterExtension.test(image.src), `${field}.src`);
  requireField([image.width, image.height].every(value => Number.isSafeInteger(value) && value > 0),
    `${field} dimensions`);
  checkFields(image.alt, ["tr", "en"], `${field}.alt`);
  requireField((image.alt.tr === "" && image.alt.en === "") || (isText(image.alt.tr) && isText(image.alt.en)),
    `${field}.alt.tr and ${field}.alt.en`);
}

function validateTeamDetails(team, id) {
  checkFields(team, ["name", "description", "logo", "status"], `team ${id}`);
  if (team.description !== undefined) validateBilingual(team.description, "team.description");
  if (team.logo !== undefined) validateImage(team.logo, "teams", "team.logo");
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
    return roles;
  });
}

function validateMember(member, roles, teams, projects, events) {
  checkFields(member, ["id", "slug", "name", "publication", "status", "profile", "bio", "portrait",
    "links", "roleIds", "teamMemberships", "projectIds", "eventIds"], "member");
  for (const field of ["id", "slug"]) {
    const value = member[field];
    requireField(isText(value) && slugPattern.test(value) && !value.startsWith("fixture-"),
      `member ${field} (fixture- is reserved)`);
  }
  requireField(isText(member.name), "member display name");
  requireField(member.publication === "approved", "member publication (approved public records only)");
  requireField(["current", "former"].includes(member.status), "member status");
  requireField(member.profile === undefined || typeof member.profile === "boolean", "member profile");
  if (member.bio !== undefined) validateBilingual(member.bio, "member.bio");
  if (member.portrait !== undefined) validateImage(member.portrait, "members", "member.portrait");
  if (member.links !== undefined) {
    checkFields(member.links, ["github", "portfolio"], "member.links");
    for (const [kind, url] of Object.entries(member.links)) {
      requireField(isHttps(url), `member.links.${kind} HTTPS URL`);
      if (kind === "github") {
        const profile = new URL(url);
        requireField(profile.origin === "https://github.com" && /^\/[\w-]+\/?$/.test(profile.pathname)
          && !profile.search && !profile.hash, "member.links.github profile URL");
      }
    }
  }
  if (member.roleIds !== undefined) {
    referenceIds(member.roleIds, id => roles.organization.some(role => role.id === id), "member.roleIds");
  }
  if (member.teamMemberships !== undefined) {
    requireField(Array.isArray(member.teamMemberships), "member.teamMemberships");
    for (const membership of member.teamMemberships) {
      checkFields(membership, ["teamId", "role", "status"], "team membership");
      requireField(roles.team.some(role => role.id === membership.role), "team membership role");
      requireField(["current", "former"].includes(membership.status), "team membership status");
      requireField(member.status === "current" || membership.status === "former", "former member team membership status");
    }
    referenceIds(member.teamMemberships.map(item => item.teamId), id => Object.hasOwn(teams, id), "member team ids");
  }
  if (member.projectIds !== undefined) referenceIds(member.projectIds, id => Object.hasOwn(projects, id), "member.projectIds");
  if (member.eventIds !== undefined) referenceIds(member.eventIds, id => Object.hasOwn(events, id), "member.eventIds");
}

function loadOrganization(content, teams, projects, events) {
  const roles = loadRoles(content);
  const publicTeams = Object.fromEntries(Object.entries(teams).map(([id, team]) =>
    [id, { ...team, id, memberships: [], projectIds: [], eventIds: [] }]));
  const publicEvents = Object.fromEntries([...events]
    .filter(([, event]) => event.publication === "approved")
    .map(([id, event]) => [id, { ...event, projectIds: [], memberIds: [], teamIds: [...(event.teamIds ?? [])] }]));
  const publicProjects = Object.fromEntries([...projects]
    .filter(([, project]) => project.publication === "approved"
      && project.eventIds.every(id => Object.hasOwn(publicEvents, id)))
    .map(([slug, project]) => [slug, { ...project, slug, memberIds: [] }]));

  const records = readRecord(join(content, "members.json"), members => {
    requireField(Array.isArray(members), "member list");
    for (const member of members) validateMember(member, roles, teams, publicProjects, publicEvents);
    referenceIds(members.map(member => member.id), () => true, "member ids");
    referenceIds(members.map(member => member.slug), () => true, "member slugs");
    return members;
  });

  for (const project of Object.values(publicProjects)) {
    for (const teamId of project.teamIds) publicTeams[teamId].projectIds.push(project.slug);
    for (const eventId of project.eventIds) {
      const event = publicEvents[eventId];
      event.projectIds.push(project.slug);
      event.teamIds = [...new Set([...event.teamIds, ...project.teamIds])];
    }
  }
  for (const event of Object.values(publicEvents)) {
    for (const teamId of event.teamIds) publicTeams[teamId].eventIds.push(event.id);
  }

  const members = Object.fromEntries(records.map(member => {
    const projectIds = member.projectIds ?? [];
    const eventIds = member.eventIds ?? [];
    const teamMemberships = member.teamMemberships ?? [];
    for (const { teamId, role, status } of teamMemberships) {
      publicTeams[teamId].memberships.push({ memberId: member.id, role, status });
    }
    for (const id of projectIds) publicProjects[id].memberIds.push(member.id);
    for (const id of eventIds) publicEvents[id].memberIds.push(member.id);
    return [member.id, { ...member, profile: member.profile ?? false, roleIds: member.roleIds ?? [],
      teamMemberships, projectIds, eventIds }];
  }));
  return { roles, members, teams: publicTeams, projects: publicProjects, events: publicEvents };
}

module.exports = { loadOrganization, validateTeamDetails };
