import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let p = await browser.newPage({ viewport: { width: 1220, height: 760 } });
let failures = [];
p.on("pageerror", (e) => failures.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) failures.push(r.url());
});
p.on("console", (m) => {
  if (m.type() == "error") failures.push(m.text());
});
import assert from "node:assert/strict";
let go = async (h) => {
    await p.goto("http://127.0.0.1:3000/" + h + "/");
    await p.waitForTimeout(170);
  },
  count = () => p.locator(".grid article").count();
await go("catalog");
await p.waitForSelector("#tabs");
assert.equal(await count(), 20);
assert(!/₽/.test(await p.locator("main").innerText()));
await p.screenshot({ path: "../catalog21.jpg" });

for (let i of [1, 2, 0]) {
  await p.locator("#tabs button").nth(i).click();
  assert.equal(await count(), i ? 10 : 20);
  console.log("category", i, await count());
}
await p.fill("input[type=search]", "Eros");
assert.equal(await count(), 1);
await p.fill("input[type=search]", "");
for (let i of [0, 1, 2, 3]) {
  let l = p.locator("select").nth(i);
  await l.selectOption({ index: 1 });
  assert.equal(await count(), [5, 8, 4, 20][i]);
  console.log("filter", i, await count());
  await l.selectOption({ index: 0 });
}
await p.fill("input[type=number]", "8000");
assert.equal(await count(), 1);
await p.click(".like");
await p.click("article a");
await p.waitForSelector("#price");
await p.screenshot({ path: "../product21.jpg" });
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
  if (h == "meeting") {
    await p.fill("[type=date]", "2030-12-20");
    await p.selectOption("select:nth-of-type(1) >> nth=0", { index: 1 });
    await p.screenshot({ path: "../meeting21.jpg" });
  }
  if (["create", "meeting"].includes(h)) {
    await p.fill("form input:not([type])", "Тест");
    await p.fill("[type=email]", "a@example.com");
    await p.click("form button");
    await p.waitForSelector("text=Готово");
  }
}
await go("appointments");
await p.reload();
assert.equal(await p.locator(".reservation").count(), 1);
assert.match(await p.locator(".reservation").innerText(), /14:00/);
await go("meeting");
await p.fill("[type=date]", "2030-12-20");
assert(await p.locator("option").nth(1).isDisabled());
await go("appointments");
p.once("dialog", (d) => d.accept());
await p.click("[data-cancel]");
assert.equal(await p.locator(".reservation").count(), 0);
for (const h of [
  "journal",
  "journal/0",
  "journal/1",
  "journal/2",
  "appointments",
  "search",
  "about",
  "contacts",
  "sources",
  "cart",
  "fav",
  ...Array.from({ length: 4 }, (_, i) => "brand/" + i),
  ...Array.from({ length: 20 }, (_, i) => "product/" + i),
]) {
  await go(h);
  assert.ok(await p.locator("main h2").count(), h);
  if (h.startsWith("brand/")) assert.equal(await count(), 5);
  if (h.startsWith("product/")) {
    await p
      .locator("main article img")
      .first()
      .evaluate((img) => img.decode());
    await p.locator(".option").last().click();
    assert.ok(await p.locator("#price").textContent());
  }
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
    h,
  );
  console.log("OK", h);
}
assert.deepEqual(failures, []);
await browser.close();
