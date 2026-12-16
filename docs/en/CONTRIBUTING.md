# Contributing

[Türkçe](../../CONTRIBUTING.md)

We welcome code, translation, accessibility and documentation contributions. A bug report should include the page URL, language, browser and expected behavior. For security findings, follow the [security policy](SECURITY.md).

## Your first change

1. On GitHub, select **Fork** to create your own copy. Clone its **Code → HTTPS** URL. If you have write access to the shared repository, you can follow the same steps in your local copy. [Setup](README.md#local-development)
2. Start a branch from an up-to-date `main`. Use a short, descriptive name such as `content/update-project-summary` for content or `fix/mobile-menu` for a fix.
3. For a small content change, edit both `tr.summary` and `en.summary` in `content/projects/earthsona.json`. Check both languages, a narrow viewport and keyboard navigation. [Content fields](../content.md#english)
4. Build, run the checks and review the diff.

```sh
git switch -c content/update-project-summary
npm ci --ignore-scripts
npm run build
npm run check
git diff
```

5. Stage only your changes. For this example, run `git add content/projects/earthsona.json`, `git commit -m "Update EarthSona summaries"` and `git push -u origin content/update-project-summary`. Use your own contributor identity.
6. Open a pull request against `main` in the UHRET repository. Explain the change, its effect on both languages and the checks you ran. Link a related issue if there is one. CI is the build and test automation that runs on GitHub. Follow its results and maintainer feedback. See the [maintenance guide](MAINTENANCE.md) for repository rules and releases.

Independent review is the default. A maintainer reviews contributions from other members. The [maintenance guide](MAINTENANCE.md#pull-requests-and-review) explains the exception authorized maintainers can use on their own pull requests and the checks required for every PR.

Confirm that you can distribute original code under [GPL-3.0-only](BRAND.md#software-license). Record sources and terms for external material. Keep permission records, student information, credentials and generated output out of public Git history. [Code of conduct](CODE_OF_CONDUCT.md)
