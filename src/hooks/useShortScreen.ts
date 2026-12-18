import { useEffect, useState } from 'react';

/** Vrai si l'écran est trop bas (téléphone couché) pour épingler une scène de `minHeight` px. */
export function useShortScreen(minHeight: number): boolean {
  const [short, setShort] = useState(() => window.innerHeight < minHeight);

  useEffect(() => {
    // Au doigt, la barre d'adresse change la hauteur en plein défilement : on ne réagit qu'à un changement de largeur
    const touch = window.matchMedia('(pointer: coarse)').matches;
    let width = window.innerWidth;
    const onResize = () => {
      if (touch && window.innerWidth === width) return;
      width = window.innerWidth;
      setShort(window.innerHeight < minHeight);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [minHeight]);

  return short;
}
