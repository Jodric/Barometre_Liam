// Rendu des contenus sourcés (chiffres, contacts, citations) à partir des fichiers de données.
// Les pages HTML déclarent ce qu'elles veulent afficher avec des attributs data-* ;
// ce module les remplit. Ainsi, un chiffre n'existe qu'à un seul endroit : src/data/.

import sourcesData from '../../data/sources.json';
import statsData from '../../data/stats.json';
import contactsData from '../../data/contacts.json';

export const sources = new Map(sourcesData.sources.map((s) => [s.id, s]));
export const stats = new Map(statsData.stats.map((s) => [s.id, s]));
export const contacts = new Map(contactsData.contacts.map((c) => [c.id, c]));
export { sourcesData, statsData, contactsData };

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function list(ids) {
  return String(ids || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Lien vers une source de la page Sources, ex. « Sciensano, 2025, p. 4 ». */
export function cite(sourceId, page) {
  const s = sources.get(sourceId);
  if (!s) {
    console.error(`[sources] id inconnu : ${sourceId}`);
    return '';
  }
  const p = page ? `, p.&nbsp;${esc(page)}` : '';
  return `<a href="./sources.html#${esc(s.id)}">${esc(s.court)}${p}</a>`;
}

export function sourceLine(sourceIds, page) {
  const ids = Array.isArray(sourceIds) ? sourceIds : [sourceIds];
  const label = ids.length > 1 ? 'Sources' : 'Source';
  return `<p class="source">${label}&nbsp;: ${ids.map((id, i) => cite(id, i === 0 ? page : null)).join(' ; ')}</p>`;
}

export function renderStat(stat) {
  const width = Math.max(0, Math.min(100, Number(stat.pourcentage) || 0));
  return `
    <article class="stat">
      <div>
        ${stat.prefixe ? `<span class="stat__prefix">${esc(stat.prefixe)}</span>` : ''}
        <span class="stat__value">${esc(stat.valeur)}</span>
      </div>
      <div class="meter" aria-hidden="true">
        <span class="meter__fill" style="width:${width}%"></span>
      </div>
      <p class="stat__label">${esc(stat.libelle)}</p>
      ${stat.avant ? `<p class="stat__before">Contre ${esc(stat.avant)}</p>` : ''}
      ${sourceLine(stat.sourceId, stat.page)}
    </article>`;
}

function telHref(number) {
  return `tel:${String(number).replace(/[^\d+]/g, '')}`;
}

export function renderContact(c, { compact = false } = {}) {
  const rows = [];
  if (c.telephone2) rows.push(`<li>Aussi&nbsp;: <a href="${telHref(c.telephone2)}">${esc(c.telephone2)}</a></li>`);
  if (c.email) rows.push(`<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`);
  if (c.adresse && !compact) rows.push(`<li>${esc(c.adresse)}</li>`);
  if (c.horaires && !compact) rows.push(`<li>${esc(c.horaires)}</li>`);
  if (c.lien && !compact) rows.push(`<li><a href="${esc(c.lien.url)}" target="_blank" rel="noopener">${esc(c.lien.texte)}</a></li>`);
  if (c.site) {
    const host = c.site.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    rows.push(`<li><a href="${esc(c.site)}" target="_blank" rel="noopener">${esc(host)} <span class="visually-hidden">(nouvel onglet)</span>↗</a></li>`);
  }
  return `
    <article class="contact">
      ${c.tag ? `<span class="contact__tag">${esc(c.tag)}</span>` : ''}
      <h3>${esc(c.nom)}</h3>
      ${c.telephone ? `<a class="contact__phone" href="${telHref(c.telephone)}">${esc(c.telephone)}</a>` : ''}
      ${c.description && !compact ? `<p class="contact__desc">${esc(c.description)}</p>` : ''}
      ${rows.length ? `<ul class="contact__list">${rows.join('')}</ul>` : ''}
      ${compact ? '' : sourceLine(c.sourceIds)}
    </article>`;
}

/** Remplit tous les emplacements data-* d'une zone de la page. */
export function hydrate(root = document) {
  root.querySelectorAll('[data-stats]').forEach((el) => {
    el.innerHTML = list(el.dataset.stats)
      .map((id) => stats.get(id))
      .filter(Boolean)
      .map(renderStat)
      .join('');
  });

  root.querySelectorAll('[data-stats-group]').forEach((el) => {
    el.innerHTML = statsData.stats
      .filter((s) => s.groupe === el.dataset.statsGroup)
      .map(renderStat)
      .join('');
  });

  root.querySelectorAll('[data-contacts]').forEach((el) => {
    const compact = el.hasAttribute('data-compact');
    el.innerHTML = list(el.dataset.contacts)
      .map((id) => contacts.get(id))
      .filter(Boolean)
      .map((c) => renderContact(c, { compact }))
      .join('');
  });

  root.querySelectorAll('[data-contacts-group]').forEach((el) => {
    el.innerHTML = contactsData.contacts
      .filter((c) => c.groupe === el.dataset.contactsGroup)
      .map((c) => renderContact(c))
      .join('');
  });

  // Citations écrites dans le HTML : <a data-source="hayes-1996">Hayes et al., 1996</a>
  root.querySelectorAll('a[data-source]').forEach((a) => {
    const s = sources.get(a.dataset.source);
    if (!s) {
      console.error(`[sources] id inconnu : ${a.dataset.source}`);
      return;
    }
    a.href = `./sources.html#${s.id}`;
    a.classList.add('cite');
    a.title = s.apa;
  });
}
