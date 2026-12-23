import { atlas } from "./atlas.js";
import "@fontsource/prata/400.css";
import "@fontsource-variable/manrope";
import { descriptions, stories } from "./editorial";
import "./style.css";
import { products as all, brands, levels } from "./data";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  join = (a) => a.join(""),
  link = (url, t, c = "") =>
    `<a class="${c}" href="/${url}${url ? "/" : ""}">${t.replaceAll("↗", svg("M5 19L19 5M5 5H19V19"))}</a>`,
  svg = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,
  heart = svg("M12 21L3 12C-3 4 7 -1 12 6C17 -1 27 4 21 12Z"),
  bag = svg("M4 7H20L21 22H3ZM8 9V5A4 4 0 0 1 16 5V9"),
  search = svg("M18 10A8 8 0 112 10A8 8 0 0118 10M16 16L22 22");
let fav = JSON.parse(localStorage.sillageFav || "[]"),
  cart = JSON.parse(localStorage.sillageCart || "{}"),
  dispose,
  route,
  idx;
function header() {
  $("header").innerHTML =
    link("meeting", "Персональная встреча с парфюмером &nbsp; ⟶", "ribbon") +
    link("", "SILLAGE", "word") +
    `<nav>${link("catalog", "Каталог")}${link("brands", "Бренды")}${link("create", "Индивидуальный аромат")}${link("meeting", "Запись", "mobile-only")}${link("appointments", "Мои записи", "mobile-only")}${link("journal", "Журнал", "mobile-only")}</nav><aside>${link("search", search)}${link("fav", heart + (fav.length || ""))}${link("cart", bag + (Object.values(cart).reduce((a, b) => a + b, 0) || ""))}<button id="menu" aria-label="Меню">${svg("M1 8H23M1 16H23")}</button></aside>`;
  $("aside")
    .querySelectorAll("a")
    .forEach((a, i) => (a.ariaLabel = ["Поиск", "Избранное", "Корзина"][i]));
  $("#menu").onclick = () => $("nav").classList.toggle("open");
}
$("footer").innerHTML =
  link("", "SILLAGE", "word") +
  link("catalog", "Каталог") +
  link("create", "Индивидуальный аромат") +
  link("meeting", "Встреча с парфюмером") +
  link("appointments", "Мои записи") +
  link("atlas", "Атлас нот") +
  link("compare", "Сравнить ароматы") +
  link("journal", "Журнал") +
  link("about", "О бутике") +
  link("contacts", "Контакты") +
  link("sources", "Источники") +
  "<small>SILLAGE · Демонстрационная версия</small>";
const custom = "Индивидуальный аромат",
  meet = "Встреча с парфюмером";
