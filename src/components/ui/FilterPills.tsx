import { useRef } from 'react';
import type { LucideIcon } from 'lucide-react';

/*
 * Filtre compact sur une ligne (icône, libellé, compteur).
 * Accessibilité : radiogroup, tabulation itinérante, flèches du clavier.
 */

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  icon: LucideIcon;
  count?: number;
}

interface FilterPillsProps<T extends string> {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

function FilterPills<T extends string>({ options, value, onChange, label, className = '' }: FilterPillsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  const onKeyDown = (e: React.KeyboardEvent) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} className={`flex flex-wrap gap-1.5 ${className}`}>
      {options.map(({ value: v, label: text, icon: Icon, count }, i) => {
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
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(v)}
            onKeyDown={onKeyDown}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border text-xs font-medium transition-colors ${
              selected
                ? 'border-accent bg-accent/10 text-content'
                : 'border-border/10 text-content-muted hover:border-accent/50 hover:text-content'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${selected ? 'text-accent' : ''}`} aria-hidden="true" />
            {text}
            {count !== undefined && <span className="font-mono tabular-nums text-content-faint">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default FilterPills;
