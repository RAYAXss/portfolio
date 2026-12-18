import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/*
 * Panneau latéral modal qui glisse depuis la droite (projets, expériences).
 * Focus déplacé sur « fermer » à l'ouverture, Tab bouclé dans le panneau,
 * Échap ou clic sur le fond pour fermer, défilement de la page bloqué.
 * À placer dans un <AnimatePresence> pour l'animation de sortie.
 */

const EASE = [0.16, 1, 0.3, 1] as const;

interface SidePanelProps {
  labelledBy: string;
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
}

const SidePanel: React.FC<SidePanelProps> = ({ labelledBy, closeLabel, onClose, children }) => {
  const reduced = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input');
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60]">
      <motion.div
        className="absolute inset-0 bg-surface-3/70 backdrop-blur-[2px]"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        aria-hidden="true"
      />
      <motion.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="absolute right-0 top-0 h-full w-full md:w-[min(46rem,62vw)] bg-surface border-l border-border/10 shadow-[-30px_0_80px_-40px_rgba(0,0,0,0.6)] overflow-y-auto overscroll-contain"
        initial={reduced ? { opacity: 0 } : { x: '100%' }}
        animate={reduced ? { opacity: 1 } : { x: 0 }}
        exit={reduced ? { opacity: 0 } : { x: '100%' }}
        transition={{ duration: reduced ? 0.15 : 0.5, ease: EASE }}
      >
        <div className="sticky top-0 z-10 flex justify-end p-4 bg-gradient-to-b from-surface via-surface/90 to-transparent">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="w-11 h-11 inline-flex items-center justify-center rounded-full border border-border-strong bg-surface text-content-muted hover:border-accent hover:text-accent transition-colors"
            aria-label={closeLabel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <motion.div
          className="px-6 sm:px-10 pb-12 -mt-4"
          initial={reduced ? false : { opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
        >
          {children}
        </motion.div>
      </motion.aside>
    </div>
  );
};

export default SidePanel;
