function detailBreadcrumbs(locale, label, directory, title, url) {
  return [
    { name: locale.homeLabel, url: locale.home },
    { name: label, url: directory },
    { name: title, url }
  ];
}

function projectBreadcrumbs(locale, title, url) {
  return detailBreadcrumbs(locale, locale.projectsLabel, locale.projects, title, url);
}

function structuredData(site, url, crumbs, description, page) {
  const context = { "@context": "https://schema.org" };
  const canonical = site.origin + url;
  if (crumbs) {
    const trail = {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem", position: index + 1, name: crumb.name, item: site.origin + crumb.url
      }))
    };
    if (page?.kind !== "event" || !page.startOn || ["cancelled", "postponed"].includes(page.status)) {
      return { ...context, ...trail };
    }
    const event = {
      "@type": "Event", name: page.name, description, url: canonical,
      startDate: page.startOn, endDate: page.endOn ?? page.startOn
    };
    if (page.venueLink.label) event.location = { "@type": "Place", name: page.venueLink.label };
    return { ...context, "@graph": [trail, event] };
  }
  if (url !== site.locales.tr.home) return null;

  const organization = site.origin + "/#organization";
  const email = site.channels.find(channel => channel.id === "uhret-email" && channel.kind === "email"
    && channel.contact === "community" && channel.publication === "approved");
  return {
    ...context,
    "@graph": [
      {
        "@type": "Organization", "@id": organization, name: site.name, url: canonical,
        logo: site.origin + site.logo, description,
        ...(email ? { email: email.url.slice("mailto:".length) } : {}),
        sameAs: site.channels.filter(channel => channel.sameAs === true
          && ["github", "social"].includes(channel.kind)
          && ["approved", "baseline"].includes(channel.publication)).map(channel => channel.url)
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

module.exports = { detailBreadcrumbs, projectBreadcrumbs, structuredData, jsonForHtml };
