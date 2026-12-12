import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const twin = (tr, en) => ({ tr, en });
const summary = twin("Bu kayıt, arayüzü denemek için oluşturulmuş sentetik veridir.",
  "This synthetic record demonstrates the archive interface.");
const alt = twin("Soyut renk alanlarından oluşan test görseli.", "Synthetic image with abstract fields of color.");
const credit = "UHRET test fixture";

function eventCover(root, id, type, width, height, transparent = false) {
  const dir = join(root, "images", id);
  mkdirSync(dir, { recursive: true });
  const files = [Math.round(width / 3), Math.round(width / 2), width].map(size => {
    const name = "cover-" + size + ".webp";
    execFileSync("magick", ["-limit", "thread", "2", "-size", width + "x" + height,
      transparent ? "xc:none" : "gradient:#ebbd81-#243f64",
      "-fill", transparent ? "#eea269" : "#12273e", "-draw",
      "rectangle " + Math.round(width * .19) + "," + Math.round(height * .19) + " "
        + Math.round(width * .81) + "," + Math.round(height * .81),
      "-resize", size + "x", "-strip", ...(transparent ? ["-define", "webp:lossless=true"] : ["-quality", "80"]),
      join(dir, name)]);
    return { src: "/assets/fixture-events/" + id + "/" + name, width: size, height: Math.round(height * size / width) };
  });
  return { type, publication: "approved", alt, caption: twin("Sentetik etkinlik kapağı", "Synthetic event cover"),
    credit, display: files.pop(), thumbnails: files };
}

export function writeArchiveFixture(root) {
  function write(folder, id, record) {
    mkdirSync(join(root, folder), { recursive: true });
    writeFileSync(join(root, folder, id + ".json"), JSON.stringify({ id, ...record }));
  }

  const events = [
    ["upcoming", "planned", "conference", ["participant"], "2027-01-23", "Çevrim içi konferans", "Online conference"],
    ["organizer", "planned", "workshop", ["organizer"], "2027-01-12", "UHRET elektronik atölyesi", "UHRET electronics workshop"],
    ["ongoing", "ongoing", "training", ["co-organizer"], "2026-12-12", "Uygulamalı eğitim", "Hands-on training"],
    ["completed", "documented", "hackathon", ["participant"], "2026-12-03", "Topluluk hackathonu", "Community hackathon"],
    ["postponed", "postponed", "technical-visit", ["supporter"], "2026-12-20", "Teknik gezi", "Technical visit"],
    ["cancelled", "cancelled", "meeting", ["participant"], "2026-12-19", "Proje toplantısı", "Project meeting"]
  ];
  for (const [key, status, kind, roles, startOn, tr, en] of events) {
    const id = "fixture-" + key;
    const covers = {
      upcoming: ["event-logo", 720, 480, true],
      organizer: ["poster", 480, 750],
      ongoing: ["organizer-logo", 600, 360, true],
      postponed: ["group-photo", 900, 525]
    };
    const cover = covers[key] ? eventCover(root, id, ...covers[key])
      : key === "completed" ? { albumId: "fixture-hackathon" } : undefined;
    write("events", id, { slug: id, cover, name: en, title: twin(tr, en), summary: twin(tr + ". " + summary.tr, en + ". " + summary.en), kind, roles, startOn,
      endOn: key === "completed" ? "2026-12-04" : undefined,
      status, statusOn: "2026-12-12", publication: "approved",
      source: key === "completed" ? "https://example.org/" : undefined,
      format: key === "upcoming" ? "online" : "physical",
      ...(key === "organizer" && { organizer: twin("UHRET", "UHRET"), venue: twin("Örnek atölye", "Sample workshop"),
        startTime: "10:00", endTime: "13:00", timeZone: "Europe/Istanbul", registrationDeadline: "2027-01-10",
        registrationUrl: "https://example.org/", eligibility: twin("Örnek katılım koşulu.", "Sample eligibility."),
        fees: twin("Ücretsiz", "Free"), program: [twin("Uygulamalı çalışma", "Practical exercise")] })
    });
  }
  write("events", "fixture-pending", { slug: "fixture-pending", name: "Unpublished sample event",
    kind: "meeting", roles: ["participant"], summary, startOn: "2027-01-15",
    statusOn: "2026-12-12", status: "planned", publication: "pending" });
  // The overlay is an ID-to-event-IDs map rather than a content record.
  writeFileSync(join(root, "project-events.json"), JSON.stringify({ earthsona: ["fixture-completed"] }));

  const albums = [
    ["fixture-hackathon", twin("Hackathon seçkisi", "Hackathon selection"), ["hackathons", "community"], 24, "fixture-completed"],
    ["fixture-workshop", twin("Atölye ayrıntıları", "Workshop details"), ["workshops"], 4, "fixture-completed"],
    ["fixture-community", twin("Topluluk defteri", "Community scrapbook"), ["community"], 6]
  ];
  for (const [id, title, categoryIds, count, eventId] of albums) {
    const directory = join(root, "images", id);
    mkdirSync(directory, { recursive: true });
    const photos = Array.from({ length: count }, (_, index) => {
      const photoId = "shape-" + (index + 1);
      const color = (index * 61 + count * 11) % 360;
      const [width, height] = index === 2 ? [450, 1500] : index === 3 ? [1440, 480]
        : index % 4 === 2 ? [900, 1300] : [1440, 960];
      const display = { src: "/assets/fixture-gallery/" + id + "/" + photoId + ".webp", width, height };
      execFileSync("magick", ["-limit", "thread", "2", "-size", width + "x" + height, "gradient:hsl(" + color + ",42%,69%)-#142644",
        "-fill", "#f4dab2", "-draw", "circle 260,330 " + (345 + index * 7) + ",330",
        "-fill", "#203653", "-draw", "rectangle 0,480 " + (520 + index * 6) + ",700",
        "-strip", "-quality", "80", join(directory, photoId + ".webp")]);
      const thumbnails = (index === 2 ? [100, 220] : width < height ? [240, 480] : [320, 640]).map(target => {
        const name = photoId + "-" + target + ".webp";
        execFileSync("magick", ["-limit", "thread", "2", join(directory, photoId + ".webp"), "-resize", target + "x", "-strip",
          "-quality", "78", join(directory, name)]);
        return { src: "/assets/fixture-gallery/" + id + "/" + name, width: target,
          height: Math.round(target * height / width) };
      });
      return { id: photoId, publication: "approved", alt, credit, display, thumbnails,
        caption: index === 2 ? twin(
          "Dikey fotoğrafta uzun açıklama ve kaydırma sınaması. ".repeat(18).trim(),
          "This tall photo tests a long caption and scrolling in the viewer. ".repeat(18).trim())
          : twin("Soyut test deseni " + (index + 1), "Abstract test pattern " + (index + 1)) };
    });
    write("albums", id, { slug: id, title, summary: twin(title.tr + ". " + summary.tr, title.en + ". " + summary.en), startOn: id === "fixture-community" ? "2025-12-03" : "2026-12-03",
      categoryIds, eventId, coverId: photos[0].id, photos, publication: "approved",
      ...(id === "fixture-hackathon" && { projectIds: ["earthsona"], teamIds: ["asteronix"] })
    });
  }
  write("albums", "fixture-pending", { slug: "fixture-pending", title: twin("Gizli örnek", "Unpublished sample album"),
    categoryIds: ["community"], startOn: "2026-12-05", publication: "pending", photos: [] });
}
