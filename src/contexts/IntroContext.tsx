import React, { createContext, useCallback, useState } from 'react';

/**
 * Intro d'ouverture : le script inline de index.html pose la classe
 * `intro-on` sur <html> quand l'intro doit jouer (accueil, 1re visite de la
 * session, pas de reduced motion). `ready` passe à true quand elle se termine ;
 * Hero et Navigation attendent ce signal pour lancer leur entrée.
 */
interface IntroContextType {
  /** true = l'intro doit être affichée au montage */
  playing: boolean;
  /** true = le contenu peut faire son entrée */
  ready: boolean;
  finish: () => void;
}

export const IntroContext = createContext<IntroContextType>({ playing: false, ready: true, finish: () => {} });

const shouldPlay = () =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('intro-on');

export const IntroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [playing] = useState(shouldPlay);
  const [ready, setReady] = useState(() => !shouldPlay());

  const finish = useCallback(() => {
    document.documentElement.classList.remove('intro-on');
    try {
      sessionStorage.setItem('intro-seen', '1');
    } catch {
      /* stockage indisponible : l'intro rejouera, sans gravité */
    }
    setReady(true);
  }, []);

  return <IntroContext.Provider value={{ playing, ready, finish }}>{children}</IntroContext.Provider>;
};
