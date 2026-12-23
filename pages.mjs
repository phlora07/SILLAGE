import { atlas } from "./atlas.js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { products, brands } from "./data.js";
import { stories } from "./editorial.js";
const routes = {
  atlas: "Атлас нот",
  compare: "Сравнение ароматов",
  catalog: "Каталог",
  search: "Поиск",
  brands: "Бренды",
  create: "Индивидуальный аромат",
  meeting: "Встреча с парфюмером",
  appointments: "Мои записи",
  journal: "Журнал",
  about: "О бутике",
  contacts: "Контакты",
  fav: "Избранное",
  cart: "Корзина",
  sources: "Источники",
};
atlas.forEach(([name], i) => (routes["atlas/" + i] = name));
for (const p of products) routes["product/" + p.id] = p.brand + " " + p.name;
brands.forEach((v, i) => (routes["brand/" + i] = v));
stories.forEach(([v], i) => (routes["journal/" + i] = v));
const html = await readFile("dist/index.html", "utf8");
for (const [path, name] of Object.entries(routes)) {
  await mkdir("dist/" + path, { recursive: true });
  await writeFile(
    "dist/" + path + "/index.html",
    html.replace(
      /<title>.*?<\/title>/,
      "<title>" + name + " — SILLAGE</title>",
    ),
  );
}
