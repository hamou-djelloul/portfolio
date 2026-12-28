/* =====================================================================
   ROBOTNIK, L'ASSISTANT DU PORTFOLIO : LES RÉPONSES PRÉPARÉES

   Robotnik s'en sert quand l'IA n'est pas disponible (voir robotnik.js).
   Chaque sujet a :
     - mots       les mots à chercher dans la question, sans accent et en
                  minuscules ; « projet » trouve aussi « projets »
     - precis     true si le sujet passe avant les sujets plus larges
                  (« le projet Nike » doit parler de Nike, pas de tous les projets)
     - reponses   une ou plusieurs réponses ; s'il y en a plusieurs, une est
                  choisie au hasard
     - suite      les questions à proposer juste après (leurs noms sont dans
                  robotnik.js, partie 1). L'IA, elle, écrit les siennes.

   Dans une réponse :
     **mot**            écrit le mot en gras
     [texte](page)      fait un lien vers une page du site
     \n                 va à la ligne

   Pour changer ce que dit l'IA, c'est dans un autre fichier :
   netlify/functions/robotnik/instructions.mjs
   ===================================================================== */

"use strict";

// Dernier jour où je suis disponible pour travailler. Après, la réponse change toute seule.
const FIN_DE_DISPONIBILITE = new Date("2027-03-13T23:59:59");

const DISPONIBILITE = new Date() <= FIN_DE_DISPONIBILITE
  ? "📅 Hamou est disponible **du 18 janvier au 13 mars 2027**, pour n'importe quel travail, en intérim ou en CDD.\n\nEt à partir de la **rentrée 2027**, il cherche une **alternance** pour sa licence 3. Un conseil de génie : [écrivez-lui](mailto:djelloul.hamou.sio@gmail.com) avant que je l'embauche dans mon armée de robots 🤖"
  : "📅 Pour la **rentrée 2027**, Hamou cherche une **alternance** en licence 3. Pour un travail pendant les vacances, le plus simple est de [lui demander ses dates](mailto:djelloul.hamou.sio@gmail.com) ✉️";

