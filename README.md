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

## Comment c'est rangé

| Dossier ou fichier | Ce qu'il contient |
|---|---|
| `index.html`, `projets.html`, `cv.html`... | Une page du site par fichier |
| `projets/` | Une fiche par projet |
| `assets/css/` | L'apparence, avec un fichier par sujet |
| `assets/js/main.js` | Le menu, les filtres, la visionneuse et la copie de l'adresse mail |
| `assets/js/theme.js` | Le mode clair et le mode sombre |
| `assets/js/animations.js` | Les lueurs, le curseur et l'arrivée des blocs |
| `assets/js/robotnik.js` | La fenêtre de l'assistant |
| `assets/img/` et `assets/docs/` | Les images et les documents |

Chaque fichier CSS et JavaScript commence par un commentaire qui explique à quoi il sert.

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