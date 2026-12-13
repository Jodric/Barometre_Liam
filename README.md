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
public/              fichiers copiés tels quels (favicon, .htaccess)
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

Le site est hébergé avec Plesk, comme les autres projets de `jodrickmounga.be/projets/` : Apache sert le dossier `httpdocs/projets/barometre_liam/`.

**Une seule fois** : sur ce domaine, le portfolio Next.js reçoit toutes les adresses, sauf une liste de dossiers de `/projets/` laissés à Apache. Cette liste se trouve dans Plesk, **Websites & Domains → jodrickmounga.be → Hosting & DNS → Apache & nginx → Additional nginx directives**. `barometre_liam` doit y figurer, sinon le portfolio répond « 404 » à la place du baromètre.

Ensuite, à chaque mise à jour :

1. Construire le site :

   ```sh
   npm run build
   ```

2. Compresser le **contenu** de `dist/` : ouvrir `dist/`, tout sélectionner (Ctrl+A), clic droit, « Compresser dans un fichier ZIP ». `index.html` doit être à la racine du zip, pas dans un sous-dossier `dist/`.

3. Dans Plesk, **Files**, ouvrir `httpdocs/projets/barometre_liam/` :
   - pour une mise à jour, supprimer d'abord l'ancien contenu du dossier ;
   - envoyer le zip (bouton +, « Upload File ») ;
   - cliquer sur le zip, puis « Extract Files » ;
   - supprimer le zip.

4. Vérifier <https://jodrickmounga.be/projets/barometre_liam/>.

Si l'adresse affiche la page 404 du portfolio : soit `barometre_liam` manque dans la liste des directives nginx, soit `index.html` n'est pas directement dans `barometre_liam/`. Si elle affiche une erreur 500, c'est le fichier `.htaccess` (en-têtes de sécurité) qu'Apache refuse : le supprimer du dossier, le site fonctionne sans.

Les liens du site sont relatifs : il fonctionne dans n'importe quel dossier, à condition que l'adresse se termine par `/` (Apache ajoute cette barre tout seul).

## Licences des éléments repris

- **WHO-5** © Organisation mondiale de la Santé, 2024, licence [CC BY-NC-SA 3.0 IGO](https://creativecommons.org/licenses/by-nc-sa/3.0/igo/deed.fr). Version française : domaine public, avec mention de la source (INSPQ).
- **Police Outfit** © The Outfit Project Authors, [SIL Open Font License 1.1](https://openfontlicense.org) (texte complet dans `src/assets/fonts/OFL-Outfit.txt`).