const SUJETS = [

  /* ---------- Hamou et son parcours ---------- */

  {
    mots: ["hamou", "djelloul", "qui est", "c'est qui", "presente", "profil", "candidat"],
    suite: ["projets", "experiences", "dispos"],
    reponses: [
      "👋 **Hamou Djelloul** est étudiant en 2e année de **BTS SIO option SLAM** au lycée Voillaume, à Aulnay-sous-Bois. En clair, il apprend à créer des applications.\n\nIl est organisé, curieux et il aime travailler en équipe. Presque aussi brillant que moi. J'ai bien dit presque 😏\n\nLa suite est sur la page [Parcours](parcours.html).",
    ],
  },
  {
    mots: ["disponib", "dispo", "quand", "date", "interim", "cdd", "job", "embauch", "recrut", "janvier", "fevrier", "mars"],
    suite: ["contact", "experiences", "cv"],
    reponses: [DISPONIBILITE],
  },
  {
    mots: ["experience", "travaille", "stage", "entreprise", "emploi", "boulot", "metier"],
    suite: ["projets", "dispos", "contact"],
    reponses: [
      "💼 Voici ses expériences :\n- **Acromainville** (2025-2026), stage dans une association qui protège les chats : la maquette du site, l'en-tête et la page d'accueil 🐱\n- **ISM LOGISTIK** (2023-2026), travail occasionnel : montage de mobilier\n- **Ami-Mobile** (2024 et 2025), deux stages de 4 puis 6 semaines : réparation, accueil des clients et stock 📱\n- **Fnac** (2024), stage de 4 semaines : vente, conseil et stock\n\nMême mes robots n'ont pas un CV aussi varié ! Tout est sur la page [Parcours](parcours.html).",
    ],
  },
  {
    mots: ["fnac"], precis: true,
    suite: ["experiences", "dispos", "contact"],
    reponses: ["🛍️ En 2024, Hamou a passé **4 semaines à la Fnac** : vente, conseil aux clients, gestion du stock et mise en rayon."],
  },
  {
    mots: ["ami-mobile", "ami mobile", "reparation", "repare"], precis: true,
    suite: ["experiences", "dispos", "contact"],
    reponses: ["📱 Hamou a fait deux stages chez **Ami-Mobile**, 4 semaines en 2024 puis 6 semaines en 2025 : réparation de matériel électronique, accueil des clients et gestion du stock.\n\nIl sait réparer des machines. Je le surveille de près 🔧"],
  },
  {
    mots: ["ism", "logistik", "mobilier", "meuble"], precis: true,
    suite: ["experiences", "dispos", "contact"],
    reponses: ["🪑 Entre 2023 et 2026, Hamou a travaillé de temps en temps chez **ISM LOGISTIK**, au montage et à l'assemblage de mobilier de bureau et d'habitat."],
  },
  {
    mots: ["formation", "etude", "bts", "slam", "sio", "bac", "lycee", "voillaume", "ecole", "diplome", "parcours"],
    suite: ["apres", "langages", "projets"],
    reponses: [
      "🎓 Son parcours en deux lignes :\n- **Bac Systèmes Numériques** en 2025, au lycée Voillaume\n- **BTS SIO option SLAM** depuis 2025, au même lycée, en 2e année\n\nEnsuite, il vise une licence 3 en alternance. Les détails sont sur la page [Parcours](parcours.html).",
    ],
  },
  {
    mots: ["alternance", "apprentissage", "licence", "l3", "master", "apres le bts", "avenir", "projet professionnel", "objectif"], precis: true,
    suite: ["contact", "langages", "cv"],
    reponses: [
      "🚀 Après le BTS, Hamou veut faire une **licence 3 en alternance dès la rentrée 2027**, en développement web ou d'applications, puis un master. Il n'a pas encore choisi son école.\n\nMoi, à son âge, je voulais juste conquérir le monde. Chacun son plan 😈",
    ],
  },
  {
    mots: ["langage", "coder", "code", "programm", "developp", "technolog", "competence", "sait faire", "html", "css", "php", "sql", "python", "javascript", "c#", "uml", "logiciel", "outil"],
    suite: ["projets", "certifications", "experiences"],
    reponses: [
      "🧠 Hamou a appris **HTML, CSS, PHP, SQL, C#, Python et UML** en cours, ainsi que **JavaScript**.\n\nCôté outils, il connaît UwAmp, phpMyAdmin, Composer, Base44 et Canva. Avec ça, il pourrait presque réparer mes Badniks 🤖",
    ],
  },
  {
    mots: ["langue", "anglais", "arabe", "francais", "parle-t-il", "parle t il"], precis: true,
    suite: ["experiences", "dispos", "contact"],
    reponses: ["🗣️ Hamou parle **français, anglais et arabe**. Moi je parle surtout de moi-même, mais je le fais très bien 😌"],
  },
  {
    mots: ["qualite", "defaut", "caractere", "point fort", "pourquoi le choisir", "pourquoi lui", "motivation"], precis: true,
    suite: ["projets", "experiences", "contact"],
    reponses: ["💪 Hamou est **organisé**, **curieux** et il aime le **travail en équipe**. Il a aussi l'habitude des clients, grâce à la Fnac et à Ami-Mobile.\n\nSes défauts ? Il a laissé un génie du mal s'installer sur son portfolio 😈"],
  },
  {
    mots: ["contact", "mail", "email", "e-mail", "joindre", "ecrire", "linkedin", "github", "telephone", "numero", "appeler"], precis: true,
    suite: ["dispos", "cv", "blague"],
    reponses: [
      "✉️ Le plus simple est de lui écrire avec le [formulaire de contact](index.html#contact), ou à [djelloul.hamou.sio@gmail.com](mailto:djelloul.hamou.sio@gmail.com). Il est aussi sur [LinkedIn](https://www.linkedin.com/in/hamou-djelloul-sio) et sur [GitHub](https://github.com/hamou-djelloul).\n\nDites-lui que vous venez de la part du grand Robotnik 😎",
    ],
  },
  {
    mots: ["cv", "curriculum"], precis: true,
    suite: ["dispos", "contact", "projets"],
    reponses: ["📄 Son CV est sur la page [CV](cv.html), et on peut le télécharger en PDF. Une seule page. Le mien en fait 4 000 😌"],
  },

  /* ---------- Les projets ---------- */

  {
    mots: ["projet", "realisation", "portfolio", "site", "travaux"],
    suite: ["nike", "jo", "kit"],
    reponses: [
      "💻 Ses projets, tous sur la page [Projets](projets.html) :\n- 👟 [Boutique Nike](projets/nike.html), en PHP : panier, favoris, commande et facture PDF\n- 🏅 [JO-Tourisme Paris 2024](projets/jo-tourisme.html) : des avis avec note, photo et modération\n- 🐱 [Acromainville](projets/acromainville.html) : la maquette du site d'une association\n- 🎮 [Kit live TikTok](projets/kit-tiktok.html) : un jeu où le chat décide\n- 💣 [Robotnik attaque](projets/robotnik-attaque.html) : un mini-jeu contre moi\n- 🖥️ [Ce portfolio](projets/portfolio.html), avec votre serviteur dedans\n\nLe meilleur, c'est évidemment celui où je suis 😎",
    ],
  },
  {
    mots: ["nike", "basket", "boutique", "e-commerce", "panier", "facture"], precis: true,
    suite: ["jo", "kit", "langages"],
    reponses: [
      "👟 La **boutique Nike** est un projet d'école fait seul, en PHP et MariaDB. Hamou est parti d'un site avec des bugs. Il les a corrigés, puis il a ajouté les favoris, le panier, la commande et une facture PDF envoyée par mail.\n\nComme c'est un projet d'école, il n'a pas le droit de le mettre en ligne, mais il y a une vidéo et des captures sur [la fiche du projet](projets/nike.html).",
    ],
  },
  {
    mots: ["jo-tourisme", "jo tourisme", "tourisme", "jeux olympiques", "avis", "moderation"], precis: true,
    suite: ["nike", "kit", "langages"],
    reponses: [
      "🏅 Pour **JO-Tourisme Paris 2024**, Hamou a ajouté des avis à une appli PHP qui existait déjà : une note, un commentaire, une photo, un filtre de mots interdits et un espace de modération.\n\nC'est un projet d'école, donc pas en ligne. La vidéo et les captures sont sur [la fiche du projet](projets/jo-tourisme.html).",
    ],
  },
  {
    mots: ["acromainville", "association", "chats", "romainville", "maquette", "base44"], precis: true,
    suite: ["experiences", "nike", "kit"],
    reponses: [
      "🐱 **Acromainville** est une association de Romainville qui protège les chats. Pendant son stage de 1re année, Hamou a conçu la maquette que tout le groupe a suivie, puis l'en-tête et la page d'accueil, avec Base44.\n\nOn peut [voir la maquette en ligne](https://acromainville-association.base44.app) ou lire [la fiche du projet](projets/acromainville.html).",
    ],
  },
  {
    mots: ["tiktok", "kit", "live", "le chat decide", "capitaine", "payhip", "zyko"], precis: true,
    suite: ["nike", "jo", "blague"],
    reponses: [
      "🎮 Dans le **Kit live TikTok**, les spectateurs écrivent pourquoi ils veulent entrer dans la ville. Le Petit Capitaine lit leur raison à voix haute, puis tamponne ACCEPTÉ ou REFUSÉ, avec tsunami, TNT ou météorite 💥\n\nDes explosions et un petit chef autoritaire, j'approuve. Il est [en vente sur Payhip](https://payhip.com/b/BpD7W) et tout est expliqué sur [la fiche du projet](projets/kit-tiktok.html).",
    ],
  },

  /* ---------- Les autres pages ---------- */

  {
    mots: ["certification", "certificat", "cisco", "anssi", "secnum", "secourisme", "secouriste", "sst"], precis: true,
    suite: ["veille", "langages", "projets"],
    reponses: ["🏆 Hamou a suivi les cours de la **Cisco Networking Academy** et le MOOC **SecNumacadémie** de l'ANSSI, sur la cybersécurité. Il est aussi **Sauveteur Secouriste du Travail**, pratique quand on traîne près de mes machines 🩹\n\nTout est sur la page [Certifications](certifications.html)."],
  },
  {
    mots: ["veille", "vibe coding", "vibe", "intelligence artificielle"], precis: true,
    suite: ["certifications", "projets", "langages"],
    reponses: ["📰 Sa veille porte sur le **vibe coding** : décrire une application à une IA pour qu'elle écrive le code. Il suit ce sujet depuis novembre 2026 avec Google Alertes.\n\nSa conclusion : l'IA ne remplace pas le développeur, mais il faut vérifier et sécuriser ce qu'elle fait. Je me sens un peu visé 🤨 À lire sur la page [Veille](veille.html)."],
  },
  {
    mots: ["e5", "epreuve", "tableau", "synthese", "referentiel", "c1", "c2", "c3", "c4", "c5", "c6"], precis: true,
    suite: ["projets", "veille", "certifications"],
    reponses: ["📊 Le tableau de l'**épreuve E5** montre quelles compétences du BTS (C1 à C6) Hamou a travaillées en cours, en stage et dans ses projets. Il est sur la page [E5](e5.html), et on peut cliquer sur chaque compétence."],
  },

  /* ---------- Robotnik et la discussion ---------- */

  {
    mots: ["robotnik", "eggman", "qui es-tu", "qui es tu", "t'es qui", "qui etes-vous", "ton nom", "es-tu une ia", "es tu une ia", "as-tu ete cree", "as tu ete cree", "t'a cree", "vous a cree"], precis: true,
    suite: ["hamou", "projets", "blague"],
    reponses: ["🥚 Je suis **Robotnik**, un cerveau de 300 de QI derrière une moustache magnifique. Plus sérieusement, je suis l'assistant de ce portfolio, une IA avec un humour douteux. Je suis un clin d'œil au personnage de Sonic, qui appartient à SEGA."],
  },
  {
    mots: ["jeu", "mini-jeu", "minijeu", "jouer", "faire une partie", "fait une partie", "bombe"], precis: true,
    suite: ["blague", "projets", "hamou"],
    reponses: ["💣 Une partie contre moi ? Quel courage ! Je lâche des bombes sur les lettres de HAMOU, et vous essayez de me les renvoyer.\n\nC'est par ici : [le mini-jeu](jeu.html). Et pour savoir comment il marche, il y a [sa fiche](projets/robotnik-attaque.html). Je vous préviens, je suis très fort. Enfin, presque 😏"],
  },
  {
    mots: ["mode sombre", "mode clair", "mode nuit", "dark mode", "soleil", "lune", "couleur"], precis: true,
    suite: ["hamou", "projets", "blague"],
    reponses: ["🌙 Cliquez sur la **lune** en haut de la page et tout devient bleu nuit, parfait pour préparer un plan de conquête. Le **soleil** remet les couleurs claires ☀️"],
  },
  {
    mots: ["sonic", "herisson", "tails", "knuckles", "sega", "emeraude"], precis: true,
    suite: ["hamou", "projets", "blague"],
    reponses: ["🎮 Mon personnage vient de ces jeux, qui appartiennent à SEGA. Ici, je m'occupe surtout du portfolio de Hamou. Vous voulez voir ses [projets](projets.html) ? 😏"],
  },
  {
    mots: ["blague", "drole", "rire", "humour", "vanne"], precis: true,
    suite: ["autreBlague", "hamou", "projets"],
    reponses: [
      "Qu'est-ce qui est petit, carré et jaune ?\nUn petit carré jaune. HAHA ! 🟨",
      "Qu'est-ce qui est petit et marron ?\nUn marron. HAHA ! 🌰",
      "Qu'est-ce qui est vert, qui monte et qui descend ?\nUn petit pois dans un ascenseur. HAHA ! 🟢",
      "Qu'est-ce qui est jaune et qui fait « crac crac » ?\nUn poussin qui mange des chips. HAHA ! 🐥",
      "Que prend un éléphant dans un bar ?\nBeaucoup de place. HAHA ! 🐘",
      "Qu'est-ce qui fait « nioc nioc » ?\nUn canard à l'envers. HAHA ! 🦆",
      "Pourquoi les flamants roses dorment sur une patte ?\nParce que s'ils levaient les deux, ils tomberaient. HAHA ! 🦩",
      "Que dit un escargot quand il croise une limace ?\n« Oh, la belle décapotable ! » HAHA ! 🐌",
      "Deux patates traversent la route. L'une se fait écraser. Que dit l'autre ?\n« Oh, purée ! » HAHA ! 🥔",
      "Pourquoi les éléphants n'aiment pas les ordinateurs ?\nParce qu'ils ont peur des souris. HAHA ! 🐭",
      "Qu'est-ce qui est gros, rond et qui a une grande moustache ?\nMoi. HAHA ! 🥸",
      "Qu'est-ce qui a des bras, des roues et qui ne marche jamais ?\nMon dernier robot. HAHA ! 🤖",
    ],
  },
  {
    mots: ["bonjour", "salut", "coucou", "hello", "bonsoir", "hey", "yo", "wesh", "salam"],
    reponses: [
      "Ho ho ho ! Bonjour, visiteur 😎 Que voulez-vous savoir sur Hamou ? Ses [projets](projets.html), son [parcours](parcours.html), ses dates de disponibilité ? Le génie vous écoute.",
      "👋 Bienvenue dans mon repaire ! Enfin, dans le portfolio de Hamou, mais j'y suis très bien installé. Posez votre question 😏",
    ],
  },
  {
    mots: ["ca va", "comment vas", "comment allez", "la forme"], precis: true,
    reponses: ["😎 Je vais merveilleusement bien, comme tous les génies. Mes robots brillent, ma moustache aussi. Et vous, une question sur Hamou ?"],
  },
  {
    mots: ["merci", "super", "genial", "parfait", "bravo", "cool"],
    reponses: ["😌 Je sais, je suis formidable. Si Hamou vous intéresse, n'hésitez pas à [lui écrire](mailto:djelloul.hamou.sio@gmail.com) ✉️"],
  },
  {
    mots: ["au revoir", "bye", "a bientot", "a plus", "bonne journee", "bonne soiree"], precis: true,
    reponses: ["👋 À bientôt, visiteur ! Je retourne à mes plans de conquête. Et n'oubliez pas le [CV de Hamou](cv.html) en partant 😏"],
  },
  {
    mots: ["nul", "idiot", "bete", "moche", "debile", "stupide", "gros"],
    reponses: ["😤 Insulter un génie, quelle audace ! Je vous pardonne, parce que je suis grand, beau et moustachu. Une vraie question, maintenant ?"],
  },
];

