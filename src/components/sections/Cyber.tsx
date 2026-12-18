import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Landmark, LifeBuoy, ListChecks, Network } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getCyberImpact } from '../../data/cyberImpact';
import SectionHeader from '../ui/SectionHeader';

/* ─────────────────────────────────────────────
   Cyber et SI : quatre bascules, une par ligne.
   L'ancien réflexe à gauche, en retrait, le nouveau à droite, mis en avant.
───────────────────────────────────────────── */

const EASE = [0.16, 1, 0.3, 1] as const;

const icons: Record<string, LucideIcon> = { governance: Landmark, architecture: Network, projects: ListChecks, continuity: LifeBuoy };

const Cyber: React.FC = () => {
  const { lang } = useLanguage();
  const reduced = useReducedMotion();
  const c = getCyberImpact(lang);

  return (
    <section id="cyber" className="py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeader title={c.title} lead={c.lead} />

        <ul className="border-t border-border/10">
          {c.shifts.map((s, i) => {
            const Icon = icons[s.id];
            return (
              <motion.li
                key={s.id}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
                className="grid sm:grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1.2fr)] lg:grid-cols-[13rem_minmax(0,1fr)_1.25rem_minmax(0,1.3fr)] gap-x-6 lg:gap-x-8 gap-y-3 py-7 border-b border-border/10"
              >
                <h3 className="sm:col-span-3 lg:col-span-1 flex items-center lg:items-start gap-3 font-display text-lg font-semibold text-content">
                  <Icon className="w-5 h-5 lg:mt-1 shrink-0 text-accent" aria-hidden="true" />
                  {s.title}
                </h3>
                <p className="text-content-muted leading-relaxed">
                  <span className="block mb-0.5 text-xs text-content-faint">{c.before}</span>
                  {s.before}
                </p>
                <ArrowRight className="hidden sm:block w-5 h-5 mt-6 text-accent" aria-hidden="true" />
                <p className="font-display text-xl font-semibold leading-snug tracking-[-0.01em] text-content">
                  <span className="block mb-0.5 font-sans text-xs font-normal tracking-normal text-accent">{c.after}</span>
                  {s.after}
                </p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Cyber;
