// Режим с сердцем: сначала имя, потом бьющееся сердце, и так по кругу.

import { ROWS, RED, WHITE, columns, setWindow, turnAllOff } from './windows.js';
import { createTextBoard } from './pixel-text.js';

const NAME_LASTS = 3000;      // сколько горит имя, мс
const HEART_LASTS = 9000;     // сколько бьётся сердце, мс
const BEAT_EVERY = 1100;      // один удар сердца, мс
const SQUEEZE_LASTS = 260;    // на сколько сердце сжимается, мс

// Сердце можно перерисовать прямо здесь: X красное окно, o белый блик.
const FULL_HEART = [
  '..XX...XX..',
  '.XooX.XXXX.',
  'XXoXXXXXXXX',
  'XXXXXXXXXXX',
  'XXXXXXXXXXX',
  '.XXXXXXXXX.',
  '..XXXXXXX..',
  '...XXXXX...',
  '....XXX....',
  '.....X.....',
];

const SQUEEZED_HEART = [
  '.XX...XX.',
  'XooX.XXXX',
  'XXXXXXXXX',
  'XXXXXXXXX',
  '.XXXXXXX.',
  '..XXXXX..',
  '...XXX...',
  '....X....',
];

// Окна почти вдвое выше, чем шире, поэтому на одну клетку идёт два окна в ширину
const WINDOWS_PER_CELL = 2;

const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function heartMode(name) {
  let nameBoard;
  let startedAt;
  let shown;        // что сейчас на окнах, чтобы не рисовать одно и то же

  return {
    name: 'text',
    isSecret: true,

    start() {
      nameBoard = createTextBoard(name);
      startedAt = null;
      shown = null;
    },

    update(time) {
      startedAt ??= time;
      const passed = (time - startedAt) % (NAME_LASTS + HEART_LASTS);
      const isNameTime = passed < NAME_LASTS && !noMotion;

      if (isNameTime) {
        if (shown !== 'name') nameBoard = createTextBoard(name);
        shown = 'name';
        nameBoard.update(time);
        return;
      }

      const beat = (passed - NAME_LASTS) % BEAT_EVERY;
      const isSqueezed = beat < SQUEEZE_LASTS && !noMotion;
      const heart = isSqueezed ? SQUEEZED_HEART : FULL_HEART;
      if (shown !== heart) showPicture(heart);
      shown = heart;
    },
  };
}

/** Показывает рисунок из строк по центру дома */
function showPicture(picture) {
  turnAllOff();
  const width = picture[0].length * WINDOWS_PER_CELL;
  const left = Math.floor((columns - width) / 2);
  const top = Math.floor((ROWS - picture.length) / 2);

  picture.forEach((line, row) => {
    for (let column = 0; column < width; column++) {
      const cell = line[Math.floor(column / WINDOWS_PER_CELL)];
      if (cell === '.') continue;
      setWindow(left + column, top + row, true, cell === 'o' ? WHITE : RED);
    }
  });
}
