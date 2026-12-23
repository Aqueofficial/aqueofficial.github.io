// Живой статус домашнего сервера.
//
// Сайт к серверу НЕ подключается. Сервер сам раз в 5 минут кладёт
// маленький файл status.json в GitHub Gist, а сайт его читает.
// Поэтому порты открывать не нужно и адреса сервера никто не видит.
//
// Файл выглядит так:
// { "updated": "2026-12-23T01:20:00Z", "cpu": 12, "memory": 41, "uptimeDays": 20 }

import { config } from './config.js';
import { phrase, onLanguageChange } from './language.js';
import { setServerBusy, setServerOffline } from './cat.js';

const MINUTE = 60 * 1000;
const line = document.getElementById('server-status');

// 'unknown' (не настроено или не загрузилось), 'online' или 'offline'
let state = 'unknown';
let numbers = null;

/** Статус одной строкой. Её же показывает команда server в терминале. */
export function serverStatusText() {
  if (state === 'online') return phrase().serverOnline(numbers);
  if (state === 'offline') return phrase().serverOffline;
  return phrase().serverDefault;
}

async function loadStatus() {
  try {
    const response = await fetch(config.statusUrl, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Статус не загрузился: ${response.status}`);
    const data = await response.json();

    numbers = {
      cpu: Math.round(Number(data.cpu)),
      memory: Math.round(Number(data.memory)),
      uptimeDays: Math.floor(Number(data.uptimeDays)),
    };

    const ageInMinutes = (Date.now() - Date.parse(data.updated)) / MINUTE;
    state = ageInMinutes < config.statusTooOldMinutes ? 'online' : 'offline';
  } catch (error) {
    // Не смогли прочитать файл. Это не значит, что сервер выключен.
    console.warn(error);
    state = 'unknown';
  }

  showStatus();
}

function showStatus() {
  line.textContent = serverStatusText();
  setServerOffline(state === 'offline');
  setServerBusy(state === 'online' && numbers.cpu >= config.catWakesAtCpu);
}

export function startServerStatus() {
  onLanguageChange(showStatus);

  if (!config.statusUrl) return;   // статус ещё не настроен
  loadStatus();
  setInterval(loadStatus, config.statusEveryMinutes * MINUTE);
}
