import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, FileText, Mail, Github, Linkedin, ExternalLink, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useContact } from '../../hooks/useContact';
import { EMAIL } from '../../data/contact';

/* ─────────────────────────────────────────────
   Contact : fin de lecture, la page est « débruitée ».
   Grand titre à gauche, la fenêtre de contact comme action principale.
───────────────────────────────────────────── */

const EASE = [0.16, 1, 0.3, 1] as const;

const REQUESTS = [
  { kind: 'meeting', icon: CalendarDays },
  { kind: 'cv', icon: FileText },
] as const;

const Contact: React.FC = () => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const { openContact } = useContact();
  const socials = [
    { href: 'https://www.linkedin.com/in/quentin-colpart/', icon: Linkedin, label: 'LinkedIn' },
    { href: 'https://github.com/RAYAXss', icon: Github, label: 'GitHub' },
    { href: 'https://www.root-me.org/RAYAX?lang=fr', icon: ExternalLink, label: 'RootMe' },
  ];

  return (
    <section id="contact" className="py-16 sm:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <motion.h2
          className="font-display font-extrabold tracking-[-0.04em] leading-[0.9] text-content text-[clamp(3rem,9vw,6rem)]"
          initial={reduced ? false : 'hidden'}
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className="block"
              variants={{ hidden: { y: '105%' }, show: { y: '0%' } }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              {t.contact.title}
            </motion.span>
          </span>
        </motion.h2>

        <motion.p
          className="mt-5 sm:mt-8 text-lg md:text-xl text-content-muted leading-relaxed max-w-[52ch]"
          initial={reduced ? false : { opacity: 0, filter: 'blur(6px)' }}
          whileInView={{ opacity: 1, filter: 'blur(0px)' }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
        >
          {t.contact.message}
        </motion.p>

        <motion.div
          className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
        >
          <button
            type="button"
            onClick={() => openContact('message')}
            className="inline-flex items-center justify-center gap-3 min-h-[52px] px-6 rounded-full bg-action text-on-action font-medium hover:opacity-90 transition-opacity"
          >
            <Mail className="w-5 h-5" aria-hidden="true" />
            {t.contact.requests.message.label}
          </button>
          {REQUESTS.map(({ kind, icon: Icon }) => (
            <button
              key={kind}
              type="button"
              onClick={() => openContact(kind)}
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-full border border-border-strong text-content font-medium hover:border-accent hover:text-accent transition-colors"
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              {t.contact.requests[kind].label}
            </button>
          ))}
          <span className="w-full font-mono text-sm text-content-faint select-all">{EMAIL}</span>
        </motion.div>

        <ul className="mt-8 sm:mt-14 flex flex-wrap gap-x-6 sm:gap-x-8 gap-y-1 sm:gap-y-3 border-t border-border/10 pt-5 sm:pt-8">
          {socials.map(({ href, icon: Icon, label }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 min-h-[44px] text-content-muted hover:text-accent transition-colors"
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="font-display text-lg font-semibold">{label}</span>
                <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Contact;
