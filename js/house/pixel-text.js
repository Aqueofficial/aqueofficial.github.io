// Превращает текст в точки, которые можно показать окнами.
//
// Хитрость: рисуем текст пиксельным шрифтом на невидимом холсте,
// а потом смотрим, какие точки закрасились.

import { ROWS, columns, setWindow, turnAllOff } from './windows.js';

const FONT = '"Press Start 2P"';
const LETTER = 8;           // буква в этом шрифте занимает 8 точек в ширину
const ZOOM = 8;             // рисуем крупнее, чтобы края букв были чёткими
const SCROLL_SPEED = 17;    // на сколько окон в секунду едет длинный текст
const SCROLL_START = 30;    // длинный текст начинает ехать отсюда, а не из-за края

const canvas = document.createElement('canvas');
const pen = canvas.getContext('2d', { willReadFrequently: true });

const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ждём, пока загрузится шрифт: без него буквы выйдут кривыми */
export function loadPixelFont() {
  return document.fonts.load(`${LETTER * ZOOM}px ${FONT}`, 'ВЛАД VLAD ĘŚ 0123');
}

/**
 * Возвращает список колонок. Колонка это ROWS значений true/false сверху вниз.
 */
function textToDots(text) {
  const letters = text.toUpperCase();
  const height = 12;   // с запасом, чтобы влезли хвостики у Д и Щ

  canvas.width = ([...letters].length + 1) * LETTER * ZOOM;
  canvas.height = height * ZOOM;
  pen.font = `${LETTER * ZOOM}px ${FONT}, monospace`;
  pen.fillText(letters, 0, 9 * ZOOM);

  const width = Math.max(1, Math.round(pen.measureText(letters).width / ZOOM));
  const pixels = pen.getImageData(0, 0, canvas.width, canvas.height).data;

  // Смотрим в середину каждой точки: закрашена она или нет
  const isFilled = (x, y) => {
    const pixelX = x * ZOOM + ZOOM / 2;
    const pixelY = y * ZOOM + ZOOM / 2;
    const alpha = pixels[(pixelY * canvas.width + pixelX) * 4 + 3];
    return alpha > 110;
  };

  const dots = [];
  for (let x = 0; x < width; x++) {
    const column = [];
    for (let y = 0; y < height; y++) column.push(isFilled(x, y));
    dots.push(column);
  }

  return centerVertically(trimRight(dots), height);
}

/** Убирает пустые колонки в конце */
function trimRight(dots) {
  while (dots.length > 1 && !dots.at(-1).includes(true)) dots.pop();
  return dots;
}

/** Ставит буквы посередине между первым и последним этажом */
function centerVertically(dots, height) {
  const usedRows = [];
  for (let y = 0; y < height; y++) {
    if (dots.some((column) => column[y])) usedRows.push(y);
  }
  if (!usedRows.length) return dots;   // текст из одних пробелов

  const top = usedRows[0];
  const textHeight = usedRows.at(-1) - top + 1;
  const margin = Math.floor((ROWS - textHeight) / 2);

  return dots.map((column) =>
    Array.from({ length: ROWS }, (_, row) => column[row - margin + top] === true));
}

/**
 * Табло с текстом. Короткий текст стоит по центру, длинный едет строкой.
 * Вызывай update(time) на каждом кадре.
 */
export function createTextBoard(text) {
  const dots = textToDots(text);
  const isScrolling = dots.length > columns;
  let startTime = null;
  let lastOffset = null;

  // Какая колонка текста сейчас у левого края дома
  function findOffset(time) {
    if (!isScrolling) return -Math.floor((columns - dots.length) / 2);
    if (noMotion) return 0;

    const moved = Math.floor((time - startTime) / 1000 * SCROLL_SPEED);
    const start = -Math.max(0, columns - SCROLL_START);
    const loop = dots.length + columns;   // текст уехал целиком и появился снова
    const offset = start + (moved % loop);
    return offset > dots.length ? offset - loop : offset;
  }

  return {
    isScrolling,

    // Сколько миллисекунд нужно, чтобы текст прочитали
    readingTime: isScrolling ? (dots.length + SCROLL_START) / SCROLL_SPEED * 1000 : 4600,

    update(time) {
      startTime ??= time;
      const offset = findOffset(time);
      if (offset === lastOffset) return;   // ничего не сдвинулось
      lastOffset = offset;

      turnAllOff();
      for (let column = 0; column < columns; column++) {
        for (let row = 0; row < ROWS; row++) {
          if (dots[column + offset]?.[row]) setWindow(column, row, true);
        }
      }
    },
  };
}
