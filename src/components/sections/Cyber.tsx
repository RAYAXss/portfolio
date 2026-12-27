import React from 'react';
import { motion } from 'framer-motion';
import { KeyRound, Crosshair, Unlock, ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getCyberImpact } from '../../data/cyberImpact';
import SectionHeader from '../ui/SectionHeader';

/* ─────────────────────────────────────────────
   Cyber et IA : trois enjeux qui se recoupent (pas un « avant / maintenant »,
   trop binaire pour un sujet qui évolue en continu), puis un renvoi vers
   la newsletter de veille IA × Cyber.
───────────────────────────────────────────── */

const EASE = [0.16, 1, 0.3, 1] as const;

const icons: Record<string, LucideIcon> = { crypto: KeyRound, 'attack-models': Crosshair, accessibility: Unlock };

const Cyber: React.FC = () => {
  const { lang } = useLanguage();
  const reduced = useReducedMotion();
  const c = getCyberImpact(lang);

  return (
    <section id="cyber" className="py-24">
      <div className="max-w-page mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeader title={c.title} lead={c.lead} />

        <ul className="border-t border-border/10 2xl:grid 2xl:grid-cols-3 2xl:gap-x-16">
          {c.shifts.map((s, i) => {
            const Icon = icons[s.id];
            return (
              <motion.li
                key={s.id}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
                className="grid content-start md:grid-cols-[13rem_minmax(0,1fr)] 2xl:grid-cols-1 gap-x-8 gap-y-2 py-7 border-b border-border/10 2xl:border-b-0"
              >
                <h3 className="flex items-center md:items-start gap-3 font-display text-lg font-semibold text-content">
                  <Icon className="w-5 h-5 md:mt-1 shrink-0 text-accent" aria-hidden="true" />
                  {s.title}
                </h3>
                <p className="text-content-muted leading-relaxed max-w-[85ch]">{s.text}</p>
              </motion.li>
            );
          })}
        </ul>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mt-8 text-content-muted leading-relaxed max-w-[85ch]"
        >
          {c.defense}
        </motion.p>

        <motion.a
          href={c.newsletter.url}
          target="_blank"
          rel="noopener noreferrer"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="group mt-10 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-border/10 bg-glass hover:bg-glass-hover hover:border-accent/40 px-5 py-4 transition-colors"
        >
          <span className="relative block w-28 sm:w-32 aspect-[16/10] rounded-lg overflow-hidden border border-border/10 shrink-0">
            <img src={c.newsletter.image} alt="" loading="lazy" className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_6px_1px_var(--glow)] animate-pulse" aria-hidden="true" />
          </span>
          <span className="flex-1 min-w-[12rem]">
            <span className="flex items-center gap-2 font-display text-base font-semibold text-content">
              {c.newsletter.label}
              <span className="font-mono text-[0.65rem] font-normal tracking-wider text-accent uppercase">● {c.newsletter.live}</span>
            </span>
            <span className="block text-sm text-content-faint">{c.newsletter.tagline}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-border-strong text-sm text-content group-hover:border-accent group-hover:text-accent transition-colors">
            {c.newsletter.cta}
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </motion.a>
      </div>
    </section>
  );
};

export default Cyber;
