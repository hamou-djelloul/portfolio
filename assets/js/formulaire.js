/* =====================================================================
   LE FORMULAIRE DE CONTACT (page d'accueil)

   Le visiteur écrit son message, et Netlify, qui héberge le site, me
   l'envoie par mail. Ce fichier évite de changer de page : il envoie le
   message, puis il affiche si tout s'est bien passé.

   Si l'envoi ne marche pas (pas de connexion, site ouvert par un
   double-clic…), rien n'est perdu : le message reste écrit et un lien
   permet de l'envoyer depuis sa propre boîte mail.

   Sommaire
     1. Envoyer le message
     2. Afficher le résultat
     3. Garder le message si on change de page
   ===================================================================== */

"use strict";

activerFormulaire();


function activerFormulaire() {
  const formulaire = document.querySelector("[data-formulaire]");
  if (!formulaire) return;

  const MON_MAIL = "djelloul.hamou.sio@gmail.com";
  const TEMPS_MAXIMUM = 15000; // au bout de 15 secondes, on considère que l'envoi a échoué
  // Site ouvert par un double-clic ou avec UwAmp : Netlify n'est pas là pour recevoir le message
  const SANS_NETLIFY = location.protocol === "file:" || location.hostname === "localhost";

  const bouton = formulaire.querySelector("[type=submit]");
  const texteDuBouton = bouton.querySelector("span");
  const etat = document.querySelector("[data-formulaire-etat]");   // le message sous le formulaire
  const merci = document.querySelector("[data-formulaire-merci]"); // ce qui remplace le formulaire après l'envoi
  let envoiEnCours = false;


  /* ---------- 1. Envoyer le message ---------- */

  // Le navigateur a déjà vérifié les champs (required et type="email" dans le HTML)
  formulaire.addEventListener("submit", async function (evenement) {
    evenement.preventDefault(); // sinon le navigateur changerait de page
    if (envoiEnCours) return;

    montrerLAttente(true);
    const bienParti = await envoyer(new FormData(formulaire));
    montrerLAttente(false);

    if (bienParti) direMerci();
    else proposerLeMail();
  });

  // Envoie les champs à Netlify. Renvoie true si le message est bien arrivé.
  async function envoyer(champs) {
    if (SANS_NETLIFY) return false;

    const minuteur = new AbortController();
    const arret = setTimeout(() => minuteur.abort(), TEMPS_MAXIMUM);

    try {
      const reponse = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(champs).toString(),
        signal: minuteur.signal,
      });
      return reponse.ok;
    } catch (erreur) {
      return false; // pas de connexion, ou réponse trop longue à venir
    } finally {
      clearTimeout(arret);
    }
  }


  /* ---------- 2. Afficher le résultat ---------- */

  function montrerLAttente(enCours) {
    envoiEnCours = enCours;
    bouton.setAttribute("aria-disabled", enCours);
    texteDuBouton.textContent = enCours ? "Envoi…" : "Envoyer";
    if (enCours) etat.replaceChildren();
  }

  function direMerci() {
    merci.querySelector("[data-adresse]").textContent = formulaire.elements.email.value;
    formulaire.reset();
    effacerLeBrouillon();
    formulaire.hidden = true;
    merci.hidden = false;
    merci.focus(); // les lecteurs d'écran lisent la confirmation
  }

  // Le message n'est pas parti : on le met dans un mail déjà rempli
  function proposerLeMail() {
    const { nom, message } = formulaire.elements;
    const lien = document.createElement("a");
    lien.textContent = "envoyez-le par mail";
    lien.href = "mailto:" + MON_MAIL
      + "?subject=" + encodeURIComponent("Message de " + nom.value + " (portfolio)")
      + "&body=" + encodeURIComponent(message.value);
    etat.replaceChildren("Le message n'est pas parti. Réessayez dans un instant, ou ", lien, ".");
  }

  // « Écrire un autre message » remet le formulaire
  merci.querySelector("button").addEventListener("click", function () {
    merci.hidden = true;
    formulaire.hidden = false;
    formulaire.elements.nom.focus();
  });


  /* ---------- 3. Garder le message si on change de page ----------
     Le visiteur peut aller voir un projet au milieu de son message : il le retrouve
     en revenant. Le brouillon reste dans son onglet (sessionStorage) et disparaît
     quand il le ferme, ou quand le message est parti. Les « try » évitent une erreur
     si le navigateur bloque cette mémoire. */

  const NOM_DU_BROUILLON = "brouillon-contact";
  const CHAMPS = ["nom", "email", "message"];

  function garderLeBrouillon() {
    const brouillon = {};
    CHAMPS.forEach((nom) => { brouillon[nom] = formulaire.elements[nom].value; });
    try {
      sessionStorage.setItem(NOM_DU_BROUILLON, JSON.stringify(brouillon));
    } catch (erreur) {
      // le formulaire marche quand même, le brouillon est juste oublié
    }
  }

  function remettreLeBrouillon() {
    try {
      const brouillon = JSON.parse(sessionStorage.getItem(NOM_DU_BROUILLON)) || {};
      CHAMPS.forEach(function (nom) {
        const champ = formulaire.elements[nom];
        if (!champ.value && brouillon[nom]) champ.value = brouillon[nom];
      });
    } catch (erreur) {
      // brouillon illisible : le formulaire reste vide
    }
  }

  function effacerLeBrouillon() {
    try {
      sessionStorage.removeItem(NOM_DU_BROUILLON);
    } catch (erreur) {
      // il n'y avait rien à effacer
    }
  }

  formulaire.addEventListener("input", garderLeBrouillon);
  remettreLeBrouillon();
}
