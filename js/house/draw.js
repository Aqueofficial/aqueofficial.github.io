// Рисует всю сцену: небо, краны, салют, дом, снег.
//
// Как получается объём. Дом это длинная волнистая стена. Делим её
// на вертикальные полосы и для каждой границы между полосами считаем,
// насколько она далеко от зрителя. Что дальше, то рисуем мельче.
// Каждое окно это четырёхугольник между двумя соседними границами.

import { ROWS, columns, getWindow } from './windows.js';
import { drawFireworks } from './fireworks.js';

// ----- Цвета -----

const SKY = '#ee6a6f';
const MOON = '#f48a80';
const CRANES = '#d2505f';
const SNOW = '#ffe9e2';
const DOOR = '#ffd86b';
const LEDGE = 'rgba(255, 233, 226, .16)';   // снежок под окнами

// Цвета, которые смешиваются на ходу, записаны как [красный, зелёный, синий]
const LIGHT_COLORS = [
  [255, 216, 107],   // WARM, лампа
  [111, 224, 230],   // BLUE, телевизор
  [255, 240, 224],   // WHITE
  [255, 92, 112],    // RED, сердце
];
const WALL_DARK = [50, 20, 58];
const WALL_LIGHT = [80, 37, 86];
const GLASS_DARK = [34, 14, 44];
const GLASS_LIGHT = [52, 24, 64];

// ----- Форма дома (поиграйся с этими числами) -----

const WAVE_DEPTH = 0.075;    // насколько глубокая волна
const WAVE_COUNT = 1.55;     // сколько волн помещается на стене
const CAMERA = 0.62;         // чем меньше, тем сильнее перспектива
const EYE_FLOOR = 2.2;       // на высоте какого этажа стоит зритель
const DOOR_EVERY = 9;        // подъезд через каждые 9 окон

const canvas = document.getElementById('scene');
const pen = canvas.getContext('2d');
const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Размеры сцены в пикселях, их задаёт resizeScene
let width = 0;
let height = 0;
let windowWidth = 0;
let floorHeight = 0;
let groundY = 0;       // где у дома земля
let extraColumns = 0;  // тёмные окна по бокам, чтобы не было видно края дома

let edges = [];        // границы между полосами стены
let snowflakes = [];

export function resizeScene(size) {
  ({ width, height, windowWidth, floorHeight, groundY, extraColumns } = size);

  const pixelRatio = Math.min(2, devicePixelRatio || 1);   // чёткость на ретине
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  pen.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  if (!snowflakes.length) snowflakes = createSnowflakes();
}

/** turn: поворот дома в радианах, он идёт за мышкой. time в миллисекундах. */
export function drawScene(turn, time) {
  edges = calculateEdges(turn);

  drawSky();
  drawFireworks(pen, time, width, groundY - floorHeight * ROWS);   // до дома, чтобы ракеты вылетали из-за него
  drawHouse();
  drawGround();
  drawSnow(time / 1000);
}

// ----- Геометрия -----

function calculateEdges(turn) {
  const stripCount = columns + extraColumns * 2;
  const wallLength = stripCount * windowWidth;
  const cameraDistance = wallLength * CAMERA;
  const eyeHeight = floorHeight * EYE_FLOOR;
  const result = [];

  for (let i = 0; i <= stripCount; i++) {
    const part = i / stripCount;   // 0 это левый край стены, 1 правый

    // Вид сверху: x вдоль стены, z вглубь экрана
    const x = (part - 0.5) * wallLength;
    const z = wallLength * WAVE_DEPTH * Math.sin(part * WAVE_COUNT * 2 * Math.PI + 0.5);

    // Поворачиваем дом
    const turnedX = x * Math.cos(turn) + z * Math.sin(turn);
    const turnedZ = z * Math.cos(turn) - x * Math.sin(turn);

    // Чем дальше точка, тем меньше scale
    const scale = cameraDistance / (cameraDistance + turnedZ);

    result.push({
      x: width / 2 + turnedX * scale,
      z: turnedZ,
      scale,
      ground: groundY - eyeHeight + eyeHeight * scale,
    });
  }
  return result;
}

/** Точка между двумя границами: part = 0 это левая, part = 1 правая */
function between(left, right, part) {
  const mix = (a, b) => a + (b - a) * part;
  return {
    x: mix(left.x, right.x),
    scale: mix(left.scale, right.scale),
    ground: mix(left.ground, right.ground),
  };
}

