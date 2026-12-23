// Терминал. Открывается клавишей ~ (на русской раскладке это Ё)
// или кнопкой >_ в самом низу страницы.
//
// Чтобы добавить команду:
//   1. допиши функцию в commands ниже;
//   2. допиши её описание в js/texts.js, в terminal.about (ru и pl).
// Команда без описания тоже работает, но в help её не видно. Это пасхалка.

import { phrase, switchLanguage } from './language.js';
import { serverStatusText } from './server-status.js';

const terminal = document.getElementById('terminal');
const output = document.getElementById('terminal-output');
const form = document.getElementById('terminal-form');
const input = document.getElementById('terminal-input');

// "Файлы". Текст берётся прямо со страницы, из элемента с таким data-text.
const files = {
  'game.txt': 'gameAbout',
  'twogether.txt': 'appAbout',
  'server.txt': 'serverAbout',
  'agents.txt': 'agentsAbout',
  'hobby.txt': 'hobby',
};

const history = [];       // введённые команды, чтобы листать стрелками
let historyPosition = 0;

// Что терминал умеет делать с домом. Приходит из main.js.
let house;

// ----- Команды. Что функция вернёт, то терминал и напечатает. -----

const commands = {
  help() {
    return Object.entries(phrase().terminal.about)
      .map(([name, about]) => name.padEnd(8) + about)
      .join('\n');
  },

  whoami: () => pageText('intro'),

  ls: () => Object.keys(files).join('  '),

  cat(file) {
    const key = Object.hasOwn(files, file) && files[file];
    return key ? pageText(key) : phrase().terminal.noFile(file);
  },

  server: () => serverStatusText(),

  say(text) {
    if (!text) return phrase().terminal.sayWhat;
    house.showName(text);
  },

  snake() {
    closeTerminal();
    house.playSnake();
  },

  salut() {
    closeTerminal();
    house.celebrate();
  },

  lang() {
    switchLanguage();
    return 'ok';
  },

  clear() {
    output.textContent = '';
  },

  exit: () => closeTerminal(),

  // Пасхалки
  sudo: () => phrase().terminal.sudo,

  rm() {
    house.turnOff();
    return phrase().terminal.destroy;
  },
};

function pageText(key) {
  return document.querySelector(`[data-text="${key}"]`).textContent;
}

// ----- Ввод и вывод -----

function print(text, className = '') {
  const line = document.createElement('div');
  line.className = className;
  line.textContent = text;   // именно textContent, чтобы никто не вставил HTML
  output.append(line);
  output.scrollTop = output.scrollHeight;
}

function run(line) {
  print(`$ ${line}`, 'terminal-command');
  if (!line) return;

  history.push(line);
  historyPosition = history.length;

  // "say Марк Иванов" -> команда "say", остальное "Марк Иванов"
  const [firstWord, ...rest] = line.split(/\s+/);
  const name = firstWord.toLowerCase();

  const result = Object.hasOwn(commands, name)
    ? commands[name](rest.join(' '))
    : phrase().terminal.unknown(firstWord);

  if (result) print(result);
}

/** Стрелки вверх и вниз листают прошлые команды */
function browseHistory(step) {
  historyPosition = Math.max(0, Math.min(history.length, historyPosition + step));
  input.value = history[historyPosition] ?? '';
}

/** Tab дописывает команду: "sn" -> "snake" */
function complete() {
  const match = Object.keys(phrase().terminal.about).find((name) => name.startsWith(input.value));
  if (input.value && match) input.value = match + ' ';
}

function onTerminalKey(event) {
  const actions = {
    ArrowUp: () => browseHistory(-1),
    ArrowDown: () => browseHistory(+1),
    Tab: input.value ? complete : null,   // в пустой строке Tab работает как обычно
  };

  const action = actions[event.key];
  if (!action) return;
  event.preventDefault();
  action();
}

// ----- Открыть и закрыть -----

function openTerminal() {
  terminal.hidden = false;
  if (!output.hasChildNodes()) print(phrase().terminal.welcome);
  input.focus();
}

function closeTerminal() {
  terminal.hidden = true;
}

export function startTerminal(houseActions) {
  house = houseActions;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value.trim());
    input.value = '';
  });

  input.addEventListener('keydown', onTerminalKey);
  document.getElementById('terminal-button').addEventListener('click', openTerminal);
  document.getElementById('terminal-close').addEventListener('click', closeTerminal);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeTerminal();

    // Backquote это клавиша ~ на любой раскладке.
    // Если человек печатает имя в поле, не мешаем ему.
    const isTypingName = event.target.id === 'name-input';
    if (event.code === 'Backquote' && !isTypingName) {
      event.preventDefault();
      if (terminal.hidden) openTerminal();
      else closeTerminal();
    }
  });
}
