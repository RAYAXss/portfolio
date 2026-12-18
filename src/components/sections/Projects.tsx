import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { Github, ExternalLink, FileText, Play, Shield, Code2, Wrench, Layers, ArrowUp, ArrowDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useShortScreen } from '../../hooks/useShortScreen';
import { useProjects } from '../../hooks/useProjects';
import { getProjects } from '../../data/projects';
import type { Project, ProjectCategory, ProjectLinkKind } from '../../types/project';
import SectionHeader from '../ui/SectionHeader';
import FilterPills from '../ui/FilterPills';
import type { FilterOption } from '../ui/FilterPills';
import SidePanel from '../ui/SidePanel';

/* ─────────────────────────────────────────────
   Projets : un filtre compact choisit le type, les cartes sont posées sur une roue
   verticale qui tourne au rythme du défilement (section collante). Son axe est à droite :
   les cartes, toujours droites, montent en s'éloignant du texte, qui n'est jamais recouvert.
   Changer de filtre mélange les cartes en pile avant de les redéployer.
   La carte de face s'ouvre dans un panneau qui glisse depuis la droite.
   Reduced motion : grille simple, sans anneau ni section collante.
───────────────────────────────────────────── */

type Filter = 'all' | ProjectCategory;

const EASE = [0.16, 1, 0.3, 1] as const;

const categoryIcon: Record<ProjectCategory, LucideIcon> = {
  cyber: Shield,
  dev: Code2,
  engineering: Wrench,
};

const linkIcon: Record<ProjectLinkKind, LucideIcon> = {
  code: Github,
  demo: Play,
  report: FileText,
  profile: ExternalLink,
};

/** Vignette : capture du projet, ou à défaut une texture « latente » avec l'icône du type */
const Thumb: React.FC<{ project: Project; className?: string }> = ({ project, className = '' }) => {
  const Icon = categoryIcon[project.category];
  return (
    <span className={`block overflow-hidden bg-surface-2 ${className}`}>
      {project.images[0] ? (
        <img
          src={project.images[0]}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <span className="relative flex items-center justify-center w-full h-full text-content-faint">
          <span aria-hidden="true" className="absolute inset-0 latent-texture" />
          <Icon className="relative w-8 h-8" aria-hidden="true" />
        </span>
      )}
    </span>
  );
};