/** Высота в этажах -> координата y на экране */
function screenY(point, floors) {
  return point.ground - floors * floorHeight * point.scale;
}

/**
 * Какое окно под курсором? Вернёт { column, row } или null.
 * x и y в пикселях от левого верхнего угла холста.
 */
export function findWindowAt(x, y) {
  let found = null;

  for (let strip = 0; strip < edges.length - 1; strip++) {
    const left = edges[strip];
    const right = edges[strip + 1];
    if (x < left.x || x >= right.x) continue;

    const point = between(left, right, (x - left.x) / (right.x - left.x));
    const floors = (point.ground - y) / (floorHeight * point.scale);
    const column = strip - extraColumns;
    const row = Math.floor(ROWS - floors + 0.75);

    const isOnHouse = column >= 0 && column < columns && row >= 0 && row < ROWS;
    // Если стена загнулась и полосы перекрылись, берём ту, что ближе
    const isCloser = !found || left.z < found.z;
    if (isOnHouse && isCloser) found = { column, row, z: left.z };
  }
  return found;
}

// ----- Небо и краны -----

function drawSky() {
  pen.fillStyle = SKY;
  pen.fillRect(0, 0, width, height);

  pen.fillStyle = MOON;
  pen.beginPath();
  pen.arc(width * 0.8, groundY - floorHeight * 13, Math.max(70, width * 0.12), 0, Math.PI * 2);
  pen.fill();

  // На телефоне краны залезали бы на текст
  if (width > 800) {
    const size = floorHeight * (width > 1200 ? 19 : 17);
    const rightEdge = width * 0.97;
    drawCrane(rightEdge - size * 0.68, size);   // 0.68 это длина стрелы с грузом
  }
  // Второй помещается только на широком экране
  if (width > 1800) {
    drawCrane(width * 0.56, floorHeight * 16);
  }
}

/** Портовый кран. size это его высота, все остальные числа это доли от неё. */
function drawCrane(x, size) {
  const point = (dx, dy) => [x + dx * size, groundY - dy * size];

  // Главные точки: от них идут все линии, поэтому концы всегда сходятся
  const cabin = point(0, 0.8);
  const mastTop = point(-0.05, 1.04);
  const boomTip = point(0.62, 1.1);
  const counterweight = point(-0.24, 0.84);
  const hook = point(0.62, 0.88);

  const thick = Math.max(4, size / 34);
  const thin = thick * 0.4;

  pen.strokeStyle = CRANES;
  pen.fillStyle = CRANES;
  pen.lineCap = 'round';
  pen.lineJoin = 'round';

  // ноги и перекладина между ними
  drawLine(thick, point(-0.14, 0), point(-0.06, 0.74), point(0.06, 0.74), point(0.14, 0));
  drawLine(thin, point(-0.09, 0.5), point(0.09, 0.5));

  // стрела, мачта и задняя балка
  drawLine(thick, cabin, boomTip);
  drawLine(thick, cabin, mastTop);
  drawLine(thick, cabin, counterweight);

  // тросы: от мачты к концу стрелы и к противовесу, потом вниз к крюку
  drawLine(thin, counterweight, mastTop, boomTip);
  drawLine(thin, boomTip, hook);

  // кабина, противовес и груз на крюке
  drawBox(cabin, size * 0.15, size * 0.1);
  drawBox(counterweight, size * 0.09, size * 0.1);
  drawBox(hook, size * 0.12, size * 0.055);
}

/** Линия через все точки по порядку */
function drawLine(lineWidth, ...points) {
  pen.lineWidth = lineWidth;
  pen.beginPath();
  points.forEach(([x, y]) => pen.lineTo(x, y));
  pen.stroke();
}

/** Прямоугольник с центром в точке */
function drawBox([x, y], boxWidth, boxHeight) {
  pen.fillRect(x - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight);
}

// ----- Дом -----

function drawHouse() {
  // Рисуем от дальних полос к ближним, чтобы ближние закрывали дальние
  const strips = edges.slice(0, -1).map((_, index) => index);
  strips.sort((a, b) => edges[b].z - edges[a].z);
  strips.forEach(drawStrip);
}

