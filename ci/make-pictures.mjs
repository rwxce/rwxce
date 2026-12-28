// Makes every picture of the site from the page's own scene:
//   site/og/{en,es,ca}.png          1200x630, for links that are shared
//   site/assets/cover-{wide,tall}.webp   the cover for browsers without JavaScript
//   <folder>/rwxce-{ca,es,en}[@2x].png   1200x627 for LinkedIn, only with --linkedin <folder>
// Usage: node ci/make-pictures.mjs [--linkedin <folder>]   (needs `playwright` resolvable; CHANNEL=chrome uses the installed Chrome)
// After changing the pictures in site/og, raise the ?v= of og:image and twitter:image in the three pages:
// LinkedIn and others keep the old picture for as long as the address is the same.
import { mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { serve, site } from "./serve.mjs";

const arg = process.argv.indexOf("--linkedin");
const linkedin = arg > 0 ? process.argv[arg + 1] : null;
// The moment of the scene, in milliseconds: the helix has grown and crosses the five letters.
const MOMENT = 8000;

const { base, close } = await serve();
const browser = await chromium.launch({ channel: process.env.CHANNEL });

async function scene(lang, width, height, scale, css, flat) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  if (flat) await page.addInitScript(() => {
    // One plain orange behind, so that the picture has no visible edge on the page.
    const source = WebGLRenderingContext.prototype.shaderSource;
    WebGLRenderingContext.prototype.shaderSource = function (shader, text) { return source.call(this, shader, text.replace(".12 * exp", "0. * exp").replace(".26 * smoothstep", "0. * smoothstep")); };
  });
  // A clock of our own: the same moment, and so the same picture, every time.
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(`${base}/${lang === "en" ? "" : `${lang}/`}`);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: `.index { display: none !important } * { transition: none !important } ${css}` });
  await page.clock.runFor(MOMENT);
  return page;
}

/** The sharing picture: the cover, with the address instead of the introduction. */
async function social(lang, height, scale, path) {
  const page = await scene(lang, 1200, height, scale, `
    .bar { padding: 0 50px !important; height: 80px !important }
    .bar nav { display: none !important }
    .cover { left: 50px !important; right: 50px !important; bottom: 34px !important }
    .cover h1 { font-size: 62px !important }
    .cover p { font-size: 25px !important; line-height: 1 !important; font-weight: 600 !important; max-width: none !important; padding-bottom: 4px }`);
  await page.evaluate(() => { document.querySelector(".cover p").textContent = "rwxce.github.io/rwxce"; });
  await page.screenshot({ path });
  await page.close();
  const { size } = await stat(path);
  console.log(`${path}  ${1200 * scale}x${height * scale}  ${(size / 1024).toFixed(0)} KB`);
  if (size > 5e6) throw new Error(`${path} is over 5 MB`);
}

/** The cover without its texts, as WebP. */
async function still(name, width, height, scale, clip) {
  const page = await scene("en", width, height, scale, ".bar, .cover { visibility: hidden !important }", true);
  const png = (await page.screenshot({ clip })).toString("base64");
  const url = await page.evaluate(async (data) => {
    const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/webp", 0.82);
  }, png);
  const file = join(site, "assets", `${name}.webp`), body = Buffer.from(url.split(",")[1], "base64");
  await writeFile(file, body);
  await page.close();
  console.log(`${file}  ${(body.length / 1024).toFixed(0)} KB`);
}

const jobs = ["en", "es", "ca"].map((lang) => () => social(lang, 630, 1, join(site, "og", `${lang}.png`)));
jobs.push(() => still("cover-wide", 1440, 900, 1, { x: 0, y: 84, width: 1440, height: 600 }));
jobs.push(() => still("cover-tall", 390, 844, 2, { x: 0, y: 84, width: 390, height: 438 }));
if (linkedin) {
  await mkdir(linkedin, { recursive: true });
  for (const lang of ["ca", "es", "en"]) for (const scale of [1, 2]) jobs.push(() => social(lang, 627, scale, join(linkedin, `rwxce-${lang}${scale > 1 ? "@2x" : ""}.png`)));
}
await Promise.all(jobs.map((job) => job()));
await browser.close();
close();