const ProjectDetail: React.FC<{ project: Project }> = ({ project }) => {
  const { t } = useLanguage();
  const [shown, setShown] = useState(0);
  const image = project.images[shown];

  return (
    <div>
      {project.images.length > 1 && (
        <div className="flex gap-2 mb-6">
          {project.images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setShown(i)}
              aria-pressed={i === shown}
              className={`w-16 h-11 rounded-md overflow-hidden border ${i === shown ? 'border-accent' : 'border-border/10 opacity-70 hover:opacity-100'}`}
            >
              <img src={src} alt="" className="w-full h-full object-cover object-top" />
            </button>
          ))}
        </div>
      )}
      {image && shown > 0 && (
        <img src={image} alt={t.projects.screenshot.replace('{title}', project.title)} className="w-full rounded-lg mb-6 border border-border/10" />
      )}

      <p className="text-content-muted leading-relaxed">{project.description}</p>

      {project.highlights.length > 0 && (
        <>
          <h4 className="mt-8 mb-3 font-display text-lg font-semibold text-content">{t.projects.highlights}</h4>
          <ul className="space-y-2">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-2.5 text-sm text-content-muted leading-relaxed">
                <span className="mt-2 w-1 h-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        </>
      )}

      {project.techStack.length > 0 && (
        <>
          <h4 className="mt-8 mb-3 font-display text-lg font-semibold text-content">{t.projects.stack}</h4>
          <ul className="flex flex-wrap gap-1.5">
            {project.techStack.map((s) => (
              <li key={s} className="px-2.5 py-1 rounded-md text-xs border border-border/10 text-content-muted">
                {s}
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        {project.links.length === 0 && <p className="text-sm text-content-faint">{t.projects.noLinks}</p>}
        {project.links.map((link) => {
          const Icon = linkIcon[link.kind];
          const primary = link.kind === 'demo';
          return (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 min-h-[40px] px-4 rounded-md text-sm font-medium transition-colors ${
                primary
                  ? 'bg-action text-on-action hover:opacity-90'
                  : 'border border-border-strong text-content hover:border-accent hover:text-accent'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {t.projects.links[link.kind]}
            </a>
          );
        })}
      </div>
    </div>
  );
};


/** Décalage de pile (mélange) stable par index */
const stackX = (i: number) => (((i * 53) % 9) - 4) * 3;

const MAX_SIDE = 2; // cartes visibles au-dessus et au-dessous de la carte de face

/** Hauteur d'une carte (vignette 16/10 + titre) et géométrie de la roue, déduites de sa largeur */
const cardHeight = (width: number) => width * 0.625 + 48;
const wheelRadius = (width: number) => width * 1.5;

/**
 * Une carte de la roue. Sa pose dépend en continu de `pos` (position fractionnaire
 * sur la roue, pilotée par le scroll) et de `spread` (0 = pile mélangée, 1 = roue),
 * sans re-rendu React : tout passe par des motion values.
 */
const FanCard: React.FC<{
  project: Project;
  index: number;
  pos: MotionValue<number>;
  spread: MotionValue<number>;
  width: number;
  isFront: boolean;
  onClick: (el: HTMLButtonElement) => void;
}> = ({ project, index, pos, spread, width, isFront, onClick }) => {
  const radius = wheelRadius(width);
  const step = (cardHeight(width) * 1.05) / radius; // angle entre deux cartes (rad)
  // L'axe est à droite de la carte de face : x s'éloigne du texte, y suit le défilement
  const x = useTransform([pos, spread], ([v, s]: number[]) => radius * (1 - Math.cos((index - v) * step)) * s + stackX(index) * (1 - s));
  const y = useTransform([pos, spread], ([v, s]: number[]) => radius * Math.sin((index - v) * step) * s);
  const scale = useTransform([pos, spread], ([v, s]: number[]) => (1 - Math.min(Math.abs(index - v), MAX_SIDE) * 0.08) * s + 0.94 * (1 - s));
  const opacity = useTransform(pos, (v) => Math.min(1, Math.max(0, MAX_SIDE + 0.5 - Math.abs(index - v))));
  const zIndex = useTransform(pos, (v) => 100 - Math.round(Math.abs(index - v) * 10));

  return (
    <motion.div
      className="absolute left-[calc(50%-1.25rem)] lg:left-[42%] top-1/2"
      style={{ width, marginLeft: -width / 2, marginTop: -cardHeight(width) / 2, x, y, scale, opacity, zIndex }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={(e) => onClick(e.currentTarget)}
        className={`group block w-full text-left rounded-2xl border bg-surface-2 overflow-hidden transition-[border-color,box-shadow] duration-300 ${
          isFront
            ? 'border-accent/60 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.65)]'
            : 'border-border/10 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.5)] hover:border-accent/40'
        }`}
      >
        <Thumb project={project} className="w-full aspect-[16/10]" />
        <span className="block h-12 px-4 leading-[3rem] font-display text-base font-semibold text-content truncate">{project.title}</span>
      </button>
    </motion.div>
  );
};

/**
 * Roue pilotée par le scroll : la position suit le défilement
 * en continu, lissée par un ressort. Changer de filtre replie les cartes en pile
 * mélangée puis les redéploie.
 */
const ProjectFan: React.FC<{
  projects: Project[];
  /** Nombre total de projets : fixe la hauteur de la piste, pour que filtrer ne fasse pas sauter la page */
  total: number;
  header: React.ReactNode;
  onOpen: (p: Project, el: HTMLButtonElement) => void;
}> = ({ projects, total, header, onOpen }) => {
  const { t } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [cardW, setCardW] = useState(360);
  const n = projects.length;
  const nRef = useRef(n);
  nRef.current = n;
  const ids = projects.map((p) => p.id).join('|');

  useEffect(() => {
    const update = () => {
      const { innerWidth: w, innerHeight: h } = window;
      // Écran peu haut : carte plus petite, pour laisser voir ses voisines
      setCardW(w < 640 ? Math.min(280, h * 0.34) : w < 1024 ? 360 : Math.max(280, Math.min(460, (h - 290) * 0.85)));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const raw = useTransform(scrollYProgress, (p) => p * Math.max(nRef.current - 1, 0));
  const pos = useSpring(raw, { stiffness: 140, damping: 26, mass: 0.5 });
  useMotionValueEvent(pos, 'change', (v) => setActive(Math.min(nRef.current - 1, Math.max(0, Math.round(v)))));

  // Pile ↔ roue
  const spread = useMotionValue(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Nouveau jeu de cartes : recaler la position, replier puis redéployer
    pos.jump(raw.get());
    const fold = animate(spread, 0, { duration: 0.22, ease: 'easeIn' });
    const timer = window.setTimeout(() => animate(spread, 1, { type: 'spring', stiffness: 120, damping: 16 }), 320);
    return () => {
      fold.stop();
      window.clearTimeout(timer);
    };
  }, [ids, pos, raw, spread]);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track || n < 2) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const range = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (range * Math.min(Math.max(i, 0), n - 1)) / (n - 1), behavior: 'smooth' });
  };

  const current = projects[Math.min(active, n - 1)];
  const navBtn =
    'w-11 h-11 inline-flex items-center justify-center rounded-full border border-border-strong text-content-muted hover:border-accent hover:text-accent transition-colors disabled:opacity-30 disabled:pointer-events-none';

  return (
    <div ref={trackRef} style={{ height: `${100 + Math.max(total - 1, 0) * 24}vh` }} className="relative -mt-16 lg:mt-0">
      <div className="sticky top-0 h-[100svh] flex flex-col justify-center overflow-hidden pt-16">
        <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12">
          {/* En-tête + filtre épinglés avec les cartes (grand écran) */}
          <div className="hidden lg:block">{header}</div>

          <div className="grid lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] gap-4 lg:gap-12 items-center">
            {/* Texte de la carte de face */}
            <div className="order-2 lg:order-1" aria-live="polite">
              <p className="font-mono text-xs tabular-nums text-content-faint">
                {String(Math.min(active, n - 1) + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
              </p>
              {/* Entrée seule, sans animation de sortie : en défilement rapide, attendre la sortie laissait un ancien projet affiché */}
              {current && (
                <motion.div
                  key={current.id}
                  className="min-h-[13rem] lg:min-h-[16rem]"
                  initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.25, ease: EASE }}
                >
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-content">{current.title}</h3>
                  <p className="mt-1 text-sm text-content-faint">
                    {current.context}
                    {current.status && <span className="ml-2 text-accent">· {current.status}</span>}
                  </p>
                  <p className="mt-3 text-sm sm:text-base text-content-muted leading-relaxed">{current.summary}</p>
                  {current.techStack.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={t.projects.stack}>
                      {current.techStack.map((tech) => (
                        <li key={tech} className="px-2.5 py-1 rounded-md text-xs bg-accent/10 text-accent">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
              <div className="mt-5 flex items-center gap-3">
                <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label={t.projectsUi.prev} className={navBtn}>
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => goTo(active + 1)} disabled={active >= n - 1} aria-label={t.projectsUi.next} className={navBtn}>
                  <ArrowDown className="w-4 h-4" />
                </button>
                {current && (
                  <button
                    type="button"
                    onClick={(e) => onOpen(current, e.currentTarget)}
                    aria-haspopup="dialog"
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-action text-on-action text-sm font-medium hover:opacity-90 transition-opacity"
                  >
                    {t.projectsUi.open}
                  </button>
                )}
              </div>
              <p className="hidden sm:block mt-3 text-xs text-content-faint">{t.projectsUi.ringHint}</p>
            </div>

            {/* Roue de cartes, fondue en haut et en bas */}
            <div className="order-1 lg:order-2 relative -mx-5 sm:mx-0 h-[40vh] sm:h-[46vh] lg:h-[calc(100vh-17rem)] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]">
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-[calc(50%-1.25rem)] lg:left-[42%] -translate-y-1/2 rounded-full border border-border/15"
                style={{ width: wheelRadius(cardW) * 2, height: wheelRadius(cardW) * 2 }}
              />
              <AnimatePresence>
                {projects.map((p, i) => (
                  <FanCard
                    key={p.id}
                    project={p}
                    index={i}
                    pos={pos}
                    spread={spread}
                    width={cardW}
                    isFront={i === active}
                    onClick={(el) => (i === active ? onOpen(p, el) : goTo(i))}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Grille simple (reduced motion, téléphone couché) */
const ProjectGrid: React.FC<{ projects: Project[]; onOpen: (p: Project, el: HTMLButtonElement) => void }> = ({ projects, onOpen }) => (
  <ul className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
    {projects.map((project) => (
      <li key={project.id}>
        <button type="button" onClick={(e) => onOpen(project, e.currentTarget)} aria-haspopup="dialog" className="group block w-full text-left">
          <Thumb project={project} className="w-full aspect-[16/10] rounded-xl border border-border/10 group-hover:border-accent/40 transition-colors" />
          <span className="mt-4 block font-display text-xl font-semibold text-content group-hover:text-accent transition-colors">{project.title}</span>
          <span className="block mt-1 text-xs text-content-faint">{project.context}</span>
          <span className="block mt-2 text-sm text-content-muted leading-relaxed">{project.summary}</span>
        </button>
      </li>
    ))}
  </ul>
);

const Projects: React.FC = () => {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const short = useShortScreen(560);
  const flat = reduced || short; // grille au lieu de la roue
  const projects = useMemo(() => getProjects(lang), [lang]);
  const [filter, setFilter] = useState<Filter>('all');
  const { openId, openProject, closeProject: close } = useProjects();

  const options: FilterOption<Filter>[] = [
    { value: 'all', label: t.projects.filters.all, icon: Layers, count: projects.length },
    ...(['cyber', 'dev', 'engineering'] as ProjectCategory[]).map((c) => ({
      value: c as Filter,
      label: t.projects.filters[c],
      icon: categoryIcon[c],
      count: projects.filter((p) => p.category === c).length,
    })),
  ];

  const visible = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
  const open = projects.find((p) => p.id === openId) ?? null;

  const onOpen = (p: Project, el: HTMLButtonElement) => openProject(p.id, el);

  const header = (
    <SectionHeader
      title={t.projects.title}
      lead={t.projects.lead}
      className="mb-6"
      aside={<FilterPills options={options} value={filter} onChange={setFilter} label={t.projectsUi.arc} className="lg:justify-end lg:shrink-0" />}
    />
  );

  return (
    <section id="projects" className="pt-24 pb-12">
      {/* Petits écrans et grille : en-tête au-dessus ; grand écran : épinglé avec la roue */}
      <div className={`max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 ${flat ? '' : 'lg:hidden'}`}>{header}</div>

      {flat ? <ProjectGrid projects={visible} onOpen={onOpen} /> : <ProjectFan projects={visible} total={projects.length} header={header} onOpen={onOpen} />}

      <AnimatePresence>
        {open && (
          <SidePanel key={open.id} labelledBy={`panel-title-${open.id}`} closeLabel={t.projectsUi.close} onClose={close}>
            <Thumb project={open} className="w-full aspect-[16/10] rounded-xl border border-border/10" />
            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="text-content-faint">{open.context}</span>
              {open.status && <span className="px-2 py-0.5 rounded border border-accent/40 text-accent text-xs">{open.status}</span>}
            </div>
            <h3 id={`panel-title-${open.id}`} className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-content">
              {open.title}
            </h3>
            <p className="mt-3 text-lg text-content-muted">{open.summary}</p>
            <div className="my-8 h-px bg-border/10" />
            <ProjectDetail project={open} />
          </SidePanel>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
