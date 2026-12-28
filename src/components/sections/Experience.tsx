import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Globe, X } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useWideScreen } from '../../hooks/useWideScreen';
import { useParcours } from '../../hooks/useParcours';
import { getExperiences } from '../../data/experiences';
import { skillExperiences, skillsForExperience } from '../../data/skillLinks';
import SectionHeader from '../ui/SectionHeader';
import SidePanel from '../ui/SidePanel';
import type { Experience as ExperienceType } from '../../types/experience';

/* ─────────────────────────────────────────────
   Expériences : une liste à lire en faisant défiler la page, sans clic.
   Sur grand écran, le titre reste épinglé à gauche avec l'année de l'expérience
   en cours de lecture. Aucun lieu ni photo : ces détails ne servent pas au lecteur
   et facilitent l'ingénierie sociale.
   Une compétence choisie dans Skills (ParcoursContext) allume les expériences liées ;
   les compétences d'une expérience sont des boutons qui font l'inverse.
───────────────────────────────────────────── */

const CHIPS = 5; // compétences visibles par expérience, le reste est dans le détail
const EASE = [0.16, 1, 0.3, 1] as const;

// Mois inclus aux deux bouts : juillet 2025 → septembre 2026 = 15 mois = 1 an 3 mois
const duration = (start: string, end: string | undefined, lang: 'fr' | 'en') => {
  const [sy, sm] = start.split('-').map(Number);
  const now = new Date();
  const [ey, em] = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const total = Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
  const y = Math.floor(total / 12);
  const m = total % 12;
  const parts =
    lang === 'fr'
      ? [y && `${y} an${y > 1 ? 's' : ''}`, m && `${m} mois`]
      : [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`];
  return parts.filter(Boolean).join(' ');
};

const ExperienceDetail: React.FC<{ exp: ExperienceType; lang: 'fr' | 'en'; onSkill: (id: string) => void }> = ({ exp, lang, onSkill }) => {
  const { t } = useLanguage();
  const skills = skillsForExperience(exp.id);
  const labels = new Map(t.skills.groups.flatMap((g) => g.items).map((i) => [i.id, i.label]));

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-medium text-content">{exp.period}</span>
        <span className="text-accent">{duration(exp.start, exp.end, lang)}</span>
        <span className="px-2 py-0.5 rounded border border-border-strong text-xs text-content-muted">{exp.contractType}</span>
      </div>
      <h3 id={`exp-title-${exp.id}`} className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-content">
        {exp.company}
      </h3>
      <p className="mt-1 text-lg text-content-muted">{exp.title}</p>
      {exp.website && (
        <a
          href={exp.website}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-border-strong text-sm text-content hover:border-accent hover:text-accent transition-colors"
        >
          <Globe className="w-4 h-4" aria-hidden="true" />
          {t.experienceCarousel.website}
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      )}

      <div className="my-8 h-px bg-border/10" />
      <p className="text-content-muted leading-relaxed">{exp.description}</p>

      <h4 className="mt-8 mb-3 font-display text-lg font-semibold text-content">{t.experienceCarousel.missions}</h4>
      <ul className="space-y-2">
        {exp.responsibilities.map((r) => (
          <li key={r} className="flex gap-2.5 text-sm text-content-muted leading-relaxed">
            <span className="mt-2 w-1 h-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
            {r}
          </li>
        ))}
      </ul>

      {skills.length > 0 && (
        <>
          <h4 className="mt-8 mb-3 font-display text-lg font-semibold text-content">{t.experienceCarousel.skills}</h4>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSkill(id)}
                className="min-h-[32px] px-2.5 rounded-md text-xs border border-border/10 text-content-muted hover:border-accent/50 hover:text-content transition-colors"
              >
                {labels.get(id) ?? id}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
};

const Experience: React.FC = () => {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const wide = useWideScreen();
  const { skill, setSkill, focus } = useParcours();
  const experiences = useMemo(() => getExperiences(lang), [lang]);
  const [active, setActive] = useState(0);
  const [openId, setOpenId] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  const skillLabels = useMemo(() => new Map(t.skills.groups.flatMap((g) => g.items).map((i) => [i.id, i.label])), [t]);
  const linkedIds = skill ? skillExperiences[skill] ?? [] : null;

  // Expérience en cours de lecture : celle qui traverse le milieu de l'écran
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(rowRefs.current.indexOf(e.target as HTMLLIElement));
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    rowRefs.current.forEach((row) => row && io.observe(row));
    return () => io.disconnect();
  }, []);

  // Demande venant de Skills : amener l'expérience voulue
  useEffect(() => {
    if (!focus) return;
    const i = experiences.findIndex((e) => e.id === focus.id);
    rowRefs.current[i]?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    // Seulement à chaque nouvelle demande, pas quand la langue change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  const open = experiences.find((e) => e.id === openId) ?? null;
  const closeDetail = useCallback(() => {
    setOpenId(null);
    window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  const year = experiences[active].start.slice(0, 4);

  return (
    <section id="experience" className="py-14 sm:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-x-16">
        {/* Titre, épinglé sur grand écran avec l'année en cours de lecture */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader title={t.experience.title} lead={t.experience.lead} wire={false} className="!mb-5" />
          {/* Filtre actif (choisi depuis une compétence) : visible ici aussi, pour pouvoir l'effacer sans remonter à Skills */}
          {skill && (
            <button
              type="button"
              onClick={() => setSkill(null)}
              className="mb-6 inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border border-accent/40 bg-accent/10 text-sm text-accent hover:bg-accent/20 transition-colors"
            >
              {skillLabels.get(skill) ?? skill}
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <div className="hidden lg:block overflow-hidden" aria-hidden="true">
            <motion.span
              key={year}
              className="block font-display text-[7rem] font-extrabold leading-none tracking-[-0.05em] tabular-nums text-accent"
              initial={reduced ? false : { y: '60%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              {year}
            </motion.span>
          </div>
        </div>

        <ol className="border-t border-border/10">
          {experiences.map((exp, i) => {
            const lit = linkedIds ? linkedIds.includes(exp.id) : null;
            const skills = skillsForExperience(exp.id);
            // La compétence choisie passe devant, pour rester visible
            const chips = [...skills].sort((a, b) => Number(b === skill) - Number(a === skill)).slice(0, CHIPS);
            return (
              <motion.li
                key={exp.id}
                // Téléphone : chaque expérience arrive au défilement ; grand écran : c'est l'année épinglée qui s'anime
                initial={reduced || wide ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE }}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                className="group relative border-b border-border/10 py-6 sm:py-8 lg:py-10"
              >
                {/* Repère : expérience liée à la compétence choisie */}
                {lit && <span className="absolute -left-3 sm:-left-5 top-8 bottom-8 w-0.5 rounded-full bg-accent" aria-hidden="true" />}

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="text-content-muted">{exp.period}</span>
                  <span className="text-accent">{duration(exp.start, exp.end, lang)}</span>
                  {!exp.end && <span className="px-2 py-0.5 rounded-full text-xs bg-accent/15 text-accent">{t.experience.now}</span>}
                </div>

                <h3 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.03em] leading-tight text-content transition-colors group-hover:text-accent">
                  {exp.company}
                </h3>
                <p className="mt-1 text-lg text-content">
                  {exp.title}
                  <span className="text-content-faint"> · {exp.contractType}</span>
                </p>
                <p className="mt-3 text-content-muted leading-relaxed max-w-[62ch]">{exp.description}</p>

                <div className="relative z-10 mt-4 flex flex-wrap items-center gap-1.5 pointer-events-none">
                  {chips.map((id) => {
                    const on = skill === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSkill(on ? null : id)}
                        aria-pressed={on}
                        className={`pointer-events-auto min-h-[32px] px-2.5 rounded-md text-xs border transition-colors ${
                          on ? 'bg-accent/15 border-accent text-content' : 'border-border/10 text-content-muted hover:border-accent/50 hover:text-content'
                        }`}
                      >
                        {skillLabels.get(id) ?? id}
                      </button>
                    );
                  })}
                  {skills.length > CHIPS && <span className="px-1 text-xs tabular-nums text-content-faint">+{skills.length - CHIPS}</span>}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setOpenId(exp.id);
                  }}
                  aria-haspopup="dialog"
                  aria-label={`${t.experienceCarousel.open} : ${exp.company}`}
                  // Bouton « étiré » : son ::after couvre toute la ligne, la ligne entière ouvre le détail
                  className="mt-3 inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent after:absolute after:inset-0 after:content-['']"
                >
                  {t.experienceCarousel.open}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>

      <AnimatePresence>
        {open && (
          <SidePanel key={open.id} labelledBy={`exp-title-${open.id}`} closeLabel={t.experienceCarousel.close} onClose={closeDetail}>
            <ExperienceDetail
              exp={open}
              lang={lang}
              onSkill={(id) => {
                setSkill(id);
                closeDetail();
              }}
            />
          </SidePanel>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Experience;
