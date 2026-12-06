function projectBreadcrumbs(locale, title, url) {
  return [
    { name: locale.homeLabel, url: locale.home },
    { name: locale.projectsLabel, url: locale.projects },
    { name: title, url }
  ];
}

function structuredData(site, lang, title, url, project) {
  const context = { "@context": "https://schema.org" };
  const canonical = site.origin + url;
  if (project) {
    return {
      ...context,
      "@type": "BreadcrumbList",
      itemListElement: projectBreadcrumbs(site.locales[lang], title, url).map((crumb, index) => ({
        "@type": "ListItem", position: index + 1, name: crumb.name, item: site.origin + crumb.url
      }))
    };
  }
  if (url !== site.locales.tr.home) return null;

  const organization = site.origin + "/#organization";
  return {
    ...context,
    "@graph": [
      {
        "@type": "Organization", "@id": organization, name: site.name, url: canonical,
        ...(site.logo ? { logo: site.origin + site.logo } : {}), sameAs: site.channels.filter(channel => ["github", "social"].includes(channel.kind)
          && channel.publication !== "pending").map(channel => channel.url)
      },
      {
        "@type": "WebSite", "@id": site.origin + "/#website", name: site.name, url: canonical,
        inLanguage: Object.keys(site.locales), publisher: { "@id": organization }
      }
    ]
  };
}

function jsonForHtml(value) {
  // A content string must never terminate the HTML script element.
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

module.exports = { projectBreadcrumbs, structuredData, jsonForHtml };
