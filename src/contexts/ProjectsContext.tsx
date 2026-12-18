import React, { createContext, useCallback, useRef, useState } from 'react';

/**
 * Projet ouvert dans le panneau latéral de la section Projets.
 * `trigger` garde l'élément à refocaliser à la fermeture.
 */
interface ProjectsContextType {
  openId: string | null;
  openProject: (id: string, trigger?: HTMLElement | null) => void;
  closeProject: () => void;
}

export const ProjectsContext = createContext<ProjectsContextType>({
  openId: null,
  openProject: () => {},
  closeProject: () => {},
});

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const openProject = useCallback((id: string, el?: HTMLElement | null) => {
    trigger.current = el ?? null;
    setOpenId(id);
  }, []);

  const closeProject = useCallback(() => {
    setOpenId(null);
    window.setTimeout(() => trigger.current?.focus({ preventScroll: true }), 0);
  }, []);

  return <ProjectsContext.Provider value={{ openId, openProject, closeProject }}>{children}</ProjectsContext.Provider>;
};
