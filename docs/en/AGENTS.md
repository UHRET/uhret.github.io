# UHRET repository instructions

[Türkçe](../../AGENTS.md)

- Eleventy and Nunjucks generate static pages. Shared records live in `content/`, site and locale data in `src/_data/`, and templates in `src/`. [Architecture](../adr/001-static-site.md) · [Content schema](../content.md) · [Design](../../DESIGN.md)
- Keep navigation and content usable without JavaScript. Load scripts where the feature needs them. Maintain Turkish and English parity for copy, routes and accessible labels. During feature freeze, limit changes to approved fixes, security and release preparation.
- Run `npm ci --ignore-scripts`, `npm run build` and `npm run check`. For pending content, run `npm run build:review` and `python3 scripts/check.py _review --review`. Keep generated directories out of Git.
- Stay within 30 KiB for compressed initial HTML+CSS+JS, 8 KiB for initial JS, 30 KiB for fonts, 120 KiB for first-viewport media, 180 KiB for initial transfer and 10 KiB for optional Fenix Snake. Cold Lighthouse ≥90, LCP ≤2.5 s and CLS ≤0.10. [Measurement method](../adr/001-static-site.md#performans-bütçesi)
- Follow [publication](../publication.md) and [media](MAINTENANCE.md#media) gates. Keep student data, private documents, approvals, protected review output and credentials out of Git and public artifacts. New tracking or storage needs scope and approval.
- Use `grassified <199361834+grassified@users.noreply.github.com>` as author and committer on the site owner’s local commits. Verify both after the commit. Keep global Git settings, account identity and history intact.
- Deployment, pushes, merges, tags, releases, Pages and DNS changes need explicit authorization. Keep credentials out of output, examples and commits. [Maintenance](MAINTENANCE.md) · [First release and rollback](../pages-release.md)
