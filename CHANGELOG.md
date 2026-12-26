# Journal des versions

## v1.2 — Refonte flat design du site vitrine

- Style refondu en aplats de couleur (kaolin, indigo, safran, lagune, ardoise, touches de terre rouge), grands titres Baloo 2 et texte Atkinson Hyperlegible, icônes à trait épais ; aucun dégradé, texture ou ombre portée.
- Toutes les illustrations du jeu conservées et mises en valeur (Ayo, gardiens, arènes, couverture).
- Menu commun : hamburger à trois traits qui devient une croix, panneau plein écran avec grands liens, fermeture par Échap et état `aria-current`.
- Accueil mobile d’abord (360 px) avec six effets au scroll bien marqués :
  1. accueil épinglé : un grand chiffre se trace, puis Ayo apparaît ;
  2. voyage horizontal de Ganvié à Natitingou ;
  3. parallaxe en couches plates ciel / village / eau ;
  4. une couleur plein écran par lieu ;
  5. les gardiens surgissent et s’empilent comme des cartes ;
  6. « Trace », « Calcule », « Réveille » s’allument à tour de rôle.
- Moins de couches et de cartes sur mobile, respect de `prefers-reduced-motion` (contenu statique et lisible sans épinglage ni déplacement).
- Pages Boss, Tracer, Avis, Télécharger, Admin et Confidentialité adaptées au nouveau style, avec leurs fonctionnalités et leurs API inchangées.
- Démo à 16 gardiens stable, sans aucun effet au scroll.

## v1.1

- Site modernisé et démo étendue à 16 gardiens, ajout des assets de l’APK.

## v1.0

- Première version du site vitrine.
