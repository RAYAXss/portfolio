import React from 'react';
import { LOGO_Q, LOGO_STROKE, LOGO_THICK } from '../../data/logo';

/** Logo fixe. Décoratif : toujours accompagné du nom en texte. */
const Logo: React.FC<{ id?: string; className?: string }> = ({ id, className = '' }) => (
  <svg id={id} viewBox="0 0 512 512" aria-hidden="true" className={className}>
    <circle cx="256" cy="256" r="256" className="fill-logo" />
    <g fill="none" strokeWidth={LOGO_STROKE} className="stroke-on-logo">
      <path d={LOGO_Q} />
      <path d={LOGO_THICK} />
    </g>
  </svg>
);

export default Logo;
