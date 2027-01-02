"""Check generated HTML, local references and cold-transfer budgets."""
import argparse
from collections import Counter
from datetime import datetime
from zoneinfo import ZoneInfo
import gzip
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
from xml.etree import ElementTree
from urllib.parse import unquote, urljoin, urlsplit


SITE = json.loads(Path("src/_data/site.json").read_text())
ORIGIN = SITE["origin"]
LOCALES = SITE["locales"]
FIXTURE = Path("tests/fixtures/w2-fixture-project.json")
THEME_SCRIPT = {"src": "/assets/js/theme.js"}
HERO_SCRIPT = {"async": None, "src": "/assets/js/hero.js"}
FENIX_LAUNCH = {"defer": None, "src": "/assets/js/fenix-launch.js"}
ORGANIZATION_FIXTURE = Path("tests/fixtures/organization/members.json")
MEMBER_SCRIPT = {"defer": None, "src": "/assets/js/members.js"}
ARCHIVE_FILTER = {"defer": None, "src": "/assets/js/archive-filter.js"}
PHOTO_VIEWER = {"defer": None, "src": "/assets/js/photo-viewer.js"}
PROJECT_SCRIPT = {"src": "/assets/js/projects.js"}
STRUCTURED_DATA = {"type": "application/ld+json"}
INSTITUTION = json.loads(Path("src/_data/institution.json").read_text())
ARCHIVE_COPY = json.loads(Path("src/_data/archiveCopy.json").read_text())
ORGANIZATION_COPY = json.loads(Path("src/_data/organizationCopy.json").read_text())
INSTITUTION_DRAFT = json.loads(Path("src/_data/institutionDraft.json").read_text())
HOME = json.loads(Path("src/_data/home.json").read_text())
PUBLIC_ASSETS = set(json.loads(Path("scripts/public-assets.json").read_text()))
FENIX_ON_DEMAND = {"assets/css/fenix-game.css", "assets/js/fenix-game.mjs", "assets/brand/fenix-game.webp"} & PUBLIC_ASSETS
FIRST_PORTFOLIO = {"ares-mission-planner", "earthsona", "caly-left-behind", "blindspot-explorer", "solar-pulse"}
NOT_FOUND = "/404.html"
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
LEGACY_IDS = {"top", "main-content", "hakkimizda", "alanlar", "projeler", "hedef-takvimi", "ekip", "iletisim"}
TEXT_TYPES = {".html", ".css", ".js", ".mjs", ".svg"}
FONT_TYPES = {".woff", ".woff2", ".ttf", ".otf"}
CSS_REFERENCE = re.compile(r"""url\(\s*['"]?([^'"\s)]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]""")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.doctype = False
        self.text = {}
        self.text_tag = None
        self.script_text = []
        self.breadcrumbs = []
        self.in_breadcrumbs = False
        self.crumb_text = None
        self.crumb_url = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()
        self.ids = Counter(attrs["id"] for _, attrs in self.tags if "id" in attrs)

    def handle_decl(self, declaration):
        self.doctype |= declaration.lower() == "doctype html"

    def handle_starttag(self, name, attrs):
        attrs = dict(attrs)
        self.tags.append((name, attrs))
        if name == "nav" and "breadcrumbs" in attrs.get("class", "").split():
            self.in_breadcrumbs = True
        if self.in_breadcrumbs and name == "li":
            self.crumb_text, self.crumb_url = [], None
        if self.in_breadcrumbs and name == "a":
            self.crumb_url = attrs.get("href")
        if name in {"title", "h1", "script"}:
            self.text_tag = name
            self.text[name] = []
            if name == "script":
                self.script_text.append(self.text[name])

    def handle_data(self, data):
        if self.crumb_text is not None:
            self.crumb_text.append(data)
        if self.text_tag:
            self.text[self.text_tag].append(data)

    def handle_endtag(self, name):
        if self.in_breadcrumbs and name == "li" and self.crumb_text is not None:
            self.breadcrumbs.append((" ".join("".join(self.crumb_text).split()), self.crumb_url))
            self.crumb_text = None
        if self.in_breadcrumbs and name == "nav":
            self.in_breadcrumbs = False
        if name == self.text_tag:
            self.text_tag = None

    def elements(self, tag):
        return [attrs for name, attrs in self.tags if name == tag]


def valid_anchor(reference):
    if any(ord(character) < 32 or character == "\\" for character in reference):
        return False
    try:
        url = urlsplit(reference)
    except ValueError:
        return False
    if url.scheme == "https":
        return bool(url.hostname and url.username is None and url.password is None)
    if url.scheme == "mailto":
        return not url.netloc and "@" in url.path
    return not url.scheme and not url.netloc and not reference.lstrip().startswith("//")


def archive_records(folder, fixture):
    paths = list(Path("content", folder).glob("*.json"))
    if fixture:
        paths.extend((fixture / folder).glob("*.json"))
    return [json.loads(path.read_text(encoding="utf-8")) for path in sorted(paths)]


