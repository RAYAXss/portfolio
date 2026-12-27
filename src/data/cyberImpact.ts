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
  lead: 'Trois sujets que je suis dans ma veille.',
  shifts: [
    {
      id: 'crypto',
      title: 'Cryptographie',
      text: 'Le NIST a publié ses premiers standards post-quantiques en 2024 (FIPS 203, 204 et 205). Il reste à inventorier ce qui chiffre quoi dans un SI, puis à migrer, ce qui prendra des années.',
    },
    {
      id: 'attack-models',
      title: "Modèles d'attaque",
      text: "L'IA apporte ses propres attaques : injection de prompt, empoisonnement des données d'entraînement, extraction de modèle. MITRE les recense dans ATLAS, le pendant d'ATT&CK pour l'IA.",
    },
    {
      id: 'accessibility',
      title: 'Accessibilité des modèles',
      text: "Des modèles ouverts tournent sur un simple PC. Écrire un phishing crédible ou un script d'attaque demande de moins en moins de compétences.",
    },
  ],
  defense: "Ces modèles servent aussi à se défendre : tri des alertes, détection d'anomalies, résumé d'incidents.",
  newsletter: {
    label: 'Veille IA & Cyber',
    tagline: 'Actualité quotidienne, triée et archivée automatiquement.',
    cta: 'Lire la veille',
    url: 'https://newletters-pack.vercel.app/',
    image: img('newletters.png'),
  },
};

const en: CyberImpact = {
  title: 'AI and cybersecurity',
  lead: 'Three topics I follow closely.',
  shifts: [
    {
      id: 'crypto',
      title: 'Cryptography',
      text: 'NIST published its first post-quantum standards in 2024 (FIPS 203, 204 and 205). The next step is to list what encrypts what in an information system, then migrate, which will take years.',
    },
    {
      id: 'attack-models',
      title: 'Attack models',
      text: 'AI brings its own attacks: prompt injection, training-data poisoning, model extraction. MITRE lists them in ATLAS, the ATT&CK counterpart for AI.',
    },
    {
      id: 'accessibility',
      title: 'Model accessibility',
      text: 'Open models run on an ordinary PC. Writing a believable phishing email or an attack script takes less and less skill.',
    },
  ],
  defense: 'These models also help with defence: alert triage, anomaly detection, incident summaries.',
  newsletter: {
    label: 'AI & Cyber Watch',
    tagline: 'Daily news, sorted and archived automatically.',
    cta: 'Read the watch',
    url: 'https://newletters-pack.vercel.app/',
    image: img('newletters.png'),
  },
};

export const getCyberImpact = (lang: Language): CyberImpact => (lang === 'fr' ? fr : en);
