import React, { createContext, useCallback, useMemo, useState } from 'react';
import ContactDialog from '../components/ui/ContactDialog';

/** Motif choisi à l'ouverture ; le visiteur peut en changer dans la fenêtre */
export type ContactKind = 'message' | 'meeting' | 'cv';

/** Fenêtre de contact unique, ouverte depuis le Hero, le menu et la section Contact */
export const ContactContext = createContext<{ openContact: (kind: ContactKind) => void }>({ openContact: () => {} });

export const ContactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [kind, setKind] = useState<ContactKind | null>(null);
  const close = useCallback(() => setKind(null), []);
  const value = useMemo(() => ({ openContact: (k: ContactKind) => setKind(k) }), []);

  return (
    <ContactContext.Provider value={value}>
      {children}
      {kind && <ContactDialog initialKind={kind} onClose={close} />}
    </ContactContext.Provider>
  );
};