def expected_archive(routes, events, archive_fixture, review):
    types = json.loads(Path("content/archive-taxonomy.json").read_text(encoding="utf-8"))["categories"]
    events = [record for record in events if record["publication"] == "approved"
              or review and not archive_fixture]
    albums = [record for record in archive_records("albums", archive_fixture) if record["publication"] == "approved"]
    categories = {key for album in albums for key in album["categoryIds"]}
    assets = set()
    display = set()
    scripts = {}
    cover_displays = {}
    social_photos = {}
    pending = []

    def add(section, suffix, script=None):
        tr, en = (LOCALES[lang][section] + suffix(lang) for lang in ("tr", "en"))
        if tr in routes or en in routes:
            raise SystemExit(f"Duplicate archive route: {tr} or {en}")
        routes.update({tr: ("tr", en), en: ("en", tr)})
        if script:
            scripts[tr] = scripts[en] = script

    add("events", lambda lang: "", ARCHIVE_FILTER if events else None)
    add("gallery", lambda lang: "", ARCHIVE_FILTER if len(albums) > 1 else None)
    for event in events:
        add("events", lambda lang: event["slug"] + "/")
        cover = event.get("cover", {})
        if cover.get("albumId"):
            album = next((album for album in albums if album["id"] == cover["albumId"]), None)
            cover = next((photo for photo in album["photos"] if photo["id"] == album["coverId"]
                          and photo["publication"] == "approved"), {}) if album else {}
        elif cover:
            derivatives = [cover["display"], *cover["thumbnails"]]
            if cover["publication"] == "approved" and event["publication"] == "approved":
                assets.update(item["src"].lstrip("/") for item in derivatives)
            else:
                pending.extend(item["src"] for item in derivatives)
        if cover.get("publication") == "approved" and event["publication"] == "approved":
            url = (cover["thumbnails"][-1] if event.get("cover", {}).get("albumId") else cover["display"])["src"]
            if not event.get("cover", {}).get("albumId"):
                display.add(url)
            for locale in LOCALES.values():
                route = locale["events"] + event["slug"] + "/"
                cover_displays[route] = url
                if event["cover"].get("albumId"):
                    social_photos[route] = cover
    for album in albums:
        add("gallery", lambda lang: album["slug"] + "/", PHOTO_VIEWER)
        for photo in album["photos"]:
            derivatives = [photo["display"], *photo["thumbnails"]]
            if photo["publication"] == "approved":
                display.add(photo["display"]["src"])
                assets.update(item["src"].lstrip("/") for item in derivatives)
            else:
                pending.extend(item["src"] for item in derivatives)
    for key in sorted(categories):
        size = sum(key in album["categoryIds"] for album in albums)
        add("gallery", lambda lang: f"{LOCALES[lang]['galleryCategory']}/{types[key]['slug']}/",
            ARCHIVE_FILTER if size > 1 else None)
    pending.extend(f"{locale['gallery']}{album['slug']}/" for album in archive_records("albums", archive_fixture)
                   if album["publication"] != "approved" for locale in LOCALES.values())
    if not archive_fixture:
        pending.extend(("/assets/fixture-gallery/", "/assets/fixture-events/"))
    return assets, display, scripts, pending, cover_displays, social_photos


def expected_content(include_fixture, review, synthetic, private_roster, archive_fixture=None):
    routes = {
        NOT_FOUND: ("tr", None),
        "/": ("tr", "/en/"), "/en/": ("en", "/"),
        "/projeler/": ("tr", "/en/projects/"), "/en/projects/": ("en", "/projeler/"),
    }
    for section in ("about", "contact", "members", "teams"):
        tr, en = (LOCALES[lang][section] for lang in ("tr", "en"))
        routes.update({tr: ("tr", en), en: ("en", tr)})
    events = archive_records("events", archive_fixture)
    events_by_id = {event["id"]: event for event in events}
    overlay = json.loads((archive_fixture / "project-events.json").read_text(encoding="utf-8")) if archive_fixture else {}
    gallery = expected_archive(routes, events, archive_fixture, review)
    lists = {lang: [] for lang in LOCALES}
    assets = set()
    group_keys = {}
    records = sorted([*Path("content/projects").glob("*.json"), *([FIXTURE] if include_fixture else [])])
    for path in records:
        record = json.loads(path.read_text(encoding="utf-8"))
        if (not review or archive_fixture) and record.get("publication") != "approved":
            continue
        event_id = record.get("event", "")
        event = events_by_id.get(event_id, {})
        tr = f"{LOCALES['tr']['projects']}{record['slug']}/"
        en = f"{LOCALES['en']['projects']}{record['slug']}/"
        has_en = bool(record.get("en") and not record["en"].get("summaryOnly"))
        contexts = [(bool(event_id), event.get("startOn", ""), event_id)] if event_id else []
        for other in record.get("additionalEventIds", []) + overlay.get(record["slug"], []):
            details = events_by_id[other]
            contexts.append((True, details["startOn"], other))
        group_keys[tr] = group_keys[en] = contexts or [(False, "", "")]
        routes[tr] = ("tr", en if has_en else None)
        lists["tr"].append(tr)
        if record.get("en"):
            lists["en"].append(en if has_en else tr)
        if has_en:
            routes[en] = ("en", tr)
        if media := record.get("media"):
            assets.update(item["src"].lstrip("/") for item in [media, *media.get("variants", [])])
    teams = json.loads(Path("content/teams.json").read_text(encoding="utf-8"))
    members = json.loads((ORGANIZATION_FIXTURE if synthetic else Path("content/members.json")).read_text(encoding="utf-8"))
    members = [member for member in members if member.get("publication") == "approved"]
    if private_roster:
        roster = json.loads(private_roster.read_text(encoding="utf-8"))
        members += [dict(slug=f"{event}-{item['id']}", profile=True)
                    for event, items in roster.items() for item in items]
    members += [dict(slug=item["id"], profile=True) for item in json.loads(Path("content/advisors.json").read_text())]
    organization_assets = set()
    for section, items, image_key in (
        ("teams", [(key, value, True) for key, value in teams.items()], "logo"),
        ("members", [(member["slug"], member, member.get("profile") is True) for member in members], "portrait"),
    ):
        for slug, item, has_page in items:
            if has_page:
                tr, en = (f"{LOCALES[lang][section]}{slug}/" for lang in ("tr", "en"))
                if tr in routes or en in routes:
                    raise SystemExit(f"Duplicate organization route for {slug}")
                routes.update({tr: ("tr", en), en: ("en", tr)})
            if image := item.get(image_key):
                organization_assets.add(image["src"].lstrip("/"))
                if thumbnail := image.get("thumbnail"):
                    organization_assets.add(thumbnail["src"].lstrip("/"))
    return routes, lists, assets, group_keys, organization_assets, len(members) >= 4, gallery


