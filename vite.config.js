import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, basename } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));

// Pages du site : un fichier HTML par page (site multi-pages, sans routeur).
const pages = ['index', 'barometre', 'chiffres', 'comprendre', 'aide', 'sources'];

/**
 * Inclusion de fragments HTML communs (en-tête, pied de page…).
 * Dans une page : <!-- @include header --> insère src/partials/header.html.
 * Le lien de la page courante reçoit aria-current="page".
 */
function htmlPartials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const page = basename(ctx.filename);
        return html
          .replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) =>
            readFileSync(resolve(root, 'src/partials', `${name}.html`), 'utf8'),
          )
          .replaceAll(`href="./${page}" data-nav`, `href="./${page}" aria-current="page" data-nav`);
      },
    },
  };
}

export default defineConfig({
  // Chemins relatifs : le site fonctionne dans n'importe quel dossier du serveur,
  // ici https://jodrickmounga.be/projets/barometre_liam/ (voir deploy/ et le README).
  base: './',
  plugins: [htmlPartials()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(root, `${p}.html`)])),
    },
  },
});
