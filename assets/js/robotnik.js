/* =====================================================================
   ROBOTNIK, L'ASSISTANT DU PORTFOLIO : LA FENÊTRE DE DISCUSSION

   Ce fichier est chargé sur toutes les pages. Il fabrique le bouton rond
   en bas à droite et la fenêtre de discussion, puis il envoie les
   questions et affiche les réponses.

   D'où viennent les réponses ?
     1. Le site demande d'abord à l'IA, à l'adresse /api/robotnik
        (le programme est dans netlify/functions/robotnik/).
     2. Si l'IA ne répond pas (site ouvert sans Internet, limite du mois
        atteinte…), Robotnik se sert des réponses préparées dans le
        fichier robotnik-reponses.js.

   Sommaire
     1. Les réglages                4. Demander une réponse
     2. Fabriquer la fenêtre        5. Garder la discussion en mémoire
     3. Afficher les messages       6. Ouvrir, fermer et envoyer

   La mise en forme est dans assets/css/robotnik.css
   ===================================================================== */

"use strict";

// L'adresse du dossier principal du site. On la calcule à partir de celle de
// ce fichier, comme ça les liens marchent aussi depuis le dossier projets/.
const RACINE_DU_SITE = new URL("../../", document.currentScript.src).href;

activerRobotnik();


