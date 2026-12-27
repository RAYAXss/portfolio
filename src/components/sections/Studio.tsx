import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getComfyUIWorkflows } from '../../data/comfyui';
import { ONDINE_SRC, ONDINE_STEPS, ondineSettings, ondineSettingRows } from '../../data/ondine';
import { MESH_STEPS, trellisDemo } from '../../data/trellisDemo';
import type { ComfyUIWorkflow } from '../../types/comfyui';
import { Tabs } from '../ui/Tabs';
import ErrorBoundary from '../ui/ErrorBoundary';
import SectionHeader from '../ui/SectionHeader';
import LatentReveal from '../generative/LatentReveal';
import NodeFlow from '../studio/NodeFlow';

// three.js uniquement quand l'onglet 3D est ouvert
const MeshReveal = lazy(() => import('../generative/MeshReveal'));

/* ─────────────────────────────────────────────
   Studio IA : hub unique de l'IA sur l'accueil, en onglets (?studio=).
   Chaque workflow = une phrase, quelques nœuds, et une démo quand il y en a une.
   Puis où trouver des modèles sûrs et comment exploiter sa machine.
───────────────────────────────────────────── */

const textLink =
  'inline-flex items-center min-h-[44px] text-sm font-medium text-content underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent transition-colors';

const Intro: React.FC<{ workflow: ComfyUIWorkflow; active?: number }> = ({ workflow, active }) => (
  <>
    <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-content">{workflow.title}</h3>
    <p className="mt-2 mb-8 text-content-muted leading-relaxed max-w-[60ch]">{workflow.lead}</p>
    <NodeFlow nodes={workflow.nodes} label={workflow.title} active={active} />
  </>
);

/** Curseur d'étapes ; `onReplay` relance la lecture automatique */
const Scrubber: React.FC<{
  id: string;
  label: string;
  hint: string;
  step: number;
  steps: number;
  onChange: (step: number) => void;
  onReplay?: () => void;
  replayLabel: string;
}> = ({ id, label, hint, step, steps, onChange, onReplay, replayLabel }) => (
  <div>
    <label htmlFor={id} className="flex items-baseline justify-between text-sm">
      <span className="font-medium text-content">{label}</span>
      <span className="font-mono text-xs tabular-nums text-accent">
        {step}/{steps}
      </span>
    </label>
    <input
      id={id}
      type="range"
      min={0}
      max={steps}
      step={1}
      value={step}
      onChange={(e) => onChange(Number(e.target.value))}
      className="latent-range mt-3 w-full"
      style={{ '--pct': `${(step / steps) * 100}%` } as React.CSSProperties}
      aria-describedby={`${id}-hint`}
    />
    <p id={`${id}-hint`} className="mt-2 text-xs text-content-faint">
      {hint}
    </p>
    {onReplay && (
      <button type="button" onClick={onReplay} className={`${textLink} mt-2`}>
        {replayLabel}
      </button>
    )}
  </div>
);

const TextToImage: React.FC<{ workflow: ComfyUIWorkflow }> = ({ workflow }) => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(reduced ? ONDINE_STEPS : 0);
  const [manual, setManual] = useState(false);
  const [replay, setReplay] = useState(0);
  const rows = ondineSettingRows();

  return (
    <>
      <Intro workflow={workflow} active={step === 0 ? 0 : step < ONDINE_STEPS ? 1 : 3} />
      <div className="mt-12 grid md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] gap-x-14 2xl:gap-x-20 gap-y-8 items-center">
        {/* Lecture automatique à l'entrée dans l'écran ; le curseur prend la main dès qu'on le touche */}
        <div className="rounded-md overflow-hidden border border-border/10">
          <LatentReveal
            src={ONDINE_SRC}
            alt={t.latent.alt}
            steps={ONDINE_STEPS}
            step={manual ? step : undefined}
            duration={2600}
            onStep={manual ? undefined : setStep}
            replayKey={replay}
          />
        </div>
        <div className="max-w-md 2xl:max-w-2xl">
          <Scrubber
            id="studio-steps"
            label={t.studio.scrub}
            hint={t.studio.scrubHint}
            step={step}
            steps={ONDINE_STEPS}
            onChange={(s) => {
              setManual(true);
              setStep(s);
            }}
            onReplay={
              reduced
                ? undefined
                : () => {
                    setManual(false);
                    setReplay((k) => k + 1);
                  }
            }
            replayLabel={t.latent.replay}
          />
          {rows.length > 0 && (
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 font-mono text-xs" aria-label={t.studio.params}>
              {rows.map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt className="text-content-faint">{k}</dt>
                  <dd className="text-content tabular-nums">{v}</dd>
                </React.Fragment>
              ))}
            </dl>
          )}
          {ondineSettings.prompt && <blockquote className="mt-4 text-sm italic text-content-muted">« {ondineSettings.prompt} »</blockquote>}
          <a href="https://guilty-species.vercel.app" target="_blank" rel="noopener noreferrer" className={`${textLink} mt-2`}>
            {t.studio.openProject}
          </a>
        </div>
      </div>
    </>
  );
};

