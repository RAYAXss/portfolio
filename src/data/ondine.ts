/*
 * Ondine (Guilty Species) : image réelle générée en text→image,
 * affichée dans le Hero et la section Studio.
 *
 * Réglages de génération : à remplir avec les VRAIES valeurs (métadonnées ComfyUI
 * de l'image ou du workflow). Un champ vide n'est pas affiché : ne rien inventer.
 * `prompt` est doublé FR/EN seulement s'il doit être traduit ; sinon mettre le même texte.
 */

export interface OndineSettings {
  model?: string;
  sampler?: string;
  scheduler?: string;
  steps?: number;
  cfg?: number;
  seed?: number;
  size?: string;
  prompt?: string;
}

export const ONDINE_SRC = `${import.meta.env.BASE_URL}images/ondine.webp`;

export const ondineSettings: OndineSettings = {};

/** Étapes affichées par le débruitage simulé : les vraies si renseignées */
export const ONDINE_STEPS = ondineSettings.steps ?? 25;

/** Paires (libellé, valeur) des réglages renseignés, dans un ordre stable */
export const ondineSettingRows = (s: OndineSettings = ondineSettings): [string, string][] =>
  (
    [
      ['model', s.model],
      ['sampler', s.sampler],
      ['scheduler', s.scheduler],
      ['steps', s.steps],
      ['cfg', s.cfg],
      ['seed', s.seed],
      ['size', s.size],
    ] as [string, string | number | undefined][]
  )
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => [k, String(v)]);
