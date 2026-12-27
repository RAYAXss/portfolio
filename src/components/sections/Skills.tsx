import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { ShieldCheck, Bug, Database, ClipboardList, X, ArrowDownRight, ArrowUpRight, GraduationCap, Building2, FolderGit2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useParcours } from '../../hooks/useParcours';
import { useProjects } from '../../hooks/useProjects';
import { getExperiences } from '../../data/experiences';
import { getProjects } from '../../data/projects';
import { proofsForSkill, skillProjects } from '../../data/skillLinks';
import type { ProofId } from '../../data/skillLinks';
import { skillGroupHue } from '../../data/domains';
import SectionHeader from '../ui/SectionHeader';

/* ─────────────────────────────────────────────
   Compétences : un tableau de câblage. À gauche, les compétences par domaine (la GRC d'abord,
   c'est le métier) ; à droite, les endroits où elles ont servi (expériences, école, projets).
   Les câbles relient les deux, à la couleur du domaine. Choisir une compétence suit ses câbles
   et allume les expériences liées plus bas (ParcoursContext) ; choisir un lieu fait l'inverse.
   Téléphone : pas de câbles, les lieux s'affichent sous chaque domaine.
───────────────────────────────────────────── */

const groupIcons: Record<string, LucideIcon> = {
  grc: ShieldCheck,
  tech: Bug,
  data: Database,
  pm: ClipboardList,
};

const EASE = [0.16, 1, 0.3, 1] as const;

type Selection = { kind: 'skill'; id: string } | { kind: 'proof'; id: ProofId };

interface Proof {
  id: ProofId;
  name: string;
  detail: string;
  icon: LucideIcon;
  experienceId?: number;
}

/** Positions mesurées dans le tableau, en px */
interface Geometry {
  edge: number; // bord droit de la colonne des compétences
  groups: Record<string, number>;
  skills: Record<string, { x: number; y: number }>;
  proofs: Record<string, { x: number; y: number }>;
}

