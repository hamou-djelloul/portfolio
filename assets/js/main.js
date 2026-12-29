/* =====================================================================
   PORTFOLIO DE HAMOU DJELLOUL : LES INTERACTIONS

   Ce fichier gère tout ce qui réagit quand on clique sur le site.
   Il est chargé sur toutes les pages. Chaque fonction cherche d'abord
   les éléments dont elle a besoin : s'ils ne sont pas sur la page,
   elle ne fait rien. Les plus gros morceaux ont leur propre fichier :
   theme.js, formulaire.js, jeu.js, robotnik.js et animations.js.

   Sommaire
     1. activerMenu()          le menu sur téléphone
     2. activerFiltres()       les boutons de filtre (projets et veille)
     3. activerTableauE5()     les clics sur C1 à C6 et sur les coches du tableau E5
     4. activerVisionneuse()   les captures d'écran en grand
     5. activerCopieEmail()    le bouton « Copier » à côté de l'e-mail
     6. activerVideos()        les vidéos des projets, en clair ou en sombre
     7. activerDefilement()    le bouton « Retour en haut », et Robotnik qui laisse lire

   Mots utiles
     querySelector      trouve le premier élément qui correspond
     querySelectorAll   trouve tous les éléments qui correspondent
     addEventListener   lance une fonction quand il se passe quelque chose
     data-...           une info rangée dans une balise HTML, lue ici
     aria-...           une info pour les lecteurs d'écran (accessibilité)
   ===================================================================== */

"use strict";

// On lance toutes les fonctions. La balise <script> a l'attribut "defer",
// donc la page est déjà entièrement chargée quand on arrive ici.
activerMenu();
activerFiltres();
activerTableauE5();
activerVisionneuse();
activerCopieEmail();
activerVideos();
activerDefilement();


/* ---------- 1. Le menu sur téléphone ----------
   Sur petit écran, le menu est caché. Le bouton « Menu » ajoute ou
   enlève la classe "est-ouvert", et c'est le CSS qui affiche le menu. */
function activerMenu() {
  const bouton = document.querySelector(".bouton-menu");
  const menu = document.querySelector(".menu");
  if (!bouton || !menu) return;

  // Un clic ouvre le menu, un autre le ferme
  bouton.addEventListener("click", function () {
    const estOuvert = menu.classList.toggle("est-ouvert");
    bouton.setAttribute("aria-expanded", estOuvert);
  });

  function fermer() {
    menu.classList.remove("est-ouvert");
    bouton.setAttribute("aria-expanded", "false");
  }

  // Un appui à côté du menu le ferme aussi, à la souris comme au doigt
  document.addEventListener("pointerdown", function (evenement) {
    if (!menu.contains(evenement.target) && !bouton.contains(evenement.target)) fermer();
  });

  // Et la touche Échap
  document.addEventListener("keydown", function (evenement) {
    if (evenement.key === "Escape" && menu.classList.contains("est-ouvert")) {
      fermer();
      bouton.focus();
    }
  });
}


/* ---------- 2. Les filtres (pages Projets et Veille) ----------
   Dans le HTML :
     - la barre de boutons a   data-filtres="projets"
     - chaque bouton a         data-filtre="stage"
     - chaque carte a          data-groupe="projets" et data-valeur="stage"
   Un clic sur un bouton cache les cartes qui n'ont pas la même valeur.

   Le filtre choisi est gardé dans l'onglet (sessionStorage). On le remet quand
   le visiteur revient sur la page, avec « Retour » ou depuis la fiche d'un
   projet. S'il arrive par le menu d'une autre page, il voit tout. */
