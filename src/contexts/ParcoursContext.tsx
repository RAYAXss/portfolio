import React, { createContext, useCallback, useState } from 'react';

/**
 * Lien Compétences ↔ Expériences sur l'accueil :
 * une compétence choisie allume les expériences où elle a été pratiquée
 * (correspondance dans src/data/skillLinks.ts).
 */
interface ParcoursContextType {
  skill: string | null;
  setSkill: (id: string | null) => void;
  /** Expérience à amener au centre de l'écran (nonce pour pouvoir redemander la même) */
  focus: { id: number; nonce: number } | null;
  focusExperience: (id: number) => void;
}

export const ParcoursContext = createContext<ParcoursContextType>({
  skill: null,
  setSkill: () => {},
  focus: null,
  focusExperience: () => {},
});

export const ParcoursProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [skill, setSkill] = useState<string | null>(null);
  const [focus, setFocus] = useState<ParcoursContextType['focus']>(null);
  const focusExperience = useCallback((id: number) => setFocus((f) => ({ id, nonce: (f?.nonce ?? 0) + 1 })), []);
  return (
    <ParcoursContext.Provider value={{ skill, setSkill, focus, focusExperience }}>{children}</ParcoursContext.Provider>
  );
};
