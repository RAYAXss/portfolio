import type { Language } from '../types/language';

/*
 * Page /materiel : connaître sa VRAM/RAM (scripts), puis savoir quels LLM
 * locaux y tiennent. Calcul 100 % client (pas de backend, rien n'est envoyé) ;
 * le CSP du site (connect-src 'self') l'interdirait de toute façon.
 */

interface LocalAI {
  hardware: {
    title: string;
    lead: string;
    scripts: {
      title: string;
      lead: string;
      windows: { label: string; code: string };
      linux: { label: string; code: string };
      copy: string;
      copied: string;
    };
    picker: {
      title: string;
      vram: string;
      ram: string;
      unit: string;
      show: string;
      hide: string;
      gpu: string;
      cpu: string;
      none: string;
      note: string;
    };
  };
}

const fr: LocalAI = {
  hardware: {
    title: 'Quel modèle pour ma machine ?',
    lead: 'Deux chiffres suffisent : la VRAM de la carte graphique et la RAM. Les scripts ci-dessous vous les donnent en quelques secondes.',
    scripts: {
      title: 'Connaître son matériel',
      lead: 'Ces deux scripts se contentent de lister le matériel (CPU, RAM, VRAM), sans suggérer aucun modèle. Entrez les chiffres obtenus ci-dessous.',
      windows: {
        label: 'Windows (PowerShell)',
        code: `Get-CimInstance Win32_Processor | Select-Object Name
"{0} Go RAM" -f [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
Get-CimInstance Win32_VideoController | Where-Object AdapterRAM -gt 0 |
  ForEach-Object { "{0} - {1} Go VRAM" -f $_.Name, [math]::Round($_.AdapterRAM / 1GB, 1) }
if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) {
  nvidia-smi --query-gpu=name,memory.total --format=csv,noheader
}`,
      },
      linux: {
        label: 'Linux (bash)',
        code: `lscpu | grep "Model name"
free -g | awk '/Mem:/ {print $2" Go RAM"}'
if command -v nvidia-smi &> /dev/null; then
  nvidia-smi --query-gpu=name,memory.total --format=csv,noheader
else
  lspci | grep -i vga
fi`,
      },
      copy: 'Copier',
      copied: 'Copié',
    },
    picker: {
      title: 'Modèles qui tiennent avec ces chiffres',
      vram: 'VRAM de la carte',
      ram: 'RAM',
      unit: 'Go',
      show: 'Voir les modèles compatibles',
      hide: 'Masquer les modèles',
      gpu: 'GPU',
      cpu: 'CPU, plus lent',
      none: 'Aucun modèle de cette liste ne tient avec ces chiffres.',
      note: 'Marge de 20 % pour le contexte. Tailles à vérifier avant de choisir un modèle précis.',
    },
  },
};

const en: LocalAI = {
  hardware: {
    title: 'Which model for my machine?',
    lead: "Two numbers are enough: the graphics card's VRAM and the system RAM. The scripts below give you both in a few seconds.",
    scripts: {
      title: 'Know your hardware',
      lead: 'These two scripts just list your hardware (CPU, RAM, VRAM), with no model suggestions. Enter the numbers you get below.',
      windows: {
        label: 'Windows (PowerShell)',
        code: `Get-CimInstance Win32_Processor | Select-Object Name
"{0} GB RAM" -f [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
Get-CimInstance Win32_VideoController | Where-Object AdapterRAM -gt 0 |
  ForEach-Object { "{0} - {1} GB VRAM" -f $_.Name, [math]::Round($_.AdapterRAM / 1GB, 1) }
if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) {
  nvidia-smi --query-gpu=name,memory.total --format=csv,noheader
}`,
      },
      linux: {
        label: 'Linux (bash)',
        code: `lscpu | grep "Model name"
free -g | awk '/Mem:/ {print $2" GB RAM"}'
if command -v nvidia-smi &> /dev/null; then
  nvidia-smi --query-gpu=name,memory.total --format=csv,noheader
else
  lspci | grep -i vga
fi`,
      },
      copy: 'Copy',
      copied: 'Copied',
    },
    picker: {
      title: 'Models that fit with these numbers',
      vram: 'Card VRAM',
      ram: 'RAM',
      unit: 'GB',
      show: 'See compatible models',
      hide: 'Hide models',
      gpu: 'GPU',
      cpu: 'CPU, slower',
      none: 'None of these models fit with these numbers.',
      note: '20% margin for context. Check the exact size before picking a specific model.',
    },
  },
};

export const getLocalAI = (lang: Language): LocalAI => (lang === 'fr' ? fr : en);

/** Octets par paramètre ; Q4 : 4 bits + métadonnées de quantification */
export const PRECISIONS = [
  { id: 'FP16', bytes: 2 },
  { id: 'FP8', bytes: 1 },
  { id: 'Q4', bytes: 0.56 },
] as const;

/**
 * Quelques LLM ouverts récents (2024-2025), de la taille qui tourne sur un
 * PC portable à celle qui veut une vraie carte graphique. Juste des noms et
 * des tailles : aucun lien, aucune source de téléchargement.
 */
export const LLM_CATALOG = [
  { name: 'SmolLM2 1.7B', params: 1.7 },
  { name: 'Llama 3.2 3B', params: 3 },
  { name: 'Gemma 3 4B', params: 4 },
  { name: 'Qwen3 8B', params: 8 },
  { name: 'Gemma 3 12B', params: 12 },
  { name: 'Phi-4 14B', params: 14 },
  { name: 'Mistral Small 3 24B', params: 24 },
  { name: 'Gemma 3 27B', params: 27 },
  { name: 'Qwen3 32B', params: 32 },
  { name: 'Llama 3.3 70B', params: 70 },
] as const;
