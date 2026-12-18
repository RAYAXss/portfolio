import type { Language } from '../types/language';

/*
 * Studio IA, onglets « Modèles sûrs » et « CPU et GPU ».
 * Faits vérifiés en décembre 2026 (docs ComfyUI, Keras, TensorFlow, Hugging Face) ;
 * les débits matériels sont des ordres de grandeur pour un PC récent.
 */

interface Source {
  name: string;
  url: string;
  tip: string;
}

interface LocalAI {
  models: {
    title: string;
    lead: string;
    groups: { id: string; label: string; intro: string; sources: Source[] }[];
    checksTitle: string;
    checks: { title: string; text: string }[];
  };
  hardware: {
    title: string;
    lead: string;
    path: { name: string; role: string; speed: string; text: string }[];
    pathNote: string;
    calc: {
      title: string;
      params: string;
      precision: string;
      vram: string;
      unit: string;
      weights: string;
      total: string;
      verdict: { fits: string; partial: string; no: string };
      note: string;
    };
    tipsTitle: string;
    tips: { title: string; gain: string; text: string }[];
    sourcesLabel: string;
    sources: { name: string; url: string }[];
  };
}

const fr: LocalAI = {
  models: {
    title: 'Où trouver des modèles sans prendre de risque',
    lead: "Un modèle téléchargé est un fichier venu d'Internet, et certains formats peuvent exécuter du code. Je pars donc de sources connues, puis je vérifie le fichier.",
    groups: [
      {
        id: 'comfyui',
        label: 'ComfyUI',
        intro: 'Pour les modèles de diffusion, les LoRA et les nœuds des workflows.',
        sources: [
          { name: 'Hugging Face', url: 'https://huggingface.co/Comfy-Org', tip: "Partir du compte officiel de l'éditeur (Comfy-Org, black-forest-labs, microsoft) et regarder le résultat de l'analyse affiché à côté de chaque fichier." },
          { name: 'Workflows ComfyUI', url: 'https://comfy.org/workflows', tip: 'Les exemples de workflows du projet. Un bon point de départ avant de chercher des fichiers ailleurs.' },
          { name: 'ComfyUI Registry', url: 'https://registry.comfy.org', tip: "Pour les nœuds personnalisés. Un nœud est du code Python : lire le dépôt source et limiter le nombre d'extensions." },
          { name: 'Civitai', url: 'https://civitai.com', tip: 'Modèles de la communauté, donc plus de prudence : seulement du .safetensors, avec des avis et un auteur suivi.' },
        ],
      },
      {
        id: 'tensorflow',
        label: 'TensorFlow',
        intro: 'Pour les modèles TensorFlow et Keras : classification, segmentation, texte.',
        sources: [
          { name: 'Kaggle Models', url: 'https://www.kaggle.com/models', tip: "Le catalogue qui a repris les modèles de TensorFlow Hub. Choisir ceux publiés par l'éditeur d'origine, comme Google." },
          { name: 'KerasHub', url: 'https://keras.io/keras_hub/', tip: "La bibliothèque de modèles préentraînés de l'équipe Keras, chargés par leur nom depuis le code." },
          { name: 'Keras Applications', url: 'https://keras.io/api/applications/', tip: "Les réseaux d'images classiques (ResNet, EfficientNet), fournis avec Keras. Un bon point de départ." },
          { name: 'Hugging Face', url: 'https://huggingface.co/models?library=keras', tip: "Filtrer par bibliothèque Keras ou TensorFlow, et préférer le compte de l'éditeur d'origine." },
        ],
      },
    ],
    checksTitle: 'Mes réflexes avant de charger un fichier',
    checks: [
      { title: 'Préférer .safetensors', text: "Ce format ne contient que des poids. Les fichiers .ckpt, .pt et .bin reposent souvent sur pickle, qui peut exécuter du code à l'ouverture." },
      { title: 'Garder safe_mode dans Keras', text: 'load_model bloque par défaut les couches Lambda dangereuses au format .keras. Passer safe_mode=False peut laisser un fichier exécuter du code.' },
      { title: 'Ne pas se fier au seul scanner', text: "En 2025, des modèles piégés ont échappé à l'analyse de Hugging Face. Un résultat vert réduit le risque, il ne le supprime pas." },
      { title: "Comparer l'empreinte et isoler", text: "Vérifier le SHA-256 quand il est publié, et tester un modèle inconnu dans un environnement isolé. C'est aussi ce que demande TensorFlow." },
    ],
  },
  hardware: {
    title: 'Ce qui se passe dans la machine quand un modèle tourne',
    lead: "Un modèle est une énorme pile de nombres à multiplier. Souvent, la limite n'est pas le calcul mais le temps passé à amener ces nombres jusqu'au processeur graphique.",
    path: [
      { name: 'SSD', role: 'stocke le modèle', speed: '≈ 7 Go/s', text: 'Les poids y dorment entre deux utilisations. Un SSD NVMe raccourcit surtout le premier chargement et les changements de modèle.' },
      { name: 'RAM + CPU', role: 'prépare le travail', speed: '≈ 90 Go/s', text: 'Le CPU a peu de cœurs, mais très polyvalents. Il lit les fichiers, découpe le texte et donne les ordres au GPU. Il peut faire tourner un petit modèle seul, plus lentement.' },
      { name: 'PCIe', role: 'relie les deux', speed: '≈ 32 Go/s', text: 'Le passage le plus étroit entre la RAM et la carte graphique. Si le modèle ne tient pas en VRAM, une partie des poids repasse par ici pendant le calcul, et tout ralentit.' },
      { name: 'VRAM', role: 'garde les poids', speed: '≈ 1 000 Go/s', text: "La mémoire de la carte graphique. Les poids, les images en cours et le contexte d'un modèle de langage doivent y tenir ensemble. C'est le premier chiffre à regarder." },
      { name: 'GPU', role: 'multiplie', speed: 'milliers de cœurs', text: "Des milliers de cœurs simples font la même opération en même temps. C'est exactement ce que demandent les multiplications de matrices d'un réseau de neurones." },
    ],
    pathNote: 'Ordres de grandeur : SSD NVMe 4.0, DDR5 double canal, PCIe 4.0 x16, carte haut de gamme type RTX 4090.',
    calc: {
      title: 'Est-ce que mon modèle tient en mémoire ?',
      params: 'Taille du modèle',
      precision: 'Précision des poids',
      vram: 'VRAM de la carte',
      unit: 'milliards de paramètres',
      weights: 'Poids du modèle',
      total: 'Avec 20 % de marge',
      verdict: {
        fits: 'Ça tient en entier dans la carte : vitesse maximale.',
        partial: 'Ça ne tient pas en entier : une partie restera en RAM, et ce sera plus lent.',
        no: 'Beaucoup trop gros : baissez la précision ou prenez un modèle plus petit.',
      },
      note: 'Calcul simple : paramètres × octets par paramètre. La marge couvre une partie des calculs ; la vidéo, les grandes images et les longs contextes en demandent plus.',
    },
    tipsTitle: 'Optimiser un modèle local, dans cet ordre',
    tips: [
      { title: 'Baisser la précision', gain: 'mémoire ÷ 2 à ÷ 4', text: 'Passer de FP16 à FP8 divise la taille par deux, et le Q4 par presque quatre. La perte est souvent faible en FP8, plus visible en Q4. Dans ComfyUI, le GGUF passe par une extension de la communauté.' },
      { title: 'Laisser ComfyUI gérer la VRAM', gain: 'moins de plantages', text: "Depuis mars 2026, la Dynamic VRAM charge les poids à la demande sur les cartes Nvidia, sous Windows et Linux. Une VRAM presque pleine est alors normale. Les anciens réglages comme --lowvram servent surtout quand elle est désactivée." },
      { title: "Réduire le nombre d'étapes", gain: 'temps de calcul', text: "Le temps de génération suit presque le nombre d'étapes. Une LoRA de type Lightning donne un résultat en quelques étapes, avec un peu moins de variété. Mon workflow vidéo s'en sert." },
      { title: 'Travailler petit, puis agrandir', gain: 'mémoire et temps', text: "Doubler la largeur et la hauteur multiplie les pixels par quatre. Mieux vaut chercher la bonne image en petit format, puis l'agrandir. Un décodage VAE par tuiles évite le pic de mémoire final." },
      { title: "Surveiller le contexte d'un LLM", gain: 'mémoire', text: "Un modèle de langage garde en mémoire ce qu'il a déjà lu : c'est le cache KV, qui grandit avec la longueur du texte. Réduire la fenêtre de contexte libère de la VRAM sans changer de modèle." },
      { title: 'Mesurer avant de changer', gain: 'bon diagnostic', text: 'nvidia-smi affiche la VRAM et l\'activité du GPU. VRAM pleine et GPU peu actif : le modèle attend sans doute ses données. GPU à 100 % : il faut réduire les étapes ou la résolution.' },
    ],
    sourcesLabel: 'Sources',
    sources: [
      { name: 'ComfyUI, Dynamic VRAM', url: 'https://blog.comfy.org/p/dynamic-vram-in-comfyui-saving-local' },
      { name: 'TensorFlow, sécurité', url: 'https://github.com/tensorflow/tensorflow/blob/master/SECURITY.md' },
      { name: 'Keras, load_model', url: 'https://keras.io/api/models/model_saving_apis/model_saving_and_loading/' },
    ],
  },
};