function activerFiltres() {
  const navigation = performance.getEntriesByType("navigation")[0];
  const estDeRetour = (navigation && navigation.type === "back_forward")
    || document.referrer.includes("/projets/");

  document.querySelectorAll("[data-filtres]").forEach(function (barre) {
    const groupe = barre.dataset.filtres;
    const boutons = barre.querySelectorAll("[data-filtre]");
    const cartes = document.querySelectorAll(`[data-groupe="${groupe}"]`);
    const annonce = document.querySelector(`[data-annonce="${groupe}"]`);

    // Dit si une carte correspond au filtre choisi
    function correspond(carte, filtre) {
      return filtre === "tous" || carte.dataset.valeur.split(" ").includes(filtre);
    }

    // Nombre de cartes qui correspondent à un filtre
    function compter(filtre) {
      return Array.from(cartes).filter((carte) => correspond(carte, filtre)).length;
    }

    function choisir(bouton) {
      const filtre = bouton.dataset.filtre;
      const nombre = compter(filtre);

      // Seul le bouton choisi passe en orange
      boutons.forEach((autre) => autre.setAttribute("aria-pressed", autre === bouton));

      // On affiche ou on cache chaque carte
      cartes.forEach(function (carte) {
        carte.hidden = !correspond(carte, filtre);
      });

      // Phrase lue à voix haute par les lecteurs d'écran
      annonce.textContent = nombre + (nombre > 1 ? " éléments affichés" : " élément affiché");
    }

    boutons.forEach(function (bouton) {
      // Écrit le nombre de cartes à côté du nom du filtre
      bouton.querySelector(".filtre__nombre").textContent = compter(bouton.dataset.filtre);

      bouton.addEventListener("click", function () {
        choisir(bouton);
        garderFiltre(groupe, bouton.dataset.filtre);
      });
    });

    // Le visiteur revient : on remet son filtre
    if (estDeRetour) {
      const ancien = Array.from(boutons).find((bouton) => bouton.dataset.filtre === lireFiltre(groupe));
      if (ancien) choisir(ancien);
    }
  });
}

// Le « try » évite une erreur si le navigateur bloque la mémoire
function garderFiltre(groupe, filtre) {
  try {
    sessionStorage.setItem("filtre-" + groupe, filtre);
  } catch (erreur) {
    // le filtre marche quand même, il est juste oublié en quittant la page
  }
}

function lireFiltre(groupe) {
  try {
    return sessionStorage.getItem("filtre-" + groupe);
  } catch (erreur) {
    return null;
  }
}


/* ---------- 3. Le tableau E5 ----------
   Un clic sur C1 à C6 fait ressortir les réalisations qui montrent cette
   compétence : les autres lignes deviennent pâles (classe "est-pale").
   Un deuxième clic sur le même bouton remet tout le tableau normal.

   Un clic sur une coche affiche son texte juste en dessous de la ligne. Ça
   marche aussi au doigt, alors que l'infobulle demande une souris. */
function activerTableauE5() {
  const tableau = document.querySelector("table.tableau-e5");
  if (!tableau) return;

  const boutons = tableau.querySelectorAll("thead button[data-competence]");
  const lignes = tableau.querySelectorAll("tbody tr[data-ligne]");

  boutons.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
      const dejaActif = bouton.getAttribute("aria-pressed") === "true";
      const numero = bouton.dataset.competence;

      // On éteint tous les boutons, puis on allume celui du clic
      boutons.forEach((autre) => autre.setAttribute("aria-pressed", "false"));
      if (!dejaActif) bouton.setAttribute("aria-pressed", "true");

      // Une ligne pâlit si elle n'a pas de coche dans la colonne choisie
      lignes.forEach(function (ligne) {
        const aLaCompetence = ligne.querySelector(`.oui[data-competence="${numero}"]`) !== null;
        ligne.classList.toggle("est-pale", !dejaActif && !aLaCompetence);
      });
    });
  });

  tableau.querySelectorAll("button.oui").forEach(function (coche) {
    coche.addEventListener("click", function () {
      const ligne = coche.closest("tr");
      const ligneSuivante = ligne.nextElementSibling;
      const dejaOuverte = coche.getAttribute("aria-expanded") === "true";

      // On ferme le texte ouvert sous cette ligne, s'il y en a un
      ligne.querySelectorAll("button.oui").forEach((autre) => autre.setAttribute("aria-expanded", "false"));
      if (ligneSuivante && ligneSuivante.matches(".detail")) ligneSuivante.remove();
      if (dejaOuverte) return;

      // Le nom de la compétence est dans le bouton du haut (« C4 : Travailler en mode projet »)
      const boutonDuHaut = tableau.querySelector(`thead [data-competence="${coche.dataset.competence}"]`);
      const nom = document.createElement("strong");
      nom.textContent = boutonDuHaut.title;

      const detail = document.createElement("tr");
      detail.className = "detail";
      const grandeCase = detail.insertCell();
      grandeCase.colSpan = 8; // toute la largeur du tableau
      grandeCase.append(nom, coche.title);

      ligne.after(detail);
      coche.setAttribute("aria-expanded", "true");
    });
  });
}


