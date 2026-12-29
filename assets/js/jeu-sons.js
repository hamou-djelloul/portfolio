/* =====================================================================
   LES SONS DU MINI-JEU (page jeu.html)

   Il n'y a aucun fichier audio : le navigateur fabrique les sons lui-même,
   avec des notes et du bruit. jeu.js dit seulement quand les jouer, par
   exemple sons.jouer("renvoi").

   Un navigateur refuse de faire du bruit avant le premier clic. On prépare
   donc le son quand le visiteur appuie sur « Jouer » (fonction reveiller).

   Sommaire
     1. Les réglages            3. Les sons du jeu
     2. Une note, un bruit      4. Allumer et couper le son
   ===================================================================== */

"use strict";

function creerSons() {

  /* ---------- 1. Les réglages ---------- */

  const VOLUME = 0.5;                     // de 0 (rien) à 1 (très fort)
  const NOM_DU_REGLAGE = "son-robotnik";  // le choix du visiteur, gardé dans son navigateur

  const Contexte = window.AudioContext || window.webkitAudioContext; // l'atelier où le navigateur fabrique le son
  let contexte = null;
  let sortie = null;                      // tout passe par là avant les haut-parleurs
  let actifs = lireReglage();


  /* ---------- 2. Une note, un bruit ---------- */

  // Le son monte d'un coup, puis il s'éteint doucement
  function enveloppe(debut, duree, volume) {
    const volumeDuSon = contexte.createGain();
    volumeDuSon.gain.setValueAtTime(0.0001, debut);
    volumeDuSon.gain.exponentialRampToValueAtTime(volume, debut + 0.008);
    volumeDuSon.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
    volumeDuSon.connect(sortie);
    return volumeDuSon;
  }

  // Une note. « de » et « vers » sont des hauteurs en hertz : si elles sont différentes, la note glisse
  function note({ de, vers = de, attente = 0, duree, volume, forme = "triangle" }) {
    const debut = contexte.currentTime + attente;
    const instrument = contexte.createOscillator();
    instrument.type = forme;
    instrument.frequency.setValueAtTime(de, debut);
    instrument.frequency.exponentialRampToValueAtTime(vers, debut + duree);
    instrument.connect(enveloppe(debut, duree, volume));
    instrument.start(debut);
    instrument.stop(debut + duree);
  }

  // Un bruit d'explosion : des valeurs au hasard, dont on garde surtout les graves
  function bruit({ duree, volume, graves }) {
    const debut = contexte.currentTime;
    const memoire = contexte.createBuffer(1, Math.ceil(contexte.sampleRate * duree), contexte.sampleRate);
    const valeurs = memoire.getChannelData(0);
    for (let numero = 0; numero < valeurs.length; numero++) valeurs[numero] = Math.random() * 2 - 1;

    const source = contexte.createBufferSource();
    source.buffer = memoire;
    const filtre = contexte.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.value = graves;
    source.connect(filtre);
    filtre.connect(enveloppe(debut, duree, volume));
    source.start(debut);
  }


  /* ---------- 3. Les sons du jeu ---------- */

  const SONS = {
    // la bombe rebondit sur la barre
    renvoi() {
      note({ de: 300, vers: 620, duree: 0.11, volume: 0.6 });
    },
    // Robotnik se prend une bombe
    touche() {
      bruit({ duree: 0.16, volume: 0.5, graves: 1400 });
      note({ de: 520, vers: 130, duree: 0.24, volume: 0.35, forme: "square" });
    },
    // une lettre casse
    casse() {
      bruit({ duree: 0.45, volume: 1, graves: 700 });
      note({ de: 170, vers: 45, duree: 0.4, volume: 0.9 });
    },
    // une lettre est réparée
    repare() {
      note({ de: 659, duree: 0.12, volume: 0.45 });
      note({ de: 988, attente: 0.09, duree: 0.22, volume: 0.45 });
    },
    // quatre notes qui montent
    gagne() {
      [523, 659, 784, 1047].forEach(function (hauteur, numero) {
        note({ de: hauteur, attente: 0.2 + numero * 0.13, duree: numero === 3 ? 0.7 : 0.2, volume: 0.6 });
      });
    },
    // trois notes qui descendent
    perdu() {
      [392, 330, 262].forEach(function (hauteur, numero) {
        note({ de: hauteur, vers: hauteur * 0.94, attente: 0.3 + numero * 0.22, duree: numero === 2 ? 0.7 : 0.26, volume: 0.6 });
      });
    },
  };


  /* ---------- 4. Allumer et couper le son ---------- */

  // À appeler pendant un clic, sinon le navigateur ne laisse pas passer le son
  function reveiller() {
    if (!Contexte || !actifs) return;
    if (!contexte) {
      contexte = new Contexte();
      sortie = contexte.createGain();
      sortie.gain.value = VOLUME;
      sortie.connect(contexte.destination);
    }
    // L'iPhone endort le son quand on change d'application
    if (contexte.state !== "running") contexte.resume().catch(function () {});
  }

  function jouer(nom) {
    if (actifs && contexte && contexte.state === "running") SONS[nom]();
  }

  // Coupe ou remet le son, et renvoie true s'il est maintenant allumé
  function changer() {
    actifs = !actifs;
    try {
      localStorage.setItem(NOM_DU_REGLAGE, actifs ? "oui" : "non");
    } catch (erreur) {
      // le bouton marche quand même, le choix est juste oublié
    }
    reveiller();
    return actifs;
  }

  function lireReglage() {
    try {
      return localStorage.getItem(NOM_DU_REGLAGE) !== "non";
    } catch (erreur) {
      return true;
    }
  }

  return { reveiller, jouer, changer, sontActifs: () => actifs };
}