def check_first_release():
    missing = []
    for slug in sorted(FIRST_PORTFOLIO):
        file = Path("content/projects") / f"{slug}.json"
        record = json.loads(file.read_text(encoding="utf-8")) if file.is_file() else {}
        if record.get("publication") != "approved":
            missing.append(f"{slug}: project approval required")
        for lang in LOCALES:
            translation = record.get(lang, {})
            if translation.get("summaryOnly") or not translation.get("sections"):
                missing.append(f"{slug}: full {lang.upper()} detail required")
    club = SITE["parentClub"]
    if not (club["publication"] == "approved" and club.get("name")
            or club["publication"] == "omitted" and "name" not in club):
        missing.append("parentClub: approved institutional wording or explicit omission required")
    event_file = Path("content/events/space-apps-bursa-2026.json")
    if not event_file.is_file() or json.loads(event_file.read_text(encoding="utf-8")).get("publication") != "approved":
        missing.append("space-apps-bursa-2026: approved event required")
    for key in ("logo", "mascot", "sharingImage"):
        if not SITE.get(key):
            missing.append(f"{key}: first-release brand asset required")
    if "assets/brand/fenix-game.webp" not in PUBLIC_ASSETS:
        missing.append("fenix-game: first-release brand asset required")
    if missing:
        raise SystemExit("First release is blocked:\n" + "\n".join(missing))


