# Site des Chroniques d'Ayo

Site vitrine du jeu éducatif « Les Chroniques d'Ayo » : flat design (aplats de couleur, Baloo 2 + Atkinson Hyperlegible), accueil à effets au scroll (mobile d'abord, `prefers-reduced-motion` respecté), menu plein écran et démo jouable à 16 gardiens.

Voir `CHANGELOG.md` pour le détail des versions.

## Déployer sur Vercel
1. `npm i -g vercel`, puis `vercel` dans ce dossier (ou importer le dépôt Git sur vercel.com, preset « Other »).
2. Dans le projet Vercel : Storage → Marketplace → Upstash Redis, puis connecter la base au projet.
3. Settings → Environment Variables : `ADMIN_KEY` = une longue clé secrète.
4. Redéployer : `vercel --prod`.

Administration : /admin (avis à publier, export et import des tracés).
Lien de l'APK : constante `APK_URL` dans public/app.js.

## Structure
- `public/style.css` : système flat design commun à toutes les pages.
- `public/site.js` : menu hamburger / panneau plein écran.
- `public/home.js` : effets au scroll de l'accueil (désactivés si `prefers-reduced-motion: reduce`).
- `public/app.js` : interactions des pages Tracer, Avis, Télécharger, Boss et Admin.
