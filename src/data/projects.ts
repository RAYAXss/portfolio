import type { Language } from '../types/language';
import type { Project, ProjectDomain, ProjectLink } from '../types/project';

/*
 * Projets : la partie commune (domaines, liens, captures, outils) est écrite une fois,
 * les textes sont doublés FR / EN.
 * L'ordre de `base` est celui des cartes : les projets cyber d'abord.
 * domains : un projet peut relever de plusieurs domaines, le premier est le principal ;
 * les libellés des spécialités sont dans projects.specialties (fr.json / en.json).
 * Pour ajouter un rapport ou un mémoire : déposer le PDF dans public/docs/projects/
 * puis ajouter { kind: 'report', url: file('docs/projects/nom.pdf') } dans links.
 */

const file = (path: string) => `${import.meta.env.BASE_URL}${path}`;
const img = (name: string) => file(`images/${name}`);

interface ProjectBase {
  id: string;
  domains: ProjectDomain[];
  techStack: string[];
  images: string[];
  links: ProjectLink[];
}

type ProjectText = Pick<Project, 'title' | 'summary' | 'description' | 'highlights' | 'context' | 'status'> &
  Partial<Pick<Project, 'techStack'>>; // techStack ici seulement s'il se traduit

const base: ProjectBase[] = [
  {
    id: 'chronos',
    domains: [
      { category: 'cyber', specialties: ['offensive', 'crypto'] },
      { category: 'dev', specialties: ['web'] },
    ],
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'JWT (jose)', 'bcrypt'],
    images: [img('CHRONOS.png')],
    links: [],
  },
  {
    id: 'rootme',
    domains: [{ category: 'cyber', specialties: ['offensive'] }],
    techStack: ['CTF', 'Pentesting'],
    images: [img('rootme-preview.png')],
    links: [{ kind: 'profile', url: 'https://www.root-me.org/RAYAX' }],
  },
  {
    id: 'password-manager',
    domains: [
      { category: 'cyber', specialties: ['crypto', 'data-protection'] },
      { category: 'dev', specialties: ['desktop'] },
    ],
    techStack: ['Python', 'Argon2', 'PBKDF2', 'Fernet (AES)', 'ttkbootstrap'],
    images: [img('password-manager-preview.png')],
    links: [],
  },
  {
    id: 'trainup',
    domains: [
      { category: 'cyber', specialties: ['certifications'] },
      { category: 'dev', specialties: ['web'] },
    ],
    techStack: ['React', 'TypeScript', 'Vite', 'PWA'],
    images: [img('trainup-preview.webp')],
    links: [
      { kind: 'demo', url: 'https://train-up-three.vercel.app' },
      { kind: 'code', url: 'https://github.com/RAYAXss/TrainUp' },
    ],
  },
  {
    id: 'local-watermark',
    domains: [
      { category: 'cyber', specialties: ['data-protection'] },
      { category: 'dev', specialties: ['web'] },
    ],
    techStack: ['HTML / CSS / JS', 'pdf-lib'],
    images: [img('local-watermark.png')],
    links: [{ kind: 'code', url: 'https://github.com/RAYAXss/local_watermark' }],
  },
  {
    id: 'guilty-species',
    domains: [{ category: 'dev', specialties: ['game', 'web'] }],
    techStack: ['React', 'TypeScript', 'three.js', 'Vite', 'Vitest'],
    images: [img('guilty-species-preview.png')],
    links: [
      { kind: 'demo', url: 'https://guilty-species.vercel.app' },
      { kind: 'code', url: 'https://github.com/RAYAXss/guilty_species' },
    ],
  },
  {
    id: 'blablamime',
    domains: [{ category: 'dev', specialties: ['game', 'web'] }],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'three.js', 'dnd-kit', 'Vitest'],
    images: [img('blablamime-preview.webp')],
    links: [
      { kind: 'demo', url: 'https://blablamime.vercel.app' },
      { kind: 'code', url: 'https://github.com/RAYAXss/Blablamime' },
    ],
  },
  {
    id: 'quiz-maker',
    domains: [{ category: 'dev', specialties: ['web', 'realtime'] }],
    techStack: ['Node.js', 'Express', 'Vercel Functions', 'Upstash Redis', 'HTML / CSS / JS'],
    images: [img('quiz-maker-preview.webp')],
    links: [
      { kind: 'demo', url: 'https://quiz-maker-alpha-three.vercel.app' },
      { kind: 'code', url: 'https://github.com/RAYAXss/quiz-maker' },
    ],
  },
  {
    id: 'cutclips',
    domains: [{ category: 'dev', specialties: ['automation'] }],
    techStack: ['Python', 'HTML', 'CSS'],
    images: [img('vertical-clips-preview.png')],
    links: [{ kind: 'code', url: 'https://github.com/RAYAXss/CutClips' }],
  },
  {
    id: 'videoloader',
    domains: [{ category: 'dev', specialties: ['desktop'] }],
    techStack: ['Python', 'Tkinter'],
    images: [img('video-loader-preview.png')],
    links: [{ kind: 'code', url: 'https://github.com/RAYAXss/VideoLoader' }],
  },
  {
    id: 'disk-analyzer',
    domains: [{ category: 'dev', specialties: ['desktop'] }],
    techStack: ['Python', 'Tkinter'],
    images: [img('disk-analyzer-preview.png')],
    links: [{ kind: 'code', url: 'https://github.com/RAYAXss/disk_analyzer' }],
  },
  {
    id: 'drawing-overlay',
    domains: [{ category: 'dev', specialties: ['web', 'realtime'] }],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'WebRTC', 'Canvas API'],
    images: [img('drawing-overlay.png')],
    links: [
      { kind: 'demo', url: 'https://drawing-overlay.vercel.app' },
      { kind: 'code', url: 'https://github.com/RAYAXss/drawing-overlay' },
    ],
  },
  {
    id: 'hip-prosthesis',
    domains: [{ category: 'mechanical', specialties: ['cad', 'fem', 'additive', 'lca'] }],
    techStack: [],
    images: [],
    links: [],
  },
  {
    id: 'prosthetic-foot',
    domains: [{ category: 'mechanical', specialties: ['cad', 'fem', 'additive', 'testing'] }],
    techStack: [],
    images: [],
    links: [],
  },
  {
    id: 'vr-unity',
    domains: [{ category: 'dev', specialties: ['game', 'xr'] }],
    techStack: ['Unity', 'C#', 'VR'],
    images: [],
    links: [],
  },
  {
    id: 'nao',
    domains: [{ category: 'dev', specialties: ['robotics'] }],
    techStack: ['NAO', 'Python'],
    images: [],
    links: [],
  },
];

