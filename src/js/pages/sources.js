import '../main.js';
import { sourcesData, esc } from '../lib/render.js';

const container = document.getElementById('biblio');

container.innerHTML = Object.entries(sourcesData.categories)
  .map(([cat, titre]) => {
    const items = sourcesData.sources
      .filter((s) => s.categorie === cat)
      .map(
        (s) => `
        <li id="${esc(s.id)}" tabindex="-1">
          ${esc(s.apa)}
          ${s.url ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a>` : ''}
          ${s.note ? `<span class="biblio__note">${esc(s.note)}</span>` : ''}
        </li>`,
      )
      .join('');
    return `<h3 style="margin-top:2.5rem">${esc(titre)}</h3><ul class="biblio">${items}</ul>`;
  })
  .join('');

// Arrivée depuis une citation (sources.html#id) : mettre la source en évidence.
if (location.hash) {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) {
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
    target.focus({ preventScroll: true });
  }
}
