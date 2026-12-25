# Roadmap

[Türkçe](../../ROADMAP.md)

## Completed development

Website 2.0 includes Eleventy-based Turkish and English pages, a shared project and event catalog, publication-gated statistics and contact channels, theme controls and a 404 page featuring Fenix. [Changelog](CHANGELOG.md)

## First release

The publication scope, build checks and live verification steps for the first release are documented. [Publication scope](../publication.md) · [Pages migration](../pages-release.md)

## v2.0.4

- Advisor feedback and membership eligibility for ATP and AMP students.
- Minor editorial and functional fixes, maintenance and security checks.
- The new school photograph will be considered once supplied.

## v2.1.0

v2.1.0 completes the bilingual member and team directories, individual profiles, roles and contribution links.

### W0 + W1

Eleventy has the [public member records, roles and relationships](../content.md#members-teams-and-relationships) needed by the page phase. The roster starts empty. The five teams, project catalog and event records carry forward.

### V21-W2 + W3

| Destination | Turkish | English |
|---|---|---|
| Community directory | `/ekip/` | `/en/team/` |
| Optional profile | `/ekip/<slug>/` | `/en/team/<slug>/` |
| Team directory | `/takimlar/` | `/en/teams/` |
| Team detail | `/takimlar/<id>/` | `/en/teams/<id>/` |

Build shared Nunjucks member summaries and cards, leadership and advisor sections, team summaries and rosters. Add contributor lists to projects and related project and event lists to teams. Use role array order and the relationships in `catalog.organization`. Link events to an existing destination or show the name as text until event detail routes exist.

Use local portraits and logos with dimensions. Keep cards readable when an image is absent. Copy approved assets through the existing static asset checks. Preserve the navy, cream and orange tokens, both themes, typography, Fenix and the portfolio layout. Add language alternates and navigation once both destinations exist. Check publication and profile eligibility, keyboard navigation and mobile budgets.

## v2.2.0

Bilingual event archive, NASA Space Apps Challenge 2026 in Bursa, and gallery infrastructure. The gallery remains empty until photographs with the required permissions are available. [Content workflow](../content.md#event-archive-and-gallery)

## v2.2.1 · Released

SEO and institutional digital identity release. Updates metadata to reflect published content and improves verified institutional structured data. [Changelog](CHANGELOG.md)

## v2.2.2 · Event calendar and organization · Released

Six prospective events, updated governance and roles, permanent operational departments and membership lifecycle support.

## v2.2.3 · Members directory and repository maintenance

Organizational layout, standard department member cards, confirmed department assignments, one new member, event state corrections and bilingual repository maintenance guidance.

## v2.2.5 · Participation and gallery

GDG DevFest Bursa attendance and the first gallery album, Cosmo Hacks event teams, updated event calendar and faculty advisor.

## v2.2.6 · CYBERPEAK’26

CYBERPEAK’26 joined the completed event archive. The event page links to 11 student profiles and a 12-photo album. The homepage now counts three completed event participations.

## Subsequent content update

Photographs, profile media and event albums with verified publication eligibility.

## v2.3.0 · Planned

UHRET community history and verified historical records.

## UHRET Platform · P0 plan

Independent architecture feasibility and a development project that runs in parallel with the website. [Platform handoff](../platform-handoff.md#english)
