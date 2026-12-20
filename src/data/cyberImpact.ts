import type { Language } from '../types/language';

/* Section Cyber : enjeux IA × cyber, en lien avec la newsletter de veille.
   Volontairement pas un diptyque « avant / maintenant » : l'accessibilité
   croissante des modèles abaisse progressivement le coût d'entrée des
   attaques, ce n'est pas un basculement du jour au lendemain. */

const img = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

interface CyberNewsletter {
  label: string;
  tagline: string;
  cta: string;
  url: string;
  live: string;
  image: string;
}

interface CyberImpact {
  title: string;
  lead: string;
  shifts: { id: 'crypto' | 'attack-models' | 'accessibility'; title: string; text: string }[];
  defense: string;
  newsletter: CyberNewsletter;
}

const fr: CyberImpact = {
  title: 'IA et cybersécurité',
  lead: "Les mêmes modèles qui démocratisent l'IA abaissent aussi la barrière d'entrée des attaques : trois enjeux qui se recoupent plus qu'ils ne se succèdent.",
  shifts: [
    {
      id: 'crypto',
      title: 'Cryptographie',
      text: "La cryptographie post-quantique n'est plus un sujet de recherche isolé : le NIST a déjà normalisé des algorithmes candidats, et les systèmes conçus pour durer doivent anticiper une migration qui prendra des années.",
    },
    {
      id: 'attack-models',
      title: "Modèles d'attaque",
      text: "Les modèles d'attaque évoluent avec les usages de l'IA elle-même : injection de prompt, empoisonnement des données d'entraînement, extraction de modèle. Les cadres classiques (MITRE ATT&CK) s'étendent plutôt qu'ils ne disparaissent, avec des déclinaisons propres à l'IA (MITRE ATLAS).",
    },
    {
      id: 'accessibility',
      title: 'Accessibilité des modèles',
      text: "Des modèles ouverts, peu coûteux à faire tourner, rendent certaines attaques plus simples à automatiser. Ce n'est pas qu'elles étaient rares hier et courantes aujourd'hui : c'est que le coût d'entrée baisse progressivement, pour des acteurs de plus en plus variés.",
    },
  ],
  defense: "Côté défense, le même mouvement joue aussi dans l'autre sens : détection d'anomalies, tri des alertes, résumé d'incidents. Les mêmes modèles qui abaissent le coût d'une attaque abaissent aussi celui d'une veille sérieuse, et c'est tout l'objet de la newsletter ci-dessous.",
  newsletter: {
    label: 'Veille IA & Cyber',
    tagline: 'Actualité quotidienne, triée et archivée automatiquement.',
    cta: 'Lire la veille',
    url: 'https://newletters-pack.vercel.app/',
    live: 'en direct',
    image: img('newletters.png'),
  },
};

const en: CyberImpact = {
  title: 'AI and cybersecurity',
  lead: "The same models that make AI accessible also lower the barrier to entry for attacks: three issues that overlap more than they follow one another.",
  shifts: [
    {
      id: 'crypto',
      title: 'Cryptography',
      text: 'Post-quantum cryptography is no longer a niche research topic: NIST has already standardized candidate algorithms, and systems built to last must already plan for a migration that will take years.',
    },
    {
      id: 'attack-models',
      title: 'Attack models',
      text: "Attack models evolve alongside AI usage itself: prompt injection, training-data poisoning, model extraction. Classic frameworks (MITRE ATT&CK) are extending rather than disappearing, with AI-specific variants (MITRE ATLAS).",
    },
    {
      id: 'accessibility',
      title: 'Model accessibility',
      text: "Open models that are cheap to run make certain attacks easier to automate. It isn't that they were rare yesterday and common today overnight: the barrier to entry has been dropping gradually, for an increasingly varied set of actors.",
    },
  ],
  defense: "On the defense side, the same shift runs the other way too: anomaly detection, alert triage, incident summaries. The same models that lower the cost of an attack also lower the cost of serious monitoring, which is exactly what the newsletter below is about.",
  newsletter: {
    label: 'AI & Cyber Watch',
    tagline: 'Daily news, sorted and archived automatically.',
    cta: 'Read the watch',
    url: 'https://newletters-pack.vercel.app/',
    live: 'live',
    image: img('newletters.png'),
  },
};

export const getCyberImpact = (lang: Language): CyberImpact => (lang === 'fr' ? fr : en);
