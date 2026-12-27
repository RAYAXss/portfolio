import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { Github, ExternalLink, FileText, Play, Shield, Code2, DraftingCompass, Bone, Footprints, Glasses, Bot, Layers, ArrowUp, ArrowDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useShortScreen } from '../../hooks/useShortScreen';
import { useProjects } from '../../hooks/useProjects';
import { getProjects } from '../../data/projects';
import { categoryHue } from '../../data/domains';
import type { Project, ProjectCategory, ProjectLinkKind, ProjectSpecialty } from '../../types/project';
import SectionHeader from '../ui/SectionHeader';
import FilterPills from '../ui/FilterPills';
import type { FilterOption } from '../ui/FilterPills';
import SidePanel from '../ui/SidePanel';

/* ─────────────────────────────────────────────
   Projets : un filtre à deux niveaux (domaine, puis spécialité) reste épinglé avec les cartes,
   posées sur une roue verticale qui tourne au rythme du défilement (section collante).
   Son axe est à droite : les cartes, toujours droites, montent en s'éloignant du texte,
   qui n'est jamais recouvert. Changer de filtre mélange les cartes en pile avant de les redéployer.
   La carte de face s'ouvre dans un panneau qui glisse depuis la droite.
   Reduced motion : grille simple, sans anneau ni section collante.
───────────────────────────────────────────── */

type CategoryFilter = 'all' | ProjectCategory;
type SpecialtyFilter = 'all' | ProjectSpecialty;

const CATEGORIES: ProjectCategory[] = ['cyber', 'mechanical', 'dev'];

const EASE = [0.16, 1, 0.3, 1] as const;

const categoryIcon: Record<ProjectCategory, LucideIcon> = {
  cyber: Shield,
  dev: Code2,
  mechanical: DraftingCompass,
};

/** Projets sans capture : une icône qui dit de quoi il s'agit */
const projectIcon: Record<string, LucideIcon> = {
  'hip-prosthesis': Bone,
  'prosthetic-foot': Footprints,
  'vr-unity': Glasses,
  nao: Bot,
};

const hueStyle = (category: ProjectCategory) => ({ '--hue': `var(${categoryHue[category]})` }) as React.CSSProperties;

const linkIcon: Record<ProjectLinkKind, LucideIcon> = {
  code: Github,
  demo: Play,
  report: FileText,
  profile: ExternalLink,
};

/** Vignette : capture du projet, ou à défaut une planche quadrillée à la couleur du domaine */
const Thumb: React.FC<{ project: Project; className?: string }> = ({ project, className = '' }) => {
  const { category } = project.domains[0];
  const Icon = projectIcon[project.id] ?? categoryIcon[category];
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
        <span className="relative flex items-center justify-center w-full h-full blueprint" style={hueStyle(category)}>
          <Icon className="relative w-1/4 h-auto text-[rgb(var(--hue))]" strokeWidth={1} aria-hidden="true" />
        </span>
      )}
    </span>
  );
};

