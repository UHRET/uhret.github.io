# UHRET Website 2.0

[Türkçe](../../README.md)

UHRET Website 2.0 is the website of the student-led UHRET community. It uses Turkish by default, with English pages under `/en/` generated from shared records. The source tree includes five project records, theme controls, UHRET brand assets and Fenix Snake. [Publication requirements](../publication.md) apply to institutional statements, contact channels and project images.

Eleventy 3 and Nunjucks generate static HTML from JSON in `content/` and `src/_data/`. CSS, fonts and images are served locally. Small client-side scripts add theme controls and the 404 game. Navigation and the catalog work with JavaScript disabled. GitHub Pages is the production target. [Architecture and budgets](../adr/001-static-site.md) · [Design](../../DESIGN.md) · [Routes and scope](../../PRODUCT.md)

## Local development

Use Python 3 and the Node.js and npm versions in [`.nvmrc`](../../.nvmrc) and [`package.json`](../../package.json). If you use nvm, run `nvm install` and `nvm use` from the repository root.

```sh
npm ci --ignore-scripts
npm run dev
```

The development server serves `_preview/` at `http://127.0.0.1:8080/`. Build and check the production output in a separate terminal.

```sh
npm run build
npm run check
python3 -m http.server 4173 --bind 127.0.0.1 --directory _site
```

The production preview is at `http://127.0.0.1:4173/`. See the [maintenance guide](MAINTENANCE.md) for local review of pending content and release steps.

## Contributing and reuse

[Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

Original website source code with confirmed rights is covered by [GPL-3.0-only](../../LICENSE). Visual identity, content and third-party assets have separate rights. [License scope and asset inventory](BRAND.md)
