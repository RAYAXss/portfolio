import React from 'react';

import LanguageToggle from '../components/ui/LanguageToggle';
import ThemeToggle from '../components/ui/ThemeToggle';
import { useLanguage } from '../hooks/useLanguage';

/** Adresses sensibles souvent essayées : on affiche « accès refusé » plutôt que « introuvable ».
    Simple affichage : GitHub Pages répond toujours avec le code HTTP 404. */
const FORBIDDEN = /^(403(\.html)?|admin|administrator|wp-admin|wp-login\.php|login|private|config|backup|\.env[^/]*|\.git|\.htaccess)(\/|$)/i;

const HOME = import.meta.env.BASE_URL;

const ErrorPage: React.FC = () => {
  const { lang, t } = useLanguage();

  const { pathname } = window.location;
  const path = pathname.startsWith(HOME) ? pathname.slice(HOME.length) : pathname.slice(1);
  const code = FORBIDDEN.test(path) ? '403' : '404';
  const text = t.errors[code];

  React.useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${code} · ${t.nav.brand}`;
  }, [lang, code, t]);

  return (
    <div className="min-h-[100svh] flex flex-col max-w-page mx-auto px-5 sm:px-8 lg:px-12">
      <header className="flex items-center justify-between py-4">
        <a href={HOME} className="min-h-[44px] inline-flex items-center font-display font-bold text-lg text-content hover:text-accent transition-colors">
          {t.nav.brand}
        </a>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-start justify-center py-10">
        <p className="font-display font-extrabold tracking-[-0.045em] leading-[0.9] text-accent text-[clamp(5rem,min(28vw,34svh),15rem)]">
          {code}
        </p>
        <h1 className="mt-6 font-display text-3xl md:text-4xl font-bold tracking-[-0.02em] text-content">{text.title}</h1>
        <p className="mt-3 text-lg text-content-muted leading-relaxed max-w-[42ch]">{text.text}</p>
        <p className="mt-3 font-mono text-sm text-content-faint break-all line-clamp-2">{pathname}</p>
        <a
          href={HOME}
          className="mt-8 px-6 py-3 rounded-full font-semibold bg-action text-on-action hover:bg-action/90 transition-colors"
        >
          {t.errors.back}
        </a>
      </main>
    </div>
  );
};

export default ErrorPage;