/* ---------- 4. La visionneuse d'images (pages des projets) ----------
   Un clic sur une capture l'ouvre en grand par-dessus la page.
   On passe d'une image à l'autre avec les boutons, les flèches du clavier
   ou en glissant le doigt. Échap, la croix ou un clic à côté de l'image
   ferment tout. */
function activerVisionneuse() {
  const fenetre = document.querySelector(".visionneuse");
  if (!fenetre) return;

  const grandeImage = fenetre.querySelector("img");
  const legende = fenetre.querySelector("figcaption");
  const captures = Array.from(document.querySelectorAll("[data-galerie] a.capture"));
  let position = 0; // numéro de l'image affichée (la première est la 0)

  function afficher(numero) {
    // Le « % » fait revenir à la première image après la dernière, et inversement
    position = (numero + captures.length) % captures.length;
    const capture = captures[position];
    // Une capture peut avoir une image claire et une sombre : on prend celle qui est affichée
    const images = Array.from(capture.querySelectorAll("img"));
    const image = images.find((img) => img.offsetParent !== null) || images[0];
    grandeImage.src = image.getAttribute("src");
    grandeImage.alt = image.alt;
    legende.textContent = `${capture.dataset.legende}  (${position + 1} / ${captures.length})`;
  }

  captures.forEach(function (capture, numero) {
    capture.addEventListener("click", function (evenement) {
      evenement.preventDefault(); // sinon le lien ouvrirait l'image seule
      afficher(numero);
      fenetre.showModal();
    });
  });

  // Les trois boutons sous l'image
  const boutonPrecedente = fenetre.querySelector("[data-precedente]");
  const boutonSuivante = fenetre.querySelector("[data-suivante]");
  boutonPrecedente.addEventListener("click", () => afficher(position - 1));
  boutonSuivante.addEventListener("click", () => afficher(position + 1));
  fenetre.querySelector("[data-fermer]").addEventListener("click", () => fenetre.close());

  // Les flèches gauche et droite du clavier
  fenetre.addEventListener("keydown", function (evenement) {
    if (evenement.key === "ArrowLeft") afficher(position - 1);
    if (evenement.key === "ArrowRight") afficher(position + 1);
  });

  // Avec une seule image, les flèches ne servent à rien
  if (captures.length < 2) {
    boutonPrecedente.hidden = true;
    boutonSuivante.hidden = true;
  }

  // Sur téléphone, on glisse le doigt : vers la gauche pour l'image suivante,
  // vers la droite pour la précédente
  const DISTANCE_MINIMUM = 50; // en pixels, pour ne pas confondre avec un simple appui
  let depart = null;           // endroit où le doigt s'est posé

  fenetre.addEventListener("touchstart", function (evenement) {
    // Avec deux doigts, ou une image déjà agrandie, le visiteur est en train de zoomer
    const zoom = evenement.touches.length > 1 || (window.visualViewport && window.visualViewport.scale > 1.05);
    depart = zoom ? null : evenement.touches[0];
  }, { passive: true });

  fenetre.addEventListener("touchend", function (evenement) {
    if (!depart) return;
    const arrivee = evenement.changedTouches[0];
    const deCote = arrivee.clientX - depart.clientX;
    const enHauteur = arrivee.clientY - depart.clientY;
    depart = null;

    // Le mouvement doit être assez long, et plus sur le côté que vers le haut ou le bas
    if (Math.abs(deCote) < DISTANCE_MINIMUM || Math.abs(deCote) < Math.abs(enHauteur) * 1.5) return;
    afficher(deCote < 0 ? position + 1 : position - 1);
  });

  // Un clic sur le fond sombre, à côté de l'image
  fenetre.addEventListener("click", function (evenement) {
    if (evenement.target === fenetre) fenetre.close();
  });
}


