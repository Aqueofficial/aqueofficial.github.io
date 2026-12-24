// Окна дома. По сути это экран: каждое окно один пиксель.
//
// Колонки считаются слева направо с нуля, ряды сверху вниз с нуля.
// Здесь только данные, рисует их draw.js.

export const ROWS = 11;   // у настоящего фаловца тоже 11 этажей

// Каким светом горит окно. Сами цвета записаны в draw.js.
export const WARM = 0;
export const BLUE = 1;
export const WHITE = 2;
export const RED = 3;

export let columns = 0;   // сколько окон в ширину, зависит от экрана

// Три массива одной длины, по ячейке на каждое окно
let lit = [];          // должно ли окно гореть: 0 или 1
let brightness = [];   // насколько горит прямо сейчас: от 0 до 1
let colors = [];       // WARM, BLUE, WHITE или RED

const indexOf = (column, row) => row * columns + column;

export function resizeWindows(newColumns) {
  columns = newColumns;
  const count = columns * ROWS;
  lit = new Array(count).fill(0);
  brightness = new Array(count).fill(0);
  colors = new Array(count).fill(WARM);
}

export function setWindow(column, row, isLit, color = WARM) {
  const index = indexOf(column, row);
  lit[index] = isLit ? 1 : 0;
  if (isLit) colors[index] = color;
}

export function isWindowLit(column, row) {
  return lit[indexOf(column, row)] === 1;
}

export function getWindow(column, row) {
  const index = indexOf(column, row);
  return { brightness: brightness[index], color: colors[index] };
}

export function turnAllOff() {
  lit.fill(0);
}

/**
 * Подтягивает яркость к нужной, чтобы окна загорались плавно.
 * speed от 0 до 1: чем больше, тем быстрее.
 */
export function animateWindows(speed) {
  for (let i = 0; i < lit.length; i++) {
    brightness[i] += (lit[i] - brightness[i]) * speed;
  }
}
