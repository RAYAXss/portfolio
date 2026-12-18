/** Adresse de contact publique, utilisée par la section Contact, la fenêtre de contact et les mentions légales */
export const EMAIL = 'qcolpart@gmail.com';

/** Lien mailto prérempli */
export const mailto = ({ subject, body }: { subject: string; body: string }) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