const en: LocalAI = {
  models: {
    title: 'Where to find models without taking risks',
    lead: 'A downloaded model is a file from the Internet, and some formats can run code. So I start from known sources, then check the file.',
    groups: [
      {
        id: 'comfyui',
        label: 'ComfyUI',
        intro: 'For diffusion models, LoRAs and the nodes used in workflows.',
        sources: [
          { name: 'Hugging Face', url: 'https://huggingface.co/Comfy-Org', tip: "Start from the publisher's official account (Comfy-Org, black-forest-labs, microsoft) and read the scan result shown next to each file." },
          { name: 'ComfyUI workflows', url: 'https://comfy.org/workflows', tip: "The project's own workflow examples. A good starting point before looking for files elsewhere." },
          { name: 'ComfyUI Registry', url: 'https://registry.comfy.org', tip: 'For custom nodes. A node is Python code: read the source repository and keep the number of extensions low.' },
          { name: 'Civitai', url: 'https://civitai.com', tip: 'Community models, so take more care: .safetensors only, with reviews and an active author.' },
        ],
      },
      {
        id: 'tensorflow',
        label: 'TensorFlow',
        intro: 'For TensorFlow and Keras models: classification, segmentation, text.',
        sources: [
          { name: 'Kaggle Models', url: 'https://www.kaggle.com/models', tip: 'The catalogue that took over TensorFlow Hub models. Choose the ones published by their original maker, such as Google.' },
          { name: 'KerasHub', url: 'https://keras.io/keras_hub/', tip: "The Keras team's library of pretrained models, loaded by name from your code." },
          { name: 'Keras Applications', url: 'https://keras.io/api/applications/', tip: 'Classic image networks (ResNet, EfficientNet) that ship with Keras. A good starting point.' },
          { name: 'Hugging Face', url: 'https://huggingface.co/models?library=keras', tip: "Filter by the Keras or TensorFlow library, and prefer the original publisher's account." },
        ],
      },
    ],
    checksTitle: 'What I check before loading a file',
    checks: [
      { title: 'Prefer .safetensors', text: 'This format only holds weights. Files in .ckpt, .pt and .bin often rely on pickle, which can run code when opened.' },
      { title: 'Keep safe_mode on in Keras', text: 'By default, load_model blocks unsafe Lambda layers in the .keras format. Setting safe_mode=False can let a file run code.' },
      { title: 'Do not rely on the scanner alone', text: 'In 2025, malicious models got past the Hugging Face scan. A green result lowers the risk, it does not remove it.' },
      { title: 'Compare the hash and isolate', text: 'Check the SHA-256 when it is published, and test an unknown model in an isolated environment. TensorFlow asks for the same.' },
    ],
  },
  hardware: {
    title: 'What happens inside the machine when a model runs',
    lead: 'A model is a huge pile of numbers to multiply. Often the limit is not the maths but the time spent bringing those numbers to the graphics processor.',
    path: [
      { name: 'SSD', role: 'stores the model', speed: '≈ 7 GB/s', text: 'Weights sleep here between two uses. An NVMe SSD mostly shortens the first load and model switches.' },
      { name: 'RAM + CPU', role: 'prepares the work', speed: '≈ 90 GB/s', text: 'The CPU has few cores, but very versatile ones. It reads files, splits text and gives orders to the GPU. It can run a small model on its own, more slowly.' },
      { name: 'PCIe', role: 'links the two', speed: '≈ 32 GB/s', text: 'The narrowest passage between RAM and the graphics card. If the model does not fit in VRAM, part of the weights travels through here during the computation, and everything slows down.' },
      { name: 'VRAM', role: 'holds the weights', speed: '≈ 1,000 GB/s', text: "The graphics card's memory. Weights, images in progress and a language model's context must fit in it together. It is the first number to look at." },
      { name: 'GPU', role: 'multiplies', speed: 'thousands of cores', text: 'Thousands of simple cores do the same operation at the same time. That is exactly what the matrix multiplications of a neural network need.' },
    ],
    pathNote: 'Orders of magnitude: NVMe 4.0 SSD, dual-channel DDR5, PCIe 4.0 x16, high-end card such as an RTX 4090.',
    calc: {
      title: 'Does my model fit in memory?',
      params: 'Model size',
      precision: 'Weight precision',
      vram: 'Card VRAM',
      unit: 'billion parameters',
      weights: 'Model weights',
      total: 'With a 20% margin',
      verdict: {
        fits: 'It fits entirely on the card: full speed.',
        partial: 'It does not fit entirely: part of it stays in RAM, and it will be slower.',
        no: 'Far too big: lower the precision or pick a smaller model.',
      },
      note: 'Simple maths: parameters × bytes per parameter. The margin covers part of the computation; video, large images and long contexts need more.',
    },
    tipsTitle: 'Optimise a local model, in this order',
    tips: [
      { title: 'Lower the precision', gain: 'memory ÷ 2 to ÷ 4', text: 'Going from FP16 to FP8 halves the size, and Q4 cuts it by almost four. The loss is often small in FP8 and easier to see in Q4. In ComfyUI, GGUF needs a community extension.' },
      { title: 'Let ComfyUI manage VRAM', gain: 'fewer crashes', text: 'Since March 2026, Dynamic VRAM loads weights on demand on Nvidia cards, on Windows and Linux. Almost full VRAM is then normal. Older settings such as --lowvram mostly matter when it is turned off.' },
      { title: 'Use fewer steps', gain: 'compute time', text: 'Generation time almost follows the number of steps. A Lightning-type LoRA gives a result in a few steps, with slightly less variety. My video workflow uses one.' },
      { title: 'Work small, then upscale', gain: 'memory and time', text: 'Doubling width and height means four times the pixels. It is better to find the right image at a small size, then upscale it. Tiled VAE decoding avoids the final memory peak.' },
      { title: "Watch an LLM's context", gain: 'memory', text: 'A language model keeps what it has already read in memory: this is the KV cache, and it grows with the length of the text. A smaller context window frees VRAM without changing the model.' },
      { title: 'Measure before changing', gain: 'right diagnosis', text: 'nvidia-smi shows VRAM and GPU activity. Full VRAM and an idle GPU: the model is probably waiting for data. GPU at 100%: reduce steps or resolution.' },
    ],
    sourcesLabel: 'Sources',
    sources: [
      { name: 'ComfyUI, Dynamic VRAM', url: 'https://blog.comfy.org/p/dynamic-vram-in-comfyui-saving-local' },
      { name: 'TensorFlow, security', url: 'https://github.com/tensorflow/tensorflow/blob/master/SECURITY.md' },
      { name: 'Keras, load_model', url: 'https://keras.io/api/models/model_saving_apis/model_saving_and_loading/' },
    ],
  },
};

export const getLocalAI = (lang: Language): LocalAI => (lang === 'fr' ? fr : en);

/** Octets par paramètre ; Q4 : 4 bits + métadonnées de quantification */
export const PRECISIONS = [
  { id: 'FP32', bytes: 4 },
  { id: 'FP16', bytes: 2 },
  { id: 'FP8', bytes: 1 },
  { id: 'Q4', bytes: 0.56 },
] as const;

export const VRAM_SIZES = [8, 12, 16, 24, 32] as const;
