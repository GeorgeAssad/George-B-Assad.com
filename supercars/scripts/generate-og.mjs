// Makes public/og/home.jpg, the picture people see when the site is shared (three of our posters on the dark wall),
// and the browser-tab and phone icons (src/app/icon.svg, src/app/apple-icon.png) from the logo.
// Run after `npm run posters:process`: npm run og   (needs an installed Chrome, CHROMIUM_PATH can point to it)
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const logo = JSON.parse(readFileSync("src/config/logo.json", "utf8"));

const uri = (path, type) => `data:${type};base64,${readFileSync(path).toString("base64")}`;
const poster = (slug, colour) => uri(`public/posters/${slug}/${colour}-face-800.avif`, "image/avif");
const font = uri("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "font/woff2");

const html = `<!doctype html><style>
@font-face { font-family: Inter; src: url(${font}); font-weight: 100 900; }
body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; font-family: Inter; color: #f5f5f7;
  background: radial-gradient(46% 80% at 72% 46%, rgb(214 116 30 / .62), transparent 72%), repeating-linear-gradient(90deg, #1d120b 0 44px, #0e0906 44px 58px); }
img { position: absolute; border-radius: 3px; box-shadow: 5px 5px 0 -1px #6d4a2d, 0 40px 60px -18px #000; }
h1 { position: absolute; left: 72px; top: 150px; margin: 0; font-size: 86px; line-height: 1; letter-spacing: -.045em; font-weight: 700; }
p { position: absolute; left: 74px; top: 352px; margin: 0; font-size: 29px; line-height: 1.35; color: #d0cdca; }
svg { position: absolute; left: 74px; bottom: 58px; width: 236px; }
</style>
<img src="${poster("lamborghini-aventador-svj", "white")}" style="height:410px;left:600px;top:122px">
<img src="${poster("porsche-911-gt3-rs-992", "white")}" style="height:410px;right:26px;top:122px">
<img src="${poster("ferrari-f40", "black")}" style="height:520px;left:727px;top:52px">
<h1>Turn your<br>car into art.</h1><p>Car posters on 7 mm board.<br>Black or white, four sizes.</p><svg viewBox="${logo.viewBox}" fill="currentColor"><path d="${logo.car}"/><path fill-rule="evenodd" d="${logo.words}"/></svg>`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
await page.screenshot({ path: "public/og/home.jpg", type: "jpeg", quality: 86 });
await browser.close();

// The car alone, its thin lines made a little heavier so they survive at 16 pixels.
const icon = (radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="#0b0b0d"/><path transform="translate(3.4 25.4) scale(.03)" fill="#fff" stroke="#fff" stroke-width="16" stroke-linejoin="round" d="${logo.car}"/></svg>\n`;
writeFileSync("src/app/icon.svg", icon(14));
await sharp(Buffer.from(icon(0)), { density: 300 }).resize(180, 180).png({ palette: true }).toFile("src/app/apple-icon.png");
console.log("wrote public/og/home.jpg, src/app/icon.svg, src/app/apple-icon.png");
