// Управляет домом: считает размеры, крутит кадры, ловит мышку и пальцы.

import { ROWS, columns, resizeWindows, animateWindows, setWindow, isWindowLit } from './windows.js';
import { resizeScene, drawScene, findWindowAt } from './draw.js';
import { loadPixelFont } from './pixel-text.js';
import { paintMode } from './modes.js';

const SMOOTH = 0.14;       // как быстро загораются окна в обычных режимах
const FAST = 0.5;          // и в быстрых: змейка, бегущая строка
const SCROLL_PAUSE = 120;  // сколько ждать после прокрутки, прежде чем рисовать снова, мс
const MIN_COLUMNS = 40;    // сколько окон в ширину на самом узком экране
const MAX_COLUMNS = 156;   // и на самом широком
const ROOF_SPACE = 3.4;    // запас над крышей в этажах: ближняя волна выше остальных
const DRAG_LENGTH = 8;     // насколько сдвинуть палец вбок, чтобы начать рисовать, px
const MAX_TURN = 0.07;     // насколько дом поворачивается за мышкой, в радианах

const hero = document.querySelector('.hero');
const canvas = document.getElementById('scene');
const house = document.getElementById('house');
const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouchScreen = matchMedia('(pointer: coarse)').matches;

let mode;
const modeListeners = [];

let turn = 0;
let wantedTurn = 0;
let isVisible = true;
let lastScrollAt = -Infinity;
let paintingWith = null;   // true: зажигаем окна, false: гасим, null: не рисуем
let touchStart = null;     // палец коснулся дома, но ещё непонятно: рисует он или листает

// ----- Режимы -----

export function currentMode() {
  return mode;
}

export function setMode(newMode) {
  mode = newMode;
  mode.start?.();
  house.classList.toggle('playing', mode.name === 'snake');
  modeListeners.forEach((listener) => listener(mode));
}

export function onModeChange(listener) {
  modeListeners.push(listener);
}

/** Прокручивает страницу к дому, если его не видно целиком */
export function scrollToHouse() {
  const box = house.getBoundingClientRect();
  const isFullyVisible = box.top >= 0 && box.bottom <= innerHeight;
  if (isFullyVisible) return;
  house.scrollIntoView({ block: 'center', behavior: noMotion ? 'auto' : 'smooth' });
}

// ----- Размеры -----

function limit(number, min, max) {
  return Math.max(min, Math.min(max, number));
}

function resize() {
  const width = document.documentElement.clientWidth;
  const isPhone = width < 600;

  // На телефоне 40 окон в ширину, на ультравайде 156
  const newColumns = limit(Math.round(width / 15.5), MIN_COLUMNS, MAX_COLUMNS);
  const windowWidth = width / (newColumns + 1.5);
  const floorHeight = windowWidth * (isPhone ? 1.95 : 1.6);

  house.style.height = `${floorHeight * (ROWS + ROOF_SPACE)}px`;

  resizeScene({
    width,
    height: hero.offsetHeight,
    windowWidth,
    floorHeight,
    groundY: house.offsetTop + house.offsetHeight - floorHeight / 2,
    extraColumns: isPhone ? 5 : Math.max(9, Math.round(newColumns * 0.12)),
  });

  if (newColumns !== columns) {
    resizeWindows(newColumns);
    mode?.start?.();   // окон стало другое число, показываем всё заново
  }

  // Смена размера стирает холст. Рисуем сразу, не дожидаясь
  // следующего кадра, иначе дом на мгновение пропадёт.
  drawScene(turn, performance.now());
}

// ----- Кадры -----

function frame(time) {
  requestAnimationFrame(frame);
  if (!isVisible) return;   // дом прокрутили, не тратим батарею

  // Пока на телефоне листают страницу, дом замирает. Иначе айфон
  // не успевает дорисовать текст внизу экрана.
  const isScrolling = time - lastScrollAt < SCROLL_PAUSE;
  if (isTouchScreen && isScrolling) return;

  mode.update?.(time);
  animateWindows(mode.isFast?.() ? FAST : SMOOTH);
  if (!noMotion) turn += (wantedTurn - turn) * 0.05;
  drawScene(turn, time);
}

// ----- Мышка, пальцы, клавиатура -----

function windowUnder(event) {
  const box = canvas.getBoundingClientRect();
  return findWindowAt(event.clientX - box.left, event.clientY - box.top);
}

function startPainting(event) {
  const target = windowUnder(event);
  if (!target) return;

  if (mode.name !== 'paint') setMode(paintMode());
  // Нажали на тёмное окно: зажигаем. На горящее: гасим.
  paintingWith = !isWindowLit(target.column, target.row);
  setWindow(target.column, target.row, paintingWith);
}

function pressHouse(event) {
  // Мышка рисует сразу. Палец может просто листать страницу,
  // поэтому ждём: будет это тап, движение вбок или прокрутка.
  if (event.pointerType === 'touch') touchStart = event;
  else startPainting(event);
}

function moveOverHouse(event) {
  if (touchStart && Math.abs(event.clientX - touchStart.clientX) > DRAG_LENGTH) {
    startPainting(touchStart);
    touchStart = null;
  }
  if (paintingWith === null) return;

  const target = windowUnder(event);
  if (target) setWindow(target.column, target.row, paintingWith);
}

function releasePointer() {
  if (touchStart) startPainting(touchStart);   // палец не двигался: это тап
  stopPointer();
}

/** Сюда же попадаем, когда браузер решил, что палец листает страницу */
function stopPointer() {
  touchStart = null;
  paintingWith = null;
  mode.onPointerUp?.();
}

function listenToVisitor() {
  // Если у режима есть свой обработчик (змейка), отдаём событие ему.
  // Во всех остальных режимах по окнам можно рисовать.
  house.addEventListener('pointerdown', (event) => {
    if (mode.onPointerDown) mode.onPointerDown(event);
    else pressHouse(event);
  });
  house.addEventListener('pointermove', (event) => {
    if (mode.onPointerMove) mode.onPointerMove(event);
    else moveOverHouse(event);
  });
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', stopPointer);

  // Дом чуть поворачивается за мышкой
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const fromCenter = event.clientX / innerWidth - 0.5;   // от -0.5 до 0.5
    wantedTurn = fromCenter * 2 * MAX_TURN;
  });

  window.addEventListener('scroll', () => {
    lastScrollAt = performance.now();
  }, { passive: true });

  window.addEventListener('keydown', (event) => {
    const isTyping = event.target instanceof HTMLInputElement;
    if (!isTyping) mode.onKey?.(event);
  });
}

// ----- Старт -----

export function startHouse(firstMode) {
  resize();
  setMode(firstMode);
  listenToVisitor();

  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver((entries) => {
    isVisible = entries.at(-1).isIntersecting;
  }).observe(canvas);

  // Когда шрифт загрузился, рисуем надпись ещё раз, уже нормальными буквами
  loadPixelFont()
    .then(() => { if (mode.name !== 'snake') mode.start?.(); })
    .catch(() => { /* без шрифта будет некрасиво, но будет работать */ });

  requestAnimationFrame(frame);
}
