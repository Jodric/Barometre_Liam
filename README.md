# Baromètre · ARCHIVE // LIAM

Média 3 du travail de fin d'études **ARCHIVE // LIAM** (Master en Architecture transmédia, Haute École Albert Jacquard, Namur).

Une plateforme de prévention sur l'isolement étudiant :

- **le baromètre** : 8 questions pour faire le point sur son bien-être (WHO-5 de l'OMS) et son sentiment de solitude (échelle à trois énoncés de Hughes et al., 2004) ;
- **les chiffres** de l'enquête bien-être de la HEAJ (2024-2025) et de l'Enquête de santé de Sciensano (2023-2024) ;
- **cinq repères** pour comprendre l'isolement ;
- **les contacts d'aide** : lignes d'écoute 24 h/24, Service Inclusif de la HEAJ, services namurois.

Site : <https://jodrickmounga.be/projets/barometre_liam/>
Le jeu ARCHIVE // LIAM : <https://nmjpro.github.io/ArchiveLiam2027/>

## Principes

- **Tout est sourcé.** Chaque question, chiffre, conseil et contact renvoie à une source de `src/data/sources.json`. Le script `scripts/check-sources.js` le vérifie : s'il manque une source, `npm run build` s'arrête.
- **Anonyme.** Site statique : pas de serveur applicatif, pas de compte, pas de cookie, pas d'outil de statistiques, police hébergée avec le site. Le score se calcule dans le navigateur et n'est conservé nulle part.
- **Pas un diagnostic.** Le site oriente vers des professionnel·les ; il ne remplace pas leur avis.

## Commandes

Il faut [Node.js](https://nodejs.org) 20.19 ou plus récent.

```sh
npm install        # une seule fois : installe Vite
npm run dev        # site de travail sur http://localhost:5173
npm run check      # vérifie les sources, sans construire le site
npm run build      # vérifie les sources puis construit le site dans dist/
npm run preview    # affiche le site construit (dist/)
```

## Organisation

```
index.html, barometre.html, chiffres.html,     les 6 pages
comprendre.html, aide.html, sources.html
src/partials/        en-tête et pied de page communs (<!-- @include header -->)
src/data/            tout le contenu chiffré ou cité, en JSON
  sources.json       la liste unique des sources (références APA)
  stats.json         les chiffres, avec leur source et leur page
  contacts.json      les services d'aide, avec leurs sources
  barometre.json     les questionnaires, scores, repères et textes de résultat
src/js/              affichage des données et moteur du baromètre
src/styles/main.css  direction artistique (Outfit, noir / blanc / rouge)
scripts/             vérification des sources
deploy/              configuration nginx pour jodrickmounga.be
```

## Modifier le contenu

Le texte des pages est dans les fichiers HTML ; tout le reste est dans `src/data/`.

- **Ajouter une source** : une entrée dans `sources.json` avec un `id` unique, une citation courte (`court`) et la référence APA (`apa`). Elle apparaît d'elle-même sur la page Sources.
- **Citer une source dans une page** : `<a data-source="id-de-la-source">texte</a>`.
- **Ajouter un chiffre** : une entrée dans `stats.json` avec `sourceId` et `page`, puis son `id` dans un attribut `data-stats` d'une page.
- **Ajouter un contact** : une entrée dans `contacts.json` avec au moins une source dans `sourceIds`.
- **Questionnaires** : les consignes, énoncés et réponses de `barometre.json` sont repris mot pour mot des versions françaises publiées. Ne pas les reformuler : le questionnaire ne serait plus celui qui a été validé.

Après une modification, lancer `npm run check`.

## Publication sur jodrickmounga.be

Le site est servi par le nginx de jodrickmounga.be, à côté du portfolio Next.js.

1. Construire le site :

   ```sh
   npm run build
   ```

2. Copier le contenu de `dist/` sur le serveur, dans `/var/www/barometre_liam/` (ou un autre dossier, à reporter dans la configuration nginx). Depuis PowerShell, en remplaçant `utilisateur@serveur` :

   ```powershell
   ssh utilisateur@serveur "rm -rf /var/www/barometre_liam"
   scp -r .\dist utilisateur@serveur:/var/www/barometre_liam
   ```

   La première commande efface l'ancienne version, pour ne pas garder d'anciens fichiers. Un client SFTP (WinSCP, FileZilla) fait aussi l'affaire : copier ce qu'il y a **dans** `dist/`, pas le dossier lui-même.

3. Une seule fois : coller le contenu de `deploy/nginx-barometre_liam.conf` dans le bloc `server` de jodrickmounga.be, **au-dessus** de la `location /` du portfolio, puis :

   ```sh
   sudo nginx -t && sudo systemctl reload nginx
   ```

   Sans ce bloc, l'adresse est traitée par Next.js : il retire la barre finale des adresses (ce qui casse les liens relatifs du site) et sa politique de sécurité bloquerait les scripts du baromètre.

Les liens du site sont relatifs : il fonctionne dans n'importe quel dossier, à condition que l'adresse se termine par `/`. Le bloc nginx ajoute cette barre si elle manque.

## Licences des éléments repris

- **WHO-5** © Organisation mondiale de la Santé, 2024, licence [CC BY-NC-SA 3.0 IGO](https://creativecommons.org/licenses/by-nc-sa/3.0/igo/deed.fr). Version française : domaine public, avec mention de la source (INSPQ).
- **Police Outfit** © The Outfit Project Authors, [SIL Open Font License 1.1](https://openfontlicense.org) (texte complet dans `src/assets/fonts/OFL-Outfit.txt`).
