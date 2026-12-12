const { existsSync } = require("node:fs");
const { join } = require("node:path");
const { isHttps, isObject, isText, readRecord, requireField, slugPattern } = require("./content-validation.cjs");

function isMapLink(value) {
  if (!isHttps(value)) return false;
  const url = new URL(value);
  if (url.port) return false;
  if (["www.google.com", "maps.google.com"].includes(url.hostname)) {
    return /^\/maps(?:\/|$)/.test(url.pathname) && !/^\/maps\/(?:embed|api)(?:\/|$)/.test(url.pathname)
      && (/^\d+$/.test(url.searchParams.get("cid") ?? "") || Boolean(url.searchParams.get("query") || url.searchParams.get("q"))
        || /^\/maps\/place\/[^/]+/.test(url.pathname));
  }
  if (["openstreetmap.org", "www.openstreetmap.org"].includes(url.hostname)) {
    return /^\/(?:node|way|relation)\/\d+\/?$/.test(url.pathname)
      || (url.pathname === "/" && /^#map=\d+\/-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(url.hash));
  }
  return false;
}

function loadLocations(content) {
  const file = join(content, "locations.json");
  if (!existsSync(file)) return {};
  return readRecord(file, locations => {
    requireField(isObject(locations), "public location map");
    for (const [id, value] of Object.entries(locations)) {
      requireField(slugPattern.test(id) && isObject(value) && isText(value.label?.tr) && isText(value.label?.en),
        "public location label: " + id);
      requireField(value.mapUrl === undefined || (isMapLink(value.mapUrl) && isHttps(value.source)),
        "public location map link and verification source: " + id);
    }
    return locations;
  });
}

function eventLocation(event, lang) {
  const location = event.publicLocation;
  const label = location?.label[lang] ?? (typeof event.location === "string" ? event.location : event.location?.[lang])
    ?? [event.venue?.[lang], event.city?.[lang]].filter(Boolean).join(", ");
  return { label, url: location?.mapUrl };
}

module.exports = { loadLocations, eventLocation };
