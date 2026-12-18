import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Check, FileText, Mail, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { EMAIL, mailto } from '../../data/contact';
import type { ContactKind } from '../../contexts/ContactContext';

/*
 * Fenêtre de contact : motif, e-mail du visiteur, message.
 * <dialog> natif : focus gardé dans la fenêtre, Échap, et focus rendu au bouton d'origine.
 * Le site n'envoie rien : le bouton ouvre l'application mail du visiteur, message prérempli.
 */

const KINDS: { id: ContactKind; icon: LucideIcon }[] = [
  { id: 'message', icon: Mail },
  { id: 'meeting', icon: CalendarDays },
  { id: 'cv', icon: FileText },
];

const fieldClass =
  'mt-2 block w-full rounded-xl border border-border-strong bg-surface px-4 py-3 text-base font-normal text-content placeholder:text-content-faint focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent';

const ContactDialog: React.FC<{ initialKind: ContactKind; onClose: () => void }> = ({ initialKind, onClose }) => {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const d = t.contact.dialog;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState(initialKind);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    emailRef.current?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
      dialog.close();
    };
  }, []);

  const request = t.contact.requests[kind];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = mailto({ subject: request.subject, body: `${message}\n\n${email}` });
    setSent(true);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="contact-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Clic sur le fond : ferme, sauf si un message est en cours d'écriture
      onPointerDown={(e) => {
        if (e.target === e.currentTarget && (!message || sent)) onClose();
      }}
      className="contact-dialog m-auto w-[min(34rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-3xl border border-border/10 bg-surface-2 p-0 text-content shadow-[0_40px_100px_-30px_rgba(0,0,0,0.7)]"
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="p-5 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="contact-dialog-title" className="pt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-content">
            {sent ? d.sentTitle : request.label}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={d.close}
            className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-xl text-content-muted hover:text-accent transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div aria-live="polite">
          {sent && (
            <div className="mt-4">
              <p className="flex items-start gap-3 text-content-muted leading-relaxed">
                <Check className="w-5 h-5 mt-1 shrink-0 text-accent" aria-hidden="true" />
                <span className="min-w-0 break-words">{d.sentText}</span>
              </p>
              <p className="mt-3 pl-8 font-mono text-sm text-content select-all">{EMAIL}</p>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                className="mt-6 min-h-[48px] px-6 rounded-xl bg-action text-on-action font-medium hover:opacity-90 transition-opacity"
              >
                {d.close}
              </button>
            </div>
          )}
        </div>

        {!sent && (
          <form onSubmit={submit} className="mt-4">
            <div role="group" aria-label={d.kind} className="grid grid-cols-3 gap-2">
              {KINDS.map(({ id, icon: Icon }) => {
                const on = id === kind;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setKind(id)}
                    className={`min-h-[44px] px-1 whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors ${
                      on ? 'border-accent bg-accent/10 text-content' : 'border-border/10 text-content-muted hover:border-accent/50 hover:text-content'
                    }`}
                  >
                    <Icon className="hidden sm:block w-4 h-4" aria-hidden="true" />
                    {t.contact.requests[id].short}
                  </button>
                );
              })}
            </div>

            <label className="mt-5 block text-sm font-medium text-content">
              {d.email}
              <input
                ref={emailRef}
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={d.emailPlaceholder}
                className={fieldClass}
              />
            </label>
            <label className="mt-4 block text-sm font-medium text-content">
              {d.message}
              <textarea
                name="message"
                required
                rows={4}
                maxLength={1500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={request.placeholder}
                className={`${fieldClass} resize-y min-h-[6rem]`}
              />
            </label>
            <button
              type="submit"
              className="mt-5 w-full min-h-[52px] px-6 rounded-xl bg-action text-on-action font-medium hover:opacity-90 transition-opacity"
            >
              {d.send}
            </button>
            <p className="mt-3 text-xs text-content-faint">{d.privacy}</p>
          </form>
        )}
      </motion.div>
    </dialog>
  );
};

export default ContactDialog;
