import React, { useEffect } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Grain « espace latent » fixe sur toute la page (styles dans index.css).
 * Au scroll, --denoise passe de 0 à 1 : la page se débruite au fil de la lecture.
 */
const LatentGrain: React.FC = () => {
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    if (reduced) {
      root.style.setProperty('--denoise', '1');
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      root.style.setProperty('--denoise', p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return <div className="latent-grain" aria-hidden="true" />;
};

export default LatentGrain;
