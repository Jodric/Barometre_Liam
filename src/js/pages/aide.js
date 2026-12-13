import '../main.js';
import { contactsData } from '../lib/render.js';

// Titres et introductions des groupes de contacts, depuis contacts.json.
document.querySelectorAll('[data-group-title]').forEach((el) => {
  el.textContent = contactsData.groupes[el.dataset.groupTitle]?.titre ?? '';
});
document.querySelectorAll('[data-group-intro]').forEach((el) => {
  el.textContent = contactsData.groupes[el.dataset.groupIntro]?.intro ?? '';
});