// Quand aucun sujet ne correspond, Robotnik le dit franchement
const REPONSE_INCONNUE = "🔌 Mon grand cerveau est en recharge, et pour l'instant je ne sais répondre qu'aux questions sur Hamou. Même les génies ont une batterie !\n\nEssayez une question rapide, ou [écrivez à Hamou](mailto:djelloul.hamou.sio@gmail.com) ✉️";


// Met une phrase en minuscules et sans accents, pour comparer plus facilement
function simplifier(texte) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // enlève les accents
    .replace(/’/g, "'");
}

// Dit si la question contient ce mot, au début d'un mot seulement :
// « stage » trouve « stages », mais pas « avantage »
function contientLeMot(question, mot) {
  // Un mot de 3 lettres ou moins doit être exact : « ism » ne trouve pas « ismaël »
  const fin = mot.length <= 3 ? "(?![a-z0-9])" : "";
  const motProtege = mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^a-z0-9])" + motProtege + fin).test(question);
}

// Cherche le sujet qui correspond le mieux à la question (null si aucun)
function trouverSujet(questionPosee) {
  const question = simplifier(questionPosee);
  let meilleurSujet = null;
  let meilleurScore = 0;

  SUJETS.forEach(function (sujet) {
    let score = 0;
    sujet.mots.forEach(function (mot) {
      // Le prénom est dans presque toutes les questions, il compte donc très peu
      const valeur = mot === "hamou" ? 1 : mot.length;
      if (contientLeMot(question, mot)) score += valeur * (sujet.precis ? 4 : 1);
    });
    if (score > meilleurScore) {
      meilleurScore = score;
      meilleurSujet = sujet;
    }
  });

  return meilleurSujet;
}

// Renvoie une réponse préparée, si possible une que le visiteur n'a pas encore lue
function trouverReponsePreparee(questionPosee, dejaLues = []) {
  const sujet = trouverSujet(questionPosee);
  if (!sujet) return REPONSE_INCONNUE;

  const nouvelles = sujet.reponses.filter((reponse) => !dejaLues.includes(reponse));
  const choix = nouvelles.length ? nouvelles : sujet.reponses;
  return choix[Math.floor(Math.random() * choix.length)];
}
