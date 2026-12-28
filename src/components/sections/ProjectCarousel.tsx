import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { Project } from '../../types/project';

/* ─────────────────────────────────────────────
   Projets sur téléphone et tablette : de grandes cartes qu'on fait glisser au doigt.
   Le défilement est celui du navigateur (scroll-snap), la page n'est jamais retenue ;
   les cartes voisines s'effacent en continu selon leur distance à la carte de face.
───────────────────────────────────────────── */

const EASE = [0.16, 1, 0.3, 1] as const;

interface CardProps {
  project: Project;
  index: number;
  pos: MotionValue<number>;
  reduced: boolean;
  shown: boolean;
  onOpen: (p: Project, el: HTMLButtonElement) => void;
  thumb: React.ReactNode;
  domains: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ project, index, pos, reduced, shown, onOpen, thumb, domains }) => {
  const { t } = useLanguage();
  const away = (v: number) => Math.min(1, Math.abs(index - v));
  const scale = useTransform(pos, (v) => (reduced ? 1 : 1 - away(v) * 0.07));
  const opacity = useTransform(pos, (v) => (reduced ? 1 : 1 - away(v) * 0.45));

  return (
    <li className="shrink-0 w-[82%] sm:w-[22rem] snap-start flex">
      <motion.div style={{ scale, opacity }} className="flex w-full origin-left">
        <motion.article
          className="relative flex flex-col w-full rounded-2xl border border-border/10 bg-surface-2 overflow-hidden"
          initial={reduced ? false : { opacity: 0, x: 48 }}
          animate={shown ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 0.6, delay: Math.min(index, 2) * 0.1, ease: EASE }}
        >
          {thumb}
          <div className="flex flex-col flex-1 p-5">
            <h3 className="font-display text-2xl font-bold tracking-[-0.025em] leading-tight text-content">{project.title}</h3>
            <p className="mt-1 text-sm text-content-faint">
              {project.context}
              {project.status && <span className="text-accent"> · {project.status}</span>}
            </p>
            <p className="mt-3 mb-4 text-[0.95rem] text-content-muted leading-relaxed">{project.summary}</p>
            {domains}
            {/* Bouton « étiré » : toute la carte ouvre le projet */}
            <button
              type="button"
              onClick={(e) => onOpen(project, e.currentTarget)}
              aria-haspopup="dialog"
              aria-label={`${t.projectsUi.open} : ${project.title}`}
              className="mt-auto pt-3 self-start inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent after:absolute after:inset-0 after:content-['']"
            >
              {t.projectsUi.open}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </motion.article>
      </motion.div>
    </li>
  );
};

const ProjectCarousel: React.FC<{
  projects: Project[];
  onOpen: (p: Project, el: HTMLButtonElement) => void;
  renderThumb: (p: Project) => React.ReactNode;
  renderDomains: (p: Project) => React.ReactNode;
}> = ({ projects, onOpen, renderThumb, renderDomains }) => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const rowRef = useRef<HTMLUListElement>(null);
  // Entrée des cartes déclenchée par la rangée : une carte au bord de l'écran ne se verrait pas elle-même
  const shown = useInView(rowRef, { once: true, amount: 0.2 });
  const [active, setActive] = useState(0);
  const n = projects.length;
  const ids = projects.map((p) => p.id).join('|');

  /** Distance entre deux cartes, en px */
  const step = () => {
    const [a, b] = Array.from(rowRef.current?.children ?? []) as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 0;
  };

  const { scrollX } = useScroll({ container: rowRef });
  const pos = useTransform(scrollX, (x) => {
    const s = step();
    return s ? x / s : 0;
  });
  useMotionValueEvent(pos, 'change', (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v)))));
  const progress = useTransform(pos, (v) => Math.min(1, (v + 1) / n));

  // Nouveau filtre : repartir de la première carte
  useLayoutEffect(() => {
    rowRef.current?.scrollTo({ left: 0, behavior: 'instant' });
    setActive(0);
  }, [ids]);

  const goTo = (i: number) => rowRef.current?.scrollTo({ left: i * step(), behavior: reduced ? 'auto' : 'smooth' });
  const nav =
    'w-11 h-11 inline-flex items-center justify-center rounded-full border border-border-strong text-content active:border-accent active:text-accent transition-colors disabled:opacity-30';

  return (
    <div className="max-w-7xl mx-auto">
      {/* Marge de fin : la dernière carte peut elle aussi venir se caler à gauche */}
      <ul
        ref={rowRef}
        className="scroll-row relative flex gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory px-5 sm:px-8 scroll-px-5 sm:scroll-px-8 after:content-[''] after:shrink-0 after:w-[calc(18%-0.75rem)] sm:after:w-[calc(100%-22.75rem)]"
      >
        {projects.map((p, i) => (
          <Card key={p.id} project={p} index={i} pos={pos} reduced={reduced} shown={shown} onOpen={onOpen} thumb={renderThumb(p)} domains={renderDomains(p)} />
        ))}
      </ul>

      <div className="mt-5 px-5 sm:px-8 flex items-center gap-4">
        <p className="font-mono text-xs tabular-nums text-content-muted">
          {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </p>
        <span className="flex-1 h-0.5 rounded-full bg-border/10 overflow-hidden" aria-hidden="true">
          <motion.span className="block h-full origin-left bg-accent" style={{ scaleX: progress }} />
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label={t.projectsUi.prev} className={nav}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active >= n - 1} aria-label={t.projectsUi.next} className={nav}>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCarousel;
