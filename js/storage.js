// Маленькая память в браузере: язык и рекорд в змейке.
// Браузер может запретить запись (например, в приватном режиме),
// поэтому ошибки просто пропускаем: сайт обойдётся и без памяти.

export function remember(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // не вышло, ну и ладно
  }
}

export function recall(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
