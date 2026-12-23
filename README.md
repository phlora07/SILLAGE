# SILLAGE 2.1

Предварительная версия для личной оценки. Продажи и запись демонстрационные. Формы не отправляют персональные данные. В localStorage сохраняются идентификаторы избранного, корзина, дата, время и формат пробных встреч.

## Запуск

1. Установите Node.js 22 и клонируйте репозиторий.
2. Откройте терминал в папке SILLAGE, где лежит package.json.
3. Выполните `npm ci`, затем `npm run dev`. На компьютере откройте http://localhost:3000/.
4. Для проверки на iPhone подключите компьютер и телефон к одной доверенной сети Wi-Fi. Вместо обычной команды запуска выполните `npm run dev -- --host 0.0.0.0`. В Safari откройте адрес Network, напечатанный Vite, например http://192.168.1.15:3000/. Разрешите входящие подключения к Node.js в частной сети. Не открывайте порт на роутере.
5. Для остановки нажмите Ctrl+C. Команда `npm run build` создаёт папку dist, а `npx vite preview` запускает локальную проверку сборки. Открывать index.html напрямую с диска нельзя.

## Страницы 2.1

После сборки Vite скрипт pages.mjs создаёт отдельные HTML-документы для всех разделов, 20 ароматов, 4 брендов , 3 статей, атласа с шестью нотами и сравнения ароматов. Размещайте dist в корне домена. Прежние ссылки с хешем перенаправляются на соответствующие страницы. Пробные записи хранятся только в локальном браузере, отменяются в разделе «Мои записи» и не резервируют реальное время. Данные формы и контакты не сохраняются.

## Презентация

В scene.js используются Three.js, WebGL 2, MeshPhysicalMaterial, GLSL, GSAP и ScrollTrigger. Прокрутка управляет движением камеры и объектов. Сцена не вращает флакон для имитации облёта. При включённом в системе сокращении движения полный оборот камеры отключается. Только при отсутствии WebGL 2 показывается фото.

| Прогресс | Событие |
| --- | --- |
| 0–8% | Студийный вид |
| 8–23% | Орбита камеры |
| 23–36% | Распространение трещин и разлёт |
| 36–45% | Проход через осколки |
| 45–59% | Сборка |
| 59–69% | Подъём крышки и один импульс аэрозоля |
| 69–83% | Три капли и ноты |
| 83–94% | Медуза и история дома |
| 94–100% | Возврат крышки и переход к коллекции |

fracture.js делит шесть стенок на ячейки Вороного и строит для каждой наружный рельеф, срезы и внутреннюю поверхность. Все 101 фрагмент присутствуют с первого кадра. Надпись наносится через координаты исходной поверхности. Траектории задаются детерминированно. Это художественная анимация без физического расчёта столкновений. Жидкость меняет форму в собственной сетке. Аэрозоль построен на GPU-точках, три крупные капли имеют собственную объёмную геометрию. Масштаб, рельеф и оптика приближённо восстановлены по каталожному фото public/0.jpg.

## Проверки

- `node reconstruction.mjs` проверяет покрытие стенок, конечность координат и нормалей, повторяемость и возврат всех мировых матриц в двух режимах детализации.
- При активном сервере `node shop.mjs` проверяет каталог, фильтры, формы, избранное, корзину и страницы товаров. `node scenes.mjs` сохраняет кадры по ходу прокрутки в родительской папке. Тесты рассчитаны на Linux с /usr/bin/chromium.
- Проверены сборка Vite, обе сетки, Chromium с программным WebGL и размеры окна 1250×770 и 390×844. На физическом iPhone тест не проводился. FPS на аппаратном GPU не измерялся. Перед коммерческим использованием необходима проверка прав на фотографии.

## Материалы

[Versace — профиль дома](https://www.versace.com/us/en/about-us/company-profile.html) и [Versace Eros EDP 100 мл](https://www.versace.com/us/en/men/accessories/fragrances-body-care/eros/eros-edp-100-ml-blue/R740110-R100MLS_RNUL.html). Использована пирамида EDP с сайта Versace, без кожи. Другие ароматы сверялись по карточкам Notino, без независимой проверки всех характеристик у производителей. Ноты сокращены, семейство представлено одним из основных направлений. Объёмы представляют выборку для демо.

Иллюстрация ателье и карта высот Медузы созданы с помощью генерации изображений. Каталожные фото принадлежат их правообладателям. Страницы товаров и ссылки на исходные изображения Notino указаны в public/N.txt. Для загрузки фото использовались варианты CDN detail_zoom, detail_main либо social. Нумерация совпадает с data.js.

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
