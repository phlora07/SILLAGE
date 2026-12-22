import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let p = await browser.newPage({ viewport: { width: 760, height: 480 } });
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (m.type() == "error") console.log(m.text().slice(0, 400));
});
await p.goto("http://localhost:5173");
await p.waitForTimeout(2600);
for (let n of [
  0,
  12,
  16.5,
  21,
  25.5,
  30,
  35,
  39,
  42,
  48,
  57,
  65,
  73,
  85,
  96,
  100,
  85,
  57,
  35,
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
  await p.waitForTimeout(400);
  await p.screenshot({ timeout: 120000, path: "/tmp/view" + n + ".jpg" });
  console.log(n, await p.locator(".active").innerText());
}
await p.click("#skip");
console.log("skip", await p.evaluate(() => scrollY));
await browser.close();
