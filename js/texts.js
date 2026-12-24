// Тексты, которые подставляет JavaScript.
//
//   polishPage       перевод страницы (русский оригинал лежит в index.html)
//   phrases.ru / pl  фразы, которых в index.html нет: сообщения и терминал

export const polishPage = {
  navProjects: 'Projekty',
  navStudy: 'Studia',
  navContact: 'Kontakt',
  name: 'Vlad',
  intro: 'Studiuję informatykę w PJATK w Gdańsku, chcę iść w DevSecOps. Z kumplami robimy grę, zrobiłem też apkę dla siebie i dziewczyny, a w domu stoi mój serwer.',
  nameLabel: 'Wpisz imię, blok je pokaże',
  lightUp: 'Zapal',
  snake: 'Wąż',
  newYear: 'Do Nowego Roku',
  turnOff: 'Zgaś wszystko',
  copyLink: 'Skopiuj link z imieniem',
  projectsTitle: 'Nad czym siedzę',
  gameTitle: '„Druga zmiana”',
  gameAbout: 'Horror na kilka osób, w stylu Lethal Company i R.E.P.O., tylko że to wy jesteście zombie. Wysyłają was do strefy po łupy. Jak się boicie, postaci rośnie puls, a jeden z potworów idzie za jego dźwiękiem. Robimy to we trzech, ja jestem tech leadem: mam na głowie serwer i sprawdzam kod chłopaków.',
  gameStatus: 'Projekt i architektura rozpisane, teraz uczymy się narzędzi',
  appAbout: 'Mini apka w Telegramie, którą zrobiłem dla siebie i swojej dziewczyny. To moja pierwsza użytkowniczka i główna krytyczka. Jest tam wspólna lista zakupów, miejsca, filmy, wyjazdy i kalendarz. Jak nie możemy się zdecydować, dokąd iść albo co obejrzeć, klikamy losowanie.',
  appStatus: 'Działa, używamy',
  serverTitle: 'Domowy serwer',
  serverAbout: 'Mały komputer z Debianem, stoi w domu. Chodzi na nim n8n, monitoring i Minecraft dla znajomych. Budzi też mój główny komputer, kiedy nie ma mnie w domu. Portów na routerze nie otwierałem.',
  agentsTitle: 'Agenci AI',
  agentsAbout: 'Grzebię w n8n: model sam decyduje, którego narzędzia użyć. Napisałem też własny serwer MCP, przez który Claude czyta mój plik CSV. Wszystko chodzi w domu, na tym samym serwerze.',
  agentsStatus: 'Zaczęło się od labów na uczelni',
  studyTitle: 'Z uczelni',
  konfetka: 'Baza dla firmy, która robi imprezy. MariaDB, w środku funkcje, procedury, triggery i widoki.',
  wiatraki: 'Wiatraki w Javie. Leży na GitLabie.',
  travels: 'Blog o podróżach w PHP. Wrzuciłem na serwer uczelni.',
  learningTitle: 'Teraz się uczę',
  learning: 'AWS, bezpieczeństwo w chmurze i CI/CD. I asembler w DOSBoxie, tak, w 2026.',
  hobbyTitle: 'A poza tym',
  hobby: 'Gram na elektryku (Yamaha Pacifica) i w kooperacje z ukochaną i znajomymi. Czasem coś piszę.',
  contactTitle: 'Gdzie mnie znaleźć',
  footer: 'Blok na górze to falowiec, takie stoją w Gdańsku na Przymorzu. Narysowany na canvasie, bez bibliotek.',
};

