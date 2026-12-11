const { readFileSync } = require("node:fs");
const { basename } = require("node:path");

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const assetPattern = /^\/assets\/(?:[\w-]+\/)*[\w-]+\.[\w]+$/;
const rasterExtension = /\.(?:avif|gif|jpe?g|png|webp)$/i;

function requireField(condition, field) {
  if (!condition) throw new Error(`Invalid or missing ${field}`);
}

const isText = value => typeof value === "string" && value.trim().length > 0;
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const isDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);

function isHttps(value) {
  if (!isText(value) || !value.startsWith("https://")) return false;
  const url = URL.parse(value);
  return url?.hostname && !url.username && !url.password;
}

function isGithubProfile(value) {
  if (!isHttps(value)) return false;
  const profile = new URL(value);
  return profile.origin === "https://github.com" && /^\/[\w-]+\/?$/.test(profile.pathname)
    && !profile.search && !profile.hash;
}

function readRecord(path, validate) {
  try {
    const record = JSON.parse(readFileSync(path, "utf8"));
    return validate(record, basename(path, ".json"));
  } catch (error) {
    throw new Error(`${path}: ${error.message}`, { cause: error });
  }
}

function validateIdentity(value, fileId, seen, field) {
  requireField(typeof value === "string" && slugPattern.test(value), field);
  requireField(!seen.has(value), `duplicate ${field}: ${value}`);
  requireField(value === fileId, `${field} (must match the filename)`);
  seen.add(value);
}

function referenceIds(ids, exists, field) {
  requireField(Array.isArray(ids), field);
  requireField(ids.every(id => typeof id === "string" && exists(id)), `${field} reference`);
  requireField(new Set(ids).size === ids.length, `duplicate ${field}`);
}

module.exports = { slugPattern, assetPattern, rasterExtension, requireField, isText, isObject, isDate,
  isHttps, isGithubProfile, readRecord, validateIdentity, referenceIds };
