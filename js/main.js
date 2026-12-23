// Точка входа: включает все части сайта и связывает их с кнопками.

import { startLanguage, onLanguageChange, phrase } from './language.js';
import { showMessage } from './message.js';
import { nameFromLink, linkWithName } from './name-link.js';
import { startCat } from './cat.js';
import { startServerStatus } from './server-status.js';
import { startTerminal } from './terminal.js';
import { watchNewYear, celebratedYear } from './new-year.js';

import { startHouse, setMode, currentMode, onModeChange, scrollToHouse } from './house/house.js';
import { turnAllOff } from './house/windows.js';
import { idleMode, textMode, countdownMode, paintMode } from './house/modes.js';
import { snakeMode } from './house/snake.js';
import { launchFireworks } from './house/fireworks.js';

const FIREWORKS_SECONDS = 20;

const nameForm = document.getElementById('name-form');
const nameInput = document.getElementById('name-input');
const snakeButton = document.getElementById('snake-button');
const newYearButton = document.getElementById('new-year-button');
const offButton = document.getElementById('off-button');
const copyLinkButton = document.getElementById('copy-link-button');

let shownName = '';   // имя, которое сейчас горит на доме

// ----- Что можно сделать с домом -----

function showName(name) {
  shownName = name;
  setMode(textMode(name));
  copyLinkButton.hidden = false;
  scrollToHouse();
}

function playSnake() {
  setMode(snakeMode());
  scrollToHouse();
}

function showCountdown() {
  setMode(countdownMode());
  showMessage(() => phrase().paintHint);
  scrollToHouse();
}

function turnOff() {
  turnAllOff();
  setMode(paintMode());
  showMessage(() => phrase().paintHint);
}

/** Салют и год на доме */
function celebrate() {
  const year = celebratedYear();
  setMode(textMode(`${year}!`));
  copyLinkButton.hidden = true;   // на доме сейчас год, а не имя
  showMessage(() => phrase().happyNewYear(year));
  launchFireworks(FIREWORKS_SECONDS);
  window.scrollTo({ top: 0, behavior: 'smooth' });   // салют в небе, оно наверху
}

function onMidnight() {
  // Если человек играет в змейку, игру не прерываем, просто пускаем салют
  if (currentMode().name === 'snake') launchFireworks(FIREWORKS_SECONDS);
  else celebrate();
}

async function copyLink() {
  const link = linkWithName(shownName);
  try {
    await navigator.clipboard.writeText(link);
    showMessage(() => phrase().linkCopied(link));
  } catch {
    showMessage(() => phrase().linkManual(link));   // браузер не дал скопировать
  }
}

/** Если открыли ссылку с именем, зажигаем его. Вернёт true, если имя было. */
function greetFromLink() {
  const name = nameFromLink();
  if (!name) return false;

  nameInput.value = name;
  showName(name);
  showMessage(() => phrase().greeting(name));
  return true;
}

// ----- Кнопки -----

nameForm.addEventListener('submit', (event) => {
  event.preventDefault();   // иначе страница перезагрузится
  nameInput.blur();         // прячет клавиатуру на телефоне

  const name = nameInput.value.trim();
  showName(name || phrase().emptyName);
  showMessage(() => (name ? phrase().greeting(name) : phrase().paintHint));
});

snakeButton.addEventListener('click', () => {
  snakeButton.blur();       // иначе пробел нажмёт кнопку ещё раз
  playSnake();
});

newYearButton.addEventListener('click', showCountdown);
offButton.addEventListener('click', turnOff);
copyLinkButton.addEventListener('click', copyLink);

// Подсвечиваем кнопку режима, который сейчас включён
onModeChange((mode) => {
  snakeButton.setAttribute('aria-pressed', mode.name === 'snake');
  newYearButton.setAttribute('aria-pressed', mode.name === 'countdown');
  if (mode.name !== 'text') copyLinkButton.hidden = true;
});

onLanguageChange(() => {
  if (currentMode().name === 'idle') setMode(idleMode());   // чтобы дом заговорил на новом языке
});

window.addEventListener('hashchange', greetFromLink);

// ----- Старт -----

startHouse(idleMode());
startLanguage();
startCat();
startServerStatus();
startTerminal({ showName, playSnake, turnOff, celebrate });
greetFromLink();
watchNewYear({
  onMidnight,
  onFirstDay: () => launchFireworks(FIREWORKS_SECONDS),   // надпись не трогаем: вдруг там имя
});
