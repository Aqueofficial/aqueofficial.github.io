// Строчка под кнопками: подсказки, счёт в змейке, приветствие.

const element = document.getElementById('message');

export function showMessage(text) {
  element.textContent = text;
}
