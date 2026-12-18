import type { Language } from '../types/language';

/* Section Cyber : ce que la cyber change dans un SI, en quatre bascules avant → maintenant */

interface CyberImpact {
  title: string;
  lead: string;
  before: string;
  after: string;
  shifts: { id: 'governance' | 'architecture' | 'projects' | 'continuity'; title: string; before: string; after: string }[];
}

const fr: CyberImpact = {
  title: 'Cyber et SI',
  lead: "La cybersécurité change la façon de décider, de construire et de faire vivre un système d'information.",
  before: 'Avant',
  after: 'Maintenant',
  shifts: [
    { id: 'governance', title: 'Gouvernance', before: "La sécurité est l'affaire de la DSI.", after: 'Avec NIS2 et DORA, la direction répond des risques.' },
    { id: 'architecture', title: 'Architecture', before: 'Un réseau interne de confiance, protégé par un mur.', after: "Chaque accès est vérifié, même à l'intérieur." },
    { id: 'projects', title: 'Projets', before: "Un test d'intrusion juste avant la mise en production.", after: 'La sécurité entre dans le projet dès le cadrage.' },
    { id: 'continuity', title: 'Continuité', before: 'Des sauvegardes, en espérant ne pas en avoir besoin.', after: "On part du principe qu'un incident arrivera." },
  ],
};

const en: CyberImpact = {
  title: 'Cyber and IT',
  lead: 'Cybersecurity changes how an information system is decided, built and run.',
  before: 'Before',
  after: 'Now',
  shifts: [
    { id: 'governance', title: 'Governance', before: "Security is the IT department's business.", after: 'With NIS2 and DORA, management answers for the risks.' },
    { id: 'architecture', title: 'Architecture', before: 'A trusted internal network behind a wall.', after: 'Every access is checked, even from the inside.' },
    { id: 'projects', title: 'Projects', before: 'A penetration test just before going live.', after: 'Security joins the project from the scoping stage.' },
    { id: 'continuity', title: 'Continuity', before: 'Backups, hoping never to need them.', after: 'We assume an incident will happen.' },
  ],
};

export const getCyberImpact = (lang: Language): CyberImpact => (lang === 'fr' ? fr : en);
