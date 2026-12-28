/* =====================================================================
   LE MODE CLAIR ET LE MODE SOMBRE

   En haut de chaque page, le soleil met le site en clair et la lune le met
   en sombre. Ce fichier retient le choix dans le navigateur du visiteur,
   pour le garder d'une page à l'autre et à la prochaine visite.

   Il écrit data-theme="clair" ou data-theme="sombre" sur la balise <html>
   (les couleurs sont dans assets/css/mode-sombre.css) et il change l'icône
   de l'onglet.

   Les autres scripts sont chargés avec "defer", après la page. Pas celui-ci :
   il doit passer avant l'affichage, sinon on verrait un éclair blanc à chaque
   changement de page en mode sombre.
   ===================================================================== */

"use strict";

(function () {
  const NOM_DU_CHOIX = "theme"; // nom sous lequel le navigateur range le choix

  // Quand on ouvre le site avec un double-clic, sans passer par Internet, Firefox
  // donne une mémoire différente à chaque page : le choix ne suivrait pas. Dans ce
  // cas seulement, on l'écrit dans l'adresse (projets.html?mode=sombre).
  const PAR_DOUBLE_CLIC = location.protocol === "file:";

  // Sans choix du visiteur, le site est en clair
  function lireChoix() {
    if (PAR_DOUBLE_CLIC) {
      const mode = new URLSearchParams(location.search).get("mode");
      if (mode === "sombre" || mode === "clair") return mode;
    }

    try {
      return localStorage.getItem(NOM_DU_CHOIX) === "sombre" ? "sombre" : "clair";
    } catch (erreur) {
      return "clair"; // le navigateur bloque la mémoire
    }
  }

  function garderChoix(theme) {
    try {
      localStorage.setItem(NOM_DU_CHOIX, theme);
    } catch (erreur) {
      // mémoire bloquée : le choix vaut seulement pour cette page
    }

    if (PAR_DOUBLE_CLIC) {
      try {
        history.replaceState(null, "", "?mode=" + theme + location.hash);
      } catch (erreur) {
        // adresse impossible à changer : les liens emportent quand même le mode
      }
    }
  }

  // Toujours pour le double-clic : un lien vers une autre page emporte le mode affiché
  function emporterLeMode(evenement) {
    const lien = evenement.target.closest("a[href]");
    if (!lien || lien.protocol !== "file:" || !lien.pathname.endsWith(".html")) return;
    if (lien.pathname === location.pathname) return; // même page, il n'y a rien à emporter
    lien.search = "?mode=" + document.documentElement.dataset.theme;
  }

  // L'icône de l'onglet : point orange en clair, point bleu en sombre
  function changerIcone(theme) {
    const lien = document.querySelector('link[rel="icon"]');
    const adresse = lien.getAttribute("href");
    const fichier = theme === "sombre" ? "favicon-sombre.svg" : "favicon.svg";
    const nouvelle = adresse.slice(0, adresse.lastIndexOf("/") + 1) + fichier; // même dossier, autre fichier
    if (nouvelle !== adresse) lien.setAttribute("href", nouvelle);
  }

  // Change les couleurs et l'icône, et indique quel bouton est actif
  function appliquer(theme) {
    document.documentElement.dataset.theme = theme;
    changerIcone(theme);
    document.querySelectorAll("[data-choix-theme]").forEach(function (bouton) {
      bouton.setAttribute("aria-pressed", bouton.dataset.choixTheme === theme);
    });
  }

  // Certains boutons changent de couleur en douceur au survol. Quand on change
  // de mode, ils auraient un temps de retard sur le reste de la page : on coupe
  // ces animations le temps du changement (voir la fin de mode-sombre.css)
  function changerSansAnimation(theme) {
    const page = document.documentElement;
    page.classList.add("sans-animation");
    appliquer(theme);
    page.offsetHeight; // lire une taille oblige le navigateur à tout recolorer maintenant
    page.classList.remove("sans-animation");
  }

  // Les nouvelles couleurs s'étalent en cercle depuis le bouton cliqué (voir la
  // partie 7 de animations.css). « ensuite » est lancé juste après le changement.
  let effetEnCours = null;

  function changerEnCercle(theme, bouton, ensuite) {
    const page = document.documentElement;
    const moinsDAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Navigateur trop ancien, animations refusées ou mode déjà choisi : pas de cercle
    if (!document.startViewTransition || moinsDAnimations || page.dataset.theme === theme) {
      changerSansAnimation(theme);
      ensuite();
      return;
    }

    const place = bouton.getBoundingClientRect();
    page.style.setProperty("--cercle-x", place.left + place.width / 2 + "px");
    page.style.setProperty("--cercle-y", place.top + place.height / 2 + "px");
    page.classList.add("change-de-mode");

    const effet = document.startViewTransition(function () {
      changerSansAnimation(theme);
      ensuite();
    });
    effetEnCours = effet;
    effet.ready.catch(() => {}); // un deuxième clic a coupé l'effet : rien de grave
    effet.finished.finally(function () {
      if (effetEnCours === effet) page.classList.remove("change-de-mode");
    });
  }

  // Tout de suite, avant que la page s'affiche
  appliquer(lireChoix());

  // Quand la page est lue, on branche le soleil et la lune
  document.addEventListener("DOMContentLoaded", function () {
    const boutons = document.querySelectorAll("[data-choix-theme]");

    boutons.forEach(function (bouton) {
      bouton.addEventListener("click", function () {
        const theme = bouton.dataset.choixTheme;
        garderChoix(theme);
        changerEnCercle(theme, bouton, function () {
          // Sur téléphone, le bouton cliqué disparaît et l'autre prend sa place :
          // on y met le clavier, pour ne pas perdre sa position dans la page
          if (bouton.offsetParent === null) {
            Array.from(boutons).find((autre) => autre !== bouton).focus();
          }
        });
      });
    });

    appliquer(lireChoix());
  });

  if (PAR_DOUBLE_CLIC) {
    document.addEventListener("click", emporterLeMode, true);
    document.addEventListener("auxclick", emporterLeMode, true); // clic avec la molette : nouvel onglet
  }

  // Avec le bouton « Retour », le navigateur remontre l'ancienne page telle
  // qu'elle était : on lui remet le dernier choix
  window.addEventListener("pageshow", function (evenement) {
    if (evenement.persisted) changerSansAnimation(lireChoix());
  });
})();
