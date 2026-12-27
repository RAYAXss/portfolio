import type { ProjectCategory } from '../types/project';

/*
 * Couleur de chaque domaine (tokens de src/index.css), partagée par Compétences et Projets :
 * le visiteur retrouve la même teinte pour le même métier.
 */
export const categoryHue: Record<ProjectCategory, string> = {
  cyber: '--domain-cyber',
  mechanical: '--domain-mechanical',
  dev: '--domain-dev',
};

/** Groupes de compétences (ids de skills.groups dans fr.json / en.json) */
export const skillGroupHue: Record<string, string> = {
  grc: '--domain-cyber',
  tech: '--domain-offensive',
  data: '--domain-dev',
  pm: '--domain-delivery',
};
