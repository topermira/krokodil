# Крокодил: Москва

Одностраничная игра «Крокодил» про Москву для двух команд: один игрок объясняет слово своей команде словами, остальные угадывают. Телефон один на две команды, его передают по очереди.
Игра бесплатная, без регистрации и без сервера, а после первой загрузки работает без интернета.

- 64 лёгких слова в трёх категориях: достопримечательности, московские реалии, люди и события.
- У каждого слова на фоне карточки есть слегка размытое фото: снимки взяты с Wikimedia Commons по свободным лицензиям.
- После каждого угаданного слова показывается карточка «А вы знали?» с фактом. Пока она открыта, таймер стоит.
- Партия сохраняется в телефоне: если случайно обновить страницу, игра продолжится с того же места.
- Оформление сделано в духе стиля ОЦ «Сириус» (цвета, прямые углы, крупные заголовки капсом), но без логотипа и фирменных знаков. В подвале есть пометка, что сайт неофициальный.

## Что в папке

| Файл | Зачем |
|---|---|
| `index.html` | страница игры |
| `style.css` | оформление, все цвета вынесены в переменные в начале файла |
| `app.js` | логика игры |
| `words.js` | **слова и факты**, их можно править без знания программирования |
| `sw.js` | офлайн-режим: сохраняет сайт в телефоне после первого открытия |
| `manifest.webmanifest`, `favicon.svg` | название и значок, если сайт добавят на главный экран |
| `fonts/` | шрифт Onest (woff2) и его лицензия `OFL.txt`; шрифт лежит в проекте, внешние сервисы не нужны |
| `photos/` | 64 фото для фона карточек (WebP, 216×240 px, по 2–6 КБ) |
| `.nojekyll` | пустой служебный файл для GitHub Pages (необязателен) |
| `make_qr.py` | скрипт для QR-кода (на хостинг загружать не нужно) |
| `screenshots/` | скриншоты экранов (на хостинг загружать не нужно) |

Вес сайта вместе со шрифтами и фото — около 400 КБ: фото 230 КБ, шрифты 50 КБ, остальное — код и слова.

## Как поменять или добавить слова

Откройте `words.js` в любом текстовом редакторе (Блокнот, VS Code). Каждое слово записано отдельным блоком:

```js
{ word: "Красная площадь", category: "Достопримечательности",
  fact: "Короткий факт в 1–2 предложения.",
  source: "https://ru.wikipedia.org/wiki/Красная_площадь" },
```

Скопируйте любой блок, вставьте его в список и поменяйте текст. Следите, чтобы у каждого блока в конце стояла запятая.
Поле `source` необязательное, в игре оно не показывается. Если игра перестала открываться, скорее всего, пропущена кавычка или запятая.

Сайт уже выложен, а слова поменялись? Откройте `sw.js` и увеличьте номер версии в строке `var CACHE = 'krokodil-moskva-v2';` (например, на `v3`). Тогда телефоны быстрее получат новые слова.

### Фото к слову

Фото необязательно: если его нет, карточка будет белой, как раньше. Чтобы добавить фото к своему слову:

