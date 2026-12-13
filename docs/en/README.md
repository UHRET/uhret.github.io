# UHRET Website 2.0

[Türkçe](../../README.md)

UHRET Website 2.0 is the website of the student-led UHRET community. It uses Turkish by default, with English pages under `/en/` generated from shared records. The site includes a project catalog, member and team directories, an event archive and a gallery. Theme controls and Fenix Snake on the 404 page are also available. [Publication requirements](../publication.md) apply to institutional statements, contact channels and project images.

[Live site](https://oztimurlarmtaluhret.tech/) · [English site](https://oztimurlarmtaluhret.tech/en/)

Eleventy is a static site generator. It combines Nunjucks templates with JSON records in `content/` and `src/_data/` to generate HTML files for GitHub Pages. The project catalog has team, category and maturity filters. Navigation and catalog content remain available with JavaScript disabled. [Architecture and budgets](../adr/001-static-site.md#english) · [Design](../../DESIGN.md#english) · [Routes and scope](../../PRODUCT.md#english)

## Local development

Install Git, Python 3 and the Node.js/npm versions in [`.nvmrc`](../../.nvmrc) and [`package.json`](../../package.json). Full checks require the `python3` command. On Windows, you can use WSL to run them. If you use nvm, run `nvm install` and `nvm use` from the repository root.

```sh
git clone https://github.com/UHRET/uhret.github.io.git uhret-website
cd uhret-website
npm ci --ignore-scripts
npm run dev
```

The development server serves `_preview/` at `http://127.0.0.1:8080/`. Press Ctrl+C to stop it. Build and check the production output in a separate terminal.

```sh
npm run build
npm run check
python3 -m http.server 4173 --bind 127.0.0.1 --directory _site
```

The production preview is at `http://127.0.0.1:4173/`. See the [maintenance guide](MAINTENANCE.md) for local review of pending content and release steps.

## Contributing and reuse

[Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

Original website source code with confirmed rights is covered by [GPL-3.0-only](../../LICENSE). Visual identity, content and third-party assets have separate rights. [License scope and asset inventory](BRAND.md)
