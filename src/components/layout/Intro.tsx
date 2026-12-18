import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { useIntro } from '../../hooks/useIntro';
import { useLanguage } from '../../hooks/useLanguage';
import { LOGO_END, LOGO_Q, LOGO_STROKE, LOGO_THICK, LOGO_THICK_SPAN } from '../../data/logo';

/*
 * Intro « signature » (≈ 2,2 s, une fois par session, accueil uniquement) :
 * le Q du logo s'écrit d'un trait, l'encre du bout de la queue se répand et forme le rond,
 * puis le logo file prendre sa place dans la barre du haut (#nav-logo) pendant que le Hero entre.
 * Un clic ou une touche passe directement à la fin.
 * Gating : script inline de index.html (classe `intro-on`) + IntroContext.
 */

const WRITE_S = 1;
const INK_S = 0.45;
const FLY_AT_MS = 1650;
const FLY_S = 0.6;
const INK_RADIUS = 480; // depuis le bout de la queue, couvre tout le rond

const QStrokes: React.FC<{ progress: MotionValue<number>; className: string }> = ({ progress, className }) => {
  const thick = useTransform(progress, LOGO_THICK_SPAN, [0, 1]);
  return (
    <g fill="none" strokeWidth={LOGO_STROKE} className={className}>
      <motion.path d={LOGO_Q} style={{ pathLength: progress }} />
      <motion.path d={LOGO_THICK} style={{ pathLength: thick }} />
    </g>
  );
};

const Intro: React.FC = () => {
  const { playing, finish } = useIntro();
  const { t } = useLanguage();
  const progress = useMotionValue(0);
  const ink = useMotionValue(0);
  const logoRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const [target, setTarget] = useState<{ x: number; y: number; scale: number } | null>(null);
  const [gone, setGone] = useState(false);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    animate(progress, 1, { duration: 0.15 });
    animate(ink, INK_RADIUS, { duration: 0.2 });
    const from = logoRef.current?.getBoundingClientRect();
    const to = document.getElementById('nav-logo')?.getBoundingClientRect();
    setTarget(
      from && to
        ? {
            x: to.left + to.width / 2 - (from.left + from.width / 2),
            y: to.top + to.height / 2 - (from.top + from.height / 2),
            scale: to.width / from.width,
          }
        : { x: 0, y: 0, scale: 0 },
    );
    finish();
  }, [finish, ink, progress]);

  useEffect(() => {
    if (!playing) return;
    const write = animate(progress, 1, { delay: 0.15, duration: WRITE_S, ease: [0.45, 0, 0.25, 1] });
    const spread = animate(ink, INK_RADIUS, { delay: 0.1 + WRITE_S, duration: INK_S, ease: [0.3, 0, 0.3, 1] });
    const timer = window.setTimeout(close, FLY_AT_MS);
    window.addEventListener('keydown', close);
    return () => {
      write.stop();
      spread.stop();
      window.clearTimeout(timer);
      window.removeEventListener('keydown', close);
    };
  }, [playing, close, ink, progress]);

  // Le logo de la barre reste caché tant que celui de l'intro n'est pas arrivé dessus
  useEffect(() => {
    const navLogo = document.getElementById('nav-logo');
    if (!playing || gone || !navLogo) return;
    navLogo.style.visibility = 'hidden';
    return () => {
      navLogo.style.visibility = '';
    };
  }, [playing, gone]);

  if (!playing || gone) return null;

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center ${target ? 'pointer-events-none' : ''}`} onPointerDown={close}>
      <motion.div
        className="absolute inset-0 bg-surface"
        initial={false}
        animate={{ opacity: target ? 0 : 1 }}
        transition={{ duration: FLY_S * 0.75, ease: 'easeOut' }}
      />

      <motion.div
        ref={logoRef}
        aria-hidden="true"
        className="relative w-[min(46vw,46svh,14rem)] aspect-square"
        initial={false}
        animate={target ?? { x: 0, y: 0, scale: 1 }}
        transition={{ duration: FLY_S, ease: [0.65, 0, 0.15, 1] }}
        onAnimationComplete={() => closing.current && setGone(true)}
      >
        <svg viewBox="0 0 512 512" className="w-full h-full">
          <clipPath id="intro-ink">
            <motion.circle cx={LOGO_END.x} cy={LOGO_END.y} r={ink} />
          </clipPath>
          <QStrokes progress={progress} className="stroke-content" />
          {/* Version finale, découverte par l'encre */}
          <g clipPath="url(#intro-ink)">
            <circle cx="256" cy="256" r="256" className="fill-logo" />
            <QStrokes progress={progress} className="stroke-on-logo" />
          </g>
        </svg>
      </motion.div>

      {!target && (
        <button
          type="button"
          onClick={close}
          className="absolute bottom-6 right-6 min-h-[44px] text-sm text-content-muted underline underline-offset-4 hover:text-content transition-colors"
        >
          {t.intro.skip}
        </button>
      )}
    </div>
  );
};

export default Intro;
