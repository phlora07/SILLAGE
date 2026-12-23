import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({executablePath:"/usr/bin/chromium",args:["--no-sandbox"]})
try{
const page=await browser.newPage({viewport:{width:390,height:844}})
const errors=[]
page.on("pageerror",e=>errors.push(String(e)))
for(const route of ["catalog","atlas",...Array.from({length:6},(_,i)=>"atlas/"+i),"product/0","compare"]){
await page.goto("http://127.0.0.1:3000/"+route+"/")
await page.waitForSelector("main h2",{timeout:6000})
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route)
if(route.startsWith("atlas/"))assert.ok(await page.locator("article").count()>=2)
console.log(route,await page.locator("main h2").first().innerText())
}
await page.locator("select").nth(1).selectOption("4")
await page.reload()
assert.equal(await page.locator("select").nth(1).inputValue(),"4")
await page.screenshot({path:"../compare.jpg"})
assert.deepEqual(errors,[])
} finally {await browser.close()}