/** Domaines d'un projet, chacun avec ses spécialités */
const Domains: React.FC<{ project: Project; className?: string }> = ({ project, className = '' }) => {
  const { t } = useLanguage();
  return (
    <ul className={`space-y-1.5 ${className}`} aria-label={t.projectsUi.domains}>
      {project.domains.map(({ category, specialties }) => {
        const Icon = categoryIcon[category];
        return (
          <li key={category} className="flex gap-2.5 text-sm leading-snug" style={hueStyle(category)}>
            <Icon className="mt-px w-4 h-4 shrink-0 text-[rgb(var(--hue))]" aria-hidden="true" />
            <span className="text-content-muted">
              <span className="font-medium text-content">{t.projects.filters[category]}</span>
              {' : '}
              {specialties.map((s) => t.projects.specialties[s]).join(', ')}
            </span>
          </li>
        );
      })}
    </ul>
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
  // Carte hors champ : retirée du rendu, sinon le téléphone compose les 15 à chaque image
  const display = useTransform(opacity, (o) => (o > 0 ? 'block' : 'none'));
  const zIndex = useTransform(pos, (v) => 100 - Math.round(Math.abs(index - v) * 10));

  return (
    <motion.div
      className="absolute left-[calc(50%-1.25rem)] lg:left-[42%] top-1/2"
      style={{ width, marginLeft: -width / 2, marginTop: -cardHeight(width) / 2, x, y, scale, opacity, zIndex, display }}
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
        <span className="flex items-center gap-2 h-12 px-4">
          <span className="flex-1 min-w-0 font-display text-base font-semibold text-content truncate">{project.title}</span>
          {project.domains.map(({ category }) => {
            const Icon = categoryIcon[category];
            return <Icon key={category} style={hueStyle(category)} className="w-4 h-4 shrink-0 text-[rgb(var(--hue))]" />;
          })}
        </span>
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
  header: React.ReactNode;
  filters: React.ReactNode;
  onOpen: (p: Project, el: HTMLButtonElement) => void;
}> = ({ projects, header, filters, onOpen }) => {
  const { t } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [cardW, setCardW] = useState(360);
  const n = projects.length;
  const nRef = useRef(n);
  nRef.current = n;
  const ids = projects.map((p) => p.id).join('|');

  // La carte prend les deux tiers de la hauteur laissée à la roue : ses voisines restent visibles
  useEffect(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const update = () => {
      const w = window.innerWidth;
      // 0.78 : l'axe est à 42 % de la largeur, au-delà la carte serait coupée à gauche
      const max = Math.min(w < 640 ? 280 : w < 1024 ? 360 : w < 1536 ? 460 : 660, wheel.clientWidth * 0.78);
      setCardW(Math.round(Math.min(max, Math.max(150, (wheel.clientHeight * 0.66 - 48) / 0.625))));
    };
    const ro = new ResizeObserver(update);
    ro.observe(wheel);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const raw = useTransform(scrollYProgress, (p) => p * Math.max(nRef.current - 1, 0));
  const pos = useSpring(raw, { stiffness: 140, damping: 26, mass: 0.5 });
  useMotionValueEvent(pos, 'change', (v) => setActive(Math.min(nRef.current - 1, Math.max(0, Math.round(v)))));

  // Pile ↔ roue
  const spread = useMotionValue(1);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Nouveau jeu de cartes : la section change de hauteur. Revenir à la première carte
    // évite de se retrouver plus bas dans la page, puis replier et redéployer.
    const top = trackRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: top + window.scrollY, behavior: 'instant' });
    pos.jump(0);
    setActive(0);
    const fold = animate(spread, 0, { duration: 0.22, ease: 'easeIn' });
    const timer = window.setTimeout(() => animate(spread, 1, { type: 'spring', stiffness: 120, damping: 16 }), 320);
    return () => {
      fold.stop();
      window.clearTimeout(timer);
    };
  }, [ids, pos, spread]);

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
    <div ref={trackRef} style={{ height: `${100 + Math.max(n - 1, 0) * 24}vh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="relative max-w-page h-full mx-auto px-5 sm:px-8 lg:px-12 pt-[4.75rem] lg:pt-24 pb-5 flex flex-col">
          {/* Titre épinglé avec les cartes (grand écran) ; le filtre l'est partout */}
          <div className="hidden lg:block shrink-0">{header}</div>
          <div className="lg:hidden shrink-0">{filters}</div>

          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] gap-4 lg:gap-12 lg:items-center">
            {/* Texte de la carte de face */}
            <div className="order-2 lg:order-1 shrink-0" aria-live="polite">
              <p className="font-mono text-xs tabular-nums text-content-faint">
                {String(Math.min(active, n - 1) + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
              </p>
              {/* Entrée seule, sans animation de sortie : en défilement rapide, attendre la sortie laissait un ancien projet affiché */}
              {current && (
                <motion.div
                  key={current.id}
                  className="min-h-[14.5rem] sm:min-h-[12rem] lg:min-h-[17rem]"
                  initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.25, ease: EASE }}
                >
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl 2xl:text-5xl font-bold tracking-[-0.025em] text-content">{current.title}</h3>
                  <p className="mt-1 text-sm text-content-faint">
                    {current.context}
                    {current.status && <span className="ml-2 text-accent">· {current.status}</span>}
                  </p>
                  <p className="mt-3 text-sm sm:text-base 2xl:text-lg text-content-muted leading-relaxed">{current.summary}</p>
                  <Domains project={current} className="mt-4" />
                  {current.techStack.length > 0 && (
                    <ul className="mt-4 hidden sm:flex flex-wrap gap-1.5" aria-label={t.projects.stack}>
                      {current.techStack.map((tech) => (
                        <li key={tech} className="px-2.5 py-1 rounded-md text-xs bg-accent/10 text-accent">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
              <div className="mt-4 lg:mt-5 flex items-center gap-3">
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
              <p className="hidden lg:block mt-3 text-xs text-content-faint">{t.projectsUi.ringHint}</p>
            </div>

            {/* Roue de cartes, fondue en haut et en bas */}
            <div
              ref={wheelRef}
              className="order-1 lg:order-2 relative -mx-5 sm:mx-0 flex-1 min-h-0 lg:h-full overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]"
            >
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
  <ul className="max-w-page mx-auto px-5 sm:px-8 lg:px-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
    {projects.map((project) => (
      <li key={project.id}>
        <button type="button" onClick={(e) => onOpen(project, e.currentTarget)} aria-haspopup="dialog" className="group block w-full text-left">
          <Thumb project={project} className="w-full aspect-[16/10] rounded-xl border border-border/10 group-hover:border-accent/40 transition-colors" />
          <span className="mt-4 block font-display text-xl font-semibold text-content group-hover:text-accent transition-colors">{project.title}</span>
          <span className="block mt-1 text-xs text-content-faint">{project.context}</span>
          <span className="block mt-2 text-sm text-content-muted leading-relaxed">{project.summary}</span>
        </button>
        <Domains project={project} className="mt-3" />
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
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [specialty, setSpecialty] = useState<SpecialtyFilter>('all');
  const { openId, openProject, closeProject: close } = useProjects();

  const inCategory = useMemo(
    () => (category === 'all' ? projects : projects.filter((p) => p.domains.some((d) => d.category === category))),
    [projects, category],
  );
  const visible = useMemo(
    () => (specialty === 'all' ? inCategory : inCategory.filter((p) => p.domains.some((d) => d.category === category && d.specialties.includes(specialty)))),
    [inCategory, category, specialty],
  );

  const categoryOptions: FilterOption<CategoryFilter>[] = [
    { value: 'all', label: t.projects.filters.all, short: t.projects.filtersShort.all, icon: Layers, count: projects.length },
    ...CATEGORIES.map((c) => ({
      value: c,
      label: t.projects.filters[c],
      short: t.projects.filtersShort[c],
      icon: categoryIcon[c],
      hue: categoryHue[c],
      count: projects.filter((p) => p.domains.some((d) => d.category === c)).length,
    })),
  ];

  // Spécialités présentes dans le domaine choisi, les plus fréquentes d'abord
  const specialtyCounts = new Map<ProjectSpecialty, number>();
  if (category !== 'all') {
    for (const p of inCategory) for (const d of p.domains) if (d.category === category) for (const s of d.specialties) specialtyCounts.set(s, (specialtyCounts.get(s) ?? 0) + 1);
  }
  const specialtyOptions: FilterOption<SpecialtyFilter>[] = category === 'all' ? [] : [
    { value: 'all', label: t.projectsUi.detailAll, hue: categoryHue[category] },
    ...[...specialtyCounts].sort((a, b) => b[1] - a[1]).map(([s, count]) => ({ value: s, label: t.projects.specialties[s], count, hue: categoryHue[category] })),
  ];

  const open = projects.find((p) => p.id === openId) ?? null;

  const onOpen = (p: Project, el: HTMLButtonElement) => openProject(p.id, el);

  const filters = (
    <div className="space-y-2">
      <FilterPills
        options={categoryOptions}
        value={category}
        onChange={(c) => {
          setCategory(c);
          setSpecialty('all');
        }}
        label={t.projectsUi.arc}
        mobile="segmented"
        className="lg:justify-end"
      />
      {/* Hauteur réservée : choisir un domaine ne décale pas les cartes */}
      <div className="min-h-[44px] sm:min-h-[38px] flex items-center lg:justify-end">
        {category === 'all' ? (
          <p className="text-xs text-content-muted">{t.projectsUi.detailHint}</p>
        ) : (
          <motion.div
            key={category}
            className="min-w-0 w-full"
            initial={reduced ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <FilterPills
              options={specialtyOptions}
              value={specialty}
              onChange={setSpecialty}
              label={t.projectsUi.detail.replace('{domain}', t.projects.filters[category])}
              mobile="scroll"
              className="-mx-5 px-5 sm:mx-0 sm:px-0 lg:justify-end"
            />
          </motion.div>
        )}
      </div>
    </div>
  );

  const header = (
    <SectionHeader
      title={t.projects.title}
      lead={t.projects.lead}
      className="!mb-0 lg:!mb-6"
      wire={false}
      aside={<div className={flat ? '' : 'hidden lg:block'}>{filters}</div>}
    />
  );

  return (
    <section id="projects" className="pt-24 pb-12">
      {/* Petits écrans et grille : en-tête au-dessus ; grand écran : épinglé avec la roue */}
      <div className={`max-w-page mx-auto px-5 sm:px-8 lg:px-12 ${flat ? 'mb-8' : 'lg:hidden'}`}>{header}</div>

      {flat ? <ProjectGrid projects={visible} onOpen={onOpen} /> : <ProjectFan projects={visible} header={header} filters={filters} onOpen={onOpen} />}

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
            <Domains project={open} className="mt-5" />
            <div className="my-8 h-px bg-border/10" />
            <ProjectDetail project={open} />
          </SidePanel>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
