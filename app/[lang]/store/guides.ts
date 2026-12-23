// Guides Claude vendus sur Gumroad (30 nov. 2026). Une entree = une page /store/<slug>.
export interface Guide {
  slug: string;
  name: string;
  price: string;
  pages: string;
  depth: number;
  /** Categorie : start (debuter), business, build (construire). Donne la couleur de la tranche. */
  cat: "start" | "business" | "build";
  fr: { tagline: string; lede: string; inside: string[]; files?: string };
  en: { tagline: string; lede: string; inside: string[]; files?: string };
}

export const CAT_COLOR = { start: "#1f2f4d", business: "#9ecbe8", build: "#7f9a4c" } as const;

export const GUIDES: Guide[] = [
  {
    slug: "claude-101", name: "Claude 101", price: "9 €", pages: "20", depth: 0.13, cat: "start",
    en: { tagline: "The creator's guide to Claude", lede: "Understand Claude in one evening: the models, the places you use it, and every building block, explained for creators.",
      inside: ["The models, and when to use each one", "Chat, Cowork, Claude Code, Projects, Remote Control, Design: what each place is for", "The building blocks: projects, memory, skills, artifacts, connectors, scheduled tasks, agents", "Which tool for which job, in one table", "How to ask: the four ingredients of a good request", "How to check the work and stay safe", "Your first week, day by day"] },
    fr: { tagline: "Le guide de Claude pour les créatrices", lede: "Comprendre Claude en une soirée : les modèles, les endroits où on l'utilise et toutes les briques, expliqués pour les créatrices et créateurs.",
      inside: ["Les modèles, et quand utiliser chacun", "Chat, Cowork, Claude Code, Projets, Remote Control, Design : à quoi sert chaque endroit", "Les briques : projets, mémoire, skills, artefacts, connecteurs, tâches programmées, agents", "Quel outil pour quel travail, en un tableau", "Comment demander : les quatre ingrédients d'une bonne demande", "Vérifier le travail et rester en sécurité", "Ta première semaine, jour par jour"] },
  },
  {
    slug: "claude-ecosystem", name: "My Claude Ecosystem", price: "12 €", pages: "18", depth: 0.13, cat: "start",
    en: { tagline: "How I run my business with Claude", lede: "A look inside the system I use every day as a photographer and filmmaker: the tools I built with Claude, how they talk to each other, and what I still do myself.",
      inside: ["The pieces: website, planner, content studio, comment machine, media kit, agents", "Three real workflows, step by step", "A normal day and a normal week", "What it replaced, my rules, the mistakes that became rules", "The honest limits", "A 30 day plan to build your own"] },
    fr: { tagline: "Comment je gère mon activité avec Claude", lede: "Une visite du système que j'utilise chaque jour comme photographe et vidéaste : les outils construits avec Claude, comment ils se parlent, et ce que je garde pour moi.",
      inside: ["Les pièces : site, planner, studio de contenu, machine à commentaires, media kit, agents", "Trois vrais parcours, étape par étape", "Une journée et une semaine normales", "Ce que ça a remplacé, mes règles, les erreurs devenues des règles", "Les limites, honnêtement", "Un plan de 30 jours pour construire le tien"] },
  },
  {
    slug: "beginner-pack", name: "Beginner pack", price: "17 €", pages: "38", depth: 0.18, cat: "start",
    en: { tagline: "Claude 101 + My Claude Ecosystem", lede: "Start here. Understand Claude, then see a full creator system built with it.", files: "2 PDF guides · 21 € one by one",
      inside: ["Claude 101: the map of Claude", "My Claude Ecosystem: what it looks like when everything runs"] },
    fr: { tagline: "Claude 101 + My Claude Ecosystem", lede: "Commence ici. Comprends Claude, puis découvre un vrai système de créatrice construit avec.", files: "2 guides PDF · 21 € à l'unité",
      inside: ["Claude 101 : la carte de Claude", "My Claude Ecosystem : à quoi ça ressemble quand tout tourne"] },
  },
  {
    slug: "creator-starter-kit", name: "Creator Business Starter Kit", price: "25 €", pages: "13", depth: 0.14, cat: "business",
    en: { tagline: "Pitch tracker, quote and invoice, and the words for Claude", lede: "The business side of creative work, ready to use.", files: "PDF guide + 2 Excel files",
      inside: ["Outreach Tracker: every place you pitch, with statuses, follow ups and a reply counter", "Quote and Invoice: production, usage rights and exclusivity priced separately", "The exact prompts so Claude fills the tracker, drafts your pitches and prepares your quotes"] },
    fr: { tagline: "Tracker de prospection, devis, facture et les mots pour Claude", lede: "Le côté business du travail créatif, prêt à l'emploi.", files: "Guide PDF + 2 fichiers Excel",
      inside: ["Outreach Tracker : chaque lieu que tu démarches, avec statuts, relances et compteur de réponses", "Devis et facture : production, droits d'usage et exclusivité chiffrés à part", "Les demandes exactes pour que Claude remplisse le tracker, rédige tes pitchs et prépare tes devis"] },
  },
  {
    slug: "live-media-kit", name: "The Live Media Kit", price: "19 €", pages: "11", depth: 0.13, cat: "business",
    en: { tagline: "A media kit that updates itself", lede: "A hidden page on your own website with your live Instagram numbers and audience. Send a link, not an old PDF.",
      inside: ["What a media kit needs, and what it does not", "Meta's rules for insights, checked", "Step by step, with the exact prompts", "Sending it to brands and keeping it safe"] },
    fr: { tagline: "Un media kit qui se met à jour tout seul", lede: "Une page cachée sur ton site avec tes chiffres Instagram en direct. Envoie un lien, pas un vieux PDF.",
      inside: ["Ce qu'il faut dans un media kit, et ce qu'il ne faut pas", "Les règles de Meta, vérifiées", "Étape par étape, avec les demandes exactes", "L'envoyer aux marques et le protéger"] },
  },
  {
    slug: "content-studio", name: "Content Studio", price: "39 €", pages: "27", depth: 0.15, cat: "build",
    en: { tagline: "Every format for every network", lede: "How Claude prepares my reels, carousels, stories, TikToks, Shorts, Threads posts and pins, learns from what works, and how I stay the one who decides.",
      inside: ["The full method, step by step", "One page per format with my real rules and the exact prompt", "The editing sheet, the automatic checks, sounds and trends without copying", "The review page and the weekly review", "The mistakes that became rules"] },
    fr: { tagline: "Tous les formats pour tous les réseaux", lede: "Comment Claude prépare mes reels, carrousels, stories, TikTok, Shorts, posts Threads et épingles, apprend de ce qui marche, et comment je reste celle qui décide.",
      inside: ["La méthode complète, étape par étape", "Une page par format avec mes vraies règles et la demande exacte", "La fiche de montage, les vérifications automatiques, les sons et tendances sans copier", "La page de relecture et le bilan de la semaine", "Les erreurs devenues des règles"] },
  },
  {
    slug: "replace-manychat", name: "Replace ManyChat", price: "35 €", pages: "12", depth: 0.14, cat: "build",
    en: { tagline: "Your own comment to DM machine", lede: "Someone comments a keyword, they get your link in a DM with a button. Built by Claude, on Meta's official API, no monthly fee.", files: "PDF guide + the files for Claude",
      inside: ["Meta app, keys and keywords", "Testing and keeping it running 24/7", "Meta's rules and what to do when something goes wrong", "The folder you give to Claude, so it installs the machine with you"] },
    fr: { tagline: "Ta propre machine commentaire vers DM", lede: "Quelqu'un commente un mot clé, il reçoit ton lien en DM avec un bouton. Construite par Claude, sur l'API officielle de Meta, sans abonnement.", files: "Guide PDF + les fichiers pour Claude",
      inside: ["L'app Meta, les clés et les mots clés", "Tester et la faire tourner 24h/24", "Les règles de Meta et quoi faire quand ça coince", "Le dossier à donner à Claude, pour qu'il installe la machine avec toi"] },
  },
  {
    slug: "claude-studio", name: "The Claude Studio", price: "35 €", pages: "12", depth: 0.14, cat: "build",
    en: { tagline: "A team of eight Claude agents", lede: "Pitches, quotes, trips, files, planning, research: a team of agents, each with one job and your rules.", files: "PDF guide + the eight agents, ready to fill in",
      inside: ["Start with three agents, then grow the team", "Give the team a memory and your rules", "Let it work in the background", "The ready files: eight agents, common rules, routing table, business notes and decisions log"] },
    fr: { tagline: "Une équipe de huit agents Claude", lede: "Pitchs, devis, voyages, fichiers, planning, recherche : une équipe d'agents, chacun avec un rôle et tes règles.", files: "Guide PDF + les huit agents, prêts à remplir",
      inside: ["Commencer avec trois agents, puis agrandir l'équipe", "Donner une mémoire et tes règles à l'équipe", "La faire travailler en arrière plan", "Les fichiers prêts : huit agents, règles communes, table d'aiguillage, fiche business et journal des décisions"] },
  },
  {
    slug: "replace-postiz", name: "Replace Postiz", price: "22 €", pages: "9", depth: 0.13, cat: "build",
    en: { tagline: "Your own social media planner", lede: "Build a planner with Claude that posts for you, even when your computer is off.",
      inside: ["The real limits of each network", "The plan in five pieces", "Step by step, with the exact prompts", "Where it runs and how to keep your keys safe"] },
    fr: { tagline: "Ton propre planificateur de posts", lede: "Construis avec Claude un planner qui publie pour toi, même ordinateur éteint.",
      inside: ["Les vraies limites de chaque réseau", "Le plan en cinq pièces", "Étape par étape, avec les demandes exactes", "Où il tourne et comment protéger tes clés"] },
  },
  {
    slug: "build-pack", name: "Build pack", price: "99 €", pages: "71", depth: 0.2, cat: "build",
    en: { tagline: "The five build guides, with their files", lede: "Everything I built with Claude to run my creator business.", files: "5 PDF guides + files · 150 € one by one",
      inside: ["Content Studio", "Replace ManyChat, with the files", "The Claude Studio, with the eight agents", "Replace Postiz", "The Live Media Kit"] },
    fr: { tagline: "Les cinq guides de construction, avec leurs fichiers", lede: "Tout ce que j'ai construit avec Claude pour faire tourner mon activité de créatrice.", files: "5 guides PDF + fichiers · 150 € à l'unité",
      inside: ["Content Studio", "Replace ManyChat, avec les fichiers", "The Claude Studio, avec les huit agents", "Replace Postiz", "The Live Media Kit"] },
  },
];
