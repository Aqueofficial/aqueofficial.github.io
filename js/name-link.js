// Ссылки с именем: сайт.github.io/#mark, и дом сразу пишет MARK.
//
// Имя лежит в адресе после решётки. Такая часть адреса не уходит
// на сервер, её видит только браузер, поэтому бэкенд тут не нужен.

import { config } from './config.js';

const MAX_LENGTH = 40;

/** Достаёт имя из адреса. Если имени нет, вернёт пустую строку. */
export function nameFromLink() {
  let name = location.hash.slice(1);

  try {
    name = decodeURIComponent(name);   // %D0%9C%D0%B0... превращаем в "Ма..."
  } catch {
    return '';                         // в адресе мусор
  }

  // #projects, #study и #contact это ссылки меню, а не имена
  const isPageSection = document.getElementById(name) !== null;
  if (isPageSection) return '';

  return name.replaceAll('-', ' ').trim().slice(0, MAX_LENGTH);
}

/** Собирает ссылку с именем. Пробелы станут дефисами. */
export function linkWithName(name) {
  // Внутри чужой страницы (например, превью в Claude) свой адрес не узнать,
  // тогда берём его из настроек.
  const isEmbedded = window.self !== window.top;
  const address = isEmbedded ? config.siteUrl : location.href.split('#')[0];

  const shortName = name.trim().replace(/\s+/g, '-');
  return address + '#' + encodeURIComponent(shortName);
}
