// Capture rendered screenshots for persona-subagent UX testing.
//   node screenshot.mjs <url> <outDir>
// Needs playwright + a local Chrome. If playwright's bundled chromium version
// mismatches the cache, `channel: "chrome"` uses the installed Google Chrome
// instead (no download). Install once: `npm i playwright` in any temp dir.
//
// Produces three shots personas should Read():
//   1-fold-desktop.png  — first impression (what's above the fold, no scroll)
//   2-full-desktop.png  — the whole story, scrolled to trigger reveals
//   3-full-mobile.png   — mobile full page
import { chromium, devices } from "playwright";

const URL = process.argv[2] || "http://localhost:3000";
const OUT = process.argv[3] || "/tmp/ux-shots";

// Scroll top→bottom so IntersectionObserver / lazy reveals fire before fullPage.
const scrollThrough = (step) => async (page) => {
  await page.evaluate(async (s) => {
    await new Promise((res) => {
      let y = 0;
      const t = setInterval(() => {
        window.scrollTo(0, y);
        y += s;
        if (y > document.body.scrollHeight) { clearInterval(t); res(); }
      }, 120);
    });
  }, step);
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
};

const b = await chromium.launch({ channel: "chrome" });

const dctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const dp = await dctx.newPage();
await dp.goto(URL, { waitUntil: "networkidle" });
await dp.waitForTimeout(3500); // let fonts, live tickers, market API settle
await dp.screenshot({ path: `${OUT}/1-fold-desktop.png` });
await scrollThrough(700)(dp);
await dp.screenshot({ path: `${OUT}/2-full-desktop.png`, fullPage: true });
await dctx.close();

const mctx = await b.newContext({ ...devices["iPhone 13"] });
const mp = await mctx.newPage();
await mp.goto(URL, { waitUntil: "networkidle" });
await mp.waitForTimeout(3500);
await scrollThrough(500)(mp);
await mp.screenshot({ path: `${OUT}/3-full-mobile.png`, fullPage: true });
await mctx.close();

await b.close();
console.log(`shots in ${OUT}`);
