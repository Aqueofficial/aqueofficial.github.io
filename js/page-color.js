// Цвет фона за панелями браузера на телефоне.
//
// Там, где страница не достаёт до края экрана, айфон показывает фон
// страницы (body). Если этот цвет не совпадает с разделом рядом,
// видна чужая полоска. Поэтому при прокрутке меняем фон:
//   листают вниз:  панели прячутся, просвет вверху, берём цвет верхнего края;
//   листают вверх: панели выезжают, просвет внизу, берём цвет нижнего края.
//
// Цвет каждой части страницы указан в index.html, в data-edge-color.

const parts = [...document.querySelectorAll('[data-edge-color]')];
const themeColor = document.querySelector('meta[name="theme-color"]');
const rootStyle = getComputedStyle(document.documentElement);

const SMALL_MOVE = 3;   // дрожание пальца за прокрутку не считаем, px

let lastScroll = window.scrollY;
let isScrollingDown = false;
let isWaiting = false;

/** Цвет той части страницы, которая находится на высоте y от верха экрана */
function colorAt(y) {
  // Части идут сверху вниз, нужна последняя, которая началась выше y
  const part = parts.findLast((element) => element.getBoundingClientRect().top <= y);
  const variable = (part ?? parts[0]).dataset.edgeColor;   // например --sky
  return rootStyle.getPropertyValue(variable).trim();
}

function updateDirection() {
  const moved = window.scrollY - lastScroll;
  if (Math.abs(moved) < SMALL_MOVE) return;
  isScrollingDown = moved > 0;
  lastScroll = window.scrollY;
}

function isPageEnd() {
  const bottom = window.scrollY + window.innerHeight;
  return bottom >= document.documentElement.scrollHeight - 1;
}

function updateColors() {
  isWaiting = false;
  updateDirection();

  const topColor = colorAt(1);
  const bottomColor = colorAt(window.innerHeight - 1);

  // В самом конце страницы вниз тянуть уже некуда, и просвет виден под подвалом
  const isGapOnTop = isScrollingDown && !isPageEnd();
  document.body.style.backgroundColor = isGapOnTop ? topColor : bottomColor;
  themeColor.content = topColor;   // это для андроида, у него панель только сверху
}

function requestUpdate() {
  // Прокрутка срабатывает очень часто, поэтому считаем не чаще раза за кадр
  if (isWaiting) return;
  isWaiting = true;
  requestAnimationFrame(updateColors);
}

export function startPageColor() {
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateColors();
}