const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const bend = (x2 - x1) * 0.55;
  return `C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
};

const hueStyle = (group: string) => ({ '--hue': `var(${skillGroupHue[group]})` }) as React.CSSProperties;

const Skills: React.FC = () => {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const { skill, setSkill, focusExperience } = useParcours();
  const { openProject } = useProjects();
  const groups = t.skills.groups;

  const [proof, setProof] = useState<ProofId | null>(null);
  const [hover, setHover] = useState<Selection | null>(null);
  const pinned: Selection | null = skill ? { kind: 'skill', id: skill } : proof ? { kind: 'proof', id: proof } : null;
  const active = hover ?? pinned;

  const proofs = useMemo<Proof[]>(() => {
    const experiences = getExperiences(lang).map(
      (e): Proof => ({ id: `exp-${e.id}`, name: e.company, detail: e.title, icon: Building2, experienceId: e.id }),
    );
    // L'école en 2e : elle est en cours, comme la première expérience
    experiences.splice(1, 0, { id: 'esiea', name: 'ESIEA', detail: t.skillsLinks.school, icon: GraduationCap });
    return [...experiences, { id: 'projects', name: t.skillsLinks.projects, detail: t.skillsLinks.projectsDetail, icon: FolderGit2 }];
  }, [lang, t]);
  const projectTitles = useMemo(() => new Map(getProjects(lang).map((p) => [p.id, p.title])), [lang]);

  /** Tous les liens compétence → lieu */
  const links = useMemo(
    () => groups.flatMap((g) => g.items.flatMap((s) => proofsForSkill(s.id).map((p) => ({ group: g.id, skill: s.id, proof: p })))),
    [groups],
  );
  const isLit = (l: { skill: string; proof: ProofId }) => !!active && (active.kind === 'skill' ? l.skill === active.id : l.proof === active.id);
  const litLinks = links.filter(isLit);
  const litSkills = new Set(litLinks.map((l) => l.skill));
  const litProofs = new Set(litLinks.map((l) => l.proof));
  const activeSkill = active?.kind === 'skill' ? active.id : null;
  const activeGroup = groups.find((g) => g.items.some((i) => i.id === activeSkill));

  // Câbles au repos : un par couple domaine → lieu, plus épais s'il porte plus de compétences
  const trunks = useMemo(() => {
    const map = new Map<string, { group: string; proof: ProofId; count: number }>();
    for (const l of links) {
      const key = `${l.group}:${l.proof}`;
      const trunk = map.get(key);
      if (trunk) trunk.count++;
      else map.set(key, { group: l.group, proof: l.proof, count: 1 });
    }
    return [...map];
  }, [links]);

  /* ── Mesure du tableau ── */
  const boardRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLElement>());
  const register = (key: string) => (el: HTMLElement | null) => {
    if (el) nodes.current.set(key, el);
    else nodes.current.delete(key);
  };
  const [geo, setGeo] = useState<Geometry | null>(null);

  const measure = useCallback(() => {
    const board = boardRef.current;
    const column = columnRef.current;
    if (!board || !column) return;
    const origin = board.getBoundingClientRect();
    const next: Geometry = { edge: column.getBoundingClientRect().right - origin.left, groups: {}, skills: {}, proofs: {} };
    nodes.current.forEach((el, key) => {
      const r = el.getBoundingClientRect();
      const y = r.top - origin.top + r.height / 2;
      const [kind, id] = key.split(/:(.*)/);
      if (kind === 'group') next.groups[id] = y;
      else if (kind === 'skill') next.skills[id] = { x: r.right - origin.left, y };
      else next.proofs[id] = { x: r.left - origin.left, y };
    });
    setGeo(next);
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (boardRef.current) ro.observe(boardRef.current);
    if (columnRef.current) ro.observe(columnRef.current);
    // La police d'affichage change la largeur des libellés
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure, lang]);

  const drawn = useInView(boardRef, { once: true, amount: 0.3 });
  const onScreen = useInView(boardRef);

  /* ── Sélection ── */
  const toggleSkill = (id: string) => {
    setProof(null);
    setSkill(skill === id ? null : id);
  };
  const toggleProof = (id: ProofId) => {
    setSkill(null);
    setProof(proof === id ? null : id);
  };
  const clear = () => {
    setSkill(null);
    setProof(null);
  };
  // Survol à la souris seulement : au doigt, il resterait collé après l'appui
  const hoverProps = (selection: Selection) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && setHover(selection),
    onPointerLeave: () => setHover(null),
  });

  const projectButtons = (skillId: string) =>
    (skillProjects[skillId] ?? []).map((id) => (
      <button
        key={id}
        type="button"
        onClick={(e) => openProject(id, e.currentTarget)}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-1 min-h-[44px] lg:min-h-[32px] px-3 lg:px-2.5 rounded-md border border-[rgb(var(--hue)/0.5)] bg-surface text-sm lg:text-xs text-content hover:bg-[rgb(var(--hue)/0.14)] transition-colors"
      >
        {projectTitles.get(id)}
        <ArrowUpRight className="w-3.5 h-3.5 text-[rgb(var(--hue))]" aria-hidden="true" />
      </button>
    ));

  const allSkills = groups.flatMap((g) => g.items);
  const status = pinned
    ? pinned.kind === 'skill'
      ? `${allSkills.find((s) => s.id === pinned.id)?.label} : ${proofsForSkill(pinned.id).map((id) => proofs.find((p) => p.id === id)?.name).join(', ')}`
      : `${proofs.find((p) => p.id === pinned.id)?.name} : ${allSkills.filter((s) => proofsForSkill(s.id).includes(pinned.id as ProofId)).map((s) => s.label).join(', ')}`
    : '';

  return (
    <section id="skills" className="py-24">
      <div className="max-w-page mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeader title={t.skills.title} lead={t.skills.lead} wire={false} className="lg:!mb-9" />
        <p className="sr-only" aria-live="polite">{status}</p>

        <div ref={boardRef} className="relative lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-28 xl:gap-x-36 2xl:grid-cols-[minmax(0,1fr)_25rem] 2xl:gap-x-52">
          {/* Câbles */}
          {geo && (
            <svg className="hidden lg:block absolute inset-0 w-full h-full overflow-visible pointer-events-none" fill="none" aria-hidden="true">
              {trunks.map(([key, { group, proof: p, count }], i) => {
                const from = geo.groups[group];
                const to = geo.proofs[p];
                if (from === undefined || !to) return null;
                const d = `M ${geo.edge} ${from} ${curve(geo.edge, from, to.x, to.y)}`;
                return (
                  <g key={key} style={hueStyle(group)} className={`transition-opacity duration-300 ${active ? 'opacity-[0.14]' : ''}`}>
                    <motion.path
                      d={d}
                      stroke="rgb(var(--hue))"
                      strokeOpacity={0.55}
                      strokeWidth={1 + Math.min(count, 6) * 0.35}
                      strokeLinecap="round"
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={drawn ? { pathLength: 1 } : undefined}
                      transition={{ duration: 0.9, delay: 0.15 + i * 0.05, ease: EASE }}
                    />
                    {!reduced && drawn && !active && (
                      <path
                        d={d}
                        pathLength={1}
                        className="cable-pulse"
                        stroke="rgb(var(--hue))"
                        strokeWidth={3}
                        strokeLinecap="round"
                        style={{ '--pulse-duration': `${4 + (i % 4)}s`, '--pulse-delay': `${1.6 + i * 0.55}s`, animationPlayState: onScreen ? 'running' : 'paused' } as React.CSSProperties}
                      />
                    )}
                  </g>
                );
              })}
              {litLinks.map((l) => {
                const from = geo.skills[l.skill];
                const to = geo.proofs[l.proof];
                if (!from || !to) return null;
                return (
                  <motion.path
                    key={`${l.skill}:${l.proof}`}
                    // Le câble passe derrière les autres compétences de la ligne, puis rejoint le lieu
                    d={`M ${from.x} ${from.y} L ${geo.edge} ${from.y} ${curve(geo.edge, from.y, to.x, to.y)}`}
                    style={hueStyle(l.group)}
                    stroke="rgb(var(--hue))"
                    strokeWidth={2}
                    strokeLinecap="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                );
              })}
            </svg>
          )}

          {/* Domaines et compétences */}
          <div ref={columnRef} className="relative space-y-12 lg:space-y-8">
            {groups.map((g) => {
              const Icon = groupIcons[g.id] ?? ShieldCheck;
              const main = g.id === 'grc';
              const groupProofs = proofs.filter((p) => links.some((l) => l.group === g.id && l.proof === p.id));
              // Téléphone : la compétence choisie dans ce domaine réduit la liste à ses propres lieux
              const chosen = skill && g.items.some((i) => i.id === skill) ? skill : null;
              const shown = chosen ? groupProofs.filter((p) => proofsForSkill(chosen).includes(p.id)) : groupProofs;
              return (
                <div key={g.id} style={hueStyle(g.id)}>
                  <h3 ref={register(`group:${g.id}`)} className="flex items-center gap-3">
                    <Icon className={`shrink-0 text-[rgb(var(--hue))] ${main ? 'w-8 h-8' : 'w-5 h-5'}`} strokeWidth={main ? 1.6 : 2} aria-hidden="true" />
                    <span className={`font-display font-semibold text-content ${main ? 'text-3xl md:text-4xl tracking-[-0.03em]' : 'text-xl tracking-[-0.01em]'}`}>
                      {g.title}
                    </span>
                    {/* Sortie du domaine : les câbles partent d'ici */}
                    <span className="hidden lg:flex flex-1 items-center" aria-hidden="true">
                      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[rgb(var(--hue)/0.6)]" />
                      <span className="w-2 h-2 -mr-1 rounded-full bg-[rgb(var(--hue))]" />
                    </span>
                  </h3>
                  <p className={`mt-2 text-content-muted ${main ? 'text-base md:text-lg' : 'text-sm md:text-base'}`}>{g.role}</p>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {g.items.map((item) => {
                      const on = litSkills.has(item.id);
                      return (
                        <li key={item.id}>
                          <button
                            ref={register(`skill:${item.id}`)}
                            type="button"
                            onClick={() => toggleSkill(item.id)}
                            {...hoverProps({ kind: 'skill', id: item.id })}
                            aria-pressed={skill === item.id}
                            className={`relative inline-flex items-center min-h-[44px] lg:min-h-[38px] rounded-md border bg-surface-2 transition-colors duration-200 ${
                              main ? 'px-4 text-base font-medium' : 'px-3 text-sm'
                            } ${on ? 'border-[rgb(var(--hue))] text-content' : 'border-border/10 text-content-muted hover:text-content'}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`absolute inset-0 rounded-[5px] bg-[rgb(var(--hue)/0.2)] origin-left transition-transform duration-300 ease-out ${on ? 'scale-x-100' : 'scale-x-0'}`}
                            />
                            <span className="relative">{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Téléphone et tablette : les lieux, sans câbles */}
                  <div className="lg:hidden mt-5">
                    <p className="text-sm text-content-faint">{t.skillsLinks.proofs}</p>
                    <motion.div
                      key={chosen ?? 'all'}
                      initial={reduced ? false : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="mt-2 flex flex-wrap items-center gap-2"
                    >
                      {shown.map((p) => {
                        const { experienceId } = p;
                        if (experienceId !== undefined) {
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => focusExperience(experienceId)}
                              aria-label={`${t.skillsLinks.see} : ${p.name}`}
                              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-md border border-[rgb(var(--hue)/0.5)] text-sm text-content"
                            >
                              {p.name}
                              <ArrowDownRight className="w-3.5 h-3.5 text-[rgb(var(--hue))]" aria-hidden="true" />
                            </button>
                          );
                        }
                        if (p.id === 'projects' && chosen) return <React.Fragment key={p.id}>{projectButtons(chosen)}</React.Fragment>;
                        return (
                          <span key={p.id} className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-sm text-content-muted">
                            <p.icon className="w-4 h-4 text-[rgb(var(--hue))]" aria-hidden="true" />
                            {p.name}
                          </span>
                        );
                      })}
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Lieux de pratique (grand écran) */}
          <div className="relative hidden lg:block self-center">
            <div className="flex items-center justify-between h-11 mb-3">
              <h3 className="font-display text-xl font-semibold tracking-[-0.01em] text-content">{t.skillsLinks.proofs}</h3>
              {pinned && (
                <button type="button" onClick={clear} className="inline-flex items-center gap-1 min-h-[36px] text-sm text-content-muted hover:text-content transition-colors">
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.skillsLinks.clear}
                </button>
              )}
            </div>
            <ul className="space-y-2.5">
              {proofs.map((p) => {
                const { id, name, detail, icon: Icon, experienceId } = p;
                const on = litProofs.has(id);
                const count = new Set(links.filter((l) => l.proof === id).map((l) => l.skill)).size;
                return (
                  <li
                    key={id}
                    ref={register(`proof:${id}`)}
                    style={activeGroup ? hueStyle(activeGroup.id) : ({ '--hue': 'var(--accent)' } as React.CSSProperties)}
                    {...hoverProps({ kind: 'proof', id })}
                    className={`relative flex items-stretch rounded-lg border bg-surface-2 transition-colors duration-200 ${on ? 'border-[rgb(var(--hue))]' : 'border-border/10 hover:border-border/30'}`}
                  >
                    <button type="button" onClick={() => toggleProof(id)} aria-pressed={proof === id} className="flex-1 min-w-0 flex items-center gap-3 pl-4 pr-2 py-2.5 text-left rounded-lg">
                      <Icon className={`w-4 h-4 shrink-0 transition-colors ${on ? 'text-[rgb(var(--hue))]' : 'text-content-faint'}`} aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-content truncate">{name}</span>
                        <span className="block text-xs text-content-muted truncate">{detail}</span>
                      </span>
                      <span className="sr-only">{count === 1 ? t.skillsLinks.countOne : t.skillsLinks.count.replace('{n}', String(count))}</span>
                      <span className="ml-auto font-mono text-xs tabular-nums text-content-faint" aria-hidden="true">{count}</span>
                    </button>
                    {experienceId !== undefined && (
                      <button
                        type="button"
                        onClick={() => focusExperience(experienceId)}
                        aria-label={`${t.skillsLinks.see} : ${name}`}
                        title={t.skillsLinks.see}
                        className="w-11 shrink-0 inline-flex items-center justify-center rounded-lg text-content-faint hover:text-content transition-colors"
                      >
                        <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {/* Projets liés à la compétence, sous la colonne : rien ne se décale */}
            <AnimatePresence>
              {activeSkill && activeGroup && skillProjects[activeSkill] && (
                <motion.div
                  key={activeSkill}
                  style={hueStyle(activeGroup.id)}
                  className="absolute top-full inset-x-0 mt-3 flex flex-wrap gap-1.5"
                  initial={reduced ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {projectButtons(activeSkill)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
