# AGENTS.md — Guide de référence du repo

Portfolio personnel de **Quentin COLPART** (React 18 + TypeScript + Vite + Tailwind 3.4 + Framer Motion + Lucide + three.js + React Router (HashRouter)), déployé sur GitHub Pages.

## Commandes

```bash
npm run dev        # serveur de développement (http://localhost:5173)
npm run build      # build production dans dist/
npm run preview    # prévisualisation du build
npm run lint       # ESLint (doit rester à 0 erreur)
npm run typecheck  # tsc --noEmit -p tsconfig.app.json (vérifie src/)
```

## Structure

```
src/
├── App.tsx                          # Page unique + redirection
├── main.tsx                         # Providers : ThemeProvider > LanguageProvider > HashRouter
├── error.tsx                        # Entrée de /404.html (racine du repo) : page d'erreur servie par GitHub Pages
├── index.css                        # ✏️ TOKENS DE THÈME (variables CSS clair/sombre) + body
├── contexts/
│   ├── ThemeContext.tsx             # useTheme : theme light/dark + localStorage + système
│   ├── IntroContext.tsx             # useIntro : intro d'ouverture (classe `intro-on` posée par index.html) → `ready`
│   ├── ParcoursContext.tsx          # useParcours : compétence choisie ↔ expériences liées (accueil)
│   ├── ProjectsContext.tsx          # useProjects : projet ouvert dans le panneau
│   ├── ContactContext.tsx           # useContact : openContact('message' | 'meeting' | 'cv')
│   └── LanguageContext.tsx          # useLanguage : { lang, setLang, t } — t = textes UI de la langue active
├── hooks/                           # useScrollSpy · useShortScreen (téléphone couché → grille) · useLanguage · useTheme · useReducedMotion
├── data/                            # ✏️ TOUTES les données métier (doublées FR/EN)
│   ├── experiences.ts               # getExperiences(lang)
│   ├── projects.ts                  # getProjects(lang) — base commune (domains : domaine + spécialités, plusieurs possibles) + textes FR/EN ; rapports PDF publics dans public/docs/projects/
│   ├── comfyui.ts                   # getComfyUIWorkflows(lang)
│   ├── skillLinks.ts                # compétence (id de skills.groups[].items[].id) → expériences, école (ESIEA) et projets
│   ├── domains.ts                   # couleur de chaque domaine (tokens --domain-*), partagée par Compétences et Projets
│   ├── ondine.ts                    # image Ondine (public/images/ondine.webp) + vrais réglages de génération
│   ├── localAI.ts                   # getLocalAI(lang) : sources de modèles, CPU/GPU, optimisation (faits datés)
│   ├── cyberImpact.ts               # getCyberImpact(lang) : section Cyber (avant/maintenant)
│   ├── contact.ts                   # adresse publique + lien mailto prérempli (la fenêtre de contact ouvre l'appli mail du visiteur)
│   ├── logo.ts                      # tracé du logo Q (même dessin que le favicon)
│   ├── trellisDemo.ts               # démo image → 3D : image d'entrée + OBJ (public/models/), drapeau isPlaceholder
│   └── translations/fr.json · en.json   # textes UI (compétences {id,label}, certifications, intro, studio…)
├── types/                           # interfaces (project, experience, comfyui, language)
├── assets/fonts/                    # Bricolage Grotesque (display) + JetBrains Mono (données), auto-hébergées
├── pages/                           # HomePage (page unique, les autres adresses y ramènent) · HardwarePage (/materiel, seule page à part : « quel modèle pour ma machine », lien en haut à droite du Studio IA) · ErrorPage (404, et 403 pour les adresses sensibles ; pas de robots.txt : il ramène à l'accueil)
└── components/
    ├── layout/      Navigation.tsx · SectionMenu.tsx (menu des sections + fenêtre de contact) · Footer.tsx · LegalPanel.tsx (mentions légales, confidentialité, crédits : à tenir à jour si un service tiers, cookie ou formulaire est ajouté) · Intro.tsx (le logo Q s'écrit puis rejoint la barre du haut, 1×/session) · LatentGrain.tsx (grain qui se « débruite » au scroll)
    ├── sections/    Hero (métier GRC dans le titre) · About · Skills (tableau de câblage compétences ↔ lieux de pratique) · Experience (liste au scroll, année épinglée + détail ; jamais de lieu ni de photo de site) · Projects (filtre épinglé domaine → spécialité + roue verticale de cartes au scroll) · Cyber (impact sur le SI, avant/maintenant) · Studio (hub IA à onglets : t2i, i2v, i3d, modèles sûrs, CPU/GPU) · Contact
    ├── generative/  LatentReveal.tsx (débruitage simulé d'une vraie image, canvas 2D) · MeshReveal.tsx (OBJ : bruit → voxels → mesh, three.js, en lazy)
    ├── studio/      NodeFlow.tsx (workflow en 4-5 nœuds, sans interaction) · HardwareGuide.tsx (contenu de /materiel)
    ├── ui/          Button · Logo (tracé dans data/logo.ts) · SectionHeader · FilterPills (filtre compact ; téléphone : `segmented` ou `scroll`) · SidePanel (panneau modal depuis la droite) · ContactDialog (fenêtre de contact) · ErrorBoundary (à mettre autour de tout composant `lazy` : sinon un fichier introuvable efface la page) · Tabs (onglets ?param=) · LanguageToggle · ThemeToggle
    ├── three/       cssColor.ts (lecture des tokens CSS)
    └── reactbits/   SplitText · SpotlightCard
```

