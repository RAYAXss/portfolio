import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useIntro } from '../../hooks/useIntro';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLanguage } from '../../hooks/useLanguage';
import { useScrollSpy } from '../../hooks/useScrollSpy';
import LanguageToggle from '../ui/LanguageToggle';
import ThemeToggle from '../ui/ThemeToggle';
import Logo from '../ui/Logo';
import SectionMenu from './SectionMenu';

const SECTIONS = ['hero', 'about', 'skills', 'experience', 'projects', 'cyber', 'studio', 'contact'];

const Navigation: React.FC = () => {
  const { t: translations } = useLanguage();
  const { playing, ready } = useIntro();
  const reduced = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);

  const activeSection = useScrollSpy(SECTIONS);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  const sectionItems = [
    { id: 'hero', label: translations.nav.top },
    { id: 'about', label: translations.nav.about },
    { id: 'skills', label: translations.nav.skills },
    { id: 'experience', label: translations.nav.experience },
    { id: 'projects', label: translations.nav.projects },
    { id: 'cyber', label: translations.nav.cyber },
    { id: 'studio', label: translations.nav.studio },
    { id: 'contact', label: translations.nav.contact },
  ];

  return (
    <motion.nav
      // Descend depuis le haut ; déjà en place si l'intro joue (son logo vient s'y poser)
      initial={reduced || playing ? false : { y: '-100%' }}
      animate={ready ? { y: 0 } : undefined}
      transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-surface/80 backdrop-blur-md border-b border-border/10'
          : 'bg-surface'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Name → Home link */}
          <Link to="/" aria-label={translations.nav.brand} className="flex items-center gap-2.5 min-h-[44px]">
            <Logo id="nav-logo" className="w-8 h-8 shrink-0" />
            <span className="hidden min-[350px]:inline font-display font-bold tracking-[-0.02em] text-content text-base sm:text-lg whitespace-nowrap">
              {translations.nav.brand}
            </span>
          </Link>

          {/* Right: Theme, Language, menu des sections */}
          <div className="flex items-center space-x-2 min-[360px]:space-x-4">
            <ThemeToggle />
            <LanguageToggle />

            <SectionMenu items={sectionItems} active={activeSection} onSelect={scrollToSection} />
          </div>
        </div>

      </div>
    </motion.nav>
  );
};

export default Navigation;
