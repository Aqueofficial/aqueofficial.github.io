// Строчка под кнопками: подсказки, счёт в змейке, приветствие.

import { phrase, onLanguageChange } from './language.js';

const element = document.getElementById('message');

// Храним не готовый текст, а функцию, которая его собирает.
// Тогда при смене языка можно собрать ту же фразу заново.
let getText = () => phrase().paintHint;

/** Например: showMessage(() => phrase().greeting('Марк')) */
export function showMessage(newGetText) {
  getText = newGetText;
  element.textContent = getText();
}

onLanguageChange(() => {
  element.textContent = getText();
});
