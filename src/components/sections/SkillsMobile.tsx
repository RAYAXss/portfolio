import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useParcours } from '../../hooks/useParcours';
import { useProjects } from '../../hooks/useProjects';
import { proofsForSkill, shortCompany, skillProjects } from '../../data/skillLinks';
import type { ProofId } from '../../data/skillLinks';
import { skillGroupHue } from '../../data/domains';
import FilterPills from '../ui/FilterPills';

/* ─────────────────────────────────────────────
   Compétences sur téléphone et tablette : le même tableau de câblage que sur ordinateur,
   un domaine à la fois. Changer de domaine rebranche les câbles ; toucher une compétence
   ou un lieu ne garde que ses câbles et propose la suite (expérience, projets).
───────────────────────────────────────────── */

const EASE = [0.16, 1, 0.3, 1] as const;

interface Props {
  proofs: { id: ProofId; name: string; experienceId?: number }[];
  projectTitles: Map<string, string>;
  icons: Record<string, LucideIcon>;
}

type Point = { x: number; y: number };

const SkillsMobile: React.FC<Props> = ({ proofs, projectTitles, icons }) => {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const { skill, setSkill, focusExperience } = useParcours();
  const { openProject } = useProjects();
  const groups = t.skills.groups;
  const [groupId, setGroupId] = useState(groups[0].id);
  const [proof, setProof] = useState<ProofId | null>(null);

  // Compétence choisie ailleurs (Expériences) : montrer son domaine
  useEffect(() => {
    if (!skill) return;
    setProof(null);
    const owner = groups.find((g) => g.items.some((i) => i.id === skill));
    if (owner) setGroupId(owner.id);
  }, [skill, groups]);

  const group = groups.find((g) => g.id === groupId) ?? groups[0];
  const links = group.items.flatMap((s) => proofsForSkill(s.id).map((p) => ({ skill: s.id, proof: p })));
  const places = proofs.filter((p) => links.some((l) => l.proof === p.id));
  const chosen = group.items.find((i) => i.id === skill)?.id ?? null;
  const active = chosen !== null || proof !== null;
  const isLit = (l: { skill: string; proof: ProofId }) => (chosen ? l.skill === chosen : l.proof === proof);
  const lit = active ? links.filter(isLit) : [];
  const litSkills = new Set(lit.map((l) => l.skill));
  const litProofs = new Set(lit.map((l) => l.proof));

  /* ── Mesure : bord droit des compétences, bord gauche des lieux ── */
  const boardRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLElement>());
  const register = (key: string) => (el: HTMLElement | null) => {
    if (el) nodes.current.set(key, el);
    else nodes.current.delete(key);
  };
  const [geo, setGeo] = useState<{ group: string; points: Record<string, Point> } | null>(null);
  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const origin = board.getBoundingClientRect();
    const points: Record<string, Point> = {};
    nodes.current.forEach((el, key) => {
      const r = el.getBoundingClientRect();
      points[key] = { x: (key.startsWith('skill:') ? r.right : r.left) - origin.left, y: r.top - origin.top + r.height / 2 };
    });
    setGeo({ group: groupId, points });
  }, [groupId]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (boardRef.current) ro.observe(boardRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure, lang]);

  const drawn = useInView(boardRef, { once: true, amount: 0.25 });
  const onScreen = useInView(boardRef);

  const clear = () => {
    setSkill(null);
    setProof(null);
  };

  // Suite proposée : l'expérience du lieu choisi, ou les projets de la compétence choisie
  const place = places.find((p) => p.id === proof);
  const projectIds = chosen
    ? skillProjects[chosen] ?? []
    : proof === 'projects'
      ? [...new Set(group.items.flatMap((i) => skillProjects[i.id] ?? []))]
      : [];
  const experiences = place ? [place] : chosen ? places.filter((p) => litProofs.has(p.id)) : [];
  const action =
    'inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-[rgb(var(--hue)/0.5)] bg-surface text-sm text-content active:bg-[rgb(var(--hue)/0.14)] transition-colors';

  return (
    <div style={{ '--hue': `var(${skillGroupHue[group.id]})` } as React.CSSProperties}>
      <FilterPills
        options={groups.map((g) => ({ value: g.id, label: g.title, short: g.short, icon: icons[g.id], hue: skillGroupHue[g.id] }))}
        value={group.id}
        onChange={(id) => {
          clear();
          setGroupId(id);
        }}
        label={t.skills.title}
        mobile="segmented"
      />

      <motion.div
        key={group.id}
        className="mt-6"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-content">{group.title}</h3>
        <p className="mt-1.5 text-sm sm:text-base text-content-muted">{group.role}</p>
      </motion.div>

      <div ref={boardRef} className="relative mt-5 flex justify-between gap-x-8 sm:max-w-xl">
        {geo?.group === group.id && (
          <svg key={group.id} className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" fill="none" aria-hidden="true">
            {links.map((l, i) => {
              const from = geo.points[`skill:${l.skill}`];
              const to = geo.points[`proof:${l.proof}`];
              if (!from || !to) return null;
              const bend = (to.x - from.x) * 0.55;
              const d = `M ${from.x} ${from.y} C ${from.x + bend} ${from.y}, ${to.x - bend} ${to.y}, ${to.x} ${to.y}`;
              const on = active && isLit(l);
              return (
                <g key={`${l.skill}:${l.proof}`} className={`transition-opacity duration-300 ${active && !on ? 'opacity-[0.12]' : ''}`}>
                  <motion.path
                    d={d}
                    stroke="rgb(var(--hue))"
                    strokeOpacity={on ? 1 : 0.55}
                    strokeWidth={on ? 2.5 : 1.5}
                    strokeLinecap="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={drawn ? { pathLength: 1 } : undefined}
                    transition={{ duration: 0.6, delay: 0.1 + i * 0.035, ease: EASE }}
                  />
                  {/* Signal : sur les câbles choisis, sinon sur un câble sur trois */}
                  {!reduced && drawn && (active ? on : i % 3 === 0) && (
                    <path
                      d={d}
                      pathLength={1}
                      className="cable-pulse"
                      stroke="rgb(var(--hue))"
                      strokeWidth={4}
                      strokeLinecap="round"
                      style={{
                        '--pulse-duration': active ? '1.6s' : `${2.8 + (i % 4) * 0.5}s`,
                        '--pulse-delay': active ? '0s' : `${0.8 + i * 0.25}s`,
                        animationPlayState: onScreen ? 'running' : 'paused',
                      } as React.CSSProperties}
                    />
                  )}
                </g>
              );
            })}
          </svg>
        )}

        <ul className="relative min-w-0 flex flex-col items-start">
          {group.items.map((item) => {
            const on = litSkills.has(item.id);
            return (
              // Zone tactile de 44 px, étiquette de 36 px : la liste reste compacte
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setProof(null);
                    setSkill(chosen === item.id ? null : item.id);
                  }}
                  aria-pressed={chosen === item.id}
                  className="flex items-center min-h-[44px] text-left"
                >
                  <span
                    ref={register(`skill:${item.id}`)}
                    className={`inline-flex items-center min-h-[36px] px-3 py-1 rounded-md border text-sm leading-tight transition-colors duration-200 ${
                      on ? 'border-[rgb(var(--hue))] bg-[rgb(var(--hue)/0.2)] text-content' : `border-border/10 bg-surface-2 ${active ? 'text-content-faint' : 'text-content'}`
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <ul className="relative shrink-0 flex flex-col justify-evenly gap-2" aria-label={t.skillsLinks.proofs}>
          {places.map((p) => {
            const on = litProofs.has(p.id);
            return (
              <li key={p.id}>
                <button
                  ref={register(`proof:${p.id}`)}
                  type="button"
                  onClick={() => {
                    setSkill(null);
                    setProof(proof === p.id ? null : p.id);
                  }}
                  aria-pressed={proof === p.id}
                  className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-medium text-left transition-colors duration-200 ${
                    on
                      ? 'border-[rgb(var(--hue))] bg-[rgb(var(--hue)/0.2)] text-content'
                      : `border-[rgb(var(--hue)/0.4)] bg-surface-2 ${active ? 'text-content-faint' : 'text-content'}`
                  }`}
                >
                  {(p.experienceId !== undefined && shortCompany[p.experienceId]) || p.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Hauteur réservée : choisir ne décale pas la suite de la page */}
      <div className="mt-4 min-h-[44px]">
        {active && (
          <motion.div
            key={chosen ?? proof}
            className="flex flex-wrap gap-2"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {experiences.map(({ id, name, experienceId }) =>
              experienceId === undefined ? null : (
                <button key={id} type="button" onClick={() => focusExperience(experienceId)} aria-label={`${t.skillsLinks.see} : ${name}`} className={action}>
                  {place ? t.skillsLinks.see : shortCompany[experienceId] ?? name}
                  <ArrowDownRight className="w-3.5 h-3.5 text-[rgb(var(--hue))]" aria-hidden="true" />
                </button>
              ),
            )}
            {projectIds.map((id) => (
              <button key={id} type="button" onClick={(e) => openProject(id, e.currentTarget)} aria-haspopup="dialog" className={action}>
                {projectTitles.get(id)}
                <ArrowUpRight className="w-3.5 h-3.5 text-[rgb(var(--hue))]" aria-hidden="true" />
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SkillsMobile;
