/* =====================================================================
   LE MINI-JEU CONTRE ROBOTNIK (page jeu.html)

   Robotnik survole l'écran et lâche des bombes sur les cinq lettres de mon
   prénom. Le visiteur déplace une barre pour les lui renvoyer. Il gagne quand
   la batterie de Robotnik est vide, et il perd quand toutes les lettres sont
   cassées.

   Le jeu est dessiné dans une balise <canvas>, une sorte de feuille blanche
   pour le JavaScript. Environ 60 fois par seconde, on avance un peu tout ce
   qui bouge (partie 4), puis on redessine toute la feuille (partie 5). Les
   sons sont dans leur propre fichier, jeu-sons.js.

   Sommaire
     1. Les réglages                  4. Faire avancer la partie
     2. La page et la taille du jeu   5. Dessiner
     3. Commencer, pause et fin       6. La souris, le doigt et le clavier

   Mots utiles
     x et y     la place d'un élément : x vers la droite, y vers le bas
     vx et vy   sa vitesse dans ces deux sens, en pixels par seconde
     duree      le temps passé depuis l'image d'avant, en secondes
   ===================================================================== */

"use strict";

activerJeu();


function activerJeu() {
  const jeu = document.querySelector("[data-jeu]");
  if (!jeu) return;


  /* ---------- 1. Les réglages ----------
     Pour rendre le jeu plus facile ou plus dur, c'est ici. Quand il y a deux
     nombres, le premier vaut au début et le deuxième à la fin de la partie. */

  const PRENOM = "HAMOU";                // les lettres à protéger
  const BATTERIE = 10;                   // nombre de bombes à renvoyer sur Robotnik
  const VITESSE_DES_BOMBES = [210, 350]; // en pixels par seconde
  const TEMPS_ENTRE_BOMBES = [1.6, 0.85]; // en secondes
  const CHANCE_DE_REPARATION = 0.2;      // une fois sur cinq, un outil tombe si une lettre est cassée
  const AIDE_POUR_VISER = 0.75;          // 0 : aucune aide, 1 : la bombe part droit sur Robotnik
  const VITESSE_AU_CLAVIER = 720;
  const RAYON = 15;                      // la taille d'une bombe
  const NOM_DU_RECORD = "record-robotnik";

  // Ce que dit Robotnik
  const PHRASES = {
    debut: ["Je viens casser ce prénom. Rien de personnel.", "Bonjour ! J'ai apporté des bombes."],
    touche: ["Aïe !", "Ma moustache !", "C'était voulu.", "Même pas mal. Enfin, si.", "Qui a mis ça là ?", "Mon beau vaisseau !",
      "Je fais semblant d'avoir mal.", "Pas les bottes !", "J'avais les yeux fermés."],
    casse: ["HAHA !", "Une lettre en moins !", "Boum ! J'adore ce mot.", "Oups. Non, pas oups."],
    repare: ["Hé, c'est de la triche !", "Qui a donné un outil ?"],
    colere: ["Bon, là je me fâche !"],
  };

  const moinsDAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* ---------- 2. La page et la taille du jeu ---------- */

  const scene = jeu.querySelector("[data-scene]");
  const toile = jeu.querySelector("canvas");
  const dessin = toile.getContext("2d");
  const panneau = jeu.querySelector("[data-panneau]");
  const titre = jeu.querySelector("[data-titre]");
  const texte = jeu.querySelector("[data-texte]");
  const boutonJouer = jeu.querySelector("[data-jouer]");
  const boutonPause = jeu.querySelector("[data-pause]");
  const boutonSon = jeu.querySelector("[data-son]");
  const boutonQuitter = jeu.querySelector("[data-quitter]");
  const lienProjets = jeu.querySelector("[data-projets]");
  const annonce = jeu.querySelector("[data-annonce-jeu]"); // lue par les lecteurs d'écran
  const texteRecord = jeu.querySelector("[data-record]");

  const sons = creerSons(); // voir jeu-sons.js

  const photo = new Image();
  photo.src = jeu.dataset.photo;
  photo.addEventListener("load", dessiner);

  // Le jeu a toujours la même taille « à l'intérieur ». La feuille est ensuite
  // agrandie ou réduite pour remplir la place disponible sur l'écran.
  let largeur = 960;
  let hauteur = 560;
  let couleurs = {};
  let etat = "pret"; // pret, joue, pause, gagne ou perdu

  function mesurer() {
    const place = scene.getBoundingClientRect();
    const ancienneLargeur = largeur;
    const enHauteur = place.height > place.width; // sur téléphone, le jeu est plus haut que large
    largeur = enHauteur ? 420 : 960;
    hauteur = enHauteur ? 600 : 560;

    // Un écran de téléphone a deux ou trois points par pixel : on en tient compte pour rester net
    const finesse = Math.min(window.devicePixelRatio || 1, 2.5);
    toile.width = Math.round(place.width * finesse);
    toile.height = Math.round(place.height * finesse);
    dessin.setTransform(toile.width / largeur, 0, 0, toile.height / hauteur, 0, 0);

    // Le téléphone a été tourné : chaque élément garde sa place, en proportion
    if (ancienneLargeur !== largeur) {
      const rapport = largeur / ancienneLargeur;
      [partie.barre, partie.robotnik, ...partie.objets].forEach((element) => { element.x *= rapport; });
    }
    dessiner();
  }

  // Les couleurs viennent du CSS : le jeu suit donc le mode clair ou sombre
  function lireCouleurs() {
    const style = getComputedStyle(document.documentElement);
    ["fond", "carte", "encre", "gris", "trait", "accent", "accent-texte", "bloc", "contour"].forEach(function (nom) {
      couleurs[nom] = style.getPropertyValue("--" + nom).trim();
    });
    dessiner();
  }

  // La place des éléments fixes
  const robotnikY = () => (largeur > 500 ? 96 : 112);   // plus bas sur téléphone, sous sa batterie
  const tailleRobotnik = () => (largeur > 500 ? 1 : 0.76);
  const barreY = () => hauteur - 150;
  const solY = () => hauteur - 96;   // le haut des lettres
  const largeurDeLaBarre = () => (largeur > 500 ? 130 : 74);
  const largeurDUneLettre = () => (largeur > 500 ? 104 : 78);
  const debutDesLettres = () => (largeur - PRENOM.length * largeurDUneLettre()) / 2;
  const milieuDeLaLettre = (numero) => debutDesLettres() + (numero + 0.5) * largeurDUneLettre();

  let partie = nouvellePartie(); // tout ce qui change pendant une partie (voir la partie 3)


  /* ---------- 3. Commencer, pause et fin ---------- */

  function nouvellePartie() {
    return {
      temps: 0,
      batterie: BATTERIE,
      lettres: Array.from(PRENOM, () => true), // true : la lettre est debout
      barre: { x: largeur / 2 },
      robotnik: { x: largeur / 2, y: robotnikY(), trajet: 0, douleur: 0, phrase: "", tempsDeParole: 0 },
      objets: [],         // les bombes et les outils qui tombent
      eclats: [],         // les petits carrés des explosions
      prochaineBombe: 1.4,
      secousse: 0,
    };
  }

  function commencer() {
    partie = nouvellePartie();
    parler("debut");
    changerEtat("joue");
    scene.scrollIntoView({ block: "center", behavior: moinsDAnimations ? "auto" : "smooth" });
  }

  function mettreEnPause() {
    if (etat !== "joue") return;
    changerEtat("pause");
    ouvrirPanneau("Pause", "Robotnik en profite pour boire un café.", "Reprendre");
  }

  // Le visiteur abandonne : la partie est effacée et on revient au début
  function quitter() {
    if (etat !== "pause") return;
    partie = nouvellePartie();
    changerEtat("pret");
    ouvrirPanneau("Déjà fini ?", "Robotnik raconte partout qu'il a gagné. Revenez quand vous voulez.", "Rejouer");
    dessiner();
  }

  function terminer(gagne) {
    changerEtat(gagne ? "gagne" : "perdu");
    sons.jouer(etat);
    if (gagne) {
      const secondes = Math.round(partie.temps);
      const nouveauRecord = garderRecord(secondes);
      ouvrirPanneau("Gagné !", `Robotnik est rentré chez lui en ${secondes} secondes${nouveauRecord ? ", c'est votre record" : ""}. `
        + "Il dit qu'il a oublié un truc dans le four.", "Rejouer");
    } else {
      ouvrirPanneau("Perdu !", `Toutes les lettres sont cassées. Il restait ${partie.batterie} ${partie.batterie > 1 ? "bombes" : "bombe"} `
        + "à renvoyer. Une revanche ?", "Rejouer");
    }
  }

  function changerEtat(nouvelEtat) {
    etat = nouvelEtat;
    jeu.dataset.etat = etat;
    const enJeu = etat === "joue";
    boutonPause.hidden = !enJeu;
    // Le CSS cache alors le curseur, le viseur et le bouton de Robotnik
    document.documentElement.classList.toggle("jeu-en-cours", enJeu);
    if (!enJeu) return;

    panneau.hidden = true;
    toile.focus({ preventScroll: true });
    heurePrecedente = null;
    requestAnimationFrame(nouvelleImage);
  }

  function ouvrirPanneau(nouveauTitre, nouveauTexte, nomDuBouton) {
    titre.textContent = nouveauTitre;
    texte.textContent = nouveauTexte;
    boutonJouer.querySelector("span").textContent = nomDuBouton;
    boutonQuitter.hidden = etat !== "pause";
    lienProjets.hidden = etat === "pause";
    panneau.hidden = false;
    annonce.textContent = nouveauTitre + " " + nouveauTexte;
    // Petite attente, pour ne pas relancer ou quitter sans le vouloir en touchant encore l'écran
    boutonJouer.disabled = true;
    boutonQuitter.disabled = true;
    setTimeout(function () {
      boutonJouer.disabled = false;
      boutonQuitter.disabled = false;
      boutonJouer.focus({ preventScroll: true });
    }, 450);
  }

  // Le meilleur temps reste dans le navigateur du visiteur. Le « try » évite une
  // erreur si cette mémoire est bloquée.
  function lireRecord() {
    try {
      return Number(localStorage.getItem(NOM_DU_RECORD)) || null;
    } catch (erreur) {
      return null;
    }
  }

  // Renvoie true si le visiteur vient de battre son ancien record
  function garderRecord(secondes) {
    const ancien = lireRecord();
    if (ancien && ancien <= secondes) return false;
    try {
      localStorage.setItem(NOM_DU_RECORD, secondes);
    } catch (erreur) {
      // le jeu marche quand même, le record est juste oublié
    }
    afficherRecord(secondes);
    return ancien !== null;
  }

  function afficherRecord(secondes) {
    texteRecord.textContent = secondes ? `Votre record : ${secondes} secondes.` : "";
  }


  /* ---------- 4. Faire avancer la partie ---------- */

  let heurePrecedente = null;
  const touches = new Set(); // les flèches du clavier enfoncées

  // Le navigateur lance cette fonction à chaque nouvelle image
  function nouvelleImage(heure) {
    if (etat !== "joue") return;
    // Si l'ordinateur a ralenti, on n'avance jamais de plus d'un trentième de seconde d'un coup
    const duree = heurePrecedente === null ? 0 : Math.min((heure - heurePrecedente) / 1000, 1 / 30);
    heurePrecedente = heure;

    avancer(duree);
    dessiner();
    if (etat === "joue") requestAnimationFrame(nouvelleImage);
  }

  // Donne une valeur entre a et b : 0 renvoie a, 1 renvoie b
  const entre = ([a, b], part) => a + (b - a) * part;
  const borner = (valeur, minimum, maximum) => Math.min(Math.max(valeur, minimum), maximum);
  const auHasard = (liste) => liste[Math.floor(Math.random() * liste.length)];

  // Plus la batterie se vide, plus Robotnik s'énerve : de 0 (calme) à 1
  const colere = () => 1 - partie.batterie / BATTERIE;

  function avancer(duree) {
    partie.temps += duree;
    partie.secousse = Math.max(0, partie.secousse - duree * 2.5);
    avancerBarre(duree);
    avancerRobotnik(duree);

    partie.prochaineBombe -= duree;
    if (partie.prochaineBombe <= 0) lacher();

    partie.objets.forEach((objet) => avancerObjet(objet, duree));
    partie.objets = partie.objets.filter((objet) => !objet.fini);
    avancerEclats(duree);

    if (partie.batterie === 0) terminer(true);
    else if (!partie.lettres.includes(true)) terminer(false);
  }

  function avancerBarre(duree) {
    const sens = (touches.has("droite") ? 1 : 0) - (touches.has("gauche") ? 1 : 0);
    placerBarre(partie.barre.x + sens * VITESSE_AU_CLAVIER * (largeur / 960) * duree);
  }

  function placerBarre(x) {
    const moitie = largeurDeLaBarre() / 2;
    partie.barre.x = borner(x, moitie, largeur - moitie);
  }

  // Il va et vient, de plus en plus vite, en flottant un peu
  function avancerRobotnik(duree) {
    const robotnik = partie.robotnik;
    robotnik.trajet += duree * (0.75 + colere() * 0.75);
    robotnik.x = largeur / 2 + Math.sin(robotnik.trajet) * (largeur / 2 - 80 * tailleRobotnik());
    robotnik.y = robotnikY() + Math.sin(partie.temps * 2.4) * 7;
    robotnik.douleur = Math.max(0, robotnik.douleur - duree * 2);
    robotnik.tempsDeParole = Math.max(0, robotnik.tempsDeParole - duree);
  }

  function parler(occasion) {
    partie.robotnik.phrase = auHasard(PHRASES[occasion].filter((phrase) => phrase !== partie.robotnik.phrase));
    partie.robotnik.tempsDeParole = 2.2;
  }

  // Robotnik lâche une bombe, ou un outil si une lettre est cassée
  function lacher() {
    const debout = PRENOM.split("").map((lettre, numero) => numero).filter((numero) => partie.lettres[numero]);
    const outil = debout.length < PRENOM.length && Math.random() < CHANCE_DE_REPARATION;
    const depart = { x: partie.robotnik.x, y: partie.robotnik.y + 44 * tailleRobotnik() };

    // Une bombe vise toujours une lettre encore debout. Robotnik hésite entre deux endroits,
    // et il choisit le plus loin de la barre : il faut donc bouger pour gagner.
    const endroit = () => milieuDeLaLettre(auHasard(debout)) + (Math.random() - 0.5) * largeurDUneLettre();
    const but = [endroit(), endroit()].sort((a, b) => Math.abs(b - partie.barre.x) - Math.abs(a - partie.barre.x))[0];
    const vy = entre(VITESSE_DES_BOMBES, colere()) * (outil ? 0.8 : 1);
    const vx = borner(((but - depart.x) / (solY() - depart.y)) * vy, -vy, vy);
    partie.objets.push({ ...depart, vx, vy, outil, renvoyee: false, tourne: 0, fini: false });

    // Une fois énervé, il en lâche parfois deux de suite
    const deuxDeSuite = partie.batterie <= BATTERIE / 2 && Math.random() < 0.28;
    partie.prochaineBombe = deuxDeSuite ? 0.4 : entre(TEMPS_ENTRE_BOMBES, colere());
  }

  function avancerObjet(objet, duree) {
    const ancienY = objet.y;
    objet.x += objet.vx * duree;
    objet.y += objet.vy * duree;
    objet.tourne += duree * 4;

    // Les côtés font rebondir
    if (objet.x < RAYON || objet.x > largeur - RAYON) {
      objet.x = borner(objet.x, RAYON, largeur - RAYON);
      objet.vx = -objet.vx;
    }

    if (objet.renvoyee) {
      if (toucheRobotnik(objet)) blesserRobotnik(objet);
      else if (objet.y < -40) objet.fini = true;
      return;
    }

    // L'objet vient de traverser la hauteur de la barre : est-elle dessous ?
    const traverse = ancienY + RAYON <= barreY() + 8 && objet.y + RAYON >= barreY() - 8;
    const surLaBarre = Math.abs(objet.x - partie.barre.x) <= largeurDeLaBarre() / 2 + RAYON * 0.8;
    if (traverse && surLaBarre) {
      if (objet.outil) reparer(objet);
      else renvoyer(objet);
    } else if (objet.y + RAYON >= solY()) {
      toucherLeSol(objet);
    }
  }

  // La bombe repart vers Robotnik. On vise en la touchant avec un côté de la barre.
  function renvoyer(bombe) {
    const robotnik = partie.robotnik;
    const coteTouche = borner((bombe.x - partie.barre.x) / (largeurDeLaBarre() / 2), -1, 1);
    const versRobotnik = (robotnik.x - bombe.x) / (barreY() - robotnik.y); // un petit coup de pouce
    bombe.renvoyee = true;
    bombe.y = barreY() - RAYON - 8;
    bombe.vy = -Math.abs(bombe.vy) * 1.9;
    bombe.vx = -bombe.vy * borner(versRobotnik * AIDE_POUR_VISER + coteTouche * 0.6, -1.6, 1.6);
    exploser(bombe.x, barreY(), 5, couleurs.accent);
    sons.jouer("renvoi");
  }

  function toucheRobotnik(bombe) {
    const ecartX = (bombe.x - partie.robotnik.x) / (74 * tailleRobotnik()); // il est plus large que haut
    const ecartY = (bombe.y - partie.robotnik.y) / (54 * tailleRobotnik());
    return ecartX * ecartX + ecartY * ecartY < 1;
  }

  function blesserRobotnik(bombe) {
    bombe.fini = true;
    partie.batterie -= 1;
    partie.robotnik.douleur = 1;
    parler(partie.batterie === BATTERIE / 2 ? "colere" : "touche");
    exploser(bombe.x, bombe.y, 18, couleurs.accent);
    sons.jouer("touche");
  }

  function reparer(outil) {
    outil.fini = true;
    const numero = partie.lettres.indexOf(false);
    if (numero === -1) return;
    partie.lettres[numero] = true;
    parler("repare");
    sons.jouer("repare");
    exploser(milieuDeLaLettre(numero), solY() + 30, 14, couleurs.accent);
    annonce.textContent = "Lettre " + PRENOM[numero] + " réparée.";
  }

  function toucherLeSol(objet) {
    objet.fini = true;
    if (objet.outil) return;

    exploser(objet.x, solY(), 16, couleurs.accent);
    const numero = Math.floor((objet.x - debutDesLettres()) / largeurDUneLettre());
    if (!partie.lettres[numero]) return; // tombée à côté, ou sur une lettre déjà cassée

    partie.lettres[numero] = false;
    partie.secousse = 1;
    exploser(milieuDeLaLettre(numero), solY() + 36, 22, couleurs.encre);
    parler("casse");
    sons.jouer("casse");
    annonce.textContent = "Lettre " + PRENOM[numero] + " cassée.";
  }

  // Des petits carrés qui partent dans tous les sens, comme ceux du site
  function exploser(x, y, nombre, couleur) {
    if (moinsDAnimations) nombre = Math.ceil(nombre / 4);
    for (let numero = 0; numero < nombre; numero++) {
      const direction = Math.random() * Math.PI * 2;
      const vitesse = 60 + Math.random() * 230;
      partie.eclats.push({
        x, y, couleur,
        vx: Math.cos(direction) * vitesse,
        vy: Math.sin(direction) * vitesse - 90,
        taille: 4 + Math.random() * 8,
        vie: 1,
      });
    }
  }

  function avancerEclats(duree) {
    partie.eclats.forEach(function (eclat) {
      eclat.x += eclat.vx * duree;
      eclat.y += eclat.vy * duree;
      eclat.vy += 620 * duree; // ils retombent
      eclat.vie -= duree * 1.5;
    });
    partie.eclats = partie.eclats.filter((eclat) => eclat.vie > 0);
  }


  /* ---------- 5. Dessiner ---------- */

  const POLICE = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';

  function dessiner() {
    if (!couleurs.carte) return; // la page n'a pas fini de se préparer
    dessin.clearRect(0, 0, largeur, hauteur);
    dessin.save();
    if (partie.secousse > 0 && !moinsDAnimations) {
      dessin.translate((Math.random() - 0.5) * 12 * partie.secousse, (Math.random() - 0.5) * 12 * partie.secousse);
    }
    dessinerLettres();
    dessinerBarre();
    partie.objets.forEach((objet) => (objet.outil ? dessinerOutil(objet) : dessinerBombe(objet)));
    dessinerRobotnik();
    dessinerEclats();
    dessin.restore();
    dessinerBatterie();
  }

  function ecrire(texteAEcrire, x, y, taille, couleur, alignement = "center", graisse = 900) {
    dessin.font = `${graisse} ${taille}px ${POLICE}`;
    dessin.textAlign = alignement;
    dessin.textBaseline = "alphabetic";
    dessin.fillStyle = couleur;
    dessin.fillText(texteAEcrire, x, y);
  }

  function dessinerLettres() {
    const taille = largeur > 500 ? 92 : 66;
    const base = hauteur - 24;

    PRENOM.split("").forEach(function (lettre, numero) {
      const x = milieuDeLaLettre(numero);
      if (partie.lettres[numero]) {
        ecrire(lettre, x, base, taille, couleurs.encre);
        return;
      }
      // Lettre cassée : il ne reste que son contour en pointillés
      dessin.save();
      dessin.font = `900 ${taille}px ${POLICE}`;
      dessin.textAlign = "center";
      dessin.setLineDash([4, 5]);
      dessin.lineWidth = 1.5;
      dessin.strokeStyle = couleurs.gris;
      dessin.strokeText(lettre, x, base);
      dessin.restore();
    });

    // Le trait du sol
    dessin.fillStyle = couleurs.accent;
    dessin.fillRect(debutDesLettres(), hauteur - 12, PRENOM.length * largeurDUneLettre(), 4);
  }

  // La barre, avec ses quatre poignées comme sur ma photo
  function dessinerBarre() {
    const longueur = largeurDeLaBarre();
    const x = partie.barre.x - longueur / 2;
    const y = barreY() - 8;
    dessin.fillStyle = couleurs.accent;
    dessin.fillRect(x, y, longueur, 16);
    dessin.fillStyle = couleurs.encre;
    [[x, y], [x + longueur, y], [x, y + 16], [x + longueur, y + 16]].forEach(function ([coinX, coinY]) {
      dessin.fillRect(coinX - 4, coinY - 4, 8, 8);
    });
  }

  function dessinerBombe({ x, y, tourne, renvoyee }) {
    dessin.save();
    dessin.translate(x, y);
    dessin.rotate(Math.sin(tourne) * 0.35);
    dessin.lineWidth = 2.5;
    // la mèche
    dessin.strokeStyle = couleurs.gris;
    dessin.beginPath();
    dessin.moveTo(0, -RAYON);
    dessin.quadraticCurveTo(3, -RAYON - 9, 10, -RAYON - 9);
    dessin.stroke();
    // l'étincelle
    dessin.fillStyle = couleurs.accent;
    const etincelle = 7 + Math.sin(tourne * 5) * 2;
    dessin.fillRect(11 - etincelle / 2, -RAYON - 9 - etincelle / 2, etincelle, etincelle);
    // la bombe, de la couleur du site quand elle est renvoyée
    dessin.beginPath();
    dessin.arc(0, 0, RAYON, 0, Math.PI * 2);
    dessin.fillStyle = renvoyee ? couleurs.accent : couleurs.bloc;
    dessin.fill();
    dessin.strokeStyle = couleurs.contour;
    dessin.stroke();
    dessin.fillStyle = "rgba(255, 255, 255, .55)";
    dessin.fillRect(-8, -8, 6, 6);
    dessin.restore();
  }

  // Une clé à molette dans un carré blanc : elle répare une lettre
  function dessinerOutil({ x, y }) {
    dessin.save();
    dessin.translate(x, y);
    dessin.fillStyle = couleurs.carte;
    dessin.fillRect(-17, -17, 34, 34);
    dessin.strokeStyle = couleurs.accent;
    dessin.lineWidth = 3;
    dessin.strokeRect(-17, -17, 34, 34);
    dessin.rotate(Math.PI / 4);
    dessin.fillStyle = couleurs["accent-texte"];
    dessin.fillRect(-3, -4, 6, 17);
    dessin.beginPath();
    dessin.arc(0, -6, 7.5, 0, Math.PI * 2);
    dessin.fill();
    dessin.fillStyle = couleurs.carte;
    dessin.fillRect(-2.5, -15, 5, 9);
    dessin.restore();
  }

  function dessinerRobotnik() {
    const { x, y, douleur, phrase, tempsDeParole } = partie.robotnik;
    dessin.save();
    dessin.translate(x, y);
    dessin.scale(tailleRobotnik(), tailleRobotnik());
    if (douleur > 0 && !moinsDAnimations) dessin.rotate(Math.sin(douleur * 26) * 0.16 * douleur);

    // les deux flammes sous le vaisseau
    const flamme = 14 + Math.sin(partie.temps * 24) * 5;
    dessin.fillStyle = couleurs.accent;
    [-26, 26].forEach(function (cote) {
      dessin.beginPath();
      dessin.moveTo(cote - 8, 38);
      dessin.lineTo(cote + 8, 38);
      dessin.lineTo(cote, 38 + flamme);
      dessin.fill();
    });

    // Robotnik dans son rond de couleur
    dessin.save();
    dessin.beginPath();
    dessin.arc(0, -10, 38, 0, Math.PI * 2);
    dessin.fill();
    dessin.clip();
    if (photo.complete && photo.naturalWidth) dessin.drawImage(photo, -38, -48, 76, 76);
    dessin.restore();
    dessin.lineWidth = 3;
    dessin.strokeStyle = couleurs.contour;
    dessin.beginPath();
    dessin.arc(0, -10, 38, 0, Math.PI * 2);
    dessin.stroke();

    // la coque du vaisseau
    dessin.beginPath();
    dessin.moveTo(-66, 10);
    dessin.lineTo(66, 10);
    dessin.quadraticCurveTo(54, 42, 0, 42);
    dessin.quadraticCurveTo(-54, 42, -66, 10);
    dessin.closePath();
    dessin.fillStyle = couleurs.bloc;
    dessin.fill();
    dessin.stroke();
    dessin.fillStyle = couleurs.accent;
    dessin.fillRect(-46, 18, 92, 6);
    dessin.restore();

    if (tempsDeParole > 0) dessinerBulle(phrase, x, y + 66 * tailleRobotnik());
  }

  // Ce que dit Robotnik, sans jamais sortir de l'écran
  function dessinerBulle(phrase, x, y) {
    dessin.font = `700 16px ${POLICE}`;
    const longueur = dessin.measureText(phrase).width + 24;
    const gauche = borner(x - longueur / 2, 8, largeur - longueur - 8);
    dessin.fillStyle = couleurs.carte;
    dessin.fillRect(gauche, y, longueur, 34);
    dessin.lineWidth = 2;
    dessin.strokeStyle = couleurs.contour;
    dessin.strokeRect(gauche, y, longueur, 34);
    ecrire(phrase, gauche + longueur / 2, y + 23, 16, couleurs.encre, "center", 700);
  }

  function dessinerEclats() {
    partie.eclats.forEach(function ({ x, y, taille, vie, couleur }) {
      dessin.globalAlpha = Math.min(1, vie * 1.6);
      dessin.fillStyle = couleur;
      dessin.fillRect(x - taille / 2, y - taille / 2, taille, taille);
    });
    dessin.globalAlpha = 1;
  }

  // En haut à gauche : un carré par bombe qu'il reste à lui renvoyer
  function dessinerBatterie() {
    ecrire("Batterie de Robotnik", 16, 27, 14, couleurs.gris, "left", 700);
    for (let numero = 0; numero < BATTERIE; numero++) {
      dessin.fillStyle = numero < partie.batterie ? couleurs.accent : couleurs.trait;
      dessin.fillRect(16 + numero * 15, 36, 11, 11);
    }
  }


  /* ---------- 6. La souris, le doigt et le clavier ---------- */

  // La barre suit la souris ou le doigt, même s'il sort un peu du jeu
  function suivre(evenement) {
    if (etat !== "joue") return;
    const place = scene.getBoundingClientRect();
    placerBarre(((evenement.clientX - place.left) / place.width) * largeur);
  }
  window.addEventListener("pointermove", suivre);
  scene.addEventListener("pointerdown", suivre);

  // Pendant une partie, le doigt déplace la barre : il ne doit pas faire défiler la page
  scene.addEventListener("touchmove", function (evenement) {
    if (etat === "joue") evenement.preventDefault();
  }, { passive: false });

  const TOUCHES = { arrowleft: "gauche", q: "gauche", a: "gauche", arrowright: "droite", d: "droite" };

  document.addEventListener("keydown", function (evenement) {
    if (etat !== "joue") return;
    const touche = evenement.key.toLowerCase();
    if (touche === "escape" || touche === "p") mettreEnPause();
    if (!TOUCHES[touche]) return;
    evenement.preventDefault();
    touches.add(TOUCHES[touche]);
  });

  document.addEventListener("keyup", (evenement) => touches.delete(TOUCHES[evenement.key.toLowerCase()]));

  // Le visiteur change d'onglet ou de fenêtre : Robotnik l'attend
  document.addEventListener("visibilitychange", () => { if (document.hidden) mettreEnPause(); });
  window.addEventListener("blur", function () {
    touches.clear();
    mettreEnPause();
  });

  boutonPause.addEventListener("click", mettreEnPause);
  boutonQuitter.addEventListener("click", quitter);
  boutonJouer.addEventListener("click", function () {
    sons.reveiller();
    if (etat === "pause") changerEtat("joue");
    else commencer();
  });

  // aria-pressed change aussi le dessin du bouton (voir jeu.css)
  boutonSon.setAttribute("aria-pressed", sons.sontActifs());
  boutonSon.addEventListener("click", () => boutonSon.setAttribute("aria-pressed", sons.changer()));

  // Le jeu se redessine si la fenêtre change de taille, ou si on passe du soleil à la lune
  window.addEventListener("resize", mesurer);
  new MutationObserver(lireCouleurs).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  lireCouleurs();
  mesurer();
  afficherRecord(lireRecord());
}
