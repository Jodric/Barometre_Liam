// Moteur du baromètre.
// Tout le calcul se fait dans le navigateur : aucune réponse n'est envoyée ni enregistrée
// (pas de serveur, pas de cookie, pas de localStorage). Recharger la page efface tout.

import '../main.js';
import data from '../../data/barometre.json';
import { esc, cite, sourceLine, hydrate } from '../lib/render.js';

const root = document.getElementById('baro');
const intro = document.getElementById('baro-intro');
const startBtn = document.getElementById('baro-start');

// Liste à plat de toutes les questions, chaque question gardant son échelle.
const steps = data.echelles.flatMap((echelle) => echelle.questions.map((question) => ({ echelle, question })));

const state = { index: 0, answers: {} };

function scoreOf(echelle) {
  const raw = echelle.questions.reduce((sum, q) => sum + state.answers[q.id], 0);
  return raw * echelle.score.multiplicateur;
}

function percent(echelle, value) {
  const { min, max } = echelle.score;
  return ((value - min) / (max - min)) * 100;
}

/* ---------- Écran question ---------- */
function renderQuestion() {
  const { echelle, question } = steps[state.index];
  const n = state.index + 1;
  const total = steps.length;
  const current = state.answers[question.id];
  const last = n === total;

  root.innerHTML = `
    <div class="baro__progress">
      <div class="baro__progress-text">
        <span>${esc(echelle.titre)}</span>
        <span>Question ${n} / ${total}</span>
      </div>
      <div class="meter" role="progressbar" aria-label="Progression" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${n}">
        <span class="meter__fill" style="width:${(n / total) * 100}%"></span>
      </div>
    </div>

    <form class="baro__form" novalidate>
      <fieldset class="baro__question">
        <legend tabindex="-1">${esc(question.texte)}</legend>
        <p class="baro__consigne">${esc(echelle.consigne)}</p>
        <div class="choices">
          ${echelle.options
            .map(
              (o, i) => `
            <div class="choice">
              <input type="radio" id="opt-${i}" name="reponse" value="${o.valeur}" ${current === o.valeur ? 'checked' : ''} />
              <label for="opt-${i}">${esc(o.label)}</label>
            </div>`,
            )
            .join('')}
        </div>
      </fieldset>

      <div class="baro__nav">
        <button type="button" class="btn btn--contour" data-action="prev">${state.index === 0 ? '← Retour' : '← Précédente'}</button>
        <button type="submit" class="btn" ${current === undefined ? 'disabled' : ''}>${last ? 'Voir mon résultat' : 'Suivante →'}</button>
      </div>
    </form>
    ${sourceLine(echelle.consigneSourceId)}
  `;

  const form = root.querySelector('form');
  const next = form.querySelector('[type="submit"]');

  form.addEventListener('change', (e) => {
    state.answers[question.id] = Number(e.target.value);
    next.disabled = false;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.answers[question.id] === undefined) return;
    if (last) renderResult();
    else {
      state.index += 1;
      renderQuestion();
    }
  });

  form.querySelector('[data-action="prev"]').addEventListener('click', () => {
    if (state.index === 0) return showIntro();
    state.index -= 1;
    renderQuestion();
  });

  root.querySelector('legend').focus({ preventScroll: true });
  root.scrollIntoView({ block: 'start' });
}

/* ---------- Écran résultat ---------- */
function renderGauge(echelle, value) {
  const pct = percent(echelle, value);
  const reperes = echelle.reperes || [];
  // Repères : un trait sur la piste et la valeur courte dessous ; le libellé complet va dans la légende,
  // pour que rien ne se chevauche, même sur un petit écran.
  const ticks = reperes
    .map((r) => `<span class="gauge__tick" style="left:${percent(echelle, r.valeur)}%"></span>`)
    .join('');
  const tickLabels = reperes
    .map((r) => `<span style="left:${percent(echelle, r.valeur)}%">${esc(r.court)}</span>`)
    .join('');
  const key = reperes
    .map((r) => `<li><span class="gauge__swatch"></span>${esc(r.court)} · ${esc(r.texte)}</li>`)
    .join('');
  const label = `Score ${value} ${echelle.score.unite}${
    reperes.length ? ' ; repères : ' + reperes.map((r) => `${r.court}, ${r.texte}`).join(' ; ') : ''
  }`;
  return `
    <div class="gauge" role="img" aria-label="${esc(label)}">
      <div class="gauge__track">
        <span class="gauge__fill" style="width:${pct}%"></span>
        ${ticks}
        <span class="gauge__marker" style="left:${pct}%"></span>
      </div>
      ${reperes.length ? `<div class="gauge__ticklabels">${tickLabels}</div>` : ''}
      <div class="gauge__ends"><span>${esc(echelle.bornes.min)}</span><span>${esc(echelle.bornes.max)}</span></div>
      ${reperes.length ? `<ul class="gauge__key">${key}</ul>` : ''}
    </div>`;
}

