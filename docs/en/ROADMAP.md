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

**W0–W3 · Local candidate.** The bilingual event directory, event pages, gallery, albums and populated category pages are statically generated. Event, project, team and album links come from shared records. NASA Space Apps Challenge 2026 in Bursa is the first real event. Approved photographs can be added through the same content workflow. [Content workflow](../content.md#event-archive-and-gallery)

**W4 + W5 · Content and publication.** Review actual records, photo rights and translations. Deploy to Pages and verify the live site once publication is authorized.

## v2.3.0

- An expanded community history and historical records.

## Exploration · UHRET Academy or UHRET Arena

Competitive programming sites and Ulusiber CTF Arena could inform a future learning platform. Possibilities include accounts and private progress dashboards, programming and algorithm problems, Linux, Git, web, robotics and electronics exercises, and isolated, authorized educational CTF challenges. Server-validated XP and learning ranks, optional leaderboards, badges and community rewards are also worth exploring.

Learning ranks stay separate from organizational roles, membership eligibility, captaincy and administrative privileges. The existing website remains static. A future platform could use its own backend and data store. Planning would cover student privacy, authentication and authorization, server-side scoring, duplicate-award and abuse prevention, challenge isolation, operating costs and maintenance. The name and implementation remain exploratory.