/* ---------- 5. Copier l'adresse e-mail ----------
   L'adresse à copier est dans l'attribut data-copier du bouton. */
function activerCopieEmail() {
  document.querySelectorAll("[data-copier]").forEach(function (bouton) {
    const adresse = bouton.dataset.copier;
    const texteNormal = bouton.textContent;

    // Affiche « Copié ! » pendant 1,6 seconde (1600 millisecondes)
    function confirmer() {
      bouton.textContent = "Copié !";
      setTimeout(() => { bouton.textContent = texteNormal; }, 1600);
    }

    // Si le navigateur refuse, on montre l'adresse pour la copier à la main
    function copierALaMain() {
      window.prompt("Adresse à copier :", adresse);
    }

    bouton.addEventListener("click", function () {
      // La copie automatique marche seulement sur un site sécurisé (https)
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(adresse).then(confirmer, copierALaMain);
      } else {
        copierALaMain();
      }
    });
  });
}


/* ---------- 6. Les vidéos des projets ----------
   Chaque vidéo existe en clair et en sombre, et le CSS n'en montre qu'une. Si le
   visiteur change de mode pendant la lecture, l'autre version reprend au même
   endroit. */
function activerVideos() {
  document.querySelectorAll(".video").forEach(function (bloc) {
    const claire = bloc.querySelector("video.que-clair");
    const sombre = bloc.querySelector("video.que-sombre");

    // On surveille data-theme, que theme.js écrit sur la balise <html>
    const surveillant = new MutationObserver(function () {
      const modeSombre = document.documentElement.dataset.theme === "sombre";
      const visible = modeSombre ? sombre : claire;
      const cachee = modeSombre ? claire : sombre;

      // Le son choisi par le visiteur reste le même
      visible.volume = cachee.volume;
      visible.muted = cachee.muted;
      if (cachee.paused) return;

      cachee.pause();
      visible.currentTime = cachee.currentTime;
      visible.play();
    });
    surveillant.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  });
}


/* ---------- 7. Le défilement ----------
   Sur les longues pages, un bouton propose de revenir en haut.

   Sur téléphone, les boutons posés sur la page cachent un peu de texte. Quand on
   descend, on met donc la classe "on-descend" sur la page, et le CSS les cache.
   Ils reviennent dès qu'on remonte un peu, ou tout en bas de la page. */
function activerDefilement() {
  const PETIT_MOUVEMENT = 12; // en pixels, pour ignorer un doigt qui tremble
  const BORD = 60;            // assez près du haut ou du bas pour tout montrer
  const page = document.documentElement;
  let ancienneHauteur = window.scrollY;

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "retour-haut no-print";
  bouton.textContent = "↑";
  bouton.title = "Retour en haut";
  bouton.setAttribute("aria-label", "Retour en haut de la page");
  bouton.hidden = true;
  document.body.append(bouton);

  bouton.addEventListener("click", function () {
    // Le bouton va disparaître : le clavier repart du début de la page
    document.querySelector(".marque").focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  });

  function surveiller() {
    // L'iPhone dépasse un peu les bords de la page quand il rebondit, d'où les deux limites
    const toutEnBas = page.scrollHeight - window.innerHeight;
    const hauteur = Math.min(Math.max(window.scrollY, 0), toutEnBas);

    bouton.hidden = hauteur < window.innerHeight * 1.5;

    if (hauteur < BORD || hauteur > toutEnBas - BORD) {
      page.classList.remove("on-descend");
    } else if (Math.abs(hauteur - ancienneHauteur) < PETIT_MOUVEMENT) {
      return; // trop petit : on attend la suite du mouvement
    } else {
      page.classList.toggle("on-descend", hauteur > ancienneHauteur);
    }
    ancienneHauteur = hauteur;
  }
  window.addEventListener("scroll", surveiller, { passive: true });
  surveiller();
}
