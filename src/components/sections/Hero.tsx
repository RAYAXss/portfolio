import React from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin, ExternalLink } from 'lucide-react';

import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useIntro } from '../../hooks/useIntro';
import { useContact } from '../../hooks/useContact';
import Button from '../ui/Button';

const EASE = [0.16, 1, 0.3, 1] as const;

/* ─────────────────────────────────────────────
   Hero typographique, aligné à gauche : le nom sur toute la largeur et, dans le même titre,
   le métier (GRC).
   Puis à gauche les actions, à droite trois repères
   (où je suis, ce que j'étudie, où je suis passé). Pas d'image ni de décor.
───────────────────────────────────────────── */

/** Une ligne de titre révélée par masque (pas de découpage lettre par lettre) */
const MaskLine: React.FC<{ children: React.ReactNode; delay: number; show: boolean; reduced: boolean; className?: string }> = ({
  children,
  delay,
  show,
  reduced,
  className = '',
}) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span
      className={`block ${className}`}
      initial={reduced ? false : { y: '110%' }}
      animate={show ? { y: '0%' } : undefined}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.span>
  </span>
);

const socials = [
  { href: 'https://github.com/RAYAXss', icon: Github, label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/quentin-colpart/', icon: Linkedin, label: 'LinkedIn' },
  { href: 'https://www.root-me.org/RAYAX?lang=fr', icon: ExternalLink, label: 'RootMe' },
];

const Hero: React.FC = () => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const { ready } = useIntro();
  const { openContact } = useContact();

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });

  const [first, ...rest] = t.hero.name.split(' ');

  const fade = (delay: number) => ({
    initial: reduced ? (false as const) : { opacity: 0, y: 16 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.7, delay, ease: EASE },
  });

  return (
    <section id="hero" className="relative min-h-[100svh] flex items-center pt-24 pb-10 sm:pb-12">
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <h1 className="font-display text-content">
          <span className="flex flex-col lg:flex-row lg:gap-x-[0.24em] font-extrabold tracking-[-0.045em] leading-[0.9] text-[clamp(3.5rem,min(15vw,18svh),8rem)] lg:text-[min(10.6vw,9rem)]">
            <MaskLine delay={0.05} show={ready} reduced={reduced}>
              {first}
            </MaskLine>
            <MaskLine delay={0.15} show={ready} reduced={reduced} className="text-accent">
              {rest.join(' ')}
            </MaskLine>
          </span>
          <span className="block mt-5 lg:mt-7 font-bold tracking-[-0.03em] leading-[1.05] text-[clamp(1.75rem,min(7.4vw,8svh),3.5rem)]">
            <MaskLine delay={0.3} show={ready} reduced={reduced} className="text-balance">
              {t.hero.title}
            </MaskLine>
          </span>
        </h1>

        <div className="mt-8 lg:mt-12 grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-x-20 gap-y-8 sm:gap-y-12 items-start">
          <div>
            <motion.div {...fade(0.6)} className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => scrollTo('projects')}>
                {t.hero.viewProjects}
              </Button>
              <Button variant="outline" onClick={() => openContact('message')}>
                {t.hero.contactMe}
              </Button>
              <div className="flex">
                {socials.map(({ href, icon: Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="w-11 h-11 inline-flex items-center justify-center text-content-faint hover:text-accent transition-colors"
                  >
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.dl {...fade(0.68)} className="border-t border-border/10">
            {t.hero.facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[6rem_minmax(0,1fr)] sm:grid-cols-[7rem_minmax(0,1fr)] gap-4 py-3.5 sm:py-4 border-b border-border/10">
                <dt className="text-sm text-content-faint pt-0.5">{f.label}</dt>
                <dd>
                  <span className="block font-medium text-content">
                    {/* Un nom ne se coupe pas en deux (AP-HP) */}
                    {f.value.split(', ').map((name, i) => (
                      <React.Fragment key={name}>
                        {i > 0 && ', '}
                        <span className="whitespace-nowrap">{name}</span>
                      </React.Fragment>
                    ))}
                  </span>
                  {f.detail && <span className="block text-sm text-content-muted">{f.detail}</span>}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  );
};

export default Hero;
