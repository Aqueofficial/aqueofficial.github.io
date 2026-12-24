// Цвет полоски с часами и других панелей браузера на телефоне.
//
// Айфон красит их в фон страницы (body), а он один на весь экран.
// Поэтому при прокрутке подгоняем фон под то, что сейчас у верхнего края:
// полоска с часами видна всегда, и там чужой цвет заметнее всего.
//
// Цвет каждой части страницы указан в index.html, в data-edge-color.

const parts = [...document.querySelectorAll('[data-edge-color]')];
const themeColor = document.querySelector('meta[name="theme-color"]');
const rootStyle = getComputedStyle(document.documentElement);

let isWaiting = false;

/** Цвет той части страницы, которая сейчас у верхнего края экрана */
function topColor() {
  // Части идут сверху вниз, нужна последняя, которая уже дошла до верха
  const part = parts.findLast((element) => element.getBoundingClientRect().top <= 1);
  const variable = (part ?? parts[0]).dataset.edgeColor;   // например --sky
  return rootStyle.getPropertyValue(variable).trim();
}

function updateColor() {
  isWaiting = false;
  const color = topColor();
  document.body.style.backgroundColor = color;   // айфон
  themeColor.content = color;                    // андроид
}

function requestUpdate() {
  // Прокрутка срабатывает очень часто, поэтому считаем не чаще раза за кадр
  if (isWaiting) return;
  isWaiting = true;
  requestAnimationFrame(updateColor);
}

export function startPageColor() {
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateColor();
}