function activerRobotnik() {

  /* ---------- 1. Les réglages ---------- */

  const ADRESSE_IA = RACINE_DU_SITE + "api/robotnik";
  const TEMPS_MAXIMUM = 28000;       // au bout de 28 secondes, on n'attend plus l'IA
  const LONGUEUR_MAXIMUM = 500;      // nombre de lettres dans une question
  const MESSAGES_ENVOYES = 8;        // nombre de messages relus par l'IA
  const NOM_MEMOIRE = "robotnik";    // nom de la discussion gardée dans l'onglet

  const ACCUEIL = "Ho ho ho ! 😎 Bienvenue, visiteur ! Je suis **Robotnik**, génie incontesté et assistant de ce portfolio.\n\nJe sais tout sur Hamou, et presque tout sur le reste. Une question ? 👇";

  // Les questions à cliquer : leur nom, puis le texte court du bouton et la
  // question envoyée
  const QUESTIONS = {
    hamou: ["👋 Qui est Hamou ?", "Qui est Hamou ?"],
    dispos: ["📅 Ses dispos", "Quand est-ce que Hamou est disponible ?"],
    projets: ["💻 Ses projets", "Quels sont les projets de Hamou ?"],
    langages: ["🧠 Ses langages", "Quels langages Hamou a-t-il appris ?"],
    experiences: ["💼 Ses expériences", "Où Hamou a-t-il travaillé ?"],
    apres: ["🎓 Après le BTS", "Que veut faire Hamou après le BTS ?"],
    contact: ["✉️ Le contacter", "Comment contacter Hamou ?"],
    blague: ["😂 Une blague !", "Raconte-moi une blague"],
    autreBlague: ["😂 Une autre !", "Raconte-moi une autre blague"],
    cv: ["📄 Son CV", "Où est le CV de Hamou ?"],
    certifications: ["🏆 Ses certifications", "Quelles sont les certifications de Hamou ?"],
    veille: ["📰 Sa veille", "Quel est le sujet de veille de Hamou ?"],
    nike: ["👟 La boutique Nike", "Parle-moi de la boutique Nike"],
    jo: ["🏅 JO-Tourisme", "Parle-moi du projet JO-Tourisme"],
    kit: ["🎮 Le kit TikTok", "Parle-moi du kit live TikTok"],
    jeu: ["💣 Jouer contre toi", "On fait une partie ?"],
  };

  // Celles de la liste « Questions rapides », en bas de la fenêtre
  const QUESTIONS_RAPIDES = ["hamou", "dispos", "projets", "langages", "experiences", "apres", "contact", "blague", "jeu"];

  // Après une réponse, c'est l'IA qui écrit les questions pour continuer. Sans l'IA,
  // on prend celles du sujet (« suite » dans robotnik-reponses.js), et cette
  // liste complète.
  const SUITE_NORMALE = ["projets", "dispos", "blague", "experiences", "contact"];
  const NOMBRE_DE_SUITES = 3;

  // Les seules adresses que Robotnik a le droit de transformer en lien.
  // Pour les pages du site : l'adresse, puis le nom à afficher.
  const PAGES_DU_SITE = new Map([
    ["index.html", "Accueil"],
    ["index.html#contact", "Formulaire de contact"],
    ["parcours.html", "Parcours"],
    ["projets.html", "Projets"],
    ["e5.html", "Tableau E5"],
    ["veille.html", "Veille"],
    ["certifications.html", "Certifications"],
    ["cv.html", "CV"],
    ["jeu.html", "Mini-jeu"],
    ["mentions-legales.html", "Mentions légales"],
    ["projets/nike.html", "Boutique en ligne Nike"],
    ["projets/jo-tourisme.html", "JO-Tourisme"],
    ["projets/acromainville.html", "Acromainville"],
    ["projets/kit-tiktok.html", "Kit live TikTok"],
    ["projets/robotnik-attaque.html", "Robotnik attaque"],
    ["projets/portfolio.html", "Ce portfolio"],
  ]);
  const MON_MAIL = "djelloul.hamou.sio@gmail.com";
  const AUTRES_LIENS = [
    "mailto:" + MON_MAIL,
    "https://www.linkedin.com/in/hamou-djelloul-sio",
    "https://github.com/hamou-djelloul",
    "https://acromainville-association.base44.app",
    "https://payhip.com/b/BpD7W",
  ];

  const petitEcran = window.matchMedia("(max-width: 760px)"); // téléphone

  let discussion = lireMemoire();    // liste de { auteur: "visiteur" ou "robotnik", texte, suites }
  let reponseEnCours = false;        // vrai pendant que Robotnik réfléchit
  let iaAbsente = location.protocol === "file:";  // page ouverte par un double-clic


  /* ---------- 2. Fabriquer la fenêtre ---------- */

  // Raccourci pour créer une balise avec sa classe et son texte
  function creer(balise, classe, texte) {
    const element = document.createElement(balise);
    if (classe) element.className = classe;
    if (texte) element.textContent = texte;
    return element;
  }

  function creerPhoto() {
    const photo = creer("img", "robotnik__photo");
    photo.src = RACINE_DU_SITE + "assets/img/robotnik.png";
    photo.alt = "";
    photo.width = 44;
    photo.height = 44;
    return photo;
  }

  // Donne le texte du bouton et la question à envoyer. « choix » est un nom de la liste
  // QUESTIONS, ou une question écrite par l'IA, comme « 🗼 Que visiter à Tokyo ? » :
  // dans ce cas, on l'envoie sans l'émoji du début.
  function lireQuestion(choix) {
    if (Object.hasOwn(QUESTIONS, choix)) return QUESTIONS[choix];
    return [choix, choix.replace(/^[^\p{L}\p{N}]+/u, "")];
  }

  // Un bouton qui envoie une question toute prête
  function creerQuestion(choix) {
    const [texteDuBouton, question] = lireQuestion(choix);
    const bouton = creer("button", "robotnik__question", texteDuBouton);
    bouton.type = "button";
    bouton.addEventListener("click", function () {
      if (reponseEnCours) return;
      envoyer(question);
      // Le bouton cliqué disparaît : on garde le clavier dans la fenêtre. Sur
      // téléphone, on évite la zone de texte, qui ouvrirait le clavier de l'écran.
      (petitEcran.matches ? messages : champ).focus({ preventScroll: true });
    });
    return bouton;
  }

  const bloc = creer("div", "robotnik no-print");

  // Le bouton en bas à droite
  const boutonOuvrir = creer("button", "robotnik__bouton");
  boutonOuvrir.type = "button";
  boutonOuvrir.setAttribute("aria-expanded", "false");
  boutonOuvrir.setAttribute("aria-controls", "robotnik-fenetre");
  boutonOuvrir.append(creerPhoto(), creer("span", "", "Demandez à Robotnik"));

  // La fenêtre
  const fenetre = creer("section", "robotnik__fenetre");
  fenetre.id = "robotnik-fenetre";
  fenetre.setAttribute("role", "dialog");
  fenetre.setAttribute("aria-label", "Discussion avec Robotnik");
  fenetre.hidden = true;

  // Le haut : la photo, le nom et les deux boutons
  const tete = creer("header", "robotnik__tete");
  const identite = creer("div", "robotnik__identite");
  const etat = creer("p", "robotnik__etat", "Assistant IA du portfolio");
  identite.append(creer("p", "robotnik__nom", "Robotnik"), etat);
  const boutonEffacer = creer("button", "robotnik__effacer", "Effacer");
  boutonEffacer.type = "button";
  boutonEffacer.setAttribute("aria-label", "Effacer la discussion");
  const boutonFermer = creer("button", "robotnik__fermer", "×");
  boutonFermer.type = "button";
  boutonFermer.setAttribute("aria-label", "Fermer la discussion");
  tete.append(creerPhoto(), identite, boutonEffacer, boutonFermer);

  // Le milieu : les messages (aria-live les fait lire par les lecteurs d'écran)
  const messages = creer("div", "robotnik__messages");
  messages.setAttribute("role", "log");
  messages.setAttribute("aria-live", "polite");
  messages.tabIndex = 0;

  // Les questions rapides, que l'on peut plier et déplier
  const rapides = creer("details", "robotnik__rapides");
  const listeRapides = creer("div", "robotnik__questions");
  QUESTIONS_RAPIDES.forEach((nom) => listeRapides.append(creerQuestion(nom)));
  rapides.append(creer("summary", "", "Questions rapides"), listeRapides);

  // Le bas : la zone où l'on écrit
  const formulaire = creer("form", "robotnik__saisie");
  const champ = creer("input", "robotnik__champ");
  champ.type = "text";
  champ.maxLength = LONGUEUR_MAXIMUM;
  champ.placeholder = "Votre question…";
  champ.autocomplete = "off";
  champ.enterKeyHint = "send";
  champ.setAttribute("aria-label", "Votre question");
  const boutonEnvoyer = creer("button", "robotnik__envoyer", "Envoyer");
  boutonEnvoyer.type = "submit";
  formulaire.append(champ, boutonEnvoyer);

  const note = creer("p", "robotnik__note", "Robotnik est une IA, il peut se tromper. N'écrivez rien de privé.");

  fenetre.append(tete, messages, rapides, formulaire, note);
  bloc.append(boutonOuvrir, fenetre);
  document.body.append(bloc);


  /* ---------- 3. Afficher les messages ---------- */

  // Dit si Robotnik a le droit d'afficher ce lien, et donne sa vraie adresse
  function adresseAutorisee(adresse) {
    if (AUTRES_LIENS.includes(adresse)) return adresse;
    if (PAGES_DU_SITE.has(adresse)) return RACINE_DU_SITE + adresse;
    return null;
  }

  // Le texte d'un lien. Si l'IA a écrit « projets.html », on affiche « Projets ».
  function texteDuLien(texte, adresse) {
    return texte
      .replace(adresse, PAGES_DU_SITE.get(adresse) || adresse)
      .replace("mailto:", "")
      .replace(/\*\*/g, "");
  }

  // Transforme **gras** et [texte](adresse) en vraies balises, et rend mon mail
  // cliquable. Tout le reste est ajouté comme du texte simple : une réponse ne
  // peut donc pas glisser de code.
  function mettreEnForme(texte, parent) {
    const morceaux = texte
      .replace(/^[-*] /gm, "• ")
      .split(/(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\)|djelloul\.hamou\.sio@gmail\.com)/);

    morceaux.forEach(function (morceau) {
      if (morceau === MON_MAIL) morceau = "[" + MON_MAIL + "](mailto:" + MON_MAIL + ")";
      const lien = morceau.match(/^\[([^\]]+)\]\(([^)]+)\)$/);

      if (lien) {
        const adresse = adresseAutorisee(lien[2]);
        const nom = texteDuLien(lien[1], lien[2]);
        if (!adresse) {
          parent.append(nom);
          return;
        }
        const balise = creer("a", "", nom);
        balise.href = adresse;
        if (adresse.startsWith("https:") && AUTRES_LIENS.includes(adresse)) {
          balise.target = "_blank";
          balise.rel = "noopener";
        }
        parent.append(balise);
      } else if (/^\*\*[^*]+\*\*$/.test(morceau)) {
        // Le gras peut contenir un lien : on met aussi en forme ce qu'il y a dedans
        const gras = creer("strong");
        mettreEnForme(morceau.slice(2, -2), gras);
        parent.append(gras);
      } else {
        parent.append(morceau);
      }
    });
  }

  function afficherMessage(auteur, texte) {
    const bulle = creer("div", "robotnik__message robotnik__message--" + auteur);
    // Pour les lecteurs d'écran, on dit qui parle
    bulle.append(creer("span", "lecteur-ecran", auteur === "visiteur" ? "Vous : " : "Robotnik : "));
    if (auteur === "visiteur") bulle.append(texte);
    else mettreEnForme(texte, bulle);
    messages.append(bulle);
    return bulle;
  }

  // Les trois points qui bougent pendant que Robotnik réfléchit
  function afficherAttente() {
    const bulle = creer("div", "robotnik__message robotnik__message--robotnik robotnik__attente");
    bulle.append(creer("span", "lecteur-ecran", "Robotnik réfléchit"));
    for (let numero = 0; numero < 3; numero++) bulle.append(creer("i"));
    messages.append(bulle);
    return bulle;
  }

  // Propose de quoi continuer, sous la dernière réponse
  function afficherSuites() {
    enleverSuites();
    const dernier = discussion.at(-1);
    if (!dernier || dernier.auteur !== "robotnik") return;

    const choix = choisirLesSuites(dernier);
    if (!choix.length) return;

    const suites = creer("div", "robotnik__suites");
    suites.setAttribute("role", "group");
    suites.setAttribute("aria-label", "Questions pour continuer");
    suites.setAttribute("aria-live", "off"); // pas lu à voix haute à chaque réponse
    choix.slice(0, NOMBRE_DE_SUITES).forEach((question) => suites.append(creerQuestion(question)));
    messages.append(suites);
  }

  // Choisit ces questions. Elles doivent aller avec ce que le visiteur vient de demander.
  function choisirLesSuites(reponse) {
    const posees = discussion.filter((message) => message.auteur === "visiteur").map((message) => simplifier(message.texte));
    const sujet = trouverSujet(posees.at(-1) || "");
    const cellesDuSujet = (sujet && sujet.suite) || [];

    let choix;
    if (reponse.preparee) choix = [...cellesDuSujet, ...SUITE_NORMALE]; // sans l'IA
    else if (Array.isArray(reponse.suites)) choix = reponse.suites;     // écrites par l'IA
    else choix = cellesDuSujet;                                         // oubliées par l'IA : le sujet, ou rien

    // Sans doublon, et sans les questions déjà posées (sauf pour redemander une blague)
    return [...new Set(choix)].filter(function (nom) {
      const question = simplifier(lireQuestion(nom)[1]);
      return question.includes("autre blague") || !posees.includes(question);
    });
  }

  function enleverSuites() {
    messages.querySelectorAll(".robotnik__suites").forEach((suites) => suites.remove());
  }

  function descendreEnBas() {
    messages.scrollTop = messages.scrollHeight;
  }

  // Montre le début du dernier message, pour ne pas devoir remonter le lire
  function montrerLeDebut(bulle) {
    messages.scrollTop = bulle.offsetTop - messages.offsetTop - 60;
  }

  function toutAfficher() {
    messages.replaceChildren();
    afficherMessage("robotnik", ACCUEIL);
    discussion.forEach((message) => afficherMessage(message.auteur, message.texte));
    afficherSuites();
    rapides.open = discussion.length === 0;
  }


  /* ---------- 4. Demander une réponse ---------- */

  // Ce que l'IA relit d'un ancien message. On lui remet la balise <suite> qu'elle avait
  // écrite, sinon elle finirait par l'oublier (voir instructions.mjs).
  function texteAEnvoyer(message) {
    if (!message.suites || !message.suites.length) return message.texte;
    return message.texte + "\n<suite>" + message.suites.join("|") + "</suite>";
  }

  // Demande à l'IA. Renvoie { texte, suites }, ou null si elle n'est pas disponible.
  async function demanderALIA() {
    if (iaAbsente) return null;

    const derniers = discussion.slice(-MESSAGES_ENVOYES);
    // Le premier message envoyé doit toujours être celui du visiteur
    while (derniers.length && derniers[0].auteur !== "visiteur") derniers.shift();

    const minuteur = new AbortController();
    const arret = setTimeout(() => minuteur.abort(), TEMPS_MAXIMUM);

    try {
      const reponse = await fetch(ADRESSE_IA, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: derniers.map((message) => ({
            role: message.auteur === "visiteur" ? "user" : "assistant",
            content: texteAEnvoyer(message),
          })),
        }),
        signal: minuteur.signal,
      });

      if (reponse.status === 429) {
        return { texte: "Oh oh, du calme ! 😅 Même un cerveau de **300 de QI** a besoin de souffler. Réessayez dans une minute.", suites: [] };
      }
      // Le programme n'existe pas à cette adresse : inutile de redemander
      if (reponse.status === 404 || reponse.status === 405) iaAbsente = true;
      if (!reponse.ok) return null;

      const contenu = await reponse.json();
      if (typeof contenu.texte !== "string" || !contenu.texte.trim()) return null;
      return { texte: contenu.texte.trim(), suites: contenu.suites };
    } catch (erreur) {
      return null; // pas de connexion, ou réponse trop longue à venir
    } finally {
      clearTimeout(arret);
    }
  }

  async function envoyer(texte) {
    const question = texte.trim().slice(0, LONGUEUR_MAXIMUM);
    if (!question || reponseEnCours) return;

    reponseEnCours = true;
    boutonEnvoyer.disabled = true;
    rapides.open = false;
    enleverSuites();

    discussion.push({ auteur: "visiteur", texte: question });
    const discussionDeDepart = discussion;
    afficherMessage("visiteur", question);
    const attente = afficherAttente();
    descendreEnBas();

    let reponse = await demanderALIA();
    if (reponse === null) {
      // Petite pause, sinon la réponse arrive avant même d'avoir vu sa question
      await new Promise((suite) => setTimeout(suite, 500));
      const dejaLues = discussion.map((message) => message.texte);
      reponse = { texte: trouverReponsePreparee(question, dejaLues), preparee: true };
    }

    reponseEnCours = false;
    boutonEnvoyer.disabled = false;
    attente.remove();

    // La discussion a été effacée pendant l'attente : on oublie cette réponse
    if (discussion !== discussionDeDepart) return;

    etat.textContent = reponse.preparee ? "Réponses préparées" : "Assistant IA du portfolio";
    discussion.push({ auteur: "robotnik", ...reponse });
    const bulle = afficherMessage("robotnik", reponse.texte);
    afficherSuites();
    montrerLeDebut(bulle);
    garderMemoire();
  }


  /* ---------- 5. Garder la discussion en mémoire ----------
     La discussion reste dans l'onglet pour continuer d'une page à l'autre.
     Le navigateur l'efface tout seul quand on ferme l'onglet. */

  function lireMemoire() {
    try {
      const contenu = JSON.parse(sessionStorage.getItem(NOM_MEMOIRE));
      return Array.isArray(contenu) ? contenu : [];
    } catch (erreur) {
      return []; // mémoire bloquée par le navigateur : on commence une discussion vide
    }
  }

  function garderMemoire() {
    try {
      sessionStorage.setItem(NOM_MEMOIRE, JSON.stringify(discussion.slice(-30)));
    } catch (erreur) {
      // mémoire bloquée : la discussion marche quand même, sur cette page seulement
    }
  }


  /* ---------- 6. Ouvrir, fermer et envoyer ---------- */

  function ouvrir() {
    toutAfficher();
    fenetre.hidden = false;
    boutonOuvrir.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("robotnik-ouvert");
    suivreLeClavier();
    if (discussion.length) descendreEnBas();
    else messages.scrollTop = 0; // on commence par lire le message d'accueil
    // Sur téléphone, on n'ouvre pas le clavier tout de suite : il cacherait les questions
    (petitEcran.matches ? boutonFermer : champ).focus();
  }

  function fermer() {
    fenetre.hidden = true;
    boutonOuvrir.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("robotnik-ouvert");
    boutonOuvrir.focus();
  }

  // Sur téléphone, le clavier recouvre le bas de l'écran. On donne au CSS la
  // hauteur encore visible pour que la zone où l'on écrit reste au-dessus.
  function suivreLeClavier() {
    const vue = window.visualViewport;
    if (!vue || fenetre.hidden) return;
    fenetre.style.setProperty("--hauteur-visible", vue.height + "px");
    fenetre.style.setProperty("--haut-visible", vue.offsetTop + "px");
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", suivreLeClavier);
    window.visualViewport.addEventListener("scroll", suivreLeClavier);
  }

  boutonOuvrir.addEventListener("click", () => (fenetre.hidden ? ouvrir() : fermer()));
  boutonFermer.addEventListener("click", fermer);

  boutonEffacer.addEventListener("click", function () {
    discussion = [];
    garderMemoire();
    toutAfficher();
  });

  // Le lien du formulaire de contact mène plus bas sur la page d'accueil : si on y est déjà,
  // la fenêtre se ferme pour le laisser voir
  messages.addEventListener("click", function (evenement) {
    const lien = evenement.target.closest("a");
    if (lien && lien.hash && lien.pathname === location.pathname) fermer();
  });

  // La touche Échap ferme la fenêtre
  fenetre.addEventListener("keydown", function (evenement) {
    if (evenement.key === "Escape") fermer();
  });

  formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault(); // sinon le navigateur rechargerait la page
    if (reponseEnCours) return;
    envoyer(champ.value);
    champ.value = "";
  });

  // Quand on déplie les questions rapides, les derniers messages restent visibles
  rapides.addEventListener("toggle", function () {
    if (rapides.open && discussion.length) descendreEnBas();
  });
}
