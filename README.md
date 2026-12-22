# SILLAGE 1.0

Независимый русскоязычный демосайт. Оплата, отправка форм и серверное бронирование отключены. Цены, контактный адрес и доступность слотов иллюстративные. В localStorage записываются только идентификаторы избранного и корзина. Конструктор собирает предпочтения, по одной ноте на уровень.

## Запуск

В корне проекта на Node 22 выполните `npm ci`, затем `npm run dev`. Откройте локальный адрес Vite. Команда `npm run build` собирает dist с относительными URL. Для проверки запустите `npx vite preview`. Сборку следует отдавать по HTTP.

Для публикации нужен **новый** пустой репозиторий SILLAGE. В нём выберите Settings → Pages → GitHub Actions. После отправки ветки main workflow .github/workflows/pages.yml собирает и разворачивает сайт. Запустить его также можно вручную в Actions. До публичного размещения согласуйте использование фото с правообладателями или замените файлы public/0.jpg … public/19.jpg лицензированными оригиналами. Лицензия на перепубликацию не получена.

## Устройство

- HTML, CSS, ES modules, Vite, Cormorant Garamond через Fontsource. Разделы и страницы товаров имеют индивидуальные hash-URL, которые работают на статическом хостинге без переадресаций.
- scene.js использует Three.js, WebGL 2, GSAP и ScrollTrigger. Геометрия строится при запуске. Корпус и внутренний объём имеют физические материалы, световые панели формируют окружение PMREM. Меандр составлен из InstancedMesh, рельеф Медузы построен по карте высот. Это авторская интерпретация без исходного CAD, измерений и точной копии фирменного знака.
- Перспективная камера движется по окружности. Положение крышки, механики, камеры и капель вычисляется от прогресса. GLSL управляет бликами, преломлением и однократным аэрозолем. Мелкие капли — GPU-точки в пространстве, три акцентные — отдельные объёмные сетки. Оптика художественная, физическая симуляция жидкости не проводилась.
- Прогресс в процентах — вступление 0–12, орбита 12–30, распыление 30–43, ноты 43–68, отъезд 68–78, наследие 78–90, финал 90–100. Кнопки справа перемещают между главами. При reduced motion отключается полный оборот. Статическое фото предусмотрено при отсутствии WebGL 2.
- Кадры рассчитываются при прокрутке, изменении размеров, восстановлении контекста и загрузке текстур. Ограничение DPR, более простая сетка на малых экранах и выбор количества частиц по ширине и числу логических ядер. Динамический регулятор по реальному FPS отсутствует.

## Материалы

[Versace — профиль дома](https://www.versace.com/us/en/about-us/company-profile.html) и [Versace Eros EDP 100 мл](https://www.versace.com/us/en/men/accessories/fragrances-body-care/eros/eros-edp-100-ml-blue/R740110-R100MLS_RNUL.html). Использована пирамида EDP с сайта Versace, без кожи. Другие ароматы сверялись по карточкам Notino, без независимой проверки всех характеристик у производителей. Ноты сокращены, семейство представлено одним из основных направлений. Объёмы представляют выборку для демо.

Фон воды, иллюстрация ателье и карта высот Медузы созданы с помощью генерации изображений. Каталожные фото принадлежат их правообладателям. Страницы товаров и ссылки на исходные изображения Notino указаны в public/N.txt. Для загрузки фото использовались варианты CDN detail_zoom, detail_main либо social. Нумерация совпадает с data.js.

- 0 · https://www.notino.co.uk/versace/eros-eau-de-parfum-for-men/
- 1 · https://www.notino.co.uk/versace/pour-homme-eau-de-toilette-for-men/
- 2 · https://www.notino.co.uk/versace/dylan-blue-eau-de-toilette-for-men/
- 3 · https://www.notino.co.uk/versace/bright-crystal-eau-de-toilette-for-women/
- 4 · https://www.notino.co.uk/versace/crystal-noir-eau-de-toilette-for-women/
- 5 · https://www.notino.co.uk/jean-paul-gaultier/le-male-elixir-perfume-for-men/
- 6 · https://www.notino.co.uk/jean-paul-gaultier/le-male-le-parfum-eau-de-parfum-for-men/
- 7 · https://www.notino.co.uk/jean-paul-gaultier/le-beau-le-parfum-eau-de-parfum-for-men/
- 8 · https://www.notino.co.uk/jean-paul-gaultier/scandal-eau-de-parfum-for-women/
- 9 · https://www.notino.co.uk/jean-paul-gaultier/classique-eau-de-toilette-for-women/
- 10 · https://www.notino.co.uk/paco-rabanne/1-million-eau-de-toilette-for-men/
- 11 · https://www.notino.co.uk/paco-rabanne/invictus-eau-de-toilette-for-men/
- 12 · https://www.notino.co.uk/paco-rabanne/invictus-victory-eau-de-parfum-for-men/
- 13 · https://www.notino.co.uk/paco-rabanne/lady-million-eau-de-parfum-for-women/
- 14 · https://www.notino.co.uk/paco-rabanne/olympea-eau-de-parfum-for-women/
- 15 · https://www.notino.co.uk/roberto-cavalli/roberto-cavalli-eau-de-parfum-for-women/
- 16 · https://www.notino.co.uk/roberto-cavalli/paradiso-eau-de-parfum-for-women/
- 17 · https://www.notino.co.uk/roberto-cavalli/paradiso-azzurro-eau-de-parfum-for-women/
- 18 · https://www.notino.co.uk/roberto-cavalli/just-cavalli-eau-de-toilette-for-women/
- 19 · https://www.notino.co.uk/roberto-cavalli/uomo-eau-de-toilette-for-men/

## Проверки

При работающем dev-сервере на 5173 команда `npm test` запускает Playwright с системным Chromium (/usr/bin/chromium, Linux). shop.mjs проверяет фильтрацию, поиск, корзину, перезагрузку, избранное и формы. scenes.mjs сохраняет скриншоты в /tmp, выводит активную сцену, проходит вперёд и назад. Визуальное сравнение ручное.

В Chromium со SwiftShader проверены 7 глав, орбита с боковыми и задним видами, крышка, нажатие, единичное распыление, 3 макрокадра, возвращение флакона, Медуза, финал и переход в ателье. При повторном проходе проверены изменения макрооптики и контраста текста. Проверены размеры 1220×760, 760×480 и эмуляция 390×844. Каталог выдал 20 позиций, по 10 мужских и женских, 5 на бренд. Формы завершались экраном подтверждения. Критических ошибок консоли в завершённых прогонах не обнаружено.

Программный рендеринг в облаке был медленным, особенно при начальной компиляции WebGL. Время кадров на реальном GPU и Safari iPhone не измерялось. Не проверялись физический iPhone, принудительная потеря контекста и все сочетания фильтров. Перед выпуском нужен замер на целевых устройствах и аудит прав на фотографии.
