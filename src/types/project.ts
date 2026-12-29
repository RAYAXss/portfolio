export type ProjectCategory = 'cyber' | 'mechanical' | 'dev';

/** Spécialité : le détail à l'intérieur d'un domaine, second niveau du filtre. */
export type ProjectSpecialty =
  | 'offensive' | 'crypto' | 'data-protection' | 'certifications'
  | 'cad' | 'fem' | 'additive' | 'testing' | 'lca'
  | 'web' | 'game' | 'desktop' | 'realtime' | 'automation' | 'xr' | 'robotics';

export interface ProjectDomain {
  category: ProjectCategory;
  specialties: ProjectSpecialty[];
}

/** Type de lien : décide du libellé et de l'icône affichés. */
export type ProjectLinkKind = 'code' | 'demo' | 'report' | 'profile';

export interface ProjectLink {
  kind: ProjectLinkKind;
  url: string;
}

export interface Project {
  /** Identifiant stable (slug), aussi utilisé comme ancre. */
  id: string;
  title: string;
  /** Une phrase, visible sans ouvrir le projet. */
  summary: string;
  /** Paragraphe affiché à l'ouverture. */
  description: string;
  /** Ce que j'ai fait concrètement (liste courte). */
  highlights: string[];
  /** Cadre du projet : "Projet personnel", "EPF, M1 (S2)"… */
  context: string;
  /** Domaines du projet, le principal en premier. */
  domains: ProjectDomain[];
  techStack: string[];
  /** Captures sous public/ ; seule la première est affichée, sur la carte. */
  images: string[];
  status?: string;
  /** Liens utiles : code, démo à tester, rapport/mémoire (PDF sous public/docs/projects/), profil. */
  links: ProjectLink[];
}