function renderEchelleResult(echelle) {
  const value = scoreOf(echelle);
  const interp = echelle.interpretations.find((i) => value >= i.min && value <= i.max);
  const souvent = echelle.signal && echelle.questions.some((q) => state.answers[q.id] === echelle.signal.valeur);

  const answers = echelle.questions
    .map((q) => {
      const v = state.answers[q.id];
      const label = echelle.options.find((o) => o.valeur === v)?.label;
      const flag = echelle.signal && v === echelle.signal.valeur;
      return `<li class="${flag ? 'is-souvent' : ''}"><span>${esc(q.texte)}</span><strong>${esc(label)}</strong></li>`;
    })
    .join('');

  const refSources = (echelle.reperes || []).map((r) => r.sourceId);
  const allSources = [...new Set([...echelle.sourceIds, ...refSources])];

  return `
    <section class="result" aria-labelledby="res-${echelle.id}">
      <div>
        <p class="label label--rouge">${esc(echelle.titre)}</p>
        <h2 id="res-${echelle.id}">${esc(interp.titre)}</h2>
      </div>
      <p class="result__score">${value} <small>${esc(echelle.score.unite)}</small></p>
      ${renderGauge(echelle, value)}
      <div>
        <p>${esc(interp.texte)}</p>
        ${sourceLine(interp.sourceId, interp.page)}
      </div>
      ${
        souvent
          ? `<div class="notice notice--rouge">
               <p><strong>${esc(echelle.signal.titre)}</strong></p>
               <p>${esc(echelle.signal.texte)}</p>
               ${sourceLine(echelle.signal.sourceId, echelle.signal.page)}
             </div>`
          : ''
      }
      <details>
        <summary>Revoir mes réponses</summary>
        <ul class="answers">${answers}</ul>
      </details>
      <p class="source">Questionnaire&nbsp;: ${esc(echelle.nom)} · ${allSources.map((id) => cite(id)).join(' ; ')}</p>
    </section>`;
}

/** Contacts proposés selon le résultat de chaque échelle, sans doublon, dans l'ordre d'apparition. */
function resultContacts() {
  const ids = data.echelles.flatMap((echelle) => {
    const value = scoreOf(echelle);
    const interp = echelle.interpretations.find((i) => value >= i.min && value <= i.max);
    const souvent = echelle.signal && echelle.questions.some((q) => state.answers[q.id] === echelle.signal.valeur);
    return [...(interp?.contacts || []), ...(souvent ? echelle.signal.contacts : [])];
  });
  return [...new Set(ids)];
}

function renderResult() {
  const contactIds = resultContacts();
  root.innerHTML = `
    <div class="stack">
      <p class="label">Ton résultat</p>
      <h1 class="visually-hidden">Ton résultat</h1>
      <p class="lead" tabindex="-1" id="res-intro">
        Voici où tu te situes, d'après tes réponses sur les deux dernières semaines. Ce résultat n'est enregistré nulle part&nbsp;:
        si tu fermes la page, il disparaît.
      </p>
    </div>
    <div style="margin-top:2.5rem">${data.echelles.map(renderEchelleResult).join('')}</div>

    ${
      contactIds.length
        ? `<section style="margin-top:3.5rem" aria-labelledby="res-contacts">
             <p class="label label--rouge">Pour aller plus loin</p>
             <h2 id="res-contacts">À qui en parler</h2>
             <div class="grid grid--2" style="margin-top:1.5rem" data-contacts="${contactIds.join(',')}" data-compact></div>
           </section>`
        : ''
    }

    <div class="notice" style="margin-top:2.5rem">
      <p><strong>Si tu penses au suicide ou si tu te sens en danger maintenant&nbsp;:</strong>
      appelle le <a href="tel:080032123">0800 32 123</a> (24 h/24, gratuit) ou le <a href="tel:112">112</a>.</p>
    </div>

    <div class="btn-row">
      <a class="btn btn--rouge" href="./aide.html">Voir toutes les aides</a>
      <button type="button" class="btn btn--contour" data-action="restart">Recommencer</button>
      <button type="button" class="btn btn--contour" data-action="print">Imprimer</button>
    </div>
  `;

  hydrate(root);
  root.querySelector('[data-action="restart"]').addEventListener('click', () => {
    state.index = 0;
    state.answers = {};
    showIntro();
  });
  root.querySelector('[data-action="print"]').addEventListener('click', () => window.print());
  root.scrollIntoView({ block: 'start' });
  document.getElementById('res-intro').focus({ preventScroll: true });
}

/* ---------- Intro ---------- */
function showIntro() {
  root.hidden = true;
  root.innerHTML = '';
  intro.hidden = false;
  startBtn.focus();
}

startBtn.addEventListener('click', () => {
  intro.hidden = true;
  root.hidden = false;
  state.index = 0;
  renderQuestion();
});
