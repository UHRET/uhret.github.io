const { detailBreadcrumbs } = require("./seo.cjs");
const { eventCover } = require("./archive-content.cjs");
const { eventLocation } = require("./locations.cjs");
const isoCompare = (a, b) => a < b ? -1 : Number(a > b);
const chronological = (direction = 1) => (a, b) => Number(!a.startOn) - Number(!b.startOn)
  || direction * isoCompare(a.startOn, b.startOn)
  || isoCompare(a.id, b.id);
const eventName = (event, lang) => event.title?.[lang] ?? event.name;
const eventUrl = (event, locale) => locale.events + event.slug + "/";
const categoryUrl = (category, locale) => locale.gallery + locale.galleryCategory + "/" + category.slug + "/";
function eventDisplayDates(event) {
  return {
    startOn: event.milestones?.find(item => item.kind === "start" && item.officialDate === event.startOn)?.startOn ?? event.startOn,
    endOn: event.milestones?.find(item => item.kind === "submission" && item.officialDate === event.endOn
      && item.officialTime === event.endTime)?.startOn ?? event.endOn
  };
}

function filters(items, groups, labels) {
  return Object.entries(groups).flatMap(([key, choices]) => {
    const values = new Set(items.flatMap(item => item[key]));
    const options = Object.entries(choices).filter(([id]) => values.has(id));
    return options.length > 1 ? [{ key, label: labels[key], options }] : [];
  });
}

function calendarPath(event, locale) {
  if (event.publication !== "approved" || event.synthetic || !event.startOn ||
      !["upcoming", "ongoing"].includes(event.temporal) || event.participation === "not-participating") return;
  return eventUrl(event, locale) + "event.ics";
}