1. Возьмите снимок, который можно использовать (свой или со свободной лицензией, например с [Wikimedia Commons](https://commons.wikimedia.org)).
2. Уменьшите его примерно до 220×240 px (подойдёт любой редактор) и сохраните в папку `photos/` в формате JPG или WebP. Лучше, чтобы файл весил не больше 10 КБ: фон всё равно размыт.
3. Допишите в блок слова три поля:
   ```js
   photo: "photos/my-photo.webp", photoCredit: "Автор, лицензия",
   photoSource: "https://ссылка-на-страницу-фото" },
   ```
   `photoCredit` показывается в карточке «А вы знали?» и в списке «Авторы фотографий». Для фото со свободной лицензией указывать автора обязательно.

## Как опубликовать сайт на GitHub Pages (бесплатно)

1. Зарегистрируйтесь на [github.com](https://github.com) (кнопка **Sign up**) и подтвердите почту.
2. Справа вверху нажмите **+** → **New repository**.
   - **Repository name**: например, `krokodil`. Это имя войдёт в ссылку.
   - Выберите **Public**: на бесплатном тарифе Pages работает только с публичными репозиториями.
   - Нажмите **Create repository**.
3. На странице нового репозитория нажмите ссылку **uploading an existing file** (или **Add file** → **Upload files**).
4. Перетащите в окно браузера **содержимое папки**: `index.html`, `style.css`, `app.js`, `words.js`, `sw.js`, `manifest.webmanifest`, `favicon.svg`, `.nojekyll` и **папки `fonts` и `photos` целиком**.
   Файлы должны лечь в корень репозитория, а не во вложенную папку. Внизу нажмите **Commit changes**.
5. Откройте вкладку **Settings** → слева **Pages**.
   В разделе **Build and deployment** выберите **Source: Deploy from a branch**, затем **Branch: main** и папку **/ (root)**. Нажмите **Save**.
6. Подождите 1–3 минуты и обновите страницу. Вверху появится ссылка вида
   `https://ВАШ-ЛОГИН.github.io/krokodil/` — это адрес игры.
7. Откройте ссылку на компьютере и на телефоне и проверьте, что игра запускается.

Чтобы потом поменять слова, откройте в репозитории `words.js`, нажмите на значок карандаша (**Edit**), внесите правки и нажмите **Commit changes**. Сайт обновится через минуту-две.

Чтобы залить новую версию нескольких файлов, нажмите **Add file → Upload files** и перетащите их снова. Файлы с теми же именами заменятся, папки тоже можно перетаскивать. На телефонах, где сайт уже открывали, новая версия появится со второго открытия страницы.

### Вариант: Cloudflare Pages

1. Зарегистрируйтесь на [dash.cloudflare.com](https://dash.cloudflare.com).
2. Откройте **Workers & Pages** → **Create** → вкладка **Pages** → **Upload assets** (прямая загрузка без GitHub).
3. Придумайте имя проекта, перетащите папку с файлами сайта и нажмите **Deploy site**.
4. Ссылка будет вида `https://ИМЯ-ПРОЕКТА.pages.dev`.

Названия пунктов меню у Cloudflare иногда меняются. Ищите «Pages» и «Upload assets / Direct Upload».

## QR-код

Скрипт `make_qr.py` делает QR-код со ссылкой на игру в двух форматах: PNG (около 1100×1100 px) и SVG (вектор, печатается любого размера). Уровень коррекции ошибок — **H**: код читается, даже если до 30% его повреждено или закрыто.

1. Установите Python 3 с [python.org](https://www.python.org/downloads/). В установщике Windows отметьте **Add Python to PATH**.
2. Откройте терминал в папке проекта и установите библиотеку:
   ```
   pip install "qrcode[pil]"
   ```
3. Запустите скрипт, указав **вашу** ссылку:
   ```
   python make_qr.py https://ВАШ-ЛОГИН.github.io/krokodil/
   ```
   Рядом появятся `qr.png` и `qr.svg`. Другое имя файлов: `--out qr-krokodil`. Крупнее PNG: `--box 40`.
4. Распечатайте код размером не меньше 4×4 см и обязательно проверьте его камерой телефона.

## Перед мероприятием — чек-лист

- [ ] **Проверьте, что сайт открывается с телефона по мобильному интернету на месте проведения мероприятия.** У части российских пользователей некоторые зарубежные хостинги (в том числе GitHub Pages и Cloudflare) работают нестабильно. Проверьте с разных операторов (МТС, Билайн, МегаФон, Tele2), если есть возможность. Если сайт не открывается, выложите те же файлы на другой статический хостинг.
- [ ] Отсканируйте распечатанный QR-код 2–3 разными телефонами (Android и iPhone).
- [ ] Откройте игру заранее хотя бы один раз: после этого она запустится даже без связи.
- [ ] Звук: на iPhone сигналы не слышны, если включён беззвучный режим (переключатель сбоку). Звук можно выключить кнопкой с динамиком вверху справа.
- [ ] Вибросигнал в конце раунда работает на Android; iPhone не даёт сайтам вибрировать, там будет только звук.

## Правила (они есть и на сайте, в разделе «Как играть»)

1. Две команды, один телефон. Перед ходом на экране написано, чья очередь. Слово появляется только после нажатия «Я готов».
2. Один игрок объясняет слово своей команде словами. Нельзя называть само слово и однокоренные к нему (в выражении — ни одно из его слов), переводить на другие языки и называть буквы.
3. «Угадали» даёт +1 очко и открывает факт о слове (время на него не тратится). «Пропустить» сразу даёт следующее слово, без штрафа.
4. Когда время выходит, звучит сигнал, а на экране появляется итог хода. Если команда ошиблась кнопкой, можно нажать на слово и исправить результат. Потом телефон передают соперникам.
5. После всех кругов побеждает команда с большим счётом. Слова не повторяются, пока не закончатся все 64 (в том числе между партиями).

Настройки: названия команд, длина раунда от 30 до 180 секунд (шаг 15, по умолчанию 60), количество кругов от 1 до 10 (по умолчанию 3).
Во время хода есть кнопка паузы: она скрывает слово и останавливает таймер. Если свернуть браузер посреди хода, пауза включится сама.

## Технические детали

- Чистые HTML, CSS и JS без сборки и фреймворков. Залить можно на любой статический хостинг.
- Сначала мобильная версия: проверено на ширине 360, 390 и 430 px. Кнопки не меньше 56 px, нигде ничего не зависит от наведения мыши.
- Экран не гаснет во время игры (Wake Lock API, если браузер его поддерживает). В альбомной ориентации появляется просьба повернуть телефон.
- Состояние хранится в `localStorage` (обёрнуто в try/catch: в приватном режиме игра просто не сохраняется).
- Звуки создаются через Web Audio API, внешних звуковых файлов нет.
- Доступность: `lang="ru"`, у всех кнопок понятные `aria-label`, видимый фокус, уважение к настройке «уменьшить движение».

Контраст текста (по WCAG, нужно не меньше 4,5:1, для крупного текста — 3:1).
На карточке с фото слово и подсказка белые поверх затемнения цвета #422C50. Контраст замерен по пикселям для всех 64 фото по самым светлым 5% фона: у слова не ниже 3,6:1 (это крупный текст), у подсказки не ниже 4,6:1.

| Сочетание | Контраст |
|---|---|
| белый на #90A0C4 | 2,62:1 — **не проходит**, поэтому на сиреневом фоне везде используется #422C50 |
| #422C50 на #90A0C4 | 4,69:1 |
| #4D008C на #90A0C4 (крупный заголовок) | 4,73:1 |
| белый на #4D008C | 12,39:1 |
| белый на #422C50 | 12,30:1 |
| #422C50 на белом | 12,30:1 |
| #5F5F5F на белом / на #F1F0EF | 6,39:1 / 5,61:1 |

Шрифт — [Onest](https://github.com/googlefonts/onest), лицензия SIL Open Font License 1.1 (файл `fonts/OFL.txt`). В проекте только кириллица и латиница, веса 400–700 (вариативный шрифт).

## Как проверялось

Игру целиком прошёл автотест в браузере Microsoft Edge (Playwright) на размерах экрана 360×640, 390×844 и 430×932: 73 из 73 проверок пройдены. Проверено:
старт и настройки (границы 30/180 секунд), экран «Ход команды» (слово скрыто), раунд, «Угадали» (+1 и карточка с фактом, таймер на паузе), «Дальше», «Пропустить» (без штрафа), ручная пауза, перезагрузка страницы посреди хода (счёт, слово и время сохраняются, слово скрыто до «Продолжить»), конец таймера, исправление ошибки в итоге хода, смена команды, финал (победа и ничья), «Играть снова», 64 слова без повторов, каждое слово помещается на экране 360×640, нет горизонтальной прокрутки, работа без интернета после первой загрузки (включая все 64 фото), фото на фоне слова и его скрытие на паузе, подпись автора фото, контраст текста на каждом фото, отсутствие ошибок в консоли.
QR-код проверен распознаванием (OpenCV) в PNG, в уменьшенном PNG и в отрисованном SVG.

## Авторы фотографий

Все фото взяты с [Wikimedia Commons](https://commons.wikimedia.org) по свободным лицензиям (CC BY, CC BY-SA, Free Art License, CC0 или общественное достояние). Для игры они уменьшены до 216×240 px и слегка размыты; изменённые версии распространяются на условиях исходных лицензий. Тот же список есть на сайте в разделе «Авторы фотографий».

- Красная площадь — mos.ru, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Kremlin_and_Red_Square.1.jpg))
- Кремль — Ivan Smelov, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D1%80%D0%B5%D0%BC%D0%BB%D1%8C_%D0%BD%D0%B0_%D0%B7%D0%B0%D0%BA%D0%B0%D1%82%D0%B5.jpg))
- Спасская башня — Marcin Konsek, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Baszta_Spasska_i_Plac_Czerwony.JPG))
- Кремлёвские куранты — A.Savin, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_05-2012_Kremlin_13.jpg))
- Кремлёвские звёзды — Xepec, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Kremlin_star.jpg))
- Царь-пушка — Alvesgaspar, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_July_2011-10a.jpg))
- Царь-колокол — Muns, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moskau-Grosse-Glocke_Mai_08.jpg))
- Храм Василия Блаженного — Tsy1980, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Saint_Basil's_Cathedral_in_Moscow.jpg))
- Мавзолей — Staron, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Mauzoleumlenina_(cropped).jpeg))
- ГУМ — Ludvig14, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_Gum_c13.jpg))
- Исторический музей — Diego Delso, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Museo_Estatal_de_Historia,_Mosc%C3%BA,_Rusia,_2016-10-03,_DD_49.jpg))
- Вечный огонь — АнИгМа, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Eternal_flame_at_the_Kremlin_wall_in_Moscow.jpg))
- Большой театр — DmitriyGuryanov, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow-Bolshoi-Theare-1.jpg))
- Третьяковская галерея — A.Savin, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_05-2012_TretyakovGallery.jpg))
- Пушкинский музей — Ghirlandajo, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Gmii.jpg))
- Храм Христа Спасителя — Юрий Д.К., CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Cathedral_of_Christ_the_Saviour_-_Moscow_2024-8.jpg))
- Останкинская башня — Armineaghayan, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Ostankino_Tower,_2015.JPG))
- Москва-Сити — kishjar?, CC BY 2.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_(52078730783).jpg))
- ВДНХ — Alexxx1979, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow._VDNKh_DSC_3753_2350.jpg))
- Рабочий и колхозница — автор неизвестен (открытка La Photolith, 1937), общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Exposition_Internationale_des_Arts_et_Techniques_dans_la_Vie_Moderne_(Paris-1937).jpg))
- Парк Горького — A.Savin, Free Art License ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_Gorky_Park_colonnades_viewpoint_08-2016_img1.jpg))
- Зарядье — mos.ru, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Zaryadye25.jpg))
- Воробьёвы горы — igor_f, CC BY 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D1%81%D0%BE_%D1%81%D1%82%D0%BE%D1%80%D0%BE%D0%BD%D1%8B_%D1%81%D0%BC%D0%BE%D1%82%D1%80%D0%BE%D0%B2%D0%BE%D0%B9_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D0%BA%D0%B8_%D1%83_%D0%A0%D0%90%D0%9D._-_panoramio.jpg))
- МГУ — Ivtorov, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:2016-MSU.jpg))
- Лужники — Пресс-центр Правительства Москвы, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:LuzhnikiStadium.jpg))
- Поклонная гора — mos.ru, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Victory_park_on_Poklonnaya_Hill1.jpg))
- Московский зоопарк — A.Savin, Free Art License ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_05-2017_img25_Zoo_main_entrance.jpg))
- Цирк Никулина — karel291, CC BY 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Meshchansky_District,_Moscow,_Russia_-_panoramio_(195).jpg))
- Планетарий — A.Savin, Free Art License ([страница фото](https://commons.wikimedia.org/wiki/File:Moscow_Planetarium_01-2016.jpg))
- Музей космонавтики — Vasilii Martynov, CC0 ([страница фото](https://commons.wikimedia.org/wiki/File:Monument_to_the_Conquerors_of_Space_20241022_104412_MP.jpg))
- Москва-река — Anton Zelenov, CC BY 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:View_to_Moscow_river_from_Bolshoy_Moskvoretsky_Bridge.jpg))
- Метро — A.Savin, Free Art License ([страница фото](https://commons.wikimedia.org/wiki/File:MosMetro_KomsomolskayaKL_img2_asv2018-01.jpg))
- Кольцевая линия — A.Savin, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Kievskaya_KL_2010.jpg))
- МЦК — Пресс-служба Правительства Москвы, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:ES2G-051_and_033_(2).jpg))
- МКАД — Sergey Ashmarin, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:MKAD_(Moscow).jpg))
- Садовое кольцо — A.Savin, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Gardenring-novyarbat.jpg))
- Арбат — Florstein (Telegram:WikiPhoto.Space), CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Arbat_Street_in_MSK.jpg))
- Тверская улица — mos.ru, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Tverskaya_Street2.jpg))
- Сапсан — Sergey Korovkin 84, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%AD%D0%92%D0%A12-02.JPG))
- Шереметьево — Крылов Иван, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0._%D0%B0%D1%8D%D1%80%D0%BE%D0%BF%D0%BE%D1%80%D1%82_%D0%A8%D0%B5%D1%80%D0%B5%D0%BC%D0%B5%D1%82%D1%8C%D0%B5%D0%B2%D0%BE.jpg))
- Мосфильм — stroi.mos.ru, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Mosfilm_territory,_September_2022.jpeg))
- Союзмультфильм — Leokand, CC0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%A1%D0%BE%D1%8E%D0%B7%D0%BC%D1%83%D0%BB%D1%8C%D1%82%D1%84%D0%B8%D0%BB%D1%8C%D0%BC,_%D0%BE%D1%84%D0%B8%D1%81_%D0%BD%D0%B0_%D1%83%D0%BB%D0%B8%D1%86%D0%B5_%D0%90%D0%BA%D0%B0%D0%B4%D0%B5%D0%BC%D0%B8%D0%BA%D0%B0_%D0%9A%D0%BE%D1%80%D0%BE%D0%BB%D1%91%D0%B2%D0%B0.jpg))
- Москвич — Sergey Rodovnichenko, CC BY-SA 2.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Moskvitch-400-422-woodie.jpg))
- Шоколад «Алёнка» — 01x07x2022000, CC0 ([страница фото](https://commons.wikimedia.org/wiki/File:TEPLICE_20230715_163144.jpg))
- Спартак — mos.ru, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Stadium_Spartak_in_Moscow_(cropped).jpg))
- Детский мир — A.Savin, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Lubyanka_CDM_exterior_after_renewal_2015.jpg))
- Юрий Долгорукий — Валерий Дед, CC BY 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:2004_-_panoramio_(1).jpg))
- Дмитрий Донской — автор неизвестен, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Dmitri_Donskoy.jpg))
- Иван Грозный — автор неизвестен, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Ivan_grozny_frame.jpg))
- Минин и Пожарский — Юрий Д.К., CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D0%BF%D0%B0%D0%BC%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%9C%D0%B8%D0%BD%D0%B8%D0%BD%D1%83_%D0%B8_%D0%9F%D0%BE%D0%B6%D0%B0%D1%80%D1%81%D0%BA%D0%BE%D0%BC%D1%83_%D0%B8_%D0%A5%D1%80%D0%B0%D0%BC_%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D0%B8%D1%8F_%D0%91%D0%BB%D0%B0%D0%B6%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE.jpg))
- Пётр Первый — по оригиналу Жан-Марка Наттье, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Inconnu_d'apr%C3%A8s_J.-M._Nattier,_Portrait_de_Pierre_Ier_(mus%C3%A9e_de_l%E2%80%99Ermitage).jpg))
- Ломоносов — Х.-А. Вортман, Э. Фессар, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Mikhail_Lomonosov_(1757).jpg))
- Наполеон — Франческо Вендрамини, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Great_moscow_fire.gif))
- Кутузов — Алексей Кившенко, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Kutuzov_fili.jpg))
- Пушкин — Орест Кипренский, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Kiprensky_Pushkin.jpg))
- Гагарин — Александр Моклецов, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:Yuri_Gagarin_with_awards.jpg))
- Георгий Победоносец — Vector-Images.com, Oren neu dag, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Moscow.svg))
- Олимпиада-80 — Почта СССР, художник Н. Литвинов, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:1979._XXII_%D0%9B%D0%B5%D1%82%D0%BD%D0%B8%D0%B5_%D0%9E%D0%BB%D0%B8%D0%BC%D0%BF%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B5_%D0%B8%D0%B3%D1%80%D1%8B._%D0%93%D0%B0%D0%BD%D0%B4%D0%B1%D0%BE%D0%BB.jpg))
- Олимпийский мишка — Почта СССР, художник Ю. Левиновский, общественное достояние ([страница фото](https://commons.wikimedia.org/wiki/File:1980_USSR_stamp_Olympic_mascot.jpg))
- Парад Победы — Министерство обороны России, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B0%D1%80%D0%B0%D0%B4_%D0%9F%D0%BE%D0%B1%D0%B5%D0%B4%D1%8B_%D0%BD%D0%B0_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D0%B9_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D0%B8_24_%D0%B8%D1%8E%D0%BD%D1%8F_1945_%D0%B3._(22).jpg))
- Битва за Москву — Олег Кнорринг, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:RIAN_archive_887721_Defense_of_Moscow.jpg))
- Чемпионат мира по футболу 2018 — Пресс-служба Президента России, CC BY 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:France_champion_of_the_Football_World_Cup_Russia_2018.jpg))
- День города — Danila2332, CC BY-SA 3.0 ([страница фото](https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D1%86%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D0%BE%D0%B3%D0%BE_%D1%82%D0%B5%D0%BB%D0%B5%D0%B3%D1%80%D0%B0%D1%84%D0%B0_%D0%B2_%D0%B4%D0%B5%D0%BD%D1%8C_%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D0%B0.JPG))
- Кремлёвская ёлка — Uuuiiiccc, CC BY-SA 4.0 ([страница фото](https://commons.wikimedia.org/wiki/File:New_Year_in_Kremlin_2017.jpg))

## Источники фактов

Каждый факт из `words.js` сверен со статьёй русской Википедии (декабрь 2026). Даты, числа и формулировки взяты из текста статей.
Спорные сведения в факты не попали. Например, по статье «Царь-колокол» неясно, треснул ли колокол именно от пожара 1737 года, поэтому в факте написано только про отколовшийся кусок.

**Достопримечательности**

- Красная площадь — [Красная площадь](https://ru.wikipedia.org/wiki/%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C)
- Кремль — [Московский Кремль](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%9A%D1%80%D0%B5%D0%BC%D0%BB%D1%8C)
- Спасская башня — [Спасская башня](https://ru.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F_%D0%B1%D0%B0%D1%88%D0%BD%D1%8F)
- Кремлёвские куранты — [Часы на Спасской башне](https://ru.wikipedia.org/wiki/%D0%A7%D0%B0%D1%81%D1%8B_%D0%BD%D0%B0_%D0%A1%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%BE%D0%B9_%D0%B1%D0%B0%D1%88%D0%BD%D0%B5)
- Кремлёвские звёзды — [Кремлёвские звёзды](https://ru.wikipedia.org/wiki/%D0%9A%D1%80%D0%B5%D0%BC%D0%BB%D1%91%D0%B2%D1%81%D0%BA%D0%B8%D0%B5_%D0%B7%D0%B2%D1%91%D0%B7%D0%B4%D1%8B)
- Царь-пушка — [Царь-пушка](https://ru.wikipedia.org/wiki/%D0%A6%D0%B0%D1%80%D1%8C-%D0%BF%D1%83%D1%88%D0%BA%D0%B0)
- Царь-колокол — [Царь-колокол](https://ru.wikipedia.org/wiki/%D0%A6%D0%B0%D1%80%D1%8C-%D0%BA%D0%BE%D0%BB%D0%BE%D0%BA%D0%BE%D0%BB)
- Храм Василия Блаженного — [Храм Василия Блаженного](https://ru.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BC_%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D0%B8%D1%8F_%D0%91%D0%BB%D0%B0%D0%B6%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE)
- Мавзолей — [Мавзолей Ленина](https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B2%D0%B7%D0%BE%D0%BB%D0%B5%D0%B9_%D0%9B%D0%B5%D0%BD%D0%B8%D0%BD%D0%B0)
- ГУМ — [ГУМ](https://ru.wikipedia.org/wiki/%D0%93%D0%A3%D0%9C)
- Исторический музей — [Государственный исторический музей](https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%BC%D1%83%D0%B7%D0%B5%D0%B9)
- Вечный огонь — [Могила Неизвестного Солдата (Москва)](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B3%D0%B8%D0%BB%D0%B0_%D0%9D%D0%B5%D0%B8%D0%B7%D0%B2%D0%B5%D1%81%D1%82%D0%BD%D0%BE%D0%B3%D0%BE_%D0%A1%D0%BE%D0%BB%D0%B4%D0%B0%D1%82%D0%B0_(%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0))
- Большой театр — [Большой театр](https://ru.wikipedia.org/wiki/%D0%91%D0%BE%D0%BB%D1%8C%D1%88%D0%BE%D0%B9_%D1%82%D0%B5%D0%B0%D1%82%D1%80)
- Третьяковская галерея — [Государственная Третьяковская галерея](https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F_%D0%A2%D1%80%D0%B5%D1%82%D1%8C%D1%8F%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%B3%D0%B0%D0%BB%D0%B5%D1%80%D0%B5%D1%8F)
- Пушкинский музей — [Государственный музей изобразительных искусств имени А. С. Пушкина](https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D0%BC%D1%83%D0%B7%D0%B5%D0%B9_%D0%B8%D0%B7%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D0%BD%D1%8B%D1%85_%D0%B8%D1%81%D0%BA%D1%83%D1%81%D1%81%D1%82%D0%B2_%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8_%D0%90._%D0%A1._%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD%D0%B0)
- Храм Христа Спасителя — [Храм Христа Спасителя](https://ru.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BC_%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%B0_%D0%A1%D0%BF%D0%B0%D1%81%D0%B8%D1%82%D0%B5%D0%BB%D1%8F)
- Останкинская башня — [Останкинская телебашня](https://ru.wikipedia.org/wiki/%D0%9E%D1%81%D1%82%D0%B0%D0%BD%D0%BA%D0%B8%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D1%82%D0%B5%D0%BB%D0%B5%D0%B1%D0%B0%D1%88%D0%BD%D1%8F)
- Москва-Сити — [Москва-Сити](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0-%D0%A1%D0%B8%D1%82%D0%B8)
- ВДНХ — [ВДНХ](https://ru.wikipedia.org/wiki/%D0%92%D0%94%D0%9D%D0%A5)
- Рабочий и колхозница — [Рабочий и колхозница](https://ru.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B1%D0%BE%D1%87%D0%B8%D0%B9_%D0%B8_%D0%BA%D0%BE%D0%BB%D1%85%D0%BE%D0%B7%D0%BD%D0%B8%D1%86%D0%B0)
- Парк Горького — [Парк Горького (Москва)](https://ru.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%BA_%D0%93%D0%BE%D1%80%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE_(%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0))
- Зарядье — [Зарядье (парк)](https://ru.wikipedia.org/wiki/%D0%97%D0%B0%D1%80%D1%8F%D0%B4%D1%8C%D0%B5_(%D0%BF%D0%B0%D1%80%D0%BA))
- Воробьёвы горы — [Воробьёвы горы](https://ru.wikipedia.org/wiki/%D0%92%D0%BE%D1%80%D0%BE%D0%B1%D1%8C%D1%91%D0%B2%D1%8B_%D0%B3%D0%BE%D1%80%D1%8B)
- МГУ — [Московский государственный университет имени М. В. Ломоносова](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%B3%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8_%D0%9C._%D0%92._%D0%9B%D0%BE%D0%BC%D0%BE%D0%BD%D0%BE%D1%81%D0%BE%D0%B2%D0%B0), [Главное здание МГУ](https://ru.wikipedia.org/wiki/%D0%93%D0%BB%D0%B0%D0%B2%D0%BD%D0%BE%D0%B5_%D0%B7%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%9C%D0%93%D0%A3)
- Лужники — [Лужники (стадион)](https://ru.wikipedia.org/wiki/%D0%9B%D1%83%D0%B6%D0%BD%D0%B8%D0%BA%D0%B8_(%D1%81%D1%82%D0%B0%D0%B4%D0%B8%D0%BE%D0%BD))
- Поклонная гора — [Поклонная гора](https://ru.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BA%D0%BB%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F_%D0%B3%D0%BE%D1%80%D0%B0), [Монумент Победы](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BD%D1%83%D0%BC%D0%B5%D0%BD%D1%82_%D0%9F%D0%BE%D0%B1%D0%B5%D0%B4%D1%8B)
- Московский зоопарк — [Московский зоопарк](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%B7%D0%BE%D0%BE%D0%BF%D0%B0%D1%80%D0%BA)
- Цирк Никулина — [Московский цирк Никулина на Цветном бульваре](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%86%D0%B8%D1%80%D0%BA_%D0%9D%D0%B8%D0%BA%D1%83%D0%BB%D0%B8%D0%BD%D0%B0_%D0%BD%D0%B0_%D0%A6%D0%B2%D0%B5%D1%82%D0%BD%D0%BE%D0%BC_%D0%B1%D1%83%D0%BB%D1%8C%D0%B2%D0%B0%D1%80%D0%B5)
- Планетарий — [Московский планетарий](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%BB%D0%B0%D0%BD%D0%B5%D1%82%D0%B0%D1%80%D0%B8%D0%B9)
- Музей космонавтики — [Музей космонавтики (Москва)](https://ru.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B5%D0%B9_%D0%BA%D0%BE%D1%81%D0%BC%D0%BE%D0%BD%D0%B0%D0%B2%D1%82%D0%B8%D0%BA%D0%B8_(%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0)), [Покорителям космоса](https://ru.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BA%D0%BE%D1%80%D0%B8%D1%82%D0%B5%D0%BB%D1%8F%D0%BC_%D0%BA%D0%BE%D1%81%D0%BC%D0%BE%D1%81%D0%B0)
- Москва-река — [Москва (река)](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0_(%D1%80%D0%B5%D0%BA%D0%B0)), [Московский Кремль](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%9A%D1%80%D0%B5%D0%BC%D0%BB%D1%8C)

**Московские реалии**

- Метро — [Московский метрополитен](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%BC%D0%B5%D1%82%D1%80%D0%BE%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B5%D0%BD)
- Кольцевая линия — [Кольцевая линия (Москва)](https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BB%D1%8C%D1%86%D0%B5%D0%B2%D0%B0%D1%8F_%D0%BB%D0%B8%D0%BD%D0%B8%D1%8F_(%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0))
- МЦК — [Московское центральное кольцо](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%BE%D0%B5_%D1%86%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D0%BE%D0%B5_%D0%BA%D0%BE%D0%BB%D1%8C%D1%86%D0%BE)
- МКАД — [Московская кольцевая автомобильная дорога](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%BA%D0%BE%D0%BB%D1%8C%D1%86%D0%B5%D0%B2%D0%B0%D1%8F_%D0%B0%D0%B2%D1%82%D0%BE%D0%BC%D0%BE%D0%B1%D0%B8%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F_%D0%B4%D0%BE%D1%80%D0%BE%D0%B3%D0%B0)
- Садовое кольцо — [Садовое кольцо](https://ru.wikipedia.org/wiki/%D0%A1%D0%B0%D0%B4%D0%BE%D0%B2%D0%BE%D0%B5_%D0%BA%D0%BE%D0%BB%D1%8C%D1%86%D0%BE)
- Арбат — [Арбат](https://ru.wikipedia.org/wiki/%D0%90%D1%80%D0%B1%D0%B0%D1%82)
- Тверская улица — [Тверская улица (Москва)](https://ru.wikipedia.org/wiki/%D0%A2%D0%B2%D0%B5%D1%80%D1%81%D0%BA%D0%B0%D1%8F_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_(%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0))
- Сапсан — [Сапсан (поезд)](https://ru.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BF%D1%81%D0%B0%D0%BD_(%D0%BF%D0%BE%D0%B5%D0%B7%D0%B4))
- Шереметьево — [Шереметьево (аэропорт)](https://ru.wikipedia.org/wiki/%D0%A8%D0%B5%D1%80%D0%B5%D0%BC%D0%B5%D1%82%D1%8C%D0%B5%D0%B2%D0%BE_(%D0%B0%D1%8D%D1%80%D0%BE%D0%BF%D0%BE%D1%80%D1%82))
- Мосфильм — [Мосфильм](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D1%84%D0%B8%D0%BB%D1%8C%D0%BC), [Рабочий и колхозница](https://ru.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B1%D0%BE%D1%87%D0%B8%D0%B9_%D0%B8_%D0%BA%D0%BE%D0%BB%D1%85%D0%BE%D0%B7%D0%BD%D0%B8%D1%86%D0%B0)
- Союзмультфильм — [Союзмультфильм](https://ru.wikipedia.org/wiki/%D0%A1%D0%BE%D1%8E%D0%B7%D0%BC%D1%83%D0%BB%D1%8C%D1%82%D1%84%D0%B8%D0%BB%D1%8C%D0%BC)
- Москвич — [Москвич (завод)](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B8%D1%87_(%D0%B7%D0%B0%D0%B2%D0%BE%D0%B4))
- Шоколад «Алёнка» — [Алёнка (шоколад)](https://ru.wikipedia.org/wiki/%D0%90%D0%BB%D1%91%D0%BD%D0%BA%D0%B0_(%D1%88%D0%BE%D0%BA%D0%BE%D0%BB%D0%B0%D0%B4))
- Спартак — [Спартак (футбольный клуб, Москва)](https://ru.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B0%D1%80%D1%82%D0%B0%D0%BA_(%D1%84%D1%83%D1%82%D0%B1%D0%BE%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%BA%D0%BB%D1%83%D0%B1,_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0))
- Детский мир — [Центральный детский магазин](https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%B4%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D0%BC%D0%B0%D0%B3%D0%B0%D0%B7%D0%B8%D0%BD)

**Люди и события**

- Юрий Долгорукий — [Юрий Долгорукий](https://ru.wikipedia.org/wiki/%D0%AE%D1%80%D0%B8%D0%B9_%D0%94%D0%BE%D0%BB%D0%B3%D0%BE%D1%80%D1%83%D0%BA%D0%B8%D0%B9), [Памятник Юрию Долгорукому](https://ru.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BC%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%AE%D1%80%D0%B8%D1%8E_%D0%94%D0%BE%D0%BB%D0%B3%D0%BE%D1%80%D1%83%D0%BA%D0%BE%D0%BC%D1%83)
- Дмитрий Донской — [Дмитрий Донской](https://ru.wikipedia.org/wiki/%D0%94%D0%BC%D0%B8%D1%82%D1%80%D0%B8%D0%B9_%D0%94%D0%BE%D0%BD%D1%81%D0%BA%D0%BE%D0%B9)
- Иван Грозный — [Иван Грозный](https://ru.wikipedia.org/wiki/%D0%98%D0%B2%D0%B0%D0%BD_%D0%93%D1%80%D0%BE%D0%B7%D0%BD%D1%8B%D0%B9), [Храм Василия Блаженного](https://ru.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BC_%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D0%B8%D1%8F_%D0%91%D0%BB%D0%B0%D0%B6%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE)
- Минин и Пожарский — [Памятник Минину и Пожарскому](https://ru.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BC%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%9C%D0%B8%D0%BD%D0%B8%D0%BD%D1%83_%D0%B8_%D0%9F%D0%BE%D0%B6%D0%B0%D1%80%D1%81%D0%BA%D0%BE%D0%BC%D1%83)
- Пётр Первый — [Пётр I](https://ru.wikipedia.org/wiki/%D0%9F%D1%91%D1%82%D1%80_I)
- Ломоносов — [Ломоносов, Михаил Васильевич](https://ru.wikipedia.org/wiki/%D0%9B%D0%BE%D0%BC%D0%BE%D0%BD%D0%BE%D1%81%D0%BE%D0%B2,_%D0%9C%D0%B8%D1%85%D0%B0%D0%B8%D0%BB_%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D1%8C%D0%B5%D0%B2%D0%B8%D1%87), [Московский государственный университет имени М. В. Ломоносова](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%B3%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8_%D0%9C._%D0%92._%D0%9B%D0%BE%D0%BC%D0%BE%D0%BD%D0%BE%D1%81%D0%BE%D0%B2%D0%B0)
- Наполеон — [Московский пожар (1812)](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%BE%D0%B6%D0%B0%D1%80_(1812))
- Кутузов — [Совет в Филях](https://ru.wikipedia.org/wiki/%D0%A1%D0%BE%D0%B2%D0%B5%D1%82_%D0%B2_%D0%A4%D0%B8%D0%BB%D1%8F%D1%85)
- Пушкин — [Пушкин, Александр Сергеевич](https://ru.wikipedia.org/wiki/%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD,_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80_%D0%A1%D0%B5%D1%80%D0%B3%D0%B5%D0%B5%D0%B2%D0%B8%D1%87), [Памятник А. С. Пушкину (Москва, Пушкинская площадь)](https://ru.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BC%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%90._%D0%A1._%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD%D1%83_(%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0,_%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C))
- Гагарин — [Гагарин, Юрий Алексеевич](https://ru.wikipedia.org/wiki/%D0%93%D0%B0%D0%B3%D0%B0%D1%80%D0%B8%D0%BD,_%D0%AE%D1%80%D0%B8%D0%B9_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B5%D0%B5%D0%B2%D0%B8%D1%87)
- Георгий Победоносец — [Герб Москвы](https://ru.wikipedia.org/wiki/%D0%93%D0%B5%D1%80%D0%B1_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D1%8B)
- Олимпиада-80 — [Летние Олимпийские игры 1980](https://ru.wikipedia.org/wiki/%D0%9B%D0%B5%D1%82%D0%BD%D0%B8%D0%B5_%D0%9E%D0%BB%D0%B8%D0%BC%D0%BF%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B5_%D0%B8%D0%B3%D1%80%D1%8B_1980)
- Олимпийский мишка — [Олимпийский Мишка](https://ru.wikipedia.org/wiki/%D0%9E%D0%BB%D0%B8%D0%BC%D0%BF%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D0%9C%D0%B8%D1%88%D0%BA%D0%B0)
- Парад Победы — [Парад Победы (1945)](https://ru.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%B0%D0%B4_%D0%9F%D0%BE%D0%B1%D0%B5%D0%B4%D1%8B_(1945))
- Битва за Москву — [Битва за Москву](https://ru.wikipedia.org/wiki/%D0%91%D0%B8%D1%82%D0%B2%D0%B0_%D0%B7%D0%B0_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D1%83)
- Чемпионат мира по футболу 2018 — [Чемпионат мира по футболу 2018](https://ru.wikipedia.org/wiki/%D0%A7%D0%B5%D0%BC%D0%BF%D0%B8%D0%BE%D0%BD%D0%B0%D1%82_%D0%BC%D0%B8%D1%80%D0%B0_%D0%BF%D0%BE_%D1%84%D1%83%D1%82%D0%B1%D0%BE%D0%BB%D1%83_2018)
- День города — [День города Москвы](https://ru.wikipedia.org/wiki/%D0%94%D0%B5%D0%BD%D1%8C_%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D0%B0_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D1%8B)
- Кремлёвская ёлка — [Ёлка (мероприятие)](https://ru.wikipedia.org/wiki/%D0%81%D0%BB%D0%BA%D0%B0_(%D0%BC%D0%B5%D1%80%D0%BE%D0%BF%D1%80%D0%B8%D1%8F%D1%82%D0%B8%D0%B5))
