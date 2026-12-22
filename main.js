import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "./style.css";
import { products as all, brands, levels } from "./data";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  join = (a) => a.join(""),
  link = (url, t, c = "") => `<a class="${c}" href="#${url}">${t}</a>`,
  svg = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,
  heart = svg("M12 21L3 12C-3 4 7 -1 12 6C17 -1 27 4 21 12Z"),
  bag = svg("M4 7H20L21 22H3ZM8 9V5A4 4 0 018 5 M8 5A4 4 0 0116 5V9"),
  search = svg("M18 10A8 8 0 112 10A8 8 0 0118 10M16 16L22 22");
let fav = JSON.parse(localStorage.sillageFav || "[]"),
  cart = JSON.parse(localStorage.sillageCart || "{}"),
  dispose,
  route,
  idx;
function header() {
  $("header").innerHTML =
    link("", "SILLAGE", "word") +
    `<nav>${link("catalog", "Каталог")}${link("brands", "Бренды")}${link("create", "Свой аромат")}${link("meeting", "Встреча с парфюмером")}${link("about", "О бутике")}</nav><aside>${link("search", search)}${link("fav", heart + (fav.length || ""))}${link("cart", bag + (Object.values(cart).reduce((a, b) => a + b, 0) || ""))}<button id="menu">☰</button></aside>`;
  $("aside")
    .querySelectorAll("a")
    .forEach((a, i) => (a.ariaLabel = ["Поиск", "Избранное", "Корзина"][i]));
  $("#menu").onclick = () => $("nav").classList.toggle("open");
}
$("footer").innerHTML =
  link("", "SILLAGE", "word") +
  link("about", "О бутике") +
  link("contacts", "Контакты") +
  link("sources", "Источники") +
  "<small>Демо · Независимый бутик · Цены условные</small>";
const custom = "Аромат, созданный только для вас",
  meet = "Искусство личного знакомства";
async function home() {
  main.innerHTML = `<section id="film"><div class="stage"><canvas></canvas>
<div class="copy"><small>Versace Eros</small><h1>Аромат, который<br>становится<br><em>частью тебя</em></h1><p>Искусство оставлять впечатление</p>${link("product/0", "Открыть аромат <span>⟶</span>", "cta")}</div>
${join(levels.map((l, i) => `<div class="copy ${i == 1 ? "right" : ""}"><small>${l}</small><h2>${["Первое впечатление", "Характер", "То, что остаётся"][i]}</h2><p>${all[0].notes[i]}</p></div>`))}
<div class="copy"><small>Милан · 1978</small><h2>Наследие Versace</h2><p>Джанни Версаче основал свой модный дом в Милане в 1978 году. Образ Медузы и геометрический орнамент Greca связывают мир Versace с искусством Древней Греции. В парфюмерной коллекции Eros оба мотива обретают объём в рельефе стекла, а имя аромата отсылает к греческому богу любви.</p></div>
<div class="copy"><h2>У каждого аромата своя история. <em>Найдите свою</em></h2>${link("catalog", "В каталог ⟶", "cta")}</div>
<div class="rail">${join([0, 20, 39, 48, 73, 85, 96].map((v, i) => `<button data-step="${v}" aria-label="Сцена ${i + 1}">0${i + 1}</button>`))}</div>
<div class="bar"><button data-step="12">${svg("M12 1V22M6 16L12 22L18 16")} Листайте вниз</button><button id="skip">Пропустить интро ⟶</button></div></div></section>
<section class="page"><div class="split"><img src="./lab.webp"><div><small>Ателье Sillage</small><h2>${custom}</h2>${link("create", "Создать аромат ⟶", "cta")}<h2>${meet}</h2>${link("meeting", "Записаться ⟶", "cta")}</div></div><h2>Коллекция</h2>${cards([0, 6, 13, 16].map((i) => all[i]))}${link("catalog", "Все ароматы ⟶", "cta")}</section>`;
  let el = $("#film");
  $("#skip").onclick = () => $(".page").scrollIntoView();
  el.querySelectorAll("[data-step]").forEach(
    (a) =>
      (a.onclick = () =>
        scrollTo({
          top:
            a.closest(".bar") && scrollY > el.offsetHeight * 0.8
              ? el.offsetHeight
              : ((el.offsetHeight - $(".stage").offsetHeight) *
                  a.dataset.step) /
                100,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        })),
  );
  let { film } = await import("./scene");
  if (el.isConnected) dispose = film(el);
}
import sources from "./sources.json";
const money = (n) => n.toLocaleString("ru") + " ₽",
  photo = (i) =>
    `<div class="photo"><img loading="lazy" src="./${i}.jpg" alt="${all[i].name}"></div>`,
  like = (i) =>
    `<button class="like ${fav.includes(i) ? "liked" : ""}" aria-label="Избранное" data-id="${i}">${heart}</button>`;
