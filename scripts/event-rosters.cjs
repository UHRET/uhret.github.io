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

function registrations(items, event, projects, publication) {
  requireField(Array.isArray(items), "event registrations list");
  for (const item of items) {
    requireField(fieldsOnly(item, ["id", "name", "teamId", "publication", "designation", "github", "contributions"]),
      "event registration fields");
    requireField(item.publication === publication, "event registration publication");
    requireField(isText(item.name) && isText(item.id) && slugPattern.test(item.id), "event registration name and id");
    requireField(event.teamIds.includes(item.teamId), "event registration team reference");
    requireField(item.designation === undefined || item.designation === "owner", "event registration designation");
    requireField(item.github === undefined || isGithubProfile(item.github), "event registration GitHub profile");
    if (item.contributions !== undefined) {
      requireField(isGithubProfile(item.github) && Array.isArray(item.contributions), "event contribution account");
      for (const evidence of item.contributions) {
        requireField(fieldsOnly(evidence, ["projectId", "source"]) && isHttps(evidence.source)
          && new URL(evidence.source).hostname === "github.com", "event contribution evidence");
      }
      referenceIds(item.contributions.map(entry => entry.projectId), id => event.projectIds.includes(id)
        && projects[id].teamIds.includes(item.teamId), "event contribution project");
    }
  }
  referenceIds(items.map(item => item.id), () => true, "event registration ids");
  return items;
}

function loadEventRosters(events, teams, projects, privateRoster) {
  const pending = privateRoster ? readRecord(externalRosterPath(privateRoster), input => {
    requireField(isObject(input) && Object.keys(input).every(id => Object.hasOwn(events, id)), "private roster event references");
    return input;
  }) : {};
  for (const event of Object.values(events)) {
    if (event.teamContext !== undefined) {
      requireField(isObject(event.teamContext), "event team context");
      for (const [id, context] of Object.entries(event.teamContext)) {
        requireField(Object.hasOwn(teams, id), "event team context reference");
        requireField(fieldsOnly(context, ["source", "challenge"]) && isHttps(context.source) && isText(context.challenge),
          "event team context source and challenge");
      }
      event.teamIds = [...new Set([...event.teamIds, ...Object.keys(event.teamContext)])];
    }
    const approved = registrations(event.registrations === undefined ? [] : event.registrations, event, projects, "approved");
    const local = registrations(Object.hasOwn(pending, event.id) ? pending[event.id] : [], event, projects, "pending");
    const combined = [...approved, ...local];
    referenceIds(combined.map(item => item.id), () => true, "combined event registration ids");
    referenceIds(combined.filter(item => item.designation === "owner").map(item => item.teamId),
      id => event.teamIds.includes(id), "event team owners");
    event.registrations = combined;
  }
}

module.exports = { externalRosterPath, loadEventRosters };
