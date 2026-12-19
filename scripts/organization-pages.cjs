const { detailBreadcrumbs } = require("./seo.cjs");
const { eventName, eventUrl, eventDisplayDates } = require("./archive-pages.cjs");
const { isActiveMember } = require("./organization.cjs");
const positions = require("../content/positions.json");

function historyLinks(evidence, profile) {
  const [owner, repo] = new URL(evidence.source).pathname.split("/").filter(Boolean);
  const author = new URL(profile).pathname.split("/").filter(Boolean)[0];
  const repository = `https://github.com/${owner}/${repo}`;
  const branch = evidence.branch ? "/" + encodeURIComponent(evidence.branch) : "";
  return { repository, commits: `${repository}/commits${branch}?author=${encodeURIComponent(author)}`,
    pulls: `${repository}/pulls?q=${encodeURIComponent(`is:pr author:${author}`)}` };
}

function organizationPages(catalog, locales, copy, privateReview = false) {
  return Object.entries(locales).map(([lang, locale]) => {
    const other = locales[lang === "tr" ? "en" : "tr"];
    const text = copy[lang];
    const organization = catalog.organization;
    const labels = Object.fromEntries(organization.roles.team.map(role => [role.id, role.label[lang]]));
    const projectLinks = Object.fromEntries(catalog.lists[lang].map(project =>
      [project.slug, { name: project.title, url: project.url, lang: project.detailLang }]));
    // A record with no translation still has a usable Turkish project page.
    for (const project of catalog.lists.tr) {
      projectLinks[project.slug] ??= { name: project.title, url: project.url, lang: "tr" };
    }
    const projectItems = ids => ids.map(id => projectLinks[id]);
    const eventItems = (ids, memberId) => ids.map(id => {
      const event = organization.events[id];
      const registeredTeams = memberId ? new Set(event.registrations
        .filter(person => person.memberId === memberId).map(person => person.teamId)) : [];
      return { id, contexts: [...registeredTeams].map(teamId => event.teamContext?.[teamId]).filter(Boolean), name: eventName(event, lang), url: eventUrl(event, locale), source: event.source,
        ...eventDisplayDates(event),
        participationLabel: memberId && event.participation ? catalog.archive.definitions.participation[event.participation][lang] : undefined,
        internalTeam: memberId && event.internalTeams?.find(roster => roster.memberIds.includes(memberId))?.name[lang],
        internalCaptain: memberId && event.internalTeams?.some(roster => roster.captainId === memberId) ? labels.captain : undefined };
    });
    const teams = Object.fromEntries(Object.values(organization.teams).map(team => [team.id, {
      ...team, url: locale.teams + team.id + "/", alternate: other.teams + team.id + "/",
      title: team.name, description: text.teamDescription.replace("{name}", () => team.name),
      summary: team.description?.[lang], projects: projectItems(team.projectIds), events: eventItems(team.eventIds)
    }]));
    for (const team of Object.values(teams)) {
      team.breadcrumbs = detailBreadcrumbs(locale, text.teams, locale.teams, team.name, team.url);
    }
    const members = Object.fromEntries(Object.values(organization.members).map(member => {
      const roles = organization.roles.organization.filter(role => member.roleIds.includes(role.id));
      const memberships = member.teamMemberships.map(item => ({
        ...item, name: teams[item.teamId].name, url: teams[item.teamId].url, label: labels[item.role]
      }));
      const filterRoleIds = member.roleIds.map(id => "org-" + id);
      if (memberships.some(item => item.role === "captain" && item.status === "current")) {
        filterRoleIds.push("team-captain");
      }
      const group = positions.find(item => item.roles.some(role => member.roleIds.includes(role.id)));
      const position = group && roles.find(role => role.section === group.id)?.label[lang];
      const registrations = Object.values(organization.events).flatMap(event =>
        event.registrations.filter(person => person.memberId === member.id));
      const primaryGroup = ["executive", "mentors"].find(id => roles.some(role => role.section === id));
      const section = isActiveMember(member)
        ? (primaryGroup ? "current-" + primaryGroup
          : ["leadership", "advisors"].find(id => roles.some(role => role.section === id)) ?? "general")
        : member.publishMembershipStatus ? "formerMembers" : undefined;
      const departments = organization.departments.flatMap(department => {
        const responsibilities = roles.flatMap(role => department.coordinators[role.id]
          ? [department.coordinators[role.id][lang]] : []);
        const leads = member.roleIds.includes(department.headRole);
        if (leads) responsibilities.unshift(department.responsibilities[lang]);
        const belongs = member.departmentMemberships?.some(item => item.departmentId === department.id && item.status === "active");
        return leads || belongs || responsibilities.length
          ? [{ id: department.id, name: department.label[lang], responsibilities }] : [];
      });
      return [member.id, {
        ...member, section, position, departments, title: member.name, description: text.memberDescription.replace("{name}", () => member.name),
        url: member.profile ? locale.members + member.slug + "/" : undefined,
        alternate: member.profile ? other.members + member.slug + "/" : undefined,
        summary: member.bio?.[lang], roles: roles.map(role => role.label[lang]), memberships, filterRoleIds,
        associatedProjects: projectItems([...new Set(memberships.flatMap(item => teams[item.teamId].projectIds))]),
        credits: registrations.flatMap(person => (person.contributions ?? []).map(evidence => ({
          ...projectLinks[evidence.projectId], ...historyLinks(evidence, person.github)
        }))),
        projects: projectItems(member.projectIds), events: eventItems(member.eventIds, member.id)
      }];
    }));
    const previewProfiles = new Map();
    function participant(person, event) {
      if (person.memberId) {
        const member = members[person.memberId];
        return { ...person, url: member.url,
          teamRole: member.teamMemberships.find(item => item.teamId === person.teamId && item.status === "current")?.role };
      }
      if (!privateReview || person.publication !== "pending") return person;
      const slug = event.id + "-" + person.id;
      if (!previewProfiles.has(slug)) {
        const team = teams[person.teamId];
        const group = positions.find(item => item.roles.some(role => role.id === person.organizationRole));
        const position = group?.roles.find(role => role.id === person.organizationRole)?.label[lang];
        previewProfiles.set(slug, {
          ...person, slug, title: person.name,
          description: text.memberDescription.replace("{name}", () => person.name),
          url: locale.members + slug + "/", alternate: other.members + slug + "/",
          historical: !position, status: position ? "current" : undefined, position, roles: position ? [position] : [], links: { github: person.github },
          memberships: [{ ...team, teamId: team.id, label: labels[person.teamRole] ?? text.eventParticipants }],
          filterRoleIds: [person.organizationRole, person.teamRole === "captain" ? "team-captain" : undefined]
            .filter(Boolean),
          associatedProjects: projectItems([...new Set([...(person.projectIds ?? []), ...(person.contributions ?? []).map(item => item.projectId)])]),
          credits: (person.contributions ?? []).map(item => ({ ...projectLinks[item.projectId], ...historyLinks(item, person.github) })),
          events: eventItems([event.id])
        });
      }
      return previewProfiles.get(slug);
    }
    const eventRosters = Object.values(organization.events).filter(event => event.registrations.length).map(event => ({
      ...event, name: eventName(event, lang), url: eventUrl(event, locale), rosters: event.teamIds.map(id => ({
        team: teams[id], people: event.registrations.filter(item => item.teamId === id).map(item => participant(item, event))
      })).filter(roster => roster.people.length)
    }));
    const recordedContributions = Object.values(organization.events).flatMap(event => event.registrations
      .flatMap(person => (person.contributions ?? []).map(evidence => ({ ...evidence, ...historyLinks(evidence, person.github), person: participant(person, event) }))));
    const teamList = Object.values(teams);
    for (const team of teamList) {
      team.events = team.events.map((entry, index) => {
        const event = organization.events[team.eventIds[index]];
        return { ...entry, context: event.teamContext?.[team.id],
          participants: event.registrations.filter(item => item.teamId === team.id).map(item => participant(item, event)) };
      });
      const roster = team.memberships.map(item => ({ ...item, person: members[item.memberId] }));
      team.captains = roster.filter(item => item.role === "captain" && item.status === "current");
      team.people = roster.filter(item => item.role === "member" && item.status === "current");
      for (const person of previewProfiles.values()) {
        if (person.teamId === team.id && person.teamRole) {
          (person.teamRole === "captain" ? team.captains : team.people).push({ person });
        }
      }
      team.former = roster.filter(item => item.status === "former").map(item => ({ ...item, label: labels[item.role] }));
    }
    const orderedMembers = Object.values(members).sort((a, b) => a.name.localeCompare(b.name, lang));
    const filterRoles = organization.roles.organization.filter(role =>
      Object.values(members).some(member => member.roleIds.includes(role.id)))
      .map(role => ({ id: "org-" + role.id, label: role.label[lang] }));
    if (Object.values(members).some(member => member.filterRoleIds.includes("team-captain"))) {
      filterRoles.push({ id: "team-captain", label: labels.captain });
    }
    const roleById = Object.fromEntries(organization.roles.organization.map(role => [role.id, role.label[lang]]));
    const appointment = id => ({ label: roleById[id], person: members[organization.appointments[id]] });
    const board = organization.boardRoleIds.map(appointment);
    const executiveIds = new Set(positions.find(group => group.id === "executive").roles.map(role => role.id));
    const boardMembers = organization.boardRoleIds.filter(id => !executiveIds.has(id))
      .flatMap(id => appointment(id).person ? [appointment(id).person] : []);
    const boardMemberIds = new Set(boardMembers.map(person => person.id));
    const primaryCards = new Set([...boardMembers, ...orderedMembers.filter(person =>
      ["current-executive", "current-mentors"].includes(person.section))].map(person => person.id));
    // Earlier departments get the card if a member has several active assignments.
    const departments = organization.departments.map(department => {
      const people = orderedMembers.filter(person => !primaryCards.has(person.id)
        && person.departments.some(item => item.id === department.id));
      for (const person of people) primaryCards.add(person.id);
      return { id: department.id, name: department.label[lang], responsibilities: department.responsibilities[lang],
        head: appointment(department.headRole), members: people };
    });
    const sections = ["leadership", "advisors", "general", "formerMembers"].map(id => ({
      id, title: text[id], members: orderedMembers.filter(person => person.section === id && !primaryCards.has(person.id))
    })).filter(section => section.members.length);
    const historical = [...previewProfiles.values()].sort((a, b) => a.name.localeCompare(b.name, lang));
    for (const group of positions) {
      const people = group.roles.flatMap(role => [
        ...orderedMembers.filter(person => person.section === "current-" + group.id
          && !boardMemberIds.has(person.id) && person.roleIds.includes(role.id)),
        ...historical.filter(person => person.organizationRole === role.id)
      ]);
      if (people.length) sections.push({ id: "current-" + group.id, title: group.label[lang], members: [...new Set(people)] });
      for (const role of group.roles.filter(role => historical.some(person => person.organizationRole === role.id))) {
        filterRoles.push({ id: role.id, label: role.label[lang] });
      }
    }
    const eventOnly = historical.filter(person => !person.position);
    if (eventOnly.length) sections.push({ id: "historical", title: text.historical, members: eventOnly });
    if (historical.some(person => person.teamRole === "captain")
      && !filterRoles.some(role => role.id === "team-captain")) filterRoles.push({ id: "team-captain", label: labels.captain });
    const eventTeams = new Set(historical.map(person => person.teamId));
    const advisorRole = { id: "faculty-advisor", label: text.facultyAdvisor };
    const advisorCards = organization.advisors.map(({ name }) => ({
      name, roles: [advisorRole.label], filterRoleIds: [advisorRole.id], memberships: []
    })).sort((a, b) => a.name.localeCompare(b.name, lang));
    if (advisorCards.length) filterRoles.push(advisorRole);
    return [lang, {
      executive: sections.find(section => section.id === "current-executive"),
      advisors: { id: "faculty-advisors", title: text.facultyAdvisors, members: advisorCards },
      mentors: sections.find(section => section.id === "current-mentors"),
      board, boardMembers, departments,
      sections: sections.filter(section => !["current-executive", "current-mentors"].includes(section.id)),
      eventRosters: privateReview ? eventRosters : [], filterRoles,
      filterTeams: teamList.filter(team => team.memberships.length || eventTeams.has(team.id)),
      filters: Object.keys(members).length + historical.length + advisorCards.length >= 4,
      teams: teamList, profiles: [...Object.values(members).filter(member => member.profile), ...historical],
      projects: Object.fromEntries(Object.entries(organization.projects).map(([id, project]) => [id, {
        teams: project.teamIds.map(teamId => teams[teamId]),
        members: [...new Map([
          ...project.memberIds.map(memberId => members[memberId]),
          ...Object.values(organization.events).filter(event => event.projectIds.includes(id)).flatMap(event =>
            event.registrations.filter(person => person.projectIds?.includes(id)
              || person.contributions?.some(item => item.projectId === id)).map(person => participant(person, event)))
        ].map(person => [person.memberId ?? person.id, person])).values()].map(person => ({
          person, credit: recordedContributions.find(credit => credit.projectId === id
            && (credit.person.memberId ?? credit.person.id) === (person.memberId ?? person.id))
        }))
      }]))
    }];
  });
}

module.exports = { organizationPages };
