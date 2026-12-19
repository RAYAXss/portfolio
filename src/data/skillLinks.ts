/**
 * Lien compétence → expériences (ids de src/data/experiences.ts), commun aux deux langues.
 * Les ids de compétences sont ceux de `skills.groups[].items[].id` dans fr.json / en.json.
 * Ne lier que ce que les missions de l'expérience mentionnent réellement ;
 * une compétence sans expérience vient de la formation ou des projets perso.
 *
 * 5 = SFR Business · 1 = Amadeus · 2 = ME3D Graft · 3 = AP-HP · 4 = EQUANS
 */
export const skillExperiences: Record<string, number[]> = {
  // GRC & conformité
  iso27001: [5],
  iso27005: [5],
  nis2: [5],
  dora: [5],
  'risk-analysis': [5, 4],
  'audit-prep': [5],
  'security-in-projects': [5],
  awareness: [5, 4],
  // Sécurité technique : ESIEA, RootMe, projets perso
  'web-vulns': [],
  'app-vulns': [],
  crypto: [],
  virology: [],
  ctf: [],
  pentest: [],
  // Data & cloud
  python: [2, 3],
  sql: [1],
  scala: [1],
  spark: [1],
  powerbi: [4],
  databricks: [1],
  aws: [1],
  azure: [1],
  jenkins: [1],
  git: [],
  // Pilotage
  dashboards: [5, 4],
  agile: [1, 2],
  jira: [1],
  specs: [1, 3],
  coordination: [1],
};

/** Compétences liées à une expérience, dans l'ordre des groupes. */
export const skillsForExperience = (experienceId: number): string[] =>
  Object.entries(skillExperiences)
    .filter(([, ids]) => ids.includes(experienceId))
    .map(([id]) => id);
