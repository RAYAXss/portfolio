import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Bug, Database, ClipboardList, X, ArrowDownRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useParcours } from '../../hooks/useParcours';
import { getExperiences } from '../../data/experiences';
import { skillExperiences } from '../../data/skillLinks';
import SectionHeader from '../ui/SectionHeader';

/* ─────────────────────────────────────────────
   Compétences : une ligne par domaine, chaque compétence est un bouton.
   En choisir une allume, juste en dessous, les expériences où je l'ai pratiquée
   (liste Experience, via ParcoursContext).
───────────────────────────────────────────── */

const groupIcons: Record<string, LucideIcon> = {
  grc: ShieldCheck,
  tech: Bug,
  data: Database,
  pm: ClipboardList,
};

const EASE = [0.16, 1, 0.3, 1] as const;

const Skills: React.FC = () => {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const { skill, setSkill, focusExperience } = useParcours();
  const experiences = useMemo(() => getExperiences(lang), [lang]);

  const linked = skill ? experiences.filter((e) => (skillExperiences[skill] ?? []).includes(e.id)) : [];
  const skillLabel = skill
    ? t.skills.groups.flatMap((g) => g.items).find((i) => i.id === skill)?.label
    : undefined;

  return (
    <section id="skills" className="py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeader title={t.skills.title} lead={t.skills.lead} />

        <dl className="border-t border-border/10">
          {t.skills.groups.map((g, gi) => {
            const Icon = groupIcons[g.id] ?? ShieldCheck;
            return (
              <motion.div
                key={g.id}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: gi * 0.06, ease: EASE }}
                className="grid md:grid-cols-[16rem_1fr] gap-x-12 gap-y-3 py-6 border-b border-border/10"
              >
                <dt className="flex items-center gap-3 md:items-start">
                  <Icon className="w-5 h-5 text-accent shrink-0 md:mt-1" aria-hidden="true" />
                  <span className="font-display text-lg font-semibold tracking-[-0.01em] text-content">{g.title}</span>
                </dt>
                <dd className="flex flex-wrap gap-2 content-start">
                  {g.items.map((item) => {
                    const active = skill === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSkill(active ? null : item.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center min-h-[36px] px-3 rounded-md text-sm border transition-colors ${
                          active
                            ? 'bg-accent/15 border-accent text-content'
                            : 'border-border/10 bg-surface-2/60 text-content-muted hover:border-accent/50 hover:text-content'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </dd>
              </motion.div>
            );
          })}
        </dl>

        {/* Résultat de la sélection : où cette compétence a été pratiquée */}
        <div aria-live="polite" className="min-h-[4.5rem]">
          <AnimatePresence mode="wait">
            {skill && (
              <motion.div
                key={skill}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="mt-6 flex flex-wrap items-center gap-2"
              >
                <span className="text-sm font-medium text-content mr-1">{skillLabel}</span>
                {linked.length === 0 && <span className="text-sm text-content-faint">· {t.skillsLinks.none}</span>}
                {linked.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => focusExperience(e.id)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border border-accent/40 text-sm text-accent hover:bg-accent/10 transition-colors"
                  >
                    {e.company}
                    <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSkill(null)}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2 text-sm text-content-faint hover:text-content transition-colors"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.skillsLinks.clear}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Skills;
