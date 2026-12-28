/* =====================================================================
   LES ANIMATIONS QUI ONT BESOIN DE LA SOURIS OU DU DÉFILEMENT

   Ce fichier est chargé sur toutes les pages. Les mouvements eux-mêmes sont
   dans assets/css/animations.css : ici, on ajoute les éléments et on dit au
   CSS où se trouve la souris.

   Sommaire
     1. activerLueurs()        les taches de couleur derrière la page
     2. activerLumiere()       la lumière qui suit la souris dans les cartes
     3. activerApparitions()   les blocs qui arrivent quand on descend
     4. activerViseur()        le petit carré qui encadre les liens
   ===================================================================== */

"use strict";

// Vrai si le visiteur a demandé moins d'animations dans les réglages de son appareil
const MOINS_D_ANIMATIONS = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Vrai sur un ordinateur, faux sur un téléphone ou une tablette
const AVEC_UNE_SOURIS = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

activerLueurs();
activerLumiere();
activerApparitions();
activerViseur();


/* ---------- 1. Les lueurs derrière la page ---------- */
function activerLueurs() {
  const lueurs = document.createElement("div");
  lueurs.className = "lueurs no-print";
  lueurs.setAttribute("aria-hidden", "true"); // un décor, inutile pour les lecteurs d'écran

  ["1", "2", "souris"].forEach(function (nom) {
    const lueur = document.createElement("span");
    lueur.className = "lueur lueur--" + nom;
    lueurs.append(lueur);
  });
  document.body.prepend(lueurs);

  if (MOINS_D_ANIMATIONS || !AVEC_UNE_SOURIS) return;

  // La troisième suit la souris, avec un petit retard donné par le CSS
  const lueurSouris = lueurs.lastElementChild;
  document.addEventListener("pointermove", function (evenement) {
    lueurSouris.style.opacity = "1";
    lueurSouris.style.transform = `translate(${evenement.clientX}px, ${evenement.clientY}px)`;
  });
}


/* ---------- 2. La lumière dans les cartes ---------- */
function activerLumiere() {
  if (!AVEC_UNE_SOURIS) return;

  document.querySelectorAll(".projet, .boite, .veille__carte, .projet-infos").forEach(function (carte) {
    carte.classList.add("eclairee");
    carte.addEventListener("pointermove", function (evenement) {
      // Place de la souris, mesurée depuis le coin de la carte
      const place = carte.getBoundingClientRect();
      carte.style.setProperty("--x", evenement.clientX - place.left + "px");
      carte.style.setProperty("--y", evenement.clientY - place.top + "px");
    });
  });
}


/* ---------- 3. Les blocs qui arrivent quand on descend ----------
   Seuls les blocs encore sous l'écran sont cachés. Ceux du haut sont déjà
   affichés : les cacher maintenant les ferait clignoter. */
