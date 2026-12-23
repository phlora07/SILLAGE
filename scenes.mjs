import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let p = await browser.newPage({ viewport: { width: 1250, height: 770 } });
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (m.type() == "error") console.log(m.text().slice(0, 400));
});
await p.goto("http://127.0.0.1:3000");
await p.waitForSelector("[data-fragments]", { timeout: 140000 });
for (let n of [
  0,
  12,
  15.5,
  19,
  25.5,
  34,
  41,
  52,
  59,
  67,
  72,
  76,
  81,
  90,
  97,
  100,
  41,
  0,
  "mobile",
]) {
  if (n == "mobile") await p.setViewportSize({ width: 390, height: 844 });
  else
    await p.evaluate(
      (v) =>
        scrollTo(
          0,
          ((document.querySelector("#film").offsetHeight - innerHeight) * v) /
            100,
        ),
      n,
    );
  await p.waitForTimeout(440);
  await p.screenshot({ timeout: 120000, path: "../v20-" + n + ".jpg" });
  console.log(n, await p.locator("#film").getAttribute("data-fragments"));
}
await p.click("#skip");
console.log("skip", await p.evaluate(() => scrollY));
await browser.close();