const textFR: Record<string, ProjectText> = {
  'guilty-species': {
    title: 'Guilty Species',
    summary: 'Jeu de logique et de déduction : trouver le coupable parmi des créatures fantastiques.',
    description:
      "Chaque énigme réunit des créatures de Fantolia (elfes, orcs, dragons…), leurs déclarations et une règle globale, par exemple « exactement deux personnages disent la vérité ». Le joueur croise les indices pour démasquer le coupable : aucune part de hasard, chaque énigme a une seule solution logique.",
    highlights: [
      'Moteur de puzzles indépendant de l’interface : génération, solveur et vérification de l’unicité de la solution',
      'Trois modes : jeu libre à difficulté croissante, tutoriel guidé et campagne de 18 niveaux',
      'Fond 3D de cartes flottantes en three.js, audio réglable, interface React responsive',
    ],
    context: 'Projet personnel',
  },
  blablamime: {
    title: 'Blablamime',
    summary: 'Jeu de soirée sur un seul téléphone : 2 à 4 équipes, 3 manches, plus de 800 mots.',
    description:
      "Les équipes font deviner les mêmes mots en trois manches, avec de moins en moins d'indices : raconter, un seul mot, puis mimer. Une personne tient le téléphone, son équipe cherche.",
    highlights: [
      'Plus de 800 mots répartis en 11 thèmes et 3 niveaux de difficulté',
      'Équipes de tailles libres, modifiables par glisser-déposer ; tours de 30, 45 ou 60 s',
      "Swipe sur mobile, correction des erreurs en fin de tour, reprise d'une partie interrompue",
      'Sons synthétisés avec Web Audio et fond animé en three.js',
      "Aucun compte ni pistage : les données restent sur l'appareil",
    ],
    context: 'Projet personnel',
  },
  trainup: {
    title: 'TrainUp',
    summary: "Entraînement aux certifications IT : ISO 27001, Security+, CISSP, CISM… avec examens blancs chronométrés.",
    description:
      "Application web pour préparer 17 certifications, dont 7 en cybersécurité, avec 663 questions originales. Chaque réponse est expliquée, juste ou fausse. Pour ISO 27001, trois examens sont couverts : Foundation, Lead Implementer et Lead Auditor.",
    highlights: [
      'Examens blancs chronométrés, avec les questions réparties selon les domaines de chaque certification',
      'Fiches de révision et vocabulaire anglais / français',
      'Objectif du jour, série et badges, suivis par Ginger, le chat à lunettes de soleil',
      'Installable sur mobile et utilisable hors connexion',
      'Sans compte : les progrès restent dans le navigateur et peuvent être exportés',
    ],
    context: 'Projet personnel',
  },
  cutclips: {
    title: 'CutClips',
    summary: 'Génère automatiquement des clips verticaux pour les réseaux sociaux.',
    description:
      'Outil qui découpe des vidéos en clips au format vertical, prêts à publier sur TikTok et les réseaux sociaux.',
    highlights: ['Découpage et mise au format vertical automatisés en Python', 'Interface web simple en HTML / CSS'],
    context: 'Projet personnel',
  },
  'quiz-maker': {
    title: 'Quiz Maker',
    summary: 'Quiz en direct : les joueurs rejoignent depuis leur téléphone et répondent en temps réel.',
    description:
      "Application de quiz en direct : l'animateur projette l'écran de jeu, les joueurs rejoignent depuis leur téléphone avec un QR code, un lien ou un code à 6 chiffres. Un tableau de bord suit les joueurs et les statistiques en temps réel, avec un rapport par partie.",
    highlights: [
      'Éditeur de quiz : 2 à 4 réponses par question, minuteur de 5 à 120 s ou illimité, image de fond optionnelle',
      "Écran de jeu en direct : salle d'attente, questions minutées, répartition des votes, classement et podium",
      'Score selon la rapidité : 1000 points pour une bonne réponse immédiate, 500 au dernier moment',
      'Reprise de la partie après un rechargement ou une coupure réseau',
      'Tableau de bord en temps réel et export CSV',
    ],
    context: 'Projet personnel',
  },
  chronos: {
    title: 'CHRONOS',
    summary: 'CTF pédagogique : 28 quêtes de sécurité offensive dans une taverne hors du temps.',
    description:
      "CTF (Capture The Flag) pédagogique au thème fantasy : 28 quêtes de sécurité offensive avec un vrai backend, des comptes joueurs et une vérification des flags côté serveur. Les vulnérabilités sont réellement exploitables mais confinées à l'application, ce qui permet de la déployer publiquement sans risque.",
    highlights: [
      '28 quêtes : cryptographie, injections (SQLi, NoSQL, XSS, commande), contrôle d’accès (IDOR, LFI, SSRF), authentification',
      'Flags vérifiés côté serveur par hash SHA-256, jamais envoyés au client',
      'Potion d’indice : révèle un indice mais plafonne la quête à 50 % des points',
      'Vulnérabilités confinées : shell simulé en mémoire, SSRF limité aux routes internes',
      'Sessions JWT en cookie httpOnly, mots de passe hachés avec bcrypt',
    ],
    context: 'Projet personnel',
  },
  rootme: {
    title: 'Root-Me',
    summary: 'Challenges de cybersécurité pour pratiquer la sécurité offensive.',
    description:
      "Pratique régulière sur la plateforme Root-Me pour progresser sur les techniques d'attaque et mieux comprendre ce qu'il faut défendre.",
    highlights: ['Challenges CTF', 'Pratique du pentest en environnement contrôlé'],
    context: 'Pratique personnelle',
  },
  'password-manager': {
    title: 'Password Manager',
    summary: 'Coffre-fort de mots de passe local, chiffré et protégé par un mot de passe maître.',
    description:
      "Application de bureau « Secure Vault » en Python : les identifiants sont stockés dans un coffre chiffré sur le disque, déverrouillé uniquement par le mot de passe maître. Le projet met en pratique les bonnes pratiques de stockage des secrets : hachage lent, sel aléatoire et chiffrement authentifié.",
    highlights: [
      'Mot de passe maître haché avec Argon2 (jamais stocké en clair)',
      'Clé dérivée par PBKDF2-HMAC-SHA256 (600 000 itérations, sel aléatoire de 16 octets)',
      'Coffre chiffré avec Fernet (AES + HMAC), rechiffré lors du changement de mot de passe maître',
      'Interface ttkbootstrap : ajout, modification, suppression des entrées, thèmes',
    ],
    context: 'Projet personnel',
  },
  'local-watermark': {
    title: 'Filigrane',
    summary: 'Filigrane et rédaction de PDF/images, entièrement dans le navigateur : aucun fichier transmis.',
    description:
      "Application web en page unique pour marquer ou censurer des documents sensibles avant de les envoyer. Tout le traitement se fait côté client (CSP qui bloque toute requête réseau) : PDF, PNG, JPG ou WebP ne quittent jamais l'appareil.",
    highlights: [
      'Filigrane en mosaïque ou centré, texte avec variable {date}, réglages d’opacité, taille, angle et espacement',
      'Aplatissement du PDF (pdf-lib) pour rendre le filigrane impossible à retirer',
      'Outil de rédaction « boîte noire » qui détruit les pixels sous la zone sélectionnée, avec annotation (stylo, surligneur, texte) et annulation',
      'Glisser-déposer, PDF multi-pages avec navigation, jusqu’à 50 Mo',
    ],
    context: 'Projet personnel',
  },
  'drawing-overlay': {
    title: 'Drawing Overlay',
    summary: 'Dessiner en calquant un modèle affiché en transparence sur le flux de la caméra.',
    description:
      "Application web qui superpose une image de référence, semi-transparente, au-dessus du flux vidéo de la caméra : poser une feuille (ou une tablette) devant soi et dessiner par-dessus le modèle comme sur une table lumineuse, sans imprimante ni calque physique.",
    highlights: [
      'Flux caméra en arrière-plan (WebRTC), avec choix et bascule entre caméras disponibles',
      'Import d’image de référence, réglages d’opacité et de taille superposés en direct',
      'Dessin au doigt/souris par-dessus (trait, gomme, annulation), préférences sauvegardées en local',
    ],
    context: 'Projet personnel',
  },
  videoloader: {
    title: 'VideoLoader',
    summary: 'Charge et gère des vidéos chiffrées depuis une interface locale.',
    description: 'Application de bureau pour charger, organiser et lire des vidéos chiffrées en local.',
    highlights: ['Interface de bureau en Tkinter', 'Gestion de vidéos chiffrées en local'],
    context: 'Projet personnel',
  },
  'disk-analyzer': {
    title: 'Disk Analyzer',
    summary: "Analyse l'occupation du disque et repère les fichiers volumineux.",
    description: "Outil de bureau qui parcourt le disque et met en évidence les dossiers et fichiers qui prennent le plus de place.",
    highlights: ['Parcours du système de fichiers en Python', 'Interface Tkinter'],
    context: 'Projet personnel',
    status: 'En développement',
  },
  'hip-prosthesis': {
    title: 'Prothèse de hanche',
    summary: "Faisabilité d'une tige de prothèse de hanche en titane imprimé en 3D.",
    description:
      "Étude de faisabilité technico-économique et environnementale d'une tige de prothèse de hanche en titane produite par fabrication additive.",
    highlights: [
      'Analyse de marché',
      'Modélisation CAO',
      'Validation mécanique par éléments finis',
      "Analyse du cycle de vie et de l'impact environnemental de la fabrication additive",
    ],
    context: 'EPF, M2 (semestre 1)',
    techStack: ['CAO', 'Éléments finis', 'Fabrication additive', 'ACV'],
  },
  'prosthetic-foot': {
    title: 'Pied prothétique',
    summary: 'Deux pieds prothétiques pour enfants et un socle de test, imprimés en 3D.',
    description:
      'Conception et impression 3D de deux pieds prothétiques pour enfants et du socle qui sert à les tester. Les résultats respectent la majorité des exigences fonctionnelles (traction, résistance, connectique).',
    highlights: ['Cahier des charges', 'Modélisation CAO et choix des matériaux', 'Essais mécaniques (Instron) et simulation FEM'],
    context: 'EPF, M1 (semestre 1)',
    techStack: ['CAO', 'Impression 3D', 'Instron', 'FEM'],
  },
  'vr-unity': {
    title: 'Jeu en réalité virtuelle',
    summary: 'Jeu VR développé sur Unity en C#.',
    description: 'Création d’un jeu en réalité virtuelle sur Unity, codé en C# orienté objet.',
    highlights: ['Programmation orientée objet en C#', 'Interactions en réalité virtuelle'],
    context: 'EPF, M1 (semestre 2)',
  },
  nao: {
    title: 'Robot NAO',
    summary: 'Programmer un robot NAO pour aider les seniors au quotidien.',
    description: 'Programmation d’un robot humanoïde NAO pour faciliter la vie quotidienne des personnes âgées.',
    highlights: ['Programmation du robot en Python'],
    context: 'EPF, L3 (semestre 2)',
  },
};

