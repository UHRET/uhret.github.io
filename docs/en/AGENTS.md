# UHRET repository instructions

[Türkçe](../../AGENTS.md)

- Eleventy and Nunjucks generate static pages. Shared records live in `content/`, site and locale data in `src/_data/`, and templates in `src/`. [Architecture](../adr/001-static-site.md#english) · [Content schema](../content.md#english) · [Design](../../DESIGN.md#english)
- Keep navigation and content usable without JavaScript. Reuse existing templates, data structures and components. Load scripts only where needed and avoid unnecessary dependencies. Update Turkish and English copy, counterpart links and accessible labels together. Check keyboard focus, a 320 px viewport and reduced motion.
- Run `npm ci --ignore-scripts`, `npm run build` and `npm run check`. For pending content, run `npm run build:review` and `python3 scripts/check.py _review --review`. Keep generated directories out of Git.
- Stay within 30 KiB for compressed initial HTML+CSS+JS, 8 KiB for initial JS, 30 KiB for fonts, 120 KiB for first-viewport media, 180 KiB for initial transfer and 10 KiB for optional Fenix Snake. Cold Lighthouse ≥90, LCP ≤2.5 s and CLS ≤0.10. [Measurement method](../adr/001-static-site.md#performans-bütçesi)
- Follow [publication](../publication.md) and [media](MAINTENANCE.md#media) gates. Keep student data, private documents, approvals, protected review output and credentials out of Git and public artifacts. New tracking or storage needs scope and approval.
- Use the authorized contributor’s own identity for commits and remote operations. Verify the author, committer and authenticated remote account. Keep global Git settings intact and obtain authorization before rewriting shared history. Never impersonate another contributor.
- Authorized maintainers may approve routine updates and releases. Deployment, pushes, merges, tags, releases, Pages and DNS changes need explicit authorization. Keep credentials out of output, examples and commits. [Maintenance](MAINTENANCE.md) · [First release and rollback](../pages-release.md)
- Read the [Platform handoff](../platform-handoff.md#english) before working on Platform development, membership systems, training, XP, leaderboards or Arena.