/** Одна полоса стены: от земли до крыши, шириной в одно окно */
function drawStrip(strip) {
  const left = edges[strip];
  const right = edges[strip + 1];
  const column = strip - extraColumns;

  // Чем сильнее стена повёрнута вправо, тем она светлее. Это и даёт волну.
  const slope = (right.z - left.z) / windowWidth * 2.6;
  const light = 0.5 + limit(slope, -1, 1) * 0.5;

  // стена (чуть шире, чем надо, чтобы между полосами не было щелей)
  pen.fillStyle = mixColors(WALL_DARK, WALL_LIGHT, light);
  fillPart(left, right, { from: 0, to: 1.04, bottom: 0, top: ROWS + 1 });

  // снег на крыше
  pen.fillStyle = SNOW;
  fillPart(left, right, { from: 0, to: 1.06, bottom: ROWS + 0.95, top: ROWS + 1.3 });

  // подъезд
  if ((strip + 3) % DOOR_EVERY === 0) {
    pen.fillStyle = DOOR;
    fillPart(left, right, { from: 0.1, to: 0.9, bottom: 0, top: 0.62 });
  }

  const isOnScreen = column >= 0 && column < columns;
  const glass = mixNumbers(GLASS_DARK, GLASS_LIGHT, light);

  for (let row = 0; row < ROWS; row++) {
    const window = isOnScreen ? getWindow(column, row) : { brightness: 0, color: 0 };
    const bottom = ROWS - row - 0.14;

    pen.fillStyle = mixColors(glass, LIGHT_COLORS[window.color], window.brightness);
    fillPart(left, right, { from: 0.13, to: 0.87, bottom, top: bottom + 0.74 });

    if (window.brightness < 0.5) {
      pen.fillStyle = LEDGE;
      fillPart(left, right, { from: 0.05, to: 0.95, bottom: bottom - 0.08, top: bottom - 0.01 });
    }
  }
}

/**
 * Закрашивает кусок полосы.
 * from и to: доля ширины полосы от 0 до 1. bottom и top: высота в этажах.
 */
function fillPart(left, right, { from, to, bottom, top }) {
  const a = between(left, right, from);
  const b = between(left, right, to);

  pen.beginPath();
  pen.moveTo(a.x, screenY(a, bottom));
  pen.lineTo(a.x, screenY(a, top));
  pen.lineTo(b.x, screenY(b, top));
  pen.lineTo(b.x, screenY(b, bottom));
  pen.closePath();
  pen.fill();
}

// ----- Снег -----

/** Сугробы повторяют волну дома */
function drawGround() {
  const POINTS = 24;

  pen.fillStyle = SNOW;
  pen.beginPath();
  pen.moveTo(0, height);

  for (let i = 0; i <= POINTS; i++) {
    const x = width * i / POINTS;
    const bump = Math.sin(i * 2.1) * 3;
    pen.lineTo(x, nearestEdge(x).ground - 3 + bump);
  }

  pen.lineTo(width, height);
  pen.fill();
}

function nearestEdge(x) {
  return edges.reduce((best, edge) =>
    Math.abs(edge.x - x) < Math.abs(best.x - x) ? edge : best);
}

function createSnowflakes() {
  const count = Math.min(170, Math.round(width / 7));
  return Array.from({ length: count }, () => ({
    x: Math.random(),                  // доля ширины экрана
    y: Math.random(),                  // доля высоты падения
    size: 0.8 + Math.random() * 2.2,
    sway: Math.random() * 6,           // чтобы качались вразнобой
  }));
}

function drawSnow(seconds) {
  if (noMotion) seconds = 0;
  pen.fillStyle = 'rgba(255, 255, 255, .9)';

  for (const flake of snowflakes) {
    const speed = 0.018 + flake.size * 0.011;   // крупные падают быстрее
    const wind = seconds * 0.004;
    const swing = Math.sin(seconds * 0.4 + flake.sway) * 0.012;

    // "% 1" возвращает снежинку наверх, когда она долетела до низа
    const x = ((flake.x + wind + swing) % 1) * width;
    const y = ((flake.y + seconds * speed) % 1) * (groundY + 30);

    pen.beginPath();
    pen.arc(x, y, flake.size, 0, Math.PI * 2);
    pen.fill();
  }
}

// ----- Мелочи -----

function limit(number, min, max) {
  return Math.max(min, Math.min(max, number));
}

/** Смешивает два цвета: part = 0 даст первый, part = 1 второй */
function mixNumbers(first, second, part) {
  return first.map((value, i) => value + (second[i] - value) * part);
}

function mixColors(first, second, part) {
  const [red, green, blue] = mixNumbers(first, second, part).map(Math.round);
  return `rgb(${red}, ${green}, ${blue})`;
}
