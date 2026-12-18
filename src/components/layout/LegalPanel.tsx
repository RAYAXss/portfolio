import React from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { EMAIL } from '../../data/contact';
import SidePanel from '../ui/SidePanel';

/*
 * Mentions légales, confidentialité et crédits, dans un panneau (le site n'a qu'une page).
 * Les textes décrivent ce que le site fait vraiment : les mettre à jour (t.legal)
 * si on ajoute une mesure d'audience, un formulaire, un cookie ou un service tiers.
 */

const linkClass = 'text-accent underline underline-offset-2 hover:opacity-80';

/** Remplace {email} par un lien mailto */
const withEmail = (text: string) =>
  text.split('{email}').map((part, i) => (
    <React.Fragment key={i}>
      {i > 0 && (
        <a href={`mailto:${EMAIL}`} className={linkClass}>
          {EMAIL}
        </a>
      )}
      {part}
    </React.Fragment>
  ));

const LegalPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useLanguage();

  return (
    <SidePanel labelledBy="legal-title" closeLabel={t.legal.close} onClose={onClose}>
      <h2 id="legal-title" className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-content">
        {t.legal.title}
      </h2>
      <p className="mt-3 text-sm text-content-faint">{t.legal.updated}</p>

      {t.legal.sections.map((section) => (
        <section key={section.title} className="mt-10">
          <h3 className="font-display text-xl font-semibold text-content">{section.title}</h3>
          {section.paragraphs.map((p) => (
            <p key={p} className="mt-3 text-sm text-content-muted leading-relaxed max-w-[65ch]">
              {withEmail(p)}
            </p>
          ))}
        </section>
      ))}

      <section className="mt-10">
        <h3 className="font-display text-xl font-semibold text-content">{t.legal.credits.title}</h3>
        <p className="mt-3 text-sm text-content-muted leading-relaxed max-w-[65ch]">{t.legal.credits.other}</p>
      </section>
    </SidePanel>
  );
};

export default LegalPanel;
