import React, { useState } from 'react';
import { Check, Copy, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { PRECISIONS, LLM_CATALOG, getLocalAI } from '../../data/localAI';

/*
 * Page /materiel : connaître sa VRAM/RAM via deux scripts, puis la liste des
 * LLM qui y tiennent. Tout se calcule dans le navigateur ; rien n'est envoyé
 * nulle part (pas de backend sur ce site, et le CSP l'interdirait).
 */

const ScriptBlock: React.FC<{ label: string; code: string; copyLabel: string; copiedLabel: string }> = ({
  label,
  code,
  copyLabel,
  copiedLabel,
}) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-xl border border-border/10 bg-surface-3/60 overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-border/10">
        <span className="font-mono text-xs tabular-nums text-content-muted">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border border-border-strong text-xs text-content hover:border-accent hover:text-accent transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-relaxed text-content-muted">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/** Entier positif et borné (512 Go : bien au-delà de tout poste grand public) ; jamais de NaN affiché */
const clampGo = (raw: string) => Math.min(512, Math.max(0, Math.round(Number(raw) || 0)));

type Fit = { name: string; precision: string; where: 'gpu' | 'cpu' };

/** Pour chaque modèle, la meilleure précision qui tient en VRAM, sinon en RAM (CPU, plus lent) */
const fitsFor = (vram: number, ram: number): Fit[] =>
  LLM_CATALOG.map((model): (Fit & { params: number }) | null => {
    for (const [capacity, where] of [[vram, 'gpu'] as const, [ram, 'cpu'] as const]) {
      for (const precision of PRECISIONS) {
        if (model.params * precision.bytes * 1.2 <= capacity) {
          return { name: model.name, precision: precision.id, where, params: model.params };
        }
      }
    }
    return null;
  })
    .filter((f): f is Fit & { params: number } => f !== null)
    .sort((a, b) => b.params - a.params);

const HardwareGuide: React.FC = () => {
  const { lang } = useLanguage();
  const h = getLocalAI(lang).hardware;
  const [vram, setVram] = useState(8);
  const [ram, setRam] = useState(16);
  const [revealed, setRevealed] = useState(false);

  const fits = fitsFor(vram, ram);

  return (
    <>
      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-content">{h.title}</h3>
      <p className="mt-2 text-content-muted leading-relaxed max-w-[65ch]">{h.lead}</p>

      {/* Scripts : récupérer les vraies specs */}
      <h4 className="mt-10 font-display text-xl font-semibold text-content">{h.scripts.title}</h4>
      <p className="mt-2 text-content-muted leading-relaxed max-w-[65ch]">{h.scripts.lead}</p>
      <div className="mt-5 grid md:grid-cols-2 gap-4">
        <ScriptBlock
          label={h.scripts.windows.label}
          code={h.scripts.windows.code}
          copyLabel={h.scripts.copy}
          copiedLabel={h.scripts.copied}
        />
        <ScriptBlock
          label={h.scripts.linux.label}
          code={h.scripts.linux.code}
          copyLabel={h.scripts.copy}
          copiedLabel={h.scripts.copied}
        />
      </div>

      {/* Formulaire : VRAM + RAM → liste de LLM qui tiennent (calcul local, rien n'est envoyé) */}
      <div className="mt-10 rounded-2xl border border-border/10 bg-surface-2/60 p-5 sm:p-8">
        <h4 className="font-display text-xl font-semibold text-content">{h.picker.title}</h4>
        <div className="mt-6 grid sm:grid-cols-2 gap-6 max-w-xl">
          <div>
            <label htmlFor="hw-vram" className="text-sm font-medium text-content">
              {h.picker.vram}
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="hw-vram"
                type="number"
                inputMode="numeric"
                min={0}
                max={512}
                value={vram}
                onChange={(e) => setVram(clampGo(e.target.value))}
                className="w-20 min-h-[44px] rounded-lg border border-border-strong bg-transparent px-3 font-mono tabular-nums text-content"
              />
              <span className="text-sm text-content-faint">{h.picker.unit}</span>
            </div>
          </div>
          <div>
            <label htmlFor="hw-ram" className="text-sm font-medium text-content">
              {h.picker.ram}
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="hw-ram"
                type="number"
                inputMode="numeric"
                min={0}
                max={512}
                value={ram}
                onChange={(e) => setRam(clampGo(e.target.value))}
                className="w-20 min-h-[44px] rounded-lg border border-border-strong bg-transparent px-3 font-mono tabular-nums text-content"
              />
              <span className="text-sm text-content-faint">{h.picker.unit}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={revealed}
          onClick={() => setRevealed((v) => !v)}
          className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border border-border-strong text-sm text-content hover:border-accent hover:text-accent transition-colors"
        >
          {revealed ? h.picker.hide : h.picker.show}
          <ChevronDown className={`w-4 h-4 transition-transform ${revealed ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>

        {revealed && (
          <>
            <ul aria-live="polite" className="mt-4 border-t border-border/10">
              {fits.length === 0 ? (
                <li className="py-4 text-sm text-content-muted">{h.picker.none}</li>
              ) : (
                fits.map((f) => (
                  <li key={f.name} className="flex items-center justify-between gap-4 py-3 border-b border-border/10">
                    <span className="font-medium text-content">{f.name}</span>
                    <span className="flex items-center gap-3 font-mono text-xs tabular-nums text-content-muted">
                      {f.precision}
                      <span className={f.where === 'gpu' ? 'text-accent' : 'text-content-faint'}>
                        {f.where === 'gpu' ? h.picker.gpu : h.picker.cpu}
                      </span>
                    </span>
                  </li>
                ))
              )}
            </ul>
            <p className="mt-4 text-xs text-content-faint leading-relaxed">{h.picker.note}</p>
          </>
        )}
      </div>
    </>
  );
};

export default HardwareGuide;