## Règles non négociables

1. **I18N** : tout nouveau texte doit exister en FR **et** EN (`fr.json` + `en.json`). Les données métier sont doublées dans `src/data/*.ts` via `xxxFR` / `xxxEN` + `getXxx(lang)`.
2. **Thème** : jamais de couleur hardcodée (`bg-gray-900`, `text-white`…). Utiliser les **tokens sémantiques** de `tailwind.config.js` :
   - `surface`/`surface-2`/`surface-3` (fond page / cartes / footer)
   - `content`/`content-muted`/`content-faint` (textes)
   - `border`/`border-strong` (bordures — avec `/10`, `/40`… pour l'opacité)
   - `accent`/`accent-2` (bleu/violet · dégradés) · `action` (boutons primaires)
   - `glass`/`glass-hover` (cartes translucides — équivalent de `bg-white/5`)
   - Modifier une palette = ne toucher que `src/index.css` (variables :root/[data-theme]).
3. **ThemeContext** : le thème est au niveau du `<html data-theme=...>` ; défaut = système, ensuite mémorisé dans `localStorage['preferred-theme']`. Ne pas dupliquer cette logique.
4. **Rajouter une section** : créer `src/components/sections/X.tsx` → l'ajouter dans `App.tsx` → textes dans les 2 fichiers de traductions.
5. **Langues** : `const { t } = useLanguage()` partout. Seul `LanguageContext.tsx` importe les JSON.
6. **Schémas animés** : préférer un schéma animé (Framer Motion / SVG, `NodeFlow`, `MeshReveal`) à un pavé de texte. Toujours respecter `useReducedMotion`, utiliser de vrais `<button>` pour les éléments cliquables, vérifier à 375 px sans scroll horizontal.
7. **.gitignore** : git est insensible à la casse sous Windows, donc ancrer les motifs de dossiers racine (`/COMFYUI/`).
8. **Sécurité** : la CSP est écrite dans le HTML au build (`vite.config.ts`, `csp()`). Tout nouveau service externe (image, police, script, `fetch`) est bloqué tant qu'il n'y est pas ajouté : tester avec `npm run build` puis `npm run preview`, car elle est absente en dev. Les actions GitHub sont fixées par hash ; Dependabot ouvre une PR groupée par mois.

## Direction artistique « Espace latent »

- Le site raconte la génération d'une image : grain qui se débruite au scroll, nœuds et câbles ComfyUI comme fil conducteur, Ondine (Guilty Species) en pièce maîtresse.
- Le métier affiché est la **GRC** : hero, Compétences, pied de page. Ne pas redéplier le sigle, et rester discret sur les dashboards.
- Image d'un projet : sur sa carte seulement, pas dans le panneau de détail.
- Largeur : contenu centré en `max-w-7xl`, même sur grand écran (une version pleine largeur a été essayée puis écartée).
- Pas de texte qui explique comment utiliser le site (« faites défiler », « choisissez… ») : l'interface doit se comprendre seule.
- Une couleur par domaine (`--domain-*`), la même dans Compétences et Projets.
- Textes : des faits, en phrases courtes. Pas de slogan ni de phrase d'accroche, pas de « ce n'est pas X, c'est Y », pas de badge clignotant.
- Hero typographique, sans image ni décor : nom, métier, deux actions, trois repères. Pas de style « verre » ni de batch de projets.
- Mise en page éditoriale **alignée à gauche** (pas de section centrée). Titres en `font-display`, `font-mono` réservé aux données (étapes, scores, paramètres).
- Un titre de section se révèle par masque (`SectionHeader`) ; pas de révélation lettre par lettre, pas d'eyebrow au-dessus des titres.
- Animations Framer Motion déclenchées par un parent visible (un élément masqué par `overflow-hidden` n'intersecte jamais).

## Fichiers à ne JAMAIS commiter

- `Portfolio Projets de Quentin.txt` (notes source du profil — les infos sont intégrées dans `profil.md`)
- `public/doc/*` (CV/photos) et tout contenu privé sous `public/`
- `/cv/` (CV en HTML + PDF, une page, ATS) : jamais publié, envoyé par mail sur demande
- `node_modules/`, `dist/`

Toujours vérifier avec `git status` avant tout commit.

## Profil utilisateur

Informations complètes (projets perso/scolaires, expériences, skills, centres d'intérêt, FR + EN) : **`profil.md`** à la racine. C'est la source de vérité pour tout contenu biographique — le mettre à jour en même temps que les données du site.