function cards(list) {
  return list.length
    ? `<div class="grid">${join(list.map((x) => `<article>${like(x.id)}${link("product/" + x.id, photo(x.id) + "<small>" + x.brand + "</small><h3>" + x.name + "</h3>" + x.type + " · " + x.sizes.join(" / ") + " мл<p>от " + money(x.price) + "</p>")}</article>`))}</div>`
    : "<p>Здесь пока нет ароматов</p>" + link("catalog", "Открыть каталог ⟶");
}
function save() {
  localStorage.sillageCart = JSON.stringify(cart);
  localStorage.sillageFav = JSON.stringify(fav);
  header();
}
main.onclick = (e) => {
  let btn = e.target.closest(".like");
  if (btn) {
    let i = +btn.dataset.id;
    fav = fav.includes(i) ? fav.filter((v) => v !== i) : [...fav, i];
    save();
    btn.outerHTML = like(i);
    if (route == "fav") render();
  }
};
const title = (t) => "<h2>" + t + "</h2>",
  select = (name, options) =>
    `<select aria-label="${name}"><option value="">${name}</option>${join([...new Set(options)].map((o) => "<option>" + o + "</option>"))}</select>`;
function catalog() {
  main.innerHTML =
    title(route == "brand" ? brands[idx] : "Каталог") +
    `<div id="tabs" class="row"><button class="chosen">Все ароматы</button><button>Мужские</button><button>Женские</button></div><div id="filters" class="row"><input type="search" placeholder="Поиск по названию">${
      select("Бренд", brands) +
      select(
        "Концентрация",
        all.map((x) => x.type),
      ) +
      select(
        "Семейство",
        all.map((x) => x.family),
      )
    }<input type=number min="0" placeholder="До, ₽">${select("Сортировка", ["Сначала дешевле", "Сначала дороже", "По названию"])}</div><p>Демонстрационные цены</p><div id="results"></div>`;
  let [q, b, t, f, max, sort] = $("#filters").children,
    sex = "";
  if (route == "brand") {
    b.value = brands[idx];
    b.hidden = true;
  }
  function filter() {
    let list = all.filter(
      (x) =>
        (x.brand + " " + x.name)
          .toLowerCase()
          .includes(q.value.trim().toLowerCase()) &&
        (!sex || sex == x.sex) &&
        (!b.value || b.value == x.brand) &&
        (!t.value || t.value == x.type) &&
        (!f.value || f.value == x.family) &&
        (!max.value || x.price <= +max.value),
    );
    if (sort.selectedIndex)
      list.sort((a, b) =>
        sort.selectedIndex == 3
          ? a.name.localeCompare(b.name)
          : (a.price - b.price) * (sort.selectedIndex == 1 ? 1 : -1),
      );
    $("#results").innerHTML = cards(list);
  }
  $("#filters").oninput = filter;
  Array.from($("#tabs").children).forEach(
    (a, i) =>
      (a.onclick = () => {
        $(".chosen").className = "";
        a.className = "chosen";
        sex = i ? a.textContent : "";
        filter();
      }),
  );
  filter();
  if (route == "search") q.focus();
}
const cost = (x, v) => x.price + (v - x.sizes[0]) * 80;
function product(x) {
  main.innerHTML = `<div class="split"><article>${like(idx) + photo(idx)}</article><div>${link("brand/" + Math.floor(idx / 5), "<small>" + x.brand + "</small>")}${title(x.name)}${x.type} · ${x.sex}<p>${x.family} аромат. В начале — ${x.notes[0].toLowerCase()}. В центре композиции — ${x.notes[1].toLowerCase()}. Шлейф — ${x.notes[2].toLowerCase()}.</p>${join(x.notes.map((n, i) => "<p><small>" + levels[i] + "</small><br>" + n + "</p>"))}<div class="row">${join(x.sizes.map((v) => '<button class="option">' + v + " мл</button>"))}</div><p id="price"></p><button class="cta" id="add">В корзину ⟶</button></div></div><h2>Вам также понравится</h2>${cards(
    all
      .filter((a) => a.id != idx && a.sex == x.sex)
      .sort((a, b) => (b.family == x.family) - (a.family == x.family))
      .slice(0, 4),
  )}`;
  let v;
  main.querySelectorAll(".option").forEach(
    (a, i) =>
      (a.onclick = () => {
        $(".selected")?.classList.remove("selected");
        a.classList.add("selected");
        v = x.sizes[i];
        $("#price").textContent = money(cost(x, v)) + " · демо";
      }),
  );
  $(".option").click();
  $("#add").onclick = () => {
    let k = idx + "-" + v;
    cart[k] = (cart[k] || 0) + 1;
    save();
    location.hash = "cart";
  };
}
function basket() {
  let sum = 0;
  main.innerHTML =
    title("Корзина") +
    join(
      Object.entries(cart).map(([k, n]) => {
        let [i, v] = k.split("-"),
          x = all[i],
          price = cost(x, v) * n;
        sum += price;
        return `<div class="row item">${photo(i)}${link("product/" + i, x.brand + " " + x.name + " · " + v + " мл")}<button data-minus="${k}">−</button>${n}<button data-plus="${k}">+</button>${money(price)}</div>`;
      }),
    ) +
    (sum
      ? "<p>Итого " +
        money(sum) +
        ' · Демо, без оплаты</p><button class="cta" id="order">Оформить заказ</button>'
      : "<p>Корзина пуста</p>") +
    link("catalog", "К покупкам ⟶", "cta");
  main.querySelectorAll(".item button").forEach(
    (a) =>
      (a.onclick = () => {
        let k = a.dataset.plus || a.dataset.minus;
        cart[k] += a.dataset.plus ? 1 : -1;
        if (!cart[k]) delete cart[k];
        save();
        basket();
      }),
  );
  if (sum)
    $("#order").onclick = () => {
      cart = {};
      save();
      confirmDemo();
    };
}
function confirmDemo() {
  main.innerHTML =
    title("Готово") +
    "<p>Демонстрация завершена. Данные не отправлены, оплата и бронирование не производились.</p>" +
    link("catalog", "В каталог ⟶", "cta");
  scrollTo(0, 0);
}
const form =
  '<label>Имя<input required maxlength="70" pattern=".*\\S.*"></label><label>Электронная почта<input required type=email></label><p>Демо · Данные не отправляются</p><button class="cta">Оформить заявку</button>';
