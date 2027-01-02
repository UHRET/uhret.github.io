const { createHash } = require("node:crypto");
const { eventName, eventUrl } = require("./archive-pages.cjs");
const { eventLocation } = require("./locations.cjs");

function lifecycle(events, warn = console.warn) {
  const state = Object.values(events).filter(e => e.publication === "approved" && !e.synthetic).map(e => {
    if (e.temporal === "completed" && ["confirmed", "planned", "applied", "participating"].includes(e.participation)) {
      warn("::warning::Verify UHRET attendance for " + e.id);
    }
    return [e.id, e.temporal, e.milestones.some(m => m.closed)];
  });
  return createHash("sha256").update(JSON.stringify(state.sort())).digest("hex");
}

const escape = text => text.replace(/[\\;,]/g, "\\$&").replace(/\r\n?|\n/g, "\\n");
const compact = date => date.replace(/[-:]/g, "");
function fold(line) {
  let result = "", size = 0;
  for (const char of line) {
    const bytes = Buffer.byteLength(char);
    if (size + bytes > 75) {
      result += "\r\n ";
      size = 1;
    }
    result += char;
    size += bytes;
  }
  return result;
}

function calendar(event, site, lang) {
  const dates = [];
  const end = event.endOn ?? event.startOn;
  if (event.startTime) {
    // Use the organizer's exact UTC milestones, or Istanbul civil time for local events.
    function instant(day, time, kind) {
      if (event.timeZone === "Europe/Istanbul") {
        return new Date(day + "T" + time + ":00+03:00").toISOString().replace(".000", "");
      }
      const match = event.milestones.find(m => m.kind === kind && m.officialDate === day &&
        m.officialTime === time && m.timeZone === event.timeZone);
      if (!match) throw new Error("Missing verified instant for " + event.id);
      return match.at;
    }
    dates.push("DTSTART:" + compact(instant(event.startOn, event.startTime, "start")));
    if (event.endTime) dates.push("DTEND:" + compact(instant(end, event.endTime, "submission")));
  } else {
    const after = new Date(Date.parse(end) + 86400000).toISOString().slice(0, 10);
    dates.push("DTSTART;VALUE=DATE:" + compact(event.startOn), "DTEND;VALUE=DATE:" + compact(after));
  }
  const location = eventLocation(event, lang).label;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//UHRET//Events//" + lang.toUpperCase(),
    "BEGIN:VEVENT", "UID:" + event.id + "@" + new URL(site.origin).hostname,
    "DTSTAMP:" + compact(event.statusOn) + "T000000Z", ...dates, "SUMMARY:" + escape(eventName(event, lang)),
    ...(location ? ["LOCATION:" + escape(location)] : []), "URL:" + site.origin + eventUrl(event, site.locales[lang]),
    "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
}
module.exports = { calendar, lifecycle };

if (require.main === module) {
  const { loadCatalog } = require("./catalog.cjs");
  const { locales } = require("../src/_data/site.json");
  const { events } = loadCatalog("content", locales, { referenceAt: process.env.UHRET_REFERENCE_AT });
  console.log(lifecycle(events));
}