function archivePages(catalog, locales, copy, organizationPages) {
  const { definitions, albums } = catalog.archive;
  return Object.fromEntries(Object.entries(locales).map(([lang, locale]) => {
    const other = locales[lang === "tr" ? "en" : "tr"];
    const labels = copy[lang];
    const organization = organizationPages[lang];
    const eventById = catalog.events;
    const albumByEvent = Object.groupBy(albums.filter(album => album.eventId), album => album.eventId);
    const projectLinks = new Map(catalog.lists.tr.concat(catalog.lists[lang]).map(entry => [entry.slug, entry]));
    const archiveEvent = event => ({
      ...event, status: event.temporal,
      displayRoles: event.roles.filter(role => role !== "participant" || !["participating", "participated"].includes(event.participation)),
      ...eventDisplayDates(event), details: event.description?.[lang], name: eventName(event, lang), url: eventUrl(event, locale),
      alternate: eventUrl(event, other), description: event.summary[lang], year: event.startOn?.slice(0, 4) ?? String(event.period.year),
      venueLink: eventLocation(event, lang), media: event.publication === "approved" ? eventCover(event, albums) : undefined
    });
    const events = Object.values(eventById).map(archiveEvent);
    const active = event => event.status === "ongoing" && event.participation === "participating"
      && event.publication === "approved" && !event.synthetic;
    const groups = [{ id: "active", title: labels.active, items: events.filter(active).sort(chronological()) },
      ...Object.keys(definitions.statuses).map(id => ({
        id, title: labels[id],
        items: events.filter(event => event.temporal === id && !active(event)).sort(chronological(id === "upcoming" ? 1 : -1))
      }))].filter(group => group.items.length);
    const albumCards = albums.map(album => ({
      ...album, albumDescription: album.description?.[lang], name: album.title[lang], url: locale.gallery + album.slug + "/",
      alternate: other.gallery + album.slug + "/", year: album.startOn.slice(0, 4),
      description: album.summary?.[lang] ?? labels.albumDescription.replace("{name}", () => album.title[lang]),
      event: album.eventId && archiveEvent(eventById[album.eventId]),
      categories: album.categoryIds.map(id => ({
        name: definitions.categories[id].label[lang], url: categoryUrl(definitions.categories[id], locale)
      }))
    })).sort(chronological(-1));
    const albumLink = ({ name, url, startOn, endOn }) => ({ name, url, startOn, endOn });
    const albumLinks = ids => albumCards.filter(album => ids.includes(album.id)).map(albumLink);
    const relatedAlbums = field => Object.fromEntries(Object.entries(Object.groupBy(
      albumCards.flatMap(album => (album[field] ?? []).map(id => ({ id, album }))), item => item.id
    )).map(([id, items]) => [id, items.map(({ album }) => albumLink(album))]));
    const translated = group => Object.fromEntries(Object.entries(group).map(([id, value]) => [id, value[lang]]));
    const years = items => Object.fromEntries(items.map(item => [item.year, item.year]).sort((a, b) => isoCompare(a[0], b[0])));
    const galleryFilters = items => filters(items, {
      categoryIds: translated(Object.fromEntries(Object.entries(definitions.categories).map(([id, category]) => [id, category.label]))),
      year: years(items)
    }, labels);
    const populated = Object.entries(definitions.categories).filter(([id]) => albumCards.some(album => album.categoryIds.includes(id)));
    const categoryPages = populated.map(([id, category]) => {
      const items = albumCards.filter(album => album.categoryIds.includes(id));
      return { kind: "category", section: "gallery", title: category.label[lang], description: category.description[lang],
        url: categoryUrl(category, locale), alternate: categoryUrl(category, other), items, filters: galleryFilters(items).filter(filter => filter.key !== "categoryIds") };
    });
    const eventDetails = events.map(event => {
      const relation = catalog.organization.events[event.id];
      const registered = new Set(relation?.registrations.map(person => person.memberId));
      const internalTeams = (relation?.internalTeams ?? []).map(roster => ({
        name: roster.name[lang], participants: roster.memberIds.flatMap(id => {
          const member = catalog.organization.members[id];
          if (!member) return [];
          registered.add(id);
          return [{ name: member.name, url: member.profile ? locale.members + member.slug + "/" : undefined,
            confirmedCaptain: id === roster.captainId }];
        })
      })).filter(roster => roster.participants.length);
      return {
        ...event, calendar: calendarPath(event, locale),
        socialCover: albumByEvent[event.id]?.find(album => album.id === event.cover?.albumId)?.cover,
        advisors: organization.advisors.members.filter(person => event.advisorIds?.includes(person.id)),
        registrationUrl: event.milestones.some(item => item.closed)
          || ["completed", "cancelled", "postponed"].includes(event.temporal) ? undefined : event.registrationUrl,
        milestones: event.milestones.filter(item => item.kind !== "registration" || !item.at || item.closed
          || !event.milestones.some(other => other.kind === "submission" && other.at === item.at)).map(item => ({
          ...item, closed: item.closed || (item.kind === "registration" && event.temporal === "cancelled"),
          venueLink: eventLocation({ location: item.location, publicLocation: catalog.locations[item.locationId] }, lang)
        })),
        title: event.name, kind: "event", type: event.kind, section: "events",
        projectItems: (relation?.projectIds ?? []).filter(id => projectLinks.has(id)).map(id => {
          const entry = projectLinks.get(id);
          return { name: entry.title, url: entry.url, lang: entry.detailLang, version: entry.eventVersions[event.id],
            participants: (relation?.registrations ?? []).filter(person => person.projectIds?.includes(id)
              || person.contributions?.some(evidence => evidence.projectId === id)).map(person => {
              const member = catalog.organization.members[person.memberId];
              return { name: person.name, url: member?.profile ? locale.members + member.slug + "/" : undefined };
            }) };
        }),
        teams: organization.teams.filter(team => relation?.teamIds.includes(team.id)).map(team => {
          const entry = team.events.find(item => item.id === event.id);
          return { name: team.name, url: team.url, logo: team.logo, context: entry?.context, participants: entry?.participants ?? [] };
        }),
        internalTeams,
        otherMembers: (relation?.memberIds ?? []).filter(id => !registered.has(id)).map(id => {
          const member = catalog.organization.members[id];
          return { name: member.name, url: member.profile ? locale.members + member.slug + "/" : undefined };
        }),
        relatedAlbums: albumLinks((albumByEvent[event.id] ?? []).map(album => album.id))
      };
    });
    return [lang, {
      latest: albumCards.find(album => album.event?.temporal === "completed" && album.event.participation === "participated" && !album.synthetic),
      upcoming: events.filter(event => active(event) || (event.status === "upcoming"
        && event.publication === "approved" && !event.synthetic && event.participation !== "not-participating"
        && !(event.period && event.milestones.some(item => item.closed))))
        .sort((a, b) => Number(active(b)) - Number(active(a))
          || Number(a.participation === "under-consideration") - Number(b.participation === "under-consideration")
          || Number(!a.startOn) - Number(!b.startOn)
          || isoCompare(a.startOn, b.startOn)
          || isoCompare(a.startTime ?? "", b.startTime ?? "")
          || isoCompare(a.id, b.id)).slice(0, 3),
      highlight: groups.find(group => group.id === "upcoming")?.items[0]
        ?? groups.find(group => group.id === "completed")?.items[0],
      teamAlbums: relatedAlbums("teamIds"), projectAlbums: relatedAlbums("projectIds"),
      pages: [
        { kind: "events", section: "events", title: labels.events, description: labels.eventsDescription,
          url: locale.events, alternate: other.events, groups, filters: filters(events, {
            kind: translated(definitions.types), participation: translated(definitions.participation), roles: translated(definitions.roles), year: years(events)
          }, labels).concat({ key: "status", label: labels.status, options: Object.entries(translated(definitions.statuses)) }), items: events },
        { kind: "gallery", section: "gallery", title: labels.gallery, description: albumCards.length ? labels.galleryDescription : labels.emptyGallery,
          url: locale.gallery, alternate: other.gallery, items: albumCards, filters: galleryFilters(albumCards) },
        ...eventDetails,
        ...albumCards.map(album => ({ ...album, title: album.name, kind: "album", section: "gallery",
          teams: (album.teamIds ?? []).map(id => organization.teams.find(team => team.id === id)),
          projects: (album.projectIds ?? []).map(id => {
            const project = projectLinks.get(id);
            return { name: project.title, url: project.url, lang: project.detailLang };
          })
        })),
        ...categoryPages
      ].map(page => ({ ...page, lang,
        ...(["event", "album", "category"].includes(page.kind) ? {
          breadcrumbs: detailBreadcrumbs(locale, labels[page.section], locale[page.section], page.title, page.url)
        } : {}),
        seoTitle: ["event", "album", "category"].includes(page.kind)
        ? page.title + " · " + labels[page.kind] : page.title }))
    }];
  }));
}

module.exports = { calendarPath, archivePages, eventUrl, eventName, eventDisplayDates };
