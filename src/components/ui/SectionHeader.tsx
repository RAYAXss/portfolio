import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface SectionHeaderProps {
  title: string;
  /** Une phrase qui dit ce que contient la section. */
  lead?: string;
  className?: string;
  /** Contenu placé à droite du titre (filtres, actions). */
  aside?: React.ReactNode;
  /** Filet sous le titre ; à retirer quand un autre trait suit (frise). */
  wire?: boolean;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * En-tête de section éditorial, aligné à gauche :
 * titre display qui monte hors d'un masque, puis un câble (filet) qui se trace.
 */
const SectionHeader: React.FC<SectionHeaderProps> = ({ title, lead, className = '', aside, wire = true }) => {
  const reduced = useReducedMotion();

  return (
    <div className={`mb-8 sm:mb-12 ${className}`}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          {/* Le déclencheur est le titre entier : la ligne masquée, elle, n'intersecte jamais tant qu'elle est cachée */}
          <motion.h2
            className="font-display text-4xl md:text-6xl font-bold tracking-[-0.035em] leading-[0.95] text-content text-balance"
            initial={reduced ? false : 'hidden'}
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
          >
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="block"
                variants={{ hidden: { y: '105%' }, show: { y: '0%' } }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                {title}
              </motion.span>
            </span>
          </motion.h2>
          {lead && (
            <motion.p
              className="mt-4 text-base md:text-lg text-content-muted leading-relaxed max-w-[60ch]"
              initial={reduced ? false : { opacity: 0, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
            >
              {lead}
            </motion.p>
          )}
        </div>
        {aside}
      </div>

      {/* Câble : un filet avec un nœud au départ, tracé de gauche à droite */}
      {wire && (
      <div className="relative mt-5 sm:mt-8 [@media(max-height:700px)]:mt-4 flex items-center" aria-hidden="true">
        <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
        <motion.span
          className="h-px flex-1 origin-left bg-gradient-to-r from-accent/70 via-border/20 to-transparent"
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.1, delay: 0.1, ease: EASE }}
        />
      </div>
      )}
    </div>
  );
};

export default SectionHeader;
