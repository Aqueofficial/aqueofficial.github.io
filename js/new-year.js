// Следит за Новым годом: ровно в полночь зовёт праздник.
// Время берётся с устройства посетителя, у каждого своя полночь.

const CHECK_EVERY = 200;   // как часто смотреть на часы, мс

/**
 * onMidnight  вызовется, если страница открыта в момент наступления года
 * onFirstDay  вызовется, если страницу открыли 1 января
 */
export function watchNewYear({ onMidnight, onFirstDay }) {
  const openedAt = new Date();
  let year = openedAt.getFullYear();

  const isFirstOfJanuary = openedAt.getMonth() === 0 && openedAt.getDate() === 1;
  if (isFirstOfJanuary) onFirstDay();

  setInterval(() => {
    const yearNow = new Date().getFullYear();
    if (yearNow > year) onMidnight();
    year = yearNow;
  }, CHECK_EVERY);
}

/** Какой год празднуем: зимой до полуночи это следующий, после неё текущий */
export function celebratedYear() {
  const now = new Date();
  const isSecondHalf = now.getMonth() >= 6;
  return isSecondHalf ? now.getFullYear() + 1 : now.getFullYear();
}
