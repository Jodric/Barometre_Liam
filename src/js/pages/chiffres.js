import '../main.js';
import { statsData, esc, sourceLine } from '../lib/render.js';

// Encadré méthode de chaque groupe de chiffres.
document.querySelectorAll('[data-methode]').forEach((el) => {
  const groupe = statsData.groupes[el.dataset.methode];
  if (!groupe) return;
  el.outerHTML = `<p>${esc(groupe.methode)}</p>${sourceLine(groupe.methodeSource.sourceId, groupe.methodeSource.page)}`;
});
