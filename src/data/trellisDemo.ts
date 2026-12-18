/*
 * Démo image → 3D du Studio (TRELLIS.2).
 *
 * Pour montrer une vraie génération : déposer l'image d'entrée dans public/images/
 * et le mesh dans public/models/, changer les deux chemins, puis passer
 * `isPlaceholder` à false (la mention « objet de démonstration » disparaît).
 * L'OBJ peut porter des couleurs par sommet (v x y z r g b) ; sinon il prend la couleur du thème.
 */
export const trellisDemo = {
  image: `${import.meta.env.BASE_URL}images/trellis-input.webp`,
  obj: `${import.meta.env.BASE_URL}models/mushroom.obj`,
  /** true = objet simple créé pour la démo, pas une sortie du modèle */
  isPlaceholder: true,
};

/** Crans du curseur de reconstruction (visualisation, pas les steps du modèle) */
export const MESH_STEPS = 24;