function activerApparitions() {
  if (MOINS_D_ANIMATIONS || !("IntersectionObserver" in window)) return;

  const BLOCS = ".fiche .bloc, .entete-section, .projet, .boite, .encart, .formation, .experience, "
    + ".veille-liste > li, .capture, .projet-contenu > *, .projets-voisins a, .tableau-defile";
  const RETARD = 0.09; // en secondes, entre deux blocs qui arrivent ensemble

  // L'observateur prévient quand un bloc entre dans l'écran
  const observateur = new IntersectionObserver(function (changements) {
    changements.filter((changement) => changement.isIntersecting).forEach(function (changement, rang) {
      const bloc = changement.target;
      bloc.style.setProperty("--retard", rang * RETARD + "s");
      bloc.classList.replace("attend", "arrive");
      observateur.unobserve(bloc); // une seule fois suffit
    });
  }, { rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll(BLOCS).forEach(function (bloc) {
    const dejaDansUnBloc = bloc.parentElement.closest(BLOCS) !== null;
    const sousLEcran = bloc.getBoundingClientRect().top > window.innerHeight;
    if (dejaDansUnBloc || !sousLEcran) return;
    bloc.classList.add("attend");
    observateur.observe(bloc);
  });
}


/* ---------- 4. Le viseur ----------
   Il a deux états. Fermé, c'est un petit carré à côté de la flèche. Ouvert,
   c'est un cadre autour du lien ou du bouton survolé. À chaque image, il fait
   une partie du chemin qui lui reste : c'est ce qui le rend souple. */
function activerViseur() {
  if (!AVEC_UNE_SOURIS) return;

  const SOUPLESSE = MOINS_D_ANIMATIONS ? 1 : 0.22; // part du chemin faite à chaque image (1 = tout de suite)
  const MARGE = 6;                                 // espace entre le lien et le cadre
  const PAUSE = 700;                               // le carré s'efface si la souris ne bouge plus (en millisecondes)
  const A_COTE = { x: 24, y: 26 };                 // place du carré par rapport à la pointe de la flèche

  const viseur = document.createElement("div");
  viseur.className = "viseur no-print";
  viseur.setAttribute("aria-hidden", "true");
  for (let numero = 0; numero < 4; numero++) viseur.append(document.createElement("i"));
  document.body.append(viseur);

  const souris = { x: 0, y: 0 };
  const cadre = { x: 0, y: 0, largeur: 0, hauteur: 0 }; // ce qui est dessiné
  let cible = null;     // le lien ou le bouton survolé
  let present = false;  // la souris est-elle dans la page ?
  let enRoute = false;  // le dessin est-il en cours ?
  let immobile = false; // la souris est-elle arrêtée ? Le carré cacherait le texte que l'on lit
  let minuteur = null;

  // Vrai si le lien ou le bouton n'est plus affiché. Par exemple, le bouton de
  // Robotnik disparaît quand on clique dessus : le cadre ne doit pas rester là.
  function aDisparu(element) {
    return !element.isConnected || element.getClientRects().length === 0
      || getComputedStyle(element).visibility === "hidden";
  }

  // Où le viseur doit aller
  function destination() {
    if (!cible) return { x: souris.x + A_COTE.x, y: souris.y + A_COTE.y, largeur: 0, hauteur: 0 };

    // Un lien écrit sur deux lignes a deux rectangles : on prend celui de la souris
    const rectangles = Array.from(cible.getClientRects());
    const place = rectangles.find((r) => souris.y >= r.top && souris.y <= r.bottom) || cible.getBoundingClientRect();
    return {
      x: place.left - MARGE,
      y: place.top - MARGE,
      largeur: place.width + 2 * MARGE,
      hauteur: place.height + 2 * MARGE,
    };
  }

  function dessiner() {
    if (cible && aDisparu(cible)) cible = null;

    const but = destination();
    let reste = 0;
    Object.keys(cadre).forEach(function (mesure) {
      const ecart = but[mesure] - cadre[mesure];
      cadre[mesure] += ecart * SOUPLESSE;
      reste = Math.max(reste, Math.abs(ecart));
    });

    viseur.style.transform = `translate(${cadre.x}px, ${cadre.y}px)`;
    viseur.style.width = cadre.largeur + "px";
    viseur.style.height = cadre.hauteur + "px";
    viseur.classList.toggle("est-ouvert", cadre.largeur > 12);

    // Les cartes de projets ont déjà leur propre cadre. Et sans animations, on
    // montre seulement le cadre, pas le petit carré qui suit la souris
    const surUneCarte = cible !== null && cible.matches(".projet h3 a");
    const avecLeCarre = !MOINS_D_ANIMATIONS && !immobile;
    viseur.classList.toggle("est-visible", present && !surUneCarte && (cible !== null || avecLeCarre));

    // On continue tant que ça bouge, ou qu'un lien est survolé (il peut se déplacer)
    enRoute = present && (cible !== null || reste > 0.3);
    if (enRoute) requestAnimationFrame(dessiner);
  }

  function reveiller() {
    if (enRoute) return;
    enRoute = true;
    requestAnimationFrame(dessiner);
  }

  document.addEventListener("pointermove", function (evenement) {
    if (evenement.pointerType !== "mouse") return;
    souris.x = evenement.clientX;
    souris.y = evenement.clientY;

    immobile = false;
    clearTimeout(minuteur);
    minuteur = setTimeout(function () {
      immobile = true;
      reveiller();
    }, PAUSE);

    // À l'arrivée dans la page, il part de la souris et pas du coin de l'écran
    if (!present) {
      present = true;
      Object.assign(cadre, { x: souris.x + A_COTE.x, y: souris.y + A_COTE.y, largeur: 0, hauteur: 0 });
    }

    // La fenêtre des images passe toujours devant le viseur : pas de cadre dedans
    const element = evenement.target.closest("a, button, summary");
    cible = element && !element.closest("dialog") ? element : null;
    reveiller();
  });

  // Quand la page défile, ce qui est sous la souris change
  document.addEventListener("scroll", function () {
    if (!present) return;
    const dessous = document.elementFromPoint(souris.x, souris.y);
    cible = dessous ? dessous.closest("a, button, summary") : null;
    reveiller();
  }, { passive: true, capture: true });

  // La souris quitte la page
  document.documentElement.addEventListener("pointerleave", function () {
    present = false;
    cible = null;
    reveiller();
  });
}
