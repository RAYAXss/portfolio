import React from 'react';
import type { WireType, WorkflowNode } from '../../types/comfyui';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/*
 * Workflow en quelques nœuds reliés par des câbles, sans interaction.
 * Grand écran : de gauche à droite, un nœud sur deux décalé vers le bas.
 * En dessous : de haut en bas.
 */

const PORT = 22; // hauteur du port sur le nœud
const DROP = 28; // décalage d'un nœud sur deux

const color = (type: WireType) => `rgb(var(--wire-${type}))`;

const Wire: React.FC<{ type: WireType; down: boolean; moving: boolean }> = ({ type, down, moving }) => {
  const [from, to] = down ? [PORT, PORT + DROP] : [PORT + DROP, PORT];
  const across = `M0,${from} C24,${from} 16,${to} 40,${to}`;
  const below = 'M22,0 V18';
  const draw = (d: string) => (
    <>
      <path d={d} fill="none" stroke={color(type)} strokeWidth={2} />
      {moving && (
        <circle r="3" fill={color(type)}>
          <animateMotion dur="2s" repeatCount="indefinite" path={d} />
        </circle>
      )}
    </>
  );
  return (
    <span aria-hidden="true" className="shrink-0">
      <svg width="40" height="72" className="hidden lg:block overflow-visible">{draw(across)}</svg>
      <svg width="44" height="18" className="block lg:hidden overflow-visible">{draw(below)}</svg>
    </span>
  );
};

const NodeFlow: React.FC<{ nodes: WorkflowNode[]; label: string; /** nœud en cours, suivi par la démo */ active?: number }> = ({
  nodes,
  label,
  active,
}) => {
  const reduced = useReducedMotion();

  return (
    <ol aria-label={label} className="flex flex-col lg:flex-row lg:items-start">
      {nodes.map((n, i) => (
        <li key={n.label} className="flex flex-col lg:flex-row lg:items-start lg:flex-1 last:lg:flex-[0.82] min-w-0">
          <div
            style={{ '--drop': `${i % 2 ? DROP : 0}px` } as React.CSSProperties}
            className={`w-full min-w-0 lg:mt-[var(--drop)] rounded-md border bg-surface-2 transition-colors duration-300 ${
              i === active ? 'border-accent' : 'border-border-strong'
            }`}
          >
            <p className="px-3.5 pt-2.5 lg:pt-0 lg:h-11 flex items-center lg:border-b border-border/10 text-sm font-semibold text-content">{n.label}</p>
            <p className="px-3.5 pt-0.5 pb-2.5 lg:py-3 lg:min-h-[4.5rem] text-sm leading-snug text-content-muted">{n.text}</p>
          </div>
          {n.out && i < nodes.length - 1 && <Wire type={n.out} down={i % 2 === 0} moving={!reduced} />}
        </li>
      ))}
    </ol>
  );
};

export default NodeFlow;
