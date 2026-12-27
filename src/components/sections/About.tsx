import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Dumbbell, Palette, Cpu } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import SectionHeader from '../ui/SectionHeader';

/* ─────────────────────────────────────────────
   À propos, comme une courte présentation : une phrase d'ouverture,
   puis des chapitres reliés par un câble qui se trace au scroll.
   Grand écran : langues et loisirs passent dans une colonne à droite.
───────────────────────────────────────────── */

const EASE = [0.16, 1, 0.3, 1] as const;

const certLogos: Record<string, string> = {
  voltaire: `${import.meta.env.BASE_URL}images/certificat/voltaire.webp`,
};

const INTERESTS = [
  { key: 'sport', icon: Dumbbell },
  { key: 'art', icon: Palette },
  { key: 'tech', icon: Cpu },
] as const;

/** `side` : sur grand écran, chapitre de la colonne de droite, hors du câble */
const Chapter: React.FC<{ title: string; side?: boolean; children: React.ReactNode }> = ({ title, side = false, children }) => {
  const reduced = useReducedMotion();
  return (
    <motion.li
      className={`relative pl-9 sm:pl-12 grid md:grid-cols-[13rem_minmax(0,1fr)] gap-x-10 gap-y-3 ${side ? 'lg:grid-cols-[20rem_minmax(0,1fr)] xl:pl-0 xl:grid-cols-1' : 'lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)] 2xl:grid-cols-[18rem_minmax(0,1fr)]'}`}
      initial={reduced ? false : 'off'}
      whileInView="on"
      viewport={{ once: true, amount: 0.5 }}
    >
      {/* Nœud du câble : s'allume quand le chapitre arrive à l'écran */}
      <span className={`absolute left-0 top-2 w-4 h-4 rounded-full border-2 border-border-strong bg-surface ${side ? 'xl:hidden' : ''}`} aria-hidden="true">
        <motion.span
          className="absolute inset-0.5 rounded-full bg-accent"
          variants={{ off: { scale: 0 }, on: { scale: 1 } }}
          transition={{ duration: 0.4, delay: 0.15, ease: EASE }}
        />
      </span>
      <h3 className="font-display text-2xl lg:text-3xl font-semibold tracking-[-0.02em] leading-tight text-content">{title}</h3>
      <motion.div
        className="min-w-0"
        variants={{ off: { opacity: 0, y: 14 }, on: { opacity: 1, y: 0 } }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
      >
        {children}
      </motion.div>
    </motion.li>
  );
};

const About: React.FC = () => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const about = t.about;
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 65%'] });
  const wire = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <section id="about" className="py-24">
      <div className="max-w-page mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeader title={about.title} />

        <motion.p
          className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium leading-snug tracking-[-0.02em] text-content max-w-[38ch] text-balance"
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {about.lead}
        </motion.p>

        <div ref={listRef} className="relative mt-14 space-y-12 lg:space-y-14 xl:space-y-0 xl:grid xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-x-16 2xl:gap-x-24">
          <span className="absolute left-[7px] top-3 bottom-0 w-0.5 bg-border/10" aria-hidden="true" />
          <motion.span
            className="absolute left-[7px] top-3 bottom-0 w-0.5 origin-top bg-accent/70"
            style={{ scaleY: reduced ? 1 : wire }}
            aria-hidden="true"
          />

          <ol className="space-y-12 lg:space-y-14">
            {about.chapters.map((c) => (
              <Chapter key={c.title} title={c.title}>
                <p className="text-base md:text-lg text-content-muted leading-relaxed max-w-[60ch]">{c.text}</p>
                {c.note && <p className="mt-3 font-medium text-content">{c.note}</p>}
              </Chapter>
            ))}
          </ol>

          <ul className="space-y-12 lg:space-y-14 xl:!mt-0">
            <Chapter title={about.languages.title} side>
              <ul className="flex flex-wrap gap-x-14 gap-y-6">
                {t.certs.items.map((c) => (
                  <li key={c.id} className="flex items-center gap-4">
                    {certLogos[c.id] ? (
                      <img src={certLogos[c.id]} alt="" className="w-14 h-14 object-contain" />
                    ) : (
                      <span className="font-mono text-3xl font-semibold tabular-nums text-accent">{c.score}</span>
                    )}
                    <span>
                      <span className="block font-medium text-content">{c.name}</span>
                      <span className="block text-sm text-content-muted">
                        {c.domain} · {c.level || `${c.score} ${c.scale}`}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Chapter>

            <Chapter title={about.interests.title} side>
              <ul className="space-y-3">
                {INTERESTS.map(({ key, icon: Icon }) => (
                  <li key={key} className="flex items-start gap-3 text-content-muted">
                    <Icon className="w-5 h-5 mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="sr-only">{about.interests[key].title} : </span>
                      {about.interests[key].items.join(' · ')}
                    </span>
                  </li>
                ))}
              </ul>
            </Chapter>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default About;