async function home() {
  main.innerHTML = `<section id="film"><div class="stage"><canvas></canvas>
<div class="copy intro"><strong>VERSACE</strong><h1>EROS</h1><small>EAU DE PARFUM</small>${link("product/0", "Об аромате " + svg("M1 12H23M16 5L23 12L16 19"), "cta")}</div>
${join(["Верхние ноты", "Сердце", "Базовые ноты"].map((l, i) => `<div class="copy note ${i === 1 ? "right" : ""}"><small>VERSACE EROS</small><h2>${l}</h2><p>${all[0].notes[i]}</p></div>`))}
<div class="copy note heritage"><small>Милан · 1978</small><h2>Versace</h2><p>Джанни Версаче основал модный дом в Милане в 1978 году. На флаконе Eros два символа дома, голова Медузы и орнамент Greca, напоминают о его связи с искусством Древней Греции.</p></div>
<div class="bar"><button data-step="8"><i>${svg("M12 2V22M5 15L12 22L19 15")}</i> Листайте вниз</button><button id="skip">К коллекции ${svg("M3 5L19 21M19 6V21H4")}</button></div></div></section>
<section class="page collection"><div class="headline"><h2>Коллекция</h2>${link("catalog", "Все ароматы ↗")}</div>${cards([0, 6, 13, 16].map((i) => all[i]))}
${explore(true)}<div class="atelier"><div><small>Ателье Sillage</small><h2>Личный подбор</h2><p>Обсудите любимые ароматы на встрече или начните с собственной палитры нот.</p>${link("meeting", "Записаться на встречу ↗", "line")}${link("create", "Составить аромат ↗", "line")}</div><img loading="lazy" src="/neroli.svg" alt="Ветвь цветущего померанца"></div>
<div class="headline"><h2>Журнал</h2>${link("journal", "Все статьи ↗")}</div>${reading()}</section>`;
  let el = $("#film");
  $("#skip").onclick = () => $(".collection").scrollIntoView();
  $(".bar button").onclick = () => {
    const range = el.offsetHeight - innerHeight,
      next = [8, 15, 32, 41, 53, 67, 72, 76, 81, 90, 97].find(
        (v) => (v * range) / 100 > scrollY + 4,
      );
    if (next)
      scrollTo({
        top: (next * range) / 100,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    else $("#skip").click();
  };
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
    ? `<div class="grid">${join(list.map((x) => `<article>${like(x.id)}${link("product/" + x.id, photo(x.id) + "<small>" + x.brand + "</small><h3>" + x.name + "</h3>" + x.type + " · " + x.sizes.join(" / ") + " мл")}</article>`))}</div>`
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
    title(
      route == "brand" ? brands[idx] : route === "search" ? "Поиск" : "Каталог",
    ) +
    `<div class="tools">${link("atlas", "Атлас нот ↗")}${link("compare", "Сравнить ароматы ↗")}</div><div id="tabs" class="row"><button class="chosen">Все ароматы</button><button>Мужские</button><button>Женские</button></div><div id="filters" class="row"><input type="search" placeholder="Поиск по названию">${
      select("Бренд", brands) +
      select(
        "Концентрация",
        all.map((x) => x.type),
      ) +
      select(
        "Семейство",
        all.map((x) => x.family),
      )
    }<input type=number min="0" placeholder="Бюджет до" aria-label="Бюджет в рублях">${select("Сортировка", ["Сначала дешевле", "Сначала дороже", "По названию"])}</div><div id="count" aria-live="polite"></div><div id="results"></div>`;
  let [q, b, t, f, max, sort] = $("#filters").children,
    sex = "";
  if (route == "brand") {
    b.value = brands[idx];
    b.hidden = true;
  }
  function filter() {
    let list = all.filter(
      (x) =>
        (x.brand + " " + x.name + " " + x.type)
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
    $("#count").textContent = "Ароматы · " + list.length;
    $("#results").innerHTML = cards(list);
  }
  $("#filters").oninput = filter;
  const reset = document.createElement("button");
  reset.textContent = "Сбросить";
  reset.onclick = () => {
    for (const element of [q, b, t, f, max, sort])
      if (!element.hidden) element.value = "";
    $("#tabs button").click();
    filter();
  };
  $("#filters").append(reset);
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
  main.innerHTML = `<div class="crumb">${link("catalog", "Каталог")}　/　${link("brand/" + Math.floor(x.id / 5), x.brand)}　/　${x.name}</div><div class="split"><article>${like(idx) + photo(idx)}</article><div>${link("brand/" + Math.floor(idx / 5), "<small>" + x.brand + "</small>")}${title(x.name)}${x.type} · ${x.sex} · ${x.family}<p class="character">${descriptions[x.id]}</p>${join(x.notes.map((n, i) => "<p><small>" + levels[i] + "</small><br>" + n + "</p>"))}<div class="row">${join(x.sizes.map((v) => '<button class="option">' + v + " мл</button>"))}</div><p id="price"></p><button class="cta" id="add">В корзину ⟶</button><p><a class="line" href="/compare/?a=${idx}">Сравнить с другим ароматом ↗</a></p></div></div><h2>Вам также понравится</h2>${cards(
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
    location.assign("/cart/");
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
function reading() {
  return (
    '<div class="reading">' +
    join(
      stories.map(([name, body], i) =>
        link(
          "journal/" + i,
          `<small>${["Композиция", "Выбор", "Уход"][i]}</small><h3>${name}</h3><p>${body}</p><span>Читать ⟶</span>`,
        ),
      ),
    ) +
    "</div>"
  );
}
const formats = ["В ателье", "Онлайн"],
  slots = ["11:00", "14:00", "17:00"];
const saved = () =>
  JSON.parse(localStorage.sillageMeetings || "[]").filter(
    (x) =>
      /^\d{4}-\d{2}-\d{2}$/.test(x.day) &&
      slots.includes(x.time) &&
      formats.includes(x.format),
  );
function when(x) {
  return (
    x.day.split("-").reverse().join(".") + " · " + x.time + " МСК · " + x.format
  );
}
function appointments() {
  const list = saved();
  main.innerHTML =
    title("Мои записи") +
    "<p>Пробные записи сохраняются только в этом браузере.</p>" +
    (list.length
      ? join(
          list.map(
            (x, i) =>
              `<div class="reservation"><span>${when(x)}</span><button data-cancel="${i}">Отменить запись</button></div>`,
          ),
        )
      : "<p>У вас пока нет записей.</p>") +
    link("meeting", "Выбрать время", "cta");
  main.querySelectorAll("[data-cancel]").forEach(
    (a, i) =>
      (a.onclick = () => {
        if (confirm("Удалить эту пробную запись?")) {
          list.splice(i, 1);
          localStorage.sillageMeetings = JSON.stringify(list);
          appointments();
        }
      }),
  );
}
function meeting() {
  const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Moscow",
  });
  main.innerHTML = `<div class="split"><div class="meetingIntro"><small>Ателье Sillage</small>${title(meet)}<p>В ателье сравним ароматы на коже. На онлайн-встрече составим список для знакомства. Подготовьте названия двух любимых ароматов.</p>${link("appointments", "Мои записи ↗", "line")}<img src="/neroli.svg" alt=""></div>
 <form>${title("Запись")}<label>Дата<input required type="date" min="${tomorrow}"></label><label>Время по Москве<select required>${join(slots.map((v) => "<option>" + v + "</option>"))}</select></label><label>Формат<select>${join(formats.map((v) => "<option>" + v + "</option>"))}</select></label><textarea aria-label="Предпочтения" placeholder="Любимые ноты и пожелания"></textarea>${form.replace("Оформить заявку", "Сохранить пробную запись")}</form></div>`;
  const date = $("[type=date]"),
    [time, format] = main.querySelectorAll("select");
  function available() {
    const list = saved();
    for (const o of time.options)
      o.disabled = list.some((x) => x.day === date.value && x.time === o.value);
    time.selectedIndex = Array.from(time.options).findIndex((o) => !o.disabled);
    date.setCustomValidity(
      time.selectedIndex < 0 ? "Все часы заняты. Выберите другую дату." : "",
    );
  }
  date.oninput = available;
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const x = { day: date.value, time: time.value, format: format.value },
      list = saved();
    if (list.some((v) => v.day === x.day && v.time === x.time)) {
      available();
      return;
    }
    list.push(x);
    localStorage.sillageMeetings = JSON.stringify(
      list.sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time)),
    );
    main.innerHTML =
      title("Готово") +
      "<h3>" +
      when(x) +
      "</h3><p>Пробная запись сохранена в браузере. Встреча не забронирована, контакты не отправлены.</p>" +
      link("appointments", "Мои записи ↗", "cta");
    scrollTo(0, 0);
  };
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

function matchesNote(i) {
  return all.filter((x) =>
    x.notes.some((level) =>
      level.toLowerCase().split(", ").includes(atlas[i][0].toLowerCase()),
    ),
  );
}
function explore(preview) {
  return `<section class="explore"><div class="headline">${title("Атлас нот")}${preview ? link("atlas", "Все ноты ↗") : link("catalog", "Каталог ↗")}</div>
  <div class="directory">${join(atlas.slice(0, preview ? 4 : 6).map(([name, hint], i) => link("atlas/" + i, `<span>${name}<em>${hint}</em></span> ↗`)))}</div>
  ${link("compare", "Сравнить два аромата ↗", "line")}</section>`;
}
function comparison() {
  const params = new URLSearchParams(location.search);
  const pick = (k, fallback) =>
    all.find((x) => String(x.id) === params.get(k))?.id ?? fallback;
  const a = pick("a", 0),
    b = pick("b", 10);
  const ids = [a, b === a ? (a + 1) % all.length : b];
  function show() {
    const pair = ids.map((i) => all[i]);
    const row = (name, fn) =>
      `<div class="pair"><small>${name}</small>${join(pair.map((x) => "<div>" + fn(x) + "</div>"))}</div>`;
    main.innerHTML =
      title("Сравнение ароматов") +
      `<div class="pair">${join(pair.map((x, i) => `<div><select aria-label="Аромат ${i + 1}">${join(all.map((y) => `<option value="${y.id}" ${y === x ? "selected" : y === pair[1 - i] ? "disabled" : ""}>${y.brand} · ${y.name}</option>`))}</select>${link("product/" + x.id, photo(x.id) + "<small>" + x.brand + "</small><h3>" + x.name + "</h3> ↗")}</div>`))}</div>` +
      row("Семейство", (x) => x.family) +
      row("Концентрация", (x) => x.type) +
      join(levels.map((l, i) => row(l, (x) => x.notes[i]))) +
      row("Объём", (x) => x.sizes.join(" / ") + " мл") +
      link("meeting", "Обсудить с парфюмером ↗", "line");
    main.querySelectorAll("select").forEach(
      (el, i) =>
        (el.onchange = () => {
          ids[i] = Number(el.value);
          history.replaceState(
            null,
            "",
            "/compare/?a=" + ids[0] + "&b=" + ids[1],
          );
          show();
          main.querySelectorAll("select")[i].focus({ preventScroll: true });
        }),
    );
  }
  show();
}
function render() {
  dispose?.();
  dispose = null;
  const path = location.pathname.replace(/^\/+|\/+$/g, "");
  const old = location.hash.slice(1);
  if (/^[a-z]+(\/\d+)?$/.test(old)) {
    location.replace("/" + old + "/");
    return;
  }
  [route, idx] = path.split("/");
  idx = Number(idx);
  header();
  scrollTo(0, 0);
  main.className = route ? "page " + route : "";
  document.body.className = route ? "inner" : "";
  if (!route) return home();
  if (
    ["brand", "catalog", "search"].includes(route) &&
    (route != "brand" || brands[idx])
  )
    return catalog();
  if (route == "product" && all[idx]) return product(all[idx]);
  if (route === "compare") return comparison();
  if (route === "atlas") {
    if (!atlas[idx]) return (main.innerHTML = explore(false));
    const [name, hint, body] = atlas[idx],
      list = matchesNote(idx);
    main.innerHTML =
      link("atlas", "← Атлас нот") +
      title(name) +
      "<small>" +
      hint +
      "</small><p class='essay'>" +
      body +
      "</p>" +
      `<a class="line" href="/compare/?a=${list[0].id}&b=${list[1].id}">Сравнить ароматы ↗</a>` +
      cards(list) +
      link(
        "atlas/" + ((idx + 1) % atlas.length),
        "Следующая нота · " + atlas[(idx + 1) % atlas.length][0] + " ↗",
        "line",
      );
    return;
  }
  if (route === "journal") {
    const story = stories[idx];
    main.innerHTML = story
      ? `${link("journal", "← Журнал")}<div class="split"><div>${title(story[0])}<p>${story[1]}</p><p>${story[2]}</p>${link("product/" + story[3], all[story[3]].name + " ↗", "line")}</div>${link("product/" + story[3], photo(story[3]))}</div>`
      : title("Журнал") + reading();
    return;
  }
  if (route === "appointments") return appointments();
  if (route === "about") {
    main.innerHTML =
      title("О бутике") +
      `<div class="split"><div><p>SILLAGE — независимая витрина парфюмерии четырёх домов. В коллекции собраны 20 ароматов. Для каждого можно сравнить ноты, концентрации и объёмы.</p><p>Бутик работает в демонстрационном режиме. Мы не представляем марки официально.</p>${link("brands", "Парфюмерные дома ↗", "line")}${link("journal", "Журнал ↗", "line")}</div>${link("product/0", photo(0))}</div>`;
    return;
  }
  if (route === "contacts") {
    main.innerHTML =
      title("Контакты") +
      `<p>Ателье SILLAGE · Онлайн и очные встречи</p><p>Демонстрационный адрес · atelier@sillage.example</p>${link("meeting", meet + " ↗", "line")}${link("appointments", "Мои записи ↗", "line")}`;
    return;
  }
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
            '<p>Фото и подборки нот — Notino. Права принадлежат их владельцам. Карта рельефа создана с помощью ИИ.</p><p><a href="https://www.versace.com/us/en/about-us/company-profile.html">История Versace ↗</a></p><a href="https://www.versace.com/us/en/men/accessories/fragrances-body-care/eros/eros-edp-100-ml-blue/R740110-R100MLS_RNUL.html">Versace · Eros EDP ↗</a>' +
            join(
              all.map(
                (x) =>
                  `<p><a href="${sources[x.id]}">${x.brand} · ${x.name} ↗</a></p>`,
              ),
            )
          : title("Страница не найдена") +
            link("catalog", "Вернуться к каталогу", "cta");
}
onhashchange = render;
render();