const textEN: Record<string, ProjectText> = {
  'guilty-species': {
    title: 'Guilty Species',
    summary: 'Logic and deduction game: find the culprit among fantasy creatures.',
    description:
      'Each puzzle brings together creatures of Fantolia (elves, orcs, dragons…), their statements and a global rule such as "exactly two characters tell the truth". The player cross-checks the clues to unmask the culprit: no luck involved, every puzzle has exactly one logical solution.',
    highlights: [
      'Puzzle engine independent from the UI: generation, solver and uniqueness check',
      'Three modes: free play with rising difficulty, guided tutorial and an 18-level campaign',
      'three.js floating-card 3D background, adjustable audio, responsive React interface',
    ],
    context: 'Side project',
  },
  blablamime: {
    title: 'Blablamime',
    summary: 'Party game on a single phone: 2 to 4 teams, 3 rounds, 800+ words.',
    description:
      'Teams make others guess the same words over three rounds, with fewer and fewer clues: describe, one word only, then mime. One person holds the phone while their team guesses.',
    highlights: [
      '800+ words (in French) across 11 themes and 3 difficulty levels',
      'Teams of any size, edited by drag and drop; 30, 45 or 60 s turns',
      'Mobile swipe, corrections at the end of each turn, interrupted games can be resumed',
      'Sounds synthesised with Web Audio and a three.js animated background',
      'No account or tracking: data stays on the device',
    ],
    context: 'Personal project',
  },
  trainup: {
    title: 'TrainUp',
    summary: 'Practice for IT certifications: ISO 27001, Security+, CISSP, CISM… with timed mock exams.',
    description:
      'A web app to prepare for 17 certifications, 7 of them in cybersecurity, with 663 original questions. Every answer is explained, right or wrong. For ISO 27001, three exams are covered: Foundation, Lead Implementer and Lead Auditor.',
    highlights: [
      'Timed mock exams, with questions spread across the domains of each certification',
      'Revision sheets and English / French vocabulary',
      'Daily goal, streak and badges, followed by Ginger, the cat in sunglasses',
      'Installable on mobile and usable offline',
      'No account: progress stays in the browser and can be exported',
    ],
    context: 'Personal project',
  },
  cutclips: {
    title: 'CutClips',
    summary: 'Automatically generates vertical clips for social media.',
    description: 'A tool that cuts videos into vertical clips, ready to post on TikTok and other social networks.',
    highlights: ['Automated cutting and vertical formatting in Python', 'Simple HTML / CSS web interface'],
    context: 'Side project',
  },
  'quiz-maker': {
    title: 'Quiz Maker',
    summary: 'Live quiz: players join from their phones and answer in real time.',
    description:
      'A live quiz app: the host projects the game screen and players join from their phones with a QR code, a link or a 6-digit code. A dashboard follows players and statistics in real time, with a report for each game.',
    highlights: [
      'Quiz editor: 2 to 4 answers per question, 5 to 120 s or unlimited timer, optional background image',
      'Live game screen: lobby, timed questions, vote breakdown, leaderboard and podium',
      'Speed-based scoring: 1000 points for an instant correct answer, 500 at the last moment',
      'Players keep their place after a reload or a network drop',
      'Real-time dashboard and CSV export',
    ],
    context: 'Personal project',
  },
  chronos: {
    title: 'CHRONOS',
    summary: 'Educational CTF: 28 offensive security quests in a tavern outside time.',
    description:
      'A fantasy-themed educational CTF (Capture The Flag): 28 offensive security quests with a real backend, player accounts and server-side flag checking. The vulnerabilities are genuinely exploitable but contained within the app, so it can be deployed publicly safely.',
    highlights: [
      '28 quests: cryptography, injections (SQLi, NoSQL, XSS, command), access control (IDOR, LFI, SSRF), authentication',
      'Flags checked server-side by SHA-256 hash, never sent to the client',
      'Hint potion: reveals a hint but caps the quest at 50% of its points',
      'Contained vulnerabilities: in-memory simulated shell, SSRF limited to internal routes',
      'JWT sessions in an httpOnly cookie, passwords hashed with bcrypt',
    ],
    context: 'Personal project',
  },
  rootme: {
    title: 'Root-Me',
    summary: 'Cybersecurity challenges to practise offensive security.',
    description: 'Regular practice on Root-Me to improve on attack techniques and better understand what needs defending.',
    highlights: ['CTF challenges', 'Pentesting practice in a controlled environment'],
    context: 'Personal practice',
  },
  'password-manager': {
    title: 'Password Manager',
    summary: 'Local encrypted password vault, protected by a master password.',
    description:
      'A Python desktop app, "Secure Vault": credentials are stored in an encrypted vault on disk, unlocked only by the master password. The project applies good practice for storing secrets: slow hashing, random salt and authenticated encryption.',
    highlights: [
      'Master password hashed with Argon2 (never stored in clear)',
      'Key derived with PBKDF2-HMAC-SHA256 (600,000 iterations, random 16-byte salt)',
      'Vault encrypted with Fernet (AES + HMAC), re-encrypted when the master password changes',
      'ttkbootstrap interface: add, edit and delete entries, themes',
    ],
    context: 'Side project',
  },
  'local-watermark': {
    title: 'Filigrane',
    summary: 'Watermarking and redaction for PDFs/images, entirely in the browser: no file is ever sent.',
    description:
      "A single-page web app to watermark or redact sensitive documents before sending them. All processing happens client-side (a CSP blocks every network request): PDF, PNG, JPG and WebP never leave the device.",
    highlights: [
      'Mosaic or centered watermark, text with a {date} variable, opacity/size/angle/spacing controls',
      'PDF flattening (pdf-lib) to make the watermark impossible to remove',
      'A "black box" redaction tool that destroys the pixels under the selected area, plus annotation (pen, highlighter, text) and undo',
      'Drag-and-drop, multi-page PDF navigation, up to 50 MB',
    ],
    context: 'Personal project',
  },
  'drawing-overlay': {
    title: 'Drawing Overlay',
    summary: 'Draw by tracing a reference image shown transparently over the camera feed.',
    description:
      'A web app that overlays a semi-transparent reference image on top of the live camera feed: set a sheet of paper (or a tablet) in front of you and draw over the model as on a light box, no printer or physical tracing paper needed.',
    highlights: [
      'Camera feed as background (WebRTC), with camera selection and switching',
      'Reference image import, with opacity and size adjusted live over the feed',
      'Finger/mouse drawing on top (stroke, eraser, undo), preferences saved locally',
    ],
    context: 'Personal project',
  },
  videoloader: {
    title: 'VideoLoader',
    summary: 'Loads and manages encrypted videos from a local interface.',
    description: 'A desktop app to load, organise and play encrypted videos locally.',
    highlights: ['Tkinter desktop interface', 'Local handling of encrypted videos'],
    context: 'Side project',
  },
  'disk-analyzer': {
    title: 'Disk Analyzer',
    summary: 'Analyses disk usage and finds large files.',
    description: 'A desktop tool that scans the disk and highlights the folders and files taking the most space.',
    highlights: ['File system scan in Python', 'Tkinter interface'],
    context: 'Side project',
    status: 'In progress',
  },
  'hip-prosthesis': {
    title: 'Hip prosthesis',
    summary: 'Feasibility of a 3D-printed titanium hip prosthesis stem.',
    description: 'Technical, economic and environmental feasibility study of a titanium hip prosthesis stem made by additive manufacturing.',
    highlights: ['Market analysis', 'CAD modelling', 'Finite element mechanical validation', 'Life-cycle and environmental impact assessment of additive manufacturing'],
    context: 'EPF, MSc year 2 (semester 1)',
    techStack: ['CAD', 'Finite elements', 'Additive manufacturing', 'LCA'],
  },
  'prosthetic-foot': {
    title: 'Prosthetic foot',
    summary: 'Two 3D-printed prosthetic feet for children and a test stand.',
    description: 'Design and 3D printing of two prosthetic feet for children and the stand used to test them. Results met most functional requirements (traction, resistance, connection).',
    highlights: ['Specifications', 'CAD modelling and material selection', 'Mechanical testing (Instron) and FEM simulation'],
    context: 'EPF, MSc year 1 (semester 1)',
    techStack: ['CAD', '3D printing', 'Instron', 'FEM'],
  },
  'vr-unity': {
    title: 'Virtual reality game',
    summary: 'VR game built with Unity in C#.',
    description: 'A virtual reality game made with Unity, written in object-oriented C#.',
    highlights: ['Object-oriented programming in C#', 'Virtual reality interactions'],
    context: 'EPF, MSc year 1 (semester 2)',
  },
  nao: {
    title: 'NAO robot',
    summary: 'Programming a NAO robot to help seniors day to day.',
    description: 'Programming a NAO humanoid robot to make daily life easier for elderly people.',
    highlights: ['Robot programming in Python'],
    context: 'EPF, BSc year 3 (semester 2)',
  },
};

export const getProjects = (lang: Language): Project[] => {
  const text = lang === 'fr' ? textFR : textEN;
  return base.map((b) => ({ ...b, ...text[b.id] }));
};
