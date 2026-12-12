const positions = require("../content/positions.json");
const { realpathSync } = require("node:fs");
const { isAbsolute, relative, sep } = require("node:path");
const { isGithubProfile, isHttps, isObject, isText, readRecord, referenceIds, requireField, slugPattern } =
  require("./content-validation.cjs");

function externalRosterPath(file) {
  requireField(isAbsolute(file), "absolute private roster path");
  const path = realpathSync(file);
  const fromRoot = relative(realpathSync("."), path);
  requireField(fromRoot.startsWith(".." + sep) || isAbsolute(fromRoot), "private roster outside the source tree");
  return path;
}

function fieldsOnly(item, keys) {
  return isObject(item) && Object.keys(item).every(key => keys.includes(key));
}

function registrations(items, event, projects, publication, members) {
  requireField(Array.isArray(items), "event registrations list");
  for (const item of items) {
    requireField(fieldsOnly(item, ["id", "name", "teamId", "publication", "designation", "confirmedCaptain", "github", "contributions", "organizationRole", "teamRole", "memberId", "projectIds"]),
      "event registration fields");
    requireField(item.publication === publication, "event registration publication");
    const member = item.memberId === undefined ? undefined : members.get(item.memberId);
    requireField(member ? publication === "approved" && item.name === undefined && item.github === undefined
      && member.eventIds?.includes(event.id) : item.memberId === undefined && isText(item.name),
    "event registration person");
    requireField(isText(item.id) && slugPattern.test(item.id), "event registration id");
    requireField(event.teamIds.includes(item.teamId), "event registration team reference");
    requireField(item.designation === undefined || item.designation === "owner", "event registration designation");
    requireField(item.confirmedCaptain === undefined || (item.confirmedCaptain === true
      && publication === "approved"), "confirmed historical team captain");
    requireField(item.github === undefined || isGithubProfile(item.github), "event registration GitHub profile");
    requireField(item.organizationRole === undefined || (publication === "pending"
      && positions.some(group => group.roles.some(role => role.id === item.organizationRole))), "private organization role");
    requireField(item.teamRole === undefined || (publication === "pending" && ["captain", "member"].includes(item.teamRole)
      && item.organizationRole !== undefined), "private current team role");
    const validProject = id => event.projectIds.includes(id) && projects[id].teamIds.includes(item.teamId);
    if (item.projectIds !== undefined) referenceIds(item.projectIds, validProject, "event registration project");
    if (item.contributions !== undefined) {
      requireField(isGithubProfile(member?.links?.github ?? item.github) && Array.isArray(item.contributions), "event contribution account");
      for (const evidence of item.contributions) {
        requireField(fieldsOnly(evidence, ["projectId", "source", "branch"]) && isHttps(evidence.source)
          && new URL(evidence.source).origin === "https://github.com"
          && /^\/[\w.-]+\/[\w.-]+\/(commit|pull)\/[^/]+\/?$/.test(new URL(evidence.source).pathname)
          && (evidence.branch === undefined || isText(evidence.branch)), "event contribution evidence");
      }
      referenceIds(item.contributions.map(entry => entry.projectId), validProject, "event contribution project");
    }
  }
  referenceIds(items.map(item => item.id), () => true, "event registration ids");
  return items.map(item => item.memberId === undefined ? item : {
    ...item, name: members.get(item.memberId).name, github: members.get(item.memberId).links?.github
  });
}

function loadEventRosters(events, teams, projects, privateRoster, published, synthetic) {
  const members = new Map(published.map(member => [member.id, member]));
  const pending = privateRoster ? readRecord(externalRosterPath(privateRoster), input => {
    requireField(isObject(input) && Object.keys(input).every(id => Object.hasOwn(events, id)), "private roster event references");
    return input;
  }) : {};
  for (const event of Object.values(events)) {
    if (event.teamContext !== undefined) {
      requireField(isObject(event.teamContext), "event team context");
      for (const [id, context] of Object.entries(event.teamContext)) {
        requireField(Object.hasOwn(teams, id), "event team context reference");
        requireField(fieldsOnly(context, ["source", "challenge", "challengeUrl"]) && isHttps(context.source) && isText(context.challenge)
          && (context.challengeUrl === undefined || isHttps(context.challengeUrl) && context.challengeUrl !== context.source
            && !/\/find-a-team(?:\/|$)/.test(new URL(context.challengeUrl).pathname)),
          "event team context source and challenge");
      }
      event.teamIds = [...new Set([...event.teamIds, ...Object.keys(event.teamContext)])];
    }
    const approved = registrations(event.registrations === undefined ? [] : event.registrations, event, projects, "approved", members);
    const local = registrations(Object.hasOwn(pending, event.id) ? pending[event.id] : [], event, projects, "pending", members);
    const combined = [...(synthetic ? [] : approved), ...local];
    referenceIds(combined.map(item => item.id), () => true, "combined event registration ids");
    referenceIds(combined.filter(item => item.designation === "owner").map(item => item.teamId),
      id => event.teamIds.includes(id), "event team owners");
    event.registrations = combined;
  }
}

module.exports = { externalRosterPath, loadEventRosters };
