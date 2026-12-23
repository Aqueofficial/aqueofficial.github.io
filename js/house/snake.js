// Змейка на окнах дома.

import { phrase } from '../language.js';
import { showMessage } from '../message.js';
import { remember, recall } from '../storage.js';
import { ROWS, BLUE, WARM, WHITE, columns, setWindow, turnAllOff } from './windows.js';
import { setMode } from './house.js';
import { textMode } from './modes.js';

const START_PAUSE = 500;       // пауза перед стартом, мс
const SLOWEST_STEP = 125;      // время одного шага в начале игры, мс
const FASTEST_STEP = 62;       // быстрее уже не будет
const FASTER_PER_POINT = 3;    // на столько ускоряемся за каждое съеденное окно
const SWIPE_LENGTH = 22;       // с какой длины движение пальца считается свайпом, px

const UP = { x: 0, y: -1 };
const DOWN = { x: 0, y: 1 };
const LEFT = { x: -1, y: 0 };
const RIGHT = { x: 1, y: 0 };

// Коды клавиш не зависят от раскладки: KeyW это и W, и русская Ц
const KEYS = {
  ArrowUp: UP, KeyW: UP,
  ArrowDown: DOWN, KeyS: DOWN,
  ArrowLeft: LEFT, KeyA: LEFT,
  ArrowRight: RIGHT, KeyD: RIGHT,
};

const isSame = (a, b) => a.x === b.x && a.y === b.y;
const isOpposite = (a, b) => a.x === -b.x && a.y === -b.y;

export function snakeMode() {
  let snake;         // клетки змейки, первая это голова
  let direction;
  let turns;         // повороты, которые игрок уже нажал, но змейка ещё не сделала
  let food;
  let score;
  let nextStepAt;
  let swipeStart;

  function placeFood() {
    do {
      food = {
        x: Math.floor(Math.random() * columns),
        y: Math.floor(Math.random() * ROWS),
      };
    } while (snake.some((cell) => isSame(cell, food)));
  }

  function turn(newDirection) {
    const last = turns.at(-1) ?? direction;
    const isUseless = isSame(newDirection, last) || isOpposite(newDirection, last);
    if (!isUseless && turns.length < 3) turns.push(newDirection);
  }

  function step() {
    direction = turns.shift() ?? direction;

    // Остаток от деления переносит змейку на другую сторону дома
    const head = {
      x: (snake[0].x + direction.x + columns) % columns,
      y: (snake[0].y + direction.y + ROWS) % ROWS,
    };

    const ate = isSame(head, food);
    if (!ate) snake.pop();   // не поела, значит хвост сдвигается

    if (snake.some((cell) => isSame(cell, head))) {
      gameOver();
      return;
    }

    snake.unshift(head);
    if (ate) {
      score++;
      showMessage(() => phrase().snakeScore(score));
      placeFood();
    }
    showOnWindows();
  }

  function showOnWindows() {
    turnAllOff();
    snake.forEach((cell, index) => {
      const isHead = index === 0;
      setWindow(cell.x, cell.y, true, isHead ? WHITE : WARM);
    });
    setWindow(food.x, food.y, true, BLUE);
  }

  function gameOver() {
    const best = Math.max(score, Number(recall('snake-best')));
    remember('snake-best', best);

    const isWide = columns >= 72;
    setMode(textMode(isWide ? `${phrase().scoreWord} ${score}` : String(score)));
    showMessage(() => phrase().snakeOver(score, best));
  }

  return {
    name: 'snake',
    isFast: () => true,

    start() {
      const x = Math.floor(columns / 2);
      const y = Math.floor(ROWS / 2);
      snake = [0, 1, 2, 3].map((shift) => ({ x: x - shift, y }));
      direction = RIGHT;
      turns = [];
      score = 0;
      nextStepAt = null;
      placeFood();
      showOnWindows();
      showMessage(() => phrase().snakeHelp);
    },

    update(time) {
      nextStepAt ??= time + START_PAUSE;
      if (time < nextStepAt) return;
      nextStepAt = time + Math.max(FASTEST_STEP, SLOWEST_STEP - score * FASTER_PER_POINT);
      step();
    },

    onKey(event) {
      const newDirection = KEYS[event.code];
      if (!newDirection) return;
      event.preventDefault();   // чтобы стрелки не листали страницу
      turn(newDirection);
    },

    onPointerDown(event) {
      swipeStart = { x: event.clientX, y: event.clientY };
    },

    onPointerMove(event) {
      if (!swipeStart) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      if (Math.hypot(dx, dy) < SWIPE_LENGTH) return;

      const isHorizontal = Math.abs(dx) > Math.abs(dy);
      if (isHorizontal) turn(dx > 0 ? RIGHT : LEFT);
      else turn(dy > 0 ? DOWN : UP);

      // Палец можно не отрывать: следующий свайп считаем отсюда
      swipeStart = { x: event.clientX, y: event.clientY };
    },

    onPointerUp() {
      swipeStart = null;
    },
  };
}
