import type { Language } from '../types/language';
import type { ComfyUIWorkflow } from '../types/comfyui';

/*
 * Workflows ComfyUI du Studio, réduits aux nœuds qui comptent (4 ou 5 par chaîne).
 * Résumé des vrais JSON de COMFYUI/workflows/ : ne rien afficher qui n'y soit pas.
 */

const workflowsFR: ComfyUIWorkflow[] = [
  {
    id: 't2i',
    title: 'FLUX.2 Klein 9B',
    lead: 'Un personnage de mon jeu Guilty Species, sorti du bruit étape par étape.',
    nodes: [
      { label: 'Prompt', text: 'La scène, décrite en mots', out: 'conditioning' },
      { label: 'FLUX.2 Klein 9B', text: 'Retire le bruit, étape par étape', out: 'latent' },
      { label: 'VAE Decode', text: 'Passe du latent aux pixels', out: 'image' },
      { label: 'Image', text: '1280 × 1280' },
    ],
  },
  {
    id: 'i2v',
    title: 'Wan 2.2 14B',
    lead: "Une image fixe et une phrase deviennent une vidéo de 5 secondes, avec le son si besoin.",
    nodes: [
      { label: 'Image + prompt', text: 'Le départ et le mouvement voulu', out: 'image' },
      { label: 'Wan 2.2 14B', text: 'Un modèle pour la structure, un pour les détails', out: 'image' },
      { label: 'RIFE', text: 'Passe de 16 à 32 images par seconde', out: 'image' },
      { label: 'MMAudio', text: 'Ajoute le son (optionnel)', out: 'image' },
      { label: 'Vidéo', text: '5 s · 832 × 480' },
    ],
  },
  {
    id: 'i3d',
    title: 'TRELLIS.2',
    lead: 'Une seule image suffit pour obtenir un objet 3D exportable, sans prompt.',
    nodes: [
      { label: 'Image', text: 'Une seule vue, fond retiré', out: 'image' },
      { label: 'DINOv3', text: "Lit la forme dans l'image", out: 'conditioning' },
      { label: 'TRELLIS.2 4B', text: 'Place des voxels, puis affine la forme', out: 'mesh' },
      { label: 'Nettoyage', text: 'Bouche les trous, allège le mesh', out: 'mesh' },
      { label: 'Objet 3D', text: 'OBJ ou GLB' },
    ],
  },
];

const workflowsEN: ComfyUIWorkflow[] = [
  {
    id: 't2i',
    title: 'FLUX.2 Klein 9B',
    lead: 'A character from my game Guilty Species, pulled out of noise step by step.',
    nodes: [
      { label: 'Prompt', text: 'The scene, described in words', out: 'conditioning' },
      { label: 'FLUX.2 Klein 9B', text: 'Removes the noise, step by step', out: 'latent' },
      { label: 'VAE Decode', text: 'Turns the latent into pixels', out: 'image' },
      { label: 'Image', text: '1280 × 1280' },
    ],
  },
  {
    id: 'i2v',
    title: 'Wan 2.2 14B',
    lead: 'A still image and a sentence become a 5-second video, with sound if needed.',
    nodes: [
      { label: 'Image + prompt', text: 'The start and the motion wanted', out: 'image' },
      { label: 'Wan 2.2 14B', text: 'One model for structure, one for details', out: 'image' },
      { label: 'RIFE', text: 'Goes from 16 to 32 frames per second', out: 'image' },
      { label: 'MMAudio', text: 'Adds sound (optional)', out: 'image' },
      { label: 'Video', text: '5 s · 832 × 480' },
    ],
  },
  {
    id: 'i3d',
    title: 'TRELLIS.2',
    lead: 'A single image is enough to get an exportable 3D object, with no prompt.',
    nodes: [
      { label: 'Image', text: 'One view, background removed', out: 'image' },
      { label: 'DINOv3', text: 'Reads the shape in the image', out: 'conditioning' },
      { label: 'TRELLIS.2 4B', text: 'Places voxels, then refines the shape', out: 'mesh' },
      { label: 'Cleanup', text: 'Fills holes, lightens the mesh', out: 'mesh' },
      { label: '3D object', text: 'OBJ or GLB' },
    ],
  },
];

export const getComfyUIWorkflows = (lang: Language): ComfyUIWorkflow[] => (lang === 'fr' ? workflowsFR : workflowsEN);
