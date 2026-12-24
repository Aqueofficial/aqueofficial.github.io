// Цвет панелей браузера на телефоне.
//
// Айфон красит полоски вверху и внизу экрана сам:
//   верхнюю в цвет фона страницы (body),
//   нижнюю в цвет элемента, закреплённого у нижнего края (#bottom-edge).
// Поэтому при прокрутке смотрим, какая часть страницы сейчас у каждого
// края, и красим их в её цвет. Иначе полоски выбиваются.
//
// Цвет части указан в index.html, в атрибуте data-edge-color.

const parts = [...document.querySelectorAll('[data-edge-color]')];
const bottomEdge = document.getElementById('bottom-edge');
const themeColor = document.querySelector('meta[name="theme-color"]');
const rootStyle = getComputedStyle(document.documentElement);

let isWaiting = false;

/** Цвет той части страницы, которая находится на высоте y от верха экрана */
function colorAt(y) {
  // Части идут сверху вниз, нужна последняя, которая началась выше y
  const part = parts.findLast((element) => element.getBoundingClientRect().top <= y);
  const variable = (part ?? parts[0]).dataset.edgeColor;   // например --sky
  return rootStyle.getPropertyValue(variable).trim();
}

function updateColors() {
  isWaiting = false;

  const topColor = colorAt(1);
  document.body.style.backgroundColor = topColor;
  themeColor.content = topColor;   // это для андроида

  bottomEdge.style.backgroundColor = colorAt(window.innerHeight - 1);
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
