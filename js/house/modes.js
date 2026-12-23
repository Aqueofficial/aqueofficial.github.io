// Режимы дома: что сейчас показывают окна. Змейка живёт отдельно, в snake.js.
//
// Режим это объект:
//   name           имя, по нему подсвечиваются кнопки
//   start()        вызывается один раз, когда режим включили
//   update(time)   вызывается на каждом кадре, time в миллисекундах
//   isFast()       true, если окна должны переключаться резко, а не плавно
// Обязательно только имя.

import { phrase } from '../language.js';
import { ROWS, WARM, BLUE, WHITE, columns, setWindow, isWindowLit } from './windows.js';
import { createTextBoard } from './pixel-text.js';

const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Просто текст */
export function textMode(text) {
  let board;

  return {
    name: 'text',
    start() { board = createTextBoard(text); },
    update(time) { board.update(time); },
    isFast: () => board.isScrolling,
  };
}

/** Дом живёт сам: люди включают и гасят свет, иногда загорается надпись */
export function idleMode() {
  const TWINKLE_EVERY = 90;     // как часто кто-то щёлкает выключателем, мс
  const LIFE_LASTS = 3000;      // сколько длится обычная жизнь между надписями, мс

  let board;                    // есть, только пока горит надпись
  let messageNumber;
  let sceneEndsAt;
  let nextTwinkleAt;

  function showLife(time) {
    board = null;
    sceneEndsAt = time + LIFE_LASTS;
    nextTwinkleAt = time;
    lightRandomWindows();
  }

  function showNextMessage(time) {
    const messages = phrase().houseMessages;
    board = createTextBoard(messages[messageNumber % messages.length]);
    messageNumber++;
    sceneEndsAt = time + board.readingTime;
  }

  return {
    name: 'idle',

    start() {
      messageNumber = 0;
      sceneEndsAt = null;
      board = null;
    },

    update(time) {
      const isFirstFrame = sceneEndsAt === null;
      if (isFirstFrame) {
        // Если анимации выключены, просто показываем имя
        if (noMotion) {
          showNextMessage(time);
          sceneEndsAt = Infinity;
        } else {
          showLife(time);
        }
      } else if (time > sceneEndsAt) {
        if (board) showLife(time);
        else showNextMessage(time);
      }

      if (board) {
        board.update(time);
      } else if (time > nextTwinkleAt) {
        nextTwinkleAt = time + TWINKLE_EVERY;
        toggleRandomWindow();
      }
    },

    isFast: () => Boolean(board?.isScrolling),
  };
}

/** Отсчёт до Нового года */
export function countdownMode() {
  let board;
  let shownText;

  return {
    name: 'countdown',
    start() { shownText = null; },
    update(time) {
      const text = timeToNewYear();
      if (text !== shownText) {
        shownText = text;
        board = createTextBoard(text);
      }
      board.update(time);
    },
    isFast: () => Boolean(board?.isScrolling),
  };
}

/** Рисование. Сами клики обрабатывает house.js, тут делать нечего. */
export function paintMode() {
  return { name: 'paint' };
}

// ----- Помощники -----

const chance = (probability) => Math.random() < probability;

function randomColor() {
  if (chance(0.13)) return BLUE;    // кто-то смотрит телевизор
  if (chance(0.2)) return WHITE;
  return WARM;
}

function lightRandomWindows() {
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < ROWS; row++) {
      setWindow(column, row, chance(0.3), randomColor());
    }
  }
}

function toggleRandomWindow() {
  const column = Math.floor(Math.random() * columns);
  const row = Math.floor(Math.random() * ROWS);
  const turnOn = !isWindowLit(column, row) && chance(0.45);
  setWindow(column, row, turnOn, randomColor());
}

/** Например "8Д 21:55" на компьютере и "8Д 21Ч" на телефоне */
function timeToNewYear() {
  const now = new Date();
  const newYear = new Date(now.getFullYear() + 1, 0, 1);
  const total = Math.floor((newYear - now) / 1000);

  const twoDigits = (number) => String(number).padStart(2, '0');
  const days = Math.floor(total / 86400);
  const hours = twoDigits(Math.floor(total / 3600) % 24);
  const minutes = twoDigits(Math.floor(total / 60) % 60);
  const seconds = twoDigits(total % 60);

  const isWide = columns >= 72;   // влезает 9 букв
  const { dayLetter, hourLetter } = phrase();

  if (days > 0) {
    return isWide
      ? `${days}${dayLetter} ${hours}:${minutes}`
      : `${days}${dayLetter} ${hours}${hourLetter}`;
  }
  if (isWide) return `${hours}:${minutes}:${seconds}`;
  if (total >= 3600) return `${hours}:${minutes}`;
  return `${minutes}:${seconds}`;
}
