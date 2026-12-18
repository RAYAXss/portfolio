/*
 * Logo « Q » (même dessin que public/images/favicon.ico), repris au trait dans un carré de 512 :
 * un seul geste de plume, du haut à gauche jusqu'à la queue, plus un renfort sur le plein de droite.
 */
export const LOGO_STROKE = 44;

export const LOGO_Q =
  'M158 262 C138 225 138 165 175 120 C205 85 240 80 275 82 C350 86 398 135 397 195 C395 265 335 325 275 365 C240 388 205 392 175 390 C125 388 100 370 103 345 C106 322 135 315 170 316 C225 318 250 365 285 395 C320 425 360 425 402 408';

export const LOGO_THICK = 'M275 82 C335 90 368 140 367 195 C366 255 315 320 268 360';

/** Part du geste couverte par le renfort (début, fin) : il se dessine en même temps que le plein */
export const LOGO_THICK_SPAN: [number, number] = [0.22, 0.54];

/** Bout de la queue : l'encre du rond part de là */
export const LOGO_END = { x: 402, y: 408 };
