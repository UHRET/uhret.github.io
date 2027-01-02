# Maintenance guide

[Türkçe](../../MAINTENANCE.md)

## Maintaining institutional records

Faculty advisors provide educational and institutional guidance. Mentors provide technical, academic or professional support based on experience. Add faculty advisors with explicit public publication approval to `content/advisors.json` using `id`, `name` and `publication: "approved"`. These records are outside the student count, board and profile inventory.

When a public membership record is withdrawn, remove related person, profile and contribution records from the current source. Keep verified historical attendance totals. Public rosters may name fewer people than the documented attendance. Maintain the institutional contact address in the `uhret-email` channel in `src/_data/site.json`.

## Setup and local review

Use the [README](README.md#local-development) Node.js and npm pins, Python 3 and `npm ci --ignore-scripts`. Run `git status --short --branch` before edits. To review pending content, run these from the repository root.

```sh
npm run build:review
python3 scripts/check.py _review --review
python3 -m http.server 4174 --bind 127.0.0.1 --directory _review
```

Open `http://127.0.0.1:4174/` locally. Keep review output local and away from tunnels or proxies. Indexing directives provide no access control. Eleventy’s development server can listen on network interfaces, so keep pending content off that server. Python’s standard server returns HTTP 404 for missing paths. To test the Fenix page in the same response, use a local server that serves `_site/404.html` with status 404 on missing paths.

Run `npm run build:private -- /absolute/path/roster.json` to review a roster stored outside the repository. This creates a separate review directory beside the input. Validate it with `python3 scripts/check.py <output-path> --review --private-roster /absolute/path/roster.json` and serve it on loopback only. Use `npm run build` for the separate public candidate.

## Update content

The [content schema](../content.md) explains fields and records. Edit Turkish and English together.

| Task | Source to edit |
|---|---|
| Add or update a project | `content/projects/<slug>.json`. Start a new record as `pending`. Verify the slug, original source, team, and title, summary and sections in both languages. |
| Teams and events | Keep the shared team name in `content/teams.json`. Update dates, location, source, status and approval in `content/events/<id>.json`. Link a project to the event ID. |
| Membership and statistics | About and Contact share membership copy from `src/_data/institution.json`. Active member, project, team and documented activity counts derive from the published catalogue. |
| Maturity and development | Update `maturity` and `development` using evidence from the original project. `status` controls catalog counts and `publication` records website approval. Leave unsupported stages or versions unspecified. |
| Channels and navigation | Use `src/_data/site.json` for each channel’s URL, two labels, placement and approval. Confirm the responsible person and permitted public use. Keep applications, test messages and access details outside Git. |
| Other bilingual text | Shared labels live in `src/_data/site.json`, home copy in `src/_data/home.json` and institutional copy in `src/_data/institution.json`. Pass pending institutional fields through publication review. |

Use the [member content contract](../content.md#members-teams-and-relationships) for member records, roles and profile eligibility. Run `npm run dev` for local preview and `npm run build` and `npm run check` to verify public output and records.

Run `npm run build:synthetic` and `python3 scripts/check.py _synthetic --synthetic` to check the isolated synthetic pages. Preview them on your own computer with `python3 -m http.server 4175 --bind 127.0.0.1 --directory _synthetic`. Use the synthetic output for local testing and `_site/` for public deployment.

## Media

Use the [existing project media schema](../content.md#bir-proje-ekle). Record source and rightsholder, cropping and derivatives, credit, website use and public Git redistribution separately. Keep permission evidence and originals outside Git. Check dimensions, alternative text and credit on approved copies.

Directory descriptions live in `src/_data/archiveCopy.json` for events and galleries and `src/_data/organizationCopy.json` for members. The gallery chooses its description from the publication-filtered album list and uses the localized empty message when there are no albums. Organization `sameAs` requires an eligible public channel with confirmed institutional identity and explicit `sameAs: true`. Ordinary contact links follow their own publication state. Team and event detail breadcrumbs share a page-model trail between visible navigation and JSON-LD. Run `npm run check` for production and `python3 scripts/check.py _review --review` for the review build.

### Gallery images

Keep originals and permission evidence outside Git. Confirm website display and public Git redistribution. For identifiable students, confirm the applicable school, guardian and personal-content permissions. Keep a publishable credit and, where available, a public source.

Generate each WebP directly from the original. Use a 320 px and 640 px long edge for thumbnails and up to 1920 px for the large display copy. Keep at least one smaller variant and omit duplicate dimensions. Use ImageMagick to orient before stripping metadata, then record the actual dimensions. [Example commands](../../MAINTENANCE.md#galeri-görselleri)

Limit a thumbnail to 64 KiB and a display copy to 400 KiB. Only CYBERPEAK’26 display files 01, 11, 13 and 14 and MTKB Bursa display files 02, 14 and 17 may exceed this limit when both their path and SHA-256 match. All other checks still apply. Retain approved full-size files byte-for-byte when within these limits. Review any new derivative. Check the album’s cover crop and the uncropped photo grid. Place approved derivatives in `src/assets/gallery/<album-id>/`. The build accepts still WebP files with no supplemental metadata except the verified sRGB ICC profile for full-size gallery images. [Album record](../content.md#event-archive-and-gallery)

For a synthetic preview, install ImageMagick and run `npm run build:archive-review -- /absolute/path/to/new-directory`. Check it with `python3 scripts/check.py <new-directory>/site --review --archive-fixture <new-directory>/fixture`. Serve it on loopback only.

Standalone event covers retain the 1600 px and 320 KiB limits and the single-image metadata-free rule. For transparent logos, keep alpha and use `-define webp:lossless=true` for still lossless WebP. For an album-linked event detail, the largest thumbnail is the cover and counts toward the existing initial transfer budget. Refer to an approved album cover by ID to reuse its files. [Event cover records](../content.md#event-covers-venues-and-challenge-links)

### School photograph

For a school photograph, get permission for the specific image from the photographer and an authorized school representative. Keep faces, license plates and other identifiers out of the frame. Store the original offline. Apply the image orientation and export WebP variants without EXIF, including GPS, XMP or IPTC. Verify the result with a metadata inspector.

In a future approved change, add a conditional image to the About template (`src/about.njk`). Follow the project media record’s model for `src`, intrinsic dimensions, `variants`, `credit`, `source` and `alt.tr`/`alt.en`. Choose widths for the actual layout and use the [project media template](../../src/_includes/project-media.njk) as a reference for `srcset` and `sizes`. That change also needs an About-specific data record, copy gate and output check. Keep the school image independent of project records. Add only approved variants to the [local asset copy flow](../../eleventy.config.cjs). Verify bilingual alternative text, visible photographer credit, dimensions, lazy loading if below the fold, source selection on narrow and wide screens and transfer budgets. [Photo rights](BRAND.md#asset-inventory)

## Quality and updates

- Run `npm run build`, `npm run check` and the review check above when applicable. Check Turkish and English routes, navigation without JavaScript, keyboard focus, 200% zoom, narrow-screen overflow, light/dark/system themes and reduced motion. Record human screen reader tests separately from automated checks. [Human checks](../publication.md#english)
- Run `npm ls --all`, `npm audit` and `npm audit --omit=dev`. Match affected versions and consuming packages to upstream advisories. Check [official announcements](https://nodejs.org/en/blog/vulnerability) and the LTS line for Node security updates. Update `.nvmrc`, `package.json` and `package-lock.json` together when changing the pins. Repeat clean installation, both builds and regressions.
- Meet the [architecture budgets](../adr/001-static-site.md#performans-bütçesi). For changes to templates, CSS, fonts or media, record cold Lighthouse results for affected routes. Review output and shareable source independently for personal information, secrets and permissions.

## Orbit and seasonal settings

Use SVG paths in `src/_includes/hero-orbits.njk` for technologies verified in published projects. Update sources and licensing in `BRAND.md` and `src/assets/brand/LICENSE-Orbit.txt`. Keep assets local.

In `src/assets/js/theme.js`, set `start` and exclusive `end` to Istanbul midnight. Keep the end in the past to disable snow. Test both boundaries, keyboard control, reduced motion, 320 px and blocked storage. Snow updates on open pages. The event calendar requires a rebuild.

## Pull requests and review

All production changes enter `main` through pull requests. [Protect main](https://github.com/UHRET/uhret.github.io/rules/28883232) enforces pull requests, the required `validate` check, an up-to-date branch, resolved conversations, deletion protection and force-push protection with no bypass actors. [Require independent review](https://github.com/UHRET/uhret.github.io/rules/29714891) governs independent approval, approval of the latest reviewable push, dismissal of stale approvals and extra approval for unattributed changes. Neither ruleset requires CODEOWNERS approval.

Independent review is the default. A maintainer reviews contributions from other members. Authorized [Website Maintainers](https://github.com/orgs/UHRET/teams/website-maintainers) may exercise the review-only bypass on their own accepted pull requests. GitHub associates the bypass with the acting account. Limiting routine use to the maintainer’s own pull requests is UHRET policy. GitHub may still show `REVIEW_REQUIRED` or `BLOCKED` to those accounts. Record bypass use in the PR. The pull request, CI, branch protections and explicit merge authorization still apply. The active GitHub rulesets are authoritative.

## Release, rollback and handover

For routine updates, summarize the scope and checks in the PR. Informal permission from the rightsholder is sufficient when its scope is clear. Resolve [publication approvals](../publication.md) with the authorized parties. The [Pages guide](../pages-release.md) covers a clean candidate, `npm run check -- --first-release`, deployment SHA, live checks and rollback. Update both changelogs with the release scope. Link the deployment SHA and checks from the GitHub release. Record authorization for tagging, releasing and deploying.

Hand over repository access roles, both language editors, adviser and publishing contacts, the preserved prior production SHA, test results, pending permissions and the security reporting owner. Show private records in the approved storage location. Keep keys and passwords out of handover notes. The incoming maintainer should rehearse clean installation, local verification and rollback in a safe environment.