function submit() {
  $("form").onsubmit = (e) => {
    e.preventDefault();
    confirmDemo();
  };
}
function meeting() {
  let day = new Date();
  day.setDate(day.getDate() + 1);
  main.innerHTML = `<div class="split"><img src="./lab.webp"><form>${title(meet)}<p>Обсудим любимые ароматы и подберём несколько композиций. В ателье попробуем их на коже, онлайн составим список для знакомства.</p><label>Дата<input required type=date min="${day.toLocaleDateString("sv-SE")}"></label><label>Время по Москве<select><option>11:00</option><option>14:00</option><option>17:00</option></select></label><label>Формат<select><option>В ателье</option><option>Онлайн</option></select></label><textarea placeholder="Ваши предпочтения"></textarea>${form}</form></div>`;
  submit();
}
function create() {
  let step = 0,
    values = [],
    labels = [
      "Направление",
      ...levels,
      "Интенсивность",
      "Объём",
      "Ваша композиция",
      "Заявка",
    ],
    choices = [
      "Цветочный Древесный Свежий Восточный",
      "Мята Лимон Бергамот Мандарин",
      "Жасмин Герань Роза Лаванда",
      "Кедр Сандал Ваниль Ветивер",
      "Лёгкая Умеренная Насыщенная",
      "30 50 100",
    ];
  function show() {
    main.innerHTML =
      title(custom) +
      `<p>Предварительный подбор предпочтений. Формулу разрабатывает парфюмер.</p><div class="split"><div class="pyramid">${join(levels.map((l, i) => `<div style="width:${60 + i * 20}%"><small>${l}</small><p>${values[i + 1] || "—"}</p></div>`))}</div><div><small>0${step + 1} / 08</small>${title(labels[step])}${step < 6 ? '<div class="row">' + join(choices[step].split(" ").map((v) => `<button class="option ${values[step] == v ? "selected" : ""}">${v}${step == 5 ? " мл" : ""}</button>`)) + "</div>" : join(values.map((v, i) => "<p>" + labels[i] + " · " + v + (i == 5 ? " мл" : "") + "</p>"))}${step == 7 ? "<form>" + form + "</form>" : '<button id="next" class="cta" ' + (step < 6 && !values[step] ? "disabled" : "") + ">Далее ⟶</button>"}${step ? '<p><button id="back">Назад</button></p>' : ""}</div></div>`;
    main.querySelectorAll(".option").forEach(
      (a, i) =>
        (a.onclick = () => {
          values[step] = choices[step].split(" ")[i];
          show();
        }),
    );
    if (step < 7)
      $("#next").onclick = () => {
        step++;
        show();
      };
    else submit();
    if (step)
      $("#back").onclick = () => {
        step--;
        show();
      };
  }
  show();
}
function render() {
  dispose?.();
  dispose = null;
  [route, idx] = location.hash.slice(1).split("/");
  idx = Number(idx);
  header();
  scrollTo(0, 0);
  main.className = route ? "page" : "";
  document.body.className = route ? "inner" : "";
  if (!route) return home();
  if (
    ["brand", "catalog", "search"].includes(route) &&
    (route != "brand" || brands[idx])
  )
    return catalog();
  if (route == "product" && all[idx]) return product(all[idx]);
  if (route == "cart") return basket();
  if (route == "meeting") return meeting();
  if (route == "create") return create();
  main.innerHTML =
    route == "fav"
      ? title("Избранное") + cards(fav.map((i) => all[i]))
      : route == "brands"
        ? title("Бренды") +
          join(brands.map((t, i) => link("brand/" + i, title(t + " ↗"))))
        : route == "sources"
          ? title("Источники") +
            '<p>Фото и подборки нот — Notino. Права принадлежат их владельцам. Фон, мастерская и карта рельефа созданы с помощью ИИ.</p><p><a href="https://www.versace.com/us/en/about-us/company-profile.html">История Versace ↗</a></p><a href="https://www.versace.com/us/en/men/accessories/fragrances-body-care/eros/eros-edp-100-ml-blue/R740110-R100MLS_RNUL.html">Versace · Eros EDP ↗</a>' +
            join(
              all.map(
                (x) =>
                  `<p><a href="${sources[x.id]}">${x.brand} · ${x.name} ↗</a></p>`,
              ),
            )
          : title(route == "contacts" ? "Контакты" : "О бутике") +
            "<p>SILLAGE — независимый демонстрационный парфюмерный бутик. Мы не представляем марки официально.</p><p>Демонстрационный адрес · atelier@sillage.example</p>" +
            link("meeting", "Встреча с парфюмером ⟶", "cta");
}
onhashchange = render;
render();
