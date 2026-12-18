import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { getLocalAI } from '../../data/localAI';

/** Onglet « Modèles sûrs » : où télécharger (ComfyUI, TensorFlow), puis quoi vérifier. */
const SafeModels: React.FC = () => {
  const { lang } = useLanguage();
  const m = getLocalAI(lang).models;

  return (
    <>
      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-content">{m.title}</h3>
      <p className="mt-2 text-content-muted leading-relaxed max-w-[65ch]">{m.lead}</p>

      <div className="mt-10 grid lg:grid-cols-2 gap-x-14 gap-y-12">
        {m.groups.map((group) => (
          <div key={group.id}>
            <h4 className="font-display text-xl font-semibold text-content">{group.label}</h4>
            <p className="mt-1 text-sm text-content-faint">{group.intro}</p>
            <ul className="mt-4 border-t border-border/10">
              {group.sources.map((s) => (
                <li key={s.name} className="py-4 border-b border-border/10">
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline underline-offset-4"
                  >
                    {s.name}
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <p className="mt-1 text-sm text-content-muted leading-relaxed">{s.tip}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h4 className="mt-14 font-display text-xl font-semibold text-content">{m.checksTitle}</h4>
      <ul className="mt-5 grid sm:grid-cols-2 gap-x-14 gap-y-7">
        {m.checks.map((c) => (
          <li key={c.title}>
            <p className="font-medium text-content">{c.title}</p>
            <p className="mt-1 text-sm text-content-muted leading-relaxed">{c.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
};

export default SafeModels;
