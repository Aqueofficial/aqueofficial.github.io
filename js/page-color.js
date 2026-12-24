// Цвет панелей браузера.
//
// Телефон красит полоску вверху экрана в фон страницы (body).
// Если фон всегда розовый, над фиолетовым разделом видна розовая полоска.
// Поэтому при прокрутке красим body в цвет раздела, который сейчас наверху.

const sections = document.querySelectorAll('.hero, .projects, .study, footer');
const themeColor = document.querySelector('meta[name="theme-color"]');

let currentColor = '';
let isWaiting = false;

function updateColor() {
  isWaiting = false;

  const topSection = [...sections].findLast((section) => section.getBoundingClientRect().top <= 1);
  const color = getComputedStyle(topSection ?? sections[0]).backgroundColor;
  if (color === currentColor) return;

  currentColor = color;
  document.body.style.backgroundColor = color;   // айфон
  themeColor.content = color;                    // андроид
}

export function startPageColor() {
  // Прокрутка срабатывает очень часто, поэтому считаем не чаще раза за кадр
  window.addEventListener('scroll', () => {
    if (isWaiting) return;
    isWaiting = true;
    requestAnimationFrame(updateColor);
  }, { passive: true });

  updateColor();
}