export const phrases = {
  ru: {
    pageTitle: 'Влад',
    otherLanguage: 'Polski',

    // Что дом показывает сам, пока его не трогают
    houseMessages: ['ВЛАД', 'С НОВЫМ ГОДОМ!'],
    // Если нажать "Зажечь" с пустым полем
    emptyName: 'ПРИВЕТ',
    // Сокращения для отсчёта: 8Д 21Ч
    dayLetter: 'д',
    hourLetter: 'ч',

    paintHint: 'Окна можно включать и руками, просто води по ним пальцем или мышкой.',
    greeting: (name) => `Привет, ${name}! Дом светится для тебя.`,
    happyNewYear: (year) => `С Новым ${year} годом!`,
    linkCopied: (link) => `Ссылка скопирована: ${link}`,
    linkManual: (link) => `Скопируй ссылку сам: ${link}`,

    snakeHelp: 'Стрелки или WASD. С телефона просто свайпай по дому.',
    snakeScore: (score) => `Счёт: ${score}`,
    snakeOver: (score, best) => `Съедено окон: ${score}. Рекорд: ${best}. Ещё раз? Жми «Змейка».`,
    scoreWord: 'СЧЁТ',

    serverDefault: 'Работает с ноября',
    serverOnline: (s) => `Онлайн: процессор ${s.cpu}%, память ${s.memory}%, без перезагрузки ${s.uptimeDays} дн.`,
    serverOffline: 'Похоже, сейчас выключен',

    terminal: {
      welcome: 'О, нашёл терминал. Напиши help.',
      unknown: (command) => `${command}: нет такой команды. Попробуй help.`,
      noFile: (file) => `${file || '?'}: нет такого файла. Глянь ls.`,
      sayWhat: 'А что написать? Например: say Марк',
      sudo: 'guest не в списке sudoers. Владу уже настучали.',
      destroy: 'Ну всё, свет вырубил. Доволен?',
      about: {
        help: 'список команд',
        whoami: 'кто я такой',
        ls: 'что тут лежит',
        cat: 'прочитать файл, например: cat server.txt',
        server: 'как там домашний сервер',
        say: 'написать на доме, например: say Марк',
        snake: 'змейка',
        salut: 'салют',
        lang: 'сменить язык',
        clear: 'очистить экран',
        exit: 'закрыть терминал',
      },
    },
  },

  pl: {
    pageTitle: 'Vlad',
    otherLanguage: 'Русский',

    houseMessages: ['VLAD', 'SZCZĘŚLIWEGO NOWEGO ROKU!'],
    emptyName: 'CZEŚĆ',
    dayLetter: 'd',
    hourLetter: 'h',

    paintHint: 'Okna można też zapalać ręcznie, po prostu przejedź po nich palcem albo myszką.',
    greeting: (name) => `Cześć, ${name}! Blok świeci dla ciebie.`,
    happyNewYear: (year) => `Szczęśliwego Nowego Roku ${year}!`,
    linkCopied: (link) => `Link skopiowany: ${link}`,
    linkManual: (link) => `Skopiuj link ręcznie: ${link}`,

    snakeHelp: 'Strzałki albo WASD. Na telefonie po prostu przesuwaj palcem po bloku.',
    snakeScore: (score) => `Wynik: ${score}`,
    snakeOver: (score, best) => `Zjedzone okna: ${score}. Rekord: ${best}. Jeszcze raz? Kliknij „Wąż”.`,
    scoreWord: 'WYNIK',

    serverDefault: 'Działa od listopada',
    serverOnline: (s) => `Online: procesor ${s.cpu}%, pamięć ${s.memory}%, bez restartu ${s.uptimeDays} dni`,
    serverOffline: 'Chyba jest teraz wyłączony',

    terminal: {
      welcome: 'O, terminal znaleziony. Wpisz help.',
      unknown: (command) => `${command}: nie ma takiej komendy. Spróbuj help.`,
      noFile: (file) => `${file || '?'}: nie ma takiego pliku. Zobacz ls.`,
      sayWhat: 'Ale co napisać? Na przykład: say Marek',
      sudo: 'guest nie jest w sudoers. Vlad już o tym wie.',
      destroy: 'No i zgasło światło. Zadowolony?',
      about: {
        help: 'lista komend',
        whoami: 'kim jestem',
        ls: 'co tu leży',
        cat: 'przeczytaj plik, na przykład: cat server.txt',
        server: 'co słychać na serwerze',
        say: 'napisz coś na bloku, na przykład: say Marek',
        snake: 'wąż',
        salut: 'fajerwerki',
        lang: 'zmień język',
        clear: 'wyczyść ekran',
        exit: 'zamknij terminal',
      },
    },
  },
};
