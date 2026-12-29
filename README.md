# Portfolio de Hamou Djelloul

Le code de mon portfolio, un site en HTML, CSS et JavaScript, sans framework.

**[Voir le site en ligne](https://portfolio-hamou-djelloul.netlify.app)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/img/projets/portfolio-accueil-sombre.jpg">
  <img src="assets/img/projets/portfolio-accueil.jpg" alt="La page d'accueil du portfolio">
</picture>

## Ce qu'il y a sur le site

- Mon parcours, mes projets et mon CV, à lire en ligne ou à télécharger en PDF
- Un mode clair et un mode sombre, et le site retient le choix
- Des filtres sur les projets et sur ma veille
- Une visionneuse d'images qui marche à la souris, au clavier et au doigt
- Un tableau E5 cliquable, pour voir quelles réalisations couvrent une compétence du BTS
- Des animations légères, presque toutes coupées si l'appareil demande moins de mouvement
- Robotnik, un assistant IA qui répond aux questions sur mon parcours
- Un formulaire de contact et une vidéo de mes deux projets d'école
- [Un mini-jeu](https://portfolio-hamou-djelloul.netlify.app/jeu.html) où il faut renvoyer ses bombes à Robotnik

## Comment c'est rangé

| Dossier ou fichier | Ce qu'il contient |
|---|---|
| `index.html`, `projets.html`, `cv.html`... | Une page du site par fichier |
| `projets/` | Une fiche par projet |
| `assets/css/` | L'apparence, avec un fichier par sujet |
| `assets/js/main.js` | Le menu, les filtres, le tableau E5, la visionneuse, les vidéos et le défilement |
| `assets/js/theme.js` | Le mode clair et le mode sombre |
| `assets/js/animations.js` | Les lueurs, le curseur et l'arrivée des blocs |
| `assets/js/formulaire.js` | L'envoi du formulaire de contact |
| `assets/js/jeu.js` | Le mini-jeu, dessiné dans une balise `<canvas>` |
| `assets/js/jeu-sons.js` | Les sons du mini-jeu, fabriqués par le navigateur |
| `assets/js/robotnik.js` | La fenêtre de l'assistant |
| `assets/img/`, `assets/video/` et `assets/docs/` | Les images, les vidéos et les documents |

Chaque fichier CSS et JavaScript commence par un commentaire qui explique à quoi il sert.

## Le mini-jeu

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/img/projets/jeu-partie-sombre.jpg">
  <img src="assets/img/projets/jeu-partie.jpg" alt="Une partie en cours : Robotnik lâche des bombes sur les lettres de HAMOU">
</picture>

Robotnik lâche des bombes sur les lettres de mon prénom. On les lui renvoie avec une barre, à la souris, au doigt ou au
clavier. Au bout de dix bombes, sa batterie est vide et c'est gagné.

- Le code est dans [`assets/js/jeu.js`](assets/js/jeu.js), sans aucune bibliothèque
- Les réglages (vitesse, nombre de bombes, phrases de Robotnik) sont au début du fichier
- Les sons n'ont aucun fichier audio, le navigateur les fabrique (voir [`jeu-sons.js`](assets/js/jeu-sons.js))
- Le jeu suit le mode clair ou sombre, et on peut mettre en pause, couper le son ou quitter
- On peut [y jouer en ligne](https://portfolio-hamou-djelloul.netlify.app/jeu.html)

## Robotnik

En ligne, les questions passent par un petit programme hébergé chez Netlify, qui interroge l'IA Claude d'Anthropic.
Ce programme n'est pas dans ce dépôt. Sans lui, Robotnik utilise les réponses préparées de `robotnik-reponses.js`.

## Sécurité et vie privée

- Aucun cookie et aucun traceur
- Aucune police ni aucun script qui vient d'un autre site
- Une politique de sécurité du contenu (CSP) qui n'autorise que les fichiers du site

## Droits

© 2026 Hamou Djelloul, tous droits réservés. Vous pouvez lire ce code, mais pas le réutiliser sans mon accord.
Les logos et les marques appartiennent à leurs propriétaires.