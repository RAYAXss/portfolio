import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, FileText, Mail, Menu, X } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useContact } from '../../hooks/useContact';

/*
 * Menu du site : trois traits dans la barre du haut, qui déroulent la liste des sections,
 * puis la fenêtre de contact (message, rendez-vous, CV). Le CV n'est jamais publié : il est envoyé à la demande.
 * Échap, clic ailleurs ou choix d'une section la referment.
 */

interface SectionMenuProps {
  items: { id: string; label: string }[];
  active: string;
  onSelect: (id: string) => void;
}

const SectionMenu: React.FC<SectionMenuProps> = ({ items, active, onSelect }) => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const { openContact } = useContact();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const Icon = open ? X : Menu;
  const requests = [
    { kind: 'message', icon: Mail },
    { kind: 'meeting', icon: CalendarDays },
    { kind: 'cv', icon: FileText },
  ] as const;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t.nav.menu}
        title={t.nav.menu}
        className="w-11 h-11 -mr-2.5 inline-flex items-center justify-center rounded-xl text-content hover:text-accent transition-colors"
      >
        <Icon className="w-7 h-7" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listId}
            initial={reduced ? false : { opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.18 }}
            className="absolute -right-2.5 top-full mt-[10px] w-64 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain origin-top-right rounded-b-2xl border border-t-0 border-border/10 bg-surface-2 p-2 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.65)]"
          >
            <ul>
              {items.map((item) => {
                const current = item.id === active;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={current ? 'true' : undefined}
                      onClick={() => {
                        setOpen(false);
                        onSelect(item.id);
                      }}
                      className={`w-full min-h-[44px] flex items-center gap-3 px-3 rounded-lg text-left text-sm font-medium transition-colors ${
                        current ? 'bg-accent/10 text-content' : 'text-content-muted hover:bg-glass-hover hover:text-content'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 rounded-full border ${current ? 'bg-accent border-accent' : 'border-border-strong'}`}
                      />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <ul className="mt-2 pt-2 border-t border-border/10">
              {requests.map(({ kind, icon: RequestIcon }) => (
                <li key={kind}>
                  <button
                    type="button"
                    onClick={() => {
                      // Le focus revient sur le bouton du menu quand la fenêtre se ferme
                      buttonRef.current?.focus();
                      setOpen(false);
                      openContact(kind);
                    }}
                    className="w-full min-h-[44px] flex items-center gap-3 px-3 rounded-lg text-left text-sm font-medium text-content-muted hover:bg-glass-hover hover:text-accent transition-colors"
                  >
                    <RequestIcon className="w-4 h-4" aria-hidden="true" />
                    {t.contact.requests[kind].label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SectionMenu;
