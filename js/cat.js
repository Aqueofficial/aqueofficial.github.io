// Кот на сервере. Спит, пока сервер скучает, и просыпается от нагрузки.
// Ещё его можно разбудить кликом.

const AWAKE_AFTER_CLICK = 4000;   // сколько не спит после клика, в миллисекундах

const picture = document.getElementById('server-picture');
const cat = document.getElementById('cat');

let serverIsBusy = false;
let timer;

function updateCat(isAwake) {
  picture.classList.toggle('awake', isAwake);
}

/** Сервер под нагрузкой? Тогда коту не до сна. */
export function setServerBusy(isBusy) {
  serverIsBusy = isBusy;
  updateCat(isBusy);
}

/** Выключенный сервер не мигает лампочками */
export function setServerOffline(isOffline) {
  picture.classList.toggle('offline', isOffline);
}

export function startCat() {
  cat.addEventListener('click', () => {
    updateCat(true);
    clearTimeout(timer);
    timer = setTimeout(() => updateCat(serverIsBusy), AWAKE_AFTER_CLICK);
  });
}
