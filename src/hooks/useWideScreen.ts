import { useEffect, useState } from 'react';

const QUERY = '(min-width: 1024px)'; // point de rupture `lg` de Tailwind

/** Vrai à partir de `lg` : pour les scènes qui n'ont pas la même structure sur téléphone et sur ordinateur. */
export function useWideScreen(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia(QUERY).matches);

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = (e: MediaQueryListEvent) => setWide(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return wide;
}