def check_site(root, include_fixture, review, synthetic=False, private_roster=None, archive_fixture=None):
    errors = []
    include_pending = review and not archive_fixture

    def expect(condition, context, message):
        if not condition:
            errors.append(f"{context}: {message}")

    def check_ref(reference, base):
        url = urlsplit(urljoin(ORIGIN + base, reference))
        if f"{url.scheme}://{url.netloc}" != ORIGIN:
            return None
        path = unquote(url.path)
        target_route = path.removesuffix("index.html") if path.endswith("/index.html") else path
        if target_route in pages:
            expect(not url.fragment or unquote(url.fragment) in pages[target_route].ids,
                   base, f"missing fragment {reference}")
            return None
        asset = root / path.lstrip("/")
        expect(asset.is_relative_to(root) and ".." not in asset.relative_to(root).parts
               and asset.is_file() and asset.resolve().is_relative_to(root), base, f"broken local reference {reference}")
        return asset if asset.is_file() and asset.resolve().is_relative_to(root) else None

    entries = sorted(root.rglob("*"))
    for file in entries:
        expect(not file.is_symlink() and (file.is_dir() or (file.is_file() and file.stat().st_nlink == 1)),
               root, f"output must contain only ordinary files and directories: {file.relative_to(root)}")
    if errors:
        raise SystemExit("\n".join(errors))
    files = [file for file in entries if file.is_file()]
    html = [file for file in files if file.suffix == ".html"]
    routes, listings, project_assets, group_keys, organization_assets, member_filters, gallery = expected_content(
        include_fixture, review, synthetic, private_roster, archive_fixture)
    gallery_assets, display_images, archive_scripts, gallery_pending, cover_displays, social_photos = gallery
    public_events = {item["slug"]: item for item in archive_records("events", archive_fixture)}
    locations = json.loads(Path("content/locations.json").read_text())
    def route(file):
        return "/" + file.relative_to(root).as_posix().removesuffix("index.html")
    pages = {route(file): Page(file) for file in html}
    expect(set(pages) == set(routes), root, f"unexpected routes {sorted(set(pages) ^ set(routes))}")
    expect(pages.get("/") and LEGACY_IDS <= pages["/"].ids.keys(), "/", "missing legacy fragment")
    en_home = LOCALES["en"]["home"]
    expect(pages.get(en_home) and {"about", "contact"} <= pages[en_home].ids.keys(),
           en_home, "missing overview fragment")
    club = SITE["parentClub"]
    expect(club["publication"] in {"pending", "approved", "omitted"}, root, "invalid parent club publication status")
    expect(club["publication"] != "omitted" or "name" not in club, root, "omitted parent club name in source")
    expect(INSTITUTION_DRAFT["publication"] in {"pending", "approved"}, root, "invalid institutional publication status")
    for lang, locale in LOCALES.items():
        about = pages.get(locale["about"])
        if about and club.get("name"):
            has_club = club["name"] in (root / locale["about"].lstrip("/") / "index.html").read_text(encoding="utf-8")
            expect(has_club == (include_pending or club["publication"] == "approved"), locale["about"],
                   "incorrect parent club visibility")
        contact = pages.get(locale["contact"])
        if contact:
            anchors = contact.elements("a")
            for channel in SITE["channels"]:
                eligible = include_pending or channel["publication"] in {"baseline", "approved"}
                matches = [a for a in anchors if a.get("href") == channel["url"]]
                expect(bool(matches) == eligible and all(a.get("hreflang") == channel.get("language") for a in matches),
                       locale["contact"], f"incorrect visibility or language for {channel['id']}")
        draft = INSTITUTION_DRAFT.get(lang, {})
        sections = draft.get("about", [])
        for route_key, marker in [("about", sections[0]["title"] if sections else None),
                                  ("contact", draft.get("collaborationTitle"))]:
            if marker and locale[route_key] in pages:
                markup = (root / locale[route_key].lstrip("/") / "index.html").read_text(encoding="utf-8")
                expect((marker in markup) == (include_pending or INSTITUTION_DRAFT["publication"] == "approved"),
                       locale[route_key], "incorrect visibility for institutional draft")
    deployment_files = {"CNAME", ".nojekyll", "robots.txt", "sitemap.xml"}
    if review:
        expect(not any((root / name).exists() for name in deployment_files),
               root, "review must exclude production deployment files")
    else:
        expect((root / "CNAME").is_file() and (root / "CNAME").read_text().strip() == urlsplit(ORIGIN).hostname,
               root, "missing or incorrect CNAME")
        expect((root / ".nojekyll").is_file(), root, "missing .nojekyll")
        robots_file = root / "robots.txt"
        expect(robots_file.is_file() and robots_file.read_text().splitlines() == [
            "User-agent: *", "Allow: /", f"Sitemap: {ORIGIN}/sitemap.xml"
        ], root, "robots.txt must advertise the production sitemap and permit crawling")
        try:
            sitemap = ElementTree.parse(root / "sitemap.xml").getroot()
            urls = [item.findtext(SITEMAP_NS + "loc") for item in sitemap]
            expect(sitemap.tag == SITEMAP_NS + "urlset"
                   and all(item.tag == SITEMAP_NS + "url" for item in sitemap)
                   and Counter(urls) == Counter(ORIGIN + route for route in routes if route != NOT_FOUND),
                   root, "sitemap must list every eligible canonical URL exactly once")
        except (OSError, ElementTree.ParseError) as error:
            expect(False, root, f"invalid sitemap: {error}")
    social = SITE.get("sharingImage")
    if social:
        social_file = root / social["path"].lstrip("/")
        image_header = social_file.read_bytes()[:24] if social_file.is_file() else b""
        expect(image_header.startswith(b"\x89PNG\r\n\x1a\n") and len(image_header) == 24
               and struct.unpack(">II", image_header[16:24]) == (social["width"], social["height"]),
               root, "social image missing or dimensions differ from metadata")
    built_project_assets = {file.relative_to(root).as_posix() for folder in ("projects", "fixture")
                            for file in (root / "assets" / folder).rglob("*") if file.is_file()}
    expect(built_project_assets == project_assets, root, "unexpected or missing portfolio assets")
    for path, lang in [("/", "tr"), (LOCALES["tr"]["projects"], "tr"), (LOCALES["en"]["projects"], "en")]:
        if path in pages:
            detail_links = [a.get("href") for a in pages[path].elements("a")
                            if a.get("href") in routes and a["href"] not in {"/", "/en/"}
                            and any(a["href"].startswith(locale["projects"]) and a["href"] != locale["projects"]
                                    for locale in LOCALES.values())]
            expected = listings[lang] if path == "/" else [entry for _, entry in sorted(
                ((context, entry) for entry in listings[lang] for context in group_keys[entry]), key=lambda pair: pair[0]
            )]
            expect(detail_links == expected, path, "portfolio entries differ from expected order or routes")
    fixture = json.loads(FIXTURE.read_text(encoding="utf-8"))
    markers = [fixture[key].encode() for key in ("slug", "team")]
    markers += [fixture[lang][field].encode() for lang in ("tr", "en") for field in ("title", "summary")]
    pending_markers = []
    if not include_pending:
        pending_markers += [item["url"] for item in SITE["channels"] if item["publication"] == "pending"]
        if club["publication"] == "pending" and club.get("name"):
            pending_markers.append(club["name"])
        for record_path in Path("content/projects").glob("*.json"):
            record = json.loads(record_path.read_text(encoding="utf-8"))
            if record["publication"] == "pending":
                pending_markers += [f"/{record['slug']}/", *(
                    record[lang]["summary"] for lang in LOCALES if lang in record)]
    if not synthetic and ORGANIZATION_FIXTURE.is_file():
        for member in json.loads(ORGANIZATION_FIXTURE.read_text(encoding="utf-8")):
            pending_markers += [member["name"], member["slug"], member["id"]]
        pending_markers.append("/assets/fixture-members/")
    pending_markers.extend(gallery_pending)
    if not review or archive_fixture:
        pending_markers.extend(f"{locale['events']}{event['slug']}/" for event in archive_records("events", archive_fixture)
                               if event["publication"] != "approved" for locale in LOCALES.values())
    approved_assets = project_assets | organization_assets | gallery_assets | PUBLIC_ASSETS
    approved_assets.add("calendar.sha256")
    for route in routes:
        if any(route.startswith(loc["events"]) and route != loc["events"] for loc in LOCALES.values()):
            calendar = route.lstrip("/") + "event.ics"
            if (root / calendar).is_file():
                expect((root / calendar).read_bytes().startswith(b"BEGIN:VCALENDAR\r\n"), route, "invalid calendar")
                approved_assets.add(calendar)
    expect(all((root / asset).is_file() for asset in approved_assets), root, "missing public asset")
    for file in files:
        relative = file.relative_to(root).as_posix()
        expect(relative in deployment_files or file in html or relative in approved_assets,
               root, f"unexpected output file {file.relative_to(root)}")
        if not include_fixture:
            data = file.read_bytes()
            expect(not any(marker in relative.encode() or marker in data for marker in markers),
                   root, f"fixture leaked to {relative}")
        if file in html or relative in deployment_files:
            contents = file.read_text(encoding="utf-8")
            expect(not any(marker in contents or marker in relative for marker in pending_markers),
                   root, f"pending content leaked to {relative}")

    titles = set()
    descriptions = set()
    for path, (lang, alternate) in routes.items():
        if path not in pages:
            continue
        page = pages[path]
        documents = page.elements("html")
        expect(page.doctype and len(documents) == 1 and documents[0].get("lang") == lang,
               path, "doctype or page language")
        for tag in ("title", "h1", "header", "main", "footer"):
            expect(len(page.elements(tag)) == 1, path, f"expected one {tag}")
        expect(all(count == 1 for count in page.ids.values()), path, "duplicate HTML ID")
        member_profile = path.startswith(LOCALES[lang]["members"]) and path != LOCALES[lang]["members"]
        title = "".join(page.text.get("title", [])).strip()
        heading = "".join(page.text.get("h1", [])).strip()
        expect(title and (member_profile or title not in titles), path, "blank or duplicated title")
        if not member_profile:
            titles.add(title)
        expect(heading, path, "empty main heading")
        levels = [int(tag[1]) for tag, _ in page.tags if re.fullmatch(r"h[1-6]", tag)]
        expect(levels and levels[0] == 1 and all(right <= left + 1 for left, right in zip(levels, levels[1:])),
               path, "heading levels skip a level")
        expect(any(main.get("id") == "main-content" and main.get("tabindex") == "-1"
                   for main in page.elements("main")), path, "missing focusable main landmark")
        expect(any(a.get("href") == "#main-content" for a in page.elements("a")), path, "missing skip link")
        expect(any(n.get("aria-label") == LOCALES[lang]["navigation"] for n in page.elements("nav")),
               path, "missing named main navigation")
        for attrs in page.elements("nav"):
            expect(bool(attrs.get("aria-label")), path, "unnamed navigation landmark")
        meta = page.elements("meta")
        robots = [m.get("content") for m in meta if m.get("name") == "robots"]
        indexable = not review and path != NOT_FOUND
        expect(robots == ([] if indexable else ["noindex, nofollow"]), path, "invalid indexing guard")
        expect(any(m.get("charset") == "utf-8" for m in meta), path, "missing UTF-8 charset")
        for name in ("viewport", "description"):
            entries = [m.get("content") for m in meta if m.get("name") == name]
            expect(len(entries) == 1 and entries[0] and entries[0].strip(), path, f"invalid {name}")
        description = next((m.get("content", "").strip() for m in meta if m.get("name") == "description"), "")
        locale = LOCALES[lang]
        if path == locale["gallery"]:
            has_albums = any("data-archive-item" in attrs for attrs in page.elements("li"))
            key = "galleryDescription" if has_albums else "emptyGallery"
            expect(description == ARCHIVE_COPY[lang][key], path, "gallery description must match visible albums")
        elif path == locale["events"]:
            expect(description == ARCHIVE_COPY[lang]["eventsDescription"], path, "event archive description")
        elif path == locale["members"]:
            expect(description == ORGANIZATION_COPY[lang]["membersDescription"], path, "member directory description")
        expect(member_profile or description not in descriptions, path, "duplicated description")
        if not member_profile:
            descriptions.add(description)
        links = page.elements("link")
        canonical = [link.get("href") for link in links if link.get("rel") == "canonical"]
        expect(canonical == ([ORIGIN + path] if indexable else []), path, "invalid canonical")
        other = "en" if lang == "tr" else "tr"
        alternates = [(link.get("hreflang"), link.get("href")) for link in links if link.get("rel") == "alternate"]
        expected = [(lang, ORIGIN + path), (other, ORIGIN + alternate)] if alternate and indexable else []
        expect(Counter(alternates) == Counter(expected), path, "invalid localization metadata")
        og = [(m["property"], m.get("content")) for m in meta if m.get("property", "").startswith("og:")]
        cards = [m.get("content") for m in meta if m.get("name") == "twitter:card"]
        scripts = page.elements("script")
        executable = [THEME_SCRIPT] + ([HERO_SCRIPT] if path == LOCALES[lang]["home"] else [])
        if path == LOCALES[lang]["projects"] and listings[lang]:
            executable.append(PROJECT_SCRIPT)
        if path == LOCALES[lang]["members"] and member_filters:
            executable.append(MEMBER_SCRIPT)
        if path in archive_scripts:
            executable.append(archive_scripts[path])
        if path == NOT_FOUND:
            executable.append(FENIX_LAUNCH)
        expected_schema = {}
        if indexable:
            expected_og = {
                "og:type": "website", "og:site_name": SITE["name"], "og:locale": LOCALES[lang]["socialLocale"],
                "og:url": ORIGIN + path, "og:title": title, "og:description": description,
            }
            if social:
                expected_og.update({
                    "og:image": ORIGIN + social["path"], "og:image:type": "image/png",
                    "og:image:width": str(social["width"]), "og:image:height": str(social["height"]),
                    "og:image:alt": LOCALES[lang]["sharingImageAlt"],
                })
            if photo := social_photos.get(path):
                image = photo["display"]
                expected_og.update({"og:image": ORIGIN + image["src"], "og:image:type": "image/webp",
                                    "og:image:width": str(image["width"]), "og:image:height": str(image["height"]),
                                    "og:image:alt": photo["alt"][lang]})
            if alternate:
                expected_og["og:locale:alternate"] = LOCALES[other]["socialLocale"]
            expect(Counter(og) == Counter(expected_og.items()) and cards == ["summary_large_image" if social else "summary"],
                   path, "invalid social metadata")
            breadcrumb_section = next((section for section in ("projects", "teams", "events", "gallery")
                                       if path.startswith(locale[section]) and path != locale[section]), None)
            if path == "/":
                org_id = ORIGIN + "/#organization"
                email = next((channel["url"].removeprefix("mailto:") for channel in SITE["channels"]
                              if channel["id"] == "uhret-email" and channel["kind"] == "email"
                              and channel["contact"] == "community" and channel["publication"] == "approved"), None)
                expected_schema = {"@context": "https://schema.org", "@graph": [
                    {"@type": "Organization", "@id": org_id, "name": SITE["name"], "url": ORIGIN + "/",
                     **({"logo": ORIGIN + SITE["logo"]} if SITE.get("logo") else {}),
                     "description": INSTITUTION["tr"]["identity"].replace("{school}", SITE.get("school", "")),
                     **({"email": email} if email else {}),
                     "sameAs": [channel["url"] for channel in SITE["channels"] if channel.get("sameAs") is True
                                and channel["kind"] in {"github", "social"} and channel["publication"] in {"approved", "baseline"}]},
                    {"@type": "WebSite", "@id": ORIGIN + "/#website", "name": SITE["name"], "url": ORIGIN + "/",
                     "inLanguage": list(LOCALES), "publisher": {"@id": org_id}},
                ]}
            elif breadcrumb_section:
                labels = {"projects": locale["projectsLabel"], "teams": ORGANIZATION_COPY[lang]["teams"],
                          "events": ARCHIVE_COPY[lang]["events"], "gallery": ARCHIVE_COPY[lang]["gallery"]}
                parent = locale[breadcrumb_section]
                expect(page.breadcrumbs == [(locale["homeLabel"], locale["home"]),
                                            (labels[breadcrumb_section], parent), (heading, None)],
                       path, "visible breadcrumb names or destinations")
                crumbs = [(name, url or path) for name, url in page.breadcrumbs]
                expect(all(url in routes for _, url in crumbs), path, "breadcrumb target must be a canonical route")
                expected_schema = {"@context": "https://schema.org", "@type": "BreadcrumbList",
                                   "itemListElement": [{"@type": "ListItem", "position": index, "name": name,
                                                        "item": ORIGIN + url}
                                                       for index, (name, url) in enumerate(crumbs, 1)]}
                if breadcrumb_section == "events":
                    record = public_events[path.rstrip("/").split("/")[-1]]
                    if record.get("startOn") and record["status"] not in ("cancelled", "postponed"):
                        # The archive displays milestones in Istanbul, including next-day deadlines.
                        start = record["startOn"]
                        end = record.get("endOn", start)
                        for milestone in record.get("milestones", []):
                            if "at" not in milestone:
                                continue
                            instant = datetime.fromisoformat(milestone["at"].replace("Z", "+00:00"))
                            local = instant.astimezone(ZoneInfo(milestone["timeZone"]))
                            shown = instant.astimezone(ZoneInfo("Europe/Istanbul")).date().isoformat()
                            if milestone["kind"] == "start" and str(local.date()) == start:
                                start = shown
                            if (milestone["kind"] == "submission" and str(local.date()) == end
                                    and local.strftime("%H:%M") == record.get("endTime")):
                                end = shown
                        entry = {"@type": "Event", "name": heading, "url": ORIGIN + path,
                                 "description": record["summary"][lang], "startDate": start, "endDate": end}
                        venue = locations.get(record.get("locationId"), {}).get("label", record.get("location"))
                        if isinstance(venue, dict):
                            venue = venue[lang]
                        if venue:
                            entry["location"] = {"@type": "Place", "name": venue}
                        expected_schema = {"@context": expected_schema.pop("@context"), "@graph": [expected_schema, entry]}
        else:
            expect(not og and not cards, path, "non-indexable page has discoverability metadata")
        schemas = [text for attrs, text in zip(scripts, page.script_text) if attrs == STRUCTURED_DATA]
        expect([attrs for attrs in scripts if attrs != STRUCTURED_DATA] == executable,
               path, "unexpected executable script or script attributes")
        for bootstrap in (THEME_SCRIPT, PROJECT_SCRIPT):
            if bootstrap in scripts:
                stylesheet = ("link", {"rel": "stylesheet", "href": "/assets/css/site.css"})
                expect(stylesheet in page.tags and page.tags.index(("script", bootstrap)) < page.tags.index(stylesheet),
                       path, f"{bootstrap['src']} must precede the stylesheet")
        if HERO_SCRIPT in scripts and page.elements("footer"):
            expect(page.tags.index(("script", HERO_SCRIPT)) > next(
                index for index, (tag, _) in enumerate(page.tags) if tag == "footer"
            ), path, "async hero script must follow the page content")
        expect(all(not "".join(text).strip() for attrs, text in zip(scripts, page.script_text)
                   if attrs != STRUCTURED_DATA), path, "inline executable script content")
        expect(len(schemas) == bool(expected_schema), path, "unexpected or missing JSON-LD")
        if expected_schema and len(schemas) == 1:
            try:
                actual_schema = json.loads("".join(schemas[0]))
                expect(actual_schema == expected_schema, path, "JSON-LD differs from public site data")
            except json.JSONDecodeError as error:
                expect(False, path, f"invalid JSON-LD: {error}")

        document = root / path.lstrip("/")
        if path.endswith("/"):
            document /= "index.html"
        markup = document.read_text(encoding="utf-8")
        for channel in SITE["channels"]:
            eligible = (channel.get("footer") or channel.get("footerIcon")) and (include_pending or channel["publication"] in {"baseline", "approved"})
            expect((f'href="{channel["url"]}"' in markup.partition('<footer')[2]) == bool(eligible),
                   path, f"incorrect visibility for footer channel {channel['id']}")
        expect([item.get("value") for item in page.elements("input") if item.get("name") == "theme"]
               == ["system", "light", "dark"], path, "theme choices differ across routes")
        summary = SITE["footer"]["summary"]
        expect(bool(summary.get(lang) and summary[lang] in markup)
               == bool(summary.get(lang) and (include_pending or summary["publication"] == "approved")),
               path, "incorrect visibility for footer summary")
        copyright_notice = SITE["footer"]["copyright"]
        expect(bool(copyright_notice.get(lang) and copyright_notice[lang] in markup)
               == bool(copyright_notice.get(lang) and (include_pending or copyright_notice["publication"] == "approved")),
               path, "incorrect visibility for footer copyright")
        if path == LOCALES[lang]["home"]:
            intro = HOME[lang].get("intro", "").replace("{school}", SITE.get("school", ""))
            if intro:
                expect((intro in markup) == (include_pending or HOME["publication"] == "approved"),
                       path, "incorrect visibility for homepage introduction")
            for activity in HOME[lang].get("activities", []):
                expect((activity["summary"] in markup) == (include_pending or HOME["publication"] == "approved"),
                       path, "incorrect visibility for homepage activity")
        switches = [a for a in page.elements("a") if a.get("rel") == "alternate"]
        expect(len(switches) == int(bool(alternate)) and (
            not alternate or all(s.get("href") == alternate and s.get("lang") == other
                                 and s.get("hreflang") == other for s in switches)),
               path, "invalid visible alternate link")
        if alternate:
            expect(routes.get(alternate) == (other, path), path, "alternate is not reciprocal")
        anchors = [a.get("href") for a in page.elements("a")]
        expect(all(LOCALES[lang][item["route"]] in anchors for item in SITE["navigation"]["pages"]), path, "missing menu route")

        assets = set()
        if cover_url := cover_displays.get(path):
            expect(sum(image.get("src") == cover_url for image in page.elements("img")) == 1,
                   path, "one event cover display image required")
        for tag, attrs in page.tags:
            expect(not any(name.startswith("on") for name in attrs), path, "inline event handler")
            if tag == "img":
                expect(attrs.get("alt") is not None and all(
                    (attrs.get(key) or "").isdigit() and int(attrs[key]) > 0 for key in ("width", "height")
                ), path, "image requires alt and positive dimensions")
            if "srcset" in attrs:
                references = [candidate.split()[0] for candidate in attrs["srcset"].split(",") if candidate.strip()]
                for ref in references:
                    expect(ref not in display_images, path, "large photo in an image candidate")
                    resource = check_ref(ref, path)
                    expect(resource is not None, path, "image candidate must be a local asset")
                    if resource and attrs.get("loading") != "lazy":
                        assets.add(resource)
            for key in ("href", "src", "poster"):
                if attrs.get(key):
                    if tag == "a" and key == "href":
                        if not valid_anchor(attrs[key]):
                            expect(False, path, "anchor must link to a local path, HTTPS or an email address")
                            continue
                    resource = check_ref(attrs[key], path)
                    loaded = key != "href" or (tag == "link" and attrs.get("rel") in {"stylesheet", "preload", "icon"})
                    if loaded:
                        expect(attrs[key] not in display_images or
                               (tag == "img" and key == "src" and attrs[key] == cover_displays.get(path)),
                               path, "large photo loads on initial render")
                        expect(resource is not None, path, "page resource must be a local asset")
                        if resource and attrs.get("loading") != "lazy":
                            assets.add(resource)
            for key in ("aria-labelledby", "aria-describedby"):
                expect(all(ref in page.ids for ref in attrs.get(key, "").split()), path, f"invalid {key}")

        pending_styles = [asset for asset in assets if asset.suffix == ".css"]
        while pending_styles:
            stylesheet = pending_styles.pop()
            for reference in CSS_REFERENCE.findall(stylesheet.read_text(encoding="utf-8")):
                ref = next(value for value in reference if value)
                resource = check_ref(ref, "/" + stylesheet.relative_to(root).as_posix())
                expect(resource is not None or ref.startswith("#"), path, f"unmeasurable CSS resource {ref}")
                if resource and resource not in assets:
                    assets.add(resource)
                    if resource.suffix == ".css":
                        pending_styles.append(resource)

        expect(not {asset.relative_to(root).as_posix() for asset in assets} & FENIX_ON_DEMAND,
               path, "Fenix gameplay assets must load only on request")
        totals = Counter()
        for asset in assets | {document}:
            suffix = asset.suffix.lower()
            data = asset.read_bytes()
            kind = {".html": "HTML", ".css": "CSS", ".js": "JS", ".mjs": "JS"}.get(suffix)
            if kind is None:
                kind = "fonts" if suffix in FONT_TYPES else "media"
            totals[kind] += len(gzip.compress(data, compresslevel=6, mtime=0)) if suffix in TEXT_TYPES else len(data)
        code = sum(totals[key] for key in ("HTML", "CSS", "JS"))
        total = sum(totals.values())
        for label, size, limit in [
            ("HTML", totals["HTML"], 15), ("CSS", totals["CSS"], 12), ("JS", totals["JS"], 8),
            ("HTML+CSS+JS", code, 30), ("fonts", totals["fonts"], 30), ("media", totals["media"], 120),
            ("initial transfer", total, 180),
        ]:
            expect(size <= limit * 1024, path, f"{label}: {size} B exceeds {limit} KiB")
        print(f"{path} HTML {totals['HTML']} B, CSS {totals['CSS']} B, JS {totals['JS']} B,"
              f" fonts {totals['fonts']} B, media {totals['media']} B, total {total} B")

    if all((root / asset).is_file() for asset in FENIX_ON_DEMAND):
        game_bytes = sum(
            len(gzip.compress((root / asset).read_bytes(), compresslevel=6, mtime=0))
            if Path(asset).suffix in TEXT_TYPES else (root / asset).stat().st_size
            for asset in FENIX_ON_DEMAND
        )
        expect(game_bytes <= 10 * 1024, NOT_FOUND, f"Fenix on-demand payload: {game_bytes} B exceeds 10 KiB")
        print(f"Fenix on-demand payload: {game_bytes} B")

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Validated {len(pages)} HTML routes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?", default=Path("_site"))
    parser.add_argument("--fixture", action="store_true")
    parser.add_argument("--review", action="store_true")
    parser.add_argument("--synthetic", action="store_true")
    parser.add_argument("--archive-fixture", type=Path)
    parser.add_argument("--first-release", action="store_true")
    parser.add_argument("--private-roster", type=Path)
    args = parser.parse_args()
    if args.private_roster and (not args.review or args.fixture or args.synthetic):
        parser.error("--private-roster requires separate --review output")
    if args.archive_fixture and (not args.review or args.synthetic or args.fixture or args.private_roster):
        parser.error("--archive-fixture requires separate --review output")
    if args.first_release:
        if args.review or args.fixture or args.synthetic:
            parser.error("--first-release requires production output")
        check_first_release()
    check_site(args.output.resolve(), args.fixture, args.review or args.fixture or args.synthetic, args.synthetic, args.private_roster, args.archive_fixture)
