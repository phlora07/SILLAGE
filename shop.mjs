import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let p = await browser.newPage({ viewport: { width: 1220, height: 760 } });
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (m.type() == "error") console.log(m.text().slice(0, 400));
});
import assert from "node:assert/strict";
let go = async (h) => {
    await p.goto("http://localhost:5173/#" + h);
    await p.waitForTimeout(170);
  },
  count = () => p.locator(".grid article").count();
await go("catalog");
await p.waitForSelector("#tabs");
assert.equal(await count(), 20);
for (let i of [1, 2, 0]) {
  await p.locator("#tabs button").nth(i).click();
  console.log("category", i, await count());
}
await p.fill("input[type=search]", "Eros");
assert.equal(await count(), 1);
await p.fill("input[type=search]", "");
for (let i of [0, 1, 2, 3]) {
  let l = p.locator("select").nth(i);
  await l.selectOption({ index: 1 });
  console.log("filter", i, await count());
  await l.selectOption({ index: 0 });
}
await p.fill("input[type=number]", "8000");
assert.equal(await count(), 1);
await p.click(".like");
await p.click("article a");
await p.click("#add");
await p.waitForSelector("#order");
await p.reload();
await p.click("[data-plus]");
await p.click("#order");
await go("fav");
assert.equal(await count(), 1);
await p.setViewportSize({ width: 390, height: 844 });
for (let h of ["brands", "catalog", "product/7", "create", "meeting"]) {
  await go(h);
  console.log(h, await p.evaluate(() => document.documentElement.scrollWidth));
  if (h == "create") {
    for (let i = 0; i < 6; i++) {
      await p.locator(".option").first().click();
      await p.click("#next");
    }
    await p.click("#next");
  }
  if (h == "meeting") await p.fill("[type=date]", "2030-12-20");
  if (["create", "meeting"].includes(h)) {
    await p.fill("form input:not([type])", "Тест");
    await p.fill("[type=email]", "a@example.com");
    await p.click("form button");
    await p.waitForSelector("text=Готово");
  }
}
await browser.close();
