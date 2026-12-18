import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { PRECISIONS, VRAM_SIZES, getLocalAI } from '../../data/localAI';

/*
 * Onglet « CPU et GPU » : le trajet des poids (SSD → GPU), un calcul de mémoire,
 * puis les optimisations par ordre d'intérêt.
 */

const Choice: React.FC<{
  label: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}> = ({ label, options, value, onChange }) => (
  <fieldset>
    <legend className="mb-2 text-sm font-medium text-content">{label}</legend>
    <div className="flex flex-wrap gap-x-5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={`min-h-[44px] border-b-2 font-mono text-sm tabular-nums transition-colors ${
            o.id === value ? 'border-accent text-content' : 'border-transparent text-content-muted hover:text-content'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  </fieldset>
);

const HardwareGuide: React.FC = () => {
  const { lang } = useLanguage();
  const h = getLocalAI(lang).hardware;
  const [stage, setStage] = useState(3);
  const [params, setParams] = useState(9);
  const [precision, setPrecision] = useState<string>('FP16');
  const [vram, setVram] = useState(16);

  const go = lang === 'fr' ? 'Go' : 'GB';
  const fmt = (n: number) => `${n.toLocaleString(lang, { maximumFractionDigits: 1 })} ${go}`;
  const weights = params * (PRECISIONS.find((p) => p.id === precision)?.bytes ?? 2);
  const total = weights * 1.2;
  const verdict = total <= vram ? 'fits' : total <= vram * 2.5 ? 'partial' : 'no';

  return (
    <>
      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-content">{h.title}</h3>
      <p className="mt-2 text-content-muted leading-relaxed max-w-[65ch]">{h.lead}</p>

      {/* Trajet des poids, du disque au GPU */}
      <ol className="mt-8 flex flex-col md:flex-row md:items-stretch gap-1.5">
        {h.path.map((p, i) => {
          const on = i === stage;
          return (
            <li key={p.name} className="flex flex-col md:flex-row md:items-center md:flex-1 min-w-0 gap-1.5">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setStage(i)}
                className={`w-full h-full flex md:block items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  on ? 'border-accent bg-accent/10' : 'border-border/10 bg-surface-2/60 hover:border-accent/50'
                }`}
              >
                <span>
                  <span className="block font-display text-lg font-semibold text-content">{p.name}</span>
                  <span className="block text-xs text-content-muted">{p.role}</span>
                </span>
                <span className="block md:mt-2 font-mono text-xs tabular-nums text-accent">{p.speed}</span>
              </button>
              {i < h.path.length - 1 && (
                <ChevronRight className="w-4 h-4 shrink-0 self-center text-content-faint rotate-90 md:rotate-0" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="mt-5 text-content-muted leading-relaxed max-w-[65ch] min-h-[8.5rem] sm:min-h-[5.5rem]">
        {h.path[stage].text}
      </p>
      <p className="text-xs text-content-faint">{h.pathNote}</p>

      {/* Calcul de mémoire */}
      <div className="mt-14 rounded-2xl border border-border/10 bg-surface-2/60 p-5 sm:p-8">
        <h4 className="font-display text-xl font-semibold text-content">{h.calc.title}</h4>
        <div className="mt-6 grid lg:grid-cols-2 gap-x-14 gap-y-8">
          <div className="space-y-6">
            <div>
              <label htmlFor="hw-params" className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-content">{h.calc.params}</span>
                <span className="text-xs text-content-muted">
                  <span className="font-mono tabular-nums text-accent">{params}</span> {h.calc.unit}
                </span>
              </label>
              <input
                id="hw-params"
                type="range"
                min={1}
                max={70}
                value={params}
                onChange={(e) => setParams(Number(e.target.value))}
                className="latent-range mt-3 w-full"
                style={{ '--pct': `${((params - 1) / 69) * 100}%` } as React.CSSProperties}
              />
            </div>
            <Choice
              label={h.calc.precision}
              value={precision}
              onChange={setPrecision}
              options={PRECISIONS.map((p) => ({ id: p.id, label: p.id }))}
            />
            <Choice
              label={h.calc.vram}
              value={String(vram)}
              onChange={(v) => setVram(Number(v))}
              options={VRAM_SIZES.map((v) => ({ id: String(v), label: `${v} ${go}` }))}
            />
          </div>

          <div aria-live="polite">
            <dl className="space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-content-muted">{h.calc.weights}</dt>
                <dd className="font-mono tabular-nums text-content">{fmt(weights)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-content-muted">{h.calc.total}</dt>
                <dd className="font-display text-3xl font-bold tracking-[-0.02em] text-content">{fmt(total)}</dd>
              </div>
            </dl>
            {/* Jauge : part de la VRAM occupée */}
            <div className="mt-4 h-2 rounded-full bg-border/10 overflow-hidden" aria-hidden="true">
              <div
                className="h-full origin-left rounded-full bg-accent transition-transform duration-300"
                style={{ transform: `scaleX(${Math.min(total / vram, 1)})` }}
              />
            </div>
            <p className="mt-4 font-medium text-content">{h.calc.verdict[verdict]}</p>
            <p className="mt-3 text-xs text-content-faint leading-relaxed">{h.calc.note}</p>
          </div>
        </div>
      </div>

      {/* Optimisations */}
      <h4 className="mt-14 font-display text-xl font-semibold text-content">{h.tipsTitle}</h4>
      <div className="mt-4 border-t border-border/10">
        {h.tips.map((tip, i) => (
          <details key={i} className="group border-b border-border/10" open={i === 0}>
            <summary className="flex items-center gap-4 min-h-[56px] py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span className="font-mono text-sm tabular-nums text-accent">{i + 1}</span>
              <span className="flex-1 font-medium text-content group-hover:text-accent transition-colors">{tip.title}</span>
              <span className="hidden sm:block text-xs text-content-faint">{tip.gain}</span>
              <ChevronDown className="w-4 h-4 text-content-faint transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-5 pl-6 text-sm text-content-muted leading-relaxed max-w-[70ch]">{tip.text}</p>
          </details>
        ))}
      </div>

      <p className="mt-6 text-xs text-content-faint">
        {h.sourcesLabel} :{' '}
        {h.sources.map((s, i) => (
          <React.Fragment key={s.url}>
            {i > 0 && ' · '}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-accent">
              {s.name}
            </a>
          </React.Fragment>
        ))}
      </p>
    </>
  );
};

export default HardwareGuide;
