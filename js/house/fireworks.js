// Салют над домом.
//
// Каждый залп считается по времени, а не по кадрам: знаем, когда он
// вылетел, и по формуле находим, где сейчас каждая искра.
// Поэтому на любом компьютере салют летит с одной скоростью.

const COLORS = ['#ffd86b', '#6fe0e6', '#fff4ee'];

const RISE_TIME = 0.9;         // сколько секунд ракета летит вверх
const SPARK_TIME = 1.8;        // сколько секунд горят искры
const SPARK_COUNT = 90;        // искр в одном залпе
const GRAVITY = 0.32;          // насколько искры падают вниз
const TAIL = 0.14;             // длина хвоста у искры, в секундах
const PAUSE_BETWEEN = [160, 480];   // пауза между залпами, мс: от и до
const NORMAL_WIDTH = 1400;     // на экране шире этого залпы идут чаще

const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let shells = [];          // залпы, которые сейчас в небе
let launchUntil = 0;      // до какого времени запускать новые
let nextLaunchAt = 0;

/** Запустить салют на столько секунд */
export function launchFireworks(seconds) {
  if (noMotion) return;   // человек попросил систему не мельтешить
  launchUntil = performance.now() + seconds * 1000;
  nextLaunchAt = 0;
}

/**
 * Рисует салют. Вызывается на каждом кадре из draw.js.
 * width и roofY: ширина сцены и высота, на которой примерно начинается крыша.
 */
export function drawFireworks(pen, time, width, roofY) {
  if (time < launchUntil && time > nextLaunchAt) {
    shells.push(createShell(time, width, roofY));
    const crowd = Math.max(1, width / NORMAL_WIDTH);
    nextLaunchAt = time + randomBetween(...PAUSE_BETWEEN) / crowd;
  }
  if (!shells.length) return;

  pen.save();
  pen.lineCap = 'round';
  for (const shell of shells) {
    const age = (time - shell.launchedAt) / 1000;
    if (age < RISE_TIME) drawRocket(pen, shell, age / RISE_TIME);
    else drawSparks(pen, shell, age - RISE_TIME);
  }
  pen.restore();

  const lifetime = (RISE_TIME + SPARK_TIME) * 1000;
  shells = shells.filter((shell) => time - shell.launchedAt < lifetime);
}

function createShell(time, width, roofY) {
  // Залп не больше неба над домом и не шире трети экрана
  const radius = Math.min(roofY * 0.62, width * 0.32) * randomBetween(0.6, 1.1);

  return {
    launchedAt: time,
    x: randomBetween(0.06, 0.94) * width,
    startY: roofY + 60,                        // вылетает из-за дома
    burstY: roofY * randomBetween(0.15, 0.7),
    radius,
    lineWidth: Math.max(2.5, radius / 42),
    color: randomItem(COLORS),
    sparks: Array.from({ length: SPARK_COUNT }, (_, i) => ({
      angle: (i / SPARK_COUNT) * Math.PI * 2,
      speed: randomBetween(0.2, 1),            // без разброса вышло бы ровное кольцо
    })),
  };
}

/** progress: 0 это старт, 1 это взрыв */
function drawRocket(pen, shell, progress) {
  // Сначала летит быстро, у самого верха тормозит
  const heightAt = (part) => shell.startY + (shell.burstY - shell.startY) * (1 - (1 - part) ** 2);

  pen.globalAlpha = 1;
  pen.strokeStyle = shell.color;
  pen.lineWidth = shell.lineWidth;
  pen.beginPath();
  pen.moveTo(shell.x, heightAt(Math.max(0, progress - 0.12)));
  pen.lineTo(shell.x, heightAt(progress));
  pen.stroke();
}

function drawSparks(pen, shell, age) {
  pen.globalAlpha = Math.max(0, 1 - (age / SPARK_TIME) ** 2);   // под конец гаснут
  pen.strokeStyle = shell.color;
  pen.lineWidth = shell.lineWidth;
  pen.beginPath();
  for (const spark of shell.sparks) {
    pen.moveTo(...sparkPosition(shell, spark, Math.max(0, age - TAIL)));
    pen.lineTo(...sparkPosition(shell, spark, age));
  }
  pen.stroke();
}

function sparkPosition(shell, spark, age) {
  // Воздух тормозит искру: сначала разлетается резко, потом почти висит
  const distance = shell.radius * spark.speed * (1 - Math.exp(-3.2 * age));
  const fall = shell.radius * GRAVITY * age ** 2;
  return [
    shell.x + Math.cos(spark.angle) * distance,
    shell.burstY + Math.sin(spark.angle) * distance + fall,
  ];
}

function randomBetween(from, to) {
  return from + Math.random() * (to - from);
}

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}
