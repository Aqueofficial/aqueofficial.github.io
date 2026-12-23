// Переключение языка: русский и польский.

import { polishPage, phrases } from './texts.js';
import { remember, recall } from './storage.js';

const button = document.getElementById('language-button');
const translated = document.querySelectorAll('[data-text]');

// Запоминаем русский текст, который был в index.html,
// чтобы потом вернуть его обратно.
const russianPage = {};
for (const element of translated) {
  russianPage[element.dataset.text] = element.textContent;
}

let language = 'ru';
const listeners = [];

/** Фразы на текущем языке: phrase().paintHint, phrase().greeting('Марк') */
export function phrase() {
  return phrases[language];
}

/** Вызвать функцию, когда сменится язык */
export function onLanguageChange(listener) {
  listeners.push(listener);
}

export function switchLanguage() {
  setLanguage(language === 'ru' ? 'pl' : 'ru');
}

function setLanguage(newLanguage) {
  language = newLanguage;
  const page = language === 'pl' ? polishPage : russianPage;

  for (const element of translated) {
    element.textContent = page[element.dataset.text];
  }

  document.documentElement.lang = language;
  document.title = phrase().pageTitle;
  button.textContent = phrase().otherLanguage;
  button.lang = language === 'ru' ? 'pl' : 'ru';

  remember('language', language);
  listeners.forEach((listener) => listener());
}

/** Включает кнопку и вспоминает язык с прошлого раза */
export function startLanguage() {
  button.addEventListener('click', switchLanguage);
  if (recall('language') === 'pl') setLanguage('pl');
}
