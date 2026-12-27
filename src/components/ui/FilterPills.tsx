import { useId, useRef } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/*
 * Filtre sur une ligne (icône, libellé, compteur). Le fond du choix actif glisse d'une option à l'autre.
 * Accessibilité : radiogroup, tabulation itinérante, flèches du clavier.
 * Téléphone : `segmented` partage la largeur entre les options (libellés courts),
 * `scroll` garde une seule ligne qui défile au doigt.
 */

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  /** Libellé affiché sur téléphone quand le complet ne tient pas */
  short?: string;
  icon?: LucideIcon;
  count?: number;
  /** Variable CSS de couleur (ex. --domain-cyber) ; accent du thème par défaut */
  hue?: string;
}

interface FilterPillsProps<T extends string> {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  mobile: 'segmented' | 'scroll';
  className?: string;
}

const layouts = {
  segmented: 'grid auto-cols-fr grid-flow-col gap-1 sm:flex sm:flex-wrap sm:gap-1.5',
  scroll: 'scroll-row flex gap-1.5 overflow-x-auto overscroll-x-contain sm:flex-wrap sm:overflow-visible',
};

function FilterPills<T extends string>({ options, value, onChange, label, mobile, className = '' }: FilterPillsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  const layoutId = useId();
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  const select = (i: number) => {
    onChange(options[i].value);
    const el = refs.current[i];
    const row = el?.parentElement;
    // Seule la rangée défile (scrollIntoView déplacerait aussi la page)
    if (el && row) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + options.length) % options.length;
    select(next);
    refs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <div role="radiogroup" aria-label={label} className={`relative ${layouts[mobile]} ${className}`}>
      {options.map(({ value: v, label: text, short, icon: Icon, count, hue = '--accent' }, i) => {
        const selected = i === index;
        return (
          <button
            key={v}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={count === undefined ? text : `${text} (${count})`}
            tabIndex={selected ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={onKeyDown}
            style={{ '--hue': `var(${hue})` } as React.CSSProperties}
            className={`relative inline-flex shrink-0 items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] rounded-full border bg-surface/80 text-xs font-medium whitespace-nowrap transition-colors ${
              mobile === 'segmented' ? 'px-1.5 sm:px-3' : 'px-3.5 sm:px-3'
            } ${selected ? 'border-transparent text-content' : 'border-border/10 text-content-muted hover:border-border/40 hover:text-content'}`}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                aria-hidden="true"
                className="absolute -inset-px rounded-full border border-[rgb(var(--hue))] bg-[rgb(var(--hue)/0.16)]"
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38 }}
              />
            )}
            {Icon && (
              <Icon className={`relative w-3.5 h-3.5 ${short ? 'hidden min-[400px]:block' : ''} text-[rgb(var(--hue))]`} aria-hidden="true" />
            )}
            <span className="relative">
              {short ? (
                <>
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{text}</span>
                </>
              ) : (
                text
              )}
            </span>
            {count !== undefined && <span className="relative font-mono tabular-nums text-content-faint">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default FilterPills;
