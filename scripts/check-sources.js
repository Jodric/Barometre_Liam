// Vérifie que chaque contenu du site renvoie à une source existante.
// Lancé automatiquement avant chaque build (npm run build) ; à lancer seul avec : npm run check
// En cas d'erreur, la construction du site s'arrête.

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));

const errors = [];

const { sources } = json('src/data/sources.json');
const { stats } = json('src/data/stats.json');
const statsGroups = json('src/data/stats.json').groupes;
const { contacts } = json('src/data/contacts.json');
const barometre = json('src/data/barometre.json');

// 1. Sources : ids uniques, référence complète.
const ids = new Set();
for (const s of sources) {
  if (ids.has(s.id)) errors.push(`Source en double : ${s.id}`);
  ids.add(s.id);
  if (!s.apa) errors.push(`Source ${s.id} : référence APA manquante`);
  if (!s.court) errors.push(`Source ${s.id} : citation courte manquante`);
}

const need = (where, id) => {
  if (!id) errors.push(`${where} : aucune source`);
  else if (!ids.has(id)) errors.push(`${where} : source inconnue « ${id} »`);
};

// 2. Chiffres : une source et une page pour chacun.
const statIds = new Set();
for (const s of stats) {
  statIds.add(s.id);
  need(`Chiffre ${s.id}`, s.sourceId);
  if (!s.page) errors.push(`Chiffre ${s.id} : numéro de page manquant`);
  if (!statsGroups[s.groupe]) errors.push(`Chiffre ${s.id} : groupe inconnu « ${s.groupe} »`);
}
for (const [g, def] of Object.entries(statsGroups)) need(`Méthode du groupe de chiffres ${g}`, def.methodeSource?.sourceId);

// 3. Contacts : au moins une source.
const contactIds = new Set();
for (const c of contacts) {
  contactIds.add(c.id);
  if (!c.sourceIds?.length) errors.push(`Contact ${c.id} : aucune source`);
  c.sourceIds?.forEach((id) => need(`Contact ${c.id}`, id));
  if (!c.telephone && !c.email && !c.site) errors.push(`Contact ${c.id} : aucun moyen de contact`);
}

// 4. Baromètre : sources des questionnaires, du score, des repères et de chaque texte d'interprétation.
for (const e of barometre.echelles) {
  const where = `Baromètre / ${e.id}`;
  if (!e.sourceIds?.length) errors.push(`${where} : aucune source pour le questionnaire`);
  e.sourceIds?.forEach((id) => need(where, id));
  need(`${where} / consigne`, e.consigneSourceId);
  need(`${where} / score`, e.score?.sourceId);
  need(`${where} / bornes`, e.bornes?.sourceId);
  e.reperes?.forEach((r) => {
    need(`${where} / repère ${r.valeur}`, r.sourceId);
    if (!r.court || !r.texte) errors.push(`${where} / repère ${r.valeur} : libellé « court » ou « texte » manquant`);
  });

  // Les interprétations doivent couvrir tous les scores possibles, sans trou.
  const { min, max, multiplicateur } = e.score;
  const optVals = e.options.map((o) => o.valeur);
  const rawMin = Math.min(...optVals) * e.questions.length;
  const rawMax = Math.max(...optVals) * e.questions.length;
  if (rawMin * multiplicateur !== min || rawMax * multiplicateur !== max)
    errors.push(`${where} : bornes du score (${min}-${max}) incohérentes avec les réponses (${rawMin * multiplicateur}-${rawMax * multiplicateur})`);
  for (let raw = rawMin; raw <= rawMax; raw++) {
    const v = raw * multiplicateur;
    if (!e.interpretations.some((i) => v >= i.min && v <= i.max)) errors.push(`${where} : aucun texte pour le score ${v}`);
  }
  for (const i of e.interpretations) {
    need(`${where} / interprétation ${i.min}-${i.max}`, i.sourceId);
    i.contacts?.forEach((c) => contactIds.has(c) || errors.push(`${where} : contact inconnu « ${c} »`));
  }
  if (e.signal) {
    need(`${where} / signal`, e.signal.sourceId);
    e.signal.contacts?.forEach((c) => contactIds.has(c) || errors.push(`${where} : contact inconnu « ${c} »`));
  }
}

// 5. Pages HTML : citations, chiffres et contacts appelés par attribut data-*.
const htmlFiles = readdirSync(root).filter((f) => f.endsWith('.html'));
for (const file of htmlFiles) {
  const html = read(file);
  for (const [, id] of html.matchAll(/data-source="([^"]+)"/g)) need(`${file} (citation)`, id);
  for (const [, list] of html.matchAll(/data-stats="([^"]+)"/g))
    list.split(',').forEach((id) => statIds.has(id.trim()) || errors.push(`${file} : chiffre inconnu « ${id.trim()} »`));
  for (const [, list] of html.matchAll(/data-contacts="([^"]+)"/g))
    list.split(',').forEach((id) => contactIds.has(id.trim()) || errors.push(`${file} : contact inconnu « ${id.trim()} »`));
}

// Rapport
const n = { sources: sources.length, chiffres: stats.length, contacts: contacts.length, pages: htmlFiles.length };
console.log(`\nVérification des sources : ${n.sources} sources, ${n.chiffres} chiffres, ${n.contacts} contacts, ${n.pages} pages\n`);
if (errors.length) {
  console.error(`✗  ${errors.length} erreur(s) :`);
  errors.forEach((e) => console.error(`   - ${e}`));
  process.exit(1);
}
console.log('✓  Tout contenu renvoie à une source existante.\n');
