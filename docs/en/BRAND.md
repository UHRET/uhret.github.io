# Brand assets and license scope

[Türkçe](../../BRAND.md)

## Software license

[GNU GPL version 3](../../LICENSE), as **GPL-3.0-only**, covers original implementation code with confirmed rights. This includes Eleventy configuration, implementation portions of Nunjucks templates, CSS, JavaScript, build and test code, and the Fenix Snake implementation. A third-party icon path or brand drawing embedded in a file retains its separate rights. The `package.json` license field describes the software. Verify rights to earlier contributions before redistribution.

## Asset inventory

| Asset | File and use | Rights status |
|---|---|---|
| UHRET emblem | `src/assets/brand/uhret.webp` in the header, footer and favicon. `uhret-social.png` is the social card containing the emblem. | Created within the community. The rightsholders authorized the emblem and social card for display on the UHRET website and distribution through UHRET’s public Git repository. |
| Fenix | `src/assets/brand/fenix.webp` on the homepage and 404, plus the game derivative `fenix-game.webp`. | The original drawing was created within the community. The rightsholders authorized the mascot and game derivative for display on the UHRET website and distribution through UHRET’s public Git repository. |
| Bricolage Grotesque | `src/assets/fonts/bricolage-650.woff2`, a locally served webfont. | SIL OFL 1.1. The existing subset was reproduced byte for byte. [Reproduction recipe](../../BRAND.md#yazı-tipi-alt-kümesini-yeniden-üretme) · [Bundled OFL notice](../../src/assets/fonts/OFL-Bricolage.txt) |
| GitHub mark | The Octicons `mark-github-16` path in `src/_includes/social-icon.njk`, linking to GitHub in the footer. | The icon code ships with its MIT notice. GitHub brand terms also apply. [Octicons](https://github.com/primer/octicons/blob/ea8e6bb79894cc7e85564ee9b53d86b418738d04/icons/mark-github-16.svg) · [MIT](../../src/assets/brand/LICENSE-Octicons.txt) · [GitHub logo](https://github.com/logos) |
| Social icons | The shared footer embeds the `instagram`, `linkedin`, `tiktok` and `twitter-x` SVG paths from Bootstrap Icons 1.13.1. | The MIT notice covers the icon artwork. Trademark rights apply separately. The five footer marks identify the corresponding accounts without implying platform endorsement. [Source](https://github.com/twbs/icons/tree/v1.13.1/icons) · [MIT](../../src/assets/brand/LICENSE-Bootstrap-Icons.txt) |
| Project images | Thumbnails and detail images for five projects. | See the [sources and terms below](#project-images). |
| School photograph | Future About page image. | Document permission from the photographer and school and any other applicable consent. The photo falls outside the software license. [Photo workflow](MAINTENANCE.md#school-photograph) |
| Other materials | Editorial copy, external datasets, assets from external repositories and other third-party materials. | Each remains subject to its own permissions and license. Editorial content has no general reuse grant. |

## Permission and representation

This document grants no permission to reproduce, modify or redistribute UHRET or Fenix artwork. Confirm scope with the relevant authorized rightsholders for the public site, the Git repository, derivatives and use in another project. Avoid uses that imply you speak on behalf of UHRET or that you have an official affiliation or endorsement.

For additional permission, use a confirmed contact path from the [UHRET GitHub organization](https://github.com/UHRET) to reach an authorized representative. State the asset, intended use, distribution and planned modifications. The appointment of a dedicated inbox and authority to grant permission are covered by [publication approvals](../publication.md).

## Project images

The 320, 640 and 1024 pixel WebP variants are in `src/assets/projects/`. Source archive images provide context for the projects. The site's GPL-3.0-only software license does not grant a new license for these files.

| File prefix | Source and terms |
|---|---|
| `ares-jezero-` | Fergason et al., USGS Astrogeology, cropped from the MRO Context Camera Jezero mosaic. USGS marks the source CC0 1.0. [Source](https://www.usgs.gov/data/mars-2020-terrain-relative-navigation-context-camera-orthorectified-image-mosaic) |
| `blindspot-` | QK norm dashboard and experiment conditions. The original dashboard is Apache-2.0 and the NASA SAME/SAME-R data is CC0-1.0. The frame contains no third-party figures or 3D models. [Dashboard](https://github.com/eeea2222/QK-norm-UHRET/blob/42687192c02c9e8e6e1c8d0a18df40dcc1aec7ec/dashboard/index.html) · [Apache-2.0](../../src/assets/legal/BlindSpot-Apache-2.0.txt) · [Model C notice](../../src/assets/legal/BlindSpot-Model-C-NOTICE.txt) |
| `caly-apollo-` | Apollo 17 archive photograph used as a source in the game, credited to NASA/Harrison Schmitt. [Photograph](https://science.nasa.gov/resource/apollo-17-gene-cernan-in-lunar-roving-vehicle/) · [NASA media terms](https://www.nasa.gov/nasa-brand-center/images-and-media/) |
| `earthsona-` | EarthSona 0.1.1 release candidate, Asteronix. The Night Lights, Ocean Currents, GEDI and ISS Lightning visualizations are from NASA's Scientific Visualization Studio. [Full credits](https://github.com/grassified/EarthSona/blob/f2b2a98ef39dcff86a256d19261f629317225225/docs/DATASETS.md) · [SVS redistribution terms](https://svs.gsfc.nasa.gov/help/) |
| `solar-iss-` | NASA/Johnson Space Center, Kjell Lindgren using ARED, cropped from the ISS044-E-24392 archive photograph. [Photograph](https://images.nasa.gov/details/iss044e024392) · [NASA media terms](https://www.nasa.gov/nasa-brand-center/images-and-media/) |
