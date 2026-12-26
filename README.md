# Site des Chroniques d'Ayo

## Déployer sur Vercel
1. `npm i -g vercel`, puis `vercel` dans ce dossier (ou importer le dépôt Git sur vercel.com, preset « Other »).
2. Dans le projet Vercel : Storage → Marketplace → Upstash Redis, puis connecter la base au projet.
3. Settings → Environment Variables : `ADMIN_KEY` = une longue clé secrète.
4. Redéployer : `vercel --prod`.

Administration : /admin (avis à publier, export et import des tracés).
Lien de l'APK : constante `APK_URL` dans public/app.js.