const ImageTo3D: React.FC<{ workflow: ComfyUIWorkflow }> = ({ workflow }) => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(reduced ? MESH_STEPS : 0);
  const [manual, setManual] = useState(false);
  const [replay, setReplay] = useState(0);
  const [wireframe, setWireframe] = useState(false);

  return (
    <>
      <Intro workflow={workflow} active={step === 0 ? 0 : step < MESH_STEPS ? 2 : 4} />
      <div className="mt-12 grid md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:grid-rows-[auto_1fr] gap-x-10 gap-y-6">
        {/* Entrée : une seule image */}
        <figure className="max-w-[11rem]">
          <img
            src={trellisDemo.image}
            alt={t.mesh.inputAlt}
            loading="lazy"
            className="w-full aspect-square object-contain rounded-md border border-border/10 bg-surface-2"
          />
          <figcaption className="mt-2 text-sm text-content-muted">{t.mesh.input}</figcaption>
        </figure>

        {/* Sortie : le mesh, à faire tourner */}
        <figure className="min-w-0 md:col-start-2 md:row-start-1 md:row-span-2">
          <div className="h-80 sm:h-[28rem] max-h-[80svh] rounded-md overflow-hidden border border-border/10 bg-surface-2">
            <ErrorBoundary fallback={<p className="h-full flex items-center justify-center p-6 text-center text-sm text-content-muted">{t.mesh.loadError}</p>}>
              <Suspense fallback={null}>
                <MeshReveal
                  src={trellisDemo.obj}
                  alt={t.mesh.outputAlt}
                  fallback={t.mesh.unavailable}
                  steps={MESH_STEPS}
                  step={manual ? step : undefined}
                  onStep={manual ? undefined : setStep}
                  replayKey={replay}
                  wireframe={wireframe}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
          <figcaption className="mt-2 text-sm text-content-muted">{t.mesh.output}</figcaption>
        </figure>

        <div>
          <Scrubber
            id="studio-mesh-steps"
            label={t.mesh.scrub}
            hint={t.mesh.scrubHint}
            step={step}
            steps={MESH_STEPS}
            onChange={(s) => {
              setManual(true);
              setStep(s);
            }}
            onReplay={
              reduced
                ? undefined
                : () => {
                    setManual(false);
                    setReplay((k) => k + 1);
                  }
            }
            replayLabel={t.mesh.replay}
          />
          <label className="flex items-center gap-2.5 min-h-[44px] text-sm text-content cursor-pointer">
            <input type="checkbox" checked={wireframe} onChange={(e) => setWireframe(e.target.checked)} className="w-4 h-4 accent-accent" />
            {t.mesh.wire}
          </label>
          <a href={trellisDemo.obj} download className={textLink}>
            {t.mesh.download}
          </a>
        </div>
      </div>
      <p className="mt-6 text-xs text-content-faint leading-relaxed max-w-[70ch]">
        {trellisDemo.isPlaceholder && <>{t.mesh.placeholder} </>}
        {t.mesh.simulated}
      </p>
    </>
  );
};

const Studio: React.FC = () => {
  const { lang, t } = useLanguage();
  const [t2i, i2v, i3d] = getComfyUIWorkflows(lang);

  const tabs = [
    { id: 't2i', label: t.studio.tabs.t2i, panel: <TextToImage workflow={t2i} /> },
    { id: 'i2v', label: t.studio.tabs.i2v, panel: <Intro workflow={i2v} /> },
    { id: 'i3d', label: t.studio.tabs.i3d, panel: <ImageTo3D workflow={i3d} /> },
  ];

  return (
    <section id="studio" className="py-24">
      <div className="max-w-page mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeader
          title={t.studio.title}
          lead={t.studio.lead}
          aside={
            <Link
              to="/materiel"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border border-border-strong text-sm text-content shrink-0 hover:border-accent hover:text-accent transition-colors"
            >
              <Cpu className="w-4 h-4" aria-hidden="true" />
              {t.studio.hardwareCta}
            </Link>
          }
        />
        <Tabs param="studio" ariaLabel={t.studio.tabsLabel} items={tabs}>
          {(id) => tabs.find((tab) => tab.id === id)?.panel}
        </Tabs>
      </div>
    </section>
  );
};

export default Studio;
